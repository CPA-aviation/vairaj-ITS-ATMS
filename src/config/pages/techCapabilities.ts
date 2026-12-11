/**
 * Technology Capabilities page — the technology disciplines from the briefs
 * (intelligent transport & traffic systems first). Counts shown anywhere on
 * the site are derived from this list — see config/counts.ts.
 * Copy describes each discipline and where it applies; it makes no claims
 * about clients, partnerships, certifications or completed projects.
 * Technologies are named as generic categories, never as vendor partnerships.
 * `enquiry` is the matching "Service Required" option in the contact form.
 */
export type SchematicKind =
  | 'its'
  | 'software'
  | 'ai'
  | 'cloud'
  | 'infrastructure'
  | 'security'
  | 'network'
  | 'database'
  | 'enterprise'
  | 'hardware'
  | 'consulting';

export type TechCapability = {
  id: SchematicKind;
  index: string;
  slug: string;
  title: string;
  short: string;
  intro: string;
  covers: string[];
  technologies: string[];
  applications: string[];
  enquiry: string;
};

export const techCapabilities: TechCapability[] = [
  {
    id: 'its',
    index: '01',
    slug: 'its-atms',
    title: 'Intelligent Transport & Traffic Systems',
    short: 'ITS & ATMS',
    intro:
      'Intelligent Transportation Systems (ITS) and Advanced Traffic Management Systems (ATMS): the field devices, networks and command centres that keep highways, expressways and city roads safer and moving.',
    covers: ['ATMS design & deployment', 'Field device installation', 'Command-centre setup', 'System integration', 'Operations & maintenance (O&M)'],
    technologies: ['ANPR / AI video analytics', 'Radar & loop sensors', 'VMS controllers', 'ATCC', 'Fibre / wireless networks', 'Central ATMS software'],
    applications: ['Highway incident response', 'Traffic violation enforcement', 'Smart-city traffic control', 'Toll plaza monitoring', 'Road-safety data analytics'],
    enquiry: 'its-atms',
  },
  {
    id: 'software',
    index: '02',
    slug: 'software-engineering',
    title: 'Software Engineering',
    short: 'Software',
    intro:
      'Designing and building custom software that fits how an organisation actually works — from customer-facing applications to the internal systems behind them.',
    covers: ['Custom software development', 'Web applications', 'Mobile applications', 'APIs & integrations', 'Modernising existing software', 'Quality assurance & testing'],
    technologies: ['Web front-end frameworks', 'Native & cross-platform mobile', 'Back-end services', 'REST & GraphQL APIs', 'Version control & CI/CD', 'Automated testing'],
    applications: ['Customer portals and self-service', 'Internal tools that replace manual work', 'E-commerce and ordering platforms', 'Mobile access to business systems'],
    enquiry: 'software-engineering',
  },
  {
    id: 'ai',
    index: '03',
    slug: 'ai-automation',
    title: 'AI & Automation',
    short: 'AI',
    intro:
      'Using machine learning, language models and automation to help teams work faster, decide better and spend less time on repetitive effort.',
    covers: ['AI solution design', 'Machine-learning models', 'Language & document AI', 'Intelligent process automation', 'AI integration into existing systems', 'Data preparation'],
    technologies: ['Machine-learning frameworks', 'Large language models & retrieval', 'Computer vision & OCR', 'Workflow & robotic process automation', 'Data pipelines', 'Model monitoring'],
    applications: ['Document processing and data extraction', 'Forecasting and demand planning', 'Assistants for support and internal knowledge', 'Automated approvals and routing'],
    enquiry: 'ai-automation',
  },
  {
    id: 'cloud',
    index: '04',
    slug: 'cloud-computing',
    title: 'Cloud Computing',
    short: 'Cloud',
    intro:
      'Planning, building and running workloads in the cloud so they scale with demand and stay manageable as they grow.',
    covers: ['Cloud strategy & architecture', 'Cloud migration', 'Cloud-native development', 'Cost & resource optimisation', 'Backup & disaster recovery', 'Managed cloud operations'],
    technologies: ['Public, private & hybrid cloud', 'Virtual machines & serverless', 'Containers & orchestration', 'Infrastructure as code', 'Object & block storage', 'Monitoring & logging'],
    applications: ['Moving on-premise systems to the cloud', 'Elastic capacity for seasonal demand', 'Resilient hosting for customer-facing services', 'Shared environments for distributed teams'],
    enquiry: 'cloud-infrastructure',
  },
  {
    id: 'infrastructure',
    index: '05',
    slug: 'it-infrastructure',
    title: 'IT Infrastructure',
    short: 'Infrastructure',
    intro:
      'The physical and virtual foundations — servers, storage and data centres — that business systems depend on every day.',
    covers: ['Server management', 'Data centre operations', 'Storage systems', 'Virtualisation', 'Web hosting', 'Monitoring & maintenance'],
    technologies: ['Rack servers & hyper-converged systems', 'Virtualisation platforms', 'SAN & NAS storage', 'Power, cooling & physical layout', 'Directory & identity services', 'Monitoring & alerting'],
    applications: ['Reliable hosting for core applications', 'Capacity planning for growing operations', 'Consolidating ageing hardware', 'Infrastructure for new offices or sites'],
    enquiry: 'cloud-infrastructure',
  },
  {
    id: 'security',
    index: '06',
    slug: 'cybersecurity',
    title: 'Cybersecurity',
    short: 'Security',
    intro:
      'Reducing risk across systems, data and people, with security built into how technology is designed and run — not added afterwards.',
    covers: ['Security assessment & consulting', 'Data protection', 'Identity & access management', 'Endpoint & server security', 'Security monitoring', 'Incident readiness'],
    technologies: ['Firewalls & secure gateways', 'SSO & multi-factor authentication', 'Encryption & key management', 'Endpoint protection', 'SIEM & log analysis', 'Vulnerability scanning'],
    applications: ['Protecting customer and financial data', 'Secure remote access for staff', 'Meeting internal and regulatory security requirements', 'Reducing exposure from legacy systems'],
    enquiry: 'cybersecurity-networking',
  },
  {
    id: 'network',
    index: '07',
    slug: 'networking',
    title: 'Networking',
    short: 'Networking',
    intro: 'Designing and managing the networks that connect people, offices, devices and services.',
    covers: ['Network design', 'Network infrastructure', 'Network management', 'Wireless networks', 'Connectivity between sites', 'Performance monitoring'],
    technologies: ['Switching & routing', 'Enterprise Wi-Fi', 'VPN & SD-WAN', 'Structured cabling', 'Network monitoring', 'Network segmentation'],
    applications: ['Office and campus connectivity', 'Linking branches and remote sites', 'Reliable networks for critical equipment', 'Separate networks for guests and staff'],
    enquiry: 'cybersecurity-networking',
  },
  {
    id: 'database',
    index: '08',
    slug: 'database-management',
    title: 'Database Management',
    short: 'Databases',
    intro:
      'Keeping business data structured, available, fast and recoverable — the layer most applications quietly depend on.',
    covers: ['Database design & modelling', 'Administration & maintenance', 'Performance tuning', 'Migration & consolidation', 'Backup & recovery', 'Data warehousing'],
    technologies: ['Relational (SQL) databases', 'NoSQL & document stores', 'Data warehouses', 'Replication & high availability', 'ETL / ELT tooling', 'Query & index optimisation'],
    applications: ['Faster reporting from operational data', 'Consolidating scattered spreadsheets and systems', 'Reliable records for finance and operations', 'Preparing data for analytics and AI'],
    enquiry: 'cloud-infrastructure',
  },
  {
    id: 'enterprise',
    index: '09',
    slug: 'enterprise-software',
    title: 'Enterprise Software',
    short: 'Enterprise',
    intro:
      'Systems that connect the core of an organisation — finance, operations, sales and people — into one coherent way of working.',
    covers: ['ERP solutions', 'Business applications', 'CRM', 'E-commerce systems', 'System integration', 'Implementation & rollout'],
    technologies: ['ERP & CRM platforms', 'Integration middleware & APIs', 'Workflow engines', 'Reporting & BI', 'Role-based access', 'Data migration tools'],
    applications: ['Unifying finance, inventory and procurement', 'End-to-end order management', 'A single view of each customer', 'Replacing disconnected legacy tools'],
    enquiry: 'enterprise-digital-solutions',
  },
  {
    id: 'hardware',
    index: '10',
    slug: 'hardware-technology-systems',
    title: 'Hardware & Technology Systems',
    short: 'Hardware',
    intro: 'Selecting, supplying and supporting the computers, components and equipment that people work with directly.',
    covers: ['Computer hardware', 'Computer systems', 'Hardware components', 'Electronic equipment', 'Technology procurement', 'Technical support'],
    technologies: ['Desktops, laptops & workstations', 'Servers & peripherals', 'Components & upgrades', 'Networking & AV equipment', 'Device management', 'Asset lifecycle tracking'],
    applications: ['Equipping new teams and offices', 'Refreshing ageing devices', 'Specialised workstations for technical work', 'Keeping equipment supported and maintained'],
    enquiry: 'hardware-technology-systems',
  },
  {
    id: 'consulting',
    index: '11',
    slug: 'it-consulting',
    title: 'IT Consulting',
    short: 'Consulting',
    intro: 'Independent technology advice that turns business goals into practical plans — and helps see them through.',
    covers: ['Technology strategy', 'Digital transformation', 'IT assessments', 'Solution architecture', 'Technology selection', 'Project guidance'],
    technologies: ['Architecture & roadmap frameworks', 'Process mapping', 'Cost & risk analysis', 'Requirements gathering', 'Technology evaluation', 'Governance models'],
    applications: ['Planning a modernisation programme', 'Choosing between build, buy or integrate', 'Reducing technology cost and complexity', 'Preparing for growth or restructuring'],
    enquiry: 'it-consulting-business-services',
  },
];

export const techAnchor = (c: TechCapability) => c.slug;
export const techContactHref = (c: TechCapability) => `/contact?capability=${c.enquiry}`;
