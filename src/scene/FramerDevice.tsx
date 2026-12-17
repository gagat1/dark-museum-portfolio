import type { FrameLayout } from '../lib/layout'
import { Frame } from './Frame'

/**
 * Framer Development works: rendered as thin monitor-style bezels (dark, rounded) by Frame's
 * `device` style. Kept as its own component so a GLB monitor model can be dropped in later.
 */
export function FramerDevice({ f }: { f: FrameLayout }) {
  return <Frame f={f} />
}
