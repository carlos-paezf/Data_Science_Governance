// Regresiones de la revisión adversarial: datos de clase ausentes (ADV-02) y progreso en varias pestañas (ADV-01).
import { test as base, expect } from '@playwright/test';
import { P01, openDeck } from './helpers.js';

const blockFile = (page, file) => page.route(`**/clases/01/${file}`, route => route.abort());
// Fase 4 (OPT-03): cada página carga solo su perfil de datos; se bloquea cada archivo que esa página usa.
const pages = [
  ['portal', 'index.html', ['config.js']],
  ['progreso', 'progreso.html', ['config.js', 'preguntas.js']],
  ['biblioteca', 'biblioteca/index.html', ['config.js', 'conocimiento.js']],
  ['glosario', 'biblioteca/glosario.html', ['config.js', 'conocimiento.js']]
];

for (const [name, url, files] of pages) {
  for (const file of files) {
    base(`ADV-02 · sin ${file}, ${name} avisa y no lanza errores`, async ({ page }) => {
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await blockFile(page, file);
      await page.goto(url);
      const notice = name === 'portal' ? page.locator('#clase-01 .notice') : page.locator('[role=alert]').first();
      await expect(notice).toBeVisible();
      expect(errors).toEqual([]);
    });
  }
}

base('ADV-02 · el portal no depende de conocimiento.js: sin él la clase 01 sigue disponible y no se solicita', async ({ page }) => {
  const requested = [];
  page.on('request', r => { if (r.url().includes('/clases/01/conocimiento.js')) requested.push(r.url()); });
  await blockFile(page, 'conocimiento.js');
  await page.goto('index.html');
  await expect(page.locator('#clase-01 .links a').first()).toBeVisible();
  await expect(page.locator('#clase-01 .notice')).toHaveCount(0);
  expect(requested).toEqual([]);
});

base('ADV-02 · sin config.js la presentación sigue navegable y avisa', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await blockFile(page, 'config.js');
  await page.goto(P01);
  await expect(page.locator('.academic-load-error')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#count')).toContainText('02');
  expect(errors).toEqual([]);
});

base('ADV-01 · un reinicio en otra pestaña no se deshace al seguir estudiando', async ({ context }) => {
  const a = await context.newPage();
  await openDeck(a, '?modo=estudio&tema=fund');
  await a.getByRole('button', { name: 'Marcar tema como estudiado' }).click();
  await expect.poll(() => a.evaluate(() => JSON.parse(localStorage.getItem('academic-progress:v1:01')).studied)).toEqual(['fund']);
  const b = await context.newPage();
  await b.goto('progreso.html');
  b.on('dialog', d => d.accept());
  await b.getByRole('button', { name: /Reiniciar.*(Clase )?01/i }).first().click();
  await expect.poll(() => b.evaluate(() => JSON.parse(localStorage.getItem('academic-progress:v1:01') || '{"studied":[]}').studied)).toEqual([]);
  await a.bringToFront();
  await a.locator('.study-nav button').nth(1).click();
  const studied = await a.evaluate(() => JSON.parse(localStorage.getItem('academic-progress:v1:01')).studied);
  expect(studied).toEqual([]);
});
