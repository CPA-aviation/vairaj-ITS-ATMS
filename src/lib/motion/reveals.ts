/**
 * Reusable scroll-reveal building blocks (Phase 03). Each returns the GSAP
 * animation it creates, so callers inside useGSAP() get automatic cleanup.
 * Every helper is motion-only: call them inside a reduced-motion-aware
 * gsap.matchMedia() branch.
 */
import { gsap } from './gsap';
import { duration, ease, motionLimits } from '@/design-system/tokens';

/** ScrollTrigger config that replays entrance animations every time the
 *  element enters or re-enters the viewport (instead of playing once). */
export function replayTrigger(
  trigger: gsap.DOMTarget | undefined,
  start = 'top 82%',
  end = 'bottom 35%',
) {
  return {
    trigger,
    start,
    end,
    toggleActions: 'restart none restart reset',
  };
}

/** clip-path start shapes: the frame opens from this edge. */
export const clipShapes = {
  bottom: 'inset(100% 0% 0% 0%)',
  top: 'inset(0% 0% 100% 0%)',
  left: 'inset(0% 100% 0% 0%)',
  right: 'inset(0% 0% 0% 100%)',
  centre: 'inset(50% 50% 50% 50%)',
  open: 'inset(0% 0% 0% 0%)',
} as const;
export type ClipFrom = Exclude<keyof typeof clipShapes, 'open'>;

type TriggerOpts = { trigger?: Element; start?: string };

/**
 * Clip-path reveal of a frame, with its inner layer settling from a larger
 * scale at the same time (plays once when it enters).
 */
export function clipReveal(
  frame: Element,
  inner: Element | null,
  { from = 'bottom', trigger = frame, start = 'top 82%', delay = 0 }: TriggerOpts & { from?: ClipFrom; delay?: number } = {},
) {
  const tl = gsap.timeline({ delay, scrollTrigger: replayTrigger(trigger, start) });
  tl.fromTo(
    frame,
    { clipPath: clipShapes[from] },
    { clipPath: clipShapes.open, duration: duration.cinematic, ease: ease.inOutQuart },
  );
  if (inner) {
    tl.fromTo(
      inner,
      { scale: motionLimits.imageRevealScale + 0.1 },
      { scale: 1, duration: duration.cinematic + 0.4, ease: ease.outExpo },
      0,
    );
  }
  return tl;
}

/**
 * Scroll-linked drift: the layer travels vertically and eases its scale
 * across the time the trigger is in view (parallax + scroll scaling).
 */
export function scrubDrift(
  layer: Element,
  { trigger = layer, distance = 8, scaleFrom = 1.12, scaleTo = 1 }: { trigger?: Element; distance?: number; scaleFrom?: number; scaleTo?: number } = {},
) {
  return gsap.fromTo(
    layer,
    { yPercent: -distance, scale: scaleFrom },
    {
      yPercent: distance,
      scale: scaleTo,
      ease: 'none',
      scrollTrigger: { trigger, start: 'top bottom', end: 'bottom top', scrub: true },
    },
  );
}

/** Masked rise: targets travel up from below their (overflow-clipped) parent. */
export function maskRise(
  targets: gsap.TweenTarget,
  { trigger, start = 'top 80%', stagger = 0.06, dur = 1.1 }: TriggerOpts & { stagger?: number; dur?: number } = {},
) {
  return gsap.fromTo(
    targets,
    { yPercent: 115 },
    {
      yPercent: 0,
      duration: dur,
      ease: ease.outExpo,
      stagger,
      scrollTrigger: trigger ? replayTrigger(trigger, start) : undefined,
    },
  );
}

/**
 * Draws SVG strokes. Paths must use pathLength="1" so dash values are
 * normalised. Scrubbed when `scrub` is set, otherwise replays on re-entry.
 */
export function drawStrokes(
  paths: gsap.TweenTarget,
  { trigger, start = 'top 75%', end = 'bottom 60%', scrub, stagger = 0.08 }: TriggerOpts & { end?: string; scrub?: boolean | number; stagger?: number },
) {
  return gsap.fromTo(
    paths,
    { strokeDasharray: 1, strokeDashoffset: 1 },
    {
      strokeDashoffset: 0,
      ease: scrub ? 'none' : ease.inOutQuart,
      duration: scrub ? 1 : duration.cinematic,
      stagger,
      scrollTrigger: scrub
        ? { trigger, start, end, scrub }
        : replayTrigger(trigger, start),
    },
  );
}
