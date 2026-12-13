/* Página de progreso: estado por clase y por tema; reinicio por clase o global. */
(async function () {
  'use strict';
  const el = (tag, text, className) => { const n = document.createElement(tag); if (text != null) n.textContent = text; if (className) n.className = className; return n; };
  const link = (text, href) => { const a = el('a', text); a.href = href; return a; };
  const status = document.getElementById('status');
  const container = document.getElementById('classes');
  const loaded = await AcademicLoader.loadPublished('', { profile: 'progreso' }).catch(error => ({ classes: [], failures: [error.message] }));
  if (loaded.failures && loaded.failures.length) {
    const notice = el('p', `No se pudieron cargar algunos datos de clases: ${loaded.failures.join('; ')}`, 'notice');
    notice.setAttribute('role', 'alert');
    status.before(notice);
  }
  if (!AcademicProgress.browserStorage()) status.textContent = 'El almacenamiento local no está disponible (modo privado o bloqueado). El progreso no puede conservarse en este navegador.';

  function render() {
    container.replaceChildren();
    loaded.classes.forEach(entry => {
      const data = entry.data;
      const progress = AcademicProgress.create(entry.id);
      const state = progress.snapshot();
      const questions = data.questions || [];
      const quiz = progress.summary(questions.map(q => q.id));
      const studied = data.topics.filter(t => state.studied.includes(t.id)).length;
      const section = el('section', null, 'progress-class');
      section.id = `progreso-${entry.id}`;
      section.append(el('h2', `Clase ${entry.id} · ${entry.title}`));
      section.append(el('p', `${studied} de ${data.topics.length} temas marcados como estudiados · ${state.visited.length} visitados · ${quiz.attempted} de ${questions.length} preguntas intentadas (${quiz.lastCorrect} con último intento correcto).`, 'muted'));
      const meter = el('div', null, 'meter');
      meter.setAttribute('role', 'progressbar');
      meter.setAttribute('aria-label', `Temas estudiados de la clase ${entry.id}`);
      meter.setAttribute('aria-valuemin', '0');
      meter.setAttribute('aria-valuemax', String(data.topics.length));
      meter.setAttribute('aria-valuenow', String(studied));
      const fill = el('span');
      fill.style.width = `${data.topics.length ? studied / data.topics.length * 100 : 0}%`;
      meter.append(fill);
      section.append(meter);

      const wrap = el('div', null, 'table-wrap');
      const table = el('table', null, 'topic-table');
      const head = el('thead');
      const hr = el('tr');
      ['Tema', 'Estado', 'Autoevaluación', ''].forEach(h => { const th = el('th', h); th.scope = 'col'; hr.append(th); });
      head.append(hr);
      const body = el('tbody');
      data.topics.forEach(t => {
        const s = state.studied.includes(t.id) ? 'estudiado' : state.visited.includes(t.id) ? 'visitado' : 'pendiente';
        const ids = questions.filter(q => q.topic === t.id).map(q => q.id);
        const sum = progress.summary(ids);
        const tr = el('tr');
        const th = el('th', t.name); th.scope = 'row';
        tr.append(th, el('td'), el('td', ids.length ? `${sum.attempted}/${ids.length} intentadas · ${sum.lastCorrect} correctas` : 'Sin preguntas'), el('td'));
        tr.children[1].append(el('span', s, `state state-${s}`));
        tr.children[3].append(link('Estudiar', `${entry.base}presentacion.html?modo=estudio&tema=${encodeURIComponent(t.id)}`));
        body.append(tr);
      });
      table.append(head, body);
      wrap.append(table);
      section.append(wrap);

      const actions = el('div', null, 'actions');
      const resume = data.topics.find(t => t.id === state.lastTopic);
      if (resume) actions.append(link(`Retomar «${resume.name}»`, `${entry.base}presentacion.html?modo=estudio&tema=${encodeURIComponent(resume.id)}`));
      const reset = el('button', `Reiniciar progreso de la Clase ${entry.id}`, 'danger');
      reset.type = 'button';
      reset.onclick = () => {
        if (!window.confirm(`¿Reiniciar el progreso local de la Clase ${entry.id}? Se borran visitas, temas estudiados e intentos de esta clase.`)) return;
        progress.reset();
        render();
        status.textContent = `Se reinició el progreso de la Clase ${entry.id}.`;
      };
      actions.append(reset);
      section.append(actions);
      container.append(section);
    });
  }

  document.getElementById('reset-all').onclick = () => {
    if (!window.confirm('¿Reiniciar el progreso local de todas las clases publicadas?')) return;
    loaded.classes.forEach(entry => AcademicProgress.create(entry.id).reset());
    render();
    status.textContent = 'Se reinició el progreso de todas las clases.';
  };
  render();
  document.body.dataset.ready = 'true';
})();
