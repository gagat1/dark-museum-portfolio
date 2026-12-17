/** Shared, mutable interaction state (read in useFrame without React re-renders). */
export const hoverState = {
  /** smoothed 0..1 hover value per frame index (drives cone/plaque/lift) */
  boost: new Float32Array(512),
  target: new Float32Array(512),
  index: -1,
}

export const pointerState = {
  downX: 0,
  downY: 0,
  /** true if the last pointer gesture moved enough to count as a drag (suppresses clicks) */
  moved: false,
  isDown: false,
}

export function setHovered(index: number) {
  if (hoverState.index >= 0) hoverState.target[hoverState.index] = 0
  hoverState.index = index
  if (index >= 0) hoverState.target[index] = 1
  document.body.dataset.hover = index >= 0 ? 'true' : 'false'
}
