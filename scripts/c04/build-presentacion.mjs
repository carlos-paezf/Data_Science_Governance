// Genera clases/04/presentacion.html (27 diapositivas). Uso: node scripts/c04/build-presentacion.mjs
// Cifras: tests/fixtures/c04/expected.json. Títulos e ids: clases/04/config.js.
import { writeFileSync, readFileSync } from 'node:fs';
const root = new URL('../../', import.meta.url);
const cfg = readFileSync(new URL('clases/04/config.js', root), 'utf8');
const slideBlock = cfg.slice(cfg.indexOf('slides: ['), cfg.indexOf('resources: ['));
const titles = [...slideBlock.matchAll(/\{ id: '([a-z0-9-]+)', topic: '[a-z]+', title: '([^']+)' \}/g)].map(m => ({ id: m[1], title: m[2] }));
if (titles.length !== 27) throw new Error('config: ' + titles.length);
const EXP = JSON.parse(readFileSync(new URL('tests/fixtures/c04/expected.json', root), 'utf8'));
const FOOT = 'USTA · ESPECIALIZACIÓN EN CIENCIA DE DATOS';
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const N = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');           // 597400 -> 597 400
const D = (x, d) => x.toFixed(d).replace('.', ',');
const proc = (t, s, hot) => `<div class="process${hot ? ' hot' : ''}"><b>${t}</b><small>${s}</small></div>`;
const arrow = '<span class="arrow" aria-hidden="true">→</span>';
const flow = (...items) => `<div class="flowline">${items.join(arrow)}</div>`;
const dflow = (...items) => `<div class="duo-flow">${items.join(arrow)}</div>`;
const tile = (cls, h, p) => `<div class="tile ${cls}"><h3>${h}</h3>${p}</div>`;
const tiles = (n, ...t) => `<div class="tiles cols${n}">${t.join('')}</div>`;
const take = t => `<div class="takeaway">${t}</div>`;
const src = t => `<div class="source">${t}</div>`;
const ex = t => `<span class="ex">${t}</span>`;
const kv = (k, v, cls = '') => `<div class="kv ${cls}"><span>${k}</span><b>${v}</b></div>`;
const panel = (cls, h, inner) => `<div class="panel ${cls}"><h3>${h}</h3>${inner}</div>`;
const code = (lang, label, text) => `<div class="codebox"><div class="code-label"><span>${label}</span></div><pre class="editor-code" data-language="${lang}">${text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre></div>`;
/** Tabla pequeña: filas = arreglos de celdas; celda = texto o [texto, clase]; fila con clase: {cls, c:[...]} */
const mini = (cap, cols, rows) => `<table class="mini">${cap ? `<caption>${cap}</caption>` : ''}<thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => {
  const row = Array.isArray(r) ? { c: r } : r;
  return `<tr class="${row.cls || ''}">${row.c.map(c => { const [t, k] = Array.isArray(c) ? c : [c, '']; return `<td class="${k}">${t}</td>`; }).join('')}</tr>`;
}).join('')}</tbody></table>`;

const S = [];
const add = (section, sub, body, o = {}) => S.push({ section, sub, body, ...o });
const SIM = 'sim';
const simNote = t => `<div class="sim-note">${t}</div>`;

// 1 portada
S.push({ cover: true, section: 'Apertura', body: `<h1>Integración de datos<br/>y arquitecturas<br/>analíticas</h1><p class="sub">Unir fuentes con evidencia y preparar el análisis.</p><div class="body"><div aria-hidden="true" class="cover-art"><svg viewBox="10 20 360 280"><g fill="#0a0f13" stroke="#2c3a44" stroke-width="1.6"><rect x="20" y="40" width="110" height="44" rx="5"/><rect x="20" y="120" width="110" height="44" rx="5"/><rect x="20" y="200" width="110" height="44" rx="5"/></g><g stroke="#2c3a44" stroke-width="1"><path d="M20 55H130M20 70H130M20 135H130M20 150H130M20 215H130M20 230H130M60 40V84M60 120V164M60 200V244"/></g><rect x="20" y="55" width="40" height="15" fill="#12303a" stroke="#66d9ef" stroke-width="1.6"/><rect x="20" y="135" width="40" height="15" fill="#12303a" stroke="#66d9ef" stroke-width="1.6"/><rect x="20" y="215" width="40" height="15" fill="#12303a" stroke="#66d9ef" stroke-width="1.6"/><g fill="none" stroke="#66d9ef" stroke-width="2.2"><path d="M130 62H160V222H130M160 142H206"/></g><path d="M214 142l-9-6v12z" fill="#66d9ef"/><g fill="#0a151b" stroke="#66d9ef" stroke-width="2"><rect x="218" y="96" width="140" height="92" rx="8"/></g><g stroke="#2d6b7b" stroke-width="1.2"><path d="M218 119H358M218 142H358M218 165H358M262 96V188M310 96V188"/></g><rect x="218" y="119" width="44" height="23" fill="#12303a" stroke="#66d9ef" stroke-width="1.6"/><g fill="#a5b1bd" font-family="monospace" font-size="12" text-anchor="middle"><text x="75" y="102" fill="#8996a5">CRM</text><text x="75" y="182" fill="#8996a5">ERP</text><text x="75" y="262" fill="#8996a5">SOPORTE</text><text x="288" y="212" fill="#66d9ef">TABLA INTEGRADA</text></g><circle class="pulse" cx="240" cy="131" r="4" fill="#66d9ef"/></svg></div><div class="cover-meta">Clase 04 · 11 de enero de 2027<br/>Especialización en Ciencia de Datos · Universidad Santo Tomás</div></div>` });

// 2
add('Conexión', 'Medir la calidad fue el paso previo; ahora juntamos las fuentes que ya sabemos evaluar.',
  flow(proc('Clase 02', 'Transformar: decidir y registrar', 0), proc('Clase 03', 'Medir: reglas e indicadores', 0), proc('Clase 04', 'Integrar: unir sin perder evidencia', 1)) +
  `<div class="chips"><div class="chip4"><b>CRM</b>grano cliente · ${EXP.integracion.cargar.crm_clientes.filas} filas</div><div class="chip4 amber"><b>ERP</b>grano factura (cliente × periodo) · ${EXP.integracion.cargar.erp_facturas.filas} filas</div><div class="chip4 green"><b>Soporte</b>grano ticket · ${EXP.integracion.cargar.soporte_tickets.filas} filas</div></div>` +
  take('Integrar datos sin validarlos arrastra sus problemas a la tabla integrada.') +
  src('«Adquisición, gestión y gobernanza de datos», pp. 60–61. Caso sintético de un operador de telecomunicaciones ficticio y relación entre clases: elaboración didáctica.'));

// 3
add('Integración', 'Dos formas de integrar: mover los datos a un lugar común o consultarlos donde están.',
  `<div class="row2">` +
  panel('cyan', 'Consolidación · integración física', dflow(proc('Fuentes', 'CRM · ERP · Soporte', 0), proc('ETL', 'limpia y unifica', 0), proc('Almacén', 'Data Warehouse o Lake', 1)) + kv('Los datos', 'se copian') + kv('Aporta', 'un lugar con calidad y sin contradicciones') + kv('Cuesta', 'replicar y mantener la copia')) +
  panel('amber', 'Federación · integración lógica', dflow(proc('Consulta', 'usuario o modelo', 0), proc('Vista unificada', 'federada o virtualizada', 1), proc('Fuentes', 'autónomas', 0)) + kv('Los datos', 'permanecen en sus fuentes') + kv('Útil cuando', 'replicar no es factible: seguridad, costo o rendimiento') + kv('Depende de', 'la disponibilidad de cada fuente')) +
  `</div>` + take('Consolidar mueve los datos; federar mueve la consulta.') +
  src('«Adquisición, gestión y gobernanza de datos», pp. 60–61 (consolidación y federación). Ventajas y costos como contraste: elaboración didáctica.'));

// 4
add('Integración', 'Antes de unir se alinean nombres y tipos, el significado de los valores y el registro de decisiones.',
  tiles(3,
    tile('cyan', 'Esquema', `<p>Mismo dato, otro nombre y otro tipo</p>${ex('<code>customer_id</code> (texto) ↔ <code>id_cliente</code> (entero)')}${ex('<code>"C" + dos dígitos</code> para igualar claves')}`),
    tile('amber', 'Semántica', `<p>Mismo nombre, otro significado o código</p>${ex('<code>segmento</code> Hogar / Empresa ↔ <code>tipo</code> R / B')}${ex('Valor como texto; cadena vacía = faltante')}`),
    tile('green', 'Linaje', `<p>Cada decisión deja evidencia</p>${ex('fuente · registro · decisión · motivo')}${ex('Ej.: F14 rechazada, id_cliente nulo')}`)) +
  take('Sin mapeo explícito, un JOIN «funciona» pero une cosas distintas.') +
  src('«Adquisición, gestión y gobernanza de datos», pp. 66–67 (reglas de transformación documentadas, trazabilidad). Mapeo del caso: elaboración didáctica.'));

// 5 sim joins
add('Joins · interactivo', 'Elige un escenario y un tipo de JOIN; compara filas, pares sin coincidencia y sumas.',
  `<div id="joinSim"></div>` + simNote('Simulación pedagógica con tablas pequeñas del caso sintético; no ejecuta SQL real. Inner, Left y Outer: «Adquisición, gestión y gobernanza de datos», pp. 64–65. Right, Cross y la comparación SQL / pandas: elaboración didáctica.'), { cls: SIM });

// 6 cardinalidad
{
  const r = EXP.join.uno_a_muchos.resultados;
  const fm = v => [N(v), 'num'];
  add('Joins', 'Cada cliente se repite tantas veces como facturas tiene; los sin pareja dependen del tipo de JOIN.',
    `<div class="cardinal">` +
    mini('clientes · «uno»', ['cliente', 'segmento'], [['C01', 'Hogar'], ['C02', 'Empresa'], ['C03', 'Hogar'], { cls: 'dup', c: ['C09', 'Hogar'] }]) +
    mini('facturas · «muchos»', ['factura', 'cliente', 'valor'], [['F01', 'C01', fm(45900)], ['F02', 'C01', fm(45900)], ['F03', 'C02', fm(189900)], ['F04', 'C02', fm(189900)], ['F05', 'C03', fm(79900)], { cls: 'nul', c: ['F13', 'C11', fm(45900)] }]) +
    `<div class="res-list">${kv('INNER', r.inner.sql.filas + ' filas')}${kv('LEFT', r.left.sql.filas + ' filas<small>C09 sin facturas</small>')}${kv('RIGHT', r.right.sql.filas + ' filas<small>F13 sin cliente</small>')}${kv('FULL', r.full.sql.filas + ' filas')}${kv('CROSS', r.cross.sql.filas + ' filas<small>4 × 6</small>')}${kv('Suma de valor', `${N(r.inner.sql.suma_antes)} → ${N(r.inner.sql.suma_despues)}`, 'hot')}</div></div>` +
    take(`INNER o LEFT descartan F13: la suma de la tabla derecha baja de ${N(r.inner.sql.suma_antes)} a ${N(r.inner.sql.suma_despues)}.`) +
    src('Elaboración didáctica sobre tablas del caso sintético. Inner, Left y Outer Join: «Adquisición, gestión y gobernanza de datos», pp. 64–65.'));
}

// 7 union vs join
add('Joins', 'Apilar añade filas con las mismas columnas; unir añade columnas por una clave.',
  `<div class="row2"><div class="code-col"><div class="schem"><div class="stack"><div class="blk" style="width:100%">facturas 2026-10 · ${EXP.agregacion.sin_filtro.periodo.grupos[0].count_filas} filas</div><div class="blk b2" style="width:100%">facturas 2026-11 · ${EXP.agregacion.sin_filtro.periodo.grupos[1].count_filas} filas</div></div><div class="res"><b>Apilar</b> · mismas columnas → ${EXP.agregacion.sin_filtro.total.grupos[0].count_filas} filas</div></div>` +
  code('sql', 'SQL · UNION ALL', `SELECT * FROM facturas_oct\nUNION ALL\nSELECT * FROM facturas_nov;`) + code('python', 'Python · pandas', `pd.concat([oct, nov], ignore_index=True)`) + `</div>` +
  `<div class="code-col"><div class="schem"><div class="side"><div class="blk">facturas · 13 filas</div><span class="plus">+</span><div class="blk b3">segmento, ciudad</div></div><div class="res"><b>Unir</b> · misma clave → más columnas</div></div>` +
  code('sql', 'SQL · JOIN', `SELECT f.*, c.segmento, c.ciudad\nFROM facturas f\nJOIN clientes c ON c.customer_id = f.customer_id;`) + code('python', 'Python · pandas', `facturas.merge(clientes, on="customer_id", how="inner")`) + `</div></div>` +
  src('Elaboración didáctica. UNION ALL conserva todas las filas; UNION elimina duplicados. Documentación de pandas (concat, merge) y SQLite (compound SELECT).'));

// 8 claves nulas
{
  const c = EXP.join.claves_nulas.resultados;
  add('Joins', 'El mismo JOIN da resultados distintos: SQL no empareja NULL con NULL; pandas sí.',
    `<div class="cardinal" style="grid-template-columns:minmax(0,.8fr) minmax(0,1fr) minmax(0,1.2fr)"><div class="code-col">${mini('facturas', ['factura', 'cliente'], [['F12', 'C10'], ['F13', 'C11'], { cls: 'nul', c: ['F14', 'NULL'] }])}${mini('tickets', ['ticket', 'cliente'], [['T04', 'C10'], { cls: 'nul', c: ['T08', 'NULL'] }])}</div>` +
    `<div class="code-col">${panel('cyan', 'SQL · INNER JOIN', `<p><b>${c.inner.sql.filas} fila</b>: solo C10. <code>NULL = NULL</code> no es verdadero.</p>`)}${panel('amber', 'pandas · merge inner', `<p><b>${c.inner.pandas.filas} filas</b>: C10 y el par <code>NaN</code> ↔ <code>NaN</code>.</p>`)}<div class="res-list">${kv('LEFT', `SQL ${c.left.sql.filas} · pandas ${c.left.pandas.filas}`)}${kv('FULL', `SQL ${c.full.sql.filas} · pandas ${c.full.pandas.filas}`)}</div></div>` +
    `<div class="code-col">${code('python', 'Python · pandas (decidir antes de unir)', `facturas.merge(tickets, on="cliente", how="inner")  # 2 filas: NaN con NaN\nf = facturas.dropna(subset=["cliente"])\nt = tickets.dropna(subset=["cliente"])\nf.merge(t, on="cliente", how="inner")  # 1 fila, como SQL`)}${code('sql', 'SQL · el NULL nunca coincide', `SELECT f.factura, t.ticket\nFROM facturas f\nJOIN tickets t ON f.cliente = t.cliente;`)}</div></div>` +
    take('Antes de unir, decide qué hacer con las claves nulas; que no lo decida el motor.') +
    src('Elaboración didáctica. Documentación de pandas (merge) y de SQLite (comparaciones con NULL).'));
}

// 9 sim arquitecturas
add('Arquitecturas · interactivo', 'Compara Data Warehouse, Data Lake, Lakehouse, federación y virtualización por escenario.',
  `<div id="archSim"></div>` + simNote('Simulación pedagógica: no representa infraestructura real ni da cifras universales de costo o latencia. Data Warehouse y Data Lake: «Adquisición, gestión y gobernanza de datos», pp. 61–62 y 80; Lakehouse: profundización.'), { cls: SIM });

// 10
add('Arquitecturas', 'La federación opera con tres métodos que mantienen a cada fuente autónoma.',
  tiles(3,
    tile('cyan', 'Compartir', `<p>Acceso bajo reglas, acuerdos, catálogos y controles</p>${ex('Ej.: el CRM expone clientes al ERP con permisos')}`),
    tile('amber', 'Intercambiar', `<p>Transferencia con estándares, formatos y protocolos</p>${ex('Ej.: tickets en CSV con esquema acordado')}`),
    tile('green', 'Sincronizar', `<p>Mantener consistentes los datos entre sistemas</p>${ex('Ej.: un cambio de segmento en el CRM debe llegar al ERP (C05)')}`)) +
  take('Sin sincronización, las fuentes se desfasan y la vista unificada se contradice.') +
  src('«Adquisición, gestión y gobernanza de datos», pp. 67–68 (compartición, intercambio, sincronización). Ejemplos del caso: elaboración didáctica.'));

// 11
add('Arquitecturas', 'La arquitectura se elige por el escenario y los requisitos, no por moda.',
  `<table class="std-table"><thead><tr><th style="width:38%">Escenario</th><th style="width:25%">Arquitectura</th><th>Razón</th></tr></thead><tbody>` +
  `<tr><td>Informes históricos estables, datos ya integrados</td><td class="hotb">Data Warehouse</td><td>Integrado, histórico y no volátil</td></tr>` +
  `<tr><td>Datos variados que se guardan en su formato original</td><td class="hotb">Data Lake</td><td>Sin estructura inicial; se da forma al leer</td></tr>` +
  `<tr><td>Replicar no es viable por seguridad, costo o rendimiento</td><td class="hotb">Federación o virtualización</td><td>Los datos permanecen en sus fuentes</td></tr>` +
  `<tr><td>Análisis y aprendizaje automático sobre los mismos datos</td><td class="ext">Lakehouse (profundización)</td><td>Combina almacenamiento abierto y gestión de tablas</td></tr></tbody></table>` +
  take('Una arquitectura sin gobierno (dueños, catálogo, controles) solo mueve el desorden.') +
  src('«Adquisición, gestión y gobernanza de datos», pp. 60–62, 67–69 y 80. Lakehouse: profundización (Armbrust et al., 2021). Criterios de elección: elaboración didáctica.'));

// 12 sim estrella
add('Modelado · interactivo', 'Arma una estrella: declara el grano, elige hechos y dimensiones y consulta por cada una.',
  `<div id="starSim"></div>` + simNote('Simulación pedagógica con las 13 facturas válidas del caso sintético. Estrella, hechos y dimensiones: «Adquisición, gestión y gobernanza de datos», pp. 62–63. Grano y aditividad: profundización (Kimball y Ross, 2013).'), { cls: SIM });

// 13 datos maestros
add('Modelado', 'Un dato maestro tiene una fuente de verdad y un identificador único por cliente.',
  `<div class="row2">` +
  panel('amber', 'C07 · clave duplicada en el CRM', mini('', ['customer_id', 'nombre', 'correo'], [['C07', 'Laura Vega', 'laura.vega@…'], { cls: 'dup', c: ['C07', 'Laura Vega Ríos', 'laura.vega@…'] }]) + `<p>Mismo correo: es la misma persona. Se conserva el <b>nombre más completo</b>: <code>Laura Vega Ríos</code>.</p>`) +
  panel('cyan', 'C05 · conflicto de segmento', `<div class="chips"><div class="chip4"><b>CRM</b>Empresa</div><div class="chip4 amber"><b>ERP</b>tipo R → Hogar</div></div><p>El CRM es la <b>fuente de verdad</b> del segmento: se conserva <code>Empresa</code> y el conflicto queda registrado.</p>`) +
  `</div>` + take('No se completa ni se corrige por inferencia arbitraria: se decide con una regla y se registra.') +
  src('«Adquisición, gestión y gobernanza de datos», pp. 68–70 (MDM, fuente de verdad, valor canónico). Aplicación al caso sintético: elaboración didáctica.'));

// 14 descanso
S.push({ brk: true, section: 'Pausa', sub: 'Pausa para descansar. Al volver: el laboratorio de integración y agregación.', body: `<div class="timer"><div id="timerDisplay" role="timer">10:00</div><div id="timerLive" class="sr-live" role="status" aria-live="polite"></div><div class="timer-bar"><div id="timerFill"></div></div><div class="controls centered"><button class="primary" id="timerStart">Iniciar descanso</button><button id="timerReset">Reiniciar</button></div></div>` });

// 15 lab integración
add('Laboratorio · interactivo', 'Diez pasos para integrar CRM, ERP y soporte conservando los originales y la evidencia.',
  `<div id="integrationLab"></div>` + simNote('Simulación pedagógica con datos sintéticos; pasos y código ilustrativos, no sustituyen el laboratorio en Python. Integración y transformación: «Adquisición, gestión y gobernanza de datos», pp. 62, 66–70; los diez pasos son elaboración didáctica.'), { cls: SIM });

// 16 lab agregación
add('Laboratorio · interactivo', 'Agrega las facturas con pandas y SQL sincronizados; compara COUNT(*) con COUNT(valor).',
  `<div id="aggLab"></div>` + simNote('Simulación pedagógica con las 13 facturas válidas del caso sintético. Agregación: «Adquisición, gestión y gobernanza de datos», pp. 64–67; filtros y variable derivada: elaboración didáctica.'), { cls: SIM });

// 17 preparación
add('Laboratorio', 'Antes de modelar: derivar, escalar y separar, sin que el objetivo ni la prueba contaminen el ajuste.',
  `<div class="row2" style="grid-template-columns:minmax(0,1fr) minmax(0,1.08fr)"><div class="code-col">` +
  panel('cyan', 'Derivar y escalar', `<p><code>valor_miles = valor / 1000</code> es una variable derivada. K-Means usa <code>consumo_mensual</code> (${EXP.kmeans.min.consumo_mensual}–${EXP.kmeans.max.consumo_mensual}) y <code>tickets_6m</code> (${EXP.kmeans.min.tickets_6m}–${EXP.kmeans.max.tickets_6m}) escalados a [0, 1].</p>`) +
  panel('red', 'Fuga de información', `<p><code>abandono</code> es el objetivo: nunca entra como variable. Lo ocurrido después del abandono tampoco.</p>`) +
  panel('green', 'Partición fija', `<p>${EXP.arbol.entrenamiento} clientes para ajustar y ${EXP.arbol.prueba} para evaluar; la prueba no participa al ajustar.</p>`) +
  `</div><div class="code-col">` +
  code('python', 'Python · pandas', `base["valor_miles"] = base["valor"] / 1000\n\nX = datos[["tickets_6m", "meses_antiguedad",\n           "pagos_tardios"]]\ny = datos["abandono"]        # objetivo: nunca en X\n\nent = datos["conjunto"] == "entrenamiento"\nX_ent, y_ent = X[ent], y[ent]     # ${EXP.arbol.entrenamiento} filas\nX_pru, y_pru = X[~ent], y[~ent]   # ${EXP.arbol.prueba} filas, no se tocan`) +
  `</div></div>` +
  src('«Adquisición, gestión y gobernanza de datos», p. 59 (escalado) y pp. 34–36 (etapas de un proyecto de ML). Fuga de información: profundización (Kaufman et al., 2012). Caso: elaboración didáctica.'));

// 18 supervisado
add('Clasificación', 'Con una variable objetivo se clasifica; sin ella se descubren grupos.',
  tiles(2,
    tile('cyan', 'Supervisado · clasificación', `<p>Aprende de ejemplos con etiqueta y predice la clase</p>${ex('Objetivo: <code>abandono</code> (0 / 1)')}${ex('Variables: <code>tickets_6m</code>, <code>meses_antiguedad</code>, <code>pagos_tardios</code>')}${ex('Técnica de la clase: árbol de decisión')}`),
    tile('amber', 'No supervisado · clustering', `<p>Agrupa por parecido, sin etiqueta</p>${ex('Variables: <code>consumo_mensual</code>, <code>tickets_6m</code>')}${ex('<code>abandono</code> no se usa para agrupar')}${ex('Técnica de la clase: K-Means')}`)) +
  `<div class="chips"><div class="chip4"><b>40</b>clientes sintéticos</div><div class="chip4 green"><b>${EXP.arbol.entrenamiento}</b>entrenamiento</div><div class="chip4 amber"><b>${EXP.arbol.prueba}</b>prueba</div></div>` +
  src('«Adquisición, gestión y gobernanza de datos», pp. 34–36 y 38–39 (minería de datos, aprendizaje automático, k-means). Tabla analítica de 40 clientes: elaboración didáctica.'));

// 19 sim árbol
add('Clasificación · interactivo', 'Recorre el árbol de profundidad 2: cada división reduce el Gini hasta llegar a una hoja.',
  `<div id="treeSim"></div>` + simNote('Simulación pedagógica sobre 28 clientes de entrenamiento sintéticos, sin poda ni validación cruzada; no sustituye scikit-learn. CART y Gini: profundización (Breiman et al., 1984).'), { cls: SIM });

// 20 métricas
{
  const m = EXP.arbol.metricas.prueba, tr = EXP.arbol.metricas.entrenamiento;
  add('Clasificación', 'Con 12 clientes de prueba: dos falsas alarmas y ningún abandono perdido.',
    `<div class="row2" style="grid-template-columns:minmax(0,1.05fr) minmax(0,1fr)"><div class="cm"><div></div><div class="h">Predice abandono</div><div class="h">Predice permanece</div><div class="h">Real abandona</div><div class="c good"><b>${m.vp}</b>VP</div><div class="c"><b>${m.fn}</b>FN</div><div class="h">Real permanece</div><div class="c bad"><b>${m.fp}</b>FP</div><div class="c good"><b>${m.vn}</b>VN</div></div>` +
    `<div class="res-list">${kv('Accuracy', `${D(m.accuracy_pct, 1)} %<small>(VP+VN) ÷ n</small>`, 'hot')}${kv('Precision', `${D(m.precision_pct, 1)} %<small>VP ÷ (VP+FP)</small>`, 'hot')}${kv('Recall', `${D(m.recall_pct, 1)} %<small>VP ÷ (VP+FN)</small>`, 'hot')}${kv('Accuracy en entrenamiento', D(tr.accuracy_pct, 1) + ' %')}</div></div>` +
    take('Se evalúa con la prueba: acertar en el entrenamiento no demuestra que el modelo generalice.') +
    src('Elaboración didáctica sobre el caso sintético. Métricas de clasificación: profundización (documentación de scikit-learn).'));
}

// 21 sim kmeans
add('Clustering · interactivo', 'Elige K y el inicio, avanza una iteración a la vez y mira cómo bajan la inercia y los cambios.',
  `<div id="kmeansSim"></div>` + simNote('Simulación pedagógica con 40 clientes sintéticos, variables escaladas a [0, 1]; el resultado depende de K y del inicio. K-Means: «Adquisición, gestión y gobernanza de datos», pp. 34 y 38; algoritmo: profundización (Lloyd, 1982).'), { cls: SIM });

// 22 interpretar grupos
{
  const k3 = EXP.kmeans.casos.K3_dispersos, asg = k3.historia[k3.historia.length - 1].asignaciones, pts = EXP.kmeans.puntos_escalados, cen = k3.centroides_finales;
  const col = ['#66d9ef', '#57e3a0', '#fbbf60'];
  const X = v => 52 + v * 440, Y = v => 290 - v * 262;
  let svg = `<svg class="scatter" viewBox="0 0 520 330" role="img" aria-label="Dispersión de 40 clientes en tres grupos (c0 círculos, c1 cuadrados, c2 triángulos): consumo mensual escalado (horizontal) y tickets de seis meses escalado (vertical)"><g stroke="#26333b" stroke-width="1"><path d="M52 290H492M52 290V28"/></g><g fill="#a5b1bd" font-family="Segoe UI,Arial,sans-serif" font-size="13"><text x="272" y="322" text-anchor="middle">consumo_mensual (escalado 0–1)</text><text x="14" y="160" transform="rotate(-90 14 160)" text-anchor="middle">tickets_6m (escalado 0–1)</text><text x="52" y="306" text-anchor="middle">0</text><text x="492" y="306" text-anchor="middle">1</text><text x="44" y="294" text-anchor="end">0</text><text x="44" y="32" text-anchor="end">1</text></g>`;
  // Cada grupo tiene color y forma propios (círculo, cuadrado, triángulo), como en la simulación: el grupo no depende solo del color.
  const SHAPE = ['círculo', 'cuadrado', 'triángulo'];
  const mark = (g, x, y, r) => g === 0 ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${col[g]}" fill-opacity=".75" stroke="${col[g]}"/>`
    : g === 1 ? `<rect x="${(x - r).toFixed(1)}" y="${(y - r).toFixed(1)}" width="${2 * r}" height="${2 * r}" fill="${col[g]}" fill-opacity=".75" stroke="${col[g]}"/>`
    : `<path d="M${x.toFixed(1)} ${(y - r * 1.2).toFixed(1)}L${(x + r * 1.1).toFixed(1)} ${(y + r * 0.9).toFixed(1)}H${(x - r * 1.1).toFixed(1)}Z" fill="${col[g]}" fill-opacity=".75" stroke="${col[g]}"/>`;
  pts.forEach((p, i) => { svg += mark(asg[i], X(p[0]), Y(p[1]), 5.5); });
  cen.forEach((c, j) => { svg += `<path d="M${(X(c[0]) - 9).toFixed(1)} ${(Y(c[1]) - 9).toFixed(1)}l18 18M${(X(c[0]) + 9).toFixed(1)} ${(Y(c[1]) - 9).toFixed(1)}l-18 18" stroke="#fff" stroke-width="3" stroke-linecap="round"/><text x="${(X(c[0]) + 12).toFixed(1)}" y="${(Y(c[1]) - 10).toFixed(1)}" fill="#fff" font-family="Segoe UI,Arial,sans-serif" font-size="14" font-weight="700">c${j}</text>`; });
  svg += '</svg>';
  const names = ['Bajo consumo, pocos tickets', 'Alto consumo, pocos tickets', 'Consumo bajo a medio, muchos tickets'];
  const grp = k3.tamanos.map((t, i) => `<div class="g" style="--c:${col[i]}"><b><svg class="g-shape" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">${mark(i, 8, 8, 5.5)}</svg>c${i} · ${names[i]}</b><i>${t} clientes</i> · ${SHAPE[i]} · centroide (${D(cen[i][0], 3)}; ${D(cen[i][1], 3)})</div>`).join('');
  const kc = EXP.kmeans.casos;
  const tb = `<table class="mini inert-table"><thead><tr><th>K</th><th>Inicio</th><th class="num">Inercia</th></tr></thead><tbody><tr><td>2</td><td>primeros</td><td class="num">${D(kc.K2_primeros.inercia_final, 6)}</td></tr><tr><td>3</td><td>ambos</td><td class="num">${D(kc.K3_dispersos.inercia_final, 6)}</td></tr><tr><td>4</td><td>dispersos</td><td class="num">${D(kc.K4_dispersos.inercia_final, 6)}</td></tr><tr><td>4</td><td>primeros</td><td class="num">${D(kc.K4_primeros.inercia_final, 6)}</td></tr></tbody></table>`;
  add('Clustering', 'La inercia baja al subir K y depende del inicio: no decide sola cuántos grupos hay.',
    `<div class="row2" style="grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);align-items:center"><div>${svg}</div><div class="grp">${grp}${tb}</div></div>` +
    src('Elaboración didáctica sobre el caso sintético (K = 3; X marca el centroide; cada grupo tiene color y forma propios). Nombrar un grupo es interpretación humana, no resultado del algoritmo. K-Means: «Adquisición, gestión y gobernanza de datos», pp. 34 y 38; escalado, p. 59.'));
}

// 23 actividad
add('Actividad 2.1', 'Los pasos 6 a 8 se trabajan con tu propio dataset; estas preguntas orientan, no resuelven.',
  `<div class="row3">` +
  panel('cyan', 'Paso 6 · integrar', `<ul class="q-list"><li>¿Qué clave une tu dataset con la fuente adicional y qué cardinalidad tiene?</li><li>¿Qué técnica usas (merging, transformación, agregación) y qué beneficio aporta?</li></ul>`) +
  panel('amber', 'Paso 7 · estrategia', `<ul class="q-list"><li>¿Data Warehouse, Data Lake o virtualización, y por qué?</li><li>¿Cómo se comparten, federan o sincronizan los datos?</li></ul>`) +
  panel('green', 'Paso 8 · analizar', `<ul class="q-list"><li>¿Qué agregación y transformaciones preparan tu tabla?</li><li>¿Qué técnica eliges (clustering o clasificación supervisada) y cómo influyen la calidad y la integración en su resultado?</li></ul>`) +
  `</div><div class="act-meta"><span>Valor: 50 % del curso (Ruta general, pp. 8–9)</span><span>Entrega: 19 ene. 2027 (calendario del curso)</span></div>` +
  src('Actividad 2.1, p. 4 (pasos 6 a 8); Ruta general, pp. 8–9 (ponderación). La fecha proviene del calendario del curso, no de un documento institucional.'));

// 24 cierre
add('Cierre', 'Tres ideas para llevar.',
  tiles(3, tile('cyan', 'Integrar', '<p>Con mapeo de claves, cardinalidad anticipada y evidencia por decisión</p>'), tile('amber', 'Elegir', '<p>Consolidar o federar según el escenario, con gobierno en cualquier caso</p>'), tile('green', 'Modelar', '<p>Variables sin fuga; K-Means y árbol interpretados con inercia y métricas</p>')) +
  take('Próxima clase: gobernanza avanzada e IA (18 de enero de 2027).') +
  src('Resumen de la clase. Próxima fecha: calendario del curso.'));

// 25 recursos
add('Recursos · consulta autónoma', 'Lecturas y herramientas para continuar.',
  `<div class="resource-list two">` + [
    ['guia-repaso.pdf', 'Guía de repaso y apoyo · Clase 04', 'Integración, joins, arquitecturas, modelado, agregación, clasificación y clustering.', 0],
    ['laboratorios/integracion_analitica_colab.ipynb', 'Notebook de integración y analítica', 'Python, pandas y scikit-learn en Google Colab (requiere cuenta de Google) o Jupyter.', 0],
    ['recursos/index.html', 'Recursos complementarios de la Clase 04', 'Orientaciones para los pasos 6 a 8 y puente hacia la Clase 05.', 0],
    ['https://pandas.pydata.org/docs/user_guide/merging.html', 'pandas · merge, join y concat', 'how, validate e indicator; apilado frente a unión.', 1],
    ['https://pandas.pydata.org/docs/user_guide/groupby.html', 'pandas · Group by', 'Agregaciones por grupo: sum, count, mean, min y max.', 1],
    ['https://www.sqlite.org/lang_select.html', 'SQLite · SELECT y JOIN', 'JOIN, GROUP BY y funciones de agregación.', 1],
    ['https://scikit-learn.org/stable/modules/clustering.html#k-means', 'scikit-learn · K-Means', 'Inercia, inicialización y escala de las variables.', 1],
    ['https://scikit-learn.org/stable/modules/tree.html', 'scikit-learn · Árboles de decisión', 'CART, Gini y profundidad máxima.', 1]
  ].map(([h, t, d, e]) => `<div><a href="${h}"${e ? ' rel="noopener" target="_blank"' : ''}>${t}${e ? ' ↗' : ''}</a><span>${d}</span></div>`).join('') + `</div>`);

// 26 contingencia granularidad
{
  const g = EXP.estrella.error_granularidad;
  add('Reserva · solo si sobra tiempo', 'Unir al grano equivocado multiplica las filas y, con ellas, las sumas.',
    `<div class="row2" style="grid-template-columns:minmax(0,1fr) minmax(0,1.1fr)"><div class="code-col">${dflow(proc('Facturas', '13 filas · grano factura', 0), proc('Tickets', `${g.tickets_asignados} asignados · grano ticket`, 0), proc('LEFT JOIN', `${g.left.filas} filas`, 1))}${code('sql', 'SQL · el grano equivocado', `SELECT c.segmento, SUM(f.valor)\nFROM fact_facturacion f\nJOIN dim_cliente c USING (customer_id)\nLEFT JOIN tickets t USING (customer_id)\nGROUP BY c.segmento;`)}</div>` +
    `<table class="mini inert-table"><thead><tr><th>Segmento</th><th class="num">Correcta</th><th class="num">Con el JOIN</th><th class="num">Diferencia</th></tr></thead><tbody><tr><td>Hogar</td><td class="num">${N(g.correcta_por_segmento.Hogar)}</td><td class="num bad">${N(g.left.por_segmento.Hogar.suma)}</td><td class="num bad">+${N(g.left.por_segmento.Hogar.diferencia)}</td></tr><tr><td>Empresa</td><td class="num">${N(g.correcta_por_segmento.Empresa)}</td><td class="num good">${N(g.left.por_segmento.Empresa.suma)}</td><td class="num good">${g.left.por_segmento.Empresa.diferencia}</td></tr></tbody></table></div>` +
    take('Agrega los tickets al grano cliente antes de unir; así cada factura aparece una vez.') +
    src('Elaboración didáctica sobre el caso sintético. Grano: profundización (Kimball y Ross, 2013).'));
}

// 27 contingencia accuracy
{
  const m = EXP.arbol.metricas.prueba;
  add('Reserva · solo si sobra tiempo', 'La misma palabra nombra una dimensión de calidad, una métrica de modelo y una propiedad de la medida.',
    tiles(3,
      tile('cyan', 'Accuracy · calidad de datos', `<p>Qué tanto el dato representa el valor verdadero</p>${ex('El libro la llama «precisión (Accuracy)»; Clase 03')}`),
      tile('amber', 'Accuracy · clasificación', `<p>Proporción de predicciones correctas</p>${ex('Prueba: ' + D(m.accuracy_pct, 1) + ' %')}`),
      tile('violet', 'Precision · clasificación', `<p>De lo marcado como positivo, cuánto lo era</p>${ex('Prueba: ' + D(m.precision_pct, 1) + ' %. No es la precisión de medida (repetibilidad)')}`)) +
    take('Al leer «Accuracy» o «precisión», pregunta si se habla de datos, de un modelo o de una medición.') +
    src('«Adquisición, gestión y gobernanza de datos», p. 57 (dimensión de calidad). Métricas de clasificación y precisión de medida: profundización.'));
}

if (S.length !== 27) throw new Error('slides ' + S.length);
const css = readFileSync(new URL('scripts/c04/c04.css', root), 'utf8');
const out = S.map((s, i) => {
  const t = titles[i].title, n = String(i + 1).padStart(2, '0');
  const cls = ['slide', s.cover ? 'cover' : '', s.brk ? 'break' : '', s.cls || ''].filter(Boolean).join(' ');
  const head = s.cover ? '' : `<h1>${t}</h1>`;
  const sub = s.cover ? '' : `<p class="sub">${s.sub}</p>`;
  const body = s.cover ? s.body : `<div class="body">${s.body.replace(/^((?:(?!<div class="source">)[\s\S])*?)(<div class="source">[\s\S]*)$/, '$1')}</div>`;
  const m = s.body.match(/<div class="source">[\s\S]*?<\/div>$/);
  const source = !s.cover && m ? m[0] : '';
  return `<section aria-hidden="true" aria-label="Diapositiva ${i + 1}: ${esc(t)}" class="${cls}" data-section="${esc(s.section)}" data-title="${esc(t)}"><div class="section">${s.section}</div>${head}${sub}${body}${source}<footer class="slide-footer"><span>${FOOT}</span><span>${n}</span></footer></section>`;
}).join('\n');
const html = `<!DOCTYPE html>
<html lang="es-CO"><head><meta charset="utf-8"/><meta content="width=device-width,initial-scale=1" name="viewport"/><link rel="icon" href="data:,"><title>Clase 04 · Integración de datos y arquitecturas analíticas</title><link rel="stylesheet" href="../../shared/presentation/deck.css"/><link rel="stylesheet" href="../../shared/presentation/academic.css"/>
<style>
${css}
</style><link rel="stylesheet" href="simulaciones.css"/></head><body><main id="stage">
${out}
</main>
<script src="../../shared/course/registry.js"></script>
<script src="config.js"></script>
<script src="temas.js"></script>
<script src="conocimiento.js"></script>
<script src="ampliaciones.js"></script>
<script src="preguntas.js"></script>
<script src="guia-paginas.js"></script>
<script src="../../shared/timer/timer.js"></script>
<script src="../../shared/progress/progress.js"></script>
<script src="../../shared/quiz/quiz.js"></script>
<script src="../../shared/code-editor/code-editor.js"></script>
<script src="../../shared/presentation/blocks.js"></script>
<script src="../../shared/presentation/deck.js"></script>
<script src="../../shared/presentation/academic.js"></script>
<script>
const deck = AcademicDeck.mount({ classLabel: 'Clase 04' });
</script>
<script src="../../shared/presentation/simulations.js"></script>
<script src="datos.js"></script>
<script src="integracion-motor.js"></script>
<script src="simulaciones.js"></script>
<script>
deck.onChange(() => { if (window.AcademicSimulations && AcademicSimulations.stop) AcademicSimulations.stop(); });
AcademicSimulationHost.connect(deck);
AcademicPresentation.mount({ classId: '04', deck });
</script>
</body></html>
`;
writeFileSync(new URL('clases/04/presentacion.html', root), html);
console.log('ok', out.length);
