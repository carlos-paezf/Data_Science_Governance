/*
 * Clase 04 · simulaciones de la presentación (RF-C04-03 a RF-C04-09) y temporizador de descanso.
 *   #joinSim         Simulador de JOIN (seis escenarios, cinco tipos, semántica de nulos SQL / pandas)
 *   #integrationLab  Laboratorio de integración de 10 pasos con código pandas sincronizado
 *   #archSim         Comparador de arquitecturas analíticas (simulación pedagógica; contenido conceptual)
 *   #starSim         Laboratorio dimensional: grano, medidas aditivas y error de grano
 *   #aggLab          Laboratorio de agregación con SQL y pandas sincronizados
 *   #kmeansSim       K-Means paso a paso sobre 40 puntos escalados
 *   #treeSim         Árbol de decisión didáctico (CART con Gini) con partición fija
 * Todo cálculo sale de window.C04Integration (integracion-motor.js) sobre window.C04Data (datos.js):
 * aquí no se escribe ninguna cifra a mano ni se duplica lógica del motor.
 * Contenido dinámico con textContent o AcademicCode.escape. Datos sintéticos; sin llamadas externas.
 * Depende de AcademicCode (código con formato de editor), C04Integration y C04Data. Estilos: simulaciones.css.
 */
(function () {
'use strict';

const C = window.C04Integration;
const D = window.C04Data;
const $ = id => document.getElementById(id);
const esc = s => AcademicCode.escape(String(s));
const SVGNS = 'http://www.w3.org/2000/svg';
const NB = ' ';
const STOPS = [];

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
function btn(text, onclick, cls) {
  const b = el('button', cls, text);
  b.type = 'button';
  b.addEventListener('click', onclick);
  return b;
}
const clear = node => { while (node.firstChild) node.removeChild(node.firstChild); return node; };
const sr = text => el('span', 'c4-sr', text);

/** Número en español: miles con espacio duro y coma decimal («1 406 800», «0,881407»). null se muestra «∅». */
function num(n, dec) {
  if (n === null || n === undefined || Number.isNaN(n)) return '∅';
  const d = dec || 0;
  const r = C.redondear(n, d);
  const parts = Math.abs(r).toFixed(d).split('.');
  const ent = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, NB);
  return (r < 0 ? '−' : '') + ent + (parts[1] ? ',' + parts[1] : '');
}
const pctTxt = p => (p === null || p === undefined ? '—' : p === 100 ? '100 %' : p.toFixed(1).replace('.', ',') + ' %');
const show = v => (v === null || v === undefined ? '∅' : v === '' ? '""' : typeof v === 'number' ? (Number.isInteger(v) ? num(v) : num(v, 2)) : String(v));
const lit = v => (typeof v === 'string' && v !== '' ? '"' + v + '"' : show(v));
const colsDe = filas => { const o = []; filas.forEach(f => Object.keys(f).forEach(k => { if (o.indexOf(k) < 0) o.push(k); })); return o; };
const spCols = ks => ks.map(k => ({ h: k, k }));

/**
 * table(cols, rows, { rowCls, empty }) -> <table>. cols: [{h, k | v(row,i), fmt, cls, cellCls(row)}].
 * Un valor null se muestra «∅» con aria-label «nulo».
 */
function table(cols, rows, o) {
  const opt = o || {};
  const t = el('table', 'c4-t');
  // Nombre accesible: el que dé quien llama o, por defecto, las columnas que contiene.
  t.setAttribute('aria-label', opt.label || 'Tabla: ' + cols.map(c => c.h).join(', '));
  const trh = el('tr');
  cols.forEach(c => { const th = el('th', c.cls, c.h); th.scope = 'col'; trh.append(th); });
  const thead = el('thead');
  thead.append(trh);
  t.append(thead);
  const tb = el('tbody');
  if (!rows.length) {
    const td = el('td', 'c4-empty', opt.empty || 'Sin filas');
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
      if (v === null || v === undefined) { td.textContent = '∅'; td.classList.add('nul'); td.setAttribute('aria-label', 'nulo'); }
      else td.textContent = c.fmt ? c.fmt(v) : show(v);
      tr.append(td);
    });
    tb.append(tr);
  });
  t.append(tb);
  return t;
}
/** Contenedor con desplazamiento interno, enfocable por teclado. */
function tw(label, content, cls) {
  const d = el('div', 'c4-tw' + (cls ? ' ' + cls : ''), null, { tabindex: '0', role: 'region', 'aria-label': label });
  d.append(content);
  return d;
}
function panel(title, cls) {
  const p = el('div', 'c4-p' + (cls ? ' ' + cls : ''));
  if (title) p.append(el('div', 'c4-h', title));
  return p;
}
function field(label, id, options, value, onchange) {
  const w = el('label', 'c4-f');
  w.append(el('span', null, label));
  const s = el('select');
  s.id = id;
  options.forEach(([v, t]) => { const o = el('option', null, t); o.value = v; s.append(o); });
  s.value = value;
  s.addEventListener('change', () => onchange(s.value));
  w.append(s);
  return { wrap: w, select: s };
}
function setOptions(select, options, value) {
  clear(select);
  options.forEach(([v, t]) => { const o = el('option', null, t); o.value = v; select.append(o); });
  select.value = value;
}
function toggleSet(buttons, pred) { buttons.forEach(b => b.setAttribute('aria-pressed', String(pred(b)))); }
function chip(label, value, cls) {
  const c = el('span', 'c4-chip' + (cls ? ' ' + cls : ''));
  c.append(document.createTextNode(label + ' '), el('b', null, value));
  return c;
}
function status() { return el('div', 'c4-status', null, { role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }); }
function setStatus(node, text, kind) { node.textContent = text; node.className = 'c4-status' + (kind ? ' ' + kind : ''); }
function limits(text) { return el('div', 'c4-limits', text); }
function codeBox(src, lang, label, status_, aria) {
  const box = el('div', 'codebox');
  const head = el('div', 'code-label');
  head.append(el('span', null, label), el('span', 'editor-status', status_ || ''));
  const pre = el('pre', 'editor-code', null, { tabindex: '0', 'aria-label': aria || ('Código ' + label) });
  pre.innerHTML = AcademicCode.rows(src, lang);
  box.append(head, pre);
  return box;
}
function mount(root, cls) { clear(root); root.classList.add('c4s'); if (cls) root.classList.add(cls); return root; }

/* ═══════════════════════ 1 · Simulador de JOIN (#joinSim) ═══════════════════════ */

function buildJoinSim(root) {
  mount(root, 'c4-joinsim');
  const E = D.join_escenarios;
  const keys = Object.keys(E).filter(k => k[0] !== '_');
  const NOMBRES = { uno_a_uno: 'Uno a uno', uno_a_muchos: 'Uno a muchos', muchos_a_muchos: 'Muchos a muchos', clave_duplicada: 'Clave duplicada', claves_nulas: 'Claves nulas', sin_coincidencias: 'Sin coincidencias' };
  const TIPOS = [['inner', 'INNER JOIN'], ['left', 'LEFT JOIN'], ['right', 'RIGHT JOIN'], ['full', 'FULL OUTER JOIN'], ['cross', 'CROSS JOIN']];
  const S = { esc: 'uno_a_muchos', tipo: 'inner', sem: 'sql' };

  const bar = el('div', 'c4-bar');
  bar.append(
    field('Escenario', 'joinEscenario', keys.map(k => [k, `${NOMBRES[k] || k} (${E[k].izquierda.nombre} × ${E[k].derecha.nombre})`]), S.esc, v => { S.esc = v; render(); }).wrap,
    field('Tipo de JOIN', 'joinTipo', TIPOS, S.tipo, v => { S.tipo = v; render(); }).wrap,
    field('Nulos en la clave', 'joinSemantica', [['sql', 'SQL (NULL ≠ NULL)'], ['pandas', 'pandas.merge (NaN = NaN)']], S.sem, v => { S.sem = v; render(); }).wrap
  );
  const st = status();
  const main = el('div', 'c4-join');
  const colA = el('div', 'c4-col');
  const colB = el('div', 'c4-col');
  const colC = el('div', 'c4-col');
  main.append(colA, colB, colC);
  root.append(bar, main, st, limits('Simulación didáctica con tablas pequeñas del caso sintético; no sustituye un motor SQL ni pandas reales. Verde = con coincidencia · ámbar = solo izquierda · violeta = solo derecha.'));

  function sourcePanel(t, lado, marcados, conMarca) {
    const p = panel(`${lado === 'izq' ? 'Izquierda' : 'Derecha'} · ${t.nombre} · ${t.filas.length} filas · clave: ${t.clave}`, 'c4-src');
    const cols = [];
    if (conMarca) cols.push({ h: '', cls: 'mk', v: (r, i) => (marcados.has(i) ? '✓' : '✗'), cellCls: (r, v) => (v === '✓' ? 'mk-ok' : 'mk-no') });
    colsDe(t.filas).forEach(k => cols.push({ h: k, k, cls: k === t.clave ? 'key' : '' }));
    const tab = table(cols, t.filas, { rowCls: (r, i) => (!conMarca ? null : marcados.has(i) ? null : lado === 'izq' ? 'r-warn' : 'r-viol') });
    if (conMarca) tab.querySelectorAll('tbody tr').forEach((tr, i) => { const c = tr.firstChild; const ok = marcados.has(i); c.textContent = ''; c.append(sr(ok ? 'con coincidencia' : 'sin coincidencia'), el('span', null, ok ? '✓' : '✗', { 'aria-hidden': 'true' })); });
    p.append(tw(`Tabla ${t.nombre}`, tab));
    return p;
  }

  function render() {
    const esc_ = E[S.esc];
    const L = esc_.izquierda;
    const R = esc_.derecha;
    const r = C.join(esc_, S.tipo, S.sem);
    const rSql = C.join(esc_, S.tipo, 'sql');
    const rPd = C.join(esc_, S.tipo, 'pandas');
    const difiere = S.tipo !== 'cross' && JSON.stringify(rSql.pares) !== JSON.stringify(rPd.pares);
    const inner = C.join(esc_, 'inner', S.sem);
    const mI = new Set(inner.pares.map(p => p[0]));
    const mD = new Set(inner.pares.map(p => p[1]));
    const cross = S.tipo === 'cross';
    const res = C.filasResultado(esc_, r.pares);
    const tipoTxt = TIPOS.find(t => t[0] === S.tipo)[1];

    // A · tablas de origen con la clave resaltada
    clear(colA).append(sourcePanel(L, 'izq', mI, !cross), sourcePanel(R, 'der', mD, !cross));

    // B · resultado, conteos, cardinalidad y expansión
    clear(colB);
    const chips = el('div', 'c4-chips');
    chips.append(
      chip('Filas izq.', r.filas_izq), chip('Filas der.', r.filas_der), chip('Resultado', r.filas, 'hot'),
      chip('Coincidentes', r.coincidentes), chip('Izq. sin coincidencia', r.izq_sin_coincidencia, r.izq_sin_coincidencia ? 'warn' : ''), chip('Der. sin coincidencia', r.der_sin_coincidencia, r.der_sin_coincidencia ? 'viol' : '')
    );
    const aviso = el('div', 'c4-aviso' + (difiere ? ' warn' : ''));
    if (cross) aviso.textContent = `CROSS JOIN ignora la clave y la semántica de nulos: ${r.filas_izq} × ${r.filas_der} = ${r.filas} filas.`;
    else if (difiere) aviso.textContent = `⚠ La semántica de nulos cambia el resultado: con SQL (NULL ≠ NULL) hay ${rSql.filas} filas; con pandas.merge (NaN empareja con NaN) hay ${rPd.filas}. Ahora se muestra ${S.sem === 'sql' ? 'SQL' : 'pandas'}.`;
    else aviso.textContent = `Con esta combinación SQL y pandas dan el mismo resultado (${r.filas} filas): no hay claves nulas que se emparejen.`;
    colB.append(chips, aviso);

    const cols = [{
      h: 'Fila', cls: 'mk2',
      v: row => (cross ? 'par' : row.p[0] !== null && row.p[1] !== null ? 'coincide' : row.p[1] === null ? 'solo izq.' : 'solo der.')
    }].concat(res.columnas.map((c, ci) => ({
      h: c.nombre, v: row => row.f[ci],
      cls: (c.lado === 'izq' ? 'lado-i' : 'lado-d') + (!cross && c.origen === (c.lado === 'izq' ? L.clave : R.clave) ? ' key' : '')
    })));
    const rows = res.filas.map((f, i) => ({ f, p: r.pares[i] }));
    colB.append(tw(`Resultado del ${tipoTxt}`, table(cols, rows, {
      rowCls: row => (cross || (row.p[0] !== null && row.p[1] !== null) ? null : row.p[1] === null ? 'r-warn' : 'r-viol'),
      empty: 'El resultado no tiene filas: ninguna clave coincide.'
    }), 'grow'));

    const info = el('div', 'c4-info');
    info.append(chip('Cardinalidad observada', C.cardinalidad(esc_), 'hot'));
    if (esc_.relacion) info.append(chip('Declarada', esc_.relacion));
    if (r.suma_antes !== null) {
      const lado = L.filas.some(f => 'valor' in f) ? L : R;
      const dif = r.suma_despues - r.suma_antes;
      info.append(chip(`Suma de valor (${lado.nombre})`, `${num(r.suma_antes)} → ${num(r.suma_despues)}`, dif === 0 ? '' : 'warn'));
      info.append(el('span', 'c4-dif' + (dif === 0 ? '' : ' warn'), dif === 0 ? 'sin cambio' : dif > 0 ? `+${num(dif)}: filas repetidas por expansión` : `${num(dif)}: filas sin coincidencia que no sobreviven`));
    }
    colB.append(info);

    // C · código equivalente
    const code = C.codigoJoin(esc_, S.tipo);
    clear(colC).append(codeBox(code.sql, 'sql', 'SQL', tipoTxt, 'Código SQL equivalente'), codeBox(code.pandas, 'python', 'Python · pandas', 'merge', 'Código pandas equivalente'));

    setStatus(st, `${NOMBRES[S.esc]} · ${tipoTxt} · ${S.sem === 'sql' ? 'SQL' : 'pandas'}: ${r.filas} filas en el resultado, ${r.coincidentes} coincidentes. ${difiere ? `La semántica cambia el resultado (SQL ${rSql.filas}, pandas ${rPd.filas}).` : ''}`, difiere ? 'warn' : '');
  }
  render();
}

