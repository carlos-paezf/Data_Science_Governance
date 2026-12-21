// Ayudantes del generador de ampliaciones de la Clase 05.
// REGLA: ninguna cifra de resultados se escribe a mano. Todo número que proviene de un experimento, un monitoreo,
// un detector, la cadena de hashes o la adquisición se inserta con fx(), pc(), dif(), ds(), dlen(), xp() o ids(),
// que leen tests/fixtures/c05/{expected,dataset,experimentos}.json y FALLAN si la ruta no existe o es null.
// Cada cifra insertada queda registrada en USED (el generador la vuelca a tmp/c05/contenido-b/cifras.json).
import fs from 'node:fs';
import path from 'node:path';
const base = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const FIX = path.join(base, '..', '..', '..', 'tests', 'fixtures', 'c05');
const json = f => JSON.parse(fs.readFileSync(path.join(FIX, f), 'utf8'));
export const SRC = { expected: json('expected.json'), dataset: json('dataset.json'), experimentos: json('experimentos.json') };
export const USED = [];

// Resuelve rutas con puntos en las claves ("z_2.5", "if_0.08_0", "0.3") probando la clave más larga que exista.
function resolve(obj, segs, full) {
  if (!segs.length) return obj;
  if (obj === null || typeof obj !== 'object') throw new Error('ruta inexistente: ' + full);
  for (let i = segs.length; i >= 1; i--) {
    const key = segs.slice(0, i).join('.');
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      try { return resolve(obj[key], segs.slice(i), full); } catch (e) { if (i === 1) throw e; }
    }
  }
  throw new Error('ruta inexistente: ' + full);
}
const get = (src, p) => resolve(SRC[src], p.split('.'), src + ':' + p);

export function fmt(n, dec) {
  if (typeof n !== 'number' || !Number.isFinite(n)) throw new Error('no es un número: ' + n);
  let s = dec === undefined ? String(n) : n.toFixed(dec);
  if (dec === undefined && !Number.isInteger(n)) throw new Error('se esperaba un entero: ' + n);
  const neg = s.startsWith('-'); if (neg) s = s.slice(1);
  let [ent, dc] = s.split('.');
  if (ent.length >= 5) ent = ent.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return (neg ? '−' : '') + ent + (dc ? ',' + dc : '');
}
function num(src, p) {
  const v = get(src, p);
  if (typeof v !== 'number') throw new Error(`${src}:${p} no es numérico (${JSON.stringify(v)})`);
  return v;
}
function reg(kind, src, p, val, text) { USED.push({ kind, src, path: p, value: val, text }); return text; }

