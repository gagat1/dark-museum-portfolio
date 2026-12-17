#!/usr/bin/env node
/**
 * Generates dark, stylish PLACEHOLDER artwork for the gallery into public/works/.
 *
 *   npm run placeholders            -> (re)generate everything
 *   node scripts/make-placeholders.mjs --if-missing   -> only if public/works is empty (postinstall)
 *
 * Every image is clearly labelled "PLACEHOLDER". Replace them with real work by dropping your
 * own files into public/works/ and pointing `cover` / `images` in src/data/portfolio.ts at them.
 * Frames auto-size from each image's natural aspect ratio, so any size works.
 */
import { mkdir, readdir, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outDir = path.join(root, 'public', 'works')

if (process.argv.includes('--if-missing') && existsSync(outDir)) {
  const files = await readdir(outDir)
  if (files.some((f) => f.endsWith('.webp'))) process.exit(0)
}

let sharp
try {
  sharp = (await import('sharp')).default
} catch {
  console.warn('[placeholders] "sharp" is not installed; writing SVG files instead of WebP.')
}

await mkdir(outDir, { recursive: true })

// ---------------------------------------------------------------------------------------------
// Tiny seeded RNG so output is deterministic.
function rng(seed) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

const MONO = "'JetBrains Mono','DejaVu Sans Mono',monospace"
const SANS = "Inter,'DejaVu Sans',sans-serif"

const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;')

function defs(id, a, b) {
  return `
  <defs>
    <linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/>
    </linearGradient>
    <radialGradient id="r${id}" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${a}" stop-opacity="0.95"/>
      <stop offset="0.6" stop-color="${b}" stop-opacity="0.35"/>
      <stop offset="1" stop-color="${b}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="bg${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#101114"/><stop offset="1" stop-color="#060607"/>
    </linearGradient>
  </defs>`
}

function lines(r, x, y, w, n, gap, color, op = 0.35, h = 8) {
  let s = ''
  for (let i = 0; i < n; i++) {
    const lw = w * (0.55 + r() * 0.45)
    s += `<rect x="${x}" y="${y + i * gap}" width="${lw}" height="${h}" rx="${h / 2}" fill="${color}" opacity="${op}"/>`
  }
  return s
}

/** A dark web page mockup drawn into a w*h box at (x, y). */
function webPage(r, id, x, y, w, h, accent, title, light = false) {
  const bg = light ? '#e9e9ec' : '#0d0e11'
  const fg = light ? '#14151a' : '#ffffff'
  const u = w / 100
  let s = `<g transform="translate(${x} ${y})">
    <rect width="${w}" height="${h}" rx="${u * 1.2}" fill="${bg}"/>
    <rect width="${w}" height="${u * 4.5}" rx="${u * 1.2}" fill="${light ? '#d7d7dc' : '#16171b'}"/>
    <circle cx="${u * 2.5}" cy="${u * 2.25}" r="${u * 0.7}" fill="#ff5f57"/>
    <circle cx="${u * 4.6}" cy="${u * 2.25}" r="${u * 0.7}" fill="#febc2e"/>
    <circle cx="${u * 6.7}" cy="${u * 2.25}" r="${u * 0.7}" fill="#28c840"/>
    <rect x="${u * 30}" y="${u * 1.2}" width="${u * 40}" height="${u * 2.1}" rx="${u}" fill="${light ? '#c4c4ca' : '#24252b'}"/>
    <text x="${u * 4}" y="${u * 9.5}" font-family="${MONO}" font-size="${u * 1.7}" font-weight="700" fill="${fg}">${esc(title.split(' ')[0].toUpperCase())}</text>`
  for (let i = 0; i < 4; i++)
    s += `<rect x="${u * (52 + i * 9)}" y="${u * 8.2}" width="${u * 6}" height="${u * 1.1}" rx="${u * 0.5}" fill="${fg}" opacity="0.35"/>`
  s += `<rect x="${u * 88}" y="${u * 7.4}" width="${u * 8}" height="${u * 2.6}" rx="${u * 1.3}" fill="${accent}"/>`
  // hero
  const heroH = h * 0.42
  s += `<circle cx="${w * 0.74}" cy="${u * 12 + heroH * 0.45}" r="${heroH * 0.55}" fill="url(#r${id})"/>`
  s += `<text x="${u * 4}" y="${u * 19}" font-family="${SANS}" font-size="${u * 4.2}" font-weight="700" fill="${fg}">${esc(title)}</text>`
  s += `<text x="${u * 4}" y="${u * 24}" font-family="${SANS}" font-size="${u * 4.2}" font-weight="700" fill="${fg}" opacity="0.55">for the next web.</text>`
  s += lines(r, u * 4, u * 28, u * 34, 3, u * 2.4, fg, 0.3, u * 0.9)
  s += `<rect x="${u * 4}" y="${u * 36.5}" width="${u * 12}" height="${u * 3.4}" rx="${u * 1.7}" fill="${accent}"/>`
  s += `<rect x="${u * 18}" y="${u * 36.5}" width="${u * 12}" height="${u * 3.4}" rx="${u * 1.7}" fill="none" stroke="${fg}" stroke-opacity="0.4"/>`
  // device floating in hero
  const px = w * 0.62
  const py = u * 13
  s += `<rect x="${px}" y="${py}" width="${u * 11}" height="${u * 22}" rx="${u * 1.8}" fill="#050506" stroke="${fg}" stroke-opacity="0.25"/>`
  s += `<rect x="${px + u * 0.8}" y="${py + u * 0.8}" width="${u * 9.4}" height="${u * 20.4}" rx="${u * 1.3}" fill="url(#g${id})"/>`
  s += `<rect x="${px + u * 14}" y="${py + u * 5}" width="${u * 9}" height="${u * 18}" rx="${u * 1.6}" fill="#050506" stroke="${fg}" stroke-opacity="0.25"/>`
  s += `<rect x="${px + u * 14.7}" y="${py + u * 5.7}" width="${u * 7.6}" height="${u * 16.6}" rx="${u * 1.1}" fill="${accent}" opacity="0.65"/>`
  // cards row
  const cy = u * 12 + heroH + u * 2
  if (cy + u * 14 < h) {
    s += `<text x="${w / 2}" y="${cy}" text-anchor="middle" font-family="${SANS}" font-size="${u * 2}" font-weight="600" fill="${fg}">Selected features</text>`
    for (let i = 0; i < 3; i++) {
      const cx = u * (6 + i * 31)
      s += `<rect x="${cx}" y="${cy + u * 2.5}" width="${u * 26}" height="${u * 13}" rx="${u}" fill="${light ? '#ffffff' : '#15161a'}"/>`
      s += `<rect x="${cx + u}" y="${cy + u * 3.5}" width="${u * 24}" height="${u * 7}" rx="${u * 0.7}" fill="url(#g${id})" opacity="${0.45 + r() * 0.5}"/>`
      s += lines(r, cx + u, cy + u * 11.5, u * 18, 2, u * 1.6, fg, 0.35, u * 0.7)
    }
  }
  const fy = h - u * 6
  if (fy > cy + u * 18) {
    s += `<rect x="0" y="${fy}" width="${w}" height="${u * 6}" fill="${light ? '#d7d7dc' : '#08080a'}"/>`
    s += lines(r, u * 4, fy + u * 2, u * 14, 2, u * 1.6, fg, 0.25, u * 0.6)
  }
  return s + '</g>'
}

/** A phone screen mockup. */
function phone(r, id, x, y, w, accent, title, variant = 0) {
  const h = w * 2.05
  const u = w / 20
  let s = `<g transform="translate(${x} ${y})">
    <rect width="${w}" height="${h}" rx="${u * 3.2}" fill="#030304" stroke="#3a3b40" stroke-width="${u * 0.35}"/>
    <rect x="${u * 0.9}" y="${u * 0.9}" width="${w - u * 1.8}" height="${h - u * 1.8}" rx="${u * 2.5}" fill="#0c0d10"/>
    <rect x="${w / 2 - u * 3}" y="${u * 1.6}" width="${u * 6}" height="${u * 1.6}" rx="${u * 0.8}" fill="#000"/>`
  const ix = u * 2
  if (variant % 3 === 0) {
    s += `<rect x="${ix}" y="${u * 5}" width="${w - u * 4}" height="${u * 16}" rx="${u * 1.6}" fill="url(#g${id})"/>`
    s += `<circle cx="${w * 0.62}" cy="${u * 12}" r="${u * 6}" fill="url(#r${id})"/>`
    s += `<text x="${ix}" y="${u * 25}" font-family="${SANS}" font-size="${u * 1.9}" font-weight="700" fill="#fff">${esc(title)}</text>`
    s += lines(r, ix, u * 27, u * 14, 2, u * 1.4, '#fff', 0.35, u * 0.6)
    for (let i = 0; i < 3; i++)
      s += `<rect x="${ix}" y="${u * (31 + i * 3.4)}" width="${w - u * 4}" height="${u * 2.6}" rx="${u * 0.6}" fill="#17181c"/><circle cx="${ix + u * 1.4}" cy="${u * (32.3 + i * 3.4)}" r="${u * 0.7}" fill="${accent}"/>`
  } else if (variant % 3 === 1) {
    s += `<text x="${ix}" y="${u * 7}" font-family="${SANS}" font-size="${u * 2.2}" font-weight="700" fill="#fff">${esc(title)}</text>`
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++)
        s += `<rect x="${ix + j * u * 8.2}" y="${u * (9 + i * 10)}" width="${u * 7.8}" height="${u * 9.2}" rx="${u}" fill="url(#g${id})" opacity="${0.4 + r() * 0.6}"/>`
    s += `<rect x="${ix}" y="${u * 30}" width="${w - u * 4}" height="${u * 3}" rx="${u * 1.5}" fill="${accent}"/>`
    s += lines(r, ix, u * 35, u * 14, 2, u * 1.4, '#fff', 0.3, u * 0.6)
  } else {
    s += `<circle cx="${w / 2}" cy="${u * 14}" r="${u * 7}" fill="none" stroke="${accent}" stroke-width="${u * 1.1}" stroke-dasharray="${u * 30} ${u * 20}"/>`
    s += `<text x="${w / 2}" y="${u * 15}" text-anchor="middle" font-family="${MONO}" font-size="${u * 2.6}" font-weight="700" fill="#fff">72%</text>`
    for (let i = 0; i < 6; i++) {
      const bh = u * (2 + r() * 6)
      s += `<rect x="${ix + u * (1 + i * 2.6)}" y="${u * 31 - bh}" width="${u * 1.6}" height="${bh}" rx="${u * 0.4}" fill="url(#g${id})"/>`
    }
    s += lines(r, ix, u * 33, u * 14, 2, u * 1.4, '#fff', 0.3, u * 0.6)
  }
  // tab bar
  s += `<rect x="${u * 0.9}" y="${h - u * 4.6}" width="${w - u * 1.8}" height="${u * 3.7}" fill="#111215"/>`
  for (let i = 0; i < 4; i++) s += `<circle cx="${u * (4 + i * 4)}" cy="${h - u * 2.8}" r="${u * 0.7}" fill="${i === 1 ? accent : '#55575e'}"/>`
  return s + '</g>'
}

