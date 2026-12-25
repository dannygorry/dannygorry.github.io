import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { paths } from './content';

for (const path of paths) {
  test(`${path} never scrolls sideways`, async ({ page }) => {
    for (const width of [360, 390, 820, 1440, 2560]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    }
  });

  test(`${path} passes accessibility checks`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });

  test(`${path} is self-contained and finished`, async ({ page }) => {
    const outside: string[] = [];
    page.on('request', (request) => {
      if (!/^(http:\/\/localhost|data:)/.test(request.url())) outside.push(request.url());
    });
    await page.goto(path, { waitUntil: 'networkidle' });
    expect(outside).toEqual([]);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.locator('body').innerText()).not.toMatch(/\[[A-Z][^\]]+\]|Your Name|Project (one|two)/);
  });
}
