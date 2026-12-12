/*
 * Clase 05 · simulaciones de la presentación (RF-C05-03 a RF-C05-08) y temporizador de descanso.
 *   #acqSim          Flujo de adquisición avanzada: fuente → captura → ventana → validación → lote (flujo o lote)
 *   #mlQualityLab    Laboratorio de calidad y modelo: E0–E7, E1r, E3r, I1–I3 (resultados precalculados con scikit-learn)
 *   #anomalySim      Detector de anomalías: reglas, z, IQR e Isolation Forest (precalculado); la persona decide por alerta
 *   #chainSim        Cadena de hashes SHA-256: edición, verificación, escalera del atacante y anclaje
 *   #monitorSim      Monitor de distribuciones y del modelo: W1–W5, PSI, KS, nulos y rendimiento de E0
 *   #caseSim         Comité de gobernanza: caso integrador con asignación de responsables y registro de decisiones con hash
 * Todo cálculo sale de window.C05Engine (gobernanza-motor.js) sobre window.C05Data (datos.js) y window.C05Experiments
 * (experimentos-datos.js): aquí no se escribe ninguna cifra a mano. Los modelos no se entrenan en el navegador.
 * Contenido dinámico con textContent. Datos sintéticos; sin llamadas externas ni Web Crypto. Estilos: simulaciones.css.
 */
(function () {
'use strict';

const E = window.C05Engine;
const D = window.C05Data;
const XP = window.C05Experiments;
const $ = id => document.getElementById(id);
const SVGNS = 'http://www.w3.org/2000/svg';
const NB = ' ';
const STOPS = [];
const REDUCE = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ───────────────────────── utilidades ───────────────────────── */

function el(tag, cls, text, attrs) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined && text !== null) e.textContent = String(text);
  if (attrs) Object.keys(attrs).forEach(k => e.setAttribute(k, attrs[k]));
  return e;
}
function sv(tag, attrs, text) {
  const e = document.createElementNS(SVGNS, tag);
  if (attrs) Object.keys(attrs).forEach(k => e.setAttribute(k, attrs[k]));
  if (text !== undefined && text !== null) e.textContent = String(text);
  return e;
}
function btn(text, onclick, cls, id) {
  const b = el('button', cls, text);
  b.type = 'button';
  if (id) b.id = id;
  b.addEventListener('click', onclick);
  return b;
}
const clear = node => { while (node.firstChild) node.removeChild(node.firstChild); return node; };
const sr = text => el('span', 'c5-sr', text);

/** Número en español: miles con espacio duro y coma decimal. null se muestra «—». */
function fx(n, d) {
  if (n === null || n === undefined || Number.isNaN(n)) return '—';
  const dec = d || 0;
  const txt = Math.abs(n).toFixed(dec);
  const parts = txt.split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, NB);
  return (n < 0 && Number(txt) !== 0 ? '−' : '') + parts.join(',');
}
const f3 = n => fx(n, 3);
const pc1 = n => (n === null || n === undefined ? '—' : fx(n * 100, 1) + ' %');
const abrev = (h, n) => (h ? h.slice(0, n || 8) + '…' : '—');
const mmss = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');

/**
 * table(cols, rows, { label, empty, rowCls }) -> <table>. cols: [{h, k | v(row,i), fmt, cls, cellCls(row,v)}].
 * Si v devuelve un nodo DOM se inserta tal cual; null/undefined se muestra «—».
 */
function table(cols, rows, o) {
  const opt = o || {};
  const t = el('table', 'c5-t');
  t.setAttribute('aria-label', opt.label || 'Tabla: ' + cols.map(c => c.h).join(', '));
  const trh = el('tr');
  cols.forEach(c => { const th = el('th', c.cls, c.h); th.scope = 'col'; trh.append(th); });
  const thead = el('thead');
  thead.append(trh);
  t.append(thead);
  const tb = el('tbody');
  if (!rows.length) {
    const td = el('td', 'c5-empty', opt.empty || 'Sin filas');
    td.colSpan = cols.length;
    const tr0 = el('tr');
    tr0.append(td);
    tb.append(tr0);
  }
  rows.forEach((r, i) => {
    const tr = el('tr', opt.rowCls ? opt.rowCls(r, i) : null);
    cols.forEach(c => {
      const v = typeof c.v === 'function' ? c.v(r, i) : r[c.k];
      const td = el('td', [c.cls, c.cellCls ? c.cellCls(r, v) : ''].filter(Boolean).join(' ') || null);
      if (v instanceof Node) td.append(v);
      else if (v === null || v === undefined) td.textContent = '—';
      else td.textContent = c.fmt ? c.fmt(v) : String(v);
      tr.append(td);
    });
    tb.append(tr);
  });
  t.append(tb);
  return t;
}
/** Contenedor con desplazamiento interno, enfocable por teclado (lo reconoce el indicador de desplazamiento de deck.js). */
function tw(label, content, cls) {
  const d = el('div', 'c5-tw' + (cls ? ' ' + cls : ''), null, { tabindex: '0', role: 'region', 'aria-label': label });
  d.append(content);
  return d;
}
function panel(title, cls) {
  const p = el('div', 'c5-p' + (cls ? ' ' + cls : ''));
  if (title) p.append(el('div', 'c5-h', title));
  return p;
}
function field(label, id, options, value, onchange) {
  const w = el('label', 'c5-f');
  w.append(el('span', null, label));
  const s = el('select');
  s.id = id;
  options.forEach(([v, t]) => { const o = el('option', null, t); o.value = v; s.append(o); });
  s.value = value;
  s.addEventListener('change', () => onchange(s.value));
  w.append(s);
  return { wrap: w, select: s };
}
function chip(label, value, cls) {
  const c = el('span', 'c5-chip' + (cls ? ' ' + cls : ''));
  c.append(document.createTextNode(label + ' '), el('b', null, value));
  return c;
}
function status() { return el('div', 'c5-status', null, { role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }); }
function setStatus(node, text, kind) { node.textContent = text; node.className = 'c5-status' + (kind ? ' ' + kind : ''); }
function limits(text) { return el('div', 'c5-limits', text); }
function toggle(buttons, pred) { buttons.forEach(b => b.setAttribute('aria-pressed', String(pred(b)))); }
function mount(root, cls) { clear(root); root.classList.add('c5s'); if (cls) root.classList.add(cls); return root; }

/* ───────────────────────── datos derivados (sin cifras propias) ───────────────────────── */

const MLCOL = D.ml.columnas;
const CLIENTES = D.ml.clientes;
const iConj = MLCOL.indexOf('conjunto');
const iAband = MLCOL.indexOf('abandono');
const PRUEBA = CLIENTES.filter(r => r[iConj] === 'prueba');
const ENTRENA = CLIENTES.filter(r => r[iConj] === 'entrenamiento');
const REALES = PRUEBA.map(r => r[iAband]);
const colML = (rows, nombre) => rows.map(r => r[MLCOL.indexOf(nombre)]);
const MODELO_E0 = XP.ml.experimentos.E0;
const BASE_E0 = E.matrizConfusion(REALES, MODELO_E0.predicciones);

/** Predicciones y probabilidades de un experimento (E4r y E6r son identidades con E0). */
function expDatos(id) {
  const ident = XP.ml.identidades && XP.ml.identidades[id];
  const real = ident ? ident.identico_a : id;
  const x = XP.ml.experimentos[real];
  return { id, real, x, ident: ident || null };
}

/** Evalúa una ventana de monitoreo con el motor (W1–W5). */
function evaluarVentana(w) {
  const V = D.monitoreo;
  const cols = V.columnas;
  const win = V.ventanas[w];
  const xw = XP.monitoreo.ventanas[w];
  const referencia = {}, observada = {};
  V.referencia.variables.forEach(v => {
    referencia[v] = colML(ENTRENA, v);
    observada[v] = win.filas.map(r => r[cols.indexOf(v)]);
  });
  const etiquetas = win.con_etiquetas ? win.filas.map(r => r[cols.indexOf('abandono')]) : null;
  return {
    win, referencia, observada,
    res: E.evaluarVentana({
      referencia, observada, etiquetas,
      predicciones: xw.predicciones, probabilidades: xw.probabilidades,
      probabilidadesReferencia: XP.monitoreo.referencia.probabilidades_entrenamiento,
      base: BASE_E0
    })
  };
}

const LECTURAS = {
  sin_senales: 'Sin señales.',
  cambio_datos_sin_efecto: 'Cambio en los datos sin efecto observado en el rendimiento (aún).',
  degradacion_sin_cambio: 'Degradación sin cambio de distribución: revisar la relación entre variables y objetivo (concept drift) o las etiquetas.',
  cambio_con_efecto: 'Cambio en los datos con efecto en el rendimiento: investigar la calidad antes de reentrenar.',
  solo_alerta_datos_sin_etiquetas: 'Alerta de datos; el rendimiento no es calculable sin etiquetas.'
};
const MOTIVOS = {
  contenido_alterado: 'contenido_alterado: el evento ya no produce su hash_contenido',
  bloque_alterado: 'bloque_alterado: un campo o un hash del registro ya no produce su hash_bloque',
  enlace_roto: 'enlace_roto: su hash_anterior no es el hash_bloque del registro previo'
};

/* ═══════════════════════ 1 · Flujo de adquisición avanzada (#acqSim) ═══════════════════════ */

