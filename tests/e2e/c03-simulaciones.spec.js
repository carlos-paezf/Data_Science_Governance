// Clase 03 · simulaciones de la presentación: laboratorio de dimensiones, Quality Gate, integridad,
// pipeline de validación, monitoreo histórico y descanso.
// Los valores esperados se leen de tests/fixtures/c03/expected.json y dataset.json (nunca se copian a mano).
import { readFileSync } from 'node:fs';
import { test, expect, openDeck } from './helpers.js';

const FIXTURES = new URL('../fixtures/c03/', import.meta.url);
const EXP = JSON.parse(readFileSync(new URL('expected.json', FIXTURES), 'utf8'));
const DATA = JSON.parse(readFileSync(new URL('dataset.json', FIXTURES), 'utf8'));
const ANTES = EXP.antes;
const DECK = 'clases/03/presentacion.html';
const open = (page, id) => openDeck(page, `?diapositiva=${id}`, DECK);

/** Porcentaje en español: «94,2 %»; 100 se escribe «100 %» (laboratorio de dimensiones y simulador de Gates). */
const pct = n => (n === 100 ? '100 %' : `${n.toFixed(1).replace('.', ',')} %`);
/** Porcentaje con una decimal siempre (pipeline y monitoreo): «100,0 %». */
const pf = n => `${n.toFixed(1).replace('.', ',')} %`;
const text = async (page, sel) => (await page.locator(sel).innerText()).replace(/\s+/g, ' ');
const rowBtn = (page, root, id) => page.locator(`${root} .rowbtn`).filter({ hasText: new RegExp(`^${id}$`) });
const noBadNumbers = t => { expect(t).not.toMatch(/NaN|Infinity|undefined/); };

/** Comprueba que el contenedor cabe en la diapositiva activa (sin cruzar el pie ni los bordes). */
async function expectFits(page, id, tag = '') {
  const r = await page.evaluate(rootId => {
    const root = document.getElementById(rootId);
    const slide = root.closest('.slide');
    const s = slide.getBoundingClientRect();
    const f = slide.querySelector('.slide-footer').getBoundingClientRect();
    const b = root.getBoundingClientRect();
    const bad = [];
    if (b.left < s.left - 1 || b.right > s.right + 1) bad.push(`horizontal ${Math.round(b.left)}..${Math.round(b.right)} fuera de ${Math.round(s.left)}..${Math.round(s.right)}`);
    if (b.bottom > f.top + 1) bad.push(`vertical: base ${Math.round(b.bottom)} > pie ${Math.round(f.top)}`);
    if (root.scrollWidth > root.clientWidth + 1) bad.push(`scrollWidth ${root.scrollWidth} > clientWidth ${root.clientWidth}`);
    root.querySelectorAll('*').forEach(e => {
      if (e.closest('pre') || e.closest('svg') || e.closest('.c3l-sr')) return;
      const q = e.getBoundingClientRect();
      if (q.width && q.right > s.right + 1) bad.push(`${e.tagName}.${e.className} desborda a la derecha (${Math.round(q.right)} > ${Math.round(s.right)})`);
      if (q.width && q.bottom > f.top + 1 && getComputedStyle(e).position !== 'absolute') bad.push(`${e.tagName}.${e.className} cruza el pie (${Math.round(q.bottom)} > ${Math.round(f.top)})`);
    });
    return bad.slice(0, 5);
  }, id);
  expect(r, `#${id} ${tag}`).toEqual([]);
}

/* ───────────── #dimLab ───────────── */

