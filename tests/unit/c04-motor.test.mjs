// Clase 04 · el motor de las simulaciones cumple las propiedades de docs/fases/03c/especificacion-calculos.md
// y, si existe tests/fixtures/c04/expected.json, reproduce la referencia independiente.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';

const ROOT = new URL('../../', import.meta.url);
const read = p => readFileSync(new URL(p, ROOT), 'utf8');
const ctx = vm.createContext({});
ctx.window = ctx;
vm.runInContext(read('clases/04/integracion-motor.js'), ctx, { filename: 'integracion-motor.js' });
const M = ctx.C04Integration;
const plain = v => JSON.parse(JSON.stringify(v));
const dataset = JSON.parse(read('tests/fixtures/c04/dataset.json'));
const J = dataset.join_escenarios;
const escenarios = Object.keys(J).filter(k => !k.startsWith('_'));
const TIPOS = ['inner', 'left', 'right', 'full', 'cross'];

// ---------- (a) Propiedades derivadas de la especificación ----------

// Redondeo half-up sin sesgo binario.
assert.equal(M.redondear(1.005, 2), 1.01);
assert.equal(M.redondear(2.675, 2), 2.68);
assert.equal(M.redondear(0.285, 2), 0.29);
assert.equal(M.redondear(12.25, 1), 12.3);
assert.equal(M.redondear(66.666666, 1), 66.7);
assert.equal(M.redondear(1e-7, 2), 0);
assert.equal(M.redondear(null, 2), null);
assert.equal(M.pct(0, 0), null, 'denominador 0 produce null');
assert.equal(M.pct(1, 8), 12.5);
assert.equal(M.pct(2, 3), 66.7);

// JOIN: propiedades por escenario, tipo y semántica.
const largoClave = (esc, lado) => J[esc][lado].filas.length;
for (const esc of escenarios) {
  const nI = largoClave(esc, 'izquierda');
  const nD = largoClave(esc, 'derecha');
  for (const sem of ['sql', 'pandas']) {
    const r = Object.fromEntries(TIPOS.map(t => [t, M.join(J[esc], t, sem)]));
    assert.equal(r.cross.filas, nI * nD, `${esc}: cross = filas_izq × filas_der`);
    assert.equal(r.cross.pares.length, nI * nD);
    for (const t of TIPOS) {
      assert.equal(r[t].filas, r[t].pares.length, `${esc}/${t}: filas = pares`);
      assert.equal(r[t].coincidentes, r[t].pares.filter(p => p[0] !== null && p[1] !== null).length);
    }
    assert.equal(r.inner.filas, r.inner.coincidentes, `${esc}: inner solo trae coincidencias`);
    assert.equal(r.left.filas, r.inner.coincidentes + r.inner.izq_sin_coincidencia, `${esc}: left = coincidentes + izquierda sin coincidencia`);
    assert.equal(r.right.filas, r.inner.coincidentes + r.inner.der_sin_coincidencia, `${esc}: right = coincidentes + derecha sin coincidencia`);
    assert.equal(r.full.filas, r.full.coincidentes + r.full.izq_sin_coincidencia + r.full.der_sin_coincidencia, `${esc}: full = coincidentes + sin coincidencia de ambos lados`);
    assert.equal(r.full.coincidentes, r.inner.coincidentes);
    assert.deepEqual(plain(r.inner.pares), plain(r.full.pares.filter(p => p[0] !== null && p[1] !== null)), `${esc}: inner ⊂ full en el mismo orden relativo`);
    assert.deepEqual(plain(r.left.pares.filter(p => p[1] !== null)), plain(r.inner.pares), `${esc}: left contiene el inner`);
  }
}
// Orden de los pares y cardinalidades concretas.
assert.deepEqual(plain(M.join(J.uno_a_uno, 'full', 'sql').pares), [[0, 0], [1, 1], [2, 2], [3, null], [null, 3]]);
assert.deepEqual(plain(M.join(J.uno_a_uno, 'cross', 'sql').pares.slice(0, 3)), [[0, 0], [0, 1], [0, 2]], 'cross: fila izquierda mayor');
assert.deepEqual(plain(M.join(J.uno_a_uno, 'right', 'sql').pares), [[0, 0], [1, 1], [2, 2], [null, 3]]);
assert.equal(M.cardinalidad(J.uno_a_uno), '1:1');
assert.equal(M.cardinalidad(J.uno_a_muchos), '1:N');
assert.equal(M.cardinalidad(J.muchos_a_muchos), 'N:M');
assert.equal(M.cardinalidad(J.clave_duplicada), 'N:1');
assert.equal(M.cardinalidad(J.sin_coincidencias), 'sin coincidencias');
// Duplicación de sumas: el inner pierde la factura huérfana; el full la conserva.
const um = {};
for (const t of ['inner', 'left', 'full']) um[t] = M.join(J.uno_a_muchos, t, 'sql');
assert.equal(um.inner.suma_antes, 597400);
assert.equal(um.inner.suma_despues, 551500);
assert.equal(um.full.suma_despues, um.full.suma_antes);
assert.equal(M.join(J.muchos_a_muchos, 'inner', 'sql').suma_despues > M.join(J.muchos_a_muchos, 'inner', 'sql').suma_antes, true, 'N:M infla la suma');
assert.equal(M.join(J.uno_a_uno, 'inner', 'sql').suma_antes, null, 'sin columna valor, las sumas son null');
// Nulos: sql nunca empareja null con null; pandas sí.
for (const t of ['inner', 'left', 'right', 'full']) {
  assert.equal(M.join(J.claves_nulas, t, 'sql').pares.some(p => p[0] === 2 && p[1] === 1), false, `sql/${t}: null no empareja con null`);
  assert.equal(M.join(J.claves_nulas, t, 'pandas').pares.some(p => p[0] === 2 && p[1] === 1), true, `pandas/${t}: null empareja con null`);
}
assert.equal(M.join(J.claves_nulas, 'inner', 'sql').filas, 1);
assert.equal(M.join(J.claves_nulas, 'inner', 'pandas').filas, 2);
assert.equal(M.join(J.claves_nulas, 'cross', 'sql').filas, M.join(J.claves_nulas, 'cross', 'pandas').filas, 'cross ignora la semántica');
assert.throws(() => M.join(J.uno_a_uno, 'natural', 'sql'), e => e.code === 'TIPO_INVALIDO');
// filasResultado: prefijos al chocar los nombres.
const tabla = M.filasResultado(J.uno_a_uno, M.join(J.uno_a_uno, 'left', 'sql').pares);
assert.deepEqual(plain(tabla.columnas.map(c => c.nombre)), ['izq_customer_id', 'ciudad', 'der_customer_id', 'email']);
assert.deepEqual(plain(tabla.filas[3]), ['C09', 'Tunja', null, null]);
// Generadores de código: texto plano.
const cj = M.codigoJoin(J.uno_a_muchos, 'full');
assert.match(cj.sql, /FULL OUTER JOIN facturas/);
assert.match(cj.pandas, /how="outer"/);
assert.match(M.codigoJoin(J.uno_a_muchos, 'cross').pandas, /how="cross"/);
assert.match(M.codigoAgregacion({ por: ['segmento'], filtro: { col: 'periodo', valor: '2026-11' } }).sql, /WHERE periodo = '2026-11'[\s\S]*GROUP BY segmento/);
assert.match(M.codigoAgregacion({ por: [] }).pandas, /assign\(todo=1\)/);
assert.throws(() => M.codigoAgregacion({ por: ['x; DROP TABLE y'] }), e => e.code === 'IDENTIFICADOR_INVALIDO');

