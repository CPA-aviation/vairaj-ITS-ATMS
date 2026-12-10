# Phase 04 Report — Services & Technology Capabilities

**Status:** complete. Waiting for approval before Phase 05.
**Scope delivered:** one homepage section (`#capabilities`): intro, sticky capability index, eight category compositions and a closing transition. Hero, navigation and introduction are unchanged.

## 1. Files

### Created
| File | Purpose |
| --- | --- |
| `src/config/capabilities.ts` | The eight categories: titles, six services each and descriptions **verbatim from the brief**; anchors and contact links |
| `src/components/sections/capabilities/Capabilities.tsx` + `.module.css` | Section shell, intro ("Technology Without Boundaries."), active-category tracking |
| `src/components/sections/capabilities/Categories.tsx` + `.module.css` | The eight compositions (one component each) and the closing styles |
| `src/components/sections/capabilities/parts.tsx` | Shared: `NumberRoll` + `rollNumbers`, `CapabilityHead`, `ServiceList`, `MaskedWords`, `CapabilityIndex`, active store, smooth jump helper |
| `src/components/sections/capabilities/graphics.tsx` | Custom artwork: AI data field (Canvas 2D), security layers (SVG), enterprise workflow (SVG), consulting timeline (HTML/CSS) |
| `src/components/sections/capabilities/Closing.tsx` | Closing headline, connected-disciplines diagram, CTA, hand-off line |
| `public/images/capabilities/*` | 32 files: 4 new original renders × 4 widths × AVIF + WebP |
| `docs/phase-04/PHASE-04-REPORT.md` | This report |

### Modified
| File | Change |
| --- | --- |
| `src/pages/home/HomePage.tsx` | Adds `<Capabilities />` after `<Intro />` |
| `src/lib/motion/gsap.ts` | Registers GSAP **ScrambleText** (included in the gsap package; no new dependency) |
| `tools/renders/scenes.js`, `tools/renders/README.md` | Four new render scenes + documentation |
| `README.md` | Status and links |

**Dependencies added:** none.

## 2. The eight compositions

Each category has its own layout, number style, visual, motion personality and hover behaviour. No two share the same composition.

| # | Category | Surface | Composition | Visual | Number style | Motion personality | Hover |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | Software Engineering | Graphite | Large horizontal feature panel: giant number left, title right, 21:9 panel, 3-column services | Render: stacked "interface layers" of code lines with real indentation, orange cursor | Oversized expanded | **Compile**: words assemble upward, description wipes in, services resolve line by line | Image leans toward the pointer; cursor "Code" |
| 02 | AI & Automation | Graphite (raised) | Split screen; sticky live visual | **Live procedural data field** (Canvas 2D): wave-driven cells, orange activation waves | Monospace | **Decode**: title and services resolve from binary noise (ScrambleText, width-locked) | Pointer sends orange activation waves; cursor "Move" |
| 03 | Cloud & Infrastructure | Bone | Full-bleed 21:9 visual, layered text panel overlapping it, horizontal service track | Render: storage arrays (drive caddies, LEDs) | Outlined | **Racking**: panel slides in sideways, title words enter from the right, service track runs with scroll | Image lean; cursor "Storage" |
| 04 | Cybersecurity & Networking | Graphite | Diagram left, text right | SVG: nested perimeter / network / systems / data layers, scan line, packet crossing the gates to a protected core | Condensed | **Lock-in**: perimeters converge from outside, title tightens from wide (transform only) | Layers separate and the perimeter ignites; cursor "Layers" |
| 05 | Enterprise & Digital Solutions | Bone | Asymmetric: text and list left, graphite diagram panel right, offset down | SVG workflow: six business systems routed into an ERP core, packets flowing | Serif italic | **Sequence**: words arrive left to right in order; modules open one after another, then routes draw | Hover a system to trace its route; cursor "Trace" |
| 06 | Hardware & Technology Systems | Graphite | Product-shot split with spec-sheet rows | Render: rack switches (48 RJ45, SFP) with patch cables, servers | Mono in a framed box | **Product reveal**: shot turns into place from 5°, words drop from above, rows enter from the right | Image lean; cursor "Inspect" |
| 07 | IT Consulting & Business Services | Bone | Head split across the grid; full-width timeline | HTML timeline: plan → implement → manage, bars over a 12-step scale, orange milestones; the six services grouped by phase | Outlined | **Drafting**: words drawn in from the left edge, bars laid out by scroll | Row bar turns orange |
| 08 | Talent, Education & Research | Graphite + Bone card | Layered: bone card overlapping a large lab render, drifting with scroll | Render: computer lab with screens of code and charts | Serif italic | **Study**: words rise with a slight tilt, card rises over the image | Hovering a service pans the view across the lab; cursor "Learn" |

