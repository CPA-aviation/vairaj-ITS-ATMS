# Phase 03 Report — Company Introduction & Scroll Storytelling

**Status:** complete. Waiting for approval before Phase 04.
**Scope delivered:** one homepage section, the Company Introduction, with its scroll sequence, original imagery and interactions. The hero and navigation are unchanged (verified byte-for-byte). No other sections or pages were built.

## 1. Files

### Created
| File | Purpose |
| --- | --- |
| `src/components/sections/intro/Intro.tsx` + `Intro.module.css` | The section: transition, pinned statement, copy, composition, rail |
| `src/components/sections/intro/IntroSchematic.tsx` | Fig. 04, a custom SVG architecture blueprint that draws on scroll |
| `src/components/sections/intro/IntroConnector.tsx` | Pixel-exact connector trace leading on to the next section |
| `src/components/ui/Figure.tsx` + `Figure.module.css` | **Reusable** editorial figure: responsive AVIF/WebP, clip reveal, drift, rotation, hover, cursor label |
| `src/lib/motion/reveals.ts` | **Reusable** animation utilities: `clipReveal`, `scrubDrift`, `maskRise`, `drawStrokes`, `clipShapes` |
| `public/images/intro/*` | 24 files: 3 original renders × 4 widths × AVIF + WebP (948 KB in total; a desktop visit loads about 75 KB) |
| `tools/renders/*` | Render source and instructions, so the imagery can be reproduced and adjusted (not part of the build) |
| `docs/phase-03/PHASE-03-REPORT.md` | This report |

### Modified
| File | Change |
| --- | --- |
| `src/pages/home/HomePage.tsx` | Renders `<Intro />` after `<Hero />` |
| `src/lib/motion/gsap.ts` | Registers GSAP **SplitText** (already in the gsap package, free since 3.13) |
| `src/components/ui/Cursor.tsx` | Bug fix: re-checks the element under a still pointer while the page scrolls, so labels no longer go stale. No visual change |
| `README.md` | Status and doc links |

**Dependencies added:** none.

## 2. Content

All copy is from the brief: the headline "Technology is not just what we build. It's what we make possible." and the supporting paragraph. The six-item "What we bring together" list summarises only the company's authorised business areas. The figures are labelled **"illustrative render"** so they are never read as the company's own facilities. No achievements, clients, statistics or certifications are stated.

## 3. Imagery: original 3D renders

Three procedural scenes rendered offline with three.js (ambient occlusion, depth of field, neutral tone mapping, fine grain), in brand colours only:

| Figure | Render | Communicates |
| --- | --- | --- |
| Fig. 01 | Data-centre aisle (mesh-door cabinets, LEDs, orange floor guide) | Infrastructure |
| Fig. 02 | Data terrain (6,144 noise-driven columns, orange highlighted band) | Data & computational structures |
| Fig. 03 | Layered node network with orange signals, shallow focus | AI & connected systems |
| Fig. 04 | Hand-built SVG blueprint of the four-layer stack | Digital architecture / software |

Fig. 04 uses the same four layers as the hero's 3D model, so the hero's idea carries into this section.

## 4. Animations completed

| # | Beat | Technique |
| --- | --- | --- |
| 1 | **Transition from the hero** | The hero dims to graphite (its existing exit, now active); a Bone sheet opens over Graphite from an inset frame to full bleed (scrubbed clip-path) |
| 2 | **Sentence one** | Word-by-word masked rise (expo.out, 0.07s stagger); "build." in Newsreader italic |
| 3 | **Pinned statement** (desktop) | Pinned for 95% of a viewport. Sentence two is **typed in character by character by scroll**, an **Ignition marker sweeps** behind "make" then "possible.", and sentence one **recedes in scale (0.86) and tone** while sentence two rises and scales slightly. Text on the marker stays Graphite (5.7:1) |
| 4 | **Supporting text** | GSAP SplitText line split, each line rising from its own mask (0.09s stagger); re-splits automatically on resize |
| 5 | **Disciplines list** | Hairlines draw left→right, then each label **slides in sideways** inside its mask |
| 6 | **Figure reveals** | Clip-path opening from a different edge per figure (bottom / left / centre) while the inner image settles from 1.25× |
| 7 | **Scroll motion** | Per-figure parallax at different depths (5–8%) with scroll-linked scale (1.12 → 1.0); Fig. 03 rotates from −4° to 0° |
| 8 | **Layered composition** | Fig. 03 overlaps Fig. 01; graphite panel (Fig. 04) opens from its centre |
| 9 | **Schematic** | Draws from infrastructure up to intelligence (scrubbed, per tier), then conduits, then Ignition junctions pop |
| 10 | **Connector → next section** | Circuit-style hairline draws by scroll, carrying an Ignition packet; "02 Capabilities" rises at its end |
| 11 | **Section indicator** | Sticky rail in the left margin: "01 · Introduction" with an Ignition progress line |

