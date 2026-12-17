/**
 * Camera-on-rails navigation state. Mutable module state (not React state) so it can be read
 * every frame without re-renders. Input handlers call `nudge`, programmatic moves call `glideTo`,
 * and CameraRig calls `updateRail` once per frame.
 */
import gsap from 'gsap'
import { LAYOUT } from '../config/layout'
import { MOTION, REDUCED_SCALE } from '../config/motion'
import { nearestFrameIndex } from './layout'
import { useStore } from '../store/useStore'

export const rail = {
  x: 0,
  target: 0,
  min: 0,
  max: 0,
  lastInput: 0,
  /** -1 / 0 / 1 from held keys or edge-hint buttons */
  holdDir: 0,
  dragging: false,
  /** true while a GSAP glide owns the rail */
  gliding: false,
  snapped: true,
}

let glideTween: gsap.core.Tween | null = null

export function durationScale() {
  return useStore.getState().reducedMotion ? REDUCED_SCALE : 1
}

export function setRailBounds(min: number, max: number) {
  rail.min = min
  rail.max = max
}

export function jumpRail(x: number) {
  killGlide()
  rail.x = rail.target = x
  rail.snapped = true
}

export function killGlide() {
  if (glideTween) glideTween.kill()
  glideTween = null
  rail.gliding = false
}

/** User input: moves the rail target with rubber-band resistance past the ends. */
export function nudge(delta: number) {
  if (rail.gliding) {
    killGlide()
    rail.target = rail.x
  }
  const over = LAYOUT.railOverscroll
  let t = rail.target
  const outside = t < rail.min ? rail.min - t : t > rail.max ? t - rail.max : 0
  const pushingOut = (t <= rail.min && delta < 0) || (t >= rail.max && delta > 0)
  if (pushingOut) delta *= Math.max(0, 1 - outside / over) * 0.5
  t += delta
  rail.target = Math.min(rail.max + over, Math.max(rail.min - over, t))
  rail.lastInput = performance.now()
  rail.snapped = false
  useStore.getState().markInteracted()
}

/** Programmatic glide (zone jump, directory, minimap). Interruptible by any user input. */
export function glideTo(x: number, duration?: number) {
  killGlide()
  const target = Math.min(rail.max, Math.max(rail.min, x))
  const dist = Math.abs(target - rail.x)
  const base = duration ?? (dist > 12 ? MOTION.zoneJump : MOTION.camera)
  rail.gliding = true
  rail.snapped = true
  rail.target = target
  const proxy = { x: rail.x }
  glideTween = gsap.to(proxy, {
    x: target,
    duration: dist < 0.01 ? 0.01 : base * durationScale(),
    ease: MOTION.ease,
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

const KEY_SPEED = 4.2 // m/s while a key / edge hint is held

/** Called once per frame by CameraRig. dt in seconds. */
export function updateRail(dt: number) {
  const layout = useStore.getState().layout
  if (!layout) return
  if (rail.holdDir !== 0) {
    nudge(rail.holdDir * KEY_SPEED * dt)
  }
  if (!rail.gliding) {
    const idle = performance.now() - rail.lastInput
    if (!rail.snapped && !rail.dragging && rail.holdDir === 0 && idle > MOTION.snapDelay) {
      const i = nearestFrameIndex(layout, rail.target)
      rail.target = layout.frames[i].x
      rail.snapped = true
    }
    // critically-damped-ish follow (frame-rate independent)
    const k = 1 - Math.exp(-dt * 5.5)
    rail.x += (rail.target - rail.x) * k
  }
  useStore.getState().setFocusedIndex(nearestFrameIndex(layout, rail.x))
}
