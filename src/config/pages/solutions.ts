import type { ImageKey } from '../images.ts';

/**
 * Business Solutions page (Phase 07). Presented as business capabilities —
 * scope and availability are confirmed per enquiry (stated on the page).
 * `enquiry` is the matching "Service Required" option in the contact form.
 */
export type Solution = {
  id: string;
  index: string;
  slug: string;
  title: string;
  short: string;
  intro: string;
  scope: string[];
  image: ImageKey;
  enquiry: string;
};

export const solutions: Solution[] = [
  {
    id: 'bpm',
    index: '01',
    slug: 'business-process-management',
    title: 'Business Process Management',
    short: 'Process',
    intro: 'Mapping, measuring and improving the processes that run an organisation, so work moves with less friction and fewer hand-offs.',
    scope: ['Process mapping & documentation', 'Workflow redesign', 'Performance measurement', 'Identifying automation opportunities', 'Standard operating procedures'],
    image: 'terrain',
    enquiry: 'it-enabled-services',
  },
  {
    id: 'bpo',
    index: '02',
    slug: 'bpo-it-enabled-services',
    title: 'BPO & IT-Enabled Services',
    short: 'BPO & ITES',
    intro: 'Business process outsourcing (BPO): running defined business functions as a managed service, so in-house teams can stay focused on their core work.',
    scope: ['Back-office operations', 'Call centre operations', 'Transcription services', 'Accounting & payroll support', 'Managed service delivery'],
    image: 'ops',
    enquiry: 'it-enabled-services',
  },
  {
    id: 'support',
    index: '03',
    slug: 'customer-support-operations',
    title: 'Customer Support Operations',
    short: 'Support',
    intro: 'Structuring support channels, people and tools so customers get clear, consistent answers wherever they ask.',
    scope: ['Phone, email & chat support', 'Help-desk setup', 'Knowledge bases', 'Quality monitoring', 'Escalation workflows'],
    image: 'network',
    enquiry: 'it-enabled-services',
  },
  {
    id: 'data',
    index: '04',
    slug: 'data-processing-analytics',
    title: 'Data Processing & Analytics',
    short: 'Data',
    intro: 'Turning raw records into accurate, usable data — and turning that data into decisions.',
    scope: ['Data entry & processing', 'Data cleansing & validation', 'Reporting & dashboards', 'Data analytics', 'Document digitisation'],
    image: 'storage',
    enquiry: 'it-enabled-services',
  },
  {
    id: 'recruitment',
    index: '05',
    slug: 'recruitment-staffing',
    title: 'Recruitment & Staffing',
    short: 'Recruitment',
    intro: 'Finding and placing people with the technical and professional skills a role genuinely needs.',
    scope: ['Recruitment consultancy', 'Technical staffing', 'Placement services', 'Candidate screening', 'Manpower consultancy'],
    image: 'meeting',
    enquiry: 'recruitment-workforce',
  },
  {
    id: 'workforce',
    index: '06',
    slug: 'workforce-solutions',
    title: 'Workforce Solutions',
    short: 'Workforce',
    intro: 'Flexible ways to build, extend and manage teams as business needs change.',
    scope: ['Employee outsourcing', 'HR management support', 'Contract & project staffing', 'Onboarding support', 'Workforce planning'],
    image: 'lab',
    enquiry: 'recruitment-workforce',
  },
  {
    id: 'education',
    index: '07',
    slug: 'education-professional-training',
    title: 'Education & Professional Training',
    short: 'Training',
    intro: 'Building technical and professional skills, from IT training to software and AI, through structured, practical learning.',
    scope: ['IT education', 'Software engineering training', 'AI & automation training', 'Networking & telecommunications training', 'Technical skill development'],
    image: 'workstation',
    enquiry: 'education-development',
  },
  {
    id: 'research',
    index: '08',
    slug: 'research-development-consultancy',
    title: 'Research & Development Consultancy',
    short: 'R&D',
    intro: 'Helping organisations explore, test and evaluate technology ideas before committing to them.',
    scope: ['Technology research', 'Feasibility studies', 'Proof-of-concept development', 'Emerging technology assessment', 'Research & development consultancy'],
    image: 'code',
    enquiry: 'research-development',
  },
];

export const solutionContactHref = (s: Solution) => `/contact?capability=${s.enquiry}`;
