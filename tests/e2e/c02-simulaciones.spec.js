// Clase 02 · simulaciones de la presentación: ETL/ELT, laboratorio, consultas, caso de gobernanza y descanso.
// Las cifras esperadas se calculan aquí de forma independiente a partir de los mismos datos sintéticos declarados.
import { test, expect, openDeck } from './helpers.js';

const DECK = 'clases/02/presentacion.html';
const open = (page, id) => openDeck(page, `?diapositiva=${id}`, DECK);

/* ───────────── Cálculo independiente: laboratorio ───────────── */
const RAW = [
  ['C01', 'Female', 'Month-to-month', 1, '29.85', '29.85', 'No'],
  ['C02', 'male ', 'One year', 34, '56.95', '1889.5', 'No'],
  ['C03', 'Male', 'month-to-month', 2, '53.85', '108.15', 'Yes'],
  ['C03', 'Male', 'month-to-month', 2, '53.85', '108.15', 'Yes'],
  ['C04', 'F', 'Two year', 45, '42.30', '1840.75', 'No'],
  ['C05', 'Female', 'Month-to-month ', 8, '70.70', '', 'Yes'],
  ['C06', 'female', 'One year', 22, ' 89.10', '1949.4', 'no'],
  ['C07', 'Male', 'Two year', -3, '99.65', '820.5', 'No'],
  ['C08', null, 'Month-to-month', 10, 'abc', '301.9', 'Yes'],
  ['C09', 'Male', 'month to month', 0, '20.25', ' ', 'No']
];
const COLS = ['customerID', 'gender', 'Contract', 'tenure', 'MonthlyCharges', 'TotalCharges', 'Churn'];
const GENERO = { f: 'Female', female: 'Female', male: 'Male' };
const CONTRATO = { 'month-to-month': 'Month-to-month', 'month to month': 'Month-to-month', 'one year': 'One year', 'two year': 'Two year' };
const num = s => { const t = s.trim(); return /^\d+(\.\d+)?$/.test(t) ? parseFloat(t) : null; };

function lab() {
  let rows = RAW.map(r => ({ id: r[0], gender: r[1], contract: r[2], tenure: r[3], monthly: r[4], total: r[5], churn: r[6] }));
  rows = rows.map(r => {
    const g = r.gender === null ? null : GENERO[r.gender.trim().toLowerCase()] ?? null;
    const c = CONTRATO[r.contract.trim().toLowerCase()] ?? null;
    const ch = r.churn.trim(); const churn = ch.charAt(0).toUpperCase() + ch.slice(1).toLowerCase();
    const monthly = num(r.monthly); let total = num(r.total);
    const tenure = r.tenure < 0 ? null : r.tenure;
    if (total === null && tenure === 0) total = 0;
    return { id: r.id, gender: g, contract: c, tenure, monthly, total, churn };
  });
  const seen = new Set();
  const final = rows.filter(r => { const k = JSON.stringify(r); if (seen.has(k)) return false; seen.add(k); return true; });
  const text = r => [r.id, r.gender, r.contract, r.tenure, r.monthly, r.total, r.churn].map(v => (v === null ? 'NaN' : String(v)));
  const nulls = final.reduce((n, r) => n + text(r).filter(v => v === 'NaN').length, 0);
  return { final, finalText: final.map(text), nulls, dupBefore: RAW.length - new Set(RAW.map(r => JSON.stringify(r))).size };
}
const LAB = lab();

/* ───────────── ETL / ELT ───────────── */
const EE_RAW = [['month to month ', '29.85'], ['One year', ' 56.95'], ['two year', 'abc'], ['Month-to-month', '70.70 '], ['one year ', '42.30'], ['Two year', '89.10']];