/* ═══════════════════════ 2 · Laboratorio de integración (#integrationLab) ═══════════════════════ */

const SECCIONES = [
  ['# 1 · Cargar: los originales no se modifican', 'crm, erp, soporte = cargar_fuentes()   # DataFrames originales'],
  ['# 2 · Inspeccionar tipos y nulos', 'for nombre, t in [("crm", crm), ("erp", erp), ("soporte", soporte)]:', '    print(nombre, t.shape, t.isna().sum().to_dict())'],
  ['# 3 · Granularidad: crm = cliente · erp = factura · soporte = ticket'],
  ['# 4 · Mapear columnas y códigos (sobre copias)', 'erp2 = erp.copy()', 'erp2["customer_id"] = erp2["id_cliente"].map(', '    lambda n: None if pd.isna(n) else f"C{int(n):02d}")', 'erp2["segmento_erp"] = erp2["tipo"].map({"R": "Hogar", "B": "Empresa"})', 'soporte2 = soporte.assign(correo=soporte["correo"].str.strip().str.lower())'],
  ['# 5 · Homogeneizar tipos: texto → número, "" → nulo', 'erp2["valor"] = pd.to_numeric(erp2["valor"], errors="coerce")'],
  ['# 6 · Validar claves', 'crm2 = (crm.assign(largo=crm["nombre"].str.len())', '           .sort_values("largo")', '           .drop_duplicates("customer_id", keep="last")', '           .drop(columns="largo"))', 'rechazadas = erp2[erp2["customer_id"].isna()]', 'pendientes = erp2[erp2["customer_id"].notna() & ~erp2["customer_id"].isin(crm2["customer_id"])]', 'validas = erp2.drop(rechazadas.index).drop(pendientes.index)', 'tk = soporte2.merge(crm2[["customer_id", "email"]], left_on="correo", right_on="email", how="left")', 'conflicto = tk["cliente_ref"].notna() & (tk["cliente_ref"] != tk["customer_id"])', 'tk_ok = tk[tk["customer_id"].notna() & ~conflicto]'],
  ['# 7 · Resolver conflictos: el CRM es la fuente de verdad', 'v = validas.merge(crm2[["customer_id", "segmento"]], on="customer_id")', 'conflictos = v[v["segmento"] != v["segmento_erp"]]'],
  ['# 8 · Integrar al grano cliente (LEFT desde el CRM)', 'fac = validas.groupby("customer_id").agg(n_facturas=("factura", "size"), valor_total=("valor", "sum"))', 'tic = tk_ok.groupby("customer_id").agg(n_tickets=("ticket", "size"), minutos_total=("minutos", "sum"))', 'integrado = crm2.merge(fac, on="customer_id", how="left").merge(tic, on="customer_id", how="left").fillna(0)'],
  ['# 9 · Validar el resultado', 'assert integrado["customer_id"].is_unique', 'assert integrado["valor_total"].sum() == validas["valor"].sum()', 'assert integrado["n_tickets"].sum() == len(tk_ok)'],
  ['# 10 · Evidencias: una fila por decisión', 'evidencias = pd.concat([rechazadas.assign(decision="rechazado"), pendientes.assign(decision="pendiente"), conflictos.assign(decision="conflicto")])']
];
const INT_CODE = SECCIONES.reduce((a, s) => a.concat(s), []);
const INT_RANGOS = (() => { let n = 0; return SECCIONES.map(s => { const r = [n, n + s.length - 1]; n += s.length; return r; }); })();

