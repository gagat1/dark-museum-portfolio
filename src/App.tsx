import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { applyThemeToCss } from './config/theme'
import { portfolio } from './data/portfolio'
import { useHashRoute } from './hooks/useHashRoute'
import { useRailInput } from './hooks/useRailInput'
import { detectDevice } from './lib/detect'
import { preloadImages } from './lib/images'
import { computeLayout } from './lib/layout'
import { arriveInGallery } from './lib/sequence'
import { Experience } from './scene/Experience'
import { useStore } from './store/useStore'
import { ControlsHint } from './ui/ControlsHint'
import { Cursor } from './ui/Cursor'
import { Directory } from './ui/Directory'
import { EdgeHints } from './ui/EdgeHints'
import { Hud } from './ui/Hud'
import { LoadingScreen } from './ui/LoadingScreen'
import { LobbyUI } from './ui/LobbyUI'
import { Minimap } from './ui/Minimap'
import { ModeSelect } from './ui/ModeSelect'
import { SeoContent } from './ui/SeoContent'

// Code-split: heavy / rarely needed UI
const DetailPanel = lazy(() => import('./ui/DetailPanel'))
const Fallback2D = lazy(() => import('./ui/Fallback2D'))

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

export default function App() {
  const phase = useStore((s) => s.phase)
  const view = useStore((s) => s.view)
  const webgl = useStore((s) => s.webgl)
  const activeWorkId = useStore((s) => s.activeWorkId)
  const pendingWorkId = useStore((s) => s.pendingWorkId)
  const [device] = useState(detectDevice)
  const [loaderMounted, setLoaderMounted] = useState(true)
  const surface = useRef<HTMLDivElement>(null)

  useHashRoute()
  useRailInput(surface)

  // Boot: theme, device tier, fonts + images (real progress), layout.
  useEffect(() => {
    applyThemeToCss()
    document.title = `${portfolio.profile.name} — Portfolio · A Virtual Exhibition`
    const s = useStore.getState()
    s.setWebgl(device.webgl)
    s.setQuality(device.tier)
    const params = new URLSearchParams(location.search)
    const forced = params.get('view')
    if (!device.webgl || forced === 'list' || (device.veryLow && forced !== '3d')) s.setView('list')

    let cancelled = false
    ;(async () => {
      const fonts = Promise.all(
        ['300 16px "JetBrains Mono"', '400 16px "JetBrains Mono"', '500 16px "JetBrains Mono"', '600 16px "JetBrains Mono"', '400 16px Inter'].map(
          (f) => document.fonts.load(f),
        ),
      ).catch(() => undefined)
      await preloadImages(
        portfolio.works.map((w) => w.cover),
        (p) => s.setLoadProgress(p * 0.96),
      )
      await fonts
      if (cancelled) return
      s.setLayout(computeLayout(portfolio))
      s.setLoadProgress(1)
      await sleep(450)
      s.setPhase('select')
      await sleep(800)
      setLoaderMounted(false)
    })()
    return () => {
      cancelled = true
    }
  }, [device])

  // Deep links in the list view open immediately
  useEffect(() => {
    if (view === 'list' && pendingWorkId && phase !== 'loading') {
      useStore.getState().setActiveWork(pendingWorkId)
      useStore.getState().setPendingWork(null)
    }
  }, [view, pendingWorkId, phase])

  const onModeChosen = () => {
    const s = useStore.getState()
    if (s.pendingWorkId) void arriveInGallery(false)
    else s.setPhase('lobby')
  }

  const show3d = view === '3d' && webgl
  const inGallery = phase === 'gallery' && show3d

  return (
    <main className="relative h-full w-full select-none overflow-hidden">
      {webgl && (
        <div
          id="gallery-surface"
          ref={surface}
          tabIndex={inGallery ? 0 : -1}
          role="application"
          aria-roledescription="3D gallery"
          aria-label="Gallery wall. In Normal mode use the arrow keys or A and D to move, Tab to step through works, Enter to open."
          className="absolute inset-0 touch-none outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--accent)]"
          style={{ visibility: show3d ? 'visible' : 'hidden' }}
        >
          <Experience mobile={device.mobile} paused={!show3d} />
          <div className="dimmer z-[5]" data-on={!!activeWorkId && inGallery} />
        </div>
      )}

      {show3d && phase === 'select' && <ModeSelect onChosen={onModeChosen} />}
      {show3d && (phase === 'lobby' || phase === 'opening') && <LobbyUI />}
      {inGallery && (
        <>
          <Hud />
          {!activeWorkId && (
            <>
              <Minimap />
              <EdgeHints />
              <ControlsHint />
            </>
          )}
          <Directory />
          {activeWorkId && (
            <Suspense fallback={null}>
              <DetailPanel />
            </Suspense>
          )}
        </>
      )}

      {view === 'list' && phase !== 'loading' && (
        <Suspense fallback={null}>
          <Fallback2D />
        </Suspense>
      )}

      {loaderMounted && <LoadingScreen leaving={phase !== 'loading'} />}
      <div id="curtain" className="pointer-events-none absolute inset-0 z-50 bg-black opacity-0" aria-hidden />
      {show3d && <Cursor />}
      {show3d && <SeoContent />}
    </main>
  )
}
