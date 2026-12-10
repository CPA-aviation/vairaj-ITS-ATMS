import { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { useLenis } from '@/app/providers/SmoothScrollProvider';

/**
 * Route change → start the new page at the top. Back/Forward keep the
 * browser's restored position. With a `#hash`, the page's useHashScroll then
 * jumps to that anchor once layout has settled.
 *
 * Rendered before <main> in SiteLayout so this layout effect runs BEFORE the
 * new page's own layout effects. Pages create their ScrollTriggers there; if
 * they were created while the window still sat at the previous page's scroll
 * position (e.g. at its footer), every `once` trigger would fire and remove
 * itself during GSAP's refresh loop, which crashed the page.
 */
export function ScrollReset() {
  const { pathname } = useLocation();
  const navType = useNavigationType();
  const lenis = useLenis();
  const first = useRef(true);

  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (navType === 'POP') return;
    lenis?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return null;
}
