import { useEffect, useRef } from 'react'
import { useStore, type ControlMode } from '../store/useStore'
import { CornerFrame } from './CornerFrame'
import { playTick, startAmbient } from '../lib/audio'

interface Props {
  onChosen: (mode: ControlMode) => void
}

const OPTIONS: { id: ControlMode; label: string; sub: string }[] = [
  { id: 'easy', label: 'EASY', sub: 'mouse wheel only' },
  { id: 'normal', label: 'NORMAL', sub: 'keyboard with mouse' },
]

export function ModeSelect({ onChosen }: Props) {
  const mode = useStore((s) => s.mode)
  const modeChosen = useStore((s) => s.modeChosen)
  const setMode = useStore((s) => s.setMode)
  const setView = useStore((s) => s.setView)
  const first = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    first.current?.focus({ preventScroll: true })
  }, [])

  const choose = (m: ControlMode) => {
    setMode(m)
    playTick()
    startAmbient()
    onChosen(m)
  }

  return (
    <div className="grain absolute inset-0 z-30 flex items-center justify-center bg-black fade-in" role="dialog" aria-modal="true" aria-labelledby="welcome-title">
      <div className="relative flex w-[min(720px,88vw)] flex-col items-center px-6 py-16 sm:py-24">
        <CornerFrame size={22} />
        <h1 id="welcome-title" className="font-mono text-[44px] font-medium tracking-[0.08em] text-fg sm:text-[64px]">
          WELCOME
        </h1>
        <p className="mt-3 font-mono text-[12px] uppercase tracking-[0.22em] text-accent">Select your control mode</p>
        <div className="mt-10 flex w-full flex-col gap-4 sm:mt-12 sm:w-auto sm:flex-row">
          {OPTIONS.map((o, i) => {
            const selected = modeChosen && mode === o.id
            return (
              <button
                key={o.id}
                ref={i === 0 ? first : undefined}
                onClick={() => choose(o.id)}
                className={`group flex min-w-[220px] flex-col items-center gap-1.5 rounded-full border px-10 py-4 font-mono transition-colors duration-200 ${
                  selected ? 'border-white/80 bg-white/[0.06]' : 'border-white/30 hover:border-white/80 hover:bg-white/[0.05]'
                }`}
                aria-describedby={`mode-${o.id}-sub`}
              >
                <span className="text-[17px] tracking-[0.2em] text-fg">{o.label}</span>
                <span id={`mode-${o.id}-sub`} className="text-[11px] lowercase tracking-[0.08em] text-dim group-hover:text-fg/80">
                  {o.sub}
                </span>
              </button>
            )
          })}
        </div>
        <button
          onClick={() => setView('list')}
          className="mt-10 font-mono text-[11px] uppercase tracking-ui text-dim underline-offset-4 hover:text-fg hover:underline"
        >
          View as list →
        </button>
      </div>
    </div>
  )
}
