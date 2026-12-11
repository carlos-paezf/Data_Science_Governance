import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const document = { activeElement: null, querySelectorAll: () => [], getElementById: () => dialog };
const nodes = ['first', 'middle', 'last'].map(name => ({ name, getClientRects: () => [1], focus() { document.activeElement = this; } }));
let handler;
const dialog = { hidden: false, addEventListener(_name, listener) { handler = listener; }, querySelectorAll: () => nodes };
class MutationObserver { observe() {} }
vm.runInNewContext(readFileSync(new URL('../shared/presentation/expansions-a11y.js', import.meta.url), 'utf8'), { document, MutationObserver });
let prevented = false;
document.activeElement = nodes[2];
handler({ key: 'Tab', shiftKey: false, preventDefault() { prevented = true; } });
assert.equal(prevented, true);
assert.equal(document.activeElement, nodes[0]);
prevented = false;
handler({ key: 'Tab', shiftKey: true, preventDefault() { prevented = true; } });
assert.equal(prevented, true);
assert.equal(document.activeElement, nodes[2]);
dialog.hidden = true;
prevented = false;
handler({ key: 'Tab', shiftKey: false, preventDefault() { prevented = true; } });
assert.equal(prevented, false);
console.log('expansion-focus-test: ok');
