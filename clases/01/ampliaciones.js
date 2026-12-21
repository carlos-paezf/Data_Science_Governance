/* Clase 01 · ampliaciones conceptuales por diapositiva. Contrato: docs/fases/02/contratos.md. Fuente académica: guia-repaso.md. */
/* Clase 01 · ampliaciones de las diapositivas 1 a 8. Contrato: docs/fases/02/contratos.md §2.3 */
AcademicRegistry.define('01', { expansions: {

  'introduccion': {
    kind: 'academic',
    context: 'La sesión abre con una premisa que atraviesa todo el curso: antes de elegir un algoritmo hay que saber qué representa cada registro, de dónde viene y bajo qué condiciones puede usarse. El proyecto de abandono de clientes (churn) en una telecomunicadora será el hilo conductor.',
    concepts: ['dato', 'adquisicion', 'unidad-analisis', 'metadatos'],
    guide: { section: '01–03. El problema antes que la tecnología' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Cuatro perspectivas que se complementan' },
        { type: 'p', text: 'La **ciencia de datos** combina métodos estadísticos, computacionales y conocimiento del dominio para producir evidencia útil. La **ingeniería de datos** construye los procesos que obtienen, transforman y entregan esa evidencia. La **gestión de datos** reúne las prácticas operativas para conservarlos, recuperarlos y reutilizarlos. La **gobernanza** define quién decide sobre los datos, con qué políticas y qué responsabilidades. No son etapas aisladas ni sinónimos: un modelo excelente construido sobre datos sin procedencia clara es evidencia débil, y un repositorio perfectamente gobernado que no responde ninguna pregunta no aporta valor.' },
        { type: 'table', caption: 'Qué aporta cada perspectiva al proyecto de abandono', headers: ['Perspectiva', 'Pregunta que responde', 'Ejemplo en el caso de churn'], rows: [
          ['Ciencia de datos', '¿Qué evidencia sustenta la decisión?', 'Comparar tasas de abandono por tipo de contrato'],
          ['Ingeniería de datos', '¿Cómo llega el dato hasta el análisis?', 'Extraer cada mes los clientes activos desde facturación'],
          ['Gestión de datos', '¿Cómo se conserva y se recupera?', 'Guardar el extracto con fecha de corte y consultarlo después'],
          ['Gobernanza', '¿Quién decide y con qué reglas?', 'Definir quién autoriza usar el cargo mensual y por cuánto tiempo']
        ] },
        { type: 'h', text: 'Qué significa adquirir datos' },
        { type: 'p', text: 'Adquirir no es solo descargar un archivo: es conectar una necesidad de negocio con registros observables, condiciones de uso y responsables. Por eso la clase recorre el camino que va del origen al perfilamiento: de dónde sale el dato, cómo se representa, cómo se transporta, dónde se guarda y qué diagnóstico mínimo hay que hacer antes de transformarlo.' },
        { type: 'flow', caption: 'Hilo de la sesión', steps: ['Necesidad de negocio', 'Requisitos de datos', 'Fuentes y mecanismos', 'Almacenamiento y consulta', 'Perfilamiento'] }
      ],
      aplicacion: [
        { type: 'h', text: 'Ejemplo empresarial (ilustrativo)' },
        { type: 'p', text: 'Una telecomunicadora ficticia observa que cada mes se pierden clientes y pide "un modelo de churn". Antes de modelar, el equipo debe responder tres preguntas mínimas: qué representa una fila (cliente, contrato o factura), qué período cubre y qué significa exactamente "abandonar" (cancelación formal, cuatro meses sin consumo, portabilidad a otro operador). Sin esas respuestas, dos analistas podrían calcular tasas distintas con los mismos datos y ambas estar formalmente correctas.' },
        { type: 'list', items: [
          '**Ventaja de partir del dato:** se detectan pronto límites de cobertura, definiciones ambiguas y restricciones de uso.',
          '**Limitación:** el perfilamiento inicial no sustituye la validación con el responsable del sistema de origen; revela síntomas, no causas.'
        ] },
        { type: 'callout', tone: 'warning', title: 'Error frecuente', text: 'Empezar por la herramienta o el algoritmo ("usemos un bosque aleatorio") y descubrir tarde que la variable de interés se define distinto en dos sistemas. El costo de corregir la definición crece con cada etapa posterior.' },
        { type: 'callout', tone: 'tip', title: 'Criterio de aplicación', text: 'Ante cualquier conjunto de datos nuevo, escribe antes de analizar: entidad, período, atributo, unidad, origen y propósito. Si alguno no se puede completar, esa es la primera tarea de adquisición.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Un colega afirma: "tenemos 7.000 registros y un buen algoritmo, con eso basta para predecir el abandono". ¿Qué información mínima falta para juzgar si esa afirmación es sostenible?', answer: 'Falta saber qué representa cada registro (cliente, contrato o factura), qué período cubre, cómo se define el abandono, de qué sistema proviene cada atributo y con qué autorización puede usarse. Sin entidad, período, atributo, unidad, origen y propósito, el volumen no garantiza cobertura, representatividad ni significado; un conjunto grande con definiciones ambiguas produce conclusiones frágiles.' },
        { type: 'question', prompt: 'Distingue el rol de la ingeniería de datos y el de la gobernanza en el caso de churn.', answer: 'La ingeniería construye los procesos que extraen, transforman y entregan los datos (por ejemplo, la extracción mensual desde facturación). La gobernanza establece las reglas y responsables: quién puede acceder al cargo mensual, qué definición oficial tiene "cliente activo" y cuánto tiempo se conserva el extracto. Una ejecuta el flujo; la otra define las condiciones bajo las cuales ese flujo es legítimo y confiable.' },
        { type: 'references', items: [{ label: 'Guía de repaso, 01–03. El problema antes que la tecnología' }, { label: 'Guía de repaso, Idea transversal (Cómo utilizar esta guía)' }] }
      ]
    }
  },

  'problema-requisitos': {
    kind: 'academic',
    context: 'Tras fijar el hilo conductor, esta diapositiva muestra cómo una necesidad empresarial se convierte en una pregunta analítica y luego en requisitos de datos verificables. El corte temporal es el requisito que más errores silenciosos evita.',
    concepts: ['unidad-analisis', 'granularidad', 'requerimiento-datos', 'fuga-informacion', 'metadatos'],
    guide: { section: '01–03. El problema antes que la tecnología' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'De la pregunta de negocio a los requisitos' },
        { type: 'p', text: 'Una empresa puede interesarse por el abandono de tres maneras distintas: **describir** cuántos clientes se fueron (descriptivo), **explorar** qué características se asocian con la salida (exploratorio) o **anticipar** quién podría irse en un período futuro (predictivo). Cada objetivo cambia las variables necesarias y, sobre todo, el **corte temporal** de observación.' },
        { type: 'flow', caption: 'Del problema a la decisión', steps: ['Pregunta empresarial', 'Unidad de análisis', 'Datos necesarios', 'Evidencia', 'Decisión'] },
        { type: 'p', text: 'La **unidad de análisis** define qué representa una observación: cliente, contrato, factura o cliente-mes. La **granularidad** es el nivel de detalle con que se registra cada fila. Si la pregunta es cuántos clientes se fueron, contar facturas no equivale a contar personas, y un cliente puede tener varios contratos. El período de referencia también forma parte de la definición: abandono en un mes, en un año o desde la contratación son indicadores distintos.' },
        { type: 'table', caption: 'Requisitos que debe fijar una pregunta analítica', headers: ['Requisito', 'Qué decide', 'Ejemplo en churn'], rows: [
          ['Variable objetivo', 'Qué se quiere explicar o predecir', 'Cliente que cancela durante octubre de 2026'],
          ['Unidad de análisis', 'Qué es una fila', 'Cliente (no factura)'],
          ['Granularidad', 'Nivel de detalle de cada fila', 'Una fila por cliente y por corte mensual'],
          ['Período y corte', 'Qué se puede observar y cuándo', 'Atributos conocidos hasta el 30 de septiembre de 2026'],
          ['Cobertura', 'Qué población incluye el dato', 'Clientes de planes fijos y móviles activos al corte']
        ] },
        { type: 'h', text: 'El corte temporal y la fuga de información' },
        { type: 'p', text: 'La **fuga de información** (data leakage) ocurre cuando una variable predictora contiene información que no estaría disponible en el momento en que se haría la predicción. La variable objetivo sí se construye con el resultado histórico; los predictores no pueden depender de él. Para evitarlo se fijan dos fechas: la **fecha de corte** (último momento cuya información puede usarse como predictor) y la **ventana de observación** del resultado (el período posterior en que se verifica si ocurrió el abandono).' },
        { type: 'table', caption: 'Ejemplo ilustrativo: predecir abandono con corte el 30 de septiembre de 2026 y ventana del 1 al 31 de octubre de 2026', headers: ['Atributo candidato', 'Fecha del hecho', '¿Disponible al corte?', 'Uso'], rows: [
          ['Antigüedad en meses', 'Calculable al 30/09/2026', 'Sí', 'Predictor válido'],
          ['Cargo mensual de septiembre', 'Facturado el 05/09/2026', 'Sí', 'Predictor válido'],
          ['Llamadas a retención en octubre', '12/10/2026', 'No, es posterior al corte', 'Fuga: no usar como predictor'],
          ['Fecha de cancelación', '18/10/2026', 'No, es el resultado', 'Solo para construir la variable objetivo']
        ] }
      ],
      aplicacion: [
        { type: 'h', text: 'Aplicación al caso de la telecomunicadora' },
        { type: 'p', text: 'Si la pregunta es "qué clientes podrían abandonar en octubre", el equipo arma una tabla con una fila por cliente activo al 30 de septiembre. Las columnas son atributos observables a esa fecha; la columna objetivo vale 1 si existe una cancelación entre el 1 y el 31 de octubre. Quien incluya "llamadas a retención en octubre" obtendrá un rendimiento excelente en validación y un desempeño nulo en producción, porque esa llamada solo existe después de que el cliente decidió irse.' },
        { type: 'callout', tone: 'error', title: 'Error frecuente: fuga por construcción', text: 'Calcular un promedio "de los últimos 3 meses" tomando la fecha de hoy y no la fecha de corte de cada observación. El resultado incorpora meses posteriores al corte y el modelo parece mejor de lo que será.' },
        { type: 'callout', tone: 'warning', title: 'Error frecuente: unidad equivocada', text: 'Responder "cuántos clientes se fueron" contando filas de una tabla de facturas. Un cliente con tres facturas aparece tres veces; el indicador queda inflado sin que ninguna validación técnica lo detecte.' },
        { type: 'list', items: [
          '**Ventaja:** definir unidad y corte al inicio vuelve reproducible la tabla analítica y comparable entre meses.',
          '**Limitación:** un corte mensual rígido pierde señales intra-mes; si la decisión es semanal, el requisito de frecuencia cambia.',
          '**Criterio:** cada predictor debe poder responder "¿tenía este valor disponible el día de corte?" con evidencia, no con suposición.'
        ] }
      ],
      repaso: [
        { type: 'question', prompt: 'Con corte el 30/09/2026 y ventana de observación en octubre, ¿puede usarse como predictor el número de reclamos registrados entre el 1 y el 15 de octubre? Justifica.', answer: 'No. Esos reclamos ocurren dentro de la ventana de observación, es decir, después del corte; en el momento real de predicción no existen. Incluirlos introduce fuga de información: el modelo aprendería de hechos que pueden ser consecuencia del abandono. Sí podría usarse el número de reclamos registrados hasta el 30/09/2026.' },
        { type: 'question', prompt: '¿Es suficiente contar con miles de registros para construir un modelo confiable de abandono?', answer: 'No. Importan la cobertura de la población, la representatividad, la unidad de análisis, el significado de cada variable, la calidad y la oportunidad. Miles de filas de facturas no responden una pregunta sobre clientes, y registros sin corte temporal claro pueden contener fuga. El volumen no corrige un problema mal delimitado.' },
        { type: 'references', items: [{ label: 'Guía de repaso, 01–03. El problema antes que la tecnología (Conceptos teóricos y Ejemplo y precisión técnica)' }, { label: 'Kaufman, S., Rosset, S., Perlich, C. y Stitelman, O. (2012). Leakage in Data Mining: Formulation, Detection, and Avoidance. ACM Transactions on Knowledge Discovery from Data, 6(4)' }] }
      ]
    }
  },

  'ruta-aprendizaje': {
    kind: 'administrative',
    context: 'Esta diapositiva organiza el recorrido de cinco encuentros y las dos actividades calificables. Las fechas proceden del calendario del curso de este portal; confírmalas en el aula virtual.',
    concepts: ['evidencia'],
    guide: { section: '01–03. El problema antes que la tecnología' },
    sections: {
      fundamentos: [
        { type: 'p', text: 'Los cinco encuentros se encadenan: la Clase 01 adquiere y perfila datos; la 02 los transforma y los gobierna; la 03 formaliza calidad e integridad; la 04 aborda integración y arquitectura; la 05 cierra con gobernanza avanzada e IA. Cada sesión depende de la anterior, por lo que conviene conservar desde el inicio resultados, decisiones y evidencias de ejecución.' },
        { type: 'table', caption: 'Sesiones y entregas', headers: ['Encuentro', 'Fecha', 'Énfasis'], rows: [
          ['Clase 01', '14 dic. 2026', 'Adquisición y exploración'],
          ['Clase 02', '21 dic. 2026', 'Transformación y gobernanza'],
          ['Clase 03', '28 dic. 2026', 'Calidad e integridad'],
          ['Clase 04', '11 ene. 2027', 'Integración y arquitectura'],
          ['Clase 05', '18 ene. 2027', 'Gobernanza avanzada e IA']
        ] },
        { type: 'list', items: [
          '**Actividad 1.1 (27 dic. 2026, 40 %):** la clase 01 prepara su componente de carga y perfilamiento; la descripción completa y la rúbrica oficiales están en el aula virtual.',
          '**Actividad 2.1 (19 ene. 2027, 50 %):** su enunciado y rúbrica oficiales se consultan en el aula virtual.',
          '**Cuestionario final (20–22 ene. 2027, 10 %):** disponible del 20 al 22 de enero de 2027.',
          '**Foros:** son formativos y no califican.'
        ] },
        { type: 'callout', tone: 'tip', title: 'Recomendación', text: 'Guarda desde el primer día los resultados del perfilamiento y las decisiones de limpieza con su justificación: son la base de ambas actividades. Los criterios oficiales de evaluación se consultan en el aula, no en este material.' }
      ],
      aplicacion: [],
      repaso: [
        { type: 'references', items: [{ label: 'Guía de repaso, 01–03. El problema antes que la tecnología (Ruta académica)' }] }
      ]
    }
  },

  'dato-evidencia': {
    kind: 'academic',
    context: 'Con el problema delimitado, hace falta precisar qué es un dato y qué le falta para sustentar una decisión. La diapositiva recorre la cadena dato, información, conocimiento y evidencia mediante un único valor: 85.',
    concepts: ['dato', 'informacion', 'conocimiento', 'evidencia', 'metadatos', 'trazabilidad'],
    guide: { section: '04. Dato, información, conocimiento y evidencia' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Definiciones operativas' },
        { type: 'p', text: 'Un **dato** es una representación registrada de una observación, medición o hecho: un número, una categoría, un texto, una imagen o una señal. No es necesariamente verdadero; puede estar incompleto, mal medido o corresponder a un hecho ficticio. La **información** surge cuando el dato tiene contexto y significado: sabemos qué representa, a qué entidad pertenece y bajo qué condiciones se obtuvo. El **conocimiento** aparece al interpretar información y relacionarla con el dominio para formular conclusiones o hipótesis fundamentadas. La **evidencia** es la información o el análisis que, con procedencia conocida y método verificable, permite justificar una conclusión.' },
        { type: 'flow', caption: 'El valor 85 en cada nivel', steps: ['Dato: 85', 'Contexto: cargo mensual en USD', 'Información: cliente C02 tiene un cargo mensual de 85 USD', 'Hipótesis: relación con abandono', 'Evidencia: comparación documentada'] },
        { type: 'p', text: 'Por sí solo, `85` puede ser una edad, un código postal parcial, una duración en minutos o un importe. Solo al añadir atributo, unidad y entidad deja de ser ambiguo. Esa capa de contexto son los **metadatos**: nombre del atributo, tipo, unidad, origen, fecha de actualización, significado, restricciones, responsable o versión.' },
        { type: 'table', caption: 'Qué metadato resuelve cada pregunta sobre el valor 85', headers: ['Elemento', 'Ejemplo', 'Pregunta que resuelve'], rows: [
          ['Valor', '85', '¿Qué se registró?'],
          ['Atributo', 'MonthlyCharges', '¿Qué representa?'],
          ['Unidad', 'USD al mes (ejemplo)', '¿En qué escala?'],
          ['Entidad', 'C02', '¿A quién corresponde?'],
          ['Corte', 'Mes observado', '¿Cuándo es válido?'],
          ['Procedencia', 'Sistema de facturación', '¿De dónde viene?']
        ] },
        { type: 'p', text: 'Un **diccionario de datos** reúne las definiciones de los campos para que distintas personas los interpreten igual. Un **catálogo de datos** va más allá: permite descubrir activos, conocer propietarios, documentación y relaciones entre fuentes.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Del valor a la hipótesis en el caso de churn' },
        { type: 'p', text: 'Imagina que el cliente C02 tiene `MonthlyCharges = 85` (USD) y abandonó el servicio, mientras otros clientes con cargos menores permanecieron. Esa observación genera una hipótesis: los cargos altos podrían asociarse a mayor abandono. Para pasar de hipótesis a evidencia hay que comparar muchos clientes, controlar antigüedad y tipo de contrato, y documentar el método.' },
        { type: 'callout', tone: 'error', title: 'Error frecuente: asociación no es causalidad', text: 'Que los clientes con cargo alto abandonen más no demuestra que el cargo cause el abandono. Puede estar explicado por el tipo de contrato (mensual frente a anual), la antigüedad, la oferta de la competencia u otras variables no observadas. Distingue siempre observación (C02 abandonó), asociación (el cargo y el abandono varían juntos) e inferencia causal (modificar el cargo reduciría el abandono).' },
        { type: 'callout', tone: 'warning', title: 'Error frecuente: comparar valores sin unidad común', text: 'Un 85 en USD y un 85 en pesos colombianos no son comparables. Se necesita una unidad común y una regla de conversión con fecha o tasa pertinente; sin ella, la media o la comparación carecen de sentido.' },
        { type: 'list', items: [
          '**Ventaja de documentar metadatos:** reduce interpretaciones divergentes y acelera la incorporación de nuevas personas al análisis.',
          '**Limitación:** un diccionario desactualizado es peor que ninguno, porque da falsa seguridad; necesita responsable y versión.'
        ] }
      ],
      repaso: [
        { type: 'question', prompt: 'Escribe dos significados posibles para el valor 85 y explica qué metadatos permitirían elegir uno.', answer: 'Podría ser el cargo mensual de un cliente en USD o su antigüedad en meses. Para decidir hacen falta el nombre del atributo (MonthlyCharges), la unidad (USD al mes), la entidad (cliente C02), el corte temporal y la procedencia (sistema de facturación). Con ellos el dato se convierte en información interpretable.' },
        { type: 'question', prompt: 'En los datos, los clientes con cargo mensual alto abandonan más. ¿Qué otras explicaciones deberías descartar antes de recomendar bajar precios?', answer: 'El tipo de contrato (los contratos mensuales abandonan más y quizá tienen cargos distintos), la antigüedad, los servicios contratados y la oferta de la competencia. Una asociación solo se convierte en evidencia de causa con diseño y control adecuados; bajar precios sin ello podría reducir ingresos sin reducir el abandono.' },
        { type: 'references', items: [{ label: 'Guía de repaso, 04. Dato, información, conocimiento y evidencia (Contexto y metadatos, Actividad de repaso)' }] }
      ]
    }
  },

  'ciclo-vida': {
    kind: 'academic',
    context: 'Después de saber qué es un dato, se observa cómo vive dentro de la organización. El ciclo de seis etapas es un modelo didáctico para ubicar responsabilidades; no es una norma universal ni un flujo estrictamente lineal.',
    concepts: ['ciclo-vida-dato', 'adquisicion', 'almacenamiento', 'calidad-datos', 'trazabilidad'],
    guide: { section: '05. Ciclo de vida del dato' },
    sections: {
      fundamentos: [
        { type: 'p', text: 'El **ciclo de vida del dato** describe las etapas por las que pasa un dato desde que se captura hasta que se archiva o elimina. El libro «Adquisición, gestión y gobernanza de datos» ubica la adquisición al inicio y la gestión como el conjunto de prácticas que permiten localizar, acceder, procesar y reutilizar datos. La clase usa una secuencia simplificada de seis etapas.' },
        { type: 'flow', caption: 'Seis etapas y tres procesos transversales', steps: ['Adquirir', 'Almacenar', 'Procesar', 'Analizar', 'Usar', 'Disponer'] },
        { type: 'table', caption: 'Etapas ilustradas con una venta', headers: ['Etapa', 'Qué ocurre', 'Ejemplo de una venta'], rows: [
          ['Adquisición', 'Capturar o extraer información', 'Recibir T001 del sistema de ventas'],
          ['Almacenamiento', 'Persistir y organizar', 'Guardar registro y procedencia'],
          ['Procesamiento', 'Validar, limpiar y transformar', 'Estandarizar moneda y fecha'],
          ['Análisis', 'Consultar e interpretar', 'Calcular ventas por período'],
          ['Uso', 'Entregar evidencia a un consumidor', 'Planificar inventario'],
          ['Disposición', 'Archivar, retener o eliminar', 'Aplicar política de conservación']
        ] },
        { type: 'h', text: 'Procesos transversales' },
        { type: 'list', items: [
          '**Calidad:** evalúa la adecuación al propósito; puede verificarse en el origen, durante la integración y antes de publicar resultados.',
          '**Seguridad:** protege confidencialidad, integridad y disponibilidad mediante autenticación, autorización, cifrado y registro de accesos.',
          '**Gobernanza:** define reglas de decisión y responsables para todo el ciclo: estándares, acceso, clasificación y retención.'
        ] },
        { type: 'p', text: 'El ciclo tiene **retroalimentación**. Si un indicador resulta inexplicable, el analista puede descubrir que el origen omite ciertas operaciones y tendrá que volver a la adquisición, modificar el contrato de datos o incorporar otra fuente. Corregir en la capa analítica puede ser útil, pero si el defecto nace en el origen conviene resolverlo allí cuando sea viable, conservando evidencia del cambio.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Una factura de la telecomunicadora a lo largo del ciclo (ilustrativo)' },
        { type: 'list', items: [
          '**Adquirir:** la factura F-1001 del cliente C01 llega del sistema de facturación con identificador, importe y fecha.',
          '**Almacenar:** se guarda con su procedencia y la fecha en que se recibió.',
          '**Procesar:** se valida que la fecha exista y que el importe esté en la misma moneda que el resto.',
          '**Analizar:** se agrupan facturas por cliente y mes para obtener el cargo mensual.',
          '**Usar:** el área comercial decide a qué clientes ofrecer un plan alternativo.',
          '**Disponer:** una política de retención define cuánto tiempo se conserva el histórico y si se archiva o se anonimiza.'
        ] },
        { type: 'callout', tone: 'warning', title: 'Error frecuente: disposición igual a borrar', text: 'La disposición puede ser archivar, anonimizar o eliminar con autorización, según la finalidad y las obligaciones aplicables. Conservar todo indefinidamente tampoco es una regla apropiada. Y si se elimina una venta sin guardar su evidencia, una auditoría posterior queda limitada.' },
        { type: 'callout', tone: 'tip', title: 'Criterio de aplicación', text: 'Cuando un indicador sea inexplicable, ubica en qué etapa se introdujo la diferencia (¿llegó incompleto?, ¿se transformó mal?, ¿se agregó a otra granularidad?) antes de corregirlo en la capa donde lo notaste.' },
        { type: 'list', items: [
          '**Ventaja del modelo:** da un lenguaje común para asignar responsables por etapa.',
          '**Limitación:** simplifica; en la práctica hay etapas simultáneas, ciclos de reproceso y datos que nunca llegan a "disponer".'
        ] }
      ],
      repaso: [
        { type: 'question', prompt: 'Un indicador de ventas mensuales no coincide con el del sistema de origen. ¿Por qué el ciclo de vida sugiere revisar más allá de la capa de análisis?', answer: 'Porque la diferencia puede haberse introducido en cualquier etapa anterior: el origen pudo omitir operaciones, la adquisición pudo filtrar filas, o el procesamiento pudo transformar la fecha o la moneda. El ciclo tiene retroalimentación: si el defecto nace en el origen, conviene corregirlo allí o ajustar el contrato de datos, y cualquier corrección posterior debe conservar evidencia del cambio.' },
        { type: 'question', prompt: '¿La etapa de disposición equivale siempre a borrar los datos? Fundamenta.', answer: 'No. Puede incluir archivado, anonimización o eliminación autorizada, según la finalidad y las obligaciones aplicables. Conservar indefinidamente todo tampoco es apropiado. La decisión la fija la gobernanza mediante políticas de retención y debe conservar evidencia suficiente para auditoría.' },
        { type: 'references', items: [{ label: 'Guía de repaso, 05. Ciclo de vida del dato' }, { label: 'DAMA International (2017). DAMA-DMBOK2, cap. 1 (gestión de datos) y cap. 6 (almacenamiento y operaciones de datos)' }] }
      ]
    }
  },

  'adquisicion': {
    kind: 'academic',
    context: 'La adquisición abre el ciclo de vida. Esta diapositiva explica que capturar datos es la última parte de un proceso que empieza con requerimientos y fuentes, y que se cierra dejando evidencia verificable.',
    concepts: ['adquisicion', 'requerimiento-datos', 'data-contract', 'fuente-datos', 'granularidad', 'trazabilidad'],
    guide: { section: '06. Adquisición de datos: requerimientos, fuentes y viabilidad' },
    sections: {
      fundamentos: [
        { type: 'p', text: 'La **adquisición de datos** determina dónde obtener la información y por qué se necesita. El material institucional (§ 1.4.1) la estructura en tres decisiones previas a la captura técnica: identificar requerimientos, identificar fuentes y evaluar viabilidad y calidad.' },
        { type: 'flow', caption: 'Proceso de adquisición', steps: ['Requerimientos', 'Identificar fuentes', 'Evaluar viabilidad', 'Capturar', 'Registrar evidencia'] },
        { type: 'list', items: [
          '**Requerimientos:** propósito, variables, granularidad, rango temporal, cobertura, frecuencia, disponibilidad y restricciones de uso. Los funcionales dicen qué información hace falta; los no funcionales fijan seguridad, oportunidad, confiabilidad y capacidad.',
          '**Fuentes:** qué sistema genera cada atributo, quién es responsable, qué versiones existen y cuál es la fuente autorizada. Una tabla exportada y el sistema que la origina no son fuentes independientes.',
          '**Viabilidad y calidad:** disponibilidad, permisos, licencia, formato, estabilidad, cobertura, costo y posibles sesgos.'
        ] },
        { type: 'h', text: 'El contrato de datos' },
        { type: 'p', text: 'Un **contrato de datos** es un acuerdo sobre qué se entrega, cómo se interpreta, qué condiciones deben cumplirse y quién responde cuando algo cambia. No se reduce a un esquema técnico: puede ser un documento, una especificación de API o un esquema versionado con reglas de negocio.' },
        { type: 'table', caption: 'Componentes de un contrato de datos (ejemplo ficticio: extracto mensual de facturación)', headers: ['Componente', 'Qué fija', 'Ejemplo'], rows: [
          ['Esquema', 'Campos, tipos y formatos', 'cliente_id texto; cargo_mensual decimal; corte fecha ISO'],
          ['Semántica', 'Significado de cada atributo', 'cargo_mensual: importe facturado en el mes, sin impuestos, en USD'],
          ['Granularidad', 'Qué representa una fila', 'Un cliente por corte mensual'],
          ['Frecuencia', 'Cada cuánto se entrega', 'Mensual, dentro de los 5 días naturales siguientes al cierre'],
          ['Responsable', 'Quién responde ante cambios', 'Área de facturación (propietario del dato)'],
          ['Permisos', 'Quién puede usarlo y para qué', 'Solo analítica de retención; sin documento de identidad'],
          ['SLA de frescura', 'Antigüedad máxima aceptable', 'Al recibirlos, no más de 5 días naturales desde el cierre'],
          ['Versión', 'Control de cambios', 'v1.2; todo cambio de unidad exige v2.0']
        ] }
      ],
      aplicacion: [
        { type: 'h', text: 'Requisitos aplicados al abandono' },
        { type: 'table', headers: ['Requisito', 'Ejemplo aplicado al abandono'], rows: [
          ['Entidad', 'Cliente o contrato, según la pregunta'],
          ['Atributos', 'Antigüedad, cargo, tipo de contrato, abandono'],
          ['Corte', 'Datos observables antes del resultado'],
          ['Origen', 'CRM y facturación, según catálogo'],
          ['Frecuencia', 'Mensual para análisis histórico; otra según objetivo'],
          ['Restricciones', 'Acceso autorizado, datos mínimos necesarios']
        ] },
        { type: 'h', text: 'Granularidad y fechas' },
        { type: 'p', text: 'Si `clientes` tiene una fila por cliente y `facturas` una por factura, y C01 tiene tres facturas, unir ambas tablas produce tres filas de C01. Es correcto si el resultado tiene granularidad de factura; es un error contarlas como tres clientes. Además hay tres fechas distintas: **ocurrencia** (cuándo sucedió el hecho), **registro** (cuándo se guardó) y **adquisición** (cuándo se recibió). Una venta del día 1 registrada el día 3 queda fuera de una extracción que solo filtre por fecha de venta del día 3.' },
        { type: 'callout', tone: 'error', title: 'Error frecuente: cambio silencioso de unidad', text: 'Si el proveedor cambia MonthlyCharges de USD a COP sin cambiar el nombre, una validación de tipo sigue pasando. Hacen falta unidad declarada, versión del contrato y un control que impida mezclar importes no comparables. La respuesta no es convertir automáticamente sin evidencia.' },
        { type: 'callout', tone: 'warning', title: 'Evidencia no es verdad', text: 'Un conteo idéntico no prueba igualdad (dos conjuntos pueden tener el mismo número de filas y valores distintos), y una huella criptográfica compara bytes entre copias pero no certifica que los datos sean verdaderos.' },
        { type: 'callout', tone: 'tip', title: 'Minimización', text: 'Para una tasa agregada de abandono normalmente no se necesita el documento de identidad; puede bastar una clave técnica o seudonimizada. Que un atributo esté disponible no justifica recopilarlo.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Una extracción diaria del día 1 filtra las ventas por fecha de ocurrencia y se ejecuta al cierre de ese día; una venta ocurrida el día 1 se registra en el sistema el día 3 y nunca entra en ninguna extracción. ¿Qué decisión del proceso de adquisición faltó y cómo se corrige?', answer: 'Faltó definir en los requerimientos qué fecha gobierna la extracción: ocurrencia, registro o adquisición. Se corrige especificando en el contrato el criterio temporal (por ejemplo, fecha de ocurrencia con ventana de reingesta que recoja registros tardíos) y verificándolo con conteos y reglas de aceptación documentadas por ejecución.' },
        { type: 'question', prompt: 'Un conteo de filas y una huella del archivo coinciden con los de la semana pasada. ¿Qué conclusiones sí y cuáles no se pueden sacar?', answer: 'La huella coincidente indica que los bytes del archivo son idénticos a los de la copia anterior; el conteo igual descarta cierta pérdida de volumen. No prueba que los datos sean correctos, completos respecto al origen ni que la semántica no cambió. Para eso se requieren reglas de aceptación, versión del contrato y comparación contra la fuente.' },
        { type: 'references', items: [{ label: 'Guía de repaso, 06. Adquisición de datos: requerimientos, fuentes y viabilidad' }, { label: 'Guía de repaso, 06. Profundización: diseñar una adquisición confiable' }] }
      ]
    }
  },

  'fuentes': {
    kind: 'academic',
    context: 'Identificadas las necesidades, se evalúa de dónde pueden provenir los datos. La diapositiva distingue familias de fuentes y, sobre todo, separa fuente, mecanismo, formato y destino, capas que a menudo se confunden al diagnosticar errores.',
    concepts: ['fuente-datos', 'trazabilidad', 'linaje', 'metadatos', 'api', 'json'],
    guide: { section: '07. Fuentes de datos: procedencia y confiabilidad' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Familias de fuentes' },
        { type: 'p', text: 'El material institucional (§ 1.4.2) presenta cuatro familias. Son una clasificación útil pero con categorías que se superponen: un sensor de la empresa es IoT e interno a la vez. El criterio interno/externo describe la relación con la organización; IoT y redes sociales describen mecanismos o contextos de generación.' },
        { type: 'table', headers: ['Familia', 'Qué aporta', 'Ejemplos', 'Riesgo típico'], rows: [
          ['Interna', 'Operación propia', 'ERP, CRM, facturas, ventas', 'Silos y definiciones distintas'],
          ['Externa', 'Contexto fuera de la empresa', 'Datos abiertos, proveedores', 'Licencias, cobertura, actualización'],
          ['Redes sociales', 'Interacciones y opiniones', 'Comentarios, publicaciones', 'Sesgo de selección, privacidad'],
          ['IoT', 'Observaciones automáticas', 'Sensores, telemetría', 'Fallos, calibración, reloj']
        ] },
        { type: 'p', text: 'Un **ERP** (Enterprise Resource Planning) integra procesos operacionales como inventario, compras o contabilidad. Un **CRM** (Customer Relationship Management) administra interacciones y relaciones comerciales. Un sistema transaccional registra operaciones y no necesariamente conserva todo lo que el analista necesita. En telecomunicaciones, facturación y contratos pueden usar claves y fechas de actualización distintas.' },
        { type: 'h', text: 'Fuente, mecanismo, formato y destino' },
        { type: 'flow', caption: 'Cuatro capas que conviene no mezclar', steps: ['CRM (fuente)', 'API (mecanismo de acceso)', 'JSON (formato)', 'Data lake (destino)'] },
        { type: 'p', text: 'La **fuente** genera o proporciona la información; el **mecanismo** es cómo se accede (archivo exportado, consulta, API, eventos); el **formato** es cómo se serializa (CSV, JSON, Parquet); el **destino** es donde se conserva o procesa. Si un CSV exportado desde un CRM tiene menos filas que el origen, el defecto podría estar en los filtros de la exportación y no en el CRM.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Evaluar una fuente para el proyecto de churn' },
        { type: 'table', caption: 'Criterios de evaluación con ejemplos ilustrativos', headers: ['Criterio', 'Pregunta', 'Ejemplo'], rows: [
          ['Procedencia', '¿Quién genera el dato y con qué transformaciones previas?', 'Facturación genera el cargo; el CRM lo copia cada noche'],
          ['Cobertura', '¿Qué población incluye y cuál queda fuera?', 'El CRM omite clientes corporativos gestionados aparte'],
          ['Actualización', '¿Cada cuánto cambia y qué fecha representa?', 'Contratos se actualizan al instante; facturas, al cierre mensual'],
          ['Permisos', '¿Qué uso está autorizado?', 'Analítica agregada sí; contacto directo no'],
          ['Costo de acceso', '¿Cuánto cuesta obtenerlo en tiempo y recursos?', 'API con límite de solicitudes frente a exportación manual mensual']
        ] },
        { type: 'p', text: 'En redes sociales, quienes publican comentarios no representan necesariamente a todos los clientes (sesgo de selección). En IoT, un sensor mal calibrado produce valores perfectamente formateados pero inexactos. En datos abiertos, la fecha de publicación no siempre coincide con la fecha de observación. Una fuente pública, además, no garantiza libre reutilización para todos los fines.' },
        { type: 'callout', tone: 'error', title: 'Error frecuente: confundir copias con confirmación independiente', text: 'Dos copias del mismo CRM no confirman un dato de forma independiente si ambas derivan de la misma fuente y comparten sus errores. El linaje (mapa de dependencias) y la trazabilidad (registro de la extracción) permiten reconocer esa dependencia y decidir qué fuente prevalece cuando discrepan.' },
        { type: 'callout', tone: 'tip', title: 'Criterio de aplicación', text: 'Cuando dos fuentes discrepen, define una política de precedencia por atributo y conserva evidencia de la discrepancia; no la resuelvas silenciosamente en la transformación.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Un CSV exportado del CRM tiene menos clientes que el sistema de origen. ¿Por qué no es correcto concluir que el CRM está incompleto, y cómo localizarías el defecto?', answer: 'Porque fuente, mecanismo, formato y destino son capas distintas: la diferencia puede deberse a filtros de la exportación, a paginación incompleta, a un corte temporal distinto o a una transformación posterior. Se localiza comparando conteos en cada capa (origen, exportación, archivo, destino) con los mismos criterios de corte y registrando los parámetros de la extracción.' },
        { type: 'question', prompt: 'Una encuesta de satisfacción en redes sociales muestra poca insatisfacción. ¿Puede usarse como evidencia de baja probabilidad de abandono en toda la cartera?', answer: 'No sin análisis adicional. Quienes comentan en redes no representan necesariamente a todos los clientes (sesgo de selección), y el vínculo entre cuenta social y cliente puede ser incompleto o implicar problemas de privacidad. Serviría como señal complementaria, no como medida de la población.' },
        { type: 'references', items: [{ label: 'Guía de repaso, 07. Fuentes de datos: procedencia y confiabilidad' }, { label: 'Kleppmann, M. (2017). Designing Data-Intensive Applications. O\'Reilly, introducción de la Parte III («Systems of record and derived data»)' }] }
      ]
    }
  },

  'formatos': {
    kind: 'academic',
    context: 'Con la fuente identificada, queda decidir cómo se representa el dato. La diapositiva compara datos estructurados, semiestructurados y no estructurados, y muestra con un JSON concreto cómo aplanar un objeto anidado puede cambiar la granularidad y distorsionar una suma.',
    concepts: ['datos-estructurados', 'datos-semiestructurados', 'datos-no-estructurados', 'json', 'csv', 'granularidad', 'unidad-analisis'],
    guide: { section: '08. Estructurados, semiestructurados y no estructurados' },
    sections: {
      fundamentos: [
        { type: 'p', text: 'Los **datos estructurados** se organizan con un esquema definido: columnas con tipos, claves y restricciones, como en una tabla relacional. Un CSV puede representar información tabular, pero el formato por sí mismo no impone tipos ni restricciones: el lector debe inferirlos o recibir un contrato. Los **semiestructurados** tienen organización explícita mediante claves, etiquetas o jerarquías (JSON, XML); admiten atributos opcionales y anidamiento, y pueden validarse contra un esquema. Los **no estructurados** (texto libre, imágenes, audio) no se ajustan directamente a un esquema tabular de negocio, aunque tienen formatos técnicos y metadatos como fecha, duración, autor o resolución.' },
        { type: 'table', headers: ['Representación', 'Ejemplo', 'Consideración'], rows: [
          ['Tabular', 'Cliente, cargo, antigüedad', 'Definir tipos y claves'],
          ['JSON', 'Cliente con lista de servicios', 'Gestionar anidamientos y opcionales'],
          ['Texto libre', 'Motivo de cancelación', 'Interpretar significado y contexto']
        ] },
        { type: 'p', text: 'La distinción describe cómo se organizan los datos, no su calidad intrínseca: un JSON con campos opcionales sigue teniendo estructura validable, y una tabla relacional puede tener datos de mala calidad. La flexibilidad tampoco elimina la necesidad de acuerdos semánticos.' },
        { type: 'h', text: 'El objeto JSON de la guía' },
        { type: 'code', language: 'json', source: `{
  "id": "C01",
  "cargo": 70,
  "servicios": ["internet", "telefonia"],
  "contrato": {"tipo": "mensual", "activo": true}
}`, explanation: 'Un solo objeto con campos de tipos distintos: `id` es cadena, `cargo` es número, `servicios` es un arreglo con dos elementos y `contrato` es un objeto anidado con una cadena y un booleano. Representa un cliente (C01) con su cargo mensual de 70 y dos servicios contratados.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Aplanar el JSON: una fila por servicio' },
        { type: 'p', text: 'Para llevar el objeto a una tabla hay que decidir cómo representar los servicios: una lista dentro de una celda, columnas indicadoras o una tabla relacionada. Si se genera una fila por servicio, la **granularidad cambia de cliente a cliente-servicio**, pero el atributo `cargo` pertenece al cliente y se repite en cada fila.' },
        { type: 'table', caption: 'Resultado de aplanar con una fila por servicio (granularidad cliente-servicio)', headers: ['id', 'cargo', 'servicio'], rows: [
          ['C01', '70', 'internet'],
          ['C01', '70', 'telefonia']
        ] },
        { type: 'code', language: 'python', source: `import pandas as pd

cliente = {"id": "C01", "cargo": 70, "servicios": ["internet", "telefonia"]}

df = pd.DataFrame([cliente])          # 1 fila: granularidad cliente
filas = df.explode("servicios")       # 2 filas: granularidad cliente-servicio

print("cargo de origen:", df["cargo"].sum())
print("suma tras aplanar:", filas["cargo"].sum())`, explanation: '`pd.DataFrame([cliente])` crea una sola fila con la lista de servicios en una celda. `explode("servicios")` genera una fila por elemento de la lista y repite los demás campos, incluido `cargo`. La suma de `cargo` sobre la tabla original refleja la realidad (70); sobre la tabla aplanada cuenta el mismo cargo una vez por servicio (140). La salida muestra la multiplicación de granularidad: el dato no cambió, cambió la unidad de la fila.', output: 'cargo de origen: 70\nsuma tras aplanar: 140' },
        { type: 'callout', tone: 'error', title: 'Error frecuente: sumar un atributo de nivel superior tras aplanar', text: 'Sumar `cargo` sobre filas cliente-servicio da 140, el doble del cargo de origen (70). Con muchos clientes, el ingreso por abandono se sobreestima sin error técnico alguno. Se evita separando en dos tablas (clientes con una fila por cliente y servicios con una fila por cliente-servicio, unidas por `id`), o agregando a la unidad correcta antes de sumar, por ejemplo `filas.drop_duplicates("id")["cargo"].sum()` o `groupby("id")["cargo"].first().sum()`.' },
        { type: 'list', items: [
          '**Ventaja del JSON:** representa jerarquías y listas sin forzar columnas vacías; es el formato habitual de las API.',
          '**Limitación:** campos opcionales o tipos inconsistentes entre registros exigen validar contra un esquema antes de cargar.',
          '**No estructurados:** extraer características (transcribir audio, vectorizar texto) crea atributos derivados que deben documentarse y validarse.'
        ] }
      ],
      repaso: [
        { type: 'question', prompt: 'Un equipo aplana el JSON de 1.000 clientes con una fila por servicio y suma el cargo para estimar el ingreso mensual en riesgo. ¿Por qué el resultado es incorrecto y cómo lo corriges?', answer: 'El cargo pertenece al cliente, no al servicio; al aplanar a granularidad cliente-servicio se repite en cada fila, de modo que un cliente con dos servicios cuenta el doble (en el ejemplo, 140 en lugar de 70). Se corrige manteniendo una tabla de clientes con una fila por cliente para sumar cargos, o agregando antes a la unidad correcta (una fila por cliente) para luego unir los servicios.' },
        { type: 'question', prompt: '¿Un JSON carece de estructura por admitir campos opcionales?', answer: 'No. Tiene organización explícita (claves, tipos, jerarquía) y puede validarse contra un esquema que declare qué campos son obligatorios y cuáles opcionales. Lo que distingue a estructurados de semiestructurados es cómo se organiza el dato, no su calidad; incluso en JSON hace falta acordar la semántica de cada campo.' },
        { type: 'references', items: [{ label: 'Guía de repaso, 08. Estructurados, semiestructurados y no estructurados' }, { label: 'Documentación oficial de pandas: DataFrame.explode y json_normalize' }] }
      ]
    }
  }

}});

