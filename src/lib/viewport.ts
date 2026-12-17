/** Free-region of the viewport (NDC) not covered by the detail panel / bottom sheet. */
export function detailRegion(w: number, h: number) {
  if (w >= 900) {
    const panelW = Math.min(460, w * 0.38) + 24
    const top = 64 / h
    return { x0: -1, x1: 1 - (2 * panelW) / w, y0: -1 + 0.04, y1: 1 - 2 * top }
  }
  const sheet = 0.56 * h
  return { x0: -1, x1: 1, y0: -1 + (2 * sheet) / h, y1: 1 - (2 * 56) / h }
}

