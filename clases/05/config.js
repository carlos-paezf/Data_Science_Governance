/* Clase 05 · configuración estructural. Contrato: docs/fases/02/contratos.md §2.1. Plan: docs/fases/03d/plan-academico.md */
AcademicRegistry.define('05', {
  title: 'Gobernanza avanzada e inteligencia artificial',
  shortTitle: 'Clase 05',
  // Sesión de 120 min: ingreso 10, primer bloque 45, descanso 10, segundo bloque 35, contingencia 10, cierre 10.
  // El contador de presentación cubre contenido + pausa (suma de los temas = 90). Las dos diapositivas de
  // contingencia (al final) consumen la reserva con el contador de su tema.
  session: { ingreso: 10, contenido: 80, pausa: 10, contingencia: 10, cierre: 10 },
  presentationMinutes: 90,
  guide: { pdf: 'guia-repaso.pdf', markdown: 'guia-repaso.md', label: 'Guía de repaso y apoyo' },
  lab: { href: 'laboratorios/calidad_ml_gobernanza_colab.ipynb', label: 'Notebook de calidad para ML, anomalías y trazabilidad' },
  topics: [
    { id: 'conexion', name: 'Conexión con las clases 01 a 04', minutes: 4 },
    { id: 'avanzadas', name: 'Adquisición y gestión avanzada', minutes: 8 },
    { id: 'calidad-ml', name: 'Calidad para Machine Learning', minutes: 13 },
    { id: 'ia-gobernanza', name: 'IA aplicada a calidad y gobernanza', minutes: 10 },
    { id: 'blockchain', name: 'Blockchain y trazabilidad', minutes: 10 },
    { id: 'pausa', name: 'Descanso', minutes: 10 },
    { id: 'monitoreo', name: 'Monitoreo y auditoría', minutes: 7 },
    { id: 'caso', name: 'Caso integrador', minutes: 15 },
    { id: 'actividad', name: 'Actividad 2.1', minutes: 7 },
    { id: 'repaso', name: 'Repaso general', minutes: 4 },
    { id: 'close', name: 'Cierre', minutes: 1 },
    { id: 'resources', name: 'Recursos autónomos', minutes: 1 }
  ],
  // Títulos idénticos al atributo data-title de cada diapositiva (sin etiquetas HTML).
  slides: [
    { id: 'introduccion', topic: 'conexion', title: 'Gobernanza avanzada e inteligencia artificial' },
    { id: 'puente-clases', topic: 'conexion', title: 'Del dato integrado al dato gobernado' },
    { id: 'adquisicion-avanzada', topic: 'avanzadas', title: 'Flujo de adquisición avanzada' },
    { id: 'gestion-avanzada', topic: 'avanzadas', title: 'Big Data, nube y Data Lake por capas' },
    { id: 'laboratorio-calidad-ml', topic: 'calidad-ml', title: 'Laboratorio de calidad y modelo' },
    { id: 'problemas-calidad-ml', topic: 'calidad-ml', title: 'Problemas de calidad que afectan a un modelo' },
    { id: 'entrenamiento-inferencia', topic: 'calidad-ml', title: 'Degradar el entrenamiento o la inferencia' },
    { id: 'detector-anomalias', topic: 'ia-gobernanza', title: 'Detector de anomalías' },
    { id: 'anomalia-error', topic: 'ia-gobernanza', title: 'Una anomalía no es un error' },
    { id: 'automatizacion-supervisada', topic: 'ia-gobernanza', title: 'Automatizar con supervisión humana' },
    { id: 'cadena-hashes', topic: 'blockchain', title: 'Cadena de hashes' },
    { id: 'alcance-blockchain', topic: 'blockchain', title: 'Qué garantiza Blockchain y qué no' },
    { id: 'descanso', topic: 'pausa', title: 'Descanso' },
    { id: 'monitor-deriva', topic: 'monitoreo', title: 'Monitor de datos y del modelo' },
    { id: 'tipos-deriva', topic: 'monitoreo', title: 'Drift, calidad o degradación' },
    { id: 'comite-gobernanza', topic: 'caso', title: 'Comité de gobernanza' },
    { id: 'roles-evidencias', topic: 'caso', title: 'Responsables, evidencias y decisiones' },
    { id: 'accion-formativa-2', topic: 'caso', title: 'Acción Formativa 2: foro' },
    { id: 'actividad-21', topic: 'actividad', title: 'Actividad 2.1: paso 9 y entrega' },
    { id: 'ruta-actividad', topic: 'actividad', title: 'La ruta completa de la Actividad 2.1' },
    { id: 'repaso-cinco-clases', topic: 'repaso', title: 'Las cinco clases en un mapa' },
    { id: 'cierre', topic: 'close', title: 'Cierre' },
    { id: 'recursos', topic: 'resources', title: 'Recursos autónomos' },
    { id: 'contingencia-fuga', topic: 'calidad-ml', title: 'Una variable que llega del futuro' },
    { id: 'contingencia-hash', topic: 'blockchain', title: 'Un hash no es una blockchain' }
  ],
  resources: [
    { id: 'guia-05', name: 'Guía de repaso y apoyo · Clase 05', category: 'Guía', href: 'guia-repaso.pdf', description: 'Profundización de la clase en PDF: técnicas avanzadas de adquisición y gestión, calidad para Machine Learning, detección de anomalías, IA aplicada a la calidad, hashes y Blockchain, monitoreo, auditoría y una síntesis de las cinco clases.' },
    { id: 'notebook-05', name: 'Notebook de calidad para ML, anomalías y trazabilidad', category: 'Laboratorio', href: 'laboratorios/calidad_ml_gobernanza_colab.ipynb', description: 'Laboratorio en Python, pandas, scikit-learn y hashlib para Google Colab o Jupyter: experimentos de calidad controlados, detección de anomalías, monitoreo de distribuciones y verificación con hashes sobre datos sintéticos.' },
    { id: 'recursos-05', name: 'Recursos complementarios de la Clase 05', category: 'Recursos', href: 'recursos/index.html', description: 'Orientación final de la Actividad 2.1 (pasos 1 a 10, con el paso 9), Acción Formativa 2 y documentación oficial de scikit-learn y hashlib.' },
    { id: 'repaso-global', name: 'Repaso global de la asignatura', category: 'Repaso', href: '../../repaso.html', description: 'Mapa de las cinco clases, conceptos esenciales, accesos a ampliaciones, guías y laboratorios, y preguntas formativas filtrables por clase y tema.' },
    { id: 'sklearn-isolation-05', name: 'scikit-learn · IsolationForest', category: 'Documentación', href: 'https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.IsolationForest.html', external: true, description: 'Documentación oficial del detector de anomalías Isolation Forest y sus parámetros (n_estimators, contamination, random_state).' },
    { id: 'sklearn-metricas-05', name: 'scikit-learn · métricas de clasificación', category: 'Documentación', href: 'https://scikit-learn.org/stable/modules/model_evaluation.html#classification-metrics', external: true, description: 'Matriz de confusión, accuracy, precision, recall y F1, incluido el tratamiento de denominadores cero.' },
    { id: 'hashlib-05', name: 'Python · hashlib', category: 'Documentación', href: 'https://docs.python.org/3/library/hashlib.html', external: true, description: 'Funciones hash seguras de la biblioteca estándar de Python, incluida SHA-256.' }
  ]
});
