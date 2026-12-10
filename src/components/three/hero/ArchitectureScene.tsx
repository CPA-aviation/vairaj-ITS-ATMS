import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { brand, derived } from '@/design-system/tokens';
import type { HeroState } from '@/components/sections/hero/heroState';
import type { QualitySettings } from '@/lib/three/quality';

/* ==========================================================================
   "THE ARCHITECTURE" — four machined layers of a technology stack.
     01 Infrastructure     rack aisles
     02 Cloud & Platforms  compute columns
     03 Software           module floor-plan + grid
     04 Intelligence       node graph
   Vertical conduits connect the layers; Ignition packets travel upward
   through them. Scroll separates the stack into an exploded, labelled view.
   Only brand colours (and mixes of them) are used for materials and lights.
   ========================================================================== */

const SIZE = 3.6;
const HALF = SIZE / 2;
const THICK = 0.07;
const SPACING_COMPACT = 0.62;
const SPACING_EXPLODED = 1.18;
const LAYER_COUNT = 4;

type Box = { x: number; z: number; w: number; d: number; h: number };
type Node = { x: number; y: number; z: number };
type Conduit = { x: number; z: number; gap: number };

/* --- Deterministic procedural layout ------------------------------------ */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildRacks(r: () => number): Box[] {
  const out: Box[] = [];
  const rows = [-1.25, -0.5, 0.5, 1.25];
  for (const z of rows) {
    for (let i = 0; i < 8; i++) {
      if (r() < 0.1) continue;
      out.push({ x: -1.47 + i * 0.42, z, w: 0.34, d: 0.5, h: 0.14 + r() * 0.3 });
    }
  }
  return out;
}

function buildColumns(r: () => number): Box[] {
  const out: Box[] = [];
  for (let ix = 0; ix < 5; ix++) {
    for (let iz = 0; iz < 5; iz++) {
      if (r() < 0.42) continue;
      const w = 0.1 + r() * 0.08;
      out.push({ x: -1.4 + ix * 0.7, z: -1.4 + iz * 0.7, w, d: w, h: 0.22 + r() * 0.5 });
    }
  }
  return out;
}

function buildTiles(r: () => number): Box[] {
  const out: Box[] = [];
  const gap = 0.07;
  const split = (x0: number, z0: number, x1: number, z1: number, depth: number) => {
    const w = x1 - x0;
    const d = z1 - z0;
    if (depth === 0 || w * d < 0.45) {
      if (r() < 0.12) return; // leave occasional voids
      out.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: w - gap, d: d - gap, h: 0.03 + r() * 0.05 });
      return;
    }
    const t = 0.35 + r() * 0.3;
    if (w > d) {
      const xm = x0 + w * t;
      split(x0, z0, xm, z1, depth - 1);
      split(xm, z0, x1, z1, depth - 1);
    } else {
      const zm = z0 + d * t;
      split(x0, z0, x1, zm, depth - 1);
      split(x0, zm, x1, z1, depth - 1);
    }
  };
  split(-1.62, -1.62, 1.62, 1.62, 4);
  return out;
}

function buildNodes(r: () => number): Node[] {
  const out: Node[] = [];
  for (let ix = 0; ix < 5; ix++) {
    for (let iz = 0; iz < 4; iz++) {
      if (r() < 0.12) continue;
      out.push({
        x: -1.4 + ix * 0.7 + (r() - 0.5) * 0.3,
        z: -1.2 + iz * 0.8 + (r() - 0.5) * 0.3,
        y: 0.2 + r() * 0.22,
      });
    }
  }
  return out;
}

function buildGraph(nodes: Node[]): Float32Array {
  const pairs = new Set<string>();
  const segs: number[] = [];
  nodes.forEach((a, i) => {
    const nearest = nodes
      .map((b, j) => ({ j, d: (a.x - b.x) ** 2 + (a.z - b.z) ** 2 }))
      .filter((n) => n.j !== i)
      .sort((p, q) => p.d - q.d)
      .slice(0, 2);
    for (const { j } of nearest) {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (pairs.has(key)) continue;
      pairs.add(key);
      const b = nodes[j];
      segs.push(a.x, THICK / 2 + a.y, a.z, b.x, THICK / 2 + b.y, b.z);
    }
  });
  return new Float32Array(segs);
}

