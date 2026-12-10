import { useEffect, useRef, type ComponentType } from 'react';
import { Container } from '@/components/layout/Container';
import { Figure } from '@/components/ui/Figure';
import { capabilityAnchor, type Capability, type CapabilityId } from '@/config/capabilities';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/motion/gsap';
import { replayTrigger } from '@/lib/motion/reveals';
import { canUseRichPointer } from '@/lib/motion/capabilities';
import { media } from '@/design-system/tokens';
import { CapabilityHead, rollNumbers, ServiceList } from './parts';
import { ConsultingTimeline, DataPatternCanvas, WorkflowDiagram } from './graphics';
import s from './Categories.module.css';

const SECURITY_VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260912_105953_21ad8049-9088-4a00-bad3-aee6b5575a2b.mp4';
const SECURITY_POSTER_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260912_105822_bf7c2d53-9957-4521-bbbf-7c1ab7a70130.png';

type CatProps = { c: Capability };

const img = (name: string, widths: number[], width: number, height: number) => ({
  src: `/images/capabilities/${name}`,
  widths,
  width,
  height,
});
const IMAGES = {
  code: img('code', [640, 1024, 1600, 2400], 2400, 1030),
  storage: img('storage', [640, 1024, 1600, 2400], 2400, 1350),
  hardware: img('hardware', [480, 800, 1200, 1600], 1600, 2000),
  lab: img('lab', [640, 1024, 1600, 2400], 2400, 1600),
};

/** Shared shell: anchor, surface, active-tracking hook. */
function Shell({
  c,
  surface,
  className,
  children,
  innerRef,
}: {
  c: Capability;
  surface: 'graphite' | 'raised' | 'bone';
  className?: string;
  children: React.ReactNode;
  innerRef: React.Ref<HTMLElement>;
}) {
  return (
    <article
      ref={innerRef}
      id={capabilityAnchor(c)}
      className={[s.cat, className].filter(Boolean).join(' ')}
      data-surface={surface}
      data-capability={c.id}
      aria-labelledby={`${capabilityAnchor(c)}-title`}
    >
      {children}
    </article>
  );
}

/** Common motion pieces each category composes differently. */
function useCategoryMotion(
  ref: React.RefObject<HTMLElement | null>,
  setup: (q: (sel: string) => HTMLElement[], el: HTMLElement) => void | (() => void),
) {
  useGSAP(
    () => {
      const el = ref.current!;
      const q = gsap.utils.selector(el) as (sel: string) => HTMLElement[];
      const mm = gsap.matchMedia();
      mm.add(media.motionOK, () => {
        rollNumbers(el, el, { start: 'top 78%' });
        gsap.fromTo(q('[data-cap-label]'), { autoAlpha: 0, x: -12 }, { autoAlpha: 1, x: 0, duration: 0.8, ease: 'expo.out', scrollTrigger: replayTrigger(el, 'top 78%') });
        return setup(q, el);
      });
    },
    { scope: ref },
  );
}

const atEnter = (trigger: Element, start = 'top 72%') => replayTrigger(trigger, start);

/* ==========================================================================
   01 SOFTWARE ENGINEERING — large horizontal feature panel
   Personality: "compile" — words assemble upward, code panel builds from the
   bottom, services resolve line by line.
   ========================================================================== */
function Software({ c }: CatProps) {
  const ref = useRef<HTMLElement>(null);
  useCategoryMotion(ref, (q, el) => {
    gsap.fromTo(q('[data-cap-word]'), { yPercent: 115 }, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08, scrollTrigger: atEnter(el) });
    gsap.fromTo(q('[data-cap-desc]'), { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: atEnter(el, 'top 65%') });
    const list = q('[data-services]')[0];
    gsap.timeline({ scrollTrigger: atEnter(list, 'top 85%') })
      .fromTo(q('[data-service-rule]'), { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'expo.inOut', stagger: 0.07 })
      .fromTo(q('[data-service-inner]'), { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07 }, 0.3);
  });

  return (
    <Shell c={c} surface="graphite" className={s.software} innerRef={ref}>
      <Container>
        <div className={s.swTop}>
          <CapabilityHead c={c} className={s.swHead} numberClassName={s.swNumber} />
        </div>
        <Figure
          {...IMAGES.code}
          className={s.swFigure}
          alt="Rendered landscape of source-code lines on three stacked interface layers, with an orange cursor on one line."
          sizes="(min-width: 1024px) 90vw, 100vw"
          index="05"
          title="Software"
          caption="Code structures and interface layers · illustrative render"
          reveal="bottom"
          drift={6}
          cursorLabel="Code"
        />
        <div data-services>
          <ServiceList c={c} className={s.swServices} />
        </div>
      </Container>
    </Shell>
  );
}

