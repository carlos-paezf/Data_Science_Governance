/*
 * Renderizador de bloques de contenido académico (contrato: docs/fases/02/contratos.md §2.3).
 * Construye DOM con textContent; el formato inline admite solo **negrita** y `código`.
 */
(function (global) {
  'use strict';

  const el = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (className) node.className = className;
    return node;
  };

  /** Convierte **negrita** y `código` en nodos seguros. */
  function inline(text, tag = 'span', className) {
    const node = el(tag, null, className);
    String(text).split(/(\*\*[^*]+\*\*|`[^`]+`)/g).forEach(part => {
      if (!part) return;
      if (part.startsWith('**') && part.endsWith('**')) node.append(el('strong', part.slice(2, -2)));
      else if (part.startsWith('`') && part.endsWith('`')) node.append(el('code', part.slice(1, -1)));
      else node.append(document.createTextNode(part));
    });
    return node;
  }

  const CALLOUT_LABEL = { info: 'Nota', warning: 'Límite', error: 'Error frecuente', tip: 'Criterio de aplicación' };
  let questionSeq = 0;

  const renderers = {
    p: b => inline(b.text, 'p'),
    h: b => inline(b.text, 'h4', 'block-heading'),
    list(b) {
      const list = el(b.ordered ? 'ol' : 'ul', null, 'block-list');
      b.items.forEach(item => list.append(inline(item, 'li')));
      return list;
    },
    table(b) {
      const wrap = el('div', null, 'block-table');
      wrap.tabIndex = 0;
      wrap.setAttribute('role', 'region');
      wrap.setAttribute('aria-label', b.caption || 'Tabla');
      const table = el('table');
      if (b.caption) table.append(el('caption', b.caption));
      const head = el('thead');
      const row = el('tr');
      b.headers.forEach(h => { const th = inline(h, 'th'); th.scope = 'col'; row.append(th); });
      head.append(row);
      const body = el('tbody');
      b.rows.forEach(values => {
        const tr = el('tr');
        values.forEach((v, i) => { const cell = inline(v, i === 0 ? 'th' : 'td'); if (i === 0) cell.scope = 'row'; tr.append(cell); });
        body.append(tr);
      });
      table.append(head, body);
      wrap.append(table);
      return wrap;
    },
    code(b) {
      const figure = el('figure', null, 'block-code');
      figure.append(global.AcademicCode.block(b.source, b.language, b.label || b.language.toUpperCase()));
      if (b.output) {
        const out = el('div', null, 'block-output');
        out.append(el('div', 'Salida', 'block-output-label'), el('pre', b.output));
        figure.append(out);
      }
      figure.append(inline(b.explanation, 'figcaption'));
      return figure;
    },
    flow(b) {
      const figure = el('figure', null, 'block-flow');
      const list = el('ol', null, 'flow-steps');
      b.steps.forEach(step => list.append(inline(step, 'li')));
      figure.append(list);
      if (b.caption) figure.append(inline(b.caption, 'figcaption'));
      return figure;
    },
    callout(b) {
      const box = el('aside', null, `block-callout tone-${b.tone}`);
      box.setAttribute('role', 'note');
      box.append(el('strong', b.title || CALLOUT_LABEL[b.tone]), inline(b.text, 'p'));
      return box;
    },
    formula(b) {
      const box = el('div', null, 'block-formula');
      box.append(el('div', b.expression, 'formula-expression'), inline(b.explanation, 'p'));
      return box;
    },
    question(b) {
      const box = el('section', null, 'block-question');
      const id = `review-answer-${++questionSeq}`;
      const button = el('button', 'Mostrar respuesta fundamentada');
      button.type = 'button';
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-controls', id);
      const answer = inline(b.answer, 'p', 'block-answer');
      answer.id = id;
      answer.hidden = true;
      button.onclick = () => {
        answer.hidden = !answer.hidden;
        button.setAttribute('aria-expanded', String(!answer.hidden));
        button.textContent = answer.hidden ? 'Mostrar respuesta fundamentada' : 'Ocultar respuesta';
      };
      box.append(inline(b.prompt, 'p', 'block-prompt'), button, answer);
      return box;
    },
    references(b) {
      const box = el('section', null, 'block-references');
      box.append(el('h4', b.title || 'Referencias', 'block-heading'));
      const list = el('ul');
      b.items.forEach(item => {
        const li = el('li');
        if (item.href) {
          const a = el('a', item.label);
          a.href = item.href;
          if (/^https?:/.test(item.href)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
          li.append(a);
        } else li.append(inline(item.label));
        list.append(li);
      });
      box.append(list);
      return box;
    }
  };

  function render(blocks = []) {
    const fragment = document.createDocumentFragment();
    blocks.forEach(block => { if (renderers[block.type]) fragment.append(renderers[block.type](block)); });
    return fragment;
  }

  global.AcademicBlocks = { render, inline };
})(window);