function buildGrid(): Float32Array {
  const segs: number[] = [];
  const y = THICK / 2 + 0.002;
  const n = 9;
  for (let i = 0; i <= n; i++) {
    const p = -HALF + (SIZE / n) * i;
    segs.push(p, y, -HALF, p, y, HALF, -HALF, y, p, HALF, y, p);
  }
  return new Float32Array(segs);
}

function buildConduits(r: () => number): Conduit[] {
  const out: Conduit[] = [];
  for (let gap = 0; gap < LAYER_COUNT - 1; gap++) {
    for (let k = 0; k < 4; k++) {
      out.push({ x: (r() - 0.5) * 2.8, z: (r() - 0.5) * 2.8, gap });
    }
  }
  return out;
}

/* --- Helpers ------------------------------------------------------------- */
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

function InstancedBoxes({
  boxes,
  geometry,
  material,
  castShadow,
}: {
  boxes: Box[];
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  castShadow: boolean;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const p = new THREE.Vector3();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3();
    boxes.forEach((b, i) => {
      p.set(b.x, THICK / 2 + b.h / 2, b.z);
      s.set(b.w, b.h, b.d);
      mesh.setMatrixAt(i, m.compose(p, q, s));
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [boxes]);
  return <instancedMesh ref={ref} args={[geometry, material, boxes.length]} castShadow={castShadow} receiveShadow />;
}

function InstancedNodes({ nodes, geometry, material }: { nodes: Node[]; geometry: THREE.BufferGeometry; material: THREE.Material }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    nodes.forEach((n, i) => mesh.setMatrixAt(i, m.makeTranslation(n.x, THICK / 2 + n.y, n.z)));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [nodes]);
  return <instancedMesh ref={ref} args={[geometry, material, nodes.length]} />;
}

/* ==========================================================================
   Scene
   ========================================================================== */
export function ArchitectureScene({ state, settings }: { state: HeroState; settings: QualitySettings }) {
  const { gl, scene, camera, size, invalidate } = useThree();

  /* ---- Procedural data (stable) ---- */
  const data = useMemo(() => {
    const r = mulberry32(20261209);
    const racks = buildRacks(r);
    const columns = buildColumns(r);
    const tiles = buildTiles(r);
    const nodes = buildNodes(r);
    const accentCount = 3;
    const accentNodes = nodes.filter((_, i) => i % Math.ceil(nodes.length / accentCount) === 1).slice(0, accentCount);
    const plainNodes = nodes.filter((n) => !accentNodes.includes(n));
    const conduits = buildConduits(r);
    const pulses = Array.from({ length: 14 }, (_, k) => ({
      conduit: k % conduits.length,
      phase: r(),
      speed: 0.18 + r() * 0.22,
    }));
    return { racks, columns, tiles, nodes, plainNodes, accentNodes, conduits, pulses };
  }, []);

  /* ---- GPU resources (disposed on unmount) ---- */
  const res = useMemo(() => {
    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const slabGeo = new THREE.BoxGeometry(SIZE, THICK, SIZE);
    const slabEdges = new THREE.EdgesGeometry(slabGeo);
    const nodeGeo = new THREE.OctahedronGeometry(0.07, 0);
    const accentStripGeo = new THREE.BoxGeometry(SIZE, 0.014, 0.014);

    const gridGeo = new THREE.BufferGeometry();
    gridGeo.setAttribute('position', new THREE.BufferAttribute(buildGrid(), 3));
    const graphGeo = new THREE.BufferGeometry();
    graphGeo.setAttribute('position', new THREE.BufferAttribute(buildGraph(data.nodes), 3));

    const conduitGeo = new THREE.BufferGeometry();
    conduitGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array(data.conduits.length * 6), 3).setUsage(THREE.DynamicDrawUsage),
    );
    const pulseGeo = new THREE.BufferGeometry();
    pulseGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array(data.pulses.length * 3), 3).setUsage(THREE.DynamicDrawUsage),
    );

    // Dust: fine atmospheric particles
    const dustPos = new Float32Array(settings.dust * 3);
    const r = mulberry32(7);
    for (let i = 0; i < settings.dust; i++) {
      dustPos[i * 3] = (r() - 0.5) * 16;
      dustPos[i * 3 + 1] = (r() - 0.5) * 9 + 0.5;
      dustPos[i * 3 + 2] = (r() - 0.5) * 14;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));

    // Materials — brand colours and mixes only
    const slabMat = new THREE.MeshStandardMaterial({ color: derived.graphitePanel, metalness: 0.62, roughness: 0.58 });
    const blockMat = new THREE.MeshStandardMaterial({ color: derived.graphiteSolidLine, metalness: 0.8, roughness: 0.4 });
    const tileMat = new THREE.MeshStandardMaterial({ color: derived.graphiteMuted, metalness: 0.5, roughness: 0.5 });
    const nodeMat = new THREE.MeshStandardMaterial({ color: brand.bone, metalness: 0.35, roughness: 0.35 });
    const accentMat = new THREE.MeshBasicMaterial({ color: brand.ignition, toneMapped: false });
    const edgeMat = new THREE.LineBasicMaterial({ color: brand.bone, transparent: true, opacity: 0.26, depthWrite: false });
    const gridMat = new THREE.LineBasicMaterial({ color: brand.bone, transparent: true, opacity: 0.09, depthWrite: false });
    const graphMat = new THREE.LineBasicMaterial({ color: brand.bone, transparent: true, opacity: 0.32, depthWrite: false });
    const conduitMat = new THREE.LineBasicMaterial({ color: brand.bone, transparent: true, opacity: 0.2, depthWrite: false });
    const pulseMat = new THREE.PointsMaterial({
      color: brand.ignition,
      size: 0.075,
      sizeAttenuation: true,
      transparent: true,
      opacity: 1,
      depthWrite: false,
      toneMapped: false,
    });
    const dustMat = new THREE.PointsMaterial({
      color: brand.bone,
      size: 0.022,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    return {
      unitBox, slabGeo, slabEdges, nodeGeo, accentStripGeo, gridGeo, graphGeo, conduitGeo, pulseGeo, dustGeo,
      slabMat, blockMat, tileMat, nodeMat, accentMat, edgeMat, gridMat, graphMat, conduitMat, pulseMat, dustMat,
    };
  }, [data, settings.dust]);

  useEffect(
    () => () => {
      Object.values(res).forEach((r) => (r as { dispose?: () => void }).dispose?.());
    },
    [res],
  );

  /* ---- Environment reflections for the metals (generated once) ---- */
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const envMap = pmrem.fromScene(room, 0.04).texture;
    scene.environment = envMap;
    scene.environmentIntensity = 0.2;
    room.dispose();
    pmrem.dispose();
    invalidate(); // render again in on-demand (reduced-motion) mode
    return () => {
      scene.environment = null;
      envMap.dispose();
    };
  }, [gl, scene, invalidate]);

  /* ---- Refs ---- */
  const stackRef = useRef<THREE.Group>(null);
  const layerRefs = useRef<(THREE.Group | null)[]>([]);
  const dustRef = useRef<THREE.Points>(null);
  const keyRef = useRef<THREE.DirectionalLight>(null);
  const rimRef = useRef<THREE.DirectionalLight>(null);
  const emberRef = useRef<THREE.PointLight>(null);

  /* ---- Smoothed values + scratch objects (no per-frame allocation) ---- */
  const smooth = useRef({ scroll: 0, px: 0, py: 0, time: 0 });
  const scratch = useMemo(
    () => ({
      v: new THREE.Vector3(),
      layerY: new Float32Array(LAYER_COUNT),
      lastW: 0,
      lastH: 0,
      lastFrame: -1,
      baseRadius: 13.8,
    }),
    [],
  );
  // Slab corners (local) — labels attach to whichever is left-most on screen
  const corners = useMemo(
    () => [
      [-HALF, HALF],
      [HALF, HALF],
      [HALF, -HALF],
      [-HALF, -HALF],
    ],
    [],
  );

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05); // avoid jumps after tab switches
    const sm = smooth.current;
    const reduced = state.reduced;

    if (!reduced) sm.time += delta;
    sm.scroll = THREE.MathUtils.damp(sm.scroll, state.scroll, 5, delta);
    sm.px = THREE.MathUtils.damp(sm.px, reduced ? 0 : state.pointer.x, 2.5, delta);
    sm.py = THREE.MathUtils.damp(sm.py, reduced ? 0 : state.pointer.y, 2.5, delta);
    if (reduced) {
      sm.scroll = state.scroll;
    }

    const t = sm.time;
    const intro = clamp01(state.intro);
    const introE = easeOutCubic(intro);
    const explode = smoothstep(0.06, 0.6, sm.scroll);
    const spacing = THREE.MathUtils.lerp(SPACING_COMPACT, SPACING_EXPLODED, explode);

    /* Composition: shift the stack right on wide screens, up on portrait */
    const w = size.width;
    const h = size.height;
    const aspect = w / h;
    const frame = state.frame;
    if (w !== scratch.lastW || h !== scratch.lastH || frame.bottom !== scratch.lastFrame) {
      scratch.lastW = w;
      scratch.lastH = h;
      scratch.lastFrame = frame.bottom;
      const persp = camera as THREE.PerspectiveCamera;
      const tanHalf = Math.tan(THREE.MathUtils.degToRad(persp.fov / 2));
      if (aspect > 1.15) {
        // Landscape: stack sits right of the copy
        scratch.baseRadius = 13.8;
        persp.setViewOffset(w, h, -w * 0.19, h * 0.06, w, h);
      } else if (frame.bottom > frame.top + 80) {
        // Portrait: fit the stack into the band between header and headline.
        // Apparent stack size at this camera angle (calibrated from renders,
        // incl. perspective): ≈ 3.1 units tall, 5.1 wide.
        const band = frame.bottom - frame.top;
        const widthShare = aspect > 0.6 ? 0.6 : 0.72;
        const rH = (3.1 * h) / (2 * tanHalf * band * 0.8);
        const rW = (5.1 * h) / (2 * tanHalf * w * widthShare);
        scratch.baseRadius = Math.max(rH, rW);
        const centreY = frame.top + band * 0.5;
        persp.setViewOffset(w, h, 0, h / 2 - centreY, w, h);
      } else {
        scratch.baseRadius = aspect > 0.75 ? 18 : 27;
        persp.setViewOffset(w, h, 0, h * 0.2, w, h);
      }
      persp.updateProjectionMatrix();
    }

    /* Layers: assemble on entrance (staggered drop + slight turn), then
       separate with scroll */
    for (let i = 0; i < LAYER_COUNT; i++) {
      const layer = layerRefs.current[i];
      if (!layer) continue;
      const li = clamp01((intro - i * 0.1) / 0.7);
      const le = easeOutExpo(li);
      const y = (i - 1.5) * spacing - (1 - le) * (1.4 + i * 0.45);
      scratch.layerY[i] = y;
      layer.position.y = y;
      layer.rotation.y = (1 - le) * (i % 2 === 0 ? 0.35 : -0.35) + Math.sin(t * 0.25 + i) * 0.006 * (1 - explode);
      layer.visible = li > 0.001;
    }

    /* Camera orbit */
    const baseRadius = scratch.baseRadius;
    const az = 0.74 + t * 0.028 + sm.scroll * 1.05 + sm.px * 0.12;
    const el = THREE.MathUtils.lerp(0.46, 0.3, explode) - sm.py * 0.06;
    const radius = baseRadius * (1 + (1 - introE) * 0.35) * THREE.MathUtils.lerp(1, 1.22, explode);
    camera.position.set(radius * Math.cos(el) * Math.sin(az), radius * Math.sin(el), radius * Math.cos(el) * Math.cos(az));
    camera.lookAt(0, 0, 0);

    /* Atmospheric depth: fog range follows the camera distance so the
       framing works at every aspect ratio */
    const fog = scene.fog as THREE.Fog | null;
    if (fog) {
      fog.near = radius - 2.5;
      fog.far = radius + 11;
    }

    /* Lights emerge with the entrance; the Ignition ember grows as the
       layers separate and light spills between them */
    if (keyRef.current) keyRef.current.intensity = 2.3 * introE;
    if (rimRef.current) rimRef.current.intensity = 1.6 * introE;
    if (emberRef.current) emberRef.current.intensity = (1.2 + explode * 5) * introE;

    /* Dust drifts slowly; mild parallax against the pointer */
    const dust = dustRef.current;
    if (dust) {
      dust.rotation.y = t * 0.012;
      dust.position.set(-sm.px * 0.35, Math.sin(t * 0.18) * 0.1 + sm.py * 0.2, 0);
      res.dustMat.opacity = 0.42 * introE;
    }

    /* Conduits follow the layer positions */
    const cPos = res.conduitGeo.attributes.position as THREE.BufferAttribute;
    data.conduits.forEach((c, k) => {
      const y0 = scratch.layerY[c.gap] + THICK / 2;
      const y1 = scratch.layerY[c.gap + 1] - THICK / 2;
      cPos.setXYZ(k * 2, c.x, y0, c.z);
      cPos.setXYZ(k * 2 + 1, c.x, y1, c.z);
    });
    cPos.needsUpdate = true;
    res.conduitMat.opacity = (0.12 + explode * 0.22) * introE;

    /* Ignition packets travel upward through the conduits */
    const pPos = res.pulseGeo.attributes.position as THREE.BufferAttribute;
    const speedBoost = 1 + explode * 0.8;
    data.pulses.forEach((p, k) => {
      const c = data.conduits[p.conduit];
      const y0 = scratch.layerY[c.gap] + THICK / 2;
      const y1 = scratch.layerY[c.gap + 1] - THICK / 2;
      const f = reduced ? p.phase : (p.phase + t * p.speed * speedBoost) % 1;
      pPos.setXYZ(k, c.x, y0 + (y1 - y0) * f, c.z);
    });
    pPos.needsUpdate = true;
    res.pulseMat.opacity = introE;

    /* Layer labels (DOM) track the front-left corner of each layer */
    const labelVis = smoothstep(0.28, 0.5, sm.scroll) * introE;
    const stack = stackRef.current;
    if (stack && state.labels.length) {
      stack.updateMatrixWorld(true);
      for (let i = 0; i < LAYER_COUNT; i++) {
        const el2 = state.labels[i];
        const layer = layerRefs.current[i];
        if (!el2 || !layer) continue;
        if (labelVis <= 0.001) {
          if (el2.style.opacity !== '0') el2.style.opacity = '0';
          continue;
        }
        let x = Infinity;
        let y = 0;
        for (const [cx, cz] of corners) {
          scratch.v.set(cx, THICK / 2, cz).applyMatrix4(layer.matrixWorld).project(camera);
          const sx = ((scratch.v.x + 1) / 2) * w;
          if (sx < x) {
            x = sx;
            y = ((1 - scratch.v.y) / 2) * h;
          }
        }
        el2.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        el2.style.opacity = labelVis.toFixed(3);
      }
    }
  });

  const layerContent = [
    <InstancedBoxes key="racks" boxes={data.racks} geometry={res.unitBox} material={res.blockMat} castShadow={settings.shadows} />,
    <InstancedBoxes key="columns" boxes={data.columns} geometry={res.unitBox} material={res.blockMat} castShadow={settings.shadows} />,
    <group key="software">
      <InstancedBoxes boxes={data.tiles} geometry={res.unitBox} material={res.tileMat} castShadow={false} />
      <lineSegments geometry={res.gridGeo} material={res.gridMat} />
      {/* Single Ignition seam along the front edge of the software layer */}
      <mesh geometry={res.accentStripGeo} material={res.accentMat} position={[0, THICK / 2, HALF]} />
    </group>,
    <group key="intelligence">
      <InstancedNodes nodes={data.plainNodes} geometry={res.nodeGeo} material={res.nodeMat} />
      <InstancedNodes nodes={data.accentNodes} geometry={res.nodeGeo} material={res.accentMat} />
      <lineSegments geometry={res.graphGeo} material={res.graphMat} />
    </group>,
  ];

  return (
    <>
      <ambientLight intensity={0.18} color={brand.bone} />
      <directionalLight
        ref={keyRef}
        position={[5, 9, 6]}
        color={brand.bone}
        intensity={0}
        castShadow={settings.shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
        shadow-camera-near={1}
        shadow-camera-far={24}
        shadow-bias={-0.0005}
      />
      <directionalLight ref={rimRef} position={[-7, 3, -6]} color={brand.bone} intensity={0} />
      <pointLight ref={emberRef} position={[0.4, -0.1, 0.6]} color={brand.ignition} intensity={0} distance={5.5} decay={2} />

      <group ref={stackRef}>
        {layerContent.map((content, i) => (
          <group
            key={i}
            ref={(g) => {
              layerRefs.current[i] = g;
            }}
            visible={false}
          >
            <mesh geometry={res.slabGeo} material={res.slabMat} castShadow={settings.shadows} receiveShadow />
            <lineSegments geometry={res.slabEdges} material={res.edgeMat} />
            {content}
          </group>
        ))}
        <lineSegments geometry={res.conduitGeo} material={res.conduitMat} frustumCulled={false} />
        <points geometry={res.pulseGeo} material={res.pulseMat} frustumCulled={false} />
      </group>

      <points ref={dustRef} geometry={res.dustGeo} material={res.dustMat} />
    </>
  );
}
