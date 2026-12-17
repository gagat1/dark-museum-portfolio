import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { LAYOUT } from '../config/layout'
import { QUALITY } from '../config/quality'
import { theme } from '../config/theme'
import type { GalleryLayout } from '../lib/layout'
import { hoverState } from '../lib/interaction'
import { useStore } from '../store/useStore'
import { bakeFloor, bakeWall } from './bake'
import { Floor } from './Floor'
import { WorkWall } from './WorkWall'
import { SpotCones, type ConeSpec } from './SpotCone'
import { Dust } from './Dust'

const mixHex = (a: string, b: string, t: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString()

/** The long gallery room: work wall, floor, ceiling with track lights, cones and dust. */
export function Gallery({ layout }: { layout: GalleryLayout }) {
  const quality = useStore((s) => s.quality)
  const reduced = useStore((s) => s.reducedMotion)
  const q = QUALITY[quality]

  const wallTex = useMemo(() => bakeWall(layout), [layout])
  const floorTex = useMemo(() => bakeFloor(layout, LAYOUT.roomDepth), [layout])
  useEffect(
    () => () => {
      wallTex.dispose()
      floorTex.dispose()
    },
    [wallTex, floorTex],
  )

  const cx = (layout.wallStart + layout.wallEnd) / 2
  const len = layout.wallLength

  const cones: ConeSpec[] = useMemo(
    () =>
      layout.frames.map((f) => ({
        apex: [f.x, LAYOUT.lampY - 0.08, 1.25],
        target: [f.x, LAYOUT.coneBottomY, 0.12],
        radius: Math.max(0.95, f.outerW * 0.55),
        color: mixHex(theme.scene.spot, f.zone.tint, 0.15),
        intensity: theme.name === 'dark' ? 0.2 : 0.07,
      })),
    [layout],
  )
  const dustCenters = useMemo(
    () => layout.frames.map((f) => [f.x, 2.6, 0.9] as [number, number, number]),
    [layout],
  )

  // Lamp housings: one instanced mesh for all fixtures
  const lampGeom = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.07, 0.09, 0.26, 16)
    g.rotateX(-0.55)
    return g
  }, [])
  const lampMatrices = useMemo(() => {
    const o = new THREE.Object3D()
    return layout.frames.map((f) => {
      o.position.set(f.x, LAYOUT.lampY + 0.05, 1.28)
      o.updateMatrix()
      return o.matrix.clone()
    })
  }, [layout])

  // smooth hover values (shared by cones, frames, plaques)
  useFrame((_, dt) => {
    const k = 1 - Math.exp(-dt * 10)
    for (let i = 0; i < layout.frames.length; i++) {
      hoverState.boost[i] += (hoverState.target[i] - hoverState.boost[i]) * k
    }
  })

  return (
    <group>
      {/* work wall */}
      <mesh position={[cx, LAYOUT.wallHeight / 2, LAYOUT.wallZ]}>
        <planeGeometry args={[len, LAYOUT.wallHeight]} />
        <meshBasicMaterial map={wallTex} toneMapped={false} />
      </mesh>
      {/* black beyond the wall ends */}
      <mesh position={[cx, LAYOUT.wallHeight / 2, -0.02]}>
        <planeGeometry args={[len + 80, LAYOUT.wallHeight + 4]} />
        <meshBasicMaterial color={theme.scene.background} />
      </mesh>

      <Floor
        width={len + 40}
        depth={LAYOUT.roomDepth}
        position={[cx, 0, LAYOUT.roomDepth / 2]}
        emissiveMap={floorTex}
      />
      {/* baseboard */}
      <mesh position={[cx, 0.04, 0.02]}>
        <boxGeometry args={[len, 0.08, 0.04]} />
        <meshBasicMaterial color="#050505" />
      </mesh>

      {/* ceiling + track rails */}
      <mesh position={[cx, LAYOUT.ceilingHeight, LAYOUT.roomDepth / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[len + 40, LAYOUT.roomDepth]} />
        <meshBasicMaterial color={theme.scene.ceiling} />
      </mesh>
      {[1.28, 3.6].map((z) => (
        <mesh key={z} position={[cx, LAYOUT.ceilingHeight - 0.08, z]}>
          <boxGeometry args={[len, 0.05, 0.06]} />
          <meshStandardMaterial color="#1a1a1a" metalness={0.6} roughness={0.4} />
        </mesh>
      ))}
      <instancedMesh
        args={[lampGeom, undefined, lampMatrices.length]}
        ref={(m) => {
          if (!m) return
          lampMatrices.forEach((mat, i) => m.setMatrixAt(i, mat))
          m.instanceMatrix.needsUpdate = true
          m.computeBoundingSphere()
        }}
      >
        <meshStandardMaterial color="#141414" metalness={0.7} roughness={0.35} />
      </instancedMesh>
      {/* stems from the track to each lamp */}
      {layout.frames.map((f) => (
        <mesh key={`stem-${f.work.id}`} position={[f.x, (LAYOUT.ceilingHeight + LAYOUT.lampY) / 2, 1.28]}>
          <boxGeometry args={[0.02, LAYOUT.ceilingHeight - LAYOUT.lampY, 0.02]} />
          <meshBasicMaterial color="#1c1c1c" />
        </mesh>
      ))}
      {/* bright lamp lenses */}
      {layout.frames.map((f) => (
        <mesh key={f.work.id} position={[f.x, LAYOUT.lampY - 0.07, 1.22]} rotation={[-Math.PI / 2 + 0.55, 0, 0]}>
          <circleGeometry args={[0.06, 16]} />
          <meshBasicMaterial color={[2.4, 2.3, 2.1]} toneMapped={false} />
        </mesh>
      ))}

      <SpotCones cones={cones} boost={hoverState.boost} />
      {q.dust && !reduced && <Dust centers={dustCenters} />}

      <WorkWall layout={layout} />
    </group>
  )
}
