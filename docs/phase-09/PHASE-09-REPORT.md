# Phase 09: SEO, Google Indexing & Production Readiness

Status: **complete. Waiting for approval.**

No redesign, no layout changes, no new pages. No DNS, credentials or deployments were touched.

**What the inspection found**
- No hosting configuration, no CI, no backend and no domain exist in the project.
- Company identity (name) and contact details are still unconfirmed in `src/config/site.ts`.

As a result:
- HTTPS, DNS, CORS and the live contact form **could not be verified**.
- Nothing has been submitted to Google, verified or indexed.

All results below are from local runs on 9 Dec 2026. Lighthouse figures come from a local headless Chromium with software WebGL, so they are not field data (see §7).

---

## 1. SEO improvements completed

- **One source of truth.** `src/config/seo.ts` holds, for every public page:
  - title
  - meta description
  - breadcrumb label
  - JSON-LD

  It is used both at runtime (`usePage`) and at build time.
- **Static per-page HTML** (the biggest fix). Before this phase, every URL served the same `<title>`, description and empty body to anything that does not run JavaScript. That covers social link previews and some crawlers. The build now writes `index.html` plus `about.html`, `capabilities.html`, `solutions.html`, `industries.html`, `innovation.html` and `contact.html`. Each has its own `<head>` with:
  - `<title>` and meta description
  - robots tag and canonical URL
  - Open Graph tags: type, locale, site name, title, description, URL, image, image size and alt
  - Twitter tags: card, title, description, image and alt
  - JSON-LD
- **Runtime matches static.** After the app loads, the page's tags match the static file exactly (checked on all 7 pages). Client-side navigation replaces the tags; it never duplicates them.
- **Unique, topic-relevant titles and descriptions.** Titles are 49–58 characters and descriptions 131–162. The check found no duplicates. Coverage across the pages:
  - software development and custom software
  - AI and automation
  - cloud computing
  - IT infrastructure
  - cybersecurity
  - enterprise technology
  - IT consulting
  - business process management (BPM)
  - BPO services
  - recruitment and staffing
  - IT training
- **Three small wording edits** for natural topic relevance. The meaning is unchanged and no claims were added:
  - Software Engineering intro: "custom software"
  - BPO entry: names "Business process outsourcing (BPO)"
  - Education entry: mentions "IT training"
- **Social image** added at `/og/og-default.jpg`. It is a 1200×630 crop of an original render and contains no text, so the unconfirmed name does not appear in it.
- **Crawlable fallback links.** A `<noscript>` block lists links to all 7 pages.
- **404 handling** (no more "soft 404s"):
  - `404.html` is generated with `noindex`.
  - On a static host that serves it with HTTP 404, unknown URLs return a real 404 while the app still shows its "Page not found" view.
- **Internal design-system page.** `/system` is `noindex`, excluded from the sitemap and listed as `Disallow` in `robots.txt`.
- **Build-time safety checks:**
  - The build fails if `VITE_SITE_URL` is not an https origin.
  - The build fails if `VITE_ALLOW_INDEXING=true` is set without `VITE_SITE_URL`.
  - The build warns if `VITE_ENQUIRY_ENDPOINT` is not https.
  - These messages never print the values.
- **Optional Search Console verification tag.** Setting `VITE_GOOGLE_SITE_VERIFICATION` adds the verification meta tag.

## 2. Sitemap and robots status

| Build | Pages robots meta | `robots.txt` | `sitemap.xml` |
|---|---|---|---|
| Default (no env vars), the current state | `noindex, nofollow` | `Disallow: /` | not generated (needs the domain) |
| Staging (`VITE_SITE_URL` only) | `noindex, nofollow` | `Disallow: /` | generated |
| Launch (`VITE_SITE_URL` + `VITE_ALLOW_INDEXING=true`) | `index, follow` | `Allow: /`, `Disallow: /system`, `Sitemap: <origin>/sitemap.xml` | 7 public URLs, matching each page's canonical |

- The sitemap contains only the 7 public pages.
- It excludes `/system`, the 404 page, query strings and `#section` anchors.
- The project has no admin, login, dashboard or private routes.

