/**
 * Camera-rig state machine shared by CameraRig (reads it every frame), the door sequence and
 * UI actions. Every transition snapshots the *current* camera pose and blends toward a live
 * target pose, so any transition can be interrupted at any time without getting stuck.
 */
import gsap from 'gsap'
import * as THREE from 'three'
import { LAYOUT } from '../config/layout'
import { MOTION } from '../config/motion'
import { durationScale } from './rail'

export type RigMode = 'lobby' | 'rail' | 'detail'

export const rig = {
  mode: 'lobby' as RigMode,
  /** 0..1 blend from `fromPos/fromLook` to the live target pose */
  blend: 1,
  fromPos: new THREE.Vector3(),
  fromLook: new THREE.Vector3(),
  /** last applied pose (used as the next transition's start) */
  pos: new THREE.Vector3(0, LAYOUT.cameraHeight, LAYOUT.lobbyZ + LAYOUT.lobbyCameraDistance),
  look: new THREE.Vector3(0, 2, LAYOUT.lobbyZ),
  /** extra distance from the wall, used for the gallery entrance dolly */
  railBackOffset: 0,
  /** lobby animation values (read by Door / Lobby) */
  lobby: { dolly: LAYOUT.lobbyCameraDistance, door: 0, spill: 0 },
}

let blendTween: gsap.core.Tween | null = null

export function setRigMode(mode: RigMode, duration: number) {
  rig.fromPos.copy(rig.pos)
  rig.fromLook.copy(rig.look)
  rig.mode = mode
  if (blendTween) blendTween.kill()
  if (duration <= 0) {
    rig.blend = 1
    return
  }
  rig.blend = 0
  blendTween = gsap.to(rig, {
    blend: 1,
    duration: duration * durationScale(),
    ease: MOTION.ease,
    onComplete: () => {
      blendTween = null
    },
  })
}

/** Restart a blend toward the same mode (e.g. Next/Prev inside the detail view). */
export function retarget(duration: number) {
  setRigMode(rig.mode, duration)
}

/** Fades the full-screen black curtain (#curtain) used between lobby and gallery. */
export function fadeCurtain(to: number, duration: number) {
  const el = document.getElementById('curtain')
  if (!el) return Promise.resolve()
  return new Promise<void>((resolve) => {
    gsap.to(el, {
      opacity: to,
      duration: duration * durationScale(),
      ease: 'power2.inOut',
      onComplete: () => resolve(),
    })
  })
}
