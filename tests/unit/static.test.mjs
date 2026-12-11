// Integridad estática: enlaces locales, motor sin datos de clase, privacidad y nomenclatura pública.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = resolve(dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../..');
const tracked = execSync('git ls-files', { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean).filter(f => existsSync(join(ROOT, f)));
const text = f => readFileSync(join(ROOT, f), 'utf8');

// 1. Enlaces y recursos locales de las páginas públicas existen.
const pages = tracked.filter(f => f.endsWith('.html') && !f.startsWith('tests/'));
for (const page of pages) {
  for (const m of text(page).matchAll(/(?:href|src)="([^"#?]+)(?:[?#][^"]*)?"/g)) {
    const ref = m[1];
    if (/^(https?:|mailto:|data:|javascript:)/.test(ref) || ref === '') continue;
    let target = resolve(join(ROOT, dirname(page)), ref);
    if (existsSync(target) && statSync(target).isDirectory()) target = join(target, 'index.html');
    assert.ok(existsSync(target), `${page}: enlace roto ${ref}`);
    assert.ok(!relative(ROOT, target).startsWith('..'), `${page}: enlace fuera del sitio ${ref}`);
  }
  assert.doesNotMatch(text(page), /(?:href|src)="\/(?!\/)/, `${page}: ruta absoluta incompatible con el subdirectorio de GitHub Pages`);
}

// 2. Los componentes compartidos no contienen información de una clase concreta.
const shared = tracked.filter(f => f.startsWith('shared/') && /\.(js|css)$/.test(f));
for (const f of shared) {
  const src = text(f);
  for (const banned of [/['"]01['"]/, /Clase 01/, /Telco/i, /batch-streaming/, /guia-repaso/, /churn/i, /AcademicClassConfig/])
    assert.doesNotMatch(src, banned, `${f} contiene datos de clase (${banned})`);
}
assert.doesNotMatch(text('scripts/build-guide-pdf.py'), /clases\/01|Adquisición y exploración/, 'el generador PDF no fija una clase');

// 3. Archivos de corrección y mecanismos de inicialización heredados eliminados.
['shared/presentation/v3.js', 'shared/presentation/v3-fixes.js', 'shared/presentation/expansions-preload.js', 'shared/presentation/guide-links.js', 'shared/presentation/expansions-a11y.js']
  .forEach(f => assert.ok(!existsSync(join(ROOT, f)), `${f} debe haberse retirado`));
const presentation = text('clases/01/presentacion.html');
assert.equal((presentation.match(/AcademicPresentation\.mount\(/g) || []).length, 1, 'una sola inicialización académica');
assert.equal((presentation.match(/AcademicDeck\.mount\(/g) || []).length, 1, 'una sola inicialización del deck');

// 4. Seguridad y privacidad: sin secretos, telemetría ni scripts externos.
const scanned = tracked.filter(f => /\.(js|mjs|html|md|json|py|yml|css|ipynb)$/.test(f) && !f.endsWith('package-lock.json'));
for (const f of scanned) {
  const src = text(f);
  assert.doesNotMatch(src, /-----BEGIN [A-Z ]*PRIVATE KEY-----|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{30,}|sk-[A-Za-z0-9]{32,}|xox[bap]-[A-Za-z0-9-]{10,}/, `${f}: posible secreto`);
  if (f.endsWith('.html')) assert.doesNotMatch(src, /<script[^>]+src="https?:/, `${f}: script externo`);
  if (f.startsWith('shared/') || f.startsWith('clases/')) assert.doesNotMatch(src, /google-analytics|gtag\(|googletagmanager|sendBeacon|navigator\.sendBeacon/, `${f}: telemetría`);
}
for (const f of tracked.filter(f => f.startsWith('shared/') || (f.startsWith('clases/') && /\.(js|html)$/.test(f))))
  assert.doesNotMatch(text(f), /\bfetch\(\s*['"`]https?:/, `${f}: llamada a servicio externo`);
assert.ok(!tracked.some(f => /\.(env|pem|key)$|credentials|calificacion|notas_?finales/i.test(f)), 'sin archivos sensibles versionados');

// 5. Nomenclatura pública: «Guía de repaso y apoyo», nunca «Guion docente».
for (const f of tracked.filter(f => /\.(html|js|md)$/.test(f) && !f.startsWith('docs/') && !f.startsWith('tests/')))
  assert.doesNotMatch(text(f), /gui[oó]n (docente|de estudio docente)/i, `${f}: denominación pública incorrecta`);

// 6. Sin marcadores pendientes en el alcance publicado.
for (const f of tracked.filter(f => (f.startsWith('shared/') || f.startsWith('clases/') || f.startsWith('biblioteca/')) && /\.(js|html|css)$/.test(f)))
  assert.doesNotMatch(text(f), /\b(TODO|FIXME|XXX)\b/, `${f}: marcador pendiente`);
console.log('static.test: ok');
