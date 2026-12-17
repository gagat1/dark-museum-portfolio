import { portfolio } from '../data/portfolio'
import { useStore } from '../store/useStore'
import { playTick } from '../lib/audio'
import { returnToLobby } from '../lib/sequence'
import { CornerFrame } from './CornerFrame'
import { IconFullscreen, IconList, IconMap, IconSound } from './Icons'

function ZoneIndicator() {
  const layout = useStore((s) => s.layout)
  const focused = useStore((s) => s.focusedIndex)
  const active = useStore((s) => s.activeWorkId)
  if (!layout?.frames.length) return null
  const idx = active ? layout.frames.findIndex((f) => f.work.id === active) : focused
  const f = layout.frames[Math.max(0, idx)]
  const z = layout.zones[f.zoneIndex]
  return (
    <div
      className="flex items-center gap-3 rounded-[10px] border border-line bg-bg/50 px-4 py-2 font-mono text-[12px] uppercase tracking-ui backdrop-blur-md"
      aria-live="polite"
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: z.zone.tint }} aria-hidden />
      <span className="text-fg">{z.zone.name}</span>
      <span className="tabular-nums text-accent">
        {f.indexInZone + 1}/{z.count}
      </span>
    </div>
  )
}

export function Hud() {
  const mode = useStore((s) => s.mode)
  const setMode = useStore((s) => s.setMode)
  const audioOn = useStore((s) => s.audioOn)
  const setAudio = useStore((s) => s.setAudio)
  const setDirectoryOpen = useStore((s) => s.setDirectoryOpen)
  const setView = useStore((s) => s.setView)
  const panelOpen = useStore((s) => !!s.activeWorkId)

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void document.documentElement.requestFullscreen?.().catch(() => undefined)
  }

  return (
    <>
      <CornerFrame size={22} inset={14} className="z-10" />
      <header
        data-ui
        className="absolute inset-x-0 top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-white/[0.07] bg-gradient-to-b from-bg/80 to-bg/30 px-4 backdrop-blur-[2px] sm:px-8 fade-in"
      >
        <div className="flex min-w-0 items-center gap-4">
          <button
            onClick={() => void returnToLobby()}
            className="truncate font-mono text-[12px] uppercase tracking-ui text-fg sm:text-[13px]"
            title="Back to the lobby"
          >
            {portfolio.profile.name}
            <span className="hidden text-dim md:inline"> — Virtual exhibition</span>
          </button>
        </div>

        <div className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 sm:block">
          <ZoneIndicator />
        </div>

        <nav className="flex items-center gap-2" aria-label="Exhibition controls">
          <div
            className="hidden items-center rounded-[10px] border border-line p-0.5 font-mono text-[11px] uppercase tracking-ui md:flex"
            role="group"
            aria-label="Control mode"
          >
            {(['easy', 'normal'] as const).map((m) => (
              <button
                key={m}
                onClick={() => {
                  setMode(m)
                  playTick()
                }}
                aria-pressed={mode === m}
                className={`rounded-[8px] px-2.5 py-1.5 transition-colors ${mode === m ? 'bg-white/10 text-fg' : 'text-dim hover:text-fg'}`}
              >
                {m}
              </button>
            ))}
          </div>
          <button
            className="btn-icon"
            onClick={() => setAudio(!audioOn)}
            aria-pressed={audioOn}
            aria-label={audioOn ? 'Mute sound' : 'Turn sound on'}
            title={audioOn ? 'Sound on' : 'Sound off'}
          >
            <IconSound on={audioOn} />
          </button>
          <button className="btn-icon hidden sm:inline-flex" onClick={toggleFullscreen} aria-label="Toggle fullscreen">
            <IconFullscreen />
          </button>
          <button className="btn-icon" onClick={() => setView('list')} aria-label="View as list" title="View as list">
            <IconList />
          </button>
          <button
            className="btn"
            onClick={() => {
              playTick()
              setDirectoryOpen(true)
            }}
            aria-haspopup="dialog"
            disabled={panelOpen}
          >
            <IconMap />
            <span className="hidden sm:inline">Directory</span>
          </button>
        </nav>
      </header>
    </>
  )
}