function buildAcqSim(root) {
  mount(root, 'c5-acq');
  const A = D.adquisicion;
  const evs = A.eventos;
  const N = evs.length;
  const objs = E.filasAObjetos(A.columnas, evs);
  const opts = { columnas: A.columnas, ventana_s: A.ventana_s, tolerancia_s: A.tolerancia_s, rango_valido: A.rango_valido, fuente: A.flujo };
  const S = { modo: 'flujo', i: 0 };
  const cache = {};
  const run = (modo, n) => cache[modo + n] || (cache[modo + n] = E.procesarAdquisicion(evs.slice(0, n), Object.assign({ modo }, opts)));
  const vcache = {};
  function veredictos(modo) {
    if (vcache[modo]) return vcache[modo];
    const out = [];
    for (let j = 0; j < N; j++) {
      const a = run(modo, j).totales, b = run(modo, j + 1).totales;
      out.push(b.invalidos > a.invalidos ? 'invalido' : b.duplicados > a.duplicados ? 'duplicado' : b.tardios > a.tardios ? 'tardio' : 'aceptado');
    }
    vcache[modo] = out;
    return out;
  }
  const ETQ = { aceptado: '✓ aceptado', duplicado: '⧉ duplicado descartado', invalido: '✕ inválido → cuarentena', tardio: '◷ tardío' };

  const bar = el('div', 'c5-bar');
  const fModo = field('Procesamiento', 'acqModo', [['flujo', 'Flujo: ventanas de 5 min, tolerancia de 2'], ['lote', 'Lote: todo junto al final']], S.modo, v => { S.modo = v; render('Modo ' + (v === 'flujo' ? 'flujo' : 'lote') + '.'); });
  const bPrev = btn('◀ Anterior', () => { S.i = Math.max(0, S.i - 1); render(); }, null, 'acqPrev');
  const bNext = btn('Siguiente evento ▶', () => { if (S.i < N) S.i++; render(); }, 'primary', 'acqNext');
  const bAll = btn('Procesar todo', () => { S.i = N; render(); }, null, 'acqAll');
  const bReset = btn('Reiniciar', () => { stop(); S.i = 0; render('Reiniciado.'); }, null, 'acqReset');
  const bPlay = btn('Reproducir', () => { if (timer) stop(); else play(); }, null, 'acqPlay');
  bPlay.setAttribute('aria-pressed', 'false');
  if (REDUCE) bPlay.hidden = true;
  const count = el('span', 'c5-count', '', { id: 'acqCount' });
  bar.append(fModo.wrap, bPrev, bNext, bAll, bPlay, bReset, count);

  const pipe = el('div', 'c5-pipe', null, { role: 'group', 'aria-label': 'Etapas del flujo' });
  const stages = ['Fuente', 'Captura', 'Ventana', 'Validación', 'Lote'].map(t => { const s = el('div', 'c5-stage'); s.append(el('b', null, t), el('span')); return s; });
  stages.forEach((s, k) => { pipe.append(s); if (k < stages.length - 1) pipe.append(el('span', 'c5-arrow', '→', { 'aria-hidden': 'true' })); });

  const main = el('div', 'c5-acqmain');
  const colA = el('div', 'c5-col');
  const colB = el('div', 'c5-col');
  main.append(colA, colB);
  const st = status();
  const rot = el('div', 'c5-rot');
  [['ETL · institucional:', 'validar antes de cargar (esta simulación)'], ['ELT · profundización:', 'cargar crudo y validar después'], ['Ventana 5 min + tolerancia 2 min · elaboración didáctica', ''], ['CDC e IoT real · profundización:', 'solo mención']].forEach(([a, b]) => { const c = el('span', 'c5-tag'); c.append(el('b', null, a), document.createTextNode(' ' + b)); rot.append(c); });
  root.append(bar, pipe, main, st, rot, limits('Límites: 24 lecturas ficticias; no es Kafka ni Flink. Tardío = llega con su ventana cerrada (fin + 2 min): en flujo se reporta aparte, en lote se incorpora.'));

  let timer = null;
  function stop() { if (timer) { clearInterval(timer); timer = null; } bPlay.setAttribute('aria-pressed', 'false'); bPlay.textContent = 'Reproducir'; }
  function play() {
    if (S.i >= N) S.i = 0;
    bPlay.setAttribute('aria-pressed', 'true'); bPlay.textContent = 'Pausar';
    timer = setInterval(() => { if (S.i >= N) { stop(); return; } S.i++; render(); }, 900);
    render();
  }
  STOPS.push(stop);

  function render(msg) {
    const lote = S.modo === 'lote';
    const fin = S.i === N;
    const verd = veredictos(S.modo);
    const visibles = lote ? (fin ? N : 0) : S.i;
    const res = run(S.modo, visibles);
    const ev = S.i > 0 ? objs[S.i - 1] : null;
    count.textContent = `Evento ${S.i} / ${N}`;
    bPrev.disabled = S.i === 0; bNext.disabled = fin; bAll.disabled = fin;

    // Etapas
    const tx = stages.map(s => s.lastChild);
    tx[0].textContent = `${A.flujo} · ${N} lecturas`;
    tx[1].textContent = ev ? `${ev.id} · evento ${mmss(ev.ts_evento)} · llegada ${mmss(ev.ts_llegada)} · ${ev.valor === null ? 'valor nulo' : fx(ev.valor, 1) + ' ' + A.unidades.valor} · ${ev.fuente}` : 'Sin eventos todavía';
    if (!ev) { tx[2].textContent = 'Esperando el primer evento'; tx[3].textContent = '—'; tx[4].textContent = '—'; }
    else if (lote) {
      tx[2].textContent = 'Lote: el evento se acumula; las ventanas solo agrupan el informe';
      tx[3].textContent = fin ? ETQ[verd[S.i - 1]] + ' (al final)' : 'En espera: se valida todo al final';
      tx[4].textContent = fin ? `Lote completo: ${res.totales.aceptados} aceptados` : 'Acumulando…';
    } else {
      const k = Math.floor(ev.ts_evento / A.ventana_s);
      tx[2].textContent = `Ventana ${k} · [${mmss(k * A.ventana_s)}, ${mmss((k + 1) * A.ventana_s)}) · cierra a las ${mmss((k + 1) * A.ventana_s + A.tolerancia_s)}`;
      const v = verd[S.i - 1];
      tx[3].textContent = ETQ[v] + (v === 'tardio' ? ': se reporta aparte' : '');
      const w = res.ventanas[k];
      tx[4].textContent = `Ventana ${k}: ${w.n_aceptados} aceptados · hash ${abrev(w.hash_lote, 10)}`;
    }

    // Eventos
    clear(colA);
    const pe = panel('Eventos en orden de llegada', 'c5-grow');
    const reloj = ev ? ev.ts_llegada : -1;
    pe.append(tw('Eventos del flujo', table([
      { h: '#', v: (r, i) => i + 1, cls: 'num' }, { h: 'id', k: 'id' },
      { h: 'Evento', v: r => mmss(r.ts_evento), cls: 'num' }, { h: 'Llegada', v: r => mmss(r.ts_llegada), cls: 'num' },
      { h: 'Valor (°C)', v: r => (r.valor === null ? 'nulo' : fx(r.valor, 1)), cls: 'num' }, { h: 'Fuente', k: 'fuente' },
      { h: 'Resultado', v: (r, i) => (i >= S.i ? 'pendiente' : lote && !fin ? 'en espera' : ETQ[verd[i]]) }
    ], objs, { label: 'Eventos del flujo y su resultado', rowCls: (r, i) => (i === S.i - 1 ? 'r-info' : i >= S.i ? 'r-dim' : null) }), 'grow'));
    const cur = pe.querySelector('tr.r-info');
    if (cur) cur.setAttribute('aria-current', 'true');
    colA.append(pe);
    if (cur) { const w = pe.querySelector('.c5-tw'); w.scrollTop = Math.max(0, cur.offsetTop - 60); }

    // Ventanas
    clear(colB);
    const ks_ = Object.keys(res.ventanas).map(Number).sort((a, b) => a - b);
    const finFlujo = fin && !lote;
    const pw = panel(lote ? 'Informe por ventana de evento (lote)' : 'Ventanas de 5 minutos', 'c5-grow');
    pw.append(tw('Ventanas y trazabilidad', table([
      { h: 'Ventana', v: k => k, cls: 'num' }, { h: 'Rango', v: k => `${mmss(k * A.ventana_s)}–${mmss((k + 1) * A.ventana_s)}` },
      { h: 'Estado', v: k => (lote ? 'lote' : finFlujo || (k + 1) * A.ventana_s + A.tolerancia_s <= reloj ? 'cerrada' : 'abierta') },
      { h: 'Acept.', v: k => res.ventanas[k].n_aceptados, cls: 'num' }, { h: 'Dup.', v: k => res.ventanas[k].n_duplicados, cls: 'num' },
      { h: 'Inválidos', v: k => res.ventanas[k].n_invalidos, cls: 'num' }, { h: 'Tardíos', v: k => res.ventanas[k].n_tardios, cls: 'num' },
      { h: 'Prom. °C', v: k => (res.ventanas[k].promedio === null ? '—' : fx(res.ventanas[k].promedio, 2)), cls: 'num' },
      { h: 'hash_lote', v: k => { const s = el('span', 'c5-hash', abrev(res.ventanas[k].hash_lote, 12)); s.dataset.hash = res.ventanas[k].hash_lote; s.title = res.ventanas[k].hash_lote; return s; } }
    ], ks_, { label: 'Resultado por ventana', empty: lote ? 'El lote se procesa al final: pulsa «Procesar todo».' : 'Sin ventanas todavía.' }), 'grow'));
    const tot = res.totales;
    const quar = [].concat.apply([], ks_.map(k => res.ventanas[k].invalidos));
    const chips = el('div', 'c5-chips');
    chips.append(chip('Aceptados', tot.aceptados, 'hot'), chip('Duplicados', tot.duplicados, tot.duplicados ? 'warn' : ''), chip('Inválidos', tot.invalidos, tot.invalidos ? 'warn' : ''), chip('Tardíos', tot.tardios, tot.tardios ? 'viol' : ''), chip('Cuarentena', quar.length ? quar.join(', ') : 'vacía', quar.length ? 'warn' : ''));
    const bloq = el('div', 'c5-aviso', lote
      ? (fin ? `Lote completo: ${tot.aceptados} aceptados (incluye ${tot.tardios} tardíos incorporados). hash del lote: ${abrev(E.hashLote(ks_.length ? lotePorLlegada(res, verd) : []), 16)}` : 'Lote: nada se procesa hasta el final; compara con el modo flujo.')
      : (tot.tardios ? `Flujo: ${tot.tardios} tardío(s) reportado(s) aparte, fuera de su ventana.` : 'Flujo: cada ventana cierra cuando llega un evento a su fin + 2 min.'));
    if (lote && fin) { bloq.dataset.hashLote = E.hashLote(lotePorLlegada(res, verd)); }
    pw.append(chips, bloq);
    colB.append(pw);

    setStatus(st, msg || (S.i === 0 ? 'Pulsa «Siguiente evento» para capturar el primer evento del flujo.' : lote && !fin ? `Lote: ${S.i} evento(s) acumulado(s) sin procesar.` : `Evento ${ev.id}: ${ETQ[verd[S.i - 1]]}. Aceptados ${tot.aceptados}, duplicados ${tot.duplicados}, inválidos ${tot.invalidos}, tardíos ${tot.tardios}.`));
  }
  /** ids aceptados del lote completo en orden de llegada (incluye los tardíos incorporados). */
  function lotePorLlegada(res, verd) {
    const acept = new Set();
    Object.keys(res.ventanas).forEach(k => res.ventanas[k].aceptados.forEach(id => acept.add(id)));
    // El primer evento de cada id aceptado en orden de llegada; los duplicados no se repiten.
    const out = [];
    objs.forEach((o, i) => { if ((verd[i] === 'aceptado' || verd[i] === 'tardio') && acept.has(o.id)) out.push(o.id); });
    return out;
  }
  render();
}

