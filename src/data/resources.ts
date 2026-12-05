export interface Resource {
  index: string;
  title: string;
  description: string;
  url: string;
  group: 'Competition' | 'Tools' | 'Safety' | 'Education';
}

/** Every URL here was opened and confirmed on 2026-12-05 (see scripts/check-links.mjs). */
export const RESOURCES: Resource[] = [
  { index: '01', group: 'Competition', title: 'American Rocketry Challenge', description: 'The official home of the world’s largest student rocket competition — registration, news and results.', url: 'https://www.rocketrychallenge.org/' },
  { index: '02', group: 'Competition', title: '2027 Official Rules', description: 'The authoritative rules for the 2027 competition season.', url: 'https://www.rocketrychallenge.org/resource/2027-american-rocketry-challenge-rules/' },
  { index: '03', group: 'Competition', title: '2027 Team Handbook', description: 'Competition rules, safety requirements, design and flight guidance, and qualification procedures.', url: 'https://www.rocketrychallenge.org/resource/2027-team-handbook/' },
  { index: '04', group: 'Competition', title: '2027 Rocketry Starter Kit', description: 'Deadlines, getting-started resources and a recommended timeline for new teams.', url: 'https://www.rocketrychallenge.org/resource/rocketry-starter-kit-2/' },
  { index: '05', group: 'Tools', title: 'OpenRocket', description: 'Free, open-source model-rocket design and flight simulation software.', url: 'https://openrocket.info/' },
  { index: '06', group: 'Tools', title: 'OpenRocket — Basic Rocket Design', description: 'The OpenRocket user guide chapter on building a first rocket design.', url: 'https://wiki.openrocket.info/Basic_Rocket_Design' },
  { index: '07', group: 'Safety', title: 'National Association of Rocketry (NAR)', description: 'The U.S. model-rocketry association: clubs, launches, safety information and competition.', url: 'https://www.nar.org/' },
  { index: '08', group: 'Safety', title: 'NAR Model Rocket Safety Code', description: 'The safety code every model-rocket launch should follow.', url: 'https://www.nar.org/content.aspx?page_id=22&club_id=114127&module_id=669234' },
  { index: '09', group: 'Education', title: 'NASA Beginner’s Guide to Rocketry', description: 'NASA Glenn’s introduction to the forces, stability and parts of a rocket.', url: 'https://www.grc.nasa.gov/www/k-12/rocket/bgmr.html' },
];
