import fs from 'node:fs';
import path from 'node:path';
const base = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const rd = f => fs.readFileSync(path.join(base, f), 'utf8').replace(/\r\n/g, '\n').replace(/\s+$/, '');
export const p = text => ({ type: 'p', text });
export const h = text => ({ type: 'h', text });
export const list = (items, ordered) => (ordered ? { type: 'list', ordered: true, items } : { type: 'list', items });
export const table = (caption, headers, rows) => ({ type: 'table', caption, headers, rows });
export const flow = (caption, steps) => ({ type: 'flow', caption, steps });
export const callout = (tone, title, text) => ({ type: 'callout', tone, title, text });
export const q = (prompt, answer) => ({ type: 'question', prompt, answer });
// En las referencias, la cita del libro de la asignatura se expande a su ficha completa con los autores.
export const LIBRO_REF = 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja';
export const refs = items => ({ type: 'references', items: items.map(label => ({ label: label.replace(/^«Adquisición, gestión y gobernanza de datos»/, LIBRO_REF) })) });
export const formula = (expression, explanation) => ({ type: 'formula', expression, explanation });
export function code(name, explanation, opts = {}) {
  const sql = fs.existsSync(path.join(base, 'snippets', name + '.sql'));
  const src = rd(`snippets/${name}.${sql ? 'sql' : 'py'}`);
  const out = fs.existsSync(path.join(base, 'out', name + '.txt')) ? rd(`out/${name}.txt`) : '';
  const b = { type: 'code', language: sql ? 'sql' : 'python', source: src, explanation };
  if (out && !opts.sinSalida) b.output = out;
  return b;
}
export const G = {
  g1: '01–02. De la calidad a la integración',
  g2: '03–04. Integración, consolidación y federación',
  g3: '05–08. Joins, cardinalidad y conflictos',
  g4: '09–11. Arquitecturas analíticas',
  g5: '12–13. Modelado dimensional y datos maestros',
  g6: '15–17. Laboratorio de integración, agregación y variables',
  g7: '18–20. Clasificación supervisada',
  g8: '21–22. Clustering con K-Means',
  g9: '23–25. Actividad 2.1 y cierre',
  g10: 'Contingencia: granularidad y Accuracy'
};
