(function (global) {
  'use strict';
  function create(classId, storage) {
    const key = `academic-progress:v1:${classId}`;
    const empty = () => ({ visited: [], studied: [], lastTopic: null, attempts: [] });
    let state = empty();
    let available = true;
    let raw = null;
    try { raw = storage.getItem(key); } catch (_) { available = false; }
    try {
      const saved = JSON.parse(raw);
      if (saved && Array.isArray(saved.visited) && Array.isArray(saved.studied) && Array.isArray(saved.attempts) && (saved.lastTopic === null || typeof saved.lastTopic === 'string')) {
        state = { visited: saved.visited.filter(x => typeof x === 'string'), studied: saved.studied.filter(x => typeof x === 'string'), lastTopic: saved.lastTopic, attempts: saved.attempts.filter(x => x && typeof x.questionId === 'string' && typeof x.correct === 'boolean').map(x => ({ questionId: x.questionId, correct: x.correct })) };
      }
    } catch (_) { state = empty(); }
    function save() { try { storage.setItem(key, JSON.stringify(state)); } catch (_) { available = false; } }
    return {
      snapshot: () => JSON.parse(JSON.stringify(state)),
      available: () => available,
      visit(id) { if (!state.visited.includes(id)) state.visited.push(id); state.lastTopic = id; save(); },
      study(id, studied) { state.studied = state.studied.filter(x => x !== id); if (studied) state.studied.push(id); save(); },
      attempt(questionId, correct) { state.attempts.push({ questionId, correct: !!correct }); save(); },
      reset() { state = empty(); save(); }
    };
  }
  global.AcademicProgress = { create };
})(window);
