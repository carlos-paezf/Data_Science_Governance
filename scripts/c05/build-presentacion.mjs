// Genera clases/05/presentacion.html (25 diapositivas). Uso: node scripts/c05/build-presentacion.mjs
// Cifras: tests/fixtures/c05/expected.json (el build falla si una ruta no existe). Títulos e ids: clases/05/config.js.
import { writeFileSync, readFileSync } from 'node:fs';
import vm from 'node:vm';
const root = new URL('../../', import.meta.url);

// Configuración: se evalúa AcademicRegistry.define para leer ids, temas, títulos y recursos.
let CFG = null;
vm.runInNewContext(readFileSync(new URL('clases/05/config.js', root), 'utf8'), { AcademicRegistry: { define: (id, c) => { CFG = c; } } });
const titles = CFG.slides.map(s => ({ id: s.id, title: s.title }));
if (titles.length !== 25) throw new Error('config: ' + titles.length);
const ORDEN = ['introduccion', 'puente-clases', 'adquisicion-avanzada', 'gestion-avanzada', 'laboratorio-calidad-ml', 'problemas-calidad-ml', 'entrenamiento-inferencia', 'detector-anomalias', 'anomalia-error', 'automatizacion-supervisada', 'cadena-hashes', 'alcance-blockchain', 'descanso', 'monitor-deriva', 'tipos-deriva', 'comite-gobernanza', 'roles-evidencias', 'accion-formativa-2', 'actividad-21', 'ruta-actividad', 'repaso-cinco-clases', 'cierre', 'recursos', 'contingencia-fuga', 'contingencia-hash'];
ORDEN.forEach((id, i) => { if (titles[i].id !== id) throw new Error(`orden: se esperaba ${id} en ${i + 1} y hay ${titles[i].id}`); });

const EXP = JSON.parse(readFileSync(new URL('tests/fixtures/c05/expected.json', root), 'utf8'));
const FOOT = 'USTA · ESPECIALIZACIÓN EN CIENCIA DE DATOS';
/** Lee una cifra de expected.json por ruta (arreglo de claves); falla si la ruta no existe o el valor es null. */
const X = (...path) => {
  let v = EXP;
  for (const k of path) { if (v === null || typeof v !== 'object' || !(k in v)) throw new Error('expected.json: ruta inexistente ' + path.join(' › ')); v = v[k]; }
  if (v === null || v === undefined) throw new Error('expected.json: valor nulo en ' + path.join(' › '));
  return v;
};
const NB = ' ';
const D = (x, d = 3) => { if (typeof x !== 'number') throw new Error('no numérico: ' + x); const [i, f] = Math.abs(x).toFixed(d).split('.'); return (x < 0 && Number(Math.abs(x).toFixed(d)) !== 0 ? '−' : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, NB) + (f ? ',' + f : ''); };
const P = (x, d = 1) => D(x * 100, d) + ' %';
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const proc = (t, s, hot) => `<div class="process${hot ? ' hot' : ''}"><b>${t}</b><small>${s}</small></div>`;
const arrow = '<span class="arrow" aria-hidden="true">→</span>';
const flow = (...items) => `<div class="flowline">${items.join(arrow)}</div>`;
const dflow = (...items) => `<div class="duo-flow">${items.join(arrow)}</div>`;
const tile = (cls, h, p) => `<div class="tile ${cls}"><h3>${h}</h3>${p}</div>`;
const tiles = (n, ...t) => `<div class="tiles cols${n}">${t.join('')}</div>`;
const ctiles = (n, ...t) => `<div class="tiles cols${n} compact">${t.join('')}</div>`;
const take = t => `<div class="takeaway">${t}</div>`;
const src = t => `<div class="source">${t}</div>`;
const ex = t => `<span class="ex">${t}</span>`;
const kv = (k, v, cls = '') => `<div class="kv ${cls}"><span>${k}</span><b>${v}</b></div>`;
const panel = (cls, h, inner) => `<div class="panel ${cls}"><h3>${h}</h3>${inner}</div>`;
const simNote = t => `<div class="sim-note">${t}</div>`;
const SIM = 'sim';
/** Tabla pequeña: filas = arreglos de celdas; celda = texto o [texto, clase]. */
const mini = (cls, cols, rows) => `<table class="${cls}"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => {
  const row = Array.isArray(r) ? { c: r } : r;
  return `<tr class="${row.cls || ''}">${row.c.map(c => { const [t, k] = Array.isArray(c) ? c : [c, '']; return `<td class="${k}">${t}</td>`; }).join('')}</tr>`;
}).join('')}</tbody></table>`;

const S = [];
const add = (section, sub, body, o = {}) => S.push({ section, sub, body, ...o });

// Cifras reutilizadas
const ex_ = id => X('ml', 'experimentos', id);
const ruido = id => Math.abs(ex_(id).accuracy - ex_('E0').accuracy) < 2 * ex_(id).error_estandar_accuracy;
const anm = m => X('anomalias', 'metricas', m);

