import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/** Cheap drifting dust: all motion happens in the vertex shader (no per-frame CPU work). */
export function Dust({ centers, perCone = 26 }: { centers: [number, number, number][]; perCone?: number }) {
  const { geom, mat } = useMemo(() => {
    const n = centers.length * perCone
    const pos = new Float32Array(n * 3)
    const seed = new Float32Array(n)
    let k = 0
    for (const [cx, cy, cz] of centers) {
      for (let i = 0; i < perCone; i++) {
        pos[k * 3] = cx + (Math.random() - 0.5) * 1.6
        pos[k * 3 + 1] = cy + (Math.random() - 0.5) * 3.2
        pos[k * 3 + 2] = cz + (Math.random() - 0.5) * 1.2
        seed[k] = Math.random() * 100
        k++
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    const m = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uPx: { value: Math.min(window.devicePixelRatio, 2) } },
      vertexShader: /* glsl */ `
        uniform float uTime; uniform float uPx;
        attribute float aSeed;
        varying float vA;
        void main() {
          vec3 p = position;
          float t = uTime * 0.12 + aSeed;
          p.x += sin(t * 1.3 + aSeed) * 0.18;
          p.y += mod(t * 0.35, 3.2) - 1.6;
          p.z += cos(t * 0.9) * 0.12;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = uPx * (1.2 + fract(aSeed) * 1.6) * (6.0 / -mv.z);
          vA = 0.35 + 0.35 * sin(t * 3.0 + aSeed * 5.0);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        varying float vA;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.0, d) * vA * 0.55;
          gl_FragColor = vec4(vec3(1.0, 0.96, 0.9) * a, a);
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    return { geom: g, mat: m }
  }, [centers, perCone])

  useFrame((_, dt) => {
    mat.uniforms.uTime.value += dt
  })

  return <points geometry={geom} material={mat} frustumCulled={false} />
}