function buildIntegrationLab(root) {
  mount(root, 'c4-intlab');
  const huellaAntes = JSON.stringify(D.fuentes);
  const R = C.integracion(D);
  const intactos = JSON.stringify(D.fuentes) === huellaAntes;
  const F = D.fuentes;
  const P = R.pasos;
  const T = i => P[i].tablas;
  const S = { i: 0, vista: 0, play: false };
  let timer = null;

  // Datos derivados del propio resultado del motor (nada escrito a mano).
  const dup = T(5).duplicados[0];
  const tkConf = T(5).tickets.find(t => t.estado === 'pendiente' && t.motivo === 'conflicto de identidad');
  const rech = R.rechazados;
  const pend = R.pendientes;
  const conf = R.conflictos;

  const NARR = [
    c => `Se cargan ${Object.keys(c).length} fuentes tal como llegan, sin modificarlas: ${Object.keys(c).map(k => `${k} ${c[k].filas}×${c[k].columnas}`).join(' · ')} (filas × columnas).`,
    c => `Se registra el tipo observado y los nulos por columna. En erp_facturas, «valor» llega como texto y con ${c.erp_facturas.valor.nulos} vacío(s).`,
    () => 'Cada fuente tiene su grano: CRM = cliente, ERP = factura (cliente × periodo), soporte = ticket. Unirlas sin alinear el grano repite filas.',
    c => `Se mapean ${c.facturas_mapeadas} facturas y ${c.tickets_mapeados} tickets sobre copias: id entero → «C»+2 dígitos, correo en minúsculas sin espacios, tipo R/B → Hogar/Empresa.`,
    c => `«valor» pasa de texto a número (${c.valores_numericos} valores) y la cadena vacía se vuelve nulo (${c.valores_faltantes} faltante).`,
    c => `CRM: ${c.crm_filas_antes} filas → ${c.crm_consolidados} (${c.crm_duplicados_descartados} duplicado descartado, conservado como evidencia). ERP: ${c.facturas_validas} válidas, ${c.facturas_rechazadas} rechazada, ${c.facturas_pendientes} pendiente. Soporte: ${c.tickets_asignados} asignados, ${c.tickets_pendientes} pendientes.`,
    c => `${c.conflictos} conflicto de segmento entre CRM y ERP: el CRM es la fuente de verdad y se conserva; la diferencia queda registrada.`,
    c => `Cada fuente se agrega al grano cliente y se une con LEFT desde el CRM consolidado: ${c.clientes} clientes, ${c.facturas_integradas} facturas y ${c.tickets_integrados} tickets integrados.`,
    c => `Controles: ${c.filas} filas = clientes consolidados, claves únicas, Σ valor_total = ${num(c.suma_valor_total)} (coincide con las facturas válidas), Σ tickets = ${c.suma_n_tickets}.`,
    c => `Una fila por decisión: ${c.total} evidencias (${c.consolidado} consolidado, ${c.rechazado} rechazado, ${c.pendiente} pendiente, ${c.conflicto} conflicto). Nada se borra.`
  ];

  const estCls = r => { const e = r.estado || r.decision; return e === 'rechazada' || e === 'rechazado' ? 'r-bad' : e === 'pendiente' || e === 'conflicto' ? 'r-warn' : e === 'consolidado' ? 'r-info' : null; };

  /** Vistas (antes/después) de cada paso. `antes` null = el paso solo produce resultado. */
  function vistas(i) {
    const c = P[i].cifras;
    switch (i) {
      case 0: return [{ n: 'Fuentes', despues: { t: 'Resultado · fuentes cargadas', cols: [{ h: 'Fuente', k: 'fuente' }, { h: 'Filas', k: 'filas' }, { h: 'Columnas', k: 'columnas' }], rows: Object.keys(c).map(k => ({ fuente: k, filas: c[k].filas, columnas: c[k].columnas })) } }];
      case 1: {
        const rows = [];
        Object.keys(c).forEach(f => Object.keys(c[f]).forEach(col => rows.push({ fuente: f, columna: col, tipo: c[f][col].tipo, nulos: c[f][col].nulos })));
        return [{ n: 'Tipos y nulos', despues: { t: 'Resultado · tipo observado y nulos por columna', cols: spCols(['fuente', 'columna', 'tipo', 'nulos']), rows, rowCls: r => (r.nulos > 0 ? 'r-warn' : r.fuente === 'erp_facturas' && r.columna === 'valor' ? 'r-info' : null) } }];
      }
      case 2: return [{ n: 'Grano', despues: { t: 'Resultado · grano de cada fuente', cols: [{ h: 'Fuente', k: 'fuente' }, { h: 'Grano (una fila por…)', k: 'grano' }], rows: Object.keys(c).map(k => ({ fuente: k, grano: c[k] })) } }];
      case 3: return [
        { n: 'ERP', antes: { t: 'Antes · erp_facturas (original)', cols: spCols(['factura', 'id_cliente', 'tipo']), rows: F.erp_facturas, fmt: lit }, despues: { t: 'Después · copia mapeada', cols: spCols(['factura', 'customer_id', 'tipo', 'segmento_erp']), rows: T(3).erp_facturas, rowCls: r => (r.customer_id === null ? 'r-bad' : null) } },
        { n: 'Soporte', antes: { t: 'Antes · soporte_tickets (original)', cols: spCols(['ticket', 'correo', 'cliente_ref']), rows: F.soporte_tickets, fmt: lit }, despues: { t: 'Después · correo normalizado', cols: spCols(['ticket', 'correo', 'cliente_ref']), rows: T(3).soporte_tickets } }
      ];
      case 4: return [{ n: 'valor', antes: { t: 'Antes · erp_facturas.valor (texto)', cols: spCols(['factura', 'valor']), rows: F.erp_facturas, fmt: lit }, despues: { t: 'Después · valor numérico', cols: spCols(['factura', 'valor']), rows: T(4).erp_facturas, rowCls: r => (r.valor === null ? 'r-warn' : null) } }];
      case 5: return [
        { n: 'CRM', antes: { t: 'Antes · crm_clientes (original)', cols: spCols(['customer_id', 'nombre', 'email']), rows: F.crm_clientes, rowCls: r => (F.crm_clientes.filter(x => x.customer_id === r.customer_id).length > 1 ? 'r-warn' : null) }, despues: { t: 'Después · CRM consolidado', cols: spCols(['customer_id', 'nombre', 'email']), rows: T(5).crm_consolidado, rowCls: r => (r.customer_id === dup.customer_id ? 'r-info' : null) } },
        { n: 'ERP', antes: { t: 'Antes · erp_facturas (original)', cols: spCols(['factura', 'id_cliente', 'valor']), rows: F.erp_facturas, fmt: lit }, despues: { t: 'Después · estado de cada factura', cols: spCols(['factura', 'customer_id', 'estado', 'motivo']), rows: T(5).facturas, rowCls: estCls } },
        { n: 'Soporte', antes: { t: 'Antes · soporte_tickets (original)', cols: spCols(['ticket', 'correo', 'cliente_ref']), rows: F.soporte_tickets, fmt: lit }, despues: { t: 'Después · estado de cada ticket', cols: spCols(['ticket', 'cliente_ref', 'cliente_por_correo', 'estado', 'motivo']), rows: T(5).tickets, rowCls: estCls } }
      ];
      case 6: return [{ n: 'Segmento', antes: { t: 'Antes · CRM consolidado (segmento)', cols: spCols(['customer_id', 'nombre', 'segmento']), rows: T(5).crm_consolidado, rowCls: r => (conf.some(x => x.cliente === r.customer_id) ? 'r-warn' : null) }, despues: { t: 'Después · conflictos y decisión', cols: [{ h: 'cliente', k: 'cliente' }, { h: 'valor CRM', k: 'valor_crm' }, { h: 'valor ERP', k: 'valor_erp' }, { h: 'decisión', k: 'decision' }, { h: 'facturas', v: r => r.facturas.join(', ') }], rows: conf, rowCls: () => 'r-warn' } }];
      case 7: return [{ n: 'Integrado', antes: { t: 'Antes · CRM consolidado', cols: spCols(['customer_id', 'nombre', 'segmento']), rows: T(5).crm_consolidado }, despues: { t: 'Después · tabla integrada (grano cliente)', cols: spCols(['customer_id', 'segmento', 'n_facturas', 'valor_total', 'facturas_sin_valor', 'n_tickets', 'minutos_total']), rows: T(7).integrado, rowCls: r => (r.n_facturas === 0 ? 'r-warn' : r.facturas_sin_valor > 0 ? 'r-info' : null) } }];
      case 8: {
        const j = a => (a.length ? a.join(', ') : 'ninguno');
        const rows = [
          { control: 'Filas = clientes consolidados', resultado: String(c.filas), ok: c.filas_igual_clientes_consolidados },
          { control: 'Claves únicas', resultado: c.claves_unicas ? 'sí' : 'no', ok: c.claves_unicas },
          { control: 'Σ valor_total = Σ valor de facturas válidas', resultado: `${num(c.suma_valor_total)} = ${num(c.suma_valor_facturas_validas)}`, ok: c.valor_total_cuadra },
          { control: 'Σ n_tickets = tickets asignados', resultado: `${c.suma_n_tickets} = ${c.tickets_asignados}`, ok: c.tickets_cuadran },
          { control: 'Clientes sin facturas', resultado: j(c.clientes_sin_facturas), ok: null },
          { control: 'Clientes sin tickets', resultado: j(c.clientes_sin_tickets), ok: null },
          { control: 'Sin facturas ni tickets', resultado: j(c.clientes_sin_facturas_ni_tickets), ok: null }
        ];
        return [{ n: 'Controles', despues: { t: 'Resultado · controles del resultado', cols: [{ h: 'Control', k: 'control' }, { h: 'Resultado', k: 'resultado' }, { h: 'Estado', v: r => (r.ok === null ? 'a revisar' : r.ok ? '✓ cumple' : '✗ no cumple') }], rows, rowCls: r => (r.ok === null ? 'r-info' : r.ok ? null : 'r-bad') } }];
      }
      default: return [{ n: 'Evidencias', despues: { t: 'Resultado · registro de evidencias', cols: spCols(['fuente', 'registro', 'decision', 'motivo']), rows: T(9).evidencias, rowCls: estCls } }];
    }
  }

  // ----- estructura -----
  const bar = el('div', 'c4-bar');
  const bReset = btn('⏮ Reiniciar', () => { stopPlay(); S.i = 0; S.vista = 0; render(); });
  const bBack = btn('◀ Atrás', () => { stopPlay(); if (S.i > 0) { S.i--; S.vista = 0; render(); } });
  const bPlay = btn('▶ Reproducir', () => { if (S.play) { stopPlay(); render(); return; } startPlay(); }, 'primary');
  const bNext = btn('Paso ▶', () => { stopPlay(); if (S.i < P.length - 1) { S.i++; S.vista = 0; render(); } });
  const counter = el('span', 'c4-count');
  const okBadge = el('span', 'c4-badge ' + (intactos ? 'ok' : 'bad'), intactos ? '✓ Originales intactos (verificado al ejecutar)' : '✗ Los originales cambiaron');
  bar.append(bReset, bBack, bPlay, bNext, counter, okBadge);
  const stepper = el('div', 'c4-stepper', null, { role: 'group', 'aria-label': 'Pasos del laboratorio' });
  const stepBtns = P.map((p, k) => { const b = btn(String(k + 1), () => { stopPlay(); S.i = k; S.vista = 0; render(); }, 'c4-step'); b.title = p.titulo; b.setAttribute('aria-label', 'Paso ' + p.titulo); stepper.append(b); return b; });
  const st = status();
  const main = el('div', 'c4-int');
  const codeCol = el('div', 'c4-col');
  const rightCol = el('div', 'c4-col');
  main.append(codeCol, rightCol);
  const foot = el('div', 'c4-intfoot');
  const lists = el('div', 'c4-lists');
  const note = el('div', 'c4-note');
  foot.append(lists, note);
  root.append(bar, stepper, main, foot, limits('Datos sintéticos del caso de telecomunicaciones; procedimiento didáctico. El código ilustra el procedimiento; el notebook ejecuta la versión completa. Nada se borra ni se muta: los originales siguen intactos.'), st);

  const codeBoxEl = codeBox(INT_CODE.join('\n'), 'python', 'Python · pandas', '', 'Código pandas del laboratorio, sincronizado con el paso');
  codeCol.append(codeBoxEl);
  const pre = codeBoxEl.querySelector('pre');
  const statusLbl = codeBoxEl.querySelector('.editor-status');
  const lineEls = pre.querySelectorAll('.editor-line');

  function idLists() {
    clear(lists);
    const i = S.i;
    const row = (label, cls, items, desde) => {
      const d = el('div', 'c4-list ' + cls + (i < desde ? ' off' : ''));
      d.append(el('b', null, label + ': '), document.createTextNode(i < desde ? 'se determina en el paso ' + (desde + 1) : items.length ? items : 'ninguno'));
      return d;
    };
    lists.append(
      row('Rechazados', 'bad', rech.map(r => `${r.registro} (${r.motivo})`).join(' · '), 5),
      row('Pendientes', 'warn', pend.map(r => `${r.registro} (${r.motivo})`).join(' · '), 5),
      row('Conflictos', 'warn', conf.map(c => `${c.cliente}: CRM ${c.valor_crm} / ERP ${c.valor_erp} → ${c.decision}`).join(' · '), 6)
    );
  }
  note.innerHTML = '';
  note.append(el('b', null, 'Igualdad de ID ≠ identidad semántica. '));
  note.append(document.createTextNode(
    `${dup.customer_id} aparece ${dup.filas} veces con el mismo correo: es la misma persona y se consolida como «${dup.canonico.nombre}». ` +
    `${tkConf.ticket} trae cliente_ref ${tkConf.cliente_ref}, pero su correo ${tkConf.cliente_por_correo ? 'corresponde a otro cliente (' + tkConf.cliente_por_correo + ')' : 'no corresponde a ningún cliente del CRM'}: no se asigna, queda pendiente de revisión.`
  ));

  function paneOf(spec, claseExtra) {
    const p = panel(spec.t, claseExtra);
    const cols = spec.cols.map(c => (spec.fmt && c.k ? Object.assign({ fmt: spec.fmt }, c) : c));
    p.append(tw(spec.t, table(cols, spec.rows, { rowCls: spec.rowCls }), 'grow'));
    return p;
  }

  function render() {
    const i = S.i;
    const p = P[i];
    counter.textContent = `Paso ${i + 1} de ${P.length}`;
    toggleSet(stepBtns, b => stepBtns.indexOf(b) === i);
    stepBtns.forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); b.classList.toggle('done', k < i); });
    bBack.disabled = i === 0;
    bNext.disabled = i === P.length - 1;
    bPlay.textContent = S.play ? '⏸ Pausar' : '▶ Reproducir';
    bPlay.setAttribute('aria-pressed', String(S.play));

    // código sincronizado
    const [a, b] = INT_RANGOS[i];
    lineEls.forEach((ln, k) => ln.classList.toggle('on', k >= a && k <= b));
    statusLbl.textContent = `paso ${i + 1}: líneas ${a + 1}–${b + 1}`;
    const top = lineEls[a].offsetTop - pre.offsetTop;
    pre.scrollTop = Math.max(0, top - 6);

    // panel derecho
    const vs = vistas(i);
    if (S.vista >= vs.length) S.vista = 0;
    const v = vs[S.vista];
    clear(rightCol);
    const head = el('div', 'c4-stephead');
    head.append(el('div', 'c4-steptitle', p.titulo));
    if (vs.length > 1) {
      const g = el('div', 'c4-views', null, { role: 'group', 'aria-label': 'Tabla que se muestra' });
      vs.forEach((x, k) => { const bt = btn(x.n, () => { S.vista = k; render(); }); bt.setAttribute('aria-pressed', String(k === S.vista)); g.append(bt); });
      head.append(g);
    }
    rightCol.append(head, el('div', 'c4-narr', NARR[i](p.cifras)));
    const panes = el('div', 'c4-panes' + (v.antes ? '' : ' one'));
    if (v.antes) panes.append(paneOf(v.antes, 'before'));
    panes.append(paneOf(v.despues, 'after'));
    rightCol.append(panes);
    idLists();
    setStatus(st, `${p.titulo}. ${NARR[i](p.cifras)}`);
    note.classList.toggle('hot', i >= 5);
  }

  function stopPlay() { if (timer !== null) { clearInterval(timer); timer = null; } S.play = false; }
  function startPlay() {
    if (S.i >= P.length - 1) { S.i = 0; S.vista = 0; }
    S.play = true;
    render();
    timer = setInterval(() => {
      if (S.i < P.length - 1) { S.i++; S.vista = 0; if (S.i >= P.length - 1) stopPlay(); render(); } else { stopPlay(); render(); }
    }, 2400);
  }
  STOPS.push(() => { if (S.play) { stopPlay(); render(); } else stopPlay(); });
  render();
}

/* ═══════════════════════ 3 · Comparador de arquitecturas (#archSim) ═══════════════════════ */