// 1 portada
S.push({ cover: true, section: 'Apertura', body: `<h1>Gobernanza avanzada<br/>e inteligencia<br/>artificial</h1><p class="sub">Calidad para modelos, anomalías, trazabilidad y monitoreo con responsables.</p><div class="body"><div aria-hidden="true" class="cover-art"><svg viewBox="0 0 380 300"><g fill="#0a0f13" stroke="#2c3a44" stroke-width="1.6"><rect x="14" y="30" width="108" height="64" rx="6"/><rect x="136" y="110" width="108" height="64" rx="6"/><rect x="258" y="190" width="108" height="64" rx="6"/></g><g stroke="#66d9ef" stroke-width="2.2" fill="none"><path d="M122 62H136V142"/><path d="M244 142H258V222"/></g><g fill="#12303a" stroke="#66d9ef" stroke-width="1.6"><rect x="14" y="30" width="108" height="16"/><rect x="136" y="110" width="108" height="16"/><rect x="258" y="190" width="108" height="16"/></g><g fill="#a5b1bd" font-family="monospace" font-size="12"><text x="22" y="42" fill="#66d9ef">bloque 1</text><text x="144" y="122" fill="#66d9ef">bloque 2</text><text x="266" y="202" fill="#66d9ef">bloque 3</text><text x="22" y="66">hash 3fa9…</text><text x="22" y="82">ant. 0000…</text><text x="144" y="146">hash 71c0…</text><text x="144" y="162">ant. 3fa9…</text><text x="266" y="226">hash b2e4…</text><text x="266" y="242">ant. 71c0…</text></g><circle class="pulse" cx="352" cy="204" r="4" fill="#66d9ef"/></svg></div><div class="cover-meta">Clase 05 · 18 de enero de 2027<br/>Especialización en Ciencia de Datos · Universidad Santo Tomás</div></div>` });

// 2 puente
add('Conexión', 'Cuatro clases construyeron el dato; ahora se pregunta quién responde por él cuando alimenta un modelo y cuando cambia.',
  flow(proc('Clase 01', 'Adquirir y perfilar', 0), proc('Clase 02', 'Transformar y gobernar', 0), proc('Clase 03', 'Medir la calidad', 0), proc('Clase 04', 'Integrar y modelar', 0), proc('Clase 05', 'Gobernar con IA y verificar', 1)) +
  `<div class="chips"><div class="chip4"><b>Línea base E0</b>regresión logística de la Clase 04, 400 clientes de prueba</div><div class="chip4 amber"><b>F1 ${D(ex_('E0').f1)} · recall ${D(ex_('E0').recall)}</b>punto de comparación de los experimentos</div><div class="chip4 green"><b>Pregunta de hoy</b>¿qué cambia si el dato llega mal, y quién lo ve?</div></div>` +
  take('Un modelo es tan confiable como los datos que lo alimentan y las personas que responden por ellos.') +
  src('«Adquisición, gestión y gobernanza de datos», pp. 41–46 (roles, políticas y trazabilidad). Caso sintético de un operador de telecomunicaciones ficticio y relación entre clases: elaboración didáctica.'));

// 3 sim adquisición
add('Adquisición · interactivo', 'Procesa un flujo de lecturas por evento o por lote: ventanas de 5 minutos, tolerancia de 2 y un hash por lote.',
  `<div id="acqSim"></div>` + simNote('Simulación pedagógica con 24 lecturas ficticias; no es Kafka ni Flink. Data Streaming: «Adquisición, gestión y gobernanza de datos», pp. 72–73 (Figura 16, Tabla 7); ETL: glosario, pp. 92–95. ELT y CDC: profundización. Ventana de 5 min con tolerancia de 2 min y hash de lote: elaboración didáctica.'), { cls: SIM });

// 4 gestión
add('Gestión avanzada', 'Big Data, nube y Data Lake: más volumen, variedad y velocidad exigen capas, versiones y responsables.',
  ctiles(3,
    tile('cyan', 'Big Data', '<p>Volumen, variedad y velocidad</p>' + ex('Más datos, más formatos, llegada continua')),
    tile('amber', 'Nube', '<p>Almacenamiento y cómputo bajo demanda</p>' + ex('Entornos distribuidos y multicloud: retos de seguridad y trazabilidad')),
    tile('green', 'Data Lake', '<p>Los datos se guardan en su formato original</p>' + ex('Sin estructura inicial; se da forma al leer'))) +
  `<div class="lane"><div class="flowline">${proc('Capa cruda', 'datos tal como llegan', 0)}${arrow}${proc('Capa procesada', 'limpios y estandarizados', 0)}${arrow}${proc('Lista para análisis', 'integrados y con linaje', 1)}</div></div>` +
  take('Más capacidad exige más control: versión, linaje y responsables en cada capa.') +
  src('«Adquisición, gestión y gobernanza de datos», pp. 79–83 (Big Data, nube y Data Lake; Tabla 8, p. 81; capas lógicas, ejemplo c, p. 83). Bronce, plata y oro, versionado: profundización. Relación con la trazabilidad: elaboración didáctica.'));