test.describe('Clase 03 · laboratorio de dimensiones', () => {
  // dimensión → {ev, ok, bad, ne, ind}; todo procede de expected.json.
  const A = ANTES;
  const DIMS = {
    Completitud: { ev: A.completitud.celdas, ok: A.completitud.presentes, bad: A.completitud.faltantes.length, ne: 0, ind: A.completitud.indicador },
    Consistencia: { ev: A.consistencia.evaluados, ok: A.consistencia.conformes, bad: A.consistencia.no_conformes.length, ne: A.consistencia.no_evaluables.length, ind: A.consistencia.indicador },
    Exactitud: { ev: A.exactitud.verificables, ok: A.exactitud.confirmados.length, bad: A.exactitud.discrepancias.length, ne: A.exactitud.sin_verificar.length, ind: A.exactitud.indicador },
    Validez: { ev: A.validez.evaluadas, ok: A.validez.conformes, bad: A.validez.invalidas.length, ne: A.validez.no_evaluables, ind: A.validez.indicador },
    Unicidad: { ev: A.unicidad.registros, ok: A.unicidad.claves_distintas, bad: A.unicidad.registros - A.unicidad.claves_distintas, ne: 0, ind: A.unicidad.indicador }
  };

  test('cada dimensión muestra numerador, denominador e indicador de expected.antes', async ({ page }) => {
    await open(page, 'laboratorio-dimensiones');
    for (const [name, d] of Object.entries(DIMS)) {
      await page.locator('.dl-tabs button').filter({ hasText: new RegExp(`^${name}`) }).click();
      await expect(page.locator('.dl-big b')).toHaveText(`${d.ok}/${d.ev} = ${pct(d.ind)}`);
      const cells = await page.locator('.dl-stats .stat:not(.extra) b').allInnerTexts();
      expect(cells.map(Number), `${name}: evaluados, conformes, no conformes, no evaluables`).toEqual([d.ev, d.ok, d.bad, d.ne]);
      await expect(page.locator('.dl-tabs button[aria-pressed="true"]')).toContainText(name);
    }
    // Umbrales ilustrativos: resultado coherente con el indicador de cada dimensión.
    await page.locator('.dl-tabs button').filter({ hasText: /^Completitud/ }).click();
    await expect(page.locator('.dl-big .chip')).toContainText('FAIL');
    await expect(page.locator('.dl-big .chip')).toContainText('ilustrativo');
  });

  test('consistencia lista los registros no evaluables fuera del denominador', async ({ page }) => {
    await open(page, 'laboratorio-dimensiones');
    await page.locator('.dl-tabs button').filter({ hasText: /^Consistencia/ }).click();
    const ne = ANTES.consistencia.no_evaluables;
    expect(ne).toHaveLength(4);
    await expect(page.locator('.dl-table tr.st-ne')).toHaveCount(ne.length);
    const ids = await page.locator('.dl-table tr.st-ne .rowbtn').allInnerTexts();
    expect(ids.sort()).toEqual([...ne].sort());
    await expect(page.locator('.dl-table tr.st-bad .rowbtn')).toHaveText(ANTES.consistencia.no_conformes);
    await expect(page.locator('.dl-read')).toContainText('fuera del denominador');
    await expect(page.locator('.dl-read')).toContainText('no se cuentan como conformes');
    await rowBtn(page, '.dl-table', ne[0]).click();
    await expect(page.locator('.dl-detail')).toContainText('No evaluable');
    await expect(page.locator('.dl-detail')).toContainText('no cuenta como conforme ni como no conforme');
  });

  test('exactitud: discrepancias con lote frente a referencia, registros sin verificar y cobertura aparte', async ({ page }) => {
    await open(page, 'laboratorio-dimensiones');
    await page.locator('.dl-tabs button').filter({ hasText: /^Exactitud/ }).click();
    const X = ANTES.exactitud;
    expect(X.detalle.map(d => d.id)).toEqual(['C04', 'C06', 'C10']);
    for (const d of X.detalle) {
      await rowBtn(page, '.dl-table', d.id).click();
      const detail = await text(page, '.dl-detail');
      expect(detail).toContain('No conforme');
      for (const x of d.diferencias) {
        expect(detail).toContain(x.columna);
        expect(detail).toContain(`lote «${x.lote}»`);
        expect(detail).toContain(`referencia «${x.referencia}»`);
      }
    }
    // Registros sin verificar: estado propio, no cuentan como inexactos.
    await expect(page.locator('.dl-table tr.st-sv')).toHaveCount(X.sin_verificar.length);
    await rowBtn(page, '.dl-table', 'C12').click();
    await expect(page.locator('.dl-detail')).toContainText('Sin verificar');
    await expect(page.locator('.dl-detail')).toContainText('No hay contrato verificado');
    // La cobertura es una cifra aparte del indicador de exactitud.
    const cover = page.locator('.dl-stats .stat.extra');
    await expect(cover).toContainText('Cobertura de verificación');
    await expect(cover).toContainText(`${X.verificables}/${ANTES.registros} = ${pct(X.cobertura)}`);
    await expect(page.locator('.dl-big b')).toHaveText(`${X.confirmados.length}/${X.verificables} = ${pct(X.indicador)}`);
    await expect(page.locator('.dl-read')).toContainText(`Solo ${X.verificables} de ${ANTES.registros} registros son verificables`);
  });

  test('seleccionar un registro muestra su causa en cada dimensión', async ({ page }) => {
    await open(page, 'laboratorio-dimensiones');
    await expect(page.locator('.dl-detail')).toContainText('Selecciona un registro');
    const [firstId, firstCol] = ANTES.completitud.faltantes[0];
    await rowBtn(page, '.dl-table', firstId).click();
    await expect(page.locator('.dl-detail')).toContainText(`${firstCol} está ausente`);
    await expect(rowBtn(page, '.dl-table', firstId)).toHaveAttribute('aria-pressed', 'true');
    await page.locator('.dl-tabs button').filter({ hasText: /^Validez/ }).click();
    const [vid, vcol, vval] = ANTES.validez.invalidas[0];
    await rowBtn(page, '.dl-table', vid).click();
    await expect(page.locator('.dl-detail')).toContainText(`${vcol} = «${vval}» no cumple formato o dominio`);
    await page.locator('.dl-tabs button').filter({ hasText: /^Unicidad/ }).click();
    const dup = ANTES.unicidad.filas_en_conflicto[0];
    await rowBtn(page, '.dl-table', dup).click();
    await expect(page.locator('.dl-detail')).toContainText(`La clave ${dup} aparece en 2 filas`);
    expect(await page.locator('.dl-table tr.st-bad').count()).toBe(ANTES.unicidad.filas_en_conflicto.length);
  });
});

