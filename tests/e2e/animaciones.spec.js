// Animaciones de tarjetas y gráficas (shared/presentation/deck.css): entrada escalonada de .tile al mostrarse
// la diapositiva, crecimiento de barras del histograma de la Clase 05 al cambiar de ventana y aparición de los
// puntos de K-Means (Clase 04) solo en el primer dibujo. Con prefers-reduced-motion no hay animación.
import { test, expect, openDeck } from './helpers.js';

const anim = (page, sel) => page.locator(sel).first().evaluate(e => {
  const s = getComputedStyle(e);
  return { name: s.animationName, delay: s.animationDelay, duration: parseFloat(s.animationDuration) };
});
// Primera diapositiva de la Clase 01 con una rejilla de tres o más tarjetas.
async function toTiles(page) {
  const i = await page.evaluate(() => [...document.querySelectorAll('.slide')].findIndex(s => s.querySelectorAll('.tiles > .tile').length >= 3));
  expect(i).toBeGreaterThan(0);
  for (let k = 0; k < i - 1; k++) await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(400); // la última pulsación es una navegación aislada (no rápida)
  await page.keyboard.press('ArrowRight');
  return '.slide.active .tiles > .tile';
}

test.describe('Animaciones · tarjetas', () => {
  test('ANI-01 · las tarjetas entran con fundido y desplazamiento escalonado, breve, y terminan visibles', async ({ page }) => {
    await openDeck(page);
    const sel = await toTiles(page);
    const first = await anim(page, sel);
    expect(first.name).toBe('card-in');
    expect(first.duration).toBeLessThanOrEqual(0.4);
    expect((await anim(page, `${sel}:nth-child(2)`)).delay).toBe('0.05s');
    // Al terminar, la tarjeta queda opaca y sin desplazamiento (legibilidad intacta).
    await expect.poll(() => page.locator(sel).first().evaluate(e => getComputedStyle(e).opacity)).toBe('1');
    expect(await page.locator(sel).first().evaluate(e => getComputedStyle(e).transform)).toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
  });

  test('ANI-02 · con prefers-reduced-motion no se anima ninguna tarjeta ni gráfica', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openDeck(page);
    const sel = await toTiles(page);
    expect((await anim(page, sel)).name).toBe('none');
    await openDeck(page, '?diapositiva=monitor-deriva', 'clases/05/presentacion.html');
    await page.locator('#monitorSim .c5-svg .anim-bar').first().waitFor();
    expect((await anim(page, '#monitorSim .c5-svg .anim-bar')).name).toBe('none');
  });
});

test('ANI-05 · navegación rápida (< 250 ms entre cambios): la diapositiva entra sin animación de tarjetas', async ({ page }) => {
  await openDeck(page);
  const sel = await toTiles(page);
  expect((await anim(page, sel)).name).toBe('card-in');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowRight'); // dos cambios seguidos
  await expect(page.locator('#stage')).toHaveClass(/nav-rapida/);
  expect((await anim(page, sel)).name).toBe('none');
  // Las tarjetas se ven completas aunque no se animen.
  expect(await page.locator(sel).first().evaluate(e => getComputedStyle(e).opacity)).toBe('1');
  await page.waitForTimeout(400);
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(400);
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#stage')).not.toHaveClass(/nav-rapida/);
  expect((await anim(page, sel)).name).toBe('card-in');
});

test.describe('Animaciones · gráficas', () => {
  test('ANI-03 · histograma de la Clase 05: las barras crecen desde la base y vuelven a animarse al cambiar de ventana', async ({ page }) => {
    await openDeck(page, '?diapositiva=monitor-deriva', 'clases/05/presentacion.html');
    const bars = page.locator('#monitorSim .c5-svg.chart-anim .anim-bar');
    await bars.first().waitFor();
    expect(await bars.count()).toBeGreaterThan(0);
    const a = await anim(page, '#monitorSim .c5-svg .anim-bar');
    expect(a.name).toBe('bar-grow');
    expect(a.duration).toBeLessThanOrEqual(0.5);
    // Los datos no cambian: la animación usa transform, no la altura de las barras.
    const heights = () => bars.evaluateAll(rs => rs.map(r => r.getAttribute('height')).join('|'));
    const before = await heights();
    await page.locator('#monW4').click();
    await expect(page.locator('#monitorSim .c5-svg.chart-anim .anim-bar').first()).toBeAttached();
    expect(await heights()).not.toBe(before);
    expect((await anim(page, '#monitorSim .c5-svg .anim-bar')).name).toBe('bar-grow');
  });

  test('ANI-04 · K-Means de la Clase 04: los puntos aparecen escalonados solo en el primer dibujo', async ({ page }) => {
    await openDeck(page, '?diapositiva=kmeans', 'clases/04/presentacion.html');
    const pts = page.locator('#kmeansSim .c4-svg.chart-anim .anim-pt');
    await pts.first().waitFor();
    expect(await pts.count()).toBe(40);
    expect((await anim(page, '#kmeansSim .c4-svg .anim-pt')).name).toBe('pt-in');
    // El retardo escalonado está acotado (≤ 30 × 7 ms) para que la entrada siga siendo breve.
    const maxDelay = await pts.evaluateAll(ps => Math.max(...ps.map(p => parseFloat(getComputedStyle(p).animationDelay))));
    expect(maxDelay).toBeLessThanOrEqual(0.21);
    await page.locator('#kmeansSim button', { hasText: 'Paso ▶' }).click();
    await expect(page.locator('#kmeansSim .c4-svg')).not.toHaveClass(/chart-anim/);
    expect(await page.locator('#kmeansSim .c4-svg .anim-pt').count()).toBe(0);
  });
});