// 5 sim laboratorio ML
add('Calidad para ML · interactivo', 'Compara un modelo entrenado con datos degradados y datos de producción degradados, y separa el efecto del ruido.',
  `<div id="mlQualityLab"></div>` + simNote('Simulación pedagógica con 1 000 clientes ficticios; regresión logística precalculada con scikit-learn. Calidad y modelos: «Adquisición, gestión y gobernanza de datos», pp. 55 y 57. Experimentos, umbral y regla 2·EE: elaboración didáctica. Fuga de información: profundización (Kaufman et al., 2012).'), { cls: SIM });

// 6 problemas de calidad
{
  const NOM = { E0: 'Referencia', E1: 'Faltantes en tickets', E1r: 'Faltantes con indicador', E2: 'Ruido en pagos tardíos', E3: 'Etiquetas erróneas', E4: 'Duplicados', E5: 'Sesgo de selección', E6: 'Antigüedad en días (crm_b)' };
  const rows = Object.keys(NOM).map(id => {
    const e = ex_(id);
    const acc = `${D(e.accuracy)} ± ${D(e.error_estandar_accuracy)}`;
    const marca = id === 'E0' ? 'referencia' : ruido(id) ? '≈ ruido' : '≥ 2·EE';
    return { cls: id === 'E0' ? '' : '', c: [[`<b>${id}</b> ${NOM[id]}`, ''], [`${acc}<small>${marca}</small>`, ''], [D(e.recall), 'num'], [D(e.f1), 'num'], [D(e.auc), 'num'], [id === 'E0' ? '—' : `${e.comparacion.cambios} (${e.comparacion.empeoran} peor · ${e.comparacion.mejoran} mejor)`, 'num']] };
  });
  add('Calidad para ML', 'Cada problema deja una huella distinta: unos mueven el recall, otros el AUC y otros solo el ruido.',
    mini('std-table dense', ['Experimento', 'Accuracy ± EE', 'Recall', 'F1', 'AUC', 'Cambian vs E0'], rows) +
    take('La accuracy sola no basta: mira recall, AUC y cuántas predicciones cambian.') +
    src('«Adquisición, gestión y gobernanza de datos», pp. 55 y 57 (calidad y modelos). Experimentos: elaboración didáctica; etiquetas ruidosas: profundización (Northcutt et al., 2021). «≈ ruido»: |Δ accuracy| menor que 2·EE; no se interpreta como efecto.'));
}

// 7 entrenamiento frente a inferencia
{
  const e0 = ex_('E0'), e3 = ex_('E3'), e5 = ex_('E5'), e6 = ex_('E6'), i1 = ex_('I1'), i2 = ex_('I2'), i3 = ex_('I3');
  if (X('ml', 'identidades', 'E6r') !== true) throw new Error('E6r no es identidad');
  add('Calidad para ML', 'Degradar el entrenamiento y degradar lo que llega en producción son problemas distintos, con remedios distintos.',
    `<div class="row2">` +
    panel('cyan', 'Entrenamiento · se reentrena el modelo', `<p>Se altera lo que el modelo aprende; la prueba no cambia.</p><div class="res-list">${kv('E3 · recall', `${D(e3.recall)} <small>E0: ${D(e0.recall)}</small>`, 'hot')}${kv('E5 · F1', `${D(e5.f1)} <small>E0: ${D(e0.f1)}</small>`, 'hot')}${kv('E6 · AUC', `${D(e6.auc)} <small>E0: ${D(e0.auc)}</small>`, 'hot')}${kv('E6r · remediación', 'idéntico a E0 (verificado)')}</div>`) +
    panel('amber', 'Inferencia · el modelo E0 no cambia', `<p>Se altera lo que llega en producción; el modelo sigue igual.</p><div class="res-list">${kv('I1 · accuracy', `${D(i1.accuracy)} <small>≈ ${ruido('I1') ? 'dentro del ruido' : 'fuera del ruido'}</small>`)}${kv('I2 · AUC', `${D(i2.auc)} <small>E0: ${D(e0.auc)}</small>`, 'hot')}${kv('I3 · accuracy', `${D(i3.accuracy)} <small>E0: ${D(e0.accuracy)}</small>`, 'hot')}${kv('I3 · positivos predichos', `${i3.positivos_predichos} <small>E0: ${e0.positivos_predichos}</small>`)}</div>`) +
    `</div>` + take('El mismo defecto cambia de efecto según dónde ocurre: corrige en el origen y vigila la entrada del modelo.') +
    src('Elaboración didáctica sobre el caso sintético (E3, E5, E6, I1 a I3). Calidad de datos de entrenamiento y de inferencia: profundización (Sambasivan et al., 2021; Breck et al., 2017).'));
}

// 8 sim anomalías
add('IA y anomalías · interactivo', 'Compara reglas, z, IQR e Isolation Forest sobre el mismo lote y decide tú qué hacer con cada alerta.',
  `<div id="anomalySim"></div>` + simNote('Simulación pedagógica con 260 eventos de facturación ficticios (10 errores y 10 anomalías legítimas inyectados). Isolation Forest precalculado con scikit-learn: no se entrena en el navegador. Detección de anomalías: «Adquisición, gestión y gobernanza de datos», pp. 34–35, 44 y 84. z, IQR e Isolation Forest: profundización (Chandola et al., 2009; Liu et al., 2008).'), { cls: SIM });

