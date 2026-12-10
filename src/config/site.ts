/**
 * Site-wide content configuration.
 *
 * ONLY verified company facts belong here. Anything unconfirmed is marked
 * TODO(confirm) and must be replaced by the client before launch — do not
 * invent addresses, figures, clients or certifications.
 */

export const site = {
  name: 'VAIRAJ ENGG. ITS & ATMS',
  /**
   * Organization / WebSite structured data is published once identityConfirmed
   * is true.
   */
  identityConfirmed: true,
  // TODO(confirm): positioning line approved by the client.
  tagline: '',
  contact: {
    email: '', // TODO(confirm)
    phone: '', // TODO(confirm)
    address: '', // TODO(confirm)
  },
} as const;

export type Capability = {
  slug: string;
  title: string;
};

export type Pillar = {
  id: string;
  index: string;
  /** Proposed pillar name — information architecture proposal, awaiting approval. */
  title: string;
  capabilities: Capability[];
};

/**
 * The twelve authorised business areas, grouped into four proposed pillars
 * for navigation and storytelling. The areas themselves are from the brief;
 * the grouping and pillar names are a Phase 01 proposal.
 */
export const pillars: Pillar[] = [
  {
    id: 'engineering',
    index: '01',
    title: 'Engineering',
    capabilities: [
      { slug: 'software-development', title: 'Software Development' },
      { slug: 'web-mobile-applications', title: 'Web & Mobile Applications' },
      { slug: 'enterprise-software-erp', title: 'Enterprise Software & ERP' },
      { slug: 'ai-automation', title: 'Artificial Intelligence & Automation' },
    ],
  },
  {
    id: 'infrastructure',
    index: '02',
    title: 'Infrastructure',
    capabilities: [
      { slug: 'cloud-infrastructure', title: 'Cloud Computing & Infrastructure' },
      { slug: 'data-centre-servers', title: 'Data Centre & Server Management' },
      { slug: 'cybersecurity-networking', title: 'Cybersecurity & Networking' },
      { slug: 'hardware-systems', title: 'Computer Hardware & Technology Systems' },
    ],
  },
  {
    id: 'transformation',
    index: '03',
    title: 'Transformation & Operations',
    capabilities: [
      { slug: 'it-consultancy', title: 'IT Consultancy & Digital Transformation' },
      { slug: 'bpo-business-process', title: 'BPO & Business Process Services' },
    ],
  },
  {
    id: 'talent',
    index: '04',
    title: 'Talent & Knowledge',
    capabilities: [
      { slug: 'recruitment-staffing', title: 'Recruitment & Technical Staffing' },
      { slug: 'education-training-research', title: 'Education, Training & Research' },
    ],
  },
];
