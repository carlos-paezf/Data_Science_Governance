#!/usr/bin/env node
/*
 * Perfil de una navegación concreta (Fase 4B · RC-03). Traza CDP (devtools.timeline) de una pulsación de
 * ArrowRight hacia la diapositiva --to de la clase --cls, con el perfil limitado (CPU ×4) por defecto, y
 * desglosa el hilo principal por tipo de trabajo: script (por función), estilo, layout, pintura y otros.
 *
 *   node scripts/performance/profile-nav.mjs --cls 04 --to 4                # espera 80 ms entre teclas, como run.mjs
 *   node scripts/performance/profile-nav.mjs --cls 04 --to 4 --wait 2500    # deja terminar la precarga ociosa
 *   node scripts/performance/profile-nav.mjs --cls 04 --to 4 --reps 5 --profile desktop
 *
 * Mide la tecla → doble rAF (misma definición de «pintura» que run.mjs) y el total por categoría en los
 * 1.000 ms siguientes. No forma parte de las pruebas. Antes de medir, no ejecutes otras cargas.
 */
import { startSite, launch, newContext, applyThrottle, PROFILES, PREFIX, median } from './lib.mjs';

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const ROOT = opt('--root', '.');
const CLS = opt('--cls', '04');
const TO = Number(opt('--to', '4'));
const WAIT = Number(opt('--wait', '80'));
const REPS = Number(opt('--reps', '3'));
const PROFILE = PROFILES[opt('--profile', 'throttled')];
const PORT = Number(opt('--port', '4211'));
const QUERY = opt('--query', '');
const REVISIT = args.includes('--revisit'); // mide la segunda visita: llega, vuelve atrás y entra de nuevo

const CAT = name => {
  if (/^(FunctionCall|EvaluateScript|v8\.compile|V8\.|TimerFire|FireIdleCallback|FireAnimationFrame|EventDispatch|RunMicrotasks|MajorGC|MinorGC|V8\.GC)/.test(name)) return 'script';
  if (/^(UpdateLayoutTree|RecalculateStyles|ScheduleStyleRecalculation|ParseAuthorStyleSheet)/.test(name)) return 'estilo';
  if (/^(Layout|UpdateLayerTree|IntersectionObserverController|ResizeObserver)/.test(name)) return 'layout';
  if (/^(Paint|PrePaint|Layerize|CompositeLayers|RasterTask|Commit|PaintImage|Decode)/.test(name)) return 'pintura';
  return null;
};

const server = await startSite(ROOT, PORT);
const browser = await launch();
const out = [];
for (let rep = 1; rep <= REPS; rep++) {
  const ctx = await newContext(browser, PROFILE);
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await page.goto(`http://localhost:${PORT}${PREFIX}clases/${CLS}/presentacion.html${QUERY}`, { waitUntil: 'load' });
  await page.waitForFunction(() => !!(window.AcademicPresentation && window.AcademicPresentation.current), null, { timeout: 120000 });
  await applyThrottle(cdp, PROFILE);
  await page.waitForTimeout(500);
  for (let i = 0; i < TO - 1; i++) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(WAIT); }
  if (REVISIT) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(1500); await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(1500); }
  await page.evaluate(() => {
    window.__p = { t0: null, paint: null };
    addEventListener('keydown', e => { window.__p.t0 = e.timeStamp; requestAnimationFrame(() => requestAnimationFrame(() => { window.__p.paint = performance.now() - window.__p.t0; })); }, { capture: true, once: true });
  });
  const events = [];
  cdp.on('Tracing.dataCollected', e => events.push(...e.value));
  const done = new Promise(r => cdp.once('Tracing.tracingComplete', r));
  await cdp.send('Tracing.start', { categories: 'devtools.timeline,disabled-by-default-devtools.timeline,v8.execute', transferMode: 'ReportEvents' });
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(1000);
  await cdp.send('Tracing.end');
  await done;
  const p = await page.evaluate(() => window.__p);
  const states = await page.evaluate(() => window.AcademicSimulationHost ? window.AcademicSimulationHost.states() : {});
  // Hilo principal del renderer: el que ejecuta EventDispatch de la tecla.
  const key = events.find(e => e.name === 'EventDispatch' && e.args?.data?.type === 'keydown');
  const tid = key ? key.tid : null, pid = key ? key.pid : null;
  const main = events.filter(e => e.tid === tid && e.pid === pid && e.ph === 'X' && typeof e.dur === 'number');
  const tasks = main.filter(e => e.name === 'RunTask');
  const total = tasks.reduce((s, e) => s + e.dur, 0) / 1000;
  const longest = Math.max(0, ...tasks.map(e => e.dur / 1000));
  const byCat = { script: 0, estilo: 0, layout: 0, pintura: 0 };
  const fns = {};
  // Suma solo eventos de primer nivel de cada categoría (sin anidar: un FunctionCall dentro de otro no se cuenta dos veces).
  const stack = [];
  for (const e of main.filter(x => x.name !== 'RunTask').sort((a, b) => a.ts - b.ts || b.dur - a.dur)) {
    while (stack.length && stack[stack.length - 1].ts + stack[stack.length - 1].dur <= e.ts) stack.pop();
    const c = CAT(e.name);
    const parentCat = stack.find(s => CAT(s.name));
    if (c && !parentCat) {
      byCat[c] += e.dur / 1000;
      if (c === 'script') {
        const d = e.args?.data || {};
        const k = `${e.name} ${d.functionName || ''} ${(d.url || '').split('/').slice(-2).join('/')}:${d.lineNumber ?? ''}`.trim();
        fns[k] = (fns[k] || 0) + e.dur / 1000;
      }
    }
    stack.push(e);
  }
  const top = Object.entries(fns).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `${v.toFixed(1)} ms ${k}`);
  out.push({ rep, paint: p.paint, total, longest, byCat, top, states });
  await ctx.close();
}
await browser.close();
server.kill();
const f = x => x.toFixed(1);
console.log(`Clase ${CLS} → diapositiva ${TO}${REVISIT ? ' (segunda visita)' : ''} · ${PROFILE.label} · espera ${WAIT} ms · ${REPS} reps${QUERY ? ' · ' + QUERY : ''}`);
for (const r of out) {
  console.log(`  rep ${r.rep}: pintura ${f(r.paint)} ms · hilo principal ${f(r.total)} ms (tarea más larga ${f(r.longest)}) · script ${f(r.byCat.script)} · estilo ${f(r.byCat.estilo)} · layout ${f(r.byCat.layout)} · pintura ${f(r.byCat.pintura)}`);
  r.top.forEach(t => console.log(`      ${t}`));
}
console.log(`  mediana pintura ${f(median(out.map(r => r.paint)))} ms`);
console.log(`  estados: ${JSON.stringify(out[out.length - 1].states)}`);