/* ───────────── #gateSim ───────────── */

test.describe('Clase 03 · simulador de Quality Gates', () => {
  const N = 20;
  const scen = async (page, k) => { await page.locator(`#gateSim [data-scenario="${k}"]`).click(); };
  const one = page => text(page, '#gateSim .gs-one .gs-res');

  test('seis escenarios predefinidos con su decisión y sin NaN ni Infinity', async ({ page }) => {
    await open(page, 'simulador-quality-gate');
    const umbral = DATA.umbrales_ilustrativos.completitud.minimo;
    const ind = a => ((N - a) / N) * 100;

    await scen(page, 'aceptado');
    await expect(page.locator('#gateSim .gs-badge')).toContainText('PASS');
    await expect(page.locator('#gateSim .gs-restxt')).toContainText(`${N}/${N} = ${pct(ind(0))}`);

    await scen(page, 'rechazado');
    await expect(page.locator('#gateSim .gs-badge')).toContainText('FAIL');
    await expect(page.locator('#gateSim .gs-restxt')).toContainText(`${N - 6}/${N} = ${pct(ind(6))}`);
    await expect(page.locator('#gateSim .gs-restxt')).toContainText('No cumple');

    // Igual al umbral: 19/20 = 95 % con umbral 95 % → PASS por el criterio «mayor o igual».
    await scen(page, 'igual');
    expect(ind(1)).toBe(umbral);
    await expect(page.locator('#gateSim .gs-badge')).toContainText('PASS');
    await expect(page.locator('#gateSim .gs-restxt')).toContainText(`${N - 1}/${N} = ${pct(ind(1))}`);
    await expect(page.locator('#gateSim .gs-restxt')).toContainText('exactamente igual al umbral');

    await scen(page, 'sin-datos');
    await expect(page.locator('#gateSim .gs-badge')).toContainText('SIN DATOS');
    noBadNumbers(await one(page));
    noBadNumbers(await text(page, '#gateSim'));
    await expect(page.locator('#gateSim .gs-badge')).not.toContainText('PASS');

    await scen(page, 'invalida');
    await expect(page.locator('#gateSim .gs-badge')).toContainText('REGLA INVÁLIDA');
    noBadNumbers(await one(page));

    // Falla crítica: unicidad 19/20 con umbral 100 % rechaza el lote aunque el promedio parezca alto.
    await scen(page, 'critica');
    const U = DATA.umbrales_ilustrativos;
    const inds = [100, 100, 100, 100, ind(1)];
    const avg = inds.reduce((s, v) => s + v, 0) / inds.length;
    const uavg = ['completitud', 'validez', 'consistencia', 'exactitud', 'unicidad'].reduce((s, k) => s + U[k].minimo, 0) / 5;
    expect(avg).toBeGreaterThanOrEqual(uavg);
    expect(U.unicidad.criticidad).toBe('crítica');
    const res = await text(page, '#gateSim .gs-bres');
    expect(res).toContain('FAIL · REGLA CRÍTICA');
    expect(res).toContain('falla la regla crítica Unicidad');
    expect(res).toContain(`Promedio de indicadores: ${pct(Math.round(avg * 10) / 10)}`);
    expect(res).toContain('⚠');
    expect(res).toContain('no compensa la falla');
    await expect(page.locator('#gateSim .gs-table tr.hotrow')).toHaveCount(1);
    noBadNumbers(await text(page, '#gateSim'));
  });

  test('un umbral no válido escrito a mano da regla inválida y uno válido restablece la decisión', async ({ page }) => {
    await open(page, 'simulador-quality-gate');
    await expect(page.locator('#gateSim .gs-one')).toBeVisible();
    for (const bad of ['150', '-5', '']) {
      await page.locator('#gsUmbral').fill(bad);
      await expect(page.locator('#gateSim .gs-badge')).toContainText('REGLA INVÁLIDA');
      noBadNumbers(await one(page));
    }
    await page.locator('#gsUmbral').fill('95');
    await expect(page.locator('#gateSim .gs-badge')).toContainText('PASS');
    // Todos los registros no evaluables: sin datos, no un 0 % ni un 100 % inventado.
    await page.locator('#gsNe').fill(String(N));
    await expect(page.locator('#gateSim .gs-badge')).toContainText('SIN DATOS');
    noBadNumbers(await text(page, '#gateSim'));
    // En la vista de lote también se valida el umbral manual.
    await page.locator('#gateSim [data-mode="batch"]').click();
    await page.locator('#gsb-u-validez').fill('250');
    await expect(page.locator('#gateSim .gs-bres')).toContainText('REGLA INVÁLIDA');
    await expect(page.locator('#gateSim .gs-bres')).toContainText('Lote sin decisión');
  });
});

