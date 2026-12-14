#!/usr/bin/env node
/*
 * Smoke test del sitio publicado (Fase 4B · RC-01). No forma parte de las pruebas locales ni de la CI:
 * depende de la disponibilidad externa del sitio y se ejecuta bajo decisión explícita.
 *
 *   node scripts/smoke/pages-smoke.mjs                      # https://carlos-paezf.github.io/Data_Science_Governance/
 *   node scripts/smoke/pages-smoke.mjs --base http://127.0.0.1:4173/Data_Science_Governance/
 *   node scripts/smoke/pages-smoke.mjs --browser            # añade la pasada con navegador (Chrome del sistema)
 *   node scripts/smoke/pages-smoke.mjs --browser --out tmp/smoke/pages.json
 *
 * Capa HTTP: páginas y datos del manifiesto (200), alias públicos, tipos de contenido de PDF y notebooks,
 * rastreo de enlaces relativos de todas las páginas HTML (200 y nunca hacia rutas excluidas) y rutas excluidas
 * por _config.yml (404). Capa de navegador: cada página sin errores de consola ni recursos fallidos bajo la base,
 * enlaces del DOM renderizado, enlaces profundos, modo Estudio de cada clase y `?precargar=todas` sin
 * simulaciones en ERROR. Sin dependencias nuevas (fetch de Node; Playwright ya es devDependency).
 */
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const opt = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const BASE = new URL((opt('--base') || 'https://carlos-paezf.github.io/Data_Science_Governance/').replace(/\/?$/, '/'));
const BROWSER = args.includes('--browser');
const OUT = opt('--out');
const CHANNEL = opt('--channel') || (process.env.CI ? undefined : 'chrome');

// Rutas que _config.yml excluye del despliegue. La exclusión no es privacidad: siguen en el repositorio público.
const EXCLUDED_PREFIXES = ['tests/', 'scripts/', 'docs/', 'tmp/', 'node_modules/', 'vendor/'];
const EXCLUDED_FILES = ['AGENTS.md', 'CLAUDE.md', 'package.json', 'package-lock.json', 'playwright.config.js', 'requirements-notebooks.txt', 'Gemfile', 'Gemfile.lock'];
const EXPECT_404 = ['docs/', 'docs/bitacora.md', 'docs/fases/04/informe-cierre.md', 'scripts/build-guide-pdf.py',
  'tests/e2e/site.spec.js', 'tests/fixtures/c05/expected.json', 'CLAUDE.md', 'AGENTS.md', 'package.json', 'playwright.config.js',
  'requirements-notebooks.txt'];
const FIXED_200 = ['', 'index.html', 'biblioteca/index.html', 'biblioteca/glosario.html', 'progreso.html', 'repaso.html',
  'curso.js', 'curso-repaso.js', 'clases/01/guion.pdf', 'clases/01/guion.md'];

const results = { base: BASE.href, startedAt: new Date().toISOString(), checks: [], failures: [] };
const record = (kind, target, ok, detail = '') => {
  const c = { kind, target, ok, detail };
  results.checks.push(c);
  if (!ok) results.failures.push(c);
  return ok;
};
const rel = u => { const s = String(u); return s.startsWith(BASE.href) ? s.slice(BASE.href.length) : s; };
const isExcluded = p => EXCLUDED_PREFIXES.some(x => p.startsWith(x)) || EXCLUDED_FILES.includes(p);

const cache = new Map();
async function get(url) {
  const key = String(url).split('#')[0];
  if (!cache.has(key)) {
    cache.set(key, (async () => {
      for (let attempt = 1; attempt <= 2; attempt++) { // un único reintento solo ante error de red, nunca ante un estado HTTP
        try {
          const r = await fetch(key, { redirect: 'follow', headers: { 'cache-control': 'no-cache' } });
          const buf = Buffer.from(await r.arrayBuffer());
          return { status: r.status, type: r.headers.get('content-type') || '', body: buf };
        } catch (e) { if (attempt === 2) return { status: 0, type: '', body: Buffer.alloc(0), error: e.message }; }
      }
    })());
  }
  return cache.get(key);
}

