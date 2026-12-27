import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const headline = (page: Page) => page.getByRole('heading', { level: 1 });
const title = (page: Page) => page.getByRole('heading', { name: 'Arms Full' });

async function at(page: Page, x: number, y: number) {
  const stage = page.locator('[data-stage]');
  await stage.scrollIntoViewIfNeeded();
  const box = (await stage.boundingBox())!;
  return { x: box.x + box.width * x, y: box.y + box.height * y };
}

async function poke(page: Page, times: number) {
  const head = await at(page, 0.5, 0.15);
  for (let i = 0; i < times; i++) await page.mouse.click(head.x, head.y);
}

/** Lifts the right arm for everything that falls, by pressing its number. */
async function playWell(page: Page) {
  await page.evaluate(() => {
    const catching = () => {
      for (const thing of document.querySelectorAll<HTMLElement>('[data-thing][data-ready]')) {
        dispatchEvent(new KeyboardEvent('keydown', { key: thing.dataset.thing!, bubbles: true }));
      }
      if (!('enough' in window)) requestAnimationFrame(catching);
    };
    catching();
  });
}

test.describe('the hidden game', () => {
  test('poking the head enough offers a game, and leaving it changes nothing', async ({ page }) => {
    await page.goto('/');
    await poke(page, 3);
    await expect(headline(page)).toBeVisible();
    await expect(title(page)).toBeHidden();
    await poke(page, 1);
    await expect(title(page)).toBeInViewport();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.getByRole('button', { name: 'Leave it alone' }).click();
    await expect(headline(page)).toBeVisible();
    await page.locator('[data-arm="1"]').click();
    await expect(page.locator('[data-stage]')).toHaveAttribute('data-held', '1');
  });

  test('catching scores, dropping three ends it, and the best score is remembered', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.type('arms');
    await page.getByRole('button', { name: 'Play' }).click();
    await expect(page.getByRole('button', { name: 'Play' })).toBeHidden();
    await playWell(page);
    const score = page.locator('[data-score]');
    await expect.poll(async () => Number(await score.innerText()), { timeout: 30_000 }).toBeGreaterThanOrEqual(3);
    await page.evaluate(() => Object.assign(window, { enough: true }));
    await expect(page.getByRole('button', { name: 'Play again' })).toBeVisible({ timeout: 40_000 });
    const best = Number(await score.innerText());
    expect(best).toBeGreaterThanOrEqual(3);
    await expect(page.locator('[data-panel]')).toContainText('Your best yet');
    await expect(page.locator('[data-thing]')).toHaveCount(0);
    await page.reload();
    await page.keyboard.type('arms');
    await expect(page.locator('[data-panel]')).toContainText(`Your best: ${best}`);
  });

  test('while playing, tapping an arm lifts it instead of opening its project', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.type('arms');
    await page.getByRole('button', { name: 'Play' }).click();
    const arm = await at(page, 0.11, 0.38);
    await page.mouse.move(arm.x, arm.y);
    await page.mouse.down();
    await expect(page.locator('[data-spot="1"]')).toHaveAttribute('data-up');
    await page.mouse.up();
    await expect(page.locator('[data-stage]')).not.toHaveAttribute('data-held');
    await page.keyboard.press('Escape');
    await expect(headline(page)).toBeVisible();
    await expect(page.locator('[data-thing], [data-spot]:visible')).toHaveCount(0);
  });

  test('a tap meant for the game does not open a project just after it ends', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.type('arms');
    await page.getByRole('button', { name: 'Play' }).click();
    await page.evaluate(
      () =>
        new Promise<void>((done) => {
          const stage = document.querySelector('[data-stage]')!;
          new MutationObserver(() => {
            if (stage.hasAttribute('data-playing')) return;
            document.querySelector<HTMLElement>('[data-arm="1"]')!.click();
            done();
          }).observe(stage, { attributeFilter: ['data-playing'] });
        }),
    );
    await expect(page.locator('[data-panel]')).toContainText('You caught 0.');
    await expect(page.locator('[data-stage]')).not.toHaveAttribute('data-held');
    // A moment later, arms open projects again.
    await expect(async () => {
      await page.locator('[data-arm="1"]').click();
      await expect(page.locator('[data-stage]')).toHaveAttribute('data-held', '1', { timeout: 200 });
    }).toPass();
  });

  test('if the game cannot load, the page carries on', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.route(/arms.*\.wasm/, (route) => route.abort());
    await page.goto('/');
    await poke(page, 5);
    await expect(headline(page)).toBeVisible();
    await page.locator('[data-arm="1"]').click();
    await expect(page.locator('[data-stage]')).toHaveAttribute('data-held', '1');
    expect(errors).toEqual([]);
  });

  test('nobody downloads it without finding it', async ({ page }) => {
    const files: string[] = [];
    page.on('request', (request) => files.push(request.url()));
    await page.goto('/', { waitUntil: 'networkidle' });
    expect(files.filter((url) => /wasm|game|ink/.test(url))).toEqual([]);
  });
});

