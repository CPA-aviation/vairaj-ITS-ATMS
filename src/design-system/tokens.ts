/**
 * TypeScript mirror of src/styles/tokens.css for code that cannot read CSS
 * custom properties cheaply: GSAP timelines, Three.js materials, media-query
 * hooks. Keep values in sync with tokens.css.
 */

/**
 * FINAL brand palette — three colours only. Do not add brand colours.
 * Everything else is a mix of these (see `derived`) or an opacity of them.
 */
export const brand = {
  graphite: '#17181B',
  bone: '#ECE8E1',
  ignition: '#FF5A1F',
} as const;

/** Rendered values of the color-mix() shades in tokens.css. */
export const derived = {
  graphiteRaised: '#1D1E21', // graphite 97% + bone
  graphitePanel: '#222225', // graphite 95% + bone
  graphitePanelHover: '#28292B', // graphite 92% + bone
  graphiteSolidLine: '#313133', // graphite 88% + bone
  boneSunken: '#E3E0D9', // bone 96% + graphite
  bonePanel: '#DBD7D1', // bone 92% + graphite
  bonePanelHover: '#D2CFC9', // bone 88% + graphite
  boneMuted: '#A19F9C', // bone 65% + graphite — text 2° on graphite (6.7:1)
  boneSubtle: '#8C8A88', // bone 55% + graphite — text 3° on graphite (5.2:1)
  graphiteMuted: '#424243', // graphite 80% + bone — text 2° on bone (8.2:1)
  graphiteSubtle: '#575656', // graphite 70% + bone — text 3° on bone (6.0:1)
  ignitionInk: '#AE431E', // ignition 65% + graphite — orange text on bone (4.75:1)
} as const;

/** Convenience alias used by GSAP / Three.js code. */
export const palette = { ...brand, ...derived } as const;

/** Breakpoints (min-width, px). Literal values are duplicated in CSS media queries. */
export const breakpoints = {
  tablet: 640,
  laptop: 1024,
  desktop: 1440,
  wide: 1920,
} as const;

export type BreakpointName = 'mobile' | keyof typeof breakpoints;

export const media = {
  tablet: `(min-width: ${breakpoints.tablet}px)`,
  laptop: `(min-width: ${breakpoints.laptop}px)`,
  desktop: `(min-width: ${breakpoints.desktop}px)`,
  wide: `(min-width: ${breakpoints.wide}px)`,
  mobileOnly: `(max-width: ${breakpoints.tablet - 1}px)`,
  tabletOnly: `(min-width: ${breakpoints.tablet}px) and (max-width: ${breakpoints.laptop - 1}px)`,
  finePointer: '(hover: hover) and (pointer: fine)',
  reducedMotion: '(prefers-reduced-motion: reduce)',
  motionOK: '(prefers-reduced-motion: no-preference)',
} as const;

/** Durations in seconds (GSAP units). CSS equivalents use ms. */
export const duration = {
  instant: 0.12,
  fast: 0.2,
  base: 0.32,
  slow: 0.56,
  slower: 0.9,
  cinematic: 1.4,
} as const;

/** GSAP ease names matching the CSS cubic-beziers in tokens.css. */
export const ease = {
  standard: 'power2.out',
  outExpo: 'expo.out', // ≈ --ease-out-expo — reveals, entrances
  outQuart: 'power3.out', // ≈ --ease-out-quart — hover, UI
  inOutQuart: 'power4.inOut', // ≈ --ease-in-out-quart — wipes, route transitions
  inQuart: 'power3.in', // exits only
} as const;

/** Stagger rhythms (seconds between items). */
export const stagger = {
  lines: 0.08,
  words: 0.03,
  items: 0.06,
  grid: 0.04,
} as const;

/** Upper bounds that keep motion "measured". */
export const motionLimits = {
  revealDistance: 24, // px — max travel for fade-up of body content
  parallaxMax: 0.12, // fraction of element height
  imageRevealScale: 1.15, // inner image scale at start of a clip reveal
  maxDpr: 1.75, // Three.js device-pixel-ratio cap
} as const;
