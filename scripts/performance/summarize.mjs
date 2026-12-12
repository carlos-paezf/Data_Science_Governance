// Resume los JSON de tmp/perf/<label>/ en tmp/perf/<label>/resumen.md. Uso: node scripts/performance/summarize.mjs --label <nombre>
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { PAGES as ALL_PAGES, PROFILES, median, stats } from './lib.mjs';

const i = process.argv.indexOf('--label');
const LABEL = i > 0 ? process.argv[i + 1] : 'prueba';
const DIR = resolve(import.meta.dirname, '../../tmp/perf', LABEL);
const read = n => existsSync(join(DIR, n + '.json')) ? JSON.parse(readFileSync(join(DIR, n + '.json'))) : null;

const n1 = (x, d = 1) => x == null || !Number.isFinite(x) ? '–' : x.toLocaleString('es-CO', { minimumFractionDigits: d, maximumFractionDigits: d });
const kib = x => n1(x / 1024, 1);
const range = (a, d = 0) => { const s = stats(a); return s.n ? `${n1(s.median, d)} [${n1(s.min, d)}–${n1(s.max, d)}]` : '–'; };
const table = (head, rows) => ['| ' + head.join(' | ') + ' |', '|' + head.map((_, k) => (k ? '---:' : ':---')).join('|') + '|', ...rows.map(r => '| ' + r.join(' | ') + ' |')].join('\n');
const out = [];
const h = (l, t) => out.push('\n' + '#'.repeat(l) + ' ' + t + '\n');
const p = t => out.push(t + '\n');
const col = (rows, f) => rows.map(f).filter(x => x != null && Number.isFinite(x));

const env = read('env');
const load0 = read('load');
const PAGES = load0 ? ALL_PAGES.filter(pg => load0.some(r => r.page === pg.id)) : ALL_PAGES;
if (env) {
  h(2, 'Entorno de esta ejecución');
  p(table(['Campo', 'Valor'], [['Etiqueta', env.label], ['Commit', env.commit || '–'], ['Fecha', env.date], ['SO', env.os], ['CPU', `${env.cpu} (${env.logicalCores} hilos lógicos)`], ['RAM', `${env.ramGiB} GiB`], ['Node', env.node], ['Playwright', env.playwright], ['Chrome', env.chrome], ['Repeticiones de carga', env.reps], ['Repeticiones de interacción', env.interactionReps], ['Cabeceras de server.mjs', Object.entries(env.directServerHeaders).map(([k, v]) => `${k}: ${v}`).join('; ')]]));
}

const load = read('load');
if (load) {
  const ok = load.filter(r => !r.error);
  const errors = load.filter(r => r.error);
  const cell = (profile, cache, page) => ok.filter(r => r.profile === profile && r.cache === cache && r.page === page);
  h(2, 'Carga de páginas');
  p(`Mediana [mín–máx]. Pares con error: ${errors.length} de ${load.length}.${errors.length ? ' ' + errors.slice(0, 5).map(e => `${e.page}/${e.profile}/${e.cache}: ${e.error}`).join('; ') : ''}`);
  const failed = [...new Set(ok.flatMap(r => r.failed || []))];
  if (failed.length) p('Respuestas ≥ 400 observadas: ' + failed.join('; '));
  for (const cache of ['cold', 'warm']) {
    h(3, `Red (${cache === 'cold' ? 'caché fría' : 'caché caliente, cabeceras tipo GitHub Pages'}) · perfil escritorio`);
    p(table(['Página', 'n', 'Solicitudes', 'Transferido KiB', 'Sin comprimir KiB', 'gzip-6 KiB', 'Datos académicos KiB (sin comprimir)', 'Datos académicos KiB (gzip-6)', 'Archivos académicos'],
      PAGES.map(pg => { const c = cell('desktop', cache, pg.id); return [pg.id, c.length, n1(median(col(c, r => r.requests)), 0), kib(median(col(c, r => r.transferBytes))), kib(median(col(c, r => r.decodedBytes))), kib(median(col(c, r => r.gzipBytes))), kib(median(col(c, r => r.academicDecodedBytes))), kib(median(col(c, r => r.academicGzipBytes))), n1(median(col(c, r => r.academicRequests)), 0)]; })));
  }
  for (const [pname, prof] of Object.entries(PROFILES)) {
    for (const cache of ['cold', 'warm']) {
      h(3, `Tiempos (ms) · ${prof.label} · caché ${cache === 'cold' ? 'fría' : 'caliente'}`);
      p(table(['Página', 'n', 'DOMContentLoaded', 'FCP', 'load', 'Disponibilidad funcional'],
        PAGES.map(pg => { const c = cell(pname, cache, pg.id); return [pg.id, c.length, range(col(c, r => r.dcl)), range(col(c, r => r.fcp)), range(col(c, r => r.load)), range(col(c, r => r.ready))]; })));
    }
  }
  for (const [pname, prof] of Object.entries(PROFILES)) {
    for (const cache of pname === 'desktop' ? ['cold', 'warm'] : ['cold']) {
      h(3, `CPU y memoria · ${prof.label} · caché ${cache === 'cold' ? 'fría' : 'caliente'}`);
      p('Duraciones de CDP `Performance.getMetrics` en ms (acumuladas durante la carga de la visita medida); heap tras `HeapProfiler.collectGarbage`.\n');
      p(table(['Página', 'Long tasks (nº)', 'Long tasks (ms)', 'Tarea más larga (ms)', 'ScriptDuration', 'LayoutDuration', 'RecalcStyleDuration', 'TaskDuration', 'Nodos DOM', 'Nodos CDP', 'Heap JS tras GC (MiB)', 'Heap JS sin GC (MiB)', 'Listeners'],
        PAGES.map(pg => { const c = cell(pname, cache, pg.id); return [pg.id, n1(median(col(c, r => r.longtasks.count)), 0), n1(median(col(c, r => r.longtasks.total)), 0), n1(median(col(c, r => r.longtasks.max)), 0), n1(median(col(c, r => r.cdp.ScriptDuration * 1000)), 0), n1(median(col(c, r => r.cdp.LayoutDuration * 1000)), 0), n1(median(col(c, r => r.cdp.RecalcStyleDuration * 1000)), 0), n1(median(col(c, r => r.cdp.TaskDuration * 1000)), 0), n1(median(col(c, r => r.domNodes)), 0), n1(median(col(c, r => r.cdp.Nodes)), 0), n1(median(col(c, r => r.cdp.JSHeapUsedSizeAfterGC / 2 ** 20)), 1), n1(median(col(c, r => r.cdp.JSHeapUsedSize / 2 ** 20)), 1), n1(median(col(c, r => r.cdp.JSEventListeners)), 0)]; })));
    }
  }
}