/* ═══════════════════════ 2 · Laboratorio de calidad y modelo (#mlQualityLab) ═══════════════════════ */

function buildMlLab(root) {
  mount(root, 'c5-ml');
  const EXPS = D.ml.experimentos;
  const ENTR = ['E0', 'E1', 'E1r', 'E2', 'E3', 'E3r', 'E4', 'E4r', 'E5', 'E6', 'E6r', 'E7'];
  const INFE = ['I1', 'I2', 'I3'];
  const SESION = ['E3', 'E6', 'E1', 'E1r', 'I2'];
  const S = { id: 'E3', t: 0.5 };
  const sk = XP.versiones.scikit_learn.split('.').slice(0, 2).join('.');

  const NOTAS = {
    E0: 'Línea base: datos sin alterar, 400 clientes de prueba.',
    E1: 'Sin efecto observable frente al ruido; lo notable es E1r.',
    E1r: 'El indicador de faltante actúa como atajo: mira el recall.',
    E2: 'Ruido de medición en entrenamiento y prueba: efecto pequeño.',
    E3: 'La accuracy casi no se mueve; el recall sí.',
    E3r: 'Revisar una muestra recupera parte del recall, no todo.',
    E4: 'Duplicados: efecto moderado.',
    E4r: 'Deduplicar por id deja el entrenamiento igual al de E0.',
    E5: 'Solo clientes sin pagos tardíos: la variable queda constante.',
    E6: 'Antigüedad en días en crm_b, solo en el entrenamiento.',
    E6r: 'Convertir por fuente deja el entrenamiento igual al de E0.',
    E7: 'Fuga: no es una mejora; esa variable no existe en producción.',
    I1: 'La imputación por mediana enmascara los faltantes.',
    I2: 'Mismo defecto que E6, pero en producción: E0 no cambia y los datos sí.',
    I3: 'Consumo ×1000 en la mitad de la prueba: cambian los positivos predichos.'
  };

  const bar = el('div', 'c5-bar');
  const sel = el('label', 'c5-f');
  sel.append(el('span', null, 'Experimento'));
  const select = el('select'); select.id = 'mlExp';
  const og1 = el('optgroup', null, null, { label: 'Entrenamiento: se reentrena el modelo' });
  ENTR.forEach(id => { const o = el('option', null, id + ' · ' + EXPS[id].titulo); o.value = id; og1.append(o); });
  const og2 = el('optgroup', null, null, { label: 'Inferencia: el modelo E0 no cambia' });
  INFE.forEach(id => { const o = el('option', null, id + ' · ' + EXPS[id].titulo); o.value = id; og2.append(o); });
  select.append(og1, og2); select.value = S.id;
  select.addEventListener('change', () => { S.id = select.value; render(); });
  sel.append(select);
  const ses = el('div', 'c5-f', null, { role: 'group', 'aria-label': 'Casos en sesión' });
  ses.append(el('span', null, 'En sesión:'));
  const sb = SESION.map(id => { const b = btn(id, () => { S.id = id; select.value = id; render(); }, null, 'mlSes' + id); b.dataset.id = id; ses.append(b); return b; });
  const um = el('label', 'c5-f');
  um.append(el('span', null, 'Umbral'));
  const rng = el('input'); rng.type = 'range'; rng.id = 'mlUmbral'; rng.min = '0.1'; rng.max = '0.9'; rng.step = '0.05'; rng.value = '0.5';
  rng.setAttribute('aria-label', 'Umbral de decisión: la predicción es positiva si la probabilidad es mayor o igual');
  const umv = el('output', 'c5-umv', '0,50', { for: 'mlUmbral', id: 'mlUmbralValor' });
  rng.addEventListener('input', () => { S.t = Math.round(Number(rng.value) * 100) / 100; render(); });
  um.append(rng, umv);
  const ub = btn('0,50', () => { S.t = 0.5; rng.value = '0.5'; render(); }, 'c5-mini', 'mlUmbralReset'); ub.setAttribute('aria-label', 'Volver al umbral 0,50');
  bar.append(sel, ses, um, ub);

  const aviso = el('div', 'c5-aviso warn', `Resultados precalculados con scikit-learn ${sk}: el navegador no entrena.`, { id: 'mlAviso' });
  const main = el('div', 'c5-mlmain');
  const colA = el('div', 'c5-col'), colB = el('div', 'c5-col'), colC = el('div', 'c5-col');
  main.append(colA, colB, colC);
  const st = status();
  root.append(bar, aviso, main, st, limits('Límites: 1 000 clientes ficticios (600/400), regresión logística. Una diferencia de accuracy menor que 2·EE, con EE = √(p(1−p)/n), no se interpreta como efecto.'));

  const mets = (id, t) => {
    const d = expDatos(id);
    const probs = d.x.probabilidades;
    const pred = t === 0.5 ? d.x.predicciones : E.predecirUmbral(probs, t);
    const m = E.evaluarExperimento(REALES, pred, { probabilidades: probs });
    return { d, pred, m, probs };
  };
  const mA = (v) => (v === null ? 'no definida' : f3(v));

  function render() {
    toggle(sb, b => b.dataset.id === S.id);
    umv.textContent = fx(S.t, 2);
    const cur = mets(S.id, S.t);
    const base = mets('E0', S.t);
    const cmp = E.comparacionApareada(REALES, base.pred, cur.pred);
    const m = cur.m, b0 = base.m;
    const def = EXPS[S.id];
    const x = cur.d.x;
    const inferencia = INFE.indexOf(S.id) >= 0;

    // A · qué cambia
    clear(colA);
    const pa = panel('Qué se modifica', 'c5-grow');
    const fase = el('div', 'c5-fase ' + (inferencia ? 'inf' : 'ent'));
    fase.append(el('b', null, inferencia ? '▲ INFERENCIA' : '■ ENTRENAMIENTO'), document.createTextNode(inferencia ? ' · E0 no se reentrena; cambia la prueba (producción).' : S.id === 'E7' ? ' · se reentrena con una variable extra.' : def.conjunto_modificado === 'ambos' ? ' · se reentrena; E2 altera también la prueba.' : ' · se reentrena con datos alterados; la prueba no cambia.'));
    pa.append(fase, el('div', 'c5-exptitle', `${S.id} · ${def.titulo}`));
    if (cur.d.ident) {
      pa.append(el('div', 'c5-aviso', `Idéntico a ${cur.d.ident.identico_a} (verificado: ${cur.d.ident.n_filas} filas, mismos id y valores). Se muestran las métricas de ${cur.d.ident.identico_a}.`, { id: 'mlIdentidad' }));
    }
    const ch = el('div', 'c5-chips');
    if (x.n_entrenamiento !== undefined) ch.append(chip('Filas de entrenamiento', x.n_entrenamiento), chip('Prevalencia', pc1(x.prevalencia_entrenamiento)));
    ch.append(chip('Conjunto modificado', def.conjunto_modificado || 'ninguno'));
    pa.append(ch);
    const lst = el('ul', 'c5-list');
    Object.keys(def.cambios || {}).forEach(k => { const v = def.cambios[k]; const n = Array.isArray(v) ? v.length : typeof v === 'object' ? Object.keys(v).length : 1; lst.append(el('li', null, `${k.replace(/_/g, ' ')}: ${n} ${typeof v === 'object' ? 'ids' : 'valor'}`)); });
    if ((def.columnas_extra || []).length) lst.append(el('li', null, 'columna extra: ' + def.columnas_extra.join(', ') + ' (no existe en producción)'));
    if (!lst.children.length) lst.append(el('li', null, 'Sin cambios: datos originales.'));
    pa.append(el('div', 'c5-sub', 'Cambios aplicados'), lst, el('div', 'c5-nota', NOTAS[S.id] || ''));
    colA.append(pa);

    // B · matriz
    clear(colB);
    const pb = panel('Matriz de confusión', 'c5-grow');
    const cm = el('div', 'c5-cm', null, { role: 'table', 'aria-label': 'Matriz de confusión' });
    const cell = (t, cls, sub, n) => { const c = el('div', 'c5-cmc ' + cls, null, { role: 'cell' }); c.append(el('small', null, t)); c.append(el('b', null, n)); c.append(el('span', null, sub)); return c; };
    const hd = t => el('div', 'c5-cmh', t, { role: 'columnheader' });
    cm.append(el('div', 'c5-cmh', '', { role: 'columnheader' }), hd('Predice abandona'), hd('Predice permanece'),
      el('div', 'c5-cmh', 'Real abandona', { role: 'rowheader' }), cell('VP', 'good', 'verdadero positivo', m.vp), cell('FN', 'bad', 'falso negativo ✕', m.fn),
      el('div', 'c5-cmh', 'Real permanece', { role: 'rowheader' }), cell('FP', 'bad', 'falso positivo ✕', m.fp), cell('VN', 'good', 'verdadero negativo', m.vn));
    pb.append(cm);
    const cb = el('div', 'c5-chips');
    cb.append(chip('Positivos predichos', m.positivos_predichos), chip('n', m.n));
    pb.append(cb, el('div', 'c5-hint', 'Positivo = abandona. ' + (S.t === 0.5 ? 'Umbral 0,50: predicciones de scikit-learn.' : `Umbral ${fx(S.t, 2)}: recalculado con probabilidades de 4 decimales.`)));
    colB.append(pb);

    // C · métricas
    clear(colC);
    const pc = panel('Métricas frente a E0', 'c5-grow');
    const dAcc = m.accuracy - b0.accuracy;
    const dentro = Math.abs(dAcc) < 2 * m.error_estandar_accuracy;
    const dlt = (a, b) => (a === null || b === null ? '—' : (a - b >= 0 ? '+' : '−') + fx(Math.abs(a - b), 3));
    const rows = [
      { n: 'Accuracy', v: f3(m.accuracy) + ' ± ' + f3(m.error_estandar_accuracy), e0: f3(b0.accuracy), d: dlt(m.accuracy, b0.accuracy), l: S.id === 'E0' ? 'referencia' : dentro ? '≈ dentro del ruido (|Δ| < 2·EE = ' + f3(2 * m.error_estandar_accuracy) + ')' : 'fuera del ruido (|Δ| ≥ 2·EE)', cls: dentro ? 'ruido' : 'efecto' },
      { n: 'Precision', v: mA(m.precision), e0: mA(b0.precision), d: dlt(m.precision, b0.precision), l: '' },
      { n: 'Recall', v: mA(m.recall), e0: mA(b0.recall), d: dlt(m.recall, b0.recall), l: '' },
      { n: 'F1', v: mA(m.f1), e0: mA(b0.f1), d: dlt(m.f1, b0.f1), l: '' },
      { n: 'AUC', v: f3(m.auc), e0: f3(b0.auc), d: dlt(m.auc, b0.auc), l: 'no depende del umbral' }
    ];
    pc.append(tw('Métricas del experimento y de E0', table([
      { h: 'Métrica', k: 'n' }, { h: S.id, k: 'v', cls: 'num key' }, { h: 'E0', k: 'e0', cls: 'num' }, { h: 'Δ', k: 'd', cls: 'num' }, { h: 'Lectura', k: 'l', cls: 'wrap', cellCls: r => r.cls ? 'lec-' + r.cls : '' }
    ], rows, { label: 'Métricas del experimento frente a E0' })));
    const cc = el('div', 'c5-chips');
    cc.append(chip('Cambian', cmp.cambios, 'hot'), chip('Empeoran', cmp.empeoran, cmp.empeoran ? 'warn' : ''), chip('Mejoran', cmp.mejoran, cmp.mejoran ? 'viol' : ''));
    pc.append(cc, el('div', 'c5-hint', 'Cambian: predicción distinta de E0. Empeoran: E0 acertaba. Mejoran: E0 fallaba.'));
    colC.append(pc);

    const idTxt = cur.d.ident ? `${S.id} (idéntico a E0)` : S.id;
    setStatus(st, `${idTxt}, umbral ${fx(S.t, 2)}: VP ${m.vp}, FP ${m.fp}, FN ${m.fn}, VN ${m.vn}. Accuracy ${f3(m.accuracy)}, recall ${mA(m.recall)}, F1 ${mA(m.f1)}, AUC ${f3(m.auc)}. Frente a E0: ${cmp.cambios} predicciones cambian (${cmp.empeoran} empeoran, ${cmp.mejoran} mejoran).${S.id === 'E0' ? '' : dentro ? ' La diferencia de accuracy está dentro del ruido.' : ' La diferencia de accuracy supera 2·EE.'}`);
  }
  render();
}

