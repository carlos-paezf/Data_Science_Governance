// Verificaciones generalizadas para todas las clases publicadas en curso.js (Fase 3A).
// Complementan las pruebas específicas de la Clase 01 sin reemplazarlas.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { pathToFileURL } from 'node:url';
import { test, expect, norm, registry } from './helpers.js';

const ROOT = new URL('../../', import.meta.url);
const ctx = vm.createContext({});
ctx.window = ctx;
vm.runInContext(readFileSync(new URL('curso.js', ROOT), 'utf8'), ctx);
const PUBLISHED = ctx.AcademicCourse.classes.filter(c => c.status === 'published');
const deckPath = c => `${c.base}presentacion.html`;
const label = (i, n) => `${String(i + 1).padStart(2, '0')} / ${n}`;

async function open(page, c, query = '') {
  await page.goto(`${deckPath(c)}${query}`);
  await page.locator('#count').waitFor();
  await page.waitForFunction(() => Boolean(window.AcademicPresentation && window.AcademicPresentation.current));
}

for (const c of PUBLISHED) {
  test.describe(`Clase ${c.id}`, () => {
    test(`MC-01 · clase ${c.id}: todas las diapositivas navegan con títulos de config`, async ({ page }) => {
      await open(page, c);
      const data = await registry(page, c.id);
      const n = data.slides.length;
      for (let i = 0; i < n; i++) {
        await expect(page.locator('#count')).toHaveText(label(i, n));
        expect(norm(await page.locator('.slide.active').getAttribute('data-title'))).toBe(norm(data.slides[i].title));
        if (i < n - 1) await page.keyboard.press('ArrowRight');
      }
      await expect(page.locator('#next')).toBeDisabled();
    });

    test(`MC-02 · clase ${c.id}: cada ampliación abre con sus pestañas, contenido y sin desbordes`, async ({ page }) => {
      await open(page, c);
      const data = await registry(page, c.id);
      const problems = [];
      for (let i = 0; i < data.slides.length; i++) {
        const exp = data.expansions[data.slides[i].id];
        await page.keyboard.press('n');
        const dialog = page.locator('#notes');
        await expect(dialog).toBeVisible();
        if (norm(await dialog.locator('.expansion-head h2').innerText()) !== norm(data.slides[i].title)) problems.push(`#${i + 1}: título`);
        const tabs = dialog.getByRole('tab');
        const count = await tabs.count();
        if (exp.kind === 'academic' && count !== 3) problems.push(`#${i + 1}: ${count} pestañas`);
        for (let t = 0; t < count; t++) {
          await tabs.nth(t).click();
          const body = dialog.locator('.expansion-body');
          if (!(await body.innerText()).trim()) problems.push(`#${i + 1}/${t}: vacío`);
          const m = await body.evaluate(e => ({ s: e.scrollWidth, c: e.clientWidth }));
          if (m.s > m.c) problems.push(`#${i + 1}/${t}: desborde ${m.s}>${m.c}`);
        }
        const guide = dialog.locator('.expansion-links a[href*="#page="]');
        if (exp.guide && !(await guide.count())) problems.push(`#${i + 1}: sin enlace a página de la guía`);
        await page.keyboard.press('Escape');
        await expect(dialog).toBeHidden();
        if (i < data.slides.length - 1) await page.keyboard.press('ArrowRight');
      }
      expect(problems).toEqual([]);
    });

    test(`MC-03 · clase ${c.id}: modo Estudio recorre todos los temas y la autoevaluación responde`, async ({ page }) => {
      const first = await (async () => { await open(page, c); return registry(page, c.id); })();
      for (const topic of first.topics) {
        await page.goto(`${deckPath(c)}?modo=estudio&tema=${topic.id}`);
        const view = page.locator('.study-view');
        await expect(view).toBeVisible();
        await expect(view.locator('.study-nav button[aria-current="true"]')).toContainText(topic.name);
        const q = first.questions.find(x => x.topic === topic.id);
        if (!q) continue;
        const card = view.locator('.quiz-card').first();
        await card.scrollIntoViewIfNeeded();
        await card.locator('.quiz-option').nth(q.answer).click();
        await expect(card.locator('.quiz-option').nth(q.answer)).toHaveClass(/correct/);
      }
    });

    test(`MC-04 · clase ${c.id}: enlaces profundos de diapositiva, ampliación y tema`, async ({ page }) => {
      await open(page, c);
      const data = await registry(page, c.id);
      // Diapositiva académica central (las ampliaciones administrativas, como la del descanso, no tienen pestaña de repaso).
      const academic = data.slides.filter(s => (data.expansions[s.id] || {}).kind === 'academic');
      const target = academic[Math.floor(academic.length / 2)];
      await open(page, c, `?diapositiva=${target.id}&ampliacion=1`);
      await expect(page.locator('#notes')).toBeVisible();
      await expect(page.locator('#notes .expansion-head h2')).toHaveText(new RegExp(norm(target.title).slice(0, 12).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));      // La pestaña pedida con ?seccion= se abre y se conserva en la URL; al cambiar de pestaña, la URL la sigue.
      await open(page, c, `?diapositiva=${target.id}&ampliacion=1&seccion=repaso`);
      await expect(page.locator('#notes [role="tab"][data-section="repaso"]')).toHaveAttribute('aria-selected', 'true');
      await expect.poll(() => new URL(page.url()).searchParams.get('seccion')).toBe('repaso');
      await page.locator('#notes [role="tab"][data-section="aplicacion"]').click();
      await expect.poll(() => new URL(page.url()).searchParams.get('seccion')).toBe('aplicacion');
      await page.keyboard.press('Escape');
      await expect.poll(() => new URL(page.url()).searchParams.get('seccion')).toBeNull();
    });

    test(`MC-05 · clase ${c.id}: la guía PDF y el laboratorio existen`, async ({ page, request }) => {
      await open(page, c);
      const data = await registry(page, c.id);
      for (const href of [data.guide.pdf, data.lab.href]) {
        const res = await request.get(`${c.base}${href}`);
        expect(res.status(), href).toBe(200);
      }
    });
  });
}

