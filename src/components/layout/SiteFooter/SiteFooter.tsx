import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { site } from '@/config/site';
import { contactItems, linkedinUrl } from '@/config/company';
import { allNav } from '@/config/navigation';
import { techCapabilities, techAnchor } from '@/config/pages/techCapabilities';
import { solutions } from '@/config/pages/solutions';
import { scrollToId } from '@/lib/scroll/scrollTo';
import { useLenis } from '@/app/providers/SmoothScrollProvider';
import { gsap, useGSAP } from '@/lib/motion/gsap';
import { replayTrigger } from '@/lib/motion/reveals';
import { media } from '@/design-system/tokens';
import s from './SiteFooter.module.css';

/**
 * Premium footer (Phase 06, links updated for the inner pages in Phase 07).
 * Every link points at a real page or section. Contact details come from
 * config/company.ts and appear only once they are filled in there.
 */

const DESCRIPTION =
  'Intelligent transport & traffic systems, software, AI, cloud, security, enterprise systems and hardware — alongside IT-enabled services, workforce solutions, professional development and research.';

const NAV = allNav.map((n) => ({ label: n.label, to: n.to }));

const pick = (slug: string) => techCapabilities.find((c) => c.slug === slug)!;

/** "Technology & Business" — ITS & ATMS plus four technology capabilities, and four business solutions. */
const TECH_LINKS = [
  { label: 'ITS & ATMS', to: `/capabilities#${techAnchor(pick('its-atms'))}` },
  ...['software-engineering', 'ai-automation', 'cloud-computing', 'cybersecurity'].map((slug) => ({
    label: pick(slug).title,
    to: `/capabilities#${techAnchor(pick(slug))}`,
  })),
];
const CONTACT = contactItems().filter((c) => c.key !== 'whatsapp');
const LINKEDIN = linkedinUrl();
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

