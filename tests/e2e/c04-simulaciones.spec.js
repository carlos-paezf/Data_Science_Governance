// Clase 04 · simulaciones de la presentación: JOIN, laboratorio de integración, arquitecturas, estrella,
// agregación, K-Means y árbol de decisión. Los valores esperados se leen de tests/fixtures/c04/expected.json
// y dataset.json (nunca se copian a mano).
import { readFileSync } from 'node:fs';
import { test, expect, openDeck } from './helpers.js';

const FIXTURES = new URL('../fixtures/c04/', import.meta.url);
const EXP = JSON.parse(readFileSync(new URL('expected.json', FIXTURES), 'utf8'));
const DATA = JSON.parse(readFileSync(new URL('dataset.json', FIXTURES), 'utf8'));
const DECK = 'clases/04/presentacion.html';
const open = (page, id) => openDeck(page, `?diapositiva=${id}`, DECK);

const norm = s => String(s).replace(/\s+/g, ' ').trim();
const text = async (page, sel) => norm(await page.locator(sel).evaluate(e => e.innerText ?? e.textContent));
/** Número con separador de miles (espacio, normalizado): 1406800 -> «1 406 800». */
const nf = n => (n < 0 ? '−' : '') + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const nd = (n, d) => { const [i, f] = Math.abs(n).toFixed(d).split('.'); return (n < 0 ? '−' : '') + nf(Number(i)).replace('−', '') + (f ? ',' + f : ''); };
const pct = x => (x === null ? '—' : x === 100 ? '100 %' : x.toFixed(1).replace('.', ',') + ' %');
const noBad = t => expect(t).not.toMatch(/NaN|Infinity|undefined/);
const chip = (t, label) => { const m = new RegExp(`${label.replace(/[.()]/g, '\\$&')} (\\d+)`).exec(t); return m ? Number(m[1]) : null; };

const SLIDES = { joinSim: 'fusion-joins', integrationLab: 'laboratorio-integracion', archSim: 'arquitecturas-analiticas', starSim: 'esquema-estrella', aggLab: 'laboratorio-agregacion', kmeansSim: 'kmeans', treeSim: 'arbol-decision' };

/** El contenedor cabe en la diapositiva activa: sin cruzar el pie, sin desbordes propios ni de sus hijos (salvo zonas con desplazamiento). */
async function expectFits(page, id, tag = '') {
  const r = await page.evaluate(rootId => {
    const root = document.getElementById(rootId);
    const slide = root.closest('.slide');
    const s = slide.getBoundingClientRect();
    const f = slide.querySelector('.slide-footer').getBoundingClientRect();
    const b = root.getBoundingClientRect();
    const bad = [];
    if (b.left < s.left - 1 || b.right > s.right + 1) bad.push(`horizontal ${Math.round(b.left)}..${Math.round(b.right)}`);
    if (b.bottom > f.top + 1) bad.push(`vertical: base ${Math.round(b.bottom)} > pie ${Math.round(f.top)}`);
    if (root.scrollWidth > root.clientWidth + 1) bad.push(`scrollWidth ${root.scrollWidth} > ${root.clientWidth}`);
    if (root.scrollHeight > root.clientHeight + 1) bad.push(`scrollHeight ${root.scrollHeight} > ${root.clientHeight}`);
    root.querySelectorAll('*').forEach(e => {
      if (e.closest('svg') || e.closest('.c4-sr') || (e.parentElement && e.parentElement.closest('.c4-tw, pre, .c4-archsel, .c4-layers, .c4-archside, .c4-treewrap'))) return;
      const q = e.getBoundingClientRect();
      if (q.width && (q.right > b.right + 1 || q.bottom > b.bottom + 1)) bad.push(`${e.tagName}.${e.className} sale del contenedor (${Math.round(q.right - b.right)}, ${Math.round(q.bottom - b.bottom)})`);
    });
    return bad.slice(0, 5);
  }, id);
  expect(r, `#${id} ${tag}`).toEqual([]);
}

/* ───────────── #joinSim ───────────── */

