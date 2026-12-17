import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export interface ConeSpec {
  apex: [number, number, number]
  target: [number, number, number]
  radius: number
  color: string
  intensity: number
}

const vert = /* glsl */ `
  attribute float aIntensity;
  attribute vec3 aColor;
  varying float vV;
  varying vec3 vN;
  varying vec3 vView;
  varying float vI;
  varying vec3 vC;
  void main() {
    vV = uv.y;
    vI = aIntensity;
    vC = aColor;
    vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
    vec4 mv = viewMatrix * wp;
    vView = -mv.xyz;
    vN = normalize(normalMatrix * mat3(instanceMatrix) * normal);
    gl_Position = projectionMatrix * mv;
  }
`
const frag = /* glsl */ `
  uniform float uGlobal;
  varying float vV;
  varying vec3 vN;
  varying vec3 vView;
  varying float vI;
  varying vec3 vC;
  void main() {
    float along = pow(vV, 0.9);                 // bright near the lamp, fades towards the base
    float fres = abs(dot(normalize(vN), normalize(vView)));
    float soft = pow(fres, 2.2);                // soft silhouette edges
    float base = smoothstep(0.0, 0.25, vV);     // fade out before the cone base
    float a = along * soft * base * vI * uGlobal;
    gl_FragColor = vec4(vC * a, a);
  }
`

/**
 * Fake volumetric light cones: one instanced, additive, open-ended cone mesh for all lamps.
 * `boost` (optional) is a per-cone 0..1 hover value array that brightens individual cones.
 */
export function SpotCones({ cones, boost, global = 1 }: { cones: ConeSpec[]; boost?: Float32Array; global?: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const geom = useMemo(() => {
    const g = new THREE.ConeGeometry(1, 1, 40, 1, true)
    g.translate(0, -0.5, 0) // apex at origin, base at y = -1
    return g
  }, [])
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        uniforms: { uGlobal: { value: global } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        toneMapped: false,
        fog: false,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  const intensity = useMemo(() => new Float32Array(cones.length), [cones.length])

  useLayoutEffect(() => {
    const m = mesh.current
    if (!m) return
    const o = new THREE.Object3D()
    const down = new THREE.Vector3(0, -1, 0)
    const dir = new THREE.Vector3()
    const colors = new Float32Array(cones.length * 3)
    const col = new THREE.Color()
    cones.forEach((c, i) => {
      const apex = new THREE.Vector3(...c.apex)
      dir.set(...c.target).sub(apex)
      const h = dir.length()
      dir.normalize()
      o.position.copy(apex)
      o.quaternion.setFromUnitVectors(down, dir)
      o.scale.set(c.radius, h, c.radius)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
      intensity[i] = c.intensity
      col.set(c.color)
      colors.set([col.r, col.g, col.b], i * 3)
    })
    m.instanceMatrix.needsUpdate = true
    geom.setAttribute('aIntensity', new THREE.InstancedBufferAttribute(intensity, 1))
    geom.setAttribute('aColor', new THREE.InstancedBufferAttribute(colors, 3))
    m.computeBoundingSphere()
  }, [cones, geom, intensity])

  useFrame(() => {
    mat.uniforms.uGlobal.value = global
    if (!boost) return
    const attr = geom.getAttribute('aIntensity') as THREE.InstancedBufferAttribute | undefined
    if (!attr) return
    let changed = false
    for (let i = 0; i < cones.length; i++) {
      const v = cones[i].intensity * (1 + (boost[i] ?? 0) * 0.9)
      if (Math.abs(attr.array[i] - v) > 1e-4) {
        ;(attr.array as Float32Array)[i] = v
        changed = true
      }
    }
    if (changed) attr.needsUpdate = true
  })

  useLayoutEffect(() => () => {
    geom.dispose()
    mat.dispose()
  }, [geom, mat])

  return <instancedMesh ref={mesh} args={[geom, mat, cones.length]} frustumCulled={false} renderOrder={5} />
}
