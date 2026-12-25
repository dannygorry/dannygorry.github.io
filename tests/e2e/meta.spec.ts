import { expect, test } from '@playwright/test';
import { site } from '../../src/data/site';
import { paths, projects } from './content';

test('pages have link previews', async ({ page, request }) => {
  const [project] = projects;
  const address = `/projects/${project.slug}/`;
  await page.goto(address);
  await expect(page).toHaveTitle(`${project.name} | ${site.name}`);
  const picture = page.locator('meta[property="og:image"]');
  await expect(picture).toHaveAttribute('content', /^https:\/\/.+\/.+/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`^https://[^/]+${address}$`));

  for (const path of [address, '/']) {
    await page.goto(path);
    const file = new URL((await picture.getAttribute('content'))!).pathname;
    expect((await request.get(file)).status()).toBe(200);
  }
});

test('the tab icon and sitemap exist', async ({ page, request }) => {
  await page.goto('/');
  const icon = await page.locator('link[rel="icon"]').getAttribute('href', { timeout: 3000 });
  expect((await request.get(icon!)).status()).toBe(200);
  const sitemap = await (await request.get('/sitemap-0.xml')).text();
  expect(sitemap.match(/<loc>/g)).toHaveLength(paths.length);
});
