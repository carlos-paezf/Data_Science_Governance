(function () {
  'use strict';

  const view = document.querySelector('.study-view');
  const closeStudy = [...view.querySelectorAll('button')].find(button => button.textContent.includes('Volver a presentación'));
  const drawers = new Set();
  const style = document.createElement('style');

  style.textContent = [
    '.timer-v3-dialog{position:fixed;inset:0;z-index:95;background:#000d;display:grid;place-items:center;padding:20px}',
    '.timer-v3-dialog[hidden]{display:none}',
    '.timer-v3-panel{width:min(680px,100%);max-height:90vh;overflow:auto;background:#0b1016;border:1px solid #2e3b47;border-radius:12px;padding:28px;display:grid;gap:18px}',
    '.timer-v3-panel h2{margin:0;font-size:28px}',
    '.timer-v3-row{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"title time" "actions actions" "config config";gap:14px 20px;padding:18px;border:1px solid #2e3b47;border-radius:10px;background:#0e151d}',
    '.timer-v3-row h3{grid-area:title;margin:0;color:#f5f7fa;font-size:19px;align-self:center}',
    '.timer-v3-display{grid-area:time;margin:0;color:#66d9ef;font:600 38px/1 Consolas,monospace;font-variant-numeric:tabular-nums}',
    '.timer-v3-actions{grid-area:actions;display:flex;gap:10px;flex-wrap:wrap}',
    '.timer-v3-config{grid-area:config;display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding-top:14px;border-top:1px solid #2e3b47}',
    '.timer-v3-config label{color:#a8b2bf;font-size:14px}',
    '.timer-v3-config input{width:88px;background:#080c10;color:#f5f7fa;border:1px solid #3a4652;border-radius:7px;padding:9px}',
    '.timer-v3-panel>button{justify-self:end}',
    '.academic-code{padding:12px 0}.code-keyword{color:#ff7b96}',
    '@media(max-width:560px){.timer-v3-panel{padding:20px}.timer-v3-row{grid-template-columns:1fr;grid-template-areas:"title" "time" "actions" "config"}.timer-v3-display{font-size:34px}.timer-v3-config{align-items:stretch}.timer-v3-config label{width:100%}.timer-v3-config input{width:100%}}'
  ].join('');
  document.head.append(style);
  view.setAttribute('role', 'dialog');
  view.setAttribute('aria-modal', 'true');

  const fmt = ms => {
    const seconds = Math.floor(Math.abs(ms) / 1000);
    return (ms < 0 ? '−' : '') + String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
  };

  setInterval(() => drawers.forEach(draw => draw()), 250);

  function timerRow(label, timer) {
    const row = document.createElement('section');
    const title = document.createElement('h3');
    const display = document.createElement('p');
    const actions = document.createElement('div');
    const config = document.createElement('div');
    const durationLabel = document.createElement('label');
    const input = document.createElement('input');
    const start = document.createElement('button');
    const reset = document.createElement('button');
    const apply = document.createElement('button');
    const inputId = 'timer-duration-' + timer.key.replace(/[^a-z0-9]/gi, '-');

    row.className = 'timer-v3-row';
    title.textContent = label;
    display.className = 'timer-v3-display';
    actions.className = 'timer-v3-actions';
    config.className = 'timer-v3-config';
    durationLabel.htmlFor = inputId;
    durationLabel.textContent = 'Duración (minutos)';
    input.id = inputId;
    input.type = 'number';
    input.min = '1';
    input.max = '240';
    input.value = timer.state.durationMs / 60000;
    start.type = reset.type = apply.type = 'button';
    start.className = 'primary';
    reset.textContent = 'Reiniciar';
    apply.textContent = 'Aplicar duración';

    const draw = () => {
      display.textContent = fmt(timer.remaining());
      start.textContent = timer.snapshot().running ? 'Pausar' : 'Iniciar';
    };

    start.onclick = () => {
      timer.snapshot().running ? timer.pause() : timer.start();
      draw();
    };
    reset.onclick = () => {
      timer.reset();
      draw();
    };
    apply.onclick = () => {
      const minutes = Number(input.value);
      if (Number.isInteger(minutes) && minutes > 0 && minutes <= 240) {
        timer.reset(minutes * 60000);
        draw();
      }
    };

    drawers.add(draw);
    draw();
    actions.append(start, reset);
    config.append(durationLabel, input, apply);
    row.append(title, display, actions, config);
    return row;
  }

  function openTimers() {
    const timers = window.getV3Timers?.();
    if (!timers) return;
    const previousFocus = document.activeElement;

    let dialog = document.getElementById('timerV3Dialog');
    if (!dialog) {
      dialog = document.createElement('section');
      dialog.id = 'timerV3Dialog';
      dialog.className = 'timer-v3-dialog';
      dialog.setAttribute('role', 'dialog');
      dialog.setAttribute('aria-modal', 'true');
      document.body.append(dialog);
    }

    drawers.clear();
    dialog.replaceChildren();
    const panel = document.createElement('div');
    const close = document.createElement('button');

    panel.className = 'timer-v3-panel';
    panel.append(Object.assign(document.createElement('h2'), { textContent: 'Contadores de clase' }));
    panel.append(timerRow('Presentación', timers.presentation), timerRow(timers.label, timers.topic));
    close.type = 'button';
    close.textContent = 'Cerrar';
    close.onclick = () => {
      drawers.clear();
      dialog.hidden = true;
      previousFocus?.focus();
    };
    panel.append(close);
    dialog.append(panel);
    dialog.hidden = false;
    dialog.onkeydown = event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        close.click();
      } else if (event.key === 'Tab') {
        const nodes = [...panel.querySelectorAll('button,input')].filter(node => !node.disabled);
        const first = nodes[0], last = nodes.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    close.focus();
  }

  document.querySelectorAll('.v3-timers button').forEach(button => {
    button.onclick = openTimers;
  });
  window.showClock = openTimers;
  document.addEventListener('keydown', event => {
    const timerDialog = document.getElementById('timerV3Dialog');
    if (event.key === 'Escape' && timerDialog && !timerDialog.hidden) {
      event.preventDefault();
      event.stopImmediatePropagation();
      timerDialog.querySelector('.timer-v3-panel > button').click();
      return;
    }
    if (event.key === 'Escape' && !view.hidden) {
      event.preventDefault();
      closeStudy.click();
    }
    if (event.key.toLowerCase() === 't' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      openTimers();
    }
  }, true);
  view.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const nodes = [...view.querySelectorAll('button,a,input')].filter(node => !node.disabled && node.getClientRects().length > 0 && node.tabIndex >= 0);
    const first = nodes[0];
    const last = nodes.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  const example = window.AcademicClassConfig.codeExample;
  const source = example && [...view.querySelectorAll('.study-nav button')].find(button => button.dataset.id === example.topic);
  if (source) source.addEventListener('click', () => {
    const target = view.querySelector('.study-content');
    if (!target.querySelector('.bash-example')) {
      const box = document.createElement('div');
      box.className = 'bash-example codebox';
      AcademicCodeEditor.render(box, { language: example.language, code: example.code });
      target.append(box);
    }
  });
})();
