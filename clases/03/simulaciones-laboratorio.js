/*
 * Clase 03 · simulaciones del laboratorio de validación (RF-C03-06) y del monitoreo histórico (RF-C03-07).
 *   #pipelineSim  Pipeline de validación en 9 pasos con código pandas sincronizado con el estado de los datos.
 *   #monitorSim   Gráfico accesible de 8 lotes, umbrales, incidencia, hipótesis frente a causa confirmada y roles.
 * Todo número se calcula con C03Quality (clases/03/calidad-motor.js); aquí no hay porcentajes escritos a mano.
 * El código pandas mostrado es el que se verificó con Python sobre tests/fixtures/c03/dataset.json y
 * reproduce los resultados de expected.json. No se ejecuta código del visitante. Sin llamadas externas.
 * Depende de AcademicCode y C03Quality. Inyecta sus propios estilos (no requiere hoja CSS adicional).
 */
(function () {
'use strict';

const Q = window.C03Quality;
const D = Q.DATA;

/* ───────────────────────── utilidades ───────────────────────── */

const $ = id => document.getElementById(id);
const esc = s => AcademicCode.escape(String(s));
const fp = v => (v === null || v === undefined ? '—' : `${v.toFixed(1).replace('.', ',')} %`);
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const fecha = iso => { const [y, m, d] = iso.split('-').map(Number); return `${d}-${MES[m - 1]}-${y}`; };
const fechaCorta = iso => { const [, m, d] = iso.split('-').map(Number); return `${d}-${MES[m - 1]}`; };
const reduceMotion = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const SVGNS = 'http://www.w3.org/2000/svg';

function h(tag, cls, text, attrs) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text !== undefined && text !== null) el.textContent = text;
  if (attrs) Object.keys(attrs).forEach(k => el.setAttribute(k, attrs[k]));
  return el;
}
function sv(tag, attrs, text) {
  const el = document.createElementNS(SVGNS, tag);
  if (attrs) Object.keys(attrs).forEach(k => el.setAttribute(k, attrs[k]));
  if (text !== undefined) el.textContent = text;
  return el;
}

/* ───────────────────────── estilos ───────────────────────── */

const STYLE = `
.c3l-pl{display:grid;grid-template-columns:466px minmax(0,1fr);gap:14px;height:452px;font-size:15px;line-height:1.25}
.c3l-left{display:flex;flex-direction:column;gap:6px;min-width:0;min-height:0}
.c3l-right{display:flex;flex-direction:column;gap:6px;min-width:0;min-height:0}
.c3l-pl .c3l-ctl{display:flex;align-items:center;gap:8px;flex-wrap:nowrap;flex:none}
.c3l-pl .c3l-ctl button.c3l-btn,.c3l-mon button.c3l-btn{padding:5px 11px;font-size:15px;line-height:22px;min-height:34px;flex:none;width:auto;min-width:0;text-align:center}
.c3l-pl .c3l-ctl .c3l-count{margin-left:auto;color:var(--cyan);font:600 15px ui-monospace,Consolas,monospace;white-space:nowrap}
.c3l-pl .codebox{flex:1;min-height:0;display:flex;flex-direction:column;align-self:auto}
.c3l-pl .codebox .code-label{flex:none;font-size:15px;padding:7px 12px}
.slide.sim .c3l-pl .codebox pre.editor-code{flex:1;min-height:0;overflow:auto;font-size:15px!important;line-height:1.3!important;padding:5px 0!important;margin:0;scroll-behavior:auto}
.c3l-pl .editor-line{grid-template-columns:30px minmax(0,1fr);padding:1px 8px 1px 0;min-height:0}
.slide.sim .c3l-pl .editor-line .line-no{padding-right:9px;font-size:15px}
.c3l-narr{flex:none;height:76px;overflow:hidden;border-left:3px solid var(--green);background:#081811;padding:6px 11px;font-size:15px;line-height:1.3}
.c3l-tablewrap{flex:none;height:322px;border:1px solid #303d4b;border-radius:8px;overflow:hidden;background:#05080b}
.c3l-tablewrap:focus-visible{outline:3px solid var(--cyan);outline-offset:2px}
.c3l-tbl{width:100%;border-collapse:collapse;table-layout:auto;font-size:15px;line-height:1.1;white-space:nowrap}
.slide.sim .c3l-tbl th,.slide.sim .c3l-tbl td{font-size:15px;padding:2px 5px;height:20px;text-align:left;border-bottom:1px solid #1d262f;overflow:visible;overflow-wrap:normal}
.slide.sim .c3l-tbl thead th{height:38px;white-space:normal;vertical-align:bottom;background:#111820;color:#c8d2dc;font-weight:650;border-bottom:1px solid #3a4856;line-height:1.1}
.c3l-tbl thead th.req{box-shadow:inset 0 -3px 0 var(--cyan)}
.c3l-tbl thead th.rule{box-shadow:inset 0 -3px 0 var(--violet)}
.c3l-tbl td:first-child{font-family:Consolas,monospace;color:#c8d2dc}
.c3l-tbl td.f-miss{background:#33260f;color:var(--amber);box-shadow:inset 0 0 0 1px #8a6a2d}
.c3l-tbl td.f-bad{background:#34191e;color:var(--red);box-shadow:inset 0 0 0 1px #794049}
.c3l-tbl td.f-inc{background:#241d3d;color:var(--violet);box-shadow:inset 0 0 0 1px #5d4d99}
.c3l-tbl td.f-dif{background:#10303a;color:var(--cyan);box-shadow:inset 0 0 0 1px #407d91}
.c3l-tbl td.f-dup{background:#34191e;color:var(--red);box-shadow:inset 0 0 0 1px #794049}
.c3l-tbl td.f-fix{background:#0d251b;color:var(--green);box-shadow:inset 0 0 0 1px #2f7a58}
.c3l-tbl tr.rowflag td:first-child{border-left:3px solid var(--amber)}
.c3l-tbl tr.quar td{opacity:.6;text-decoration:line-through;text-decoration-color:#7a8794}
.c3l-tbl tr.quar td:first-child{text-decoration:none;opacity:1;color:var(--amber)}
.slide.sim .c3l-tbl .g{margin-left:4px;font-size:15px;opacity:.95}
.c3l-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.c3l-legend{flex:none;height:20px;color:var(--muted);font-size:15px;line-height:20px;white-space:nowrap;overflow:hidden}
.c3l-res{flex:none;height:94px;border:1px solid #303d4b;border-radius:8px;background:#0a1016;padding:6px 10px;overflow:hidden;font-size:15px;line-height:1.3}
.c3l-res .rl{margin:0 0 1px}
.c3l-res .rl b{color:var(--cyan);font-weight:650}
.c3l-tiles{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;height:100%}
.c3l-tile{border:1px solid #303d4b;border-radius:6px;padding:2px 6px;background:#0d141d;min-width:0;line-height:1.2}
.c3l-tile .tn{color:var(--muted);font-weight:650;white-space:nowrap}
.c3l-tile .tc{font:650 15px ui-monospace,Consolas,monospace;color:var(--white);white-space:nowrap}
.c3l-tile .tp{color:#c8d2dc;white-space:nowrap}
.c3l-tile .tg{font-weight:700;white-space:nowrap}
.c3l-tile.pass{border-color:#2f7a58}.c3l-tile.pass .tg{color:var(--green)}
.c3l-tile.fail{border-color:#8a4048}.c3l-tile.fail .tg{color:var(--red)}
.c3l-mon{display:grid;grid-template-columns:minmax(0,1fr) 520px;gap:16px;height:482px;font-size:15px;line-height:1.3}
.c3l-chartcol{display:flex;flex-direction:column;gap:6px;min-width:0;min-height:0}
.c3l-chart{flex:none;border:1px solid #303d4b;border-radius:8px;background:#05080b;overflow:hidden}
.c3l-chart svg{display:block;width:100%;height:auto}
.c3l-chart text{font-family:Inter,'Segoe UI',Arial,sans-serif;font-size:15px;fill:#c8d2dc}
.c3l-lots{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px;flex:none}
.c3l-lots button.c3l-btn{padding:4px 2px;width:100%}
.c3l-lots button[aria-pressed=true]{border-color:var(--cyan);background:#10303a;color:var(--cyan)}
.c3l-lots button.breach{color:var(--red);border-color:#8a4048}
.c3l-lots button.breach[aria-pressed=true]{background:#34191e;border-color:var(--red)}
.c3l-note{flex:none;border-left:3px solid var(--amber);background:#241b0a;padding:5px 10px;color:#f1dcb5}
.c3l-detail{border:1px solid #303d4b;border-radius:8px;background:#0a1016;padding:8px 12px;overflow:hidden;min-height:0;display:flex;flex-direction:column;gap:5px}
.c3l-detail h3{margin:0;font-size:18px;line-height:1.2;color:var(--white);display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.c3l-chip{display:inline-block;padding:0 8px;border-radius:5px;border:1px solid;font-size:15px;font-weight:700;line-height:22px}
.c3l-chip.ok{color:var(--green);border-color:#2f7a58;background:#0d251b}
.c3l-chip.ko{color:var(--red);border-color:#8a4048;background:#34191e}
.c3l-mt{width:100%;border-collapse:collapse;font-size:15px;table-layout:auto}
.slide.sim .c3l-mt th,.slide.sim .c3l-mt td{padding:2px 5px;border-bottom:1px solid #1d262f;text-align:left;white-space:nowrap;font-size:15px}
.c3l-mt th{color:var(--muted);font-weight:650}
.c3l-mt td.ko{color:var(--red);font-weight:700}.c3l-mt td.ok{color:var(--green)}
.c3l-box{border-left:3px solid #407d91;padding:3px 9px;background:#0d1a22}
.c3l-box.conf{border-left-color:var(--green);background:#081811}
.c3l-box.hyp{border-left-color:var(--amber);background:#241b0a}
.c3l-box b{color:var(--white)}
.c3l-detail button.c3l-btn{align-self:flex-start}
.c3l-roles{margin:0;padding:0;list-style:none}
.c3l-roles li{margin:0 0 2px}
.c3l-roles b{color:var(--cyan)}
@media (prefers-reduced-motion:reduce){.c3l-pl *,.c3l-mon *{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
`;
(function injectStyle() {
  if (document.getElementById('c03-lab-styles')) return;
  const st = document.createElement('style');
  st.id = 'c03-lab-styles';
  st.textContent = STYLE;
  document.head.appendChild(st);
})();

