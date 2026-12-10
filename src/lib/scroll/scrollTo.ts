import type Lenis from 'lenis';

/**
 * In-page navigation shared by the footer, contact redirects and hash links.
 * Sections whose targets are not at their DOM position (e.g. panels inside a
 * horizontally pinned track) register a resolver that returns the window
 * scroll position that brings the target into view.
 */
type Resolver = (id: string) => number | null;
const resolvers = new Set<Resolver>();

export function registerScrollResolver(resolver: Resolver) {
  resolvers.add(resolver);
  return () => {
    resolvers.delete(resolver);
  };
}

function headerOffset() {
  return document.querySelector('header')?.getBoundingClientRect().height ?? 72;
}

/** An invalid percent escape is not a navigable section. */
export function idFromHash(hash: string): string | null {
  if (!hash.startsWith('#')) return null;
  try {
    return decodeURIComponent(hash.slice(1)) || null;
  } catch {
    return null;
  }
}

/** Window scroll position for an element id, or null if it does not exist. */
export function resolveTargetY(id: string): number | null {
  for (const resolve of resolvers) {
    const y = resolve(id);
    if (y !== null) return y;
  }
  const el = document.getElementById(id);
  if (!el) return null;
  // Only targets inside the homepage category list sit below a second
  // sticky bar. Measure on every jump, including deep links after rotation.
  const index = el.closest('[data-categories]')?.querySelector('[data-capability-index]');
  return el.getBoundingClientRect().top + window.scrollY - headerOffset() - (index?.getBoundingClientRect().height ?? 0);
}

/** Scroll to an element id. Returns false if the target is not on this page. */
export function scrollToId(
  id: string,
  {
    lenis,
    immediate = false,
    focus = true,
    updateHash = true,
  }: { lenis?: Lenis | null; immediate?: boolean; focus?: boolean; updateHash?: boolean } = {},
) {
  const y = resolveTargetY(id);
  if (y === null) return false;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Lenis clamps to the page height it last measured; re-measure first (the page
  // may have grown since — e.g. right after a redirect from a short route).
  lenis?.resize();
  if (lenis) lenis.scrollTo(Math.max(0, y), { immediate: immediate || reduce, duration: 1.4 });
  else window.scrollTo({ top: Math.max(0, y), behavior: immediate || reduce ? 'instant' : 'smooth' });
  if (updateHash && idFromHash(window.location.hash) !== id) {
    history.replaceState(history.state, '', `${window.location.pathname}${window.location.search}#${encodeURIComponent(id)}`);
  }
  // Move focus for keyboard and screen-reader users without a second jump
  const el = focus ? document.getElementById(id) : null;
  if (el) {
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  }
  return true;
}
