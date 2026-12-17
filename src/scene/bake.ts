/**
 * "Baked-style" lighting: instead of real-time lights and shadows, the wall and floor get
 * canvas-generated light pools computed from the layout. Cheap and GPU friendly.
 */
import * as THREE from 'three'
import { LAYOUT } from '../config/layout'
import { theme } from '../config/theme'
import type { GalleryLayout } from '../lib/layout'

function hexToRgb(hex: string) {
  const c = new THREE.Color(hex)
  return { r: Math.round(c.r * 255), g: Math.round(c.g * 255), b: Math.round(c.b * 255) }
}
function mix(a: string, b: string, t: number) {
  const ca = new THREE.Color(a)
  const cb = new THREE.Color(b)
  return '#' + ca.lerp(cb, t).getHexString()
}
const rgba = (hex: string, a: number) => {
  const { r, g, b } = hexToRgb(hex)
  return `rgba(${r},${g},${b},${a})`
}

function ellipse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  color: string,
  alpha: number,
  stops: [number, number][] = [
    [0, 1],
    [0.45, 0.45],
    [1, 0],
  ],
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(rx / ry, 1)
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, ry)
  for (const [o, a] of stops) g.addColorStop(o, rgba(color, a * alpha))
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(0, 0, ry, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

let grainTile: HTMLCanvasElement | null = null
/** Subtle grain: one small random tile, repeated as a pattern (no full-canvas pixel loop). */
function addGrain(ctx: CanvasRenderingContext2D, w: number, h: number, amount: number) {
  if (!grainTile) {
    const s = 128
    grainTile = document.createElement('canvas')
    grainTile.width = grainTile.height = s
    const g = grainTile.getContext('2d')!
    const img = g.createImageData(s, s)
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() * 255
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v
      img.data[i + 3] = 255
    }
    g.putImageData(img, 0, 0)
  }
  ctx.save()
  ctx.globalAlpha = amount / 255
  ctx.fillStyle = ctx.createPattern(grainTile, 'repeat')!
  ctx.fillRect(0, 0, w, h)
  ctx.restore()
}

function toTexture(canvas: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  t.needsUpdate = true
  return t
}

/** Work wall: base color + light pools above/around each frame + fades at the ends. */
export function bakeWall(layout: GalleryLayout) {
  const ppm = Math.min(64, 4096 / layout.wallLength) // pixels per meter
  const W = Math.round(layout.wallLength * ppm)
  const H = Math.round(LAYOUT.wallHeight * ppm)
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')!
  const X = (x: number) => (x - layout.wallStart) * ppm
  const Y = (y: number) => (LAYOUT.wallHeight - y) * ppm

  ctx.fillStyle = theme.scene.wall
  ctx.fillRect(0, 0, W, H)
  ctx.globalCompositeOperation = theme.name === 'dark' ? 'lighter' : 'source-over'

  const light = theme.scene.wallLight
  for (const f of layout.frames) {
    const tint = mix(light, f.zone.tint, 0.18)
    // tall soft cone from the lamp
    ellipse(ctx, X(f.x), Y(LAYOUT.lampY + 0.3), 1.15 * ppm, 3.6 * ppm, tint, 0.13, [
      [0, 1],
      [0.5, 0.45],
      [1, 0],
    ])
    // pool around the frame
    ellipse(ctx, X(f.x), Y(f.y + f.outerH * 0.25), (f.outerW * 0.6 + 0.9) * ppm, (f.outerH * 0.6 + 0.8) * ppm, tint, 0.12)
    // hot spot just above the frame top
    ellipse(ctx, X(f.x), Y(f.y + f.outerH / 2 + 0.25), (f.outerW * 0.35 + 0.3) * ppm, 0.55 * ppm, tint, 0.1)
  }
  for (const z of layout.zones) {
    ellipse(ctx, X(z.centerX), Y(LAYOUT.signY + 0.1), 2.6 * ppm, 0.9 * ppm, mix(light, z.zone.tint, 0.3), 0.12)
  }
  ctx.globalCompositeOperation = 'source-over'

  // darker towards ceiling and a baseboard shadow
  const v = ctx.createLinearGradient(0, 0, 0, H)
  v.addColorStop(0, rgba(theme.scene.background, 0.55))
  v.addColorStop(0.25, rgba(theme.scene.background, 0))
  v.addColorStop(0.93, rgba(theme.scene.background, 0))
  v.addColorStop(1, rgba(theme.scene.background, 0.5))
  ctx.fillStyle = v
  ctx.fillRect(0, 0, W, H)

  // fade to black at both ends ("infinite" room)
  const fadeW = (LAYOUT.endPadding - 0.8) * ppm
  const l = ctx.createLinearGradient(0, 0, fadeW, 0)
  l.addColorStop(0, rgba(theme.scene.background, 1))
  l.addColorStop(1, rgba(theme.scene.background, 0))
  ctx.fillStyle = l
  ctx.fillRect(0, 0, fadeW, H)
  const r = ctx.createLinearGradient(W - fadeW, 0, W, 0)
  r.addColorStop(0, rgba(theme.scene.background, 0))
  r.addColorStop(1, rgba(theme.scene.background, 1))
  ctx.fillStyle = r
  ctx.fillRect(W - fadeW, 0, fadeW, H)

  addGrain(ctx, W, H, 4)
  return toTexture(c)
}

