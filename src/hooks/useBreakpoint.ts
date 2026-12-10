import { media, type BreakpointName } from '@/design-system/tokens';
import { useMediaQuery } from './useMediaQuery';

/**
 * Current named breakpoint. Prefer CSS for layout; use this only when the
 * component tree itself must differ (e.g. mobile accordion vs desktop pinned
 * sequence, or skipping the 3D canvas on mobile).
 */
export function useBreakpoint(): BreakpointName {
  const isTablet = useMediaQuery(media.tablet);
  const isLaptop = useMediaQuery(media.laptop);
  const isDesktop = useMediaQuery(media.desktop);
  const isWide = useMediaQuery(media.wide);

  if (isWide) return 'wide';
  if (isDesktop) return 'desktop';
  if (isLaptop) return 'laptop';
  if (isTablet) return 'tablet';
  return 'mobile';
}
