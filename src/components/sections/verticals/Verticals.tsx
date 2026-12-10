import { Fragment, useRef, useState } from 'react';
import { Container } from '@/components/layout/Container';
import { Button } from '@/components/ui/Button';
import { verticals, verticalAnchor, verticalContactHref, type Vertical } from '@/config/verticals';
import { gsap, ScrollTrigger, SplitText, useGSAP } from '@/lib/motion/gsap';
import { replayTrigger } from '@/lib/motion/reveals';
import { canUseRichPointer } from '@/lib/motion/capabilities';
import { registerScrollResolver, scrollToId } from '@/lib/scroll/scrollTo';
import { media } from '@/design-system/tokens';
import { useLenis } from '@/app/providers/SmoothScrollProvider';
import { Picture } from '@/components/ui/Picture';
import { images } from '@/config/images';
import { PeopleNetwork, ProcessFlow, ResearchCanvas } from './graphics';
import s from './Verticals.module.css';

const SUPPORTING =
  'Technology creates possibilities. Skilled people, intelligent operations and continuous learning turn those possibilities into meaningful business outcomes.';

function Words({ text }: { text: string }) {
  const words = text.split(' ');
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className={s.wMask}>
            <span className={s.wInner} data-word>
              {w}
            </span>
          </span>
          {i < words.length - 1 && ' '}
        </Fragment>
      ))}
    </>
  );
}

function PanelHead({ v, className }: { v: Vertical; className?: string }) {
  return (
    <div className={[s.head, className].filter(Boolean).join(' ')}>
      <span className={s.letter} aria-hidden="true" data-letter>
        {v.letter}
      </span>
      <span className={`t-label ${s.headLabel}`} data-label>
        <span className={s.headDot} aria-hidden="true" />
        Vertical
      </span>
      <h3 className={s.title} id={`${verticalAnchor(v)}-title`}>
        <Words text={v.title} />
      </h3>
    </div>
  );
}

