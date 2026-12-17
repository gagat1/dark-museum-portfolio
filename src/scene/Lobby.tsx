import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { LAYOUT } from '../config/layout'
import { theme } from '../config/theme'
import { portfolio } from '../data/portfolio'
import { makeTextTexture } from '../lib/canvasText'
import { rig } from '../lib/rig'
import { bakeLobbyWall, radialTexture } from './bake'
import { Door } from './Door'
import { Floor } from './Floor'
import { SpotCones, type ConeSpec } from './SpotCone'

const ROOM_W = 14
const ROOM_H = 7
const ACCENT = new THREE.Color('#ff5a1f').multiplyScalar(2.2)

/** Entrance hall: closed double door, PORTFOLIO signage, one dramatic overhead spotlight. */
export function Lobby() {
  const { width: dw, height: dh } = LAYOUT.door
  const wallTex = useMemo(() => bakeLobbyWall(ROOM_W, ROOM_H), [])
  const signTex = useMemo(
    () =>
      makeTextTexture({
        width: 1400,
        height: 260,
        padding: 20,
        align: 'center',
        lines: [
          { text: portfolio.profile.name.toUpperCase(), size: 40, color: 'rgba(255,255,255,0.6)', letterSpacing: 14 },
          { text: 'PORTFOLIO', size: 120, weight: 300, color: theme.scene.signText, letterSpacing: 36, gapBefore: 34 },
        ],
      }),
    [],
  )
  const sideW = (ROOM_W - dw) / 2
  const topH = ROOM_H - dh
  // three crops of the baked wall texture, around the door opening
  const parts = useMemo(() => {
    const crop = (rx: number, ry: number, ox: number, oy: number) => {
      const t = wallTex.clone()
      t.repeat.set(rx, ry)
      t.offset.set(ox, oy)
      t.needsUpdate = true
      return t
    }
    return {
      left: crop(sideW / ROOM_W, 1, 0, 0),
      right: crop(sideW / ROOM_W, 1, (sideW + dw) / ROOM_W, 0),
      top: crop(dw / ROOM_W, topH / ROOM_H, sideW / ROOM_W, dh / ROOM_H),
    }
  }, [wallTex, sideW, topH, dw, dh])
  useEffect(
    () => () => {
      wallTex.dispose()
      signTex.dispose()
      Object.values(parts).forEach((t) => t.dispose())
    },
    [wallTex, signTex, parts],
  )

  const spill = useRef<THREE.MeshBasicMaterial>(null)
  const spillFloor = useRef<THREE.MeshBasicMaterial>(null)
  useFrame(() => {
    const s = rig.lobby.spill
    if (spill.current) spill.current.opacity = s * 0.35
    if (spillFloor.current) spillFloor.current.opacity = s * 0.5
  })

  const cones: ConeSpec[] = useMemo(
    () => [{ apex: [0, ROOM_H - 0.2, 2.2], target: [0, 0, 2.6], radius: 2.1, color: theme.scene.spot, intensity: 0.16 }],
    [],
  )

  return (
    <group position={[0, 0, LAYOUT.lobbyZ]}>
      {/* back wall split around the door opening */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (dw / 2 + sideW / 2), ROOM_H / 2, 0]}>
          <planeGeometry args={[sideW, ROOM_H]} />
          <meshBasicMaterial
            map={s < 0 ? parts.left : parts.right}
            toneMapped={false}
          />
        </mesh>
      ))}
      <mesh position={[0, dh + topH / 2, 0]}>
        <planeGeometry args={[dw, topH]} />
        <meshBasicMaterial
          map={parts.top}
          toneMapped={false}
        />
      </mesh>

      {/* signage */}
      <mesh position={[0, dh + 1.15, 0.01]}>
        <planeGeometry args={[5.2, (5.2 * 260) / 1400]} />
        <meshBasicMaterial map={signTex} transparent toneMapped={false} depthWrite={false} />
      </mesh>

      {/* door frame (jambs) + orange light line */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * (dw / 2 + 0.06), dh / 2, 0.06]}>
            <boxGeometry args={[0.12, dh + 0.12, 0.14]} />
            <meshStandardMaterial color="#111" metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh position={[s * (dw / 2 + 0.005), dh / 2, 0.135]}>
            <boxGeometry args={[0.012, dh, 0.01]} />
            <meshBasicMaterial color={ACCENT} toneMapped={false} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, dh + 0.06, 0.06]}>
        <boxGeometry args={[dw + 0.24, 0.12, 0.14]} />
        <meshStandardMaterial color="#111" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, dh + 0.005, 0.135]}>
        <boxGeometry args={[dw + 0.02, 0.012, 0.01]} />
        <meshBasicMaterial color={ACCENT} toneMapped={false} />
      </mesh>

      <Door />

      {/* bright room behind the door */}
      <mesh position={[0, dh / 2, -2.5]}>
        <planeGeometry args={[9, 7]} />
        <meshBasicMaterial color={[0.82, 0.79, 0.74]} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.002, -1.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[dw, 2.8]} />
        <meshBasicMaterial color={[0.7, 0.67, 0.62]} toneMapped={false} />
      </mesh>

      {/* light spill through the opening door */}
      <mesh position={[0, 0.01, 3]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[dw * 2.2, 6]} />
        <meshBasicMaterial
          ref={spillFloor}
          map={radialTexture()}
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          color="#fff1dc"
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, dh / 2, 0.3]}>
        <planeGeometry args={[dw * 3, dh * 1.8]} />
        <meshBasicMaterial
          ref={spill}
          map={radialTexture()}
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          color="#fff1dc"
          toneMapped={false}
        />
      </mesh>

      {/* floor + overhead spotlight */}
      <Floor width={ROOM_W + 10} depth={16} position={[0, 0, 8]} />
      <mesh position={[0, 0.005, 2.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5, 5]} />
        <meshBasicMaterial
          map={radialTexture()}
          transparent
          opacity={0.1}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, ROOM_H - 0.12, 2.2]}>
        <cylinderGeometry args={[0.18, 0.22, 0.25, 24]} />
        <meshStandardMaterial color="#151515" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, ROOM_H - 0.25, 2.2]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.16, 24]} />
        <meshBasicMaterial color={[2.5, 2.4, 2.2]} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <SpotCones cones={cones} />

      {/* ceiling and side walls (dark) */}
      <mesh position={[0, ROOM_H, 8]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[ROOM_W, 16]} />
        <meshBasicMaterial color={theme.scene.ceiling} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (ROOM_W / 2), ROOM_H / 2, 8]} rotation={[0, -s * (Math.PI / 2), 0]}>
          <planeGeometry args={[16, ROOM_H]} />
          <meshBasicMaterial color="#050505" />
        </mesh>
      ))}
    </group>
  )
}
