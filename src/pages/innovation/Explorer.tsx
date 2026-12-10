import { useEffect, useRef } from 'react';
import { brand } from '@/design-system/tokens';
import { canUseRichPointer, prefersReducedMotion } from '@/lib/motion/capabilities';
import type { ExplorerMode } from '@/config/pages/innovation';
import s from './InnovationPage.module.css';

/**
 * Innovation explorer: one 2D canvas whose ~240 particles re-form for each
 * topic (network, pipeline, orbits, code, alignment, flow field, modules).
 * Particles ease between formations, so changing topic is a morph, not a cut.
 * The pointer pushes particles aside. Loop runs only while visible; with
 * reduced motion each formation is drawn once, statically.
 */

const N = 240;
type P = { x: number; y: number; tx: number; ty: number; seed: number };

type Formation = (i: number, t: number, w: number, h: number, p: P) => [number, number];

const rand = (i: number, k = 1) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

const FORMATIONS: Record<ExplorerMode, Formation> = {
  // Layered network: four columns of nodes
  ai: (i, t, w, h) => {
    const layers = [5, 8, 8, 4];
    const total = layers.reduce((a, b) => a + b, 0);
    const node = i % total;
    let l = 0;
    let acc = 0;
    while (node >= acc + layers[l]) acc += layers[l++];
    const k = node - acc;
    const cx = w * (0.18 + l * 0.21);
    const cy = h / 2 + (k - (layers[l] - 1) / 2) * (h * 0.1);
    const ring = Math.floor(i / total);
    const a = rand(i) * Math.PI * 2 + t * 0.6;
    const r = ring === 0 ? 0 : 3 + ring * 1.6;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  },
  // Three lanes flowing through four stations
  automation: (i, t, w, h) => {
    const lane = i % 3;
    const speed = 0.04 + rand(i, 2) * 0.03;
    const u = (rand(i, 3) + t * speed) % 1;
    const y = h * (0.34 + lane * 0.16);
    const station = Math.floor(u * 4);
    const local = u * 4 - station;
    const slow = local > 0.4 && local < 0.6 ? 0 : 1; // packets gather at stations
    return [w * (0.08 + u * 0.84), y + (1 - slow) * (rand(i, 4) - 0.5) * 18];
  },
  // Concentric orbits at different speeds
  emerging: (i, t, w, h) => {
    const ring = i % 5;
    const r = Math.min(w, h) * (0.1 + ring * 0.08);
    const a = rand(i) * Math.PI * 2 + t * (0.5 - ring * 0.08) * (ring % 2 ? 1 : -1);
    return [w / 2 + Math.cos(a) * r * 1.35, h / 2 + Math.sin(a) * r];
  },
  // Lines of "code" with a scanning cursor
  research: (i, _t, w, h) => {
    const rows = 14;
    const row = i % rows;
    const indent = [0, 1, 2, 2, 1, 2, 3, 3, 2, 1, 1, 2, 1, 0][row];
    const len = 0.18 + rand(row, 5) * 0.5;
    const k = Math.floor(i / rows) / (N / rows);
    return [w * (0.12 + indent * 0.05 + k * len), h * (0.14 + row * 0.052)];
  },
  // Scattered points aligning into a grid behind a sweeping line
  transformation: (i, t, w, h) => {
    const cols = 20;
    const gx = w * (0.1 + ((i % cols) / (cols - 1)) * 0.8);
    const gy = h * (0.18 + (Math.floor(i / cols) / (N / cols - 1)) * 0.64);
    const sweep = ((t * 0.12) % 1.3) - 0.15;
    const aligned = gx / w < sweep;
    if (aligned) return [gx, gy];
    return [w * (0.1 + rand(i, 6) * 0.8), h * (0.15 + rand(i, 7) * 0.7)];
  },
  // Free flow through a smooth field
  exploration: (_i, t, w, h, p) => {
    const nx = p.x / w;
    const ny = p.y / h;
    const a = Math.sin(nx * 6 + t * 0.4) + Math.cos(ny * 5 - t * 0.3) + p.seed;
    let x = p.x + Math.cos(a) * 1.6;
    let y = p.y + Math.sin(a) * 1.6;
    if (x < w * 0.05) x = w * 0.95;
    if (x > w * 0.95) x = w * 0.05;
    if (y < h * 0.08) y = h * 0.92;
    if (y > h * 0.92) y = h * 0.08;
    return [x, y];
  },
  // Modules assembling into a stack
  future: (i, t, w, h) => {
    const mod = i % 9;
    const col = mod % 3;
    const row = Math.floor(mod / 3);
    const size = Math.min(w, h) * 0.18;
    const k = Math.floor(i / 9);
    const per = Math.ceil(N / 9);
    const edge = (k / per) * 4;
    const side = Math.floor(edge);
    const f = edge - side;
    const local = [
      [f, 0],
      [1, f],
      [1 - f, 1],
      [0, 1 - f],
    ][side % 4];
    const breathe = Math.sin(t * 0.8 + mod) * 3;
    const ox = w / 2 + (col - 1) * (size + 16 + breathe) - size / 2;
    const oy = h / 2 + (row - 1) * (size + 16 + breathe) - size / 2;
    return [ox + local[0] * size, oy + local[1] * size];
  },
};

