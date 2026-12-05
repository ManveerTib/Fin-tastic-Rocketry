/**
 * CENTRAL SITE CONFIGURATION — edit this file first.
 * Anything left empty is rendered as an honest "not yet available" state, never as fake data.
 * See docs/CONTENT_GUIDE.md.
 */

export interface NavItem {
  label: string;
  to: string;
}

export const SITE = {
  name: 'Fin-tastic Rocketry',
  tagline: 'Engineered for flight.',
  description:
    'Fin-tastic Rocketry is an independent student-led rocketry team working toward the 2027 American Rocketry Challenge.',
  /** Short pitch used in the About sections. */
  mission:
    'We are an independent student-led engineering team developing a competition rocket through mechanical design, software, simulation, and testing.',
  season: { year: '2027', competition: 'American Rocketry Challenge (TARC)', short: 'TARC 2027' },
  independence:
    'Fin-tastic Rocketry is an independent student team. It is not an official school organization.',

  /** Contact. Leave `email` empty until a real team address exists. */
  contact: {
    email: '', // e.g. 'team@example.org'
    /** Optional form service endpoint (Formspree, Basin, …). When set, the form POSTs JSON here. */
    formEndpoint: '',
    availabilityNote:
      'The team has not published a public contact address yet. Please check back soon — this page will show the team email as soon as it is configured.',
  },

  /** Social links. Add only real, existing accounts: { label: 'Instagram', url: 'https://…' }. */
  socials: [] as { label: string; url: string }[],

  /** 'auto' tries public/models/fin-tastic-concept-rev00.glb and falls back to the built-in procedural model. */
  rocketModel: {
    source: 'auto' as 'auto' | 'glb' | 'procedural',
  },

  /** Where visitors can download the sponsorship packet once it exists (put the PDF in public/). */
  sponsorshipPacketUrl: '',
};

export const NAV: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Engineering', to: '/engineering' },
  { label: 'Sponsors', to: '/sponsors' },
  { label: 'TARC Team', to: '/tarc' },
  { label: 'Blog', to: '/blog' },
  { label: 'Resources', to: '/resources' },
  { label: 'Contact Us', to: '/contact' },
];
