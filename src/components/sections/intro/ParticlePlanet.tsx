import { useEffect, useRef } from 'react';
import s from './Intro.module.css';

const NS = 9000;
const NB = 26000;
const NH = 4200;
const N = NS + NB + NH;
const GAPS = [-0.25, -0.09, 0.09, 0.23];
const C0 = [255, 90, 31];
const C1 = [138, 56, 28];
const C2 = [23, 24, 27];

type WireDef = {
  rad: number;
  u: [number, number, number];
  v: [number, number, number];
  drift: number;
  pulseSpeed: number;
  phase: number;
  nodes: number[];
};

function makeWire(rad: number, tiltX: number, tiltZ: number, drift: number, pulseSpeed: number, phase: number, nodes: number[]): WireDef {
  const cx = Math.cos(tiltX);
  const sx = Math.sin(tiltX);
  const cz = Math.cos(tiltZ);
  const sz = Math.sin(tiltZ);
  // Basis vectors for a circle originally in the XZ plane, tilted by X then Z
  const u: [number, number, number] = [cz, sz, 0];
  const v: [number, number, number] = [-sz * sx, cz * sx, cx];
  return { rad, u, v, drift, pulseSpeed, phase, nodes };
}

type BridgeDef = {
  aWire: number;
  aNode: number;
  bWire: number;
  bNode: number;
  speed: number;
  phase: number;
};

const WIRES: WireDef[] = [
  makeWire(1.11, 0.42, -0.35, 0.08, 0.92, 0.0, [0.4, 2.5, 4.6]),
  makeWire(1.15, -0.58, 0.62, -0.06, 1.18, 1.4, [1.1, 3.3, 5.2]),
  makeWire(1.19, 1.12, 0.28, 0.05, 0.82, 2.7, [0.0, 2.1, 4.2]),
  makeWire(1.13, -1.04, -0.52, -0.07, 1.08, 4.1, [0.9, 3.8]),
  makeWire(1.23, 0.18, 1.15, 0.04, 0.88, 5.0, [1.5, 4.7]),
  makeWire(1.09, -0.22, -1.08, -0.05, 1.28, 0.9, [2.0, 5.1]),
  makeWire(1.26, 0.78, -0.88, 0.06, 0.72, 3.4, [0.7, 3.9]),
  makeWire(1.17, -0.82, 0.94, -0.04, 1.02, 2.1, [1.8, 4.9]),
];

const BRIDGES: BridgeDef[] = [
  { aWire: 0, aNode: 0, bWire: 1, bNode: 0, speed: 0.65, phase: 0.1 },
  { aWire: 1, aNode: 1, bWire: 2, bNode: 1, speed: 0.82, phase: 0.45 },
  { aWire: 2, aNode: 2, bWire: 3, bNode: 1, speed: 0.58, phase: 0.75 },
  { aWire: 3, aNode: 0, bWire: 4, bNode: 0, speed: 0.74, phase: 0.2 },
  { aWire: 4, aNode: 1, bWire: 6, bNode: 1, speed: 0.68, phase: 0.6 },
  { aWire: 5, aNode: 0, bWire: 7, bNode: 0, speed: 0.9, phase: 0.9 },
];

function beltP(y: number, lon: number) {
  let p = 1;
  if (y < -0.32) p *= Math.max(0, 1 - (-0.32 - y) / 0.2);
  if (y > 0.33) p *= Math.max(0, 1 - (y - 0.33) / 0.05);
  for (const g of GAPS) {
    const q = (y - g) / 0.026;
    p *= 1 - Math.exp(-q * q);
  }
  p *= 0.6 + 0.4 * (0.5 + 0.5 * Math.sin(lon * 2 + y * 14)) * (0.7 + 0.3 * Math.sin(lon * 7 - y * 31));
  return p;
}

/**
 * Interactive particle gas giant (Fibonacci lattice shell, banded cloud belt,
 * loose halo). Drag to spin with inertia; move pointer/touch across particles
 * to scatter and swirl them.
 */
