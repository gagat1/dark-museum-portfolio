import { useEffect, useRef } from 'react'
import { useStore } from '../store/useStore'
import { rail } from '../lib/rail'
import { travelToWork, travelToZone } from '../lib/actions'

/** 2D floor plan of the gallery with zones, work ticks and the live visitor dot. */
export function Minimap() {
  const layout = useStore((s) => s.layout)
  const focused = useStore((s) => s.focusedIndex)
  const dot = useRef<HTMLDivElement>(null)

  const min = layout ? layout.zones[0].startX - 1.5 : 0
  const max = layout ? layout.zones[layout.zones.length - 1].endX + 1.5 : 1
  const pct = (x: number) => ((x - min) / (max - min)) * 100

  useEffect(() => {
    let raf = 0
    const loop = () => {
      if (dot.current) dot.current.style.left = `${pct(rail.x)}%`
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [min, max])

  if (!layout) return null
  const activeZone = layout.frames[focused]?.zoneIndex ?? 0

  return (
    <section
      data-ui
      aria-label="Minimap"
      className="glass absolute bottom-4 left-4 z-20 w-[min(400px,calc(100vw-2rem))] rounded-[12px] px-4 pb-3 pt-3 sm:bottom-6 sm:left-6 fade-in"
    >
      <div className="mb-2.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-ui text-dim">
        <span>Floor plan // Gallery 01</span>
        <span className="tabular-nums">
          {String(focused + 1).padStart(2, '0')} / {String(layout.frames.length).padStart(2, '0')}
        </span>
      </div>
      <div className="relative h-[46px]">
        {/* room outline */}
        <div className="absolute inset-x-0 top-[16px] h-[22px] rounded-[3px] border border-white/20" />
        {layout.zones.map((z) => {
          const left = pct(z.startX - 0.6)
          const width = pct(z.endX + 0.6) - left
          const on = z.index === activeZone
          return (
            <button
              key={z.zone.id}
              onClick={() => travelToZone(z.zone.id)}
              className="group absolute top-0 h-[38px] text-left"
              style={{ left: `${left}%`, width: `${width}%` }}
              aria-label={`Go to ${z.zone.name}`}
            >
              <span
                className={`absolute inset-x-0 top-0 block truncate font-mono text-[9px] leading-[10px] uppercase tracking-[0.08em] transition-colors ${on ? 'text-fg' : 'text-dim group-hover:text-fg'}`}
              >
                {z.zone.name}
              </span>
              <span
                className="absolute inset-x-0 top-[17px] h-[20px] rounded-[2px] transition-opacity"
                style={{ background: z.zone.tint, opacity: on ? 0.22 : 0.08 }}
              />
              <span
                className="absolute inset-x-0 top-[17px] h-[2px] rounded-full"
                style={{ background: z.zone.tint, opacity: on ? 1 : 0.5 }}
              />
            </button>
          )
        })}
        {layout.frames.map((f) => (
          <button
            key={f.work.id}
            onClick={() => travelToWork(f.work.id)}
            className="absolute top-[28px] -ml-[5px] flex h-[12px] w-[10px] items-start justify-center"
            style={{ left: `${pct(f.x)}%` }}
            aria-label={`Go to ${f.work.title}`}
            title={f.work.title}
          >
            <span className={`h-[8px] w-px ${f.index === focused ? 'bg-white' : 'bg-white/45'}`} />
          </button>
        ))}
        <div
          ref={dot}
          aria-hidden
          className="pointer-events-none absolute top-[21px] -ml-[6px] h-[12px] w-[12px] rounded-full border-2 border-black bg-accent shadow-[0_0_12px_rgba(255,90,31,0.8)]"
        />
      </div>
    </section>
  )
}
