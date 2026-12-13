import { p, h, list, table, flow, callout, q, refs, formula, code, G, fx, pc, dif, sdif, mul, ds, dlen, elen, nulosPorClase, LIB, DID } from './helpers.mjs';

const E = id => 'ml.experimentos.' + id;
const m = (id, k, d) => fx(E(id) + '.' + k, d);
const ntrain = () => fx('ml.verificaciones.E0.n_entrenamiento');
const ntest = () => fx('ml.experimentos.E0.accuracy_frac.den');
const cmb = id => m(id, 'comparacion.cambios') + ' (' + m(id, 'comparacion.empeoran') + ' / ' + m(id, 'comparacion.mejoran') + ')';

export default {
  'introduccion': {
    kind: 'administrative',
    context: "La Clase 05 cierra el curso: después de adquirir, transformar, medir, integrar y modelar datos, la pregunta es cómo gobernarlos cuando alimentan modelos de Machine Learning, cuando se automatizan controles con inteligencia artificial y cuando hay que demostrar que un registro no cambió. Esta diapositiva presenta el recorrido, los tiempos y lo que se espera al terminar.",
    concepts: ['gobernanza-datos', 'calidad-datos-ml', 'ia-gobernanza', 'blockchain', 'monitoreo-modelos'],
    guide: { section: G.g1 },
    sections: {
      fundamentos: [
        p("Las cuatro clases anteriores respondieron preguntas sucesivas: de dónde vienen los datos y cómo se exploran (Clase 01), cómo se transforman y quién responde por ellos (Clase 02), qué tan buenos son para su propósito (Clase 03) y cómo se reúnen y se usan para modelar (Clase 04). La Clase 05 plantea la pregunta que sigue: **¿cómo se gobierna un dato que ya no solo se consulta, sino que alimenta decisiones automáticas?** La fuente institucional abre esa pregunta con las técnicas avanzadas de adquisición y gestión y con las tendencias emergentes en gobernanza, en particular la inteligencia artificial y Blockchain (" + LIB('pp. 71–85') + ")."),
        table("Recorrido de la sesión (90 minutos en los contadores)", ['Tema', 'Minutos', 'Qué se trabaja'], [
          ['Conexión con las clases 01 a 04', '4', 'Del dato integrado al dato gobernado'],
          ['Adquisición y gestión avanzada', '8', 'Scraping, API y streaming; Big Data, nube y Data Lake por capas'],
          ['Calidad para Machine Learning', '13', 'Laboratorio de calidad y modelo; problemas de calidad; entrenamiento frente a inferencia'],
          ['IA aplicada a calidad y gobernanza', '10', 'Detector de anomalías; anomalía frente a error; automatizar con supervisión'],
          ['Blockchain y trazabilidad', '10', 'Cadena de hashes; qué garantiza Blockchain y qué no'],
          ['Descanso', '10', 'Pausa'],
          ['Monitoreo y auditoría', '7', 'Monitor de datos y del modelo; drift, calidad o degradación'],
          ['Caso integrador', '15', 'Comité de gobernanza; responsables y evidencias; Acción Formativa 2'],
          ['Actividad 2.1', '7', 'Paso 9 y ruta completa'],
          ['Repaso general, cierre y recursos', '6', 'Mapa de las cinco clases (4), cierre (1) y recursos autónomos (1)']
        ]),
        p("La sesión dura 120 minutos: ingreso (10), primer bloque (45), descanso (10), segundo bloque (35), contingencia (10) y cierre (10). El contador de presentación cubre contenido y pausa (90 minutos). Las dos diapositivas de contingencia van al final y consumen la reserva de 10 minutos con el contador de su tema."),
        h("Resultados esperados"),
        list([
          "Explicar las técnicas avanzadas de adquisición (scraping, API, streaming) y de gestión (Big Data, nube, Data Lake) y sus controles de trazabilidad y versión.",
          "Explicar con evidencia experimental cómo la calidad del entrenamiento y de los datos de inferencia condiciona el rendimiento de un modelo.",
          "Aplicar y comparar reglas, métodos estadísticos e Isolation Forest, y distinguir una anomalía de un error confirmado.",
          "Diferenciar automatización determinista de inteligencia artificial y evaluar su uso con supervisión humana.",
          "Explicar hashes, cadenas de hashes, verificación y los límites de Blockchain.",
          "Interpretar indicadores de monitoreo (PSI, KS, nulos, rendimiento) y distinguir data drift, concept drift, problema de calidad y degradación.",
          "Proponer controles, responsables y acciones de auditoría en un caso integrador y completar de forma autónoma los componentes pendientes de la Actividad 2.1."
        ]),
        h("Cómo se trabaja"),
        list([
          "**Un caso sintético:** continúa el operador ficticio de telecomunicaciones de la Clase 04. Ninguno de los datos es real. Todas las cifras de experimentos, anomalías, monitoreo, cadena de hashes y adquisición salen de un mismo conjunto de archivos versionado (`tests/fixtures/c05`) y de una referencia independiente que las recalcula.",
          "**Rótulos de fuente:** lo que viene del libro se cita con su página. Lo que construyó la clase para enseñar (datasets, simulaciones, caso integrador, umbrales ilustrativos) se rotula **Elaboración didáctica**. La literatura externa (Isolation Forest, PSI y KS, funciones hash, firma digital, consenso, concept drift) se rotula **Profundización**.",
          "**Resultados precalculados:** los resultados de scikit-learn y de Isolation Forest que muestran las simulaciones están entrenados de antemano; la página no entrena modelos en vivo y lo declara.",
          "**Lecturas honestas:** cuando un experimento no muestra efecto, la clase lo dice. No se promete que limpiar los datos mejore el modelo."
        ])
      ],
      aplicacion: [
        p("Antes de la sesión conviene ubicar tres fechas del calendario del curso: la clase se dicta el 18 de enero de 2027, la Actividad 2.1 se entrega el 19 de enero de 2027 y pondera el 50 %, y el cuestionario final se abre del 20 al 22 de enero de 2027 y pondera el 10 %. Las fechas proceden del calendario del curso, no de los documentos institucionales; confirma la vigente en el aula (" + LIB('Ruta de aprendizaje general, pp. 8–11') + ")."),
        callout('warning', "Uso transparente de la inteligencia artificial en tus trabajos", "La Ruta de aprendizaje general (p. 11) exige indicar de forma transparente el grado de uso de herramientas de inteligencia artificial y cuáles se emplearon, y establece que su uso debe ser complementario y no reemplazar el análisis propio del autor. Esta clase habla de IA como objeto de estudio; esa política rige cómo la usas en tus entregas."),
        callout('info', "Lo que la clase no hace", "No resuelve la Actividad 2.1, no reproduce preguntas del cuestionario oficial y no redacta una intervención modelo para el foro de la Acción Formativa 2. Orienta con preguntas y con mapas conceptuales.")
      ],
      repaso: [
        refs([
          LIB('pp. 71–90 (2.6 Temas avanzados en la adquisición, gestión y gobernanza de datos)'),
          'Ruta de aprendizaje general, pp. 8–11 (ponderaciones, rúbrica y política de uso transparente de IA)',
          'Calendario del curso (curso.js): entrega 19 de enero de 2027; cuestionario final 20 a 22 de enero de 2027',
          DID
        ])
      ]
    }
  },

  'puente-clases': {
    kind: 'academic',
    context: "El modelo de abandono de la Clase 04 se entrenó con datos que se asumieron buenos. Esta ampliación une las cuatro clases anteriores en una idea: un modelo es un consumidor de datos y hereda sus defectos, a veces amplificándolos y a veces escondiéndolos tras una métrica que parece aceptable.",
    concepts: ['calidad-datos-ml', 'gobernanza-datos', 'integracion-datos', 'clasificacion-supervisada', 'accuracy-clasificacion', 'trazabilidad', 'linaje', 'monitoreo-calidad'],
    guide: { section: G.g1 },
    sections: {
      fundamentos: [
        h("Del dato integrado al dato gobernado"),
        p("En la Clase 04 se integró un conjunto de clientes, se separaron entrenamiento y prueba y se midió un clasificador con accuracy, precision y recall. Eso responde si el modelo funciona sobre los datos que se le dieron. No responde si esos datos eran confiables, si seguirán siendo iguales mañana, si alguien puede demostrar qué se hizo con ellos ni quién autorizó usar el modelo. Esas son preguntas de gobernanza, y son el eje de la Clase 05."),
        table("Qué aportó cada clase y qué pregunta deja abierta", ['Clase', 'Aportó', 'Pregunta que deja abierta'], [
          ['01 · Adquisición y exploración', 'Fuentes, ciclo de vida, lote frente a flujo, almacenamiento y perfilado', '¿Qué pasa cuando la captura es automática y continua?'],
          ['02 · Transformación y gobernanza', 'ETL y ELT, limpieza, políticas y roles (Owner, Steward; Custodian es ampliación externa de la Clase 02, no exigida por la actividad)', '¿Quién responde cuando un modelo usa datos transformados?'],
          ['03 · Calidad e integridad', 'Dimensiones, reglas, indicadores, quality gates, remediación y monitoreo', '¿Cuánto daña un defecto de calidad a un modelo?'],
          ['04 · Integración y arquitectura', 'Joins, arquitecturas, modelado, clasificación y clustering', '¿Cómo se vigila un modelo que ya está en uso?'],
          ['05 · Gobernanza avanzada e IA', 'Calidad para ML, anomalías, hashes, monitoreo, auditoría y caso integrador', 'Se resuelve con controles, responsables y evidencia']
        ]),
        p("La fuente institucional respalda la conexión: una calidad deficiente produce sesgos en los modelos de aprendizaje automático (" + LIB('p. 55') + "), la incompletitud introduce ruido y errores en los modelos predictivos (" + LIB('p. 57') + ") y una mala agregación sesga las conclusiones (" + LIB('p. 65') + "). La cadena de causa y efecto medida con datos propios de la clase es **Elaboración didáctica**."),
        h("El modelo de referencia de la clase"),
        p("Los experimentos usan una regresión logística entrenada con " + ntrain() + " clientes sintéticos del operador y evaluada con otros " + ntest() + ". Es un modelo modesto a propósito: con el umbral 0,5 obtiene accuracy " + pc(E('E0') + '.accuracy') + ", precision " + m('E0', 'precision', 2) + ", recall " + m('E0', 'recall', 2) + " y F1 " + m('E0', 'f1', 2) + ". Detecta " + m('E0', 'vp') + " de los " + m('E0', 'recall_frac.den') + " clientes de prueba que abandonan. No es un buen modelo; es una línea base contra la cual medir el daño que causan los defectos de datos."),
        callout('warning', "Dos sentidos de «exactitud»", "La accuracy de un clasificador (aciertos sobre el total de predicciones) no es la dimensión de calidad «exactitud» de la Clase 03 (cercanía de un dato a la realidad). Un modelo puede tener accuracy alta con datos inexactos y viceversa; la clase mantiene separados los dos términos.")
      ],
      aplicacion: [
        p("Antes de confiar en un modelo, conviene hacer una lectura de cinco preguntas sobre sus datos, que reutilizan lo aprendido: ¿de qué fuentes provienen y con qué granularidad (Clase 01)? ¿qué transformaciones sufrieron y quién las aprobó (Clase 02)? ¿qué reglas e indicadores de calidad se cumplieron (Clase 03)? ¿cómo se unieron y con qué cardinalidad (Clase 04)? ¿cómo se detectará que cambiaron cuando el modelo ya esté en uso (Clase 05)?"),
        list([
          "**Si no puedes responder la primera,** no tienes linaje: no puedes reconstruir de dónde salió una cifra.",
          "**Si no puedes responder la tercera,** no sabes qué tan fiables son las variables que el modelo usa.",
          "**Si no puedes responder la quinta,** el modelo puede degradarse sin que nadie lo note, un riesgo que la clase mide con las ventanas de monitoreo."
        ]),
        callout('tip', "Regla de lectura que se usa en toda la clase", "Una diferencia de accuracy menor que 2·EE (con EE = √(p(1−p)/n) sobre las " + ntest() + " filas de prueba, unos " + mul(E('E0') + '.error_estandar_accuracy', 2, 3) + " en proporción) no se interpreta como efecto. Además se cuentan las predicciones que cambian, las que empeoran y las que mejoran respecto de la línea base.")
      ],
      repaso: [
        q("¿Por qué una métrica de prueba aceptable no basta para decir que un modelo está bien gobernado?", "Porque la métrica solo describe la concordancia con las etiquetas de ese conjunto. No dice si los datos eran confiables, si seguirán siéndolo, quién autorizó el uso ni si hay evidencia verificable de lo que se hizo. Esas preguntas se contestan con calidad, monitoreo, responsables y registros."),
        q("¿En qué se diferencian la accuracy de un clasificador y la exactitud como dimensión de calidad?", "La accuracy de clasificación es la proporción de predicciones correctas de un modelo. La exactitud de la Clase 03 mide qué tan cerca está un dato del valor real que representa. Son magnitudes distintas aunque compartan el nombre."),
        refs([
          LIB('pp. 55, 57 y 65 (calidad deficiente, incompletitud y agregación como causas de sesgos y ruido en modelos)'),
          'Elaboración didáctica: modelo de referencia E0 de la Clase 05 (tests/fixtures/c05/expected.json)',
          'Clases 01 a 04 del curso (ampliaciones y guías de repaso y apoyo)'
        ])
      ]
    }
  },

  'adquisicion-avanzada': {
    kind: 'academic',
    context: "La simulación recorre una adquisición avanzada: fuente, captura, procesamiento por lote o por flujo, almacenamiento por capas, validación y un registro de trazabilidad con hash de lote. Esta ampliación explica las tres técnicas del libro (scraping, API y streaming), cómo se tratan duplicados, inválidos y eventos tardíos, y qué deja evidencia.",
    concepts: ['web-scraping', 'integracion-api', 'data-streaming', 'automatizacion-adquisicion', 'captura-cambios-cdc', 'versionado-datos', 'evento-tardio', 'ventana-temporal', 'idempotencia', 'duplicados', 'cuarentena-datos', 'trazabilidad', 'etl', 'elt', 'batch'],
    guide: { section: G.g2 },
    sections: {
      fundamentos: [
        h("Tres técnicas complementarias"),
        p("El libro presenta tres métodos modernos de adquisición que se complementan: la extracción de datos web (web scraping), la integración de API y la transmisión de datos (streaming) (" + LIB('pp. 71–73, Figura 16 y Tabla 7') + "). El scraping extrae información de páginas web con scripts; las API dan acceso directo y estructurado entre aplicaciones mediante protocolos como REST o GraphQL; el streaming procesa flujos continuos, como los del Internet de las Cosas o la banca digital. Los tres ejemplos del libro usan fuentes públicas y métodos controlados (pp. 74–79)."),
        table("Qué entrega cada técnica y qué debe controlar la gobernanza", ['Técnica', 'Qué entrega', 'Riesgo principal', 'Control de gobernanza'], [
          ['Web scraping', 'Tablas y textos de páginas públicas', 'Cambios en el HTML, contenido dinámico, datos incompletos, límites éticos y legales (Libro, p. 76)', 'Revisar condiciones de uso, validar tras la extracción, registrar fecha y fuente'],
          ['Integración de API', 'Datos estructurados (por ejemplo JSON) con acceso controlado', 'Dependencia del proveedor, límites de uso, cambios de versión', 'Registrar versión y fecha de consulta; validar esquema'],
          ['Data streaming', 'Eventos continuos casi en tiempo real', 'Duplicados, desorden y llegada tardía; pérdida de contexto si no se guarda', 'Ventanas, tolerancia, idempotencia y cuarentena de inválidos']
        ]),
        p("Lo que el libro no desarrolla se rotula aquí como **Profundización**: la captura de cambios (CDC, por sus siglas en inglés), plataformas como Kafka o Flink (el libro las menciona en las pp. 78 y 85 sin detallarlas) y la distinción entre ETL y ELT. El término ETL aparece en el glosario institucional (pp. 92–95); ELT es profundización."),
        h("Qué muestra la simulación"),
        flow("Flujo de la simulación de adquisición", ["Fuente simulada (" + dlen('adquisicion.eventos') + " lecturas de dos sensores)", "Captura en orden de llegada", "Procesamiento por lote o por flujo", "Almacenamiento por capas", "Validación: inválidos a cuarentena y duplicados descartados", "Registro de trazabilidad con hash de lote"]),
        p("La ventana de 5 minutos por `ts_evento` con 2 minutos de tolerancia, el tratamiento de eventos tardíos y el hash de lote son **Elaboración didáctica**: sirven para ver la diferencia entre esperar al final (lote) y cerrar ventanas a medida que avanza el flujo."),
        table("Resultados de la simulación sobre las " + dlen('adquisicion.eventos') + " lecturas", ['Modo', 'Aceptados', 'Duplicados descartados', 'Inválidos a cuarentena', 'Tardíos'], [
          ['Flujo con ventanas', fx('adquisicion.flujo.totales.aceptados'), fx('adquisicion.flujo.totales.duplicados'), fx('adquisicion.flujo.totales.invalidos'), fx('adquisicion.flujo.totales.tardios') + ' (reportados aparte)'],
          ['Lote al final', fx('adquisicion.lote.totales.aceptados'), fx('adquisicion.lote.totales.duplicados'), fx('adquisicion.lote.totales.invalidos'), fx('adquisicion.lote.totales.tardios') + ' (incorporados)']
        ])
      ],
      aplicacion: [
        code('adq_py', "Reproduce las reglas de la simulación en Python: un valor nulo o fuera de [0, 50] va a cuarentena, un id repetido se descarta, una ventana se cierra cuando llega un evento posterior a su fin más la tolerancia y el hash de lote es SHA-256 de la lista canónica de ids aceptados. La última línea comprueba el resultado contra la referencia independiente."),
        h("Cómo interpretar"),
        list([
          "**Lote frente a flujo:** el flujo acepta " + fx('adquisicion.flujo.totales.aceptados') + " lecturas y el lote " + fx('adquisicion.lote.totales.aceptados') + ". La diferencia son los " + fx('adquisicion.flujo.totales.tardios') + " eventos tardíos: el flujo ya cerró su ventana y los reporta aparte, el lote espera y los incorpora. Esperar da cifras más completas; cerrar a tiempo da cifras más oportunas. Es una decisión de diseño, no un error.",
          "**Duplicados e inválidos coinciden** en ambos modos (" + fx('adquisicion.lote.totales.duplicados') + " y " + fx('adquisicion.lote.totales.invalidos') + "), porque su tratamiento no depende de cuándo se cierra la ventana. Un duplicado descartado es una operación idempotente: reprocesarlo no cambia el resultado.",
          "**El hash de lote cambia** en las ventanas 1 y 2 entre modos, porque la lista de ids aceptados cambia. Las ventanas 0 y 3 conservan el mismo hash. Ese hash es evidencia de qué entró en cada lote, no de que los valores sean ciertos."
        ]),
        callout('warning', "Límites de la simulación", "Son " + dlen('adquisicion.eventos') + " lecturas simuladas de dos sensores. No hay Kafka, IoT real ni captura de cambios. La simulación ilustra reglas de ventana y trazabilidad; no mide rendimiento ni latencia de una plataforma de streaming.")
      ],
      repaso: [
        q("¿Qué diferencia práctica hay entre procesar un lote al final y cerrar ventanas en un flujo?", "El lote espera a tener todos los datos y por eso incorpora los eventos tardíos, pero entrega el resultado más tarde. El flujo cierra cada ventana cuando pasa su tiempo de tolerancia y entrega resultados oportunos, pero debe decidir qué hacer con los eventos que llegan después (aquí, reportarlos aparte)."),
        q("En la simulación, ¿por qué los duplicados y los inválidos son iguales en lote y en flujo?", "Porque su regla no depende del momento de cierre: un valor fuera de rango o nulo es inválido siempre y un id ya visto es un duplicado siempre. Solo los eventos tardíos dependen de cuándo se cierra la ventana."),
        q("¿Qué prueba y qué no prueba un hash de lote?", "Prueba que la lista de ids aceptados es la misma que se registró (integridad respecto de un valor previo). No prueba que los valores de las lecturas sean correctos ni que no falten lecturas que nunca llegaron."),
        refs([
          LIB('pp. 71–79 (2.6.1 Técnicas avanzadas de adquisición: scraping, API y streaming; Tabla 7; ejemplos a–c; retos del scraping, p. 76)'),
          LIB('glosario, pp. 92–95 (ETL)'),
          'Profundización: captura de cambios (CDC), ELT, Kafka y Flink; el libro solo menciona Kafka y Flink (pp. 78 y 85)',
          DID
        ])
      ]
    }
  },

  'gestion-avanzada': {
    kind: 'academic',
    context: "El libro presenta Big Data, computación en la nube y Data Lake como respuestas a tres desafíos: volumen, variedad y velocidad. Esta ampliación explica cada tecnología, las capas lógicas de un Data Lake (cruda, procesada y lista para análisis), qué controles pide cada capa y por qué conservar la capa cruda permite reprocesar.",
    concepts: ['big-data', 'computacion-nube', 'capas-data-lake', 'data-lake', 'data-warehouse', 'data-lakehouse', 'versionado-datos', 'metadatos', 'linaje', 'trazabilidad'],
    guide: { section: G.g2 },
    sections: {
      fundamentos: [
        h("Volumen, variedad y velocidad"),
        p("La gestión contemporánea de datos enfrenta tres desafíos centrales: volumen, variedad y velocidad, que son los principios del Big Data (" + LIB('p. 79') + "). Big Data designa cantidades de información estructurada, semiestructurada y no estructurada cuya gestión excede a los sistemas clásicos; el libro nombra Hadoop, Spark y Flink como pilares de su ecosistema. La computación en la nube ofrece almacenamiento, procesamiento y software como servicio sobre una infraestructura flexible y escalable (pp. 79–80). El Data Lake almacena grandes cantidades de datos en su formato original, sin una estructura inicial, y se apoya en flexibilidad, trazabilidad y reutilización (p. 80 y Tabla 8, p. 81)."),
        h("Capas lógicas en un Data Lake"),
        p("El ejemplo c del libro propone un Data Lake como repositorio central donde se definen capas lógicas que separan los **datos crudos**, los **datos procesados** y los **datos listos para ser analizados** (" + LIB('ejemplo c, p. 83') + "). La Tabla 8 describe las tres técnicas de gestión, pero no menciona las capas; estas aparecen en el texto del ejemplo. Los nombres bronce, plata y oro con que la industria denomina esas capas son **Profundización**, no vocabulario del libro."),
        table("Capas lógicas y controles que pide cada una", ['Capa', 'Qué contiene', 'Quién escribe', 'Controles de gobernanza'], [
          ['Cruda', 'Datos tal como llegaron, en formato original', 'Solo el proceso de captura', 'Inmutable en la práctica, acceso restringido, registro de fuente y fecha, hash o versión'],
          ['Procesada', 'Datos validados, deduplicados y con tipos y unidades revisados', 'Procesos de transformación documentados', 'Reglas de calidad versionadas, cuarentena de inválidos, linaje hacia la capa cruda'],
          ['Lista para análisis', 'Indicadores y tablas al grano de análisis', 'Procesos aprobados por el responsable del dato', 'Definición de métricas, responsable, control de acceso por consumidor']
        ]),
        p("Esta tabla es **Elaboración didáctica**: concreta en controles lo que el libro enuncia como capas. El Data Warehouse y el Lakehouse se comparan en la Clase 04; aquí interesa qué controles exige cada capa del lago."),
        callout('warning', "Un lago sin controles", "Almacenar «en su formato original» no equivale a no gobernar. Sin metadatos, linaje, responsables y reglas de acceso, un lago pierde su valor: nadie sabe qué contiene ni si puede confiar en ello. La flexibilidad que describe el libro supone esos controles (la trazabilidad es uno de sus pilares).")
      ],
      aplicacion: [
        code('capas_py', "Construye las tres capas con las mismas lecturas de la simulación de adquisición: la cruda conserva todo, la procesada deja solo lo válido y sin duplicados y la lista para análisis resume por ventana. La última línea señala por qué no se borra la capa cruda."),
        h("Cómo interpretar"),
        list([
          "**Se pasa de " + dlen('adquisicion.eventos') + " lecturas a " + fx('adquisicion.lote.totales.aceptados') + " procesadas y a " + elen('adquisicion.lote.ventanas') + " indicadores.** Cada paso reduce la granularidad, y por eso cada paso necesita documentar qué se descartó y por qué.",
          "**La capa cruda permite reprocesar.** Si mañana cambia la regla de validación (por ejemplo, un rango válido distinto), se recalculan las capas siguientes sin volver a la fuente, que puede ya no estar disponible. Eso solo funciona si la capa cruda no se modifica.",
          "**El versionado de datos** (por ejemplo, un hash del lote o un identificador de versión por capa) permite decir con qué versión se calculó un indicador. Es una **Profundización** de la clase; el libro enfatiza la trazabilidad como principio."
        ]),
        p("En entornos multicloud, como el de la situación de la Acción Formativa 2, los mismos datos pueden vivir en varios proveedores. Los riesgos que la acción formativa nombra (calidad, duplicidad, seguridad y trazabilidad) se atienden con los controles de la tabla: registro de dónde reside cada capa, quién puede leerla y cómo se detectan copias divergentes."),
        callout('info', "Casos del libro", "El caso 2 (Data Lake híbrido en el sector salud, etapas I a VII, " + LIB('p. 88') + ") y el caso 1 (monitoreo de precios, etapas I a VIII, pp. 86–87) integran lagos, nube y procesamiento distribuido. El libro los presenta como ejemplos de alcance, sin cifras comparables con las de la simulación.")
      ],
      repaso: [
        q("¿Qué capas lógicas menciona el libro para un Data Lake y en qué parte del texto aparecen?", "Datos crudos, datos procesados y datos listos para ser analizados, en el ejemplo c de la p. 83. La Tabla 8 (p. 81) describe Big Data, computación en la nube y Data Lake, pero no las capas. Bronce, plata y oro son nombres de la industria, es decir profundización."),
        q("¿Por qué se conserva la capa cruda sin modificar?", "Porque permite reprocesar los datos con otras reglas y reconstruir cualquier cifra posterior. Si se modificara, se perdería la evidencia de lo que llegó y el linaje de las capas siguientes."),
        q("¿Por qué «almacenar en su formato original» no significa «sin gobernanza»?", "Porque la flexibilidad del lago depende de metadatos, linaje, responsables y control de acceso. Sin ellos no se puede saber qué hay, quién es responsable ni si el dato es confiable."),
        refs([
          LIB('pp. 79–83 (2.6.2 Técnicas avanzadas de gestión; Tabla 8, p. 81; ejemplos a–c, pp. 82–83; capas lógicas en el ejemplo c, p. 83)'),
          LIB('casos de estudio 1 y 2, pp. 85–88'),
          'Profundización: nombres bronce, plata y oro; versionado de datos',
          DID
        ])
      ]
    }
  },

  'laboratorio-calidad-ml': {
    kind: 'academic',
    context: "El laboratorio entrena un mismo modelo con datos degradados de formas controladas y compara sus métricas con una línea base. Esta ampliación explica el diseño, la regla de lectura de 2·EE, los resultados honestos de cada experimento (varios no muestran efecto) y por qué la accuracy puede esconder un daño real.",
    concepts: ['calidad-datos-ml', 'regresion-logistica', 'umbral-decision', 'f1-score', 'conjunto-prueba-referencia', 'matriz-confusion', 'accuracy-clasificacion', 'recall-clasificacion', 'precision-clasificacion', 'degradacion-entrenamiento', 'error-etiquetado'],
    guide: { section: G.g3 },
    sections: {
      fundamentos: [
        h("Diseño del laboratorio"),
        p("El laboratorio parte de " + dlen('ml.clientes') + " clientes sintéticos del operador, divididos en " + ntrain() + " de entrenamiento y " + ntest() + " de prueba, con una prevalencia de abandono de " + pc('ml.verificaciones.E0.prevalencia_entrenamiento') + " en entrenamiento. El modelo es una regresión logística con imputación por mediana y escalamiento, ajustados solo con el entrenamiento. En cada experimento se degrada el **entrenamiento** de una forma controlada y se evalúa siempre sobre las mismas " + ntest() + " filas de prueba, que no se tocan. Cada experimento guarda las listas de filas modificadas para poder reproducirlo. Todo es **Elaboración didáctica**."),
        formula("EE = √( p · (1 − p) / n )   y   |Δ accuracy| < 2·EE  ⇒  no se interpreta como efecto", "Con n = " + ntest() + " y accuracy cercana a 0,7, 2·EE ronda " + mul(E('E0') + '.error_estandar_accuracy', 2, 3) + ". Se añaden tres conteos apareados frente a la línea base: cuántas predicciones cambian, cuántas pasan de acierto a error (empeoran) y cuántas de error a acierto (mejoran)."),
        table("Experimentos de degradación del entrenamiento (prueba de " + ntest() + " filas)", ['Exp.', 'Qué se degrada', 'Accuracy', 'Recall', 'F1', 'AUC', 'Cambian (peor / mejor)'], [
          ['E0', 'Nada: línea base', m('E0', 'accuracy', 3), m('E0', 'recall', 3), m('E0', 'f1', 3), m('E0', 'auc', 3), '—'],
          ['E1', 'Faltantes no aleatorios en tickets', m('E1', 'accuracy', 3), m('E1', 'recall', 3), m('E1', 'f1', 3), m('E1', 'auc', 3), cmb('E1')],
          ['E1r', 'E1 remediado con imputación e indicador', m('E1r', 'accuracy', 3), m('E1r', 'recall', 3), m('E1r', 'f1', 3), m('E1r', 'auc', 3), cmb('E1r')],
          ['E2', 'Ruido en pagos tardíos', m('E2', 'accuracy', 3), m('E2', 'recall', 3), m('E2', 'f1', 3), m('E2', 'auc', 3), cmb('E2')],
          ['E3', 'Etiquetas de abandono alteradas', m('E3', 'accuracy', 3), m('E3', 'recall', 3), m('E3', 'f1', 3), m('E3', 'auc', 3), cmb('E3')],
          ['E3r', 'E3 con una muestra de etiquetas revisada', m('E3r', 'accuracy', 3), m('E3r', 'recall', 3), m('E3r', 'f1', 3), m('E3r', 'auc', 3), cmb('E3r')],
          ['E4', 'Duplicados de clientes antiguos', m('E4', 'accuracy', 3), m('E4', 'recall', 3), m('E4', 'f1', 3), m('E4', 'auc', 3), cmb('E4')],
          ['E5', 'Solo clientes sin pagos tardíos', m('E5', 'accuracy', 3), m('E5', 'recall', 3), m('E5', 'f1', 3), m('E5', 'auc', 3), cmb('E5')],
          ['E6', 'Antigüedad en días en crm_b', m('E6', 'accuracy', 3), m('E6', 'recall', 3), m('E6', 'f1', 3), m('E6', 'auc', 3), cmb('E6')]
        ]),
        h("Qué se puede y qué no se puede afirmar"),
        list([
          "**E1 no tiene efecto observable:** la accuracy cambia " + sdif(E('E1') + '.accuracy', E('E0') + '.accuracy', 4) + ", muy por debajo de 2·EE, y solo " + m('E1', 'comparacion.cambios') + " de " + ntest() + " predicciones cambian. No se afirma que los faltantes dañen este modelo. Lo notable es E1r.",
          "**E1r no mejora:** la remediación con indicador de faltante deja la accuracy dentro del ruido y reduce el recall de " + m('E0', 'recall', 3) + " a " + m('E1r', 'recall', 3) + " y el F1 de " + m('E0', 'f1', 3) + " a " + m('E1r', 'f1', 3) + ". Es consistente con que el indicador se convierta en un atajo, pero con una sola muestra no se demuestra el mecanismo.",
          "**E2 y E4 no se distinguen del ruido:** los cambios están equilibrados (" + m('E2', 'comparacion.empeoran') + " contra " + m('E2', 'comparacion.mejoran') + " en E2; " + m('E4', 'comparacion.empeoran') + " contra " + m('E4', 'comparacion.mejoran') + " en E4) y la accuracy no se mueve. No se afirma degradación sólida.",
          "**E3, el daño que la accuracy no revela:** la accuracy baja solo " + dif(E('E0') + '.accuracy', E('E3') + '.accuracy', 3) + " (dentro de 2·EE), pero el recall cae de " + m('E0', 'recall', 3) + " a " + m('E3', 'recall', 3) + " y el F1 de " + m('E0', 'f1', 3) + " a " + m('E3', 'f1', 3) + ". El modelo predice " + m('E3', 'positivos_predichos') + " abandonos en lugar de " + m('E0', 'positivos_predichos') + ". El AUC casi no cambia: se conserva el orden de riesgo, pero con el umbral 0,5 se pierde la detección.",
          "**E3r recupera parte:** restaurar la muestra revisada sube el recall a " + m('E3r', 'recall', 3) + " y el F1 a " + m('E3r', 'f1', 3) + ", sin llegar a la línea base.",
          "**E5 se ve en F1 y AUC, no en accuracy:** el recall baja a " + m('E5', 'recall', 3) + " y el AUC a " + m('E5', 'auc', 3) + ", con " + m('E5', 'comparacion.empeoran') + " predicciones que empeoran y " + m('E5', 'comparacion.mejoran') + " que mejoran. Además E5 excluye " + dlen('ml.experimentos.E5.cambios.excluir') + " filas de las " + ntrain() + " de entrenamiento, así que mezcla sesgo de selección con menos datos.",
          "**E6 reordena decisiones sin cambio neto de accuracy:** " + m('E6', 'comparacion.cambios') + " de " + ntest() + " predicciones cambian, casi simétricas. Se afirma que la unidad errónea altera decisiones; no que empeore la accuracy en esta muestra."
        ])
      ],
      aplicacion: [
        code('metricas_ml_py', "Recalcula las métricas de los trece experimentos y escenarios a partir de las predicciones guardadas y las etiquetas reales de prueba. La columna 2·EE aplica la regla de lectura, y «peor» y «mejor» cuentan las predicciones que cambian de acierto a error o al revés frente a E0. Los valores coinciden con la referencia independiente."),
        h("Cómo interpretar"),
        list([
          "**Lee varias métricas a la vez.** E3 muestra que una accuracy casi igual puede acompañar un recall que cae a menos de la mitad. Con una prevalencia cercana al " + pc('ml.verificaciones.E0.prevalencia_entrenamiento', 0) + ", un modelo que predice pocos positivos conserva una accuracy aceptable.",
          "**El umbral es una decisión.** El modelo emite probabilidades y el umbral 0,5 es una convención. La simulación permite deslizarlo; cambiarlo mueve precision y recall en sentido opuesto.",
          "**Una sola muestra.** Cada experimento es un entrenamiento con una partición. Las diferencias de 1 o 2 EE no son concluyentes y la clase no repite semillas."
        ]),
        code('umbral_py', "Para el modelo base E0 desliza el umbral de decisión de 0,3 a 0,7. A medida que el umbral sube, el modelo señala menos clientes: sube la precision y cae el recall. La fila 0,5 reproduce la matriz oficial de E0."),
        p("Con umbral 0,3 el recall de E0 sube a " + fx('ml.umbrales.E0.0.3.recall', 3) + " con precision " + fx('ml.umbrales.E0.0.3.precision', 3) + "; con 0,7 la precision es " + fx('ml.umbrales.E0.0.7.precision', 3) + " y el recall " + fx('ml.umbrales.E0.0.7.recall', 3) + ". Qué umbral conviene depende del costo relativo de un cliente que se pierde sin aviso y de una oferta de retención innecesaria; la clase no fija ese costo."),
        callout('warning', "Límites", "Los resultados de scikit-learn mostrados en la simulación están **precalculados**: la página no entrena en vivo. Son datos sintéticos, un solo modelo lineal y " + ntest() + " filas de prueba. Son una demostración de método, no una regla general de cuánto daña cada defecto.")
      ],
      repaso: [
        q("Un experimento baja la accuracy en " + dif(E('E0') + '.accuracy', E('E3') + '.accuracy', 3) + " pero el recall cae de " + m('E0', 'recall', 3) + " a " + m('E3', 'recall', 3) + ". ¿Qué concluyes?", "Que la diferencia de accuracy está dentro de 2·EE y no es un efecto, pero el recall sí cambia de forma clara: el modelo detecta mucho menos abandonos. La accuracy esconde el daño porque los negativos dominan; hay que leer recall, F1 y las predicciones que cambian."),
        q("¿Qué puedes afirmar de E1 y de E1r?", "E1 no muestra efecto observable (cambios mínimos y accuracy dentro del ruido), así que no se puede decir que los faltantes lo dañen. E1r, la remediación con indicador, no mejora: reduce recall y F1, lo que es consistente con que el indicador funcione como atajo, aunque una sola muestra no lo demuestra."),
        q("¿Por qué el umbral 0,5 no es una propiedad del modelo?", "Porque el modelo produce probabilidades y el umbral es una decisión de uso. Al subirlo el modelo señala menos clientes (más precision, menos recall) y al bajarlo señala más. La elección depende de los costos de cada tipo de error."),
        refs([
          'Elaboración didáctica: experimentos E0 a E6r (tests/fixtures/c05/expected.json y experimentos.json)',
          'Profundización: documentación de scikit-learn (regresión logística y métricas de clasificación)',
          LIB('pp. 55 y 57 (calidad deficiente y ruido en modelos)')
        ])
      ]
    }
  },

  'problemas-calidad-ml': {
    kind: 'academic',
    context: "Seis problemas de calidad aparecen en los experimentos: faltantes no aleatorios, ruido de medición, error de etiquetado, duplicados, sesgo de selección y un problema de integración. Esta ampliación define cada uno, los distingue (ruido frente a sesgo, error de medición frente a error de etiquetado) y explica qué evidencia permite detectarlos antes de entrenar.",
    concepts: ['ruido-datos', 'error-medicion', 'error-etiquetado', 'sesgo-seleccion', 'sesgo-representacion', 'valores-faltantes', 'duplicados', 'calidad-datos-ml', 'exactitud-datos', 'precision-medicion', 'integracion-datos'],
    guide: { section: G.g3 },
    sections: {
      fundamentos: [
        h("Seis defectos y lo que cada uno daña"),
        p("La calidad de los datos de entrenamiento condiciona lo que un modelo puede aprender. El libro lo anticipa al señalar que una mala calidad produce sesgos en los modelos de aprendizaje automático (" + LIB('p. 55') + "), que la incompletitud introduce ruido y errores en los modelos predictivos (p. 57) y que una mala agregación sesga las conclusiones (p. 65). La literatura externa profundiza dos de estos problemas, el aprendizaje con etiquetas ruidosas (Northcutt, Jiang y Chuang, 2021) y las «cascadas de datos» en sistemas de alto riesgo (Sambasivan et al., 2021): es **Profundización**."),
        table("Cada problema, cómo se construyó en el laboratorio y qué se observó", ['Problema', 'Qué es', 'Cómo se construyó', 'Qué se observó'], [
          ['Faltantes no aleatorios (E1)', 'Los valores ausentes dependen de la respuesta, no del azar', dlen('ml.experimentos.E1.cambios.tickets_6m_a_nulo') + ' valores de tickets en nulo, más frecuentes entre quienes abandonan', 'Sin efecto observable (' + m('E1', 'comparacion.cambios') + ' cambios de ' + ntest() + ')'],
          ['Ruido de medición (E2)', 'Error aleatorio al medir una variable', 'Ruido en pagos tardíos de ' + dlen('ml.experimentos.E2.cambios.pagos_tardios') + ' filas (entrenamiento y prueba)', 'Cambios equilibrados (' + m('E2', 'comparacion.empeoran') + ' / ' + m('E2', 'comparacion.mejoran') + '); sin efecto neto en accuracy'],
          ['Error de etiquetado (E3)', 'La respuesta registrada no coincide con la real', dlen('ml.experimentos.E3.cambios.abandono_a_0') + ' abandonos pasan a 0 (bajas registradas tarde)', 'Recall de ' + m('E0', 'recall', 3) + ' a ' + m('E3', 'recall', 3)],
          ['Duplicados (E4)', 'El mismo cliente aparece varias veces', dlen('ml.experimentos.E4.cambios.copias_adicionales') + ' clientes antiguos con 3 copias adicionales', 'No se distingue del ruido (' + m('E4', 'comparacion.cambios') + ' cambios)'],
          ['Sesgo de selección (E5)', 'La muestra no representa a la población', 'Solo clientes sin pagos tardíos; ' + dlen('ml.experimentos.E5.cambios.excluir') + ' filas excluidas', 'Recall ' + m('E5', 'recall', 3) + ' y AUC ' + m('E5', 'auc', 3)],
          ['Integración (E6)', 'Una fuente entrega una unidad distinta', 'Antigüedad en días en ' + dlen('ml.experimentos.E6.cambios.meses_antiguedad') + ' filas de crm_b', m('E6', 'comparacion.cambios') + ' predicciones cambian; accuracy sin cambio neto']
        ]),
        h("Distinciones que evitan confusiones"),
        list([
          "**Ruido frente a sesgo:** el ruido es una variación aleatoria que, en promedio, no desplaza el resultado; el sesgo lo desplaza de forma sistemática. Los faltantes de E1 y el cambio de unidad de E6 son sistemáticos; el ruido de E2 es aleatorio.",
          "**Error de medición frente a error de etiquetado:** el primero afecta a una variable explicativa; el segundo, a la variable que el modelo quiere predecir. El libro no los nombra así; son **Profundización**.",
          "**Sesgo de selección frente a sesgo de representación:** el primero ocurre al elegir qué observaciones entran; el segundo, cuando los grupos presentes no reflejan a la población que usará el modelo (Mehrabi et al., 2021, profundización). E5 muestra el primero; la representación de grupos pequeños se discute en la clase sin un experimento propio."
        ])
      ],
      aplicacion: [
        code('cambios_py', "Lee las listas de cambios guardadas y cuenta qué se alteró en cada experimento: cuántos faltantes hay entre quienes abandonan y entre quienes no, qué parte de los positivos cambió de etiqueta, cuántas filas se añaden por duplicados y cuántas se excluyen por el sesgo de selección."),
        h("Cómo se detectan antes de entrenar"),
        (() => { const n = nulosPorClase(); return table("Evidencia que delata cada problema", ['Problema', 'Prueba antes de entrenar', 'Quién interviene'], [
          ['Faltantes no aleatorios', 'Comparar la tasa de nulos entre grupos de la respuesta (aquí ' + n.posNulos + ' de ' + n.pos + ' entre quienes abandonan frente a ' + n.negNulos + ' de ' + n.neg + ' entre quienes no)', 'Steward con perfilado'],
          ['Ruido de medición', 'Comparar con una segunda medición o con la fuente; revisar la dispersión', 'Custodian y Steward'],
          ['Error de etiquetado', 'Revisar una muestra de etiquetas contra la fuente; cambio brusco de prevalencia', 'Owner del dato y Steward'],
          ['Duplicados', 'Contar ids repetidos y filas casi iguales; reglas de unicidad', 'Steward'],
          ['Sesgo de selección', 'Comparar la composición de la muestra con la de la población', 'Owner y analista'],
          ['Integración', 'Comparar rangos y unidades por fuente', 'Custodian y Steward']
        ]); })(),
        p("La columna «Quién interviene» es **Elaboración didáctica** que reutiliza los roles de la Clase 02. Los recuentos de faltantes son los que imprime el fragmento de código para el conjunto de entrenamiento."),
        callout('warning', "Qué no se concluye", "Que un defecto no tenga efecto en este modelo y esta muestra no significa que sea inocuo: significa que no hay evidencia de efecto aquí. Un modelo más flexible, otra muestra o otra métrica podrían mostrarlo. Tampoco se promete que corregir un defecto mejore el modelo: E1r y E3r muestran resultados distintos.")
      ],
      repaso: [
        q("¿Qué diferencia hay entre un error de medición y un error de etiquetado, y por qué importa?", "El error de medición afecta a una variable de entrada (por ejemplo, pagos tardíos con ruido); el de etiquetado afecta a la respuesta que el modelo aprende. Un error de etiquetado sistemático, como las bajas registradas tarde de E3, enseña al modelo a predecir menos abandonos, mientras que el ruido aleatorio en una variable suele atenuar su peso sin sesgar el resultado."),
        q("En E5 se entrena solo con clientes sin pagos tardíos. ¿Qué tipo de problema es y qué efecto se observó?", "Es un sesgo de selección: la muestra no representa a toda la población. La variable pagos tardíos queda constante y el modelo ya no puede usarla. La accuracy casi no cambia, pero el recall y el AUC bajan, con muchos cambios que se compensan; además hay menos filas, así que no se puede separar del todo el efecto del sesgo y el de tener menos datos."),
        q("E4 duplicó clientes y no mostró un efecto distinguible. ¿Significa que los duplicados son irrelevantes?", "No. Significa que, con este modelo y esta muestra, la diferencia no supera el ruido. Los duplicados siguen siendo un defecto de unicidad y pueden inflar métricas si caen en entrenamiento y prueba a la vez. La regla es no afirmar un efecto que los datos no muestran, y tampoco concluir que no existe."),
        refs([
          LIB('pp. 55, 57 y 65 (calidad, incompletitud y agregación en modelos)'),
          'Profundización: Northcutt, C., Jiang, L. y Chuang, I. (2021). Confident learning: Estimating uncertainty in dataset labels. Journal of Artificial Intelligence Research, 70, 1373–1411',
          'Profundización: Sambasivan, N. et al. (2021). «Everyone wants to do the model work, not the data work»: Data cascades in high-stakes AI. CHI \'21',
          'Profundización: Mehrabi, N. et al. (2021). A survey on bias and fairness in machine learning. ACM Computing Surveys, 54(6), 115',
          'Elaboración didáctica: experimentos E1 a E6 (tests/fixtures/c05)'
        ])
      ]
    }
  },

  'entrenamiento-inferencia': {
    kind: 'academic',
    context: "Un defecto de datos puede dañar al modelo al entrenarlo o al usarlo. En inferencia el modelo ya está fijo y lo que cambia son los datos que recibe. Esta ampliación compara los tres escenarios del laboratorio (faltantes, cambio de unidad en una fuente y cambio de escala del consumo) y muestra un caso en el que el F1 sube aunque el modelo empeora.",
    concepts: ['degradacion-entrenamiento', 'degradacion-inferencia', 'f1-score', 'accuracy-clasificacion', 'recall-clasificacion', 'conjunto-prueba-referencia', 'regresion-logistica', 'escalamiento-variables', 'imputacion', 'validez-datos', 'quality-gate'],
    guide: { section: G.g3 },
    sections: {
      fundamentos: [
        h("Dos momentos, dos defectos distintos"),
        p("En la degradación del **entrenamiento** el modelo aprende de datos defectuosos y queda sesgado desde el principio. En la degradación de la **inferencia** el modelo está bien entrenado, pero en producción recibe datos que ya no se parecen a los de entrenamiento: una variable llega con otra unidad, con faltantes o con otra escala. Tratar ambos casos con el mismo remedio es un error: el primero se corrige reentrenando con datos corregidos; el segundo, validando y corrigiendo la entrada antes de que llegue al modelo. La distinción es **Elaboración didáctica**."),
        table("Tres escenarios de inferencia sobre el modelo base E0, que no se reentrena", ['Escenario', 'Qué cambia en los datos de prueba', 'Accuracy', 'Recall', 'F1', 'AUC', 'Positivos predichos'], [
          ['E0 (referencia)', 'Nada', m('E0', 'accuracy', 3), m('E0', 'recall', 3), m('E0', 'f1', 3), m('E0', 'auc', 3), m('E0', 'positivos_predichos')],
          ['I1', '30 % de tickets en nulo; imputación con la mediana aprendida', m('I1', 'accuracy', 3), m('I1', 'recall', 3), m('I1', 'f1', 3), m('I1', 'auc', 3), m('I1', 'positivos_predichos')],
          ['I2', 'Antigüedad en días para crm_b', m('I2', 'accuracy', 3), m('I2', 'recall', 3), m('I2', 'f1', 3), m('I2', 'auc', 3), m('I2', 'positivos_predichos')],
          ['I3', 'Consumo multiplicado por 1000 en el 50 % de las filas', m('I3', 'accuracy', 3), m('I3', 'recall', 3), m('I3', 'f1', 3), m('I3', 'auc', 3), m('I3', 'positivos_predichos')]
        ]),
        h("Lecturas honestas de cada escenario"),
        list([
          "**I1, efecto casi nulo:** solo " + m('I1', 'comparacion.cambios') + " de " + ntest() + " predicciones cambian. La imputación con la mediana aprendida en entrenamiento enmascara los faltantes. «No pasa nada visible» no equivale a «no importa»: el modelo ya no usa la información de esos valores.",
          "**I2, el daño que la accuracy no revela:** la accuracy baja " + dif(E('E0') + '.accuracy', E('I2') + '.accuracy', 3) + ", dentro de 2·EE, pero el AUC cae de " + m('E0', 'auc', 3) + " a " + m('I2', 'auc', 3) + " y el recall de " + m('E0', 'recall', 3) + " a " + m('I2', 'recall', 3) + ". Con la antigüedad en días, el modelo pierde el orden de riesgo de los clientes de crm_b. El AUC se calcula sobre las probabilidades publicadas con 4 decimales, con rangos medios para los empates; en I2 muchas probabilidades quedan saturadas cerca de 0 o 1 y empatan al redondear, por lo que con precisión completa el valor es algo mayor (en torno a 0,59). La conclusión no cambia: el orden de riesgo se acerca al azar.",
          "**I3, efecto fuerte:** la accuracy baja " + dif(E('E0') + '.accuracy', E('I3') + '.accuracy', 3) + " (muy por encima de 2·EE) y el modelo señala " + m('I3', 'positivos_predichos') + " clientes en lugar de " + m('E0', 'positivos_predichos') + ". Pero el **F1 sube** de " + m('E0', 'f1', 3) + " a " + m('I3', 'f1', 3) + ", porque el recall sube artificialmente al marcar a casi todos como abandono."
        ]),
        callout('error', "F1 solo no basta", "En I3 el F1 mejora aunque el modelo empeora: el recall sube porque el modelo señala a muchos más clientes, y el F1 no penaliza lo suficiente la caída de precision. Un monitoreo basado únicamente en F1 declararía «sin degradación». Hay que mirar accuracy, AUC y el número de positivos predichos junto con el F1.")
      ],
      aplicacion: [
        p("Los tres escenarios son errores de calidad que un control de entrada habría atrapado. El cambio de unidad de I2 incumple una regla de validez: la antigüedad de un cliente llega, por ejemplo, como " + ds('ml.experimentos.I2.cambios.meses_antiguedad.M0001') + " meses cuando en una cartera de pocos años no puede pasar de 72. El factor 1000 de I3 incumple un rango de consumo. Son los controles de la Clase 03 aplicados antes de la inferencia: un **quality gate** sobre la entrada que pone en cuarentena lo que viola el rango o la unidad antes de llegar al modelo."),
        list([
          "**I1 se controla con un umbral de nulos** por variable (por ejemplo, alertar si supera el 5 %): el modelo no avisa por sí solo que está imputando mucho.",
          "**I2 se controla con una regla por fuente** que compare rangos y unidades de crm_a y crm_b; el síntoma es un cambio abrupto de la distribución de una sola fuente.",
          "**I3 se controla con un rango válido** del consumo y con un indicador de distribución (en la sección de monitoreo, el PSI lo detectaría de inmediato).",
          "**En los tres casos,** la acción es corregir o poner en cuarentena la entrada y registrar el incidente; no reentrenar el modelo, que estaba bien entrenado."
        ]),
        formula("variación de positivos predichos = positivos(I) − positivos(E0)", "En I3 son " + fx(E('I3') + '.positivos_predichos') + " − " + fx(E('E0') + '.positivos_predichos') + ", es decir " + fx(E('I3') + '.positivos_predichos') + " frente a " + fx(E('E0') + '.positivos_predichos') + " clientes señalados. Un cambio abrupto en la tasa de positivos predichos es una señal de monitoreo que no necesita etiquetas."),
        callout('info', "Relación con el monitoreo", "Los indicadores de entrada (PSI, KS, nulos) detectan cambios de distribución como el de I3 sin etiquetas. Las métricas de rendimiento solo se calculan cuando las etiquetas llegan, que en un abandono puede tardar meses. Esa brecha es el motivo de las dos familias de indicadores de la sección de monitoreo.")
      ],
      repaso: [
        q("¿Por qué reentrenar no es la respuesta a I2?", "Porque el modelo estaba bien entrenado; lo que falló fue la entrada: la antigüedad llegó en días para una fuente. Reentrenar con esa entrada defectuosa incorporaría el error al modelo. La respuesta correcta es corregir o poner en cuarentena la entrada, registrar el incidente y revalidar."),
        q("En I3 el F1 sube de " + m('E0', 'f1', 3) + " a " + m('I3', 'f1', 3) + ". ¿Se puede concluir que el modelo mejoró?", "No. El modelo pasó de " + m('E0', 'positivos_predichos') + " a " + m('I3', 'positivos_predichos') + " positivos predichos: el recall sube porque marca a casi todos, mientras la accuracy cae a " + m('I3', 'accuracy', 3) + " y el AUC a " + m('I3', 'auc', 3) + ". El F1 por sí solo oculta la degradación; se leen varias métricas y la tasa de predicciones positivas."),
        q("¿Qué significa que I1 tenga un efecto casi nulo? ¿Es motivo para no controlar los faltantes?", "Que la imputación por la mediana aprendida compensa el faltante en esta muestra: pocas predicciones cambian. No es motivo para dejar de controlar: el modelo trata esos valores como si fueran típicos y pierde información, y con tasas de nulos mayores el efecto podría aparecer."),
        refs([
          'Elaboración didáctica: escenarios de inferencia I1 a I3 (tests/fixtures/c05/expected.json)',
          'Clase 03 del curso: reglas de calidad, umbrales y quality gates',
          LIB('pp. 55 y 57 (efecto de la calidad en modelos)')
        ])
      ]
    }
  }
};
