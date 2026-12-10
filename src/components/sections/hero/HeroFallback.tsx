import { brand, derived } from '@/design-system/tokens';

/**
 * Static fallback for devices without WebGL (or with Save-Data on): an
 * isometric drawing of the same four-layer architecture, in brand colours.
 */
const S = 88; // px per world unit
const HALF = 1.8;
const SPACING = 1.0;
const THICK = 0.07;
const COS = Math.cos(Math.PI / 6);
const SIN = Math.sin(Math.PI / 6);

function iso(x: number, y: number, z: number): [number, number] {
  return [(x - z) * COS * S, (x + z) * SIN * S - y * S];
}

const pts = (list: [number, number][]) => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

const conduits = [
  [-0.9, 0.6],
  [0.7, -0.8],
  [1.1, 0.9],
  [-0.2, -1.2],
  [0.3, 0.2],
];

export function HeroFallback() {
  const layers = [0, 1, 2, 3].map((i) => (i - 1.5) * SPACING);

  return (
    <svg
      viewBox="-320 -330 640 660"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="Illustration: four connected layers of a technology architecture — infrastructure, cloud, software and intelligence."
      style={{ width: '100%', height: '100%' }}
    >
      {/* Conduits between layers (drawn first, behind the slabs) */}
      {layers.slice(0, -1).map((y, g) =>
        conduits.map(([x, z], k) => {
          const [x0, y0] = iso(x, y + THICK / 2, z);
          const [x1, y1] = iso(x, layers[g + 1] - THICK / 2, z);
          return (
            <line
              key={`c${g}-${k}`}
              x1={x0}
              y1={y0}
              x2={x1}
              y2={y1}
              stroke={brand.bone}
              strokeOpacity="0.22"
              strokeWidth="1"
            />
          );
        }),
      )}

      {layers.map((y, i) => {
        const top = y + THICK / 2;
        const bottom = y - THICK / 2;
        const A = iso(-HALF, top, -HALF);
        const B = iso(HALF, top, -HALF);
        const C = iso(HALF, top, HALF);
        const D = iso(-HALF, top, HALF);
        const Cb = iso(HALF, bottom, HALF);
        const Db = iso(-HALF, bottom, HALF);
        const Bb = iso(HALF, bottom, -HALF);
        return (
          <g key={i}>
            {/* side faces */}
            <polygon points={pts([D, C, Cb, Db])} fill={derived.graphiteSolidLine} />
            <polygon points={pts([C, B, Bb, Cb])} fill={derived.graphitePanelHover} />
            {/* top face */}
            <polygon points={pts([A, B, C, D])} fill={derived.graphitePanel} stroke={brand.bone} strokeOpacity="0.28" strokeWidth="1" />
            {/* layer motif */}
            {i === 0 &&
              [-1.2, -0.45, 0.45, 1.2].map((z) => (
                <line key={z} {...lineProps(iso(-1.5, top, z), iso(1.5, top, z))} strokeOpacity="0.35" strokeWidth="5" />
              ))}
            {i === 2 &&
              Array.from({ length: 8 }, (_, k) => -HALF + (k + 1) * 0.4).map((p) => (
                <g key={p}>
                  <line {...lineProps(iso(p, top, -HALF), iso(p, top, HALF))} strokeOpacity="0.1" />
                  <line {...lineProps(iso(-HALF, top, p), iso(HALF, top, p))} strokeOpacity="0.1" />
                </g>
              ))}
            {i === 2 && <line {...lineProps(D, C)} stroke={brand.ignition} strokeOpacity="1" strokeWidth="2" />}
            {i === 3 &&
              conduits.map(([x, z], k) => {
                const [nx, ny] = iso(x, top + 0.25, z);
                return (
                  <rect
                    key={k}
                    x={nx - 4}
                    y={ny - 4}
                    width="8"
                    height="8"
                    transform={`rotate(45 ${nx} ${ny})`}
                    fill={k === 1 ? brand.ignition : brand.bone}
                  />
                );
              })}
          </g>
        );
      })}
    </svg>
  );
}

function lineProps([x1, y1]: [number, number], [x2, y2]: [number, number]) {
  return { x1, y1, x2, y2, stroke: brand.bone, strokeWidth: 1 };
}
