import { p, h, list, table, flow, callout, q, refs, formula, code, G, fx, pc, dif, sdif, mul, sv, xp, ds, dlen, elen, llamadas, LIB, DID } from './helpers.mjs';

const E = id => 'ml.experimentos.' + id;
const m = (id, k, d) => fx(E(id) + '.' + k, d);
const W = (id, k, d) => fx('monitoreo.ventanas.' + id + '.' + k, d);
const ntest = () => fx('ml.experimentos.E0.accuracy_frac.den');

export default {
  'actividad-21': {
    kind: 'academic',
    context: "Orientación del paso 9 de la Actividad 2.1: explicar cómo una tecnología emergente, Inteligencia Artificial o Blockchain, podría fortalecer la estrategia de calidad, integración y gobernanza que propusiste. La clase orienta con preguntas y con un mapa conceptual; no resuelve la actividad, no exige implementar y no añade criterios a la rúbrica.",
    concepts: ['ia-gobernanza', 'blockchain', 'uso-transparente-ia', 'supervision-humana', 'deteccion-anomalias', 'cadena-hashes', 'monitoreo-modelos', 'auditoria-datos', 'trazabilidad', 'registro-auditoria'],
    guide: { section: G.g8 },
    sections: {
      fundamentos: [
        h("Qué pide el paso 9"),
        p("La Actividad 2.1 pondera el 50 % de la calificación (Actividad 2.1, p. 2; Ruta de aprendizaje general, pp. 8–11) y es **individual**. Su fecha de entrega, el 19 de enero de 2027, procede del calendario del curso y no de los documentos institucionales; confirma la fecha vigente en el aula. El paso 9 (Actividad 2.1, pp. 4–5) pide **explicar** cómo una tecnología emergente, Inteligencia Artificial **o** Blockchain, podría fortalecer la estrategia de calidad, integración y gobernanza que propusiste, mediante aspectos como la automatización de controles de calidad, la trazabilidad, la auditoría y el monitoreo de los datos."),
        list([
          "**El verbo es «explica»:** se pide una explicación argumentada, no un desarrollo técnico ni una implementación. No se exige programar IA ni Blockchain.",
          "**Una tecnología:** el paso habla de «una tecnología emergente (IA o Blockchain)». El documento no aclara si puede combinarse; consulta al docente antes de usar ambas.",
          "**La tecnología «podría» fortalecer tu estrategia:** se refiere a la estrategia que propusiste en los pasos 3 a 8, con tu escenario y tu dataset; no a un caso genérico.",
          "**Los aspectos a) a d) son orientativos** («aspectos como»): son los ejes sugeridos, no una lista exhaustiva ni obligatoria."
        ]),
        table("Los cuatro aspectos del paso 9 y los conceptos de la clase que los iluminan", ['Aspecto (Actividad 2.1, pp. 4–5)', 'Conceptos de la clase para pensar en él', 'Pregunta que orienta, sin respuesta'], [
          ['a) Automatización de controles de calidad', 'Reglas deterministas, detección de anomalías, anomalía frente a error, supervisión humana', '¿Qué control de tu estrategia se ejecuta hoy a mano y qué criterio de aceptación tendría?'],
          ['b) Trazabilidad', 'Linaje, metadatos, cadena de hashes, anclaje externo, registro de auditoría', '¿Qué registro de tu estrategia necesitaría demostrarse inalterado y quién lo verificaría?'],
          ['c) Auditoría', 'Auditoría de datos, evidencias, registro de decisiones, roles', '¿Qué decisiones querrías poder reconstruir y con qué evidencia?'],
          ['d) Monitoreo de los datos', 'PSI, KS, nulos, degradación del modelo, alertas', '¿Qué cambiaría en tus datos con el tiempo y cómo te darías cuenta?']
        ]),
        callout('warning', "Lo que la clase no hace", "No resuelve el paso 9, no ofrece un texto modelo ni reproduce preguntas del cuestionario final (20 al 22 de enero de 2027, 10 %, según el calendario del curso). Tampoco añade criterios: la rúbrica tiene cuatro, con valores de 30, 30, 25 y 15 % (Actividad 2.1, pp. 7–8). El aporte de las tecnologías emergentes se valora dentro del criterio de diseño de la estrategia de gestión, integración y gobernanza, de 25 %.")
      ],
      aplicacion: [
        h("Cómo usar lo visto en la clase sin copiar un modelo"),
        list([
          "**Parte de tu estrategia, no de la tecnología.** Ubica primero qué control, qué registro, qué decisión o qué indicador de tu propuesta podría beneficiarse; después elige la tecnología.",
          "**Explica el cómo y el límite.** Una explicación sólida dice qué haría la tecnología y qué no garantiza (una alerta no es un error confirmado; un hash prueba integridad, no veracidad; la inmutabilidad depende de supuestos).",
          "**Cita de dónde viene cada idea.** Distingue lo que apoya el libro (" + LIB('pp. 83–85 y 89–90') + ") de tu propia elaboración, y declara el uso de IA si la usaste (Ruta de aprendizaje general, p. 11).",
          "**Mantén el alcance:** una tecnología, la estrategia que propusiste, sin necesidad de código. Lo que sí necesitas es coherencia con tu escenario."
        ]),
        callout('tip', "Una comprobación antes de entregar", "Lee tu explicación del paso 9 y pregúntate: ¿se entiende sin haber visto la clase? ¿está atada a tu escenario? ¿dice qué no garantiza? Si alguna respuesta es no, todavía no está lista."),
        p("El detalle de la ruta completa, con los pasos 1 a 10 y el ítem 11, está en la diapositiva siguiente y en la guía. La política de uso transparente de la IA aplica a toda la actividad (Ruta de aprendizaje general, p. 11).")
      ],
      repaso: [
        q("¿Cuántas tecnologías debes elegir en el paso 9 y qué se te pide hacer con ella?", "El paso habla de una tecnología (Inteligencia Artificial o Blockchain). Se pide explicar cómo podría fortalecer la estrategia de calidad, integración y gobernanza que propusiste, no implementarla."),
        q("¿Los aspectos a) a d) del paso 9 son obligatorios?", "No. El paso los introduce con «aspectos como», es decir, como ejes orientativos: automatización de controles de calidad, trazabilidad, auditoría y monitoreo de los datos. Tu explicación puede apoyarse en ellos, pero no se restringe a ellos."),
        q("¿Dónde se valora el aporte de la tecnología emergente en la rúbrica?", "En el criterio de diseño de la estrategia de gestión, integración y gobernanza de datos, que vale el 25 % (Actividad 2.1, pp. 7–8). Los otros tres criterios valen 30, 30 y 15 %; la clase no agrega criterios."),
        refs([
          'Actividad 2.1, pp. 2 y 4–5 (porcentaje, tipo individual y paso 9) y pp. 7–8 (rúbrica de cuatro criterios: 30, 30, 25 y 15 %)',
          'Ruta de aprendizaje general, pp. 8–11 (ponderación) y p. 11 (política de uso transparente de IA)',
          'Calendario del curso (curso.js): entrega 19 de enero de 2027; cuestionario final 20 a 22 de enero de 2027'
        ])
      ]
    }
  },

  'ruta-actividad': {
    kind: 'academic',
    context: "Mapa de la Actividad 2.1 completa, de los pasos 1 a 10 y el ítem 11 de criterios técnicos, con la clase donde se orienta cada paso. Incluye una matriz de mapeo para el paso 9 (aspectos a) a d) frente a IA y Blockchain, límites y evidencia), que no contiene respuestas redactadas: sirve para ubicar conceptos de la clase y decidir qué explicar.",
    concepts: ['ia-gobernanza', 'blockchain', 'uso-transparente-ia', 'quality-gate', 'integracion-datos', 'auditoria-datos', 'monitoreo-modelos', 'trazabilidad', 'evidencia'],
    guide: { section: G.g8 },
    sections: {
      fundamentos: [
        h("Pasos 1 a 10 y criterios técnicos"),
        p("La Actividad 2.1 es una carpeta individual de la Sección Formativa 2, con un peso del 50 % (Actividad 2.1, p. 2). La clase consolida la orientación de los pasos 3 a 5 (Clase 03), 6 a 8 (Clase 04) y 9 y 10 (Clase 05); los pasos 1 y 2 son preparatorios. El mapa de dónde se trabaja cada paso es **Elaboración didáctica**."),
        table("La ruta completa de la actividad", ['Paso', 'Qué pide (Actividad 2.1)', 'Dónde se orienta'], [
          ['1', 'Elegir un escenario y justificar la elección (pp. 2–3)', 'Preparatorio; se apoya en el perfilado de la Clase 01'],
          ['2', 'Proponer un dataset público y describir origen, propósito, tipo de fuente y relación con el escenario (p. 3)', 'Preparatorio'],
          ['3', 'Identificar al menos tres fuentes, con tipo, formato y posibles problemas de calidad (p. 3)', 'Clase 03'],
          ['4', 'Diagnóstico de calidad del dataset en Python con pandas (p. 3)', 'Clase 03'],
          ['5', 'Preparación: validación, normalización y estandarización, documentando los cambios (pp. 3–4)', 'Clase 03'],
          ['6', 'Integrar el dataset con una fuente adicional (p. 4)', 'Clase 04'],
          ['7', 'Estrategia de gestión e integración: arquitectura, mecanismos y justificación técnica (p. 4)', 'Clase 04'],
          ['8', 'Agregación, transformaciones y clustering o clasificación supervisada, con análisis (p. 4)', 'Clase 04'],
          ['9', 'Explicar cómo una tecnología emergente (IA o Blockchain) podría fortalecer la estrategia (pp. 4–5)', 'Clase 05'],
          ['10', 'Documento que consolide la actividad (contexto, metodología, análisis técnico y resultados) y evidencias: notebook ejecutado, dataset final y carpeta en Drive o SharePoint con enlace público (p. 5)', 'Clase 05'],
          ['11', 'Criterios técnicos: normas institucionales de presentación, referencias en APA 7, notebook ejecutado, dataset final, carpeta con acceso público y entrega en PDF (p. 5)', 'Aplica a toda la entrega']
        ]),
        h("Matriz de mapeo del paso 9"),
        callout('warning', "Mapa de orientación, no una respuesta", "Esta matriz no contiene texto redactado como respuesta ni un modelo de explicación. Señala dónde se trabaja cada idea en la clase y qué límites conviene considerar. El paso menciona una tecnología (IA o Blockchain); consulta al docente antes de combinarlas. No se exige implementar: se pide explicar cómo podría fortalecer tu estrategia."),
        table("Mapeo del paso 9 (aspectos a) a d))", ['Aspecto', 'IA: conceptos de la clase', 'Blockchain: conceptos de la clase', 'Qué no garantiza (límites)', 'Evidencia sugerida (orientación didáctica, no exigida)'], [
          ['a) Automatización de controles de calidad', 'Detección de anomalías, clasificación de incidencias, supervisión humana', 'Registro de reglas y resultados de controles con hash', 'IA: una alerta no es un error confirmado. Blockchain: un hash no prueba veracidad', 'En tu documento: qué control de tu estrategia y con qué criterio de aceptación'],
          ['b) Trazabilidad', 'Clasificación y etiquetado de eventos; metadatos y linaje', 'Cadena de hashes, anclaje externo, registro de auditoría', 'IA: depende de datos de entrenamiento y de supervisión. Blockchain: la inmutabilidad es práctica y depende de supuestos', 'Qué registro de tu estrategia debe demostrarse inalterado y quién lo verifica'],
          ['c) Auditoría', 'Supervisión humana, uso transparente de IA, registro de decisiones', 'Verificación de integridad de registros, anclaje', 'Ninguna sustituye la decisión autorizada ni al auditor independiente', 'Qué decisiones se reconstruirían y con qué evidencias'],
          ['d) Monitoreo de los datos', 'Monitoreo de modelos, data drift, concept drift, PSI y KS', 'Registro verificable de los resultados del monitoreo', 'El data drift no implica degradación; sin etiquetas no hay métricas de rendimiento', 'Qué indicadores, con qué umbral como criterio operativo y qué responsables']
        ])
      ],
      aplicacion: [
        h("Dónde buscar cada pieza"),
        list([
          "**Pasos 3 a 5:** la Clase 03 trabaja dimensiones de calidad, reglas, indicadores, quality gates, remediación y monitoreo; el notebook de la Clase 03 sirve de guía.",
          "**Pasos 6 a 8:** la Clase 04 trabaja integración, joins, arquitecturas, modelado, agregación, clasificación y clustering.",
          "**Paso 9:** las diapositivas de IA y de Blockchain de esta clase, la guía de repaso y apoyo y las lecturas del libro (pp. 83–90).",
          "**Paso 10 e ítem 11:** reúne el documento (contexto, metodología, análisis técnico y resultados), el notebook ejecutado, el dataset final y el enlace público de la carpeta, en PDF y con referencias APA 7."
        ]),
        callout('info', "Rúbrica (cuatro criterios)", "Análisis de la calidad e integración de los datos (30 %), aplicación de técnicas de preparación y análisis (30 %), diseño de la estrategia de gestión, integración y gobernanza (25 %) y calidad técnica de la documentación y de las evidencias (15 %) (Actividad 2.1, pp. 7–8). La clase no añade criterios."),
        p("La entrega es el 19 de enero de 2027 y el cuestionario final se abre del 20 al 22 de enero de 2027 con un peso del 10 % (calendario del curso). Cuando uses herramientas de IA en algún paso, indica de forma transparente cuáles y en qué grado (Ruta de aprendizaje general, p. 11). La clase no reproduce preguntas del cuestionario ni presenta una solución de la actividad.")
      ],
      repaso: [
        q("¿Qué incluye el paso 10 y qué incluye el ítem 11?", "El paso 10 pide un documento que consolide la actividad (contexto, metodología, análisis técnico y resultados) y evidencias: notebook ejecutado, dataset final y una carpeta en Drive o SharePoint con enlace público. El ítem 11, criterios técnicos, exige normas institucionales, referencias APA 7, notebook ejecutado, dataset final, carpeta con acceso público y PDF."),
        q("¿Qué es y qué no es la matriz de mapeo del paso 9?", "Es un mapa de orientación que ubica los conceptos de la clase por aspecto y señala límites y evidencias. No es una respuesta, no sustituye tu explicación y no exige implementar la tecnología."),
        q("¿Cuál es el peso de cada criterio de la rúbrica de la Actividad 2.1?", "Análisis de la calidad e integración de los datos, 30 %; aplicación de técnicas de preparación y análisis, 30 %; diseño de la estrategia de gestión, integración y gobernanza, 25 %; calidad técnica de la documentación y de las evidencias, 15 %."),
        refs([
          'Actividad 2.1, pp. 2–5 (pasos 1 a 10 e ítem 11), p. 6 (evidencia y recursos) y pp. 7–8 (rúbrica)',
          'Ruta de aprendizaje general, pp. 8–11 (ponderaciones) y p. 11 (uso transparente de IA)',
          'Calendario del curso (curso.js): entrega 19 de enero de 2027; cuestionario final 20 a 22 de enero de 2027',
          DID
        ])
      ]
    }
  },

  'repaso-cinco-clases': {
    kind: 'academic',
    context: "Síntesis de las cinco clases del curso en un mapa: qué idea central aporta cada una, qué conceptos clave quedan y cómo se encadenan. Sirve de repaso autónomo antes del cuestionario final y enlaza con la página de repaso global, que filtra las preguntas formativas por clase y tema.",
    concepts: ['calidad-datos', 'gobernanza-datos', 'dimension-calidad', 'integracion-datos', 'calidad-datos-ml', 'trazabilidad', 'monitoreo-calidad', 'monitoreo-modelos'],
    guide: { section: G.g8 },
    sections: {
      fundamentos: [
        h("El hilo de las cinco clases"),
        p("Cada clase añadió una capa a la anterior. La **Clase 01** trató de dónde vienen los datos y cómo se exploran; la **Clase 02**, cómo se transforman y quién responde por ellos; la **Clase 03**, cuándo son suficientemente buenos y cómo se controla; la **Clase 04**, cómo se integran y se usan para modelar; y la **Clase 05**, cómo se gobiernan cuando alimentan modelos, se automatizan los controles y hay que demostrar qué pasó."),
        table("Mapa de las cinco clases", ['Clase', 'Idea central', 'Conceptos clave', 'Conecta con'], [
          ['01 · Adquisición y exploración', 'Los datos tienen origen, ciclo de vida y forma de llegar', 'Evidencia, metadatos, trazabilidad, lote y flujo, evento tardío, perfilado, valores faltantes', 'Clase 05: captura automática y registro de lotes'],
          ['02 · Transformación y gobernanza', 'Transformar con registro y gobernar con roles', 'ETL y ELT, limpieza, imputación, políticas, Owner, Steward, Custodian (ampliación externa de la Clase 02, no exigida por la actividad), RACI', 'Clase 05: responsables de los controles'],
          ['03 · Calidad e integridad', 'La calidad se mide y se controla con reglas', 'Dimensiones, reglas, indicadores, umbrales, quality gate, integridad, cuarentena, remediación, monitoreo', 'Clase 05: calidad para ML e indicadores de monitoreo'],
          ['04 · Integración y arquitectura', 'Integrar bien exige claves, cardinalidad y arquitectura', 'Joins, arquitecturas, esquema en estrella, fuente de verdad, clasificación, matriz de confusión', 'Clase 05: el modelo como consumidor del dato'],
          ['05 · Gobernanza avanzada e IA', 'Gobernar con evidencia, supervisión y verificación', 'Calidad para ML, anomalía frente a error, hash y cadena, drift y PSI, comité de gobernanza', 'Actividad 2.1 y cuestionario final']
        ]),
        p("Las preguntas puente entre clases son una forma eficaz de repasar: ¿qué dimensión de calidad de la Clase 03 se vulnera cuando la antigüedad llega en días (Clase 05)? ¿qué rol de la Clase 02 decide si una anomalía es un error? ¿qué ocurre con la cardinalidad de la Clase 04 si un modelo se entrena con duplicados? ¿qué pasó con la trazabilidad de la Clase 01 cuando un registro se encadena con un hash?"),
        callout('info', "Repaso global del curso", "La página de repaso global reúne el mapa de las cinco clases, los conceptos esenciales por clase, los accesos a ampliaciones, guías y laboratorios, y un modo de preguntas formativas filtrables por clase y tema. Las preguntas son formativas y no reproducen el cuestionario oficial.")
      ],
      aplicacion: [
        h("Un repaso en cinco preguntas, una por clase"),
        list([
          "**Clase 01:** ¿cómo distingues un evento tardío de un duplicado y qué haces con cada uno?",
          "**Clase 02:** ¿qué cambia si una transformación no se registra? ¿quién responde: Owner, Steward o, como ampliación externa no exigida por la actividad, Custodian?",
          "**Clase 03:** ¿qué regla de calidad, qué indicador y qué umbral usarías para decidir si un lote pasa un quality gate?",
          "**Clase 04:** ¿qué cardinalidad esperas al unir clientes y facturas y qué comprobarías después de unir?",
          "**Clase 05:** ¿qué diferencia hay entre un cambio de datos, un problema de calidad y una degradación del modelo?"
        ]),
        p("Repasa también las distinciones que más se confunden: accuracy de clasificación frente a exactitud de calidad; anomalía frente a error confirmado; automatización determinista frente a IA; integridad frente a veracidad; data drift frente a concept drift. Cada una tiene una pregunta formativa en el banco de la clase."),
        callout('tip', "Calendario", "La Actividad 2.1 se entrega el 19 de enero de 2027 y el cuestionario final se abre del 20 al 22 de enero de 2027 (10 %), según el calendario del curso. La clase no reproduce preguntas del cuestionario oficial: usa el banco formativo para practicar.")
      ],
      repaso: [
        q("¿Qué pregunta deja abierta la Clase 04 que la Clase 05 intenta responder?", "Cómo se vigila un modelo que ya está en uso: la Clase 04 integró datos y entrenó un clasificador, pero no medía qué ocurre cuando los datos de entrada cambian, cuando se degradan o cuando alguien debe demostrar qué se hizo. La Clase 05 responde con calidad para ML, monitoreo, anomalías, hashes y un comité de gobernanza."),
        q("Elige dos distinciones conceptuales de la clase y explica por qué es peligroso confundirlas.", "Por ejemplo, integridad frente a veracidad: un hash prueba que un dato no cambió, no que sea verdadero, así que confundirlos da una falsa confianza en registros falsos. O anomalía frente a error: corregir una anomalía legítima destruye datos válidos. Otras: data drift frente a concept drift, y accuracy de clasificación frente a exactitud de calidad."),
        q("¿Qué conexión hay entre la Clase 03 y los indicadores de monitoreo de la Clase 05?", "La Clase 03 definió dimensiones, reglas, indicadores y umbrales para controlar la calidad de un lote. En la Clase 05 los mismos principios se aplican de forma continua sobre la entrada de un modelo: tasa de nulos como indicador de completitud, rangos como reglas de validez y PSI y KS como indicadores de distribución, con umbrales como criterio operativo."),
        refs([
          'Clases 01 a 05 del curso (ampliaciones, guías de repaso y apoyo y laboratorios)',
          'Página de repaso global del curso (repaso.html)',
          'Calendario del curso (curso.js): entrega de la Actividad 2.1 el 19 de enero de 2027; cuestionario final del 20 al 22 de enero de 2027 (10 %)'
        ])
      ]
    }
  },

  'cierre': {
    kind: 'academic',
    context: "Cierre de la Clase 05 y del curso: siete ideas centrales con la cifra que las ilustra, un recordatorio de las precisiones conceptuales y los siguientes pasos hacia la entrega de la Actividad 2.1 y el cuestionario final.",
    concepts: ['calidad-datos-ml', 'anomalia', 'funcion-hash', 'data-drift', 'concept-drift', 'fuga-informacion', 'gobernanza-datos'],
    guide: { section: G.g8 },
    sections: {
      fundamentos: [
        table("Ideas centrales y la cifra que las ilustra", ['Idea', 'Cifra del caso'], [
          ['La accuracy puede esconder un daño real', 'E3: accuracy ' + m('E3', 'accuracy', 3) + ' frente a ' + m('E0', 'accuracy', 3) + ', pero recall de ' + m('E0', 'recall', 3) + ' a ' + m('E3', 'recall', 3)],
          ['«Sin efecto observable» no es «sin riesgo»', 'E1: ' + m('E1', 'comparacion.cambios') + ' de ' + ntest() + ' predicciones cambian; E1r no mejora (recall ' + m('E1r', 'recall', 3) + ')'],
          ['El F1 solo no basta', 'I3: F1 de ' + m('E0', 'f1', 3) + ' a ' + m('I3', 'f1', 3) + ' con accuracy ' + m('I3', 'accuracy', 3)],
          ['Una alerta no es un error confirmado', 'Isolation Forest, c = 0,08: ' + fx('anomalias.metricas.if_0.08_0.alertas_sobre_legitimas') + ' legítimas señaladas entre ' + fx('anomalias.metricas.if_0.08_0.n_alertas') + ' alertas'],
          ['Un hash prueba integridad, no veracidad ni resistencia al reencadenamiento', 'Reencadenamiento: válida internamente (' + sv('cadena.escenarios.d_reencadena.valida_interna') + '), anclaje coincide (' + sv('cadena.escenarios.d_reencadena.anclaje_coincide') + ')'],
          ['Data drift no implica degradación; concept drift puede ocurrir sin alerta de datos', 'W2: PSI de consumo ' + W('W2', 'psi.consumo_mensual', 3) + ' sin degradación; W4: caída de F1 ' + W('W4', 'caida_f1', 3) + ' con PSI ' + W('W4', 'psi.consumo_mensual', 3)],
          ['Una mejora espectacular puede ser una fuga', 'E7: accuracy ' + m('E7', 'accuracy', 3) + ' con una variable que llega del futuro']
        ]),
        callout('tip', "Para llevarse", "Mide con varias métricas y con una regla de lectura; distingue la alerta del error y la integridad de la veracidad; vigila los datos de entrada y el rendimiento por separado; y registra cada decisión con su responsable y su evidencia. La tecnología, sea IA o Blockchain, fortalece una estrategia de gobernanza pero no la reemplaza.")
      ],
      aplicacion: [
        p("Para cerrar, conviene repasar los límites que la clase declaró. Los resultados de scikit-learn y de Isolation Forest son precalculados y proceden de datos sintéticos de un operador ficticio; los umbrales de PSI son un criterio operativo (convención) y no una norma; una cadena local de hashes no es una blockchain distribuida y la inmutabilidad es práctica y depende de supuestos; y la accuracy de clasificación no es la exactitud de calidad de la Clase 03."),
        list([
          "**Antes del 19 de enero de 2027:** completa los pasos pendientes de la Actividad 2.1 (en particular el paso 9, con la tecnología elegida, y el paso 10 con las evidencias) y revisa el ítem 11 de criterios técnicos.",
          "**Del 20 al 22 de enero de 2027:** cuestionario final (10 %), según el calendario del curso. Usa el banco formativo y la página de repaso global para practicar; no reproducen preguntas oficiales.",
          "**Acción Formativa 2:** foro sin incidencia en la calificación; úsalo para argumentar con rigor.",
          "**Uso de IA en tus trabajos:** declara de forma transparente qué herramientas usaste y en qué grado (Ruta de aprendizaje general, p. 11)."
        ])
      ],
      repaso: [
        q("De las siete ideas centrales, elige una y explica con su cifra por qué es importante.", "Por ejemplo, la idea de que la accuracy puede esconder un daño: en E3 la accuracy cambia muy poco, pero el recall cae de " + m('E0', 'recall', 3) + " a " + m('E3', 'recall', 3) + ", es decir, el modelo deja de detectar a la mayoría de los clientes que abandonan. Una sola métrica no basta para vigilar un modelo."),
        q("¿Por qué el reencadenamiento es el caso que justifica un anclaje externo?", "Porque tras reencadenar la cadena es válida internamente y la verificación de hashes no detecta nada. Solo un valor de referencia guardado fuera del control de quien reescribe, el anclaje, permite descubrir que el registro cambió."),
        q("¿Qué precisiones conceptuales debes recordar al hablar de IA y Blockchain en la Actividad 2.1?", "Que una alerta de IA no es un error confirmado y requiere supervisión humana; que un hash prueba integridad frente a un valor previo y no veracidad; que una cadena local no es una blockchain distribuida; y que la inmutabilidad de una blockchain es práctica y depende de supuestos."),
        refs([
          'Elaboración didáctica: cifras de los experimentos, el monitoreo, los detectores y la cadena (tests/fixtures/c05/expected.json)',
          LIB('pp. 71–90 (2.6 Temas avanzados)'),
          'Actividad 2.1 (pp. 2–8), Acción Formativa 2 (pp. 2–4) y Ruta de aprendizaje general (pp. 8–11)'
        ])
      ]
    }
  },

  'recursos': {
    kind: 'administrative',
    context: "Cómo usar la guía de repaso y apoyo, el notebook de calidad para ML, anomalías y trazabilidad, los recursos complementarios, el repaso global y la documentación oficial de scikit-learn y hashlib.",
    concepts: ['calidad-datos-ml'],
    guide: { section: G.g8 },
    sections: {
      fundamentos: [
        table("Materiales de la clase y su uso", ['Recurso', 'Para qué sirve', 'Cómo usarlo'], [
          ['Guía de repaso y apoyo (PDF)', 'Profundiza técnicas avanzadas de adquisición y gestión, calidad para Machine Learning, detección de anomalías, IA aplicada a la calidad, hashes y Blockchain, monitoreo, auditoría y una síntesis de las cinco clases', 'Estudiar un tema completo o repasar antes de la actividad'],
          ['Notebook de calidad para ML, anomalías y trazabilidad', 'Laboratorio en Python, pandas, scikit-learn y hashlib sobre datos sintéticos', 'Ejecutar las celdas en orden e interpretar cada salida; en Google Colab hace falta cuenta de Google'],
          ['Recursos complementarios de la Clase 05', 'Orientación final de la Actividad 2.1 (pasos 1 a 10, con el paso 9), Acción Formativa 2 y documentación', 'Consultar cuando necesites una orientación puntual'],
          ['Repaso global de la asignatura', 'Mapa de las cinco clases, conceptos esenciales y preguntas formativas filtrables por clase y tema', 'Repasar antes del cuestionario final'],
          ['scikit-learn: IsolationForest', 'Documentación oficial del detector, con n_estimators, contamination y random_state', 'Al aplicar un detector propio'],
          ['scikit-learn: métricas de clasificación', 'Matriz de confusión, accuracy, precision, recall y F1, incluido el tratamiento de denominadores cero', 'Al calcular métricas'],
          ['Python: hashlib', 'Funciones hash de la biblioteca estándar, incluida SHA-256', 'Al verificar integridad de archivos o registros']
        ])
      ],
      aplicacion: [
        list([
          '**Antes de la actividad:** ejecuta el notebook y comprueba que obtienes las cifras de la clase (por ejemplo, la matriz del modelo base con accuracy ' + m('E0', 'accuracy', 3) + ' y recall ' + m('E0', 'recall', 3) + '), y luego aplica el procedimiento a tu propio conjunto.',
          '**Recursos externos:** verifica que el enlace siga disponible; la documentación oficial no sustituye la lectura del libro «Adquisición, gestión y gobernanza de datos».',
          '**Privacidad:** los datos de la clase son sintéticos; no subas datos personales reales a servicios externos.',
          '**Uso de IA:** si te apoyas en una herramienta de IA para estudiar o redactar, declara su uso en tus trabajos (Ruta de aprendizaje general, p. 11).'
        ]),
        callout('tip', 'Orden de uso sugerido', 'Primero la guía para el concepto, luego el notebook para practicar y por último la documentación oficial para resolver dudas de sintaxis.')
      ]
    }
  },

  'contingencia-fuga': {
    kind: 'academic',
    context: "Una variable que llega del futuro: el experimento E7 añade una variable que se genera a partir del abandono, lo que produce una mejora espectacular y poco creíble. Esta ampliación explica qué es una fuga por una variable futura, cómo se detecta, por qué no es la fuga de escalado o imputación de la Clase 04 y qué hacer.",
    concepts: ['fuga-informacion', 'conjunto-prueba-referencia', 'calidad-datos-ml', 'regresion-logistica', 'degradacion-inferencia', 'variable-objetivo', 'particion-entrenamiento-prueba'],
    guide: { section: G.gc },
    sections: {
      fundamentos: [
        h("La mejora que no debía creerse"),
        p("La **fuga de información** ocurre cuando el modelo usa durante el entrenamiento información que no estará disponible al predecir. En el experimento E7 se añade la variable `llamadas_retencion_30d`: las llamadas de retención que el operador hace en los 30 días posteriores a la salida del cliente. Se genera a partir de la etiqueta, y por eso la media en entrenamiento es " + llamadas(0) + " entre quienes se quedan y " + llamadas(1) + " entre quienes abandonan. Es un escenario de **Elaboración didáctica**; la fuga se define en la literatura (Kaufman et al., 2012), **Profundización**, y en la Clase 01 como concepto del curso."),
        table("E7 frente a la línea base E0 (prueba de " + ntest() + " filas)", ['Métrica', 'E0', 'E7'], [
          ['Accuracy', m('E0', 'accuracy', 3), m('E7', 'accuracy', 3)],
          ['Recall', m('E0', 'recall', 3), m('E7', 'recall', 3)],
          ['F1', m('E0', 'f1', 3), m('E7', 'f1', 3)],
          ['AUC', m('E0', 'auc', 3), m('E7', 'auc', 3)],
          ['Positivos predichos', m('E0', 'positivos_predichos'), m('E7', 'positivos_predichos')],
          ['Predicciones que cambian (peor / mejor)', '—', m('E7', 'comparacion.cambios') + ' (' + m('E7', 'comparacion.empeoran') + ' / ' + m('E7', 'comparacion.mejoran') + ')']
        ]),
        p("La accuracy sube " + dif(E('E7') + '.accuracy', E('E0') + '.accuracy', 3) + ", muy por encima de 2·EE (" + mul(E('E7') + '.error_estandar_accuracy', 2, 3) + "). Es una mejora real **en el conjunto de prueba**, pero poco creíble: un modelo de abandono no pasa de una accuracy de " + m('E0', 'accuracy', 3) + " a " + m('E7', 'accuracy', 3) + " añadiendo una variable ordinaria. El coeficiente de la variable, con las demás estandarizadas, es " + xp(E('E7') + '.coeficientes.4', 3) + ", muy superior al de las otras variables."),
        callout('error', "Una mejora poco creíble es una alarma", "Cuando un cambio mejora de forma espectacular un modelo que parecía modesto, la primera hipótesis no es «descubrimos algo» sino «hay una fuga». El modelo no tiene ese rendimiento en producción: allí la variable no existe en el momento de decidir.")
      ],
      aplicacion: [
        code('fuga_e7_py', "Entrena el pipeline con y sin la variable `llamadas_retencion_30d`, con imputación y escalado ajustados solo con el entrenamiento, e imprime las métricas de prueba, los coeficientes y el promedio de la variable según el abandono. Los valores coinciden con los de la simulación."),
        h("Cómo se detecta y cómo se evita"),
        list([
          "**Mejora poco creíble:** una ganancia muy grande y repentina frente a una línea base es una señal de revisión, no de celebración.",
          "**Coeficiente o importancia dominante:** una variable que explica casi todo el modelo merece una pregunta: ¿cómo se obtiene?",
          "**Pregunta de disponibilidad temporal:** ¿existe esta variable en el momento exacto de predecir? Si se calcula con información posterior al evento que se predice, es una fuga.",
          "**Diccionario con fecha de captura:** cada variable debería documentar cuándo y cómo se obtiene. Es una aplicación de los metadatos y del linaje.",
          "**Prueba de eliminación:** retirar la variable sospechosa y comprobar que el rendimiento vuelve a un nivel creíble."
        ]),
        h("No es la fuga de escalado de la Clase 04"),
        p("La Clase 04 trató la fuga en el preprocesamiento: calcular el mínimo, el máximo o la mediana con todos los datos y no solo con el entrenamiento. Con una regresión logística su efecto es pequeño: la mediana del consumo usada por el imputador de E0 es " + fx('ml.verificaciones.E0.mediana_entrenamiento.consumo_mensual', 3) + " con el entrenamiento y " + fx('ml.verificaciones.E0.mediana_completa_referencia.consumo_mensual', 3) + " con la referencia completa. Es un **error de método con efecto menor**; el pipeline de la clase ajusta imputador y escalador solo con el entrenamiento. La fuga de E7 es de otra naturaleza: la variable no debe existir al predecir."),
        callout('warning', "Qué hacer", "Retirar la variable, reentrenar, documentar el incidente con su causa y su responsable, y revisar qué otras variables se generan después del evento. Un modelo con fuga no se despliega: en producción tendría rendimiento similar al de E0 o peor, como en los escenarios de inferencia.")
      ],
      repaso: [
        q("En E7 la accuracy pasa de " + m('E0', 'accuracy', 3) + " a " + m('E7', 'accuracy', 3) + ". ¿Qué sospechas y por qué?", "Una fuga de información. La variable llamadas_retencion_30d se genera a partir del abandono: no existe en el momento de predecir. La mejora es real en la prueba pero no se reproducirá en producción, donde la variable no está disponible."),
        q("¿Qué diferencia hay entre esta fuga y la fuga de escalado de la Clase 04?", "En la fuga de escalado o imputación, el preprocesamiento usa estadísticas del conjunto completo; con una regresión logística el efecto es pequeño (las medianas difieren muy poco). En la fuga por variable futura, el modelo usa información que no existe al predecir y el efecto es enorme."),
        q("¿Qué preguntas ayudan a detectar una variable que llega del futuro?", "¿Existe esta variable en el momento de decidir? ¿Cómo y cuándo se obtiene? ¿El rendimiento mejora de forma poco creíble con ella? ¿Su coeficiente domina el modelo? ¿Qué pasa al retirarla? Todas se responden con un diccionario de datos y la fecha de captura de cada variable."),
        refs([
          'Profundización: Kaufman, S., Rosset, S., Perlich, C. y Stitelman, O. (2012). Leakage in data mining: Formulation, detection, and avoidance. ACM Transactions on Knowledge Discovery from Data, 6(4), 15',
          'Clase 04 del curso: variables para el modelo sin fuga (fuga de escalado y de partición)',
          'Elaboración didáctica: experimento E7 (tests/fixtures/c05/expected.json y experimentos.json)'
        ])
      ]
    }
  },

  'contingencia-hash': {
    kind: 'academic',
    context: "Un hash no es una blockchain. Esta ampliación compara cuatro niveles (un hash suelto, una cadena local de hashes, una cadena con anclaje externo y una blockchain distribuida) según lo que detecta cada uno y lo que no, y muestra con código que un dato falso puede registrarse con hashes válidos.",
    concepts: ['funcion-hash', 'cadena-hashes', 'firma-digital', 'blockchain', 'consenso-distribuido', 'inmutabilidad', 'anclaje-externo', 'reencadenamiento', 'integridad-datos'],
    guide: { section: G.gc },
    sections: {
      fundamentos: [
        h("Cuatro niveles que se confunden"),
        table("Qué detecta y qué no detecta cada nivel", ['Nivel', 'Qué es', 'Qué detecta', 'Qué no detecta'], [
          ['1 · Hash de un dato', 'Una huella SHA-256 guardada aparte', 'Que el dato cambió desde que se calculó la huella', 'Quién lo cambió ni por qué; que el dato fuera verdadero; un cambio acompañado de una huella nueva'],
          ['2 · Cadena local de hashes', 'Registros encadenados, sin red ni firma', 'Modificación, eliminación o cambio de actor en un registro intermedio', 'Reencadenamiento completo de los registros posteriores (válida internamente: ' + sv('cadena.escenarios.d_reencadena.valida_interna') + ') ni truncamiento de la cola (válida internamente: ' + sv('cadena.escenarios.trunca_cola.valida_interna') + ')'],
          ['3 · Cadena con anclaje externo', 'Nivel 2 más un par (índice, hash) fuera del control del operador', 'Reencadenamiento y truncamiento: el anclaje no coincide (' + sv('cadena.escenarios.d_reencadena.anclaje_coincide') + ' y ' + sv('cadena.escenarios.trunca_cola.anclaje_coincide') + ')', 'Que el dato fuera verdadero; que quien controla el anclaje lo cambie'],
          ['4 · Blockchain distribuida', 'Red de nodos, consenso y firmas digitales', 'Reescritura del pasado, bajo supuestos de red y mayoría honesta', 'Veracidad del dato de entrada; privacidad; la ausencia de responsables']
        ]),
        p("Los niveles 1 a 3 son lo que la clase puede mostrar en una página. El nivel 4 añade lo que el libro atribuye a Blockchain (" + LIB('p. 83; Tabla 9, p. 85') + "): descentralización y verificación, con la precisión de que la inmutabilidad es práctica y depende de supuestos. La **firma digital** (Profundización) vincula un registro a una clave y permite atribuir autoría, algo que un hash por sí mismo no hace."),
        callout('warning', "Qué no es esta página", "La cadena de la simulación es local: no hay red, consenso ni firma digital. Sirve para entender el mecanismo, no para obtener las garantías de una blockchain distribuida.")
      ],
      aplicacion: [
        code('veracidad_py', "Sella dos versiones del registro 3 de la cadena del caso: la original, con " + ds('cadena.registros.2.evento.filas_afectadas') + " filas afectadas, y una falsa, con 0. Ambas se verifican recalculando los hashes. La verificación no distingue lo verdadero de lo falso."),
        h("Cómo interpretar"),
        list([
          "**El hash prueba integridad frente a un valor previo.** Si el dato se selló falso, queda íntegro y falso.",
          "**La veracidad es un problema aguas arriba:** depende de los controles de calidad en el origen, de la verificación contra la fuente y de los responsables, no de la criptografía.",
          "**Elegir el nivel adecuado es una decisión de riesgo:** un hash por lote puede bastar para detectar corrupciones accidentales; una cadena con anclaje sirve para auditorías internas; una blockchain distribuida tiene sentido cuando varias partes no confían entre sí."
        ]),
        callout('info', "Relación con la Actividad 2.1", "Si eliges Blockchain en el paso 9, la actividad pide explicar cómo podría fortalecer tu estrategia, incluidos sus límites; no pide implementarla. Esta contingencia sirve para recordar qué no garantiza.")
      ],
      repaso: [
        q("¿Por qué una cadena de hashes local no es una blockchain?", "Porque no tiene red de participantes independientes, consenso ni firmas digitales. Quien controla toda la cadena puede reescribirla y recalcular todos los hashes; la verificación interna no lo detecta. Una blockchain distribuida añade esos elementos para dificultar la reescritura."),
        q("Un registro falso se selló con hashes válidos. ¿Qué detectó la verificación?", "Nada: los hashes coinciden porque el contenido es el mismo que se selló. La verificación prueba integridad frente a un valor previo, no que el contenido sea cierto. La verdad se controla en el origen y con auditoría."),
        q("¿Qué añade una firma digital que un hash no tiene?", "Vincula el registro a una clave, de modo que se puede atribuir la autoría y comprobar que lo firmó quien tenía la clave. Un hash por sí solo no identifica a nadie: cualquiera puede calcularlo."),
        refs([
          LIB('p. 83 y Tabla 9 (p. 85) (Blockchain: registro que no puede alterarse; integridad e inmutabilidad)'),
          'Profundización: National Institute of Standards and Technology (2015). Secure Hash Standard (SHS), FIPS PUB 180-4; Nakamoto, S. (2008). Bitcoin: A peer-to-peer electronic cash system',
          'Elaboración didáctica: niveles de integridad verificable y escalera de escenarios (tests/fixtures/c05/expected.json)'
        ])
      ]
    }
  }
};
