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

// Fase 4B · RC-02 (D-01): el fin del descanso se anuncia por aria-live en todas las clases, también en la 01.
test.describe('TRV-08 · el descanso anuncia su fin en las cinco clases', () => {
  for (const cls of ['01', '02', '03', '04', '05']) {
    test(`clase ${cls}`, async ({ page }) => {
      await page.clock.install({ time: new Date('2026-12-14T09:00:00') });
      await open(page, cls, '?diapositiva=descanso');
      const live = page.locator('.slide.active #timerLive');
      await expect(live).toHaveAttribute('aria-live', 'polite');
      await expect(live).toHaveText('');
      // Oculta visualmente, presente para lectores de pantalla.
      expect(await live.evaluate(n => n.getBoundingClientRect().width <= 1)).toBe(true);
      await page.locator('.slide.active #timerStart').click();
      await page.clock.runFor(601000);
      await expect(page.locator('.slide.active #timerDisplay')).toHaveText('00:00');
      await expect(live).toHaveText('Descanso terminado');
      await page.locator('.slide.active #timerReset').click();
      await expect(live).toHaveText('');
    });
  }
});

// Fase 4B · RC-03: el pre-calentado de la diapositiva siguiente solo toca cachés del navegador.
test('TRV-09 · el pre-calentado no deja clases, no muestra diapositivas ni cambia estado o progreso', async ({ page }) => {
  await open(page, '04');
  // Cuenta las veces que una diapositiva recibe .prewarm (se añade y retira en la misma tarea; el observador lo registra).
  await page.evaluate(() => {
    window.__prewarmSeen = new Set();
    new MutationObserver(list => list.forEach(m => { if (m.target.classList.contains('prewarm') || (m.oldValue || '').includes('prewarm')) window.__prewarmSeen.add(m.target.dataset.id); }))
      .observe(document.querySelector('.deck') || document.body, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
  });
  // Los contadores de tema se inician al navegar (control automático por tema); aquí se compara el resto del estado.
  const before = await page.evaluate(() => JSON.stringify(Object.keys(localStorage).filter(k => !k.startsWith('academic-timer:')).sort().map(k => [k, localStorage.getItem(k)])));
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight'); // diapositiva 4: la siguiente (5) es el simulador de JOIN
  await page.waitForTimeout(1500); // deja correr los turnos ociosos (precarga y pre-calentado)
  const r = await page.evaluate(() => ({
    prewarm: document.querySelectorAll('.slide.prewarm').length,
    visible: [...document.querySelectorAll('.slide')].filter(s => getComputedStyle(s).display !== 'none').length,
    states: window.AcademicSimulationHost.states(),
    current: document.querySelector('.slide.active').dataset.title
  }));
  expect(r.prewarm).toBe(0);
  // El pre-calentado se ejecutó (la prueba fallaría si deck.js dejara de hacerlo) y solo sobre diapositivas siguientes.
  const seen = await page.evaluate(() => [...window.__prewarmSeen]);
  expect(seen.length).toBeGreaterThan(0);
  expect(r.visible).toBe(1);
  // Solo la simulación de la diapositiva siguiente puede estar precargada; ninguna en marcha.
  expect(Object.values(r.states).filter(s => s !== 'UNINITIALIZED')).toEqual(['READY']);
  expect(r.states.joinSim).toBe('READY');
  const after = await page.evaluate(() => JSON.stringify(Object.keys(localStorage).filter(k => !k.startsWith('academic-timer:')).sort().map(k => [k, localStorage.getItem(k)])));
  expect(after).toBe(before); // el pre-calentado no escribe progreso ni estado
});
