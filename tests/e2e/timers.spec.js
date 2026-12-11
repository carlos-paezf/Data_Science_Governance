// Contadores por clase y por tema (puntos 12-17) con page.clock.
import { test, expect, openDeck, installClock, freezeClock, hud, storageKeys, storageJson, P99 } from './helpers.js';

async function setup(page, query = '', path) {
  await installClock(page);
  await openDeck(page, query, path);
  await freezeClock(page);
}
const startFirst = async page => { await page.keyboard.press('t'); await page.locator('#timerDialog .timer-row').nth(0).getByRole('button', { name: 'Iniciar' }).click(); };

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
    await row.getByRole('button', { name: 'Iniciar' }).click();
    await expect(row.getByRole('button', { name: 'Pausar' })).toBeVisible();
    await page.clock.fastForward(5 * 60000);
    await expect(row.getByRole('timer')).toHaveText('85:00');
    await expect(hud(page).nth(0)).toContainText('85:00');
    // El contador de tema no avanza porque no se inició
    await expect(hud(page).nth(1)).toContainText('12:00');
  });

  test('13 · contador por tema: independiente, se pausa al cambiar de tema y conserva su valor', async ({ page }) => {
    await setup(page);
    await expect(hud(page).nth(1)).toContainText(/FUNDAMENTOS DEL DATO/i);
    await page.keyboard.press('t');
    const dialog = page.locator('#timerDialog');
    const row = dialog.locator('.timer-row').nth(1);
    await expect(row.locator('h3')).toHaveText('Tema: Fundamentos del dato');
    await row.getByRole('button', { name: 'Iniciar' }).click();
    await page.clock.fastForward(2 * 60000);
    await expect(row.getByRole('timer')).toHaveText('10:00');
    await page.keyboard.press('Escape');
    // Pasar a un tema distinto (diapositiva 6: Requerimientos y adquisición)
    for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
    await expect(hud(page).nth(1)).toContainText(/REQUERIMIENTOS Y ADQUISICIÓN/i);
    await expect(hud(page).nth(1)).toContainText('08:00');
    await page.clock.fastForward(60000);
    await expect(hud(page).nth(1)).toContainText('08:00');
    // Volver al tema anterior: conserva 10:00 y quedó pausado
    for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowLeft');
    await expect(hud(page).nth(1)).toContainText(/FUNDAMENTOS DEL DATO/i);
    await expect(hud(page).nth(1)).toContainText('10:00');
    await page.clock.fastForward(60000);
    await expect(hud(page).nth(1)).toContainText('10:00');
    // El contador de la clase no se ve afectado
    await expect(hud(page).nth(0)).toContainText('90:00');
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
    await expect(hud(page).nth(0)).toContainText('30:00');
    await expect(hud(page).nth(1)).toContainText('05:00');
    await page.keyboard.press('n');
    await page.keyboard.press('Escape');
    await page.keyboard.press('t');
    await page.locator('#timerDialog .timer-row').nth(0).getByRole('button', { name: /Iniciar|Continuar/ }).click();
    const timers = await storageKeys(page, 'academic-timer:v1:');
    expect(timers).toContain('academic-timer:v1:01:presentacion');
    expect(timers).toContain('academic-timer:v1:99:presentacion');
    const progress = await storageKeys(page, 'academic-progress:v1:');
    expect(progress).toEqual(['academic-progress:v1:01', 'academic-progress:v1:99']);
    const t01 = await storageJson(page, 'academic-timer:v1:01:presentacion');
    const t99 = await storageJson(page, 'academic-timer:v1:99:presentacion');
    expect(t01.durationMs).toBe(90 * 60000);
    expect(t99.durationMs).toBe(30 * 60000);
    expect(t01.running).toBe(true);
    expect(t99.running).toBe(true);
    const p01 = await storageJson(page, 'academic-progress:v1:01');
    const p99 = await storageJson(page, 'academic-progress:v1:99');
    expect(p01.visited).toEqual(['fund']);
    expect(p99.visited).toEqual(['alfa']);
    // Pausar el contador de 99 no afecta al de 01
    await page.locator('#timerDialog .timer-row').nth(0).getByRole('button', { name: 'Pausar' }).click();
    expect((await storageJson(page, 'academic-timer:v1:99:presentacion')).running).toBe(false);
    expect((await storageJson(page, 'academic-timer:v1:01:presentacion')).running).toBe(true);
  });

  test('15a · un contador en marcha persiste tras recargar y sigue contando', async ({ page }) => {
    await setup(page);
    await startFirst(page);
    await page.clock.fastForward(10 * 60000);
    await expect(hud(page).nth(0)).toContainText('80:00');
    await page.reload();
    await page.locator('#count').waitFor();
    await page.waitForFunction(() => Boolean(window.AcademicPresentation && window.AcademicPresentation.current));
    const saved = await storageJson(page, 'academic-timer:v1:01:presentacion');
    expect(saved.running).toBe(true);
    // El valor mostrado no puede haber vuelto a 90:00 (el estado persistió)
    const text = await hud(page).nth(0).innerText();
    expect(text).not.toContain('90:00');
    await page.keyboard.press('t');
    await expect(page.locator('#timerDialog .timer-row').nth(0).getByRole('button', { name: 'Pausar' })).toBeVisible();
  });

  test('15b · un contador pausado conserva exactamente su valor tras recargar', async ({ page }) => {
    await setup(page);
    await startFirst(page);
    await page.clock.fastForward(7 * 60000);
    await page.locator('#timerDialog .timer-row').nth(0).getByRole('button', { name: 'Pausar' }).click();
    await expect(page.locator('#timerDialog .timer-row').nth(0).getByRole('timer')).toHaveText('83:00');
    await page.reload();
    await page.locator('#count').waitFor();
    await expect(hud(page).nth(0)).toContainText('83:00');
    await page.keyboard.press('t');
    await expect(page.locator('#timerDialog .timer-row').nth(0).getByRole('button', { name: 'Continuar' })).toBeVisible();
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
    await page.locator('#timerDialog .timer-row').nth(1).getByRole('button', { name: 'Iniciar' }).click();
    await page.clock.fastForward(13 * 60000);
    await expect(hud(page).nth(1)).toContainText('−01:00');
    await expect(hud(page).nth(1)).toHaveClass(/overtime/);
    // Reiniciar quita el estado excedido
    await page.locator('#timerDialog .timer-row').nth(0).getByRole('button', { name: 'Reiniciar' }).click();
    await expect(hud(page).nth(0)).not.toHaveClass(/overtime/);
    await expect(hud(page).nth(0)).toContainText('90:00');
  });

  test('17a · pausa y reinicio', async ({ page }) => {
    await setup(page);
    await startFirst(page);
    const row = page.locator('#timerDialog .timer-row').nth(0);
    await page.clock.fastForward(4 * 60000);
    await row.getByRole('button', { name: 'Pausar' }).click();
    await expect(row.getByRole('timer')).toHaveText('86:00');
    await page.clock.fastForward(10 * 60000);
    await expect(row.getByRole('timer')).toHaveText('86:00');
    await expect(row.getByRole('button', { name: 'Continuar' })).toBeVisible();
    await row.getByRole('button', { name: 'Continuar' }).click();
    await page.clock.fastForward(60000);
    await expect(row.getByRole('timer')).toHaveText('85:00');
    await row.getByRole('button', { name: 'Reiniciar' }).click();
    await expect(row.getByRole('timer')).toHaveText('90:00');
    await expect(row.getByRole('button', { name: 'Iniciar' })).toBeVisible();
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

  test('17c · la duración personalizada persiste tras recargar', async ({ page }) => {
    await setup(page);
    await page.keyboard.press('t');
    const row = page.locator('#timerDialog .timer-row').nth(1);
    await row.getByLabel('Duración (minutos)').fill('3');
    await row.getByRole('button', { name: 'Aplicar y reiniciar' }).click();
    await page.reload();
    await page.locator('#count').waitFor();
    await expect(hud(page).nth(1)).toContainText('03:00');
  });
});