function contentCheck(p, r) {
  if (p.endsWith('.pdf')) return /application\/pdf/.test(r.type) && r.body.subarray(0, 5).toString() === '%PDF-' ? '' : `PDF inválido (${r.type})`;
  if (p.endsWith('.ipynb')) {
    try { const nb = JSON.parse(r.body.toString('utf8')); return nb.nbformat === 4 ? '' : `nbformat ${nb.nbformat}`; } catch { return 'notebook no es JSON'; }
  }
  return '';
}

async function expect200(p, from = '') {
  const url = new URL(p, BASE);
  const r = await get(url);
  const pathOnly = rel(url).split('#')[0].split('?')[0];
  let detail = r.status === 200 ? contentCheck(pathOnly, r) : `HTTP ${r.status}${r.error ? ' ' + r.error : ''}`;
  if (isExcluded(pathOnly)) detail = `enlace académico hacia ruta excluida${detail ? '; ' + detail : ''}`;
  return record('http-200', pathOnly || '/', !detail, from ? `${detail}${detail ? ' · ' : ''}desde ${from}` : detail);
}

function linksOf(html) {
  const out = new Set();
  for (const m of html.matchAll(/\b(?:href|src)\s*=\s*"([^"]+)"/gi)) out.add(m[1]);
  for (const m of html.matchAll(/\b(?:href|src)\s*=\s*'([^']+)'/gi)) out.add(m[1]);
  return [...out].filter(h => h && !/^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i.test(h) && !h.includes('${'));
}

async function httpLayer() {
  const manifest = await get(new URL('curso.js', BASE));
  const sandbox = { window: {} };
  vm.runInNewContext(manifest.body.toString('utf8'), sandbox);
  const classes = (sandbox.window.AcademicCourse?.classes || []).filter(c => c.status === 'published');
  record('manifiesto', 'curso.js', classes.length > 0, `${classes.length} clases publicadas`);
  const pages = ['index.html', 'biblioteca/index.html', 'biblioteca/glosario.html', 'progreso.html', 'repaso.html'];
  const targets = new Set(FIXED_200);
  for (const c of classes) {
    for (const f of c.data) targets.add(c.base + f);
    for (const f of ['presentacion.html', 'recursos/index.html', 'guia-repaso.pdf', 'simulaciones.js']) targets.add(c.base + f);
    pages.push(c.base + 'presentacion.html', c.base + 'recursos/index.html');
  }
  await Promise.all([...targets].map(p => expect200(p)));
  // Rastreo de enlaces relativos de cada página HTML (una profundidad: las páginas no enlazan otras páginas nuevas).
  for (const page of pages) {
    const pageUrl = new URL(page, BASE);
    const r = await get(pageUrl);
    if (r.status !== 200) continue;
    const links = linksOf(r.body.toString('utf8'));
    await Promise.all(links.map(h => expect200(rel(new URL(h, pageUrl)), page)));
  }
  for (const p of EXPECT_404) {
    const r = await get(new URL(p, BASE));
    record('http-404', p, r.status === 404, `HTTP ${r.status}`);
  }
  return { classes, pages };
}

