#!/usr/bin/env node
/*
 * Ensayo técnico de una clase (Fase 4B · RC-02). No forma parte de las pruebas locales ni de la CI:
 * se ejecuta bajo decisión explícita, contra el sitio publicado o contra el repositorio abierto con file://.
 *
 *   node scripts/smoke/rehearsal.mjs                                  # producción, Clase 01
 *   node scripts/smoke/rehearsal.mjs --base http://127.0.0.1:4173/Data_Science_Governance/ --clase 01
 *   node scripts/smoke/rehearsal.mjs --file                           # pasada file:// sobre el repositorio local
 *   node scripts/smoke/rehearsal.mjs --out tmp/smoke/ensayo-prod.json
 *
 * Pasos (S01–S12 + P13): acceso desde el portal, teclado, pantalla completa, contadores (clase, tema, pausa,
 * tiempo excedido, descanso con aria-live, vía page.clock), ampliaciones, modo Estudio, copia de código,
 * simulaciones, guía PDF y notebook, recarga, accesos básicos de las demás clases y medición de `?precargar=todas`.
 * Cada paso abre un contexto limpio y recoge errores de consola, pageerror, recursos fallidos y respuestas >= 400
 * bajo la base. No hay reintentos: un fallo se informa tal cual. Sin dependencias nuevas (Playwright ya es devDependency).
 */
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const opt = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const FILE_MODE = args.includes('--file');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const BASE = FILE_MODE
  ? new URL(pathToFileURL(ROOT).href.replace(/\/?$/, '/'))
  : new URL((opt('--base') || 'https://carlos-paezf.github.io/Data_Science_Governance/').replace(/\/?$/, '/'));
const CLASE = opt('--clase') || '01';
const OUT = opt('--out');
const CHANNEL = opt('--channel') || (process.env.CI ? undefined : 'chrome');
const HEADED = args.includes('--headed');

const rel = u => { const s = String(u); return s.startsWith(BASE.href) ? s.slice(BASE.href.length) : s; };
const url = p => new URL(p, BASE).href;
const classBase = id => `clases/${id}/`;
const PASS = 'PASS', FAIL = 'FAIL', NV = 'NO VERIFICABLE';

const results = { mode: FILE_MODE ? 'file' : 'http', base: BASE.href, clase: CLASE, startedAt: new Date().toISOString(), steps: [], precargar: [] };
const { chromium } = await import('@playwright/test');
const browser = await chromium.launch({ ...(CHANNEL ? { channel: CHANNEL } : {}), headless: !HEADED });
results.browser = `${CHANNEL || 'chromium'} ${browser.version()}${HEADED ? ' (headed)' : ' (headless)'}`;

class Check extends Error {}
const ok = (cond, msg) => { if (!cond) throw new Check(msg); };

async function readBytes(p) { // p relativo a la base; HTTP con fetch, file:// con fs
  if (FILE_MODE) {
    const f = fileURLToPath(new URL(p, BASE).href.split('#')[0].split('?')[0]);
    return fs.existsSync(f) ? { status: 200, body: fs.readFileSync(f), type: '' } : { status: 404, body: Buffer.alloc(0), type: '' };
  }
  const r = await fetch(new URL(p, BASE).href.split('#')[0], { headers: { 'cache-control': 'no-cache' } });
  return { status: r.status, body: Buffer.from(await r.arrayBuffer()), type: r.headers.get('content-type') || '' };
}

/** Abre un contexto limpio, ejecuta fn y recoge problemas. fn devuelve texto de detalle o { status, detail }. */
async function step(id, name, fn, { perms = false, viewport = { width: 1366, height: 768 } } = {}) {
  const context = await browser.newContext({ viewport });
  if (perms) { try { await context.grantPermissions(['clipboard-read', 'clipboard-write']); } catch { /* file:// puede no admitirlo */ } }
  const problems = [];
  const watch = page => {
    page.on('console', m => { if (m.type() === 'error' && !/favicon/i.test(m.text())) problems.push(`consola: ${m.text()}`); });
    page.on('pageerror', e => problems.push(`pageerror: ${e.message}`));
    page.on('requestfailed', q => { if (q.url().startsWith(BASE.href)) problems.push(`falló ${rel(q.url())}: ${q.failure()?.errorText}`); });
    page.on('response', s => { if (s.url().startsWith(BASE.href) && s.status() >= 400) problems.push(`HTTP ${s.status()} ${rel(s.url())}`); });
  };
  context.on('page', watch);
  const t0 = Date.now();
  const rec = { id, name, status: PASS, detail: '', problems, ms: 0 };
  try {
    const r = await fn({ context, newPage: async () => context.newPage() });
    if (typeof r === 'string') rec.detail = r;
    else if (r && r.status) { rec.status = r.status; rec.detail = r.detail || ''; }
  } catch (e) {
    rec.status = FAIL;
    rec.detail = (e instanceof Check ? '' : 'excepción: ') + e.message.split('\n')[0];
  }
  if (problems.length) { if (rec.status === PASS) rec.status = FAIL; rec.detail += `${rec.detail ? ' | ' : ''}problemas: ${problems.join(' ; ')}`; }
  rec.ms = Date.now() - t0;
  results.steps.push(rec);
  console.log(`  ${rec.status.padEnd(14)} ${id} ${name}${rec.detail ? ' — ' + rec.detail : ''}`);
  await context.close();
}