export function SiteFooter() {
  const root = useRef<HTMLElement>(null);
  const wordWrapRef = useRef<HTMLDivElement>(null);
  const sparkCanvasRef = useRef<HTMLCanvasElement>(null);
  const year = new Date().getFullYear();
  const lenis = useLenis();
  const { pathname } = useLocation();

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();
      mm.add(media.motionOK, () => {
        // Entrance: rules draw, wordmark rises (replays whenever scrolled into view)
        gsap.fromTo(q('[data-f-rule]'), { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: 'expo.inOut', stagger: 0.08, scrollTrigger: replayTrigger(el, 'top 88%', 'bottom top') });
        gsap.fromTo(q('[data-f-word]'), { yPercent: 110 }, { yPercent: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: replayTrigger(q('[data-f-word]')[0], 'top 95%', 'bottom top') });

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

  // Liquid spark lighting effect on footer company wordmark when hovered
  useEffect(() => {
    const wrap = wordWrapRef.current;
    const cv = sparkCanvasRef.current;
    if (!wrap || !cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia(media.reducedMotion);
    type Spark = {
      x: number;
      y: number;
      px: number;
      py: number;
      vx: number;
      vy: number;
      life: number;
      decay: number;
      size: number;
      kind: 0 | 1 | 2;
    };
    const sparks: Spark[] = [];
    let w = 1;
    let h = 1;
    let dpr = 1;
    let raf = 0;
    let prev = 0;
    let curX = 0;
    let curY = 0;
    let targetX = 0;
    let targetY = 0;
    let curOn = 0;
    let targetOn = 0;
    let lastMoveX = 0;
    let lastMoveY = 0;
    let hasLast = false;
    let ang = 0;
    let emitAcc = 0;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      if (!hasLast) {
        curX = targetX = w * 0.5;
        curY = targetY = h * 0.5;
      }
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const spawn = (x: number, y: number, vx: number, vy: number, count: number) => {
      if (motionQuery.matches) return;
      for (let i = 0; i < count; i++) {
        if (sparks.length >= 90) sparks.shift();
        const a = Math.random() * Math.PI * 2;
        const kick = 22 + Math.random() * 68;
        const sx = x + (Math.random() - 0.5) * 14;
        const sy = y + (Math.random() - 0.5) * 10;
        const r = Math.random();
        sparks.push({
          x: sx,
          y: sy,
          px: sx,
          py: sy,
          vx: vx * 0.28 + Math.cos(a) * kick,
          vy: vy * 0.28 + Math.sin(a) * kick - (14 + Math.random() * 24),
          life: 1,
          decay: 1.15 + Math.random() * 1.1,
          size: 1.1 + Math.random() * 2.2,
          kind: r < 0.25 ? 0 : r < 0.65 ? 1 : 2,
        });
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;

      const follow = 1 - Math.pow(0.0008, dt);
      curX += (targetX - curX) * follow;
      curY += (targetY - curY) * follow;
      curOn += (targetOn - curOn) * (1 - Math.pow(0.002, dt));
      ang *= Math.pow(0.08, dt);

      wrap.style.setProperty('--mx', `${curX.toFixed(1)}px`);
      wrap.style.setProperty('--my', `${curY.toFixed(1)}px`);
      wrap.style.setProperty('--spark-on', curOn.toFixed(3));
      wrap.style.setProperty('--spark-ang', `${ang.toFixed(2)}deg`);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const reduced = motionQuery.matches;
      if (!reduced) {
        if (targetOn > 0.5) {
          emitAcc += dt;
          if (emitAcc > 0.055) {
            emitAcc = 0;
            spawn(curX, curY, 0, 0, 1);
          }
        }

        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        const drag = Math.pow(0.16, dt);

        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          sp.px = sp.x;
          sp.py = sp.y;
          sp.vx *= drag;
          sp.vy = sp.vy * drag - 18 * dt;
          // Subtle liquid curl
          sp.vx += Math.sin(sp.y * 0.07 + now * 0.006) * 28 * dt;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.life -= sp.decay * dt;
          if (sp.life <= 0) {
            sparks.splice(i, 1);
            continue;
          }

          const a = Math.min(1, sp.life * 1.25);
          const color =
            sp.kind === 0
              ? `rgba(255, 246, 232, ${a})`
              : sp.kind === 1
                ? `rgba(255, 168, 96, ${a * 0.9})`
                : `rgba(255, 90, 31, ${a * 0.85})`;

          ctx.strokeStyle = color;
          ctx.lineWidth = sp.size * (0.55 + sp.life * 0.55);
          ctx.beginPath();
          ctx.moveTo(sp.px, sp.py);
          ctx.lineTo(sp.x, sp.y);
          ctx.stroke();

          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size * 0.75 * sp.life, 0, Math.PI * 2);
          ctx.fill();
        }

        // Subtle liquid spark arcs between nearby bright particles
        for (let i = 0; i < sparks.length; i++) {
          const a = sparks[i];
          if (a.life < 0.35) continue;
          for (let j = i + 1; j < Math.min(sparks.length, i + 5); j++) {
            const b = sparks[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dd = dx * dx + dy * dy;
            if (dd < 1225 && dd > 16) {
              const alpha = (1 - dd / 1225) * Math.min(a.life, b.life) * 0.42;
              ctx.strokeStyle = `rgba(255, 130, 58, ${alpha})`;
              ctx.lineWidth = 0.85;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.quadraticCurveTo((a.x + b.x) * 0.5 + dy * 0.14, (a.y + b.y) * 0.5 - dx * 0.14, b.x, b.y);
              ctx.stroke();
            }
          }
        }
        ctx.globalCompositeOperation = 'source-over';
      } else {
        sparks.length = 0;
        emitAcc = 0;
      }

      // The glow still follows genuine hover in reduced motion, but once
      // settled it can wait for pointer input rather than repainting forever.
      const glowMoving = targetOn
        ? 1 - curOn > 0.001 || Math.abs(targetX - curX) > 0.05 || Math.abs(targetY - curY) > 0.05 || Math.abs(ang) > 0.005
        : curOn > 0.01;
      if ((!reduced && targetOn) || glowMoving || sparks.length > 0) {
        raf = requestAnimationFrame(tick);
      } else {
        wrap.style.setProperty('--spark-on', String(targetOn));
        raf = 0;
      }
    };

    const startLoop = () => {
      if (!raf) {
        prev = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const toLocal = (e: PointerEvent): [number, number] => {
      const rect = wrap.getBoundingClientRect();
      return [e.clientX - rect.left, e.clientY - rect.top];
    };

    const onEnter = (e: PointerEvent) => {
      const [lx, ly] = toLocal(e);
      curX = targetX = lastMoveX = lx;
      curY = targetY = lastMoveY = ly;
      hasLast = true;
      targetOn = 1;
      spawn(lx, ly, 0, -25, 6);
      startLoop();
    };

    const onMove = (e: PointerEvent) => {
      const [lx, ly] = toLocal(e);
      targetX = lx;
      targetY = ly;
      targetOn = 1;
      if (hasLast) {
        const dx = lx - lastMoveX;
        const dy = ly - lastMoveY;
        const dist = Math.hypot(dx, dy);
        ang = Math.max(-28, Math.min(28, dx * 0.65));
        if (dist > 3) {
          spawn(lx, ly, dx * 12, dy * 12, Math.min(5, 1 + Math.floor(dist / 12)));
        }
      }
      lastMoveX = lx;
      lastMoveY = ly;
      hasLast = true;
      startLoop();
    };

    const onLeave = () => {
      targetOn = 0;
      hasLast = false;
      startLoop();
    };

    const onMotionChange = () => {
      if (targetOn || sparks.length) startLoop();
    };
    motionQuery.addEventListener('change', onMotionChange);
    wrap.addEventListener('pointerenter', onEnter);
    wrap.addEventListener('pointermove', onMove);
    wrap.addEventListener('pointerleave', onLeave);
    wrap.addEventListener('pointercancel', onLeave);

    return () => {
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
      motionQuery.removeEventListener('change', onMotionChange);
      wrap.removeEventListener('pointerenter', onEnter);
      wrap.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('pointerleave', onLeave);
      wrap.removeEventListener('pointercancel', onLeave);
    };
  }, []);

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
            <span className={s.brandLogoBadge}>
              <img
                src="/images/VREC_Logo01.svg"
                width={384}
                height={210}
                alt={`${site.name} logo`}
                className={s.brandLogo}
                loading="lazy"
                decoding="async"
              />
            </span>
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
            {(CONTACT.length > 0 || LINKEDIN) && (
              <address className={s.details}>
                {CONTACT.map((c) =>
                  c.lines ? (
                    <p key={c.key} className={s.contactText}>
                      {c.lines.map((line, i) => (
                        <span key={i} className={s.detailLine}>
                          {line}
                        </span>
                      ))}
                    </p>
                  ) : (
                    <a key={c.key} href={c.href} className={s.link}>
                      <span className="visually-hidden">{c.label}: </span>
                      {c.value}
                    </a>
                  ),
                )}
                {LINKEDIN && (
                  <a href={LINKEDIN} className={s.link} target="_blank" rel="noopener noreferrer">
                    LinkedIn<span className="visually-hidden"> (opens in a new tab)</span>
                  </a>
                )}
              </address>
            )}
          </div>
        </div>

        <div className={s.rule} data-f-rule aria-hidden="true" />

        <div ref={wordWrapRef} className={s.wordWrap} aria-hidden="true">
          <span className={s.word} data-f-word>
            <span className={s.wordBase}>{site.name}</span>
            <span className={s.wordSpark} aria-hidden="true">
              {site.name}
            </span>
          </span>
          <canvas ref={sparkCanvasRef} className={s.sparkCanvas} aria-hidden="true" />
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
