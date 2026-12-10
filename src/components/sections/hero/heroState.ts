/**
 * Mutable state shared between the hero's DOM layer (GSAP, ScrollTrigger,
 * pointer) and the WebGL scene. Plain object + refs: no React re-renders on
 * every frame.
 */
export type HeroState = {
  /** Entrance progress 0 → 1 (tweened by GSAP once the scene is ready). */
  intro: number;
  /** Scroll progress through the hero stage 0 → 1. */
  scroll: number;
  /** Pointer position, normalised −1 → 1 (0 at centre). */
  pointer: { x: number; y: number };
  /** Layer label elements, bottom → top, positioned by the scene each frame. */
  labels: (HTMLElement | null)[];
  /** Reduced motion: static composition, no idle animation. */
  reduced: boolean;
  /** Free vertical band for the 3D object on portrait screens, in px from the
   *  top of the hero (between the header and the headline). 0 = unknown. */
  frame: { top: number; bottom: number };
};

export function createHeroState(reduced: boolean): HeroState {
  return {
    intro: reduced ? 1 : 0,
    scroll: 0,
    pointer: { x: 0, y: 0 },
    labels: [],
    reduced,
    frame: { top: 0, bottom: 0 },
  };
}

/** The four layers of the architecture, bottom → top. Details map only to the
 *  company's authorised business areas (see config/site.ts). */
export const heroLayers = [
  { index: '01', title: 'Infrastructure', detail: 'Data centre · servers · hardware' },
  { index: '02', title: 'Cloud & Platforms', detail: 'Cloud · networking · security' },
  { index: '03', title: 'Software', detail: 'Applications · web · mobile · ERP' },
  { index: '04', title: 'Intelligence', detail: 'AI · automation' },
] as const;
