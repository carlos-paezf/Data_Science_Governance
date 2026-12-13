/*
 * Ciclo de vida de simulaciones (Fase 4, OPT-05). Genérico: no contiene datos de ninguna clase.
 *
 * Cada clase registra sus simulaciones con un constructor perezoso:
 *   AcademicSimulationHost.register('kmeansSim', { init(root) {...}, activate(root) {...}, suspend(root) {...}, destroy(root) {...} })
 * Estados: UNINITIALIZED → (primera visita) READY/ACTIVE ⇄ SUSPENDED; ERROR si init falla (mensaje visible).
 *  - init se ejecuta la primera vez que su diapositiva se activa (o al precargar); nunca de forma anticipada.
 *  - activate/suspend se llaman al entrar y salir de la diapositiva; el estado de la simulación se conserva.
 *  - destroy solo se llama explícitamente (host.destroy(id)); vuelve a UNINITIALIZED.
 * Precarga: la simulación de la diapositiva siguiente se inicializa en tiempo ocioso (requestIdleCallback);
 * `?precargar=todas` inicializa todas al cargar (preparación del docente). Funciona con file://.
 */
(function (global) {
  'use strict';
  const STATES = Object.freeze({ UNINITIALIZED: 'UNINITIALIZED', READY: 'READY', ACTIVE: 'ACTIVE', SUSPENDED: 'SUSPENDED', ERROR: 'ERROR' });
  const entries = new Map(); // id -> { spec, state, root, error }
  let deck = null;
  const idle = global.requestIdleCallback ? cb => global.requestIdleCallback(cb, { timeout: 2000 }) : cb => setTimeout(cb, 200);

  function showError(root, id, error) {
    const box = document.createElement('div');
    box.className = 'sim-error';
    box.setAttribute('role', 'alert');
    box.textContent = `La simulación no se pudo iniciar (${id}): ${error && error.message ? error.message : error}`;
    root.replaceChildren(box);
    if (global.console) console.warn(`Simulación ${id}`, error);
  }

  function ensure(id) {
    const e = entries.get(id);
    if (!e) return null;
    if (e.state !== STATES.UNINITIALIZED) return e;
    e.root = document.getElementById(id);
    if (!e.root) return e;
    try {
      e.spec.init(e.root);
      e.state = STATES.READY;
      e.root.dataset.simState = e.state;
    } catch (error) {
      e.state = STATES.ERROR;
      e.error = error;
      showError(e.root, id, error);
      e.root.dataset.simState = e.state;
    }
    return e;
  }

  function slideOf(id) {
    const root = document.getElementById(id);
    return root ? root.closest('.slide') : null;
  }

  function call(e, method) {
    if (!e || !e.spec[method] || e.state === STATES.ERROR || e.state === STATES.UNINITIALIZED) return;
    try { e.spec[method](e.root); } catch (error) { if (global.console) console.warn(`Simulación · ${method}`, error); }
  }

  function sync() {
    if (!deck) return;
    const active = deck.slides[deck.current()];
    for (const [id, e] of entries) {
      const inActive = active && slideOf(id) === active;
      if (inActive) {
        ensure(id);
        if (e.state === STATES.READY || e.state === STATES.SUSPENDED) { call(e, 'activate'); e.state = STATES.ACTIVE; }
      } else if (e.state === STATES.ACTIVE) {
        call(e, 'suspend');
        e.state = STATES.SUSPENDED;
      }
      if (e.root && e.state !== STATES.UNINITIALIZED) e.root.dataset.simState = e.state;
    }
    prefetchNext();
  }

  function prefetchNext() {
    const next = deck.slides[deck.current() + 1];
    if (!next) return;
    const ids = [...entries.keys()].filter(id => entries.get(id).state === STATES.UNINITIALIZED && slideOf(id) === next);
    if (ids.length) idle(() => ids.forEach(id => { ensure(id); const e = entries.get(id); if (e.root && e.state !== STATES.UNINITIALIZED) e.root.dataset.simState = e.state; }));
  }

  /** Registra una simulación por el id de su contenedor. Si el gestor ya está conectado, sincroniza. */
  function register(id, spec) {
    if (!spec || typeof spec.init !== 'function') throw new Error(`Simulación ${id}: falta init`);
    if (entries.has(id)) return;
    entries.set(id, { spec, state: STATES.UNINITIALIZED, root: null, error: null });
    const root = document.getElementById(id);
    if (root) root.dataset.simState = STATES.UNINITIALIZED;
    if (deck) queueMicrotask(sync);
  }

  /** Conecta el gestor a la presentación: sincroniza en cada cambio de diapositiva y al ocultar la pestaña. */
  function connect(d) {
    deck = d;
    deck.onChange(sync);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) { sync(); return; } // al volver, la simulación de la diapositiva visible se reactiva
      for (const e of entries.values()) if (e.state === STATES.ACTIVE) { call(e, 'suspend'); e.state = STATES.SUSPENDED; if (e.root) e.root.dataset.simState = e.state; }
    });
    if (new URLSearchParams(location.search).get('precargar') === 'todas') preloadAll();
    sync();
  }

  function preloadAll() { for (const id of entries.keys()) ensure(id); }

  function destroy(id) {
    const e = entries.get(id);
    if (!e || e.state === STATES.UNINITIALIZED) return;
    if (e.state === STATES.ACTIVE) call(e, 'suspend');
    call(e, 'destroy');
    if (e.root) { e.root.replaceChildren(); e.root.dataset.simState = STATES.UNINITIALIZED; }
    e.state = STATES.UNINITIALIZED;
  }

  const state = id => (entries.get(id) || {}).state || null;
  const states = () => Object.fromEntries([...entries].map(([id, e]) => [id, e.state]));

  global.AcademicSimulationHost = { register, connect, preloadAll, destroy, state, states, STATES };
})(window);
