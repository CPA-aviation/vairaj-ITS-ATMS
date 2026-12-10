# Original 3D renders — Introduction, Capabilities & Verticals

The images in `public/images/intro/` (Phase 03), `public/images/capabilities/` (Phase 04) and `public/images/verticals/` (Phase 06) are **original procedural renders** made for this site with three.js (not stock photography and not AI-generated). Each one is built in code, in the brand palette only (Graphite `#17181B`, Bone `#ECE8E1`, Ignition `#FF5A1F` and mixes of them).

| Scene | Subject | Output |
| --- | --- | --- |
| `aisle` | Data-centre aisle: mesh-door server cabinets, LEDs, cable trays, raised floor, Ignition floor guide light | 1600×2000 (4:5) |
| `terrain` | Data terrain: 6,144 instanced columns from layered noise, crossed by an Ignition band of highlighted values | 2400×1600 (3:2) |
| `network` | Connected systems: layered nodes and links with travelling Ignition signals, shallow depth of field | 1600×1600 (1:1) |
| `code` | Software: three stacked interface layers of source-code lines with real indentation structure, an Ignition cursor line | 2400×1030 (21:9) |
| `storage` | Cloud & infrastructure: storage arrays of drive caddies with vents, levers and status LEDs | 2400×1350 (16:9) |
| `hardware` | Hardware: rack-mounted network switches (48 RJ45 ports, SFP cages) with patch cables, plus servers | 1600×2000 (4:5) |
| `lab` | Talent & research: a computer lab of desks and screens showing code and charts | 2400×1600 (3:2) |
| `ops` | IT-enabled services: operations centre with a 7×3 dashboard video wall and rows of desks | 2400×1600 (3:2) |
| `meeting` | Recruitment & workforce: two armchairs set for a conversation, daylight through mullions (no people depicted) | 1600×2000 (4:5) |
| `workstation` | Education: technical workstation with code on screen, keyboard, notebook and an Ignition pen | 2400×1600 (3:2) |

Post-processing: GTAO ambient occlusion, bokeh depth of field, Khronos Neutral tone mapping, fine monochrome grain and a graphite vignette.

## Re-rendering

1. From the project root: `npx serve .` (or any static server).
2. Open `http://localhost:3000/tools/renders/index.html`.
3. In the console: `renderScene('terrain', 2400, 1600)`. This returns a PNG data URL; save it as `out-terrain.png`.
4. Encode the responsive set (`sharp`, run in a scratch folder, not a project dependency):

```js
import sharp from 'sharp';
for (const w of [640, 1024, 1600, 2400]) {
  const img = sharp('out-terrain.png').resize({ width: w, kernel: 'lanczos3' });
  await img.clone().avif({ quality: 52, effort: 6 }).toFile(`terrain-${w}.avif`);
  await img.clone().webp({ quality: 78, effort: 6 }).toFile(`terrain-${w}.webp`);
}
```

Widths in use: aisle, network, hardware and meeting 480 / 800 / 1200 / 1600; terrain, code, storage, lab, ops and workstation 640 / 1024 / 1600 / 2400.

These files are not part of the app build.
