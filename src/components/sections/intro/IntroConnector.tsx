import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/motion/gsap';
import { drawStrokes, maskRise } from '@/lib/motion/reveals';
import { media } from '@/design-system/tokens';
import s from './Intro.module.css';

/**
 * Connector into the next section: a hairline routed like a circuit trace,
 * drawn by scroll, carrying an Ignition packet. Drawn in real pixel
 * coordinates (re-measured on resize) so stroke drawing stays exact.
 */
export function IntroConnector({ nextIndex, nextTitle }: { nextIndex: string; nextTitle: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = root.current!;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setBox((prev) => (Math.abs(prev.w - width) > 1 || Math.abs(prev.h - height) > 1 ? { w: width, h: height } : prev));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { w, h } = box;
  const wide = w >= 600;
  // Wide: from the right column down, across, then down to the next label.
  // Narrow: a single vertical trace on the left.
  const d = !w
    ? ''
    : wide
      ? `M${w * 0.88} 0 V${h * 0.46} H${w * 0.05} V${h}`
      : `M${w * 0.04} 0 V${h}`;

  useGSAP(
    () => {
      if (!d) return;
      const el = root.current!;
      const path = el.querySelector<SVGPathElement>('[data-connector-path]')!;
      const packet = el.querySelector<HTMLElement>('[data-packet]')!;
      const mm = gsap.matchMedia();
      mm.add(media.motionOK, () => {
        const total = path.getTotalLength();
        const range = { trigger: el, start: 'top 85%', end: 'bottom bottom' };
        drawStrokes(path, { ...range, scrub: true });
        const state = { p: 0 };
        gsap.to(state, {
          p: 1,
          ease: 'none',
          scrollTrigger: { ...range, scrub: true },
          onUpdate: () => {
            const pt = path.getPointAtLength(state.p * total);
            gsap.set(packet, { x: pt.x, y: pt.y, autoAlpha: state.p > 0.01 && state.p < 0.995 ? 1 : 0 });
          },
        });
        const label = el.querySelector('[data-next]')!;
        maskRise(label.querySelectorAll('[data-next-line]'), { trigger: label, start: 'top 95%', stagger: 0.08 });
      });
      ScrollTrigger.refresh();
    },
    { scope: root, dependencies: [d], revertOnUpdate: true },
  );

  return (
    <div ref={root} className={s.connector} aria-hidden="true">
      {d && (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className={s.connectorSvg}>
          <path d={d} pathLength={1} className={s.connectorPath} data-connector-path />
        </svg>
      )}
      <span className={s.packet} data-packet />
      <div className={s.next} data-next style={{ left: wide ? 'calc(5% + 1rem)' : 'calc(4% + 1rem)' }}>
        <span className={s.maskBlock}>
          <span className={`t-index ${s.nextIndex}`} data-next-line>
            {nextIndex}
          </span>
        </span>
        <span className={s.maskBlock}>
          <span className={s.nextTitle} data-next-line>
            {nextTitle}
          </span>
        </span>
      </div>
    </div>
  );
}