/* ═════════════════════ 1. Pipeline de validación (RF-C03-06) ═════════════════════ */

/* Código pandas verificado con Python sobre dataset.json (tmp/c03/agente-laboratorio/check.py). */
const CODE = [
  "import json, numpy as np, pandas as pd",
  "datos = json.load(open('dataset.json', encoding='utf-8'))",
  "df = pd.DataFrame(datos['lote'])",
  "ref = pd.DataFrame(datos['referencia']['registros'])",
  "OBLIG = ['customerID', 'gender', 'Contract', 'tenure',",
  "         'MonthlyCharges', 'TotalCharges', 'email', 'Churn']",
  "n = df.groupby('customerID').cumcount() + 1",
  "sufijo = np.where(n > 1, '·' + n.astype(str), '')",
  "df.index = (df['customerID'] + sufijo).rename('fila')",
  "print(df.shape, df['customerID'].nunique())",
  "DOM = {'gender': ['Female', 'Male'], 'Churn': ['Yes', 'No'],",
  "       'Contract': ['Month-to-month', 'One year', 'Two year']}",
  "NUM = r'[+-]?(\\d+\\.?\\d*|\\.\\d+)'",
  "UMBRAL = {'completitud': 95, 'validez': 98, 'consistencia': 95,",
  "          'exactitud': 95, 'unicidad': 100}",
  "num = lambda s: pd.to_numeric(s.where(s.str.fullmatch(NUM)), errors='coerce')",
  "def validar(d):",
  "    txt = d[OBLIG].fillna('').astype(str).apply(lambda s: s.str.strip())",
  "    vacio = txt.eq('')",
  "    ok = pd.DataFrame({",
  "        'customerID': txt.customerID.str.fullmatch(r'C\\d{2}'),",
  "        'tenure': txt.tenure.str.fullmatch(r'\\d+'),",
  "        'MonthlyCharges': num(txt.MonthlyCharges) > 0,",
  "        'TotalCharges': num(txt.TotalCharges) >= 0,",
  "        'email': txt.email.str.fullmatch(r'[^@\\s]+@[^@\\s]+\\.[^@\\s]+'),",
  "        **{c: txt[c].isin(v) for c, v in DOM.items()}})[OBLIG] & ~vacio",
  "    t, m, tot = num(txt.tenure), num(txt.MonthlyCharges), num(txt.TotalCharges)",
  "    evaluable = ok[['tenure', 'MonthlyCharges', 'TotalCharges']].all(axis=1)",
  "    conforme = ((t == 0) & (tot == 0)) | ((t >= 1) & (tot >= m))",
  "    mg = d.merge(ref, on='customerID', how='left',",
  "                 suffixes=('', '_ref')).set_axis(d.index)",
  "    verificable = mg['Contract_ref'].notna()",
  "    coincide = ((txt.Contract == mg['Contract_ref']) &",
  "                (m.round(2) == mg['MonthlyCharges_ref'].round(2)))",
  "    return dict(vacio=vacio, ok=ok, evaluable=evaluable, conforme=conforme,",
  "                verificable=verificable, coincide=coincide)",
  "r = validar(df)",
  "exc = []",
  "for c in OBLIG:",
  "    exc += [(f, c, 'faltante') for f in df.index[r['vacio'][c]]]",
  "    mal = ~r['ok'][c] & ~r['vacio'][c]",
  "    exc += [(f, c, 'inválido') for f in df.index[mal]]",
  "exc += [(f, 'TotalCharges', 'inconsistente')",
  "        for f in df.index[r['evaluable'] & ~r['conforme']]]",
  "exc += [(f, 'Contract/MonthlyCharges', 'no coincide')",
  "        for f in df.index[r['verificable'] & ~r['coincide']]]",
  "exc += [(f, 'customerID', 'clave duplicada')",
  "        for f in df.index[df.duplicated('customerID', keep=False)]]",
  "excepciones = pd.DataFrame(exc, columns=['fila', 'columna', 'tipo'])",
  "print(excepciones['tipo'].value_counts())",
  "def indicadores(d, r):",
  "    pres = int((~r['vacio']).sum().sum())",
  "    ev, ve = r['evaluable'], r['verificable']",
  "    return {'completitud': (pres, r['vacio'].size),",
  "            'validez': (int(r['ok'].sum().sum()), pres),",
  "            'consistencia': (int((ev & r['conforme']).sum()), int(ev.sum())),",
  "            'exactitud': (int((ve & r['coincide']).sum()), int(ve.sum())),",
  "            'unicidad': (d['customerID'].nunique(), len(d))}",
  "ind = indicadores(df, r)",
  "for k, (a, b) in ind.items():",
  "    print(f'{k}: {a}/{b} = {100 * a / b:.1f} % (umbral {UMBRAL[k]})')",
  "print('cobertura exactitud:', int(r['verificable'].sum()), '/', len(df))",
  "cuarentena = df[df['customerID'].isin(['C12', 'C07'])]",
  "limpio = df.drop(cuarentena.index)",
  "limpio.loc['C04', 'MonthlyCharges'] = '45.30'",
  "limpio.loc[['C06', 'C10'], 'Contract'] = 'Two year'",
  "r2 = validar(limpio)",
  "ind2 = indicadores(limpio, r2)",
  "for k, (a, b) in ind2.items():",
  "    print(f'{k}: {a}/{b} = {100 * a / b:.1f} % (umbral {UMBRAL[k]})')",
  "fmt = lambda a, b: f'{a}/{b} = {100 * a / b:.1f} %'",
  "reporte = pd.DataFrame({'antes': {k: fmt(*v) for k, v in ind.items()},",
  "                        'después': {k: fmt(*v) for k, v in ind2.items()}})",
  "print(reporte)"
];