// Integración: cifras, evidencias y no mutación de la entrada.
const antesDS = JSON.stringify(dataset);
const I = M.integracion(dataset);
assert.equal(JSON.stringify(dataset), antesDS, 'integracion no muta la entrada');
assert.equal(I.pasos.length, 10);
assert.deepEqual(plain(I.pasos.map(p => p.id)), ['cargar', 'inspeccionar', 'granularidad', 'mapear', 'homogeneizar', 'validar-claves', 'resolver-conflictos', 'integrar', 'validar-resultado', 'evidencias']);
assert.deepEqual(plain(I.rechazados.map(r => r.registro)), ['F14']);
assert.deepEqual(plain(I.pendientes.map(r => r.registro)), ['F13', 'T07', 'T08']);
assert.match(I.pendientes.find(r => r.registro === 'T07').motivo, /conflicto de identidad/);
assert.deepEqual(plain(I.conflictos.map(c => [c.cliente, c.valor_crm, c.valor_erp])), [['C05', 'Empresa', 'Hogar']]);
assert.equal(I.tablaFinal.length, 10, 'filas = clientes consolidados');
assert.equal(new Set(I.tablaFinal.map(r => r.customer_id)).size, 10, 'claves únicas');
assert.deepEqual(plain(I.tablaFinal.map(r => r.customer_id)), plain(I.tablaFinal.map(r => r.customer_id).slice().sort()));
assert.equal(I.tablaFinal.find(r => r.customer_id === 'C07').nombre, 'Laura Vega Ríos', 'se conserva el nombre más largo');
const filaC03 = I.tablaFinal.find(r => r.customer_id === 'C03');
assert.deepEqual(plain([filaC03.n_facturas, filaC03.valor_total, filaC03.facturas_sin_valor]), [2, 79900, 1], 'valor vacío = faltante, no cero');
assert.equal(I.tablaFinal.find(r => r.customer_id === 'C09').valor_total, 0, 'sin facturas: valor_total 0');
const sumaVal = I.tablaFinal.reduce((s, r) => s + r.valor_total, 0);
assert.equal(sumaVal, 1406800);
assert.equal(I.tablaFinal.reduce((s, r) => s + r.n_tickets, 0), 6);
assert.equal(I.tablaFinal.find(r => r.customer_id === 'C01').n_tickets, 3, 'el correo en mayúsculas y con espacio se normaliza');
assert.equal(I.tablaFinal.find(r => r.customer_id === 'C08').n_tickets, 0, 'T07 no se asigna');
assert.deepEqual(plain(I.evidencias.map(e => e.decision).filter((d, i, a) => a.indexOf(d) === i).sort()), ['conflicto', 'consolidado', 'pendiente', 'rechazado']);
assert.equal(I.pasos[8].cifras.valor_total_cuadra, true);
assert.equal(I.pasos[8].cifras.tickets_cuadran, true);

