interface Props {
  /** bracket arm length in px */
  size?: number
  /** distance from the parent's edge in px (negative = outside) */
  inset?: number
  /** add tiny crosshair ticks at each corner */
  crosshair?: boolean
  className?: string
  color?: string
}

/** Thin white crosshair corner brackets. Place inside a `relative` parent. */
export function CornerFrame({ size = 18, inset = 0, crosshair = true, className = '', color }: Props) {
  const c = color ?? 'color-mix(in srgb, var(--text) 85%, transparent)'
  const corners = [
    { top: inset, left: inset, bt: 1, bl: 1 },
    { top: inset, right: inset, bt: 1, br: 1 },
    { bottom: inset, left: inset, bb: 1, bl: 1 },
    { bottom: inset, right: inset, bb: 1, br: 1 },
  ]
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 ${className}`}>
      {corners.map((k, i) => (
        <span
          key={i}
          className="absolute"
          style={{
            top: k.top,
            left: k.left,
            right: k.right,
            bottom: k.bottom,
            width: size,
            height: size,
            borderTop: k.bt ? `1px solid ${c}` : undefined,
            borderLeft: k.bl ? `1px solid ${c}` : undefined,
            borderRight: k.br ? `1px solid ${c}` : undefined,
            borderBottom: k.bb ? `1px solid ${c}` : undefined,
          }}
        >
          {crosshair && (
            <span
              className="absolute"
              style={{
                width: 7,
                height: 7,
                top: k.top !== undefined ? -4 : undefined,
                bottom: k.bottom !== undefined ? -4 : undefined,
                left: k.left !== undefined ? -4 : undefined,
                right: k.right !== undefined ? -4 : undefined,
                background: `linear-gradient(${c},${c}) center/1px 100% no-repeat, linear-gradient(${c},${c}) center/100% 1px no-repeat`,
                opacity: 0.6,
              }}
            />
          )}
        </span>
      ))}
    </div>
  )
}
