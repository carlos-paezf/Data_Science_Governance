import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const portal = readFileSync(resolve(root, 'index.html'), 'utf8');
const presentation = readFileSync(resolve(root, 'clases/01/presentacion.html'), 'utf8');
assert.match(portal, /Modo Estudio/);
assert.equal((presentation.match(/class="slide(?:\s|\")/g) || []).length, 24, 'mantiene las 24 diapositivas');
for (const file of ['shared/timer/timer.js', 'shared/quiz/quiz.js', 'shared/code-editor/code-editor.js', 'shared/presentation/v3.js', 'shared/presentation/v3-fixes.js', 'clases/01/laboratorios/data_profiling_colab.ipynb', 'clases/01/recursos/index.html']) assert.ok(existsSync(resolve(root, file)), `falta ${file}`);
assert.match(presentation, /shared\/timer\/timer\.js/);
assert.match(presentation, /shared\/presentation\/v3\.js/);
assert.match(presentation, /shared\/presentation\/v3-fixes\.js/);
assert.match(readFileSync(resolve(root, 'shared/code-editor/code-editor.js'), 'utf8'), /'bash'/);
console.log('static-check: ok');
