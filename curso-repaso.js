/* Datos del repaso global de la asignatura (nivel de curso, no de una clase concreta).
   Los conceptos se referencian por id del catálogo de cada clase (conocimiento.js); los accesos a
   ampliaciones por id de diapositiva. tests/unit/repaso.test.mjs comprueba que todos existen.
   Fuentes: resultados de aprendizaje de la Ruta general (p. 4); ponderaciones (p. 11); el resto es
   elaboración didáctica que conecta las cinco clases. */
window.AcademicReview = {
  outcomes: {
    source: 'Ruta de aprendizaje general, p. 4 (resultados de aprendizaje de la asignatura).',
    items: [
      'Analizar grandes volúmenes de datos para el reconocimiento de patrones a partir de procesos adecuados de adquisición, gestión y gobernanza de los datos.',
      'Reflexionar críticamente sobre la calidad, integración y gobernanza de datos provenientes de múltiples fuentes y contextos.',
      'Aplicar medidas efectivas para salvaguardar la privacidad, seguridad e integridad de los datos en todas las etapas del proceso.',
      'Gestionar de manera segura, ética y responsable los datos, cumpliendo la normatividad, las políticas institucionales y los marcos de gobernanza.',
      'Diseñar procesos básicos de evaluación de calidad e integración de datos con validación, normalización e integración o federación.'
    ]
  },
  // Pregunta guía, conceptos esenciales y ampliaciones clave por clase (elaboración didáctica).
  classes: {
    '01': {
      question: '¿De dónde viene el dato, cómo se captura y qué se sabe de él antes de usarlo?',
      essentials: ['ciclo-vida-dato', 'adquisicion', 'fuente-datos', 'batch', 'streaming', 'data-profiling', 'trazabilidad', 'data-contract'],
      slides: ['ciclo-vida', 'adquisicion', 'batch-streaming', 'perfilamiento']
    },
    '02': {
      question: '¿Cómo se transforma el dato y quién decide sobre él?',
      essentials: ['transformacion-datos', 'etl', 'elt', 'limpieza-datos', 'gobernanza-datos', 'politica-datos', 'data-owner', 'data-steward'],
      slides: ['etl-proceso', 'limpieza-concepto', 'gobernanza-concepto', 'roles-owner-steward']
    },
    '03': {
      question: '¿Cuánto se puede confiar en el dato y cómo se demuestra?',
      essentials: ['dimension-calidad', 'exactitud-datos', 'completitud-datos', 'consistencia-datos', 'integridad-referencial', 'quality-gate', 'remediacion-datos', 'monitoreo-calidad'],
      slides: ['dimensiones-calidad', 'umbrales-criticidad', 'tipos-integridad', 'monitoreo-historico']
    },
    '04': {
      question: '¿Cómo se unen fuentes distintas sin perder ni duplicar información, y qué se analiza después?',
      essentials: ['integracion-datos', 'federacion-datos', 'cardinalidad-relacion', 'data-lakehouse', 'esquema-estrella', 'clasificacion-supervisada', 'matriz-confusion', 'k-means'],
      slides: ['fusion-joins', 'arquitecturas-analiticas', 'arbol-decision', 'kmeans']
    },
    '05': {
      question: '¿Cómo se gobiernan los datos cuando alimentan modelos, alertas y registros verificables?',
      essentials: ['calidad-datos-ml', 'deteccion-anomalias', 'supervision-humana', 'funcion-hash', 'blockchain', 'data-drift', 'auditoria-datos', 'comite-gobernanza'],
      slides: ['laboratorio-calidad-ml', 'detector-anomalias', 'cadena-hashes', 'monitor-deriva']
    }
  },
  // Relaciones transversales del mapa: cada una enlaza conceptos de clases distintas.
  relations: [
    { label: 'Trazabilidad de punta a punta', concepts: ['trazabilidad', 'linaje', 'registro-transformaciones', 'cadena-hashes'], text: 'Lo que se registra al adquirir (01) y transformar (02) es lo que permite auditar una integración (04) y verificar una evidencia (05).' },
    { label: 'De la calidad del dato a la calidad del modelo', concepts: ['valores-faltantes', 'completitud-datos', 'particion-entrenamiento-prueba', 'calidad-datos-ml'], text: 'Los defectos diagnosticados en las clases 01 y 03 reaparecen como sesgo o degradación cuando el dato entrena un modelo (04 y 05).' },
    { label: 'Medir, vigilar y decidir', concepts: ['indicador-calidad', 'monitoreo-calidad', 'data-drift', 'alerta-monitoreo'], text: 'Los indicadores y umbrales de la Clase 03 se extienden a las distribuciones y al rendimiento del modelo en producción (05).' },
    { label: 'Responsables y decisiones', concepts: ['data-owner', 'data-steward', 'data-custodian', 'comite-gobernanza'], text: 'Los roles de la Clase 02 (propietario y administrador; el custodio es ampliación externa) deciden sobre las incidencias de calidad (03), los conflictos de integración (04) y las alertas de modelos (05).' },
    { label: 'Fuga de información', concepts: ['fuga-informacion', 'particion-entrenamiento-prueba', 'escalamiento-variables'], text: 'Lo que el modelo no debería ver al entrenar (01, 04) condiciona si sus métricas son creíbles (05).' }
  ],
  assessments: 'Cuestionario final: 20–22 ene. 2027 (calendario del curso), 10 % de la asignatura (Ruta general, p. 11). Las preguntas de este repaso son formativas: no reproducen el cuestionario oficial.'
};
