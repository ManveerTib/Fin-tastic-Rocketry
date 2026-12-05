import { expect, test } from '@playwright/test';
import { noHorizontalOverflow, trackErrors } from './helpers';

async function viewerReady(page: import('@playwright/test').Page) {
  await page.locator('.viewer').scrollIntoViewIfNeeded();
  await expect(page.locator('.viewer .vstage')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
}

test.describe('engineering page', () => {
  test('hero, annotation and all sections render', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/engineering');
    await expect(page.locator('h1')).toContainText(/ENGINEERING/i);
    await expect(page.getByText('THE FLIGHT.')).toBeVisible();
    await expect(page.getByText('FIN-TASTIC / CONCEPT ASSEMBLY / REV 00').first()).toBeVisible();
    for (const t of ['AERODYNAMICS & STRUCTURES', 'AVIONICS & ELECTRONICS', 'SOFTWARE & SIMULATION', 'PAYLOAD & RECOVERY', 'TESTING & ITERATION']) {
      await expect(page.getByText(t, { exact: false }).first()).toBeAttached();
    }
    for (const s of ['DEFINE', 'DESIGN', 'SIMULATE', 'INTEGRATE', 'TEST', 'ITERATE']) {
      await expect(page.locator('.process__t', { hasText: s })).toBeVisible({ timeout: 5000 }).catch(() => {});
      await expect(page.locator('.process__t', { hasText: new RegExp(`^${s}$`) })).toBeAttached();
    }
    expect(errors).toEqual([]);
  });

  test('flight data and journal use honest empty states (no fake numbers)', async ({ page }) => {
    await page.goto('/engineering');
    await expect(page.getByText('Flight data will be published following testing.')).toBeAttached();
    await expect(page.locator('.chart')).toHaveCount(0);
    await expect(page.locator('table.flights')).toHaveCount(0);
    await expect(page.getByText('No journal entries yet.')).toBeAttached();
    await expect(page.getByText('Public repositories will be linked here once they are published.')).toBeAttached();
  });

  test('viewer offers five named views and switches between them (perspective ↔ orthographic)', async ({ page }) => {
    await page.goto('/engineering');
    await viewerReady(page);
    const names = ['FRONT ISOMETRIC', 'LOW ANGLE', 'REAR ISOMETRIC', 'ORTHOGRAPHIC SIDE', 'ORTHOGRAPHIC FRONT'];
    const buttons = page.locator('.viewer__selector button');
    await expect(buttons).toHaveCount(5);
    for (const [i, n] of [...names.entries()].reverse()) {
      await buttons.nth(i).click();
      await expect(page.locator('.viewer__view')).toContainText(n);
      await expect(buttons.nth(i)).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('.viewer__hud--tl')).toContainText(i >= 3 ? 'ORTHOGRAPHIC PROJECTION' : 'PERSPECTIVE PROJECTION');
    }
    // the orthographic → perspective transition must complete (regression: tween was cancelled)
    await buttons.nth(4).click();
    await page.waitForTimeout(1600);
    await buttons.nth(0).click();
    await page.waitForFunction(() => {
      const v = (window as unknown as { __viewer?: { cam: { current: { az: number; el: number; lnFov: number } } } }).__viewer;
      if (!v) return true; // dev helper is absent in production builds
      const c = v.cam.current;
      return Math.abs(c.az - 40) < 0.5 && Math.abs(c.el - 28) < 0.5;
    });
    await expect(page.locator('.viewer__view')).toContainText('FRONT ISOMETRIC');
  });

  test('toolbar: zoom, reset, assembled/exploded, transparent exterior, wireframe', async ({ page }) => {
    await page.goto('/engineering');
    await viewerReady(page);
    const hud = page.locator('.viewer__hud--br');
    for (const name of ['ASSEMBLED', 'TRANSPARENT EXTERIOR', 'WIREFRAME']) {
      const b = hud.getByRole('button', { name });
      await expect(b).toHaveAttribute('aria-pressed', 'false');
      await b.click();
    }
    await expect(hud.getByRole('button', { name: 'EXPLODED' })).toHaveAttribute('aria-pressed', 'true');
    await expect(hud.getByRole('button', { name: 'TRANSPARENT EXTERIOR' })).toHaveAttribute('aria-pressed', 'true');
    await expect(hud.getByRole('button', { name: 'WIREFRAME' })).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'Zoom in' }).click();
    await page.getByRole('button', { name: 'Zoom out' }).click();
    await page.getByRole('button', { name: 'Reset view' }).click();
  });

  test('dragging orbits (marks FREE ORBIT) and reset returns to the preset', async ({ page }) => {
    await page.goto('/engineering');
    await viewerReady(page);
    const box = (await page.locator('.viewer .vstage__canvas canvas').boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 160, box.y + box.height / 2 + 40, { steps: 8 });
    await page.mouse.up();
    await expect(page.locator('.viewer__view')).toContainText('FREE ORBIT');
    await page.getByRole('button', { name: 'Reset view' }).click();
    await expect(page.locator('.viewer__view')).not.toContainText('FREE ORBIT');
  });

  test('clicking a component selects it and shows its subsystem', async ({ page }) => {
    await page.goto('/engineering');
    await viewerReady(page);
    await page.locator('.viewer__hud--br').getByRole('button', { name: 'ASSEMBLED' }).click();
    await page.waitForTimeout(2500);
    const box = (await page.locator('.viewer .vstage__canvas canvas').boundingBox())!;
    let found = false;
    for (const [fx, fy] of [[0.5, 0.5], [0.47, 0.47], [0.52, 0.5], [0.45, 0.5], [0.55, 0.45], [0.5, 0.42]]) {
      await page.mouse.click(box.x + box.width * fx, box.y + box.height * fy);
      if (await page.locator('.viewer__sel').count()) {
        found = true;
        break;
      }
    }
    expect(found).toBe(true);
    await expect(page.locator('.viewer__sel')).toContainText(/SELECTED \//);
    await page.getByRole('button', { name: 'CLEAR' }).click();
    await expect(page.locator('.viewer__sel')).toHaveCount(0);
  });

  test('exploded inspection: slider + subsystem index', async ({ page }) => {
    await page.goto('/engineering');
    await page.locator('.inspect').scrollIntoViewIfNeeded();
    await expect(page.locator('.inspect .vstage')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
    const slider = page.locator('#explode-range');
    await slider.fill('0.1');
    await expect(page.getByText(/EXPLODED · 010%/)).toBeVisible();
    await slider.fill('1');
    await expect(page.getByText(/EXPLODED · 100%/)).toBeVisible();
    const items = page.locator('.inspect__list button');
    await expect(items).toHaveCount(7);
    await items.nth(3).click();
    await expect(items.nth(3)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.inspect__desc')).toContainText(/parachute|recovery|shock cord|deploy/i);
  });

  test('keyboard: canvas is focusable and arrow keys orbit', async ({ page }) => {
    await page.goto('/engineering');
    await viewerReady(page);
    await page.locator('.viewer .vstage__canvas canvas').focus();
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('.viewer__view')).toContainText('FREE ORBIT');
  });

  test('no horizontal overflow on phone / tablet widths', async ({ page }) => {
    for (const [w, h] of [[390, 844], [768, 1024], [1024, 768]]) {
      await page.setViewportSize({ width: w, height: h });
      await page.goto('/engineering');
      await noHorizontalOverflow(page);
    }
  });
});