test.describe('Clase 04 · simulador de JOIN', () => {
  test('todos los escenarios × tipos × semánticas coinciden con expected.join', async ({ page }) => {
    await open(page, SLIDES.joinSim);
    let combos = 0;
    for (const [esc, ex] of Object.entries(EXP.join)) {
      await page.selectOption('#joinEscenario', esc);
      for (const [tipo, sems] of Object.entries(ex.resultados)) {
        for (const sem of ['sql', 'pandas']) {
          const r = sems[sem];
          await page.selectOption('#joinTipo', tipo);
          await page.selectOption('#joinSemantica', sem);
          const t = await text(page, '#joinSim');
          const tag = `${esc}/${tipo}/${sem}`;
          noBad(await text(page, '#joinSim .c4-col:nth-child(2) .c4-tw'));
          expect(chip(t, 'Filas izq.'), tag).toBe(ex.filas_izq);
          expect(chip(t, 'Filas der.'), tag).toBe(ex.filas_der);
          expect(chip(t, 'Resultado'), tag).toBe(r.filas);
          expect(chip(t, 'Coincidentes'), tag).toBe(r.coincidentes);
          expect(chip(t, 'Izq. sin coincidencia'), tag).toBe(r.izq_sin_coincidencia);
          expect(chip(t, 'Der. sin coincidencia'), tag).toBe(r.der_sin_coincidencia);
          expect(t, tag).toContain(`Cardinalidad observada ${ex.cardinalidad}`);
          if (r.suma_antes !== null) expect(t, tag).toContain(`${nf(r.suma_antes)} → ${nf(r.suma_despues)}`);
          else expect(t, tag).not.toContain('Suma de valor');
          expect(await page.locator('#joinSim .c4-col:nth-child(2) tbody tr').count(), `${tag} filas de la tabla`).toBe(r.filas || 1);
          combos++;
        }
      }
    }
    expect(combos).toBeGreaterThanOrEqual(6 * 5 * 2);
  });

  test('el aviso indica cuándo la semántica de nulos cambia el resultado', async ({ page }) => {
    await open(page, SLIDES.joinSim);
    const n = EXP.join.claves_nulas.resultados.inner;
    await page.selectOption('#joinEscenario', 'claves_nulas');
    await page.selectOption('#joinTipo', 'inner');
    await page.selectOption('#joinSemantica', 'sql');
    const aviso = await text(page, '#joinSim .c4-aviso');
    expect(aviso).toContain('cambia el resultado');
    expect(aviso).toContain(`SQL (NULL ≠ NULL) hay ${n.sql.filas} filas`);
    expect(aviso).toContain(`pandas.merge (NaN empareja con NaN) hay ${n.pandas.filas}`);
    await expect(page.locator('#joinSim .c4-aviso')).toHaveClass(/warn/);
    // Un escenario sin nulos no cambia con la semántica.
    await page.selectOption('#joinEscenario', 'uno_a_muchos');
    await expect(page.locator('#joinSim .c4-aviso')).not.toHaveClass(/warn/);
    // Cross ignora la clave.
    await page.selectOption('#joinTipo', 'cross');
    expect(await text(page, '#joinSim .c4-aviso')).toContain('ignora la clave');
  });

  test('muestra código SQL y pandas equivalentes con la clave y la marca de filas', async ({ page }) => {
    await open(page, SLIDES.joinSim);
    await page.selectOption('#joinTipo', 'full');
    const code = await text(page, '#joinSim .c4-col:nth-child(3)');
    expect(code).toContain('FULL OUTER JOIN');
    expect(code).toContain('how="outer"');
    await expect(page.locator('#joinSim .c4-col:nth-child(1) th.key')).toHaveCount(2);
    await expect(page.locator('#joinSim .c4-col:nth-child(2) tr.r-warn, #joinSim .c4-col:nth-child(2) tr.r-viol').first()).toBeVisible();
  });
});

/* ───────────── #integrationLab ───────────── */

