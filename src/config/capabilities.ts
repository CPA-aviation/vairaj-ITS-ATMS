/**
 * The capability areas shown on the homepage. Titles, services and
 * descriptions are taken verbatim from the briefs. No clients, figures or
 * achievements. Talent, education and research live under the business
 * verticals only (they are not repeated here). Counts shown anywhere on the
 * site are derived from these lists — see config/counts.ts.
 */
export type CapabilityId =
  | 'its'
  | 'software'
  | 'ai'
  | 'cloud'
  | 'security'
  | 'enterprise'
  | 'hardware'
  | 'consulting';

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
    id: 'its',
    index: '01',
    slug: 'its-atms',
    title: 'Intelligent Transport & Traffic Systems (ITS & ATMS)',
    short: 'ITS & ATMS',
    description:
      'Designing, deploying and maintaining intelligent transportation and advanced traffic management systems for highways, expressways and smart cities.',
    services: [
      'Advanced Traffic Management System (ATMS) for highways & expressways',
      'Traffic Monitoring Camera Systems (TMCS) & CCTV surveillance',
      'Video Incident Detection System (VIDS)',
      'Automatic Number Plate Recognition (ANPR)',
      'Vehicle Speed Detection & e-Challan enforcement',
      'Red Light Violation Detection (RLVD)',
      'Adaptive Traffic Signal Control (ATCS)',
      'Variable Message Signs (VMS)',
      'Automatic Traffic Counter & Classifier (ATCC)',
      'Emergency Call Boxes (ECB) & highway communication',
      'Meteorological / weather monitoring stations',
      'Integrated Traffic Command & Control Centre (ICCC/TCC)',
      'Electronic toll collection integration (FASTag)',
      'Optical fibre, network & power backbone for ITS',
      'Operations & Maintenance (O&M) of ITS/ATMS installations',
    ],
  },
  {
    id: 'software',
    index: '02',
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
    index: '03',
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
    index: '04',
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
    index: '05',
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
    index: '06',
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
    index: '07',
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
    index: '08',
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
];

export const capabilityById = Object.fromEntries(capabilities.map((c) => [c.id, c])) as Record<
  CapabilityId,
  Capability
>;

/** In-page anchor for a capability (deep-linkable). */
export const capabilityAnchor = (c: Capability) => `capability-${c.slug}`;

/** Contact link carrying the capability; the contact form pre-selects it. */
export const capabilityContactHref = (c: Capability) => `/contact?capability=${c.slug}`;
