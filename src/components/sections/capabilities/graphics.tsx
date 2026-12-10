import { useEffect, useRef, useState } from 'react';
import { gsap, useGSAP } from '@/lib/motion/gsap';
import { drawStrokes } from '@/lib/motion/reveals';
import { canUseRichPointer, prefersReducedMotion } from '@/lib/motion/capabilities';
import { brand, media } from '@/design-system/tokens';
import s from './Categories.module.css';

/* ==========================================================================
   02 — AI & Automation: live procedural data field (Canvas 2D)
   A grid of square "cells" driven by a layered wave field; pointer movement
   sends Ignition activation waves through it. Renders only while visible.
   ========================================================================== */
export function DataPatternCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = prefersReducedMotion();
    const GAP = 15;
    let w = 0;
    let h = 0;
    let cols = 0;
    let rows = 0;
    let raf = 0;
    let visible = false;
    let t = 7.3; // fixed phase for the static (reduced-motion) frame
    let last = performance.now();
    const waves: { x: number; y: number; born: number }[] = [];
    const pointer = { x: -999, y: -999, inside: false };
    let lastWave = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / GAP);
      rows = Math.ceil(h / GAP);
      draw();
    };

    const field = (cx: number, cy: number) =>
      (Math.sin(cx * 0.21 + t * 0.55) * Math.cos(cy * 0.17 - t * 0.42) +
        Math.sin((cx + cy) * 0.09 + t * 0.3) * 0.6 +
        Math.cos(Math.hypot(cx - cols * 0.62, cy - rows * 0.4) * 0.28 - t * 0.9) * 0.5) /
        2.1 *
        0.5 +
      0.5;

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const now = t;
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          let v = field(i, j);
          const x = i * GAP + GAP / 2;
          const y = j * GAP + GAP / 2;
          // pointer: gentle lift near the pointer + expanding activation rings
          let ign = 0;
          if (pointer.inside) {
            const d = Math.hypot(x - pointer.x, y - pointer.y);
            v += Math.max(0, 1 - d / 140) * 0.35;
          }
          for (const wv of waves) {
            const age = now - wv.born;
            const radius = age * 220;
            const d = Math.hypot(x - wv.x, y - wv.y);
            const ring = Math.exp(-((d - radius) ** 2) / 260) * Math.max(0, 1 - age / 1.6);
            ign = Math.max(ign, ring);
          }
          v = Math.min(1, v);
          const size = 1 + v * v * 6.5;
          if (ign > 0.2 || v > 0.965) {
            ctx.globalAlpha = Math.min(1, 0.45 + ign);
            ctx.fillStyle = brand.ignition;
          } else {
            ctx.globalAlpha = 0.12 + v * 0.75;
            ctx.fillStyle = brand.bone;
          }
          ctx.fillRect(x - size / 2, y - size / 2, size, size);
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = (time: number) => {
      const dt = Math.min(0.05, (time - last) / 1000);
      last = time;
      t += dt;
      for (let k = waves.length - 1; k >= 0; k--) if (t - waves[k].born > 1.6) waves.splice(k, 1);
      // idle: occasional autonomous activation so the field never looks static
      if (!pointer.inside && t - lastWave > 2.4) {
        waves.push({ x: w * (0.2 + Math.random() * 0.6), y: h * (0.2 + Math.random() * 0.6), born: t });
        lastWave = t;
      }
      draw();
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
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.inside = true;
      if (t - lastWave > 0.35) {
        waves.push({ x: pointer.x, y: pointer.y, born: t });
        lastWave = t;
      }
    };
    const onLeave = () => (pointer.inside = false);
    const rich = canUseRichPointer();
    if (rich && !reduced) {
      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerleave', onLeave);
    }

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
    <canvas
      ref={ref}
      className={s.aiCanvas}
      role="img"
      aria-label="Animated field of data points; activation waves spread through it in orange."
    />
  );
}

/* ==========================================================================
   04 — Cybersecurity: defence-in-depth layers (SVG)
   ========================================================================== */
const LAYERS = [
  { size: 560, label: 'Perimeter' },
  { size: 430, label: 'Network' },
  { size: 300, label: 'Systems' },
  { size: 170, label: 'Data' },
];

