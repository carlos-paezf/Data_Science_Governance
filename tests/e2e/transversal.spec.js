// RT-C05-01 y RT-C05-02 · Sugerencia de modo Estudio en pantallas pequeñas, indicador de contenido
// desplazable que refleja el estado real del contenedor, y grupos de la diapositiva 22 de la Clase 04
// distinguibles sin color. Componentes dueños: shared/presentation/academic.js y deck.js.
import { test, expect } from './helpers.js';

async function open(page, cls, query = '') {
  await page.goto(`clases/${cls}/presentacion.html${query}`);
  await page.locator('#count').waitFor();
  await page.waitForFunction(() => Boolean(window.AcademicPresentation && window.AcademicPresentation.current));
}

test.describe('RT-C05-01 · sugerencia de modo Estudio en teléfono', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('TRV-01 · aparece en la presentación, no fuerza el modo y abre Estudio a petición', async ({ page }) => {
    await open(page, '04');
    const hint = page.locator('.study-hint');
    await expect(hint).toBeVisible();
    await expect(page.locator('body')).not.toHaveClass(/study-open/);
    const box = await hint.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(390.5);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await hint.getByRole('button', { name: 'Abrir modo Estudio' }).click();
    await expect(page.locator('body')).toHaveClass(/study-open/);
    await expect(hint).toHaveCount(0);
  });

  test('TRV-02 · «Seguir en la presentación» la retira para el resto de la sesión', async ({ page }) => {
    await open(page, '03');
    await page.locator('.study-hint').getByRole('button', { name: 'Seguir en la presentación' }).click();
    await expect(page.locator('.study-hint')).toHaveCount(0);
    await page.reload();
    await page.locator('#count').waitFor();
    await expect(page.locator('.study-hint')).toHaveCount(0);
  });

  test('TRV-03 · no aparece al entrar directamente en modo Estudio', async ({ page }) => {
    await open(page, '02', '?modo=estudio');
    await expect(page.locator('.study-hint')).toHaveCount(0);
  });
});

test('TRV-04 · no aparece en escritorio (1280×720)', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await open(page, '04');
  await expect(page.locator('.study-hint')).toHaveCount(0);
});

test.describe('RT-C05-02 · indicador de contenido desplazable', () => {
  test.use({ viewport: { width: 1280, height: 720 } });

  test('TRV-05 · el código con más líneas que su altura lo indica y el indicador sigue al desplazamiento', async ({ page }) => {
    await open(page, '04', '?diapositiva=laboratorio-integracion');
    const code = page.locator('.slide.active #integrationLab .editor-code').first();
    await expect(code).toHaveAttribute('data-more', /bottom/);
    await expect(code).not.toHaveAttribute('data-more', /top/);
    const real = await code.evaluate(n => ({ sh: n.scrollHeight, ch: n.clientHeight }));
    expect(real.sh).toBeGreaterThan(real.ch);
    await code.evaluate(n => { n.scrollTop = n.scrollHeight; });
    await expect(code).toHaveAttribute('data-more', /top/);
    await expect(code).not.toHaveAttribute('data-more', /bottom/);
    // El indicador es visible: hay sombra interior y no oculta el contenido (sin overflow hidden añadido).
    const style = await code.evaluate(n => ({ shadow: getComputedStyle(n).boxShadow, oy: getComputedStyle(n).overflowY }));
    expect(style.shadow).not.toBe('none');
    expect(style.oy).toMatch(/auto|scroll/);
    // El contenedor sigue siendo alcanzable con teclado.
    expect(await code.getAttribute('tabindex')).toBe('0');
  });

  test('TRV-06 · un contenedor sin desbordamiento no muestra indicador', async ({ page }) => {
    await open(page, '04', '?diapositiva=claves-nulas');
    const blocks = page.locator('.slide.active .editor-code');
    const n = await blocks.count();
    expect(n).toBeGreaterThan(0);
    for (let i = 0; i < n; i++) {
      const b = blocks.nth(i);
      const fits = await b.evaluate(x => x.scrollHeight <= x.clientHeight + 1 && x.scrollWidth <= x.clientWidth + 1);
      if (fits) await expect(b).not.toHaveAttribute('data-more', /./);
    }
  });
});

test('TRV-07 · Clase 04, diapositiva 22: los grupos se distinguen por forma y etiqueta, no solo por color', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await open(page, '04', '?diapositiva=interpretar-grupos');
  const svg = page.locator('.slide.active svg.scatter');
  await expect(svg).toHaveAttribute('aria-label', /círculos.*cuadrados.*triángulos/);
  const counts = await svg.evaluate(s => ({
    circle: s.querySelectorAll('circle').length, rect: s.querySelectorAll('rect').length,
    tri: [...s.querySelectorAll('path')].filter(p => /Z$/.test(p.getAttribute('d'))).length,
    labels: [...s.querySelectorAll('text')].map(t => t.textContent).filter(t => /^c\d$/.test(t)).length
  }));
  expect(counts.circle + counts.rect + counts.tri).toBe(40);
  expect(counts.circle).toBeGreaterThan(0);
  expect(counts.rect).toBeGreaterThan(0);
  expect(counts.tri).toBeGreaterThan(0);
  expect(counts.labels).toBe(3);
  await expect(page.locator('.slide.active .grp .g')).toHaveCount(3);
  await expect(page.locator('.slide.active .grp .g').first()).toContainText('círculo');
});