test.describe('Clase 04 · laboratorio de integración', () => {
  const I = EXP.integracion;
  const next = page => page.locator('#integrationLab button', { hasText: 'Paso ▶' }).click();

  test('recorre los 10 pasos con las cifras de expected.integracion', async ({ page }) => {
    await open(page, SLIDES.integrationLab);
    expect(await text(page, '#integrationLab .c4-badge')).toContain('Originales intactos');
    const pasos = [];
    for (let i = 0; i < 10; i++) {
      expect(await text(page, '#integrationLab .c4-count')).toBe(`Paso ${i + 1} de 10`);
      pasos.push(await text(page, '#integrationLab'));
      noBad(pasos[i]);
      if (i < 9) await next(page);
    }
    const cargar = Object.keys(I.cargar);
    expect(cargar.length).toBeGreaterThan(0);
    expect(pasos[0]).toContain('crm_clientes 11×6');
    expect(pasos[5]).toContain(`CRM: ${I.validar_claves.crm.registros} filas → ${I.validar_claves.crm.consolidados}`);
    expect(pasos[5]).toContain('13 válidas, 1 rechazada, 1 pendiente');
    expect(pasos[7]).toContain(`${I.integrar.facturas_validas} facturas`);
    expect(pasos[8]).toContain(`Σ valor_total = ${nf(I.validar_resultado.suma_valor_total)}`);
    expect(pasos[8]).toContain(`Σ tickets = ${I.validar_resultado.suma_n_tickets}`);
    expect(pasos[9]).toContain(`${I.evidencias.length} evidencias`);
    // Última tabla: una fila por evidencia, con rechazado / pendiente / conflicto / consolidado.
    expect(await page.locator('#integrationLab .c4-panes tbody tr').count()).toBe(I.evidencias.length);
    for (const e of I.evidencias) expect(pasos[9] + (await text(page, '#integrationLab .c4-panes'))).toContain(e.registro);
  });

  test('identifica rechazados, pendientes, conflictos y la nota de identidad semántica', async ({ page }) => {
    await open(page, SLIDES.integrationLab);
    expect(await text(page, '#integrationLab .c4-lists')).toContain('se determina en el paso 6');
    await page.locator('#integrationLab .c4-step').nth(5).click();
    const l = await text(page, '#integrationLab .c4-lists');
    const ev = I.evidencias;
    for (const e of ev.filter(x => x.decision === 'rechazado' || x.decision === 'pendiente')) expect(l).toContain(e.registro);
    expect(l).toMatch(/Rechazados: F14/);
    expect(l).toMatch(/Pendientes: .*F13.*T07.*T08/);
    await page.locator('#integrationLab .c4-step').nth(6).click();
    const c = I.resolver_conflictos.conflictos[0];
    expect(await text(page, '#integrationLab .c4-lists')).toContain(`${c.cliente}: CRM ${c.valor_crm} / ERP ${c.valor_erp} → ${c.decision}`);
    const nota = await text(page, '#integrationLab .c4-note');
    expect(nota).toContain('Igualdad de ID ≠ identidad semántica');
    const dup = I.validar_claves.crm.duplicados[0];
    expect(nota).toContain(`${dup.customer_id} aparece ${dup.filas} veces`);
    expect(nota).toContain(dup.canonico.nombre);
    const t07 = I.validar_claves.soporte.tickets.find(t => t.estado === 'pendiente' && t.motivo === 'conflicto de identidad');
    expect(nota).toContain(`${t07.ticket} trae cliente_ref ${t07.cliente_ref}`);
    expect(nota).toContain('no se asigna');
  });

  test('tabla integrada: 10 clientes, C09 sin facturas ni tickets, C03 con factura sin valor', async ({ page }) => {
    await open(page, SLIDES.integrationLab);
    await page.locator('#integrationLab .c4-step').nth(7).click();
    const filas = page.locator('#integrationLab .c4-panes .after tbody tr');
    expect(await filas.count()).toBe(I.validar_resultado.filas);
    const c09 = norm(await filas.filter({ hasText: /^C09/ }).innerText());
    expect(c09).toContain('0');
    await page.locator('#integrationLab .c4-step').nth(8).click();
    const t = await text(page, '#integrationLab .c4-panes');
    expect(t).toContain(nf(I.validar_resultado.suma_valor_total));
    expect(t).toContain(I.validar_resultado.clientes_sin_facturas.join(', '));
    expect(t).toContain('✓ cumple');
    expect(t).not.toContain('✗ no cumple');
  });

  test('los originales no cambian: las tablas «Antes» coinciden con dataset.json', async ({ page }) => {
    await open(page, SLIDES.integrationLab);
    await page.locator('#integrationLab .c4-step').nth(5).click();
    const antes = page.locator('#integrationLab .c4-panes .before tbody tr');
    expect(await antes.count()).toBe(DATA.fuentes.crm_clientes.length);
    const mismo = await page.evaluate(() => JSON.stringify(window.C04Data.fuentes));
    expect(JSON.parse(mismo)).toEqual(DATA.fuentes);
  });

  test('reproducir, pausar, atrás, reiniciar y stop()', async ({ page }) => {
    await page.clock.install();
    await open(page, SLIDES.integrationLab);
    const count = () => text(page, '#integrationLab .c4-count');
    await page.locator('#integrationLab button', { hasText: 'Reproducir' }).click();
    await expect(page.locator('#integrationLab button.primary')).toContainText('Pausar');
    await expect(page.locator('#integrationLab button.primary')).toHaveAttribute('aria-pressed', 'true');
    await page.clock.runFor(2500);
    expect(await count()).toBe('Paso 2 de 10');
    await page.locator('#integrationLab button', { hasText: 'Pausar' }).click();
    await page.clock.runFor(10000);
    expect(await count()).toBe('Paso 2 de 10');
    await page.locator('#integrationLab button', { hasText: 'Atrás' }).click();
    expect(await count()).toBe('Paso 1 de 10');
    // La reproducción llega al final y se detiene sola.
    await page.locator('#integrationLab button', { hasText: 'Reproducir' }).click();
    await page.clock.runFor(2400 * 12);
    expect(await count()).toBe('Paso 10 de 10');
    await expect(page.locator('#integrationLab button', { hasText: 'Reproducir' })).toBeVisible();
    await page.locator('#integrationLab button', { hasText: 'Reiniciar' }).click();
    expect(await count()).toBe('Paso 1 de 10');
    // stop() detiene la reproducción en curso.
    await page.locator('#integrationLab button', { hasText: 'Reproducir' }).click();
    await page.clock.runFor(2500);
    await page.evaluate(() => window.AcademicSimulations.stop());
    const antes = await count();
    await page.clock.runFor(10000);
    expect(await count()).toBe(antes);
    await expect(page.locator('#integrationLab button.primary')).toHaveAttribute('aria-pressed', 'false');
  });
});