/** Valor de expected.json con `dec` decimales (sin dec: debe ser entero). */
export const fx = (p, dec) => { const v = num('expected', p); return reg('fx', 'expected', p, v, fmt(v, dec)); };
/** Proporción de expected.json como porcentaje, p. ej. 0,3281 → «32,8 %». */
export const pc = (p, dec = 1) => { const v = num('expected', p); return reg('pc', 'expected', p, v, fmt(v * 100, dec) + ' %'); };
/** Diferencia absoluta |a − b| entre dos rutas de expected.json. */
export const dif = (a, b, dec) => { const x = num('expected', a), y = num('expected', b); return reg('dif', 'expected', a + ' − ' + b, Math.abs(x - y), fmt(Math.abs(x - y), dec)); };
/** Diferencia con signo (a − b) con «+» o «−» explícito. */
export const sdif = (a, b, dec) => { const x = num('expected', a), y = num('expected', b); const d = x - y; return reg('sdif', 'expected', a + ' − ' + b, d, (d > 0 ? '+' : '') + fmt(d, dec)); };
/** Producto factor·valor de expected.json (por ejemplo, 2·EE). */
export const mul = (p, factor, dec) => { const v = num('expected', p); return reg('mul', 'expected', factor + ' × ' + p, v * factor, fmt(v * factor, dec)); };
/** Cociente a/b entre dos rutas de expected.json. */
export const ratio = (a, b, dec) => { const x = num('expected', a), y = num('expected', b); return reg('ratio', 'expected', a + ' ÷ ' + b, x / y, fmt(x / y, dec)); };
/** Valor crudo (sin registrar) para aserciones del generador: si el relato deja de ser cierto, el generador falla. */
export const raw = (src, p) => get(src, p);
/** Valor numérico de dataset.json (entero o con dec). */
export const ds = (p, dec) => { const v = num('dataset', p); return reg('ds', 'dataset', p, v, fmt(v, dec)); };
/** Longitud de una lista o número de claves de un objeto de dataset.json. */
export const dlen = p => { const v = get('dataset', p); const n = Array.isArray(v) ? v.length : Object.keys(v).length; return reg('dlen', 'dataset', p, n, fmt(n)); };
/** Longitud de una lista o número de claves de un objeto de expected.json. */
export const elen = p => { const v = get('expected', p); const n = Array.isArray(v) ? v.length : Object.keys(v).length; return reg('elen', 'expected', p, n, fmt(n)); };
/** Recuentos de E1 sobre el entrenamiento, calculados desde dataset.json: nulos entre quienes abandonan y quienes no. */
export function nulosPorClase() {
  const cols = SRC.dataset.ml.columnas, tr = SRC.dataset.ml.clientes.filter(r => r[7] === 'entrenamiento');
  const nul = new Set(SRC.dataset.ml.experimentos.E1.cambios.tickets_6m_a_nulo);
  const iy = cols.indexOf('abandono'), ii = cols.indexOf('id');
  const pos = tr.filter(r => r[iy] === 1), neg = tr.filter(r => r[iy] === 0);
  const r = { pos: pos.length, posNulos: pos.filter(x => nul.has(x[ii])).length, neg: neg.length, negNulos: neg.filter(x => nul.has(x[ii])).length };
  Object.entries(r).forEach(([k, v]) => reg('derivado', 'dataset', 'E1.nulosPorClase.' + k, v, fmt(v)));
  return Object.fromEntries(Object.entries(r).map(([k, v]) => [k, fmt(v)]));
}
/** Cuenta de eventos del lote de anomalías con una `referencia` (error, anomalia_legitima, normal) o un `tipo` dado, desde dataset.json. */
export function evc(valor) {
  const ev = SRC.dataset.anomalias.eventos;
  const n = ev.filter(r => r[3] === valor || r[4] === valor).length;
  if (!n) throw new Error('sin eventos de tipo ' + valor);
  return reg('derivado', 'dataset', 'anomalias.eventos.' + valor, n, fmt(n));
}
/** Prevalencia de abandono de una ventana de monitoreo (calculada desde dataset.json). */
export function prevW(id, dec = 1) {
  const f = SRC.dataset.monitoreo.ventanas[id].filas.map(r => r[6]).filter(v => v !== null);
  if (!f.length) throw new Error('ventana sin etiquetas: ' + id);
  const v = f.reduce((a, b) => a + b, 0) / f.length;
  return reg('derivado', 'dataset', 'monitoreo.ventanas.' + id + '.prevalencia', v, fmt(v * 100, dec) + ' %');
}
/** Cociente a/b de dos rutas de expected.json como porcentaje. */
export const rpc = (a, b, dec = 1) => { const x = num('expected', a), y = num('expected', b); return reg('rpc', 'expected', a + ' ÷ ' + b, x / y, fmt(x / y * 100, dec) + ' %'); };
/** Filas de la cadena del caso (índice, fecha, actor, tipo, objeto) desde dataset.json. */
export function regRows() {
  return SRC.dataset.cadena.registros.map(r => { reg('derivado', 'dataset', 'cadena.registros.' + r.indice, r.indice, String(r.indice)); return [String(r.indice), r.fecha, r.actor, r.evento.tipo, r.evento.objeto]; });
}
/** Promedio de llamadas_retencion_30d en el entrenamiento según la clase (abandono = 0 o 1), desde dataset.json. */
export function llamadas(clase, dec = 2) {
  const cols = SRC.dataset.ml.columnas, il = cols.indexOf('llamadas_retencion_30d'), iy = cols.indexOf('abandono');
  const f = SRC.dataset.ml.clientes.filter(r => r[7] === 'entrenamiento' && r[iy] === clase).map(r => r[il]);
  const v = f.reduce((a, b) => a + b, 0) / f.length;
  return reg('derivado', 'dataset', 'ml.clientes.llamadas_retencion_30d.media.abandono=' + clase, v, fmt(v, dec));
}
/** Valor numérico de experimentos.json. */
export const xp = (p, dec) => { const v = num('experimentos', p); return reg('xp', 'experimentos', p, v, fmt(v, dec)); };
/** Lista de ids de expected.json como texto «A, B y C». */
export const ids = p => { const v = get('expected', p); if (!Array.isArray(v)) throw new Error('no es lista: ' + p); const t = v.length > 1 ? v.slice(0, -1).join(', ') + ' y ' + v[v.length - 1] : v.join(''); return reg('ids', 'expected', p, v, t); };
/** Valor de texto de expected.json/dataset.json (por ejemplo un motivo). */
export const tx = (src, p) => { const v = get(src, p); if (typeof v !== 'string') throw new Error('no es texto: ' + p); return reg('tx', src, p, v, v); };
/** Valor escalar cualquiera de expected.json como texto: sí/no para booleanos, `nul` para null, número entero o texto. */
export const sv = (p, nul = 'ninguno') => { const v = get('expected', p); const t = v === null ? nul : v === true ? 'sí' : v === false ? 'no' : typeof v === 'number' ? fmt(v) : String(v); return reg('sv', 'expected', p, v, t); };
/** Primeros n caracteres de un hash de expected.json. */
export const h8 = (p, n = 8) => { const v = get('expected', p); if (typeof v !== 'string') throw new Error('no es texto: ' + p); return reg('h8', 'expected', p, v, v.slice(0, n)); };

