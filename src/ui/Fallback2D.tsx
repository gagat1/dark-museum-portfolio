import { lazy, Suspense } from 'react'
import { portfolio } from '../data/portfolio'
import { useStore } from '../store/useStore'
import { openWork } from '../lib/actions'
import { CornerFrame } from './CornerFrame'

const DetailPanel = lazy(() => import('./DetailPanel'))

/** Fully functional 2D list/grid of all works — used without WebGL, on very weak devices, or on demand. */
export default function Fallback2D() {
  const webgl = useStore((s) => s.webgl)
  const setView = useStore((s) => s.setView)
  const phase = useStore((s) => s.phase)
  const activeId = useStore((s) => s.activeWorkId)
  const { profile, zones, works } = portfolio

  return (
    <div className="list-scroll absolute inset-0 z-40 bg-bg">
      <div className="mx-auto max-w-[1200px] px-5 pb-24 pt-8 sm:px-10">
        <header className="relative mb-14 px-6 py-10 sm:px-10">
          <CornerFrame size={18} />
          <p className="ui-label text-accent">Portfolio // Exhibition index</p>
          <h1 className="mt-4 font-mono text-[34px] font-medium uppercase tracking-[0.06em] sm:text-[52px]">{profile.name}</h1>
          <p className="mt-2 font-mono text-[13px] uppercase tracking-ui text-dim">{profile.role}</p>
          <p className="mt-5 max-w-[620px] font-sans text-[16px] leading-relaxed text-fg/80">{profile.tagline}</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            {webgl && (
              <button className="btn" onClick={() => setView('3d')}>
                {phase === 'gallery' ? 'Back to 3D exhibition' : 'Enter 3D exhibition'} →
              </button>
            )}
            <a className="btn" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
            {profile.socials.map((s) => (
              <a key={s.url} className="font-mono text-[11px] uppercase tracking-ui text-dim hover:text-fg" href={s.url} target="_blank" rel="noreferrer">
                {s.label} ↗
              </a>
            ))}
          </div>
        </header>

        {zones.map((z, zi) => {
          const items = works.filter((w) => w.zoneId === z.id)
          if (!items.length) return null
          return (
            <section key={z.id} className="mb-16" aria-labelledby={`zone-${z.id}`}>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
                <div>
                  <p className="font-mono text-[11px] tracking-ui text-accent">0{zi + 1}</p>
                  <h2 id={`zone-${z.id}`} className="mt-1 flex items-center gap-3 font-mono text-[22px] uppercase tracking-[0.08em]">
                    {z.name}
                    <span className="h-0.5 w-10 bg-accent" aria-hidden />
                  </h2>
                </div>
                <p className="max-w-[460px] font-sans text-[14px] text-dim">{z.description}</p>
              </div>
              <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {items.map((w) => (
                  <li key={w.id}>
                    <button
                      onClick={() => openWork(w.id)}
                      className="group block w-full rounded-[12px] border border-line bg-surface p-3 text-left transition-colors hover:border-white/40"
                    >
                      <span className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[8px] bg-black">
                        <img src={w.cover} alt="" loading="lazy" className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]" />
                      </span>
                      <span className="mt-3 block font-mono text-[13px] uppercase tracking-[0.06em]">{w.title}</span>
                      <span className="mt-1 flex justify-between font-sans text-[12px] text-dim">
                        <span className="truncate pr-2">{w.role}</span>
                        <span className="tabular-nums">{w.year}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
      {activeId && (
        <Suspense fallback={null}>
          <DetailPanel variant="modal" />
        </Suspense>
      )}
    </div>
  )
}