// 9 anomalía no es error
{
  const fila = (n, m) => { const mm = anm(m); return [n, [String(mm.n_alertas), 'num'], [`${mm.recall_errores.num} de ${mm.recall_errores.den}`, 'num'], [String(mm.alertas_sobre_legitimas), 'num'], [String(mm.falsos_positivos_normales), 'num']]; };
  add('IA y anomalías', 'Una anomalía es una observación inusual; un error confirmado exige verificación. Ningún método separa ambas por sí solo.',
    mini('std-table dense', ['Método (lote contaminado)', 'Alertas', 'Errores capturados', 'Legítimas señaladas', 'Falsos positivos'], [fila('Reglas deterministas', 'reglas'), fila('z-score, k = 3', 'z_3'), fila('z-score, k = 2', 'z_2'), fila('IQR, k = 3', 'iqr_3'), fila('IQR, k = 1,5', 'iqr_1.5'), fila('Isolation Forest, c = 0,05', 'if_0.05_0'), fila('Isolation Forest, c = 0,08', 'if_0.08_0')]) +
    take('Una alerta no se corrige sola: se revisa, se confirma o se descarta y se registra.') +
    src('Elaboración didáctica sobre el caso sintético: diez errores, diez anomalías legítimas, 240 normales. Las reglas no cubren el error de unidad ×1000. Es un diseño didáctico: no concluye que un método sea mejor. «Adquisición, gestión y gobernanza de datos», p. 44 (caracterización de anomalías).'));
}

// 10 automatización con supervisión
{
  const r = anm('reglas'), f = anm('if_0.08_0');
  add('IA y gobernanza', 'Las reglas deterministas y los modelos que aprenden son automatizaciones distintas; ambas necesitan supervisión y responsables.',
    `<div class="row2">` +
    panel('cyan', 'Automatización determinista · reglas', `<p>Una persona escribe la regla y el resultado siempre es el mismo.</p><div class="res-list">${kv('Errores capturados', `${r.recall_errores.num} de ${r.recall_errores.den}`, 'hot')}${kv('Legítimas señaladas', String(r.alertas_sobre_legitimas))}${kv('Cubre', 'solo lo que alguien anticipó')}${kv('Auditable', 'sí: la regla es legible')}</div>`) +
    panel('amber', 'IA · modelo que aprende de los datos', `<p>Isolation Forest (c = 0,08) aprende qué es inusual, sin saber qué es un error.</p><div class="res-list">${kv('Errores capturados', `${f.recall_errores.num} de ${f.recall_errores.den}`, 'hot')}${kv('Legítimas señaladas', String(f.alertas_sobre_legitimas))}${kv('Falsos positivos', String(f.falsos_positivos_normales))}${kv('Ids inestables entre semillas', X('anomalias', 'if_inestables').join(', '))}</div>`) +
    `</div>` +
    take('Automatizar acelera la detección; decidir, corregir y rendir cuentas sigue siendo humano. Si usas IA en tus trabajos, declara su uso.') +
    src('«Adquisición, gestión y gobernanza de datos», pp. 43–44, 84 y 90 (IA para validación, clasificación y detección de anomalías; auditoría continua). Supervisión humana y comparación: elaboración didáctica. Política de IA: Ruta de aprendizaje general, p. 11.'));
}

// 11 sim cadena
add('Blockchain y trazabilidad · interactivo', 'Edita un registro y mira cuándo la verificación lo detecta, cuándo solo lo detecta el anclaje y qué no prueba un hash.',
  `<div id="chainSim"></div>` + simNote('Simulación pedagógica con 8 registros ficticios; SHA-256 propio sin Web Crypto, sin red, consenso ni firma. Registro y trazabilidad con Blockchain: «Adquisición, gestión y gobernanza de datos», pp. 83–85 (Figura 18, Tabla 9). Hashes, encadenamiento y anclaje: profundización (NIST, 2015; Haber y Stornetta, 1991).'), { cls: SIM });

// 12 alcance de blockchain
add('Blockchain y trazabilidad', 'Una cadena local de hashes detecta cambios; una Blockchain añade red y consenso, y ambas tienen supuestos.',
  `<table class="std-table dense th-table"><thead><tr><th style="width:30%">Propiedad</th><th style="width:25%">Cadena local de hashes</th><th style="width:25%">Blockchain distribuida</th><th>Depende de</th></tr></thead><tbody>` +
  `<tr><td>Detecta cambios frente a un valor previo</td><td class="hotb">sí</td><td class="hotb">sí</td><td>que el valor de referencia sea confiable</td></tr>` +
  `<tr><td>Prueba que el dato es verdadero</td><td class="crit">no</td><td class="crit">no</td><td>la calidad del dato al registrarlo</td></tr>` +
  `<tr><td>Red distribuida y consenso</td><td class="crit">no</td><td class="hotb">sí</td><td>nodos y mayoría honesta</td></tr>` +
  `<tr><td>Firma digital de quien registra</td><td class="crit">no</td><td>según el diseño</td><td>claves y gestión de identidades</td></tr>` +
  `<tr><td>«Inmutabilidad»</td><td>práctica, con anclaje externo</td><td>práctica, con costo de reescritura</td><td>supuestos de red, consenso y anclajes</td></tr></tbody></table>` +
  take('Un hash prueba que el dato no cambió; no prueba que sea verdad.') +
  src('«Adquisición, gestión y gobernanza de datos», p. 83 y Tabla 9, p. 85: lo afirma como registro que asegura integridad e inmutabilidad; la clase lo cita y lo precisa. Consenso, firma digital y límites: profundización (Nakamoto, 2008; Narayanan et al., 2016).'));

