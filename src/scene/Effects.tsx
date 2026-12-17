import { Bloom, EffectComposer, Noise, Vignette } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import { QUALITY } from '../config/quality'
import { useThree } from '@react-three/fiber'
import { useStore } from '../store/useStore'

/** Minimal post: bloom on bright (HDR) highlights, vignette, optional grain. Code-split. */
export default function Effects() {
  const quality = useStore((s) => s.quality)
  const q = QUALITY[quality]
  const maxSamples = useThree((s) => s.gl.capabilities.maxSamples)
  if (q.grain) {
    return (
      <EffectComposer multisampling={Math.min(4, maxSamples)}>
        <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.2} intensity={0.75} radius={0.7} />
        <Vignette offset={0.28} darkness={0.78} />
        <Noise premultiply blendFunction={BlendFunction.SCREEN} opacity={0.035} />
      </EffectComposer>
    )
  }
  return (
    <EffectComposer multisampling={0}>
      <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.2} intensity={0.6} radius={0.6} />
      <Vignette offset={0.28} darkness={0.78} />
    </EffectComposer>
  )
}
