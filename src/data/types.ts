export type Profile = {
  name: string
  role: string
  tagline: string
  email: string
  socials: { label: string; url: string }[]
}

export type Zone = {
  id: string
  name: string
  /** Hex color used (very subtly) for the zone's light, minimap segment and tag. */
  tint: string
  description: string
  /** Frame style for this zone. `device` renders monitor-like bezels (Framer zone). */
  frameStyle?: 'white' | 'black' | 'device'
}

export type WorkLink = { label: string; url: string; kind: 'case-study' | 'live' | 'other' }

export type Work = {
  id: string
  zoneId: string
  title: string
  year: number
  role: string
  tools: string[]
  description: string
  /** Image path, any aspect ratio. The frame sizes itself from the image's natural size. */
  cover: string
  /** Extra images for the detail-panel carousel. */
  images?: string[]
  links: WorkLink[]
  /** Case Study zone: compact Problem / Process / Outcome summary. */
  caseStudy?: { problem: string; process: string; outcome: string }
  /** Framer zone: URL loaded in the "Live preview" iframe. */
  embedUrl?: string
  /** Optional muted looping video shown on the wall instead of the cover (when near). */
  video?: string
}

export type Portfolio = { profile: Profile; zones: Zone[]; works: Work[] }
