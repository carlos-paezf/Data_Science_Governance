// Contratos y calidad estructural del contenido académico publicado.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const ROOT = new URL('../../', import.meta.url);
const read = p => readFileSync(new URL(p, ROOT), 'utf8');
const ctx = vm.createContext({ console });
ctx.window = ctx;
const load = p => vm.runInContext(read(p), ctx, { filename: p });
load('shared/course/registry.js');
load('curso.js');
const R = ctx.AcademicRegistry;
const published = ctx.AcademicCourse.classes.filter(c => c.status === 'published');
published.forEach(c => c.data.forEach(f => load(c.base + f)));
const conceptIndex = new Set(R.all().flatMap(c => (c.concepts || []).map(x => x.id)));

// 1. Contratos válidos para todas las clases publicadas.
for (const c of published) assert.deepEqual([...R.validate(R.get(c.id), { conceptIndex })], [], `clase ${c.id} válida`);

// 2. El validador detecta referencias rotas (prueba negativa).
R.define('neg', { title: 'x', presentationMinutes: 1, topics: [{ id: 't', name: 'T', minutes: 1 }], slides: [{ id: 's', topic: 'zz', title: 'S' }],
  concepts: [{ id: 'k', name: 'K', category: 'c', definition: 'd', explanation: 'e', example: 'x', related: ['nope'] }],
  expansions: { s: { kind: 'academic', context: 'c', sections: { fundamentos: [{ type: 'table', headers: ['a'], rows: [['1', '2']] }] } } },
  questions: [{ id: 'q', topic: 't', difficulty: 'x', type: 'conceptual', prompt: 'p', justification: 'j', options: [{ text: 'a', feedback: 'f' }], answer: 3, concept: 'nope' }] });
const negErrors = R.validate(R.get('neg'));
// 2b. Modelo de sesión (ADV-03): temas suman presentationMinutes y contenido + pausa lo igualan.
R.define('time', { title: 'x', presentationMinutes: 90, session: { ingreso: 10, contenido: 70, pausa: 10, contingencia: 10, cierre: 10 }, topics: [{ id: 't', name: 'T', minutes: 80 }], slides: [] });
const timeErrors = R.validate(R.get('time')).join(' | ');
assert.match(timeErrors, /suma de minutos de los temas \(80\)/);
assert.match(timeErrors, /contenido \+ pausa \(80\)/);
const c01 = R.get('01');
assert.equal(Object.values(c01.session).reduce((a, b) => a + b, 0), 120, 'sesión de 120 min');
assert.equal(c01.topics.find(t => t.id === 'pausa').minutes, c01.session.pausa, 'el tema pausa dura lo declarado en la sesión');

['tema desconocido zz', 'relacionado inexistente nope', 'tabla inconsistente', 'requiere al menos una pregunta de repaso', 'dificultad inválida', 'al menos tres opciones', 'concepto inexistente nope']
  .forEach(m => assert.ok(negErrors.some(e => e.includes(m)), `el validador detecta: ${m}`));

// 3. La clase sintética cumple el mismo contrato sin cambiar el motor.
load('tests/fixtures/clase-99/config.js');
assert.deepEqual([...R.validate(R.get('99'))], []);

