/* Clase 01 · banco de preguntas formativas (no evaluativas). Contrato: docs/fases/02/contratos.md. Fuente académica: guia-repaso.md. */
/* Clase 01 · banco de preguntas formativas. Contrato: docs/fases/02/contratos.md §2.4.
   Las situaciones son sintéticas o ilustrativas; no reproducen evaluaciones oficiales ni resuelven la Actividad 1.1. */
AcademicRegistry.define('01', { questions: [
  {
    "id": "fund-01",
    "topic": "fund",
    "slide": "dato-evidencia",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "Una tabla contiene la celda `85` sin encabezado ni documentación. ¿Qué metadatos permiten interpretarla como el cargo mensual de un cliente?",
    "options": [
      {
        "text": "Tipo numérico y número de decimales del campo",
        "feedback": "Describen la representación física del número, no su significado: un 85 entero puede ser una edad, un código o un importe."
      },
      {
        "text": "Entidad, atributo, unidad y fecha de corte",
        "feedback": "Correcto: estos elementos responden a quién se observa, qué se mide, en qué escala y cuándo es válido, y eso convierte el valor en información."
      },
      {
        "text": "Nombre del archivo y su tamaño en kilobytes",
        "feedback": "Son metadatos del contenedor, no del campo; no indican qué mide el valor ni a quién corresponde."
      },
      {
        "text": "Cantidad de filas y de columnas de la tabla",
        "feedback": "Las dimensiones describen la forma de la tabla, no el significado de una celda concreta."
      }
    ],
    "answer": 1,
    "justification": "Un dato es una observación registrada y, sin contexto, admite varios significados. Los metadatos (entidad, atributo, unidad, corte y procedencia) lo convierten en información interpretable. El valor 85 solo es un cargo mensual de un cliente, por ejemplo en USD, cuando esos elementos están declarados.",
    "concept": "metadatos"
  },
  {
    "id": "fund-02",
    "topic": "fund",
    "slide": "dato-evidencia",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "Un tablero muestra una tasa de abandono del 18 % (valor ilustrativo). ¿Qué elemento acerca más esa cifra a una evidencia utilizable en una decisión?",
    "options": [
      {
        "text": "Un gráfico más grande con los colores de la marca",
        "feedback": "La presentación mejora la lectura, pero no aporta procedencia ni método; un gráfico atractivo puede apoyar una cifra mal definida."
      },
      {
        "text": "La fecha en que se publicó el tablero para todos",
        "feedback": "La fecha de publicación es útil, pero no dice cómo se calculó la tasa ni qué población cubre."
      },
      {
        "text": "El total de registros procesados por el sistema",
        "feedback": "El volumen no basta: sin definición de unidad y método, una cifra basada en muchos registros puede responder otra pregunta."
      },
      {
        "text": "Fuente, método de cálculo y límites declarados",
        "feedback": "Correcto: la evidencia exige poder valorar de dónde viene la cifra, cómo se calculó y qué no cubre."
      }
    ],
    "answer": 3,
    "justification": "Una cifra aislada es un dato; para tratarla como evidencia hay que poder valorar su procedencia, el método que la produjo y sus límites. Volumen, fecha o formato ayudan, pero no sustituyen esa trazabilidad. Por eso el mismo número puede ser evidencia en un informe documentado y solo un dato en otro.",
    "concept": "evidencia"
  },
  {
    "id": "fund-03",
    "topic": "fund",
    "slide": "ciclo-vida",
    "difficulty": "intermedia",
    "type": "aplicacion",
    "prompt": "Un indicador de ventas resulta inexplicable porque el sistema de origen omite ciertas operaciones. Según la retroalimentación del ciclo de vida del dato, ¿qué acción es más coherente?",
    "options": [
      {
        "text": "Volver a la adquisición para revisar fuente o contrato",
        "feedback": "Correcto: si el defecto nace en el origen, se gestiona allí o en el acuerdo de adquisición, y el ciclo retroalimenta esa etapa."
      },
      {
        "text": "Ajustar el indicador en la capa analítica y cerrar el problema",
        "feedback": "Corregir aguas abajo puede servir de paliativo, pero el defecto persiste en el origen y reaparecerá en cada carga."
      },
      {
        "text": "Mover el conjunto a la etapa de disposición para dejar de usarlo",
        "feedback": "Disposición trata retención, archivo o eliminación según política; no repara una omisión de origen y oculta la evidencia."
      },
      {
        "text": "Repetir el análisis con otra herramienta hasta que coincida",
        "feedback": "Cambiar de herramienta no completa datos ausentes; buscar coincidencia sin explicar la diferencia es forzar el resultado."
      }
    ],
    "answer": 0,
    "justification": "El ciclo de vida no es lineal: un hallazgo en análisis puede obligar a regresar a la adquisición. Si la omisión está en el origen, corregirla en una capa posterior deja el defecto activo para otros consumidores. Lo coherente es revisar fuente, contrato y controles donde se produce el problema.",
    "concept": "ciclo-vida-dato"
  },
  {
    "id": "fund-04",
    "topic": "fund",
    "slide": "problema-requisitos",
    "difficulty": "intermedia",
    "type": "caso",
    "prompt": "La gerencia de una operadora ficticia pide \"un tablero de abandono\". Antes de conectar fuentes o elegir herramientas, ¿qué conviene precisar primero?",
    "options": [
      {
        "text": "La herramienta de visualización y el formato del archivo de entrega",
        "feedback": "La herramienta es una decisión posterior; elegirla primero invierte el orden problema, pregunta y dato."
      },
      {
        "text": "El volumen de almacenamiento que requerirá el histórico completo",
        "feedback": "El volumen depende de qué datos se necesiten; calcularlo antes de definir la pregunta es prematuro."
      },
      {
        "text": "Decisión, unidad de análisis, periodo y definición de abandono",
        "feedback": "Correcto: esos elementos delimitan qué dato observable se necesita y evitan construir un tablero que responda otra pregunta."
      },
      {
        "text": "El modelo predictivo que se entrenará con los datos disponibles",
        "feedback": "Un tablero descriptivo no requiere un modelo, y el modelo tampoco se define sin pregunta ni unidad de análisis."
      }
    ],
    "answer": 2,
    "justification": "La clase propone ir del problema a la pregunta y de allí al dato observable. Sin decisión, unidad y definición de abandono, cualquier fuente o herramienta puede resultar inadecuada. Los requerimientos de datos se fijan antes de la tecnología.",
    "concept": "requerimiento-datos"
  },
  {
    "id": "acq-01",
    "topic": "acq",
    "slide": "adquisicion",
    "difficulty": "basica",
    "type": "aplicacion",
    "prompt": "La tabla `facturas` tiene una fila por factura y un cliente puede tener tres. Para medir la tasa de clientes que abandonan en un periodo, ¿cuál es la unidad de análisis adecuada?",
    "options": [
      {
        "text": "Cada factura, porque es la fila disponible",
        "feedback": "Contar facturas produciría una tasa de facturas y un cliente con tres facturas pesaría tres veces."
      },
      {
        "text": "Cada transacción de pago registrada",
        "feedback": "Es una granularidad aún más fina; mezcla eventos de pago con una pregunta sobre clientes."
      },
      {
        "text": "El cliente observado en el periodo",
        "feedback": "Correcto: la unidad debe corresponder a la pregunta y las facturas deben agregarse al cliente y al periodo."
      }
    ],
    "answer": 2,
    "justification": "La granularidad de la fila no siempre coincide con la unidad de la pregunta. Si cada fila es una factura, debe agregarse al cliente y al periodo antes de calcular una tasa de clientes. De lo contrario el denominador cambia y la cifra deja de significar lo que se pretende.",
    "concept": "unidad-analisis"
  },
  {
    "id": "acq-02",
    "topic": "acq",
    "slide": "adquisicion",
    "difficulty": "intermedia",
    "type": "aplicacion",
    "prompt": "Se construye un modelo para anticipar la cancelación con corte al 1 de enero. La tabla incluye `fecha_cancelacion`, registrada en marzo. ¿Cómo debe tratarse esa columna?",
    "options": [
      {
        "text": "Excluirla de los predictores, porque no existe al momento del corte",
        "feedback": "Correcto: un predictor debe estar disponible cuando se decide; esta columna contiene el resultado y produciría fuga de información."
      },
      {
        "text": "Usarla como predictor, porque es la que mejor se asocia al abandono",
        "feedback": "Se asocia tanto porque contiene el resultado; el modelo rendiría en entrenamiento y fallaría al decidir."
      },
      {
        "text": "Conservarla si antes se imputan sus valores faltantes",
        "feedback": "Imputar no cambia que la información sea posterior al corte; el problema es temporal, no de completitud."
      },
      {
        "text": "Reemplazarla por el estado de abandono observado después del corte",
        "feedback": "Es la misma fuga con otro nombre: sigue usando información futura."
      }
    ],
    "answer": 0,
    "justification": "La fuga de información ocurre cuando un predictor incorpora datos que no estarían disponibles al decidir. `fecha_cancelacion` se registra después del corte y revela el resultado. La regla es definir el corte y excluir lo que lo supera, aunque mejore las métricas.",
    "concept": "fuga-informacion"
  },
  {
    "id": "acq-03",
    "topic": "acq",
    "slide": "adquisicion",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "Un proveedor cambia `MonthlyCharges` de USD a COP sin renombrar la columna y la validación de tipo numérico sigue aprobando todos los registros. ¿Qué control habría detectado el cambio?",
    "options": [
      {
        "text": "Aumentar la frecuencia con la que se ejecuta la validación de tipo",
        "feedback": "Validar más a menudo no cambia lo que valida: el tipo numérico seguirá siendo correcto con cualquier moneda."
      },
      {
        "text": "Comparar el número de filas recibido con el de la entrega anterior",
        "feedback": "Un conteo idéntico no prueba que los valores sean iguales ni que la unidad se conserve."
      },
      {
        "text": "Convertir los importes recibidos a USD de forma automática",
        "feedback": "Convertir sin evidencia de la unidad real puede duplicar el error o corregir lo que no estaba mal."
      },
      {
        "text": "Un contrato de datos con unidad y versión que bloquee mezclas",
        "feedback": "Correcto: la unidad es semántica y solo un contrato versionado, con regla asociada, permite detectar el cambio."
      }
    ],
    "answer": 3,
    "justification": "Una validación de tipo comprueba formato, no significado: un importe en COP es numérico igual que en USD. Un contrato de datos declara unidad, versión y responsables, y permite que un cambio incompatible se detecte antes de mezclar importes. No se debe convertir automáticamente sin evidencia de la unidad.",
    "concept": "data-contract"
  },
  {
    "id": "acq-04",
    "topic": "acq",
    "slide": "adquisicion",
    "difficulty": "avanzada",
    "type": "codigo",
    "prompt": "Una extracción incremental guarda la mayor marca `actualizado_en` leída y la siguiente ejecución usa la consulta mostrada. En la ejecución previa, tres filas compartían la marca 10:00:00 y el proceso se interrumpió tras leer solo dos; se guardó 10:00:00. ¿Qué ocurre con la tercera fila?",
    "code": {
      "language": "sql",
      "source": "SELECT id, importe, actualizado_en\nFROM ventas\nWHERE actualizado_en > '2026-12-01 10:00:00'\nORDER BY actualizado_en;"
    },
    "options": [
      {
        "text": "Se lee de nuevo junto con las dos primeras, por coincidir la marca",
        "feedback": "Eso ocurriría con `>=`; con `>` ninguna fila de esa marca vuelve a leerse."
      },
      {
        "text": "Queda omitida, porque `>` excluye todas las filas con esa marca",
        "feedback": "Correcto: la condición estricta descarta toda fila con marca 10:00:00, incluida la no leída; falta un cursor compuesto o una condición coherente."
      },
      {
        "text": "Se lee sola, porque `ORDER BY` retoma el orden donde quedó",
        "feedback": "El orden no recuerda qué filas se leyeron; solo ordena las filas que ya cumplieron el filtro."
      },
      {
        "text": "La consulta falla al comparar una marca con una constante de texto",
        "feedback": "Comparar una marca temporal con una constante es válido; no se produce error."
      }
    ],
    "answer": 1,
    "justification": "Con una marca guardada y una comparación estricta, las filas que comparten la marca máxima y no se leyeron se pierden sin aviso. Una alternativa es usar un cursor compuesto (marca e identificador) con orden estable, o aceptar relecturas y deduplicar. El ejemplo ilustra el riesgo de omisión, no un mecanismo completo de captura de cambios.",
    "concept": "extraccion-incremental"
  },
  {
    "id": "src-01",
    "topic": "src",
    "slide": "mecanismos",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "¿Cómo se clasifican una base de facturación y la consulta SQL utilizada para leerla?",
    "options": [
      {
        "text": "SQL es la fuente y la base es el mecanismo de acceso",
        "feedback": "Invierte los roles: SQL es un lenguaje de consulta y no origina los datos."
      },
      {
        "text": "Ambas son fuentes independientes que se confirman entre sí",
        "feedback": "La consulta lee la misma base; no es una fuente independiente y no aporta confirmación."
      },
      {
        "text": "La base es el formato y SQL es el destino de los datos",
        "feedback": "El formato describe la serialización (CSV, JSON) y el destino es donde se conservan o procesan los datos extraídos."
      },
      {
        "text": "La base es la fuente y SQL es el mecanismo de acceso",
        "feedback": "Correcto: la fuente genera o resguarda los datos y el mecanismo es la forma de acceder a ellos."
      }
    ],
    "answer": 3,
    "justification": "Fuente, mecanismo, formato y destino son capas distintas. La base de facturación es la fuente; SQL es el mecanismo; el resultado puede serializarse en un formato y almacenarse en un destino. Separar las capas facilita diagnosticar dónde nace un defecto.",
    "concept": "fuente-datos"
  },
  {
    "id": "src-02",
    "topic": "src",
    "slide": "mecanismos",
    "difficulty": "intermedia",
    "type": "aplicacion",
    "prompt": "Una API devuelve resultados paginados con `next_cursor`. ¿Qué práctica protege la cobertura de la extracción?",
    "options": [
      {
        "text": "Validar el esquema de la primera página y extrapolar el resto",
        "feedback": "La primera página no garantiza que las demás cumplan el esquema ni que la cobertura sea completa."
      },
      {
        "text": "Seguir el cursor hasta que el contrato indique el fin",
        "feedback": "Correcto: el cursor es opaco y el contrato indica cuándo termina; registrar el avance permite reanudar y auditar."
      },
      {
        "text": "Construir las siguientes URL incrementando un número de página",
        "feedback": "Un cursor no es un número secuencial; inventar la página siguiente puede omitir o repetir registros."
      },
      {
        "text": "Dar por completa la extracción al recibir un código 200",
        "feedback": "El 200 indica éxito de la solicitud, no que se hayan recorrido todas las páginas ni que los datos sean correctos."
      }
    ],
    "answer": 1,
    "justification": "Una API paginada exige recorrer todas las páginas autorizadas siguiendo la regla del contrato. El cursor es opaco y no debe inferirse. Un 200 certifica la solicitud, no la completitud ni la calidad del contenido.",
    "concept": "paginacion"
  },
  {
    "id": "src-03",
    "topic": "src",
    "slide": "mecanismos",
    "difficulty": "basica",
    "type": "codigo",
    "prompt": "¿Qué devuelve esta consulta SQL?",
    "code": {
      "language": "sql",
      "source": "SELECT id, importe\nFROM ventas\nWHERE fecha >= '2026-12-01';"
    },
    "options": [
      {
        "text": "Todas las columnas de las ventas posteriores a esa fecha",
        "feedback": "`SELECT id, importe` limita las columnas devueltas; no se trae la fila completa."
      },
      {
        "text": "Las columnas `id` e `importe` de las ventas anteriores a esa fecha",
        "feedback": "El operador `>=` conserva fechas iguales o posteriores; las anteriores quedan fuera."
      },
      {
        "text": "Solo `id` e `importe` de las ventas desde 2026-12-01",
        "feedback": "Correcto: `SELECT` proyecta columnas, `FROM` indica la tabla y `WHERE` filtra filas con fecha igual o posterior."
      },
      {
        "text": "La suma de los importes de las ventas desde esa fecha",
        "feedback": "Sin una función de agregación ni `GROUP BY`, la consulta devuelve filas, no un total."
      }
    ],
    "answer": 2,
    "justification": "`SELECT` elige columnas, `FROM` la tabla y `WHERE` las filas que cumplen el criterio. Esta consulta devuelve una fila por venta con solo `id` e `importe`, para fechas desde el 1 de diciembre de 2026 inclusive. Registrar la consulta y el corte hace reproducible la extracción.",
    "concept": "consulta-sql"
  },
  {
    "id": "src-04",
    "topic": "src",
    "slide": "formatos",
    "difficulty": "intermedia",
    "type": "codigo",
    "prompt": "El archivo `clientes.csv` tiene una columna `cod` con el valor `00123` en la primera fila. Se leen dos versiones, A sin parámetros y B con `dtype`. ¿Qué imprime el código y por qué?",
    "code": {
      "language": "python",
      "source": "import pandas as pd\na = pd.read_csv(\"clientes.csv\")\nb = pd.read_csv(\"clientes.csv\", dtype={\"cod\": \"string\"})\nprint(a[\"cod\"][0], b[\"cod\"][0])"
    },
    "options": [
      {
        "text": "Imprime `123 00123`: A infiere entero y pierde los ceros",
        "feedback": "Correcto: sin `dtype` pandas infiere un entero; declarar `string` preserva el identificador tal como viene."
      },
      {
        "text": "Imprime `00123 00123`: pandas siempre conserva el texto original",
        "feedback": "Pandas infiere tipos al leer; un valor con apariencia numérica se convierte en entero y pierde los ceros iniciales."
      },
      {
        "text": "Imprime `00123 123`: forzar el tipo `string` elimina los ceros",
        "feedback": "Es al revés: el tipo `string` conserva el texto; es la inferencia numérica la que pierde ceros."
      },
      {
        "text": "Falla con un error, porque `dtype` no admite el tipo `string`",
        "feedback": "El tipo `string` es válido en `dtype`; la lectura B se ejecuta sin error."
      }
    ],
    "answer": 0,
    "justification": "Un identificador con ceros significativos debe leerse como texto. La inferencia automática de pandas lo convierte en entero y destruye información, sin ninguna advertencia. Declarar `dtype` al leer es parte de un contrato de lectura reproducible.",
    "concept": "csv"
  },
  {
    "id": "quality-01",
    "topic": "quality",
    "slide": "calidad",
    "difficulty": "basica",
    "type": "aplicacion",
    "prompt": "Una transacción registra un importe de -5. ¿Cuál es el primer paso razonable?",
    "options": [
      {
        "text": "Contrastarlo con la regla de negocio y el tipo de operación",
        "feedback": "Correcto: el valor puede ser una devolución o un ajuste legítimo; el significado define si es anomalía."
      },
      {
        "text": "Eliminar el registro, porque un importe negativo siempre es un error",
        "feedback": "No siempre lo es: eliminar sin evidencia puede borrar devoluciones válidas y sesgar los totales."
      },
      {
        "text": "Convertirlo a valor absoluto para no distorsionar los totales",
        "feedback": "Cambiar el signo altera el significado: una devolución se convertiría en una venta."
      },
      {
        "text": "Reemplazarlo por la media de los importes del periodo",
        "feedback": "Imputar sin diagnóstico oculta el hecho y fabrica un valor que no se observó."
      }
    ],
    "answer": 0,
    "justification": "Una anomalía es una señal que requiere investigación, no un error demostrado. Un importe negativo puede representar una devolución según el dominio. La decisión de aceptar, corregir, aislar o rechazar depende de la regla de negocio y de la evidencia.",
    "concept": "regla-semantica"
  },
  {
    "id": "quality-02",
    "topic": "quality",
    "slide": "calidad",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "Una columna aprueba la validación de tipo numérico. ¿Qué garantiza eso?",
    "options": [
      {
        "text": "Que el valor representa correctamente el fenómeno observado",
        "feedback": "El tipo no demuestra exactitud: un número bien formado puede estar mal medido o en otra unidad."
      },
      {
        "text": "Que la fuente cubre a toda la población de interés",
        "feedback": "La cobertura se evalúa con el alcance de la fuente, no con el tipo de una columna."
      },
      {
        "text": "Que el valor cumple un formato técnico compatible con el tipo",
        "feedback": "Correcto: la validación de tipo es un control técnico de representación."
      },
      {
        "text": "Que el valor es coherente con otros campos del mismo registro",
        "feedback": "La coherencia entre campos requiere reglas semánticas; el tipo se evalúa campo por campo."
      }
    ],
    "answer": 2,
    "justification": "Los controles técnicos verifican lectura, estructura y tipos; los semánticos verifican coherencia con el dominio. Superar los primeros no demuestra exactitud, cobertura ni coherencia. Por eso la calidad por diseño combina ambos niveles.",
    "concept": "validacion-esquema"
  },
  {
    "id": "quality-03",
    "topic": "quality",
    "slide": "calidad",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "Un cliente tiene `tenure = 14` meses y cumple todas las reglas de validez (entero entre 0 y 120). El sistema de facturación indica un alta hace 5 meses. ¿Qué conclusión es válida?",
    "options": [
      {
        "text": "El valor es exacto, porque cumple todas las reglas definidas",
        "feedback": "Las reglas solo detectan lo que expresan; 14 es plausible en el dominio y aun así puede ser incorrecto."
      },
      {
        "text": "Validez no prueba exactitud; falta contrastar con la referencia",
        "feedback": "Correcto: validez comprueba el dominio, y la exactitud exige comparar con una referencia fiable como la fecha de alta."
      },
      {
        "text": "Las reglas fallaron y deben endurecerse para rechazar el valor 14",
        "feedback": "Ningún rango puede distinguir 14 de 5 sin una referencia; el problema es de contraste, no de límites."
      },
      {
        "text": "El problema es de completitud, porque faltan datos de alta en `tenure`",
        "feedback": "El campo está presente; lo que se detecta es una discrepancia con otra fuente, no un valor ausente."
      }
    ],
    "answer": 1,
    "justification": "Validez, completitud y exactitud son dimensiones distintas. Un valor puede ser válido y presente, y aun así no coincidir con la realidad. Detectarlo requiere una referencia fiable o una regla de consistencia entre campos relacionados.",
    "concept": "calidad-datos"
  },
  {
    "id": "stream-01",
    "topic": "stream",
    "slide": "batch-streaming",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "Un lote se dispara cuando acumula seis eventos. ¿Qué le ocurre al primer evento que llega?",
    "options": [
      {
        "text": "Se publica de inmediato, porque ya está disponible",
        "feedback": "Eso describe un procesamiento por evento; en un lote la publicación se retrasa hasta el disparador."
      },
      {
        "text": "Se descarta al llegar el segundo, que lo reemplaza",
        "feedback": "Un lote acumula eventos; no los reemplaza ni los descarta."
      },
      {
        "text": "Se procesa solo tras seis segundos de espera fija",
        "feedback": "El disparador es por cantidad y no por tiempo fijo; la espera real depende de cuándo llegue el sexto evento."
      },
      {
        "text": "Espera hasta que llegue el sexto evento",
        "feedback": "Correcto: el disparador por tamaño introduce una espera antes de publicar el primer evento."
      }
    ],
    "answer": 3,
    "justification": "En batch existe una espera entre la llegada de un evento y el disparo del lote. Con disparador de tamaño seis, el primer evento espera a los cinco siguientes. La duración concreta depende del ritmo de llegada.",
    "concept": "batch"
  },
  {
    "id": "stream-02",
    "topic": "stream",
    "slide": "capacidad-cola",
    "difficulty": "intermedia",
    "type": "resultados",
    "prompt": "En el modelo ideal de colas llegan 10 eventos por segundo y se procesan 6 por segundo, sin pérdidas ni pendientes iniciales. ¿Cuántos eventos pendientes hay al finalizar el quinto segundo?",
    "options": [
      {
        "text": "50 eventos",
        "feedback": "Son los eventos que llegaron en cinco segundos; no se descuentan los procesados."
      },
      {
        "text": "30 eventos",
        "feedback": "Son los eventos procesados en cinco segundos, no los pendientes."
      },
      {
        "text": "20 eventos",
        "feedback": "Correcto: cada segundo se acumula 10 - 6 = 4 y en cinco segundos son 20."
      },
      {
        "text": "4 eventos",
        "feedback": "Es la acumulación de un solo segundo; en cinco segundos se suma cinco veces."
      }
    ],
    "answer": 2,
    "justification": "El modelo actualiza la cola con Q(t+1) = max(0, Q(t) + entrada - capacidad). Con entrada sostenida mayor que la capacidad, la cola crece 4 eventos por segundo y a los 5 s acumula 20. El modelo no incluye pérdidas ni límites de memoria.",
    "concept": "lag"
  },
  {
    "id": "stream-03",
    "topic": "stream",
    "slide": "simulacion-procesamiento",
    "difficulty": "intermedia",
    "type": "resultados",
    "prompt": "En la simulación de 12 eventos, uno por segundo, con lote de 4, el primer lote se publica en `t = 4 s`. ¿Cuál es la espera media de sus cuatro eventos hasta ser publicados?",
    "options": [
      {
        "text": "1,5 s, porque (3 + 2 + 1 + 0) / 4 = 1,5",
        "feedback": "Correcto: los eventos llegados en 1, 2, 3 y 4 s esperan 3, 2, 1 y 0 s hasta la publicación en `t = 4`."
      },
      {
        "text": "3 s, porque es lo que espera el primer evento",
        "feedback": "Es la espera máxima del lote, no la media."
      },
      {
        "text": "2 s, porque es la mitad del tamaño del lote",
        "feedback": "Divide el tamaño entre 2; la fórmula correcta es (B - 1) / 2 porque el último evento no espera."
      },
      {
        "text": "0 s, porque la publicación es instantánea",
        "feedback": "La publicación es instantánea una vez disparado el lote, pero cada evento espera hasta completarlo; 0 s corresponde a streaming."
      }
    ],
    "answer": 0,
    "justification": "Para un lote de tamaño B con llegada regular de un evento por segundo, la espera media es (B - 1) / 2. Con B = 4 resulta 1,5 s y la espera máxima es 3 s. El modelo ignora transporte, cómputo y fallos reales.",
    "concept": "latencia"
  },
  {
    "id": "stream-04",
    "topic": "stream",
    "slide": "simulacion-procesamiento",
    "difficulty": "intermedia",
    "type": "resultados",
    "prompt": "En 10 s llegan 100 eventos y se publican 80, sin pérdidas ni pendientes previos. ¿Qué afirmación está respaldada por esos datos?",
    "options": [
      {
        "text": "La latencia media fue de 2 s, porque hay 20 pendientes en 10 s",
        "feedback": "La latencia requiere los tiempos individuales de llegada y publicación; un cociente de totales no la calcula."
      },
      {
        "text": "Hay 20 pendientes y se publicaron 8 eventos por segundo",
        "feedback": "Correcto: 100 - 80 = 20 pendientes, y 80 / 10 = 8 eventos por segundo publicados."
      },
      {
        "text": "El throughput fue de 10 eventos por segundo, que es la tasa de llegada",
        "feedback": "El throughput cuenta lo efectivamente publicado: 8 por segundo; 10 es la tasa de llegada."
      },
      {
        "text": "Se perdieron 20 eventos, porque no se publicaron",
        "feedback": "Sin pérdidas declaradas, los 20 son pendientes en cola, no eventos perdidos."
      }
    ],
    "answer": 1,
    "justification": "Latencia, throughput y retraso son magnitudes distintas. Con los totales se obtienen tasas (10 de llegada y 8 de publicación) y pendientes (20), pero no la latencia media. Un promedio tampoco revela las esperas extremas.",
    "concept": "throughput"
  },
  {
    "id": "stream-05",
    "topic": "stream",
    "slide": "batch-streaming",
    "difficulty": "avanzada",
    "type": "arquitectura",
    "prompt": "Un equipo reemplaza una carga nocturna por un microbatch que agrupa eventos cada 5 s. ¿Qué afirmación sobre esta arquitectura es correcta?",
    "options": [
      {
        "text": "Equivale a procesar cada evento al llegar, porque 5 s es un intervalo corto",
        "feedback": "Los eventos aún se agrupan y esperan al disparo; microbatch no es procesamiento evento a evento."
      },
      {
        "text": "Garantiza que ningún resultado se publica más de 5 s después del evento original",
        "feedback": "No hay garantía de latencia: un microbatch lento o con cola acumulada supera el intervalo."
      },
      {
        "text": "Es lo mismo que la carga nocturna, porque ambos agrupan antes de procesar",
        "feedback": "Ambos agrupan, pero la frecuencia y el tamaño del lote cambian de forma importante la espera."
      },
      {
        "text": "Reduce la espera, aunque la latencia incluye la ejecución y no está acotada por 5 s",
        "feedback": "Correcto: el intervalo limita la espera de agrupación, pero la latencia depende también de la ejecución de cada microbatch y de su costo."
      }
    ],
    "answer": 3,
    "justification": "Microbatch divide una corriente en lotes pequeños por tiempo o cantidad. Reduce la espera frente a un lote nocturno pero no equivale a streaming por evento ni garantiza una latencia. Esta depende de la frecuencia, de la ejecución y del costo de cada microbatch.",
    "concept": "microbatch"
  },
  {
    "id": "stream-06",
    "topic": "stream",
    "slide": "batch-streaming",
    "difficulty": "intermedia",
    "type": "resultados",
    "prompt": "Cuatro eventos tienen tiempo de ocurrencia y de recepción en segundos: E01 (1, 1), E02 (3, 3), E03 (6, 6), E04 (4, 8). Con ventanas fijas de 5 s, ¿cuántos eventos cuenta la ventana [0, 5) por tiempo de ocurrencia (admitiendo tardíos) y por tiempo de recepción?",
    "options": [
      {
        "text": "Por ocurrencia 2; por recepción 3",
        "feedback": "Invierte los criterios: el evento tardío E04 solo cuenta en esta ventana si se usa el tiempo de ocurrencia."
      },
      {
        "text": "Por ocurrencia 3; por recepción 2",
        "feedback": "Correcto: por ocurrencia entran E01, E02 y E04; por recepción solo E01 y E02, pues E04 se recibe en el segundo 8."
      },
      {
        "text": "Por ocurrencia 3; por recepción 3",
        "feedback": "Con tiempo de recepción E04 cae en [5, 10), porque llega en el segundo 8."
      },
      {
        "text": "Por ocurrencia 2; por recepción 2",
        "feedback": "Ocurrió en el segundo 4, así que por tiempo de ocurrencia pertenece a [0, 5) si se admiten tardíos."
      }
    ],
    "answer": 1,
    "justification": "Una ventana puede asignarse por tiempo de ocurrencia o por tiempo de recepción, y el conteo cambia cuando hay eventos tardíos o desordenados. E04 ocurre en el segundo 4 pero llega en el 8. Admitirlo o no depende de la política de eventos tardíos declarada.",
    "concept": "tiempo-evento"
  },
  {
    "id": "stream-07",
    "topic": "stream",
    "slide": "batch-streaming",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "Un consumidor suma el importe de cada evento `venta_creada`. Tras persistir T001 falla antes de confirmar el avance; al reiniciar, el evento se reentrega y el total queda inflado. ¿Qué diseño evita el efecto duplicado sin perder eventos?",
    "options": [
      {
        "text": "Desactivar las reentregas para que cada evento llegue como máximo una vez",
        "feedback": "At-most-once evita duplicados, pero admite pérdidas: un fallo dejaría eventos sin procesar."
      },
      {
        "text": "Reducir la frecuencia de los reintentos para que el duplicado sea improbable",
        "feedback": "Reintentar menos solo reduce la probabilidad; el duplicado sigue siendo posible y la pérdida también."
      },
      {
        "text": "Ordenar los eventos por fecha antes de sumarlos",
        "feedback": "El orden no distingue un evento repetido de uno nuevo; solo la identidad del evento permite reconocer una repetición."
      },
      {
        "text": "Aplicar el efecto de forma idempotente, con el identificador del evento",
        "feedback": "Correcto: si la escritura reconoce el identificador ya aplicado, la reentrega no repite el efecto y ningún evento se pierde."
      }
    ],
    "answer": 3,
    "justification": "Los sistemas de entrega pueden reenviar mensajes, por lo que persistir el efecto y confirmar el avance no son una operación atómica. La idempotencia, apoyada en la identidad del evento, hace que repetir la operación no cambie el resultado. Así se tolera la reentrega sin duplicar ni perder.",
    "concept": "idempotencia"
  },
  {
    "id": "stream-08",
    "topic": "stream",
    "slide": "batch-streaming",
    "difficulty": "basica",
    "type": "arquitectura",
    "prompt": "Una empresa necesita (a) un informe mensual de ventas y (b) una alerta sobre pagos sospechosos en pocos segundos. ¿Qué asignación de procesamiento es más coherente?",
    "options": [
      {
        "text": "(a) lotes periódicos; (b) flujo o microbatch frecuente",
        "feedback": "Correcto: el informe tolera esperar, mientras que la alerta exige menor latencia."
      },
      {
        "text": "(a) flujo continuo; (b) lote nocturno",
        "feedback": "Invierte las necesidades: el lote nocturno no cumple una alerta de segundos."
      },
      {
        "text": "(a) y (b) flujo continuo, porque streaming siempre es mejor",
        "feedback": "Streaming añade complejidad (estado, orden, reentrega) que el informe mensual no justifica."
      },
      {
        "text": "(a) y (b) lote, porque siempre cuesta menos",
        "feedback": "El costo depende de recursos y operación; además un lote no cumple la latencia exigida por la alerta."
      }
    ],
    "answer": 0,
    "justification": "La elección se basa en el servicio esperado. Un informe mensual tolera un procesamiento por lotes; una alerta de fraude exige latencias menores. Ninguna estrategia es siempre superior: cada una tiene costos y complejidades propias.",
    "concept": "streaming"
  },
  {
    "id": "store-01",
    "topic": "store",
    "slide": "almacenamiento",
    "difficulty": "basica",
    "type": "aplicacion",
    "prompt": "Se registran pagos individuales con alta frecuencia y garantías transaccionales. ¿Qué patrón de carga responde mejor?",
    "options": [
      {
        "text": "OLAP, orientado a agregar grandes históricos",
        "feedback": "OLAP sirve para consultas analíticas; no está optimizado para registrar operaciones individuales."
      },
      {
        "text": "Un repositorio de archivos planos con informes mensuales",
        "feedback": "Los archivos no ofrecen garantías transaccionales para escrituras frecuentes."
      },
      {
        "text": "OLTP, orientado a operaciones individuales",
        "feedback": "Correcto: OLTP está pensado para registrar y actualizar operaciones con integridad."
      },
      {
        "text": "Un data lake sin esquema declarado",
        "feedback": "Un lago conserva datos diversos, pero sin esquema ni transacciones no sirve para esta carga."
      }
    ],
    "answer": 2,
    "justification": "OLTP y OLAP son patrones de carga: el primero registra operaciones, el segundo agrega históricos. Para pagos individuales con integridad corresponde OLTP, aunque la decisión final depende de los requisitos. Una consulta analítica pesada sobre la base operacional podría competir por recursos.",
    "concept": "oltp"
  },
  {
    "id": "store-02",
    "topic": "store",
    "slide": "almacenamiento",
    "difficulty": "intermedia",
    "type": "conceptual",
    "prompt": "En un data lake, ¿cuál es el aporte directo de un catálogo de datos?",
    "options": [
      {
        "text": "Demuestra la exactitud de cada registro almacenado",
        "feedback": "Un catálogo describe activos; no verifica el contenido de cada registro."
      },
      {
        "text": "Corrige automáticamente los valores faltantes",
        "feedback": "La corrección de faltantes es una decisión de limpieza; el catálogo no modifica datos."
      },
      {
        "text": "Permite descubrir activos y conocer su contexto",
        "feedback": "Correcto: el catálogo apoya el descubrimiento y el gobierno de los activos."
      },
      {
        "text": "Elimina la necesidad de definir esquemas al leer",
        "feedback": "Un catálogo documenta; la interpretación al leer sigue necesitando tipos y reglas."
      }
    ],
    "answer": 2,
    "justification": "Un lago puede estar bien organizado si cuenta con catálogo, contratos y controles. El catálogo ayuda a descubrir dónde está un activo, quién lo responde y cómo se relaciona. No sustituye ni la calidad ni la definición de esquemas.",
    "concept": "data-lake"
  },
  {
    "id": "store-03",
    "topic": "store",
    "slide": "almacenamiento",
    "difficulty": "intermedia",
    "type": "arquitectura",
    "prompt": "Un equipo necesita conservar las respuestas JSON brutas de una API de facturación para reprocesarlas y, además, publicar indicadores mensuales estables para BI. ¿Qué combinación es más coherente?",
    "options": [
      {
        "text": "Lago para las respuestas brutas y warehouse para los indicadores",
        "feedback": "Correcto: el lago conserva datos diversos sin transformar y el warehouse organiza modelos analíticos de consulta recurrente."
      },
      {
        "text": "Warehouse para las respuestas brutas y lago para los indicadores",
        "feedback": "Invierte los perfiles: el warehouse espera un modelo organizado y el lago es el lugar para conservar datos brutos."
      },
      {
        "text": "Una base operacional de producción para ambas necesidades",
        "feedback": "Las consultas analíticas pesadas pueden competir con las operaciones y la base no está pensada para conservar JSON brutos."
      },
      {
        "text": "Una carpeta compartida de CSV sin catálogo ni permisos definidos",
        "feedback": "Sin catálogo ni gobierno de acceso no hay trazabilidad ni control sobre quién ve los datos."
      }
    ],
    "answer": 0,
    "justification": "Las arquitecturas se eligen por carga de trabajo, naturaleza del dato y gobierno. Un lago conserva datos brutos y diversos con catálogo y controles; un warehouse sirve consultas analíticas recurrentes sobre modelos organizados. Son categorías no excluyentes y existen soluciones híbridas.",
    "concept": "data-warehouse"
  },
  {
    "id": "store-04",
    "topic": "store",
    "slide": "consulta-prediccion",
    "difficulty": "avanzada",
    "type": "codigo",
    "prompt": "La consulta cuenta abandonos por tipo de contrato en una tabla con una fila por cliente. Resultado (ilustrativo): mensual 90 abandonos; anual 60. Los registros totales son 600 mensuales y 200 anuales. ¿Qué conclusión es correcta?",
    "code": {
      "language": "sql",
      "source": "SELECT tipo_contrato, COUNT(*) AS abandonos\nFROM clientes\nWHERE abandono = 'Yes'\nGROUP BY tipo_contrato;"
    },
    "options": [
      {
        "text": "El grupo mensual abandona más, porque acumula 90 abandonos frente a 60",
        "feedback": "Compara conteos absolutos entre grupos de distinto tamaño; la tasa exige dividir por el total de cada grupo."
      },
      {
        "text": "Ambas tasas son iguales, porque la consulta ya divide por el total",
        "feedback": "La consulta solo cuenta registros con abandono; no calcula ninguna tasa."
      },
      {
        "text": "La tasa anual es 40 %, porque aporta 60 de los 150 abandonos",
        "feedback": "Es la participación en el total de abandonos, no la tasa; la tasa usa el total de registros del grupo."
      },
      {
        "text": "El grupo anual tiene la mayor tasa: 30 % frente a 15 %",
        "feedback": "Correcto: 60 / 200 = 30 % y 90 / 600 = 15 %; el denominador cambia la comparación."
      }
    ],
    "answer": 3,
    "justification": "Un conteo no es una tasa: para obtenerla se divide por el total elegible del mismo grupo. Un grupo grande puede acumular más abandonos y tener una tasa menor que uno pequeño. Antes de agregar conviene confirmar que cada fila representa un cliente.",
    "concept": "consulta-sql"
  },
  {
    "id": "case-01",
    "topic": "case",
    "slide": "caso-telco",
    "difficulty": "basica",
    "type": "aplicacion",
    "prompt": "Antes de calcular la tasa de abandono por cliente, ¿qué debe verificarse sobre `customerID`?",
    "options": [
      {
        "text": "Que tenga la misma longitud que el nombre del cliente",
        "feedback": "La longitud no indica unidad ni unicidad; es una propiedad de formato irrelevante para el denominador."
      },
      {
        "text": "Su unicidad y qué entidad representa cada fila",
        "feedback": "Correcto: la unidad representada define el denominador y evita contar varias filas como clientes distintos."
      },
      {
        "text": "Que sea una magnitud numérica que pueda promediarse",
        "feedback": "Un identificador distingue entidades; su promedio no tiene significado de negocio."
      },
      {
        "text": "Que sea la columna con menor cantidad de valores distintos",
        "feedback": "Una clave debería tener alta cardinalidad; pocos valores distintos sugieren repeticiones."
      }
    ],
    "answer": 1,
    "justification": "Una fila puede ser un cliente, un contrato, una factura o un evento. Confirmar la clave y su granularidad antes de calcular una tasa evita denominadores incorrectos. El identificador es una clave, no una magnitud promediable.",
    "concept": "granularidad"
  },
  {
    "id": "case-02",
    "topic": "case",
    "slide": "caso-telco",
    "difficulty": "intermedia",
    "type": "caso",
    "prompt": "En una muestra se observa mayor abandono entre contratos mensuales que entre anuales. ¿Qué puede concluirse?",
    "options": [
      {
        "text": "Que el contrato mensual causa el abandono",
        "feedback": "Una asociación no demuestra causalidad; variables como antigüedad o precio pueden explicarla."
      },
      {
        "text": "Que migrar a todos los clientes a contrato anual reducirá el abandono en la misma magnitud",
        "feedback": "Confunde asociación con efecto de una intervención, que debe evaluarse con hipótesis y evidencia adicional."
      },
      {
        "text": "Que el tipo de contrato es la variable más importante del conjunto",
        "feedback": "Una comparación entre dos grupos no ordena la importancia de las variables."
      },
      {
        "text": "Que existe una diferencia observada, sin establecer causalidad por sí sola",
        "feedback": "Correcto: una asociación puede deberse a antigüedad, precio u otras variables de contexto."
      }
    ],
    "answer": 3,
    "justification": "Observar y asociar no es inferir causalidad. La diferencia entre contratos puede estar explicada por otras variables. Para decidir una intervención se necesitan hipótesis y evidencia adicional.",
    "concept": "evidencia"
  },
  {
    "id": "profile-01",
    "topic": "profile",
    "slide": "laboratorio-perfilamiento",
    "difficulty": "intermedia",
    "type": "codigo",
    "prompt": "Con la muestra sintética de seis filas, ¿qué imprime el código y qué implica para el diagnóstico de faltantes?",
    "code": {
      "language": "python",
      "source": "import pandas as pd\ndf = pd.DataFrame({\n    \"customerID\": [\"C01\", \"C02\", \"C02\", \"C03\", \"C04\", \"C02\"],\n    \"tenure\": [12, 3, 3, None, 8, 3],\n    \"MonthlyCharges\": [\"70\", \"85\", \"85\", \" \", \"abc\", \"90\"],\n    \"Churn\": [\"No\", \"Yes\", \"Yes\", \"No\", \"No\", \"Yes\"],\n})\nprint(df[\"MonthlyCharges\"].isna().sum())"
    },
    "options": [
      {
        "text": "Imprime 1: `isna()` detecta el espacio como valor faltante",
        "feedback": "`isna()` no interpreta espacios; ese 1 es el conteo de `tenure`, no de esta columna."
      },
      {
        "text": "Imprime 0: el espacio y `abc` son cadenas no nulas",
        "feedback": "Correcto: `isna()` solo reconoce NaN o None; un espacio o un texto inesperado requieren reglas adicionales."
      },
      {
        "text": "Imprime 2: cuenta los dos valores no numéricos de la columna",
        "feedback": "`isna()` no evalúa si el contenido es convertible a número; para eso se usa `to_numeric`."
      },
      {
        "text": "Imprime 0, lo que demuestra que la columna está completa y es válida",
        "feedback": "El 0 es correcto, pero la conclusión no: hay un espacio y `abc` que `isna()` no ve."
      }
    ],
    "answer": 1,
    "justification": "`isna()` reconoce los marcadores de ausencia de pandas (NaN, None), no cadenas vacías, con espacios o con texto inesperado. Por eso un conteo de nulos igual a cero no equivale a una columna completa ni válida. Se necesitan comprobaciones adicionales, como `str.strip()` y `to_numeric`.",
    "concept": "valores-faltantes"
  },
  {
    "id": "profile-02",
    "topic": "profile",
    "slide": "laboratorio-perfilamiento",
    "difficulty": "intermedia",
    "type": "codigo",
    "prompt": "En este DataFrame de seis filas, ¿qué imprimen `duplicated().sum()` y `duplicated(subset=[\"customerID\"]).sum()`?",
    "code": {
      "language": "python",
      "source": "import pandas as pd\ndf = pd.DataFrame({\n    \"customerID\": [\"C01\", \"C02\", \"C02\", \"C03\", \"C04\", \"C02\"],\n    \"MonthlyCharges\": [70, 85, 85, 60, 75, 90],\n})\nprint(df.duplicated().sum())\nprint(df.duplicated(subset=[\"customerID\"]).sum())"
    },
    "options": [
      {
        "text": "2 y 1",
        "feedback": "Invierte los resultados: comparar solo la clave detecta al menos tantas repeticiones como comparar la fila completa."
      },
      {
        "text": "1 y 1",
        "feedback": "La fila 6 repite la clave C02 aunque su importe sea 90; con `subset` también cuenta."
      },
      {
        "text": "1 y 2",
        "feedback": "Correcto: solo la fila 3 repite la fila 2 completa; las filas 3 y 6 repiten la clave C02 después de su primera aparición."
      },
      {
        "text": "0 y 3",
        "feedback": "Hay una fila exactamente repetida, y `3` sería el tamaño del grupo de C02, no sus repeticiones excedentes."
      }
    ],
    "answer": 2,
    "justification": "`duplicated()` conserva por defecto la primera ocurrencia y marca las posteriores. Sin `subset` compara la fila completa: solo la fila 3 repite a la 2. Con `subset=[\"customerID\"]` también la fila 6 se marca, aunque su importe difiera. Qué hacer con esa repetición requiere una regla de negocio.",
    "concept": "duplicados"
  },
  {
    "id": "profile-03",
    "topic": "profile",
    "slide": "carga-inspeccion",
    "difficulty": "intermedia",
    "type": "resultados",
    "prompt": "Se cargó la muestra sintética de seis filas con pandas 2.x y se ejecutó `df.info(memory_usage=False)`. ¿Qué lectura de la salida es más sólida?",
    "code": {
      "language": "text",
      "source": ">>> df.info(memory_usage=False)\n<class 'pandas.core.frame.DataFrame'>\nRangeIndex: 6 entries, 0 to 5\nData columns (total 4 columns):\n #   Column          Non-Null Count  Dtype\n---  ------          --------------  -----\n 0   customerID      6 non-null      object\n 1   tenure          5 non-null      float64\n 2   MonthlyCharges  6 non-null      object\n 3   Churn           6 non-null      object\ndtypes: float64(1), object(3)"
    },
    "options": [
      {
        "text": "`MonthlyCharges` figura completa, pero `object` sugiere texto mezclado",
        "feedback": "Correcto: seis valores no nulos no garantizan valores numéricos; `object` en un campo que debería ser numérico es una señal de alerta."
      },
      {
        "text": "`MonthlyCharges` no presenta problemas, porque sus seis valores son no nulos",
        "feedback": "El conteo no nulo no revisa el contenido; el espacio y `abc` cuentan como no nulos."
      },
      {
        "text": "`tenure` es decimal porque la antigüedad se midió en fracciones de mes",
        "feedback": "El `float64` aparece porque la columna contiene un NaN, no porque haya fracciones."
      },
      {
        "text": "Hay cinco clientes, porque `tenure` tiene cinco valores no nulos",
        "feedback": "Los no nulos de una columna no cuentan entidades; hay seis filas y la unidad debe confirmarse con la clave."
      }
    ],
    "answer": 0,
    "justification": "`info()` resume tipos y conteos no nulos, pero no valida contenido. Una columna que debería ser numérica con tipo `object` indica que se mezclaron textos. `tenure` aparece como `float64` porque contiene un NaN. Hay que interpretar la salida, no solo mostrarla.",
    "concept": "tipo-fisico-semantico"
  },
  {
    "id": "profile-04",
    "topic": "profile",
    "slide": "laboratorio-perfilamiento",
    "difficulty": "avanzada",
    "type": "resultados",
    "prompt": "La columna original tiene seis filas, entre ellas `\" \"` y `\"abc\"`. Se obtiene este resumen de la versión convertida con `to_numeric(errors=\"coerce\")`. ¿Cómo debe leerse?",
    "code": {
      "language": "text",
      "source": ">>> pd.to_numeric(df[\"MonthlyCharges\"], errors=\"coerce\").describe()\ncount     4.000000\nmean     82.500000\nstd       8.660254\nmin      70.000000\n25%      81.250000\n50%      85.000000\n75%      86.250000\nmax      90.000000\nName: MonthlyCharges, dtype: float64"
    },
    "options": [
      {
        "text": "Resume solo los cuatro valores convertibles; los otros dos son NaN",
        "feedback": "Correcto: `count` es 4 porque pandas omite los faltantes; la media 82,50 es (70 + 85 + 85 + 90) / 4."
      },
      {
        "text": "Resume cuatro clientes distintos, pues `count` cuenta entidades",
        "feedback": "`count` cuenta valores no nulos, no entidades; C02 aporta dos de ellos con el mismo valor."
      },
      {
        "text": "Trata los dos valores no convertibles como cero, y por eso la media es 82,50",
        "feedback": "Con ceros la media sería 330 / 6 = 55; 82,50 sale de excluir los faltantes."
      },
      {
        "text": "La desviación estándar es poblacional, así que no es comparable con otras muestras",
        "feedback": "Pandas usa `ddof=1`: 8,66 es la desviación muestral, raíz de 75."
      }
    ],
    "answer": 0,
    "justification": "`describe()` excluye los faltantes, de modo que sus estadísticas describen solo las observaciones evaluables. Aquí son cuatro valores: 70, 85, 85 y 90, con media 82,50 y desviación muestral 8,66. Interpretar la salida exige saber qué filas quedaron fuera y por qué.",
    "concept": "estadistica-descriptiva"
  },
  {
    "id": "profile-05",
    "topic": "profile",
    "slide": "laboratorio-perfilamiento",
    "difficulty": "avanzada",
    "type": "resultados",
    "prompt": "En la muestra sintética, `value_counts()` sobre `Churn` da No = 3 y Yes = 3 (50 % de las filas). Se confirma que debe haber una observación válida por cliente y se conserva la primera fila de cada `customerID`. ¿Qué proporción de clientes con `Churn = Yes` resulta?",
    "code": {
      "language": "python",
      "source": "import pandas as pd\ndf = pd.DataFrame({\n    \"customerID\": [\"C01\", \"C02\", \"C02\", \"C03\", \"C04\", \"C02\"],\n    \"tenure\": [12, 3, 3, None, 8, 3],\n    \"MonthlyCharges\": [\"70\", \"85\", \"85\", \" \", \"abc\", \"90\"],\n    \"Churn\": [\"No\", \"Yes\", \"Yes\", \"No\", \"No\", \"Yes\"],\n})\nunicos = df.drop_duplicates(subset=[\"customerID\"], keep=\"first\")\nprint(unicos[\"Churn\"].value_counts(normalize=True))"
    },
    "options": [
      {
        "text": "50 %, la misma de las filas originales",
        "feedback": "Es la proporción por filas; C02 aparece tres veces y todas con Yes, lo que infla el numerador."
      },
      {
        "text": "40 %, 2 de 5 clientes",
        "feedback": "Corresponde a retirar solo el duplicado exacto (cinco filas, dos Yes), que no resuelve la repetición de C02."
      },
      {
        "text": "25 %, es decir, 1 de 4 clientes",
        "feedback": "Correcto: quedan C01, C02, C03 y C04; solo C02 tiene Yes."
      },
      {
        "text": "33 %, 1 de 3 clientes",
        "feedback": "Hay cuatro identificadores distintos; omitir uno cambia el denominador sin justificación."
      }
    ],
    "answer": 2,
    "justification": "El resultado depende de la unidad y de la política. Por filas es 50 %; sin el duplicado exacto, 40 %; con una observación por cliente y C02 como único Yes, 25 %. Declarar numerador, denominador y tratamiento es parte del diagnóstico. `keep=\"first\"` no es una política universal: el orden del archivo puede ser arbitrario.",
    "concept": "unidad-analisis"
  },
  {
    "id": "profile-06",
    "topic": "profile",
    "slide": "tipos",
    "difficulty": "intermedia",
    "type": "codigo",
    "prompt": "Con la muestra sintética, ¿qué imprime este código?",
    "code": {
      "language": "python",
      "source": "import pandas as pd\ndf = pd.DataFrame({\n    \"customerID\": [\"C01\", \"C02\", \"C02\", \"C03\", \"C04\", \"C02\"],\n    \"tenure\": [12, 3, 3, None, 8, 3],\n    \"MonthlyCharges\": [\"70\", \"85\", \"85\", \" \", \"abc\", \"90\"],\n    \"Churn\": [\"No\", \"Yes\", \"Yes\", \"No\", \"No\", \"Yes\"],\n})\ns = df[\"MonthlyCharges\"]\nnumerico = pd.to_numeric(s, errors=\"coerce\")\nconversion_fallida = s.notna() & numerico.isna()\nprint(s[conversion_fallida].tolist())"
    },
    "options": [
      {
        "text": "`['abc']`: el espacio se considera nulo y no entra",
        "feedback": "El espacio es una cadena no nula; `notna()` es verdadero y por eso entra en la máscara."
      },
      {
        "text": "`[' ', 'abc']`: ambos eran no nulos y no pudieron convertirse",
        "feedback": "Correcto: la máscara combina \"no era nulo\" y \"su conversión dio NaN\", y selecciona el espacio y `abc`."
      },
      {
        "text": "`[]`: `errors=\"coerce\"` repara los valores no convertibles",
        "feedback": "`coerce` no repara: los reemplaza por NaN en la Series nueva y deja el original sin cambios."
      },
      {
        "text": "`['70', '85', '85', ' ', 'abc', '90']`: la máscara incluye todas las filas",
        "feedback": "`numerico.isna()` solo es verdadero donde la conversión falló; los valores válidos quedan fuera."
      }
    ],
    "answer": 1,
    "justification": "`pd.to_numeric(..., errors=\"coerce\")` genera una Series nueva con NaN donde no puede convertir. Cruzarla con `s.notna()` aísla los valores presentes que no son números, aquí el espacio y `abc`. El espacio podría representar ausencia y `abc` un error de formato; el diagnóstico los distingue sin modificar la tabla original.",
    "concept": "tipo-fisico-semantico"
  },
  {
    "id": "profile-07",
    "topic": "profile",
    "slide": "tipos",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "En la muestra de seis filas, `df[\"customerID\"].nunique()` devuelve 4. ¿Qué indica ese resultado?",
    "options": [
      {
        "text": "Hay cuatro clientes válidos y dos filas sobrantes por eliminar",
        "feedback": "Asume validez y una política de eliminación que el conteo no justifica."
      },
      {
        "text": "La columna no tiene valores repetidos, porque cada valor es distinto",
        "feedback": "Hay seis filas y cuatro valores distintos; C02 aparece tres veces."
      },
      {
        "text": "Cuatro filas son únicas y las otras dos tienen valores nulos",
        "feedback": "`nunique()` excluye nulos, pero aquí no hay ninguno; las repeticiones corresponden a C02."
      },
      {
        "text": "Hay cuatro identificadores distintos, sin probar cuatro clientes válidos",
        "feedback": "Correcto: la cardinalidad describe valores distintos y no valida que representen clientes reales."
      }
    ],
    "answer": 3,
    "justification": "La cardinalidad es la cantidad de valores distintos. Con seis filas y cuatro identificadores hay repeticiones de clave que deben investigarse. El resultado describe lo observado; no determina que los cuatro sean válidos ni qué fila es la correcta.",
    "concept": "cardinalidad"
  },
  {
    "id": "activity-01",
    "topic": "activity",
    "slide": "actividad",
    "difficulty": "basica",
    "type": "aplicacion",
    "prompt": "Para la Actividad 1.1, un estudiante entrega `df.info()`, una tabla de nulos y `duplicated().sum()` sin comentarios. ¿Qué falta según la orientación metodológica de la clase?",
    "options": [
      {
        "text": "Eliminar con `dropna()` los faltantes para entregar un conjunto sin nulos",
        "feedback": "Transformar antes de interpretar puede ocultar problemas; el tratamiento requiere justificación."
      },
      {
        "text": "Condensar todo el trabajo en una sola celda ejecutada",
        "feedback": "Agrupar el código no añade interpretación; la trazabilidad mejora con pasos separados y comentados."
      },
      {
        "text": "Interpretar cada salida y justificar los pasos siguientes",
        "feedback": "Correcto: un diagnóstico vale por su interpretación y su vínculo con el propósito, no por la colección de salidas."
      },
      {
        "text": "Añadir más salidas del mismo tipo, porque importa la cantidad",
        "feedback": "Más salidas sin análisis repiten el problema: la cantidad no sustituye al diagnóstico razonado."
      }
    ],
    "answer": 2,
    "justification": "La guía indica que el diagnóstico debe ser sistemático, interpretado y vinculado con el propósito analítico, no una colección de salidas. Cada hallazgo se redacta con evidencia, significado e impacto. Esta pregunta orienta el método y no resuelve la actividad calificable.",
    "concept": "data-profiling"
  },
  {
    "id": "activity-02",
    "topic": "activity",
    "slide": "actividad",
    "difficulty": "intermedia",
    "type": "conceptual",
    "prompt": "Antes de modificar el CSV de la Actividad 1.1, ¿qué secuencia de trabajo es más defendible?",
    "options": [
      {
        "text": "Conservar la entrada, diagnosticar, tratar una copia y revalidar",
        "feedback": "Correcto: separa el diagnóstico de la limpieza y deja evidencia del impacto de cada tratamiento."
      },
      {
        "text": "Eliminar primero las filas con problemas y describir después lo que quedó",
        "feedback": "Eliminar al inicio modifica la población observada y oculta el defecto que debía documentarse."
      },
      {
        "text": "Imputar los faltantes de inmediato para que las estadísticas no se distorsionen",
        "feedback": "Imputar cambia la distribución y debe registrarse; hacerlo sin diagnóstico previo es un tratamiento sin evidencia."
      },
      {
        "text": "Transformar el mismo DataFrame y documentar al final lo que se recuerde",
        "feedback": "Sin copia ni registro por paso se pierde el original y la trazabilidad."
      }
    ],
    "answer": 0,
    "justification": "El perfilamiento puede realizarse sin alterar el conjunto original. El flujo recomendado conserva la entrada, diagnostica, decide un tratamiento justificado sobre una copia y revalida comparando resultados. Los tratamientos concretos se desarrollan en la clase siguiente.",
    "concept": "data-profiling"
  },
  {
    "id": "close-01",
    "topic": "close",
    "slide": "sintesis",
    "difficulty": "intermedia",
    "type": "conceptual",
    "prompt": "En el cierre se pregunta qué evidencia hay de la calidad de los datos. Un analista responde \"el archivo cargó sin errores en pandas\". ¿Qué valoración es correcta?",
    "options": [
      {
        "text": "Es suficiente, porque una carga correcta indica que los datos son exactos",
        "feedback": "La lectura técnica no valida exactitud ni significado."
      },
      {
        "text": "Es insuficiente: no documenta tipos, nulos, duplicados ni reglas aplicadas",
        "feedback": "Correcto: cargar sin errores solo demuestra que el archivo es legible, no que su contenido sea adecuado."
      },
      {
        "text": "Es suficiente si el archivo tiene extensión `.csv` y delimitador estándar",
        "feedback": "La extensión no garantiza que el contenido cumpla el contrato esperado."
      },
      {
        "text": "Es insuficiente, porque solo vale la exactitud verificada contra la realidad",
        "feedback": "Los indicadores descriptivos sí son evidencia de calidad; lo que no deben presentarse como garantía de exactitud."
      }
    ],
    "answer": 1,
    "justification": "La evidencia de calidad se compone de tipos, reglas, nulos, repeticiones, formatos y distribución, interpretados. Distingue indicadores descriptivos de garantías de exactitud. Una lectura sin error es solo el primer paso del diagnóstico.",
    "concept": "calidad-datos"
  },
  {
    "id": "close-02",
    "topic": "close",
    "slide": "sintesis",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "Un CSV exportado desde el CRM tiene menos filas que la tabla de origen. ¿Qué verificación es más pertinente primero?",
    "options": [
      {
        "text": "Que `pd.read_csv` haya descartado filas por un fallo interno de la biblioteca",
        "feedback": "Es improbable como primera hipótesis; antes se comprueba lo que se entregó en el archivo."
      },
      {
        "text": "Que el formato CSV imponga un máximo de filas menor que el del origen",
        "feedback": "CSV no impone un límite de filas; el recorte lo introduce la exportación o la herramienta que la hace."
      },
      {
        "text": "Que el CRM sea una fuente poco confiable y deba reemplazarse",
        "feedback": "Concluir sobre la fiabilidad sin evidencia salta del síntoma a una decisión de fuente."
      },
      {
        "text": "Filtros, corte temporal y permisos de la extracción",
        "feedback": "Correcto: el defecto puede estar en la extracción, y la evidencia de adquisición permite localizarlo."
      }
    ],
    "answer": 3,
    "justification": "Fuente, mecanismo, formato y destino son capas distintas, y confundirlas dificulta el diagnóstico. Si el archivo trae menos filas que el origen, el primer sospechoso es la extracción: filtros, corte y permisos. Registrar parámetros y conteos en la adquisición permite hacer esa comprobación.",
    "concept": "trazabilidad"
  }
] });
