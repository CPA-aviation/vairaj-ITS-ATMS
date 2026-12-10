import { useMemo, useRef, useState } from 'react';
import { Container } from '@/components/layout/Container';
import { Button } from '@/components/ui/Button';
import { capabilities } from '@/config/capabilities';
import { gsap, useGSAP } from '@/lib/motion/gsap';
import { drawStrokes, maskRise } from '@/lib/motion/reveals';
import { media } from '@/design-system/tokens';
import { useScrollToCapability } from './parts';
import s from './Categories.module.css';

const VW = 1200;
const VH = 340;
const NODES = capabilities.map((c, i) => ({
  c,
  x: 75 + i * 150,
  y: VH / 2 + Math.sin(i * 0.95 + 0.4) * 92,
}));
// Neighbours + cross-discipline links (software↔AI↔enterprise, cloud↔security↔hardware, consulting↔talent…)
const EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7],
  [0, 4], [1, 4], [2, 5], [3, 5], [1, 7], [6, 4], [0, 6],
];

/**
 * Closing transition: the eight disciplines drawn as one connected system.
 * Each node is a real button that returns to its category.
 */
export function Closing() {
  const ref = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const go = useScrollToCapability();
  const chain = useMemo(() => `M${NODES.map((n) => `${n.x} ${n.y}`).join(' L')}`, []);

  useGSAP(
    () => {
      const el = ref.current!;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();
      mm.add(media.motionOK, () => {
        maskRise(q('[data-close-line]'), { trigger: el, start: 'top 70%', stagger: 0.14, dur: 1.4 });
        const diagram = q('[data-close-diagram]')[0];
        drawStrokes(q('[data-edge]'), { trigger: diagram, start: 'top 85%', end: 'center 55%', scrub: true, stagger: 0.04 });
        gsap.fromTo(
          q('[data-node]'),
          { scale: 0, autoAlpha: 0 },
          { scale: 1, autoAlpha: 1, duration: 0.7, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: diagram, start: 'top 70%', once: true } },
        );
        // An Ignition pulse travels the chain 01 → 08 while the diagram is in view
        const pulse = gsap.fromTo(
          q('[data-pulse]'),
          { strokeDashoffset: 0.06 },
          { strokeDashoffset: -1, duration: 4.2, ease: 'none', repeat: -1, repeatDelay: 0.8, paused: true },
        );
        gsap.timeline({
          scrollTrigger: { trigger: diagram, start: 'top bottom', end: 'bottom top', onToggle: (self) => (self.isActive ? pulse.play() : pulse.pause()) },
        });
        drawStrokes(q('[data-handoff]'), { trigger: q('[data-handoff-wrap]')[0], start: 'top 90%', end: 'bottom bottom', scrub: true });
      });
    },
    { scope: ref },
  );

  const linked = (i: number) => (hover === null ? false : EDGES.some(([a, b]) => (a === hover && b === i) || (b === hover && a === i)));

  return (
    <div ref={ref} className={s.closing} data-surface="graphite">
      <Container>
        <h3 className={s.closeTitle}>
          <span className={s.closeMask}>
            <span className={s.closeLine} data-close-line>
              Built Across Disciplines.
            </span>
          </span>
          <span className={s.closeMask}>
            <span className={s.closeLine} data-close-line>
              Connected By <span className={s.closeAccent}>Technology.</span>
            </span>
          </span>
        </h3>

        <div className={`${s.closeDiagram} ${hover !== null ? s.closeHasHover : ''}`} data-close-diagram>
          <svg viewBox={`0 0 ${VW} ${VH}`} className={s.closeSvg} aria-hidden="true" preserveAspectRatio="xMidYMid meet">
            {EDGES.map(([a, b], k) => {
              const A = NODES[a];
              const B = NODES[b];
              const on = hover !== null && (a === hover || b === hover);
              return (
                <path
                  key={k}
                  d={`M${A.x} ${A.y} L${B.x} ${B.y}`}
                  pathLength={1}
                  className={`${s.closeEdge} ${b - a > 1 ? s.closeEdgeCross : ''} ${on ? s.closeEdgeOn : ''}`}
                  data-edge
                />
              );
            })}
            <path d={chain} pathLength={1} className={s.closePulse} data-pulse />
          </svg>
          <ol role="list" className={s.closeNodes} aria-label="Capabilities — jump to a discipline">
            {NODES.map((n, i) => (
              <li
                key={n.c.id}
                className={`${s.closeNode} ${i % 2 ? s.closeNodeBelow : ''} ${hover === i || linked(i) ? s.closeNodeOn : ''}`}
                style={{ left: `${(n.x / VW) * 100}%`, top: `${(n.y / VH) * 100}%` }}
              >
                <button
                  type="button"
                  className={s.closeNodeBtn}
                  onPointerEnter={() => setHover(i)}
                  onPointerLeave={() => setHover(null)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  onClick={() => go(n.c)}
                  aria-label={`${n.c.index} ${n.c.title} — go to section`}
                  data-node
                >
                  <span className={s.closeSquare} aria-hidden="true" />
                  <span className={s.closeNodeText} aria-hidden="true">
                    <span className={s.closeNodeIndex}>{n.c.index}</span> {n.c.short}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        <div className={s.closeFoot}>
          <p className={s.closeNote}>
            Complex challenges rarely sit within a single discipline. Tell us what you need to build, transform or operate.
          </p>
          <Button to="/contact" variant="primary" size="large" magnetic>
            Start a Conversation
          </Button>
        </div>
      </Container>

      <div className={s.handoff} data-handoff-wrap aria-hidden="true">
        <svg className={s.handoffSvg} viewBox="0 0 2 100" preserveAspectRatio="none">
          <path d="M1 0 V100" pathLength={1} className={s.handoffPath} data-handoff />
        </svg>
      </div>
    </div>
  );
}
