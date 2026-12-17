import { useEffect, useRef, useState } from 'react'
import { portfolio } from '../data/portfolio'
import type { Work } from '../data/types'
import { useStore } from '../store/useStore'
import { closeWork, stepWork } from '../lib/actions'
import { useFocusTrap } from '../hooks/useFocusTrap'
import { CornerFrame } from './CornerFrame'
import { IconArrowLeft, IconArrowRight, IconChevronLeft, IconChevronRight, IconClose, IconExternal } from './Icons'

function Carousel({ work }: { work: Work }) {
  const images = work.images?.length ? work.images : [work.cover]
  const [i, setI] = useState(0)
  const startX = useRef<number | null>(null)
  useEffect(() => {
    setI(0)
  }, [work.id])
  const go = (d: number) => setI((v) => (v + d + images.length) % images.length)
  return (
    <div
      data-carousel
      className="relative overflow-hidden rounded-[12px] border border-line bg-black"
      role="group"
      aria-roledescription="carousel"
      aria-label={`${work.title} images`}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') go(-1)
        if (e.key === 'ArrowRight') go(1)
      }}
      onPointerDown={(e) => (startX.current = e.clientX)}
      onPointerUp={(e) => {
        if (startX.current === null) return
        const dx = e.clientX - startX.current
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1)
        startX.current = null
      }}
    >
      <div className="flex transition-transform duration-500 ease-museum" style={{ transform: `translateX(-${i * 100}%)` }}>
        {images.map((src, k) => (
          <div key={src + k} className="flex aspect-[16/10] w-full shrink-0 items-center justify-center p-4" aria-hidden={k !== i}>
            <img
              src={src}
              alt={`${work.title} — image ${k + 1} of ${images.length}`}
              loading="lazy"
              draggable={false}
              className="max-h-full max-w-full rounded-[4px] object-contain shadow-[0_10px_40px_rgba(0,0,0,0.6)]"
            />
          </div>
        ))}
      </div>
      {images.length > 1 && (
        <>
          <button className="btn-icon absolute left-3 top-1/2 -translate-y-1/2 bg-bg/60" onClick={() => go(-1)} aria-label="Previous image">
            <IconChevronLeft />
          </button>
          <button className="btn-icon absolute right-3 top-1/2 -translate-y-1/2 bg-bg/60" onClick={() => go(1)} aria-label="Next image">
            <IconChevronRight />
          </button>
          <span className="absolute bottom-2.5 right-3 rounded-full bg-bg/70 px-2 py-0.5 font-mono text-[10px] tabular-nums text-fg/80" aria-live="polite">
            {i + 1} / {images.length}
          </span>
        </>
      )}
    </div>
  )
}

function LivePreview({ url, title }: { url: string; title: string }) {
  const [on, setOn] = useState(false)
  const [state, setState] = useState<'loading' | 'loaded' | 'blocked'>('loading')
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!on) return
    setState('loading')
    box.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    const t = window.setTimeout(() => setState((s) => (s === 'loading' ? 'blocked' : s)), 8000)
    return () => window.clearTimeout(t)
  }, [on, url])
  return (
    <div ref={box} className="rounded-[12px] border border-line">
      <div className="flex items-center justify-between px-4 py-3">
        <span className="ui-label text-dim">Live preview</span>
        <button
          role="switch"
          aria-checked={on}
          onClick={() => setOn(!on)}
          className={`relative h-6 w-11 rounded-full border transition-colors ${on ? 'border-accent bg-accent/30' : 'border-line bg-white/5'}`}
          aria-label="Toggle live preview"
        >
          <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
        </button>
      </div>
      {on && (
        <div className="relative aspect-[16/10] border-t border-line bg-black">
          {state !== 'blocked' && (
            <iframe
              src={url}
              title={`${title} live preview`}
              loading="lazy"
              tabIndex={-1}
              sandbox="allow-scripts allow-same-origin allow-popups"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full bg-white"
              onLoad={() => setState('loaded')}
            />
          )}
          {state === 'loading' && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center font-mono text-[11px] uppercase tracking-ui text-dim">
              Loading preview…
            </div>
          )}
          {state === 'blocked' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
              <p className="font-sans text-[13px] text-dim">This site can’t be embedded here (it may block iframes).</p>
              <a className="btn" href={url} target="_blank" rel="noreferrer">
                Open in new tab <IconExternal size={14} />
              </a>
            </div>
          )}
        </div>
      )}
      {on && state !== 'blocked' && (
        <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-2.5">
          <span className="font-sans text-[12px] text-dim">Blank or blocked? Some sites refuse embedding.</span>
          <a className="shrink-0 font-mono text-[11px] uppercase tracking-ui text-fg hover:text-accent" href={url} target="_blank" rel="noreferrer">
            Open in new tab ↗
          </a>
        </div>
      )}
    </div>
  )
}

/**
 * Work detail panel: right side panel on desktop, bottom sheet on mobile, or a modal over the
 * list view. Focus-trapped; Esc / X close; Left/Right switch works.
 */