/* ═══════════════════════ 3 · Detector de anomalías (#anomalySim) ═══════════════════════ */

function buildAnomalySim(root) {
  mount(root, 'c5-ano');
  const A = D.anomalias;
  const ev = E.filasAObjetos(A.columnas, A.eventos);
  const lim = E.filasAObjetos(A.columnas, A.limpio);
  const IFR = XP.anomalias.isolation_forest;
  const ifRun = (c, s) => IFR.filter(r => r.contaminacion === c && r.random_state === s)[0] || null;
  const inest = E.idsInestables(IFR.filter(r => r.contaminacion === 0.08).map(r => r.ids_senalados));
  const S = { lote: 'contaminado', metodo: 'z', kz: '3', kiqr: '1.5', c: '0.08', seed: '0', dec: {}, ref: false };
  const CASOS = { caso_vacio: [], caso_uno: [5], caso_iguales: [3, 3, 3, 3] };
  const DEC = [['', 'sin decidir'], ['error', 'confirmar error'], ['legitima', 'anomalía legítima'], ['investigar', 'investigar']];
  const DECTXT = { error: 'confirmar error', legitima: 'anomalía legítima', investigar: 'investigar' };
  const CODIGOS = {
    PARAMETRO_INVALIDO: 'k debe ser un número mayor que 0: no se calcula nada.',
    LOTE_VACIO: 'No hay eventos que evaluar.',
    SIN_VARIABILIDAD: 'Todas las variables son constantes: nadie puede alertar.',
    OK: ''
  };

  const bar = el('div', 'c5-bar');
  const fL = field('Lote', 'anoLote', [['contaminado', 'Contaminado (260 eventos)'], ['limpio', 'Limpio (240 normales)'], ['caso_vacio', 'Caso límite: lote vacío'], ['caso_uno', 'Caso límite: un elemento'], ['caso_iguales', 'Caso límite: todos iguales']], S.lote, v => { S.lote = v; render(); });
  const fM = field('Método', 'anoMetodo', [['reglas', 'Reglas deterministas'], ['z', 'z-score (k)'], ['iqr', 'IQR (k)'], ['if', 'Isolation Forest (c, semilla)']], S.metodo, v => { S.metodo = v; render(); });
  const kw = el('label', 'c5-f'); kw.append(el('span', null, 'k'));
  const kin = el('input', 'c5-k'); kin.type = 'text'; kin.inputMode = 'decimal'; kin.id = 'anoK'; kin.value = S.kz; kin.setAttribute('aria-label', 'k: múltiplo de desviaciones (z) o de rangos intercuartílicos (IQR); debe ser mayor que 0');
  kin.addEventListener('input', () => { if (S.metodo === 'z') S.kz = kin.value; else S.kiqr = kin.value; render(); });
  kw.append(kin);
  const fC = field('c', 'anoC', [['0.02', '0,02'], ['0.05', '0,05'], ['0.08', '0,08']], S.c, v => { S.c = v; if (v !== '0.08') S.seed = '0'; render(); });
  const fS = field('Semilla', 'anoSemilla', [['0', '0'], ['1', '1'], ['2', '2']], S.seed, v => { S.seed = v; render(); });
  const bRef = btn('Mostrar referencia conocida', () => { S.ref = !S.ref; render(); }, null, 'anoRef');
  const bClr = btn('Limpiar decisiones', () => { S.dec = {}; render(); }, null, 'anoLimpiar');
  bar.append(fL.wrap, fM.wrap, kw, fC.wrap, fS.wrap, bRef, bClr);

  const main = el('div', 'c5-anomain');
  const colA = el('div', 'c5-col'), colB = el('div', 'c5-col');
  main.append(colA, colB);
  const st = status();
  root.append(bar, main, st, limits('Límites: datos ficticios; z e IQR usan el propio lote y suponen simetría; Isolation Forest es precalculado (el navegador no entrena) y c fija cuántas alertas salen. No hay método mejor.'));

  function alertas(datos) {
    // Devuelve {codigo, ids, motivo(id), avisos, nota}
    const m = S.metodo;
    const esReal = S.lote === 'contaminado' || S.lote === 'limpio';
    const eventos = esReal ? (S.lote === 'limpio' ? lim : ev) : null;
    if (m === 'reglas') {
      if (!esReal) return { codigo: S.lote === 'caso_vacio' ? 'LOTE_VACIO' : 'OK', ids: [], avisos: [], motivo: () => '', nota: 'Las reglas operan sobre eventos de facturación; este caso límite solo aplica a z e IQR.' };
      const r = E.aplicarReglas(eventos);
      const por = id => Object.keys(r.por_regla).filter(k => r.por_regla[k].indexOf(id) >= 0).map(k => k.replace(/_/g, ' ')).join(' + ');
      return { codigo: r.codigo, ids: r.ids, avisos: [], motivo: por };
    }
    if (m === 'if') {
      if (S.lote !== 'contaminado') return { codigo: 'OK', ids: [], avisos: [], motivo: () => '', nota: 'Isolation Forest solo está precalculado sobre el lote contaminado de 260 eventos.' };
      const r = ifRun(Number(S.c), Number(S.seed));
      if (!r) return { codigo: 'OK', ids: [], avisos: [], motivo: () => '', nota: 'No hay corrida precalculada para esa combinación.' };
      const pos = {}; ev.forEach((e, i) => { pos[e.id] = i; });
      return { codigo: 'OK', ids: ev.filter(e => r.ids_senalados.indexOf(e.id) >= 0).map(e => e.id), avisos: [], motivo: id => `puntuación ${fx(r.puntuaciones[pos[id]], 3)}`, run: r, nota: '' };
    }
    const k = m === 'z' ? S.kz : S.kiqr;
    const kn = String(k).trim() === '' ? NaN : Number(String(k).replace(',', '.'));
    const ids = eventos ? eventos.map(e => e.id) : undefined;
    const lote = esReal ? { valor: eventos.map(e => e.valor), consumo_gb: eventos.map(e => e.consumo_gb) } : CASOS[S.lote];
    const r = m === 'z' ? E.detectarZ(lote, kn, ids) : E.detectarIQR(lote, kn, ids);
    const pos = {}; if (eventos) eventos.forEach((e, i) => { pos[e.id] = i; });
    const motivo = id => {
      if (!eventos) return '';
      const e = eventos[pos[id]];
      const partes = [];
      ['valor', 'consumo_gb'].forEach(v => {
        if (m === 'z') { const s = Math.sqrt(r.varianza[v]); if (s > 0 && Math.abs(e[v] - r.media[v]) > kn * s) partes.push(`${v}: z = ${fx((e[v] - r.media[v]) / s, 1)}`); }
        else { const lo = r.q1[v] - kn * r.iqr[v], hi = r.q3[v] + kn * r.iqr[v]; if (e[v] < lo || e[v] > hi) partes.push(`${v} fuera de [${fx(lo, 1)}; ${fx(hi, 1)}]`); }
      });
      return partes.join(' · ');
    };
    return { codigo: r.codigo, ids: r.ids, avisos: r.avisos, motivo };
  }

  function render() {
    const esReal = S.lote === 'contaminado' || S.lote === 'limpio';
    kin.value = S.metodo === 'z' ? S.kz : S.kiqr;
    const kHab = S.metodo === 'z' || S.metodo === 'iqr';
    kw.hidden = !kHab; fC.wrap.hidden = S.metodo !== 'if'; fS.wrap.hidden = S.metodo !== 'if';
    Array.from(fS.select.options).forEach(o => { o.disabled = S.c !== '0.08' && o.value !== '0'; });
    fS.select.value = S.seed; fC.select.value = S.c;
    kin.setAttribute('aria-invalid', String(kHab && !(Number(String(kin.value).replace(',', '.')) > 0)));
    bRef.setAttribute('aria-pressed', String(S.ref));
    const a = alertas();
    const eventos = S.lote === 'limpio' ? lim : ev;
    const porId = {}; eventos.forEach(e => { porId[e.id] = e; });
    const filas = a.ids.map(id => porId[id]).filter(Boolean);
    const m = esReal && a.codigo === 'OK' ? E.metricasDeteccion(a.ids, eventos) : null;

    // A · tabla de alertas
    clear(colA);
    const pa = panel(esReal ? `Alertas (${a.ids.length} de ${eventos.length} eventos) · decide por fila; nada se corrige solo` : 'Caso límite', 'c5-grow');
    const info = el('div', 'c5-chips');
    info.append(chip('Código del motor', a.codigo, a.codigo === 'OK' ? 'hot' : 'warn'));
    (a.avisos || []).forEach(v => info.append(chip('Aviso', v, 'warn')));
    pa.append(info);
    if (a.codigo !== 'OK') pa.append(el('div', 'c5-aviso warn', CODIGOS[a.codigo] || a.codigo, { id: 'anoCodigoMsg' }));
    if (a.nota) pa.append(el('div', 'c5-aviso', a.nota));
    if (!esReal && a.codigo === 'OK' && !a.nota) pa.append(el('div', 'c5-aviso', 'Caso límite sin alertas: el motor devuelve código ' + a.codigo + (a.avisos.length ? ' con avisos.' : '.')));
    if (esReal) {
      const IFmode = S.metodo === 'if' && S.c === '0.08';
      const cols = [
        { h: 'id', k: 'id' }, { h: 'valor (miles COP)', v: r => fx(r.valor, 2), cls: 'num' }, { h: 'consumo (GB)', v: r => fx(r.consumo_gb, 2), cls: 'num' },
        { h: S.metodo === 'if' && a.run ? `Puntuación (umbral ${fx(a.run.offset, 3)})` : 'Motivo de la alerta', v: r => a.motivo(r.id) }
      ];
      if (IFmode) cols.push({ h: 'Estabilidad', v: r => (inest.indexOf(r.id) >= 0 ? '⚠ inestable' : 'estable'), cellCls: (r, v) => (v === '⚠ inestable' ? 'inest' : '') });
      if (S.ref) cols.push({ h: 'Referencia conocida', v: r => (r.referencia === 'normal' ? 'normal' : (r.referencia === 'error' ? 'error · ' : 'legítima · ') + r.tipo.replace(/_/g, ' ')) });
      cols.push({
        h: 'Decisión humana', v: r => {
          const s = el('select', 'c5-dec', null, { 'aria-label': 'Decisión para ' + r.id });
          DEC.forEach(([v, t]) => { const o = el('option', null, t); o.value = v; s.append(o); });
          s.value = S.dec[r.id] || '';
          s.addEventListener('change', () => { if (s.value) S.dec[r.id] = s.value; else delete S.dec[r.id]; render(); document.querySelector('#anomalySim select[aria-label="Decisión para ' + r.id + '"]').focus(); });
          return s;
        }
      });
      pa.append(tw('Tabla de alertas', table(cols, filas, { label: 'Alertas del método y decisión humana por fila', empty: a.codigo === 'OK' ? 'Sin alertas con estos parámetros.' : 'Sin alertas.' }), 'grow'));
    }
    colA.append(pa);

    // B · vistas de métricas y decisiones
    clear(colB);
    const pm = panel('Tres vistas de las métricas (referencia conocida)', 'c5-views');
    if (m) {
      const v1 = el('div', 'c5-view'); v1.append(el('b', null, '1 · Errores capturados'), el('span', null, m.n_errores ? `${m.alertas_sobre_errores} de ${m.n_errores} (recall ${f3(m.recall_errores.valor)})` : 'el lote no tiene errores'));
      const v2 = el('div', 'c5-view'); v2.append(el('b', null, '2 · Alertas sobre legítimas'), el('span', null, `${m.alertas_sobre_legitimas} de ${m.n_legitimas} legítimas señaladas; falsos positivos sobre normales: ${m.falsos_positivos_normales}`));
      const v3 = el('div', 'c5-view'); v3.append(el('b', null, '3 · Error ∪ legítima'), el('span', null, m.n_errores + m.n_legitimas ? `precisión ${m.precision_union === null ? 'no definida' : f3(m.precision_union)} · recall ${m.recall_union === null ? 'no definido' : f3(m.recall_union)} · F1 ${m.f1_union === null ? 'no definido' : f3(m.f1_union)}` : 'sin anomalías ni errores: no hay positivos'));
      v1.id = 'anoVista1'; v2.id = 'anoVista2'; v3.id = 'anoVista3';
      pm.append(v1, v2, v3);
      pm.append(el('div', 'c5-hint', `Una alerta no es un error confirmado: las legítimas señaladas requieren revisión humana, no corrección. Corregirlas en automático destruiría ${m.alertas_sobre_legitimas} caso(s) válidos.`));
    } else pm.append(el('div', 'c5-hint', esReal ? 'Sin métricas: el motor no calculó alertas (ver el código).' : 'Las métricas se calculan sobre el lote real de 260 o 240 eventos.'));
    if (S.metodo === 'if' && esReal) pm.append(el('div', 'c5-aviso warn', `Ids inestables entre las semillas 0, 1 y 2 con c = 0,08: ${inest.join(', ')}. No se interpretan como hallazgo.`, { id: 'anoInestables' }));
    const cnt = { error: 0, legitima: 0, investigar: 0 };
    a.ids.forEach(id => { if (S.dec[id]) cnt[S.dec[id]]++; });
    const pd = el('div', 'c5-chips', null, { id: 'anoDecisiones' });
    pd.append(chip('Confirmar error', cnt.error, 'warn'), chip('Anomalía legítima', cnt.legitima, 'hot'), chip('Investigar', cnt.investigar, 'viol'), chip('Sin decidir', a.ids.length - cnt.error - cnt.legitima - cnt.investigar));
    pm.append(pd, el('div', 'c5-hint', 'Las decisiones solo se registran: el lote no se modifica.'));
    colB.append(pm);

    const dec = Object.keys(S.dec).filter(id => a.ids.indexOf(id) >= 0).length;
    setStatus(st, a.codigo !== 'OK' ? `Código ${a.codigo}: ${CODIGOS[a.codigo] || ''}` : esReal ? `${a.ids.length} alertas con ${S.metodo === 'z' ? 'z, k = ' + S.kz : S.metodo === 'iqr' ? 'IQR, k = ' + S.kiqr : S.metodo === 'if' ? 'Isolation Forest, c = ' + S.c + ', semilla ' + S.seed : 'reglas'} sobre el lote ${S.lote}. Decididas por una persona: ${dec}. ${m && m.n_errores ? `Errores capturados ${m.alertas_sobre_errores} de ${m.n_errores}; legítimas señaladas ${m.alertas_sobre_legitimas}; falsos positivos ${m.falsos_positivos_normales}.` : ''}` : `Caso límite: código ${a.codigo}.`, a.codigo === 'OK' ? '' : 'warn');
  }
  render();
}

