/*
 * Clase 03 · simulaciones de las diapositivas 12, 14 y 17 y temporizador de descanso (diapositiva 19).
 *   #dimLab      Laboratorio de dimensiones (RF-C03-03)
 *   #gateSim     Simulador de Quality Gates (RF-C03-04)
 *   #integritySim Laboratorio de integridad (RF-C03-05)
 * Todo cálculo sale de window.C03Quality (calidad-motor.js); aquí no se escribe ninguna cifra a mano.
 * Contenido dinámico con textContent o AcademicCode.escape. Datos sintéticos; sin llamadas externas.
 * Depende de AcademicCode (código con formato de editor) y de C03Quality.
 */
(function () {
'use strict';

const Q = window.C03Quality;
const $ = id => document.getElementById(id);
const esc = s => AcademicCode.escape(String(s));

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined && text !== null) e.textContent = String(text);
  return e;
}
function btn(text, onclick, cls) {
  const b = el('button', cls, text);
  b.type = 'button';
  b.onclick = onclick;
  return b;
}
/** Porcentaje en español con una decimal («94,2 %»); 100 se escribe «100 %». */
const fmt = n => (n === null || n === undefined ? '—' : n === 100 ? '100 %' : `${n.toFixed(1).replace('.', ',')} %`);
const show = v => (v === null || v === undefined ? '∅' : v === '' ? '""' : String(v));
const clear = node => { while (node.firstChild) node.removeChild(node.firstChild); return node; };
const joinList = a => (a.length ? a.join(', ') : 'ninguno');

/* ───────────────────────── Laboratorio de dimensiones (#dimLab) ───────────────────────── */

