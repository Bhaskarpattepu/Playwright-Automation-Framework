import { defineConfig, devices } from '@playwright/test';
import { resolve } from 'node:path';
import { getEnvironment } from './config/environments';

const isTestCommand = process.argv.some((argument, index) => index > 1 && argument === 'test');
if (isTestCommand) {
  require('./scripts/ensure-test-environment.cjs').ensureTestEnvironment();
}

const environment = getEnvironment();
const authFile = resolve(__dirname, 'auth', 'storageStates', 'user.json');

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  failOnFlakyTests: Boolean(process.env.CI),
  workers: process.env.CI ? 1 : 3,
  timeout: 30_000,
  expect: { timeout: 10_000 },
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
    ['allure-playwright', { resultsDir: 'allure-results', detail: true }],
  ],
  use: {
    baseURL: `${environment.uiBaseUrl.replace(/\/$/, '')}/`,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'setup',
      testMatch: '**/auth.setup.ts',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'chromium',
      dependencies: ['setup'],
      testIgnore: 'api/**/*.spec.ts',
      use: { ...devices['Desktop Chrome'], storageState: authFile },
    },
    {
      name: 'firefox',
      dependencies: ['setup'],
      testIgnore: 'api/**/*.spec.ts',
      use: { ...devices['Desktop Firefox'], storageState: authFile },
    },
    {
      name: 'webkit',
      dependencies: ['setup'],
      testIgnore: 'api/**/*.spec.ts',
      use: { ...devices['Desktop Safari'], storageState: authFile },
    },
    {
      name: 'api',
      testMatch: 'api/**/*.spec.ts',
      dependencies: ['setup'],
      use: {},
    },
  ],
});
