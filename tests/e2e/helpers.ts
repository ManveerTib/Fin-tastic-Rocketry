import { expect, type Page } from '@playwright/test';

/** Collects console errors / page errors; ignore the known three.js Clock deprecation warning (warning level only). */
export function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`);
  });
  return errors;
}

/** Waits until the homepage loader has finished and the first 3D frame has been drawn. */
export async function waitForIntroReady(page: Page) {
  await page.waitForSelector('.intro canvas', { timeout: 60_000 });
  await expect(page.locator('.loader')).toHaveCount(0, { timeout: 60_000 });
}

export async function noHorizontalOverflow(page: Page) {
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(over, 'page must not scroll horizontally').toBeLessThanOrEqual(1);
}

/** Scrolls the intro section to a 0..1 progress value. */
export async function scrollIntroTo(page: Page, p: number) {
  await page.evaluate((p) => {
    const sec = document.querySelector('.intro') as HTMLElement;
    const top = sec.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, top + p * (sec.offsetHeight - window.innerHeight));
  }, p);
  await page.waitForTimeout(900);
}

export async function scrollIntoViewAndSettle(page: Page, selector: string) {
  await page.waitForSelector(selector, { timeout: 30_000 }); // lazy-loaded chunks mount after navigation
  await page.evaluate((sel) => {
    const el = document.querySelector(sel) as HTMLElement;
    const r = el.getBoundingClientRect();
    window.scrollTo(0, window.scrollY + r.top - 80);
  }, selector);
  await page.waitForTimeout(800);
}