const inter = read('interaction');
if (inter) {
  h(2, 'Interacción');
  h(3, 'Navegación con flechas (avance y retroceso por todas las diapositivas)');
  p('«Activa» = desde el `keydown` hasta que la diapositiva activa cambia en el DOM; «hasta pintura» = hasta el segundo `requestAnimationFrame` posterior. Cada observación es una pulsación; mediana, P95 y máximo en ms.\n');
  const rows = [];
  for (const pname of ['desktop', 'throttled']) for (const cls of ['01', '02', '03', '04', '05']) {
    const r = inter.nav.filter(x => x.profile === pname && x.cls === cls && x.active != null);
    const a = stats(col(r, x => x.active)), pt = stats(col(r, x => x.paint));
    rows.push([pname, cls, a.n, n1(a.median), n1(a.p95), n1(a.max), n1(pt.median), n1(pt.p95), n1(pt.max)]);
  }
  p(table(['Perfil', 'Clase', 'n', 'Activa mediana', 'Activa P95', 'Activa máx.', 'Pintura mediana', 'Pintura P95', 'Pintura máx.'], rows));
  const all = inter.nav.filter(x => x.profile === 'desktop' && x.active != null);
  const a = stats(col(all, x => x.active)), pt = stats(col(all, x => x.paint));
  p(`Escritorio, todas las clases: n=${a.n}; activa mediana ${n1(a.median)} ms, P95 ${n1(a.p95)} ms; hasta pintura mediana ${n1(pt.median)} ms, P95 ${n1(pt.p95)} ms.`);
  h(3, 'Diapositivas más lentas al entrar (escritorio, mediana de «hasta pintura»)');
  const slow = [];
  for (const cls of ['01', '02', '03', '04', '05']) {
    const g = {};
    inter.nav.filter(x => x.profile === 'desktop' && x.cls === cls && x.paint != null).forEach(x => (g[`${x.to + 1}. ${x.title}`] ||= []).push(x.paint));
    Object.entries(g).map(([k, v]) => [k, median(v)]).sort((x, y) => y[1] - x[1]).slice(0, 3).forEach(([k, v]) => slow.push([cls, k, n1(v)]));
  }
  p(table(['Clase', 'Diapositiva', 'Mediana ms'], slow));
  h(3, 'Búsqueda en la biblioteca (36 términos × repeticiones; mide desde la pulsación e incluye cualquier espera propia de la interfaz: antirrebote de 120 ms en la línea base, render por frame tras OPT-08)');
  const srows = ['desktop', 'throttled'].map(pname => {
    const r = inter.search.filter(x => x.profile === pname);
    const a = stats(col(r, x => x.active)), pt = stats(col(r, x => x.paint));
    return [pname, a.n, n1(a.median), n1(a.p95), `${n1(a.min)}–${n1(a.max)}`, n1(pt.median), n1(pt.p95), `${n1(pt.min)}–${n1(pt.max)}`];
  });
  p(table(['Perfil', 'n', 'Resultados actualizados mediana', 'P95', 'mín–máx', 'Pintura mediana', 'P95', 'mín–máx'], srows));
}

