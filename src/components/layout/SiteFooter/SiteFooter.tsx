import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { site } from '@/config/site';
import { allNav } from '@/config/navigation';
import { techCapabilities, techAnchor } from '@/config/pages/techCapabilities';
import { solutions } from '@/config/pages/solutions';
import { scrollToId } from '@/lib/scroll/scrollTo';
import { useLenis } from '@/app/providers/SmoothScrollProvider';
import { gsap, useGSAP } from '@/lib/motion/gsap';
import { media } from '@/design-system/tokens';
import s from './SiteFooter.module.css';

/**
 * Premium footer (Phase 06, links updated for the inner pages in Phase 07).
 * Every link points at a real page or section. No contact details are shown
 * because none are verified in config/site.ts.
 */

const DESCRIPTION =
  'Software, AI, cloud, security, enterprise systems and hardware — alongside IT-enabled services, workforce solutions, professional development and research.';

const NAV = allNav.map((n) => ({ label: n.label, to: n.to }));

const pick = (slug: string) => techCapabilities.find((c) => c.slug === slug)!;

/** "Technology & Business" — four technology capabilities and four business solutions. */
const TECH_LINKS = ['software-engineering', 'ai-automation', 'cloud-computing', 'cybersecurity'].map((slug) => ({
  label: pick(slug).title,
  to: `/capabilities#${techAnchor(pick(slug))}`,
}));
const BUSINESS_LINKS = ['bpo-it-enabled-services', 'recruitment-staffing', 'education-professional-training', 'research-development-consultancy'].map(
  (slug) => {
    const sol = solutions.find((x) => x.slug === slug)!;
    return { label: sol.title, to: `/solutions#${sol.slug}` };
  },
);

/** Internal link: smooth-scrolls when the target is on the current page; otherwise routes. */
function SectionLink({ to, children, className }: { to: string; children: ReactNode; className?: string }) {
  const { pathname } = useLocation();
  const lenis = useLenis();
  const [path, hash] = to.split('#');
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (path !== pathname || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    if (hash) {
      scrollToId(hash, { lenis });
      return;
    }
    if (lenis) lenis.scrollTo(0, { duration: 1.4 });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
    history.replaceState(history.state, '', path);
    document.getElementById('main')?.focus({ preventScroll: true });
  };
  return (
    <Link to={to} className={className} onClick={onClick}>
      {children}
    </Link>
  );
}

/** Small animated stack: three layers that settle, with a signal travelling through. */
function StackMark() {
  return (
    <svg className={s.mark} viewBox="0 0 120 120" aria-hidden="true" data-mark>
      <g className={s.markLayers}>
        <path data-layer d="M60 22 100 42 60 62 20 42Z" />
        <path data-layer d="M60 42 100 62 60 82 20 62Z" />
        <path data-layer d="M60 62 100 82 60 102 20 82Z" />
      </g>
      <path className={s.markSignal} data-signal pathLength={1} d="M20 42 60 62 100 42 100 62 60 82 20 62 20 82 60 102 100 82" />
    </svg>
  );
}

