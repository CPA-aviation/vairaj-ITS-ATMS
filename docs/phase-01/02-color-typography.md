# 02 — Colour & Typography System

Source of truth: `src/styles/tokens.css` (mirrored in `src/design-system/tokens.ts`).

## Colour — FINAL

> The palette is fixed at three brand colours. Do not add or change brand colours in later phases.
> No blue, purple, cyan, green, decorative gradients or other accents. Depth and hierarchy come only from
> mixes (`color-mix`) and opacities of these three.

### Brand colours

| Token | Value | Use |
| --- | --- | --- |
| `--color-graphite` | `#17181B` | Primary dark backgrounds · navigation and footer · dark sections · cards and containers · text on Bone |
| `--color-bone` | `#ECE8E1` | Primary light backgrounds · text on Graphite · headings and editorial sections · light surfaces |
| `--color-ignition` | `#FF5A1F` | Primary CTAs · highlighted words and key headings · hover, active, selected states · active nav indicator · motion accents |

**Balance per page (target):** Graphite about 55–60% · Bone about 35–40% · Ignition 5–8% at most. Graphite and Bone sections alternate to structure each page. Orange is never used as a section background and never fills a large area. One primary orange CTA per viewport.

### Measured contrast (WCAG 2.2)

| Pair | Ratio | Rule |
| --- | --- | --- |
| Bone on Graphite / Graphite on Bone | **14.5:1** | All text sizes |
| Ignition on Graphite | **5.7:1** | OK for text, links, indicators, focus rings |
| Graphite text on Ignition fill | **5.7:1** | The only text colour allowed on an orange button |
| Bone text on Ignition fill | 2.6:1 | **Not allowed** |
| Ignition on Bone | 2.6:1 | **Not allowed for text or thin UI lines** → use Ignition ink |
| Ignition ink (`#AE431E`) on Bone | **4.75:1** | Orange text, links and focus rings on Bone sections |

### Derived shades (mixes, not new colours)

| Token | Mix | Rendered | Use |
| --- | --- | --- | --- |
| `--graphite-raised` | Graphite 97% + Bone | `#1D1E21` | Raised surface |
| `--graphite-panel` | Graphite 95% + Bone | `#222225` | Cards, containers |
| `--graphite-panel-hover` | Graphite 92% + Bone | `#28292B` | Card hover |
| `--graphite-solid-line` | Graphite 88% + Bone | `#313133` | Opaque divider, scrollbar thumb |
| `--bone-muted` | Bone 65% + Graphite | `#A19F9C` | Secondary text on Graphite (6.7:1) |
| `--bone-subtle` | Bone 55% + Graphite | `#8C8A88` | Tertiary text on Graphite (5.2:1) |
| `--bone-sunken` | Bone 96% + Graphite | `#E3E0D9` | Sunken surface on Bone |
| `--bone-panel` | Bone 92% + Graphite | `#DBD7D1` | Cards on Bone |
| `--bone-panel-hover` | Bone 88% + Graphite | `#D2CFC9` | Card hover on Bone |
| `--graphite-muted` | Graphite 80% + Bone | `#424243` | Secondary text on Bone (8.2:1) |
| `--graphite-subtle` | Graphite 70% + Bone | `#575656` | Tertiary text on Bone (6.0:1) |
| `--ignition-ink` | Ignition 65% + Graphite | `#AE431E` | Orange text / focus on Bone (4.75:1) |
| `--ignition-tint` | Ignition at 12% | — | Selected rows, active backgrounds |
| `--ignition-glow` | Ignition at 35% | — | 3D emissive seam, motion accents |
| Lines | Bone (on Graphite) or Graphite (on Bone) at 10 / 16 / 32–36% | — | Hairlines |

### Semantic tokens (components use only these)

| Token | On Graphite | On Bone |
| --- | --- | --- |
| `--surface-base` | Graphite | Bone |
| `--surface-raised` / `--surface-panel` | graphite-raised / graphite-panel | Bone / bone-panel |
| `--surface-inverse` | Bone | Graphite |
| `--text-primary` | Bone | Graphite |
| `--text-secondary` | bone-muted | graphite-muted |
| `--text-tertiary` | bone-subtle | graphite-subtle |
| `--text-accent` (highlighted words) | Ignition | Ignition ink |
| `--line-accent`, `--focus-ring` | Ignition | Ignition ink |
| `--accent` (fills: CTA, indicators) | Ignition | Ignition |
| `--accent-contrast` (text on fills) | Graphite | Graphite |
| `--danger` | Ignition | Ignition ink |