/* ==========================================================================
   02 AI & AUTOMATION — split screen with a live data field
   Personality: "decode" — title and services resolve from binary noise.
   ========================================================================== */
function Ai({ c }: CatProps) {
  const ref = useRef<HTMLElement>(null);
  useCategoryMotion(ref, (q, el) => {
    const words = q('[data-cap-word]');
    const wordTexts = words.map((w) => w.textContent ?? '');
    const list = q('[data-services]')[0];
    const names = q('[data-service-inner] span:last-child');
    const nameTexts = names.map((n) => n.textContent ?? '');

    // Reset clean source text before measuring box width so replays remain exact
    const lock = (nodes: HTMLElement[], texts: string[]) =>
      nodes.forEach((n, i) => {
        n.style.width = '';
        n.style.height = '';
        n.textContent = texts[i];
        const r = n.getBoundingClientRect();
        n.style.display = 'inline-block';
        n.style.width = `${r.width}px`;
        n.style.height = `${r.height}px`;
        n.style.whiteSpace = 'nowrap';
      });
    const unlock = (nodes: HTMLElement[], texts: string[]) =>
      nodes.forEach((n, i) => {
        n.style.width = '';
        n.style.height = '';
        n.textContent = texts[i];
      });

    const tl = gsap.timeline({
      scrollTrigger: {
        ...atEnter(el),
        onLeaveBack: () => unlock(words, wordTexts),
      },
      onStart: () => lock(words, wordTexts),
      onComplete: () => unlock(words, wordTexts),
    });
    words.forEach((w, i) => {
      tl.to(w, { duration: 1.1, scrambleText: { text: wordTexts[i], chars: '01', revealDelay: 0.3, speed: 0.6 } }, i * 0.12);
    });
    gsap.fromTo(q('[data-ai-frame]'), { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: atEnter(el, 'top 70%') });
    gsap.fromTo(q('[data-service-rule]'), { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: 'expo.inOut', stagger: 0.06, scrollTrigger: atEnter(list, 'top 85%') });
    const dtl = gsap.timeline({
      scrollTrigger: {
        ...atEnter(list, 'top 85%'),
        onLeaveBack: () => unlock(names, nameTexts),
      },
      onStart: () => lock(names, nameTexts),
      onComplete: () => unlock(names, nameTexts),
    });
    names.forEach((n, i) => dtl.to(n, { duration: 0.9, scrambleText: { text: nameTexts[i], chars: '01', revealDelay: 0.25, speed: 1 } }, i * 0.08));
    return () => {
      unlock(words, wordTexts);
      unlock(names, nameTexts);
    };
  });

  return (
    <Shell c={c} surface="raised" className={s.ai} innerRef={ref}>
      <Container className={s.aiGrid}>
        <div className={s.aiText}>
          <CapabilityHead c={c} numberClassName={s.aiNumber} />
          <div data-services>
            <ServiceList c={c} className={s.aiServices} />
          </div>
        </div>
        <figure className={s.aiFigure}>
          <div className={s.aiFrame} data-ai-frame data-cursor-label={canUseRichPointer() ? 'Move' : undefined}>
            <DataPatternCanvas />
            <span className={s.aiTag} aria-hidden="true">
              Live · procedural
            </span>
          </div>
          <figcaption className={s.figcap}>
            <span className="t-label">Intelligent systems</span>
            <span className="t-caption">Generated in real time · move across it to send activation waves</span>
          </figcaption>
        </figure>
      </Container>
    </Shell>
  );
}

/* ==========================================================================
   03 CLOUD & INFRASTRUCTURE — full-bleed visual, layered text panel,
   services on a horizontal track
   Personality: "racking" — the panel slides in sideways, the track runs with
   scroll.
   ========================================================================== */