test.describe('Clase 02 · ETL vs. ELT', () => {
  test('las cinco etapas avanzan y el destino ETL no conserva crudos mientras el ELT sí', async ({ page }) => {
    await open(page, 'simulacion-etl-elt');
    const n = EE_RAW.length;
    await expect(page.locator('#eeClock')).toHaveText('Etapa 1 / 5');
    await expect(page.locator('#eeBack')).toBeDisabled();
    // Recuentos de la etapa 1, calculados de forma independiente.
    const labels = EE_RAW.filter(([c]) => { const t = c.trim().toLowerCase(); return c !== CONTRATO[t]; }).length + EE_RAW.filter(([, v]) => v !== v.trim()).length;
    const conversions = EE_RAW.filter(([, v]) => num(v) !== null).length;
    const invalid = EE_RAW.filter(([, v]) => num(v) === null).length;
    const note = await page.locator('#eeNote').innerText();
    expect(note).toContain(`${labels} celdas con espacios o etiquetas no estándar`);
    expect(note).toContain(`${conversions} conversiones de tipo`);
    expect(note).toContain(`${invalid} cargo no numérico`);
    expect(note).not.toContain('9 celdas tienen');
    for (let i = 2; i <= 5; i++) {
      await page.locator('#eeStep').click();
      await expect(page.locator('#eeClock')).toHaveText(`Etapa ${i} / 5`);
    }
    await expect(page.locator('#eeStep')).toBeDisabled();
    const holdsOf = async lane => (await page.locator(`.ee-lane.${lane} .ee-card .holds`).allInnerTexts());
    const etl = (await holdsOf('etl'))[4], elt = (await holdsOf('elt'))[4];
    const crudoEtl = Number(/Crudo:\s*(\d+)/.exec(etl)[1]);
    const crudoElt = Number(/Crudo:\s*(\d+)/.exec(elt)[1]);
    const trElt = Number(/Transformados:\s*(\d+)/.exec(elt)[1]);
    expect(crudoEtl).toBe(0);
    expect(crudoElt).toBe(n);
    expect(trElt).toBe(n);
    // La primera aparición del área de preparación lleva el rótulo de literatura externa.
    await expect(page.locator('.ee-lane.etl')).toContainText('(concepto de literatura externa)');
    await expect(page.locator('#eeNote')).toContainText('Ninguna es superior en general');
  });

  test('ejecutar avanza solo, cambiar de diapositiva detiene la animación y reiniciar vuelve a la etapa 1', async ({ page }) => {
    await open(page, 'simulacion-etl-elt');
    const run = page.locator('#eeRun');
    await expect(run).not.toHaveAttribute('aria-pressed', /.*/);
    await expect(run).toContainText('Ejecutar');
    await run.click();
    await expect(run).toContainText('Pausar');
    await expect(page.locator('#eeClock')).toHaveText('Etapa 2 / 5');
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(2300);
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('#eeRun')).toContainText('Ejecutar');
    const clock = await page.locator('#eeClock').innerText();
    await page.waitForTimeout(2300);
    await expect(page.locator('#eeClock')).toHaveText(clock);
    await page.locator('#eeStep').click();
    await page.locator('#eeReset').click();
    await expect(page.locator('#eeClock')).toHaveText('Etapa 1 / 5');
    await expect(run).toContainText('Ejecutar');
  });
});

/* ───────────── Laboratorio ───────────── */

const metric = (page, label) => page.locator('#labMetrics > div').filter({ hasText: label }).locator('b');
const labRows = async page => page.locator('#labTable tbody tr:not(.gone)').evaluateAll(trs => trs.map(tr => [...tr.cells].map(td => td.textContent.trim())));

