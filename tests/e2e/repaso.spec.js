// RF-C05-13 · Repaso global: mapa de las cinco clases, accesos y autoevaluación formativa filtrable que
// reutiliza el banco de cada clase y registra los intentos en el progreso de su propia clase.
import { test, expect } from './helpers.js';

const ready = page => page.locator('body[data-ready="true"]').waitFor();
const published = page => page.evaluate(() => window.AcademicCourse.classes.filter(c => c.status === 'published').map(c => c.id));

test('REP-01 · mapa con todas las clases del curso y accesos solo para las publicadas', async ({ page }) => {
  await page.goto('repaso.html');
  await ready(page);
  const ids = await page.evaluate(() => window.AcademicCourse.classes.map(c => c.id));
  await expect(page.locator('.review-node')).toHaveCount(ids.length);
  for (const id of await published(page)) {
    const sec = page.locator(`#clase-${id}`);
    await expect(sec.getByRole('link', { name: 'Modo Estudio' })).toHaveAttribute('href', `clases/${id}/presentacion.html?modo=estudio`);
    expect(await sec.locator('.review-essentials dt').count()).toBeGreaterThanOrEqual(6);
    expect(await sec.locator('.review-links a', { hasText: 'Ampliación' }).count()).toBeGreaterThanOrEqual(3);
  }
});

test('REP-02 · filtro por clase y tema muestra solo esas preguntas y respeta la cantidad', async ({ page }) => {
  await page.goto('repaso.html');
  await ready(page);
  await page.locator('#f-clase').selectOption('03');
  await page.locator('#f-cantidad').selectOption('0');
  const total03 = await page.evaluate(() => window.AcademicRegistry.get('03').questions.length);
  await expect(page.locator('#preguntas .quiz-card')).toHaveCount(total03);
  const topic = await page.locator('#f-tema option').nth(1).getAttribute('value');
  await page.locator('#f-tema').selectOption(topic);
  const [cid, tid] = topic.split(':');
  const n = await page.evaluate(([c, t]) => window.AcademicRegistry.get(c).questions.filter(q => q.topic === t).length, [cid, tid]);
  await expect(page.locator('#preguntas .quiz-card')).toHaveCount(n);
  await expect(page.locator('#preguntas-estado')).toContainText(`${n} de ${n}`);
});

test('REP-03 · responder registra el intento solo en el progreso de la clase de la pregunta', async ({ page }) => {
  await page.goto('repaso.html?clase=02');
  await ready(page);
  const card = page.locator('#preguntas .quiz-card').first();
  await card.locator('.quiz-option').first().click();
  await expect(card.locator('.quiz-feedback')).toBeVisible();
  const qid = await page.evaluate(() => window.AcademicRegistry.get('02').questions[0].id);
  const state = await page.evaluate(() => Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)])));
  const holders = Object.entries(state).filter(([, v]) => v.includes(qid)).map(([k]) => k);
  expect(holders).toEqual([expect.stringMatching(/02$/)]);
});

test('REP-04 · navegación por teclado: los filtros y las opciones son alcanzables y operables', async ({ page }) => {
  await page.goto('repaso.html?clase=01');
  await ready(page);
  await page.locator('#f-cantidad').focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('#integradoras')).toBeFocused();
  const opt = page.locator('#preguntas .quiz-card').first().locator('.quiz-option').first();
  await opt.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#preguntas .quiz-card').first().locator('.quiz-feedback')).toBeVisible();
});

test.describe('REP-05 · móvil 390×844', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  test('sin desbordamiento horizontal', async ({ page }) => {
    await page.goto('repaso.html');
    await ready(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
});

test('REP-05 · «Todas» pinta por lotes sin perder ni reordenar preguntas; un cambio de filtro cancela los lotes pendientes (OPT-09)', async ({ page }) => {
  await page.goto('repaso.html');
  await ready(page);
  const ids = await page.evaluate(() => window.AcademicCourse.classes.filter(c => c.status === 'published')
    .flatMap(c => window.AcademicRegistry.get(c.id).questions.map(q => q.id)));
  expect(ids.length).toBeGreaterThan(40);
  await page.locator('#f-cantidad').selectOption('0');
  await expect(page.locator('#preguntas .quiz-card')).toHaveCount(ids.length);
  await expect(page.locator('#preguntas')).not.toHaveAttribute('data-quiz-pending', /.*/);
  expect(await page.locator('#preguntas .quiz-card').evaluateAll(n => n.map(c => c.dataset.questionId))).toEqual(ids);
  const prompts = await page.locator('#preguntas .quiz-prompt').evaluateAll(n => n.map(p => p.textContent));
  prompts.forEach((t, i) => expect(t.startsWith(`${i + 1}. `)).toBe(true));
  // Cambiar la clase mientras quedan lotes: solo quedan las preguntas de la nueva selección.
  const n03 = await page.evaluate(() => window.AcademicRegistry.get('03').questions.length);
  await page.evaluate(() => { const s = document.getElementById('f-clase'); s.value = ''; s.dispatchEvent(new Event('change')); s.value = '03'; s.dispatchEvent(new Event('change')); });
  await expect(page.locator('#preguntas .quiz-card')).toHaveCount(n03);
  await page.waitForTimeout(300);
  await expect(page.locator('#preguntas .quiz-card')).toHaveCount(n03);
});
