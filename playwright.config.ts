import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['json', { outputFile: 'test-results/results.json' }],
    ['junit', { outputFile: 'test-results/results.xml' }],
  ],
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10000,
    navigationTimeout: 30000,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'Mobile Safari',
      use: { ...devdevices['iPhone 12'] },
    },
    {
      name: 'Desktop Chrome - RTL',
      use: {
        ...devices['Desktop Chrome'],
        locale: 'he-IL',
        viewport: { width: 1280, height: 720 },
      },
    },
  },
  expect: {
    toHaveScreenshot: {
      maxDiffPixels: 100,
      threshold: 0.2,
    },
    toHaveScreenshot: {
      maxDiffPixelRatio: 0.01,
    },
  },
  timeout: 60000,
  expect: {
    timeout: 10000,
  },
  outputDir: 'test-results',
  snapshotDir: 'tests/snapshots',
  snapshotPathTemplate: '{testFileDir}/__snapshots__/{testFileName}.{arg}{ext}',
  updateSnapshots: 'missing',
  snapshotSuffix: '',
  forbidOnly: !!process.env.CI,
  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['json', { outputFile: 'test-results/results.json' }],
    ['junit', { outputFile: 'test-results/results.xml' }],
  ],
});