const STEPS = [
  { t: 'Cargar datos', lines: [0, 3] },
  { t: 'Identificar estructura', lines: [4, 9] },
  { t: 'Definir reglas', lines: [10, 15] },
  { t: 'Ejecutar validaciones', lines: [16, 36] },
  { t: 'Identificar excepciones', lines: [37, 49] },
  { t: 'Calcular indicadores', lines: [50, 61] },
  { t: 'Proponer remediaciones', lines: [62, 65] },
  { t: 'Revalidar', lines: [66, 69] },
  { t: 'Generar reporte', lines: [70, 73] }
];
const LAST = STEPS.length - 1;

/* Estados calculados con el motor: antes (13 filas) y después de remediar (10 filas). */
const ROWS = D.lote;
const LAB = Q.labels(ROWS);
const BEFORE = Q.evaluate(ROWS);
const REM = Q.remediate();
const AFTER = Q.evaluate(REM.limpio);
const AISLAR = new Set(D.remediacion.aislar.map(a => a.customerID));
const QUAR = new Set(LAB.filter((_, i) => AISLAR.has(ROWS[i].customerID)));
const VCOLS = ['gender', 'Contract', 'tenure', 'MonthlyCharges', 'TotalCharges', 'email', 'Churn'];
const FIX = {};
D.remediacion.corregir.forEach(c => { FIX[`${c.customerID}|${c.columna}`] = c.nuevo; });
/* Filas visibles en la tabla tras remediar: las limpias con sus valores corregidos y las aisladas con su valor original. */
const LIMPIO_LAB = Q.labels(REM.limpio);
const VIEW_AFTER = LAB.map((lab, i) => (QUAR.has(lab) ? ROWS[i] : REM.limpio[LIMPIO_LAB.indexOf(lab)]));

const RULES = ['completitud', 'validez', 'consistencia', 'exactitud', 'unicidad'];
const UNIT = { completitud: 'celdas presentes', validez: 'celdas válidas', consistencia: 'conformes', exactitud: 'coinciden', unicidad: 'claves distintas' };
const RULE_NAME = { completitud: 'Completitud', validez: 'Validez', consistencia: 'Consistencia', exactitud: 'Exactitud', unicidad: 'Unicidad' };
function counts(ev) {
  return {
    completitud: [ev.completitud.presentes, ev.completitud.celdas],
    validez: [ev.validez.conformes, ev.validez.evaluadas],
    consistencia: [ev.consistencia.conformes, ev.consistencia.evaluados],
    exactitud: [ev.exactitud.confirmados.length, ev.exactitud.verificables],
    unicidad: [ev.unicidad.claves_distintas, ev.unicidad.registros]
  };
}
const CNT_BEFORE = counts(BEFORE);
const CNT_AFTER = counts(AFTER);
const gateOf = (c, rule) => Q.gate({ evaluados: c[1], conformes: c[0], umbral: D.umbrales_ilustrativos[rule].minimo });
const GATE_BEFORE = Object.fromEntries(RULES.map(r => [r, gateOf(CNT_BEFORE[r], r)]));
const GATE_AFTER = Object.fromEntries(RULES.map(r => [r, gateOf(CNT_AFTER[r], r)]));
const passCount = g => RULES.filter(r => g[r].estado === 'PASS').length;