**Shared across all eight:** the number rolls like an odometer into place (from 9 − n to n). Each category has a mono "Capability 0n / 08" label, an anchor (`#capability-…`) and a **"Discuss …" link to `/contact?capability=<slug>`**, so the future contact page can preselect the topic.

## 3. Section-level motion and interaction

| Element | Behaviour |
| --- | --- |
| Intro background | A graphite floor rises through the bone intro as you scroll; the headline inverts with it (bone → graphite transition from the introduction section) |
| Headline | Lines rise from masks, then **drift apart horizontally**; "Boundaries." travels across the right edge of the grid, and the boundary marker turns orange as it crosses |
| Supporting text | Lights up word by word with scroll progress |
| Sticky index | 01–08 bar under the header (numbers only on mobile). Click jumps smoothly to a category and updates the URL hash; an orange indicator glides to the active category |
| Closing | "Built Across Disciplines. Connected By Technology." The eight disciplines appear as one connected network: edges draw by scroll and an orange pulse travels 01 → 08. Each node is a button that jumps to its category, and hover highlights its connections. Magnetic **"Start a Conversation"** CTA (→ `/contact`). A hairline draws on toward the next section |

**Every interactive element has a real action:** 8 index jumps, 8 closing-node jumps, 8 contact links and 1 CTA. Hover-only details (images, diagrams, timeline rows) are not focusable, so there are no dead controls.

## 4. Responsive behaviour

| | Desktop / laptop (≥1024) | Tablet (640–1023) | Mobile (<640) |
| --- | --- | --- | --- |
| Index bar | Numbers + names | Numbers | Numbers |
| Layouts | Full 12-column compositions above; AI visual sticky; cloud panel overlaps image; talent card overlaps lab | Stacked, 2-column service lists, reduced overlaps | Stacked single column; AI field square; cloud image 4:3; diagrams full width with larger labels |
| Cloud services | Horizontal scroll-linked track (the real list stays available to assistive tech) | Static list | Static list |
| Closing diagram | Network with positioned nodes | Network | Two-column list of the same jump buttons |
| Pinned sections | None (by design) | None | None |

## 5. Testing results

| Check | Result |
| --- | --- |
| Production build | Pass, no errors |
| Runtime (production and dev Strict Mode, desktop and mobile, full scroll) | No errors or warnings |
| All eight categories | Present, numbers roll to 01–08, six services each, titles and descriptions as briefed |
| Links | 8 anchors, 8 contact links with capability slugs, 1 CTA. Index and closing-node jumps land on the right section and update the hash; deep links (`/#capability-…`) work |
| Scroll sequences | Captured at 1440×900, 820×1180, 390×844; no horizontal overflow |
| Hover / cursor | AI waves + "Move", security layers separate, workflow route trace, talent image pan, consulting bar highlight, closing network highlight, figure leans |
| Reduced motion | Nothing hidden, numbers correct, no pins, AI field renders a static frame |
| Layout shift | **Phase 04 adds 0.** Two early versions shifted layout (binary decode changed word widths; letter-spacing tightening re-wrapped the title); both were fixed (width/height lock, transform-only tightening). The page's only remaining shift is the known Phase 02 hero font swap (0.008) |
| AI canvas cost | 0 draws when off screen (verified before and after the section), runs only while visible, DPR ≤ 2 |
| Cleanup | After 4 Home ↔ About round trips: 2 canvases (hero WebGL + AI 2D, as expected), 1 pin spacer, identical page height |
| Phase 02 / 03 regressions | All pass (nav, menu, cursor, magnetic, WebGL fallback, intro sequence, lazy images) |
| Bundle | Main 125 KB gzip (+11 KB), motion 57 KB (+4 KB, ScrambleText). Images: about 74 KB per desktop visit, 33 KB on mobile (AVIF) |

## 6. Unresolved / notes

1. **Contact links** (`/contact`, `/contact?capability=…`) lead to the 404 page until the Contact page is built. They are wired so the future page can read the capability.
2. **Section length:** on desktop the capabilities section is about 13 viewports, which is inherent to eight full compositions. Category padding was already tightened. If shorter is preferred, categories 07–08 could share one composition.
3. **The workflow diagram's system names** (Commerce, Customers, Analytics, Finance, Inventory, Operations around an ERP core) are generic illustrations of "connected business systems", not claims about delivered projects.
4. The consulting timeline groups the six briefed services into plan / implement / manage (the verbs from that category's description). This is an illustrative engagement model and can be changed if the client works differently.
5. Known from earlier phases: the hero font-swap shift, `noindex` until launch, and real-device performance testing still recommended.
