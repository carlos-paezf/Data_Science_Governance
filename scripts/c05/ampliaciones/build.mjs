// Genera clases/05/ampliaciones.js y clases/05/temas.js. Determinista: mismo resultado en cada ejecución.
// Uso: node scripts/c05/ampliaciones/build.mjs   (ALLOW_PARTIAL=1 permite construir con partes incompletas durante el desarrollo)
import fs from 'node:fs';
import { USED } from './helpers.mjs';
import './afirmaciones.mjs';           // aserciones: si los datos dejan de respaldar el relato, el generador falla
import temas from './temas.mjs';
import p1 from './parte1.mjs';
import p2 from './parte2.mjs';
import p3 from './parte3.mjs';
import p4 from './parte4.mjs';

const ROOT = new URL('../../../', import.meta.url);
const all = { ...p1, ...p2, ...p3, ...p4 };
const sq = s => "'" + s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n') + "'";
const tl = s => '`' + s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${') + '`';
const arr = a => '[' + a.map(x => Array.isArray(x) ? arr(x) : sq(x)).join(', ') + ']';
function block(b, ind) {
  const i = ind + '  ';
  switch (b.type) {
    case 'p': case 'h': return `{ type: '${b.type}', text: ${sq(b.text)} }`;
    case 'list': return `{ type: 'list', ${b.ordered ? 'ordered: true, ' : ''}items: [\n${b.items.map(x => i + '  ' + sq(x)).join(',\n')}\n${i}] }`;
    case 'table': return `{ type: 'table', caption: ${sq(b.caption)}, headers: ${arr(b.headers)}, rows: [\n${b.rows.map(r => i + '  ' + arr(r)).join(',\n')}\n${i}] }`;
    case 'flow': return `{ type: 'flow', caption: ${sq(b.caption)}, steps: ${arr(b.steps)} }`;
    case 'callout': return `{ type: 'callout', tone: '${b.tone}', title: ${sq(b.title)}, text: ${sq(b.text)} }`;
    case 'question': return `{ type: 'question', prompt: ${sq(b.prompt)}, answer: ${sq(b.answer)} }`;
    case 'formula': return `{ type: 'formula', expression: ${sq(b.expression)}, explanation: ${sq(b.explanation)} }`;
    case 'references': return `{ type: 'references', items: [\n${b.items.map(x => i + '  { label: ' + sq(x.label) + ' }').join(',\n')}\n${i}] }`;
    case 'code': return `{ type: 'code', language: '${b.language}', source: ${tl(b.source)}, explanation: ${sq(b.explanation)}${b.output ? ', output: ' + tl(b.output) : ''} }`;
  }
  throw new Error('bloque ' + b.type);
}
const sec = (bs, ind) => '[\n' + bs.map(b => ind + '    ' + block(b, ind + '    ')).join(',\n') + '\n' + ind + '  ]';

const cfg = fs.readFileSync(new URL('clases/05/config.js', ROOT), 'utf8');
const ids = [...cfg.matchAll(/\{ id: '([a-z0-9-]+)', topic:/g)].map(m => m[1]);
const miss = ids.filter(x => !all[x]), extra = Object.keys(all).filter(x => !ids.includes(x));
if ((miss.length && !process.env.ALLOW_PARTIAL) || extra.length) throw new Error('faltan ' + miss + ' sobran ' + extra);
const presentes = ids.filter(x => all[x]);

let out = `/* Clase 05 · ampliaciones de las ${ids.length} diapositivas. Contrato: docs/fases/02/contratos.md §2.3. Plan: docs/fases/03d/plan-academico.md. Generado: no editar a mano.
   Generador: scripts/c05/ampliaciones/build.mjs. Todas las cifras de experimentos, anomalías, monitoreo, cadena de hashes y adquisición se insertan desde
   tests/fixtures/c05/expected.json (referencia independiente), dataset.json y experimentos.json; ninguna se escribe a mano. El código se ejecutó sobre esos archivos
   (Python 3.13, pandas 2.3, scikit-learn 1.8) y las salidas de cada bloque son las reales. Los resultados de scikit-learn y de Isolation Forest que muestran las
   simulaciones están precalculados. Rotulado: «“Adquisición, gestión y gobernanza de datos”, p. N» solo con páginas del plan; «Elaboración didáctica» y «Profundización» para lo demás. */
AcademicRegistry.define('05', { expansions: {
`;
out += presentes.map(id => {
  const e = all[id];
  let s = `  /* ---- ${ids.indexOf(id) + 1} */\n  '${id}': {\n    kind: '${e.kind}',\n    context: ${sq(e.context)},\n    concepts: [${e.concepts.map(c => "'" + c + "'").join(', ')}],\n`;
  if (e.guide) s += `    guide: { section: ${sq(e.guide.section)} },\n`;
  s += `    sections: {\n`;
  const ks = ['fundamentos', 'aplicacion', 'repaso'].filter(k => e.sections[k]);
  s += ks.map(k => `      ${k}: ${e.sections[k].length ? sec(e.sections[k], '    ') : '[]'}`).join(',\n');
  return s + '\n    }\n  }';
}).join(',\n\n');
out += '\n\n} });\n';
fs.writeFileSync(new URL('clases/05/ampliaciones.js', ROOT), out);

// temas.js (estudio por tema)
const topicsBlock = cfg.slice(cfg.indexOf('topics:'), cfg.indexOf('slides:'));
const topicIds = [...topicsBlock.matchAll(/\{ id: '([a-z0-9-]+)', name:/g)].map(m => m[1]);
const tmiss = topicIds.filter(t => !temas[t]);
if (tmiss.length) throw new Error('temas sin estudio: ' + tmiss);
let t = `/* Clase 05 · estudio autónomo por tema (introducción y objetivos). Contrato: docs/fases/02/contratos.md §2.1 (topicStudy). Generado por scripts/c05/ampliaciones/build.mjs: no editar a mano. */
/* Caso sintético de un operador ficticio de telecomunicaciones (tests/fixtures/c05); las cifras provienen de tests/fixtures/c05/expected.json. Plan: docs/fases/03d/plan-academico.md */
AcademicRegistry.define('05', {
  topicStudy: {
`;
t += topicIds.map(id => {
  const x = temas[id];
  return `    ${/-/.test(id) ? sq(id) : id}: {\n      intro: ${sq(x.intro)},\n      objectives: [${x.objectives.length ? '\n' + x.objectives.map(o => '        ' + sq(o)).join(',\n') + '\n      ' : ''}]\n    }`;
}).join(',\n');
t += '\n  }\n});\n';
fs.writeFileSync(new URL('clases/05/temas.js', ROOT), t);

// Manifiesto de cifras insertadas (para el informe y para la prueba «cada cifra está en los JSON»)
const dir = new URL('tmp/c05/contenido-b/', ROOT);
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(new URL('cifras.json', dir), JSON.stringify(USED.map(({ kind, src, path, text }) => ({ kind, src, path, text })), null, 1));
console.log('ok', presentes.length + '/' + ids.length, 'ampliaciones', out.length, 'bytes;', topicIds.length, 'temas;', USED.length, 'cifras insertadas');