function flagMap(ev) {
  const m = new Map();
  const add = (lab, col, cls) => { const k = `${lab}|${col}`; if (!m.has(k)) m.set(k, []); m.get(k).push(cls); };
  ev.completitud.faltantes.forEach(([lab, col]) => add(lab, col, 'miss'));
  ev.validez.invalidas.forEach(([lab, col]) => add(lab, col, 'bad'));
  ev.consistencia.no_conformes.forEach(lab => ['tenure', 'MonthlyCharges', 'TotalCharges'].forEach(c => add(lab, c, 'inc')));
  ev.exactitud.detalle.forEach(d => d.diferencias.forEach(x => add(d.id, x.columna, 'dif')));
  ev.unicidad.filas_en_conflicto.forEach(lab => add(lab, 'customerID', 'dup'));
  return m;
}
const FLAGS_BEFORE = flagMap(BEFORE);
const FLAGS_AFTER = flagMap(AFTER);
const GLYPH = { miss: ['∅', 'faltante'], bad: ['✕', 'inválido'], inc: ['⇄', 'inconsistente'], dif: ['≠', 'no coincide con la referencia'], dup: ['⧉', 'clave duplicada'], fix: ['✎', 'corregido'] };

let plStep = 0;
let plTimer = null;

function plStop() {
  if (plTimer !== null) { clearInterval(plTimer); plTimer = null; }
  const b = $('plPlay');
  if (b) { b.textContent = '▶ Reproducir'; b.setAttribute('aria-pressed', 'false'); }
}

function showVal(v) { return v === null || v === undefined ? 'None' : v === '' ? "''" : String(v); }

function renderTable(k) {
  const wrap = $('plTable');
  if (!wrap) return;
  const rem = k >= 6;
  const flags = k >= 3 ? (rem ? FLAGS_AFTER : FLAGS_BEFORE) : new Map();
  const tbl = h('table', 'c3l-tbl', null, { 'aria-label': `Los 13 registros del lote en el paso ${k + 1}` });
  const thead = h('thead');
  const tr = h('tr');
  const heads = ['fila', ...VCOLS];
  heads.forEach((c, i) => {
    const th = h('th', k === 1 && i > 0 ? 'req' : k === 2 && i > 0 && ['gender', 'Contract', 'Churn'].includes(c) ? 'rule' : '', c === 'MonthlyCharges' ? 'Monthly​Charges' : c === 'TotalCharges' ? 'Total​Charges' : c, { scope: 'col' });
    if (c === 'MonthlyCharges' || c === 'TotalCharges') th.setAttribute('title', c);
    if (k === 1 && i === 0) th.className = 'req';
    tr.append(th);
  });
  thead.append(tr);
  tbl.append(thead);
  const tb = h('tbody');
  ROWS.forEach((r0, i) => {
    const lab = LAB[i];
    const quar = rem && QUAR.has(lab);
    const r = rem ? VIEW_AFTER[i] : r0;
    const tr2 = h('tr', quar ? 'quar' : '');
    let any = false;
    const cells = ['customerID', ...VCOLS];
    cells.forEach((c, ci) => {
      const td = h('td');
      let val = ci === 0 ? lab : r[c];
      let cls = '';
      let gl = null;
      let srAll = null;
      if (!quar) {
        const fx = rem && FIX[`${r0.customerID}|${c}`];
        if (fx) { cls = 'f-fix'; gl = 'fix'; any = true; val = fx; }
        else {
          const f = flags.get(`${lab}|${c}`);
          if (f) { cls = `f-${f[0]}`; gl = f[0]; any = true; srAll = f; }
        }
      }
      if (cls) td.className = cls;
      td.append(document.createTextNode(ci === 0 ? String(val) : showVal(val)));
      if (gl) {
        const g = h('span', 'g', GLYPH[gl][0], { 'aria-hidden': 'true' });
        td.append(g, h('span', 'c3l-sr', ` (${(srAll || [gl]).map(x => GLYPH[x][1]).join(' y ')})`));
      }
      if (ci === 0 && quar) {
        td.append(h('span', 'g', '⊘', { 'aria-hidden': 'true' }), h('span', 'c3l-sr', ' (en cuarentena)'));
      }
      tr2.append(td);
    });
    if (k >= 4 && any && !quar) tr2.classList.add('rowflag');
    tb.append(tr2);
  });
  tbl.append(tb);
  wrap.replaceChildren(tbl);
}

function renderLegend(k) {
  const el = $('plLegend');
  if (!el) return;
  if (k <= 2) el.textContent = k === 1 ? 'Subrayado cian: columnas obligatorias · telefono (opcional) no se muestra' : k === 2 ? 'Subrayado violeta: columnas con dominio cerrado · telefono (opcional) no se muestra' : '';
  else if (k < 6) el.textContent = '∅ faltante · ✕ inválido · ⇄ inconsistente · ≠ no coincide con la referencia · ⧉ clave duplicada';
  else el.textContent = '✎ corregida con evidencia · ⊘ cuarentena (se conserva) · el resto: lo que sigue pendiente';
  if (k === 0) el.textContent = 'Valores como texto, igual que en un CSV; None = dato ausente · telefono (opcional) no se muestra';
}

