import { p, h, list, table, flow, callout, q, refs, formula, code, G } from './helpers.mjs';

export default {
  'introduccion': {
    kind: 'administrative',
    context: "La sesión pasa de medir la calidad de los datos a integrarlos desde varias fuentes, almacenarlos en arquitecturas analíticas y prepararlos para clasificar y agrupar. Esta diapositiva presenta el recorrido, los tiempos y lo que se espera al terminar.",
    concepts: ['integracion-datos', 'consolidacion-datos', 'federacion-datos', 'aprendizaje-supervisado', 'k-means'],
    guide: { section: G.g1 },
    sections: {
      fundamentos: [
        p("La Clase 03 respondió **¿qué tan buenos son los datos para su propósito?** La Clase 04 plantea la pregunta siguiente: **¿cómo reúno datos que viven en sistemas distintos sin contradecirme, dónde los dejo para analizarlos y qué puedo aprender de ellos con técnicas de minería de datos?** La fuente institucional define la integración como reunir los datos de la organización en un lugar, con buena calidad, sin contradicciones y disponibles, y distingue la consolidación (copiar y transformar, por ejemplo con ETL) de la federación (consultar sin mover) («Adquisición, gestión y gobernanza de datos», pp. 60–61). Después trata la fusión de datos, la agregación, los métodos de federación y los datos maestros (pp. 64–70), y presenta la minería de datos y el aprendizaje automático como usos de los datos integrados (pp. 34–36)."),
        table("Recorrido de la sesión (90 minutos en los contadores)", ['Tema', 'Minutos', 'Qué se trabaja'], [
          ['Conexión con la Clase 03', '4', 'De medir la calidad a integrar fuentes'],
          ['Integración, consolidación y federación', '8', 'Dos formas de integrar; esquema, semántica y linaje'],
          ['Joins, cardinalidad y conflictos', '15', 'Simulador de JOIN, expansión de filas, UNION frente a JOIN, claves nulas'],
          ['Arquitecturas analíticas', '12', 'Data Warehouse, Data Lake, Lakehouse, federación y virtualización; compartir, intercambiar y sincronizar'],
          ['Modelado dimensional y datos maestros', '6', 'Hechos, dimensiones, grano; fuente de verdad'],
          ['Descanso', '10', 'Pausa'],
          ['Laboratorio de integración y agregación', '15', 'Diez pasos de integración, agregación y variables sin fuga'],
          ['Clasificación supervisada', '7', 'Árbol de decisión con Gini y métricas'],
          ['Clustering con K-Means', '7', 'Distancia, centroides, inercia y elección de K'],
          ['Actividad 2.1', '4', 'Orientaciones para los pasos 6 a 8'],
          ['Cierre y recursos', '2', 'Síntesis y material de apoyo']
        ]),
        p("La sesión completa dura 120 minutos: ingreso (10), primer bloque (45), descanso (10), segundo bloque (35), contingencia (10) y cierre (10). El contador de presentación cubre contenido y pausa (90 minutos); las dos diapositivas de contingencia, al final, consumen la reserva de 10 minutos con el contador de su tema."),
        h("Resultados esperados"),
        list([
          "Distinguir integración física (consolidación) e integración lógica (federación y virtualización) y elegir según el escenario.",
          "Ejecutar joins y uniones verticales y **anticipar el número de filas** a partir de la cardinalidad, detectando la duplicación de sumas y promedios.",
          "Integrar tres fuentes heterogéneas con un procedimiento trazable que conserva los originales y registra rechazos, pendientes y conflictos.",
          "Comparar Data Warehouse, Data Lake, Lakehouse, federación y virtualización por capas, consumidores y controles de gobierno.",
          "Diseñar una estrella simple declarando el grano y la aditividad de las medidas.",
          "Agregar y derivar variables **sin fuga de información**, y aplicar K-Means y un árbol de decisión interpretando inercia, Gini y métricas de clasificación."
        ]),
        h("Cómo se trabaja"),
        list([
          "**Un caso sintético:** un operador ficticio de telecomunicaciones con tres sistemas (CRM de clientes, ERP de facturas y soporte de tickets), un catálogo de planes y promociones, y una tabla analítica de 40 clientes (28 de entrenamiento y 12 de prueba). Ningún dato es real; todas las cifras salen del mismo lote.",
          "**Fuente y rótulos:** lo que viene del libro se cita con su página («Adquisición, gestión y gobernanza de datos», pp. 60–70 para integración y federación). Lo que construyó la clase para enseñar (cardinalidad, UNION frente a JOIN, nulos, política de K-Means, Gini, fuga) se rotula **Elaboración didáctica**; la literatura externa (Lakehouse, modelado dimensional, CART, k-means, fuga) se rotula **Profundización**.",
          "**Simulaciones pedagógicas:** el simulador de JOIN, el laboratorio de integración, el comparador de arquitecturas, el laboratorio dimensional, el laboratorio de agregación, K-Means y el árbol son modelos didácticos sobre el caso; no son infraestructura real y no producen cifras universales de costo o latencia.",
          "**Actividad 2.1:** pesa el 50 % (Ruta de aprendizaje general, pp. 8–9). La clase orienta los pasos 6 a 8 (integrar, definir una estrategia y aplicar una técnica de clustering o de clasificación supervisada) sin resolverlos ni añadir criterios a la rúbrica. La fecha de entrega del 19 de enero de 2027 y la del cuestionario final (20 a 22 de enero de 2027) provienen del calendario del curso, no de los documentos institucionales."
        ]),
        callout('info', "Lo que esta clase no cubre", "Inteligencia artificial y Blockchain se desarrollan en la Clase 05 (paso 9 de la Actividad 2.1). Aquí se usan K-Means y un árbol de decisión solo como técnicas de minería de datos para interpretar datos ya integrados.")
      ],
      aplicacion: [],
      repaso: []
    }
  },

  'puente-clases': {
    kind: 'academic',
    context: "Medir la calidad (Clase 03) es la condición previa para integrar: unir fuentes sin validarlas arrastra y multiplica sus defectos. Esta diapositiva conecta lo medido con lo que la integración exige: claves comparables, semántica compatible y granularidad conocida.",
    concepts: ['calidad-datos', 'validacion-datos', 'integracion-datos', 'duplicados', 'valores-faltantes', 'registro-huerfano', 'integridad-referencial'],
    guide: { section: G.g1 },
    sections: {
      fundamentos: [
        h("De la calidad dentro de una tabla a la coherencia entre tablas"),
        p("La Clase 03 midió la calidad **dentro** de un lote: completitud, consistencia, exactitud, claves e integridad referencial. La integración plantea un problema nuevo: los defectos ya no están solo en una tabla, sino **entre** fuentes que se diseñaron por separado. El libro describe la meta como reunir los datos con buena calidad, sin contradicciones y disponibles («Adquisición, gestión y gobernanza de datos», pp. 60–61); una contradicción entre sistemas es, en el fondo, un fallo de consistencia que ninguna de las dos tablas muestra por sí sola."),
        table("Qué defecto de calidad se vuelve problema de integración (caso de la Clase 04, datos sintéticos)", ['Defecto (Clase 03)', 'Dónde aparece en el caso', 'Qué provoca al integrar'], [
          ['Duplicados (unicidad)', 'El CRM trae C07 dos veces con nombres distintos (Laura Vega y Laura Vega Ríos) y el mismo correo', 'Un JOIN por `customer_id` duplica las facturas de C07 (relación N:1 donde se esperaba 1:1)'],
          ['Valores faltantes (completitud)', 'La factura F15 llega con el valor vacío; la factura F14 llega sin cliente', 'F15 entra a la suma como faltante; F14 no puede unirse a nadie'],
          ['Integridad referencial', 'La factura F13 apunta al cliente 11, que no existe en el CRM', 'Una fila huérfana: el INNER JOIN la descarta y el RIGHT JOIN la conserva con campos vacíos'],
          ['Consistencia entre sistemas', 'C05 es «Empresa» en el CRM y «Hogar» en el ERP (tipo R)', 'Dos valores para el mismo atributo: hay que decidir cuál es la fuente de verdad'],
          ['Exactitud de la identidad', 'El ticket T07 trae un correo que no coincide con ningún cliente del CRM, con la referencia C08', 'Las dos pistas no se confirman entre sí: el ticket queda pendiente, no se asigna']
        ]),
        p("Esta tabla es **elaboración didáctica**: el caso sintético se diseñó con esos defectos sembrados. La regla de trabajo es la misma de la Clase 03: primero perfilar y medir cada fuente, después integrar y, al final, validar el resultado con conteos y sumas que se puedan reconciliar con el origen."),
        code('perfil_py', "Antes de integrar se perfilan las tres fuentes con unas pocas comprobaciones: claves duplicadas, nulos, vacíos, huérfanos y correos sin cliente. Cada hallazgo coincide con un defecto sembrado del caso y es el punto de partida del laboratorio de integración.")
      ],
      aplicacion: [
        h("Una lista de entrada para cualquier integración"),
        list([
          "**Grano de cada fuente:** ¿una fila es un cliente, una factura o un ticket? Sin esta respuesta no se puede anticipar el número de filas de un JOIN.",
          "**Clave y su estado:** ¿es única? ¿tiene nulos? ¿tiene el mismo formato en las dos fuentes (`C07` frente a `7`)?",
          "**Atributos compartidos:** ¿el mismo nombre de columna significa lo mismo (segmento del CRM frente a tipo del ERP)?",
          "**Huérfanos y pendientes:** ¿qué filas no tienen pareja y quién decide qué hacer con ellas?",
          "**Reconciliación final:** ¿la suma de la tabla integrada coincide con la suma de las filas válidas del origen?"
        ]),
        callout('tip', "Integrar no es limpiar en silencio", "Cada fila rechazada, pendiente o resuelta por una regla debe quedar en un registro con su motivo. Es el mismo principio de trazabilidad de la Clase 02 (registro de transformaciones) aplicado a varias fuentes.")
      ],
      repaso: [
        q("En el caso, la factura F13 apunta al cliente 11, que no existe en el CRM. ¿Es un problema de calidad de una tabla o de integración entre tablas?", "De integración: la fila de la factura es válida por sí sola (tiene factura, periodo y valor); el defecto aparece solo al contrastarla con el CRM. Es un registro huérfano detectado por integridad referencial entre fuentes. Decisión del caso: queda **pendiente de revisión**, no se descarta ni se le inventa un cliente."),
        q("¿Por qué conviene validar cada fuente antes de unirlas en lugar de unirlas primero y limpiar después?", "Porque la unión multiplica los defectos y los esconde: un duplicado de clave se convierte en filas repetidas y en sumas infladas, y una clave nula o inexistente desaparece en un INNER JOIN sin dejar rastro. Con cada fuente validada, el número de filas y las sumas del resultado se pueden reconciliar con lo esperado."),
        refs([
          "«Adquisición, gestión y gobernanza de datos», pp. 60–61 (integración: calidad, sin contradicciones, disponibilidad)",
          "Clase 03 de la plataforma: integridad referencial y registros huérfanos",
          "Elaboración didáctica: caso sintético de telecomunicaciones (tests/fixtures/c04/dataset.json)"
        ])
      ]
    }
  },

  'integracion-federacion': {
    kind: 'academic',
    context: "Integrar puede significar copiar los datos a un lugar común (consolidación) o dejarlos donde están y consultarlos de forma unificada (federación y virtualización). Cada camino cambia la frescura, el costo, la autonomía de las fuentes y el control de la calidad.",
    concepts: ['integracion-datos', 'consolidacion-datos', 'federacion-datos', 'virtualizacion-datos', 'fuente-heterogenea', 'etl', 'data-warehouse'],
    guide: { section: G.g2 },
    sections: {
      fundamentos: [
        h("Dos caminos para el mismo objetivo"),
        p("El libro presenta la integración como la reunión de los datos de la organización en un lugar, con buena calidad y disponibles, y nombra el Data Warehouse y el Data Lake como centros de información. La **consolidación** se logra con procesos ETL que extraen, transforman y cargan los datos en un repositorio común. La **federación** deja los datos en sus fuentes y los consulta mediante vistas unificadas o virtualizadas; es útil cuando replicar no es factible por seguridad, costo o rendimiento, y respeta la autonomía de cada sistema fuente («Adquisición, gestión y gobernanza de datos», pp. 60–61)."),
        table("Consolidación y federación frente a frente", ['Aspecto', 'Consolidación (copia)', 'Federación y virtualización (consulta sin mover)'], [
          ['Dónde viven los datos', 'En un repositorio común (Data Warehouse, Data Lake)', 'En cada sistema fuente'],
          ['Frescura', 'La del último ETL: puede estar atrasada', 'La del origen en el momento de la consulta'],
          ['Control de calidad', 'Se aplica en la carga (limpiar, deduplicar, normalizar) y queda en el repositorio', 'Se aplica en cada consulta o en reglas de la vista; las fuentes conservan sus defectos'],
          ['Historia', 'Se puede conservar (no volátil, histórico)', 'Solo lo que cada fuente conserva'],
          ['Carga sobre las fuentes', 'Concentrada en la ventana de extracción', 'En cada consulta analítica'],
          ['Autonomía de las fuentes', 'Se copian sus datos', 'Se respeta: no se replica nada'],
          ['Riesgo típico', 'Datos desactualizados y duplicación de almacenamiento', 'Rendimiento y dependencia de la disponibilidad de todas las fuentes']
        ]),
        callout('info', "Rótulo de la fuente", "Las definiciones de integración, consolidación y federación y sus ventajas provienen del libro (pp. 60–61). La tabla comparativa por aspectos es **elaboración didáctica**. **Virtualización** se usa aquí como la capa que presenta la vista unificada sin copiar los datos (el libro habla de «vistas unificadas o virtualizadas»); su detalle técnico es profundización."),
        h("ETL como mecanismo de la consolidación"),
        p("El libro describe el ETL como extraer los datos de las fuentes, limpiarlos (duplicados, inconsistencias), normalizarlos a un modelo común y cargarlos («Adquisición, gestión y gobernanza de datos», p. 62). Es el mismo proceso de la Clase 02, ahora con **varias** fuentes. La frase decisiva es «a un modelo común»: sin un esquema y una semántica compartidos, copiar tres tablas en un mismo lugar no las integra; solo las junta."),
        flow("Camino de la consolidación", ["Extraer de cada fuente (CRM, ERP, soporte)", "Limpiar y validar claves, tipos y duplicados", "Mapear al modelo común (nombres, formatos, valores)", "Cargar en el repositorio con trazabilidad", "Consultar el repositorio"]),
        flow("Camino de la federación", ["Declarar la vista unificada sobre las fuentes", "Una consulta llega a la vista", "La vista lee cada fuente en el momento", "Se combinan y mapean los resultados", "Se devuelve el resultado sin haber copiado nada"])
      ],
      aplicacion: [
        h("Una vista unificada sobre dos fuentes"),
        p("El ejemplo siguiente usa una base SQLite para mostrar la idea de una vista que no copia datos: la vista `vista_cliente` combina el CRM y el ERP, y cada consulta lee las tablas de origen en ese momento. Cuando llega la factura F99 del cliente C09, la vista la refleja de inmediato, algo que una copia consolidada solo mostraría en la siguiente carga."),
        code('vista_sql', "La vista une el CRM con las facturas del ERP (con el mapeo de formato `C09` a `9`) y agrega al grano cliente. La segunda consulta, tras insertar F99 en el ERP, muestra que la vista no necesita una nueva carga. Es un modelo mínimo: una vista de SQLite vive en una sola base y no equivale a una capa de virtualización entre sistemas reales."),
        callout('warning', "Límite del ejemplo", "Una federación real consulta sistemas distintos, con conectores, permisos y latencias propias. El ejemplo ilustra el principio (lectura en el momento de la consulta) sin simular esas condiciones; no se infiere de él ninguna cifra de rendimiento."),
        h("Cómo decidir"),
        list([
          "**Se consolida** cuando se necesita historia, calidad aplicada una vez, análisis pesados repetidos o independencia de las fuentes.",
          "**Se federa** cuando replicar es inviable (seguridad, costo, rendimiento) o cuando se necesita la versión más fresca sin mover datos.",
          "**Se combinan** con frecuencia: lo estable e histórico se consolida y lo volátil o sensible se consulta en su origen."
        ])
      ],
      repaso: [
        q("Una vista unificada (federación) devuelve hoy una factura que un Data Warehouse todavía no tiene. ¿Por qué, y qué se pierde a cambio?", "La vista lee el origen en el momento de la consulta, mientras que el Data Warehouse refleja el último ETL. Lo que se gana es frescura; lo que se pierde es el control de calidad aplicado una sola vez, la historia que cada fuente no conserva y el aislamiento: cada consulta analítica carga a los sistemas fuente y depende de que todos estén disponibles."),
        q("Se copian el CRM, el ERP y el sistema de soporte a un mismo servidor sin cambiar nada. ¿Es una integración?", "No completamente. Reunir las tablas es solo el primer paso: falta el modelo común (claves del mismo formato, nombres y valores mapeados, duplicados resueltos). Sin eso los datos conviven pero no se pueden unir de forma confiable: `7` y `C07` no coinciden y «R» no es «Hogar»."),
        refs([
          "«Adquisición, gestión y gobernanza de datos», pp. 60–61 (integración, consolidación, federación)",
          "«Adquisición, gestión y gobernanza de datos», p. 62 (ETL: extraer, limpiar, normalizar a un modelo común y cargar)",
          "Elaboración didáctica: tabla comparativa y ejemplo de vista en SQLite",
          "Profundización: virtualización de datos como capa de acceso (documentación del producto que se use)"
        ])
      ]
    }
  },

  'compatibilidad-linaje': {
    kind: 'academic',
    context: "Para unir fuentes hay que resolver tres compatibilidades: la de esquema (nombres, tipos y formatos de clave), la semántica (qué significa cada valor) y la de identidad (si dos filas hablan de la misma entidad). El linaje registra cada decisión para poder explicarla y revertirla.",
    concepts: ['compatibilidad-esquema', 'compatibilidad-semantica', 'mapeo-columnas', 'clave-integracion', 'fuente-heterogenea', 'linaje', 'trazabilidad', 'metadatos'],
    guide: { section: G.g2 },
    sections: {
      fundamentos: [
        h("Tres preguntas antes de unir"),
        table("Compatibilidades que debe resolver una integración", ['Nivel', 'Pregunta', 'Ejemplo del caso', 'Decisión'], [
          ['Esquema', '¿Las columnas y tipos se pueden comparar?', 'CRM: `customer_id` de texto («C07»). ERP: `id_cliente` numérico (7). Soporte: correo con mayúsculas y espacios', 'Mapear nombres y formatos: `id_cliente` 7 pasa a «C07»; el correo se pasa a minúsculas y sin espacios'],
          ['Semántica', '¿Un mismo valor significa lo mismo?', 'ERP `tipo` R/B frente a CRM `segmento` Hogar/Empresa', 'Tabla de equivalencias (R = Hogar, B = Empresa) y una fuente de verdad para el segmento: el CRM'],
          ['Identidad', '¿Dos filas con la misma clave son la misma entidad?', 'T07 trae un correo que no coincide con ningún cliente del CRM, con la referencia C08', 'No asumir: dejar el ticket pendiente por conflicto de identidad']
        ]),
        p("Los tres niveles son **elaboración didáctica** sobre la idea del libro de que la fusión exige claves de unión comunes (un identificador, un código, una fecha o un atributo compartido) («Adquisición, gestión y gobernanza de datos», p. 64). Un `mapeo de columnas` es la tabla que dice, por cada columna destino, de qué columna fuente sale y con qué transformación."),
        callout('warning', "Igualdad de ID no es identidad semántica", "Que dos filas tengan el mismo identificador solo dice que **pueden** hablar de la misma entidad; que tengan identificadores distintos no prueba que sean entidades distintas. Por eso el caso vincula los tickets por un atributo fuerte (el correo, «Adquisición, gestión y gobernanza de datos», p. 70) y trata como conflicto la contradicción entre el correo y la referencia del ticket."),
        h("Linaje: por qué cada decisión se registra"),
        p("El **linaje** responde de dónde viene cada valor y qué transformaciones sufrió; la **trazabilidad** permite recorrer ese camino en ambos sentidos. En la integración cada decisión (mapear, descartar un duplicado, rechazar una factura, conservar el segmento del CRM) debe quedar en un registro con la fuente, el registro afectado, la decisión y el motivo. Así, una cifra de la tabla integrada se puede explicar hasta su origen y la decisión se puede revisar si resultó equivocada. El libro insiste en la trazabilidad de las agregaciones y en que las reglas de negocio se documenten y versionen («Adquisición, gestión y gobernanza de datos», pp. 66–67).")
      ],
      aplicacion: [
        p("El fragmento siguiente muestra el primer obstáculo de esquema: la clave del ERP es numérica (y como hay un nulo, pandas la guarda como `float64`) y la del CRM es texto. El `merge` directo falla de forma explícita; el mapeo acordado la vuelve comparable y deja a la vista qué claves del ERP no existen en el CRM."),
        code('compat_py', "Primero se confirma el desajuste de tipos y se observa el error de `merge`. Después se aplica el mapeo `id_cliente` → `customer_id` con formato de dos dígitos, y se calcula la diferencia de conjuntos para encontrar los identificadores del ERP sin cliente en el CRM (aquí, C11, que corresponde a la factura F13). La factura F14 conserva un identificador nulo: se trata aparte."),
        table("Registro mínimo de linaje para una decisión de integración", ['Campo', 'Ejemplo (caso)'], [
          ['fuente', 'erp_facturas'],
          ['registro', 'F13'],
          ['decisión', 'pendiente'],
          ['motivo', 'cliente inexistente en CRM (id 11)']
        ]),
        callout('tip', "Conserva siempre los originales", "El mapeo se aplica sobre copias; las tablas de origen no se modifican. Así se puede rehacer el proceso con otra regla y comparar resultados.")
      ],
      repaso: [
        q("En el ERP el cliente 7 y en el CRM el cliente «C07» son la misma persona. ¿Qué tipo de incompatibilidad impide el JOIN y cómo se resuelve?", "Es una incompatibilidad de **esquema** (formato y tipo de la clave): 7 es un número y «C07» es un texto de otro formato. Se resuelve con una regla de mapeo explícita y documentada («C» más el número con dos dígitos), aplicada en una copia, no editando el origen."),
        q("El CRM dice que C05 es Empresa y el ERP lo marca como tipo R (Hogar). ¿Es un problema de esquema o de semántica? ¿Qué se decide?", "De **semántica**: los dos valores son legibles y comparables, pero no coinciden. Hay que decidir una fuente de verdad para el atributo. En el caso se conserva el CRM y la diferencia queda registrada como conflicto, con su decisión («se conserva CRM»), para que alguien pueda revisarla."),
        q("¿Qué diferencia hay entre linaje y trazabilidad en una integración?", "El linaje describe el origen y las transformaciones de un dato (de qué fuente salió y qué reglas se le aplicaron); la trazabilidad es la capacidad de recorrer ese camino, hacia atrás desde una cifra del resultado hasta el registro de origen y hacia adelante desde un registro hasta los lugares donde se usó. El registro de decisiones sostiene a ambos."),
        refs([
          "«Adquisición, gestión y gobernanza de datos», p. 64 (claves de unión) y p. 70 (atributo fuerte: correo)",
          "«Adquisición, gestión y gobernanza de datos», pp. 66–67 (trazabilidad de las agregaciones; reglas de negocio documentadas y versionadas)",
          "Elaboración didáctica: niveles de compatibilidad, mapeo del caso y registro de decisiones"
        ])
      ]
    }
  },

  'fusion-joins': {
    kind: 'academic',
    context: "El simulador de JOIN permite elegir un escenario, un tipo de unión y la semántica de nulos (SQL o pandas), y muestra el resultado, los conteos y la expansión de sumas. Esta ampliación explica cómo se calcula cada tipo, por qué el número de filas depende de la cardinalidad y qué controles usar en SQL y en pandas.",
    concepts: ['fusion-datos', 'clave-integracion', 'inner-join', 'left-join', 'right-join', 'full-outer-join', 'cross-join', 'cardinalidad-relacion', 'registro-huerfano'],
    guide: { section: G.g3 },
    sections: {
      fundamentos: [
        h("La fusión de datos y los tipos de unión"),
        p("La fusión de datos combina fuentes mediante claves de unión (un identificador, un código, una fecha o un atributo común); el libro describe el **Inner Join** (solo coincidencias), el **Left Join** y el **Outer Join** (todos los registros) («Adquisición, gestión y gobernanza de datos», pp. 64–65). El simulador añade **Right Join** y **Cross Join**, que son elaboración didáctica. Todos parten de la misma idea: se compara la clave de cada fila de la izquierda con la de cada fila de la derecha y se decide qué filas conservar."),
        table("Qué conserva cada tipo (L = tabla izquierda, R = tabla derecha)", ['Tipo', 'Conserva', 'Filas sin pareja'], [
          ['INNER', 'Solo los pares que coinciden', 'Se descartan las de L y las de R'],
          ['LEFT', 'Todas las filas de L; sus parejas de R si existen', 'Las de L salen con campos de R vacíos; las de R se descartan'],
          ['RIGHT', 'Todas las filas de R; sus parejas de L si existen', 'Las de R salen con campos de L vacíos; las de L se descartan'],
          ['FULL OUTER', 'Todas las filas de L y de R', 'Salen las de ambos lados con campos vacíos del otro'],
          ['CROSS', 'Todos los pares posibles (producto cartesiano)', 'No hay condición de clave: no existen filas sin pareja']
        ]),
        h("Cuántas filas devuelve cada tipo"),
        p("Sea, para cada valor de clave k, a_k el número de filas de L con esa clave y b_k el de R. Cada clave que aparece en los dos lados aporta a_k × b_k filas, porque cada fila de L se empareja con cada fila de R de su misma clave. De ahí salen las fórmulas del conteo."),
        formula("INNER = Σ a_k·b_k   |   LEFT = INNER + (L sin pareja)   |   RIGHT = INNER + (R sin pareja)   |   FULL = INNER + (L sin pareja) + (R sin pareja)   |   CROSS = |L|·|R|", "Con el escenario uno a muchos del caso: clientes (L, 4 filas: C01, C02, C03, C09) y facturas (R, 6 filas: C01 ×2, C02 ×2, C03 ×1 y C11 ×1). INNER = 1·2 + 1·2 + 1·1 = 5. L sin pareja: C09 (1). R sin pareja: la factura F13 de C11 (1). LEFT = 5 + 1 = 6, RIGHT = 5 + 1 = 6, FULL = 5 + 1 + 1 = 7, CROSS = 4·6 = 24."),
        table("Resultado del escenario uno a muchos (clientes y facturas)", ['Tipo', 'Filas', 'Suma de `valor` de las facturas en el resultado'], [
          ['INNER', '5', '551 500'],
          ['LEFT', '6', '551 500'],
          ['RIGHT', '6', '597 400'],
          ['FULL', '7', '597 400'],
          ['CROSS', '24', '2 389 600']
        ]),
        p("La suma de las seis facturas es 597 400. INNER y LEFT la reducen a 551 500 porque pierden la factura F13 (45 900), cuyo cliente no existe; RIGHT y FULL la conservan. CROSS la multiplica por cuatro (597 400 × 4 = 2 389 600) porque cada factura se repite con cada cliente: es el caso extremo de expansión de filas.")
      ],
      aplicacion: [
        h("El mismo ejercicio en SQL (SQLite) y en pandas"),
        code('j1_sql', "Se crean las dos tablas del escenario con `INSERT`, se cuentan las filas y se suma `valor` por tipo de unión, y se lista el LEFT JOIN para ver la fila de C09 con campos vacíos (`NULL`). `RIGHT JOIN` y `FULL OUTER JOIN` requieren SQLite 3.39 o posterior; la versión usada para verificar fue 3.49."),
        code('j1_pandas', "`merge` con `how` inner, left, right y outer reproduce los mismos conteos y sumas (en pandas, el FULL OUTER JOIN se llama `outer`; el producto cartesiano es `how='cross'`). Con `indicator=True` se agrega la columna `_merge`, que dice si cada fila vino de ambos lados o de uno solo: es el control más directo para encontrar huérfanos (C09 sin facturas y F13 sin cliente)."),
        h("Cómo explorar el simulador"),
        list([
          "**Anticipa antes de ejecutar:** con las fórmulas, escribe cuántas filas debe devolver cada tipo y contrasta con el simulador.",
          "**Cambia de escenario:** en el escenario uno a uno (C01, C02 y C03 coinciden; C09 y C11 no) los cuatro tipos de unión producen entre 3 y 5 filas; en el de muchos a muchos (facturas y promociones por plan) la unión **crece** y las sumas se duplican.",
          "**Cambia la semántica de nulos** en el escenario de claves nulas y observa cuándo cambia el conteo (se explica en la diapositiva de claves nulas).",
          "**Lee las dos sumas** (antes y después): si no coinciden y no esperabas pérdida de filas, hubo expansión."
        ]),
        callout('warning', "Límites del simulador", "Es una simulación pedagógica sobre tablas pequeñas del caso: no mide rendimiento, no incluye índices, ni estrategias de ejecución (hash, merge, anidado), ni el orden físico de las filas. Los conteos y las sumas son exactos para esas tablas; no se extrapolan a volúmenes reales.")
      ],
      repaso: [
        q("Con L de 4 filas y R de 6 filas, ¿cuántas filas devuelve un CROSS JOIN y cuántas un INNER JOIN con 5 pares coincidentes?", "El CROSS JOIN devuelve 4 × 6 = 24 filas (no usa clave) y el INNER JOIN, 5. La diferencia ilustra por qué olvidar la condición `ON` es peligroso: el resultado se multiplica en lugar de filtrarse."),
        q("¿Por qué LEFT y RIGHT devuelven 6 filas en el escenario uno a muchos y, sin embargo, sus sumas de `valor` son distintas?", "Los dos conservan 6 filas, pero LEFT conserva a C09 (sin facturas, valor vacío) y descarta la factura F13 (cliente inexistente), mientras que RIGHT conserva F13 y descarta a C09. La suma de `valor` de las facturas es 551 500 en LEFT (sin F13) y 597 400 en RIGHT (con F13). Igual número de filas no implica igual contenido."),
        q("¿Para qué sirve `indicator=True` en `merge`?", "Para etiquetar cada fila resultante como `both`, `left_only` o `right_only`. Permite contar y listar las filas sin pareja (huérfanos) sin reconstruir la unión, y verificar que el número de coincidencias es el esperado."),
        refs([
          "«Adquisición, gestión y gobernanza de datos», pp. 64–65 (fusión de datos: Inner, Left y Outer Join; Figura 14)",
          "Elaboración didáctica: Right y Cross Join, fórmulas de conteo y escenarios del simulador",
          "Documentación oficial de pandas (merge, join y concat) y de SQLite (SELECT y JOIN)"
        ])
      ]
    }
  }
};