/* ───────────── #integritySim ───────────── */

test.describe('Clase 03 · laboratorio de integridad', () => {
  const I = EXP.integridad;
  const FACT = Object.fromEntries(DATA.remediacion.facturas.map(f => [f.factura, f.accion]));

  test('ejecutar validaciones resalta los hallazgos y calcula 7/8 = 87,5 %', async ({ page }) => {
    await open(page, 'simulacion-integridad');
    await expect(page.locator('#integritySim .is-status')).toHaveText('Sin ejecutar');
    await expect(page.locator('#integritySim tr.bad')).toHaveCount(0);
    await expect(page.locator('#integritySim .is-hint')).toContainText('Ningún registro se elimina');
    await page.locator('#integritySim .is-ctl .primary').click();

    const hallazgos = [...I.pk_clientes.duplicadas, ...I.fk_nula, ...I.huerfanas, ...I.dominio_monto_positivo, ...I.regla_negocio_monto_igual_cargo];
    await expect(page.locator('#integritySim .is-status')).toHaveText(`${hallazgos.length} hallazgos en 5 validaciones`);
    // Cada identificador marcado: C07 aparece en sus dos filas de clientes.
    const marked = await page.locator('#integritySim .is-clit tr.bad td:first-child, #integritySim table[aria-label="Tabla facturas"] tr.bad td:first-child').allInnerTexts();
    const dupRows = I.pk_clientes.registros - I.pk_clientes.distintas + 1;
    expect(dupRows).toBe(2);
    expect(marked.sort()).toEqual([...I.pk_clientes.duplicadas, ...I.pk_clientes.duplicadas, ...hallazgos.slice(1)].sort());
    for (const id of hallazgos) await expect(page.locator('#integritySim')).toContainText(id);

    const evid = await text(page, '#integritySim .is-evid');
    expect(evid).toContain(`${I.fk_validas}/${I.fk_evaluadas} = ${pct(I.integridad_referencial)}`);
    expect(evid).toContain(`${I.fk_nula[0]} no evaluable`);
    expect(evid).toContain('nada se borra');
    const afectadas = hallazgos.filter(id => id.startsWith('F')).length;
    expect(evid).toContain(`Facturas sin hallazgo: ${I.facturas - afectadas} de ${I.facturas}`);
    // Acciones por defecto tomadas de dataset.remediacion.
    for (const [f, acc] of Object.entries(FACT)) await expect(page.locator(`#acc-${f}`)).toHaveValue(acc);
    await expect(page.locator('#acc-C07')).toHaveValue('aislar');
    expect(DATA.remediacion.aislar.map(a => a.customerID)).toContain('C07');
  });

  test('cambiar una acción actualiza la evidencia y los rechazados y aislados se conservan', async ({ page }) => {
    await open(page, 'simulacion-integridad');
    await page.locator('#integritySim .is-ctl .primary').click();
    const col = k => page.locator(`#integritySim .is-ec.a-${k} b`);
    const f9 = I.dominio_monto_positivo[0];
    const rech = DATA.remediacion.facturas.filter(f => f.accion === 'rechazar').map(f => f.factura);
    const aisl = DATA.remediacion.facturas.filter(f => f.accion === 'aislar').map(f => f.factura);
    await expect(col('investigar')).toContainText(f9);
    await expect(col('corregir')).toHaveText('—');
    await page.locator(`#acc-${f9}`).selectOption('corregir');
    await expect(col('corregir')).toContainText(f9);
    await expect(col('investigar')).not.toContainText(f9);
    for (const r of rech) await expect(col('rechazar')).toContainText(r);
    for (const a of aisl) await expect(col('aislar')).toContainText(a);
    await expect(col('aislar')).toContainText('C07 ×2');
    await expect(page.locator('#integritySim .is-evid')).toContainText('nada se borra');
    // Los registros afectados siguen visibles en sus tablas.
    await expect(page.locator('#integritySim table[aria-label="Tabla facturas"] tbody tr')).toHaveCount(I.facturas);
    // Cambiar el lenguaje y la validación cambia el código mostrado.
    await page.locator('#integritySim .is-langs button', { hasText: 'Pandas' }).click();
    await page.locator('#integritySim .is-find .rowbtn', { hasText: 'FK huérfana' }).click();
    await expect(page.locator('#integritySim .is-code')).toContainText('left_only');
    // Reiniciar devuelve el estado inicial.
    await page.locator('#integritySim .is-ctl button', { hasText: 'Reiniciar' }).click();
    await expect(page.locator('#integritySim .is-status')).toHaveText('Sin ejecutar');
    await expect(page.locator(`#acc-${f9}`)).toHaveCount(0);
    await page.locator('#integritySim .is-ctl .primary').click();
    await expect(page.locator(`#acc-${f9}`)).toHaveValue(FACT[f9]);
  });
});

