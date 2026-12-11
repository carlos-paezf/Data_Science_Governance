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
    const incomplete = new Set();
    for (const entry of published) {
      for (const file of entry.data) {
        try { await loadScript(`${rootPath}${entry.base}${file}`); }
        catch (error) { failures.push(error.message); incomplete.add(entry.id); }
      }
    }
    // Una clase con algún archivo de datos ausente se excluye completa: datos parciales darían resultados engañosos.
    const classes = published
      .filter(c => !incomplete.has(c.id))
      .map(c => ({ ...c, data: global.AcademicRegistry.get(c.id) }))
      .filter(c => c.data && Array.isArray(c.data.topics) && Array.isArray(c.data.slides));
    published.forEach(c => { if (!classes.some(x => x.id === c.id) && !incomplete.has(c.id)) failures.push(`Datos incompletos de la clase ${c.id}`); });
    return { course, classes, failures };
  }

  global.AcademicLoader = { loadPublished, loadScript };
})(window);
