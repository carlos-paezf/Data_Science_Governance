// Clase 03 · el motor de las simulaciones reproduce la referencia independiente (tests/support/c03_reference.py).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const ROOT = new URL('../../', import.meta.url);
const read = p => readFileSync(new URL(p, ROOT), 'utf8');
const ctx = vm.createContext({});
ctx.window = ctx;
vm.runInContext(read('clases/03/calidad-motor.js'), ctx, { filename: 'calidad-motor.js' });
const Q = ctx.C03Quality;
const plain = v => JSON.parse(JSON.stringify(v));

const dataset = JSON.parse(read('tests/fixtures/c03/dataset.json'));
const expected = JSON.parse(read('tests/fixtures/c03/expected.json'));
const strip = o => (Array.isArray(o) ? o.map(strip) : o && typeof o === 'object'
  ? Object.fromEntries(Object.entries(o).filter(([k]) => !k.startsWith('_')).map(([k, v]) => [k, strip(v)])) : o);

// 1. Los datos embebidos son exactamente el fixture canónico.
assert.ok(JSON.stringify(strip(plain(Q.DATA))) === JSON.stringify(strip(dataset)), 'calidad-motor.js debe embeber tests/fixtures/c03/dataset.json');

// 2. Resultados iguales a la referencia independiente.
const { limpio, cuarentena } = Q.remediate();
assert.deepEqual(plain(Q.evaluate(Q.DATA.lote)), expected.antes, 'evaluación antes');
assert.deepEqual(plain(Q.evaluate(limpio)), expected.despues, 'evaluación después');
assert.deepEqual(plain(cuarentena.map(r => r.customerID)), expected.cuarentena, 'cuarentena');
assert.deepEqual(plain(Q.integrity()), expected.integridad, 'integridad');
assert.deepEqual(plain(Q.monitoring()), expected.monitoreo, 'monitoreo');
assert.equal(Q.DATA.lote.length, 13, 'la remediación no altera el lote original');

// 3. Denominadores y valores límite del Quality Gate.
assert.equal(Q.pct(0, 0), null, '0/0 no es 0 % ni 100 %');
assert.equal(Q.pct(2, 3), 66.7);
assert.equal(Q.pct(1, 8), 12.5);
assert.deepEqual(plain(Q.gate({ evaluados: 20, conformes: 19, umbral: 95 })), { estado: 'PASS', indicador: 95, igualAlUmbral: true });
assert.equal(Q.gate({ evaluados: 20, conformes: 18, umbral: 95 }).estado, 'FAIL');
assert.equal(Q.gate({ evaluados: 0, conformes: 0, umbral: 95 }).estado, 'SIN_DATOS');
assert.equal(Q.gate({ evaluados: 0, conformes: 0, umbral: 95 }).indicador, null);
for (const bad of [{ evaluados: 5, conformes: 6, umbral: 90 }, { evaluados: 5, conformes: 4, umbral: 120 }, { evaluados: 5, conformes: 4, umbral: -1 },
  { evaluados: 5, conformes: 4, umbral: NaN }, { evaluados: 5.5, conformes: 4, umbral: 90 }, { evaluados: 5, conformes: 4, umbral: '90' }]) {
  assert.equal(Q.gate(bad).estado, 'REGLA_INVALIDA', JSON.stringify(bad));
}
// 2/3 = 66,666… % frente a un umbral de 66,7 %: la comparación exacta falla aunque el redondeo muestre 66,7 %.
assert.equal(Q.gate({ evaluados: 3, conformes: 2, umbral: 66.7 }).estado, 'FAIL');
assert.equal(Q.gate({ evaluados: 3, conformes: 2, umbral: 66.7 }).indicador, 66.7);

// 4. Un promedio alto no oculta una regla crítica.
const batch = Q.gateBatch([
  { id: 'completitud', evaluados: 20, conformes: 20, umbral: 95, criticidad: 'alta' },
  { id: 'validez', evaluados: 20, conformes: 20, umbral: 95, criticidad: 'media' },
  { id: 'unicidad', evaluados: 20, conformes: 18, umbral: 100, criticidad: 'crítica' }
]);
assert.equal(batch.estado, 'FAIL_CRITICA');
assert.equal(batch.promedio, 96.7);
assert.deepEqual(plain(batch.criticas), ['unicidad']);
assert.equal(Q.gateBatch([{ id: 'x', evaluados: 0, conformes: 0, umbral: 95, criticidad: 'crítica' }]).estado, 'FAIL_CRITICA', 'una regla crítica sin datos no aprueba');
assert.equal(Q.gateBatch([{ id: 'x', evaluados: 10, conformes: 10, umbral: 95, criticidad: 'media' }]).estado, 'PASS');

// 5. Exactitud: un registro sin referencia no cuenta como incorrecto ni como correcto.
const soloSinReferencia = Q.evaluate(Q.DATA.lote.filter(r => ['C05', 'C08'].includes(r.customerID)));
assert.equal(soloSinReferencia.exactitud.verificables, 0);
assert.equal(soloSinReferencia.exactitud.indicador, null);
assert.equal(soloSinReferencia.exactitud.cobertura, 0);

console.log('c03-motor: motor = referencia independiente; límites y reglas críticas correctos');
