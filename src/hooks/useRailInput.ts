import { useEffect, type RefObject } from 'react'
import { LAYOUT } from '../config/layout'
import { useStore } from '../store/useStore'
import { nudge, rail, glideToIndex } from '../lib/rail'
import { pointerState } from '../lib/interaction'
import { closeWork, openWork, stepWork } from '../lib/actions'

const canNavigate = () => {
  const s = useStore.getState()
  return s.phase === 'gallery' && !s.activeWorkId && !s.directoryOpen && s.view === '3d'
}

/** meters of rail travel per screen pixel, so dragging feels 1:1 with the wall */
function metersPerPixel(el: HTMLElement) {
  const w = el.clientWidth || window.innerWidth
  const h = el.clientHeight || window.innerHeight
  const visibleH = 2 * LAYOUT.cameraDistance * Math.tan((LAYOUT.fov * Math.PI) / 360)
  return (visibleH * (w / h)) / w
}

/**
 * Wheel / trackpad / drag / touch-swipe (both modes) and keyboard (Normal mode) input for the
 * camera rail. Attaches to the canvas wrapper element.
 */
export function useRailInput(ref: RefObject<HTMLElement>) {
  useEffect(() => {
    const el = ref.current
    if (!el) return

    const onWheel = (e: WheelEvent) => {
      if (!canNavigate()) return
      e.preventDefault()
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
      nudge(Math.max(-120, Math.min(120, d * unit)) * 0.0065)
    }

    let lastX = 0
    const onDown = (e: PointerEvent) => {
      pointerState.downX = lastX = e.clientX
      pointerState.downY = e.clientY
      pointerState.moved = false
      pointerState.isDown = true
    }
    const onMove = (e: PointerEvent) => {
      if (!pointerState.isDown) return
      const dx = e.clientX - lastX
      lastX = e.clientX
      const total = Math.hypot(e.clientX - pointerState.downX, e.clientY - pointerState.downY)
      if (total > 6) pointerState.moved = true
      if (pointerState.moved && canNavigate()) {
        rail.dragging = true
        nudge(-dx * metersPerPixel(el) * 1.1)
      }
    }
    const onUp = () => {
      pointerState.isDown = false
      if (rail.dragging) {
        rail.dragging = false
        rail.lastInput = performance.now()
      }
    }

    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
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
          glideToIndex(next, 0.9)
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
