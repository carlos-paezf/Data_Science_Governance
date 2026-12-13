/*
 * Carga los datos de las clases publicadas declaradas en curso.js mediante scripts clásicos
 * (compatible con file:// y GitHub Pages). Las clases planificadas nunca se cargan ni se indexan.
 *
 * Fase 4 (OPT-03/04):
 *  - Perfiles: cada página pide solo los archivos de datos que usa (subconjunto de `data` del manifiesto;
 *    no hay un segundo catálogo). Los nombres de perfil son genéricos: no contienen datos de clase.
 *  - Concurrencia con orden: los scripts se descargan en paralelo y se ejecutan en el orden de inserción
 *    (`async = false`), que es el orden del manifiesto.
 *  - Deduplicación: una URL se inserta una sola vez; las solicitudes en curso se reutilizan. Un fallo se
 *    olvida para permitir reintentar. Los scripts ya presentes en la página (etiquetas estáticas) cuentan
 *    como cargados.
 */
(function (global) {
  'use strict';

  /** Archivos (sin extensión) que necesita cada página. `completo` = todos los del manifiesto. */
  const PROFILES = Object.freeze({
    portal: ['config'],
    progreso: ['config', 'preguntas'],
    glosario: ['config', 'conocimiento', 'guia-paginas'],
    biblioteca: ['config', 'temas', 'conocimiento', 'ampliaciones', 'guia-paginas'],
    repaso: ['config', 'conocimiento'],
    preguntas: ['preguntas'],
    completo: null
  });

  const requests = new Map(); // URL absoluta -> Promise

  const absolute = src => new URL(src, document.baseURI).href;

  function alreadyInPage(url) {
    return [...document.scripts].some(s => s.src && s.src === url && !s.dataset.academicLoader);
  }

  function loadScript(src) {
    const url = absolute(src);
    if (requests.has(url)) return requests.get(url);
    if (alreadyInPage(url)) { const done = Promise.resolve(); requests.set(url, done); return done; }
    const promise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.async = false; // descarga en paralelo, ejecución en orden de inserción
      script.dataset.academicLoader = 'true';
      script.onload = () => resolve();
      script.onerror = () => {
        script.remove();
        requests.delete(url); // permite reintentar
        reject(new Error(`No se pudo cargar ${src}`));
      };
      document.head.append(script);
    });
    requests.set(url, promise);
    return promise;
  }

  const stem = file => file.replace(/\.js$/, '');

  function filesFor(entry, profile) {
    const wanted = profile == null ? null : (Array.isArray(profile) ? profile : PROFILES[profile]);
    if (wanted === undefined) throw new Error(`Perfil de carga desconocido: ${profile}`);
    return wanted === null ? entry.data.slice() : entry.data.filter(f => wanted.includes(stem(f)));
  }

  /** Carga (una vez) los archivos de un perfil para una clase. Resuelve con la lista de fallos. */
  async function loadClass(entry, profile, rootPath = '') {
    const files = filesFor(entry, profile);
    const results = await Promise.allSettled(files.map(f => loadScript(`${rootPath}${entry.base}${f}`)));
    return results.filter(r => r.status === 'rejected').map(r => r.reason.message);
  }

  /**
   * @param {string} rootPath ruta relativa de la página a la raíz del sitio (p. ej. '../').
   * @param {{profile?: string|string[]}} options perfil de carga; por omisión `completo`.
   */
  async function loadPublished(rootPath = '', { profile = 'completo' } = {}) {
    const course = global.AcademicCourse;
    if (!course) throw new Error('No se encontró el manifiesto curso.js');
    const published = course.classes.filter(c => c.status === 'published');
    // Todas las clases se solicitan a la vez; cada script se ejecuta en el orden de inserción.
    const outcomes = await Promise.all(published.map(entry => loadClass(entry, profile, rootPath)));
    const failures = [];
    const incomplete = new Set();
    outcomes.forEach((errors, i) => { if (errors.length) { failures.push(...errors); incomplete.add(published[i].id); } });
    // Una clase con algún archivo de datos ausente se excluye completa: datos parciales darían resultados engañosos.
    const classes = published
      .filter(c => !incomplete.has(c.id))
      .map(c => ({ ...c, data: global.AcademicRegistry.get(c.id) }))
      .filter(c => c.data && Array.isArray(c.data.topics) && Array.isArray(c.data.slides));
    published.forEach(c => { if (!classes.some(x => x.id === c.id) && !incomplete.has(c.id)) failures.push(`Datos incompletos de la clase ${c.id}`); });
    return { course, classes, failures };
  }

  global.AcademicLoader = { loadPublished, loadClass, loadScript, PROFILES };
})(window);
