import { useEffect, useRef } from 'react';
import { Container } from '@/components/layout/Container';
import { capabilities } from '@/config/capabilities';
import { gsap, SplitText, useGSAP } from '@/lib/motion/gsap';
import { maskRise } from '@/lib/motion/reveals';
import { brand, derived, media } from '@/design-system/tokens';
import { activeStore, CapabilityIndex } from './parts';
import { categoryComponents } from './Categories';
import { Closing } from './Closing';
import s from './Capabilities.module.css';

const SUPPORTING =
  'From intelligent software to advanced digital infrastructure, we bring together the technologies and expertise required to solve complex business challenges.';

/**
 * Homepage — Services & Technology Capabilities (Phase 04).
 * Intro (bone → graphite, words cross the grid boundary) · sticky index ·
 * eight distinct category compositions · closing connection diagram.
 */
export function Capabilities() {
  const root = useRef<HTMLElement>(null);

  // Follow the section actually crossing the reading line, even when a
  // rotation adds/removes pinned space elsewhere on the page.
  useEffect(() => {
    const categories = [...root.current!.querySelectorAll<HTMLElement>('[data-capability]')];
    let observer: IntersectionObserver;
    const observe = () => {
      observer?.disconnect();
      const height = document.documentElement.clientHeight;
      const line = Math.floor(height * 0.55);
      observer = new IntersectionObserver(() => {
        activeStore.set(categories.findIndex((category) => {
          const box = category.getBoundingClientRect();
          return box.top <= line && box.bottom > line;
        }));
      }, { rootMargin: `-${line}px 0px -${Math.max(0, height - line - 1)}px 0px` });
      categories.forEach((category) => observer.observe(category));
    };
    observe();
    window.addEventListener('resize', observe);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', observe);
      activeStore.set(-1);
    };
  }, []);

  useGSAP(
    () => {
      const section = root.current!;
      const q = gsap.utils.selector(section);
      const intro = q('[data-cap-intro]')[0];

      const mm = gsap.matchMedia();
      mm.add({ motion: media.motionOK, desktop: media.laptop }, (ctx) => {
        const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };
        if (!motion) return;

        /* Eyebrow + headline lines rise from their masks */
        maskRise(q('[data-ct-line]'), { trigger: intro, start: 'top 70%', stagger: 0.12, dur: 1.4 });
        maskRise(q('[data-ct-eyebrow]'), { trigger: intro, start: 'top 75%' });

        /* Background transition: a graphite floor rises through the bone
           intro; the headline inverts with it */
        const span = { trigger: intro, start: 'top 45%', end: 'bottom 85%', scrub: true };
        gsap.fromTo(
          q('[data-intro-floor]'),
          { clipPath: 'inset(100% 0% 0% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: span },
        );
        gsap.fromTo(
          q('[data-ct-title], [data-ct-eyebrow-wrap]'),
          { color: brand.graphite },
          { color: brand.bone, ease: 'none', scrollTrigger: span },
        );
        gsap.fromTo(
          q('[data-boundary]'),
          { borderColor: 'rgb(23 24 27 / 0.22)' },
          { borderColor: 'rgb(236 232 225 / 0.22)', ease: 'none', scrollTrigger: span },
        );

        /* Horizontal motion: the lines drift apart; "Boundaries." travels
           across the right edge of the grid */
        const drift = { trigger: intro, start: 'top 60%', end: 'bottom 40%', scrub: 0.6 };
        gsap.to(q('[data-ct-a]'), { xPercent: desktop ? -4 : -2, ease: 'none', scrollTrigger: drift });
        gsap.to(q('[data-ct-b]'), { xPercent: desktop ? 14 : 8, ease: 'none', scrollTrigger: drift });
        gsap.to(q('[data-ct-c]'), { xPercent: desktop ? 34 : 18, ease: 'none', scrollTrigger: drift });
        gsap.fromTo(
          q('[data-boundary-mark]'),
          { backgroundColor: derived.graphiteSubtle },
          { backgroundColor: brand.ignition, ease: 'none', scrollTrigger: { ...drift, start: 'center 70%', end: 'center 50%' } },
        );

        /* Supporting text lights up word by word with scroll */
        SplitText.create(q('[data-ct-support]')[0], {
          type: 'words',
          // Line/word wrappers keep the text readable as-is; 'auto' would put an
          // aria-label on a <p> (prohibited) and hide the real text from screen readers.
          aria: 'none',
          autoSplit: true,
          onSplit: (self) =>
            gsap.fromTo(
              self.words,
              { opacity: 0.22 },
              {
                opacity: 1,
                ease: 'none',
                stagger: 0.08,
                scrollTrigger: { trigger: self.words[0], start: 'top 85%', end: 'top 40%', scrub: true },
              },
            ),
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="capabilities" className={s.capabilities} aria-labelledby="capabilities-title">
      {/* ---- Intro ---- */}
      <div className={s.intro} data-surface="bone" data-cap-intro>
        <div className={s.introFloor} data-surface="graphite" data-intro-floor aria-hidden="true" />
        <Container className={s.introInner}>
          <div className={s.boundary} data-boundary aria-hidden="true">
            <span className={s.boundaryMark} data-boundary-mark />
          </div>
          <p className={s.eyebrow} data-ct-eyebrow-wrap>
            <span className={s.lineMask}>
              <span className="t-label" data-ct-eyebrow>
                <span className={s.eyebrowIndex}>02</span> Our Capabilities
              </span>
            </span>
          </p>
          <h2 id="capabilities-title" className={s.ctTitle} data-ct-title>
            <span className={s.lineMask}>
              <span className={s.ctLine} data-ct-line>
                <span className={s.ctShift} data-ct-a>
                  Technology
                </span>
              </span>
            </span>
            <span className={s.lineMask}>
              <span className={s.ctLine} data-ct-line>
                <span className={`${s.ctShift} ${s.ctEditorial}`} data-ct-b>
                  Without
                </span>
              </span>
            </span>
            <span className={`${s.lineMask} ${s.lineMaskOpen}`}>
              <span className={s.ctLine} data-ct-line>
                <span className={s.ctShift} data-ct-c>
                  Boundaries.
                </span>
              </span>
            </span>
          </h2>
          <p className={s.ctSupport} data-ct-support>
            {SUPPORTING}
          </p>
        </Container>
      </div>

      {/* ---- Categories ---- */}
      <div className={s.categories} data-categories>
        <CapabilityIndex />
        {capabilities.map((c) => {
          const Category = categoryComponents[c.id];
          return <Category key={c.id} c={c} />;
        })}
      </div>

      <Closing />
    </section>
  );
}
