import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { LAYOUT } from '../config/layout'
import { MOTION } from '../config/motion'
import { rail, freeLook, updateRail, jumpRail } from '../lib/rail'
import { playStep } from '../lib/audio'
import { rig, setRigMode, retarget } from '../lib/rig'
import { useStore } from '../store/useStore'
import { detailRegion } from '../lib/viewport'

// Reused per-frame objects (no allocations inside useFrame)
const targetPos = new THREE.Vector3()
const targetLook = new THREE.Vector3()
const parallax = new THREE.Vector2()
const lookDir = new THREE.Vector3()
const rightAxis = new THREE.Vector3()
const UP = new THREE.Vector3(0, 1, 0)
const DEG = Math.PI / 180

/** Walking feel. Stride in meters; amplitudes in meters / radians. */
const GAIT = {
  stride: 0.78,
  bob: 0.045, // vertical head bob per step
  sway: 0.03, // side-to-side shift (toward / away from the wall)
  roll: 0.012, // head roll
  headingYaw: 26 * DEG, // how far the head turns toward the walking direction
  fullSpeed: 2.2, // m/s at which the gait reaches full amplitude
}
const walk = { phase: 0, amt: 0, heading: 0, lastStepSign: 0 }

/**
 * Drives the camera every frame from the rig state machine:
 *  lobby  -> fixed pose + dolly (door sequence)
 *  rail   -> follows the rail x in front of the wall
 *  detail -> frames the active work in the free part of the screen
 * plus a walking gait (head bob, sway, roll, footsteps), the head turning toward the walking
 * direction, drag-to-look, damped mouse parallax and a subtle idle "breathing" sway.
 */
