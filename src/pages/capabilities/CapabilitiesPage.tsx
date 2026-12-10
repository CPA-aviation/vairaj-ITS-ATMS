import { useRef, useState } from 'react';
import { Container } from '@/components/layout/Container';
import { Button } from '@/components/ui/Button';
import { NextStep } from '@/components/sections/shared/NextStep';
import { techCapabilities, techAnchor, techContactHref } from '@/config/pages/techCapabilities';
import { usePage } from '@/lib/meta/usePage';
import { usePageReveals } from '@/lib/motion/pageReveals';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/motion/gsap';
import { media } from '@/design-system/tokens';
import { useLenis } from '@/app/providers/SmoothScrollProvider';
import { scrollToId } from '@/lib/scroll/scrollTo';
import { Schematic } from './Schematic';
import { counts } from '@/config/counts';
import s from './CapabilitiesPage.module.css';

/* Deterministic bar heights for the hero "spectrum" (percent of track), one per discipline */
const LEVELS = [84, 78, 92, 64, 70, 86, 58, 74, 88, 52, 66];
const level = (i: number) => LEVELS[i % LEVELS.length];

export default function CapabilitiesPage() {
  usePage();
  const root = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const [active, setActive] = useState(0);
  usePageReveals(root);

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();

      // Active chapter for the sticky index (all layouts)
      q('[data-chapter]').forEach((ch, i) => {
        ScrollTrigger.create({ trigger: ch, start: 'top 45%', end: 'bottom 45%', onToggle: (self) => self.isActive && setActive(i) });
      });

      mm.add(media.motionOK, () => {
        const tl = gsap.timeline({ delay: 0.2 });
        tl.from(q('[data-hero-word]'), { yPercent: 115, duration: 1.3, ease: 'expo.out', stagger: 0.07 })
          .from(q('[data-bar-fill]'), { scaleY: 0, duration: 1.4, ease: 'expo.out', stagger: 0.05 }, 0.3)
          .from(q('[data-bar-num]'), { autoAlpha: 0, y: 8, duration: 0.8, ease: 'expo.out', stagger: 0.04 }, 0.6)
          .from(q('[data-hero-fade]'), { autoAlpha: 0, y: 16, duration: 1, ease: 'expo.out', stagger: 0.08 }, 0.4);
        // Idle signal: bars breathe gently while the hero is visible
        const breathe = gsap.to(q('[data-bar-fill]'), {
          scaleY: (i) => 0.82 + ((i * 37) % 17) / 100,
          duration: 2.4,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
          stagger: { each: 0.18, from: 'center' },
          paused: true,
          delay: 1.6,
        });
        const hero = q('[data-hero]')[0];
        const io = new IntersectionObserver(([e]) => (e.isIntersecting ? breathe.play() : breathe.pause()));
        io.observe(hero);
        return () => io.disconnect();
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
      {/* ---------------- Hero: headline + capability spectrum ---------------- */}
      <section className={s.hero} data-surface="graphite" data-hero aria-labelledby="cap-title">
        <Container className={s.heroGrid}>
          <p className={`t-label ${s.eyebrow}`} data-hero-fade>
            <span className={s.dot} aria-hidden="true" /> Technology Capabilities
          </p>
          <h1 id="cap-title" className={s.heroTitle}>
            {[`${counts.techDisciplines} disciplines.`, 'One connected', 'practice.'].map((line, i) => (
              <span key={line} className={`${s.mask} ${i === 2 ? s.indent : ''}`}>
                <span data-hero-word className={i === 2 ? s.accent : undefined}>
                  {line}
                </span>
              </span>
            ))}
          </h1>
          <p className={s.heroSupport} data-hero-fade>
            From the software people use every day to the infrastructure, security and hardware underneath it. Each discipline
            below sets out what it covers, the technologies involved and where it applies in business.
          </p>
          <nav className={s.spectrum} aria-label="Capabilities on this page" style={{ '--count': techCapabilities.length } as React.CSSProperties}>
            {techCapabilities.map((c, i) => (
              <a key={c.id} href={`#${techAnchor(c)}`} onClick={jump(techAnchor(c))} className={s.bar} data-cursor-label="Jump" aria-label={`${c.index} ${c.title}`}>
                <span className={`t-index ${s.barNum}`} data-bar-num>
                  {c.index}
                </span>
                <span className={s.barTrack}>
                  <span className={s.barFill} style={{ height: `${level(i)}%` }} data-bar-fill />
                </span>
                <span className={s.barName}>{c.short}</span>
              </a>
            ))}
          </nav>
        </Container>
      </section>

      {/* ---------------- Chapters ---------------- */}
      <section className={s.body} data-surface="bone" aria-label="Capability details">
        <Container className={s.bodyGrid}>
          <nav className={s.index} aria-label="Capability index">
            <p className={`t-label ${s.indexLabel}`}>Index</p>
            <ol role="list">
              {techCapabilities.map((c, i) => (
                <li key={c.id}>
                  <a href={`#${techAnchor(c)}`} onClick={jump(techAnchor(c))} aria-current={active === i ? 'true' : undefined} className={s.indexLink}>
                    <span className="t-index">{c.index}</span>
                    {c.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className={s.chapters}>
            {techCapabilities.map((c) => (
              <article key={c.id} id={techAnchor(c)} className={s.chapter} data-chapter aria-labelledby={`${c.slug}-title`}>
                <header className={s.chHead}>
                  <span className={s.chIndex} aria-hidden="true">
                    {c.index}
                  </span>
                  <h2 id={`${c.slug}-title`} className={s.chTitle} data-reveal="lines">
                    {c.title}
                  </h2>
                </header>
                <p className={s.chIntro} data-reveal="lines">
                  {c.intro}
                </p>
                <figure className={s.panel} data-surface="graphite" data-reveal="clip" data-from={Number(c.index) % 2 ? 'left' : 'right'}>
                  <Schematic kind={c.id} title={c.title} />
                  <figcaption className={`t-label-s ${s.panelCap}`}>
                    <span>{c.short}</span>
                    <span>Schematic · illustrative</span>
                  </figcaption>
                </figure>
                <div className={s.cols}>
                  <div data-reveal="rise">
                    <h3 className={s.colTitle}>What it covers</h3>
                    <ul role="list" className={s.list}>
                      {c.covers.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </div>
                  <div data-reveal="rise" data-delay="0.08">
                    <h3 className={s.colTitle}>Technologies &amp; systems</h3>
                    <ul role="list" className={s.tags}>
                      {c.technologies.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </div>
                  <div data-reveal="rise" data-delay="0.16">
                    <h3 className={s.colTitle}>Business applications</h3>
                    <ul role="list" className={s.list}>
                      {c.applications.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className={s.chFoot}>
                  <Button to={techContactHref(c)} variant="link">
                    Discuss {c.short}
                  </Button>
                </div>
              </article>
            ))}
            <p className={`t-caption ${s.note}`}>
              Technologies are listed as general categories. They do not indicate vendor partnerships or certifications.
            </p>
          </div>
        </Container>
      </section>

      <NextStep
        id="cap-next"
        eyebrow="Beyond technology"
        title="Technology works best alongside the right business support."
        text="See the business capabilities — operations, people, training and research — that complement these disciplines."
        primary={{ label: 'Discuss a requirement', to: '/contact' }}
        secondary={{ label: 'Explore business solutions', to: '/solutions' }}
      />
    </div>
  );
}
