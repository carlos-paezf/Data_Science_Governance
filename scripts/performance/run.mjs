// Runner del benchmark de rendimiento. Uso: node scripts/performance/run.mjs --root <dir> --label <nombre> [--only load,interaction,idle,scripts,tree] [--reps 5]
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, statSync, readFileSync } from 'node:fs';
import { cpus, totalmem, release, version as osVersion, arch } from 'node:os';
import { join, resolve } from 'node:path';
import { PAGES, PROFILES, PREFIX, applyThrottle, collectLoad, cdpMetrics, initScript, launch, newContext, pageUrl, startPagesLikeProxy, startSite } from './lib.mjs';

const arg = (name, def) => { const i = process.argv.indexOf('--' + name); return i > 0 ? process.argv[i + 1] : def; };
const ROOT = resolve(arg('root', '.'));
const LABEL = arg('label', 'prueba');
const REPS = Number(arg('reps', 5));
const IREPS = Number(arg('ireps', 3));
const PORT = Number(arg('port', 4199));
const ONLY = arg('only', 'load,interaction,idle,scripts,tree').split(',');
const ONLY_PAGES = arg('pages', '');
if (ONLY_PAGES) { const keep = ONLY_PAGES.split(','); PAGES.splice(0, PAGES.length, ...PAGES.filter(p => keep.includes(p.id))); }
const CACHES = arg('caches', 'cold,warm').split(',');
const PROFILE_SET = arg('profiles', Object.keys(PROFILES).join(',')).split(',');
const OUT = resolve(import.meta.dirname, '../../tmp/perf', LABEL);
mkdirSync(OUT, { recursive: true });
const save = (name, data) => writeFileSync(join(OUT, name + '.json'), JSON.stringify(data, null, 1));
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const byId = id => PAGES.find(p => p.id === id);

const site = await startSite(ROOT, PORT);
const proxy = await startPagesLikeProxy(PORT, PORT + 1);
const DIRECT = `http://localhost:${PORT}`, PAGESLIKE = `http://localhost:${PORT + 1}`;
const browser = await launch();
const cleanup = async () => { await Promise.race([browser.close().catch(() => {}), new Promise(r => setTimeout(r, 5000))]); proxy.close(); site.kill(); };

/* Abre contexto+página con CDP listo. */
async function open(profile, init) {
  const ctx = await newContext(browser, profile);
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable'); await cdp.send('Performance.enable');
  await page.addInitScript(init);
  return { ctx, page, cdp };
}

/* ─────────── entorno ─────────── */
async function env() {
  const headers = {};
  const r = await fetch(`${DIRECT}${PREFIX}index.html`);
  r.headers.forEach((v, k) => { headers[k] = v; });
  let commit = null;
  try { commit = execFileSync('git', ['-C', ROOT, 'rev-parse', '--short', 'HEAD']).toString().trim(); } catch {}
  const pw = JSON.parse(readFileSync(resolve(import.meta.dirname, '../../node_modules/playwright/package.json'))).version;
  save('env', {
    label: LABEL, root: ROOT, commit, date: new Date().toISOString(), os: `${process.platform} ${osVersion()} ${release()} ${arch()}`,
    cpu: cpus()[0].model, logicalCores: cpus().length, ramGiB: +(totalmem() / 2 ** 30).toFixed(1), node: process.version, playwright: pw,
    chrome: browser.version(), reps: REPS, interactionReps: IREPS, directServerHeaders: headers,
    profiles: PROFILES, gzipLevel: 6, readySettleMs: 1000
  });
}

/* ─────────── carga ─────────── */
async function loadSection() {
  const rows = [];
  for (let rep = 1; rep <= REPS; rep++) {
    for (const [pname, profile] of Object.entries(PROFILES).filter(([k]) => PROFILE_SET.includes(k))) {
      for (const page of PAGES) {
        for (const cache of CACHES) {
          const { ctx, page: pg, cdp } = await open(profile, initScript({ ready: page.ready }));
          let result;
          try {
            if (cache === 'cold') {
              await applyThrottle(cdp, profile);
              result = await collectLoad({ page: pg, cdp, root: ROOT, url: pageUrl(DIRECT, page), before: await cdpMetrics(cdp) });
            } else {
              // Visita de calentamiento sin limitación; la medida es la segunda visita al mismo origen con caché de 10 min.
              await collectLoad({ page: pg, cdp, root: ROOT, url: pageUrl(PAGESLIKE, page), settleMs: 300 });
              // Los contadores acumulados de CDP se reinician al navegar: no se restan (la visita medida parte de cero).
              await applyThrottle(cdp, profile);
              result = await collectLoad({ page: pg, cdp, root: ROOT, url: pageUrl(PAGESLIKE, page) });
            }
          } catch (e) { result = { error: String(e.message).split('\n')[0] }; }
          rows.push({ rep, profile: pname, page: page.id, cache, ...result });
          await ctx.close();
        }
      }
    }
    log(`carga: repetición ${rep}/${REPS} lista`);
    save('load', rows);
  }
}