export function SiteFooter() {
  const root = useRef<HTMLElement>(null);
  const year = new Date().getFullYear();
  const lenis = useLenis();
  const { pathname } = useLocation();

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();
      mm.add(media.motionOK, () => {
        // Entrance: rules draw, wordmark rises
        gsap.fromTo(q('[data-f-rule]'), { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: 'expo.inOut', stagger: 0.08, scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
        gsap.fromTo(q('[data-f-word]'), { yPercent: 110 }, { yPercent: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: q('[data-f-word]')[0], start: 'top 95%', once: true } });

        // Mark: layers breathe apart; signal travels. Runs only while the footer is visible.
        const tl = gsap.timeline({ repeat: -1, paused: true, defaults: { ease: 'sine.inOut' } });
        tl.to(q('[data-layer]'), { y: (i) => (i - 1) * 5, duration: 1.6, stagger: 0.12 })
          .to(q('[data-layer]'), { y: 0, duration: 1.6, stagger: 0.12 })
          .fromTo(q('[data-signal]'), { strokeDashoffset: 1 }, { strokeDashoffset: -1, duration: 3.2, ease: 'none' }, 0);
        const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? tl.play() : tl.pause()), { threshold: 0 });
        io.observe(q('[data-mark]')[0]);

        // Back-to-top ring shows overall page progress
        const ring = q('[data-top-ring]')[0] as unknown as SVGCircleElement | undefined;
        let raf = 0;
        const update = () => {
          raf = 0;
          const max = document.documentElement.scrollHeight - window.innerHeight;
          ring?.style.setProperty('stroke-dashoffset', String(1 - (max > 0 ? window.scrollY / max : 0)));
        };
        const onScroll = () => {
          if (!raf) raf = requestAnimationFrame(update);
        };
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
          io.disconnect();
          window.removeEventListener('scroll', onScroll);
          if (raf) cancelAnimationFrame(raf);
        };
      });
    },
    { scope: root },
  );

  // Reset the ring when the page changes
  useEffect(() => {
    window.dispatchEvent(new Event('scroll'));
  }, [pathname]);

  const toTop = () => {
    if (lenis) lenis.scrollTo(0, { duration: 1.6 });
    else window.scrollTo({ top: 0, behavior: window.matchMedia(media.reducedMotion).matches ? 'auto' : 'smooth' });
    // Keyboard users land at the start of the page
    const skip = document.querySelector<HTMLElement>('.skip-link');
    (skip ?? document.getElementById('main'))?.focus({ preventScroll: true });
  };

  return (
    <footer ref={root} className={s.footer} data-surface="graphite" aria-labelledby="footer-title">
      <h2 id="footer-title" className="visually-hidden">
        Site footer
      </h2>
      <div className={`l-container ${s.inner}`}>
        <div className={s.top}>
          <div className={s.brand}>
            <StackMark />
            <p className={s.description}>{DESCRIPTION}</p>
          </div>

          <nav className={s.col} aria-labelledby="footer-nav">
            <h3 id="footer-nav" className={s.colTitle}>
              Navigation
            </h3>
            <ul role="list">
              {NAV.map((l) => (
                <li key={l.to}>
                  <SectionLink to={l.to} className={s.link}>
                    {l.label}
                  </SectionLink>
                </li>
              ))}
            </ul>
          </nav>

          <nav className={s.col} aria-labelledby="footer-tech">
            <h3 id="footer-tech" className={s.colTitle}>
              Technology &amp; Business
            </h3>
            <div className={s.twoLists}>
              <ul role="list" aria-label="Technology">
                {TECH_LINKS.map((l) => (
                  <li key={l.to}>
                    <SectionLink to={l.to} className={s.link}>
                      {l.label}
                    </SectionLink>
                  </li>
                ))}
              </ul>
              <ul role="list" aria-label="Business">
                {BUSINESS_LINKS.map((l) => (
                  <li key={l.to}>
                    <SectionLink to={l.to} className={s.link}>
                      {l.label}
                    </SectionLink>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          <div className={s.col}>
            <h3 className={s.colTitle}>Contact</h3>
            <p className={s.contactText}>Tell us about a requirement, a challenge or an idea.</p>
            <SectionLink to="/contact" className={s.contactLink}>
              <span>Send an enquiry</span>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M1 8h13M9 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.25" />
              </svg>
            </SectionLink>
          </div>
        </div>

        <div className={s.rule} data-f-rule aria-hidden="true" />

        <div className={s.wordWrap} aria-hidden="true">
          <span className={s.word} data-f-word>
            {site.name}
          </span>
        </div>

        <div className={s.rule} data-f-rule aria-hidden="true" />

        <div className={s.bottom}>
          <p className={s.copy}>
            © {year} {site.name}. All rights reserved.
          </p>
          <button type="button" className={s.toTop} onClick={toTop} data-cursor-label="Top">
            <span>Back to top</span>
            <svg viewBox="0 0 40 40" aria-hidden="true">
              <circle className={s.ringBase} cx="20" cy="20" r="18" />
              <circle className={s.ring} data-top-ring cx="20" cy="20" r="18" pathLength={1} />
              <path d="M20 27V13M14 19l6-6 6 6" fill="none" stroke="currentColor" strokeWidth="1.25" />
            </svg>
          </button>
        </div>
      </div>
    </footer>
  );
}
