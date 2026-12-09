import { defineConfig, devices } from '@playwright/test';

/**
 * Las pruebas corren contra el build estático (out/) servido por
 * scripts/serve-out.mjs, que es lo mismo que se despliega en Cloudflare.
 * Usa el Chrome del sistema (CHROME_PATH) o el navegador de Playwright si
 * se instaló con `pnpm test:install`.
 */
const PORT = Number(process.env.PORT || 3031);
const executablePath = process.env.CHROME_PATH || '/usr/bin/google-chrome';

export default defineConfig({
  testDir: './tests',
  timeout: 45_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
    launchOptions: { executablePath },
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    { name: 'mobile', use: { ...devices['Pixel 7'], launchOptions: { executablePath } } },
  ],
  webServer: {
    command: `node scripts/serve-out.mjs --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
  },
});
