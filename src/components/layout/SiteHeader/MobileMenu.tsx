import { useEffect, useRef, type RefObject } from 'react';
import { NavLink } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { allNav } from '@/config/navigation';
import { gsap } from '@/lib/motion/gsap';
import { prefersReducedMotion } from '@/lib/motion/capabilities';
import { useLenis } from '@/app/providers/SmoothScrollProvider';
import { prefetchRoute } from '@/app/prefetch';
import styles from './MobileMenu.module.css';

type MobileMenuProps = {
  open: boolean;
  onClose: () => void;
  toggleRef: RefObject<HTMLButtonElement | null>;
};

/**
 * Full-screen overlay menu for < 1024px. Opens with a graphite panel wiping
 * down (clip-path) and links rising from masks; closes faster than it opens.
 * Traps focus, closes on Escape, locks page scroll while open.
 */
export function MobileMenu({ open, onClose, toggleRef }: MobileMenuProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const closeRef = useRef<gsap.core.Tween | null>(null);
  const lenis = useLenis();
  const isFirst = useRef(true);

  // Build the timeline once
  useEffect(() => {
    const root = rootRef.current!;
    const links = root.querySelectorAll('[data-menu-link]');
    const meta = root.querySelectorAll('[data-menu-meta]');
    const reduce = prefersReducedMotion();

    gsap.set(root, { autoAlpha: 0 });
    const tl = gsap.timeline({ paused: true });
    if (reduce) {
      tl.to(root, { autoAlpha: 1, duration: 0.2, ease: 'none' });
    } else {
      tl.set(root, { autoAlpha: 1 })
        .fromTo(
          root,
          { clipPath: 'inset(0% 0% 100% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'power4.inOut' },
        )
        .fromTo(links, { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06 }, 0.35)
        .fromTo(meta, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'expo.out', stagger: 0.08 }, 0.6);
    }
    tlRef.current = tl;
    return () => {
      tl.kill();
      closeRef.current?.kill();
    };
  }, []);

  // Play / reverse
  useEffect(() => {
    const tl = tlRef.current;
    const root = rootRef.current;
    if (!tl || !root) return;
    if (isFirst.current) {
      isFirst.current = false;
      if (!open) return;
    }
    if (open) {
      if (navRef.current) navRef.current.scrollTop = 0;
      closeRef.current?.kill(); // stop an in-progress close only
      tl.restart();
      // Focus the first link once it is visible
      const first = root.querySelector<HTMLElement>('[data-menu-focus]');
      const timer = window.setTimeout(() => {
        if (document.activeElement === toggleRef.current || document.activeElement === document.body) {
          first?.focus({ preventScroll: true });
        }
      }, 350);
      return () => window.clearTimeout(timer);
    } else {
      // Dedicated exit (0.55s) — faster than the 1.4s entrance
      tl.pause();
      if (prefersReducedMotion()) {
        closeRef.current = gsap.to(root, { autoAlpha: 0, duration: 0.2, ease: 'none' });
      } else {
        closeRef.current = gsap.to(root, {
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: 0.55,
          ease: 'power4.inOut',
          onComplete: () => {
            gsap.set(root, { autoAlpha: 0 });
          },
        });
      }
    }
  }, [open, toggleRef]);

  // Release exactly this menu's lock on close, unmount or pointer/breakpoint change.
  useEffect(() => {
    if (!open) return;
    document.documentElement.dataset.menuOpen = 'true';
    lenis?.stop();
    return () => {
      delete document.documentElement.dataset.menuOpen;
      lenis?.start();
    };
  }, [open, lenis]);

  // Escape + focus trap
  useEffect(() => {
    if (!open) return;
    const root = rootRef.current!;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        toggleRef.current?.focus();
        return;
      }
      if (e.key !== 'Tab') return;
      const focusables = [
        toggleRef.current,
        ...root.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
      ].filter(Boolean) as HTMLElement[];
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose, toggleRef]);

  return (
    <div
      ref={rootRef}
      id="site-menu"
      className={styles.menu}
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      aria-hidden={!open}
      inert={!open}
      data-surface="graphite"
    >
      <nav ref={navRef} aria-label="Mobile" className={styles.inner} data-lenis-prevent>
        <ol role="list" className={styles.list}>
          {allNav.map((item, i) => (
            <li key={item.to} className={styles.item}>
              <NavLink
                to={item.to}
                end={item.to === '/'}
                className={styles.link}
                onPointerEnter={() => prefetchRoute(item.to)}
                onFocus={() => prefetchRoute(item.to)}
                onClick={onClose}
                data-menu-focus={i === 0 ? '' : undefined}
              >
                <span className={styles.mask}>
                  <span className={styles.linkInner} data-menu-link>
                    <span className={`${styles.index} t-index`}>{String(i + 1).padStart(2, '0')}</span>
                    <span className={styles.label}>{item.label}</span>
                  </span>
                </span>
              </NavLink>
            </li>
          ))}
        </ol>

        <div className={styles.footer}>
          <div data-menu-meta>
            <Button to="/contact" variant="primary" onClick={onClose}>
              Start a Conversation
            </Button>
          </div>
        </div>
      </nav>
    </div>
  );
}