/* ───────────── #archSim ───────────── */

test.describe('Clase 04 · comparador de arquitecturas', () => {
  test('rótulo pedagógico, cinco arquitecturas y Lakehouse como profundización', async ({ page }) => {
    await open(page, SLIDES.archSim);
    expect(await text(page, '#archSim')).toContain('Simulación pedagógica; no representa infraestructura real');
    const botones = page.locator('#archSim .c4-archsel button');
    expect(await botones.count()).toBe(5);
    for (const n of ['Data Warehouse', 'Data Lake', 'Data Lakehouse', 'Federación de datos', 'Virtualización de datos']) {
      await botones.filter({ hasText: new RegExp(`^${n}(?!house)`) }).click();
      const t = await text(page, '#archSim');
      expect(t).toContain('Consumidores');
      expect(t).toContain('Controles de gobierno');
      expect(t).toMatch(/Fuente: («Adquisición, gestión y gobernanza de datos»|Profundización)/);
      expect(await page.locator('#archSim .c4-layer').count()).toBeGreaterThanOrEqual(4);
    }
    await botones.filter({ hasText: /^Data Lakehouse/ }).click();
    expect(await text(page, '#archSim')).toContain('Profundización');
    expect(await text(page, '#archSim')).toContain('no está desarrollada en el libro');
    expect(await text(page, '#archSim .c4-archsel')).toContain('Profundización');
  });

  test('escenarios de negocio con criterios cualitativos y sin cifras de costo ni latencia', async ({ page }) => {
    await open(page, SLIDES.archSim);
    await page.locator('#archSim button', { hasText: 'Escenarios de negocio' }).click();
    const sel = page.locator('#archSim .c4-archsel button');
    expect(await sel.count()).toBeGreaterThanOrEqual(3);
    const todos = [];
    for (let i = 0; i < (await sel.count()); i++) {
      await sel.nth(i).click();
      expect(await page.locator('#archSim tbody tr').count()).toBe(5);
      todos.push(await text(page, '#archSim'));
    }
    expect(todos.join(' ')).toMatch(/Regulatorio|regulatorio/);
    expect(todos.join(' ')).toContain('Cliente 360');
    expect(todos.join(' ')).toMatch(/exploración de logs/i);
    for (const t of todos) { expect(t).toMatch(/Encaja bien|Encaja con condiciones|Poco adecuada/); expect(t).not.toMatch(/\d+\s?(ms|s\b|USD|COP|\$|%)/); }
  });
});

/* ───────────── #starSim ───────────── */

test.describe('Clase 04 · laboratorio dimensional', () => {
  const Q = EXP.estrella;

  test('consulta por cada dimensión con las sumas de expected.estrella', async ({ page }) => {
    await open(page, SLIDES.starSim);
    expect(await text(page, '#starSim')).toContain(`${Q.fact_facturacion.filas.length} filas`);
    for (const dim of ['segmento', 'ciudad', 'periodo', 'plan']) {
      await page.locator(`#starSim button[data-dim="${dim}"]`).click();
      await expect(page.locator(`#starSim button[data-dim="${dim}"]`)).toHaveAttribute('aria-pressed', 'true');
      const t = await text(page, '#starSim .c4-tw');
      for (const g of Q.consultas[dim]) {
        expect(t, dim).toContain(`${g.valor} ${nf(g.suma)} ${g.count_filas} ${g.clientes_distintos}`);
      }
      expect(t).toContain(`Total ${nf(Q.consultas[dim].reduce((s, g) => s + g.suma, 0))}`);
    }
  });

  test('precio_lista es no aditiva: la suma se marca como incorrecta', async ({ page }) => {
    await open(page, SLIDES.starSim);
    await page.locator('#starSim button[data-medida="precio_lista"]').click();
    const t = await text(page, '#starSim');
    expect(t).toContain('SUM(precio_lista) ✗');
    expect(t).toContain('no una cantidad que se acumule');
    for (const p of DATA.fuentes.planes) expect(t).toContain(`${p.plan} ${nf(p.precio_lista)}`);
  });

  test('error de grano LEFT e INNER con las cifras de expected.estrella.error_granularidad', async ({ page }) => {
    await open(page, SLIDES.starSim);
    const g = Q.error_granularidad;
    await page.locator('#starSim button', { hasText: 'Aplicar error de grano' }).click();
    let t = await text(page, '#starSim');
    expect(t).toContain('LEFT JOIN tickets');
    expect(t).toContain(`Filas tras unir ${g.left.filas}`);
    expect(t).toContain(`Tickets asignados ${g.tickets_asignados}`);
    for (const [seg, v] of Object.entries(g.left.por_segmento)) expect(t).toContain(`${seg} ${nf(g.correcta_por_segmento[seg])} ${nf(v.suma)} ${v.diferencia === 0 ? '0' : nf(v.diferencia)}`);
    await expect(page.locator('#starSim tr.r-bad')).toHaveCount(1);
    await page.selectOption('#starHow', 'inner');
    t = await text(page, '#starSim');
    expect(t).toContain(`Filas tras unir ${g.inner.filas}`);
    for (const [seg, v] of Object.entries(g.inner.por_segmento)) expect(t).toContain(`${seg} ${nf(g.correcta_por_segmento[seg])} ${nf(v.suma)} ${nf(v.diferencia)}`);
    await page.locator('#starSim button', { hasText: 'Quitar el error de grano' }).click();
    expect(await text(page, '#starSim')).toContain('SUM(valor) por');
  });
});

