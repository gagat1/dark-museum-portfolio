import { Bloom, EffectComposer, Noise, Vignette } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import { QUALITY } from '../config/quality'
import { useStore } from '../store/useStore'

/** Minimal post: bloom on bright (HDR) highlights, vignette, optional grain. Code-split. */
export default function Effects() {
  const quality = useStore((s) => s.quality)
  const q = QUALITY[quality]
  if (q.grain) {
    return (
      <EffectComposer multisampling={4}>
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
