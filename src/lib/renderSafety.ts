import type * as THREE from 'three'
import { diagnostics } from './diagnostics'
import { useStore } from '../store/useStore'

/** Drop to the safest tier (no post-processing, no reflections) and keep it there. */
export function degradeToLow(reason: string) {
  diagnostics.log(`render fallback → low quality (${reason})`)
  const s = useStore.getState()
  if (s.quality !== 'low' || !s.qualityLocked) s.setQuality('low', true)
}

/** Whether this GPU can render to (half-)float targets, which bloom / the composer need. */
export function supportsPostprocessing(gl: THREE.WebGLRenderer) {
  return gl.extensions.has('EXT_color_buffer_half_float') || gl.extensions.has('EXT_color_buffer_float')
}
