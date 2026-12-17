import { useEffect, useRef } from 'react'

/** Small ring cursor that follows the pointer (desktop only; the system cursor stays visible). */
export function Cursor() {
  const el = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return
    let x = -100
    let y = -100
    let cx = x
    let cy = y
    let raf = 0
    const move = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
    }
    const loop = () => {
      cx += (x - cx) * 0.25
      cy += (y - cy) * 0.25
      if (el.current) {
        el.current.style.transform = `translate3d(${cx}px, ${cy}px, 0)`
        el.current.dataset.hover = document.body.dataset.hover ?? 'false'
      }
      raf = requestAnimationFrame(loop)
    }
    window.addEventListener('pointermove', move)
    raf = requestAnimationFrame(loop)
    return () => {
      window.removeEventListener('pointermove', move)
      cancelAnimationFrame(raf)
    }
  }, [])
  return <div ref={el} className="cursor-ring" aria-hidden />
}
