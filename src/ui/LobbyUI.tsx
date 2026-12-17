import { useEffect, useRef } from 'react'
import { portfolio } from '../data/portfolio'
import { enterGallery } from '../lib/sequence'
import { useStore } from '../store/useStore'
import { CornerFrame } from './CornerFrame'

export function LobbyUI() {
  const phase = useStore((s) => s.phase)
  const setView = useStore((s) => s.setView)
  const btn = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    btn.current?.focus({ preventScroll: true })
  }, [])
  const leaving = phase === 'opening'
  return (
    <div
      className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-700 ease-museum"
      style={{ opacity: leaving ? 0 : 1 }}
    >
      <CornerFrame size={26} inset={24} />
      <div className="absolute left-8 top-8 hidden font-mono text-[11px] uppercase tracking-ui text-dim sm:block">
        <span className="text-fg">{portfolio.profile.name}</span> — Virtual exhibition
      </div>
      <div className="absolute right-8 top-8 hidden font-mono text-[11px] uppercase tracking-ui text-dim sm:block">
        Lobby // Entrance
      </div>
      <div className="absolute inset-x-0 bottom-10 flex flex-col items-center gap-4">
        <p className="font-mono text-[11px] uppercase tracking-ui text-dim">{portfolio.profile.role}</p>
        <button
          ref={btn}
          onClick={enterGallery}
          disabled={leaving}
          className="pointer-events-auto group relative flex items-center gap-3 rounded-full border border-white/40 bg-bg/40 px-9 py-3.5 font-mono text-[13px] uppercase tracking-[0.24em] text-fg backdrop-blur-sm transition-colors duration-200 hover:border-white hover:bg-white/10"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Enter
        </button>
        <button
          onClick={() => setView('list')}
          disabled={leaving}
          className="pointer-events-auto font-mono text-[11px] uppercase tracking-ui text-dim underline-offset-4 hover:text-fg hover:underline"
        >
          View as list →
        </button>
      </div>
    </div>
  )
}
