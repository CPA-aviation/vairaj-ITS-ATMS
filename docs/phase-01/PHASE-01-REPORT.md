# Phase 01 Report — Creative Direction & Design Foundation

## Completed

1. **Project audit.** The folder was empty, so there was no existing code, dependencies or configuration to keep or break. A new foundation was set up.
2. **Creative direction.** Concept *"The Instrument"*: graphite body, bone-white editorial surfaces and one Ignition Orange signal. Typography leads, the grid is visible, graphite and bone alternate for editorial rhythm, and one recurring 3D object ("the core") is planned.
3. **Colour & typography system.** **Final palette: Graphite `#17181B`, Bone `#ECE8E1`, Ignition Orange `#FF5A1F`.** It is fixed for all later phases, all other shades are mixes or opacities of these three, and contrast is **measured** (WCAG). Semantic tokens with one-attribute surface switching. Archivo (expanded), Instrument Sans, Newsreader italic accent and JetBrains Mono, all self-hosted. A 17-step fluid type scale.
4. **Layout & spacing.** Breakpoints at 640 / 1024 / 1440 / 1920. A 4 / 8 / 12 column grid, 4px spacing scale, fluid section rhythm, square-corner border system, image treatments and button/hover specification.
5. **Motion guidelines.** Duration and easing tokens shared by CSS and GSAP. Specifications for page entrance, text and image reveals, parallax, hover, cursor, section and route transitions, 3D, and reduced motion.
6. **Technical architecture.** React 19 + TypeScript (strict) + Vite 8 + React Router 7 + GSAP/ScrollTrigger + Lenis. Three.js and R3F are installed and split into their own chunk for Phase 03.
7. **Component structure.** Full planned tree, with what exists now and which phase builds the rest.
8. **Responsive strategy.** Separate desktop, laptop, tablet and mobile experiences with a feature matrix.

## Foundation code (implemented)

| Area | Files |
| --- | --- |
| Tokens | `src/styles/tokens.css`, `src/design-system/tokens.ts` |
| Global CSS | `src/styles/index.css`, `fonts.css`, `base.css`, `typography.css`, `layout.css` |
| Motion | `src/lib/motion/gsap.ts`, `src/app/providers/SmoothScrollProvider.tsx` |
| Hooks | `src/hooks/useMediaQuery.ts`, `useReducedMotion.ts`, `useBreakpoint.ts` |
| Layout primitives | `src/components/layout/SiteLayout.tsx`, `Container.tsx`, `Grid.tsx` (+ `.module.css`), `Section.tsx` |
| UI | `src/components/ui/Button.tsx` (+ `.module.css`) |
| App shell | `src/main.tsx`, `src/app/App.tsx`, `src/app/routes.tsx`, `src/vite-env.d.ts` |
| Content config | `src/config/site.ts` (12 capabilities from the brief, 4 proposed pillars, company facts left blank as `TODO(confirm)`) |
| Review surface | `src/pages/system/SystemPage.tsx` (+ `.module.css`): internal specimen, not a public page |
| Build | `package.json`, `package-lock.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `index.html`, `.gitignore` |
| Docs | `README.md`, `docs/phase-01/*` |

**Modified files:** none (the folder was empty). **Deleted files:** none.

## Verification

- `tsc -b` and `vite build` pass with no errors or warnings.
- Specimen rendered at 1440×900 and 390×844: no console errors, no horizontal overflow on mobile.
- Reduced motion: entrance becomes a fade only, and Lenis stays off. Normal desktop: Lenis active.
- Hover wipe and focus states checked.

## Technical decisions

- **CSS Modules + custom properties** instead of Tailwind or CSS-in-JS. This suits fluid scales and surface-scoped tokens, and has no runtime cost.
- **TypeScript 5.9** instead of 7.x, for ecosystem stability.
- **Lenis only on desktop fine pointers** with motion allowed. It is driven by the GSAP ticker so there is a single frame loop.
- **GSAP imported only from `@/lib/motion/gsap`**, with a `gsap.matchMedia()` condition set that includes a reduced-motion branch.
- **Self-hosted fonts** (no Google Fonts requests), split by unicode range.
- **Information architecture proposal:** the 12 authorised areas are grouped into Engineering · Infrastructure · Transformation & Operations · Talent & Knowledge.

## Palette update (9 Dec 2026)

The electric-blue direction was removed completely and replaced by the client's final three-colour palette.

- `tokens.css`: new `--color-graphite`, `--color-bone`, `--color-ignition`; all other shades rebuilt as `color-mix()` of these; semantic tokens remapped.
- Measured: Ignition fails as text on Bone (2.6:1), so orange text and focus rings on Bone use `--ignition-ink` (Ignition 65% + Graphite, 4.75:1). Text on orange buttons is always Graphite (5.7:1).
- Buttons: Primary = Ignition. Secondary and the new Inverse variant wipe to Ignition on hover. The former "Accent" variant was removed.
- Added `.t-highlight` for highlighted words. Native controls, caret, scrollbars and `<hr>` are pinned to the palette.
- Verified in the browser: every colour on the page is a brand colour, a mix of them, or an opacity of them.

## Open questions for approval

1. **Company name.** Is the display / legal name "Vairaj ITS"? This was taken from the folder name and is marked `TODO(confirm)`. What does "ATMS" in the folder name refer to?
2. **Pillar grouping.** Approve, rename or regroup the four proposed pillars.
3. ~~Palette~~: resolved (Graphite / Bone / Ignition Orange, final).
4. **Fonts.** Approve Archivo / Instrument Sans / Newsreader / JetBrains Mono, or provide licensed brand fonts if any exist.
5. **Logo and brand assets.** Does an existing logo or brand guideline need to be respected?
6. **Photography.** Is there owned or licensed photography (offices, data centre, teams), or should the art direction plan for commissioned or licensed stock?
7. **Pages for Phase 02.** Confirm the route plan (Home, Capabilities + 12 detail pages, About, Careers, Insights, Contact) and which content is available.
8. **Languages.** English only, or also others (affects font subsets and layout)?
9. **Hosting / deployment target**, so the build and routing (SPA fallback) can be configured.

**Stopped after Phase 01. Phase 02 will not start without approval.**