function Cloud({ c }: CatProps) {
  const ref = useRef<HTMLElement>(null);
  useCategoryMotion(ref, (q) => {
    gsap.fromTo(q('[data-cap-word]'), { xPercent: 110 }, { xPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.06, scrollTrigger: atEnter(q('[data-cloud-panel]')[0], 'top 80%') });
    gsap.fromTo(q('[data-cloud-panel]'), { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: atEnter(q('[data-cloud-panel]')[0], 'top 85%') });
    const track = q('[data-track]')[0];
    const wrap = track?.parentElement;
    if (track && wrap) {
      gsap.fromTo(
        track,
        { x: 0 },
        {
          x: () => -Math.max(0, track.scrollWidth - wrap.clientWidth),
          ease: 'none',
          scrollTrigger: { trigger: wrap, start: 'top 92%', end: 'top 15%', scrub: true, invalidateOnRefresh: true },
        },
      );
      let alive = true;
      document.fonts?.ready.then(() => alive && ScrollTrigger.refresh());
      return () => {
        alive = false;
      };
    }
  });

  return (
    <Shell c={c} surface="bone" className={s.cloud} innerRef={ref}>
      <div className={s.cloudBleed}>
        <Figure
          {...IMAGES.storage}
          className={s.cloudFigure}
          alt="Rendered close view of storage arrays: rows of drive bays with status lights, one glowing orange."
          sizes="100vw"
          index="07"
          title="Infrastructure"
          caption="Data storage structures · illustrative render"
          reveal="top"
          drift={8}
          cursorLabel="Storage"
        />
      </div>
      <Container className={s.cloudBody}>
        <div className={s.cloudPanel} data-cloud-panel>
          <CapabilityHead c={c} numberClassName={s.cloudNumber} />
        </div>
      </Container>
      {/* Horizontal service track (laptop and up); a list on smaller screens */}
      <div className={s.trackWrap} aria-hidden="true">
        <div className={s.track} data-track>
          {c.services.map((name, i) => (
            <span key={name} className={s.trackItem}>
              <span className={s.trackIndex}>
                {c.index}.{i + 1}
              </span>
              {name}
            </span>
          ))}
        </div>
      </div>
      <Container>
        <ServiceList c={c} className={s.cloudServices} />
      </Container>
    </Shell>
  );
}

/* ==========================================================================
   04 CYBERSECURITY & NETWORKING — layered security diagram
   Personality: "lock-in" — tracking tightens, perimeters converge.
   ========================================================================== */
