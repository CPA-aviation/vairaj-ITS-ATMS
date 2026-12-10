/* ==========================================================================
   Original procedural renders for the Company Introduction section.
   Brand palette only: Graphite #17181B · Bone #ECE8E1 · Ignition #FF5A1F
   (and mixes of them). Rendered offline in the browser, saved as images.
   ========================================================================== */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const GRAPHITE = '#17181B';
const BONE = '#ECE8E1';
const IGNITION = '#FF5A1F';
const mix = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();

function rng(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Smooth value noise for the data terrain */
function makeNoise(seed) {
  const r = rng(seed);
  const perm = new Float32Array(256 * 256).map(() => r());
  const at = (x, y) => perm[((y & 255) << 8) | (x & 255)];
  const s = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = s(x - xi), yf = s(y - yi);
    const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
  };
}

const GrainShader = {
  uniforms: { tDiffuse: { value: null }, amount: { value: 0.03 }, seed: { value: 1.7 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float amount; uniform float seed; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + seed) * 43758.5453); }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      float n = h(gl_FragCoord.xy) - 0.5;
      c.rgb += n * amount;
      // gentle vignette toward graphite
      vec2 d = vUv - 0.5; float v = smoothstep(0.85, 0.25, length(d * vec2(1.0, 0.9)));
      c.rgb = mix(vec3(0.09, 0.094, 0.106), c.rgb, mix(0.55, 1.0, v));
      gl_FragColor = c;
    }`,
};

function setup(w, h) {
  const canvas = document.createElement('canvas');
  document.body.appendChild(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(w, h, false);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(GRAPHITE);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  return { renderer, scene };
}

function finish({ renderer, scene, camera, w, h, focus, aperture, maxblur, ao = 1, aoRadius = 0.3 }) {
  const target = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, target);
  composer.setPixelRatio(1);
  composer.setSize(w, h);
  composer.addPass(new RenderPass(scene, camera));
  if (ao > 0) {
    const gtao = new GTAOPass(scene, camera, w, h);
    gtao.blendIntensity = ao;
    gtao.updateGtaoMaterial({ radius: aoRadius, distanceExponent: 1.4, thickness: 1.5, scale: 1, samples: 16 });
    gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
    composer.addPass(gtao);
  }
  if (aperture > 0) composer.addPass(new BokehPass(scene, camera, { focus, aperture, maxblur }));
  composer.addPass(new OutputPass());
  composer.addPass(new ShaderPass(GrainShader));
  composer.render();
  return renderer.domElement.toDataURL('image/png');
}

/* --------------------------------------------------------------------------
   1. DATA CENTRE AISLE — infrastructure
   -------------------------------------------------------------------------- */
function doorTextures(seed) {
  const r = rng(seed);
  const W = 256, H = 900;
  const base = document.createElement('canvas'); base.width = W; base.height = H;
  const emis = document.createElement('canvas'); emis.width = W; emis.height = H;
  const b = base.getContext('2d'), e = emis.getContext('2d');
  b.fillStyle = mix(GRAPHITE, BONE, 0.06); b.fillRect(0, 0, W, H);
  // frame
  b.strokeStyle = mix(GRAPHITE, BONE, 0.18); b.lineWidth = 10; b.strokeRect(5, 5, W - 10, H - 10);
  // perforation (hex grid) — reads as mesh doors
  b.fillStyle = mix(GRAPHITE, '#000000', 0.25);
  for (let y = 24; y < H - 24; y += 7) {
    for (let x = 18 + ((y / 7) % 2) * 3.5; x < W - 34; x += 7) {
      b.beginPath(); b.arc(x, y, 2.1, 0, Math.PI * 2); b.fill();
    }
  }
  // handle
  b.fillStyle = mix(GRAPHITE, BONE, 0.35); b.fillRect(W - 24, H * 0.42, 6, 110);
  // LEDs glimpsed through the mesh (server units)
  e.fillStyle = '#000'; e.fillRect(0, 0, W, H);
  const units = 18;
  for (let u = 0; u < units; u++) {
    if (r() < 0.2) continue;
    const y = 40 + u * ((H - 80) / units);
    const n = 1 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) {
      const orange = r() < 0.05;
      e.fillStyle = orange ? IGNITION : BONE;
      e.globalAlpha = orange ? 1 : 0.55 + r() * 0.45;
      e.fillRect(26 + k * 9, y, 4, 3);
    }
  }
  e.globalAlpha = 1;
  const map = new THREE.CanvasTexture(base); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const emissiveMap = new THREE.CanvasTexture(emis); emissiveMap.colorSpace = THREE.SRGBColorSpace;
  return { map, emissiveMap };
}

function aisle(w, h) {
  const ctx = setup(w, h);
  const { scene } = ctx;
  scene.environmentIntensity = 0.55;
  scene.fog = new THREE.FogExp2(GRAPHITE, 0.042);
  const r = rng(11);

  const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 80);
  camera.position.set(0.18, 1.05, 2.2);
  camera.lookAt(-0.05, 1.32, -30);

  const variants = [1, 2, 3, 4].map((s) => doorTextures(s * 97));
  const doorMats = variants.map(({ map, emissiveMap }) =>
    new THREE.MeshStandardMaterial({ map, emissiveMap, emissive: '#ffffff', emissiveIntensity: 1.8, metalness: 0.45, roughness: 0.45 }),
  );
  const shellMat = new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.1), metalness: 0.8, roughness: 0.35 });
  const topMat = new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.16), metalness: 0.7, roughness: 0.4 });

  const CAB_W = 0.62, CAB_H = 2.15, CAB_D = 1.05, AISLE = 1.9, COUNT = 44;
  for (const side of [-1, 1]) {
    for (let i = 0; i < COUNT; i++) {
      const z = 0.6 - i * (CAB_W + 0.012);
      const x = side * (AISLE / 2 + CAB_D / 2);
      const shell = new THREE.Mesh(new THREE.BoxGeometry(CAB_D, CAB_H, CAB_W), shellMat);
      shell.position.set(x, CAB_H / 2, z);
      shell.castShadow = shell.receiveShadow = true;
      scene.add(shell);
      const door = new THREE.Mesh(new THREE.PlaneGeometry(CAB_W - 0.03, CAB_H - 0.06), doorMats[Math.floor(r() * 4)]);
      door.position.set(x - side * (CAB_D / 2 + 0.004), CAB_H / 2, z);
      door.rotation.y = -side * Math.PI / 2;
      door.receiveShadow = true;
      scene.add(door);
    }
    // cable tray above each row
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, COUNT * 0.65), topMat);
    tray.position.set(side * (AISLE / 2 + 0.35), 2.55, 0.6 - (COUNT * 0.65) / 2);
    tray.castShadow = true;
    scene.add(tray);
    for (let i = 0; i < COUNT; i += 2) {
      const drop = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.4, 0.02), topMat);
      drop.position.set(side * (AISLE / 2 + 0.2), 2.35, 0.6 - i * 0.64);
      scene.add(drop);
    }
  }

  // Raised floor tiles
  const tile = document.createElement('canvas'); tile.width = tile.height = 256;
  const t = tile.getContext('2d');
  t.fillStyle = mix(GRAPHITE, BONE, 0.09); t.fillRect(0, 0, 256, 256);
  t.strokeStyle = mix(GRAPHITE, '#000', 0.3); t.lineWidth = 4; t.strokeRect(0, 0, 256, 256);
  t.fillStyle = mix(GRAPHITE, BONE, 0.07);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) t.fillRect(28 + i * 34, 28 + j * 34, 30, 30);
  const tileTex = new THREE.CanvasTexture(tile); tileTex.colorSpace = THREE.SRGBColorSpace;
  tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping; tileTex.repeat.set(10, 120); tileTex.anisotropy = 16;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(6, 72), new THREE.MeshStandardMaterial({ map: tileTex, metalness: 0.35, roughness: 0.32 }));
  floor.rotation.x = -Math.PI / 2; floor.position.z = -30; floor.receiveShadow = true;
  scene.add(floor);

  // Ceiling + linear luminaires
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(8, 72), new THREE.MeshStandardMaterial({ color: GRAPHITE, roughness: 0.9 }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.1, -30);
  scene.add(ceil);
  const lumMat = new THREE.MeshBasicMaterial({ color: mix(BONE, GRAPHITE, 0.4) });
  for (let i = 0; i < 18; i++) {
    const z = 0.2 - i * 1.9;
    const lum = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.02, 1.2), lumMat);
    lum.position.set(0, 3.05, z);
    scene.add(lum);
    if (i % 2 === 0) {
      const spot = new THREE.SpotLight(BONE, 22, 10, Math.PI / 2.6, 0.9, 1.5);
      spot.position.set(0, 3.0, z);
      spot.target.position.set(0, 0, z - 0.2);
      if (i < 4) { spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0004; }
      scene.add(spot, spot.target);
    }
  }
  // Ignition accent: floor-level guide strip along the right row, fading into fog
  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.012, COUNT * 0.64), new THREE.MeshBasicMaterial({ color: IGNITION }));
  strip.position.set(AISLE / 2 - 0.02, 0.01, 0.6 - (COUNT * 0.64) / 2);
  scene.add(strip);
  const ember = new THREE.PointLight(IGNITION, 1.2, 3, 2);
  ember.position.set(AISLE / 2 - 0.1, 0.15, -1.5);
  scene.add(ember);
  scene.add(new THREE.AmbientLight(BONE, 0.06));

  return finish({ ...ctx, camera, w, h, focus: 5.5, aperture: 0.0016, maxblur: 0.006, ao: 1, aoRadius: 0.35 });
}

/* --------------------------------------------------------------------------
   2. DATA TERRAIN — data & computational structures
   -------------------------------------------------------------------------- */
function terrain(w, h) {
  const ctx = setup(w, h);
  const { scene } = ctx;
  scene.environmentIntensity = 0.3;
  scene.fog = new THREE.Fog(GRAPHITE, 5, 15);
  const noise = makeNoise(5);
  const fbm = (x, y) => noise(x, y) * 0.6 + noise(x * 2.1, y * 2.1) * 0.28 + noise(x * 4.3, y * 4.3) * 0.12;

  const NX = 96, NZ = 64, STEP = 0.1, SIZE = 0.084;
  const geo = new THREE.BoxGeometry(SIZE, 1, SIZE);
  geo.translate(0, 0.5, 0);
  // vertex colours: lighter top faces, graphite sides
  const nrm = geo.attributes.normal;
  const col = new Float32Array(nrm.count * 3);
  const top = new THREE.Color(mix(GRAPHITE, BONE, 0.46)), side = new THREE.Color(mix(GRAPHITE, BONE, 0.1));
  for (let i = 0; i < nrm.count; i++) {
    const c = nrm.getY(i) > 0.5 ? top : side;
    col.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.55, roughness: 0.42 });
  const mesh = new THREE.InstancedMesh(geo, mat, NX * NZ);
  mesh.castShadow = mesh.receiveShadow = true;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
  const scanX = 1.1;
  const c = new THREE.Color();
  let k = 0;
  for (let ix = 0; ix < NX; ix++) {
    for (let iz = 0; iz < NZ; iz++) {
      const x = (ix - NX / 2) * STEP, z = (iz - NZ / 2) * STEP;
      let v = fbm(ix * 0.07 + 3, iz * 0.07 + 1);
      v = Math.pow(v, 2.6);
      const height = 0.03 + v * 1.6;
      p.set(x, 0, z); s.set(1, height, 1);
      mesh.setMatrixAt(k, m.compose(p, q, s));
      const near = Math.abs(x - scanX) < STEP * 0.6;
      c.set(near ? IGNITION : '#ffffff');
      mesh.setColorAt(k, c);
      k++;
    }
  }
  scene.add(mesh);
  // Scan line: Ignition plane edge sweeping the data
  const scan = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, NZ * STEP), new THREE.MeshBasicMaterial({ color: IGNITION }));
  scan.position.set(scanX, 1.45, 0);
  // (no floating bar — the scan reads through the lit band of columns)
  const glow = new THREE.PointLight(IGNITION, 3.2, 2.2, 2);
  glow.position.set(scanX, 0.9, 0.6);
  scene.add(glow);

  const key = new THREE.DirectionalLight(BONE, 2.4);
  key.position.set(-4, 5, -3);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 20 });
  key.shadow.bias = -0.0005;
  scene.add(key);
  const fill = new THREE.DirectionalLight(BONE, 0.35);
  fill.position.set(4, 2, 5);
  scene.add(fill);

  const camera = new THREE.PerspectiveCamera(30, w / h, 0.1, 60);
  camera.position.set(2.6, 1.85, 5.2);
  camera.lookAt(0.2, 0.25, -0.6);
  return finish({ ...ctx, camera, w, h, focus: 5.6, aperture: 0.004, maxblur: 0.008, ao: 1, aoRadius: 0.18 });
}

/* --------------------------------------------------------------------------
   3. CONNECTED SYSTEMS — AI & networks
   -------------------------------------------------------------------------- */
function network(w, h) {
  const ctx = setup(w, h);
  const { scene } = ctx;
  scene.environmentIntensity = 0.45;
  scene.fog = new THREE.Fog(GRAPHITE, 4, 13);
  const r = rng(23);

  // Nodes arranged in loose layers (like a network of systems, not a "brain")
  const nodes = [];
  const layers = 6;
  for (let L = 0; L < layers; L++) {
    const count = 13 + Math.floor(r() * 6);
    for (let i = 0; i < count; i++) {
      nodes.push(new THREE.Vector3((L - (layers - 1) / 2) * 1.05 + (r() - 0.5) * 0.3, (r() - 0.5) * 3.4, (r() - 0.5) * 5.2));
    }
  }
  const nodeGeo = new THREE.OctahedronGeometry(0.045, 0);
  const boneMat = new THREE.MeshStandardMaterial({ color: BONE, metalness: 0.4, roughness: 0.3 });
  const ignMat = new THREE.MeshBasicMaterial({ color: IGNITION });
  const plain = new THREE.InstancedMesh(nodeGeo, boneMat, nodes.length);
  const hot = [];
  const m = new THREE.Matrix4();
  nodes.forEach((n, i) => {
    if (r() < 0.045) hot.push(n);
    plain.setMatrixAt(i, m.makeTranslation(n.x, n.y, n.z));
  });
  scene.add(plain);
  const hotMesh = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.06, 0), ignMat, hot.length);
  hot.forEach((n, i) => hotMesh.setMatrixAt(i, m.makeTranslation(n.x, n.y, n.z)));
  scene.add(hotMesh);

  // Edges: connect each node to the 3 nearest nodes in the next layer
  const edges = [];
  nodes.forEach((a) => {
    const near = nodes
      .filter((b) => b.x > a.x + 0.5 && b.x < a.x + 1.6)
      .sort((p1, p2) => p1.distanceToSquared(a) - p2.distanceToSquared(a))
      .slice(0, 1 + Math.floor(r() * 2));
    near.forEach((b) => edges.push([a, b]));
  });
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true);
  cyl.translate(0, 0.5, 0); cyl.rotateX(Math.PI / 2);
  const edgeMat = new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.55), metalness: 0.6, roughness: 0.4 });
  const edgeMesh = new THREE.InstancedMesh(cyl, edgeMat, edges.length);
  const sig = [];
  const up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(), o = new THREE.Object3D();
  edges.forEach(([a, b], i) => {
    dir.subVectors(b, a);
    o.position.copy(a);
    o.lookAt(b);
    o.scale.set(0.0032, 0.0032, dir.length());
    o.updateMatrix();
    edgeMesh.setMatrixAt(i, o.matrix);
    if (r() < 0.05) sig.push([a, b]);
  });
  scene.add(edgeMesh);
  // Signals: short Ignition segments travelling along a few connections
  const sigMesh = new THREE.InstancedMesh(cyl, ignMat, sig.length);
  sig.forEach(([a, b], i) => {
    const t0 = 0.3 + r() * 0.4;
    const start = a.clone().lerp(b, t0), end = a.clone().lerp(b, t0 + 0.18);
    o.position.copy(start); o.lookAt(end); o.scale.set(0.01, 0.01, start.distanceTo(end)); o.updateMatrix();
    sigMesh.setMatrixAt(i, o.matrix);
  });
  scene.add(sigMesh);

  // Fine dust for atmosphere
  const dust = new Float32Array(900 * 3).map((_, i) => (r() - 0.5) * (i % 3 === 0 ? 9 : 6));
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dust, 3));
  scene.add(new THREE.Points(dg, new THREE.PointsMaterial({ color: BONE, size: 0.012, transparent: true, opacity: 0.5 })));

  const key = new THREE.DirectionalLight(BONE, 2.2); key.position.set(3, 4, 5); scene.add(key);
  scene.add(new THREE.AmbientLight(BONE, 0.15));
  const ember = new THREE.PointLight(IGNITION, 4, 3.5, 2); ember.position.copy(hot[0] ?? new THREE.Vector3()); scene.add(ember);

  const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 50);
  camera.position.set(-2.6, 0.35, 2.6);
  camera.lookAt(0.6, 0, -0.2);
  return finish({ ...ctx, camera, w, h, focus: 3.3, aperture: 0.045, maxblur: 0.014, ao: 0 });
}


/* ==========================================================================
   PHASE 04 — Capabilities imagery
   ========================================================================== */

/* Canvas texture helper */
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/* --------------------------------------------------------------------------
   4. CODE LANDSCAPE — software engineering (code structures, interface layers)
   -------------------------------------------------------------------------- */
function code(w, h) {
  const ctx = setup(w, h);
  const { scene } = ctx;
  scene.environmentIntensity = 0.35;
  scene.fog = new THREE.Fog(GRAPHITE, 5, 15);
  const r = rng(404);
  const box = new THREE.BoxGeometry(1, 1, 1); box.translate(0.5, 0.5, 0);
  const tones = [mix(GRAPHITE, BONE, 0.72), mix(GRAPHITE, BONE, 0.45), mix(GRAPHITE, BONE, 0.28)];
  const mats = tones.map((c) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.3, roughness: 0.45 }));
  const ign = new THREE.MeshStandardMaterial({ color: IGNITION, emissive: IGNITION, emissiveIntensity: 0.9 });
  const m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();

  // Three stacked "interface layers", each a plane of source-code lines
  const layers = [
    { y: 0, lines: 90, z0: 2.6, alpha: 1 },
    { y: 0.85, lines: 60, z0: 1.2, alpha: 1 },
    { y: 1.7, lines: 36, z0: 0.2, alpha: 1 },
  ];
  const cursorLayer = 0, cursorLine = 14;
  layers.forEach((L, li) => {
    const counts = [0, 0, 0];
    const items = [];
    let indent = 0;
    for (let i = 0; i < L.lines; i++) {
      // nested block structure: indentation rises and falls like real code
      const rr = r();
      if (rr < 0.22 && indent < 5) indent++;
      else if (rr < 0.42 && indent > 0) indent--;
      if (r() < 0.08) continue; // blank line
      let x = -3.2 + indent * 0.32;
      const tokens = 1 + Math.floor(r() * 6);
      for (let k = 0; k < tokens; k++) {
        const len = 0.12 + r() * 0.7;
        const tone = k === 0 ? 0 : r() < 0.3 ? 1 : 2;
        items.push({ x, z: L.z0 - i * 0.11, len, tone, hot: li === cursorLayer && i === cursorLine && k === 1 });
        x += len + 0.08;
        if (x > 3.4) break;
      }
    }
    items.forEach((it) => { if (!it.hot) counts[it.tone]++; });
    const meshes = mats.map((mat, i) => {
      const im = new THREE.InstancedMesh(box, mat, counts[i]); im.castShadow = im.receiveShadow = true; scene.add(im); return im;
    });
    const idx = [0, 0, 0];
    items.forEach((it) => {
      p.set(it.x, L.y, it.z); s.set(it.len, 0.035, 0.06);
      m.compose(p, q, s);
      if (it.hot) {
        const hm = new THREE.Mesh(box, ign); hm.position.copy(p); hm.scale.copy(s); scene.add(hm);
        const caret = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.16, 0.06), ign);
        caret.position.set(it.x + it.len + 0.05, L.y + 0.08, it.z); scene.add(caret);
        const gl = new THREE.PointLight(IGNITION, 1.4, 1.6, 2); gl.position.set(it.x + 0.4, L.y + 0.25, it.z); scene.add(gl);
        return;
      }
      meshes[it.tone].setMatrixAt(idx[it.tone]++, m);
    });
    // thin layer plate
    const plate = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.02, L.lines * 0.11 + 0.4), new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.06), metalness: 0.5, roughness: 0.5 }));
    plate.position.set(0, L.y - 0.012, L.z0 - (L.lines * 0.11) / 2);
    plate.receiveShadow = true;
    scene.add(plate);
  });

  const key = new THREE.DirectionalLight(BONE, 3.2); key.position.set(-3, 7, 4); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 }); key.shadow.bias = -0.0004;
  scene.add(key);
  const fill = new THREE.DirectionalLight(BONE, 0.6); fill.position.set(4, 3, 6); scene.add(fill);
  scene.add(new THREE.AmbientLight(BONE, 0.2));
  const camera = new THREE.PerspectiveCamera(32, w / h, 0.1, 50);
  camera.position.set(2.2, 3.1, 4.6);
  camera.lookAt(-0.4, 0.5, -1.2);
  return finish({ ...ctx, camera, w, h, focus: 5.4, aperture: 0.004, maxblur: 0.008, ao: 1, aoRadius: 0.12 });
}

/* --------------------------------------------------------------------------
   5. STORAGE ARRAY — cloud & infrastructure (data storage structures)
   -------------------------------------------------------------------------- */
function storage(w, h) {
  const ctx = setup(w, h);
  const { scene } = ctx;
  scene.environmentIntensity = 0.45;
  scene.fog = new THREE.Fog(GRAPHITE, 3, 11);
  const r = rng(77);
  // Drive caddy face texture: bezel, vent slots, release lever
  const face = canvasTex(256, 64, (g, W, H) => {
    g.fillStyle = mix(GRAPHITE, BONE, 0.16); g.fillRect(0, 0, W, H);
    g.fillStyle = mix(GRAPHITE, '#000', 0.2);
    for (let x = 18; x < W - 60; x += 9) g.fillRect(x, 14, 5, H - 28);
    g.fillStyle = mix(GRAPHITE, BONE, 0.34); g.fillRect(W - 52, 10, 40, H - 20);
    g.strokeStyle = mix(GRAPHITE, '#000', 0.4); g.lineWidth = 3; g.strokeRect(1.5, 1.5, W - 3, H - 3);
  });
  const caddyMat = new THREE.MeshStandardMaterial({ map: face, metalness: 0.6, roughness: 0.4 });
  const chassisMat = new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.1), metalness: 0.85, roughness: 0.3 });
  const ledBone = new THREE.MeshBasicMaterial({ color: BONE });
  const ledIgn = new THREE.MeshBasicMaterial({ color: IGNITION });
  const CW = 0.44, CH = 0.11, COLS = 4, ROWS = 6;
  const unitW = COLS * (CW + 0.01) + 0.06, unitH = ROWS * (CH + 0.006) + 0.04;
  for (let rack = 0; rack < 5; rack++) {
    for (let u = 0; u < 5; u++) {
      const ox = rack * (unitW + 0.22) - 2, oy = u * (unitH + 0.05) + 0.1;
      const ch = new THREE.Mesh(new THREE.BoxGeometry(unitW, unitH, 0.6), chassisMat);
      ch.position.set(ox + unitW / 2, oy + unitH / 2, -0.32); scene.add(ch);
      for (let c = 0; c < COLS; c++) for (let rr = 0; rr < ROWS; rr++) {
        const cx = ox + 0.03 + c * (CW + 0.01) + CW / 2, cy = oy + 0.02 + rr * (CH + 0.006) + CH / 2;
        const caddy = new THREE.Mesh(new THREE.BoxGeometry(CW, CH, 0.04), caddyMat);
        caddy.position.set(cx, cy, 0.0); caddy.castShadow = caddy.receiveShadow = true; scene.add(caddy);
        const on = r() < 0.85;
        if (on) {
          const led = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 0.005), r() < 0.035 ? ledIgn : ledBone);
          led.position.set(cx - CW / 2 + 0.03, cy, 0.023); scene.add(led);
        }
      }
    }
  }
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.05), metalness: 0.6, roughness: 0.25 }));
  floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const key = new THREE.SpotLight(BONE, 30, 12, Math.PI / 4, 0.8, 1.4); key.position.set(-1.5, 4, 3); key.target.position.set(0.5, 1, 0);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(BONE, 0.6); rim.position.set(4, 2, -2); scene.add(rim);
  const ember = new THREE.PointLight(IGNITION, 1.2, 2.5, 2); ember.position.set(0.9, 0.9, 0.5); scene.add(ember);
  const camera = new THREE.PerspectiveCamera(32, w / h, 0.1, 40);
  camera.position.set(-2.1, 1.55, 2.1);
  camera.lookAt(0.6, 1.25, -0.2);
  return finish({ ...ctx, camera, w, h, focus: 2.7, aperture: 0.02, maxblur: 0.012, ao: 1, aoRadius: 0.08 });
}

/* --------------------------------------------------------------------------
   6. NETWORK SWITCH — hardware & technology systems
   -------------------------------------------------------------------------- */
function hardware(w, h) {
  const ctx = setup(w, h);
  const { scene } = ctx;
  scene.environmentIntensity = 0.55;
  scene.fog = new THREE.Fog(GRAPHITE, 2.5, 8);
  const r = rng(606);
  const chassis = new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.12), metalness: 0.9, roughness: 0.28 });
  const panel = new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.07), metalness: 0.6, roughness: 0.45 });
  const port = new THREE.MeshStandardMaterial({ color: '#0d0e10', metalness: 0.2, roughness: 0.8 });
  const portLip = new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.5), metalness: 0.9, roughness: 0.25 });
  const ledB = new THREE.MeshBasicMaterial({ color: BONE });
  const ledI = new THREE.MeshBasicMaterial({ color: IGNITION });
  const cableMats = [
    new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.18), roughness: 0.55, metalness: 0.1 }),
    new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.7), roughness: 0.5, metalness: 0.05 }),
  ];
  const bootMat = new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.82), roughness: 0.4 });
  const UNIT = 0.0445 * 4; // scaled 1U
  const WIDTH = 1.9;
  const stack = [{ y: 0, kind: 'switch' }, { y: UNIT + 0.012, kind: 'switch' }, { y: 2 * (UNIT + 0.012), kind: 'server' }, { y: -(UNIT + 0.012), kind: 'server' }];
  stack.forEach((U, ui) => {
    const body = new THREE.Mesh(new THREE.BoxGeometry(WIDTH, UNIT, 1.2), chassis);
    body.position.set(0, U.y, -0.6); body.castShadow = body.receiveShadow = true; scene.add(body);
    const face = new THREE.Mesh(new THREE.BoxGeometry(WIDTH - 0.02, UNIT - 0.01, 0.01), panel);
    face.position.set(0, U.y, 0.005); scene.add(face);
    if (U.kind === 'server') {
      // vented bezel + drive bays
      for (let k = 0; k < 10; k++) {
        const bay = new THREE.Mesh(new THREE.BoxGeometry(0.15, UNIT * 0.62, 0.012), portLip);
        bay.position.set(-0.85 + k * 0.165, U.y, 0.012); scene.add(bay);
        const l = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.008, 0.004), r() < 0.08 ? ledI : ledB);
        l.position.set(-0.9 + k * 0.165, U.y - UNIT * 0.22, 0.02); scene.add(l);
      }
      return;
    }
    // 2 rows × 24 RJ45 ports
    for (let row = 0; row < 2; row++) for (let i = 0; i < 24; i++) {
      const group = Math.floor(i / 6);
      const x = -0.78 + i * 0.052 + group * 0.03;
      const y = U.y + (row === 0 ? 0.038 : -0.038);
      const lip = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.036, 0.008), portLip); lip.position.set(x, y, 0.012); scene.add(lip);
      const hole = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.028, 0.01), port); hole.position.set(x, y, 0.014); scene.add(hole);
      const linked = r() < 0.62;
      if (linked) {
        const l = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.005, 0.004), r() < 0.06 ? ledI : ledB);
        l.position.set(x - 0.012, y + (row === 0 ? 0.023 : -0.023), 0.018); scene.add(l);
        // patch cable: boot + cable curving down and out
        const boot = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.026, 0.07), bootMat); boot.position.set(x, y, 0.05); scene.add(boot);
        const drop = 0.25 + r() * 0.5, side = (r() - 0.5) * 0.25;
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(x, y, 0.08), new THREE.Vector3(x, y - 0.02, 0.18),
          new THREE.Vector3(x + side * 0.5, y - drop * 0.6, 0.26), new THREE.Vector3(x + side, y - drop - 0.6, 0.22),
        ]);
        const cable = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.0085, 6), cableMats[r() < 0.75 ? 0 : 1]);
        cable.castShadow = true; scene.add(cable);
      }
    }
    // SFP cages
    for (let k = 0; k < 4; k++) {
      const sfp = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.01), portLip); sfp.position.set(0.62 + (k % 2) * 0.08, U.y + (k < 2 ? 0.035 : -0.035), 0.013); scene.add(sfp);
      const hole = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 0.012), port); hole.position.set(0.62 + (k % 2) * 0.08, U.y + (k < 2 ? 0.035 : -0.035), 0.015); scene.add(hole);
    }
    const label = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.012, 0.004), ledB); label.position.set(0.82, U.y + 0.05, 0.012); label.visible = ui === 0; scene.add(label);
  });
  // rack rails
  [-1, 1].forEach((sd) => { const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.4, 0.06), chassis); rail.position.set(sd * (WIDTH / 2 + 0.03), 0, 0.01); scene.add(rail); });
  const key = new THREE.SpotLight(BONE, 26, 8, Math.PI / 5, 0.7, 1.5); key.position.set(1.4, 1.8, 2.4); key.target.position.set(-0.2, 0, 0);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0003; scene.add(key, key.target);
  const fill = new THREE.DirectionalLight(BONE, 0.3); fill.position.set(-3, 1, 2); scene.add(fill);
  const ember = new THREE.PointLight(IGNITION, 0.6, 1.2, 2); ember.position.set(-0.3, 0.1, 0.25); scene.add(ember);
  const camera = new THREE.PerspectiveCamera(30, w / h, 0.05, 30);
  camera.position.set(0.95, 0.42, 1.25);
  camera.lookAt(-0.25, -0.05, 0);
  return finish({ ...ctx, camera, w, h, focus: 1.35, aperture: 0.035, maxblur: 0.014, ao: 1, aoRadius: 0.04 });
}

/* --------------------------------------------------------------------------
   7. LEARNING LAB — talent, education & research
   -------------------------------------------------------------------------- */
function lab(w, h) {
  const ctx = setup(w, h);
  const { scene } = ctx;
  scene.environmentIntensity = 0.3;
  scene.fog = new THREE.FogExp2(GRAPHITE, 0.09);
  const r = rng(808);
  const screenTex = (seed, accent) => canvasTex(320, 200, (g, W, H) => {
    const rr = rng(seed);
    g.fillStyle = mix(GRAPHITE, BONE, 0.08); g.fillRect(0, 0, W, H);
    // editor / notebook layout: side panel + code lines + a chart block
    g.fillStyle = mix(GRAPHITE, BONE, 0.14); g.fillRect(0, 0, 60, H);
    for (let y = 18; y < H - 10; y += 11) {
      const ind = Math.floor(rr() * 4) * 10;
      g.fillStyle = rr() < 0.25 ? mix(GRAPHITE, BONE, 0.75) : mix(GRAPHITE, BONE, 0.45);
      g.fillRect(74 + ind, y, 30 + rr() * 140, 4);
    }
    if (accent) { g.fillStyle = IGNITION; g.fillRect(74, 18 + 11 * 6, 90, 4); }
    g.strokeStyle = mix(GRAPHITE, BONE, 0.5); g.lineWidth = 2; g.beginPath();
    for (let x = 0; x < 80; x += 4) g.lineTo(W - 90 + x, H - 30 - Math.sin(x * 0.12 + seed) * 14 - x * 0.2);
    g.stroke();
  });
  const deskMat = new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.2), metalness: 0.2, roughness: 0.55 });
  const frameMat = new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.08), metalness: 0.7, roughness: 0.35 });
  const chairMat = new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.12), roughness: 0.7 });
  for (let row = 0; row < 7; row++) {
    const z = -row * 1.45;
    const desk = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.04, 0.7), deskMat); desk.position.set(0, 0.74, z); desk.castShadow = desk.receiveShadow = true; scene.add(desk);
    for (let seat = 0; seat < 5; seat++) {
      const x = -2.6 + seat * 1.3;
      const accent = row === 1 && seat === 3;
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.35), new THREE.MeshBasicMaterial({ map: screenTex(row * 10 + seat, accent) }));
      scr.position.set(x, 1.04, z - 0.18); scene.add(scr);
      const bez = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.39, 0.025), frameMat); bez.position.set(x, 1.04, z - 0.195); scene.add(bez);
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.04), frameMat); st.position.set(x, 0.84, z - 0.2); scene.add(st);
      const glow = new THREE.PointLight(accent ? IGNITION : BONE, accent ? 0.8 : 0.25, 1.2, 2); glow.position.set(x, 1.0, z); scene.add(glow);
      const chair = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.5, 0.06), chairMat); chair.position.set(x + (r() - 0.5) * 0.1, 0.78, z + 0.55); chair.rotation.y = (r() - 0.5) * 0.3; scene.add(chair);
    }
  }
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.07), metalness: 0.3, roughness: 0.4 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const lum = new THREE.MeshBasicMaterial({ color: mix(BONE, GRAPHITE, 0.35) });
  for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.02, 0.05), lum); l.position.set(0, 3.2, -i * 2); scene.add(l); }
  const key = new THREE.DirectionalLight(BONE, 0.9); key.position.set(3, 6, 4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 }); scene.add(key);
  scene.add(new THREE.AmbientLight(BONE, 0.08));
  const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 40);
  camera.position.set(2.4, 1.75, 2.6);
  camera.lookAt(-0.4, 1.0, -3.5);
  return finish({ ...ctx, camera, w, h, focus: 4.3, aperture: 0.014, maxblur: 0.012, ao: 1, aoRadius: 0.2 });
}


/* ==========================================================================
   PHASE 06 — Business verticals imagery
   ========================================================================== */

/* Dashboard panel texture for operations walls / screens */
function dashTex(seed, accent) {
  return canvasTex(320, 180, (g, W, H) => {
    const r = rng(seed);
    g.fillStyle = mix(GRAPHITE, BONE, 0.07); g.fillRect(0, 0, W, H);
    g.fillStyle = mix(GRAPHITE, BONE, 0.5); g.fillRect(12, 12, 70, 6);
    const kind = Math.floor(r() * 3);
    if (kind === 0) {
      for (let i = 0; i < 12; i++) {
        const bh = 20 + r() * 100;
        g.fillStyle = accent && i === 8 ? IGNITION : mix(GRAPHITE, BONE, 0.35 + r() * 0.3);
        g.fillRect(16 + i * 24, H - 16 - bh, 14, bh);
      }
    } else if (kind === 1) {
      g.strokeStyle = mix(GRAPHITE, BONE, 0.65); g.lineWidth = 2; g.beginPath();
      for (let x = 0; x <= W - 32; x += 8) g.lineTo(16 + x, H / 2 + Math.sin(x * 0.04 + seed) * 30 + (r() - 0.5) * 14);
      g.stroke();
      if (accent) { g.strokeStyle = IGNITION; g.beginPath(); for (let x = 0; x <= W - 32; x += 8) g.lineTo(16 + x, H / 2 + 30 + Math.cos(x * 0.03) * 18); g.stroke(); }
    } else {
      for (let y = 34; y < H - 10; y += 14) {
        g.fillStyle = mix(GRAPHITE, BONE, 0.4); g.fillRect(16, y, 90, 5);
        g.fillStyle = mix(GRAPHITE, BONE, 0.25); g.fillRect(120, y, 60 + r() * 100, 5);
      }
    }
  });
}

/* --------------------------------------------------------------------------
   8. OPERATIONS CENTRE — business process & IT-enabled services
   -------------------------------------------------------------------------- */
function ops(w, h) {
  const ctx = setup(w, h);
  const { scene } = ctx;
  scene.environmentIntensity = 0.25;
  scene.fog = new THREE.FogExp2(GRAPHITE, 0.06);
  const r = rng(91);
  // Video wall: 7 × 3 dashboard panels
  const frame = new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.06), metalness: 0.6, roughness: 0.4 });
  for (let c = 0; c < 7; c++) for (let rr = 0; rr < 3; rr++) {
    const accent = (c === 4 && rr === 1) || (c === 1 && rr === 2);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.7), new THREE.MeshBasicMaterial({ map: dashTex(c * 7 + rr * 31, accent) }));
    p.position.set(-3.9 + c * 1.3, 1.6 + rr * 0.76, -6); scene.add(p);
  }
  const wallBack = new THREE.Mesh(new THREE.BoxGeometry(9.4, 2.5, 0.1), frame); wallBack.position.set(0, 2.36, -6.08); scene.add(wallBack);
  const wallGlow = new THREE.RectAreaLight ? null : null;
  const wl = new THREE.PointLight(BONE, 6, 9, 1.6); wl.position.set(0, 2.3, -5); scene.add(wl);
  // Desk rows with monitor backs, chairs
  const desk = new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.14), metalness: 0.3, roughness: 0.5 });
  const mon = new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.04), metalness: 0.5, roughness: 0.4 });
  const chairMat = new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.1), roughness: 0.7 });
  [-3.6, -1.8, 0].forEach((z, row) => {
    const d = new THREE.Mesh(new THREE.BoxGeometry(7.5 - row * 0.6, 0.05, 0.8), desk); d.position.set(0, 0.74, z); d.castShadow = d.receiveShadow = true; scene.add(d);
    for (let k = 0; k < 6 - row; k++) {
      const x = -2.9 + row * 0.25 + k * 1.15;
      for (const dx of [-0.22, 0.22]) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.27, 0.03), mon); m.position.set(x + dx, 1.05, z - 0.18); m.rotation.y = dx < 0 ? 0.12 : -0.12; m.castShadow = true; scene.add(m);
        const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.25), new THREE.MeshBasicMaterial({ map: dashTex(row * 40 + k * 3 + (dx > 0 ? 1 : 0), false) }));
        scr.position.set(x + dx, 1.05, z - 0.198); scr.rotation.y = Math.PI + (dx < 0 ? 0.12 : -0.12); scene.add(scr);
      }
      const ch = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.55, 0.07), chairMat); ch.position.set(x + (r() - 0.5) * 0.1, 0.8, z + 0.6); ch.rotation.y = (r() - 0.5) * 0.4; scene.add(ch);
      const glow = new THREE.PointLight(BONE, 0.18, 1.2, 2); glow.position.set(x, 1.0, z - 0.4); scene.add(glow);
    }
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.05), metalness: 0.4, roughness: 0.3 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const key = new THREE.DirectionalLight(BONE, 0.6); key.position.set(3, 6, 4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 }); scene.add(key);
  const ember = new THREE.PointLight(IGNITION, 1.2, 3, 2); ember.position.set(1.3, 2.4, -5.4); scene.add(ember);
  scene.add(new THREE.AmbientLight(BONE, 0.06));
  const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 40);
  camera.position.set(-1.2, 2.1, 2.6);
  camera.lookAt(0.3, 1.6, -6);
  return finish({ ...ctx, camera, w, h, focus: 7.4, aperture: 0.006, maxblur: 0.01, ao: 1, aoRadius: 0.2 });
}

/* --------------------------------------------------------------------------
   9. CONVERSATION — recruitment & workforce: two chairs set for a talk,
   daylight through mullions (human-centric without depicting people)
   -------------------------------------------------------------------------- */
function meeting(w, h) {
  const ctx = setup(w, h);
  const { scene } = ctx;
  scene.environmentIntensity = 0.28;
  scene.fog = new THREE.Fog(GRAPHITE, 5, 12);
  const fabric = new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.62), roughness: 0.92 });
  const fabricDark = new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.2), roughness: 0.9 });
  const metal = new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.08), metalness: 0.85, roughness: 0.3 });
  const chair = (mat) => {
    const g = new THREE.Group();
    const seat = new THREE.Mesh(new RoundedBoxGeometry(0.72, 0.16, 0.66, 6, 0.06), mat); seat.position.set(0, 0.42, 0); g.add(seat);
    const back = new THREE.Mesh(new RoundedBoxGeometry(0.72, 0.52, 0.14, 6, 0.06), mat); back.position.set(0, 0.72, -0.28); back.rotation.x = -0.12; g.add(back);
    for (const sx of [-1, 1]) {
      const arm = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.24, 0.62, 6, 0.04), mat); arm.position.set(sx * 0.37, 0.55, -0.01); g.add(arm);
      for (const sz of [-1, 1]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.012, 0.34, 10), metal); leg.position.set(sx * 0.3, 0.17, sz * 0.26); g.add(leg); }
    }
    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return g;
  };
  const a = chair(fabric); a.position.set(-0.75, 0, -0.2); a.rotation.y = 0.75; scene.add(a);
  const b = chair(fabricDark); b.position.set(0.85, 0, -0.55); b.rotation.y = -0.95; scene.add(b);
  // low side table with a notebook, pen and cup
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 48), new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.14), metalness: 0.2, roughness: 0.3 }));
  top.position.set(0.1, 0.48, 0.15); top.castShadow = top.receiveShadow = true; scene.add(top);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.46, 12), metal); stem.position.set(0.1, 0.24, 0.15); scene.add(stem);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.02, 32), metal); foot.position.set(0.1, 0.01, 0.15); scene.add(foot);
  const nb = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.012, 0.22), new THREE.MeshStandardMaterial({ color: BONE, roughness: 0.9 })); nb.position.set(0.04, 0.502, 0.18); nb.rotation.y = 0.4; nb.castShadow = true; scene.add(nb);
  const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.13, 8), new THREE.MeshBasicMaterial({ color: IGNITION })); pen.rotation.set(Math.PI / 2, 0, 1.1); pen.position.set(0.08, 0.512, 0.16); scene.add(pen);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.08, 24), new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.85), roughness: 0.25 })); cup.position.set(0.24, 0.535, 0.06); cup.castShadow = true; scene.add(cup);
  // room
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.11), roughness: 0.55 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(10, 4), new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.09), roughness: 0.95 }));
  back.position.set(0, 2, -1.6); back.receiveShadow = true; scene.add(back);
  // window frame off-screen left: mullions cast daylight stripes across floor and wall
  for (let i = 0; i < 7; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 3.2, 0.08), metal); m.position.set(-3.2, 1.6, -1.5 + i * 0.7); m.castShadow = true; scene.add(m);
  }
  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 5), metal); rail.position.set(-3.2, 1.0, 0.6); rail.castShadow = true; scene.add(rail);
  const sun = new THREE.DirectionalLight(BONE, 5.2); sun.position.set(-7, 4.2, 1.8); sun.target.position.set(0, 0, -0.4); sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 20 }); sun.shadow.bias = -0.0003;
  scene.add(sun, sun.target);
  // one Ignition detail on the wall: a thin lit line
  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.012, 0.01), new THREE.MeshBasicMaterial({ color: IGNITION })); strip.position.set(1.4, 1.55, -1.59); scene.add(strip);
  scene.add(new THREE.AmbientLight(BONE, 0.06));
  const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 30);
  camera.position.set(1.35, 1.25, 2.55);
  camera.lookAt(-0.05, 0.6, -0.4);
  return finish({ ...ctx, camera, w, h, focus: 2.9, aperture: 0.012, maxblur: 0.01, ao: 1, aoRadius: 0.12 });
}

/* --------------------------------------------------------------------------
   10. WORKSTATION — education & professional development
   -------------------------------------------------------------------------- */
function workstation(w, h) {
  const ctx = setup(w, h);
  const { scene } = ctx;
  scene.environmentIntensity = 0.35;
  scene.fog = new THREE.Fog(GRAPHITE, 2.5, 7);
  const r = rng(321);
  const codeTex = canvasTex(640, 360, (g, W, H) => {
    const rr = rng(9);
    g.fillStyle = mix(GRAPHITE, BONE, 0.05); g.fillRect(0, 0, W, H);
    g.fillStyle = mix(GRAPHITE, BONE, 0.1); g.fillRect(0, 0, 110, H); g.fillRect(0, 0, W, 22);
    for (let i = 0; i < 12; i++) { g.fillStyle = mix(GRAPHITE, BONE, 0.3); g.fillRect(14, 36 + i * 22, 50 + rr() * 40, 6); }
    let indent = 0;
    for (let y = 40, ln = 0; y < H - 12; y += 15, ln++) {
      if (rr() < 0.25 && indent < 4) indent++; else if (rr() < 0.25 && indent > 0) indent--;
      g.fillStyle = mix(GRAPHITE, BONE, 0.25); g.fillRect(122, y, 12, 6);
      let x = 146 + indent * 18;
      const n = 1 + Math.floor(rr() * 4);
      for (let k = 0; k < n; k++) {
        const len = 20 + rr() * 80;
        g.fillStyle = ln === 9 && k === 1 ? IGNITION : k === 0 ? mix(GRAPHITE, BONE, 0.78) : mix(GRAPHITE, BONE, 0.48);
        g.fillRect(x, y, len, 6); x += len + 8;
      }
    }
  });
  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.04, 1.1), new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.2), roughness: 0.5 }));
  desk.position.set(0, 0.74, 0); desk.receiveShadow = true; scene.add(desk);
  const dark = new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.05), metalness: 0.6, roughness: 0.35 });
  const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.58, 0.03), dark); monitor.position.set(0, 1.18, -0.32); monitor.castShadow = true; scene.add(monitor);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.53), new THREE.MeshBasicMaterial({ map: codeTex })); screen.position.set(0, 1.18, -0.304); scene.add(screen);
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 0.05), dark); stand.position.set(0, 0.9, -0.36); scene.add(stand);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.015, 0.2), dark); base.position.set(0, 0.77, -0.34); scene.add(base);
  // keyboard with instanced keys
  const kb = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.02, 0.15), dark); kb.position.set(-0.05, 0.77, 0.12); kb.rotation.y = 0.04; scene.add(kb);
  const keyGeo = new THREE.BoxGeometry(0.024, 0.01, 0.024);
  const keys = new THREE.InstancedMesh(keyGeo, new THREE.MeshStandardMaterial({ color: mix(GRAPHITE, BONE, 0.22), roughness: 0.5 }), 15 * 5);
  const m = new THREE.Matrix4(); let k = 0;
  for (let row = 0; row < 5; row++) for (let c = 0; c < 15; c++) { m.makeTranslation(-0.05 - 0.19 + c * 0.0275, 0.786, 0.07 + row * 0.027); keys.setMatrixAt(k++, m); }
  scene.add(keys);
  const mouse = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.04, 4, 12), dark); mouse.rotation.x = Math.PI / 2; mouse.position.set(0.32, 0.775, 0.14); scene.add(mouse);
  // notebook + pen
  const nb = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.012, 0.28), new THREE.MeshStandardMaterial({ color: BONE, roughness: 0.9 })); nb.position.set(-0.62, 0.767, 0.1); nb.rotation.y = 0.25; scene.add(nb);
  const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.15, 8), new THREE.MeshBasicMaterial({ color: IGNITION })); pen.rotation.set(Math.PI / 2, 0, 0.9); pen.position.set(-0.56, 0.778, 0.08); scene.add(pen);
  // second screen to the side (blurred), lamp light
  const side = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.36), new THREE.MeshBasicMaterial({ map: dashTex(5, true) })); side.position.set(0.95, 1.12, -0.2); side.rotation.y = -0.6; scene.add(side);
  const lamp = new THREE.SpotLight(BONE, 10, 4, Math.PI / 4, 0.8, 1.6); lamp.position.set(-0.9, 1.9, 0.4); lamp.target.position.set(-0.2, 0.74, 0.1); lamp.castShadow = true; lamp.shadow.mapSize.set(2048, 2048); scene.add(lamp, lamp.target);
  const scrGlow = new THREE.PointLight(BONE, 0.8, 1.4, 2); scrGlow.position.set(0, 1.1, 0.1); scene.add(scrGlow);
  scene.add(new THREE.AmbientLight(BONE, 0.08));
  void r;
  const camera = new THREE.PerspectiveCamera(32, w / h, 0.05, 20);
  camera.position.set(0.85, 1.3, 1.25);
  camera.lookAt(-0.12, 1.0, -0.3);
  return finish({ ...ctx, camera, w, h, focus: 1.55, aperture: 0.03, maxblur: 0.012, ao: 1, aoRadius: 0.05 });
}

window.renderScene = (name, w, h) => ({ aisle, terrain, network, code, storage, hardware, lab, ops, meeting, workstation })[name](w, h);
window.__ready = true;
