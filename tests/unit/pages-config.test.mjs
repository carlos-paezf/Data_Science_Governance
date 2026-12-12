// Fase 4 · OPT-13: el sitio público (Jekyll de GitHub Pages) excluye las herramientas de ingeniería y las
// evidencias. Comprueba que ningún archivo publicado referencia una ruta excluida (no habría enlaces rotos).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const ROOT = new URL('../../', import.meta.url);
const config = readFileSync(new URL('_config.yml', ROOT), 'utf8');
const excluded = [...config.matchAll(/^\s+-\s+(\S+)\s*$/gm)].map(m => m[1]);
for (const must of ['tests/', 'scripts/', 'docs/', 'AGENTS.md', 'CLAUDE.md']) assert.ok(excluded.includes(must), `_config.yml debe excluir ${must}`);

const files = execFileSync('git', ['ls-files'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);
const isExcluded = f => excluded.some(e => (e.endsWith('/') ? f.startsWith(e) : f === e)) || f.startsWith('.');
const published = files.filter(f => !isExcluded(f) && /\.(html|js|css|json|md|ipynb)$/.test(f) && f !== 'README.md');
assert.ok(published.some(f => f === 'index.html') && published.some(f => f.startsWith('clases/05/')), 'el material académico sigue publicado');

const dirs = excluded.filter(e => e.endsWith('/')).map(e => e.slice(0, -1));
const ref = new RegExp(`(?:href|src)\\s*=\\s*["'](?:\\.\\./|\\./)*(?:${dirs.join('|')})/`);
const problems = published.filter(f => ref.test(readFileSync(new URL(f, ROOT), 'utf8')));
assert.deepEqual(problems, [], `archivos publicados que enlazan rutas excluidas del sitio: ${problems.join(', ')}`);
console.log(`pages-config: ${published.length} archivos publicados sin enlaces a ${dirs.join(', ')}`);