// Agregaciones.
const base = M.basesAgregacion(dataset);
assert.equal(base.length, 13);
assert.equal(JSON.stringify(dataset), antesDS);
assert.deepEqual(plain(Object.keys(base[0])), ['factura', 'customer_id', 'periodo', 'valor', 'valor_miles', 'plan_cod', 'plan', 'segmento', 'ciudad']);
const total = M.agregar(base, { por: [] });
assert.equal(total.grupos.length, 1);
assert.equal(total.grupos[0].sum, 1406800);
assert.equal(total.grupos[0].count_filas, 13);
assert.equal(total.grupos[0].count_valor, 12, 'COUNT(valor) no cuenta nulos');
assert.equal(total.grupos[0].mean, M.redondear(1406800 / 12, 2));
const porSeg = M.agregar(base, { por: ['segmento'] });
assert.deepEqual(plain(porSeg.grupos.map(g => [g.clave.segmento, g.sum])), [['Empresa', 949500], ['Hogar', 457300]]);
for (const por of [['periodo'], ['segmento'], ['plan'], ['ciudad'], ['periodo', 'segmento'], ['plan', 'ciudad']]) {
  const g = M.agregar(base, { por }).grupos;
  assert.equal(g.reduce((s, x) => s + x.sum, 0), 1406800, `la suma se conserva al agrupar por ${por}`);
  assert.equal(g.reduce((s, x) => s + x.count_filas, 0), 13);
}
const filtrado = M.agregar(base, { por: ['segmento'], filtro: { col: 'periodo', valor: '2026-10' } });
assert.equal(filtrado.filas_entrada, base.filter(f => f.periodo === '2026-10').length);
const vacio = M.agregar(base, { por: ['plan'], filtro: { col: 'segmento', valor: 'Inexistente' } });
assert.equal(vacio.grupos.length, 0);
const grupoNulo = M.agregar(base, { por: ['periodo', 'ciudad'] }).grupos.find(g => g.clave.periodo === '2026-10' && g.clave.ciudad === 'Cali');
assert.deepEqual(plain([grupoNulo.sum, grupoNulo.count_filas, grupoNulo.count_valor, grupoNulo.mean, grupoNulo.min, grupoNulo.max]), [0, 1, 0, null, null, null], 'grupo solo con faltantes');
assert.throws(() => M.agregar(base, { por: ['valor'] }), e => e.code === 'COLUMNA_INVALIDA');
assert.equal(M.valorMiles(45900), 45.9);
assert.equal(M.valorMiles(null), null);
const dup = M.agregacionDuplicadaPorPromociones(dataset);
assert.notEqual(dup.total_duplicado, dup.total_correcto, 'unir con promociones altera la suma');
assert.equal(dup.total_correcto, 1406800);

// Esquema estrella.
const E = M.estrella(dataset);
assert.equal(E.hecho.filas, 13);
assert.equal(E.dimensiones.dim_cliente.length, 10);
assert.equal(E.dimensiones.dim_plan.length, 3);
assert.deepEqual(plain(E.dimensiones.dim_tiempo.map(t => t.periodo)), ['2026-10', '2026-11']);
for (const d of ['segmento', 'ciudad', 'periodo', 'plan']) assert.equal(E.consultas[d].reduce((s, g) => s + g.sum, 0), 1406800, `estrella: la suma por ${d} cuadra`);
const G = M.errorGranularidad(dataset);
assert.equal(G.total_correcto, 1406800);
assert.notEqual(G.total_erroneo, G.total_correcto, 'unir hecho con tickets distorsiona la suma');
assert.equal(G.how, 'left');
assert.equal(G.filas_unidas, 17, 'left: 11 filas con ticket + 6 facturas sin ticket');
assert.equal(G.erronea.find(g => g.clave.segmento === 'Hogar').sum, 640900);
const Gi = M.errorGranularidad(dataset, 'inner');
assert.equal(Gi.filas_unidas, 11);
assert.throws(() => M.errorGranularidad(dataset, 'full'), e => e.code === 'TIPO_INVALIDO');

