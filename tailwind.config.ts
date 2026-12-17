import type { Config } from 'tailwindcss'

/** Theme colors come from CSS variables; color-mix keeps Tailwind's `/opacity` modifiers working. */
const withAlpha = (v: string) => `color-mix(in srgb, var(${v}) calc(<alpha-value> * 100%), transparent)`

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: withAlpha('--bg'),
        surface: withAlpha('--surface'),
        'surface-2': withAlpha('--surface-2'),
        line: 'var(--border)',
        fg: withAlpha('--text'),
        dim: 'var(--text-dim)',
        accent: withAlpha('--accent'),
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      letterSpacing: { ui: '0.14em' },
      transitionTimingFunction: { museum: 'var(--ease)' },
      transitionDuration: { ui: 'var(--dur-ui)' },
    },
  },
  plugins: [],
} satisfies Config
