/*
 * Núcleo genérico de presentación 16:9.
 * Gestiona diapositivas, escala, navegación, teclado, índice, diálogos con foco atrapado,
 * notificaciones y botones de copia. No contiene información de ninguna clase.
 * Contrato: la página aporta <main id="stage"> con <section class="slide" data-title data-section>.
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
  const FOCUSABLE = 'button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

  /* ---------- Indicador de contenido desplazable ----------
     Marca con data-more="top bottom left right" los contenedores que realmente se pueden desplazar en
     esa dirección (bloques de código, tablas y regiones con desplazamiento propio). El estado se recalcula
     al desplazar, al cambiar el tamaño y al cambiar el contenido, de modo que el indicador refleja siempre
     el estado real del contenedor; el desplazamiento con teclado sigue a cargo de su tabindex. */
  const SCROLLABLE = '.editor-code, [role="region"][tabindex], [data-scroll-hint]';
  /*
   * Fase 4 (OPT-07): registro explícito con un solo ResizeObserver compartido y un único listener de
   * desplazamiento en captura (sin listeners ni observadores por nodo). Las mutaciones solo marcan como
   * pendientes las regiones afectadas; en cada frame se leen todos los estados y después se escriben
   * (sin alternar lecturas y escrituras). Los nodos desconectados se desregistran con unobserve.
   */
  const tracked = new Set();
  const dirty = new Set();
  let hintFrame = 0;
  const resizeObserver = global.ResizeObserver ? new ResizeObserver(entries => entries.forEach(e => markDirty(e.target))) : null;

  function track(node) {
    if (tracked.has(node)) return;
    tracked.add(node);
    if (resizeObserver) resizeObserver.observe(node);
    markDirty(node);
  }
  function untrack(node) {
    tracked.delete(node);
    dirty.delete(node);
    if (resizeObserver) resizeObserver.unobserve(node);
  }
  function markDirty(node) {
    dirty.add(node);
    if (!hintFrame) hintFrame = requestAnimationFrame(flushScrollHints);
  }
  function hintState(node) {
    const cs = getComputedStyle(node);
    const canY = /(auto|scroll)/.test(cs.overflowY), canX = /(auto|scroll)/.test(cs.overflowX);
    const more = [];
    if (canY && node.scrollTop > 1) more.push('top');
    if (canY && node.scrollHeight - node.clientHeight - node.scrollTop > 1) more.push('bottom');
    if (canX && node.scrollLeft > 1) more.push('left');
    if (canX && node.scrollWidth - node.clientWidth - node.scrollLeft > 1) more.push('right');
    return more.join(' ');
  }
  function flushScrollHints() {
    hintFrame = 0;
    const nodes = [...dirty];
    dirty.clear();
    const states = [];
    for (const node of nodes) {
      if (!node.isConnected) { untrack(node); continue; }
      states.push([node, hintState(node)]); // fase de lectura
    }
    for (const [node, value] of states) { // fase de escritura
      if (value) { if (node.getAttribute('data-more') !== value) node.setAttribute('data-more', value); }
      else if (node.hasAttribute('data-more')) node.removeAttribute('data-more');
    }
  }
  function scan(root) {
    if (root.nodeType !== 1) return;
    if (root.matches(SCROLLABLE)) track(root);
    root.querySelectorAll(SCROLLABLE).forEach(track);
  }
  /** Marca los contenedores registrados dentro de `root` o que lo contienen (su contenido cambió). */
  function markWithin(root) {
    if (root.nodeType !== 1) root = root.parentElement;
    if (!root) return;
    const owner = root.closest(SCROLLABLE);
    if (owner && tracked.has(owner)) markDirty(owner);
    tracked.forEach(n => { if (root.contains(n)) markDirty(n); });
  }
  function refreshScrollHints() { tracked.forEach(markDirty); }
  function watchScrollHints() {
    scan(document.body);
    document.addEventListener('scroll', e => { if (tracked.has(e.target)) markDirty(e.target); }, { capture: true, passive: true });
    new MutationObserver(records => {
      let removed = false;
      for (const r of records) {
        if (r.type === 'childList') {
          r.addedNodes.forEach(scan);
          if (r.removedNodes.length) removed = true;
          markWithin(r.target);
        } else if (r.attributeName !== 'data-more') {
          markWithin(r.target);
          if (r.target.nodeType === 1 && r.target.matches(SCROLLABLE)) track(r.target);
        }
      }
      if (removed) tracked.forEach(n => { if (!n.isConnected) untrack(n); });
    }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden', 'open', 'data-more', 'role', 'tabindex', 'data-scroll-hint'] });
    addEventListener('resize', refreshScrollHints);
  }
  global.AcademicScrollHints = { size: () => tracked.size };

  /* ---------- Diálogos: pila con foco atrapado y restauración ---------- */
  const stack = [];
  function visibleFocusables(root) {
    return [...root.querySelectorAll(FOCUSABLE)].filter(n => n.getClientRects().length > 0 && !n.closest('[hidden]'));
  }
  function openDialog(dialog, { initialFocus, onClose, returnFocus } = {}) {
    const existing = stack.findIndex(entry => entry.dialog === dialog);
    if (existing >= 0) stack.splice(existing, 1);
    const active = document.activeElement;
    const opener = active && active !== document.body && !dialog.contains(active) ? active : returnFocus;
    stack.push({ dialog, opener, onClose });
    dialog.hidden = false;
    (initialFocus || visibleFocusables(dialog)[0] || dialog).focus();
  }
  function closeDialog(dialog = stack.at(-1)?.dialog) {
    const index = stack.findIndex(entry => entry.dialog === dialog);
    if (index < 0) return;
    const [entry] = stack.splice(index, 1);
    entry.dialog.hidden = true;
    entry.onClose?.();
    if (entry.opener && document.contains(entry.opener) && entry.opener.getClientRects().length) entry.opener.focus();
  }
  const topDialog = () => stack.at(-1)?.dialog || null;
  document.addEventListener('keydown', event => {
    const dialog = topDialog();
    if (!dialog) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      closeDialog(dialog);
    } else if (event.key === 'Tab') {
      const nodes = visibleFocusables(dialog);
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes.at(-1);
      if (!dialog.contains(document.activeElement)) { event.preventDefault(); first.focus(); }
      else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  }, true);

  /** Crea un diálogo modal estándar con encabezado y botón de cierre. */
  function createDialog({ id, label, className = '' }) {
    const dialog = el('div', null, 'dialog');
    dialog.id = id;
    dialog.hidden = true;
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-label', label);
    const panel = el('div', null, `modal ${className}`.trim());
    dialog.append(panel);
    dialog.addEventListener('click', event => { if (event.target === dialog) closeDialog(dialog); });
    document.body.append(dialog);
    return { dialog, panel };
  }

  function mount({ classLabel = '' } = {}) {
    const stage = document.getElementById('stage');
    const slides = [...stage.querySelectorAll('.slide')];
    const listeners = [];
    const shortcuts = new Map();
    let current = -1;

    /* La escala se calcula con el bloque contenedor inicial (clientWidth/clientHeight), no con innerWidth:
       en navegadores móviles innerWidth es el viewport de diseño, que crece cuando el contenido desborda;
       como el escenario mide 1280 px antes de escalarse, usar innerWidth creaba un ciclo (más ancho → más
       escala → más ancho) que dejaba la página a 502–613 px en un teléfono de 390 px. */
    const fit = () => {
      const root = document.documentElement;
      stage.style.setProperty('--scale', Math.min(root.clientWidth / 1280, root.clientHeight / 720));
    };
    addEventListener('resize', fit);
    fit();

    /* Barra de navegación */
    const nav = el('nav', null, 'nav');
    nav.setAttribute('aria-label', 'Controles de presentación');
    const prev = el('button', '←'); prev.id = 'prev'; prev.setAttribute('aria-label', 'Diapositiva anterior');
    const count = el('span', null, 'count'); count.id = 'count'; count.setAttribute('aria-live', 'polite');
    const next = el('button', '→'); next.id = 'next'; next.setAttribute('aria-label', 'Diapositiva siguiente');
    const progress = el('div', null, 'progress'); progress.setAttribute('aria-hidden', 'true');
    const bar = el('div'); bar.id = 'navProgress'; progress.append(bar);
    const index = el('button', 'Índice'); index.id = 'index'; index.title = 'O · Índice';
    const full = el('button', 'Pantalla completa'); full.id = 'full'; full.title = 'F · Pantalla completa';
    [prev, next, index, full].forEach(b => { b.type = 'button'; });
    nav.append(prev, count, next, progress, index, full);
    stage.append(nav);

    const toastBox = el('div', null, 'toast');
    toastBox.id = 'toast';
    toastBox.hidden = true;
    toastBox.setAttribute('role', 'status');
    stage.append(toastBox);
    let toastTimer;
    function toast(message) {
      toastBox.textContent = message;
      toastBox.hidden = false;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { toastBox.hidden = true; }, 2600);
    }

    /* Navegación rápida: si el cambio llega menos de 250 ms después del anterior, la diapositiva entra sin la
       animación de tarjetas (deck.css, #stage.nav-rapida). Al recorrer diapositivas seguidas no se crean capas
       de animación que nadie llega a ver; una navegación aislada conserva la animación. */
    let lastNav = -Infinity;
    function go(target) {
      const i = Math.max(0, Math.min(slides.length - 1, Number(target) || 0));
      const previous = current;
      current = i;
      if (previous !== i) {
        const t = global.performance.now();
        stage.classList.toggle('nav-rapida', t - lastNav < 250);
        lastNav = t;
      }
      slides.forEach((slide, j) => {
        slide.classList.toggle('active', j === i);
        slide.setAttribute('aria-hidden', String(j !== i));
        slide.inert = j !== i;
      });
      count.textContent = `${String(i + 1).padStart(2, '0')} / ${slides.length}`;
      bar.style.width = `${(i + 1) / slides.length * 100}%`;
      prev.disabled = i === 0;
      next.disabled = i === slides.length - 1;
      document.title = `${i + 1} · ${plain(slides[i].dataset.title)}${classLabel ? ' | ' + classLabel : ''}`;
      if (previous !== i) listeners.forEach(fn => fn(i, previous));
      warmed.add(i);
      prewarmNeighbour();
    }

    /* Pre-calentado de la diapositiva siguiente (Fase 4B · RC-03). La primera visita a una diapositiva densa
       era lenta por la conformación de texto en frío: con CPU ×4, del layout de 236 ms del simulador de JOIN,
       173 ms eran InlineNode::ShapeText y ≈55 ms carga de fuentes de reserva; la segunda visita tardaba ≈30 ms
       porque esa caché se conserva aunque la diapositiva vuelva a display:none (scripts/performance/profile-nav.mjs).
       En un segundo turno ocioso, después de que AcademicSimulationHost precargue la simulación siguiente, se
       maqueta una vez, sin pintarla, la diapositiva siguiente aún no visitada; se descarta si entretanto hubo otra
       navegación. Conformar los textos fuera de contexto no sirve: la caché no se reutiliza. Solo afecta a cachés
       del navegador: ni estado, ni animaciones, ni progreso. */
    const warmed = new Set();
    const idle = global.requestIdleCallback ? cb => global.requestIdleCallback(cb, { timeout: 3000 }) : cb => setTimeout(cb, 300);
    let warmToken = 0;
    function prewarmNeighbour() {
      const token = ++warmToken;
      idle(() => idle(() => {
        const j = current + 1;
        if (token !== warmToken || !slides[j] || warmed.has(j)) return;
        warmed.add(j);
        slides[j].classList.add('prewarm');
        void slides[j].offsetHeight; // fuerza estilo y layout dentro de esta tarea; se retira antes de pintar
        slides[j].classList.remove('prewarm');
      }));
    }

    /* Índice */
    const overview = createDialog({ id: 'overview', label: 'Índice de diapositivas' });
    function showOverview() {
      const head = el('div', null, 'modal-head');
      const close = el('button', 'Cerrar ✕'); close.type = 'button'; close.onclick = () => closeDialog(overview.dialog);
      head.append(el('h2', 'Ir a una diapositiva'), close);
      const grid = el('div', null, 'overview-grid');
      slides.forEach((slide, i) => {
        const b = el('button', null, i === current ? 'current' : '');
        b.type = 'button';
        if (i === current) b.setAttribute('aria-current', 'true');
        b.append(el('small', `${i + 1} · ${slide.dataset.section}`), document.createTextNode(plain(slide.dataset.title)));
        b.onclick = () => { closeDialog(overview.dialog); go(i); };
        grid.append(b);
      });
      overview.panel.replaceChildren(head, grid);
      openDialog(overview.dialog, { initialFocus: grid.querySelector('.current') || close });
    }

    async function toggleFullscreen() {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch (_) { toast('Usa F11 para activar pantalla completa.'); }
    }

    prev.onclick = () => go(current - 1);
    next.onclick = () => go(current + 1);
    index.onclick = showOverview;
    full.onclick = toggleFullscreen;
    shortcuts.set('f', toggleFullscreen);
    shortcuts.set('o', showOverview);

    document.addEventListener('keydown', event => {
      if (topDialog() || event.defaultPrevented) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(event.target.tagName) || event.target.isContentEditable) return;
      const key = event.key;
      if (key === 'ArrowRight' || key === 'PageDown') { event.preventDefault(); go(current + 1); }
      else if (key === 'ArrowLeft' || key === 'PageUp') { event.preventDefault(); go(current - 1); }
      else if (key === 'Home') { event.preventDefault(); go(0); }
      else if (key === 'End') { event.preventDefault(); go(slides.length - 1); }
      else if (shortcuts.has(key.toLowerCase())) { event.preventDefault(); shortcuts.get(key.toLowerCase())(); }
    });

    /* Botones de copia de código */
    stage.querySelectorAll('[data-copy]').forEach(button => {
      button.onclick = async () => {
        try { await navigator.clipboard.writeText(button.dataset.copy); toast('Código copiado.'); }
        catch (_) { toast('No se pudo copiar; selecciona el código manualmente.'); }
      };
    });
    global.AcademicCode?.formatStatic(stage, language => language === 'python' ? 2 : -1);

    const api = {
      slides,
      stage,
      go,
      current: () => current,
      onChange: fn => listeners.push(fn),
      toast,
      shortcut: (key, fn) => shortcuts.set(key.toLowerCase(), fn),
      /** Inserta un botón de acción en la barra antes de «Pantalla completa». */
      addNavButton(label, { title, onClick, id } = {}) {
        const b = el('button', label);
        b.type = 'button';
        if (id) b.id = id;
        if (title) b.title = title;
        b.onclick = onClick;
        full.before(b);
        return b;
      },
      openDialog,
      closeDialog,
      createDialog,
      topDialog
    };
    go(0);
    watchScrollHints();
    return api;
  }

  global.AcademicDeck = { mount, openDialog, closeDialog, createDialog, topDialog };
})(window);