**The canonical domain is not known yet**, so it must be supplied as `VITE_SITE_URL` before launch.

## 3. Structured data implemented

All JSON-LD uses verified, on-site information only. It contains no address, phone number, ratings, reviews, certifications, founding date or social profiles.

| Type | Where | When it is emitted |
|---|---|---|
| BreadcrumbList | all 6 inner pages | once `VITE_SITE_URL` is set |
| ItemList of Service | Capabilities (10), Solutions (8) | once `VITE_SITE_URL` is set; services come from the approved page content |
| Organization + WebSite | Home | **only once `site.identityConfirmed` is set to `true`** in `src/config/site.ts`. It is `false` now, because the company name is unconfirmed. |

**Validation**
- Tool: `structured-data-testing-tool`, run offline, with the Google, social media, Facebook and Twitter presets.
- Build tested: launch settings with the identity flag switched on temporarily, so Organization and WebSite were included as well.
- Results:
  - All schemas passed at 100%.
  - 0 failed tests on all 7 pages.
  - 4 warnings per page: missing `twitter:site` / `twitter:creator` (no social profiles exist, so this is intentional) and similar optional tags.
- The live Google Rich Results Test was **not** run: it needs internet access to a public URL.

## 4. Technical SEO issues fixed

1. All URLs shared one title and description in raw HTML. Each page now has its own static metadata.
2. There were no canonical URLs, social image or structured data. All three are now generated per page, driven by the domain variable.
3. Unknown URLs returned 200, causing soft 404s. There is now a `404.html` with `noindex`, served with HTTP 404 by static hosts.
4. The internal `/system` page was indexable and had a generic title. It is now noindex, has its own title and is disallowed in `robots.txt`.
5. The 404 view reused the Home description. It now has its own noindex metadata.
6. Social tags were incomplete: no Twitter image or alt text, and no `og:locale`. These are added.
7. Verified with no change needed:
   - exactly one `<h1>` per page, no skipped heading levels
   - every `<img>` has alt text; the 8 empty alts are decorative duplicates hidden from assistive technology
   - internal links are real `<a href>` elements
   - URLs are clean and lowercase
   - above-the-fold images are not lazy-loaded: About's hero image is eager with `fetchpriority="high"`; the Home and Innovation heroes are WebGL or text, not images
   - the two key fonts are preloaded
   - responsive AVIF/WebP images are delivered with explicit dimensions

   Image filenames (`aisle`, `network`, `storage`, `workstation`…) were kept as they are. Renaming 80 files would add risk for very little SEO value.
8. Lint finding: the page-transition cleanup read `ref.current` inside the cleanup function. Fixed.

## 5. Production build and test results

| Check | Result |
|---|---|
| `npm run build` (type-check + Vite production build) | ✓ passes, no warnings except the expected "VITE_SITE_URL is not set" notice |
| `tsc -b` type check | ✓ 0 errors |
| ESLint (typescript-eslint recommended + react-hooks, 75 files) | ✓ 0 errors, 0 warnings. **Note:** the project has no ESLint setup of its own; this ran from a temporary config outside the repo, with `ignoreRestSiblings` for the `Button` prop-omission pattern. |
| `npm run check:seo` (new committed script) | ✓ 0 errors on all three builds: default (pre-launch), staging (URL only), launch. Also checked against a deliberately broken build: it reported all 6 planted errors and exited 1. |
| Static vs runtime metadata, 7 pages (launch build) | ✓ identical; client-side navigation keeps a single canonical and one JSON-LD set |
| Static-host simulation (`serve`) | ✓ `/about` etc. → 200 with that page's own head; `/about.html` → 301 to `/about`; `/nope` and `/system` → **404**, app still renders; `robots.txt` and the social image → 200 |
| axe-core, 8 routes | ✓ 0 violations |
| Navigation and links | ✓ every header link, CTA, Back, deep links (80 px below the header); **187 internal links, 0 broken** |
| Contact form, no endpoint | ✓ validation, focus handling, "not sent" message, copy-to-clipboard |
| Contact form, mocked https endpoint | ✓ 200 → one POST with Idempotency-Key, success shown. 503 → error shown, retry reuses the same key. |
| Header and mobile menu regression | ✓ passes |
| Lighthouse (mobile profile, launch build on a local static server) | Accessibility **100**, Best Practices **100**, SEO **100** on all 7 pages. Performance: Home 35, About 62, Capabilities 61, Solutions 68, Industries 65, Innovation 52, Contact 76. CLS 0 everywhere. |