function ServiceRows({ v, className, onHover }: { v: Vertical; className?: string; onHover?: (i: number | null) => void }) {
  return (
    <ul
      role="list"
      className={[s.rows, className].filter(Boolean).join(' ')}
      aria-label={`${v.title} services`}
      onPointerLeave={onHover ? () => onHover(null) : undefined}
    >
      {v.services.map((name, i) => (
        <li key={name} className={s.row} data-row onPointerEnter={onHover ? () => onHover(i) : undefined}>
          <span className={s.rowRule} data-row-rule aria-hidden="true" />
          <span className={s.rowMask}>
            <span className={s.rowInner} data-row-inner>
              <span className={`t-index ${s.rowIndex}`}>
                {v.letter}
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className={s.rowName}>{name}</span>
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function Discuss({ v }: { v: Vertical }) {
  return (
    <div className={s.discuss} data-discuss>
      <Button to={verticalContactHref(v)} variant="link">
        Discuss {v.short}
      </Button>
    </div>
  );
}

export function Verticals() {
  const root = useRef<HTMLElement>(null);
  const [peopleHover, setPeopleHover] = useState<number | null>(null);
  const lenis = useLenis();
  const [A, B, C, D] = verticals;

  useGSAP(
    () => {
      const section = root.current!;
      const q = gsap.utils.selector(section);
      const wrap = q('[data-pin-wrap]')[0] as HTMLElement;
      const track = q('[data-track]')[0] as HTMLElement;
      const panels = q('[data-panel]') as HTMLElement[];
      const mm = gsap.matchMedia();

      mm.add(
        {
          pinned: `${media.laptop} and ${media.motionOK} and (min-height: 600px)`,
          stacked: `(max-width: 1023px) and ${media.motionOK}, ${media.motionOK} and (max-height: 599px)`,
        },
        (ctx) => {
          const { pinned } = ctx.conditions as { pinned: boolean; stacked: boolean };

          /* ---- Intro: bone sheet reveals cleanly when entering viewport ---- */
          const intro = q('[data-v-intro]')[0];
          gsap.fromTo(
            intro,
            { clipPath: 'inset(0% 100% 0% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'expo.out', clearProps: 'clipPath', scrollTrigger: replayTrigger(intro, 'top 90%') },
          );
          // Eyebrow, headline reveal + gentle opposing scroll drift, and word-by-word support light-up
          gsap.fromTo(
            q('[data-v-eyebrow]'),
            { yPercent: 115 },
            { yPercent: 0, duration: 1, ease: 'expo.out', clearProps: 'transform', scrollTrigger: replayTrigger(intro, 'top 88%') },
          );
          gsap.fromTo(
            q('[data-beyond] [data-word]'),
            { xPercent: 120 },
            { xPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.09, clearProps: 'transform', scrollTrigger: replayTrigger(intro, 'top 85%') },
          );
          gsap.fromTo(
            q('[data-enabling] [data-word]'),
            { yPercent: 115 },
            { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.09, delay: 0.2, clearProps: 'transform', scrollTrigger: replayTrigger(intro, 'top 85%') },
          );
          const vDrift = { trigger: intro, start: 'top 70%', end: 'bottom 20%', scrub: 0.6 };
          gsap.fromTo(q('[data-beyond]'), { xPercent: 0 }, { xPercent: pinned ? -3.5 : -2, ease: 'none', scrollTrigger: vDrift });
          gsap.fromTo(q('[data-enabling]'), { xPercent: 0 }, { xPercent: pinned ? 4.5 : 2.5, ease: 'none', scrollTrigger: vDrift });
          SplitText.create(q('[data-v-support]')[0], {
            type: 'words',
            // Line/word wrappers keep the text readable as-is; 'auto' would put an
            // aria-label on a <p> (prohibited) and hide the real text from screen readers.
            aria: 'none',
            autoSplit: true,
            onSplit: (self) =>
              gsap.fromTo(
                self.words,
                { opacity: 0.22, y: 10 },
                {
                  opacity: 1,
                  y: 0,
                  ease: 'none',
                  stagger: 0.08,
                  scrollTrigger: { trigger: self.words[0], start: 'top 88%', end: 'top 56%', scrub: true },
                },
              ),
          });

          /* ---- Horizontal track (desktop) ---- */
          let horizontal: gsap.core.Tween | null = null;
          const cleanups: (() => void)[] = [];
          if (pinned) {
            const maxX = () => track.scrollWidth - window.innerWidth;
            horizontal = gsap.to(track, {
              x: () => -maxX(),
              ease: 'none',
              scrollTrigger: {
                trigger: wrap,
                start: 'top top',
                end: () => `+=${maxX()}`,
                pin: true,
                // With Lenis (desktop fine pointers) scrolling runs on the main thread, so a
                // transform pin stays in sync and avoids the layout shift a fixed pin
                // registers. Native/touch scrolling keeps the jitter-free fixed pin.
                pinType: lenis ? 'transform' : 'fixed',
                scrub: 0.8,
                invalidateOnRefresh: true,
                onUpdate: (self) => {
                  const idx = Math.min(3, Math.round(self.progress * 3));
                  q('[data-progress-item]').forEach((el, i) => (el.dataset.active = String(i === idx)));
                },
              },
            });
            gsap.fromTo(q('[data-progress-fill]'), { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: wrap, start: 'top top', end: () => `+=${maxX()}`, scrub: true } });

            // In-page targets inside the track resolve to their pin position
            const st = horizontal.scrollTrigger!;
            const unregister = registerScrollResolver((id) => {
              const panel = panels.find((p) => p.id === id);
              if (!panel) return null;
              const ratio = Math.min(1, panel.offsetLeft / Math.max(1, maxX()));
              return st.start + ratio * (st.end - st.start);
            });
            // Keyboard: focusing a link in an off-screen panel brings it into view
            const onFocus = (e: FocusEvent) => {
              const panel = (e.target as Element).closest<HTMLElement>('[data-panel]');
              if (!panel || Math.abs(panel.getBoundingClientRect().left) < 4) return;
              scrollToId(panel.id, { lenis, immediate: true, focus: false, updateHash: false });
            };
            track.addEventListener('focusin', onFocus);
            cleanups.push(unregister, () => track.removeEventListener('focusin', onFocus));
          }

          /* Trigger factory: inside the horizontal track use containerAnimation */
          const at = (el: Element, start = pinned ? 'left 70%' : 'top 78%') =>
            pinned
              ? { trigger: el, containerAnimation: horizontal!, start, end: 'right 35%', toggleActions: 'restart none restart reset' }
              : replayTrigger(el, start);
          const scrubAcross = (el: Element) =>
            pinned
              ? { trigger: el, containerAnimation: horizontal!, start: 'left right', end: 'right left', scrub: true }
              : { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true };

          panels.forEach((panel) => {
            const p = gsap.utils.selector(panel);
            const letter = p('[data-letter]');
            const words = p('[data-word]');
            const key = panel.dataset.panel;

            // Letters: each vertical's initial scales into place from a different origin
            gsap.fromTo(letter, { scale: 0.4, autoAlpha: 0, transformOrigin: key === 'A' || key === 'C' ? '0% 100%' : '100% 0%' }, { scale: 1, autoAlpha: 1, duration: 1.4, ease: 'expo.out', scrollTrigger: at(panel) });
            gsap.fromTo(p('[data-label]'), { autoAlpha: 0, x: -14 }, { autoAlpha: 1, x: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: at(panel) });

            if (key === 'A') {
              gsap.fromTo(words, { yPercent: 115 }, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.06, scrollTrigger: at(panel) });
              gsap.fromTo(p('[data-media]'), { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: at(panel, pinned ? 'left 60%' : 'top 75%') });
            } else if (key === 'B') {
              gsap.fromTo(words, { xPercent: -110 }, { xPercent: 0, duration: 1, ease: 'power4.out', stagger: 0.09, scrollTrigger: at(panel) });
              gsap.fromTo(p('[data-media]'), { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: at(panel, pinned ? 'left 65%' : 'top 75%') });
            } else if (key === 'C') {
              gsap.fromTo(p('[data-media]'), { clipPath: 'inset(18% 24% 18% 24%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: at(panel, pinned ? 'left 80%' : 'top 80%') });
              gsap.fromTo(words, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'power3.inOut', stagger: 0.08, scrollTrigger: at(panel, pinned ? 'left 55%' : 'top 70%') });
            } else {
              // D: stepped, instrument-like reveal of the title
              gsap.fromTo(words, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'steps(8)', stagger: 0.12, scrollTrigger: at(panel) });
              gsap.fromTo(p('[data-media]'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: at(panel, pinned ? 'left 75%' : 'top 75%') });
            }

            // Service rows: rule draws, text rises; direction varies by vertical
            const rules = p('[data-row-rule]');
            const inners = p('[data-row-inner]');
            gsap.fromTo(rules, { scaleX: 0, transformOrigin: key === 'B' ? '100% 50%' : '0% 50%' }, { scaleX: 1, duration: 1, ease: 'expo.inOut', stagger: 0.05, scrollTrigger: at(panel, pinned ? 'left 55%' : 'top 70%') });
            gsap.fromTo(inners, { yPercent: key === 'D' ? -110 : 110 }, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.05, delay: 0.2, scrollTrigger: at(panel, pinned ? 'left 55%' : 'top 70%') });

            // Depth: images drift against the direction of travel
            const depth = p('[data-depth]');
            if (depth.length) {
              gsap.fromTo(depth, pinned ? { xPercent: -6 } : { yPercent: -6 }, { ...(pinned ? { xPercent: 6 } : { yPercent: 6 }), ease: 'none', scrollTrigger: scrubAcross(panel) });
            }
          });

          return () => {
            cleanups.forEach((fn) => fn());
            horizontal = null;
          };
        },
      );

      /* Pointer parallax on the C background (fine pointers, motion OK) */
      mm.add(`${media.finePointer} and ${media.motionOK}`, () => {
        const panelC = q('[data-panel="C"]')[0] as HTMLElement | undefined;
        const img = panelC?.querySelector<HTMLElement>('[data-tilt]');
        if (!panelC || !img || !canUseRichPointer()) return;
        const toX = gsap.quickTo(img, 'x', { duration: 1.2, ease: 'expo.out' });
        const toY = gsap.quickTo(img, 'y', { duration: 1.2, ease: 'expo.out' });
        const onMove = (e: PointerEvent) => {
          const r = panelC.getBoundingClientRect();
          toX(-((e.clientX - r.left) / r.width - 0.5) * 24);
          toY(-((e.clientY - r.top) / r.height - 0.5) * 16);
        };
        panelC.addEventListener('pointermove', onMove);
        return () => panelC.removeEventListener('pointermove', onMove);
      });

      // Recalculate trigger offsets after pinned horizontal track + Lenis mount
      ScrollTrigger.refresh();

      return () => ScrollTrigger.refresh();
    },
    { scope: root, dependencies: [lenis], revertOnUpdate: true },
  );

  return (
    <section ref={root} id="verticals" className={s.verticals} aria-labelledby="verticals-title">
      {/* ---- Intro ---- */}
      <div className={s.intro} data-surface="bone" data-v-intro>
        <Container className={s.introGrid}>
          <p className={`t-label ${s.eyebrow}`}>
            <span className={s.eyebrowMask}>
              <span className={s.eyebrowInner} data-v-eyebrow>
                <span className={s.eyebrowIndex}>03</span> Business Verticals
              </span>
            </span>
          </p>
          <h2 id="verticals-title" className={s.introTitle}>
            <span className={s.introLine} data-beyond>
              <Words text="Beyond Technology." />
            </span>
            <span className={`${s.introLine} ${s.introLineB}`} data-enabling>
              <Words text="Enabling Business." />
            </span>
          </h2>
          <p className={s.introSupport} data-v-support>
            {SUPPORTING}
          </p>
        </Container>
      </div>

      {/* ---- Four verticals: horizontal track on desktop ---- */}
      <div className={s.pinWrap} data-pin-wrap>
        <div className={s.track} data-track>
          {/* A — Business Process & IT-Enabled Services */}
          <article id={verticalAnchor(A)} className={`${s.panel} ${s.panelA}`} data-panel="A" data-surface="graphite" aria-labelledby={`${verticalAnchor(A)}-title`}>
            <Container className={s.gridA}>
              <div className={s.aText}>
                <PanelHead v={A} />
                <ServiceRows v={A} className={s.rowsTwoCol} />
                <Discuss v={A} />
              </div>
              <figure className={s.aFigure}>
                <div className={s.media} data-media data-cursor-label="Operate">
                  <div className={s.depth} data-depth>
                    <Picture image={images.ops} sizes="(min-width: 1024px) 48vw, 100vw" alt="Rendered operations centre: a wall of dashboard screens above rows of workstations." />
                  </div>
                </div>
                <div className={s.flowWrap}>
                  <ProcessFlow />
                </div>
                <figcaption className={s.cap}>
                  <span className="t-label">Operations</span>
                  <span className="t-caption">Operational environment and process flow · illustrative</span>
                </figcaption>
              </figure>
            </Container>
          </article>

          {/* B — Recruitment & Workforce Solutions */}
          <article id={verticalAnchor(B)} className={`${s.panel} ${s.panelB}`} data-panel="B" data-surface="bone" aria-labelledby={`${verticalAnchor(B)}-title`}>
            <Container className={s.gridB}>
              <figure className={s.bFigure}>
                <div className={s.media} data-media data-surface="graphite" data-cursor-label="People">
                  <div className={s.depth} data-depth>
                    <Picture image={images.meeting} sizes="(min-width: 1024px) 30vw, 100vw" alt="Rendered room with two armchairs set for a conversation, daylight falling across the floor." />
                  </div>
                  <PeopleNetwork active={peopleHover} />
                </div>
                <figcaption className={s.cap}>
                  <span className="t-label">People</span>
                  <span className="t-caption">Hover a service to trace its connections · illustrative</span>
                </figcaption>
              </figure>
              <div className={s.bText}>
                <PanelHead v={B} />
                <ServiceRows v={B} className={s.rowsEditorial} onHover={setPeopleHover} />
                <Discuss v={B} />
              </div>
            </Container>
          </article>

          {/* C — Education & Professional Development */}
          <article id={verticalAnchor(C)} className={`${s.panel} ${s.panelC}`} data-panel="C" data-surface="graphite" aria-labelledby={`${verticalAnchor(C)}-title`}>
            <div className={s.cBackdrop} data-media data-cursor-label="Learn">
              <div className={s.cTilt} data-tilt>
                <div className={s.depth} data-depth>
                  <Picture image={images.workstation} sizes="100vw" alt="Rendered technical workstation: a monitor showing code, keyboard and a notebook with an orange pen." />
                </div>
              </div>
            </div>
            <Container className={s.gridC}>
              <div className={s.cText}>
                <PanelHead v={C} />
                <Discuss v={C} />
              </div>
              <ServiceRows v={C} className={s.rowsGrid} />
            </Container>
          </article>

          {/* D — Research & Technology Development */}
          <article id={verticalAnchor(D)} className={`${s.panel} ${s.panelD}`} data-panel="D" data-surface="bone" aria-labelledby={`${verticalAnchor(D)}-title`}>
            <Container className={s.gridD}>
              <figure className={s.dFigure}>
                <div className={s.dPanel} data-media data-surface="graphite" data-cursor-label="Tune">
                  <ResearchCanvas />
                </div>
                <figcaption className={s.cap}>
                  <span className="t-label">Exploration</span>
                  <span className="t-caption">Live computational sketch · move across it to change the parameters</span>
                </figcaption>
              </figure>
              <div className={s.dText}>
                <PanelHead v={D} />
                <ServiceRows v={D} className={s.rowsTracks} />
                <Discuss v={D} />
              </div>
            </Container>
          </article>
        </div>

        {/* Progress / jump bar (pinned layout) */}
        <nav className={s.progress} aria-label="Business verticals">
          <span className={s.progressTrack} aria-hidden="true">
            <span className={s.progressFill} data-progress-fill />
          </span>
          <ol role="list" className={s.progressList}>
            {verticals.map((v, i) => (
              <li key={v.id}>
                <a
                  href={`#${verticalAnchor(v)}`}
                  className={s.progressItem}
                  data-progress-item
                  data-active={i === 0}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToId(verticalAnchor(v), { lenis });
                  }}
                >
                  <span className={s.progressLetter}>{v.letter}</span>
                  <span className={s.progressName}>{v.short}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}
