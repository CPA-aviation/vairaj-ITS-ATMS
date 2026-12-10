import { useEffect, type RefObject } from 'react';
import { gsap } from '@/lib/motion/gsap';
import { canUseRichPointer } from '@/lib/motion/capabilities';

type MagneticOptions = {
  /** Turn the effect on/off without changing hook order. Default true. */
  enabled?: boolean;
  /** Fraction of the pointer offset the element follows (0–1). */
  strength?: number;
  /** Extra activation area around the element, in px. */
  padding?: number;
  /** Optional inner element that moves further, for a layered feel. */
  innerSelector?: string;
};

/**
 * Pulls an element toward the pointer while it is nearby, then settles back
 * with an expo ease (no bounce). Fine pointers only; off with reduced motion.
 * The element also gets data-magnetic so the cursor can react to it.
 */
export function useMagnetic<T extends HTMLElement>(
  ref: RefObject<T | null>,
  { enabled = true, strength = 0.3, padding = 24, innerSelector }: MagneticOptions = {},
) {
  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el || !canUseRichPointer()) return;

    el.dataset.magnetic = '';
    const inner = innerSelector ? el.querySelector<HTMLElement>(innerSelector) : null;
    const toX = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const toY = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
    const innerX = inner ? gsap.quickTo(inner, 'x', { duration: 0.5, ease: 'power3.out' }) : null;
    const innerY = inner ? gsap.quickTo(inner, 'y', { duration: 0.5, ease: 'power3.out' }) : null;
    let active = false;

    const onMove = (e: PointerEvent) => {
      // Measure the untransformed box so the pull does not feed back on itself
      const rect = el.getBoundingClientRect();
      const tx = Number(gsap.getProperty(el, 'x')) || 0;
      const ty = Number(gsap.getProperty(el, 'y')) || 0;
      const left = rect.left - tx;
      const top = rect.top - ty;
      const inside =
        e.clientX > left - padding &&
        e.clientX < left + rect.width + padding &&
        e.clientY > top - padding &&
        e.clientY < top + rect.height + padding;

      if (inside) {
        const dx = e.clientX - (left + rect.width / 2);
        const dy = e.clientY - (top + rect.height / 2);
        toX(dx * strength);
        toY(dy * strength);
        innerX?.(dx * strength * 0.5);
        innerY?.(dy * strength * 0.5);
        active = true;
      } else if (active) {
        active = false;
        gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: 'expo.out', overwrite: true });
        if (inner) gsap.to(inner, { x: 0, y: 0, duration: 0.8, ease: 'expo.out', overwrite: true });
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      gsap.killTweensOf(el);
      if (inner) gsap.killTweensOf(inner);
      gsap.set(el, { clearProps: 'transform' });
      if (inner) gsap.set(inner, { clearProps: 'transform' });
      delete el.dataset.magnetic;
    };
  }, [ref, enabled, strength, padding, innerSelector]);
}
