import { useEffect, useReducer, useState } from 'react'
import { diagnostics } from '../lib/diagnostics'
import { useStore } from '../store/useStore'

/** Open the site with ?debug to see renderer info, quality tier, FPS and render fallbacks. */
export function DebugPanel() {
  const [, rerender] = useReducer((n: number) => n + 1, 0)
  const [fps, setFps] = useState(0)
  const phase = useStore((s) => s.phase)
  const quality = useStore((s) => s.quality)
  const locked = useStore((s) => s.qualityLocked)
  const view = useStore((s) => s.view)

  useEffect(() => diagnostics.subscribe(rerender), [])
  useEffect(() => {
    let frames = 0
    let last = performance.now()
    let raf = 0
    const loop = (t: number) => {
      frames++
      if (t - last >= 1000) {
        setFps(Math.round((frames * 1000) / (t - last)))
        frames = 0
        last = t
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  const rows: [string, string][] = [
    ['phase', phase],
    ['view', view],
    ['quality', `${quality}${locked ? ' (locked)' : ''}`],
    ['fps', String(fps)],
    ...Object.entries(diagnostics.info),
  ]
  return (
    <div className="pointer-events-auto fixed bottom-3 right-3 z-[70] max-w-[380px] rounded-[10px] border border-line bg-bg/85 p-3 font-mono text-[10px] leading-relaxed text-fg backdrop-blur">
      <p className="mb-1 uppercase tracking-ui text-accent">Debug</p>
      {rows.map(([k, v]) => (
        <p key={k} className="break-words">
          <span className="text-dim">{k}:</span> {v}
        </p>
      ))}
      {diagnostics.entries.length > 0 && (
        <div className="mt-2 border-t border-line pt-2">
          {diagnostics.entries.map((e, i) => (
            <p key={i} className="break-words text-accent">
              {e}
            </p>
          ))}
        </div>
      )}
    </div>
  )
}
