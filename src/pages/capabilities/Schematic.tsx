import { useRef, type ReactNode } from 'react';
import { gsap } from '@/lib/motion/gsap';
import { useInViewOnce, useVisibleLoop } from '@/lib/motion/inView';
import { prefersReducedMotion } from '@/lib/motion/capabilities';
import type { SchematicKind } from '@/config/pages/techCapabilities';
import s from './CapabilitiesPage.module.css';

/**
 * One distinctive technical drawing per discipline (viewBox 640 × 280).
 * Lines draw in when the panel enters view; `data-flow` strokes carry a
 * travelling signal while the panel is on screen. Illustrative only.
 */

const W = 640;
const H = 280;

function Label({ x, y, children, anchor = 'start' }: { x: number; y: number; children: ReactNode; anchor?: 'start' | 'middle' | 'end' }) {
  return (
    <text x={x} y={y} textAnchor={anchor} className={s.sLabel}>
      {children}
    </text>
  );
}

function Its() {
  const camToCentre = 'M128 98 C190 98 200 126 258 126';
  const centreToSign = 'M382 126 C432 126 446 92 494 92';
  return (
    <>
      {/* road with lane markings */}
      <path d="M20 246 H620" className={s.sLine} data-draw pathLength={1} />
      <path d="M40 262 H76 M116 262 H152 M192 262 H228 M268 262 H304 M344 262 H380 M420 262 H456 M496 262 H532 M572 262 H608" className={s.sFaint} />
      {/* roadside camera on a pole, with its field of view */}
      <path d="M92 246 V108" className={s.sLine} data-draw pathLength={1} />
      <rect x={82} y={86} width={46} height={22} rx={3} className={s.sBoxFill} />
      <circle cx={122} cy={97} r={4} className={s.sAccentFill} />
      <path d="M126 104 L214 240 M124 106 L150 240" className={s.sFaint} data-draw pathLength={1} />
      <Label x={105} y={68} anchor="middle">camera · ANPR</Label>
      {/* fibre network to the command centre */}
      <path d={camToCentre} className={s.sLine} data-draw pathLength={1} />
      <path d={camToCentre} className={s.sFlow} data-flow pathLength={1} />
      <Label x={204} y={90} anchor="middle">fibre network</Label>
      {/* command & control centre */}
      <rect x={258} y={70} width={124} height={112} className={s.sBox} data-draw pathLength={1} />
      {[0, 1, 2, 3].map((k) => (
        <rect key={k} x={272 + (k % 2) * 52} y={84 + Math.floor(k / 2) * 40} width={44} height={30} className={k === 1 ? s.sAccentFill : s.sBoxFill} />
      ))}
      <Label x={320} y={204} anchor="middle">command centre</Label>
      {/* centre to the variable message sign on its gantry */}
      <path d={centreToSign} className={s.sLine} data-draw pathLength={1} />
      <path d={centreToSign} className={s.sFlow} data-flow pathLength={1} />
      <path d="M482 246 V60 H604 V246" className={s.sLine} data-draw pathLength={1} />
      <rect x={494} y={72} width={98} height={44} className={s.sBoxFill} />
      <rect x={506} y={84} width={62} height={6} className={s.sAccentFill} />
      <rect x={506} y={98} width={40} height={6} className={s.sBar} />
      <Label x={543} y={140} anchor="middle">message sign</Label>
    </>
  );
}

function Software() {
  const bars = [120, 180, 90, 150, 60, 130];
  return (
    <>
      {[0, 1, 2].map((k) => (
        <g key={k} transform={`translate(${36 + k * 22} ${40 + k * 22})`}>
          <rect width={250} height={150} className={k === 2 ? s.sBoxFill : s.sBox} data-draw pathLength={1} />
          {k === 2 &&
            bars.map((w, i) => <rect key={i} x={20} y={24 + i * 20} width={w} height={6} className={i === 3 ? s.sAccentFill : s.sBar} />)}
        </g>
      ))}
      {/* branch graph */}
      <path d="M360 140 H600" className={s.sLine} data-draw pathLength={1} />
      <path d="M400 140 C430 140 430 80 460 80 H520 C550 80 550 140 580 140" className={s.sLine} data-draw pathLength={1} />
      <path d="M400 140 C430 140 430 80 460 80 H520 C550 80 550 140 580 140" className={s.sFlow} data-flow pathLength={1} />
      {[360, 400, 440, 500, 580, 600].map((x, i) => (
        <circle key={i} cx={x} cy={140} r={5} className={i === 4 ? s.sAccentFill : s.sNode} />
      ))}
      {[460, 520].map((x) => (
        <circle key={x} cx={x} cy={80} r={5} className={s.sNode} />
      ))}
      <Label x={360} y={176}>main</Label>
      <Label x={460} y={64}>feature</Label>
      <Label x={600} y={176} anchor="end">merge</Label>
    </>
  );
}

