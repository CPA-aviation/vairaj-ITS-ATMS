import { media } from '@/design-system/tokens';

/** True on devices with a precise hovering pointer (mouse / trackpad). */
export function hasFinePointer(): boolean {
  return typeof window !== 'undefined' && window.matchMedia(media.finePointer).matches;
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia(media.reducedMotion).matches;
}

/** Rich pointer interactions (custom cursor, magnetic elements) are allowed. */
export function canUseRichPointer(): boolean {
  return hasFinePointer() && !prefersReducedMotion();
}
