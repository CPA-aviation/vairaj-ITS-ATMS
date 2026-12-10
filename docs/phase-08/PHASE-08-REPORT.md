# Phase 08: Final Polish, Motion, Performance, Accessibility and SEO

**Status:** complete, waiting for approval.

**Scope kept:**
- No redesign, no new pages, services or sections.
- No content changes, apart from one place: the Solutions heading now breaks into three lines instead of four or five. The wording is the same.
- Palette unchanged.

Every result below comes from the production build (`vite preview`) in headless Chromium. WebGL in that environment runs on SwiftShader, a software renderer (see Limitations).

---

## 1. Visual improvements

- **Solutions hero:**
  - The heading broke into four or five ragged lines on laptop and large screens. It now spans the full grid in three lines, with its size capped (`min(display-xl, 6.5rem)`), and the supporting text sits below it.
  - The sticky image frame requested images that were too small (640 px files for a frame about 1,100 px wide). Its `sizes` now accounts for the cover crop.
- **About hero:**
  - The headline overflowed its column by 6 px at 360 px. It now scales with the viewport (`min(xxl, 14vw)`) inside a `minmax(0,1fr)` column.
  - The hero image's `sizes` now matches its real width.
- **Home hero (320 px):** the lead text and buttons overflowed by 2 px. The footer grid is now constrained (one CSS rule).
- **Favicon added:** an SVG stack mark in the brand colours. It also fixes the only console error the site had (a 404 for `/favicon.ico`).
- **Image hover:** About uses a slow, slight push-in on its images, for fine pointers only.
- **Schematics:** on the Capabilities page, hovering a schematic brightens its signal paths.

## 2. Animations improved

- **Industries:** the sector name now scrambles in 0.6 s instead of 0.9 s, using lower-case characters, so the name is readable sooner.
- **Inner-page heroes:** the supporting text arrives about 0.2–0.25 s earlier on all six pages, so it no longer waits on the headline.
- **About, "Commitment to Progress":** the scroll reveal now animates colour (tertiary to primary) instead of opacity. The unlit state still meets contrast (6.0:1), so the statement is readable at every scroll position.
- **Cursor:**
  - Text fields: the custom cursor steps aside and the native I-beam shows; before, the ring and I-beam overlapped.
  - Disabled controls give no "clickable" feedback.
  - `<select>` now counts as interactive.
  - Unchanged: the cursor only mounts for fine pointers with motion allowed, so touch devices keep the native behaviour.
- **Already in place and kept:**
  - Masked line and word reveals, clip-path image reveals, parallax.
  - Pinned sequences using a transform pin under Lenis.
  - The page-transition curtain.

## 3. Performance optimisations

- **Hero 3D on phones:** low-tier devices (phones) no longer hold the headline for three.js.
  - The intro starts as soon as fonts are ready.
  - The 3D chunk (≈240 kB gzip) is fetched only after the intro starts and the main thread is idle, then fades in.
  - Measured at 390 px: the 3D request starts at 0.72 s, after the intro.
- **Innovation WebGL field:**
  - Point density and pixel ratio now follow the device quality tier:

    | Tier | Points | Pixel ratio cap |
    |---|---|---|
    | high | 18,000 | 1.75 |
    | medium | 10,900 | 1.5 |
    | low | 5,600 | 1.25 |

  - Geometry and material are disposed on unmount.
  - Pointer handling no longer allocates a new vector every frame.
- **Fonts:**
  - The display and text Latin font files are preloaded (build plugin), so the hero headline doesn't wait on a late font request.
  - The unused Instrument Sans italic face was removed.
- **Build:**
  - The Vite config warning was fixed.
  - The only chunk over 500 kB is the lazy three.js/R3F chunk; it is now documented and its warning limit raised, rather than left as noise.
- **Audit outcomes (no change needed):**
  - Memory is stable: heap 15→16 MB, DOM 2,078 nodes, 3 canvases and 2 pin-spacers on Home after 4 round trips through all pages.
  - When idle, the animation-frame rate is the same as the Home baseline; every canvas loop pauses off screen.
  - The hero 3D scene already uses instancing and disposes its resources.
  - Three hooks in `src/hooks` are unused, but they are documented Phase 01 design-system utilities and tree-shaken, so none of their code ships.

**Bundle (gzip):**

| Bundle | Size |
|---|---|
| main | 139.8 kB |
| motion | 57.0 kB |
| CSS | 29.5 kB |
| 3D (lazy) | 242.3 kB |
| each inner page | 1.6–5.9 kB |

## 4. Responsive issues fixed

- **Overflow:**
  - Checked every page at 1920, 1440, 1280, 1024, 820, 390, 360 and 320 px.
  - It found three issues: About at 360 px, Home at 320 px, and the Solutions heading breaks at 1280 and 1920 px. All three are fixed.
  - After the fixes: no horizontal overflow and no clipped text at any of the eight widths.
- **Mobile menu:** all 7 items fit at 390×844. At 375×667 the menu scrolls slightly, as designed.

## 5. Accessibility and SEO

- **Screen readers:** SplitText reveals now use `aria: 'none'`. Before, they put an `aria-label` on `<p>` elements (prohibited) and hid the real text with `aria-hidden`, so some screen readers read nothing. Affected: Intro, Capabilities, Verticals, Contact and every inner page.
- **Contrast:**
  - About's inactive approach stages now use bone-subtle (5.2:1, was about 3:1).
  - About's principle numerals were raised to large-text contrast.
