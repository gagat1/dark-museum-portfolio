import { useEffect, useMemo } from 'react'
import { LAYOUT } from '../config/layout'
import { theme } from '../config/theme'
import { makeTextTexture } from '../lib/canvasText'
import type { ZoneLayout } from '../lib/layout'

/** Wall sign: white monospace zone name with a glowing accent underline. */
export function ZoneSign({ z }: { z: ZoneLayout }) {
  const tex = useMemo(
    () =>
      makeTextTexture({
        width: 1600,
        height: 300,
        padding: 40,
        align: 'center',
        lines: [
          { text: `0${z.index + 1}`, size: 34, color: '#ff5a1f', letterSpacing: 8 },
          {
            text: z.zone.name.toUpperCase(),
            size: 118,
            weight: 500,
            color: theme.scene.signText,
            letterSpacing: 10,
            gapBefore: 18,
          },
        ],
        underline: { color: '#ff5a1f', width: 0, thickness: 8, gap: 34 },
      }),
    [z],
  )
  useEffect(() => () => tex.dispose(), [tex])
  const w = 4.6
  return (
    <mesh position={[z.centerX, LAYOUT.signY, 0.01]}>
      <planeGeometry args={[w, (w * 300) / 1600]} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} depthWrite={false} />
    </mesh>
  )
}
