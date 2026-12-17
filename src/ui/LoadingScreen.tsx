import { useStore } from '../store/useStore'

export function LoadingScreen({ leaving }: { leaving: boolean }) {
  const p = useStore((s) => s.loadProgress)
  const pct = Math.round(p * 100)
  return (
    <div
      className="absolute inset-0 z-40 flex items-center justify-center bg-black transition-opacity duration-700 ease-museum"
      style={{ opacity: leaving ? 0 : 1, pointerEvents: leaving ? 'none' : 'auto' }}
      role="progressbar"
      aria-label="Loading exhibition"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
    >
      <div className="w-[min(360px,70vw)]">
        <div className="mb-3 flex items-end justify-between font-mono text-[11px] uppercase tracking-ui text-dim">
          <span>Preparing exhibition</span>
          <span className="tabular-nums text-fg">{String(pct).padStart(3, '0')}%</span>
        </div>
        <div className="relative h-px w-full bg-white/15">
          <div
            className="absolute inset-y-0 left-0 bg-white transition-[width] duration-300 ease-out"
            style={{ width: `${pct}%` }}
          />
          <div
            className="absolute -top-[2px] h-[5px] w-[5px] rounded-full bg-accent transition-[left] duration-300 ease-out"
            style={{ left: `calc(${pct}% - 2px)` }}
          />
        </div>
      </div>
    </div>
  )
}
