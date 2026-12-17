import { useStore } from '../store/useStore'
import { rail, glideToIndex } from '../lib/rail'
import { IconChevronLeft, IconChevronRight } from './Icons'

/** Clickable / hold-to-move arrows at the screen edges; fade after the first interaction. */
export function EdgeHints() {
  const interacted = useStore((s) => s.hasInteracted)
  const focused = useStore((s) => s.focusedIndex)
  const n = useStore((s) => s.layout?.frames.length ?? 0)

  const btn = (dir: -1 | 1) => {
    const disabled = dir < 0 ? focused <= 0 : focused >= n - 1
    return (
      <button
        data-ui
        aria-label={dir < 0 ? 'Previous work' : 'Next work'}
        disabled={disabled}
        onPointerDown={(e) => {
          e.stopPropagation()
          ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
          rail.holdDir = dir
          useStore.getState().markInteracted()
        }}
        onPointerUp={() => (rail.holdDir = 0)}
        onPointerCancel={() => (rail.holdDir = 0)}
        onLostPointerCapture={() => (rail.holdDir = 0)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            glideToIndex(Math.max(0, Math.min(n - 1, focused + dir)))
          }
        }}
        className={`absolute top-1/2 z-10 flex h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-bg/40 text-fg backdrop-blur-sm transition-opacity duration-500 hover:opacity-100 disabled:pointer-events-none disabled:opacity-0 ${
          dir < 0 ? 'left-4 sm:left-6' : 'right-4 sm:right-6'
        } ${interacted ? 'opacity-25' : 'opacity-80'}`}
      >
        {dir < 0 ? <IconChevronLeft size={20} /> : <IconChevronRight size={20} />}
      </button>
    )
  }
  return (
    <>
      {btn(-1)}
      {btn(1)}
    </>
  )
}