function tiles(k) {
  const wrap = h('div', 'c3l-tiles');
  RULES.forEach(rule => {
    const a = CNT_BEFORE[rule], b = CNT_AFTER[rule];
    const gB = GATE_BEFORE[rule], gA = GATE_AFTER[rule];
    const umb = D.umbrales_ilustrativos[rule].minimo;
    const t = h('div', 'c3l-tile');
    t.append(h('div', 'tn', RULE_NAME[rule]));
    if (k === 2) {
      t.append(h('div', 'tc', `umbral ≥${umb}`), h('div', 'tp', `criticidad`), h('div', 'tg', D.umbrales_ilustrativos[rule].criticidad));
    } else if (k === 3) {
      t.append(h('div', 'tc', `${a[0]}/${a[1]}`), h('div', 'tp', UNIT[rule]));
    } else if (k === 5) {
      t.classList.add(gB.estado === 'PASS' ? 'pass' : 'fail');
      t.append(h('div', 'tc', `${a[0]}/${a[1]}`), h('div', 'tp', `${fp(gB.indicador)} ≥${umb}`), h('div', 'tg', gB.estado));
    } else if (k === 7) {
      t.classList.add(gA.estado === 'PASS' ? 'pass' : 'fail');
      t.append(h('div', 'tc', `${a[0]}/${a[1]}→${b[0]}/${b[1]}`), h('div', 'tp', `${fp(gB.indicador).replace(' %', '')}→${fp(gA.indicador)}`), h('div', 'tg', gA.estado));
    } else {
      t.classList.add(gA.estado === 'PASS' ? 'pass' : 'fail');
      t.append(h('div', 'tc', `${b[0]}/${b[1]}`), h('div', 'tp', `${fp(gA.indicador)} ≥${umb}`), h('div', 'tg', `${gB.estado}→${gA.estado}`));
    }
    wrap.append(t);
  });
  return wrap;
}

const line = (label, text) => { const p = h('p', 'rl'); p.append(h('b', null, label), document.createTextNode(` ${text}`)); return p; };
const joinList = a => a.join(' · ');

function groupExc() {
  const f = BEFORE.completitud.faltantes.map(([l, c]) => `${l} ${c}`);
  const inv = BEFORE.validez.invalidas.map(([l, c]) => `${l} ${c}`);
  const inc = BEFORE.consistencia.no_conformes;
  const dif = BEFORE.exactitud.detalle.map(d => `${d.id} ${d.diferencias.map(x => x.columna).join('+')}`);
  const dup = BEFORE.unicidad.filas_en_conflicto;
  return { f, inv, inc, dif, dup, total: f.length + inv.length + inc.length + dif.length + dup.length };
}

function renderResults(k) {
  const box = $('plRes');
  if (!box) return;
  const nuevos = [];
  if (k === 0) {
    nuevos.push(line('df:', `${BEFORE.registros} filas × ${Object.keys(ROWS[0]).length} columnas, todo como texto.`));
    nuevos.push(line('ref:', `${D.referencia.registros.length} contratos verificados; solo cubren parte de los clientes.`));
    nuevos.push(line('Aún no hay indicadores:', 'cargar no es medir.'));
  } else if (k === 1) {
    nuevos.push(line(`Obligatorias (${D.columnas_obligatorias.length}):`, `${D.columnas_obligatorias.join(', ')}.`));
    nuevos.push(line('Opcional:', `${D.columnas_opcionales.join(', ')}, ${BEFORE.opcional_telefono.presentes}/${BEFORE.registros} presentes; no entra en la completitud.`));
    nuevos.push(line('Clave customerID:', `${BEFORE.unicidad.claves_distintas} distintas en ${BEFORE.unicidad.registros} filas; la repetida se rotula ${BEFORE.unicidad.filas_en_conflicto[1]}.`));
  } else if (k === 2 || k === 3 || k === 5 || k === 7 || k === 8) {
    box.replaceChildren(tiles(k));
    return;
  } else if (k === 4) {
    const g = groupExc();
    nuevos.push(line(`${g.total} excepciones —`, `Faltantes ${g.f.length}: ${joinList(g.f)}`));
    nuevos.push(line(`Inválidos ${g.inv.length}:`, `${joinList(g.inv)} · Inconsistente ${g.inc.length}: ${g.inc.join(', ')} · No coincide ${g.dif.length}: ${joinList(g.dif)} · Clave duplicada ${g.dup.length}: ${g.dup.join(', ')}`));
  } else if (k === 6) {
    const R = D.remediacion;
    nuevos.push(line(`Corregir con evidencia (${R.corregir.length}):`, joinList(R.corregir.map(c => `${c.customerID} ${c.columna}→${c.nuevo}`)) + '.'));
    nuevos.push(line(`Cuarentena (${QUAR.size} filas, se conservan):`, `${joinList([...QUAR])}. `));
    nuevos.push(line('Investigar:', `${R.investigar.map(x => x.customerID).join(', ')} · Pedir al origen: ${R.solicitar_al_origen.map(x => `${x.customerID} email`).join(', ')}.`));
  }
  box.replaceChildren(...nuevos);
}

function narrative(k) {
  const g = groupExc();
  switch (k) {
    case 0: return 'El lote entra como texto, sin interpretar nada. df y ref existen; todavía no se midió ni se corrigió.';
    case 1: return `Cada fila recibe un rótulo con su clave: la segunda aparición de C07 queda como ${BEFORE.unicidad.filas_en_conflicto[1]}. Hay ${D.columnas_obligatorias.length} columnas obligatorias.`;
    case 2: return 'Dominios cerrados, formatos y la regla tenure/TotalCharges se declaran antes de medir. Umbrales y criticidad: ilustrativos.';
    case 3: return `validar() devuelve máscaras por celda: ${g.f.length} faltantes, ${g.inv.length} inválidos, ${g.inc.length} inconsistente y ${g.dif.length} que no coinciden con la referencia.`;
    case 4: return `${g.total} excepciones con fila, columna y tipo. Un registro puede acumular varias; todavía no se corrige nada.`;
    case 5: return `Cada indicador es conformes entre evaluables. Exactitud ${CNT_BEFORE.exactitud[0]}/${CNT_BEFORE.exactitud[1]} con cobertura ${BEFORE.exactitud.verificables}/${BEFORE.registros} (${fp(BEFORE.exactitud.cobertura)}). Cumplen ${passCount(GATE_BEFORE)} de ${RULES.length}.`;
    case 6: return 'Se corrige solo con evidencia, se aísla sin borrar y lo demás se investiga o se devuelve al origen. Aún no se revalida.';
    case 7: return `Sobre ${AFTER.registros} filas: validez, exactitud y unicidad cumplen. Consistencia baja (${CNT_BEFORE.consistencia.join('/')}→${CNT_AFTER.consistencia.join('/')}) porque sale del denominador una fila conforme (C07·2).`;
    default: return `El reporte compara antes y después, con la decisión por regla: cumplen ${passCount(GATE_AFTER)} de ${RULES.length}. Completitud no sube: no se imputó ningún correo.`;
  }
}

