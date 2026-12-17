/** High-level actions used by both the 3D scene and the HTML UI. */
import { useStore } from '../store/useStore'
import { glideTo, jumpRail } from './rail'
import { playTick } from './audio'

export function workIndex(id: string) {
  return useStore.getState().layout?.frames.findIndex((f) => f.work.id === id) ?? -1
}

export function openWork(id: string) {
  const s = useStore.getState()
  if (s.activeWorkId === id) return
  playTick(1900)
  s.setDirectoryOpen(false)
  s.markInteracted()
  s.setActiveWork(id)
}

export function closeWork() {
  const s = useStore.getState()
  if (!s.activeWorkId) return
  playTick(1300)
  s.setActiveWork(null)
}

/** Next/Prev inside the detail view (wraps around). Moves the rail underneath as well. */
export function stepWork(dir: 1 | -1) {
  const s = useStore.getState()
  const frames = s.layout?.frames
  if (!frames?.length) return
  const cur = s.activeWorkId ? workIndex(s.activeWorkId) : s.focusedIndex
  const next = (cur + dir + frames.length) % frames.length
  const f = frames[next]
  if (s.activeWorkId) jumpRail(f.x)
  else glideTo(f.x)
  playTick()
  s.setActiveWork(s.activeWorkId ? f.work.id : null)
}

export function travelToWork(id: string) {
  const s = useStore.getState()
  const f = s.layout?.frames.find((fr) => fr.work.id === id)
  if (!f) return
  s.setDirectoryOpen(false)
  s.markInteracted()
  if (s.activeWorkId) s.setActiveWork(null)
  glideTo(f.x)
}

export function travelToZone(zoneId: string) {
  const s = useStore.getState()
  const z = s.layout?.zones.find((zz) => zz.zone.id === zoneId)
  if (!z || !s.layout) return
  travelToWork(s.layout.frames[z.firstIndex].work.id)
}
