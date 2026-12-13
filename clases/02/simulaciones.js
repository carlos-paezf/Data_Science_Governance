/*
 * Clase 02 · simulaciones de las diapositivas: ETL vs. ELT, laboratorio de transformación,
 * consultas sobre el conjunto ajustado y caso de gobernanza con roles, más el temporizador de descanso
 * y los valores calculados de las diapositivas 11, 16 y 27.
 * Todo resultado se calcula a partir de los datos sintéticos declarados aquí; no se ejecuta código del visitante.
 * Depende de AcademicCode (código con formato de editor).
 */
(function () {
'use strict';

const $ = id => document.getElementById(id);
const esc = s => AcademicCode.escape(String(s));
const codeRow = (line, lang, on, idx) => AcademicCode.rows(line, lang, on ? idx : -1, idx);
const fmt1 = n => n.toFixed(1).replace('.', ',');
const pct = (a, b) => (b ? `${fmt1((100 * a) / b)} %` : '—');
const num3 = n => String(+n.toFixed(3));
const isMiss = v => v === null || v === undefined || (typeof v === 'number' && Number.isNaN(v));
const NUM_RE = /^[+-]?(\d+\.?\d*|\.\d+)$/;
const toNum = v => {
  if (isMiss(v)) return null;
  if (typeof v === 'number') return v;
  const s = v.trim();
  return NUM_RE.test(s) ? Number(s) : null;
};
const strip = v => (isMiss(v) ? null : v.trim());
const cap = v => (isMiss(v) ? null : v.charAt(0).toUpperCase() + v.slice(1).toLowerCase());
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const mapLower = dict => v => {
  if (isMiss(v)) return null;
  const k = v.toLowerCase();
  return own(dict, k) ? dict[k] : null;
};
const GENERO = { f: 'Female', female: 'Female', male: 'Male' };
const CONTRATO = { 'month-to-month': 'Month-to-month', 'month to month': 'Month-to-month', 'one year': 'One year', 'two year': 'Two year' };
const same = (a, b) => (isMiss(a) && isMiss(b)) || a === b;
const list = items => (items.length ? items.join(', ') : 'ninguno');

/* ───────────────────────── Laboratorio de transformación ───────────────────────── */

const RAW = {
  customerID: ['C01', 'C02', 'C03', 'C03', 'C04', 'C05', 'C06', 'C07', 'C08', 'C09'],
  gender: ['Female', 'male ', 'Male', 'Male', 'F', 'Female', 'female', 'Male', null, 'Male'],
  Contract: ['Month-to-month', 'One year', 'month-to-month', 'month-to-month', 'Two year', 'Month-to-month ', 'One year', 'Two year', 'Month-to-month', 'month to month'],
  tenure: [1, 34, 2, 2, 45, 8, 22, -3, 10, 0],
  MonthlyCharges: ['29.85', '56.95', '53.85', '53.85', '42.30', '70.70', ' 89.10', '99.65', 'abc', '20.25'],
  TotalCharges: ['29.85', '1889.5', '108.15', '108.15', '1840.75', '', '1949.4', '820.5', '301.9', ' '],
  Churn: ['No', 'No', 'Yes', 'Yes', 'No', 'Yes', 'no', 'No', 'Yes', 'No']
};
const COLS = Object.keys(RAW);
const CATS = ['gender', 'Contract', 'Churn'];
const TEXT_COLS = ['gender', 'Contract', 'MonthlyCharges', 'TotalCharges', 'Churn'];
const RAWROWS = RAW.customerID.map((_, i) => {
  const r = { _id: i };
  COLS.forEach(c => { r[c] = RAW[c][i]; });
  return r;
});
const mapCol = (rows, c, f) => rows.map(r => ({ ...r, [c]: f(r[c]) }));
const rowKey = r => JSON.stringify(COLS.map(c => (isMiss(r[c]) ? null : r[c])));

const CODE = [
  'df = raw.copy()  # el crudo no se modifica',
  'for c in ["gender", "Contract", "MonthlyCharges", "TotalCharges", "Churn"]:',
  '    df[c] = df[c].str.strip()',
  'GENERO = {"f": "Female", "female": "Female", "male": "Male"}',
  'CONTRATO = {"month-to-month": "Month-to-month",',
  '            "month to month": "Month-to-month",',
  '            "one year": "One year", "two year": "Two year"}',
  'df["gender"] = df["gender"].str.lower().map(GENERO)',
  'df["Contract"] = df["Contract"].str.lower().map(CONTRATO)',
  'df["Churn"] = df["Churn"].str.capitalize()',
  'for c in ["MonthlyCharges", "TotalCharges"]:',
  '    df[c] = pd.to_numeric(df[c], errors="coerce")',
  'df["tenure"] = df["tenure"].where(df["tenure"] >= 0)',
  'df.isna().sum()',
  'sin_cobro = df["TotalCharges"].isna() & df["tenure"].eq(0)',
  'df.loc[sin_cobro, "TotalCharges"] = 0',
  'df.duplicated().sum()',
  'df = df.drop_duplicates()'
];

const STEPS = [
  { title: 'Copia de trabajo', lines: [0, 0], fn: rows => rows.map(r => ({ ...r })) },
  { title: 'Quitar espacios', lines: [1, 2], fn: rows => TEXT_COLS.reduce((acc, c) => mapCol(acc, c, strip), rows) },
  { title: 'Normalizar categorías', lines: [3, 9], fn: rows => mapCol(mapCol(mapCol(rows, 'gender', mapLower(GENERO)), 'Contract', mapLower(CONTRATO)), 'Churn', cap) },
  { title: 'Convertir a número', lines: [10, 11], fn: rows => mapCol(mapCol(rows, 'MonthlyCharges', toNum), 'TotalCharges', toNum) },
  { title: 'Invalidar tenure negativo', lines: [12, 12], fn: rows => mapCol(rows, 'tenure', v => (isMiss(v) || v < 0 ? null : v)) },
  { title: 'Contar faltantes', lines: [13, 13], fn: rows => rows },
  { title: 'Tratar faltantes', lines: [14, 15], fn: rows => rows.map(r => (isMiss(r.TotalCharges) && r.tenure === 0 ? { ...r, TotalCharges: 0 } : r)) },
  { title: 'Detectar duplicados', lines: [16, 16], fn: rows => rows },
  { title: 'Eliminar duplicados', lines: [17, 17], fn: rows => { const seen = new Set(); return rows.filter(r => { const k = rowKey(r); if (seen.has(k)) return false; seen.add(k); return true; }); } }
];
const LAST = STEPS.length - 1;
const STATES = [RAWROWS];
for (let k = 1; k <= LAST; k++) STATES.push(STEPS[k].fn(STATES[k - 1]));

function metrics(rows) {
  const nulls = {}, distinct = {}, invalid = {};
  COLS.forEach(c => { nulls[c] = rows.filter(r => isMiss(r[c])).length; });
  CATS.forEach(c => { distinct[c] = new Set(rows.map(r => r[c]).filter(v => !isMiss(v))).size; });
  ['MonthlyCharges', 'TotalCharges'].forEach(c => { invalid[c] = rows.filter(r => typeof r[c] === 'string' && toNum(r[c]) === null).length; });
  invalid.tenure = rows.filter(r => typeof r.tenure === 'number' && r.tenure < 0).length;
  const seen = new Set();
  const dupIds = [];
  rows.forEach(r => { const k = rowKey(r); if (seen.has(k)) dupIds.push(r._id); else seen.add(k); });
  const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
  return { rows: rows.length, dup: dupIds.length, dupIds, nulls, distinct, invalid, nullTotal: sum(nulls), invalidTotal: sum(invalid), distinctTotal: sum(distinct) };
}
const M = STATES.map(metrics);
const idOf = r => RAW.customerID[r._id];

function diffCells(prev, cur) {
  const byId = new Map(prev.map(r => [r._id, r]));
  const out = [];
  cur.forEach(r => {
    const p = byId.get(r._id);
    if (!p) return;
    COLS.forEach(c => { if (!same(p[c], r[c])) out.push({ id: r._id, col: c, from: p[c], to: r[c] }); });
  });
  return out;
}
const countBy = (cells, f = c => c.col) => {
  const o = {};
  cells.forEach(c => { const k = f(c); o[k] = (o[k] || 0) + 1; });
  return Object.entries(o).map(([k, v]) => `${k} ${v}`);
};

function logEntry(k) {
  const prev = STATES[k - 1] || null, cur = STATES[k];
  const mp = M[k - 1] || null, mc = M[k];
  const cells = prev ? diffCells(prev, cur) : [];
  const t = STEPS[k].title;
  let detail = '', why = '';
  if (k === 0) {
    detail = `${mc.rows} filas × ${COLS.length} columnas copiadas.`;
    why = 'Trazabilidad: el crudo permanece intacto y siempre se puede volver a él.';
  } else if (k === 1) {
    detail = `str.strip() en ${TEXT_COLS.length} columnas de texto: ${cells.length} celdas modificadas (${list(countBy(cells))}).`;
    why = 'Los espacios sobrantes separan «Month-to-month » de «Month-to-month» y bloquean la conversión numérica.';
  } else if (k === 2) {
    const lost = cells.filter(c => isMiss(c.to) && !isMiss(c.from)).length;
    detail = `${cells.length} celdas modificadas. Categorías distintas: ${mp.distinctTotal} → ${mc.distinctTotal} (gender ${mp.distinct.gender}→${mc.distinct.gender}, Contract ${mp.distinct.Contract}→${mc.distinct.Contract}, Churn ${mp.distinct.Churn}→${mc.distinct.Churn}). Valores sin regla de mapeo: ${lost}.`;
    why = 'Una categoría se escribe de una sola forma para poder agruparla; lo que no tenga regla quedaría NaN y se revisa.';
  } else if (k === 3) {
    const conv = cells.filter(c => typeof c.from === 'string' && !isMiss(c.to)).length;
    const nn = cells.filter(c => isMiss(c.to));
    detail = `${conv} valores de texto pasan a número. ${nn.length} no convertibles → NaN (${list(countBy(nn))}; filas ${nn.map(c => RAW.customerID[c.id]).join(', ')}).`;
    why = 'errors="coerce" no inventa valores: marca como NaN lo que no es un número, para decidir después.';
  } else if (k === 4) {
    detail = `${cells.length} valor de tenure menor que 0 → NaN (fila ${cells.map(c => RAW.customerID[c.id]).join(', ')}); la fila se conserva (${mc.rows} filas).`;
    why = 'Una antigüedad negativa es inválida, pero el resto de la fila sigue siendo útil: se invalida la celda, no la fila.';
  } else if (k === 5) {
    const per = COLS.filter(c => mc.nulls[c] > 0).map(c => `${c} ${mc.nulls[c]}`);
    detail = `isna().sum(): ${mc.nullTotal} celdas nulas (${list(per)}). Diagnóstico: no modifica datos.`;
    why = 'Antes de tratar un faltante se cuenta y se localiza; hay filas con más de un faltante.';
  } else if (k === 6) {
    const rest = [];
    cur.forEach(r => COLS.forEach(c => { if (isMiss(r[c])) rest.push(`${idOf(r)} ${c}`); }));
    detail = `${cells.length} valor de TotalCharges → 0 (fila ${cells.map(c => RAW.customerID[c.id]).join(', ')}: tenure = 0, aún sin facturación). Quedan ${rest.length} NaN sin imputar: ${list(rest)}.`;
    why = 'Solo se aplica la regla de negocio documentada; el resto se deja NaN, porque imputar sin criterio inventaría datos.';
  } else if (k === 7) {
    detail = `duplicated().sum(): ${mc.dup} fila duplicada exacta (customerID ${mc.dupIds.map(i => RAW.customerID[i]).join(', ') || '—'}). Diagnóstico: aún no se elimina.`;
    why = 'Mismo identificador y mismos valores en todas las columnas: es una repetición del registro, no otro cliente.';
  } else {
    detail = `drop_duplicates(): filas ${mp.rows} → ${mc.rows}; se conserva la primera aparición.`;
    why = 'Registros idénticos no aportan información; la eliminación queda registrada y reversible desde el crudo.';
  }
  return { title: t, detail, why };
}

function showCell(v, k) {
  if (isMiss(v)) return k === 0 ? 'None' : 'NaN';
  if (typeof v === 'string') return v !== v.trim() || v === '' ? `"${v}"` : v;
  return String(v);
}

let labStep = 0;

function renderLab() {
  const k = labStep;
  const cur = STATES[k], prev = k > 0 ? STATES[k - 1] : null, m = M[k], m0 = M[0];
  const changed = new Map();
  if (prev) diffCells(prev, cur).forEach(c => changed.set(`${c.id}|${c.col}`, c));
  const dupSet = new Set(k === 7 ? m.dupIds : []);
  const curIds = new Set(cur.map(r => r._id));
  const shown = k === LAST ? prev : cur;
  let html = '<table><thead><tr>' + COLS.map(c => `<th scope="col">${c}</th>`).join('') + '</tr></thead><tbody>';
  shown.forEach(r => {
    const gone = !curIds.has(r._id);
    html += `<tr${gone ? ' class="gone" style="opacity:.45;text-decoration:line-through"' : ''}>` + COLS.map(c => {
      const v = r[c];
      let cls = '';
      if (gone) cls = 'dup';
      else if (changed.has(`${r._id}|${c}`)) cls = isMiss(v) ? 'na' : 'chg';
      else if (k === 5 && isMiss(v)) cls = 'na';
      else if (dupSet.has(r._id)) cls = 'dup';
      return `<td${cls ? ` class="${cls}"` : ''}>${esc(showCell(v, k))}</td>`;
    }).join('') + '</tr>';
  });
  html += '</tbody><tfoot>';
  const foot = (label, f) => `<tr><td>${label}</td>` + COLS.slice(1).map(c => `<td>${f(c)}</td>`).join('') + '</tr>';
  html += foot('nulos', c => m.nulls[c]);
  html += foot('distintas', c => (CATS.includes(c) ? m.distinct[c] : '·'));
  html += foot('inválidos', c => (own(m.invalid, c) ? m.invalid[c] : '·'));
  $('labTable').innerHTML = html + '</tfoot></table>';
  $('labTable').setAttribute('role', 'region');
  $('labTable').setAttribute('aria-label', `Tabla en el paso ${k}: ${m.rows} filas`);

  const item = (label, a, b) => `<div>${label}<b>${k === 0 ? a : `${a} → ${b}`}</b></div>`;
  $('labMetrics').innerHTML = item('Filas', m0.rows, m.rows) + item('Duplicados exactos', m0.dup, m.dup) + item('Celdas nulas', m0.nullTotal, m.nullTotal) + item('Valores inválidos', m0.invalidTotal, m.invalidTotal) + item('Categorías distintas', m0.distinctTotal, m.distinctTotal);

  const [a, b] = STEPS[k].lines;
  let from = a, to = b;
  if (b - a < 5) { from = Math.max(0, a - 1); to = Math.min(CODE.length - 1, b + 1); }
  const lines = CODE.slice(from, to + 1).map((l, i) => codeRow(l, 'python', from + i >= a && from + i <= b, from + i)).join('');
  $('labCode').innerHTML = `<div class="code-label"><span>Python · Pandas</span><span class="editor-status">${k === 0 ? 'Estado inicial' : `Paso ${k}: ${esc(STEPS[k].title)}`}</span></div><pre class="editor-code" tabindex="0" aria-label="Código Pandas del paso ${k}">${lines}</pre>`;

  const log = $('labLog');
  while (log.children.length > k + 1) log.lastElementChild.remove();
  while (log.children.length < k + 1) {
    const i = log.children.length;
    const e = logEntry(i);
    const div = document.createElement('div');
    div.className = 'lg';
    div.innerHTML = `<b>${i === 0 ? '0' : i}. ${esc(e.title)}</b> ${esc(e.detail)}<span class="why">Por qué: ${esc(e.why)}</span>`;
    log.append(div);
  }
  [...log.children].forEach((c, i) => c.classList.toggle('cur', i === k));
  log.scrollTop = log.scrollHeight;

  $('labCount').textContent = `Paso ${k} / ${LAST}`;
  $('labPrev').disabled = k === 0;
  $('labNext').disabled = k === LAST;
  $('labAll').disabled = k === LAST;
}
const labGo = k => { labStep = Math.max(0, Math.min(LAST, k)); renderLab(); };

/* Conjunto ajustado: resultado del laboratorio (9 filas) que consumen las consultas. */
const ADJ = STATES[LAST].map(r => { const o = {}; COLS.forEach(c => { o[c] = isMiss(r[c]) ? null : r[c]; }); return o; });

/* ───────────────────────── ETL vs. ELT ───────────────────────── */

const EE_RAW = [
  { id: 'C11', contrato: 'month to month ', cargo: '29.85' },
  { id: 'C12', contrato: 'One year', cargo: ' 56.95' },
  { id: 'C13', contrato: 'two year', cargo: 'abc' },
  { id: 'C14', contrato: 'Month-to-month', cargo: '70.70 ' },
  { id: 'C15', contrato: 'one year ', cargo: '42.30' },
  { id: 'C16', contrato: 'Two year', cargo: '89.10' }
];
const eeTransform = rows => rows.map(r => ({ id: r.id, contrato: mapLower(CONTRATO)(strip(r.contrato)), cargo: toNum(r.cargo) }));
const EE_TR = eeTransform(EE_RAW);
const EE_TR_CANON = v => mapLower(CONTRATO)(strip(v));
const EE_FIELDS = ['contrato', 'cargo'];
const eeChanged = EE_RAW.reduce((n, r, i) => n + EE_FIELDS.filter(f => !same(r[f], EE_TR[i][f])).length, 0);
/* Celdas con espacios o etiqueta no estándar (contrato: tras quitar espacios no coincide con la forma canónica; cargo: espacios sobrantes). */
const eeLabel = EE_RAW.reduce((n, r) => n + (r.contrato !== EE_TR_CANON(r.contrato) ? 1 : 0) + (r.cargo !== r.cargo.trim() ? 1 : 0), 0);
/* Conversiones de tipo: cargos de texto que pasan a número. */
const eeConv = EE_TR.filter((r, k) => typeof EE_RAW[k].cargo === 'string' && typeof r.cargo === 'number').length;
const eeInvalid = EE_TR.filter(r => r.cargo === null).length;
const EE_N = EE_RAW.length;
const eeEqual = JSON.stringify(EE_TR) === JSON.stringify(eeTransform(EE_RAW));
const EE_STAGES = {
  etl: [
    { name: 'Fuente', where: 'Sistema de origen', data: 'raw', holds: `Crudo: ${EE_N} registros` },
    { name: 'Extracción', where: 'Área de preparación (concepto de literatura externa)', data: 'raw', holds: `Copia cruda: ${EE_N}` },
    { name: 'Transformación', where: 'Aquí, en el área de preparación', data: 'tr', tx: true, holds: `Transformados: ${EE_N} · ${eeChanged} celdas modificadas · ${eeInvalid} NaN` },
    { name: 'Carga', where: 'Del área de preparación al destino', data: 'tr', holds: `Cargados: ${EE_N} ya transformados` },
    { name: 'Destino', where: 'Destino', data: 'tr', holds: `Transformados: ${EE_N} · Crudo: 0 (queda en la fuente)` }
  ],
  elt: [
    { name: 'Fuente', where: 'Sistema de origen', data: 'raw', holds: `Crudo: ${EE_N} registros` },
    { name: 'Extracción', where: 'Área de preparación', data: 'raw', holds: `Copia cruda: ${EE_N}` },
    { name: 'Carga', where: 'Destino (zona cruda)', data: 'raw', holds: `Crudo en destino: ${EE_N}` },
    { name: 'Transformación', where: 'Aquí, dentro del destino', data: 'tr', tx: true, holds: `Crudo ${EE_N} + transformados ${EE_N} · ${eeChanged} celdas modificadas · ${eeInvalid} NaN` },
    { name: 'Destino', where: 'Destino', data: 'tr', holds: `Crudo: ${EE_N} · Transformados: ${EE_N}` }
  ]
};
const EE_LAST = 4;
let eeStep = 0, eeTimer = null;

function eeNarration(i) {
  if (i === 0) return `Los dos recorridos parten de los mismos ${EE_N} registros crudos. ${eeLabel} celdas con espacios o etiquetas no estándar, ${eeConv} conversiones de tipo y ${eeInvalid} cargo no numérico.`;
  if (i === 1) return 'Extracción: ambos copian el lote crudo desde la fuente. Todavía no hay transformación.';
  if (i === 2) return `ETL transforma ahora, en el área de preparación: ${eeChanged} celdas modificadas y ${eeInvalid} cargo no válido pasa a NaN. ELT solo cargó el crudo en el destino.`;
  if (i === 3) return `ETL carga los ${EE_N} registros ya transformados. ELT transforma dentro del destino y conserva el crudo junto al resultado.`;
  return `Resultado: ambos destinos tienen ${EE_N} registros finales ${eeEqual ? 'iguales' : 'distintos'}. ETL no conserva el crudo en el destino; ELT sí (${EE_N} + ${EE_N}). Ninguna es superior en general.`;
}

function eePane(lane, stage) {
  const rows = stage.data === 'raw' ? EE_RAW : EE_TR;
  const tr = stage.data === 'tr';
  let html = `<table><thead><tr><th scope="col">id</th><th scope="col">contrato</th><th scope="col">cargo</th></tr></thead><tbody>`;
  rows.forEach((r, i) => {
    const cell = f => {
      const v = r[f];
      const ch = tr && !same(EE_RAW[i][f], v);
      const txt = isMiss(v) ? 'NaN' : typeof v === 'string' && v !== v.trim() ? `"${v}"` : String(v);
      return `<td class="${ch ? (isMiss(v) ? 'na' : 'chg') : ''}">${esc(txt)}</td>`;
    };
    html += `<tr><td>${r.id}</td>${cell('contrato')}${cell('cargo')}</tr>`;
  });
  return html + '</tbody></table>';
}

function renderEE() {
  const i = eeStep;
  $('eeLanes').innerHTML = ['etl', 'elt'].map(lane => {
    const head = lane === 'etl' ? '<b>ETL</b><span>transforma antes de cargar</span>' : '<b>ELT</b><span class="ext">Complemento de literatura externa · transforma después de cargar</span>';
    const cards = EE_STAGES[lane].map((s, j) => `<div class="ee-card ${s.tx ? 'tx' : ''} ${j < i ? 'done' : j === i ? 'current' : ''}"${j === i ? ' aria-current="step"' : ''}><h4>${s.name}</h4><p>${esc(s.where)}</p><p class="holds">${esc(s.holds)}</p></div>`).join('');
    return `<div class="ee-lane ${lane}"><div class="ee-head">${head}</div><div class="ee-cards">${cards}</div></div>`;
  }).join('');
  $('eeInsp').innerHTML = ['etl', 'elt'].map(lane => {
    const s = EE_STAGES[lane][i];
    const extra = lane === 'elt' && i >= 3 ? ` · el crudo sigue en el destino (${EE_N})` : '';
    return `<div class="ee-pane"><h4><b>${lane.toUpperCase()}</b> · ${s.name}: ${esc(s.where)}${esc(extra)}</h4>${eePane(lane, s)}</div>`;
  }).join('');
  $('eeNote').innerHTML = `<b>Etapa ${i + 1}:</b> ${esc(eeNarration(i))}`;
  $('eeClock').textContent = `Etapa ${i + 1} / ${EE_LAST + 1}`;
  $('eeBack').disabled = i === 0;
  $('eeStep').disabled = i === EE_LAST;
}
function eeStop() {
  if (eeTimer !== null) { clearInterval(eeTimer); eeTimer = null; }
  const b = $('eeRun');
  if (b) { b.textContent = '▶ Ejecutar'; }
}
function eeGo(i) { eeStep = Math.max(0, Math.min(EE_LAST, i)); renderEE(); if (eeStep === EE_LAST) eeStop(); }

/* ───────────────────────── Consultas ───────────────────────── */

const QT = 'clientes_ajustados';
const Q_COND = [
  { c: 'Contract', op: '==', v: 'Month-to-month' },
  { c: 'Churn', op: '==', v: 'Yes' },
  { c: 'tenure', op: '>=', v: 10 },
  { c: 'MonthlyCharges', op: '>', v: 50 }
];
const Q_OPS = [['select', 'Selección de columnas'], ['filter', 'Filtro'], ['sort', 'Ordenamiento'], ['group', 'Agrupación'], ['agg', 'Agregación']];
const Q_MEASURES = { rate: 'Tasa de abandono', mean: 'Promedio de MonthlyCharges', sum: 'Suma de TotalCharges' };
const qs = { op: 'select', cols: ['customerID', 'Contract', 'Churn'], cond: 0, sortCol: 'MonthlyCharges', sortDir: 'desc', groupCol: 'Contract', measure: 'rate', by: 'Contract' };
const q$ = v => (typeof v === 'string' ? `"${v}"` : String(v));
const sqlV = v => (typeof v === 'string' ? `'${v}'` : String(v));
const testCond = (r, k) => { const v = r[k.c]; if (isMiss(v)) return false; return k.op === '==' ? v === k.v : k.op === '>=' ? v >= k.v : v > k.v; };
const cmpAsc = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const sum = a => a.reduce((x, y) => x + y, 0);

function groupRows(rows, col) {
  const g = new Map();
  rows.forEach(r => { if (isMiss(r[col])) return; if (!g.has(r[col])) g.set(r[col], []); g.get(r[col]).push(r); });
  return [...g.entries()].sort((a, b) => cmpAsc(a[0], b[0]));
}

function runQuery() {
  const N = ADJ.length;
  const s = qs;
  let pandas = '', sql = '', cols = [], out = [], interp = '';
  const note = (a) => a;
  if (s.op === 'select') {
    cols = COLS.filter(c => s.cols.includes(c));
    out = ADJ.map(r => cols.map(c => r[c]));
    pandas = `df[[${cols.map(q$).join(', ')}]]`;
    sql = `SELECT ${cols.join(', ')}\nFROM ${QT};`;
    interp = `Se conservan ${cols.length} de ${COLS.length} columnas y las ${N} filas. Seleccionar columnas no filtra ni resume: solo reduce lo que se muestra.`;
  } else if (s.op === 'filter') {
    const k = Q_COND[s.cond];
    cols = COLS;
    const kept = ADJ.filter(r => testCond(r, k));
    out = kept.map(r => COLS.map(c => r[c]));
    const nan = ADJ.filter(r => isMiss(r[k.c])).length;
    pandas = `df[df[${q$(k.c)}] ${k.op} ${q$(k.v)}]`;
    sql = `SELECT *\nFROM ${QT}\nWHERE ${k.c} ${k.op === '==' ? '=' : k.op} ${sqlV(k.v)};`;
    interp = `${kept.length} de ${N} filas cumplen la condición (${pct(kept.length, N)}). ` + (nan ? `${nan} fila con ${k.c} faltante no puede cumplirla y queda fuera: el denominador cambia si se las excluye.` : `No hay faltantes en ${k.c}; el denominador es ${N}.`);
  } else if (s.op === 'sort') {
    cols = COLS;
    const asc = s.sortDir === 'asc';
    const withV = ADJ.filter(r => !isMiss(r[s.sortCol])).sort((a, b) => (asc ? cmpAsc(a[s.sortCol], b[s.sortCol]) : cmpAsc(b[s.sortCol], a[s.sortCol])));
    const nanRows = ADJ.filter(r => isMiss(r[s.sortCol]));
    const sorted = withV.concat(nanRows);
    out = sorted.map(r => COLS.map(c => r[c]));
    pandas = `df.sort_values(${q$(s.sortCol)}, ascending=${asc ? 'True' : 'False'})`;
    sql = `SELECT *\nFROM ${QT}\nORDER BY ${s.sortCol} ${asc ? 'ASC' : 'DESC'};`;
    interp = `Primera fila: ${withV[0].customerID} con ${s.sortCol} = ${withV[0][s.sortCol]}. ` + (nanRows.length ? `${nanRows.length} NaN quedan al final en Pandas; en SQL su posición depende del motor.` : 'No hay NaN en esta columna.');
  } else if (s.op === 'group') {
    const g = groupRows(ADJ, s.groupCol);
    cols = [s.groupCol, 'n'];
    out = g.map(([k, rs]) => [k, rs.length]);
    const excl = N - sum(g.map(([, rs]) => rs.length));
    const top = g.slice().sort((a, b) => b[1].length - a[1].length)[0];
    pandas = `df.groupby(${q$(s.groupCol)}).size().reset_index(name="n")`;
    sql = `SELECT ${s.groupCol}, COUNT(*) AS n\nFROM ${QT}\nGROUP BY ${s.groupCol};`;
    interp = `Mayor grupo: ${top[0]} con ${top[1].length} de ${N} filas (${pct(top[1].length, N)}). ` + (excl ? `Pandas omite ${excl} fila con ${s.groupCol} faltante (dropna=True); en SQL formaría un grupo NULL.` : 'Todas las filas pertenecen a algún grupo.');
  } else {
    const by = s.by === 'none' ? null : s.by;
    const groups = by ? groupRows(ADJ, by) : [['Todas', ADJ]];
    const gcol = by ? [by] : [];
    const label = by || 'sin agrupar';
    const excl = by ? N - sum(groups.map(([, rs]) => rs.length)) : 0;
    if (s.measure === 'rate') {
      cols = gcol.concat(['n', 'abandonos', 'tasa']);
      out = groups.map(([k, rs]) => { const ab = rs.filter(r => r.Churn === 'Yes').length; return (by ? [k] : []).concat([rs.length, ab, ab / rs.length]); });
      pandas = by ? `ab = df["Churn"].eq("Yes")\nab.groupby(df[${q$(by)}]).agg(n="size", abandonos="sum", tasa="mean")` : `ab = df["Churn"].eq("Yes")\nab.agg(["size", "sum", "mean"])`;
      sql = `SELECT ${by ? by + ', ' : ''}COUNT(*) AS n,\n       SUM(CASE WHEN Churn = 'Yes' THEN 1 ELSE 0 END) AS abandonos,\n       AVG(CASE WHEN Churn = 'Yes' THEN 1.0 ELSE 0 END) AS tasa\nFROM ${QT}${by ? `\nGROUP BY ${by}` : ''};`;
      const best = groups.map(([k, rs]) => ({ k, n: rs.length, ab: rs.filter(r => r.Churn === 'Yes').length })).sort((a, b) => b.ab / b.n - a.ab / a.n)[0];
      const ns = groups.map(([, rs]) => rs.length);
      interp = by ? `Mayor tasa: ${best.k}, ${best.ab} de ${best.n} (${pct(best.ab, best.n)}). Los grupos tienen entre ${Math.min(...ns)} y ${Math.max(...ns)} filas: describe esta muestra, no explica causas.` : `${best.ab} de ${best.n} clientes abandonaron (${pct(best.ab, best.n)}). El denominador es el total de filas.`;
    } else {
      const col = s.measure === 'mean' ? 'MonthlyCharges' : 'TotalCharges';
      const stat = s.measure === 'mean' ? 'promedio' : 'total';
      cols = gcol.concat(['n', 'validos', stat]);
      const calc = rs => { const v = rs.map(r => r[col]).filter(x => !isMiss(x)); return { n: rs.length, v: v.length, val: s.measure === 'mean' ? (v.length ? sum(v) / v.length : null) : sum(v) }; };
      out = groups.map(([k, rs]) => { const c = calc(rs); return (by ? [k] : []).concat([c.n, c.v, c.val]); });
      pandas = by ? `df.groupby(${q$(by)})[${q$(col)}].agg(n="size", validos="count", ${stat}="${s.measure === 'mean' ? 'mean' : 'sum'}")` : `df[${q$(col)}].agg(["size", "count", "${s.measure === 'mean' ? 'mean' : 'sum'}"])`;
      sql = `SELECT ${by ? by + ', ' : ''}COUNT(*) AS n,\n       COUNT(${col}) AS validos,\n       ${s.measure === 'mean' ? 'AVG' : 'SUM'}(${col}) AS ${stat}\nFROM ${QT}${by ? `\nGROUP BY ${by}` : ''};`;
      const all = groups.map(([k, rs]) => ({ k, ...calc(rs) }));
      const best = all.slice().sort((a, b) => b.val - a.val)[0];
      const tot = calc(ADJ);
      interp = `${s.measure === 'mean' ? 'Promedio' : 'Suma'} de ${col}: usa los valores válidos (${tot.v} de ${tot.n} filas); NaN no entra. ` + (by ? `Mayor: ${best.k} con ${num3(best.val)} sobre ${best.v} valores válidos.` : `Resultado: ${num3(tot.val)}.`) + (s.measure === 'sum' ? ' Con faltantes, la suma no es el total real.' : '');
    }
    if (excl) interp += ` Pandas omite ${excl} fila con ${by} faltante.`;
    void label;
  }
  void note;
  return { pandas, sql, cols, out, interp };
}

const qCell = v => (isMiss(v) ? 'NaN' : typeof v === 'number' ? num3(v) : String(v));

function renderQuery() {
  const r = runQuery();
  $('qPandas').innerHTML = `<div class="code-label"><span>Python · Pandas</span><span class="editor-status">df = resultado del laboratorio</span></div><pre class="editor-code" tabindex="0" aria-label="Código Pandas">${r.pandas.split('\n').map((l, i) => codeRow(l, 'python', false, i)).join('')}</pre>`;
  $('qSql').innerHTML = `<div class="code-label"><span>SQL equivalente (simplificado)</span><span class="editor-status">tabla ${QT}</span></div><pre class="editor-code" tabindex="0" aria-label="Código SQL">${r.sql.split('\n').map((l, i) => codeRow(l, 'sql', false, i)).join('')}</pre>`;
  $('qIn').textContent = `Entrada: ${ADJ.length} filas × ${COLS.length} columnas. Resultado: ${r.out.length} fila${r.out.length === 1 ? '' : 's'} × ${r.cols.length} columna${r.cols.length === 1 ? '' : 's'}.`;
  let t = '<table><thead><tr>' + r.cols.map(c => `<th scope="col">${esc(c)}</th>`).join('') + '</tr></thead><tbody>';
  r.out.forEach(row => { t += '<tr>' + row.map(v => `<td${isMiss(v) ? ' class="na"' : ''}>${esc(qCell(v))}</td>`).join('') + '</tr>'; });
  $('qTable').innerHTML = t + '</tbody></table>';
  $('qInterp').innerHTML = `<b>Lectura:</b> ${esc(r.interp)}`;
}

function qSelect(id, label, options, value, onChange) {
  const l = document.createElement('label');
  l.append(document.createTextNode(label + ' '));
  const s = document.createElement('select');
  s.id = id;
  options.forEach(([v, t]) => { const o = document.createElement('option'); o.value = v; o.textContent = t; if (String(v) === String(value)) o.selected = true; s.append(o); });
  s.addEventListener('change', () => { onChange(s.value); renderQuery(); });
  l.append(s);
  return l;
}
function renderQParams() {
  const p = $('qParams');
  p.replaceChildren();
  if (qs.op === 'select') {
    COLS.forEach(c => {
      const l = document.createElement('label');
      const i = document.createElement('input');
      i.type = 'checkbox'; i.checked = qs.cols.includes(c); i.value = c;
      i.addEventListener('change', () => {
        const set = new Set(qs.cols);
        if (i.checked) set.add(c); else set.delete(c);
        if (!set.size) { i.checked = true; return; }
        qs.cols = [...set];
        renderQuery();
      });
      l.append(i, document.createTextNode(c));
      p.append(l);
    });
  } else if (qs.op === 'filter') {
    p.append(qSelect('qCond', 'Condición', Q_COND.map((k, i) => [i, `${k.c} ${k.op} ${q$(k.v)}`]), qs.cond, v => { qs.cond = +v; }));
  } else if (qs.op === 'sort') {
    p.append(qSelect('qSortCol', 'Ordenar por', ['tenure', 'MonthlyCharges', 'TotalCharges'].map(c => [c, c]), qs.sortCol, v => { qs.sortCol = v; }));
    p.append(qSelect('qSortDir', 'Orden', [['desc', 'Descendente'], ['asc', 'Ascendente']], qs.sortDir, v => { qs.sortDir = v; }));
  } else if (qs.op === 'group') {
    p.append(qSelect('qGroup', 'Agrupar por', ['Contract', 'Churn', 'gender'].map(c => [c, c]), qs.groupCol, v => { qs.groupCol = v; }));
  } else {
    p.append(qSelect('qMeasure', 'Medida', Object.entries(Q_MEASURES), qs.measure, v => { qs.measure = v; }));
    p.append(qSelect('qBy', 'Agrupar por', [['none', 'Sin agrupar'], ['Contract', 'Contract'], ['gender', 'gender']], qs.by, v => { qs.by = v; }));
  }
}
function setOp(op) {
  qs.op = op;
  [...$('qOps').children].forEach(b => b.setAttribute('aria-pressed', String(b.dataset.op === op)));
  renderQParams();
  renderQuery();
}

/* ───────────────────────── Caso de gobernanza ───────────────────────── */

const ROLES = [['owner', 'Data Owner'], ['steward', 'Data Steward'], ['custodian', 'Data Custodian (literatura externa)']];
const ROLE_NAME = { owner: 'Data Owner', steward: 'Data Steward', custodian: 'Data Custodian' };
const FUNCS = [['decide', '¿Quién decide?'], ['coord', '¿Quién coordina?'], ['impl', '¿Quién implementa?']];
const STEWARD_IMPL = 'Con solo los roles de la fuente institucional (Owner y Steward), el Steward coordina y gestiona la implementación con el equipo técnico; en el modelo externo, ese equipo se nombra Data Custodian.';
const WRONG = {
  decide: { steward: 'El Steward vela por estándares y procedimientos, pero el uso y el riesgo del dato los decide su propietario.', custodian: 'El Custodian opera la infraestructura; no define propósito ni acepta riesgos de uso.', owner: 'El Owner decide el uso estratégico, pero aquí otra figura tiene la decisión por procedimiento.' },
  coord: { owner: 'El Owner decide y rinde cuentas; la coordinación diaria con las áreas suele recaer en el Steward.', custodian: 'El Custodian opera la plataforma; coordinar áreas y registrar incidentes corresponde al Steward.', steward: 'Revisa quién tiene aquí la coordinación según el caso.' },
  impl: { owner: 'El Owner delega la ejecución técnica; no suele aplicar cambios en la plataforma.', steward: STEWARD_IMPL, custodian: 'Revisa quién ejecuta aquí el cambio técnico.' }
};
const CASES = [
  { tab: 'Regla de calidad', text: 'El campo estado_matricula llega como «Activo», «activo » y «A» desde tres sedes, y el estándar solo admite Activo o Inactivo.',
    tasks: { decide: 'Definir qué se hace con los registros que incumplen: corregir, rechazar el lote o aceptar con marca.', coord: 'Reunir a las sedes, acordar la corrección y registrar el incidente.', impl: 'Aplicar la corrección y la validación automática del campo.' },
    ref: { decide: 'owner', coord: 'steward', impl: 'custodian' }, alt: { impl: 'steward' },
    why: { decide: 'El criterio de aceptación define el uso del dato: lo fija quien responde por él, el Owner.', coord: 'El Steward conoce el estándar y el procedimiento, convoca a las sedes y documenta.', impl: 'La ejecución técnica (scripts y validaciones) corresponde al custodio o al equipo técnico.' },
    altWhy: { impl: 'Aceptable si la institución no tiene custodio: el Steward puede aplicarla con el equipo técnico, dejando registro.' } },
  { tab: 'Solicitud de acceso', text: 'El área de bienestar pide las notas y la situación socioeconómica de cada estudiante para priorizar acompañamiento.',
    tasks: { decide: 'Autorizar o negar el acceso según el propósito.', coord: 'Verificar propósito y mínimo de columnas, y registrar la solicitud.', impl: 'Configurar los permisos en el repositorio.' },
    ref: { decide: 'owner', coord: 'steward', impl: 'custodian' }, alt: { impl: 'steward' },
    why: { decide: 'La política de acceso la aplica quien responde por el dato: el Owner autoriza según propósito.', coord: 'El Steward comprueba que el propósito y las columnas pedidas respetan la política y deja constancia.', impl: 'Crear o retirar permisos es una tarea técnica del custodio o del equipo de plataforma.' },
    altWhy: { impl: 'Aceptable sin custodio: el Steward puede tramitar el permiso con el equipo técnico.' } },
  { tab: 'Fallo de transformación', text: 'La carga nocturna convierte «promedio» en texto y el tablero de alertas queda vacío antes de una reunión. El procedimiento de incidentes delega en el Steward la decisión operativa.',
    tasks: { decide: 'Decidir si se mantiene la última versión válida o se suspende el tablero.', coord: 'Coordinar el diagnóstico y avisar a los usuarios afectados.', impl: 'Corregir la transformación y reejecutar la carga.' },
    ref: { decide: 'steward', coord: 'steward', impl: 'custodian' }, alt: { impl: 'steward' },
    why: { decide: 'Aquí el procedimiento delega la decisión operativa en el Steward; el Owner solo interviene si el riesgo afecta el uso estratégico.', coord: 'Coordinar y comunicar incidentes es función propia del Steward.', impl: 'Corregir y reejecutar la carga es trabajo técnico del custodio o del equipo de datos.' },
    altWhy: { impl: 'Aceptable con equipo reducido: el Steward corrige junto al equipo técnico y registra el cambio.' },
    notes: { decide: { owner: 'Aquí el procedimiento delega la decisión operativa en el Steward; el Owner solo interviene si el riesgo afecta el uso estratégico.' } } },
  { tab: 'Cambio de esquema', text: 'El sistema académico renombra cod_programa como programa_id y cambia su formato de número a texto.',
    tasks: { decide: 'Aprobar el nuevo significado y formato en el estándar de datos.', coord: 'Actualizar el diccionario de datos y avisar a quienes consumen el campo.', impl: 'Adaptar las cargas y las pruebas al nuevo esquema.' },
    ref: { decide: 'owner', coord: 'steward', impl: 'custodian' }, alt: { decide: 'steward', impl: 'steward' },
    why: { decide: 'Cambiar el significado de un campo modifica el estándar: lo aprueba el Owner.', coord: 'El Steward mantiene el diccionario y es quien avisa a las áreas consumidoras.', impl: 'Ajustar cargas y pruebas es una tarea técnica del custodio o del equipo de datos.' },
    altWhy: { decide: 'Aceptable para cambios menores si el procedimiento permite al Steward aprobarlos; un cambio de significado va al Owner.' } },
  { tab: 'Incidente de trazabilidad', text: 'Un informe del consejo muestra una tasa de deserción que nadie logra reproducir: no hay registro de las transformaciones aplicadas.',
    tasks: { decide: 'Decidir si el informe se retira hasta reconstruir su origen.', coord: 'Reconstruir el linaje con las áreas y exigir el registro de transformaciones.', impl: 'Activar el registro automático y el versionado de las cargas.' },
    ref: { decide: 'owner', coord: 'steward', impl: 'custodian' }, alt: { impl: 'steward' },
    why: { decide: 'Retirar un informe afecta la confianza en el dato y su uso: lo decide el Owner.', coord: 'El Steward reconstruye el linaje y hace cumplir el procedimiento de registro.', impl: 'Habilitar registros y versionado es una tarea técnica del custodio o del equipo de plataforma.' },
    altWhy: { impl: 'Aceptable sin custodio: el Steward puede activarlo con el equipo técnico y documentarlo.' } }
];
let gIdx = 0;
const gChecked = new Set();
const gAnswers = CASES.map(() => ({ decide: '', coord: '', impl: '' }));

function raciCell(role, task, ref) {
  const rt = ref[task], rd = ref.decide;
  if (role === rt) return role === rd ? 'A/R' : 'R';
  if (role === rd) return 'A';
  return role === ref.coord || role === ref.impl ? 'C' : 'I';
}
function renderGov() {
  const c = CASES[gIdx];
  [...$('gTabs').children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === gIdx)));
  $('gCase').innerHTML = `<b>Situación ${gIdx + 1} de ${CASES.length}.</b> ${esc(c.text)}<span class="rule">Institución ficticia con datos de deserción: matrícula, notas, asistencia y pagos.</span>`;
  const sel = $('gSel');
  sel.replaceChildren();
  FUNCS.forEach(([f, label]) => {
    const row = document.createElement('div');
    row.className = 'fn';
    const l = document.createElement('label');
    l.htmlFor = `gS_${f}`;
    l.textContent = label;
    const box = document.createElement('div');
    const task = document.createElement('span');
    task.className = 'task';
    task.textContent = c.tasks[f];
    const s = document.createElement('select');
    s.id = `gS_${f}`;
    const o0 = document.createElement('option'); o0.value = ''; o0.textContent = 'Elige un rol'; s.append(o0);
    ROLES.forEach(([v, t]) => { const o = document.createElement('option'); o.value = v; o.textContent = t; if (gAnswers[gIdx][f] === v) o.selected = true; s.append(o); });
    s.addEventListener('change', () => { gAnswers[gIdx][f] = s.value; });
    box.append(task, s);
    row.append(l, box);
    sel.append(row);
  });
  $('gFeed').replaceChildren();
  $('gFeed').innerHTML = '<p class="hint">Asigna un rol a cada función y pulsa Comprobar. La retroalimentación explica cada respuesta.</p>';
  $('gRaci').replaceChildren();
  $('gScore').textContent = `Comprobadas: ${gChecked.size} / ${CASES.length}`;
}
function checkGov() {
  const c = CASES[gIdx], a = gAnswers[gIdx];
  if (FUNCS.some(([f]) => !a[f])) { $('gFeed').innerHTML = '<p class="hint">Elige un rol para cada una de las tres funciones antes de comprobar.</p>'; return; }
  let ok = 0, alt = 0;
  const items = FUNCS.map(([f, label]) => {
    let cls, txt;
    if (a[f] === c.ref[f]) { ok++; cls = 'ok'; txt = c.why[f]; }
    else if (f === 'impl' && a[f] === 'steward' && c.alt.impl === 'steward') { ok++; cls = 'ok'; txt = `${STEWARD_IMPL} ${c.why[f]}`; }
    else if (c.alt[f] && a[f] === c.alt[f]) { alt++; cls = 'alt'; txt = c.altWhy[f]; }
    else {
      cls = 'no';
      const custom = c.notes && c.notes[f] && c.notes[f][a[f]];
      txt = custom ? `${custom} Referencia: ${ROLE_NAME[c.ref[f]]}.` : `${WRONG[f][a[f]]} Referencia: ${ROLE_NAME[c.ref[f]]}. ${c.why[f]}`;
    }
    const head = cls === 'ok' ? 'Coincide' : cls === 'alt' ? 'Aceptable' : 'Revisa';
    return `<div class="fb ${cls}"><b>${esc(label)} ${head}: ${esc(ROLE_NAME[a[f]])}.</b> ${esc(txt)}</div>`;
  }).join('');
  $('gFeed').innerHTML = `<div class="hint">${ok} de 3 son correctas${alt ? ` y ${alt} es aceptable` : ''}.</div>` + items;
  const roles = ['owner', 'steward', 'custodian'];
  const tasks = [['decide', 'Decidir'], ['coord', 'Coordinar'], ['impl', 'Implementar']];
  $('gRaci').innerHTML = '<table class="raci"><caption class="raci-note" style="caption-side:top;text-align:left">Matriz RACI ilustrativa de esta situación</caption><thead><tr><th scope="col">Tarea</th>' + roles.map(r => `<th scope="col">${r === 'custodian' ? 'Custodian*' : ROLE_NAME[r]}</th>`).join('') + '</tr></thead><tbody>' +
    tasks.map(([t, n]) => `<tr><td>${n}</td>` + roles.map(r => { const v = raciCell(r, t, c.ref); return `<td class="${v.replace('/', '')}">${v}</td>`; }).join('') + '</tr>').join('') +
    '</tbody></table><div class="raci-note">R ejecuta · A rinde cuentas · C se consulta · I se informa. *Ampliación de literatura externa (DAMA-DMBOK, 2017). Ilustrativa: los roles varían entre organizaciones y no es una norma universal.</div>';
  gChecked.add(gIdx);
  $('gScore').textContent = `Comprobadas: ${gChecked.size} / ${CASES.length}`;
}