/* ───────────── #pipelineSim ───────────── */

test.describe('Clase 03 · pipeline de validación', () => {
  const RULES = ['completitud', 'validez', 'consistencia', 'exactitud', 'unicidad'];
  // [antes, después] como pares numerador/denominador, calculados desde expected.json.
  const pair = (b, r) => {
    switch (r) {
      case 'completitud': return [b.completitud.presentes, b.completitud.celdas];
      case 'validez': return [b.validez.conformes, b.validez.evaluadas];
      case 'consistencia': return [b.consistencia.conformes, b.consistencia.evaluados];
      case 'exactitud': return [b.exactitud.confirmados.length, b.exactitud.verificables];
      default: return [b.unicidad.claves_distintas, b.unicidad.registros];
    }
  };
  const PAIR_A = Object.fromEntries(RULES.map(r => [r, pair(EXP.antes, r)]));
  const PAIR_D = Object.fromEntries(RULES.map(r => [r, pair(EXP.despues, r)]));
  const activeCode = page => page.locator('#plCode .editor-line.on .line-content').allInnerTexts().then(a => a.join('\n'));

  test('los 9 pasos con Siguiente: línea activa distinta y antes/después de expected', async ({ page }) => {
    await open(page, 'pipeline-validacion');
    await expect(page.locator('#plCount')).toHaveText('1 / 9');
    await expect(page.locator('#plPrev')).toBeDisabled();
    const seen = [];
    for (let k = 0; k < 9; k++) {
      if (k > 0) await page.locator('#plNext').click();
      await expect(page.locator('#plCount')).toHaveText(`${k + 1} / 9`);
      expect(await page.locator('#plCode .editor-line.on').count(), `paso ${k + 1}: línea activa`).toBeGreaterThan(0);
      const code = await activeCode(page);
      expect(seen, `paso ${k + 1}: la línea activa cambia`).not.toContain(code);
      seen.push(code);
      await expect(page.locator('#plNarr')).toContainText(`${k + 1}. `);
      await expect(page.locator('#plTable tbody tr')).toHaveCount(EXP.antes.registros);
      const res = await text(page, '#plRes');
      if (k === 3) for (const r of RULES) expect(res).toContain(`${PAIR_A[r][0]}/${PAIR_A[r][1]}`);
      if (k === 4) {
        const nExc = EXP.antes.completitud.faltantes.length + EXP.antes.validez.invalidas.length + EXP.antes.consistencia.no_conformes.length + EXP.antes.exactitud.detalle.length + EXP.antes.unicidad.filas_en_conflicto.length;
        expect(res).toContain(`${nExc} excepciones`);
      }
      if (k === 5) {
        for (const r of RULES) expect(res).toContain(`${PAIR_A[r][0]}/${PAIR_A[r][1]}`);
        expect(res).toContain(pf(EXP.antes.completitud.indicador));
        expect(res).toContain(pf(EXP.antes.exactitud.indicador));
        expect(res).toContain(pf(EXP.antes.unicidad.indicador));
        expect(res).not.toContain('PASS');
        expect(res).toContain('FAIL');
      }
      if (k === 6) {
        for (const q of EXP.cuarentena) expect(res).toContain(q);
        await expect(page.locator('#plTable tr.quar')).toHaveCount(DATA.remediacion.aislar.length + 1); // C12 y las dos filas de C07
        await expect(page.locator('#plTable td.f-fix')).toHaveCount(DATA.remediacion.corregir.length);
      }
      if (k === 7) {
        for (const r of RULES) expect(res).toContain(`${PAIR_A[r][0]}/${PAIR_A[r][1]}→${PAIR_D[r][0]}/${PAIR_D[r][1]}`);
        for (const r of RULES) expect(res).toContain(`${pf(EXP.gates_antes[r].indicador).replace(' %', '')}→${pf(EXP.gates_despues[r].indicador)}`);
        await expect(page.locator('#plNarr')).toContainText(`${EXP.despues.registros} filas`);
      }
      if (k === 8) {
        const tiles = page.locator('#plRes .c3l-tile');
        await expect(tiles).toHaveCount(RULES.length);
        for (let i = 0; i < RULES.length; i++) {
          const r = RULES[i];
          await expect(tiles.nth(i)).toContainText(`${EXP.gates_antes[r].resultado}→${EXP.gates_despues[r].resultado}`);
          await expect(tiles.nth(i)).toContainText(`${PAIR_D[r][0]}/${PAIR_D[r][1]}`);
        }
        const passes = RULES.filter(r => EXP.gates_despues[r].resultado === 'PASS').length;
        expect((res.match(/→PASS/g) || []).length).toBe(passes);
      }
    }
    await expect(page.locator('#plNext')).toBeDisabled();
  });

  test('Reproducir avanza solo, Pausa detiene, cambiar de diapositiva detiene y Reiniciar vuelve al paso 1', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-21T09:00:00') });
    await open(page, 'pipeline-validacion');
    await page.clock.pauseAt(new Date('2026-12-21T09:00:30'));
    const play = page.locator('#plPlay');
    await expect(play).toHaveAttribute('aria-pressed', 'false');
    await play.click();
    await expect(play).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#plCount')).toHaveText('1 / 9');
    await page.clock.runFor(3100);
    await expect(page.locator('#plCount')).toHaveText('2 / 9');
    await page.clock.runFor(3000);
    await expect(page.locator('#plCount')).toHaveText('3 / 9');
    // Pausa
    await play.click();
    await expect(play).toHaveAttribute('aria-pressed', 'false');
    await page.clock.runFor(10_000);
    await expect(page.locator('#plCount')).toHaveText('3 / 9');
    // Cambiar de diapositiva detiene la reproducción.
    await play.click();
    await expect(play).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#count')).toContainText('23 /');
    await expect(play).toHaveAttribute('aria-pressed', 'false');
    await page.clock.runFor(10_000);
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('#count')).toContainText('22 /');
    await expect(page.locator('#plCount')).toHaveText('3 / 9');
    // Llega al final por sí solo, se detiene y Reiniciar vuelve al paso 1.
    await play.click();
    await page.clock.runFor(3000 * 8);
    await expect(page.locator('#plCount')).toHaveText('9 / 9');
    await expect(play).toHaveAttribute('aria-pressed', 'false');
    await page.locator('#plReset').click();
    await expect(page.locator('#plCount')).toHaveText('1 / 9');
    await expect(page.locator('#plPrev')).toBeDisabled();
    await expect(play).toHaveAttribute('aria-pressed', 'false');
  });
});

