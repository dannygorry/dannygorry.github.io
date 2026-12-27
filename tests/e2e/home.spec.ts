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

test('who I am, and how to reach me, come first', async ({ page }) => {
  await page.goto('/');
  const start = page.locator('[data-view="start"]');
  for (const detail of [site.person, site.job, site.city!]) await expect(start).toContainText(detail);
  await expect(start.getByText(site.person)).toBeInViewport();
  const links = await start.locator('a').evaluateAll((all) => all.map((a) => a.getAttribute('href')));
  expect(links).toEqual([site.email && `mailto:${site.email}`, site.github, site.linkedin].filter(Boolean));
});

test('the day job comes before the projects, and leads to its own page', async ({ page }) => {
  await page.goto('/');
  const order = await page.locator('main > section').evaluateAll((all) => all.map((section) => section.id));
  expect(order.indexOf('experience')).toBe(1);
  const band = page.locator('#experience');
  for (const { name, text } of site.atWork) {
    await expect(band.getByRole('heading', { name })).toBeVisible();
    await expect(band).toContainText(text);
  }
  await band.getByRole('link').click();
  await expect(page).toHaveURL(/\/experience\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('main')).toContainText(site.job);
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

test('what I offer is listed, with links to projects that show it', async ({ page }) => {
  await page.goto('/');
  const offers = page.locator('#services article');
  await expect(offers).toHaveCount(site.services?.length ?? 0);
  for (const [i, { name, text, seen }] of (site.services ?? []).entries()) {
    await expect(offers.nth(i).getByRole('heading')).toHaveText(name);
    await expect(offers.nth(i)).toContainText(text);
    const links = await offers.nth(i).locator('a').evaluateAll((all) => all.map((a) => a.getAttribute('href')));
    expect(links).toEqual((seen ?? []).map((slug) => `/projects/${slug}/`));
  }
});
