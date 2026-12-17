import { useStore } from '../store/useStore'

/** One-time hint; fades out after the first interaction. */
export function ControlsHint() {
  const interacted = useStore((s) => s.hasInteracted)
  const mode = useStore((s) => s.mode)
  const touch = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
  const text = touch
    ? 'Swipe to walk  ·  Tap a frame to open'
    : mode === 'normal'
      ? '← → / A D to walk  ·  Drag to look around  ·  Enter to open'
      : 'Scroll to walk  ·  Drag to look around  ·  Click a frame to open'
  return (
    <div
      aria-hidden={interacted}
      className="pointer-events-none absolute bottom-[132px] left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full border border-line bg-bg/50 px-4 py-2 font-mono text-[11px] uppercase tracking-ui text-fg/80 backdrop-blur-sm transition-opacity duration-700 sm:bottom-10"
      style={{ opacity: interacted ? 0 : 1 }}
    >
      {text}
    </div>
  )
}
