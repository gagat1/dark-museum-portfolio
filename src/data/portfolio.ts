/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  ALL CONTENT LIVES HERE.  Components never hardcode portfolio content.
 * ─────────────────────────────────────────────────────────────────────────────
 *
 *  ⚠ Everything below is PLACEHOLDER content (names, text, links, images).
 *
 *  To add a work: append an object to `works` with an existing `zoneId`. Put the image in
 *  /public/works/ and reference it as '/works/your-file.webp'. Any aspect ratio works: the
 *  frame, wall length, minimap, directory and HUD counts update automatically.
 *
 *  To add a zone: append to `zones` (order = left-to-right order on the wall) and use its id
 *  in works. Zones without works are skipped.
 */
import type { Portfolio } from './types'

const img = (id: string) => ({
  cover: `/works/${id}.webp`,
  images: [`/works/${id}.webp`, `/works/${id}-2.webp`, `/works/${id}-3.webp`],
})

export const portfolio: Portfolio = {
  profile: {
    name: 'Alex Morgan',
    role: 'Product Designer & Creative Developer',
    tagline: 'Designing spatial, cinematic interfaces for the web. (placeholder)',
    email: 'hello@example.com',
    socials: [
      { label: 'Dribbble', url: 'https://dribbble.com/' },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/' },
      { label: 'GitHub', url: 'https://github.com/' },
    ],
  },

  zones: [
    {
      id: 'case-study',
      name: 'Case Study',
      tint: '#ffffff',
      description: 'End-to-end product stories: research, strategy and measurable outcomes.',
      frameStyle: 'white',
    },
    {
      id: 'web-design',
      name: 'Web Design',
      tint: '#ff5a1f',
      description: 'Marketing sites, editorial layouts and interactive web experiences.',
      frameStyle: 'black',
    },
    {
      id: 'mobile-design',
      name: 'Mobile Design',
      tint: '#4da3ff',
      description: 'iOS and Android product design, from flows to polished UI systems.',
      frameStyle: 'white',
    },
    {
      id: 'framer-development',
      name: 'Framer Development',
      tint: '#a78bfa',
      description: 'Production Framer sites with custom code components and motion.',
      frameStyle: 'device',
    },
  ],

  works: [
    // ── Case Study ─────────────────────────────────────────────────────────
    {
      id: 'nexus-archive',
      zoneId: 'case-study',
      title: 'Nexus Archive',
      year: 2024,
      role: 'Lead Product Designer & 3D Artist',
      tools: ['Figma', 'Three.js', 'WebGL', 'Blender', 'React'],
      description:
        'Placeholder — An immersive digital archive and interactive museum experience exploring spatial interfaces, generative typography and networked cultural artifacts.',
      ...img('nexus-archive'),
      links: [
        { label: 'View case study', url: 'https://example.com/case/nexus', kind: 'case-study' },
        { label: 'Live site', url: 'https://example.com', kind: 'live' },
        { label: 'Figma file', url: 'https://www.figma.com/', kind: 'other' },
      ],
      caseStudy: {
        problem: 'Visitors bounced from a flat, text-heavy archive after ~40 seconds.',
        process: 'Ran 12 interviews, prototyped a spatial navigation model, tested 3 WebGL directions.',
        outcome: 'Average session length up 3.1×; archive exploration depth up 64%. (placeholder data)',
      },
    },
    {
      id: 'atlas-health',
      zoneId: 'case-study',
      title: 'Atlas Health',
      year: 2023,
      role: 'Senior Product Designer',
      tools: ['Figma', 'Maze', 'Notion'],
      description:
        'Placeholder — Redesigning a patient companion app so people with chronic conditions can track symptoms in under 30 seconds a day.',
      ...img('atlas-health'),
      links: [
        { label: 'View case study', url: 'https://example.com/case/atlas', kind: 'case-study' },
        { label: 'App Store', url: 'https://example.com', kind: 'live' },
      ],
      caseStudy: {
        problem: 'Daily logging took 3+ minutes and most users stopped after week one.',
        process: 'Diary studies, a new one-tap logging pattern and a calm, high-contrast UI kit.',
        outcome: '30-day retention from 18% to 41%. (placeholder data)',
      },
    },
    {
      id: 'ledger-finance',
      zoneId: 'case-study',
      title: 'Ledger Finance',
      year: 2023,
      role: 'Product Design Lead',
      tools: ['Figma', 'FigJam', 'Amplitude', 'React'],
      description:
        'Placeholder — A finance dashboard for small studios: cash-flow forecasting, invoices and runway at a glance.',
      ...img('ledger-finance'),
      links: [
        { label: 'View case study', url: 'https://example.com/case/ledger', kind: 'case-study' },
        { label: 'Live site', url: 'https://example.com', kind: 'live' },
      ],
      caseStudy: {
        problem: 'Owners could not answer "how many months of runway do we have?" without a spreadsheet.',
        process: 'Jobs-to-be-done workshops, data-viz explorations and a weekly ship cadence.',
        outcome: 'Activation +27%, support tickets about reports −45%. (placeholder data)',
      },
    },
    {
      id: 'orbit-mobility',
      zoneId: 'case-study',
      title: 'Orbit Mobility',
      year: 2022,
      role: 'UX Lead',
      tools: ['Figma', 'Principle', 'Mapbox'],
      description:
        'Placeholder — Unifying bikes, scooters and transit passes into one booking flow for a city mobility operator.',
      ...img('orbit-mobility'),
      links: [{ label: 'View case study', url: 'https://example.com/case/orbit', kind: 'case-study' }],
      caseStudy: {
        problem: 'Three separate apps, three accounts and no shared payment method.',
        process: 'Service blueprinting with ops teams, then a single map-first booking model.',
        outcome: 'Booking time cut from 94s to 31s. (placeholder data)',
      },
    },

    // ── Web Design ─────────────────────────────────────────────────────────
    {
      id: 'lumen-studio',
      zoneId: 'web-design',
      title: 'Lumen Studio',
      year: 2024,
      role: 'Web Designer',
      tools: ['Figma', 'Spline', 'Webflow'],
      description: 'Placeholder — A light-obsessed portfolio site for a lighting design studio.',
      ...img('lumen-studio'),
      links: [{ label: 'Live site', url: 'https://example.com', kind: 'live' }],
    },
    {
      id: 'kinetic-type',
      zoneId: 'web-design',
      title: 'Kinetic Type',
      year: 2024,
      role: 'Art Director',
      tools: ['Figma', 'After Effects', 'GSAP'],
      description: 'Placeholder — An editorial microsite where typography reacts to scroll and cursor.',
      ...img('kinetic-type'),
      links: [{ label: 'Live site', url: 'https://example.com', kind: 'live' }],
    },
    {
      id: 'monolith-arch',
      zoneId: 'web-design',
      title: 'Monolith Architects',
      year: 2023,
      role: 'Web Designer',
      tools: ['Figma', 'Webflow'],
      description: 'Placeholder — A brutalist, image-led website for an architecture practice.',
      ...img('monolith-arch'),
      links: [{ label: 'Live site', url: 'https://example.com', kind: 'live' }],
    },
    {
      id: 'field-notes',
      zoneId: 'web-design',
      title: 'Field Notes',
      year: 2022,
      role: 'Designer & Developer',
      tools: ['Figma', 'Astro', 'Tailwind'],
      description: 'Placeholder — A long-form journal with a calm reading experience and ultra-wide imagery.',
      ...img('field-notes'),
      links: [
        { label: 'Live site', url: 'https://example.com', kind: 'live' },
        { label: 'Repository', url: 'https://github.com/', kind: 'other' },
      ],
    },

    // ── Mobile Design ──────────────────────────────────────────────────────
    {
      id: 'pulse-fitness',
      zoneId: 'mobile-design',
      title: 'Pulse Fitness',
      year: 2024,
      role: 'Mobile Product Designer',
      tools: ['Figma', 'Rive', 'SwiftUI'],
      description: 'Placeholder — A training companion with adaptive plans and glanceable progress rings.',
      ...img('pulse-fitness'),
      links: [{ label: 'App Store', url: 'https://example.com', kind: 'live' }],
    },
    {
      id: 'tidal-music',
      zoneId: 'mobile-design',
      title: 'Tidal Waves',
      year: 2023,
      role: 'Mobile Designer',
      tools: ['Figma', 'ProtoPie'],
      description: 'Placeholder — A music discovery app built around mood-based collections.',
      ...img('tidal-music'),
      links: [{ label: 'Prototype', url: 'https://example.com', kind: 'live' }],
    },
    {
      id: 'nomad-travel',
      zoneId: 'mobile-design',
      title: 'Nomad Travel',
      year: 2023,
      role: 'Product Designer',
      tools: ['Figma', 'Lottie'],
      description: 'Placeholder — Trip planning for remote workers: stays, coworking and visas in one place.',
      ...img('nomad-travel'),
      links: [{ label: 'Prototype', url: 'https://example.com', kind: 'live' }],
    },
    {
      id: 'sprout-garden',
      zoneId: 'mobile-design',
      title: 'Sprout Garden',
      year: 2022,
      role: 'UI Designer',
      tools: ['Figma', 'Flutter'],
      description: 'Placeholder — A plant-care app with gentle reminders and a playful growth journal.',
      ...img('sprout-garden'),
      links: [{ label: 'Play Store', url: 'https://example.com', kind: 'live' }],
    },

    // ── Framer Development ─────────────────────────────────────────────────
    {
      id: 'vertex-launch',
      zoneId: 'framer-development',
      title: 'Vertex Launch',
      year: 2024,
      role: 'Framer Developer',
      tools: ['Framer', 'React', 'TypeScript'],
      description: 'Placeholder — A product launch site with custom code components and scroll-linked motion.',
      ...img('vertex-launch'),
      links: [{ label: 'Live site', url: 'https://example.com', kind: 'live' }],
      embedUrl: 'https://example.com',
    },
    {
      id: 'halo-agency',
      zoneId: 'framer-development',
      title: 'Halo Agency',
      year: 2024,
      role: 'Designer & Framer Developer',
      tools: ['Framer', 'Figma'],
      description: 'Placeholder — An agency site with a CMS-driven case study system and page transitions.',
      ...img('halo-agency'),
      links: [{ label: 'Live site', url: 'https://example.com', kind: 'live' }],
      embedUrl: 'https://example.com',
    },
    {
      id: 'quanta-docs',
      zoneId: 'framer-development',
      title: 'Quanta Docs',
      year: 2023,
      role: 'Framer Developer',
      tools: ['Framer', 'CMS', 'Code Components'],
      description: 'Placeholder — A documentation site with search, versioning and interactive code samples.',
      ...img('quanta-docs'),
      links: [{ label: 'Live site', url: 'https://example.com', kind: 'live' }],
      embedUrl: 'https://example.com',
    },
    {
      id: 'ember-store',
      zoneId: 'framer-development',
      title: 'Ember Store',
      year: 2023,
      role: 'Framer Developer',
      tools: ['Framer', 'Shopify', 'React'],
      description: 'Placeholder — A small-batch ceramics store built in Framer with a headless cart.',
      ...img('ember-store'),
      links: [{ label: 'Live site', url: 'https://example.com', kind: 'live' }],
      embedUrl: 'https://example.com',
    },
  ],
}
