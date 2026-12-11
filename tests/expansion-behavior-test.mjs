import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

class Element {
  constructor(tag) { this.tag = tag; this.children = []; this.attributes = {}; this.dataset = {}; }
  append(...items) { this.children.push(...items); }
  replaceChildren(...items) { this.children = items; }
  setAttribute(key, value) { this.attributes[key] = value; }
}
let active = 0, opened = false;
const panel = new Element('div');
const dialog = { querySelector: selector => selector === '.modal' ? panel : null };
const noteButton = new Element('button');
const slides = Array.from({ length: 24 }, (_, index) => ({ dataset: { section: 'Tema' }, classList: { contains: name => name === 'active' && index === active } }));
const document = { createElement: tag => new Element(tag), createTextNode: text => ({ textContent: text }), getElementById: id => id === 'notes' ? dialog : noteButton, querySelectorAll: () => slides, head: new Element('head'), body: new Element('body') };
const context = { document, closeModal() { opened = false; }, modal() { opened = true; }, openV3Study() {} };
context.window = context;
vm.createContext(context);
for (const file of ['../clases/01/config.js', '../clases/01/ampliaciones.js', '../clases/01/catalogo.js', '../shared/presentation/expansions.js']) vm.runInContext(readFileSync(new URL(file, import.meta.url), 'utf8'), context);
assert.equal(document.body.children[0], dialog, 'el modal no hereda la escala de la diapositiva');
assert.equal(context.AcademicClassConfig.expansionReferences.length, 24);
for (active = 0; active < 24; active++) {
  noteButton.onclick();
  assert.equal(opened, true, 'apertura ' + (active + 1));
  const [, tabs, body, foot] = panel.children;
  if (context.AcademicClassConfig.expansionConcepts[active].length) {
    const concepts = body.children.find(item => item.tag === 'section');
    assert.ok(concepts, 'conceptos compartidos en ampliación ' + (active + 1));
    assert.ok(concepts.children[1].children[0].href.includes('#concepto-'));
  }
  const link = foot.children[1].children[1];
  const url = new URL(link.href, 'https://example.test/proyecto/clases/01/presentacion.html');
  assert.equal(url.pathname, '/proyecto/clases/01/guia-repaso.pdf');
  assert.ok(link.textContent.includes('Guía') || link.textContent.includes('guía'));
  tabs.children[1].onclick();
  assert.equal(body.children[0].textContent, 'Aplicación');
  if (active === 19) {
    const extra = context.AcademicClassConfig.expansionExtras[active];
    const table = body.children.find(item => item.className === 'expansion-table-wrap').children[0];
    const code = body.children.find(item => item.className === 'codebox expansion-code');
    assert.equal(table.children[1].children.length, extra.table.rows.length);
    assert.equal(table.children[1].children[0].children[0].textContent, extra.table.rows[0][0]);
    assert.equal(code.children[1].textContent, extra.code.source);
  }
  tabs.children[2].onclick();
  assert.equal(body.children[0].children[0].textContent, 'Pregunta formativa');
}
console.log('expansion-behavior-test: ok');
