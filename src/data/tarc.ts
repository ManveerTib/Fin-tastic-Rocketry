/**
 * COMPETITION DATA — verified against https://www.rocketrychallenge.org/how-to-compete/
 * on 2026-12-05. Dates change: always re-verify against the official site before publishing
 * and update `VERIFIED_ON`.
 */
export const VERIFIED_ON = '2026-12-05';
export const OFFICIAL_SITE = 'https://www.rocketrychallenge.org/';
export const TIMELINE_SOURCE = 'https://www.rocketrychallenge.org/how-to-compete/';

export interface TimelineEntry {
  date: string; // ISO
  label: string;
  detail: string;
}

export const OFFICIAL_TIMELINE: TimelineEntry[] = [
  { date: '2026-07-15', label: 'Registration opens', detail: 'Official 2027 rules published.' },
  { date: '2026-11-01', label: 'Northrop Grumman STEM Innovation Grant — 1st priority deadline', detail: 'Submit by 11:59 PM ET.' },
  { date: '2026-12-06', label: 'Registration & STEM Innovation Grant applications close', detail: 'Submit by 11:59 PM ET.' },
  { date: '2027-04-05', label: 'Qualification flight submissions due', detail: 'Submit by 11:59 PM ET via the online registration portal.' },
  { date: '2027-04-13', label: 'National Finalists (Top 100) announced', detail: 'No later than noon on this date, possibly sooner.' },
  { date: '2027-05-15', label: '2027 National Finals', detail: 'Alternate rain date May 16, 2027.' },
];

/** Our own status. Update only with facts the team has confirmed. */
export const TEAM_STATUS = {
  registration: 'unconfirmed' as 'unconfirmed' | 'registered',
  registrationNote:
    'Registration status is not yet published here. Registration closes December 6, 2026 at 11:59 PM EST per the official site.',
  development: 'Concept stage — final competition design in development.',
  qualification: 'No qualification flights have been published.',
};

export const OFFICIAL_LINKS = [
  { label: '2027 official rules', url: 'https://www.rocketrychallenge.org/resource/2027-american-rocketry-challenge-rules/' },
  { label: '2027 team handbook', url: 'https://www.rocketrychallenge.org/resource/2027-team-handbook/' },
  { label: '2027 rocketry starter kit', url: 'https://www.rocketrychallenge.org/resource/rocketry-starter-kit-2/' },
  { label: 'Official key dates', url: TIMELINE_SOURCE },
];

export const OBJECTIVES_2027 = [
  { index: '01', title: 'Understand the rules', body: 'Read the official rules and team handbook end to end and translate them into measurable design requirements.' },
  { index: '02', title: 'Build a documented design', body: 'Move from the concept assembly shown on this site to a verified competition design with full documentation.' },
  { index: '03', title: 'Validate with simulation and testing', body: 'Compare simulated predictions with supervised test measurements before relying on any design decision.' },
  { index: '04', title: 'Fly safely and report honestly', body: 'Follow safety codes, record flights carefully and publish only verified results.' },
];
