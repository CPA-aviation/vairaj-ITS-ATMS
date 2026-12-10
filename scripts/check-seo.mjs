#!/usr/bin/env node
/**
 * Static SEO check for a production build (no dependencies).
 *   npm run build && npm run check:seo            # checks ./dist
 *   node scripts/check-seo.mjs path/to/dist
 *
 * Verifies, per generated page: one title / description / robots tag,
 * unique titles and descriptions, sensible lengths, Open Graph basics,
 * canonical (absolute https, matches the file's route), valid JSON-LD;
 * 404.html is noindex without a canonical; robots.txt and sitemap.xml agree
 * with the pages. Exits 1 on any error. Prints no environment values other
 * than the public site origin found in the files.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const dist = process.argv[2] ?? 'dist';
const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

if (!existsSync(join(dist, 'index.html'))) {
  console.error(`No ${dist}/index.html — run the production build first.`);
  process.exit(1);
}

const decode = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const all = (html, re) => [...html.matchAll(re)].map((m) => decode(m[1]));
const routeOf = (file) => (file === 'index.html' ? '/' : `/${file.replace(/\.html$/, '')}`);

const files = readdirSync(dist).filter((f) => f.endsWith('.html') && f !== '404.html');
const seenTitles = new Map();
const seenDescs = new Map();
const canonicals = new Map();
let indexableCount = 0;

for (const file of files) {
  const html = readFileSync(join(dist, file), 'utf8');
  const route = routeOf(file);
  const titles = all(html, /<title>([\s\S]*?)<\/title>/g);
  const descs = all(html, /<meta name="description" content="([^"]*)"/g);
  const robots = all(html, /<meta name="robots" content="([^"]*)"/g);
  const canon = all(html, /<link rel="canonical" href="([^"]*)"/g);
  const ogTitle = all(html, /<meta property="og:title" content="([^"]*)"/g);
  const ogDesc = all(html, /<meta property="og:description" content="([^"]*)"/g);
  const ld = all(html, /<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g);

  if (titles.length !== 1) err(`${file}: expected 1 <title>, found ${titles.length}`);
  if (descs.length !== 1) err(`${file}: expected 1 meta description, found ${descs.length}`);
  if (robots.length !== 1) err(`${file}: expected 1 robots meta, found ${robots.length}`);
  if (!ogTitle.length || !ogDesc.length) err(`${file}: missing og:title / og:description`);
  const t = titles[0] ?? '';
  const d = descs[0] ?? '';
  if (t.length > 70) warn(`${file}: title is ${t.length} chars (may be truncated)`);
  if (d.length < 70 || d.length > 170) warn(`${file}: description is ${d.length} chars`);
  if (seenTitles.has(t)) err(`${file}: duplicate title with ${seenTitles.get(t)}`);
  if (seenDescs.has(d)) err(`${file}: duplicate description with ${seenDescs.get(d)}`);
  seenTitles.set(t, file);
  seenDescs.set(d, file);

  const indexable = robots[0] === 'index, follow';
  if (indexable) indexableCount++;
  if (canon.length > 1) err(`${file}: ${canon.length} canonical links`);
  if (canon.length === 1) {
    const u = new URL(canon[0]);
    if (u.protocol !== 'https:') err(`${file}: canonical is not https`);
    if (u.pathname !== route) err(`${file}: canonical path ${u.pathname} ≠ route ${route}`);
    canonicals.set(route, canon[0]);
  } else if (indexable) {
    err(`${file}: indexable page without a canonical URL`);
  }
  for (const block of ld) {
    try {
      const data = JSON.parse(block);
      if (data['@context'] !== 'https://schema.org' || !data['@type']) err(`${file}: JSON-LD without @context/@type`);
      const urls = JSON.stringify(data).match(/https?:\/\/[^"]+/g) ?? [];
      urls.filter((x) => !x.startsWith('https://schema.org')).forEach((x) => {
        if (!x.startsWith('https://')) err(`${file}: JSON-LD URL is not https`);
      });
    } catch {
      err(`${file}: JSON-LD does not parse`);
    }
  }
}

// 404 page
const nf = existsSync(join(dist, '404.html')) ? readFileSync(join(dist, '404.html'), 'utf8') : null;
if (!nf) err('404.html missing');
else {
  if (!/<meta name="robots" content="noindex/.test(nf)) err('404.html must be noindex');
  if (/rel="canonical"/.test(nf)) err('404.html must not have a canonical URL');
}

// robots.txt + sitemap.xml
const robotsTxt = existsSync(join(dist, 'robots.txt')) ? readFileSync(join(dist, 'robots.txt'), 'utf8') : null;
const sitemap = existsSync(join(dist, 'sitemap.xml')) ? readFileSync(join(dist, 'sitemap.xml'), 'utf8') : null;
if (!robotsTxt) err('robots.txt missing');
const blocksAll = robotsTxt ? /^Disallow:\s*\/\s*$/m.test(robotsTxt) : true;
if (indexableCount && blocksAll) err('pages are indexable but robots.txt disallows everything');
if (!indexableCount && !blocksAll) err('pages are noindex but robots.txt allows crawling (inconsistent)');
if (indexableCount) {
  if (!sitemap) err('indexable build without sitemap.xml');
  const sm = robotsTxt?.match(/^Sitemap:\s*(\S+)/m)?.[1];
  if (!sm) err('robots.txt has no Sitemap line');
  const locs = sitemap ? all(sitemap, /<loc>([^<]+)<\/loc>/g) : [];
  const canonSet = new Set(canonicals.values());
  locs.forEach((loc) => {
    if (!canonSet.has(loc)) err(`sitemap URL is not a page canonical: ${new URL(loc).pathname}`);
  });
  canonSet.forEach((c) => {
    if (!locs.includes(c)) err(`canonical missing from sitemap: ${new URL(c).pathname}`);
  });
  if (sm && locs[0] && new URL(sm).origin !== new URL(locs[0]).origin) err('Sitemap line origin differs from sitemap URLs');
}

const mode = indexableCount ? `launch (indexable, ${indexableCount} pages)` : 'pre-launch (noindex)';
console.log(`SEO check: ${files.length} pages + 404 · mode: ${mode}${sitemap ? ' · sitemap.xml present' : ''}`);
warnings.forEach((w) => console.log(`  warn  ${w}`));
errors.forEach((e) => console.log(`  ERROR ${e}`));
console.log(errors.length ? `✕ ${errors.length} error(s)` : '✓ no errors');
process.exit(errors.length ? 1 : 0);