/* ───────────── #aggLab ───────────── */

test.describe('Clase 04 · laboratorio de agregación', () => {
  const A = EXP.agregacion;
  const filaGrupo = g => `${g.clave.join(' ')} ${nf(g.sum)} ${g.count_filas} ${g.count_valor} ${nd(g.mean, 2)} ${nf(g.min)} ${nf(g.max)} ${g.clientes_distintos}`;

  test('agrupa por segmento y explica COUNT(*) frente a COUNT(valor)', async ({ page }) => {
    await open(page, SLIDES.aggLab);
    const t = await text(page, '#aggLab .c4-tw');
    for (const g of A.sin_filtro.segmento.grupos) expect(t).toContain(filaGrupo(g));
    const hogar = A.sin_filtro.segmento.grupos.find(g => g.clave[0] === 'Hogar');
    const e = await text(page, '#aggLab .c4-aviso');
    expect(e).toContain(`COUNT(*) = ${hogar.count_filas} filas, pero COUNT(valor) = ${hogar.count_valor}`);
    expect(e).toContain(`${nf(hogar.sum)} ÷ ${hogar.count_valor} = ${nd(hogar.mean, 2)}`);
    expect(e).toContain(`daría ${nd(Math.round((hogar.sum / hogar.count_filas) * 100) / 100, 2)}`);
    await expect(page.locator('#aggLab tr.r-warn')).toHaveCount(1);
  });

  test('sin agrupar y con dos columnas coincide con expected.agregacion', async ({ page }) => {
    await open(page, SLIDES.aggLab);
    await page.selectOption('#aggG1', '');
    expect(await text(page, '#aggLab .c4-tw')).toContain(filaGrupo(A.sin_filtro.total.grupos[0]).replace(/^ /, ''));
    await page.selectOption('#aggG1', 'segmento');
    await page.selectOption('#aggG2', 'plan');
    const t = await text(page, '#aggLab .c4-tw');
    const g2 = A.sin_filtro['segmento+plan'].grupos;
    for (const g of g2) expect(t).toContain(filaGrupo(g));
    expect(await page.locator('#aggLab .c4-tw tbody tr').count()).toBe(g2.length);
  });

  test('filtro, variable derivada y código SQL / pandas sincronizados', async ({ page }) => {
    await open(page, SLIDES.aggLab);
    await page.selectOption('#aggFCol', 'periodo');
    await page.selectOption('#aggFVal', '2026-10');
    const filasEsperadas = A.filtros['periodo=2026-10'].segmento.grupos;
    const t = await text(page, '#aggLab .c4-tw');
    for (const g of filasEsperadas) expect(t).toContain(filaGrupo(g));
    expect(await text(page, '#aggLab .codebox')).toContain("WHERE periodo = '2026-10'");
    await page.locator('#aggLab .c4-tabs button', { hasText: 'pandas' }).click();
    expect(await text(page, '#aggLab .codebox')).toContain('groupby');
    await page.locator('#aggDerivada').click();
    expect(await text(page, '#aggLab .codebox')).toContain('valor_miles');
    expect(await text(page, '#aggLab .c4-tw')).toContain('SUM(valor_miles)');
    // Derivada: suma en miles con dos decimales (valor / 1000).
    const emp = A.sin_filtro.segmento.grupos.find(g => g.clave[0] === 'Empresa');
    await page.selectOption('#aggFCol', '');
    expect(await text(page, '#aggLab .c4-tw')).toContain(nd(emp.sum / 1000, 2));
    await page.locator('#aggDerivada').click();
    await page.locator('#aggLab .c4-tabs button', { hasText: 'SQL' }).click();
    expect(await text(page, '#aggLab .codebox')).toContain('GROUP BY segmento');
    // No se puede apagar la última función.
    const fns = page.locator('#aggLab .c4-fns button[data-fn]');
    for (let i = 0; i < (await fns.count()); i++) await fns.nth(i).click();
    await expect(page.locator('#aggLab .c4-fns button[aria-pressed="true"]')).toHaveCount(1);
  });

  test('contraste: unir con promociones antes de agregar duplica o pierde sumas', async ({ page }) => {
    await open(page, SLIDES.aggLab);
    await page.locator('#aggLab button', { hasText: 'Contraste' }).click();
    const d = A.duplicada_por_promociones;
    const t = await text(page, '#aggLab');
    for (const [seg, v] of Object.entries(d.por_segmento)) expect(t).toContain(`${seg} ${nf(v.correcta)} ${nf(v.con_join)} ${nf(v.diferencia)}`);
    const total = Object.values(d.por_segmento).reduce((s, v) => s + v.con_join, 0);
    expect(t).toContain(`Total ${nf(Object.values(d.por_segmento).reduce((s, v) => s + v.correcta, 0))} ${nf(total)}`);
    expect(t).toContain('N:M');
    await expect(page.locator('#aggLab tr.r-bad')).toHaveCount(2);
  });
});