## 6. Google Search Console: manual steps still required

**Done so far:** nothing. No property, verification, sitemap submission or indexing request has been made.

Full instructions are in `docs/deployment.md` §5. In short:
1. Deploy to the final domain over HTTPS with:
   - `VITE_SITE_URL=https://<domain>`
   - `VITE_ALLOW_INDEXING=true`
2. Add a **Domain property** in Search Console and verify it with the **DNS TXT** record. This needs access to the domain's DNS, which I don't have. The alternative is the HTML tag via `VITE_GOOGLE_SITE_VERIFICATION`.
3. Submit `https://<domain>/sitemap.xml`.
4. Run URL Inspection on `/` and on one inner page: test the live URL, confirm the rendered content and the canonical, then request indexing.
5. Confirm an unknown URL returns **404**.
6. Monitor the Pages and Core Web Vitals reports. Field data only appears with real traffic.

## 7. Remaining deployment risks

1. **No domain, host or HTTPS configured yet.** Canonicals, sitemap, social image and JSON-LD stay off until `VITE_SITE_URL` is set. The host must:
   - serve clean URLs and a real 404
   - force HTTPS
   - redirect to a single host name (`docs/deployment.md` §3)

   A catch-all rewrite to `index.html` with status 200 would bring the soft 404s back.
2. **No enquiry backend.** The form works and is honest about not sending, but enquiries cannot be received until a backend exists. That backend must:
   - meet the CORS preflight requirements (`Content-Type`, `Idempotency-Key`)
   - store or deliver enquiries
   - deduplicate on the idempotency key
   - rate-limit

   `VITE_*` values are public: no secrets may go in them.
3. **Unconfirmed company identity.**
   - The name appears in titles, Open Graph site name and visible copy.
   - Organization and WebSite structured data are withheld until it is confirmed.
   - No contact details exist; the Privacy and Terms pages are still missing, which a live contact form normally needs.
4. **Body content is client-rendered.** Google renders JavaScript and the metadata is static. However, non-rendering crawlers see the head and the `<noscript>` links but not the page text. Full static pre-rendering (SSG) would remove this risk. It is a larger architectural change and was not made in this phase.
5. **Home performance on low-end mobile.**
   - Lighthouse here runs with software WebGL. Home TBT is about 13.5 s with 3D, against about 1.9 s without it in Phase 08.
   - The approved intro sequence delays the LCP text.
   - Measure on real devices after deployment. Keep in mind that Core Web Vitals in Search Console need real-user data.
6. **No CI.** Running `npm run build && npm run check:seo` in the deployment pipeline would keep metadata regressions from shipping.

## Files

**New**
- `src/config/seo.ts`
- `scripts/check-seo.mjs`
- `public/og/og-default.jpg`
- `docs/deployment.md`
- `docs/phase-09/PHASE-09-REPORT.md`

**Changed: build and configuration**
- `vite.config.ts`
- `index.html`
- `package.json` (`check:seo` script)
- `.env.example`
- `src/vite-env.d.ts`
- `README.md`

**Changed: config and shared code**
- `src/config/site.ts` (`identityConfirmed` flag)
- `src/lib/meta/usePage.ts`
- `src/components/layout/PageTransition.tsx` (lint fix)
- `src/config/pages/solutions.ts` and `techCapabilities.ts` (three wording edits, relative import)

**Changed: pages** (switched to the shared SEO config)
- Home
- About
- Capabilities
- Solutions
- Industries
- Innovation
- Contact
- Not Found
- System