/* Contenido conceptual (elaboración didáctica); sin cifras de costo ni de latencia. */
const ARQ = [
  {
    id: 'dw', nombre: 'Data Warehouse', rotulo: null, fuente: '«Adquisición, gestión y gobernanza de datos», pp. 61–62 (Inmon; ETL; esquema en estrella)',
    idea: 'Almacén integrado, histórico y no volátil, separado de los sistemas transaccionales.',
    capas: [['Fuentes', 'Sistemas operacionales, archivos planos, hojas de cálculo'], ['ETL', 'Extraer, limpiar, normalizar a un modelo común y cargar'], ['Data Warehouse', 'Modelo integrado e histórico (esquema en estrella)'], ['Consumo', 'Informes, tableros y análisis OLAP']],
    consumidores: ['Analistas de negocio', 'Informes institucionales', 'Tableros de KPI', 'Auditoría'],
    gobierno: ['Calidad aplicada antes de cargar (ETL)', 'Modelo y diccionario documentados', 'Historia y trazabilidad de cada carga', 'Permisos por esquema o área'],
    fuerte: 'Cifras consistentes y reproducibles entre áreas.', limite: 'Exige modelar y cargar antes de consultar; los cambios de esquema cuestan.'
  },
  {
    id: 'lake', nombre: 'Data Lake', rotulo: null, fuente: '«Adquisición, gestión y gobernanza de datos», pp. 80–81 (Data Lake) y pp. 60–61',
    idea: 'Datos en su formato original, sin estructura inicial; la estructura se decide al leer.',
    capas: [['Fuentes', 'Logs, archivos, APIs, tablas, medios'], ['Ingesta', 'Carga en formato original, sin transformar'], ['Almacén con zonas', 'Crudo → depurado → listo para uso'], ['Catálogo', 'Metadatos para descubrir y entender los datos'], ['Consumo', 'Exploración y ciencia de datos']],
    consumidores: ['Científicos de datos', 'Ingeniería de datos', 'Exploración ad hoc'],
    gobierno: ['Catálogo y metadatos obligatorios', 'Clasificación de datos sensibles y permisos por zona', 'Linaje desde el dato crudo', 'Retención y borrado definidos'],
    fuerte: 'Conserva el dato original y admite formatos variados: flexible para explorar.', limite: 'Sin catálogo ni calidad, los datos crudos son difíciles de confiar y de reutilizar.'
  },
  {
    id: 'lakehouse', nombre: 'Data Lakehouse', rotulo: 'Profundización', fuente: 'Profundización: Armbrust et al. (2021). El libro solo cita a Janssen et al. (2024) en su bibliografía, p. 91',
    idea: 'Patrón reciente que busca unir la flexibilidad del lake con la gestión de tablas del warehouse.',
    capas: [['Fuentes', 'Operacionales, logs, archivos'], ['Ingesta', 'Lotes o flujos hacia el almacén'], ['Almacén abierto con tablas transaccionales', 'Formato de tabla con versiones y esquema'], ['Metadatos y catálogo único', 'Esquema, permisos y linaje de cada tabla'], ['Consumo', 'SQL, BI y ciencia de datos sobre las mismas tablas']],
    consumidores: ['Analistas (SQL, BI)', 'Científicos de datos', 'Ingeniería de datos'],
    gobierno: ['Catálogo único de tablas y permisos', 'Esquema y versiones de tabla controlados', 'Linaje y auditoría de cambios', 'Calidad como pruebas en la canalización'],
    fuerte: 'Una sola plataforma para analítica y ciencia de datos, con tablas gestionadas.', limite: 'Es un patrón reciente: las funciones y la madurez dependen de la plataforma elegida.'
  },
  {
    id: 'federacion', nombre: 'Federación de datos', rotulo: null, fuente: '«Adquisición, gestión y gobernanza de datos», pp. 60–61 y 67–68 (compartición, intercambio, sincronización)',
    idea: 'Los datos permanecen en sus fuentes autónomas y se consultan mediante vistas unificadas.',
    capas: [['Sistemas fuente autónomos', 'Cada uno conserva sus datos y sus reglas'], ['Vistas unificadas', 'Esquema común de consulta sobre las fuentes'], ['Compartición, intercambio, sincronización', 'Acuerdos, estándares y mantenimiento de consistencia'], ['Consumo', 'Consultas sobre las vistas']],
    consumidores: ['Analistas que necesitan datos actuales', 'Áreas con datos sensibles', 'Socios con acuerdos de acceso'],
    gobierno: ['Autonomía y propiedad de cada fuente (Data Owner)', 'Acuerdos y catálogos de compartición', 'Controles de acceso en cada fuente', 'Vigilar la desincronización entre sistemas'],
    fuerte: 'No replica datos: útil cuando copiar no es factible por seguridad, costo o rendimiento.', limite: 'Depende de que las fuentes estén disponibles; la calidad queda en cada origen.'
  },
  {
    id: 'virtualizacion', nombre: 'Virtualización de datos', rotulo: null, fuente: '«Adquisición, gestión y gobernanza de datos», pp. 60–61 (vistas virtualizadas); el desarrollo de la capa es profundización',
    idea: 'Una capa expone vistas virtuales que integran fuentes heterogéneas sin copiarlas.',
    capas: [['Fuentes heterogéneas', 'Bases, archivos y servicios sin mover los datos'], ['Capa de virtualización', 'Conectores y vistas virtuales'], ['Capa semántica', 'Nombres y reglas de negocio comunes'], ['Consumo', 'BI, aplicaciones y APIs']],
    consumidores: ['BI y tableros', 'Aplicaciones', 'Atención al cliente'],
    gobierno: ['Políticas de acceso y enmascaramiento centralizadas', 'Capa semántica documentada (metadatos)', 'Registro de consultas y linaje', 'Control de la carga sobre las fuentes'],
    fuerte: 'Una vista integrada sin mover datos sensibles; permite entregar vistas nuevas con rapidez.', limite: 'Las consultas pesadas llegan a las fuentes; lo complejo conviene materializarlo.'
  }
];
const ESCENARIOS = [
  {
    id: 'regulatorio', nombre: 'Reporte regulatorio mensual', necesidades: ['Cifras reproducibles de un mes cerrado', 'Histórico auditable', 'Definiciones únicas de cada indicador', 'Calidad validada antes de publicar'],
    v: {
      dw: ['encaja', 'Histórico, modelo común y carga controlada: el cierre queda congelado y se puede auditar.'],
      lake: ['parcial', 'Puede guardar los datos, pero hay que curarlos y definir el modelo antes de reportar.'],
      lakehouse: ['parcial', 'Las tablas versionadas ayudan a reproducir un cierre; la madurez depende de la plataforma.'],
      federacion: ['poco', 'Las fuentes cambian: sería difícil reproducir exactamente el mes cerrado.'],
      virtualizacion: ['poco', 'La vista refleja el estado actual de las fuentes, no un cierre congelado, salvo que se materialice.']
    }
  },
  {
    id: 'logs', nombre: 'Exploración de logs y datos semiestructurados', necesidades: ['Formatos variados sin esquema fijo', 'Explorar antes de modelar', 'Conservar el dato original'],
    v: {
      dw: ['poco', 'Pide modelar y transformar antes de cargar: los logs crudos no encajan sin trabajo previo.'],
      lake: ['encaja', 'Guarda el formato original y deja decidir la estructura al leer.'],
      lakehouse: ['encaja', 'Admite datos crudos y, cuando hace falta, tablas gestionadas sobre ellos.'],
      federacion: ['poco', 'Solo consulta lo que las fuentes ya exponen como vistas; no explora archivos crudos.'],
      virtualizacion: ['parcial', 'Algunos conectores leen archivos, pero no sustituye un almacenamiento para explorar a fondo.']
    }
  },
  {
    id: 'cliente360', nombre: 'Cliente 360 sin replicar datos sensibles', necesidades: ['Vista del cliente desde CRM, ERP y soporte', 'No copiar datos personales a otro lugar', 'Acceso con permisos por rol', 'Datos razonablemente actuales'],
    v: {
      dw: ['parcial', 'Integra bien, pero replica datos personales: exige controles reforzados y justificación.'],
      lake: ['poco', 'Copiar datos personales crudos a un almacén amplio aumenta la superficie de riesgo.'],
      lakehouse: ['parcial', 'Si se replica, requiere permisos por tabla y enmascaramiento; si no se replica, no aplica.'],
      federacion: ['encaja', 'Cada fuente conserva sus datos y sus controles; se consulta mediante vistas unificadas.'],
      virtualizacion: ['encaja', 'Une las fuentes en una vista y aplica enmascaramiento sin mover los datos.']
    }
  },
  {
    id: 'ml', nombre: 'Analítica avanzada y aprendizaje automático sobre datos mixtos', necesidades: ['Datos estructurados y no estructurados', 'Conjuntos de entrenamiento reproducibles', 'Consultas SQL para el análisis'],
    v: {
      dw: ['parcial', 'Muy bueno para lo estructurado y modelado; limitado para datos sin estructura.'],
      lake: ['encaja', 'Acceso directo a los datos originales para preparar conjuntos de entrenamiento.'],
      lakehouse: ['encaja', 'Pretende servir SQL y ciencia de datos sobre las mismas tablas.'],
      federacion: ['poco', 'Entrenar sobre consultas a sistemas operacionales los sobrecarga y complica la reproducibilidad.'],
      virtualizacion: ['poco', 'Sirve para consultar, no para preparar y versionar grandes conjuntos de entrenamiento.']
    }
  }
];
const NIVEL = { encaja: 'Encaja bien', parcial: 'Encaja con condiciones', poco: 'Poco adecuada' };

function buildArchSim(root) {
  mount(root, 'c4-archsim');
  const S = { vista: 'arq', arq: 'dw', esc: 'regulatorio' };
  const bar = el('div', 'c4-bar');
  const tabArq = btn('Arquitecturas', () => { S.vista = 'arq'; render(); });
  const tabEsc = btn('Escenarios de negocio', () => { S.vista = 'esc'; render(); });
  const rotulo = el('span', 'c4-badge neutral', 'Simulación pedagógica; no representa infraestructura real');
  bar.append(tabArq, tabEsc, rotulo);
  const body = el('div', 'c4-arch');
  const st = status();
  root.append(bar, body, st, limits('Contenido conceptual: criterios cualitativos sin cifras universales de costo o latencia; el resultado real depende de la organización, los datos y la plataforma. Capas y controles: elaboración didáctica.'));

  function renderArq() {
    const a = ARQ.find(x => x.id === S.arq);
    const sel = el('div', 'c4-archsel', null, { role: 'group', 'aria-label': 'Arquitectura' });
    const bs = ARQ.map(x => {
      const b = btn(x.nombre, () => { S.arq = x.id; render(); });
      b.setAttribute('aria-pressed', String(x.id === S.arq));
      if (x.rotulo) b.append(el('small', null, x.rotulo));
      sel.append(b);
      return b;
    });
    void bs;
    const centro = el('div', 'c4-layers');
    const hd = el('div', 'c4-archhead');
    hd.append(el('b', null, a.nombre));
    if (a.rotulo) hd.append(el('span', 'c4-badge amber', a.rotulo + ' (no está desarrollada en el libro)'));
    hd.append(el('span', 'c4-idea', a.idea));
    centro.append(hd);
    a.capas.forEach((c, i) => {
      if (i) centro.append(el('div', 'c4-arrow', '↓', { 'aria-hidden': 'true' }));
      const l = el('div', 'c4-layer');
      l.append(el('b', null, c[0]), el('span', null, c[1]));
      centro.append(l);
    });
    const der = el('div', 'c4-archside');
    const pc = panel('Consumidores');
    const ul1 = el('ul'); a.consumidores.forEach(x => ul1.append(el('li', null, x))); pc.append(ul1);
    const pg = panel('Controles de gobierno');
    const ul2 = el('ul'); a.gobierno.forEach(x => ul2.append(el('li', null, x))); pg.append(ul2);
    const pf = panel('Criterios (elaboración didáctica)');
    pf.append(el('p', null, '+ ' + a.fuerte), el('p', null, '− ' + a.limite), el('p', 'c4-src-line', 'Fuente: ' + a.fuente));
    der.append(pc, pg, pf);
    clear(body).append(sel, centro, der);
    body.className = 'c4-arch';
    setStatus(st, `${a.nombre}${a.rotulo ? ' (' + a.rotulo.toLowerCase() + ')' : ''}: ${a.capas.length} capas, ${a.consumidores.length} tipos de consumidor y ${a.gobierno.length} controles de gobierno. Fuente: ${a.fuente}.`);
  }
  function renderEsc() {
    const e = ESCENARIOS.find(x => x.id === S.esc);
    const sel = el('div', 'c4-archsel', null, { role: 'group', 'aria-label': 'Escenario de negocio' });
    ESCENARIOS.forEach(x => { const b = btn(x.nombre, () => { S.esc = x.id; render(); }); b.setAttribute('aria-pressed', String(x.id === S.esc)); sel.append(b); });
    const centro = el('div', 'c4-escmain');
    const nec = panel('Qué necesita el escenario');
    const ul = el('ul', 'c4-needs'); e.necesidades.forEach(x => ul.append(el('li', null, x))); nec.append(ul);
    const rows = ARQ.map(a => ({ a, nivel: e.v[a.id][0], why: e.v[a.id][1] }));
    const tab = table([
      { h: 'Arquitectura', v: r => r.a.nombre + (r.a.rotulo ? ' (' + r.a.rotulo.toLowerCase() + ')' : ''), cls: 'k1' },
      { h: 'Valoración', v: r => (r.nivel === 'encaja' ? '● ' : r.nivel === 'parcial' ? '◐ ' : '○ ') + NIVEL[r.nivel], cellCls: r => 'nv-' + r.nivel },
      { h: 'Por qué', k: 'why', cls: 'wrap' }
    ], rows);
    centro.append(nec, tw('Valoración de cada arquitectura para el escenario', tab, 'grow'), el('div', 'c4-aviso', 'Valoración cualitativa y discutible: depende del contexto. No hay una arquitectura mejor en abstracto; se elige según el escenario, los datos y los controles de gobierno exigidos.'));
    clear(body).append(sel, centro);
    body.className = 'c4-arch esc';
    const enc = rows.filter(r => r.nivel === 'encaja').map(r => r.a.nombre);
    setStatus(st, `${e.nombre}: encajan bien ${enc.length ? enc.join(' y ') : 'ninguna arquitectura sin condiciones'}.`);
  }
  function render() {
    tabArq.setAttribute('aria-pressed', String(S.vista === 'arq'));
    tabEsc.setAttribute('aria-pressed', String(S.vista === 'esc'));
    (S.vista === 'arq' ? renderArq : renderEsc)();
  }
  render();
}