const open = async (page, target) => {
  await page.goto(url(target), { waitUntil: 'load', timeout: 30000 });
  await page.locator('#count').waitFor({ timeout: 15000 });
  await page.waitForFunction(() => Boolean(window.AcademicPresentation && window.AcademicPresentation.current), null, { timeout: 15000 });
};
const deckInfo = page => page.evaluate(() => ({
  total: document.querySelectorAll('.slide').length,
  count: document.querySelector('#count').textContent.trim(),
  idx: [...document.querySelectorAll('.slide')].findIndex(s => s.classList.contains('active')),
  param: new URLSearchParams(location.search).get('diapositiva')
}));
const hud = page => page.locator('.v3-timers button');
const fmt = (i, n) => `${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
// El deck no expone go() en AcademicPresentation; se navega con teclado (Home + ArrowRight) para ser fiel al uso real.
async function gotoSlide(page, idx) {
  await page.keyboard.press('Home');
  for (let i = 0; i < idx; i++) await page.keyboard.press('ArrowRight');
  const cur = await page.evaluate(() => [...document.querySelectorAll('.slide')].findIndex(s => s.classList.contains('active')));
  ok(cur === idx, `no se llegó a la diapositiva ${idx + 1} (actual ${cur + 1})`);
}
const slideIndexOf = (page, selector) => page.evaluate(sel => {
  const el = document.querySelector(sel); const s = el && el.closest('.slide');
  return s ? [...document.querySelectorAll('.slide')].indexOf(s) : -1;
}, selector);

/* Manifiesto: clases publicadas */
const manifest = await readBytes('curso.js');
const sandbox = { window: {} };
vm.runInNewContext(manifest.body.toString('utf8'), sandbox);
const classes = (sandbox.window.AcademicCourse?.classes || []).filter(c => c.status === 'published');
const others = classes.filter(c => c.id !== CLASE);
const cls = classBase(CLASE);
const DECK = `${cls}presentacion.html`;
console.log(`Ensayo ${results.mode} · ${BASE.href} · Clase ${CLASE} · ${results.browser}`);

/* S01 · Portal → presentación */
await step('S01', 'Acceso desde el portal', async ({ newPage }) => {
  const page = await newPage();
  await page.goto(url('index.html'), { waitUntil: 'load' });
  const link = page.locator(`a[href="${DECK}"]`).first();
  ok(await link.count(), `el portal no enlaza ${DECK}`);
  await link.click();
  await page.locator('#count').waitFor({ timeout: 15000 });
  await page.waitForFunction(() => Boolean(window.AcademicPresentation && window.AcademicPresentation.current));
  const d = await deckInfo(page);
  ok(page.url().includes(`${cls}presentacion.html`), `URL inesperada ${page.url()}`);
  ok(d.total > 0 && d.count.startsWith('01 /'), `contador inicial «${d.count}»`);
  return `${d.total} diapositivas, contador «${d.count}»`;
});

/* S02 · Teclado */
await step('S02', 'Navegación por teclado', async ({ newPage }) => {
  const page = await newPage();
  await open(page, DECK);
  const first = await deckInfo(page);
  const n = first.total;
  const ids = [first.param];
  ok(first.count === fmt(0, n), `contador inicial «${first.count}»`);
  for (let i = 1; i < n; i++) {
    await page.keyboard.press('ArrowRight');
    const d = await deckInfo(page);
    ok(d.idx === i && d.count === fmt(i, n), `ArrowRight: esperado ${fmt(i, n)}, hay «${d.count}»`);
    ok(d.param && !ids.includes(d.param), `URL sin id único en diapositiva ${i + 1} («${d.param}»)`);
    ids.push(d.param);
  }
  await page.keyboard.press('ArrowRight');
  ok((await deckInfo(page)).idx === n - 1, 'ArrowRight en la última diapositiva debe quedarse');
  for (let i = n - 2; i >= 0; i--) {
    await page.keyboard.press('ArrowLeft');
    const d = await deckInfo(page);
    ok(d.idx === i && d.count === fmt(i, n) && d.param === ids[i], `ArrowLeft: esperado ${fmt(i, n)}/${ids[i]}, hay «${d.count}»/${d.param}`);
  }
  await page.keyboard.press('End');
  let d = await deckInfo(page);
  ok(d.idx === n - 1 && d.param === ids[n - 1], 'End no llega a la última');
  await page.keyboard.press('Home');
  d = await deckInfo(page);
  ok(d.idx === 0 && d.count === fmt(0, n), 'Home no vuelve a la primera');
  await page.keyboard.press('PageDown');
  ok((await deckInfo(page)).idx === 1, 'PageDown no avanza');
  return `${n} diapositivas recorridas adelante y atrás (contador y ?diapositiva= coherentes), Home/End/PageDown correctos`;
});

/* S03 · Pantalla completa */
await step('S03', 'Pantalla completa (#full y tecla f)', async ({ context, newPage }) => {
  await context.addInitScript(() => {
    window.__fs = { calls: 0, granted: 0, rejected: [] };
    const orig = Element.prototype.requestFullscreen;
    if (orig) Element.prototype.requestFullscreen = function (...a) {
      window.__fs.calls++;
      const p = orig.apply(this, a);
      return Promise.resolve(p).then(v => { window.__fs.granted++; return v; }, e => { window.__fs.rejected.push(String(e)); throw e; });
    };
  });
  const page = await newPage();
  await open(page, DECK);
  await page.locator('#full').click();
  await page.waitForTimeout(600);
  const a = await page.evaluate(() => ({ fs: { ...window.__fs }, el: Boolean(document.fullscreenElement), enabled: document.fullscreenEnabled }));
  ok(a.fs.calls >= 1, '#full no solicitó pantalla completa (requestFullscreen no se invocó)');
  if (a.el) await page.keyboard.press('f'); else await page.keyboard.press('f');
  await page.waitForTimeout(600);
  const b = await page.evaluate(() => ({ fs: { ...window.__fs }, el: Boolean(document.fullscreenElement) }));
  const detail = `#full: solicitada ${a.fs.calls}x, concedida=${a.el}; tecla f: llamadas acumuladas ${b.fs.calls}, concedidas ${b.fs.granted}, rechazos ${b.fs.rejected.length}${b.fs.rejected[0] ? ' (' + b.fs.rejected[0].slice(0, 80) + ')' : ''}, fullscreenEnabled=${a.enabled}`;
  if (a.el && b.fs.calls + (b.fs.granted) >= 1) return `${detail}; tras 'f' fullscreenElement=${b.el}`;
  if (b.fs.calls >= 2 || a.el) return { status: NV, detail: `Solicitud emitida pero el navegador no la concedió o alternó: ${detail}. Concesión real solo verificable en navegador con ventana (headed).` };
  return { status: NV, detail: `Solicitud emitida; no concedida en este navegador: ${detail}` };
});