function renderCode(k) {
  const el = $('plCode');
  if (!el) return;
  const [a, b] = STEPS[k].lines;
  let from = a, to = b;
  if (b - a < 5) { from = Math.max(0, a - 1); to = Math.min(CODE.length - 1, b + 1); }
  const lines = CODE.slice(from, to + 1).map((l, i) => AcademicCode.rows(l, 'python', from + i >= a && from + i <= b ? from + i : -1, from + i)).join('');
  el.innerHTML = `<div class="code-label"><span>Python · pandas</span><span class="editor-status">Paso ${k + 1}: ${esc(STEPS[k].t)}</span></div><pre class="editor-code" tabindex="0" aria-label="Código pandas del paso ${k + 1}">${lines}</pre>`;
  const pre = el.querySelector('pre');
  if (pre) pre.scrollTop = 0;
}

function renderPipeline() {
  const k = plStep;
  renderCode(k);
  renderTable(k);
  renderLegend(k);
  renderResults(k);
  $('plNarr').textContent = `${k + 1}. ${STEPS[k].t}. ${narrative(k)}`;
  $('plCount').textContent = `${k + 1} / ${STEPS.length}`;
  $('plPrev').disabled = k === 0;
  $('plNext').disabled = k === LAST;
}
function plGo(k) { plStep = Math.max(0, Math.min(LAST, k)); renderPipeline(); }

function plPlay() {
  if (plTimer !== null) { plStop(); return; }
  if (plStep >= LAST) plGo(0);
  const b = $('plPlay');
  b.textContent = 'Ⅱ Pausa';
  b.setAttribute('aria-pressed', 'true');
  plTimer = setInterval(() => {
    if (plStep >= LAST) { plStop(); return; }
    plGo(plStep + 1);
    if (plStep >= LAST) plStop();
  }, reduceMotion() ? 4200 : 3000);
}

function buildPipeline(root) {
  root.replaceChildren();
  const wrap = h('div', 'c3l-pl');
  const left = h('div', 'c3l-left');
  const ctl = h('div', 'sim-controls c3l-ctl', null, { role: 'group', 'aria-label': 'Controles del pipeline' });
  const mk = (id, txt, cls) => h('button', `c3l-btn ${cls || ''}`.trim(), txt, { id, type: 'button' });
  const play = mk('plPlay', '▶ Reproducir', 'primary'); play.setAttribute('aria-pressed', 'false');
  ctl.append(play, mk('plPrev', 'Anterior'), mk('plNext', 'Siguiente'), mk('plReset', 'Reiniciar'), h('span', 'c3l-count', '', { id: 'plCount' }));
  const code = h('div', 'codebox', null, { id: 'plCode' });
  const narr = h('div', 'c3l-narr', '', { id: 'plNarr', 'aria-live': 'polite', 'aria-atomic': 'true' });
  left.append(ctl, code, narr);
  const right = h('div', 'c3l-right');
  const tw = h('div', 'c3l-tablewrap', null, { id: 'plTable', role: 'region', tabindex: '0', 'aria-label': 'Tabla de los 13 registros con las celdas afectadas' });
  const lg = h('div', 'c3l-legend', '', { id: 'plLegend' });
  const res = h('div', 'c3l-res', null, { id: 'plRes', role: 'group', 'aria-label': 'Resultados e indicadores del paso' });
  right.append(tw, lg, res);
  wrap.append(left, right);
  root.append(wrap);
  play.onclick = plPlay;
  $('plPrev').onclick = () => { plStop(); plGo(plStep - 1); };
  $('plNext').onclick = () => { plStop(); plGo(plStep + 1); };
  $('plReset').onclick = () => { plStop(); plGo(0); };
  renderPipeline();
}

/* ═════════════════════ 2. Monitoreo histórico (RF-C03-07) ═════════════════════ */

const MON = D.monitoreo;
const MQ = Q.monitoring();
const INDS = [
  { key: 'completitud_email', name: 'Completitud del correo', n: l => l.email_presentes, d: l => l.registros, color: '#66d9ef', dash: '', marker: 'c', rule: 'completitud' },
  { key: 'integridad_referencial', name: 'Integridad referencial', n: l => l.fk_validas, d: l => l.fk_evaluadas, color: '#57e3a0', dash: '7 4', marker: 's', rule: 'integridad_referencial' },
  { key: 'validez_contract', name: 'Validez de Contract', n: l => l.contract_validos, d: l => l.registros, color: '#b8a2ff', dash: '2 4', marker: 't', rule: 'validez' }
];
const BREACH = Object.fromEntries(MQ.lotes.map(x => [x.lote, x.incumple]));
const LOTS = MON.lotes.map(l => l.lote);
const INC_LOTS = MQ.lotes_con_incumplimiento;
const REVAL = LOTS.filter(id => { const x = MQ.lotes.find(q => q.lote === id); return x.fecha > INC_LOTS.map(i => MQ.lotes.find(q => q.lote === i).fecha).sort().pop(); });

let monSel = INC_LOTS[0] || LOTS[0];
const monInv = {};

