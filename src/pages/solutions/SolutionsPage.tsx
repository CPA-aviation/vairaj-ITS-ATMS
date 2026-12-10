import { useLayoutEffect, useRef, useState } from 'react';
import { Container } from '@/components/layout/Container';
import { Button } from '@/components/ui/Button';
import { Picture } from '@/components/ui/Picture';
import { NextStep } from '@/components/sections/shared/NextStep';
import { images } from '@/config/images';
import { solutions, solutionContactHref } from '@/config/pages/solutions';
import { usePage } from '@/lib/meta/usePage';
import { usePageReveals } from '@/lib/motion/pageReveals';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/motion/gsap';
import { media } from '@/design-system/tokens';
import { useLenis } from '@/app/providers/SmoothScrollProvider';
import { scrollToId } from '@/lib/scroll/scrollTo';
import s from './SolutionsPage.module.css';

/* The hero ribbon: one continuous line through eight stations */
const RIBBON = 'M0 120 C80 120 90 60 170 60 S260 170 340 160 S430 70 510 80 S600 170 680 150 S770 50 850 60 S930 140 1000 120';

export default function SolutionsPage() {
  usePage({ lightHero: true });
  const root = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const [active, setActive] = useState(0);
  usePageReveals(root);

  // Place each station exactly on the ribbon (path units → % of the box)
  useLayoutEffect(() => {
    const el = root.current!;
    const path = el.querySelector<SVGPathElement>('[data-ribbon]');
    const items = el.querySelectorAll<HTMLElement>('[data-station-item]');
    if (!path) return;
    const total = path.getTotalLength();
    items.forEach((li, i) => {
      const pt = path.getPointAtLength(((i + 0.5) / items.length) * total);
      li.style.left = `${pt.x / 10}%`;
      li.style.top = `${pt.y / 2}%`;
    });
  }, []);

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();

      q('[data-solution]').forEach((item, i) => {
        ScrollTrigger.create({ trigger: item, start: 'top 55%', end: 'bottom 55%', onToggle: (self) => self.isActive && setActive(i) });
      });

      mm.add(media.motionOK, () => {
        const tl = gsap.timeline({ delay: 0.2 });
        tl.from(q('[data-hero-word]'), { yPercent: 115, duration: 1.3, ease: 'expo.out', stagger: 0.08 })
          .fromTo(q('[data-ribbon-svg]'), { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 2.2, ease: 'expo.inOut' }, 0.2)
          .from(q('[data-station]'), { scale: 0, transformOrigin: '50% 50%', duration: 0.7, ease: 'back.out(2)', stagger: 0.08 }, 0.8)
          .from(q('[data-hero-fade]'), { autoAlpha: 0, y: 16, duration: 1, ease: 'expo.out', stagger: 0.08 }, 0.4);
        // As the hero scrolls away, the orange signal travels the full ribbon
        gsap.fromTo(
          q('[data-ribbon-signal]'),
          { strokeDashoffset: 1 },
          { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: q('[data-hero]')[0], start: 'top top', end: 'bottom 30%', scrub: true } },
        );
      });
    },
    { scope: root },
  );

  const jump = (slug: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    scrollToId(slug, { lenis });
  };

  return (
    <div ref={root} className={s.page}>
      {/* ---------------- Hero ---------------- */}
      <section className={s.hero} data-surface="bone" data-hero aria-labelledby="sol-title">
        <Container className={s.heroGrid}>
          <p className={`t-label ${s.eyebrow}`} data-hero-fade>
            <span className={s.dot} aria-hidden="true" /> Business Solutions
          </p>
          <h1 id="sol-title" className={s.heroTitle}>
            {['Business capability,', 'built around people', 'and process.'].map((line, i) => (
              <span key={line} className={s.mask}>
                <span data-hero-word className={i === 2 ? s.underline : undefined}>
                  {line}
                </span>
              </span>
            ))}
          </h1>
          <div className={s.heroSide} data-hero-fade>
            <p className={s.heroSupport}>
              Operations, customer support, data, recruitment, workforce, training and research — the business capabilities that sit
              alongside our technology work.
            </p>
            <p className={s.availability}>
              <span className={s.dot} aria-hidden="true" />
              Scope and availability are discussed and confirmed for each enquiry.
            </p>
          </div>
        </Container>
        <nav className={s.ribbonWrap} aria-label="Business solutions on this page">
          <svg viewBox="0 0 1000 200" preserveAspectRatio="none" className={s.ribbon} aria-hidden="true" data-ribbon-svg>
            <path d={RIBBON} className={s.ribbonLine} data-ribbon />
            <path d={RIBBON} pathLength={1} className={s.ribbonSignal} data-ribbon-signal />
          </svg>
          <ol role="list" className={s.stations}>
            {solutions.map((sol) => (
              <li key={sol.id} data-station-item>
                <a href={`#${sol.slug}`} onClick={jump(sol.slug)} className={s.station} data-cursor-label="Jump" aria-label={`${sol.index} ${sol.title}`}>
                  <span className={s.stationDot} data-station />
                  <span className={s.stationLabel}>
                    <span className="t-index">{sol.index}</span> {sol.short}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </section>

      {/* ---------------- Sticky media + solutions ---------------- */}
      <section className={s.body} data-surface="bone" aria-label="Business solutions">
        <Container className={s.bodyGrid}>
          <div className={s.stickyCol} aria-hidden="true">
            <div className={s.frame} data-surface="graphite">
              {solutions.map((sol, i) => (
                <div key={sol.id} className={s.slide} data-active={active === i}>
                  <Picture image={images[sol.image]} sizes="(min-width: 1024px) calc(72vh * 2), 100vw" alt="" />
                </div>
              ))}
              <div className={s.frameMeta}>
                <span className={s.frameIndex}>{solutions[active].index}</span>
                <span className="t-label">{solutions[active].title}</span>
              </div>
              <div className={s.frameProgress}>
                {solutions.map((sol, i) => (
                  <span key={sol.id} data-on={i <= active} />
                ))}
              </div>
            </div>
          </div>

          <div className={s.list}>
            {solutions.map((sol) => (
              <article key={sol.id} id={sol.slug} className={s.item} data-solution aria-labelledby={`${sol.slug}-title`}>
                <div className={s.itemMedia}>
                  <Picture image={images[sol.image]} sizes="100vw" />
                </div>
                <span className={s.itemIndex}>{sol.index}</span>
                <h2 id={`${sol.slug}-title`} className={s.itemTitle} data-reveal="lines">
                  {sol.title}
                </h2>
                <p className={s.itemIntro} data-reveal="lines">
                  {sol.intro}
                </p>
                <div className={s.scope} data-reveal="rise">
                  <h3 className={s.scopeTitle}>Typical scope</h3>
                  <ul role="list">
                    {sol.scope.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </div>
                <Button to={solutionContactHref(sol)} variant="link">
                  Discuss {sol.short}
                </Button>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <NextStep
        id="sol-next"
        eyebrow="Start a conversation"
        title="Tell us what your business needs to run better."
        text="Every enquiry starts with understanding the requirement. Scope and availability are confirmed with you directly."
        primary={{ label: 'Send an enquiry', to: '/contact' }}
        secondary={{ label: 'See technology capabilities', to: '/capabilities' }}
      />
    </div>
  );
}
