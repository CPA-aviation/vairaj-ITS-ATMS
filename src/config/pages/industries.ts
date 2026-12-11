import type { SchematicKind } from './techCapabilities';

/**
 * Industries page (Phase 07). These are POTENTIAL application sectors —
 * not clients, partnerships or case studies. The page says so plainly.
 * `fit` marks where each technology capability commonly applies in a sector:
 * 'core' = typically central, 'applies' = often relevant. Indicative only.
 */
export type Fit = 'core' | 'applies';

export type Industry = {
  id: string;
  index: string;
  slug: string;
  name: string;
  summary: string;
  applications: string[];
  fit: Partial<Record<SchematicKind, Fit>>;
};

export const industries: Industry[] = [
  {
    id: 'transport',
    index: '01',
    slug: 'highways-transport-smart-cities',
    name: 'Highways, Transport & Smart Cities',
    summary: 'Road networks, cities and transport operations, where safety and traffic flow depend on reliable field systems and live data.',
    applications: ['Highway ATMS', 'Smart-city traffic management', 'Toll plazas', 'Metro and transport operations', 'Road-safety analytics'],
    fit: { its: 'core', software: 'core', infrastructure: 'core', network: 'core', database: 'core', ai: 'applies', cloud: 'applies', security: 'applies', hardware: 'applies' },
  },
  {
    id: 'finance',
    index: '02',
    slug: 'banking-financial-services',
    name: 'Banking & Financial Services',
    summary: 'A sector built on trust, accuracy and secure, always-available data.',
    applications: ['Secure customer portals and mobile apps', 'Automated document and KYC processing', 'Fraud and anomaly detection', 'Reporting and reconciliation'],
    fit: { security: 'core', database: 'core', software: 'core', ai: 'core', cloud: 'applies', enterprise: 'applies', consulting: 'applies', infrastructure: 'applies' },
  },
  {
    id: 'healthcare',
    index: '03',
    slug: 'healthcare',
    name: 'Healthcare',
    summary: 'Systems that support care teams while protecting sensitive patient information.',
    applications: ['Appointment and patient-record systems', 'Secure storage and access controls for sensitive data', 'Automation of administrative processes', 'Telehealth and remote access'],
    fit: { security: 'core', database: 'core', software: 'core', cloud: 'core', ai: 'applies', network: 'applies', hardware: 'applies', enterprise: 'applies' },
  },
  {
    id: 'education',
    index: '04',
    slug: 'education',
    name: 'Education',
    summary: 'Digital learning environments — and the administration, networks and devices behind them.',
    applications: ['Learning platforms and content delivery', 'Student information and administration systems', 'Campus networks and device management', 'Skills and technology training programmes'],
    fit: { software: 'core', network: 'core', hardware: 'core', cloud: 'core', ai: 'applies', security: 'applies', database: 'applies', consulting: 'applies' },
  },
  {
    id: 'manufacturing',
    index: '05',
    slug: 'manufacturing',
    name: 'Manufacturing',
    summary: 'Connecting production, supply chain and planning data into one operational picture.',
    applications: ['ERP for production and inventory', 'Equipment monitoring and data collection', 'Demand forecasting', 'Quality and process tracking'],
    fit: { enterprise: 'core', ai: 'core', infrastructure: 'core', hardware: 'core', database: 'applies', network: 'applies', security: 'applies', software: 'applies' },
  },
  {
    id: 'retail',
    index: '06',
    slug: 'retail-ecommerce',
    name: 'Retail & E-Commerce',
    summary: 'Selling across stores and screens, with stock, orders and customers kept in step.',
    applications: ['E-commerce platforms', 'Inventory and order management', 'Customer analytics and personalisation', 'Secure payments and checkout'],
    fit: { software: 'core', enterprise: 'core', cloud: 'core', ai: 'core', security: 'applies', database: 'applies', hardware: 'applies' },
  },
  {
    id: 'telecom',
    index: '07',
    slug: 'telecommunications',
    name: 'Telecommunications',
    summary: 'Large networks, high volumes and customers who expect constant availability.',
    applications: ['Network monitoring and management', 'Customer support operations', 'Billing and subscriber data systems', 'Field service and asset tracking'],
    fit: { network: 'core', infrastructure: 'core', database: 'core', security: 'core', ai: 'applies', cloud: 'applies', software: 'applies', enterprise: 'applies' },
  },
  {
    id: 'government',
    index: '08',
    slug: 'enterprise-government',
    name: 'Enterprise & Government',
    summary: 'Large organisations modernising services, records and internal operations.',
    applications: ['Digital services for citizens or employees', 'Records digitisation and management', 'Secure infrastructure and identity', 'Technology strategy and roadmaps'],
    fit: { consulting: 'core', security: 'core', enterprise: 'core', infrastructure: 'core', cloud: 'applies', database: 'applies', software: 'applies', network: 'applies' },
  },
];
