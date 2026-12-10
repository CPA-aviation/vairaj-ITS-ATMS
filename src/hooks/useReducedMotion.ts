import { media } from '@/design-system/tokens';
import { useMediaQuery } from './useMediaQuery';

/** True when the user has asked the OS to reduce motion. */
export function useReducedMotion(): boolean {
  return useMediaQuery(media.reducedMotion);
}
