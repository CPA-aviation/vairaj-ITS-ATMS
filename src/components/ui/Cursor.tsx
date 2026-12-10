import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from '@/lib/motion/gsap';
import { media } from '@/design-system/tokens';
import styles from './Cursor.module.css';

type CursorState = 'default' | 'link' | 'magnetic' | 'label' | 'text' | 'hidden';

const INTERACTIVE = 'a, button, [role="button"], summary, label[for], select';
/** Text entry keeps the native I-beam; the custom cursor steps aside. */
const TEXT_ENTRY = 'input:not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]), textarea, [contenteditable="true"]';

/**
 * Custom cursor — a small Ignition dot that tracks the pointer exactly and a
 * hairline ring that trails it. Contextual states:
 *   link      ring grows, dot shrinks
 *   magnetic  ring is drawn toward the element's centre ([data-magnetic])
 *   label     ring becomes a disc with a mono label ([data-cursor-label])
 * Only mounted for fine pointers without reduced motion; the native cursor
 * comes back automatically otherwise.
 */
export function Cursor() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const query = window.matchMedia(`${media.finePointer} and ${media.motionOK}`);
    const sync = () => setEnabled(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  return enabled ? createPortal(<CursorLayer />, document.body) : null;
}

function CursorLayer() {
  const rootRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current!;
    const dot = dotRef.current!;
    const ring = ringRef.current!;
    const label = labelRef.current!;
    const html = document.documentElement;
    html.classList.add('has-custom-cursor');

    const dotX = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3.out' });
    const dotY = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3.out' });
    const ringX = gsap.quickTo(ring, 'x', { duration: 0.55, ease: 'expo.out' });
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.55, ease: 'expo.out' });

    let state: CursorState = 'hidden';
    let surface = '';
    let visible = false;

    const setState = (next: CursorState) => {
      if (next === state) return;
      state = next;
      root.dataset.state = next;
    };

    let lastX = -1;
    let lastY = -1;

    /** Resolve the cursor state for whatever is under (x, y). */
    const update = (x: number, y: number, target: Element | null) => {
      const labelled = target?.closest<HTMLElement>('[data-cursor-label]');
      const magnetic = target?.closest<HTMLElement>('[data-magnetic]');
      const interactiveEl = target?.closest<HTMLElement>(INTERACTIVE);
      // Disabled controls get no "clickable" feedback
      const interactive = interactiveEl && !interactiveEl.matches(':disabled, [aria-disabled="true"]') ? interactiveEl : null;
      const textEntry = target?.closest(TEXT_ENTRY);

      // Adapt colours to the surface underneath (graphite / bone)
      const nextSurface = target?.closest<HTMLElement>('[data-surface]')?.dataset.surface ?? 'graphite';
      if (nextSurface !== surface) {
        surface = nextSurface;
        root.dataset.cursorSurface = nextSurface;
      }

      dotX(x);
      dotY(y);

      if (textEntry) {
        setState('text');
        ringX(x);
        ringY(y);
      } else if (labelled) {
        const text = labelled.dataset.cursorLabel ?? '';
        if (label.textContent !== text) label.textContent = text;
        setState('label');
        ringX(x);
        ringY(y);
      } else if (magnetic && interactive !== null) {
        const r = magnetic.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        setState('magnetic');
        ringX(cx + (x - cx) * 0.35);
        ringY(cy + (y - cy) * 0.35);
      } else {
        setState(interactive ? 'link' : 'default');
        ringX(x);
        ringY(y);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      lastX = e.clientX;
      lastY = e.clientY;
      if (!visible) {
        visible = true;
        gsap.set([dot, ring], { x: lastX, y: lastY });
        root.dataset.visible = 'true';
      }
      update(lastX, lastY, e.target instanceof Element ? e.target : null);
    };

    // Content moves under a still pointer while scrolling: re-check what is
    // underneath once per frame so labels and states never go stale.
    let scrollQueued = false;
    const onScroll = () => {
      if (!visible || scrollQueued || lastX < 0) return;
      scrollQueued = true;
      requestAnimationFrame(() => {
        scrollQueued = false;
        update(lastX, lastY, document.elementFromPoint(lastX, lastY));
      });
    };

    const onLeave = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        visible = false;
        root.dataset.visible = 'false';
      }
    };
    const onDown = () => (root.dataset.pressed = 'true');
    const onUp = () => (root.dataset.pressed = 'false');

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mouseout', onLeave);
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mouseout', onLeave);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      gsap.killTweensOf([dot, ring]);
      html.classList.remove('has-custom-cursor');
    };
  }, []);

  return (
    <div ref={rootRef} className={styles.cursor} data-state="hidden" data-visible="false" aria-hidden="true">
      <div ref={ringRef} className={styles.ringAnchor}>
        <div className={styles.ring}>
          <span ref={labelRef} className={styles.label} />
        </div>
      </div>
      <div ref={dotRef} className={styles.dotAnchor}>
        <div className={styles.dot} />
      </div>
    </div>
  );
}