test.describe('Varias clases', () => {
  test.skip(PUBLISHED.length < 2, 'requiere al menos dos clases publicadas');

  test('MC-10 · contadores y progreso son independientes entre clases', async ({ page }) => {
    const [a, b] = PUBLISHED;
    await page.clock.install({ time: new Date('2026-12-21T09:00:00') });
    await open(page, a);
    await page.keyboard.press('t');
    await page.locator('#timerDialog').getByRole('button', { name: 'Iniciar' }).first().click();
    await page.clock.fastForward(60_000);
    await page.keyboard.press('Escape');
    await page.goto(`${deckPath(a)}?modo=estudio`);
    await page.getByRole('button', { name: 'Marcar tema como estudiado' }).click();
    await open(page, b);
    const keys = await page.evaluate(() => Object.keys(localStorage).sort());
    expect(keys.some(k => k === `academic-progress:v1:${a.id}`)).toBe(true);
    const progB = await page.evaluate(id => JSON.parse(localStorage.getItem(`academic-progress:v1:${id}`) || '{"studied":[]}').studied, b.id);
    expect(progB).toEqual([]);
    const dataB = await registry(page, b.id);
    await expect(page.locator('.v3-timers button').first()).toContainText(`${dataB.presentationMinutes}:00`);
    const timerA = await page.evaluate(id => JSON.parse(localStorage.getItem(`academic-timer:v1:${id}:presentacion`)), a.id);
    expect(timerA.running).toBe(true);
    const timerB = await page.evaluate(id => localStorage.getItem(`academic-timer:v1:${id}:presentacion`), b.id);
    expect(timerB === null || JSON.parse(timerB).running === false).toBe(true);
  });

  test('MC-11 · biblioteca: filtro por clase, conceptos de ambas clases y relaciones entre clases', async ({ page }) => {
    await page.goto('biblioteca/index.html');
    await page.locator('body[data-ready="true"]').waitFor();
    const counts = {};
    for (const c of PUBLISHED) {
      await page.goto(`biblioteca/index.html?clase=${c.id}&tipo=concept`);
      await page.locator('body[data-ready="true"]').waitFor();
      counts[c.id] = await page.locator('#results article').count();
      expect(counts[c.id], `conceptos de la clase ${c.id}`).toBeGreaterThan(0);
      const others = await page.locator('#results').innerText();
      for (const o of PUBLISHED.filter(x => x.id !== c.id)) expect(others).not.toContain(`Clase ${o.id} ·`);
    }
    // Relación entre clases: algún concepto de una clase posterior enlaza a uno de la primera.
    const cross = await page.evaluate(ids => {
      const all = ids.map(id => window.AcademicRegistry.get(id));
      const owner = new Map(all.flatMap((d, i) => d.concepts.map(x => [x.id, ids[i]])));
      for (let i = 1; i < all.length; i++) for (const k of all[i].concepts) for (const r of k.related || []) if (owner.get(r) && owner.get(r) !== ids[i]) return { from: k.id, to: r };
      return null;
    }, PUBLISHED.map(c => c.id));
    expect(cross, 'relación entre conceptos de clases distintas').not.toBeNull();
    await page.goto(`biblioteca/index.html?concepto=${cross.from}`);
    const link = page.locator(`#detail .related a[href*="concepto=${cross.to}"]`).first();
    await expect(link).toBeVisible();
    await link.click();
    await expect.poll(() => new URL(page.url()).searchParams.get('concepto')).toBe(cross.to);
    await expect(page.locator('#detail')).toBeVisible();
  });

  test('MC-12 · glosario y búsqueda incluyen términos de todas las clases publicadas', async ({ page }) => {
    await page.goto('biblioteca/glosario.html');
    await page.locator('body[data-ready="true"]').waitFor();
    const ids = await page.evaluate(list => list.map(id => window.AcademicRegistry.get(id).concepts[0].id), PUBLISHED.map(c => c.id));
    for (const id of ids) {
      await page.goto(`biblioteca/glosario.html?termino=${id}`);
      await page.locator('body[data-ready="true"]').waitFor();
      await expect(page.locator(`#termino-${id}, [id="${id}"], dt.highlight`).first()).toBeVisible();
    }
  });
});

