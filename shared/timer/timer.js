(function (global) {
  'use strict';
  const now = () => Date.now();
  class AcademicTimer {
    constructor({ classId, topicId, durationMs, schema = 'v1' }) {
      this.key = `academic-timer:${schema}:${classId}:${topicId}`;
      this.available = true;
      this.state = { durationMs, remainingMs: durationMs, running: false, startedAt: null };
      try {
        const saved = JSON.parse(localStorage.getItem(this.key));
        if (saved && Number.isFinite(saved.durationMs) && Number.isFinite(saved.remainingMs)) this.state = { ...this.state, ...saved };
      } catch (_) { this.available = false; }
    }
    remaining() { const s = this.state; return s.running && s.startedAt ? s.remainingMs - (now() - s.startedAt) : s.remainingMs; }
    snapshot() { return { ...this.state, remainingMs: this.remaining() }; }
    persist() { if (!this.available) return; try { localStorage.setItem(this.key, JSON.stringify(this.state)); } catch (_) { this.available = false; } }
    start() { if (this.state.running) return; this.state.remainingMs = this.remaining(); this.state.running = true; this.state.startedAt = now(); this.persist(); }
    pause() { if (!this.state.running) return; this.state.remainingMs = this.remaining(); this.state.running = false; this.state.startedAt = null; this.persist(); }
    reset(durationMs = this.state.durationMs) { this.state = { durationMs, remainingMs: durationMs, running: false, startedAt: null }; this.persist(); }
  }
  global.AcademicTimer = AcademicTimer;
})(window);
