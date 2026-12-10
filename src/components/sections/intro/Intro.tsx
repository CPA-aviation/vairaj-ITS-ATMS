import { Fragment, useRef } from 'react';
import { Container } from '@/components/layout/Container';
import { Figure } from '@/components/ui/Figure';
import { gsap, SplitText, useGSAP } from '@/lib/motion/gsap';
import { clipReveal, maskRise, replayTrigger } from '@/lib/motion/reveals';
import { derived, media } from '@/design-system/tokens';
import { IntroSchematic } from './IntroSchematic';
import { IntroConnector } from './IntroConnector';
import { ParticlePlanet } from './ParticlePlanet';
import s from './Intro.module.css';

/* Copy — from the Phase 03 brief. No achievements, clients or figures. */
const HEADLINE = "Technology is not just what we build. It's what we make possible.";
const SENTENCE_1 = ['Technology', 'is', 'not', 'just', '|', 'what', 'we', 'build.'];
const SENTENCE_2 = ["It's", 'what', 'we', '|', 'make', 'possible.'];
const HIGHLIGHT = new Set(['make', 'possible.']);
const SUPPORTING =
  'We bring together software engineering, intelligent technologies and advanced IT capabilities to help organizations build, transform and operate in an increasingly connected world.';

/* Grouped from the company's authorised business areas (config/site.ts) */
const DISCIPLINES = [
  'Software & applications',
  'AI & automation',
  'Cloud & infrastructure',
  'Cybersecurity & networking',
  'Consultancy & transformation',
  'Talent, training & research',
];

const FIGURES = {
  aisle: { src: '/images/intro/aisle', widths: [480, 800, 1200, 1600], width: 1600, height: 2000 },
  terrain: { src: '/images/intro/terrain', widths: [640, 1024, 1600, 2400], width: 2400, height: 1600 },
  network: { src: '/images/intro/network', widths: [480, 800, 1200, 1600], width: 1600, height: 1600 },
};

/** "|" marks a controlled line break on desktop only. */
function Words({ words, kind }: { words: string[]; kind: 's1' | 's2' }) {
  return (
    <>
      {words.map((word, i) => {
        if (word === '|') return <br key={i} className={s.brk} />;
        const isLast = i === words.length - 1;
        const highlighted = kind === 's2' && HIGHLIGHT.has(word);
        const editorial = kind === 's1' && word === 'build.';
        return (
          <Fragment key={i}>
            <span className={`${s.word} ${highlighted ? s.marked : ''}`}>
              {highlighted && <span className={s.markBg} data-mark aria-hidden="true" />}
              <span className={s.mask}>
                {kind === 's1' ? (
                  <span className={`${s.wordInner} ${editorial ? s.editorial : ''}`} data-s1-word>
                    {word}
                  </span>
                ) : (
                  Array.from(word).map((ch, k) => (
                    <span key={k} className={s.char} data-s2-char>
                      {ch}
                    </span>
                  ))
                )}
              </span>
            </span>
            {!isLast && ' '}
          </Fragment>
        );
      })}
    </>
  );
}

