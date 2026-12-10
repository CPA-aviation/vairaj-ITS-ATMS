import { useEffect, useRef, useState } from 'react';
import { gsap } from '@/lib/motion/gsap';
import { canUseRichPointer, prefersReducedMotion } from '@/lib/motion/capabilities';
import { brand } from '@/design-system/tokens';
import { useInViewOnce, useVisibleLoop } from '@/lib/motion/inView';
import s from './Verticals.module.css';

/* ==========================================================================
   A — Process flow: intake → process → verify → deliver, packets moving
   ========================================================================== */
const STAGES = ['Intake', 'Process', 'Verify', 'Deliver'];
export function ProcessFlow() {
  const ref = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const W = 800;
  const SW = 128;
  const gap = (W - SW * 4) / 3;
  const x = (i: number) => i * (SW + gap);
  const lanes = [34, 60, 86];

  useInViewOnce(ref, (svg) => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(svg);
      gsap
        .timeline()
        .fromTo(q('[data-stage]'), { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'expo.inOut', stagger: 0.15 })
        .fromTo(q('[data-lane]'), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut', stagger: 0.05 }, 0.4);
    }, svg);
    return () => ctx.kill();
  });

  useVisibleLoop(ref, () =>
    gsap.utils.toArray<SVGPathElement>('[data-packet]', ref.current!).map((p, i) =>
      gsap.fromTo(p, { strokeDashoffset: 0.05 }, { strokeDashoffset: -1, duration: 3.2 + (i % 3) * 0.6, ease: 'none', repeat: -1, delay: i * 0.45, paused: true }),
    ),
  );

  return (
    <svg
      ref={ref}
      viewBox={`-1 -1 ${W + 2} 122`}
      className={`${s.flow} ${hover !== null ? s.flowHover : ''}`}
      role="img"
      aria-label="Diagram: work moving through intake, processing, verification and delivery stages."
      onPointerLeave={() => setHover(null)}
    >
      {lanes.map((y, li) => (
        <g key={li}>
          <path d={`M${SW} ${y} H${W - SW}`} pathLength={1} className={s.flowLane} data-lane />
          <path d={`M${SW} ${y} H${W - SW}`} pathLength={1} className={s.flowPacket} data-packet />
        </g>
      ))}
      {STAGES.map((label, i) => (
        <g
          key={label}
          data-stage
          className={`${s.flowStage} ${hover === i ? s.flowStageOn : ''}`}
          onPointerEnter={() => setHover(i)}
        >
          <rect x={x(i)} y={14} width={SW} height={92} />
          <text x={x(i) + 14} y={40} className={s.flowIndex}>
            0{i + 1}
          </text>
          <text x={x(i) + 14} y={86} className={s.flowLabel}>
            {label}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   B — Subtle network of connections over the conversation image
   ========================================================================== */
const NODES: [number, number][] = [
  [14, 18], [38, 9], [66, 15], [86, 28], [24, 44], [52, 36], [78, 52], [12, 72], [44, 66], [70, 84], [90, 74],
];
const LINKS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [0, 4], [1, 5], [4, 5], [5, 6], [3, 6], [4, 7], [5, 8], [7, 8], [8, 9], [6, 10], [9, 10],
];
export function PeopleNetwork({ active }: { active: number | null }) {
  const ref = useRef<SVGSVGElement>(null);
  useInViewOnce(ref, (svg) => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(svg);
      // Links grow from their first node (attr tween — dash-drawing is unreliable
      // with non-scaling strokes on a stretched viewBox)
      q('[data-link]').forEach((el, k) => {
        const [a, b] = LINKS[k];
        const [ax, ay] = NODES[a];
        const [bx, by] = NODES[b];
        gsap.fromTo(el, { attr: { d: `M${ax} ${ay} L${ax} ${ay}` } }, { attr: { d: `M${ax} ${ay} L${bx} ${by}` }, duration: 1.2, ease: 'power2.inOut', delay: k * 0.06 });
      });
      gsap.fromTo(q('[data-node]'), { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.6, ease: 'expo.out', stagger: 0.05, delay: 0.4 });
    }, svg);
    return () => ctx.kill();
  });
  // Highlight a different cluster for each hovered service
  const hot = active === null ? -1 : (active * 2) % NODES.length;
  return (
    <svg ref={ref} viewBox="0 0 100 100" preserveAspectRatio="none" className={s.people} aria-hidden="true">
      {LINKS.map(([a, b], k) => (
        <path
          key={k}
          d={`M${NODES[a][0]} ${NODES[a][1]} L${NODES[b][0]} ${NODES[b][1]}`}
          vectorEffect="non-scaling-stroke"
          className={`${s.peopleLink} ${a === hot || b === hot ? s.peopleLinkOn : ''}`}
          data-link
        />
      ))}
      {NODES.map(([x, y], i) => (
        <rect key={i} x={x - 0.9} y={y - 0.6} width={1.8} height={1.2} className={`${s.peopleNode} ${i === hot ? s.peopleNodeOn : ''}`} data-node />
      ))}
    </svg>
  );
}

