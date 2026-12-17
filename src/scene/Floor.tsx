import { MeshReflectorMaterial } from '@react-three/drei'
import * as THREE from 'three'
import { QUALITY } from '../config/quality'
import { theme } from '../config/theme'
import { useStore } from '../store/useStore'

interface Props {
  width: number
  depth: number
  position: [number, number, number]
  emissiveMap?: THREE.Texture
}

/**
 * Glossy black floor. High/medium tiers use a low-resolution blurred reflector; the low tier
 * falls back to a plain material with the baked light pools only.
 */
export function Floor({ width, depth, position, emissiveMap }: Props) {
  const quality = useStore((s) => s.quality)
  const q = QUALITY[quality]
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={position}>
      <planeGeometry args={[width, depth]} />
      {q.reflections ? (
        <MeshReflectorMaterial
          key={q.reflectorResolution}
          resolution={q.reflectorResolution}
          blur={[420, 140]}
          mixBlur={1}
          mixStrength={theme.name === 'dark' ? 16 : 4}
          mixContrast={1}
          mirror={0.75}
          roughness={0.7}
          metalness={0.5}
          color={theme.name === 'dark' ? '#1b1b1c' : theme.scene.floor}
          emissive="#ffffff"
          emissiveMap={emissiveMap}
          emissiveIntensity={emissiveMap ? 1 : 0}
        />
      ) : (
        <meshStandardMaterial
          color={theme.scene.floor}
          roughness={0.5}
          metalness={0.2}
          emissive="#ffffff"
          emissiveMap={emissiveMap}
          emissiveIntensity={emissiveMap ? 1 : 0}
        />
      )}
    </mesh>
  )
}
