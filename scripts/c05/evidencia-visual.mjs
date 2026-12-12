// Evidencia visual de la Clase 05 (Fase 3D). Uso: node scripts/c05/evidencia-visual.mjs
// Recorre las 25 diapositivas a 1280×720, 1366×768 y 1920×1080 con detección de desbordes, acciona las
// simulaciones hasta sus estados de mayor contenido y captura; en 390×844 usa emulación móvil real
// (isMobile + táctil) para presentación, modo Estudio y ampliaciones de las cinco clases, el repaso global y la sugerencia de modo Estudio.
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
const PORT = 4197, BASE = `http://localhost:${PORT}/Data_Science_Governance/`, OUT = 'docs/fases/03d/evidencia/';
const server = spawn(process.execPath, ['tests/support/server.mjs'], { env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 1200));
const cfg = fs.readFileSync('clases/05/config.js', 'utf8');
const slides = [...cfg.matchAll(/\{ id: '([a-z0-9-]+)', topic:/g)].map(m => m[1]);
const VIEWS = [['1280x720', 1280, 720], ['1366x768', 1366, 768], ['1920x1080', 1920, 1080]];
const slideOverflow = page => page.evaluate(() => {
  const s = document.querySelector('.slide.active'); if (!s) return ['sin diapositiva activa'];
  const box = s.getBoundingClientRect(), bad = [];
  for (const el of s.querySelectorAll('*')) {
    const st = getComputedStyle(el); if (st.display === 'none' || st.visibility === 'hidden') continue;
    let p = el.parentElement, inner = false;
    for (; p && p !== s; p = p.parentElement) { const c = getComputedStyle(p); if (/(auto|scroll|hidden)/.test(c.overflowX + c.overflowY)) { inner = true; break; } }
    if (inner) continue;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
    if (r.right > box.right + 2 || r.bottom > box.bottom + 2 || r.left < box.left - 2) bad.push(`${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`);
  }
  if (document.documentElement.scrollWidth > innerWidth + 1) bad.push('documento con scroll horizontal');
  return [...new Set(bad)].slice(0, 4);
});
// Acciones que llevan cada simulación a su estado de mayor contenido (botones por texto visible).
const click = async (page, root, re) => { const b = page.locator(`${root} button`).filter({ hasText: re }).first(); if (await b.count()) await b.click(); };
const ACT = {
  'adquisicion-avanzada': async p => { await p.selectOption('#acqModo', 'lote').catch(() => {}); await p.click('#acqAll').catch(() => {}); },
  'laboratorio-calidad-ml': async p => { await p.selectOption('#mlExp', 'I2').catch(() => {}); },
  'detector-anomalias': async p => { await p.selectOption('#anoMetodo', 'if').catch(() => {}); await p.selectOption('#anoC', '0.08').catch(() => {}); },
  'cadena-hashes': async p => { await p.click('#chainEsc5').catch(() => {}); },
  'monitor-deriva': async p => { await click(p, '#monitorSim', /W4/); },
  'comite-gobernanza': async p => { await p.locator('#caseSim button[id^="caseOpen"]').first().click().catch(() => {}); }
};
const browser = await chromium.launch({ channel: 'chrome' });
const report = { slides: [], mobile: [], errors: [] };
for (const [v, w, h] of VIEWS) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  page.on('pageerror', e => report.errors.push(`${v}: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') report.errors.push(`${v}: ${m.text()}`); });
  for (const [i, id] of slides.entries()) {
    await page.goto(`${BASE}clases/05/presentacion.html?diapositiva=${id}`); await page.waitForTimeout(300);
    if (ACT[id]) { await ACT[id](page); await page.waitForTimeout(250); }
    report.slides.push({ v, id, overflow: await slideOverflow(page) });
    if (v === '1280x720' || ACT[id] || ['introduccion', 'ruta-actividad', 'actividad-21'].includes(id))
      await page.screenshot({ path: `${OUT}${v}-${String(i + 1).padStart(2, '0')}-${id}.jpg`, type: 'jpeg', quality: 70 });
  }
  if (v === '1280x720') for (const [name, url] of [['portal', 'index.html'], ['repaso-global', 'repaso.html'], ['biblioteca-clase05', 'biblioteca/index.html?clase=05'], ['recursos', 'clases/05/recursos/index.html'], ['ampliacion-cadena', 'clases/05/presentacion.html?diapositiva=cadena-hashes&ampliacion=1'], ['estudio-monitoreo', 'clases/05/presentacion.html?modo=estudio&tema=monitoreo'], ['c04-diapositiva-22', 'clases/04/presentacion.html?diapositiva=interpretar-grupos']]) {
    await page.goto(BASE + url); await page.waitForTimeout(600);
    if (name === 'portal') await page.locator('#clase-05').scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${OUT}${v}-${name}.jpg`, type: 'jpeg', quality: 70 });
  }
  await ctx.close();
}
const mob = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const mp = await mob.newPage();
for (const c of ['01', '02', '03', '04', '05']) for (const [name, q] of [['presentacion', ''], ['estudio', '?modo=estudio'], ['ampliacion', '?diapositiva=' + (c === '05' ? 'cadena-hashes' : 'introduccion') + '&ampliacion=1']]) {
  await mp.goto(`${BASE}clases/${c}/presentacion.html${q}`); await mp.waitForTimeout(600);
  const r = await mp.evaluate(() => ({ inner: innerWidth, scroll: document.documentElement.scrollWidth }));
  report.mobile.push({ c, name, ...r });
  if (c === '05' || name === 'presentacion') await mp.screenshot({ path: `${OUT}390x844-movil-c${c}-${name}.jpg`, type: 'jpeg', quality: 70 });
}
for (const [name, url] of [['repaso', 'repaso.html'], ['c05-sim-ml', 'clases/05/presentacion.html?diapositiva=laboratorio-calidad-ml']]) {
  await mp.goto(BASE + url); await mp.waitForTimeout(600);
  const r = await mp.evaluate(() => ({ inner: innerWidth, scroll: document.documentElement.scrollWidth }));
  report.mobile.push({ c: name, name: 'extra', ...r });
  await mp.screenshot({ path: `${OUT}390x844-movil-${name}.jpg`, type: 'jpeg', quality: 70 });
}
await mob.close(); await browser.close(); server.kill();
fs.writeFileSync('tmp/c05/opus/evidencia.json', JSON.stringify(report, null, 1));
const bad = report.slides.filter(s => s.overflow.length);
console.log('diapositivas×vista', report.slides.length, 'con desborde', bad.length, JSON.stringify(bad.slice(0, 8)));
console.log('móvil', JSON.stringify(report.mobile.map(m => `${m.c}/${m.name}:${m.inner}/${m.scroll}`)));
console.log('errores', report.errors.length, report.errors.slice(0, 5));