// 13 descanso
S.push({ brk: true, section: 'Pausa', sub: 'Pausa para descansar. Al volver: monitoreo de datos y del modelo, y el caso integrador.', body: `<div class="timer"><div id="timerDisplay" role="timer">10:00</div><div id="timerLive" class="sr-live" role="status" aria-live="polite"></div><div class="timer-bar"><div id="timerFill"></div></div><div class="controls centered"><button class="primary" id="timerStart">Iniciar descanso</button><button id="timerReset">Reiniciar</button></div></div>` });

// 14 sim monitor
add('Monitoreo · interactivo', 'Compara cinco ventanas de producción con la referencia de entrenamiento: PSI, KS, nulos y rendimiento del modelo E0.',
  `<div id="monitorSim"></div>` + simNote('Simulación pedagógica; las ventanas están construidas para ilustrar. PSI y KS: profundización (Siddiqi, 2006; Rabanser et al., 2019). Umbrales 0,10, 0,25 y 5 %: criterio operativo (convención), no norma. Auditoría continua y monitoreo: «Adquisición, gestión y gobernanza de datos», pp. 43–44.'), { cls: SIM });

// 15 tipos de deriva
{
  const NOM = { W1: 'Estable', W2: 'Data drift: consumo +35 %', W3: 'Calidad: nulos y otra unidad', W4: 'Concept drift: otra relación X–y', W5: 'Drift sin etiquetas' };
  const LEC = { sin_senales: 'sin señales', cambio_datos_sin_efecto: 'cambio en los datos, sin efecto observado', degradacion_sin_cambio: 'degradación sin cambio en X', cambio_con_efecto: 'cambio con efecto', solo_alerta_datos_sin_etiquetas: 'alerta de datos; rendimiento no calculable' };
  const rows = Object.keys(NOM).map(w => {
    const v = X('monitoreo', 'ventanas', w);
    const psiMax = Math.max(v.psi.consumo_mensual, v.psi.tickets_6m);
    const caida = v.caida_f1 === null ? 'no calculable' : D(v.caida_f1);
    return { c: [`<b>${w}</b> ${NOM[w]}`, [D(psiMax), 'num'], [P(v.tasa_nulos.tickets_6m, 0), 'num'], [caida, 'num'], [v.alerta_datos ? 'sí' : 'no', ''], [LEC[v.lectura], '']] };
  });
  add('Monitoreo', 'Drift de datos, problema de calidad y degradación del modelo son señales distintas: no se infieren entre sí.',
    mini('std-table dense', ['Ventana', 'PSI máx.', 'Nulos tickets', 'Caída de F1', 'Alerta de datos', 'Lectura'], rows) +
    `<div class="chips compact"><div class="chip4"><b>Data drift</b>cambia la distribución de X</div><div class="chip4 amber"><b>Concept drift</b>cambia la relación X–objetivo</div><div class="chip4 green"><b>Calidad</b>nulos, unidades, duplicados</div><div class="chip4 violet"><b>Degradación</b>cae el rendimiento medido</div></div>` +
    take('Sin etiquetas el rendimiento no se mide; un PSI alto no prueba degradación.') +
    src('Elaboración didáctica sobre el caso sintético. Data drift y concept drift: profundización (Gama et al., 2014; Rabanser et al., 2019). Umbrales: criterio operativo (convención), no norma. Caída de F1 = F1 de E0 en prueba menos F1 de la ventana.'));
}

// 16 sim comité
add('Caso integrador · interactivo', 'Asigna responsables y decisiones a cuatro incidencias tomadas de las simulaciones (datos sintéticos); el registro queda con hash.',
  `<div id="caseSim"></div>` + simNote('Caso integrador: elaboración didáctica, sin respuesta correcta ni calificación. Owner y Steward: «Adquisición, gestión y gobernanza de datos», pp. 41 y 44; Custodian: profundización; auditoría: pp. 43–44. Insumo para la Acción Formativa 2 (foro sin incidencia en la calificación).'), { cls: SIM });

