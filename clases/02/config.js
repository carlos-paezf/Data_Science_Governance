/* Clase 02 · configuración estructural. Contrato: docs/fases/02/contratos.md §2.1. Plan: docs/fases/03a/plan-academico.md */
AcademicRegistry.define('02', {
  title: 'Transformación y gobernanza de datos',
  shortTitle: 'Clase 02',
  // Sesión de 120 min. El contador de presentación cubre contenido + pausa (suma de los temas = 90).
  // Ingreso, contingencia y cierre administrativo quedan fuera de los contadores por tema.
  // Las tres diapositivas de contingencia (al final) consumen la reserva con el contador de su tema.
  session: { ingreso: 10, contenido: 80, pausa: 10, contingencia: 10, cierre: 10 },
  presentationMinutes: 90,
  guide: { pdf: 'guia-repaso.pdf', markdown: 'guia-repaso.md', label: 'Guía de repaso y apoyo' },
  lab: { href: 'laboratorios/transformacion_consultas_colab.ipynb', label: 'Notebook de transformación y consultas' },
  topics: [
    { id: 'conexion', name: 'Conexión con la Clase 01', minutes: 4 },
    { id: 'fund', name: 'Del dato crudo al dato utilizable', minutes: 6 },
    { id: 'etl', name: 'ETL y ELT', minutes: 10 },
    { id: 'limpieza', name: 'Limpieza y estandarización mínima', minutes: 18 },
    { id: 'pausa', name: 'Descanso', minutes: 10 },
    { id: 'lab', name: 'Laboratorio de transformación y consultas', minutes: 19 },
    { id: 'gob', name: 'Gestión y gobernanza', minutes: 12 },
    { id: 'roles', name: 'Roles responsables', minutes: 6 },
    { id: 'actividad', name: 'Actividad 1.1', minutes: 3 },
    { id: 'close', name: 'Cierre', minutes: 1 },
    { id: 'resources', name: 'Recursos autónomos', minutes: 1 }
  ],
  // Títulos idénticos al atributo data-title de cada diapositiva (sin etiquetas HTML).
  slides: [
    { id: 'introduccion', topic: 'conexion', title: 'Transformación y gobernanza de datos' },
    { id: 'puente-clase-01', topic: 'conexion', title: 'Del diagnóstico a la decisión' },
    { id: 'procesamiento-datos', topic: 'fund', title: 'Del dato crudo al dato utilizable' },
    { id: 'tres-ejes', topic: 'fund', title: 'Transformar, evaluar calidad, gobernar' },
    { id: 'etl-proceso', topic: 'etl', title: 'ETL: extraer, transformar, cargar' },
    { id: 'elt-comparacion', topic: 'etl', title: 'ELT: dónde y cuándo se transforma' },
    { id: 'simulacion-etl-elt', topic: 'etl', title: 'Observa dónde ocurre la transformación' },
    { id: 'limpieza-concepto', topic: 'limpieza', title: 'Limpiar es decidir, no solo borrar' },
    { id: 'faltantes-duplicados', topic: 'limpieza', title: 'Faltantes, duplicados e inconsistencias' },
    { id: 'tipos-estandarizacion', topic: 'limpieza', title: 'Tipos, formatos y categorías' },
    { id: 'bitacora-impacto', topic: 'limpieza', title: 'Qué cambió, por qué y con qué impacto' },
    { id: 'descanso', topic: 'pausa', title: '10 minutos' },
    { id: 'laboratorio-transformacion', topic: 'lab', title: 'Del dato crudo al dato ajustado' },
    { id: 'consultas-recuperacion', topic: 'lab', title: 'Una consulta es una pregunta precisa' },
    { id: 'simulacion-consultas', topic: 'lab', title: 'Consultar el conjunto ajustado' },
    { id: 'interpretar-resultados', topic: 'lab', title: 'De la cifra a la interpretación' },
    { id: 'gobernanza-concepto', topic: 'gob', title: 'Gobernanza: reglas, responsables y confianza' },
    { id: 'pilares-marcos', topic: 'gob', title: 'Pilares y marcos de gobernanza' },
    { id: 'estandares-datos', topic: 'gob', title: 'Estándar de datos: formatos y codificación' },
    { id: 'politicas-procedimientos', topic: 'gob', title: 'Política de acceso y procedimiento de gestión' },
    { id: 'ciclo-gobernanza', topic: 'gob', title: 'Un ciclo, no un documento' },
    { id: 'roles-owner-steward', topic: 'roles', title: 'Data Owner y Data Steward' },
    { id: 'caso-gobernanza', topic: 'roles', title: 'Asigna responsabilidades en un caso' },
    { id: 'actividad', topic: 'actividad', title: 'Del dato crudo al dato gobernado' },
    { id: 'sintesis', topic: 'close', title: 'Transformar con evidencia, gobernar con responsables' },
    { id: 'recursos', topic: 'resources', title: 'Material de apoyo' },
    { id: 'contingencia-eliminar-filas', topic: 'limpieza', title: 'Cuando eliminar filas cambia la población' },
    { id: 'contingencia-datos-personales', topic: 'gob', title: 'Política de acceso con datos personales' },
    { id: 'contingencia-linaje', topic: 'gob', title: 'Linaje y herramientas de apoyo' }
  ],
  resources: [
    { id: 'guia-02', name: 'Guía de repaso y apoyo · Clase 02', category: 'Guía', href: 'guia-repaso.pdf', description: 'Profundización de la clase en PDF: transformación, ETL y ELT, limpieza, consultas y gobernanza, con código, ejercicios y preguntas explicadas.' },
    { id: 'notebook-02', name: 'Notebook de transformación y consultas', category: 'Laboratorio', href: 'laboratorios/transformacion_consultas_colab.ipynb', description: 'Laboratorio en Python y Pandas para Google Colab: diagnóstico, limpieza, validación, comparación antes y después y consultas sobre datos sintéticos, con carga opcional del CSV de Telco Customer Churn.' },
    { id: 'recursos-02', name: 'Recursos complementarios de la Clase 02', category: 'Recursos', href: 'recursos/index.html', description: 'Orientaciones para la Actividad 1.1, lecturas de gobernanza y documentación de Pandas y SQL.' },
    { id: 'pandas-cleaning', name: 'Pandas · Trabajo con datos faltantes', category: 'Documentación', href: 'https://pandas.pydata.org/docs/user_guide/missing_data.html', external: true, description: 'Guía oficial sobre representación y tratamiento de valores faltantes en Pandas.' },
    { id: 'pandas-sql', name: 'Pandas · Comparación con SQL', category: 'Documentación', href: 'https://pandas.pydata.org/docs/getting_started/comparison/comparison_with_sql.html', external: true, description: 'Equivalencias oficiales entre operaciones SQL (SELECT, WHERE, GROUP BY, ORDER BY) y Pandas.' }
  ]
});
