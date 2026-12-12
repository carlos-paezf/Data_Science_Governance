// RT-C04-01 · Regresión del defecto móvil (Fase 3C). Emulación real de teléfono: isMobile + táctil.
// Causa raíz corregida en shared/presentation/deck.js: la escala usaba innerWidth, que en móvil crece con
// el contenido desbordado del escenario de 1280 px; ahora usa el bloque contenedor inicial (clientWidth).
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { test, expect, registry } from './helpers.js';

const ROOT = new URL('../../', import.meta.url);
const ctx = vm.createContext({});
ctx.window = ctx;
vm.runInContext(readFileSync(new URL('curso.js', ROOT), 'utf8'), ctx);
const PUBLISHED = ctx.AcademicCourse.classes.filter(c => c.status === 'published');

async function open(page, c, query = '') {
  await page.goto(`${c.base}presentacion.html${query}`);
  await page.locator('#count').waitFor();
  await page.waitForFunction(() => Boolean(window.AcademicPresentation && window.AcademicPresentation.current));
}
const widths = page => page.evaluate(() => ({
  inner: innerWidth, client: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth,
  scale: Number(getComputedStyle(document.getElementById('stage')).getPropertyValue('--scale'))
}));

test.describe('móvil real 390×844', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  for (const c of PUBLISHED) {
    test(`MOV-01 · clase ${c.id}: presentación sin ensanchar la página y con 16:9 conservado`, async ({ page }) => {
      await open(page, c);
      const w = await widths(page);
      expect(w.inner, 'innerWidth no debe crecer por el escenario').toBe(390);
      expect(w.scroll).toBeLessThanOrEqual(390);
      expect(w.scale).toBeCloseTo(390 / 1280, 3);
      const box = await page.locator('#stage').boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(-0.5);
      expect(box.x + box.width).toBeLessThanOrEqual(390.5);
      expect(box.width / box.height).toBeCloseTo(16 / 9, 2);
      // Los controles de navegación quedan dentro de la pantalla.
      const next = await page.locator('#next').boundingBox();
      expect(next.x + next.width).toBeLessThanOrEqual(390.5);
    });

    test(`MOV-02 · clase ${c.id}: modo Estudio legible y sin desbordamiento horizontal`, async ({ page }) => {
      await open(page, c, '?modo=estudio');
      await expect(page.locator('.study-view')).toBeVisible();
      const topics = (await registry(page, c.id)).topics.map(t => t.id);
      for (const t of topics) {
        await page.goto(`${c.base}presentacion.html?modo=estudio&tema=${t}`);
        await expect(page.locator('.study-view')).toBeVisible();
        const r = await page.evaluate(() => {
          const view = document.querySelector('.study-view');
          const content = view.querySelector('.study-content');
          const W = document.documentElement.clientWidth;
          // Elementos visibles que salen de la pantalla fuera de un contenedor con desplazamiento propio.
          const scrolls = el => { for (let p = el.parentElement; p && p !== view; p = p.parentElement) { const s = getComputedStyle(p); if (/(auto|scroll)/.test(s.overflowX) && p.scrollWidth > p.clientWidth) return true; } return false; };
          const fuera = [...content.querySelectorAll('*')].filter(el => { const b = el.getBoundingClientRect(); return b.width && b.right > W + 1 && !scrolls(el); }).map(el => el.tagName + '.' + el.className).slice(0, 5);
          return { inner: innerWidth, doc: document.documentElement.scrollWidth, view: view.scrollWidth, viewClient: view.clientWidth, contentW: content.getBoundingClientRect().width, fuera };
        });
        expect(r.inner, `tema ${t}`).toBe(390);
        expect(r.doc, `tema ${t}`).toBeLessThanOrEqual(390);
        expect(r.view, `tema ${t}`).toBeLessThanOrEqual(r.viewClient);
        expect(r.contentW, `tema ${t}: el texto usa el ancho disponible`).toBeGreaterThan(300);
        expect(r.fuera, `tema ${t}`).toEqual([]);
      }
    });

    test(`MOV-03 · clase ${c.id}: cada ampliación se lee completa en el teléfono`, async ({ page }) => {
      await open(page, c);
      const data = await registry(page, c.id);
      const ids = data.slides.filter(s => data.expansions && data.expansions[s.id]).map(s => s.id);
      expect(ids.length).toBeGreaterThan(0);
      for (const id of ids) {
        await page.goto(`${c.base}presentacion.html?diapositiva=${id}&ampliacion=1`);
        const panel = page.locator('#notes .modal');
        await expect(panel).toBeVisible();
        const r = await panel.evaluate(m => {
          const W = document.documentElement.clientWidth;
          const scrolls = el => { for (let p = el.parentElement; p && p !== m; p = p.parentElement) { const s = getComputedStyle(p); if (/(auto|scroll)/.test(s.overflowX) && p.scrollWidth > p.clientWidth) return true; } return false; };
          const fuera = [...m.querySelectorAll('*')].filter(el => { const b = el.getBoundingClientRect(); return b.width && b.right > W + 1 && !scrolls(el); }).map(el => el.tagName + '.' + el.className).slice(0, 5);
          return { inner: innerWidth, doc: document.documentElement.scrollWidth, w: m.scrollWidth, cw: m.clientWidth, fuera };
        });
        expect(r.inner, id).toBe(390);
        expect(r.doc, id).toBeLessThanOrEqual(390);
        expect(r.w, id).toBeLessThanOrEqual(r.cw);
        expect(r.fuera, id).toEqual([]);
      }
    });
  }
});

