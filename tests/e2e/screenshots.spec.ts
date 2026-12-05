import { test } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { scrollIntoViewAndSettle, scrollIntroTo, waitForIntroReady } from './helpers';

/**
 * Regenerates every screenshot in /screenshots (npm run test:screenshots).
 *   screenshots/home/<viewport>/scroll-000.png … scroll-100.png
 *   screenshots/engineering/view-0N-*.png (+ exploded / x-ray / wireframe / selected)
 *   screenshots/pages/<page>-<desktop|mobile>.png
 */
const VIEWPORTS = [
  { name: '1920x1080', width: 1920, height: 1080 },
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1024x768', width: 1024, height: 768 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '390x844', width: 390, height: 844 },
];
const STOPS = [0, 15, 25, 50, 75, 90, 100];

test.setTimeout(600_000);

for (const vp of VIEWPORTS) {
  test(`home scroll sequence @ ${vp.name}`, async ({ page }) => {
    const dir = `screenshots/home/${vp.name}`;
    mkdirSync(dir, { recursive: true });
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto('/');
    await waitForIntroReady(page);
    for (const s of STOPS) {
      await scrollIntroTo(page, s / 100);
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${dir}/scroll-${String(s).padStart(3, '0')}.png` });
    }
    // the release into ordinary content
    await page.evaluate(() => window.scrollBy(0, window.innerHeight * 0.8));
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${dir}/release.png` });
  });
}

test('engineering views', async ({ page }) => {
  const dir = 'screenshots/engineering';
  mkdirSync(dir, { recursive: true });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/engineering');
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${dir}/engineering-hero.png` });
  await scrollIntoViewAndSettle(page, '.viewer__frame');
  await page.locator('.viewer .vstage[data-ready="true"]').waitFor({ timeout: 60_000 });
  const names = ['front-iso', 'low-angle', 'rear-iso', 'ortho-side', 'ortho-front'];
  const frame = page.locator('.viewer__frame').first();
  for (let i = 0; i < 5; i++) {
    await page.locator('.viewer__selector button').nth(i).click();
    await page.waitForTimeout(1800);
    await frame.screenshot({ path: `${dir}/view-0${i + 1}-${names[i]}.png` });
  }
  await page.locator('.viewer__selector button').nth(0).click();
  await page.waitForTimeout(1500);
  const hud = page.locator('.viewer__hud--br');
  await hud.getByRole('button', { name: 'ASSEMBLED' }).click();
  await hud.getByRole('button', { name: 'TRANSPARENT EXTERIOR' }).click();
  await page.waitForTimeout(2500);
  await frame.screenshot({ path: `${dir}/viewer-exploded-xray.png` });
  await hud.getByRole('button', { name: 'WIREFRAME' }).click();
  await page.waitForTimeout(900);
  await frame.screenshot({ path: `${dir}/viewer-wireframe.png` });
  await hud.getByRole('button', { name: 'WIREFRAME' }).click();
  await page.locator('.inspect').scrollIntoViewIfNeeded();
  await page.waitForTimeout(2500);
  await page.locator('.inspect__list button').nth(2).click();
  await page.waitForTimeout(2200);
  await page.locator('.inspect').screenshot({ path: `${dir}/inspection-avionics.png` });
});

test('engineering — mobile viewer', async ({ page }) => {
  const dir = 'screenshots/engineering';
  mkdirSync(dir, { recursive: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/engineering');
  await scrollIntoViewAndSettle(page, '.viewer__frame');
  await page.locator('.viewer .vstage[data-ready="true"]').waitFor({ timeout: 60_000 });
  await page.screenshot({ path: `${dir}/viewer-mobile.png` });
});

for (const [name, path] of [['about', '/about'], ['sponsors', '/sponsors'], ['tarc', '/tarc'], ['blog', '/blog'], ['resources', '/resources'], ['contact', '/contact'], ['engineering', '/engineering']] as const) {
  for (const [label, w, h] of [['desktop', 1440, 900], ['mobile', 390, 844]] as const) {
    test(`page ${name} ${label}`, async ({ page }) => {
      mkdirSync('screenshots/pages', { recursive: true });
      await page.setViewportSize({ width: w, height: h });
      await page.goto(path);
      const total = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < total; y += 600) {
        await page.evaluate((y) => window.scrollTo(0, y), y);
        await page.waitForTimeout(90);
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(400);
      await page.screenshot({ path: `screenshots/pages/${name}-${label}.png`, fullPage: true });
    });
  }
}