/* ───────────── #kmeansSim ───────────── */

test.describe('Clase 04 · K-Means', () => {
  const K = EXP.kmeans.casos;
  const iniciar = async (page, k, modo) => {
    await page.fill('#kmK', String(k));
    await page.selectOption('#kmModo', modo);
    await page.locator('#kmeansSim button', { hasText: 'Aplicar' }).click();
  };
  const correr = page => page.locator('#kmeansSim button', { hasText: 'Ejecutar hasta converger' }).click();

  for (const [clave, k, modo] of [['K3_dispersos', 3, 'dispersos'], ['K2_primeros', 2, 'primeros'], ['K4_dispersos', 4, 'dispersos'], ['K3_primeros', 3, 'primeros']]) {
    test(`${clave}: converge con la inercia y los tamaños de expected.kmeans`, async ({ page }) => {
      await open(page, SLIDES.kmeansSim);
      await iniciar(page, k, modo);
      expect(await text(page, '#kmeansSim .c4-status')).toContain('Iteración 0');
      await correr(page);
      const c = K[clave];
      const t = await text(page, '#kmeansSim .c4-status');
      expect(t).toContain(`Iteración ${c.iteraciones}: inercia ${nd(c.inercia_final, 6)}`);
      expect(t).toContain(`tamaños ${c.tamanos.join('/')}`);
      expect(t).toContain(c.convergio ? 'Convergió' : 'máximo');
      // Una fila de historia por iteración, con la inercia de cada una.
      const hist = await page.locator('#kmeansSim .km-hist tbody tr').allInnerTexts();
      expect(hist.length).toBe(c.iteraciones);
      if (c.historia) c.historia.forEach((h, i) => expect(norm(hist[i])).toContain(nd(h.inercia, 6)));
      await expect(page.locator('#kmeansSim .c4-svg .pt')).toHaveCount(40);
      await expect(page.locator('#kmeansSim .km-groups tbody tr')).toHaveCount(k);
      noBad(await text(page, '#kmeansSim'));
    });
  }

  test('paso, atrás, reinicio y estado de los botones', async ({ page }) => {
    await open(page, SLIDES.kmeansSim);
    const c = K.K3_dispersos;
    const paso = page.locator('#kmeansSim button', { hasText: 'Paso' });
    const atras = page.locator('#kmeansSim button', { hasText: 'Atrás' });
    await expect(atras).toBeDisabled();
    expect(await text(page, '#kmeansSim .c4-status')).toContain(c.indices_iniciales.map(i => `A${String(i + 1).padStart(2, '0')}`).join(', '));
    await paso.click();
    expect(await text(page, '#kmeansSim .c4-status')).toContain(`Iteración 1: inercia ${nd(c.historia[0].inercia, 6)}`);
    await paso.click();
    expect(await text(page, '#kmeansSim .c4-status')).toContain('Convergió');
    await expect(paso).toBeDisabled();
    await atras.click();
    expect(await text(page, '#kmeansSim .c4-status')).toContain('Iteración 1');
    await expect(paso).toBeEnabled();
    await paso.click();
    await page.locator('#kmeansSim button', { hasText: 'Reiniciar' }).click();
    expect(await text(page, '#kmeansSim .c4-status')).toContain('Iteración 0');
    await expect(page.locator('#kmeansSim .km-hist tbody tr')).toHaveCount(1); // fila «aún no hay iteraciones»
    await expect(atras).toBeDisabled();
  });

  test('valida K con el motor y conserva la simulación anterior', async ({ page }) => {
    await open(page, SLIDES.kmeansSim);
    const n = EXP.kmeans.casos_especiales.k_invalidos;
    const invalidos = n.map(x => String(x.k));
    for (const v of [...new Set([...invalidos, '0', '41', '2.5', 'abc', ''])]) {
      await page.fill('#kmK', v);
      await page.locator('#kmeansSim button', { hasText: 'Aplicar' }).click();
      const msg = await text(page, '#kmKErr');
      expect(msg, `K=${v}`).toMatch(/K debe ser un entero entre 1 y 40/);
      await expect(page.locator('#kmK')).toHaveAttribute('aria-invalid', 'true');
      expect(await text(page, '#kmeansSim .c4-status')).toContain('Se mantiene la simulación anterior');
    }
    await page.fill('#kmK', '7');
    await page.locator('#kmeansSim button', { hasText: 'Aplicar' }).click();
    expect(await text(page, '#kmKErr')).toContain('K va de 1 a 6');
    await page.fill('#kmK', '2');
    await page.locator('#kmK').press('Enter');
    expect(await text(page, '#kmKErr')).toBe('');
    await expect(page.locator('#kmK')).not.toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#kmeansSim .km-groups tbody tr')).toHaveCount(2);
  });

  test('leyenda de políticas, color más forma y centroides', async ({ page }) => {
    await open(page, SLIDES.kmeansSim);
    const t = await text(page, '#kmeansSim .c4-leg');
    for (const p of ['min-max', 'menor índice', 'conserva el centroide anterior', '20 iteraciones']) expect(t).toContain(p);
    await correr(page);
    const formas = await page.evaluate(() => new Set(Array.from(document.querySelectorAll('#kmeansSim .c4-svg .pt')).map(e => e.tagName + e.getAttribute('fill'))).size);
    expect(formas).toBe(3);
    const centroides = K.K3_dispersos.centroides_finales;
    const filas = await page.locator('#kmeansSim .km-groups tbody tr').allInnerTexts();
    centroides.forEach((c, i) => expect(norm(filas[i])).toContain(`(${nd(c[0], 3)}; ${nd(c[1], 3)})`));
  });
});