/* ───────────── #monitorSim ───────────── */

test.describe('Clase 03 · monitoreo histórico', () => {
  const M = EXP.monitoreo;
  const lot = id => DATA.monitoreo.lotes.find(l => l.lote === id);
  const qot = id => M.lotes.find(l => l.lote === id);
  const select = (page, id) => page.locator(`#monLots button[data-lot="${id}"]`).click();

  test('S5 y S6 incumplen con 80,0 %; S1 a S4, S7 y S8 cumplen', async ({ page }) => {
    await open(page, 'monitoreo-historico');
    await expect(page.locator('#monChart svg')).toBeVisible();
    await expect(page.locator('#monLots button')).toHaveCount(M.lotes.length);
    for (const q of M.lotes) {
      const btn = page.locator(`#monLots button[data-lot="${q.lote}"]`);
      if (q.incumple.length) await expect(btn).toContainText('✕');
      else await expect(btn).not.toContainText('✕');
    }
    expect(M.lotes_con_incumplimiento).toEqual(['S5', 'S6']);
    for (const id of M.lotes_con_incumplimiento) {
      await select(page, id);
      const q = qot(id);
      const d = await text(page, '#monDetail');
      expect(d).toContain('Incumple');
      expect(d).toContain(pf(q.completitud_email));
      expect(pf(q.completitud_email)).toBe('80,0 %');
      expect(d).toContain(`${lot(id).email_presentes}/${lot(id).registros}`);
      await expect(page.locator('#monDetail td.ko')).toHaveCount(q.incumple.length);
    }
    // Un círculo de alerta por cada incumplimiento en el gráfico.
    await expect(page.locator('#monChart circle[r="13"]')).toHaveCount(M.lotes.reduce((n, q) => n + q.incumple.length, 0));
    for (const q of M.lotes.filter(x => !x.incumple.length)) {
      await select(page, q.lote);
      await expect(page.locator('#monDetail .c3l-chip')).toHaveText('Cumple');
      await expect(page.locator('#monDetail td.ko')).toHaveCount(0);
    }
  });

  test('S6 muestra 176/220 y la hipótesis; la causa confirmada solo aparece tras Investigar', async ({ page }) => {
    await open(page, 'monitoreo-historico');
    await select(page, 'S6');
    const l = lot('S6');
    await expect(page.locator('#monDetail')).toContainText(`${l.email_presentes}/${l.registros}`);
    expect(`${l.email_presentes}/${l.registros}`).toBe('176/220');
    await expect(page.locator('#monDetail .c3l-box.hyp')).toContainText(DATA.monitoreo.hipotesis);
    await expect(page.locator('#monDetail .c3l-box.hyp')).toContainText('Posible causa (hipótesis)');
    await expect(page.locator('#monDetail')).not.toContainText('Causa confirmada');
    await expect(page.locator('#monDetail')).not.toContainText(DATA.monitoreo.causa_confirmada);
    await expect(page.locator('#monDetail')).toContainText('Sin investigar');
    await page.locator('#monInvestigar').click();
    await expect(page.locator('#monDetail .c3l-box.conf')).toContainText('Causa confirmada tras investigar');
    await expect(page.locator('#monDetail .c3l-box.conf')).toContainText(DATA.monitoreo.causa_confirmada);
    for (const r of ['Data Owner', 'Data Steward', 'Data Custodian']) await expect(page.locator('#monDetail .c3l-roles')).toContainText(r);
    await expect(page.locator('#monDetail')).toContainText('Acción correctiva');
    await expect(page.locator('#monDetail')).toContainText('Revalidación');
    // La causa confirmada es por lote: otro lote que incumple sigue como hipótesis.
    await select(page, 'S5');
    await expect(page.locator('#monDetail')).not.toContainText('Causa confirmada');
    await expect(page.locator('#monInvestigar')).toBeVisible();
  });

  test('el aviso de que la coincidencia temporal no prueba causalidad siempre es visible', async ({ page }) => {
    await open(page, 'monitoreo-historico');
    const note = page.locator('#monCausalidad');
    for (const id of M.lotes.map(q => q.lote)) {
      await select(page, id);
      await expect(note).toBeVisible();
      await expect(note).toContainText('no prueba causalidad');
    }
    await select(page, 'S5');
    await page.locator('#monInvestigar').click();
    await expect(note).toBeVisible();
    await expect(note).toContainText('hipótesis');
  });

  test('S7 y S8 aparecen como revalidación con la completitud recuperada', async ({ page }) => {
    await open(page, 'monitoreo-historico');
    for (const id of ['S7', 'S8']) {
      await select(page, id);
      const d = await text(page, '#monDetail');
      expect(d).toContain('Revalidación');
      expect(d).toContain('Cumple');
      expect(d).toContain(pf(qot(id).completitud_email));
      expect(d).toContain(`${lot(id).email_presentes}/${lot(id).registros}`);
    }
    // S4 es el último lote previo al despliegue: no es revalidación.
    await select(page, 'S4');
    await expect(page.locator('#monDetail')).not.toContainText('Revalidación');
  });
});