**Interactive details:** images lean toward the pointer and settle closer (1.05). Figure tags extend an Ignition bar and caption dots turn orange and rotate. The cursor shows "Fig. 01"–"Fig. 04" labels over the visuals, in Bone over dark imagery. List indices turn orange on hover.

Every heading type uses a different animation (word rise, scroll-typed characters, marker sweep, line masks, sideways slide, mask-rise captions). The same fade-up is never repeated.

## 5. Responsive behaviour

| | Desktop (≥1024) | Tablet (640–1023) | Mobile (<640) |
| --- | --- | --- | --- |
| Statement | Pinned scroll-typed sequence, controlled line breaks | Same beats on entry, no pin | Same beats on entry, no pin, natural wrapping |
| Copy | Asymmetric: paragraph cols 6–12, list cols 1–4 offset lower | Stacked, list max 30rem | Stacked |
| Composition | 12-col layered: aisle 1–5, terrain 7–12 offset down, network overlapping 4–6, schematic 9–12 | Aisle + overlapping network, terrain below offset, schematic | Terrain full width, aisle + network side by side (offset), schematic full width |
| Rail | Visible | Hidden | Hidden |
| Connector | Elbow trace right → left | Elbow trace | Single vertical trace |

## 6. Testing results

| Check | Result |
| --- | --- |
| Production build (`tsc -b && vite build`) | Pass, no errors |
| Runtime errors / warnings (production and dev Strict Mode, desktop and mobile, full scroll) | None |
| Scroll sequence (11 checkpoints) at 1440×900, 820×1180, 390×844 | All beats correct, no horizontal overflow |
| Scrolling back up through the pin | Reverses cleanly (scrubbed) |
| Reduced motion | No pin, nothing hidden, marker shown, images unclipped, no parallax |
| Image loading | Lazy; none requested at the top of the page; browser picks AVIF at the right width (desktop: 800 / 1024 / 480) |
| Layout shift | **Phase 03 adds 0.** The only shift on the page (0.008) is the Phase 02 hero headline when web fonts swap in |
| Cleanup | After 4 Home ↔ About round trips: 1 pin spacer, 1 canvas, identical page height, no errors |
| Phase 02 regression (nav, menu, cursor, magnetic, WebGL fallback, leaks) | All pass |
| Hero and navigation files | Unchanged (byte-identical) |
| Bundle | Main +5 KB, motion +3 KB gzip (SplitText) |

**Bugs found and fixed during testing:**
- A glyph peeked out of its mask before the reveal.
- The connector drew incorrectly on narrow screens. It now draws in pixel coordinates; the SVG `non-scaling-stroke` + `pathLength` combination was unreliable.
- The "next" label trigger was unreachable at the end of the page.
- The cursor label stayed stale after scrolling.
- The cursor disc was low-contrast over dark images.

## 7. Unresolved / notes

1. **Font-swap layout shift on the hero headline (0.008, from Phase 02).** Suggested fix for a later phase: preload the display font and add a size-adjusted fallback. I did not change it here because the hero is out of scope.
2. **"02 Capabilities"** marks the next section, which Phase 04 will build. The label is not a link yet.
3. **Real photography:** the renders are original and on brand. If the client has its own photography (facilities, teams), it can be added through the same `Figure` component.
4. The hero headline uses its own character-split markup from Phase 02. The new utilities in `reveals.ts` could absorb it later without visible change.
5. Real-device performance testing (phones, low-end GPUs) is still recommended. Tests here ran on a software renderer.
