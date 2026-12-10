# 03 — Layout & Spacing System

## Breakpoints

| Name | Range | Columns | Page margin | Gutter |
| --- | --- | --- | --- | --- |
| Mobile | 0–639px | 4 | 20–27px (fluid) | 16px |
| Tablet | 640–1023px | 8 | 27–42px | 18–22px |
| Laptop | 1024–1439px | 12 | 42–58px | 22–26px |
| Desktop | 1440–1919px | 12 | 58–80px | 26–32px |
| Wide | 1920px+ | 12 | 80px, container capped at 1760px | 32px |

CSS media queries use the literal values (`640`, `1024`, `1440`, `1920`), because custom properties cannot be read inside media queries. `tokens.ts` exports the same values as `breakpoints` and `media`.

## Grid

- `.l-container`: max width 1760px, with fluid `--page-margin` (20 → 80px).
- `.l-grid`: `repeat(var(--grid-columns), minmax(0, 1fr))` with fluid `--grid-gutter` (16 → 32px).
- `<GridItem span={{ m, t, l, d }} start={{ m, t, l, d }}>` places content per breakpoint. A span larger than the current column count is clamped automatically.
- Debugging: add `data-grid-debug` to `<html>` to tint the columns.

### Recurring compositions (for Phase 02+)

| Composition | Desktop (12) | Tablet (8) | Mobile (4) |
| --- | --- | --- | --- |
| Statement | Headline 1–8, body 9–12 aligned to the baseline | Headline 1–8, body 1–6 below | Stacked |
| Offset editorial | Media 1–7, text 9–12 | Media 1–8, text 1–6 | Media full, text full |
| Index list | Index 1, title 2–6, description 7–11, arrow 12 | Index 1, title 2–8, description below | Index + title, description below |
| Pillar quartet | 4 × 3 columns | 2 × 4 | 1 × 4 (accordion) |

## Spacing

4px base scale: `--space-1` (4) · 2 (8) · 3 (12) · 4 (16) · 5 (20) · 6 (24) · 8 (32) · 10 (40) · 12 (48) · 16 (64) · 20 (80) · 24 (96) · 32 (128) · 40 (160).

Section rhythm (fluid vertical padding):

| Token | Range | Use |
| --- | --- | --- |
| `--section-s` | 64 → 128px | Dense or utility sections |
| `--section-m` | 96 → 200px | Default |
| `--section-l` | 128 → 288px | Statement and transition moments |

`<Section rhythm="s|m|l" surface="graphite|raised|bone">` applies both.

## Borders, radii, elevation

- **Borders:** 1px hairlines only (`--border-hairline / default / strong`). Strong rules mark section heads; hairlines separate list rows.
- **Radii:** `0` by default; `--radius-xs` (2px) for buttons, inputs and tags. A pill shape is used only for status dots. Cards are not rounded.
- **Elevation:** depth comes from stepped surfaces (950 → 900 → 850) plus hairlines. Shadows (`--shadow-overlay`, `--shadow-menu`) are used only on true overlays such as menus, dialogs and the cursor label.

## Image treatments

| Token | Value | Use |
| --- | --- | --- |
| `--img-filter-graphite` | grayscale .85, contrast 1.06, brightness .92 | Default on graphite sections |
| `--img-filter-documentary` | grayscale .35, saturate .85 | People and culture imagery |
| `--img-overlay-graphite` | bottom gradient to 72% graphite | Text over imagery |
| `--img-grain-opacity` | 0.06 | Grain overlay on full-bleed media |
| `--ratio-*` | 21:9 · 16:9 · 3:2 · 4:5 · 1:1 | Allowed aspect ratios |

## Buttons & hover states

| Variant | Rest | Hover |
| --- | --- | --- |
| Primary | Ignition fill, Graphite text (5.7:1). One per viewport | Inverse wipe from the left (Bone on Graphite sections, Graphite on Bone sections), arrow moves 4px |
| Secondary | 1px strong outline | Ignition wipe from the left, Graphite text |
| Inverse | Solid Bone (on Graphite) / solid Graphite (on Bone) | Ignition wipe, Graphite text |
| Link | Text + arrow, 24% accent underline | Underline extends to 100% |

Hover effects apply only on `(hover: hover)` devices. Touch devices get an instant `:active` fill. Focus always shows a 2px ring with a 3px offset: Ignition on Graphite, Ignition ink on Bone.

## Layers

`--z-raised` 10 · `--z-sticky` 100 · `--z-header` 200 · `--z-menu` 300 · `--z-overlay` 400 · `--z-cursor` 500 · `--z-transition` 600.
