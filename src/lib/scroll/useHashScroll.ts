import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ScrollTrigger } from '@/lib/motion/gsap';
import { whenFontsReady } from '@/lib/motion/intro';
import { useLenis } from '@/app/providers/SmoothScrollProvider';
import { scrollToId } from './scrollTo';

/**
 * Honours `#section` in the URL on the home page — after fonts and every
 * ScrollTrigger (pins add height) have settled, so the jump lands exactly.
 * Used for /contact and /capabilities redirects, footer links and deep links.
 */
export function useHashScroll() {
  const { hash, key } = useLocation();
  const lenis = useLenis();

  useEffect(() => {
    if (!hash) return;
    const id = decodeURIComponent(hash.slice(1));
    let cancelled = false;
    whenFontsReady().then(() => {
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (cancelled) return;
          ScrollTrigger.refresh();
          scrollToId(id, { lenis, immediate: true });
        }),
      );
    });
    return () => {
      cancelled = true;
    };
    // key: re-run when the same hash is navigated to again
  }, [hash, key, lenis]);
}
