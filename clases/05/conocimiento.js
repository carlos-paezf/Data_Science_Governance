/* Clase 05 · catálogo de conceptos nuevos (fuente única de biblioteca, glosario y búsqueda). Contrato: docs/fases/02/contratos.md §2.2 */
/* Los ejemplos usan el escenario sintético del operador ficticio de telecomunicaciones (cartera de clientes, facturación, lecturas de sensores de red y registro de decisiones):
   no hay datos reales. Ningún ejemplo cita resultados de los laboratorios (tests/fixtures/c05/experimentos.json y expected.json): las cifras que aparecen aquí son
   autocontenidas y se pueden verificar a mano. Plan: docs/fases/03d/plan-academico.md; contrato de contenido: tmp/c05/opus/contrato-contenido.md.
   Rotulado: «“Adquisición, gestión y gobernanza de datos”, p. N» solo respalda lo que el libro dice (técnicas avanzadas de adquisición y gestión, IA y Blockchain como tendencias, roles, auditoría y calidad);
   casos, cálculos, umbrales ilustrativos y la distinción entre anomalía y error son elaboración didáctica; errores de etiquetado, sesgos, Isolation Forest, z-score e IQR,
   drift, PSI, KS, hashes, firma digital y consenso son profundización de literatura externa.
   Precisiones: una anomalía no es un error confirmado; un hash prueba integridad frente a un valor previo, no veracidad; una cadena local no es una blockchain distribuida;
   la inmutabilidad es práctica y depende de supuestos; el data drift no implica degradación; los umbrales de PSI son convención; la accuracy de clasificación
   no es la dimensión de calidad «exactitud (Accuracy)» de la Clase 03; la automatización determinista no es IA. */