export function SecurityLayers() {
  const ref = useRef<SVGSVGElement>(null);
  const C = 300;

  useGSAP(
    () => {
      const svg = ref.current!;
      const q = gsap.utils.selector(svg);
      const mm = gsap.matchMedia();
      mm.add(media.motionOK, () => {
        // Lock-in: perimeters converge from outside, strokes draw closed
        gsap.fromTo(
          q('[data-layer]'),
          { scale: 1.35, opacity: 0, transformOrigin: '50% 50%' },
          {
            scale: 1,
            opacity: 1,
            duration: 1.5,
            ease: 'expo.out',
            stagger: 0.14,
            clearProps: 'transform,opacity', // hand back to CSS hover transforms
            scrollTrigger: { trigger: svg, start: 'top 75%', once: true },
          },
        );
        drawStrokes(q('[data-layer-path]'), { trigger: svg, start: 'top 75%', stagger: 0.14 });
        // A packet crosses the perimeters toward the protected core, on a loop
        const packet = q('[data-sec-packet]')[0];
        const tl = gsap
          .timeline({ repeat: -1, paused: true, repeatDelay: 0.6 })
          .fromTo(packet, { attr: { y: 6 }, opacity: 0 }, { attr: { y: C - 4 - 70 }, opacity: 1, duration: 1.8, ease: 'power2.inOut' })
          .to(packet, { opacity: 0, duration: 0.3 });
        const scan = gsap.fromTo(
          q('[data-scan]'),
          { attr: { y1: 20, y2: 20 } },
          { attr: { y1: 580, y2: 580 }, duration: 4.5, ease: 'none', repeat: -1, paused: true },
        );
        gsap.timeline({
          scrollTrigger: {
            trigger: svg,
            start: 'top bottom',
            end: 'bottom top',
            onToggle: (self) => {
              if (self.isActive) {
                tl.play();
                scan.play();
              } else {
                tl.pause();
                scan.pause();
              }
            },
          },
        });
      });
    },
    { scope: ref },
  );

  return (
    <svg
      ref={ref}
      viewBox="0 0 600 600"
      className={s.secSvg}
      role="img"
      aria-label="Diagram: nested security layers — perimeter, network, systems and data — protecting a central core."
    >
      <defs>
        <clipPath id="sec-clip">
          <rect x="20" y="20" width="560" height="560" />
        </clipPath>
      </defs>
      <line data-scan x1="20" x2="580" y1="20" y2="20" className={s.secScan} clipPath="url(#sec-clip)" />
      {LAYERS.map((L, i) => {
        const o = C - L.size / 2;
        const gate = 28;
        // perimeter with a gate in the top edge where the conduit passes
        const d = `M${C + gate / 2} ${o} H${o + L.size} V${o + L.size} H${o} V${o} H${C - gate / 2}`;
        return (
          <g key={L.label} data-layer className={s.secLayer} style={{ ['--i' as string]: i }}>
            <path d={d} pathLength={1} className={s.secPath} data-layer-path />
            <text x={o + 12} y={o + 22} className={s.secLabel}>
              <tspan className={s.secLabelIndex}>0{i + 1}</tspan> {L.label}
            </text>
          </g>
        );
      })}
      {/* conduit through the gates */}
      <line x1={C} y1={6} x2={C} y2={C - 70} className={s.secConduit} />
      <rect data-sec-packet x={C - 4} y={6} width={8} height={8} className={s.secPacket} />
      {/* protected core: a small node cluster */}
      <g className={s.secCore}>
        {[
          [C - 40, C - 18],
          [C + 38, C - 26],
          [C - 30, C + 34],
          [C + 34, C + 30],
        ].map(([x, y], k) => (
          <g key={k}>
            <line x1={C} y1={C} x2={x} y2={y} className={s.secCoreLink} />
            <rect x={x - 4} y={y - 4} width={8} height={8} className={s.secNode} transform={`rotate(45 ${x} ${y})`} />
          </g>
        ))}
        <rect x={C - 7} y={C - 7} width={14} height={14} className={s.secCoreNode} />
      </g>
    </svg>
  );
}

/* ==========================================================================
   05 — Enterprise: connected business systems workflow (SVG)
   ========================================================================== */
type Mod = { id: string; label: string; x: number; y: number; w?: number };
const MODS: Mod[] = [
  { id: 'commerce', label: 'Commerce', x: 30, y: 30 },
  { id: 'customers', label: 'Customers', x: 285, y: 30 },
  { id: 'analytics', label: 'Analytics', x: 540, y: 30 },
  { id: 'finance', label: 'Finance', x: 30, y: 370 },
  { id: 'inventory', label: 'Inventory', x: 285, y: 370 },
  { id: 'operations', label: 'Operations', x: 540, y: 370 },
];
const MW = 150;
const MH = 60;
const HUB = { x: 210, y: 195, w: 300, h: 70 };

function route(m: Mod) {
  const cx = m.x + MW / 2;
  const top = m.y < HUB.y;
  const y0 = top ? m.y + MH : m.y;
  const yHub = top ? HUB.y : HUB.y + HUB.h;
  const midY = (y0 + yHub) / 2;
  const hx = Math.min(Math.max(cx, HUB.x + 30), HUB.x + HUB.w - 30);
  return `M${cx} ${y0} V${midY} H${hx} V${yHub}`;
}