/* ───────────── #treeSim ───────────── */

test.describe('Clase 04 · árbol de decisión', () => {
  const A = EXP.arbol;
  const nodos = (n, out = []) => { out.push(n); if (!n.hoja) { nodos(n.izquierda, out); nodos(n.derecha, out); } return out; };
  const um = u => String(u).replace('.', ',');
  const g4 = g => nd(g, 4);

  test('se construye por niveles hasta el árbol de expected.arbol', async ({ page }) => {
    await open(page, SLIDES.treeSim);
    const sig = page.locator('#treeSim button', { hasText: 'Construir siguiente nivel' });
    const lvl = () => text(page, '#treeSim .c4-count');
    expect(await lvl()).toBe('Profundidad 0 de 2');
    const raiz = A.arbol;
    let t = await text(page, '#treeSim .c4-svg');
    expect(t).toContain(`n = ${raiz.muestras} · Gini ${g4(raiz.gini)}`);
    expect(t).toContain('Hoja provisional');
    expect(t).not.toContain(`${raiz.variable} ≤`);
    await sig.click();
    expect(await lvl()).toBe('Profundidad 1 de 2');
    t = await text(page, '#treeSim .c4-svg');
    expect(t).toContain(`${raiz.variable} ≤ ${um(raiz.umbral)}`);
    expect(t).toContain(`n = ${raiz.derecha.muestras} · Gini ${g4(raiz.derecha.gini)}`);
    expect(t).not.toContain(`${raiz.izquierda.variable} ≤`);
    await sig.click();
    expect(await lvl()).toBe('Profundidad 2 de 2');
    await expect(sig).toBeDisabled();
    t = await text(page, '#treeSim .c4-svg');
    for (const n of nodos(raiz)) {
      expect(t).toContain(`n = ${n.muestras} · Gini ${g4(n.gini)}`);
      expect(t).toContain(`permanece ${n.clases[0]} · abandona ${n.clases[1]}`);
      if (!n.hoja) expect(t).toContain(`${n.variable} ≤ ${um(n.umbral)}`);
    }
    expect(await page.locator('#treeSim .c4-svg g.nodo').count()).toBe(nodos(raiz).length);
    expect(await page.locator('#treeSim .c4-svg g.hoja').count()).toBe(nodos(raiz).filter(n => n.hoja).length);
    // Atrás y reinicio.
    await page.locator('#treeSim button', { hasText: 'Quitar nivel' }).click();
    expect(await lvl()).toBe('Profundidad 1 de 2');
    await page.locator('#treeSim button', { hasText: 'Reiniciar' }).click();
    expect(await lvl()).toBe('Profundidad 0 de 2');
  });

  test('matrices de confusión y métricas de entrenamiento y prueba por separado', async ({ page }) => {
    await open(page, SLIDES.treeSim);
    const sig = page.locator('#treeSim button', { hasText: 'Construir siguiente nivel' });
    await sig.click();
    await sig.click();
    const M = A.metricas;
    const celdas = await page.locator('#treeSim .c4-cm tbody td').allInnerTexts();
    const esperado = m => [`VN ${m.vn}`, `FP ${m.fp}`, `FN ${m.fn}`, `VP ${m.vp}`];
    expect(celdas.slice(0, 4).map(norm)).toEqual(esperado(M.entrenamiento));
    expect(celdas.slice(4).map(norm)).toEqual(esperado(M.prueba));
    const met = (await page.locator('#treeSim .c4-metrics').allInnerTexts()).map(norm);
    for (const [i, m] of [M.entrenamiento, M.prueba].entries()) expect(met[i]).toBe(`Accuracy ${pct(m.accuracy_pct)} · Precision ${pct(m.precision_pct)} · Recall ${pct(m.recall_pct)}`);
    expect(norm(await page.locator('#treeSim .c4-conf').first().innerText())).toContain(`Entrenamiento (${A.entrenamiento})`);
    expect(norm(await page.locator('#treeSim .c4-conf').nth(1).innerText())).toContain(`Prueba (${A.prueba})`);
    // La tabla de prueba trae las predicciones de expected.arbol.predicciones.
    const pruebas = A.predicciones.filter(p => p.conjunto === 'prueba');
    const filas = (await page.locator('#treeSim .c4-tw tbody tr').allInnerTexts()).map(norm);
    expect(filas.length).toBe(A.prueba);
    pruebas.forEach((p, i) => {
      expect(filas[i].startsWith(p.cliente)).toBe(true);
      const sigla = p.prediccion === 1 ? (p.real === 1 ? 'VP' : 'FP') : (p.real === 1 ? 'FN' : 'VN');
      expect(filas[i].endsWith(sigla)).toBe(true);
    });
    const t = await text(page, '#treeSim');
    expect(t).toContain('Árbol didáctico (CART con Gini, profundidad 2); el notebook entrena el modelo real con scikit-learn');
    expect(t).toContain('Accuracy de clasificación no es la dimensión de calidad');
  });

  test('con profundidad 0 las métricas cambian (todos predichos con la clase mayoritaria)', async ({ page }) => {
    await open(page, SLIDES.treeSim);
    const celdas = (await page.locator('#treeSim .c4-cm tbody td').allInnerTexts()).map(norm);
    const [ent] = [A.arbol.clases];
    expect(celdas.slice(0, 4)).toEqual([`VN 0`, `FP ${ent[0]}`, 'FN 0', `VP ${ent[1]}`]);
  });
});

