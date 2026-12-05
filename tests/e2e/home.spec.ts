import { expect, test } from '@playwright/test';
import { noHorizontalOverflow, scrollIntroTo, trackErrors, waitForIntroReady } from './helpers';

test.describe('homepage cinematic intro', () => {
  test('loader reports a real percentage, then hands over to the hero', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/');
    const loader = page.locator('.loader');
    await expect(loader).toContainText('FIN-TASTIC ROCKETRY');
    await expect(loader).toContainText('INITIALIZING CONCEPT ASSEMBLY');
    await waitForIntroReady(page);
    await expect(page.locator('h1')).toContainText(/engineered/i);
    await expect(page.getByText('STUDENT-LED ROCKETRY / 2027')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('scroll drives the chapters ASSEMBLY → ROTATE → EXPLODE → SYSTEMS and the three text beats', async ({ page }) => {
    await page.goto('/');
    await waitForIntroReady(page);
    const label = page.locator('.intro__chapter strong');
    await expect(label).toHaveText('ASSEMBLY');
    await scrollIntroTo(page, 0.22);
    await expect(label).toHaveText('ROTATE');
    await expect(page.getByText('STUDENTS', { exact: false }).first()).toBeVisible();
    await scrollIntroTo(page, 0.45);
    await expect(label).toHaveText('EXPLODE');
    await scrollIntroTo(page, 0.82);
    await expect(label).toHaveText('SYSTEMS');
    await expect(page.getByText(/EVERY\s*COMPONENT/i).first()).toBeVisible();
    await expect(page.getByRole('link', { name: /EXPLORE THE ENGINEERING/i })).toBeVisible();
    await expect(page.locator('.sysindex__list button')).toHaveCount(7);
  });

  test('the 3D canvas actually changes between scroll positions (not a static image)', async ({ page }) => {
    await page.goto('/');
    await waitForIntroReady(page);
    const grab = async () => page.locator('.intro canvas').first().screenshot();
    await scrollIntroTo(page, 0.02);
    const a = await grab();
    await scrollIntroTo(page, 0.6);
    const b = await grab();
    expect(Buffer.compare(a, b)).not.toBe(0);
  });

  test('subsystem index highlights, selects and is keyboard operable', async ({ page }) => {
    await page.goto('/');
    await waitForIntroReady(page);
    await scrollIntroTo(page, 0.85);
    const buttons = page.locator('.sysindex__list button');
    await buttons.nth(2).hover();
    await expect(buttons.nth(2)).toHaveClass(/is-active/);
    await expect(page.locator('.sysindex__desc')).toContainText(/sled|flight computer|sensor/i);
    await buttons.nth(3).focus();
    await page.keyboard.press('ArrowDown');
    await expect(buttons.nth(4)).toBeFocused();
  });

  test('the intro releases into normal page content without a blank gap', async ({ page }) => {
    await page.goto('/');
    await waitForIntroReady(page);
    await scrollIntroTo(page, 1);
    await page.evaluate(() => window.scrollBy(0, window.innerHeight * 0.9));
    await page.waitForTimeout(500);
    await expect(page.getByText(/ABOUT THE TEAM/)).toBeVisible();
    const { top, vh } = await page.locator('#home-team').evaluate((e) => ({ top: e.getBoundingClientRect().top, vh: window.innerHeight }));
    expect(top).toBeLessThan(vh);
  });

  test('home sections and closing CTA exist', async ({ page }) => {
    await page.goto('/');
    await waitForIntroReady(page);
    for (const t of ['ABOUT THE TEAM', 'OUR DISCIPLINES', 'EXPLORE FIN-TASTIC', 'LATEST UPDATES', 'SUPPORT OUR WORK']) {
      await expect(page.getByText(new RegExp(`^\\d+ / ${t}$`))).toBeAttached();
    }
    await expect(page.getByRole('link', { name: /contact the team/i })).toBeAttached();
    await expect(page.getByText('No posts published yet.')).toBeAttached();
  });

  test('STATIC VIEW swaps scroll animation for a fixed exploded view, and back', async ({ page }) => {
    await page.goto('/');
    await waitForIntroReady(page);
    const toggle = page.getByRole('button', { name: 'STATIC VIEW' });
    await toggle.click();
    await expect(page.locator('.intro')).toHaveAttribute('data-mode', 'static');
    await expect(page.getByRole('button', { name: 'SCROLL VIEW' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.sysindex__list button')).toHaveCount(7);
    const h = await page.locator('.intro').evaluate((e) => (e as HTMLElement).offsetHeight);
    expect(h).toBeLessThan(1400);
    await page.getByRole('button', { name: 'SCROLL VIEW' }).click();
    await expect(page.locator('.intro')).toHaveAttribute('data-mode', 'scroll');
  });

  test('SKIP INTRO scrolls to the first content section', async ({ page }) => {
    await page.goto('/');
    await waitForIntroReady(page);
    await page.getByRole('link', { name: /skip intro/i }).click();
    await expect.poll(() => page.evaluate(() => Math.abs(document.getElementById('home-team')!.getBoundingClientRect().top)), { timeout: 8000 }).toBeLessThan(5);
  });

  test('"Skip animation" in the loader goes straight to the static view', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /skip animation/i }).click();
    await expect(page.locator('.loader')).toHaveCount(0);
    await expect(page.locator('.intro')).toHaveAttribute('data-mode', 'static');
  });
});

test.describe('graceful degradation', () => {
  test('without WebGL the page still works and shows a static render', async ({ page }) => {
    await page.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        if (/webgl/.test(type)) return null;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return (orig as any).call(this, type, ...rest);
      } as typeof orig;
    });
    const errors = trackErrors(page);
    await page.goto('/');
    await expect(page.locator('.intro__fallback')).toBeVisible();
    await expect(page.locator('h1')).toContainText(/engineered/i);
    await noHorizontalOverflow(page);
    await page.goto('/engineering');
    await expect(page.locator('.vstage__fallback').first()).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole('button', { name: 'Zoom in' })).toBeDisabled();
    expect(errors.filter((e) => !/WebGL|webgl/i.test(e))).toEqual([]);
  });

  test('prefers-reduced-motion uses the static presentation and hides the STATIC VIEW toggle', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto('/');
    await waitForIntroReady(page);
    await expect(page.locator('.intro')).toHaveAttribute('data-mode', 'static');
    await expect(page.getByRole('button', { name: /STATIC VIEW|SCROLL VIEW/ })).toHaveCount(0);
    await ctx.close();
  });
});

test.describe('mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test('intro fits a phone: no overflow, controls and chapter do not overlap', async ({ page }) => {
    await page.goto('/');
    await waitForIntroReady(page);
    await noHorizontalOverflow(page);
    for (const p of [0, 0.3, 0.85]) {
      await scrollIntroTo(page, p);
      const overlap = await page.evaluate(() => {
        const a = document.querySelector('.intro__controls')!.getBoundingClientRect();
        const b = document.querySelector('.intro__chapter')!.getBoundingClientRect();
        return !(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top);
      });
      expect(overlap, `controls vs chapter at ${p}`).toBe(false);
    }
  });
});
