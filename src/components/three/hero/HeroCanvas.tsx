import { Canvas } from '@react-three/fiber';
import { brand } from '@/design-system/tokens';
import { qualitySettings, type QualityTier } from '@/lib/three/quality';
import type { HeroState } from '@/components/sections/hero/heroState';
import { ArchitectureScene } from './ArchitectureScene';

type HeroCanvasProps = {
  state: HeroState;
  tier: Exclude<QualityTier, 'none'>;
  /** Render loop runs only while the hero is on screen. */
  active: boolean;
  onReady: () => void;
  onError: () => void;
};

/**
 * WebGL canvas for the hero. Loaded lazily (own chunk with three.js) so the
 * headline paints before any 3D code is parsed.
 */
export default function HeroCanvas({ state, tier, active, onReady, onError }: HeroCanvasProps) {
  const settings = qualitySettings[tier];

  return (
    <Canvas
      flat /* no tone mapping: brand colours render exactly */
      dpr={settings.dpr}
      shadows={settings.shadows ? 'percentage' : false}
      frameloop={state.reduced ? 'demand' : active ? 'always' : 'never'}
      gl={{
        antialias: settings.antialias,
        alpha: false,
        stencil: false,
        powerPreference: 'high-performance',
      }}
      camera={{ fov: 30, near: 0.1, far: 60, position: [9, 6, 10] }}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      aria-hidden
      onCreated={({ gl }) => {
        gl.domElement.addEventListener(
          'webglcontextlost',
          (e) => {
            e.preventDefault();
            onError();
          },
          { once: true },
        );
        // Wait two frames so the first rendered frame is on screen before fading in
        requestAnimationFrame(() => requestAnimationFrame(onReady));
      }}
    >
      <color attach="background" args={[brand.graphite]} />
      <fog attach="fog" args={[brand.graphite, 10, 25]} />
      <ArchitectureScene state={state} settings={settings} />
    </Canvas>
  );
}
