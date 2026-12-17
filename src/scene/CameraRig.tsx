import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { LAYOUT } from '../config/layout'
import { MOTION } from '../config/motion'
import { rail, updateRail, jumpRail } from '../lib/rail'
import { rig, setRigMode, retarget } from '../lib/rig'
import { useStore } from '../store/useStore'
import { detailRegion } from '../lib/viewport'

// Reused per-frame objects (no allocations inside useFrame)
const targetPos = new THREE.Vector3()
const targetLook = new THREE.Vector3()
const parallax = new THREE.Vector2()
const DEG = Math.PI / 180

/**
 * Drives the camera every frame from the rig state machine:
 *  lobby  -> fixed pose + dolly (door sequence)
 *  rail   -> follows the rail x in front of the wall
 *  detail -> frames the active work in the free part of the screen
 * plus damped mouse parallax and a subtle idle "breathing" sway.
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
    if (s.phase === 'gallery') updateRail(dt)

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
  })

  return null
}
