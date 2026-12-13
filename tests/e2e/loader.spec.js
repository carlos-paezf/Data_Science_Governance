// Fase 4 · OPT-03/OPT-04: perfiles de carga, concurrencia con orden, deduplicación, fallos y reintento.
import { test, expect } from './helpers.js';

const dataRequests = page => {
  const seen = [];
  page.on('response', r => { const u = new URL(r.url()); if (/\/clases\/\d+\/[^/]+\.js$/.test(u.pathname)) seen.push({ path: u.pathname, status: r.status(), size: r.headers()['content-length'] }); });
  return seen;
};

test('LOAD-01 · el portal solo pide config.js de cada clase publicada y queda por debajo de 100 KB', async ({ page }) => {
  const seen = dataRequests(page);
  const bodies = [];
  page.on('response', async r => { if (/\/clases\/\d+\/[^/]+\.js$/.test(new URL(r.url()).pathname)) bodies.push((await r.body()).length); });
  await page.goto('index.html');
  await expect(page.locator('body[data-ready="true"]')).toHaveCount(1);
  const published = await page.evaluate(() => AcademicCourse.classes.filter(c => c.status === 'published').length);
  expect(seen.map(s => s.path.split('/').pop()).every(f => f === 'config.js')).toBe(true);
  expect(seen.length).toBe(published);
  const total = bodies.reduce((a, b) => a + b, 0);
  expect(total).toBeLessThanOrEqual(100 * 1024);
  // Los accesos y el progreso siguen presentes.
  await expect(page.locator('#classes article.published .links a')).toHaveCount(published * 6);
  await expect(page.locator('[id^="progress-"]')).toHaveCount(published);
});

test('LOAD-02 · cargas repetidas no duplican solicitudes ni registros', async ({ page }) => {
  const seen = dataRequests(page);
  await page.goto('biblioteca/index.html');
  await page.locator('#status').waitFor();
  const r = await page.evaluate(async () => {
    const count = () => AcademicRegistry.all().reduce((a, c) => a + (c.concepts || []).length + (c.topics || []).length + (c.slides || []).length, 0);
    const before = count();
    await Promise.all([AcademicLoader.loadPublished('../', { profile: 'biblioteca' }), AcademicLoader.loadPublished('../', { profile: 'biblioteca' })]);
    await AcademicLoader.loadPublished('../', { profile: 'glosario' });
    return { before, after: count(), errors: AcademicRegistry.all().flatMap(c => AcademicRegistry.validate(c)).filter(e => e.includes('id duplicado')) };
  });
  expect(r.after).toBe(r.before);
  expect(r.errors).toEqual([]);
  const paths = seen.map(s => s.path);
  expect(new Set(paths).size).toBe(paths.length);
  expect(paths.some(p => p.endsWith('preguntas.js'))).toBe(false);
});

test('LOAD-03 · un fallo excluye la clase con aviso y un reintento posterior la recupera', async ({ page, problems }) => {
  let fail = true;
  await page.route('**/clases/02/temas.js', route => fail ? route.abort() : route.continue());
  await page.goto('biblioteca/index.html');
  await expect(page.locator('.notice[role="alert"]')).toContainText('clases/02/temas.js');
  const first = await page.evaluate(() => AcademicLoader.loadPublished('../', { profile: 'biblioteca' }).then(r => r.classes.map(c => c.id)));
  expect(first).not.toContain('02');
  fail = false;
  const second = await page.evaluate(() => AcademicLoader.loadPublished('../', { profile: 'biblioteca' }).then(r => ({ ids: r.classes.map(c => c.id), failures: r.failures })));
  expect(second.ids).toContain('02');
  expect(second.failures).toEqual([]);
  // Solo se admite el error de red provocado a propósito para clases/02/temas.js.
  const esperado = x => /clases\/02\/temas\.js/.test(x) && /ERR_FAILED|Failed to load resource/.test(x);
  expect(problems.filter(esperado).length).toBeGreaterThan(0);
  problems.splice(0, problems.length, ...problems.filter(x => !esperado(x)));
});

test('LOAD-04 · el orden de ejecución sigue el manifiesto aunque las descargas sean concurrentes', async ({ page }) => {
  // Se retrasa config.js de la clase 01: si la ejecución no respetara el orden, temas.js se ejecutaría antes.
  await page.route('**/clases/01/config.js', async route => { await new Promise(r => setTimeout(r, 400)); await route.continue(); });
  await page.addInitScript(() => {
    window.__orden = [];
    Object.defineProperty(window, 'AcademicRegistry', {
      configurable: true,
      set(v) { const orig = v.define; v.define = (id, part) => { window.__orden.push(`${id}:${Object.keys(part).join(',')}`); return orig(id, part); }; Object.defineProperty(window, 'AcademicRegistry', { value: v, writable: true, configurable: true }); },
      get() { return undefined; }
    });
  });
  await page.goto('biblioteca/index.html');
  await page.locator('#status').waitFor();
  const orden = await page.evaluate(() => window.__orden.filter(x => x.startsWith('01:')));
  expect(orden[0]).toContain('title');
});

test('LOAD-05 · el repaso muestra el mapa antes del banco y luego las preguntas completas', async ({ page }) => {
  await page.goto('repaso.html');
  await expect(page.locator('body[data-ready="true"]')).toHaveCount(1);
  const r = await page.evaluate(async () => {
    const n = () => AcademicRegistry.all().reduce((a, c) => a + (c.questions || []).length, 0);
    const shown = n();
    await AcademicLoader.loadPublished('', { profile: 'completo' });
    return { shown, total: n() };
  });
  expect(r.shown).toBeGreaterThan(0);
  expect(r.shown).toBe(r.total);
  await expect(page.locator('#preguntas-estado')).toContainText(`de ${r.total} preguntas`);
});
