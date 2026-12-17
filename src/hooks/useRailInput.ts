import { useEffect, type RefObject } from 'react'
import { useStore } from '../store/useStore'
import { rail, freeLook, walkStep, glideToIndex } from '../lib/rail'
import { pointerState } from '../lib/interaction'
import { closeWork, openWork, stepWork } from '../lib/actions'

const canNavigate = () => {
  const s = useStore.getState()
  return s.phase === 'gallery' && !s.activeWorkId && !s.directoryOpen && s.view === '3d'
}

const DEG = Math.PI / 180
/** free-look limits */
const MAX_YAW = 35 * DEG
const MAX_PITCH = 9 * DEG
/** wheel distance (px) that counts as one step */
const WHEEL_STEP = 40
/** quiet time (ms) that ends a wheel / trackpad gesture (covers trackpad inertia) */
const WHEEL_GESTURE_END = 220
/** horizontal swipe distance (px) that counts as one step on touch screens */
const SWIPE_STEP = 45

/**
 * Walking input, attached to the canvas wrapper element:
 *  - wheel / trackpad: one gesture = one step to the previous / next exhibit
 *  - touch swipe: one step per swipe
 *  - mouse drag: look around (springs back to the wall a moment after release)
 * Keyboard (Normal mode): hold arrows / A D to keep walking, Tab steps, Enter opens.
 */
export function useRailInput(ref: RefObject<HTMLElement>) {
  useEffect(() => {
    const el = ref.current
    if (!el) return

    // ── wheel: one step per gesture ───────────────────────────────────────
    let wheelAcc = 0
    let wheelLocked = false
    let wheelTimer = 0
    let lastWheel = 0
    const onWheel = (e: WheelEvent) => {
      if (!canNavigate()) return
      e.preventDefault()
      const now = performance.now()
      if (now - lastWheel > 900) wheelAcc = 0 // forget tiny leftovers from an old gesture
      lastWheel = now
      window.clearTimeout(wheelTimer)
      wheelTimer = window.setTimeout(() => (wheelLocked = false), WHEEL_GESTURE_END)
      if (wheelLocked) return
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
      wheelAcc += d * unit
      if (Math.abs(wheelAcc) >= WHEEL_STEP) {
        walkStep(wheelAcc > 0 ? 1 : -1)
        wheelAcc = 0
        wheelLocked = true
      }
    }

    // ── pointer: drag to look (mouse/pen), swipe to step (touch) ──────────
    let lastX = 0
    let lastY = 0
    let isTouch = false
    let swiped = false
    const onDown = (e: PointerEvent) => {
      pointerState.downX = lastX = e.clientX
      pointerState.downY = lastY = e.clientY
      pointerState.moved = false
      pointerState.isDown = true
      isTouch = e.pointerType === 'touch'
      swiped = false
    }
    const onMove = (e: PointerEvent) => {
      if (!pointerState.isDown) return
      const dx = e.clientX - lastX
      const dy = e.clientY - lastY
      lastX = e.clientX
      lastY = e.clientY
      const tx = e.clientX - pointerState.downX
      const ty = e.clientY - pointerState.downY
      if (Math.hypot(tx, ty) > 6) pointerState.moved = true
      if (!pointerState.moved || !canNavigate()) return
      if (isTouch) {
        if (!swiped && Math.abs(tx) > SWIPE_STEP && Math.abs(tx) > Math.abs(ty) * 1.2) {
          swiped = true
          walkStep(tx < 0 ? 1 : -1)
        }
        return
      }
      // look around, grab-style like a 360° tour: drag right to look left.
      // A full-width drag turns the head ~70°, independent of the window size.
      const k = (70 * DEG) / Math.max(600, el.clientWidth)
      freeLook.dragging = true
      freeLook.targetYaw = Math.max(-MAX_YAW, Math.min(MAX_YAW, freeLook.targetYaw + dx * k))
      freeLook.targetPitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, freeLook.targetPitch + dy * k))
      freeLook.lastInput = performance.now()
      useStore.getState().markInteracted()
    }
    const onUp = () => {
      pointerState.isDown = false
      if (freeLook.dragging) {
        freeLook.dragging = false
        freeLook.lastInput = performance.now()
      }
    }

    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.clearTimeout(wheelTimer)
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [ref])

  // Keyboard
  useEffect(() => {
    const isTyping = (t: EventTarget | null) =>
      t instanceof HTMLElement && (t.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(t.tagName))
    const held = new Set<string>()
    const updateHold = () => {
      const l = held.has('left')
      const r = held.has('right')
      rail.holdDir = l === r ? 0 : l ? -1 : 1
    }
    const keyDir = (k: string) =>
      k === 'ArrowLeft' || k === 'a' || k === 'A' ? 'left' : k === 'ArrowRight' || k === 'd' || k === 'D' ? 'right' : null

    const onKeyDown = (e: KeyboardEvent) => {
      if (isTyping(e.target)) return
      const s = useStore.getState()
      if (e.key === 'Escape') {
        if (s.directoryOpen) s.setDirectoryOpen(false)
        else if (s.activeWorkId) closeWork()
        return
      }
      if (s.view !== '3d' || s.phase !== 'gallery') return
      if (s.activeWorkId) {
        // the detail panel handles its own arrows when focused inside it
        if (
          (e.key === 'ArrowLeft' || e.key === 'ArrowRight') &&
          !(e.target instanceof HTMLElement && e.target.closest('[data-carousel], iframe'))
        ) {
          stepWork(e.key === 'ArrowLeft' ? -1 : 1)
          e.preventDefault()
        }
        return
      }
      if (s.mode !== 'normal' || s.directoryOpen) return
      const dir = keyDir(e.key)
      if (dir) {
        // don't steal arrows from focused UI controls (except the gallery surface itself)
        if (e.target instanceof HTMLElement && e.target.closest('[data-ui]')) return
        held.add(dir)
        updateHold()
        s.markInteracted()
        e.preventDefault()
      } else if (e.key === 'Enter' && (e.target === document.body || (e.target as HTMLElement)?.id === 'gallery-surface')) {
        const f = s.layout?.frames[s.focusedIndex]
        if (f) openWork(f.work.id)
        e.preventDefault()
      } else if (e.key === 'Tab' && (e.target as HTMLElement)?.id === 'gallery-surface') {
        const n = s.layout?.frames.length ?? 0
        const next = s.focusedIndex + (e.shiftKey ? -1 : 1)
        if (next >= 0 && next < n) {
          e.preventDefault()
          glideToIndex(next)
          s.markInteracted()
        }
      }
    }
    const onKeyUp = (e: KeyboardEvent) => {
      const dir = keyDir(e.key)
      if (dir) {
        held.delete(dir)
        updateHold()
      }
    }
    const onBlur = () => {
      held.clear()
      updateHold()
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
    }
  }, [])
}
