import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import { site } from './src/config/site.ts';
import { jsonLdFor, noindexPaths, notFoundSeo, ogImage, seoPages } from './src/config/seo.ts';

/**
 * Build-time SEO and production output (Phases 08–09).
 *
 * Environment (see .env.example; values are never printed):
 *   VITE_SITE_URL                   public https origin, e.g. https://www.example.com
 *   VITE_ALLOW_INDEXING             "true" only when the site should be indexed
 *   VITE_GOOGLE_SITE_VERIFICATION   optional Search Console HTML-tag token
 *   VITE_ENQUIRY_ENDPOINT           contact form endpoint (checked for https only)
 *
 * Output:
 *   index.html + one <route>.html per public page, each with its own <title>,
 *   description, robots, canonical, Open Graph / Twitter tags and JSON-LD in
 *   the static <head> (crawlers and link previews that don't run JavaScript
 *   see correct, unique metadata). 404.html (noindex) for unknown paths.
 *   robots.txt always; sitemap.xml when VITE_SITE_URL is set (on Vercel it
 *   falls back to the project's production domain, see withVercelFallback).
 *   Font preloads for the two above-the-fold Latin font files.
 */

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsonForHtml = (o: object) => JSON.stringify(o).replace(/</g, '\\u003c');

function siteMeta(env: Record<string, string>): Plugin {
  const rawUrl = (env.VITE_SITE_URL ?? '').trim();
  const siteUrl = rawUrl.replace(/\/+$/, '');
  const wantsIndexing = env.VITE_ALLOW_INDEXING === 'true';
  const verification = (env.VITE_GOOGLE_SITE_VERIFICATION ?? '').trim();
  const FONT_PRELOADS = [/archivo-latin-wdth-normal-.*\.woff2$/, /instrument-sans-latin-wdth-normal-.*\.woff2$/];

  // --- Validation (fail fast rather than ship wrong SEO signals) ---------------
  if (siteUrl) {
    let u: URL | null = null;
    try {
      u = new URL(siteUrl);
    } catch {
      u = null;
    }
    if (!u || u.protocol !== 'https:' || (u.pathname !== '/' && u.pathname !== '') || u.search || u.hash) {
      throw new Error('VITE_SITE_URL must be an https origin with no path, query or hash (e.g. https://www.example.com).');
    }
  }
  if (wantsIndexing && !siteUrl) {
    throw new Error('VITE_ALLOW_INDEXING=true requires VITE_SITE_URL (canonical URLs and the sitemap need the public origin).');
  }
  const indexable = wantsIndexing && Boolean(siteUrl);

  const headFor = (opts: { title: string; description: string; path: string | null; indexable: boolean }) => {
    const canonical = opts.path && siteUrl ? `${siteUrl}${opts.path === '/' ? '/' : opts.path}` : null;
    const lines = [
      `<meta name="robots" content="${opts.indexable ? 'index, follow' : 'noindex, nofollow'}" />`,
      canonical ? `<link rel="canonical" href="${esc(canonical)}" />` : '',
      `<meta property="og:type" content="website" />`,
      `<meta property="og:locale" content="en_GB" />`,
      `<meta property="og:site_name" content="${esc(site.name)}" />`,
      `<meta property="og:title" content="${esc(opts.title)}" />`,
      `<meta property="og:description" content="${esc(opts.description)}" />`,
      canonical ? `<meta property="og:url" content="${esc(canonical)}" />` : '',
      siteUrl ? `<meta property="og:image" content="${esc(siteUrl + ogImage.path)}" />` : '',
      siteUrl ? `<meta property="og:image:width" content="${ogImage.width}" />` : '',
      siteUrl ? `<meta property="og:image:height" content="${ogImage.height}" />` : '',
      siteUrl ? `<meta property="og:image:alt" content="${esc(ogImage.alt)}" />` : '',
      `<meta name="twitter:card" content="${siteUrl ? 'summary_large_image' : 'summary'}" />`,
      `<meta name="twitter:title" content="${esc(opts.title)}" />`,
      `<meta name="twitter:description" content="${esc(opts.description)}" />`,
      siteUrl ? `<meta name="twitter:image" content="${esc(siteUrl + ogImage.path)}" />` : '',
      siteUrl ? `<meta name="twitter:image:alt" content="${esc(ogImage.alt)}" />` : '',
      verification ? `<meta name="google-site-verification" content="${esc(verification)}" />` : '',
      ...(opts.path ? jsonLdFor(opts.path, siteUrl) : []).map((d) => `<script type="application/ld+json" data-seo-jsonld>${jsonForHtml(d)}</script>`),
    ].filter(Boolean);
    return lines.join('\n    ');
  };

  const render = (base: string, opts: { title: string; description: string; path: string | null; indexable: boolean }) =>
    base
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(opts.title)}</title>`)
      .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(opts.description)}" />`)
      .replace(/\s*<meta name="robots" content="[^"]*" \/>/, '')
      .replace('</head>', `  ${headFor(opts)}\n  </head>`);

  return {
    name: 'site-meta',
    enforce: 'post',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        const links = Object.keys(ctx.bundle)
          .filter((f) => FONT_PRELOADS.some((re) => re.test(f)))
          .map((f) => `<link rel="preload" href="/${f}" as="font" type="font/woff2" crossorigin />`)
          .join('\n    ');
        return links ? html.replace('</title>', `</title>\n    ${links}`) : html;
      },
    },
    generateBundle(_opts, bundle) {
      const entry = bundle['index.html'];
      if (!entry || entry.type !== 'asset') return;
      const base = String(entry.source);

      for (const page of seoPages) {
        const html = render(base, { title: page.title, description: page.description, path: page.path, indexable });
        if (page.path === '/') {
          entry.source = html.replace(
            '</title>',
            '</title>\n    <link rel="preload" as="image" href="https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/130837c4-0244-4f37-9c61-8d801d93fd29.jpg" fetchpriority="high" />',
          );
        } else {
          this.emitFile({ type: 'asset', fileName: `${page.path.slice(1)}.html`, source: html });
        }
      }
      this.emitFile({
        type: 'asset',
        fileName: '404.html',
        source: render(base, { title: notFoundSeo.title, description: notFoundSeo.description, path: null, indexable: false }),
      });

      const disallow = noindexPaths.map((p) => `Disallow: ${p}`).join('\n');
      const robots = indexable
        ? `User-agent: *\nAllow: /\n${disallow}\n\nSitemap: ${siteUrl}/sitemap.xml\n`
        : `# Pre-launch: indexing disabled (set VITE_SITE_URL and VITE_ALLOW_INDEXING=true)\nUser-agent: *\nDisallow: /\n`;
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots });

      if (siteUrl) {
        const urls = seoPages.map((p) => `  <url><loc>${esc(`${siteUrl}${p.path === '/' ? '/' : p.path}`)}</loc></url>`).join('\n');
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
        });
      }

      const endpoint = (env.VITE_ENQUIRY_ENDPOINT ?? '').trim();
      if (endpoint && !endpoint.startsWith('https://')) {
        this.warn('VITE_ENQUIRY_ENDPOINT is set but is not an https URL. Browsers will block it on an https site.');
      }
      if (!siteUrl) this.warn('VITE_SITE_URL is not set: no canonical URLs, social image, JSON-LD or sitemap were generated.');
    },
  };
}

