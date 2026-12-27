import { expect, test } from '@playwright/test';
import { projects } from './content';

projects.forEach((project, i) => {
  const next = projects[(i + 1) % projects.length];

  test(`${project.name} page`, async ({ page }) => {
    await page.goto(`/projects/${project.slug}/`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(project.name);
    await expect(page.getByRole('heading', { level: 2 }).first()).toBeVisible();
    for (const name of ['Why it exists', 'How I built it', 'The trade-off', 'How it’s tested', 'Where it stands']) {
      await expect(page.getByRole('heading', { level: 2, name })).toBeVisible();
    }
    for (const fact of [project.role, project.status]) {
      expect(fact).not.toBe('');
      await expect(page.locator('.facts')).toContainText(fact);
    }
    await expect(page.getByRole('contentinfo').getByRole('link', { name: next.name })).toHaveAttribute('href', `/projects/${next.slug}/`);
    for (const img of await page.locator('main img').all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
    }
  });

  test(`${project.name} shows only the links and pictures it has`, async ({ page }) => {
    await page.goto(`/projects/${project.slug}/`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(project.name);
    const links = await page.locator('main a').evaluateAll((all) => all.map((a) => a.getAttribute('href')));
    expect(links).toEqual(project.links);
    await expect(page.getByRole('region', { name: 'More screenshots' })).toHaveCount(project.morePictures ? 1 : 0);
  });
});

test('unknown address shows the 404 page', async ({ page }) => {
  const response = await page.goto('/nope/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('main').getByRole('link')).toHaveAttribute('href', '/#work');
});
