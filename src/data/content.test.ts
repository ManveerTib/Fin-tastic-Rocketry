import { describe, expect, it } from 'vitest';
import { RESOURCES } from './resources';
import { OFFICIAL_TIMELINE, TEAM_STATUS } from './tarc';
import { NAV, SITE } from './site';
import { DISCIPLINES, PROCESS } from './disciplines';
import { FLIGHTS } from './flights';
import { SPONSORS } from './sponsors';
import { LEADERSHIP, MEMBERS } from './team';

describe('content integrity', () => {
  it('has the eight required pages in the navigation', () => {
    expect(NAV.map((n) => n.label)).toEqual(['Home', 'About Us', 'Engineering', 'Sponsors', 'TARC Team', 'Blog', 'Resources', 'Contact Us']);
  });

  it('never references a school and states independence', () => {
    const blob = JSON.stringify({ SITE, DISCIPLINES, PROCESS, RESOURCES, TEAM_STATUS });
    expect(blob.toLowerCase()).not.toContain('wakeland');
    expect(blob.toLowerCase()).not.toContain('high school');
    expect(SITE.independence.toLowerCase()).toContain('independent');
  });

  it('has five disciplines and a six-step process', () => {
    expect(DISCIPLINES).toHaveLength(5);
    expect(PROCESS.map((p) => p.title)).toEqual(['DEFINE', 'DESIGN', 'SIMULATE', 'INTEGRATE', 'TEST', 'ITERATE']);
  });

  it('ships no fabricated people, sponsors or flights', () => {
    expect(LEADERSHIP).toEqual([]);
    expect(MEMBERS).toEqual([]);
    expect(SPONSORS).toEqual([]);
    expect(FLIGHTS).toEqual([]);
  });

  it('resource links are https, unique and well-formed', () => {
    const urls = RESOURCES.map((r) => r.url);
    expect(new Set(urls).size).toBe(urls.length);
    for (const u of urls) expect(() => new URL(u)).not.toThrow();
    for (const u of urls) expect(u.startsWith('https://')).toBe(true);
  });

  it('timeline dates are valid, ordered ISO dates', () => {
    const dates = OFFICIAL_TIMELINE.map((e) => e.date);
    expect([...dates].sort()).toEqual(dates);
    for (const d of dates) expect(Number.isNaN(Date.parse(d))).toBe(false);
  });
});
