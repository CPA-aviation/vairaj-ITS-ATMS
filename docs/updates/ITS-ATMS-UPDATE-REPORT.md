# ITS & ATMS update: report

> **Applied to the GitHub version (`CPA-aviation/vairaj-ITS-ATMS`, on top of commit 13cba52).** Where this version already differed from the earlier local copy:
> - **Company name** is already `VAIRAJ ENGG. ITS & ATMS` with `identityConfirmed: true`, so Organization and WebSite data publish once a site URL is known. LocalBusiness also needs the address in `company.ts`.
> - **Home label** already reads just "Capability" (no "0n / 08"), so there is no count there to drift.
> - **Logo** is already the vector `VREC_Logo01.svg`, so it was kept. `company.LOGO_SRC` (e.g. `'/logo.svg'`) replaces it when set, at the same size and position.
> - **Scroll animations** in this version replay on every entry (`replayTrigger` / `atEnter`). The new ITS section uses the same helpers.
> - **Cross-page `#section` crash** (described below for the local copy) did not occur in this version. `ScrollReset` was still added for the "top unless #hash" rule.
> - **Shadow warning fixed:** "PCFSoftShadowMap has been removed" is gone. The hero canvas and Pip now request `PCFShadowMap`, which three.js was already substituting, so rendering is identical.
> - **Page titles:** Home "VAIRAJ ENGG. ITS & ATMS | Intelligent Transport Systems & IT", Capabilities "Traffic Management, Software & AI | VAIRAJ ENGG. ITS & ATMS", Industries "Technology for Transport, Finance & More | …".

Scope: the brief "Add the ITS & ATMS capability; fix counts; trust & contact info; launch SEO; bug fixes". Animations, timings, easing, colours, fonts and layouts were left as they were, except where noted under "Skipped or changed because of animation" below.

## 1. Files changed

**New**
- `src/config/company.ts`: every company fact, all empty placeholders.
- `src/config/counts.ts`: the counts shown on the site, derived from the content lists.
- `src/components/layout/ScrollReset.tsx`: scroll-to-top on route change.
- `vercel.json`: clean URLs and real 404s on Vercel.
- `docs/updates/ITS-ATMS-UPDATE-REPORT.md`: this report.

**Content and config**
- `src/config/capabilities.ts`: ITS & ATMS added as 01; Talent removed; areas renumbered.
- `src/config/pages/techCapabilities.ts`: ITS & ATMS added as discipline 01; disciplines renumbered.
- `src/config/pages/industries.ts`: sector 01 is now "Highways, Transport & Smart Cities".
- `src/config/seo.ts`: Home, Capabilities and Industries meta; Organization and LocalBusiness from the company config.
- `src/config/site.ts`: contact fields moved to the company config.

**Pages and sections**
- `src/components/sections/capabilities/Categories.tsx` and `Categories.module.css`: new ITS section; Talent section removed.
- `src/components/sections/capabilities/parts.tsx`: "Capability 0n / 08" label now uses the derived count.
- `src/components/sections/capabilities/Capabilities.tsx` and `Closing.tsx`: comments only.
- `src/pages/capabilities/CapabilitiesPage.tsx` and `CapabilitiesPage.module.css`: derived count in the hero; 11 bars.
- `src/pages/capabilities/Schematic.tsx`: new ITS drawing.
- `src/pages/about/AboutPage.tsx` and `About.module.css`: derived counts; Company and Leadership blocks.
- `src/pages/contact/ContactPage.tsx` and `ContactPage.module.css`: contact details in the sidebar.
- `src/components/sections/contact/ContactForm.tsx`: honeypot attributes.
- `src/components/sections/contact/Contact.tsx`, `src/components/sections/verticals/Verticals.tsx`, `src/lib/motion/pageReveals.ts`: reveals use opacity instead of autoAlpha (see section 4).
- `src/components/sections/hero/Hero.tsx`: new subheading text.
- `src/components/layout/SiteFooter/SiteFooter.tsx` and `SiteFooter.module.css`: ITS & ATMS link, new description, contact details.
- `src/components/layout/SiteHeader/Wordmark.tsx` and `SiteHeader.module.css`: logo file support.
- `src/components/layout/SiteLayout.tsx` and `PageTransition.tsx`: scroll reset moved to its own component.
- `src/app/routes.tsx`: neutral title while a page loads.

**Build and docs**
- `vite.config.ts`: Vercel production-domain fallback.
- `.env.example`, `README.md`, `docs/deployment.md`.

## 2. What was done, by section

### 1. ITS & ATMS capability

**a. Home page**
- "Intelligent Transport & Traffic Systems (ITS & ATMS)" is capability 01 in "Technology Without Boundaries" and in the sticky index ("01 ITS & ATMS"). The other areas are renumbered.
- It has the description and all 15 services from the brief.
- It uses the existing Enterprise composition and its existing "sequence" motion, unchanged: the same CapabilityHead, NumberRoll, MaskedWords and ServiceList.
- The figure is the shared Capabilities-page schematic, so it gets the same line-draw and signal-flow animation.
- The 15 services run full width in 3 columns on desktop and 2 on tablets, so the list does not leave a tall gap beside the figure.

