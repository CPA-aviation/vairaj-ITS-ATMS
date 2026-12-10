import { useEffect } from 'react';
import { prefersReducedMotion } from './capabilities';

/** Runs `onEnter` every time the element enters `threshold` visibility after
 *  leaving the viewport (works inside pinned horizontal tracks too). */
export function useInViewOnce<T extends Element>(ref: React.RefObject<T | null>, onEnter: (el: T) => void | (() => void), threshold = 0.35) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cleanup: void | (() => void);
    let wasVisible = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= threshold) {
          if (!wasVisible) {
            wasVisible = true;
            if (typeof cleanup === 'function') cleanup();
            cleanup = onEnter(el);
          }
        } else if (!entry.isIntersecting) {
          wasVisible = false;
        }
      },
      { threshold: [0, threshold] },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (typeof cleanup === 'function') cleanup();
    };
    // onEnter is defined inline by callers; run once per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, threshold]);
}

/** Toggles a looping animation only while the element is on screen. */
export function useVisibleLoop(ref: React.RefObject<Element | null>, loops: () => gsap.core.Animation[]) {
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const anims = loops();
    const io = new IntersectionObserver(([e]) => anims.forEach((a) => (e.isIntersecting ? a.play() : a.pause())));
    io.observe(el);
    return () => {
      io.disconnect();
      anims.forEach((a) => a.kill());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref]);
}
