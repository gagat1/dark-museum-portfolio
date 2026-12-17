import { lazy, Suspense, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import { LAYOUT } from '../config/layout'
import { QUALITY, TIER_ORDER } from '../config/quality'
import { theme } from '../config/theme'
import { useStore } from '../store/useStore'
import { closeWork } from '../lib/actions'
import { pointerState, setHovered } from '../lib/interaction'
import { setRailBounds } from '../lib/rail'
import { CameraRig } from './CameraRig'
import { Gallery } from './Gallery'
import { Lobby } from './Lobby'
import { EffectsBoundary, RenderGuard } from './RenderGuard'

const Effects = lazy(() => import('./Effects'))

export function Experience({ mobile, paused }: { mobile: boolean; paused: boolean }) {
  const layout = useStore((s) => s.layout)
  const phase = useStore((s) => s.phase)
  const quality = useStore((s) => s.quality)
  const q = QUALITY[quality]

  useEffect(() => {
    if (layout) setRailBounds(layout.railMin, layout.railMax)
  }, [layout])

  if (!layout) return null
  const showLobby = phase !== 'gallery'
  const showGallery = phase === 'opening' || phase === 'gallery'
  const dpr: [number, number] = [q.dpr[0], Math.min(q.dpr[1], mobile ? 1.5 : 2)]

  return (
    <Canvas
      flat
      frameloop={paused ? 'never' : 'always'}
      dpr={dpr}
      gl={{ antialias: quality !== 'low', powerPreference: 'high-performance', alpha: false, stencil: false }}
      camera={{
        fov: LAYOUT.fov,
        near: 0.05,
        far: 50,
        position: [0, LAYOUT.cameraHeight, LAYOUT.lobbyZ + LAYOUT.lobbyCameraDistance],
      }}
      onCreated={({ gl }) => {
        gl.setClearColor(theme.scene.background)
        gl.outputColorSpace = THREE.SRGBColorSpace
      }}
      onPointerMissed={() => {
        setHovered(-1)
        if (!pointerState.moved && useStore.getState().activeWorkId) closeWork()
      }}
      aria-hidden
    >
      <color attach="background" args={[theme.scene.background]} />
      <fog attach="fog" args={[theme.scene.fog, 9, 27]} />
      <ambientLight intensity={1.1} />
      <directionalLight position={[0, 6, 6]} intensity={2.8} />
      <PerformanceMonitor
        flipflops={2}
        onDecline={() => {
          const s = useStore.getState()
          if (s.qualityLocked) return
          const i = TIER_ORDER.indexOf(s.quality)
          if (i > 0) s.setQuality(TIER_ORDER[i - 1])
        }}
      />
      <RenderGuard frameloop={paused ? 'never' : 'always'} />
      <CameraRig />
      {showLobby && <Lobby />}
      <group visible={showGallery}>
        <Gallery layout={layout} />
      </group>
      {q.postprocessing && (
        <EffectsBoundary>
          <Suspense fallback={null}>
            <Effects />
          </Suspense>
        </EffectsBoundary>
      )}
    </Canvas>
  )
}