**b. Capabilities page**
- "Intelligent Transport & Traffic Systems" is discipline 01, with the three columns from the brief.
- It has a new schematic drawn in the same style as the others (camera / ANPR → fibre network → command centre → message sign), animated by the existing Schematic component.
- The hero now reads "11 disciplines.", derived from the data. A numeral is used because "Eleven" pushed the headline onto an extra line.
- The spectrum has 11 bars.

**c. Industries page**
- Sector 01 is now "Highways, Transport & Smart Cities", with the five potential applications from the brief.
- An "ITS & ATMS" column was added to the capability × sector matrix.
- The "not client references" disclaimer is unchanged.

**d. Contact form**
- "Intelligent Transport & Traffic Systems (ITS & ATMS)" is the first "Service Required" option.
- `/contact?capability=its-atms` pre-selects it (tested).

**e. Hero**
- The subheading text was replaced as given. The component and its animation are unchanged.

**f. Footer**
- "ITS & ATMS" is first in the Technology list and links to `/capabilities#its-atms` (tested).
- The description now starts "Intelligent transport & traffic systems, software, AI, cloud…".

**g. Meta**
- Home: "Vairaj ITS | ITS, ATMS, Software, AI & IT Services", with a description naming Intelligent Transport Systems and Advanced Traffic Management Systems.
- Capabilities: "ITS, ATMS, Software, AI & Cloud Capabilities | Vairaj ITS", with a description naming Intelligent Transport Systems and traffic management.
- The Industries description no longer mentions aviation.

### 2. Counts

- All counts come from `src/config/counts.ts`, which derives them from the lists themselves:
  - Home "Capability 0n / 08" (the 8 home areas)
  - Capabilities "11 disciplines."
  - About "11 disciplines" and "8 capabilities"
- "Talent, Education & Research" was removed from the technology capabilities. It remains under the Business verticals and Business Solutions.
- Home therefore still has 8 areas: ITS replaced Talent. The closing "connected disciplines" diagram keeps its exact geometry.
- The Home areas group the disciplines: for example, Cloud & Infrastructure on Home covers Cloud, IT Infrastructure and Databases on the Capabilities page. So Home shows 8 and Capabilities shows 11 by design, and both numbers come from data.

### 3. Trust and contact info

- `src/config/company.ts` holds the fields listed in section 4 below, all empty.
- **Contact page:** a "Contact details" block in the left sidebar (email, phone, WhatsApp, address), using the same label style and rhythm as "Helpful to include".
- **Footer:** address, email, phone and a LinkedIn link under "Send an enquiry".
- **About:** a "06 Company" section with a Company details list (legal name, GSTIN, CIN/Udyam, founded, location) and Leadership cards in the existing principle-card style. Its chapter link appears in the About index only when the section exists.
- **Empty fields:** every field is hidden while empty, and a block with nothing in it is not rendered. With today's empty config the site looks exactly as before.
- **Testing:** all of this was checked with sample values in a throwaway copy (desktop and phone). Those sample values are not in the delivered files.
- **Nothing invented:** no clients, logos, testimonials, certifications, partnerships or statistics were added.

### 4. Launch SEO

**Robots and sitemap**
- `robots.txt` already depended on `VITE_ALLOW_INDEXING`.
- `sitemap.xml` returned 404 because `VITE_SITE_URL` was not set on Vercel. When it is unset, the build now falls back to Vercel's production domain (`VERCEL_PROJECT_PRODUCTION_URL`), so the sitemap (7 routes) and canonicals are generated there too.
- Indexing still needs `VITE_ALLOW_INDEXING=true`.

**Page tags**
- Canonical, Open Graph, Twitter and og:image tags per page were already in place from Phase 09, both in the static HTML and at runtime.

**Structured data**
- Organization now carries legalName, email, telephone, foundingDate, taxID (GSTIN), sameAs (LinkedIn) and address, each only when filled.
- LocalBusiness is added once the identity is confirmed and a real street, city and country are filled.
- Both validated with 0 failures on a sample-filled build.

**Text in the DOM before scrolling**
- The headings and service lists were always in the DOM. GSAP's `autoAlpha` set `visibility: hidden` before the reveal, which takes text out of the accessibility tree and `innerText`. That is why the Security heading and the Hardware and Talent lists looked empty until scrolled.
- Scroll reveals of text now animate `opacity` with the same values, durations and easing, so the visual is identical. Contact-form fields keep `autoAlpha` so they cannot take keyboard focus while invisible.
- Checked: on a fresh load, before scrolling, the Security title and every service list have readable text.

### 5. Bug fixes

