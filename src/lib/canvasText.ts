import * as THREE from 'three'

export interface TextLine {
  text: string
  size: number // px at canvas scale
  weight?: number
  color?: string
  font?: 'mono' | 'sans'
  letterSpacing?: number // px
  gapBefore?: number
}

const FONTS = {
  mono: '"JetBrains Mono", ui-monospace, monospace',
  sans: 'Inter, system-ui, sans-serif',
}

/**
 * Draws text into a CanvasTexture (crisp, cheap, uses the self-hosted web fonts already loaded
 * for the UI). Returns the texture and its aspect ratio (w/h).
 */
export function makeTextTexture(opts: {
  lines: TextLine[]
  width: number
  height: number
  background?: string
  padding?: number
  align?: 'left' | 'center'
  underline?: { color: string; width: number; thickness: number; gap: number }
}): THREE.CanvasTexture {
  const { lines, width, height, background, padding = 0, align = 'left', underline } = opts
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  if (background) {
    ctx.fillStyle = background
    ctx.fillRect(0, 0, width, height)
  }
  ctx.textBaseline = 'alphabetic'
  let y = padding
  let lastLineWidth = 0
  for (const l of lines) {
    y += (l.gapBefore ?? 0) + l.size
    ctx.font = `${l.weight ?? 400} ${l.size}px ${FONTS[l.font ?? 'mono']}`
    ctx.fillStyle = l.color ?? '#fff'
    const ls = l.letterSpacing ?? 0
    // manual letter-spacing for broad browser support
    const chars = [...l.text]
    const widths = chars.map((c) => ctx.measureText(c).width)
    const total = widths.reduce((a, b) => a + b, 0) + ls * Math.max(0, chars.length - 1)
    let x = align === 'center' ? (width - total) / 2 : padding
    chars.forEach((c, i) => {
      ctx.fillText(c, x, y)
      x += widths[i] + ls
    })
    lastLineWidth = total
  }
  if (underline) {
    const w = Math.min(width - padding * 2, Math.max(underline.width, lastLineWidth))
    const x = align === 'center' ? (width - w) / 2 : padding
    ctx.shadowColor = underline.color
    ctx.shadowBlur = underline.thickness * 3
    ctx.fillStyle = underline.color
    ctx.fillRect(x, y + underline.gap, w, underline.thickness)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}