export function Explorer({ mode }: { mode: ExplorerMode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modeRef = useRef(mode);
  const redraw = useRef<() => void>(() => {});
  modeRef.current = mode;

  useEffect(() => {
    redraw.current();
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = prefersReducedMotion();
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = false;
    let t = 0;
    let last = performance.now();
    const pointer = { x: -9999, y: -9999 };
    const pts: P[] = Array.from({ length: N }, (_, i) => ({ x: rand(i, 8) * 600, y: rand(i, 9) * 400, tx: 0, ty: 0, seed: rand(i, 10) * 2 }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduced) snapAndDraw();
    };

    const decorate = (m: ExplorerMode) => {
      ctx.lineWidth = 1;
      if (m === 'ai') {
        // links between neighbouring layers
        ctx.strokeStyle = 'rgba(236,232,225,0.08)';
        const layers = [5, 8, 8, 4];
        const xs = layers.map((_, l) => w * (0.18 + l * 0.21));
        ctx.beginPath();
        layers.slice(0, -1).forEach((n, l) => {
          for (let a = 0; a < n; a++)
            for (let b = 0; b < layers[l + 1]; b++) {
              ctx.moveTo(xs[l], h / 2 + (a - (n - 1) / 2) * h * 0.1);
              ctx.lineTo(xs[l + 1], h / 2 + (b - (layers[l + 1] - 1) / 2) * h * 0.1);
            }
        });
        ctx.stroke();
      } else if (m === 'automation') {
        ctx.strokeStyle = 'rgba(236,232,225,0.25)';
        for (let k = 0; k < 4; k++) {
          const x = w * (0.08 + (k + 0.5) * 0.21);
          ctx.strokeRect(x - 22, h * 0.26, 44, h * 0.48);
        }
      } else if (m === 'emerging') {
        ctx.strokeStyle = 'rgba(236,232,225,0.08)';
        for (let ring = 0; ring < 5; ring++) {
          const r = Math.min(w, h) * (0.1 + ring * 0.08);
          ctx.beginPath();
          ctx.ellipse(w / 2, h / 2, r * 1.35, r, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (m === 'research') {
        const row = Math.floor((t * 1.5) % 14);
        ctx.fillStyle = brand.ignition;
        ctx.fillRect(w * 0.08, h * (0.14 + row * 0.052) - 6, 3, 12);
      } else if (m === 'transformation') {
        const sweep = ((t * 0.12) % 1.3) - 0.15;
        ctx.strokeStyle = brand.ignition;
        ctx.beginPath();
        ctx.moveTo(sweep * w, h * 0.1);
        ctx.lineTo(sweep * w, h * 0.9);
        ctx.stroke();
      }
    };

    const step = (dt: number) => {
      const m = modeRef.current;
      const f = FORMATIONS[m];
      const ease = m === 'exploration' ? 1 : Math.min(1, dt * 3.2);
      for (let i = 0; i < N; i++) {
        const p = pts[i];
        const [tx, ty] = f(i, t, w, h, p);
        p.x += (tx - p.x) * ease;
        p.y += (ty - p.y) * ease;
        // pointer pushes particles aside
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 6400) {
          const k = (1 - d2 / 6400) * 14;
          const d = Math.sqrt(d2) || 1;
          p.x += (dx / d) * k;
          p.y += (dy / d) * k;
        }
      }
    };

    const draw = () => {
      const m = modeRef.current;
      ctx.clearRect(0, 0, w, h);
      decorate(m);
      for (let i = 0; i < N; i++) {
        const p = pts[i];
        const hot = i % 37 === 0;
        ctx.fillStyle = hot ? brand.ignition : 'rgba(236,232,225,0.78)';
        const size = hot ? 3.5 : 2;
        ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size);
      }
    };

    function snapAndDraw() {
      const f = FORMATIONS[modeRef.current];
      // exploration has no fixed formation: settle a few steps
      for (let i = 0; i < N; i++) {
        const [tx, ty] = f(i, t, w, h, pts[i]);
        pts[i].x = tx;
        pts[i].y = ty;
      }
      draw();
    }
    redraw.current = () => {
      if (reduced) snapAndDraw();
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      step(dt);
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
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };
    const rich = canUseRichPointer() && !reduced;
    if (rich) {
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
      ref={canvasRef}
      className={s.explorerCanvas}
      role="img"
      aria-label="Abstract particle visualisation that re-forms for each topic; illustrative only."
      data-cursor-label="Explore"
    />
  );
}
