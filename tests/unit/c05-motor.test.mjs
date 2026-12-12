// Clase 05 · el motor de gobernanza (clases/05/gobernanza-motor.js) cumple el contrato de docs/fases/03d/
// y, si existe tests/fixtures/c05/expected.json, reproduce la referencia independiente.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import vm from 'node:vm';

const ROOT = new URL('../../', import.meta.url);
const read = p => readFileSync(new URL(p, ROOT), 'utf8');
const plain = v => JSON.parse(JSON.stringify(v));
const cerca = (a, b, tol = 1e-9, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg || ''} esperado ${b}, obtenido ${a}`);
const sha = (s) => createHash('sha256').update(s).digest('hex');

// El motor se carga en un contexto vacío (sin TextEncoder, sin window real): comprueba que es puro y file://-compatible.
const ctx = vm.createContext({});
ctx.window = ctx;
vm.runInContext(read('clases/05/gobernanza-motor.js'), ctx, { filename: 'gobernanza-motor.js' });
const M = ctx.C05Engine;
assert.ok(M, 'window.C05Engine existe');
assert.equal(typeof ctx.TextEncoder, 'undefined', 'el contexto de prueba no ofrece TextEncoder');

// Datos del navegador, cargados como lo haría la página.
const dctx = vm.createContext({});
dctx.window = dctx;
vm.runInContext(read('clases/05/datos.js'), dctx, { filename: 'datos.js' });
vm.runInContext(read('clases/05/experimentos-datos.js'), dctx, { filename: 'experimentos-datos.js' });
const D = dctx.C05Data;
const X = dctx.C05Experiments;

// ---------- (a) Métricas y casos límite (B10) ----------

const mm = (vp, fp, fn, vn) => plain(M.metricasMatriz({ vp, fp, fn, vn }));
let r = mm(6, 2, 4, 8);
cerca(r.accuracy, 0.7); cerca(r.precision, 0.75); cerca(r.recall, 0.6); cerca(r.f1, 2 / 3);
assert.deepEqual(r.accuracy_frac, { num: 14, den: 20 });
assert.deepEqual(r.precision_frac, { num: 6, den: 8 });
assert.deepEqual(r.recall_frac, { num: 6, den: 10 });
assert.equal(r.positivos_predichos, 8);

r = mm(0, 0, 3, 7); // sin_predichos_positivos
assert.equal(r.precision, null); assert.equal(r.recall, 0); assert.equal(r.f1, null); cerca(r.accuracy, 0.7);
r = mm(0, 2, 0, 8); // sin_positivos_reales
assert.equal(r.recall, null); assert.equal(r.precision, 0); assert.equal(r.f1, null);
r = mm(0, 0, 0, 5); // todo_negativo
assert.equal(r.precision, null); assert.equal(r.recall, null); assert.equal(r.f1, null); assert.equal(r.accuracy, 1);
r = mm(0, 2, 3, 5); // p_r_cero
assert.equal(r.precision, 0); assert.equal(r.recall, 0); assert.equal(r.f1, 0); cerca(r.accuracy, 0.5);
r = mm(4, 0, 0, 6); // todo_acierto
assert.deepEqual([r.accuracy, r.precision, r.recall, r.f1], [1, 1, 1, 1]);
r = mm(1, 0, 0, 0); // n_uno_positivo
assert.deepEqual([r.accuracy, r.precision, r.recall, r.f1], [1, 1, 1, 1]);
r = mm(0, 0, 0, 1); // n_uno_negativo
assert.equal(r.accuracy, 1); assert.equal(r.precision, null); assert.equal(r.recall, null); assert.equal(r.f1, null);
r = mm(0, 0, 0, 0); // vacia
assert.equal(r.accuracy, null); assert.equal(r.n, 0); assert.equal(r.precision, null);
assert.equal(M.errorEstandar(null, 10), null);
assert.equal(M.errorEstandar(0.5, 0), null);
cerca(M.errorEstandar(0.7, 400), Math.sqrt(0.7 * 0.3 / 400));

// Desde vectores (arreglo o cadena).
assert.deepEqual(plain(M.matrizConfusion('1100', '1010')), { vp: 1, fp: 1, fn: 1, vn: 1 });
assert.deepEqual(plain(M.matrizConfusion([1, 1, 0, 0], [1, 0, 1, 0])), { vp: 1, fp: 1, fn: 1, vn: 1 });
assert.throws(() => M.matrizConfusion('10', '1'), e => e.code === 'LARGO_DISTINTO');
cerca(M.metricas('1111000000', '1100001100').f1, 0.5);

// Umbral p >= t (el empate cuenta como positivo).
assert.deepEqual(plain(M.predecirUmbral([0.4999, 0.5, 0.5001, 0.3], 0.5)), [0, 1, 1, 0]);
assert.deepEqual(plain(M.predecirUmbral([0.3, 0.29, 0.31], 0.3)), [1, 0, 1]);
assert.deepEqual(plain(M.predecirUmbral([0.5, 0.49])), [1, 0], 'umbral por omisión 0,5');

// AUC por rangos medios.
cerca(M.auc('0011', [0.1, 0.2, 0.3, 0.4]), 1);
cerca(M.auc('1100', [0.1, 0.2, 0.3, 0.4]), 0);
cerca(M.auc('0101', [0.5, 0.5, 0.5, 0.5]), 0.5, 1e-12, 'todos empatados = 0,5');
cerca(M.auc('0101', [0.1, 0.4, 0.4, 0.9]), (0.5 + 1) / 2 === 0.75 ? 0.875 : 0.875, 1e-12, 'empate parcial');
assert.equal(M.auc('0000', [0.1, 0.2, 0.3, 0.4]), null, 'sin positivos');
assert.equal(M.auc('1111', [0.1, 0.2, 0.3, 0.4]), null, 'sin negativos');
// Clásico: reales 1,0,1,0 con puntajes 0.8, 0.6, 0.4, 0.2 -> pares (1>0): 0.8>0.6,0.8>0.2,0.4>0.2 ganan; 0.4<0.6 pierde -> 3/4.
cerca(M.auc('1010', [0.8, 0.6, 0.4, 0.2]), 0.75);

// Comparación apareada.
assert.deepEqual(plain(M.comparacionApareada('1100', '1010', '1100')), { cambios: 2, empeoran: 0, mejoran: 2 });
assert.deepEqual(plain(M.comparacionApareada('1100', '1100', '0111')), { cambios: 3, empeoran: 3, mejoran: 0 });
assert.deepEqual(plain(M.comparacionApareada('1100', '1100', '1100')), { cambios: 0, empeoran: 0, mejoran: 0 });

// ---------- (b) Cuantiles con posición entera (B13) ----------

cerca(M.cuantil([4, 1, 3, 2], 1, 4), 1.75);
cerca(M.cuantil([4, 1, 3, 2], 3, 4), 3.25);
cerca(M.cuantil([4, 1, 3, 2], 1, 2), 2.5);
assert.equal(M.cuantil([5], 1, 4), 5, 'n = 1');
assert.equal(M.cuantil([5], 9, 10), 5);
cerca(M.cuantil([10, 20], 1, 4), 12.5, 1e-12);
assert.equal(M.cuantil([10, 20], 1, 1), 20, 'p = 1 devuelve el máximo');
assert.equal(M.cuantil([10, 20], 0, 4), 10, 'p = 0 devuelve el mínimo');
cerca(M.cuantil([1, 2, 3, 4, 5], 1, 10), 1.4, 1e-12);
cerca(M.cuantil([1, 2, 3, 4, 5], 9, 10), 4.6, 1e-12);
assert.equal(M.cuantil([], 1, 4), null);
assert.equal(M.cuantil([null, 7, undefined], 1, 4), 7, 'ignora nulos');
// Con n = 11 y p = 0,1 (n−1)·0,1 en flotante no es exacto; la posición entera sí: h = 10, f = 1, r = 0 -> x[1].
assert.equal(M.cuantil([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 1, 10), 1);
assert.equal(M.cuantil([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 3, 10), 3);

// ---------- (c) z sin raíz, IQR y códigos ----------

const zlote = [0, 0, 0, 0, 0, 0, 0, 0, 0, 10]; // μ = 1, σ² = 9
let z = plain(M.detectarZ(zlote, 3));
assert.equal(z.codigo, 'OK');
assert.deepEqual(z.indices, [], 'con k = 3, (10−1)² = 81 = k²σ²: la desigualdad es estricta');
cerca(z.media.x, 1); cerca(z.varianza.x, 9);
z = plain(M.detectarZ(zlote, 2));
assert.deepEqual(z.indices, [9]); assert.deepEqual(z.ids, [9]);
z = plain(M.detectarZ(zlote, 2.5, ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j']));
assert.deepEqual(z.ids, ['j'], 'ids propios por posición');
assert.equal(plain(M.detectarZ([], 3)).codigo, 'LOTE_VACIO');
assert.equal(plain(M.detectarZ({ a: [], b: [] }, 3)).codigo, 'LOTE_VACIO');
assert.equal(plain(M.detectarZ({}, 3)).codigo, 'LOTE_VACIO');
for (const lote of [[5], [3, 3, 3, 3]]) {
  const t = plain(M.detectarZ(lote, 3));
  assert.equal(t.codigo, 'SIN_VARIABILIDAD'); assert.deepEqual(t.ids, []); assert.deepEqual(t.avisos, ['SIN_VARIABILIDAD:x']);
}
for (const k of [0, -1, 'a', NaN, null, undefined, Infinity]) {
  assert.equal(plain(M.detectarZ(zlote, k)).codigo, 'PARAMETRO_INVALIDO', `k = ${String(k)}`);
  assert.equal(plain(M.detectarIQR(zlote, k)).codigo, 'PARAMETRO_INVALIDO');
}
assert.equal(plain(M.detectarZ({ a: [1, 2], b: [1] }, 3)).codigo, 'PARAMETRO_INVALIDO', 'columnas de distinto largo');
// Dos variables: una constante avisa, la otra alerta.
z = plain(M.detectarZ({ a: [1, 1, 1, 1], v: zlote.slice(0, 4).concat([0, 0, 0, 0, 0, 10]).slice(0, 4) }, 3));
assert.equal(z.codigo, 'SIN_VARIABILIDAD', 'ambas constantes');
z = plain(M.detectarZ({ a: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1], b: zlote }, 2));
assert.equal(z.codigo, 'OK'); assert.deepEqual(z.avisos, ['SIN_VARIABILIDAD:a']); assert.deepEqual(z.indices, [9]);
// Nulos ignorados.
z = plain(M.detectarZ([0, null, 0, 0, 0, 0, 0, 0, 0, 0, 10], 2));
assert.equal(z.codigo, 'OK'); assert.deepEqual(z.indices, [10]);

const iq = plain(M.detectarIQR([1, 2, 3, 4, 5, 6, 7, 8, 9, 100], 1.5));
assert.equal(iq.codigo, 'OK'); cerca(iq.q1.x, 3.25); cerca(iq.q3.x, 7.75); cerca(iq.iqr.x, 4.5);
assert.deepEqual(iq.indices, [9]);
assert.deepEqual(plain(M.detectarIQR([1, 2, 3, 4, 5, 6, 7, 8, 9, 100], 3)).indices, [9]);
// Estricto: valor exactamente en la cerca no alerta. [0,0,0,0,10]: Q1 = 0, Q3 = 0, IQR = 0 -> alerta solo el distinto de Q1.
let q = plain(M.detectarIQR([5, 5, 5, 5, 9], 1.5));
assert.deepEqual(q.indices, [4]); assert.equal(q.codigo, 'OK'); assert.ok(q.avisos.includes('IQR_CERO:x'));
q = plain(M.detectarIQR([0, 4, 8, 12, 16], 1)); // Q1 = 4, Q3 = 12, IQR = 8: cercas -4 y 20
assert.deepEqual(q.indices, []);
q = plain(M.detectarIQR([0, 4, 8, 12, 16], 0.25)); // cercas 2 y 14: alertan 0 y 16
assert.deepEqual(q.indices, [0, 4]);
q = plain(M.detectarIQR([0, 4, 8, 12, 20], 1)); // Q3 = 12, IQR = 8: cerca 20, el 20 no alerta (estricto)
assert.deepEqual(q.indices, []);
assert.equal(plain(M.detectarIQR([], 3)).codigo, 'LOTE_VACIO');
assert.equal(plain(M.detectarIQR([5], 3)).codigo, 'OK');
assert.equal(plain(M.detectarIQR([3, 3, 3, 3], 3)).codigo, 'OK');
assert.deepEqual(plain(M.detectarIQR([3, 3, 3, 3], 3)).ids, []);

// Reglas deterministas.
const ev = [
  { id: 'e1', valor: -5, consumo_gb: 10 },
  { id: 'e2', valor: 50, consumo_gb: 1500 },
  { id: 'e3', valor: 150, consumo_gb: 0 },
  { id: 'e4', valor: 100, consumo_gb: 0 },
  { id: 'e5', valor: 20, consumo_gb: 1000 },
  { id: 'e6', valor: -1, consumo_gb: 2000 },
  { id: 'e7', valor: 0, consumo_gb: 5 }
];
let rg = plain(M.aplicarReglas(ev));
assert.equal(rg.codigo, 'OK');
assert.deepEqual(rg.ids, ['e1', 'e2', 'e3', 'e6']);
assert.deepEqual(rg.por_regla, { valor_negativo: ['e1', 'e6'], consumo_fuera_de_plan: ['e2', 'e6'], cobro_sin_consumo: ['e3'] });
assert.equal(plain(M.aplicarReglas([])).codigo, 'LOTE_VACIO');

// Métricas de detección (tres vistas, B14).
const refEv = [['a', 'error'], ['b', 'error'], ['c', 'anomalia_legitima'], ['d', 'normal'], ['e', 'normal'], ['f', 'normal']].map(([id, referencia]) => ({ id, referencia }));
let md = plain(M.metricasDeteccion(['a', 'c', 'd'], refEv));
assert.equal(md.n_alertas, 3);
assert.deepEqual(md.recall_errores, { valor: 0.5, num: 1, den: 2 });
assert.equal(md.alertas_sobre_legitimas, 1);
assert.equal(md.falsos_positivos_normales, 1);
assert.deepEqual([md.vp, md.fp, md.fn, md.vn], [2, 1, 1, 2]);
cerca(md.precision_union, 2 / 3); cerca(md.recall_union, 2 / 3);
md = plain(M.metricasDeteccion([], refEv));
assert.equal(md.precision_union, null); assert.equal(md.recall_union, 0); assert.equal(md.n_alertas, 0);
assert.deepEqual(plain(M.idsInestables([['a', 'b'], ['a'], ['a', 'c']])), ['b', 'c']);
assert.deepEqual(plain(M.idsInestables([['a'], ['a']])), []);

// ---------- (d) PSI, KS, nulos ----------

assert.deepEqual(plain(M.bordesDeciles([1, 1, 1, 1, 1, 1, 1, 1, 1, 2])), [1, 1.1], 'bordes repetidos eliminados');
assert.deepEqual(plain(M.bordesDeciles([null, 5, null, 5])), [5]);
assert.deepEqual(plain(M.bordesDeciles([])), []);
// Intervalos (−∞,1], (1,1.1], (1.1,∞): referencia 0,9/0/0,1 y observada 0,5/0/0,5; el intervalo vacío en ambas aporta 0.
const refP = [1, 1, 1, 1, 1, 1, 1, 1, 1, 2];
cerca(M.psi(refP, [1, 1, 2, 2]), (0.5 - 0.9) * Math.log(0.5 / 0.9) + (0.5 - 0.1) * Math.log(0.5 / 0.1), 1e-12);
// Intervalo vacío solo en la observada: usa ε = 0,0001.
cerca(M.psi(refP, [1, 1, 1, 1, 1]), (1 - 0.9) * Math.log(1 / 0.9) + (0.0001 - 0.1) * Math.log(0.0001 / 0.1) + 0, 1e-12);
assert.equal(M.psi(refP, refP), 0, 'referencia contra sí misma');
assert.equal(M.psi(refP, []), null, 'observada vacía');
assert.equal(M.psi(refP, [null, null]), null, 'observada solo nulos');
assert.equal(M.psi([], [1]), null);
// Nulos fuera de las proporciones.
cerca(M.psi(refP, [1, 1, null, 2, 2]), M.psi(refP, [1, 1, 2, 2]), 1e-15);
// Borde: v = borde cae en el intervalo de la izquierda (a, b].
cerca(M.psi([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [1.9], { bordes: [1.9] }), (1 - 0.1) * Math.log(1 / 0.1) + (0.0001 - 0.9) * Math.log(0.0001 / 0.9), 1e-12);

assert.equal(M.ks([1, 2, 3], [1, 2, 3]), 0);
assert.equal(M.ks([1, 2, 3], [4, 5, 6]), 1);
assert.equal(M.ks([1, 2, 3, 4], [3, 4, 5, 6]), 0.5);
cerca(M.ks([1, 1, 2], [1, 2, 2]), 1 / 3, 1e-15, 'empates');
assert.equal(M.ks([1, null, 2], [1, 2]), 0, 'nulos excluidos');
assert.equal(M.ks([], [1]), null);
assert.equal(M.ks([1], [null]), null);
assert.equal(M.tasaNulos([1, null, 3, undefined]), 0.5);
assert.equal(M.tasaNulos([]), null);
assert.equal(M.tasaNulos([1, 2]), 0);

// Lectura (B18).
assert.equal(M.lecturaVentana(false, false), 'sin_senales');
assert.equal(M.lecturaVentana(true, false), 'cambio_datos_sin_efecto');
assert.equal(M.lecturaVentana(false, true), 'degradacion_sin_cambio');
assert.equal(M.lecturaVentana(true, true), 'cambio_con_efecto');
assert.equal(M.lecturaVentana(true, null), 'solo_alerta_datos_sin_etiquetas');

// evaluarVentana sintética.
const baseM = { vp: 6, fp: 2, fn: 4, vn: 8 }; // F1 = 2/3
const refVars = { x: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] };
let ew = plain(M.evaluarVentana({ referencia: refVars, observada: refVars, etiquetas: '1111000000', predicciones: '1100001100', base: baseM }));
assert.equal(ew.con_etiquetas, true);
cerca(ew.metricas.f1, 0.5); cerca(ew.caida_f1, 2 / 3 - 0.5);
assert.equal(ew.degradacion, true); assert.equal(ew.alerta_datos, false); assert.equal(ew.lectura, 'degradacion_sin_cambio');
assert.equal(ew.psi.x, 0); assert.equal(ew.ks.x, 0); assert.equal(ew.tasa_nulos.x, 0);
// Frontera exacta: 0,8 − 0,7 no es > 0,10 aunque en coma flotante dé 0,10000000000000009.
assert.ok(0.8 - 0.7 > 0.1, 'precondición: la resta flotante supera 0,1');
ew = plain(M.evaluarVentana({
  referencia: refVars, observada: refVars,
  etiquetas: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0],
  predicciones: [1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0],
  base: { vp: 8, fp: 2, fn: 2, vn: 8 }
}));
cerca(ew.metricas.f1, 14 / 24);
// F1 base 16/20 = 0,8 y ventana 14/20 = 0,7 exactos: vp = 7, fp + fn = 6.
ew = plain(M.evaluarVentana({
  referencia: refVars, observada: refVars,
  etiquetas: '11111111110000000000'.split('').map(Number).concat([]),
  predicciones: '11111110001110000000'.split('').map(Number),
  base: { vp: 8, fp: 2, fn: 2, vn: 8 }
}));
assert.deepEqual(ew.metricas && [ew.metricas.vp, ew.metricas.fp, ew.metricas.fn], [7, 3, 3]);
assert.equal(ew.degradacion, false, 'caída exactamente 0,10: no degrada (comparación exacta con enteros)');
// Sin etiquetas.
ew = plain(M.evaluarVentana({
  referencia: { x: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }, observada: { x: [20, 21, 22, 23, 24, 25, 26, 27, 28, 29] },
  etiquetas: new Array(10).fill(null), predicciones: '1100000000', probabilidades: [0.6, 0.7, 0.1, 0.1, 0.2, 0.1, 0.2, 0.3, 0.1, 0.2],
  probabilidadesReferencia: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.95], base: baseM
}));
assert.equal(ew.con_etiquetas, false); assert.equal(ew.metricas, null); assert.equal(ew.caida_f1, null); assert.equal(ew.degradacion, null);
assert.equal(ew.alerta_datos, true); assert.equal(ew.lectura, 'solo_alerta_datos_sin_etiquetas');
assert.equal(ew.sin_etiquetas.tasa_positivos_predichos, 0.2); assert.equal(typeof ew.sin_etiquetas.psi_probabilidad, 'number');
// Alerta por nulos.
ew = plain(M.evaluarVentana({ referencia: refVars, observada: { x: [1, 2, 3, 4, 5, 6, 7, 8, 9, null, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] } }));
cerca(ew.tasa_nulos.x, 0.05); assert.equal(ew.alerta_datos, false, 'tasa de nulos = 0,05 no supera 0,05');
ew = plain(M.evaluarVentana({ referencia: refVars, observada: { x: [1, 2, null, 4, 5, 6, 7, 8, 9, 10] } }));
assert.equal(ew.alerta_datos, true);

// ---------- (e) SHA-256 (FIPS 180-4), UTF-8 y canon ----------

assert.equal(M.sha256(''), 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
assert.equal(M.sha256('abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
assert.equal(M.sha256('abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq'), '248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1');
for (const n of [0, 1, 54, 55, 56, 57, 63, 64, 65, 119, 120, 121, 127, 128, 1000]) {
  assert.equal(M.sha256('a'.repeat(n)), sha('a'.repeat(n)), `a × ${n}`);
}
assert.equal(M.sha256('a'.repeat(55)).length, 64);
for (const s of ['Gobernanza de datos', 'señal, niño y acción', 'Привет, 世界 ✓', '😀 emoji', 'ñ'.repeat(40), 'á'.repeat(33)]) {
  assert.equal(M.sha256(s), sha(s), s);
}
assert.equal(M.sha256(Uint8Array.from([0, 1, 2, 255])), createHash('sha256').update(Buffer.from([0, 1, 2, 255])).digest('hex'), 'bytes');
assert.equal(M.sha256([97, 98, 99]), M.sha256('abc'), 'arreglo de bytes');
// UTF-8 propio = TextEncoder (incluido el sustituto solitario).
for (const s of ['', 'abc', 'ñ', '€', '😀', 'a\ud800b', '\udc00', 'Привет']) {
  assert.deepEqual(Array.from(M.utf8Propio(s)), Array.from(new TextEncoder().encode(s)), JSON.stringify(s));
  assert.deepEqual(Array.from(M.utf8(s)), Array.from(new TextEncoder().encode(s)));
}
{ // Con TextEncoder disponible el resultado es el mismo.
  const c2 = vm.createContext({ TextEncoder });
  c2.window = c2;
  vm.runInContext(read('clases/05/gobernanza-motor.js'), c2);
  assert.equal(c2.C05Engine.sha256('señal'), M.sha256('señal'));
}

// canon (B20)
const C = v => M.canon(v);
assert.equal(C({ b: 2, a: 1 }), '{"a":1,"b":2}');
assert.equal(C({ z: { y: [3, 2, 1], x: null }, a: { c: true, b: false } }), '{"a":{"b":false,"c":true},"z":{"x":null,"y":[3,2,1]}}');
assert.equal(C({ texto: 'dijo "hola" y escribió C:\\datos' }), '{"texto":"dijo \\"hola\\" y escribió C:\\\\datos"}');
assert.equal(C({ nota: 'señal, niño y acción' }), '{"nota":"señal, niño y acción"}', 'acentos sin escapar');
assert.equal(C({ s: 'Привет, 世界 ✓' }), '{"s":"Привет, 世界 ✓"}');
assert.equal(C({ x_10: 1, x_2: 2, x_1: 3 }), '{"x_1":3,"x_10":1,"x_2":2}', 'orden por código');
assert.equal(C({ a: [], b: {} }), '{"a":[],"b":{}}');
assert.equal(C([1, 'dos', null, true, { k: [] }]), '[1,"dos",null,true,{"k":[]}]');
assert.equal(C({ n: -1, cero: 0, g: 9007199254740991, p: -9007199254740991 }), '{"cero":0,"g":9007199254740991,"n":-1,"p":-9007199254740991}');
assert.equal(C(-0), '0');
assert.equal(C(''), '""');
assert.equal(C('a/b'), '"a/b"', 'la barra no se escapa');
assert.equal(C('\u2028'), '"\u2028"', 'U+2028 no se escapa (igual que json.dumps con ensure_ascii=False)');
assert.equal(C('\u007f'), '"\u007f"');
const codigoDe = f => { try { f(); } catch (e) { return e.code; } return 'NO_LANZO'; };
for (const malo of [1.5, 0.1, NaN, Infinity, -Infinity, 2 ** 53, -(2 ** 53), 1e21]) assert.equal(codigoDe(() => C(malo)), 'CANON_NO_ENTERO', String(malo));
assert.equal(codigoDe(() => C({ a: 1.0000001 })), 'CANON_NO_ENTERO');
assert.equal(codigoDe(() => C(1.0)), 'NO_LANZO', '1.0 es el entero 1 en JavaScript');
assert.equal(C(1.0), '1');
for (const k of ['A', 'ñ', 'a-b', 'a b', '', 'clave.x']) assert.equal(codigoDe(() => C({ [k]: 1 })), 'CANON_CLAVE', JSON.stringify(k));
assert.equal(codigoDe(() => C('a\nb')), 'CANON_CONTROL');
assert.equal(codigoDe(() => C('a\u0000b')), 'CANON_CONTROL');
assert.equal(codigoDe(() => C('a\u001fb')), 'CANON_CONTROL');
assert.equal(codigoDe(() => C('x\ud800y')), 'CANON_SUSTITUTO');
assert.equal(codigoDe(() => C('x\udc00')), 'CANON_SUSTITUTO');
assert.equal(C('😀'), '"😀"', 'par sustituto válido');
assert.equal(codigoDe(() => C(undefined)), 'CANON_TIPO');
assert.equal(codigoDe(() => C({ a: undefined })), 'CANON_TIPO');
assert.equal(codigoDe(() => C(() => 1)), 'CANON_TIPO');
assert.equal(codigoDe(() => C(new Date(0))), 'CANON_TIPO');
assert.equal(codigoDe(() => C(10n)), 'CANON_TIPO');
// NFC: compuesto pasa, descompuesto se rechaza; con permitirNoNFC se usa tal cual y el hash difiere.
const nfc = 'caf\u00e9', nfd = 'cafe\u0301';
assert.equal(C({ t: nfc }), '{"t":"café"}');
assert.equal(codigoDe(() => C({ t: nfd })), 'CANON_NO_NFC');
assert.equal(M.canon({ t: nfd }, { permitirNoNFC: true }), '{"t":"cafe\u0301"}');
assert.notEqual(M.sha256(M.canon({ t: nfd }, { permitirNoNFC: true })), M.sha256(C({ t: nfc })), 'dos textos que se ven iguales tienen hashes distintos');
// Objetos de otro realm (los de vm) se aceptan.
assert.equal(C(vm.runInNewContext('({b:1,a:[1,2]})')), '{"a":[1,2],"b":1}');

// ---------- (f) Cadena de registros ----------

const entradas = [
  { indice: 1, fecha: '2026-11-03', actor: 'Steward de datos', evento: { tipo: 'calidad', severidad: 2 } },
  { indice: 2, fecha: '2026-11-04', actor: 'Comité de calidad', evento: { tipo: 'aprobacion', ok: true, nota: 'señal' } },
  { indice: 3, fecha: '2026-11-05', actor: 'Owner', evento: { tipo: 'cierre', monto: -3 } },
  { indice: 4, fecha: '2026-11-06', actor: 'Auditoría', evento: { tipo: 'revision', lista: [1, 2] } }
];
const cadena = plain(M.construirCadena(entradas));
assert.equal(cadena[0].hash_anterior, '0'.repeat(64));
assert.equal(cadena[0].hash_contenido, sha('{"severidad":2,"tipo":"calidad"}'));
assert.equal(cadena[0].hash_bloque, sha(`{"actor":"Steward de datos","fecha":"2026-11-03","hash_anterior":"${'0'.repeat(64)}","hash_contenido":"${cadena[0].hash_contenido}","indice":1}`));
assert.equal(cadena[1].hash_anterior, cadena[0].hash_bloque);
const ancla = { indice: 4, hash_bloque: cadena[3].hash_bloque };
assert.deepEqual(plain(M.verificarCadena(cadena, ancla)), { valida_interna: true, primer_invalido: null, anclaje_coincide: true, veredicto: 'integra' });
assert.equal(M.verificarCadena(cadena).anclaje_coincide, null, 'sin anclaje');
const editar = fn => { const c = plain(cadena); fn(c); return c; };
// A: contenido modificado.
let v = plain(M.verificarCadena(editar(c => { c[2].evento.monto = -4; }), ancla));
assert.deepEqual(v.primer_invalido, { indice: 3, motivo: 'contenido_alterado' }); assert.equal(v.valida_interna, false); assert.equal(v.veredicto, 'alterada');
// B: además recalcula hash_contenido -> bloque_alterado.
v = plain(M.verificarCadena(editar(c => { c[2].evento.monto = -4; c[2].hash_contenido = M.hashContenido(c[2].evento); }), ancla));
assert.deepEqual(v.primer_invalido, { indice: 3, motivo: 'bloque_alterado' });
// C: además recalcula hash_bloque -> enlace_roto en el siguiente.
v = plain(M.verificarCadena(editar(c => {
  c[2].evento.monto = -4; c[2].hash_contenido = M.hashContenido(c[2].evento); c[2].hash_bloque = M.hashBloque(c[2]);
}), ancla));
assert.deepEqual(v.primer_invalido, { indice: 4, motivo: 'enlace_roto' });
// D: reencadenamiento -> válida internamente, solo el anclaje detecta.
const atacada = editar(c => { c[2].evento.monto = -4; });
const reenc = plain(M.reencadenar(atacada, 3));
assert.equal(reenc[0].hash_bloque, cadena[0].hash_bloque, 'antes de «desde» no cambia');
assert.equal(reenc[1].hash_bloque, cadena[1].hash_bloque);
assert.notEqual(reenc[3].hash_bloque, cadena[3].hash_bloque);
v = plain(M.verificarCadena(reenc, ancla));
assert.deepEqual(v, { valida_interna: true, primer_invalido: null, anclaje_coincide: false, veredicto: 'alteracion_solo_frente_al_anclaje' });
assert.deepEqual(plain(M.reencadenar(cadena)), cadena, 'reencadenar una cadena íntegra no la cambia');
// Actor cambiado sin tocar hashes.
v = plain(M.verificarCadena(editar(c => { c[1].actor = 'Otro'; }), ancla));
assert.deepEqual(v.primer_invalido, { indice: 2, motivo: 'bloque_alterado' });
// Registro eliminado: el enlace se rompe en el siguiente presente.
v = plain(M.verificarCadena(editar(c => { c.splice(1, 1); }), ancla));
assert.deepEqual(v.primer_invalido, { indice: 3, motivo: 'enlace_roto' });
// Primer registro eliminado: el siguiente no apunta a 64 ceros.
v = plain(M.verificarCadena(editar(c => { c.splice(0, 1); }), ancla));
assert.deepEqual(v.primer_invalido, { indice: 2, motivo: 'enlace_roto' });
// Cola truncada: válida internamente, el anclaje no existe.
v = plain(M.verificarCadena(editar(c => { c.splice(2, 2); }), ancla));
assert.equal(v.valida_interna, true); assert.equal(v.anclaje_coincide, false);
// Registros posteriores no invalidan el anclaje (B23).
const mas = plain(M.construirCadena(entradas.concat([{ indice: 5, fecha: '2026-11-07', actor: 'Owner', evento: { tipo: 'cierre' } }])));
assert.equal(M.verificarCadena(mas, ancla).anclaje_coincide, true);
// Hash del bloque: sin separador «|» ambiguo.
const sepA = M.hashBloque({ indice: 1, fecha: 'a|b', actor: 'c', hash_contenido: 'x', hash_anterior: 'y' });
const sepB = M.hashBloque({ indice: 1, fecha: 'a', actor: 'b|c', hash_contenido: 'x', hash_anterior: 'y' });
assert.notEqual(sepA, sepB, 'campos con | no colisionan');

// ---------- (g) Adquisición ----------

const ev1 = [
  ['A', 10, 12, 20, 's'], ['A', 10, 13, 20, 's'], ['B', 20, 21, null, 's'], ['C', 30, 32, 60, 's'],
  ['D', 310, 312, 10, 's'], ['E', 100, 450, 30, 's'], ['F', 100, 450, 40, 's']
];
let fl = plain(M.procesarAdquisicion(ev1, { modo: 'flujo' }));
assert.deepEqual(fl.ventanas[0].aceptados, ['A']);
assert.deepEqual(fl.ventanas[0].duplicados, ['A']);
assert.deepEqual(fl.ventanas[0].invalidos, ['B', 'C']);
assert.deepEqual(fl.ventanas[0].tardios, ['E', 'F']);
assert.deepEqual(fl.ventanas[1].aceptados, ['D']);
assert.deepEqual(fl.totales, { aceptados: 2, duplicados: 1, invalidos: 2, tardios: 2 });
assert.equal(fl.ventanas[0].hash_lote, sha('["A"]'));
assert.equal(fl.ventanas[1].hash_lote, sha('["D"]'));
let lo = plain(M.procesarAdquisicion(ev1, { modo: 'lote' }));
assert.deepEqual(lo.ventanas[0].aceptados, ['A', 'E', 'F'], 'lote incorpora los tardíos en orden de llegada');
assert.deepEqual(lo.ventanas[0].tardios, ['E', 'F']);
assert.deepEqual(lo.totales, { aceptados: 4, duplicados: 1, invalidos: 2, tardios: 2 });
cerca(lo.ventanas[0].promedio, 30);
assert.equal(lo.ventanas[0].hash_lote, sha('["A","E","F"]'));
assert.equal(fl.trazabilidad[0].n_entrada, 6); assert.equal(fl.trazabilidad[0].n_aceptados, 1);
// Cierre exacto: llegada = fin + tolerancia (420) es tardío; 419 no.
fl = plain(M.procesarAdquisicion([['P', 0, 420, 1, 's'], ['Q', 0, 419, 1, 's']], { modo: 'flujo' }));
assert.deepEqual(fl.ventanas[0].tardios, ['P']); assert.deepEqual(fl.ventanas[0].aceptados, ['Q']);
// Rango: 0 y 50 son válidos; 50,01 y -0,01 no.
fl = plain(M.procesarAdquisicion([['a', 0, 1, 0, 's'], ['b', 0, 2, 50, 's'], ['c', 0, 3, 50.01, 's'], ['d', 0, 4, -0.01, 's']]));
assert.deepEqual(fl.ventanas[0].aceptados, ['a', 'b']); assert.deepEqual(fl.ventanas[0].invalidos, ['c', 'd']);
// Un duplicado de un tardío es duplicado; un inválido no marca el id como visto.
fl = plain(M.procesarAdquisicion([['x', 0, 1, null, 's'], ['x', 0, 2, 5, 's'], ['y', 0, 500, 5, 's'], ['y', 0, 501, 5, 's']]));
assert.deepEqual(fl.ventanas[0].invalidos, ['x']); assert.deepEqual(fl.ventanas[0].aceptados, ['x']);
assert.deepEqual(fl.ventanas[0].tardios, ['y']); assert.deepEqual(fl.ventanas[0].duplicados, ['y']);
// Lista vacía de aceptados: hash de «[]». Objetos como entrada.
fl = plain(M.procesarAdquisicion([{ id: 'z', ts_evento: 5, ts_llegada: 6, valor: null, fuente: 's' }]));
assert.deepEqual(fl.ventanas[0].aceptados, []); assert.equal(fl.ventanas[0].hash_lote, sha('[]')); assert.equal(fl.ventanas[0].promedio, null);
assert.equal(M.hashLote([]), sha('[]'));
assert.throws(() => M.procesarAdquisicion([], { modo: 'otro' }), e => e.code === 'PARAMETRO_INVALIDO');
assert.deepEqual(plain(M.procesarAdquisicion([]).totales), { aceptados: 0, duplicados: 0, invalidos: 0, tardios: 0 });

// ---------- (h) Datos reales: vectores de la cadena (con el millón de «a») ----------

for (const vec of D.cadena.vectores_sha256) {
  const t0 = Date.now();
  let esperado;
  let got;
  if (vec.mensaje === null) {
    assert.equal(vec.repetir.texto, 'a');
    const bytes = new Uint8Array(vec.repetir.veces).fill(97);
    got = M.sha256(bytes);
    esperado = vec.sha256;
    assert.equal(got, 'cdc76e5c9914fb9281a1c7e284d73e67f1809a48a497200e046d39ccc7112cd0', 'millón de «a» (valor FIPS conocido)');
    assert.ok(Date.now() - t0 < 10000, `el millón de «a» tarda menos de 10 s (${Date.now() - t0} ms)`);
    console.log(`  millon_a: ${Date.now() - t0} ms`);
  } else {
    got = M.sha256(vec.mensaje);
    esperado = vec.sha256;
    assert.equal(Buffer.byteLength(vec.mensaje, 'utf8'), vec.bytes_utf8, `${vec.id}: bytes_utf8`);
  }
  assert.equal(got, esperado, `vectores_sha256.${vec.id}`);
}
for (const vec of D.cadena.vectores_canon) {
  const c = M.canon(plain(vec.valor));
  assert.equal(c, vec.canon, `vectores_canon.${vec.id}: canon`);
  assert.equal(M.sha256(c), vec.sha256, `vectores_canon.${vec.id}: sha256`);
}

// Registros y escenarios del dataset.
const regs = plain(D.cadena.registros);
for (const r0 of regs) {
  assert.equal(M.hashContenido(r0.evento), r0.hash_contenido, `registro ${r0.indice}: hash_contenido`);
  assert.equal(M.hashBloque(r0), r0.hash_bloque, `registro ${r0.indice}: hash_bloque`);
}
assert.deepEqual(plain(M.verificarCadena(regs, D.cadena.anclaje)), { valida_interna: true, primer_invalido: null, anclaje_coincide: true, veredicto: 'integra' });
assert.deepEqual(plain(M.reencadenar(regs)), regs, 'reencadenar la cadena original la deja igual');
const escenarios = {};
for (const e of D.cadena.escenarios) {
  const res = plain(M.verificarCadena(plain(e.registros), D.cadena.anclaje));
  escenarios[e.id] = res;
  const d = e.esperado_diseno;
  assert.deepEqual(res.primer_invalido && [res.primer_invalido.indice, res.primer_invalido.motivo], d.primer_invalido === null ? null : [d.primer_invalido, d.motivo], `escenario ${e.id}: primer inválido`);
  if (d.anclaje_coincide !== null) assert.equal(res.anclaje_coincide, d.anclaje_coincide, `escenario ${e.id}: anclaje`);
}
assert.equal(escenarios.d_reencadena.veredicto, 'alteracion_solo_frente_al_anclaje');
assert.equal(escenarios.trunca_cola.veredicto, 'alteracion_solo_frente_al_anclaje');

// Escenario D reconstruido por el motor desde el original: modificar el 4 y reencadenar desde el 4.
{
  const orig = plain(regs);
  orig[3].evento = plain(D.cadena.escenarios[4].registros[3].evento);
  const rehecha = plain(M.reencadenar(orig, 4));
  assert.deepEqual(rehecha, plain(D.cadena.escenarios[4].registros), 'reencadenar reproduce el escenario d_reencadena del dataset');
}

// ---------- (i) Datos reales: adquisición ----------

{
  const A = D.adquisicion;
  const base = { columnas: A.columnas, ventana_s: A.ventana_s, tolerancia_s: A.tolerancia_s, rango_valido: A.rango_valido };
  const fl2 = plain(M.procesarAdquisicion(A.eventos, Object.assign({ modo: 'flujo' }, base)));
  const lo2 = plain(M.procesarAdquisicion(A.eventos, Object.assign({ modo: 'lote' }, base)));
  const dis = A.esperado_diseno;
  assert.deepEqual(fl2.totales, plain(dis.totales), 'flujo coincide con la intención de diseño');
  assert.equal(lo2.totales.aceptados, dis.totales.aceptados + 2, 'lote incorpora los 2 tardíos');
  for (const k of Object.keys(dis.por_ventana)) {
    for (const campo of ['aceptados', 'duplicados', 'invalidos', 'tardios']) {
      assert.equal(fl2.ventanas[k]['n_' + campo], dis.por_ventana[k][campo], `ventana ${k} ${campo}`);
    }
  }
  assert.equal(fl2.totales.tardios, 2);
  assert.deepEqual(fl2.ventanas[1].tardios, ['L15']); assert.deepEqual(fl2.ventanas[2].tardios, ['L20']);
  assert.deepEqual(fl2.totales.duplicados, 2); assert.equal(fl2.totales.invalidos, 2);
}

// ---------- (j) Datos reales: ML, anomalías y monitoreo (propiedades sin referencia) ----------

const cols = D.ml.columnas;
const iAb = cols.indexOf('abandono'), iConj = cols.indexOf('conjunto');
const prueba = D.ml.clientes.filter(f => f[iConj] === 'prueba');
const entren = D.ml.clientes.filter(f => f[iConj] === 'entrenamiento');
assert.equal(prueba.length, 400); assert.equal(entren.length, 600);
const reales = prueba.map(f => f[iAb]);
const E = X.ml.experimentos;
const evalE = id => M.evaluarExperimento(reales, E[id].predicciones, { probabilidades: E[id].probabilidades, base: E.E0.predicciones });
const m0 = plain(evalE('E0'));
assert.deepEqual(m0.comparacion, { cambios: 0, empeoran: 0, mejoran: 0 });
assert.equal(m0.vp + m0.fp + m0.fn + m0.vn, 400);
for (const id of Object.keys(E)) {
  const m = plain(evalE(id));
  assert.equal(m.n, 400, id);
  assert.ok(m.auc > 0 && m.auc < 1, `${id}: auc`);
  assert.equal(m.comparacion.cambios, m.comparacion.empeoran + m.comparacion.mejoran, `${id}: cambios = empeoran + mejoran`);
  const mm2 = plain(M.metricas(reales, E[id].predicciones));
  assert.equal(m.f1, mm2.f1);
  // Umbral deslizante: a 0,5 reproduce las predicciones (con 4 decimales solo puede diferir dentro del margen de redondeo).
  const pu = M.predecirUmbral(E[id].probabilidades, 0.5).join('');
  let dif = 0;
  for (let i = 0; i < 400; i++) if (pu[i] !== E[id].predicciones[i]) dif++;
  assert.ok(dif <= 1, `${id}: p ≥ 0,5 con 4 decimales difiere en ${dif} filas`);
  // Monotonía del recall con el umbral.
  let previo = 2;
  for (const t of [0.3, 0.4, 0.5, 0.6, 0.7]) {
    const rr = M.metricas(reales, M.predecirUmbral(E[id].probabilidades, t)).recall;
    assert.ok(rr <= previo + 1e-12, `${id}: el recall no sube al subir el umbral`);
    previo = rr;
  }
}

// Anomalías: reglas y lotes.
const A = D.anomalias;
const evObj = M.filasAObjetos(A.columnas, A.eventos);
const limObj = M.filasAObjetos(A.columnas, A.limpio);
const reglas = plain(M.aplicarReglas(evObj));
const refDe = id => evObj.find(e => e.id === id).referencia;
assert.equal(reglas.ids.filter(id => refDe(id) === 'error').length, 7, 'las reglas capturan 7 de 10 errores');
assert.equal(reglas.ids.filter(id => refDe(id) === 'anomalia_legitima').length, 0, 'ninguna legítima');
assert.equal(reglas.ids.filter(id => refDe(id) === 'normal').length, 0, 'ningún normal');
assert.deepEqual(plain(M.aplicarReglas(limObj).ids), [], 'el lote limpio no activa reglas');
for (const k of [2, 2.5, 3]) {
  const lote = { valor: evObj.map(e => e.valor), consumo_gb: evObj.map(e => e.consumo_gb) };
  const res = plain(M.detectarZ(lote, k, evObj.map(e => e.id)));
  assert.equal(res.codigo, 'OK'); assert.ok(res.ids.length > 0);
  const lim = { valor: limObj.map(e => e.valor), consumo_gb: limObj.map(e => e.consumo_gb) };
  assert.equal(plain(M.detectarZ(lim, k)).codigo, 'OK');
}
// Isolation Forest declarado: ids del artefacto.
const IF = X.anomalias.isolation_forest;
assert.equal(IF.length, 5);
const inest = plain(M.idsInestables(IF.filter(c => c.contaminacion === 0.08).map(c => c.ids_senalados)));
assert.ok(Array.isArray(inest));
const mIF = plain(M.metricasDeteccion(IF[2].ids_senalados, evObj));
assert.equal(mIF.n_alertas, IF[2].ids_senalados.length);

// Monitoreo: el motor recalcula los indicadores que el generador guardó (informativos).
const iConsumo = cols.indexOf('consumo_mensual'), iTick = cols.indexOf('tickets_6m');
const refVar = { consumo_mensual: entren.map(f => f[iConsumo]), tickets_6m: entren.map(f => f[iTick]) };
const mc = D.monitoreo.columnas;
const win = w => {
  const f = D.monitoreo.ventanas[w].filas;
  return { consumo_mensual: f.map(x => x[mc.indexOf('consumo_mensual')]), tickets_6m: f.map(x => x[mc.indexOf('tickets_6m')]), etiquetas: f.map(x => x[mc.indexOf('abandono')]) };
};
const baseE0 = M.matrizConfusion(reales, E.E0.predicciones);
const ven = {};
for (const w of Object.keys(D.monitoreo.ventanas)) {
  const o = win(w);
  const ev2 = plain(M.evaluarVentana({
    referencia: refVar, observada: { consumo_mensual: o.consumo_mensual, tickets_6m: o.tickets_6m },
    etiquetas: D.monitoreo.ventanas[w].con_etiquetas ? o.etiquetas : null,
    predicciones: X.monitoreo.ventanas[w].predicciones, probabilidades: X.monitoreo.ventanas[w].probabilidades,
    probabilidadesReferencia: X.monitoreo.referencia.probabilidades_entrenamiento, base: plain(baseE0)
  }));
  ven[w] = ev2;
  const g = D._generacion.indicadores_ventanas_al_generar[w];
  for (const v of ['consumo_mensual', 'tickets_6m']) {
    cerca(ev2.psi[v], g[v].psi, 1e-6, `${w} psi ${v}`);
    cerca(ev2.ks[v], g[v].ks, 1e-6, `${w} ks ${v}`);
    cerca(ev2.tasa_nulos[v], g[v].tasa_nulos, 1e-6, `${w} nulos ${v}`);
  }
}
assert.equal(ven.W1.alerta_datos, false);
assert.equal(ven.W2.alerta_datos, true);
assert.equal(ven.W3.alerta_datos, true);
assert.equal(ven.W4.alerta_datos, false);
assert.equal(ven.W5.alerta_datos, true); assert.equal(ven.W5.degradacion, null); assert.equal(ven.W5.lectura, 'solo_alerta_datos_sin_etiquetas'); assert.equal(ven.W5.metricas, null);
assert.equal(ven.W4.degradacion, true); assert.equal(ven.W4.lectura, 'degradacion_sin_cambio');
assert.equal(ven.W1.degradacion, false);

// ---------- (k) Comparación completa con la referencia independiente ----------

const rutaExpected = new URL('tests/fixtures/c05/expected.json', ROOT);
if (!existsSync(rutaExpected)) {
  console.log('expected.json ausente: comparación pendiente');
} else {
  const exp = JSON.parse(readFileSync(rutaExpected, 'utf8'));
  const faltas = [];
  const comparar = (ruta, got, esp) => {
    if (esp === null || esp === undefined) { if (got !== null && got !== undefined) faltas.push(`${ruta}: esperado null, obtenido ${JSON.stringify(got)}`); return; }
    if (typeof esp === 'number') {
      if (Array.isArray(got)) got = got.length; // recuentos publicados como número
      if (typeof got !== 'number' || !(Math.abs(got - esp) <= 1e-6)) faltas.push(`${ruta}: esperado ${esp}, obtenido ${JSON.stringify(got)}`);
      return;
    }
    if (Array.isArray(esp)) {
      if (!Array.isArray(got) || got.length !== esp.length) { faltas.push(`${ruta}: arreglo esperado de ${esp.length}, obtenido ${Array.isArray(got) ? got.length : JSON.stringify(got)}`); return; }
      esp.forEach((e, i) => comparar(`${ruta}[${i}]`, got[i], e));
      return;
    }
    if (typeof esp === 'object') {
      if (got === null || typeof got !== 'object') { faltas.push(`${ruta}: objeto esperado, obtenido ${JSON.stringify(got)}`); return; }
      for (const k of Object.keys(esp)) {
        if (!(k in got)) faltas.push(`${ruta}.${k}: falta en el motor`); else comparar(`${ruta}.${k}`, got[k], esp[k]);
      }
      return;
    }
    if (got !== esp) faltas.push(`${ruta}: esperado ${JSON.stringify(esp)}, obtenido ${JSON.stringify(got)}`);
  };
  const salida = {};

  // metricas_limite
  salida.metricas_limite = (exp.metricas_limite || []).map(c => Object.assign({ id: c.id }, plain(M.metricasMatriz({ vp: c.vp, fp: c.fp, fn: c.fn, vn: c.vn }))));

  // ml
  const ml = { umbral: 0.5, experimentos: {}, umbrales: {}, comparacion: {} };
  for (const id of Object.keys((exp.ml && exp.ml.experimentos) || {})) {
    const m = plain(evalE(id));
    m.comparacion = m.comparacion;
    ml.experimentos[id] = m;
    ml.umbrales[id] = {};
    for (const t of Object.keys((exp.ml.umbrales && exp.ml.umbrales[id]) || {})) {
      ml.umbrales[id][t] = plain(M.metricas(reales, M.predecirUmbral(E[id].probabilidades, Number(t))));
    }
  }
  salida.ml = ml;

  // anomalias
  const lotes = { eventos: evObj, limpio: limObj };
  const an = {};
  for (const [nombre, obj] of Object.entries(lotes)) {
    const lote = { valor: obj.map(e => e.valor), consumo_gb: obj.map(e => e.consumo_gb) };
    const ids = obj.map(e => e.id);
    const rr = plain(M.aplicarReglas(obj));
    an[nombre] = { reglas: { ids: rr.ids, por_regla: rr.por_regla }, z: {}, iqr: {} };
    for (const k of [2, 2.5, 3]) {
      const t = plain(M.detectarZ(lote, k, ids));
      an[nombre].z[String(k)] = { media: t.media, varianza: t.varianza, ids: t.ids, avisos: t.avisos };
    }
    for (const k of [1.5, 3]) {
      const t = plain(M.detectarIQR(lote, k, ids));
      an[nombre].iqr[String(k)] = { q1: t.q1, q3: t.q3, iqr: t.iqr, ids: t.ids };
    }
  }
  an.metricas = {};
  an.metricas.reglas = plain(M.metricasDeteccion(plain(M.aplicarReglas(evObj)).ids, evObj));
  const ldE = { valor: evObj.map(e => e.valor), consumo_gb: evObj.map(e => e.consumo_gb) };
  const idsE = evObj.map(e => e.id);
  for (const k of [2, 2.5, 3]) an.metricas['z_' + k] = plain(M.metricasDeteccion(M.detectarZ(ldE, k, idsE).ids, evObj));
  for (const k of [1.5, 3]) an.metricas['iqr_' + k] = plain(M.metricasDeteccion(M.detectarIQR(ldE, k, idsE).ids, evObj));
  for (const c of IF) an.metricas[`if_${c.contaminacion}_${c.random_state}`] = plain(M.metricasDeteccion(c.ids_senalados, evObj));
  an.if_inestables = plain(M.idsInestables(IF.filter(c => c.contaminacion === 0.08).map(c => c.ids_senalados)));
  const lim = (datos, k) => ({ z: plain(M.detectarZ(datos, k)), iqr: plain(M.detectarIQR(datos, k)) });
  const sel = o => ({ z: { codigo: o.z.codigo, ids: o.z.ids }, iqr: { codigo: o.iqr.codigo, ids: o.iqr.ids } });
  an.casos_limite = {
    vacio: sel(lim([], 3)), uno: sel(lim([5], 3)), iguales: sel(lim([3, 3, 3, 3], 3)),
    parametro_invalido: { '0': sel(lim([1, 2, 3], 0)), '-1': sel(lim([1, 2, 3], -1)) }
  };
  salida.anomalias = an;

  // monitoreo
  const mon = { referencia: { n: refVar.consumo_mensual.length, bordes: {}, n_intervalos: {} }, ventanas: {}, casos_limite: {} };
  for (const v of Object.keys(refVar)) {
    const b = plain(M.bordesDeciles(refVar[v]));
    mon.referencia.bordes[v] = b; mon.referencia.n_intervalos[v] = b.length + 1;
  }
  mon.referencia.bordes_probabilidad = plain(M.bordesDeciles(X.monitoreo.referencia.probabilidades_entrenamiento));
  for (const w of Object.keys(ven)) {
    const e = ven[w];
    mon.ventanas[w] = { psi: e.psi, ks: e.ks, tasa_nulos: e.tasa_nulos, con_etiquetas: e.con_etiquetas, metricas: e.metricas, caida_f1: e.caida_f1,
      alerta_datos: e.alerta_datos, degradacion: e.degradacion, lectura: e.lectura, sin_etiquetas: e.sin_etiquetas };
  }
  mon.casos_limite = { psi_muestra_vacia: M.psi(refVar.consumo_mensual, []), psi_referencia_consigo_misma: M.psi(refVar.consumo_mensual, refVar.consumo_mensual),
    ks_identicas: M.ks([1, 2, 3], [1, 2, 3]), ks_disjuntas: M.ks([1, 2, 3], [4, 5, 6]) };
  salida.monitoreo = mon;

  // cadena
  const ch = { vectores_sha256: {}, vectores_canon: {}, registros: [], escenarios: escenarios_obj() };
  function escenarios_obj() {
    const o = {};
    for (const [id, r1] of Object.entries(escenarios)) o[id] = { valida_interna: r1.valida_interna, primer_invalido: r1.primer_invalido, anclaje_coincide: r1.anclaje_coincide };
    return o;
  }
  for (const vec of D.cadena.vectores_sha256) {
    ch.vectores_sha256[vec.id] = vec.mensaje === null ? M.sha256(new Uint8Array(vec.repetir.veces).fill(97)) : M.sha256(vec.mensaje);
  }
  for (const vec of D.cadena.vectores_canon) ch.vectores_canon[vec.id] = { canon: M.canon(plain(vec.valor)), sha256: M.sha256(M.canon(plain(vec.valor))) };
  ch.registros = regs.map(r0 => ({ indice: r0.indice, hash_contenido: M.hashContenido(r0.evento), hash_bloque: M.hashBloque(r0) }));
  salida.cadena = ch;

  // adquisicion
  const base = { columnas: D.adquisicion.columnas, ventana_s: D.adquisicion.ventana_s, tolerancia_s: D.adquisicion.tolerancia_s, rango_valido: D.adquisicion.rango_valido };
  salida.adquisicion = {};
  for (const modo of ['flujo', 'lote']) {
    const p = plain(M.procesarAdquisicion(D.adquisicion.eventos, Object.assign({ modo }, base)));
    salida.adquisicion[modo] = { ventanas: p.ventanas, totales: p.totales };
  }

  const omitidas = ['_meta', 'ml.verificaciones', 'ml.identidades'];
  const esperado = Object.assign({}, exp);
  delete esperado._meta;
  if (esperado.ml) { esperado.ml = Object.assign({}, esperado.ml); delete esperado.ml.verificaciones; delete esperado.ml.identidades; }
  comparar('expected', salida, esperado);
  if (faltas.length) {
    console.log(`expected.json: ${faltas.length} discrepancias`);
    faltas.slice(0, 60).forEach(f => console.log('  - ' + f));
  }
  assert.equal(faltas.length, 0, `comparación con expected.json: ${faltas.length} discrepancias`);
  console.log(`expected.json comparado (tolerancia 1e-6); omitido por requerir coeficientes: ${omitidas.join(', ')}`);
}

// OPT-11: proporciones por intervalo exportadas por el motor (la interfaz del monitor ya no las recalcula).
{
  const bordes = [1, 2, 3];
  assert.equal(JSON.stringify(M.proporciones([0, 1, 1.5, 2, 3, 4, null, undefined], bordes)), JSON.stringify([2 / 6, 2 / 6, 1 / 6, 1 / 6]));
  assert.equal(M.proporciones([null, undefined], bordes), null);
  assert.equal(M.intervalo(2, bordes), 1);
  assert.equal(M.intervalo(9, bordes), 3);
  // El PSI usa exactamente esas proporciones.
  const ref = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], obs = [3, 3, 4, 5, 9, 9, 10, 10, 10, 2];
  const b = M.bordesDeciles(ref);
  const r = M.proporciones(ref, b), o = M.proporciones(obs, b);
  const manual = r.reduce((acc, rj, j) => { const a = rj || 1e-4, q = o[j] || 1e-4; return acc + (q - a) * Math.log(q / a); }, 0);
  assert.ok(Math.abs(M.psi(ref, obs) - manual) < 1e-12);
}

console.log('c05-motor: OK');
