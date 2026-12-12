// Repaso global (RF-C05-13): las referencias cruzadas de curso-repaso.js existen en el catálogo y en las
// diapositivas de cada clase, y el repaso no duplica preguntas del banco formativo.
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
load('curso-repaso.js');
const R = ctx.AcademicRegistry;
const review = ctx.AcademicReview;
const classes = ctx.AcademicCourse.classes;
const published = classes.filter(c => c.status === 'published');
published.forEach(c => c.data.forEach(f => load(c.base + f)));
const concepts = new Set(published.flatMap(c => (R.get(c.id).concepts || []).map(k => k.id)));

// Todas las clases del curso tienen entrada en el repaso, con pregunta guía, ≥6 esenciales y ≥3 ampliaciones.
assert.equal(JSON.stringify(Object.keys(review.classes).sort()), JSON.stringify(classes.map(c => c.id).sort()), 'una entrada por clase del curso');
for (const c of classes) {
  const r = review.classes[c.id];
  assert.ok(r.question && r.question.endsWith('?'), `clase ${c.id}: pregunta guía`);
  assert.ok(r.essentials.length >= 6, `clase ${c.id}: al menos seis conceptos esenciales`);
  assert.ok(r.slides.length >= 3, `clase ${c.id}: al menos tres ampliaciones clave`);
  assert.equal(new Set(r.essentials).size, r.essentials.length, `clase ${c.id}: esenciales sin repetir`);
  if (c.status !== 'published') continue;
  const data = R.get(c.id);
  const slides = new Set(data.slides.map(s => s.id));
  r.essentials.forEach(id => assert.ok(concepts.has(id), `clase ${c.id}: el concepto esencial «${id}» existe en el catálogo`));
  r.slides.forEach(id => {
    assert.ok(slides.has(id), `clase ${c.id}: la diapositiva «${id}» existe`);
    assert.equal((data.expansions[id] || {}).kind, 'academic', `clase ${c.id}: «${id}» tiene ampliación académica`);
  });
}

// Relaciones transversales: cada una enlaza conceptos publicados de al menos dos clases distintas.
const owner = new Map();
published.forEach(c => (R.get(c.id).concepts || []).forEach(k => { if (!owner.has(k.id)) owner.set(k.id, c.id); }));
const allPublished = classes.every(c => c.status === 'published');
for (const rel of review.relations) {
  const live = rel.concepts.filter(id => concepts.has(id));
  // Con todas las clases publicadas, ningún concepto puede faltar; antes, solo pueden faltar los de clases planificadas.
  if (allPublished) assert.equal(live.length, rel.concepts.length, `relación «${rel.label}»: todos sus conceptos existen`);
  assert.ok(live.length >= 2, `relación «${rel.label}»: al menos dos conceptos publicados`);
  if (live.length === rel.concepts.length) assert.ok(new Set(live.map(id => owner.get(id))).size >= 2, `relación «${rel.label}»: conecta al menos dos clases`);
}
assert.ok(review.outcomes.items.length >= 3 && /Ruta de aprendizaje general, p\. 4/.test(review.outcomes.source), 'resultados de aprendizaje con fuente');
assert.match(review.assessments, /20–22 ene\. 2027/);
assert.match(review.assessments, /10 %/);
assert.match(review.assessments, /formativas/);

// La página reutiliza el banco: no declara preguntas propias, y los ids de pregunta son únicos entre clases.
const page = read('shared/site/repaso.js');
assert.ok(!/prompt\s*:/.test(page) && !/prompt\s*:/.test(read('curso-repaso.js')), 'el repaso no define preguntas propias');
const qids = published.flatMap(c => (R.get(c.id).questions || []).map(q => q.id));
assert.equal(new Set(qids).size, qids.length, 'ids de preguntas únicos entre clases (el progreso de cada clase es independiente)');
console.log('repaso: ok');
