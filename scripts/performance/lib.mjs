// Utilidades del benchmark de rendimiento (Fase 4 · OPT-16). Solo localhost, sin telemetría externa.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';

export const PREFIX = '/Data_Science_Governance/';
export const GZIP_LEVEL = 6; // nivel por defecto de zlib/nginx; GitHub Pages comprime con gzip

/* ───────────── estadística ───────────── */
const sorted = a => [...a].filter(Number.isFinite).sort((x, y) => x - y);
export function quantile(a, q) {
  const s = sorted(a);
  if (!s.length) return null;
  const pos = (s.length - 1) * q, lo = Math.floor(pos), hi = Math.ceil(pos);
  return s[lo] + (s[hi] - s[lo]) * (pos - lo);
}
export const median = a => quantile(a, 0.5);
export const p95 = a => quantile(a, 0.95);
export function stats(a) {
  const s = sorted(a);
  if (!s.length) return { n: 0 };
  return { n: s.length, min: s[0], q1: quantile(s, 0.25), median: quantile(s, 0.5), q3: quantile(s, 0.75), p95: quantile(s, 0.95), max: s[s.length - 1] };
}

/* ───────────── servidores ───────────── */
export async function startSite(root, port) {
  const serverFile = existsSync(join(root, 'tests/support/server.mjs')) ? join(root, 'tests/support/server.mjs') : resolve(import.meta.dirname, '../../tests/support/server.mjs');
  const child = spawn(process.execPath, [serverFile], { env: { ...process.env, SITE_ROOT: root, PORT: String(port) }, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((ok, fail) => {
    child.stdout.on('data', d => { if (String(d).includes('Sirviendo')) ok(); });
    child.on('exit', c => fail(new Error('server.mjs terminó con código ' + c)));
    setTimeout(() => fail(new Error('server.mjs no arrancó')), 10000);
  });
  return child;
}

/* Proxy que añade las cabeceras de caché de GitHub Pages (Cache-Control: max-age=600 y ETag) delante de
   server.mjs, que no envía ninguna. Solo se usa para la medición de caché caliente. */
export function startPagesLikeProxy(targetPort, port) {
  const srv = createServer(async (req, res) => {
    try {
      const r = await fetch(`http://127.0.0.1:${targetPort}${req.url}`);
      const body = Buffer.from(await r.arrayBuffer());
      const h = { 'Content-Type': r.headers.get('content-type') || 'application/octet-stream' };
      if (r.status === 200) { h['Cache-Control'] = 'max-age=600'; h.ETag = '"' + createHash('sha1').update(body).digest('hex').slice(0, 16) + '"'; }
      res.writeHead(r.status, h); res.end(body);
    } catch { res.writeHead(502); res.end(); }
  });
  return new Promise(ok => srv.listen(port, () => ok(srv)));
}

/* ───────────── navegador y perfiles ───────────── */
export async function launch() {
  return chromium.launch({ channel: 'chrome', headless: true });
}

export const PROFILES = {
  desktop: { viewport: { width: 1366, height: 768 }, label: 'Escritorio 1366×768' },
  mobile: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, label: 'Móvil 390×844 (DPR 2, táctil)' },
  throttled: {
    viewport: { width: 1366, height: 768 }, cpu: 4,
    network: { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 },
    label: 'Limitado: 1366×768, CPU ×4, 150 ms, 1,6 Mbps ↓ / 750 Kbps ↑'
  }
};

export async function applyThrottle(cdp, profile) {
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: profile.cpu || 1 });
  await cdp.send('Network.emulateNetworkConditions', profile.network || { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
}

export async function newContext(browser, profile) {
  const { viewport, isMobile, hasTouch, deviceScaleFactor } = profile;
  return browser.newContext({ viewport, isMobile, hasTouch, deviceScaleFactor: deviceScaleFactor || 1, serviceWorkers: 'block' });
}

/* ───────────── páginas medidas ───────────── */
const body = 'document.body && document.body.dataset.ready === "true"';
const pres = '!!(window.AcademicPresentation && window.AcademicPresentation.current)';
export const PAGES = [
  { id: 'portal', path: 'index.html', ready: `${body} && document.querySelectorAll("#classes article.class").length >= 5` },
  { id: 'biblioteca', path: 'biblioteca/index.html', ready: `${body} && document.getElementById("results").children.length > 0` },
  { id: 'glosario', path: 'biblioteca/glosario.html', ready: `${body} && document.getElementById("glossary").children.length > 0` },
  { id: 'progreso', path: 'progreso.html', ready: body },
  { id: 'repaso', path: 'repaso.html', ready: body },
  ...['01', '02', '03', '04', '05'].map(n => ({ id: `pres-${n}`, path: `clases/${n}/presentacion.html`, ready: pres, cls: n })),
  ...['01', '04', '05'].map(n => ({ id: `estudio-${n}`, path: `clases/${n}/presentacion.html?modo=estudio`, ready: `${pres} && document.body.classList.contains("study-open")`, cls: n })),
  ...[['01', 'introduccion'], ['04', 'fusion-joins'], ['05', 'cadena-hashes']].map(([n, s]) => ({ id: `ampliacion-${n}`, path: `clases/${n}/presentacion.html?diapositiva=${s}&ampliacion=1`, ready: `${pres} && (function(){var d=document.getElementById("notes");return !!d && !d.hidden;})()`, cls: n }))
];
export const pageUrl = (base, page) => `${base}${PREFIX}${page.path}`;

/* Script de arranque: criterio de disponibilidad funcional, long tasks y, opcionalmente, contadores de temporizadores. */
export function initScript({ ready, timers = false, nav = false, search = false }) {
  return `(() => {
    const native = { setInterval: window.setInterval.bind(window), setTimeout: window.setTimeout.bind(window), clearInterval: window.clearInterval.bind(window), clearTimeout: window.clearTimeout.bind(window), raf: window.requestAnimationFrame.bind(window), caf: window.cancelAnimationFrame.bind(window) };
    window.__perf = { ready: null, longtasks: [] };
    try { new PerformanceObserver(l => l.getEntries().forEach(e => window.__perf.longtasks.push({ start: e.startTime, duration: e.duration }))).observe({ type: 'longtask', buffered: true }); } catch (e) {}
    const check = () => { try { if (window.__perf.ready === null && (${ready || 'true'})) { window.__perf.ready = performance.now(); native.clearInterval(poll); } } catch (e) {} };
    const poll = ${ready ? 'native.setInterval(check, 10)' : 'null'};
    ${timers ? `
    const S = window.__timers = { interval: 0, timeout: 0, raf: 0, active: new Map(), pending: new Set(), bySource: {} };
    const src = () => { const l = (new Error().stack || '').split('\\n').slice(3, 5).map(x => x.trim().replace(/^at /, '').replace(/https?:\\/\\/[^/]+\\/Data_Science_Governance\\//, '')); return l.join(' <- '); };
    const hit = (kind, key) => { S[kind]++; const k = kind + ' ' + key; S.bySource[k] = (S.bySource[k] || 0) + 1; };
    window.setInterval = function (fn, ms, ...a) { if (typeof fn !== 'function') return native.setInterval(fn, ms, ...a); const key = src(); const id = native.setInterval(function () { hit('interval', key); return fn.apply(this, arguments); }, ms, ...a); S.active.set(id, { ms, key }); return id; };
    window.clearInterval = function (id) { S.active.delete(id); return native.clearInterval(id); };
    window.setTimeout = function (fn, ms, ...a) { if (typeof fn !== 'function') return native.setTimeout(fn, ms, ...a); const key = src(); const id = native.setTimeout(function () { S.pending.delete(id); hit('timeout', key); return fn.apply(this, arguments); }, ms, ...a); S.pending.add(id); return id; };
    window.clearTimeout = function (id) { S.pending.delete(id); return native.clearTimeout(id); };
    window.requestAnimationFrame = function (fn) { const key = src(); return native.raf(function (t) { hit('raf', key); return fn(t); }); };
    window.__timersReset = () => { S.interval = S.timeout = S.raf = 0; S.bySource = {}; };
    window.__timersReport = () => ({ interval: S.interval, timeout: S.timeout, raf: S.raf, activeIntervals: [...S.active.values()], pendingTimeouts: S.pending.size, bySource: S.bySource });` : ''}
    ${nav ? `
    const N = window.__nav = { t0: null, last: -1, rows: [] };
    addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') N.t0 = e.timeStamp; }, true);
    document.addEventListener('DOMContentLoaded', () => {
      const slides = [...document.querySelectorAll('.slide')];
      const idx = () => slides.findIndex(s => s.classList.contains('active'));
      N.last = idx();
      new MutationObserver(() => {
        const i = idx(); if (i === N.last || i < 0) return;
        const row = { from: N.last, to: i, title: slides[i].dataset.title || '', active: N.t0 === null ? null : performance.now() - N.t0, paint: null };
        const t0 = N.t0; N.last = i; N.t0 = null; N.rows.push(row);
        native.raf(() => native.raf(() => { if (t0 !== null) row.paint = performance.now() - t0; }));
      }).observe(document.body, { attributes: true, subtree: true, attributeFilter: ['class'] });
    });` : ''}
    ${search ? `
    const R = window.__search = { t0: null, rows: [] };
    document.addEventListener('DOMContentLoaded', () => {
      const q = document.getElementById('q'), res = document.getElementById('results');
      if (!q || !res) return;
      q.addEventListener('input', e => { R.t0 = e.timeStamp; }, true);
      new MutationObserver(() => {
        if (R.t0 === null) return;
        const t0 = R.t0; R.t0 = null;
        const row = { active: performance.now() - t0, paint: null, results: res.querySelectorAll('article').length };
        R.rows.push(row);
        native.raf(() => native.raf(() => { row.paint = performance.now() - t0; }));
      }).observe(res, { childList: true, subtree: true });
    });` : ''}
  })();`;
}

/* ───────────── métricas de carga ───────────── */
const CDP_KEEP = ['ScriptDuration', 'LayoutDuration', 'RecalcStyleDuration', 'TaskDuration', 'JSHeapUsedSize', 'Nodes', 'LayoutCount', 'RecalcStyleCount', 'JSEventListeners', 'Documents'];
const CDP_ACCUM = new Set(['ScriptDuration', 'LayoutDuration', 'RecalcStyleDuration', 'TaskDuration', 'LayoutCount', 'RecalcStyleCount']);
export async function cdpMetrics(cdp) {
  const { metrics } = await cdp.send('Performance.getMetrics');
  return Object.fromEntries(metrics.filter(m => CDP_KEEP.includes(m.name)).map(m => [m.name, m.value]));
}

const gzCache = new Map();
export function gzipSize(root, url) {
  const path = decodeURIComponent(new URL(url).pathname.slice(PREFIX.length - 1)).replace(/^\//, '') || 'index.html';
  const key = root + '|' + path;
  if (gzCache.has(key)) return gzCache.get(key);
  let file = join(root, path);
  if (!existsSync(file) || path.endsWith('/')) file = join(root, path, 'index.html');
  const size = existsSync(file) ? gzipSync(readFileSync(file), { level: GZIP_LEVEL }).length : null;
  gzCache.set(key, size);
  return size;
}

const ACADEMIC = /\/(clases\/[^/]+\/[^?]*\.js|curso[^/]*\.js)$/;

/* Carga una URL y devuelve las métricas. `before` es la instantánea CDP previa (para restar contadores acumulados). */
export async function collectLoad({ page, cdp, root, url, readyTimeout = 120000, settleMs = 1000, before = {} }) {
  const net = { requests: 0, failed: [], encoded: 0 };
  const onReq = () => { net.requests++; };
  const onResp = r => { if (r.response.status >= 400) net.failed.push(`${r.response.status} ${r.response.url}`); };
  const onFin = e => { net.encoded += e.encodedDataLength || 0; };
  cdp.on('Network.requestWillBeSent', onReq); cdp.on('Network.responseReceived', onResp); cdp.on('Network.loadingFinished', onFin);
  let error = null;
  try {
    await page.goto(url, { waitUntil: 'load', timeout: readyTimeout });
    await page.waitForFunction(() => window.__perf.ready !== null, null, { timeout: readyTimeout, polling: 50 });
    await page.waitForTimeout(settleMs);
  } catch (e) { error = String(e.message).split('\n')[0]; }
  cdp.off('Network.requestWillBeSent', onReq); cdp.off('Network.responseReceived', onResp); cdp.off('Network.loadingFinished', onFin);
  const m1 = await cdpMetrics(cdp);
  const inPage = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const fcp = performance.getEntriesByName('first-contentful-paint')[0];
    const res = [nav, ...performance.getEntriesByType('resource')].map(e => ({ url: e.name, transfer: e.transferSize, decoded: e.decodedBodySize }));
    const lt = window.__perf.longtasks;
    return {
      dcl: nav.domContentLoadedEventEnd, load: nav.loadEventEnd, fcp: fcp ? fcp.startTime : null, ready: window.__perf.ready,
      longtasks: { count: lt.length, total: lt.reduce((s, t) => s + t.duration, 0), max: lt.reduce((s, t) => Math.max(s, t.duration), 0) },
      domNodes: document.getElementsByTagName('*').length, res
    };
  }).catch(() => null);
  await cdp.send('HeapProfiler.collectGarbage').catch(() => {});
  const m2 = await cdpMetrics(cdp);
  if (!inPage) return { error: error || 'sin datos' };
  const cdpDelta = {};
  for (const k of Object.keys(m1)) cdpDelta[k] = CDP_ACCUM.has(k) ? m1[k] - (before[k] || 0) : m1[k];
  cdpDelta.JSHeapUsedSizeAfterGC = m2.JSHeapUsedSize;
  const res = inPage.res;
  const sum = (arr, f) => arr.reduce((s, r) => s + (f(r) || 0), 0);
  const acad = res.filter(r => ACADEMIC.test(new URL(r.url).pathname));
  const gz = res.map(r => gzipSize(root, r.url));
  return {
    error, requests: res.length, cdpRequests: net.requests, failed: net.failed,
    transferBytes: sum(res, r => r.transfer), cdpEncodedBytes: net.encoded, decodedBytes: sum(res, r => r.decoded),
    gzipBytes: gz.every(x => x !== null) ? gz.reduce((s, x) => s + x, 0) : gz.reduce((s, x) => s + (x || 0), 0),
    academicRequests: acad.length, academicDecodedBytes: sum(acad, r => r.decoded), academicGzipBytes: sum(acad, r => gzipSize(root, r.url)),
    dcl: inPage.dcl, load: inPage.load, fcp: inPage.fcp, ready: inPage.ready, longtasks: inPage.longtasks, domNodes: inPage.domNodes, cdp: cdpDelta,
    resources: res.map(r => ({ url: r.url.replace(/^https?:\/\/[^/]+\/Data_Science_Governance\//, ''), transfer: r.transfer, decoded: r.decoded }))
  };
}