function buildDimLab(root) {
  const D = Q.DATA;
  const rows = D.lote;
  const ids = Q.labels(rows);
  const EV = Q.evaluate(rows);
  const mand = D.columnas_obligatorias;
  const STATE = { ok: ['✓', 'Conforme'], bad: ['✕', 'No conforme'], ne: ['∅', 'No evaluable'], sv: ['?', 'Sin verificar'] };
  const rowIdx = id => ids.indexOf(id);

  const DIMS = [
    {
      id: 'completitud', name: 'Completitud', thr: 'completitud', deep: false, head: 'Faltantes',
      rule: 'Cada columna obligatoria debe tener valor: ni nulo ni cadena vacía. telefono es opcional y no entra.',
      formula: 'celdas obligatorias presentes ÷ celdas obligatorias',
      labels: ['Celdas obligatorias', 'Presentes', 'Ausentes', 'No evaluables'],
      counts: () => ({ ev: EV.completitud.celdas, ok: EV.completitud.presentes, bad: EV.completitud.faltantes.length, ne: 0 }),
      extra: () => [['Registros completos', `${EV.completitud.registros_completos}/${EV.registros} = ${fmt(EV.completitud.indicador_registros)}`]],
      row(i) {
        const miss = EV.completitud.faltantes.filter(f => f[0] === ids[i]).map(f => f[1]);
        return miss.length
          ? { s: 'bad', data: miss.join(', '), cause: miss.map(c => `${c} está ausente (${show(rows[i][c]) === '∅' ? 'nulo' : 'cadena vacía'})`).join('; ') + '.' }
          : { s: 'ok', data: 'completo', cause: `Las ${mand.length} columnas obligatorias tienen valor.` };
      },
      read() {
        const f = EV.completitud.faltantes;
        return `Faltan ${f.length} de ${EV.completitud.celdas} celdas obligatorias: ${f.map(x => `${x[0]} ${x[1]}`).join(', ')}. Una cadena vacía cuenta como ausente.`;
      }
    },
    {
      id: 'consistencia', name: 'Consistencia', thr: 'consistencia', deep: false, head: 'tenure · Monthly · Total',
      rule: 'Si tenure = 0, TotalCharges = 0. Si tenure ≥ 1, TotalCharges ≥ MonthlyCharges. Sin los tres datos válidos el registro no se evalúa.',
      formula: 'registros conformes ÷ registros evaluables',
      labels: ['Registros', 'Conformes', 'No conformes', 'No evaluables'],
      counts: () => ({ ev: EV.consistencia.evaluados, ok: EV.consistencia.conformes, bad: EV.consistencia.no_conformes.length, ne: EV.consistencia.no_evaluables.length, total: true }),
      extra: () => [['Registros del lote', String(EV.registros)]],
      row(i) {
        const r = rows[i], id = ids[i];
        const data = `${show(r.tenure)} · ${show(r.MonthlyCharges)} · ${show(r.TotalCharges)}`;
        if (EV.consistencia.no_evaluables.includes(id)) {
          const why = ['tenure', 'MonthlyCharges', 'TotalCharges'].filter(c => Q.missing(r[c]) || !Q.valid(c, r[c], D.dominios)).map(c => Q.missing(r[c]) ? `${c} está ausente` : `${c} = «${r[c]}» no es numérico`);
          return { s: 'ne', data, cause: `${why.join('; ')}. La regla no se puede aplicar: no cuenta como conforme ni como no conforme.` };
        }
        if (EV.consistencia.no_conformes.includes(id)) return { s: 'bad', data, cause: `tenure ${r.tenure}: TotalCharges ${r.TotalCharges} es menor que MonthlyCharges ${r.MonthlyCharges}.` };
        return { s: 'ok', data, cause: Number(r.tenure) === 0 ? 'tenure 0 y TotalCharges 0: coherente.' : `tenure ${r.tenure}: TotalCharges ${r.TotalCharges} ≥ MonthlyCharges ${r.MonthlyCharges}.` };
      },
      read() {
        const c = EV.consistencia;
        return `${joinList(c.no_conformes)} contradice la regla. ${c.no_evaluables.length} registros (${joinList(c.no_evaluables)}) no se pueden evaluar y quedan fuera del denominador: no se cuentan como conformes.`;
      }
    },
    {
      id: 'exactitud', name: 'Exactitud', thr: 'exactitud', deep: false, head: 'Lote frente a la referencia',
      rule: 'Contract y MonthlyCharges deben coincidir con el contrato verificado. Solo se evalúan los clientes con contrato en la referencia.',
      formula: 'coincidencias confirmadas ÷ registros verificables · cobertura = verificables ÷ registros',
      labels: ['Verificables', 'Confirmados', 'Discrepancias', 'Sin verificar'],
      counts: () => ({ ev: EV.exactitud.verificables, ok: EV.exactitud.confirmados.length, bad: EV.exactitud.discrepancias.length, ne: EV.exactitud.sin_verificar.length, total: true }),
      extra: () => [['Cobertura de verificación', `${EV.exactitud.verificables}/${EV.registros} = ${fmt(EV.exactitud.cobertura)}`]],
      row(i) {
        const id = ids[i];
        if (EV.exactitud.sin_verificar.includes(id)) return { s: 'sv', data: 'sin contrato', cause: 'No hay contrato verificado para este cliente: no se puede afirmar que el dato sea exacto ni inexacto.' };
        const det = EV.exactitud.detalle.find(d => d.id === id);
        if (det) {
          const t = det.diferencias.map(d => `${d.columna}: lote «${d.lote}» frente a referencia «${d.referencia}»`);
          return { s: 'bad', data: det.diferencias.map(d => `${d.columna} ${d.lote} ≠ ${d.referencia}`).join('; '), cause: `${t.join('; ')}.` };
        }
        const extra = Q.valid('email', rows[i].email ?? '', D.dominios) || Q.missing(rows[i].email) ? '' : ' Su correo tiene formato inválido, pero eso se mide en validez, no en exactitud.';
        return { s: 'ok', data: 'coincide', cause: `Contract y MonthlyCharges coinciden con el contrato verificado.${extra}` };
      },
      read() {
        const x = EV.exactitud;
        return `${x.discrepancias.length} discrepancias frente al contrato (${joinList(x.discrepancias)}). Solo ${x.verificables} de ${EV.registros} registros son verificables: la exactitud de los otros ${x.sin_verificar.length} se desconoce. El formato no sustituye la verificación.`;
      }
    },
    {
      id: 'validez', name: 'Validez', thr: 'validez', deep: true, head: 'Celda inválida',
      rule: 'Cada celda presente cumple formato y dominio: correo con @, antigüedad entera, importes numéricos, contrato en catálogo. Las celdas ausentes no se evalúan aquí.',
      formula: 'celdas presentes válidas ÷ celdas presentes',
      labels: ['Celdas presentes', 'Válidas', 'Inválidas', 'No evaluables (ausentes)'],
      counts: () => ({ ev: EV.validez.evaluadas, ok: EV.validez.conformes, bad: EV.validez.invalidas.length, ne: EV.validez.no_evaluables }),
      extra: () => [],
      row(i) {
        const inv = EV.validez.invalidas.filter(x => x[0] === ids[i]);
        const aus = mand.filter(c => Q.missing(rows[i][c])).length;
        const ausTxt = aus ? ` ${aus} celda(s) ausente(s) no se evalúan aquí.` : '';
        if (inv.length) return { s: 'bad', data: inv.map(x => `${x[1]} = ${x[2]}`).join('; '), cause: `${inv.map(x => `${x[1]} = «${x[2]}» no cumple formato o dominio`).join('; ')}.${ausTxt}` };
        return { s: 'ok', data: aus ? `${aus} ausente(s)` : 'sin hallazgos', cause: `Las celdas presentes son válidas.${ausTxt}` };
      },
      read() {
        const v = EV.validez;
        return `${v.invalidas.length} de ${v.evaluadas} celdas presentes incumplen: ${v.invalidas.map(x => `${x[0]} ${x[1]}`).join(', ')}. Las ${v.no_evaluables} celdas ausentes no entran: se miden en completitud. El indicador cuenta celdas, no registros.`;
      }
    },
    {
      id: 'unicidad', name: 'Unicidad', thr: 'unicidad', deep: true, head: 'Clave',
      rule: 'Cada customerID debe aparecer en una sola fila.',
      formula: 'claves distintas ÷ registros',
      labels: ['Registros', 'Claves distintas', 'Excedentes', 'No evaluables'],
      counts: () => ({ ev: EV.unicidad.registros, ok: EV.unicidad.claves_distintas, bad: EV.unicidad.registros - EV.unicidad.claves_distintas, ne: 0 }),
      extra: () => [['Filas en conflicto', `${EV.unicidad.filas_en_conflicto.length}: ${joinList(EV.unicidad.filas_en_conflicto)}`]],
      row(i) {
        const key = rows[i].customerID, n = rows.filter(r => r.customerID === key).length;
        return n > 1
          ? { s: 'bad', data: `${key} ×${n}`, cause: `La clave ${key} aparece en ${n} filas con datos en conflicto (tenure y correo distintos): hay que investigar cuál es la correcta.` }
          : { s: 'ok', data: key, cause: 'La clave aparece una sola vez.' };
      },
      read() {
        const u = EV.unicidad;
        return `${u.registros} filas contienen ${u.claves_distintas} claves distintas: la clave repetida es ${joinList([...new Set(u.filas_en_conflicto.map(x => x.split('·')[0]))])}. «Conformes» cuenta claves distintas; las filas en conflicto no se eligen automáticamente.`;
      }
    }
  ];
  const UMBRAL = D.umbrales_ilustrativos;

  let dimIdx = 0, selRow = null;
  root.classList.add('dl');
  const left = el('div', 'dl-left'), right = el('div', 'dl-right');
  root.append(left, right);

  const tabs = el('div', 'dl-tabs');
  tabs.setAttribute('role', 'group');
  tabs.setAttribute('aria-label', 'Dimensión de calidad');
  const tabBtns = DIMS.map((d, i) => {
    const b = btn(d.name, () => { dimIdx = i; render(); });
    if (d.deep) b.append(el('small', 'ext', 'ampliación'));
    tabs.append(b);
    return b;
  });
  const ruleBox = el('div', 'dl-box'), formulaBox = el('div', 'dl-box');
  const stats = el('div', 'dl-stats');
  const big = el('div', 'dl-big');
  const bigVal = el('b'), bigGate = el('span', 'chip');
  big.append(el('span', 'dl-bigl', 'Indicador'), bigVal, bigGate);
  const read = el('div', 'dl-read');
  read.setAttribute('aria-live', 'polite');
  left.append(tabs, ruleBox, formulaBox, stats, big, read);

  const table = el('table', 'dl-table');
  table.setAttribute('aria-label', 'Estado de cada registro del lote');
  const thead = el('thead'), tbody = el('tbody');
  const hr = el('tr');
  const thData = el('th');
  hr.append(el('th', null, 'Registro'), thData, el('th', null, 'Estado'));
  thead.append(hr);
  table.append(thead, tbody);
  const detail = el('div', 'dl-detail');
  detail.setAttribute('aria-live', 'polite');
  right.append(table, detail);

  function render() {
    const d = DIMS[dimIdx], c = d.counts();
    tabBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(i === dimIdx)));
    ruleBox.replaceChildren(el('b', null, 'Regla'), el('span', null, d.rule));
    formulaBox.replaceChildren(el('b', null, 'Fórmula'), el('code', null, d.formula));
    clear(stats);
    [[d.labels[0], c.ev], [d.labels[1], c.ok], [d.labels[2], c.bad], [d.labels[3], c.ne]].forEach(([k, v], i) => {
      const cell = el('div', `stat s${i}`);
      cell.append(el('span', null, k), el('b', null, v));
      stats.append(cell);
    });
    d.extra().forEach(([k, v]) => {
      const cell = el('div', 'stat extra');
      cell.append(el('span', null, k), el('b', null, v));
      stats.append(cell);
    });
    const u = UMBRAL[d.thr];
    const g = Q.gate({ evaluados: c.ev, conformes: c.ok, umbral: u.minimo });
    bigVal.textContent = `${c.ok}/${c.ev} = ${fmt(g.indicador)}`;
    bigGate.textContent = `${g.estado === 'PASS' ? '✓ PASS' : '✕ FAIL'} · umbral ilustrativo ${u.minimo === 100 ? '=' : '≥'} ${u.minimo} % · ${u.criticidad}`;
    bigGate.className = `chip ${g.estado === 'PASS' ? 'pass' : 'fail'}`;
    read.textContent = d.read();
    thData.textContent = d.head;
    clear(tbody);
    rows.forEach((_, i) => {
      const info = d.row(i), st = STATE[info.s];
      const tr = el('tr', `st-${info.s}${selRow === i ? ' sel' : ''}`);
      const first = el('td');
      const b = btn(ids[i], () => { selRow = i; render(); }, 'rowbtn');
      b.setAttribute('aria-pressed', String(selRow === i));
      b.setAttribute('aria-label', `${ids[i]}: ${st[1]}`);
      first.append(b);
      tr.append(first, el('td', 'dat', info.data), el('td', 'est', `${st[0]} ${st[1]}`));
      tbody.append(tr);
    });
    if (selRow === null) detail.textContent = 'Selecciona un registro para ver por qué quedó en ese estado.';
    else {
      const info = d.row(selRow);
      detail.replaceChildren(el('b', null, `${ids[selRow]} · ${STATE[info.s][1]}`), document.createTextNode(` — ${info.cause}`));
    }
  }
  render();
}

