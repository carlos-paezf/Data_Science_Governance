#!/usr/bin/env node
/*
 * Auditoría de contraste de texto (Fase 4B · RC-09). Recorre portal, biblioteca, glosario, progreso, repaso y,
 * en cada clase, todas las diapositivas (con sus simulaciones montadas), el modo Estudio y una ampliación.
 * Calcula la razón de contraste WCAG 2.x de cada elemento con texto visible frente a su fondo efectivo
 * (composición de fondos semitransparentes; en degradados toma el color más claro, el peor caso para texto claro).
 * El texto atenuado con `opacity` < 1 (p. ej., pasos aún no revelados) se lista aparte, con una razón aproximada, y no
 * hace fallar la auditoría: es una decisión de diseño que debe revisar una persona.
 * Umbral AA: 4,5:1; 3:1 para texto grande (≥ 24 px, o ≥ 18,66 px en negrita). Excluye controles deshabilitados
 * (exentos en WCAG 1.4.3). Es una aproximación automática: no sustituye la revisión con lector de pantalla
 * ni declara conformidad WCAG.
 *
 *   node scripts/smoke/contrast-audit.mjs                          # servidor local del repositorio
 *   node scripts/smoke/contrast-audit.mjs --base https://carlos-paezf.github.io/Data_Science_Governance/
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const OUT = opt('--out');
let BASE = opt('--base');
let server = null;
if (!BASE) {
  const port = Number(opt('--port', '4217'));
  server = spawn(process.execPath, ['tests/support/server.mjs'], { env: { ...process.env, PORT: String(port) }, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((ok, fail) => { server.stdout.on('data', d => { if (String(d).includes('Sirviendo')) ok(); }); setTimeout(() => fail(new Error('server.mjs no arrancó')), 10000); });
  BASE = `http://localhost:${port}/Data_Science_Governance/`;
}

const AUDIT = () => {
  const parse = c => { const m = c && c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = ({ r, g, b }) => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const over = (top, bottom) => ({ r: top.r * top.a + bottom.r * (1 - top.a), g: top.g * top.a + bottom.g * (1 - top.a), b: top.b * top.a + bottom.b * (1 - top.a), a: 1 });
  const gradientLightest = img => { const cs = [...img.matchAll(/rgba?\([^)]+\)/g)].map(m => parse(m[0])).filter(Boolean); return cs.length ? cs.sort((x, y) => lum(y) - lum(x))[0] : null; };
  function background(el) {
    const layers = [];
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const cs = getComputedStyle(n);
      const g = cs.backgroundImage && cs.backgroundImage !== 'none' ? gradientLightest(cs.backgroundImage) : null;
      if (g) { layers.push({ ...g, a: 1 }); break; }
      const c = parse(cs.backgroundColor);
      if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; }
    }
    let bg = { r: 0, g: 0, b: 0, a: 1 }; // el sitio usa fondo negro
    for (let i = layers.length - 1; i >= 0; i--) bg = over(layers[i], bg);
    return bg;
  }
  const out = [];
  const els = [...document.querySelectorAll('body *')].filter(el => [...el.childNodes].some(n => n.nodeType === 3 && n.data.trim()));
  for (const el of els) {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility !== 'visible' || el.closest('[aria-hidden="true"], [hidden], .sr-live, .deck-warm')) continue;
    if (el.closest('button:disabled, [aria-disabled="true"], input:disabled, select:disabled')) continue;
    let op = 1; for (let n = el; n && n.nodeType === 1; n = n.parentElement) op *= Number(getComputedStyle(n).opacity);
    const fg = parse(cs.color); if (!fg) continue;
    const bg = background(el);
    const fgc = fg.a < 1 ? over(fg, bg) : fg;
    const L1 = lum(fgc), L2 = lum(bg);
    const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const size = parseFloat(cs.fontSize), bold = Number(cs.fontWeight) >= 700;
    const large = size >= 24 || (bold && size >= 18.66);
    const min = large ? 3 : 4.5;
    const dimmed = op < 0.99; // atenuados con opacity (pasos aún no revelados, elementos inactivos): se informan aparte
    const effRatio = dimmed ? 1 + (ratio - 1) * op : ratio; // aproximación: la opacidad acerca el texto al fondo
    if (effRatio < min) out.push({ dimmed, opacity: Math.round(op * 100) / 100, sel: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : ''), text: el.textContent.trim().slice(0, 40), ratio: Math.round(effRatio * 100) / 100, min, fg: cs.color, bg: `rgb(${Math.round(bg.r)}, ${Math.round(bg.g)}, ${Math.round(bg.b)})` });
  }
  return out;
};

const { chromium } = await import('@playwright/test');
const browser = await chromium.launch(process.env.CI ? {} : { channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
const page = await ctx.newPage();
const findings = new Map();
let views = 0;
const add = (where, list) => { views++; for (const f of list) { const k = `${f.sel}|${f.fg}|${f.bg}`; if (!findings.has(k)) findings.set(k, { ...f, where: [] }); const e = findings.get(k); if (e.where.length < 4) e.where.push(where); } };
const audit = async where => add(where, await page.evaluate(AUDIT));
for (const p of ['index.html', 'biblioteca/index.html', 'biblioteca/glosario.html', 'progreso.html', 'repaso.html?clase=01']) {
  await page.goto(BASE + p, { waitUntil: 'load' }); await page.waitForTimeout(400); await audit(p);
}
for (const cls of ['01', '02', '03', '04', '05']) {
  await page.goto(`${BASE}clases/${cls}/presentacion.html?precargar=todas`, { waitUntil: 'load' });
  await page.waitForTimeout(500);
  const total = await page.evaluate(() => document.querySelectorAll('.slide').length);
  for (let i = 0; i < total; i++) { await audit(`clase ${cls} · diapositiva ${i + 1}`); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(60); }
  await page.goto(`${BASE}clases/${cls}/presentacion.html?modo=estudio`, { waitUntil: 'load' }); await page.waitForTimeout(400); await audit(`clase ${cls} · Estudio`);
  await page.goto(`${BASE}clases/${cls}/presentacion.html`, { waitUntil: 'load' }); await page.waitForTimeout(300);
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('n'); await page.waitForTimeout(400); await audit(`clase ${cls} · ampliación`);
}
await browser.close();
if (server) server.kill();
const all = [...findings.values()].sort((a, b) => a.ratio - b.ratio);
const list = all.filter(f => !f.dimmed), dim = all.filter(f => f.dimmed);
console.log(`Contraste · ${BASE} · ${views} vistas · ${list.length} combinaciones bajo el umbral AA · ${dim.length} más en texto atenuado con opacity (informativo)`);
for (const f of list.slice(0, 40)) console.log(`  ${f.ratio}:1 (mín ${f.min}) ${f.sel} «${f.text}» ${f.fg} sobre ${f.bg} — ${f.where.join('; ')}`);
for (const f of dim.slice(0, 40)) console.log(`  [atenuado ${f.opacity}] ~${f.ratio}:1 (mín ${f.min}) ${f.sel} «${f.text}» — ${f.where.join('; ')}`);
if (OUT) { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify({ base: BASE, views, findings: list, dimmed: dim }, null, 2)); }
process.exit(list.length ? 1 : 0);
