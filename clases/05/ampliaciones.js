/* Clase 05 · ampliaciones de las 25 diapositivas. Contrato: docs/fases/02/contratos.md §2.3. Plan: docs/fases/03d/plan-academico.md. Generado: no editar a mano.
   Generador: scripts/c05/ampliaciones/build.mjs. Todas las cifras de experimentos, anomalías, monitoreo, cadena de hashes y adquisición se insertan desde
   tests/fixtures/c05/expected.json (referencia independiente), dataset.json y experimentos.json; ninguna se escribe a mano. El código se ejecutó sobre esos archivos
   (Python 3.13, pandas 2.3, scikit-learn 1.8) y las salidas de cada bloque son las reales. Los resultados de scikit-learn y de Isolation Forest que muestran las
   simulaciones están precalculados. Rotulado: «“Adquisición, gestión y gobernanza de datos”, p. N» solo con páginas del plan; «Elaboración didáctica» y «Profundización» para lo demás. */
AcademicRegistry.define('05', { expansions: {
  /* ---- 1 */
  'introduccion': {
    kind: 'administrative',
    context: 'La Clase 05 cierra el curso: después de adquirir, transformar, medir, integrar y modelar datos, la pregunta es cómo gobernarlos cuando alimentan modelos de Machine Learning, cuando se automatizan controles con inteligencia artificial y cuando hay que demostrar que un registro no cambió. Esta diapositiva presenta el recorrido, los tiempos y lo que se espera al terminar.',
    concepts: ['gobernanza-datos', 'calidad-datos-ml', 'ia-gobernanza', 'blockchain', 'monitoreo-modelos'],
    guide: { section: '01. Conexión con las clases anteriores' },
    sections: {
      fundamentos: [
        { type: 'p', text: 'Las cuatro clases anteriores respondieron preguntas sucesivas: de dónde vienen los datos y cómo se exploran (Clase 01), cómo se transforman y quién responde por ellos (Clase 02), qué tan buenos son para su propósito (Clase 03) y cómo se reúnen y se usan para modelar (Clase 04). La Clase 05 plantea la pregunta que sigue: **¿cómo se gobierna un dato que ya no solo se consulta, sino que alimenta decisiones automáticas?** La fuente institucional abre esa pregunta con las técnicas avanzadas de adquisición y gestión y con las tendencias emergentes en gobernanza, en particular la inteligencia artificial y Blockchain («Adquisición, gestión y gobernanza de datos», pp. 71–85).' },
        { type: 'table', caption: 'Recorrido de la sesión (90 minutos en los contadores)', headers: ['Tema', 'Minutos', 'Qué se trabaja'], rows: [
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
          ] },
        { type: 'p', text: 'La sesión dura 120 minutos: ingreso (10), primer bloque (45), descanso (10), segundo bloque (35), contingencia (10) y cierre (10). El contador de presentación cubre contenido y pausa (90 minutos). Las dos diapositivas de contingencia van al final y consumen la reserva de 10 minutos con el contador de su tema.' },
        { type: 'h', text: 'Resultados esperados' },
        { type: 'list', items: [
            'Explicar las técnicas avanzadas de adquisición (scraping, API, streaming) y de gestión (Big Data, nube, Data Lake) y sus controles de trazabilidad y versión.',
            'Explicar con evidencia experimental cómo la calidad del entrenamiento y de los datos de inferencia condiciona el rendimiento de un modelo.',
            'Aplicar y comparar reglas, métodos estadísticos e Isolation Forest, y distinguir una anomalía de un error confirmado.',
            'Diferenciar automatización determinista de inteligencia artificial y evaluar su uso con supervisión humana.',
            'Explicar hashes, cadenas de hashes, verificación y los límites de Blockchain.',
            'Interpretar indicadores de monitoreo (PSI, KS, nulos, rendimiento) y distinguir data drift, concept drift, problema de calidad y degradación.',
            'Proponer controles, responsables y acciones de auditoría en un caso integrador y completar de forma autónoma los componentes pendientes de la Actividad 2.1.'
          ] },
        { type: 'h', text: 'Cómo se trabaja' },
        { type: 'list', items: [
            '**Un caso sintético:** continúa el operador ficticio de telecomunicaciones de la Clase 04. Ninguno de los datos es real. Todas las cifras de experimentos, anomalías, monitoreo, cadena de hashes y adquisición salen de un mismo conjunto de archivos versionado (`tests/fixtures/c05`) y de una referencia independiente que las recalcula.',
            '**Rótulos de fuente:** lo que viene del libro se cita con su página. Lo que construyó la clase para enseñar (datasets, simulaciones, caso integrador, umbrales ilustrativos) se rotula **Elaboración didáctica**. La literatura externa (Isolation Forest, PSI y KS, funciones hash, firma digital, consenso, concept drift) se rotula **Profundización**.',
            '**Resultados precalculados:** los resultados de scikit-learn y de Isolation Forest que muestran las simulaciones están entrenados de antemano; la página no entrena modelos en vivo y lo declara.',
            '**Lecturas honestas:** cuando un experimento no muestra efecto, la clase lo dice. No se promete que limpiar los datos mejore el modelo.'
          ] }
      ],
      aplicacion: [
        { type: 'p', text: 'Antes de la sesión conviene ubicar tres fechas del calendario del curso: la clase se dicta el 18 de enero de 2027, la Actividad 2.1 se entrega el 19 de enero de 2027 y pondera el 50 %, y el cuestionario final se abre del 20 al 22 de enero de 2027 y pondera el 10 %. Las fechas proceden del calendario del curso, no de los documentos institucionales; confirma la vigente en el aula («Adquisición, gestión y gobernanza de datos», Ruta de aprendizaje general, pp. 8–11).' },
        { type: 'callout', tone: 'warning', title: 'Uso transparente de la inteligencia artificial en tus trabajos', text: 'La Ruta de aprendizaje general (p. 11) exige indicar de forma transparente el grado de uso de herramientas de inteligencia artificial y cuáles se emplearon, y establece que su uso debe ser complementario y no reemplazar el análisis propio del autor. Esta clase habla de IA como objeto de estudio; esa política rige cómo la usas en tus entregas.' },
        { type: 'callout', tone: 'info', title: 'Lo que la clase no hace', text: 'No resuelve la Actividad 2.1, no reproduce preguntas del cuestionario oficial y no redacta una intervención modelo para el foro de la Acción Formativa 2. Orienta con preguntas y con mapas conceptuales.' }
      ],
      repaso: [
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 71–90 (2.6 Temas avanzados en la adquisición, gestión y gobernanza de datos)' },
            { label: 'Ruta de aprendizaje general, pp. 8–11 (ponderaciones, rúbrica y política de uso transparente de IA)' },
            { label: 'Calendario del curso (curso.js): entrega 19 de enero de 2027; cuestionario final 20 a 22 de enero de 2027' },
            { label: 'Elaboración didáctica de la Clase 05 (no proviene del libro «Adquisición, gestión y gobernanza de datos»)' }
          ] }
      ]
    }
  },

  /* ---- 2 */
  'puente-clases': {
    kind: 'academic',
    context: 'El modelo de abandono de la Clase 04 se entrenó con datos que se asumieron buenos. Esta ampliación une las cuatro clases anteriores en una idea: un modelo es un consumidor de datos y hereda sus defectos, a veces amplificándolos y a veces escondiéndolos tras una métrica que parece aceptable.',
    concepts: ['calidad-datos-ml', 'gobernanza-datos', 'integracion-datos', 'clasificacion-supervisada', 'accuracy-clasificacion', 'trazabilidad', 'linaje', 'monitoreo-calidad'],
    guide: { section: '01. Conexión con las clases anteriores' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Del dato integrado al dato gobernado' },
        { type: 'p', text: 'En la Clase 04 se integró un conjunto de clientes, se separaron entrenamiento y prueba y se midió un clasificador con accuracy, precision y recall. Eso responde si el modelo funciona sobre los datos que se le dieron. No responde si esos datos eran confiables, si seguirán siendo iguales mañana, si alguien puede demostrar qué se hizo con ellos ni quién autorizó usar el modelo. Esas son preguntas de gobernanza, y son el eje de la Clase 05.' },
        { type: 'table', caption: 'Qué aportó cada clase y qué pregunta deja abierta', headers: ['Clase', 'Aportó', 'Pregunta que deja abierta'], rows: [
            ['01 · Adquisición y exploración', 'Fuentes, ciclo de vida, lote frente a flujo, almacenamiento y perfilado', '¿Qué pasa cuando la captura es automática y continua?'],
            ['02 · Transformación y gobernanza', 'ETL y ELT, limpieza, políticas y roles (Owner, Steward; Custodian es ampliación externa de la Clase 02, no exigida por la actividad)', '¿Quién responde cuando un modelo usa datos transformados?'],
            ['03 · Calidad e integridad', 'Dimensiones, reglas, indicadores, quality gates, remediación y monitoreo', '¿Cuánto daña un defecto de calidad a un modelo?'],
            ['04 · Integración y arquitectura', 'Joins, arquitecturas, modelado, clasificación y clustering', '¿Cómo se vigila un modelo que ya está en uso?'],
            ['05 · Gobernanza avanzada e IA', 'Calidad para ML, anomalías, hashes, monitoreo, auditoría y caso integrador', 'Se resuelve con controles, responsables y evidencia']
          ] },
        { type: 'p', text: 'La fuente institucional respalda la conexión: una calidad deficiente produce sesgos en los modelos de aprendizaje automático («Adquisición, gestión y gobernanza de datos», p. 55), la incompletitud introduce ruido y errores en los modelos predictivos («Adquisición, gestión y gobernanza de datos», p. 57) y una mala agregación sesga las conclusiones («Adquisición, gestión y gobernanza de datos», p. 65). La cadena de causa y efecto medida con datos propios de la clase es **Elaboración didáctica**.' },
        { type: 'h', text: 'El modelo de referencia de la clase' },
        { type: 'p', text: 'Los experimentos usan una regresión logística entrenada con 600 clientes sintéticos del operador y evaluada con otros 400. Es un modelo modesto a propósito: con el umbral 0,5 obtiene accuracy 71,5 %, precision 0,60, recall 0,33 y F1 0,42. Detecta 42 de los 128 clientes de prueba que abandonan. No es un buen modelo; es una línea base contra la cual medir el daño que causan los defectos de datos.' },
        { type: 'callout', tone: 'warning', title: 'Dos sentidos de «exactitud»', text: 'La accuracy de un clasificador (aciertos sobre el total de predicciones) no es la dimensión de calidad «exactitud» de la Clase 03 (cercanía de un dato a la realidad). Un modelo puede tener accuracy alta con datos inexactos y viceversa; la clase mantiene separados los dos términos.' }
      ],
      aplicacion: [
        { type: 'p', text: 'Antes de confiar en un modelo, conviene hacer una lectura de cinco preguntas sobre sus datos, que reutilizan lo aprendido: ¿de qué fuentes provienen y con qué granularidad (Clase 01)? ¿qué transformaciones sufrieron y quién las aprobó (Clase 02)? ¿qué reglas e indicadores de calidad se cumplieron (Clase 03)? ¿cómo se unieron y con qué cardinalidad (Clase 04)? ¿cómo se detectará que cambiaron cuando el modelo ya esté en uso (Clase 05)?' },
        { type: 'list', items: [
            '**Si no puedes responder la primera,** no tienes linaje: no puedes reconstruir de dónde salió una cifra.',
            '**Si no puedes responder la tercera,** no sabes qué tan fiables son las variables que el modelo usa.',
            '**Si no puedes responder la quinta,** el modelo puede degradarse sin que nadie lo note, un riesgo que la clase mide con las ventanas de monitoreo.'
          ] },
        { type: 'callout', tone: 'tip', title: 'Regla de lectura que se usa en toda la clase', text: 'Una diferencia de accuracy menor que 2·EE (con EE = √(p(1−p)/n) sobre las 400 filas de prueba, unos 0,045 en proporción) no se interpreta como efecto. Además se cuentan las predicciones que cambian, las que empeoran y las que mejoran respecto de la línea base.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿Por qué una métrica de prueba aceptable no basta para decir que un modelo está bien gobernado?', answer: 'Porque la métrica solo describe la concordancia con las etiquetas de ese conjunto. No dice si los datos eran confiables, si seguirán siéndolo, quién autorizó el uso ni si hay evidencia verificable de lo que se hizo. Esas preguntas se contestan con calidad, monitoreo, responsables y registros.' },
        { type: 'question', prompt: '¿En qué se diferencian la accuracy de un clasificador y la exactitud como dimensión de calidad?', answer: 'La accuracy de clasificación es la proporción de predicciones correctas de un modelo. La exactitud de la Clase 03 mide qué tan cerca está un dato del valor real que representa. Son magnitudes distintas aunque compartan el nombre.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 55, 57 y 65 (calidad deficiente, incompletitud y agregación como causas de sesgos y ruido en modelos)' },
            { label: 'Elaboración didáctica: modelo de referencia E0 de la Clase 05 (tests/fixtures/c05/expected.json)' },
            { label: 'Clases 01 a 04 del curso (ampliaciones y guías de repaso y apoyo)' }
          ] }
      ]
    }
  },

  /* ---- 3 */
  'adquisicion-avanzada': {
    kind: 'academic',
    context: 'La simulación recorre una adquisición avanzada: fuente, captura, procesamiento por lote o por flujo, almacenamiento por capas, validación y un registro de trazabilidad con hash de lote. Esta ampliación explica las tres técnicas del libro (scraping, API y streaming), cómo se tratan duplicados, inválidos y eventos tardíos, y qué deja evidencia.',
    concepts: ['web-scraping', 'integracion-api', 'data-streaming', 'automatizacion-adquisicion', 'captura-cambios-cdc', 'versionado-datos', 'evento-tardio', 'ventana-temporal', 'idempotencia', 'duplicados', 'cuarentena-datos', 'trazabilidad', 'etl', 'elt', 'batch'],
    guide: { section: '02. Adquisición y gestión avanzada' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Tres técnicas complementarias' },
        { type: 'p', text: 'El libro presenta tres métodos modernos de adquisición que se complementan: la extracción de datos web (web scraping), la integración de API y la transmisión de datos (streaming) («Adquisición, gestión y gobernanza de datos», pp. 71–73, Figura 16 y Tabla 7). El scraping extrae información de páginas web con scripts; las API dan acceso directo y estructurado entre aplicaciones mediante protocolos como REST o GraphQL; el streaming procesa flujos continuos, como los del Internet de las Cosas o la banca digital. Los tres ejemplos del libro usan fuentes públicas y métodos controlados (pp. 74–79).' },
        { type: 'table', caption: 'Qué entrega cada técnica y qué debe controlar la gobernanza', headers: ['Técnica', 'Qué entrega', 'Riesgo principal', 'Control de gobernanza'], rows: [
            ['Web scraping', 'Tablas y textos de páginas públicas', 'Cambios en el HTML, contenido dinámico, datos incompletos, límites éticos y legales (Libro, p. 76)', 'Revisar condiciones de uso, validar tras la extracción, registrar fecha y fuente'],
            ['Integración de API', 'Datos estructurados (por ejemplo JSON) con acceso controlado', 'Dependencia del proveedor, límites de uso, cambios de versión', 'Registrar versión y fecha de consulta; validar esquema'],
            ['Data streaming', 'Eventos continuos casi en tiempo real', 'Duplicados, desorden y llegada tardía; pérdida de contexto si no se guarda', 'Ventanas, tolerancia, idempotencia y cuarentena de inválidos']
          ] },
        { type: 'p', text: 'Lo que el libro no desarrolla se rotula aquí como **Profundización**: la captura de cambios (CDC, por sus siglas en inglés), plataformas como Kafka o Flink (el libro las menciona en las pp. 78 y 85 sin detallarlas) y la distinción entre ETL y ELT. El término ETL aparece en el glosario institucional (pp. 92–95); ELT es profundización.' },
        { type: 'h', text: 'Qué muestra la simulación' },
        { type: 'flow', caption: 'Flujo de la simulación de adquisición', steps: ['Fuente simulada (24 lecturas de dos sensores)', 'Captura en orden de llegada', 'Procesamiento por lote o por flujo', 'Almacenamiento por capas', 'Validación: inválidos a cuarentena y duplicados descartados', 'Registro de trazabilidad con hash de lote'] },
        { type: 'p', text: 'La ventana de 5 minutos por `ts_evento` con 2 minutos de tolerancia, el tratamiento de eventos tardíos y el hash de lote son **Elaboración didáctica**: sirven para ver la diferencia entre esperar al final (lote) y cerrar ventanas a medida que avanza el flujo.' },
        { type: 'table', caption: 'Resultados de la simulación sobre las 24 lecturas', headers: ['Modo', 'Aceptados', 'Duplicados descartados', 'Inválidos a cuarentena', 'Tardíos'], rows: [
            ['Flujo con ventanas', '18', '2', '2', '2 (reportados aparte)'],
            ['Lote al final', '20', '2', '2', '2 (incorporados)']
          ] }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import hashlib, json

datos = json.load(open("dataset.json", encoding="utf-8"))["adquisicion"]
V, T, (MIN, MAX) = datos["ventana_s"], datos["tolerancia_s"], datos["rango_valido"]      # 300 s, 120 s, [0, 50]
canon = lambda x: json.dumps(x, sort_keys=True, separators=(",", ":"), ensure_ascii=False)

def procesar(lecturas, modo):
    ventanas, cerradas, vistos = {}, set(), set()
    cuarentena, duplicados, tardios = [], [], []
    def nueva(k): return ventanas.setdefault(k, [])
    for id_, ts_ev, ts_ll, valor, fuente in lecturas:
        if modo == "flujo":          # antes de procesar: se cierran las ventanas cuyo fin + tolerancia ya pasó
            cerradas |= {k for k in ventanas if (k + 1) * V + T <= ts_ll}
        k = ts_ev // V
        if valor is None or not (MIN <= valor <= MAX): cuarentena.append(id_); continue
        if id_ in vistos: duplicados.append(id_); continue
        vistos.add(id_)
        if k in cerradas: tardios.append(id_); continue       # ventana ya cerrada: se reporta aparte
        nueva(k).append(id_)
    return ventanas, cuarentena, duplicados, tardios

for modo in ("flujo", "lote"):
    ventanas, cuar, dup, tard = procesar(datos["eventos"], modo)
    print(f"{modo}: aceptados={sum(map(len, ventanas.values()))} duplicados={dup} inválidos={cuar} tardíos aparte={tard}")
    for k in sorted(ventanas):
        print(f"   ventana {k}: {len(ventanas[k])} aceptados, hash_lote={hashlib.sha256(canon(ventanas[k]).encode()).hexdigest()[:12]}...")

esperado = json.load(open("expected.json", encoding="utf-8"))["adquisicion"]["flujo"]["ventanas"]
print("hash_lote por ventana coincide con la referencia independiente:",
      all(hashlib.sha256(canon(esperado[str(k)]["aceptados"]).encode()).hexdigest() == esperado[str(k)]["hash_lote"] for k in esperado))`, explanation: 'Reproduce las reglas de la simulación en Python: un valor nulo o fuera de [0, 50] va a cuarentena, un id repetido se descarta, una ventana se cierra cuando llega un evento posterior a su fin más la tolerancia y el hash de lote es SHA-256 de la lista canónica de ids aceptados. La última línea comprueba el resultado contra la referencia independiente.', output: `flujo: aceptados=18 duplicados=['L07', 'L22'] inválidos=['L08', 'L17'] tardíos aparte=['L15', 'L20']
   ventana 0: 5 aceptados, hash_lote=2e207ed6013b...
   ventana 1: 4 aceptados, hash_lote=8c63c719e4df...
   ventana 2: 5 aceptados, hash_lote=9f8ebdbefc02...
   ventana 3: 4 aceptados, hash_lote=69bce2828389...
lote: aceptados=20 duplicados=['L07', 'L22'] inválidos=['L08', 'L17'] tardíos aparte=[]
   ventana 0: 5 aceptados, hash_lote=2e207ed6013b...
   ventana 1: 5 aceptados, hash_lote=2185b3e94ae3...
   ventana 2: 6 aceptados, hash_lote=b26c657182e0...
   ventana 3: 4 aceptados, hash_lote=69bce2828389...
hash_lote por ventana coincide con la referencia independiente: True` },
        { type: 'h', text: 'Cómo interpretar' },
        { type: 'list', items: [
            '**Lote frente a flujo:** el flujo acepta 18 lecturas y el lote 20. La diferencia son los 2 eventos tardíos: el flujo ya cerró su ventana y los reporta aparte, el lote espera y los incorpora. Esperar da cifras más completas; cerrar a tiempo da cifras más oportunas. Es una decisión de diseño, no un error.',
            '**Duplicados e inválidos coinciden** en ambos modos (2 y 2), porque su tratamiento no depende de cuándo se cierra la ventana. Un duplicado descartado es una operación idempotente: reprocesarlo no cambia el resultado.',
            '**El hash de lote cambia** en las ventanas 1 y 2 entre modos, porque la lista de ids aceptados cambia. Las ventanas 0 y 3 conservan el mismo hash. Ese hash es evidencia de qué entró en cada lote, no de que los valores sean ciertos.'
          ] },
        { type: 'callout', tone: 'warning', title: 'Límites de la simulación', text: 'Son 24 lecturas simuladas de dos sensores. No hay Kafka, IoT real ni captura de cambios. La simulación ilustra reglas de ventana y trazabilidad; no mide rendimiento ni latencia de una plataforma de streaming.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿Qué diferencia práctica hay entre procesar un lote al final y cerrar ventanas en un flujo?', answer: 'El lote espera a tener todos los datos y por eso incorpora los eventos tardíos, pero entrega el resultado más tarde. El flujo cierra cada ventana cuando pasa su tiempo de tolerancia y entrega resultados oportunos, pero debe decidir qué hacer con los eventos que llegan después (aquí, reportarlos aparte).' },
        { type: 'question', prompt: 'En la simulación, ¿por qué los duplicados y los inválidos son iguales en lote y en flujo?', answer: 'Porque su regla no depende del momento de cierre: un valor fuera de rango o nulo es inválido siempre y un id ya visto es un duplicado siempre. Solo los eventos tardíos dependen de cuándo se cierra la ventana.' },
        { type: 'question', prompt: '¿Qué prueba y qué no prueba un hash de lote?', answer: 'Prueba que la lista de ids aceptados es la misma que se registró (integridad respecto de un valor previo). No prueba que los valores de las lecturas sean correctos ni que no falten lecturas que nunca llegaron.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 71–79 (2.6.1 Técnicas avanzadas de adquisición: scraping, API y streaming; Tabla 7; ejemplos a–c; retos del scraping, p. 76)' },
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, glosario, pp. 92–95 (ETL)' },
            { label: 'Profundización: captura de cambios (CDC), ELT, Kafka y Flink; el libro solo menciona Kafka y Flink (pp. 78 y 85)' },
            { label: 'Elaboración didáctica de la Clase 05 (no proviene del libro «Adquisición, gestión y gobernanza de datos»)' }
          ] }
      ]
    }
  },

  /* ---- 4 */
  'gestion-avanzada': {
    kind: 'academic',
    context: 'El libro presenta Big Data, computación en la nube y Data Lake como respuestas a tres desafíos: volumen, variedad y velocidad. Esta ampliación explica cada tecnología, las capas lógicas de un Data Lake (cruda, procesada y lista para análisis), qué controles pide cada capa y por qué conservar la capa cruda permite reprocesar.',
    concepts: ['big-data', 'computacion-nube', 'capas-data-lake', 'data-lake', 'data-warehouse', 'data-lakehouse', 'versionado-datos', 'metadatos', 'linaje', 'trazabilidad'],
    guide: { section: '02. Adquisición y gestión avanzada' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Volumen, variedad y velocidad' },
        { type: 'p', text: 'La gestión contemporánea de datos enfrenta tres desafíos centrales: volumen, variedad y velocidad, que son los principios del Big Data («Adquisición, gestión y gobernanza de datos», p. 79). Big Data designa cantidades de información estructurada, semiestructurada y no estructurada cuya gestión excede a los sistemas clásicos; el libro nombra Hadoop, Spark y Flink como pilares de su ecosistema. La computación en la nube ofrece almacenamiento, procesamiento y software como servicio sobre una infraestructura flexible y escalable (pp. 79–80). El Data Lake almacena grandes cantidades de datos en su formato original, sin una estructura inicial, y se apoya en flexibilidad, trazabilidad y reutilización (p. 80 y Tabla 8, p. 81).' },
        { type: 'h', text: 'Capas lógicas en un Data Lake' },
        { type: 'p', text: 'El ejemplo c del libro propone un Data Lake como repositorio central donde se definen capas lógicas que separan los **datos crudos**, los **datos procesados** y los **datos listos para ser analizados** («Adquisición, gestión y gobernanza de datos», ejemplo c, p. 83). La Tabla 8 describe las tres técnicas de gestión, pero no menciona las capas; estas aparecen en el texto del ejemplo. Los nombres bronce, plata y oro con que la industria denomina esas capas son **Profundización**, no vocabulario del libro.' },
        { type: 'table', caption: 'Capas lógicas y controles que pide cada una', headers: ['Capa', 'Qué contiene', 'Quién escribe', 'Controles de gobernanza'], rows: [
            ['Cruda', 'Datos tal como llegaron, en formato original', 'Solo el proceso de captura', 'Inmutable en la práctica, acceso restringido, registro de fuente y fecha, hash o versión'],
            ['Procesada', 'Datos validados, deduplicados y con tipos y unidades revisados', 'Procesos de transformación documentados', 'Reglas de calidad versionadas, cuarentena de inválidos, linaje hacia la capa cruda'],
            ['Lista para análisis', 'Indicadores y tablas al grano de análisis', 'Procesos aprobados por el responsable del dato', 'Definición de métricas, responsable, control de acceso por consumidor']
          ] },
        { type: 'p', text: 'Esta tabla es **Elaboración didáctica**: concreta en controles lo que el libro enuncia como capas. El Data Warehouse y el Lakehouse se comparan en la Clase 04; aquí interesa qué controles exige cada capa del lago.' },
        { type: 'callout', tone: 'warning', title: 'Un lago sin controles', text: 'Almacenar «en su formato original» no equivale a no gobernar. Sin metadatos, linaje, responsables y reglas de acceso, un lago pierde su valor: nadie sabe qué contiene ni si puede confiar en ello. La flexibilidad que describe el libro supone esos controles (la trazabilidad es uno de sus pilares).' }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import json
from statistics import mean

lecturas = json.load(open("dataset.json", encoding="utf-8"))["adquisicion"]["eventos"]     # id, ts_evento, ts_llegada, valor, fuente

cruda = list(lecturas)                                # capa cruda: tal como llegó, con duplicados e inválidos
vistos, procesada = set(), []
for id_, ts_ev, ts_ll, valor, fuente in cruda:        # capa procesada: válidos y sin duplicados, con tipos y unidades revisados
    if valor is None or not (0 <= valor <= 50) or id_ in vistos: continue
    vistos.add(id_); procesada.append({"id": id_, "ventana": ts_ev // 300, "valor": valor, "fuente": fuente})

lista = {}                                            # capa lista para análisis: un indicador por ventana de 5 minutos
for r in procesada: lista.setdefault(r["ventana"], []).append(r["valor"])
print(f"cruda: {len(cruda)} lecturas | procesada: {len(procesada)} | lista para análisis: {len(lista)} ventanas")
for k, v in sorted(lista.items()):
    print(f"  ventana {k}: n={len(v)}  temperatura media={mean(v):.2f} °C")
print(f"las {len(cruda) - len(procesada)} lecturas descartadas siguen en la capa cruda: se puede reprocesar con otra regla")`, explanation: 'Construye las tres capas con las mismas lecturas de la simulación de adquisición: la cruda conserva todo, la procesada deja solo lo válido y sin duplicados y la lista para análisis resume por ventana. La última línea señala por qué no se borra la capa cruda.', output: `cruda: 24 lecturas | procesada: 20 | lista para análisis: 4 ventanas
  ventana 0: n=5  temperatura media=22.10 °C
  ventana 1: n=5  temperatura media=23.88 °C
  ventana 2: n=6  temperatura media=25.33 °C
  ventana 3: n=4  temperatura media=26.27 °C
las 4 lecturas descartadas siguen en la capa cruda: se puede reprocesar con otra regla` },
        { type: 'h', text: 'Cómo interpretar' },
        { type: 'list', items: [
            '**Se pasa de 24 lecturas a 20 procesadas y a 4 indicadores.** Cada paso reduce la granularidad, y por eso cada paso necesita documentar qué se descartó y por qué.',
            '**La capa cruda permite reprocesar.** Si mañana cambia la regla de validación (por ejemplo, un rango válido distinto), se recalculan las capas siguientes sin volver a la fuente, que puede ya no estar disponible. Eso solo funciona si la capa cruda no se modifica.',
            '**El versionado de datos** (por ejemplo, un hash del lote o un identificador de versión por capa) permite decir con qué versión se calculó un indicador. Es una **Profundización** de la clase; el libro enfatiza la trazabilidad como principio.'
          ] },
        { type: 'p', text: 'En entornos multicloud, como el de la situación de la Acción Formativa 2, los mismos datos pueden vivir en varios proveedores. Los riesgos que la acción formativa nombra (calidad, duplicidad, seguridad y trazabilidad) se atienden con los controles de la tabla: registro de dónde reside cada capa, quién puede leerla y cómo se detectan copias divergentes.' },
        { type: 'callout', tone: 'info', title: 'Casos del libro', text: 'El caso 2 (Data Lake híbrido en el sector salud, etapas I a VII, «Adquisición, gestión y gobernanza de datos», p. 88) y el caso 1 (monitoreo de precios, etapas I a VIII, pp. 86–87) integran lagos, nube y procesamiento distribuido. El libro los presenta como ejemplos de alcance, sin cifras comparables con las de la simulación.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿Qué capas lógicas menciona el libro para un Data Lake y en qué parte del texto aparecen?', answer: 'Datos crudos, datos procesados y datos listos para ser analizados, en el ejemplo c de la p. 83. La Tabla 8 (p. 81) describe Big Data, computación en la nube y Data Lake, pero no las capas. Bronce, plata y oro son nombres de la industria, es decir profundización.' },
        { type: 'question', prompt: '¿Por qué se conserva la capa cruda sin modificar?', answer: 'Porque permite reprocesar los datos con otras reglas y reconstruir cualquier cifra posterior. Si se modificara, se perdería la evidencia de lo que llegó y el linaje de las capas siguientes.' },
        { type: 'question', prompt: '¿Por qué «almacenar en su formato original» no significa «sin gobernanza»?', answer: 'Porque la flexibilidad del lago depende de metadatos, linaje, responsables y control de acceso. Sin ellos no se puede saber qué hay, quién es responsable ni si el dato es confiable.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 79–83 (2.6.2 Técnicas avanzadas de gestión; Tabla 8, p. 81; ejemplos a–c, pp. 82–83; capas lógicas en el ejemplo c, p. 83)' },
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, casos de estudio 1 y 2, pp. 85–88' },
            { label: 'Profundización: nombres bronce, plata y oro; versionado de datos' },
            { label: 'Elaboración didáctica de la Clase 05 (no proviene del libro «Adquisición, gestión y gobernanza de datos»)' }
          ] }
      ]
    }
  },

  /* ---- 5 */
  'laboratorio-calidad-ml': {
    kind: 'academic',
    context: 'El laboratorio entrena un mismo modelo con datos degradados de formas controladas y compara sus métricas con una línea base. Esta ampliación explica el diseño, la regla de lectura de 2·EE, los resultados honestos de cada experimento (varios no muestran efecto) y por qué la accuracy puede esconder un daño real.',
    concepts: ['calidad-datos-ml', 'regresion-logistica', 'umbral-decision', 'f1-score', 'conjunto-prueba-referencia', 'matriz-confusion', 'accuracy-clasificacion', 'recall-clasificacion', 'precision-clasificacion', 'degradacion-entrenamiento', 'error-etiquetado'],
    guide: { section: '03. Calidad para Machine Learning' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Diseño del laboratorio' },
        { type: 'p', text: 'El laboratorio parte de 1000 clientes sintéticos del operador, divididos en 600 de entrenamiento y 400 de prueba, con una prevalencia de abandono de 31,8 % en entrenamiento. El modelo es una regresión logística con imputación por mediana y escalamiento, ajustados solo con el entrenamiento. En cada experimento se degrada el **entrenamiento** de una forma controlada y se evalúa siempre sobre las mismas 400 filas de prueba, que no se tocan. Cada experimento guarda las listas de filas modificadas para poder reproducirlo. Todo es **Elaboración didáctica**.' },
        { type: 'formula', expression: 'EE = √( p · (1 − p) / n )   y   |Δ accuracy| < 2·EE  ⇒  no se interpreta como efecto', explanation: 'Con n = 400 y accuracy cercana a 0,7, 2·EE ronda 0,045. Se añaden tres conteos apareados frente a la línea base: cuántas predicciones cambian, cuántas pasan de acierto a error (empeoran) y cuántas de error a acierto (mejoran).' },
        { type: 'table', caption: 'Experimentos de degradación del entrenamiento (prueba de 400 filas)', headers: ['Exp.', 'Qué se degrada', 'Accuracy', 'Recall', 'F1', 'AUC', 'Cambian (peor / mejor)'], rows: [
            ['E0', 'Nada: línea base', '0,715', '0,328', '0,424', '0,753', '—'],
            ['E1', 'Faltantes no aleatorios en tickets', '0,718', '0,320', '0,421', '0,747', '5 (2 / 3)'],
            ['E1r', 'E1 remediado con imputación e indicador', '0,723', '0,250', '0,366', '0,746', '23 (10 / 13)'],
            ['E2', 'Ruido en pagos tardíos', '0,715', '0,305', '0,406', '0,730', '28 (14 / 14)'],
            ['E3', 'Etiquetas de abandono alteradas', '0,700', '0,141', '0,231', '0,745', '42 (24 / 18)'],
            ['E3r', 'E3 con una muestra de etiquetas revisada', '0,723', '0,258', '0,373', '0,752', '21 (9 / 12)'],
            ['E4', 'Duplicados de clientes antiguos', '0,718', '0,297', '0,402', '0,727', '11 (5 / 6)'],
            ['E5', 'Solo clientes sin pagos tardíos', '0,708', '0,203', '0,308', '0,688', '43 (23 / 20)'],
            ['E6', 'Antigüedad en días en crm_b', '0,710', '0,281', '0,383', '0,722', '64 (33 / 31)']
          ] },
        { type: 'h', text: 'Qué se puede y qué no se puede afirmar' },
        { type: 'list', items: [
            '**E1 no tiene efecto observable:** la accuracy cambia +0,0025, muy por debajo de 2·EE, y solo 5 de 400 predicciones cambian. No se afirma que los faltantes dañen este modelo. Lo notable es E1r.',
            '**E1r no mejora:** la remediación con indicador de faltante deja la accuracy dentro del ruido y reduce el recall de 0,328 a 0,250 y el F1 de 0,424 a 0,366. Es consistente con que el indicador se convierta en un atajo, pero con una sola muestra no se demuestra el mecanismo.',
            '**E2 y E4 no se distinguen del ruido:** los cambios están equilibrados (14 contra 14 en E2; 5 contra 6 en E4) y la accuracy no se mueve. No se afirma degradación sólida.',
            '**E3, el daño que la accuracy no revela:** la accuracy baja solo 0,015 (dentro de 2·EE), pero el recall cae de 0,328 a 0,141 y el F1 de 0,424 a 0,231. El modelo predice 28 abandonos en lugar de 70. El AUC casi no cambia: se conserva el orden de riesgo, pero con el umbral 0,5 se pierde la detección.',
            '**E3r recupera parte:** restaurar la muestra revisada sube el recall a 0,258 y el F1 a 0,373, sin llegar a la línea base.',
            '**E5 se ve en F1 y AUC, no en accuracy:** el recall baja a 0,203 y el AUC a 0,688, con 23 predicciones que empeoran y 20 que mejoran. Además E5 excluye 413 filas de las 600 de entrenamiento, así que mezcla sesgo de selección con menos datos.',
            '**E6 reordena decisiones sin cambio neto de accuracy:** 64 de 400 predicciones cambian, casi simétricas. Se afirma que la unidad errónea altera decisiones; no que empeore la accuracy en esta muestra.'
          ] }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import json

datos = json.load(open("dataset.json", encoding="utf-8"))
xp = json.load(open("experimentos.json", encoding="utf-8"))["ml"]["experimentos"]

# Conjunto de prueba: 400 clientes, en el mismo orden que las predicciones guardadas
y = [r[6] for r in datos["ml"]["clientes"] if r[7] == "prueba"]
base = [int(v) for v in xp["E0"]["predicciones"]]

def div(a, b):
    return None if b == 0 else a / b            # «no definida» cuando el denominador es 0

def fila(pred):
    vp = sum(a == 1 and b == 1 for a, b in zip(y, pred)); fp = sum(a == 0 and b == 1 for a, b in zip(y, pred))
    fn = sum(a == 1 and b == 0 for a, b in zip(y, pred)); vn = len(y) - vp - fp - fn
    acc, pre, rec = (vp + vn) / len(y), div(vp, vp + fp), div(vp, vp + fn)
    f1 = None if pre is None or rec is None else (0 if pre + rec == 0 else 2 * pre * rec / (pre + rec))
    ee = (acc * (1 - acc) / len(y)) ** 0.5
    peor = sum(a == b0 and a != b for a, b0, b in zip(y, base, pred))     # acertaba con E0 y ahora falla
    mejor = sum(a != b0 and a == b for a, b0, b in zip(y, base, pred))    # fallaba con E0 y ahora acierta
    return acc, pre, rec, f1, sum(pred), ee, peor, mejor

print(f"{'exp':<4} {'acc':>6} {'prec':>6} {'recall':>6} {'F1':>6} {'pos':>4} {'2·EE':>6} {'peor':>5} {'mejor':>5}")
for e in ["E0", "E1", "E1r", "E2", "E3", "E3r", "E4", "E5", "E6", "E7", "I1", "I2", "I3"]:
    acc, pre, rec, f1, pos, ee, peor, mejor = fila([int(v) for v in xp[e]["predicciones"]])
    print(f"{e:<4} {acc:6.4f} {pre:6.4f} {rec:6.4f} {f1:6.4f} {pos:4d} {2 * ee:6.4f} {peor:5d} {mejor:5d}")`, explanation: 'Recalcula las métricas de los trece experimentos y escenarios a partir de las predicciones guardadas y las etiquetas reales de prueba. La columna 2·EE aplica la regla de lectura, y «peor» y «mejor» cuentan las predicciones que cambian de acierto a error o al revés frente a E0. Los valores coinciden con la referencia independiente.', output: `exp     acc   prec recall     F1  pos   2·EE  peor mejor
E0   0.7150 0.6000 0.3281 0.4242   70 0.0451     0     0
E1   0.7175 0.6119 0.3203 0.4205   67 0.0450     2     3
E1r  0.7225 0.6809 0.2500 0.3657   47 0.0448    10    13
E2   0.7150 0.6094 0.3047 0.4062   64 0.0451    14    14
E3   0.7000 0.6429 0.1406 0.2308   28 0.0458    24    18
E3r  0.7225 0.6735 0.2578 0.3729   49 0.0448     9    12
E4   0.7175 0.6230 0.2969 0.4021   61 0.0450     5     6
E5   0.7075 0.6341 0.2031 0.3077   41 0.0455    23    20
E6   0.7100 0.6000 0.2812 0.3830   60 0.0454    33    31
E7   0.8925 0.9381 0.7109 0.8089   97 0.0310    15    86
I1   0.7075 0.5873 0.2891 0.3874   63 0.0455     5     2
I2   0.6975 0.5814 0.1953 0.2924   43 0.0459    17    10
I3   0.5175 0.3640 0.6797 0.4741  239 0.0500   124    45` },
        { type: 'h', text: 'Cómo interpretar' },
        { type: 'list', items: [
            '**Lee varias métricas a la vez.** E3 muestra que una accuracy casi igual puede acompañar un recall que cae a menos de la mitad. Con una prevalencia cercana al 32 %, un modelo que predice pocos positivos conserva una accuracy aceptable.',
            '**El umbral es una decisión.** El modelo emite probabilidades y el umbral 0,5 es una convención. La simulación permite deslizarlo; cambiarlo mueve precision y recall en sentido opuesto.',
            '**Una sola muestra.** Cada experimento es un entrenamiento con una partición. Las diferencias de 1 o 2 EE no son concluyentes y la clase no repite semillas.'
          ] },
        { type: 'code', language: 'python', source: `import json

datos = json.load(open("dataset.json", encoding="utf-8"))
e0 = json.load(open("experimentos.json", encoding="utf-8"))["ml"]["experimentos"]["E0"]
y = [r[6] for r in datos["ml"]["clientes"] if r[7] == "prueba"]
prob = [round(p, 4) for p in e0["probabilidades"]]       # probabilidades de abandono del modelo base E0

print(f"prevalencia en prueba: {sum(y)}/{len(y)}")
print(f"{'umbral':>6} {'VP':>4} {'FP':>4} {'FN':>4} {'VN':>4} {'precision':>9} {'recall':>7} {'F1':>6}")
for t in [0.3, 0.4, 0.5, 0.6, 0.7]:
    pred = [1 if p >= t else 0 for p in prob]            # regla: probabilidad >= umbral => «abandona»
    vp = sum(a == 1 and b == 1 for a, b in zip(y, pred)); fp = sum(a == 0 and b == 1 for a, b in zip(y, pred))
    fn = sum(a == 1 and b == 0 for a, b in zip(y, pred)); vn = len(y) - vp - fp - fn
    pre, rec = vp / (vp + fp), vp / (vp + fn)
    print(f"{t:6.1f} {vp:4d} {fp:4d} {fn:4d} {vn:4d} {pre:9.4f} {rec:7.4f} {2 * pre * rec / (pre + rec):6.4f}")`, explanation: 'Para el modelo base E0 desliza el umbral de decisión de 0,3 a 0,7. A medida que el umbral sube, el modelo señala menos clientes: sube la precision y cae el recall. La fila 0,5 reproduce la matriz oficial de E0.', output: `prevalencia en prueba: 128/400
umbral   VP   FP   FN   VN precision  recall     F1
   0.3   93   98   35  174    0.4869  0.7266 0.5831
   0.4   71   57   57  215    0.5547  0.5547 0.5547
   0.5   42   28   86  244    0.6000  0.3281 0.4242
   0.6   27   15  101  257    0.6429  0.2109 0.3176
   0.7   15    3  113  269    0.8333  0.1172 0.2055` },
        { type: 'p', text: 'Con umbral 0,3 el recall de E0 sube a 0,727 con precision 0,487; con 0,7 la precision es 0,833 y el recall 0,117. Qué umbral conviene depende del costo relativo de un cliente que se pierde sin aviso y de una oferta de retención innecesaria; la clase no fija ese costo.' },
        { type: 'callout', tone: 'warning', title: 'Límites', text: 'Los resultados de scikit-learn mostrados en la simulación están **precalculados**: la página no entrena en vivo. Son datos sintéticos, un solo modelo lineal y 400 filas de prueba. Son una demostración de método, no una regla general de cuánto daña cada defecto.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Un experimento baja la accuracy en 0,015 pero el recall cae de 0,328 a 0,141. ¿Qué concluyes?', answer: 'Que la diferencia de accuracy está dentro de 2·EE y no es un efecto, pero el recall sí cambia de forma clara: el modelo detecta mucho menos abandonos. La accuracy esconde el daño porque los negativos dominan; hay que leer recall, F1 y las predicciones que cambian.' },
        { type: 'question', prompt: '¿Qué puedes afirmar de E1 y de E1r?', answer: 'E1 no muestra efecto observable (cambios mínimos y accuracy dentro del ruido), así que no se puede decir que los faltantes lo dañen. E1r, la remediación con indicador, no mejora: reduce recall y F1, lo que es consistente con que el indicador funcione como atajo, aunque una sola muestra no lo demuestra.' },
        { type: 'question', prompt: '¿Por qué el umbral 0,5 no es una propiedad del modelo?', answer: 'Porque el modelo produce probabilidades y el umbral es una decisión de uso. Al subirlo el modelo señala menos clientes (más precision, menos recall) y al bajarlo señala más. La elección depende de los costos de cada tipo de error.' },
        { type: 'references', items: [
            { label: 'Elaboración didáctica: experimentos E0 a E6r (tests/fixtures/c05/expected.json y experimentos.json)' },
            { label: 'Profundización: documentación de scikit-learn (regresión logística y métricas de clasificación)' },
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 55 y 57 (calidad deficiente y ruido en modelos)' }
          ] }
      ]
    }
  },

  /* ---- 6 */
  'problemas-calidad-ml': {
    kind: 'academic',
    context: 'Seis problemas de calidad aparecen en los experimentos: faltantes no aleatorios, ruido de medición, error de etiquetado, duplicados, sesgo de selección y un problema de integración. Esta ampliación define cada uno, los distingue (ruido frente a sesgo, error de medición frente a error de etiquetado) y explica qué evidencia permite detectarlos antes de entrenar.',
    concepts: ['ruido-datos', 'error-medicion', 'error-etiquetado', 'sesgo-seleccion', 'sesgo-representacion', 'valores-faltantes', 'duplicados', 'calidad-datos-ml', 'exactitud-datos', 'precision-medicion', 'integracion-datos'],
    guide: { section: '03. Calidad para Machine Learning' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Seis defectos y lo que cada uno daña' },
        { type: 'p', text: 'La calidad de los datos de entrenamiento condiciona lo que un modelo puede aprender. El libro lo anticipa al señalar que una mala calidad produce sesgos en los modelos de aprendizaje automático («Adquisición, gestión y gobernanza de datos», p. 55), que la incompletitud introduce ruido y errores en los modelos predictivos (p. 57) y que una mala agregación sesga las conclusiones (p. 65). La literatura externa profundiza dos de estos problemas, el aprendizaje con etiquetas ruidosas (Northcutt, Jiang y Chuang, 2021) y las «cascadas de datos» en sistemas de alto riesgo (Sambasivan et al., 2021): es **Profundización**.' },
        { type: 'table', caption: 'Cada problema, cómo se construyó en el laboratorio y qué se observó', headers: ['Problema', 'Qué es', 'Cómo se construyó', 'Qué se observó'], rows: [
            ['Faltantes no aleatorios (E1)', 'Los valores ausentes dependen de la respuesta, no del azar', '108 valores de tickets en nulo, más frecuentes entre quienes abandonan', 'Sin efecto observable (5 cambios de 400)'],
            ['Ruido de medición (E2)', 'Error aleatorio al medir una variable', 'Ruido en pagos tardíos de 339 filas (entrenamiento y prueba)', 'Cambios equilibrados (14 / 14); sin efecto neto en accuracy'],
            ['Error de etiquetado (E3)', 'La respuesta registrada no coincide con la real', '57 abandonos pasan a 0 (bajas registradas tarde)', 'Recall de 0,328 a 0,141'],
            ['Duplicados (E4)', 'El mismo cliente aparece varias veces', '120 clientes antiguos con 3 copias adicionales', 'No se distingue del ruido (11 cambios)'],
            ['Sesgo de selección (E5)', 'La muestra no representa a la población', 'Solo clientes sin pagos tardíos; 413 filas excluidas', 'Recall 0,203 y AUC 0,688'],
            ['Integración (E6)', 'Una fuente entrega una unidad distinta', 'Antigüedad en días en 246 filas de crm_b', '64 predicciones cambian; accuracy sin cambio neto']
          ] },
        { type: 'h', text: 'Distinciones que evitan confusiones' },
        { type: 'list', items: [
            '**Ruido frente a sesgo:** el ruido es una variación aleatoria que, en promedio, no desplaza el resultado; el sesgo lo desplaza de forma sistemática. Los faltantes de E1 y el cambio de unidad de E6 son sistemáticos; el ruido de E2 es aleatorio.',
            '**Error de medición frente a error de etiquetado:** el primero afecta a una variable explicativa; el segundo, a la variable que el modelo quiere predecir. El libro no los nombra así; son **Profundización**.',
            '**Sesgo de selección frente a sesgo de representación:** el primero ocurre al elegir qué observaciones entran; el segundo, cuando los grupos presentes no reflejan a la población que usará el modelo (Mehrabi et al., 2021, profundización). E5 muestra el primero; la representación de grupos pequeños se discute en la clase sin un experimento propio.'
          ] }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import json

datos = json.load(open("dataset.json", encoding="utf-8"))
xp = json.load(open("experimentos.json", encoding="utf-8"))["ml"]["experimentos"]
cols = datos["ml"]["columnas"]
clientes = {r[0]: dict(zip(cols, r)) for r in datos["ml"]["clientes"] if r[7] == "entrenamiento"}
cambios = {e: datos["ml"]["experimentos"][e]["cambios"] for e in ["E1", "E2", "E3", "E4", "E5", "E6"]}
pos = [i for i, c in clientes.items() if c["abandono"] == 1]
neg = [i for i, c in clientes.items() if c["abandono"] == 0]
print(f"entrenamiento: {len(clientes)} clientes, {len(pos)} abandonan ({len(pos) / len(clientes):.1%})")

nulos = cambios["E1"]["tickets_6m_a_nulo"]
print(f"E1 tickets nulos: {len(nulos)} | de los que abandonan: {sum(i in pos for i in nulos)}/{len(pos)} | de los que no: {sum(i in neg for i in nulos)}/{len(neg)}")
print(f"E2 pagos_tardios con ruido: {len(cambios['E2']['pagos_tardios'])} filas")
alteradas = cambios["E3"]["abandono_a_0"]
print(f"E3 etiquetas 1 -> 0: {len(alteradas)} de {len(pos)} positivos ({len(alteradas) / len(pos):.0%}); prevalencia {xp['E0']['prevalencia_entrenamiento']:.3f} -> {xp['E3']['prevalencia_entrenamiento']:.3f}")
copias = cambios["E4"]["copias_adicionales"]
print(f"E4 {len(copias)} clientes con {sum(copias.values()) // len(copias)} copias adicionales: {len(clientes)} -> {len(clientes) + sum(copias.values())} filas")
fuera = cambios["E5"]["excluir"]
print(f"E5 se excluyen {len(fuera)}: quedan {len(clientes) - len(fuera)} filas; prevalencia {xp['E5']['prevalencia_entrenamiento']:.3f}")
b = cambios["E6"]["meses_antiguedad"]
ej = next(iter(b))
print(f"E6 meses_antiguedad en días para {len(b)} filas de crm_b (ej. {ej}: {clientes[ej]['meses_antiguedad']} meses -> {b[ej]})")`, explanation: 'Lee las listas de cambios guardadas y cuenta qué se alteró en cada experimento: cuántos faltantes hay entre quienes abandonan y entre quienes no, qué parte de los positivos cambió de etiqueta, cuántas filas se añaden por duplicados y cuántas se excluyen por el sesgo de selección.', output: `entrenamiento: 600 clientes, 191 abandonan (31.8%)
E1 tickets nulos: 108 | de los que abandonan: 67/191 | de los que no: 41/409
E2 pagos_tardios con ruido: 339 filas
E3 etiquetas 1 -> 0: 57 de 191 positivos (30%); prevalencia 0.318 -> 0.223
E4 120 clientes con 3 copias adicionales: 600 -> 960 filas
E5 se excluyen 413: quedan 187 filas; prevalencia 0.235
E6 meses_antiguedad en días para 246 filas de crm_b (ej. M0005: 39 meses -> 1170)` },
        { type: 'h', text: 'Cómo se detectan antes de entrenar' },
        { type: 'table', caption: 'Evidencia que delata cada problema', headers: ['Problema', 'Prueba antes de entrenar', 'Quién interviene'], rows: [
            ['Faltantes no aleatorios', 'Comparar la tasa de nulos entre grupos de la respuesta (aquí 67 de 191 entre quienes abandonan frente a 41 de 409 entre quienes no)', 'Steward con perfilado'],
            ['Ruido de medición', 'Comparar con una segunda medición o con la fuente; revisar la dispersión', 'Custodian y Steward'],
            ['Error de etiquetado', 'Revisar una muestra de etiquetas contra la fuente; cambio brusco de prevalencia', 'Owner del dato y Steward'],
            ['Duplicados', 'Contar ids repetidos y filas casi iguales; reglas de unicidad', 'Steward'],
            ['Sesgo de selección', 'Comparar la composición de la muestra con la de la población', 'Owner y analista'],
            ['Integración', 'Comparar rangos y unidades por fuente', 'Custodian y Steward']
          ] },
        { type: 'p', text: 'La columna «Quién interviene» es **Elaboración didáctica** que reutiliza los roles de la Clase 02. Los recuentos de faltantes son los que imprime el fragmento de código para el conjunto de entrenamiento.' },
        { type: 'callout', tone: 'warning', title: 'Qué no se concluye', text: 'Que un defecto no tenga efecto en este modelo y esta muestra no significa que sea inocuo: significa que no hay evidencia de efecto aquí. Un modelo más flexible, otra muestra o otra métrica podrían mostrarlo. Tampoco se promete que corregir un defecto mejore el modelo: E1r y E3r muestran resultados distintos.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿Qué diferencia hay entre un error de medición y un error de etiquetado, y por qué importa?', answer: 'El error de medición afecta a una variable de entrada (por ejemplo, pagos tardíos con ruido); el de etiquetado afecta a la respuesta que el modelo aprende. Un error de etiquetado sistemático, como las bajas registradas tarde de E3, enseña al modelo a predecir menos abandonos, mientras que el ruido aleatorio en una variable suele atenuar su peso sin sesgar el resultado.' },
        { type: 'question', prompt: 'En E5 se entrena solo con clientes sin pagos tardíos. ¿Qué tipo de problema es y qué efecto se observó?', answer: 'Es un sesgo de selección: la muestra no representa a toda la población. La variable pagos tardíos queda constante y el modelo ya no puede usarla. La accuracy casi no cambia, pero el recall y el AUC bajan, con muchos cambios que se compensan; además hay menos filas, así que no se puede separar del todo el efecto del sesgo y el de tener menos datos.' },
        { type: 'question', prompt: 'E4 duplicó clientes y no mostró un efecto distinguible. ¿Significa que los duplicados son irrelevantes?', answer: 'No. Significa que, con este modelo y esta muestra, la diferencia no supera el ruido. Los duplicados siguen siendo un defecto de unicidad y pueden inflar métricas si caen en entrenamiento y prueba a la vez. La regla es no afirmar un efecto que los datos no muestran, y tampoco concluir que no existe.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 55, 57 y 65 (calidad, incompletitud y agregación en modelos)' },
            { label: 'Profundización: Northcutt, C., Jiang, L. y Chuang, I. (2021). Confident learning: Estimating uncertainty in dataset labels. Journal of Artificial Intelligence Research, 70, 1373–1411' },
            { label: 'Profundización: Sambasivan, N. et al. (2021). «Everyone wants to do the model work, not the data work»: Data cascades in high-stakes AI. CHI \'21' },
            { label: 'Profundización: Mehrabi, N. et al. (2021). A survey on bias and fairness in machine learning. ACM Computing Surveys, 54(6), 115' },
            { label: 'Elaboración didáctica: experimentos E1 a E6 (tests/fixtures/c05)' }
          ] }
      ]
    }
  },

  /* ---- 7 */
  'entrenamiento-inferencia': {
    kind: 'academic',
    context: 'Un defecto de datos puede dañar al modelo al entrenarlo o al usarlo. En inferencia el modelo ya está fijo y lo que cambia son los datos que recibe. Esta ampliación compara los tres escenarios del laboratorio (faltantes, cambio de unidad en una fuente y cambio de escala del consumo) y muestra un caso en el que el F1 sube aunque el modelo empeora.',
    concepts: ['degradacion-entrenamiento', 'degradacion-inferencia', 'f1-score', 'accuracy-clasificacion', 'recall-clasificacion', 'conjunto-prueba-referencia', 'regresion-logistica', 'escalamiento-variables', 'imputacion', 'validez-datos', 'quality-gate'],
    guide: { section: '03. Calidad para Machine Learning' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Dos momentos, dos defectos distintos' },
        { type: 'p', text: 'En la degradación del **entrenamiento** el modelo aprende de datos defectuosos y queda sesgado desde el principio. En la degradación de la **inferencia** el modelo está bien entrenado, pero en producción recibe datos que ya no se parecen a los de entrenamiento: una variable llega con otra unidad, con faltantes o con otra escala. Tratar ambos casos con el mismo remedio es un error: el primero se corrige reentrenando con datos corregidos; el segundo, validando y corrigiendo la entrada antes de que llegue al modelo. La distinción es **Elaboración didáctica**.' },
        { type: 'table', caption: 'Tres escenarios de inferencia sobre el modelo base E0, que no se reentrena', headers: ['Escenario', 'Qué cambia en los datos de prueba', 'Accuracy', 'Recall', 'F1', 'AUC', 'Positivos predichos'], rows: [
            ['E0 (referencia)', 'Nada', '0,715', '0,328', '0,424', '0,753', '70'],
            ['I1', '30 % de tickets en nulo; imputación con la mediana aprendida', '0,708', '0,289', '0,387', '0,723', '63'],
            ['I2', 'Antigüedad en días para crm_b', '0,698', '0,195', '0,292', '0,573', '43'],
            ['I3', 'Consumo multiplicado por 1000 en el 50 % de las filas', '0,517', '0,680', '0,474', '0,557', '239']
          ] },
        { type: 'h', text: 'Lecturas honestas de cada escenario' },
        { type: 'list', items: [
            '**I1, efecto casi nulo:** solo 7 de 400 predicciones cambian. La imputación con la mediana aprendida en entrenamiento enmascara los faltantes. «No pasa nada visible» no equivale a «no importa»: el modelo ya no usa la información de esos valores.',
            '**I2, el daño que la accuracy no revela:** la accuracy baja 0,017, dentro de 2·EE, pero el AUC cae de 0,753 a 0,573 y el recall de 0,328 a 0,195. Con la antigüedad en días, el modelo pierde el orden de riesgo de los clientes de crm_b. El AUC se calcula sobre las probabilidades publicadas con 4 decimales, con rangos medios para los empates; en I2 muchas probabilidades quedan saturadas cerca de 0 o 1 y empatan al redondear, por lo que con precisión completa el valor es algo mayor (en torno a 0,59). La conclusión no cambia: el orden de riesgo se acerca al azar.',
            '**I3, efecto fuerte:** la accuracy baja 0,198 (muy por encima de 2·EE) y el modelo señala 239 clientes en lugar de 70. Pero el **F1 sube** de 0,424 a 0,474, porque el recall sube artificialmente al marcar a casi todos como abandono.'
          ] },
        { type: 'callout', tone: 'error', title: 'F1 solo no basta', text: 'En I3 el F1 mejora aunque el modelo empeora: el recall sube porque el modelo señala a muchos más clientes, y el F1 no penaliza lo suficiente la caída de precision. Un monitoreo basado únicamente en F1 declararía «sin degradación». Hay que mirar accuracy, AUC y el número de positivos predichos junto con el F1.' }
      ],
      aplicacion: [
        { type: 'p', text: 'Los tres escenarios son errores de calidad que un control de entrada habría atrapado. El cambio de unidad de I2 incumple una regla de validez: la antigüedad de un cliente llega, por ejemplo, como 1260 meses cuando en una cartera de pocos años no puede pasar de 72. El factor 1000 de I3 incumple un rango de consumo. Son los controles de la Clase 03 aplicados antes de la inferencia: un **quality gate** sobre la entrada que pone en cuarentena lo que viola el rango o la unidad antes de llegar al modelo.' },
        { type: 'list', items: [
            '**I1 se controla con un umbral de nulos** por variable (por ejemplo, alertar si supera el 5 %): el modelo no avisa por sí solo que está imputando mucho.',
            '**I2 se controla con una regla por fuente** que compare rangos y unidades de crm_a y crm_b; el síntoma es un cambio abrupto de la distribución de una sola fuente.',
            '**I3 se controla con un rango válido** del consumo y con un indicador de distribución (en la sección de monitoreo, el PSI lo detectaría de inmediato).',
            '**En los tres casos,** la acción es corregir o poner en cuarentena la entrada y registrar el incidente; no reentrenar el modelo, que estaba bien entrenado.'
          ] },
        { type: 'formula', expression: 'variación de positivos predichos = positivos(I) − positivos(E0)', explanation: 'En I3 son 239 − 70, es decir 239 frente a 70 clientes señalados. Un cambio abrupto en la tasa de positivos predichos es una señal de monitoreo que no necesita etiquetas.' },
        { type: 'callout', tone: 'info', title: 'Relación con el monitoreo', text: 'Los indicadores de entrada (PSI, KS, nulos) detectan cambios de distribución como el de I3 sin etiquetas. Las métricas de rendimiento solo se calculan cuando las etiquetas llegan, que en un abandono puede tardar meses. Esa brecha es el motivo de las dos familias de indicadores de la sección de monitoreo.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿Por qué reentrenar no es la respuesta a I2?', answer: 'Porque el modelo estaba bien entrenado; lo que falló fue la entrada: la antigüedad llegó en días para una fuente. Reentrenar con esa entrada defectuosa incorporaría el error al modelo. La respuesta correcta es corregir o poner en cuarentena la entrada, registrar el incidente y revalidar.' },
        { type: 'question', prompt: 'En I3 el F1 sube de 0,424 a 0,474. ¿Se puede concluir que el modelo mejoró?', answer: 'No. El modelo pasó de 70 a 239 positivos predichos: el recall sube porque marca a casi todos, mientras la accuracy cae a 0,517 y el AUC a 0,557. El F1 por sí solo oculta la degradación; se leen varias métricas y la tasa de predicciones positivas.' },
        { type: 'question', prompt: '¿Qué significa que I1 tenga un efecto casi nulo? ¿Es motivo para no controlar los faltantes?', answer: 'Que la imputación por la mediana aprendida compensa el faltante en esta muestra: pocas predicciones cambian. No es motivo para dejar de controlar: el modelo trata esos valores como si fueran típicos y pierde información, y con tasas de nulos mayores el efecto podría aparecer.' },
        { type: 'references', items: [
            { label: 'Elaboración didáctica: escenarios de inferencia I1 a I3 (tests/fixtures/c05/expected.json)' },
            { label: 'Clase 03 del curso: reglas de calidad, umbrales y quality gates' },
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 55 y 57 (efecto de la calidad en modelos)' }
          ] }
      ]
    }
  },

  /* ---- 8 */
  'detector-anomalias': {
    kind: 'academic',
    context: 'El detector compara cuatro familias de métodos sobre 260 eventos de facturación con errores confirmados y anomalías legítimas conocidas: reglas deterministas, z-score, rango intercuartílico (IQR) e Isolation Forest. Esta ampliación explica cada método, qué captura y qué se le escapa, y por qué la clase no concluye cuál es mejor.',
    concepts: ['deteccion-anomalias', 'anomalia', 'error-confirmado', 'regla-determinista', 'z-score', 'rango-intercuartilico', 'isolation-forest', 'falso-positivo', 'falso-negativo', 'automatizacion-determinista', 'estadistica-descriptiva'],
    guide: { section: '04. IA aplicada a calidad y gobernanza' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'El lote de eventos y lo que se conoce de él' },
        { type: 'p', text: 'La detección de anomalías es una técnica de minería de datos («Adquisición, gestión y gobernanza de datos», pp. 34–35) que el libro asocia con la IA para identificar errores y patrones inusuales a medida que surgen (p. 83). La clase la estudia con un lote sintético de 260 eventos de facturación (valor en miles de COP y consumo en GB). El lote tiene tres grupos con referencia conocida: 240 eventos normales, 10 **errores confirmados** (valor negativo, valor ×1000, consumo imposible y cobro sin consumo) y 10 **anomalías legítimas** (clientes empresariales grandes y picos de una promoción documentada). La referencia conocida es **Elaboración didáctica**; en una organización real, saber cuáles son errores es justamente lo que falta.' },
        { type: 'table', caption: 'Los cuatro métodos y su idea', headers: ['Método', 'Idea', 'Supuesto o parámetro', 'Qué se le escapa'], rows: [
            ['Reglas deterministas', 'Reglas de dominio fijas: valor menor que 0, consumo mayor que 1000 GB, cobro alto con consumo 0', 'Se conocen de antemano los defectos', 'Todo defecto sin regla: los eventos con valor ×1000 no tienen regla'],
            ['z-score', 'Alerta si un valor se aleja más de k desviaciones de la media del lote', 'Distribución aproximadamente simétrica; k = 2, 2,5 o 3', 'Con un lote contaminado la media y la desviación se desplazan y los extremos se enmascaran'],
            ['IQR', 'Alerta fuera de [Q1 − k·IQR, Q3 + k·IQR]', 'Cuartiles robustos; k = 1,5 o 3', 'Con datos asimétricos señala valores normales de la cola larga'],
            ['Isolation Forest', 'Aísla con cortes aleatorios; lo que se aísla con pocos cortes es sospechoso (Liu, Ting y Zhou, 2008)', 'contamination fija cuántos eventos se señalan', 'No explica por qué señala; los límites del borde dependen de la semilla']
          ] },
        { type: 'p', text: 'Los cuatro métodos son **Profundización** (Chandola, Banerjee y Kumar, 2009; Liu et al., 2008), salvo las reglas, que son controles de dominio como los de la Clase 03. Las reglas y los métodos estadísticos se recalculan en la página en vivo; Isolation Forest es un resultado **precalculado** con scikit-learn y la interfaz lo declara.' },
        { type: 'table', caption: 'Resultado de cada método sobre el lote de 260 eventos', headers: ['Método', 'Alertas', 'Errores capturados', 'Legítimas señaladas', 'Normales señalados'], rows: [
            ['Reglas deterministas', '7', '7 de 10', '0', '0'],
            ['z-score, k = 3', '5', '5 de 10', '0', '0'],
            ['z-score, k = 2,5', '7', '5 de 10', '2', '0'],
            ['z-score, k = 2', '11', '5 de 10', '6', '0'],
            ['IQR, k = 3', '15', '5 de 10', '10', '0'],
            ['IQR, k = 1,5', '21', '8 de 10', '10', '3'],
            ['Isolation Forest, c = 0,02', '6', '5 de 10', '1', '0'],
            ['Isolation Forest, c = 0,05', '13', '6 de 10', '7', '0'],
            ['Isolation Forest, c = 0,08', '21', '8 de 10', '10', '3']
          ] },
        { type: 'callout', tone: 'warning', title: 'No hay un método «mejor»', text: 'Cada método tiene su nicho, y esto es un **diseño didáctico**: el lote está construido para que cada uno capture algo distinto y falle en otra cosa. Las reglas capturan 7 de 10 errores sin señalar ninguna legítima, pero ignoran los de valor ×1000. IQR con k = 3 señala las 10 legítimas con 0 normales; con k = 1,5 señala 3 normales. z con k = 3 es muy conservador pero deja pasar la mitad de los errores. Con otros datos el orden cambiaría. La clase no concluye qué método es mejor.' }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))["anomalias"]
