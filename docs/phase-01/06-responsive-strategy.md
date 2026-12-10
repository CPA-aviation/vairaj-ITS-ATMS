# 06 — Responsive Design Strategy

Each tier is designed as its own experience, not a scaled-down desktop. CSS handles layout changes. `useBreakpoint()` is used only when the **component tree** itself differs (for example a pinned sequence versus an accordion, or WebGL versus a poster image).

## Desktop (≥ 1440px)

- 12 columns, 80px margins at 1920px, container capped at 1760px.
- Full cinematic treatment: display XXL heroes, pinned horizontal sequences, scrubbed surface transitions, interactive 3D (pointer tilt, scroll-linked layer separation).
- Lenis smooth scroll and the cursor follower.
- Navigation: a horizontal bar with a full-width mega-panel showing the four pillars and twelve capabilities as an index list.

## Laptop (1024–1439px)

- Same structure as desktop; the type scale shrinks automatically through `clamp()`.
- 3D at a lower dpr (≤ 1.5) with simpler lighting.
- Pinned sequences kept, but shorter (less scroll distance per step).
- Lenis on (fine pointer). The cursor follower appears only on media zones.

## Tablet (640–1023px)

- 8 columns. Layouts are recomposed: two-column compositions become stacked "media then text" with offset alignment (text indented to column 2 or 3) to keep the editorial feel.
- **No pinned or horizontal scroll.** Pillars become a vertical sequence of full-width blocks with reveals.
- 3D at dpr 1, no shadows, no pointer tilt. Gentle idle rotation only, paused off-screen.
- Navigation: an overlay menu with large Archivo type, pillars as expandable groups.
- Hover effects get touch equivalents: `:active` fills and always-visible arrows on list rows.
- Portrait and landscape are both handled. In landscape, heroes cap the headline height so the call to action stays above the fold.

## Mobile (< 640px)

Designed as its own layout:

- 4 columns, 20px margins. Display XXL starts at 56px, so headlines are written and broken for narrow lines (about 11 characters or fewer per line for XXL).
- **Hero:** headline, lead, one primary action and a 4:5 portrait media crop (art-directed through `<picture>`, not a cropped desktop image).
- **Capabilities:** an index list / accordion (mono index + title, tap to expand the description and link) instead of grids of cards.
- **3D:** *(updated in Phase 02)* a lightweight live WebGL tier (no shadows, DPR ≤ 1.25, fewer particles), framed automatically in the space above the headline. The static SVG fallback is used when WebGL is unavailable, Save-Data is on, or the device is very low-end.
- **Motion:** reveals only (fades and masked line rises, at most 0.6s), with shorter travel distances. No parallax, scrubbing, cursor or smooth scroll.
- **Navigation:** a compact header (logo + menu button, 64px high) and a full-screen overlay menu. A sticky bottom "Contact" bar appears after the hero is out of view (optional, Phase 02 decision).
- **Touch targets:** at least 44×44px; buttons are full-width in stacked action groups.
- **Performance:** no 3D chunk, lazy images with `fetchpriority="high"` only on the hero, fonts limited to the Latin subset.

## Breakpoint behaviour matrix

| Feature | Mobile | Tablet | Laptop | Desktop |
| --- | --- | --- | --- | --- |
| Grid columns | 4 | 8 | 12 | 12 |
| Smooth scroll (Lenis) | — | — | ● | ● |
| Pinned / horizontal sequences | — | — | ● (short) | ● |
| Parallax | — | — | ● | ● |
| Live 3D | ● (low tier) | ● (medium) | ● | ● (high) |
| Cursor follower | — | — | ● (zones) | ● |
| Nav pattern | Overlay | Overlay | Bar + mega-panel | Bar + mega-panel |
| Reveal duration | ≤ 0.6s | ≤ 0.8s | ≤ 0.9s | ≤ 1.1s |

## Verified in Phase 01

The specimen page was rendered at 1440×900 and 390×844 with no console errors and no horizontal overflow at 390px. The grid re-forms to 4 / 8 / 12 columns as designed.
