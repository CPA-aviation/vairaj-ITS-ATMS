# 01 — Creative Direction

## Concept: *The Instrument*

The website should feel like a well-made precision instrument: a graphite body, bone-white reading surfaces and one ignition-orange signal. Nothing is decorative unless it also measures, labels or guides.

**Final palette:** Graphite `#17181B` · Bone `#ECE8E1` · Ignition Orange `#FF5A1F`. Three colours only, fixed for all later phases. See [02 Colour & typography](02-color-typography.md).

The company works across twelve disciplines, from data-centre hardware to recruitment. The identity must hold all of them without looking like a startup selling one product. *The Instrument* does this through **restraint, scale and precision** rather than illustration:

- **Restraint** shows confidence. Large areas of quiet surface, few colours and one accent.
- **Scale** shows establishment. Very large display typography and full-bleed imagery, giving the feel of a corporate annual report or an architecture monograph.
- **Precision** shows engineering. Hairline rules, mono-spaced indices (`01 / 12`), exact alignment to a visible grid, and motion that starts fast and settles slowly.

## Design pillars

1. **Typography is the hero.** Headlines carry each page; imagery supports them. One expanded grotesk sets the voice. An italic serif accent adds a human, editorial note in 1–3 words per headline, never more.
2. **The grid is visible.** Section heads sit on hairline rules with an index and a label. Columns are felt through alignment, and hairline column rules can appear at section transitions.
3. **Editorial rhythm.** Pages alternate between the graphite "chassis" (product, technology, depth) and bone "paper" (ideas, people, reading). That change is the main way sections are told apart. Cards and boxes are not.
4. **One signal.** Ignition Orange marks what is actionable or important: the primary CTA, highlighted words, hover, active and selected states, the active navigation indicator, and key motion accents (including the seam light on the 3D object). Graphite and Bone carry the identity; orange stays at 5–8% of a page at most and never fills a section.
5. **Cinematic, not busy.** Each viewport has one main motion moment. Everything else stays still or simply fades in.

## Visual vocabulary

| Use | Avoid |
| --- | --- |
| Hairline rules (1px, 10–32% opacity) | Any colour outside Graphite / Bone / Ignition |
| Orange used sparingly, with intent | Orange section backgrounds or large orange areas |
| Graphite scrims over photography | Purple-blue or any decorative gradients |
| Mono indices, spec annotations, coordinates | Glassmorphism panels |
| Square corners (2px max on controls) | Repeating rounded cards |
| Large, expanded display type with negative tracking | Random glowing orbs and blurred circles |
| Full-bleed photography with a graphite grade | AI illustrations, isometric "tech" art, stock handshakes |
| Lists and tables with hairline separators | Icon grids as the main way to explain services |
| One recurring 3D object (see below) | Several unrelated 3D gimmicks |

## Imagery direction

- **Subjects:** real environments and real work, such as server aisles, cabling, hardware macro shots, engineers at work, training rooms and city architecture. Use only photography the client owns or properly licenses.
- **Grade:** desaturated toward graphite (`--img-filter-graphite`), with highlights kept warm toward bone. Avoid colour casts that bring other hues into the palette (teal, blue, green).
- **Composition:** strong verticals and horizontals, generous negative space, and subjects placed on grid lines.
- **Crops:** 21:9 cinematic for section openers, 4:5 portrait on mobile (art-directed with `<picture>`, not just scaled down), 3:2 for editorial inserts.
- **Texture:** a very faint film grain (6% opacity) over full-bleed images, to avoid a flat digital look.

## 3D direction (Phase 03+)

One recurring abstract object, **"the core"**: a machined, monolithic form made of stacked, precisely cut graphite-metal layers. It suggests a server stack, an architectural model and layered systems all at once. It is lit like a studio product shot (soft key, hard rim) in graphite and bone tones, with Ignition Orange used only as a thin emissive seam or rim. It responds to scroll (rotation, layers separating to "explain" the business pillars) and, on desktop, faintly to the pointer. There are no particle galaxies, globes or neon wireframes.

## Voice cues for future copy (not written yet)

Short, declarative and confident. No exaggeration and no unverifiable claims. All figures, clients and certifications must come from the client. Copy shown on the specimen page is only sample text for typesetting.
