import { defineConfig, devices } from '@playwright/test';

const apiOrigin = 'http://127.0.0.1:5515';
const baseURL = 'http://127.0.0.1:3315';

export default defineConfig({
  testDir: './tests',
  workers: 1,
  timeout: 45_000,
  expect: { timeout: 12_000 },
  use: { baseURL, trace: 'retain-on-failure' },
  projects: [{
    name: 'chromium',
    use: { ...devices['Desktop Chrome'], ...(process.env.PLAYWRIGHT_CHANNEL && { channel: process.env.PLAYWRIGHT_CHANNEL }) },
  }],
  webServer: [
    {
      command: 'node scripts/serve-browser-fixture.js',
      cwd: '../backend',
      url: apiOrigin + '/api/health',
      timeout: 45_000,
      gracefulShutdown: { signal: 'SIGTERM', timeout: 5000 },
    },
    {
      command: 'npm run preview -- --host 127.0.0.1 --port 3315 --strictPort',
      env: { API_PROXY_TARGET: apiOrigin },
      url: baseURL,
    },
  ],
});