// K-Means.
const clientes = dataset.analitica.clientes;
const escalado = M.escalar(clientes, dataset.analitica.variables_clustering);
assert.equal(escalado.puntos.length, 40);
for (const pt of escalado.puntos) for (const x of pt) assert.ok(x >= 0 && x <= 1);
for (let d = 0; d < 2; d++) {
  const col = escalado.puntos.map(p => p[d]);
  assert.equal(Math.min(...col), 0);
  assert.equal(Math.max(...col), 1);
}
const puntos = escalado.puntos;
for (const k of [2, 3, 4]) {
  for (const modo of ['primeros', 'dispersos']) {
    const r = M.kmeans(puntos, k, modo);
    assert.ok(r.iteraciones <= M.MAX_ITER);
    assert.equal(r.convergio, true);
    assert.equal(r.tamanos.reduce((a, b) => a + b, 0), 40);
    assert.equal(r.inercia_final, r.historia[r.historia.length - 1].inercia);
    for (let i = 1; i < r.historia.length; i++) {
      assert.ok(r.historia[i].inercia <= r.historia[i - 1].inercia + 1e-12, `K=${k}/${modo}: la inercia no crece (iteración ${i + 1})`);
    }
    assert.deepEqual(plain(r.historia[r.historia.length - 1].asignaciones), plain(r.historia[r.historia.length - 2].asignaciones), 'convergencia = asignaciones sin cambio');
  }
}
assert.deepEqual(plain(M.kmeansInit(puntos, 3, 'primeros').indices), [0, 1, 2]);
const disp = M.kmeansInit(puntos, 3, 'dispersos').indices;
assert.equal(disp[0], 0);
assert.equal(new Set(disp).size, 3);
// Paso a paso = hasta convergencia.
let est = M.kmeansInit(puntos, 3, 'dispersos');
const estInicial = JSON.stringify(est);
const est1 = M.kmeansPaso(est);
assert.equal(JSON.stringify(est), estInicial, 'kmeansPaso no muta el estado');
est = est1;
while (!est.motivo) est = M.kmeansPaso(est);
assert.deepEqual(plain(est.historia), plain(M.kmeans(puntos, 3, 'dispersos').historia));
// K y arranques inválidos.
for (const k of [0, 41, 2.5, -1, NaN, '3']) assert.throws(() => M.kmeansInit(puntos, k, 'primeros'), e => e.code === 'K_INVALIDO', `K=${k}`);
assert.throws(() => M.kmeans(puntos, 41, 'primeros'), e => e.code === 'K_INVALIDO');
assert.throws(() => M.kmeansInit(puntos, 2, 'manual', [3, 3]), e => e.code === 'INICIO_INVALIDO', 'índices repetidos');
assert.throws(() => M.kmeansInit(puntos, 2, 'manual', [0, 40]), e => e.code === 'INICIO_INVALIDO', 'índice fuera de rango');
assert.throws(() => M.kmeansInit(puntos, 2, 'manual', [0]), e => e.code === 'INICIO_INVALIDO', 'faltan índices');
assert.deepEqual(plain(M.kmeansInit(puntos, 2, 'manual', [5, 30]).indices), [5, 30]);
assert.equal(M.kmeans(puntos, 40, 'primeros').inercia_final, 0, 'K = n: cada punto es su centroide');
// Grupo vacío: tres centroides, uno lejos de todos los puntos conserva su posición.
const conVacio = M.kmeans([[0, 0], [0.1, 0], [1, 1], [0.9, 1]], 3, 'manual', [0, 2, 1]);
assert.ok(conVacio.historia.some(h => h.vacios.length > 0) || conVacio.tamanos.every(n => n > 0));
const vacioSeguro = M.kmeans([[0, 0], [0, 0], [1, 1]], 3, 'manual', [0, 1, 2]);
assert.ok(vacioSeguro.historia[0].vacios.includes(1), 'puntos duplicados: el centroide 1 queda vacío por el empate hacia el índice menor');
assert.deepEqual(plain(vacioSeguro.centroides[1]), [0, 0], 'el grupo vacío conserva su centroide');
// Empate: equidistante de dos centroides -> menor índice.
assert.equal(M.kmeans([[0, 0], [1, 0], [0.5, 0]], 2, 'manual', [0, 1]).historia[0].asignaciones[2], 0);

// Árbol.
const vars = dataset.analitica.variables_clasificacion;
const arbol = M.entrenarArbol(clientes, vars, 'abandono');
const entrenamiento = clientes.filter(c => c.conjunto === 'entrenamiento');
assert.equal(arbol.muestras, entrenamiento.length, 'el árbol solo ve las filas de entrenamiento');
// Si se alteran las etiquetas de prueba, el árbol no cambia.
const alterado = clientes.map(c => (c.conjunto === 'prueba' ? { ...c, abandono: 1 - c.abandono, tickets_6m: 99 } : c));
assert.deepEqual(plain(M.entrenarArbol(alterado, vars, 'abandono')), plain(arbol), 'las filas de prueba no influyen en el árbol');
const profundidad = n => (n.hoja ? n.profundidad : Math.max(profundidad(n.izq), profundidad(n.der)));
assert.ok(profundidad(arbol) <= 2);
assert.equal(arbol.hoja, false);
assert.ok(arbol.impureza_ponderada < arbol.gini, 'solo se divide si reduce la impureza');
const giniNodo = c => 1 - Object.values(c).reduce((s, x) => s + x * x, 0) / (Object.values(c).reduce((a, b) => a + b, 0) ** 2);
(function revisar(n) {
  assert.ok(Math.abs(n.gini - giniNodo(n.conteos)) < 1e-12);
  if (!n.hoja) {
    assert.equal(n.muestras, n.izq.muestras + n.der.muestras);
    revisar(n.izq); revisar(n.der);
  }
})(arbol);
assert.equal(M.entrenarArbol(clientes, vars, 'abandono', { profundidadMaxima: 0 }).hoja, true);
const puro = M.entrenarArbol(entrenamiento.filter(c => c.abandono === 1), vars, 'abandono');
assert.equal(puro.hoja, true, 'nodo puro: hoja');
assert.equal(puro.clase, 1);
const empateHoja = M.entrenarArbol([{ x: 1, y: 0, conjunto: 'entrenamiento' }, { x: 1, y: 1, conjunto: 'entrenamiento' }], ['x'], 'y');
assert.deepEqual(plain([empateHoja.hoja, empateHoja.clase]), [true, 0], 'sin división útil y con empate: clase 0');
const todasLasFilas = (c, conj) => clientes.filter(x => x.conjunto === conj);
for (const conj of ['entrenamiento', 'prueba']) {
  const f = todasLasFilas(null, conj);
  const m = M.metricas(f.map(x => x.abandono), f.map(x => M.predecir(arbol, x)));
  assert.equal(m.vp + m.fp + m.fn + m.vn, f.length);
  assert.equal(m.accuracy, (m.vp + m.vn) / f.length);
}
const m0 = M.metricas([0, 0, 1], [0, 0, 0]);
assert.deepEqual(plain([m0.vp, m0.fp, m0.fn, m0.vn, m0.precision, m0.recall]), [0, 0, 1, 2, null, 0], 'sin positivos predichos: precision null');
assert.equal(M.metricas([0, 0], [1, 0]).recall, null, 'sin positivos reales: recall null');

