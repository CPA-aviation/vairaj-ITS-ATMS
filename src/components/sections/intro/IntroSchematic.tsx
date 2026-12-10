import { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/motion/gsap';
import { drawStrokes, maskRise } from '@/lib/motion/reveals';
import { media } from '@/design-system/tokens';
import { heroLayers } from '@/components/sections/hero/heroState';
import s from './Intro.module.css';

/* Fig. 04 — the same four-layer architecture as the hero, as a hairline
   blueprint. Draws from infrastructure upward as it scrolls into view. */

const W = 360;
const X0 = 28;
const TIER_W = W - X0 * 2;
const TIER_H = 58;
const GAP = 44;
const TOP = 54;
const tierY = (i: number) => TOP + (3 - i) * (TIER_H + GAP); // i: 0 = infrastructure (bottom)
const H = tierY(0) + TIER_H + 30;

const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`;

function tierModules(i: number): string[] {
  const y = tierY(i);
  const inner = y + 14;
  const ih = TIER_H - 24;
  if (i === 0) {
    // Infrastructure: rack units
    return Array.from({ length: 9 }, (_, k) => rect(X0 + 12 + k * 33, inner, 24, ih));
  }
  if (i === 1) {
    // Cloud & platforms: three platform blocks
    return [rect(X0 + 12, inner, 88, ih), rect(X0 + 112, inner, 88, ih), rect(X0 + 212, inner, 80, ih)];
  }
  if (i === 2) {
    // Software: modules of different sizes + interfaces
    return [
      rect(X0 + 12, inner, 60, ih),
      rect(X0 + 84, inner, 116, ih / 2 - 3),
      rect(X0 + 84, inner + ih / 2 + 3, 54, ih / 2 - 3),
      rect(X0 + 146, inner + ih / 2 + 3, 54, ih / 2 - 3),
      rect(X0 + 212, inner, 80, ih),
    ];
  }
  // Intelligence: node graph
  const cy = y + TIER_H / 2;
  const xs = [X0 + 30, X0 + 92, X0 + 154, X0 + 216, X0 + 278];
  const ys = [cy - 10, cy + 10, cy - 12, cy + 8, cy - 6];
  const links = [];
  for (let k = 0; k < xs.length - 1; k++) links.push(`M${xs[k]} ${ys[k]}L${xs[k + 1]} ${ys[k + 1]}`);
  links.push(`M${xs[0]} ${ys[0]}L${xs[2]} ${ys[2]}`, `M${xs[2]} ${ys[2]}L${xs[4]} ${ys[4]}`);
  return links;
}

const nodeXs = [X0 + 30, X0 + 92, X0 + 154, X0 + 216, X0 + 278];
const conduits = [
  { x: X0 + 48, gap: 0 },
  { x: X0 + 180, gap: 0 },
  { x: X0 + 250, gap: 0 },
  { x: X0 + 56, gap: 1 },
  { x: X0 + 156, gap: 1 },
  { x: X0 + 252, gap: 1 },
  { x: X0 + 42, gap: 2 },
  { x: X0 + 142, gap: 2 },
  { x: X0 + 250, gap: 2 },
];
const junctions = [conduits[1], conduits[4], conduits[8]];

export function IntroSchematic() {
  const root = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const svg = root.current!;
      const q = gsap.utils.selector(svg);
      const mm = gsap.matchMedia();
      mm.add(media.motionOK, () => {
        // Tiers draw bottom → top, then conduits, then Ignition junctions
        const tiers = [0, 1, 2, 3].map((i) => q(`[data-tier="${i}"] [data-draw]`));
        tiers.forEach((paths, i) =>
          drawStrokes(paths, {
            trigger: svg,
            start: `top ${85 - i * 9}%`,
            end: `top ${55 - i * 9}%`,
            scrub: true,
            stagger: 0.02,
          }),
        );
        drawStrokes(q('[data-conduit]'), { trigger: svg, start: 'top 45%', end: 'top 25%', scrub: true, stagger: 0.03 });
        gsap.fromTo(
          q('[data-junction]'),
          { scale: 0, transformOrigin: '50% 50%' },
          {
            scale: 1,
            duration: 0.6,
            ease: 'expo.out',
            stagger: 0.12,
            scrollTrigger: { trigger: svg, start: 'top 30%', toggleActions: 'play none none reverse' },
          },
        );
        maskRise(q('[data-tier-label]'), { trigger: svg, start: 'top 70%', stagger: 0.1, dur: 0.9 });
      });
    },
    { scope: root },
  );

  return (
    <svg
      ref={root}
      className={s.schematic}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label="Diagram: four connected layers — infrastructure, cloud and platforms, software, and intelligence."
    >
      {[0, 1, 2, 3].map((i) => {
        const y = tierY(i);
        const layer = heroLayers[i];
        return (
          <g key={i} data-tier={i}>
            <path d={rect(X0, y, TIER_W, TIER_H)} pathLength={1} className={s.sTier} data-draw />
            {tierModules(i).map((d, k) => (
              <path key={k} d={d} pathLength={1} className={s.sModule} data-draw />
            ))}
            {i === 3 &&
              nodeXs.map((x, k) => (
                <rect key={k} x={x - 4} y={y + TIER_H / 2 - 4 + [-10, 10, -12, 8, -6][k]} width={8} height={8} className={s.sNode} transform={`rotate(45 ${x} ${y + TIER_H / 2 + [-10, 10, -12, 8, -6][k]})`} />
              ))}
            <foreignObject x={X0} y={y - 22} width={TIER_W} height={18}>
              <div className={s.sLabelMask}>
                <span className={s.sLabel} data-tier-label>
                  <span className={s.sLabelIndex}>{layer.index}</span> {layer.title}
                </span>
              </div>
            </foreignObject>
          </g>
        );
      })}

      {conduits.map((c, k) => {
        const yTop = tierY(c.gap + 1) + TIER_H;
        const yBottom = tierY(c.gap);
        return <path key={k} d={`M${c.x} ${yBottom}V${yTop}`} pathLength={1} className={s.sConduit} data-conduit />;
      })}

      {junctions.map((c, k) => {
        const y = tierY(c.gap) - 2;
        return <rect key={k} x={c.x - 3.5} y={y - 3.5} width={7} height={7} className={s.sJunction} data-junction />;
      })}
    </svg>
  );
}