export function Intro() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = root.current!;
      const q = gsap.utils.selector(section);
      const sheet = q('[data-sheet]')[0];
      const statement = q('[data-statement]')[0];
      const s1 = q('[data-s1]')[0];
      const s2 = q('[data-s2]')[0];
      const s1Words = q('[data-s1-word]');
      const s2Chars = q('[data-s2-char]');
      const marks = q('[data-mark]');
      const mm = gsap.matchMedia();

      mm.add(
        { desktop: `${media.laptop} and ${media.motionOK}`, compact: `(max-width: 1023px) and ${media.motionOK}` },
        (ctx) => {
          const { desktop } = ctx.conditions as { desktop: boolean; compact: boolean };

          /* 1 — Transition from the hero: a bone sheet widens to full bleed */
          gsap.fromTo(
            sheet,
            { clipPath: desktop ? 'inset(0% 5% 0% 5%)' : 'inset(0% 3% 0% 3%)' },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              ease: 'none',
              scrollTrigger: { trigger: section, start: 'top bottom', end: 'top 12%', scrub: true },
            },
          );

          /* 2 — Headline: sentence one rises word by word */
          maskRise(s1Words, { trigger: statement, start: desktop ? 'top 55%' : 'top 75%', stagger: 0.07, dur: 1.3 });

          gsap.set(s2Chars, { yPercent: 150 });
          gsap.set(marks, { scaleX: 0 });

          if (desktop) {
            /* Pinned beat: sentence two is typed in by scroll, the Ignition
               marker sweeps, sentence one recedes in scale and tone */
            gsap
              .timeline({
                defaults: { ease: 'none' },
                scrollTrigger: { trigger: statement, start: 'top top', end: '+=95%', pin: true, scrub: 0.8, anticipatePin: 1 },
              })
              .to(s2Chars, { yPercent: 0, ease: 'power3.out', duration: 0.5, stagger: 0.018 }, 0.02)
              .to(marks, { scaleX: 1, ease: 'power2.inOut', duration: 0.22, stagger: 0.1 }, 0.58)
              .to(s1, { scale: 0.86, yPercent: -10, color: derived.graphiteSubtle, duration: 0.75 }, 0.2)
              .to(s2, { yPercent: -8, scale: 1.02, duration: 0.75 }, 0.2)
              .to({}, { duration: 0.08 });
          } else {
            /* Compact: no pin — the same beats play on entry */
            gsap
              .timeline({ scrollTrigger: replayTrigger(s2, 'top 82%') })
              .to(s2Chars, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.022 })
              .to(marks, { scaleX: 1, duration: 0.7, ease: 'power3.inOut', stagger: 0.12 }, '-=0.5');
            gsap.to(s1, {
              scale: 0.94,
              color: derived.graphiteSubtle,
              ease: 'none',
              scrollTrigger: { trigger: s2, start: 'top 60%', end: 'bottom 20%', scrub: true },
            });
          }

          /* 3 — Supporting text: staggered line entrances inside masks */
          SplitText.create(q('[data-supporting]')[0], {
            type: 'lines',
            // Line/word wrappers keep the text readable as-is; 'auto' would put an
            // aria-label on a <p> (prohibited) and hide the real text from screen readers.
            aria: 'none',
            mask: 'lines',
            linesClass: s.splitLine,
            autoSplit: true,
            onSplit: (self) =>
              gsap.fromTo(
                self.lines,
                { yPercent: 110 },
                {
                  yPercent: 0,
                  duration: 1.2,
                  ease: 'expo.out',
                  stagger: 0.09,
                  scrollTrigger: replayTrigger(self.lines[0], 'top 85%'),
                },
              ),
          });

          /* Disciplines: hairline draws, label slides in sideways */
          const list = q('[data-disciplines]')[0];
          gsap
            .timeline({ scrollTrigger: replayTrigger(list, 'top 80%') })
            .fromTo(q('[data-rule]'), { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: 'expo.inOut', stagger: 0.06 })
            .fromTo(q('[data-item]'), { xPercent: -102 }, { xPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.06 }, 0.25);
          maskRise(q('[data-body-label]'), { trigger: list, start: 'top 85%' });

          /* 4 — Architecture panel opens from its centre */
          const panel = q('[data-panel]')[0];
          clipReveal(panel, null, { from: 'centre', trigger: panel, start: 'top 85%' });

          /* 5 — Connector: see IntroConnector (own component, pixel-exact) */

          /* Section rail: progress through the introduction */
          gsap.fromTo(
            q('[data-rail-fill]'),
            { scaleY: 0 },
            { scaleY: 1, ease: 'none', scrollTrigger: { trigger: sheet, start: 'top top', end: 'bottom bottom', scrub: true } },
          );
        },
      );
    },
    { scope: root },
  );

  return (
    <section ref={root} className={s.intro} data-surface="graphite" aria-labelledby="intro-title">
      <div className={s.sheet} data-surface="bone" data-sheet>
        {/* Section indicator rail (laptop and up) */}
        <div className={s.rail} aria-hidden="true">
          <div className={s.railInner}>
            <span className="t-index">01</span>
            <span className={s.railTrack}>
              <span className={s.railFill} data-rail-fill />
            </span>
            <span className={s.railLabel}>Introduction</span>
          </div>
        </div>

        {/* Statement */}
        <div className={s.statement} data-statement>
          <Container className={s.statementInner}>
            <div className={s.meta}>
              <span className="t-index">01</span>
              <span className="t-label u-text-tertiary">Introduction</span>
            </div>
            <h2 id="intro-title" className={s.headline} aria-label={HEADLINE}>
              <span className={s.s1} data-s1 aria-hidden="true">
                <Words words={SENTENCE_1} kind="s1" />
              </span>
              <span className={s.s2} data-s2 aria-hidden="true">
                <Words words={SENTENCE_2} kind="s2" />
              </span>
            </h2>
          </Container>
        </div>

        <Container className={s.body}>
          {/* Supporting copy + disciplines */}
          <div className={s.copyGrid}>
            <p className={s.supporting} data-supporting>
              {SUPPORTING}
            </p>
            <div className={s.disciplines} data-disciplines>
              <span className={s.maskBlock}>
                <span className="t-label u-text-tertiary" data-body-label>
                  What we bring together
                </span>
              </span>
              <ol role="list" className={s.list}>
                {DISCIPLINES.map((d, i) => (
                  <li key={d} className={s.listItem}>
                    <span className={s.rule} data-rule aria-hidden="true" />
                    <span className={s.itemMask}>
                      <span className={s.item} data-item>
                        <span className={`t-index ${s.itemIndex}`}>{String(i + 1).padStart(2, '0')}</span>
                        {d}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Visual composition */}
          <div className={s.composition}>
            <Figure
              {...FIGURES.aisle}
              className={s.figAisle}
              alt="Rendered view down a data-centre aisle lined with server cabinets, with an orange guide light along the floor."
              sizes="(min-width: 1024px) 38vw, (min-width: 640px) 56vw, 50vw"
              index="01"
              title="Infrastructure"
              caption="Data centre and server environments · illustrative render"
              reveal="bottom"
              drift={7}
              cursorLabel="Fig. 01"
            />
            <Figure
              {...FIGURES.terrain}
              className={s.figTerrain}
              alt="Rendered terrain of data columns of varying height, crossed by an orange band of highlighted values."
              sizes="(min-width: 1024px) 46vw, 100vw"
              index="02"
              title="Data"
              caption="Data and computational structures · illustrative render"
              reveal="left"
              drift={5}
              cursorLabel="Fig. 02"
            />
            <Figure
              {...FIGURES.network}
              className={s.figNetwork}
              alt="Rendered network of connected nodes in depth, with a few orange signals travelling between them."
              sizes="(min-width: 1024px) 24vw, (min-width: 640px) 36vw, 50vw"
              index="03"
              title="Connected systems"
              caption="Intelligent, connected technologies · illustrative render"
              reveal="centre"
              drift={8}
              rotateFrom={-4}
              cursorLabel="Fig. 03"
              delay={0.15}
            />
            <figure className={s.figPlanet}>
              <ParticlePlanet />
              <figcaption className={s.panelCaption}>
                <span className="t-label">Particle system</span>
                <span className="t-caption">Interactive dust shell · drag to spin or move across to scatter</span>
              </figcaption>
            </figure>
            <figure className={s.figSchematic}>
              <div className={s.panel} data-surface="graphite" data-panel data-cursor-label="Fig. 04">
                <IntroSchematic />
              </div>
              <figcaption className={s.panelCaption}>
                <span className="t-label">Architecture</span>
                <span className="t-caption">From infrastructure to intelligence</span>
              </figcaption>
            </figure>
          </div>

          {/* Connector into the next section */}
          <IntroConnector nextIndex="02" nextTitle="Capabilities" />
        </Container>
      </div>
    </section>
  );
}