export function ParticlePlanet() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const cv = canvasRef.current;
    if (!wrap || !cv) return;
    const ctx = cv.getContext('2d');
    const glow = document.createElement('canvas');
    const gx = glow.getContext('2d');
    if (!ctx || !gx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduce = motionQuery.matches;
    const onMotion = () => {
      reduce = motionQuery.matches;
    };
    motionQuery.addEventListener('change', onMotion);

    const rnd = Math.random;
    const LY = new Float32Array(N);
    const LR = new Float32Array(N);
    const LON = new Float32Array(N);
    const SPD = new Float32Array(N);
    const RAD = new Float32Array(N);
    const SZ = new Float32Array(N);
    const GA = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < NS; i++) {
      LY[i] = 1 - (2 * (i + 0.5)) / NS;
      LON[i] = i * GA;
      RAD[i] = 1;
      SPD[i] = 0;
      SZ[i] = rnd();
    }
    for (let i = NS; i < NS + NB; ) {
      const y = -0.52 + rnd() * 0.92;
      const lon = rnd() * Math.PI * 2;
      if (rnd() > beltP(y, lon)) continue;
      LY[i] = y;
      LON[i] = lon;
      RAD[i] = 1 + (rnd() - 0.4) * 0.05;
      SZ[i] = rnd();
      let b = 0;
      for (const g of GAPS) if (y > g) b++;
      SPD[i] = 0.22 + (b % 2 ? 0.1 : -0.04) + (rnd() - 0.5) * 0.03;
      i++;
    }
    for (let i = NS + NB; i < N; i++) {
      LY[i] = rnd() * 2 - 1;
      LON[i] = rnd() * Math.PI * 2;
      RAD[i] = 1.06 + Math.pow(rnd(), 1.6) * 0.32;
      SPD[i] = 0.04 + rnd() * 0.05;
      SZ[i] = rnd();
    }

    const OX = new Float32Array(N);
    const OY = new Float32Array(N);
    const VX = new Float32Array(N);
    const VY = new Float32Array(N);
    const JT = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      JT[i] = rnd() * 2 - 1;
      LR[i] = Math.sqrt(Math.max(0, 1 - LY[i] * LY[i]));
    }

    let M = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    function rot(ax: 0 | 1 | 2, ang: number) {
      const c = Math.cos(ang);
      const sn = Math.sin(ang);
      const m = M.slice();
      for (let k = 0; k < 3; k++) {
        const x = m[k];
        const y = m[3 + k];
        const z = m[6 + k];
        if (ax === 0) {
          M[3 + k] = y * c + z * sn;
          M[6 + k] = -y * sn + z * c;
        } else if (ax === 1) {
          M[k] = x * c + z * sn;
          M[6 + k] = -x * sn + z * c;
        } else {
          M[k] = x * c - y * sn;
          M[3 + k] = x * sn + y * c;
        }
      }
    }
    function rotA(ax: number, ay: number, az: number, ang: number) {
      const l = Math.hypot(ax, ay, az);
      if (l < 1e-6 || !ang) return;
      ax /= l;
      ay /= l;
      az /= l;
      const c = Math.cos(ang);
      const sn = Math.sin(ang);
      const C = 1 - c;
      const r = [
        c + ax * ax * C,
        ax * ay * C - az * sn,
        ax * az * C + ay * sn,
        ay * ax * C + az * sn,
        c + ay * ay * C,
        ay * az * C - ax * sn,
        az * ax * C - ay * sn,
        az * ay * C + ax * sn,
        c + az * az * C,
      ];
      const m = M.slice();
      for (let i = 0; i < 3; i++) {
        for (let k = 0; k < 3; k++) {
          M[i * 3 + k] = r[i * 3] * m[k] + r[i * 3 + 1] * m[3 + k] + r[i * 3 + 2] * m[6 + k];
        }
      }
    }
    function ortho() {
      let a = [M[0], M[3], M[6]];
      let b = [M[1], M[4], M[7]];
      const la = Math.hypot(a[0], a[1], a[2]);
      a = a.map((v) => v / la);
      const dp = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      b = b.map((v, k) => v - dp * a[k]);
      const lb = Math.hypot(b[0], b[1], b[2]);
      b = b.map((v) => v / lb);
      const c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      M = [a[0], b[0], c[0], a[1], b[1], c[1], a[2], b[2], c[2]];
    }
    rot(0, -0.12);
    rot(2, -0.55);

    let W = 1;
    let bw = 2;
    let bh = 2;
    let img: ImageData;
    let d: Uint8ClampedArray;
    let u32: Uint32Array;
    let R = 100;
    let cx = 1;
    let cy = 1;
    let gw = 1;
    let gh = 1;

    function size() {
      W = Math.max(1, wrap!.clientWidth);
      const H = Math.max(1, wrap!.clientHeight);
      const sc = Math.min(window.devicePixelRatio || 1, 1.25);
      bw = Math.max(2, Math.floor(W * sc));
      bh = Math.max(2, Math.floor(H * sc));
      cv!.width = bw;
      cv!.height = bh;
      img = ctx!.createImageData(bw, bh);
      d = img.data;
      u32 = new Uint32Array(d.buffer);
      gw = Math.max(1, bw >> 2);
      gh = Math.max(1, bh >> 2);
      glow.width = gw;
      glow.height = gh;
      R = Math.min(bw * 0.34, bh * 0.34);
      cx = bw / 2;
      cy = bh * 0.48;
    }
    size();
    const ro = new ResizeObserver(size);
    ro.observe(wrap);

    let vx = 0;
    let vy = 0;
    let drag = false;
    let lastP: [number, number] | null = null;
    let idle = 1;
    let tpx = 9;
    let tpy = 9;
    let tvx = 0;
    let tvy = 0;
    let tOn = 0;
    let tTarget = 0;
    let lastT: [number, number] | null = null;

    function track(e: PointerEvent) {
      const r = cv!.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const x = (((e.clientX - r.left) / r.width) * bw - cx) / R;
      const y = (((e.clientY - r.top) / r.height) * bh - cy) / R;
      if (lastT) {
        tvx = tvx * 0.6 + (x - lastT[0]) * 0.4;
        tvy = tvy * 0.6 + (y - lastT[1]) * 0.4;
      }
      lastT = [x, y];
      tpx = x;
      tpy = y;
      tTarget = e.pointerType === 'mouse' || e.buttons || e.type === 'pointerdown' ? 1 : 0;
    }

    const onLeave = () => {
      tTarget = 0;
      lastT = null;
    };
    const onDown = (e: PointerEvent) => {
      track(e);
      drag = true;
      lastP = [e.clientX, e.clientY];
      cv.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      track(e);
      if (!drag || !lastP) return;
      const dx = e.clientX - lastP[0];
      const dy = e.clientY - lastP[1];
      lastP = [e.clientX, e.clientY];
      const k = 0.9 / Math.max(120, R / (cv.width / W));
      rot(1, dx * k);
      rot(0, dy * k);
      vx = vx * 0.6 + dx * k * 14;
      vy = vy * 0.6 + dy * k * 14;
      idle = 0;
    };
    const onUp = (e: PointerEvent) => {
      drag = false;
      if (e.pointerType !== 'mouse') {
        tTarget = 0;
        lastT = null;
      }
    };

    cv.addEventListener('pointerleave', onLeave);
    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerup', onUp);
    cv.addEventListener('pointercancel', onUp);

    const col = [0, 0, 0];
    function grad(px: number, py: number) {
      let t = (px * 0.75 + py * 0.55) * 0.5 + 0.5;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const A = t < 0.55 ? C0 : C1;
      const B = t < 0.55 ? C1 : C2;
      const k = t < 0.55 ? t / 0.55 : (t - 0.55) / 0.45;
      col[0] = A[0] + (B[0] - A[0]) * k;
      col[1] = A[1] + (B[1] - A[1]) * k;
      col[2] = A[2] + (B[2] - A[2]) * k;
    }

    function plot(x: number, y: number, r: number, g: number, b: number, a: number, big: boolean) {
      x |= 0;
      y |= 0;
      if (x < 0 || y < 0 || x >= bw - 1 || y >= bh - 1 || a <= 0) return;
      const blend = (idx: number, alpha: number) => {
        const curA = d[idx + 3];
        const nextA = curA + alpha;
        const na = nextA > 255 ? 255 : nextA;
        const w = alpha / (nextA || 1);
        d[idx] = d[idx] * (1 - w) + r * w;
        d[idx + 1] = d[idx + 1] * (1 - w) + g * w;
        d[idx + 2] = d[idx + 2] * (1 - w) + b * w;
        d[idx + 3] = na;
      };
      const i = (y * bw + x) << 2;
      blend(i, a);
      if (big) {
        const ha = a * 0.5;
        blend(i + 4, ha);
        blend(i + (bw << 2), ha);
      }
    }

    const L = (() => {
      const v = [-0.6, -0.4, 0.7];
      const l = Math.hypot(v[0], v[1], v[2]);
      return v.map((a) => a / l);
    })();

    function drawNetworkWires(m: number[], time: number) {
      const c = ctx!;
      const steps = 64;
      const dprScale = Math.max(1, bw / Math.max(1, W));

      const vecOnWire = (w: WireDef, ang: number): [number, number, number] => {
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        const lx = w.u[0] * ca + w.v[0] * sa;
        const ly = w.u[1] * ca + w.v[1] * sa;
        const lz = w.u[2] * ca + w.v[2] * sa;
        return [
          m[0] * lx + m[1] * ly + m[2] * lz,
          m[3] * lx + m[4] * ly + m[5] * lz,
          m[6] * lx + m[7] * ly + m[8] * lz,
        ];
      };

      const projectVec = (nx: number, ny: number, nz: number, rad: number) => {
        const sc = D / (D - nz * rad);
        return {
          x: cx + nx * rad * sc * R,
          y: cy + ny * rad * sc * R,
          nz,
        };
      };

      const project = (w: WireDef, ang: number) => {
        const [nx, ny, nz] = vecOnWire(w, ang);
        return projectVec(nx, ny, nz, w.rad);
      };

      const traceHalf = (w: WireDef, front: boolean) => {
        c.beginPath();
        let open = false;
        for (let s = 0; s <= steps; s++) {
          const ang = (s / steps) * Math.PI * 2 + time * w.drift;
          const pt = project(w, ang);
          const show = front ? pt.nz > 0 : pt.nz <= 0;
          if (show) {
            if (!open) {
              c.moveTo(pt.x, pt.y);
              open = true;
            } else {
              c.lineTo(pt.x, pt.y);
            }
          } else {
            open = false;
          }
        }
        c.stroke();
      };

      const drawPulse = (w: WireDef, headAng: number, tailArc: number, primary: boolean) => {
        const tailSteps = 14;
        for (let k = 0; k < tailSteps; k++) {
          const f0 = k / tailSteps;
          const f1 = (k + 1) / tailSteps;
          const p0 = project(w, headAng - (1 - f0) * tailArc + time * w.drift);
          const p1 = project(w, headAng - (1 - f1) * tailArc + time * w.drift);
          const inFront = p0.nz > -0.05 && p1.nz > -0.05;
          const alpha = (inFront ? (primary ? 0.9 : 0.58) : 0.16) * f1 * f1;
          c.save();
          c.globalCompositeOperation = inFront ? 'source-over' : 'destination-over';
          c.strokeStyle = `rgba(255, 90, 31, ${alpha.toFixed(3)})`;
          c.lineWidth = (0.9 + f1 * (primary ? 1.9 : 1.3)) * dprScale;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(p0.x, p0.y);
          c.lineTo(p1.x, p1.y);
          c.stroke();
          c.restore();
        }

        const head = project(w, headAng + time * w.drift);
        if (head.nz > -0.05) {
          c.save();
          c.shadowColor = 'rgba(255, 90, 31, 0.92)';
          c.shadowBlur = (primary ? 11 : 7) * dprScale;
          c.fillStyle = '#FF5A1F';
          c.beginPath();
          c.arc(head.x, head.y, (primary ? 2.8 : 2.1) * dprScale, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = '#FFF6DC';
          c.beginPath();
          c.arc(head.x, head.y, (primary ? 1.2 : 0.9) * dprScale, 0, Math.PI * 2);
          c.fill();
          c.restore();
        }
      };

      c.save();

      // 1. Subtle outer calibrated telemetry perimeter + rotating scan sweep
      const radarR = R * 1.33;
      c.globalCompositeOperation = 'destination-over';
      c.strokeStyle = 'rgba(23, 24, 27, 0.08)';
      c.lineWidth = 0.85 * dprScale;
      c.beginPath();
      c.arc(cx, cy, radarR, 0, Math.PI * 2);
      c.stroke();

      const ticks = 48;
      for (let i = 0; i < ticks; i++) {
        const a = (i / ticks) * Math.PI * 2 + time * 0.03;
        const len = (i % 6 === 0 ? 6 : 2.5) * dprScale;
        c.strokeStyle = i % 6 === 0 ? 'rgba(23, 24, 27, 0.22)' : 'rgba(23, 24, 27, 0.09)';
        c.beginPath();
        c.moveTo(cx + Math.cos(a) * radarR, cy + Math.sin(a) * radarR);
        c.lineTo(cx + Math.cos(a) * (radarR + len), cy + Math.sin(a) * (radarR + len));
        c.stroke();
      }
      const sweepA = time * 0.45;
      c.strokeStyle = 'rgba(255, 90, 31, 0.28)';
      c.lineWidth = 1.4 * dprScale;
      c.beginPath();
      c.arc(cx, cy, radarR, sweepA - 0.55, sweepA);
      c.stroke();

      // 2. Back wire segments (drawn behind the planet)
      c.lineWidth = 1 * dprScale;
      c.strokeStyle = 'rgba(23, 24, 27, 0.1)';
      for (const w of WIRES) traceHalf(w, false);

      // 3. Front wire segments, dual opposing pulses, and reactive security nodes
      c.globalCompositeOperation = 'source-over';
      const frontNodes: { x: number; y: number; dist: number; hit: number }[] = [];
      const curX = cx + tpx * R;
      const curY = cy + tpy * R;

      for (const w of WIRES) {
        c.lineWidth = 1 * dprScale;
        c.strokeStyle = 'rgba(23, 24, 27, 0.22)';
        traceHalf(w, true);

        const headAng = w.phase + time * w.pulseSpeed;
        drawPulse(w, headAng, 0.58, true);
        drawPulse(w, headAng + Math.PI, 0.36, false);

        for (const nodeOffset of w.nodes) {
          const nodeAng = nodeOffset + time * w.drift;
          const np = project(w, nodeAng);
          if (np.nz <= 0) continue;

          const d1 = Math.abs(Math.atan2(Math.sin(headAng - nodeOffset), Math.cos(headAng - nodeOffset)));
          const d2 = Math.abs(Math.atan2(Math.sin(headAng + Math.PI - nodeOffset), Math.cos(headAng + Math.PI - nodeOffset)));
          const hit = Math.max(0, 1 - Math.min(d1, d2) / 0.45);
          const sz = (2.3 + hit * 1.6) * dprScale;

          if (hit > 0.08) {
            const pulseR = (4 + (1 - hit) * 14) * dprScale;
            c.save();
            c.strokeStyle = `rgba(255, 90, 31, ${(hit * 0.55).toFixed(3)})`;
            c.lineWidth = 1 * dprScale;
            c.beginPath();
            c.arc(np.x, np.y, pulseR, 0, Math.PI * 2);
            c.stroke();
            c.restore();
          }

          c.save();
          c.translate(np.x, np.y);
          c.rotate(Math.PI / 4);
          if (hit > 0.05) {
            c.shadowColor = 'rgba(255, 90, 31, 0.85)';
            c.shadowBlur = 9 * dprScale * hit;
          }
          c.fillStyle = hit > 0.22 ? '#FF5A1F' : 'rgba(23, 24, 27, 0.72)';
          c.fillRect(-sz / 2, -sz / 2, sz, sz);
          c.restore();

          frontNodes.push({
            x: np.x,
            y: np.y,
            dist: Math.hypot(np.x - curX, np.y - curY),
            hit,
          });
        }
      }

      // 4. Geodesic inter-ring security bridge conduits + zipping light sparks
      const bSteps = 22;
      for (const br of BRIDGES) {
        const wa = WIRES[br.aWire];
        const wb = WIRES[br.bWire];
        const va = vecOnWire(wa, wa.nodes[br.aNode] + time * wa.drift);
        const vb = vecOnWire(wb, wb.nodes[br.bNode] + time * wb.drift);
        const ra = wa.rad;
        const rb = wb.rad;

        const bridgePt = (u: number) => {
          const lx = va[0] * (1 - u) + vb[0] * u;
          const ly = va[1] * (1 - u) + vb[1] * u;
          const lz = va[2] * (1 - u) + vb[2] * u;
          const len = Math.hypot(lx, ly, lz) || 1;
          const arcLift = Math.sin(u * Math.PI) * 0.14;
          const rad = ra * (1 - u) + rb * u + arcLift;
          return projectVec(lx / len, ly / len, lz / len, rad);
        };

        c.save();
        c.setLineDash([3 * dprScale, 4 * dprScale]);
        c.lineWidth = 0.85 * dprScale;
        for (let k = 0; k < bSteps; k++) {
          const p0 = bridgePt(k / bSteps);
          const p1 = bridgePt((k + 1) / bSteps);
          const front = p0.nz > 0 && p1.nz > 0;
          c.globalCompositeOperation = front ? 'source-over' : 'destination-over';
          c.strokeStyle = front ? 'rgba(23, 24, 27, 0.18)' : 'rgba(23, 24, 27, 0.05)';
          c.beginPath();
          c.moveTo(p0.x, p0.y);
          c.lineTo(p1.x, p1.y);
          c.stroke();
        }
        c.restore();

        // Ping-pong security spark along the bridge
        const raw = (time * br.speed + br.phase) % 2;
        const u = raw <= 1 ? raw : 2 - raw;
        const sp = bridgePt(u);
        if (sp.nz > 0) {
          c.save();
          c.shadowColor = 'rgba(255, 90, 31, 0.9)';
          c.shadowBlur = 8 * dprScale;
          c.fillStyle = '#FF5A1F';
          c.beginPath();
          c.arc(sp.x, sp.y, 2 * dprScale, 0, Math.PI * 2);
          c.fill();
          c.restore();
        }
      }

      // 5. Cursor-reactive security lock reticles & live tether arcs
      if (tOn > 0.05 && frontNodes.length > 0 && Math.hypot(tpx, tpy) < 1.55) {
        frontNodes.sort((a, b) => a.dist - b.dist);
        const activeCount = Math.min(3, frontNodes.length);
        for (let i = 0; i < activeCount; i++) {
          const fn = frontNodes[i];
          const proximity = Math.max(0, 1 - fn.dist / (R * 1.15)) * tOn;
          if (proximity <= 0.05) continue;

          // Live curved data tether from node to cursor
          const mx = (fn.x + curX) * 0.5 + (cy - fn.y) * 0.12;
          const my = (fn.y + curY) * 0.5 + (fn.x - cx) * 0.12;
          c.save();
          c.strokeStyle = `rgba(255, 90, 31, ${(proximity * 0.58).toFixed(3)})`;
          c.lineWidth = (1 + proximity * 0.8) * dprScale;
          c.setLineDash([4 * dprScale, 3 * dprScale]);
          c.lineDashOffset = -time * 28 * dprScale;
          c.beginPath();
          c.moveTo(fn.x, fn.y);
          c.quadraticCurveTo(mx, my, curX, curY);
          c.stroke();

          // Targeting bracket around the locked node
          c.setLineDash([]);
          const brk = 5.5 * dprScale;
          const arm = 2.5 * dprScale;
          c.strokeStyle = `rgba(255, 90, 31, ${(proximity * 0.85).toFixed(3)})`;
          c.lineWidth = 1.1 * dprScale;
          c.beginPath();
          c.moveTo(fn.x - brk, fn.y - brk + arm);
          c.lineTo(fn.x - brk, fn.y - brk);
          c.lineTo(fn.x - brk + arm, fn.y - brk);
          c.moveTo(fn.x + brk - arm, fn.y - brk);
          c.lineTo(fn.x + brk, fn.y - brk);
          c.lineTo(fn.x + brk, fn.y - brk + arm);
          c.moveTo(fn.x - brk, fn.y + brk - arm);
          c.lineTo(fn.x - brk, fn.y + brk);
          c.lineTo(fn.x - brk + arm, fn.y + brk);
          c.moveTo(fn.x + brk - arm, fn.y + brk);
          c.lineTo(fn.x + brk, fn.y + brk);
          c.lineTo(fn.x + brk, fn.y + brk - arm);
          c.stroke();
          c.restore();
        }
      }

      c.restore();
    }

    let t = 0;
    let prev = performance.now();
    let fc = 0;
    let raf = 0;
    let inView = false;
    const D = 3.4;

    function frame(now: number) {
      raf = 0;
      if (!inView || document.hidden) return;
      let dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      dt *= reduce ? 0.35 : 0.7;
      t += dt;
      idle += dt;

      if (!drag) {
        rot(1, vx * dt);
        rot(0, vy * dt);
        const f = Math.pow(0.18, dt);
        vx *= f;
        vy *= f;
        const a = Math.min(1, Math.max(0, (idle - 1.5) / 2));
        const p0 = M[1];
        const p1 = M[4];
        const p2 = M[7];
        rotA(p1, -p0, 0, -Math.asin(Math.max(-1, Math.min(1, p2))) * (1 - Math.pow(0.25, dt)));
        if (a > 0 && !reduce) {
          rot(2, 0.16 * Math.sin(t * 0.31) * dt * a);
          rot(0, 0.22 * Math.sin(t * 0.23 + 1) * dt * a);
          rot(1, 0.12 * Math.cos(t * 0.19) * dt * a);
        }
      }
      if ((++fc & 63) === 0) ortho();

      tOn += (tTarget - tOn) * (1 - Math.pow(0.05, dt));
      tvx *= Math.pow(0.2, dt);
      tvy *= Math.pow(0.2, dt);
      const RR = 0.32;
      const rrSq = RR * RR;
      const touching = tOn > 0.01;
      const kS = 1 - Math.pow(0.45, dt);
      const damp = Math.pow(0.18, dt);
      u32.fill(0);
      const m = M;
      const m0 = m[0];
      const m1 = m[1];
      const m2 = m[2];
      const m3 = m[3];
      const m4 = m[4];
      const m5 = m[5];
      const m6 = m[6];
      const m7 = m[7];
      const m8 = m[8];
      const L0 = L[0];
      const L1 = L[1];
      const L2 = L[2];
      const dt32 = dt * 3.2;
      const dt65 = dt * 6.5;

      for (let i = 0; i < N; i++) {
        const kind = i < NS ? 0 : i < NS + NB ? 1 : 2;
        const lon = LON[i] + SPD[i] * t;
        const lr = LR[i];
        const rad = RAD[i];
        const lx = Math.cos(lon) * lr;
        const ly = LY[i];
        const lz = Math.sin(lon) * lr;
        const nx = m0 * lx + m1 * ly + m2 * lz;
        const ny = m3 * lx + m4 * ly + m5 * lz;
        const nz = m6 * lx + m7 * ly + m8 * lz;
        const sc = D / (D - nz * rad);
        let px = nx * rad * sc;
        let py = ny * rad * sc;

        let ox = OX[i];
        let oy = OY[i];
        let wx = VX[i];
        let wy = VY[i];
        if (touching && nz > -0.1) {
          const dx = px + ox - tpx;
          const dy = py + oy - tpy;
          const dd = dx * dx + dy * dy;
          if (dd < rrSq) {
            const dl = Math.sqrt(dd) + 1e-4;
            const f = 1 - dl / RR;
            const f2 = f * f * tOn;
            const j = JT[i];
            wx += ((dx / dl) * (1.6 + j * 0.8) - (dy / dl) * j * 1.2) * f2 * dt65 + tvx * f2 * 6 * (1 + j * 0.5);
            wy += ((dy / dl) * (1.6 + j * 0.8) + (dx / dl) * j * 1.2) * f2 * dt65 + tvy * f2 * 6 * (1 + j * 0.5);
          }
        }
        if (wx || wy || ox || oy) {
          wx = (wx - ox * kS * 2.2) * damp;
          wy = (wy - oy * kS * 2.2) * damp;
          ox += wx * dt32;
          oy += wy * dt32;
          const om2 = ox * ox + oy * oy;
          if (om2 > 0.2025) {
            const invOm = 0.45 / Math.sqrt(om2);
            ox *= invOm;
            oy *= invOm;
          }
          if (Math.abs(ox) + Math.abs(oy) + Math.abs(wx) + Math.abs(wy) < 1e-4) {
            ox = oy = wx = wy = 0;
          }
          OX[i] = ox;
          OY[i] = oy;
          VX[i] = wx;
          VY[i] = wy;
          px += ox;
          py += oy;
        }

        grad(px, py);
        let br: number;
        let big = false;
        if (kind === 0) {
          br = nz > 0 ? 0.3 + 0.28 * nz : 0.05 + 0.05 * (1 + nz);
          if (nz > -0.05) {
            const rr2 = px * px + py * py;
            if (rr2 > 0.7744) br += (Math.sqrt(rr2) - 0.88) * 3.4;
          }
        } else if (kind === 1) {
          if (nz < -0.05) br = 0.07;
          else {
            const lam = Math.max(0, nx * L0 + ny * L1 + nz * L2);
            br = (0.24 + 1.0 * lam) * (0.5 + 0.5 * SZ[i]) * Math.min(1, (nz + 0.05) * 4);
            big = SZ[i] > 0.6;
          }
        } else {
          const side = 0.55 - 0.45 * (px * 0.7 + py * 0.3);
          br = (0.2 + 0.5 * SZ[i]) * Math.max(0.25, side) * (1.5 - rad) * 1.6 * (nz > 0 ? 1 : 0.75);
          big = SZ[i] > 0.75;
        }
        let hot = 0;
        if (ox || oy) {
          const disp = Math.sqrt(ox * ox + oy * oy);
          const e = Math.min(1, disp * 7);
          br *= 1 + e * 0.9;
          if (br < 0.5 * e) br = 0.5 * e;
          big = big || e > 0.4;
          hot = Math.min(1, disp * 5);
        }
        const alpha = Math.min(255, br * 220);
        const pr = col[0] + (C0[0] - col[0]) * hot;
        const pg = col[1] + (C0[1] - col[1]) * hot;
        const pb = col[2] + (C0[2] - col[2]) * hot;
        plot(cx + px * R, cy + py * R, pr, pg, pb, alpha, big);
      }
      ctx!.globalCompositeOperation = 'source-over';
      ctx!.globalAlpha = 1;
      ctx!.putImageData(img, 0, 0);
      gx!.clearRect(0, 0, gw, gh);
      gx!.drawImage(cv!, 0, 0, gw, gh);
      ctx!.globalCompositeOperation = 'destination-over';
      ctx!.globalAlpha = 0.42;
      ctx!.drawImage(glow, 0, 0, bw, bh);
      drawNetworkWires(m, t);

      raf = requestAnimationFrame(frame);
    }

    const syncRaf = () => {
      if (inView && !document.hidden && !raf) {
        prev = performance.now();
        raf = requestAnimationFrame(frame);
      } else if ((!inView || document.hidden) && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        syncRaf();
      },
      { rootMargin: '15% 0px' },
    );
    io.observe(wrap);
    document.addEventListener('visibilitychange', syncRaf);

    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', syncRaf);
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
      motionQuery.removeEventListener('change', onMotion);
      cv.removeEventListener('pointerleave', onLeave);
      cv.removeEventListener('pointerdown', onDown);
      cv.removeEventListener('pointermove', onMove);
      cv.removeEventListener('pointerup', onUp);
      cv.removeEventListener('pointercancel', onUp);
    };
  }, []);

  return (
    <div ref={wrapRef} className={s.planetPanel}>
      <canvas ref={canvasRef} className={s.planetCanvas} aria-label="Animated particle planet; drag to spin it" />
    </div>
  );
}