/* ═══════════════════════ 4 · Laboratorio dimensional (#starSim) ═══════════════════════ */

function buildStarSim(root) {
  mount(root, 'c4-starsim');
  const E = C.estrella(D);
  const base = C.basesAgregacion(D);
  const precio = new Map(E.precio_lista_por_plan.map(p => [p.plan_cod, p.precio_lista]));
  const S = { dim: 'segmento', medida: 'valor', error: false, how: 'left' };
  const DIMS = [
    ['dim_cliente', 'cliente', ['segmento', 'ciudad'], E.dimensiones.dim_cliente.length],
    ['dim_tiempo', 'periodo', ['periodo'], E.dimensiones.dim_tiempo.length],
    ['dim_plan', 'plan', ['plan'], E.dimensiones.dim_plan.length]
  ];

  const bar = el('div', 'c4-bar');
  const bErr = btn('Aplicar error de grano', () => { S.error = !S.error; render(); });
  const how = field('Unión con tickets', 'starHow', [['left', 'LEFT JOIN'], ['inner', 'INNER JOIN']], S.how, v => { S.how = v; render(); });
  bar.append(bErr, how.wrap, el('span', 'c4-hint', 'Sin el error: elige una dimensión y una medida. Con el error: el hecho (grano factura) se une con los tickets (grano ticket).'));
  const main = el('div', 'c4-star');
  const left = el('div', 'c4-col');
  const right = el('div', 'c4-col');
  main.append(left, right);
  const st = status();
  root.append(bar, main, st, limits('Simulación con datos sintéticos; modelo dimensional mínimo (grano, dimensiones, aditividad) como profundización de literatura externa (Kimball & Ross, 2013), no del libro.'));
  const dimBtns = [];
  const medBtns = [];

  // izquierda: estrella estática con botones
  const dimRow = el('div', 'c4-dims');
  DIMS.forEach(([nombre, fk, attrs, filas]) => {
    const b = el('div', 'c4-dim');
    b.append(el('b', null, nombre), el('small', null, `${filas} filas · clave ${fk === 'cliente' ? 'customer_id' : fk === 'plan' ? 'plan_cod' : 'periodo'}`));
    const g = el('div', 'c4-attrs');
    attrs.forEach(at => { const bt = btn(at, () => { S.dim = at; S.error = false; render(); }); bt.dataset.dim = at; dimBtns.push(bt); g.append(bt); });
    b.append(g);
    dimRow.append(b);
  });
  const fact = el('div', 'c4-fact');
  fact.append(el('b', null, E.hecho.nombre), el('small', null, `Grano: una fila por ${E.hecho.grano} · ${E.hecho.filas} filas`));
  const fl = el('ul', 'c4-factcols');
  [['factura', 'identifica el grano', null], ['customer_id', '→ dim_cliente', null], ['periodo', '→ dim_tiempo', null], ['plan_cod', '→ dim_plan', null]].forEach(([c, t]) => { const li = el('li'); li.append(el('code', null, c), el('span', null, t)); fl.append(li); });
  [['valor', 'medida aditiva'], ['precio_lista', 'medida no aditiva']].forEach(([c, t]) => {
    const li = el('li', 'medida');
    const b = btn(c, () => { S.medida = c; S.error = false; render(); });
    b.dataset.medida = c; medBtns.push(b);
    li.append(b, el('span', null, t));
    fl.append(li);
  });
  fact.append(fl);
  left.append(dimRow, el('div', 'c4-fk', '▲ claves foráneas hacia las dimensiones ▲', { 'aria-hidden': 'true' }), fact);

  function gruposMedida(dim) {
    if (S.medida === 'valor') return null;
    const filas = base.map(f => Object.assign({}, f, { valor: precio.get(f.plan_cod) }));
    return C.agregar(filas, { por: [dim] }).grupos;
  }

  function renderConsulta() {
    clear(right);
    const q = E.consultas[S.dim];
    const cab = el('div', 'c4-h', `Consulta: ${S.medida === 'valor' ? 'SUM(valor)' : 'SUM(precio_lista)'} por ${S.dim}`);
    right.append(cab);
    if (S.medida === 'valor') {
      const tot = q.reduce((s, g) => s + g.sum, 0);
      const rows = q.map(g => ({ k: g.clave[S.dim], sum: g.sum, n: g.count_filas, c: g.clientes_distintos }));
      rows.push({ k: 'Total', sum: tot, n: q.reduce((s, g) => s + g.count_filas, 0), c: '—', total: true });
      right.append(tw(`Consulta por ${S.dim}`, table([{ h: S.dim, k: 'k' }, { h: 'SUM(valor)', k: 'sum', cls: 'num' }, { h: 'COUNT(*) facturas', k: 'n', cls: 'num' }, { h: 'Clientes distintos', k: 'c', cls: 'num' }], rows, { rowCls: r => (r.total ? 'r-info' : null) }), 'grow'));
      right.append(el('div', 'c4-aviso', `«valor» es aditiva: se puede sumar entre facturas, clientes, periodos o planes y el total (${num(tot)}) es el mismo por cualquier dimensión. Los clientes distintos no se suman entre grupos.`));
      setStatus(st, `SUM(valor) por ${S.dim}: total ${num(tot)} sobre ${E.hecho.filas} facturas del grano factura.`);
    } else {
      const g = gruposMedida(S.dim);
      const rows = g.map(x => ({ k: x.clave[S.dim], sum: x.sum, mean: x.mean, min: x.min, max: x.max, n: x.count_filas }));
      right.append(tw(`precio_lista por ${S.dim}`, table([{ h: S.dim, k: 'k' }, { h: 'COUNT(*)', k: 'n', cls: 'num' }, { h: 'SUM(precio_lista) ✗', k: 'sum', cls: 'num bad' }, { h: 'AVG', k: 'mean', cls: 'num' }, { h: 'MIN', k: 'min', cls: 'num' }, { h: 'MAX', k: 'max', cls: 'num' }], rows), 'grow'));
      const pl = E.precio_lista_por_plan.map(p => `${p.plan} ${num(p.precio_lista)}`).join(' · ');
      right.append(el('div', 'c4-aviso warn', `«precio_lista» es un atributo del plan, no una cantidad que se acumule: sumarla entre facturas repite el precio de cada plan una vez por factura y no representa nada. Se consulta por plan (${pl}) o se resume con promedio, mínimo o máximo.`));
      setStatus(st, `precio_lista es no aditiva: SUM(precio_lista) por ${S.dim} se muestra marcada como incorrecta; úsala por plan.`, 'warn');
    }
  }
  function renderError() {
    clear(right);
    const r = C.errorGranularidad(D, S.how);
    right.append(el('div', 'c4-h', `Error de grano: hecho (grano factura) ${S.how.toUpperCase()} JOIN tickets (grano ticket) por cliente`));
    const chips = el('div', 'c4-chips');
    chips.append(chip('Filas del hecho', r.filas_hecho), chip('Tickets asignados', r.tickets_asignados), chip('Filas tras unir', r.filas_unidas, 'warn'));
    right.append(chips);
    const segs = r.correcta.map(g => g.clave.segmento);
    const rows = segs.map(s => { const a = r.correcta.find(g => g.clave.segmento === s).sum; const b = (r.erronea.find(g => g.clave.segmento === s) || { sum: 0 }).sum; return { s, a, b, d: b - a }; });
    rows.push({ s: 'Total', a: r.total_correcto, b: r.total_erroneo, d: r.diferencia, total: true });
    right.append(tw('Suma de valor por segmento antes y después del error de grano', table([{ h: 'segmento', k: 's' }, { h: 'Correcta (grano factura)', k: 'a', cls: 'num' }, { h: 'Tras unir con tickets', k: 'b', cls: 'num' }, { h: 'Diferencia', k: 'd', cls: 'num', cellCls: (x, v) => (v !== 0 ? 'bad' : '') }], rows, { rowCls: x => (x.total ? 'r-info' : x.d !== 0 ? 'r-bad' : null) }), 'grow'));
    const mal = rows.filter(x => !x.total && x.d !== 0).map(x => x.s);
    right.append(el('div', 'c4-aviso warn', `Cada factura se repite una vez por cada ticket de su cliente, y SUM(valor) la cuenta de nuevo: ${mal.length ? 'se alteran ' + mal.join(' y ') : 'no cambia ningún segmento con esta unión'}. ${S.how === 'inner' ? 'Con INNER JOIN, además, desaparecen las facturas de clientes sin tickets.' : 'Con LEFT JOIN las facturas sin tickets se conservan, pero las demás se repiten.'} Solución: agregar los tickets al grano cliente antes de unir.`));
    setStatus(st, `Error de grano (${S.how.toUpperCase()}): ${r.filas_hecho} facturas pasan a ${r.filas_unidas} filas; el total pasa de ${num(r.total_correcto)} a ${num(r.total_erroneo)} (${r.diferencia >= 0 ? '+' : ''}${num(r.diferencia)}).`, 'warn');
  }
  function render() {
    toggleSet(dimBtns, b => b.dataset.dim === S.dim && !S.error);
    toggleSet(medBtns, b => b.dataset.medida === S.medida && !S.error);
    bErr.setAttribute('aria-pressed', String(S.error));
    bErr.textContent = S.error ? 'Quitar el error de grano' : 'Aplicar error de grano';
    how.select.disabled = !S.error;
    fact.classList.toggle('err', S.error);
    (S.error ? renderError : renderConsulta)();
  }
  render();
}

/* ═══════════════════════ 5 · Laboratorio de agregación (#aggLab) ═══════════════════════ */