export default function DetailPanel({ variant = 'side' }: { variant?: 'side' | 'modal' }) {
  const id = useStore((s) => s.activeWorkId)
  const layout = useStore((s) => s.layout)
  const ref = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  useFocusTrap(ref, !!id, closeBtn)
  useEffect(() => {
    if (scroller.current) scroller.current.scrollTop = 0
  }, [id])

  const works = layout?.frames.map((f) => f.work) ?? portfolio.works
  const index = works.findIndex((w) => w.id === id)
  const work = works[index]
  if (!id || !work) return null
  const zone = portfolio.zones.find((z) => z.id === work.zoneId)!
  const zoneIdx = portfolio.zones.indexOf(zone)
  const caseLink = work.links.find((l) => l.kind === 'case-study')
  const liveLink = work.links.find((l) => l.kind === 'live')
  const others = work.links.filter((l) => l !== caseLink && l !== liveLink)
  const pad = (n: number) => String(n).padStart(2, '0')

  const shell =
    variant === 'modal'
      ? 'fixed inset-0 z-50 flex items-stretch justify-end sm:p-3'
      : 'absolute z-30 inset-x-0 bottom-0 max-h-[56vh] min-[900px]:inset-x-auto min-[900px]:right-3 min-[900px]:top-[76px] min-[900px]:bottom-3 min-[900px]:max-h-none min-[900px]:w-[var(--panel-w)]'

  return (
    <div className={shell} data-ui>
      {variant === 'modal' && <div className="absolute inset-0 bg-bg/70 backdrop-blur-sm fade-in" onClick={closeWork} />}
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="work-title"
        className={`relative flex h-full w-full flex-col border border-line bg-surface/95 backdrop-blur-xl ${
          variant === 'modal'
            ? 'max-w-[560px] panel-in sm:rounded-[14px]'
            : 'rounded-t-[16px] sheet-in min-[900px]:rounded-[14px] min-[900px]:panel-in'
        }`}
      >
        <CornerFrame size={12} inset={-1} crosshair={false} />
        <div className="flex items-center justify-between border-b border-line px-6 py-3.5">
          <span className="ui-label text-dim">
            Exhibition // Gallery {pad(zoneIdx + 1)}
          </span>
          <button ref={closeBtn} onClick={closeWork} className="flex items-center gap-2 font-mono text-[12px] uppercase tracking-ui text-fg hover:text-accent" aria-label="Close detail panel">
            <IconClose size={14} /> Close
          </button>
        </div>

        <div ref={scroller} className="list-scroll flex-1 px-6 pb-6 pt-6">
          <h2 id="work-title" className="font-mono text-[22px] font-medium uppercase leading-tight tracking-[0.04em] text-fg sm:text-[24px]">
            <span className="text-dim">Project_{pad(index + 1)} //</span> {work.title}
          </h2>
          <span className="mt-3 inline-flex items-center gap-2 rounded-[6px] border border-line px-2.5 py-1 font-mono text-[11px] uppercase tracking-ui">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: zone.tint }} />
            {zone.name}
          </span>

          <dl className="mt-6 grid gap-2 border-t border-line pt-5 font-mono text-[12px] uppercase tracking-[0.08em]">
            <div className="flex gap-2">
              <dt className="text-dim">Role:</dt>
              <dd>{work.role}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-dim">Year:</dt>
              <dd className="tabular-nums">{work.year}</dd>
            </div>
          </dl>
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Tools">
            {work.tools.map((t) => (
              <li key={t} className="chip">
                {t}
              </li>
            ))}
          </ul>

          <p className="mt-6 border-t border-line pt-5 font-sans text-[15px] leading-relaxed text-fg/85">{work.description}</p>

          {work.caseStudy && (
            <div className="mt-6 grid gap-4 rounded-[12px] border border-line bg-surface-2 p-5">
              {(
                [
                  ['Problem', work.caseStudy.problem],
                  ['Process', work.caseStudy.process],
                  ['Outcome', work.caseStudy.outcome],
                ] as const
              ).map(([k, v], i) => (
                <div key={k} className="grid grid-cols-[84px_1fr] gap-3">
                  <span className="font-mono text-[11px] uppercase tracking-ui text-accent">
                    0{i + 1} {k}
                  </span>
                  <p className="font-sans text-[13px] leading-relaxed text-fg/80">{v}</p>
                </div>
              ))}
              {caseLink && (
                <a href={caseLink.url} target="_blank" rel="noreferrer" className="font-mono text-[11px] uppercase tracking-ui text-fg underline-offset-4 hover:underline">
                  Read the full case study →
                </a>
              )}
            </div>
          )}

          <div className="mt-6">
            <Carousel work={work} />
          </div>

          {work.embedUrl && (
            <div className="mt-4">
              <LivePreview url={work.embedUrl} title={work.title} />
            </div>
          )}

          <div className="mt-6 grid gap-3">
            {caseLink && (
              <a className="btn-primary" href={caseLink.url} target="_blank" rel="noreferrer">
                {caseLink.label} <IconArrowRight />
              </a>
            )}
            {liveLink && (
              <a className={caseLink ? 'btn-secondary' : 'btn-primary'} href={liveLink.url} target="_blank" rel="noreferrer">
                {liveLink.label} <IconExternal />
              </a>
            )}
            {others.length > 0 && (
              <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1">
                {others.map((l) => (
                  <a key={l.url + l.label} href={l.url} target="_blank" rel="noreferrer" className="font-mono text-[11px] uppercase tracking-ui text-dim underline-offset-4 hover:text-fg hover:underline">
                    {l.label} ↗
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line px-6 py-4">
          <div className="flex gap-3">
            <button className="btn" onClick={() => stepWork(-1)} aria-label="Previous work">
              <IconArrowLeft size={14} /> Prev
            </button>
            <button className="btn" onClick={() => stepWork(1)} aria-label="Next work">
              Next <IconArrowRight size={14} />
            </button>
          </div>
          <span className="font-mono text-[12px] tabular-nums text-dim">
            {pad(index + 1)} / {pad(works.length)}
          </span>
        </div>
      </div>
    </div>
  )
}
