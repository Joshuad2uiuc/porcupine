import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright E2E Test Configuration
 *
 * See https://playwright.dev/docs/test-configuration
 */

// Test timeout constants
const TEST_TIMEOUT_SECONDS = 30;
const TEST_TIMEOUT_MS = TEST_TIMEOUT_SECONDS * 1000;
const WEB_SERVER_TIMEOUT_SECONDS = 120;
const WEB_SERVER_TIMEOUT_MS = WEB_SERVER_TIMEOUT_SECONDS * 1000;

export default defineConfig({
  // Look for e2e tests in the e2e directory (separate from unit/smoke tests)
  testDir: './e2e',

  // Run tests in files matching these patterns
  testMatch: '**/*.e2e.ts',

  // Maximum time one test can run for
  timeout: TEST_TIMEOUT_MS,

  // Test artifacts
  outputDir: 'test-results',

  // Run tests in parallel
  fullyParallel: true,

  // Fail the build on CI if you accidentally left test.only in the source code
  forbidOnly: Boolean(process.env.CI),

  // Retry on CI only
  retries: process.env.CI ? 2 : 0,

  // Reporter to use
  reporter: process.env.CI ? 'github' : 'html',

  // Shared settings for all projects
  use: {
    // Base URL for the app
    baseURL: 'http://localhost:3000',

    // Collect trace on failure
    trace: 'on-first-retry',

    // Screenshot on failure
    screenshot: 'only-on-failure',
  },

  // Configure projects for major browsers
  // Note: Only using Chromium for now. To add Firefox/Webkit, run: npx playwright install
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    // Uncomment these after running: npx playwright install
    // {
    //   name: 'firefox',
    //   use: { ...devices['Desktop Firefox'] },
    // },
    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'] },
    // },
  ],

  // Run local dev server before starting tests
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: WEB_SERVER_TIMEOUT_MS,
  },
});
