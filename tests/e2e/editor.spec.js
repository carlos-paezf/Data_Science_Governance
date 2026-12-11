// RT-C04-02 · Contraste de los números de línea del editor de código compartido (hallazgo H-15 de la Fase 3B).
// WCAG 2.x: texto normal ≥ 4.5:1 sobre el fondo del editor y sobre la línea resaltada.
import { test, expect } from './helpers.js';

const lum = rgb => { const c = rgb.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number).map(v => v / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

test('EDT-01 · los números de línea del editor tienen contraste AA', async ({ page }) => {
  await page.goto('clases/03/presentacion.html');
  await page.locator('#count').waitFor();
  const r = await page.evaluate(() => {
    const line = document.querySelector('.editor-line .line-no');
    const box = line.closest('.codebox');
    return { fg: getComputedStyle(line).color, bg: getComputedStyle(box).backgroundColor };
  });
  expect(ratio(r.fg, r.bg)).toBeGreaterThanOrEqual(4.5);
  expect(ratio(r.fg, 'rgb(18, 48, 58)')).toBeGreaterThanOrEqual(4.5); // fondo de .editor-line.on
});