ev = pd.DataFrame(datos["eventos"], columns=datos["columnas"])      # 260 eventos con la referencia conocida
limpio = pd.DataFrame(datos["limpio"], columns=datos["columnas"])   # los 240 eventos normales

def z(df, k):                          # (x - media)^2 > k^2 * varianza de la población, en alguna variable
    m, v = df[["valor", "consumo_gb"]].mean(), df[["valor", "consumo_gb"]].var(ddof=0)
    return ((df[["valor", "consumo_gb"]] - m) ** 2 > k ** 2 * v).any(axis=1)

def iqr(df, k):                        # fuera de [Q1 - k*IQR, Q3 + k*IQR] en alguna variable
    x = df[["valor", "consumo_gb"]]
    q1, q3 = x.quantile(0.25), x.quantile(0.75)
    return ((x < q1 - k * (q3 - q1)) | (x > q3 + k * (q3 - q1))).any(axis=1)

reglas = (ev["valor"] < 0) | (ev["consumo_gb"] > 1000) | ((ev["consumo_gb"] == 0) & (ev["valor"] > 100))
print(f"{'método':<11} {'alertas':>7} {'errores/10':>10} {'legítimas/10':>12} {'normales':>8}")
for nombre, marca in [("reglas", reglas), ("z k=3", z(ev, 3)), ("z k=2", z(ev, 2)), ("IQR k=3", iqr(ev, 3)), ("IQR k=1.5", iqr(ev, 1.5))]:
    por = ev[marca]["referencia"].value_counts()
    print(f"{nombre:<11} {int(marca.sum()):7d} {por.get('error', 0):10d} {por.get('anomalia_legitima', 0):12d} {por.get('normal', 0):8d}")

