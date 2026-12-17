/**
 * Lazy, LOD-aware artwork textures.
 *  - 'low'  : a 256px downscaled CanvasTexture (used for distant frames)
 *  - 'high' : the full-resolution image (uploaded only when the camera gets near)
 * High-res textures are released again when the visitor walks far away.
 */
import * as THREE from 'three'
import { getImageInfo } from './images'

export type Lod = 'low' | 'high'

const cache = new Map<string, THREE.Texture>()
const key = (src: string, lod: Lod) => `${lod}:${src}`

const LOW_SIZE = 256

export function getArtTexture(src: string, lod: Lod, anisotropy: number): THREE.Texture | null {
  const k = key(src, lod)
  const hit = cache.get(k)
  if (hit) return hit
  const info = getImageInfo(src)
  if (!info?.img) return null
  let tex: THREE.Texture
  if (lod === 'low') {
    const s = LOW_SIZE / Math.max(info.width, info.height)
    const c = document.createElement('canvas')
    c.width = Math.max(2, Math.round(info.width * s))
    c.height = Math.max(2, Math.round(info.height * s))
    c.getContext('2d')!.drawImage(info.img, 0, 0, c.width, c.height)
    tex = new THREE.CanvasTexture(c)
  } else {
    tex = new THREE.Texture(info.img)
    tex.anisotropy = anisotropy
  }
  tex.colorSpace = THREE.SRGBColorSpace
  tex.generateMipmaps = true
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.needsUpdate = true
  cache.set(k, tex)
  return tex
}

export function releaseArtTexture(src: string, lod: Lod) {
  const k = key(src, lod)
  const t = cache.get(k)
  if (t) {
    t.dispose()
    cache.delete(k)
  }
}