export function CameraRig() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const size = useThree((s) => s.size)
  const pointer = useThree((s) => s.pointer)
  const lastDimKey = useRef('')

  // react to opening / switching / closing works
  useEffect(
    () =>
      useStore.subscribe((s, prev) => {
        if (s.activeWorkId === prev.activeWorkId) return
        if (s.activeWorkId && !prev.activeWorkId) {
          setRigMode('detail', MOTION.openWork)
        } else if (s.activeWorkId && prev.activeWorkId) {
          const f = s.layout?.frames.find((fr) => fr.work.id === s.activeWorkId)
          if (f) jumpRail(f.x)
          retarget(MOTION.camera * 0.9)
        } else if (!s.activeWorkId && rig.mode === 'detail') {
          rail.target = rail.x
          setRigMode('rail', MOTION.closeWork)
        }
      }),
    [],
  )

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const s = useStore.getState()
    const t = state.clock.elapsedTime
    // walking keeps real-time pace even at low frame rates
    if (s.phase === 'gallery') updateRail(Math.min(rawDt, 0.1))

    const fovT = Math.tan((camera.fov * DEG) / 2)
    const aspect = size.width / Math.max(1, size.height)

    // ── target pose ──────────────────────────────────────────────────────
    if (rig.mode === 'lobby') {
      const z = LAYOUT.lobbyZ + rig.lobby.dolly
      targetPos.set(0, LAYOUT.cameraHeight, z)
      targetLook.set(0, LAYOUT.cameraHeight + 0.95, z - 9)
    } else if (rig.mode === 'detail' && s.activeWorkId) {
      const f = s.layout?.frames.find((fr) => fr.work.id === s.activeWorkId)
      if (f) {
        const r = detailRegion(size.width, size.height)
        const cx = (r.x0 + r.x1) / 2
        const cy = (r.y0 + r.y1) / 2
        const rw = (r.x1 - r.x0) / 2
        const rh = (r.y1 - r.y0) / 2
        const fill = 0.8
        const dH = f.outerH / 2 / (fovT * rh * fill)
        const dW = f.outerW / 2 / (fovT * aspect * rw * fill)
        const d = Math.max(dH, dW, 1.1)
        const vh = d * fovT
        const vw = vh * aspect
        const camX = f.x - cx * vw
        const camY = f.y - cy * vh
        targetPos.set(camX, camY, d + LAYOUT.frameDepth)
        targetLook.set(camX, camY, 0)
        // keep the CSS dimmer's clear area centered on the artwork
        const key = `${f.work.id}:${size.width}x${size.height}`
        if (key !== lastDimKey.current) {
          lastDimKey.current = key
          const root = document.documentElement.style
          root.setProperty('--dim-x', `${((cx + 1) / 2) * 100}%`)
          root.setProperty('--dim-y', `${((1 - cy) / 2) * 100}%`)
          root.setProperty('--dim-rx', `${(f.outerW / 2 / vw) * 50 * 2.1}%`)
          root.setProperty('--dim-ry', `${(f.outerH / 2 / vh) * 50 * 2.1}%`)
        }
      }
    } else {
      targetPos.set(rail.x, LAYOUT.cameraHeight, LAYOUT.cameraDistance + rig.railBackOffset)
      targetLook.set(rail.x, LAYOUT.lookHeight, 0)
    }

    // ── walking gait + head direction (rail mode only) ───────────────────
    const reducedMotion = s.reducedMotion
    const walking = rig.mode === 'rail' && s.phase === 'gallery'
    const speed = walking ? Math.abs(rail.vel) : 0
    const kAmt = 1 - Math.exp(-dt * 6)
    walk.amt += (Math.min(1, speed / GAIT.fullSpeed) - walk.amt) * kAmt
    const kHead = 1 - Math.exp(-dt * 2.4)
    const wantHeading = walking ? Math.max(-1, Math.min(1, rail.vel / GAIT.fullSpeed)) : 0
    walk.heading += (wantHeading - walk.heading) * kHead
    if (walking && speed > 0.05) {
      walk.phase += (speed * dt * Math.PI) / GAIT.stride
      const sign = Math.sign(Math.sin(walk.phase))
      if (sign !== walk.lastStepSign) {
        walk.lastStepSign = sign
        if (walk.amt > 0.35) playStep(walk.amt)
      }
    }
    // free look eases toward its target and drifts back to the wall after a while
    if (!freeLook.dragging && (speed > 0.3 || performance.now() - freeLook.lastInput > 1600)) {
      const back = 1 - Math.exp(-dt * (speed > 0.3 ? 2.5 : 1.1))
      freeLook.targetYaw -= freeLook.targetYaw * back
      freeLook.targetPitch -= freeLook.targetPitch * back
    }
    const kLook = 1 - Math.exp(-dt * 7)
    freeLook.yaw += (freeLook.targetYaw - freeLook.yaw) * kLook
    freeLook.pitch += (freeLook.targetPitch - freeLook.pitch) * kLook
    if (walking && !reducedMotion) {
      const a = walk.amt
      targetPos.y += Math.abs(Math.sin(walk.phase)) * GAIT.bob * a - GAIT.bob * 0.5 * a
      targetPos.z += Math.sin(walk.phase) * GAIT.sway * a
    }
    const yaw = walking ? (reducedMotion ? 0 : -walk.heading * GAIT.headingYaw) + freeLook.yaw : 0
    const pitch = walking ? freeLook.pitch : 0
    if (yaw !== 0 || pitch !== 0) {
      lookDir.subVectors(targetLook, targetPos)
      const len = lookDir.length()
      lookDir.normalize()
      rightAxis.crossVectors(lookDir, UP).normalize()
      lookDir.applyAxisAngle(rightAxis, pitch).applyAxisAngle(UP, yaw)
      targetLook.copy(targetPos).addScaledVector(lookDir, len)
    }

    // ── blend from the snapshot pose (interruptible transitions) ─────────
    if (rig.blend < 1) {
      rig.pos.lerpVectors(rig.fromPos, targetPos, rig.blend)
      rig.look.lerpVectors(rig.fromLook, targetLook, rig.blend)
    } else {
      rig.pos.copy(targetPos)
      rig.look.copy(targetLook)
    }

    // ── parallax + breathing (applied on top, never stored in the rig) ──
    const reduced = s.reducedMotion
    const pScale = reduced ? 0 : rig.mode === 'detail' ? 0.25 : 1
    const k = 1 - Math.exp(-dt * 3)
    parallax.x += (pointer.x * pScale - parallax.x) * k
    parallax.y += (pointer.y * pScale - parallax.y) * k
    const dist = rig.pos.distanceTo(rig.look)
    const maxOff = Math.tan(LAYOUT.parallaxMaxDeg * DEG) * dist

    camera.position.copy(rig.pos)
    if (!reduced) {
      camera.position.y += Math.sin(t * 0.6) * 0.012
      camera.position.x += Math.sin(t * 0.37) * 0.01
    }
    camera.lookAt(rig.look.x + parallax.x * maxOff, rig.look.y + parallax.y * maxOff * 0.6, rig.look.z)
    if (!reduced && walk.amt > 0.01) camera.rotateZ(Math.sin(walk.phase) * GAIT.roll * walk.amt)
  })

  return null
}
