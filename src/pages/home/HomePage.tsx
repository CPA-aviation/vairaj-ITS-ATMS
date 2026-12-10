import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { Hero } from '@/components/sections/hero/Hero';
import { Intro } from '@/components/sections/intro/Intro';
import { Capabilities } from '@/components/sections/capabilities/Capabilities';
import { Verticals } from '@/components/sections/verticals/Verticals';
import { Contact } from '@/components/sections/contact/Contact';
import { usePage } from '@/lib/meta/usePage';
import { detectQualityTier } from '@/lib/three/quality';

const loadPip = () =>
  import('@/components/three/pip/PipCompanion').catch(
    () =>
      new Promise<typeof import('@/components/three/pip/PipCompanion')>((resolve, reject) => {
        setTimeout(() => import('@/components/three/pip/PipCompanion').then(resolve, reject), 250);
      }),
  );

const PipCompanion = lazy(loadPip);

class PipErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

/**
 * Home. Sections are appended phase by phase; the hero's exit transition is
 * active because a section now follows it.
 *   Phase 02 — Hero
 *   Phase 03 — Company Introduction
 *   Phase 04 — Services & Technology Capabilities
 *   Phase 06 — Business Verticals · Contact (footer lives in SiteLayout)
 */
export default function HomePage() {
  usePage();
  const [showPip, setShowPip] = useState(false);

  useEffect(() => {
    if (detectQualityTier() === 'none') return;
    let mounted = false;
    const mount = () => {
      if (mounted) return;
      mounted = true;
      setShowPip(true);
    };

    // Defer Three.js + WebGL warm-up until either scrolling near [data-sheet] or quiet idle after Hero entrance
    const sheet = document.querySelector('[data-sheet]');
    const io = sheet
      ? new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting) {
              mount();
              io?.disconnect();
            }
          },
          { rootMargin: '700px 0px' },
        )
      : null;
    if (io && sheet) io.observe(sheet);

    const idleWin = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idleId: number | undefined;
    let timerId: number | undefined;
    const scheduleIdle = () => {
      if (idleWin.requestIdleCallback) idleId = idleWin.requestIdleCallback(mount, { timeout: 2400 });
      else timerId = window.setTimeout(mount, 2200);
    };
    const delayId = window.setTimeout(scheduleIdle, 1800);

    return () => {
      io?.disconnect();
      window.clearTimeout(delayId);
      if (idleId !== undefined) idleWin.cancelIdleCallback?.(idleId);
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, []);

  return (
    <>
      <Hero />
      <Intro />
      <Capabilities />
      <Verticals />
      <Contact />
      {showPip && (
        <PipErrorBoundary>
          <Suspense fallback={null}>
            <PipCompanion />
          </Suspense>
        </PipErrorBoundary>
      )}
    </>
  );
}
