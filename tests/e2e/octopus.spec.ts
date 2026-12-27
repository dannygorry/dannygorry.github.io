import { expect, test } from '@playwright/test';
import { armIsFree, projects } from './content';

const [first, second] = projects;

test('picking an arm shows that project', async ({ page }) => {
  await page.goto('/');
  const headline = await page.getByRole('heading', { level: 1 }).innerText();
  const label = page.getByRole('button', { name: first.label });
  await label.click();
  await expect(label).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-panel]').getByRole('heading', { name: first.name })).toBeInViewport();
  await expect(page.getByRole('link', { name: 'Open project' })).toHaveAttribute('href', `/projects/${first.slug}/`);
  await page.getByRole('button', { name: 'Put it down' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(headline);
  await expect(label).toHaveAttribute('aria-pressed', 'false');
  await expect(label).toBeFocused();
});

test('only one arm is held at a time, and pressing it again puts it down', async ({ page }) => {
  await page.goto('/');
  const panel = page.locator('[data-panel]');
  const one = page.getByRole('button', { name: first.label });
  const two = page.getByRole('button', { name: second.label });
  await one.click();
  await two.click();
  await expect(one).toHaveAttribute('aria-pressed', 'false');
  await expect(panel.getByRole('heading', { name: second.name })).toBeVisible();
  await expect(panel.getByRole('heading', { name: first.name })).toBeHidden();
  await two.click();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('the keyboard alone can pick an arm, open it and put it down', async ({ page }) => {
  await page.goto('/');
  const label = page.getByRole('button', { name: first.label });
  await label.focus();
  await page.keyboard.press('Enter');
  await expect(label).toHaveAttribute('aria-pressed', 'true');
  const open = page.getByRole('link', { name: 'Open project' });
  await open.focus();
  await expect(open).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Put it down' })).toBeFocused();
  await page.keyboard.press('Space');
  await expect(label).toBeFocused();
  await expect(label).toHaveAttribute('aria-pressed', 'false');
});

test('the free arm leads to contact', async ({ page }) => {
  test.skip(!armIsFree, 'every arm is holding a project');
  await page.goto('/');
  await page.getByRole('button', { name: 'Free arm' }).click();
  await expect(page.getByRole('link', { name: 'Get in touch' })).toHaveAttribute('href', '#contact');
});

test('clicking an arm itself picks it, and clicking the head does nothing', async ({ page }) => {
  await page.goto('/');
  const stage = page.locator('[data-stage]');
  const box = (await stage.boundingBox())!;
  const at = (x: number, y: number) => ({ position: { x: box.width * x, y: box.height * y } });
  await stage.click(at(0.5, 0.15));
  await expect(stage).not.toHaveAttribute('data-held');
  await stage.click(at(0.11, 0.38));
  await expect(stage).toHaveAttribute('data-held', '1');
  await expect(page.locator('[data-arm="1"]')).toHaveAttribute('aria-pressed', 'true');
  await stage.click(at(0.31, 0.75));
  await expect(stage).toHaveAttribute('data-held', '3');
});

test('labels never overlap or leave the screen', async ({ page }) => {
  for (const width of [360, 390, 820, 1440, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.locator('[data-arm="6"]')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const boxes = await page.locator('[data-arm]').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()));
    expect(boxes).toHaveLength(6);
    boxes.forEach((p, i) => {
      expect(p.left).toBeGreaterThanOrEqual(0);
      expect(p.right).toBeLessThanOrEqual(width);
      boxes.slice(i + 1).forEach((q) => {
        expect(p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom).toBe(false);
      });
    });
  }
});

test('no dead buttons with JavaScript off', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto('/');
  await expect(page.locator('[data-arm]')).toHaveCount(6);
  await expect(page.getByRole('button')).toHaveCount(0);
});
