# Phase 07 — Inner Pages & Complete Website Experience

Status: **complete — waiting for approval before Phase 08.**

Every navigation item now leads to a real page. The homepage sections were not redesigned; two small fixes touched earlier code (listed under *Modified*).

## 1. Pages created

| Route | Page | Hero composition | Signature interaction |
|---|---|---|---|
| `/about` | About | Three-line headline, each line from a different direction; image opens from a narrow slit | Pinned "Our Approach" (desktop): scroll drives a 4-stage ring; words of the commitment light up with scroll |
| `/capabilities` | Technology Capabilities (10) | Headline + a 10-bar "capability spectrum" (bars are jump links, idle breathing while visible) | Sticky index tracking the active chapter; one original animated schematic per discipline |
| `/solutions` | Business Solutions (8) | Bone hero with a process ribbon; stations sit exactly on the curve and jump to each solution | Sticky frame swaps imagery (clip wipe) as each solution reaches the centre |
| `/industries` | Industries (8) | Sector name scrambles through the eight sectors in a fixed one-line box (no reflow) | Capability × sector map (table) — select a sector to see potential applications |
| `/innovation` | Innovation (7 topics) | Full-bleed WebGL point field (≈18k points, scan band, rises toward the pointer); SVG fallback | Sticky explorer canvas whose particles *morph* into a new formation for each topic |
| `/contact` | Contact | Large headline with a drawn rule | Graphite page, bone form panel — the existing form |

Content for each page lives in config (`src/config/pages/*.ts`) — none of it is hard-coded in layouts.

**Honesty safeguards (on the pages themselves):**
- About: no history, founding year, leadership, headcount, clients, certifications or achievements — principles and approach only.
- Capabilities: technologies listed as general categories, with a note that they do not indicate partnerships or certifications.
- Solutions: "Scope and availability are discussed and confirmed for each enquiry."
- Industries: "Potential application sectors — not client references, partnerships or case studies" (hero and footnote). The map is labelled *indicative*. No logos, case studies or metrics.
- Innovation: "Areas of interest and exploration — not completed research, patents or published work."
- Contact: no email, phone or address — none are verified in `config/site.ts`.

## 2. Routes added or modified

| Route | Before | Now |
|---|---|---|
| `/about`, `/capabilities`, `/contact` | Redirects to homepage sections (Phase 06) | Real pages |
| `/solutions` | — | New page (added to the nav as **Solutions**) |
| `/industries`, `/innovation` | 404 | Real pages |
| `*` | 404 | 404 (unchanged) |

- Pages are lazy route modules: React Router keeps the current page on screen until the next chunk loads — no blank flash.
- `/contact?capability=<slug>` preselects the service (all "Discuss" links on home and inner pages use it).
- `/page#section` deep links land below the header (incl. pinned content).

## 3. Navigation, transitions, metadata

- **Transition** (`PageTransition`): the new page renders immediately under a graphite curtain that lifts in ~0.75s with the page name and an Ignition edge. It never delays navigation, does not block clicks, sits below the header, and is off with reduced motion.
- **Scroll**: new pages start at the top (Lenis and window); Back/Forward restore the previous position.
- **Focus**: after navigation, focus moves to `<main>` for keyboard and screen-reader users.
- **Active states**: existing NavLink indicator (desktop) and numbered mobile menu (7 items, fits 375×667).
- **Metadata** (`usePage`): per-page `<title>`, meta description, `og:title`, `og:description`, `og:type`. Default title/description added to `index.html`.
- **Footer**: navigation now lists every page; Technology & Business links go to `/capabilities#…` and `/solutions#…` sections.

## 4. Components reused

`Container`, `Button` (incl. magnetic), `Cursor` labels, `ContactForm` (unchanged), `SiteHeader`/`MobileMenu` (only one CSS rule added), `SiteFooter`, `scrollToId`/`useHashScroll`, `useLenis`, GSAP setup (`@/lib/motion/gsap`, SplitText, ScrambleText), `clipShapes`, `detectQualityTier` (WebGL detection), design tokens and type classes, and all ten original renders.

New shared pieces (used across pages): `Picture` (now also used by Verticals — the local copy was removed), `images` registry, `usePage`, `usePageReveals` (declarative `data-reveal` reveals), `NextStep` closing band, `inView` helpers (moved from Verticals so both use one copy).

## 5. Backend integrations reused

There is still **one** form system: the Contact page renders the same `ContactForm` and `submitEnquiry` handler as the homepage. With `VITE_ENQUIRY_ENDPOINT` unset it says plainly that nothing was sent; success is shown only after a 2xx response. No second form, no fake success.

## 6. Incomplete functionality / open items

1. **No enquiry backend** — set `VITE_ENQUIRY_ENDPOINT` to enable sending.
2. **No verified contact details** — none shown anywhere.
3. **Company name "Vairaj ITS" is unconfirmed** (`site.ts`); it appears in titles, About copy and the footer.
4. **Privacy / Terms pages** do not exist, so they are not linked. A live form normally needs a privacy notice.
5. `index.html` still has `robots: noindex` (pre-launch). Remove at launch; add canonical URLs and social images once a domain exists.
6. Imagery reuses the ten existing renders across pages (no new renders this phase).

## Modified files (outside the new pages)

- `src/app/routes.tsx` — real lazy routes; Phase 06 redirects removed.
- `src/config/navigation.ts` — **Solutions** added.
- `src/components/layout/SiteLayout.tsx` — `PageTransition`.
- `src/components/layout/SiteFooter/SiteFooter.tsx` — links to the new pages.
- `src/components/layout/SiteHeader/SiteHeader.module.css` — solid header bar on pages with a bone hero (otherwise bone links would sit on bone).
- `src/styles/tokens.css` — **fix:** `[data-surface="graphite"]` now re-declares the dark text/line roles, so a graphite panel nested in a bone section reads correctly. Homepage panels were checked visually.
- `src/components/sections/hero/Hero.tsx` — **fix:** the intro no longer runs if the visitor leaves Home before it starts (now possible with in-app navigation; caused dev-only GSAP warnings).
- `src/components/sections/verticals/*` — use the shared `Picture` and `inView` helpers (no visual change).
- `src/pages/home/HomePage.tsx` — uses `usePage` for metadata.
- `index.html` — default title and description.

## Verification

- All 7 routes load by direct URL and in-app; unknown paths show the 404 page.
- **187 internal links** across all pages checked: every path exists and every `#anchor` exists. Footer links land 80px below the top (under the header).
- No broken images, no page errors, no new console warnings (production and dev/StrictMode, including in-app round trips).
- No horizontal overflow at 1440×900, 820×1180 and 390×844; header fits six links at 1024px.
- Mobile menu: 7 items, navigation closes the menu and focuses the page.
- Layout shift while wheel-scrolling each page: ≤ 0.0015.
- Reduced motion: no pins, no hidden text, no curtain; canvases draw a static frame.
- Loops pause off screen: explorer canvas, schematic signals, spectrum bars, WebGL field (`frameloop="never"`); idle frame rate at page bottom equals the homepage baseline.
- Contact page: validation, focus on first error, not-connected state, copy-to-clipboard, duplicate-submit guard, `?capability=` preselect.
- Homepage regressions (Phase 02–06 scripts): header, menu, cursor, hero fallbacks, intro, capabilities, verticals — all pass; homepage CLS unchanged (0.0081); no canvas or ScrollTrigger leaks after round trips.
- No new dependencies.
