# Corporate Website — Foundation

Premium corporate website for an IT and technology solutions company.
**Status: Phase 09 complete (technical SEO and production readiness). Waiting for approval.** (Phase 05 was not briefed.)

## Run it

Requires Node.js 20.19+ or 22.12+ (Vite 8).

```bash
npm install
npm run dev        # http://localhost:5173 — opens the internal design-system specimen
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
```

Pages: `/` (home), `/about`, `/capabilities`, `/solutions`, `/industries`, `/innovation`, `/contact`. Page content lives in `src/config/pages/*.ts`. Unknown paths show the 404 page. `/system` is the **internal design-system specimen**, a review page that is not part of the public site.

### Production

```bash
npm run build && npm run check:seo
```

Environment variables, build output, host requirements (clean URLs, real 404s, HTTPS), the enquiry backend contract (CORS) and the Google Search Console steps are in **[docs/deployment.md](docs/deployment.md)**. Page titles, descriptions and structured data live in `src/config/seo.ts`.

### Contact form endpoint

The form sends nothing until a backend exists. Copy `.env.example` to `.env` and set `VITE_ENQUIRY_ENDPOINT` to an HTTPS endpoint that accepts a JSON POST and returns 2xx. Until then, a submitted form tells the visitor plainly that the enquiry was **not** sent. The only place to change submission is `src/lib/contact/submitEnquiry.ts`.

## Documentation

| Doc | Contents |
| --- | --- |
| [Phase 09 report](docs/phase-09/PHASE-09-REPORT.md) | Technical SEO, structured data, production readiness, test results |
| [Deployment guide](docs/deployment.md) | Env vars, hosting, backend/CORS, Search Console steps |
| [Phase 08 report](docs/phase-08/PHASE-08-REPORT.md) | Polish, motion, performance, accessibility, SEO, test results |
| [Phase 07 report](docs/phase-07/PHASE-07-REPORT.md) | Inner pages, routes, transitions, metadata, tests, open items |
| [Phase 06 report](docs/phase-06/PHASE-06-REPORT.md) | Verticals, contact, footer: files, behaviour, tests, open issues |
| [Phase 04 report](docs/phase-04/PHASE-04-REPORT.md) | Capabilities: eight categories, visuals, motion, tests, open issues |
| [Phase 03 report](docs/phase-03/PHASE-03-REPORT.md) | Company Introduction: files, animations, imagery, tests, open issues |
| [Phase 02 report](docs/phase-02/PHASE-02-REPORT.md) | Navigation, hero, cursor: files, animations, performance, open issues |
| [Phase 01 report](docs/phase-01/PHASE-01-REPORT.md) | Summary, files, decisions, open questions |
| [00 Project audit](docs/phase-01/00-project-audit.md) | Starting state and installed stack |
| [01 Creative direction](docs/phase-01/01-creative-direction.md) | Concept, pillars, imagery, 3D direction |
| [02 Colour & typography](docs/phase-01/02-color-typography.md) | Palette, contrast, fonts, type scale |
| [03 Layout & spacing](docs/phase-01/03-layout-spacing.md) | Breakpoints, grid, spacing, borders, buttons |
| [04 Motion guidelines](docs/phase-01/04-motion-guidelines.md) | Motion tokens, behaviours, reduced motion |
| [05 Technical architecture](docs/phase-01/05-technical-architecture.md) | Stack, folder and component structure, conventions |
| [06 Responsive strategy](docs/phase-01/06-responsive-strategy.md) | Desktop, laptop, tablet and mobile experiences |

## Key rules

- **Final palette: Graphite `#17181B` · Bone `#ECE8E1` · Ignition Orange `#FF5A1F`.** Do not add brand colours; other shades are mixes or opacities of these three.
- Design tokens live in `src/styles/tokens.css` (mirrored in `src/design-system/tokens.ts`).
- Components use semantic tokens only. Switch a section's colours with `data-surface="graphite" | "raised" | "bone"`.
- Import GSAP from `@/lib/motion/gsap`, and give every animation a reduced-motion branch.
- Company facts belong only in `src/config/site.ts`. Never invent clients, figures or certifications.