test.describe('Clase 02 · laboratorio de transformación', () => {
  test('Aplicar todo: 10→9 filas, 1→0 duplicados, 4 celdas nulas y tabla final igual al cálculo independiente', async ({ page }) => {
    await open(page, 'laboratorio-transformacion');
    await expect(page.locator('#labCount')).toHaveText('Paso 0 / 8');
    await expect(metric(page, 'Filas')).toHaveText(String(RAW.length));
    await expect(page.locator('#labLog .lg')).toHaveCount(1);
    await page.locator('#labAll').click();
    await expect(page.locator('#labCount')).toHaveText('Paso 8 / 8');
    expect(LAB.final.length).toBe(9);
    expect(LAB.dupBefore).toBe(1);
    expect(LAB.nulls).toBe(4);
    await expect(metric(page, 'Filas')).toHaveText(`${RAW.length} → ${LAB.final.length}`);
    await expect(metric(page, 'Duplicados exactos')).toHaveText(`${LAB.dupBefore} → 0`);
    await expect(metric(page, 'Celdas nulas')).toHaveText(`1 → ${LAB.nulls}`);
    expect(await labRows(page)).toEqual(LAB.finalText);
    // Una entrada del registro por paso aplicado (el paso 0 es la copia de trabajo).
    await expect(page.locator('#labLog .lg')).toHaveCount(9);
    await expect(page.locator('#labNext')).toBeDisabled();
    await expect(page.locator('#labAll')).toBeDisabled();
  });

  test('paso a paso, paso anterior y reiniciar vuelven al estado inicial', async ({ page }) => {
    await open(page, 'laboratorio-transformacion');
    for (let k = 1; k <= 3; k++) {
      await page.locator('#labNext').click();
      await expect(page.locator('#labCount')).toHaveText(`Paso ${k} / 8`);
      await expect(page.locator('#labLog .lg')).toHaveCount(k + 1);
    }
    await page.locator('#labPrev').click();
    await expect(page.locator('#labCount')).toHaveText('Paso 2 / 8');
    await expect(page.locator('#labLog .lg')).toHaveCount(3);
    await page.locator('#labAll').click();
    await page.locator('#labReset').click();
    await expect(page.locator('#labCount')).toHaveText('Paso 0 / 8');
    await expect(page.locator('#labPrev')).toBeDisabled();
    await expect(page.locator('#labLog .lg')).toHaveCount(1);
    await expect(metric(page, 'Filas')).toHaveText('10');
    const initial = await labRows(page);
    expect(initial).toHaveLength(RAW.length);
    expect(initial[0][0]).toBe('C01');
    expect(initial[3][0]).toBe('C03');
    await expect(page.locator('#labCode')).toContainText('df = raw.copy()');
  });
});

/* ───────────── Consultas ───────────── */

test.describe('Clase 02 · consultas sobre el conjunto ajustado', () => {
  test('agrupación con tasa por contrato y cambio de operación actualiza Pandas y SQL', async ({ page }) => {
    await open(page, 'simulacion-consultas');
    const mtm = LAB.final.filter(r => r.contract === 'Month-to-month');
    const ab = mtm.filter(r => r.churn === 'Yes').length;
    expect([ab, mtm.length]).toEqual([3, 5]);
    await page.locator('#qOps button[data-op="agg"]').click();
    await expect(page.locator('#qMeasure')).toHaveValue('rate');
    await expect(page.locator('#qBy')).toHaveValue('Contract');
    const rows = await page.locator('#qTable tbody tr').evaluateAll(trs => trs.map(tr => [...tr.cells].map(td => td.textContent.trim())));
    const row = rows.find(r => r[0] === 'Month-to-month');
    expect(row.slice(1)).toEqual([String(mtm.length), String(ab), String(+(ab / mtm.length).toFixed(3))]);
    await expect(page.locator('#qInterp')).toContainText(`${ab} de ${mtm.length} (60,0 %)`);
    const aggPandas = await page.locator('#qPandas').innerText();
    const aggSql = await page.locator('#qSql').innerText();
    expect(aggPandas).toContain('groupby');
    expect(aggSql).toContain('GROUP BY Contract');
    await page.locator('#qOps button[data-op="filter"]').click();
    await expect(page.locator('#qPandas')).toContainText('df[df["Contract"] ==');
    await expect(page.locator('#qSql')).toContainText('WHERE Contract');
    expect(await page.locator('#qPandas').innerText()).not.toBe(aggPandas);
    expect(await page.locator('#qSql').innerText()).not.toBe(aggSql);
    await page.locator('#qOps button[data-op="sort"]').click();
    await expect(page.locator('#qPandas')).toContainText('sort_values');
    await expect(page.locator('#qSql')).toContainText('ORDER BY');
    await expect(page.locator('#qOps button[data-op="sort"]')).toHaveAttribute('aria-pressed', 'true');
  });
});