/* ═══════════════════════ 4 · Cadena de hashes (#chainSim) ═══════════════════════ */

function buildChainSim(root) {
  mount(root, 'c5-chain');
  const C = D.cadena;
  const clone = o => JSON.parse(JSON.stringify(o));
  const S = { reg: clone(C.registros), sel: 4, escenario: 'original', msg: '' };
  const NOMBRES = ['1 Original', '2 A: evento', '3 B: + contenido', '4 C: + bloque', '5 D: reencadena', '6 Actor', '7 Sin el 3', '8 Sin cola'];

  const bar = el('div', 'c5-bar', null, { role: 'group', 'aria-label': 'Escalera del atacante: ocho escenarios' });
  bar.append(el('span', 'c5-hint', 'Escalera del atacante (8 escenarios):'));
  const eb = C.escenarios.map((e, i) => { const b = btn(NOMBRES[i], () => { S.reg = clone(e.registros); S.escenario = e.id; S.msg = 'Escenario ' + (i + 1) + ': ' + e.titulo + '.'; render(); }, null, 'chainEsc' + (i + 1)); b.dataset.id = e.id; b.title = e.titulo; bar.append(b); return b; });

  const main = el('div', 'c5-chainmain');
  const colA = el('div', 'c5-col'), colB = el('div', 'c5-col');
  main.append(colA, colB);
  const st = status();
  const fijo = el('div', 'c5-aviso warn', 'Un hash prueba integridad frente a un valor previo, no veracidad. Una cadena local no es una blockchain: sin red, consenso ni firma. Quien controla todo el registro puede reencadenar.', { id: 'chainLimite' });
  root.append(bar, main, st, fijo);

  const verif = () => E.verificarCadena(S.reg, C.anclaje);

  function render() {
    toggle(eb, b => b.dataset.id === S.escenario);
    const v = verif();
    const ref = C.anclaje;
    const anc = S.reg.filter(r => r.indice === ref.indice)[0];
    const primero = v.primer_invalido;
    // A · tabla de registros + verificación
    clear(colA);
    const pa = panel('Registros encadenados (hashes abreviados; el completo está en el título)', 'c5-grow');
    pa.append(tw('Registros de la cadena', table([
      { h: '', v: (r, i) => { const b = btn('Editar', () => { S.sel = r.indice; S.msg = ''; render(); }, 'c5-mini', 'chainSel' + r.indice); b.setAttribute('aria-label', 'Editar el registro ' + r.indice); b.setAttribute('aria-pressed', String(S.sel === r.indice)); return b; } },
      { h: '#', k: 'indice', cls: 'num' }, { h: 'fecha', k: 'fecha' }, { h: 'actor', k: 'actor' },
      { h: 'hash_contenido', v: r => hs(r.hash_contenido) }, { h: 'hash_anterior', v: r => hs(r.hash_anterior) }, { h: 'hash_bloque', v: r => hs(r.hash_bloque) },
      { h: 'Estado', v: r => { const e = estado(r, primero); const s = el('span', 'c5-est ' + e.cls, e.txt); s.dataset.estado = e.id; return s; } }
    ], S.reg, { label: 'Registros de la cadena y su estado', rowCls: r => (r.indice === S.sel ? 'r-info' : null) }), 'grow'));
    colA.append(pa);

    // veredicto
    const pv = panel('Verificación', 'c5-verif');
    const l1 = el('div', 'c5-vline'); l1.id = 'chainInterna';
    l1.append(el('b', null, 'Internamente: '), document.createTextNode(v.valida_interna ? 'válida: todos los enlaces y hashes coinciden.' : `inválida. Primer registro inválido: ${primero.indice} (${MOTIVOS[primero.motivo]}). Los siguientes no son confiables.`));
    const l2 = el('div', 'c5-vline'); l2.id = 'chainAnclaje';
    l2.append(el('b', null, `Anclaje (índice ${ref.indice}, hash ${abrev(ref.hash_bloque, 10)}): `), document.createTextNode(v.anclaje_coincide ? 'coincide.' : anc ? 'NO coincide: el hash_bloque del registro ' + ref.indice + ' es otro.' : `NO coincide: no existe el registro ${ref.indice} (¿cola truncada?).`));
    const l3 = el('div', 'c5-vline c5-veredicto'); l3.id = 'chainVeredicto';
    const VER = { integra: 'ÍNTEGRA respecto del anclaje', alterada: 'ALTERADA: la verificación interna la detecta', alteracion_solo_frente_al_anclaje: 'ALTERACIÓN DETECTADA SOLO FRENTE AL ANCLAJE: la cadena es válida internamente' };
    l3.append(el('b', null, 'Veredicto: '), document.createTextNode(VER[v.veredicto]));
    l3.dataset.veredicto = v.veredicto;
    pv.append(l1, l2, l3);
    colA.append(pv);

    // B · edición, pasos y calculadora
    clear(colB);
    const r = S.reg.filter(x => x.indice === S.sel)[0] || S.reg[0];
    const pe = panel(r ? `Editar el registro ${r.indice}` : 'Sin registros', 'c5-edit');
    if (r) {
      const la = el('label', 'c5-f'); la.append(el('span', null, 'actor'));
      const ia = el('input'); ia.type = 'text'; ia.id = 'chainActor'; ia.value = r.actor; la.append(ia);
      const le = el('label', 'c5-f col'); le.append(el('span', null, 'evento (JSON: enteros, texto, booleanos)'));
      const ie = el('textarea'); ie.id = 'chainEvento'; ie.rows = 3; ie.value = JSON.stringify(r.evento); le.append(ie);
      const acc = el('div', 'c5-bar');
      acc.append(btn('Aplicar edición', () => aplicar(r, ia.value, ie.value), 'primary', 'chainAplicar'));
      const pasos = el('div', 'c5-bar');
      pasos.append(
        btn('1 · hash_contenido', () => paso(() => { r.hash_contenido = E.hashContenido(r.evento); }, 'Paso 1: hash_contenido del registro ' + r.indice + ' recalculado.'), null, 'chainPaso1'),
        btn('2 · hash_bloque', () => paso(() => { r.hash_bloque = E.hashBloque(r); }, 'Paso 2: hash_bloque del registro ' + r.indice + ' recalculado.'), null, 'chainPaso2'),
        btn('3 · reencadenar', () => paso(() => { S.reg = E.reencadenar(S.reg, r.indice + 1); }, 'Paso 3: reencadenados los registros posteriores al ' + r.indice + '.'), null, 'chainPaso3'));
      const otros = el('div', 'c5-bar');
      otros.append(
        btn('Eliminar este registro', () => { S.reg = S.reg.filter(x => x.indice !== r.indice); S.msg = 'Registro ' + r.indice + ' eliminado.'; render(); }, null, 'chainElim'),
        btn('Truncar cola (7 y 8)', () => { S.reg = S.reg.filter(x => x.indice < 7); S.msg = 'Cola truncada: se quitaron los registros 7 y 8.'; render(); }, null, 'chainTrunc'),
        btn('Restaurar original', () => { S.reg = clone(C.registros); S.escenario = 'original'; S.msg = 'Cadena original restaurada.'; render(); }, null, 'chainReset'));
      acc.append(...Array.from(pasos.children));
      pe.append(la, le, acc, otros);
    }
    colB.append(pe);
    const pc = panel('Calculadora SHA-256 · texto tal cual (NFC ≠ NFD)', 'c5-calc');
    const ci = el('input'); ci.type = 'text'; ci.id = 'chainTexto'; ci.value = 'Gobernanza de datos'; ci.setAttribute('aria-label', 'Texto a resumir con SHA-256');
    const co = el('div', 'c5-hashout', '', { id: 'chainHash', 'aria-live': 'polite', role: 'status' });
    const act = () => { try { co.textContent = E.sha256(ci.value); } catch (e) { co.textContent = 'Error: ' + e.message; } };
    ci.addEventListener('input', act); act();
    ci.title = 'El texto se resume tal cual: dos textos que se ven iguales (NFC y NFD) dan hashes distintos.';
    pc.append(ci, co);
    colB.append(pc);

    const nv = { integra: 'La cadena es íntegra.', alterada: `Cadena inválida desde el registro ${primero ? primero.indice : ''}.`, alteracion_solo_frente_al_anclaje: 'La cadena es válida internamente, pero el anclaje no coincide: solo el anclaje la delata.' };
    setStatus(st, (S.msg ? S.msg + ' ' : '') + nv[v.veredicto], v.veredicto === 'integra' ? '' : 'warn');
  }
  function hs(h) { const s = el('span', 'c5-hash', abrev(h, 7)); s.title = h; s.dataset.hash = h; return s; }
  function estado(r, primero) {
    if (!primero || r.indice < primero.indice) return { id: 'valido', cls: 'ok', txt: '✓ válido' };
    if (r.indice === primero.indice) return { id: primero.motivo, cls: 'bad', txt: '✕ ' + primero.motivo };
    return { id: 'no_confiable', cls: 'warn', txt: '⚠ no confiable' };
  }
  function aplicar(r, actor, evtxt) {
    try {
      const evn = JSON.parse(evtxt);
      E.canon(evn); // valida las reglas de serialización canónica
      r.actor = actor; r.evento = evn; S.escenario = ''; S.msg = 'Edición aplicada al registro ' + r.indice + ' sin recalcular hashes.';
    } catch (e) { S.msg = 'No se aplicó: ' + (e.code ? e.code + ' · ' : '') + e.message + '.'; }
    render();
    const f = $('chainAplicar'); if (f) f.focus();
  }
  function paso(fn, msg) {
    const foco = document.activeElement && document.activeElement.id;
    try { fn(); S.escenario = ''; S.msg = msg; } catch (e) { S.msg = 'No se pudo recalcular: ' + (e.code ? e.code + ' · ' : '') + e.message + '.'; }
    render();
    if (foco && $(foco)) $(foco).focus();
  }
  render();
}