function Security({ c }: CatProps) {
  const ref = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = videoRef.current;
    const el = ref.current;
    if (!v || !el) return;

    v.muted = true;
    const q = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let warmed = false;

    const sync = () => {
      if (q.matches) {
        v.pause();
        v.currentTime = 0;
      } else if (visible && !document.hidden) {
        if (!warmed) {
          warmed = true;
          v.preload = 'auto';
        }
        v.play().catch(() => {});
      } else {
        v.pause();
      }
    };

    const warmIo = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !warmed && !q.matches) {
          warmed = true;
          v.preload = 'auto';
          warmIo.disconnect();
        }
      },
      { rootMargin: '800px 0px' },
    );
    warmIo.observe(el);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { rootMargin: '15% 0px' },
    );
    io.observe(el);
    const onVisibility = () => sync();
    q.addEventListener('change', sync);
    document.addEventListener('visibilitychange', onVisibility);
    v.addEventListener('canplay', sync);

    return () => {
      warmIo.disconnect();
      io.disconnect();
      q.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', onVisibility);
      v.removeEventListener('canplay', sync);
    };
  }, []);

  useCategoryMotion(ref, (q, el) => {
    // Tightening (transform only — no reflow): words start wide and lock into place
    gsap.fromTo(q('[data-cap-word]'), { scaleX: 1.6, autoAlpha: 0, transformOrigin: '0% 50%' }, { scaleX: 1, autoAlpha: 1, duration: 1.6, ease: 'expo.out', stagger: 0.08, scrollTrigger: atEnter(el) });
    gsap.fromTo(q('[data-cap-desc]'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'expo.out', scrollTrigger: atEnter(el, 'top 60%') });
    const list = q('[data-services]')[0];
    gsap.fromTo(q('[data-service]'), { clipPath: 'inset(0% 50% 0% 50%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'expo.inOut', stagger: 0.06, scrollTrigger: atEnter(list, 'top 85%') });
  });

  return (
    <Shell c={c} surface="bone" className={s.security} innerRef={ref}>
      <Container className={s.secGrid}>
        <figure className={s.secFigure}>
          <div className={s.secVideoWrap}>
            <video
              ref={videoRef}
              className={s.secVideo}
              muted
              loop
              playsInline
              preload="none"
              disablePictureInPicture
              aria-hidden="true"
              poster={SECURITY_POSTER_URL}
              src={SECURITY_VIDEO_URL}
            />
            <div className={s.secTint} aria-hidden="true" />
          </div>
          <figcaption className={s.figcap}>
            <span className="t-label">Defence in depth</span>
            <span className="t-caption">Layered protection around data and systems</span>
          </figcaption>
        </figure>
        <div className={s.secText}>
          <CapabilityHead c={c} numberClassName={s.secNumber} />
          <div data-services>
            <ServiceList c={c} className={s.secServices} />
          </div>
        </div>
      </Container>
    </Shell>
  );
}

/* ==========================================================================
   05 ENTERPRISE & DIGITAL SOLUTIONS — asymmetric grid with workflow
   Personality: "sequence" — words arrive left to right in order.
   ========================================================================== */
function Enterprise({ c }: CatProps) {
  const ref = useRef<HTMLElement>(null);
  useCategoryMotion(ref, (q, el) => {
    gsap.fromTo(q('[data-cap-word]'), { xPercent: -110 }, { xPercent: 0, duration: 0.9, ease: 'power4.out', stagger: 0.14, scrollTrigger: atEnter(el) });
    const list = q('[data-services]')[0];
    gsap.timeline({ scrollTrigger: atEnter(list, 'top 85%') })
      .fromTo(q('[data-service-rule]'), { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: 'expo.inOut', stagger: 0.09 })
      .fromTo(q('[data-service-inner]'), { xPercent: -100 }, { xPercent: 0, duration: 0.8, ease: 'expo.out', stagger: 0.09 }, 0.15);
  });

  return (
    <Shell c={c} surface="bone" className={s.enterprise} innerRef={ref}>
      <Container className={s.entGrid}>
        <div className={s.entText}>
          <CapabilityHead c={c} numberClassName={s.entNumber} />
        </div>
        <figure className={s.entFigure}>
          <div className={s.entPanel} data-surface="graphite">
            <WorkflowDiagram />
          </div>
          <figcaption className={s.figcap}>
            <span className="t-label">Connected systems</span>
            <span className="t-caption">Hover a system to trace how it connects</span>
          </figcaption>
        </figure>
        <div className={s.entList} data-services>
          <ServiceList c={c} className={s.entServices} />
        </div>
      </Container>
    </Shell>
  );
}

/* ==========================================================================
   06 HARDWARE & TECHNOLOGY SYSTEMS — product-shot split with spec rows
   Personality: "product reveal" — the shot turns into place, rows enter from
   the right like a spec sheet.
   ========================================================================== */
function Hardware({ c }: CatProps) {
  const ref = useRef<HTMLElement>(null);
  useCategoryMotion(ref, (q, el) => {
    gsap.fromTo(q('[data-cap-word]'), { yPercent: -115 }, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.06, scrollTrigger: atEnter(el) });
    const list = q('[data-services]')[0];
    gsap.timeline({ scrollTrigger: atEnter(list, 'top 85%') })
      .fromTo(q('[data-service-rule]'), { scaleX: 0, transformOrigin: '100% 50%' }, { scaleX: 1, duration: 0.9, ease: 'expo.inOut', stagger: 0.06 })
      .fromTo(q('[data-service-inner]'), { xPercent: 40, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 0.9, ease: 'expo.out', stagger: 0.06 }, 0.2);
  });

  return (
    <Shell c={c} surface="graphite" className={s.hardware} innerRef={ref}>
      <Container className={s.hwGrid}>
        <Figure
          {...IMAGES.hardware}
          className={s.hwFigure}
          alt="Rendered close view of rack-mounted network switches with patch cables plugged into their ports, status lights glowing."
          sizes="(min-width: 1024px) 40vw, 100vw"
          index="10"
          title="Hardware"
          caption="Switching, servers and cabling · illustrative render"
          reveal="right"
          drift={5}
          rotateFrom={5}
          cursorLabel="Inspect"
        />
        <div className={s.hwText}>
          <CapabilityHead c={c} numberClassName={s.hwNumber} />
          <div data-services>
            <ServiceList c={c} className={s.hwServices} />
          </div>
        </div>
      </Container>
    </Shell>
  );
}

/* ==========================================================================
   07 IT CONSULTING & BUSINESS SERVICES — full-width plan timeline
   Personality: "drafting" — words are drawn in from the left edge, bars are
   laid out by scroll.
   ========================================================================== */
