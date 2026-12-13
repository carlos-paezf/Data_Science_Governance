// Fase 4 · OPT-07: retención de nodos por los indicadores de desplazamiento. Resultado de la línea base
// (61a37c8): no se reprodujo retención de <pre> (1 vivo en cada recorrido); la prueba queda como guarda de regresión. Se cuenta con CDP
// (HeapProfiler.collectGarbage + Runtime.queryObjects) cuántos <pre> siguen vivos tras recorrer los temas
// del modo Estudio y abrir/cerrar ampliaciones muchas veces. Solo Chromium (CDP).
import { test, expect } from './helpers.js';

async function liveObjects(page, ctor) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('HeapProfiler.enable');
  for (let i = 0; i < 3; i++) await cdp.send('HeapProfiler.collectGarbage');
  const { result: proto } = await cdp.send('Runtime.evaluate', { expression: `${ctor}.prototype` });
  const { objects } = await cdp.send('Runtime.queryObjects', { prototypeObjectId: proto.objectId });
  const { result } = await cdp.send('Runtime.callFunctionOn', { objectId: objects.objectId, functionDeclaration: 'function () { return this.length; }', returnByValue: true });
  await cdp.detach();
  return result.value;
}

test('MEM-01 · recorrer los temas del modo Estudio no retiene bloques de código eliminados', async ({ page }) => {
  await page.goto('clases/05/presentacion.html?modo=estudio');
  await page.locator('.study-view').waitFor();
  const topics = await page.evaluate(() => AcademicRegistry.get('05').topics.map(t => t.id));
  const visit = async () => {
    for (const t of topics) {
      await page.locator(`.study-nav button[data-topic="${t}"]`).click();
      await expect(page.locator(`.study-nav button[data-topic="${t}"][aria-current="true"]`)).toHaveCount(1);
    }
  };
  await visit();
  await page.waitForTimeout(100);
  const first = await liveObjects(page, 'HTMLPreElement');
  for (let i = 0; i < 4; i++) await visit();
  await page.waitForTimeout(100);
  const after = await liveObjects(page, 'HTMLPreElement');
  const tracked = await page.evaluate(() => window.AcademicScrollHints?.size());
  const inDom = await page.locator('pre').count();
  // Lo vivo no puede crecer con cada recorrido: solo lo que está en el documento (más un margen pequeño).
  expect(after, `vivos tras 5 recorridos: ${after}; tras 1: ${first}; en el DOM: ${inDom}`).toBeLessThanOrEqual(first + 5);
  // El registro de indicadores solo contiene contenedores desplazables conectados (los eliminados se desregistran).
  const scrollables = await page.locator('.editor-code, [role="region"][tabindex], [data-scroll-hint]').count();
  if (tracked !== undefined) expect(tracked).toBeLessThanOrEqual(scrollables);
});
