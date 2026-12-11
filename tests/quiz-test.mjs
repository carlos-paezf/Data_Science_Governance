import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

class Element {
  constructor() { this.children = []; this.hidden = false; this.disabled = false; this.classes = new Set(); this.classList = { toggle: (name, on) => on ? this.classes.add(name) : this.classes.delete(name), remove: (...names) => names.forEach(name => this.classes.delete(name)) }; }
  append(...items) { this.children.push(...items); }
  replaceChildren() { this.children = []; }
  focus() {}
}
const window = {};
vm.runInNewContext(readFileSync(new URL('../shared/quiz/quiz.js', import.meta.url), 'utf8'), { window, document: { createElement: () => new Element() } });
const target = new Element(), attempts = [];
window.AcademicQuiz.render(target, [{ id: 'q1', conceptId: 'dato', prompt: 'Pregunta', options: ['A', 'B'], answer: 1, explanation: 'Explicación', related: 'Tema' }], { onAttempt: (id, correct) => attempts.push([id, correct]), conceptHref: id => '../../biblioteca/index.html#concepto-' + encodeURIComponent(id) });
const [, options, feedback, retry] = target.children[0].children;
options.children[0].onclick();
assert.equal(feedback.hidden, false);
assert.equal(new URL(feedback.children[0].href, 'https://example.test/proyecto/clases/01/presentacion.html').href, 'https://example.test/proyecto/biblioteca/index.html#concepto-dato');
assert.equal(options.children[1].disabled, true);
retry.onclick();
assert.equal(options.children[1].disabled, false);
options.children[1].onclick();
assert.equal(attempts.length, 2);
assert.equal(attempts[0][1], false);
assert.equal(attempts[1][1], true);
console.log('quiz-test: ok');