function label(w, h, text) {
  const fs = Math.max(12, Math.round(Math.min(w, h) * 0.018))
  return `<text x="${w - fs}" y="${h - fs}" text-anchor="end" font-family="${MONO}" font-size="${fs}" fill="#ffffff" opacity="0.45" letter-spacing="2">PLACEHOLDER · ${esc(text.toUpperCase())}</text>`
}

function svgDoc(w, h, id, a, b, body, text) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs(id, a, b)}
  <rect width="${w}" height="${h}" fill="url(#bg${id})"/>${body}${label(w, h, text)}</svg>`
}

// ---------------------------------------------------------------------------------------------
// Composition types (varied aspect ratios)
const KINDS = {
  /** 16:10 single landscape web page */
  web: (r, id, a, b, t) => {
    const W = 1600, H = 1000
    return svgDoc(W, H, id, a, b, webPage(r, id, 70, 60, W - 140, H - 120, a, t), t)
  },
  /** 16:9 two pages side by side (dark + light) */
  split: (r, id, a, b, t) => {
    const W = 1600, H = 900
    const pw = (W - 210) / 2
    return svgDoc(W, H, id, a, b, webPage(r, id, 70, 70, pw, H - 140, a, t) + webPage(r, id, 140 + pw, 110, pw, H - 180, a, t, true), t)
  },
  /** 21:9 ultra-wide: page + 3 phones */
  ultrawide: (r, id, a, b, t) => {
    const W = 2100, H = 900
    let body = webPage(r, id, 70, 70, 1100, H - 140, a, t)
    for (let i = 0; i < 3; i++) body += phone(r, id, 1250 + i * 270, 120 + (i % 2) * 60, 240, a, t, i)
    return svgDoc(W, H, id, a, b, body, t)
  },
  /** 3:4 portrait board with a single centered phone */
  phone: (r, id, a, b, t) => {
    const W = 1050, H = 1400
    const glow = `<circle cx="${W / 2}" cy="${H / 2}" r="${W * 0.55}" fill="url(#r${id})" opacity="0.35"/>`
    return svgDoc(W, H, id, a, b, glow + phone(r, id, W / 2 - 260, H / 2 - 533, 520, a, t, 0), t)
  },
  /** 9:16 tall single screen */
  tall: (r, id, a, b, t) => {
    const W = 900, H = 1600
    return svgDoc(W, H, id, a, b, phone(r, id, 90, 80, 720, a, t, 1), t)
  },
  /** 4:3 three phones row */
  trio: (r, id, a, b, t) => {
    const W = 1400, H = 1050
    let body = `<circle cx="${W / 2}" cy="${H / 2}" r="${W * 0.45}" fill="url(#r${id})" opacity="0.3"/>`
    for (let i = 0; i < 3; i++) body += phone(r, id, 160 + i * 380, 130 + (i === 1 ? -40 : 40), 330, a, t, i)
    return svgDoc(W, H, id, a, b, body, t)
  },
  /** 1:1 square poster / type study */
  square: (r, id, a, b, t) => {
    const W = 1200, H = 1200
    let body = `<circle cx="${W * 0.62}" cy="${H * 0.42}" r="${W * 0.42}" fill="url(#r${id})"/>`
    body += `<text x="80" y="${H - 300}" font-family="${SANS}" font-size="150" font-weight="800" fill="#fff" letter-spacing="-4">${esc(t.split(' ')[0])}</text>`
    body += `<text x="84" y="${H - 220}" font-family="${MONO}" font-size="34" fill="#fff" opacity="0.6" letter-spacing="6">${esc(t.toUpperCase())}</text>`
    body += lines(r, 84, H - 170, 520, 3, 26, '#fff', 0.3, 9)
    body += `<rect x="80" y="80" width="${W - 160}" height="${H - 160}" fill="none" stroke="#fff" stroke-opacity="0.15"/>`
    return svgDoc(W, H, id, a, b, body, t)
  },
  /** 16:10 monitor-ish site for Framer works */
  site: (r, id, a, b, t) => {
    const W = 1600, H = 1000
    return svgDoc(W, H, id, a, b, webPage(r, id, 0, 0, W, H, a, t), t)
  },
}

// ---------------------------------------------------------------------------------------------
// The works. Keep ids in sync with src/data/portfolio.ts (that file is the source of truth for
// content; this list only decides how each placeholder looks).
const ZONE_COLORS = {
  'case-study': ['#f2f2f2', '#5b5f6b'],
  'web-design': ['#ff5a1f', '#6b1fff'],
  'mobile-design': ['#4da3ff', '#1a2b8f'],
  'framer-development': ['#a78bfa', '#ff4fd8'],
}

const WORKS = [
  ['case-study', 'nexus-archive', 'Nexus Archive', ['split', 'web', 'square']],
  ['case-study', 'atlas-health', 'Atlas Health', ['trio', 'web', 'phone']],
  ['case-study', 'ledger-finance', 'Ledger Finance', ['ultrawide', 'web', 'trio']],
  ['case-study', 'orbit-mobility', 'Orbit Mobility', ['web', 'phone', 'square']],
  ['web-design', 'lumen-studio', 'Lumen Studio', ['web', 'split', 'square']],
  ['web-design', 'kinetic-type', 'Kinetic Type', ['square', 'web', 'split']],
  ['web-design', 'monolith-arch', 'Monolith Architects', ['split', 'ultrawide', 'web']],
  ['web-design', 'field-notes', 'Field Notes', ['ultrawide', 'web', 'square']],
  ['mobile-design', 'pulse-fitness', 'Pulse Fitness', ['phone', 'trio', 'tall']],
  ['mobile-design', 'tidal-music', 'Tidal Waves', ['trio', 'phone', 'tall']],
  ['mobile-design', 'nomad-travel', 'Nomad Travel', ['tall', 'trio', 'phone']],
  ['mobile-design', 'sprout-garden', 'Sprout Garden', ['phone', 'tall', 'trio']],
  ['framer-development', 'vertex-launch', 'Vertex Launch', ['site', 'split', 'web']],
  ['framer-development', 'halo-agency', 'Halo Agency', ['site', 'web', 'square']],
  ['framer-development', 'quanta-docs', 'Quanta Docs', ['site', 'ultrawide', 'web']],
  ['framer-development', 'ember-store', 'Ember Store', ['site', 'trio', 'split']],
]

let count = 0
for (let wi = 0; wi < WORKS.length; wi++) {
  const [zone, id, title, kinds] = WORKS[wi]
  const [a, b] = ZONE_COLORS[zone]
  for (let k = 0; k < kinds.length; k++) {
    const r = rng(wi * 97 + k * 13 + 7)
    const uid = `${wi}${k}`
    const svg = KINDS[kinds[k]](r, uid, a, b, title)
    const name = k === 0 ? `${id}` : `${id}-${k + 1}`
    if (sharp) {
      await sharp(Buffer.from(svg)).webp({ quality: 82 }).toFile(path.join(outDir, `${name}.webp`))
    } else {
      await writeFile(path.join(outDir, `${name}.svg`), svg)
    }
    count++
  }
}

// Social preview placeholder (1200x630)
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">${defs('og', '#ff5a1f', '#2a0e05')}
<rect width="1200" height="630" fill="#000"/><circle cx="900" cy="315" r="320" fill="url(#rog)" opacity="0.5"/>
<text x="80" y="300" font-family="${MONO}" font-size="78" font-weight="700" fill="#fff">PORTFOLIO</text>
<rect x="80" y="330" width="380" height="4" fill="#ff5a1f"/>
<text x="80" y="400" font-family="${MONO}" font-size="26" fill="#fff" opacity="0.6" letter-spacing="4">A VIRTUAL EXHIBITION · PLACEHOLDER</text></svg>`
if (sharp) await sharp(Buffer.from(og)).png().toFile(path.join(root, 'public', 'og-image.png'))

console.log(`[placeholders] wrote ${count} images to public/works/`)