/* ═══════════════════════ 5 · Monitor de distribuciones y del modelo (#monitorSim) ═══════════════════════ */

function buildMonitorSim(root) {
  mount(root, 'c5-mon');
  const V = D.monitoreo;
  const U = E.UMBRALES_MONITOREO;
  const IDS = Object.keys(V.ventanas);
  const SESION = ['W2', 'W4'];
  const VARS = V.referencia.variables;
  const S = { w: 'W2' };
  const ev = {}; IDS.forEach(w => { ev[w] = evaluarVentana(w); });
  const m0 = E.metricasMatriz(BASE_E0);

  const bar = el('div', 'c5-bar', null, { role: 'group', 'aria-label': 'Ventana de producción' });
  bar.append(el('span', 'c5-hint', 'Ventana:'));
  const wb = IDS.map(w => { const b = btn(w + (SESION.indexOf(w) >= 0 ? ' · en sesión' : ''), () => { S.w = w; render(); }, null, 'mon' + w); b.dataset.w = w; bar.append(b); return b; });
  const tit = el('span', 'c5-hint', '', { id: 'monTitulo' });
  bar.append(tit);

  const main = el('div', 'c5-monmain');
  const colA = el('div', 'c5-col'), colB = el('div', 'c5-col'), colC = el('div', 'c5-col');
  main.append(colA, colB, colC);
  const st = status();
  root.append(bar, main, st, limits('Límites: ventanas construidas para ilustrar. Umbrales: criterio operativo (convención), no norma: PSI > 0,25, nulos > 5 %, caída de F1 > 0,10. Sin etiquetas no se mide el rendimiento.'));

  function histograma(variable, r) {
    const ref = r.referencia[variable], obs = r.observada[variable];
    const bordes = E.bordesDeciles(ref);
    const bin = vals => { const x = vals.filter(v => v !== null && v !== undefined); const c = new Array(bordes.length + 1).fill(0); x.forEach(v => { let j = 0; while (j < bordes.length && v > bordes[j]) j++; c[j]++; }); return x.length ? c.map(t => t / x.length) : c.map(() => 0); };
    const pr = bin(ref), po = bin(obs);
    const W = 330, H = 108, X0 = 6, Y0 = 8, BH = 78, n = pr.length;
    const max = Math.max.apply(null, pr.concat(po), 0.0001);
    const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'c5-svg', role: 'img', 'aria-label': `Histograma de ${variable}: ${n} intervalos con proporciones de la referencia (trazo con rayado) y de la ventana ${S.w} (relleno).` });
    const defs = sv('defs'); const pat = sv('pattern', { id: 'monRay' + variable, width: '5', height: '5', patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' });
    pat.append(sv('rect', { width: '5', height: '5', fill: '#05080b' }), sv('line', { x1: '0', y1: '0', x2: '0', y2: '5', stroke: '#a8b2bf', 'stroke-width': '2' })); defs.append(pat); svg.append(defs);
    svg.append(sv('line', { x1: X0, y1: Y0 + BH, x2: W - X0, y2: Y0 + BH, class: 'frame' }));
    const bw = (W - 2 * X0) / n;
    for (let j = 0; j < n; j++) {
      const x = X0 + j * bw;
      const hr = (pr[j] / max) * BH, ho = (po[j] / max) * BH;
      svg.append(sv('rect', { x: x + 2, y: Y0 + BH - hr, width: bw / 2 - 2, height: hr, fill: `url(#monRay${variable})`, stroke: '#a8b2bf', 'stroke-width': '1' }));
      svg.append(sv('rect', { x: x + bw / 2, y: Y0 + BH - ho, width: bw / 2 - 2, height: ho, fill: '#66d9ef', stroke: '#66d9ef' }));
      svg.append(sv('text', { x: x + bw / 2, y: Y0 + BH + 12, 'text-anchor': 'middle', class: 'tick' }, j < bordes.length ? '≤' + fx(bordes[j], bordes[j] % 1 === 0 ? 0 : 0) : '>' + fx(bordes[bordes.length - 1], 0)));
    }
    const t1 = sv('text', { x: W - X0, y: 8, 'text-anchor': 'end', class: 'tick' }, `máx. ${fx(max * 100, 0)} %`); svg.append(t1);
    return { svg, n };
  }

  function render() {
    toggle(wb, b => b.dataset.w === S.w);
    const r = ev[S.w], x = r.res, win = r.win;
    tit.textContent = win.titulo;
    // A · histogramas
    clear(colA);
    const lg = el('div', 'c5-legend');
    lg.append(el('span', 'c5-lg ref', 'Referencia (rayado)'), el('span', 'c5-lg win', 'Ventana ' + S.w + ' (relleno)'));
    colA.append(lg);
    VARS.forEach(v => { const p = panel(`${v} · ${histograma(v, r).n} intervalos (deciles de la referencia)`); p.append(histograma(v, r).svg); colA.append(p); });

    // B · indicadores por variable
    clear(colB);
    const pi = panel('Indicadores de datos', 'c5-grow');
    const rows = VARS.map(v => ({ v, psi: x.psi[v], ks: x.ks[v], nul: x.tasa_nulos[v] }));
    pi.append(tw('PSI, KS y nulos por variable', table([
      { h: 'Variable', k: 'v', cls: 'wrap' },
      { h: 'PSI', v: q => f3(q.psi), cls: 'num', cellCls: q => (q.psi > U.psi_significativo ? 'lec-efecto' : q.psi > U.psi_moderado ? 'lec-mod' : '') },
      { h: 'KS', v: q => f3(q.ks), cls: 'num' },
      { h: 'Nulos', v: q => pc1(q.nul), cls: 'num', cellCls: q => (q.nul > U.tasa_nulos ? 'lec-efecto' : '') },
      { h: 'Aviso', v: q => (q.psi > U.psi_significativo ? '▲ PSI > 0,25' : q.psi > U.psi_moderado ? '△ PSI 0,10–0,25' : q.nul > U.tasa_nulos ? '▲ nulos > 5 %' : '· estable'), cls: 'wrap' }
    ], rows, { label: 'PSI, KS y nulos por variable' })));
    pi.append(el('div', 'c5-hint', 'Umbrales: criterio operativo (convención), no norma. PSI < 0,10 estable; 0,10–0,25 moderado; > 0,25 significativo. Nulos > 5 %.'));
    const ps = panel('Indicadores sin etiquetas', 'c5-sinet');
    ps.append(chip('Tasa de positivos predichos', pc1(x.sin_etiquetas.tasa_positivos_predichos), 'hot'), chip('PSI de la probabilidad', f3(x.sin_etiquetas.psi_probabilidad), 'hot'));
    const w1 = ev.W1.res.sin_etiquetas;
    const igual = S.w !== 'W1' && Math.abs(w1.tasa_positivos_predichos - x.sin_etiquetas.tasa_positivos_predichos) < 1e-9 && Math.abs(w1.psi_probabilidad - x.sin_etiquetas.psi_probabilidad) < 1e-9;
    ps.append(el('div', 'c5-hint', igual ? `Idénticos a los de W1: estos indicadores no detectan el cambio de ${S.w}, porque la distribución de X es la misma.` : 'Se calculan sin conocer la verdad: sirven para vigilar, no para medir el rendimiento.'));
    colB.append(pi, ps);

    // C · rendimiento y lectura
    clear(colC);
    const pr = panel('Rendimiento del modelo E0 en la ventana', 'c5-grow');
    if (x.metricas) {
      const mm = x.metricas;
      const dl = (a, b) => (a === null || b === null ? '—' : (a - b >= 0 ? '+' : '−') + fx(Math.abs(a - b), 3));
      pr.append(tw('Métricas de la ventana frente a E0', table([{ h: 'Métrica', k: 'n' }, { h: S.w, k: 'v', cls: 'num key' }, { h: 'E0 prueba', k: 'e', cls: 'num' }, { h: 'Δ', k: 'd', cls: 'num' }], [
        { n: 'Accuracy', v: f3(mm.accuracy), e: f3(m0.accuracy), d: dl(mm.accuracy, m0.accuracy) },
        { n: 'Precision', v: mm.precision === null ? 'no definida' : f3(mm.precision), e: f3(m0.precision), d: dl(mm.precision, m0.precision) },
        { n: 'Recall', v: mm.recall === null ? 'no definido' : f3(mm.recall), e: f3(m0.recall), d: dl(mm.recall, m0.recall) },
        { n: 'F1', v: mm.f1 === null ? 'no definido' : f3(mm.f1), e: f3(m0.f1), d: dl(mm.f1, m0.f1) },
        { n: 'AUC', v: f3(mm.auc), e: f3(E.auc(REALES, MODELO_E0.probabilidades)), d: dl(mm.auc, E.auc(REALES, MODELO_E0.probabilidades)) }
      ], { label: 'Métricas de la ventana frente a E0' })));
      pr.append(chip('Caída de F1 (E0 − ventana)', x.caida_f1 === null ? '—' : (x.caida_f1 >= 0 ? '' : '−') + f3(Math.abs(x.caida_f1)), x.degradacion ? 'warn' : 'hot'));
    } else pr.append(el('div', 'c5-aviso warn', 'No calculables sin etiquetas: la ventana no trae el abandono real, así que no hay matriz, F1 ni degradación medible.', { id: 'monSinEtiquetas' }));
    const lec = el('div', 'c5-lectura');
    lec.append(el('div', null, `Alerta de datos: ${x.alerta_datos ? 'SÍ' : 'NO'} (algún PSI > 0,25 o alguna tasa de nulos > 5 %)`));
    lec.append(el('div', null, `Degradación observada (caída de F1 > 0,10): ${x.degradacion === null ? 'no evaluable' : x.degradacion ? 'SÍ' : 'NO'}`));
    const l = el('div', 'c5-lec', 'Lectura: ' + LECTURAS[x.lectura], { id: 'monLectura' }); l.dataset.lectura = x.lectura;
    lec.append(l);
    pr.append(lec);
    colC.append(pr);
    setStatus(st, `${S.w} · ${win.titulo}. Alerta de datos: ${x.alerta_datos ? 'sí' : 'no'}. Degradación: ${x.degradacion === null ? 'no evaluable sin etiquetas' : x.degradacion ? 'sí' : 'no'}. ${LECTURAS[x.lectura]}`);
  }
  render();
}