assert.equal(JSON.stringify(dataset), antesDS, 'ninguna función mutó el dataset');

// ---------- (b) Comparación con la referencia independiente (solo si existe) ----------

const TOL = 1e-6;

/** Compara recursivamente: reales con tolerancia 1e-6, el resto por igualdad estricta. Las claves extra del motor se ignoran. */
function comparar(real, esperado, ruta) {
  if (typeof esperado === 'number') {
    assert.equal(typeof real, 'number', `${ruta}: se esperaba un número y se obtuvo ${JSON.stringify(real)}`);
    assert.ok(Math.abs(real - esperado) <= TOL, `${ruta}: ${real} difiere de ${esperado} (tolerancia ${TOL})`);
  } else if (Array.isArray(esperado)) {
    assert.ok(Array.isArray(real), `${ruta}: se esperaba una lista`);
    assert.equal(real.length, esperado.length, `${ruta}: longitud ${real.length} distinta de ${esperado.length}`);
    esperado.forEach((e, i) => comparar(real[i], e, `${ruta}[${i}]`));
  } else if (esperado && typeof esperado === 'object') {
    assert.ok(real && typeof real === 'object', `${ruta}: se esperaba un objeto`);
    for (const k of Object.keys(esperado)) {
      assert.ok(k in real, `${ruta}.${k}: falta la clave en lo calculado`);
      comparar(real[k], esperado[k], `${ruta}.${k}`);
    }
  } else {
    assert.equal(real === undefined ? null : real, esperado, `${ruta}: ${JSON.stringify(real)} distinto de ${JSON.stringify(esperado)}`);
  }
}

/** Igual que comparar pero exige además las mismas claves (sin extras en el motor). */
function compararExacto(real, esperado, ruta) {
  if (esperado && typeof esperado === 'object' && !Array.isArray(esperado)) {
    assert.deepEqual(Object.keys(real).sort(), Object.keys(esperado).sort(), `${ruta}: conjunto de claves distinto`);
  }
  comparar(real, esperado, ruta);
}

const exige = (obj, clave, ruta) => {
  assert.ok(obj && Object.prototype.hasOwnProperty.call(obj, clave), `expected.json no tiene la clave ${ruta}.${clave}`);
  return obj[clave];
};
const pick = (o, claves) => Object.fromEntries(claves.map(k => [k, o[k]]));
const r6 = x => (typeof x === 'number' ? M.redondear(x, 6) : x);
const agregadoAGrupoEsperado = g => g; // las claves de grupo se convierten antes (clave: objeto -> lista)

function compararJoin(eJoin) {
  for (const esc of escenarios) {
    const e = exige(eJoin, esc, 'join');
    assert.equal(e.filas_izq, J[esc].izquierda.filas.length, `join.${esc}.filas_izq`);
    assert.equal(e.filas_der, J[esc].derecha.filas.length, `join.${esc}.filas_der`);
    assert.equal(M.cardinalidad(J[esc]), exige(e, 'cardinalidad', `join.${esc}`), `join.${esc}.cardinalidad`);
    const resultados = exige(e, 'resultados', `join.${esc}`);
    for (const tipo of TIPOS) {
      const porSem = exige(resultados, tipo, `join.${esc}.resultados`);
      for (const sem of ['sql', 'pandas']) {
        const real = M.join(J[esc], tipo, sem);
        compararExacto(pick(real, ['pares', 'filas', 'coincidentes', 'izq_sin_coincidencia', 'der_sin_coincidencia', 'suma_antes', 'suma_despues']),
          exige(porSem, sem, `join.${esc}.resultados.${tipo}`), `join.${esc}.${tipo}.${sem}`);
      }
    }
  }
}

