import { lazy, Suspense, useLayoutEffect } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { SiteLayout } from '@/components/layout/SiteLayout';
import HomePage from '@/pages/home/HomePage';
import { routeLoaders } from './prefetch';
import { seoFor } from '@/config/seo';
import { site } from '@/config/site';

// Internal design-system specimen (Phase 01 review surface — not a public page).
const SystemPage = lazy(() => import('@/pages/system/SystemPage'));
const NotFoundPage = lazy(() => import('@/pages/not-found/NotFoundPage'));

/** Inner pages load as their own chunks. React Router waits for the chunk
 *  before committing the navigation, so the current page stays on screen
 *  (no blank flash) and the transition curtain plays over the new one. */
const page = (path: string) => () =>
  routeLoaders[path]().then((m) => ({ Component: m.default }));

function RouteErrorFallback() {
  return (
    <main
      style={{
        minHeight: '100svh',
        display: 'grid',
        placeItems: 'center',
        background: '#17181B',
        color: '#ECE8E1',
        padding: '24px',
        textAlign: 'center',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <div>
        <p style={{ margin: '0 0 16px', opacity: 0.85 }}>This view failed to load.</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          style={{
            padding: '10px 18px',
            borderRadius: '4px',
            border: '1px solid rgba(236, 232, 225, 0.25)',
            background: 'transparent',
            color: '#ECE8E1',
            cursor: 'pointer',
          }}
        >
          Reload page
        </button>
      </div>
    </main>
  );
}

/**
 * Shown while a lazy page's chunk loads on a direct first visit. If the host
 * served a fallback document (e.g. its 404 page) for a real page, the title
 * would read "Page not found" until the chunk arrives: show the page's own
 * title, or a neutral one, instead. The page sets its full metadata on mount.
 */
function RouteLoading() {
  useLayoutEffect(() => {
    const page = seoFor(window.location.pathname.replace(/\/+$/, '') || '/');
    if (page) document.title = page.title;
    else if (!document.title) document.title = site.name;
  }, []);
  return <div style={{ minHeight: '100svh', background: '#17181B' }} aria-busy="true" />;
}

/**
 * Route table. Home is bundled eagerly so the hero headline paints without an
 * extra request; the 3D canvas inside it is lazy.
 */
export const router = createBrowserRouter([
  {
    element: <SiteLayout />,
    errorElement: <RouteErrorFallback />,
    // Shown only on a direct first load of a lazy page, for a moment
    hydrateFallbackElement: <RouteLoading />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'about', lazy: page('/about') },
      { path: 'capabilities', lazy: page('/capabilities') },
      { path: 'solutions', lazy: page('/solutions') },
      { path: 'industries', lazy: page('/industries') },
      { path: 'innovation', lazy: page('/innovation') },
      { path: 'contact', lazy: page('/contact') },
      {
        path: 'system',
        element: (
          <Suspense fallback={null}>
            <SystemPage />
          </Suspense>
        ),
      },
      {
        path: '*',
        element: (
          <Suspense fallback={null}>
            <NotFoundPage />
          </Suspense>
        ),
      },
    ],
  },
]);