function buildAggLab(root) {
  mount(root, 'c4-agglab');
  const base = C.basesAgregacion(D);
  const COLS = [['periodo', 'periodo'], ['segmento', 'segmento'], ['plan', 'plan'], ['ciudad', 'ciudad']];
  const FN = [['sum', 'SUM(valor)'], ['count_filas', 'COUNT(*)'], ['count_valor', 'COUNT(valor)'], ['mean', 'AVG(valor)'], ['min', 'MIN(valor)'], ['max', 'MAX(valor)'], ['clientes_distintos', 'Clientes distintos']];
  const S = { g1: 'segmento', g2: '', fcol: '', fval: '', der: false, fn: new Set(FN.map(f => f[0])), lang: 'sql', vista: 'res' };
  const valoresDe = col => Array.from(new Set(base.map(f => f[col]))).sort();

  const bar = el('div', 'c4-bar');
  const f1 = field('Agrupar por', 'aggG1', [['', 'sin agrupar'], ...COLS], S.g1, v => { S.g1 = v; if (!v) S.g2 = ''; else if (S.g2 === v) S.g2 = ''; sync(); render(); });
  const f2 = field('y por', 'aggG2', [['', '—']], S.g2, v => { S.g2 = v; render(); });
  const f3 = field('Filtrar', 'aggFCol', [['', 'sin filtro'], ...COLS], S.fcol, v => { S.fcol = v; S.fval = v ? valoresDe(v)[0] : ''; sync(); render(); });
  const f4 = field('=', 'aggFVal', [['', '—']], S.fval, v => { S.fval = v; render(); });
  const bDer = btn('valor_miles = valor / 1000', () => { S.der = !S.der; render(); });
  bDer.id = 'aggDerivada';
  bar.append(f1.wrap, f2.wrap, f3.wrap, f4.wrap, bDer);
  const bar2 = el('div', 'c4-bar c4-fns', null, { role: 'group', 'aria-label': 'Funciones de agregación' });
  bar2.append(el('span', 'c4-hint', 'Funciones:'));
  const fnBtns = FN.map(([k, t]) => {
    const b = btn(t, () => { if (S.fn.has(k)) { if (S.fn.size > 1) S.fn.delete(k); } else S.fn.add(k); render(); });
    b.dataset.fn = k; bar2.append(b); return b;
  });
  const main = el('div', 'c4-agg');
  const left = el('div', 'c4-col');
  const right = el('div', 'c4-col');
  main.append(left, right);
  const st = status();
  root.append(bar, bar2, main, st, limits('Simulación con las 13 facturas válidas del caso sintético (tras la integración); el código se genera para ilustrar la equivalencia y no se ejecuta aquí.'));

  function sync() {
    setOptions(f2.select, [['', '—']].concat(COLS.filter(c => c[0] !== S.g1)), S.g2);
    f2.select.disabled = !S.g1;
    setOptions(f4.select, S.fcol ? valoresDe(S.fcol).map(v => [v, v]) : [['', '—']], S.fval);
    f4.select.disabled = !S.fcol;
  }

  function codigo(op) {
    const c = C.codigoAgregacion(op);
    if (!S.der) return c;
    const sub = t => t.replace(/\bvalor\b/g, 'valor_miles');
    return {
      sql: sub(c.sql).replace('FROM facturas_enriquecidas', 'FROM (SELECT *, ROUND(valor / 1000.0, 2) AS valor_miles\n      FROM facturas_enriquecidas) AS f'),
      pandas: 'facturas_enriquecidas = facturas_enriquecidas.assign(\n    valor_miles=(facturas_enriquecidas["valor"] / 1000).round(2))\n\n' + sub(c.pandas)
    };
  }

  function render() {
    const por = [S.g1, S.g2].filter(Boolean);
    const filtro = S.fcol && S.fval ? { col: S.fcol, valor: S.fval } : null;
    const filas = S.der ? base.map(f => Object.assign({}, f, { valor: f.valor_miles })) : base;
    const dec = S.der ? 2 : 0;
    const r = C.agregar(filas, { por, filtro });
    const med = S.der ? 'valor_miles' : 'valor';
    toggleSet(fnBtns, b => S.fn.has(b.dataset.fn));
    bDer.setAttribute('aria-pressed', String(S.der));

    // columnas
    const cols = por.map(c => ({ h: c, v: g => g.clave[c] }));
    const num_ = (k, d) => ({ h: FN.find(f => f[0] === k)[1].replace('valor', med), v: g => g[k], fmt: x => num(x, d), cls: 'num' });
    FN.forEach(([k]) => {
      if (!S.fn.has(k)) return;
      cols.push(k === 'sum' || k === 'min' || k === 'max' ? num_(k, dec) : k === 'mean' ? num_(k, 2) : num_(k, 0));
    });
    clear(left);
    const tabs = el('div', 'c4-tabs', null, { role: 'group', 'aria-label': 'Vista' });
    const tR = btn('Resultado', () => { S.vista = 'res'; render(); });
    const tD = btn('Contraste: unir con promociones antes de agregar', () => { S.vista = 'dup'; render(); });
    tR.setAttribute('aria-pressed', String(S.vista === 'res'));
    tD.setAttribute('aria-pressed', String(S.vista === 'dup'));
    tabs.append(tR, tD);
    left.append(tabs);

    if (S.vista === 'res') {
      left.append(tw('Resultado de la agregación', table(cols, r.grupos, { empty: 'Ninguna fila cumple el filtro.', rowCls: g => (g.count_filas !== g.count_valor ? 'r-warn' : null) }), 'grow'));
      left.append(explicacion(r, por, med, dec));
      setStatus(st, `${r.grupos.length} grupo(s) sobre ${r.filas_entrada} factura(s)${filtro ? ' con ' + filtro.col + ' = ' + filtro.valor : ''}${por.length ? ', agrupadas por ' + por.join(' y ') : ', sin agrupar'}.`);
    } else {
      const d = C.agregacionDuplicadaPorPromociones(D);
      const rows = d.correcta.map(g => { const x = d.duplicada.find(y => y.clave.segmento === g.clave.segmento); return { s: g.clave.segmento, a: g.sum, b: x ? x.sum : 0 }; });
      rows.push({ s: 'Total', a: d.total_correcto, b: d.total_duplicado, total: true });
      rows.forEach(x => { x.d = x.b - x.a; });
      left.append(tw('Contraste de duplicación por promociones', table([{ h: 'segmento', k: 's' }, { h: 'Suma correcta', k: 'a', cls: 'num' }, { h: 'Tras unir con promociones', k: 'b', cls: 'num' }, { h: 'Diferencia', k: 'd', cls: 'num', cellCls: (x, v) => (v !== 0 ? 'bad' : '') }], rows, { rowCls: x => (x.total ? 'r-info' : x.d !== 0 ? 'r-bad' : null) }), 'grow'));
      const e = el('div', 'c4-aviso warn');
      e.textContent = `Facturas y promociones se relacionan N:M por plan_cod: ${d.filas_antes} facturas pasan a ${d.filas_despues} filas. Con INNER JOIN, las facturas de planes con varias promociones se repiten (suma inflada) y las de planes sin promociones desaparecen: el total pasa de ${num(d.total_correcto)} a ${num(d.total_duplicado)}. Se agrega primero y se une después, o se une al grano correcto.`;
      left.append(e);
      setStatus(st, `Contraste: la suma por segmento cambia de ${num(d.total_correcto)} a ${num(d.total_duplicado)} (${d.diferencia >= 0 ? '+' : ''}${num(d.diferencia)}) al unir con promociones.`, 'warn');
    }

    // código sincronizado
    const code = codigo({ por, filtro });
    clear(right);
    const lg = el('div', 'c4-tabs', null, { role: 'group', 'aria-label': 'Lenguaje del código' });
    const bS = btn('SQL', () => { S.lang = 'sql'; render(); });
    const bP = btn('pandas', () => { S.lang = 'pandas'; render(); });
    bS.setAttribute('aria-pressed', String(S.lang === 'sql'));
    bP.setAttribute('aria-pressed', String(S.lang === 'pandas'));
    lg.append(bS, bP, el('span', 'c4-hint', 'Equivalentes y sincronizados con los controles'));
    right.append(lg, S.lang === 'sql' ? codeBox(code.sql, 'sql', 'SQL', 'GROUP BY', 'Código SQL de la agregación') : codeBox(code.pandas, 'python', 'Python · pandas', 'groupby', 'Código pandas de la agregación'));
  }

  function explicacion(r, por, med, dec) {
    const e = el('div', 'c4-aviso');
    const g = r.grupos.find(x => x.count_filas !== x.count_valor);
    if (!g) {
      e.textContent = 'COUNT(*) cuenta filas; COUNT(valor) cuenta valores no nulos y AVG divide la suma entre COUNT(valor). En los grupos mostrados no hay nulos y ambos conteos coinciden: agrupa por segmento para ver un caso donde difieren.';
      return e;
    }
    const nombre = por.length ? por.map(c => g.clave[c]).join(' / ') : 'todas las facturas';
    const sinNulo = g.count_valor ? num(g.mean, 2) : '∅';
    const alt = g.count_filas ? num(C.redondear(g.sum / g.count_filas, 2), 2) : '∅';
    e.classList.add('warn');
    e.textContent = `En «${nombre}»: COUNT(*) = ${g.count_filas} filas, pero COUNT(${med}) = ${g.count_valor} (hay ${g.count_filas - g.count_valor} sin valor). AVG divide entre COUNT(${med}): ${num(g.sum, dec)} ÷ ${g.count_valor} = ${sinNulo}; si dividiera entre COUNT(*) daría ${alt}. Las filas en ámbar tienen valores nulos.`;
    return e;
  }
  sync();
  render();
}

/* ═══════════════════════ 6 · K-Means (#kmeansSim) ═══════════════════════ */

const GRUPO = [
  { color: '#66d9ef', sym: '●', forma: 'círculo' }, { color: '#fbbf60', sym: '■', forma: 'cuadrado' }, { color: '#57e3a0', sym: '▲', forma: 'triángulo' },
  { color: '#b8a2ff', sym: '◆', forma: 'rombo' }, { color: '#ff8088', sym: '⬟', forma: 'pentágono' }, { color: '#f5f7fa', sym: '⬢', forma: 'hexágono' }
];

function marker(kind, x, y, r, fill) {
  const at = { fill, stroke: '#000', 'stroke-width': '1' };
  const pts = n => Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / n; return `${(x + r * 1.15 * Math.cos(a)).toFixed(2)},${(y + r * 1.15 * Math.sin(a)).toFixed(2)}`; }).join(' ');
  switch (kind) {
    case 0: return sv('circle', Object.assign({ cx: x, cy: y, r }, at));
    case 1: return sv('rect', Object.assign({ x: x - r, y: y - r, width: 2 * r, height: 2 * r }, at));
    case 2: return sv('polygon', Object.assign({ points: pts(3) }, at));
    case 3: return sv('polygon', Object.assign({ points: pts(4) }, at));
    case 4: return sv('polygon', Object.assign({ points: pts(5) }, at));
    default: return sv('polygon', Object.assign({ points: pts(6) }, at));
  }
}

