/*
 * Biblioteca, buscador y glosario sobre el catálogo único de las clases publicadas.
 * Estado en la URL (q, clase, tema, categoria, tipo, concepto, termino) para enlaces profundos y recarga.
 */
(function (global) {
  'use strict';

  const $ = id => document.getElementById(id);
  const el = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const link = (text, href, className) => { const a = el('a', text, className); a.href = href; if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } return a; };
  const option = (select, value, label) => { const o = el('option', label); o.value = value; select.append(o); };
  const params = () => new URLSearchParams(location.search);
  function setParams(values) {
    const url = new URL(location.href);
    Object.entries(values).forEach(([k, v]) => v ? url.searchParams.set(k, v) : url.searchParams.delete(k));
    url.hash = '';
    history.replaceState(null, '', url);
  }

  async function load(rootPath, profile) {
    const loaded = await global.AcademicLoader.loadPublished(rootPath, { profile });
    const concepts = new Map();
    loaded.classes.forEach(c => (c.data.concepts || []).forEach(x => concepts.set(x.id, { ...x, classId: c.id, classTitle: c.title })));
    return { ...loaded, concepts };
  }
  /** Aviso persistente (no lo sobrescriben los mensajes de búsqueda) cuando faltan datos de alguna clase. */
  function failureNotice(failures, status) {
    if (!failures.length) return;
    const notice = el('p', `No se pudieron cargar algunos datos; los resultados pueden estar incompletos. ${failures.join('; ')}`, 'notice');
    notice.setAttribute('role', 'alert');
    status.before(notice);
  }
  const topicName = (classes, classId, topicId) => {
    const entry = classes.find(c => c.id === classId);
    return (entry && (entry.data.topics.find(t => t.id === topicId) || {}).name) || '';
  };

  /* ===================== Biblioteca y buscador ===================== */
  async function mountLibrary({ rootPath = '../' } = {}) {
    const status = $('status');
    const results = $('results');
    const detail = $('detail');
    const form = $('filters');
    const fields = { q: $('q'), clase: $('clase'), tema: $('tema'), categoria: $('categoria'), tipo: $('tipo') };
    // Compatibilidad: biblioteca/index.html#glosario y #concepto-<id> de la versión anterior.
    if (location.hash === '#glosario') { location.replace('glosario.html'); return; }
    let legacyConcept = null;
    if (location.hash.startsWith('#concepto-')) {
      try { legacyConcept = decodeURIComponent(location.hash.slice(10)); } catch (_) { legacyConcept = location.hash.slice(10); }
    }

    let data;
    try { data = await load(rootPath, 'biblioteca'); }
    catch (error) { status.textContent = `No se pudo cargar la biblioteca: ${error.message}`; return; }
    const { classes, concepts } = data;
    const index = global.AcademicSearch.buildIndex(classes, { rootPath });
    const { TYPE_LABEL } = global.AcademicSearch;

    classes.forEach(c => option(fields.clase, c.id, `Clase ${c.id} · ${c.title}`));
    [...new Set(index.filter(d => d.category).map(d => d.category))].sort((a, b) => a.localeCompare(b, 'es')).forEach(c => option(fields.categoria, c, c));
    Object.entries(TYPE_LABEL).forEach(([k, v]) => option(fields.tipo, k, v));
    function fillTopics() {
      const keep = fields.tema.value;
      fields.tema.replaceChildren();
      option(fields.tema, '', 'Todos');
      classes.filter(c => !fields.clase.value || c.id === fields.clase.value).forEach(c => c.data.topics.forEach(t => option(fields.tema, t.id, classes.length > 1 ? `${c.id} · ${t.name}` : t.name)));
      fields.tema.value = [...fields.tema.options].some(o => o.value === keep) ? keep : '';
    }

    const p = params();
    fields.clase.value = classes.some(c => c.id === p.get('clase')) ? p.get('clase') : '';
    fillTopics();
    fields.q.value = p.get('q') || '';
    ['tema', 'categoria', 'tipo'].forEach(k => {
      const v = p.get(k);
      if (v && [...fields[k].options].some(o => o.value === v)) fields[k].value = v;
    });
    const invalidFilters = ['clase', 'tema', 'categoria', 'tipo'].filter(k => p.get(k) && fields[k].value !== p.get(k));

    function card(doc) {
      const article = el('article', null, `result type-${doc.type}`);
      const head = el('p', null, 'result-meta');
      head.append(el('span', TYPE_LABEL[doc.type], 'badge'), document.createTextNode(` Clase ${doc.classId}${doc.topic ? ' · ' + topicName(classes, doc.classId, doc.topic) : ''}${doc.category ? ' · ' + doc.category : ''}`));
      const title = el('h3');
      if (doc.type === 'concept') {
        const a = link(doc.title, `?concepto=${encodeURIComponent(doc.id)}`);
        a.onclick = event => { event.preventDefault(); showConcept(doc.id, true); };
        title.append(a);
        if (doc.english) title.append(el('span', ` · ${doc.english}`, 'english'));
      } else title.append(link(doc.title, doc.href));
      article.append(head, title);
      if (doc.summary) article.append(el('p', doc.summary));
      return article;
    }

    const PAGE = 40;
    // Mientras se escribe, los resultados se actualizan en cada frame, pero el anuncio de estado (aria-live) y la
    // URL se confirman 300 ms después de la última pulsación: menos anuncios para lectores de pantalla y menos
    // llamadas a history.replaceState (revisión adversarial B4). Fuera de la escritura se confirman al instante.
    let commitTimer = 0;
    const commit = (typing, fn) => { clearTimeout(commitTimer); if (typing) commitTimer = setTimeout(fn, 300); else fn(); };
    function render(typing) {
      typing = typing === true;
      const query = fields.q.value.trim();
      const filters = { classId: fields.clase.value, topic: fields.tema.value, category: fields.categoria.value, type: fields.tipo.value };
      const urlValues = { q: query, clase: filters.classId, tema: filters.topic, categoria: filters.category, tipo: filters.type, concepto: params().get('concepto') };
      const announce = text => commit(typing, () => { setParams(urlValues); status.textContent = text; });
      const found = global.AcademicSearch.search(index, query, filters);
      results.replaceChildren();
      const active = query || Object.values(filters).some(Boolean);
      if (!found.length) {
        announce(query && !global.AcademicSearch.terms(query).length
          ? `La consulta «${query}» no contiene términos de búsqueda (solo palabras vacías o símbolos). Escribe un concepto, por ejemplo «latencia».`
          : 'No hay resultados para esta búsqueda y estos filtros. Prueba con un sinónimo, el término en inglés o limpia los filtros.');
        const empty = el('div', null, 'empty');
        const clear = el('button', 'Limpiar búsqueda y filtros');
        clear.type = 'button';
        clear.onclick = () => form.reset();
        empty.append(el('p', 'Sugerencias: «latencia», «nulos», «API», «warehouse», «data contract».'), clear);
        results.append(empty);
        return;
      }
      announce(active
        ? `${found.length} ${found.length === 1 ? 'resultado' : 'resultados'}${query ? ` para «${query}»` : ''}.`
        : `${found.length} elementos publicados. Escribe para buscar o explora por clase y tema.`);
      if (query) {
        // Renderizado progresivo (OPT-08): primeras PAGE tarjetas y un botón para ver el resto; ningún
        // resultado se pierde y el recuento total se anuncia en el estado.
        const list = el('div', null, 'result-list');
        results.append(list);
        let shown = 0;
        const more = el('button', null, 'more-results');
        more.type = 'button';
        const appendPage = () => {
          const frag = document.createDocumentFragment();
          const next = found.slice(shown, shown + PAGE);
          next.forEach(r => frag.append(card(r.doc)));
          list.append(frag);
          shown += next.length;
          if (shown < found.length) more.textContent = `Mostrar ${Math.min(PAGE, found.length - shown)} resultados más (${shown} de ${found.length} visibles)`;
          else more.remove();
          return next.length;
        };
        more.onclick = () => {
          const first = shown;
          appendPage();
          const target = list.children[first]?.querySelector('a, button');
          if (target) target.focus();
        };
        appendPage();
        if (shown < found.length) results.append(more);
      } else {
        // Navegación sin consulta: clase → tema → elementos.
        classes.filter(c => !filters.classId || c.id === filters.classId).forEach(c => {
          const byClass = found.filter(r => r.doc.classId === c.id);
          if (!byClass.length) return;
          const section = el('section', null, 'group');
          section.append(el('h2', `Clase ${c.id} · ${c.title}`));
          const general = byClass.filter(r => !r.doc.topic);
          c.data.topics.forEach(t => {
            const items = byClass.filter(r => r.doc.topic === t.id && r.doc.type !== 'topic');
            const topicDoc = byClass.find(r => r.doc.type === 'topic' && r.doc.id === t.id);
            if (!items.length && !topicDoc) return;
            const sub = el('section', null, 'subgroup');
            const h = el('h3');
            h.append(link(t.name, `${rootPath}${c.base}presentacion.html?modo=estudio&tema=${encodeURIComponent(t.id)}`));
            sub.append(h);
            const list = el('div', null, 'result-list compact');
            items.sort((a, b) => a.doc.type.localeCompare(b.doc.type) || a.doc.title.localeCompare(b.doc.title, 'es')).forEach(r => list.append(card(r.doc)));
            sub.append(list);
            section.append(sub);
          });
          if (general.length) {
            const sub = el('section', null, 'subgroup');
            sub.append(el('h3', 'Clase y recursos'));
            const list = el('div', null, 'result-list compact');
            general.forEach(r => list.append(card(r.doc)));
            sub.append(list);
            section.append(sub);
          }
          results.append(section);
        });
      }
    }

    function showConcept(id, focus) {
      const concept = concepts.get(id);
      setParams({ concepto: concept ? id : id });
      detail.hidden = false;
      detail.replaceChildren();
      if (!concept) {
        detail.append(el('h2', 'Concepto no encontrado', null), el('p', `No existe un concepto publicado con el identificador «${id}». Usa el buscador o el glosario.`));
        detail.firstChild.id = 'detail-title';
        detail.classList.add('missing');
        return;
      }
      detail.classList.remove('missing');
      const entry = classes.find(c => c.id === concept.classId);
      const base = rootPath + entry.base;
      const close = el('button', 'Cerrar ficha', 'detail-close');
      close.type = 'button';
      close.onclick = () => { detail.hidden = true; setParams({ concepto: '' }); fields.q.focus(); };
      const h = el('h2', concept.name);
      h.id = 'detail-title';
      h.tabIndex = -1;
      const meta = el('p', `Clase ${concept.classId} · ${topicName(classes, concept.classId, concept.topic)} · ${concept.category}`, 'result-meta');
      detail.append(close, meta, h);
      if (concept.english) detail.append(el('p', `En inglés: ${concept.english}`, 'english-line'));
      if ((concept.aliases || []).length) detail.append(el('p', `También: ${concept.aliases.join(', ')}`, 'aliases'));
      const dl = el('dl', null, 'concept-fields');
      [['Definición', concept.definition], ['Explicación', concept.explanation], ['Ejemplo', concept.example]].forEach(([k, v]) => dl.append(el('dt', k), el('dd', v)));
      detail.append(dl);
      const related = (concept.related || []).map(r => concepts.get(r)).filter(Boolean);
      if (related.length) {
        const box = el('section', null, 'related');
        box.append(el('h3', 'Conceptos relacionados'));
        const list = el('ul');
        related.forEach(r => {
          const li = el('li');
          const a = link(r.name, `?concepto=${encodeURIComponent(r.id)}`);
          a.onclick = event => { event.preventDefault(); showConcept(r.id, true); };
          li.append(a, document.createTextNode(` — ${r.definition}`));
          list.append(li);
        });
        box.append(list);
        detail.append(box);
      }
      const context = el('section', null, 'context');
      context.append(el('h3', 'Contexto académico'));
      const list = el('ul');
      const study = el('li');
      study.append(link(`Estudiar el tema «${topicName(classes, concept.classId, concept.topic)}»`, `${base}presentacion.html?modo=estudio&tema=${encodeURIComponent(concept.topic)}`));
      list.append(study);
      (concept.slides || []).forEach(slideId => {
        const slide = entry.data.slides.find(s => s.id === slideId);
        const n = entry.data.slides.indexOf(slide) + 1;
        const li = el('li');
        li.append(link(`Ampliación · Diapositiva ${String(n).padStart(2, '0')}: ${slide.title}`, `${base}presentacion.html?diapositiva=${encodeURIComponent(slideId)}&ampliacion=1`));
        list.append(li);
      });
      if (concept.guideSection) {
        const page = (entry.data.guidePages || {})[concept.guideSection];
        const li = el('li');
        li.append(link(`Guía de repaso y apoyo · ${concept.guideSection}`, `${base}${entry.data.guide.pdf}${page ? '#page=' + page : ''}`));
        list.append(li);
      }
      const gl = el('li');
      gl.append(link('Ver en el glosario', `glosario.html?termino=${encodeURIComponent(concept.id)}`));
      list.append(gl);
      context.append(list);
      detail.append(context);
      if ((concept.references || []).length) {
        const refs = el('section', null, 'references');
        refs.append(el('h3', 'Referencias'));
        const rl = el('ul');
        concept.references.forEach(r => { const li = el('li'); li.append(r.href ? link(r.label, r.href) : document.createTextNode(r.label)); rl.append(li); });
        refs.append(rl);
        detail.append(refs);
      }
      if (focus) { detail.scrollIntoView({ block: 'start' }); h.focus({ preventScroll: true }); }
    }

    // Un render por frame mientras se escribe (sin espera fija): la búsqueda cuesta pocos milisegundos.
    let frame = 0;
    fields.q.addEventListener('input', () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; render(true); }); });
    fields.clase.addEventListener('change', () => { fillTopics(); render(); });
    ['tema', 'categoria', 'tipo'].forEach(k => fields[k].addEventListener('change', () => render()));
    form.addEventListener('submit', event => { event.preventDefault(); render(); });
    form.addEventListener('reset', () => setTimeout(() => { fillTopics(); detail.hidden = true; setParams({ concepto: '' }); render(); fields.q.focus(); }, 0));

    failureNotice(data.failures, status);
    render();
    if (invalidFilters.length) status.textContent += ` Se ignoraron filtros desconocidos: ${invalidFilters.join(', ')}.`;
    const requested = params().get('concepto') || legacyConcept;
    if (requested) showConcept(requested, true);
    document.body.dataset.ready = 'true';
  }

  /* ===================== Glosario ===================== */
  async function mountGlossary({ rootPath = '../' } = {}) {
    const status = $('status');
    const list = $('glossary');
    const term = $('term');
    const classSelect = $('clase');
    const form = $('glossary-filter');
    let data;
    try { data = await load(rootPath, 'glosario'); }
    catch (error) { status.textContent = `No se pudo cargar el glosario: ${error.message}`; return; }
    const { classes, concepts } = data;
    classes.forEach(c => option(classSelect, c.id, `Clase ${c.id} · ${c.title}`));
    const norm = global.AcademicSearch.normalize;
    const all = [...concepts.values()].sort((a, b) => a.name.localeCompare(b.name, 'es'));
    const p = params();
    term.value = p.get('q') || '';
    if (classes.some(c => c.id === p.get('clase'))) classSelect.value = p.get('clase');

    function render() {
      const q = norm(term.value);
      const found = all.filter(c => (!classSelect.value || c.classId === classSelect.value) &&
        (!q || norm([c.name, c.english, ...(c.aliases || [])].join(' ')).includes(q)));
      setParams({ q: term.value.trim(), clase: classSelect.value, termino: params().get('termino') });
      list.replaceChildren();
      const letters = $('letters');
      letters.replaceChildren();
      const seen = new Set();
      found.forEach(c => {
        const letter = norm(c.name).charAt(0).toUpperCase();
        const dt = el('dt');
        dt.id = `termino-${c.id}`;
        if (!seen.has(letter)) {
          seen.add(letter);
          dt.dataset.letter = letter;
          const a = link(letter, `#${dt.id}`);
          letters.append(a);
        }
        const name = el('span', c.name, 'term-name');
        dt.append(name);
        if (c.english) dt.append(el('span', ` · ${c.english}`, 'english'));
        const dd = el('dd');
        dd.append(el('p', c.definition));
        const related = (c.related || []).map(r => concepts.get(r)).filter(Boolean);
        if (related.length) {
          const rel = el('p', null, 'related-line');
          rel.append(el('span', 'Relacionados: '));
          related.forEach((r, i) => {
            const a = link(r.name, `?termino=${encodeURIComponent(r.id)}`);
            a.onclick = event => { event.preventDefault(); focusTerm(r.id); };
            rel.append(a);
            if (i < related.length - 1) rel.append(document.createTextNode(' · '));
          });
          dd.append(rel);
        }
        const ctx = el('p', null, 'context-line');
        ctx.append(
          link('Ficha completa', `index.html?concepto=${encodeURIComponent(c.id)}`),
          document.createTextNode(' · '),
          link(`Clase ${c.classId} · ${topicName(classes, c.classId, c.topic)}`, `${rootPath}${classes.find(x => x.id === c.classId).base}presentacion.html?modo=estudio&tema=${encodeURIComponent(c.topic)}`)
        );
        dd.append(ctx);
        list.append(dt, dd);
      });
      status.textContent = found.length ? `${found.length} ${found.length === 1 ? 'término' : 'términos'}.` : 'Ningún término coincide. Prueba en inglés o en español, o limpia el filtro.';
    }

    function focusTerm(id) {
      if (!concepts.has(id)) { status.textContent = `No existe el término «${id}» en el glosario publicado.`; return; }
      if (!document.getElementById(`termino-${id}`)) { term.value = ''; classSelect.value = ''; render(); }
      setParams({ termino: id });
      list.querySelectorAll('.highlight').forEach(n => n.classList.remove('highlight'));
      const dt = document.getElementById(`termino-${id}`);
      dt.classList.add('highlight');
      dt.nextElementSibling.classList.add('highlight');
      dt.tabIndex = -1;
      dt.scrollIntoView({ block: 'center' });
      dt.focus({ preventScroll: true });
    }

    term.addEventListener('input', render);
    classSelect.addEventListener('change', render);
    form.addEventListener('submit', event => event.preventDefault());
    form.addEventListener('reset', () => setTimeout(() => { render(); term.focus(); }, 0));
    failureNotice(data.failures, status);
    render();
    const requested = p.get('termino');
    if (requested) focusTerm(requested);
    document.body.dataset.ready = 'true';
  }

  global.AcademicLibrary = { mountLibrary, mountGlossary };
})(window);
