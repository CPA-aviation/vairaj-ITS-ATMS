# Deployment & Search Console Guide

This project is a static React/Vite site. There is **no hosting configuration, CI pipeline, backend or domain in this repository yet**, so HTTPS, DNS, CORS and the live contact endpoint cannot be verified from here. This guide lists what the host and backend must provide.

## 1. Build

```bash
npm ci
npm run build       # type-check + production build into dist/
npm run check:seo   # validates titles, descriptions, canonicals, JSON-LD, robots.txt, sitemap.xml
```

Environment variables (set them in the host's build settings — never commit a `.env` file):

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_SITE_URL` | at launch | Public **https origin** with no trailing path, e.g. `https://www.example.com`. Enables canonical URLs, `og:url`, the social image, JSON-LD and `sitemap.xml`. The build fails if it is not https or has a path. |
| `VITE_ALLOW_INDEXING` | at launch | `true` only for the live production site. Anything else → every page is `noindex` and `robots.txt` disallows all (use this for staging/previews). The build fails if `true` without `VITE_SITE_URL`. |
| `VITE_ENQUIRY_ENDPOINT` | for the form | HTTPS URL of the enquiry backend. Unset → the form says plainly that nothing was sent. |
| `VITE_GOOGLE_SITE_VERIFICATION` | optional | Search Console "HTML tag" token (only if DNS verification is not used). |

All `VITE_*` values are **compiled into public JavaScript**. Never put secrets (API keys, tokens) in them; the enquiry endpoint must not require a secret from the browser.

## 2. Build output

```
dist/index.html            Home (with Home's metadata)
dist/about.html            one file per public page, each with its own title,
dist/capabilities.html     description, robots, canonical, Open Graph/Twitter
dist/solutions.html        tags and JSON-LD in the static <head>
dist/industries.html
dist/innovation.html
dist/contact.html
dist/404.html              noindex "page not found" shell (the app renders the 404 view)
dist/robots.txt            pre-launch: Disallow all · launch: Allow + Disallow /system + Sitemap line
dist/sitemap.xml           only when VITE_SITE_URL is set; lists the 7 public pages
dist/og/og-default.jpg     1200×630 social image
dist/assets/…              hashed JS/CSS/fonts (safe to cache forever)
dist/images/…              responsive AVIF/WebP renders
```

## 3. What the host must do

1. **Clean URLs:** serve `/about` from `about.html` (no redirect to `/about/` or `/about.html`). Canonicals use `/about`.
2. **Real 404s:** serve `404.html` **with HTTP status 404** for unknown paths. Do *not* use a catch-all rewrite to `index.html` with status 200 — that creates "soft 404s" in Search Console. (`/system`, an internal page, is reached through the 404 shell and is `noindex`.)
3. **HTTPS only:** redirect `http://` → `https://` (301) and send HSTS once confirmed working.
4. **One host name:** pick `www` or apex to match `VITE_SITE_URL`, and 301-redirect the other.
5. **Caching:** `/assets/*` → `Cache-Control: public, max-age=31536000, immutable`; `*.html`, `robots.txt`, `sitemap.xml` → `no-cache`.
6. **Compression:** gzip or brotli for HTML/JS/CSS/SVG/XML.

Host notes (verify against the host's current docs):

- **Netlify / Cloudflare Pages / GitHub Pages:** serve `about.html` at `/about` and `404.html` with status 404 by default.
- **Vercel:** the repository's `vercel.json` sets `"cleanUrls": true` and `"trailingSlash": false`, so `/solutions` serves `solutions.html` with status 200 and `404.html` answers unknown paths with a real 404. Without it, Vercel answered every inner page with `404.html` (status 404, title "Page not found"). If `VITE_SITE_URL` is not set, the build falls back to Vercel's production domain (`VERCEL_PROJECT_PRODUCTION_URL`) for canonicals and `sitemap.xml`; set `VITE_SITE_URL` once the final domain is live.
- **nginx (example):**

  ```nginx
  server {
    listen 443 ssl http2;
    server_name www.example.com;
    root /var/www/site/dist;

    location /assets/ { add_header Cache-Control "public, max-age=31536000, immutable"; try_files $uri =404; }
    location / {
      add_header Cache-Control "no-cache";
      try_files $uri $uri.html =404;
    }
    error_page 404 /404.html;

    add_header Strict-Transport-Security "max-age=31536000" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
  }
  server { listen 80; server_name www.example.com example.com; return 301 https://www.example.com$request_uri; }
  ```

A Content-Security-Policy is recommended but must be tested before enabling (the site uses inline style attributes from React/GSAP and WebGL; a starting point is `default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self' <enquiry-endpoint-origin>; font-src 'self'; frame-ancestors 'none'`).

## 4. Enquiry backend requirements

The browser sends:

```
POST <VITE_ENQUIRY_ENDPOINT>
Content-Type: application/json
Idempotency-Key: <uuid>
{ fullName, email, company, service, serviceLabel, details, source, idempotencyKey }
```

Because of the JSON body and the custom header, browsers send a **CORS preflight** first. The endpoint must:

- answer `OPTIONS` with `Access-Control-Allow-Origin: <exact site origin>`, `Access-Control-Allow-Methods: POST, OPTIONS`, `Access-Control-Allow-Headers: Content-Type, Idempotency-Key`;
- return **2xx only when the enquiry is stored/delivered** (the UI shows "Enquiry sent" only then) and 4xx/5xx otherwise;
- treat a repeated `Idempotency-Key` as the same enquiry (no duplicates);
- validate all fields server-side, rate-limit, and filter spam (the form's honeypot only stops simple bots);
- be served over HTTPS.

## 5. Google Search Console (manual steps — not done)

Nothing has been verified, submitted or indexed. After the site is live on its final domain with `VITE_ALLOW_INDEXING=true`:

1. In Search Console, add a **Domain property** for the domain and verify it with the **DNS TXT record** Google provides (preferred). Alternative: a URL-prefix property verified via `VITE_GOOGLE_SITE_VERIFICATION` and a rebuild.
2. Check `https://<domain>/robots.txt` shows `Allow: /` and the `Sitemap:` line.
3. Submit `https://<domain>/sitemap.xml` under **Sitemaps**.
4. Use **URL Inspection** on `/` and one inner page: "Test live URL", confirm the rendered HTML shows the page content and the declared canonical matches Google's chosen canonical. Request indexing.
5. Check an unknown URL returns **404** (not 200).
6. Watch **Pages** (indexing) and **Core Web Vitals** reports over the following weeks — field data needs real traffic.
7. Optional: test a page in the Rich Results Test (BreadcrumbList) and share a page link to preview the social card.