function monSvg() {
  const W = 640, H = 322, L = 52, R = 88, T = 14, B = 40;
  const PW = W - L - R, PH = H - T - B;
  const YMIN = 78, YMAX = 101;
  const x = i => L + (PW * (i + 0.5)) / LOTS.length;
  const y = v => T + PH * (1 - (v - YMIN) / (YMAX - YMIN));
  const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-labelledby': 'monTitle monDesc' });
  svg.append(sv('title', { id: 'monTitle' }, 'Tres indicadores de calidad en ocho lotes semanales'));
  const brLots = INC_LOTS.join(' y ');
  svg.append(sv('desc', { id: 'monDesc' }, `Completitud del correo, integridad referencial y validez de Contract de S1 a S8 con sus umbrales (${MON.umbrales.completitud_email}, ${MON.umbrales.integridad_referencial} y ${MON.umbrales.validez_contract}). La completitud del correo cae por debajo del umbral en ${brLots}; el resto de lotes cumple. Selecciona un lote con los botones inferiores para ver sus conteos.`));
  // cuadrícula y eje Y
  [80, 85, 90, 95, 100].forEach(v => {
    svg.append(sv('line', { x1: L, x2: L + PW, y1: y(v), y2: y(v), stroke: '#1d262f', 'stroke-width': 1 }));
    svg.append(sv('text', { x: L - 8, y: y(v) + 5, 'text-anchor': 'end' }, String(v)));
  });
  svg.append(sv('text', { x: 4, y: 12, 'text-anchor': 'start', style: 'fill:#a8b2bf' }, '%'));
  // banda del lote seleccionado y zonas clicables
  LOTS.forEach((id, i) => {
    const bw = PW / LOTS.length;
    const band = sv('rect', { x: L + bw * i, y: T, width: bw, height: PH, fill: id === monSel ? 'rgba(102,217,239,.14)' : 'transparent', 'data-lot': id, 'aria-hidden': 'true', style: 'cursor:pointer' });
    band.addEventListener('click', () => monSelect(id));
    svg.append(band);
  });
  // evento del despliegue (27-nov), proporcional a las fechas de S4 y S5
  const t = iso => Date.parse(iso + 'T00:00:00Z');
  const i4 = LOTS.indexOf('S4'), i5 = LOTS.indexOf('S5');
  const f = (t(MON.evento.fecha) - t(MON.lotes[i4].fecha)) / (t(MON.lotes[i5].fecha) - t(MON.lotes[i4].fecha));
  const ex = x(i4) + f * (x(i5) - x(i4));
  svg.append(sv('line', { x1: ex, x2: ex, y1: T, y2: T + PH, stroke: '#fbbf60', 'stroke-width': 2, 'stroke-dasharray': '3 3' }));
  svg.append(sv('text', { x: ex - 6, y: y(83), 'text-anchor': 'end', style: 'fill:#fbbf60' }, `${fechaCorta(MON.evento.fecha)}: formulario v2`));
  // umbrales
  INDS.forEach((s, idx) => {
    const u = MON.umbrales[s.key];
    svg.append(sv('line', { x1: L, x2: L + PW, y1: y(u), y2: y(u), stroke: s.color, 'stroke-width': 1.5, 'stroke-dasharray': '10 5', opacity: '.8' }));
    const dy = s.key === 'validez_contract' ? 16 : s.key === 'integridad_referencial' ? -4 : 5;
    svg.append(sv('text', { x: L + PW + 6, y: y(u) + dy, style: `fill:${s.color}` }, `umbral ${String(u).replace('.', ',')}`));
  });
  // series
  INDS.forEach(s => {
    const pts = MQ.lotes.map((q, i) => [x(i), y(q[s.key])]);
    svg.append(sv('polyline', { points: pts.map(p => p.join(',')).join(' '), fill: 'none', stroke: s.color, 'stroke-width': 2.5, 'stroke-dasharray': s.dash }));
  });
  INDS.forEach(s => {
    MQ.lotes.forEach((q, i) => {
      const cx = x(i), cy = y(q[s.key]);
      const bad = q.incumple.includes(s.key);
      if (bad) svg.append(sv('circle', { cx, cy, r: 13, fill: 'none', stroke: '#ff8088', 'stroke-width': 2.5 }));
      let m;
      if (s.marker === 'c') m = sv('circle', { cx, cy, r: 5.5 });
      else if (s.marker === 's') m = sv('rect', { x: cx - 5, y: cy - 5, width: 10, height: 10 });
      else m = sv('polygon', { points: `${cx},${cy - 6.5} ${cx + 6},${cy + 5} ${cx - 6},${cy + 5}` });
      m.setAttribute('fill', s.color); m.setAttribute('stroke', '#05080b'); m.setAttribute('stroke-width', '1');
      svg.append(m);
    });
  });
  // etiquetas del eje X
  LOTS.forEach((id, i) => {
    const bad = BREACH[id].length > 0;
    svg.append(sv('text', { x: x(i), y: H - 20, 'text-anchor': 'middle', style: `${bad ? 'fill:#ff8088;' : ''}${id === monSel ? 'font-weight:700;' : ''}` }, bad ? `${id} ✕` : id));
    svg.append(sv('text', { x: x(i), y: H - 4, 'text-anchor': 'middle', style: 'fill:#a8b2bf' }, fechaCorta(MON.lotes[i].fecha)));
  });
  return svg;
}

function legend() {
  const d = h('div', 'c3l-note', null, { style: 'border-left-color:#407d91;background:#0d1a22;color:#c8d2dc' });
  const marks = { c: '●', s: '■', t: '▲' };
  d.textContent = INDS.map(s => `${marks[s.marker]} ${s.name} (umbral ${String(MON.umbrales[s.key]).replace('.', ',')})`).join('  ·  ') + '  ·  ✕ lote que incumple';
  return d;
}

function monRow(l, s) {
  const q = MQ.lotes.find(x => x.lote === l.lote);
  const a = s.n(l), b = s.d(l);
  const bad = q.incumple.includes(s.key);
  return { name: s.name, nd: `${a}/${b}`, pct: fp(q[s.key]), umbral: String(MON.umbrales[s.key]).replace('.', ','), bad };
}

