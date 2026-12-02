# Fin-tastic Rocketry website

A responsive, multi-section static website for Fin-tastic Rocketry. The visual direction is the original cinematic aerospace design: dark navy/black surfaces, electric-blue lighting, a prominent original rocket illustration, technical grid details, feature panels, and richer section layouts.

## Website sections

- Home
- About Us
- Our Team
- Projects & Engineering
- Rocket Design & Technical Details
- Progress / News
- Sponsors
- Donations
- Community Outreach
- Contact / Get Involved

## Preview locally

1. Extract the ZIP (or open the project folder).
2. Open `index.html` in a modern browser.
3. Use the navigation to switch between the site sections. The current section is reflected in the URL hash.

For a local server, run:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Before publishing

Edit `assets/config.js` and add only verified official details:

- `contactEmail`: official inbox for inquiries.
- `donationUrl`: official HCB contribution/payment URL.

Also replace team roster placeholders, add approved team photos, publish actual engineering records and progress updates, and review public contact and legal language. The prototype does not invent team member names, specifications, flight results, sponsor names, donation totals, or completed outreach events.

## Hosting and domain

This is a static site and can be deployed to a static host such as GitHub Pages, Netlify, or Cloudflare Pages. The requested `fin-tasticrocketry.arc` address is not configured in this package; verify domain availability and hosting compatibility before advertising it.

## Organization and donation wording

The site reflects the team's statement that an HCB project has been approved, but does not claim that Fin-tastic Rocketry is independently incorporated or is itself a 501(c)(3). It also does not promise that contributions are tax-deductible. Confirm fiscal-sponsorship, payment, and receipt terms through official HCB channels before accepting donations.
