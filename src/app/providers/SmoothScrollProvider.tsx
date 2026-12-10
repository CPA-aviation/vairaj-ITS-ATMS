import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '@/lib/motion/gsap';
import { media } from '@/design-system/tokens';

const LenisContext = createContext<Lenis | null>(null);

/** Access the Lenis instance (null on touch devices or with reduced motion). */
export function useLenis(): Lenis | null {
  return useContext(LenisContext);
}

/**
 * Smooth scrolling for desktop pointers only, driven by the GSAP ticker so
 * ScrollTrigger and Lenis share one frame loop. Touch devices and users who
 * prefer reduced motion keep native scrolling.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    const query = window.matchMedia(`${media.finePointer} and ${media.motionOK} and ${media.laptop}`);
    let instance: Lenis | null = null;
    let tick: ((time: number) => void) | null = null;

    const start = () => {
      instance = new Lenis({ lerp: 0.1, wheelMultiplier: 1, autoRaf: false });
      instance.on('scroll', ScrollTrigger.update);
      tick = (time: number) => instance?.raf(time * 1000);
      gsap.ticker.add(tick);
      // Keep GSAP's default lag smoothing: after a long frame (e.g. shader
      // compilation) animations resume smoothly instead of jumping to the end.
      // Lenis reads time from the same ticker, so it stays in sync.
      setLenis(instance);
    };

    const stop = () => {
      if (tick) gsap.ticker.remove(tick);
      instance?.destroy();
      instance = null;
      tick = null;
      setLenis(null);
    };

    const sync = () => {
      if (query.matches && !instance) start();
      if (!query.matches && instance) stop();
    };

    sync();
    query.addEventListener('change', sync);
    return () => {
      query.removeEventListener('change', sync);
      stop();
    };
  }, []);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
