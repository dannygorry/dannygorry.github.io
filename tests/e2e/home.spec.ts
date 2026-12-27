import { expect, test } from '@playwright/test';
import { site } from '../../src/data/site';
import { projects } from './content';

test('every project is linked with JavaScript off', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  for (const { slug } of projects) await expect(page.locator(`#work a[href="/projects/${slug}/"]`)).toBeVisible();
});

test('contact links are exactly the ones filled in', async ({ page }) => {
  await page.goto('/');
  const links = await page.locator('#contact a').evaluateAll((all) => all.map((a) => a.getAttribute('href')));
  const filledIn = [site.email && `mailto:${site.email}`, site.github, site.linkedin].filter(Boolean);
  expect(links).toEqual(filledIn);
});

test('the Discord username is shown as text to copy', async ({ page }) => {
  test.skip(!site.discord, 'no Discord username filled in');
  await page.goto('/');
  await expect(page.locator('#contact')).toContainText(`I’m ‘${site.discord}’ on Discord`);
});

test('the About section shows every detail filled in', async ({ page }) => {
  await page.goto('/');
  const about = page.locator('#about');
  await expect(about.getByRole('heading')).toBeVisible();
  for (const detail of [site.city, site.job, site.studied, site.openTo, site.next, ...(site.story ?? [])]) if (detail) await expect(about).toContainText(detail);
});
