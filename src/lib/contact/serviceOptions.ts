import { capabilities } from '@/config/capabilities';
import { verticals } from '@/config/verticals';

/**
 * "Service Required" options — built from the capabilities and verticals
 * actually presented on the site, so they can never drift out of sync.
 * Values are the same slugs used by `/contact?capability=<slug>` links.
 */
export type ServiceOption = { value: string; label: string };
export type ServiceGroup = { label: string; options: ServiceOption[] };

export const OTHER_OPTION: ServiceOption = { value: 'other', label: 'Something else / not sure yet' };

export const serviceGroups: ServiceGroup[] = [
  {
    label: 'Technology capabilities',
    options: capabilities.map((c) => ({ value: c.slug, label: c.title })),
  },
  {
    label: 'Business verticals',
    options: verticals.map((v) => ({ value: v.slug, label: v.title })),
  },
  { label: 'Other', options: [OTHER_OPTION] },
];

const all = serviceGroups.flatMap((g) => g.options);

export function serviceLabel(value: string): string {
  return all.find((o) => o.value === value)?.label ?? '';
}

export function isServiceValue(value: string | null): value is string {
  return Boolean(value) && all.some((o) => o.value === value);
}
