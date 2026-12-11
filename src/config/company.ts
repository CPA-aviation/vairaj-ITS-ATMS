/**
 * Company facts: the one place to fill in verified contact and registration
 * details. Every value starts EMPTY on purpose. Anything left empty is simply
 * not shown anywhere on the site (contact sidebar, footer, About page,
 * structured data), so nothing invented can ever appear.
 *
 * Framework-free and alias-free: vite.config.ts and config/seo.ts import it.
 *
 * Fill in only what the company has confirmed, exactly as it should appear.
 */
export const company = {
  /** Registered legal name, e.g. as on the certificate of incorporation. */
  COMPANY_LEGAL_NAME: '',
  /** Postal address of the office. Lines that are left empty are skipped. */
  ADDRESS: {
    street: '',
    locality: '', // city / town
    region: '', // state
    postalCode: '',
    country: '', // e.g. 'India'
    /** ISO 3166-1 country code for structured data, e.g. 'IN'. */
    countryCode: '',
  },
  /** Phone in international format, e.g. '+91 98765 43210'. */
  PHONE: '',
  EMAIL: '',
  /** WhatsApp number in international format (digits and spaces only are fine). */
  WHATSAPP: '',
  GSTIN: '',
  /** CIN (company) or Udyam registration number, as applicable. */
  CIN_UDYAM: '',
  /** Full https:// URL of the company LinkedIn page. */
  LINKEDIN_URL: '',
  /** Four-digit year, e.g. '2015'. */
  FOUNDED_YEAR: '',
  /**
   * Header logo. Leave empty to keep the typeset wordmark. Once the logo file
   * is added (e.g. public/logo.svg), set this to '/logo.svg'.
   */
  LOGO_SRC: '',
  /**
   * Leadership cards for the About page. Add one entry per person, e.g.
   * { name: 'Full Name', role: 'Managing Director' }. Empty list = no block.
   */
  LEADERSHIP: [] as { name: string; role: string }[],
};

/* -------------------------------------------------------------------------- */

const has = (v: string | undefined | null): v is string => typeof v === 'string' && v.trim().length > 0;

/** Address as display lines, skipping empty parts. */
export function addressLines(): string[] {
  const a = company.ADDRESS;
  const cityLine = [a.locality, a.region, a.postalCode].filter(has).join(', ');
  return [a.street, cityLine, a.country].filter(has);
}

const digits = (v: string) => v.replace(/[^\d+]/g, '');

export type ContactItem = { key: 'email' | 'phone' | 'whatsapp' | 'address'; label: string; value: string; lines?: string[]; href?: string };

/** Contact details that are actually filled in, in display order. */
export function contactItems(): ContactItem[] {
  const out: ContactItem[] = [];
  if (has(company.EMAIL)) out.push({ key: 'email', label: 'Email', value: company.EMAIL, href: `mailto:${company.EMAIL.trim()}` });
  if (has(company.PHONE)) out.push({ key: 'phone', label: 'Phone', value: company.PHONE, href: `tel:${digits(company.PHONE)}` });
  if (has(company.WHATSAPP))
    out.push({ key: 'whatsapp', label: 'WhatsApp', value: company.WHATSAPP, href: `https://wa.me/${digits(company.WHATSAPP).replace(/^\+/, '')}` });
  const lines = addressLines();
  if (lines.length) out.push({ key: 'address', label: 'Address', value: lines.join(', '), lines });
  return out;
}

/** Registration and location facts for the About page, filled ones only. */
export function companyDetails(): { label: string; value: string }[] {
  const a = company.ADDRESS;
  const location = [a.locality, a.region, a.country].filter(has).join(', ');
  return [
    { label: 'Legal name', value: company.COMPANY_LEGAL_NAME },
    { label: 'GSTIN', value: company.GSTIN },
    { label: 'CIN / Udyam', value: company.CIN_UDYAM },
    { label: 'Founded', value: company.FOUNDED_YEAR },
    { label: 'Location', value: location },
  ].filter((d) => has(d.value));
}

export const linkedinUrl = (): string | null => (/^https:\/\//.test(company.LINKEDIN_URL.trim()) ? company.LINKEDIN_URL.trim() : null);

export const leadership = () => company.LEADERSHIP.filter((p) => has(p.name) && has(p.role));

export const logoSrc = (): string | null => (has(company.LOGO_SRC) ? company.LOGO_SRC.trim() : null);

export const filled = has;
