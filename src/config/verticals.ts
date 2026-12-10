/**
 * Business verticals (Phase 06). Titles and service lists are verbatim from
 * the brief. Presented as areas of capability only: no job openings,
 * partnerships, institutes, laboratories, publications or results.
 */
export type VerticalId = 'services' | 'workforce' | 'education' | 'research';

export type Vertical = {
  id: VerticalId;
  letter: 'A' | 'B' | 'C' | 'D';
  slug: string;
  title: string;
  /** Short label for links, footer and the contact form. */
  short: string;
  services: string[];
};

export const verticals: Vertical[] = [
  {
    id: 'services',
    letter: 'A',
    slug: 'it-enabled-services',
    title: 'Business Process & IT-Enabled Services',
    short: 'IT-Enabled Services',
    services: [
      'Customer Support',
      'Call Centre Operations',
      'Back Office Operations',
      'Data Entry & Processing',
      'Data Analytics',
      'Transcription Services',
      'Accounting & Payroll Support',
      'Business Process Management',
    ],
  },
  {
    id: 'workforce',
    letter: 'B',
    slug: 'recruitment-workforce',
    title: 'Recruitment & Workforce Solutions',
    short: 'Recruitment & Staffing',
    services: [
      'Recruitment Consultancy',
      'Technical Staffing',
      'Manpower Consultancy',
      'Employee Outsourcing',
      'Placement Services',
      'HR Management Support',
    ],
  },
  {
    id: 'education',
    letter: 'C',
    slug: 'education-development',
    title: 'Education & Professional Development',
    short: 'Education & Training',
    services: [
      'IT Education',
      'Software Engineering Training',
      'AI & Automation Training',
      'Networking & Telecommunications Training',
      'Technical Skill Development',
      'Professional Learning',
      'Research-Oriented Learning',
    ],
  },
  {
    id: 'research',
    letter: 'D',
    slug: 'research-development',
    title: 'Research & Technology Development',
    short: 'Research & Development',
    services: [
      'Technology Research',
      'Software Engineering Research',
      'AI & Automation Exploration',
      'Emerging Technology',
      'Technical Innovation',
      'Research & Development Consultancy',
    ],
  },
];

export const verticalAnchor = (v: Vertical) => `vertical-${v.slug}`;
export const verticalContactHref = (v: Vertical) => `/contact?capability=${v.slug}`;
