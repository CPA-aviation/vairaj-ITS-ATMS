/**
 * The eight capability areas shown on the homepage (Phase 04).
 * Titles, services and descriptions are taken verbatim from the brief.
 * No clients, figures or achievements.
 */
export type CapabilityId =
  | 'software'
  | 'ai'
  | 'cloud'
  | 'security'
  | 'enterprise'
  | 'hardware'
  | 'consulting'
  | 'talent';

export type Capability = {
  id: CapabilityId;
  index: string;
  slug: string;
  title: string;
  /** Short label for the index bar, closing diagram and links. */
  short: string;
  description: string;
  services: string[];
};

export const capabilities: Capability[] = [
  {
    id: 'software',
    index: '01',
    slug: 'software-engineering',
    title: 'Software Engineering',
    short: 'Software',
    description:
      'Engineering reliable, scalable and purpose-built software experiences for evolving business requirements.',
    services: [
      'Custom Software Development',
      'Web Application Development',
      'Mobile Application Development',
      'Enterprise Software',
      'E-commerce Platforms',
      'ERP Solutions',
    ],
  },
  {
    id: 'ai',
    index: '02',
    slug: 'ai-automation',
    title: 'Artificial Intelligence & Automation',
    short: 'AI & Automation',
    description:
      'Applying intelligent technologies and automation to improve how businesses operate and make decisions.',
    services: [
      'AI-Based Solutions',
      'Intelligent Automation',
      'Data Analytics',
      'Process Automation',
      'AI Integration',
      'Research & Development',
    ],
  },
  {
    id: 'cloud',
    index: '03',
    slug: 'cloud-infrastructure',
    title: 'Cloud & Infrastructure',
    short: 'Cloud',
    description: 'Building and managing the technology infrastructure that supports modern digital operations.',
    services: [
      'Cloud Computing',
      'Data Centre Management',
      'Server Management',
      'Database Management',
      'Data Storage',
      'Web Hosting',
    ],
  },
  {
    id: 'security',
    index: '04',
    slug: 'cybersecurity-networking',
    title: 'Cybersecurity & Networking',
    short: 'Security',
    description: 'Supporting secure, connected and resilient technology environments.',
    services: [
      'Cybersecurity Solutions',
      'Network Infrastructure',
      'Network Management',
      'Data Protection',
      'Security Consulting',
      'System Monitoring',
    ],
  },
  {
    id: 'enterprise',
    index: '05',
    slug: 'enterprise-digital-solutions',
    title: 'Enterprise & Digital Solutions',
    short: 'Enterprise',
    description:
      'Connecting business processes, systems and digital experiences through integrated technology solutions.',
    services: [
      'Enterprise Resource Planning',
      'E-commerce Systems',
      'Business Applications',
      'Digital Platforms',
      'System Integration',
      'Technology Implementation',
    ],
  },
  {
    id: 'hardware',
    index: '06',
    slug: 'hardware-technology-systems',
    title: 'Hardware & Technology Systems',
    short: 'Hardware',
    description: 'Providing and supporting computer systems, hardware components and technology equipment.',
    services: [
      'Computer Hardware',
      'Computer Systems',
      'Networking Equipment',
      'Servers and Peripherals',
      'Hardware Installation',
      'Hardware Maintenance',
    ],
  },
  {
    id: 'consulting',
    index: '07',
    slug: 'it-consulting-business-services',
    title: 'IT Consulting & Business Services',
    short: 'Consulting',
    description: 'Helping organizations plan, implement and manage technology-driven business operations.',
    services: [
      'IT Consultancy',
      'Digital Transformation',
      'Technical Support',
      'Technology Outsourcing',
      'Project Management',
      'BPO Services',
    ],
  },
  {
    id: 'talent',
    index: '08',
    slug: 'talent-education-research',
    title: 'Talent, Education & Research',
    short: 'Talent',
    description:
      'Supporting technology capabilities through skilled professionals, education and continuous research.',
    services: [
      'Technical Recruitment',
      'IT Staffing',
      'Professional Training',
      'Technology Education',
      'Research & Innovation',
      'Skill Development',
    ],
  },
];

export const capabilityById = Object.fromEntries(capabilities.map((c) => [c.id, c])) as Record<
  CapabilityId,
  Capability
>;

/** In-page anchor for a capability (deep-linkable). */
export const capabilityAnchor = (c: Capability) => `capability-${c.slug}`;

/** Contact link carrying the capability, for the future contact page to pre-select. */
export const capabilityContactHref = (c: Capability) => `/contact?capability=${c.slug}`;