/* ─────────── interacción ─────────── */
async function interactionSection() {
  const nav = [], search = [];
  for (const pname of ['desktop', 'throttled']) {
    const profile = PROFILES[pname];
    for (const cls of ['01', '02', '03', '04', '05']) {
      const page = byId(`pres-${cls}`);
      if (!page) continue;
      for (let rep = 1; rep <= IREPS; rep++) {
        const { ctx, page: pg, cdp } = await open(profile, initScript({ ready: page.ready, nav: true }));
        await pg.goto(pageUrl(DIRECT, page), { waitUntil: 'load' });
        await pg.waitForFunction(() => window.__perf.ready !== null, null, { timeout: 120000 });
        await applyThrottle(cdp, profile);
        await pg.waitForTimeout(500);
        const total = await pg.evaluate(() => document.querySelectorAll('.slide').length);
        let count = 0;
        for (const key of ['ArrowRight', 'ArrowLeft']) {
          for (let i = 0; i < total - 1; i++) {
            await pg.keyboard.press(key);
            count++;
            await pg.waitForFunction(c => window.__nav.rows.length >= c, count, { timeout: 10000 }).catch(() => {});
            await pg.waitForTimeout(80);
          }
        }
        const rows = await pg.evaluate(() => window.__nav.rows);
        rows.forEach((r, i) => nav.push({ profile: pname, cls, rep, key: i < total - 1 ? 'ArrowRight' : 'ArrowLeft', ...r }));
        await ctx.close();
      }
      log(`navegación ${pname} clase ${cls} lista`);
    }
    const lib = byId('biblioteca');
    if (!lib) continue;
    const terms = ['latencia', 'nulos', 'API', 'warehouse', 'data contract', 'hash', 'idempotencia', 'calidad', 'gobernanza', 'join', 'kmeans', 'linaje'];
    for (let rep = 1; rep <= IREPS; rep++) {
      const { ctx, page: pg, cdp } = await open(profile, initScript({ ready: lib.ready, search: true }));
      await pg.goto(pageUrl(DIRECT, lib), { waitUntil: 'load' });
      await pg.waitForFunction(() => window.__perf.ready !== null, null, { timeout: 120000 });
      await applyThrottle(cdp, profile);
      await pg.waitForTimeout(500);
      await pg.evaluate(() => { window.__search.rows.length = 0; });
      let count = 0;
      for (let i = 0; i < 36; i++) {
        await pg.fill('#q', terms[i % terms.length]);
        count++;
        await pg.waitForFunction(c => window.__search.rows.length >= c, count, { timeout: 10000 }).catch(() => {});
        await pg.waitForTimeout(120);
      }
      (await pg.evaluate(() => window.__search.rows)).forEach((r, i) => search.push({ profile: pname, rep, term: terms[i % terms.length], ...r }));
      await ctx.close();
    }
    log(`búsqueda ${pname} lista`);
  }
  save('interaction', { nav, search });
}

/* ─────────── actividad periódica en reposo ─────────── */
async function idleSection() {
  const rows = [];
  const ids = ['portal', 'biblioteca', 'pres-01', 'pres-02', 'pres-03', 'pres-04', 'pres-05'].filter(byId);
  for (let rep = 1; rep <= IREPS; rep++) {
    for (const id of ids) {
      const page = byId(id);
      const { ctx, page: pg, cdp } = await open(PROFILES.desktop, initScript({ ready: page.ready, timers: true }));
      await pg.goto(pageUrl(DIRECT, page), { waitUntil: 'load' });
      await pg.waitForFunction(() => window.__perf.ready !== null, null, { timeout: 60000 });
      await pg.waitForTimeout(1500);
      await pg.evaluate(() => { window.__timersReset(); window.__idleStart = performance.now(); });
      const m0 = await cdpMetrics(cdp);
      await pg.waitForTimeout(10000);
      const m1 = await cdpMetrics(cdp);
      const rep10 = await pg.evaluate(() => ({ ...window.__timersReport(), longtasksInWindow: window.__perf.longtasks.filter(t => t.start >= window.__idleStart).length }));
      rows.push({ rep, page: id, windowMs: 10000, ...rep10, taskDurationDelta: m1.TaskDuration - m0.TaskDuration, scriptDurationDelta: m1.ScriptDuration - m0.ScriptDuration, layoutCountDelta: m1.LayoutCount - m0.LayoutCount });
      await ctx.close();
    }
    log(`reposo: repetición ${rep}/${IREPS}`);
  }
  save('idle', rows);
}

