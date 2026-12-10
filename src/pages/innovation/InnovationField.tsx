import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { brand } from '@/design-system/tokens';
import type { QualityTier } from '@/lib/three/quality';

/**
 * Innovation hero (WebGL, lazy chunk): a field of ~18k points forming a slowly
 * shifting surface. An Ignition scan band sweeps across it and the surface
 * rises toward the pointer. Runs only while visible; a single frame when
 * motion is reduced.
 */

/** Point density and pixel ratio per quality tier (mobile gets the lightest). */
const DETAIL: Record<Exclude<QualityTier, 'none'>, { nx: number; nz: number; dpr: [number, number]; size: number }> = {
  high: { nx: 180, nz: 100, dpr: [1, 1.75], size: 3.2 },
  medium: { nx: 140, nz: 78, dpr: [1, 1.5], size: 3.6 },
  low: { nx: 100, nz: 56, dpr: [1, 1.25], size: 4.4 },
};

const vertex = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uPointerStrength;
  uniform float uSize;
  varying float vBand;
  varying float vFade;
  varying float vHeight;
  void main() {
    vec3 p = position;
    float h = sin(p.x * 0.55 + uTime * 0.55) * 0.32
            + sin(p.z * 0.85 - uTime * 0.38) * 0.22
            + sin((p.x + p.z) * 0.32 + uTime * 0.27) * 0.38;
    float d = distance(p.xz, uPointer);
    h += exp(-d * d * 0.45) * 1.1 * uPointerStrength;
    p.y = h;
    vHeight = h;
    float x = mod(p.x + 9.0 - uTime * 1.6, 24.0) - 12.0;
    vBand = smoothstep(0.55, 0.0, abs(x));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vFade = smoothstep(-16.0, -4.0, mv.z);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (6.0 / -mv.z) * (1.0 + vBand * 0.8);
  }
`;

const fragment = /* glsl */ `
  uniform vec3 uBone;
  uniform vec3 uIgnition;
  varying float vBand;
  varying float vFade;
  varying float vHeight;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    if (max(abs(c.x), abs(c.y)) > 0.5) discard;
    float lift = smoothstep(0.6, 1.4, vHeight);
    vec3 col = mix(uBone, uIgnition, max(vBand, lift * 0.85));
    float a = (0.28 + 0.6 * vBand + 0.3 * lift) * vFade;
    gl_FragColor = vec4(col, a);
  }
`;

function Field({ reduced, tier }: { reduced: boolean; tier: Exclude<QualityTier, 'none'> }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const pointer = useRef(new THREE.Vector2(0, 0));
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const aim = useMemo(() => new THREE.Vector2(), []);
  const { nx: NX, nz: NZ, size } = DETAIL[tier];

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(NX * NZ * 3);
    let k = 0;
    for (let z = 0; z < NZ; z++) {
      for (let x = 0; x < NX; x++) {
        pos[k++] = (x / (NX - 1) - 0.5) * 18;
        pos[k++] = 0;
        pos[k++] = (z / (NZ - 1) - 0.5) * 10;
      }
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, [NX, NZ]);
  // Free GPU buffers when the page unmounts or the detail changes
  useEffect(() => () => geometry.dispose(), [geometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 2.4 },
      uPointer: { value: new THREE.Vector2(2.5, 0.5) },
      uPointerStrength: { value: 0 },
      uSize: { value: size },
      uBone: { value: new THREE.Color(brand.bone) },
      uIgnition: { value: new THREE.Color(brand.ignition) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  useEffect(() => () => material.current?.dispose(), []);

  useFrame((state, delta) => {
    const m = material.current;
    if (!m) return;
    if (!reduced) m.uniforms.uTime.value += Math.min(delta, 0.05);
    // Pointer → point on the field plane
    state.raycaster.setFromCamera(state.pointer, state.camera);
    if (state.raycaster.ray.intersectPlane(plane, hit)) {
      pointer.current.lerp(aim.set(hit.x, hit.z), 0.08);
      m.uniforms.uPointer.value.copy(pointer.current);
    }
    const target = reduced ? 0 : 1;
    m.uniforms.uPointerStrength.value += (target - m.uniforms.uPointerStrength.value) * 0.03;
  });

  return (
    <points geometry={geometry} rotation={[0, -0.18, 0]}>
      <shaderMaterial ref={material} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} transparent depthWrite={false} />
    </points>
  );
}

export default function InnovationField({
  active,
  reduced,
  tier,
  onReady,
}: {
  active: boolean;
  reduced: boolean;
  tier: Exclude<QualityTier, 'none'>;
  onReady: () => void;
}) {
  return (
    <Canvas
      flat
      dpr={DETAIL[tier].dpr}
      frameloop={reduced ? 'demand' : active ? 'always' : 'never'}
      gl={{ antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance' }}
      camera={{ fov: 38, near: 0.1, far: 40, position: [0, 3.4, 8.2] }}
      onCreated={({ camera }) => {
        camera.lookAt(0, -0.4, 0);
        requestAnimationFrame(() => requestAnimationFrame(onReady));
      }}
      style={{ position: 'absolute', inset: 0 }}
      aria-hidden
      eventSource={typeof document !== 'undefined' ? document.body : undefined}
      eventPrefix="client"
    >
      <color attach="background" args={[brand.graphite]} />
      <Field reduced={reduced} tier={tier} />
    </Canvas>
  );
}