// 17 roles y evidencias
add('Caso integrador', 'Cada decisión se apoya en una evidencia, un responsable y un registro que se puede verificar después.',
  `<table class="std-table dense th-table"><thead><tr><th style="width:21%">Rol</th><th style="width:38%">Pregunta que responde</th><th>Evidencia que aporta</th></tr></thead><tbody>` +
  `<tr><td class="hotb">Owner</td><td>¿Se acepta el riesgo y se autoriza la acción?</td><td>Decisión registrada con motivo</td></tr>` +
  `<tr><td class="hotb">Steward</td><td>¿Se cumplen las reglas y la calidad definida?</td><td>Reporte de calidad, incidencia abierta</td></tr>` +
  `<tr><td class="hotb">Custodian <span class="ext">· profundización</span></td><td>¿Se conserva, protege y versiona el dato?</td><td>Registros técnicos, copias, accesos</td></tr>` +
  `<tr><td class="hotb">Data Scientist <span class="ext">· caso didáctico</span></td><td>¿El modelo se comporta como se esperaba?</td><td>Métricas, monitoreo, experimentos</td></tr>` +
  `<tr><td class="hotb">Auditoría</td><td>¿Se puede verificar lo que se hizo?</td><td>Registro encadenado y anclaje</td></tr></tbody></table>` +
  take('Quien detecta, quien decide y quien verifica no tienen por qué ser la misma persona.') +
  src('«Adquisición, gestión y gobernanza de datos», pp. 41 y 44 (Data Owner y Data Steward), pp. 43–44 (auditoría continua). Data Custodian: profundización (Clase 02). Data Scientist en el caso y matriz de preguntas: elaboración didáctica.'));

// 18 AF2
add('Acción Formativa 2', 'La AF2 es un foro sin incidencia en la calificación; el caso de hoy es un insumo para discutir, no una respuesta modelo.',
  `<div class="row2" style="grid-template-columns:minmax(0,1.15fr) minmax(0,1fr)">` +
  panel('cyan', 'Pregunta orientadora (AF2, p. 3)', `<p>¿Cómo aprovechar las técnicas avanzadas de adquisición y gestión de grandes volúmenes de datos para fortalecer las decisiones estratégicas, garantizando calidad, seguridad, trazabilidad y uso responsable?</p><ul class="q-list"><li>Situación: empresa comercial con scraping, APIs, flujos en tiempo real y multicloud.</li><li>Lecturas: numeral 2.6 del libro, Abraham et al. (2019), Janssen et al. (2020), Paparova et al. (2023) y Tonnarelli et al. (2025).</li></ul>`) +
  panel('amber', 'Tres criterios de participación (AF2, p. 3)', `<ul class="q-list"><li>1 · Explicar cómo scraping, APIs y flujos en tiempo real transforman la captura de información.</li><li>2 · Identificar retos técnicos y éticos de los entornos distribuidos, multicloud y Big Data.</li><li>3 · Proponer mecanismos de gobernanza para la calidad, trazabilidad, seguridad y uso responsable en proyectos de Ciencia de Datos e IA.</li></ul>`) +
  `</div><div class="act-meta"><span>Foro del apartado Juzgar</span><span>Sin incidencia en la calificación</span><span>Declara el uso de IA como apoyo</span></div>` +
  src('Acción Formativa 2, pp. 2–3 (sin incidencia en la calificación: p. 2; Ruta general, p. 8). Política de uso transparente de IA en los trabajos: Ruta de aprendizaje general, p. 11. Enlace con el caso integrador: elaboración didáctica.'));

// 19 actividad 2.1
add('Actividad 2.1', 'El paso 9 pide explicar cómo una tecnología emergente podría fortalecer tu estrategia; no pide implementarla.',
  `<div class="row2" style="grid-template-columns:minmax(0,1.1fr) minmax(0,1fr)">` +
  panel('cyan', 'Paso 9 · explicar (pp. 4–5)', `<p>Elige <b>una</b> tecnología, Inteligencia Artificial o Blockchain, y explica cómo podría fortalecer la estrategia de calidad, integración y gobernanza que propusiste, mediante aspectos como:</p><ul class="q-list"><li>a) Automatización de controles de calidad.</li><li>b) Trazabilidad.</li><li>c) Auditoría.</li><li>d) Monitoreo de los datos.</li></ul>`) +
  panel('amber', 'Paso 10 · documento y evidencias (p. 5)', `<ul class="q-list"><li>Documento: contexto del escenario, metodología, análisis técnico y resultados.</li><li>Notebook ejecutado y dataset final.</li><li>Carpeta en Drive o SharePoint con enlace público incluido en el documento.</li><li>PDF, normas institucionales y referencias APA 7 (ítem 11).</li></ul>`) +
  `</div><div class="act-meta"><span>Valor: 50 % del curso (Act. 2.1, p. 2; Ruta, p. 11)</span><span>Entrega: 19 ene. 2027</span><span>Cuestionario: 20 a 22 ene. 2027 (10 %)</span></div>` +
  src('Actividad 2.1, pp. 2–5. Fechas: calendario del curso, no documentos institucionales. Si usas IA como apoyo, declara su uso (Ruta de aprendizaje general, p. 11). La actividad es individual y no se publica una solución.'));