function buildKmeansSim(root) {
  mount(root, 'c4-kmsim');
  const clientes = D.analitica.clientes;
  const vars = D.analitica.variables_clustering;
  const sc = C.escalar(clientes, vars);
  const S = { k: 3, modo: 'dispersos', states: [], idx: 0 };
  const MAXK = 6;
  const nombre = i => clientes[i].cliente;

  const bar = el('div', 'c4-bar');
  const kField = el('label', 'c4-f');
  kField.append(el('span', null, 'K (1–6)'));
  const kIn = el('input', 'c4-k', null, { id: 'kmK', type: 'text', inputmode: 'numeric', autocomplete: 'off', 'aria-describedby': 'kmKErr', size: '4' });
  kIn.value = String(S.k);
  kField.append(kIn);
  const modo = field('Inicialización', 'kmModo', [['dispersos', 'Dispersos'], ['primeros', 'Primeros K puntos']], S.modo, () => aplicar());
  const bApl = btn('Aplicar', () => aplicar(), 'primary');
  const bStep = btn('Paso ▶', () => paso());
  const bBack = btn('◀ Atrás', () => { if (S.idx > 0) { S.idx--; render('Atrás'); } });
  const bRun = btn('Ejecutar hasta converger', () => correr());
  const bReset = btn('⏮ Reiniciar', () => { S.idx = 0; render('Reinicio'); });
  bar.append(kField, modo.wrap, bApl, bStep, bBack, bRun, bReset);
  const err = el('div', 'c4-err', '', { id: 'kmKErr', role: 'alert' });
  const st = status();
  const main = el('div', 'c4-km');
  const plot = el('div', 'c4-plot');
  const side = el('div', 'c4-col');
  main.append(plot, side);
  root.append(bar, err, main, st, limits('Simulación didáctica: 40 clientes sintéticos, dos variables escaladas; no sustituye un análisis de clustering real (el notebook usa scikit-learn).'));
  kIn.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); aplicar(); } });
  modo.select.addEventListener('keydown', () => {});

  function aplicar() {
    const raw = kIn.value.trim();
    const k = raw === '' ? NaN : Number(raw.replace(',', '.'));
    try {
      const est = C.kmeansInit(sc.puntos, k, modo.select.value);
      if (k > MAXK) throw Object.assign(new Error(`En esta simulación K va de 1 a ${MAXK}; con más grupos los símbolos dejan de distinguirse.`), { code: 'K_FUERA_DE_RANGO' });
      S.k = k; S.modo = modo.select.value; S.states = [est]; S.idx = 0;
      err.textContent = ''; kIn.removeAttribute('aria-invalid');
      kIn.value = String(k);
      render('Configuración aplicada');
    } catch (e) {
      kIn.setAttribute('aria-invalid', 'true');
      err.textContent = e.code === 'K_INVALIDO' ? e.message.replace('se recibió NaN', `se recibió «${raw}»`) : e.message;
      setStatus(st, 'Se mantiene la simulación anterior.', 'bad'); // el detalle lo anuncia una sola vez la alerta del campo
    }
  }
  function paso() {
    if (S.idx < S.states.length - 1) S.idx++;
    else { const cur = S.states[S.idx]; if (cur.motivo) return; S.states.push(C.kmeansPaso(cur)); S.idx = S.states.length - 1; }
    render('Paso');
  }
  function correr() {
    let cur = S.states[S.states.length - 1];
    while (!cur.motivo) { cur = C.kmeansPaso(cur); S.states.push(cur); }
    S.idx = S.states.length - 1;
    render('Ejecución completa');
  }

  const W = 520; const H = 384; const ML = 46; const MT = 20; const PW = 444; const PH = 310;
  const px = x => ML + x * PW; const py = y => MT + (1 - y) * PH;

  let animated = false; // los puntos aparecen escalonados solo en el primer dibujo; los pasos no los repiten
  function draw(est) {
    const last = est.historia[est.historia.length - 1] || null;
    const asign = last ? last.asignaciones : null;
    const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'c4-svg', role: 'img', 'aria-label': `Dispersión de ${clientes.length} clientes: ${vars[0]} en el eje x y ${vars[1]} en el eje y, ambos escalados de 0 a 1. ${last ? 'Cada grupo tiene color y forma distintos.' : 'Aún sin asignar a ningún grupo.'}` });
    [0, 0.25, 0.5, 0.75, 1].forEach(t => {
      svg.append(sv('line', { x1: px(t), y1: MT, x2: px(t), y2: MT + PH, class: 'grid' }), sv('line', { x1: ML, y1: py(t), x2: ML + PW, y2: py(t), class: 'grid' }));
      svg.append(sv('text', { x: px(t), y: MT + PH + 15, class: 'tick', 'text-anchor': 'middle' }, String(t).replace('.', ',')), sv('text', { x: ML - 7, y: py(t) + 4, class: 'tick', 'text-anchor': 'end' }, String(t).replace('.', ',')));
    });
    svg.append(sv('rect', { x: ML, y: MT, width: PW, height: PH, class: 'frame', fill: 'none' }));
    svg.append(sv('text', { x: ML + PW / 2, y: H - 4, class: 'axis', 'text-anchor': 'middle' }, `${vars[0]} (escalado 0–1)`));
    svg.append(sv('text', { x: 12, y: MT + PH / 2, class: 'axis', 'text-anchor': 'middle', transform: `rotate(-90 12 ${MT + PH / 2})` }, `${vars[1]} (escalado 0–1)`));
    const anim = !animated;
    animated = true;
    if (anim) svg.classList.add('chart-anim');
    sc.puntos.forEach((p, i) => {
      const g = asign ? asign[i] : -1;
      const m = g < 0 ? sv('circle', { cx: px(p[0]), cy: py(p[1]), r: 4.6, fill: 'none', stroke: '#8b949e', 'stroke-width': '1.4' }) : marker(g % 6, px(p[0]), py(p[1]), 4.8, GRUPO[g % 6].color);
      m.append(sv('title', null, `${nombre(i)} · ${vars[0]} ${clientes[i][vars[0]]} · ${vars[1]} ${clientes[i][vars[1]]}${g >= 0 ? ' · grupo ' + g + ' (' + GRUPO[g % 6].forma + ')' : ''}`));
      m.setAttribute('class', anim ? 'pt anim-pt' : 'pt');
      if (anim) m.style.setProperty('--i', String(Math.min(i, 30)));
      svg.append(m);
    });
    est.centroides.forEach((c, j) => {
      const col = GRUPO[j % 6].color;
      if (last) {
        const a = last.centroides_antes[j];
        if (Math.hypot(a[0] - c[0], a[1] - c[1]) > 1e-9) {
          svg.append(sv('line', { x1: px(a[0]), y1: py(a[1]), x2: px(c[0]), y2: py(c[1]), stroke: col, 'stroke-width': '1.4', 'stroke-dasharray': '4 3', opacity: '.8' }));
          svg.append(sv('circle', { cx: px(a[0]), cy: py(a[1]), r: 5, fill: 'none', stroke: col, 'stroke-width': '1.2', opacity: '.8' }));
        }
      }
      const x = px(c[0]); const y = py(c[1]);
      const halo = sv('path', { d: `M${x - 8},${y - 8}L${x + 8},${y + 8}M${x - 8},${y + 8}L${x + 8},${y - 8}`, stroke: '#000', 'stroke-width': '6', 'stroke-linecap': 'round' });
      const cross = sv('path', { d: `M${x - 8},${y - 8}L${x + 8},${y + 8}M${x - 8},${y + 8}L${x + 8},${y - 8}`, stroke: col, 'stroke-width': '3', 'stroke-linecap': 'round' });
      cross.append(sv('title', null, `Centroide ${j}: (${num(c[0], 3)}; ${num(c[1], 3)})`));
      svg.append(halo, cross, sv('text', { x: x + 11, y: y - 8, class: 'clab', fill: col }, 'c' + j));
    });
    return svg;
  }

  function render(accion) {
    const est = S.states[S.idx];
    const last = est.historia[est.historia.length - 1] || null;
    bStep.disabled = !!est.motivo && S.idx === S.states.length - 1;
    bBack.disabled = S.idx === 0;
    bRun.disabled = !!S.states[S.states.length - 1].motivo && S.idx === S.states.length - 1;
    clear(plot).append(draw(est));

    clear(side);
    // historia
    const rows = est.historia.map(h => ({ it: h.iteracion, inercia: h.inercia, cambio: h.cambio, v: h.vacios.length, e: h.empates.length }));
    side.append(tw('Inercia por iteración', table([
      { h: 'Iter.', k: 'it' }, { h: 'Inercia', k: 'inercia', fmt: x => num(x, 6), cls: 'num' }, { h: 'Cambió asignación', v: r => (r.cambio ? 'sí' : 'no') }, { h: 'Vacíos', k: 'v' }, { h: 'Empates', k: 'e' }
    ], rows, { empty: 'Aún no hay iteraciones: pulsa «Paso».', rowCls: (r, i) => (i === rows.length - 1 ? 'r-info' : null) }), 'km-hist'));
    // grupos
    const tam = new Array(est.k).fill(0);
    if (last) last.asignaciones.forEach(a => { tam[a]++; });
    const grows = est.centroides.map((c, j) => ({ j, n: last ? tam[j] : '—', c, o: c.map((v, d) => sc.minimos[d] + v * (sc.maximos[d] - sc.minimos[d])) }));
    side.append(tw('Grupos y centroides', table([
      { h: 'Grupo', v: r => `${GRUPO[r.j % 6].sym} c${r.j} (${GRUPO[r.j % 6].forma})`, cellCls: () => 'sym' },
      { h: 'Puntos', k: 'n', cls: 'num' },
      { h: 'Centroide (0–1)', v: r => `(${num(r.c[0], 3)}; ${num(r.c[1], 3)})` },
      { h: 'En unidades originales', v: r => `consumo ${num(r.o[0], 1)} · tickets ${num(r.o[1], 1)}` }
    ], grows, { rowCls: (r) => (last && last.vacios.indexOf(r.j) >= 0 ? 'r-warn' : null) }), 'km-groups'));
    // casos especiales
    const casos = el('div', 'c4-aviso' + (last && (last.vacios.length || last.empates.length) ? ' warn' : ''));
    const partes = [];
    if (last) {
      last.vacios.forEach(v => partes.push(`El grupo c${v} quedó vacío: conserva su centroide anterior.`));
      last.empates.slice(0, 3).forEach(e => partes.push(`Empate: ${nombre(e.punto)} equidista de ${e.centroides.map(c => 'c' + c).join(' y ')}; se asigna a c${Math.min.apply(null, e.centroides)} (menor índice).`));
      if (last.empates.length > 3) partes.push(`…y ${last.empates.length - 3} empates más.`);
    }
    casos.textContent = partes.length ? partes.join(' ') : 'Grupos vacíos y empates: ninguno en esta iteración.';
    side.append(casos);
    // políticas
    const pol = D.politicas.kmeans;
    const leg = panel('Políticas', 'c4-leg');
    const ul = el('ul');
    [`Escalamiento: ${pol.escalamiento}`, `Empate: ${pol.empate}`, `Grupo vacío: ${pol.grupo_vacio}`, `Convergencia: ${pol.convergencia} (máx. ${C.MAX_ITER} iteraciones)`].forEach(t => ul.append(el('li', null, t)));
    leg.append(ul);
    side.append(leg);

    // estado
    let txt;
    if (!last) txt = `Iteración 0 · K = ${est.k} (${S.modo === 'dispersos' ? 'dispersos' : 'primeros K puntos'}): centroides iniciales en ${est.indices.map(nombre).join(', ')}. Pulsa «Paso» para asignar y actualizar.`;
    else {
      const t = tam.join('/');
      txt = `Iteración ${last.iteracion}: inercia ${num(last.inercia, 6)}; tamaños ${t}.`;
      if (est.convergio) txt += ` Convergió: las asignaciones ya no cambian. Inercia final ${num(last.inercia, 6)}.`;
      else if (est.motivo === 'max_iter') txt += ` Se detuvo en el máximo de ${C.MAX_ITER} iteraciones sin estabilizarse.`;
    }
    setStatus(st, (accion ? accion + '. ' : '') + txt, est.convergio ? 'ok' : '');
  }

  S.states = [C.kmeansInit(sc.puntos, S.k, S.modo)];
  render('');
}

/* ═══════════════════════ 7 · Árbol de decisión (#treeSim) ═══════════════════════ */

