/* Clase 03 · configuración estructural. Contrato: docs/fases/02/contratos.md §2.1. Plan: docs/fases/03b/plan-academico.md */
AcademicRegistry.define('03', {
  title: 'Calidad e integridad de datos',
  shortTitle: 'Clase 03',
  // Sesión de 120 min: ingreso 10, primer bloque 45, descanso 10, segundo bloque 35, contingencia 10, cierre 10.
  // El contador de presentación cubre contenido + pausa (suma de los temas = 90). Las dos diapositivas de
  // contingencia (al final) consumen la reserva con el contador de su tema.
  session: { ingreso: 10, contenido: 80, pausa: 10, contingencia: 10, cierre: 10 },
  presentationMinutes: 90,
  guide: { pdf: 'guia-repaso.pdf', markdown: 'guia-repaso.md', label: 'Guía de repaso y apoyo' },
  lab: { href: 'laboratorios/calidad_integridad_colab.ipynb', label: 'Notebook de evaluación de calidad' },
  topics: [
    { id: 'conexion', name: 'Conexión con las clases 01 y 02', minutes: 5 },
    { id: 'fund', name: 'Fundamentos y dimensiones', minutes: 12 },
    { id: 'indicadores', name: 'Indicadores y evaluación', minutes: 15 },
    { id: 'integridad', name: 'Integridad y validaciones', minutes: 13 },
    { id: 'pausa', name: 'Descanso', minutes: 10 },
    { id: 'lab', name: 'Laboratorio de validación', minutes: 18 },
    { id: 'monitoreo', name: 'Monitoreo, remediación y gobernanza', minutes: 10 },
    { id: 'actividad', name: 'Actividad 2.1', minutes: 5 },
    { id: 'close', name: 'Cierre', minutes: 1 },
    { id: 'resources', name: 'Recursos autónomos', minutes: 1 }
  ],
  // Títulos idénticos al atributo data-title de cada diapositiva (sin etiquetas HTML).
  slides: [
    { id: 'introduccion', topic: 'conexion', title: 'Calidad e integridad de datos' },
    { id: 'puente-clases', topic: 'conexion', title: 'De transformar a medir' },
    { id: 'calidad-integridad', topic: 'fund', title: 'Calidad, integridad y adecuación al propósito' },
    { id: 'perfilar-validar-evaluar', topic: 'fund', title: 'Perfilar, limpiar, validar y evaluar' },
    { id: 'dimensiones-calidad', topic: 'fund', title: 'Dimensiones de calidad' },
    { id: 'exactitud', topic: 'fund', title: 'Exactitud (Accuracy)' },
    { id: 'completitud', topic: 'fund', title: 'Completitud (Completeness)' },
    { id: 'consistencia', topic: 'fund', title: 'Consistencia (Consistency)' },
    { id: 'iso-25012', topic: 'fund', title: 'ISO/IEC 25012: modelo, no métrica' },
    { id: 'anatomia-indicador', topic: 'indicadores', title: 'Anatomía de un indicador' },
    { id: 'no-evaluables', topic: 'indicadores', title: 'Conforme, no conforme, no evaluable' },
    { id: 'laboratorio-dimensiones', topic: 'indicadores', title: 'Laboratorio de dimensiones' },
    { id: 'umbrales-criticidad', topic: 'indicadores', title: 'Umbrales, criticidad y Quality Gates' },
    { id: 'simulador-quality-gate', topic: 'indicadores', title: 'Simulador de Quality Gates' },
    { id: 'tipos-integridad', topic: 'integridad', title: 'Integridad de datos' },
    { id: 'claves-restricciones', topic: 'integridad', title: 'Claves y restricciones' },
    { id: 'simulacion-integridad', topic: 'integridad', title: 'Laboratorio de integridad' },
    { id: 'decisiones-remediacion', topic: 'integridad', title: 'Corregir, aislar, rechazar, investigar' },
    { id: 'descanso', topic: 'pausa', title: '10 minutos' },
    { id: 'tecnicas-aseguramiento', topic: 'lab', title: 'Validar, normalizar, estandarizar' },
    { id: 'tres-normalizaciones', topic: 'lab', title: 'Tres significados de normalizar' },
    { id: 'pipeline-validacion', topic: 'lab', title: 'Pipeline de validación' },
    { id: 'reporte-calidad', topic: 'lab', title: 'Reporte de calidad: antes y después' },
    { id: 'monitoreo-historico', topic: 'monitoreo', title: 'Monitoreo histórico de calidad' },
    { id: 'incidencias-roles', topic: 'monitoreo', title: 'Incidencias, causas y responsables' },
    { id: 'actividad-21', topic: 'actividad', title: 'Actividad 2.1: diagnóstico de calidad' },
    { id: 'ruta-actividad', topic: 'actividad', title: 'Ruta hacia las clases 04 y 05' },
    { id: 'sintesis', topic: 'close', title: 'Medir con reglas, decidir con evidencia' },
    { id: 'recursos', topic: 'resources', title: 'Material de apoyo' },
    { id: 'contingencia-precision', topic: 'fund', title: 'Precisión, exactitud y Precision' },
    { id: 'contingencia-imputacion', topic: 'indicadores', title: 'Imputar no mejora la calidad' }
  ],
  resources: [
    { id: 'guia-03', name: 'Guía de repaso y apoyo · Clase 03', category: 'Guía', href: 'guia-repaso.pdf', description: 'Profundización de la clase en PDF: dimensiones de calidad, indicadores, integridad, técnicas de aseguramiento, monitoreo y gobernanza, con fórmulas, código, ejercicios y preguntas explicadas.' },
    { id: 'notebook-03', name: 'Notebook de evaluación de calidad', category: 'Laboratorio', href: 'laboratorios/calidad_integridad_colab.ipynb', description: 'Laboratorio en Python y Pandas para Google Colab: perfilamiento, reglas, completitud, validez, consistencia, exactitud frente a una referencia, unicidad, integridad referencial, umbrales, remediación y reporte sobre datos sintéticos.' },
    { id: 'recursos-03', name: 'Recursos complementarios de la Clase 03', category: 'Recursos', href: 'recursos/index.html', description: 'Orientaciones para el diagnóstico de calidad de la Actividad 2.1, ruta anticipada hacia integración y aprendizaje automático, y documentación de Pandas y SQL.' },
    { id: 'pandas-missing-03', name: 'Pandas · Datos faltantes', category: 'Documentación', href: 'https://pandas.pydata.org/docs/user_guide/missing_data.html', external: true, description: 'Representación de faltantes (NaN, None, NA) y funciones isna, notna y fillna.' },
    { id: 'pandas-merge-03', name: 'Pandas · merge e indicador de coincidencia', category: 'Documentación', href: 'https://pandas.pydata.org/docs/user_guide/merging.html', external: true, description: 'Uniones entre tablas y el parámetro indicator, útil para detectar registros huérfanos.' },
    { id: 'sqlite-constraints-03', name: 'SQLite · CREATE TABLE y restricciones', category: 'Documentación', href: 'https://www.sqlite.org/lang_createtable.html', external: true, description: 'PRIMARY KEY, NOT NULL, UNIQUE, CHECK y FOREIGN KEY en el dialecto SQLite.' }
  ]
});
