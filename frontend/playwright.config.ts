import { defineConfig, devices } from '@playwright/test';

/** Tests the production builds of both apps in demo mode. Run `npm run build` in both folders first. */
const API = 'http://localhost:3101';
const SITE = 'http://localhost:4100';

export default defineConfig({
  testDir: 'e2e',
  timeout: 30_000,
  fullyParallel: true,
  workers: 4,
  reporter: 'list',
  use: { baseURL: SITE, channel: process.env['PW_CHANNEL'], trace: 'retain-on-failure' },
  projects: [{ name: 'desktop', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: 'npx next start -p 3101',
      cwd: '../backend',
      url: `${API}/api/v1/site`,
      env: { DEMO_MODE: 'true', DEMO_ADMIN_PASSWORD: 'e2e-password', SITE_URL: SITE },
    },
    {
      command: `npx wrangler dev --port 4100 --var API_URL:${API}`,
      url: `${SITE}/robots.txt`,
    },
  ],
});
