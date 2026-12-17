/** Timing & easing tokens. Every camera/UI transition reads from here. */
export const MOTION = {
  ease: 'power3.inOut',
  cssEase: 'cubic-bezier(0.65, 0, 0.35, 1)',
  camera: 1.1, // generic camera glide (s)
  zoneJump: 1.35, // long jumps across zones
  openWork: 1.05,
  closeWork: 0.95,
  ui: 0.45, // panels, overlays
  door: 2.6,
  snapDelay: 350, // ms of no input before soft-snapping to the nearest frame
}

/** Scale applied to all durations when prefers-reduced-motion is on. */
export const REDUCED_SCALE = 0.35