function Consulting({ c }: CatProps) {
  const ref = useRef<HTMLElement>(null);
  useCategoryMotion(ref, (q, el) => {
    gsap.fromTo(q('[data-cap-word]'), { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power3.inOut', stagger: 0.1, scrollTrigger: atEnter(el) });
    gsap.fromTo(q('[data-cap-desc]'), { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'expo.inOut', scrollTrigger: atEnter(el, 'top 65%') });
  });

  return (
    <Shell c={c} surface="bone" className={s.consulting} innerRef={ref}>
      <Container>
        <CapabilityHead c={c} className={s.conHead} numberClassName={s.conNumber} />
        <figure className={s.conFigure}>
          <ConsultingTimeline />
          <figcaption className={s.figcap}>
            <span className="t-label">Engagement model</span>
            <span className="t-caption">Plan, implement, manage — services across the lifecycle</span>
          </figcaption>
        </figure>
      </Container>
    </Shell>
  );
}

/* ==========================================================================
   08 TALENT, EDUCATION & RESEARCH — layered card over the learning lab
   Personality: "study" — the card rises over the image; hovering a service
   moves the view across the lab.
   ========================================================================== */
const PAN = [
  { x: 4, y: 2 },
  { x: -4, y: 2 },
  { x: 3, y: -3 },
  { x: -3, y: -2 },
  { x: 5, y: -1 },
  { x: -5, y: 3 },
];

function Talent({ c }: CatProps) {
  const ref = useRef<HTMLElement>(null);
  useCategoryMotion(ref, (q, el) => {
    gsap.fromTo(q('[data-cap-word]'), { yPercent: 115, rotate: 4 }, { yPercent: 0, rotate: 0, duration: 1.3, ease: 'expo.out', stagger: 0.07, scrollTrigger: atEnter(el, 'top 60%') });
    gsap.fromTo(q('[data-talent-card]'), { yPercent: 18 }, { yPercent: -6, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    const list = q('[data-services]')[0];
    gsap.fromTo(q('[data-service]'), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'expo.out', stagger: 0.08, scrollTrigger: atEnter(list, 'top 85%') });

    // Hover a service → pan the lab view (fine pointers)
    if (!canUseRichPointer()) return;
    const zoom = el.querySelector<HTMLElement>('[data-talent-figure] [data-figure-zoom]');
    if (!zoom) return;
    const toX = gsap.quickTo(zoom, 'xPercent', { duration: 1.2, ease: 'expo.out' });
    const toY = gsap.quickTo(zoom, 'yPercent', { duration: 1.2, ease: 'expo.out' });
    const items = q('[data-service]');
    const handlers = items.map((item, i) => {
      const on = () => {
        toX(PAN[i].x);
        toY(PAN[i].y);
      };
      item.addEventListener('pointerenter', on);
      return () => item.removeEventListener('pointerenter', on);
    });
    const list2 = q('[data-services]')[0];
    const reset = () => {
      toX(0);
      toY(0);
    };
    list2.addEventListener('pointerleave', reset);
    return () => {
      handlers.forEach((h) => h());
      list2.removeEventListener('pointerleave', reset);
    };
  });

  return (
    <Shell c={c} surface="graphite" className={s.talent} innerRef={ref}>
      <Container className={s.talGrid}>
        <div className={s.talFigureWrap} data-talent-figure>
          <Figure
            {...IMAGES.lab}
            className={s.talFigure}
            alt="Rendered computer lab: rows of desks with screens showing code and charts, one screen highlighted in orange."
            sizes="(min-width: 1024px) 62vw, 100vw"
            index="12"
            title="Learning"
            caption="Training and research environments · illustrative render"
            reveal="centre"
            drift={4}
            cursorLabel="Learn"
          />
        </div>
        <div className={s.talCard} data-surface="bone" data-talent-card>
          <CapabilityHead c={c} numberClassName={s.talNumber} />
          <div data-services>
            <ServiceList c={c} className={s.talServices} />
          </div>
        </div>
      </Container>
    </Shell>
  );
}

export const categoryComponents: Record<CapabilityId, ComponentType<CatProps>> = {
  software: Software,
  ai: Ai,
  cloud: Cloud,
  security: Security,
  enterprise: Enterprise,
  hardware: Hardware,
  consulting: Consulting,
  talent: Talent,
};