- **Link names:** the compact jump links (capability spectrum, solutions ribbon) now have full names; on phones they showed numbers only.
- **SEO configuration:**
  - New variables: `VITE_SITE_URL` and `VITE_ALLOW_INDEXING`.
  - The build now generates `robots.txt`, plus `sitemap.xml` when a site URL is set.
  - The robots meta tag switches from `noindex, nofollow` (default) to `index, follow` only when both variables are set.
  - At runtime, `usePage` adds `canonical`, `og:url`, `og:site_name` and `twitter:card`.
- **Structured data:** none added. The company name is unconfirmed, so no claims are made.

## 6. Functional tests performed

All on the production build.

| Test | Result |
|---|---|
| axe-core (WCAG 2 A/AA + best practice), 8 routes incl. 404 | **0 violations** on every route |
| Lighthouse accessibility / best practices (mobile), 7 pages | **100 / 100** on every page |
| Lighthouse SEO, pre-launch build | 63–66 (only `is-crawlable` fails — `noindex` is intentional) |
| Lighthouse SEO, launch build (`VITE_SITE_URL` + `VITE_ALLOW_INDEXING`) | **100** |
| Keyboard: Tab through each page to the footer | 28–78 stops per page; every stop has a visible focus ring and none is hidden under the header |
| Navigation: header links to every page, Contact CTA | Correct page, title and active state; scroll at 0; focus moves to `<main>` |
| Page transitions | Curtain visible at 120 ms, gone after the transition; none with reduced motion |
| Back / Forward | Previous scroll position restored |
| Deep links (`/page#section`) | Land 80 px from the top (below the header); pinned About section at 0 |
| Internal links (all 7 pages) | 187 checked, 0 broken; unknown path shows the 404 page |
| Reload / direct URL, all 7 routes | Every route loads, one `h1` each |
| Back to top, all 7 routes | Scroll returns to 0 |
| Contact form, no endpoint | Validation errors, focus moves to the first invalid field, not-connected message, copy to clipboard, duplicate-submit guard |
| Contact form, mocked endpoint returning 200 | Exactly 1 POST with an Idempotency-Key; success message shown |
| Contact form, mocked endpoint returning 503 | Error message shown; a retry reuses the same key |
| `?capability=` preselect (from Home and Capabilities "Discuss" links) | Correct service preselected |
| Mobile menu at 390, 375 and 820 px | Opens, navigates, closes |
| Earlier-phase regression suites (02, 03, 04, 06) | All pass; Home CLS during scripted scroll 0.0 |
| Wheel-scroll CLS on inner pages | ≤ 0.0001 |
| Reduced motion | No pins, no hidden text, no curtain |
| Dev mode (StrictMode) round trips | No console warnings or errors |

**Lighthouse performance (mobile profile, 4× CPU throttle, software WebGL):**

| Page | Score | LCP | TBT |
|---|---|---|---|
| Contact | 87 | 3.4 s | 140 ms |
| About | 70 | 4.0 s | 550 ms |
| Solutions | 70 | 4.0 s | 540 ms |
| Industries | 70 | 3.7 s | 640 ms |
| Capabilities | 59 | 4.1 s | 1.2 s |
| Innovation | 55 | 5.3 s | 960 ms |
| Home | 34 | 6.9 s | 26 s |
| Home with WebGL disabled | 45 | 5.1 s | 1.9 s |

CLS was 0 on every page.

## 7. Remaining issues and limitations

1. **Performance numbers in this environment are pessimistic for 3D pages.** WebGL runs on SwiftShader (CPU), which accounts for most of Home's TBT (26 s with WebGL, 1.9 s without). Re-measure on real phones and GPUs before drawing conclusions.
2. **Home LCP is held back by the approved Phase 02 intro choreography.** The lead paragraph is revealed in sequence after the headline. Further gains would mean shortening that sequence or lazy-loading below-the-fold Home sections; both change approved behaviour, so I left them for your decision.
3. **Hosting:** the host must rewrite unknown paths to `index.html`, or direct links and refreshes on inner pages will 404. This is documented in the README.
4. **Still open from earlier phases:**
   - No enquiry backend (`VITE_ENQUIRY_ENDPOINT`).
   - No verified contact details.
   - The company name "Vairaj ITS" is unconfirmed.
   - No Privacy or Terms pages.
   - No social share image.
5. **Intermittent test result:** one test run measured a deep link to `/industries#healthcare` at −637 px instead of 80 px. Repeated runs, both in a fresh tab and in the same tab, landed at 80 px every time, and I could not reproduce it.
6. **Imagery:** the ten original renders were checked for resolution, crop and responsive sizing. None needed replacing.

## Files

**New:**
- `public/favicon.svg`
- `docs/phase-08/PHASE-08-REPORT.md`

**Changed, config and docs:**
- `vite.config.ts`
- `index.html`
- `.env.example`
- `README.md`
- `src/vite-env.d.ts`
- `src/styles/fonts.css`

**Changed, shared code:**
- `src/lib/meta/usePage.ts`
- `src/lib/motion/pageReveals.ts`
- `src/components/ui/Cursor.tsx` and `Cursor.module.css`

**Changed, homepage sections (accessibility and layout fixes only):**
- `src/components/sections/hero/Hero.tsx` and `Hero.module.css`
- `src/components/sections/intro/Intro.tsx`
- `src/components/sections/capabilities/Capabilities.tsx`
- `src/components/sections/verticals/Verticals.tsx`
- `src/components/sections/contact/Contact.tsx`

**Changed, inner pages:**
- About: `AboutPage.tsx`, `About.module.css`
- Capabilities: `CapabilitiesPage.tsx`, `CapabilitiesPage.module.css`
- Solutions: `SolutionsPage.tsx`, `SolutionsPage.module.css`
- Industries: `IndustriesPage.tsx`
- Innovation: `InnovationPage.tsx`, `InnovationField.tsx`
- Contact: `ContactPage.tsx`
