/**
 * CONFIRMED SPONSORS — add only sponsors who have agreed to be listed.
 * See docs/CONTENT_GUIDE.md → "Add sponsors".
 */
export interface Sponsor {
  name: string;
  url?: string;
  /** Path under public/, e.g. '/images/sponsors/acme.svg' */
  logo?: string;
  tier?: string;
}

export const SPONSORS: Sponsor[] = [];

export const SUPPORT_OPPORTUNITIES = [
  { index: '01', title: 'FINANCIAL SUPPORT', body: 'Contributions help cover competition registration, materials, electronics, launch-site logistics and safety equipment.' },
  { index: '02', title: 'EQUIPMENT & MATERIALS', body: 'Body tubes, composites, fasteners, tools, 3D-printing filament, test equipment or workshop access directly reduce build costs.' },
  { index: '03', title: 'TECHNICAL MENTORSHIP', body: 'Engineers and experienced rocketeers who can review designs, answer questions and help students learn professional practice.' },
  { index: '04', title: 'COMPETITION SUPPORT', body: 'Travel, lodging or logistics help for qualification and finals, plus support for documentation and presentation materials.' },
];

export const WHY_SUPPORT = [
  'Rocketry is one of the few activities where students practise aerodynamics, structures, electronics, software and safety on one real project.',
  'Support goes into materials, equipment, testing and learning — the team publishes what it does with it.',
  'Students lead the engineering. Mentors guide; students decide, build, test and document.',
];
