import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Container } from '@/components/layout/Container';
import { Button } from '@/components/ui/Button';
import { primaryNav, contactNav } from '@/config/navigation';
import { gsap, useGSAP } from '@/lib/motion/gsap';
import { introStarted, introTiming, wait, whenFontsReady } from '@/lib/motion/intro';
import { prefersReducedMotion } from '@/lib/motion/capabilities';
import { useMagnetic } from '@/hooks/useMagnetic';
import { Wordmark } from './Wordmark';
import { MobileMenu } from './MobileMenu';
import { prefetchRoute } from '@/app/prefetch';
import styles from './SiteHeader.module.css';

/**
 * Site header: wordmark · centre links · Contact CTA.
 * Transparent over the hero; gains a graphite backdrop once the page scrolls.
 * Below 1024px the centre links collapse into the overlay menu.
 */
export function SiteHeader() {
  const headerRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useMagnetic(toggleRef, { strength: 0.25 });

  // --- Scrolled state -------------------------------------------------------
  useEffect(() => {
    const header = headerRef.current!;
    let last = -1;
    const update = () => {
      const scrolled = window.scrollY > 24 ? 1 : 0;
      if (scrolled !== last) {
        last = scrolled;
        header.dataset.scrolled = scrolled ? 'true' : 'false';
      }
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  // --- Close the menu on navigation, and when the desktop nav takes over ----
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const desktop = window.matchMedia('(min-width: 1024px)');
    const onChange = () => {
      if (!desktop.matches) return;
      setMenuOpen(false);
      // The toggle and dialog are now display:none. Leave keyboard focus on
      // the visible navigation rather than a disappearing menu control.
      const links = listRef.current;
      (links?.querySelector<HTMLElement>('[aria-current="page"]') ?? links?.querySelector('a'))?.focus({ preventScroll: true });
    };
    desktop.addEventListener('change', onChange);
    onChange();
    return () => desktop.removeEventListener('change', onChange);
  }, [menuOpen]);

  // --- Hover indicator: one Ignition hairline that glides between links ----
  const moveIndicatorTo = useCallback((target: HTMLElement | null, immediate = false) => {
    const indicator = indicatorRef.current;
    const list = listRef.current;
    if (!indicator || !list) return;
    if (!target) {
      gsap.to(indicator, { scaleX: 0, duration: immediate ? 0 : 0.4, ease: 'power3.out', overwrite: 'auto' });
      return;
    }
    const listBox = list.getBoundingClientRect();
    const box = target.getBoundingClientRect();
    gsap.to(indicator, {
      x: box.left - listBox.left,
      scaleX: box.width,
      duration: immediate ? 0 : 0.55,
      ease: 'expo.out',
      overwrite: 'auto',
    });
  }, []);

  const activeLink = useCallback(
    () => listRef.current?.querySelector<HTMLElement>('a[aria-current="page"] [data-label]') ?? null,
    [],
  );

  useLayoutEffect(() => {
    moveIndicatorTo(activeLink(), true);
    const onResize = () => moveIndicatorTo(activeLink(), true);
    window.addEventListener('resize', onResize);
    document.fonts?.ready.then(onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [location.pathname, moveIndicatorTo, activeLink]);

  // --- Entrance -------------------------------------------------------------
  useGSAP(
    (_ctx, contextSafe) => {
      const items = gsap.utils.toArray<HTMLElement>('[data-nav-reveal], [data-nav-indicator]');
      if (prefersReducedMotion()) {
        gsap.from(items, { autoAlpha: 0, duration: 0.2, ease: 'none' });
        return;
      }
      gsap.set(items, { autoAlpha: 0, y: -14 });
      // On the home page, join the hero's intro sequence; elsewhere reveal quickly.
      const onHome = location.pathname === '/';
      const delay = onHome ? introTiming.nav : 0.1;
      const play = contextSafe!(() => {
        gsap.to(items, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.05, delay });
      });
      const start = onHome ? Promise.race([introStarted, wait(2400)]) : whenFontsReady();
      start.then(play);
    },
    { scope: headerRef },
  );

  return (
    <header ref={headerRef} className={styles.header} data-surface="graphite" data-menu-open={menuOpen} data-scrolled="false">
      <div className={styles.backdrop} aria-hidden="true" />
      <Container className={styles.bar}>
        <div className={styles.start} data-nav-reveal>
          <Wordmark onClick={() => setMenuOpen(false)} />
        </div>

        <nav className={styles.nav} aria-label="Primary">
          <ul
            ref={listRef}
            role="list"
            className={styles.list}
            onMouseLeave={() => moveIndicatorTo(activeLink())}
          >
            {primaryNav.map((item) => (
              <li key={item.to} data-nav-reveal>
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  className={styles.link}
                  onMouseEnter={(e) => {
                    prefetchRoute(item.to);
                    moveIndicatorTo(e.currentTarget.querySelector('[data-label]'));
                  }}
                  onFocus={(e) => {
                    prefetchRoute(item.to);
                    moveIndicatorTo(e.currentTarget.querySelector('[data-label]'));
                  }}
                  onBlur={() => moveIndicatorTo(activeLink())}
                >
                  <span className={styles.roll} data-label>
                    <span>{item.label}</span>
                    <span aria-hidden="true">{item.label}</span>
                  </span>
                </NavLink>
              </li>
            ))}
          </ul>
          <span ref={indicatorRef} className={styles.indicator} aria-hidden="true" data-nav-indicator />
        </nav>

        <div className={styles.end}>
          <div
            className={styles.cta}
            data-nav-reveal
            onPointerEnter={() => prefetchRoute(contactNav.to)}
            onFocus={() => prefetchRoute(contactNav.to)}
          >
            <Button to={contactNav.to} variant="secondary" size="small" magnetic>
              {contactNav.label}
            </Button>
          </div>
          <button
            ref={toggleRef}
            type="button"
            className={styles.toggle}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            onClick={() => setMenuOpen((v) => !v)}
            data-nav-reveal
          >
            <span className={styles.toggleText}>{menuOpen ? 'Close' : 'Menu'}</span>
            <span className={styles.toggleIcon} aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
        </div>
      </Container>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} toggleRef={toggleRef} />
    </header>
  );
}
