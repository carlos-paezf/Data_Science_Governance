/*
 * Seguimiento local y anónimo del aprendizaje, aislado por clase.
 * Diferencia visita (consulta de un tema), estudio confirmado (acción explícita) e intento formativo.
 * No registra tiempo de navegación ni datos personales. Tolera datos corruptos y almacenamiento no disponible.
 */
(function (global) {
  'use strict';

  const PREFIX = 'academic-progress:v1:';
  const empty = () => ({ visited: [], studied: [], lastTopic: null, attempts: [] });
  const strings = value => Array.isArray(value) ? [...new Set(value.filter(x => typeof x === 'string'))] : [];

  /** Adaptador seguro sobre localStorage: nunca lanza. */
  function browserStorage() {
    try {
      const store = global.localStorage;
      const probe = '__academic_probe__';
      store.setItem(probe, '1');
      store.removeItem(probe);
      return store;
    } catch (_) { return null; }
  }

  function sanitize(saved) {
    if (!saved || typeof saved !== 'object') return empty();
    return {
      visited: strings(saved.visited),
      studied: strings(saved.studied),
      lastTopic: typeof saved.lastTopic === 'string' ? saved.lastTopic : null,
      attempts: Array.isArray(saved.attempts)
        ? saved.attempts.filter(x => x && typeof x.questionId === 'string' && typeof x.correct === 'boolean').map(x => ({ questionId: x.questionId, correct: x.correct }))
        : []
    };
  }

  /**
   * @param {string} classId
   * @param {{getItem:Function,setItem:Function,removeItem?:Function}|null} [storage] Por defecto localStorage.
   */
  function create(classId, storage = browserStorage()) {
    const key = PREFIX + classId;
    let available = Boolean(storage);
    let recovered = false;
    let state = empty();
    if (available) {
      try {
        const raw = storage.getItem(key);
        if (raw != null) {
          try { state = sanitize(JSON.parse(raw)); }
          catch (_) { state = empty(); recovered = true; }
        }
      } catch (_) { available = false; }
    }
    const save = () => {
      if (!available) return;
      try { storage.setItem(key, JSON.stringify(state)); } catch (_) { available = false; }
    };
    const emitter = new Set();
    const changed = () => { save(); emitter.forEach(fn => fn()); };

    return {
      classId,
      snapshot: () => JSON.parse(JSON.stringify(state)),
      available: () => available,
      recovered: () => recovered,
      onChange: fn => emitter.add(fn),
      visit(topicId) {
        if (!state.visited.includes(topicId)) state.visited.push(topicId);
        state.lastTopic = topicId;
        changed();
      },
      study(topicId, studied) {
        state.studied = state.studied.filter(x => x !== topicId);
        if (studied) {
          state.studied.push(topicId);
          if (!state.visited.includes(topicId)) state.visited.push(topicId);
        }
        changed();
      },
      attempt(questionId, correct) { state.attempts.push({ questionId, correct: Boolean(correct) }); changed(); },
      history(questionId) {
        const list = state.attempts.filter(a => a.questionId === questionId);
        return { attempts: list.length, correct: list.filter(a => a.correct).length, last: list.at(-1)?.correct ?? null };
      },
      /** Resumen formativo: preguntas intentadas y preguntas cuyo último intento fue correcto. */
      summary(questionIds = []) {
        const ids = new Set(questionIds);
        const lastById = new Map();
        state.attempts.forEach(a => { if (!ids.size || ids.has(a.questionId)) lastById.set(a.questionId, a.correct); });
        return { attempted: lastById.size, lastCorrect: [...lastById.values()].filter(Boolean).length, attempts: state.attempts.length };
      },
      reset() { state = empty(); changed(); }
    };
  }

  global.AcademicProgress = { create, browserStorage, PREFIX };
})(typeof window !== 'undefined' ? window : globalThis);