function compararIntegracion(e) {
  const P = Object.fromEntries(I.pasos.map(p => [p.id, p]));
  compararExacto(P.cargar.cifras, exige(e, 'cargar', 'integracion'), 'integracion.cargar');
  compararExacto(P.inspeccionar.cifras, exige(e, 'inspeccionar', 'integracion'), 'integracion.inspeccionar');
  compararExacto(P.granularidad.cifras, exige(e, 'granularidad', 'integracion'), 'integracion.granularidad');
  // mapear: el motor trae además id_cliente/tipo; se proyecta a lo que documenta la referencia.
  const mp = exige(e, 'mapear', 'integracion');
  comparar(P.mapear.tablas.erp_facturas.map(f => pick(f, ['factura', 'customer_id', 'segmento_erp'])), mp.erp, 'integracion.mapear.erp');
  comparar(P.mapear.tablas.soporte_tickets.map(t => pick(t, ['ticket', 'correo'])), mp.soporte, 'integracion.mapear.soporte');
  // homogeneizar: convertidos/nulos <- valores_numericos/valores_faltantes.
  const ho = exige(e, 'homogeneizar', 'integracion');
  assert.equal(P.homogeneizar.cifras.valores_numericos, ho.convertidos, 'integracion.homogeneizar.convertidos');
  assert.equal(P.homogeneizar.cifras.valores_faltantes, ho.nulos, 'integracion.homogeneizar.nulos');
  comparar(P.homogeneizar.tablas.erp_facturas, ho.erp, 'integracion.homogeneizar.erp');
  // validar_claves
  const vc = exige(e, 'validar_claves', 'integracion');
  const c6 = P['validar-claves'].cifras;
  const t6 = P['validar-claves'].tablas;
  assert.equal(c6.crm_filas_antes, vc.crm.registros, 'validar_claves.crm.registros');
  assert.equal(c6.crm_consolidados, vc.crm.consolidados, 'validar_claves.crm.consolidados');
  comparar(t6.duplicados, vc.crm.duplicados, 'validar_claves.crm.duplicados');
  comparar(t6.facturas, vc.erp.facturas, 'validar_claves.erp.facturas');
  const ids = estado => t6.facturas.filter(f => f.estado === estado).map(f => f.factura);
  comparar(ids('valida'), vc.erp.validas, 'validar_claves.erp.validas');
  comparar(ids('rechazada'), vc.erp.rechazadas, 'validar_claves.erp.rechazadas');
  comparar(ids('pendiente'), vc.erp.pendientes, 'validar_claves.erp.pendientes');
  comparar(t6.tickets, vc.soporte.tickets, 'validar_claves.soporte.tickets');
  comparar(t6.tickets.filter(t => t.estado === 'asignado').map(t => t.ticket), vc.soporte.asignados, 'validar_claves.soporte.asignados');
  comparar(t6.tickets.filter(t => t.estado === 'pendiente').map(t => t.ticket), vc.soporte.pendientes, 'validar_claves.soporte.pendientes');
  // resolver_conflictos: el motor agrega `facturas`.
  comparar(P['resolver-conflictos'].tablas.conflictos.map(c => pick(c, ['cliente', 'valor_crm', 'valor_erp', 'decision'])), exige(e, 'resolver_conflictos', 'integracion').conflictos, 'integracion.resolver_conflictos');
  // integrar: agregados por cliente derivados de la tabla final.
  const ig = exige(e, 'integrar', 'integracion');
  assert.equal(P.integrar.cifras.facturas_integradas, ig.facturas_validas, 'integrar.facturas_validas');
  comparar(Object.fromEntries(I.tablaFinal.filter(r => r.n_facturas > 0).map(r => [r.customer_id, pick(r, ['n_facturas', 'valor_total', 'facturas_sin_valor'])])), ig.agregado_erp, 'integrar.agregado_erp');
  comparar(Object.fromEntries(I.tablaFinal.filter(r => r.n_tickets > 0).map(r => [r.customer_id, pick(r, ['n_tickets', 'minutos_total'])])), ig.agregado_soporte, 'integrar.agregado_soporte');
  compararExacto(I.tablaFinal, ig.tabla.map(f => f), 'integrar.tabla'); // tabla ordenada por customer_id
  // validar_resultado: nombres distintos en el motor (mapeo explícito).
  const vr = exige(e, 'validar_resultado', 'integracion');
  const c9 = P['validar-resultado'].cifras;
  const mapeado = {
    filas: c9.filas, clientes_consolidados: c6.crm_consolidados, claves_unicas: c9.claves_unicas,
    suma_valor_total: c9.suma_valor_total, suma_valor_facturas_validas: c9.suma_valor_facturas_validas, suma_coincide: c9.valor_total_cuadra,
    suma_n_tickets: c9.suma_n_tickets, tickets_asignados: c9.tickets_asignados, tickets_coinciden: c9.tickets_cuadran,
    clientes_sin_facturas: c9.clientes_sin_facturas, clientes_sin_tickets: c9.clientes_sin_tickets, clientes_sin_facturas_ni_tickets: c9.clientes_sin_facturas_ni_tickets
  };
  compararExacto(mapeado, vr, 'integracion.validar_resultado');
  compararExacto(I.evidencias, exige(e, 'evidencias', 'integracion'), 'integracion.evidencias');
}

const claveAgrupacion = por => (por.length ? por.join('+') : 'total');
const grupoALista = (g, por) => ({ clave: por.map(c => g.clave[c]), ...pick(g, ['sum', 'count_filas', 'count_valor', 'mean', 'min', 'max', 'clientes_distintos']) });

