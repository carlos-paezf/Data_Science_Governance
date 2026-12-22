// Contadores por clase y por tema (puntos 12-17) con page.clock.
import { test, expect, openDeck, installClock, freezeClock, hud, storageKeys, storageJson, P99 } from './helpers.js';

async function setup(page, query = '', path) {
  await installClock(page);
  await openDeck(page, query, path);
  await freezeClock(page);
}
// Temas cuyo contador está en marcha según localStorage (clase 01).
const runningTopics = page => page.evaluate(() => Object.keys(localStorage)
  .filter(k => k.startsWith('academic-timer:v1:01:') && !k.endsWith(':presentacion'))
  .filter(k => JSON.parse(localStorage.getItem(k)).running).map(k => k.split(':').pop()).sort());
const startFirst = async page => { await page.keyboard.press('t'); await page.locator('#timerDialog .timer-row').nth(0).locator('.timer-actions .primary').click(); };

test.describe('Contadores', () => {
  test('12 · contador de clase: valor inicial, inicio, avance y HUD sincronizado', async ({ page }) => {
    await setup(page);
    await expect(hud(page).nth(0)).toContainText('PRESENTACIÓN');
    await expect(hud(page).nth(0)).toContainText('90:00');
    await page.keyboard.press('t');
    const dialog = page.locator('#timerDialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('.timer-row')).toHaveCount(2);
    const row = dialog.locator('.timer-row').nth(0);
    await expect(row.getByRole('timer')).toHaveText('90:00');
    await row.locator('.timer-actions .primary').click();
    await expect(row.locator('.timer-actions .primary')).toHaveText('Pausar');
    await page.clock.fastForward(5 * 60000);
    await expect(row.getByRole('timer')).toHaveText('85:00');
    await expect(hud(page).nth(0)).toContainText('85:00');
    // El contador de tema no avanza porque no se inició
    await expect(hud(page).nth(1)).toContainText('12:00');
  });

  test('13 · contador por tema: al cambiar de tema se pausa el que se deja y se inicia o reanuda el nuevo', async ({ page }) => {
    await setup(page);
    await expect(hud(page).nth(1)).toContainText(/FUNDAMENTOS DEL DATO/i);
    await page.keyboard.press('t');
    const dialog = page.locator('#timerDialog');
    const row = dialog.locator('.timer-row').nth(1);
    await expect(row.locator('h3')).toHaveText('Tema: Fundamentos del dato');
    await row.locator('.timer-actions .primary').click();
    await page.clock.fastForward(2 * 60000);
    await expect(row.getByRole('timer')).toHaveText('10:00');
    await page.keyboard.press('Escape');
    // Pasar a un tema distinto (diapositiva 6: Requerimientos y adquisición): su contador se inicia solo
    for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
    await expect(hud(page).nth(1)).toContainText(/REQUERIMIENTOS Y ADQUISICIÓN/i);
    await expect(hud(page).nth(1)).toContainText('08:00');
    await page.clock.fastForward(60000);
    await expect(hud(page).nth(1)).toContainText('07:00');
    expect(await runningTopics(page)).toEqual(['acq']);
    expect((await storageJson(page, 'academic-timer:v1:01:fund')).remainingMs).toBe(10 * 60000);
    // Volver al tema anterior: se reanuda desde 10:00 (sin reiniciarse) y el de Requerimientos queda en 07:00
    for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowLeft');
    await expect(hud(page).nth(1)).toContainText(/FUNDAMENTOS DEL DATO/i);
    await expect(hud(page).nth(1)).toContainText('10:00');
    await page.clock.fastForward(60000);
    await expect(hud(page).nth(1)).toContainText('09:00');
    expect(await runningTopics(page)).toEqual(['fund']);
    expect((await storageJson(page, 'academic-timer:v1:01:acq')).remainingMs).toBe(7 * 60000);
    // Ida y vuelta otra vez: cada tema retoma su propio valor
    for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
    await expect(hud(page).nth(1)).toContainText('07:00');
    expect(await runningTopics(page)).toEqual(['acq']);
    // El contador de la clase no se ve afectado (sigue siendo manual)
    await expect(hud(page).nth(0)).toContainText('90:00');
  });

  test('13c · sin intervención manual: el primer cambio de diapositiva inicia el tema y solo avanza uno', async ({ page }) => {
    await setup(page);
    await page.clock.fastForward(5 * 60000); // abrir la página no inicia ningún contador
    await expect(hud(page).nth(1)).toContainText('12:00');
    expect(await runningTopics(page)).toEqual([]);
    await page.keyboard.press('ArrowRight'); // diapositiva 2, mismo tema
    await page.clock.fastForward(60000);
    await expect(hud(page).nth(1)).toContainText('11:00');
    expect(await runningTopics(page)).toEqual(['fund']);
    await page.keyboard.press('End'); // último tema
    const last = await page.evaluate(() => window.AcademicPresentation.current.activeTopic());
    expect(await runningTopics(page)).toEqual([last]);
    await page.keyboard.press('Home');
    await expect(hud(page).nth(1)).toContainText('11:00');
    expect(await runningTopics(page)).toEqual(['fund']);
    await page.clock.fastForward(30000);
    await expect(hud(page).nth(1)).toContainText('10:30');
    await expect(hud(page).nth(0)).toContainText('90:00');
  });

  test('13d · los controles manuales se conservan: una pausa manual se respeta dentro del tema', async ({ page }) => {
    await setup(page);
    await page.keyboard.press('ArrowRight');
    await page.clock.fastForward(60000);
    await page.keyboard.press('t');
    const row = page.locator('#timerDialog .timer-row').nth(1);
    await expect(row.locator('.timer-actions .primary')).toHaveText('Pausar');
    await row.locator('.timer-actions .primary').click();
    await expect(row.locator('.timer-actions .primary')).toHaveText('Continuar');
    await page.keyboard.press('Escape');
    await page.keyboard.press('ArrowRight'); // sigue en el mismo tema
    await page.clock.fastForward(60000);
    await expect(hud(page).nth(1)).toContainText('11:00');
    expect(await runningTopics(page)).toEqual([]);
    // Reinicio manual del tema y salida a otro tema: el reiniciado queda detenido en su duración
    await page.keyboard.press('t');
    await row.locator('.timer-actions button').nth(1).click();
    await expect(row.getByRole('timer')).toHaveText('12:00');
    await page.keyboard.press('Escape');
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
    expect(await runningTopics(page)).toEqual(['acq']);
    expect((await storageJson(page, 'academic-timer:v1:01:fund')).remainingMs).toBe(12 * 60000);
  });

  test('13e · un enlace profundo y la recarga no inician contadores; el estado antiguo con varios en marcha se corrige', async ({ page }) => {
    await setup(page);
    for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
    const url = page.url();
    expect(url).toContain('diapositiva=');
    await page.evaluate(() => localStorage.clear());
    await page.goto(url);
    await page.locator('#count').waitFor();
    await expect(page.locator('#count')).toHaveText('06 / 24');
    expect(await runningTopics(page)).toEqual([]);
    // Estado guardado por una versión anterior: dos contadores de tema en marcha
    await page.evaluate(() => {
      const t = Date.now();
      for (const id of ['fund', 'acq']) localStorage.setItem(`academic-timer:v1:01:${id}`, JSON.stringify({ durationMs: 720000, remainingMs: 600000, running: true, startedAt: t }));
    });
    await page.goto(url);
    await page.locator('#count').waitFor();
    await page.waitForFunction(() => Boolean(window.AcademicPresentation && window.AcademicPresentation.current));
    expect(await runningTopics(page)).toEqual(['acq']);
  });

  test('13b · el diálogo se abre con clic en el HUD, muestra pistas y se cierra con Escape devolviendo el foco', async ({ page }) => {
    await setup(page);
    await hud(page).nth(1).click();
    await expect(page.locator('#timerDialog')).toBeVisible();
    await expect(page.locator('#timerDialog')).toContainText('El valor negativo indica tiempo excedido');
    await page.keyboard.press('Escape');
    await expect(page.locator('#timerDialog')).toBeHidden();
    await expect(hud(page).nth(1)).toBeFocused();
  });

  test('14 · independencia entre clases: la clase 01 y la clase sintética 99 usan claves distintas', async ({ page }) => {
    await setup(page);
    await startFirst(page);
    await page.clock.fastForward(3 * 60000);
    await page.keyboard.press('Escape');
    await page.keyboard.press('n'); // visita el tema fund
    await page.keyboard.press('Escape');
    await page.clock.fastForward(1000);
    await page.goto(`${P99}`);
    await page.locator('#count').waitFor();
    await expect(hud(page).nth(0)).toContainText('12:00');
    await expect(hud(page).nth(1)).toContainText('05:00');
    await page.keyboard.press('n');
    await page.keyboard.press('Escape');
    await page.keyboard.press('t');
    await page.locator('#timerDialog .timer-row').nth(0).locator('.timer-actions .primary').click();
    const timers = await storageKeys(page, 'academic-timer:v1:');
    expect(timers).toContain('academic-timer:v1:01:presentacion');
    expect(timers).toContain('academic-timer:v1:99:presentacion');
    const progress = await storageKeys(page, 'academic-progress:v1:');
    expect(progress).toEqual(['academic-progress:v1:01', 'academic-progress:v1:99']);
    const t01 = await storageJson(page, 'academic-timer:v1:01:presentacion');
    const t99 = await storageJson(page, 'academic-timer:v1:99:presentacion');
    expect(t01.durationMs).toBe(90 * 60000);
    expect(t99.durationMs).toBe(12 * 60000);
    expect(t01.running).toBe(true);
    expect(t99.running).toBe(true);
    const p01 = await storageJson(page, 'academic-progress:v1:01');
    const p99 = await storageJson(page, 'academic-progress:v1:99');
    expect(p01.visited).toEqual(['fund']);
    expect(p99.visited).toEqual(['alfa']);
    // Pausar el contador de 99 no afecta al de 01
    await page.locator('#timerDialog .timer-row').nth(0).locator('.timer-actions .primary').click();
    expect((await storageJson(page, 'academic-timer:v1:99:presentacion')).running).toBe(false);
    expect((await storageJson(page, 'academic-timer:v1:01:presentacion')).running).toBe(true);
  });

  // 15a y 15b usan el reloj real: page.clock sustituye performance y oculta el tipo de navegación (reload).
  // El tiempo transcurrido se siembra en localStorage.
  const ready = page => page.waitForFunction(() => Boolean(window.AcademicPresentation && window.AcademicPresentation.current));
  const seed = (page, id, durationMin, remainingMin, running) => page.evaluate(([key, d, r, on]) => localStorage.setItem(key, JSON.stringify({ durationMs: d * 60000, remainingMs: r * 60000, running: on, startedAt: on ? Date.now() : null })), [`academic-timer:v1:01:${id}`, durationMin, remainingMin, running]);

  test('15a · refrescar la página reinicia y detiene el contador de la presentación y los de todos los temas', async ({ page }) => {
    await openDeck(page);
    for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight'); // diapositiva 6, tema acq
    await seed(page, 'presentacion', 90, 83, true);
    await seed(page, 'fund', 12, 7, false);
    await seed(page, 'acq', 8, 6, true);
    await page.reload();
    await ready(page);
    // La diapositiva se conserva por la URL; los tiempos vuelven a su duración y quedan detenidos.
    await expect(page.locator('#count')).toHaveText('06 / 24');
    await expect(hud(page).nth(0)).toContainText('90:00');
    await expect(hud(page).nth(1)).toContainText('08:00');
    expect(await runningTopics(page)).toEqual([]);
    for (const id of ['presentacion', 'fund', 'acq']) {
      const t = await storageJson(page, `academic-timer:v1:01:${id}`);
      expect(t.running, id).toBe(false);
      expect(t.remainingMs, id).toBe(t.durationMs);
    }
    // El control automático sigue funcionando después de refrescar.
    await page.keyboard.press('ArrowRight');
    expect(await runningTopics(page)).toEqual(['acq']);
  });

  test('15b · salir por un enlace y volver no es refrescar: el tiempo se conserva', async ({ page }) => {
    await openDeck(page);
    await seed(page, 'presentacion', 90, 83, false);
    await page.goto('biblioteca/index.html');
    await openDeck(page);
    await expect(hud(page).nth(0)).toContainText('83:00');
    await page.goto('biblioteca/index.html');
    await page.goBack();
    await ready(page);
    await expect(hud(page).nth(0)).toContainText('83:00');
  });

  test('16 · tiempo negativo: prefijo «−» y clase overtime en HUD y diálogo', async ({ page }) => {
    await setup(page);
    await startFirst(page);
    await page.clock.fastForward(91 * 60000);
    const display = page.locator('#timerDialog .timer-row').nth(0).getByRole('timer');
    await expect(display).toHaveText('−01:00');
    await expect(display).toHaveClass(/overtime/);
    await expect(hud(page).nth(0)).toContainText('−01:00');
    await expect(hud(page).nth(0)).toHaveClass(/overtime/);
    await expect(hud(page).nth(1)).not.toHaveClass(/overtime/);
    // Contador de tema
    await page.locator('#timerDialog .timer-row').nth(1).locator('.timer-actions .primary').click();
    await page.clock.fastForward(13 * 60000);
    await expect(hud(page).nth(1)).toContainText('−01:00');
    await expect(hud(page).nth(1)).toHaveClass(/overtime/);
    // Reiniciar quita el estado excedido
    await page.locator('#timerDialog .timer-row').nth(0).locator('.timer-actions button').nth(1).click();
    await expect(hud(page).nth(0)).not.toHaveClass(/overtime/);
    await expect(hud(page).nth(0)).toContainText('90:00');
  });

  test('17a · pausa y reinicio', async ({ page }) => {
    await setup(page);
    await startFirst(page);
    const row = page.locator('#timerDialog .timer-row').nth(0);
    await page.clock.fastForward(4 * 60000);
    await row.locator('.timer-actions .primary').click();
    await expect(row.getByRole('timer')).toHaveText('86:00');
    await page.clock.fastForward(10 * 60000);
    await expect(row.getByRole('timer')).toHaveText('86:00');
    await expect(row.locator('.timer-actions .primary')).toHaveText('Continuar');
    await row.locator('.timer-actions .primary').click();
    await page.clock.fastForward(60000);
    await expect(row.getByRole('timer')).toHaveText('85:00');
    await row.locator('.timer-actions button').nth(1).click();
    await expect(row.getByRole('timer')).toHaveText('90:00');
    await expect(row.locator('.timer-actions .primary')).toHaveText('Iniciar');
    expect((await storageJson(page, 'academic-timer:v1:01:presentacion')).running).toBe(false);
  });

  test('17b · duración inválida muestra error; una válida reinicia con la nueva duración', async ({ page }) => {
    await setup(page);
    await page.keyboard.press('t');
    const row = page.locator('#timerDialog .timer-row').nth(0);
    const input = row.getByLabel('Duración (minutos)');
    const error = row.locator('.timer-error');
    for (const bad of ['0', '241', '1.5', '-3', '']) {
      await input.fill(bad);
      await row.getByRole('button', { name: 'Aplicar y reiniciar' }).click();
      await expect(error, `valor «${bad}»`).toHaveText('Introduce un número entero entre 1 y 240.');
      await expect(row.getByRole('timer')).toHaveText('90:00');
    }
    await input.fill('25');
    await row.getByRole('button', { name: 'Aplicar y reiniciar' }).click();
    await expect(error).toHaveText('');
    await expect(row.getByRole('timer')).toHaveText('25:00');
    await expect(hud(page).nth(0)).toContainText('25:00');
    expect((await storageJson(page, 'academic-timer:v1:01:presentacion')).durationMs).toBe(25 * 60000);
    await input.fill('240');
    await row.getByRole('button', { name: 'Aplicar y reiniciar' }).click();
    await expect(row.getByRole('timer')).toHaveText('240:00');
  });

  test('17c · la duración personalizada persiste tras refrescar', async ({ page }) => {
    await openDeck(page);
    await page.keyboard.press('t');
    const row = page.locator('#timerDialog .timer-row').nth(1);
    await row.getByLabel('Duración (minutos)').fill('3');
    await row.getByRole('button', { name: 'Aplicar y reiniciar' }).click();
    await page.reload();
    await page.locator('#count').waitFor();
    await expect(hud(page).nth(1)).toContainText('03:00');
  });
});

// Fase 4 · OPT-06: representación sin refresco periódico. Se cuentan las mutaciones del HUD con un
// MutationObserver y el reloj controlado; la precisión se comprueba con los valores mostrados.
const watchHud = page => page.evaluate(() => {
  window.__hudMut = 0;
  window.__hudSeen = new Set();
  const box = document.querySelector('.v3-timers');
  new MutationObserver(list => { window.__hudMut += list.length; (box.textContent.match(/−?\d\d:\d\d/g) || []).forEach(t => window.__hudSeen.add(t)); }).observe(document.querySelector('.v3-timers'), { subtree: true, childList: true, characterData: true });
});
const hudMutations = page => page.evaluate(() => window.__hudMut);
const setHidden = (page, hidden) => page.evaluate(h => {
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => h });
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (h ? 'hidden' : 'visible') });
  document.dispatchEvent(new Event('visibilitychange'));
}, hidden);

