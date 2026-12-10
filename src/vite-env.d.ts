/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** HTTPS endpoint that accepts enquiry JSON (see src/lib/contact/submitEnquiry.ts). Optional. */
  readonly VITE_ENQUIRY_ENDPOINT?: string;
  /** Public origin, e.g. https://www.example.com — enables canonical URLs, og:url and sitemap.xml. */
  readonly VITE_SITE_URL?: string;
  /** "true" only at launch: switches robots meta/robots.txt to allow indexing (needs VITE_SITE_URL). */
  readonly VITE_ALLOW_INDEXING?: string;
  /** Optional Google Search Console HTML-tag verification token (public, not a secret). */
  readonly VITE_GOOGLE_SITE_VERIFICATION?: string;
}
