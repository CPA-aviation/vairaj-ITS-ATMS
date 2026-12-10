# Phase 02 Report — Navigation & Cinematic Hero

**Status:** complete. Waiting for approval before Phase 03.
**Scope delivered:** navigation (desktop + mobile), full-screen 3D hero, custom cursor, hero animations. No other homepage sections or pages were built.

## 1. Files

### Created
| File | Purpose |
| --- | --- |
| `src/config/navigation.ts` | Nav items from the brief (Home, About, Capabilities, Industries, Innovation, Contact) |
| `src/components/layout/SiteHeader/SiteHeader.tsx` + `.module.css` | Header: wordmark · centre links · Contact CTA; scroll backdrop; hover indicator |
| `src/components/layout/SiteHeader/MobileMenu.tsx` + `.module.css` | Overlay menu below 1024px |
| `src/components/layout/SiteHeader/Wordmark.tsx` | Typeset wordmark from `config/site.ts` |
| `src/components/ui/Cursor.tsx` + `.module.css` | Custom cursor with contextual states |
| `src/hooks/useMagnetic.ts` | Magnetic pull for selected elements |
| `src/lib/motion/intro.ts` | Shared entrance timing and the hero ↔ header handshake |
| `src/lib/motion/capabilities.ts` | Fine pointer / reduced motion checks |
| `src/lib/three/quality.ts` | WebGL detection and quality tiers |
| `src/components/sections/hero/Hero.tsx` + `.module.css` | Hero layout, copy, entrance and scroll choreography |
| `src/components/sections/hero/heroState.ts` | Shared DOM ↔ WebGL state; the four layer definitions |
| `src/components/sections/hero/HeroFallback.tsx` | Static SVG for devices without WebGL |
| `src/components/three/hero/HeroCanvas.tsx` | Lazy-loaded R3F canvas |
| `src/components/three/hero/ArchitectureScene.tsx` | The procedural 3D scene |
| `src/pages/home/HomePage.tsx` | Home (hero only for now) |
| `src/pages/not-found/NotFoundPage.tsx` + `.module.css` | 404, also shown for nav routes not built yet |
| `docs/phase-02/PHASE-02-REPORT.md` | This report |

### Modified
| File | Change |
| --- | --- |
| `src/app/routes.tsx` | `/` → Home (bundled eagerly); `/system` kept; `*` → Not Found |
| `src/components/layout/SiteLayout.tsx` | Adds header, cursor and scroll restoration |
| `src/components/ui/Button.tsx` / `.module.css` | Adds `magnetic`, `cursorLabel`, `size="small"`, and an inner wrapper for the layered magnetic effect. Existing variants unchanged |
| `src/styles/base.css` | Cursor-hiding rules (fine pointers only, text fields keep the I-beam) and menu scroll lock |
| `src/app/providers/SmoothScrollProvider.tsx` | Removed `lagSmoothing(0)` (see Performance) |
| `vite.config.ts` | Removed the manual `three` chunk group (it forced an eager preload) |
| `src/pages/system/SystemPage.module.css` | One line: top margin to clear the new fixed header |
| `index.html` | — (unchanged; title is now set per page) |

### Dependencies
**None added.** Everything uses packages installed in Phase 01 (three, @react-three/fiber, gsap, @gsap/react, lenis, react-router-dom).

## 2. The hero concept — "The Architecture"

A procedural 3D model of a technology stack: four machined graphite layers, each modelled on one group of the company's authorised business areas.

| Layer | Geometry | Maps to |
| --- | --- | --- |
| 01 Infrastructure | rack aisles (instanced blocks) | Data centre · servers · hardware |
| 02 Cloud & Platforms | compute columns | Cloud · networking · security |
| 03 Software | module floor-plan + grid, Ignition seam | Applications · web · mobile · ERP |
| 04 Intelligence | node graph (octahedra + links) | AI · automation |

Vertical conduits connect the layers, and small Ignition "packets" travel upward through them, so data flows from infrastructure to intelligence. When you scroll, the stack separates into an exploded view, the camera orbits, Ignition light spills between the layers, and each layer is labelled. The 3D is therefore an explanation of what the company does, not decoration. Colours: brand colours and their mixes only, rendered without tone mapping so `#FF5A1F` stays exact.

## 3. Animations implemented

