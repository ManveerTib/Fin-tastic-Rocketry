/**
 * TEAM MEMBERS — add real people here (see docs/CONTENT_GUIDE.md → "Add team members").
 * Nothing is invented: an empty array renders an honest "profiles coming soon" state.
 */
export interface Member {
  name: string;
  role: string;
  discipline?: string;
  bio?: string;
  /** Path under public/, e.g. '/images/team/jane.jpg'. Omit if no photo. */
  photo?: string;
  links?: { label: string; url: string }[];
}

export const LEADERSHIP: Member[] = [];
export const MEMBERS: Member[] = [];

export const VALUES = [
  { title: 'Safety first', body: 'Every build, test and launch follows safety codes and adult supervision. Engineering ambition never outranks safety.' },
  { title: 'Show the work', body: 'We document decisions, revisions and test observations — including the ones that did not go as planned.' },
  { title: 'Student-led', body: 'Students make design decisions, write the software and run the process. Mentors teach, review and supervise.' },
  { title: 'Honest reporting', body: 'We publish results only after they are verified, and we label concepts as concepts.' },
];

export const OBJECTIVES = [
  'Learn the full engineering loop: define, design, simulate, integrate, test and iterate.',
  'Build practical skills in aerodynamics, structures, electronics and flight software.',
  'Prepare for the American Rocketry Challenge with disciplined documentation and safe testing.',
  'Share what we learn with other students through open resources and our journal.',
];
