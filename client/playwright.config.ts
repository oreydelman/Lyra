import { defineConfig, devices } from '@playwright/test';

import { E2E_PORTS } from './e2e/stack/ports.mjs';

// Auth journeys on a small phone (360x640, the size Or named), Hebrew and right to left.
export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.spec.ts',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  use: {
    baseURL: `http://localhost:${E2E_PORTS.app}`,
    ...devices['Pixel 5'],
    viewport: { width: 360, height: 640 },
    locale: 'he-IL',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'mobile-chromium', use: { browserName: 'chromium' } }],
  webServer: {
    command: 'node e2e/stack/start-stack.mjs',
    url: `http://localhost:${E2E_PORTS.app}`,
    timeout: 180_000,
    reuseExistingServer: !process.env.CI,
    stdout: 'ignore',
    stderr: 'pipe',
  },
});
