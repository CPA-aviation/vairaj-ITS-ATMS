# 05 — Technical Architecture & Component Structure

## Stack

React 19 · TypeScript 5.9 (strict) · Vite 8 · React Router 7 · GSAP 3.15 + ScrollTrigger (+ SplitText from Phase 02) · Lenis · Three.js + React Three Fiber (from Phase 03) · CSS custom properties + CSS Modules (no CSS-in-JS, no utility framework).

**Why CSS Modules plus tokens rather than Tailwind:** the design depends on fluid `clamp()` scales, surface-scoped semantic tokens and art-directed layouts. Plain CSS with tokens expresses that directly, has no runtime cost, and keeps markup readable for future maintainers.

## Folder structure

`●` = exists now · `○` = planned (phase noted)

```
├── index.html                         ●
├── vite.config.ts                     ●  @ alias, chunks: three / motion
├── tsconfig*.json                     ●  strict
├── docs/phase-01/                     ●  this documentation
├── public/                            ○  favicons, OG images, poster frames
└── src/
    ├── main.tsx                       ●  entry
    ├── app/
    │   ├── App.tsx                    ●  providers + router
    │   ├── routes.tsx                 ●  route table (lazy pages)
    │   └── providers/
    │       └── SmoothScrollProvider   ●  Lenis ↔ GSAP ticker
    ├── config/
    │   └── site.ts                    ●  company facts (TODO-confirm), 12 capabilities, 4 pillars
    ├── design-system/
    │   └── tokens.ts                  ●  TS token mirror for GSAP / Three
    ├── styles/
    │   ├── index.css                  ●  import order
    │   ├── fonts.css                  ●  self-hosted variable fonts
    │   ├── tokens.css                 ●  all design tokens + surfaces
    │   ├── base.css                   ●  reset, focus, selection, skip link
    │   ├── typography.css             ●  .t-* text styles
    │   └── layout.css                 ●  container, grid, section, rules
    ├── lib/
    │   ├── motion/
    │   │   ├── gsap.ts                ●  plugin registration, defaults, matchMedia conditions
    │   │   ├── reveals.ts             ○  P02  line / image / fade reveal factories
    │   │   └── transitions.ts         ○  P02  route-transition timeline
    │   └── three/
    │       └── quality.ts             ○  P03  device tier → dpr, shadows, geometry detail
    ├── hooks/
    │   ├── useMediaQuery.ts           ●
    │   ├── useReducedMotion.ts        ●
    │   ├── useBreakpoint.ts           ●
    │   ├── useReveal.ts               ○  P02
    │   └── useInView.ts               ○  P03  (pause canvas off-screen)
    ├── components/
    │   ├── layout/
    │   │   ├── SiteLayout.tsx         ●  skip link + <main> + outlet
    │   │   ├── Container.tsx          ●
    │   │   ├── Grid.tsx (+ GridItem)  ●
    │   │   ├── Section.tsx            ●  surface + rhythm
    │   │   ├── SiteHeader/            ○  P02  desktop bar + mega-panel; mobile overlay menu
    │   │   ├── SiteFooter/            ○  P02
    │   │   └── RouteTransition.tsx    ○  P02
    │   ├── ui/
    │   │   ├── Button.tsx             ●  primary / secondary / accent / link
    │   │   ├── SectionHead.tsx        ○  P02  index + label + hairline
    │   │   ├── RevealText.tsx         ○  P02  SplitText line reveal
    │   │   ├── RevealMedia.tsx        ○  P02  clip-path image reveal + <picture> art direction
    │   │   ├── IndexList.tsx          ○  P02  hairline list rows (capabilities)
    │   │   ├── Cursor.tsx             ○  P04  desktop-only follower
    │   │   └── form/                  ○  P05  Field, Select, Textarea, Checkbox
    │   ├── sections/                  ○  P02+ page sections (Hero, Pillars, Statement, CTA…)
    │   └── three/
    │       ├── CoreCanvas.tsx         ○  P03  lazy R3F canvas, frameloop="demand"
    │       ├── CoreModel.tsx          ○  P03  "the core" object
    │       └── StudioLights.tsx       ○  P03
    └── pages/
        ├── system/SystemPage.tsx      ●  INTERNAL specimen (Phase 01 review)
        ├── home/                      ○  P02
        ├── capabilities/              ○  overview + [slug] detail ×12
        ├── about/  careers/  contact/ ○
        └── not-found/                 ○
```

## Conventions

- **Styling:** global tokens + `.t-*` / `.l-*` classes for shared patterns. A component's own styles go in `Component.module.css` next to it. Components read **semantic** tokens only, which makes surface switching work.
- **Content:** company facts live only in `src/config/site.ts` (and later a CMS if wanted). Unconfirmed facts are marked `TODO(confirm)`. No invented clients, figures or certifications.
- **Routing:** each page is lazy-loaded through `React.lazy`. 3D code sits in its own chunk (`three`) and is loaded only on pages that use it, after first paint.
- **Accessibility:** a skip link, one `<h1>` per page, visible focus rings, `aria-labelledby` on sections, and the menu and dialogs will trap focus (Phase 02). All motion respects reduced-motion settings.
- **Performance budgets (targets):** LCP < 2.5s on 4G mid-range mobile; main JS < 150 KB gzip without 3D; 3D chunk loaded after interaction-ready; CLS < 0.05 (font fallbacks sized to match in Phase 02).
- **3D quality tiers:** desktop (full: dpr ≤ 1.75, soft shadows), laptop (dpr ≤ 1.5), tablet (dpr 1, no shadows), mobile (pre-rendered video loop or poster, no WebGL by default).

## Current build output (Phase 01)

Clean `tsc` + `vite build`. Main JS is 100 KB gzip (React, React Router). The motion chunk is 50 KB gzip. Fonts are split by unicode range, so a Latin-only page downloads about 400 KB of woff2 at most (all four families). Phase 02 should subset or preload only the weights and ranges the first screen needs.
