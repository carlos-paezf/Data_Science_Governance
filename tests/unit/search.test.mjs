import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const ROOT = new URL('../../', import.meta.url);
const ctx = vm.createContext({ console });
ctx.window = ctx;
const load = p => vm.runInContext(readFileSync(new URL(p, ROOT), 'utf8'), ctx, { filename: p });
['shared/course/registry.js', 'curso.js', 'shared/library/search.js'].forEach(load);
const published = ctx.AcademicCourse.classes.filter(c => c.status === 'published');
published.forEach(c => c.data.forEach(f => load(c.base + f)));
load('tests/fixtures/clase-99/config.js'); // registrada pero NO publicada
const { normalize, buildIndex, search } = ctx.AcademicSearch;
const classes = published.map(c => ({ ...c, data: ctx.AcademicRegistry.get(c.id) }));
const index = buildIndex(classes, { rootPath: '' });
const top = (q, f) => search(index, q, f)[0]?.doc;

assert.equal(normalize('  LATÉNCIA, Throughput!  '), 'latencia throughput');
assert.equal(normalize('Árbol ñandú'), normalize('arbol nandu'), 'la eñe y las tildes se pliegan igual en consulta e índice');

// Mayúsculas y tildes.
assert.equal(top('LATÉNCIA').id, 'latencia');
assert.equal(top('latencia').id, 'latencia');
// Equivalencias español-inglés y alias.
assert.equal(top('backpressure').id, 'backpressure');
assert.equal(top('contrapresion').id, 'backpressure');
assert.equal(top('data contract').id, 'data-contract');
assert.equal(top('idempotency')?.id, 'idempotencia');
// Varias palabras: todas deben aparecer.
assert.ok(search(index, 'tiempo evento').some(r => r.doc.id === 'tiempo-evento'));
assert.equal(search(index, 'zzzz inexistente').length, 0, 'estado vacío');

// Tipos: conceptos, temas, clases, ampliaciones (ejemplos) y recursos.
const types = new Set(index.map(d => d.type));
['concept', 'topic', 'class', 'slide', 'resource'].forEach(t => assert.ok(types.has(t), `indexa ${t}`));
assert.ok(search(index, 'C01 cargo 70').some(r => r.doc.type === 'slide'), 'busca ejemplos dentro de ampliaciones');
assert.ok(search(index, 'kaggle').some(r => r.doc.type === 'resource'));

// Filtros combinados.
const streamConcepts = search(index, '', { classId: '01', topic: 'stream', type: 'concept', category: 'Procesamiento' });
assert.ok(streamConcepts.length >= 5);
assert.ok(streamConcepts.every(r => r.doc.topic === 'stream' && r.doc.type === 'concept' && r.doc.category === 'Procesamiento'));
assert.equal(search(index, 'latencia', { type: 'resource' }).length, 0);
assert.ok(search(index, 'latencia', { classId: '05' }).every(r => r.doc.classId === '05'), 'el filtro de clase restringe los resultados');
assert.ok(search(index, 'deriva', { classId: '05' }).length > 0, 'la Clase 05 publicada está indexada');

// No indexa contenido no publicado (clase sintética ni clases planificadas).
assert.ok(index.every(d => published.some(c => c.id === d.classId)));
// «sintético» aparece legítimamente en la Clase 02 (dataset sintético); se comprueban términos exclusivos de la clase 99.
// «alfa» coincide por prefijo con «alfabético» (Clase 03): se exige que ningún resultado provenga de la clase 99.
assert.ok(search(index, 'tema alfa').every(r => r.doc.classId !== '99' && !/Tema alfa/.test(r.doc.title)));
assert.ok(index.every(d => d.classId !== '99'));

// Enlaces: rutas relativas a la raíz, sin barras iniciales.
index.filter(d => !d.external).forEach(d => assert.ok(!d.href.startsWith('/') && !/^https?:/.test(d.href), `ruta relativa ${d.href}`));
assert.ok(index.find(d => d.type === 'slide' && d.id === 'batch-streaming').href.endsWith('presentacion.html?diapositiva=batch-streaming&ampliacion=1'));
// Consultas sin términos significativos (ADV-04) no devuelven todo el catálogo; la vacía sí explora.
assert.equal(search(index, 'de').length, 0);
assert.equal(search(index, '%').length, 0);
assert.equal(search(index, ' de la ').length, 0);
assert.equal(search(index, '').length, index.length);
console.log('search.test: ok');
