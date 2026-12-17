import { LAYOUT } from '../config/layout'
import type { Portfolio, Work, Zone } from '../data/types'
import { getImageInfo } from './images'

export interface FrameLayout {
  work: Work
  zone: Zone
  index: number
  zoneIndex: number
  indexInZone: number
  x: number
  y: number
  artW: number
  artH: number
  outerW: number
  outerH: number
  style: 'white' | 'black' | 'device'
}

export interface ZoneLayout {
  zone: Zone
  index: number
  startX: number
  endX: number
  centerX: number
  firstIndex: number
  count: number
}

export interface GalleryLayout {
  frames: FrameLayout[]
  zones: ZoneLayout[]
  wallStart: number
  wallEnd: number
  wallLength: number
  railMin: number
  railMax: number
}

export function artSize(aspect: number) {
  const { artMaxHeight: mh, artMaxWidth: mw } = LAYOUT
  if (aspect >= mw / mh) return { w: mw, h: mw / aspect }
  return { w: mh * aspect, h: mh }
}

/** Pure, data-driven wall layout. Called once after images are measured. */
export function computeLayout(data: Portfolio): GalleryLayout {
  const frames: FrameLayout[] = []
  const zones: ZoneLayout[] = []
  let cursor = 0
  let index = 0

  data.zones.forEach((zone) => {
    const works = data.works.filter((w) => w.zoneId === zone.id)
    if (!works.length) return
    if (zones.length) cursor += LAYOUT.zoneGap
    const startX = cursor
    const firstIndex = index
    const style = zone.frameStyle ?? (zones.length % 2 === 0 ? 'white' : 'black')
    works.forEach((work, i) => {
      const aspect = getImageInfo(work.cover)?.aspect ?? 1.6
      const { w, h } = artSize(aspect)
      const pad = style === 'device' ? LAYOUT.deviceBezel : LAYOUT.matWidth + LAYOUT.frameBorder
      const outerW = w + pad * 2
      const outerH = h + pad * 2
      if (i > 0) cursor += LAYOUT.frameSpacing
      frames.push({
        work,
        zone,
        index,
        zoneIndex: zones.length,
        indexInZone: i,
        x: cursor + outerW / 2,
        y: LAYOUT.frameCenterY,
        artW: w,
        artH: h,
        outerW,
        outerH,
        style,
      })
      cursor += outerW
      index++
    })
    zones.push({
      zone,
      index: zones.length,
      startX,
      endX: cursor,
      centerX: (startX + cursor) / 2,
      firstIndex,
      count: works.length,
    })
  })

  // Center the whole wall around x = 0
  const shift = -cursor / 2
  frames.forEach((f) => (f.x += shift))
  zones.forEach((z) => {
    z.startX += shift
    z.endX += shift
    z.centerX += shift
  })
  const wallStart = -cursor / 2 - LAYOUT.endPadding
  const wallEnd = cursor / 2 + LAYOUT.endPadding
  return {
    frames,
    zones,
    wallStart,
    wallEnd,
    wallLength: wallEnd - wallStart,
    railMin: frames.length ? frames[0].x : 0,
    railMax: frames.length ? frames[frames.length - 1].x : 0,
  }
}

export function nearestFrameIndex(layout: GalleryLayout, x: number) {
  let best = 0
  let bestD = Infinity
  for (const f of layout.frames) {
    const d = Math.abs(f.x - x)
    if (d < bestD) {
      bestD = d
      best = f.index
    }
  }
  return best
}