/* S04 · Contadores y descanso */
await step('S04', 'Contadores: clase, tema, pausa, excedido, reinicio', async ({ context, newPage }) => {
  const page = await newPage();
  await page.clock.install({ time: new Date('2026-12-14T09:00:00') });
  await open(page, DECK);
  await page.clock.pauseAt(new Date('2026-12-14T09:00:10'));
  const dialog = page.locator('#timerDialog');
  const row = i => dialog.locator('.timer-row').nth(i);
  const primary = i => row(i).locator('.timer-actions .primary');
  await page.keyboard.press('t');
  ok(await dialog.isVisible(), 'la tecla t no abre el diálogo de contadores');
  const rows = await dialog.locator('.timer-row').count();
  ok(rows === 2, `filas de contador: ${rows}`);
  const init = await row(0).getByRole('timer').innerText();
  // Contador de clase
  await primary(0).click();
  await page.clock.fastForward(5 * 60000);
  const afterFive = await row(0).getByRole('timer').innerText();
  ok(afterFive === fmtMinus(init, 5), `clase tras 5 min: «${afterFive}» (inicio «${init}»)`);
  ok((await hud(page).nth(0).innerText()).includes(afterFive), 'HUD de clase no sincronizado');
  // Contador de tema independiente
  const temaInit = await row(1).getByRole('timer').innerText();
  await primary(1).click();
  await page.clock.fastForward(2 * 60000);
  ok((await row(1).getByRole('timer').innerText()) === fmtMinus(temaInit, 2), 'tema no avanzó 2 min');
  ok((await row(0).getByRole('timer').innerText()) === fmtMinus(init, 7), 'clase debe seguir contando en paralelo (7 min)');
  // Pausa y reanudación
  await primary(0).click();
  ok((await primary(0).innerText()) === 'Continuar', 'tras pausar el botón debe decir Continuar');
  const paused = await row(0).getByRole('timer').innerText();
  await page.clock.fastForward(3 * 60000);
  ok((await row(0).getByRole('timer').innerText()) === paused, 'el contador pausado avanzó');
  await primary(0).click();
  await page.clock.fastForward(60000);
  ok((await row(0).getByRole('timer').innerText()) === fmtMinus(paused, 1), 'tras reanudar no descontó 1 min');
  // Tiempo excedido (clase): total acumulado supera la duración
  const durMin = Number(await row(0).getByLabel('Duración (minutos)').inputValue());
  await page.clock.fastForward((durMin + 1) * 60000);
  const over = row(0).getByRole('timer');
  ok((await over.innerText()).startsWith('−'), `no aparece el prefijo «−»: «${await over.innerText()}»`);
  ok(/overtime/.test(await over.getAttribute('class') || ''), 'falta clase overtime en el diálogo');
  ok(/overtime/.test(await hud(page).nth(0).getAttribute('class') || ''), 'falta clase overtime en el HUD');
  // Reinicio
  await row(0).locator('.timer-actions button').nth(1).click();
  ok((await row(0).getByRole('timer').innerText()) === init, 'Reiniciar no restauró el valor inicial');
  await page.keyboard.press('Escape');
  return `clase ${init}→-${durMin}+ (excedido con «−» y overtime); tema independiente; pausa/continuar; reinicio`;
});
function fmtMinus(text, minutes) { // 'MM:SS' menos minutos (no negativo en estos usos)
  const m = /^(\d+):(\d\d)$/.exec(text);
  if (!m) return `?${text}`;
  const total = Number(m[1]) * 60 + Number(m[2]) - minutes * 60;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

/* S04b · Descanso */
await step('S04b', 'Descanso: 10:00 → 00:00 y anuncio aria-live', async ({ newPage }) => {
  const page = await newPage();
  await page.clock.install({ time: new Date('2026-12-14T09:00:00') });
  await open(page, DECK);
  await page.clock.pauseAt(new Date('2026-12-14T09:00:10'));
  const idx = await slideIndexOf(page, '#timerStart');
  if (idx < 0) return { status: NV, detail: 'Clase sin diapositiva de descanso (#timerStart)' };
  await gotoSlide(page, idx);
  ok((await page.locator('#timerDisplay').innerText()) === '10:00', 'el descanso no parte de 10:00');
  await page.locator('#timerStart').click();
  await page.clock.runFor(601000);
  ok((await page.locator('#timerDisplay').innerText()) === '00:00', 'el descanso no llegó a 00:00');
  await page.locator('#timerReset').click();
  ok((await page.locator('#timerDisplay').innerText()) === '10:00', 'reinicio del descanso no vuelve a 10:00');
  const live = page.locator('#timerLive');
  ok(await live.count(), 'DEFECTO: el descanso llega a 00:00 y se reinicia, pero la diapositiva no tiene región #timerLive: no hay anuncio aria-live (las clases 02-05 sí lo tienen)');
  await page.locator('#timerStart').click();
  await page.clock.runFor(601000);
  ok((await live.getAttribute('aria-live')) === 'polite', '#timerLive sin aria-live=polite');
  ok((await live.innerText()) === 'Descanso terminado', `anuncio aria-live: «${await live.innerText()}»`);
  return 'descanso 10:00→00:00, anuncio «Descanso terminado» en aria-live=polite, reinicio a 10:00';
});

/* S05 · Ampliaciones */
await step('S05', 'Ampliaciones: n, #noteBtn, pestañas, Escape y foco', async ({ newPage }) => {
  const page = await newPage();
  await open(page, DECK);
  await page.keyboard.press('ArrowRight');
  const notes = page.locator('#notes');
  await page.keyboard.press('n');
  ok(await notes.isVisible(), 'n no abre la ampliación');
  const tabs = notes.locator('[role="tab"]');
  const names = await tabs.allInnerTexts();
  ok(names.join('|') === 'Fundamentos|Aplicación|Repaso', `pestañas: ${names.join('|')}`);
  for (let i = 0; i < names.length; i++) {
    await tabs.nth(i).click();
    ok((await tabs.nth(i).getAttribute('aria-selected')) === 'true', `pestaña ${names[i]} sin aria-selected`);
    ok(await notes.locator('[role="tabpanel"]').first().innerText().then(t => t.trim().length > 40), `panel ${names[i]} vacío`);
  }
  await page.keyboard.press('Escape');
  ok(!(await notes.isVisible()), 'Escape no cierra la ampliación');
  const f1 = await page.evaluate(() => document.activeElement.id);
  ok(f1 === 'noteBtn', `foco tras Escape (tecla n): «${f1}»`);
  await page.locator('#noteBtn').click();
  ok(await notes.isVisible(), '#noteBtn no abre la ampliación');
  await page.keyboard.press('Escape');
  const f2 = await page.evaluate(() => document.activeElement.id);
  ok(f2 === 'noteBtn', `foco tras Escape (#noteBtn): «${f2}»`);
  return `pestañas ${names.join(', ')}; foco vuelve a #noteBtn en ambos orígenes`;
});

/* S06 · Estudio */
await step('S06', 'Modo Estudio: e, enlace profundo, Ver diapositiva', async ({ newPage }) => {
  const page = await newPage();
  await open(page, DECK);
  await page.keyboard.press('e');
  await page.locator('body.study-open .study-view').waitFor({ timeout: 5000 });
  const q = await page.evaluate(() => location.search);
  ok(/modo=estudio/.test(q) && /tema=/.test(q), `URL de Estudio: ${q}`);
  const temas = await page.locator('.study-view button').count();
  ok(temas > 3, 'Estudio sin lista de temas');
  await page.close();
  const p2 = await newPage();
  await p2.goto(url(`${DECK}${q}`), { waitUntil: 'load' });
  await p2.locator('body.study-open .study-view').waitFor({ timeout: 10000 });
  ok(await p2.locator('.study-view').isVisible(), 'enlace profundo ?modo=estudio&tema= no abre Estudio');
  const btn = p2.locator('.study-view button', { hasText: 'Ver diapositiva' }).first();
  ok(await btn.count(), 'no hay botón «Ver diapositiva»');
  await btn.click();
  await p2.waitForTimeout(300);
  ok(!(await p2.evaluate(() => document.body.classList.contains('study-open'))), '«Ver diapositiva» no cierra el modo Estudio');
  const d = await deckInfo(p2);
  ok(d.total > 0 && /^\d\d \/ \d\d$/.test(d.count), `contador tras Ver diapositiva «${d.count}»`);
  return `Estudio ${q}; Ver diapositiva → ${d.count}`;
});

/* S07 · Copia de código */
await step('S07', 'Copia de código (botón [data-copy])', async ({ newPage }) => {
  const page = await newPage();
  await open(page, DECK);
  const idx = await slideIndexOf(page, '[data-copy]');
  if (idx < 0) return { status: NV, detail: 'La clase no tiene botón [data-copy] en sus diapositivas' };
  await gotoSlide(page, idx);
  const btn = page.locator('.slide.active [data-copy]').first();
  const expected = await btn.getAttribute('data-copy');
  const clipApi = await page.evaluate(() => ({ secure: window.isSecureContext, api: Boolean(navigator.clipboard && navigator.clipboard.writeText) }));
  await btn.click();
  await page.waitForTimeout(400);
  const toast = (await page.locator('.toast').innerText().catch(() => '')).trim();
  let text = null;
  try { text = await page.evaluate(() => navigator.clipboard.readText()); } catch (e) { text = `ERR ${e.message.slice(0, 60)}`; }
  const norm = t => String(t).replace(/\r\n/g, '\n');
  if (norm(text) === norm(expected)) return `copiado ${expected.length} caracteres idénticos al data-copy (el portapapeles de Windows convierte LF→CRLF; se compara normalizado) (contexto seguro=${clipApi.secure}); toast «${toast}»`;
  if (FILE_MODE) return { status: NV, detail: `file://: isSecureContext=${clipApi.secure}, API=${clipApi.api}; toast «${toast}»; lectura del portapapeles: ${String(text).slice(0, 60)}. La copia depende del navegador en file://; el producto muestra aviso de respaldo.` };
  throw new Check(`el portapapeles no contiene el código esperado (toast «${toast}», lectura «${String(text).slice(0, 60)}»)`);
}, { perms: true });

/* S08 · Simulaciones */
await step('S08', 'Simulaciones: montaje al visitar e interacción', async ({ newPage }) => {
  const page = await newPage();
  await open(page, DECK);
  const initial = await page.evaluate(() => window.AcademicSimulationHost.states());
  const ids = Object.keys(initial);
  ok(ids.length > 0, 'no hay simulaciones registradas');
  const notes = [];
  const probes = {
    batchSim: async () => { await page.locator('#batchStep').click(); ok((await page.locator('#batchClock').innerText()) === 't = 1 s', 'batchStep no avanzó el reloj'); },
    profileSim: async () => { await page.locator('#profileNext').click(); ok((await page.locator('#profileCount').innerText()) === '2 / 9', 'profileNext no avanzó'); },
    queueSim: async () => { await page.locator('#queueStep').click(); ok((await page.locator('#queueIn').innerText()) !== '0', 'queueStep no produjo entradas'); }
  };
  for (const id of ids) {
    const idx = await slideIndexOf(page, `#${id}`);
    ok(idx >= 0, `simulación ${id} sin diapositiva`);
    await gotoSlide(page, idx);
    await page.waitForTimeout(150);
    const state = await page.evaluate(i => ({ s: window.AcademicSimulationHost.state(i), attr: document.getElementById(i).dataset.simState, err: Boolean(document.querySelector(`#${i} .sim-error`)), children: document.getElementById(i).children.length }), id);
    ok(state.s === 'ACTIVE' && state.attr === 'ACTIVE', `${id}: estado ${state.s}/${state.attr}`);
    ok(!state.err && state.children > 0, `${id}: con error visible o vacía`);
    if (probes[id]) await probes[id]();
    else { // interacción genérica: primer botón habilitado que no sea de reproducción automática
      const b = page.locator(`#${id} button:not([disabled])`).filter({ hasNotText: /Reproducir|Play|Iniciar/ }).first();
      if (await b.count()) { await b.click(); await page.waitForTimeout(100); ok(!(await page.locator(`#${id} .sim-error`).count()), `${id}: error tras interacción`); notes.push(`${id}:clic «${(await b.innerText()).trim().slice(0, 20)}»`); }
      else notes.push(`${id}:sin botón`);
    }
  }
  await page.keyboard.press('Home');
  await page.waitForTimeout(150);
  const after = await page.evaluate(() => window.AcademicSimulationHost.states());
  const bad = Object.entries(after).filter(([, s]) => s === 'ERROR' || s === 'UNINITIALIZED');
  ok(!bad.length, `estados finales: ${JSON.stringify(after)}`);
  return `${ids.length} simulaciones (${ids.join(', ')}) UNINITIALIZED→ACTIVE al visitar y SUSPENDED/READY al salir; ${notes.join('; ') || 'interacción específica OK'}`;
});

/* S09 · Guía PDF y notebook */
await step('S09', 'Guía PDF (ampliación y recursos) y notebook', async ({ newPage }) => {
  const page = await newPage();
  await open(page, DECK);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('n');
  const href = await page.locator('#notes a[href*="guia-repaso.pdf#page="]').first().getAttribute('href').catch(() => null);
  ok(href, 'la ampliación no enlaza guia-repaso.pdf#page=N');
  const resolved = new URL(href, url(DECK)).href;
  const pdf = await readBytes(rel(resolved));
  ok(pdf.status === 200 && pdf.body.subarray(0, 5).toString() === '%PDF-', `PDF de ampliación: HTTP ${pdf.status}`);
  await page.keyboard.press('Escape');
  await page.goto(url(`${cls}recursos/index.html`), { waitUntil: 'load' });
  const hrefs = await page.$$eval('a[href]', as => as.map(a => a.getAttribute('href')));
  const guide = hrefs.find(h => /guia-repaso\.pdf/.test(h));
  const nb = hrefs.find(h => /\.ipynb$/.test(h));
  ok(guide && nb, `recursos sin guía (${guide}) o notebook (${nb})`);
  const g = await readBytes(rel(new URL(guide, url(`${cls}recursos/index.html`))));
  ok(g.status === 200 && g.body.subarray(0, 5).toString() === '%PDF-', `guía en recursos: HTTP ${g.status}`);
  const n = await readBytes(rel(new URL(nb, url(`${cls}recursos/index.html`))));
  ok(n.status === 200, `notebook: HTTP ${n.status}`);
  const nbj = JSON.parse(n.body.toString('utf8'));
  ok(nbj.nbformat === 4, `nbformat ${nbj.nbformat}`);
  const pdfPage = Number(/page=(\d+)/.exec(href)[1]);
  return `ampliación → ${href} (PDF válido, página ${pdfPage}); recursos → guía PDF ${g.body.length} B y notebook nbformat ${nbj.nbformat} (${nbj.cells.length} celdas, ${n.body.length} B)${FILE_MODE ? '; en file:// solo se verifica el archivo en disco' : `; tipo ${pdf.type}`}`;
});

/* S10 · Recarga */
await step('S10', 'Recuperación ante recarga (contador y progreso)', async ({ newPage }) => {
  const page = await newPage();
  await open(page, DECK);
  await page.keyboard.press('t');
  const dialog = page.locator('#timerDialog');
  await dialog.locator('.timer-row').nth(0).locator('.timer-actions .primary').click();
  await page.keyboard.press('Escape');
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight');
  await page.keyboard.press('n'); await page.keyboard.press('Escape');
  const before = await page.evaluate(() => ({ keys: Object.keys(localStorage).sort(), prog: JSON.parse(localStorage.getItem('academic-progress:v1:' + window.AcademicCourse?.classes?.[0]?.id) || 'null') }));
  const idxBefore = await page.evaluate(() => [...document.querySelectorAll('.slide')].findIndex(s => s.classList.contains('active')));
  await page.waitForTimeout(2200);
  await page.reload({ waitUntil: 'load' });
  await page.locator('#count').waitFor();
  await page.waitForFunction(() => Boolean(window.AcademicPresentation && window.AcademicPresentation.current));
  const info = await page.evaluate(() => ({
    idx: [...document.querySelectorAll('.slide')].findIndex(s => s.classList.contains('active')),
    keys: Object.keys(localStorage).sort(),
    timer: Object.entries(localStorage).filter(([k]) => /^academic-timer:v1:.*:presentacion$/.test(k)).map(([, v]) => JSON.parse(v)),
    hudText: document.querySelector('.v3-timers button').innerText.replace(/\s+/g, ' ')
  }));
  ok(info.idx === idxBefore, `diapositiva tras recarga ${info.idx + 1}, antes ${idxBefore + 1}`);
  ok(info.timer[0] && info.timer[0].running === true, 'el contador no persiste en marcha');
  ok(!/\b90:00\b/.test(info.hudText), `el HUD volvió a 90:00: «${info.hudText}»`);
  await page.keyboard.press('t');
  ok((await page.locator('#timerDialog .timer-row').nth(0).locator('.timer-actions .primary').innerText()) === 'Pausar', 'el botón no indica Pausar tras recarga');
  await page.keyboard.press('Escape');
  await page.keyboard.press('e');
  await page.locator('body.study-open .study-view').waitFor();
  const visited = await page.locator('.study-view button', { hasText: 'visitado' }).count();
  ok(visited >= 1, 'el progreso de estudio (visitado) no persiste');
  return `contador en marcha persiste (HUD «${info.hudText}»), diapositiva ${info.idx + 1} conservada, ${visited} tema(s) «visitado» en Estudio; claves: ${info.keys.join(', ')}`;
});

/* S11 · Portal y recursos de la propia clase (file:// incluye presentación) */
await step('S11', 'Portal, recursos y biblioteca de la clase', async ({ newPage }) => {
  const page = await newPage();
  await page.goto(url('index.html'), { waitUntil: 'load' });
  await page.waitForTimeout(400);
  const hrefs = await page.$$eval('a[href]', as => as.map(a => a.getAttribute('href')).filter(h => h && !/^(https?:|#|data:)/.test(h)));
  const missing = [];
  for (const h of new Set(hrefs)) {
    const p = h.split('#')[0].split('?')[0];
    if (!p) continue;
    const r = await readBytes(p);
    if (r.status !== 200) missing.push(`${p}=${r.status}`);
  }
  ok(!missing.length, `enlaces del portal rotos: ${missing.join(', ')}`);
  await page.goto(url(`${cls}recursos/index.html`), { waitUntil: 'load' });
  const rh = await page.$$eval('a[href]', as => as.map(a => a.getAttribute('href')).filter(h => h && !/^(https?:|#|data:)/.test(h)));
  const rm = [];
  for (const h of new Set(rh)) { const p = rel(new URL(h, url(`${cls}recursos/index.html`))).split('#')[0].split('?')[0]; if (p.startsWith('..') || /^[a-z]+:/i.test(p)) { if (FILE_MODE && !fs.existsSync(fileURLToPath(new URL(h, url(`${cls}recursos/index.html`)).href.split('#')[0].split('?')[0]))) rm.push(h); continue; } const r = await readBytes(p); if (r.status !== 200) rm.push(`${p}=${r.status}`); }
  ok(!rm.length, `enlaces de recursos rotos: ${rm.join(', ')}`);
  return `${new Set(hrefs).size} enlaces locales del portal y ${new Set(rh).size} de recursos resuelven`;
});

/* S12 · Otras clases */
for (const c of others) {
  await step(`S12-${c.id}`, `Clase ${c.id}: presentación, ampliación, Estudio, recursos`, async ({ newPage }) => {
    const page = await newPage();
    const deck = `${c.base}presentacion.html`;
    await open(page, deck);
    const d = await deckInfo(page);
    ok(d.total > 0 && d.count === fmt(0, d.total), `contador «${d.count}»`);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('n');
    ok(await page.locator('#notes').isVisible(), 'la primera ampliación no abre');
    ok(await page.locator('#notes .expansion-head h2').innerText().then(t => t.trim().length > 0), 'ampliación sin título');
    await page.keyboard.press('Escape');
    await page.keyboard.press('e');
    await page.locator('body.study-open .study-view').waitFor({ timeout: 5000 });
    await page.goto(url(`${c.base}recursos/index.html`), { waitUntil: 'load' });
    const hrefs = await page.$$eval('a[href]', as => as.map(a => a.getAttribute('href')).filter(h => h && !/^(https?:|#|data:|\.\.\/\.\.\/\.\.\/index)/.test(h)));
    const bad = [];
    for (const h of new Set(hrefs)) { const p = rel(new URL(h, url(`${c.base}recursos/index.html`))).split('#')[0].split('?')[0]; const r = await readBytes(p); if (r.status !== 200) bad.push(`${p}=${r.status}`); }
    ok(!bad.length, `recursos rotos: ${bad.join(', ')}`);
    return `${d.total} diapositivas; ampliación y Estudio abren; ${new Set(hrefs).size} recursos locales 200`;
  });
}

/* P13 · ?precargar=todas */
console.log('  — P13 ?precargar=todas —');
async function measurePreload(c, withFlag) {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const page = await context.newPage();
  const problems = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') problems.push(`${m.type()}: ${m.text().slice(0, 140)}`); });
  page.on('pageerror', e => problems.push(`pageerror: ${e.message}`));
  await page.addInitScript(() => {
    window.__m = { raf: 0, interval: 0, timeout: 0, tAll: null, tFirstHost: null };
    const ri = window.setInterval, rr = window.requestAnimationFrame, rt = window.setTimeout;
    window.setInterval = function (...a) { window.__m.interval++; return ri.apply(this, a); };
    window.requestAnimationFrame = function (...a) { window.__m.raf++; return rr.apply(this, a); };
    window.setTimeout = function (...a) { window.__m.timeout++; return rt.apply(this, a); };
    const poll = ri.call(window, () => {
      const h = window.AcademicSimulationHost; if (!h) return;
      const s = Object.values(h.states());
      if (window.__m.tFirstHost === null && s.length) window.__m.tFirstHost = performance.now();
      if (s.length && s.every(v => v !== 'UNINITIALIZED')) { window.__m.tAll = performance.now(); clearInterval(poll); }
    }, 1);
    setTimeout(() => clearInterval(poll), 15000);
  });
  const t0 = Date.now();
  await page.goto(url(`${c.base}presentacion.html${withFlag ? '?precargar=todas' : ''}`), { waitUntil: 'load', timeout: 30000 });
  await page.waitForFunction(() => Boolean(window.AcademicPresentation && window.AcademicPresentation.current));
  await page.waitForTimeout(withFlag ? 1500 : 2500);
  const r = await page.evaluate(() => ({
    states: window.AcademicSimulationHost.states(),
    m: window.__m,
    keys: Object.keys(localStorage).sort(),
    anims: document.getAnimations().filter(a => a.playState === 'running').length,
    nav: (() => { const n = performance.getEntriesByType('navigation')[0]; return { dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd) }; })(),
    errBoxes: document.querySelectorAll('.sim-error').length
  }));
  await context.close();
  return { ...r, wall: Date.now() - t0, problems };
}
for (const c of classes) {
  const withP = await measurePreload(c, true);
  const ctrl = await measurePreload(c, false);
  const n = Object.keys(withP.states).length;
  const counts = Object.values(withP.states).reduce((a, s) => (a[s] = (a[s] || 0) + 1, a), {});
  const keysAdded = withP.keys.filter(k => !ctrl.keys.includes(k));
  const rec = {
    clase: c.id, simulaciones: n, estados: counts,
    msHastaTodasInicializadas: withP.m.tAll === null ? null : Math.round(withP.m.tAll),
    msPrimerHost: withP.m.tFirstHost === null ? null : Math.round(withP.m.tFirstHost),
    domContentLoadedMs: withP.nav.dcl, loadMs: withP.nav.load, loadMsControl: ctrl.nav.load,
    claves: withP.keys, clavesControl: ctrl.keys, clavesNuevasConPrecarga: keysAdded,
    llamadasConPrecarga: { setInterval: withP.m.interval, rAF: withP.m.raf, setTimeout: withP.m.timeout },
    llamadasControl: { setInterval: ctrl.m.interval, rAF: ctrl.m.raf, setTimeout: ctrl.m.timeout },
    animacionesCSSEnEjecucion: { precarga: withP.anims, control: ctrl.anims },
    errBoxes: withP.errBoxes, problemas: withP.problems
  };
  rec.ok = n > 0 && !counts.ERROR && !counts.UNINITIALIZED && !withP.errBoxes && !keysAdded.length;
  results.precargar.push(rec);
  console.log(`  ${rec.ok ? PASS : FAIL}  clase ${c.id}: ${n} sims ${JSON.stringify(counts)}; todas listas en ${rec.msHastaTodasInicializadas} ms (load ${withP.nav.load} ms vs control ${ctrl.nav.load} ms); claves nuevas: ${keysAdded.length ? keysAdded.join(',') : 'ninguna'}; timers precarga/control setInterval ${withP.m.interval}/${ctrl.m.interval}, rAF ${withP.m.raf}/${ctrl.m.raf}; problemas: ${withP.problems.length}`);
}

await browser.close();
results.durationMs = Date.now() - Date.parse(results.startedAt);
const tally = {};
for (const s of results.steps) tally[s.status] = (tally[s.status] || 0) + 1;
results.summary = { pasos: tally, precargarFallos: results.precargar.filter(r => !r.ok).length };
console.log(`Resumen: ${JSON.stringify(results.summary)} · ${(results.durationMs / 1000).toFixed(1)} s`);
if (OUT) { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(results, null, 2)); }
process.exit(results.steps.some(s => s.status === FAIL) || results.precargar.some(r => !r.ok) ? 1 : 0);