/* ───────────────────────── Simulador de Quality Gates (#gateSim) ───────────────────────── */

function buildGateSim(root) {
  const U = Q.DATA.umbrales_ilustrativos;
  const N = 20;
  const REGLAS = [['completitud', 'Completitud'], ['validez', 'Validez'], ['consistencia', 'Consistencia'], ['exactitud', 'Exactitud'], ['unicidad', 'Unicidad'], ['integridad_referencial', 'Integridad referencial']];
  const NAME = Object.fromEntries(REGLAS);
  const CRITS = ['baja', 'media', 'alta', 'crítica'];
  const BATCH_IDS = ['completitud', 'validez', 'consistencia', 'exactitud', 'unicidad'];
  const ESTADO = { PASS: ['✓ PASS', 'pass'], FAIL: ['✕ FAIL', 'fail'], SIN_DATOS: ['∅ SIN DATOS', 'nd'], REGLA_INVALIDA: ['⚠ REGLA INVÁLIDA', 'inv'], FAIL_CRITICA: ['✕ FAIL · REGLA CRÍTICA', 'fail'] };
  const toNum = s => (String(s).trim() === '' ? NaN : Number(s));
  const CONSEC = { baja: 'queda en seguimiento', media: 'se corrige en el plan de calidad', alta: 'se corrige antes de usar el lote', 'crítica': 'bloquea todo el lote' };

  const S = { mode: 'single', regla: 'completitud', noEval: 0, anom: 0, umbral: '95', crit: 'alta', batch: {}, scenario: '' };
  const resetBatch = () => BATCH_IDS.forEach(id => { S.batch[id] = { anom: 0, umbral: String(U[id].minimo), crit: U[id].criticidad }; });
  resetBatch();

  root.classList.add('gs');
  const top = el('div', 'gs-top');
  const modes = el('div', 'gs-modes');
  modes.setAttribute('role', 'group');
  modes.setAttribute('aria-label', 'Vista');
  const mBtns = [['single', 'Una regla'], ['batch', 'Lote con varias reglas']].map(([k, t]) => {
    const b = btn(t, () => { S.mode = k; S.scenario = ''; render(); });
    b.dataset.mode = k;
    modes.append(b);
    return b;
  });
  const scen = el('div', 'gs-scen');
  scen.setAttribute('role', 'group');
  scen.setAttribute('aria-label', 'Escenarios predefinidos');
  scen.append(el('span', 'gs-scen-l', 'Escenarios'));
  const SCEN = [
    ['aceptado', 'Lote aceptado', () => Object.assign(S, { mode: 'single', regla: 'completitud', umbral: '95', crit: 'alta', noEval: 0, anom: 0 })],
    ['rechazado', 'Lote rechazado', () => Object.assign(S, { mode: 'single', regla: 'completitud', umbral: '95', crit: 'alta', noEval: 0, anom: 6 })],
    ['igual', 'Igual al umbral', () => Object.assign(S, { mode: 'single', regla: 'completitud', umbral: '95', crit: 'alta', noEval: 0, anom: 1 })],
    ['sin-datos', 'Sin registros evaluables', () => Object.assign(S, { mode: 'single', regla: 'completitud', umbral: '95', crit: 'alta', noEval: N, anom: 0 })],
    ['invalida', 'Regla inválida', () => Object.assign(S, { mode: 'single', regla: 'completitud', umbral: '120', crit: 'alta', noEval: 0, anom: 0 })],
    ['critica', 'Falla crítica', () => { resetBatch(); S.batch.unicidad.anom = 1; S.mode = 'batch'; }]
  ];
  const sBtns = SCEN.map(([k, t, fn]) => {
    const b = btn(t, () => { fn(); S.scenario = k; render(); });
    b.dataset.scenario = k;
    scen.append(b);
    return b;
  });
  top.append(modes, scen);
  const main = el('div', 'gs-main');
  root.append(top, main);

  /* Vista de una regla */
  const one = el('div', 'gs-one');
  const ctl = el('div', 'gs-ctl');
  const field = (label, control, id) => {
    const w = el('div', 'gs-f');
    const l = el('label', null, label);
    control.id = id;
    l.htmlFor = id;
    w.append(l, control);
    return w;
  };
  const selRegla = el('select');
  REGLAS.forEach(([k, t]) => { const o = el('option', null, t); o.value = k; selRegla.append(o); });
  const rngAnom = el('input'); rngAnom.type = 'range'; rngAnom.min = '0'; rngAnom.step = '1';
  const rngNe = el('input'); rngNe.type = 'range'; rngNe.min = '0'; rngNe.max = String(N); rngNe.step = '1';
  const inUmbral = el('input'); inUmbral.type = 'number'; inUmbral.step = '0.1'; inUmbral.setAttribute('inputmode', 'decimal');
  const selCrit = el('select');
  CRITS.forEach(k => { const o = el('option', null, k); o.value = k; selCrit.append(o); });
  const outAnom = el('output'), outNe = el('output');
  const fAnom = field('Anomalías (incumplen la regla)', rngAnom, 'gsAnom'); fAnom.append(outAnom);
  const fNe = field('Registros no evaluables', rngNe, 'gsNe'); fNe.append(outNe);
  const fUmb = field('Umbral (%) · válido de 0 a 100', inUmbral, 'gsUmbral');
  ctl.append(field('Regla', selRegla, 'gsRegla'), fAnom, fNe, fUmb, field('Criticidad', selCrit, 'gsCrit'));
  const res = el('div', 'gs-res');
  const badge = el('div', 'gs-badge');
  const cells = el('div', 'gs-cells');
  cells.setAttribute('role', 'img');
  const resTxt = el('div', 'gs-restxt');
  resTxt.setAttribute('aria-live', 'polite');
  const legend = el('div', 'gs-legend');
  res.append(badge, cells, legend, resTxt);
  one.append(ctl, res);

  selRegla.onchange = () => { S.regla = selRegla.value; S.umbral = String(U[S.regla].minimo); S.crit = U[S.regla].criticidad; S.scenario = ''; render(); };
  rngAnom.oninput = () => { S.anom = Number(rngAnom.value); S.scenario = ''; render(); };
  rngNe.oninput = () => { S.noEval = Number(rngNe.value); S.scenario = ''; render(); };
  inUmbral.oninput = () => { S.umbral = inUmbral.value; S.scenario = ''; render(); };
  selCrit.onchange = () => { S.crit = selCrit.value; S.scenario = ''; render(); };

  /* Vista de lote */
  const bat = el('div', 'gs-bat');
  const bTable = el('table', 'gs-table');
  bTable.setAttribute('aria-label', `Reglas del lote de ${N} registros`);
  const bHead = el('thead'); const bh = el('tr');
  ['Regla', 'Criticidad', `Anomalías (de ${N})`, 'Umbral %', 'Indicador', 'Resultado'].forEach(t => bh.append(el('th', null, t)));
  bHead.append(bh);
  const bBody = el('tbody');
  bTable.append(bHead, bBody);
  const bRows = {};
  BATCH_IDS.forEach(id => {
    const tr = el('tr');
    const name = el('td', null, NAME[id]);
    const crit = el('td', 'crit');
    const a = el('input'); a.type = 'number'; a.min = '0'; a.max = String(N); a.step = '1'; a.id = `gsb-a-${id}`; a.setAttribute('aria-label', `Anomalías de ${NAME[id]}`);
    const u = el('input'); u.type = 'number'; u.step = '0.1'; u.id = `gsb-u-${id}`; u.setAttribute('aria-label', `Umbral de ${NAME[id]}`);
    const ind = el('td', 'num'), st = el('td', 'est');
    const ta = el('td'), tu = el('td');
    ta.append(a); tu.append(u);
    a.oninput = () => { S.batch[id].anom = Math.max(0, Math.min(N, Math.round(Number(a.value) || 0))); S.scenario = ''; render(); };
    u.oninput = () => { S.batch[id].umbral = u.value; S.scenario = ''; render(); };
    tr.append(name, crit, ta, tu, ind, st);
    bBody.append(tr);
    bRows[id] = { tr, crit, a, u, ind, st };
  });
  const bRes = el('div', 'gs-bres');
  bRes.setAttribute('aria-live', 'polite');
  bat.append(bTable, bRes);

  main.append(one, bat);

  function renderOne() {
    const evaluados = N - S.noEval;
    S.anom = Math.min(S.anom, evaluados);
    const conformes = evaluados - S.anom;
    const umbral = toNum(S.umbral);
    const g = Q.gate({ evaluados, conformes, umbral });
    selRegla.value = S.regla; selCrit.value = S.crit;
    rngAnom.max = String(evaluados); rngAnom.value = String(S.anom); rngNe.value = String(S.noEval);
    if (document.activeElement !== inUmbral) inUmbral.value = S.umbral;
    outAnom.textContent = `${S.anom} de ${evaluados}`;
    outNe.textContent = `${S.noEval} de ${N}`;
    const [bt, bc] = ESTADO[g.estado];
    badge.textContent = bt;
    badge.className = `gs-badge ${bc}`;
    clear(cells);
    const mk = (n, c) => { for (let i = 0; i < n; i++) cells.append(el('i', c)); };
    mk(conformes, 'ok'); mk(S.anom, 'bad'); mk(S.noEval, 'ne');
    cells.setAttribute('aria-label', `${conformes} conformes, ${S.anom} anomalías, ${S.noEval} no evaluables`);
    legend.textContent = `${conformes} conformes · ${S.anom} anomalías · ${S.noEval} no evaluables`;
    let t;
    if (g.estado === 'SIN_DATOS' || g.estado === 'REGLA_INVALIDA') t = g.motivo;
    else {
      const cmp = `${conformes}/${evaluados} = ${fmt(g.indicador)} frente a un umbral de ${fmt(umbral)}`;
      if (g.estado === 'PASS') t = `${cmp}. ${g.igualAlUmbral ? 'Es exactamente igual al umbral: el criterio «mayor o igual» lo acepta.' : 'Cumple el umbral.'}`;
      else t = `${cmp}. No cumple; con criticidad ${S.crit} ${CONSEC[S.crit]}.`;
    }
    resTxt.textContent = `${NAME[S.regla]}: ${t}`;
  }

  function renderBatch() {
    const rules = BATCH_IDS.map(id => ({ id, nombre: NAME[id], evaluados: N, conformes: N - S.batch[id].anom, umbral: toNum(S.batch[id].umbral), criticidad: S.batch[id].crit }));
    const r = Q.gateBatch(rules);
    rules.forEach((rule, i) => {
      const row = bRows[rule.id], x = r.resultados[i];
      row.crit.textContent = rule.criticidad;
      row.crit.className = rule.criticidad === 'crítica' ? 'crit hot' : 'crit';
      if (document.activeElement !== row.a) row.a.value = String(S.batch[rule.id].anom);
      if (document.activeElement !== row.u) row.u.value = S.batch[rule.id].umbral;
      row.ind.textContent = fmt(x.indicador ?? null);
      const [t, c] = ESTADO[x.estado];
      row.st.textContent = t;
      row.st.className = `est ${c}`;
      row.tr.className = x.estado !== 'PASS' && rule.criticidad === 'crítica' ? 'hotrow' : '';
    });
    const umbrales = r.resultados.map(x => x.umbral).filter(v => Number.isFinite(v));
    const uProm = umbrales.length ? Math.round((umbrales.reduce((s, v) => s + v, 0) / umbrales.length) * 10) / 10 : null;
    const [bt, bc] = ESTADO[r.estado];
    const names = r.criticas.map(id => NAME[id]);
    let msg;
    if (r.estado === 'PASS') msg = 'Lote aceptado: todas las reglas cumplen su umbral.';
    else if (r.estado === 'REGLA_INVALIDA') msg = 'Lote sin decisión: una regla tiene un umbral o conteos no válidos. Corrígela antes de decidir.';
    else if (r.estado === 'FAIL_CRITICA') msg = `Lote rechazado: ${names.length > 1 ? 'fallan las reglas críticas' : 'falla la regla crítica'} ${names.join(', ')}.`;
    else msg = 'Lote con fallas no críticas: no se acepta automáticamente. Su uso solo puede autorizarlo el Data Owner como excepción documentada.';
    const warn = r.promedio !== null && uProm !== null && r.promedio >= uProm && r.estado !== 'PASS' && r.estado !== 'REGLA_INVALIDA';
    bRes.replaceChildren(
      Object.assign(el('span', `gs-badge ${bc}`), { textContent: bt }),
      el('span', 'gs-bt', ` ${msg} Promedio de indicadores: ${fmt(r.promedio)} (promedio de umbrales: ${fmt(uProm)}).`),
      ...(warn ? [el('div', 'gs-warn', `⚠ El promedio (${fmt(r.promedio)}) supera el promedio de umbrales (${fmt(uProm)}), pero eso no compensa la falla: el promedio oculta, la regla decide.`)] : [])
    );
  }

  function render() {
    mBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === S.mode)));
    sBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.scenario === S.scenario)));
    one.hidden = S.mode !== 'single';
    bat.hidden = S.mode !== 'batch';
    if (S.mode === 'single') renderOne(); else renderBatch();
  }
  render();
}