/* ───────────── Descanso ───────────── */

test.describe('Clase 03 · descanso', () => {
  test('al terminar el descanso se anuncia en una región aria-live', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-28T09:00:00') });
    await open(page, 'descanso');
    const live = page.locator('#timerLive');
    await expect(live).toHaveAttribute('aria-live', 'polite');
    await expect(live).toHaveText('');
    await expect(page.locator('#timerDisplay')).toHaveText('10:00');
    await page.locator('#timerStart').click();
    await page.clock.runFor(601_000);
    await expect(page.locator('#timerDisplay')).toHaveText('00:00');
    await expect(live).toHaveText('Descanso terminado');
    await page.locator('#timerReset').click();
    await expect(live).toHaveText('');
    await expect(page.locator('#timerDisplay')).toHaveText('10:00');
  });
});

/* ───────────── Robustez transversal ───────────── */

test.describe('Clase 03 · simulaciones: consola y desbordes', () => {
  test('a 1280×720 ningún contenedor de simulación desborda la diapositiva ni produce errores de consola', async ({ page }) => {
    // La consola la vigila el fixture de helpers.js: cualquier console.error o pageerror falla la prueba.
    await page.setViewportSize({ width: 1280, height: 720 });

    await open(page, 'laboratorio-dimensiones');
    for (const name of ['Completitud', 'Consistencia', 'Exactitud', 'Validez', 'Unicidad']) {
      await page.locator('.dl-tabs button').filter({ hasText: new RegExp(`^${name}`) }).click();
      await rowBtn(page, '.dl-table', 'C04').click();
      await expectFits(page, 'dimLab', name);
    }

    await open(page, 'simulador-quality-gate');
    await expectFits(page, 'gateSim', 'una regla');
    for (const k of ['aceptado', 'rechazado', 'igual', 'sin-datos', 'invalida', 'critica']) {
      await page.locator(`#gateSim [data-scenario="${k}"]`).click();
      await expectFits(page, 'gateSim', k);
    }

    await open(page, 'simulacion-integridad');
    await expectFits(page, 'integritySim', 'inicial');
    await page.locator('#integritySim .is-ctl .primary').click();
    await expectFits(page, 'integritySim', 'tras ejecutar');
    await page.locator('#integritySim .is-langs button', { hasText: 'Pandas' }).click();
    await page.locator('#integritySim .is-find .rowbtn', { hasText: 'FK huérfana' }).click();
    await expectFits(page, 'integritySim', 'pandas');

    await open(page, 'pipeline-validacion');
    for (let k = 0; k < 9; k++) {
      if (k > 0) await page.locator('#plNext').click();
      await expectFits(page, 'pipelineSim', `paso ${k + 1}`);
    }

    await open(page, 'monitoreo-historico');
    for (const q of EXP.monitoreo.lotes) {
      await page.locator(`#monLots button[data-lot="${q.lote}"]`).click();
      await expectFits(page, 'monitorSim', q.lote);
      if (q.incumple.length) {
        await page.locator('#monInvestigar').click();
        await expectFits(page, 'monitorSim', `${q.lote} investigado`);
      }
    }
  });
});
