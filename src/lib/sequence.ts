import gsap from 'gsap'
import { LAYOUT } from '../config/layout'
import { MOTION } from '../config/motion'
import { useStore } from '../store/useStore'
import { durationScale, jumpRail } from './rail'
import { fadeCurtain, rig, setRigMode } from './rig'
import { playDoor, startAmbient } from './audio'

let running = false

/** Places the camera in the gallery (optionally at a deep-linked work) and fades in. */
export async function arriveInGallery(withDolly: boolean) {
  const s = useStore.getState()
  const layout = s.layout
  if (!layout) return
  const pending = s.pendingWorkId
  const f = (pending && layout.frames.find((fr) => fr.work.id === pending)) || layout.frames[0]
  jumpRail(f.x)
  s.setPhase('gallery')
  setRigMode('rail', 0)
  rig.railBackOffset = withDolly ? 3.2 : 0
  if (withDolly) gsap.to(rig, { railBackOffset: 0, duration: 2 * durationScale(), ease: 'power3.out' })
  await fadeCurtain(0, 0.9)
  if (pending) {
    s.setPendingWork(null)
    s.setActiveWork(pending)
  }
}

/**
 * Door sequence: heavy door swing with a slight overshoot, light spill, camera dolly through
 * the doorway, fade, then arrival in the gallery.
 */
export function enterGallery() {
  if (running) return
  const s = useStore.getState()
  if (s.phase !== 'lobby') return
  running = true
  s.setPhase('opening')
  startAmbient()
  playDoor()
  const k = durationScale()
  const tl = gsap.timeline({
    onComplete: () => {
      running = false
    },
  })
  tl.to(rig.lobby, { door: 1.06, duration: 2.1 * k, ease: 'power2.inOut' }, 0)
    .to(rig.lobby, { door: 1, duration: 0.6 * k, ease: 'sine.out' }, 2.1 * k)
    .to(rig.lobby, { spill: 1, duration: 1.8 * k, ease: 'power2.out' }, 0.25 * k)
    .to(rig.lobby, { dolly: -1.5, duration: 2.6 * k, ease: MOTION.ease }, 0.9 * k)
    .add(() => {
      void fadeCurtain(1, 0.55).then(async () => {
        await arriveInGallery(true)
        // reset lobby for a potential return visit
        rig.lobby.door = 0
        rig.lobby.spill = 0
        rig.lobby.dolly = LAYOUT.lobbyCameraDistance
      })
    }, 2.9 * k)
}

/** Back to the lobby (from the HUD menu). */
export async function returnToLobby() {
  const s = useStore.getState()
  s.setActiveWork(null)
  s.setDirectoryOpen(false)
  await fadeCurtain(1, 0.5)
  rig.lobby.door = 0
  rig.lobby.spill = 0
  rig.lobby.dolly = LAYOUT.lobbyCameraDistance
  setRigMode('lobby', 0)
  s.setPhase('lobby')
  await fadeCurtain(0, 0.8)
}
