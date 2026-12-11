import { useEffect, useRef } from 'react';
import { Container } from '@/components/layout/Container';
import { Button } from '@/components/ui/Button';
import { gsap, useGSAP } from '@/lib/motion/gsap';
import { introTiming, signalIntroStart, whenFontsReady } from '@/lib/motion/intro';
import { prefersReducedMotion } from '@/lib/motion/capabilities';
import { brand } from '@/design-system/tokens';
import { useLenis } from '@/app/providers/SmoothScrollProvider';
import s from './Hero.module.css';

const HERO_VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260912_104303_0c6d60b2-9353-408e-9449-585108a22fb5.mp4';
const HERO_POSTER_URL =
  'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/130837c4-0244-4f37-9c61-8d801d93fd29.jpg';

/** Headline word split into characters for the masked reveal. */
function Word({ text, accent = false }: { text: string; accent?: boolean }) {
  return (
    <span className={`${s.word} ${accent ? s.accent : ''}`} data-accent={accent ? '' : undefined}>
      {Array.from(text).map((char, i) => (
        <span key={i} className={s.char} data-char>
          {char}
        </span>
      ))}
    </span>
  );
}

export function Hero() {
  const reduced = prefersReducedMotion();
  const lenis = useLenis();

  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  /* ---- Background video: honour reduced motion and pause off-screen ---- */
  useEffect(() => {
    const q = window.matchMedia('(prefers-reduced-motion: reduce)');
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section) return;

    video.muted = true;
    let visible = true;

    const sync = () => {
      if (q.matches || !visible) {
        video.pause();
      } else {
        const p = video.play();
        if (p) p.catch(() => {});
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { rootMargin: '10% 0px' },
    );
    io.observe(section);
    sync();

    if (q.addEventListener) q.addEventListener('change', sync);
    else q.addListener(sync);

    return () => {
      io.disconnect();
      if (q.removeEventListener) q.removeEventListener('change', sync);
      else q.removeListener(sync);
    };
  }, []);

  /* ---- Entrance choreography ---- */
  useGSAP(
    (_ctx, safe) => {
      const q = gsap.utils.selector(sectionRef);
      const chars = q('[data-char]');
      const accent = q('[data-accent]');
      const lead = q('[data-hero-lead]');
      const ctas = q('[data-hero-cta]');
      const cue = q('[data-hero-cue]');

      if (reduced) {
        signalIntroStart();
        gsap.from([q('[data-hero-title]'), lead, ctas, cue], {
          autoAlpha: 0,
          duration: 0.3,
          ease: 'none',
        });
        return;
      }

      // Initial states are set before first paint (useGSAP = layout effect)
      gsap.set(chars, { yPercent: 118 });
      gsap.set(accent, { color: brand.bone });
      gsap.set([lead, ctas, cue], { autoAlpha: 0, y: 24 });

      const play = safe!(() => {
        if (!sectionRef.current) return;
        signalIntroStart();
        const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
        tl.to(chars, { yPercent: 0, duration: 1.25, stagger: 0.028 }, introTiming.headline)
          // "Next." ignites once it has landed
          .to(accent, { color: brand.ignition, duration: 0.9, ease: 'power2.inOut' }, introTiming.headline + 1.05)
          .to(lead, { autoAlpha: 1, y: 0, duration: 1.1 }, introTiming.support)
          .to(ctas, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.1 }, introTiming.ctas)
          .to(cue, { autoAlpha: 1, y: 0, duration: 1 }, introTiming.cue);
      });
      whenFontsReady().then(play);
    },
    { scope: sectionRef },
  );

  const scrollOn = () => {
    const target = window.innerHeight * 0.9;
    if (lenis) lenis.scrollTo(target, { duration: 1.6 });
    else window.scrollTo({ top: target, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <section ref={sectionRef} className={s.hero} data-surface="graphite" aria-labelledby="hero-title">
      <div className={s.stage} data-reduced={reduced}>
        <div className={s.sticky}>
          <video
            ref={videoRef}
            className={s.art}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden="true"
            poster={HERO_POSTER_URL}
            src={HERO_VIDEO_URL}
          />
          <div className={s.veil} aria-hidden="true" />
          <div className={s.scrim} aria-hidden="true" />

          <Container className={s.content}>
            <div data-hero-content>
              <h1 id="hero-title" className={s.title} aria-label="Engineering What Comes Next." data-hero-title>
                <span className={s.line} aria-hidden="true">
                  <Word text="Engineering" />
                </span>
                <span className={s.line} aria-hidden="true">
                  <Word text="What" /> <Word text="Comes" />
                  <br className={s.brk} /> <Word text="Next." accent />
                </span>
              </h1>

              <div className={s.foot}>
                <p className={s.lead} data-hero-lead>
                  We engineer intelligent transport systems, software, AI and digital infrastructure that move cities,
                  highways and businesses forward.
                </p>
                <div className={s.ctas}>
                  <div data-hero-cta>
                    <Button to="/capabilities" variant="primary" size="large" magnetic>
                      Explore Our Capabilities
                    </Button>
                  </div>
                  <div data-hero-cta>
                    <Button to="/contact" variant="secondary" size="large" magnetic>
                      Start a Conversation
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </Container>

          {/* Scroll cue (laptop and up) */}
          <div className={s.cueWrap} data-hero-cue-wrap>
            <button type="button" className={s.cue} onClick={scrollOn} data-hero-cue data-cursor-label="Scroll">
              <span className={s.cueText}>Scroll</span>
              <span className={s.cueTrack} aria-hidden="true">
                <span className={s.cueThumb} />
              </span>
            </button>
          </div>

          {/* Dims the scene into the next section (active once one exists) */}
          <div className={s.exit} data-hero-exit aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
