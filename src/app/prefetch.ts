import type { ComponentType } from 'react';

export const routeLoaders: Record<string, () => Promise<{ default: ComponentType }>> = {
  '/about': () => import('@/pages/about/AboutPage'),
  '/capabilities': () => import('@/pages/capabilities/CapabilitiesPage'),
  '/solutions': () => import('@/pages/solutions/SolutionsPage'),
  '/industries': () => import('@/pages/industries/IndustriesPage'),
  '/innovation': () => import('@/pages/innovation/InnovationPage'),
  '/contact': () => import('@/pages/contact/ContactPage'),
};

const prefetched = new Set<string>();

/** Warm a lazy route chunk on hover/focus so navigation commits without delay. */
export function prefetchRoute(to: string) {
  const path = to.split('#')[0];
  const load = routeLoaders[path];
  if (!load || prefetched.has(path)) return;
  prefetched.add(path);
  load().catch(() => prefetched.delete(path));
}
