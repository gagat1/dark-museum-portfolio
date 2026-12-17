/**
 * Theme tokens shared by the CSS overlay (as CSS variables) and the WebGL scene.
 * Switch the whole look by changing THEME_MODE: 'dark' (default), 'light', or 'system'
 * (follows prefers-color-scheme).
 */
export type ThemeName = 'dark' | 'light'
export const THEME_MODE: ThemeName | 'system' = 'dark'

export interface Theme {
  name: ThemeName
  css: Record<string, string>
  scene: {
    background: string
    fog: string
    wall: string
    wallLight: string
    floor: string
    ceiling: string
    spot: string
    signText: string
    plaqueBg: string
    plaqueText: string
    frameWhite: string
    frameBlack: string
    mat: string
  }
}

const accent = '#ff5a1f'

export const THEMES: Record<ThemeName, Theme> = {
  dark: {
    name: 'dark',
    css: {
      '--bg': '#000000',
      '--surface': '#0a0a0a',
      '--surface-2': '#111111',
      '--border': 'rgba(255,255,255,0.14)',
      '--text': '#ffffff',
      '--text-dim': 'rgba(255,255,255,0.62)',
      '--accent': accent,
    },
    scene: {
      background: '#000000',
      fog: '#000000',
      wall: '#0c0c0d',
      wallLight: '#ffffff',
      floor: '#050505',
      ceiling: '#060606',
      spot: '#fff4e6',
      signText: '#f2f2f2',
      plaqueBg: '#141414',
      plaqueText: '#f0f0f0',
      frameWhite: '#e9e7e2',
      frameBlack: '#121212',
      mat: '#1a1b1e',
    },
  },
  light: {
    name: 'light',
    css: {
      '--bg': '#f3f1ec',
      '--surface': '#ffffff',
      '--surface-2': '#f7f5f1',
      '--border': 'rgba(0,0,0,0.14)',
      '--text': '#121212',
      '--text-dim': 'rgba(0,0,0,0.6)',
      '--accent': '#d9480f',
    },
    scene: {
      background: '#d9d6cf',
      fog: '#d9d6cf',
      wall: '#e9e6df',
      wallLight: '#fff1da',
      floor: '#bdb8ae',
      ceiling: '#f2f0ea',
      spot: '#ffe2b8',
      signText: '#1a1a1a',
      plaqueBg: '#ffffff',
      plaqueText: '#1a1a1a',
      frameWhite: '#fafafa',
      frameBlack: '#1b1b1b',
      mat: '#f4f2ee',
    },
  },
}

export function resolveThemeName(): ThemeName {
  if (THEME_MODE !== 'system') return THEME_MODE
  if (typeof window === 'undefined') return 'dark'
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

export const theme: Theme = THEMES[resolveThemeName()]

/** Writes the active theme's CSS variables onto :root. */
export function applyThemeToCss(t: Theme = theme) {
  const root = document.documentElement
  for (const [k, v] of Object.entries(t.css)) root.style.setProperty(k, v)
  root.style.colorScheme = t.name
}