/* ───────────────────────── Descanso (10 min) ───────────────────────── */

let remaining = 600, deadline = 0, breakInterval = null;
function timerDraw() {
  const mm = Math.floor(remaining / 60), ss = remaining % 60;
  $('timerDisplay').textContent = `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
  $('timerFill').style.width = `${(remaining / 600) * 100}%`;
}
function stopBreak() { clearInterval(breakInterval); breakInterval = null; $('timerStart').textContent = remaining === 0 ? 'Iniciar de nuevo' : 'Continuar'; }
function syncBreak() { remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000)); timerDraw(); if (remaining === 0) { stopBreak(); const live = $('timerLive'); if (live) live.textContent = 'Descanso terminado'; } }

/* ───────────────────────── Valores calculados de diapositivas estáticas ───────────────────────── */

function fillStatic() {
  const b = $('bitacoraEjemplo');
  if (b) {
    const nn = diffCells(STATES[2], STATES[3]).filter(c => isMiss(c.to)).length;
    const row = (a, c, d, e) => `<tr><td>${esc(a)}</td><td>${esc(c)}</td><td><code>${esc(d)}</code></td><td>${esc(e)}</td></tr>`;
    b.innerHTML = row('MonthlyCharges y TotalCharges: texto → número', 'El texto no permite promedios ni comparaciones.', 'pd.to_numeric(errors="coerce")', `${nn} valores no convertibles pasan a NaN, sin borrar filas.`) +
      row(`Fila repetida de ${RAW.customerID[M[7].dupIds[0]]}`, 'Registros idénticos en todas las columnas.', 'df.drop_duplicates()', `Filas ${M[7].rows} → ${M[8].rows}; la eliminación queda registrada.`);
  }
  const mtm = ADJ.filter(r => r.Contract === 'Month-to-month');
  const mAb = mtm.filter(r => r.Churn === 'Yes').length, tAb = ADJ.filter(r => r.Churn === 'Yes').length;
  if ($('intNum')) {
    $('intNum').textContent = String(mAb);
    $('intDen').textContent = String(mtm.length);
    $('intRate').textContent = pct(mAb, mtm.length);
    $('intCmp').textContent = `Contrato Month-to-month. En toda la tabla: ${tAb} de ${ADJ.length} (${pct(tAb, ADJ.length)}).`;
  }
  if ($('cfBefore')) {
    const keep = ADJ.filter(r => COLS.every(c => !isMiss(r[c])));
    const out = ADJ.filter(r => !keep.includes(r)).map(r => r.customerID);
    const kAb = keep.filter(r => r.Churn === 'Yes').length;
    const kM = keep.filter(r => r.Contract === 'Month-to-month').length;
    $('cfBefore').textContent = `Antes: ${ADJ.length} filas`;
    $('cfBeforeT').textContent = `Churn = Yes: ${tAb} de ${ADJ.length} (${pct(tAb, ADJ.length)}). Month-to-month: ${mtm.length} filas.`;
    $('cfAfter').textContent = `Después de dropna(): ${keep.length} filas`;
    $('cfAfterT').textContent = `Churn = Yes: ${kAb} de ${keep.length} (${pct(kAb, keep.length)}). Month-to-month: ${kM} filas. Salen ${out.length}: ${out.join(', ')}.`;
  }
}

/* ───────────────────────── Montaje ───────────────────────── */

/* Montaje perezoso (Fase 4, OPT-05): cada simulación se construye al visitar su diapositiva
   (AcademicSimulationHost) y se suspende al salir; el estado (paso, operación, respuestas) se conserva. */

function bindEE() {
  // ETL vs. ELT
  $('eeRun').onclick = () => {
    if (eeTimer !== null) { eeStop(); return; }
    if (eeStep === EE_LAST) eeStep = 0;
    renderEE();
    $('eeRun').textContent = 'Ⅱ Pausar';
    eeTimer = setInterval(() => eeGo(eeStep + 1), 1800);
  };
  $('eeStep').onclick = () => { eeStop(); eeGo(eeStep + 1); };
  $('eeBack').onclick = () => { eeStop(); eeGo(eeStep - 1); };
  $('eeReset').onclick = () => { eeStop(); eeGo(0); };
  renderEE();
}
function bindLab() {
  // Laboratorio
  $('labNext').onclick = () => labGo(labStep + 1);
  $('labPrev').onclick = () => labGo(labStep - 1);
  $('labAll').onclick = () => labGo(LAST);
  $('labReset').onclick = () => labGo(0);
  renderLab();
}
function bindQuery() {
  // Consultas
  Q_OPS.forEach(([id, name]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.op = id; b.textContent = name;
    b.onclick = () => setOp(id);
    $('qOps').append(b);
  });
  setOp('select');
}
function bindGov() {
  // Gobernanza
  CASES.forEach((c, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = c.tab;
    b.onclick = () => { gIdx = i; renderGov(); };
    $('gTabs').append(b);
  });
  $('gCheck').onclick = checkGov;
  $('gReset').onclick = () => { gAnswers[gIdx] = { decide: '', coord: '', impl: '' }; gChecked.delete(gIdx); renderGov(); };
  renderGov();
}
function bind() {
  const Host = window.AcademicSimulationHost;
  Host.register('eeSim', { init: bindEE, suspend: eeStop });
  Host.register('labSim', { init: bindLab });
  Host.register('querySim', { init: bindQuery });
  Host.register('govSim', { init: bindGov });
  // Descanso (no es una simulación costosa y sigue corriendo al cambiar de diapositiva)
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
  fillStatic();
}
bind();

window.AcademicSimulations = { stop() { eeStop(); } };
})();