function compararAgregacion(e) {
  const tb = exige(e, 'tabla_base', 'agregacion');
  assert.deepEqual(Object.keys(base[0]).sort(), tb.columnas.slice().sort(), 'agregacion.tabla_base.columnas');
  comparar(base, tb.filas, 'agregacion.tabla_base.filas');
  const cols = ['periodo', 'segmento', 'plan', 'ciudad'];
  const combos = [[]].concat(cols.map(c => [c]));
  for (let i = 0; i < cols.length; i++) for (let j = i + 1; j < cols.length; j++) combos.push([cols[i], cols[j]]);
  const verificar = (esp, filtro, ruta) => {
    assert.deepEqual(Object.keys(esp).sort(), combos.map(claveAgrupacion).sort(), `${ruta}: conjunto de agrupaciones`);
    for (const por of combos) {
      const r = M.agregar(base, { por, filtro });
      const x = exige(esp, claveAgrupacion(por), ruta);
      assert.deepEqual(x.columnas, por, `${ruta}.${claveAgrupacion(por)}.columnas`);
      comparar(r.grupos.map(g => grupoALista(g, por)), x.grupos, `${ruta}.${claveAgrupacion(por)}.grupos`);
    }
  };
  verificar(exige(e, 'sin_filtro', 'agregacion'), null, 'agregacion.sin_filtro');
  const filtros = exige(e, 'filtros', 'agregacion');
  assert.deepEqual(Object.keys(filtros).sort(), ['periodo=2026-10', 'periodo=2026-11', 'segmento=Empresa', 'segmento=Hogar']);
  for (const f of Object.keys(filtros)) { const [col, valor] = f.split('='); verificar(filtros[f], { col, valor }, `agregacion.filtros.${f}`); }
  const dp = exige(e, 'duplicada_por_promociones', 'agregacion');
  assert.equal(dup.filas_antes, dp.filas_antes);
  assert.equal(dup.filas_despues, dp.filas_despues);
  const porSeg = {};
  for (const g of dup.correcta) porSeg[g.clave.segmento] = { correcta: g.sum };
  for (const g of dup.duplicada) porSeg[g.clave.segmento].con_join = g.sum;
  for (const s of Object.keys(porSeg)) porSeg[s].diferencia = porSeg[s].con_join - porSeg[s].correcta;
  comparar(porSeg, dp.por_segmento, 'agregacion.duplicada_por_promociones.por_segmento');
}

function compararEstrella(e) {
  const f = exige(e, 'fact_facturacion', 'estrella');
  assert.deepEqual(Object.keys(E.hecho.tabla[0]), f.columnas, 'estrella.fact_facturacion.columnas');
  comparar(E.hecho.tabla, f.filas, 'estrella.fact_facturacion.filas');
  comparar(E.dimensiones.dim_cliente, exige(e, 'dim_cliente', 'estrella'), 'estrella.dim_cliente');
  comparar(E.dimensiones.dim_tiempo, exige(e, 'dim_tiempo', 'estrella'), 'estrella.dim_tiempo');
  comparar(E.dimensiones.dim_plan, exige(e, 'dim_plan', 'estrella'), 'estrella.dim_plan');
  const precio = Object.fromEntries(E.precio_lista_por_plan.map(x => [x.plan, x.precio_lista]));
  const cons = exige(e, 'consultas', 'estrella');
  for (const d of ['segmento', 'ciudad', 'periodo', 'plan']) {
    const real = E.consultas[d].map(g => {
      const o = { valor: g.clave[d], suma: g.sum, count_filas: g.count_filas, count_valor: g.count_valor, clientes_distintos: g.clientes_distintos };
      if (d === 'plan') o.precio_lista = precio[g.clave[d]];
      return o;
    });
    compararExacto(real, exige(cons, d, 'estrella.consultas'), `estrella.consultas.${d}`);
  }
  const t = M.agregar(base, { por: [] }).grupos[0];
  comparar({ suma: t.sum, count_filas: t.count_filas, count_valor: t.count_valor, clientes_distintos: t.clientes_distintos }, exige(e, 'total', 'estrella'), 'estrella.total');
  const eg = exige(e, 'error_granularidad', 'estrella');
  assert.equal(G.tickets_asignados, eg.tickets_asignados);
  comparar(Object.fromEntries(G.correcta.map(g => [g.clave.segmento, g.sum])), eg.correcta_por_segmento, 'estrella.error_granularidad.correcta_por_segmento');
  for (const how of ['left', 'inner']) {
    const g = M.errorGranularidad(dataset, how);
    const base_ = Object.fromEntries(g.correcta.map(x => [x.clave.segmento, x.sum]));
    comparar({ filas: g.filas_unidas, por_segmento: Object.fromEntries(g.erronea.map(x => [x.clave.segmento, { suma: x.sum, diferencia: x.sum - base_[x.clave.segmento] }])) }, exige(eg, how, 'estrella.error_granularidad'), `estrella.error_granularidad.${how}`);
  }
}

/** Resultado de kmeans() del motor en la forma de la referencia (reales a 6 decimales; el motor conserva toda la precisión). */
function formaKmeans(r, inicio) {
  return {
    k: r.k, inicio, indices_iniciales: r.indices,
    historia: r.historia.map(h => ({ iteracion: h.iteracion, centroides_antes: h.centroides_antes, asignaciones: h.asignaciones, inercia: h.inercia, vacios: h.vacios })),
    iteraciones: r.iteraciones, convergio: r.convergio, inercia_final: r.inercia_final, tamanos: r.tamanos, centroides_finales: r.centroides
  };
}

