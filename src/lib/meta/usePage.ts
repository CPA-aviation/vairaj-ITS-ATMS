import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { site } from '@/config/site';
import { jsonLdFor, notFoundSeo, ogImage, seoFor } from '@/config/seo';
import { useHashScroll } from '@/lib/scroll/useHashScroll';

export type PageOptions = {
  /** The page opens on a bone hero: the header keeps its graphite bar from the top. */
  lightHero?: boolean;
  /** Never index (404, internal pages). */
  noindex?: boolean;
  /** Override for pages that are not in config/seo.ts (404, internal). */
  title?: string;
  description?: string;
};

/** Public origin (no trailing slash). Canonical / og:url / JSON-LD need it. */
const SITE_URL = (import.meta.env.VITE_SITE_URL ?? '').replace(/\/+$/, '');
const INDEXABLE = import.meta.env.VITE_ALLOW_INDEXING === 'true' && Boolean(SITE_URL);

function setLink(rel: string, href: string | null) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!href) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('link');
    el.rel = rel;
    document.head.appendChild(el);
  }
  el.href = href;
}

function setMeta(attr: 'name' | 'property', key: string, content: string | null) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (content === null) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

function setJsonLd(data: object[]) {
  document.head.querySelectorAll('script[data-seo-jsonld]').forEach((s) => s.remove());
  data.forEach((d) => {
    const s = document.createElement('script');
    s.type = 'application/ld+json';
    s.dataset.seoJsonld = '';
    s.textContent = JSON.stringify(d);
    document.head.appendChild(s);
  });
}

/**
 * Per-page document metadata, kept identical to the static HTML that the
 * build writes for each route (both read config/seo.ts), plus `#section`
 * deep-link handling. Call once at the top of every page.
 */
export function usePage({ lightHero = false, noindex = false, title, description }: PageOptions = {}) {
  const { pathname } = useLocation();
  useEffect(() => {
    const page = noindex ? undefined : seoFor(pathname);
    const fullTitle = page?.title ?? title ?? notFoundSeo.title;
    const desc = page?.description ?? description ?? notFoundSeo.description;
    const canonical = page && SITE_URL ? `${SITE_URL}${pathname === '/' ? '/' : pathname}` : null;

    document.title = fullTitle;
    setMeta('name', 'description', desc);
    setMeta('name', 'robots', page && INDEXABLE ? 'index, follow' : 'noindex, nofollow');
    setLink('canonical', canonical);
    setMeta('property', 'og:title', fullTitle);
    setMeta('property', 'og:description', desc);
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:locale', 'en_GB');
    setMeta('property', 'og:site_name', site.name);
    setMeta('property', 'og:url', canonical);
    setMeta('property', 'og:image', SITE_URL ? `${SITE_URL}${ogImage.path}` : null);
    setMeta('name', 'twitter:card', SITE_URL ? 'summary_large_image' : 'summary');
    setMeta('name', 'twitter:title', fullTitle);
    setMeta('name', 'twitter:description', desc);
    setMeta('name', 'twitter:image', SITE_URL ? `${SITE_URL}${ogImage.path}` : null);
    setMeta('name', 'twitter:image:alt', SITE_URL ? ogImage.alt : null);
    setMeta('property', 'og:image:alt', SITE_URL ? ogImage.alt : null);
    setJsonLd(page ? jsonLdFor(pathname, SITE_URL) : []);
  }, [pathname, noindex, title, description]);

  useEffect(() => {
    if (!lightHero) return;
    document.documentElement.dataset.lightHero = '';
    return () => {
      delete document.documentElement.dataset.lightHero;
    };
  }, [lightHero]);

  useHashScroll();
}
