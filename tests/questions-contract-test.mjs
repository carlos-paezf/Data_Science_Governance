import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const window = {};
const context = vm.createContext({ window });
for (const file of ['../clases/01/config.js', '../clases/01/ampliaciones.js', '../clases/01/catalogo.js']) {
  vm.runInContext(readFileSync(new URL(file, import.meta.url), 'utf8'), context);
}
const { questions, topics } = window.AcademicClassConfig;
assert.equal(window.AcademicClassConfig.expansions.length, window.AcademicClassConfig.map.length);
assert.equal(window.AcademicClassConfig.expansionDetails.length, window.AcademicClassConfig.map.length);
assert.equal(window.AcademicClassConfig.slideIds.length, window.AcademicClassConfig.map.length);
assert.equal(new Set(window.AcademicClassConfig.slideIds).size, window.AcademicClassConfig.slideIds.length);
const ids = new Set(window.AcademicCatalog.concepts.map(concept => concept.id));
assert.equal(window.AcademicClassConfig.expansionConcepts.length, window.AcademicClassConfig.map.length);
for (const concepts of window.AcademicClassConfig.expansionConcepts) {
  for (const id of concepts) assert.ok(ids.has(id), 'concepto de ampliación desconocido: ' + id);
}
assert.equal(new Set(questions.map(question => question.id)).size, questions.length);
for (const question of questions) {
  assert.ok(ids.has(question.conceptId), question.id + ': referencia desconocida');
  assert.ok(Object.hasOwn(topics, question.topic), question.id + ': tema desconocido');
  assert.ok(question.answer >= 0 && question.answer < question.options.length, question.id + ': respuesta inválida');
}
for (const topic of ['fund','acq','src','quality','stream','store','case','profile']) {
  assert.ok(questions.filter(question => question.topic === topic).length >= 2, topic);
}
console.log('questions-contract-test: ok');
