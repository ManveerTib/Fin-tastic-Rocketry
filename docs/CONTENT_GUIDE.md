# Content guide

All editable content lives in `src/data/*.ts` and `src/content/blog/*.md`. **Nothing is invented**: every list that
is empty renders an honest empty state, so the site is truthful on day one and grows as the team produces real
material. After any edit run `npm run dev` to preview and `npm test` to re-run the content integrity checks.

| I want to… | Edit |
| --- | --- |
| Change the site name, mission, contact, socials | `src/data/site.ts` |
| Add team members | `src/data/team.ts` |
| Add sponsors | `src/data/sponsors.ts` |
| Publish a blog post | `src/content/blog/<slug>.md` |
| Publish flight data | `src/data/flights.ts` |
| Add a development-journal entry | `src/data/journal.ts` |
| Link software repositories | `src/data/software.ts` |
| Update competition dates / status | `src/data/tarc.ts` |
| Add a resource link | `src/data/resources.ts` |
| Edit discipline / process copy | `src/data/disciplines.ts` |
| Change colours / type | `src/styles/base.css` (`:root` tokens) |
| Replace the rocket model | `docs/MODEL_REPLACEMENT.md` |

## 1. Contact details and social links (`site.ts`)

```ts
contact: {
  email: 'team@example.org',          // shows on /contact and in the footer; form opens the visitor's mail app
  formEndpoint: 'https://formspree.io/f/xxxx', // optional: form POSTs JSON here instead (Formspree, Basin, …)
  availabilityNote: '…',              // shown only while neither email nor endpoint is set
},
socials: [{ label: 'Instagram', url: 'https://www.instagram.com/<real-account>/' }],
```

Until `email` or `formEndpoint` is set the contact form is **disabled** and the page says so — messages are never
silently discarded. Add only accounts that exist. Use a team-owned address, never a personal one without permission.

## 2. Add team members (`team.ts`)

```ts
export const LEADERSHIP: Member[] = [
  { name: 'Jane Doe', role: 'Team lead', discipline: 'Structures', bio: 'One or two sentences.', photo: '/images/team/jane.jpg' },
];
```

Put photos in `public/images/team/` (≈ 800×1000, < 200 kB, JPEG/WebP). Only list people who have agreed, and share only what
they are comfortable with — this is a student team, so avoid surnames, schools, locations or contact details of minors
unless guardians have consented. Do not add a school name: the site states the team is independent and unaffiliated.

## 3. Add sponsors (`sponsors.ts`)

```ts
export const SPONSORS: Sponsor[] = [{ name: 'Acme Aerospace', url: 'https://acme.example', logo: '/images/sponsors/acme.svg', tier: 'Gold' }];
```

List a sponsor only with written permission. Logos go in `public/images/sponsors/` (SVG preferred). Set
`SITE.sponsorshipPacketUrl` (e.g. `'/sponsorship-packet.pdf'`, file in `public/`) to show a download button on `/sponsors`.

## 4. Publish a blog post

Create `src/content/blog/2027-01-15-first-prototype.md` (the file name becomes the URL slug, `/blog/2027-01-15-first-prototype`):

```md
---
title: First prototype assembled
date: 2027-01-15
author: Jane D.
category: Engineering
summary: One sentence for the list view.
cover: /images/blog/first-prototype.jpg
coverAlt: Describe the photo for screen-reader users
---
Markdown body. **Bold**, lists, links, `code`, images ![alt](/images/blog/other.jpg).
```

Categories used by the filter are taken from the posts themselves (suggested: Engineering, Software, Team updates,
Testing, Competition, Sponsorship). Add `draft: true` to hide a post. A post needs at least `title` and `date`.
With no posts the list and the homepage show an empty state. Always add `coverAlt` when you add a `cover`.

## 5. Publish flight data (`flights.ts`)

Add a record **only after a flight has been performed and verified**:

```ts
{ id: 'FT-001', date: '2027-03-01', altitudeFt: 812, durationS: 41.2, qualification: 'pending', notes: 'Supervised test, wind 4 mph.',
  series: [{ t: 0, altitudeFt: 0 }, { t: 1, altitudeFt: 55 }, /* … */] }
```

`/engineering` switches from "Flight data will be published following testing." to a table plus an altitude chart per flight
that has a `series`. Never enter simulated numbers here; label simulations in the journal or blog instead.

## 6. Development journal (`journal.ts`)

```ts
{ date: '2027-01-20', revision: 'REV 01', category: 'Design', title: 'Moved the avionics sled aft', body: 'Why, what changed, what we observed.' }
```

Categories: Design, Software, Model, Testing, Challenge, Competition. Entries sort newest-first.

## 7. Software repositories (`software.ts`)

```ts
export const REPOSITORIES: Repo[] = [{ name: 'flight-analysis', url: 'https://github.com/<org>/<repo>', description: 'Flight-data processing tools' }];
```

They appear in the *Software & Simulation* section of `/engineering`. Link only public repositories that exist.

## 8. Competition dates and status (`tarc.ts`)

* `OFFICIAL_TIMELINE` is copied from <https://www.rocketrychallenge.org/how-to-compete/>. **Re-verify before publishing**
  and update `VERIFIED_ON` — the page prints that date next to the schedule.
* Set `TEAM_STATUS.registration` to `'registered'` and rewrite `registrationNote` only once the team is actually registered.
* The 2027 registration / grant window closes **Dec 6, 2026, 11:59 PM ET** per the official site at the time of writing.

## 9. Resources (`resources.ts`)

Add `{ index: '10', group: 'Tools', title, description, url }`. Run `npm run check:links` — it requests every URL in
`src/data/*.ts` and fails on dead links (some sites, such as nar.org, answer bots with 403; the script reports those as warnings).

## 10. Colours and typography (`base.css`)

Tokens are CSS variables at the top of `src/styles/base.css`:

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#142743` Midnight navy | page background |
| `--bg-2` | `#243e60` Royal navy | raised surfaces |
| `--fg` | `#f8f5ed` Ivory | primary text |
| `--fg-2` | `#b3c1d4` Silver blue | secondary text |
| `--accent` | `#e6c58b` Champagne gold | the single accent |

Fonts are self-hosted via `@fontsource` (Archivo Variable with the width axis for the condensed headlines, Inter Variable,
IBM Plex Mono). Check contrast (≥ 4.5:1 for text) when changing tokens.

## Accessibility reminders for editors

* Every image needs meaningful `alt` text (decorative images: `alt=""`).
* Keep one `<h1>` per page and a logical heading order.
* Link text should make sense out of context ("Read the 2027 rules", not "click here").
