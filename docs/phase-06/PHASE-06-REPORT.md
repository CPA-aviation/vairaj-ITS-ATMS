# Phase 06: Business Verticals, Contact and Footer

Status: complete. Waiting for approval before Phase 07.

Phase 05 was never briefed, so this phase follows Phase 04 directly. The brief mentions Infrastructure, Enterprise and Innovation sections, but none of them exist in this project. The Navbar, Hero, Introduction and Capabilities source files were not changed.

## What was built

### 1. Business Verticals (`#verticals`)

**Intro.** A Bone sheet wipes across the Graphite background as the section arrives. "Beyond Technology." slides in from the right, "Enabling Business." rises into place, and the supporting text reveals line by line.

**Desktop layout.** At 1024 px wide or more, at least 600 px tall, and with motion allowed, the four verticals sit on a horizontal track pinned to the viewport. Each panel has its own composition, image mask and title animation:

| | Surface | Visual | Interaction |
|---|---|---|---|
| A: Business Process & IT-Enabled Services | Graphite | Operations-centre render revealed from the right, plus a process-flow diagram (Intake → Process → Verify → Deliver) with work packets moving along it | Hovering a stage highlights it |
| B: Recruitment & Workforce Solutions | Bone | Render of a conversation space, revealed from the top, with a network of connections drawn over it | Hovering a service highlights its part of the network |
| C: Education & Professional Development | Graphite | Full-bleed workstation render behind a scrim, revealed from an inset frame | The image follows the pointer with a slight parallax |
| D: Research & Technology Development | Bone | A live canvas of parametric curves inside an instrument-style panel, with a readout bar | Moving across the canvas changes the curve frequencies |

**Shared panel features.**
- A large letter A–D.
- Service rows: each rule draws in and the text rises, in a different direction per panel.
- Images drift against the direction of travel.
- A "Discuss …" link to `/contact?capability=<slug>`, which preselects that service in the form.

**Progress bar.** A graphite strip at the bottom shows the A–D progress. Each label is a link that jumps to its panel.

**Tablet, mobile and reduced motion.** The panels stack vertically and use the same reveals, triggered on vertical scroll. With reduced motion there is no pinning, no reveals and no canvas loop; everything is visible at once.

**Copy.** Every vertical's services are verbatim from the brief. The page makes no claims about job openings, recruitment partners, an academy or institute, publications, patents, labs or completed research. Image captions are marked "illustrative".

### 2. Contact (`#contact`)

**Layout.** Bone surface. On the left are the heading (with an orange rule drawn under "Matters."), the supporting text, and three neutral prompts listing what to include. The form is on the right.

**Fields.**
- Full Name, required.
- Business Email, required, format-checked.
- Company Name, optional.
- Service Required, required. The options come from the site's own 8 capabilities and 4 verticals, plus "Something else / not sure yet". They are built from config, so they cannot drift out of sync.
- Project / Enquiry Details, required, 20–2000 characters, with a character counter.

**Validation and accessibility.**
- Fields validate on blur and again on submit.
- Invalid fields get `aria-invalid` and an error message linked with `aria-describedby`.
- Focus moves to the first invalid field.
- Every field has a visible label.
- A hidden spam-trap field is included.

**Submitting.**
- While sending, the button is disabled and reads "Sending…", and a guard blocks double submits.
- Each request carries an `Idempotency-Key` header. A retry of unchanged content reuses the key; editing the form creates a new one.
- Code: `src/lib/contact/submitEnquiry.ts` is the only place to connect a backend.

| State | What the visitor sees |
|---|---|
| No endpoint configured (current) | "Your enquiry has not been sent." Online enquiries are not connected yet, nothing was submitted, and a **Copy enquiry** button copies the text. No request is made. |
| Endpoint returns 2xx | "Enquiry sent." This is the only success message, shown only after the server accepts the enquiry. |
| Network or server error | "Your enquiry could not be sent." Includes the reason, and the content stays in the form. |

To connect a backend, set `VITE_ENQUIRY_ENDPOINT` (see `.env.example`).

**Contact details.** None are shown. `config/site.ts` has no verified email, phone or address.

### 3. Footer (all pages, in `SiteLayout`)

- **Brand area:** an animated stack mark (it runs only while visible), a description built only from the service areas shown on the site, and a full-width wordmark.
- **Navigation:** Home, About (company introduction), Capabilities, Business Verticals, Contact.
- **Technology & Business:** four capabilities and four verticals, each linking to its section.
- **Contact:** "Send an enquiry" links to the form. No contact details are invented.
- **Bottom bar:** © current year and the site name, and a Back to top button whose ring shows page progress. There are no Privacy or Terms links because those pages do not exist.

