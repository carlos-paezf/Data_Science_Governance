/*
 * Portal: cronograma, clases y accesos generados desde curso.js.
 * Las clases planificadas se muestran sin enlaces hasta que sus recursos estén publicados.
 */
(async function () {
  'use strict';
  const el = (tag, text, className) => { const n = document.createElement(tag); if (text != null) n.textContent = text; if (className) n.className = className; return n; };
  const link = (text, href) => { const a = el('a', text); a.href = href; return a; };
  const course = window.AcademicCourse;
  const date = iso => new Date(`${iso}T12:00:00`).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });

  const schedule = document.getElementById('schedule');
  course.classes.forEach(c => { const s = el('span'); s.append(el('b', date(c.date)), document.createTextNode(`Clase ${c.id}`)); schedule.append(s); });
  document.getElementById('assessments').textContent = course.assessments;

  const loaded = await AcademicLoader.loadPublished('', { profile: 'portal' }).catch(() => ({ classes: [] }));
  const container = document.getElementById('classes');
  course.classes.forEach(c => {
    const article = el('article', null, `class ${c.status}`);
    article.id = `clase-${c.id}`;
    const body = el('div');
    article.append(el('div', c.id, 'num'), body);
    body.append(el('small', `${c.status === 'published' ? 'DISPONIBLE' : 'PLANIFICADA'} · ${date(c.date).toUpperCase()}`), el('h2', c.title), el('p', c.summary, 'muted'));
    const entry = loaded.classes.find(x => x.id === c.id);
    if (c.status === 'published' && entry) {
      const data = entry.data;
      const progress = AcademicProgress.create(c.id);
      const state = progress.snapshot();
      const studied = data.topics.filter(t => state.studied.includes(t.id)).length;
      const resume = data.topics.find(t => t.id === state.lastTopic);
      const status = el('p', `Progreso local: ${studied} de ${data.topics.length} temas estudiados.`, 'class-progress');
      status.id = `progress-${c.id}`;
      if (!progress.available()) status.textContent += ' El almacenamiento local no está disponible en este navegador.';
      body.append(status);
      const links = el('div', null, 'links');
      links.append(
        link('Modo Presentación', `${c.base}presentacion.html`),
        link(resume ? `Modo Estudio · retomar «${resume.name}»` : 'Modo Estudio', `${c.base}presentacion.html?modo=estudio${resume ? `&tema=${encodeURIComponent(resume.id)}` : ''}`),
        link(`${data.guide.label} · PDF`, `${c.base}${data.guide.pdf}`),
        link('Laboratorio', `${c.base}${data.lab.href}`),
        link('Recursos', `${c.base}recursos/index.html`),
        link('Biblioteca de la clase', `biblioteca/index.html?clase=${encodeURIComponent(c.id)}`)
      );
      body.append(links);
    } else if (c.status === 'published') {
      body.append(el('p', 'No se pudieron cargar los datos de esta clase.', 'notice'));
    }
    container.append(article);
  });
  document.body.dataset.ready = 'true';
})();