test.describe('Contadores · representación eficiente (OPT-06)', () => {
  test('18a · con todos los contadores detenidos no hay refresco periódico', async ({ page }) => {
    await setup(page);
    await watchHud(page);
    for (let i = 0; i < 6; i++) await page.clock.runFor(10_000); // sesión simulada de un minuto en reposo
    expect(await hudMutations(page)).toBe(0);
    await expect(hud(page).nth(0)).toContainText('90:00');
  });

  test('18b · en marcha, el HUD cambia una vez por segundo mostrado y conserva la precisión', async ({ page }) => {
    await setup(page);
    await startFirst(page);
    await page.keyboard.press('Escape');
    await watchHud(page);
    await page.clock.runFor(30_000);
    await expect(hud(page).nth(0)).toContainText('89:30');
    const m = await hudMutations(page);
    // Con el refresco antiguo (setInterval de 250 ms que reconstruía los nodos) eran más de 200 registros.
    expect(m).toBeGreaterThanOrEqual(25);
    expect(m).toBeLessThanOrEqual(31 * 2); // un nodo de texto por segundo mostrado
    // Ningún segundo se salta (revisión adversarial M1: al iniciar en 90:00 se pasaba directamente a 89:58).
    const seen = await page.evaluate(() => [...window.__hudSeen]);
    for (let s = 59; s >= 30; s--) expect(seen, `falta 89:${s}`).toContain(`89:${s}`);
  });

  test('18c · pestaña oculta: se suspende la representación, no el tiempo; al volver se reconcilia', async ({ page }) => {
    await setup(page);
    await startFirst(page);
    await page.keyboard.press('Escape');
    await setHidden(page, true);
    await watchHud(page);
    await page.clock.runFor(120_000);
    expect(await hudMutations(page)).toBe(0);
    await setHidden(page, false);
    await expect(hud(page).nth(0)).toContainText('88:00');
  });

  test('18d · tiempo negativo y pausa: el refresco se detiene al pausar y el valor queda exacto', async ({ page }) => {
    await setup(page);
    await page.keyboard.press('t');
    const row = page.locator('#timerDialog .timer-row').nth(0);
    await row.locator('input[type="number"]').fill('1');
    await row.getByRole('button', { name: 'Aplicar y reiniciar' }).click();
    await row.locator('.timer-actions .primary').click();
    await page.clock.runFor(65_010); // la pantalla se actualiza ≤ 5 ms después del cambio de segundo
    await expect(row.getByRole('timer')).toHaveText('−00:05');
    await expect(hud(page).nth(0)).toContainText('−00:05');
    await row.locator('.timer-actions .primary').click(); // pausar
    await watchHud(page);
    await page.clock.runFor(30_000);
    expect(await hudMutations(page)).toBe(0);
    await expect(row.getByRole('timer')).toHaveText('−00:05');
  });
});
