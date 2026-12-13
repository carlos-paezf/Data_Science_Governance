/*
 * Repaso global de la asignatura. Genérico: lee curso.js, curso-repaso.js (datos del repaso a nivel de
 * curso) y los datos de las clases publicadas; no contiene contenido de ninguna clase concreta.
 * Las preguntas son las del banco formativo de cada clase (no se duplican) y cada intento se registra en
 * el progreso local de su propia clase, de modo que los estados de las clases siguen siendo independientes.
 */
(async function () {
  'use strict';
  const el = (tag, text, className) => { const n = document.createElement(tag); if (text != null) n.textContent = text; if (className) n.className = className; return n; };
  const link = (text, href) => { const a = el('a', text); a.href = href; return a; };
  const course = window.AcademicCourse;
  const review = window.AcademicReview;
  const date = iso => new Date(`${iso}T12:00:00`).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });
  const status = document.getElementById('status');

  // Perfil ligero para el mapa y los esenciales; el banco de preguntas se carga después (sección 5).
  const loaded = await AcademicLoader.loadPublished('', { profile: 'repaso' }).catch(error => ({ classes: [], failures: [error.message] }));
  if (loaded.failures && loaded.failures.length) status.textContent = `Algunos datos no se pudieron cargar: ${loaded.failures.join('; ')}.`;
  const byId = new Map(loaded.classes.map(c => [c.id, c]));
  // Catálogo global de conceptos: cada concepto se define una sola vez en alguna clase.
  const concepts = new Map();
  loaded.classes.forEach(c => (c.data.concepts || []).forEach(k => { if (!concepts.has(k.id)) concepts.set(k.id, { ...k, classId: c.id }); }));
  const conceptHref = id => `biblioteca/index.html?concepto=${encodeURIComponent(id)}`;
  const conceptLink = id => concepts.has(id) ? { href: conceptHref(id), label: concepts.get(id).name } : null;

  /* 1. Mapa de las cinco clases */
  const map = document.getElementById('mapa');
  const flow = el('ol', null, 'review-flow');
  course.classes.forEach(c => {
    const item = el('li', null, `review-node ${c.status}`);
    const info = review.classes[c.id] || {};
    item.append(el('span', `Clase ${c.id} · ${date(c.date)}`, 'review-node-meta'));
    const title = el('h3');
    if (c.status === 'published' && byId.has(c.id)) title.append(link(c.title, `#clase-${c.id}`)); else title.textContent = c.title;
    item.append(title);
    if (info.question) item.append(el('p', info.question, 'review-node-q'));
    if (c.status !== 'published') item.append(el('p', 'Planificada: sus recursos se enlazarán cuando se publique.', 'muted'));
    flow.append(item);
  });
  map.append(flow);

  /* 2. Resultados de aprendizaje */
  const outcomes = document.getElementById('resultados');
  const ol = el('ol', null, 'review-outcomes');
  review.outcomes.items.forEach(t => ol.append(el('li', t)));
  outcomes.append(ol, el('p', `Fuente: ${review.outcomes.source}`, 'muted'));

  /* 3. Relaciones transversales */
  const rel = document.getElementById('relaciones');
  review.relations.forEach(r => {
    const card = el('article', null, 'review-relation');
    card.append(el('h3', r.label), el('p', r.text));
    const chips = el('p', null, 'review-chips');
    r.concepts.forEach(id => { const c = conceptLink(id); if (c) chips.append(link(c.label, c.href)); });
    if (chips.children.length) card.append(chips);
    rel.append(card);
  });

  /* 4. Conceptos esenciales y accesos por clase */
  const perClass = document.getElementById('clases');
  course.classes.forEach(c => {
    const entry = byId.get(c.id);
    const info = review.classes[c.id] || { essentials: [], slides: [] };
    const section = el('section', null, 'review-class');
    section.id = `clase-${c.id}`;
    section.setAttribute('aria-labelledby', `titulo-clase-${c.id}`);
    const h = el('h3', `Clase ${c.id} · ${c.title}`);
    h.id = `titulo-clase-${c.id}`;
    section.append(h);
    if (!entry) {
      section.append(el('p', c.status === 'published' ? 'No se pudieron cargar los datos de esta clase.' : 'Clase planificada: sin recursos publicados todavía.', 'muted'));
      perClass.append(section);
      return;
    }
    const data = entry.data;
    const dl = el('dl', null, 'review-essentials');
    info.essentials.forEach(id => {
      const k = concepts.get(id);
      if (!k) return;
      const dt = el('dt'); dt.append(link(k.name, conceptHref(id)));
      dl.append(dt, el('dd', k.definition));
    });
    section.append(el('h4', 'Conceptos esenciales'), dl);
    const amp = el('ul', null, 'review-links');
    const slideById = new Map(data.slides.map(s => [s.id, s]));
    info.slides.forEach(id => {
      const s = slideById.get(id);
      if (!s) return;
      const li = el('li'); li.append(link(`Ampliación · ${s.title}`, `${c.base}presentacion.html?diapositiva=${encodeURIComponent(id)}&ampliacion=1`));
      amp.append(li);
    });
    const res = el('ul', null, 'review-links');
    [['Modo Estudio', `${c.base}presentacion.html?modo=estudio`], [`${data.guide.label} · PDF`, `${c.base}${data.guide.pdf}`], ['Laboratorio', `${c.base}${data.lab.href}`], ['Recursos de la clase', `${c.base}recursos/index.html`]]
      .forEach(([t, href]) => { const li = el('li'); li.append(link(t, href)); res.append(li); });
    section.append(el('h4', 'Ampliaciones clave'), amp, el('h4', 'Estudio, guía y laboratorio'), res);
    perClass.append(section);
  });

  /* 5. Preguntas formativas filtrables por clase y tema (banco existente) */
  const form = document.getElementById('filtros');
  const selClass = document.getElementById('f-clase');
  const selTopic = document.getElementById('f-tema');
  const selLimit = document.getElementById('f-cantidad');
  const quizStatus = document.getElementById('preguntas-estado');
  const holder = document.getElementById('preguntas');
  quizStatus.textContent = 'Cargando el banco de preguntas formativas…';
  const bank = await AcademicLoader.loadPublished('', { profile: 'preguntas' }).catch(error => ({ classes: [], failures: [error.message] }));
  if (bank.failures && bank.failures.length) status.textContent = `Algunos datos no se pudieron cargar: ${bank.failures.join('; ')}.`;
  // Solo las clases cuyo banco se cargó completo participan en la autoevaluación.
  const quizClasses = loaded.classes.filter(c => bank.classes.some(b => b.id === c.id) && Array.isArray(c.data.questions));
  quizClasses.forEach(c => selClass.append(new Option(`Clase ${c.id} · ${c.title}`, c.id)));
  const fillTopics = () => {
    selTopic.replaceChildren(new Option('Todos los temas', ''));
    const chosen = selClass.value ? [byId.get(selClass.value)] : quizClasses;
    chosen.forEach(c => c.data.topics.filter(t => c.data.questions.some(q => q.topic === t.id))
      .forEach(t => selTopic.append(new Option(selClass.value ? t.name : `${c.id} · ${t.name}`, `${c.id}:${t.id}`))));
  };
  const all = () => quizClasses.flatMap(c => c.data.questions.map(q => ({ ...q, classId: c.id })));
  const progressOf = new Map(quizClasses.map(c => [c.id, AcademicProgress.create(c.id)]));
  function show() {
    let qs = all();
    if (selClass.value) qs = qs.filter(q => q.classId === selClass.value);
    if (selTopic.value) { const [cid, tid] = selTopic.value.split(':'); qs = qs.filter(q => q.classId === cid && q.topic === tid); }
    const total = qs.length;
    const limit = Number(selLimit.value);
    if (limit > 0) qs = qs.slice(0, limit);
    quizStatus.textContent = total ? `Se muestran ${qs.length} de ${total} preguntas formativas.` : 'No hay preguntas para esta selección.';
    if (!qs.length) { AcademicQuiz.render(holder, []); return; } // también cancela lotes pendientes de un render anterior
    const byQuestion = new Map(qs.map(q => [q.id, q.classId]));
    AcademicQuiz.render(holder, qs, {
      onAttempt: (id, correct) => progressOf.get(byQuestion.get(id)).attempt(id, correct),
      conceptLink,
      history: id => progressOf.get(byQuestion.get(id)).history(id)
    });
  }
  selClass.addEventListener('change', () => { fillTopics(); show(); });
  [selTopic, selLimit].forEach(s => s.addEventListener('change', show));
  form.addEventListener('submit', e => { e.preventDefault(); show(); });
  const integr = document.getElementById('integradoras');
  integr.addEventListener('click', () => {
    const last = quizClasses.find(c => c.data.topics.some(t => t.id === 'repaso' && c.data.questions.some(q => q.topic === 'repaso')));
    if (!last) { quizStatus.textContent = 'Las preguntas integradoras se publican con la última clase.'; return; }
    selClass.value = last.id; fillTopics(); selTopic.value = `${last.id}:repaso`; selLimit.value = '0'; show();
    holder.scrollIntoView({ block: 'start' });
  });
  const params = new URLSearchParams(location.search);
  fillTopics();
  if (params.get('clase') && quizClasses.some(c => c.id === params.get('clase'))) { selClass.value = params.get('clase'); fillTopics(); }
  show();
  document.getElementById('evaluaciones').textContent = review.assessments;
  document.body.dataset.ready = 'true';
})();