/* ═══════════════════════ 6 · Comité de gobernanza (#caseSim) ═══════════════════════ */

function buildCaseSim(root) {
  mount(root, 'c5-case');
  const ROLES = [['owner', 'Owner (Data Owner)'], ['steward', 'Steward (Data Steward)'], ['custodian', 'Custodian · profundización'], ['ds', 'Data Scientist · caso didáctico'], ['auditoria', 'Auditoría']];
  const DECS = [['corregir_origen', 'Corregir en el origen y revalidar'], ['cuarentena', 'Poner en cuarentena y revisar'], ['investigar', 'Investigar antes de decidir'], ['monitoreo', 'Aceptar con monitoreo reforzado'], ['excluir', 'Excluir del uso el dato o la variable'], ['reentrenar', 'Reentrenar con datos verificados'], ['evidencia', 'Pedir más evidencia y documentar']];
  const nombre = (L, k) => L.filter(x => x[0] === k)[0][1];
  const ev = E.filasAObjetos(D.anomalias.columnas, D.anomalias.eventos);

  // Evidencia de las cuatro incidencias: todo sale del motor sobre los datos.
  const w3 = evaluarVentana('W3').res;
  const iqr = E.detectarIQR({ valor: ev.map(e => e.valor), consumo_gb: ev.map(e => e.consumo_gb) }, 3, ev.map(e => e.id));
  const reglas = E.aplicarReglas(ev);
  const alerta = ev.filter(e => iqr.ids.indexOf(e.id) >= 0 && e.referencia === 'anomalia_legitima')[0];
  const esc4 = D.cadena.escenarios.filter(e => e.id === 'c_recalcula_bloque')[0];
  const v4 = E.verificarCadena(esc4.registros, D.cadena.anclaje);
  const e7 = E.evaluarExperimento(REALES, XP.ml.experimentos.E7.predicciones, { probabilidades: XP.ml.experimentos.E7.probabilidades });
  const e0 = E.evaluarExperimento(REALES, MODELO_E0.predicciones, { probabilidades: MODELO_E0.probabilidades });
  const INC = [
    {
      id: 'w3', titulo: 'W3 · calidad en producción', resumen: 'La ventana W3 llega con faltantes y un consumo en otra unidad.',
      evidencia: `Tasa de nulos de tickets_6m ${pc1(w3.tasa_nulos.tickets_6m)}; PSI de consumo_mensual ${f3(w3.psi.consumo_mensual)}; alerta de datos ${w3.alerta_datos ? 'sí' : 'no'}; caída de F1 ${w3.caida_f1 === null ? '—' : (w3.caida_f1 < 0 ? '−' : '') + f3(Math.abs(w3.caida_f1))} (degradación ${w3.degradacion ? 'sí' : 'no'}). Lectura del monitor: ${LECTURAS[w3.lectura]}`,
      ref: () => 'El rendimiento no cayó, pero la entrada del modelo cambió de calidad: la señal está en los datos.'
    },
    {
      id: 'alerta', titulo: `Alerta de anomalía · ${alerta.id}`, resumen: 'Una alerta estadística sobre una factura de valor inusual.',
      evidencia: `${alerta.id}: valor ${fx(alerta.valor, 2)} miles de COP y consumo ${fx(alerta.consumo_gb, 2)} GB, señalada por IQR (k = 3) sobre el lote contaminado. Las reglas deterministas ${reglas.ids.indexOf(alerta.id) >= 0 ? 'también la señalan' : 'no la señalan'}. Una alerta no es un error confirmado.`,
      ref: () => `Tipo en el dataset sintético (solo para reflexionar, no califica): ${alerta.tipo.replace(/_/g, ' ')}.`
    },
    {
      id: 'cadena', titulo: 'Cadena con enlace roto', resumen: 'La verificación de la cadena de evidencias falla.',
      evidencia: `Escenario del atacante C: primer registro inválido ${v4.primer_invalido.indice} (${v4.primer_invalido.motivo}); válida internamente: ${v4.valida_interna ? 'sí' : 'no'}. Los registros desde el ${v4.primer_invalido.indice} no son confiables.`,
      ref: () => 'Un hash prueba integridad frente a un valor previo, no veracidad: la verificación señala dónde mirar, no quién cambió el dato.'
    },
    {
      id: 'fuga', titulo: 'E7 · un resultado demasiado bueno', resumen: 'Un modelo con mejor accuracy que la línea base.',
      evidencia: `Accuracy de E7 ${f3(e7.accuracy)} frente a ${f3(e0.accuracy)} de E0 y AUC ${f3(e7.auc)} frente a ${f3(e0.auc)}. E7 usa llamadas_retencion_30d, una variable que existe solo después del abandono y no está disponible en producción.`,
      ref: () => 'La mejora es una fuga de información, no un mejor modelo: revisar el origen de cada variable antes de aprobar.'
    }
  ];
  const S = { ex: {}, resp: {}, dec: {}, log: [], open: null };
  const FECHA = '2027-01-18';

  const bar = el('div', 'c5-bar');
  bar.append(el('span', 'c5-hint', 'Por incidencia: examina la evidencia, asigna responsable y decisión y regístrala. No hay respuesta correcta predefinida.'), btn('Reiniciar caso', () => { S.ex = {}; S.resp = {}; S.dec = {}; S.log = []; S.open = null; render('Caso reiniciado.'); }, null, 'caseReset'));
  const main = el('div', 'c5-casemain');
  const colA = el('div', 'c5-col', null, { tabindex: '0', role: 'region', 'aria-label': 'Incidencias del caso' });
  const colB = el('div', 'c5-col');
  main.append(colA, colB);
  const st = status();
  root.append(bar, main, st, limits('Límites: caso didáctico sin calificación; cita resultados de las simulaciones (W3, anomalías, cadena, E7) y no calcula métricas nuevas. Insumo para la AF2 (foro sin incidencia en la calificación).'));

  function registrar(inc) {
    const i = S.log.map(x => x.incidencia).indexOf(inc.id);
    const e = { incidencia: inc.id, responsable: S.resp[inc.id], decision: S.dec[inc.id] };
    if (i >= 0) S.log[i] = e; else S.log.push(e);
    render(`Decisión registrada para «${inc.titulo}»: ${nombre(ROLES, e.responsable)} · ${nombre(DECS, e.decision)}.`, 'caseOpen' + inc.id);
  }
  function cadenaLog() {
    return E.construirCadena(S.log.map((x, k) => ({ indice: k + 1, fecha: FECHA, actor: nombre(ROLES, x.responsable), evento: { tipo: 'decision', incidencia: x.incidencia, responsable: x.responsable, decision: x.decision, evidencia_examinada: true } })));
  }

  function render(msg, foco) {
    clear(colA);
    INC.forEach((inc, k) => {
      const abierta = S.open === inc.id;
      const reg = S.log.filter(x => x.incidencia === inc.id)[0];
      const c = el('div', 'c5-inc' + (abierta ? ' open' : '')); c.dataset.inc = inc.id;
      const head = el('div', 'c5-inchead');
      const tt = el('div', 'c5-inctitle'); tt.append(el('b', null, `${k + 1}. ${inc.titulo}`), el('span', 'c5-hint', reg ? ` · decidida: ${nombre(ROLES, reg.responsable)} · ${nombre(DECS, reg.decision)}` : S.ex[inc.id] ? ' · evidencia examinada' : ' · ' + inc.resumen));
      const ob = btn(abierta ? 'Cerrar' : S.ex[inc.id] ? 'Abrir' : 'Examinar evidencia', () => { S.open = abierta ? null : inc.id; S.ex[inc.id] = true; render(abierta ? undefined : 'Evidencia de «' + inc.titulo + '» examinada.', 'caseOpen' + inc.id); }, 'c5-mini', 'caseOpen' + inc.id);
      ob.setAttribute('aria-expanded', String(abierta));
      head.append(tt, ob);
      c.append(head);
      if (abierta) {
        c.append(el('div', 'c5-evid', inc.evidencia));
        const fila = el('div', 'c5-incctl');
        const fr = field('Responsable', 'caseR' + inc.id, [['', 'elegir…']].concat(ROLES), S.resp[inc.id] || '', v => { S.resp[inc.id] = v; render(undefined, 'caseR' + inc.id); });
        const fd = field('Decisión', 'caseD' + inc.id, [['', 'elegir…']].concat(DECS), S.dec[inc.id] || '', v => { S.dec[inc.id] = v; render(undefined, 'caseD' + inc.id); });
        const b = btn(reg ? 'Actualizar registro' : 'Registrar decisión', () => registrar(inc), 'primary', 'caseReg' + inc.id);
        b.disabled = !(S.resp[inc.id] && S.dec[inc.id]);
        fila.append(fr.wrap, fd.wrap, b);
        c.append(fila);
        if (reg) c.append(el('div', 'c5-ref', inc.ref()));
      }
      colA.append(c);
    });

    clear(colB);
    const pl = panel('Registro de decisiones (estado observable)', 'c5-grow');
    const cad = cadenaLog();
    const anclaje = cad.length ? { indice: cad.length, hash_bloque: cad[cad.length - 1].hash_bloque } : null;
    const ver = cad.length ? E.verificarCadena(cad, anclaje) : null;
    pl.append(tw('Registro de decisiones', table([
      { h: '#', k: 'indice', cls: 'num' }, { h: 'Incidencia', v: r => r.evento.incidencia }, { h: 'Responsable', k: 'actor', cls: 'wrap' }, { h: 'Decisión', v: r => nombre(DECS, r.evento.decision), cls: 'wrap' },
      { h: 'hash_bloque', v: r => { const s = el('span', 'c5-hash', abrev(r.hash_bloque, 10)); s.title = r.hash_bloque; s.dataset.hash = r.hash_bloque; return s; } }
    ], cad, { label: 'Registro de decisiones con hash', empty: 'Aún no hay decisiones registradas.' }), 'grow'));
    const hr = el('div', 'c5-chips');
    hr.append(chip('Decisiones', cad.length + ' de ' + INC.length, 'hot'), chip('Hash del registro', cad.length ? abrev(cad[cad.length - 1].hash_bloque, 16) : '—', 'hot'), chip('Verificación', ver ? (ver.valida_interna ? 'íntegro' : 'alterado') : '—'));
    pl.append(hr);
    root.dataset.decisiones = String(cad.length);
    root.dataset.hashRegistro = cad.length ? cad[cad.length - 1].hash_bloque : '';
    const pc = panel('Criterios para reflexionar (no califican)', 'c5-crit');
    const ul = el('ul', 'c5-list');
    ['¿Quién decide (Owner) y quién verifica (Steward)? ¿Qué aportan el Custodian y el Data Scientist?', '¿Qué evidencia falta antes de actuar? ¿Qué se corrige en el origen y qué va a cuarentena?', '¿Una alerta o una métrica alta bastan para decidir? ¿Qué verificaría Auditoría?', '¿Cómo se comprueba después que el registro de decisiones no cambió?'].forEach(t => ul.append(el('li', null, t)));
    pc.append(ul);
    colB.append(pl, pc);
    setStatus(st, msg || `Caso integrador: ${cad.length} de ${INC.length} decisiones registradas.`);
    if (foco && $(foco)) $(foco).focus();
  }
  render();
}