/* ───────────── Ajuste a la diapositiva en tres resoluciones ───────────── */

test.describe('Clase 04 · cada simulación cabe en la diapositiva', () => {
  for (const [w, h] of [[1280, 720], [1366, 768], [1920, 1080]]) {
    test(`${w}×${h}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      for (const [id, slide] of Object.entries(SLIDES)) {
        await open(page, slide);
        await page.locator(`#${id} .c4-status, #${id} .c4-bar`).first().waitFor();
        await expectFits(page, id, `${w}×${h} inicial`);
      }
      // Estados de mayor contenido.
      await open(page, SLIDES.joinSim);
      await page.selectOption('#joinTipo', 'cross');
      await expectFits(page, 'joinSim', `${w}×${h} cross`);
      await open(page, SLIDES.integrationLab);
      for (let i = 0; i < 9; i++) {
        await page.locator('#integrationLab button', { hasText: 'Paso ▶' }).click();
        await expectFits(page, 'integrationLab', `${w}×${h} paso ${i + 2}`);
      }
      await open(page, SLIDES.archSim);
      await page.locator('#archSim .c4-archsel button', { hasText: 'Data Lakehouse' }).click();
      await expectFits(page, 'archSim', `${w}×${h} lakehouse`);
      await page.locator('#archSim button', { hasText: 'Escenarios de negocio' }).click();
      await expectFits(page, 'archSim', `${w}×${h} escenarios`);
      await open(page, SLIDES.starSim);
      await page.locator('#starSim button', { hasText: 'Aplicar error de grano' }).click();
      await expectFits(page, 'starSim', `${w}×${h} error`);
      await open(page, SLIDES.aggLab);
      await page.selectOption('#aggG2', 'periodo');
      await expectFits(page, 'aggLab', `${w}×${h} dos columnas`);
      await open(page, SLIDES.kmeansSim);
      await page.locator('#kmeansSim button', { hasText: 'Ejecutar hasta converger' }).click();
      await expectFits(page, 'kmeansSim', `${w}×${h} convergido`);
      await page.fill('#kmK', '41');
      await page.locator('#kmeansSim button', { hasText: 'Aplicar' }).click();
      await expectFits(page, 'kmeansSim', `${w}×${h} error K`);
      await open(page, SLIDES.treeSim);
      await page.locator('#treeSim button', { hasText: 'Construir siguiente nivel' }).click();
      await page.locator('#treeSim button', { hasText: 'Construir siguiente nivel' }).click();
      await expectFits(page, 'treeSim', `${w}×${h} nivel 2`);
    });
  }
});