for (const entry of published) {
  const data = R.get(entry.id);
  const html = read(`${entry.base}presentacion.html`);
  const guide = read(`${entry.base}${data.guide.markdown}`);
  const headings = new Set([...guide.matchAll(/^#{1,3}\s+(.+)$/gm)].map(m => m[1].trim()));

  // 4. Diapositivas: cantidad y títulos coinciden con el documento.
  const domTitles = [...html.matchAll(/<section[^>]*class="slide[^"]*"[^>]*>/g)].map(m => /data-title="([^"]*)"/.exec(m[0])[1]
    .replace(/&lt;br&gt;/g, ' ').replace(/&lt;[^&]*&gt;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim());
  assert.equal(domTitles.length, data.slides.length, 'número de diapositivas');
  data.slides.forEach((s, i) => assert.equal(s.title, domTitles[i], `título de ${s.id}`));
  assert.doesNotMatch(html, /data-expand-(body|tip|title)/, 'sin ampliaciones heredadas duplicadas en el HTML');

  // 5. Referencias a la guía existen y tienen página en el PDF generado.
  Object.entries(data.expansions).forEach(([id, e]) => {
    if (!e.guide) return;
    assert.ok(headings.has(e.guide.section), `${id}: sección de guía inexistente «${e.guide.section}»`);
    assert.ok(Number.isInteger(data.guidePages[e.guide.section]), `${id}: sin página en guia-paginas.js`);
  });
  data.concepts.forEach(c => c.guideSection && assert.ok(headings.has(c.guideSection), `${c.id}: guideSection inexistente`));

  // 6. Profundidad mínima y ausencia de relleno repetido.
  const words = e => JSON.stringify(e.sections).split(/\s+/).length;
  Object.entries(data.expansions).forEach(([id, e]) => {
    if (e.kind !== 'academic') return;
    assert.ok(words(e) >= 350, `${id}: ampliación académica demasiado breve (${words(e)} palabras)`);
    assert.ok((e.sections.aplicacion || []).length, `${id}: falta aplicación`);
    assert.ok((e.sections.repaso || []).filter(b => b.type === 'question').length >= 2, `${id}: al menos dos preguntas de repaso`);
  });
  const seen = new Map();
  Object.entries(data.expansions).forEach(([id, e]) => Object.values(e.sections).flat().forEach(b => {
    if (b.type !== 'p' || b.text.length < 120) return;
    assert.ok(!seen.has(b.text) || seen.get(b.text) === id, `párrafo repetido en ${seen.get(b.text)} y ${id}`);
    seen.set(b.text, id);
  }));

  // 7. Banco de preguntas: cobertura y sesgos de formato.
  const nonAssessable = new Set(['pausa', 'resources']);
  data.topics.filter(t => !nonAssessable.has(t.id)).forEach(t =>
    assert.ok(data.questions.filter(q => q.topic === t.id).length >= 2, `tema ${t.id}: al menos dos preguntas`));
  const positions = new Map();
  let longest = 0, shortest = 0, ratioSum = 0;
  data.questions.forEach(q => {
    positions.set(q.answer, (positions.get(q.answer) || 0) + 1);
    const lengths = q.options.map(o => o.text.length);
    const max = Math.max(...lengths), min = Math.min(...lengths), correct = lengths[q.answer];
    if (correct === max && lengths.filter(l => l === max).length === 1) longest++;
    if (correct === min && lengths.filter(l => l === min).length === 1) shortest++;
    const wrong = lengths.filter((_, i) => i !== q.answer);
    ratioSum += correct / (wrong.reduce((s, l) => s + l, 0) / wrong.length);
  });
  [...positions.values()].forEach(n => assert.ok(n / data.questions.length <= 0.5, 'posición de la respuesta equilibrada'));
  // La longitud de la opción no debe delatar la respuesta: con cuatro opciones el azar da ≈25 % en cada extremo.
  assert.ok(longest / data.questions.length <= 0.30, `clase ${entry.id}: la correcta es la única más larga en ${longest} de ${data.questions.length} preguntas (máx. 30 %)`);
  assert.ok(shortest / data.questions.length <= 0.30, `clase ${entry.id}: la correcta es la única más corta en ${shortest} de ${data.questions.length} preguntas (máx. 30 %)`);
  const meanRatio = ratioSum / data.questions.length;
  assert.ok(meanRatio >= 0.90 && meanRatio <= 1.10, `clase ${entry.id}: razón media long(correcta)/media(distractores) = ${meanRatio.toFixed(3)}, fuera de [0,90; 1,10]`);
  assert.ok(new Set(data.questions.map(q => q.type)).size >= 5, 'combina tipos de pregunta');
  assert.ok(data.questions.every(q => !/todas las anteriores|ninguna de las anteriores/i.test(q.options.map(o => o.text).join(' '))));

  // 8. Conceptos obligatorios de la clase 01 presentes.
  if (entry.id === '01') ['dato', 'informacion', 'evidencia', 'granularidad', 'metadatos', 'trazabilidad', 'adquisicion', 'data-contract', 'api', 'evento', 'batch', 'streaming', 'microbatch', 'latencia', 'throughput', 'lag', 'backpressure', 'idempotencia', 'almacenamiento', 'data-profiling', 'estadistica-descriptiva', 'calidad-datos']
    .forEach(id => assert.ok(conceptIndex.has(id), `concepto obligatorio ${id}`));
}

// 9. Identificadores de concepto únicos en todo el curso.
const all = R.all().filter(c => published.some(p => p.id === c.id)).flatMap(c => c.concepts.map(x => x.id));
assert.equal(new Set(all).size, all.length, 'ids de concepto únicos');
console.log('content.test: ok');
