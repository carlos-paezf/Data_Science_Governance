// Genera clases/05/preguntas.js desde banco.mjs. Reparte la posición de la respuesta correcta en bloques de permutaciones de 0..3 (equilibrio garantizado).
import { writeFileSync } from 'node:fs';
import { BANCO } from './banco.mjs';
import { AJUSTES } from './ajustes.mjs';
const OUT = new URL('../../../clases/05/preguntas.js', import.meta.url);
// Permutaciones fijas (sin aleatoriedad) para que el reparto sea reproducible.
const PERMS = [[1,3,0,2],[2,0,3,1],[3,1,2,0],[0,2,1,3],[2,3,1,0],[0,1,3,2],[3,0,1,2],[1,2,0,3],[3,2,0,1],[1,0,2,3],[0,3,2,1],[2,1,3,0],[1,3,2,0],[3,0,2,1],[2,0,1,3],[0,2,3,1]];
const positions = [];
for (let i = 0; i < BANCO.length; i += 4) {
  const perm = PERMS[(i / 4) % PERMS.length];
  for (let j = 0; j < 4 && i + j < BANCO.length; j++) positions.push(perm[j]);
}
const items = BANCO.map((row, i) => {
  const [id, topic, slide, difficulty, type, concept, prompt, correct0, wrongs0, justification, code] = row;
  const aj = AJUSTES[id] || {};
  const correct = [aj.c || correct0[0], correct0[1]];
  const wrongs = wrongs0.map(([t, f], k) => [(aj.w && aj.w[k]) || t, f]);
  if (wrongs.length !== 3) throw new Error(id + ': se esperan 3 distractores');
  const pos = positions[i];
  const options = wrongs.map(([text, feedback]) => ({ text, feedback }));
  options.splice(pos, 0, { text: correct[0], feedback: correct[1] });
  const q = { id: 'c05-' + id, topic, slide, difficulty, type, prompt };
  if (code) q.code = code;
  q.options = options; q.answer = pos; q.justification = justification; q.concept = concept;
  return q;
});
const head = `/* Clase 05 · banco de preguntas formativas (no evaluativas). Contrato: docs/fases/02/contratos.md §2.4.
   Escenario sintético: operador ficticio de telecomunicaciones (cartera de clientes, facturación, lecturas de sensores y registro de decisiones).
   Ninguna pregunta cita resultados de los laboratorios (experimentos.json, expected.json): las cifras son autocontenidas y verificables a mano.
   No reproducen el cuestionario final oficial ni resuelven la Actividad 2.1; las dos preguntas del tema «actividad» son orientación sin criterios de rúbrica.
   Anomalía no es error confirmado; un hash prueba integridad frente a un valor previo, no veracidad; una cadena local no es una blockchain distribuida;
   la inmutabilidad es práctica y depende de supuestos; el data drift no implica degradación; los umbrales de PSI son convención;
   la accuracy de clasificación no es la exactitud de la Clase 03; la automatización determinista no es IA.
   Las preguntas del tema «repaso» integran las cinco clases. Isolation Forest, z-score, IQR, drift, PSI, KS, hashes y consenso son profundización. */
`;
const body = JSON.stringify(items, null, 2);
writeFileSync(OUT, head + "AcademicRegistry.define('05', { questions: " + body + ' });\n', 'utf8');
console.log('preguntas:', items.length);
