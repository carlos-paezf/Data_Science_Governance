/* Clase 01 · configuración estructural. Contrato: docs/fases/02/contratos.md §2.1 */
AcademicRegistry.define('01', {
  title: 'Adquisición y exploración de datos',
  shortTitle: 'Clase 01',
  // Sesión de 120 min. El contador de presentación cubre contenido + pausa (suma de los temas = 90).
  // Ingreso, contingencia y cierre administrativo quedan fuera de los contadores por tema.
  // La diapositiva de reserva (capacidad-cola) consume la contingencia con el contador del tema stream.
  session: { ingreso: 10, contenido: 80, pausa: 10, contingencia: 10, cierre: 10 },
  presentationMinutes: 90,
  guide: { pdf: 'guia-repaso.pdf', markdown: 'guia-repaso.md', label: 'Guía de repaso y apoyo' },
  lab: { href: 'laboratorios/data_profiling_colab.ipynb', label: 'Notebook de Data Profiling' },
  topics: [
    { id: 'fund', name: 'Fundamentos del dato', minutes: 12 },
    { id: 'acq', name: 'Requerimientos y adquisición', minutes: 8 },
    { id: 'src', name: 'Fuentes, formatos y mecanismos', minutes: 10 },
    { id: 'quality', name: 'Calidad por diseño', minutes: 6 },
    { id: 'stream', name: 'Batch, streaming y capacidad', minutes: 12 },
    { id: 'store', name: 'Almacenamiento y uso', minutes: 8 },
    { id: 'pausa', name: 'Descanso', minutes: 10 },
    { id: 'case', name: 'Caso Telco Customer Churn', minutes: 4 },
    { id: 'profile', name: 'Data Profiling', minutes: 15 },
    { id: 'activity', name: 'Actividad aplicada', minutes: 3 },
    { id: 'close', name: 'Cierre', minutes: 1 },
    { id: 'resources', name: 'Recursos autónomos', minutes: 1 }
  ],
  // `title` debe coincidir con data-title de cada .slide (verificado en tests/e2e).
  slides: [
    { id: 'introduccion', topic: 'fund', title: 'Adquisición y exploración de datos' },
    { id: 'problema-requisitos', topic: 'fund', title: '¿Qué datos necesitamos para decidir?' },
    { id: 'ruta-aprendizaje', topic: 'fund', title: 'Cinco encuentros. Dos entregas.' },
    { id: 'dato-evidencia', topic: 'fund', title: 'Dato → información → conocimiento' },
    { id: 'ciclo-vida', topic: 'fund', title: 'Ciclo de vida del dato' },
    { id: 'adquisicion', topic: 'acq', title: 'Adquirir no es solo recopilar' },
    { id: 'fuentes', topic: 'acq', title: '¿De dónde provienen los datos?' },
    { id: 'formatos', topic: 'src', title: 'La estructura condiciona el procesamiento' },
    { id: 'mecanismos', topic: 'src', title: 'Del sistema de origen al repositorio' },
    { id: 'calidad', topic: 'quality', title: 'Calidad por diseño' },
    { id: 'batch-streaming', topic: 'stream', title: 'Batch vs. Streaming' },
    { id: 'simulacion-procesamiento', topic: 'stream', title: 'Observa los eventos en movimiento' },
    { id: 'almacenamiento', topic: 'store', title: '¿Dónde almacenamos los datos?' },
    { id: 'consulta-prediccion', topic: 'store', title: 'Recuperar datos para generar valor' },
    { id: 'descanso', topic: 'pausa', title: '10 minutos' },
    { id: 'caso-telco', topic: 'case', title: 'Telco Customer Churn' },
    { id: 'perfilamiento', topic: 'profile', title: 'Data Profiling: observar antes de limpiar' },
    { id: 'carga-inspeccion', topic: 'profile', title: '01 · Cargar e inspeccionar' },
    { id: 'tipos', topic: 'profile', title: '02 · Identificar tipos y variables críticas' },
    { id: 'laboratorio-perfilamiento', topic: 'profile', title: 'Del código a la evidencia' },
    { id: 'actividad', topic: 'activity', title: 'Del dato crudo al dato gobernado' },
    { id: 'sintesis', topic: 'close', title: 'Antes de transformar, comprende.' },
    { id: 'recursos', topic: 'resources', title: 'Material de apoyo' },
    { id: 'capacidad-cola', topic: 'stream', title: '¿Qué pasa si llegan demasiados eventos?' }
  ],
  resources: [
    { id: 'guia-01', name: 'Guía de repaso y apoyo · Clase 01', category: 'Guía', href: 'guia-repaso.pdf', description: 'Profundización académica de la clase en PDF, con índice navegable, diagramas, código y preguntas de repaso.' },
    { id: 'notebook-01', name: 'Notebook de Data Profiling', category: 'Laboratorio', href: 'laboratorios/data_profiling_colab.ipynb', description: 'Laboratorio en Python y Pandas con una muestra sintética y carga manual del CSV de Telco Customer Churn.' },
    { id: 'recursos-01', name: 'Recursos complementarios de la Clase 01', category: 'Recursos', href: 'recursos/index.html', description: 'Dataset, documentación de Pandas y materiales de análisis exploratorio.' },
    { id: 'kaggle-telco', name: 'Telco Customer Churn · Kaggle', category: 'Dataset', href: 'https://www.kaggle.com/datasets/blastchar/telco-customer-churn', external: true, description: 'Conjunto público de abandono de clientes de telecomunicaciones utilizado en el caso de la clase. Requiere cuenta en Kaggle para descargar.' },
    { id: 'pandas-docs', name: 'Documentación de Pandas', category: 'Documentación', href: 'https://pandas.pydata.org/docs/', external: true, description: 'Referencia oficial de funciones de carga, inspección y conversión usadas en el laboratorio.' }
  ]
});
