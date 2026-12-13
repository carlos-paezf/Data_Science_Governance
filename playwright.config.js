import { defineConfig } from '@playwright/test';

const PORT = 4173;
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  fullyParallel: false,
  // Fase 4 · OPT-12: 4 workers (por archivo) medidos en Linux/Docker: 1 → 9,2 min, 2 → 5,1 min, 4 → 4,0 y 3,9 min,
  // 331/331 sin fallos ni flaky en ambas repeticiones; sin retries. Los runners públicos de GitHub tienen 4 vCPU.
  workers: Number(process.env.PW_WORKERS) || 4,
  // En CI: informe HTML (artefacto ante fallos, con duración por prueba) y trazas solo de las pruebas que fallan.
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : [['list']],
  use: {
    baseURL: `http://localhost:${PORT}/Data_Science_Governance/`,
    // Usa Chrome instalado si existe; en CI se instala Chromium de Playwright.
    ...(process.env.CI ? {} : { channel: 'chrome' }),
    viewport: { width: 1280, height: 720 },
    trace: process.env.CI ? 'retain-on-failure' : 'off',
  },
  webServer: { command: `node tests/support/server.mjs`, url: `http://localhost:${PORT}/Data_Science_Governance/index.html`, reuseExistingServer: !process.env.CI, env: { PORT: String(PORT) } },
});