/**
 * On Vercel, fall back to the project's production domain when VITE_SITE_URL
 * is not set, so canonicals and sitemap.xml are still generated. Indexing
 * stays off until VITE_ALLOW_INDEXING=true. VERCEL_PROJECT_PRODUCTION_URL is a
 * Vercel system variable (host name only, no protocol).
 */
function withVercelFallback(env: Record<string, string>): Record<string, string> {
  if ((env.VITE_SITE_URL ?? '').trim()) return env;
  const host = (process.env.VERCEL_PROJECT_PRODUCTION_URL ?? '').trim().replace(/^https?:\/\//, '').replace(/\/+$/, '');
  return host ? { ...env, VITE_SITE_URL: `https://${host}` } : env;
}

export default defineConfig(({ mode }) => {
  const env = withVercelFallback(loadEnv(mode, process.cwd(), 'VITE_'));
  return {
    // The runtime (usePage) reads the same resolved origin as the static HTML
    define: { 'import.meta.env.VITE_SITE_URL': JSON.stringify(env.VITE_SITE_URL ?? '') },
    plugins: [react(), siteMeta(env)],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    css: {
      modules: {
        localsConvention: 'camelCaseOnly',
      },
    },
    build: {
      target: 'es2022',
      cssCodeSplit: true,
      // The only chunk above Vite's 500 kB default is three.js + R3F (~240 kB
      // gzip), which is lazy-loaded for WebGL-capable devices only.
      chunkSizeWarningLimit: 1000,
      rollupOptions: {
        output: {
          // The 3D stack (three + R3F) is split automatically by the lazy
          // imports of HeroCanvas / InnovationField. A manual 'three' group must
          // NOT be used: it pulls shared React internals in and forces an eager preload.
          manualChunks(id: string) {
            if (id.includes('node_modules/gsap') || id.includes('node_modules/lenis')) return 'motion';
            return undefined;
          },
        },
      },
    },
  };
});
