import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Container } from '@/components/layout/Container';
import { NextStep } from '@/components/sections/shared/NextStep';
import { innovationTopics } from '@/config/pages/innovation';
import { usePage } from '@/lib/meta/usePage';
import { usePageReveals } from '@/lib/motion/pageReveals';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/motion/gsap';
import { prefersReducedMotion } from '@/lib/motion/capabilities';
import { detectQualityTier, type QualityTier } from '@/lib/three/quality';
import { media } from '@/design-system/tokens';
import { Explorer } from './Explorer';
import s from './InnovationPage.module.css';

const InnovationField = lazy(() => import('./InnovationField'));

const PRINCIPLES = [
  { title: 'Evidence over hype', text: 'A new technology earns attention by solving a real problem, not by being new.' },
  { title: 'Small experiments first', text: 'Prototype, measure and learn before recommending larger investment.' },
  { title: 'Responsible by design', text: 'Consider privacy, security, cost and the people affected from the outset.' },
];

/** Static stand-in for the WebGL field (no WebGL, or save-data). */
function FieldFallback() {
  const dots = [];
  for (let z = 0; z < 16; z++) {
    for (let x = 0; x < 40; x++) {
      const px = 20 + x * 24 + (z % 2) * 6;
      const py = 260 + z * 14 + Math.sin(x * 0.45 + z * 0.6) * 10 - z * 4;
      dots.push(<rect key={`${x}-${z}`} x={px} y={py} width={2.2} height={2.2} fill={x === 26 ? '#FF5A1F' : 'rgba(236,232,225,0.4)'} />);
    }
  }
  return (
    <svg className={s.fieldFallback} viewBox="0 0 1000 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      {dots}
    </svg>
  );
}

export default function InnovationPage() {
  usePage();
  const root = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const [topic, setTopic] = useState(0);
  const [tier, setTier] = useState<QualityTier | null>(null);
  const [heroVisible, setHeroVisible] = useState(true);
  const [fieldReady, setFieldReady] = useState(false);
  const reduced = typeof window !== 'undefined' && prefersReducedMotion();
  usePageReveals(root);

  useEffect(() => {
    setTier(detectQualityTier());
    const io = new IntersectionObserver(([e]) => setHeroVisible(e.isIntersecting));
    if (heroRef.current) io.observe(heroRef.current);
    return () => io.disconnect();
  }, []);

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();
      q('[data-topic]').forEach((node, i) => {
        ScrollTrigger.create({ trigger: node, start: 'top 60%', end: 'bottom 60%', onToggle: (self) => self.isActive && setTopic(i) });
      });
      mm.add(media.motionOK, () => {
        gsap
          .timeline({ delay: 0.3 })
          .from(q('[data-hero-word]'), { yPercent: 115, duration: 1.4, ease: 'expo.out', stagger: 0.1 })
          .from(q('[data-hero-fade]'), { autoAlpha: 0, y: 16, duration: 1, ease: 'expo.out', stagger: 0.08 }, 0.4);
        gsap.to(q('[data-hero-copy]'), { yPercent: -18, autoAlpha: 0.2, ease: 'none', scrollTrigger: { trigger: heroRef.current, start: 'top top', end: 'bottom top', scrub: true } });
      });
    },
    { scope: root },
  );

  const current = innovationTopics[topic];

  return (
    <div ref={root} className={s.page}>
      {/* ---------------- Hero: WebGL field ---------------- */}
      <section ref={heroRef} className={s.hero} data-surface="graphite" aria-labelledby="inn-title">
        <div className={s.field} data-ready={fieldReady || tier === 'none'} data-cursor-label={tier && tier !== 'none' ? 'Move' : undefined}>
          {tier && tier !== 'none' && (
            <Suspense fallback={null}>
              <InnovationField active={heroVisible} reduced={reduced} tier={tier} onReady={() => setFieldReady(true)} />
            </Suspense>
          )}
          {tier === 'none' && <FieldFallback />}
        </div>
        <div className={s.heroScrim} aria-hidden="true" />
        <Container className={s.heroGrid} data-hero-copy>
          <p className={`t-label ${s.eyebrow}`} data-hero-fade>
            <span className={s.dot} aria-hidden="true" /> Innovation
          </p>
          <h1 id="inn-title" className={s.heroTitle}>
            <span className={s.mask}>
              <span data-hero-word>Curiosity,</span>
            </span>
            <span className={`${s.mask} ${s.indent}`}>
              <span data-hero-word className={s.accent}>
                engineered.
              </span>
            </span>
          </h1>
          <div className={s.heroSide} data-hero-fade>
            <p className={s.heroSupport}>
              The technologies shaping what organisations can do next — and how they can be explored and applied responsibly.
            </p>
            <p className={s.disclaimer}>
              <span className={s.dot} aria-hidden="true" />
              Areas of interest and exploration — not completed research, patents or published work.
            </p>
          </div>
        </Container>
      </section>

      {/* ---------------- Explorer: sticky canvas + topics ---------------- */}
      <section className={s.explorer} data-surface="graphite" aria-labelledby="explorer-title">
        <Container className={s.explorerGrid}>
          <div className={s.explorerHead}>
            <p className="t-label u-text-tertiary">Seven areas of exploration</p>
            <h2 id="explorer-title" className={s.h2} data-reveal="lines">
              Where we are looking, and why.
            </h2>
          </div>

          <div className={s.stage}>
            <div className={s.stageInner}>
              <Explorer mode={current.id} />
              <div className={s.stageBar}>
                <span className={s.stageTag}>
                  {current.index} · {current.title}
                </span>
                <span className={s.stageTicks} aria-hidden="true">
                  {innovationTopics.map((t, i) => (
                    <span key={t.id} data-on={i === topic} />
                  ))}
                </span>
              </div>
            </div>
          </div>

          <div className={s.topics}>
            {innovationTopics.map((t, i) => (
              <article key={t.id} className={s.topic} data-topic data-active={i === topic} aria-labelledby={`topic-${t.id}`}>
                <span className={s.topicIndex}>{t.index}</span>
                <h3 id={`topic-${t.id}`} className={s.topicTitle}>
                  {t.title}
                </h3>
                <p className={s.topicLead}>{t.lead}</p>
                <ul role="list" className={s.topicList}>
                  {t.explores.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </Container>
      </section>

      {/* ---------------- How we explore ---------------- */}
      <section className={s.how} data-surface="bone" aria-labelledby="how-title">
        <Container className={s.howGrid}>
          <p className="t-label u-text-tertiary">How we explore</p>
          <h2 id="how-title" className={s.h2} data-reveal="lines">
            Curious, but careful.
          </h2>
          <ol role="list" className={s.howList}>
            {PRINCIPLES.map((p, i) => (
              <li key={p.title} data-reveal="rise" data-delay={i * 0.08}>
                <span className={s.howNum}>{String(i + 1).padStart(2, '0')}</span>
                <h3 className={s.howTitle}>{p.title}</h3>
                <p className={s.howText}>{p.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <NextStep
        id="inn-next"
        eyebrow="Explore together"
        title="Have an idea worth exploring?"
        text="Research and development consultancy can help test an idea before you commit to it."
        primary={{ label: 'Start a conversation', to: '/contact?capability=research-development' }}
        secondary={{ label: 'About R&D consultancy', to: '/solutions#research-development-consultancy' }}
      />
    </div>
  );
}
