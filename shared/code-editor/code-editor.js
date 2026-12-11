/*
 * Resaltado de código local y seguro (sin dependencias).
 * Todo token se escapa antes de insertarse como HTML.
 */
(function (global) {
  'use strict';

  const KEYWORDS = {
    sql: /^(SELECT|FROM|WHERE|JOIN|LEFT|INNER|ON|AS|GROUP|BY|ORDER|HAVING|AND|OR|NOT|LIMIT|INSERT|INTO|VALUES|UPDATE|SET|DELETE|NULL|DISTINCT|CASE|WHEN|THEN|ELSE|END|WITH|DESC|ASC|IS|IN|BETWEEN)$/i,
    python: /^(import|as|from|def|return|if|elif|else|for|while|in|None|True|False|and|or|not|with|try|except|raise|lambda|class|is)$/,
    http: /^(GET|POST|PUT|DELETE|PATCH|HTTP|Authorization|Accept|Host)$/,
    json: /^(true|false|null)$/,
    bash: /^(curl|python|pip|cd|ls|export|echo)$/
  };
  const TOKENS = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(#[^\n]*|--[^\n]*)|\b(\d+(?:\.\d+)?)\b|\b([A-Za-z_][A-Za-z_0-9]*)\b|([^\w\s])/g;

  const escape = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  function highlight(code, language) {
    let out = '';
    let last = 0;
    const keywords = KEYWORDS[language];
    for (const match of String(code).matchAll(TOKENS)) {
      out += escape(code.slice(last, match.index));
      const word = match[0];
      const after = code.slice(match.index + word.length);
      let kind = '';
      if (match[1]) kind = language === 'json' && /^\s*:/.test(after) ? 'key' : 'string';
      else if (match[2]) kind = 'comment';
      else if (match[3]) kind = 'number';
      else if (match[4]) {
        if (keywords && keywords.test(word)) kind = 'keyword';
        else if (/^\s*\(/.test(after)) kind = 'function';
        else if (/^(pd|df|np)$/.test(word)) kind = 'variable';
      } else if (match[5]) kind = 'punct';
      out += kind ? `<span class="syntax-${kind}">${escape(word)}</span>` : escape(word);
      last = match.index + word.length;
    }
    return out + escape(code.slice(last));
  }

  /** Devuelve filas numeradas en HTML escapado. `active` resalta una línea (índice absoluto). */
  function rows(code, language, active = -1, start = 0) {
    return String(code).split('\n').map((line, i) => {
      const n = i + start;
      return `<span class="editor-line ${n === active ? 'on' : ''}"><span class="line-no" aria-hidden="true">${n + 1}</span><span class="line-content">${highlight(line, language) || ' '}</span></span>`;
    }).join('');
  }

  /** Construye un bloque de código accesible con etiqueta de lenguaje. */
  function block(source, language, label) {
    const box = document.createElement('div');
    box.className = 'codebox';
    const head = document.createElement('div');
    head.className = 'code-label';
    head.textContent = label || language.toUpperCase();
    const pre = document.createElement('pre');
    pre.className = 'editor-code';
    pre.tabIndex = 0;
    pre.setAttribute('aria-label', `Código ${label || language}`);
    pre.innerHTML = rows(source, language);
    box.append(head, pre);
    return box;
  }

  /** Formatea los `<pre data-language>` estáticos de un documento. */
  function formatStatic(root, activeLine = () => -1) {
    root.querySelectorAll('pre[data-language]').forEach(pre => {
      const language = pre.dataset.language;
      const value = pre.textContent;
      pre.classList.add('editor-code');
      pre.innerHTML = rows(value, language, activeLine(language));
    });
  }

  global.AcademicCode = { escape, highlight, rows, block, formatStatic };
})(window);
