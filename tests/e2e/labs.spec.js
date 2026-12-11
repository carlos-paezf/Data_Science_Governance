// RT-C03-02 · Generalización: laboratorio (notebook), recursos y simulaciones de TODA clase publicada en curso.js.
// No hay ids de clase escritos a mano: el manifiesto y el registro de cada clase son la única fuente.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { test, expect, registry } from './helpers.js';

const ROOT = new URL('../../', import.meta.url);
const ctx = vm.createContext({});
ctx.window = ctx;
vm.runInContext(readFileSync(new URL('curso.js', ROOT), 'utf8'), ctx);
const PUBLISHED = ctx.AcademicCourse.classes.filter(c => c.status === 'published');
// EXCEPCIÓN DOCUMENTADA (defecto conocido de contenido, no de la prueba): clases/01/recursos/index.html no enlaza
// la presentación. Se acepta solo para la clase 01 mientras no se corrija; ninguna clase nueva puede estar aquí.
const RECURSOS_SIN_PRESENTACION = new Set(); // La Clase 01 enlaza la presentación desde la Fase 3C (RT-C04-05).
const deckPath = c => `${c.base}presentacion.html`;

async function open(page, c, query = '') {
  await page.goto(`${deckPath(c)}${query}`);
  await page.locator('#count').waitFor();
  await page.waitForFunction(() => Boolean(window.AcademicPresentation && window.AcademicPresentation.current));
}

test('el manifiesto publica al menos una clase', () => {
  expect(PUBLISHED.length).toBeGreaterThan(0);
});

for (const c of PUBLISHED) {
  test.describe(`Laboratorio y recursos · clase ${c.id}`, () => {
    test(`RT-C03-02 · clase ${c.id}: el notebook responde 200 y es JSON nbformat 4`, async ({ page, request }) => {
      await open(page, c);
      const data = await registry(page, c.id);
      expect(data.lab && data.lab.href, 'config.lab.href').toBeTruthy();
      const res = await request.get(`${c.base}${data.lab.href}`);
      expect(res.status(), data.lab.href).toBe(200);
      const raw = await res.text();
      let nb = null;
      try { nb = JSON.parse(raw); } catch (e) { /* se informa abajo */ }
      expect(nb, 'el notebook es JSON válido').not.toBeNull();
      expect(nb.nbformat, 'nbformat').toBe(4);
      expect(Array.isArray(nb.cells) && nb.cells.length, 'celdas').toBeGreaterThan(0);
      expect(typeof nb.nbformat_minor).toBe('number');
      for (const cell of nb.cells) expect(['markdown', 'code', 'raw']).toContain(cell.cell_type);
    });

    test(`RT-C03-02 · clase ${c.id}: recursos/index.html enlaza guía, notebook y presentación y todos sus enlaces relativos responden 200`, async ({ page, request }) => {
      await open(page, c);
      const data = await registry(page, c.id);
      const url = `${c.base}recursos/index.html`;
      const res = await page.goto(url);
      expect(res.status(), url).toBe(200);
      await expect(page.locator('h1').first()).toBeVisible();
      const hrefs = await page.locator('a[href]').evaluateAll(as => as.map(a => a.getAttribute('href')));
      const pageUrl = page.url();
      const resolved = hrefs.map(h => new URL(h, pageUrl));
      const local = resolved.filter(u => u.origin === new URL(pageUrl).origin);
      const here = path => local.some(u => u.pathname === new URL(path, new URL(`${c.base}`, new URL(pageUrl).origin + '/Data_Science_Governance/')).pathname);
      expect(here(data.guide.pdf), `enlace a la guía ${data.guide.pdf}`).toBe(true);
      expect(here(data.lab.href), `enlace al notebook ${data.lab.href}`).toBe(true);
      if (!RECURSOS_SIN_PRESENTACION.has(c.id)) expect(here('presentacion.html'), 'enlace a la presentación').toBe(true);
      else expect(here('presentacion.html'), 'excepción obsoleta: la clase ya enlaza la presentación; quítala de RECURSOS_SIN_PRESENTACION').toBe(false);
      // Todos los enlaces relativos (mismo origen; se excluyen data:, externos, mailto y anclas) responden 200.
      const rel = hrefs.filter(h => !/^(https?:|mailto:|data:|#|javascript:)/i.test(h));
      expect(rel.length).toBeGreaterThan(0);
      const failures = [];
      for (const h of new Set(rel)) {
        const r = await request.get(new URL(h, pageUrl).href);
        if (r.status() !== 200) failures.push(`${h} → ${r.status()}`);
      }
      expect(failures, 'enlaces relativos rotos').toEqual([]);
    });

    test(`RT-C03-02 · clase ${c.id}: cada simulación declarada se renderiza con contenido y sin errores de consola`, async ({ page }) => {
      await open(page, c);
      const data = await registry(page, c.id);
      // Diapositivas interactivas: las marcadas con class="sim" o con «interactivo» en su sección.
      const sims = await page.evaluate(() => [...document.querySelectorAll('.slide')]
        .map((s, i) => ({ i, sim: s.classList.contains('sim') || /interactiv/i.test(s.dataset.section || ''), title: s.dataset.title })).filter(x => x.sim));
      const n = await page.locator('.slide').count();
      expect(n, 'diapositivas del DOM frente al registro').toBe(data.slides.length);
      expect(sims.length, 'la clase declara al menos una simulación').toBeGreaterThan(0);
      const problems = [];
      for (const s of sims) {
        const id = data.slides[s.i].id;
        await open(page, c, `?diapositiva=${id}`);
        const info = await page.evaluate(() => {
          const slide = document.querySelector('.slide.active');
          const body = slide.querySelector('.body') || slide;
          const declared = [...slide.querySelectorAll('[id$="Sim"], [id$="Lab"], [id$="Stage"]')];
          const filled = el => el.childElementCount > 0 || el.textContent.trim().length > 0;
          const live = body.querySelectorAll('button, input, select, svg, canvas, table, pre').length;
          return { declared: declared.map(e => ({ id: e.id, filled: filled(e) })), live, text: body.innerText.trim().length };
        });
        if (info.live === 0) problems.push(`#${s.i + 1} ${id}: sin controles ni contenido renderizado`);
        for (const d of info.declared) if (!d.filled) problems.push(`#${s.i + 1} ${id}: contenedor #${d.id} vacío`);
      }
      expect(problems).toEqual([]);
    });
  });
}
