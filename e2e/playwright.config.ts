import { defineConfig } from '@playwright/test';

// Windows dev machines usually have Edge but not Chromium; CI installs Chromium.
const defaultChannel = process.platform === 'win32' ? 'msedge' : undefined;
const channel = process.env.PLAYWRIGHT_CHANNEL ?? defaultChannel;

export default defineConfig({
  testDir: '.',
  timeout: 30000,
  retries: process.env.CI ? 1 : 0,
  expect: {
    timeout: 10000,
  },
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://127.0.0.1:5173',
    ...(channel ? { channel } : {}),
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    locale: 'de-CH',
  },
  webServer: [
    {
      command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 5173',
      url: 'http://127.0.0.1:5173',
      reuseExistingServer: !process.env.CI,
      timeout: 120000,
    },
    {
      // The desktop companion's page in a normal browser (no Tauri shell).
      command: 'npm run companion:build && npm run companion:preview',
      url: 'http://127.0.0.1:5174',
      reuseExistingServer: !process.env.CI,
      timeout: 120000,
    },
  ],
});