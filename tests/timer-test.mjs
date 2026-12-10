import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const values = new Map();
globalThis.window = globalThis;
globalThis.localStorage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
let clock = 1_000;
const realNow = Date.now;
Date.now = () => clock;
eval(readFileSync(new URL('../shared/timer/timer.js', import.meta.url), 'utf8'));

const first = new AcademicTimer({ classId: '01', topicId: 'profiling', durationMs: 60_000 });
assert.equal(first.remaining(), 60_000);
first.start(); clock += 15_000;
assert.equal(first.remaining(), 45_000, 'usa reloj absoluto, no setInterval');
const restored = new AcademicTimer({ classId: '01', topicId: 'profiling', durationMs: 60_000 });
assert.equal(restored.remaining(), 45_000, 'persiste por clase y tema');
clock += 50_000;
assert.equal(restored.remaining(), -5_000, 'conserva tiempo negativo');
restored.pause(); clock += 20_000;
assert.equal(restored.remaining(), -5_000, 'pausa el contador');
restored.reset(30_000);
assert.equal(restored.remaining(), 30_000, 'reinicia con duración configurable');
const otherTopic = new AcademicTimer({ classId: '01', topicId: 'fuentes', durationMs: 10_000 });
assert.equal(otherTopic.remaining(), 10_000, 'aísla temas');
Date.now = realNow;
console.log('timer-test: ok');