**Console errors and a crash (found and fixed)**
- Following a link with a `#section` to another page (e.g. the footer's `/capabilities#cybersecurity` from About) **crashed the whole app** ("Unexpected Application Error", GSAP "Cannot read properties of undefined (reading 'end')", then "Invalid scope" warnings).
- This crash also exists in the Phase 09 build: 4 out of 4 attempts on every case tested.
- **Root cause:** the new page created its ScrollTriggers while the window was still at the old page's scroll position. Every `once` trigger fired and removed itself inside GSAP's refresh loop.
- **Fix:** `ScrollReset` resets scroll before the new page's effects run; the anchor jump follows afterwards.
- **After the fix:** 146 internal links clicked from all 7 pages. No crash, and every link landed on its anchor or at the top. (Two links sit inside the pinned verticals panels; the automated click could not reach them, and a scroll-then-click check confirmed both are reachable.)

**Remaining console warnings, not fixed**
- "THREE.Clock: This module has been deprecated" comes from inside @react-three/fiber with the installed three.js. Fixing it means changing the 3D/animation library versions, which the brief rules out.
- "GPU stall due to ReadPixels" is a driver message from the software-GL test browser, not from site code.

**/solutions showing "Page not found"**
- **Cause:** without clean URLs, Vercel answered `/solutions` with `404.html` (HTTP 404, title "Page not found") until the app loaded. That also told search engines the inner pages do not exist.
- **Fix:** `vercel.json` (`cleanUrls`) serves `solutions.html` with status 200.
- **Fallback:** while a page chunk loads on a first visit, the loading state now sets that page's own title. It never shows the 404 title.

**Scroll on route change**
- Pages open at the top. With a `#hash`, the page scrolls to that anchor. Back and Forward keep their position.

**Honeypot**
- The wrapper already had `aria-hidden` and the input had `tabindex="-1"` and `autocomplete="off"`.
- Added `inert` on the wrapper and `aria-hidden` on the input. The spam logic is unchanged.

**Logo**
- This codebase has no raster logo: the header shows a typeset wordmark (crisp at any resolution).
- Set `company.LOGO_SRC` to `'/logo.svg'` once `public/logo.svg` is added. It then renders at the wordmark's height, in the same position, and is also used as the Organization logo.

## 3. Skipped or changed because of animation

- **Talent section removed:** the Home "Talent, Education & Research" section, with its own reveal and hover-pan animation, went with the capability, as the brief asked.
- **Reveal property swapped:** scroll reveals of text now animate `opacity` instead of `autoAlpha`. The visual is identical: same values and easing; only `visibility` is no longer toggled. The brief asked for exactly this.
- **ITS reuses existing pieces:** the Enterprise motion and the shared schematic. No new animation code was written.
- **THREE.Clock warning not fixed:** fixing it would mean changing the 3D library versions.

## 4. Placeholders still to fill in `src/config/company.ts`

| Field | Note |
|---|---|
| `COMPANY_LEGAL_NAME` | |
| `ADDRESS.street`, `ADDRESS.locality`, `ADDRESS.region`, `ADDRESS.postalCode`, `ADDRESS.country`, `ADDRESS.countryCode` | e.g. `'IN'`. LocalBusiness data needs street, city and country. |
| `PHONE` | International format |
| `EMAIL` | |
| `WHATSAPP` | International format |
| `GSTIN` | |
| `CIN_UDYAM` | |
| `LINKEDIN_URL` | Must start with `https://` |
| `FOUNDED_YEAR` | Four digits |
| `LOGO_SRC` | `'/logo.svg'` once the file is in `public/` |
| `LEADERSHIP` | `[{ name, role }, …]` |

Also in `src/config/site.ts`:
- **Name:** `name` is still `'Vairaj ITS'`, marked TODO(confirm). The brief calls the company "VAIRAJ ENGG. ITS & ATMS": please confirm the exact display name.
- **Identity:** then set `identityConfirmed: true`. Organization, WebSite and LocalBusiness data are published only after that.

## Checks run

**Build and code**
- `tsc`: 0 errors.
- Production build: passes.
- ESLint (temporary config, outside the repo): 0 problems.

**SEO**
- `check:seo`: 0 errors on the pre-launch build, the launch build (`VITE_SITE_URL` + `VITE_ALLOW_INDEXING`) and a Vercel-fallback build.
- Static host test: the 7 pages return 200 with their own titles; `/nope` and `/system` return 404.
- Structured data (sample-filled build): Organization, WebSite and LocalBusiness pass, 0 failures.

**Accessibility**
- axe: 0 violations on all 8 routes.

**Pages and links**
- Console scan: every route loaded and scrolled with no errors; only the two warnings described in section 2.
- Links: 146 internal links clicked from all 7 pages, as described in section 2.
- Contact form against a mocked endpoint:
  - validation works;
  - one POST is sent per submit;
  - success and 503 error states show correctly;
  - the retry keeps its idempotency key.
- Prefill: `?capability=its-atms` pre-selects ITS & ATMS.
- Screenshots checked at 1440 px and 390 px: Home ITS section, Capabilities hero and ITS chapter, Industries matrix and sector, footer, and the sample-filled Contact, About and footer.