print("\\nEnmascaramiento: el lote contaminado desplaza media y desviación de \`valor\`")
print(f"lote limpio:      media={limpio['valor'].mean():9.2f}  desviación={limpio['valor'].std(ddof=0):9.2f}")
print(f"lote contaminado: media={ev['valor'].mean():9.2f}  desviación={ev['valor'].std(ddof=0):9.2f}")`, explanation: 'Implementa las reglas, el z-score (compara (x − media)² con k²·varianza de la población) y el IQR sobre el lote de eventos y cuenta, por método, cuántos errores, anomalías legítimas y eventos normales señala. La última parte muestra el enmascaramiento: la media y la desviación de `valor` en el lote contaminado frente al lote limpio.', output: `método      alertas errores/10 legítimas/10 normales
reglas            7          7            0        0
z k=3             5          5            0        0
z k=2            11          5            6        0
IQR k=3          15          5           10        0
IQR k=1.5        21          8           10        3

Enmascaramiento: el lote contaminado desplaza media y desviación de \`valor\`
lote limpio:      media=    94.21  desviación=    40.45
lote contaminado: media=  1289.36  desviación= 12309.24` },
        { type: 'p', text: 'Los conteos coinciden con la tabla de la simulación. Leer el enmascaramiento es clave: la media de `valor` pasa de 94,21 en el lote limpio a 1289,36 en el contaminado, porque tres eventos con valor ×1000 arrastran el promedio. Con esa media y esa desviación infladas, los propios errores quedan «dentro de lo normal» para el z-score.' },
        { type: 'code', language: 'python', source: `import json
import pandas as pd
from sklearn.ensemble import IsolationForest

datos = json.load(open("dataset.json", encoding="utf-8"))["anomalias"]
ev = pd.DataFrame(datos["eventos"], columns=datos["columnas"])
guardado = {(f["contaminacion"], f["random_state"]): f["ids_senalados"]
            for f in json.load(open("experimentos.json", encoding="utf-8"))["anomalias"]["isolation_forest"]}

print(f"{'c':>5} {'semilla':>7} {'señalados':>9} {'errores':>7} {'legítimas':>9} {'normales':>8}  coincide con el artefacto")
for c, rs in [(0.02, 0), (0.05, 0), (0.08, 0), (0.08, 1), (0.08, 2)]:
    modelo = IsolationForest(n_estimators=200, contamination=c, random_state=rs)
    marca = modelo.fit_predict(ev[["valor", "consumo_gb"]]) == -1           # -1 = señalado; variables sin escalar
    por = ev[marca]["referencia"].value_counts()
    ids = list(ev[marca]["id"])
    print(f"{c:5.2f} {rs:7d} {int(marca.sum()):9d} {por.get('error', 0):7d} {por.get('anomalia_legitima', 0):9d} {por.get('normal', 0):8d}  {ids == guardado[(c, rs)]}")`, explanation: 'Entrena Isolation Forest con 200 árboles sobre `valor` y `consumo_gb` sin escalar, con tres niveles de contaminación y con tres semillas para c = 0,08, y compara con los resultados guardados. Los resultados mostrados por la simulación son esos mismos, precalculados; la página no entrena en vivo.', output: `    c semilla señalados errores legítimas normales  coincide con el artefacto
 0.02       0         6       5         1        0  True
 0.05       0        13       6         7        0  True
 0.08       0        21       8        10        3  True
 0.08       1        21       8        10        3  True
 0.08       2        21       8        10        3  True` },
        { type: 'h', text: 'Cómo interpretar' },
        { type: 'list', items: [
            '**`contamination` es una decisión del operador, no un resultado:** fija el número de eventos señalados (6, 13 y 21 con c = 0,02, 0,05 y 0,08). Subir c captura más errores pero también señala más legítimas y normales.',
            '**Los bordes dependen de la semilla:** con c = 0,08 los ids que cambian entre semillas son A008 y A100. La clase no interpreta como hallazgo ningún id que cambie con la semilla.',
            '**Sin escalar a propósito:** Isolation Forest elige cortes uniformes entre el mínimo y el máximo de cada variable, por lo que no cambia si se reescala cada variable por separado (profundización).',
            '**Casos límite:** un lote vacío devuelve «LOTE_VACIO»; un lote de un elemento o de valores iguales, «SIN_VARIABILIDAD» (desviación 0); un parámetro k menor o igual que 0, «PARAMETRO_INVALIDO».'
          ] },
        { type: 'callout', tone: 'warning', title: 'Límites', text: 'Un lote sintético, dos variables, una referencia conocida y una sola partida de datos. Las cifras no se extrapolan a otros datos ni a otro operador. Una alerta no es un error confirmado: se estudia en la diapositiva siguiente.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Con z-score k = 3 se capturan 5 de 10 errores y ninguna anomalía legítima. ¿Por qué no se concluye que z es el método más preciso?', answer: 'Porque deja pasar la mitad de los errores: los eventos con valor ×1000 inflan la media y la desviación del lote y quedan enmascarados. Que no señale legítimas es una virtud en ese lote, no una propiedad general. Cada método tiene su nicho y la comparación depende del diseño del lote.' },
        { type: 'question', prompt: '¿Qué efecto tiene aumentar `contamination` en Isolation Forest?', answer: 'Aumenta el número de eventos señalados, porque c fija cuántas observaciones se declaran anómalas. Con c = 0,08 se señalan 21 eventos, entre ellos 10 legítimas y 3 normales. Es una decisión del operador según cuántas alertas puede revisar.' },
        { type: 'question', prompt: '¿Por qué las reglas deterministas no capturan los errores de unidad ×1000?', answer: 'Porque no existe una regla que los describa: el valor es alto pero no viola un rango declarado. Las reglas solo detectan lo que alguien previó. Un método estadístico o un modelo puede señalar lo imprevisto, a costa de más alertas por revisar.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 34–35 (detección de anomalías como técnica de minería de datos) y p. 83 (IA para detectar inconsistencias)' },
            { label: 'Profundización: Chandola, V., Banerjee, A. y Kumar, V. (2009). Anomaly detection: A survey. ACM Computing Surveys, 41(3), 15' },
            { label: 'Profundización: Liu, F. T., Ting, K. M. y Zhou, Z.-H. (2008). Isolation forest. Eighth IEEE International Conference on Data Mining, 413–422' },
            { label: 'Elaboración didáctica: lote de eventos y métricas de detección (tests/fixtures/c05/expected.json). Isolation Forest: resultados precalculados' }
          ] }
      ]
    }
  },

  /* ---- 9 */
  'anomalia-error': {
    kind: 'academic',
    context: 'Una anomalía es una observación inusual; un error confirmado exige verificación contra la fuente. Esta ampliación muestra por qué la distinción importa: si un método señala anomalías legítimas y se corrige automáticamente, se destruyen datos válidos. Define falsos positivos y falsos negativos en este contexto y propone un flujo de revisión con responsables.',
    concepts: ['anomalia', 'error-confirmado', 'falso-positivo', 'falso-negativo', 'deteccion-anomalias', 'supervision-humana', 'incidencia-calidad', 'remediacion-datos', 'cuarentena-datos', 'registro-excepciones', 'data-steward'],
    guide: { section: '04. IA aplicada a calidad y gobernanza' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Dos conceptos que no son sinónimos' },
        { type: 'p', text: 'Una **anomalía** es una observación que se aparta de lo esperado según algún criterio: una regla, una distribución o un modelo. Un **error confirmado** es una anomalía que, tras verificarla contra la fuente o con el responsable del dato, resulta ser un defecto: un valor mal registrado, una unidad equivocada, un dato imposible. La diferencia no está en el valor sino en la verificación. Esta distinción es **Elaboración didáctica**; el libro ubica la caracterización de anomalías entre las tareas de gobernanza («Adquisición, gestión y gobernanza de datos», p. 44) y la detección automática de errores entre las capacidades de la IA (p. 83).' },
        { type: 'table', caption: 'Tipos de evento del lote y qué acción es adecuada', headers: ['Tipo de evento', 'Ejemplo del lote', '¿Anomalía?', '¿Error?', 'Acción adecuada'], rows: [
            ['Normal', 'Valor y consumo proporcionales', 'No', 'No', 'Ninguna'],
            ['Error: valor negativo', 'Factura con valor menor que 0', 'Sí', 'Sí, tras verificar', 'Cuarentena, corregir en origen y registrar'],
            ['Error: unidad ×1000', 'Valor mil veces mayor que el de clientes con consumo similar', 'Sí', 'Sí, tras verificar', 'Cuarentena y conversión documentada'],
            ['Anomalía legítima: empresa grande', 'Cliente corporativo con consumo y valor altos y coherentes', 'Sí', 'No', 'Conservar; documentar como excepción'],
            ['Anomalía legítima: pico de promoción', 'Consumo alto durante una promoción registrada', 'Sí', 'No', 'Conservar; relacionar con la campaña']
          ] },
        { type: 'h', text: 'Lo que cuesta cada confusión' },
        { type: 'p', text: 'Si un método señala una legítima y alguien la «corrige», se destruye un dato válido y se sesga el análisis. Si un error pasa sin señalar, entra al modelo o al reporte. Los dos errores tienen costos distintos: un **falso positivo** (alerta sobre algo que no es un defecto) consume tiempo de revisión y, si se corrige solo, destruye datos; un **falso negativo** (defecto sin alerta) deja pasar un error. En este lote, Isolation Forest con c = 0,08 señala 10 legítimas, es decir, todas; IQR con k = 3 también señala 10; una corrección automática las habría destruido. Las reglas señalan 0.' },
        { type: 'callout', tone: 'error', title: 'Una alerta no se corrige sola', text: 'Una alerta abre una revisión; no es una orden de corrección. Corregir exige identificar la causa, verificar contra la fuente y registrar quién autorizó el cambio. Esa secuencia es el control que la clase llama supervisión humana: criterio didáctico, no cita del libro.' }
      ],
      aplicacion: [
        { type: 'flow', caption: 'Flujo de revisión de una alerta', steps: ['Alerta de una regla, de un método estadístico o de un modelo', 'Cuarentena reversible: el dato no se borra ni se corrige', 'Revisión por el Steward contra la fuente', 'Clasificación: error confirmado, anomalía legítima o indeterminada', 'Decisión autorizada por el Owner (corregir, conservar con excepción o investigar)', 'Registro de la decisión con responsable y evidencia'] },
        { type: 'p', text: 'Un ejemplo con el lote: los ids A008, A063, A100, A116, A132, A141 y A162 son los que señalan las reglas. 2 corresponden a valores negativos, 2 a consumo sobre el máximo del plan y 3 a cobro sin consumo. Aun así, el Steward verifica antes de corregir: una regla codifica un criterio de validez ya aceptado (como los de la Clase 03), pero el cambio de un dato sigue pasando por el flujo y quedando registrado.' },
        { type: 'list', items: [
            '**Al clasificar** conviene guardar el motivo: «empresa grande», «pico de promoción», «unidad ×1000». Ese motivo evita revisar de nuevo el mismo caso y alimenta las reglas del dominio (por ejemplo, una regla de unidad que antes no existía).',
            '**El lote limpio también produce alertas:** con z-score k = 3, el lote sin defectos señala 3 eventos normales. En cualquier distribución con colas hay observaciones extremas sin que haya error. Por eso se mide cuántas alertas se pueden revisar.',
            '**Las reglas no producen alertas sobre el lote limpio** (0), porque definen un defecto concreto. Cuanto más específico el criterio, menos alertas y menos cobertura.'
          ] },
        { type: 'callout', tone: 'tip', title: 'Medir la revisión', text: 'Para cada método interesa cuántas alertas por semana puede revisar el equipo, cuántas resultan errores y cuántas legítimas. Un método que genera más alertas de las que se pueden revisar es, en la práctica, un método que se ignora.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿Qué diferencia una anomalía de un error confirmado?', answer: 'Una anomalía es una observación inusual según un criterio; un error confirmado es una anomalía que se verificó contra la fuente y resultó ser un defecto. No toda anomalía es un error: los clientes empresariales grandes o los picos de promoción son inusuales y válidos.' },
        { type: 'question', prompt: '¿Por qué una alerta no debe corregirse automáticamente?', answer: 'Porque puede ser una anomalía legítima. Corregirla destruye un dato válido y sesga los análisis. La alerta abre una revisión con responsable; solo después de verificar se decide corregir, conservar con excepción o investigar, y la decisión se registra.' },
        { type: 'question', prompt: '¿Qué es un falso positivo y qué es un falso negativo en la detección de anomalías?', answer: 'Falso positivo: una alerta sobre un evento que no es un defecto (consume revisión y, si se corrige solo, destruye datos). Falso negativo: un defecto que no genera alerta y pasa a los análisis. En este contexto, señalar una anomalía legítima también obliga a distinguirla de un error en la revisión.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 44 (caracterización de anomalías y auditoría de datos) y p. 83 (detección de errores con IA)' },
            { label: 'Elaboración didáctica: distinción entre anomalía y error confirmado; flujo de revisión y supervisión humana' },
            { label: 'Clase 03 del curso: cuarentena, remediación e incidencias de calidad' }
          ] }
      ]
    }
  },

  /* ---- 10 */
  'automatizacion-supervisada': {
    kind: 'academic',
    context: 'Automatizar un control no es lo mismo que usar inteligencia artificial, y ninguna de las dos elimina la responsabilidad humana. Esta ampliación distingue automatización determinista e IA, propone niveles de automatización con sus controles, asigna responsables según los roles de la Clase 02 y recuerda la política de uso transparente de la IA.',
    concepts: ['automatizacion-determinista', 'ia-gobernanza', 'clasificacion-incidencias', 'supervision-humana', 'uso-transparente-ia', 'regla-determinista', 'data-owner', 'data-steward', 'data-custodian', 'matriz-raci', 'quality-gate'],
    guide: { section: '04. IA aplicada a calidad y gobernanza' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Reglas que ejecutan y modelos que aprenden' },
        { type: 'p', text: 'La **automatización determinista** ejecuta reglas escritas por personas: una consulta que valida un rango, un quality gate que rechaza un lote, una conversión de unidades. Para la misma entrada produce siempre la misma salida y se puede auditar leyendo la regla. La **inteligencia artificial** que se estudia aquí, en cambio, usa modelos que aprenden de datos (por ejemplo, Isolation Forest o un clasificador de incidencias): su salida depende de los datos de entrenamiento y puede cambiar si cambian. El libro presenta la IA como una tendencia que automatiza la validación, la clasificación y la detección de inconsistencias («Adquisición, gestión y gobernanza de datos», p. 83; Tabla 9, p. 85) y, en el caso 3, como una pieza que automatiza la validación de la información (pp. 89–90). La separación entre ambas es **Elaboración didáctica**.' },
        { type: 'table', caption: 'Niveles de automatización y qué control exige cada uno', headers: ['Nivel', 'Qué hace', 'Quién decide', 'Control mínimo'], rows: [
            ['0 · Alerta informativa', 'Señala y notifica; no toca datos', 'Una persona revisa', 'Registro de alertas y de su resolución'],
            ['1 · Cuarentena reversible', 'Aparta el registro señalado, sin borrarlo', 'Una persona libera o confirma', 'Reversibilidad y registro de quién libera'],
            ['2 · Corrección determinista aprobada', 'Aplica una conversión o regla ya validada y documentada', 'Owner aprobó la regla antes', 'Versión de la regla, evidencia de prueba, registro de filas afectadas'],
            ['3 · Corrección por modelo', 'Un modelo propone o aplica una corrección', 'Humano aprueba cada propuesta o un muestreo la valida', 'Monitoreo del modelo, tasa de falsos positivos, uso transparente de IA']
          ] },
        { type: 'p', text: 'Los niveles son una **propuesta didáctica**, no una clasificación del libro. Lo importante es que a mayor autonomía crece la exigencia de supervisión, y que la corrección automática sobre alertas de un modelo sin revisión humana no es aceptable cuando, como en el lote de la clase, hay anomalías legítimas entre las alertas.' },
        { type: 'callout', tone: 'warning', title: 'Qué pide la política de uso transparente de IA', text: 'La Ruta de aprendizaje general (p. 11) establece que quien usa herramientas de IA en un trabajo debe indicar de forma transparente el grado de utilización y cuáles empleó, y que la IA debe complementar, no reemplazar, el análisis propio. Es una norma sobre tus entregas, no una descripción técnica de la IA.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Responsables y decisiones' },
        { type: 'table', caption: 'Quién hace qué cuando se automatiza un control (propuesta didáctica)', headers: ['Actividad', 'Owner', 'Steward', 'Custodian', 'Comité'], rows: [
            ['Definir qué se controla y el umbral de aceptación', 'Responsable', 'Consulta', 'Informado', 'Aprueba'],
            ['Implementar y operar la regla o el modelo', 'Informado', 'Consulta', 'Responsable', 'Informado'],
            ['Revisar alertas y clasificarlas', 'Informado', 'Responsable', 'Consulta', 'Informado'],
            ['Autorizar una corrección o un reentrenamiento', 'Responsable', 'Consulta', 'Consulta', 'Aprueba'],
            ['Revisar el desempeño del modelo', 'Informado', 'Responsable', 'Consulta', 'Informado']
          ] },
        { type: 'p', text: 'La tabla reutiliza los roles de la Clase 02. El libro nombra al Data Owner y al Data Steward («Adquisición, gestión y gobernanza de datos», pp. 41 y 44) y plantea políticas éticas de IA y auditoría continua (p. 43); el Data Custodian y la matriz RACI son **Profundización** de la clase. La matriz es una propuesta, no un esquema obligatorio.' },
        { type: 'h', text: 'Antes de adoptar un modelo en un control' },
        { type: 'list', items: [
            '**Línea base con reglas:** ¿qué captura ya el control determinista y cuánto cuesta mantenerlo? El modelo debe aportar algo que las reglas no dan.',
            '**Capacidad de revisión:** ¿cuántas alertas por semana puede revisar el equipo? Con Isolation Forest, `contamination` lo decide el operador.',
            '**Registro y trazabilidad:** ¿queda constancia de qué modelo y qué versión señaló cada alerta y de quién resolvió?',
            '**Monitoreo del propio modelo:** el modelo también se degrada (siguiente sección). Un control automático sin vigilancia es un riesgo.',
            '**Transparencia:** ¿se declara que el control usa IA y con qué límites?'
          ] },
        { type: 'p', text: 'Un ejemplo con el lote: un detector señala un evento de un cliente empresarial grande. El Steward lo revisa, lo clasifica como anomalía legítima y registra la decisión; no se modifica ningún dato. Si el detector se hubiera configurado para corregir automáticamente, el valor correcto habría sido sustituido. La clasificación de incidencias con modelos (agrupar alertas por causa probable) es útil como ayuda de priorización, también bajo supervisión.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿En qué se distinguen la automatización determinista y la IA?', answer: 'La determinista ejecuta reglas escritas por personas y siempre da la misma salida para la misma entrada; se audita leyendo la regla. La IA usa modelos que aprenden de datos, cuya salida depende del entrenamiento y puede cambiar. Ambas requieren responsables y supervisión.' },
        { type: 'question', prompt: '¿Por qué la supervisión humana es un criterio didáctico de la clase y no una cita del libro?', answer: 'Porque el libro dice que la IA automatiza la validación (p. 90), pero no establece la supervisión humana como requisito. La clase la propone como buena práctica a partir de los resultados: las alertas incluyen anomalías legítimas que una corrección automática destruiría.' },
        { type: 'question', prompt: '¿Qué debes declarar al usar una herramienta de IA en un trabajo del curso?', answer: 'Debes indicar de forma transparente el grado de utilización y cuáles herramientas usaste, y recordar que la IA debe complementar y no reemplazar tu análisis propio (Ruta de aprendizaje general, p. 11).' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 83, Tabla 9 (p. 85) y pp. 89–90 (IA para validación, clasificación y detección de inconsistencias)' },
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 41, 43 y 44 (Owner y Steward; políticas éticas de IA y auditoría continua)' },
            { label: 'Ruta de aprendizaje general, p. 11 (política de uso transparente de IA)' },
            { label: 'Elaboración didáctica: niveles de automatización y matriz de responsables. Profundización: Data Custodian y RACI' }
          ] }
      ]
    }
  },

  /* ---- 11 */
  'cadena-hashes': {
    kind: 'academic',
    context: 'Una cadena de hashes registra eventos de forma que cualquier alteración posterior se pueda detectar. La simulación muestra una cadena de 8 registros del caso, calcula SHA-256 en la propia página y recorre una escalera de ocho escenarios del atacante. Esta ampliación explica la función hash, el encadenamiento, el orden de la verificación y el papel del anclaje externo.',
    concepts: ['funcion-hash', 'sha-256', 'cadena-hashes', 'reencadenamiento', 'anclaje-externo', 'registro-auditoria', 'integridad-datos', 'inmutabilidad', 'trazabilidad', 'firma-digital'],
    guide: { section: '05. Hashes, cadenas y Blockchain' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Qué es una función hash' },
        { type: 'p', text: 'Una función hash transforma cualquier dato en una huella de longitud fija. SHA-256 (norma FIPS 180-4, **Profundización**) produce 256 bits, que se escriben como 64 caracteres hexadecimales. Tiene tres propiedades útiles: es **determinista** (el mismo dato da siempre la misma huella), cambia por completo con una alteración mínima (**efecto avalancha**) y es impracticable invertirla o fabricar dos datos con la misma huella. Por eso sirve para verificar que un dato no cambió respecto de un valor previo. El libro describe el principio de bloques encadenados y protegidos criptográficamente («Adquisición, gestión y gobernanza de datos», pp. 83–84).' },
        { type: 'h', text: 'Cómo se encadenan los registros' },
        { type: 'flow', caption: 'Estructura de cada registro de la cadena', steps: ['hash_contenido = SHA-256(canon(evento))', 'hash_bloque = SHA-256(canon({actor, fecha, hash_anterior, hash_contenido, indice}))', 'hash_anterior del registro siguiente = hash_bloque de este', 'El primer registro usa 64 ceros como hash_anterior'] },
        { type: 'p', text: 'La función `canon` produce una serialización única: claves ordenadas, sin espacios y con texto UTF-8 normalizado, de modo que el mismo evento siempre genere los mismos bytes. La cadena del caso tiene 8 registros (incidente de calidad, decisiones, remediaciones y aprobaciones) y su diseño es **Elaboración didáctica**.' },
        { type: 'h', text: 'Verificar y anclar' },
        { type: 'p', text: 'La verificación recorre los registros en orden y, para cada uno, aplica tres comprobaciones: **contenido alterado** (el hash del evento recalculado no coincide), **bloque alterado** (el hash del bloque recalculado no coincide) y **enlace roto** (el hash anterior no coincide con el hash del bloque previo). El primer registro inválido hace que los siguientes dejen de ser confiables. Aparte, un **anclaje externo** guarda el par (índice, hash) de un registro en un lugar que el atacante no controla; la verificación contra el anclaje es válida si ese registro existe y su hash coincide.' },
        { type: 'table', caption: 'Escalera del atacante: qué detecta cada comprobación', headers: ['Escenario', 'Primer registro inválido', 'Motivo', 'Válida internamente', 'Anclaje coincide'], rows: [
            ['Cadena original', 'ninguno', 'ninguno', 'sí', 'sí'],
            ['A modifica el evento del registro 4', '4', 'contenido_alterado', 'no', 'sí'],
            ['B recalcula además el hash de contenido del 4', '4', 'bloque_alterado', 'no', 'sí'],
            ['C recalcula además el hash del bloque 4', '5', 'enlace_roto', 'no', 'sí'],
            ['D reencadena todos los registros desde el 4', 'ninguno', 'ninguno', 'sí', 'no'],
            ['Se cambia el actor del registro 4 sin tocar hashes', '4', 'bloque_alterado', 'no', 'sí'],
            ['Se elimina el registro 3', '4', 'enlace_roto', 'no', 'sí'],
            ['Se truncan los registros 7 y 8', 'ninguno', 'ninguno', 'sí', 'no']
          ] },
        { type: 'callout', tone: 'info', title: 'Las dos comprobaciones se complementan', text: 'Los escenarios A, B, C, el cambio de actor y la eliminación se detectan con la verificación interna, aunque el anclaje (que guarda el hash del registro 8) siga coincidiendo. En cambio D (reencadenamiento) y el truncamiento pasan la verificación interna y solo se descubren frente al anclaje. Quien controla todo el registro puede reescribirlo de forma coherente; por eso el valor de referencia debe estar fuera de su control.' }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import copy, hashlib, json

def canon(obj):                        # serialización canónica: claves ordenadas, sin espacios, UTF-8 sin escapar
    return json.dumps(obj, sort_keys=True, separators=(",", ":"), ensure_ascii=False)

def sha(texto):
    return hashlib.sha256(texto.encode("utf-8")).hexdigest()

print("abc                 ->", sha("abc")[:16], "...")
print("abd (cambia 1 letra) ->", sha("abd")[:16], "...")

datos = json.load(open("dataset.json", encoding="utf-8"))["cadena"]
ancla = datos["anclaje"]                # (índice, hash) guardado FUERA de la cadena

def verificar(registros):
    previo = "0" * 64                   # el primer registro encadena con 64 ceros
    for r in registros:
        if sha(canon(r["evento"])) != r["hash_contenido"]: return r["indice"], "contenido_alterado"
        cuerpo = {k: r[k] for k in ("actor", "fecha", "hash_anterior", "hash_contenido", "indice")}
        if sha(canon(cuerpo)) != r["hash_bloque"]: return r["indice"], "bloque_alterado"
        if r["hash_anterior"] != previo: return r["indice"], "enlace_roto"
        previo = r["hash_bloque"]
    return None, "válida internamente"

def anclaje_ok(registros):
    return any(r["indice"] == ancla["indice"] and r["hash_bloque"] == ancla["hash_bloque"] for r in registros)

def sellar(r, previo):                  # recalcula los hashes de un registro
    r["hash_anterior"] = previo
    r["hash_contenido"] = sha(canon(r["evento"]))
    r["hash_bloque"] = sha(canon({k: r[k] for k in ("actor", "fecha", "hash_anterior", "hash_contenido", "indice")}))
    return r["hash_bloque"]

cadena = datos["registros"]
print("\\noriginal                       ->", verificar(cadena), "| anclaje coincide:", anclaje_ok(cadena))

a = copy.deepcopy(cadena); a[3]["evento"]["aprobado"] = True               # A cambia el evento del registro 4
print("A modifica el evento           ->", verificar(a), "| anclaje coincide:", anclaje_ok(a))

d = copy.deepcopy(a)                    # D rehace TODOS los hashes desde el registro 4 hasta el final
previo = d[2]["hash_bloque"]
for r in d[3:]: previo = sellar(r, previo)
print("D reencadena todo desde el 4   ->", verificar(d), "| anclaje coincide:", anclaje_ok(d))

t = cadena[:6]                          # se truncan los registros 7 y 8
print("se truncan los registros 7 y 8 ->", verificar(t), "| anclaje coincide:", anclaje_ok(t))`, explanation: 'Calcula SHA-256 con la biblioteca estándar, verifica la cadena del caso y reproduce cuatro escenarios: la cadena original, la modificación del evento 4, el reencadenamiento posterior (D) y el truncamiento. Después de cada escenario imprime también si el anclaje coincide.', output: `abc                 -> ba7816bf8f01cfea ...
abd (cambia 1 letra) -> a52d159f262b2c6d ...

original                       -> (None, 'válida internamente') | anclaje coincide: True
A modifica el evento           -> (4, 'contenido_alterado') | anclaje coincide: True
D reencadena todo desde el 4   -> (None, 'válida internamente') | anclaje coincide: False
se truncan los registros 7 y 8 -> (None, 'válida internamente') | anclaje coincide: False` },
        { type: 'h', text: 'Cómo interpretar' },
        { type: 'list', items: [
            '**El efecto avalancha se ve en las dos primeras líneas:** «abc» y «abd» solo difieren en una letra y sus huellas no se parecen.',
            '**La modificación del evento 4 se detecta en el 4:** el hash del evento recalculado ya no coincide con el guardado. Los registros 5 a 8 quedan «no confiables a partir de 4».',
            '**El reencadenamiento (D) deja una cadena internamente válida,** porque el atacante rehizo todos los hashes. Solo el anclaje, que guarda el hash del registro 8 original, delata que algo cambió.',
            '**El truncamiento también pasa la verificación interna:** una cadena más corta sigue siendo coherente. El anclaje apunta al registro 8, que ya no existe. Es el caso que más se olvida.'
          ] },
        { type: 'callout', tone: 'warning', title: 'Qué no es esta simulación', text: 'Es una cadena **local**: no hay red, consenso ni firma digital. No es una blockchain distribuida. Demuestra el mecanismo de detección de alteraciones frente a un valor previo, nada más. La diapositiva siguiente precisa qué añade una blockchain y qué no resuelve.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿Qué ocurre con la cadena si se modifica el evento del registro 4 sin recalcular nada?', answer: 'El hash del evento recalculado ya no coincide con el guardado y la verificación marca «contenido alterado» en el registro 4. Los registros siguientes quedan como no confiables a partir de ese punto. La detección es interna: no necesita ningún anclaje.' },
        { type: 'question', prompt: '¿Por qué el reencadenamiento y el truncamiento no se detectan con la verificación interna?', answer: 'Porque en ambos la cadena resultante es coherente consigo misma: el atacante recalculó todos los hashes posteriores o simplemente cortó la cola. Solo se descubren comparando con un valor guardado fuera de la cadena, el anclaje, que apunta a un registro y a un hash que ya no coinciden o ya no existen.' },
        { type: 'question', prompt: '¿Por qué el anclaje es un par (índice, hash) y no solo «el último hash»?', answer: 'Porque si el ancla fuera solo el último hash, agregar un registro legítimo posterior rompería la verificación. Con el par, el anclaje sigue siendo válido mientras exista el registro de ese índice y su hash coincida; los registros posteriores no lo invalidan.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 83–84 (bloques encadenados y protegidos criptográficamente)' },
            { label: 'Profundización: National Institute of Standards and Technology (2015). Secure Hash Standard (SHS), FIPS PUB 180-4; Haber, S. y Stornetta, W. S. (1991). How to time-stamp a digital document. Journal of Cryptology, 3(2), 99–111' },
            { label: 'Elaboración didáctica: cadena de 8 registros del caso y escalera de escenarios (tests/fixtures/c05/expected.json)' }
          ] }
      ]
    }
  },

  /* ---- 12 */
  'alcance-blockchain': {
    kind: 'academic',
    context: 'El libro presenta Blockchain como un registro descentralizado, verificable y que no puede alterarse. Esta ampliación cita esa afirmación y la precisa: la inmutabilidad es práctica y depende de supuestos (red distribuida, consenso, mayoría honesta, anclajes, costo de reescritura). Distingue qué garantiza una blockchain, qué no garantiza y cuándo no hace falta.',
    concepts: ['blockchain', 'consenso-distribuido', 'inmutabilidad', 'firma-digital', 'anclaje-externo', 'cadena-hashes', 'funcion-hash', 'registro-auditoria', 'integridad-datos', 'trazabilidad'],
    guide: { section: '05. Hashes, cadenas y Blockchain' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Lo que dice el libro y lo que la clase precisa' },
        { type: 'p', text: 'El libro describe Blockchain como una forma descentralizada de gestión y registro de datos que nunca puede ser alterada, transparente y verificable, cuyos bloques encadenados y protegidos criptográficamente permiten rastrear cada transacción o modificación («Adquisición, gestión y gobernanza de datos», pp. 83–84). La Tabla 9 (p. 85) la presenta como una tendencia que asegura integridad e inmutabilidad, y el caso 3 (pp. 89–90) la usa para registrar cada actividad logística y asegurar transparencia. Son afirmaciones válidas como visión general de una tecnología. La clase añade una precisión que el libro no desarrolla: la inmutabilidad es **práctica**, no absoluta, y depende de supuestos.' },
        { type: 'table', caption: 'De qué depende la inmutabilidad (Profundización)', headers: ['Supuesto', 'Qué significa', 'Qué pasa si falla'], rows: [
            ['Red distribuida', 'Muchos participantes independientes guardan copias del registro', 'Con pocos nodos o un solo operador, quien los controla puede reescribir'],
            ['Consenso', 'Reglas para que la red acuerde qué bloque se acepta (Nakamoto, 2008)', 'Un atacante con la mayoría del poder de decisión puede imponer una versión'],
            ['Mayoría honesta', 'La mayoría de los participantes sigue las reglas', 'Se rompe la garantía de que lo ya aceptado no se reescribe'],
            ['Costo de reescritura', 'Rehacer bloques ya aceptados es muy costoso', 'Si el costo baja, la reescritura se vuelve factible'],
            ['Anclajes externos', 'Referencias publicadas fuera del sistema', 'Sin ellas, una cadena aislada puede reencadenarse']
          ] },
        { type: 'table', caption: 'Qué garantiza y qué no garantiza', headers: ['Garantiza (bajo sus supuestos)', 'No garantiza'], rows: [
            ['Que un registro pasado no se alteró sin que se note', 'Que el dato registrado sea verdadero: un hash prueba integridad frente a un valor previo, no veracidad'],
            ['Un orden de los eventos verificable por terceros', 'La calidad del dato en su origen (basura que entra, basura que queda registrada)'],
            ['Verificación independiente sin confiar en un único operador', 'Que se cumplan las políticas de privacidad: lo registrado puede ser difícil de suprimir'],
            ['Una huella de lo que existía en un momento dado', 'Que exista un responsable ni una decisión autorizada: la gobernanza sigue siendo humana']
          ] },
        { type: 'callout', tone: 'warning', title: 'Una cadena local no es una blockchain distribuida', text: 'La cadena de hashes de la diapositiva anterior no tiene red, consenso ni firma digital. Con ella se ve el mecanismo; no se obtiene la resistencia a la reescritura que ofrece una red distribuida con consenso. En la escalera del atacante, el reencadenamiento (válida internamente: sí) solo se detecta frente al anclaje externo.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Cuándo ayuda y cuándo no hace falta' },
        { type: 'list', items: [
            '**Ayuda cuando hay varias partes que no confían del todo entre sí** y necesitan un registro común que ninguna controle, como en el caso 3 del libro (cadena de suministro con productores, distribuidores y clientes).',
            '**Ayuda cuando importa detectar la reescritura por quien administra el sistema,** no solo por terceros externos.',
            '**Puede no hacer falta cuando existe un tercero de confianza** (por ejemplo, un auditor o un regulador) y un registro de solo anexado con anclajes periódicos es suficiente. Es una valoración de **Profundización** (Narayanan et al., 2016): introducir una blockchain tiene costo y complejidad que deben justificarse.',
            '**Nunca sustituye la calidad del dato:** si el dato entra mal, queda registrado mal con toda su integridad.'
          ] },
        { type: 'p', text: 'Una forma de usar estas ideas en el trabajo de la Actividad 2.1 es plantear preguntas sobre tu propia estrategia, no copiar respuestas: ¿qué registro de tu estrategia (reglas aplicadas, decisiones de calidad, versiones de datos) necesitaría demostrar que no cambió? ¿quién podría tener interés en alterarlo? ¿qué referencia externa lo respaldaría? ¿qué parte de la veracidad queda sin cubrir? Si eliges Blockchain en el paso 9, la actividad pide explicar cómo podría fortalecer tu estrategia; no pide implementarla.' },
        { type: 'callout', tone: 'info', title: 'Lectura complementaria del libro', text: 'El libro lista, entre sus lecturas complementarias (p. 90), un trabajo sobre Blockchain y protección de datos personales (GDPR) en gobernanza colaborativa. La tensión entre registros no suprimibles y derechos sobre datos personales es uno de los límites que conviene considerar.' }
      ],
      repaso: [
        { type: 'question', prompt: 'El libro afirma que Blockchain «nunca puede ser alterada». ¿Cómo se precisa esa afirmación?', answer: 'La inmutabilidad es práctica y depende de supuestos: una red distribuida con nodos independientes, un consenso, una mayoría honesta, un costo de reescritura alto y anclajes externos. Si esos supuestos fallan, la reescritura es posible. La clase cita la afirmación (libro, p. 83 y Tabla 9, p. 85) y la acota.' },
        { type: 'question', prompt: '¿Por qué una blockchain no garantiza que un dato sea verdadero?', answer: 'Porque el hash y el consenso prueban que el dato registrado no cambió desde que se registró, no que fuera correcto al entrar. Un dato falso registrado correctamente conserva su integridad. La veracidad depende de los controles de calidad en el origen y de los responsables.' },
        { type: 'question', prompt: '¿Qué diferencia hay entre la cadena de hashes local de la clase y una blockchain distribuida?', answer: 'La cadena local no tiene red de participantes independientes, consenso para aceptar bloques ni firmas digitales. Quien controle toda la cadena puede reencadenarla. Una blockchain distribuida añade esos elementos para que reescribir el pasado sea impracticable bajo ciertos supuestos.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 83–85 (Blockchain; Figura 18 y Tabla 9) y pp. 89–90 (caso 3: IA y Blockchain en trazabilidad de alimentos)' },
            { label: 'Profundización: Nakamoto, S. (2008). Bitcoin: A peer-to-peer electronic cash system; Narayanan, A., Bonneau, J., Felten, E., Miller, A. y Goldfeder, S. (2016). Bitcoin and cryptocurrency technologies. Princeton University Press' },
            { label: 'Elaboración didáctica: comparación entre la cadena local de la clase y una blockchain distribuida' }
          ] }
      ]
    }
  },

  /* ---- 13 */
  'descanso': {
    kind: 'administrative',
    context: 'Pausa de diez minutos entre el primer bloque (adquisición, calidad para ML, IA y Blockchain) y el segundo (monitoreo, caso integrador, Actividad 2.1 y repaso). Sirve para descansar y dejar listo el entorno de práctica.',
    concepts: [],
    sections: {
      fundamentos: [
        { type: 'p', text: 'La pausa separa la parte de técnicas y evidencias de la parte de gobierno. Además de descansar, conviene **preparar el entorno**: abrir el notebook de calidad para ML, anomalías y trazabilidad en Google Colab o Jupyter y comprobar que puedes ejecutar la primera celda.' },
        { type: 'list', items: [
            '**Qué repasar durante la pausa:** la regla de lectura de 2·EE (una diferencia de accuracy menor que 2·EE no se interpreta como efecto) y por qué en E3 el recall cae de 0,328 a 0,141 aunque la accuracy se mantiene.',
            '**Otra idea para recordar:** una alerta no es un error confirmado y un hash prueba integridad frente a un valor previo, no veracidad.',
            '**Contadores:** la diapositiva tiene su propio contador de 10:00. El contador de presentación sigue corriendo porque el descanso forma parte de los 90 minutos planificados; el del tema es independiente.',
            '**Al volver:** tener a mano las preguntas de la sección de monitoreo: ¿qué indicadores no necesitan etiquetas y cuáles sí?'
          ] }
      ],
      aplicacion: [],
      repaso: []
    }
  },

  /* ---- 14 */
  'monitor-deriva': {
    kind: 'academic',
    context: 'El monitor compara cinco ventanas de producción con los datos de entrenamiento mediante indicadores que no necesitan etiquetas (PSI, KS, tasa de nulos) y mide el rendimiento del modelo cuando hay etiquetas. Esta ampliación define cada indicador, declara cómo se calculan y qué umbrales se usan como criterio operativo (convención), y lee cada ventana con honestidad.',
    concepts: ['monitoreo-modelos', 'data-drift', 'concept-drift', 'psi', 'estadistico-ks', 'alerta-monitoreo', 'monitoreo-calidad', 'degradacion-modelo', 'valores-faltantes'],
    guide: { section: '06. Monitoreo y auditoría' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'La referencia y las ventanas' },
        { type: 'p', text: 'La **referencia** son las 600 filas de entrenamiento del modelo base, con las variables `consumo_mensual` y `tickets_6m`. Cada **ventana** de producción tiene 400 filas del mismo operador. Las cinco ventanas (W1 a W5) están **construidas**, no sorteadas, para ilustrar cinco situaciones; esa construcción es **Elaboración didáctica**. El monitoreo de un modelo y la auditoría continua son prácticas que el libro menciona en sus casos de estudio («Adquisición, gestión y gobernanza de datos», p. 88, etapa VII; p. 43); los indicadores concretos son **Profundización** (Rabanser, Günnemann y Lipton, 2019; Siddiqi, 2006; Breck et al., 2017).' },
        { type: 'formula', expression: 'PSI = Σ (o − r) · ln(o / r)', explanation: 'r y o son las proporciones de la referencia y de la ventana en cada intervalo. Los intervalos salen de los deciles de la referencia (para consumo, 10 intervalos; para tickets, que es discreta, 6, porque los deciles se repiten). Si una proporción es 0 se sustituye por 0,0001 antes del logaritmo; la clase lo declara.' },
        { type: 'formula', expression: 'KS = máx | F_ref(x) − F_obs(x) |', explanation: 'Es la mayor distancia entre las funciones de distribución acumulada de la referencia y de la ventana, calculada sobre los valores no nulos. La clase no publica p-valor.' },
        { type: 'callout', tone: 'warning', title: 'Criterio operativo (convención)', text: 'Los umbrales PSI < 0,10 (estable), 0,10 a 0,25 (cambio moderado) y > 0,25 (cambio significativo), y la alerta de nulos por encima de 5 %, son una convención de la industria, no una norma ni una tabla de significancia. Se usan como criterio operativo en la clase. La degradación se declara si el F1 cae más de 0,10 respecto del F1 de la prueba del modelo base (0,424).' },
        { type: 'table', caption: 'Cinco ventanas, indicadores y lectura', headers: ['Ventana', 'PSI consumo', 'PSI tickets', 'KS consumo', 'Nulos en tickets', 'Alerta de datos', 'Caída de F1', 'Lectura'], rows: [
            ['W1 · estable', '0,038', '0,027', '0,070', '0,00', 'no', '−0,061', 'Sin señales'],
            ['W2 · consumo desplazado', '0,700', '0,025', '0,333', '0,00', 'sí', '−0,127', 'Cambio en los datos sin efecto observado en el rendimiento'],
            ['W3 · problemas de calidad', '0,287', '0,034', '0,208', '0,25', 'sí', '−0,115', 'Cambio en los datos sin efecto observado en el rendimiento'],
            ['W4 · relación cambiada', '0,038', '0,027', '0,070', '0,00', 'no', '0,137', 'Degradación sin cambio de distribución'],
            ['W5 · sin etiquetas', '0,956', '0,030', '0,374', '0,00', 'sí', 'no calculable', 'Alerta de datos; rendimiento no calculable sin etiquetas']
          ] },
        { type: 'h', text: 'Cómo se lee cada ventana' },
        { type: 'list', items: [
            '**W1, sin señales:** los PSI son bajos y no hay nulos. Es la referencia de cómo se ve una ventana sin cambio: incluso ahí el PSI no es cero por azar de muestreo.',
            '**W2, data drift sin degradación observada:** el consumo se desplazó y el PSI de consumo es 0,700, muy por encima de 0,25; pero el F1 no cae, incluso sube. Que cambien los datos no implica que el modelo se degrade. Parte de la diferencia de F1 se explica porque la prevalencia de W2 es 36,5 % frente a 32,0 % en la prueba: es composición, no solo modelo.',
            '**W3, problemas de calidad:** la alerta de datos está garantizada por la tasa de nulos (25 %, frente al límite de 5 %). El PSI de consumo (0,287) también supera 0,25 pero está cerca del umbral y es sensible al diseño de la muestra: no se usa como medida precisa.',
            '**W4, concept drift:** los PSI y el KS son idénticos a los de W1 porque las variables de entrada son las mismas filas; sin embargo el F1 cae 0,137 y el AUC baja a 0,600. La relación entre las variables y el abandono cambió. Ningún indicador de entrada lo ve.',
            '**W5, sin etiquetas:** hay alerta de datos (PSI de consumo 0,956), pero las métricas de rendimiento no se pueden calcular sin etiquetas. No se afirma ni se descarta degradación.'
          ] }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import json, math

datos = json.load(open("dataset.json", encoding="utf-8"))["monitoreo"]
cols = datos["columnas"]
ref = [dict(zip(cols, r)) for r in json.load(open("dataset.json", encoding="utf-8"))["ml"]["clientes"] if r[7] == "entrenamiento"]

def cuantil(x, a, b):                 # posición entera: sin coma flotante en la posición
    h = (len(x) - 1) * a; f, r = divmod(h, b)
    return x[f] if f == len(x) - 1 else x[f] + (r / b) * (x[f + 1] - x[f])

def bordes(x):                        # 9 deciles de la referencia, sin repetidos
    x = sorted(v for v in x if v is not None)
    b = []
    for i in range(1, 10):
        q = cuantil(x, i, 10)
        if q not in b: b.append(q)
    return b

def proporciones(x, b):               # intervalos (-inf, e1], (e1, e2], ..., (ek, +inf)
    x = [v for v in x if v is not None]
    n = [0] * (len(b) + 1)
    for v in x: n[sum(v > e for e in b)] += 1
    return [c / len(x) for c in n]

def psi(r, o, b, eps=0.0001):         # PSI = suma (o - r) * ln(o / r), con 0 sustituido por eps
    pr, po = proporciones(r, b), proporciones(o, b)
    return sum((max(a, eps) - max(c, eps)) * math.log(max(a, eps) / max(c, eps)) for a, c in zip(po, pr))

def ks(r, o):                         # máxima distancia entre las dos funciones de distribución acumuladas
    r, o = [v for v in r if v is not None], [v for v in o if v is not None]
    return max(abs(sum(v <= x for v in r) / len(r) - sum(v <= x for v in o) / len(o)) for x in sorted(set(r + o)))

print(f"{'ventana':<8} {'PSI consumo':>11} {'PSI tickets':>11} {'KS consumo':>10} {'nulos tickets':>13}")
for w, v in datos["ventanas"].items():
    obs = [dict(zip(cols, f)) for f in v["filas"]]
    fila = []
    for var in ["consumo_mensual", "tickets_6m"]:
        r, o = [d[var] for d in ref], [d[var] for d in obs]
        fila.append((psi(r, o, bordes(r)), ks(r, o)))
    nulos = sum(d["tickets_6m"] is None for d in obs) / len(obs)
    print(f"{w:<8} {fila[0][0]:11.4f} {fila[1][0]:11.4f} {fila[0][1]:10.4f} {nulos:13.2f}")`, explanation: 'Implementa en Python puro los deciles con posición entera, la asignación a intervalos (e_{j−1}, e_j], el PSI con 0,0001 para proporciones cero, el KS exacto y la tasa de nulos, y los aplica a las cinco ventanas contra las 600 filas de entrenamiento. Los valores coinciden con la referencia independiente.', output: `ventana  PSI consumo PSI tickets KS consumo nulos tickets
W1            0.0380      0.0271     0.0700          0.00
W2            0.6998      0.0254     0.3333          0.00
W3            0.2869      0.0345     0.2083          0.25
W4            0.0380      0.0271     0.0700          0.00
W5            0.9565      0.0297     0.3742          0.00` },
        { type: 'h', text: 'Cómo interpretar' },
        { type: 'list', items: [
            '**W1 y W4 comparten PSI, KS y nulos** porque sus variables de entrada son las mismas filas. Es la prueba de que un monitoreo basado solo en la distribución de las entradas no puede distinguirlas.',
            '**El indicador depende del diseño de los intervalos:** con ventanas pequeñas el PSI de una ventana estable puede superar 0,10 solo por azar; por eso las ventanas son de 400 filas y los umbrales se declaran como convención.',
            '**Decisión de ventanas y frecuencia:** cuánto tarda en llegar la etiqueta (en abandono, meses) determina cuándo se puede medir el rendimiento; mientras tanto, solo hay indicadores de entrada.'
          ] },
        { type: 'callout', tone: 'info', title: 'Resultados precalculados', text: 'Las predicciones del modelo en cada ventana son resultados de scikit-learn precalculados. El motor de la página calcula PSI, KS, nulos y métricas con la misma regla que este fragmento.' }
      ],
      repaso: [
        { type: 'question', prompt: 'En W2 el PSI de consumo es 0,700 y el F1 no cae. ¿Qué lectura corresponde?', answer: 'Hay un cambio de distribución (data drift) con alerta de datos, pero sin degradación observada del rendimiento. No se reentrena por reflejo: se investiga la causa del cambio y se sigue midiendo. El data drift no implica degradación.' },
        { type: 'question', prompt: '¿Por qué el monitoreo de PSI no detecta W4?', answer: 'Porque en W4 las variables de entrada tienen la misma distribución que la referencia; lo que cambió es la relación entre ellas y el abandono. Eso es concept drift: se detecta con las etiquetas, por ejemplo con la caída de F1 o de AUC, no con indicadores de entrada.' },
        { type: 'question', prompt: '¿Por qué los umbrales de PSI 0,10 y 0,25 se llaman criterio operativo (convención)?', answer: 'Porque son reglas prácticas de la industria, sin una tabla de significancia ni una norma que las respalde. Se pueden ajustar según el tamaño de la muestra, la variable y el costo de una falsa alarma.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 43 (auditoría continua) y p. 88 (etapa VII del caso 2: monitoreo y mejora continua)' },
            { label: 'Profundización: Siddiqi, N. (2006). Credit risk scorecards. Wiley (origen del PSI); Rabanser, S., Günnemann, S. y Lipton, Z. (2019). Failing loudly. NeurIPS 32; Breck, E. et al. (2017). The ML test score. IEEE Big Data, 1123–1132' },
            { label: 'Elaboración didáctica: ventanas W1 a W5, indicadores y umbrales ilustrativos (tests/fixtures/c05/expected.json)' }
          ] }
      ]
    }
  },

  /* ---- 15 */
  'tipos-deriva': {
    kind: 'academic',
    context: 'Cuatro situaciones se confunden con facilidad: un cambio en la distribución de los datos (data drift), un cambio en la relación entre variables y respuesta (concept drift), un problema de calidad y una degradación del modelo. Esta ampliación las separa con una tabla de decisión de dos señales y las aplica a las ventanas, incluidos los casos en que la regla de F1 no detecta el daño.',
    concepts: ['data-drift', 'concept-drift', 'degradacion-modelo', 'calidad-datos-ml', 'alerta-monitoreo', 'monitoreo-modelos', 'f1-score', 'psi', 'degradacion-inferencia'],
    guide: { section: '06. Monitoreo y auditoría' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Cuatro conceptos, dos señales' },
        { type: 'table', caption: 'Qué es cada situación y cómo se manifiesta', headers: ['Situación', 'Qué cambió', 'Cómo se ve', 'Ejemplo de la clase'], rows: [
            ['Data drift', 'La distribución de las variables de entrada', 'PSI o KS altos; el rendimiento puede no cambiar', 'W2: consumo desplazado'],
            ['Concept drift', 'La relación entre las variables y la respuesta', 'Cae el rendimiento con PSI y KS bajos', 'W4: misma entrada, otra relación'],
            ['Problema de calidad', 'Valores faltantes, unidades o rangos erróneos', 'Nulos altos o valores fuera de rango', 'W3: nulos en tickets y consumo en otra escala'],
            ['Degradación del modelo', 'El rendimiento medido con etiquetas', 'F1 cae más de 0,10 respecto de la referencia', 'W4']
          ] },
        { type: 'p', text: 'Estas definiciones siguen la literatura (Gama et al., 2014; Rabanser et al., 2019), por lo que son **Profundización**. La tabla de decisión que las combina es **Elaboración didáctica**: separa cada señal de su interpretación para que la interfaz no mezcle «los datos cambiaron» con «el modelo empeoró».' },
        { type: 'table', caption: 'Tabla de decisión: dos señales, cuatro lecturas', headers: ['Alerta de datos', 'Degradación', 'Lectura'], rows: [
            ['No', 'No', 'Sin señales'],
            ['Sí', 'No', 'Cambio en los datos sin efecto observado en el rendimiento (aún)'],
            ['No', 'Sí', 'Degradación sin cambio de distribución: revisar la relación entre variables y objetivo (concept drift) o las etiquetas'],
            ['Sí', 'Sí', 'Cambio en los datos con efecto: investigar la calidad antes de reentrenar'],
            ['Sí', 'No evaluable (sin etiquetas)', 'Solo alerta de datos; rendimiento no calculable sin etiquetas']
          ] },
        { type: 'p', text: 'La alerta de datos se declara si algún PSI supera 0,25 o alguna tasa de nulos supera 5 %. La degradación se declara si hay etiquetas y el F1 de la ventana cae más de 0,10 respecto del F1 de la prueba del modelo base. Con ambas definiciones, las lecturas de las ventanas son: W1, «Sin señales»; W2, «Cambio en los datos sin efecto observado en el rendimiento»; W3, «Cambio en los datos sin efecto observado en el rendimiento»; W4, «Degradación sin cambio de distribución»; W5, «Alerta de datos; rendimiento no calculable sin etiquetas».' }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import json
from sklearn.metrics import roc_auc_score

datos = json.load(open("dataset.json", encoding="utf-8"))
xp = json.load(open("experimentos.json", encoding="utf-8"))
esperado = json.load(open("expected.json", encoding="utf-8"))["monitoreo"]["ventanas"]   # PSI y nulos del paso anterior

def metricas(y, pred):
    vp = sum(a == 1 and b == 1 for a, b in zip(y, pred)); fp = sum(a == 0 and b == 1 for a, b in zip(y, pred)); fn = sum(a == 1 and b == 0 for a, b in zip(y, pred))
    pre, rec = vp / (vp + fp), vp / (vp + fn)
    return pre, rec, 2 * pre * rec / (pre + rec)

y0 = [r[6] for r in datos["ml"]["clientes"] if r[7] == "prueba"]
_, _, f1_base = metricas(y0, [int(v) for v in xp["ml"]["experimentos"]["E0"]["predicciones"]])
print(f"F1 de E0 en la prueba: {f1_base:.4f}  (degradación observada si la caída supera 0,10)\\n")
print(f"{'ventana':<8} {'+pred':>5} {'precisión':>9} {'recall':>6} {'F1':>6} {'caída F1':>8} {'AUC':>6}  alerta datos  degradación")
for w, v in datos["monitoreo"]["ventanas"].items():
    pred = [int(c) for c in xp["monitoreo"]["ventanas"][w]["predicciones"]]
    alerta = "sí" if (max(esperado[w]["psi"].values()) > 0.25 or max(esperado[w]["tasa_nulos"].values()) > 0.05) else "no"
    if not v["con_etiquetas"]:
        print(f"{w:<8} {sum(pred) / len(pred):5.3f}  rendimiento no calculable sin etiquetas{'':>12}  {alerta:<12}  null")
        continue
    y = [f[6] for f in v["filas"]]
    pre, rec, f1 = metricas(y, pred)
    auc = roc_auc_score(y, xp["monitoreo"]["ventanas"][w]["probabilidades"])
    print(f"{w:<8} {sum(pred) / len(pred):5.3f} {pre:9.4f} {rec:6.4f} {f1:6.4f} {f1_base - f1:8.4f} {auc:6.4f}  {alerta:<12}  {'sí' if f1_base - f1 > 0.10 else 'no'}")`, explanation: 'Aplica la regla de degradación a cada ventana: calcula precision, recall, F1, la caída respecto del F1 de la prueba y el AUC con las predicciones precalculadas del modelo base, toma la alerta de datos de la tabla de PSI y nulos, y muestra la tasa de positivos predichos, que no necesita etiquetas.', output: `F1 de E0 en la prueba: 0.4242  (degradación observada si la caída supera 0,10)

ventana  +pred precisión recall     F1 caída F1    AUC  alerta datos  degradación
W1       0.185    0.6486 0.3871 0.4848  -0.0606 0.7966  no            no
W2       0.287    0.6261 0.4932 0.5517  -0.1275 0.7547  sí            no
W3       0.352    0.5177 0.5615 0.5387  -0.1145 0.7087  sí            no
W4       0.185    0.3919 0.2266 0.2871   0.1371 0.6000  no            sí
W5       0.290  rendimiento no calculable sin etiquetas              sí            null` },
        { type: 'h', text: 'Lecturas honestas que el fragmento permite ver' },
        { type: 'list', items: [
            '**W3: la regla de F1 no detecta el daño.** El F1 de W3 (0,539) es mayor que el de la prueba (0,424): la caída es −0,115, así que la regla dice «sin degradación». Pero la precisión baja de 0,600 a 0,518 y el AUC de 0,753 a 0,709. El recall sube porque el modelo señala más clientes; el F1 lo compensa. Igual que en I3, mirar solo F1 no basta.',
            '**W4: concept drift con los mismos datos de entrada.** La caída de F1 es 0,137 (mayor que 0,10) y el AUC baja a 0,600 con PSI de 0,038 y 0,027. La tasa de positivos predichos (0,185) es idéntica a la de W1: los indicadores sin etiquetas no ven el cambio.',
            '**W5: sin etiquetas no hay métricas de rendimiento.** La tasa de positivos predichos (0,290) y el PSI de la probabilidad (0,101) dan pistas, pero no sustituyen el F1, que exige etiquetas.',
            '**W2: data drift sin daño observado.** El F1 de W2 es mayor que el de la prueba, y su prevalencia (36,5 %) difiere de la de la prueba; no se interpreta como mejora del modelo.'
          ] },
        { type: 'h', text: 'Qué hacer con cada lectura' },
        { type: 'list', items: [
            '**Sin señales:** seguir midiendo con la frecuencia acordada.',
            '**Cambio sin efecto:** investigar la causa (¿un nuevo segmento? ¿un cambio en el proceso?) y documentar; no reentrenar sin evidencia de daño.',
            '**Degradación sin cambio de distribución:** revisar si cambió la relación entre variables y respuesta o si hay errores de etiquetado; puede ser necesario reentrenar con datos nuevos y etiquetas revisadas.',
            '**Cambio con efecto:** investigar la calidad primero (¿unidad, nulos, fuente?); reentrenar con datos defectuosos propaga el defecto.',
            '**En todos los casos,** la decisión de reentrenar o retirar un modelo es una decisión autorizada por los responsables y se registra.'
          ] }
      ],
      repaso: [
        { type: 'question', prompt: '¿Cuál es la diferencia entre data drift y concept drift?', answer: 'En el data drift cambia la distribución de las variables de entrada; en el concept drift cambia la relación entre esas variables y la respuesta. El segundo puede degradar el modelo con la misma distribución de entrada (W4), por lo que los indicadores de entrada no lo detectan.' },
        { type: 'question', prompt: 'En W3 la regla de degradación por F1 dice «no hay degradación». ¿Por qué esa conclusión es insuficiente?', answer: 'Porque el F1 sube al aumentar el recall, mientras la precisión y el AUC caen. El modelo señala más clientes y acierta menos. Una sola métrica puede ocultar un daño que otras sí muestran; por eso se leen varias.' },
        { type: 'question', prompt: '¿Por qué en W5 no se puede decir si el modelo se degradó?', answer: 'Porque no hay etiquetas: las métricas de rendimiento (precision, recall, F1, AUC) necesitan comparar predicciones con la respuesta real. Con solo indicadores de entrada se puede alertar sobre un cambio de datos, pero no afirmar degradación.' },
        { type: 'references', items: [
            { label: 'Profundización: Gama, J., Žliobaitė, I., Bifet, A., Pechenizkiy, M. y Bouchachia, A. (2014). A survey on concept drift adaptation. ACM Computing Surveys, 46(4), 44' },
            { label: 'Profundización: Rabanser, S., Günnemann, S. y Lipton, Z. (2019). Failing loudly: An empirical study of methods for detecting dataset shift. NeurIPS 32' },
            { label: 'Elaboración didáctica: tabla de decisión y ventanas W1 a W5 (tests/fixtures/c05/expected.json)' }
          ] }
      ]
    }
  },

  /* ---- 16 */
  'comite-gobernanza': {
    kind: 'academic',
    context: 'El comité de gobernanza es la simulación integradora: recibe evidencias de los experimentos, del monitoreo y de la cadena de registros, formula hipótesis, identifica información faltante, asigna responsables y registra decisiones. Esta ampliación explica la máquina de estados del caso, qué evidencias cita y cómo se verifica el cierre.',
    concepts: ['comite-gobernanza', 'registro-decisiones', 'decision-autorizada', 'riesgo-datos', 'registro-auditoria', 'auditoria-datos', 'gobernanza-datos', 'matriz-raci', 'evidencia'],
    guide: { section: '07. Caso integrador y gobierno' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'El caso y sus evidencias' },
        { type: 'p', text: 'El caso integrador es **Elaboración didáctica**: un comité del operador ficticio de telecomunicaciones debe decidir qué hacer cuando el modelo de abandono se usa con datos defectuosos y cuando una ventana de producción muestra una caída de rendimiento. El comité no calcula métricas nuevas: cita las de los experimentos y el monitoreo ya vistos y las de la cadena de registros. La fuente institucional respalda el enfoque: un modelo de gobernanza combina roles, políticas y auditoría continua («Adquisición, gestión y gobernanza de datos», pp. 41, 43 y 44), y los casos de estudio cierran con una etapa de evaluación y mejora (pp. 87–89).' },
        { type: 'table', caption: 'Evidencias que el comité examina', headers: ['Evidencia', 'Qué muestra', 'Cifra citada'], rows: [
            ['E6 (entrenamiento con antigüedad en días en crm_b)', 'La unidad errónea cambia decisiones', '64 de 400 predicciones cambian; accuracy sin cambio neto'],
            ['I2 (inferencia con la misma unidad errónea)', 'El daño se ve en el orden de riesgo, no en la accuracy', 'AUC de 0,753 a 0,573'],
            ['W3 (ventana con nulos y escala errónea)', 'Alerta de datos; la regla de F1 no detecta el daño', 'Nulos 25 %; caída de F1 −0,115'],
            ['W4 (ventana con la relación cambiada)', 'Degradación sin alerta de datos', 'Caída de F1 0,137; PSI 0,038'],
            ['Cadena de registros', 'Qué se decidió, quién y cuándo', '8 registros verificables']
          ] },
        { type: 'h', text: 'La máquina de estados del comité' },
        { type: 'flow', caption: 'Estados por los que avanza el caso', steps: ['Evidencias examinadas', 'Hipótesis formulada', 'Información faltante identificada', 'Responsables asignados', 'Acciones definidas', 'Controles definidos', 'Decisiones registradas', 'Verificación del cierre'] },
        { type: 'p', text: 'La simulación es determinista: cada decisión tiene una retroalimentación y no se avanza al estado siguiente sin completar el anterior. No hay una única respuesta correcta que se premie; lo que se evalúa es que cada decisión cite una evidencia, tenga un responsable y quede registrada. Una **decisión autorizada** es la que toma quien tiene la autoridad para ella (por ejemplo, el Owner del dato) y no un analista por su cuenta.' },
        { type: 'callout', tone: 'warning', title: 'Límites del caso', text: 'Es un escenario didáctico con datos sintéticos. No sustituye el análisis de un caso real ni establece criterios para la Actividad 2.1. El riesgo de datos se discute cualitativamente (probabilidad e impacto); la clase no asigna puntajes de riesgo.' }
      ],
      aplicacion: [
        { type: 'h', text: 'La cadena de decisiones del caso' },
        { type: 'table', caption: 'Registros de la cadena del caso (fechas ficticias)', headers: ['#', 'Fecha', 'Actor', 'Tipo', 'Objeto'], rows: [
            ['1', '2026-11-03', 'Steward de datos', 'calidad', 'clientes_crm'],
            ['2', '2026-11-04', 'Responsable del dominio', 'decision', 'clientes_crm'],
            ['3', '2026-11-06', 'Ingeniero de datos', 'remediacion', 'clientes_crm'],
            ['4', '2026-11-10', 'Comité de calidad', 'aprobacion', 'modelo_abandono_v2'],
            ['5', '2026-11-12', 'Oficial de gobierno', 'decision', 'modelo_abandono_v2'],
            ['6', '2026-11-18', 'Ingeniero de datos', 'remediacion', 'modelo_abandono_v2'],
            ['7', '2026-11-25', 'Comité de calidad', 'aprobacion', 'modelo_abandono_v3'],
            ['8', '2026-12-02', 'Oficial de gobierno', 'cierre', 'caso_integrador']
          ] },
        { type: 'p', text: 'Siguiendo la cadena, el Steward abre un incidente porque la antigüedad de crm_b llega en días; el Owner decide corregir en origen con un plazo; el Ingeniero de datos remedia (387 filas convertidas); el Comité de calidad no aprueba el modelo por el F1 de la ventana W4; el Oficial de gobierno decide reentrenar; se reentrena con 120 filas de etiquetas revisadas; se aprueba la versión nueva con monitoreo activo y se cierra el caso con 7 evidencias.' },
        { type: 'list', items: [
            '**Cada decisión cita una evidencia** (un experimento, una ventana o un registro anterior). Sin evidencia no hay decisión defendible.',
            '**Cada decisión tiene un responsable nombrado por rol.** Los roles son los de la Clase 02 más un Comité de calidad y un Oficial de gobierno, propuestos por la clase.',
            '**Cada decisión se registra de forma verificable:** la cadena de hashes de la diapositiva anterior permite demostrar después que el registro no se alteró, no que la decisión fuera la correcta.'
          ] },
        { type: 'callout', tone: 'info', title: 'Relación con la Acción Formativa 2', text: 'El caso sirve como insumo de discusión para el foro, que no tiene incidencia en la calificación. La clase no redacta una intervención modelo: presenta la situación, los datos y las preguntas para que cada estudiante construya su participación.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿Por qué el comité no calcula métricas nuevas?', answer: 'Porque su función es decidir con evidencia existente, no producirla. Las evidencias provienen de los experimentos y del monitoreo ya realizados, y el comité examina cuál sustenta cada decisión y qué información falta.' },
        { type: 'question', prompt: '¿Qué hace que una decisión sea «autorizada»?', answer: 'Que la tome quien tiene la autoridad para ello (por ejemplo, el Owner del dato o el comité), con evidencia y registro. Una decisión tomada por un analista sin esa autoridad, aunque sea técnicamente razonable, no es una decisión autorizada.' },
        { type: 'question', prompt: '¿Qué prueba la cadena de hashes sobre las decisiones y qué no prueba?', answer: 'Prueba que los registros no se alteraron respecto de lo que se selló. No prueba que la decisión fuera correcta ni que la evidencia citada fuera verdadera. La corrección de la decisión se evalúa con auditoría; la veracidad, con los controles de calidad.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 41, 43, 44 y 46 (roles, políticas, auditoría, trazabilidad y linaje) y pp. 87–89 (etapas finales de los casos 1 a 3)' },
            { label: 'Elaboración didáctica: caso integrador, máquina de estados y registro de decisiones (tests/fixtures/c05/dataset.json y expected.json)' }
          ] }
      ]
    }
  },

  /* ---- 17 */
  'roles-evidencias': {
    kind: 'academic',
    context: 'Una decisión de gobierno se sostiene con tres cosas: un responsable, una evidencia y un registro verificable. Esta ampliación asigna roles con una matriz RACI para el caso, clasifica las evidencias que sustentan cada decisión, explica cómo se audita una cadena y qué separación de funciones evita conflictos.',
    concepts: ['data-owner', 'data-steward', 'data-custodian', 'matriz-raci', 'auditoria-datos', 'registro-auditoria', 'evidencia', 'trazabilidad', 'linaje', 'decision-autorizada', 'registro-decisiones', 'riesgo-datos', 'politica-datos'],
    guide: { section: '07. Caso integrador y gobierno' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Roles, políticas y auditoría en el libro' },
        { type: 'p', text: 'El libro nombra al Data Owner y al Data Steward («Adquisición, gestión y gobernanza de datos», p. 41) y los define como el propietario del dato y el administrador de los datos (p. 44). Plantea además políticas éticas de IA y auditoría continua (p. 43), la caracterización de anomalías y la auditoría de datos (p. 44) y la trazabilidad y el linaje como principios del flujo de información (p. 46). El Data Custodian y la matriz RACI se reutilizan de la Clase 02 y son **Profundización**; su aplicación al caso es **Elaboración didáctica**.' },
        { type: 'table', caption: 'Matriz RACI del caso (R responsable, A quien rinde cuentas, C consultado, I informado)', headers: ['Actividad', 'Owner', 'Steward', 'Custodian', 'Comité de calidad', 'Oficial de gobierno'], rows: [
            ['Abrir y clasificar un incidente de calidad', 'I', 'R', 'C', 'I', 'I'],
            ['Decidir corregir en origen', 'A', 'C', 'C', 'I', 'R'],
            ['Ejecutar la remediación de datos', 'I', 'C', 'R', 'I', 'A'],
            ['Aprobar o rechazar un modelo', 'C', 'C', 'I', 'R', 'A'],
            ['Decidir reentrenar', 'C', 'C', 'C', 'C', 'A y R'],
            ['Verificar la cadena de registros', 'I', 'C', 'I', 'C', 'A y R']
          ] },
        { type: 'p', text: 'La matriz es una propuesta de la clase para el caso, no un esquema obligatorio; cada organización define la suya en su política de datos. Lo que sí se mantiene es que a cada actividad le corresponde exactamente un responsable que rinde cuentas (A) y que quien opera un control no es quien lo audita.' },
        { type: 'table', caption: 'Evidencias que sustentan una decisión', headers: ['Tipo de evidencia', 'Ejemplo del caso', 'Cómo se comprueba que no cambió'], rows: [
            ['Resultado de un experimento', 'E6 e I2: el cambio de unidad altera decisiones y el AUC', 'Archivo versionado y hash del conjunto de datos'],
            ['Indicador de monitoreo', 'W3 y W4: alerta de nulos y caída de F1', 'Reporte con fecha, versión del modelo y ventana'],
            ['Registro de decisión', 'Registros 2, 5 y 7 de la cadena', 'Verificación de la cadena de hashes y anclaje'],
            ['Evidencia de remediación', 'Filas convertidas y verificadas (registro 3)', 'Consulta de verificación guardada y su resultado']
          ] }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import json

cadena = json.load(open("dataset.json", encoding="utf-8"))["cadena"]["registros"]
print(f"{'#':>1} {'fecha':<10} {'actor':<24} {'tipo':<11} {'objeto':<20} hash_bloque")
for r in cadena:
    e = r["evento"]
    print(f"{r['indice']:>1} {r['fecha']} {r['actor']:<24} {e['tipo']:<11} {e['objeto']:<20} {r['hash_bloque'][:10]}...")
print(f"\\nregistros: {len(cadena)} | actores distintos: {len({r['actor'] for r in cadena})} | primer hash_anterior: {cadena[0]['hash_anterior'][:6]}... (64 ceros)")`, explanation: 'Lista los registros de la cadena del caso con su fecha, actor, tipo y objeto, junto con el inicio de su hash de bloque, y cuenta los actores distintos. Un auditor parte de esta vista para preguntar por cada decisión quién la tomó, con qué evidencia y si el registro es verificable.', output: `# fecha      actor                    tipo        objeto               hash_bloque
1 2026-11-03 Steward de datos         calidad     clientes_crm         d78e0b83a8...
2 2026-11-04 Responsable del dominio  decision    clientes_crm         e5f2173f41...
3 2026-11-06 Ingeniero de datos       remediacion clientes_crm         12f9c31cd7...
4 2026-11-10 Comité de calidad        aprobacion  modelo_abandono_v2   8fd4215a35...
5 2026-11-12 Oficial de gobierno      decision    modelo_abandono_v2   6cc67269d5...
6 2026-11-18 Ingeniero de datos       remediacion modelo_abandono_v2   557fd57af4...
7 2026-11-25 Comité de calidad        aprobacion  modelo_abandono_v3   d2f8f74fa0...
8 2026-12-02 Oficial de gobierno      cierre      caso_integrador      0563ae8883...

registros: 8 | actores distintos: 5 | primer hash_anterior: 000000... (64 ceros)` },
        { type: 'h', text: 'Cómo se audita' },
        { type: 'list', items: [
            '**¿Qué se decidió y sobre qué objeto?** Cada registro tiene un tipo (calidad, decisión, remediación, aprobación o cierre) y un objeto (los datos del CRM o el modelo de abandono).',
            '**¿Quién lo decidió y con qué rol?** Los registros guardan el actor por rol, no por nombre, y la auditoría contrasta el rol con la matriz RACI: un registro de decisión firmado por quien no tenía la autoridad es un hallazgo.',
            '**¿Con qué evidencia?** El registro de una aprobación o de un reentrenamiento debe poder rastrearse hasta un experimento o una ventana.',
            '**¿El registro es verificable?** Se recalculan los hashes y se compara con el anclaje. Esa comprobación demuestra integridad, no que la decisión fuera correcta.'
          ] },
        { type: 'callout', tone: 'tip', title: 'Separación de funciones (Elaboración didáctica)', text: 'Quien opera el control no debería ser quien audita su resultado, y quien aprueba un modelo no debería ser el único que verifica su registro. La separación evita conflictos de interés y refuerza el valor de la evidencia ante un tercero.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿Qué roles nombra el libro y en qué páginas?', answer: 'El Data Owner y el Data Steward se nombran en la p. 41 y se definen en la p. 44 (propietario del dato y administrador de los datos). El Data Custodian y la matriz RACI son profundización de la clase, rotulados así desde la Clase 02.' },
        { type: 'question', prompt: 'Un registro de la cadena es válido según los hashes. ¿Qué más debe revisar un auditor?', answer: 'Que el actor tuviera la autoridad según la matriz de responsabilidades, que la decisión cite una evidencia verificable y que la evidencia sea veraz. La validez de los hashes solo prueba que el registro no cambió desde que se selló.' },
        { type: 'question', prompt: '¿Por qué conviene separar a quien opera un control de quien lo audita?', answer: 'Porque quien opera tiene interés en que el control se vea correcto. Una auditoría independiente reduce el riesgo de que los errores o las manipulaciones pasen sin ser vistos y aumenta la credibilidad de la evidencia.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 41, 43, 44 y 46 (Owner y Steward; políticas éticas de IA y auditoría continua; anomalías y auditoría de datos; trazabilidad y linaje)' },
            { label: 'Elaboración didáctica: matriz RACI del caso y clasificación de evidencias' },
            { label: 'Profundización: Data Custodian y RACI (Clase 02)' }
          ] }
      ]
    }
  },

  /* ---- 18 */
  'accion-formativa-2': {
    kind: 'academic',
    context: 'La Acción Formativa 2 es un foro sin incidencia en la calificación que pide analizar cómo aprovechar técnicas avanzadas de adquisición y gestión sin perder calidad, seguridad, trazabilidad ni uso responsable. Esta ampliación resume su situación, su pregunta orientadora y sus tres criterios de participación, los relaciona con los temas de la clase y no ofrece una intervención modelo.',
    concepts: ['web-scraping', 'integracion-api', 'data-streaming', 'big-data', 'computacion-nube', 'uso-transparente-ia', 'trazabilidad', 'gobernanza-datos', 'politica-datos'],
    guide: { section: '08. Actividad 2.1, AF2 y repaso de las cinco clases' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Qué es y qué no es la Acción Formativa 2' },
        { type: 'p', text: 'La Acción Formativa 2, «Temas avanzados en la adquisición, gestión y gobernanza de datos», es un foro ubicado en el apartado Juzgar. **No tiene incidencia en la calificación**: su objetivo es profundizar los contenidos de la sección (Acción Formativa 2, p. 2; Ruta de aprendizaje general, p. 8). Por eso no hay una nota que asegurar con una respuesta «perfecta»; el valor está en pensar y argumentar con rigor.' },
        { type: 'p', text: 'La **situación** (AF2, pp. 2–3): una empresa comercial recopila información de varias fuentes con scraping, API y flujos en tiempo real; al integrar grandes volúmenes en entornos multicloud, enfrenta problemas de calidad, duplicidad, seguridad y trazabilidad, y debe aprovechar la información sin comprometer su uso responsable.' },
        { type: 'p', text: 'La **pregunta orientadora** (AF2, p. 3), resumida: ¿cómo pueden las organizaciones aprovechar las técnicas avanzadas de adquisición y gestión de grandes volúmenes de datos para fortalecer sus decisiones estratégicas, garantizando calidad, seguridad, trazabilidad y uso responsable?' },
        { type: 'table', caption: 'Los tres criterios de participación (AF2, p. 3) y dónde se trabajan en la clase', headers: ['Criterio (resumen)', 'Dónde se trabaja'], rows: [
            ['1. Explicar cómo scraping, API y flujos en tiempo real transforman la captura de información estratégica', 'Adquisición avanzada: tres técnicas, riesgos y controles'],
            ['2. Identificar retos técnicos y éticos de gestionar datos en entornos distribuidos, multicloud y Big Data', 'Gestión avanzada: Big Data, nube, Data Lake por capas; límites éticos y legales del scraping (libro, p. 76)'],
            ['3. Proponer mecanismos de gobernanza para garantizar calidad, trazabilidad, seguridad y uso responsable en proyectos de Ciencia de Datos e IA', 'Calidad para ML, IA con supervisión, hashes y trazabilidad, monitoreo y caso integrador']
          ] },
        { type: 'callout', tone: 'warning', title: 'Sin intervención modelo', text: 'La clase no redacta una participación de ejemplo. Tu intervención debe ser propia, argumentada con las lecturas y, si usas herramientas de IA para prepararla, declarar su uso de forma transparente (Ruta de aprendizaje general, p. 11).' }
      ],
      aplicacion: [
        { type: 'h', text: 'Lecturas y preguntas para preparar tu participación' },
        { type: 'p', text: 'La acción formativa indica leer el numeral 2.6 del libro y cuatro documentos: Abraham, Schneider y vom Brocke (2019), sobre un marco conceptual de gobernanza de datos; Janssen, Brous, Estevez, Barbosa y Janowski (2020), sobre organizar datos para una IA confiable; Paparova, Aanestad, Vassilakopoulou y Bahus (2023), sobre espacios de gobernanza en un servicio nacional de datos de salud; y Tonnarelli et al. (2025), sobre herramientas de catálogo de datos (AF2, pp. 3–4).' },
        { type: 'list', items: [
            '**Para el criterio 1:** ¿qué técnica de captura conviene a cada fuente de la situación y qué validación posterior necesita? ¿qué dejarías registrado para poder reconstruir cada captura?',
            '**Para el criterio 2:** ¿qué reto técnico (volumen, variedad, velocidad, duplicidad) y qué reto ético o legal (condiciones de uso, privacidad, sesgos) aparece al integrar varias plataformas? ¿cuál es más difícil de detectar?',
            '**Para el criterio 3:** ¿quién sería responsable de qué? ¿qué control automatizarías con reglas y cuál con un modelo? ¿qué evidencia permitiría auditar la cadena?',
            '**Para toda la intervención:** ¿qué afirmaciones apoya el libro y cuáles son tu elaboración? ¿puedes citar la página o la lectura?'
          ] },
        { type: 'callout', tone: 'info', title: 'Cómo usar el caso integrador', text: 'El comité de gobernanza de la clase sirve para ver cómo se conectan evidencias, responsables y decisiones. No es una respuesta al foro ni un modelo de intervención: la situación del foro es otra y la participación es tuya.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿La Acción Formativa 2 se califica?', answer: 'No. La acción formativa no tiene incidencia en la calificación; su objetivo es profundizar los contenidos de la sección (Acción Formativa 2, p. 2; Ruta de aprendizaje general, p. 8). Es una participación en foro en el apartado Juzgar.' },
        { type: 'question', prompt: '¿Cuáles son las tres ideas que debe abordar tu participación según los criterios?', answer: 'Explicar cómo las técnicas de adquisición (scraping, API, flujos) transforman la captura de información; identificar retos técnicos y éticos de gestionar datos en entornos distribuidos, multicloud y Big Data; y proponer mecanismos de gobernanza que garanticen calidad, trazabilidad, seguridad y uso responsable.' },
        { type: 'question', prompt: 'Si usas una herramienta de IA para preparar tu participación, ¿qué debes hacer?', answer: 'Declarar de forma transparente cuáles herramientas usaste y en qué grado, y mantener tu análisis propio como núcleo del trabajo (Ruta de aprendizaje general, p. 11).' },
        { type: 'references', items: [
            { label: 'Acción Formativa 2 «Temas avanzados en la adquisición, gestión y gobernanza de datos», pp. 2–4 (foro sin incidencia en la calificación; situación; pregunta orientadora; criterios; lecturas)' },
            { label: 'Ruta de aprendizaje general, p. 8 (acción formativa sin incidencia) y p. 11 (uso transparente de IA)' },
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, 2.6 Temas avanzados (pp. 71–90), lectura requerida por la acción formativa' }
          ] }
      ]
    }
  },

  /* ---- 19 */
  'actividad-21': {
    kind: 'academic',
    context: 'Orientación del paso 9 de la Actividad 2.1: explicar cómo una tecnología emergente, Inteligencia Artificial o Blockchain, podría fortalecer la estrategia de calidad, integración y gobernanza que propusiste. La clase orienta con preguntas y con un mapa conceptual; no resuelve la actividad, no exige implementar y no añade criterios a la rúbrica.',
    concepts: ['ia-gobernanza', 'blockchain', 'uso-transparente-ia', 'supervision-humana', 'deteccion-anomalias', 'cadena-hashes', 'monitoreo-modelos', 'auditoria-datos', 'trazabilidad', 'registro-auditoria'],
    guide: { section: '08. Actividad 2.1, AF2 y repaso de las cinco clases' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Qué pide el paso 9' },
        { type: 'p', text: 'La Actividad 2.1 pondera el 50 % de la calificación (Actividad 2.1, p. 2; Ruta de aprendizaje general, pp. 8–11) y es **individual**. Su fecha de entrega, el 19 de enero de 2027, procede del calendario del curso y no de los documentos institucionales; confirma la fecha vigente en el aula. El paso 9 (Actividad 2.1, pp. 4–5) pide **explicar** cómo una tecnología emergente, Inteligencia Artificial **o** Blockchain, podría fortalecer la estrategia de calidad, integración y gobernanza que propusiste, mediante aspectos como la automatización de controles de calidad, la trazabilidad, la auditoría y el monitoreo de los datos.' },
        { type: 'list', items: [
            '**El verbo es «explica»:** se pide una explicación argumentada, no un desarrollo técnico ni una implementación. No se exige programar IA ni Blockchain.',
            '**Una tecnología:** el paso habla de «una tecnología emergente (IA o Blockchain)». El documento no aclara si puede combinarse; consulta al docente antes de usar ambas.',
            '**La tecnología «podría» fortalecer tu estrategia:** se refiere a la estrategia que propusiste en los pasos 3 a 8, con tu escenario y tu dataset; no a un caso genérico.',
            '**Los aspectos a) a d) son orientativos** («aspectos como»): son los ejes sugeridos, no una lista exhaustiva ni obligatoria.'
          ] },
        { type: 'table', caption: 'Los cuatro aspectos del paso 9 y los conceptos de la clase que los iluminan', headers: ['Aspecto (Actividad 2.1, pp. 4–5)', 'Conceptos de la clase para pensar en él', 'Pregunta que orienta, sin respuesta'], rows: [
            ['a) Automatización de controles de calidad', 'Reglas deterministas, detección de anomalías, anomalía frente a error, supervisión humana', '¿Qué control de tu estrategia se ejecuta hoy a mano y qué criterio de aceptación tendría?'],
            ['b) Trazabilidad', 'Linaje, metadatos, cadena de hashes, anclaje externo, registro de auditoría', '¿Qué registro de tu estrategia necesitaría demostrarse inalterado y quién lo verificaría?'],
            ['c) Auditoría', 'Auditoría de datos, evidencias, registro de decisiones, roles', '¿Qué decisiones querrías poder reconstruir y con qué evidencia?'],
            ['d) Monitoreo de los datos', 'PSI, KS, nulos, degradación del modelo, alertas', '¿Qué cambiaría en tus datos con el tiempo y cómo te darías cuenta?']
          ] },
        { type: 'callout', tone: 'warning', title: 'Lo que la clase no hace', text: 'No resuelve el paso 9, no ofrece un texto modelo ni reproduce preguntas del cuestionario final (20 al 22 de enero de 2027, 10 %, según el calendario del curso). Tampoco añade criterios: la rúbrica tiene cuatro, con valores de 30, 30, 25 y 15 % (Actividad 2.1, pp. 7–8). El aporte de las tecnologías emergentes se valora dentro del criterio de diseño de la estrategia de gestión, integración y gobernanza, de 25 %.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Cómo usar lo visto en la clase sin copiar un modelo' },
        { type: 'list', items: [
            '**Parte de tu estrategia, no de la tecnología.** Ubica primero qué control, qué registro, qué decisión o qué indicador de tu propuesta podría beneficiarse; después elige la tecnología.',
            '**Explica el cómo y el límite.** Una explicación sólida dice qué haría la tecnología y qué no garantiza (una alerta no es un error confirmado; un hash prueba integridad, no veracidad; la inmutabilidad depende de supuestos).',
            '**Cita de dónde viene cada idea.** Distingue lo que apoya el libro («Adquisición, gestión y gobernanza de datos», pp. 83–85 y 89–90) de tu propia elaboración, y declara el uso de IA si la usaste (Ruta de aprendizaje general, p. 11).',
            '**Mantén el alcance:** una tecnología, la estrategia que propusiste, sin necesidad de código. Lo que sí necesitas es coherencia con tu escenario.'
          ] },
        { type: 'callout', tone: 'tip', title: 'Una comprobación antes de entregar', text: 'Lee tu explicación del paso 9 y pregúntate: ¿se entiende sin haber visto la clase? ¿está atada a tu escenario? ¿dice qué no garantiza? Si alguna respuesta es no, todavía no está lista.' },
        { type: 'p', text: 'El detalle de la ruta completa, con los pasos 1 a 10 y el ítem 11, está en la diapositiva siguiente y en la guía. La política de uso transparente de la IA aplica a toda la actividad (Ruta de aprendizaje general, p. 11).' }
      ],
      repaso: [
        { type: 'question', prompt: '¿Cuántas tecnologías debes elegir en el paso 9 y qué se te pide hacer con ella?', answer: 'El paso habla de una tecnología (Inteligencia Artificial o Blockchain). Se pide explicar cómo podría fortalecer la estrategia de calidad, integración y gobernanza que propusiste, no implementarla.' },
        { type: 'question', prompt: '¿Los aspectos a) a d) del paso 9 son obligatorios?', answer: 'No. El paso los introduce con «aspectos como», es decir, como ejes orientativos: automatización de controles de calidad, trazabilidad, auditoría y monitoreo de los datos. Tu explicación puede apoyarse en ellos, pero no se restringe a ellos.' },
        { type: 'question', prompt: '¿Dónde se valora el aporte de la tecnología emergente en la rúbrica?', answer: 'En el criterio de diseño de la estrategia de gestión, integración y gobernanza de datos, que vale el 25 % (Actividad 2.1, pp. 7–8). Los otros tres criterios valen 30, 30 y 15 %; la clase no agrega criterios.' },
        { type: 'references', items: [
            { label: 'Actividad 2.1, pp. 2 y 4–5 (porcentaje, tipo individual y paso 9) y pp. 7–8 (rúbrica de cuatro criterios: 30, 30, 25 y 15 %)' },
            { label: 'Ruta de aprendizaje general, pp. 8–11 (ponderación) y p. 11 (política de uso transparente de IA)' },
            { label: 'Calendario del curso (curso.js): entrega 19 de enero de 2027; cuestionario final 20 a 22 de enero de 2027' }
          ] }
      ]
    }
  },

  /* ---- 20 */
  'ruta-actividad': {
    kind: 'academic',
    context: 'Mapa de la Actividad 2.1 completa, de los pasos 1 a 10 y el ítem 11 de criterios técnicos, con la clase donde se orienta cada paso. Incluye una matriz de mapeo para el paso 9 (aspectos a) a d) frente a IA y Blockchain, límites y evidencia), que no contiene respuestas redactadas: sirve para ubicar conceptos de la clase y decidir qué explicar.',
    concepts: ['ia-gobernanza', 'blockchain', 'uso-transparente-ia', 'quality-gate', 'integracion-datos', 'auditoria-datos', 'monitoreo-modelos', 'trazabilidad', 'evidencia'],
    guide: { section: '08. Actividad 2.1, AF2 y repaso de las cinco clases' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Pasos 1 a 10 y criterios técnicos' },
        { type: 'p', text: 'La Actividad 2.1 es una carpeta individual de la Sección Formativa 2, con un peso del 50 % (Actividad 2.1, p. 2). La clase consolida la orientación de los pasos 3 a 5 (Clase 03), 6 a 8 (Clase 04) y 9 y 10 (Clase 05); los pasos 1 y 2 son preparatorios. El mapa de dónde se trabaja cada paso es **Elaboración didáctica**.' },
        { type: 'table', caption: 'La ruta completa de la actividad', headers: ['Paso', 'Qué pide (Actividad 2.1)', 'Dónde se orienta'], rows: [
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
          ] },
        { type: 'h', text: 'Matriz de mapeo del paso 9' },
        { type: 'callout', tone: 'warning', title: 'Mapa de orientación, no una respuesta', text: 'Esta matriz no contiene texto redactado como respuesta ni un modelo de explicación. Señala dónde se trabaja cada idea en la clase y qué límites conviene considerar. El paso menciona una tecnología (IA o Blockchain); consulta al docente antes de combinarlas. No se exige implementar: se pide explicar cómo podría fortalecer tu estrategia.' },
        { type: 'table', caption: 'Mapeo del paso 9 (aspectos a) a d))', headers: ['Aspecto', 'IA: conceptos de la clase', 'Blockchain: conceptos de la clase', 'Qué no garantiza (límites)', 'Evidencia sugerida (orientación didáctica, no exigida)'], rows: [
            ['a) Automatización de controles de calidad', 'Detección de anomalías, clasificación de incidencias, supervisión humana', 'Registro de reglas y resultados de controles con hash', 'IA: una alerta no es un error confirmado. Blockchain: un hash no prueba veracidad', 'En tu documento: qué control de tu estrategia y con qué criterio de aceptación'],
            ['b) Trazabilidad', 'Clasificación y etiquetado de eventos; metadatos y linaje', 'Cadena de hashes, anclaje externo, registro de auditoría', 'IA: depende de datos de entrenamiento y de supervisión. Blockchain: la inmutabilidad es práctica y depende de supuestos', 'Qué registro de tu estrategia debe demostrarse inalterado y quién lo verifica'],
            ['c) Auditoría', 'Supervisión humana, uso transparente de IA, registro de decisiones', 'Verificación de integridad de registros, anclaje', 'Ninguna sustituye la decisión autorizada ni al auditor independiente', 'Qué decisiones se reconstruirían y con qué evidencias'],
            ['d) Monitoreo de los datos', 'Monitoreo de modelos, data drift, concept drift, PSI y KS', 'Registro verificable de los resultados del monitoreo', 'El data drift no implica degradación; sin etiquetas no hay métricas de rendimiento', 'Qué indicadores, con qué umbral como criterio operativo y qué responsables']
          ] }
      ],
      aplicacion: [
        { type: 'h', text: 'Dónde buscar cada pieza' },
        { type: 'list', items: [
            '**Pasos 3 a 5:** la Clase 03 trabaja dimensiones de calidad, reglas, indicadores, quality gates, remediación y monitoreo; el notebook de la Clase 03 sirve de guía.',
            '**Pasos 6 a 8:** la Clase 04 trabaja integración, joins, arquitecturas, modelado, agregación, clasificación y clustering.',
            '**Paso 9:** las diapositivas de IA y de Blockchain de esta clase, la guía de repaso y apoyo y las lecturas del libro (pp. 83–90).',
            '**Paso 10 e ítem 11:** reúne el documento (contexto, metodología, análisis técnico y resultados), el notebook ejecutado, el dataset final y el enlace público de la carpeta, en PDF y con referencias APA 7.'
          ] },
        { type: 'callout', tone: 'info', title: 'Rúbrica (cuatro criterios)', text: 'Análisis de la calidad e integración de los datos (30 %), aplicación de técnicas de preparación y análisis (30 %), diseño de la estrategia de gestión, integración y gobernanza (25 %) y calidad técnica de la documentación y de las evidencias (15 %) (Actividad 2.1, pp. 7–8). La clase no añade criterios.' },
        { type: 'p', text: 'La entrega es el 19 de enero de 2027 y el cuestionario final se abre del 20 al 22 de enero de 2027 con un peso del 10 % (calendario del curso). Cuando uses herramientas de IA en algún paso, indica de forma transparente cuáles y en qué grado (Ruta de aprendizaje general, p. 11). La clase no reproduce preguntas del cuestionario ni presenta una solución de la actividad.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿Qué incluye el paso 10 y qué incluye el ítem 11?', answer: 'El paso 10 pide un documento que consolide la actividad (contexto, metodología, análisis técnico y resultados) y evidencias: notebook ejecutado, dataset final y una carpeta en Drive o SharePoint con enlace público. El ítem 11, criterios técnicos, exige normas institucionales, referencias APA 7, notebook ejecutado, dataset final, carpeta con acceso público y PDF.' },
        { type: 'question', prompt: '¿Qué es y qué no es la matriz de mapeo del paso 9?', answer: 'Es un mapa de orientación que ubica los conceptos de la clase por aspecto y señala límites y evidencias. No es una respuesta, no sustituye tu explicación y no exige implementar la tecnología.' },
        { type: 'question', prompt: '¿Cuál es el peso de cada criterio de la rúbrica de la Actividad 2.1?', answer: 'Análisis de la calidad e integración de los datos, 30 %; aplicación de técnicas de preparación y análisis, 30 %; diseño de la estrategia de gestión, integración y gobernanza, 25 %; calidad técnica de la documentación y de las evidencias, 15 %.' },
        { type: 'references', items: [
            { label: 'Actividad 2.1, pp. 2–5 (pasos 1 a 10 e ítem 11), p. 6 (evidencia y recursos) y pp. 7–8 (rúbrica)' },
            { label: 'Ruta de aprendizaje general, pp. 8–11 (ponderaciones) y p. 11 (uso transparente de IA)' },
            { label: 'Calendario del curso (curso.js): entrega 19 de enero de 2027; cuestionario final 20 a 22 de enero de 2027' },
            { label: 'Elaboración didáctica de la Clase 05 (no proviene del libro «Adquisición, gestión y gobernanza de datos»)' }
          ] }
      ]
    }
  },

  /* ---- 21 */
  'repaso-cinco-clases': {
    kind: 'academic',
    context: 'Síntesis de las cinco clases del curso en un mapa: qué idea central aporta cada una, qué conceptos clave quedan y cómo se encadenan. Sirve de repaso autónomo antes del cuestionario final y enlaza con la página de repaso global, que filtra las preguntas formativas por clase y tema.',
    concepts: ['calidad-datos', 'gobernanza-datos', 'dimension-calidad', 'integracion-datos', 'calidad-datos-ml', 'trazabilidad', 'monitoreo-calidad', 'monitoreo-modelos'],
    guide: { section: '08. Actividad 2.1, AF2 y repaso de las cinco clases' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'El hilo de las cinco clases' },
        { type: 'p', text: 'Cada clase añadió una capa a la anterior. La **Clase 01** trató de dónde vienen los datos y cómo se exploran; la **Clase 02**, cómo se transforman y quién responde por ellos; la **Clase 03**, cuándo son suficientemente buenos y cómo se controla; la **Clase 04**, cómo se integran y se usan para modelar; y la **Clase 05**, cómo se gobiernan cuando alimentan modelos, se automatizan los controles y hay que demostrar qué pasó.' },
        { type: 'table', caption: 'Mapa de las cinco clases', headers: ['Clase', 'Idea central', 'Conceptos clave', 'Conecta con'], rows: [
            ['01 · Adquisición y exploración', 'Los datos tienen origen, ciclo de vida y forma de llegar', 'Evidencia, metadatos, trazabilidad, lote y flujo, evento tardío, perfilado, valores faltantes', 'Clase 05: captura automática y registro de lotes'],
            ['02 · Transformación y gobernanza', 'Transformar con registro y gobernar con roles', 'ETL y ELT, limpieza, imputación, políticas, Owner, Steward, Custodian (ampliación externa de la Clase 02, no exigida por la actividad), RACI', 'Clase 05: responsables de los controles'],
            ['03 · Calidad e integridad', 'La calidad se mide y se controla con reglas', 'Dimensiones, reglas, indicadores, umbrales, quality gate, integridad, cuarentena, remediación, monitoreo', 'Clase 05: calidad para ML e indicadores de monitoreo'],
            ['04 · Integración y arquitectura', 'Integrar bien exige claves, cardinalidad y arquitectura', 'Joins, arquitecturas, esquema en estrella, fuente de verdad, clasificación, matriz de confusión', 'Clase 05: el modelo como consumidor del dato'],
            ['05 · Gobernanza avanzada e IA', 'Gobernar con evidencia, supervisión y verificación', 'Calidad para ML, anomalía frente a error, hash y cadena, drift y PSI, comité de gobernanza', 'Actividad 2.1 y cuestionario final']
          ] },
        { type: 'p', text: 'Las preguntas puente entre clases son una forma eficaz de repasar: ¿qué dimensión de calidad de la Clase 03 se vulnera cuando la antigüedad llega en días (Clase 05)? ¿qué rol de la Clase 02 decide si una anomalía es un error? ¿qué ocurre con la cardinalidad de la Clase 04 si un modelo se entrena con duplicados? ¿qué pasó con la trazabilidad de la Clase 01 cuando un registro se encadena con un hash?' },
        { type: 'callout', tone: 'info', title: 'Repaso global del curso', text: 'La página de repaso global reúne el mapa de las cinco clases, los conceptos esenciales por clase, los accesos a ampliaciones, guías y laboratorios, y un modo de preguntas formativas filtrables por clase y tema. Las preguntas son formativas y no reproducen el cuestionario oficial.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Un repaso en cinco preguntas, una por clase' },
        { type: 'list', items: [
            '**Clase 01:** ¿cómo distingues un evento tardío de un duplicado y qué haces con cada uno?',
            '**Clase 02:** ¿qué cambia si una transformación no se registra? ¿quién responde: Owner, Steward o, como ampliación externa no exigida por la actividad, Custodian?',
            '**Clase 03:** ¿qué regla de calidad, qué indicador y qué umbral usarías para decidir si un lote pasa un quality gate?',
            '**Clase 04:** ¿qué cardinalidad esperas al unir clientes y facturas y qué comprobarías después de unir?',
            '**Clase 05:** ¿qué diferencia hay entre un cambio de datos, un problema de calidad y una degradación del modelo?'
          ] },
        { type: 'p', text: 'Repasa también las distinciones que más se confunden: accuracy de clasificación frente a exactitud de calidad; anomalía frente a error confirmado; automatización determinista frente a IA; integridad frente a veracidad; data drift frente a concept drift. Cada una tiene una pregunta formativa en el banco de la clase.' },
        { type: 'callout', tone: 'tip', title: 'Calendario', text: 'La Actividad 2.1 se entrega el 19 de enero de 2027 y el cuestionario final se abre del 20 al 22 de enero de 2027 (10 %), según el calendario del curso. La clase no reproduce preguntas del cuestionario oficial: usa el banco formativo para practicar.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿Qué pregunta deja abierta la Clase 04 que la Clase 05 intenta responder?', answer: 'Cómo se vigila un modelo que ya está en uso: la Clase 04 integró datos y entrenó un clasificador, pero no medía qué ocurre cuando los datos de entrada cambian, cuando se degradan o cuando alguien debe demostrar qué se hizo. La Clase 05 responde con calidad para ML, monitoreo, anomalías, hashes y un comité de gobernanza.' },
        { type: 'question', prompt: 'Elige dos distinciones conceptuales de la clase y explica por qué es peligroso confundirlas.', answer: 'Por ejemplo, integridad frente a veracidad: un hash prueba que un dato no cambió, no que sea verdadero, así que confundirlos da una falsa confianza en registros falsos. O anomalía frente a error: corregir una anomalía legítima destruye datos válidos. Otras: data drift frente a concept drift, y accuracy de clasificación frente a exactitud de calidad.' },
        { type: 'question', prompt: '¿Qué conexión hay entre la Clase 03 y los indicadores de monitoreo de la Clase 05?', answer: 'La Clase 03 definió dimensiones, reglas, indicadores y umbrales para controlar la calidad de un lote. En la Clase 05 los mismos principios se aplican de forma continua sobre la entrada de un modelo: tasa de nulos como indicador de completitud, rangos como reglas de validez y PSI y KS como indicadores de distribución, con umbrales como criterio operativo.' },
        { type: 'references', items: [
            { label: 'Clases 01 a 05 del curso (ampliaciones, guías de repaso y apoyo y laboratorios)' },
            { label: 'Página de repaso global del curso (repaso.html)' },
            { label: 'Calendario del curso (curso.js): entrega de la Actividad 2.1 el 19 de enero de 2027; cuestionario final del 20 al 22 de enero de 2027 (10 %)' }
          ] }
      ]
    }
  },

  /* ---- 22 */
  'cierre': {
    kind: 'academic',
    context: 'Cierre de la Clase 05 y del curso: siete ideas centrales con la cifra que las ilustra, un recordatorio de las precisiones conceptuales y los siguientes pasos hacia la entrega de la Actividad 2.1 y el cuestionario final.',
    concepts: ['calidad-datos-ml', 'anomalia', 'funcion-hash', 'data-drift', 'concept-drift', 'fuga-informacion', 'gobernanza-datos'],
    guide: { section: '08. Actividad 2.1, AF2 y repaso de las cinco clases' },
    sections: {
      fundamentos: [
        { type: 'table', caption: 'Ideas centrales y la cifra que las ilustra', headers: ['Idea', 'Cifra del caso'], rows: [
            ['La accuracy puede esconder un daño real', 'E3: accuracy 0,700 frente a 0,715, pero recall de 0,328 a 0,141'],
            ['«Sin efecto observable» no es «sin riesgo»', 'E1: 5 de 400 predicciones cambian; E1r no mejora (recall 0,250)'],
            ['El F1 solo no basta', 'I3: F1 de 0,424 a 0,474 con accuracy 0,517'],
            ['Una alerta no es un error confirmado', 'Isolation Forest, c = 0,08: 10 legítimas señaladas entre 21 alertas'],
            ['Un hash prueba integridad, no veracidad ni resistencia al reencadenamiento', 'Reencadenamiento: válida internamente (sí), anclaje coincide (no)'],
            ['Data drift no implica degradación; concept drift puede ocurrir sin alerta de datos', 'W2: PSI de consumo 0,700 sin degradación; W4: caída de F1 0,137 con PSI 0,038'],
            ['Una mejora espectacular puede ser una fuga', 'E7: accuracy 0,892 con una variable que llega del futuro']
          ] },
        { type: 'callout', tone: 'tip', title: 'Para llevarse', text: 'Mide con varias métricas y con una regla de lectura; distingue la alerta del error y la integridad de la veracidad; vigila los datos de entrada y el rendimiento por separado; y registra cada decisión con su responsable y su evidencia. La tecnología, sea IA o Blockchain, fortalece una estrategia de gobernanza pero no la reemplaza.' }
      ],
      aplicacion: [
        { type: 'p', text: 'Para cerrar, conviene repasar los límites que la clase declaró. Los resultados de scikit-learn y de Isolation Forest son precalculados y proceden de datos sintéticos de un operador ficticio; los umbrales de PSI son un criterio operativo (convención) y no una norma; una cadena local de hashes no es una blockchain distribuida y la inmutabilidad es práctica y depende de supuestos; y la accuracy de clasificación no es la exactitud de calidad de la Clase 03.' },
        { type: 'list', items: [
            '**Antes del 19 de enero de 2027:** completa los pasos pendientes de la Actividad 2.1 (en particular el paso 9, con la tecnología elegida, y el paso 10 con las evidencias) y revisa el ítem 11 de criterios técnicos.',
            '**Del 20 al 22 de enero de 2027:** cuestionario final (10 %), según el calendario del curso. Usa el banco formativo y la página de repaso global para practicar; no reproducen preguntas oficiales.',
            '**Acción Formativa 2:** foro sin incidencia en la calificación; úsalo para argumentar con rigor.',
            '**Uso de IA en tus trabajos:** declara de forma transparente qué herramientas usaste y en qué grado (Ruta de aprendizaje general, p. 11).'
          ] }
      ],
      repaso: [
        { type: 'question', prompt: 'De las siete ideas centrales, elige una y explica con su cifra por qué es importante.', answer: 'Por ejemplo, la idea de que la accuracy puede esconder un daño: en E3 la accuracy cambia muy poco, pero el recall cae de 0,328 a 0,141, es decir, el modelo deja de detectar a la mayoría de los clientes que abandonan. Una sola métrica no basta para vigilar un modelo.' },
        { type: 'question', prompt: '¿Por qué el reencadenamiento es el caso que justifica un anclaje externo?', answer: 'Porque tras reencadenar la cadena es válida internamente y la verificación de hashes no detecta nada. Solo un valor de referencia guardado fuera del control de quien reescribe, el anclaje, permite descubrir que el registro cambió.' },
        { type: 'question', prompt: '¿Qué precisiones conceptuales debes recordar al hablar de IA y Blockchain en la Actividad 2.1?', answer: 'Que una alerta de IA no es un error confirmado y requiere supervisión humana; que un hash prueba integridad frente a un valor previo y no veracidad; que una cadena local no es una blockchain distribuida; y que la inmutabilidad de una blockchain es práctica y depende de supuestos.' },
        { type: 'references', items: [
            { label: 'Elaboración didáctica: cifras de los experimentos, el monitoreo, los detectores y la cadena (tests/fixtures/c05/expected.json)' },
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 71–90 (2.6 Temas avanzados)' },
            { label: 'Actividad 2.1 (pp. 2–8), Acción Formativa 2 (pp. 2–4) y Ruta de aprendizaje general (pp. 8–11)' }
          ] }
      ]
    }
  },

  /* ---- 23 */
  'recursos': {
    kind: 'administrative',
    context: 'Cómo usar la guía de repaso y apoyo, el notebook de calidad para ML, anomalías y trazabilidad, los recursos complementarios, el repaso global y la documentación oficial de scikit-learn y hashlib.',
    concepts: ['calidad-datos-ml'],
    guide: { section: '08. Actividad 2.1, AF2 y repaso de las cinco clases' },
    sections: {
      fundamentos: [
        { type: 'table', caption: 'Materiales de la clase y su uso', headers: ['Recurso', 'Para qué sirve', 'Cómo usarlo'], rows: [
            ['Guía de repaso y apoyo (PDF)', 'Profundiza técnicas avanzadas de adquisición y gestión, calidad para Machine Learning, detección de anomalías, IA aplicada a la calidad, hashes y Blockchain, monitoreo, auditoría y una síntesis de las cinco clases', 'Estudiar un tema completo o repasar antes de la actividad'],
            ['Notebook de calidad para ML, anomalías y trazabilidad', 'Laboratorio en Python, pandas, scikit-learn y hashlib sobre datos sintéticos', 'Ejecutar las celdas en orden e interpretar cada salida; en Google Colab hace falta cuenta de Google'],
            ['Recursos complementarios de la Clase 05', 'Orientación final de la Actividad 2.1 (pasos 1 a 10, con el paso 9), Acción Formativa 2 y documentación', 'Consultar cuando necesites una orientación puntual'],
            ['Repaso global de la asignatura', 'Mapa de las cinco clases, conceptos esenciales y preguntas formativas filtrables por clase y tema', 'Repasar antes del cuestionario final'],
            ['scikit-learn: IsolationForest', 'Documentación oficial del detector, con n_estimators, contamination y random_state', 'Al aplicar un detector propio'],
            ['scikit-learn: métricas de clasificación', 'Matriz de confusión, accuracy, precision, recall y F1, incluido el tratamiento de denominadores cero', 'Al calcular métricas'],
            ['Python: hashlib', 'Funciones hash de la biblioteca estándar, incluida SHA-256', 'Al verificar integridad de archivos o registros']
          ] }
      ],
      aplicacion: [
        { type: 'list', items: [
            '**Antes de la actividad:** ejecuta el notebook y comprueba que obtienes las cifras de la clase (por ejemplo, la matriz del modelo base con accuracy 0,715 y recall 0,328), y luego aplica el procedimiento a tu propio conjunto.',
            '**Recursos externos:** verifica que el enlace siga disponible; la documentación oficial no sustituye la lectura del libro «Adquisición, gestión y gobernanza de datos».',
            '**Privacidad:** los datos de la clase son sintéticos; no subas datos personales reales a servicios externos.',
            '**Uso de IA:** si te apoyas en una herramienta de IA para estudiar o redactar, declara su uso en tus trabajos (Ruta de aprendizaje general, p. 11).'
          ] },
        { type: 'callout', tone: 'tip', title: 'Orden de uso sugerido', text: 'Primero la guía para el concepto, luego el notebook para practicar y por último la documentación oficial para resolver dudas de sintaxis.' }
      ]
    }
  },

  /* ---- 24 */
  'contingencia-fuga': {
    kind: 'academic',
    context: 'Una variable que llega del futuro: el experimento E7 añade una variable que se genera a partir del abandono, lo que produce una mejora espectacular y poco creíble. Esta ampliación explica qué es una fuga por una variable futura, cómo se detecta, por qué no es la fuga de escalado o imputación de la Clase 04 y qué hacer.',
    concepts: ['fuga-informacion', 'conjunto-prueba-referencia', 'calidad-datos-ml', 'regresion-logistica', 'degradacion-inferencia', 'variable-objetivo', 'particion-entrenamiento-prueba'],
    guide: { section: 'Contingencias' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'La mejora que no debía creerse' },
        { type: 'p', text: 'La **fuga de información** ocurre cuando el modelo usa durante el entrenamiento información que no estará disponible al predecir. En el experimento E7 se añade la variable `llamadas_retencion_30d`: las llamadas de retención que el operador hace en los 30 días posteriores a la salida del cliente. Se genera a partir de la etiqueta, y por eso la media en entrenamiento es 0,19 entre quienes se quedan y 2,61 entre quienes abandonan. Es un escenario de **Elaboración didáctica**; la fuga se define en la literatura (Kaufman et al., 2012), **Profundización**, y en la Clase 01 como concepto del curso.' },
        { type: 'table', caption: 'E7 frente a la línea base E0 (prueba de 400 filas)', headers: ['Métrica', 'E0', 'E7'], rows: [
            ['Accuracy', '0,715', '0,892'],
            ['Recall', '0,328', '0,711'],
            ['F1', '0,424', '0,809'],
            ['AUC', '0,753', '0,930'],
            ['Positivos predichos', '70', '97'],
            ['Predicciones que cambian (peor / mejor)', '—', '101 (15 / 86)']
          ] },
        { type: 'p', text: 'La accuracy sube 0,177, muy por encima de 2·EE (0,031). Es una mejora real **en el conjunto de prueba**, pero poco creíble: un modelo de abandono no pasa de una accuracy de 0,715 a 0,892 añadiendo una variable ordinaria. El coeficiente de la variable, con las demás estandarizadas, es 3,315, muy superior al de las otras variables.' },
        { type: 'callout', tone: 'error', title: 'Una mejora poco creíble es una alarma', text: 'Cuando un cambio mejora de forma espectacular un modelo que parecía modesto, la primera hipótesis no es «descubrimos algo» sino «hay una fuga». El modelo no tiene ese rendimiento en producción: allí la variable no existe en el momento de decidir.' }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import json
import pandas as pd
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score, recall_score, roc_auc_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

datos = json.load(open("dataset.json", encoding="utf-8"))
df = pd.DataFrame(datos["ml"]["clientes"], columns=datos["ml"]["columnas"])
tr, te = df[df["conjunto"] == "entrenamiento"], df[df["conjunto"] == "prueba"]
base = ["consumo_mensual", "tickets_6m", "meses_antiguedad", "pagos_tardios"]

def ajustar(variables):
    m = Pipeline([("imp", SimpleImputer(strategy="median")), ("esc", StandardScaler()),
                  ("lr", LogisticRegression(max_iter=1000, random_state=0))])
    return m.fit(tr[variables], tr["abandono"])           # el pipeline aprende solo con entrenamiento

for nombre, variables in [("E0 sin la variable", base), ("E7 con llamadas_retencion_30d", base + ["llamadas_retencion_30d"])]:
    m = ajustar(variables)
    pred, prob = m.predict(te[variables]), m.predict_proba(te[variables])[:, 1]
    print(f"{nombre:<31} acc={accuracy_score(te['abandono'], pred):.4f} recall={recall_score(te['abandono'], pred):.4f} "
          f"F1={f1_score(te['abandono'], pred):.4f} AUC={roc_auc_score(te['abandono'], prob):.4f}")
coef = {v: round(float(c), 3) for v, c in zip(base + ["llamadas_retencion_30d"], m.named_steps["lr"].coef_[0])}
print("coeficientes de E7 (variables escaladas):", coef)

# La variable existe solo DESPUÉS del desenlace: se genera a partir de la etiqueta
print("\\nllamadas_retencion_30d promedio según abandono (entrenamiento):")
print(tr.groupby("abandono")["llamadas_retencion_30d"].mean().round(2).to_string())`, explanation: 'Entrena el pipeline con y sin la variable `llamadas_retencion_30d`, con imputación y escalado ajustados solo con el entrenamiento, e imprime las métricas de prueba, los coeficientes y el promedio de la variable según el abandono. Los valores coinciden con los de la simulación.', output: `E0 sin la variable              acc=0.7150 recall=0.3281 F1=0.4242 AUC=0.7532
E7 con llamadas_retencion_30d   acc=0.8925 recall=0.7109 F1=0.8089 AUC=0.9300
coeficientes de E7 (variables escaladas): {'consumo_mensual': -0.006, 'tickets_6m': 0.131, 'meses_antiguedad': -0.58, 'pagos_tardios': 0.385, 'llamadas_retencion_30d': 3.315}

llamadas_retencion_30d promedio según abandono (entrenamiento):
abandono
0    0.19
1    2.61` },
        { type: 'h', text: 'Cómo se detecta y cómo se evita' },
        { type: 'list', items: [
            '**Mejora poco creíble:** una ganancia muy grande y repentina frente a una línea base es una señal de revisión, no de celebración.',
            '**Coeficiente o importancia dominante:** una variable que explica casi todo el modelo merece una pregunta: ¿cómo se obtiene?',
            '**Pregunta de disponibilidad temporal:** ¿existe esta variable en el momento exacto de predecir? Si se calcula con información posterior al evento que se predice, es una fuga.',
            '**Diccionario con fecha de captura:** cada variable debería documentar cuándo y cómo se obtiene. Es una aplicación de los metadatos y del linaje.',
            '**Prueba de eliminación:** retirar la variable sospechosa y comprobar que el rendimiento vuelve a un nivel creíble.'
          ] },
        { type: 'h', text: 'No es la fuga de escalado de la Clase 04' },
        { type: 'p', text: 'La Clase 04 trató la fuga en el preprocesamiento: calcular el mínimo, el máximo o la mediana con todos los datos y no solo con el entrenamiento. Con una regresión logística su efecto es pequeño: la mediana del consumo usada por el imputador de E0 es 108,275 con el entrenamiento y 108,910 con la referencia completa. Es un **error de método con efecto menor**; el pipeline de la clase ajusta imputador y escalador solo con el entrenamiento. La fuga de E7 es de otra naturaleza: la variable no debe existir al predecir.' },
        { type: 'callout', tone: 'warning', title: 'Qué hacer', text: 'Retirar la variable, reentrenar, documentar el incidente con su causa y su responsable, y revisar qué otras variables se generan después del evento. Un modelo con fuga no se despliega: en producción tendría rendimiento similar al de E0 o peor, como en los escenarios de inferencia.' }
      ],
      repaso: [
        { type: 'question', prompt: 'En E7 la accuracy pasa de 0,715 a 0,892. ¿Qué sospechas y por qué?', answer: 'Una fuga de información. La variable llamadas_retencion_30d se genera a partir del abandono: no existe en el momento de predecir. La mejora es real en la prueba pero no se reproducirá en producción, donde la variable no está disponible.' },
        { type: 'question', prompt: '¿Qué diferencia hay entre esta fuga y la fuga de escalado de la Clase 04?', answer: 'En la fuga de escalado o imputación, el preprocesamiento usa estadísticas del conjunto completo; con una regresión logística el efecto es pequeño (las medianas difieren muy poco). En la fuga por variable futura, el modelo usa información que no existe al predecir y el efecto es enorme.' },
        { type: 'question', prompt: '¿Qué preguntas ayudan a detectar una variable que llega del futuro?', answer: '¿Existe esta variable en el momento de decidir? ¿Cómo y cuándo se obtiene? ¿El rendimiento mejora de forma poco creíble con ella? ¿Su coeficiente domina el modelo? ¿Qué pasa al retirarla? Todas se responden con un diccionario de datos y la fecha de captura de cada variable.' },
        { type: 'references', items: [
            { label: 'Profundización: Kaufman, S., Rosset, S., Perlich, C. y Stitelman, O. (2012). Leakage in data mining: Formulation, detection, and avoidance. ACM Transactions on Knowledge Discovery from Data, 6(4), 15' },
            { label: 'Clase 04 del curso: variables para el modelo sin fuga (fuga de escalado y de partición)' },
            { label: 'Elaboración didáctica: experimento E7 (tests/fixtures/c05/expected.json y experimentos.json)' }
          ] }
      ]
    }
  },

  /* ---- 25 */
  'contingencia-hash': {
    kind: 'academic',
    context: 'Un hash no es una blockchain. Esta ampliación compara cuatro niveles (un hash suelto, una cadena local de hashes, una cadena con anclaje externo y una blockchain distribuida) según lo que detecta cada uno y lo que no, y muestra con código que un dato falso puede registrarse con hashes válidos.',
    concepts: ['funcion-hash', 'cadena-hashes', 'firma-digital', 'blockchain', 'consenso-distribuido', 'inmutabilidad', 'anclaje-externo', 'reencadenamiento', 'integridad-datos'],
    guide: { section: 'Contingencias' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Cuatro niveles que se confunden' },
        { type: 'table', caption: 'Qué detecta y qué no detecta cada nivel', headers: ['Nivel', 'Qué es', 'Qué detecta', 'Qué no detecta'], rows: [
            ['1 · Hash de un dato', 'Una huella SHA-256 guardada aparte', 'Que el dato cambió desde que se calculó la huella', 'Quién lo cambió ni por qué; que el dato fuera verdadero; un cambio acompañado de una huella nueva'],
            ['2 · Cadena local de hashes', 'Registros encadenados, sin red ni firma', 'Modificación, eliminación o cambio de actor en un registro intermedio', 'Reencadenamiento completo de los registros posteriores (válida internamente: sí) ni truncamiento de la cola (válida internamente: sí)'],
            ['3 · Cadena con anclaje externo', 'Nivel 2 más un par (índice, hash) fuera del control del operador', 'Reencadenamiento y truncamiento: el anclaje no coincide (no y no)', 'Que el dato fuera verdadero; que quien controla el anclaje lo cambie'],
            ['4 · Blockchain distribuida', 'Red de nodos, consenso y firmas digitales', 'Reescritura del pasado, bajo supuestos de red y mayoría honesta', 'Veracidad del dato de entrada; privacidad; la ausencia de responsables']
          ] },
        { type: 'p', text: 'Los niveles 1 a 3 son lo que la clase puede mostrar en una página. El nivel 4 añade lo que el libro atribuye a Blockchain («Adquisición, gestión y gobernanza de datos», p. 83; Tabla 9, p. 85): descentralización y verificación, con la precisión de que la inmutabilidad es práctica y depende de supuestos. La **firma digital** (Profundización) vincula un registro a una clave y permite atribuir autoría, algo que un hash por sí mismo no hace.' },
        { type: 'callout', tone: 'warning', title: 'Qué no es esta página', text: 'La cadena de la simulación es local: no hay red, consenso ni firma digital. Sirve para entender el mecanismo, no para obtener las garantías de una blockchain distribuida.' }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import hashlib, json

def canon(obj):
    return json.dumps(obj, sort_keys=True, separators=(",", ":"), ensure_ascii=False)

def sha(texto):
    return hashlib.sha256(texto.encode("utf-8")).hexdigest()

def sellar(registro, previo):          # calcula hash_contenido y hash_bloque como lo haría quien registra
    registro["hash_anterior"] = previo
    registro["hash_contenido"] = sha(canon(registro["evento"]))
    registro["hash_bloque"] = sha(canon({k: registro[k] for k in ("actor", "fecha", "hash_anterior", "hash_contenido", "indice")}))
    return registro

def verificar(registro):               # recalcula ambos hashes y compara con lo guardado
    cuerpo = {k: registro[k] for k in ("actor", "fecha", "hash_anterior", "hash_contenido", "indice")}
    return sha(canon(registro["evento"])) == registro["hash_contenido"] and sha(canon(cuerpo)) == registro["hash_bloque"]

original = json.load(open("dataset.json", encoding="utf-8"))["cadena"]["registros"][2]       # remediación del registro 3
verdadero = sellar(json.loads(json.dumps(original)), original["hash_anterior"])
falso = json.loads(json.dumps(original)); falso["evento"]["filas_afectadas"] = 0               # nadie convirtió ninguna fila
falso = sellar(falso, original["hash_anterior"])

for nombre, r in [("registro con el dato original", verdadero), ("registro con un dato falso", falso)]:
    print(f"{nombre:<30} filas_afectadas={r['evento']['filas_afectadas']:>3}  hash_contenido={r['hash_contenido'][:12]}...  verificación válida: {verificar(r)}")
print("\\nAmbos pasan la verificación: el hash prueba que el contenido no cambió desde que se selló, no que sea cierto.")`, explanation: 'Sella dos versiones del registro 3 de la cadena del caso: la original, con 387 filas afectadas, y una falsa, con 0. Ambas se verifican recalculando los hashes. La verificación no distingue lo verdadero de lo falso.', output: `registro con el dato original  filas_afectadas=387  hash_contenido=a49ec8a9b0c4...  verificación válida: True
registro con un dato falso     filas_afectadas=  0  hash_contenido=9044350c07d2...  verificación válida: True

Ambos pasan la verificación: el hash prueba que el contenido no cambió desde que se selló, no que sea cierto.` },
        { type: 'h', text: 'Cómo interpretar' },
        { type: 'list', items: [
            '**El hash prueba integridad frente a un valor previo.** Si el dato se selló falso, queda íntegro y falso.',
            '**La veracidad es un problema aguas arriba:** depende de los controles de calidad en el origen, de la verificación contra la fuente y de los responsables, no de la criptografía.',
            '**Elegir el nivel adecuado es una decisión de riesgo:** un hash por lote puede bastar para detectar corrupciones accidentales; una cadena con anclaje sirve para auditorías internas; una blockchain distribuida tiene sentido cuando varias partes no confían entre sí.'
          ] },
        { type: 'callout', tone: 'info', title: 'Relación con la Actividad 2.1', text: 'Si eliges Blockchain en el paso 9, la actividad pide explicar cómo podría fortalecer tu estrategia, incluidos sus límites; no pide implementarla. Esta contingencia sirve para recordar qué no garantiza.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿Por qué una cadena de hashes local no es una blockchain?', answer: 'Porque no tiene red de participantes independientes, consenso ni firmas digitales. Quien controla toda la cadena puede reescribirla y recalcular todos los hashes; la verificación interna no lo detecta. Una blockchain distribuida añade esos elementos para dificultar la reescritura.' },
        { type: 'question', prompt: 'Un registro falso se selló con hashes válidos. ¿Qué detectó la verificación?', answer: 'Nada: los hashes coinciden porque el contenido es el mismo que se selló. La verificación prueba integridad frente a un valor previo, no que el contenido sea cierto. La verdad se controla en el origen y con auditoría.' },
        { type: 'question', prompt: '¿Qué añade una firma digital que un hash no tiene?', answer: 'Vincula el registro a una clave, de modo que se puede atribuir la autoría y comprobar que lo firmó quien tenía la clave. Un hash por sí solo no identifica a nadie: cualquiera puede calcularlo.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 83 y Tabla 9 (p. 85) (Blockchain: registro que no puede alterarse; integridad e inmutabilidad)' },
            { label: 'Profundización: National Institute of Standards and Technology (2015). Secure Hash Standard (SHS), FIPS PUB 180-4; Nakamoto, S. (2008). Bitcoin: A peer-to-peer electronic cash system' },
            { label: 'Elaboración didáctica: niveles de integridad verificable y escalera de escenarios (tests/fixtures/c05/expected.json)' }
          ] }
      ]
    }
  }

} });