/* ───────────────────────── Laboratorio de integridad (#integritySim) ───────────────────────── */

function buildIntegritySim(root) {
  const D = Q.DATA;
  const I = Q.integrity(D);
  const clientes = D.lote, facturas = D.facturas;
  const ACC = [['corregir', 'Corregir'], ['aislar', 'Aislar'], ['rechazar', 'Rechazar'], ['investigar', 'Investigar']];
  const ACC_NAME = Object.fromEntries(ACC);
  const facAcc = Object.fromEntries(D.remediacion.facturas.map(f => [f.factura, f]));
  const c07 = D.remediacion.aislar.find(a => a.customerID === 'C07');

  const VALS = [
    { id: 'pk', name: 'PK duplicada', kind: 'Entidad', where: 'clientes', ids: I.pk_clientes.duplicadas, short: 'PK dup.', def: id => ({ accion: 'aislar', motivo: c07 ? c07.motivo : 'clave duplicada' }),
      sql: 'SELECT customerID, COUNT(*) AS filas\nFROM clientes\nGROUP BY customerID\nHAVING COUNT(*) > 1;',
      pandas: 'dup = clientes[\n    clientes.duplicated("customerID", keep=False)]' },
    { id: 'fknull', name: 'FK nula', kind: 'Referencial', where: 'facturas', ids: I.fk_nula, short: 'FK nula', def: id => facAcc[id],
      sql: 'SELECT factura\nFROM facturas\nWHERE customerID IS NULL;',
      pandas: 'nula = facturas[facturas.customerID.isna()]' },
    { id: 'orf', name: 'FK huérfana', kind: 'Referencial', where: 'facturas', ids: I.huerfanas, short: 'FK huérfana', def: id => facAcc[id],
      sql: 'SELECT f.factura, f.customerID\nFROM facturas f\nLEFT JOIN clientes c USING (customerID)\nWHERE f.customerID IS NOT NULL\n  AND c.customerID IS NULL;',
      pandas: 'm = facturas.dropna(subset=["customerID"]).merge(\n    clientes[["customerID"]].drop_duplicates(),\n    how="left", indicator=True)\norf = m[m._merge == "left_only"]' },
    { id: 'dom', name: 'Dominio: monto > 0', kind: 'Dominio', where: 'facturas', ids: I.dominio_monto_positivo, short: 'Dominio', def: id => facAcc[id],
      sql: 'SELECT factura, monto\nFROM facturas\nWHERE monto <= 0;',
      pandas: 'neg = facturas[facturas.monto <= 0]' },
    { id: 'neg', name: 'Regla de negocio', kind: 'Semántica', where: 'facturas', ids: I.regla_negocio_monto_igual_cargo, short: 'Regla', def: id => facAcc[id],
      sql: 'SELECT f.factura, f.monto, c.MonthlyCharges\nFROM facturas f\nJOIN clientes c USING (customerID)\nWHERE f.monto > 0\n  AND f.monto <> c.MonthlyCharges;',
      pandas: 'm = facturas.merge(\n    clientes.drop_duplicates("customerID"),\n    on="customerID")\nreg = m[(m.monto > 0) &\n    (m.monto != m.MonthlyCharges.astype(float))]' }
  ];
  const hallazgos = VALS.flatMap(v => v.ids.map(id => ({ v, id })));
  const S = { ran: false, sel: 'pk', lang: 'sql', acc: {} };
  const defaults = () => { S.acc = {}; hallazgos.forEach(h => { const d = h.v.def(h.id); S.acc[h.id] = d.accion; }); };
  defaults();
  const accMotivo = h => h.v.def(h.id).motivo;

  root.classList.add('is');
  const left = el('div', 'is-left'), right = el('div', 'is-right');
  root.append(left, right);

  // Tablas
  const cliWrap = el('div', 'is-cli');
  const cliTitle = el('div', 'is-t', 'clientes · PK customerID');
  const cliTables = el('div', 'is-clit');
  const facTitle = el('div', 'is-t', 'facturas · PK factura · FK customerID');
  const facTable = el('table', 'is-tab');
  facTable.setAttribute('aria-label', 'Tabla facturas');
  cliWrap.append(cliTitle, cliTables);
  const evid = el('div', 'is-evid');
  evid.setAttribute('aria-live', 'polite');
  left.append(cliWrap, facTitle, facTable, evid);

  // Controles y hallazgos
  const ctl = el('div', 'is-ctl');
  const bRun = btn('▶ Ejecutar validaciones', () => { S.ran = true; render(); }, 'primary');
  const bReset = btn('Reiniciar', () => { S.ran = false; S.sel = 'pk'; defaults(); render(); });
  const status = el('span', 'is-status');
  status.setAttribute('aria-live', 'polite');
  ctl.append(bRun, bReset, status);
  const fTable = el('table', 'is-find');
  fTable.setAttribute('aria-label', 'Validaciones y hallazgos');
  const fHead = el('thead'), fh = el('tr');
  ['Validación', 'Registro', 'Acción propuesta', 'Motivo'].forEach(t => fh.append(el('th', null, t)));
  fHead.append(fh);
  const fBody = el('tbody');
  fTable.append(fHead, fBody);
  const langs = el('div', 'is-langs');
  langs.setAttribute('role', 'group');
  langs.setAttribute('aria-label', 'Lenguaje del código');
  const lBtns = [['sql', 'SQL (SQLite)'], ['pandas', 'Python · Pandas']].map(([k, t]) => { const b = btn(t, () => { S.lang = k; render(); }); b.dataset.lang = k; langs.append(b); return b; });
  const code = el('div', 'codebox is-code');
  right.append(ctl, fTable, langs, code);

  function render() {
    status.textContent = S.ran ? `${hallazgos.length} hallazgos en ${VALS.length} validaciones` : 'Sin ejecutar';
    bRun.textContent = S.ran ? '▶ Ejecutar de nuevo' : '▶ Ejecutar validaciones';
    const flagged = id => (S.ran ? VALS.filter(v => v.ids.includes(id)) : []);
    const selV = VALS.find(v => v.id === S.sel);

    // clientes en dos mitades
    clear(cliTables);
    const half = Math.ceil(clientes.length / 2);
    [clientes.slice(0, half), clientes.slice(half)].forEach(part => {
      const t = el('table', 'is-tab');
      t.setAttribute('aria-label', 'Tabla clientes');
      const h = el('tr');
      ['customerID', 'Contract', 'Mensual', 'Hallazgo'].forEach(x => h.append(el('th', null, x)));
      const hd = el('thead'); hd.append(h); t.append(hd);
      const b = el('tbody');
      part.forEach(r => {
        const fl = flagged(r.customerID);
        const tr = el('tr', fl.length ? `bad${selV && fl.includes(selV) ? ' sel' : ''}` : '');
        tr.append(el('td', null, r.customerID), el('td', null, show(r.Contract)), el('td', 'num', show(r.MonthlyCharges)), el('td', 'hz', fl.map(v => v.short).join(', ')));
        b.append(tr);
      });
      t.append(b);
      cliTables.append(t);
    });

    // facturas
    clear(facTable);
    const fh2 = el('tr');
    ['factura', 'customerID', 'fecha', 'monto', 'Hallazgo'].forEach(x => fh2.append(el('th', null, x)));
    const fhd = el('thead'); fhd.append(fh2); facTable.append(fhd);
    const fb = el('tbody');
    facturas.forEach(f => {
      const fl = flagged(f.factura);
      const tr = el('tr', fl.length ? `bad${selV && fl.includes(selV) ? ' sel' : ''}` : '');
      tr.append(el('td', null, f.factura), el('td', null, show(f.customerID)), el('td', null, f.fecha), el('td', 'num', f.monto.toFixed(2)), el('td', 'hz', fl.map(v => v.short).join(', ')));
      fb.append(tr);
    });
    facTable.append(fb);

    // hallazgos
    clear(fBody);
    VALS.forEach(v => {
      const hs = hallazgos.filter(h => h.v === v);
      const rowsToShow = S.ran && hs.length ? hs : [null];
      rowsToShow.forEach((h, k) => {
        const tr = el('tr', v.id === S.sel ? 'sel' : '');
        const first = el('td');
        if (k === 0) {
          const b = btn(`${v.name}`, () => { S.sel = v.id; render(); }, 'rowbtn');
          b.setAttribute('aria-pressed', String(v.id === S.sel));
          b.setAttribute('aria-label', `${v.name}, integridad ${v.kind.toLowerCase()}: ver código`);
          first.append(b);
        }
        tr.append(first);
        if (!h) { tr.append(el('td', null, S.ran ? 'sin hallazgos' : '—'), el('td', null, '—'), el('td', null, S.ran ? '' : 'pendiente')); }
        else {
          const rec = h.id === 'C07' ? 'C07 (2 filas)' : h.id;
          const td = el('td', 'ac');
          const sel = el('select');
          sel.id = `acc-${h.id}`;
          sel.setAttribute('aria-label', `Acción para ${rec}`);
          ACC.forEach(([k2, t]) => { const o = el('option', null, t); o.value = k2; sel.append(o); });
          sel.value = S.acc[h.id];
          sel.onchange = () => { S.acc[h.id] = sel.value; renderEvid(); };
          td.append(sel);
          tr.append(el('td', null, rec), td, el('td', 'mot', accMotivo(h)));
        }
        fBody.append(tr);
      });
    });

    // código
    lBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === S.lang)));
    const src = S.lang === 'sql' ? selV.sql : selV.pandas;
    const lang = S.lang === 'sql' ? 'sql' : 'python';
    code.innerHTML = `<div class="code-label"><span>${S.lang === 'sql' ? 'SQL' : 'Python · Pandas'} · ${esc(selV.name)}</span><span class="editor-status">${esc(selV.kind)}</span></div><pre class="editor-code" tabindex="0" aria-label="Código ${S.lang === 'sql' ? 'SQL' : 'Pandas'} de ${esc(selV.name)}">${AcademicCode.rows(src, lang)}</pre>`;
    renderEvid();
  }

  function renderEvid() {
    clear(evid);
    if (!S.ran) { evid.append(el('div', 'is-hint', 'Ejecuta las validaciones para generar el panel de evidencia. Ningún registro se elimina.')); return; }
    const grid = el('div', 'is-eg');
    ACC.forEach(([k, t]) => {
      const mine = hallazgos.filter(h => S.acc[h.id] === k).map(h => (h.id === 'C07' ? 'C07 ×2' : h.id));
      const c = el('div', `is-ec a-${k}`);
      c.append(el('span', null, t), el('b', null, mine.length ? mine.join(', ') : '—'));
      grid.append(c);
    });
    const afectadas = new Set(hallazgos.filter(h => h.id.startsWith('F')).map(h => h.id));
    const pasan = facturas.filter(f => !afectadas.has(f.factura)).map(f => f.factura);
    evid.append(grid, el('div', 'is-ev-t', `Evidencia conservada: ${hallazgos.length} registros afectados con su motivo; nada se borra. Integridad referencial: ${I.fk_validas}/${I.fk_evaluadas} = ${fmt(I.integridad_referencial)} (${I.fk_nula.join(', ')} no evaluable). Facturas sin hallazgo: ${pasan.length} de ${I.facturas}.`));
  }
  render();
}

/* ───────────────────────── Descanso (10 min) ───────────────────────── */

let remaining = 600, deadline = 0, breakInterval = null;
function timerDraw() {
  const mm = Math.floor(remaining / 60), ss = remaining % 60;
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

function bind() {
  // Montaje perezoso (Fase 4, OPT-05): AcademicSimulationHost construye cada simulación al visitar su diapositiva.
  // Estas tres no tienen animación propia: no necesitan suspend.
  if (Q) {
    window.AcademicSimulationHost.register('dimLab', { init: buildDimLab });
    window.AcademicSimulationHost.register('gateSim', { init: buildGateSim });
    window.AcademicSimulationHost.register('integritySim', { init: buildIntegritySim });
  }
  if ($('timerStart') && $('timerReset') && $('timerDisplay') && $('timerFill')) bindTimer();
}
bind();

// El temporizador de descanso sigue corriendo al cambiar de diapositiva (como en las clases 01 y 02).
window.AcademicSimulations = { stop() { if (window.C03LabSims && typeof window.C03LabSims.stop === 'function') window.C03LabSims.stop(); } };
})();