Footer links scroll smoothly when you are on Home. From other pages they route to Home and then scroll.

### 4. Link repairs (no Navbar, Hero or Capabilities edits)

Before this phase, `/contact`, `/contact?capability=…` and `/capabilities` returned 404. Those links come from the nav, the hero CTAs and the Phase 04 "Discuss" links. New redirect routes now send them to the matching Home section and keep `?capability=`:

| Path | Now goes to |
|---|---|
| `/contact` | `/#contact` |
| `/capabilities` | `/#capabilities` |
| `/about` | `/#intro-title` (company introduction) |

`useHashScroll` makes any `/#section` deep link land correctly, including panels inside the horizontal track.

## Files

**New**
- `src/config/verticals.ts`: the four verticals, anchors and contact links.
- `src/components/sections/verticals/Verticals.tsx` and `Verticals.module.css`: the section.
- `src/components/sections/verticals/graphics.tsx`: process flow, people network, research canvas, and in-view and loop helpers.
- `src/components/sections/contact/Contact.tsx`, `ContactForm.tsx` and `Contact.module.css`.
- `src/lib/contact/submitEnquiry.ts`: isolated submission handler, with typed errors and an idempotency key.
- `src/lib/contact/serviceOptions.ts`: "Service Required" options built from config.
- `src/lib/scroll/scrollTo.ts`: shared in-page navigation, with resolvers for pinned content.
- `src/lib/scroll/useHashScroll.ts`.
- `src/components/layout/SiteFooter/SiteFooter.tsx` and `SiteFooter.module.css`.
- `public/images/verticals/*`: three original three.js renders (ops, meeting, workstation) in AVIF and WebP, about 400 KB in total.
- `.env.example`.
- `docs/phase-06/PHASE-06-REPORT.md`.

**Changed**
- `src/app/routes.tsx`: redirect routes.
- `src/components/layout/SiteLayout.tsx`: adds the footer.
- `src/pages/home/HomePage.tsx`: adds Verticals and Contact, and calls `useHashScroll()`.
- `src/vite-env.d.ts`: type for `VITE_ENQUIRY_ENDPOINT`.
- `tools/renders/scenes.js` and `tools/renders/README.md`: the three new scenes.
- `README.md`.

## Verification

Tested in Chromium with production and dev builds.

**Layout**
- Viewports checked: 1440×900, 820×1180 and 390×844.
- No horizontal overflow at any size.
- No page errors.
- Console: dev mode adds no new warnings. The `THREE.Clock` deprecation and GL driver messages are pre-existing.

**Links**
- All 43 hrefs on Home resolve.
- Every in-page anchor exists.
- Every footer link lands on its target, below the header, at desktop and mobile sizes.
- Vertical panels inside the pinned track land at left = 0.
- `/contact?capability=ai-automation` lands on the form with "Artificial Intelligence & Automation" preselected, and the query is then removed from the URL.

**Keyboard**
- Tab moves A → B → C → D through the "Discuss" links, and each panel scrolls into view as its link takes focus.
- Then the progress bar, then Contact, then the footer.

**Form**
- Error states checked: empty submit, bad email, and details that are too short.
- Not-configured state: no request is made and Copy enquiry works.
- Against a mocked endpoint:
  - A 200 response shows success.
  - A 503 response shows the error, and a retry uses the same key.
  - A double click sends exactly one request.

**Motion and performance**
- Reduced motion: no pins, no hidden text, no clip masks.
- The research canvas stops drawing off screen and responds to the pointer.
- The footer and diagram loops pause when not visible.
- Layout shift through the verticals with wheel scrolling: 0.
  - A `position: fixed` pin registered a full-viewport shift each time it engaged.
  - So the track uses a transform pin when Lenis drives scrolling (desktop, fine pointer), and keeps the fixed pin for native or touch scrolling.

**Regressions**
- Phase 02, 03 and 04 scripts pass: header, menu, cursor, hero fallbacks, intro and capabilities.
- Those scripts' layout-shift totals are back to their earlier levels.
- No ScrollTrigger or canvas leaks after repeated round trips.

## Open items for you

1. **Header links to `/industries` and `/innovation` still show the 404 page.** Those pages have no content, and the Navbar was out of scope. Should they be hidden until built, or redirected somewhere?
2. **Company name**: "Vairaj ITS" is still unconfirmed (`site.ts`). It now also appears as the large footer wordmark and in the copyright line.
3. **Contact details**: no email, phone or address is verified, so none are shown.
4. **Enquiry backend**: none exists. The form is honest about this until `VITE_ENQUIRY_ENDPOINT` is set.
5. **Privacy and Terms pages**: these are not built, so they are not linked. A live contact form will normally need a privacy notice.