function compararKmeans(e) {
  assert.deepEqual(escalado.variables, exige(e, 'variables', 'kmeans'));
  comparar(Object.fromEntries(escalado.variables.map((v, i) => [v, escalado.minimos[i]])), exige(e, 'min', 'kmeans'), 'kmeans.min');
  comparar(Object.fromEntries(escalado.variables.map((v, i) => [v, escalado.maximos[i]])), exige(e, 'max', 'kmeans'), 'kmeans.max');
  comparar(escalado.puntos, exige(e, 'puntos_escalados', 'kmeans'), 'kmeans.puntos_escalados');
  const casos = exige(e, 'casos', 'kmeans');
  assert.deepEqual(Object.keys(casos).sort(), ['K2_dispersos', 'K2_primeros', 'K3_dispersos', 'K3_primeros', 'K4_dispersos', 'K4_primeros']);
  for (const k of [2, 3, 4]) for (const modo of ['primeros', 'dispersos']) {
    comparar(formaKmeans(M.kmeans(puntos, k, modo), modo), casos[`K${k}_${modo}`], `kmeans.casos.K${k}_${modo}`);
  }
  const esp = exige(e, 'casos_especiales', 'kmeans');
  for (const nombre of ['grupo_vacio', 'empate']) {
    const c = exige(esp, nombre, 'kmeans.casos_especiales');
    const r = M.kmeans(c.puntos, c.k, 'manual', c.indices_iniciales);
    comparar(formaKmeans(r, 'manual'), c.resultado, `kmeans.casos_especiales.${nombre}.resultado`);
    const empates = r.historia.flatMap(h => h.empates.map(x => ({ iteracion: h.iteracion, punto: x.punto, centroides: x.centroides })));
    comparar(empates, exige(c, 'empates', `kmeans.casos_especiales.${nombre}`), `kmeans.casos_especiales.${nombre}.empates`);
  }
  for (const x of exige(esp, 'k_invalidos', 'kmeans.casos_especiales')) {
    assert.throws(() => M.kmeansInit(puntos, x.k, 'primeros'), err => err.code === x.error, `k_invalidos ${x.k}`);
  }
  for (const x of exige(esp, 'inicio_invalido', 'kmeans.casos_especiales')) {
    assert.throws(() => M.kmeansInit(puntos, x.indices.length, 'manual', x.indices), err => err.code === x.error, `inicio_invalido ${JSON.stringify(x.indices)}`);
  }
}

/** Nodo del motor -> forma de la referencia. */
function formaNodo(n, ruta) {
  return {
    ruta, profundidad: n.profundidad, muestras: n.muestras, clases: [n.conteos[0] || 0, n.conteos[1] || 0], gini: n.gini, prediccion: n.clase, hoja: n.hoja,
    variable: n.hoja ? null : n.variable, umbral: n.hoja ? null : n.umbral,
    izquierda: n.hoja ? null : formaNodo(n.izq, ruta + '.izq'), derecha: n.hoja ? null : formaNodo(n.der, ruta + '.der')
  };
}
const hojaDe = (n, fila) => { let x = n; while (!x.hoja) x = fila[x.variable] <= x.umbral ? x.izq : x.der; return x; };

function compararArbol(e) {
  assert.equal(entrenamiento.length, exige(e, 'entrenamiento', 'arbol'));
  assert.equal(clientes.filter(c => c.conjunto === 'prueba').length, exige(e, 'prueba', 'arbol'));
  assert.deepEqual(vars, exige(e, 'variables', 'arbol'));
  compararExacto(formaNodo(arbol, 'raiz'), exige(e, 'arbol', 'arbol'), 'arbol.arbol');
  // El motor devuelve la clase; la ruta de la hoja se reconstruye recorriendo la forma de la referencia.
  const mapa = formaNodo(arbol, 'raiz');
  const rutaDe = fila => { let x = mapa; while (!x.hoja) x = fila[x.variable] <= x.umbral ? x.izquierda : x.derecha; return x.ruta; };
  comparar(clientes.map(c => ({ cliente: c.cliente, conjunto: c.conjunto, real: c.abandono, prediccion: M.predecir(arbol, c), hoja: rutaDe(c) })), exige(e, 'predicciones', 'arbol'), 'arbol.predicciones');
  const em = exige(e, 'metricas', 'arbol');
  for (const conj of ['entrenamiento', 'prueba']) {
    const f = clientes.filter(x => x.conjunto === conj);
    const m = M.metricas(f.map(x => x.abandono), f.map(x => M.predecir(arbol, x)));
    comparar({
      ...m, accuracy_pct: M.pct(m.vp + m.vn, m.n), precision_pct: m.precision === null ? null : M.pct(m.vp, m.vp + m.fp), recall_pct: m.recall === null ? null : M.pct(m.vp, m.vp + m.fn)
    }, exige(em, conj, 'arbol.metricas'), `arbol.metricas.${conj}`);
  }
}

/** Compara TODO lo calculado con expected.json (esquema documentado en el docstring de tests/support/c04_reference.py). */
function compararConExpected(expected) {
  compararJoin(exige(expected, 'join', 'expected'));
  compararIntegracion(exige(expected, 'integracion', 'expected'));
  compararAgregacion(exige(expected, 'agregacion', 'expected'));
  compararEstrella(exige(expected, 'estrella', 'expected'));
  compararKmeans(exige(expected, 'kmeans', 'expected'));
  compararArbol(exige(expected, 'arbol', 'expected'));
}

let mensajeExpected = 'sin expected.json (comparación omitida)';
if (existsSync(new URL('tests/fixtures/c04/expected.json', ROOT))) {
  compararConExpected(JSON.parse(read('tests/fixtures/c04/expected.json')));
  mensajeExpected = 'comparado con expected.json';
}

console.log(`c04-motor: propiedades de la especificación verificadas; ${mensajeExpected}`);
