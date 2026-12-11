import { defineConfig } from '@playwright/test';

const PORT = 4173;
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORT}/Data_Science_Governance/`,
    // Usa Chrome instalado si existe; en CI se instala Chromium de Playwright.
    ...(process.env.CI ? {} : { channel: 'chrome' }),
    viewport: { width: 1280, height: 720 },
  },
  webServer: { command: `node tests/support/server.mjs`, url: `http://localhost:${PORT}/Data_Science_Governance/index.html`, reuseExistingServer: !process.env.CI, env: { PORT: String(PORT) } },
});
