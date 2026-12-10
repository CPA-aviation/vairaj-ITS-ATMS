# 00 — Existing Project Audit

**Date:** 9 December 2026
**Folder audited:** `Vairaj ITS ATMS`

## Findings

| Area | Status |
| --- | --- |
| Framework | None — the folder was empty |
| Dependencies | None (no `package.json`) |
| Folder structure | None |
| Routing | None |
| Existing components | None |
| CSS architecture | None |
| Existing functionality | None |
| Build configuration | None |

The folder had no files or subfolders, so no existing code could be broken, deleted or changed. Phase 01 therefore sets up a new foundation, not a migration.

## Consequences for Phase 01

- The preferred stack (React, TypeScript, Vite, GSAP + ScrollTrigger, Three.js / React Three Fiber) was adopted as-is. There were no existing dependencies to keep or reinstall.
- Only foundation code was written: design tokens, global styles, motion setup, layout primitives, one button component, routing shell and an internal design-system specimen page.
- No homepage, header, footer or public page content was built.

## Versions installed (latest stable at time of writing)

| Package | Version | Purpose |
| --- | --- | --- |
| react / react-dom | 19.3 | UI |
| typescript | 5.9 | Type safety (5.x chosen over 7.x for ecosystem stability) |
| vite | 8.4 | Dev server + build |
| react-router-dom | 7.18 | Routing |
| gsap + @gsap/react | 3.15 / 2.1 | Primary animation + ScrollTrigger |
| lenis | 1.3 | Desktop smooth scroll, synced to the GSAP ticker |
| three + @react-three/fiber | 0.187 / 9.8 | 3D (installed, not used until Phase 03) |
| @fontsource-variable/* | 5.3 | Self-hosted Archivo, Instrument Sans, Newsreader |
| @fontsource/jetbrains-mono | 5.3 | Self-hosted mono |
