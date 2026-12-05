# Deployment

The site is a static single-page app (`dist/`). **Nothing in this repository pushes or publishes anything on its own.**
Deployment is a manual decision for the team.

## Build locally

```bash
npm ci
npm run build          # type-check + production build + dist/404.html (SPA fallback)
npm run preview        # serve dist/ at http://localhost:4173
```

## Option A — GitHub Pages

1. Create the repository (public or private with Pages enabled) and push **when you decide to**.
2. **Project site** (`https://<user>.github.io/<repo>/`): the app must be built with the repo path as its base:

   ```bash
   VITE_BASE=/<repo>/ npm run build
   ```

   **User/organisation site** or custom domain: no `VITE_BASE` needed.
3. Publish `dist/` — either with a GitHub Actions workflow (below) or by pushing the contents of `dist/` to a `gh-pages` branch.
4. Deep links: `dist/404.html` is a copy of `index.html`, so `/engineering` loads the router on GitHub Pages
   (it returns HTTP 404 status for deep links, which is harmless for visitors but means search engines may treat sub-pages as
   soft-404; use Vercel/Netlify or a custom domain with proper rewrites if SEO of sub-pages matters).

Example workflow (`.github/workflows/deploy.yml`) — add it yourself if you want automatic deploys:

```yaml
name: Deploy
on: { push: { branches: [main] }, workflow_dispatch: {} }
permissions: { contents: read, pages: write, id-token: write }
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci && npm run lint && npm test
      - run: VITE_BASE=/${{ github.event.repository.name }}/ npm run build
      - uses: actions/upload-pages-artifact@v3
        with: { path: dist }
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment: { name: github-pages, url: '${{ steps.d.outputs.page_url }}' }
    steps:
      - id: d
        uses: actions/deploy-pages@v4
```

(In the repository settings choose *Pages → Source: GitHub Actions*.)

## Option B — Vercel

Import the repository (or run `npx vercel` in this folder). Framework preset **Vite**, build command `npm run build`,
output directory `dist`. `vercel.json` already rewrites every path to `index.html` so deep links work. No `VITE_BASE`.

## Option C — any static host (Netlify, Cloudflare Pages, S3 + CDN, nginx)

Upload `dist/`. Configure an SPA fallback: unknown paths → `/index.html` with status 200
(Netlify: `/* /index.html 200` in `public/_redirects`).

## Pre-launch checklist

- [ ] `npm run typecheck && npm run lint && npm test && npm run test:e2e` all pass
- [ ] `npm run check:links` passes (it needs network access)
- [ ] `src/data/site.ts`: real contact email **or** form endpoint set (otherwise the form shows as unavailable — fine, but visitors cannot reach you)
- [ ] `src/data/tarc.ts`: dates re-verified on rocketrychallenge.org, `VERIFIED_ON` updated, `TEAM_STATUS` is true
- [ ] Nothing in the content implies a school affiliation or fabricated people / sponsors / results
- [ ] Add a `<link rel="canonical">`, `og:image` and a real domain in `index.html` once you have a URL
- [ ] If you add analytics, add a privacy notice (the site currently sets no cookies and loads no third-party scripts or fonts)
- [ ] Test on a real phone (the Playwright tests use software WebGL)

## Performance notes

Home/secondary pages load ≈ 150 kB gzip of JS; the 3D engine (≈ 270 kB gzip) is a separate lazy chunk fetched after first
paint on `/` and only when `/engineering`'s viewer scrolls near the viewport. Fonts are self-hosted and the model is
generated in the browser, so there are no large downloads until you add your own GLB.
