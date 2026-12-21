import fs from 'node:fs';
const ROOT = new URL('../../../', import.meta.url);
import p1 from './parte1.mjs'; import p2 from './parte2.mjs'; import p3 from './parte3.mjs';
const all = { ...p1, ...p2, ...p3 };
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
const cfg = fs.readFileSync(new URL('clases/04/config.js', ROOT), 'utf8');
const ids = [...cfg.matchAll(/\{ id: '([a-z0-9-]+)', topic:/g)].map(m => m[1]);
const miss = ids.filter(x => !all[x]), extra = Object.keys(all).filter(x => !ids.includes(x));
if (miss.length || extra.length) throw new Error('faltan ' + miss + ' sobran ' + extra);
let out = `/* Clase 04 · ampliaciones de las 27 diapositivas. Contrato: docs/fases/02/contratos.md §2.3. Plan: docs/fases/03c/plan-academico.md.
   Las cifras provienen del lote sintético (tests/fixtures/c04/dataset.json y expected.json). El código se ejecutó sobre ese lote
   (Python 3.13, pandas 2.3, SQLite 3.49, scikit-learn 1.8) y las salidas de cada bloque son las reales. Rotulado: «“Adquisición, gestión y gobernanza de datos”, p. N»
   solo con páginas del plan; «Elaboración didáctica» y «Profundización» para lo demás. Simulaciones pedagógicas, sin cifras universales de costo o latencia. */
AcademicRegistry.define('04', { expansions: {
`;
out += ids.map(id => {
  const e = all[id];
  let s = `  /* ---- ${ids.indexOf(id) + 1} */\n  '${id}': {\n    kind: '${e.kind}',\n    context: ${sq(e.context)},\n    concepts: [${e.concepts.map(c => "'" + c + "'").join(', ')}],\n`;
  if (e.guide) s += `    guide: { section: ${sq(e.guide.section)} },\n`;
  s += `    sections: {\n`;
  const ks = ['fundamentos', 'aplicacion', 'repaso'].filter(k => e.sections[k]);
  s += ks.map(k => `      ${k}: ${e.sections[k].length ? sec(e.sections[k], '    ') : '[]'}`).join(',\n');
  return s + '\n    }\n  }';
}).join(',\n\n');
out += '\n\n} });\n';
fs.writeFileSync(new URL('clases/04/ampliaciones.js', ROOT), out);
console.log('ok', ids.length, out.length);