const rd = f => fs.readFileSync(path.join(base, f), 'utf8').replace(/\r\n/g, '\n').replace(/\s+$/, '');
export const p = text => ({ type: 'p', text });
export const h = text => ({ type: 'h', text });
export const list = (items, ordered) => (ordered ? { type: 'list', ordered: true, items } : { type: 'list', items });
export const table = (caption, headers, rows) => ({ type: 'table', caption, headers, rows });
export const flow = (caption, steps) => ({ type: 'flow', caption, steps });
export const callout = (tone, title, text) => ({ type: 'callout', tone, title, text });
export const q = (prompt, answer) => ({ type: 'question', prompt, answer });
// En las referencias, la cita del libro de la asignatura se expande a su ficha completa con los autores.
export const LIBRO_REF = 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja';
export const refs = items => ({ type: 'references', items: items.map(label => ({ label: label.replace(/^«Adquisición, gestión y gobernanza de datos»/, LIBRO_REF) })) });
export const formula = (expression, explanation) => ({ type: 'formula', expression, explanation });
export function code(name, explanation, opts = {}) {
  const src = rd(`snippets/${name}.py`);
  const outFile = path.join(base, 'out', name + '.txt');
  if (!fs.existsSync(outFile)) throw new Error('falta la salida de ' + name + ': ejecuta run_snippets.py');
  const out = rd(`out/${name}.txt`);
  if (/\[STDERR\]|Traceback/.test(out)) throw new Error('la salida de ' + name + ' contiene un error');
  const b = { type: 'code', language: 'python', source: src, explanation };
  if (out && !opts.sinSalida) b.output = out;
  return b;
}
// Títulos exactos de la guía (clases/05/guia-repaso.md).
export const G = {
  g1: '01. Conexión con las clases anteriores',
  g2: '02. Adquisición y gestión avanzada',
  g3: '03. Calidad para Machine Learning',
  g4: '04. IA aplicada a calidad y gobernanza',
  g5: '05. Hashes, cadenas y Blockchain',
  g6: '06. Monitoreo y auditoría',
  g7: '07. Caso integrador y gobierno',
  g8: '08. Actividad 2.1, AF2 y repaso de las cinco clases',
  gc: 'Contingencias'
};
// Citas reutilizables
export const LIB = pags => '«Adquisición, gestión y gobernanza de datos», ' + pags;
export const DID = 'Elaboración didáctica de la Clase 05 (no proviene del libro «Adquisición, gestión y gobernanza de datos»)';
