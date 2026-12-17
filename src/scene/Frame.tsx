import { useEffect, useMemo, useRef } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { LAYOUT } from '../config/layout'
import { QUALITY } from '../config/quality'
import { theme } from '../config/theme'
import type { FrameLayout } from '../lib/layout'
import { getArtTexture, releaseArtTexture, type Lod } from '../lib/textures'
import { hoverState, pointerState, setHovered } from '../lib/interaction'
import { rail } from '../lib/rail'
import { openWork } from '../lib/actions'
import { makeTextTexture } from '../lib/canvasText'
import { radialTexture, sheenTexture } from './bake'
import { useStore } from '../store/useStore'
import { playTick } from '../lib/audio'

/**
 * One framed work on the wall: frame/bezel, mat, self-lit artwork, glass sheen, plaque and a
 * hover glow. Isolated so it can later be swapped for a GLB frame model.
 */
export function Frame({ f }: { f: FrameLayout }) {
  const group = useRef<THREE.Group>(null)
  const artMat = useRef<THREE.MeshBasicMaterial>(null)
  const plaqueMat = useRef<THREE.MeshBasicMaterial>(null)
  const glowMat = useRef<THREE.MeshBasicMaterial>(null)
  const lod = useRef<Lod | null>(null)
  const lodTimer = useRef(Math.random() * 0.25)
  const video = useRef<{ el: HTMLVideoElement; tex: THREE.VideoTexture } | null>(null)

  const device = f.style === 'device'
  const frameColor = f.style === 'white' ? theme.scene.frameWhite : theme.scene.frameBlack
  const matColor = f.style === 'white' ? '#dcdad5' : '#e4e2dd'

  const plaqueTex = useMemo(
    () =>
      makeTextTexture({
        width: 512,
        height: 240,
        padding: 30,
        background: theme.scene.plaqueBg,
        lines: [
          { text: f.work.title.toUpperCase(), size: 34, weight: 600, color: theme.scene.plaqueText, letterSpacing: 2 },
          { text: `${f.zone.name} — ${f.work.year}`, size: 24, color: '#9a9a9a', gapBefore: 18, letterSpacing: 1 },
          { text: f.work.role, size: 20, color: '#7d7d7d', gapBefore: 14, font: 'sans' },
        ],
      }),
    [f],
  )
  useEffect(() => () => plaqueTex.dispose(), [plaqueTex])

  // LOD texture management + hover animation
  useFrame((_, dt) => {
    const s = useStore.getState()
    lodTimer.current -= dt
    if (lodTimer.current <= 0) {
      lodTimer.current = 0.25
      const q = QUALITY[s.quality]
      const d = Math.abs(rail.x - f.x)
      const isActive = s.activeWorkId === f.work.id
      let want: Lod = lod.current ?? 'low'
      if (isActive || d < q.hiResRadius) want = 'high'
      else if (d > q.hiResRadius + 6) want = 'low'
      if (want !== lod.current && artMat.current) {
        const tex = getArtTexture(f.work.cover, want, q.anisotropy)
        if (tex) {
          if (lod.current === 'high' && want === 'low') releaseArtTexture(f.work.cover, 'high')
          artMat.current.map = tex
          artMat.current.needsUpdate = true
          lod.current = want
        }
      }
      // optional video works: play only when near
      if (f.work.video && artMat.current) {
        if (want === 'high' && !video.current) {
          const el = document.createElement('video')
          el.src = f.work.video
          el.muted = true
          el.loop = true
          el.playsInline = true
          el.crossOrigin = 'anonymous'
          void el.play().catch(() => undefined)
          const tex = new THREE.VideoTexture(el)
          tex.colorSpace = THREE.SRGBColorSpace
          video.current = { el, tex }
          artMat.current.map = tex
          artMat.current.needsUpdate = true
        } else if (want === 'low' && video.current) {
          video.current.el.pause()
          video.current.tex.dispose()
          video.current = null
          lod.current = null // force re-apply of the image texture next tick
        }
      }
    }

    const h = hoverState.boost[f.index]
    if (group.current) group.current.position.z = LAYOUT.frameDepth / 2 + 0.005 + h * 0.02
    if (plaqueMat.current) plaqueMat.current.color.setScalar(0.72 + h * 0.28)
    if (glowMat.current) glowMat.current.opacity = h * 0.22
    if (artMat.current) artMat.current.color.setScalar(0.9 + h * 0.1)
  })

  useEffect(
    () => () => {
      if (video.current) {
        video.current.el.pause()
        video.current.tex.dispose()
      }
    },
    [],
  )

  const onOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    if (e.pointerType === 'touch' || useStore.getState().phase !== 'gallery') return
    setHovered(f.index)
    playTick(2400)
  }
  const onOut = () => {
    if (hoverState.index === f.index) setHovered(-1)
  }
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    if (pointerState.moved || useStore.getState().phase !== 'gallery') return
    openWork(f.work.id)
  }

  const plaqueX = f.outerW / 2 + LAYOUT.plaque.offsetX + LAYOUT.plaque.width / 2
  const plaqueY = Math.min(LAYOUT.plaque.y, f.y - f.outerH / 2 + LAYOUT.plaque.height / 2) - f.y

  return (
    <group position={[f.x, f.y, 0]}>
      {/* hover glow on the wall */}
      <mesh position={[0, 0.25, 0.004]} renderOrder={1}>
        <planeGeometry args={[f.outerW + 2.4, f.outerH + 2.4]} />
        <meshBasicMaterial
          ref={glowMat}
          map={radialTexture()}
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          color={f.zone.tint === '#ffffff' ? '#fff4e6' : f.zone.tint}
          toneMapped={false}
        />
      </mesh>

      <group ref={group} onPointerOver={onOver} onPointerOut={onOut} onClick={onClick}>
        {device ? (
          <>
            <RoundedBox args={[f.outerW, f.outerH, LAYOUT.frameDepth]} radius={0.035} smoothness={3}>
              <meshStandardMaterial color="#0c0c0d" metalness={0.55} roughness={0.32} />
            </RoundedBox>
            <mesh position={[0, -f.outerH / 2 + LAYOUT.deviceBezel * 0.5, LAYOUT.frameDepth / 2 + 0.001]}>
              <circleGeometry args={[0.008, 12]} />
              <meshBasicMaterial color="#3a3a3a" />
            </mesh>
          </>
        ) : (
          <>
            <mesh>
              <boxGeometry args={[f.outerW, f.outerH, LAYOUT.frameDepth]} />
              <meshStandardMaterial color={frameColor} roughness={0.55} metalness={0.05} />
            </mesh>
            <mesh position={[0, 0, LAYOUT.frameDepth / 2 + 0.001]}>
              <planeGeometry args={[f.artW + LAYOUT.matWidth * 2, f.artH + LAYOUT.matWidth * 2]} />
              <meshStandardMaterial color={matColor} roughness={0.9} />
            </mesh>
            {/* mat bevel shadow */}
            <mesh position={[0, 0, LAYOUT.frameDepth / 2 + 0.0015]}>
              <planeGeometry args={[f.artW + 0.012, f.artH + 0.012]} />
              <meshBasicMaterial color="#000" transparent opacity={0.55} />
            </mesh>
          </>
        )}
        {/* artwork (self-lit) */}
        <mesh position={[0, 0, LAYOUT.frameDepth / 2 + 0.002]} name={`art-${f.work.id}`}>
          <planeGeometry args={[f.artW, f.artH]} />
          <meshBasicMaterial ref={artMat} color="#e6e6e6" toneMapped={false} />
        </mesh>
        {/* glass sheen */}
        <mesh position={[0, 0, LAYOUT.frameDepth / 2 + 0.004]} raycast={() => null}>
          <planeGeometry args={[f.artW, f.artH]} />
          <meshBasicMaterial
            map={sheenTexture()}
            transparent
            opacity={0.07}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* plaque */}
      <mesh
        position={[plaqueX, plaqueY, 0.012]}
        onClick={(e) => {
          e.stopPropagation()
          if (!pointerState.moved && useStore.getState().phase === 'gallery') {
            playTick()
            openWork(f.work.id)
          }
        }}
      >
        <boxGeometry args={[LAYOUT.plaque.width, LAYOUT.plaque.height, 0.012]} />
        <meshBasicMaterial ref={plaqueMat} map={plaqueTex} toneMapped={false} />
      </mesh>
    </group>
  )
}