/* ==========================================================================
   D — Experimental interface: a live family of parametric curves; the
   pointer re-tunes the frequencies. Readouts update like an instrument.
   ========================================================================== */
export function ResearchCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const readout = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = prefersReducedMotion();
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = false;
    let t = 1.2;
    let last = performance.now();
    let lastReadout = 0;
    const target = { a: 3, b: 2 };
    const cur = { a: 3, b: 2 };
    const CURVES = 22;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      // instrument grid
      ctx.strokeStyle = brand.bone;
      ctx.globalAlpha = 0.07;
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= 10; gx++) {
        ctx.beginPath();
        ctx.moveTo((gx / 10) * w, 0);
        ctx.lineTo((gx / 10) * w, h);
        ctx.stroke();
      }
      for (let gy = 0; gy <= 8; gy++) {
        ctx.beginPath();
        ctx.moveTo(0, (gy / 8) * h);
        ctx.lineTo(w, (gy / 8) * h);
        ctx.stroke();
      }
      const cx = w / 2;
      const cy = h / 2;
      const rx = w * 0.4;
      const ry = h * 0.38;
      for (let i = 0; i < CURVES; i++) {
        const delta = (i / CURVES) * Math.PI + t * 0.25;
        const hot = i === 7;
        ctx.globalAlpha = hot ? 1 : 0.1 + (i / CURVES) * 0.35;
        ctx.strokeStyle = hot ? brand.ignition : brand.bone;
        ctx.lineWidth = hot ? 1.6 : 1;
        ctx.beginPath();
        for (let k = 0; k <= 240; k++) {
          const u = (k / 240) * Math.PI * 2;
          const x = cx + Math.sin(cur.a * u + delta) * rx;
          const y = cy + Math.sin(cur.b * u) * ry;
          if (k === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const writeReadout = () => {
      if (!readout.current) return;
      readout.current.textContent = `a ${cur.a.toFixed(2)}   b ${cur.b.toFixed(2)}   δ ${((t * 0.25) % Math.PI).toFixed(2)} rad`;
    };

    const loop = (time: number) => {
      const dt = Math.min(0.05, (time - last) / 1000);
      last = time;
      t += dt;
      cur.a += (target.a - cur.a) * Math.min(1, dt * 2.2);
      cur.b += (target.b - cur.b) * Math.min(1, dt * 2.2);
      draw();
      if (time - lastReadout > 120) {
        writeReadout();
        lastReadout = time;
      }
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (reduced || raf || !visible || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(canvas);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVis);
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      target.a = 1 + ((e.clientX - r.left) / r.width) * 4;
      target.b = 1 + ((e.clientY - r.top) / r.height) * 3;
    };
    const onLeave = () => {
      target.a = 3;
      target.b = 2;
    };
    if (canUseRichPointer() && !reduced) {
      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerleave', onLeave);
    }
    writeReadout();
    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div className={s.research}>
      <canvas
        ref={ref}
        className={s.researchCanvas}
        role="img"
        aria-label="Animated family of parametric curves; moving across it changes their frequencies."
      />
      <div className={s.researchBar} aria-hidden="true">
        <span className={s.researchTag}>Experimental · parametric</span>
        <span ref={readout} className={s.researchReadout} />
      </div>
    </div>
  );
}