// Fase 4 · OPT-02: el mismo criterio de MOV-02 en teléfonos más estrechos. Defecto original: en Linux
// (Liberation Mono) un literal con espacios seguidos dejaba espacios «colgando» fuera de la línea (pre-wrap).
for (const W of [320, 360]) {
  test.describe(`móvil real ${W}×800 · modo Estudio`, () => {
    test.use({ viewport: { width: W, height: 800 }, isMobile: true, hasTouch: true });
    for (const c of PUBLISHED) {
      test(`MOV-05 · ${W} px · clase ${c.id}: cada tema del modo Estudio sin desbordamiento`, async ({ page }) => {
        await open(page, c, '?modo=estudio');
        const topics = (await registry(page, c.id)).topics.map(t => t.id);
        for (const t of topics) {
          await page.goto(`${c.base}presentacion.html?modo=estudio&tema=${t}`);
          await expect(page.locator('.study-view')).toBeVisible();
          const r = await page.evaluate(() => {
            const view = document.querySelector('.study-view');
            const content = view.querySelector('.study-content');
            const W = document.documentElement.clientWidth;
            const scrolls = el => { for (let p = el.parentElement; p && p !== view; p = p.parentElement) { const s = getComputedStyle(p); if (/(auto|scroll)/.test(s.overflowX) && p.scrollWidth > p.clientWidth) return true; } return false; };
            const fuera = [...content.querySelectorAll('*')].filter(el => { const b = el.getBoundingClientRect(); return b.width && b.right > W + 1 && !scrolls(el); }).map(el => el.tagName + '.' + el.className).slice(0, 5);
            return { inner: innerWidth, doc: document.documentElement.scrollWidth, view: view.scrollWidth, viewClient: view.clientWidth, contentW: content.getBoundingClientRect().width, fuera };
          });
          expect(r.inner, `tema ${t}`).toBe(W);
          expect(r.doc, `tema ${t}`).toBeLessThanOrEqual(W);
          expect(r.view, `tema ${t}`).toBeLessThanOrEqual(r.viewClient);
          expect(r.contentW, `tema ${t}: el texto usa el ancho disponible`).toBeGreaterThan(W - 70);
          expect(r.fuera, `tema ${t}`).toEqual([]);
        }
      });
    }
  });
}

test.describe('código con espacios seguidos (OPT-02)', () => {
  test.use({ viewport: { width: 320, height: 800 }, isMobile: true, hasTouch: true });
  test('MOV-06 · los espacios de un literal no cuelgan fuera de la línea y el texto se conserva', async ({ page }) => {
    await open(page, PUBLISHED[0], '?modo=estudio');
    const r = await page.evaluate(() => {
      const literal = 'print("\\noriginal' + ' '.repeat(80) + '->", h)';
      const host = document.createElement('figure');
      host.className = 'block-code';
      host.style.width = '300px';
      host.innerHTML = '<div class="codebox"><pre class="editor-code"></pre></div>';
      document.querySelector('.study-content').append(host);
      const pre = host.querySelector('pre');
      pre.innerHTML = window.AcademicCode.rows(literal, 'python');
      const line = pre.querySelector('.line-content');
      const lim = line.getBoundingClientRect().right + 0.5;
      const fuera = [...line.querySelectorAll('*')].filter(el => el.getBoundingClientRect().right > lim).length;
      return { fuera, texto: line.textContent === literal, ws: getComputedStyle(line).whiteSpace };
    });
    expect(r.fuera, 'elementos del literal fuera de la línea').toBe(0);
    expect(r.texto, 'el texto del código (copia y selección) no cambia').toBe(true);
    expect(r.ws).toBe('break-spaces');
  });
});

test.describe('escritorio', () => {
  for (const [w, h] of [[1280, 720], [1366, 768], [1920, 1080]]) {
    test(`MOV-04 · ${w}×${h}: la escala del escenario no cambia`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await open(page, PUBLISHED[PUBLISHED.length - 1]);
      const r = await widths(page);
      expect(r.scale).toBeCloseTo(Math.min(w / 1280, h / 720), 3);
      expect(r.scroll).toBeLessThanOrEqual(w);
    });
  }
});
