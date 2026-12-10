import { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { gsap } from '@/lib/motion/gsap';
import { prefersReducedMotion } from '@/lib/motion/capabilities';
import { useLenis } from '@/app/providers/SmoothScrollProvider';
import { allNav } from '@/config/navigation';
import s from './PageTransition.module.css';

/**
 * Route transition that never delays navigation: the new page renders
 * immediately, already covered by a graphite curtain, which then lifts away
 * (≈0.75s) with the page name. Pointer events pass through, so the page is
 * usable at once. Also resets scroll and moves focus for screen readers.
 * Reduced motion: no curtain.
 */
export function PageTransition() {
  const { pathname, hash } = useLocation();
  const navType = useNavigationType();
  const lenis = useLenis();
  const curtain = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const first = useRef(true);

  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    // Scroll: new pages start at the top (Back/Forward keep the browser's position;
    // `#hash` links are handled by the page's useHashScroll).
    if (navType !== 'POP' && !hash) {
      lenis?.scrollTo(0, { immediate: true, force: true });
      window.scrollTo(0, 0);
    }
    lenis?.resize();
    // Focus: land screen-reader and keyboard users at the start of the new page.
    if (!hash) document.getElementById('main')?.focus({ preventScroll: true });

    const el = curtain.current;
    const text = label.current;
    if (prefersReducedMotion() || !el || !text) return;
    text.textContent = allNav.find((n) => n.to === pathname)?.label ?? '';
    const tl = gsap.timeline();
    tl.set(el, { yPercent: 0, autoAlpha: 1 })
      .set(text, { yPercent: 0, autoAlpha: 1 })
      .to(text, { yPercent: -60, autoAlpha: 0, duration: 0.45, ease: 'power3.in' }, 0.12)
      .to(el, { yPercent: -100, duration: 0.75, ease: 'expo.inOut' }, 0.12)
      .set(el, { autoAlpha: 0 });
    return () => {
      tl.kill();
      gsap.set(el, { autoAlpha: 0 });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <div ref={curtain} className={s.curtain} aria-hidden="true">
      <span className={s.edge} />
      <span ref={label} className={s.label} />
    </div>
  );
}