| Animation | Detail |
| --- | --- |
| Page entrance | Waits until fonts **and** the first 3D frame are ready (capped at 1.6s). Then: scene fades in while layers drop in staggered and turn into place, camera dollies in, lights rise from darkness (3s) → headline characters rise through word masks (0.028s stagger, expo.out) → nav reveals → supporting text → CTAs (0.1s stagger) → scroll cue |
| Headline | Character reveal inside word masks. "Next." (Newsreader italic) rises in Bone, then ignites to Ignition Orange. The heading keeps an accessible `aria-label` |
| Navigation reveal | Wordmark, links, indicator, CTA and toggle fade down in sequence, joined to the hero intro through a shared signal |
| Nav hover | Text roll (duplicate label slides up) plus a single Ignition hairline that glides between links (expo.out) and returns to the active page |
| Header on scroll | Transparent over the hero; graphite backdrop with blur and a hairline after 24px |
| Mobile menu | Opens: clip-path wipe down (0.8s, power4.inOut), links rise from masks (0.06s stagger), CTA fades up. Closes: dedicated 0.55s wipe up. Esc, focus trap, scroll lock, closes on navigation |
| Magnetic | Hero CTAs, header Contact and the menu toggle; inner label moves further for depth; settles with expo (no bounce) |
| Custom cursor | 6px Ignition dot (exact tracking) + 36px hairline ring (0.55s trail). States: link (ring grows, turns Ignition), magnetic (ring pulled to element centre), label (ring becomes a disc with mono text: "Home" on wordmark, "Scroll" on cue), press, hidden off-window. Adapts to Bone surfaces |
| Mouse parallax | Camera orbit ±0.12 rad, elevation ±0.06, dust drift, all damped |
| Particles | ~650 / 420 / 260 dust points (by tier) drifting slowly; 14 Ignition packets along conduits |
| Scroll transformation | Stack explodes (spacing 0.62 → 1.18), camera orbits ~60°, camera lowers, ember light grows, layer labels appear (projected from 3D each frame, anchored to the left-most corner), copy lifts and fades, scroll cue fades |
| Transition into next section | Exit dim overlay already wired; it activates automatically when a section follows the hero (Phase 03) |
| Scroll cue | Ignition line travelling down a vertical track; click scrolls into the sequence |

## 4. Responsive behaviour (tested)

| Viewport | Result |
| --- | --- |
| 1920×1080, 1440×900 | Stack right of the copy, full sequence with labels, high tier (shadows) |
| 1280×720 laptop | Same layout; CTAs on one line |
| 820×1180, 768×1024 tablet | Overlay menu + header CTA; stack framed in the band above the headline; medium tier |
| 430×932, 390×844, 375×667 phones | Stack automatically framed in the free band above the headline (measured, not hard-coded); stacked full-width CTAs; low tier |

## 5. Performance observations

- **Main bundle:** 109 KB gzip (React, router, app). **Motion chunk:** 50 KB gzip (GSAP, Lenis).
- **3D chunk:** 247 KB gzip (three.js + R3F). It is **lazy-loaded**: the headline paints first, and devices without WebGL never download it (verified).
- A Phase 01 bundler rule had been forcing the 3D chunk to preload with the page. It was found and removed.
- **Scene cost:** about 20 draw calls (instanced meshes for every repeated element), a few thousand triangles, one PMREM environment generated once, a 1024 shadow map on desktop only, DPR capped at 1.75 / 1.5 / 1.25 by tier. No per-frame allocations.
- **Render loop** stops when the hero is off screen (IntersectionObserver) and while the tab is hidden. With reduced motion it renders on demand only (a single static frame).
- **Cleanup:** all geometries, materials and the environment map are disposed on unmount. GSAP work is scoped with `useGSAP` / `contextSafe`. Six Home ↔ About round trips leave exactly one canvas and no WebGL context warnings. No warnings in React Strict Mode.
- **Layout shift:** none. The visual layer is absolutely positioned, and initial animation states are set before first paint.
- **Stalls:** `lagSmoothing(0)` was removed. With it, any long frame (for example shader compilation on a slow GPU) made GSAP skip the headline animation entirely. Measured: the full sequence now plays even after a 1.7s stall.
- **Quality tiers:** high (≥1024px, fine pointer, ≥4 GB, ≥4 cores), medium (≥640px), low (phones), none (no WebGL, Save-Data on, or under 2 GB / 2 cores → SVG fallback).
- Tested with a software WebGL renderer, so real-device frame rates could not be measured here. The cost figures above are structural.

## 6. Remaining issues and notes

1. **Nav links to unbuilt pages** (About, Capabilities, Industries, Innovation, Contact) show the 404 page until their phases are built.
2. **Company name:** the wordmark uses "Vairaj ITS" from `config/site.ts`. It is still unconfirmed (taken from the folder name). Replace it with the official name or logo when supplied.
3. **3D chunk size** (247 KB gzip) is mostly three.js core, which R3F imports in full. Possible later step: drop R3F for a plain three.js module (about 30–40% smaller), or serve a poster image first on the low tier.
4. **`THREE.Clock` deprecation warning** in the console comes from inside React Three Fiber 9.8, not project code. It is harmless and will go away with an R3F update.
5. **Real-device testing** on an actual iPhone or Android phone and a low-end laptop GPU is still needed for frame rate.
6. **The page ends with the hero** until Phase 03 adds the next section. The exit transition activates automatically then.
7. `index.html` still has `noindex` (pre-launch). Remove it at launch.
8. **Phase 01 doc updates:** the cursor now hides the native pointer on fine-pointer devices (text fields keep the I-beam), and phones now get a lightweight WebGL tier rather than a poster. See the updates in docs 04 and 06.
