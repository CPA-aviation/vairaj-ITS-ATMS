import { Outlet, ScrollRestoration } from 'react-router-dom';
import { SiteHeader } from './SiteHeader/SiteHeader';
import { SiteFooter } from './SiteFooter/SiteFooter';
import { PageTransition } from './PageTransition';
import { ScrollReset } from './ScrollReset';

/**
 * Application shell: skip link, header, page outlet, footer, route
 * transition curtain.
 */
export function SiteLayout() {
  return (
    <>
      <ScrollReset />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader />
      <PageTransition />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <SiteFooter />
      <ScrollRestoration />
    </>
  );
}