// 20 ruta completa
add('Actividad 2.1', 'La ruta completa en cuatro tramos y un mapa para el paso 9: pistas para explicar, no respuestas.',
  `<div class="chips compact"><div class="chip4"><b>Pasos 1 a 2</b>escenario y dataset</div><div class="chip4 amber"><b>Pasos 3 a 5</b>fuentes, diagnóstico y preparación (Clase 03)</div><div class="chip4 green"><b>Pasos 6 a 8</b>integración, estrategia y análisis (Clase 04)</div><div class="chip4 violet"><b>Pasos 9 y 10</b>tecnología emergente y documento (Clase 05)</div></div>` +
  `<table class="std-table dense th-table ruta-table"><thead><tr><th style="width:17%">Aspecto del paso 9</th><th style="width:21%">Qué aporta la IA</th><th style="width:21%">Qué aporta Blockchain</th><th style="width:21%">Qué no garantiza</th><th>Evidencia sugerida (orientación didáctica, no exigida)</th></tr></thead><tbody>` +
  `<tr><td>a) Automatizar controles</td><td>detectar y clasificar</td><td>registrar la ejecución</td><td>que la alerta sea un error</td><td>qué control y quién lo supervisa</td></tr>` +
  `<tr><td>b) Trazabilidad</td><td>relacionar eventos</td><td>cadena de registros</td><td>que el dato sea verdadero</td><td>qué se registra y quién responde</td></tr>` +
  `<tr><td>c) Auditoría</td><td>priorizar señales</td><td>verificar integridad</td><td>independencia de quien registra</td><td>cómo se verifica y se ancla</td></tr>` +
  `<tr><td>d) Monitoreo</td><td>vigilar deriva y anomalías</td><td>registrar los resultados</td><td>que un PSI alto sea degradación</td><td>qué se mide y con qué umbral</td></tr></tbody></table>` +
  take('No se exige implementar: es explicar cómo podría fortalecer tu estrategia, con una tecnología. Rúbrica: 4 criterios (30, 30, 25 y 15 %).') +
  src('Actividad 2.1, pp. 2–8 (pasos 1 a 10; rúbrica en pp. 7–8). Mapa de aspectos: elaboración didáctica, sin texto de respuesta. Clases 03 y 04: orientación de los pasos 3 a 8.'));

