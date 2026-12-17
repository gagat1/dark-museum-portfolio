/** Minimal 1.5px line icons (inline SVG, no icon font). */
type P = { size?: number; className?: string }
const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
})
export const IconArrowLeft = ({ size = 16, className }: P) => (
  <svg {...base(size)} className={className}><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
)
export const IconArrowRight = ({ size = 16, className }: P) => (
  <svg {...base(size)} className={className}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
)
export const IconChevronLeft = ({ size = 16, className }: P) => (
  <svg {...base(size)} className={className}><path d="M15 6l-6 6 6 6" /></svg>
)
export const IconChevronRight = ({ size = 16, className }: P) => (
  <svg {...base(size)} className={className}><path d="M9 6l6 6-6 6" /></svg>
)
export const IconExternal = ({ size = 16, className }: P) => (
  <svg {...base(size)} className={className}><path d="M7 17L17 7M9 7h8v8" /></svg>
)
export const IconClose = ({ size = 16, className }: P) => (
  <svg {...base(size)} className={className}><path d="M6 6l12 12M18 6L6 18" /></svg>
)
export const IconSound = ({ size = 16, className, on }: P & { on: boolean }) => (
  <svg {...base(size)} className={className}>
    <path d="M4 9h3l5-4v14l-5-4H4z" />
    {on ? <path d="M16 9a4 4 0 010 6M18.5 6.5a7.5 7.5 0 010 11" /> : <path d="M17 9l5 6M22 9l-5 6" />}
  </svg>
)
export const IconMap = ({ size = 16, className }: P) => (
  <svg {...base(size)} className={className}><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14" /></svg>
)
export const IconList = ({ size = 16, className }: P) => (
  <svg {...base(size)} className={className}><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /></svg>
)
export const IconFullscreen = ({ size = 16, className }: P) => (
  <svg {...base(size)} className={className}><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
)
