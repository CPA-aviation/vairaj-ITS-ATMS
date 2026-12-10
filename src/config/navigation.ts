/**
 * Primary navigation. Every item is a real page (Phase 07).
 */
export type NavItem = {
  label: string;
  to: string;
};

/** Centre links (desktop) — Contact is rendered separately as the CTA. */
export const primaryNav: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Capabilities', to: '/capabilities' },
  { label: 'Solutions', to: '/solutions' },
  { label: 'Industries', to: '/industries' },
  { label: 'Innovation', to: '/innovation' },
];

export const contactNav: NavItem = { label: 'Contact', to: '/contact' };

/** Full list for the mobile / tablet menu. */
export const allNav: NavItem[] = [...primaryNav, contactNav];