const idle = read('idle');
if (idle) {
  h(2, 'Actividad periódica en reposo (10 s, temporizadores del curso detenidos)');
  p('Callbacks ejecutados durante 10 s sin interacción (contados envolviendo `setInterval`, `setTimeout` y `requestAnimationFrame`; el envoltorio añade una sobrecarga mínima). Mediana de las repeticiones. Intervalos activos = `setInterval` creados y no cancelados al final.\n');
  const pages = [...new Set(idle.map(r => r.page))];
  p(table(['Página', 'n', 'setInterval', 'setTimeout', 'rAF', 'Intervalos activos', 'Timeouts pendientes', 'TaskDuration ms / 10 s', 'ScriptDuration ms / 10 s', 'Layouts', 'Long tasks'],
    pages.map(pg => { const c = idle.filter(r => r.page === pg); return [pg, c.length, n1(median(c.map(r => r.interval)), 0), n1(median(c.map(r => r.timeout)), 0), n1(median(c.map(r => r.raf)), 0), n1(median(c.map(r => r.activeIntervals.length)), 0), n1(median(c.map(r => r.pendingTimeouts)), 0), n1(median(c.map(r => r.taskDurationDelta * 1000)), 1), n1(median(c.map(r => r.scriptDurationDelta * 1000)), 1), n1(median(c.map(r => r.layoutCountDelta)), 0), n1(median(c.map(r => r.longtasksInWindow)), 0)]; })));
  h(3, 'Fuentes de callbacks en reposo (primera repetición)');
  const src = [];
  for (const pg of pages) { const r = idle.find(x => x.page === pg); Object.entries(r.bySource).sort((a, b) => b[1] - a[1]).slice(0, 4).forEach(([k, v]) => src.push([pg, v, '`' + k.slice(0, 150) + '`'])); r.activeIntervals.forEach(a => src.push([pg, 'activo', `intervalo ${a.ms} ms · \`${a.key.slice(0, 120)}\``])); }
  p(src.length ? table(['Página', 'Callbacks / estado', 'Origen'], src) : 'Sin callbacks periódicos observados.');
}

const scripts = read('scripts');
if (scripts) {
  h(2, 'Evaluación y compilación de scripts (trazas `devtools.timeline` + `v8`, caché fría)');
  p('Suma por URL de eventos `EvaluateScript` (ejecución del cuerpo del script, incluye el montaje síncrono, p. ej. `simulaciones.js`) y `v8.compile`; mediana de las repeticiones, en ms. Perfil `cpu4` = escritorio con CPU ×4 sin limitación de red. Se listan los 6 mayores por página.\n');
  const rows = [];
  for (const pname of ['desktop', 'cpu4']) for (const pg of [...new Set(scripts.map(r => r.page))]) {
    const runs = scripts.filter(r => r.page === pg && r.profile === pname);
    const urls = [...new Set(runs.flatMap(r => Object.keys(r.scripts)))];
    const agg = urls.map(u => [u, median(runs.map(r => r.scripts[u]?.evaluateMs ?? 0)), median(runs.map(r => r.scripts[u]?.compileMs ?? 0))]).sort((a, b) => b[1] + b[2] - a[1] - a[2]);
    const total = median(runs.map(r => Object.values(r.scripts).reduce((s, x) => s + x.evaluateMs, 0)));
    agg.slice(0, 6).forEach(([u, e, c], k) => rows.push([pname, pg, k ? '' : n1(total), '`' + u + '`', n1(e), n1(c)]));
  }
  p(table(['Perfil', 'Página', 'Σ evaluación (ms)', 'Script', 'Evaluación', 'Compilación'], rows));
}

const tree = read('tree');
if (tree) {
  h(2, 'Tamaño del árbol versionado');
  p(`Archivos: ${tree.files}; total ${n1(tree.totalBytes / 2 ** 20, 2)} MiB (suma de tamaños de \`git ls-files\`, sin comprimir).\n`);
  p(table(['Directorio', 'Archivos', 'MiB'], Object.entries(tree.topLevel).sort((a, b) => b[1].bytes - a[1].bytes).slice(0, 12).map(([k, v]) => [k, v.files, n1(v.bytes / 2 ** 20, 2)])));
  p(`\`docs/fases/*/evidencia\`: ${tree.evidencia.files} archivos, ${n1(tree.evidencia.bytes / 2 ** 20, 2)} MiB. ` + Object.entries(tree.evidencia.byPhase).map(([k, v]) => `fase ${k}: ${v.files} archivos / ${n1(v.bytes / 2 ** 20, 2)} MiB`).join('; '));
  p(table(['Extensión', 'Archivos', 'MiB'], Object.entries(tree.byExtension).sort((a, b) => b[1].bytes - a[1].bytes).slice(0, 8).map(([k, v]) => [k, v.files, n1(v.bytes / 2 ** 20, 2)])));
  p(table(['Archivos mayores', 'KiB'], tree.biggest.slice(0, 10).map(b => ['`' + b.f + '`', kib(b.size)])));
}

writeFileSync(join(DIR, 'resumen.md'), out.join('\n'));
console.log('Resumen escrito en', join(DIR, 'resumen.md'));