/* ─────────── evaluación de scripts (trazas) ─────────── */
async function scriptsSection() {
  const rows = [];
  const ids = ['portal', 'biblioteca', 'pres-01', 'pres-04', 'pres-05', 'estudio-04'].filter(byId);
  const profiles = { desktop: PROFILES.desktop, cpu4: { ...PROFILES.desktop, cpu: 4 } };
  for (let rep = 1; rep <= IREPS; rep++) {
    for (const [pname, profile] of Object.entries(profiles)) {
      for (const id of ids) {
        const page = byId(id);
        const { ctx, page: pg, cdp } = await open(profile, initScript({ ready: page.ready }));
        await applyThrottle(cdp, profile);
        await browser.startTracing(pg, { categories: ['-*', 'devtools.timeline', 'v8'] });
        await pg.goto(pageUrl(DIRECT, page), { waitUntil: 'load' });
        await pg.waitForFunction(() => window.__perf.ready !== null, null, { timeout: 60000 });
        await pg.waitForTimeout(1000);
        const buf = await browser.stopTracing();
        const per = {};
        for (const e of JSON.parse(buf.toString()).traceEvents) {
          if (e.ph !== 'X' || !['EvaluateScript', 'v8.compile'].includes(e.name)) continue;
          const url = (e.args?.data?.url || e.args?.fileName || '').replace(/^https?:\/\/[^/]+\/Data_Science_Governance\//, '');
          if (!url) continue;
          const rec = per[url] ||= { evaluateMs: 0, compileMs: 0 };
          rec[e.name === 'EvaluateScript' ? 'evaluateMs' : 'compileMs'] += (e.dur || 0) / 1000;
        }
        rows.push({ rep, profile: pname, page: id, scripts: per });
        await ctx.close();
      }
    }
    log(`scripts: repetición ${rep}/${IREPS}`);
  }
  save('scripts', rows);
}

/* ─────────── tamaño del árbol ─────────── */
function treeSection() {
  let files;
  try { files = execFileSync('git', ['-C', ROOT, 'ls-files', '-z'], { maxBuffer: 1 << 28 }).toString().split('\0').filter(Boolean); }
  catch { files = []; }
  const sized = files.map(f => { try { return { f, size: statSync(join(ROOT, f)).size }; } catch { return null; } }).filter(Boolean);
  const total = sized.reduce((s, x) => s + x.size, 0);
  const group = fn => { const m = {}; sized.forEach(x => { const k = fn(x.f); (m[k] ||= { files: 0, bytes: 0 }); m[k].files++; m[k].bytes += x.size; }); return m; };
  const top = group(f => f.includes('/') ? f.split('/')[0] : '(raíz)');
  const evid = sized.filter(x => /^docs\/fases\/[^/]+\/evidencia\//.test(x.f));
  const evidByPhase = {}; evid.forEach(x => { const k = x.f.split('/')[2]; (evidByPhase[k] ||= { files: 0, bytes: 0 }); evidByPhase[k].files++; evidByPhase[k].bytes += x.size; });
  const ext = group(f => (f.match(/\.[^./]+$/) || ['(sin ext.)'])[0].toLowerCase());
  const biggest = [...sized].sort((a, b) => b.size - a.size).slice(0, 15);
  save('tree', { files: sized.length, totalBytes: total, topLevel: top, byExtension: ext, evidencia: { files: evid.length, bytes: evid.reduce((s, x) => s + x.size, 0), byPhase: evidByPhase }, biggest });
}

try {
  await env();
  const t0 = Date.now();
  if (ONLY.includes('tree')) treeSection();
  if (ONLY.includes('load')) await loadSection();
  if (ONLY.includes('interaction')) await interactionSection();
  if (ONLY.includes('idle')) await idleSection();
  if (ONLY.includes('scripts')) await scriptsSection();
  log(`terminado en ${((Date.now() - t0) / 60000).toFixed(1)} min → ${OUT}`);
} finally { await cleanup(); }
process.exit(0);
