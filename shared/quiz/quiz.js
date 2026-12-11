(function (global) {
  'use strict';
  const el = (name, text, className) => { const node = document.createElement(name); if (text) node.textContent = text; if (className) node.className = className; return node; };
  function render(target, questions, { onAttempt = () => {}, conceptHref = () => null } = {}) {
    target.replaceChildren();
    questions.forEach((question, index) => {
      const card = el('section', null, 'quiz-card'); const options = el('div', null, 'quiz-options'); const feedback = el('p', '', 'quiz-feedback'); feedback.hidden = true;
      question.options.forEach((option, optionIndex) => { const button = el('button', option); button.type = 'button'; button.onclick = () => { [...options.children].forEach((item, i) => { item.disabled = true; item.classList.toggle('correct', i === question.answer); item.classList.toggle('incorrect', i === optionIndex && i !== question.answer); }); feedback.textContent = `${optionIndex === question.answer ? 'Correcto.' : 'Revisa la idea.'} ${question.explanation} Concepto relacionado: ${question.related}.`; const href = question.conceptId && conceptHref(question.conceptId); if (href) { const link = el('a', ' Consultar concepto'); link.href = href; feedback.append(link); } feedback.hidden = false; retry.hidden = false; onAttempt(question.id, optionIndex === question.answer); }; options.append(button); });
      const retry = el('button', 'Intentar de nuevo'); retry.type = 'button'; retry.hidden = true; retry.onclick = () => { [...options.children].forEach(item => { item.disabled = false; item.classList.remove('correct', 'incorrect'); }); feedback.hidden = true; retry.hidden = true; options.children[0]?.focus(); };
      card.append(el('h3', `${index + 1}. ${question.prompt}`), options, feedback, retry); target.append(card);
    });
  }
  global.AcademicQuiz = { render };
})(window);
