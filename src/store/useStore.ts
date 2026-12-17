import { create } from 'zustand'
import type { QualityTier } from '../config/quality'
import type { GalleryLayout } from '../lib/layout'

export type Phase = 'loading' | 'select' | 'lobby' | 'opening' | 'gallery'
export type ControlMode = 'easy' | 'normal'
export type ViewMode = '3d' | 'list'

const LS_MODE = 'museum:mode'
const LS_AUDIO = 'museum:audio'

function readLS(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
function writeLS(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* private mode */
  }
}

const storedMode = readLS(LS_MODE)
const reduced =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export interface MuseumState {
  phase: Phase
  mode: ControlMode
  /** true once the visitor chose a mode at least once (persisted). */
  modeChosen: boolean
  view: ViewMode
  quality: QualityTier
  qualityLocked: boolean
  audioOn: boolean
  layout: GalleryLayout | null
  loadProgress: number
  focusedIndex: number
  activeWorkId: string | null
  directoryOpen: boolean
  hasInteracted: boolean
  reducedMotion: boolean
  webgl: boolean
  /** Work to open right after entering the gallery (deep link). */
  pendingWorkId: string | null

  setPhase: (p: Phase) => void
  setMode: (m: ControlMode) => void
  setView: (v: ViewMode) => void
  setQuality: (q: QualityTier, lock?: boolean) => void
  setAudio: (on: boolean) => void
  setLayout: (l: GalleryLayout) => void
  setLoadProgress: (p: number) => void
  setFocusedIndex: (i: number) => void
  setActiveWork: (id: string | null) => void
  setDirectoryOpen: (o: boolean) => void
  markInteracted: () => void
  setPendingWork: (id: string | null) => void
  setWebgl: (ok: boolean) => void
}

export const useStore = create<MuseumState>((set, get) => ({
  phase: 'loading',
  mode: storedMode === 'normal' ? 'normal' : 'easy',
  modeChosen: storedMode === 'easy' || storedMode === 'normal',
  view: '3d',
  quality: 'high',
  qualityLocked: false,
  audioOn: readLS(LS_AUDIO) === 'on',
  layout: null,
  loadProgress: 0,
  focusedIndex: 0,
  activeWorkId: null,
  directoryOpen: false,
  hasInteracted: false,
  reducedMotion: reduced,
  webgl: true,
  pendingWorkId: null,

  setPhase: (phase) => set({ phase }),
  setMode: (mode) => {
    writeLS(LS_MODE, mode)
    set({ mode, modeChosen: true })
  },
  setView: (view) => set({ view }),
  setQuality: (quality, lock) =>
    set({ quality, qualityLocked: lock ?? get().qualityLocked }),
  setAudio: (audioOn) => {
    writeLS(LS_AUDIO, audioOn ? 'on' : 'off')
    set({ audioOn })
  },
  setLayout: (layout) => set({ layout }),
  setLoadProgress: (loadProgress) => set({ loadProgress }),
  setFocusedIndex: (focusedIndex) => {
    if (get().focusedIndex !== focusedIndex) set({ focusedIndex })
  },
  setActiveWork: (activeWorkId) => set({ activeWorkId }),
  setDirectoryOpen: (directoryOpen) => set({ directoryOpen }),
  markInteracted: () => {
    if (!get().hasInteracted) set({ hasInteracted: true })
  },
  setPendingWork: (pendingWorkId) => set({ pendingWorkId }),
  setWebgl: (webgl) => set({ webgl }),
}))
