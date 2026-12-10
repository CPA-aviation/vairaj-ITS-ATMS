/**
 * Innovation page (Phase 07). Areas of interest and exploration — not
 * completed research, patents, laboratories or published work. The page
 * states this. `mode` selects the explorer visualisation for each topic.
 */
export type ExplorerMode = 'ai' | 'automation' | 'emerging' | 'research' | 'transformation' | 'exploration' | 'future';

export type InnovationTopic = {
  id: ExplorerMode;
  index: string;
  title: string;
  lead: string;
  explores: string[];
};

export const innovationTopics: InnovationTopic[] = [
  {
    id: 'ai',
    index: '01',
    title: 'Artificial Intelligence',
    lead: 'Models that read, classify, predict and generate — and the judgement needed to apply them well.',
    explores: ['Language models applied to business documents', 'Prediction from operational data', 'Evaluating accuracy, bias and cost', 'Human review in AI-assisted work'],
  },
  {
    id: 'automation',
    index: '02',
    title: 'Intelligent Automation',
    lead: 'Rules, AI and integration working together, so processes run end to end with people still in control.',
    explores: ['Document-driven workflows', 'Exception handling with human review', 'Automating across systems that do not share data', 'Measuring the time actually saved'],
  },
  {
    id: 'emerging',
    index: '03',
    title: 'Emerging Technologies',
    lead: 'Watching new technologies closely — and testing which ones are genuinely useful.',
    explores: ['Edge computing and connected devices', 'Spatial and 3D interfaces', 'New developer tooling', 'Separating durable shifts from short-lived trends'],
  },
  {
    id: 'research',
    index: '04',
    title: 'Software Research',
    lead: 'Asking better questions about how software is designed, built and maintained over time.',
    explores: ['Architecture for long-lived systems', 'AI-assisted development', 'Performance and reliability', 'Maintainability of ageing code bases'],
  },
  {
    id: 'transformation',
    index: '05',
    title: 'Digital Transformation',
    lead: 'Change that lasts: technology, process and people moving together rather than one at a time.',
    explores: ['Understanding the current state before choosing tools', 'Phased modernisation', 'Data as a shared asset', 'Adoption and training'],
  },
  {
    id: 'exploration',
    index: '06',
    title: 'Technology Exploration',
    lead: 'Building small, testing quickly and learning before committing to a direction.',
    explores: ['Prototypes and proofs of concept', 'Comparing approaches side by side', 'Recording what did not work', 'Clear criteria for go / no-go'],
  },
  {
    id: 'future',
    index: '07',
    title: 'Future-Ready Systems',
    lead: 'Designing systems that can change without being rebuilt.',
    explores: ['Modular, API-first architecture', 'Security and privacy by design', 'Infrastructure that scales', 'Avoiding unnecessary lock-in'],
  },
];
