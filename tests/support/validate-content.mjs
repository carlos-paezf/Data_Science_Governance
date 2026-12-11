// Valida archivos de datos académicos contra los contratos del registro.
// Uso: node tests/support/validate-content.mjs [--partial] <archivo.js>...
// Sin argumentos valida todas las clases publicadas del manifiesto curso.js.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const context = vm.createContext({ console });
context.window = context;
const load = file => vm.runInContext(readFileSync(file, 'utf8'), context, { filename: file });
load(join(ROOT, 'shared/course/registry.js'));

const args = process.argv.slice(2);
const partial = args.includes('--partial');
const files = args.filter(a => a !== '--partial');
if (files.length) files.forEach(f => load(resolve(f)));
else {
  load(join(ROOT, 'curso.js'));
  context.AcademicCourse.classes.filter(c => c.status === 'published')
    .forEach(c => c.data.forEach(f => load(join(ROOT, c.base, f))));
}

const registry = context.AcademicRegistry;
const conceptIndex = new Set(registry.all().flatMap(c => (c.concepts || []).map(x => x.id)));
let errors = registry.all().flatMap(c => registry.validate(c, { conceptIndex }));
if (partial) errors = errors.filter(e => !/falta ampliación de la diapositiva|no declara temas|falta title|presentationMinutes/.test(e));
if (errors.length) { console.error(errors.join('\n')); console.error(`\n${errors.length} errores`); process.exit(1); }
console.log(`validate-content: ok (${registry.all().map(c => `${c.id}: ${(c.concepts || []).length} conceptos, ${Object.keys(c.expansions || {}).length} ampliaciones, ${(c.questions || []).length} preguntas`).join('; ')})`);
