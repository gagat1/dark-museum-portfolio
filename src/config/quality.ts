export type QualityTier = 'high' | 'medium' | 'low'

export interface QualitySettings {
  dpr: [number, number]
  postprocessing: boolean
  grain: boolean
  reflections: boolean
  reflectorResolution: number
  dust: boolean
  anisotropy: number
  /** Distance (m) along the rail within which full-resolution textures are used. */
  hiResRadius: number
}

export const QUALITY: Record<QualityTier, QualitySettings> = {
  high: {
    dpr: [1, 2],
    postprocessing: true,
    grain: true,
    reflections: true,
    reflectorResolution: 512,
    dust: true,
    anisotropy: 8,
    hiResRadius: 11,
  },
  medium: {
    dpr: [1, 1.5],
    postprocessing: true,
    grain: false,
    reflections: true,
    reflectorResolution: 256,
    dust: true,
    anisotropy: 4,
    hiResRadius: 8,
  },
  low: {
    dpr: [1, 1],
    postprocessing: false,
    grain: false,
    reflections: false,
    reflectorResolution: 0,
    dust: false,
    anisotropy: 2,
    hiResRadius: 5,
  },
}

export const TIER_ORDER: QualityTier[] = ['low', 'medium', 'high']