/* ───────────── Caso de gobernanza ───────────── */

const pick = async (page, f, v) => page.selectOption(`#gS_${f}`, v);

test.describe('Clase 02 · caso de gobernanza', () => {
  test('respuesta de referencia correcta, respuesta errónea incorrecta, Steward y Custodian aceptados al implementar, reinicio', async ({ page }) => {
    await open(page, 'caso-gobernanza');
    await expect(page.locator('#gScore')).toHaveText('Comprobadas: 0 / 5');
    // Referencia de la situación 1: decide Owner, coordina Steward, implementa Custodian.
    await pick(page, 'decide', 'owner'); await pick(page, 'coord', 'steward'); await pick(page, 'impl', 'custodian');
    await page.locator('#gCheck').click();
    await expect(page.locator('#gFeed .fb.ok')).toHaveCount(3);
    await expect(page.locator('#gFeed')).toContainText('3 de 3 son correctas');
    await expect(page.locator('#gScore')).toHaveText('Comprobadas: 1 / 5');
    await expect(page.locator('#gRaci')).toContainText('no es una norma universal');
    // Implementa: el Steward también es correcto y la retroalimentación explica la diferencia de modelos.
    await pick(page, 'impl', 'steward');
    await page.locator('#gCheck').click();
    await expect(page.locator('#gFeed .fb.ok')).toHaveCount(3);
    await expect(page.locator('#gFeed .fb.no')).toHaveCount(0);
    // Se comprueban términos clave, no la redacción exacta, para tolerar cambios editoriales.
    await expect(page.locator('#gFeed')).toContainText(/Steward/);
    await expect(page.locator('#gFeed')).toContainText(/Custodian/);
    // Respuesta errónea.
    await pick(page, 'decide', 'steward');
    await pick(page, 'impl', 'owner');
    await page.locator('#gCheck').click();
    await expect(page.locator('#gFeed .fb.no')).toHaveCount(2);
    await expect(page.locator('#gFeed .fb.ok')).toHaveCount(1);
    await expect(page.locator('#gFeed')).toContainText('1 de 3 son correctas');
    // Reiniciar la situación.
    await page.locator('#gReset').click();
    await expect(page.locator('#gScore')).toHaveText('Comprobadas: 0 / 5');
    await expect(page.locator('#gS_decide')).toHaveValue('');
    await expect(page.locator('#gS_impl')).toHaveValue('');
    await expect(page.locator('#gFeed .fb')).toHaveCount(0);
    await expect(page.locator('#gRaci table')).toHaveCount(0);
    // Otra situación técnica: Steward y Custodian aceptados en «implementa».
    await page.locator('#gTabs button').nth(2).click();
    await pick(page, 'decide', 'steward'); await pick(page, 'coord', 'steward'); await pick(page, 'impl', 'steward');
    await page.locator('#gCheck').click();
    await expect(page.locator('#gFeed .fb.ok')).toHaveCount(3);
  });
});

/* ───────────── Descanso ───────────── */

test.describe('Clase 02 · descanso', () => {
  test('al terminar el descanso se anuncia en una región aria-live', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-21T09:00:00') });
    await open(page, 'descanso');
    const live = page.locator('#timerLive');
    await expect(live).toHaveAttribute('aria-live', 'polite');
    await expect(live).toHaveText('');
    await page.locator('#timerStart').click();
    await page.clock.runFor(601000);
    await expect(page.locator('#timerDisplay')).toHaveText('00:00');
    await expect(live).toHaveText('Descanso terminado');
    await page.locator('#timerReset').click();
    await expect(live).toHaveText('');
    await expect(page.locator('#timerDisplay')).toHaveText('10:00');
  });
});
