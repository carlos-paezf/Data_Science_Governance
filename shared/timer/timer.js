(function (global) {
  'use strict';
  const now = () => Date.now();
  // Límites de saneamiento: duración máxima configurable (240 min) y exceso máximo mostrado (24 h).
  const MAX_DURATION_MS = 240 * 60000;
  const MAX_OVERTIME_MS = 24 * 3600000;
  const plausible = (saved, t) => saved && Number.isFinite(saved.durationMs) && saved.durationMs > 0 && saved.durationMs <= MAX_DURATION_MS
    && Number.isFinite(saved.remainingMs) && saved.remainingMs <= saved.durationMs && saved.remainingMs >= -MAX_OVERTIME_MS
    && typeof saved.running === 'boolean'
    && (saved.running ? Number.isFinite(saved.startedAt) && saved.startedAt <= t : saved.startedAt === null);
  class AcademicTimer {
    constructor({ classId, topicId, durationMs, schema = 'v1' }) {
      this.key = `academic-timer:${schema}:${classId}:${topicId}`;
      this.available = true;
      this.state = { durationMs, remainingMs: durationMs, running: false, startedAt: null };
      let raw = null;
      try { raw = localStorage.getItem(this.key); } catch (_) { this.available = false; }
      try {
        const saved = JSON.parse(raw);
        if (plausible(saved, now())) this.state = { durationMs: saved.durationMs, remainingMs: saved.remainingMs, running: saved.running, startedAt: saved.startedAt };
      } catch (_) { /* Un registro corrupto se reemplaza al guardar el siguiente estado. */ }
    }
    remaining() { const s = this.state; const value = s.running && s.startedAt !== null ? s.remainingMs - (now() - s.startedAt) : s.remainingMs; return Math.max(value, -MAX_OVERTIME_MS); }
    snapshot() { return { ...this.state, remainingMs: this.remaining() }; }
    persist() { if (!this.available) return; try { localStorage.setItem(this.key, JSON.stringify(this.state)); } catch (_) { this.available = false; } }
    start() { if (this.state.running) return; this.state.remainingMs = this.remaining(); this.state.running = true; this.state.startedAt = now(); this.persist(); }
    pause() { if (!this.state.running) return; this.state.remainingMs = this.remaining(); this.state.running = false; this.state.startedAt = null; this.persist(); }
    reset(durationMs = this.state.durationMs) { this.state = { durationMs, remainingMs: durationMs, running: false, startedAt: null }; this.persist(); }
  }
  global.AcademicTimer = AcademicTimer;
})(window);
