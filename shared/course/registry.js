/*
 * Registro académico compartido.
 * Cada clase declara sus datos mediante AcademicRegistry.define(classId, parte).
 * El registro no contiene información de ninguna clase: solo combina, valida y consulta.
 * Funciona como script clásico (file:// y GitHub Pages) y en Node para pruebas.
 */
(function (global) {
  'use strict';

  const classes = new Map();
  const conflicts = new Map(); // classId -> ['clave: id duplicado x']
  const MAP_KEYS = ['expansions', 'topicStudy'];
  const LIST_KEYS = ['concepts', 'questions', 'topics', 'slides', 'resources'];

  /**
   * Une listas sin duplicar. Un elemento idéntico a uno ya registrado con el mismo `id` es una reejecución
   * de la misma parte y se ignora; uno distinto con el mismo `id` se conserva (como antes) y se anota en
   * `conflicts`, que `validate()` informa como error. Así una carga repetida no duplica conceptos,
   * preguntas, temas, diapositivas ni recursos, y un id duplicado de verdad sigue siendo visible.
   */
  function mergeList(current, incoming, key, conflicts) {
    const out = current.slice();
    const byId = new Map(out.filter(x => x && x.id != null).map(x => [x.id, JSON.stringify(x)]));
    for (const item of incoming) {
      const id = item && item.id;
      if (id != null && byId.has(id)) {
        if (byId.get(id) === JSON.stringify(item)) continue;
        conflicts.push(`${key}: id duplicado ${id}`);
      } else if (id != null) byId.set(id, JSON.stringify(item));
      out.push(item);
    }
    return out;
  }

  function define(classId, part) {
    if (typeof classId !== 'string' || !/^[a-z0-9-]+$/i.test(classId)) throw new Error(`Identificador de clase inválido: ${classId}`);
    const current = classes.get(classId) || { id: classId };
    for (const [key, value] of Object.entries(part || {})) {
      if (MAP_KEYS.includes(key)) current[key] = { ...(current[key] || {}), ...value };
      else if (LIST_KEYS.includes(key)) current[key] = mergeList(current[key] || [], value, key, (conflicts.get(classId) || conflicts.set(classId, []).get(classId)));
      else current[key] = value;
    }
    classes.set(classId, current);
    return current;
  }

  const get = classId => classes.get(classId) || null;
  const all = () => [...classes.values()];
  const clear = () => { classes.clear(); conflicts.clear(); };

  const BLOCK_TYPES = ['p', 'h', 'list', 'table', 'code', 'flow', 'callout', 'question', 'references', 'formula'];
  const SECTION_KEYS = ['fundamentos', 'aplicacion', 'repaso'];
  const DIFFICULTIES = ['basica', 'intermedia', 'avanzada'];
  const QUESTION_TYPES = ['conceptual', 'aplicacion', 'codigo', 'resultados', 'arquitectura', 'caso'];

  /** Valida una clase registrada. Devuelve una lista de errores legibles; vacía si es válida. */
  function validate(data, { conceptIndex } = {}) {
    const errors = [];
    const fail = message => errors.push(`[clase ${data.id}] ${message}`);
    const topicIds = new Set((data.topics || []).map(t => t.id));
    const slideIds = new Set((data.slides || []).map(s => s.id));
    const ownConcepts = new Set((data.concepts || []).map(c => c.id));
    const knownConcept = id => ownConcepts.has(id) || Boolean(conceptIndex && conceptIndex.has(id));

    (conflicts.get(data.id) || []).forEach(fail);
    if (!data.title) fail('falta title');
    if (!Number.isFinite(data.presentationMinutes) || data.presentationMinutes <= 0) fail('presentationMinutes inválido');
    if (!topicIds.size) fail('no declara temas');
    (data.topics || []).forEach(t => {
      if (!t.name || !Number.isFinite(t.minutes) || t.minutes <= 0) fail(`tema ${t.id}: nombre o duración inválidos`);
    });
    if (new Set((data.topics || []).map(t => t.id)).size !== (data.topics || []).length) fail('identificadores de tema repetidos');
    const topicMinutes = (data.topics || []).reduce((sum, t) => sum + (Number(t.minutes) || 0), 0);
    if (topicMinutes !== data.presentationMinutes) fail(`la suma de minutos de los temas (${topicMinutes}) difiere de presentationMinutes (${data.presentationMinutes})`);
    if (data.session != null) {
      const s = data.session;
      const parts = ['ingreso', 'contenido', 'pausa', 'contingencia', 'cierre'];
      if (parts.some(k => !Number.isFinite(s[k]) || s[k] < 0)) fail('session: se esperan minutos de ingreso, contenido, pausa, contingencia y cierre');
      else if (s.contenido + s.pausa !== data.presentationMinutes) fail(`session: contenido + pausa (${s.contenido + s.pausa}) difiere de presentationMinutes (${data.presentationMinutes})`);
    }
    (data.slides || []).forEach(s => { if (!topicIds.has(s.topic)) fail(`diapositiva ${s.id}: tema desconocido ${s.topic}`); });
    if (slideIds.size !== (data.slides || []).length) fail('identificadores de diapositiva repetidos');

    const seenConcepts = new Set();
    (data.concepts || []).forEach(c => {
      if (seenConcepts.has(c.id)) fail(`concepto repetido ${c.id}`);
      seenConcepts.add(c.id);
      ['name', 'category', 'definition', 'explanation', 'example'].forEach(k => { if (!c[k]) fail(`concepto ${c.id}: falta ${k}`); });
      if (c.topic && !topicIds.has(c.topic)) fail(`concepto ${c.id}: tema desconocido ${c.topic}`);
      (c.related || []).forEach(r => { if (!knownConcept(r)) fail(`concepto ${c.id}: relacionado inexistente ${r}`); });
      (c.slides || []).forEach(s => { if (!slideIds.has(s)) fail(`concepto ${c.id}: diapositiva inexistente ${s}`); });
    });

    for (const [slideId, exp] of Object.entries(data.expansions || {})) {
      if (!slideIds.has(slideId)) fail(`ampliación para diapositiva inexistente ${slideId}`);
      if (!['academic', 'administrative'].includes(exp.kind)) fail(`ampliación ${slideId}: kind inválido`);
      if (!exp.context) fail(`ampliación ${slideId}: falta context`);
      const sections = exp.sections || {};
      Object.keys(sections).forEach(k => { if (!SECTION_KEYS.includes(k)) fail(`ampliación ${slideId}: sección desconocida ${k}`); });
      if (!sections.fundamentos || !sections.fundamentos.length) fail(`ampliación ${slideId}: falta fundamentos`);
      Object.entries(sections).forEach(([name, blocks]) => blocks.forEach((b, i) => {
        const where = `ampliación ${slideId}.${name}[${i}]`;
        if (!BLOCK_TYPES.includes(b.type)) return fail(`${where}: tipo de bloque desconocido ${b.type}`);
        if (['p', 'h'].includes(b.type) && !b.text) fail(`${where}: falta text`);
        if (b.type === 'list' && !(b.items || []).length) fail(`${where}: lista vacía`);
        if (b.type === 'table' && (!(b.headers || []).length || !(b.rows || []).length || b.rows.some(r => r.length !== b.headers.length))) fail(`${where}: tabla inconsistente`);
        if (b.type === 'code' && (!b.language || !b.source || !b.explanation)) fail(`${where}: código requiere language, source y explanation`);
        if (b.type === 'flow' && (b.steps || []).length < 2) fail(`${where}: flujo requiere al menos dos pasos`);
        if (b.type === 'callout' && (!['info', 'warning', 'error', 'tip'].includes(b.tone) || !b.text)) fail(`${where}: callout inválido`);
        if (b.type === 'question' && (!b.prompt || !b.answer)) fail(`${where}: pregunta requiere prompt y answer`);
        if (b.type === 'references' && !(b.items || []).length) fail(`${where}: referencias vacías`);
        if (b.type === 'formula' && (!b.expression || !b.explanation)) fail(`${where}: fórmula requiere expression y explanation`);
      }));
      if (exp.kind === 'academic' && !(sections.repaso || []).some(b => b.type === 'question')) fail(`ampliación ${slideId}: una ampliación académica requiere al menos una pregunta de repaso`);
      (exp.concepts || []).forEach(id => { if (!knownConcept(id)) fail(`ampliación ${slideId}: concepto inexistente ${id}`); });
    }
    if (data.expansions) slideIds.forEach(id => { if (!data.expansions[id]) fail(`falta ampliación de la diapositiva ${id}`); });

    const seenQuestions = new Set();
    (data.questions || []).forEach(q => {
      const where = `pregunta ${q.id}`;
      if (seenQuestions.has(q.id)) fail(`${where}: identificador repetido`);
      seenQuestions.add(q.id);
      if (!topicIds.has(q.topic)) fail(`${where}: tema desconocido`);
      if (!DIFFICULTIES.includes(q.difficulty)) fail(`${where}: dificultad inválida`);
      if (!QUESTION_TYPES.includes(q.type)) fail(`${where}: tipo inválido`);
      if (!q.prompt || !q.justification) fail(`${where}: falta prompt o justification`);
      if (!Array.isArray(q.options) || q.options.length < 3) fail(`${where}: requiere al menos tres opciones`);
      else {
        if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) fail(`${where}: respuesta fuera de rango`);
        q.options.forEach((o, i) => { if (!o.text || !o.feedback) fail(`${where}: opción ${i} sin text o feedback`); });
      }
      if (!knownConcept(q.concept)) fail(`${where}: concepto inexistente ${q.concept}`);
      if (q.slide && !slideIds.has(q.slide)) fail(`${where}: diapositiva inexistente ${q.slide}`);
      if (q.code && (!q.code.language || !q.code.source)) fail(`${where}: código incompleto`);
    });
    return errors;
  }

  global.AcademicRegistry = { define, get, all, clear, validate, BLOCK_TYPES, SECTION_KEYS, DIFFICULTIES, QUESTION_TYPES };
})(typeof window !== 'undefined' ? window : globalThis);
