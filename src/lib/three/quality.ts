/**
 * WebGL capability detection and quality tiers for the hero scene.
 * 'none' → render the static SVG fallback instead of WebGL.
 */
export type QualityTier = 'high' | 'medium' | 'low' | 'none';

export type QualitySettings = {
  dpr: [number, number];
  shadows: boolean;
  dust: number;
  antialias: boolean;
};

export const qualitySettings: Record<Exclude<QualityTier, 'none'>, QualitySettings> = {
  high: { dpr: [1, 1.75], shadows: true, dust: 650, antialias: true },
  medium: { dpr: [1, 1.5], shadows: false, dust: 420, antialias: true },
  low: { dpr: [1, 1.25], shadows: false, dust: 260, antialias: true },
};

export function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    if (!gl) return false;
    // Release the probe context immediately
    (gl as WebGLRenderingContext).getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

type NavigatorHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

export function detectQualityTier(): QualityTier {
  if (typeof window === 'undefined') return 'none';

  // Developer override for testing the fallback: ?webgl=0
  if (import.meta.env.DEV && new URLSearchParams(window.location.search).get('webgl') === '0') return 'none';

  const nav = navigator as NavigatorHints;
  if (nav.connection?.saveData) return 'none';
  if (!isWebGLAvailable()) return 'none';

  const width = window.innerWidth;
  const memory = nav.deviceMemory ?? 8;
  const cores = nav.hardwareConcurrency ?? 8;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (memory < 2 || cores < 2) return 'none';
  if (width >= 1024 && finePointer && memory >= 4 && cores >= 4) return 'high';
  if (width >= 640) return 'medium';
  return 'low';
}