/* Clase 01 · ampliaciones conceptuales de las diapositivas 9 a 16.
   Contrato: docs/fases/02/contratos.md §2.3. Los datos y rutas de los ejemplos son ficticios. */
AcademicRegistry.define('01', { expansions: {

/* ------------------------------------------------------------------ 09 */
mecanismos: {
  kind: 'academic',
  context: 'Del sistema de origen al repositorio: qué contrato ofrece cada mecanismo de adquisición y qué debe controlarse antes de aceptar sus datos.',
  concepts: ['csv', 'json', 'consulta-sql', 'api', 'paginacion', 'evento', 'extraccion-incremental', 'idempotencia', 'fuente-datos', 'adquisicion'],
  guide: { section: '09. Mecanismos de adquisición (I): archivos y SQL' },
  sections: {
    fundamentos: [
      { type: 'p', text: 'Un **mecanismo de adquisición** es la vía concreta por la que los datos pasan de un sistema de origen a un repositorio de destino: un archivo entregado, una consulta autorizada, una llamada a un servicio o un mensaje emitido por un sistema. La elección depende del **contrato** disponible (qué promete el origen sobre estructura, frecuencia y alcance), del volumen, de la seguridad, del impacto sobre el sistema que produce los datos y de la necesidad de reproducir la extracción. Importa separar dos decisiones que suelen confundirse: el mecanismo (cómo se obtiene) y el modo de procesamiento (por lotes o por flujo, diapositiva 11). Un CSV puede alimentar un proceso casi continuo y una API puede consultarse una vez al mes.' },
      { type: 'h', text: 'Archivos CSV' },
      { type: 'p', text: 'CSV (valores separados por delimitador) es texto plano: cada línea es un registro y la primera suele contener los nombres de columna. No lleva tipos, ni esquema, ni garantías: el lector debe conocer el **delimitador**, la **codificación**, las comillas, el separador decimal y la convención para valores faltantes. Un identificador como `00123` debe leerse como texto; si se interpreta como entero se pierden los ceros iniciales y dos claves distintas pueden colisionar. La extensión `.csv` solo promete un formato aproximado, no que el contenido cumpla el contrato.' },
      { type: 'flow', caption: 'Ruta de un archivo hasta el repositorio', steps: ['Exportación', 'Archivo CSV', 'Parser y validación', 'DataFrame o repositorio'] },
      { type: 'code', language: 'python', source: `import pandas as pd

# ventas.csv (delimitado por punto y coma, decimal con coma):
# id;importe;fecha
# 00123;1500,50;2026-12-01
# 00124;980,00;2026-12-02
# 00125;;2026-12-02
ventas = pd.read_csv("ventas.csv", sep=";", decimal=",", dtype={"id": "string"})
print(ventas.shape)
print(ventas["importe"].isna().sum())
print(ventas["id"].tolist())`, explanation: '`sep=";"` y `decimal=","` declaran el formato real del archivo; sin ellos Pandas leería una sola columna o dejaría los importes como texto. `dtype={"id": "string"}` conserva los ceros iniciales. `shape` informa filas y columnas leídas, `isna().sum()` cuenta importes ausentes (la fila 00125 viene vacía) y `tolist()` muestra que las claves siguen siendo texto. Una lectura sin error no valida el contenido: aún falta comprobar encabezados, conteo esperado y rangos.', output: `(3, 3)
1
['00123', '00124', '00125']` },
      { type: 'h', text: 'Consulta SQL' },
      { type: 'p', text: 'SQL permite proyectar columnas (`SELECT`), identificar la tabla (`FROM`) y filtrar filas (`WHERE`) en sistemas que lo soportan. Para adquisición interesa una lectura **autorizada, acotada y reproducible**: se registra la consulta, el corte lógico, el esquema y la fecha de extracción. Un filtro temporal reduce las filas transferidas, pero no garantiza menor carga sobre el origen: el costo depende del plan de ejecución, de los índices y de la selectividad. Si se extraen varias tablas mientras cambian, cada una puede reflejar un momento distinto; una lectura consistente depende de mecanismos del motor. Se usan permisos mínimos de lectura y nunca credenciales embebidas en el código.' },
      { type: 'code', language: 'sql', source: `SELECT id, importe
FROM ventas
WHERE fecha >= '2026-12-01';`, explanation: '`SELECT id, importe` limita las columnas a las necesarias (principio de mínimo dato); `FROM ventas` fija la tabla de origen; `WHERE fecha >= ...` define el criterio temporal. Es un filtro, no un mecanismo completo de captura de cambios: no detecta filas borradas ni modificadas con fecha anterior.' },
      { type: 'h', text: 'API HTTP' },
      { type: 'p', text: 'Una **API** es un contrato de interacción entre componentes de software; no es sinónimo de HTTP ni de JSON, aunque suelan combinarse. En una API HTTP el cliente envía un método y una ruta y el servidor responde con un código de estado y, normalmente, un cuerpo. Cuando el resultado es grande, el servicio lo reparte en **páginas** y entrega un **cursor**: una referencia opaca, interpretada solo por el servicio, que el cliente devuelve para pedir la página siguiente. Los ejemplos que siguen son ficticios.' },
      { type: 'flow', caption: 'Ciclo de una extracción paginada', steps: ['Solicitar página', 'Validar respuesta', 'Guardar datos', 'Registrar cursor', 'Continuar o terminar'] },
      { type: 'code', language: 'http', source: `GET /api/ventas?fecha=2026-12-14&limit=2

HTTP/1.1 200 OK
{
  "items": [
    {"id": "T001", "importe": 100000},
    {"id": "T002", "importe": 85000}
  ],
  "next_cursor": "pagina_2"
}

GET /api/ventas?fecha=2026-12-14&limit=2&cursor=pagina_2

HTTP/1.1 200 OK
{
  "items": [
    {"id": "T003", "importe": 120000}
  ],
  "next_cursor": null
}`, explanation: 'La primera solicitud pide hasta 2 registros del 14 de diciembre de 2026. La respuesta trae `items` (T001 y T002) y `next_cursor: "pagina_2"`: según el contrato, ese valor se envía tal cual en el parámetro `cursor` de la solicitud siguiente; el cliente no lo construye ni asume que sea un número. La segunda respuesta devuelve T003 y `next_cursor: null`, que en este contrato señala el final. En total se recibieron 2 + 1 = 3 registros. Las rutas, campos e importes son ficticios; cada servicio real define su propia regla de término.' },
      { type: 'code', language: 'python', source: `import requests

def extraer(url, token, fecha):
    cursor, items, vistos = None, [], set()
    while True:
        params = {"fecha": fecha, "limit": 2}
        if cursor:
            params["cursor"] = cursor
        r = requests.get(url, params=params, timeout=30,
                         headers={"Authorization": f"Bearer {token}"})
        r.raise_for_status()
        cuerpo = r.json()
        if "items" not in cuerpo or "next_cursor" not in cuerpo:
            raise ValueError("Respuesta fuera del contrato")
        items.extend(cuerpo["items"])
        cursor = cuerpo["next_cursor"]
        if cursor is None:
            return items
        if cursor in vistos:
            raise RuntimeError("Cursor repetido: posible bucle")
        vistos.add(cursor)`, explanation: 'El bucle pide una página, falla de forma explícita ante un estado de error (`raise_for_status`), comprueba que existan las claves del contrato antes de confiar en el cuerpo, acumula `items` y reenvía `next_cursor`. Termina cuando el cursor es `None`. La guarda `vistos` evita un ciclo infinito si el servicio repitiera un cursor. El token llega como argumento: no se escribe en el código. Faltan elementos de producción (reintentos acotados, respeto de límites 429, persistencia por página), descritos en la tabla siguiente.' },
      { type: 'table', caption: 'Estados HTTP frecuentes y la actuación del cliente', headers: ['Situación', 'Interpretación y actuación'], rows: [
        ['200 OK', 'La solicitud tuvo éxito según HTTP. Validar esquema, rango temporal y completitud; no asumir calidad.'],
        ['401 / 403', 'Problema de autenticación o autorización. Revisar credenciales y permisos; no insistir sin cambios.'],
        ['429', 'Límite de solicitudes superado. Esperar el intervalo indicado, si existe.'],
        ['5xx', 'Fallo del servidor. Reintento acotado y registro del fallo; un error nunca equivale a «cero registros».']
      ] },
      { type: 'callout', tone: 'warning', title: 'HTTP 200 no certifica el esquema ni la cobertura', text: 'El código 200 indica que el servicio atendió la solicitud, no que `items` tenga los campos esperados, que cubra todo el rango pedido ni que no falten páginas. Una lista vacía puede ser legítima o un síntoma de filtros mal aplicados; solo la validación contra el contrato y el conteo esperado lo distinguen.' },
      { type: 'h', text: 'Eventos' },
      { type: 'p', text: 'Un **evento** representa algo que ocurrió: una venta creada, un pago confirmado. Un productor lo emite, un canal o cola lo almacena o distribuye y un consumidor lo procesa. Un evento de cambio no es necesariamente el estado completo de una entidad, por lo que necesita identidad y contexto suficientes para interpretarse. Como el sistema de entrega puede reenviar mensajes y la secuencia de llegada puede diferir de la de ocurrencia, la identidad del evento y la **idempotencia** (repetir una operación sin efectos adicionales indeseados) son requisitos de diseño, no detalles.' },
      { type: 'code', language: 'json', source: `{
  "event_id": "evt-0001",
  "type": "pago_confirmado",
  "occurred_at": "2026-12-14T10:00:02Z",
  "payload": {"cliente": "C-017", "monto": 45000}
}`, explanation: '`event_id` permite reconocer una reentrega del mismo evento; `type` indica qué ocurrió; `occurred_at` registra cuándo ocurrió (tiempo de evento), distinto del momento de recepción; `payload` contiene los datos del hecho. El identificador de cliente y el monto son ficticios.' },
      { type: 'table', caption: 'Comparación de mecanismos', headers: ['Mecanismo', 'Adecuado cuando', 'Control crítico'], rows: [
        ['CSV', 'Entregas de archivos o históricos', 'Esquema, codificación, conteo de filas'],
        ['SQL', 'Acceso autorizado a tablas', 'Filtros, consistencia del corte, permisos'],
        ['API', 'Acceso por contrato de servicio', 'Paginación, límites, manejo de errores'],
        ['Eventos', 'Cambios y señales frecuentes', 'Identidad, orden, reentrega']
      ] }
    ],
    aplicacion: [
      { type: 'h', text: 'Ejemplo empresarial (ilustrativo): conciliación de pagos de una telecomunicadora' },
      { type: 'p', text: 'Una operadora ficticia necesita conciliar cada día los pagos de sus clientes. Recibe un archivo CSV mensual de la entidad recaudadora (histórico), consulta por SQL la tabla de contratos de su sistema comercial, llama a la API de la pasarela de pagos para el detalle diario y se suscribe a eventos `pago_confirmado` para alertas operativas. Cada fuente tiene su propio control crítico: conteo y codificación en el CSV, corte lógico en SQL, cursor y límites en la API, identidad y reentrega en los eventos. Tratarlas con la misma rutina genérica oculta justamente esos riesgos.' },
      { type: 'h', text: 'Extracción completa frente a incremental' },
      { type: 'p', text: 'Una extracción **completa** solicita el conjunto definido para un corte y es la más simple de razonar, pero repite trabajo cuando la fuente crece. Una extracción **incremental** solicita solo lo cambiado desde una referencia llamada **cursor de extracción** (o *high-water mark*, la última posición leída): la fecha o clave hasta la que ya se leyó. No es la «marca de agua» (watermark) del procesamiento de flujos, que estima el progreso del tiempo de evento. La trampa clásica es guardar solo la fecha y filtrar con `>`: si varias filas comparten la misma marca y la lectura se cortó en medio de ellas, las no leídas se pierden. Un cursor compuesto por fecha y clave, con orden estable, evita ese caso.' },
      { type: 'code', language: 'sql', source: `SELECT id, importe, actualizado_en
FROM pagos
WHERE (actualizado_en, id) > (:ultima_fecha, :ultimo_id)
ORDER BY actualizado_en, id
LIMIT 1000;`, explanation: 'La comparación de fila `(actualizado_en, id) > (...)` avanza por pares ordenados, de modo que dos pagos con la misma `actualizado_en` quedan separados por `id`. `ORDER BY` fija un orden determinista y `LIMIT` acota cada lectura. Después de cargar el lote se guarda el último par `(actualizado_en, id)` como nueva marca. La sintaxis de comparación de filas existe en motores como PostgreSQL, MySQL y SQLite, pero no en todos; en otros se reescribe con condiciones `OR`. Una eliminación física no aparece en esta consulta: requiere otro mecanismo (borrado lógico o captura de cambios). Tampoco cubre las transacciones que confirman tarde con una `actualizado_en` anterior al cursor ya guardado: esas filas se omitirían, y se mitiga con una ventana de solape (releer un intervalo reciente, con carga idempotente) o con captura de cambios.' },
      { type: 'code', language: 'sql', source: `INSERT INTO pagos_dw (id, importe, actualizado_en)
VALUES (:id, :importe, :actualizado_en)
ON CONFLICT (id) DO UPDATE
SET importe = EXCLUDED.importe,
    actualizado_en = EXCLUDED.actualizado_en
WHERE EXCLUDED.actualizado_en >= pagos_dw.actualizado_en;`, explanation: 'Sintaxis de PostgreSQL. La cláusula `WHERE` evita que reaplicar una página antigua pise una versión más nueva ya cargada. Si el `id` ya existe, actualiza la fila en lugar de insertar otra: cargar dos veces la misma página deja el mismo resultado final. Esa es la **idempotencia de la carga**, y es lo que permite reintentar con seguridad cuando falló la confirmación del avance, que es la situación en la que se guarda la página pero no se registra el cursor.' },
      { type: 'h', text: 'Ventajas, limitaciones y criterios' },
      { type: 'table', headers: ['Mecanismo', 'Ventaja principal', 'Limitación principal'], rows: [
        ['CSV', 'Universal, fácil de entregar y archivar', 'Sin tipos ni esquema; contenido no verificado por el formato'],
        ['SQL', 'Lectura precisa y filtrable', 'Acoplamiento al esquema interno y posible impacto operativo'],
        ['API', 'Contrato explícito y desacoplamiento', 'Límites de uso, paginación, dependencia de disponibilidad'],
        ['Eventos', 'Baja espera entre ocurrencia y consumo', 'Reentrega, desorden y mayor complejidad de operación']
      ] },
      { type: 'list', items: ['Si el origen ofrece una API estable, se prefiere sobre consultar su base interna.', 'Si el volumen es histórico y la entrega es esporádica, un archivo con conteo y suma de control es suficiente.', 'Si la consulta compite con operaciones críticas, se usa una réplica o una ventana de baja carga.', 'Si se requiere reaccionar a cambios, se evalúan eventos, asumiendo reentrega e idempotencia.'] },
      { type: 'callout', tone: 'error', title: 'Errores frecuentes', text: 'Reportar «se descargaron 500 filas» como evidencia de completitud (una extracción parcial puede entregar exactamente 500); tratar un error 5xx como conjunto vacío; leer identificadores con ceros como números; asumir que un cursor es un número y construir la página siguiente; guardar solo la fecha como marca de agua con `>`; suponer que un evento llega una sola vez y en orden.' },
      { type: 'p', text: '**Interpretación del resultado.** Con el CSV de ejemplo, `(3, 3)` indica tres filas y tres columnas; el `1` revela un importe ausente que debe atenderse según regla, no imputarse en silencio; la lista de claves como texto confirma que no se perdieron ceros. En la extracción paginada, tres registros solo son «todos» si el cursor terminó en `null` y el conteo coincide con el declarado por el servicio o con una referencia independiente.' }
    ],
    repaso: [
      { type: 'question', prompt: 'Una API responde 200 con `items: []` para un día de ventas. ¿Se puede concluir que no hubo ventas?', answer: 'No. El 200 solo informa que la solicitud fue atendida. Una lista vacía puede ser legítima, pero también puede deberse a un filtro mal construido, a un rango fuera del contrato o a un fallo de cobertura del servicio. Hay que validar el esquema, comparar con un conteo de referencia o con días comparables y registrar la evidencia antes de aceptar el resultado.' },
      { type: 'question', prompt: 'Una extracción incremental guarda como cursor la mayor fecha leída y filtra con `fecha > cursor`. ¿Qué puede salir mal y cómo se corrige?', answer: 'Si varias filas comparten la misma fecha y la lectura terminó antes de leerlas todas, las restantes quedan excluidas en la ejecución siguiente porque no cumplen `>`. Se corrige con un cursor compuesto (fecha y clave) y un orden estable. Además, una eliminación física no se ve con este método y requiere otro mecanismo.' },
      { type: 'question', prompt: 'La carga guarda una página y falla antes de registrar el cursor. Al reintentar se vuelve a leer la misma página. ¿Qué evita duplicados?', answer: 'Una carga idempotente: escribir con la clave del registro (por ejemplo, actualizar si el `id` existe) o deduplicar por identificador. Así leer dos veces la misma página produce el mismo estado final.' },
      { type: 'references', items: [{ label: 'Guía de repaso, Clase 01 · secciones 09 (I), 09 (II) y 09 Profundización: contratos HTTP y extracción reproducible' }, { label: 'Documentación oficial de Pandas: pandas.read_csv (parámetros sep, decimal, dtype)', href: 'https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html' }, { label: 'Kleppmann, M. (2017). Designing Data-Intensive Applications. O’Reilly, cap. 11 (flujos de eventos y mensajería)' }] }
    ]
  }
},

/* ------------------------------------------------------------------ 10 */
calidad: {
  kind: 'academic',
  context: 'Calidad por diseño: incorporar controles desde la adquisición, distinguiendo lo técnico de lo semántico y dejando evidencia y responsable para cada regla.',
  concepts: ['calidad-datos', 'validacion-esquema', 'regla-semantica', 'data-contract', 'trazabilidad'],
  guide: { section: '10. Calidad por diseño y buenas prácticas' },
  sections: {
    fundamentos: [
      { type: 'p', text: 'La **calidad por diseño** consiste en incorporar controles desde la adquisición, en lugar de comprobar la calidad solo al final. Su fundamento es económico y causal: un defecto detectado en el origen se corrige una vez; el mismo defecto detectado en un tablero ya se propagó a transformaciones, modelos y decisiones, y obliga a reprocesar todo lo derivado. La idea no es impedir toda anomalía sino **prevenir, detectar y gestionar** incidencias en cada etapa, con decisiones explícitas sobre qué hacer con lo que falla.' },
      { type: 'flow', caption: 'Calidad incorporada al flujo de adquisición', steps: ['Capturar', 'Validar contrato', 'Aceptar o aislar', 'Registrar evidencia', 'Publicar'] },
      { type: 'p', text: 'Cada paso tiene una función. **Validar contrato** compara lo recibido con lo acordado (columnas, tipos, obligatoriedad). **Aceptar o aislar** decide el destino: los registros válidos avanzan y los dudosos van a una zona de cuarentena en lugar de borrarse. **Registrar evidencia** deja constancia de la regla aplicada, el número de registros afectados y el responsable. Solo después se **publica**, de modo que quien consume sabe qué garantías tiene el dato.' },
      { type: 'h', text: 'Controles técnicos y semánticos' },
      { type: 'p', text: 'Un **control técnico** (validación de esquema) verifica que el archivo pueda leerse, que tenga las columnas y tipos esperados y que los campos obligatorios existan. Un **control semántico** o de negocio verifica que el dato sea coherente con las reglas del dominio. Ambos son necesarios y ninguno sustituye al otro: un importe puede ser un número perfectamente válido para el esquema y, aun así, incoherente con el significado de la operación. Superar los controles de formato no demuestra exactitud respecto de la realidad.' },
      { type: 'callout', tone: 'info', title: 'El importe negativo: ¿error o devolución?', text: 'Un importe de -5 pasa cualquier control técnico (es un número decimal). Si el sistema solo registra ventas, es un defecto; si también registra devoluciones, es un dato válido. La regla semántica correcta depende del tipo de operación: «el importe es negativo solo si `tipo = devolucion`». Rechazar todo importe negativo eliminaría datos legítimos; aceptarlo sin condición dejaría pasar errores.' },
      { type: 'p', text: 'La **dimensión** (validez, unicidad, completitud, consistencia…) dice qué propiedad se mide; el **tipo de control** dice qué conocimiento hace falta para medirla. Son ejes distintos: una regla de validez puede ser técnica (el valor es convertible a número) o semántica (la antigüedad no puede ser negativa porque así funciona el negocio).' },
      { type: 'table', caption: 'Reglas de calidad: dimensión, tipo de control, evidencia y responsable (ejemplos ilustrativos)', headers: ['Regla', 'Dimensión', 'Tipo de control', 'Ejemplo de control', 'Evidencia', 'Responsable'], rows: [
        ['Tipo', 'Validez', 'Técnico', '`importe` convertible a número', 'Conteo de filas no convertibles', 'Ingeniería de datos'],
        ['Rango', 'Validez', 'Semántico (regla de dominio)', '`antiguedad_meses` mayor o igual a 0', 'Filas fuera de rango y ejemplos', 'Ingeniería de datos'],
        ['Unicidad de clave', 'Unicidad', 'Semántico (depende de la unidad de análisis)', 'Un `id` por fila si esa es la unidad', 'Cantidad de claves repetidas', 'Dueño del dato'],
        ['Completitud', 'Completitud', 'Técnico (campos obligatorios)', '`id` y `fecha` no nulos', 'Porcentaje de nulos por columna', 'Ingeniería de datos'],
        ['Coherencia', 'Consistencia', 'Semántico', '`fecha_cancelacion` no anterior a `fecha_inicio`', 'Filas incoherentes registradas en cuarentena', 'Dueño del dominio'],
        ['Importe negativo', 'Validez', 'Semántico', 'Negativo solo si `tipo = devolucion`', 'Filas negativas con tipo distinto de devolución', 'Facturación (dueño del dominio)']
      ] },
      { type: 'p', text: 'Las seis dimensiones que usa esta clase se resumen en la tabla siguiente, cada una con la pregunta que responde y un control posible. Son ilustrativas: otros marcos agrupan o nombran las dimensiones de forma distinta.' },
      { type: 'table', caption: 'Seis dimensiones de calidad: pregunta y control (ejemplos ilustrativos)', headers: ['Dimensión', 'Pregunta que responde', 'Control posible'], rows: [
        ['Completitud', '¿Están presentes los datos que se necesitan?', 'Porcentaje de no nulos de `id` y `fecha`'],
        ['Validez', '¿El valor respeta tipo, formato y dominio?', '`importe` convertible a número; `antiguedad_meses` mayor o igual a 0'],
        ['Unicidad', '¿Cada entidad aparece una sola vez?', 'Conteo de claves repetidas con `duplicated`'],
        ['Consistencia', '¿Concuerdan los valores entre campos o entre fuentes?', '`fecha_cancelacion` no anterior a `fecha_inicio`'],
        ['Exactitud', '¿El valor refleja la realidad?', 'Contraste de una muestra con una referencia fiable, como la facturación'],
        ['Oportunidad', '¿Está disponible y vigente cuando se necesita?', 'Días entre el cierre y la carga, frente al máximo acordado (por ejemplo, 5 días naturales)']
      ] },
      { type: 'p', text: 'La oportunidad se vincula con el SLA de frescura del contrato de datos. Dos precisiones adicionales son necesarias hoy. Primero, una **anomalía** es una señal que exige investigación, no un error demostrado: un cargo excepcionalmente alto puede ser legítimo. Segundo, **exactitud** solo se evalúa contra una referencia fiable (por ejemplo, contrastar un cargo con la facturación), algo que un control de formato nunca hace.' },
      { type: 'h', text: 'Trazabilidad y prácticas de adquisición' },
      { type: 'p', text: 'Para que los controles sean auditables se registran procedencia, momento de extracción, versión del esquema, número de registros, reglas aplicadas, incidencias y responsables. Se conserva el dato original (o una referencia reproducible, cuando la política lo permita) separado del dato tratado. El perfilamiento **diagnostica**; la limpieza **actúa** según una política. Imputar un faltante mejora la completitud, pero no demuestra que el valor imputado sea exacto.' }
    ],
    aplicacion: [
      { type: 'h', text: 'Ejemplo empresarial (ilustrativo): ingreso de pagos con devoluciones' },
      { type: 'p', text: 'Una operadora ficticia recibe diariamente un archivo de pagos que incluye ventas y devoluciones. Sin la regla semántica, un analista que «limpia los negativos» elimina las devoluciones y sobreestima los ingresos; con una regla que prohíbe todo negativo, el proceso rechaza filas legítimas. El control correcto combina la regla de negocio, un registro de las filas aisladas y un responsable que decida los casos dudosos.' },
      { type: 'code', language: 'python', source: `import pandas as pd

pagos = pd.DataFrame({
    "id": ["V1", "V2", "V3", "V4"],
    "importe": [100.0, -5.0, -5.0, None],
    "tipo": ["venta", "devolucion", "venta", "venta"],
})

print(pagos["id"].duplicated().sum())
print(pagos["importe"].isna().sum())
print((pagos["importe"] < 0).sum())
print(((pagos["importe"] < 0) & (pagos["tipo"] != "devolucion")).sum())`, explanation: 'La primera línea cuenta claves repetidas (unicidad); la segunda, importes ausentes (completitud); la tercera, todos los negativos (un control técnico ingenuo); la cuarta aplica la regla semántica: negativos cuyo tipo no es devolución. La diferencia entre la tercera y la cuarta es precisamente la lección de la diapositiva: V2 es un negativo legítimo y V3 es un defecto.', output: `0
1
2
1` },
      { type: 'p', text: '**Interpretación.** `0` significa que no hay claves repetidas. `1` señala un importe ausente (V4) que debe tratarse según política: cuarentena, consulta al origen o imputación documentada. `2` es el número de negativos, pero solo `1` viola la regla de negocio (V3). Un informe que publicara «2 errores de importe» sería incorrecto; uno que publicara «0 errores» por no haber validado el tipo también lo sería. Cada cifra debe acompañarse de la regla que la produce.' },
      { type: 'h', text: 'Ventajas, limitaciones y criterios de aplicación' },
      { type: 'list', items: [
        '**Ventajas:** reduce el reproceso, hace explícitos los acuerdos con el origen y deja evidencia auditable.',
        '**Limitaciones:** cada regla tiene un costo de mantenimiento; las reglas semánticas dependen de conocimiento del dominio que puede cambiar; los controles automáticos no detectan errores plausibles pero falsos.',
        '**Criterio de aplicación:** priorizar reglas según el riesgo para la decisión que consumirá el dato; las reglas que afectan indicadores críticos (ingresos, abandono) merecen bloqueo de publicación, las demás pueden generar solo advertencias.',
        '**Criterio de destino:** aceptar, corregir, poner en cuarentena o rechazar dependen del propósito y de la evidencia; ninguna decisión es válida sin registro.'
      ] },
      { type: 'callout', tone: 'error', title: 'Errores frecuentes', text: 'Validar solo el formato y declarar «datos de calidad»; borrar anomalías sin investigarlas; imputar sin registrar qué se imputó; mezclar en el mismo repositorio datos brutos y tratados; asignar reglas sin responsable, de modo que nadie decide cuando fallan.' }
    ],
    repaso: [
      { type: 'question', prompt: 'Un archivo de pagos contiene un importe de -5. ¿Debe rechazarse siempre?', answer: 'No. Pasa los controles técnicos de tipo y puede ser una devolución o un ajuste válido. La decisión depende de una regla semántica ligada al tipo de operación: si el registro es una devolución, es válido; si es una venta, se aísla para revisión. Rechazar todos los negativos eliminaría datos legítimos y distorsionaría los ingresos.' },
      { type: 'question', prompt: '¿Por qué conviene aislar en cuarentena los registros dudosos en lugar de eliminarlos?', answer: 'Porque una anomalía es una señal y no un error demostrado. Eliminarla destruye evidencia y puede sesgar los resultados; aislarla permite investigar con el responsable del dominio, corregir el origen si procede y mantener la trazabilidad de qué se excluyó y por qué.' },
      { type: 'references', items: [{ label: 'Guía de repaso, Clase 01 · sección 10. Calidad por diseño y buenas prácticas' }, { label: 'DAMA International (2017). DAMA-DMBOK2, cap. 13 (calidad de datos)' }, { label: 'ISO/IEC 25012:2008. Software engineering: Software product Quality Requirements and Evaluation (SQuaRE), Data quality model' }] }
    ]
  }
},

/* ------------------------------------------------------------------ 11 */
'batch-streaming': {
  kind: 'academic',
  context: 'Dos políticas de procesamiento sobre la misma entrada: cuándo se dispara el cómputo, qué latencia y qué complejidad implica, y cómo se gestionan tiempo, estado y fallos.',
  concepts: ['batch', 'streaming', 'microbatch', 'conjunto-acotado-no-acotado', 'disparador', 'latencia', 'throughput', 'lag', 'backpressure', 'ventana-temporal', 'tiempo-evento', 'watermark', 'evento-tardio', 'gestion-estado', 'checkpoint-recuperacion', 'semantica-entrega', 'idempotencia'],
  guide: { section: '11. Batch, streaming y microbatch' },
  sections: {
    fundamentos: [
      { type: 'h', text: 'Definiciones: conjuntos acotados y flujos no acotados' },
      { type: 'p', text: 'El **procesamiento por lotes** (batch) trabaja sobre un **conjunto acotado**: una colección finita de registros que ya está completa cuando empieza el cómputo, por ejemplo todos los pagos de noviembre. El **procesamiento de flujos** (streaming) trabaja sobre un **flujo potencialmente no acotado**: eventos que siguen llegando y para los que no existe necesariamente un «total final». Esta diferencia de modelo, y no la velocidad, es lo que separa ambos enfoques: el lote puede preguntar «¿cuánto fue el total?», mientras que el flujo debe preguntar «¿cuánto hay en esta ventana de tiempo?».' },
      { type: 'flow', caption: 'Batch', steps: ['Eventos', 'Acumulación', 'Disparo del lote', 'Procesamiento', 'Resultado'] },
      { type: 'flow', caption: 'Streaming', steps: ['Eventos', 'Canal continuo', 'Procesamiento', 'Estado o ventana', 'Resultado'] },
      { type: 'p', text: 'Un lote no es necesariamente un archivo ni se ejecuta una vez al día. Streaming no significa tiempo cero, ausencia de buffers ni procesamiento necesariamente individual: un flujo real contiene eventos tardíos, duplicados y desordenados. **Microbatch** es la ejecución, por un motor de flujo, de lotes pequeños (por intervalo de tiempo o por cantidad) sobre una fuente no acotada, con posiciones de lectura (offsets) y estado persistentes; combina procesamiento frecuente con agrupación, pero no es una garantía de latencia: esta depende de la frecuencia, la espera y el costo de ejecución. Su estado de ventanas o de deduplicación es el mismo que el de un flujo por evento: lo que cambia es la granularidad de ejecución y de confirmación.' },
      { type: 'p', text: '**Criterio para pasar de lote a microbatch.** Se justifica cuando se cumplen a la vez tres condiciones: la fuente sigue llegando de forma continua (no es un conjunto cerrado), la espera tolerable baja de horas a minutos o pocos segundos y conviene conservar la ejecución e incluso el reproceso por intervalos. Si la fuente es un conjunto acotado y solo se programa el mismo trabajo con más frecuencia, es un **batch frecuente**, no un microbatch. Si la tolerancia es de segundos o menos, o la lógica debe reaccionar a cada evento, corresponde streaming. Aclaración sobre la simulación: allí la etiqueta «Batch» designa la **política de acumulación** (publicar al completar B eventos), no una frontera de producto; un lote de 2 es un caso ilustrativo de agrupación pequeña.' },
      { type: 'h', text: 'Disparadores y acumulación' },
      { type: 'p', text: 'Un **disparador** (trigger) es la condición que inicia el cómputo de un lote. Hay tres familias: **por horario** (todos los días a las 02:00), **por tamaño** (al acumular 4 eventos o 10 000 registros) y **por evento** (al llegar un registro, propio del flujo). Mientras no se cumple el disparador, los eventos permanecen **acumulados**: esa espera es el costo del lote, a cambio de operar sobre un conjunto delimitado, reintentar el lote completo y amortizar costos fijos.' },
      { type: 'callout', tone: 'info', title: 'Cálculo temporal: espera de acumulación frente a tiempo total', text: 'Con llegada regular de 1 evento por segundo y disparador por tamaño de 4 eventos: el evento 1 llega en t = 1 s y el lote se publica en t = 4 s, así que su espera de acumulación es 4 - 1 = 3 s. Los eventos 2, 3 y 4 esperan 2, 1 y 0 s. Esa cifra es solo la espera ideal de acumulación: el tiempo total hasta que el resultado es visible incluye además transporte, cómputo y entrega.' },
      { type: 'h', text: 'Latencia, throughput y lag' },
      { type: 'p', text: '**Latencia** es el tiempo entre un origen definido y un efecto observado; hay que declarar ambos extremos (por ejemplo, desde que el evento ocurre hasta que aparece en el tablero). Puede descomponerse en cuatro partes que se suman:' },
      { type: 'formula', expression: 'L_total = L_transporte + L_acumulación + L_cómputo + L_entrega', explanation: 'El batch aumenta sobre todo L_acumulación; el streaming la reduce pero puede aumentar L_cómputo por mantener estado. Ejemplo ilustrativo (valores ficticios) para el evento 1 del lote de 4: 0,2 + 3 + 0,5 + 0,3 = 4,0 s; para el evento 4: 0,2 + 0 + 0,5 + 0,3 = 1,0 s.' },
      { type: 'formula', expression: 'throughput = eventos procesados / intervalo de tiempo', explanation: 'Debe indicarse qué se cuenta (eventos, filas, bytes) y en qué intervalo. Si en 10 s llegan 100 eventos y se publican 80, la llegada es 10 eventos/s y la publicación 8 eventos/s; quedan 20 pendientes. Ese resultado no equivale a una latencia media de 2 s: para calcularla hacen falta los tiempos individuales de cada evento.' },
      { type: 'p', text: '**Lag** (retraso) es la diferencia respecto de un estado de referencia, por ejemplo eventos pendientes o retraso temporal; no son unidades intercambiables. Si la llegada sostenida es 10 eventos/s y la capacidad de procesamiento es 8 eventos/s, el lag crece 2 eventos/s: tras 60 s hay 120 eventos pendientes. Cuando la capacidad se supera de forma sostenida el sistema necesita **contrapresión** (backpressure): señalar al productor que reduzca el ritmo, o aplicar colas acotadas y políticas explícitas, porque un buffer sin límite solo traslada el problema a la memoria.' },
      { type: 'h', text: 'Estado y ventanas temporales' },
      { type: 'p', text: 'Calcular «ventas por minuto» o «tasa anormal de fallos» exige recordar información entre eventos: eso es la **gestión de estado** (por ejemplo, el conteo parcial de cada ventana). El estado ocupa memoria, debe persistirse para sobrevivir a fallos y crece si no se limpia al cerrar ventanas. Como un flujo no tiene final, las agregaciones se hacen sobre **ventanas temporales**:' },
      { type: 'table', caption: 'Tipos de ventana', headers: ['Ventana', 'Descripción', 'Ejemplo'], rows: [
        ['Fija (tumbling)', 'Intervalos consecutivos que no se superponen; cada evento cae en una sola', 'Ventas por bloque de 5 minutos'],
        ['Deslizante (sliding)', 'Intervalos de duración fija que avanzan en pasos menores; un evento puede pertenecer a varias', 'Promedio de los últimos 10 minutos actualizado cada minuto'],
        ['De sesión (session)', 'Agrupa actividad separada por un periodo de inactividad; su duración varía', 'Interacciones de un cliente en la app hasta 15 minutos sin actividad']
      ] },
      { type: 'h', text: 'Tiempo de evento y tiempo de procesamiento' },
      { type: 'p', text: 'El **tiempo de evento** es cuándo ocurrió el hecho; el **tiempo de procesamiento** es cuándo lo recibe el sistema. Pueden diferir por red, reintentos o dispositivos desconectados. Si una ventana se define por tiempo de evento, un evento tardío debe asignarse a la ventana donde ocurrió, no a la de su llegada. El sistema no puede saber con certeza si llegarán más eventos anteriores, de modo que usa una **marca de agua** (watermark): una estimación del progreso del tiempo de evento. Una regla habitual es `marca = mayor tiempo de evento visto - retraso permitido`; la ventana se cierra cuando la marca alcanza su límite superior. La marca no prueba que nunca llegarán eventos más antiguos; los que llegan después del cierre son **eventos tardíos** y requieren una política declarada: actualizar el resultado, derivarlos a revisión o descartarlos.' },
      { type: 'table', caption: 'Ejemplo de la guía: ventanas fijas de 5 s', headers: ['Evento', 'Ocurre (s)', 'Se recibe (s)', 'Ventana por tiempo de evento', 'Ventana por tiempo de recepción'], rows: [
        ['E01', '1', '1', '[0, 5)', '[0, 5)'],
        ['E02', '3', '3', '[0, 5)', '[0, 5)'],
        ['E03', '6', '6', '[5, 10)', '[5, 10)'],
        ['E04', '4', '8', '[0, 5)', '[5, 10)']
      ] },
      { type: 'code', language: 'python', source: `from collections import Counter

eventos = [("E01", 1, 1), ("E02", 3, 3), ("E03", 6, 6), ("E04", 4, 8)]

def ventana(t, ancho=5):
    return (t // ancho) * ancho

por_evento = Counter(ventana(t_ev) for _, t_ev, _ in eventos)
por_recepcion = Counter(ventana(t_rec) for _, _, t_rec in eventos)
print(sorted(por_evento.items()))
print(sorted(por_recepcion.items()))`, explanation: '`ventana(t)` devuelve el inicio de la ventana fija de 5 s que contiene a `t`. Cada tupla es (evento, tiempo de evento, tiempo de recepción). Con tiempo de evento, E04 (ocurre en 4) cae en la ventana que empieza en 0 y la cuenta pasa de 2 a 3. Con tiempo de recepción cae en la ventana que empieza en 5, y atribuye al segundo intervalo un hecho del primero.', output: `[(0, 3), (5, 1)]
[(0, 2), (5, 2)]` },
      { type: 'p', text: '**Marca de agua sobre este ejemplo.** Con retraso permitido de 5 s, cuando llega E03 (tiempo de evento 6) la marca vale 6 - 5 = 1, menor que 5: la ventana [0, 5) sigue abierta y E04 se incorpora al llegar en t = 8. Con retraso permitido de 1 s la marca sería 6 - 1 = 5, la ventana ya estaría cerrada y E04 sería un evento tardío sujeto a la política declarada. Un retraso mayor da resultados más completos pero los publica más tarde: es un compromiso entre completitud y latencia.' },
      { type: 'h', text: 'Recuperación ante fallos y semánticas de entrega' },
      { type: 'p', text: 'Un procesador puede caer en cualquier momento. Para recuperarse, los sistemas de flujo guardan periódicamente un **checkpoint**: una instantánea del estado y de la posición leída en la fuente. Al reiniciar se restaura el último checkpoint y se **reprocesa** desde esa posición, lo que puede repetir eventos ya procesados después del checkpoint. En un lote la recuperación es más simple: se vuelve a ejecutar el lote fallido.' },
      { type: 'table', caption: 'Semánticas de entrega', headers: ['Semántica', 'Garantía', 'Riesgo', 'Cuándo se tolera'], rows: [
        ['At-most-once', 'Cada mensaje se entrega como máximo una vez', 'Pérdidas', 'Métricas aproximadas donde perder algunos eventos es aceptable'],
        ['At-least-once', 'Cada mensaje se entrega al menos una vez', 'Duplicados', 'Cuando el efecto es idempotente o se deduplica'],
        ['Exactly-once (efectiva)', 'El efecto sobre el estado ocurre una sola vez dentro de una frontera declarada', 'Mayor complejidad y costo; la garantía no se extiende más allá de su frontera', 'Totales financieros que no admiten duplicar ni perder']
      ] },
      { type: 'p', text: 'Una entrega exacta de extremo a extremo no existe como propiedad gratuita: en la práctica se obtiene combinando at-least-once con **idempotencia**, de modo que reprocesar un evento no repita su efecto. Recibir un mensaje una vez no equivale a registrar la venta una vez en todos los sistemas.' },
      { type: 'code', language: 'python', source: `aplicados = set()
total = 0
for id_evento, importe in [("T001", 100), ("T001", 100), ("T002", 50)]:
    if id_evento in aplicados:
        continue
    aplicados.add(id_evento)
    total += importe
print(total)`, explanation: 'El segundo `T001` simula una reentrega tras un fallo antes de confirmar. El conjunto `aplicados` reconoce el identificador y evita sumarlo de nuevo: el resultado es 100 + 50 = 150. Sin la comprobación sería 250. En un sistema real el registro del identificador y la escritura del efecto deben ser atómicos (misma transacción); de lo contrario, un fallo entre ambos reintroduce el problema.', output: '150' },
      { type: 'h', text: 'Criterios de selección' },
      { type: 'table', caption: 'Selección según el servicio esperado', headers: ['Criterio', 'Batch', 'Streaming', 'Microbatch'], rows: [
        ['Latencia tolerable', 'Minutos a horas o más', 'Segundos o menos', 'Segundos a pocos minutos'],
        ['Volumen y costo', 'Eficiente en cómputo masivo programado', 'Recursos permanentes encendidos', 'Intermedio'],
        ['Complejidad operativa', 'Gestión de lotes y reintentos', 'Estado, orden, reentrega y recuperación', 'Gestión de intervalos; el estado entre microlotes depende del motor'],
        ['Corrección', 'Fácil de reproducir sobre conjunto fijo', 'Depende de marcas de agua y política de tardíos', 'Reproducible por intervalo'],
        ['Caso típico', 'Informe periódico, conciliación', 'Alerta operacional', 'Tablero casi en vivo']
      ] }
    ],
    aplicacion: [
      { type: 'h', text: 'Tres decisiones en una misma empresa (ejemplo ilustrativo)' },
      { type: 'list', items: [
        '**Liquidación mensual de comisiones: batch.** Se necesita el conjunto completo del mes, el resultado es auditable y reproducible, y una espera de horas es aceptable. Ejecutar la liquidación sobre un flujo agregaría complejidad sin beneficio.',
        '**Alerta de fraude en un pago: streaming.** Una transacción sospechosa pierde valor si se detecta horas después. Se usan eventos, estado por cliente (por ejemplo, número de pagos en los últimos minutos) y ventanas deslizantes. Aun así necesita información histórica calculada por lotes (perfil habitual del cliente): la arquitectura suele combinar ambos modos.',
        '**Tablero de ventas actualizado cada 5 minutos: microbatch.** Un disparador por tiempo de 5 min agrupa lo llegado y actualiza el tablero. Con llegadas uniformes la espera media de acumulación es 2,5 min y la máxima 5 min. Si el trabajo solo lee una tabla o un archivo acotado cada 5 minutos, es un batch frecuente programado; se considera microbatch cuando un motor de flujo lee una fuente no acotada por intervalos, con offsets y estado persistentes. En ambos casos la latencia no es de segundos y se puede reprocesar un intervalo completo.'
      ] },
      { type: 'p', text: 'En los tres casos la decisión no la determina la tecnología disponible, sino el **servicio esperado**: cuánta espera tolera el consumidor, qué ocurre si hay duplicados o pérdidas, y cuánta complejidad operativa puede sostener el equipo.' },
      { type: 'h', text: 'Interpretación de resultados' },
      { type: 'p', text: 'En el cálculo de ventanas, `[(0, 3), (5, 1)]` es la respuesta correcta para «¿cuántos eventos ocurrieron en cada intervalo?», mientras que `[(0, 2), (5, 2)]` responde «¿cuántos recibimos en cada intervalo?». Un tablero que mezcla ambos criterios sin declararlo produce cifras que no se pueden reconciliar. En el cálculo de idempotencia, un total de 150 confirma que la reentrega no alteró el efecto; un 250 sería indicio de at-least-once sin deduplicación.' },
      { type: 'h', text: 'Ventajas y limitaciones' },
      { type: 'table', headers: ['Enfoque', 'Ventajas', 'Limitaciones'], rows: [
        ['Batch', 'Simplicidad, reproducibilidad, eficiencia sobre grandes volúmenes', 'Espera por el disparador; resultados desactualizados entre ejecuciones'],
        ['Streaming', 'Baja espera de acumulación; reacción a eventos', 'Estado, tardíos, duplicados, desorden y costo operativo permanente; no es tiempo cero'],
        ['Microbatch', 'Compromiso entre frecuencia y simplicidad', 'La latencia queda acotada por el intervalo; no hay garantía por sí misma']
      ] },
      { type: 'callout', tone: 'error', title: 'Errores frecuentes', text: 'Equiparar streaming con «tiempo real instantáneo»; creer que un lote es siempre un archivo diario; medir latencia sin declarar origen y destino; usar el tiempo de recepción cuando el negocio pregunta por el momento en que ocurrió el hecho; suponer exactly-once de extremo a extremo sin precisar su frontera; no definir política para eventos tardíos; calcular una latencia media a partir del throughput.' },
      { type: 'callout', tone: 'tip', title: 'Criterio práctico', text: 'Antes de elegir, escribe la pregunta del consumidor con su tolerancia: «necesito saber X con un retraso máximo de Y, y puedo/no puedo aceptar duplicados o pérdidas». Si Y se mide en horas, un lote suele bastar.' }
    ],
    repaso: [
      { type: 'question', prompt: 'Llegan 1 evento por segundo y el lote se dispara al acumular 4. ¿Qué espera de acumulación tiene el primer evento y cuál es la latencia total?', answer: 'El primer evento llega en t = 1 y se publica en t = 4, así que espera 3 s de acumulación. La latencia total es esa espera más el transporte, el cómputo y la entrega, que dependen de la infraestructura y no se pueden deducir del modelo; por tanto la latencia total es mayor que 3 s.' },
      { type: 'question', prompt: 'Un evento ocurre en el segundo 4 y llega en el 8, con ventanas fijas de 5 s. ¿A qué ventana pertenece y qué determina si se cuenta?', answer: 'Por tiempo de evento pertenece a [0, 5); por tiempo de recepción caería en [5, 10). Si se usa tiempo de evento, se cuenta en la primera ventana siempre que no haya cerrado según la marca de agua; si ya cerró, es un evento tardío y se aplica la política declarada (actualizar, derivar a revisión o descartar).' },
      { type: 'question', prompt: 'Un consumidor at-least-once persiste el efecto de T001 y falla antes de confirmar el avance. ¿Qué ocurre y cómo se evita el doble conteo?', answer: 'Al reiniciar se reprocesa desde el último checkpoint y T001 se entrega de nuevo. Si el efecto es sumar su importe, el indicador se infla. Se evita haciendo el efecto idempotente: reconocer el identificador ya aplicado, de forma consistente con la escritura del efecto, para que la reentrega no lo repita.' },
      { type: 'references', items: [{ label: 'Guía de repaso, Clase 01 · secciones 11 y 11–12 Profundización: ventanas, estado y métricas de streaming' }, { label: 'Zaharia, M., Das, T., Li, H., Hunter, T., Shenker, S. y Stoica, I. (2013). Discretized Streams: Fault-Tolerant Streaming Computation at Scale. Proceedings of SOSP 2013 (modelo de microlotes)' }, { label: 'Akidau, T., Chernyak, S. y Lax, R. (2018). Streaming Systems. O’Reilly (ventanas, marcas de agua y disparadores)' }, { label: 'Kleppmann, M. (2017). Designing Data-Intensive Applications. O’Reilly, caps. 10 y 11 (procesamiento por lotes y de flujos)' }] }
    ]
  }
},

/* ------------------------------------------------------------------ 12 */
'simulacion-procesamiento': {
  kind: 'academic',
  context: 'Cómo leer la simulación interactiva de 12 eventos, qué calcula exactamente su métrica de espera y dónde termina la validez del modelo.',
  concepts: ['batch', 'streaming', 'latencia', 'throughput', 'lag', 'microbatch'],
  guide: { section: '12. Simulación: cómo interpretar los eventos en movimiento' },
  sections: {
    fundamentos: [
      { type: 'p', text: 'La simulación de la diapositiva es un **modelo idealizado**: 12 eventos, uno por segundo simulado, que atraviesan dos rutas con la misma entrada. La ruta Streaming publica cada evento al llegar. La ruta Batch acumula eventos y publica un lote completo cuando se alcanza el **tamaño de lote** elegido (2, 4 o 6). El procesamiento y la publicación son instantáneos: lo único que separa llegada y publicación es la espera del disparador. Esa simplificación es deliberada, porque aísla un solo factor, la acumulación, para poder razonarlo.' },
      { type: 'h', text: 'Cómo leer la pantalla' },
      { type: 'list', items: [
        '**Carriles:** cada ruta (Batch y Streaming) es un carril con tres columnas de izquierda a derecha: **Por llegar** (eventos todavía no ocurridos), **En espera** (llegaron pero no se publicaron) y **Publicados** (resultado visible).',
        '**Reloj `t`:** indica el segundo simulado. El evento número i llega en t = i. El botón Siguiente avanza un segundo; Anterior retrocede uno; Reiniciar vuelve a t = 0.',
        '**Tamaño de lote:** 2, 4 o 6; se aplica solo al carril Batch. El carril Streaming siempre muestra 1 evento a la vez.',
        '**Velocidad 1x o 2x:** cambia solo el ritmo de reproducción visual, no el tiempo simulado ni los resultados.',
        '**Métricas:** Llegados, Batch publicados, Streaming publicados y **Espera media batch**.'
      ] },
      { type: 'h', text: 'Qué calcula la métrica Espera media batch' },
      { type: 'p', text: 'La espera de un evento es el tiempo entre su llegada y su publicación. El código de la página calcula, para cada evento ya publicado con índice base cero `i`, el valor `Math.min(12, Math.ceil((i+1)/tamaño) * tamaño) - (i+1)`. Con el número de evento `k = i + 1`, la expresión es:' },
      { type: 'formula', expression: 'espera(k) = min(12, ceil(k / B) × B) - k', explanation: '`ceil(k / B) × B` es el instante en que se completa el lote al que pertenece el evento k (el siguiente múltiplo de B); `min(12, ...)` acota ese instante al final de la entrada, de modo que un lote incompleto se publica al terminar. Restar k da los segundos que el evento esperó. La media se toma solo sobre los eventos ya publicados; si todavía no hay ninguno, la pantalla muestra «—» porque no existe media calculable.' },
      { type: 'h', text: 'Cálculo con lote de 4' },
      { type: 'table', caption: 'Evolución con lote de 4 (valores de la guía)', headers: ['t', 'Llegados', 'Batch publicados', 'Batch en espera', 'Streaming publicados'], rows: [
        ['1 s', '1', '0', '1', '1'],
        ['3 s', '3', '0', '3', '3'],
        ['4 s', '4', '4', '0', '4'],
        ['5 s', '5', '4', '1', '5'],
        ['8 s', '8', '8', '0', '8'],
        ['12 s', '12', '12', '0', '12']
      ] },
      { type: 'p', text: 'El primer lote se publica en t = 4 s. Sus esperas son: evento 1, `ceil(1/4)×4 - 1 = 3`; evento 2, `4 - 2 = 2`; evento 3, `4 - 3 = 1`; evento 4, `4 - 4 = 0`. La media es (3 + 2 + 1 + 0) / 4 = 6 / 4 = **1,5 s**, que la pantalla muestra como «1,5 s». En t = 8 los segundos lotes aportan otro 3, 2, 1, 0 y la media sigue siendo (6 + 6) / 8 = 1,5 s. En t = 3 todavía no hay eventos publicados y la métrica muestra «—».' },
      { type: 'h', text: 'Verificación con otros tamaños' },
      { type: 'table', caption: 'Esperas por evento, media y máximo (12 eventos, llegada regular)', headers: ['Lote B', 'Esperas por evento (k = 1 a B)', 'Suma', 'Media', 'Máxima'], rows: [
        ['2', '1, 0', '1', '0,5 s', '1 s'],
        ['3 (no ofrecido en la página; verificación)', '2, 1, 0', '3', '1,0 s', '2 s'],
        ['4', '3, 2, 1, 0', '6', '1,5 s', '3 s'],
        ['6', '5, 4, 3, 2, 1, 0', '15', '2,5 s', '5 s']
      ] },
      { type: 'p', text: 'Para lote de 3: eventos 1, 2 y 3 esperan `3 - 1 = 2`, `3 - 2 = 1` y `3 - 3 = 0`; media 3 / 3 = 1,0 s. Para lote de 6: `6 - k` para k de 1 a 6 da 5, 4, 3, 2, 1, 0; media 15 / 6 = 2,5 s. Para lote de 2: `2 - 1 = 1` y `2 - 2 = 0`; media 0,5 s. En todos los casos coincide con la fórmula cerrada de un lote completo, **(B - 1) / 2**: (3-1)/2 = 1; (6-1)/2 = 2,5; (4-1)/2 = 1,5; (2-1)/2 = 0,5. Como 12 es divisible por 2, 3, 4 y 6, no queda un lote incompleto; el acotamiento `min(12, ...)` solo tendría efecto con un tamaño no divisor (con B = 5, los eventos 11 y 12 esperan 1 y 0 s en lugar de 4 y 3, y la media sobre los 12 eventos sería 21 / 12 = 1,75 s). Los tamaños 3 y 5 no están en la página; se usan aquí para comprender la fórmula.' },
      { type: 'h', text: 'Supuestos y límites del modelo' },
      { type: 'list', items: [
        '**Llegada regular:** exactamente un evento por segundo, sin ráfagas ni pausas. Con llegadas irregulares el lote tarda más o menos en llenarse y la espera cambia.',
        '**Publicación instantánea:** no hay tiempo de cómputo, escritura ni transporte; por eso Streaming tiene espera 0 s. En un sistema real esa espera es positiva.',
        '**Sin fallos ni capacidad finita:** no hay reintentos, pérdidas, duplicados, desorden ni saturación de CPU, red o memoria.',
        '**Sin costos:** el modelo no representa el costo de ejecutar un lote ni de mantener un proceso continuo.'
      ] },
      { type: 'p', text: 'Por esta razón, la cifra de 1,5 s corresponde al **modelo**, no a una infraestructura medida. Al final (t = 12) ambas rutas publicaron los mismos 12 registros y el throughput acumulado es 12 / 12 = 1 evento/s en ambas: la diferencia observable es la **distribución temporal** de la publicación, no el total. Eso no demuestra equivalencia de capacidad máxima en sistemas reales.' }
    ],
    aplicacion: [
      { type: 'h', text: 'Cómo explorar y qué concluir' },
      { type: 'list', items: [
        'Reinicia, deja el lote en 4 y avanza hasta `t = 3`: Streaming ya publicó 3 eventos; Batch tiene 3 en espera y 0 publicados. Pregunta de control: ¿qué muestra la métrica de espera? Respuesta: «—», porque no hay publicados.',
        'Avanza a `t = 4`: Batch publica 4 eventos juntos y la métrica pasa a «1,5 s».',
        'Avanza a `t = 5`: vuelve a quedar un evento en espera; la media sigue en «1,5 s» porque solo considera lo ya publicado (los primeros 4).',
        'Cambia a lote de 6, reinicia y avanza a `t = 6`: la métrica pasa a «2,5 s». Cambia a 2 y comprueba «0,5 s». Concluye: la espera media crece linealmente con el tamaño del lote, (B - 1) / 2.'
      ] },
      { type: 'h', text: 'Ejemplo empresarial (ilustrativo): intervalo de actualización de un tablero' },
      { type: 'p', text: 'Un equipo de analítica de una operadora ficticia decide si actualizar un tablero de recargas cada 2 o cada 6 eventos de pago agrupados. La simulación indica que, con llegada regular, la espera media de acumulación pasa de 0,5 a 2,5 unidades de tiempo, cinco veces mayor. Ese resultado ayuda a razonar el compromiso entre frecuencia de actualización y el costo de ejecutar el proceso; no permite afirmar cuántos segundos reales tardará el tablero, porque ese número depende de transporte, cómputo y entrega.' },
      { type: 'code', language: 'python', source: `import math

def espera_media(tamano, n=12, publicados=None):
    publicados = n if publicados is None else publicados
    esperas = [min(n, math.ceil(k / tamano) * tamano) - k
               for k in range(1, publicados + 1)]
    return sum(esperas) / len(esperas)

print(espera_media(4, publicados=4))
print(espera_media(3))
print(espera_media(6))`, explanation: 'La función reproduce la fórmula de la página. `k` es el número de evento, `publicados` limita el cálculo a los eventos ya publicados (con 4 en el primer lote). La primera llamada devuelve la media del primer lote de 4; la segunda y la tercera, la media sobre los 12 eventos con lotes de 3 y de 6.', output: `1.5
1.0
2.5` },
      { type: 'p', text: '**Interpretación.** La página muestra «1,5 s» con coma decimal; Python imprime `1.5`. Son el mismo valor. Los tres resultados concuerdan con (B - 1) / 2, lo que valida tanto la fórmula del código como el cálculo manual.' },
      { type: 'callout', tone: 'warning', title: 'Límite del modelo', text: 'Que Streaming tenga espera 0 s en la simulación no significa que un sistema de flujo real tenga latencia cero ni que supere siempre a un lote: el modelo omite cómputo, red, escritura, fallos, capacidad y costo. Úsalo para comprender el efecto de la acumulación, no para predecir tiempos reales.' },
      { type: 'callout', tone: 'error', title: 'Errores frecuentes de lectura', text: 'Interpretar la Espera media como latencia total; esperar que Batch tenga menos eventos publicados al final (ambos publican 12); creer que la velocidad 2x acorta la espera simulada; olvidar que la media solo incluye eventos ya publicados.' }
    ],
    repaso: [
      { type: 'question', prompt: 'Con lote de 4, ¿por qué la espera media del primer lote es 1,5 s y no 3 s?', answer: 'Porque 3 s es solo la espera del primer evento. Los cuatro eventos esperan 3, 2, 1 y 0 s hasta que se completa el lote en t = 4, y la media es (3 + 2 + 1 + 0) / 4 = 1,5 s. Coincide con (B - 1) / 2 = (4 - 1) / 2.' },
      { type: 'question', prompt: 'En t = 3 con lote de 4, la métrica muestra «—». ¿Significa que la espera es cero?', answer: 'No. Significa que todavía no hay eventos publicados, de modo que no hay valores sobre los que calcular una media. La espera de los eventos acumulados no se ha materializado hasta que el lote se publica.' },
      { type: 'question', prompt: '¿Qué supuestos del modelo impiden usar 1,5 s como latencia de un sistema real?', answer: 'La llegada regular de un evento por segundo, la publicación instantánea y la ausencia de transporte, cómputo, fallos y límites de capacidad. La cifra es la espera ideal de acumulación del modelo; la latencia real añade los demás componentes y varía con la carga.' },
      { type: 'references', items: [{ label: 'Guía de repaso, Clase 01 · sección 12. Simulación: cómo interpretar los eventos en movimiento' }, { label: 'Akidau, T., Chernyak, S. y Lax, R. (2018). Streaming Systems. O’Reilly (disparadores y latencia de agrupación)' }] }
    ]
  }
},

/* ------------------------------------------------------------------ 13 */
almacenamiento: {
  kind: 'academic',
  context: 'Dónde se almacenan los datos depende del uso: transaccional u analítico, por filas o columnas, estructurado o bruto; y toda copia analítica exige procedencia y control de acceso.',
  concepts: ['almacenamiento', 'oltp', 'olap', 'data-lake', 'data-warehouse', 'almacenamiento-columnar', 'metadatos', 'linaje'],
  guide: { section: '13. Contexto: almacenamiento y arquitectura' },
  sections: {
    fundamentos: [
      { type: 'p', text: '**Almacenar** es conservar y organizar los datos para poder usarlos después. Conviene distinguir capas: la **física** (dispositivos y formatos de archivo), la **lógica** (tablas, documentos, esquemas, restricciones), la de **acceso** (consultas y servicios) y la de **seguridad**, que atraviesa a las demás con permisos, cifrado, autenticación, disponibilidad y recuperación. Confundir capas lleva a errores habituales: SQL es un lenguaje, no un dispositivo; Parquet es un formato de archivo, no una base de datos; y un respaldo permite recuperar bajo una política, pero no garantiza disponibilidad continua.' },
      { type: 'flow', caption: 'Capas de una arquitectura de almacenamiento', steps: ['Capa física', 'Organización lógica', 'Acceso y consultas', 'Consumo autorizado'] },
      { type: 'h', text: 'OLTP frente a OLAP' },
      { type: 'p', text: 'OLTP (Online Transaction Processing) y OLAP (Online Analytical Processing) no son productos sino **patrones de carga**. OLTP atiende muchas operaciones pequeñas y concurrentes que leen y modifican pocos registros y requieren consistencia inmediata: registrar un pago, actualizar un contrato. OLAP atiende pocas consultas pesadas que recorren grandes volúmenes históricos para agregarlos: ingresos por región y mes. Una consulta analítica grande contra la base operacional compite por recursos con las operaciones del negocio; por eso se separan las cargas, mediante réplicas o repositorios analíticos, aunque no es una obligación universal.' },
      { type: 'table', caption: 'Ejemplo de telecomunicaciones: un pago individual frente a la agregación mensual histórica', headers: ['Dimensión', 'OLTP: registrar el pago de un cliente', 'OLAP: ingresos mensuales por región, 24 meses'], rows: [
        ['Frecuencia', 'Miles de operaciones por hora, todo el día', 'Pocas consultas al día o al mes'],
        ['Registros tocados', 'Uno o pocos', 'Millones de filas históricas'],
        ['Consistencia', 'Inmediata y transaccional: el pago se registra completo o no se registra', 'Consistente con respecto a un corte declarado; admite desfase respecto a la operación'],
        ['Latencia esperada', 'Milisegundos, visible para quien paga', 'Segundos o minutos, visible para el analista'],
        ['Patrón de consulta', 'Por clave: búsqueda y actualización de una fila', 'Escaneo de pocas columnas, filtros por fecha y agrupación'],
        ['Estructura típica', 'Tablas normalizadas con restricciones', 'Tablas de hechos y dimensiones, o archivos columnares']
      ] },
      { type: 'code', language: 'sql', source: `-- OLTP: registrar un pago
BEGIN;
INSERT INTO pagos (pago_id, cliente_id, fecha_pago, monto)
VALUES (90017, 'C-017', '2026-12-14', 45000);
UPDATE clientes SET saldo = saldo - 45000 WHERE cliente_id = 'C-017';
COMMIT;

-- OLAP: ingresos mensuales por región (sintaxis PostgreSQL)
SELECT c.region,
       DATE_TRUNC('month', p.fecha_pago) AS mes,
       SUM(p.monto) AS ingresos
FROM pagos p
JOIN clientes c ON c.cliente_id = p.cliente_id
GROUP BY c.region, DATE_TRUNC('month', p.fecha_pago)
ORDER BY mes, c.region;`, explanation: 'El primer bloque es una transacción: `BEGIN` y `COMMIT` hacen que insertar el pago y descontar el saldo ocurran juntos o no ocurran; toca dos filas. El segundo bloque lee todo el historial de pagos, los une con la región del cliente (`JOIN` por clave, que no multiplica filas si `cliente_id` es único en `clientes`), agrupa por región y mes y suma el monto. Las tablas, identificadores y montos son ficticios.' },
      { type: 'h', text: 'Filas frente a columnas' },
      { type: 'p', text: 'En una organización **por filas** los atributos de cada observación se guardan juntos: es eficiente para leer o modificar un registro completo, típico de OLTP. En una organización **columnar** se agrupan los valores de cada columna: una consulta que solo necesita dos columnas de una tabla de veinte lee, en un modelo simplificado con columnas del mismo tamaño y sin compresión, 2 / 20 = 10 % de los datos, y los valores parecidos de una misma columna comprimen bien. Ese beneficio depende de compresión, metadatos, filtros y tamaño de archivos; es un modelo ilustrativo, no una medición. Parquet es un formato columnar de archivos: no es por sí solo una base transaccional ni garantiza propiedades ACID.' },
      { type: 'h', text: 'Particionado: leer solo lo necesario' },
      { type: 'p', text: 'El **particionado** divide una tabla en archivos o carpetas según el valor de una columna (por ejemplo, el trimestre). Es una técnica distinta de la organización columnar: no elige columnas, elige qué trozos de la tabla se leen. Si una tabla se guarda en cuatro archivos trimestrales del mismo tamaño y una consulta filtra solo el cuarto trimestre, el motor puede omitir los otros tres.' },
      { type: 'table', caption: 'Lectura aproximada según la organización (modelo simplificado: archivos y columnas del mismo tamaño, sin compresión ni metadatos)', headers: ['Situación', 'Datos leídos', 'Proporción'], rows: [
        ['Sin partición: un archivo con todo el año', '4 de 4 trimestres', '100 %'],
        ['Partición por trimestre y filtro del cuarto trimestre', '1 de 4 trimestres', '25 %'],
        ['Partición por trimestre, filtro del cuarto y 2 de 20 columnas (formato columnar)', '1/4 × 2/20', 'Aprox. 2,5 %']
      ] },
      { type: 'p', text: 'El beneficio solo aparece si la consulta filtra por la columna de partición: una consulta que necesita todos los trimestres lee el 100 % igualmente. Además, demasiadas particiones pequeñas aumentan los metadatos y el costo de listar archivos. Las cifras son un modelo ilustrativo, no una medición de rendimiento.' },
      { type: 'h', text: 'Lake, warehouse y NoSQL: criterios de elección' },
      { type: 'table', caption: 'Perfiles de almacenamiento (orientativos; existen soluciones híbridas)', headers: ['Perfil', 'Organización', 'Uso típico', 'Elegir cuando', 'Precaución'], rows: [
        ['Relacional', 'Tablas, claves y restricciones de integridad', 'Operación de contratos y facturas', 'Hay relaciones entre entidades y se requiere integridad transaccional', 'Cargas analíticas pesadas compiten con la operación'],
        ['NoSQL', 'Documentos, clave-valor, grafos o columnas amplias', 'Patrones de acceso específicos y alta escala', 'El acceso es previsible y el modelo relacional es una limitación', 'NoSQL agrupa tecnologías muy distintas; no implica ausencia de esquema ni de transacciones'],
        ['Data Warehouse', 'Tablas y modelos analíticos organizados', 'Indicadores, BI e históricos', 'Se consultan indicadores recurrentes con definiciones estables', 'Requiere modelado previo y proceso de carga'],
        ['Data Lake', 'Archivos u objetos de formatos diversos', 'Datos brutos y preparados, respuestas JSON', 'Se desea conservar datos variados antes de definir su uso', 'Sin catálogo, contratos y controles se vuelve difícil de recuperar']
      ] },
      { type: 'p', text: 'Un lago no está necesariamente desordenado: puede tener catálogo, contratos, controles de calidad, particiones y políticas de acceso. Y no elimina la necesidad de esquemas: la interpretación al leer requiere reglas, tipos y significado. El **lakehouse** añade capacidades de gestión de tablas sobre almacenamiento de archivos, según la implementación; se trata en clases posteriores.' }
    ],
    aplicacion: [
      { type: 'h', text: 'Ejemplo empresarial (ilustrativo): reporte de ingresos y su efecto sobre la operación' },
      { type: 'p', text: 'Una operadora ficticia ejecuta el reporte mensual de ingresos directamente contra el sistema que registra los pagos. Durante la consulta, los pagos de clientes se atrasan porque ambos tipos de carga compiten por los mismos recursos. La solución no es «cambiar de tecnología» sino separar cargas: copiar periódicamente los pagos a un repositorio analítico y ejecutar allí las agregaciones.' },
      { type: 'flow', caption: 'Separación de cargas con copia analítica', steps: ['Fuentes operacionales', 'Ingestión', 'Repositorio', 'Motor analítico', 'Consumidores'] },
      { type: 'callout', tone: 'warning', title: 'La copia analítica exige procedencia y control de acceso', text: 'Una copia es un nuevo activo de datos, no un duplicado inocuo. Debe registrar su **procedencia** (sistema de origen, momento del corte, versión del esquema y transformaciones aplicadas) para que dos reportes puedan reconciliarse, y heredar o endurecer el **control de acceso** del origen: copiar pagos con identificadores de clientes a un repositorio de lectura amplia crea un riesgo de privacidad que el sistema original no tenía. Un reporte hecho antes y otro después de modificar una venta pueden ser ambos correctos para cortes distintos.' },
      { type: 'h', text: 'Criterios de aplicación' },
      { type: 'table', headers: ['Necesidad', 'Perfil apropiado (orientativo)'], rows: [
        ['Actualizar contratos y facturas', 'Base operacional relacional o equivalente'],
        ['Conservar respuestas JSON y archivos brutos', 'Lago de datos con catálogo y controles'],
        ['Consultar indicadores históricos recurrentes', 'Warehouse o motor analítico gestionado'],
        ['Combinar archivos con tablas versionadas', 'Lakehouse con capacidades verificadas']
      ] },
      { type: 'p', text: '**Interpretación.** En el ejemplo SQL, el patrón de acceso decide la herramienta: la operación por clave sobre una fila pertenece a OLTP, y el escaneo de pocas columnas sobre muchas filas, con agregación, pertenece a OLAP. Si el reporte mensual tarda más a medida que crece el historial y degrada la operación, es señal de que la carga analítica debe moverse.' },
      { type: 'h', text: 'Ventajas y limitaciones de separar cargas' },
      { type: 'list', items: [
        '**Ventajas:** protege la operación, permite modelar para consulta y conservar históricos.',
        '**Limitaciones:** introduce desfase entre origen y copia, más componentes que operar, duplicación de datos y la necesidad de gobernarla.',
        '**Criterio:** separar cuando la carga analítica degrade la operación o requiera un modelo distinto; en volúmenes pequeños, una réplica o el propio sistema pueden bastar.'
      ] },
      { type: 'callout', tone: 'error', title: 'Errores frecuentes', text: 'Identificar OLAP con un producto concreto; creer que NoSQL significa sin esquema; suponer que Parquet es una base de datos; considerar que un data lake es un depósito sin reglas; copiar datos personales a un repositorio analítico sin revisar permisos ni registrar su procedencia.' }
    ],
    repaso: [
      { type: 'question', prompt: 'Registrar el pago de un cliente y calcular los ingresos mensuales por región de los últimos 24 meses: ¿qué perfil de carga corresponde a cada caso y por qué?', answer: 'Registrar el pago es OLTP: una transacción corta sobre una o pocas filas, con consistencia inmediata y respuesta en milisegundos. El cálculo de ingresos es OLAP: una consulta que escanea muchas filas históricas, usa pocas columnas, agrupa y tolera un corte con desfase. Son patrones de carga, no productos.' },
      { type: 'question', prompt: '¿Por qué una copia analítica de pagos no es solo «los mismos datos en otro lugar»?', answer: 'Porque es un nuevo activo con su propio ciclo de vida: necesita procedencia (origen, corte, esquema, transformaciones) para reconciliar resultados y control de acceso para no ampliar la exposición de datos sensibles. Sin ambos, los reportes no son reproducibles y se crea riesgo de privacidad.' },
      { type: 'question', prompt: '¿Un data lake elimina la necesidad de definir esquemas?', answer: 'No. Permite almacenar datos sin fijar el esquema al escribir, pero la lectura requiere reglas, tipos y significado. Con catálogo, contratos y controles de calidad un lago es gobernable; sin ellos se vuelve difícil de usar.' },
      { type: 'references', items: [{ label: 'Guía de repaso, Clase 01 · secciones 13 y 13–14 Profundización: diseño de almacenamiento y consulta' }, { label: 'Kleppmann, M. (2017). Designing Data-Intensive Applications. O’Reilly, cap. 3 (almacenamiento orientado a filas y columnas; OLTP y OLAP)' }, { label: 'DAMA International (2017). DAMA-DMBOK2, cap. 6 (almacenamiento y operaciones de datos)' }] }
    ]
  }
},

/* ------------------------------------------------------------------ 14 */
'consulta-prediccion': {
  kind: 'academic',
  context: 'Tres actividades distintas sobre los mismos datos: consultar lo que ocurrió, explorar patrones y predecir lo que podría ocurrir, con sus propias cautelas.',
  concepts: ['consulta-sql', 'granularidad', 'unidad-analisis', 'fuga-informacion', 'estadistica-descriptiva'],
  guide: { section: '14. Recuperar, consultar, descubrir y predecir' },
  sections: {
    fundamentos: [
      { type: 'p', text: 'La **recuperación de datos** permite localizar, acceder y obtener información almacenada mediante consultas y búsquedas. Su eficacia depende de la organización lógica, los metadatos, los controles de acceso y, según la tecnología, los índices y planes de ejecución. A partir de ella, la diapositiva distingue tres actividades que responden preguntas de naturaleza diferente y que no deben confundirse.' },
      { type: 'flow', caption: 'De la pregunta a la decisión', steps: ['Pregunta', 'Consulta y recuperación', 'Análisis exploratorio', 'Hipótesis', 'Decisión'] },
      { type: 'table', caption: 'Consultar, descubrir y predecir', headers: ['Actividad', 'Pregunta típica', 'Resultado', 'Cautela principal'], rows: [
        ['Consultar', '¿Cuántos clientes abandonaron?', 'Una cifra o tabla verificable sobre los datos', 'Definir denominador y granularidad'],
        ['Descubrir (explorar)', '¿Qué patrones aparecen?', 'Hipótesis a partir de distribuciones y relaciones', 'Asociación no implica causalidad'],
        ['Predecir', '¿Qué clientes podrían abandonar?', 'Un modelo con una estimación para casos nuevos', 'Fuga de información y evaluación sobre datos no usados para ajustar']
      ] },
      { type: 'h', text: 'Consultar y agregar' },
      { type: 'p', text: 'Una **agregación** combina muchas observaciones en una estadística: conteo, suma, promedio o proporción. Para que el número signifique algo hay que fijar la **granularidad** (qué representa cada fila) y el **denominador** (sobre qué población se divide). Si una fila corresponde a un contrato, una tasa calculada sobre filas es una tasa de contratos, no necesariamente de clientes. Un conteo absoluto responde «cuántos»; una tasa responde «qué proporción», y los grupos grandes pueden tener más casos absolutos con una tasa menor.' },
      { type: 'code', language: 'sql', source: `SELECT tipo_contrato,
       COUNT(*) AS registros,
       SUM(CASE WHEN abandono = 'Yes' THEN 1 ELSE 0 END) AS abandonos,
       ROUND(100.0 * SUM(CASE WHEN abandono = 'Yes' THEN 1 ELSE 0 END)
             / COUNT(*), 1) AS tasa_pct
FROM clientes
GROUP BY tipo_contrato
ORDER BY tasa_pct DESC;`, explanation: '`GROUP BY tipo_contrato` forma un grupo por tipo. `COUNT(*)` cuenta todas las filas del grupo (el denominador) y el `SUM(CASE ...)` cuenta las que tienen abandono (el numerador). `100.0 *` fuerza aritmética decimal: con `100 *` algunos motores harían división entera y truncarían el resultado. `ORDER BY` ordena por tasa. Los números del resultado siguientes son ficticios y no provienen del dataset real.', output: `tipo_contrato | registros | abandonos | tasa_pct
Mensual       |       200 |        60 |     30.0
Anual         |       800 |        80 |     10.0` },
      { type: 'p', text: '**Interpretación del resultado ficticio.** Los contratos Anual tienen más abandonos absolutos (80 frente a 60) pero una tasa menor (80 / 800 = 10,0 % frente a 60 / 200 = 30,0 %). Comparar solo conteos llevaría a una conclusión equivocada. El total ficticio es 140 abandonos sobre 1 000 registros, 14,0 %, que mezcla ambos grupos y oculta su diferencia. Una consulta que solo filtrara `WHERE abandono = \'Yes\'` y agrupara, como la de la guía, cuenta abandonos pero no calcula tasa alguna.' },
      { type: 'h', text: 'Explorar y descubrir' },
      { type: 'p', text: 'El **análisis exploratorio (EDA)** busca comprender distribuciones, relaciones y posibles problemas mediante estadísticas y visualizaciones. La minería de datos busca patrones útiles con métodos sistemáticos. Su producto son **hipótesis**, no conclusiones: observar mayor abandono entre contratos mensuales es una asociación. No demuestra que obligar a los clientes a pasar a contrato anual reduzca el abandono, porque puede haber variables de confusión: antigüedad, precio, perfil o preferencias. Pasar de la asociación a la causalidad requiere diseño (experimento o análisis causal) y evidencia adicional.' },
      { type: 'callout', tone: 'warning', title: 'Asociación no implica causalidad', text: 'Si los clientes con contrato mensual abandonan más, pueden ser clientes más nuevos, con planes más caros o con menor compromiso previo, y es eso, y no el contrato, lo que explica la diferencia. Una decisión sobre contratos exige hipótesis y evidencia adicional, idealmente un experimento controlado.' },
      { type: 'h', text: 'Predecir' },
      { type: 'p', text: 'Un **modelo supervisado** aprende una relación entre variables predictoras y un objetivo definido (por ejemplo, abandono en el próximo mes) a partir de ejemplos, y se evalúa sobre datos que no se usaron para ajustarlo. Explorar una relación no equivale a entrenar un modelo predictivo. El riesgo central es la **fuga de información** (data leakage): usar para predecir información que no estaría disponible en el momento de la predicción. Dos mecanismos distintos: la **fuga de objetivo**, que consiste en incluir como predictor una variable que se registra después del hecho (por ejemplo, «llamadas de cancelación» para predecir una cancelación), y la **contaminación entre entrenamiento y prueba**, por ejemplo al mezclar al azar registros de periodos distintos, de modo que el entrenamiento «ve» el futuro del conjunto de prueba. El resultado es un modelo con métricas excelentes en la evaluación y mal desempeño en producción.' }
    ],
    aplicacion: [
      { type: 'h', text: 'Ejemplo empresarial (ilustrativo): del indicador a la acción de retención' },
      { type: 'p', text: 'Una operadora ficticia quiere reducir el abandono. El proceso sensato recorre las tres actividades en orden: **consultar** la tasa de abandono por tipo de contrato con su denominador; **explorar** si la diferencia persiste al controlar antigüedad y tarifa, y formular una hipótesis; y solo entonces **predecir** qué clientes tienen mayor riesgo para priorizar una oferta, validando que el modelo se entrene con información disponible antes del evento. Cada paso alimenta al siguiente pero no lo sustituye.' },
      { type: 'code', language: 'python', source: `import pandas as pd

obs = pd.DataFrame({
    "cliente": ["C1", "C2", "C3", "C4", "C5", "C6"],
    "fecha_obs": pd.to_datetime(["2026-01-31", "2026-02-28", "2026-03-31",
                                 "2026-04-30", "2026-05-31", "2026-06-30"]),
    "abandono_mes_siguiente": [0, 1, 0, 0, 1, 0],
})

corte = pd.Timestamp("2026-04-30")
entrenamiento = obs[obs["fecha_obs"] <= corte]
prueba = obs[obs["fecha_obs"] > corte]
print(len(entrenamiento), len(prueba))
print(entrenamiento["fecha_obs"].max() < prueba["fecha_obs"].min())`, explanation: 'Se divide por tiempo, no al azar: todo lo observado hasta el 30 de abril va a entrenamiento y lo posterior a prueba. `len` muestra 4 y 2 filas. La última línea comprueba que ningún registro de entrenamiento es posterior a uno de prueba (`True`). Así la evaluación imita el uso real, donde se predice el futuro con datos pasados. Los clientes y fechas son ficticios.', output: `4 2
True` },
      { type: 'h', text: 'Ventajas, limitaciones y criterios' },
      { type: 'list', items: [
        '**Consultar:** rápido y verificable; limitado a lo que la pregunta y el esquema permiten.',
        '**Explorar:** genera hipótesis y detecta problemas de datos; no demuestra causas.',
        '**Predecir:** prioriza casos nuevos; exige objetivo definido, evaluación honesta y vigilancia del desempeño, y puede reproducir sesgos de los datos de origen.',
        '**Criterio:** empieza por la decisión que se quiere apoyar; si basta una cifra verificable, no hace falta un modelo.'
      ] },
      { type: 'callout', tone: 'error', title: 'Errores frecuentes', text: 'Comparar conteos absolutos entre grupos de distinto tamaño; calcular tasas sobre filas cuando la unidad es el cliente; atribuir causalidad a una diferencia observada; incluir en el modelo variables posteriores al evento; dividir en entrenamiento y prueba al azar cuando el tiempo importa; creer que un indicador matemáticamente correcto garantiza una buena decisión sin revisar significado, denominador, cobertura, vigencia y finalidad.' }
    ],
    repaso: [
      { type: 'question', prompt: 'Una consulta muestra más abandonos absolutos en contratos anuales que en mensuales. ¿Se concluye que el contrato anual es peor?', answer: 'No. Hay que dividir por el denominador de cada grupo. Un grupo grande puede acumular más abandonos y tener una tasa menor (por ejemplo, 80 de 800 es 10,0 % y 60 de 200 es 30,0 %). Además, aun con la tasa correcta solo se observa una asociación.' },
      { type: 'question', prompt: 'Los clientes con contrato mensual abandonan más. ¿Por qué no se puede afirmar que pasarlos a contrato anual reducirá el abandono?', answer: 'Porque asociación no implica causalidad: pueden existir variables de confusión, como antigüedad, precio o perfil, que expliquen la diferencia. La intervención requiere hipótesis y evidencia adicional, idealmente un experimento controlado.' },
      { type: 'question', prompt: '¿Qué es la fuga de información y cómo se previene al construir un modelo de abandono?', answer: 'Es el uso, durante el entrenamiento, de información que no estaría disponible en el momento de predecir, o de datos del futuro para evaluar el pasado. Se previene definiendo el momento de predicción, excluyendo variables registradas después del evento y dividiendo entrenamiento y prueba por tiempo.' },
      { type: 'references', items: [{ label: 'Guía de repaso, Clase 01 · secciones 14 y 13–14 Profundización: diseño de almacenamiento y consulta' }, { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, § 1.5.3 (recuperación de datos), según se cita en la guía' }] }
    ]
  }
},

/* ------------------------------------------------------------------ 15 */
descanso: {
  kind: 'administrative',
  context: 'Pausa de diez minutos para descansar y dejar listo el entorno antes del laboratorio de Data Profiling.',
  concepts: [],
  guide: { section: '15–16. Descanso y contextualización de Telco Customer Churn' },
  sections: {
    fundamentos: [
      { type: 'p', text: 'La pausa separa la parte conceptual (adquisición, calidad, procesamiento y almacenamiento) de la parte práctica (caso Telco y perfilamiento). Sirve para descansar y para **preparar el entorno**: abrir el notebook, comprobar el acceso a Kaggle o Colab y confirmar que se puede cargar un archivo. Si no puedes acceder temporalmente a Kaggle o Colab, utiliza la muestra sintética incluida y continúa con el diagnóstico; la carga manual del CSV puede hacerse después.' },
      { type: 'list', items: [
        '**Qué repasar durante la pausa:** la diferencia entre espera de acumulación y latencia total (diapositivas 11 y 12), la regla semántica del importe negativo (diapositiva 10) y la diferencia entre OLTP y OLAP (diapositiva 13).',
        '**Contadores:** la diapositiva tiene su propio contador de 10:00 con Iniciar descanso y Reiniciar. El contador de presentación continúa corriendo mientras tanto, porque el descanso forma parte de los 90 minutos planificados; el contador del tema es independiente y puede iniciarse, pausarse o reiniciarse sin afectar al de la presentación.',
        '**Antes de volver:** tener a mano el notebook de Data Profiling y, si se usará el dataset real, el archivo CSV descargado.'
      ] }
    ],
    aplicacion: [],
    repaso: []
  }
},

/* ------------------------------------------------------------------ 16 */
'caso-telco': {
  kind: 'academic',
  context: 'Antes de calcular nada sobre Telco Customer Churn hay que fijar qué representa una fila, cuál es la variable objetivo, a qué periodo se refiere y sobre qué denominador se calculan las tasas.',
  concepts: ['unidad-analisis', 'granularidad', 'cardinalidad', 'tipo-fisico-semantico', 'fuga-informacion', 'duplicados'],
  guide: { section: '15–16. Descanso y contextualización de Telco Customer Churn' },
  sections: {
    fundamentos: [
      { type: 'p', text: 'El dataset **Telco Customer Churn** es el recurso indicado por la Actividad 1.1: describe clientes de una empresa de telecomunicaciones, con sus servicios, contrato, cargos y una marca de abandono. La versión exacta del archivo que descargue cada estudiante es la fuente de verdad para los resultados. Esta ampliación no presenta estadísticas del CSV real: enseña qué hay que definir y verificar **antes** de calcularlas.' },
      { type: 'table', caption: 'Variables de la diapositiva', headers: ['Variable', 'Significado', 'Tipo semántico', 'Qué verificar'], rows: [
        ['`customerID`', 'Identificador del cliente', 'Identificador categórico', 'Que sea único; no promediarlo ni tratarlo como cantidad'],
        ['`tenure`', 'Antigüedad', 'Cuantitativa discreta si se expresa en meses', 'Unidad y sentido temporal'],
        ['`MonthlyCharges`', 'Cargo mensual', 'Cuantitativa', 'Moneda, vigencia y valores extremos'],
        ['`Churn`', 'Condición de abandono', 'Categórica binaria', 'Valores presentes, periodo de observación y rol como objetivo']
      ] },
      { type: 'h', text: 'Unidad de análisis y granularidad' },
      { type: 'p', text: 'La **unidad de análisis** es la entidad sobre la que se quiere concluir (aquí, el cliente); la **granularidad** es lo que representa cada fila. Según la documentación pública del dataset, cada fila corresponde a un cliente. Eso es una **expectativa documental, no una garantía**: debe comprobarse en el archivo descargado. La prueba mínima es contrastar el número de filas con el número de valores distintos de `customerID`. Si coinciden, la clave es única y fila y cliente son equivalentes; si no, hay clientes repetidos o la fila representa otra cosa (por ejemplo, una relación cliente-servicio), y cualquier tasa por cliente quedaría sesgada.' },
      { type: 'code', language: 'python', source: `import pandas as pd

# Ejemplo reducido y ficticio de una tabla con una clave repetida
datos = pd.DataFrame({
    "customerID": ["A", "B", "B", "C", "D"],
    "Churn": ["No", "Yes", "Yes", "No", "No"],
})
print(len(datos))
print(datos["customerID"].nunique())
print(datos["customerID"].duplicated().sum())`, explanation: '`len` cuenta filas; `nunique` cuenta claves distintas; `duplicated().sum()` cuenta cuántas filas repiten una clave ya vista. Con 5 filas y 4 clientes distintos hay 1 repetición: la fila no equivale a un cliente y hay que decidir si es un duplicado exacto o una fila distinta que comparte clave. En el dataset real se aplica el mismo patrón sobre el DataFrame cargado (`len(telco) == telco["customerID"].nunique()`), y el resultado es lo que se reporta, no lo que dice la documentación.', output: `5
4
1` },
      { type: 'h', text: 'Variable objetivo, periodo y denominadores' },
      { type: 'p', text: '`Churn` registra si el cliente abandonó. Como **descripción** del resultado observado es una variable más; en un modelo supervisado sería la **variable objetivo**, nunca un predictor de sí misma. Además, un abandono se define respecto de un **periodo**: la documentación pública del dataset lo describe como clientes que dejaron el servicio en el último mes, pero ese alcance debe confirmarse en la versión descargada, porque determina qué significa «abandono» y para qué horizonte sirve cualquier modelo. Variables que reflejen consecuencias del abandono, como motivo de baja o fecha de cancelación, producirían fuga de información si se usaran como predictores.' },
      { type: 'formula', expression: 'tasa de abandono = clientes con Churn = Yes / clientes elegibles', explanation: 'El numerador y el denominador deben usar la misma unidad (clientes) y el mismo periodo. Hay que decidir qué hacer con filas con `Churn` ausente (excluirlas del denominador o tratarlas aparte) y declararlo; si no, la tasa cambia sin que nadie lo note.' },
      { type: 'code', language: 'python', source: `churn = pd.Series(["Yes", "No", "No", "Yes", "No"])
print((churn == "Yes").mean())`, explanation: 'La comparación `churn == "Yes"` produce valores verdaderos y falsos; `mean()` los trata como 1 y 0, de modo que devuelve la proporción de abandonos: 2 de 5 = 0,4. La serie es ficticia. Con valores ausentes, `NaN == "Yes"` es falso y esa fila entra al denominador como si no hubiese abandonado; por eso es necesario decidir el denominador antes de calcular.', output: '0.4' }
    ],
    aplicacion: [
      { type: 'h', text: 'Ejemplo de uso en el laboratorio (sin resultados reales)' },
      { type: 'p', text: 'Un analista de la operadora recibe el CSV y quiere informar «la tasa de abandono». Antes de hacerlo: carga el archivo; verifica que `customerID` sea único; confirma qué valores toma `Churn` y que no haya ausentes; revisa la unidad de `tenure` y el tipo con que se leyó `MonthlyCharges`; y declara el denominador. Solo entonces calcula la tasa. Los pasos y la evidencia se anotan, porque en un informe el procedimiento es parte del resultado.' },
      { type: 'flow', caption: 'Preparación del entorno', steps: ['Kaggle', 'Descargar CSV', 'Subir a Colab', 'Leer con Pandas', 'Diagnosticar'] },
      { type: 'p', text: 'El recurso está en la plataforma Kaggle (Telco Customer Churn, publicado por el usuario «blastchar»; la ruta figura en los recursos de la clase). Se descarga con una cuenta gratuita, se sube manualmente a Colab verificando el nombre del archivo, o se coloca junto al notebook si se trabaja localmente. No se necesita una suscripción de IA.' },
      { type: 'h', text: 'Criterios de aplicación y limitaciones' },
      { type: 'list', items: [
        '**Criterio:** el CSV que cada estudiante descargó es la fuente de verdad; la guía no calcula estadísticas sobre él.',
        '**Limitación:** es un conjunto público de referencia, no una muestra representativa de ninguna empresa concreta; sus conclusiones sirven para practicar el método y no para generalizar.',
        '**Privacidad:** aunque el dataset es público, se trabaja solo con los identificadores que contiene y no se intenta vincularlos con personas.'
      ] },
      { type: 'callout', tone: 'error', title: 'Errores frecuentes', text: 'Asumir que cada fila es un cliente único sin verificar `customerID`; calcular el promedio de un identificador numérico; interpretar `tenure` sin confirmar su unidad; usar `Churn` como predictor de sí mismo; reportar una tasa sin declarar denominador y periodo; presentar valores recordados del dataset como resultados propios.' }
    ],
    repaso: [
      { type: 'question', prompt: '¿Cómo se comprueba que cada fila del archivo descargado corresponde a un cliente único?', answer: 'Comparando el número de filas con el número de valores distintos de `customerID` y contando repeticiones de la clave. Si coinciden, la clave es única y la fila equivale a un cliente; si no, hay que investigar duplicados o filas con otro significado. La documentación pública indica la expectativa, pero el resultado se reporta a partir del archivo real.' },
      { type: 'question', prompt: '¿Por qué una columna `customerID` numérica no es una variable cuantitativa?', answer: 'Porque identifica entidades; su magnitud no tiene significado de negocio y calcular su promedio carece de sentido. Debe conservarse como clave (identificador categórico), aunque su representación física parezca numérica.' },
      { type: 'question', prompt: '¿Qué tres elementos deben fijarse antes de informar una tasa de abandono?', answer: 'La unidad (clientes), el denominador (qué filas son elegibles y cómo se tratan los valores ausentes de `Churn`) y el periodo al que se refiere el abandono. Sin ellos la cifra no se puede interpretar ni reproducir.' },
      { type: 'references', items: [{ label: 'Guía de repaso, Clase 01 · sección 15–16. Descanso y contextualización de Telco Customer Churn' }, { label: 'Telco Customer Churn, conjunto de datos público en Kaggle (documentación del dataset)', href: 'https://www.kaggle.com/datasets/blastchar/telco-customer-churn' }, { label: 'Documentación oficial de Pandas: Series.duplicated y Series.nunique', href: 'https://pandas.pydata.org/docs/' }] }
    ]
  }
}

} });

/* Ampliaciones conceptuales de las diapositivas 17 a 24 de la Clase 01. */
(function (global) {
'use strict';
const L = (...lines) => lines.join('\n');
const GUIA = 'Guía de repaso y apoyo, Clase 01, sección ';
const PD = 'https://pandas.pydata.org/docs/reference/api/';

const SAMPLE = L(
  'import pandas as pd',
  '',
  'df = pd.DataFrame(',
  '    [["C01", 12, 70, "No"],',
  '     ["C02", 3, 85, "Yes"],',
  '     ["C02", 3, 85, "Yes"],',
  '     ["C03", None, " ", "No"],',
  '     ["C04", 8, "abc", "No"],',
  '     ["C02", 3, 90, "Yes"]],',
  '    columns=["customerID", "tenure", "MonthlyCharges", "Churn"],',
  ')'
);

const expansions = {};

/* ---------------------------------------------------------------- 17 */
expansions['perfilamiento'] = {
  kind: 'academic',
  context: 'Data profiling: diagnóstico sistemático de estructura, contenido y relaciones antes de cualquier transformación.',
  concepts: ['data-profiling', 'valores-faltantes', 'duplicados', 'cardinalidad', 'tipo-fisico-semantico', 'evidencia'],
  guide: { section: '17. Data Profiling: diagnosticar antes de transformar' },
  sections: {
    fundamentos: [
      { type: 'p', text: 'El **perfilamiento de datos** (data profiling) es la inspección sistemática de un conjunto de datos para comprender qué contiene, detectar anomalías y definir controles. Su producto no es una tabla limpia sino un **diagnóstico documentado**: qué se observó, con qué regla, qué significa y qué queda por decidir. Por eso puede hacerse sin modificar el conjunto original, y por eso es el primer paso antes de transformar.' },
      { type: 'flow', caption: 'Secuencia del diagnóstico', steps: ['Cargar', 'Perfil estructural', 'Perfil de contenido', 'Perfil de relaciones', 'Diagnóstico documentado'] },
      { type: 'h', text: 'Tres niveles de perfilamiento' },
      { type: 'table', caption: 'Qué pregunta responde cada nivel (ejemplos sobre la muestra sintética de la clase)', headers: ['Nivel', 'Pregunta', 'Qué se examina', 'Ejemplo en la muestra'], rows: [
        ['Estructural', '¿Cómo está organizado el dato?', 'Dimensiones, nombres de columnas, tipos físicos, formatos, granularidad', '6 filas por 4 columnas; MonthlyCharges inferida como `object`'],
        ['Contenido', '¿Qué valores contiene cada columna?', 'Faltantes, cadenas vacías, dominios, cardinalidad, frecuencias, extremos', '1 nulo en `tenure`; un espacio y el texto `abc` en MonthlyCharges'],
        ['Relaciones', '¿Son coherentes los registros entre sí?', 'Claves, duplicados, dependencias entre campos, catálogos, coherencia entre tablas', 'La clave C02 aparece 3 veces, una con cargo distinto (90 frente a 85)']
      ] },
      { type: 'p', text: 'Los niveles son complementarios. Una columna puede tener un buen perfil individual (sin nulos, tipos esperados) y resultar inconsistente al contrastarla con otra: es el caso de `customerID`, que por sí solo parece completo y, sin embargo, se repite con atributos contradictorios.' },
      { type: 'h', text: 'Indicadores y sus precauciones' },
      { type: 'table', headers: ['Indicador', 'Interpretación', 'Precaución'], rows: [
        ['Nulos / total', 'Proporción de valores faltantes', 'Solo es un defecto si el campo es obligatorio para el propósito'],
        ['Cardinalidad', 'Cantidad de valores distintos', 'No equivale a unicidad de cada fila'],
        ['Duplicados excedentes', 'Repeticiones adicionales tras la primera ocurrencia', 'Depende de las columnas comparadas y de la regla de precedencia'],
        ['Distribución', 'Frecuencia o forma de los valores', 'Se calcula sobre los valores presentes; declarar el denominador'],
        ['Extremos', 'Valores poco frecuentes', 'No implican error automáticamente']
      ] },
      { type: 'h', text: 'Perfilamiento frente a limpieza' },
      { type: 'p', text: 'El **perfilamiento observa y documenta**; la **limpieza decide y modifica**. Mezclarlos es costoso: eliminar filas al inicio oculta el defecto y cambia la población observada, e imputar un valor altera la distribución y debe registrarse como decisión. El flujo recomendado conserva el original, diagnostica, decide un tratamiento justificado, lo aplica sobre una copia, revalida y compara. La segunda sesión del curso se dedica a esas decisiones.' },
      { type: 'callout', tone: 'info', title: 'Perfilamiento y análisis exploratorio', text: 'El análisis exploratorio (EDA) profundiza en patrones y relaciones para responder preguntas analíticas; el perfilamiento verifica primero que los datos sean interpretables. Ambos se complementan y comparten herramientas, pero el perfilamiento se orienta a calidad y controles.' }
    ],
    aplicacion: [
      { type: 'h', text: 'Un hallazgo reproducible: hallazgo, evidencia, impacto, acción pendiente' },
      { type: 'p', text: 'La guía exige que una observación relacione evidencia y significado. No basta con pegar la salida de `df.info()` o una tabla de nulos. Con la muestra sintética de seis filas (no es el CSV de Kaggle), un hallazgo bien formulado tiene cuatro partes.' },
      { type: 'table', caption: 'Hallazgo sobre MonthlyCharges (muestra sintética, 6 filas)', headers: ['Parte', 'Contenido'], rows: [
        ['Hallazgo', '2 de 6 valores de `MonthlyCharges` no son convertibles a número: una cadena de un espacio y el texto `abc`.'],
        ['Evidencia', 'Con `pd.to_numeric(df["MonthlyCharges"], errors="coerce")` el resultado es 70, 85, 85, NaN, NaN, 90. Los dos NaN corresponden a las filas 4 y 5 (índices 3 y 4). `isna()` reporta 0 nulos en esa columna, de modo que el defecto es invisible para un conteo de nulos.'],
        ['Impacto', 'Cualquier agregación numérica opera solo sobre 4 de 6 filas (media de 82,50 sobre cuatro cargos). La convertibilidad es 4/6 = 66,67 %. Un `astype(float)` directo fallaría con error.'],
        ['Acción pendiente', 'No modificar aún. Distinguir el espacio (posible ausencia) de `abc` (posible error de formato), consultar la regla de negocio y el origen del campo, y solo entonces decidir tratamiento sobre una copia.']
      ] },
      { type: 'code', language: 'python', source: L(
        'num = pd.to_numeric(df["MonthlyCharges"], errors="coerce")',
        'no_convertibles = df["MonthlyCharges"].notna() & num.isna()',
        'print(no_convertibles.sum())',
        'print(df.loc[no_convertibles, "MonthlyCharges"].tolist())'
      ), explanation: 'Requiere `import pandas as pd` y el `df` de la muestra (ver la diapositiva 18). La primera línea crea una Series nueva con NaN donde la conversión falla; el original no cambia. La máscara exige que el valor original no fuera nulo y que el convertido sí lo sea, es decir, valores presentes pero no convertibles. `sum()` cuenta los True y la última línea muestra cuáles son.', output: L('2', "[' ', 'abc']") },
      { type: 'callout', tone: 'warning', title: 'Errores frecuentes', text: 'Reportar solo el conteo sin interpretarlo; calcular un porcentaje sin declarar el denominador; tratar un valor extremo como error sin regla de negocio; corregir en el DataFrame original y perder la evidencia del defecto.' },
      { type: 'p', text: 'Ejemplo empresarial (ilustrativo): en una base de facturación de telecomunicaciones, una columna de cargo mensual con textos no numéricos puede dejar fuera de un promedio justamente a los clientes de un plan nuevo; el perfil permite preguntar por qué antes de calcular.' }
    ],
    repaso: [
      { type: 'question', prompt: 'En la muestra, `df.isna().sum()` indica 0 nulos en MonthlyCharges. ¿Significa que la columna está completa y es utilizable?', answer: 'No. `isna()` solo reconoce los valores que Pandas considera nulos. La columna contiene un espacio y el texto `abc`, que no son nulos pero tampoco numéricos: `pd.to_numeric(..., errors="coerce")` produce 2 NaN y deja 4 valores evaluables (66,67 %). Completitud técnica no equivale a utilidad semántica.' },
      { type: 'question', prompt: '¿Por qué conviene diagnosticar antes de calcular un promedio o eliminar filas?', answer: 'Porque los valores inválidos, duplicados o ausentes cambian el conjunto evaluable y, con él, el denominador del cálculo. Eliminar filas al inicio oculta el defecto y modifica la población observada; imputar altera la distribución. El diagnóstico documenta primero qué representa cada cifra.' },
      { type: 'question', prompt: 'Un identificador con 4 valores distintos en 6 filas, ¿es válido por tener buena cardinalidad?', answer: 'No se puede afirmar. La cardinalidad describe cuántos valores distintos hay (4), no si cada fila es única ni si son válidos. Aquí C02 se repite tres veces, dos de ellas como repeticiones excedentes de la clave; el nivel de relaciones del perfil es el que detecta la situación.' },
      { type: 'references', items: [
        { label: GUIA + '17. Data Profiling: diagnosticar antes de transformar' },
        { label: 'Documentación de Pandas: pandas.to_numeric', href: PD + 'pandas.to_numeric.html' },
        { label: 'DAMA International (2017). DAMA-DMBOK2, cap. 13 (calidad de datos; perfilamiento como técnica de evaluación)' }
      ] }
    ]
  }
};

/* ---------------------------------------------------------------- 18 */
expansions['carga-inspeccion'] = {
  kind: 'academic',
  context: 'Carga con Pandas e inspección inicial: dimensiones, primeras filas y resumen de columnas con shape, head e info.',
  concepts: ['data-profiling', 'valores-faltantes', 'duplicados', 'tipo-fisico-semantico', 'granularidad'],
  guide: { section: '18. Python y Pandas: carga e inspección inicial' },
  sections: {
    fundamentos: [
      { type: 'p', text: 'Pandas es una biblioteca de análisis de datos tabulares en Python. Un **DataFrame** es una estructura bidimensional con filas, columnas, índice y tipos asociados; una **Series** es un conjunto unidimensional, por ejemplo una columna. El índice de Pandas no es una clave de negocio ni tiene que ser único: la fila 0 no es el cliente 0.' },
      { type: 'h', text: 'Prerrequisito y carga' },
      { type: 'p', text: 'Todo el código de esta ampliación supone `import pandas as pd` y un DataFrame ya cargado en `df`. Con el archivo real se carga con `pd.read_csv("Telco-Customer-Churn.csv")`, cuyo nombre debe coincidir exactamente con el archivo subido. Para que los resultados sean verificables sin el archivo, aquí se construye en memoria la muestra sintética de seis filas de la clase:' },
      { type: 'code', language: 'python', source: L(SAMPLE, '', 'print(df.shape)'), explanation: 'Línea por línea: `import pandas as pd` importa la biblioteca con el alias convencional. `pd.DataFrame(...)` recibe una lista de seis filas y los nombres de las cuatro columnas. `df.shape` es una propiedad, no una función (sin paréntesis), y devuelve una tupla (filas, columnas); `print` la muestra.', output: '(6, 4)' },
      { type: 'p', text: 'La salida `(6, 4)` significa seis filas y cuatro columnas. **No** significa seis clientes: cada fila es una observación y el número de entidades depende de la clave. En esta muestra, `customerID` solo toma cuatro valores distintos.' },
      { type: 'h', text: 'head: primeras filas' },
      { type: 'code', language: 'python', source: 'print(df.head())', explanation: '`head()` devuelve las primeras cinco filas por defecto (parámetro `n`). En un notebook se usa `display(df.head())` para renderizar la tabla; `print` produce el texto equivalente. Pandas muestra `tenure` con decimales porque la columna contiene un NaN.', output: L(
        '  customerID  tenure MonthlyCharges Churn',
        '0        C01    12.0             70    No',
        '1        C02     3.0             85   Yes',
        '2        C02     3.0             85   Yes',
        '3        C03     NaN                   No',
        '4        C04     8.0            abc    No') },
      { type: 'p', text: 'Dos lecciones de esta salida. Primera, la fila de índice 3 muestra el cargo en blanco: el espacio es invisible y nada indica que no sea un nulo. Segunda, `head()` no es una muestra aleatoria ni demuestra la calidad del resto: la sexta fila (índice 5, C02 con cargo 90), justamente el registro conflictivo, no aparece.' },
      { type: 'h', text: 'info: resumen estructural' },
      { type: 'code', language: 'python', source: 'df.info(memory_usage=False)', explanation: '`info()` imprime directamente (no devuelve valor, por lo que no se envuelve en `print`). Lista cada columna con su conteo no nulo y su tipo. El argumento `memory_usage=False` omite la línea de memoria, que varía según la versión de Pandas.', output: L(
        '<class \'pandas.core.frame.DataFrame\'>',
        'RangeIndex: 6 entries, 0 to 5',
        'Data columns (total 4 columns):',
        ' #   Column          Non-Null Count  Dtype  ',
        '---  ------          --------------  -----  ',
        ' 0   customerID      6 non-null      object ',
        ' 1   tenure          5 non-null      float64',
        ' 2   MonthlyCharges  6 non-null      object ',
        ' 3   Churn           6 non-null      object ',
        'dtypes: float64(1), object(3)') },
      { type: 'list', items: [
        '**RangeIndex: 6 entries, 0 to 5**: el índice automático va de 0 a 5; confirma las seis filas.',
        '**Non-Null Count de `tenure` = 5**: hay un valor faltante (fila de C03). `tenure` es `float64` y no entero porque un NaN no puede representarse en un entero de NumPy.',
        '**`MonthlyCharges` es `object`** con 6 non-null: la columna mezcla números (70, 85, 90) y textos (un espacio y `abc`). Pandas recurre a `object` cuando no puede unificar los valores. Que figuren 6 no nulos no prueba que los 6 sean números utilizables.',
        '**Versión de Pandas:** estas salidas corresponden a pandas 2.x (verificadas con 2.3.3). En versiones con tipo `str` por defecto para el texto (pandas 3.x), `customerID`, `MonthlyCharges` y `Churn` pueden mostrarse como `str` en lugar de `object`; compruebe la versión con `pd.__version__`.',
        '**`customerID` y `Churn` son `object`**: texto, lo esperado para un identificador y una categoría.'
      ] },
      { type: 'callout', tone: 'warning', title: 'Límites de la inspección inicial', text: '`shape`, `head` e `info` describen forma y tipos inferidos, no calidad. `info()` cuenta nulos reconocidos como tales; un espacio o un centinela como `abc` cuentan como presentes. Ninguna salida reemplaza la comprensión de la fuente.' }
    ],
    aplicacion: [
      { type: 'h', text: 'Segunda ronda de verificaciones' },
      { type: 'code', language: 'python', source: L(
        'print(df.columns.tolist())',
        'print(df.isna().sum())',
        'print(df.duplicated().sum())'
      ), explanation: '`columns.tolist()` revisa los nombres exactos. `isna()` produce una matriz booleana y `sum()` cuenta los True por columna. `duplicated()` marca las repeticiones exactas conservando por defecto la primera ocurrencia; `sum()` cuenta las marcadas. Marcar no elimina nada.', output: L(
        "['customerID', 'tenure', 'MonthlyCharges', 'Churn']",
        'customerID        0',
        'tenure            1',
        'MonthlyCharges    0',
        'Churn             0',
        'dtype: int64',
        '1') },
      { type: 'table', caption: 'Síntomas frecuentes al cargar un CSV y su verificación', headers: ['Síntoma', 'Causa probable y verificación'], rows: [
        ['FileNotFoundError', 'Ruta o nombre distinto; revisar los archivos del entorno'],
        ['Una sola columna', 'Delimitador incorrecto; inspeccionar el contenido crudo'],
        ['Texto ilegible', 'Codificación distinta; confirmar con el origen'],
        ['Tipo `object` inesperado', 'Mezcla de valores o símbolos en una columna numérica; inspeccionar'],
        ['Conteo de nulos bajo', 'Espacios o centinelas que no se detectan como nulos']
      ] },
      { type: 'p', text: 'Práctica guiada: ejecute las celdas en orden e interprete cada salida antes de continuar, sin suponer resultados del CSV real antes de cargarlo. Si un archivo contiene datos personales o credenciales, no lo comparta con servicios externos sin autorización; para practicar use el recurso público indicado o la muestra sintética.' }
    ],
    repaso: [
      { type: 'question', prompt: 'Sobre la muestra, `df.shape` devuelve `(6, 4)`. ¿Puede concluirse que hay seis clientes?', answer: 'No. `shape` cuenta filas y columnas; una fila es una observación. En la muestra hay solo 4 identificadores distintos (C01, C02, C03, C04) y C02 aparece tres veces. El número de clientes depende de la clave y de la granularidad que se confirme.' },
      { type: 'question', prompt: 'En la salida de `info()`, MonthlyCharges figura con 6 non-null y dtype object. ¿Qué indican esos dos datos juntos?', answer: 'Que no hay nulos reconocidos por Pandas y que la columna mezcla tipos (números y textos). No indican que los seis valores sean números: un espacio y `abc` cuentan como presentes. La conversión con `errors="coerce"` es la evidencia que lo aclara.' },
      { type: 'question', prompt: '¿Por qué `head()` no basta para evaluar la calidad de un archivo?', answer: 'Porque muestra solo las primeras filas, sin criterio aleatorio ni estadístico. En la muestra omite la sexta fila (C02 con cargo 90), que es la que entra en conflicto con las anteriores.' },
      { type: 'references', items: [
        { label: GUIA + '18. Python y Pandas: carga e inspección inicial' },
        { label: 'Documentación de Pandas: pandas.DataFrame.info', href: PD + 'pandas.DataFrame.info.html' },
        { label: 'Documentación de Pandas: pandas.read_csv', href: PD + 'pandas.read_csv.html' }
      ] }
    ]
  }
};

/* ---------------------------------------------------------------- 19 */
expansions['tipos'] = {
  kind: 'academic',
  context: 'Tipo físico frente a tipo semántico: qué infiere la herramienta, qué significa el dato y cómo detectar la diferencia.',
  concepts: ['tipo-fisico-semantico', 'valores-faltantes', 'validacion-esquema', 'metadatos', 'calidad-datos'],
  guide: { section: '19. Tipos físicos, tipos semánticos y variables críticas' },
  sections: {
    fundamentos: [
      { type: 'p', text: 'El **tipo físico** indica cómo la herramienta representa un valor (`object`, `int64`, `float64`); el **tipo semántico** indica qué significa en el dominio y qué operaciones tienen sentido. Los dos pueden no coincidir, y los tipos inferidos deben contrastarse con el diccionario de datos. Nota de versión: las salidas con `object` y `float64` de esta ampliación son de pandas 2.x; en pandas 3.x el texto puede mostrarse como `str`.' },
      { type: 'h', text: 'Dos desajustes típicos' },
      { type: 'list', items: [
        '**Número que se almacena como texto.** Una columna cuantitativa como MonthlyCharges se infiere `object` cuando contiene espacios, símbolos o palabras. En la muestra, un espacio y `abc` obligan a Pandas a usar `object` para toda la columna. Cualquier columna numérica de cargos acumulados o totales debe revisarse igual tras la carga.',
        '**Identificador que parece magnitud.** Un código de cliente formado solo por dígitos puede inferirse como entero aunque no tenga sentido aritmético: promediarlo o sumarlo carece de significado. Peor: un código ilustrativo como `00123` leído como entero se convierte en 123 y pierde el cero inicial, con riesgo de colisiones. Para evitarlo puede declararse el tipo en la lectura, por ejemplo `dtype={"customerID": "string"}`.'
      ] },
      { type: 'table', caption: 'Tipos semánticos y operaciones pertinentes', headers: ['Tipo semántico', 'Ejemplo', 'Operaciones pertinentes'], rows: [
        ['Identificador', 'customerID', 'Unicidad, vínculo, conteo distinto'],
        ['Nominal', 'Tipo de servicio', 'Frecuencias, agrupaciones'],
        ['Ordinal', 'Nivel de satisfacción', 'Orden y comparaciones'],
        ['Discreta', 'tenure en meses', 'Conteo, mediana, distribución'],
        ['Cuantitativa', 'MonthlyCharges', 'Media, percentiles, dispersión'],
        ['Temporal', 'Fecha de alta', 'Rango, vigencia, intervalos']
      ] },
      { type: 'p', text: 'En la muestra, `tenure` es semánticamente discreta (meses completos) pero físicamente `float64`, porque el NaN de la fila de C03 impide un entero. El tipo físico es consecuencia de un faltante, no una propiedad del concepto. Además, una variable codificada con 0 y 1 sigue siendo categórica si esos números representan estados; su media puede leerse como proporción solo si la codificación y el denominador están definidos.' },
      { type: 'h', text: 'Variables críticas' },
      { type: 'p', text: 'Una **variable crítica** es la relevante para el propósito, la identificación de registros, la calidad del análisis o el riesgo del negocio. Para un análisis de abandono: `customerID` funciona como clave; `Churn` define la condición observada; `tenure` y `MonthlyCharges` aportan contexto. Importa que no todos los atributos sean predictores y que su importancia deba evaluarse, no suponerse. Una variable crítica merece reglas de calidad más estrictas porque un defecto en ella invalida la conclusión completa.' }
    ],
    aplicacion: [
      { type: 'h', text: 'Máscara de conversión: separar nulos originales de valores no convertibles' },
      { type: 'p', text: 'Requiere `import pandas as pd` y el `df` de la muestra (diapositiva 18). Interesa distinguir tres grupos de valores en MonthlyCharges: convertibles, nulos originales y valores presentes pero no convertibles.' },
      { type: 'code', language: 'python', source: L(
        's = df["MonthlyCharges"]',
        'numerico = pd.to_numeric(s, errors="coerce")',
        'conversion_fallida = s.notna() & numerico.isna()',
        'print(s[conversion_fallida])'
      ), explanation: '`s` es la columna original. `pd.to_numeric(..., errors="coerce")` intenta interpretar cada valor como número y deja NaN donde no puede; devuelve una Series nueva y no modifica `df`. La máscara `s.notna() & numerico.isna()` selecciona los valores originalmente presentes cuya conversión falla; excluye los nulos originales, que no son un problema de conversión sino de ausencia. `s[mascara]` muestra esos valores originales.', output: L('3       ', '4    abc', 'Name: MonthlyCharges, dtype: object') },
      { type: 'p', text: 'Interpretación: hay **dos** valores presentes no convertibles (índices 3 y 4) y **cero** nulos originales en la columna (`s.isna().sum()` es 0). La línea del índice 3 parece vacía porque su valor es un espacio. Si se usara solo `numerico.isna()` sin la condición `s.notna()`, el resultado sería el mismo aquí; la diferencia aparece en cuanto la columna tenga nulos reales y se quiera separar el origen de cada NaN.' },
      { type: 'code', language: 'python', source: L(
        'vacio = s.astype("string").str.strip().eq("")',
        'texto_invalido = conversion_fallida & ~vacio',
        'print(vacio.sum(), texto_invalido.sum())',
        'print(s[texto_invalido].tolist())'
      ), explanation: '`astype("string")` pasa a un tipo de texto que admite faltantes; `str.strip()` elimina espacios de los extremos; `eq("")` compara con cadena vacía. `vacio` es verdadero para la fila del espacio. La segunda línea selecciona los fallos de conversión que no son vacíos. La tercera cuenta cada grupo y la cuarta lista el valor.', output: L('1 1', "['abc']") },
      { type: 'table', caption: 'Clasificación de los valores de MonthlyCharges en la muestra', headers: ['Valor original', 'Fila', 'Resultado de la conversión', 'Lectura'], rows: [
        ['70, 85, 85, 90', '1, 2, 3, 6', 'Convertible', '4 valores evaluables'],
        ['" " (un espacio)', '4', 'NaN', 'Presente, no convertible; vacío tras `strip`: posible ausencia semántica'],
        ['abc', '5', 'NaN', 'Presente, no convertible y no vacío: posible error de formato o valor no previsto']
      ] },
      { type: 'callout', tone: 'tip', title: 'Qué decidir y qué no', text: 'El espacio puede representar ausencia y `abc` un error; ninguna de las dos lecturas se demuestra con estas columnas. El diagnóstico los separa, la regla de negocio decide. Conservar el original permite explicar el origen de cada fallo.' }
    ],
    repaso: [
      { type: 'question', prompt: 'Un `customerID` formado solo por dígitos se lee como `int64`. ¿Es una variable cuantitativa?', answer: 'No. Su tipo físico es numérico pero su tipo semántico es identificador: solo tienen sentido la unicidad, el vínculo y el conteo distinto, no la media ni la suma. Además, leerlo como entero puede eliminar ceros iniciales; declarar `dtype="string"` en la lectura lo evita.' },
      { type: 'question', prompt: '¿Qué diferencia hay entre `numerico.isna()` y `s.notna() & numerico.isna()`?', answer: 'La primera marca todo NaN tras la conversión, incluidos los nulos que ya estaban en el original. La segunda restringe a valores originalmente presentes que no se pudieron convertir. En la muestra coinciden (2 en ambos casos) porque no hay nulos originales en MonthlyCharges; con nulos reales difieren y la segunda separa el origen.' },
      { type: 'question', prompt: '¿Por qué `tenure` figura como float64 si representa meses completos?', answer: 'Porque la columna contiene un NaN (fila de C03) y un entero de NumPy no puede almacenarlo. Es un efecto del faltante sobre la representación; semánticamente sigue siendo una variable discreta.' },
      { type: 'references', items: [
        { label: GUIA + '19. Tipos físicos, tipos semánticos y variables críticas' },
        { label: 'Documentación de Pandas: pandas.to_numeric', href: PD + 'pandas.to_numeric.html' },
        { label: 'DAMA International (2017). DAMA-DMBOK2, cap. 13 (calidad de datos) y cap. 12 (gestión de metadatos)' }
      ] }
    ]
  }
};

/* ---------------------------------------------------------------- 20 */
expansions['laboratorio-perfilamiento'] = {
  kind: 'academic',
  context: 'Laboratorio interactivo de nueve pasos sobre una muestra sintética de seis filas: qué calcula cada instrucción y cómo leer su resultado.',
  concepts: ['data-profiling', 'valores-faltantes', 'duplicados', 'cardinalidad', 'estadistica-descriptiva', 'tipo-fisico-semantico', 'unidad-analisis', 'granularidad'],
  guide: { section: '20. Laboratorio interactivo (I): faltantes y conversión' },
  sections: {
    fundamentos: [
      { type: 'p', text: 'El laboratorio reproduce con JavaScript, sobre una muestra **sintética** (no es el CSV de Kaggle), nueve verificaciones que en un notebook se harían con Pandas. Los defectos se introdujeron deliberadamente para poder identificarlos y explicarlos. La simulación calcula en el navegador; los comandos son su equivalente didáctico.' },
      { type: 'table', caption: 'Muestra sintética (6 filas por 4 columnas)', headers: ['Fila', 'customerID', 'tenure', 'MonthlyCharges', 'Churn'], rows: [
        ['1', 'C01', '12', '70', 'No'],
        ['2', 'C02', '3', '85', 'Yes'],
        ['3', 'C02', '3', '85', 'Yes'],
        ['4', 'C03', 'NaN', '" " (un espacio)', 'No'],
        ['5', 'C04', '8', 'abc', 'No'],
        ['6', 'C02', '3', '90', 'Yes']
      ] },
      { type: 'h', text: 'Los nueve pasos y su resultado exacto' },
      { type: 'table', headers: ['Paso', 'Instrucción', 'Resultado sobre la muestra', 'Lectura'], rows: [
        ['1. Dimensiones', '`df.shape`', '(6, 4)', 'Seis observaciones, no seis clientes'],
        ['2. Nulos', '`df.isna().sum()`', '1 nulo en `tenure`; 0 en las demás', 'Completitud de `tenure`: 5/6 = 83,33 %. MonthlyCharges parece completa'],
        ['3. Cadenas vacías', '`df["MonthlyCharges"].astype("string").str.strip().eq("")`', '1 verdadero (fila 4)', 'Una cadena de espacios no es NaN, pero puede ser ausencia semántica'],
        ['4. Conversión', '`pd.to_numeric(df["MonthlyCharges"], errors="coerce")`', '70, 85, 85, NaN, NaN, 90', '2 valores pasarían a NaN (1 vacío y `abc`); convertibilidad 4/6 = 66,67 %; el original no se modifica'],
        ['5. Duplicados exactos', '`df.duplicated().sum()`', '1', 'La fila 3 repite exactamente la fila 2; es 1 duplicado excedente'],
        ['6. Claves repetidas', '`df.duplicated(subset=["customerID"]).sum()`', '2', 'Las filas 3 y 6 repiten C02; la 6 tiene cargo 90, distinto de 85'],
        ['7. Cardinalidad', '`df["customerID"].nunique()`', '4', 'C01, C02, C03, C04: valores distintos, no clientes validados'],
        ['8. Estadística', '`pd.to_numeric(...).describe()`', 'count 4; media 82,50; mediana 85; mínimo 70; máximo 90', 'Solo sobre los 4 cargos convertibles: 70, 85, 85, 90'],
        ['9. Distribución', '`df["Churn"].value_counts()`', 'No: 3, Yes: 3', 'Conteo de filas; 50 % de filas con Yes no es 50 % de clientes']
      ] },
      { type: 'p', text: 'Los resultados anteriores se comprobaron ejecutando Pandas sobre la misma muestra. Una diferencia de formato: el panel de la simulación imprime la media como 82,5 (un decimal); el valor calculado es 82,50.' }
    ],
    aplicacion: [
      { type: 'h', text: 'Cómo razonar cada paso' },
      { type: 'p', text: '**Pasos 2 y 3: dos formas de ausencia.** `isna()` detecta solo lo que Pandas reconoce como nulo. El único NaN está en `tenure`; el espacio de MonthlyCharges no se cuenta. Por eso la columna parece perfecta en el paso 2 y deja de serlo en el 3. Los tokens que un lector interpreta como nulos dependen del lector y de su configuración.' },
      { type: 'p', text: '**Pasos 5 y 6: tres conteos distintos.** Hay que separar contar grupos, contar filas de grupos y contar ocurrencias excedentes.' },
      { type: 'table', headers: ['Concepto', 'Valor', 'Filas implicadas'], rows: [
        ['Filas', '6', 'Todas'],
        ['Identificadores distintos', '4', 'C01, C02, C03, C04'],
        ['Duplicados exactos excedentes', '1', 'Fila 3'],
        ['Claves repetidas excedentes', '2', 'Filas 3 y 6'],
        ['Filas en el grupo de clave repetida', '3', 'Filas 2, 3 y 6']
      ] },
      { type: 'code', language: 'python', source: L(
        'mask = df.duplicated(subset=["customerID"], keep=False)',
        'print(df[mask])'
      ), explanation: '`keep=False` marca todas las filas de un grupo repetido, incluida la primera, a diferencia del valor por defecto, que deja sin marcar la primera aparición. Muestra por tanto tres filas de C02. Para deduplicar se necesita una política de precedencia (versión, fecha autorizada, fuente prioritaria); `keep="first"` no es una política universal porque el orden físico del archivo puede ser arbitrario.', output: L(
        '  customerID  tenure MonthlyCharges Churn',
        '1        C02     3.0             85   Yes',
        '2        C02     3.0             85   Yes',
        '5        C02     3.0             90   Yes') },
      { type: 'p', text: 'Con estas columnas no se puede determinar cuál de las tres filas de C02 es la correcta: puede ser una actualización, otra observación legítima o un conflicto. Si se espera una fila por cliente, el excedente de claves es 2/6 = 33,33 % de las filas; si el conjunto fuera cliente-mes, haría falta una clave compuesta.' },
      { type: 'p', text: '**Paso 8: estadística sobre cuatro valores.** La media es (70 + 85 + 85 + 90) / 4 = 82,50 y la mediana es 85. `describe()` excluye los NaN: el conteo es 4, no 6. La desviación estándar muestral (n − 1) es aproximadamente 8,66 y los cuartiles con interpolación lineal son 81,25, 85 y 86,25. Con cuatro observaciones, cualquier criterio de atípicos tiene valor limitado.' },
      { type: 'p', text: '**Paso 8 (continuación): el criterio IQR.** Con los cuatro cargos convertibles (70, 85, 85, 90) los cuartiles interpolados son Q1 = 81,25 y Q3 = 86,25, de modo que IQR = Q3 - Q1 = 5. Los límites habituales son Q1 - 1,5 × IQR = 73,75 y Q3 + 1,5 × IQR = 93,75. El cargo 70 queda por debajo del límite inferior y se señala como posible atípico; 90 queda dentro. Es una señal estadística sobre solo cuatro valores, no un error: 70 es un cargo plausible y la decisión depende de una regla de negocio.' },
      { type: 'code', language: 'python', source: L(
        'cargos = pd.to_numeric(df["MonthlyCharges"], errors="coerce")',
        'q1, q3 = cargos.quantile(0.25), cargos.quantile(0.75)',
        'iqr = q3 - q1',
        'inferior, superior = q1 - 1.5 * iqr, q3 + 1.5 * iqr',
        'print(q1, q3, iqr)',
        'print(inferior, superior)',
        'print(cargos[(cargos < inferior) | (cargos > superior)].tolist())'
      ), explanation: '`quantile` interpola por defecto y omite los NaN, así que Q1 y Q3 se calculan sobre los cuatro valores convertibles. La máscara final selecciona los cargos fuera de los límites. Verificado con pandas 2.3.3.', output: L('81.25 86.25 5.0', '73.75 93.75', '[70.0]') },
      { type: 'p', text: '**Paso 9: el denominador cambia la respuesta. `value_counts()` da No 3 y Yes 3; por filas, la proporción Yes es 3/6 = 50 %. Retirando solo el duplicado exacto quedarían cinco filas con dos Yes (40 %). Si se confirmara una única observación válida por cliente y C02 fuera el único con Yes, serían cuatro clientes con proporción 25 %. Cada cifra responde a una unidad y a una política distintas; el informe debe declarar numerador, denominador, tratamiento y limitaciones.' },
      { type: 'callout', tone: 'tip', title: 'Cómo estudiar con la simulación', text: 'Avance de uno en uno. Antes del paso 3 decida si cero nulos implica que todos los cargos están disponibles. Antes del paso 4 anticipe qué ocurrirá con `abc`. Compruebe que la conversión produce una Series nueva y no limpia el original.' }
    ],
    repaso: [
      { type: 'question', prompt: 'En la muestra, `df.duplicated().sum()` da 1 y `df.duplicated(subset=["customerID"]).sum()` da 2. ¿Por qué difieren?', answer: 'El primero compara todas las columnas: solo la fila 3 repite exactamente la fila 2. El segundo compara solo la clave: las filas 3 y 6 repiten C02 tras su primera aparición. La fila 6 no es duplicado exacto porque su cargo es 90 y no 85; puede ser una actualización o un conflicto que la regla de negocio debe resolver.' },
      { type: 'question', prompt: '¿Cuántos cargos intervienen en la media de MonthlyCharges y por qué vale 82,50?', answer: 'Cuatro: 70, 85, 85 y 90, los convertibles (4/6 = 66,67 %). La suma es 330 y 330 / 4 = 82,50. El espacio y `abc` se vuelven NaN y `describe()` los excluye, de modo que la media no representa a las seis filas.' },
      { type: 'question', prompt: 'El paso 9 muestra Yes = 3 de 6. ¿Puede afirmarse que el 50 % de los clientes abandonó?', answer: 'No. Son conteos de filas, no de clientes: C02 aparece tres veces y las tres con Yes. Con la granularidad por confirmar, la cifra por clientes podría ser, por ejemplo, 25 % (un cliente con Yes de cuatro) si se resolviera el conflicto de C02. La cifra por filas es correcta para las filas, pero responde otra pregunta.' },
      { type: 'references', items: [
        { label: GUIA + '20. Laboratorio interactivo (I) a (III) y Profundización: interpretación estadística de la muestra' },
        { label: 'Documentación de Pandas: pandas.DataFrame.duplicated', href: PD + 'pandas.DataFrame.duplicated.html' },
        { label: 'Documentación de Pandas: pandas.DataFrame.describe', href: PD + 'pandas.DataFrame.describe.html' }
      ] }
    ]
  }
};

/* ---------------------------------------------------------------- 21 */
expansions['actividad'] = {
  kind: 'academic',
  context: 'Orientación formativa para preparar la evidencia de carga y perfilamiento de la Actividad 1.1, sin resolverla ni sustituir su rúbrica oficial.',
  concepts: ['data-profiling', 'evidencia', 'trazabilidad', 'unidad-analisis', 'valores-faltantes', 'duplicados'],
  guide: { section: '21. Actividad 1.1: orientación y criterios de evaluación' },
  sections: {
    fundamentos: [
      { type: 'p', text: 'La Actividad 1.1, «Del dato crudo al dato gobernado», integra varios componentes; esta clase prepara directamente el de **carga y perfilamiento** y la segunda sesión aborda el resto. Esta ampliación es una orientación formativa: indica qué tipo de evidencia conviene ir documentando, no cuáles son las respuestas ni cómo se califica. El documento oficial de la actividad y su rúbrica son la única referencia para los criterios, pesos y requisitos de entrega, y deben consultarse en su versión vigente.' },
      { type: 'p', text: 'El principio que une la clase y la actividad es que **una colección de salidas sin explicación no es un diagnóstico**. Lo que convierte un resultado en evidencia es la relación entre lo observado, la regla con que se obtuvo, su interpretación y la decisión pendiente (véase la diapositiva 17).' },
      { type: 'h', text: 'Qué evidencias conviene documentar en el perfilamiento' },
      { type: 'table', headers: ['Aspecto', 'Qué registrar', 'Pregunta que debe poder responderse'], rows: [
        ['Dimensiones', 'Filas y columnas tras la carga, y condiciones de lectura (archivo, delimitador, codificación)', '¿Cuántas observaciones hay y cómo se leyeron?'],
        ['Tipos', 'Tipo físico inferido frente al tipo semántico esperado, con las discrepancias', '¿Qué columnas tienen un tipo distinto del significado?'],
        ['Faltantes', 'Nulos reconocidos y también cadenas vacías o centinelas, por columna', '¿Qué parte de cada columna es evaluable?'],
        ['Claves y repeticiones', 'Duplicados exactos y repeticiones de la clave, con la columna de comparación declarada', '¿Es una fila por cliente? ¿Qué unidad observa la tabla?'],
        ['Variables críticas', 'Cuáles lo son para el propósito y por qué, y su estado de calidad', '¿Qué defecto invalidaría la conclusión?'],
        ['Procedencia', 'Origen, fecha de descarga, versión y condiciones de uso', '¿Cómo se podría reproducir esta carga?']
      ] },
      { type: 'p', text: 'Cada evidencia debe poder contrastarse con el archivo real: lo que se aprende de la muestra sintética de seis filas sirve como método, no como resultado. No se debe suponer que el dataset descargado repite los defectos ni las cifras de la muestra; hay que cargarlo y medirlo.' }
    ],
    aplicacion: [
      { type: 'h', text: 'Cómo trabajar la evidencia' },
      { type: 'list', ordered: true, items: [
        'Cargue el archivo en un notebook y conserve una copia de la entrada sin modificar.',
        'Ejecute las celdas en orden e interprete cada salida antes de continuar; anote preguntas sobre valores que requerirán tratamiento más adelante.',
        'Conserve las salidas y capturas que sostienen cada observación, junto con el código que las produjo.',
        'Formule cada hallazgo en cuatro partes: hallazgo, evidencia, impacto y acción pendiente.',
        'Distinga lo medido de lo supuesto y deje explícito lo que no puede determinarse con los datos disponibles.'
      ] },
      { type: 'h', text: 'Errores frecuentes al entregar un diagnóstico' },
      { type: 'list', items: [
        '**Limpiar antes de documentar.** Eliminar filas o imputar valores antes de registrar el defecto destruye la evidencia y cambia la población que se pretendía describir. El diagnóstico va primero; el tratamiento se aplica sobre una copia.',
        '**Confundir filas con clientes.** Una cifra de filas no es una cifra de clientes si la clave se repite. En la muestra de la clase, 3 de 6 filas con Yes no equivalen al 50 % de los clientes.',
        '**No conservar evidencia.** Un resultado sin su código, sin la versión del archivo o sin la salida original no puede revisarse ni reproducirse.',
        '**Reportar números sin interpretar.** Pegar `info()` o una tabla de nulos no explica qué significan ni a qué decisión afectan.',
        '**Tratar toda anomalía como error.** Un valor extremo o un nulo puede ser legítimo según la obligatoriedad del campo y el propósito.'
      ] },
      { type: 'callout', tone: 'warning', title: 'Alcance de esta orientación', text: 'Aquí no se publica una solución ni se reproducen los criterios, pesos o niveles oficiales. Las fechas, formatos y condiciones de entrega deben verificarse en el documento oficial de la actividad, y los materiales entregados no deben incluir datos sensibles. Esta guía no sustituye la actividad calificable.' }
    ],
    repaso: [
      { type: 'question', prompt: 'Un estudiante ejecuta el código, obtiene las tablas y las pega sin comentarios. ¿Por qué eso no constituye un buen diagnóstico?', answer: 'Porque la evidencia técnica necesita explicación: qué se midió, con qué regla, qué significa para el propósito analítico y qué acción se propone. Que el código se ejecute no demuestra que se haya interpretado. El diagnóstico debe vincularse con el propósito, no ser una colección de salidas.' },
      { type: 'question', prompt: '¿Por qué conviene documentar un defecto antes de corregirlo?', answer: 'Porque la corrección modifica los datos y borra la señal del problema. Sin el registro previo no se puede justificar el tratamiento, medir su impacto ni reproducir el resultado. Trabajar sobre una copia y conservar el original permite comparar antes y después.' },
      { type: 'question', prompt: 'Al cargar el archivo real, el número de filas supera al de identificadores distintos. ¿Qué debe hacerse antes de reportar una tasa de abandono por cliente?', answer: 'Confirmar la unidad de análisis y la clave: si hay identificadores repetidos, el conteo de filas no equivale al de clientes. Esa relación debe medirse en el archivo real, sin suponerla a partir de la muestra sintética. Hay que declarar numerador, denominador y el tratamiento de las repeticiones.' },
      { type: 'references', items: [
        { label: GUIA + '21. Actividad 1.1: orientación y criterios de evaluación' },
        { label: 'Documento oficial de la Actividad 1.1 y su rúbrica (consultar la versión vigente en el aula virtual)' }
      ] }
    ]
  }
};

/* ---------------------------------------------------------------- 22 */
expansions['sintesis'] = {
  kind: 'academic',
  context: 'Integración de la clase: de la pregunta al diagnóstico documentado, separando hechos medidos, hipótesis y limitaciones.',
  concepts: ['evidencia', 'trazabilidad', 'ciclo-vida-dato', 'calidad-datos', 'data-profiling', 'fuente-datos', 'adquisicion'],
  guide: { section: '22–23. Cierre, repaso y lecturas' },
  sections: {
    fundamentos: [
      { type: 'p', text: 'La clase recorre una cadena que conviene poder narrar de principio a fin. **Antes de transformar, se comprende**: identificar origen, propósito, estructura y problemas potenciales para decidir qué conservar, validar o investigar.' },
      { type: 'flow', caption: 'Hilo de la clase', steps: ['Pregunta de negocio', 'Fuente', 'Mecanismo de adquisición', 'Calidad por diseño', 'Procesamiento', 'Almacenamiento', 'Perfilamiento', 'Evidencia y decisión'] },
      { type: 'table', headers: ['Eslabón', 'Qué aporta', 'Qué se pierde si se omite'], rows: [
        ['Pregunta', 'Define entidad, periodo, resultado y unidad de análisis', 'No se sabe qué es una fila ni qué cuenta como éxito'],
        ['Fuente y mecanismo', 'Procedencia, cobertura, permisos, forma de acceso', 'No se puede justificar si el dato es adecuado'],
        ['Calidad', 'Reglas técnicas y semánticas esperadas', 'No hay criterio para declarar un valor defectuoso'],
        ['Procesamiento y almacenamiento', 'Cómo y dónde viaja y se conserva el dato (batch, streaming, OLTP, OLAP)', 'Se ignora el contexto que explica latencia, duplicados y cobertura'],
        ['Perfilamiento', 'Diagnóstico de estructura, contenido y relaciones', 'Se calcula sobre datos cuya forma no se conoce'],
        ['Evidencia', 'Resultado con método y limitaciones', 'Los números no sostienen decisión']
      ] },
      { type: 'h', text: 'Las tres preguntas de cierre' },
      { type: 'list', items: [
        '**¿De dónde provienen los datos?** Procedencia, mecanismo de adquisición, entidad observada, periodo y restricciones. Decir que están en un CSV no es identificar su origen.',
        '**¿Qué evidencia tenemos de su calidad?** Tipos, reglas, nulos, repeticiones, formatos y distribución, distinguiendo indicadores descriptivos de garantías de exactitud. Cuando no hay referencia, reconocer lo que no puede determinarse.',
        '**¿Qué decisión permite tomar el diagnóstico?** Continuar con el análisis, aplicar un tratamiento, obtener otra fuente o aclarar el contrato. El diagnóstico sirve para priorizar acciones justificadas.'
      ] },
      { type: 'h', text: 'Hechos medidos, hipótesis y limitaciones' },
      { type: 'p', text: 'Una conclusión sólida separa tres tipos de enunciado. Un **hecho medido** es reproducible con un método declarado. Una **hipótesis** es una explicación plausible que aún no se comprobó. Una **limitación** es lo que el análisis no puede afirmar.' },
      { type: 'table', caption: 'Ejemplo con la muestra sintética de seis filas', headers: ['Tipo', 'Enunciado'], rows: [
        ['Hecho medido', '2 de 6 valores de `MonthlyCharges` no son convertibles a número; la clave C02 aparece 3 veces y una de ellas con cargo 90 en lugar de 85.'],
        ['Hipótesis', 'La fila 6 podría ser una actualización de tarifa, o un conflicto de captura. Esa causa no se deduce de las columnas disponibles.'],
        ['Limitación', 'No es posible afirmar cuántos clientes abandonaron: la unidad es la fila y la clave está repetida. La muestra es sintética y no autoriza conclusiones sobre el dataset real.']
      ] }
    ],
    aplicacion: [
      { type: 'p', text: 'Pasar de la lista de funciones a una conclusión exige un orden. Una buena síntesis de diagnóstico responde, en este orden: qué se observó, con qué evidencia, qué significa para el propósito, qué no se sabe y qué se hará a continuación. No basta con enumerar funciones de Pandas.' },
      { type: 'callout', tone: 'warning', title: 'No borrar anomalías automáticamente', text: 'Un nulo no es siempre un error: depende de obligatoriedad, aplicabilidad y propósito. Un valor extremo no es automáticamente inválido. Un duplicado de clave puede ser una actualización legítima. Eliminar anomalías de forma automática cambia la población observada y esconde el defecto; cada tratamiento debe justificarse y registrarse, y el original se conserva.' },
      { type: 'p', text: 'Ejemplo ilustrativo de redacción: «En la muestra de seis filas, dos cargos no son numéricos (hecho). Podrían corresponder a una ausencia y a un error de formato (hipótesis). No se calculó la tasa de abandono por cliente porque la clave C02 se repite y la granularidad no está confirmada (limitación). Siguiente paso: consultar la regla de negocio antes de tratar los valores (decisión).»' },
      { type: 'p', text: 'Los temas que siguen se apoyan en este diagnóstico: ETL/ELT, limpieza, estandarización, consultas y gobernanza amplían el perfil hasta convertirlo en un proceso reproducible y argumentado.' }
    ],
    repaso: [
      { type: 'question', prompt: '¿Por qué un nulo no debe eliminarse automáticamente?', answer: 'Porque no siempre es un error: puede ser un campo no aplicable u opcional, y su eliminación cambia la población observada. Hay que decidir según obligatoriedad, propósito y mecanismo de ausencia, y registrar el tratamiento aplicado sobre una copia.' },
      { type: 'question', prompt: 'En la muestra, ¿qué parte del análisis es un hecho medido y qué parte una hipótesis?', answer: 'Es un hecho medido que 2 de 6 cargos no se convierten y que C02 aparece 3 veces. Es una hipótesis que la fila con cargo 90 sea una actualización: las columnas disponibles no permiten confirmarlo. Lo que no puede afirmarse es el número de clientes que abandonaron.' },
      { type: 'question', prompt: '¿Es lo mismo validez que exactitud?', answer: 'No. La validez comprueba que un valor cumple una regla declarada, técnica (tipo, formato) o de dominio (rango permitido); la exactitud requiere contrastarlo con una referencia fiable de la realidad. Un valor puede ser válido y estar equivocado.' },
      { type: 'references', items: [
        { label: GUIA + '22–23. Cierre, repaso y lecturas' },
        { label: GUIA + '17. Data Profiling: diagnosticar antes de transformar' },
        { label: 'DAMA International (2017). DAMA-DMBOK2, cap. 13 (calidad de datos) y cap. 3 (gobierno de datos)' }
      ] }
    ]
  }
};

/* ---------------------------------------------------------------- 23 */
expansions['recursos'] = {
  kind: 'administrative',
  context: 'Cómo usar la guía, el notebook y los recursos externos de forma complementaria, verificando vigencia y permisos.',
  concepts: ['evidencia', 'trazabilidad', 'metadatos'],
  guide: { section: '22–23. Cierre, repaso y lecturas' },
  sections: {
    fundamentos: [
      { type: 'p', text: 'Los materiales de apoyo cumplen funciones distintas y conviene usarlos según el propósito de aprendizaje, no todos a la vez.' },
      { type: 'table', headers: ['Recurso', 'Para qué sirve', 'Cómo usarlo'], rows: [
        ['Guía de repaso y apoyo (y su PDF)', 'Fundamenta los conceptos y las simulaciones de la clase', 'Repasar un concepto; contrastar un resultado de la muestra sintética'],
        ['Notebook de la clase', 'Permite experimentar con Pandas', 'Ejecutar las celdas en orden e interpretar cada salida antes de continuar'],
        ['«Adquisición, gestión y gobernanza de datos», cap. 1, §§ 1.4–1.5', 'Adquisición y contexto de datos', 'Lectura de fundamento antes de la sesión de limpieza'],
        ['Dataset Telco Customer Churn (Kaggle)', 'Datos del ejercicio', 'Cargarlo y obtener evidencias propias; no suponer que replica la muestra sintética'],
        ['Videos externos (EDA y análisis con Python)', 'Introducción al análisis exploratorio y apoyo práctico', 'Complemento; comparar su método con el de la clase y con las instrucciones de la actividad']
      ] }
    ],
    aplicacion: [
      { type: 'list', items: [
        'Use el dataset oficial para obtener evidencias propias y contrástelas con los ejemplos de los recursos; los ejemplos externos pueden tener otro propósito o criterio.',
        'Antes de depender de un enlace externo, verifique que sigue disponible y que su contenido corresponde a la versión que necesita. La vigencia de los destinos externos no se comprobó al elaborar esta ampliación.',
        'Revise los permisos y las condiciones de uso del dataset y del material antes de redistribuirlo o incluirlo en una entrega. No comparta archivos con datos personales o credenciales con servicios externos sin autorización.',
        'Registre qué recurso consultó, en qué fecha y con qué versión: es parte de la procedencia de su trabajo.'
      ] },
      { type: 'callout', tone: 'info', title: 'Alcance', text: 'Los recursos complementan la clase; no sustituyen las instrucciones ni la rúbrica oficial de la actividad.' },
      { type: 'references', items: [
        { label: GUIA + '22–23. Cierre, repaso y lecturas' },
        { label: 'Telco Customer Churn, conjunto de datos público en Kaggle (verificar vigencia y condiciones de uso)', href: 'https://www.kaggle.com/datasets/blastchar/telco-customer-churn' }
      ] }
    ]
  }
};

/* ---------------------------------------------------------------- 24 */
expansions['capacidad-cola'] = {
  kind: 'academic',
  context: 'Reserva: modelo ideal de cola con tasa de llegada y capacidad de servicio; saturación, retraso y estrategias frente a la sobrecarga.',
  concepts: ['lag', 'backpressure', 'throughput', 'latencia', 'streaming', 'evento'],
  guide: { section: '24. Reserva: saturación, colas y capacidad' },
  sections: {
    fundamentos: [
      { type: 'p', text: 'La diapositiva modela una **cola ideal**: en cada segundo simulado llegan λ eventos (tasa de llegada) y el consumidor procesa hasta μ eventos (capacidad de servicio). Lo que no se procesa queda **pendiente**. El modelo no tiene pérdidas, límite de memoria, contrapresión, variabilidad ni latencias reales de red o CPU: es una herramienta para razonar, no una medición de infraestructura.' },
      { type: 'flow', caption: 'Elementos del modelo', steps: ['Productor (λ)', 'Cola pendiente', 'Consumidor (μ)', 'Procesados'] },
      { type: 'formula', expression: 'Q(t+1) = max(0, Q(t) + λ − μ)', explanation: 'La cola del siguiente segundo es la actual más las llegadas menos lo servido, sin bajar de cero. El procesado en un paso no puede superar ni μ ni la suma de pendientes y nuevos. Invariante: entrada acumulada = procesados acumulados + pendientes.' },
      { type: 'h', text: 'Ejemplo exacto: 10 eventos/s de entrada y 6 eventos/s de capacidad' },
      { type: 'table', caption: 'Evolución desde cola vacía (λ = 10, μ = 6)', headers: ['Segundo', 'Entrada acumulada', 'Procesados acumulados', 'Pendientes'], rows: [
        ['1', '10', '6', '4'],
        ['2', '20', '12', '8'],
        ['3', '30', '18', '12'],
        ['4', '40', '24', '16'],
        ['5', '50', '30', '20']
      ] },
      { type: 'p', text: 'En cada segundo la cola crece λ − μ = 10 − 6 = 4 eventos, de modo que a los 3 s hay 12 pendientes: 30 recibidos = 18 procesados + 12 pendientes. El resultado coincide con la lógica del simulador, que suma las llegadas, procesa `min(capacidad, pendientes)` y deja el resto en cola.' },
      { type: 'h', text: 'Retraso (lag) y utilización' },
      { type: 'p', text: 'El **lag** es la distancia entre lo recibido y lo procesado, medido en eventos pendientes. También puede expresarse en tiempo: un evento nuevo debe esperar a que se procesen los anteriores. Con 12 pendientes y μ = 6 eventos/s, un evento recién llegado a los 3 s esperaría del orden de 12 / 6 = 2 s adicionales (en el modelo ideal).' },
      { type: 'formula', expression: 'ρ = λ / μ', explanation: 'La utilización compara la llegada con el servicio. En el ejemplo, ρ = 10 / 6 ≈ 1,67. Si ρ > 1 sostenido, la cola crece sin límite; si ρ < 1 puede estabilizarse y vaciarse tras un pico.' },
      { type: 'p', text: 'Por qué ρ ≥ 1 implica que la cola nunca disminuye, y crece si ρ > 1: si cada segundo llegan al menos tantos eventos como los que se pueden servir, la cola no puede reducirse. Con ρ > 1 el crecimiento es de (λ − μ) por segundo. Con ρ = 1 exactamente el modelo determinista no crece, pero cualquier variabilidad real (ráfagas, tiempos de servicio desiguales) hace que se acumule trabajo, y en la teoría de colas el retraso medio crece sin cota al acercarse ρ a 1 (por ejemplo, en el modelo M/M/1 el número medio en el sistema es ρ/(1 − ρ) para ρ < 1).' }
    ],
    aplicacion: [
      { type: 'h', text: 'Cómo se recupera una cola' },
      { type: 'p', text: 'Si λ baja a 4 eventos/s con μ = 6 y hay 12 pendientes, la cola disminuye 2 eventos/s: 10, 8, 6, 4, 2 y 0 en los 6 s siguientes. Una vez vacía, el procesamiento real no puede superar la nueva entrada: con λ = 4 y μ = 6 desde cola vacía se procesan 4 por segundo y no se acumulan pendientes. Un buffer sirve para absorber picos transitorios, pero no resuelve una sobrecarga sostenida.' },
      { type: 'table', caption: 'Estrategias ante λ > μ y sus compromisos', headers: ['Estrategia', 'Efecto sobre la cola', 'Compromiso'], rows: [
        ['Escalar consumidores (subir μ)', 'Reduce o elimina el crecimiento si μ ≥ λ', 'Costo; el orden y el estado compartido se complican'],
        ['Buffer acotado', 'Absorbe picos; evita agotar memoria', 'Al llenarse hay que decidir entre descartar, bloquear o rechazar'],
        ['Contrapresión (backpressure)', 'El consumidor señala al productor que reduzca o pause la emisión', 'Traslada la espera al productor; puede aumentar su latencia'],
        ['Limitar al productor (rate limiting)', 'Fija una λ máxima admisible', 'Rechaza o difiere trabajo legítimo'],
        ['Muestreo o descartes explícitos', 'Reduce la entrada efectiva', 'Pérdida de datos; solo con política declarada y medida de lo descartado']
      ] },
      { type: 'p', text: 'La **contrapresión** es una señal o mecanismo que permite controlar la producción o entrega de datos cuando el consumidor no puede mantener el ritmo; no equivale a perder datos. En sistemas reales, cada estrategia afecta a la latencia, la disponibilidad, los costos y la consistencia.' },
      { type: 'p', text: 'Ejemplo ilustrativo: un sistema de pagos recibe 10 notificaciones por segundo y un servicio las procesa a 6 por segundo. Con un buffer de 20 eventos, a los 5 s ya está lleno (20 pendientes). Desde ahí, cada segundo habría que descartar 4 eventos o detener al productor; la política no es neutral. Si los eventos son transacciones, descartar no es aceptable; si son lecturas de un sensor, un muestreo explícito podría serlo.' },
      { type: 'callout', tone: 'warning', title: 'Límites del modelo', text: 'Procesa exactamente μ por segundo y recibe exactamente λ: no hay variabilidad de llegadas ni de tiempos de servicio, ni pérdidas, ni límite de buffer, ni reintentos, ni red. Sirve para interpretar la relación entre tasas, no para dimensionar infraestructura real.' }
    ],
    repaso: [
      { type: 'question', prompt: 'Con λ = 10 eventos/s y μ = 6 eventos/s desde cola vacía, ¿cuántos pendientes hay a los 3 s y por qué?', answer: 'Hay 12. Cada segundo entran 10 y se procesan 6, de modo que la cola crece 4: 4, 8 y 12. Se verifica el invariante: 30 recibidos = 18 procesados + 12 pendientes.' },
      { type: 'question', prompt: '¿Aumentar el tamaño de la cola resuelve de forma permanente el caso λ > μ?', answer: 'No. Solo retrasa la saturación mientras la entrada sostenida supere la capacidad: con 4 eventos/s de excedente, un buffer de 20 se llena en 5 s. Hay que cambiar la relación entre entrada y servicio (más capacidad, menos entrada o contrapresión) o aceptar una política explícita de descarte o diferimiento.' },
      { type: 'question', prompt: '¿Qué es la utilización ρ = λ/μ y qué indica ρ ≥ 1?', answer: 'Es la razón entre lo que llega y lo que el sistema puede servir. Con ρ > 1 el servicio no alcanza y la cola crece (λ − μ por segundo). En ρ = 1 el modelo ideal queda en equilibrio, pero en sistemas reales la variabilidad provoca acumulación y retraso creciente; por eso se busca operar con holgura.' },
      { type: 'references', items: [
        { label: GUIA + '24. Reserva: saturación, colas y capacidad' },
        { label: 'Kleppmann, M. (2017). Designing Data-Intensive Applications. O\'Reilly, capítulo 11 (procesamiento de flujos, mensajería y contrapresión)' },
        { label: 'Akidau, T., Chernyak, S. y Lax, R. (2018). Streaming Systems. O\'Reilly' }
      ] }
    ]
  }
};

global.AcademicRegistry.define('01', { expansions });
})(typeof window !== 'undefined' ? window : globalThis);
