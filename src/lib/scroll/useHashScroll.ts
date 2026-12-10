import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ScrollTrigger } from '@/lib/motion/gsap';
import { whenFontsReady } from '@/lib/motion/intro';
import { useLenis } from '@/app/providers/SmoothScrollProvider';
import { idFromHash, scrollToId } from './scrollTo';

/** Resolve a route's fragment after fonts and pinned layouts are measured. */
export function useHashScroll() {
  const { hash, key } = useLocation();
  const lenis = useLenis();

  useEffect(() => {
    const id = idFromHash(hash);
    if (!id) return;
    let cancelled = false;
    const timers: number[] = [];

    const jump = () => {
      // A same-page index click can replace the hash without a route render.
      if (cancelled || window.location.hash !== hash) return;
      ScrollTrigger.refresh();
      scrollToId(id, { lenis, immediate: true, updateHash: false });
    };

    whenFontsReady().then(() => {
      if (cancelled) return;
      requestAnimationFrame(() => requestAnimationFrame(jump));
      // Desktop pins (and late layout) can move the target after the first jump.
      timers.push(window.setTimeout(jump, 120), window.setTimeout(jump, 480));
    });

    return () => {
      cancelled = true;
      timers.forEach((timer) => window.clearTimeout(timer));
    };
    // key: re-run when the same hash is navigated to again
  }, [hash, key, lenis]);
}