function Ai() {
  const layers = [4, 6, 6, 3];
  const xs = [90, 240, 390, 540];
  const pos = (l: number, i: number) => {
    const n = layers[l];
    return [xs[l], H / 2 + (i - (n - 1) / 2) * 38] as const;
  };
  const links: [number, number, number, number][] = [];
  layers.slice(0, -1).forEach((n, l) => {
    for (let a = 0; a < n; a++) for (let b = 0; b < layers[l + 1]; b++) links.push([l, a, l + 1, b]);
  });
  const hot = new Set(['0-1-1-2', '1-2-2-3', '2-3-3-1']);
  return (
    <>
      {links.map(([l, a, l2, b]) => {
        const [x1, y1] = pos(l, a);
        const [x2, y2] = pos(l2, b);
        const key = `${l}-${a}-${l2}-${b}`;
        return <path key={key} d={`M${x1} ${y1} L${x2} ${y2}`} className={hot.has(key) ? s.sFlowSolid : s.sFaint} data-draw pathLength={1} />;
      })}
      {[...hot].map((key) => {
        const [l, a, l2, b] = key.split('-').map(Number);
        const [x1, y1] = pos(l, a);
        const [x2, y2] = pos(l2, b);
        return <path key={`f${key}`} d={`M${x1} ${y1} L${x2} ${y2}`} className={s.sFlow} data-flow pathLength={1} />;
      })}
      {layers.map((n, l) =>
        Array.from({ length: n }, (_, i) => {
          const [x, y] = pos(l, i);
          const on = (l === 0 && i === 1) || (l === 1 && i === 2) || (l === 2 && i === 3) || (l === 3 && i === 1);
          return <circle key={`${l}-${i}`} cx={x} cy={y} r={7} className={on ? s.sAccentFill : s.sNodeHollow} />;
        }),
      )}
      <Label x={90} y={262} anchor="middle">input</Label>
      <Label x={315} y={262} anchor="middle">hidden layers</Label>
      <Label x={540} y={262} anchor="middle">output</Label>
    </>
  );
}

function Cloud() {
  const heights = [3, 5, 2, 4, 6];
  return (
    <>
      <rect x={60} y={30} width={520} height={34} className={s.sBox} data-draw pathLength={1} />
      <Label x={320} y={52} anchor="middle">load balancer</Label>
      {heights.map((h, c) => {
        const x = 80 + c * 102;
        return (
          <g key={c}>
            <path d={`M${320} 64 L${x + 38} 96`} className={s.sFaint} data-draw pathLength={1} />
            {Array.from({ length: h }, (_, r) => (
              <rect key={r} x={x} y={232 - r * 26} width={76} height={20} className={c === 4 && r >= 4 ? s.sAccentFill : s.sBox} data-draw pathLength={1} />
            ))}
          </g>
        );
      })}
      <path d="M60 256 H580" className={s.sLine} data-draw pathLength={1} />
      <path d={`M320 64 L${80 + 4 * 102 + 38} 96`} className={s.sFlow} data-flow pathLength={1} />
      <Label x={588} y={270} anchor="end">containers scale with demand</Label>
    </>
  );
}

function Infrastructure() {
  return (
    <>
      {[0, 1, 2].map((r) => {
        const x = 70 + r * 180;
        return (
          <g key={r}>
            <rect x={x} y={24} width={140} height={236} className={s.sBox} data-draw pathLength={1} />
            {Array.from({ length: 10 }, (_, u) => (
              <g key={u}>
                <rect x={x + 12} y={36 + u * 22} width={116} height={14} className={s.sUnit} />
                <circle cx={x + 118} cy={43 + u * 22} r={2.6} className={r === 1 && u === 4 ? s.sAccentFill : s.sLed} data-led={r === 1 && u === 4 ? 'hot' : undefined} />
              </g>
            ))}
          </g>
        );
      })}
      <path d="M140 24 V8 H500 V24" className={s.sFlow} data-flow pathLength={1} />
      <Label x={320} y={276} anchor="middle">racks · power · cooling · storage</Label>
    </>
  );
}