async function browserLayer({ classes, pages }) {
  const { chromium } = await import('@playwright/test');
  const browser = await chromium.launch(CHANNEL ? { channel: CHANNEL } : {});
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const visit = async (target, assert) => {
    const page = await context.newPage();
    const problems = [];
    page.on('console', m => { if (m.type() === 'error') problems.push(`consola: ${m.text()}`); });
    page.on('pageerror', e => problems.push(`pageerror: ${e.message}`));
    page.on('requestfailed', q => { if (q.url().startsWith(BASE.href)) problems.push(`falló ${rel(q.url())}: ${q.failure()?.errorText}`); });
    page.on('response', s => { if (s.url().startsWith(BASE.href) && s.status() >= 400) problems.push(`HTTP ${s.status()} ${rel(s.url())}`); });
    try {
      await page.goto(new URL(target, BASE).href, { waitUntil: 'load', timeout: 30000 });
      await page.waitForTimeout(400);
      const extra = assert ? await assert(page) : '';
      if (extra) problems.push(extra);
    } catch (e) { problems.push(e.message.split('\n')[0]); }
    record('navegador', target, problems.length === 0, problems.join(' | '));
    await page.close();
  };
  const rendered = new Set();
  for (const p of pages) {
    await visit(p, async page => {
      const hrefs = await page.$$eval('a[href]', as => as.map(a => a.href));
      hrefs.forEach(h => { if (h.startsWith(BASE.href)) rendered.add(rel(h).split('#')[0].split('?')[0]); });
      return '';
    });
  }
  await Promise.all([...rendered].filter(Boolean).map(p => expect200(p, 'DOM renderizado')));
  const slideCount = page => page.evaluate(() => document.querySelectorAll('.slide').length);
  await visit('clases/01/presentacion.html?diapositiva=batch-streaming&ampliacion=1', async page => {
    const h = await page.locator('#notes .expansion-head h2').innerText().catch(() => '');
    return h ? '' : 'la ampliación del enlace profundo no se abrió';
  });
  await visit('biblioteca/index.html?concepto=backpressure', async page => (await page.locator('#detail h2').innerText().catch(() => '')) ? '' : 'ficha de concepto vacía');
  await visit('biblioteca/glosario.html?termino=backpressure', async page => /highlight/.test(await page.locator('#termino-backpressure').getAttribute('class').catch(() => '') || '') ? '' : 'término no resaltado');
  await visit('biblioteca/index.html?q=calidad', async page => (await page.locator('#results article').count()) ? '' : 'búsqueda sin resultados');
  await visit('repaso.html?clase=01', async page => (await page.locator('#preguntas .quiz-card').count()) ? '' : 'repaso sin preguntas');
  for (const c of classes) {
    await visit(`${c.base}presentacion.html`, async page => (await slideCount(page)) > 0 ? '' : 'sin diapositivas');
    await visit(`${c.base}presentacion.html?modo=estudio`, async page => (await page.locator('body.study-open .study-view').isVisible().catch(() => false)) ? '' : 'modo Estudio no visible');
    await visit(`${c.base}presentacion.html?precargar=todas`, async page => {
      const st = await page.evaluate(() => window.AcademicSimulationHost ? window.AcademicSimulationHost.states() : null);
      if (!st) return 'AcademicSimulationHost ausente';
      const bad = Object.entries(st).filter(([, s]) => s === 'ERROR' || s === 'UNINITIALIZED');
      return bad.length ? `simulaciones sin preparar: ${bad.map(([id, s]) => `${id}=${s}`).join(', ')}` : '';
    });
  }
  await browser.close();
}

const t0 = Date.now();
const ctx = await httpLayer();
if (BROWSER) await browserLayer(ctx);
results.durationMs = Date.now() - t0;
const byKind = {};
for (const c of results.checks) { byKind[c.kind] ??= { ok: 0, fail: 0 }; byKind[c.kind][c.ok ? 'ok' : 'fail']++; }
results.summary = byKind;
console.log(`Smoke ${BASE.href} · ${(results.durationMs / 1000).toFixed(1)} s`);
for (const [k, v] of Object.entries(byKind)) console.log(`  ${k}: ${v.ok} ok, ${v.fail} fallos`);
for (const f of results.failures) console.log(`  ✘ [${f.kind}] ${f.target} — ${f.detail}`);
if (OUT) { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(results, null, 2)); }
process.exit(results.failures.length ? 1 : 0);
