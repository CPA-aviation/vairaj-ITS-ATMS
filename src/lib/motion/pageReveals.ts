import type { RefObject } from 'react';
import { gsap, ScrollTrigger, SplitText, useGSAP } from './gsap';
import { clipShapes, type ClipFrom } from './reveals';
import { media } from '@/design-system/tokens';

/**
 * Declarative scroll reveals for inner pages. Mark elements with
 * `data-reveal` and the hook wires them up (motion-OK only — with reduced
 * motion nothing is hidden or moved):
 *
 *   data-reveal="lines"    text rises line by line from masks
 *   data-reveal="words"    text rises word by word from masks
 *   data-reveal="rise"     element fades up
 *   data-reveal="stagger"  direct children fade up in sequence
 *   data-reveal="rule"     hairline draws from the left
 *   data-reveal="clip"     frame opens (data-from: bottom|top|left|right|centre);
 *                          an inner [data-reveal-inner] settles from a zoom
 *   data-parallax="6"      scrubbed vertical drift (yPercent ±n)
 *
 * Optional: data-delay (s), data-start (ScrollTrigger start, default "top 86%").
 * Elements inside a hero can use data-start="top bottom" to play on load.
 */
const activeReveals = new WeakSet<HTMLElement>();

export function usePageReveals(root: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(media.motionOK, () => {
        const claimed: HTMLElement[] = [];
        // Prevent double-binding when both a page and a child section (e.g. NextStep) call usePageReveals
        const claim = (node: HTMLElement) => {
          if (activeReveals.has(node)) return false;
          activeReveals.add(node);
          claimed.push(node);
          return true;
        };

        const opts = (node: HTMLElement) => ({
          delay: Number(node.dataset.delay ?? 0),
          scrollTrigger: {
            trigger: node,
            start: node.dataset.start ?? 'top 90%',
            end: 'bottom 35%',
            toggleActions: 'restart none restart reset',
          },
        });

        el.querySelectorAll<HTMLElement>('[data-reveal="lines"], [data-reveal="words"]').forEach((node) => {
          if (!claim(node)) return;
          const byWords = node.dataset.reveal === 'words';
          SplitText.create(node, {
            type: byWords ? 'words' : 'lines',
            // Line/word wrappers keep the text readable as-is; 'auto' would put an
            // aria-label on a <p> (prohibited) and hide the real text from screen readers.
            aria: 'none',
            mask: byWords ? 'words' : 'lines',
            autoSplit: true,
            onSplit: (self) =>
              gsap.fromTo(
                byWords ? self.words : self.lines,
                { yPercent: 110 },
                {
                  yPercent: 0,
                  duration: 1.15,
                  ease: 'expo.out',
                  stagger: byWords ? 0.06 : 0.09,
                  clearProps: 'transform',
                  ...opts(node),
                },
              ),
          });
        });

        el.querySelectorAll<HTMLElement>('[data-reveal="rise"]').forEach((node) => {
          if (!claim(node)) return;
          gsap.fromTo(
            node,
            { autoAlpha: 0, y: 28 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 1.1,
              ease: 'expo.out',
              clearProps: 'opacity,visibility,transform',
              ...opts(node),
            },
          );
        });

        el.querySelectorAll<HTMLElement>('[data-reveal="stagger"]').forEach((node) => {
          if (!claim(node)) return;
          gsap.fromTo(
            node.children,
            { autoAlpha: 0, y: 22 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 1,
              ease: 'expo.out',
              stagger: 0.07,
              clearProps: 'opacity,visibility,transform',
              ...opts(node),
            },
          );
        });

        el.querySelectorAll<HTMLElement>('[data-reveal="rule"]').forEach((node) => {
          if (!claim(node)) return;
          gsap.fromTo(
            node,
            { scaleX: 0, transformOrigin: '0% 50%' },
            {
              scaleX: 1,
              duration: 1.2,
              ease: 'expo.inOut',
              clearProps: 'transform',
              ...opts(node),
            },
          );
        });

        el.querySelectorAll<HTMLElement>('[data-reveal="clip"]').forEach((node) => {
          if (!claim(node)) return;
          const from = (node.dataset.from as ClipFrom | undefined) ?? 'bottom';
          const tl = gsap.timeline(opts(node));
          tl.fromTo(node, { clipPath: clipShapes[from] }, { clipPath: clipShapes.open, duration: 1.4, ease: 'expo.inOut' });
          const inner = node.querySelector('[data-reveal-inner]');
          if (inner) tl.fromTo(inner, { scale: 1.18 }, { scale: 1, duration: 1.8, ease: 'expo.out' }, 0);
        });

        el.querySelectorAll<HTMLElement>('[data-parallax]').forEach((node) => {
          const d = Number(node.dataset.parallax) || 6;
          gsap.fromTo(
            node,
            { yPercent: -d },
            { yPercent: d, ease: 'none', scrollTrigger: { trigger: node.parentElement ?? node, start: 'top bottom', end: 'bottom top', scrub: true } },
          );
        });

        // Initialize deferred tween triggers forward before page-level ScrollTrigger.create() runs
        ScrollTrigger.refresh();

        return () => {
          claimed.forEach((n) => activeReveals.delete(n));
        };
      });
    },
    { scope: root },
  );
}