/** Floor emissive map: soft spill of light under each frame near the wall. */
export function bakeFloor(layout: GalleryLayout, depth: number) {
  const ppm = Math.min(24, 4096 / layout.wallLength)
  const W = Math.round(layout.wallLength * ppm)
  const H = Math.round(depth * ppm)
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, W, H)
  ctx.globalCompositeOperation = 'lighter'
  const X = (x: number) => (x - layout.wallStart) * ppm
  for (const f of layout.frames) {
    const tint = mix(theme.scene.wallLight, f.zone.tint, 0.25)
    // row 0 = wall side (see Gallery floor orientation)
    ellipse(ctx, X(f.x), 0.9 * ppm, (f.outerW * 0.5 + 0.8) * ppm, 1.6 * ppm, tint, 0.09)
  }
  ctx.globalCompositeOperation = 'source-over'
  const fadeW = LAYOUT.endPadding * ppm
  const l = ctx.createLinearGradient(0, 0, fadeW, 0)
  l.addColorStop(0, 'rgba(0,0,0,1)')
  l.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = l
  ctx.fillRect(0, 0, fadeW, H)
  const r = ctx.createLinearGradient(W - fadeW, 0, W, 0)
  r.addColorStop(0, 'rgba(0,0,0,0)')
  r.addColorStop(1, 'rgba(0,0,0,1)')
  ctx.fillStyle = r
  ctx.fillRect(W - fadeW, 0, fadeW, H)
  return toTexture(c)
}

let radial: THREE.CanvasTexture | null = null
/** Generic soft radial blob (white), used for hover glows and floor light pools. */
export function radialTexture() {
  if (radial) return radial
  const s = 256
  const c = document.createElement('canvas')
  c.width = c.height = s
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.4, 'rgba(255,255,255,0.45)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, s, s)
  radial = toTexture(c)
  return radial
}

let sheen: THREE.CanvasTexture | null = null
/** Diagonal glass reflection streak for framed works. */
export function sheenTexture() {
  if (sheen) return sheen
  const s = 256
  const c = document.createElement('canvas')
  c.width = c.height = s
  const ctx = c.getContext('2d')!
  const g = ctx.createLinearGradient(0, 0, s, s)
  g.addColorStop(0, 'rgba(255,255,255,0.0)')
  g.addColorStop(0.32, 'rgba(255,255,255,0.0)')
  g.addColorStop(0.4, 'rgba(255,255,255,0.55)')
  g.addColorStop(0.5, 'rgba(255,255,255,0.08)')
  g.addColorStop(0.62, 'rgba(255,255,255,0.25)')
  g.addColorStop(0.7, 'rgba(255,255,255,0.0)')
  g.addColorStop(1, 'rgba(255,255,255,0.0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, s, s)
  sheen = toTexture(c)
  return sheen
}

/** Lobby back wall: one dramatic pool of light above and around the door. */
export function bakeLobbyWall(width: number, height: number) {
  const ppm = 64
  const W = width * ppm
  const H = height * ppm
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')!
  ctx.fillStyle = theme.scene.wall
  ctx.fillRect(0, 0, W, H)
  ctx.globalCompositeOperation = theme.name === 'dark' ? 'lighter' : 'source-over'
  const cx = W / 2
  ellipse(ctx, cx, 0, 2.2 * ppm, 6.4 * ppm, theme.scene.wallLight, 0.2)
  ellipse(ctx, cx, (height - 3.2) * ppm, 3.4 * ppm, 3.2 * ppm, theme.scene.wallLight, 0.16)
  ctx.globalCompositeOperation = 'source-over'
  const edge = ctx.createRadialGradient(cx, H * 0.55, W * 0.15, cx, H * 0.55, W * 0.62)
  edge.addColorStop(0, 'rgba(0,0,0,0)')
  edge.addColorStop(1, rgba(theme.scene.background, 0.95))
  ctx.fillStyle = edge
  ctx.fillRect(0, 0, W, H)
  addGrain(ctx, W, H, 7)
  return toTexture(c)
}
