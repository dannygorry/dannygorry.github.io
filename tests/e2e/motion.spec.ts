import { expect, test, type Page } from '@playwright/test';
import { projects } from './content';

/** A picture of the left arm and head only, so label changes don't count. */
async function look(page: Page) {
  const box = (await page.locator('[data-stage]').boundingBox())!;
  return page.screenshot({
    clip: { x: box.x + box.width * 0.05, y: box.y + box.height * 0.27, width: box.width * 0.5, height: box.height * 0.25 },
  });
}

async function open(page: Page) {
  await page.goto('/');
  await page.locator('[data-stage]').scrollIntoViewIfNeeded();
  await expect(page.locator('[data-stage][data-live]')).toBeVisible();
}

test('the octopus moves', async ({ page }) => {
  await open(page);
  const before = await look(page);
  await expect.poll(async () => (await look(page)).equals(before)).toBe(false);
});

test('it holds still with reduced motion, even if switched on later', async ({ page }) => {
  await open(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  let still = await look(page);
  await expect(async () => {
    const before = still;
    await page.waitForTimeout(800);
    still = await look(page);
    expect(still.equals(before)).toBe(true);
  }).toPass({ timeout: 15_000 });

  // Picking still works, and still shows which arm is held.
  await page.locator('[data-arm="1"]').click();
  await expect(page.locator('[data-stage]')).toHaveAttribute('data-held', '1');
  await page.locator('[data-stage]').scrollIntoViewIfNeeded();
  await expect.poll(async () => (await look(page)).equals(still)).toBe(false);
});

test('it stops drawing altogether once motion is reduced', async ({ page }) => {
  await page.addInitScript(() => {
    const draw = WebGL2RenderingContext.prototype.drawElements;
    Object.assign(window, { drawn: 0 });
    WebGL2RenderingContext.prototype.drawElements = function (...args) {
      (window as unknown as { drawn: number }).drawn++;
      draw.apply(this, args);
    };
  });
  const drawn = () => page.evaluate(() => (window as unknown as { drawn: number }).drawn);
  await open(page);
  await expect.poll(drawn).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(async () => {
    const before = await drawn();
    await page.waitForTimeout(1000);
    expect(await drawn()).toBe(before);
  }).toPass({ timeout: 15_000 });
});

test('a still octopus shows when the browser cannot animate it', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto('/');
  const picture = page.getByRole('img', { name: /^An octopus holding/ });
  await expect(picture).toBeVisible();
  await expect.poll(() => picture.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  await page.getByRole('button', { name: projects[0].label }).click();
  await expect(page.locator('[data-panel]').getByRole('heading', { name: projects[0].name })).toBeVisible();
});

test('two arms reach over the main picture without getting in the way', async ({ page }) => {
  await page.goto(`/projects/${projects[0].slug}/`);
  const arms = page.locator('[data-reach] img');
  await expect(arms).toHaveCount(2);
  for (const arm of await arms.all()) {
    await expect(arm).toBeVisible();
    await expect.poll(() => arm.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
    await expect(arm).toHaveAttribute('alt', '');
    await expect(arm).toHaveCSS('pointer-events', 'none');
  }
});