test.describe('file://', () => {
  test('MC-20 · portal y presentaciones funcionan abiertos como archivos locales', async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(pathToFileURL(new URL('index.html', ROOT).pathname.replace(/^\/([A-Za-z]:)/, '$1')).href);
    await expect(page.locator('body[data-ready="true"]')).toBeAttached();
    for (const c of PUBLISHED) await expect(page.locator(`#clase-${c.id}`)).toHaveClass(/published/);
    // Bajo file:// un directorio no abre su index.html: los enlaces a recursos apuntan al archivo.
    for (const c of PUBLISHED) {
      const href = await page.locator(`#clase-${c.id}`).getByRole('link', { name: 'Recursos' }).getAttribute('href');
      expect(href).toBe(`${c.base}recursos/index.html`);
    }
    await page.locator(`#clase-${PUBLISHED[PUBLISHED.length - 1].id}`).getByRole('link', { name: 'Recursos' }).click();
    await expect(page.locator('h1').first()).toBeVisible();
    expect(page.url()).toMatch(/recursos\/index\.html$/);
    for (const c of PUBLISHED) {
      await page.goto(new URL(deckPath(c), ROOT).href);
      await page.waitForFunction(() => Boolean(window.AcademicPresentation && window.AcademicPresentation.current));
      await page.keyboard.press('ArrowRight');
      await expect(page.locator('#count')).toContainText('02 /');
      await page.keyboard.press('n');
      await expect(page.locator('#notes')).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
});
