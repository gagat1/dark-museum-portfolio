import { useRef } from 'react'
import { portfolio } from '../data/portfolio'
import { useStore } from '../store/useStore'
import { travelToWork } from '../lib/actions'
import { useFocusTrap } from '../hooks/useFocusTrap'
import { CornerFrame } from './CornerFrame'
import { IconClose } from './Icons'

/** Slide-in directory of all zones and works. Click = close + travel to the work. */
export function Directory() {
  const open = useStore((s) => s.directoryOpen)
  const setOpen = useStore((s) => s.setDirectoryOpen)
  const layout = useStore((s) => s.layout)
  const ref = useRef<HTMLDivElement>(null)
  useFocusTrap(ref, open)
  if (!open || !layout) return null
  return (
    <div className="absolute inset-0 z-40" data-ui>
      <div className="absolute inset-0 bg-bg/60 backdrop-blur-[3px] fade-in" onClick={() => setOpen(false)} />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dir-title"
        className="absolute bottom-3 right-3 top-3 flex w-[min(520px,calc(100vw-1.5rem))] flex-col rounded-[14px] border border-line bg-surface panel-in"
      >
        <CornerFrame size={14} inset={-1} />
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <div>
            <p className="ui-label text-dim">Exhibition // Index</p>
            <h2 id="dir-title" className="mt-2 font-mono text-[20px] uppercase tracking-[0.08em]">
              Directory
            </h2>
          </div>
          <button className="btn" onClick={() => setOpen(false)} aria-label="Close directory">
            <IconClose size={14} /> Close
          </button>
        </div>
        <div className="list-scroll flex-1 px-6 py-5">
          {layout.zones.map((z) => (
            <section key={z.zone.id} className="mb-8" aria-labelledby={`dir-${z.zone.id}`}>
              <div className="mb-3 flex items-baseline justify-between border-b border-white/[0.08] pb-2">
                <h3 id={`dir-${z.zone.id}`} className="flex items-center gap-2 font-mono text-[12px] uppercase tracking-ui">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: z.zone.tint }} />
                  <span className="text-accent">0{z.index + 1}</span> {z.zone.name}
                </h3>
                <span className="font-mono text-[11px] text-dim">{z.count} works</span>
              </div>
              <ul className="grid gap-1.5">
                {layout.frames
                  .filter((f) => f.zoneIndex === z.index)
                  .map((f) => (
                    <li key={f.work.id}>
                      <button
                        onClick={() => travelToWork(f.work.id)}
                        className="group flex w-full items-center gap-4 rounded-[10px] border border-transparent p-2 text-left transition-colors hover:border-line hover:bg-white/[0.04]"
                      >
                        <span className="flex h-12 w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-[6px] bg-surface-2">
                          <img src={f.work.cover} alt="" loading="lazy" className="max-h-full max-w-full object-contain" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-mono text-[13px] uppercase tracking-[0.06em] text-fg">
                            {f.work.title}
                          </span>
                          <span className="block truncate font-sans text-[12px] text-dim">{f.work.role}</span>
                        </span>
                        <span className="font-mono text-[11px] tabular-nums text-dim group-hover:text-fg">{f.work.year}</span>
                      </button>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
          <p className="pb-4 font-sans text-[12px] text-dim">
            {portfolio.profile.name} · <a className="underline-offset-2 hover:underline" href={`mailto:${portfolio.profile.email}`}>{portfolio.profile.email}</a>
          </p>
        </div>
      </div>
    </div>
  )
}