(function () {
  const G = {
    adq: '02. Adquisición y gestión avanzada',
    ml: '03. Calidad para Machine Learning',
    ia: '04. IA aplicada a calidad y gobernanza',
    chain: '05. Hashes, cadenas y Blockchain',
    mon: '06. Monitoreo y auditoría',
    caso: '07. Caso integrador y gobierno'
  };
  const guia = seccion => ({ label: 'Guía de repaso y apoyo, Clase 05: ' + seccion });
  const libro = pags => ({ label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, ' + pags });
  const act = pags => ({ label: 'Actividad 2.1, ' + pags });
  const ruta = pags => ({ label: 'Ruta de aprendizaje general, ' + pags });
  const DID = { label: 'Elaboración didáctica de la Clase 05 (no proviene del libro «Adquisición, gestión y gobernanza de datos»)' };
  const CHANDOLA = { label: 'Chandola, V., Banerjee, A. y Kumar, V. (2009). Anomaly detection: A survey. ACM Computing Surveys, 41(3), 15 (profundización: literatura externa)' };
  const LIU = { label: 'Liu, F. T., Ting, K. M. y Zhou, Z.-H. (2008). Isolation forest. Eighth IEEE International Conference on Data Mining, 413–422 (profundización: literatura externa)' };
  const GAMA = { label: 'Gama, J., Žliobaitė, I., Bifet, A., Pechenizkiy, M. y Bouchachia, A. (2014). A survey on concept drift adaptation. ACM Computing Surveys, 46(4), 44 (profundización: literatura externa)' };
  const RABANSER = { label: 'Rabanser, S., Günnemann, S. y Lipton, Z. (2019). Failing loudly: An empirical study of methods for detecting dataset shift. Advances in Neural Information Processing Systems, 32 (profundización: literatura externa)' };
  const SIDDIQI = { label: 'Siddiqi, N. (2006). Credit risk scorecards: Developing and implementing intelligent credit scoring. Wiley (profundización: literatura externa; origen del PSI)' };
  const BRECK = { label: 'Breck, E., Cai, S., Nielsen, E., Salib, M. y Sculley, D. (2017). The ML test score: A rubric for ML production readiness and technical debt reduction. IEEE International Conference on Big Data, 1123–1132 (profundización: literatura externa)' };
  const SCULLEY = { label: 'Sculley, D. et al. (2015). Hidden technical debt in machine learning systems. Advances in Neural Information Processing Systems, 28 (profundización: literatura externa)' };
  const SAMBASIVAN = { label: 'Sambasivan, N., Kapania, S., Highfill, H., Akrong, D., Paritosh, P. y Aroyo, L. M. (2021). «Everyone wants to do the model work, not the data work»: Data cascades in high-stakes AI. CHI 2021 (profundización: literatura externa)' };
  const MEHRABI = { label: 'Mehrabi, N., Morstatter, F., Saxena, N., Lerman, K. y Galstyan, A. (2021). A survey on bias and fairness in machine learning. ACM Computing Surveys, 54(6), 115 (profundización: literatura externa)' };
  const NORTHCUTT = { label: 'Northcutt, C., Jiang, L. y Chuang, I. (2021). Confident learning: Estimating uncertainty in dataset labels. Journal of Artificial Intelligence Research, 70, 1373–1411 (profundización: literatura externa)' };
  const NIST = { label: 'National Institute of Standards and Technology. (2015). Secure Hash Standard (SHS), FIPS PUB 180-4 (profundización: literatura externa)' };
  const HABER = { label: 'Haber, S. y Stornetta, W. S. (1991). How to time-stamp a digital document. Journal of Cryptology, 3(2), 99–111 (profundización: literatura externa)' };
  const NAKAMOTO = { label: 'Nakamoto, S. (2008). Bitcoin: A peer-to-peer electronic cash system (profundización: literatura externa)' };
  const NARAYANAN = { label: 'Narayanan, A., Bonneau, J., Felten, E., Miller, A. y Goldfeder, S. (2016). Bitcoin and cryptocurrency technologies. Princeton University Press (profundización: literatura externa)' };
  const skIsolation = { label: 'Documentación de scikit-learn: IsolationForest', href: 'https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.IsolationForest.html' };
  const skMetrics = { label: 'Documentación de scikit-learn: métricas de clasificación', href: 'https://scikit-learn.org/stable/modules/model_evaluation.html#classification-metrics' };
  const skLogit = { label: 'Documentación de scikit-learn: regresión logística', href: 'https://scikit-learn.org/stable/modules/linear_model.html#logistic-regression' };
  const pyHashlib = { label: 'Documentación de Python: hashlib', href: 'https://docs.python.org/3/library/hashlib.html' };

  AcademicRegistry.define('05', { concepts: [

    /* ---------- Adquisición y gestión avanzada ---------- */
    {
      id: 'web-scraping', name: 'Extracción de datos web (Web Scraping)', english: 'Web scraping', aliases: ['web scraping', 'scraping', 'raspado web', 'extracción web', 'extraer datos de páginas'],
      category: 'Adquisición avanzada', topic: 'avanzadas',
      definition: 'Extracción automatizada de información de páginas web mediante herramientas o scripts, para reunir datos públicos de portales, medios o instituciones.',
      explanation: 'El libro «Adquisición, gestión y gobernanza de datos» (p. 72) la presenta como una técnica avanzada de adquisición y, en su recuadro «¿Sabías qué?» (p. 76), advierte retos que deben preverse desde el diseño: la estructura HTML cambia y rompe los scripts, hay varias tablas o elementos parecidos que dificultan ubicar la fuente correcta, parte del contenido se carga con JavaScript y no está en el HTML inicial, y los datos llegan incompletos o con formatos distintos, de modo que exigen limpieza y validación posterior. También señala los aspectos éticos y legales: no todos los sitios permiten la extracción automatizada, y el analista debe revisar las políticas de uso, respetar las licencias y evitar sobrecargar los servidores. En gobernanza, lo capturado por scraping es una fuente sin contrato de datos: conviene registrar la URL, la fecha de captura y la versión del script.',
      example: 'El operador ficticio compara tarifas públicas de dos competidores ficticios. Un día el portal renombra una clase HTML y el script devuelve 0 filas sin avisar. Un control mínimo cuenta las filas esperadas, registra URL y fecha de cada captura y envía a cuarentena la corrida que no cumple el esquema.',
      related: ['adquisicion', 'fuente-datos', 'validacion-esquema', 'trazabilidad', 'proteccion-datos-personales', 'automatizacion-adquisicion'],
      slides: ['adquisicion-avanzada'], guideSection: G.adq,
      references: [guia(G.adq), libro('pp. 72 y 76 (2.6.1), ejemplo a, y Tabla 7, p. 73'), DID]
    },
    {
      id: 'integracion-api', name: 'Integración de API', english: 'API integration', aliases: ['integraciones de API', 'consumir una API', 'REST', 'GraphQL', 'API pública'],
      category: 'Adquisición avanzada', topic: 'avanzadas',
      definition: 'Obtención de datos estructurados directamente de otra aplicación mediante una interfaz de programación (API), con un contrato de petición y respuesta.',
      explanation: 'El libro (p. 73) la contrasta con el scraping: ofrece acceso directo y confiable a datos estructurados entre aplicaciones, con protocolos estándar como REST o GraphQL. El ejemplo b (pp. 76–77) enriquece datos internos con datos externos. Ser más confiable que el scraping no la hace infalible: hay que controlar la versión de la API, la paginación, los límites de uso, las credenciales y el esquema de la respuesta, y validar lo recibido antes de integrarlo. Retomar una petición debe ser seguro (idempotencia).',
      example: 'Cada noche el operador ficticio consulta una API pública de tipo de cambio para convertir facturas en dólares. La respuesta llega paginada y con un campo nuevo no anunciado; la validación de esquema lo detecta, el lote se aísla y la corrida queda registrada con su versión de la API.',
      related: ['api', 'paginacion', 'data-contract', 'validacion-esquema', 'idempotencia', 'versionado-datos', 'trazabilidad'],
      slides: ['adquisicion-avanzada'], guideSection: G.adq,
      references: [guia(G.adq), libro('p. 73 y Tabla 7 (2.6.1); ejemplo b, pp. 76–77')]
    },
    {
      id: 'data-streaming', name: 'Transmisión de datos (Data Streaming)', english: 'Data streaming', aliases: ['transmisión de datos', 'datos en tiempo real', 'flujo continuo', 'Kafka', 'procesamiento en tiempo real'],
      category: 'Adquisición avanzada', topic: 'avanzadas',
      definition: 'Técnica de adquisición que procesa de forma continua flujos de información a medida que se generan, en lugar de esperar a juntar un lote.',
      explanation: 'El libro (p. 73 y Tabla 7) la presenta como la solución principal para el monitoreo en tiempo real (Internet de las Cosas, banca digital, operaciones críticas) y menciona Apache Kafka (pp. 78 y 85). La Clase 01 ya definió el procesamiento de flujos y sus piezas: ventanas, eventos tardíos, idempotencia y latencia. Aquí se usa para una pregunta de gobernanza: en un flujo el dato no espera a ser revisado, así que los controles (validación, descarte de duplicados, cuarentena) deben ejecutarse sobre la marcha y dejar trazabilidad por ventana. Las ventanas de 5 minutos con tolerancia de 2 minutos de la simulación son una convención didáctica, no una regla del libro. Kafka y Flink solo se mencionan como profundización.',
      example: 'Los sensores de las antenas del operador ficticio emiten una lectura por minuto. La ventana de 5 minutos cierra cuando llega un evento con 2 minutos de tolerancia vencida; una lectura que llega después se informa aparte como tardía, y un identificador repetido se descarta como duplicado.',
      related: ['streaming', 'batch', 'evento', 'ventana-temporal', 'evento-tardio', 'idempotencia', 'latencia', 'cuarentena-datos'],
      slides: ['adquisicion-avanzada'], guideSection: G.adq,
      references: [guia(G.adq), libro('p. 73, Tabla 7, y pp. 78 y 85 (Kafka)'), DID]
    },
    {
      id: 'big-data', name: 'Big Data (volumen, variedad y velocidad)', english: 'Big Data', aliases: ['grandes volúmenes de datos', 'macrodatos', 'volumen variedad velocidad', 'las tres V', 'procesamiento distribuido'],
      category: 'Gestión avanzada', topic: 'avanzadas',
      definition: 'Conjunto de técnicas y tecnologías para gestionar volúmenes de información, estructurada, semiestructurada y no estructurada, que superan el alcance de los sistemas clásicos.',
      explanation: 'El libro (pp. 79–80) parte de tres desafíos centrales de la gestión contemporánea: volumen, variedad y velocidad. Describe métodos como indexación, compresión, segmentación y arquitecturas distribuidas con procesamiento paralelo (Hadoop, Spark, Flink); el ejemplo a (p. 82) distribuye transacciones en un clúster donde cada nodo procesa una parte. El glosario (p. 92) lo recoge. La escala no sustituye a la calidad: más datos con los mismos defectos solo los reproducen más rápido, así que los controles de calidad y de trazabilidad también deben escalar.',
      example: 'El operador ficticio recibe millones de registros de facturación y de eventos de red al mes, en tablas, JSON y texto de tickets. Un clúster los procesa en paralelo, pero la regla «valor no negativo» sigue aplicándose a cada partición, y cada partición deja registro de cuántas filas aceptó y rechazó.',
      related: ['datos-estructurados', 'datos-semiestructurados', 'datos-no-estructurados', 'computacion-nube', 'data-lake', 'calidad-datos', 'throughput'],
      slides: ['gestion-avanzada'], guideSection: G.adq,
      references: [guia(G.adq), libro('pp. 79–80 y Tabla 8, p. 81 (2.6.2); ejemplo a, p. 82; glosario, p. 92')]
    },
    {
      id: 'computacion-nube', name: 'Computación en la nube', english: 'Cloud computing', aliases: ['nube', 'cloud', 'multicloud', 'servicios en la nube', 'AWS Azure Google Cloud'],
      category: 'Gestión avanzada', topic: 'avanzadas',
      definition: 'Uso de almacenamiento, procesamiento y software como servicio sobre infraestructura remota, flexible y escalable, sin depender de servidores locales.',
      explanation: 'El libro (pp. 79–80) la presenta como una forma de gestión que reduce gastos operativos y mejora la colaboración entre equipos dispersos, con plataformas como Amazon AWS, Microsoft Azure y Google Cloud. La Acción Formativa 2 plantea un entorno multicloud en el que aparecen problemas de calidad, duplicidad, seguridad y trazabilidad. Desde la gobernanza, mover datos a la nube no mueve la responsabilidad: siguen siendo necesarios un propietario, una política de acceso, una clasificación y un registro de dónde está cada copia. Elaboración didáctica: la distribución de responsabilidades con el proveedor depende del contrato y del servicio.',
      example: 'El operador ficticio guarda copias de su cartera en dos nubes. Si un equipo corrige un valor en una de ellas, el linaje debe mostrar qué copia es la fuente de verdad; sin esa regla aparecen dos versiones del mismo cliente.',
      related: ['big-data', 'data-lake', 'control-acceso', 'seguridad-datos', 'fuente-verdad', 'linaje', 'data-custodian'],
      slides: ['gestion-avanzada'], guideSection: G.adq,
      references: [guia(G.adq), libro('pp. 79–80 (2.6.2)'), { label: 'Acción Formativa 2, pp. 2–3 (situación de multicloud; sin incidencia en la calificación)' }, DID]
    },
    {
      id: 'capas-data-lake', name: 'Capas lógicas del Data Lake', english: 'Data lake zones (layers)', aliases: ['capas del lago de datos', 'datos crudos procesados y listos', 'bronce plata oro', 'zonas del data lake', 'raw curated'],
      category: 'Gestión avanzada', topic: 'avanzadas',
      definition: 'Organización lógica de un Data Lake en zonas según el grado de preparación del dato: crudo, procesado y listo para análisis.',
      explanation: 'El libro establece que el Data Lake guarda los datos en su formato original (p. 80 y Tabla 8, p. 81). Las capas lógicas aparecen en el ejemplo c (p. 83), que separa los datos crudos, los procesados y los listos para ser analizados; la Tabla 8 no menciona capas. Los nombres «bronce, plata y oro», «landing» o «curated» son profundización: terminología de uso en la industria, no del libro. La razón de las capas es de gobernanza: lo crudo se conserva sin tocar como evidencia, lo procesado deja registro de las transformaciones y lo que se entrega al análisis ya pasó las puertas de calidad.',
      example: 'Un archivo de facturación del operador ficticio llega a la capa cruda tal cual; la capa procesada guarda la versión con valores homogeneizados y el registro de lo que se rechazó; la capa lista para análisis solo contiene las filas que pasaron las reglas de calidad. Si hay una disputa, se vuelve al archivo crudo.',
      related: ['data-lake', 'data-lakehouse', 'data-warehouse', 'registro-transformaciones', 'quality-gate', 'linaje', 'evidencia'],
      slides: ['gestion-avanzada'], guideSection: G.adq,
      references: [guia(G.adq), libro('p. 80, Tabla 8 (p. 81) y ejemplo c (capas lógicas), p. 83'), { label: 'Los nombres bronce, plata y oro son profundización: terminología de la industria, no del libro «Adquisición, gestión y gobernanza de datos»' }]
    },
    {
      id: 'automatizacion-adquisicion', name: 'Automatización de la adquisición', english: 'Acquisition automation', aliases: ['adquisición automatizada', 'pipeline de adquisición', 'captura automática', 'programar la extracción'],
      category: 'Adquisición avanzada', topic: 'avanzadas',
      definition: 'Ejecución programada y repetible de la captura de datos, sin intervención manual en cada corrida, con controles que dejan evidencia de lo que entró.',
      explanation: 'El libro (pp. 71–72) destaca que las técnicas avanzadas permiten reducir el error humano y acceder a datos relevantes de manera oportuna. Automatizar la captura no automatiza la responsabilidad: una tarea que corre sola también falla sola. La clase propone controles mínimos por corrida: cuántos registros entraron y cuántos se aceptaron, descarte de duplicados, cuarentena de inválidos, un hash del lote aceptado y una alerta cuando algo se desvía de lo esperado. Es automatización determinista (reglas fijas), no inteligencia artificial.',
      example: 'Una tarea nocturna del operador ficticio descarga 24 lecturas, descarta 2 duplicados, envía 2 inválidos a cuarentena y acepta 20. Guarda esa terna con la fuente y la huella del lote; si mañana llegan 3 lecturas, la alerta de volumen avisa a quien administra la fuente.',
      related: ['automatizacion-determinista', 'adquisicion', 'idempotencia', 'cuarentena-datos', 'versionado-datos', 'monitoreo-calidad', 'registro-transformaciones'],
      slides: ['adquisicion-avanzada'], guideSection: G.adq,
      references: [guia(G.adq), libro('pp. 71–72 (2.6.1)'), DID]
    },
    {
      id: 'captura-cambios-cdc', name: 'Captura de cambios de datos (CDC)', english: 'Change data capture (CDC)', aliases: ['CDC', 'change data capture', 'replicación incremental', 'captura de cambios'],
      category: 'Adquisición avanzada', topic: 'avanzadas',
      definition: 'Técnica que detecta y propaga solo las inserciones, actualizaciones y borrados ocurridos en una fuente, en lugar de copiarla completa en cada ejecución.',
      explanation: 'Es profundización: el libro «Adquisición, gestión y gobernanza de datos» no la desarrolla. Se menciona porque conecta la extracción incremental (Clase 01) con la adquisición continua: en vez de comparar tablas enteras, se leen los cambios del registro de transacciones o de marcas de modificación. Plantea retos propios de gobernanza: el orden de los cambios, los borrados, las correcciones tardías y la necesidad de poder reconstruir el estado de la fuente en una fecha. No se simula en la clase.',
      example: 'En lugar de copiar cada noche los 10 000 clientes del CRM ficticio, el operador solo lleva a su zona procesada los 37 que cambiaron durante el día. Si el CRM corrige un plan con efecto retroactivo, el cambio llega como un evento nuevo y la versión anterior se conserva.',
      related: ['extraccion-incremental', 'etl', 'versionado-datos', 'idempotencia', 'streaming', 'evento-tardio'],
      slides: ['adquisicion-avanzada'], guideSection: G.adq,
      references: [guia(G.adq), { label: 'Profundización: técnica de integración de datos de uso en la industria; el libro «Adquisición, gestión y gobernanza de datos» no la trata (no se cita fuente adicional)' }]
    },
    {
      id: 'versionado-datos', name: 'Versionado de datos', english: 'Data versioning', aliases: ['versiones de un conjunto de datos', 'versión del lote', 'huella del lote', 'snapshot de datos', 'control de versiones de datos'],
      category: 'Gestión avanzada', topic: 'avanzadas',
      definition: 'Práctica de identificar cada estado de un conjunto de datos con una versión (fecha, identificador o huella) para poder reproducir un análisis y explicar qué cambió.',
      explanation: 'Elaboración didáctica que une la trazabilidad y el linaje (Clase 01) con la reproducibilidad de un modelo: si un resultado depende de un dataset, hay que poder decir de qué versión de ese dataset, de qué esquema y de qué transformaciones provino. Una forma sencilla es guardar, por lote, la fuente, el número de registros, la fecha y una huella (hash) del contenido aceptado. La huella permite detectar que el lote cambió; no explica por qué cambió ni si el cambio es correcto.',
      example: 'El equipo del operador ficticio entrena el modelo de abandono con el lote v3 de la cartera. Cuando se corrige un grupo de clientes y nace el lote v4, el informe de calidad y el modelo indican con cuál versión se construyó cada uno; el lote v3 se conserva para reproducir el resultado anterior.',
      related: ['trazabilidad', 'linaje', 'metadatos', 'funcion-hash', 'registro-transformaciones', 'evidencia', 'particion-entrenamiento-prueba'],
      slides: ['adquisicion-avanzada', 'gestion-avanzada'], guideSection: G.adq,
      references: [guia(G.adq), libro('p. 46 (trazabilidad y linaje)'), DID]
    },

    /* ---------- Calidad para Machine Learning ---------- */
    {
      id: 'calidad-datos-ml', name: 'Calidad de datos para Machine Learning', english: 'Data quality for machine learning', aliases: ['calidad para ML', 'datos de entrenamiento de calidad', 'data-centric AI', 'garbage in garbage out', 'calidad y modelos'],
      category: 'Calidad para ML', topic: 'calidad-ml',
      definition: 'Conjunto de condiciones que deben cumplir los datos de entrenamiento, evaluación e inferencia para que un modelo aprenda y se evalúe de forma fiable.',
      explanation: 'El libro asocia la mala calidad con sesgos en modelos de ML (p. 55) y la incompletitud con ruido y errores en modelos predictivos (p. 57); la mala agregación también sesga (p. 65). Un modelo no detecta que sus datos son defectuosos: aprende lo que recibe. La calidad importa en tres momentos: al entrenar, al evaluar (el conjunto de prueba debe ser confiable y estar aislado) y al inferir (los datos nuevos deben parecerse a los de entrenamiento). Sambasivan et al. (2021) llaman cascadas de datos a los daños que se propagan desde decisiones tempranas sobre los datos. No se promete que limpiar mejore siempre el modelo: se mide.',
      example: 'El operador ficticio entrena un modelo de abandono con la cartera. Si el sistema de bajas registra tarde las cancelaciones, la variable objetivo queda mal etiquetada. Aunque el modelo se entrene sin errores, aprende una frecuencia de abandono menor que la real.',
      related: ['calidad-datos', 'aprendizaje-supervisado', 'variable-objetivo', 'ruido-datos', 'sesgo-seleccion', 'degradacion-entrenamiento', 'degradacion-inferencia'],
      slides: ['problemas-calidad-ml', 'laboratorio-calidad-ml', 'puente-clases'], guideSection: G.ml,
      references: [guia(G.ml), libro('pp. 55, 57 y 65 (calidad y modelos)'), SAMBASIVAN, SCULLEY]
    },
    {
      id: 'ruido-datos', name: 'Ruido en los datos', english: 'Noise', aliases: ['datos ruidosos', 'ruido', 'valores erróneos aleatorios', 'ruido en las variables'],
      category: 'Calidad para ML', topic: 'calidad-ml',
      definition: 'Variación o error en los valores que no corresponde a la señal que se quiere modelar y que dificulta que el modelo encuentre la relación real.',
      explanation: 'El libro (p. 57) relaciona la incompletitud con ruido y errores en los modelos predictivos. El ruido puede estar en las variables de entrada (por ejemplo, errores de medición) o en la variable objetivo (errores de etiquetado). Un poco de ruido es normal y un buen modelo lo tolera; el problema aparece cuando es sistemático o grande, porque el modelo puede aprender el ruido como si fuera patrón. Su efecto sobre un modelo concreto se mide con un experimento, no se asume.',
      example: 'En la cartera ficticia, el conteo de pagos tardíos de algunos clientes se registra con una diferencia de uno o dos pagos por un fallo de conciliación. El valor ya no refleja con exactitud el comportamiento real y la relación con el abandono se vuelve menos nítida.',
      related: ['error-medicion', 'error-etiquetado', 'calidad-datos-ml', 'exactitud-datos', 'precision-medicion', 'valores-faltantes'],
      slides: ['problemas-calidad-ml', 'laboratorio-calidad-ml'], guideSection: G.ml,
      references: [guia(G.ml), libro('p. 57'), DID]
    },
    {
      id: 'error-medicion', name: 'Error de medición', english: 'Measurement error', aliases: ['error de instrumento', 'sensor mal calibrado', 'medición imprecisa', 'error en la captura'],
      category: 'Calidad para ML', topic: 'calidad-ml',
      definition: 'Diferencia entre el valor registrado de una variable y su valor real, causada por el instrumento, la captura o la conversión.',
      explanation: 'Elaboración didáctica. Se distingue del error de etiquetado, que afecta a la variable objetivo, y se relaciona con dos dimensiones de la Clase 03: la exactitud (cercanía al valor real) y la precisión (consistencia de las mediciones repetidas). Un error sistemático (un sensor siempre desviado, una unidad mal convertida) sesga, y un error aleatorio añade ruido. Para el modelo, es un cambio en el significado de la variable: aprende con un valor que no representa el fenómeno.',
      example: 'Un sensor de una antena del operador ficticio reporta la latencia en milisegundos y, tras una actualización, en segundos. Los valores siguen siendo numéricos y pasan la validación de tipo, pero el modelo recibe cantidades mil veces menores.',
      related: ['ruido-datos', 'exactitud-datos', 'precision-medicion', 'validez-datos', 'consistencia-datos', 'degradacion-inferencia'],
      slides: ['problemas-calidad-ml', 'laboratorio-calidad-ml'], guideSection: G.ml,
      references: [guia(G.ml), DID]
    },
    {
      id: 'error-etiquetado', name: 'Error de etiquetado', english: 'Label noise', aliases: ['etiquetas incorrectas', 'label noise', 'ruido en la etiqueta', 'etiquetas ruidosas', 'confident learning'],
      category: 'Calidad para ML', topic: 'calidad-ml',
      definition: 'Etiqueta de la variable objetivo que no corresponde a la realidad del caso, por registro tardío, criterios distintos entre quienes etiquetan o fallos de captura.',
      explanation: 'Es profundización (Northcutt et al., 2021). El modelo aprende exactamente lo que dicen las etiquetas, de modo que un error sistemático en ellas produce un modelo que reproduce ese error. Si el error afecta también al conjunto de evaluación, las métricas dejan de ser fiables. Por eso la clase mantiene un conjunto de prueba de referencia intacto cuando compara experimentos. Los métodos que estiman qué etiquetas son sospechosas señalan candidatos que una persona debe revisar: no corrigen solos.',
      example: 'En el operador ficticio, algunos clientes que se dieron de baja figuran como activos porque la baja se registra semanas después. El modelo se entrena con etiquetas que subestiman el abandono; una revisión de una muestra permite corregir parte de ellas.',
      related: ['variable-objetivo', 'aprendizaje-supervisado', 'ruido-datos', 'calidad-datos-ml', 'conjunto-prueba-referencia', 'remediacion-datos'],
      slides: ['problemas-calidad-ml', 'laboratorio-calidad-ml'], guideSection: G.ml,
      references: [guia(G.ml), NORTHCUTT]
    },
    {
      id: 'sesgo-seleccion', name: 'Sesgo de selección', english: 'Selection bias', aliases: ['muestra sesgada', 'selection bias', 'filtro que excluye casos', 'sesgo en la muestra'],
      category: 'Calidad para ML', topic: 'calidad-ml',
      definition: 'Distorsión que aparece cuando el proceso con el que se eligen o conservan las filas excluye casos de forma no aleatoria.',
      explanation: 'El libro asocia la mala calidad de los datos con sesgos en modelos (p. 55) y la mala agregación con resultados sesgados (p. 65); la clasificación de los sesgos es profundización (Mehrabi et al., 2021). Un filtro que parece inocente (conservar solo clientes con más de cierta antigüedad, solo registros completos) cambia a quién describe el dataset. El modelo entrenado con esa muestra no sabe qué le falta y generaliza mal a los casos excluidos, aunque sus métricas sobre datos parecidos se vean bien.',
      example: 'El equipo del operador ficticio descarta del entrenamiento a todos los clientes con pagos tardíos «para limpiar». El modelo queda sin ver al grupo con más riesgo de abandono y, en producción, subestima justo a quienes más importan.',
      related: ['sesgo-representacion', 'calidad-datos-ml', 'completitud-datos', 'particion-entrenamiento-prueba', 'valores-faltantes', 'degradacion-entrenamiento'],
      slides: ['problemas-calidad-ml', 'laboratorio-calidad-ml'], guideSection: G.ml,
      references: [guia(G.ml), libro('pp. 55 y 65'), MEHRABI]
    },
    {
      id: 'sesgo-representacion', name: 'Sesgo de representación', english: 'Representation bias', aliases: ['grupos subrepresentados', 'representation bias', 'población no representada', 'cobertura de la muestra'],
      category: 'Calidad para ML', topic: 'calidad-ml',
      definition: 'Distorsión que aparece cuando el conjunto de datos no refleja la diversidad de la población donde se usará el modelo: algunos grupos o rangos tienen muy poca presencia.',
      explanation: 'Profundización (Mehrabi et al., 2021). Difiere del sesgo de selección en el origen: aquí el problema es la cobertura (qué grupos aparecen y con qué peso), aunque también puede resultar de un filtro. Se puede observar con estadística descriptiva por segmento antes de entrenar. Un modelo suele rendir peor en los grupos con pocos ejemplos, y una métrica global promedio puede ocultarlo. La respuesta es de gobernanza: documentar la cobertura, decidir si es aceptable para el uso previsto y, si no, recoger más datos.',
      example: 'La cartera ficticia usada para entrenar tiene pocos clientes empresariales. El modelo da probabilidades razonables para hogares, pero casi no ha visto empresas; una métrica global no lo revela, una por segmento sí.',
      related: ['sesgo-seleccion', 'segmentacion', 'estadistica-descriptiva', 'calidad-datos-ml', 'data-profiling', 'adecuacion-proposito'],
      slides: ['problemas-calidad-ml'], guideSection: G.ml,
      references: [guia(G.ml), MEHRABI]
    },
    {
      id: 'degradacion-entrenamiento', name: 'Degradación de los datos de entrenamiento', english: 'Training data degradation', aliases: ['daño en el entrenamiento', 'entrenar con datos defectuosos', 'defectos en el entrenamiento'],
      category: 'Calidad para ML', topic: 'calidad-ml',
      definition: 'Deterioro de la calidad de los datos con los que se ajusta un modelo (faltantes, ruido, etiquetas erróneas, duplicados, sesgo, integración defectuosa), que lo lleva a aprender un patrón distinto del real.',
      explanation: 'Elaboración didáctica del laboratorio de la clase: se degrada de forma controlada el entrenamiento y se evalúa siempre sobre el mismo conjunto de prueba de referencia, para atribuir el cambio al defecto y no a la prueba. Cada defecto puede producir efectos distintos (incluso ninguno), y una remediación puede mejorar, empeorar o no cambiar el resultado: se interpreta lo que sale, no lo que se esperaba. Lo contrario de la degradación en inferencia, donde el modelo ya está entrenado y es el dato nuevo el que cambia.',
      example: 'Se compara una versión del modelo de abandono entrenada con la cartera ficticia limpia contra otra entrenada con copias repetidas de un grupo de clientes. Ambas se evalúan con las mismas filas de prueba, que no se tocan.',
      related: ['degradacion-inferencia', 'conjunto-prueba-referencia', 'calidad-datos-ml', 'ruido-datos', 'duplicados', 'valores-faltantes', 'remediacion-datos'],
      slides: ['entrenamiento-inferencia', 'laboratorio-calidad-ml'], guideSection: G.ml,
      references: [guia(G.ml), DID]
    },
    {
      id: 'degradacion-inferencia', name: 'Degradación de los datos de inferencia', english: 'Inference data degradation', aliases: ['datos de producción defectuosos', 'datos nuevos con problemas', 'inferencia con datos dañados', 'cambio de unidad en producción'],
      category: 'Calidad para ML', topic: 'calidad-ml',
      definition: 'Deterioro de los datos que recibe un modelo ya entrenado para predecir (faltantes, cambios de unidad, errores de integración), sin que el modelo se haya reentrenado.',
      explanation: 'Elaboración didáctica. El modelo no cambió, pero la entrada sí: si una variable llega en otra unidad o con valores nulos, el modelo aplica sus coeficientes a cantidades distintas de las que conoció. Muchos de estos fallos no producen errores técnicos: las predicciones siguen saliendo, con números plausibles pero equivocados. Por eso se controla la calidad de la entrada con las mismas reglas que se usaron para el entrenamiento y se monitorean los indicadores de datos. Se distingue de la degradación en el entrenamiento, que daña lo aprendido.',
      example: 'Una fuente nueva del operador ficticio entrega la antigüedad del cliente en días y no en meses. El modelo calcula probabilidades igual que siempre, pero sobre valores treinta veces mayores; sin una regla de rango en la entrada nadie lo nota.',
      related: ['degradacion-entrenamiento', 'validez-datos', 'consistencia-datos', 'quality-gate', 'monitoreo-modelos', 'data-drift', 'integracion-datos'],
      slides: ['entrenamiento-inferencia', 'laboratorio-calidad-ml'], guideSection: G.ml,
      references: [guia(G.ml), DID]
    },
    {
      id: 'regresion-logistica', name: 'Regresión logística', english: 'Logistic regression', aliases: ['logistic regression', 'modelo de abandono', 'clasificador lineal', 'probabilidad de abandono', 'LogisticRegression'],
      category: 'Aprendizaje automático', topic: 'calidad-ml',
      definition: 'Modelo de clasificación supervisada que estima la probabilidad de pertenecer a la clase positiva a partir de una combinación lineal de las variables.',
      explanation: 'Elaboración didáctica: es el modelo del laboratorio por ser sencillo, rápido y cuyos coeficientes se pueden leer. Devuelve una probabilidad entre 0 y 1 y, con un umbral de decisión, una clase. Se entrena solo con el conjunto de entrenamiento; la imputación y el escalado se ajustan también ahí, dentro de un flujo (pipeline), para no usar información de la prueba. Es un modelo lineal en las variables: con relaciones muy complejas puede quedarse corto. La clase lo usa para estudiar la calidad de los datos, no para ofrecer el mejor modelo posible.',
      example: 'Para cada cliente de la cartera ficticia, el modelo calcula una probabilidad de abandono a partir de consumo, tickets, antigüedad y pagos tardíos. Con el umbral 0,5, una probabilidad de 0,62 se clasifica como «abandona» y una de 0,31 como «no abandona».',
      related: ['aprendizaje-supervisado', 'clasificacion-supervisada', 'variable-objetivo', 'umbral-decision', 'escalamiento-variables', 'imputacion', 'particion-entrenamiento-prueba'],
      slides: ['laboratorio-calidad-ml', 'entrenamiento-inferencia'], guideSection: G.ml,
      references: [guia(G.ml), skLogit, DID]
    },
    {
      id: 'umbral-decision', name: 'Umbral de decisión', english: 'Decision threshold', aliases: ['punto de corte', 'threshold', 'umbral de clasificación', 'corte de probabilidad'],
      category: 'Aprendizaje automático', topic: 'calidad-ml',
      definition: 'Valor de probabilidad a partir del cual un modelo de clasificación asigna la clase positiva.',
      explanation: 'En la clase se usa 0,5 con la regla «probabilidad mayor o igual que 0,5 es positivo». No es una propiedad del modelo sino una decisión de uso: subirlo reduce los falsos positivos y aumenta los falsos negativos, y bajarlo hace lo contrario, de modo que cambian la Precision y el recall sin cambiar el modelo. Elegirlo es una decisión de gobierno que depende del costo de cada tipo de error. Los umbrales de decisión de un modelo son distintos de los umbrales de aceptación de calidad (Clase 03) y de los umbrales de PSI.',
      example: 'El operador ficticio quiere llamar a los clientes con riesgo de abandono. Con un umbral de 0,5 llama a 200 clientes; si lo baja a 0,3 llama a más, captura más abandonos reales pero malgasta más llamadas en clientes que no se iban.',
      related: ['regresion-logistica', 'falso-positivo', 'falso-negativo', 'precision-clasificacion', 'recall-clasificacion', 'matriz-confusion', 'umbral-aceptacion'],
      slides: ['laboratorio-calidad-ml'], guideSection: G.ml,
      references: [guia(G.ml), skMetrics, DID]
    },
    {
      id: 'f1-score', name: 'F1-score', english: 'F1 score', aliases: ['F1', 'media armónica de precisión y recall', 'puntaje F1', 'F-measure'],
      category: 'Aprendizaje automático', topic: 'calidad-ml',
      definition: 'Media armónica de la Precision (de clasificación, Clase 04) y el recall de la clase positiva: F1 = 2·P·R / (P + R).',
      explanation: 'Resume en un solo número el equilibrio entre acertar cuando se predice positivo (precisión) y encontrar los positivos reales (recall). La media armónica castiga que una de las dos sea baja. Se calcula desde la matriz de confusión; si la precisión o el recall no están definidos (no hubo predicciones positivas o no hay positivos reales), F1 tampoco lo está, y conviene declararlo en lugar de forzar un cero. No usa los verdaderos negativos y no sustituye a la lectura de la matriz. No es la accuracy ni la exactitud de la Clase 03. Aquí «Precision» es la métrica de clasificación, no la «precisión» del libro (Accuracy) ni la repetibilidad de la Clase 03.',
      example: 'Matriz de confusión: vp = 30, fp = 10, fn = 20. Precisión = 30/40 = 0,75; recall = 30/50 = 0,60; F1 = 2·0,75·0,60 / (0,75 + 0,60) = 0,666667. Con vp = 30, fp = 0 y fn = 60, la precisión es 1,00 pero el recall es 0,333333 y F1 baja a 0,5.',
      related: ['precision-clasificacion', 'recall-clasificacion', 'matriz-confusion', 'accuracy-clasificacion', 'falso-positivo', 'falso-negativo', 'degradacion-modelo'],
      slides: ['laboratorio-calidad-ml', 'detector-anomalias', 'tipos-deriva'], guideSection: G.ml,
      references: [guia(G.ml), skMetrics, DID]
    },
    {
      id: 'conjunto-prueba-referencia', name: 'Conjunto de prueba de referencia', english: 'Fixed reference test set', aliases: ['prueba fija', 'conjunto de evaluación fijo', 'test set de referencia', 'prueba intacta'],
      category: 'Calidad para ML', topic: 'calidad-ml',
      definition: 'Conjunto de prueba que no se modifica entre experimentos, de modo que las diferencias de rendimiento se atribuyen a lo que cambió en el entrenamiento y no a la prueba.',
      explanation: 'Elaboración didáctica del laboratorio. Si al comparar dos modelos también cambia el conjunto con que se evalúan, no se sabe qué produjo la diferencia. La prueba de referencia debe construirse con datos de calidad conocida, estar separada del entrenamiento (sin filas comunes) y no usarse para ajustar nada. Complementa la partición entrenamiento-prueba de la Clase 04 y es el punto fijo del experimento; no garantiza que el modelo funcione en producción, donde el dato puede cambiar.',
      example: 'La cartera ficticia se divide una sola vez en filas de entrenamiento y de prueba. Los defectos se introducen en el entrenamiento, salvo en E2, que aplica ruido también a la prueba; las mismas filas de prueba, con sus etiquetas verificadas, sirven para comparar todas las versiones del modelo.',
      related: ['particion-entrenamiento-prueba', 'fuga-informacion', 'degradacion-entrenamiento', 'error-etiquetado', 'matriz-confusion', 'calidad-datos-ml'],
      slides: ['laboratorio-calidad-ml', 'contingencia-fuga'], guideSection: G.ml,
      references: [guia(G.ml), DID]
    },

    /* ---------- IA y anomalías ---------- */
    {
      id: 'deteccion-anomalias', name: 'Detección de anomalías', english: 'Anomaly detection', aliases: ['anomaly detection', 'detección de valores atípicos', 'outlier detection', 'identificar casos inusuales'],
      category: 'Detección de anomalías', topic: 'ia-gobernanza',
      definition: 'Conjunto de técnicas para encontrar observaciones que se desvían del comportamiento esperado de los datos.',
      explanation: 'El libro la menciona como técnica de la minería de datos (pp. 34–35) y como aplicación de la IA en gobernanza: identificar patrones de acceso anormales o errores a medida que surgen (p. 83), y comportamientos anómalos en el ejemplo bancario (p. 82). Chandola et al. (2009) la estudian como familia de métodos (reglas, estadística, vecindad, aislamiento). Su resultado es una alerta que pide revisión, no un veredicto: una observación puede ser inusual por un error o por un hecho legítimo. La clase compara reglas, z-score, IQR e Isolation Forest sobre eventos de facturación.',
      example: 'En un lote de 200 eventos de facturación ficticios, el detector señala 25. Tras revisarlos, una persona confirma que 9 fueron errores de captura, 10 corresponden a clientes empresariales reales o a una promoción documentada y 6 no tenían ningún hallazgo. De 25 alertas, solo 9 eran errores confirmados: una alerta no equivale a un error.',
      related: ['anomalia', 'error-confirmado', 'regla-determinista', 'z-score', 'rango-intercuartilico', 'isolation-forest', 'falso-positivo', 'supervision-humana'],
      slides: ['detector-anomalias', 'anomalia-error'], guideSection: G.ia,
      references: [guia(G.ia), libro('pp. 34–35 y pp. 82–83'), CHANDOLA]
    },
    {
      id: 'anomalia', name: 'Anomalía', english: 'Anomaly', aliases: ['observación inusual', 'valor atípico', 'outlier', 'caso inusual', 'alerta de anomalía'],
      category: 'Detección de anomalías', topic: 'ia-gobernanza',
      definition: 'Observación que se aparta del comportamiento esperado según una regla, una distribución o un modelo.',
      explanation: 'Es una propiedad respecto de una referencia, no un juicio sobre si el dato es correcto. Algunas anomalías son errores (valor negativo, unidad equivocada, consumo imposible); otras son legítimas (un cliente corporativo muy grande, el pico de una promoción documentada). Por eso una alerta de anomalía no se corrige automáticamente: se revisa y, según lo que se concluya, se corrige, se explica o se conserva. Chandola et al. (2009) distinguen anomalías puntuales, contextuales y colectivas.',
      example: 'Una factura ficticia de 4 800 000 sobre un promedio de 120 000 es una anomalía estadística. Al revisarla se encuentra que corresponde a un cliente empresarial con contrato vigente: es legítima y se conserva con una nota de explicación en el registro.',
      related: ['deteccion-anomalias', 'error-confirmado', 'regla-determinista', 'z-score', 'incidencia-calidad', 'supervision-humana'],
      slides: ['detector-anomalias', 'anomalia-error'], guideSection: G.ia,
      references: [guia(G.ia), CHANDOLA, DID]
    },
    {
      id: 'error-confirmado', name: 'Error confirmado', english: 'Confirmed error', aliases: ['error verificado', 'dato incorrecto confirmado', 'error validado', 'defecto confirmado'],
      category: 'Detección de anomalías', topic: 'ia-gobernanza',
      definition: 'Dato incorrecto cuya falla se verificó contra una regla del dominio, una fuente de referencia o la revisión de una persona responsable.',
      explanation: 'Elaboración didáctica. Marca la diferencia con la anomalía: una alerta es una sospecha; un error confirmado exige verificación. La confirmación debe quedar como evidencia (quién, cómo, contra qué fuente), porque solo entonces se justifica corregir, rechazar o poner en cuarentena el registro. Algunos errores se confirman por regla sin revisión adicional (un valor negativo en un campo que no admite negativos); otros requieren contraste con la fuente. Conecta con la incidencia, la remediación y la revalidación de la Clase 03.',
      example: 'La factura ficticia F-8841 tiene valor negativo en un campo que solo admite positivos. La regla de dominio basta para confirmarla como error: se aísla, se registra la incidencia, se corrige desde la fuente y se revalida el lote.',
      related: ['anomalia', 'regla-determinista', 'incidencia-calidad', 'remediacion-datos', 'cuarentena-datos', 'revalidacion', 'evidencia'],
      slides: ['anomalia-error', 'detector-anomalias'], guideSection: G.ia,
      references: [guia(G.ia), DID]
    },
    {
      id: 'regla-determinista', name: 'Regla determinista de dominio', english: 'Deterministic domain rule', aliases: ['regla fija', 'regla de negocio', 'validación por regla', 'condición explícita', 'rule-based'],
      category: 'Detección de anomalías', topic: 'ia-gobernanza',
      definition: 'Condición explícita y fija, definida por una persona del dominio, que siempre produce el mismo resultado para el mismo dato.',
      explanation: 'Elaboración didáctica. Es la base de las reglas de calidad (Clase 03) aplicadas como detector: «valor menor que 0», «consumo mayor que el máximo del plan», «cobro con consumo cero». Su gran virtud es que se puede explicar y auditar; su límite, que solo detecta lo que alguien previó y no aprende de los datos. Por eso es automatización determinista, no IA. Es buena para errores que se pueden enunciar y débil ante patrones nuevos o combinaciones raras de variables.',
      example: 'En la facturación ficticia: alerta si el valor es negativo, si el consumo supera el máximo del plan o si se cobra un valor alto con consumo cero. Cada alerta indica qué regla saltó; la que no estaba prevista no genera alerta.',
      related: ['regla-calidad', 'automatizacion-determinista', 'validez-datos', 'umbral-aceptacion', 'deteccion-anomalias', 'error-confirmado', 'quality-gate'],
      slides: ['detector-anomalias', 'automatizacion-supervisada'], guideSection: G.ia,
      references: [guia(G.ia), DID]
    },
    {
      id: 'z-score', name: 'Puntuación z (z-score)', english: 'z-score', aliases: ['z score', 'puntuación estándar', 'desviaciones estándar', 'valor estandarizado'],
      category: 'Detección de anomalías', topic: 'ia-gobernanza',
      definition: 'Número de desviaciones estándar que un valor se aleja de la media del lote: z = (x − media) / desviación.',
      explanation: 'Profundización: método estadístico simple de detección de anomalías (Chandola et al., 2009 sitúan los métodos estadísticos en su estudio). Una convención habitual es alertar cuando |z| supera 2, 2,5 o 3, pero son valores elegidos, no una norma. Tiene límites: supone una distribución aproximadamente simétrica, se calcula con la propia media y desviación, que los valores extremos distorsionan, y no funciona si la desviación es cero. Se aplica por variable; no ve combinaciones inusuales de dos variables.',
      example: 'Los valores de consumo del lote ficticio tienen media 100 y desviación 10. Un valor de 140 tiene z = (140 − 100)/10 = 4 y se señala con k = 3; uno de 125 tiene z = 2,5 y solo se señala si k = 2.',
      related: ['estadistica-descriptiva', 'deteccion-anomalias', 'rango-intercuartilico', 'anomalia', 'falso-positivo', 'data-profiling'],
      slides: ['detector-anomalias'], guideSection: G.ia,
      references: [guia(G.ia), CHANDOLA, DID]
    },
    {
      id: 'rango-intercuartilico', name: 'Rango intercuartílico (IQR)', english: 'Interquartile range (IQR)', aliases: ['IQR', 'cuartiles', 'regla de Tukey', 'diagrama de caja', 'límites por cuartiles'],
      category: 'Detección de anomalías', topic: 'ia-gobernanza',
      definition: 'Diferencia entre el tercer y el primer cuartil (Q3 − Q1); sirve para fijar límites de normalidad: [Q1 − k·IQR, Q3 + k·IQR].',
      explanation: 'Profundización estadística. Con k = 1,5 se obtienen los límites que usa el diagrama de caja habitual, y con k = 3 un criterio más exigente; k es una convención, no una ley. Es más robusto que el z-score porque los cuartiles casi no cambian por unos pocos valores extremos. Los cuartiles dependen del método de interpolación, y con muestras pequeñas los límites son inestables. Como el z-score, mira una variable cada vez.',
      example: 'En un lote ficticio, Q1 = 90 y Q3 = 110, así que IQR = 20. Con k = 1,5, el límite inferior es 90 − 30 = 60 y el superior es 110 + 30 = 140. Un valor de 150 queda fuera y se señala como candidato a revisión.',
      related: ['estadistica-descriptiva', 'z-score', 'deteccion-anomalias', 'anomalia', 'data-profiling', 'falso-positivo'],
      slides: ['detector-anomalias'], guideSection: G.ia,
      references: [guia(G.ia), CHANDOLA, DID]
    },
    {
      id: 'isolation-forest', name: 'Isolation Forest', english: 'Isolation Forest', aliases: ['bosque de aislamiento', 'iForest', 'IsolationForest', 'aislamiento de anomalías'],
      category: 'Detección de anomalías', topic: 'ia-gobernanza',
      definition: 'Método no supervisado que aísla cada observación con particiones aleatorias de las variables: las anomalías se aíslan con menos particiones que los casos comunes.',
      explanation: 'Profundización (Liu, Ting y Zhou, 2008). Construye muchos árboles con cortes aleatorios; la longitud promedio del camino hasta aislar un punto da una puntuación de anomalía. Detecta valores extremos y combinaciones inusuales de varias variables, que z-score e IQR no ven. En scikit-learn el parámetro contamination fija la proporción de puntos que se señalan, así que la cantidad de alertas es una decisión del usuario, no un descubrimiento. En la clase sus resultados son precalculados con scikit-learn y se declaran como tales; no se entrena en vivo. Sigue siendo una señal de revisión, no una confirmación de error.',
      example: 'En los eventos ficticios de facturación se entrena con valor y consumo. Un cobro alto con consumo cero queda aislado en pocas particiones aunque cada variable, por separado, tenga valores corrientes en otros eventos.',
      related: ['deteccion-anomalias', 'anomalia', 'z-score', 'rango-intercuartilico', 'falso-positivo', 'ia-gobernanza', 'supervision-humana'],
      slides: ['detector-anomalias'], guideSection: G.ia,
      references: [guia(G.ia), LIU, skIsolation]
    },
    {
      id: 'falso-positivo', name: 'Falso positivo', english: 'False positive', aliases: ['falsa alarma', 'false positive', 'alerta injustificada', 'FP'],
      category: 'Detección de anomalías', topic: 'ia-gobernanza',
      definition: 'Caso que el método señala como positivo (por ejemplo, alerta de error) y que en la referencia verificada no lo es.',
      explanation: 'Es el contador fp de la matriz de confusión. En un detector, un falso positivo cuesta tiempo de revisión y, si abundan, genera fatiga: las personas dejan de atender las alertas. Reducirlos con umbrales más exigentes suele aumentar los falsos negativos. Qué se cuenta como falso positivo depende de qué se llama positivo: si el positivo es «error confirmado», una anomalía legítima señalada es un falso positivo para ese objetivo, aunque sea una anomalía real.',
      example: 'El detector señala 25 eventos ficticios; 9 son errores confirmados y 16 no lo son (10 legítimos y 6 sin hallazgo). Si el objetivo es encontrar errores, hay 16 falsos positivos; la Precision (de clasificación) del detector es 9/25 = 0,36.',
      related: ['falso-negativo', 'matriz-confusion', 'precision-clasificacion', 'deteccion-anomalias', 'anomalia', 'supervision-humana'],
      slides: ['detector-anomalias', 'anomalia-error'], guideSection: G.ia,
      references: [guia(G.ia), skMetrics, DID]
    },
    {
      id: 'falso-negativo', name: 'Falso negativo', english: 'False negative', aliases: ['caso no detectado', 'false negative', 'omisión del detector', 'FN'],
      category: 'Detección de anomalías', topic: 'ia-gobernanza',
      definition: 'Caso positivo en la referencia verificada que el método no señaló.',
      explanation: 'Es el contador fn de la matriz de confusión y reduce el recall. En calidad y gobernanza suele ser el error más caro porque el defecto pasa sin que nadie lo sepa. Una regla determinista tiene falsos negativos ante lo que no previó; un modelo, ante patrones distintos de los que conoció. Como la referencia solo se conoce en un laboratorio, en la práctica se estima con auditorías por muestreo.',
      example: 'Un lote ficticio contiene 12 errores confirmados y el detector captura 9. Hay 3 falsos negativos y el recall es 9/12 = 0,75. Esos 3 errores pasaron sin alerta hasta que una auditoría por muestreo los encontró.',
      related: ['falso-positivo', 'matriz-confusion', 'recall-clasificacion', 'deteccion-anomalias', 'auditoria-datos', 'monitoreo-calidad'],
      slides: ['detector-anomalias', 'anomalia-error'], guideSection: G.ia,
      references: [guia(G.ia), skMetrics, DID]
    },
    {
      id: 'automatizacion-determinista', name: 'Automatización determinista', english: 'Deterministic automation', aliases: ['automatización por reglas', 'reglas automáticas', 'RPA', 'automatización sin IA', 'rule-based automation'],
      category: 'Inteligencia artificial', topic: 'ia-gobernanza',
      definition: 'Ejecución automática de reglas fijas escritas por personas: ante la misma entrada produce siempre la misma salida y no aprende de los datos.',
      explanation: 'Elaboración didáctica que se separa de la IA (modelos que aprenden patrones de datos). La automatización determinista es predecible, explicable y fácil de auditar, pero solo cubre lo que se programó. La IA puede captar patrones no previstos, pero introduce incertidumbre, requiere datos de calidad y se puede degradar con el tiempo. Ambas requieren responsables, evidencia y supervisión; llamar «IA» a un conjunto de reglas confunde sobre qué riesgos hay que gestionar.',
      example: 'Rechazar toda factura ficticia con valor negativo es automatización determinista. Entrenar un modelo con facturas históricas para que señale las que parecen raras es IA; el primer control no cambia si cambian los datos, el segundo sí.',
      related: ['regla-determinista', 'ia-gobernanza', 'supervision-humana', 'automatizacion-adquisicion', 'quality-gate', 'regla-calidad'],
      slides: ['automatizacion-supervisada', 'detector-anomalias'], guideSection: G.ia,
      references: [guia(G.ia), DID]
    },
    {
      id: 'ia-gobernanza', name: 'Inteligencia artificial aplicada a la gobernanza', english: 'AI in data governance', aliases: ['IA y gobernanza', 'IA para validación', 'machine learning en gobernanza', 'gobernanza inteligente', 'IA en calidad de datos'],
      category: 'Inteligencia artificial', topic: 'ia-gobernanza',
      definition: 'Uso de modelos de aprendizaje automático para apoyar la validación, la clasificación y la detección de inconsistencias o patrones anormales en los datos.',
      explanation: 'El libro (p. 83) presenta la IA como tendencia emergente de la gobernanza: automatiza clasificación, validación y detección de inconsistencias, e identifica patrones de acceso anormales o errores a medida que surgen; la Tabla 9 (p. 85) y el caso 3 (pp. 89–90) la combinan con Blockchain, y afirman que la IA «automatiza» la validación. La necesidad de supervisión humana es criterio didáctico de la clase, no una cita del libro: un modelo produce señales con error, requiere datos de calidad, se degrada y debe tener responsables y registro de decisiones. En el paso 9 de la Actividad 2.1 se pide explicar cómo una tecnología emergente podría fortalecer la estrategia; no se exige implementarla.',
      example: 'El operador ficticio usa un modelo que señala eventos de facturación sospechosos. El comité define quién revisa las alertas, qué evidencia se guarda y cada cuánto se revisa el modelo; sin eso, el detector es una caja que decide sin responsable.',
      related: ['automatizacion-determinista', 'deteccion-anomalias', 'clasificacion-incidencias', 'supervision-humana', 'uso-transparente-ia', 'monitoreo-modelos', 'gobernanza-datos'],
      slides: ['automatizacion-supervisada', 'actividad-21'], guideSection: G.ia,
      references: [guia(G.ia), libro('pp. 83 y 85 (Tabla 9); caso 3, pp. 89–90'), act('pp. 4–5 (paso 9)'), DID]
    },
    {
      id: 'clasificacion-incidencias', name: 'Clasificación de incidencias de calidad', english: 'Quality incident classification', aliases: ['triaje de alertas', 'clasificar incidencias', 'priorización de incidencias', 'categorización de alertas'],
      category: 'Inteligencia artificial', topic: 'ia-gobernanza',
      definition: 'Asignación de una categoría y una prioridad a cada alerta o incidencia (tipo de defecto, severidad, responsable) para ordenar su atención.',
      explanation: 'El libro (p. 83) cita la clasificación entre los procesos que la IA puede automatizar. Se puede hacer con reglas (por regla violada o fuente) o con un modelo entrenado con incidencias pasadas. Una clasificación automática propone; quien asume la incidencia confirma, sobre todo si hay impacto sobre decisiones o personas. Registrar la categoría propuesta y la final permite medir cuánto acierta la clasificación y detectar cuándo se desvía.',
      example: 'Llegan tres alertas del operador ficticio: valor negativo, pico de consumo y cliente sin plan. La clasificación propone «error de captura, alta», «posible legítimo, media» y «integridad referencial, media», y las asigna al steward correspondiente, que confirma o cambia cada propuesta.',
      related: ['incidencia-calidad', 'anomalia', 'error-confirmado', 'ia-gobernanza', 'data-steward', 'criticidad-regla', 'supervision-humana'],
      slides: ['automatizacion-supervisada', 'anomalia-error'], guideSection: G.ia,
      references: [guia(G.ia), libro('p. 83'), DID]
    },
    {
      id: 'supervision-humana', name: 'Supervisión humana', english: 'Human oversight', aliases: ['humano en el circuito', 'human in the loop', 'revisión humana', 'control humano', 'aprobación humana'],
      category: 'Inteligencia artificial', topic: 'ia-gobernanza',
      definition: 'Participación de una persona responsable que revisa, confirma o rechaza lo que propone un sistema automático, y deja registro de su decisión.',
      explanation: 'Criterio didáctico de la clase; el libro dice que la IA automatiza la validación (p. 90) pero no desarrolla este control. La supervisión humana no significa revisar todo: significa decidir en qué puntos una persona debe intervenir (alto impacto, baja confianza, casos nuevos), con criterios y autoridad definidos. Sin ella, una alerta se confunde con una conclusión. Con ella mal diseñada aparece la fatiga de alertas. Conecta con los roles de la Clase 02 (propietario y administrador de datos) y con el registro de decisiones.',
      example: 'El detector del operador ficticio propone aislar 25 eventos. El administrador de datos revisa los 5 de mayor puntaje y los de clientes empresariales, confirma 3 errores, explica 2 legítimos y deja la decisión registrada con fecha y evidencia.',
      related: ['ia-gobernanza', 'automatizacion-determinista', 'data-steward', 'data-owner', 'registro-decisiones', 'decision-autorizada', 'falso-positivo'],
      slides: ['automatizacion-supervisada', 'anomalia-error'], guideSection: G.ia,
      references: [guia(G.ia), libro('pp. 41 y 44 (roles) y p. 90'), DID]
    },
    {
      id: 'uso-transparente-ia', name: 'Uso transparente de la IA en los trabajos', english: 'Transparent use of AI', aliases: ['política de uso de IA', 'declarar el uso de IA', 'IA como apoyo', 'honestidad académica con IA'],
      category: 'Inteligencia artificial', topic: 'ia-gobernanza',
      definition: 'Obligación de indicar de forma transparente qué herramientas de IA se usaron en un trabajo y con qué grado, sin sustituir el análisis propio.',
      explanation: 'La Ruta de aprendizaje general (p. 11) exige indicar el grado de utilización y especificar cuáles herramientas se emplearon, tanto en la generación como en la modificación o asistencia de redacción, comentarios u otra parte del trabajo. Establece que los trabajos deben reflejar principalmente el esfuerzo personal, que la IA es complementaria y que su uso para producir o complementar el trabajo sin cumplir esa política se considera una falta que afecta la calificación. Aplica a la Acción Formativa 2 y a la Actividad 2.1. Es una política de la asignatura, no una opinión de la clase.',
      example: 'Al entregar su documento, una persona incluye una nota que dice qué herramienta de IA usó, para qué parte (por ejemplo, revisar la redacción de un párrafo) y que el análisis y las decisiones son propios.',
      related: ['ia-gobernanza', 'supervision-humana', 'evidencia', 'politica-datos'],
      slides: ['accion-formativa-2', 'actividad-21', 'automatizacion-supervisada'], guideSection: G.ia,
      references: [guia(G.ia), ruta('p. 11 (uso de herramientas de IA)')]
    },

    /* ---------- Integridad verificable ---------- */
    {
      id: 'funcion-hash', name: 'Función hash criptográfica', english: 'Cryptographic hash function', aliases: ['hash', 'huella digital de un dato', 'resumen criptográfico', 'digest', 'checksum criptográfico'],
      category: 'Integridad verificable', topic: 'blockchain',
      definition: 'Función que transforma cualquier dato en una huella de longitud fija, de modo que un cambio mínimo en el dato cambia la huella por completo.',
      explanation: 'Profundización (FIPS 180-4). Una buena función hash es determinista, resistente a hallar dos entradas con la misma huella y no reversible en la práctica. Sirve para comprobar integridad: si el hash recalculado coincide con un valor guardado antes, el dato no cambió desde entonces. No prueba que el dato sea verdadero (un dato falso tiene hash), ni quién lo creó, ni cuándo; un hash guardado en el mismo lugar que el dato tampoco protege contra quien pueda cambiar ambos. Python lo ofrece en hashlib.',
      example: 'El operador ficticio guarda la huella del archivo de facturación de enero. Meses después recalcula el hash: si coincide, el archivo es el mismo; si difiere en un solo carácter, el archivo cambió. La coincidencia no demuestra que las facturas fueran correctas.',
      related: ['sha-256', 'integridad-datos', 'cadena-hashes', 'versionado-datos', 'evidencia', 'firma-digital', 'trazabilidad'],
      slides: ['cadena-hashes', 'contingencia-hash'], guideSection: G.chain,
      references: [guia(G.chain), NIST, pyHashlib]
    },
    {
      id: 'sha-256', name: 'SHA-256', english: 'SHA-256', aliases: ['SHA256', 'Secure Hash Algorithm 256', 'hash de 256 bits', 'hashlib sha256'],
      category: 'Integridad verificable', topic: 'blockchain',
      definition: 'Función hash de la familia SHA-2 que produce una huella de 256 bits, que se escribe como 64 caracteres hexadecimales.',
      explanation: 'Profundización: la define el estándar FIPS 180-4. Con la misma entrada siempre devuelve la misma huella. Vectores de prueba publicados permiten verificar una implementación: la huella de la cadena vacía comienza con e3b0c442 y la de «abc» con ba7816bf. Al serializar un registro para hashearlo, el formato debe ser canónico (mismo orden de claves, mismos separadores y codificación); si no, dos representaciones del mismo contenido darán huellas distintas. Para hashear contraseñas existen funciones específicas: SHA-256 a secas no es la herramienta.',
      example: 'En Python: hashlib.sha256("abc".encode("utf-8")).hexdigest() devuelve una cadena de 64 caracteres que empieza con ba7816bf. Cambiar «abc» por «abd» produce una huella totalmente distinta; no hay forma de saber que eran casi iguales.',
      related: ['funcion-hash', 'cadena-hashes', 'integridad-datos', 'versionado-datos', 'registro-auditoria'],
      slides: ['cadena-hashes'], guideSection: G.chain,
      references: [guia(G.chain), NIST, pyHashlib]
    },
    {
      id: 'cadena-hashes', name: 'Cadena de hashes', english: 'Hash chain', aliases: ['encadenamiento de registros', 'hash chain', 'cadena de bloques local', 'registro encadenado', 'hash anterior'],
      category: 'Integridad verificable', topic: 'blockchain',
      definition: 'Secuencia de registros en que cada uno incluye el hash del anterior, de modo que modificar uno rompe el enlace con los siguientes.',
      explanation: 'La idea de ligar registros por hash se remonta al sellado de tiempo de documentos digitales (Haber y Stornetta, 1991). En la clase cada registro guarda el hash de su contenido, el hash del registro anterior y el hash de su bloque; la verificación recalcula, en orden, contenido, bloque y enlace. Modificar un registro intermedio se detecta porque los hashes ya no coinciden. Una cadena local no es una blockchain distribuida: no hay red, consenso ni firma digital; quien controla todo el registro puede modificar un registro y recalcular los hashes siguientes (reencadenamiento). Solo un valor guardado fuera (anclaje externo) delata esa alteración.',
      example: 'El registro de decisiones del comité ficticio tiene 8 entradas. Si alguien cambia el contenido de la 4, la verificación falla en esa posición y las siguientes dejan de ser confiables a partir de allí. Si además recalcula todo, la cadena parece válida: solo la comparación con el último hash anclado fuera revela el cambio.',
      related: ['funcion-hash', 'sha-256', 'blockchain', 'reencadenamiento', 'anclaje-externo', 'registro-auditoria', 'integridad-datos'],
      slides: ['cadena-hashes', 'alcance-blockchain', 'contingencia-hash'], guideSection: G.chain,
      references: [guia(G.chain), HABER, NIST, DID]
    },
    {
      id: 'firma-digital', name: 'Firma digital', english: 'Digital signature', aliases: ['firma criptográfica', 'clave pública y privada', 'autenticidad del autor', 'digital signature'],
      category: 'Integridad verificable', topic: 'blockchain',
      definition: 'Mecanismo criptográfico con un par de claves que permite verificar que un mensaje o registro fue emitido por quien posee la clave privada y que no cambió después de firmarse.',
      explanation: 'Profundización (Narayanan et al., 2016). Añade lo que un hash solo no ofrece: la identidad del firmante (autenticidad) y la imposibilidad de que este niegue después su firma. Un hash puede ser recalculado por cualquiera; una firma solo puede producirla quien tiene la clave privada. La cadena de la simulación no incluye firmas; una blockchain real sí las usa. Una firma no prueba que el contenido sea verdadero, solo quién lo firmó y que no cambió. Proteger la clave privada es parte de la gobernanza.',
      example: 'Si cada decisión del comité ficticio se firmara con la clave de quien la aprobó, se podría comprobar quién la emitió. Un atacante que reencadene los hashes no puede producir las firmas, a menos que posea las claves.',
      related: ['funcion-hash', 'blockchain', 'cadena-hashes', 'decision-autorizada', 'seguridad-datos', 'control-acceso'],
      slides: ['alcance-blockchain', 'contingencia-hash'], guideSection: G.chain,
      references: [guia(G.chain), NARAYANAN]
    },
    {
      id: 'blockchain', name: 'Blockchain (cadena de bloques)', english: 'Blockchain', aliases: ['cadena de bloques', 'registro distribuido', 'ledger distribuido', 'DLT', 'tecnología blockchain'],
      category: 'Integridad verificable', topic: 'blockchain',
      definition: 'Registro distribuido de datos organizado en bloques encadenados por hash y mantenido por una red de participantes que acuerdan su contenido mediante un mecanismo de consenso.',
      explanation: 'El libro la presenta como tendencia emergente (p. 83): una forma descentralizada de gestionar y registrar datos que «nunca puede ser alterada», transparente y verificable, cuyos bloques encadenados y protegidos criptográficamente permiten rastrear cada transacción o modificación (p. 84); la Tabla 9 (p. 85) habla de integridad e inmutabilidad y el glosario (p. 92) la define. La clase conserva esa idea y la precisa: lo que ofrece depende de que sea distribuida, de su consenso y de sus supuestos. Garantiza que un registro ya aceptado es costoso de alterar sin que se note; no garantiza que lo registrado sea verdadero, ni resuelve la calidad del dato de origen. Para el paso 9 de la Actividad 2.1 es una de las dos tecnologías posibles; no se exige implementarla.',
      example: 'Un consorcio de operadores ficticios registra en una red compartida el hash de cada lote de portabilidad numérica. Ninguno puede cambiar su propio registro sin que los demás lo noten; pero si un operador carga un dato incorrecto, queda registrado igualmente, con su huella.',
      related: ['cadena-hashes', 'funcion-hash', 'consenso-distribuido', 'inmutabilidad', 'firma-digital', 'anclaje-externo', 'trazabilidad'],
      slides: ['alcance-blockchain', 'cadena-hashes', 'actividad-21'], guideSection: G.chain,
      references: [guia(G.chain), libro('pp. 83–85 (Figura 18, Tabla 9) y glosario, p. 92'), NAKAMOTO, NARAYANAN]
    },
    {
      id: 'consenso-distribuido', name: 'Consenso distribuido', english: 'Distributed consensus', aliases: ['mecanismo de consenso', 'proof of work', 'prueba de trabajo', 'acuerdo entre nodos', 'mayoría honesta'],
      category: 'Integridad verificable', topic: 'blockchain',
      definition: 'Procedimiento por el cual varios participantes independientes acuerdan cuál es el estado válido del registro compartido, sin una autoridad central.',
      explanation: 'Profundización (Nakamoto, 2008; Narayanan et al., 2016). En redes públicas se apoya en incentivos y en costo computacional; en redes permisionadas, en validadores conocidos. La garantía de que el registro no se reescribe depende de supuestos: que ningún actor o coalición controle la mayoría del poder o de los votos relevantes, que los participantes sean realmente independientes y que el protocolo esté bien implementado. Una cadena local en un solo servidor no tiene consenso.',
      example: 'En la red ficticia de operadores, una nueva entrada solo se acepta si la mayoría de los validadores coincide. Si tres de cinco validadores pertenecen a la misma empresa, la independencia que el consenso supone deja de existir.',
      related: ['blockchain', 'inmutabilidad', 'cadena-hashes', 'firma-digital', 'anclaje-externo', 'gobernanza-datos'],
      slides: ['alcance-blockchain'], guideSection: G.chain,
      references: [guia(G.chain), NAKAMOTO, NARAYANAN]
    },
    {
      id: 'inmutabilidad', name: 'Inmutabilidad práctica', english: 'Practical immutability', aliases: ['registro inalterable', 'no se puede alterar', 'immutability', 'a prueba de manipulación', 'tamper-evident'],
      category: 'Integridad verificable', topic: 'blockchain',
      definition: 'Propiedad de un registro cuyo contenido pasado no puede modificarse sin que se note o sin un costo prohibitivo, bajo ciertos supuestos.',
      explanation: 'El libro afirma que Blockchain es un registro que «nunca puede ser alterado» (p. 83) y que asegura integridad e inmutabilidad (Tabla 9, p. 85). La clase lo cita y lo precisa: la inmutabilidad es práctica, no absoluta, y depende de supuestos (red distribuida, consenso, mayoría honesta, anclajes externos, costo de reescritura). Distinguir entre «inalterable» y «evidencia de alteración» es lo útil: lo que se logra es que la alteración sea detectable o muy costosa. Tampoco implica veracidad del dato ni elimina las obligaciones de corrección o de supresión de datos personales.',
      example: 'Una cadena guardada solo en el servidor del operador ficticio se puede reescribir por completo y recalcular. Si el último hash se publica cada día fuera del servidor, la reescritura queda en evidencia al compararlo.',
      related: ['blockchain', 'cadena-hashes', 'anclaje-externo', 'consenso-distribuido', 'reencadenamiento', 'integridad-datos', 'proteccion-datos-personales'],
      slides: ['alcance-blockchain', 'contingencia-hash'], guideSection: G.chain,
      references: [guia(G.chain), libro('p. 83 y Tabla 9, p. 85'), NARAYANAN, DID]
    },
    {
      id: 'anclaje-externo', name: 'Anclaje externo de un hash', english: 'External anchoring', aliases: ['hash de referencia confiable', 'publicar el último hash', 'anchoring', 'sellado de tiempo', 'referencia fuera de la cadena'],
      category: 'Integridad verificable', topic: 'blockchain',
      definition: 'Práctica de guardar el hash de un registro en un lugar independiente (publicado, firmado o sellado en el tiempo) para poder detectar que la cadena se reescribió.',
      explanation: 'Se apoya en la idea de sellado de tiempo de Haber y Stornetta (1991): publicar la huella en un medio que quien manipula el registro no controla. Contra el reencadenamiento, la verificación interna de la cadena no basta; la comparación del último hash con el anclado sí. Su solidez depende de que el anclaje sea realmente independiente y de que se compare con regularidad. Un ancla guarda el estado en un momento; no prueba que el dato fuera verdadero.',
      example: 'Cada viernes, el hash del último registro de decisiones del operador ficticio se envía por correo a la auditoría y se publica en un acta firmada. Si la cadena se reescribe después, su último hash ya no coincide con el del viernes.',
      related: ['reencadenamiento', 'cadena-hashes', 'inmutabilidad', 'registro-auditoria', 'auditoria-datos', 'firma-digital'],
      slides: ['cadena-hashes', 'alcance-blockchain', 'contingencia-hash'], guideSection: G.chain,
      references: [guia(G.chain), HABER, DID]
    },
    {
      id: 'registro-auditoria', name: 'Registro de auditoría (audit trail)', english: 'Audit trail', aliases: ['bitácora de auditoría', 'audit trail', 'log de eventos', 'rastro de auditoría', 'historial de cambios'],
      category: 'Integridad verificable', topic: 'blockchain',
      definition: 'Registro cronológico de quién hizo qué, cuándo y sobre qué objeto, que permite reconstruir lo ocurrido y revisar responsabilidades.',
      explanation: 'El libro asocia la auditoría continua con políticas éticas de IA (p. 43) y la caracterización de anomalías y la auditoría de datos con la gobernanza (p. 44); la trazabilidad y el linaje se tratan en p. 46. Un buen registro incluye fecha, actor (rol), objeto y evento, y no se edita: se agregan correcciones como nuevos registros. Encadenar sus entradas con hashes añade evidencia de alteración. No sustituye al registro de transformaciones (Clase 02), que cuenta qué se hizo a los datos, ni garantiza que los eventos registrados sean completos.',
      example: 'Cada vez que el comité ficticio aprueba una excepción de calidad se agrega una entrada con índice, fecha, rol de quien aprobó y el evento. La corrección de un error no sobreescribe la entrada original: se añade otra que la referencia.',
      related: ['auditoria-datos', 'registro-decisiones', 'registro-transformaciones', 'cadena-hashes', 'trazabilidad', 'evidencia', 'data-steward'],
      slides: ['cadena-hashes', 'roles-evidencias'], guideSection: G.chain,
      references: [guia(G.chain), libro('pp. 43–44 y 46'), DID]
    },
    {
      id: 'reencadenamiento', name: 'Reencadenamiento', english: 'Re-chaining', aliases: ['recalcular la cadena', 'reescritura de la cadena', 'rechaining', 'manipulación coherente de la cadena'],
      category: 'Integridad verificable', topic: 'blockchain',
      definition: 'Ataque que modifica un registro y recalcula todos los hashes siguientes, de modo que la cadena resultante es internamente válida.',
      explanation: 'Elaboración didáctica. Muestra el límite de una cadena local: quien controla todo el registro puede dejarlo consistente consigo mismo. Para detectarlo hace falta algo que el atacante no controle: un hash anclado fuera (anclaje externo), firmas digitales con claves ajenas o réplicas independientes con consenso. La verificación interna detecta cambios descuidados; el reencadenamiento exige una verificación frente a una referencia externa.',
      example: 'Alguien cambia el contenido del registro 4 de la cadena ficticia y recalcula los registros 5 a 8. La verificación interna pasa sin errores, pero el último hash ya no coincide con el publicado la semana pasada, y la alteración se detecta.',
      related: ['cadena-hashes', 'anclaje-externo', 'inmutabilidad', 'consenso-distribuido', 'firma-digital', 'registro-auditoria'],
      slides: ['cadena-hashes', 'contingencia-hash'], guideSection: G.chain,
      references: [guia(G.chain), DID]
    },

    /* ---------- Monitoreo y gobierno ---------- */
    {
      id: 'monitoreo-modelos', name: 'Monitoreo de modelos y de datos', english: 'Model and data monitoring', aliases: ['monitoreo de ML', 'model monitoring', 'vigilancia del modelo', 'observabilidad de modelos', 'monitoreo en producción'],
      category: 'Monitoreo', topic: 'monitoreo',
      definition: 'Seguimiento continuo de las distribuciones de los datos de entrada y del rendimiento de un modelo en producción, con alertas cuando algo se desvía.',
      explanation: 'Profundización (Breck et al., 2017; Sculley et al., 2015). Amplía el monitoreo de calidad de la Clase 03 a dos señales distintas que no deben mezclarse: indicadores de datos (nulos, distribución, PSI, KS), que se calculan sin etiquetas, e indicadores de rendimiento (recall, F1), que exigen etiquetas que llegan tarde o nunca. Una alerta de datos no prueba degradación, y la ausencia de alertas de datos no garantiza que el modelo siga funcionando. Define cuándo, quién y con qué acción se responde.',
      example: 'Cada semana, el equipo del operador ficticio compara las variables de la ventana de producción con las de entrenamiento y calcula los nulos. Cuando llegan las etiquetas de abandono, un mes después, calcula también el recall y el F1 del modelo.',
      related: ['data-drift', 'concept-drift', 'degradacion-modelo', 'psi', 'estadistico-ks', 'alerta-monitoreo', 'monitoreo-calidad'],
      slides: ['monitor-deriva', 'tipos-deriva'], guideSection: G.mon,
      references: [guia(G.mon), BRECK, SCULLEY]
    },
    {
      id: 'data-drift', name: 'Cambio en la distribución de los datos (data drift)', english: 'Data drift / covariate shift', aliases: ['deriva de datos', 'data drift', 'covariate shift', 'cambio de distribución', 'drift de entrada'],
      category: 'Monitoreo', topic: 'monitoreo',
      definition: 'Cambio en la distribución de las variables de entrada de un modelo respecto de los datos con que se entrenó.',
      explanation: 'Profundización (Rabanser et al., 2019; Gama et al., 2014). Se detecta comparando distribuciones (PSI, KS, medias) y no requiere etiquetas. Que las variables cambien no implica que el modelo empeore: si la relación entre entradas y resultado sigue igual y el modelo aún cubre el rango observado, puede seguir rindiendo bien. Tampoco es un error de calidad: un cambio legítimo del negocio (una promoción, un nuevo segmento) produce drift sin que ningún dato esté mal. Sin etiquetas no se puede medir el rendimiento: hay que esperar o auditar una muestra.',
      example: 'Una campaña ficticia del operador sube un 35 % el consumo promedio de los clientes nuevos. El consumo se distribuye distinto al del entrenamiento (drift), pero nada está mal en los datos; solo con las etiquetas de abandono se sabrá si el modelo sigue acertando.',
      related: ['concept-drift', 'degradacion-modelo', 'psi', 'estadistico-ks', 'monitoreo-modelos', 'calidad-datos', 'alerta-monitoreo'],
      slides: ['monitor-deriva', 'tipos-deriva'], guideSection: G.mon,
      references: [guia(G.mon), RABANSER, GAMA]
    },
    {
      id: 'concept-drift', name: 'Cambio en la relación entre variables y resultado (concept drift)', english: 'Concept drift', aliases: ['deriva de concepto', 'concept drift', 'cambio de concepto', 'cambio en P(y|X)', 'drift de relación'],
      category: 'Monitoreo', topic: 'monitoreo',
      definition: 'Cambio en la relación entre las variables de entrada y la variable objetivo, de modo que lo que el modelo aprendió deja de describir la realidad.',
      explanation: 'Profundización (Gama et al., 2014). Puede ocurrir sin cambio en la distribución de X: las entradas se ven iguales y el modelo se degrada, porque cambió lo que significan para el resultado. Por eso los indicadores de datos (PSI, KS) no lo detectan y solo el rendimiento medido con etiquetas lo revela. La respuesta suele ser reentrenar o recalibrar, y registrar la decisión. Es la razón por la que el monitoreo de datos no basta.',
      example: 'Los clientes ficticios con muchos tickets de soporte solían abandonar más, y la empresa mejoró la atención: ahora los tickets ya no anticipan la baja. La distribución de tickets es la misma de siempre, pero el modelo falla más; solo se ve al comparar sus predicciones con las bajas reales.',
      related: ['data-drift', 'degradacion-modelo', 'monitoreo-modelos', 'variable-objetivo', 'recall-clasificacion', 'f1-score', 'psi'],
      slides: ['monitor-deriva', 'tipos-deriva'], guideSection: G.mon,
      references: [guia(G.mon), GAMA, RABANSER]
    },
    {
      id: 'degradacion-modelo', name: 'Degradación del modelo', english: 'Model degradation', aliases: ['pérdida de rendimiento', 'model decay', 'caída del rendimiento', 'modelo desactualizado'],
      category: 'Monitoreo', topic: 'monitoreo',
      definition: 'Caída medida del rendimiento de un modelo en producción respecto de su referencia, calculada con etiquetas.',
      explanation: 'Es una observación sobre métricas, no una suposición a partir de que los datos cambiaron. Exige etiquetas: sin ellas se puede sospechar, no confirmar. La clase usa el criterio operativo (convención): una caída de F1 mayor que 0,10 respecto de la referencia se considera degradación observada. Ese umbral es ilustrativo; cada organización lo fija según el costo de los errores. Puede deberse a data drift, concept drift o a un problema de calidad en la entrada; distinguir la causa decide la acción.',
      example: 'Cuando llegan las etiquetas del mes, el equipo del operador ficticio calcula F1 y lo compara con el de la prueba de referencia. Si la caída supera el criterio y el PSI de las variables es bajo, la hipótesis a investigar es un cambio de relación, no de datos.',
      related: ['data-drift', 'concept-drift', 'f1-score', 'recall-clasificacion', 'monitoreo-modelos', 'umbral-aceptacion', 'alerta-monitoreo'],
      slides: ['tipos-deriva', 'monitor-deriva'], guideSection: G.mon,
      references: [guia(G.mon), BRECK, DID]
    },
    {
      id: 'psi', name: 'Índice de estabilidad de la población (PSI)', english: 'Population Stability Index (PSI)', aliases: ['PSI', 'population stability index', 'índice de estabilidad poblacional', 'estabilidad de una variable'],
      category: 'Monitoreo', topic: 'monitoreo',
      definition: 'Medida de cuánto cambió la distribución de una variable entre una referencia y una ventana nueva: PSI = Σ (o − r)·ln(o / r) sobre intervalos.',
      explanation: 'Profundización: proviene de la analítica de riesgo crediticio (Siddiqi, 2006). Se divide el rango de la variable en intervalos (por ejemplo, deciles de la referencia), se comparan las proporciones r (referencia) y o (observada) y se suman las contribuciones. Los umbrales habituales (menos de 0,10 estable; de 0,10 a 0,25 cambio moderado; más de 0,25 cambio significativo) son una convención ilustrativa, no una norma. Depende de la elección de intervalos y exige tratar las proporciones iguales a cero. Mide cambio de distribución, no degradación del modelo.',
      example: 'Tres intervalos: referencia 0,5 / 0,3 / 0,2 y ventana 0,2 / 0,3 / 0,5. PSI = (0,2 − 0,5)·ln(0,2/0,5) + 0 + (0,5 − 0,2)·ln(0,5/0,2) = 0,274887 + 0 + 0,274887 = 0,549774: con la convención, un cambio significativo, que no dice si el modelo empeoró.',
      related: ['data-drift', 'estadistico-ks', 'monitoreo-modelos', 'alerta-monitoreo', 'umbral-aceptacion', 'concept-drift', 'estadistica-descriptiva'],
      slides: ['monitor-deriva', 'tipos-deriva'], guideSection: G.mon,
      references: [guia(G.mon), SIDDIQI, RABANSER]
    },
    {
      id: 'estadistico-ks', name: 'Estadístico de Kolmogórov-Smirnov (KS)', english: 'Kolmogorov-Smirnov statistic', aliases: ['KS', 'prueba KS', 'Kolmogorov Smirnov', 'distancia entre distribuciones acumuladas', 'KS de dos muestras'],
      category: 'Monitoreo', topic: 'monitoreo',
      definition: 'Máxima diferencia absoluta entre las funciones de distribución acumulada de dos muestras: D = máx |F_ref(x) − F_obs(x)|.',
      explanation: 'Profundización (usada en la detección de dataset shift, Rabanser et al., 2019). Va de 0 (distribuciones iguales) a 1 (separadas por completo). No requiere definir intervalos, a diferencia del PSI, y es sensible a desplazamientos en cualquier parte de la distribución. Se calcula por variable, excluye nulos y detecta cambio de distribución; no dice si el cambio importa para el modelo ni si hay degradación. Con muestras grandes, diferencias pequeñas se vuelven estadísticamente detectables aunque no sean relevantes.',
      example: 'Para el consumo ficticio, en x = 100 la distribución acumulada de la referencia vale 0,50 y la de la ventana nueva vale 0,30. Si esa es la mayor diferencia entre ambas curvas, D = 0,20.',
      related: ['psi', 'data-drift', 'monitoreo-modelos', 'estadistica-descriptiva', 'alerta-monitoreo'],
      slides: ['monitor-deriva'], guideSection: G.mon,
      references: [guia(G.mon), RABANSER]
    },
    {
      id: 'alerta-monitoreo', name: 'Alerta de monitoreo', english: 'Monitoring alert', aliases: ['alerta de datos', 'señal de monitoreo', 'disparador de revisión', 'alarma de drift'],
      category: 'Monitoreo', topic: 'monitoreo',
      definition: 'Aviso generado cuando un indicador supera un criterio operativo (nulos, PSI, caída de rendimiento) y que da inicio a una revisión.',
      explanation: 'Elaboración didáctica. Una alerta es una señal, no un diagnóstico: debe indicar qué indicador saltó, contra qué criterio y a quién notifica. La clase separa cada señal de su interpretación: alerta de datos (PSI, nulos), degradación confirmada (solo con etiquetas) y acción. Los umbrales son criterios operativos (convención) y se ajustan para no generar alertas constantes ni dejar pasar cambios relevantes. Cada alerta lleva a una acción registrada (investigar, corregir, reentrenar o aceptar).',
      example: 'Si la tasa de nulos de tickets en la ventana de producción del operador ficticio supera el criterio del 5 %, se abre una alerta de datos al administrador. Aún no se sabe si el modelo se degradó: primero se revisa la fuente.',
      related: ['monitoreo-modelos', 'psi', 'data-drift', 'degradacion-modelo', 'incidencia-calidad', 'umbral-aceptacion', 'registro-decisiones'],
      slides: ['monitor-deriva', 'tipos-deriva'], guideSection: G.mon,
      references: [guia(G.mon), DID]
    },
    {
      id: 'auditoria-datos', name: 'Auditoría de datos', english: 'Data audit', aliases: ['auditoría continua', 'revisión de datos', 'auditar la gobernanza', 'auditoría de calidad'],
      category: 'Gobernanza', topic: 'monitoreo',
      definition: 'Revisión sistemática e independiente de si los datos y los procesos que los gestionan cumplen las políticas, las reglas y las evidencias esperadas.',
      explanation: 'El libro la vincula con la gobernanza: la auditoría continua aparece junto a las políticas éticas de IA (p. 43) y la caracterización de anomalías y la auditoría de datos se mencionan al describir los roles (p. 44). Una auditoría no corrige: verifica y reporta hallazgos para que los responsables decidan. Se apoya en evidencias (registros, linaje, reportes de calidad, registro de decisiones) y en muestreo. Es lo que descubre los falsos negativos que los controles automáticos no vieron.',
      example: 'Cada trimestre, una persona independiente del operador ficticio toma una muestra de 50 registros aceptados, los contrasta con el sistema de origen y con el registro de transformaciones, y reporta cuántos no coinciden y qué regla faltó.',
      related: ['registro-auditoria', 'evidencia', 'monitoreo-calidad', 'reporte-calidad', 'falso-negativo', 'data-owner', 'comite-gobernanza'],
      slides: ['roles-evidencias', 'comite-gobernanza'], guideSection: G.mon,
      references: [guia(G.mon), libro('pp. 43–44'), DID]
    },
    {
      id: 'comite-gobernanza', name: 'Comité de gobernanza de datos', english: 'Data governance committee', aliases: ['comité de datos', 'consejo de datos', 'órgano de decisión', 'data governance council'],
      category: 'Gobernanza', topic: 'caso',
      definition: 'Instancia con autoridad que decide sobre políticas, excepciones, prioridades y riesgos de los datos, con roles definidos y decisiones registradas.',
      explanation: 'Elaboración didáctica sobre los roles del libro (propietario y administrador de datos: pp. 41 y 44) y el marco de gobernanza de la Clase 02. El comité no ejecuta controles técnicos: decide, asigna responsables, aprueba o rechaza excepciones y revisa evidencias. Sus decisiones valen si están respaldadas por evidencia, quedan registradas y las ejecuta quien tiene la autoridad para hacerlo. En la simulación se estudia el caso del operador ficticio, con estado, información faltante y verificación.',
      example: 'Ante una alerta de monitoreo del modelo de abandono, el comité ficticio revisa la evidencia, pide los datos faltantes, asigna al propietario la corrección de una fuente y al administrador la revalidación, y registra cada decisión con fecha y responsable.',
      related: ['gobernanza-datos', 'marco-gobernanza', 'data-owner', 'data-steward', 'matriz-raci', 'registro-decisiones', 'decision-autorizada'],
      slides: ['comite-gobernanza', 'roles-evidencias'], guideSection: G.caso,
      references: [guia(G.caso), libro('pp. 41 y 44'), DID]
    },
    {
      id: 'registro-decisiones', name: 'Registro de decisiones', english: 'Decision log', aliases: ['bitácora de decisiones', 'decision log', 'acta de decisiones', 'historial de decisiones'],
      category: 'Gobernanza', topic: 'caso',
      definition: 'Registro de qué se decidió, quién lo decidió, con qué evidencia, cuándo y con qué acciones asociadas.',
      explanation: 'Elaboración didáctica. Hace que una decisión sea explicable y auditable: sin registro, una corrección, una excepción o un reentrenamiento no se pueden reconstruir. Se distingue del registro de transformaciones (Clase 02), que describe qué se hizo a los datos, y del registro de auditoría, que cronología los eventos; el de decisiones recoge el porqué. Puede ser una cadena de hashes si se necesita evidencia de alteración. Cada entrada se agrega, no se reescribe.',
      example: 'Entrada ficticia 4: «Se aísla el lote de eventos por unidad equivocada; decide el comité; evidencia: reporte de calidad y muestra revisada; acción: corregir la conversión y revalidar». Si luego se cambia, se añade la entrada 5 que la menciona.',
      related: ['registro-auditoria', 'registro-transformaciones', 'evidencia', 'comite-gobernanza', 'decision-autorizada', 'trazabilidad', 'cadena-hashes'],
      slides: ['comite-gobernanza', 'roles-evidencias'], guideSection: G.caso,
      references: [guia(G.caso), DID]
    },
    {
      id: 'decision-autorizada', name: 'Decisión autorizada', english: 'Authorized decision', aliases: ['decisión con autoridad', 'quién puede decidir', 'aprobación formal', 'autoridad de decisión'],
      category: 'Gobernanza', topic: 'caso',
      definition: 'Decisión tomada por quien tiene la autoridad definida para ello (según roles y política), con la evidencia requerida y registrada.',
      explanation: 'Elaboración didáctica. Responde a «¿quién puede decidir esto?»: una alerta, un modelo o un analista pueden proponer; solo el rol con autoridad aprueba. La matriz RACI de la Clase 02 sirve para dejarlo explícito: quién es responsable de ejecutar, quién rinde cuentas, a quién se consulta. Una decisión sin autoridad, sin evidencia o sin registro no se considera gobernada. La simulación del caso integrador evalúa esas tres condiciones.',
      example: 'Una analista ficticia detecta que un grupo de facturas tiene unidad equivocada y propone corregirlas. La corrección masiva afecta cifras publicadas, así que la aprueba el propietario de los datos, con la evidencia adjunta y la entrada en el registro.',
      related: ['matriz-raci', 'data-owner', 'data-steward', 'comite-gobernanza', 'registro-decisiones', 'supervision-humana', 'evidencia'],
      slides: ['roles-evidencias', 'comite-gobernanza'], guideSection: G.caso,
      references: [guia(G.caso), libro('pp. 41 y 44'), DID]
    },
    {
      id: 'riesgo-datos', name: 'Riesgo de datos', english: 'Data risk', aliases: ['riesgo en los datos', 'riesgo de calidad', 'probabilidad e impacto', 'evaluación de riesgos de datos'],
      category: 'Gobernanza', topic: 'caso',
      definition: 'Posibilidad de que un problema de datos (calidad, seguridad, trazabilidad, sesgo o uso indebido) cause un perjuicio, valorada por su probabilidad y su impacto.',
      explanation: 'Elaboración didáctica. Permite priorizar: no todos los defectos o alertas ameritan la misma respuesta. Un defecto de baja probabilidad pero con impacto sobre decisiones de personas puede pesar más que uno frecuente y menor. Valorar el riesgo ayuda a decidir qué controles automatizar, dónde exigir supervisión humana y qué se acepta de forma explícita. La valoración es un juicio con criterios declarados, no un número exacto; debe revisarse cuando cambian los datos o el modelo.',
      example: 'En el caso ficticio, una unidad mal convertida afecta a todo un segmento de la cartera y alimenta el modelo de retención (impacto alto, probabilidad media): requiere acción inmediata. Una columna de comentarios con errores ortográficos tiene un impacto bajo y se corrige después.',
      related: ['criticidad-regla', 'incidencia-calidad', 'gobernanza-datos', 'seguridad-datos', 'comite-gobernanza', 'calidad-datos-ml', 'supervision-humana'],
      slides: ['comite-gobernanza', 'roles-evidencias'], guideSection: G.caso,
      references: [guia(G.caso), DID]
    }
  ] });
})();
