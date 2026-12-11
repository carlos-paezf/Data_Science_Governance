// Utilidades compartidas de la suite E2E. El sitio se sirve bajo /Data_Science_Governance/.
import { test as base, expect } from '@playwright/test';

export { expect };
export const PREFIX = '/Data_Science_Governance/';
export const P01 = 'clases/01/presentacion.html';
export const P99 = 'tests/fixtures/clase-99/presentacion.html';
export const TOTAL = 24;

/** Fixture: cualquier pageerror o console.error (salvo favicon) hace fallar el test (punto 35). */
export const test = base.extend({
  problems: async ({}, use) => { await use([]); },
  page: async ({ page, problems }, use) => {
    page.on('pageerror', error => problems.push(`pageerror: ${error.message}`));
    page.on('console', message => {
      if (message.type() !== 'error') return;
      if (/favicon/i.test(message.location().url || '') || /favicon/i.test(message.text())) return;
      problems.push(`console.error: ${message.text()} (${message.location().url || ''})`);
    });
    await use(page);
    expect(problems, 'Errores de consola o de página').toEqual([]);
  }
});

/** Normaliza un título: quita <br> y espacios repetidos. */
export const norm = s => String(s ?? '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

/** Lee el registro de una clase en la página actual. */
// Número de conceptos de todas las clases publicadas cargadas en la página (biblioteca, glosario).
export const publishedConceptCount = page => page.evaluate(() => window.AcademicCourse.classes.filter(c => c.status === 'published').reduce((n, c) => n + ((window.AcademicRegistry.get(c.id) || {}).concepts || []).length, 0));
export const registry = (page, id = '01') => page.evaluate(classId => JSON.parse(JSON.stringify(window.AcademicRegistry.get(classId))), id);

/** Abre la presentación de la clase 01 y espera a que el motor esté montado. */
export async function openDeck(page, query = '', path = P01) {
  await page.goto(`${path}${query}`);
  await page.locator('#count').waitFor();
  await page.waitForFunction(() => Boolean(window.AcademicPresentation && window.AcademicPresentation.current));
}

/** Congela el reloj de la página: solo avanza con page.clock.fastForward/runFor. Debe llamarse antes de goto. */
export async function installClock(page) {
  const start = new Date('2026-12-14T09:00:00');
  await page.clock.install({ time: start });
}
export async function freezeClock(page) {
  await page.clock.pauseAt(new Date('2026-12-14T09:00:10'));
}

export const slideLabel = (i, n = TOTAL) => `${String(i + 1).padStart(2, '0')} / ${n}`;

/** Lee las claves de localStorage con un prefijo. */
export const storageKeys = (page, prefix = '') => page.evaluate(p => Object.keys(localStorage).filter(k => k.startsWith(p)).sort(), prefix);
export const storageJson = (page, key) => page.evaluate(k => { const v = localStorage.getItem(k); return v == null ? null : JSON.parse(v); }, key);

/** Texto plano de los botones del HUD de contadores. */
export const hud = page => page.locator('.v3-timers button');

/** Abre una ampliación con la tecla n y devuelve el diálogo. */
export async function openNotes(page) {
  await page.keyboard.press('n');
  const dialog = page.locator('#notes');
  await expect(dialog).toBeVisible();
  return dialog;
}

/** Comprueba que el documento no tiene desbordamiento horizontal. */
export const horizontalOverflow = page => page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