Sections switch with one attribute: `data-surface="graphite" | "raised" | "bone"`, and every component inside re-colours itself.

**Form states:** errors use the accent colour **plus** an icon and a written message, so meaning never depends on colour alone. Success uses primary text plus an icon (no green).

**Browser defaults** (`<html>` colour, native checkboxes and radios, caret, scrollbars, `<hr>`) are pinned to the palette in `base.css`, so no system colour appears. Verified: every computed colour on the specimen page is one of the three, a mix of them, or an opacity of them.

## Typography

### Families

| Role | Family | Why |
| --- | --- | --- |
| Display | **Archivo** (variable, width 62–125%) set *expanded* at 108–118% | Wide, engineered letterforms that read as architectural; the width axis lets one family cover hero, heading and condensed label uses |
| Text | **Instrument Sans** (variable) | Clear and contemporary, less overused than Inter; pairs well with Archivo |
| Editorial accent | **Newsreader** italic (optical sizing) | The human counterpoint: 1–3 words per headline, never a full sentence |
| Technical | **JetBrains Mono** 400/500 | Indices, labels, specs: the "instrument" markings |

All fonts are self-hosted from npm (Fontsource), with no third-party font requests. Browsers download only the subsets a page uses.

### Scale (fluid: 360px → 1920px viewport)

| Style | Class | Font | Size | Line height | Tracking |
| --- | --- | --- | --- | --- | --- |
| Display XXL | `.t-display-xxl` | Archivo 118%, 300 | 56 → 184px | 0.92 | −0.04em |
| Display XL | `.t-display-xl` | Archivo 118%, 400 | 46 → 128px | 0.92 | −0.04em |
| Display L / H1 | `.t-display-l` | Archivo 118%, 400 | 38 → 88px | 0.96 | −0.032em |
| H2 | `.t-h2` | Archivo 108%, 400 | 30 → 60px | 1.04 | −0.024em |
| H3 | `.t-h3` | Archivo 108%, 400 | 24 → 38px | 1.15 | −0.014em |
| H4 | `.t-h4` | Archivo 108%, 500 | 20 → 26px | 1.3 | −0.014em |
| H5 | `.t-h5` | Instrument Sans 600 | 18px | 1.3 | 0 |
| Lead | `.t-lead` | Instrument Sans 400 | 18 → 24px | 1.45 | −0.005em |
| Body L | `.t-body-l` | Instrument Sans 400 | 18px | 1.6 | 0 |
| Body | `.t-body` | Instrument Sans 400 | 16px | 1.6 | 0 |
| Body S | `.t-body-s` | Instrument Sans 400 | 14px | 1.55 | 0 |
| Caption | `.t-caption` | Instrument Sans 400 | 13px | 1.45 | 0 |
| Navigation | `.t-nav` | Instrument Sans 500 | 15px | 1 | +0.005em |
| Label | `.t-label` | JetBrains Mono, caps | 12px | 1.2 | +0.08em |
| Label S | `.t-label-s` | JetBrains Mono, caps | 11px | 1.2 | +0.16em |
| Index | `.t-index` | JetBrains Mono, tabular | 12px | 1.2 | +0.04em |
| Editorial | `.t-editorial` | Newsreader italic 300 | 1.06em of parent | inherit | −0.02em |

### Rules

- The semantic level and the visual style are separate: an `<h2>` may use `.t-display-l`. Each page has exactly one `<h1>`.
- Display XXL is for heroes only, one per page, and suits short words or short lines. On mobile, keep each line under about 11 characters.
- Use the editorial italic at most once per headline.
- Body text measure is capped at 64ch. Lead text is capped at 44ch.
- `text-wrap: balance` on headings and `pretty` on paragraphs are enabled globally.
- Mono labels are always uppercase and never longer than one line on desktop.
