import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

class Element {
  constructor(tag) { this.tagName = tag.toUpperCase(); this.children = []; this.dataset = {}; this.style = {}; this.attributes = {}; this.classList = { toggle() {} }; this.textContent = ''; }
  append(...children) { this.children.push(...children); }
  before(node) { this.beforeNode = node; }
  replaceChildren(...children) { this.children = children; }
  setAttribute(key, value) { this.attributes[key] = value; }
  focus() {}
}
const nodes = Object.fromEntries(['stage', 'full', 'noteBtn', 'noteText'].map(id => [id, new Element('div')]));
const document = {
  head: new Element('head'), body: new Element('body'), activeElement: new Element('button'),
  getElementById: id => nodes[id], createElement: tag => new Element(tag),
  createTextNode: text => ({ textContent: text }), addEventListener() {}
};
const store = new Map();
const localStorage = { getItem: key => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) };
const instances = [];
class Timer {
  constructor(options) { this.options = options; this.state = { durationMs: options.durationMs }; instances.push(this); }
  snapshot() { return { remainingMs: this.state.durationMs, running: false }; }
  remaining() { return this.state.durationMs; }
  pause() {}
  reset(ms = this.state.durationMs) { this.state.durationMs = ms; }
  start() {}
}
let quizOptions;
const context = { document, localStorage, AcademicTimer: Timer, AcademicQuiz: { render(target, questions, options) { quizOptions = options; } }, URL, URLSearchParams, location: { search: '?modo=estudio&tema=alpha', href: 'https://example.test/course/presentacion.html?modo=estudio&tema=alpha' }, history: { replaceState(_state, _title, url) { context.location.href = url.href; context.location.search = url.search; } }, setInterval() {}, go() {}, showNotes() {}, closeModal() {} };
context.window = context;
context.AcademicClassConfig = { id: 'synthetic', title: 'Clase de prueba', map: ['alpha', 'beta'], topics: { alpha: ['Tema de prueba', 2], beta: ['Segundo tema', 4] }, text: { alpha: ['Título', 'Introducción', 'Base', 'Aplicación'], beta: ['Segundo', 'Introducción', 'Base', 'Aplicación'] }, questions: [{ id: 'q-test', topic: 'alpha' }], presentationMinutes: 3, guide: 'test.pdf', lab: 'test.ipynb', glossary: '../../biblioteca/index.html' };
vm.createContext(context);
vm.runInContext(readFileSync(new URL('../shared/progress/progress.js', import.meta.url), 'utf8'), context);
vm.runInContext(readFileSync(new URL('../shared/presentation/v3.js', import.meta.url), 'utf8'), context);
assert.deepEqual(instances.map(timer => timer.options.classId), ['synthetic', 'synthetic', 'synthetic']);
assert.equal(instances[0].options.durationMs, 180000);
assert.equal(context.getV3Timers().topic, instances[1]);
nodes.full.beforeNode.onclick();
assert.equal(JSON.parse(store.get('academic-progress:v1:synthetic')).lastTopic, 'alpha');
quizOptions.onAttempt('q-test', true);
assert.equal(JSON.parse(store.get('academic-progress:v1:synthetic')).attempts[0].questionId, 'q-test');
const view = document.body.children[0];
const content = view.children[0].children[2];
const mark = content.children[2];
mark.onclick();
assert.equal(JSON.parse(store.get('academic-progress:v1:synthetic')).studied[0], 'alpha');
assert.equal(content.children.find(node => node.className === 'study-actions').children[0].href, 'test.pdf');
const glossary = content.children.find(node => node.className === 'study-actions').children[2];
assert.equal(new URL(glossary.href, 'https://example.test/proyecto/clases/01/presentacion.html').href, 'https://example.test/proyecto/biblioteca/index.html?tema=alpha#glosario');
const nav = view.children[0].children[1];
nav.children[0].onclick();
assert.equal(new URL(context.location.href).searchParams.get('tema'), 'alpha');
context.location.search = '?modo=estudio&tema=desconocido';
vm.runInContext(readFileSync(new URL('../shared/presentation/v3.js', import.meta.url), 'utf8'), context);
const secondView = document.body.children.at(-1);
assert.ok(secondView.children[0].children[0].children.some(node => node.attributes?.role === 'status'));
assert.equal(JSON.parse(store.get('academic-progress:v1:synthetic')).lastTopic, 'alpha');
context.go(1);
context.openV3Study();
assert.equal(JSON.parse(store.get('academic-progress:v1:synthetic')).lastTopic, 'beta');
store.set('academic-progress:v1:synthetic', JSON.stringify({visited: [], studied: [], attempts: [], lastTopic: 'toString'}));
context.location.search = '';
vm.runInContext(readFileSync(new URL('../shared/presentation/v3.js', import.meta.url), 'utf8'), context);
nodes.full.beforeNode.onclick();
assert.equal(JSON.parse(store.get('academic-progress:v1:synthetic')).lastTopic, 'alpha', 'ignora claves heredadas al reanudar');
let openedSlide = -1;
context.go = index => { openedSlide = index; };
context.AcademicClassConfig.slideIds = ['primera', 'segunda'];
context.location.search = '?diapositiva=segunda';
vm.runInContext(readFileSync(new URL('../shared/presentation/v3.js', import.meta.url), 'utf8'), context);
assert.equal(openedSlide, 1, 'abre la diapositiva identificada por enlace');
console.log('engine-synthetic-test: ok');
