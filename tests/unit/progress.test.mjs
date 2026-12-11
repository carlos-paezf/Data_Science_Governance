import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const ctx = vm.createContext({});
ctx.window = ctx;
vm.runInContext(readFileSync(new URL('../../shared/progress/progress.js', import.meta.url), 'utf8'), ctx);
const { PREFIX } = ctx.AcademicProgress;
// Copia los objetos al reino de la prueba para comparar estructuras.
const local = v => JSON.parse(JSON.stringify(v));
const create = (...a) => { const p = ctx.AcademicProgress.create(...a); const snap = p.snapshot; p.snapshot = () => local(snap()); const h = p.history; p.history = id => local(h(id)); const s = p.summary; p.summary = ids => local(s(ids)); return p; };
const values = new Map();
const storage = { getItem: k => values.get(k) ?? null, setItem: (k, v) => values.set(k, v) };

// Visita, estudio e intento son estados distintos.
const one = create('01', storage);
one.visit('stream');
assert.deepEqual(one.snapshot().studied, [], 'visitar no marca como estudiado');
one.study('acq', true);
assert.ok(one.snapshot().visited.includes('acq'), 'estudiar implica visita');
one.attempt('stream-01', false);
one.attempt('stream-01', true);
assert.deepEqual(one.history('stream-01'), { attempts: 2, correct: 1, last: true });
assert.equal(one.summary(['stream-01', 'x']).attempted, 1);
assert.equal(one.summary(['stream-01']).lastCorrect, 1);

// Persistencia y aislamiento por clase.
const reloaded = create('01', storage);
assert.equal(reloaded.snapshot().lastTopic, 'stream', 'el último tema es el último visitado, no el último marcado');
assert.equal(reloaded.snapshot().attempts.length, 2);
const two = create('02', storage);
assert.equal(two.snapshot().visited.length, 0, 'otra clase no comparte estado');
two.visit('t');
one.reset();
assert.equal(create('01', storage).snapshot().studied.length, 0, 'reinicio de la clase');
assert.equal(create('02', storage).snapshot().lastTopic, 't', 'reinicio no afecta otra clase');
assert.ok([...values.keys()].every(k => k.startsWith(PREFIX)));

// Desmarcar estudio.
const three = create('03', storage);
three.study('a', true); three.study('a', false);
assert.deepEqual(three.snapshot().studied, []);

// Datos corruptos: JSON inválido y estructura inválida.
values.set(PREFIX + 'bad', '{');
const bad = create('bad', storage);
assert.equal(bad.recovered(), true);
assert.equal(bad.snapshot().visited.length, 0);
bad.visit('ok');
assert.equal(create('bad', storage).snapshot().lastTopic, 'ok', 'se recupera y vuelve a persistir');
values.set(PREFIX + 'weird', JSON.stringify({ visited: 'x', studied: [1, 'a', 'a'], lastTopic: 7, attempts: [{ questionId: 'q', correct: 'yes' }, null, { questionId: 'q2', correct: true }] }));
const weird = create('weird', storage).snapshot();
assert.deepEqual(weird.visited, []);
assert.deepEqual(weird.studied, ['a']);
assert.equal(weird.lastTopic, null);
assert.equal(weird.attempts.length, 1);

// Almacenamiento no disponible: funciona en memoria e informa.
const off = create('off', { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } });
off.visit('t');
assert.equal(off.snapshot().lastTopic, 't');
assert.equal(off.available(), false);
const nullStorage = create('none', null);
nullStorage.study('x', true);
assert.equal(nullStorage.available(), false);
// Cuota agotada al escribir.
const quota = create('quota', { getItem: () => null, setItem() { throw new Error('QuotaExceededError'); } });
quota.visit('t');
assert.equal(quota.available(), false);

// Varias pestañas (ADV-01): un reinicio en B no se deshace cuando A vuelve a escribir.
const tabA = create('multi', storage);
const tabB = create('multi', storage);
tabA.study('fund', true);
tabB.reset();
tabA.visit('acq');
assert.deepEqual(create('multi', storage).snapshot().studied, [], 'A relee antes de escribir');
assert.deepEqual(tabA.snapshot().visited, ['acq']);

// El historial de intentos está acotado (ADV-10).
const many = create('many', storage);
for (let i = 0; i < 1005; i++) many.attempt('q', i % 2 === 0);
assert.equal(many.snapshot().attempts.length, 1000);

// Sin datos personales: solo identificadores y booleanos.
assert.deepEqual(Object.keys(JSON.parse(values.get(PREFIX + '02'))).sort(), ['attempts', 'lastTopic', 'studied', 'visited']);
console.log('progress.test: ok');