test.describe('falling asleep', () => {
  test('it sleeps after a minute alone, and wakes when someone moves', async ({ page }) => {
    await page.clock.install();
    await page.goto('/');
    const stage = page.locator('[data-stage]');
    await expect(stage).toHaveAttribute('data-live');
    await page.clock.fastForward(50_000);
    await expect(stage).not.toHaveAttribute('data-asleep');
    await page.clock.fastForward(12_000);
    await expect(stage).toHaveAttribute('data-asleep');
    await page.mouse.move(40, 200);
    await expect(stage).not.toHaveAttribute('data-asleep');
  });
});

test.describe('ink', () => {
  test('holding down squirts ink, which clears by itself and picks nothing', async ({ page }) => {
    await page.goto('/');
    const arm = await at(page, 0.11, 0.38);
    await page.mouse.move(arm.x, arm.y);
    await page.mouse.down();
    await expect(page.locator('[data-ink]')).toBeAttached();
    await page.mouse.up();
    await expect(page.locator('[data-stage]')).not.toHaveAttribute('data-held');
    // The page underneath still works while the ink clears.
    await page.locator('[data-arm="1"]').click();
    await expect(page.locator('[data-stage]')).toHaveAttribute('data-held', '1');
    await expect(page.locator('[data-ink]')).toHaveCount(0);
  });

  test('a normal tap does not', async ({ page }) => {
    await page.goto('/');
    const arm = await at(page, 0.11, 0.38);
    await page.mouse.click(arm.x, arm.y);
    await expect(page.locator('[data-stage]')).toHaveAttribute('data-held', '1');
    await expect(page.locator('[data-ink]')).toHaveCount(0);
  });
});

test.describe('the crab', () => {
  test('it walks by now and then without widening the page', async ({ page }) => {
    await page.clock.install();
    await page.goto('/');
    const crab = page.locator('[data-crab]');
    await expect(page.locator('[data-stage]')).toHaveAttribute('data-live');
    await expect(crab).toBeHidden();
    await page.locator('[data-stage]').scrollIntoViewIfNeeded();
    await page.clock.fastForward(21_000);
    await expect(crab).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
});

test('people who ask for less motion get no sleeping, ink or crab', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install();
  await page.goto('/');
  await expect(page.locator('[data-stage]')).toHaveAttribute('data-live');
  await page.clock.fastForward(21_000);
  await expect(page.locator('[data-crab]')).toBeHidden();
  await page.clock.fastForward(60_000);
  await expect(page.locator('[data-stage]')).not.toHaveAttribute('data-asleep');
  const arm = await at(page, 0.11, 0.38);
  await page.mouse.move(arm.x, arm.y);
  await page.mouse.down();
  await page.clock.fastForward(1_000);
  await expect(page.locator('[data-ink]')).toHaveCount(0);
  await page.mouse.up();
  await expect(page.locator('[data-stage]')).toHaveAttribute('data-held', '1');
});

test('the lost page shows the octopus holding the wrong thing', async ({ page }) => {
  await page.goto('/nope/');
  await expect(page.getByRole('img', { name: 'An octopus shrugging, with a fish in one arm' })).toBeVisible();
  await expect(page.locator('[data-carried]')).toBeVisible();
  await expect(page.locator('main button')).toHaveCount(0);
  for (const width of [360, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
