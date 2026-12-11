(function (global) {
  'use strict';
  const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function search(concepts, query, classId, category, topicId = '') {
    const words = normalize(query).trim().split(/\s+/).filter(Boolean);
    return concepts.filter(item => (!classId || item.classId === classId) &&
      (!category || item.category === category) &&
      (!topicId || item.topicId === topicId || (item.kind === 'topic' && item.id === topicId)) &&
      words.every(word => normalize([item.name, item.english, item.category, item.classTitle, item.definition, item.explanation, item.example].join(' ')).includes(word)));
  }
  global.AcademicSearch = { search, normalize };
  if (!global.document) return;
  const document = global.document;
  const catalog = global.AcademicCatalog;
  const concepts = catalog.concepts;
  const form = document.getElementById('filters');
  const query = document.getElementById('query');
  const classFilter = document.getElementById('class-filter');
  const topicFilter = document.getElementById('topic-filter');
  const category = document.getElementById('category');
  const results = document.getElementById('results');
  const count = document.getElementById('result-count');
  const node = (tag, value, className) => {
    const item = document.createElement(tag);
    if (value) item.textContent = value;
    if (className) item.className = className;
    return item;
  };
  function option(select, value, label) {
    const item = node('option', label);
    item.value = value;
    select.append(item);
  }
  catalog.classes.forEach(item => option(classFilter, item.id, item.title));
  catalog.topics.forEach(item => option(topicFilter, item.id, item.name));
  [...new Set([...concepts, ...catalog.topics, ...catalog.resources].map(item => item.category))].sort().forEach(item => option(category, item, item));
  const requestedTopic = new URLSearchParams(location.search).get('tema');
  if (catalog.topics.some(item => item.id === requestedTopic)) topicFilter.value = requestedTopic;
  function render() {
    const glossary = location.hash === '#glosario';
    document.getElementById('library-view').setAttribute('aria-current', glossary ? 'false' : 'page');
    document.getElementById('glossary-view').setAttribute('aria-current', glossary ? 'page' : 'false');
    const found = search(glossary ? concepts : [...concepts, ...catalog.topics, ...catalog.resources], query.value, classFilter.value, category.value, topicFilter.value).sort((a,b) => a.name.localeCompare(b.name, 'es'));
    results.replaceChildren();
    count.textContent = found.length ? found.length + (found.length === 1 ? ' resultado encontrado' : ' resultados encontrados') : 'No se encontraron resultados. Prueba otra búsqueda o limpia los filtros.';
    found.forEach(item => {
      const article = node('article');
      article.id = 'concepto-' + item.id;
      article.append(node('h2', item.name), node('p', item.classTitle + ' · ' + item.category, 'meta'));
      if (item.english) article.append(node('p', 'En inglés: ' + item.english, 'meta'));
      article.append(node('p', item.definition));
      if (!glossary) {
        article.append(node('p', item.explanation), node('h3', 'Ejemplo'), node('p', item.example));
      }
      const related = item.related.map(id => concepts.find(concept => concept.id === id)).filter(Boolean);
      if (related.length) {
        article.append(node('h3', 'Conceptos relacionados'));
        const list = node('ul');
        related.forEach(concept => {
          const li = node('li');
          const link = node('a', concept.name);
          link.href = '?concepto=' + encodeURIComponent(concept.id) + (glossary ? '#glosario' : '#biblioteca');
          li.append(link); list.append(li);
        });
        article.append(list);
      }
      const source = node('a', item.kind === 'resource' ? 'Abrir recurso' : item.kind === 'topic' ? 'Estudiar este tema' : 'Consultar la guía de la clase');
      source.href = item.context;
      article.append(source);
      if (item.topicId) {
        const topic = catalog.topics.find(entry => entry.id === item.topicId && entry.classId === item.classId);
        if (topic) {
          const context = node('p');
          const link = node('a', 'Estudiar el tema: ' + topic.name);
          link.href = topic.context;
          context.append(link); article.append(context);
        }
      }
      results.append(article);
    });
  }
  form.addEventListener('input', render);
  form.addEventListener('reset', () => setTimeout(render, 0));
  form.addEventListener('submit', event => event.preventDefault());
  function showRequestedConcept() {
    let requested = new URLSearchParams(location.search).get('concepto');
    if (location.hash.startsWith('#concepto-')) {
      try { requested = decodeURIComponent(location.hash.slice('#concepto-'.length)); }
      catch (_) { requested = location.hash.slice('#concepto-'.length); }
    }
    if (requested) {
      const target = document.getElementById('concepto-' + requested);
      if (target) target.scrollIntoView();
      else if (concepts.some(item => item.id === requested)) count.textContent = 'El concepto solicitado está oculto por los filtros. Limpia los filtros para consultarlo.';
      else count.textContent = 'No se encontró el concepto solicitado. Puedes buscar otro término o limpiar los filtros.';
    }
  }
  global.addEventListener('hashchange', () => { render(); showRequestedConcept(); });
  render();
  showRequestedConcept();
})(window);
