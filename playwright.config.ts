import { existsSync } from 'node:fs';
import { defineConfig } from '@playwright/test';

const installed = '/opt/pw-browsers/chromium';
const launchOptions = existsSync(installed) ? { executablePath: installed } : {};
const url = 'http://localhost:4399';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // GitHub's machines draw the octopus without a graphics card. More browsers at once,
  // or shorter waits, make the tests fail there at random.
  workers: process.env.CI ? 2 : '100%',
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: 'list',
  use: { baseURL: url, launchOptions, actionTimeout: 15_000 },
  webServer: { command: 'npm run preview -- --port 4399 --ignore-lock', url, reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'phone', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
});