function Security() {
  const sizes = [220, 160, 100];
  return (
    <>
      {sizes.map((sz, i) => (
        <rect key={sz} x={320 - sz / 2} y={140 - sz / 2 + 10} width={sz} height={sz - 20} rx={8} className={i === 2 ? s.sLine : s.sFaintBox} data-draw pathLength={1} />
      ))}
      <rect x={300} y={128} width={40} height={30} rx={3} className={s.sAccentFill} />
      <path d="M308 128 V116 A12 12 0 0 1 332 116 V128" className={s.sLine} data-draw pathLength={1} />
      <circle cx={320} cy={150} r={118} className={s.sFlow} data-flow pathLength={1} />
      {[
        ['identity', 70, 60],
        ['network', 70, 230],
        ['endpoint', 570, 60],
        ['data', 570, 230],
      ].map(([t, x, y]) => (
        <g key={t as string}>
          <circle cx={x as number} cy={(y as number) - 4} r={4} className={s.sNode} />
          <Label x={x as number} y={(y as number) + 16} anchor="middle">
            {t}
          </Label>
        </g>
      ))}
    </>
  );
}

function Network() {
  const nodes: [number, number][] = [
    [60, 140], [170, 60], [170, 220], [300, 140], [420, 60], [420, 220], [540, 100], [580, 200],
  ];
  const links: [number, number][] = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 6], [5, 7], [6, 7], [1, 4], [2, 5]];
  const route = 'M60 140 L170 60 L300 140 L420 220 L580 200';
  return (
    <>
      {links.map(([a, b]) => (
        <path key={`${a}-${b}`} d={`M${nodes[a][0]} ${nodes[a][1]} L${nodes[b][0]} ${nodes[b][1]}`} className={s.sFaint} data-draw pathLength={1} />
      ))}
      <path d={route} className={s.sFlowSolid} data-draw pathLength={1} />
      <path d={route} className={s.sFlow} data-flow pathLength={1} />
      {nodes.map(([x, y], i) => (
        <rect key={i} x={x - 9} y={y - 9} width={18} height={18} className={i === 0 || i === 7 ? s.sAccentFill : s.sBoxFill} />
      ))}
      <Label x={60} y={176} anchor="middle">site A</Label>
      <Label x={580} y={236} anchor="middle">site B</Label>
    </>
  );
}

function Database() {
  return (
    <>
      <g>
        <rect x={40} y={50} width={300} height={180} className={s.sBox} data-draw pathLength={1} />
        {Array.from({ length: 5 }, (_, r) => (
          <path key={r} d={`M40 ${86 + r * 36} H340`} className={s.sFaint} data-draw pathLength={1} />
        ))}
        {[120, 220].map((x) => (
          <path key={x} d={`M${x} 50 V230`} className={s.sFaint} data-draw pathLength={1} />
        ))}
        <rect x={41} y={123} width={298} height={34} className={s.sAccentSoft} />
        <Label x={52} y={74}>id</Label>
        <Label x={132} y={74}>record</Label>
        <Label x={232} y={74}>updated</Label>
      </g>
      <path d="M350 140 H440" className={s.sFlow} data-flow pathLength={1} />
      <path d="M350 140 H440" className={s.sFaint} data-draw pathLength={1} />
      {[0, 1].map((k) => (
        <g key={k} transform={`translate(${460 + k * 80} ${70 + k * 30})`}>
          {[0, 1, 2].map((d) => (
            <ellipse key={d} cx={30} cy={d * 34} rx={30} ry={9} className={s.sLine} data-draw pathLength={1} />
          ))}
          <path d="M0 0 V68 M60 0 V68" className={s.sLine} data-draw pathLength={1} />
          <ellipse cx={30} cy={68} rx={30} ry={9} className={k === 0 ? s.sAccentStroke : s.sLine} />
        </g>
      ))}
      <Label x={490} y={196} anchor="middle">primary</Label>
      <Label x={570} y={226} anchor="middle">replica</Label>
    </>
  );
}

function Enterprise() {
  const mods = ['Finance', 'Operations', 'Sales', 'People', 'Inventory'];
  return (
    <>
      <path d="M40 140 H600" className={s.sLine} data-draw pathLength={1} />
      <path d="M40 140 H600" className={s.sFlow} data-flow pathLength={1} />
      <Label x={40} y={160}>integration layer</Label>
      {mods.map((m, i) => {
        const x = 64 + i * 112;
        const top = i % 2 === 0;
        const y = top ? 46 : 184;
        return (
          <g key={m}>
            <path d={`M${x + 44} ${top ? y + 48 : y} V140`} className={s.sFaint} data-draw pathLength={1} />
            <rect x={x} y={y} width={88} height={48} className={i === 1 ? s.sAccentBox : s.sBox} data-draw pathLength={1} />
            <Label x={x + 44} y={y + 28} anchor="middle">
              {m}
            </Label>
            <circle cx={x + 44} cy={140} r={4} className={i === 1 ? s.sAccentFill : s.sNode} />
          </g>
        );
      })}
    </>
  );
}

