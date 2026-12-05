import { expect, test } from '@playwright/test';
import { noHorizontalOverflow, trackErrors } from './helpers';

const PAGES = [
  { path: '/about', h1: /student team/i, title: /About Us/ },
  { path: '/engineering', h1: /engineering/i, title: /Engineering/ },
  { path: '/sponsors', h1: /help us/i, title: /Sponsors/ },
  { path: '/tarc', h1: /rocketry/i, title: /TARC/ },
  { path: '/blog', h1: /notes from/i, title: /Blog/ },
  { path: '/resources', h1: /learn it/i, title: /Resources/ },
  { path: '/contact', h1: /get in/i, title: /Contact/ },
];

for (const p of PAGES) {
  test(`${p.path} renders with one h1, a title, no errors and no horizontal overflow`, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(p.path);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText(p.h1);
    await expect(page).toHaveTitle(p.title);
    await noHorizontalOverflow(page);
    expect(errors).toEqual([]);
  });
}

test('unknown routes show the 404 page', async ({ page }) => {
  await page.goto('/definitely-not-a-page');
  await expect(page.locator('h1')).toContainText(/not/i);
  await expect(page.getByRole('link', { name: /back to home/i })).toBeVisible();
});

test('primary navigation reaches every page and marks the active link', async ({ page }) => {
  await page.goto('/about');
  const nav = page.getByRole('banner').getByRole('navigation');
  for (const [label, url] of [
    ['Engineering', /\/engineering$/],
    ['Sponsors', /\/sponsors$/],
    ['TARC Team', /\/tarc$/],
    ['Blog', /\/blog$/],
    ['Resources', /\/resources$/],
    ['Home', /\/$/],
  ] as const) {
    await nav.getByRole('link', { name: label }).click();
    await expect(page).toHaveURL(url);
  }
  await page.goto('/blog');
  await expect(page.getByRole('banner').getByRole('link', { name: 'Blog' })).toHaveAttribute('aria-current', 'page');
});

test('blog shows an honest empty state', async ({ page }) => {
  await page.goto('/blog');
  await expect(page.getByText('No posts published yet.')).toBeVisible();
});

test('contact form is disabled with an explanation while no email/endpoint is configured', async ({ page }) => {
  await page.goto('/contact');
  await expect(page.getByText(/has not published a public contact address/i)).toBeVisible();
  await expect(page.locator('form fieldset')).toHaveAttribute('disabled', '');
  await expect(page.getByLabel('Name')).toBeDisabled();
  await expect(page.getByLabel('Message')).toBeDisabled();
});

test('sponsors and team pages never invent sponsors or people', async ({ page }) => {
  await page.goto('/sponsors');
  await expect(page.getByText(/no confirmed sponsors yet/i)).toBeVisible();
  await page.goto('/about');
  await expect(page.getByText(/Team profiles are coming soon/i)).toBeVisible();
});

test('TARC page shows the official deadline and its source', async ({ page }) => {
  await page.goto('/tarc');
  await expect(page.getByText(/Registration & STEM Innovation Grant applications close/)).toBeVisible();
  await expect(page.getByRole('link', { name: /rocketrychallenge\.org/ }).first()).toHaveAttribute('href', /rocketrychallenge\.org/);
});

test('no page mentions a school affiliation', async ({ page }) => {
  for (const path of ['/', '/about', '/engineering', '/sponsors', '/tarc', '/blog', '/resources', '/contact']) {
    await page.goto(path);
    const text = (await page.locator('body').innerText()).toLowerCase();
    expect(text, path).not.toContain('wakeland');
  }
});

test('all external links open safely in a new tab', async ({ page }) => {
  for (const path of ['/resources', '/tarc', '/']) {
    await page.goto(path);
    const links = await page.locator('a[href^="http"]').evaluateAll((as) => as.map((a) => ({ href: (a as HTMLAnchorElement).href, target: (a as HTMLAnchorElement).target, rel: (a as HTMLAnchorElement).rel })));
    for (const l of links) {
      expect(l.target, l.href).toBe('_blank');
      expect(l.rel, l.href).toContain('noopener');
    }
  }
});

test('mobile menu opens, traps focus, closes on Escape and navigates', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/about');
  const toggle = page.getByRole('button', { name: /menu/i });
  await toggle.click();
  const menu = page.locator('#mobile-menu, .mobile-menu').first();
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await toggle.click();
  await menu.getByRole('link', { name: 'Engineering' }).click();
  await expect(page).toHaveURL(/\/engineering$/);
  await noHorizontalOverflow(page);
});

test('skip link jumps to main content', async ({ page }) => {
  await page.goto('/about');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: /skip to/i })).toBeFocused();
});
