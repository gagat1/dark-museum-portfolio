import type { GalleryLayout } from '../lib/layout'
import { Frame } from './Frame'
import { FramerDevice } from './FramerDevice'
import { ZoneSign } from './ZoneSign'

/** Data-driven wall: every frame and sign comes from the computed layout. */
export function WorkWall({ layout }: { layout: GalleryLayout }) {
  return (
    <group>
      {layout.zones.map((z) => (
        <ZoneSign key={z.zone.id} z={z} />
      ))}
      {layout.frames.map((f) =>
        f.style === 'device' ? <FramerDevice key={f.work.id} f={f} /> : <Frame key={f.work.id} f={f} />,
      )}
    </group>
  )
}
