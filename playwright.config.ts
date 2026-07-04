import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    baseURL: process.env.BASE_URL ?? 'https://test.com',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    // Assumes an authenticated session is provided via storageState in a real run,
    // since login/admin config are out of scope for this assignment.
    // storageState: 'auth/storageState.json',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
