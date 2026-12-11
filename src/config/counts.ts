/**
 * Every count the site states in words or numbers comes from here, derived
 * from the content lists themselves, so a count can never drift from what
 * the pages actually show.
 *
 * - capabilityAreas:   the capability areas on the homepage (config/capabilities.ts)
 * - techDisciplines:   the disciplines on /capabilities (config/pages/techCapabilities.ts)
 * - businessSolutions: the business capabilities on /solutions (config/pages/solutions.ts)
 */
import { capabilities } from './capabilities.ts';
import { techCapabilities } from './pages/techCapabilities.ts';
import { solutions } from './pages/solutions.ts';

export const counts = {
  capabilityAreas: capabilities.length,
  techDisciplines: techCapabilities.length,
  businessSolutions: solutions.length,
} as const;

const WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty'];

/** "Eleven" for 11; falls back to digits beyond twenty. */
export const countWord = (n: number) => WORDS[n] ?? String(n);

/** Two-digit form used in index labels: 8 → "08". */
export const pad2 = (n: number) => String(n).padStart(2, '0');
