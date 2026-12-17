import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { LAYOUT } from '../config/layout'
import { rig } from '../lib/rig'

const OPEN_ANGLE = 1.45 // radians at rig.lobby.door = 1

function Leaf({ side }: { side: -1 | 1 }) {
  const { width, height, leafDepth } = LAYOUT.door
  const w = width / 2
  // pivot at the outer edge; leaf extends towards the center
  return (
    <group position={[0, height / 2, 0]}>
      <mesh>
        <boxGeometry args={[w - 0.01, height, leafDepth]} />
        <meshStandardMaterial color="#0e0e0f" metalness={0.45} roughness={0.38} />
      </mesh>
      {/* recessed panel line */}
      <mesh position={[0, 0.1, leafDepth / 2 + 0.001]}>
        <planeGeometry args={[w - 0.36, height - 0.7]} />
        <meshStandardMaterial color="#121214" metalness={0.5} roughness={0.3} />
      </mesh>
      {/* vertical pull handle near the center gap */}
      <mesh position={[-side * (w / 2 - 0.16), 0, leafDepth / 2 + 0.04]}>
        <boxGeometry args={[0.025, 1.1, 0.025]} />
        <meshStandardMaterial color="#9a9a9a" metalness={0.9} roughness={0.25} />
      </mesh>
    </group>
  )
}

/** Tall double door; angles are driven by rig.lobby.door (animated with GSAP). */
export function Door() {
  const left = useRef<THREE.Group>(null)
  const right = useRef<THREE.Group>(null)
  const seam = useRef<THREE.MeshBasicMaterial>(null)
  const { width, height } = LAYOUT.door
  useFrame(() => {
    const a = rig.lobby.door * OPEN_ANGLE
    if (left.current) left.current.rotation.y = a
    if (right.current) right.current.rotation.y = -a
    if (seam.current) seam.current.opacity = Math.max(0, 1 - rig.lobby.door * 6)
  })
  return (
    <group>
      <group ref={left} position={[-width / 2, 0, 0]}>
        <group position={[width / 4, 0, 0]}>
          <Leaf side={-1} />
        </group>
      </group>
      <group ref={right} position={[width / 2, 0, 0]}>
        <group position={[-width / 4, 0, 0]}>
          <Leaf side={1} />
        </group>
      </group>
      {/* thin light leaking through the center seam */}
      <mesh position={[0, height / 2, -0.02]}>
        <planeGeometry args={[0.02, height]} />
        <meshBasicMaterial ref={seam} color={[1.6, 1.5, 1.4]} transparent toneMapped={false} />
      </mesh>
    </group>
  )
}
