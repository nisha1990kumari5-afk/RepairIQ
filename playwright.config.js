import { defineConfig, devices } from '@playwright/test';

/**
 * RepairIQ — Playwright mobile emulation tests.
 * Runs against the built single-file app served locally.
 * Mobile device emulation uses Playwright's built-in device descriptors
 * (iPhone 13, Pixel 7, iPad) so no Android/iOS SDK is needed.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? undefined : 1,
  reporter: 'list',

  // Serve the built dist/ folder for testing.
  webServer: {
    command: 'npx http-server dist -p 5173 -s',
    port: 5173,
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
  },

  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'iPhone 13',
      use: { ...devices['iPhone 13'], browserName: 'chromium' },
    },
    {
      name: 'Pixel 7',
      use: { ...devices['Pixel 7'], browserName: 'chromium' },
    },
    {
      name: 'iPad',
      use: { ...devices['iPad'], browserName: 'chromium' },
    },
    {
      name: 'Desktop Chrome',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
