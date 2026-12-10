import { Fragment, useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { capabilities, capabilityAnchor, capabilityContactHref, type Capability } from '@/config/capabilities';
import { gsap } from '@/lib/motion/gsap';
import { replayTrigger } from '@/lib/motion/reveals';
import { useLenis } from '@/app/providers/SmoothScrollProvider';
import s from './Capabilities.module.css';

/* --------------------------------------------------------------------------
   Active-category store (index bar + closing diagram read it; no re-render
   of the heavy category tree when it changes)
   -------------------------------------------------------------------------- */
let activeIndex = -1;
const listeners = new Set<() => void>();
export const activeStore = {
  set(i: number) {
    if (i === activeIndex) return;
    activeIndex = i;
    listeners.forEach((l) => l());
  },
  get: () => activeIndex,
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

/** Smooth in-page jump to a capability (Lenis when active, native otherwise). */
export function useScrollToCapability() {
  const lenis = useLenis();
  return (c: Capability) => {
    const el = document.getElementById(capabilityAnchor(c));
    if (!el) return;
    const headerHeight = document.querySelector('header')?.getBoundingClientRect().height ?? 0;
    const indexHeight = document.querySelector('[data-capability-index]')?.getBoundingClientRect().height ?? 0;
    const offset = -(headerHeight + indexHeight);
    if (lenis) lenis.scrollTo(el, { offset, duration: 1.4 });
    else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: 'smooth' });
    history.replaceState(null, '', `#${capabilityAnchor(c)}`);
  };
}

/* --------------------------------------------------------------------------
   Number roll — each digit is a strip 0–9 inside a mask. Static markup shows
   the final number (reduced motion / no JS); GSAP rolls it into place.
   -------------------------------------------------------------------------- */
export function NumberRoll({ value, className }: { value: string; className?: string }) {
  return (
    <span className={[s.number, className].filter(Boolean).join(' ')} aria-hidden="true">
      {Array.from(value).map((d, i) => (
        <span key={i} className={s.digitMask}>
          <span className={s.digitStrip} data-digit={d} style={{ transform: `translateY(${-Number(d) * 10}%)` }}>
            {Array.from({ length: 10 }, (_, k) => (
              <span key={k} className={s.digit}>
                {k}
              </span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}

/** Roll every digit strip inside `scope` from (9 − target) to its target. */
export function rollNumbers(scope: Element, trigger: Element, { start = 'top 75%', duration = 1.6 } = {}) {
  const strips = scope.querySelectorAll<HTMLElement>('[data-digit]');
  return gsap.fromTo(
    strips,
    // y: 0 clears the static translate (read by GSAP as px) so only yPercent moves
    { y: 0, yPercent: (_i: number, el: HTMLElement) => -(9 - Number(el.dataset.digit)) * 10 },
    {
      y: 0,
      yPercent: (_i: number, el: HTMLElement) => -Number(el.dataset.digit) * 10,
      duration,
      ease: 'expo.inOut',
      stagger: 0.12,
      scrollTrigger: replayTrigger(trigger, start),
    },
  );
}

/* --------------------------------------------------------------------------
   Masked words — title text split into words for per-category motion
   -------------------------------------------------------------------------- */
export function MaskedWords({ text, attr = 'data-cap-word' }: { text: string; attr?: string }) {
  const words = text.split(' ');
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className={s.wordMask}>
            <span className={s.wordInner} {...{ [attr]: '' }}>
              {w}
            </span>
          </span>
          {i < words.length - 1 && ' '}
        </Fragment>
      ))}
    </>
  );
}

/* --------------------------------------------------------------------------
   Category header: number · label · title · description · contact link
   -------------------------------------------------------------------------- */
export function CapabilityHead({
  c,
  className,
  numberClassName,
  titleClassName,
  children,
  showLink = true,
}: {
  c: Capability;
  className?: string;
  numberClassName?: string;
  titleClassName?: string;
  children?: ReactNode;
  showLink?: boolean;
}) {
  return (
    <header className={[s.head, className].filter(Boolean).join(' ')}>
      <NumberRoll value={c.index} className={numberClassName} />
      <span className={`${s.headLabel} t-label`} data-cap-label>
        <span className={s.headDot} aria-hidden="true" />
        Capability
      </span>
      <h3 id={`${capabilityAnchor(c)}-title`} className={[s.title, titleClassName].filter(Boolean).join(' ')}>
        <MaskedWords text={c.title} />
      </h3>
      <p className={s.desc} data-cap-desc>
        {c.description}
      </p>
      {children}
      {showLink && (
        <div className={s.headLink} data-cap-link>
          <Button to={capabilityContactHref(c)} variant="link">
            Discuss {c.short}
          </Button>
        </div>
      )}
    </header>
  );
}

/* --------------------------------------------------------------------------
   Service list (variants are styled per category)
   -------------------------------------------------------------------------- */
export function ServiceList({ c, className, itemClassName }: { c: Capability; className?: string; itemClassName?: string }) {
  return (
    <ul role="list" className={[s.services, className].filter(Boolean).join(' ')} aria-label={`${c.title} services`}>
      {c.services.map((name, i) => (
        <li key={name} className={[s.service, itemClassName].filter(Boolean).join(' ')} data-service>
          <span className={s.serviceRule} data-service-rule aria-hidden="true" />
          <span className={s.serviceMask}>
            <span className={s.serviceInner} data-service-inner>
              <span className={`t-index ${s.serviceIndex}`}>
                {c.index}.{i + 1}
              </span>
              <span className={s.serviceName}>{name}</span>
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/* --------------------------------------------------------------------------
   Sticky capability index — jumps to a category; Ignition indicator glides
   to the active one
   -------------------------------------------------------------------------- */
export function CapabilityIndex() {
  const active = useSyncExternalStore(activeStore.subscribe, activeStore.get, () => -1);
  const listRef = useRef<HTMLOListElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const go = useScrollToCapability();

  useEffect(() => {
    const list = listRef.current;
    const bar = barRef.current;
    if (!list || !bar) return;
    const place = (immediate = false) => {
      const item = active >= 0 ? list.querySelectorAll<HTMLElement>('a')[active] : null;
      if (!item) {
        gsap.to(bar, { scaleX: 0, duration: immediate ? 0 : 0.4, overwrite: 'auto' });
        return;
      }
      const lb = list.getBoundingClientRect();
      const ib = item.getBoundingClientRect();
      gsap.to(bar, {
        x: ib.left - lb.left,
        scaleX: ib.width,
        duration: immediate ? 0 : 0.7,
        ease: 'expo.out',
        overwrite: 'auto',
      });
    };
    place();
    const onResize = () => place(true);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [active]);

  return (
    <nav className={s.index} aria-label="Capabilities" data-surface="graphite" data-capability-index>
      <ol ref={listRef} role="list" className={s.indexList}>
        {capabilities.map((c, i) => (
          <li key={c.id}>
            <a
              href={`#${capabilityAnchor(c)}`}
              className={s.indexLink}
              aria-label={`${c.index} ${c.short}`}
              aria-current={active === i ? 'location' : undefined}
              onClick={(e) => {
                e.preventDefault();
                go(c);
              }}
            >
              <span className={s.indexNum}>{c.index}</span>
              <span className={s.indexName}>{c.short}</span>
            </a>
          </li>
        ))}
      </ol>
      <span ref={barRef} className={s.indexBar} aria-hidden="true" />
    </nav>
  );
}
