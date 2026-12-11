/*
 * Carga los datos de las clases publicadas declaradas en curso.js mediante scripts clásicos
 * (compatible con file:// y GitHub Pages). Las clases planificadas nunca se cargan ni se indexan.
 */
(function (global) {
  'use strict';

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = () => reject(new Error(`No se pudo cargar ${src}`));
      document.head.append(script);
    });
  }

  /** @param {string} rootPath ruta relativa de la página a la raíz del sitio (p. ej. '../'). */
  async function loadPublished(rootPath = '') {
    const course = global.AcademicCourse;
    if (!course) throw new Error('No se encontró el manifiesto curso.js');
    const published = course.classes.filter(c => c.status === 'published');
    const failures = [];
    for (const entry of published) {
      for (const file of entry.data) {
        try { await loadScript(`${rootPath}${entry.base}${file}`); }
        catch (error) { failures.push(error.message); }
      }
    }
    return { course, classes: published.map(c => ({ ...c, data: global.AcademicRegistry.get(c.id) })).filter(c => c.data), failures };
  }

  global.AcademicLoader = { loadPublished, loadScript };
})(window);
