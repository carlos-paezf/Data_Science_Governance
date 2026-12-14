/*
 * Manifiesto del curso: única lista de clases. Solo las clases `published` se cargan en
 * biblioteca, glosario, buscador y progreso. Añadir una clase = añadir su carpeta y su entrada.
 */
window.AcademicCourse = {
  title: 'Adquisición, gestión y gobernanza de datos',
  program: 'Especialización en Ciencia de Datos',
  classes: [
    { id: '01', title: 'Adquisición y exploración', date: '2026-12-14', status: 'published',
      summary: 'Fuentes, ciclo de vida, Batch vs. Streaming, almacenamiento y Data Profiling.',
      base: 'clases/01/', data: ['config.js', 'temas.js', 'conocimiento.js', 'ampliaciones.js', 'preguntas.js', 'guia-paginas.js'] },
    { id: '02', title: 'Transformación y gobernanza', date: '2026-12-21', status: 'published',
      summary: 'ETL y ELT, limpieza y estandarización, consultas, políticas y roles de gobernanza.',
      base: 'clases/02/', data: ['config.js', 'temas.js', 'conocimiento.js', 'ampliaciones.js', 'preguntas.js', 'guia-paginas.js'] },
    { id: '03', title: 'Calidad e integridad', date: '2026-12-28', status: 'published',
      summary: 'Dimensiones de calidad, reglas e indicadores, Quality Gates, integridad, remediación y monitoreo.',
      base: 'clases/03/', data: ['config.js', 'temas.js', 'conocimiento.js', 'ampliaciones.js', 'preguntas.js', 'guia-paginas.js'] },
    { id: '04', title: 'Integración y arquitectura', date: '2027-01-11', status: 'published',
      summary: 'Integración y federación, joins y cardinalidad, arquitecturas analíticas, modelado dimensional, agregación, clasificación y clustering.',
      base: 'clases/04/', data: ['config.js', 'temas.js', 'conocimiento.js', 'ampliaciones.js', 'preguntas.js', 'guia-paginas.js'] },
    { id: '05', title: 'Gobernanza avanzada e IA', date: '2027-01-18', status: 'published',
      summary: 'Adquisición y gestión avanzadas, calidad de datos para ML, anomalías con supervisión humana, integridad verificable con hashes y Blockchain, monitoreo de deriva y repaso de las cinco clases.',
      base: 'clases/05/', data: ['config.js', 'temas.js', 'conocimiento.js', 'ampliaciones.js', 'preguntas.js', 'guia-paginas.js'] }
  ],
  assessments: 'Fechas según el calendario del curso de este portal (confírmalas en el aula virtual). Actividad 1.1 · 27 dic. 2026 (40 %) | Actividad 2.1 · 19 ene. 2027 (50 %) | Cuestionario final · 20–22 ene. 2027 (10 %)'
};