export function WorkflowDiagram() {
  const ref = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<string | null>(null);

  useGSAP(
    () => {
      const svg = ref.current!;
      const q = gsap.utils.selector(svg);
      const mm = gsap.matchMedia();
      mm.add(media.motionOK, () => {
        // Sequential flow: modules open one after another, then their routes draw
        const tl = gsap.timeline({ scrollTrigger: { trigger: svg, start: 'top 75%', once: true } });
        tl.fromTo(q('[data-hub]'), { clipPath: 'inset(0% 50% 0% 50%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'expo.inOut' });
        q('[data-mod]').forEach((m, i) => {
          tl.fromTo(m, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, ease: 'expo.inOut' }, 0.35 + i * 0.12);
        });
        tl.fromTo(
          q('[data-route]'),
          { strokeDasharray: 1, strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut', stagger: 0.1 },
          0.8,
        );
        // Packets flow along every route into the hub, on a loop while visible
        const flows = q('[data-flow]').map((p, i) =>
          gsap.fromTo(
            p,
            { strokeDashoffset: 0.06 },
            { strokeDashoffset: -1, duration: 2.2, ease: 'none', repeat: -1, delay: i * 0.37, paused: true },
          ),
        );
        gsap.timeline({
          scrollTrigger: {
            trigger: svg,
            start: 'top bottom',
            end: 'bottom top',
            onToggle: (self) => flows.forEach((f) => (self.isActive ? f.play() : f.pause())),
          },
        });
      });
    },
    { scope: ref },
  );

  return (
    <svg
      ref={ref}
      viewBox="0 0 720 460"
      className={`${s.flowSvg} ${hover ? s.flowHasHover : ''}`}
      role="img"
      aria-label="Diagram: commerce, customers, analytics, finance, inventory and operations systems connected through a central ERP."
      onPointerLeave={() => setHover(null)}
    >
      {MODS.map((m) => (
        <g key={`r-${m.id}`} className={hover === m.id ? s.flowActive : undefined}>
          <path d={route(m)} pathLength={1} className={s.flowRoute} data-route />
          <path d={route(m)} pathLength={1} className={s.flowPacket} data-flow />
        </g>
      ))}
      <g data-hub className={s.flowHub}>
        <rect x={HUB.x} y={HUB.y} width={HUB.w} height={HUB.h} />
        <text x={HUB.x + 18} y={HUB.y + 30} className={s.flowHubIndex}>
          Core
        </text>
        <text x={HUB.x + 18} y={HUB.y + 52} className={s.flowHubLabel}>
          Enterprise Resource Planning
        </text>
      </g>
      {MODS.map((m) => (
        <g
          key={m.id}
          data-mod
          className={`${s.flowMod} ${hover === m.id ? s.flowActive : ''}`}
          onPointerEnter={() => setHover(m.id)}
          data-cursor-label="Trace"
        >
          <rect x={m.x} y={m.y} width={MW} height={MH} />
          <text x={m.x + 14} y={m.y + 36} className={s.flowLabel}>
            {m.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   07 — Consulting: plan · implement · manage engagement timeline (HTML)
   ========================================================================== */
const PHASES = [
  { key: 'Plan', start: 0, span: 5, services: ['IT Consultancy', 'Digital Transformation'] },
  { key: 'Implement', start: 3, span: 6, services: ['Project Management', 'Technology Outsourcing'] },
  { key: 'Manage', start: 7, span: 5, services: ['Technical Support', 'BPO Services'] },
];

export function ConsultingTimeline() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current!;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();
      mm.add(media.motionOK, () => {
        // Bars draw left → right with scroll, like a plan being laid out
        q('[data-bar]').forEach((bar, i) => {
          gsap.fromTo(
            bar,
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: 'none',
              scrollTrigger: { trigger: el, start: `top ${78 - i * 8}%`, end: `top ${42 - i * 8}%`, scrub: 0.6 },
            },
          );
        });
        gsap.fromTo(
          q('[data-milestone]'),
          { scale: 0 },
          { scale: 1, ease: 'expo.out', duration: 0.6, stagger: 0.15, scrollTrigger: { trigger: el, start: 'top 30%', toggleActions: 'play none none reverse' } },
        );
        gsap.fromTo(
          q('[data-tick]'),
          { opacity: 0 },
          { opacity: 1, stagger: 0.03, duration: 0.3, scrollTrigger: { trigger: el, start: 'top 80%', once: true } },
        );
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={s.timeline} role="list" aria-label="How we engage: plan, implement, manage">
      <div className={s.tlScale} aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} className={s.tlTick} data-tick>
            {String(i + 1).padStart(2, '0')}
          </span>
        ))}
      </div>
      {PHASES.map((p, i) => (
        <div key={p.key} className={s.tlRow} role="listitem">
          <div className={s.tlLabel}>
            <span className="t-index">0{i + 1}</span>
            <span className={s.tlPhase}>{p.key}</span>
          </div>
          <div className={s.tlTrack}>
            <span
              className={s.tlBarWrap}
              style={{ ['--start' as string]: p.start, ['--span' as string]: p.span }}
            >
              <span className={s.tlBar} data-bar />
              <span className={s.tlMilestone} data-milestone aria-hidden="true" />
            </span>
          </div>
          <ul role="list" className={s.tlServices}>
            {p.services.map((sv) => (
              <li key={sv}>{sv}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
