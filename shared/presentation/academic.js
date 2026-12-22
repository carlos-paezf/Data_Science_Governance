/*
 * Capa académica de una presentación: contadores, ampliaciones, modo Estudio,
 * progreso local y navegación profunda. Única inicialización: AcademicPresentation.mount().
 * Todos los datos provienen del registro de la clase (AcademicRegistry); aquí no hay contenido de ninguna clase.
 */
(function (global) {
  'use strict';

  const el = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const plain = html => String(html || '').replace(/<[^>]*>/g, ' ').replace(/&lt;br&gt;/g, ' ').replace(/\s+/g, ' ').trim();
  const pad = n => String(n).padStart(2, '0');
  const SECTIONS = [['fundamentos', 'Fundamentos'], ['aplicacion', 'Aplicación'], ['repaso', 'Repaso']];

  /** Milisegundos hasta que cambie el valor mostrado por formatTime (segundos truncados hacia cero).
   *  En un múltiplo exacto de 1000 (p. ej. al iniciar en 90:00) el texto cambia 1 ms después (89:59), y en 0 pasa
   *  a «−00:00»: se devuelve 1 para no saltarse ese segundo (revisión adversarial M1). */
  function msToNextChange(ms) {
    if (ms > 0) return ms % 1000 || 1;
    if (ms === 0) return 1;
    return 1000 - (Math.abs(ms) % 1000);
  }

  function formatTime(ms) {
    const negative = ms < 0;
    const seconds = Math.floor(Math.abs(ms) / 1000);
    return `${negative ? '−' : ''}${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
  }

  function mount({ classId, deck, rootPath = '../../' }) {
    const data = global.AcademicRegistry.get(classId);
    if (!data || !Array.isArray(data.topics) || !Array.isArray(data.slides)) {
      // Faltan datos de la clase: las diapositivas siguen navegables y se avisa en lugar de fallar en silencio.
      const notice = document.createElement('p');
      notice.className = 'academic-load-error';
      notice.setAttribute('role', 'alert');
      notice.textContent = `No se pudieron cargar los datos académicos de la clase ${classId}. Las diapositivas funcionan, pero ampliaciones, modo Estudio y contadores no están disponibles. Recarga la página.`;
      document.body.append(notice);
      return null;
    }
    const topics = new Map(data.topics.map(t => [t.id, t]));
    const slides = data.slides;
    const slideIndex = new Map(slides.map((s, i) => [s.id, i]));
    const concepts = new Map((data.concepts || []).map(c => [c.id, c]));
    const study = data.topicStudy || {};
    const expansions = data.expansions || {};
    const questions = data.questions || [];
    if (slides.length !== deck.slides.length) console.error(`[clase ${classId}] la configuración declara ${slides.length} diapositivas y el documento contiene ${deck.slides.length}.`);

    const progress = global.AcademicProgress.create(classId);
    const libraryHref = conceptId => `${rootPath}biblioteca/index.html?concepto=${encodeURIComponent(conceptId)}`;
    const conceptLink = id => concepts.has(id) ? { href: libraryHref(id), label: concepts.get(id).name } : null;
    const guideHref = section => {
      const page = section && data.guidePages ? data.guidePages[section] : null;
      return data.guide.pdf + (page ? `#page=${page}` : '');
    };
    const slideTitle = i => plain(deck.slides[i]?.dataset.title);
    const topicOfSlide = i => slides[i]?.topic;

    /* ---------------- Contadores ---------------- */
    const presentationTimer = new global.AcademicTimer({ classId, topicId: 'presentacion', durationMs: data.presentationMinutes * 60000 });
    const topicTimers = new Map(data.topics.map(t => [t.id, new global.AcademicTimer({ classId, topicId: t.id, durationMs: t.minutes * 60000 })]));
    let activeTopic = topicOfSlide(0);
    // Refrescar la página reinicia todos los contadores y los deja detenidos; la duración configurada se conserva.
    // Llegar por un enlace o volver con el historial no es refrescar: ahí se mantiene el tiempo guardado.
    const [navigation] = global.performance.getEntriesByType('navigation');
    if (navigation && navigation.type === 'reload') [presentationTimer, ...topicTimers.values()].forEach(timer => timer.reset());

    const hud = el('div', null, 'v3-timers');
    const hudPresentation = el('button');
    const hudTopic = el('button');
    hudPresentation.type = hudTopic.type = 'button';
    hudPresentation.setAttribute('aria-label', 'Contadores de clase (T)');
    hudTopic.setAttribute('aria-label', 'Contadores de clase (T)');
    hud.append(hudPresentation, hudTopic);
    deck.stage.append(hud);
    // Nodos persistentes del HUD: se reescriben solo cuando cambia el texto mostrado (OPT-06).
    const hudParts = [hudPresentation, hudTopic].map(button => {
      const small = el('small');
      const text = document.createTextNode('');
      button.append(small, text);
      return { button, small, text };
    });
    const setText = (node, value) => { if (node.textContent !== value) node.textContent = value; };
    const drawers = new Set();
    const visibleTimers = new Set(); // contadores mostrados en el diálogo, además de los del HUD
    let refreshHandle = null;
    function drawHud() {
      [[presentationTimer, 'PRESENTACIÓN'], [topicTimers.get(activeTopic), topics.get(activeTopic).name.toUpperCase()]].forEach(([timer, label], i) => {
        const ms = timer.remaining();
        const part = hudParts[i];
        setText(part.small, label);
        setText(part.text, formatTime(ms));
        part.button.classList.toggle('overtime', ms < 0);
      });
      drawers.forEach(draw => draw());
    }
    /*
     * Representación eficiente: sin refresco periódico. Si algún contador visible está en marcha y la pestaña
     * está visible, se programa un único temporizador hasta el siguiente cambio de segundo. Ocultar la
     * pestaña solo suspende la representación: el tiempo académico sigue calculándose desde el reloj real
     * (AcademicTimer) y se reconcilia al volver.
     */
    function refresh() {
      drawHud();
      clearTimeout(refreshHandle);
      refreshHandle = null;
      if (document.hidden) return;
      const shown = [presentationTimer, topicTimers.get(activeTopic), ...visibleTimers];
      const running = shown.filter(t => t.snapshot().running);
      if (!running.length) return;
      const delay = Math.min(...running.map(t => msToNextChange(t.remaining())));
      refreshHandle = setTimeout(refresh, delay + 5);
    }
    document.addEventListener('visibilitychange', refresh);

    const timerDialog = deck.createDialog({ id: 'timerDialog', label: 'Contadores de clase', className: 'timer-panel' });
    function timerRow(label, timer, hint) {
      const row = el('section', null, 'timer-row');
      const display = el('p', null, 'timer-display');
      display.setAttribute('role', 'timer');
      const actions = el('div', null, 'timer-actions');
      const start = el('button', null, 'primary');
      const reset = el('button', 'Reiniciar');
      const config = el('div', null, 'timer-config');
      const inputId = `duration-${timer.key.replace(/[^a-z0-9]/gi, '-')}`;
      const label2 = el('label', 'Duración (minutos)');
      label2.htmlFor = inputId;
      const input = el('input');
      Object.assign(input, { id: inputId, type: 'number', min: '1', max: '240', step: '1', value: String(timer.state.durationMs / 60000) });
      const apply = el('button', 'Aplicar y reiniciar');
      const error = el('p', null, 'timer-error');
      error.setAttribute('aria-live', 'polite');
      [start, reset, apply].forEach(b => { b.type = 'button'; });
      const draw = () => {
        const ms = timer.remaining();
        display.textContent = formatTime(ms);
        display.classList.toggle('overtime', ms < 0);
        start.textContent = timer.snapshot().running ? 'Pausar' : (timer.remaining() === timer.state.durationMs ? 'Iniciar' : 'Continuar');
      };
      start.onclick = () => { timer.snapshot().running ? timer.pause() : timer.start(); refresh(); };
      reset.onclick = () => { timer.reset(); refresh(); };
      apply.onclick = () => {
        const minutes = Number(input.value);
        if (!Number.isInteger(minutes) || minutes < 1 || minutes > 240) { error.textContent = 'Introduce un número entero entre 1 y 240.'; return; }
        error.textContent = '';
        timer.reset(minutes * 60000);
        refresh();
      };
      drawers.add(draw);
      visibleTimers.add(timer);
      draw();
      actions.append(start, reset);
      config.append(label2, input, apply);
      row.append(el('h3', label), display, actions, config, error);
      if (hint) row.append(el('p', hint, 'timer-hint'));
      return row;
    }
    function openTimers() {
      drawers.clear();
      visibleTimers.clear();
      const head = el('div', null, 'modal-head');
      const close = el('button', 'Cerrar ✕');
      close.type = 'button';
      close.onclick = () => deck.closeDialog(timerDialog.dialog);
      head.append(el('h2', 'Contadores de clase'), close);
      timerDialog.panel.replaceChildren(
        head,
        timerRow('Presentación', presentationTimer, `Presupuesto total de ${data.presentationMinutes} min.${data.session ? ` Sesión de ${Object.values(data.session).reduce((a, b) => a + b, 0)} min: ${data.session.ingreso} de ingreso, ${data.session.contenido} de contenido, ${data.session.pausa} de pausa, ${data.session.contingencia} de contingencia y ${data.session.cierre} de cierre.` : ''} El valor negativo indica tiempo excedido.`),
        timerRow(`Tema: ${topics.get(activeTopic).name}`, topicTimers.get(activeTopic), 'Cada tema conserva su propio contador: se inicia o reanuda al entrar en el tema y se pausa al salir. Solo avanza uno a la vez.')
      );
      deck.openDialog(timerDialog.dialog, { initialFocus: close, returnFocus: hudPresentation, onClose: () => { drawers.clear(); visibleTimers.clear(); refresh(); } });
      refresh();
    }
    hudPresentation.onclick = hudTopic.onclick = openTimers;
    deck.shortcut('t', openTimers);

    /*
     * Control automático por tema: un solo contador de tema avanza a la vez y el cambio no requiere pausar
     * ni iniciar a mano. Al pasar a otro tema se pausa el que se deja y se inicia (primera visita) o se
     * reanuda (desde donde quedó) el del nuevo tema. El primer cambio de diapositiva de la sesión inicia el
     * tema actual si su contador está intacto. Abrir la página o restaurar un enlace profundo no inicia
     * nada. Los controles manuales siguen disponibles: una pausa manual se respeta hasta el siguiente cambio
     * de tema. El contador de la presentación sigue siendo manual.
     */
    let autoStarted = false;
    const pristine = timer => { const s = timer.snapshot(); return !s.running && s.remainingMs === s.durationMs; };
    function enterTopic(id) {
      topicTimers.forEach((timer, key) => { if (key !== id) timer.pause(); });
      topicTimers.get(id).start();
    }
    deck.onChange(i => {
      const next = topicOfSlide(i);
      const changed = Boolean(next) && next !== activeTopic;
      if (changed) {
        topicTimers.get(activeTopic).pause();
        activeTopic = next;
      }
      if (!restoring && next) {
        if (changed || (!autoStarted && pristine(topicTimers.get(activeTopic)))) enterTopic(activeTopic);
        autoStarted = true;
      }
      refresh();
      syncUrl();
    });

    /* ---------------- Ampliaciones ---------------- */
    const expansionDialog = deck.createDialog({ id: 'notes', label: 'Ampliación conceptual', className: 'expansion-panel' });
    let expansionIndex = 0;
    let expansionSection = null; // pestaña visible de la ampliación abierta; se refleja en ?seccion=
    function renderTabs(exp, container, initial) {
      const available = SECTIONS.filter(([key]) => (exp.sections[key] || []).length);
      const tablist = el('div', null, 'expansion-tabs');
      tablist.setAttribute('role', 'tablist');
      tablist.setAttribute('aria-label', 'Secciones de la ampliación');
      const panel = el('div', null, 'expansion-body');
      panel.id = 'expansion-panel';
      panel.setAttribute('role', 'tabpanel');
      panel.tabIndex = 0;
      const tabs = available.map(([key, label], i) => {
        const tab = el('button', label);
        tab.type = 'button';
        tab.id = `expansion-tab-${key}`;
        tab.setAttribute('role', 'tab');
        tab.setAttribute('aria-controls', panel.id);
        tab.dataset.section = key;
        tab.onclick = () => select(i);
        tab.onkeydown = event => {
          const keys = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: available.length - 1 };
          if (!(event.key in keys)) return;
          event.preventDefault();
          const target = (keys[event.key] + available.length) % available.length;
          select(target);
          tabs[target].focus();
        };
        tablist.append(tab);
        return tab;
      });
      function select(i) {
        tabs.forEach((tab, j) => {
          tab.setAttribute('aria-selected', String(i === j));
          tab.tabIndex = i === j ? 0 : -1;
        });
        panel.setAttribute('aria-labelledby', tabs[i].id);
        expansionSection = available[i][0];
        syncUrl();
        panel.replaceChildren(global.AcademicBlocks.render(exp.sections[available[i][0]]));
        panel.scrollTop = 0;
        // En pantallas estrechas desplaza todo el panel: al cambiar de pestaña, vuelve al inicio del contenido.
        const outer = panel.closest('.modal');
        if (outer && outer.scrollHeight > outer.clientHeight) {
          const offset = tablist.getBoundingClientRect().top - outer.getBoundingClientRect().top;
          if (offset < 0) outer.scrollTop += offset;
        }
      }
      const start = Math.max(0, available.findIndex(([key]) => key === initial));
      container.append(tablist, panel);
      select(start);
    }
    function conceptChips(ids) {
      const list = (ids || []).map(conceptLink).filter(Boolean);
      if (!list.length) return null;
      const box = el('p', null, 'concept-chips');
      box.append(el('span', 'Conceptos: ', 'chips-label'));
      list.forEach((link, i) => {
        const a = el('a', link.label);
        a.href = link.href;
        box.append(a);
        if (i < list.length - 1) box.append(document.createTextNode(' · '));
      });
      return box;
    }
    function showExpansion(index = deck.current(), section) {
      expansionIndex = index;
      expansionSection = null;
      const slide = slides[index];
      const exp = expansions[slide.id];
      const topic = topics.get(slide.topic);
      const panel = expansionDialog.panel;
      panel.replaceChildren();
      if (topic) progress.visit(topic.id);
      const head = el('header', null, 'expansion-head');
      const headText = el('div');
      headText.append(
        el('p', `Diapositiva ${pad(index + 1)} · ${topic ? topic.name : ''}`, 'expansion-meta'),
        el('h2', slideTitle(index))
      );
      const close = el('button', 'Cerrar ✕', 'expansion-close');
      close.type = 'button';
      close.onclick = () => deck.closeDialog(expansionDialog.dialog);
      head.append(headText, close);
      panel.append(head);
      if (!exp) {
        panel.append(el('p', 'Esta diapositiva no tiene ampliación publicada.', 'expansion-empty'));
      } else {
        headText.append(global.AcademicBlocks.inline(exp.context, 'p', 'expansion-context'));
        renderTabs(exp, panel, section);
      }
      const foot = el('footer', null, 'expansion-foot');
      const navBox = el('div', null, 'expansion-nav');
      const prev = el('button', '← Ampliación anterior');
      const next = el('button', 'Ampliación siguiente →');
      prev.type = next.type = 'button';
      prev.disabled = index === 0;
      next.disabled = index === slides.length - 1;
      prev.dataset.nav = 'prev';
      next.dataset.nav = 'next';
      // El render reemplaza los botones: se enfoca el equivalente del render nuevo (o su alterno si quedó deshabilitado).
      const move = (target, preferred, fallback) => {
        deck.go(target);
        showExpansion(target);
        const pick = name => expansionDialog.dialog.querySelector(`.expansion-nav [data-nav="${name}"]`);
        const button = pick(preferred);
        (button && !button.disabled ? button : pick(fallback))?.focus();
      };
      prev.onclick = () => move(index - 1, 'prev', 'next');
      next.onclick = () => move(index + 1, 'next', 'prev');
      navBox.append(prev, next);
      const links = el('div', null, 'expansion-links');
      const studyButton = el('button', 'Estudiar este tema');
      studyButton.type = 'button';
      studyButton.onclick = () => { deck.closeDialog(expansionDialog.dialog); openStudy(slide.topic, slide.id); };
      const guide = el('a', exp?.guide?.section ? `Guía · ${exp.guide.section}` : data.guide.label);
      guide.href = guideHref(exp?.guide?.section);
      guide.target = '_blank';
      guide.rel = 'noopener';
      links.append(studyButton, guide);
      const chips = exp ? conceptChips(exp.concepts) : null;
      if (chips) foot.append(chips);
      foot.append(navBox, links);
      panel.append(foot);
      if (deck.topDialog() !== expansionDialog.dialog) deck.openDialog(expansionDialog.dialog, { initialFocus: close, onClose: syncUrl, returnFocus: noteButton });
      syncUrl();
    }
    const noteButton = deck.addNavButton('Ampliar', { id: 'noteBtn', title: 'N · Ampliar explicación', onClick: () => showExpansion() });
    deck.shortcut('n', () => showExpansion());

    /* ---------------- Modo Estudio ---------------- */
    const view = el('section', null, 'study-view');
    view.hidden = true;
    view.setAttribute('role', 'dialog');
    view.setAttribute('aria-modal', 'true');
    view.setAttribute('aria-label', `${data.shortTitle} · modo Estudio`);
    const shell = el('div', null, 'study-shell');
    const head = el('header', null, 'study-head');
    const headTitle = el('div');
    const summary = el('p', null, 'study-summary');
    summary.setAttribute('aria-live', 'polite');
    headTitle.append(el('h1', `${data.shortTitle} · ${data.title}`), summary);
    const exit = el('button', 'Volver a la presentación');
    exit.type = 'button';
    exit.onclick = () => deck.closeDialog(view);
    head.append(headTitle, exit);
    const nav = el('nav', null, 'study-nav');
    nav.setAttribute('aria-label', 'Temas de la clase');
    const content = el('article', null, 'study-content');
    content.tabIndex = -1;
    shell.append(head, nav, content);
    view.append(shell);
    document.body.append(view);
    let studyTopic = null;

    function drawSummary() {
      const state = progress.snapshot();
      const studied = data.topics.filter(t => state.studied.includes(t.id)).length;
      const quiz = progress.summary(questions.map(q => q.id));
      summary.textContent = `${studied} de ${data.topics.length} temas marcados como estudiados · ${quiz.attempted} de ${questions.length} preguntas intentadas` +
        (progress.available() ? '' : ' · El almacenamiento local no está disponible: el progreso no se conservará al cerrar.');
      [...nav.querySelectorAll('button')].forEach(button => {
        const id = button.dataset.topic;
        const status = state.studied.includes(id) ? 'estudiado' : state.visited.includes(id) ? 'visitado' : 'pendiente';
        button.dataset.status = status;
        button.querySelector('.topic-status').textContent = status;
        button.setAttribute('aria-current', String(id === studyTopic));
      });
    }
    data.topics.forEach(topic => {
      const button = el('button');
      button.type = 'button';
      button.dataset.topic = topic.id;
      button.append(el('span', topic.name, 'topic-name'), el('span', null, 'topic-status'));
      button.onclick = () => renderStudy(topic.id);
      nav.append(button);
    });
    progress.onChange(drawSummary);

    function renderStudy(topicId, focusSlide) {
      studyTopic = topicId;
      const topic = topics.get(topicId);
      progress.visit(topicId);
      const info = study[topicId] || {};
      const topicSlides = slides.map((s, i) => ({ ...s, index: i })).filter(s => s.topic === topicId);
      content.replaceChildren();
      content.append(el('p', `Tema · ${topic.minutes} min en clase`, 'expansion-meta'), el('h2', topic.name));
      if (info.intro) content.append(global.AcademicBlocks.inline(info.intro, 'p', 'study-intro'));
      if ((info.objectives || []).length) {
        const box = el('section', null, 'study-objectives');
        box.append(el('h3', 'Al terminar podrás'));
        const list = el('ul');
        info.objectives.forEach(o => list.append(global.AcademicBlocks.inline(o, 'li')));
        box.append(list);
        content.append(box);
      }
      const mark = el('button', null, 'study-mark');
      mark.type = 'button';
      const drawMark = () => {
        const done = progress.snapshot().studied.includes(topicId);
        mark.textContent = done ? '✓ Tema marcado como estudiado' : 'Marcar tema como estudiado';
        mark.setAttribute('aria-pressed', String(done));
      };
      mark.onclick = () => { progress.study(topicId, !progress.snapshot().studied.includes(topicId)); drawMark(); };
      drawMark();

      const toc = el('nav', null, 'study-toc');
      toc.setAttribute('aria-label', 'Contenido del tema');
      const tocList = el('ol');
      toc.append(tocList);
      content.append(toc);

      topicSlides.forEach(slide => {
        const exp = expansions[slide.id];
        const section = el('section', null, 'study-slide');
        section.id = `estudio-${slide.id}`;
        const h = el('h3', `Diapositiva ${pad(slide.index + 1)} · ${slideTitle(slide.index)}`);
        section.append(h);
        const tocItem = el('li');
        const tocLink = el('a', `${pad(slide.index + 1)} · ${slideTitle(slide.index)}`);
        tocLink.href = `#${section.id}`;
        tocLink.onclick = event => { event.preventDefault(); section.scrollIntoView({ block: 'start' }); h.tabIndex = -1; h.focus({ preventScroll: true }); };
        tocItem.append(tocLink);
        tocList.append(tocItem);
        if (exp) {
          section.append(global.AcademicBlocks.inline(exp.context, 'p', 'study-context'));
          SECTIONS.forEach(([key, label]) => {
            if (!(exp.sections[key] || []).length) return;
            const part = el('div', null, `study-part part-${key}`);
            part.append(el('h4', label, 'study-part-title'), global.AcademicBlocks.render(exp.sections[key]));
            section.append(part);
          });
          const links = el('p', null, 'study-slide-links');
          const toSlide = el('button', 'Ver diapositiva');
          toSlide.type = 'button';
          toSlide.onclick = () => { deck.closeDialog(view); deck.go(slide.index); };
          const guide = el('a', exp.guide?.section ? `Guía · ${exp.guide.section}` : data.guide.label);
          guide.href = guideHref(exp.guide?.section);
          guide.target = '_blank';
          guide.rel = 'noopener';
          links.append(toSlide, guide);
          section.append(links);
        }
        content.append(section);
      });

      const topicConcepts = (data.concepts || []).filter(c => c.topic === topicId);
      if (topicConcepts.length) {
        const box = el('section', null, 'study-concepts');
        box.id = 'estudio-conceptos';
        box.append(el('h3', 'Conceptos del tema'));
        const list = el('dl');
        topicConcepts.forEach(c => {
          const dt = el('dt');
          const a = el('a', c.name);
          a.href = libraryHref(c.id);
          dt.append(a);
          if (c.english) dt.append(el('span', ` · ${c.english}`, 'english'));
          list.append(dt, global.AcademicBlocks.inline(c.definition, 'dd'));
        });
        box.append(list);
        content.append(box);
        const item = el('li');
        const a = el('a', 'Conceptos del tema');
        a.href = '#estudio-conceptos';
        a.onclick = event => { event.preventDefault(); box.scrollIntoView({ block: 'start' }); };
        item.append(a);
        tocList.append(item);
      }

      const topicQuestions = questions.filter(q => q.topic === topicId);
      const quizBox = el('section', null, 'study-quiz');
      quizBox.id = 'estudio-autoevaluacion';
      quizBox.append(el('h3', 'Autoevaluación formativa'));
      if (topicQuestions.length) {
        quizBox.append(el('p', 'Preguntas de práctica sin calificación. Puedes repetirlas; cada intento queda registrado solo en este navegador.', 'muted'));
        const holder = el('div');
        quizBox.append(holder);
        global.AcademicQuiz.render(holder, topicQuestions, {
          onAttempt: (id, correct) => progress.attempt(id, correct),
          conceptLink,
          history: id => progress.history(id)
        });
        const item = el('li');
        const a = el('a', 'Autoevaluación');
        a.href = '#estudio-autoevaluacion';
        a.onclick = event => { event.preventDefault(); quizBox.scrollIntoView({ block: 'start' }); };
        item.append(a);
        tocList.append(item);
      } else quizBox.append(el('p', 'Este bloque no es evaluable: no tiene preguntas formativas.', 'muted'));
      content.append(quizBox);

      const actions = el('div', null, 'study-actions');
      const guide = el('a', `${data.guide.label} · PDF`);
      guide.href = data.guide.pdf;
      guide.target = '_blank';
      guide.rel = 'noopener';
      const lab = el('a', data.lab.label);
      lab.href = data.lab.href;
      const library = el('a', 'Biblioteca y glosario');
      library.href = `${rootPath}biblioteca/index.html?clase=${encodeURIComponent(classId)}&tema=${encodeURIComponent(topicId)}`;
      actions.append(mark, guide, lab, library);
      content.append(actions);

      drawSummary();
      syncUrl();
      const target = focusSlide && content.querySelector(`#estudio-${CSS.escape(focusSlide)}`);
      if (target) target.scrollIntoView({ block: 'start' });
      else content.scrollTop = 0;
    }

    function openStudy(topicId, focusSlide) {
      const id = topics.has(topicId) ? topicId : activeTopic;
      document.body.classList.add('study-open');
      if (deck.topDialog() !== view) deck.openDialog(view, { initialFocus: exit, returnFocus: studyButtonNav, onClose: () => { document.body.classList.remove('study-open'); studyTopic = null; syncUrl(); } });
      renderStudy(id, focusSlide);
    }
    const studyButtonNav = deck.addNavButton('Modo Estudio', {
      id: 'studyBtn',
      title: 'E · Modo Estudio del tema actual',
      onClick: () => openStudy(activeTopic)
    });
    deck.shortcut('e', () => openStudy(activeTopic));

    /* ---------------- URL y navegación profunda ---------------- */
    let restoring = true;
    function syncUrl() {
      if (restoring) return;
      const url = new URL(location.href);
      ['diapositiva', 'ampliacion', 'seccion', 'modo', 'tema'].forEach(k => url.searchParams.delete(k));
      const top = deck.topDialog();
      if (top === view && studyTopic) {
        url.searchParams.set('modo', 'estudio');
        url.searchParams.set('tema', studyTopic);
      } else {
        url.searchParams.set('diapositiva', slides[deck.current()].id);
        if (top === expansionDialog.dialog) {
          url.searchParams.set('ampliacion', '1');
          if (expansionSection && expansionSection !== 'fundamentos') url.searchParams.set('seccion', expansionSection);
        }
      }
      history.replaceState(null, '', url);
    }

    const params = new URLSearchParams(location.search);
    const requestedSlide = params.get('diapositiva');
    if (requestedSlide) {
      if (slideIndex.has(requestedSlide)) deck.go(slideIndex.get(requestedSlide));
      else deck.toast(`No se encontró la diapositiva «${requestedSlide}»; se muestra la primera.`);
    }
    if (params.get('modo') === 'estudio') {
      const requestedTopic = params.get('tema');
      const resume = progress.snapshot().lastTopic;
      const topicId = requestedTopic && topics.has(requestedTopic) ? requestedTopic
        : !requestedTopic && resume && topics.has(resume) ? resume : activeTopic;
      openStudy(topicId);
      if (requestedTopic && !topics.has(requestedTopic)) {
        const warning = el('p', `No se encontró el tema «${requestedTopic}»; se muestra «${topics.get(topicId).name}».`, 'study-warning');
        warning.setAttribute('role', 'status');
        content.prepend(warning);
      }
    } else if (params.get('ampliacion') === '1' && slideIndex.has(requestedSlide)) {
      showExpansion(slideIndex.get(requestedSlide), params.get('seccion'));
    }
    if (progress.recovered()) deck.toast('Se descartó un registro de progreso dañado; se inicia un progreso nuevo.');
    // Estado guardado de versiones anteriores: si varios contadores de tema quedaron en marcha, solo sigue el del tema actual.
    const runningTopics = [...topicTimers].filter(([, timer]) => timer.snapshot().running);
    if (runningTopics.length > 1) runningTopics.forEach(([key, timer]) => { if (key !== activeTopic) timer.pause(); });
    restoring = false;
    syncUrl();
    refresh();

    /* Sugerencia discreta en pantallas pequeñas: la presentación 16:9 se reduce mucho en un teléfono.
       Solo se ofrece el modo Estudio; nunca se cambia de modo sin que la persona lo pida. */
    const HINT_KEY = 'academic:sugerencia-estudio';
    let hintDismissed = false;
    try { hintDismissed = global.sessionStorage.getItem(HINT_KEY) === '1'; } catch (e) { hintDismissed = false; }
    if (!hintDismissed && document.documentElement.clientWidth < 700 && params.get('modo') !== 'estudio') {
      const hint = el('aside', null, 'study-hint');
      hint.setAttribute('aria-label', 'Sugerencia de lectura en pantalla pequeña');
      const goStudy = el('button', 'Abrir modo Estudio');
      const stay = el('button', 'Seguir en la presentación');
      goStudy.type = 'button'; stay.type = 'button';
      const dismiss = () => {
        hint.remove();
        try { global.sessionStorage.setItem(HINT_KEY, '1'); } catch (e) { /* sin almacenamiento: solo se oculta */ }
      };
      goStudy.onclick = () => { dismiss(); openStudy(activeTopic); };
      stay.onclick = dismiss;
      hint.append(el('p', 'En una pantalla pequeña, el modo Estudio muestra este contenido en texto legible y con las mismas ampliaciones.'), goStudy, stay);
      document.body.append(hint);
    }

    const api = { openStudy, showExpansion, openTimers, timers: { presentation: presentationTimer, topics: topicTimers }, progress, activeTopic: () => activeTopic };
    global.AcademicPresentation.current = api;
    return api;
  }

  global.AcademicPresentation = { mount, formatTime };
})(window);
