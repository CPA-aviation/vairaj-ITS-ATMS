import { useEffect } from 'react';
import { prefersReducedMotion } from './capabilities';

/** Runs `onEnter` once when the element first becomes visible (works inside
 *  pinned horizontal tracks, where ScrollTrigger positions differ). */
export function useInViewOnce<T extends Element>(ref: React.RefObject<T | null>, onEnter: (el: T) => void | (() => void), threshold = 0.35) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cleanup: void | (() => void);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          cleanup = onEnter(el);
          io.disconnect();
        }
      },
      { threshold },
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