function renderDetail() {
  const box = $('monDetail');
  if (!box) return;
  const l = MON.lotes.find(x => x.lote === monSel);
  const q = MQ.lotes.find(x => x.lote === monSel);
  const incumple = q.incumple.length > 0;
  const kids = [];
  const head = h('h3');
  head.append(document.createTextNode(`${l.lote} · semana del ${fecha(l.fecha)}`), h('span', `c3l-chip ${incumple ? 'ko' : 'ok'}`, incumple ? 'Incumple' : 'Cumple'));
  kids.push(head);
  const sevRules = q.incumple.map(k => INDS.find(s => s.key === k));
  const investigada = incumple && monInv[monSel];
  if (!investigada) {
    const tbl = h('table', 'c3l-mt', null, { 'aria-label': `Indicadores del lote ${l.lote}` });
    const tr = h('tr');
    ['Indicador', 'Núm/Den', '%', 'Umbral', 'Estado'].forEach(t => tr.append(h('th', '', t, { scope: 'col' })));
    const th = h('thead'); th.append(tr); tbl.append(th);
    const tb = h('tbody');
    INDS.forEach(s => {
      const r = monRow(l, s);
      const row = h('tr');
      row.append(h('td', '', r.name), h('td', '', r.nd), h('td', '', r.pct), h('td', '', r.umbral), h('td', r.bad ? 'ko' : 'ok', r.bad ? '✕ incumple' : '✓ cumple'));
      tb.append(row);
    });
    tbl.append(tb);
    kids.push(tbl);
  } else {
    const txt = sevRules.map(s => { const r = monRow(l, s); return `${r.name} ${r.nd} = ${r.pct} (umbral ${r.umbral})`; }).join('; ');
    kids.push(h('div', null, `Incumple: ${txt}. Los otros indicadores cumplen.`));
  }
  if (incumple) {
    const sev = sevRules.map(s => `criticidad ${D.umbrales_ilustrativos[s.rule].criticidad}`).join('; ');
    kids.push(h('div', null, `Severidad: ${sev} de la regla (valor ilustrativo).`));
    const hyp = h('div', 'c3l-box hyp');
    hyp.append(h('b', null, 'Posible causa (hipótesis): '), document.createTextNode(MON.hipotesis));
    kids.push(hyp);
    if (!investigada) {
      const btn = h('button', 'c3l-btn primary', 'Investigar', { type: 'button', id: 'monInvestigar' });
      btn.onclick = () => { monInv[monSel] = true; renderDetail(); const c = $('monConfirmed'); if (c) c.focus(); };
      kids.push(btn);
      kids.push(h('div', null, 'Sin investigar, la causa sigue siendo una hipótesis y no hay acción asignada.'));
    } else {
      const conf = h('div', 'c3l-box conf', null, { id: 'monConfirmed', tabindex: '-1' });
      conf.append(h('b', null, 'Causa confirmada tras investigar: '), document.createTextNode(MON.causa_confirmada));
      kids.push(conf);
      const ul = h('ul', 'c3l-roles');
      [['Data Owner', MON.responsables.data_owner], ['Data Steward', MON.responsables.data_steward], ['Data Custodian', MON.responsables.data_custodian]].forEach(([r, t]) => {
        const li = h('li'); li.append(h('b', null, `${r}: `), document.createTextNode(t)); ul.append(li);
      });
      kids.push(ul);
      kids.push(h('div', null, `Acción correctiva: ${MON.accion}`));
      kids.push(h('div', null, 'Aclaración: el equipo del formulario forma parte del Data Custodian (Equipo de plataforma), que aplica el cambio técnico.'));
      const sig = REVAL.map(id => { const x = MQ.lotes.find(z => z.lote === id); const lo = MON.lotes.find(z => z.lote === id); return `${id} ${lo.email_presentes}/${lo.registros} = ${fp(x.completitud_email)}`; });
      kids.push(h('div', null, `Revalidación: ${sig.join(' · ')} (umbral ${MON.umbrales.completitud_email}): ${REVAL.every(id => !BREACH[id].length) ? 'vuelve a cumplir' : 'sigue incumpliendo'}.`));
    }
  } else if (REVAL.includes(monSel)) {
    kids.push(h('div', 'c3l-box conf', `Revalidación tras la acción correctiva: la completitud del correo vuelve a ${fp(q.completitud_email)} (${l.email_presentes}/${l.registros}), por encima del umbral ${MON.umbrales.completitud_email}. Se mantiene vigilancia semanal.`));
  } else {
    kids.push(h('div', null, monSel === 'S4' ? `Último lote antes del despliegue del ${fechaCorta(MON.evento.fecha)}: todos los indicadores cumplen. Sin incidencia, causa ni acción.` : 'Todos los indicadores cumplen. Sin incidencia, causa ni acción.'));
  }
  if (monSel === 'S6') kids.push(h('div', null, `Nota: la integridad referencial (${l.fk_validas}/${l.fk_evaluadas}) baja de 100 % pero sigue sobre su umbral de ${MON.umbrales.integridad_referencial}.`));
  box.replaceChildren(...kids);
}

function monRender() {
  const chart = $('monChart');
  if (chart) chart.replaceChildren(monSvg());
  const lots = $('monLots');
  if (lots) {
    [...lots.children].forEach(b => {
      const on = b.dataset.lot === monSel;
      b.setAttribute('aria-pressed', String(on));
    });
  }
  renderDetail();
}
function monSelect(id) { monSel = id; monRender(); }

function buildMonitor(root) {
  root.replaceChildren();
  const wrap = h('div', 'c3l-mon');
  const col = h('div', 'c3l-chartcol');
  const chart = h('div', 'c3l-chart', null, { id: 'monChart' });
  const lots = h('div', 'c3l-lots', null, { id: 'monLots', role: 'group', 'aria-label': 'Selecciona un lote semanal' });
  LOTS.forEach(id => {
    const bad = BREACH[id].length > 0;
    const l = MON.lotes.find(x => x.lote === id);
    const b = h('button', `c3l-btn${bad ? ' breach' : ''}`, bad ? `${id} ✕` : id, { type: 'button', 'data-lot': id, 'aria-pressed': 'false', 'aria-label': `Lote ${id}, ${fecha(l.fecha)}${bad ? ', incumple' : ', cumple'}` });
    b.onclick = () => monSelect(id);
    lots.append(b);
  });
  col.append(chart, lots, legend(), h('div', 'c3l-note', `La coincidencia temporal con el despliegue del ${fechaCorta(MON.evento.fecha)} no prueba causalidad: es una hipótesis hasta que alguien revise la evidencia.`, { id: 'monCausalidad', role: 'note' }));
  const detail = h('div', 'c3l-detail', null, { id: 'monDetail', 'aria-live': 'polite', role: 'region', 'aria-label': 'Detalle del lote seleccionado' });
  wrap.append(col, detail);
  root.append(wrap);
  monRender();
}

/* ═════════════════════ ciclo de vida ═════════════════════ */

function stop() { plStop(); }

function watchSlide(el) {
  const slide = el && el.closest ? el.closest('.slide') : null;
  if (slide && window.MutationObserver) {
    new MutationObserver(() => { if (slide.getAttribute('aria-hidden') === 'true') plStop(); }).observe(slide, { attributes: true, attributeFilter: ['aria-hidden', 'class'] });
  }
}

function init() {
  const pl = $('pipelineSim');
  const mon = $('monitorSim');
  if (pl) { buildPipeline(pl); watchSlide(pl); }
  if (mon) buildMonitor(mon);
  window.addEventListener('hashchange', plStop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) plStop(); });
}
init();

window.C03LabSims = { stop, code: CODE.join('\n'), steps: STEPS.map(s => ({ title: s.t, lines: s.lines.slice() })) };
})();
