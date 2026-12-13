/*
 * Índice y búsqueda académica local. Sin servicios externos.
 * Normaliza mayúsculas, tildes y signos; usa alias y equivalencias español-inglés del catálogo.
 * Funciona en navegador y en Node (pruebas).
 */
(function (global) {
  'use strict';

  const normalize = value => String(value ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9ñ]+/g, ' ').trim();
  const STOPWORDS = new Set(['de', 'la', 'el', 'los', 'las', 'y', 'o', 'en', 'un', 'una', 'del', 'al', 'que', 'por', 'para', 'con', 'se', 'es', 'vs', 'the', 'of', 'and']);
  const TYPE_LABEL = { concept: 'Concepto', topic: 'Tema', slide: 'Ampliación', resource: 'Recurso', class: 'Clase' };

  function blocksText(sections = {}) {
    const parts = [];
    Object.values(sections).flat().forEach(b => {
      ['text', 'caption', 'explanation', 'prompt', 'answer', 'title', 'expression'].forEach(k => b[k] && parts.push(b[k]));
      (b.items || []).forEach(i => parts.push(typeof i === 'string' ? i : i.label));
      (b.steps || []).forEach(s => parts.push(s));
      (b.headers || []).forEach(h => parts.push(h));
      (b.rows || []).forEach(r => parts.push(r.join(' ')));
    });
    return parts.join(' ');
  }

  /**
   * Construye documentos indexables a partir de las clases publicadas.
   * @param {Array<{id,title,summary,base,data}>} classes  `data` es el registro de la clase.
   * @param {{ rootPath?: string }} options
   */
  function buildIndex(classes, { rootPath = '' } = {}) {
    const docs = [];
    classes.forEach(entry => {
      const data = entry.data;
      const base = rootPath + entry.base;
      const topicName = id => (data.topics.find(t => t.id === id) || {}).name || '';
      docs.push({ type: 'class', id: `clase-${entry.id}`, classId: entry.id, title: `Clase ${entry.id} · ${entry.title}`, summary: entry.summary, href: `${base}presentacion.html`, fields: { name: entry.title, body: `${data.title} ${entry.summary}` } });
      data.topics.forEach(t => {
        const study = (data.topicStudy || {})[t.id] || {};
        docs.push({ type: 'topic', id: t.id, classId: entry.id, topic: t.id, title: t.name, summary: study.intro || '', href: `${base}presentacion.html?modo=estudio&tema=${encodeURIComponent(t.id)}`, fields: { name: t.name, body: `${study.intro || ''} ${(study.objectives || []).join(' ')}` } });
      });
      (data.concepts || []).forEach(c => {
        docs.push({ type: 'concept', id: c.id, classId: entry.id, topic: c.topic, category: c.category, title: c.name, english: c.english, summary: c.definition, href: `${rootPath}biblioteca/index.html?concepto=${encodeURIComponent(c.id)}`, related: c.related || [], fields: { name: c.name, alias: [c.english, ...(c.aliases || [])].join(' | '), definition: c.definition, body: `${c.explanation} ${c.example}` } });
      });
      Object.entries(data.expansions || {}).forEach(([slideId, exp]) => {
        const slide = data.slides.find(s => s.id === slideId);
        const index = data.slides.indexOf(slide);
        const title = (slide && slide.title) || slideId;
        docs.push({ type: 'slide', id: slideId, classId: entry.id, topic: slide && slide.topic, title: `Diapositiva ${String(index + 1).padStart(2, '0')} · ${title}`, summary: exp.context, href: `${base}presentacion.html?diapositiva=${encodeURIComponent(slideId)}&ampliacion=1`, concepts: exp.concepts || [], fields: { name: title, definition: exp.context, body: blocksText(exp.sections) } });
      });
      (data.resources || []).forEach(r => {
        docs.push({ type: 'resource', id: r.id, classId: entry.id, category: r.category, title: r.name, summary: r.description, href: r.external ? r.href : base + r.href, external: Boolean(r.external), fields: { name: r.name, body: `${r.category} ${r.description}` } });
      });
    });
    docs.forEach(d => {
      d.norm = Object.fromEntries(Object.entries(d.fields).map(([k, v]) => [k, ` ${normalize(v)} `]));
      d.normWeighted = Object.entries(d.norm).map(([field, text]) => [text, WEIGHTS[field] || 1]); // precalculado (OPT-08)
      d.normTopic = normalize(topicLabel(classes, d));
    });
    return docs;
  }
  function topicLabel(classes, d) {
    const entry = classes.find(c => c.id === d.classId);
    const t = entry && d.topic && entry.data.topics.find(x => x.id === d.topic);
    return t ? t.name : '';
  }

  const WEIGHTS = { name: 12, alias: 9, definition: 4, body: 1 };
  const TYPE_BOOST = { concept: 1.3, topic: 1.15, slide: 1, resource: 1, class: 0.9 };

  /** Devuelve resultados ordenados por pertinencia. Todas las palabras deben aparecer en algún campo. */
  /** Términos significativos de una consulta: normalizados y sin palabras vacías. */
  function terms(query) { return normalize(query).split(' ').filter(w => w && !STOPWORDS.has(w)); }

  function search(docs, query, { classId = '', category = '', type = '', topic = '' } = {}) {
    const q = normalize(query);
    const words = terms(query);
    const filtered = docs.filter(d => (!classId || d.classId === classId) && (!category || d.category === category) && (!type || d.type === type) && (!topic || d.topic === topic));
    // Una consulta escrita sin términos significativos (solo palabras vacías o símbolos) no devuelve todo el catálogo.
    if (!words.length) return String(query || '').trim() ? [] : filtered.map(d => ({ doc: d, score: 0 }));
    const results = [];
    filtered.forEach(d => {
      let score = 0;
      for (const word of words) {
        let best = 0;
        for (const [text, weight] of d.normWeighted || Object.entries(d.norm).map(([f, t]) => [t, WEIGHTS[f] || 1])) {
          if (text.includes(` ${word} `)) best = Math.max(best, weight * 1.5);
          else if (text.includes(` ${word}`)) best = Math.max(best, weight * 1.2);
          else if (word.length >= 3 && text.includes(word)) best = Math.max(best, weight);
        }
        if (!best) return;
        score += best;
      }
      const name = d.norm.name.trim();
      if (name === q) score += 40;
      else if (name.startsWith(q)) score += 15;
      if ((d.norm.alias || '').includes(` ${q} `)) score += 20;
      results.push({ doc: d, score: score * (TYPE_BOOST[d.type] || 1) });
    });
    return results.sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title, 'es'));
  }

  global.AcademicSearch = { normalize, terms, buildIndex, search, TYPE_LABEL };
})(typeof window !== 'undefined' ? window : globalThis);
