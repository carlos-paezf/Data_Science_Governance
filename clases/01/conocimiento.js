/* Clase 01 · catálogo de conceptos (fuente única de biblioteca, glosario y búsqueda). Contrato: docs/fases/02/contratos.md. Fuente académica: guia-repaso.md. */
/* Clase 01 · catálogo de conceptos. Contrato: docs/fases/02/contratos.md §2.2
   Los ejemplos marcados como ilustrativos son ficticios; no provienen del CSV real de Kaggle. */
(function () {
  const G = {
    problema: '01–03. El problema antes que la tecnología',
    dato: '04. Dato, información, conocimiento y evidencia',
    ciclo: '05. Ciclo de vida del dato',
    adq: '06. Adquisición de datos: requerimientos, fuentes y viabilidad',
    adqProf: '06. Profundización: diseñar una adquisición confiable',
    fuentes: '07. Fuentes de datos: procedencia y confiabilidad',
    formatos: '08. Estructurados, semiestructurados y no estructurados',
    mecA: '09. Mecanismos de adquisición (I): archivos y SQL',
    mecB: '09. Mecanismos de adquisición (II): APIs y eventos',
    mecProf: '09. Profundización: contratos HTTP y extracción reproducible',
    calidad: '10. Calidad por diseño y buenas prácticas',
    batch: '11. Batch, streaming y microbatch',
    sim: '12. Simulación: cómo interpretar los eventos en movimiento',
    streamProf: '11–12. Profundización: ventanas, estado y métricas de streaming',
    alm: '13. Contexto: almacenamiento y arquitectura',
    consulta: '14. Recuperar, consultar, descubrir y predecir',
    almProf: '13–14. Profundización: diseño de almacenamiento y consulta',
    telco: '15–16. Descanso y contextualización de Telco Customer Churn',
    prof: '17. Data Profiling: diagnosticar antes de transformar',
    pandas: '18. Python y Pandas: carga e inspección inicial',
    tipos: '19. Tipos físicos, tipos semánticos y variables críticas',
    diag: '17–19. Profundización: un diagnóstico sistemático en Pandas',
    labA: '20. Laboratorio interactivo (I): faltantes y conversión',
    labB: '20. Laboratorio interactivo (II): duplicados y cardinalidad',
    labC: '20. Laboratorio interactivo (III): estadísticas y distribución',
    labP: '20. Profundización: interpretación estadística de la muestra',
    cola: '24. Reserva: saturación, colas y capacidad'
  };
  const guia = seccion => ({ label: 'Guía de repaso, Clase 01: ' + seccion });
  const pandasDoc = (nombre, ruta) => ({ label: 'Documentación de Pandas: ' + nombre, href: 'https://pandas.pydata.org/docs/reference/api/' + ruta + '.html' });
  const KLEPPMANN = { label: 'Kleppmann, M. (2017). Designing Data-Intensive Applications. O\'Reilly' };
  const AKIDAU = { label: 'Akidau, T., Chernyak, S. y Lax, R. (2018). Streaming Systems. O\'Reilly' };
  const ZAHARIA = { label: 'Zaharia, M., Das, T., Li, H., Hunter, T., Shenker, S. y Stoica, I. (2013). Discretized Streams: Fault-Tolerant Streaming Computation at Scale. Proceedings of SOSP 2013' };
  const DAMA = { label: 'DAMA International (2017). DAMA-DMBOK: Data Management Body of Knowledge (2.ª ed.). Technics Publications' };
  const REIS = { label: 'Reis, J. y Housley, M. (2022). Fundamentals of Data Engineering. O\'Reilly' };

  AcademicRegistry.define('01', { concepts: [

    /* ---------- Fundamentos del dato ---------- */
    {
      id: 'dato', name: 'Dato', english: 'Data', aliases: ['datos', 'registro', 'valor', 'data point', 'observación'],
      category: 'Fundamentos', topic: 'fund',
      definition: 'Representación registrada de una observación, medición o hecho: un número, una categoría, un texto, una imagen o una señal. Por sí solo no indica qué describe ni si es correcto.',
      explanation: 'Un dato no es necesariamente verdadero: puede estar incompleto, mal medido o corresponder a un hecho ficticio. Su valor analítico depende del contexto que lo acompaña, que se registra como metadatos. Se distingue de la información porque esta exige saber qué representa, a quién pertenece y bajo qué condiciones se obtuvo. Disponer de muchos datos tampoco garantiza un modelo confiable: importan la cobertura de la población, la representatividad, la unidad de análisis y la calidad.',
      example: 'El valor `85` aislado podría ser una edad, un código o una duración. Hasta que se declara que es el cargo mensual del cliente C02 en USD, solo es un dato (ejemplo ilustrativo de la guía).',
      related: ['informacion', 'conocimiento', 'evidencia', 'metadatos'],
      slides: ['dato-evidencia'], guideSection: G.dato,
      references: [guia(G.dato), DAMA]
    },
    {
      id: 'informacion', name: 'Información', english: 'Information', aliases: ['dato con contexto', 'dato contextualizado'],
      category: 'Fundamentos', topic: 'fund',
      definition: 'Dato al que se le ha añadido contexto y significado: se sabe qué representa, a qué entidad pertenece y bajo qué condiciones se obtuvo.',
      explanation: 'El paso de dato a información lo da el contexto, que se documenta con metadatos: atributo, unidad, entidad, corte temporal y procedencia. Dos valores idénticos pueden no ser comparables si sus unidades o cortes difieren, por ejemplo 85 USD frente a 85 pesos colombianos. La información todavía no es conocimiento: describe lo que se registró, no explica por qué ocurre ni autoriza por sí sola una conclusión.',
      example: 'Con el contexto completo, `85` pasa a significar «cargo mensual (`MonthlyCharges`) del cliente C02, expresado en USD, en el mes observado, según el sistema de facturación». Ya puede compararse con los cargos de otros clientes.',
      related: ['dato', 'conocimiento', 'metadatos', 'evidencia'],
      slides: ['dato-evidencia'], guideSection: G.dato,
      references: [guia(G.dato)]
    },
    {
      id: 'conocimiento', name: 'Conocimiento', english: 'Knowledge', aliases: ['interpretación', 'hipótesis fundamentada'],
      category: 'Fundamentos', topic: 'fund',
      definition: 'Resultado de interpretar información y relacionarla con el dominio para formular conclusiones o hipótesis fundamentadas.',
      explanation: 'Se construye al contrastar información entre entidades, períodos o variables y leerla con criterio del negocio. Debe distinguirse la observación (qué se midió), la asociación (qué variables varían juntas) y la inferencia causal (qué produce qué): una asociación entre cargo y abandono puede explicarse por tipo de contrato o antigüedad. En la clase, el conocimiento se expresa como hipótesis que luego se examina con consultas, análisis exploratorio o modelos, no como verdad definitiva.',
      example: 'Tras comparar el cargo de C02 con el de otros clientes, su antigüedad y su abandono, se formula la hipótesis «los cargos altos se asocian con mayor abandono». Aún no demuestra causalidad: falta controlar contrato, antigüedad y perfil (ejemplo ilustrativo).',
      related: ['informacion', 'evidencia', 'dato'],
      slides: ['dato-evidencia', 'consulta-prediccion'], guideSection: G.dato,
      references: [guia(G.dato)]
    },
    {
      id: 'evidencia', name: 'Evidencia', english: 'Evidence', aliases: ['sustento', 'respaldo', 'soporte de una conclusión'],
      category: 'Fundamentos', topic: 'fund',
      definition: 'Información cuya procedencia, método de obtención y alcance son verificables y que permite justificar una conclusión o una decisión.',
      explanation: 'Un dato se convierte en evidencia cuando se puede mostrar de dónde viene, cómo se obtuvo, qué población y período cubre y qué reglas se le aplicaron. Por eso la evidencia incluye el registro de la consulta, el corte temporal, los conteos y los controles de aceptación, y no solo la cifra final. Es distinta de la calidad: un valor puede superar controles de formato y aun así no ser exacto. Una cifra sin denominador declarado o sin tratamiento documentado no sirve como evidencia aunque sea matemáticamente correcta.',
      example: 'La afirmación «el 40 % de los contratos mensuales abandonó» solo es evidencia si se conserva la consulta, la versión del archivo, el corte, el numerador, el denominador y los filtros aplicados. La cifra suelta no lo es (ejemplo ilustrativo).',
      related: ['dato', 'informacion', 'conocimiento', 'trazabilidad', 'calidad-datos'],
      slides: ['dato-evidencia', 'calidad', 'sintesis'], guideSection: G.dato,
      references: [guia(G.dato), guia(G.adqProf)]
    },
    {
      id: 'metadatos', name: 'Metadatos', english: 'Metadata', aliases: ['diccionario de datos', 'catálogo de datos', 'datos sobre los datos', 'data dictionary', 'data catalog'],
      category: 'Fundamentos', topic: 'fund',
      definition: 'Datos que describen a otros datos: nombre del atributo, tipo, unidad, origen, fecha de actualización, significado, restricciones, responsable o versión.',
      explanation: 'Responden preguntas distintas a las del valor: qué representa, en qué escala, a quién corresponde, cuándo es válido y de dónde viene. El diccionario de datos reúne las definiciones de los campos para que personas distintas interpreten un atributo de forma equivalente. El catálogo de datos va más allá: permite descubrir activos, conocer sus responsables, su documentación y las relaciones entre fuentes. Los metadatos se mantienen, no solo se redactan: si cambian la unidad o la versión y el diccionario no se actualiza, el contexto queda falso.',
      example: 'Para `MonthlyCharges` el diccionario registra: atributo `MonthlyCharges`, unidad USD al mes (supuesto ilustrativo), entidad cliente, corte mensual, procedencia sistema de facturación.',
      related: ['dato', 'informacion', 'tipo-fisico-semantico', 'data-contract', 'linaje'],
      slides: ['dato-evidencia', 'almacenamiento'], guideSection: G.dato,
      references: [guia(G.dato), DAMA]
    },
    {
      id: 'granularidad', name: 'Granularidad', english: 'Granularity', aliases: ['nivel de detalle', 'grano', 'grain'],
      category: 'Fundamentos', topic: 'fund',
      definition: 'Nivel de detalle que representa cada registro de un conjunto de datos, por ejemplo cliente, factura o cliente-mes.',
      explanation: 'Es una propiedad del conjunto de datos: dice qué entidad (o combinación de entidad y período) corresponde a una fila. Al unir tablas con granularidades distintas, el resultado adopta la más fina: unir clientes con facturas produce una fila por factura. Esto no es un error mientras no se cuenten esas filas como clientes. También cambia al aplanar estructuras anidadas: pasar un JSON con una lista de servicios a una fila por servicio convierte la granularidad de cliente en cliente-servicio. No debe confundirse con la unidad de análisis, que es lo que exige la pregunta de negocio.',
      example: 'Ficticio: `clientes` tiene una fila por cliente y `facturas` una por factura. Si C01 tiene tres facturas, el join devuelve tres filas de C01; contarlas como tres clientes es el error. Si C01 paga 70 y tiene dos servicios, una fila por servicio con el cargo repetido sumaría 140.',
      related: ['unidad-analisis', 'requerimiento-datos', 'duplicados', 'data-contract'],
      slides: ['problema-requisitos', 'adquisicion', 'laboratorio-perfilamiento'], guideSection: G.adqProf,
      references: [guia(G.adqProf), pandasDoc('DataFrame.duplicated', 'pandas.DataFrame.duplicated')]
    },
    {
      id: 'unidad-analisis', name: 'Unidad de análisis', english: 'Unit of analysis', aliases: ['unidad de observación', 'entidad observada', 'unit of observation'],
      category: 'Fundamentos', topic: 'fund',
      definition: 'Entidad que representa cada observación en el análisis y sobre la cual se formula la pregunta: cliente, contrato, factura o cliente-mes.',
      explanation: 'La pregunta de negocio fija la unidad: cuántos clientes abandonaron no equivale a cuántos contratos o facturas lo hicieron, porque un cliente puede tener varios contratos. También importa el período de referencia: abandonar en un mes, en un año o desde la contratación son indicadores diferentes. Si la granularidad de los datos no coincide con la unidad de análisis, hay que agregar o consolidar antes de calcular. Por eso, ante un dataset nuevo, se confirma la clave y la granularidad antes de asumir que cada fila es un cliente único.',
      example: 'En la muestra sintética de seis filas hay solo cuatro identificadores distintos (C01 a C04): una proporción de abandono calculada sobre filas habla de la muestra, no de clientes. En Telco Customer Churn debe verificarse la clave `customerID` antes de interpretar `Churn` por cliente.',
      related: ['granularidad', 'requerimiento-datos', 'fuga-informacion', 'cardinalidad'],
      slides: ['problema-requisitos', 'caso-telco'], guideSection: G.problema,
      references: [guia(G.problema), guia(G.telco)]
    },
    {
      id: 'trazabilidad', name: 'Trazabilidad', english: 'Traceability', aliases: ['procedencia', 'provenance', 'rastro de auditoría', 'registro de procedencia'],
      category: 'Fundamentos', topic: 'fund',
      definition: 'Capacidad de reconstruir el origen y el historial de un dato mediante registros de procedencia, momento de extracción, versión del esquema, reglas aplicadas e incidencias.',
      explanation: 'Se sostiene con evidencias concretas: fuente y permisos, consulta o parámetros, corte y hora de ejecución, conteos, reglas de aceptación e identificador o huella del archivo original. Permite saber si dos copias de un dato son realmente independientes: dos copias del mismo CRM comparten sus errores. La trazabilidad responde qué ocurrió y con qué registro; el linaje, en cambio, representa el recorrido y las dependencias entre conjuntos. Una huella criptográfica compara bytes entre copias, pero no certifica que los datos sean verdaderos.',
      example: 'Una extracción deja registrados: sistema de facturación v2, consulta ejecutada, corte `2026-12-01`, 1.200 filas leídas y 1.200 aceptadas (cifras ficticias), huella del archivo y responsable. Si luego el indicador no cuadra, esos registros permiten reproducir la extracción.',
      related: ['linaje', 'evidencia', 'data-contract', 'fuente-datos'],
      slides: ['calidad', 'fuentes'], guideSection: G.calidad,
      references: [guia(G.calidad), guia(G.adqProf)]
    },
    {
      id: 'linaje', name: 'Linaje de datos', english: 'Data lineage', aliases: ['data lineage', 'genealogía del dato', 'linaje', 'procedencia y transformación'],
      category: 'Fundamentos', topic: 'fund',
      definition: 'Descripción del recorrido de un dato entre sistemas y transformaciones, desde su origen hasta su uso, expresada como relaciones entre conjuntos de datos de entrada y de salida.',
      explanation: 'Ayuda a explicar de dónde sale un indicador y qué transformaciones lo afectaron, junto con los metadatos y el catálogo. Es útil para reconciliar dos reportes que difieren: se comparan los recorridos y se iguala el corte, las claves, las reglas y la versión del dataset. Se diferencia de la trazabilidad en el enfoque: el linaje es el mapa de dependencias entre activos, mientras la trazabilidad es el registro de evidencias de cada extracción o cambio. En la práctica ambos se complementan y se alimentan mutuamente.',
      example: 'Ilustrativo: el indicador «ventas por región» del tablero proviene de una tabla agregada, que se genera desde ventas depuradas, que a su vez se cargan desde el sistema transaccional. Si el tablero y el informe mensual discrepan, el linaje muestra que parten de cortes distintos.',
      related: ['trazabilidad', 'metadatos', 'ciclo-vida-dato'],
      slides: ['almacenamiento', 'consulta-prediccion'], guideSection: G.almProf,
      references: [guia(G.almProf), DAMA]
    },
    {
      id: 'ciclo-vida-dato', name: 'Ciclo de vida del dato', english: 'Data lifecycle', aliases: ['data lifecycle', 'etapas del dato', 'adquirir almacenar procesar analizar usar disponer'],
      category: 'Fundamentos', topic: 'fund',
      definition: 'Secuencia simplificada de etapas por las que pasa un dato: adquisición, almacenamiento, procesamiento, análisis, uso y disposición, atravesadas por calidad, seguridad y gobernanza.',
      explanation: 'La clase representa seis etapas, pero no es una norma universal ni un flujo estrictamente lineal: un análisis puede revelar que hace falta adquirir otra fuente o corregir una transformación, y se regresa a una etapa anterior. Calidad, seguridad y gobernanza no son etapas sino procesos transversales. La disposición no equivale siempre a borrar: incluye archivar, anonimizar o eliminar según la finalidad y las obligaciones aplicables, y conservar todo indefinidamente tampoco es una regla apropiada. Si el defecto está en el origen, conviene resolverlo allí cuando sea viable, y toda corrección posterior debe dejar evidencia.',
      example: 'Se sigue una sola venta T001: se recibe con identificador, importe y fecha (adquisición); se guarda con su procedencia (almacenamiento); se valida la fecha (procesamiento); se agrupa por período (análisis); planifica inventario (uso); y una política de retención define el destino del histórico (disposición).',
      related: ['adquisicion', 'almacenamiento', 'linaje'],
      slides: ['ciclo-vida'], guideSection: G.ciclo,
      references: [guia(G.ciclo), DAMA]
    },

    /* ---------- Requerimientos y adquisición ---------- */
    {
      id: 'adquisicion', name: 'Adquisición de datos', english: 'Data acquisition', aliases: ['captura de datos', 'ingesta', 'ingestión', 'data ingestion', 'obtención de datos'],
      category: 'Adquisición', topic: 'acq',
      definition: 'Proceso de determinar dónde obtener los datos y por qué se necesitan, y de capturarlos con evidencia suficiente para reproducir y evaluar la obtención.',
      explanation: 'Se estructura en identificar requerimientos, identificar fuentes y evaluar viabilidad y calidad; la captura técnica responde a esas decisiones y no al revés. Adquirir no es lo mismo que recopilar todo lo disponible: la disponibilidad de un atributo no justifica recogerlo, y principios como uso autorizado y minimización aplican desde esta etapa. La adquisición debe dejar evidencia: fuente, consulta o parámetros, corte, conteos y huella del archivo. Se distingue del mecanismo (archivo, SQL, API, eventos), que es solo la vía de acceso.',
      example: 'Para estudiar abandono, el equipo define que necesita antigüedad, cargo, tipo de contrato y abandono por cliente, con corte mensual, desde CRM y facturación. No incluye el documento de identidad, que una tasa agregada no requiere.',
      related: ['requerimiento-datos', 'fuente-datos', 'data-contract', 'ciclo-vida-dato', 'extraccion-incremental'],
      slides: ['adquisicion', 'mecanismos'], guideSection: G.adq,
      references: [guia(G.adq), REIS]
    },
    {
      id: 'requerimiento-datos', name: 'Requerimiento de datos', english: 'Data requirement', aliases: ['requisitos de datos', 'requerimientos de adquisición', 'data requirements', 'requisito funcional y no funcional de datos'],
      category: 'Adquisición', topic: 'acq',
      definition: 'Especificación de qué datos se necesitan para una decisión: propósito, variables, granularidad, rango temporal, cobertura, frecuencia, disponibilidad y restricciones de uso.',
      explanation: 'Los requisitos funcionales describen qué información hace falta; los no funcionales expresan condiciones como seguridad, oportunidad, confiabilidad y capacidad. Derivan de la pregunta de negocio y de la unidad de análisis, y orientan la elección de fuentes y mecanismos. Una tabla mensual de ventas para un informe y un flujo de eventos individuales para una alerta en segundos son requerimientos distintos aunque se refieran al mismo hecho. Un buen requerimiento también limita: fija el corte temporal para que las variables sean observables antes del resultado y exige solo los datos mínimos necesarios.',
      example: 'Abandono mensual: entidad cliente o contrato, atributos antigüedad, cargo, tipo de contrato y abandono, corte con datos observables antes del resultado, origen CRM y facturación, frecuencia mensual, acceso autorizado y datos mínimos.',
      related: ['adquisicion', 'granularidad', 'unidad-analisis', 'fuente-datos', 'fuga-informacion'],
      slides: ['problema-requisitos', 'adquisicion'], guideSection: G.adq,
      references: [guia(G.adq), guia(G.problema)]
    },
    {
      id: 'data-contract', name: 'Contrato de datos', english: 'Data contract', aliases: ['data contract', 'acuerdo de datos', 'contrato de intercambio de datos'],
      category: 'Adquisición', topic: 'acq',
      definition: 'Acuerdo sobre estructura, semántica, calidad, disponibilidad y responsabilidades de un intercambio de datos: qué se entrega, cómo se interpreta, qué condiciones deben cumplirse y quién responde cuando cambian.',
      explanation: 'No se reduce a un esquema técnico: identifica la entidad, la granularidad, el significado de los atributos, los formatos, las reglas, la frecuencia y las expectativas de disponibilidad. Puede materializarse en un documento, una especificación de API o un esquema versionado acompañado de reglas de negocio. Su valor se ve cuando algo cambia sin avisar: una validación de tipo no detecta que una columna pasó de USD a COP, pero un contrato con unidad declarada y versión sí permite impedir que se mezclen importes no comparables. En esta clase se estudia como idea; implementar contratos automatizados no es requisito de la actividad 1.1.',
      example: 'El contrato de la entrega mensual de facturación declara: una fila por cliente y corte mensual, `MonthlyCharges` en USD, versión 2 del esquema, entrega dentro de los 5 días naturales siguientes al cierre y responsable de datos nombrado. Si el proveedor cambia la unidad, debe cambiar la versión (ejemplo ilustrativo).',
      related: ['adquisicion', 'validacion-esquema', 'metadatos', 'granularidad', 'trazabilidad'],
      slides: ['adquisicion', 'mecanismos'], guideSection: G.adqProf,
      references: [guia(G.adqProf), DAMA]
    },
    {
      id: 'fuente-datos', name: 'Fuente de datos', english: 'Data source', aliases: ['origen de datos', 'sistema de origen', 'ERP', 'CRM', 'fuentes internas y externas', 'IoT', 'redes sociales'],
      category: 'Fuentes y formatos', topic: 'acq',
      definition: 'Sistema o entidad que genera o proporciona la información; se distingue del mecanismo de acceso, del formato de representación y del destino.',
      explanation: 'La clase presenta cuatro familias: interna (ERP, CRM, facturas), externa (datos abiertos, proveedores), redes sociales e IoT. Pueden superponerse: un sensor propio es IoT e interno a la vez, porque interno/externo describe la relación con la organización y las otras familias el contexto de generación. Cada una tiene un riesgo típico: silos y definiciones distintas, licencias y cobertura, sesgo de selección y privacidad, fallos de calibración o de reloj. Una exportación y el sistema que la origina no son fuentes independientes, y una fuente pública no garantiza libre reutilización.',
      example: 'Cadena CRM (fuente) → API (mecanismo) → JSON (formato) → data lake (destino). Si un CSV exportado del CRM trae menos filas que el origen, el defecto puede estar en los filtros de exportación y no en el CRM (ejemplo ilustrativo).',
      related: ['adquisicion', 'trazabilidad', 'requerimiento-datos', 'api', 'csv'],
      slides: ['fuentes', 'adquisicion'], guideSection: G.fuentes,
      references: [guia(G.fuentes)]
    },
    {
      id: 'fuga-informacion', name: 'Fuga de información', english: 'Data leakage', aliases: ['data leakage', 'filtración de información futura', 'target leakage', 'leakage'],
      category: 'Fundamentos', topic: 'fund',
      definition: 'Uso, como variable de entrada, de información que no estaría disponible en el momento en que se haría la predicción, típicamente porque se deriva del propio resultado o del futuro.',
      explanation: 'Se previene definiendo en los requerimientos el corte temporal de observación: las variables predictoras deben ser observables antes del resultado, aunque la variable objetivo se construya con el resultado histórico para entrenar. Un modelo con fuga parece muy preciso al evaluarse y falla en producción. Hay al menos dos mecanismos distintos: la fuga de objetivo (una variable de entrada que se deriva del resultado o se registra después de él) y la contaminación entre entrenamiento y prueba (por ejemplo, dividir al azar una serie temporal, de modo que el entrenamiento incluya registros posteriores a los de la prueba); en datos con orden temporal conviene dividir por tiempo. En un modelo supervisado, la variable objetivo no puede ser a la vez predictora de sí misma. No es un problema de limpieza sino de diseño: se decide al adquirir datos.',
      example: 'Para predecir el abandono del próximo mes, la fecha de cancelación del mes siguiente no puede ser un atributo de entrada. En Telco Customer Churn, `Churn` describe el resultado observado o es el objetivo, nunca un predictor.',
      related: ['requerimiento-datos', 'unidad-analisis'],
      slides: ['problema-requisitos', 'caso-telco'], guideSection: G.problema,
      references: [guia(G.problema), guia(G.telco)]
    },
    {
      id: 'extraccion-incremental', name: 'Extracción incremental', english: 'Incremental extraction', aliases: ['carga incremental', 'incremental load', 'extracción completa frente a incremental', 'CDC', 'cursor compuesto', 'change data capture'],
      category: 'Adquisición', topic: 'acq',
      definition: 'Extracción que solicita solo los cambios posteriores a una referencia previa (marca temporal o cursor), en contraste con la extracción completa de un conjunto definido para un corte.',
      explanation: 'Reduce volumen, pero exige cuidado: si varias filas comparten la misma marca temporal y solo se guarda esa marca con la condición `>`, se pueden omitir filas aún no leídas. Un cursor compuesto por fecha y clave, con orden estable y condiciones coherentes, evita ese caso bajo supuestos adecuados. Además, una eliminación física no aparece en una consulta de filas vigentes. Por eso un filtro temporal no equivale a un mecanismo completo de captura de cambios (CDC). Si se relee un tramo, hace falta deduplicación o escritura idempotente.',
      example: 'Ilustrativo: `SELECT id, importe FROM ventas WHERE fecha >= \'2026-12-01\'` extrae lo reciente. Guardar solo la fecha máxima leída puede perder una venta de esa misma fecha que se registró después; se usa (fecha, id) como cursor.',
      related: ['adquisicion', 'consulta-sql', 'paginacion', 'idempotencia'],
      slides: ['mecanismos'], guideSection: G.mecProf,
      references: [guia(G.mecProf), KLEPPMANN]
    },

    /* ---------- Fuentes, formatos y mecanismos ---------- */
    {
      id: 'datos-estructurados', name: 'Datos estructurados', english: 'Structured data', aliases: ['datos tabulares', 'tablas relacionales', 'structured data'],
      category: 'Fuentes y formatos', topic: 'src',
      definition: 'Datos organizados con un esquema definido: columnas con tipos, claves y restricciones, como en una tabla relacional.',
      explanation: 'Facilitan selección, filtrado, agregación y relaciones entre tablas. Un CSV puede representar información tabular, pero el formato por sí mismo no impone tipos ni restricciones: el lector debe inferirlos o recibir un contrato. Por eso «tabular» no siempre significa «estructurado» en el sentido de esquema impuesto. Su calidad no depende de la categoría, sino de los controles que se apliquen.',
      example: 'Tabla `clientes` en una base relacional con `customerID` como clave, `tenure` entero no negativo y `MonthlyCharges` decimal obligatorio (diseño ilustrativo).',
      related: ['datos-semiestructurados', 'datos-no-estructurados', 'csv'],
      slides: ['formatos'], guideSection: G.formatos,
      references: [guia(G.formatos)]
    },
    {
      id: 'datos-semiestructurados', name: 'Datos semiestructurados', english: 'Semi-structured data', aliases: ['JSON anidado', 'XML', 'documentos', 'semi-structured data'],
      category: 'Fuentes y formatos', topic: 'src',
      definition: 'Datos con organización explícita mediante claves, etiquetas o jerarquías, que admiten atributos opcionales y anidamiento, como JSON o XML.',
      explanation: 'La flexibilidad no elimina la necesidad de acuerdos semánticos, y estos datos pueden validarse contra un esquema: admitir campos opcionales no significa carecer de estructura. Para pasarlos a una tabla se decide cómo representar listas y objetos anidados (una lista, columnas indicadoras o una tabla relacionada), y esa decisión cambia la granularidad. La distinción describe cómo se organizan los datos, no su calidad.',
      example: 'El objeto `{"id": "C01", "cargo": 70, "servicios": ["internet", "telefonia"], "contrato": {"tipo": "mensual", "activo": true}}` tiene un arreglo y un objeto anidado. Una fila por servicio pasa la granularidad de cliente a cliente-servicio y sumar `cargo` lo duplicaría (70 + 70 = 140).',
      related: ['datos-estructurados', 'datos-no-estructurados', 'json'],
      slides: ['formatos'], guideSection: G.formatos,
      references: [guia(G.formatos)]
    },
    {
      id: 'datos-no-estructurados', name: 'Datos no estructurados', english: 'Unstructured data', aliases: ['texto libre', 'imágenes', 'audio', 'unstructured data'],
      category: 'Fuentes y formatos', topic: 'src',
      definition: 'Datos como texto libre, imágenes o audio que no se ajustan directamente a un esquema tabular de atributos de negocio.',
      explanation: 'Tienen formatos técnicos y suelen contar con metadatos (fecha, duración, autor, resolución). Para analizarlos se extraen características, se transcribe el audio o se representa el texto numéricamente. Esos atributos derivados deben documentarse y validarse, porque introducen interpretación. El significado de un texto depende del contexto, por lo que no se reduce automáticamente a una columna.',
      example: 'El motivo de cancelación escrito por un agente de servicio (texto libre) puede clasificarse en categorías, pero esa clasificación es un atributo derivado que debe documentarse (ejemplo ilustrativo).',
      related: ['datos-estructurados', 'datos-semiestructurados', 'data-lake'],
      slides: ['formatos'], guideSection: G.formatos,
      references: [guia(G.formatos)]
    },
    {
      id: 'csv', name: 'CSV', english: 'Comma-separated values', aliases: ['archivo CSV', 'valores separados por comas', 'archivo delimitado', 'read_csv', 'delimitador', 'codificación'],
      category: 'Fuentes y formatos', topic: 'src',
      definition: 'Representación textual delimitada de datos tabulares: habitualmente una línea por registro y una primera línea con los nombres de columna.',
      explanation: 'No impone tipos ni restricciones, así que el lector debe conocer delimitador, codificación, comillas, convención decimal y representación de faltantes. Los identificadores con ceros iniciales significativos se leen como cadenas. Que el archivo tenga extensión .csv no garantiza que cumpla el contrato esperado, y una lectura técnicamente exitosa no garantiza contenido correcto. Se valida encabezados, número de filas y origen antes de procesar. Si aparece una sola columna, el delimitador probablemente es otro; si el texto sale ilegible, la codificación.',
      example: 'Código: `ventas = pd.read_csv("ventas.csv", dtype={"id": "string"})` crea un DataFrame y fuerza la columna `id` a texto para conservar ceros a la izquierda; `print(ventas.shape)` muestra (filas, columnas). Con punto y coma y decimal con coma se añaden `sep=";"` y `decimal=","`.',
      related: ['fuente-datos', 'datos-estructurados', 'json', 'consulta-sql'],
      slides: ['mecanismos', 'formatos', 'carga-inspeccion'], guideSection: G.mecA,
      references: [guia(G.mecA), pandasDoc('read_csv', 'pandas.read_csv')]
    },
    {
      id: 'json', name: 'JSON', english: 'JavaScript Object Notation', aliases: ['objeto JSON', 'notación de objetos', 'respuesta JSON', 'payload'],
      category: 'Fuentes y formatos', topic: 'src',
      definition: 'Formato de texto para representar objetos, arreglos, cadenas, números, booleanos y nulos, usado con frecuencia en respuestas de API y en eventos.',
      explanation: 'Permite atributos opcionales y estructuras anidadas, y puede validarse contra un esquema. No es sinónimo de API ni de HTTP, aunque suelen usarse juntos. Al llevarlo a una tabla hay que decidir cómo aplanar listas y objetos, lo que afecta la granularidad. Que un campo falte no equivale a que sea nulo: el contrato debe distinguir ausencia y valor `null`.',
      example: 'Respuesta paginada ficticia: `{"items": [{"id": "T001", "importe": 100000}], "next_cursor": "pagina_2"}`. Evento: `{"event": "venta_creada", "id": "T001"}`.',
      related: ['datos-semiestructurados', 'api', 'csv', 'evento'],
      slides: ['formatos', 'mecanismos'], guideSection: G.formatos,
      references: [guia(G.formatos), { label: 'RFC 8259. The JavaScript Object Notation (JSON) Data Interchange Format', href: 'https://www.rfc-editor.org/rfc/rfc8259' }]
    },
    {
      id: 'consulta-sql', name: 'Consulta SQL', english: 'SQL query', aliases: ['SQL', 'SELECT', 'consulta a base de datos', 'GROUP BY', 'agregación'],
      category: 'Fuentes y formatos', topic: 'src',
      definition: 'Instrucción en lenguaje SQL que selecciona, filtra, une o agrega datos de un sistema que lo soporta; en adquisición interesa que sea autorizada y acotada.',
      explanation: '`SELECT` proyecta columnas, `FROM` identifica la tabla y `WHERE` filtra filas. Las agregaciones y los joins pueden hacerse en el origen, considerando el impacto operativo y el significado del resultado. SQL es un lenguaje, no un dispositivo de almacenamiento. Filtrar con `WHERE` reduce las filas transferidas, pero el costo para el origen depende del plan de ejecución, los índices y el motor. Para extraer de manera reproducible se registran corte, consulta, esquema y fecha de adquisición, con permisos de lectura mínimos y sin credenciales embebidas.',
      example: '`SELECT tipo_contrato, COUNT(*) AS registros FROM clientes WHERE abandono = \'Yes\' GROUP BY tipo_contrato;` cuenta registros con abandono por tipo de contrato. No es una tasa: falta dividir por el total de registros elegibles del mismo grupo.',
      related: ['csv', 'api', 'extraccion-incremental', 'oltp', 'olap'],
      slides: ['mecanismos', 'consulta-prediccion'], guideSection: G.mecA,
      references: [guia(G.mecA), guia(G.consulta)]
    },
    {
      id: 'api', name: 'API', english: 'Application Programming Interface', aliases: ['API HTTP', 'API REST', 'interfaz de programación', 'servicio web', 'endpoint'],
      category: 'Fuentes y formatos', topic: 'src',
      definition: 'Contrato de interacción entre componentes de software; en una API HTTP el cliente solicita un recurso con un método y una ruta y el servidor responde con un estado y, con frecuencia, un cuerpo de datos.',
      explanation: 'No es sinónimo de HTTP ni de JSON, ni de streaming: es un contrato de acceso, mientras que streaming es un patrón de procesamiento. Un código 200 indica éxito de la solicitud según HTTP, no exactitud ni completitud de los datos, así que se validan esquema, atributos, rango temporal y completitud. Hay que tratar autenticación, límites de solicitudes (429), errores transitorios (5xx) con reintentos acotados y paginación. Se distingue el éxito del transporte, el del servicio y la aceptación de los datos; una respuesta de error nunca debe interpretarse como un conjunto vacío válido.',
      example: '`GET /api/ventas?fecha=2026-12-14` es una ruta ficticia: el servidor interpreta el parámetro `fecha`. Un 200 con `items` vacío puede ser legítimo (sin ventas), pero un 401 o un 500 no equivale a «cero ventas».',
      related: ['fuente-datos', 'paginacion', 'json', 'consulta-sql', 'idempotencia'],
      slides: ['mecanismos'], guideSection: G.mecB,
      references: [guia(G.mecB), { label: 'RFC 9110. HTTP Semantics', href: 'https://www.rfc-editor.org/rfc/rfc9110' }]
    },
    {
      id: 'paginacion', name: 'Paginación', english: 'Pagination', aliases: ['cursor', 'paginación por cursor', 'next_cursor', 'páginas de resultados'],
      category: 'Fuentes y formatos', topic: 'src',
      definition: 'Mecanismo por el que una API divide un resultado grande en varias respuestas, que el cliente recorre siguiendo un cursor o regla de navegación hasta completar la extracción.',
      explanation: 'El cursor es una referencia opaca cuya interpretación pertenece al servicio: no se debe inventar la página siguiente ni asumir que es un número. La extracción termina según el contrato, por ejemplo cuando `next_cursor` es nulo. Si la fuente cambia mientras se recorren las páginas pueden aparecer omisiones o repeticiones; un corte consistente reduce el riesgo. Guardar la respuesta y confirmar el avance de manera coordinada evita saltar una página, y si falla la confirmación después de guardar habrá relectura que requiere deduplicación o escritura idempotente.',
      example: 'Bucle: solicitar página, validar respuesta, guardar datos, registrar cursor, continuar o terminar. Registrar «se descargaron 500 filas» no basta: falta el alcance, los filtros y el estado de la última página (ilustrativo).',
      related: ['api', 'extraccion-incremental'],
      slides: ['mecanismos'], guideSection: G.mecProf,
      references: [guia(G.mecProf)]
    },
    {
      id: 'evento', name: 'Evento', english: 'Event', aliases: ['mensaje', 'evento de cambio', 'productor y consumidor', 'cola de mensajes', 'event', 'message'],
      category: 'Fuentes y formatos', topic: 'src',
      definition: 'Registro de algo que ocurrió (una venta creada, un contrato actualizado, un pago confirmado), emitido por un productor y recibido por uno o más consumidores.',
      explanation: 'Un intermediario o cola puede almacenarlo o distribuirlo, lo que desacopla productores y consumidores sin resolver por sí mismo la consistencia ni evitar pérdidas. Un evento de cambio no es el estado completo de la entidad: necesita identidad y contexto suficientes para interpretar su efecto. Los sistemas de entrega pueden reenviar mensajes y la secuencia de llegada puede diferir de la de ocurrencia, por lo que importan la identidad del evento, el orden y la idempotencia. Se distingue de la fila de una tabla porque describe un hecho en el tiempo.',
      example: '`{"event": "venta_creada", "id": "T001"}` es un evento de ejemplo. Si se entrega dos veces y el consumidor suma el importe cada vez, el indicador se infla; el identificador `T001` permite reconocer la repetición.',
      related: ['streaming', 'idempotencia', 'semantica-entrega', 'tiempo-evento', 'json'],
      slides: ['mecanismos', 'batch-streaming'], guideSection: G.mecB,
      references: [guia(G.mecB), KLEPPMANN]
    },

    /* ---------- Calidad por diseño ---------- */
    {
      id: 'calidad-datos', name: 'Calidad de datos', english: 'Data quality', aliases: ['calidad por diseño', 'dimensiones de calidad', 'completitud', 'validez', 'unicidad', 'exactitud', 'consistencia', 'oportunidad', 'anomalía'],
      category: 'Calidad', topic: 'quality',
      definition: 'Adecuación de los datos al propósito para el que se usan, evaluada en dimensiones como completitud, validez, unicidad, consistencia, exactitud y oportunidad.',
      explanation: 'La calidad por diseño incorpora controles desde la adquisición para prevenir, detectar y gestionar incidencias en cada etapa, en vez de asegurarla solo al final. Cada dimensión plantea una pregunta: ¿existe lo requerido?, ¿respeta el dominio?, ¿se repite indebidamente?, ¿coincide con datos relacionados?, ¿coincide con una referencia fiable?, ¿es suficientemente reciente? Superar los controles de formato no demuestra exactitud. Una anomalía es una señal que se investiga, no un error demostrado. La decisión de aceptar, corregir, poner en cuarentena o rechazar depende del propósito y de la evidencia, y una imputación que mejora la completitud no prueba que el valor imputado sea exacto.',
      example: 'Un cargo excepcionalmente alto es una anomalía por investigar: puede ser legítimo. Un importe de -5 tampoco es siempre incorrecto: puede ser una devolución válida, según el significado del atributo y el tipo de operación.',
      related: ['validacion-esquema', 'regla-semantica', 'data-profiling', 'evidencia', 'valores-faltantes'],
      slides: ['calidad', 'perfilamiento'], guideSection: G.calidad,
      references: [guia(G.calidad), DAMA]
    },
    {
      id: 'validacion-esquema', name: 'Validación de esquema', english: 'Schema validation', aliases: ['control técnico', 'validación técnica', 'validación de tipos', 'schema check', 'campos obligatorios'],
      category: 'Calidad', topic: 'quality',
      definition: 'Control técnico que verifica que los datos tengan la forma esperada: archivo legible, número de columnas, tipos compatibles y campos obligatorios presentes.',
      explanation: 'Es la primera barrera de la calidad por diseño y se automatiza con facilidad, pero su alcance es de forma, no de significado: un dato puede pasar la validación y ser inexacto o incomparable. Si el proveedor cambia `MonthlyCharges` de USD a COP sin cambiar el nombre, la validación de tipo sigue pasando; hace falta una unidad declarada y una versión del contrato. Su complemento es la regla semántica, que comprueba coherencia con el dominio. En el flujo de calidad por diseño se decide qué hacer con lo que falla: aceptar o aislar.',
      example: 'Control sobre una entrega de clientes: debe tener las 4 columnas esperadas, `tenure` convertible a entero y `customerID` no vacío. Un `MonthlyCharges` con valor `abc` falla por tipo (muestra sintética de 6 filas).',
      related: ['calidad-datos', 'regla-semantica', 'data-contract'],
      slides: ['calidad', 'mecanismos'], guideSection: G.calidad,
      references: [guia(G.calidad)]
    },
    {
      id: 'regla-semantica', name: 'Regla semántica', english: 'Semantic rule', aliases: ['control semántico', 'regla de negocio', 'business rule', 'validación de negocio', 'coherencia de dominio'],
      category: 'Calidad', topic: 'quality',
      definition: 'Control de negocio que determina si un dato es coherente con las reglas del dominio, más allá de que tenga el formato correcto.',
      explanation: 'Depende del significado del atributo y del tipo de operación, por lo que se construye junto con el contrato de datos y el diccionario. Una venta no debe tener importe negativo si el sistema no representa devoluciones; la fecha de cancelación no debe ser anterior al inicio del contrato. La validez comprueba reglas; la exactitud requiere contrastar el valor con una referencia fiable, que una regla semántica no siempre proporciona. Las reglas pueden dar falsos positivos, así que sus resultados se tratan como señales a investigar.',
      example: 'Regla: `fecha_cancelacion >= fecha_inicio_contrato`. Un registro con cancelación el 2026-03-01 e inicio el 2026-05-01 la viola aunque ambas fechas tengan formato válido (ejemplo ilustrativo).',
      related: ['validacion-esquema', 'calidad-datos'],
      slides: ['calidad'], guideSection: G.calidad,
      references: [guia(G.calidad)]
    },

    /* ---------- Batch, streaming y capacidad ---------- */
    {
      id: 'batch', name: 'Procesamiento por lotes', english: 'Batch processing', aliases: ['batch', 'lote', 'procesamiento batch', 'carga por lotes', 'batch processing'],
      category: 'Procesamiento', topic: 'stream',
      definition: 'Procesamiento que agrupa un conjunto acotado de registros y lo procesa al cumplirse un criterio de disparo: horario, volumen acumulado, ventana o disponibilidad.',
      explanation: 'Facilita operar sobre un conjunto delimitado y se usa en reportes periódicos, cargas de históricos y conciliaciones, pero introduce una espera antes de que el lote se dispare. Un lote no es necesariamente un archivo ni se ejecuta una vez al día. Su complejidad está en gestionar lotes y reintentos. No es siempre más lento: depende de la métrica, los recursos y la configuración. En la simulación de la clase (12 eventos, uno por segundo), con lote de tamaño B la espera media de un lote completo es (B − 1) / 2 s: 0,5 s para B = 2, 1,5 s para B = 4 y 2,5 s para B = 6.',
      example: 'Lote de 4: se publica en t = 4 s; los cuatro eventos esperaron 3, 2, 1 y 0 s, media (3 + 2 + 1 + 0) / 4 = 1,5 s. En t = 3 hay 3 eventos pendientes y en t = 5 hay 1 pendiente.',
      related: ['streaming', 'microbatch', 'latencia', 'throughput', 'conjunto-acotado-no-acotado', 'disparador', 'checkpoint-recuperacion'],
      slides: ['batch-streaming', 'simulacion-procesamiento'], guideSection: G.batch,
      references: [guia(G.batch), guia(G.sim)]
    },
    {
      id: 'streaming', name: 'Procesamiento de flujos', english: 'Stream processing', aliases: ['streaming', 'stream', 'tiempo real', 'procesamiento continuo', 'flujo de eventos', 'real time'],
      category: 'Procesamiento', topic: 'stream',
      definition: 'Procesamiento de eventos a medida que están disponibles, normalmente sobre un flujo no acotado y con lógica que puede mantener estado y ventanas.',
      explanation: 'Permite respuestas de menor latencia cuando el caso lo exige, pero no significa tiempo cero, ausencia de buffers ni procesamiento necesariamente individual. Un flujo puede contener eventos tardíos, duplicados y desordenados, por lo que su complejidad está en el estado, el orden, la reentrega y la recuperación. Es un patrón de procesamiento, no un mecanismo de acceso: no es equivalente a una API. Frente a batch, publica al llegar; en la simulación, en t = 3 ya publicó 3 eventos mientras un lote de 4 no ha publicado ninguno.',
      example: 'Una alerta de fraude que evalúa cada pago al recibirlo es un caso típico; puede combinar además información histórica calculada por lotes (ejemplo ilustrativo de pagos).',
      related: ['batch', 'microbatch', 'evento', 'latencia', 'ventana-temporal', 'conjunto-acotado-no-acotado', 'gestion-estado', 'semantica-entrega', 'tiempo-evento'],
      slides: ['batch-streaming', 'simulacion-procesamiento'], guideSection: G.batch,
      references: [guia(G.batch), AKIDAU]
    },
    {
      id: 'microbatch', name: 'Microbatch', english: 'Micro-batch', aliases: ['micro lote', 'microlotes', 'micro-batch', 'lotes pequeños'],
      category: 'Procesamiento', topic: 'stream',
      definition: 'Ejecución, por un motor de flujo, de lotes pequeños (por intervalo de tiempo o por cantidad) sobre una fuente no acotada, con posiciones de lectura y estado persistentes: combina procesamiento frecuente con agrupación.',
      explanation: 'Se sitúa entre batch y streaming, pero no constituye una garantía de latencia: esta depende de la frecuencia del disparo, de la espera y del costo de ejecución. El estado (ventanas, deduplicación) y las posiciones de lectura existen igual que en streaming por evento: lo que cambia es la granularidad de ejecución y de confirmación, que es por intervalo. Criterio para pasar de lote a microbatch: la fuente sigue llegando de forma continua, la espera tolerable baja de horas a minutos o pocos segundos y se prefiere conservar la ejecución por intervalos. Si la fuente es un conjunto acotado y solo se aumenta la frecuencia de un trabajo programado, se trata de un batch frecuente, no de un microbatch. Reducir el tamaño del lote reduce la espera media, ya que con llegada regular es (B − 1) / 2 segundos; en la simulación de la clase la etiqueta «Batch» designa la política de acumulación, no una frontera de producto, y un lote de 2 eventos espera 0,5 s de media, aunque el modelo ignora cómputo, transporte y escritura.',
      example: 'En la simulación, lotes de 2 con un evento por segundo publican en t = 2, 4, 6, ...; espera media 0,5 s y máxima 1 s, frente a 2,5 s y 5 s con lotes de 6.',
      related: ['batch', 'streaming', 'disparador'],
      slides: ['batch-streaming'], guideSection: G.batch,
      references: [guia(G.batch), guia(G.sim), ZAHARIA]
    },
    {
      id: 'latencia', name: 'Latencia', english: 'Latency', aliases: ['retraso extremo a extremo', 'tiempo de respuesta', 'espera', 'end-to-end latency'],
      category: 'Procesamiento', topic: 'stream',
      definition: 'Tiempo que transcurre entre un origen definido (por ejemplo, la ocurrencia o llegada de un evento) y un efecto observado (por ejemplo, que un resultado quede disponible).',
      explanation: 'Puede incluir transporte, espera, cómputo y publicación, por lo que siempre hay que declarar de dónde a dónde se mide. Se mide por evento; un promedio no revela las esperas extremas, y no puede deducirse de tasas: si en 10 s llegan 100 eventos y se publican 80, no se puede afirmar que la latencia media sea 2 s. Es distinta del throughput (cuánto se procesa por unidad de tiempo) y del lag (diferencia respecto a un estado de referencia). Un sistema puede tener alto throughput y alta latencia, como un lote grande.',
      example: 'Ilustrativo en pagos: un pago se aprueba a las 10:00:02 y la alerta queda visible a las 10:00:05; la latencia de esa alerta es 3 s. En la simulación de lote de 4, la espera de acumulación del primer evento fue de 3 s y la del cuarto de 0 s; la latencia extremo a extremo suma además el tiempo de procesamiento del lote.',
      related: ['throughput', 'lag', 'batch', 'streaming', 'tiempo-evento'],
      slides: ['batch-streaming', 'simulacion-procesamiento'], guideSection: G.batch,
      references: [guia(G.batch), guia(G.streamProf)]
    },
    {
      id: 'throughput', name: 'Throughput', english: 'Throughput', aliases: ['tasa de procesamiento', 'rendimiento', 'capacidad de procesamiento', 'eventos por segundo'],
      category: 'Procesamiento', topic: 'stream',
      definition: 'Cantidad de registros efectivamente procesados o publicados por unidad de tiempo; debe indicarse qué se cuenta y durante qué intervalo.',
      explanation: 'Mide volumen sobre tiempo y no dice nada de cuánto espera cada evento (latencia) ni de cuántos están pendientes (lag). Si en 10 s llegan 100 eventos y se publican 80, la tasa de llegada es 10 eventos/s y la de publicación 8 eventos/s, con 20 pendientes si no hubo pérdidas ni pendientes iniciales. En la simulación, al terminar t = 12 ambas rutas publican 12 registros, así que el throughput acumulado es 12/12 = 1 evento/s para batch y streaming; esto no demuestra equivalencia de capacidad máxima en sistemas reales.',
      example: 'Con λ = 10 eventos/s de entrada y capacidad μ = 6 eventos/s, el throughput máximo del consumidor es 6 eventos/s y la diferencia se acumula como cola (modelo de reserva).',
      related: ['latencia', 'lag', 'backpressure', 'batch'],
      slides: ['batch-streaming', 'simulacion-procesamiento', 'capacidad-cola'], guideSection: G.streamProf,
      references: [guia(G.streamProf), guia(G.cola)]
    },
    {
      id: 'lag', name: 'Lag o retraso', english: 'Lag', aliases: ['retraso acumulado', 'consumer lag', 'eventos pendientes', 'backlog', 'cola pendiente'],
      category: 'Procesamiento', topic: 'stream',
      definition: 'Diferencia respecto a un estado de referencia, por ejemplo la cantidad de eventos pendientes de procesar o el retraso temporal del consumidor frente al productor.',
      explanation: 'Se expresa en eventos o en tiempo, y esas unidades no son intercambiables sin conocer la tasa. A diferencia de la latencia (tiempo de un evento individual) y del throughput (tasa), el lag es una brecha de estado y crece cuando la llegada supera la capacidad de servicio. En el modelo de reserva Q(t+1) = max(0, Q(t) + λ − μ): con λ = 10 y μ = 6 la cola crece 4 eventos por segundo y alcanza 20 pendientes en el segundo 5. Se conserva el invariante entrada acumulada = procesados acumulados + pendientes.',
      example: 'Tabla de la reserva: segundo 1, entrada 10, procesados 6, pendientes 4; segundo 3, entrada 30, procesados 18, pendientes 12; segundo 5, entrada 50, procesados 30, pendientes 20.',
      related: ['latencia', 'throughput', 'backpressure'],
      slides: ['capacidad-cola', 'batch-streaming'], guideSection: G.cola,
      references: [guia(G.cola), AKIDAU]
    },
    {
      id: 'backpressure', name: 'Contrapresión', english: 'Backpressure', aliases: ['backpressure', 'control de flujo', 'saturación', 'cola', 'buffer'],
      category: 'Procesamiento', topic: 'stream',
      definition: 'Señal o mecanismo que permite controlar la producción o entrega de datos cuando el consumidor no puede mantener el ritmo.',
      explanation: 'Responde a una entrada sostenida mayor que la capacidad (λ > μ). Un buffer absorbe picos transitorios pero no resuelve una sobrecarga sostenida: aumentar el tamaño de la cola solo retrasa la saturación. Las alternativas incluyen aumentar capacidad, reducir la tasa de llegada, redistribuir la carga, limitar solicitudes o descartar eventos bajo una política explícita, y cada una afecta latencia, disponibilidad, costo y consistencia. La contrapresión no es equivalente a perder datos: frena al productor en lugar de descartar. El modelo de la clase no incluye límite de memoria ni contrapresión.',
      example: 'Ilustrativo: un consumidor de pagos procesa 6 por segundo pero recibe 10; en lugar de que la cola crezca sin límite, señala al productor que reduzca su ritmo o que espere.',
      related: ['lag', 'throughput'],
      slides: ['capacidad-cola'], guideSection: G.cola,
      references: [guia(G.cola), KLEPPMANN]
    },
    {
      id: 'ventana-temporal', name: 'Ventana temporal', english: 'Window', aliases: ['ventana fija', 'ventana deslizante', 'ventana de sesión', 'tumbling window', 'sliding window', 'session window', 'windowing'],
      category: 'Procesamiento', topic: 'stream',
      definition: 'Horizonte de observación sobre un flujo que delimita qué eventos se agregan juntos: fija (intervalos sin solapamiento), deslizante (puede solaparse) o de sesión (actividad separada por inactividad).',
      explanation: 'En un flujo continuo no siempre existe un «total final», por lo que una agregación como ventas por minuto requiere ventana. Son estrategias de agregación, no mecanismos de transporte. Su asignación depende de qué tiempo se use (de evento o de procesamiento) y de la política de eventos tardíos. La marca de agua (watermark) es una estimación o frontera de progreso temporal definida por el motor; no prueba que nunca llegarán eventos anteriores.',
      example: 'Ventana [0, 5) con E01 (ocurre en s 1) y E02 (s 3): conteo 2. E04 ocurre en s 4 pero se recibe en s 8; si se admiten tardíos, el conteo de [0, 5) pasa de 2 a 3.',
      related: ['tiempo-evento', 'streaming', 'gestion-estado', 'watermark', 'evento-tardio', 'conjunto-acotado-no-acotado', 'disparador'],
      slides: ['batch-streaming'], guideSection: G.streamProf,
      references: [guia(G.streamProf), AKIDAU]
    },
    {
      id: 'tiempo-evento', name: 'Tiempo de evento', english: 'Event time', aliases: ['tiempo de ocurrencia', 'tiempo de procesamiento', 'processing time', 'out-of-order', 'desorden'],
      category: 'Procesamiento', topic: 'stream',
      definition: 'Instante en que ocurrió un hecho, que se distingue del instante en que se recibe o procesa el evento; determina la ventana a la que pertenece cuando se agrega por ocurrencia.',
      explanation: 'Un evento puede ocurrir a las 10:00:02 y recibirse a las 10:00:07; con ventana [10:00:00, 10:00:05) pertenece a la primera por tiempo de evento y a la siguiente por tiempo de recepción. Lo mismo ocurre con fechas en datos: fecha de ocurrencia, de registro y de adquisición pueden diferir. Los eventos tardíos exigen una política declarada: actualizar la agregación, derivar a revisión o descartar. La simulación de la diapositiva 12 supone orden y procesamiento inmediato, así que no representa este problema.',
      example: 'E03 ocurre en s 6 y se recibe en s 6; E04 ocurre en s 4 y se recibe en s 8, después de E03. Por tiempo de evento E04 va a [0, 5); por tiempo de recepción, a [5, 10).',
      related: ['ventana-temporal', 'evento', 'latencia', 'gestion-estado', 'streaming', 'watermark', 'evento-tardio'],
      slides: ['batch-streaming'], guideSection: G.streamProf,
      references: [guia(G.streamProf), AKIDAU]
    },
    {
      id: 'idempotencia', name: 'Idempotencia', english: 'Idempotence', aliases: ['operación idempotente', 'deduplicación', 'reintento seguro', 'idempotency'],
      category: 'Procesamiento', topic: 'stream',
      definition: 'Propiedad por la cual repetir una operación no altera el resultado más allá de la primera aplicación válida.',
      explanation: 'Importa porque los sistemas de entrega y los reintentos pueden repetir mensajes o lecturas. Una lectura puede repetirse sin alterar el recurso, pero una escritura que suma importes no es idempotente. Se logra reconociendo identificadores ya aplicados de forma consistente con la escritura, por ejemplo con una clave única o una deduplicación. Es la estrategia práctica frente a la entrega al-menos-una-vez: no evita que el mensaje llegue dos veces, pero evita que el efecto se repita.',
      example: 'El consumidor persiste T001 (importe 100.000) y falla antes de confirmar; el evento reaparece. Si la escritura suma, el indicador se infla; si se reconoce `T001` como ya aplicado, la reentrega no repite el efecto (ejemplo de la guía).',
      related: ['semantica-entrega', 'evento', 'extraccion-incremental', 'api', 'gestion-estado', 'checkpoint-recuperacion'],
      slides: ['mecanismos', 'batch-streaming'], guideSection: G.streamProf,
      references: [guia(G.streamProf), KLEPPMANN]
    },
    {
      id: 'semantica-entrega', name: 'Semántica de entrega', english: 'Delivery semantics', aliases: ['at-most-once', 'at-least-once', 'exactly-once', 'a lo sumo una vez', 'al menos una vez', 'exactamente una vez', 'garantías de entrega'],
      category: 'Procesamiento', topic: 'stream',
      definition: 'Garantía que ofrece un sistema sobre cuántas veces se entrega un mensaje: at-most-once permite pérdidas sin reentregas, at-least-once procura entregar al menos una vez, lo que admite repeticiones, y exactly-once exige precisar la frontera y el efecto garantizado.',
      explanation: 'Cada garantía vale dentro de una frontera definida. Recibir un mensaje una vez no equivale automáticamente a registrar una venta una sola vez en todos los sistemas, porque el efecto puede ocurrir en un destino externo. Por eso se combina entrega al-menos-una-vez con consumidores idempotentes. La elección implica un compromiso entre pérdida, duplicación, complejidad y costo. Una cola desacopla productores y consumidores, pero no garantiza por sí sola una semántica determinada.',
      example: 'Pagos: at-most-once podría perder un pago si el consumidor falla; at-least-once lo reentrega y requiere idempotencia para no cobrar dos veces; exactly-once se promete respecto a un efecto concreto, no a todo el sistema (ejemplo ilustrativo).',
      related: ['idempotencia', 'evento', 'gestion-estado', 'streaming', 'checkpoint-recuperacion'],
      slides: ['batch-streaming'], guideSection: G.streamProf,
      references: [guia(G.streamProf), KLEPPMANN]
    },
    {
      id: 'gestion-estado', name: 'Gestión de estado', english: 'State management', aliases: ['estado', 'stateful', 'procesamiento con estado', 'retención de estado'],
      category: 'Procesamiento', topic: 'stream',
      definition: 'Conservación, entre eventos, de la información que una lógica de procesamiento necesita para producir resultados, por ejemplo conteos por ventana o identificadores ya aplicados.',
      explanation: 'El streaming normalmente mantiene estado y ventanas, y eso lo vuelve más complejo que un lote: hay que decidir dónde se guarda, cuánto tiempo se conserva y cómo se recupera si el proceso falla. El estado permite agregar por ventana y también deduplicar y recordar qué se aplicó. Si se pierde sin respaldo, se pierden agregados parciales o la memoria de duplicados; el respaldo periódico del estado es el checkpoint. El estado crece con el flujo, por lo que se acota con ventanas y políticas de retención.',
      example: 'Ilustrativo: el estado de una ventana [0, 5) guarda el conteo actual (2) y los identificadores ya contados, para que E04 tardío lo actualice a 3 y una reentrega de E01 no lo cuente de nuevo.',
      related: ['ventana-temporal', 'idempotencia', 'semantica-entrega', 'tiempo-evento', 'streaming', 'checkpoint-recuperacion', 'evento-tardio'],
      slides: ['batch-streaming'], guideSection: G.batch,
      references: [guia(G.batch), AKIDAU]
    },

    /* ---------- Conceptos de procesamiento añadidos tras la revisión académica (ACA-08) ---------- */
    {
      id: 'conjunto-acotado-no-acotado', name: 'Conjunto acotado y no acotado', english: 'Bounded and unbounded data', aliases: ['acotado', 'no acotado', 'bounded', 'unbounded', 'flujo no acotado', 'conjunto delimitado', 'conjunto finito'],
      category: 'Procesamiento', topic: 'stream',
      definition: 'Un conjunto acotado es una colección finita de registros que ya está completa cuando empieza el cómputo; uno no acotado es un flujo que sigue creciendo y para el cual no existe necesariamente un total final.',
      explanation: 'La distinción es de modelo de datos, no de velocidad ni de tecnología. Sobre un conjunto acotado se puede preguntar por el total y reprocesar todo; sobre uno no acotado hay que preguntar por ventanas de tiempo y decidir cuándo un resultado se considera completo, para lo cual se usa la marca de agua. Un flujo puede convertirse en conjunto acotado al fijar un corte (por ejemplo, los pagos de un mes ya cerrado). Esta diferencia es la que separa en lo conceptual al procesamiento por lotes del procesamiento de flujos.',
      example: 'Ilustrativo: los pagos de noviembre, cerrados el 1 de diciembre, forman un conjunto acotado y su total se puede calcular. Los pagos que siguen llegando forman un flujo no acotado: «ventas por minuto» exige una ventana.',
      related: ['batch', 'streaming', 'ventana-temporal', 'disparador'],
      slides: ['batch-streaming'], guideSection: G.batch,
      references: [guia(G.batch), AKIDAU]
    },
    {
      id: 'disparador', name: 'Disparador', english: 'Trigger', aliases: ['trigger', 'criterio de disparo', 'disparo del lote', 'disparador por horario', 'disparador por tamaño', 'disparador por evento'],
      category: 'Procesamiento', topic: 'stream',
      definition: 'Condición que inicia un cómputo o la emisión de un resultado: un horario, un tamaño acumulado o la llegada de un evento.',
      explanation: 'En un lote define cuándo se procesa lo acumulado; en un flujo con ventanas define cuándo se emite el resultado de una ventana. Mientras no se cumple, los eventos permanecen acumulados y esa espera es el costo del lote: con disparo por tamaño B y llegada regular de un evento por segundo, la espera media de un lote completo es (B − 1) / 2 s. Elegir el disparador es un compromiso entre espera, costo de ejecución y completitud del resultado. El disparo por evento es el propio del flujo.',
      example: 'Tres disparadores sobre los mismos pagos (ilustrativo): cada día a las 02:00 (por horario), al acumular 4 eventos (por tamaño; con llegada de 1 por segundo el primero espera 3 s) o al recibir cada pago (por evento).',
      related: ['batch', 'microbatch', 'ventana-temporal', 'conjunto-acotado-no-acotado', 'watermark'],
      slides: ['batch-streaming'], guideSection: G.batch,
      references: [guia(G.batch), AKIDAU]
    },
    {
      id: 'watermark', name: 'Marca de agua', english: 'Watermark', aliases: ['watermark', 'marca de agua de evento', 'retraso permitido', 'progreso del tiempo de evento'],
      category: 'Procesamiento', topic: 'stream',
      definition: 'Estimación, definida por el motor, del progreso del tiempo de evento: indica hasta qué instante se considera que ya se recibieron los eventos.',
      explanation: 'Una regla habitual es marca = mayor tiempo de evento visto − retraso permitido; una ventana se cierra cuando la marca alcanza su límite superior. La marca no prueba que no llegarán eventos más antiguos: los que lleguen tras el cierre son eventos tardíos. Un retraso permitido mayor da resultados más completos pero los publica más tarde, de modo que es un compromiso entre completitud y latencia. No debe confundirse con la marca temporal o cursor de una extracción incremental, que es la última posición leída en la fuente.',
      example: 'Ventanas fijas de 5 s y E03 con tiempo de evento 6. Con retraso permitido de 5 s la marca vale 1: la ventana [0, 5) sigue abierta y E04 (ocurre en 4, llega en 8) se incorpora. Con retraso de 1 s la marca vale 5, la ventana cierra y E04 es un evento tardío.',
      related: ['tiempo-evento', 'ventana-temporal', 'evento-tardio', 'disparador'],
      slides: ['batch-streaming'], guideSection: G.streamProf,
      references: [guia(G.streamProf), AKIDAU]
    },
    {
      id: 'checkpoint-recuperacion', name: 'Checkpoint y recuperación', english: 'Checkpoint and recovery', aliases: ['checkpoint', 'punto de control', 'recuperación ante fallos', 'reprocesamiento', 'reinicio desde checkpoint'],
      category: 'Procesamiento', topic: 'stream',
      definition: 'Instantánea periódica del estado y de la posición leída en la fuente que permite reanudar un procesamiento tras un fallo.',
      explanation: 'Al reiniciar se restaura el último checkpoint y se reprocesa desde esa posición: los eventos procesados después del checkpoint y antes del fallo se repiten, por lo que el efecto sobre el destino necesita idempotencia o escritura transaccional para no duplicarse. El checkpoint no evita el fallo ni garantiza por sí solo que el efecto ocurra una sola vez. En un lote la recuperación suele consistir en volver a ejecutar el lote fallido. La frecuencia del checkpoint equilibra el costo de guardarlo con la cantidad de trabajo que habrá que repetir.',
      example: 'Ilustrativo: checkpoint en la posición 100 con total 5.000. El consumidor procesa T101 y T102, falla antes del siguiente checkpoint, reinicia en 100 y recibe de nuevo T101 y T102. Si el efecto es idempotente, el total final no cambia.',
      related: ['gestion-estado', 'semantica-entrega', 'idempotencia', 'batch'],
      slides: ['batch-streaming'], guideSection: G.streamProf,
      references: [guia(G.streamProf), KLEPPMANN]
    },
    {
      id: 'evento-tardio', name: 'Evento tardío', english: 'Late event', aliases: ['late event', 'late data', 'dato tardío', 'eventos tardíos', 'llegada tardía'],
      category: 'Procesamiento', topic: 'stream',
      definition: 'Evento que llega cuando la marca de agua ya pasó el final de la ventana a la que pertenece por su tiempo de evento.',
      explanation: 'Surge porque el tiempo de evento y el de procesamiento difieren (red, reintentos, dispositivos desconectados). Exige una política declarada: actualizar el resultado ya publicado, derivarlo a revisión o descartarlo, y cada opción afecta exactitud, latencia y complejidad. Si la ventana aún está abierta, un evento fuera de orden no es tardío. La simulación de la clase supone orden y procesamiento inmediato, así que no representa este caso.',
      example: 'E04 ocurre en el segundo 4 y se recibe en el 8. Con retraso permitido de 1 s la ventana [0, 5) ya cerró cuando llega: es tardío, y actualizar la ventana llevaría su conteo de 2 a 3.',
      related: ['watermark', 'tiempo-evento', 'ventana-temporal', 'gestion-estado'],
      slides: ['batch-streaming'], guideSection: G.streamProf,
      references: [guia(G.streamProf), AKIDAU]
    },

    /* ---------- Almacenamiento y uso ---------- */
    {
      id: 'almacenamiento', name: 'Almacenamiento de datos', english: 'Data storage', aliases: ['capas de almacenamiento', 'relacional', 'NoSQL', 'repositorio', 'persistencia', 'lakehouse'],
      category: 'Almacenamiento', topic: 'store',
      definition: 'Conservación y organización de datos de modo que puedan utilizarse después; se analiza en capas física, lógica, de acceso y de seguridad.',
      explanation: 'Separar capas evita confundir dispositivos con estructuras de datos y con servicios de consulta. La seguridad atraviesa todas: permisos, cifrado, autenticación, disponibilidad y recuperación. Los respaldos permiten recuperar información bajo una política pero no garantizan por sí solos disponibilidad continua. Los perfiles relacional, NoSQL, warehouse y lake no son excluyentes y existen soluciones híbridas, como el lakehouse (tema de la clase 4). Modelo de datos, motor de almacenamiento y arquitectura analítica son niveles distintos.',
      example: 'Telecomunicaciones (ilustrativo): contratos y facturas en una base relacional operacional; respuestas JSON y archivos brutos en un lago; indicadores históricos recurrentes en un warehouse.',
      related: ['oltp', 'olap', 'data-lake', 'data-warehouse', 'ciclo-vida-dato'],
      slides: ['almacenamiento'], guideSection: G.alm,
      references: [guia(G.alm), guia(G.almProf)]
    },
    {
      id: 'oltp', name: 'OLTP', english: 'Online Transaction Processing', aliases: ['procesamiento transaccional', 'sistema transaccional', 'base operacional', 'transacciones'],
      category: 'Almacenamiento', topic: 'store',
      definition: 'Patrón de carga orientado a transacciones operacionales cortas, como registrar una venta o actualizar un contrato.',
      explanation: 'Una transacción comprueba reglas de integridad y persiste de forma coherente los cambios relacionados. Es un patrón de carga, no una categoría absoluta de producto: una base relacional puede servir cargas operacionales o analíticas. Se contrasta con OLAP, que consulta históricos y agrega grandes conjuntos. Cargar un reporte pesado sobre el sistema operacional puede competir con las operaciones del negocio.',
      example: 'Registrar un nuevo contrato y actualizar el estado del cliente en una misma transacción sobre la base operacional (ejemplo ilustrativo de telecomunicaciones).',
      related: ['olap', 'almacenamiento', 'consulta-sql', 'data-warehouse'],
      slides: ['almacenamiento'], guideSection: G.alm,
      references: [guia(G.alm), guia(G.almProf)]
    },
    {
      id: 'olap', name: 'OLAP', english: 'Online Analytical Processing', aliases: ['procesamiento analítico', 'consultas analíticas', 'cubo', 'análisis multidimensional'],
      category: 'Almacenamiento', topic: 'store',
      definition: 'Patrón de carga orientado a consultas de análisis sobre grandes volúmenes de datos históricos, como sumar ventas por región y período.',
      explanation: 'Agrupa y compara regiones, segmentos y períodos, y lee muchas filas pero pocas columnas, lo que favorece organizaciones columnares. También es un patrón de carga y no un producto. Separar cargas OLTP y OLAP, o usar réplicas, es una estrategia, no una obligación universal. El resultado debe interpretarse con su corte, claves, reglas y versión: dos reportes pueden diferir porque consultan cortes distintos.',
      example: 'Consultar los abandonos por región y tipo de contrato de los últimos 24 meses en un warehouse, sin competir con el sistema que registra contratos (ejemplo ilustrativo).',
      related: ['oltp', 'data-warehouse', 'almacenamiento-columnar', 'consulta-sql', 'almacenamiento'],
      slides: ['almacenamiento', 'consulta-prediccion'], guideSection: G.almProf,
      references: [guia(G.almProf), { label: 'Kimball, R. y Ross, M. (2013). The Data Warehouse Toolkit (3.ª ed.). Wiley' }]
    },
    {
      id: 'data-lake', name: 'Data Lake', english: 'Data lake', aliases: ['lago de datos', 'datalake', 'repositorio de archivos', 'lakehouse'],
      category: 'Almacenamiento', topic: 'store',
      definition: 'Repositorio que conserva archivos u objetos diversos, brutos o preparados, que puede contar con catálogo, contratos, controles de calidad, particiones y políticas de acceso.',
      explanation: 'Se contrasta con el data warehouse, que organiza tablas y modelos analíticos para consultas recurrentes. Un lago no está necesariamente desorganizado ni elimina la necesidad de esquemas: leer exige reglas, tipos y significado, y sin documentación ni controles la recuperación se complica, aunque eso no es inherente a todos los lagos. Las categorías no son excluyentes; el lakehouse añade gestión de tablas sobre archivos, y se estudia en la clase 4.',
      example: 'Se guardan las respuestas JSON de una API de facturación sin modificar, particionadas por fecha, con un catálogo que registra su esquema y propietario (ejemplo ilustrativo).',
      related: ['data-warehouse', 'almacenamiento', 'datos-no-estructurados', 'almacenamiento-columnar'],
      slides: ['almacenamiento'], guideSection: G.alm,
      references: [guia(G.alm), REIS]
    },
    {
      id: 'data-warehouse', name: 'Data Warehouse', english: 'Data warehouse', aliases: ['almacén de datos', 'DW', 'bodega de datos', 'warehouse', 'EDW'],
      category: 'Almacenamiento', topic: 'store',
      definition: 'Repositorio orientado a consultas analíticas sobre información organizada en tablas y modelos analíticos, usado para BI, indicadores e históricos.',
      explanation: 'Reúne información de varias fuentes con una organización pensada para el análisis recurrente. Se distingue del data lake en que impone estructura antes de consultar, mientras el lago conserva diversos datos y los interpreta al leer. Frente a una base OLTP, optimiza lecturas agregadas sobre históricos en lugar de transacciones. No son categorías completamente excluyentes: hay soluciones híbridas. Un warehouse gestionado o un motor analítico sirve las consultas históricas recurrentes.',
      example: 'Tabla de hechos de facturación mensual con dimensiones cliente, región y tipo de contrato, que alimenta un tablero de abandono (diseño ilustrativo).',
      related: ['data-lake', 'olap', 'almacenamiento', 'almacenamiento-columnar', 'oltp'],
      slides: ['almacenamiento'], guideSection: G.alm,
      references: [guia(G.alm), { label: 'Kimball, R. y Ross, M. (2013). The Data Warehouse Toolkit (3.ª ed.). Wiley' }]
    },
    {
      id: 'almacenamiento-columnar', name: 'Almacenamiento columnar', english: 'Columnar storage', aliases: ['orientado a columnas', 'Parquet', 'formato columnar', 'column-oriented', 'partición'],
      category: 'Almacenamiento', topic: 'store',
      definition: 'Organización que agrupa juntos los valores de una misma columna, en contraste con la orientada a filas, que conserva juntos los atributos de cada observación.',
      explanation: 'Una consulta que solo necesita `tenure` y `Churn` puede leer menos datos si el motor realiza proyección selectiva; el beneficio real depende de compresión, metadatos, filtros y tamaño de archivos. Parquet es un formato columnar de archivos, no una base transaccional ni garantiza ACID. La partición es una técnica distinta: si hay cuatro archivos del mismo tamaño por trimestre y solo se necesita el cuarto, la lectura baja aproximadamente al 25 % sin contar metadatos. Es un modelo ilustrativo, no una medición de rendimiento.',
      example: 'Consulta que solo necesita `tenure` y `Churn` de un conjunto con 20 columnas: el formato columnar permite leer 2 de 20 columnas; el formato por filas lee cada fila completa (supuesto ilustrativo).',
      related: ['olap', 'data-warehouse', 'data-lake'],
      slides: ['almacenamiento', 'consulta-prediccion'], guideSection: G.almProf,
      references: [guia(G.almProf)]
    },

    /* ---------- Data Profiling ---------- */
    {
      id: 'data-profiling', name: 'Data Profiling', english: 'Data profiling', aliases: ['perfilamiento de datos', 'perfilado', 'diagnóstico de datos', 'EDA', 'análisis exploratorio'],
      category: 'Exploración', topic: 'profile',
      definition: 'Inspección sistemática de estructura, contenido y relaciones de un conjunto de datos para comprender qué contiene, identificar anomalías y diseñar controles.',
      explanation: 'Se organiza en tres niveles: estructural (dimensiones, tipos, granularidad), de contenido (faltantes, dominios, cardinalidad, frecuencias, extremos) y de relaciones (claves, duplicados, dependencias). A diferencia de la limpieza, puede hacerse sin modificar el original; el EDA profundiza patrones y relaciones para preguntas analíticas y ambos se complementan. Una observación útil enlaza evidencia, significado y acción: no basta mostrar `df.info()` o una tabla de nulos sin interpretarla. El flujo recomendado conserva el original, diagnostica, decide un tratamiento justificado, aplica en una copia, revalida y compara.',
      example: 'Observación bien formulada: «`MonthlyCharges` contiene 2 de 6 valores no convertibles a número; puede afectar agregaciones; investigar formato y origen» (muestra sintética de seis filas).',
      related: ['calidad-datos', 'valores-faltantes', 'duplicados', 'cardinalidad', 'tipo-fisico-semantico'],
      slides: ['perfilamiento', 'carga-inspeccion', 'laboratorio-perfilamiento', 'actividad'], guideSection: G.prof,
      references: [guia(G.prof), pandasDoc('DataFrame.info', 'pandas.DataFrame.info')]
    },
    {
      id: 'estadistica-descriptiva', name: 'Estadística descriptiva', english: 'Descriptive statistics', aliases: ['describe', 'media', 'mediana', 'desviación estándar', 'cuartiles', 'IQR', 'valores atípicos', 'outliers', 'distribución'],
      category: 'Exploración', topic: 'profile',
      definition: 'Resumen numérico de una variable mediante medidas como conteo, media, mediana, desviación estándar, extremos y cuartiles.',
      explanation: 'En Pandas, `describe()` excluye faltantes, de modo que el conteo es de valores evaluables. La media es sensible a extremos y repeticiones; la mediana es más resistente; la desviación estándar muestral divide entre n − 1; los cuartiles se interpolan por defecto. El criterio IQR señala posibles atípicos fuera de Q1 − 1,5·IQR y Q3 + 1,5·IQR: es una señal estadística, no un error ni una regla de negocio, y con pocas observaciones su utilidad es limitada.',
      example: 'Cargos convertibles 70, 85, 85, 90: conteo 4, media 82,50, desviación 8,66, mínimo 70, máximo 90, Q1 81,25, mediana 85, Q3 86,25. IQR = 5, límites 73,75 y 93,75, así que 70 queda señalado aunque es plausible. Sin el duplicado exacto, media 81,67; con un cargo ficticio de 500, media 166 y mediana 85.',
      related: ['valores-faltantes', 'tipo-fisico-semantico', 'duplicados'],
      slides: ['laboratorio-perfilamiento'], guideSection: G.labC,
      references: [guia(G.labC), pandasDoc('DataFrame.describe', 'pandas.DataFrame.describe')]
    },
    {
      id: 'valores-faltantes', name: 'Valores faltantes', english: 'Missing values', aliases: ['nulos', 'NaN', 'datos ausentes', 'missing data', 'cadenas vacías', 'MCAR', 'MAR', 'MNAR', 'sentinelas'],
      category: 'Exploración', topic: 'profile',
      definition: 'Ausencia de un valor esperado, que puede representarse como nulo (`NaN`), cadena vacía, espacio o un token convencional.',
      explanation: 'Un nulo no es siempre un error: depende de la obligatoriedad, la aplicabilidad y el propósito. `isna()` solo detecta los nulos reconocidos por Pandas, y un espacio o un texto como `abc` pueden pasar desapercibidos. MCAR, MAR y MNAR son hipótesis estadísticas sobre el mecanismo de ausencia, no etiquetas deducibles del porcentaje de nulos. Eliminar filas al inicio puede ocultar el defecto y cambiar la población; imputar modifica la distribución y debe registrarse.',
      example: 'En la muestra de seis filas, `tenure` tiene 1 nulo: completitud 5/6 = 83,33 %. `MonthlyCharges` no tiene nulos pero contiene un espacio (fila 4) y `abc` (fila 5): la conversión numérica da 4 valores evaluables de 6 (66,67 %).',
      related: ['data-profiling', 'calidad-datos', 'estadistica-descriptiva', 'tipo-fisico-semantico'],
      slides: ['perfilamiento', 'carga-inspeccion', 'laboratorio-perfilamiento'], guideSection: G.labA,
      references: [guia(G.labA), pandasDoc('DataFrame.isna', 'pandas.DataFrame.isna')]
    },
    {
      id: 'duplicados', name: 'Duplicados', english: 'Duplicates', aliases: ['filas duplicadas', 'duplicados exactos', 'claves repetidas', 'duplicated', 'deduplicación'],
      category: 'Exploración', topic: 'profile',
      definition: 'Observaciones repetidas: exactos si coinciden todas las columnas, o de clave si repiten el identificador, con valores iguales o distintos en el resto de columnas.',
      explanation: 'Hay que distinguir tres conteos: grupos de repetición, filas en grupos y ocurrencias excedentes. `duplicated()` marca por defecto las ocurrencias posteriores y no elimina filas; con `keep=False` marca todo el grupo. Una clave repetida con valores distintos puede ser una actualización, otra observación legítima o un conflicto, y la regla de negocio decide. No existe una política universal: `keep="first"` depende del orden físico del archivo y puede ser arbitrario; se necesita una precedencia (versión, fecha, fuente).',
      example: 'Muestra sintética: `df.duplicated().sum()` da 1 (fila 3 repite la 2). `df.duplicated(subset=["customerID"]).sum()` da 2 (filas 3 y 6 repiten C02; la 6 tiene cargo 90, no 85). Con `keep=False` se ven 3 filas de C02.',
      related: ['data-profiling', 'cardinalidad', 'granularidad', 'estadistica-descriptiva'],
      slides: ['laboratorio-perfilamiento', 'carga-inspeccion'], guideSection: G.labB,
      references: [guia(G.labB), pandasDoc('DataFrame.duplicated', 'pandas.DataFrame.duplicated')]
    },
    {
      id: 'cardinalidad', name: 'Cardinalidad', english: 'Cardinality', aliases: ['valores distintos', 'nunique', 'conteo distinto', 'distinct count'],
      category: 'Exploración', topic: 'profile',
      definition: 'Número de valores distintos de un atributo dentro de un conjunto observado.',
      explanation: 'Describe valores distintos, no unicidad de cada fila: una cardinalidad alta no implica unicidad de la fila. Para una columna sin nulos, `nunique()` igual al número de filas implica que no hay valores repetidos, y una cardinalidad menor implica que hay repetidos. `nunique()` excluye nulos por defecto y no equivale a contar categorías válidas. Que los identificadores distintos sean cuatro no significa que sean válidos ni que representen cuatro clientes reales.',
      example: 'En la muestra de seis filas, `df["customerID"].nunique()` devuelve 4 (C01 a C04). Si se espera una fila por cliente, el excedente es 2/6 = 33,33 % de las filas.',
      related: ['duplicados', 'data-profiling', 'unidad-analisis', 'tipo-fisico-semantico'],
      slides: ['perfilamiento', 'laboratorio-perfilamiento'], guideSection: G.labB,
      references: [guia(G.labB), pandasDoc('Series.nunique', 'pandas.Series.nunique')]
    },
    {
      id: 'tipo-fisico-semantico', name: 'Tipo físico y tipo semántico', english: 'Physical and semantic type', aliases: ['dtype', 'tipo de dato', 'tipo semántico', 'variable categórica', 'variable cuantitativa', 'variable crítica', 'object', 'ordinal', 'nominal'],
      category: 'Exploración', topic: 'profile',
      definition: 'El tipo físico indica cómo la herramienta representa un valor (por ejemplo, `object` o `int64`); el tipo semántico indica qué significa en el dominio y qué operaciones tienen sentido.',
      explanation: 'Pandas puede inferir `object` cuando una columna numérica contiene texto, espacios o símbolos, o inferir entero para un identificador al que no se debe sumar ni promediar. Los tipos inferidos deben contrastarse con el diccionario de datos. Los tipos semánticos habituales son identificador, nominal, ordinal, discreta, cuantitativa y temporal, cada uno con operaciones propias. Una variable codificada como 0 y 1 sigue siendo categórica; su media se interpreta como proporción solo con codificación y denominador definidos.',
      example: '`pd.to_numeric(df["MonthlyCharges"], errors="coerce")` convierte lo posible y deja `NaN` donde no. `s.notna() & numerico.isna()` marca originales no nulos que fallaron, sin modificar `df`. En Telco, `customerID` es identificador aunque parezca numérico.',
      related: ['data-profiling', 'metadatos', 'valores-faltantes', 'cardinalidad', 'estadistica-descriptiva'],
      slides: ['tipos', 'carga-inspeccion'], guideSection: G.tipos,
      references: [guia(G.tipos), pandasDoc('to_numeric', 'pandas.to_numeric')]
    }
  ]});
})();