/* ───────────────────────── Descanso (10 min), como en las clases 03 y 04 ───────────────────────── */

let remaining = 600; let deadline = 0; let breakInterval = null;
function timerDraw() {
  const mm = Math.floor(remaining / 60); const ss = remaining % 60;
  $('timerDisplay').textContent = `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
  $('timerFill').style.width = `${(remaining / 600) * 100}%`;
}
function stopBreak() { clearInterval(breakInterval); breakInterval = null; $('timerStart').textContent = remaining === 0 ? 'Iniciar de nuevo' : 'Continuar'; }
function syncBreak() {
  remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  timerDraw();
  if (remaining === 0) { stopBreak(); const live = $('timerLive'); if (live) live.textContent = 'Descanso terminado'; }
}
function bindTimer() {
  $('timerStart').onclick = () => {
    if (breakInterval !== null) { syncBreak(); stopBreak(); return; }
    if (remaining === 0) remaining = 600;
    if ($('timerLive')) $('timerLive').textContent = '';
    deadline = Date.now() + remaining * 1000;
    timerDraw();
    $('timerStart').textContent = 'Pausar';
    breakInterval = setInterval(syncBreak, 200);
  };
  $('timerReset').onclick = () => { if ($('timerLive')) $('timerLive').textContent = ''; stopBreak(); remaining = 600; timerDraw(); $('timerStart').textContent = 'Iniciar descanso'; };
  timerDraw();
}

/* ───────────────────────── Montaje ───────────────────────── */

function stopAll() { STOPS.forEach(f => f()); }

function bind() {
  const falta = r => { r.textContent = 'No se pudo cargar el motor o los datos de la Clase 05 (gobernanza-motor.js, datos.js o experimentos-datos.js).'; r.className = 'c5s c5-err'; };
  [['acqSim', buildAcqSim], ['mlQualityLab', buildMlLab], ['anomalySim', buildAnomalySim], ['chainSim', buildChainSim], ['monitorSim', buildMonitorSim], ['caseSim', buildCaseSim]].forEach(([id, fn]) => {
    const r = $(id);
    if (!r) return;
    if (!E || !D || !XP) { falta(r); return; }
    try { fn(r); } catch (e) { r.textContent = 'La simulación no se pudo montar: ' + e.message; r.className = 'c5s c5-err'; if (window.console) console.warn('Clase 05 · ' + id, e); }
  });
  if ($('timerStart') && $('timerReset') && $('timerDisplay') && $('timerFill')) bindTimer();
  const lab = $('acqSim');
  const slide = lab && lab.closest ? lab.closest('.slide') : null;
  if (slide && window.MutationObserver) new MutationObserver(() => { if (slide.getAttribute('aria-hidden') === 'true' || !slide.classList.contains('active')) stopAll(); }).observe(slide, { attributes: true, attributeFilter: ['aria-hidden', 'class'] });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopAll(); });
}
bind();

// El temporizador de descanso sigue corriendo al cambiar de diapositiva (como en las clases 01 a 04).
window.AcademicSimulations = { stop() { stopAll(); } };
})();
