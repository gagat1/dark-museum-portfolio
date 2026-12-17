/**
 * Walking navigation along the gallery wall. Mutable module state (not React state) so it can be
 * read every frame without re-renders.
 *
 * The visitor does not scroll the wall: every input (wheel, swipe, arrow keys, edge buttons) asks
 * to *walk* to the previous / next exhibit. `updateRail` moves `rail.x` with a walking-pace
 * motion profile (accelerate, cruise, decelerate), so chained steps blend into one continuous
 * walk instead of stopping at every frame. Long programmatic trips (directory, minimap, zone
 * jumps) use `glideTo`, a timed GSAP move. CameraRig reads `rail.vel` for head bob and heading.
 */
import gsap from 'gsap'
import { MOTION, REDUCED_SCALE } from '../config/motion'
import { nearestFrameIndex } from './layout'
import { useStore } from '../store/useStore'

export const rail = {
  x: 0,
  target: 0,
  /** signed walking speed, m/s (measured from rail.x, so it also covers glides) */
  vel: 0,
  min: 0,
  max: 0,
  /** frame index the visitor is walking to */
  stepIndex: 0,
  /** -1 / 0 / 1 from held keys or edge buttons: keep walking in that direction */
  holdDir: 0,
  /** true while a GSAP glide owns the rail */
  gliding: false,
}

/** Free look (drag to look around), in radians. CameraRig eases `yaw/pitch` toward the targets. */
export const freeLook = {
  yaw: 0,
  pitch: 0,
  targetYaw: 0,
  targetPitch: 0,
  /** performance.now() of the last drag; the view drifts back to the wall a moment after it */
  lastInput: 0,
  dragging: false,
}

export const WALK = {
  speed: 3.1, // cruise speed, m/s
  accel: 4.2, // m/s²
  /** start the next step this far before arriving while a direction is held (seamless walk) */
  chainDistance: 1.4,
}

let glideTween: gsap.core.Tween | null = null
let walkV = 0
let lastX = 0

export function durationScale() {
  return useStore.getState().reducedMotion ? REDUCED_SCALE : 1
}

export function setRailBounds(min: number, max: number) {
  rail.min = min
  rail.max = max
}

export function jumpRail(x: number) {
  killGlide()
  rail.x = rail.target = lastX = x
  walkV = 0
  rail.vel = 0
  const layout = useStore.getState().layout
  if (layout) rail.stepIndex = nearestFrameIndex(layout, x)
}

export function killGlide() {
  if (glideTween) glideTween.kill()
  glideTween = null
  rail.gliding = false
}

/** Walk one exhibit forward (+1) or back (-1). Repeated calls chain into a continuous walk. */
export function walkStep(dir: 1 | -1) {
  const layout = useStore.getState().layout
  if (!layout) return false
  if (rail.gliding) {
    killGlide()
    rail.stepIndex = nearestFrameIndex(layout, rail.x)
    walkV = rail.vel
  }
  const next = Math.max(0, Math.min(layout.frames.length - 1, rail.stepIndex + dir))
  if (next === rail.stepIndex) return false
  rail.stepIndex = next
  rail.target = layout.frames[next].x
  useStore.getState().markInteracted()
  return true
}

/** Programmatic trip (zone jump, directory, minimap). Interruptible by any walk input. */
export function glideTo(x: number, duration?: number) {
  killGlide()
  const target = Math.min(rail.max, Math.max(rail.min, x))
  const dist = Math.abs(target - rail.x)
  // walking pace for short trips, a brisker glide for long ones
  const base = duration ?? Math.min(MOTION.zoneJump * 1.6, Math.max(MOTION.camera, dist / 5.5))
  const layout = useStore.getState().layout
  if (layout) rail.stepIndex = nearestFrameIndex(layout, target)
  rail.gliding = true
  rail.target = target
  walkV = 0
  const proxy = { x: rail.x }
  glideTween = gsap.to(proxy, {
    x: target,
    duration: dist < 0.01 ? 0.01 : base * durationScale(),
    ease: 'sine.inOut',
    onUpdate: () => {
      rail.x = proxy.x
    },
    onComplete: () => {
      rail.gliding = false
      glideTween = null
    },
  })
}

export function glideToIndex(index: number, duration?: number) {
  const layout = useStore.getState().layout
  const f = layout?.frames[index]
  if (f) glideTo(f.x, duration)
}

/** Called once per frame by CameraRig. dt in seconds. */
export function updateRail(dt: number) {
  const layout = useStore.getState().layout
  if (!layout || dt <= 0) return

  if (!rail.gliding) {
    // keep walking while a direction is held
    if (rail.holdDir !== 0 && Math.abs(rail.target - rail.x) < WALK.chainDistance) {
      walkStep(rail.holdDir as 1 | -1)
    }
    // trapezoidal walking profile: accelerate to cruise speed, brake to stop exactly on target
    const reduced = useStore.getState().reducedMotion
    const accel = WALK.accel * (reduced ? 3 : 1)
    const speed = WALK.speed * (reduced ? 2 : 1)
    const d = rail.target - rail.x
    const want = Math.sign(d) * Math.min(speed, Math.sqrt(2 * accel * Math.abs(d)))
    const dv = want - walkV
    walkV += Math.sign(dv) * Math.min(Math.abs(dv), accel * 1.6 * dt)
    let nx = rail.x + walkV * dt
    if ((d > 0 && nx > rail.target) || (d < 0 && nx < rail.target) || (Math.abs(d) < 0.002 && Math.abs(walkV) < 0.05)) {
      nx = rail.target
      walkV = 0
    }
    rail.x = nx
  }

  rail.vel = (rail.x - lastX) / dt
  lastX = rail.x
  useStore.getState().setFocusedIndex(nearestFrameIndex(layout, rail.x))
}
