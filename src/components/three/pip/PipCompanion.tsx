import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import s from './PipCompanion.module.css';

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function makeSpriteTexture(draw: (ctx: CanvasRenderingContext2D) => void) {
  const [c, ctx] = createCanvas(64, 64);
  draw(ctx);
  return new THREE.CanvasTexture(c);
}

/**
 * Interactive 3D hover-bot companion ("Pip") fixed on the right side of the
 * Home page. Tracks pointer movement across the viewport and responds to
 * tapping, petting, flicking and double-tapping for a ball.
 */
export default function PipCompanion() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState(false);
  const visibleRef = useRef(false);
  const syncLoopRef = useRef<(() => void) | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const updateVisibility = () => {
      const sheet = document.querySelector<HTMLElement>('[data-sheet]');
      const show = sheet
        ? sheet.getBoundingClientRect().top <= window.innerHeight * 0.45
        : window.scrollY >= window.innerHeight * 0.55;
      if (show !== visibleRef.current) {
        visibleRef.current = show;
        setVisible(show);
        syncLoopRef.current?.();
      }
    };
    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    window.addEventListener('resize', updateVisibility, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateVisibility);
      window.removeEventListener('resize', updateVisibility);
    };
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const cv = canvasRef.current;
    if (!stage || !cv) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    } catch {
      setFailed(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap; // three r18x renders PCFSoft as PCF anyway (and warns)

    const scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pm.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 50);

    /* ---------- lights ---------- */
    const key = new THREE.DirectionalLight(0xfff3e6, 2.2);
    key.position.set(1.5, 7, 3);
    key.castShadow = true;
    key.shadow.mapSize.set(512, 512);
    Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 20 });
    key.shadow.radius = 6;
    key.shadow.bias = -0.0005;
    scene.add(key, new THREE.HemisphereLight(0xffffff, 0xb8ad9f, 0.6));
    const rim = new THREE.DirectionalLight(0xcfe6ff, 1.2);
    rim.position.set(-4, 3, -3);
    scene.add(rim);

    /* ---------- floor: shadow catcher + soft contact shadow ---------- */
    const floorY = -1.55;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.14 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = floorY;
    floor.receiveShadow = true;
    scene.add(floor);

    const [cs, csCtx] = createCanvas(128, 128);
    {
      const g = csCtx.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, 'rgba(40,30,20,.55)');
      g.addColorStop(0.5, 'rgba(40,30,20,.18)');
      g.addColorStop(1, 'rgba(40,30,20,0)');
      csCtx.fillStyle = g;
      csCtx.fillRect(0, 0, 128, 128);
    }
    const contactTex = new THREE.CanvasTexture(cs);
    const contact = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 2.6),
      new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, depthWrite: false }),
    );
    contact.rotation.x = -Math.PI / 2;
    contact.position.y = floorY + 0.002;
    scene.add(contact);

    /* ---------- materials ---------- */
    const ceramic = new THREE.MeshPhysicalMaterial({
      color: 0xf7f5f2,
      roughness: 0.32,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
      sheen: 0.3,
      sheenColor: new THREE.Color(0xffffff),
    });
    const glass = new THREE.MeshPhysicalMaterial({
      color: 0x07090c,
      roughness: 0.06,
      metalness: 0.1,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      reflectivity: 0.6,
    });
    const orange = new THREE.MeshPhysicalMaterial({ color: 0xff6a10, roughness: 0.38, clearcoat: 0.6 });
    const steel = new THREE.MeshStandardMaterial({ color: 0xb9bec4, metalness: 1, roughness: 0.22 });

    /* ---------- Pip ---------- */
    const pip = new THREE.Group();
    scene.add(pip);
    const body = new THREE.Group();
    pip.add(body);
    const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), ceramic);
    shell.castShadow = true;
    body.add(shell);

    const seam = new THREE.Mesh(
      new THREE.TorusGeometry(1.002, 0.006, 8, 128),
      new THREE.MeshStandardMaterial({ color: 0xb7b0a8, roughness: 0.6 }),
    );
    seam.rotation.x = Math.PI / 2;
    seam.position.y = -0.32;
    seam.scale.set(0.947, 0.947, 1);
    body.add(seam);

    const visor = new THREE.Mesh(
      new THREE.SphereGeometry(1.012, 96, 48, Math.PI / 2 - 0.82, 1.64, Math.PI / 2 - 0.52, 0.9),
      glass,
    );
    body.add(visor);
    const vrim = new THREE.Mesh(
      new THREE.SphereGeometry(1.008, 96, 48, Math.PI / 2 - 0.86, 1.72, Math.PI / 2 - 0.56, 0.98),
      new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.5 }),
    );
    body.add(vrim);

    function onSurface(m: THREE.Object3D, dx: number, dy: number, r = 1.02) {
      const d = new THREE.Vector3(dx, dy, 1).normalize();
      m.position.copy(d).multiplyScalar(r);
      m.lookAt(d.multiplyScalar(3));
      return m;
    }

    // ---------- realistic human eyes ----------
    const ER = 0.2;
    const IA = Math.acos(0.86);

    const irisTex = (() => {
      const [c, x] = createCanvas(320, 320);
      const C = 160;
      const R = 156;
      const rr = Math.random;
      let g = x.createRadialGradient(C, C, 0, C, C, R);
      g.addColorStop(0, '#1d0f06');
      g.addColorStop(0.3, '#5a3315');
      g.addColorStop(0.48, '#9a6a2e');
      g.addColorStop(0.7, '#6e4319');
      g.addColorStop(0.88, '#3d2410');
      g.addColorStop(1, '#120a05');
      x.fillStyle = g;
      x.beginPath();
      x.arc(C, C, R, 0, 7);
      x.fill();
      x.lineCap = 'round';
      for (let i = 0; i < 1200; i++) {
        const a = rr() * 6.283;
        const r0 = R * (0.22 + rr() * 0.15);
        const r1 = R * (0.55 + rr() * 0.42);
        const w = (rr() - 0.5) * 0.12;
        const t = rr();
        const col = t < 0.3 ? '210,150,70' : t < 0.55 ? '160,105,45' : t < 0.75 ? '120,130,60' : '70,40,18';
        x.strokeStyle = `rgba(${col},${0.08 + rr() * 0.22})`;
        x.lineWidth = 0.6 + rr() * 1.2;
        x.beginPath();
        x.moveTo(C + Math.cos(a) * r0, C + Math.sin(a) * r0);
        x.quadraticCurveTo(
          C + Math.cos(a + w) * ((r0 + r1) / 2),
          C + Math.sin(a + w) * ((r0 + r1) / 2),
          C + Math.cos(a + w * 0.4) * r1,
          C + Math.sin(a + w * 0.4) * r1,
        );
        x.stroke();
      }
      x.strokeStyle = 'rgba(225,170,90,.35)';
      x.lineWidth = 3.5;
      x.beginPath();
      for (let i = 0; i <= 140; i++) {
        const a = (i / 140) * 6.283;
        const r = R * (0.43 + 0.035 * Math.sin(a * 11) + 0.02 * Math.sin(a * 29));
        if (i) x.lineTo(C + Math.cos(a) * r, C + Math.sin(a) * r);
        else x.moveTo(C + Math.cos(a) * r, C + Math.sin(a) * r);
      }
      x.stroke();
      for (let i = 0; i < 45; i++) {
        const a = rr() * 6.283;
        const r = R * (0.35 + rr() * 0.5);
        x.fillStyle = `rgba(25,12,4,${0.25 + rr() * 0.35})`;
        x.beginPath();
        x.ellipse(C + Math.cos(a) * r, C + Math.sin(a) * r, 1.5 + rr() * 4.5, 1 + rr() * 2, a, 0, 7);
        x.fill();
      }
      g = x.createRadialGradient(C, C, R * 0.8, C, C, R);
      g.addColorStop(0, 'rgba(10,6,3,0)');
      g.addColorStop(1, 'rgba(10,6,3,.92)');
      x.fillStyle = g;
      x.beginPath();
      x.arc(C, C, R, 0, 7);
      x.fill();
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    })();

    const scleraTex = (() => {
      const W = 512;
      const H = 256;
      const [c, x] = createCanvas(W, H);
      const rr = Math.random;
      const fu = W * 0.25;
      const fv = H * 0.5;
      const g = x.createRadialGradient(fu, fv, 0, fu, fv, W * 0.32);
      g.addColorStop(0, '#f6f2ec');
      g.addColorStop(0.45, '#efe6dc');
      g.addColorStop(1, '#d9a9a0');
      x.fillStyle = '#d4a097';
      x.fillRect(0, 0, W, H);
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
      x.lineCap = 'round';
      function vein(px: number, py: number, ang: number, len: number, w: number, a: number, depth: number) {
        x.strokeStyle = `rgba(${170 + rr() * 30},${40 + rr() * 25},${50 + rr() * 20},${a})`;
        x.lineWidth = w;
        x.beginPath();
        x.moveTo(px, py);
        for (let i = 0; i < len; i++) {
          ang += (rr() - 0.5) * 0.5;
          px += Math.cos(ang) * 2.5;
          py += Math.sin(ang) * 2.5;
          x.lineTo(px, py);
          if (depth < 2 && rr() < 0.06) vein(px, py, ang + (rr() - 0.5) * 1.6, len * 0.5, w * 0.65, a * 0.8, depth + 1);
        }
        x.stroke();
      }
      for (let i = 0; i < 24; i++) {
        const a = rr() * 6.283;
        const r = W * (0.2 + rr() * 0.06);
        vein(fu + Math.cos(a) * r, fv + Math.sin(a) * r * 0.98, a + Math.PI + (rr() - 0.5) * 0.6, 18 + rr() * 16, 0.5 + rr() * 0.9, 0.18 + rr() * 0.3, 0);
      }
      const hr = (IA / (2 * Math.PI)) * W;
      const sh = x.createRadialGradient(fu, fv, hr, fu, fv, hr * 1.35);
      sh.addColorStop(0, 'rgba(120,110,110,.35)');
      sh.addColorStop(1, 'rgba(120,110,110,0)');
      x.fillStyle = sh;
      x.fillRect(fu - hr * 2, fv - hr * 2, hr * 4, hr * 4);
      x.globalCompositeOperation = 'destination-out';
      x.fillStyle = '#000';
      x.beginPath();
      x.arc(fu, fv, hr * 1.01, 0, 7);
      x.fill();
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      return t;
    })();

    const scleraMat = new THREE.MeshPhysicalMaterial({
      map: scleraTex,
      alphaTest: 0.5,
      roughness: 0.35,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      sheen: 0.4,
      sheenColor: new THREE.Color(0xffe8e0),
    });
    const irisMat = new THREE.MeshPhysicalMaterial({ map: irisTex, roughness: 0.7, color: 0xb8aaa0 });
    const pupilMat = new THREE.MeshStandardMaterial({ color: 0x020202, roughness: 0.25 });
    const corneaMat = new THREE.MeshPhysicalMaterial({
      color: 0x000000,
      roughness: 0,
      metalness: 0,
      specularIntensity: 1,
      envMapIntensity: 0.6,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const lidMat = new THREE.MeshPhysicalMaterial({
      color: 0x07090c,
      roughness: 0.08,
      metalness: 0.1,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
    });

    const RC = 0.62 * ER;
    const CT = Math.asin(0.51 / 0.62);
    const CZ = 0.86 * ER - RC * Math.cos(CT);

    const glintTex = (() => {
      const [c, x] = createCanvas(64, 64);
      const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.35, 'rgba(255,250,240,.6)');
      g.addColorStop(1, 'rgba(255,250,240,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, 64, 64);
      return new THREE.CanvasTexture(c);
    })();

    const eyes = [-1, 1].map((s) => {
      const socket = new THREE.Group();
      onSurface(socket, s * 0.3, 0.07, 1.075);
      body.add(socket);
      const ball = new THREE.Group();
      socket.add(ball);
      ball.add(new THREE.Mesh(new THREE.SphereGeometry(ER, 64, 48), scleraMat));
      const iris = new THREE.Mesh(new THREE.CircleGeometry(0.51 * ER, 64), irisMat);
      iris.position.z = 0.86 * ER;
      ball.add(iris);
      const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.51 * ER, 48), pupilMat);
      pupil.position.z = 0.86 * ER + 0.0008;
      pupil.scale.setScalar(0.36);
      ball.add(pupil);
      const cornea = new THREE.Mesh(new THREE.SphereGeometry(RC, 48, 24, 0, Math.PI * 2, 0, CT), corneaMat);
      cornea.rotation.x = Math.PI / 2;
      cornea.position.z = CZ;
      ball.add(cornea);

      const LR = ER * 1.07;
      const upP = new THREE.Group();
      const loP = new THREE.Group();
      socket.add(upP, loP);
      upP.add(new THREE.Mesh(new THREE.SphereGeometry(LR, 64, 24, 0, Math.PI * 2, 0, 0.8), lidMat));
      loP.add(new THREE.Mesh(new THREE.SphereGeometry(LR, 64, 24, 0, Math.PI * 2, Math.PI - 1.0, 1.0), lidMat));
      const ring = new THREE.Mesh(new THREE.TorusGeometry(ER * 1.02, 0.022, 16, 64), lidMat);
      ring.position.z = -0.01;
      socket.add(ring);

      const glint = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glintTex,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          toneMapped: false,
          opacity: 0,
        }),
      );
      glint.scale.setScalar(0.03);
      scene.add(glint);

      return { socket, ball, pupil, upP, loP, glint, s, yaw: 0, pitch: 0 };
    });

    let saccT = 0;
    let sacc: [number, number] = [0, 0];
    let pupilR = 0.36;

    const blushTex = (() => {
      const [c, x] = createCanvas(128, 128);
      const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, 'rgba(255,110,140,.95)');
      g.addColorStop(0.5, 'rgba(255,90,120,.45)');
      g.addColorStop(1, 'rgba(255,80,110,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    })();
    const blushMat = new THREE.MeshBasicMaterial({
      map: blushTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    for (const s of [-1, 1]) {
      const b = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.2), blushMat);
      onSurface(b, s * 0.5, -0.27, 1.016);
      body.add(b);
    }

    // ears
    for (const s of [-1, 1]) {
      const ear = new THREE.Group();
      ear.position.set(s * 0.985, 0.02, 0);
      ear.rotation.y = (s * Math.PI) / 2;
      body.add(ear);
      const earRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.065, 24, 64), orange);
      earRing.castShadow = true;
      ear.add(earRing);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.08, 48), steel);
      cap.rotation.x = Math.PI / 2;
      ear.add(cap);
    }

    // antenna
    const ant = new THREE.Group();
    ant.position.set(0.22, 0.97, 0);
    ant.rotation.z = -0.22;
    body.add(ant);
    {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.025, 0.42, 16), steel);
      st.position.y = 0.2;
      ant.add(st);
    }
    const tipMat = new THREE.MeshStandardMaterial({ color: 0xff6a10, emissive: 0xff5a00, emissiveIntensity: 0.4, roughness: 0.3 });
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.07, 24, 16), tipMat);
    tip.position.y = 0.44;
    tip.castShadow = true;
    ant.add(tip);

    // thruster ring under the body
    const thrMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0x6ff3ff).multiplyScalar(1.3),
      toneMapped: false,
    });
    const thr = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.025, 12, 48), thrMat);
    thr.rotation.x = Math.PI / 2;
    thr.position.y = -0.985;
    body.add(thr);
    const thrLight = new THREE.PointLight(0x6ff3ff, 1.2, 2.4);
    thrLight.position.y = -1.15;
    pip.add(thrLight);

    // hands float beside the body
    const hands = [-1, 1].map((s) => {
      const h = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.16, 8, 24), ceramic);
      h.castShadow = true;
      scene.add(h);
      h.position.set(s * 1.4, -0.2, 0.1);
      return { m: h, s, v: new THREE.Vector3() };
    });

    /* ---------- sparkles & z's ---------- */
    const starTex = makeSpriteTexture((x) => {
      const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, '#ffd36b');
      g.addColorStop(0.35, 'rgba(255,140,40,.9)');
      g.addColorStop(1, 'rgba(255,110,20,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, 64, 64);
    });
    const zTex = makeSpriteTexture((x) => {
      x.fillStyle = '#5d6b7a';
      x.font = '700 44px sans-serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText('z', 32, 34);
    });

    const fx: THREE.Sprite[] = [];
    function burst(p: THREE.Vector3, n = 26) {
      for (let i = 0; i < n; i++) {
        const sp = new THREE.Sprite(
          new THREE.SpriteMaterial({ map: starTex, transparent: true, depthWrite: false, blending: THREE.NormalBlending }),
        );
        sp.position.copy(p);
        const a = Math.random() * 6.28;
        const b = Math.random() * 0.8 + 0.2;
        sp.userData = {
          v: new THREE.Vector3(Math.cos(a) * b * 2.2, 1 + Math.random() * 2.2, Math.sin(a) * b),
          l: 1,
          k: 0.9 + Math.random() * 0.6,
          g: -3,
        };
        sp.scale.setScalar(0.12);
        scene.add(sp);
        fx.push(sp);
      }
    }
    function zee() {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: zTex, transparent: true, depthWrite: false }));
      sp.position.copy(pip.position).add(new THREE.Vector3(0.6, 1.1, 0));
      sp.userData = { v: new THREE.Vector3(0.25, 0.45, 0), l: 1, k: 0.35, g: 0, z: 1 };
      sp.scale.setScalar(0.22);
      scene.add(sp);
      fx.push(sp);
    }

    /* ---------- time-of-day sleepiness ---------- */
    const hour = new Date().getHours();
    const night = hour >= 23 || hour < 5;

    /* ---------- interaction & mood ---------- */
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const lookPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -2.2);
    const target = new THREE.Vector3(0, 0, 3);
    const hit = new THREE.Vector3();
    let pointerActive = 0;
    let idle = 0;
    let mood = 'curious';
    let moodT = 0;
    let spinT = -1;
    let hop = 0;
    let blinkT = 2;
    let blink = 0;
    let homeX = 0;
    let surprise = 0;
    let lastZ = 0;
    let petting = 0;
    let blush = 0;
    let dizzy = 0;
    let yawn = 0;
    let taps: number[] = [];
    let lastTap = { t: -9, x: 0, y: 0 };
    let grab: {
      pointerId: number;
      onPip: boolean;
      pts: { x: number; y: number; t: number }[];
      moved: number;
      petAmt: number;
      t: number;
    } | null = null;
    let ball: { m: THREE.Mesh; v: THREE.Vector3; life: number } | null = null;
    let kickCD = 0;
    let landDizzy = false;
    const PV = new THREE.Vector3();
    const PO = new THREE.Vector3();
    const tumble = new THREE.Quaternion();

    function setMood(m: string) {
      mood = m;
      moodT = 0;
    }

    function toNdc(clientX: number, clientY: number) {
      const rect = cv!.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -(((clientY - rect.top) / rect.height) * 2 - 1));
      ray.setFromCamera(ndc, cam);
    }

    function overPip() {
      return ray.intersectObject(body, true).length > 0;
    }

    function wake() {
      idle = 0;
      if (mood === 'sleepy') {
        setMood('curious');
        surprise = 1.4;
        hop = 0.7;
      }
    }

    /* ---------- the ball ---------- */
    const ballMat = new THREE.MeshPhysicalMaterial({
      color: 0x7fd8ff,
      emissive: 0x1a8fc4,
      emissiveIntensity: 0.7,
      roughness: 0.12,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
    });
    const ballStripeMat = new THREE.MeshStandardMaterial({ color: 0xff6a10, roughness: 0.4 });
    const BR = 0.26;
    let xLim = 1;
    let HW = 2;
    let HH = 4;
    let wpp = 0.01;

    function spawnBall(x: number) {
      if (ball) {
        ball.m.geometry.dispose();
        scene.remove(ball.m);
      }
      const m = new THREE.Mesh(new THREE.SphereGeometry(BR, 48, 32), ballMat);
      m.castShadow = true;
      const st = new THREE.Mesh(new THREE.TorusGeometry(BR * 1.001, 0.018, 10, 64), ballStripeMat);
      m.add(st);
      m.position.set(THREE.MathUtils.clamp(x, -HW + BR, HW - BR), HH * 0.9, 0.3);
      scene.add(m);
      ball = { m, v: new THREE.Vector3((Math.random() - 0.5) * 2, 0, 0), life: 0 };
      kickCD = 0.6;
      setMood('play');
      surprise = 1.6;
    }

    const onDown = (e: PointerEvent) => {
      if (grab || !visibleRef.current || document.hidden) return;
      toNdc(e.clientX, e.clientY);
      if (ray.ray.intersectPlane(lookPlane, hit)) target.copy(hit);
      pointerActive = 2.5;
      wake();
      const t = performance.now();
      grab = { pointerId: e.pointerId, onPip: overPip(), pts: [{ x: e.clientX, y: e.clientY, t }], moved: 0, petAmt: 0, t };
    };

    const onWindowMove = (e: PointerEvent) => {
      if (!visibleRef.current || document.hidden || (grab && grab.pointerId !== e.pointerId)) return;
      toNdc(e.clientX, e.clientY);
      if (ray.ray.intersectPlane(lookPlane, hit)) target.copy(hit);
      pointerActive = 2.5;
      wake();
      if (!grab) return;
      const now = performance.now();
      const l = grab.pts[grab.pts.length - 1];
      const d = Math.hypot(e.clientX - l.x, e.clientY - l.y);
      const sp = (d / Math.max(1, now - l.t)) * 1000;
      grab.moved += d;
      grab.pts.push({ x: e.clientX, y: e.clientY, t: now });
      if (grab.pts.length > 8) grab.pts.shift();
      if (grab.onPip && sp < 900 && overPip()) {
        grab.petAmt += d;
        if (grab.petAmt > 150 && now - grab.t > 450) {
          if (petting <= 0) setMood('pet');
          petting = 1.1;
        }
      }
    };

    const onUp = (e: PointerEvent) => {
      if (!grab || grab.pointerId !== e.pointerId) return;
      const g = grab;
      grab = null;
      const now = performance.now();
      const a = g.pts.find((p) => now - p.t < 110) || g.pts[0];
      const dtm = Math.max(16, now - a.t);
      const vx = ((e.clientX - a.x) / dtm) * 1000;
      const vy = ((e.clientY - a.y) / dtm) * 1000;
      const sp = Math.hypot(vx, vy);
      toNdc(e.clientX, e.clientY);
      if (g.onPip && g.moved > 30 && sp > 800 && (petting <= 0 || sp > 1400)) {
        petting = 0;
        PV.set(vx * wpp * 1.15, -vy * wpp * 1.15, 0);
        if (PV.length() > 16) PV.setLength(16);
        landDizzy = PV.length() > 7;
        setMood('fling');
        surprise = 1.5;
        return;
      }
      if (now - g.t > 550 || g.moved > 14) return;
      if (overPip()) {
        taps = taps.filter((x) => now - x < 1300);
        taps.push(now);
        if (taps.length >= 3) {
          taps = [];
          dizzy = 3.2;
          setMood('dizzy');
          return;
        }
        setMood('happy');
        spinT = 0;
        blink = 0;
        blinkT = 2.8 + Math.random() * 2;
        hop = 1;
        burst(pip.position.clone().add(new THREE.Vector3(0, 0.8, 0)));
      } else {
        if (now - lastTap.t < 520 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 60) {
          spawnBall(hit.x);
          lastTap.t = -9;
          return;
        }
        lastTap = { t: now, x: e.clientX, y: e.clientY };
        if (!ball) {
          homeX = THREE.MathUtils.clamp(hit.x * 0.55, -xLim, xLim);
          surprise = 1;
          setMood('curious');
        }
      }
    };

    const cancelGrab = () => { grab = null; };
    const onCancel = (e: PointerEvent) => {
      if (grab?.pointerId === e.pointerId) cancelGrab();
    };
    cv.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onWindowMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    window.addEventListener('blur', cancelGrab);

    /* ---------- sizing ---------- */
    function size() {
      const w = Math.max(1, stage!.clientWidth);
      const h = Math.max(1, stage!.clientHeight);
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      const d = Math.max(7.6, 2.2 / (Math.tan(THREE.MathUtils.degToRad(16)) * cam.aspect));
      cam.position.set(0, 0.7, d);
      cam.lookAt(0, -0.2, 0);
      cam.updateProjectionMatrix();
      xLim = Math.max(0.25, Math.min(1.1, d * Math.tan(THREE.MathUtils.degToRad(16)) * cam.aspect - 1.5));
      HH = d * Math.tan(THREE.MathUtils.degToRad(16));
      HW = HH * cam.aspect;
      wpp = (2 * HH) / h;
    }
    size();
    const ro = new ResizeObserver(size);
    ro.observe(stage);

    /* ---------- loop ---------- */
    const clock = new THREE.Clock();
    const q = new THREE.Quaternion();
    const dummy = new THREE.Object3D();
    const tmp = new THREE.Vector3();
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduce = motionQuery.matches;
    const onMotionChange = () => {
      reduce = motionQuery.matches;
    };
    motionQuery.addEventListener('change', onMotionChange);

    let t = 0;
    let loopRunning = false;
    const renderFrame = () => {
      if (!visibleRef.current || document.hidden) {
        idle = 0;
        syncLoop();
        return;
      }
      const dt = Math.min(0.05, clock.getDelta()) * (reduce ? 0.5 : 1);
      t += dt;
      idle += dt;
      moodT += dt;
      pointerActive -= dt;
      petting -= dt;
      dizzy = Math.max(0, dizzy - dt);
      kickCD -= dt;
      if (petting <= 0 && mood === 'pet') setMood('curious');
      if (mood === 'happy' && moodT > 2.6) setMood('curious');
      if (mood === 'dizzy' && dizzy <= 0) setMood('curious');
      if (mood === 'fling' && PV.length() < 0.6 && PO.length() < 0.4) {
        if (landDizzy) {
          dizzy = 2.4;
          setMood('dizzy');
          landDizzy = false;
        } else {
          setMood('curious');
        }
      }
      if (mood !== 'sleepy' && !ball && idle > (night ? 6 : 11)) {
        setMood('sleepy');
      }
      const sleepy = mood === 'sleepy';
      const isHappy = mood === 'happy';
      const pet = petting > 0;
      const diz = dizzy > 0;

      // ball physics and play
      if (ball) {
        const b = ball;
        const p = b.m.position;
        b.life += dt;
        b.v.y -= 9.8 * dt;
        b.v.multiplyScalar(Math.pow(0.85, dt));
        p.addScaledVector(b.v, dt);
        if (p.y - BR < floorY) {
          p.y = floorY + BR;
          b.v.y = -b.v.y * 0.72;
          b.v.x *= 0.94;
        }
        if (Math.abs(p.x) > HW - BR) {
          p.x = Math.sign(p.x) * (HW - BR);
          b.v.x = -b.v.x * 0.8;
        }
        b.m.rotation.z -= (b.v.x * dt) / BR;
        const toB = tmp.copy(p).sub(pip.position);
        const dist = toB.length();
        if (dist < 1 + BR + 0.15 && kickCD <= 0) {
          toB.normalize();
          b.v.addScaledVector(toB, 4.2).add(new THREE.Vector3(0, 3.4 + Math.random() * 1.5, 0));
          PV.addScaledVector(toB, -1.2);
          kickCD = 1;
          hop = 0.5;
        }
        homeX = THREE.MathUtils.clamp(p.x - Math.sign(p.x || 1) * 0.3, -xLim - 0.3, xLim + 0.3);
        if (pointerActive < 0 || mood === 'play') target.copy(p).add(new THREE.Vector3(0, 0, 1.2));
        if (b.life > 24) {
          b.m.scale.multiplyScalar(Math.pow(0.02, dt));
          if (b.m.scale.x < 0.05) {
            b.m.geometry.dispose();
            scene.remove(b.m);
            ball = null;
            setMood('curious');
          }
        }
      }
      if (pointerActive < 0 && !sleepy && !ball) {
        target.set(Math.sin(t * 0.37) * 1.6, Math.sin(t * 0.53) * 0.6 + 0.2, 3);
        if (Math.random() < dt * 0.15) homeX = (Math.random() * 2 - 1) * xLim * 0.6;
      }
      if (sleepy) target.set(pip.position.x * 0.5, -1.6, 3);

      // hover
      hop = Math.max(0, hop - dt * 1.6);
      const bob =
        Math.sin(t * (sleepy ? 0.9 : 1.8)) * (sleepy ? 0.05 : 0.09) +
        Math.sin(hop * Math.PI) * hop * 0.9 +
        (pet ? Math.sin(t * 23) * 0.004 : 0);
      const base = (pip.userData.base as THREE.Vector3 | undefined) || (pip.userData.base = new THREE.Vector3());
      const bx =
        base.x +
        (homeX + (pointerActive > 0 && !ball ? THREE.MathUtils.clamp(target.x * 0.18, -0.6, 0.6) : 0) - base.x) *
          Math.min(1, dt * 1.6);
      const vx = (bx - base.x) / Math.max(dt, 1e-3);
      base.set(THREE.MathUtils.clamp(bx, -xLim - 0.3, xLim + 0.3), (sleepy ? -0.32 : 0) + bob, 0);
      PV.addScaledVector(PO, -(mood === 'fling' ? 5 : 9) * dt);
      PV.multiplyScalar(Math.pow(mood === 'fling' ? 0.45 : 0.08, dt));
      PO.addScaledVector(PV, dt);
      const pos = tmp.copy(base).add(PO);
      if (Math.abs(pos.x) > HW - 1.05) {
        const lim = Math.sign(pos.x) * (HW - 1.05);
        PO.x = lim - base.x;
        if (PV.x * Math.sign(pos.x) > 0) PV.x *= -0.7;
      }
      if (pos.y < floorY + 1.02) {
        PO.y = floorY + 1.02 - base.y;
        if (PV.y < 0) PV.y *= -0.65;
      }
      if (pos.y > HH * 1.05 - 1.1) {
        PO.y = HH * 1.05 - 1.1 - base.y;
        if (PV.y > 0) PV.y *= -0.6;
      }
      pip.position.copy(base).add(PO);

      const spd = PV.length();
      if (spd > 2.2) {
        const ax = new THREE.Vector3(-PV.y, PV.x, 0).normalize();
        tumble.premultiply(new THREE.Quaternion().setFromAxisAngle(ax, spd * dt * 1.4));
      }
      tumble.slerp(new THREE.Quaternion(), Math.min(1, dt * (spd > 2.2 ? 0.8 : 4)));

      dummy.position.copy(pip.position);
      dummy.lookAt(target);
      q.identity().slerp(dummy.quaternion, pet ? 0.25 : 0.5);
      const nuzzle = pet ? THREE.MathUtils.clamp((target.x - pip.position.x) * 0.25, -0.35, 0.35) : 0;
      const lean = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(
          diz ? Math.cos(t * 6) * 0.12 : 0,
          0,
          -vx * 0.12 + (sleepy ? 0.25 : 0) - nuzzle + (diz ? Math.sin(t * 7) * 0.22 * Math.min(1, dizzy) : 0),
        ),
      );
      q.multiply(lean);
      if (spinT >= 0) {
        spinT += dt;
        const k = Math.min(1, spinT / 0.9);
        const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), e * Math.PI * 2));
        if (k >= 1) spinT = -1;
      }
      q.premultiply(tumble);
      body.quaternion.slerp(q, Math.min(1, dt * (spinT >= 0 || spd > 0.5 ? 20 : 5)));
      const squish = pet ? 1 - 0.012 * (1 + Math.sin(t * 23)) : 1;
      body.scale.set(1 / Math.sqrt(squish), squish, 1 / Math.sqrt(squish));

      // eyes
      blinkT -= dt;
      if (blinkT < 0) {
        blink = 1;
        blinkT = 2 + Math.random() * 4;
        if (Math.random() < 0.2) blinkT = 0.22;
      }
      blink = Math.max(0, blink - dt * 6.5);
      if (night && !sleepy && yawn <= 0 && Math.random() < dt * 0.04) yawn = 2;
      yawn = Math.max(0, yawn - dt);
      surprise = Math.max(0, surprise - dt * 1.2);
      saccT -= dt;
      if (saccT < 0) {
        saccT = 0.25 + Math.random() * 1.4;
        sacc = [(Math.random() - 0.5) * 0.08, (Math.random() - 0.5) * 0.06];
      }
      const pTarget = sleepy
        ? 0.3
        : diz
          ? 0.27
          : pet
            ? 0.44
            : isHappy || mood === 'play'
              ? 0.46
              : 0.34 + surprise * 0.2 - (pointerActive > 0 ? 0.03 : 0) + Math.sin(t * 1.3) * 0.012;
      pupilR += (pTarget - pupilR) * Math.min(1, dt * 3);
      const bl = Math.sin(Math.min(1, blink) * Math.PI);
      const yw = Math.sin(Math.min(1, yawn / 2) * Math.PI) * 0.85;
      const upT = sleepy ? 0.82 : pet ? 0.55 : isHappy || mood === 'fling' ? -0.14 : Math.max(bl, yw) * 1.0 - surprise * 0.18;
      const loT = sleepy ? 0.2 : pet ? 0.42 : isHappy ? 0.1 : bl * 0.15;
      blush += ((pet ? 1 : isHappy ? 0.45 : 0) - blush) * Math.min(1, dt * 3);
      blushMat.opacity = blush * 0.85;
      const fw = cam.position.clone().lerp(target, 0.12);

      for (const e of eyes) {
        e.socket.updateWorldMatrix(true, false);
        const lp = e.socket.worldToLocal(target.clone());
        let yaw = Math.atan2(lp.x, lp.z);
        let pitch = Math.atan2(lp.y, Math.hypot(lp.x, lp.z));
        yaw = THREE.MathUtils.clamp(yaw + sacc[0], -0.55, 0.55);
        pitch = THREE.MathUtils.clamp(pitch + sacc[1], -0.42, 0.42);
        if (sleepy) pitch = -0.3;
        if (diz) {
          const k = Math.min(1, dizzy);
          yaw = 0.38 * Math.sin(t * 8 + e.s * 1.4) * k;
          pitch = 0.3 * Math.cos(t * 8 + e.s * 2.3) * k;
        }
        const k = Math.min(1, dt * (diz ? 40 : 22));
        e.yaw += (yaw - e.yaw) * k;
        e.pitch += (pitch - e.pitch) * k;
        e.ball.rotation.set(-e.pitch, e.yaw, 0, 'YXZ');
        e.pupil.scale.setScalar(pupilR);
        const upR = -0.62 + upT * 1.88 - Math.min(0, e.pitch) * 0.22 - Math.max(0, e.pitch) * 0.5;
        const loR = 0.06 - loT * 0.62 - e.pitch * 0.15;
        e.upP.rotation.x += (upR - e.upP.rotation.x) * Math.min(1, dt * (blink > 0 ? 40 : 12));
        e.loP.rotation.x += (loR - e.loP.rotation.x) * Math.min(1, dt * 12);

        e.ball.updateWorldMatrix(true, false);
        const c = e.ball.localToWorld(new THREE.Vector3(0, 0, CZ));
        const ax = e.ball.localToWorld(new THREE.Vector3(0, 0, CZ + 1)).sub(c).normalize();
        const n = cam.position.clone().sub(c).normalize().add(fw.clone().sub(c).normalize()).normalize();
        e.glint.position.copy(c).addScaledVector(n, RC + 0.004);
        const on = pointerActive > 0 && !sleepy && n.dot(ax) > Math.cos(CT * 0.85) && blink < 0.3 ? 0.9 : 0;
        e.glint.material.opacity += (on - e.glint.material.opacity) * Math.min(1, dt * 10);
      }

      tipMat.emissiveIntensity = isHappy || pet ? 2.5 : sleepy ? 0.15 : 0.5 + 0.5 * Math.pow(Math.max(0, Math.sin(t * 3)), 8) * 3;
      ant.rotation.z = -0.22 + Math.sin(t * 2.3) * 0.04 - vx * 0.05 + (diz ? Math.sin(t * 9) * 0.3 : 0);
      thrLight.intensity = (sleepy ? 0.4 : 1.2 + spd * 0.3) + Math.sin(t * 9) * 0.15;
      thrMat.color.setHex(0x6ff3ff).multiplyScalar(sleepy ? 0.6 : 1.3 + Math.min(1, spd * 0.2));

      for (const h of hands) {
        const wave = isHappy ? Math.sin(t * 14 + h.s) * 0.25 : 0;
        tmp
          .set(
            h.s * (pet ? 1.22 : 1.38),
            -0.18 + wave + (pet ? 0.2 : 0) + (sleepy ? -0.25 : Math.sin(t * 1.8 + h.s) * 0.05),
            pet ? 0.4 : 0.15,
          )
          .applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, body.rotation.y * 0.4, 0)))
          .add(pip.position);
        h.v.add(tmp.sub(h.m.position).multiplyScalar(dt * 38));
        h.v.multiplyScalar(Math.pow(0.004, dt));
        h.m.position.addScaledVector(h.v, dt);
        h.m.rotation.z = h.s * (0.35 + (isHappy ? Math.sin(t * 14) * 0.4 : 0) + (diz ? Math.sin(t * 8 + h.s) * 0.6 : 0));
      }

      const height = pip.position.y - floorY;
      contact.position.x = pip.position.x;
      contact.scale.setScalar(0.75 + height * 0.18);
      (contact.material as THREE.MeshBasicMaterial).opacity = THREE.MathUtils.clamp(1.25 - height * 0.42, 0.2, 1);
      if (diz && Math.random() < dt * 6) burst(pip.position.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.2, 1.1, 0)), 2);

      if (sleepy && t - lastZ > 1.4) {
        zee();
        lastZ = t;
      }
      for (let i = fx.length - 1; i >= 0; i--) {
        const sp = fx[i];
        const u = sp.userData as { v: THREE.Vector3; l: number; k: number; g: number; z?: number };
        u.v.y += u.g * dt;
        sp.position.addScaledVector(u.v, dt);
        u.l -= dt * u.k;
        sp.material.opacity = Math.max(0, u.l);
        if (u.z) sp.scale.setScalar(0.22 + (1 - u.l) * 0.25);
        if (u.l <= 0) {
          scene.remove(sp);
          sp.material.dispose();
          fx.splice(i, 1);
        }
      }
      renderer.render(scene, cam);
    };

    const syncLoop = () => {
      const shouldRun = visibleRef.current && !document.hidden;
      if (!shouldRun) cancelGrab();
      if (shouldRun && !loopRunning) {
        loopRunning = true;
        clock.getDelta();
        renderer.setAnimationLoop(renderFrame);
      } else if (!shouldRun && loopRunning) {
        loopRunning = false;
        renderer.setAnimationLoop(null);
      }
    };
    syncLoopRef.current = syncLoop;
    const onVisChange = () => syncLoop();
    document.addEventListener('visibilitychange', onVisChange);
    syncLoop();

    return () => {
      syncLoopRef.current = null;
      document.removeEventListener('visibilitychange', onVisChange);
      renderer.setAnimationLoop(null);
      ro.disconnect();
      motionQuery.removeEventListener('change', onMotionChange);
      cv.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onWindowMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      window.removeEventListener('blur', cancelGrab);
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
      });
      contactTex.dispose();
      irisTex.dispose();
      scleraTex.dispose();
      glintTex.dispose();
      blushTex.dispose();
      starTex.dispose();
      zTex.dispose();
      envRT.dispose();
      pm.dispose();
      renderer.dispose();
    };
  }, []);

  if (failed) return null;

  return (
    <aside className={s.root} data-visible={visible ? 'true' : 'false'} aria-hidden={!visible} aria-label="Pip interactive companion">
      <div ref={stageRef} className={s.stage}>
        <canvas
          ref={canvasRef}
          className={s.canvas}
          aria-label="Pip, a small 3D hover robot that watches your cursor, cheers when tapped, and sleeps when idle"
        />
      </div>
    </aside>
  );
}
