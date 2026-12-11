/**
 * SEO — single source of truth for every public page's metadata and
 * structured data. Used at runtime (usePage) AND at build time (vite.config
 * writes one static HTML file per page with this metadata in <head>, so
 * crawlers and social previews that do not run JavaScript still see unique,
 * correct titles, descriptions, canonicals and JSON-LD).
 *
 * Framework-free and alias-free on purpose: vite.config.ts imports it.
 * Rules: no invented facts. Address, phone, email, founding date and the
 * LinkedIn profile are read from config/company.ts and published only when
 * filled in there. Never ratings, reviews or certifications.
 */
import { site } from './site.ts';
import { company, contactItems, linkedinUrl } from './company.ts';
import { techCapabilities } from './pages/techCapabilities.ts';
import { solutions } from './pages/solutions.ts';

export type SeoPage = {
  path: string;
  /** Full <title> (≈ ≤ 60 characters). */
  title: string;
  /** Meta description (≈ 120–160 characters). */
  description: string;
  /** Short name for breadcrumbs. */
  label: string;
};

const brand = site.name;

export const seoPages: SeoPage[] = [
  {
    path: '/',
    title: `${brand} | Intelligent Transport Systems & IT`,
    description:
      'Intelligent Transport Systems (ITS) and Advanced Traffic Management Systems (ATMS), plus custom software, AI, cloud, cybersecurity and IT infrastructure.',
    label: 'Home',
  },
  {
    path: '/about',
    title: `About ${brand} | Technology, People, Possibilities`,
    description:
      'How we bring technology, expertise and business capabilities together: our approach, working philosophy and commitment to progress.',
    label: 'About',
  },
  {
    path: '/capabilities',
    title: `Traffic Management, Software & AI | ${brand}`,
    description:
      'Intelligent Transport Systems and traffic management (ITS & ATMS), software development, AI, cloud, IT infrastructure, cybersecurity and IT consulting.',
    label: 'Technology Capabilities',
  },
  {
    path: '/solutions',
    title: `BPO, Recruitment & IT Training Solutions | ${brand}`,
    description:
      'Business process management, BPO and IT-enabled services, customer support, data processing, recruitment, workforce solutions, IT training and R&D consultancy.',
    label: 'Business Solutions',
  },
  {
    path: '/industries',
    title: `Technology for Transport, Finance & More | ${brand}`,
    description:
      'How ITS, software, AI, cloud and IT infrastructure can apply to highways and smart cities, banking, healthcare, education, manufacturing, retail and government.',
    label: 'Industries',
  },
  {
    path: '/innovation',
    title: `AI, Automation & Emerging Technology | ${brand}`,
    description:
      'Exploring artificial intelligence, intelligent automation, emerging technologies, software research and digital transformation, and how to apply them responsibly.',
    label: 'Innovation',
  },
  {
    path: '/contact',
    title: `Contact Us | Start a Technology Enquiry | ${brand}`,
    description:
      'Send an enquiry about software development, AI, cloud, cybersecurity, IT consulting, BPO, recruitment or IT training, and tell us about your requirement.',
    label: 'Contact',
  },
];

/** Routes that exist but must never be indexed or listed in the sitemap. */
export const noindexPaths = ['/system'];

export const notFoundSeo = {
  title: `Page not found | ${brand}`,
  description: 'The page you are looking for is not available.',
};

export const seoFor = (path: string) => seoPages.find((p) => p.path === path);

/** Default social image (served from /og/). Absolute URL needs a site URL. */
export const ogImage = { path: '/og/og-default.jpg', width: 1200, height: 630, alt: 'Abstract render of data columns with an orange highlight.' };

const abs = (siteUrl: string, path: string) => `${siteUrl}${path === '/' ? '/' : path}`;

const has = (v: string) => v.trim().length > 0;

/** Schema.org PostalAddress — only when street, city and country are filled. */
function postalAddress() {
  const a = company.ADDRESS;
  if (!has(a.street) || !has(a.locality) || !(has(a.countryCode) || has(a.country))) return null;
  return {
    '@type': 'PostalAddress',
    streetAddress: a.street,
    addressLocality: a.locality,
    ...(has(a.region) ? { addressRegion: a.region } : {}),
    ...(has(a.postalCode) ? { postalCode: a.postalCode } : {}),
    addressCountry: has(a.countryCode) ? a.countryCode : a.country,
  };
}

/** Optional Organization fields, each only when filled in config/company.ts. */
function orgFacts() {
  const email = contactItems().find((c) => c.key === 'email')?.value;
  const phone = contactItems().find((c) => c.key === 'phone')?.value;
  const linkedin = linkedinUrl();
  return {
    ...(has(company.COMPANY_LEGAL_NAME) ? { legalName: company.COMPANY_LEGAL_NAME } : {}),
    ...(email ? { email } : {}),
    ...(phone ? { telephone: phone } : {}),
    ...(/^\d{4}$/.test(company.FOUNDED_YEAR.trim()) ? { foundingDate: company.FOUNDED_YEAR.trim() } : {}),
    ...(has(company.GSTIN) ? { taxID: company.GSTIN } : {}),
    ...(linkedin ? { sameAs: [linkedin] } : {}),
  };
}

/**
 * JSON-LD for a page. Returns [] without a site URL (Schema.org URLs must be
 * absolute). Organization / WebSite are published only once the company
 * identity is confirmed in config/site.ts; LocalBusiness additionally needs a
 * real postal address in config/company.ts.
 */
export function jsonLdFor(path: string, siteUrl: string): object[] {
  if (!siteUrl) return [];
  const page = seoFor(path);
  if (!page) return [];
  const orgId = `${siteUrl}/#organization`;
  const out: object[] = [];

  if (site.identityConfirmed && path === '/') {
    const logo = has(company.LOGO_SRC) ? `${siteUrl}${company.LOGO_SRC.trim()}` : `${siteUrl}/favicon.svg`;
    const address = postalAddress();
    out.push(
      { '@context': 'https://schema.org', '@type': 'Organization', '@id': orgId, name: site.name, url: `${siteUrl}/`, logo, ...orgFacts(), ...(address ? { address } : {}) },
      { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${siteUrl}/#website`, name: site.name, url: `${siteUrl}/`, publisher: { '@id': orgId } },
    );
    if (address) {
      const phone = contactItems().find((c) => c.key === 'phone')?.value;
      out.push({
        '@context': 'https://schema.org',
        '@type': 'LocalBusiness',
        '@id': `${siteUrl}/#localbusiness`,
        name: site.name,
        url: `${siteUrl}/`,
        image: `${siteUrl}${ogImage.path}`,
        address,
        ...(phone ? { telephone: phone } : {}),
        parentOrganization: { '@id': orgId },
      });
    }
  }

  if (path !== '/') {
    out.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
        { '@type': 'ListItem', position: 2, name: page.label, item: abs(siteUrl, path) },
      ],
    });
  }

  const services =
    path === '/capabilities'
      ? techCapabilities.map((c) => ({ name: c.title, description: c.intro, url: `${abs(siteUrl, path)}#${c.slug}` }))
      : path === '/solutions'
        ? solutions.map((s) => ({ name: s.title, description: s.intro, url: `${abs(siteUrl, path)}#${s.slug}` }))
        : [];
  if (services.length) {
    out.push({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: page.label,
      itemListElement: services.map((s, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'Service',
          name: s.name,
          description: s.description,
          url: s.url,
          ...(site.identityConfirmed ? { provider: { '@id': orgId } } : {}),
        },
      })),
    });
  }
  return out;
}
