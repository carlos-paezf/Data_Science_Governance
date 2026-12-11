/* Clase 04 · configuración estructural. Contrato: docs/fases/02/contratos.md §2.1. Plan: docs/fases/03c/plan-academico.md */
AcademicRegistry.define('04', {
  title: 'Integración de datos y arquitecturas analíticas',
  shortTitle: 'Clase 04',
  // Sesión de 120 min: ingreso 10, primer bloque 45, descanso 10, segundo bloque 35, contingencia 10, cierre 10.
  // El contador de presentación cubre contenido + pausa (suma de los temas = 90). Las dos diapositivas de
  // contingencia (al final) consumen la reserva con el contador de su tema.
  session: { ingreso: 10, contenido: 80, pausa: 10, contingencia: 10, cierre: 10 },
  presentationMinutes: 90,
  guide: { pdf: 'guia-repaso.pdf', markdown: 'guia-repaso.md', label: 'Guía de repaso y apoyo' },
  lab: { href: 'laboratorios/integracion_analitica_colab.ipynb', label: 'Notebook de integración y analítica' },
  topics: [
    { id: 'conexion', name: 'Conexión con la Clase 03', minutes: 4 },
    { id: 'integracion', name: 'Integración, consolidación y federación', minutes: 8 },
    { id: 'joins', name: 'Joins, cardinalidad y conflictos', minutes: 15 },
    { id: 'arquitecturas', name: 'Arquitecturas analíticas', minutes: 12 },
    { id: 'modelado', name: 'Modelado dimensional y datos maestros', minutes: 6 },
    { id: 'pausa', name: 'Descanso', minutes: 10 },
    { id: 'lab', name: 'Laboratorio de integración y agregación', minutes: 15 },
    { id: 'clasificacion', name: 'Clasificación supervisada', minutes: 7 },
    { id: 'clustering', name: 'Clustering con K-Means', minutes: 7 },
    { id: 'actividad', name: 'Actividad 2.1', minutes: 4 },
    { id: 'close', name: 'Cierre', minutes: 1 },
    { id: 'resources', name: 'Recursos autónomos', minutes: 1 }
  ],
  // Títulos idénticos al atributo data-title de cada diapositiva (sin etiquetas HTML).
  slides: [
    { id: 'introduccion', topic: 'conexion', title: 'Integración de datos y arquitecturas analíticas' },
    { id: 'puente-clases', topic: 'conexion', title: 'De medir la calidad a integrar fuentes' },
    { id: 'integracion-federacion', topic: 'integracion', title: 'Consolidar o federar' },
    { id: 'compatibilidad-linaje', topic: 'integracion', title: 'Esquema, semántica y linaje' },
    { id: 'fusion-joins', topic: 'joins', title: 'Simulador de JOIN' },
    { id: 'cardinalidad', topic: 'joins', title: 'Cardinalidad y expansión de filas' },
    { id: 'union-vs-join', topic: 'joins', title: 'Apilar no es unir' },
    { id: 'claves-nulas', topic: 'joins', title: 'Claves nulas: SQL frente a pandas' },
    { id: 'arquitecturas-analiticas', topic: 'arquitecturas', title: 'Comparador de arquitecturas' },
    { id: 'metodos-federacion', topic: 'arquitecturas', title: 'Compartir, intercambiar y sincronizar' },
    { id: 'eleccion-arquitectura', topic: 'arquitecturas', title: 'Elegir según el escenario' },
    { id: 'esquema-estrella', topic: 'modelado', title: 'Laboratorio dimensional' },
    { id: 'datos-maestros', topic: 'modelado', title: 'Datos maestros y fuente de verdad' },
    { id: 'descanso', topic: 'pausa', title: 'Descanso' },
    { id: 'laboratorio-integracion', topic: 'lab', title: 'Laboratorio de integración' },
    { id: 'laboratorio-agregacion', topic: 'lab', title: 'Laboratorio de agregación' },
    { id: 'preparacion-variables', topic: 'lab', title: 'Variables para el modelo sin fuga' },
    { id: 'aprendizaje-supervisado', topic: 'clasificacion', title: 'Aprender con etiquetas o sin ellas' },
    { id: 'arbol-decision', topic: 'clasificacion', title: 'Árbol de decisión paso a paso' },
    { id: 'metricas-clasificacion', topic: 'clasificacion', title: 'Matriz de confusión y métricas' },
    { id: 'kmeans', topic: 'clustering', title: 'K-Means paso a paso' },
    { id: 'interpretar-grupos', topic: 'clustering', title: 'Interpretar los grupos' },
    { id: 'actividad-21', topic: 'actividad', title: 'Actividad 2.1: pasos 6 a 8' },
    { id: 'cierre', topic: 'close', title: 'Cierre' },
    { id: 'recursos', topic: 'resources', title: 'Recursos autónomos' },
    { id: 'contingencia-granularidad', topic: 'modelado', title: 'Cuando el grano duplica' },
    { id: 'contingencia-accuracy', topic: 'clasificacion', title: 'Accuracy: calidad o modelo' }
  ],
  resources: [
    { id: 'guia-04', name: 'Guía de repaso y apoyo · Clase 04', category: 'Guía', href: 'guia-repaso.pdf', description: 'Profundización de la clase en PDF: integración y federación, joins y cardinalidad, arquitecturas analíticas, modelado dimensional, datos maestros, agregación, preparación de variables, clasificación y clustering, con código verificado, ejercicios y preguntas explicadas.' },
    { id: 'notebook-04', name: 'Notebook de integración y analítica', category: 'Laboratorio', href: 'laboratorios/integracion_analitica_colab.ipynb', description: 'Laboratorio en Python, pandas y scikit-learn para Google Colab o Jupyter: integración de tres fuentes sintéticas, joins, agregación, variables sin fuga, K-Means y árbol de decisión con semilla fija.' },
    { id: 'recursos-04', name: 'Recursos complementarios de la Clase 04', category: 'Recursos', href: 'recursos/index.html', description: 'Orientaciones para los pasos 6 a 8 de la Actividad 2.1, puente hacia la Clase 05 y documentación oficial de pandas, SQLite y scikit-learn.' },
    { id: 'pandas-merge-04', name: 'pandas · merge, join y concat', category: 'Documentación', href: 'https://pandas.pydata.org/docs/user_guide/merging.html', external: true, description: 'Uniones por clave (merge), apilado (concat) y los parámetros how, validate e indicator.' },
    { id: 'pandas-groupby-04', name: 'pandas · Group by', category: 'Documentación', href: 'https://pandas.pydata.org/docs/user_guide/groupby.html', external: true, description: 'Dividir, aplicar y combinar: agregaciones por grupo con sum, count, mean, min y max.' },
    { id: 'sqlite-select-04', name: 'SQLite · SELECT y JOIN', category: 'Documentación', href: 'https://www.sqlite.org/lang_select.html', external: true, description: 'Sintaxis de SELECT, tipos de JOIN, GROUP BY y funciones de agregación en el dialecto SQLite.' },
    { id: 'sklearn-kmeans-04', name: 'scikit-learn · Clustering (K-Means)', category: 'Documentación', href: 'https://scikit-learn.org/stable/modules/clustering.html#k-means', external: true, description: 'Algoritmo de Lloyd, inercia, inicialización y advertencias sobre la escala de las variables.' },
    { id: 'sklearn-tree-04', name: 'scikit-learn · Árboles de decisión', category: 'Documentación', href: 'https://scikit-learn.org/stable/modules/tree.html', external: true, description: 'Árboles de clasificación CART, criterio de Gini, profundidad máxima y lectura del árbol entrenado.' }
  ]
});
