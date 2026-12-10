/**
 * Central GSAP setup. Import gsap / ScrollTrigger from HERE (never directly
 * from 'gsap') so plugins are registered exactly once and defaults apply.
 *
 * SplitText (free since GSAP 3.13) is registered for masked line/word/char
 * reveals — added in Phase 03. ScrambleText (decode effect) added in Phase 04.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { useGSAP } from '@gsap/react';
import { duration, ease, media } from '@/design-system/tokens';

gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin, useGSAP);

gsap.defaults({
  duration: duration.slow,
  ease: ease.outExpo,
});

ScrollTrigger.config({
  // Avoid layout thrash when the mobile URL bar shows/hides
  ignoreMobileResize: true,
});

/**
 * Standard matchMedia conditions. Use with gsap.matchMedia() so every
 * animation has an explicit reduced-motion branch:
 *
 *   const mm = gsap.matchMedia();
 *   mm.add(motionConditions, (ctx) => {
 *     const { reduceMotion, isDesktop } = ctx.conditions!;
 *     ...
 *   });
 */
export const motionConditions = {
  isMobile: media.mobileOnly,
  isTablet: media.tabletOnly,
  isDesktop: media.laptop,
  finePointer: media.finePointer,
  reduceMotion: media.reducedMotion,
} as const;

export { gsap, ScrollTrigger, SplitText, useGSAP };
