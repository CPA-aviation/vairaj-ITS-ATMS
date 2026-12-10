import { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/motion/gsap';
import { canUseRichPointer } from '@/lib/motion/capabilities';
import { clipReveal, maskRise, scrubDrift, type ClipFrom } from '@/lib/motion/reveals';
import { media } from '@/design-system/tokens';
import s from './Figure.module.css';

export type FigureProps = {
  /** Base path without size/extension, e.g. "/images/intro/aisle". */
  src: string;
  /** Widths available as `${src}-${w}.avif|webp`. */
  widths: number[];
  /** Intrinsic size of the largest image (sets the aspect ratio — no CLS). */
  width: number;
  height: number;
  alt: string;
  sizes: string;
  index?: string;
  title: string;
  caption: string;
  /** Edge the clip-path reveal opens from. */
  reveal?: ClipFrom;
  /** Vertical parallax distance (yPercent of the drift layer, max 8). */
  drift?: number;
  /** Starting rotation in degrees, settled to 0 by scroll. */
  rotateFrom?: number;
  cursorLabel?: string;
  className?: string;
  /** Delay the reveal (s) — for staggered compositions. */
  delay?: number;
};

/**
 * Editorial figure: art-directed responsive image with a clip-path reveal,
 * scroll drift + scale, optional scroll rotation and pointer-follow hover.
 * Layers: frame (clip, rotation) › drift (parallax, scroll scale) ›
 * zoom (reveal scale) › media (hover offset).
 */
export function Figure({
  src,
  widths,
  width,
  height,
  alt,
  sizes,
  title,
  caption,
  reveal = 'bottom',
  drift = 6,
  rotateFrom = 0,
  cursorLabel,
  className,
  delay = 0,
}: FigureProps) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const frame = el.querySelector('[data-figure-frame]')!;
      const driftLayer = el.querySelector('[data-figure-drift]')!;
      const zoom = el.querySelector('[data-figure-zoom]')!;
      const mediaEl = el.querySelector<HTMLElement>('[data-figure-media]')!;
      const captionLines = el.querySelectorAll('[data-figure-line]');

      const mm = gsap.matchMedia();
      mm.add(media.motionOK, () => {
        clipReveal(frame, zoom, { from: reveal, trigger: el, delay });
        scrubDrift(driftLayer, { trigger: el, distance: Math.min(drift, 8) });
        if (rotateFrom) {
          gsap.fromTo(
            frame,
            { rotate: rotateFrom },
            { rotate: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'center 45%', scrub: true } },
          );
        }
        maskRise(captionLines, { trigger: el, start: 'top 70%', stagger: 0.08 });

        // Hover: media leans toward the pointer and settles slightly closer
        if (!canUseRichPointer()) return;
        const toX = gsap.quickTo(mediaEl, 'x', { duration: 0.8, ease: 'expo.out' });
        const toY = gsap.quickTo(mediaEl, 'y', { duration: 0.8, ease: 'expo.out' });
        const toS = gsap.quickTo(mediaEl, 'scale', { duration: 0.9, ease: 'expo.out' });
        const onMove = (e: PointerEvent) => {
          const r = frame.getBoundingClientRect();
          toX(((e.clientX - r.left) / r.width - 0.5) * 18);
          toY(((e.clientY - r.top) / r.height - 0.5) * 18);
        };
        const onEnter = () => toS(1.05);
        const onLeave = () => {
          toX(0);
          toY(0);
          toS(1);
        };
        frame.addEventListener('pointermove', onMove as EventListener);
        frame.addEventListener('pointerenter', onEnter);
        frame.addEventListener('pointerleave', onLeave);
        return () => {
          frame.removeEventListener('pointermove', onMove as EventListener);
          frame.removeEventListener('pointerenter', onEnter);
          frame.removeEventListener('pointerleave', onLeave);
        };
      });
    },
    { scope: root },
  );

  const srcSet = (ext: string) => widths.map((w) => `${src}-${w}.${ext} ${w}w`).join(', ');
  const fallback = widths[Math.min(1, widths.length - 1)];

  return (
    <figure ref={root} className={[s.figure, className].filter(Boolean).join(' ')}>
      <div
        className={s.frame}
        style={{ aspectRatio: `${width} / ${height}` }}
        data-figure-frame
        data-cursor-label={cursorLabel}
        data-surface="graphite" /* dark imagery: cursor + tag use graphite-surface colours */
      >
        <div className={s.drift} data-figure-drift>
          <div className={s.zoom} data-figure-zoom>
            <picture className={s.media} data-figure-media>
              <source type="image/avif" srcSet={srcSet('avif')} sizes={sizes} />
              <source type="image/webp" srcSet={srcSet('webp')} sizes={sizes} />
              <img
                className={s.img}
                src={`${src}-${fallback}.webp`}
                width={width}
                height={height}
                alt={alt}
                loading="lazy"
                decoding="async"
              />
            </picture>
          </div>
        </div>
      </div>
      <figcaption className={s.caption}>
        <span className={s.mask}>
          <span className={`${s.line} t-label`} data-figure-line>
            <span className={s.dot} aria-hidden="true" />
            {title}
          </span>
        </span>
        <span className={s.mask}>
          <span className={`${s.line} t-caption`} data-figure-line>
            {caption}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}
