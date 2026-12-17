import type { QualityTier } from '../config/quality'

export interface DeviceProfile {
  webgl: boolean
  tier: QualityTier
  /** extremely weak / software renderer: start in the 2D list view */
  veryLow: boolean
  mobile: boolean
  renderer: string
}

export function detectDevice(): DeviceProfile {
  const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || navigator.maxTouchPoints > 1
  let renderer = ''
  let webgl = false
  try {
    const c = document.createElement('canvas')
    const gl = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext | null
    if (gl) {
      webgl = true
      const ext = gl.getExtension('WEBGL_debug_renderer_info')
      renderer = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : ''
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  } catch {
    webgl = false
  }
  const software = /swiftshader|llvmpipe|software|basic render/i.test(renderer)
  const cores = navigator.hardwareConcurrency ?? 4
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8
  let tier: QualityTier = 'high'
  if (mobile || cores <= 4 || mem <= 4) tier = 'medium'
  if (software || (mobile && (cores <= 4 || mem <= 2))) tier = 'low'
  const veryLow = software && cores <= 2

  // Manual overrides for testing: ?quality=low|medium|high, ?view=list|3d
  const q = new URLSearchParams(location.search).get('quality')
  if (q === 'low' || q === 'medium' || q === 'high') tier = q
  return { webgl, tier, veryLow, mobile, renderer }
}
