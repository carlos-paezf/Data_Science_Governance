/*
 * Autoevaluación formativa reutilizable (contrato: docs/fases/02/contratos.md §2.4).
 * Muestra retroalimentación por opción, justificación y concepto; permite reintentos ilimitados.
 */
(function (global) {
  'use strict';

  const el = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const inline = (text, tag, className) => global.AcademicBlocks ? global.AcademicBlocks.inline(text, tag, className) : el(tag, text, className);
  const DIFFICULTY = { basica: 'Básica', intermedia: 'Intermedia', avanzada: 'Avanzada' };
  const TYPE = { conceptual: 'Comprensión conceptual', aplicacion: 'Aplicación', codigo: 'Interpretación de código', resultados: 'Interpretación de resultados', arquitectura: 'Comparación de arquitecturas', caso: 'Situación empresarial' };

  /**
   * @param {HTMLElement} target
   * @param {Array} questions
   * @param {{ onAttempt?: Function, conceptLink?: Function, history?: Function }} options
   *   conceptLink(conceptId) → { href, label } | null ; history(questionId) → { attempts, correct }
   */
  const BATCH = 20;
  const pending = new WeakMap();

  function render(target, questions, { onAttempt = () => {}, conceptLink = () => null, history = () => null } = {}) {
    target.replaceChildren();
    // Fase 4 · OPT-09: los conjuntos grandes se pintan por lotes (BATCH tarjetas por frame) para no bloquear el
    // hilo principal; un nuevo render del mismo contenedor cancela los lotes pendientes. Orden, numeración y
    // comportamiento de cada tarjeta no cambian; target.dataset.quizPending indica que faltan tarjetas.
    const token = {};
    pending.set(target, token);
    const renderCard = (question, index) => {
      const card = el('section', null, 'quiz-card');
      card.dataset.questionId = question.id;
      const legendId = `quiz-${question.id}-prompt`;
      const meta = el('p', `${TYPE[question.type] || question.type} · ${DIFFICULTY[question.difficulty] || question.difficulty}`, 'quiz-meta');
      const prompt = inline(`${index + 1}. ${question.prompt}`, 'h4', 'quiz-prompt');
      prompt.id = legendId;
      card.append(meta, prompt);
      if (question.code) card.append(global.AcademicCode.block(question.code.source, question.code.language));

      const options = el('div', null, 'quiz-options');
      options.setAttribute('role', 'group');
      options.setAttribute('aria-labelledby', legendId);
      const feedback = el('div', null, 'quiz-feedback');
      feedback.setAttribute('aria-live', 'polite');
      feedback.hidden = true;
      const retry = el('button', 'Intentar de nuevo', 'quiz-retry');
      retry.type = 'button';
      retry.hidden = true;
      const record = el('p', null, 'quiz-history');
      const drawHistory = () => {
        const h = history(question.id);
        record.textContent = h && h.attempts ? `Intentos registrados: ${h.attempts} · aciertos: ${h.correct}` : '';
        record.hidden = !record.textContent;
      };

      question.options.forEach((option, optionIndex) => {
        const button = inline(option.text, 'button', 'quiz-option');
        button.type = 'button';
        button.onclick = () => {
          const correct = optionIndex === question.answer;
          [...options.children].forEach((item, i) => {
            item.disabled = true;
            item.classList.toggle('correct', i === question.answer);
            item.classList.toggle('incorrect', i === optionIndex && !correct);
            if (i === optionIndex) item.setAttribute('aria-pressed', 'true');
          });
          feedback.replaceChildren(
            el('strong', correct ? 'Correcto.' : 'Aún no.', correct ? 'quiz-ok' : 'quiz-ko'),
            inline(option.feedback, 'p'),
            inline(question.justification, 'p', 'quiz-justification')
          );
          if (!correct) feedback.append(inline(`Respuesta correcta: ${question.options[question.answer].text}`, 'p', 'quiz-correct-answer'));
          const link = conceptLink(question.concept);
          if (link) {
            const a = el('a', `Repasar el concepto: ${link.label}`);
            a.href = link.href;
            feedback.append(a);
          }
          feedback.hidden = false;
          retry.hidden = false;
          onAttempt(question.id, correct);
          drawHistory();
          retry.focus();
        };
        options.append(button);
      });

      retry.onclick = () => {
        [...options.children].forEach(item => {
          item.disabled = false;
          item.classList.remove('correct', 'incorrect');
          item.removeAttribute('aria-pressed');
        });
        feedback.hidden = true;
        retry.hidden = true;
        options.children[0]?.focus();
      };
      drawHistory();
      card.append(options, feedback, retry, record);
      return card;
    };
    let next = 0;
    const appendBatch = () => {
      if (pending.get(target) !== token) return;
      const frag = document.createDocumentFragment();
      const end = Math.min(questions.length, next + BATCH);
      for (; next < end; next++) frag.append(renderCard(questions[next], next));
      target.append(frag);
      if (next < questions.length) { target.dataset.quizPending = 'true'; requestAnimationFrame(appendBatch); }
      else { delete target.dataset.quizPending; pending.delete(target); }
    };
    appendBatch();
  }

  global.AcademicQuiz = { render };
})(window);