// 21 repaso
{
  const cls = ['01', '02', '03', '04', '05'].map(n => { const m = readFileSync(new URL(`clases/${n}/config.js`, root), 'utf8').match(/title: '([^']+)'/); if (!m) throw new Error('sin título en clase ' + n); return m[1]; });
  const claves = ['perfilar, calidad por diseño, batch y streaming', 'ETL y ELT, limpieza, roles y políticas', 'dimensiones, reglas, indicadores, integridad', 'joins, arquitecturas, clasificación y clustering', 'calidad para ML, anomalías, hashes y monitoreo'];
  add('Repaso', 'Las cinco clases forman un solo ciclo: adquirir, transformar, medir, integrar y gobernar con evidencia.',
    `<div class="tiles cols4" style="grid-template-columns:repeat(5,minmax(0,1fr))">` + cls.map((t, i) => tile(['cyan', 'amber', 'green', 'violet', 'cyan'][i], 'Clase 0' + (i + 1), `<p>${t}</p>${ex(claves[i])}`)).join('') + `</div>` +
    take('Cada clase añade un control: perfilar, decidir, medir, unir y verificar. El responsable sigue siendo humano.') +
    src('Resumen de las cinco clases del curso (títulos de cada clase). Banco de preguntas integradoras y repaso global: página de repaso del portal.'));
}

// 22 cierre
add('Cierre', 'Tres ideas para llevar.',
  tiles(3, tile('cyan', 'Medir antes de confiar', '<p>La calidad de entrenamiento y de producción mueve el modelo; usa más de una métrica y el ruido como regla</p>'), tile('amber', 'Alertar no es corregir', '<p>Una anomalía se revisa, una alerta se decide y todo queda registrado con responsable</p>'), tile('green', 'Verificar con límites', '<p>Un hash prueba integridad, no verdad; el monitoreo distingue datos, calidad y degradación</p>')) +
  take('Entrega de la Actividad 2.1: 19 de enero de 2027. Cuestionario final: 20 al 22 de enero.') +
  src('Resumen de la clase. Fechas: calendario del curso.'));

// 23 recursos
add('Recursos · consulta autónoma', 'Lecturas y herramientas para continuar.',
  `<div class="resource-list two">` + CFG.resources.filter(r => r.id !== 'repaso-global').map(r => {
    const ext = r.external ? ' rel="noopener" target="_blank"' : '';
    return `<div><a href="${esc(r.href)}"${ext}>${esc(r.name)}${r.external ? ' ↗' : ''}</a><span>${esc(r.description.length > 150 ? r.description.slice(0, 147).replace(/\s+\S*$/, '') + '…' : r.description)}</span></div>`;
  }).join('') + `</div>`);

// 24 contingencia fuga
{
  const e0 = ex_('E0'), e7 = ex_('E7');
  add('Reserva · solo si sobra tiempo', 'Si el resultado parece demasiado bueno, revisa de dónde viene cada variable: en producción no existirá.',
    `<div class="row2" style="grid-template-columns:minmax(0,1fr) minmax(0,1.1fr)"><div class="code-col">${dflow(proc('abandono', 'ocurre después', 0), proc('llamadas_retencion_30d', 'se genera por el abandono', 1), proc('Modelo E7', 'la usa para predecir', 0))}<div class="ext-note">Esta columna se llena tras el abandono: en producción todavía no existe. Es una fuga seria, distinta de la fuga de escalado de la Clase 04.</div></div>` +
    mini('mini inert-table', ['Métrica', 'E0', 'E7 con fuga'], [['Accuracy', [D(e0.accuracy), 'num'], [D(e7.accuracy), 'num good']], ['Recall', [D(e0.recall), 'num'], [D(e7.recall), 'num good']], ['F1', [D(e0.f1), 'num'], [D(e7.f1), 'num good']], ['AUC', [D(e0.auc), 'num'], [D(e7.auc), 'num good']]]) + `</div>` +
    take('Un salto grande de rendimiento no es una mejora hasta comprobar que la variable existe al predecir.') +
    src('Elaboración didáctica sobre el caso sintético (E7). Fuga de información: profundización (Kaufman et al., 2012). Fuga en la preparación de variables: Clase 04.'));
}

// 25 contingencia hash
{
  const abc = X('cadena', 'vectores_sha256', 'abc'), gob = X('cadena', 'vectores_sha256', 'gobernanza');
  add('Reserva · solo si sobra tiempo', 'Un hash es una huella de integridad; no es una blockchain ni prueba que el dato sea cierto.',
    `<div class="row2" style="grid-template-columns:minmax(0,1.05fr) minmax(0,1fr)"><div class="code-col"><div class="codebox"><div class="code-label"><span>SHA-256 · vectores de prueba</span></div><pre class="editor-code" data-language="text">${'«abc»  ' + abc.slice(0, 32) + '\n        ' + abc.slice(32) + '\n«Gobernanza de datos»  ' + gob.slice(0, 20) + '\n        ' + gob.slice(20)}</pre></div></div>` +
    `<div class="res-list">${kv('Detecta cambios frente a un valor previo', 'sí', 'hot')}${kv('Prueba que el dato es verdadero', 'no')}${kv('Red, consenso y firma digital', 'no, en una cadena local')}${kv('Quién lo puede rehacer', 'quien controla todo el registro')}</div></div>` +
    take('Para fiarse de un registro hace falta un anclaje fuera de él y responsables que lo verifiquen.') +
    src('«Adquisición, gestión y gobernanza de datos», pp. 83–85 (Blockchain para trazabilidad). Funciones hash, encadenamiento y anclaje: profundización (NIST, 2015). Vectores calculados con el motor y contrastados con la referencia.'));
}

if (S.length !== 25) throw new Error('slides ' + S.length);
const css = readFileSync(new URL('scripts/c05/c05.css', root), 'utf8');
const out = S.map((s, i) => {
  const t = titles[i].title, n = String(i + 1).padStart(2, '0');
  const cls = ['slide', s.cover ? 'cover' : '', s.brk ? 'break' : '', s.cls || ''].filter(Boolean).join(' ');
  const head = s.cover ? '' : `<h1>${t}</h1>`;
  const sub = s.cover ? '' : `<p class="sub">${s.sub}</p>`;
  const body = s.cover ? s.body : `<div class="body">${s.body.replace(/^((?:(?!<div class="source">)[\s\S])*?)(<div class="source">[\s\S]*)$/, '$1')}</div>`;
  const m = s.body.match(/<div class="source">[\s\S]*?<\/div>$/);
  const source = !s.cover && m ? m[0] : '';
  return `<section aria-hidden="true" aria-label="Diapositiva ${i + 1}: ${esc(t)}" class="${cls}" data-id="${titles[i].id}" data-section="${esc(s.section)}" data-title="${esc(t)}"><div class="section">${s.section}</div>${head}${sub}${body}${source}<footer class="slide-footer"><span>${FOOT}</span><span>${n}</span></footer></section>`;
}).join('\n');
const html = `<!DOCTYPE html>
<html lang="es-CO"><head><meta charset="utf-8"/><meta content="width=device-width,initial-scale=1" name="viewport"/><link rel="icon" href="data:,"><title>Clase 05 · Gobernanza avanzada e inteligencia artificial</title><link rel="stylesheet" href="../../shared/presentation/deck.css"/><link rel="stylesheet" href="../../shared/presentation/academic.css"/>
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
const deck = AcademicDeck.mount({ classLabel: 'Clase 05' });
</script>
<script src="../../shared/presentation/simulations.js"></script>
<script src="datos.js"></script>
<script src="experimentos-datos.js"></script>
<script src="gobernanza-motor.js"></script>
<script src="simulaciones.js"></script>
<script>
deck.onChange(() => { if (window.AcademicSimulations && AcademicSimulations.stop) AcademicSimulations.stop(); });
AcademicSimulationHost.connect(deck);
AcademicPresentation.mount({ classId: '05', deck });
</script>
</body></html>
`;
writeFileSync(new URL('clases/05/presentacion.html', root), html);
console.log('ok', out.length);
