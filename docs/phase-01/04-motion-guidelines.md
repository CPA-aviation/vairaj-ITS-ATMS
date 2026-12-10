# 04 — Motion Design Guidelines

## Principle: precision machinery

Elements move like well-engineered mechanisms: they **start fast and settle slowly**. Nothing bounces, wobbles, spins or overshoots. Motion should explain structure (what appears, in what order, where it belongs), not decorate it.

1. **One hero motion per viewport.** Everything else fades in simply or stays still.
2. **Exits are faster than entrances** (exit at about 60% of the entry duration).
3. **Motion follows the grid.** Reveals travel along column and line boundaries (masks, clip-paths, `scaleX` rules), not in free arcs.
4. **Content is never hidden from people or search engines without motion.** Initial states are set by JavaScript, so text stays readable if JS fails.
5. **Every animation has a reduced-motion branch.**

## Colour in motion

Ignition Orange is the motion accent: progress counters, the drawing rule on section entrances, the active-state indicator sliding between nav items, the cursor label background, and the 3D seam light. Everything else moves in Graphite and Bone. Surface transitions blend only Graphite ↔ Bone, never through orange.

## Tokens

| Token | CSS | GSAP | Use |
| --- | --- | --- | --- |
| instant | 120ms | 0.12 | Colour flicks, press states |
| fast | 200ms | 0.2 | Colour/border hover |
| base | 320ms | 0.32 | UI transforms, arrow nudges, exits |
| slow | 560ms | 0.56 | Button wipes, menu panels (GSAP default) |
| slower | 900ms | 0.9 | Headline line reveals, image reveals |
| cinematic | 1400ms | 1.4 | Hairline draws, hero sequences |

| Ease | CSS | GSAP | Use |
| --- | --- | --- | --- |
| Out expo | `cubic-bezier(.16,1,.3,1)` | `expo.out` | Reveals and entrances (default) |
| Out quart | `cubic-bezier(.25,1,.5,1)` | `power3.out` | Interface and hover |
| In-out quart | `cubic-bezier(.76,0,.24,1)` | `power4.inOut` | Wipes, route transitions |
| In quart | `cubic-bezier(.5,0,.75,0)` | `power3.in` | Exits only |

Staggers: lines 0.08s · words 0.03s · list items 0.06s · grid cells 0.04s.

Limits: body content travels at most 24px; parallax moves at most 12% of element height; inner image scale goes from 1.15 to 1 during a clip reveal.

## Behaviours

| Behaviour | Specification |
| --- | --- |
| **Page entrance** | Under 1.4s in total. A hairline rule draws (`scaleX` 0→1). Headline lines rise inside masks (`yPercent` 110→0, 0.08s stagger). Supporting text and actions fade up 16px. Header fades in last. There is no full-screen loader unless the 3D asset needs more than 1s, and then only a minimal mono progress counter. *Prototype on the specimen page.* |
| **Scroll text reveals** | Headlines: line split (GSAP SplitText, free since 3.13), masked rise, trigger `top 85%`, runs once. Body: fade plus 12–24px rise. Mono labels: character scramble at most once per section (optional, desktop only). |
| **Image reveals** | Container `clip-path: inset(100% 0 0 0)` → `inset(0)` with the inner image scaling 1.15 → 1, 0.9–1.1s `expo.out`. Direction follows reading order (bottom-up, or left-to-right in horizontal sequences). |
| **Parallax** | Images and the 3D object only, never text. `scrub: true`, at most 12% travel. Disabled on touch devices and with reduced motion. |
| **Hover** | Buttons: fill wipe from the left plus a 4px arrow nudge (outline and inverse buttons wipe to Ignition). Links: accent underline extends from 24% to 100%. List rows: hairline brightens, index turns Ignition, arrow appears. No lifting, scaling or glow. |
| **Cursor** | *(Updated in Phase 02.)* Fine pointers only: a 6px Ignition dot tracks exactly and a 36px hairline ring trails (0.55s expo). The native pointer is hidden while the custom cursor is active; text fields keep the I-beam. Contextual states: link, magnetic, label (mono text in a disc), press. Never on touch devices or with reduced motion. |
| **Section transitions** | Graphite ↔ bone changes cross-fade the page background with a scrubbed ScrollTrigger at the boundary, so the change feels continuous rather than a hard cut. Major chapter changes may use a pinned "rule wipe" (a full-width hairline sweeps, then the new surface follows). |
| **Route transitions** | A graphite panel wipes in (`power4.inOut`, 0.6s), the route changes, then the panel wipes out and the new page entrance runs. Total under 1.2s. Focus moves to `<main>`. |
| **Pinned sequences** | Desktop and laptop only (for example, the four pillars as a horizontal pinned sequence). Tablet and mobile get a vertical stacked version of the same content. |
| **3D** | Scroll-linked rotation and layer separation of "the core"; slow idle rotation (≤ 0.05 rad/s); pointer tilt ≤ 4° on desktop. Rendering pauses when off-screen. |

## Reduced motion (`prefers-reduced-motion: reduce`)

- GSAP: every animation goes through `gsap.matchMedia()` with `motionConditions.reduceMotion`. In that branch, only opacity fades of 200ms or less are allowed. No transforms, no scrubbing and no parallax.
- Lenis smooth scroll is turned off and native scrolling is restored.
- Pinned sequences become plain stacked sections.
- The 3D object renders one static frame (or a pre-rendered poster image).
- The cursor follower is turned off.
- CSS duration tokens for movement collapse to 1ms. Colour fades remain.

## Smooth scroll

Lenis runs only when all of these are true: fine pointer, hover capable, motion OK and width ≥ 1024px. It is driven by the GSAP ticker (`lagSmoothing(0)`) so ScrollTrigger and Lenis share one frame loop. Touch devices always use native scrolling. Implemented in `src/app/providers/SmoothScrollProvider.tsx`.

## Implementation rules

- Import GSAP only from `@/lib/motion/gsap`, never directly from `gsap`.
- Use `useGSAP()` with a `scope` ref so animations are cleaned up automatically.
- Animate only `transform`, `opacity` and `clip-path`. Never animate layout properties.
- Use `will-change` only on elements that are actively animating.
