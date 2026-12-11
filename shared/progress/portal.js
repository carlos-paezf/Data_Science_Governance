(function () {
  'use strict';
  const config = window.AcademicClassConfig;
  const status = document.getElementById('class-progress');
  const progress = AcademicProgress.create(config.id, {
    getItem: key => window.localStorage.getItem(key),
    setItem: (key, value) => window.localStorage.setItem(key, value)
  });
  const topics = Object.keys(config.topics);
  function draw() {
    const state = progress.snapshot();
    const studied = topics.filter(id => state.studied.includes(id)).length;
    status.textContent = `Progreso local: ${studied} de ${topics.length} temas marcados como estudiados.`;
    if (!progress.available()) status.textContent += ' Almacenamiento local no disponible.';
  }
  const reset = document.createElement('button');
  reset.type = 'button';
  reset.className = 'progress-reset';
  reset.textContent = 'Reiniciar progreso de la clase 01';
  reset.addEventListener('click', () => {
    if (!window.confirm('¿Reiniciar el progreso local de la clase 01?')) return;
    progress.reset();
    draw();
  });
  status.after(reset);
  draw();
})();