function Hardware() {
  const pins = Array.from({ length: 9 }, (_, i) => i);
  return (
    <>
      <rect x={240} y={60} width={160} height={160} className={s.sBox} data-draw pathLength={1} />
      <rect x={272} y={92} width={96} height={96} className={s.sBoxFill} />
      <rect x={300} y={120} width={40} height={40} className={s.sAccentFill} />
      {pins.map((i) => {
        const o = 76 + i * 16;
        return (
          <g key={i}>
            <path d={`M240 ${o} H228`} className={s.sLine} />
            <path d={`M400 ${o} H412`} className={s.sLine} />
            <path d={`M${o + 164} 60 V48`} className={s.sLine} />
            <path d={`M${o + 164} 220 V232`} className={s.sLine} />
          </g>
        );
      })}
      <path d="M228 108 H160 V40 H60" className={s.sLine} data-draw pathLength={1} />
      <path d="M228 172 H130 V240 H60" className={s.sLine} data-draw pathLength={1} />
      <path d="M412 124 H500 V60 H590" className={s.sLine} data-draw pathLength={1} />
      <path d="M412 188 H470 V240 H590" className={s.sLine} data-draw pathLength={1} />
      <path d="M412 124 H500 V60 H590" className={s.sFlow} data-flow pathLength={1} />
      <path d="M228 172 H130 V240 H60" className={s.sFlow} data-flow pathLength={1} />
      <Label x={60} y={30}>memory</Label>
      <Label x={60} y={262}>storage</Label>
      <Label x={590} y={50} anchor="end">network</Label>
      <Label x={590} y={262} anchor="end">display</Label>
    </>
  );
}

function Consulting() {
  const stops = [
    [70, 'Assess'],
    [210, 'Plan'],
    [350, 'Decide'],
    [490, 'Deliver'],
  ] as const;
  return (
    <>
      <path d="M40 200 H600" className={s.sFaint} data-draw pathLength={1} />
      <path d="M70 200 C140 200 150 90 210 90 S300 160 350 140 S440 60 490 70 S570 110 600 100" className={s.sLine} data-draw pathLength={1} />
      <path d="M70 200 C140 200 150 90 210 90 S300 160 350 140 S440 60 490 70 S570 110 600 100" className={s.sFlow} data-flow pathLength={1} />
      {stops.map(([x, t], i) => (
        <g key={t}>
          <path d={`M${x} 200 V214`} className={s.sLine} />
          {i === 2 ? (
            <rect x={x - 9} y={131} width={18} height={18} transform={`rotate(45 ${x} 140)`} className={s.sAccentFill} />
          ) : (
            <circle cx={x} cy={i === 0 ? 200 : i === 1 ? 90 : 70} r={6} className={s.sNode} />
          )}
          <Label x={x} y={236} anchor="middle">
            {`0${i + 1} ${t}`}
          </Label>
        </g>
      ))}
      <Label x={40} y={30}>now</Label>
      <Label x={600} y={30} anchor="end">next</Label>
    </>
  );
}

const DRAWINGS: Record<SchematicKind, () => ReactNode> = {
  its: Its,
  software: Software,
  ai: Ai,
  cloud: Cloud,
  infrastructure: Infrastructure,
  security: Security,
  network: Network,
  database: Database,
  enterprise: Enterprise,
  hardware: Hardware,
  consulting: Consulting,
};

export function Schematic({ kind, title }: { kind: SchematicKind; title: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const Drawing = DRAWINGS[kind];

  useInViewOnce(ref, (svg) => {
    if (prefersReducedMotion()) return;
    const q = gsap.utils.selector(svg);
    const tween = gsap.fromTo(q('[data-draw]'), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: 'power3.inOut', stagger: 0.02 });
    return () => tween.kill();
  }, 0.25);

  useVisibleLoop(ref, () => {
    const q = gsap.utils.selector(ref.current!);
    const flows = q('[data-flow]').map((el, i) =>
      gsap.fromTo(el, { strokeDashoffset: 1 }, { strokeDashoffset: -0.12, duration: 2.6 + i * 0.4, ease: 'none', repeat: -1, delay: i * 0.3, paused: true }),
    );
    const led = q('[data-led="hot"]').map((el) => gsap.to(el, { opacity: 0.2, duration: 0.6, repeat: -1, yoyo: true, ease: 'steps(1)', paused: true }));
    return [...flows, ...led];
  });

  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className={s.schematic} role="img" aria-label={`Schematic illustration: ${title}`}>
      <Drawing />
    </svg>
  );
}