function buildTreeSim(root) {
  mount(root, 'c4-treesim');
  const filas = D.analitica.clientes;
  const vars = D.analitica.variables_clasificacion;
  const obj = D.analitica.objetivo;
  const MAXP = 2;
  const S = { nivel: 0 };
  const completo = C.entrenarArbol(filas, vars, obj, { profundidadMaxima: MAXP });
  const NOM = { 0: 'permanece', 1: 'abandona' };
  const g4 = v => num(v, 4);
  const um = u => String(u).replace('.', ',');

  // posiciones estables (a partir del árbol completo); clave = ruta
  const POS = {};
  (function colocar(n, ruta, profundidad, ctx) {
    if (n.hoja) { POS[ruta] = { x: ctx.slot * 182 + 91, y: 8 + profundidad * 104 }; ctx.slot++; return POS[ruta].x; }
    const xi = colocar(n.izq, ruta + 'i', profundidad + 1, ctx);
    const xd = colocar(n.der, ruta + 'd', profundidad + 1, ctx);
    POS[ruta] = { x: (xi + xd) / 2, y: 8 + profundidad * 104 };
    return POS[ruta].x;
  })(completo, 'r', 0, { slot: 0 });
  const ancho = Math.max.apply(null, Object.keys(POS).map(k => POS[k].x)) + 91;

  const bar = el('div', 'c4-bar');
  const bReset = btn('⏮ Reiniciar', () => { S.nivel = 0; render('Reinicio'); });
  const bBack = btn('◀ Quitar nivel', () => { if (S.nivel > 0) { S.nivel--; render('Nivel quitado'); } });
  const bNext = btn('Construir siguiente nivel ▶', () => { if (S.nivel < MAXP) { S.nivel++; render('Nivel construido'); } }, 'primary');
  const lvl = el('span', 'c4-count');
  const rot = el('span', 'c4-badge neutral', 'Árbol didáctico (CART con Gini, profundidad 2); el notebook entrena el modelo real con scikit-learn');
  bar.append(bReset, bBack, bNext, lvl, rot);
  const main = el('div', 'c4-tree');
  const left = el('div', 'c4-col');
  const right = el('div', 'c4-col');
  main.append(left, right);
  const st = status();
  root.append(bar, main, st, limits(`Datos sintéticos: ${D.analitica.clientes.length} clientes, partición fija (entrenamiento / prueba); simulación didáctica. Accuracy de clasificación no es la dimensión de calidad «Accuracy» de la Clase 03.`));

  function nodoSvg(svg, n, ruta) {
    const p = POS[ruta];
    const w = 168; const h = 66;
    const g = sv('g', { class: 'nodo ' + (n.hoja ? 'hoja c' + n.clase : 'int') });
    g.append(sv('rect', { x: p.x - w / 2, y: p.y, width: w, height: h, rx: 7 }));
    const l1 = n.hoja ? `${n.profundidad < MAXP && completo && !esFinal(n, ruta) ? 'Hoja provisional' : 'Hoja'}: ${NOM[n.clase]}` : `${n.variable} ≤ ${um(n.umbral)}`;
    g.append(sv('text', { x: p.x, y: p.y + 19, class: 't1', 'text-anchor': 'middle' }, l1));
    g.append(sv('text', { x: p.x, y: p.y + 37, class: 't2', 'text-anchor': 'middle' }, `n = ${n.muestras} · Gini ${g4(n.gini)}`));
    g.append(sv('text', { x: p.x, y: p.y + 55, class: 't3', 'text-anchor': 'middle' }, `permanece ${n.conteos[0] || 0} · abandona ${n.conteos[1] || 0}`));
    svg.append(g);
    if (!n.hoja) {
      [['i', n.izq, `sí (≤ ${um(n.umbral)})`], ['d', n.der, `no (> ${um(n.umbral)})`]].forEach(([s, hijo, et]) => {
        const q = POS[ruta + s];
        const x1 = p.x; const y1 = p.y + h; const x2 = q.x; const y2 = q.y;
        svg.insertBefore(sv('line', { x1, y1, x2, y2, class: 'arista' }), svg.firstChild);
        svg.append(sv('text', { x: (x1 + x2) / 2 + (s === 'i' ? -6 : 6), y: (y1 + y2) / 2 + 4, class: 'et', 'text-anchor': s === 'i' ? 'end' : 'start' }, et));
        nodoSvg(svg, hijo, ruta + s);
      });
    }
  }
  /** ¿La hoja del árbol parcial sigue siendo hoja en el árbol completo? */
  function esFinal(n, ruta) {
    let c = completo;
    for (const s of ruta.slice(1)) c = s === 'i' ? c.izq : c.der;
    return c.hoja;
  }
  const describir = (n, ruta, sangria, out) => {
    out.push(`${'· '.repeat(sangria)}${n.hoja ? 'Hoja: ' + NOM[n.clase] : n.variable + ' ≤ ' + um(n.umbral)}, ${n.muestras} muestras, Gini ${g4(n.gini)}, permanece ${n.conteos[0] || 0}, abandona ${n.conteos[1] || 0}`);
    if (!n.hoja) { describir(n.izq, ruta + 'i', sangria + 1, out); describir(n.der, ruta + 'd', sangria + 1, out); }
  };
  const evalua = (arbol, conj) => {
    const f = filas.filter(x => x.conjunto === conj);
    const pred = f.map(x => C.predecir(arbol, x));
    return { f, pred, m: C.metricas(f.map(x => x[obj]), pred) };
  };
  function matriz(titulo, m) {
    const p = panel(titulo, 'c4-conf');
    const t = el('table', 'c4-t c4-cm');
    t.setAttribute('aria-label', 'Matriz de confusión · ' + titulo);
    const th = (txt, cls) => { const e = el('th', cls, txt); e.scope = 'col'; return e; };
    const hr = el('tr'); hr.append(el('th'), th('Pred. perm.'), th('Pred. aband.'));
    const hd = el('thead'); hd.append(hr); t.append(hd);
    const tb = el('tbody');
    const fila = (lab, a, b) => { const tr = el('tr'); const h = el('th', null, lab); h.scope = 'row'; tr.append(h, a, b); return tr; };
    const cel = (sigla, v, bad) => el('td', 'num' + (bad && v ? ' bad' : ' ok'), `${sigla} ${v}`);
    tb.append(fila('Real permanece', cel('VN', m.vn, false), cel('FP', m.fp, true)), fila('Real abandona', cel('FN', m.fn, true), cel('VP', m.vp, false)));
    t.append(tb);
    p.append(t);
    p.append(el('div', 'c4-metrics', `Accuracy ${pctTxt(C.pct(m.vp + m.vn, m.n))} · Precision ${pctTxt(C.pct(m.vp, m.vp + m.fp))} · Recall ${pctTxt(C.pct(m.vp, m.vp + m.fn))}`));
    return p;
  }

  function render(accion) {
    const arbol = C.entrenarArbol(filas, vars, obj, { profundidadMaxima: S.nivel });
    const ent = evalua(arbol, 'entrenamiento');
    const pru = evalua(arbol, 'prueba');
    bBack.disabled = S.nivel === 0;
    bNext.disabled = S.nivel === MAXP;
    lvl.textContent = `Profundidad ${S.nivel} de ${MAXP}`;

    clear(left);
    const svg = sv('svg', { viewBox: `0 0 ${ancho} ${8 + (MAXP + 1) * 104 - 28}`, class: 'c4-svg', role: 'img', 'aria-label': `Árbol de decisión de profundidad ${S.nivel}, entrenado con ${ent.f.length} clientes de entrenamiento.` });
    nodoSvg(svg, arbol, 'r');
    const desc = []; describir(arbol, 'r', 0, desc);
    const dl = el('ul', 'c4-sr'); desc.forEach(t => dl.append(el('li', null, t)));
    left.append(el('div', 'c4-h', `Árbol entrenado con ${ent.f.length} clientes de entrenamiento (Gini; división = menor impureza ponderada)`), el('div', 'c4-treewrap', null), dl);
    left.querySelector('.c4-treewrap').append(svg);
    const pista = S.nivel === 0 ? 'Solo la raíz: sin dividir, todos se predicen con la clase mayoritaria.' : S.nivel < MAXP ? 'Las hojas provisionales se vuelven a dividir en el siguiente nivel si reduce la impureza.' : 'Árbol completo: las hojas ya no se dividen (profundidad máxima o nodo puro).';
    left.append(el('div', 'c4-aviso', pista + ' Positivo = abandona.'));

    clear(right);
    const mats = el('div', 'c4-mats');
    mats.append(matriz(`Entrenamiento (${ent.m.n})`, ent.m), matriz(`Prueba (${pru.m.n})`, pru.m));
    right.append(mats);
    const rows = pru.f.map((x, i) => ({ x, p: pru.pred[i] }));
    const res = r => (r.p === 1 ? (r.x[obj] === 1 ? 'VP' : 'FP') : (r.x[obj] === 1 ? 'FN' : 'VN'));
    right.append(el('div', 'c4-h', `Conjunto de prueba (${rows.length}): predicción del árbol`));
    right.append(tw('Tabla de prueba con predicción', table([
      { h: 'Cliente', v: r => r.x.cliente }, { h: 'tickets_6m', v: r => r.x.tickets_6m, cls: 'num' }, { h: 'meses_antig.', v: r => r.x.meses_antiguedad, cls: 'num' }, { h: 'pagos_tard.', v: r => r.x.pagos_tardios, cls: 'num' },
      { h: 'Real', v: r => NOM[r.x[obj]] }, { h: 'Predicción', v: r => NOM[r.p] }, { h: 'Resultado', v: res, cellCls: (r, v) => (v === 'FP' || v === 'FN' ? 'bad' : 'ok') }
    ], rows, { rowCls: r => (res(r) === 'FP' || res(r) === 'FN' ? 'r-warn' : null) }), 'grow'));
    const mt = pru.m;
    setStatus(st, `${accion ? accion + '. ' : ''}Profundidad ${S.nivel}: entrenamiento accuracy ${pctTxt(C.pct(ent.m.vp + ent.m.vn, ent.m.n))}; prueba VP ${mt.vp}, FP ${mt.fp}, FN ${mt.fn}, VN ${mt.vn}, accuracy ${pctTxt(C.pct(mt.vp + mt.vn, mt.n))}, precision ${pctTxt(C.pct(mt.vp, mt.vp + mt.fp))}, recall ${pctTxt(C.pct(mt.vp, mt.vp + mt.fn))}.`);
  }
  render('');
}

/* ───────────────────────── Descanso (10 min), como en la Clase 03 ───────────────────────── */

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
  const mensajeFalta = r => { r.textContent = 'No se pudo cargar el motor de cálculo de la Clase 04 (integracion-motor.js o datos.js).'; r.className = 'c4s c4-err'; };
  // Montaje perezoso (Fase 4, OPT-05): AcademicSimulationHost construye cada simulación al visitar su
  // diapositiva y llama a suspend al salir o al ocultar la pestaña (se detiene la reproducción; el estado se conserva).
  const Host = window.AcademicSimulationHost;
  // Solo el laboratorio de integración reproduce automáticamente; las demás no tienen animación propia.
  [['joinSim', buildJoinSim], ['integrationLab', buildIntegrationLab, stopAll], ['archSim', buildArchSim], ['starSim', buildStarSim], ['aggLab', buildAggLab], ['kmeansSim', buildKmeansSim], ['treeSim', buildTreeSim]].forEach(([id, fn, suspend]) => {
    Host.register(id, {
      init(r) { if (!C || !D) { mensajeFalta(r); return; } fn(r); },
      suspend: suspend ? () => suspend() : undefined
    });
  });
  if ($('timerStart') && $('timerReset') && $('timerDisplay') && $('timerFill')) bindTimer();
}
bind();

// El temporizador de descanso sigue corriendo al cambiar de diapositiva (como en las clases 01 a 03).
window.AcademicSimulations = { stop() { stopAll(); } };
})();
