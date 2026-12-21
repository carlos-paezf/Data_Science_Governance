/* Clase 04 · ampliaciones de las 27 diapositivas. Contrato: docs/fases/02/contratos.md §2.3. Plan: docs/fases/03c/plan-academico.md.
   Las cifras provienen del lote sintético (tests/fixtures/c04/dataset.json y expected.json). El código se ejecutó sobre ese lote
   (Python 3.13, pandas 2.3, SQLite 3.49, scikit-learn 1.8) y las salidas de cada bloque son las reales. Rotulado: «“Adquisición, gestión y gobernanza de datos”, p. N»
   solo con páginas del plan; «Elaboración didáctica» y «Profundización» para lo demás. Simulaciones pedagógicas, sin cifras universales de costo o latencia. */
AcademicRegistry.define('04', { expansions: {
  /* ---- 1 */
  'introduccion': {
    kind: 'administrative',
    context: 'La sesión pasa de medir la calidad de los datos a integrarlos desde varias fuentes, almacenarlos en arquitecturas analíticas y prepararlos para clasificar y agrupar. Esta diapositiva presenta el recorrido, los tiempos y lo que se espera al terminar.',
    concepts: ['integracion-datos', 'consolidacion-datos', 'federacion-datos', 'aprendizaje-supervisado', 'k-means'],
    guide: { section: '01–02. De la calidad a la integración' },
    sections: {
      fundamentos: [
        { type: 'p', text: 'La Clase 03 respondió **¿qué tan buenos son los datos para su propósito?** La Clase 04 plantea la pregunta siguiente: **¿cómo reúno datos que viven en sistemas distintos sin contradecirme, dónde los dejo para analizarlos y qué puedo aprender de ellos con técnicas de minería de datos?** La fuente institucional define la integración como reunir los datos de la organización en un lugar, con buena calidad, sin contradicciones y disponibles, y distingue la consolidación (copiar y transformar, por ejemplo con ETL) de la federación (consultar sin mover) («Adquisición, gestión y gobernanza de datos», pp. 60–61). Después trata la fusión de datos, la agregación, los métodos de federación y los datos maestros (pp. 64–70), y presenta la minería de datos y el aprendizaje automático como usos de los datos integrados (pp. 34–36).' },
        { type: 'table', caption: 'Recorrido de la sesión (90 minutos en los contadores)', headers: ['Tema', 'Minutos', 'Qué se trabaja'], rows: [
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
          ] },
        { type: 'p', text: 'La sesión completa dura 120 minutos: ingreso (10), primer bloque (45), descanso (10), segundo bloque (35), contingencia (10) y cierre (10). El contador de presentación cubre contenido y pausa (90 minutos); las dos diapositivas de contingencia, al final, consumen la reserva de 10 minutos con el contador de su tema.' },
        { type: 'h', text: 'Resultados esperados' },
        { type: 'list', items: [
            'Distinguir integración física (consolidación) e integración lógica (federación y virtualización) y elegir según el escenario.',
            'Ejecutar joins y uniones verticales y **anticipar el número de filas** a partir de la cardinalidad, detectando la duplicación de sumas y promedios.',
            'Integrar tres fuentes heterogéneas con un procedimiento trazable que conserva los originales y registra rechazos, pendientes y conflictos.',
            'Comparar Data Warehouse, Data Lake, Lakehouse, federación y virtualización por capas, consumidores y controles de gobierno.',
            'Diseñar una estrella simple declarando el grano y la aditividad de las medidas.',
            'Agregar y derivar variables **sin fuga de información**, y aplicar K-Means y un árbol de decisión interpretando inercia, Gini y métricas de clasificación.'
          ] },
        { type: 'h', text: 'Cómo se trabaja' },
        { type: 'list', items: [
            '**Un caso sintético:** un operador ficticio de telecomunicaciones con tres sistemas (CRM de clientes, ERP de facturas y soporte de tickets), un catálogo de planes y promociones, y una tabla analítica de 40 clientes (28 de entrenamiento y 12 de prueba). Ningún dato es real; todas las cifras salen del mismo lote.',
            '**Fuente y rótulos:** lo que viene del libro se cita con su página («Adquisición, gestión y gobernanza de datos», pp. 60–70 para integración y federación). Lo que construyó la clase para enseñar (cardinalidad, UNION frente a JOIN, nulos, política de K-Means, Gini, fuga) se rotula **Elaboración didáctica**; la literatura externa (Lakehouse, modelado dimensional, CART, k-means, fuga) se rotula **Profundización**.',
            '**Simulaciones pedagógicas:** el simulador de JOIN, el laboratorio de integración, el comparador de arquitecturas, el laboratorio dimensional, el laboratorio de agregación, K-Means y el árbol son modelos didácticos sobre el caso; no son infraestructura real y no producen cifras universales de costo o latencia.',
            '**Actividad 2.1:** pesa el 50 % (Ruta de aprendizaje general, pp. 8–9). La clase orienta los pasos 6 a 8 (integrar, definir una estrategia y aplicar una técnica de clustering o de clasificación supervisada) sin resolverlos ni añadir criterios a la rúbrica. La fecha de entrega del 19 de enero de 2027 y la del cuestionario final (20 a 22 de enero de 2027) provienen del calendario del curso, no de los documentos institucionales.'
          ] },
        { type: 'callout', tone: 'info', title: 'Lo que esta clase no cubre', text: 'Inteligencia artificial y Blockchain se desarrollan en la Clase 05 (paso 9 de la Actividad 2.1). Aquí se usan K-Means y un árbol de decisión solo como técnicas de minería de datos para interpretar datos ya integrados.' }
      ],
      aplicacion: [],
      repaso: []
    }
  },

  /* ---- 2 */
  'puente-clases': {
    kind: 'academic',
    context: 'Medir la calidad (Clase 03) es la condición previa para integrar: unir fuentes sin validarlas arrastra y multiplica sus defectos. Esta diapositiva conecta lo medido con lo que la integración exige: claves comparables, semántica compatible y granularidad conocida.',
    concepts: ['calidad-datos', 'validacion-datos', 'integracion-datos', 'duplicados', 'valores-faltantes', 'registro-huerfano', 'integridad-referencial'],
    guide: { section: '01–02. De la calidad a la integración' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'De la calidad dentro de una tabla a la coherencia entre tablas' },
        { type: 'p', text: 'La Clase 03 midió la calidad **dentro** de un lote: completitud, consistencia, exactitud, claves e integridad referencial. La integración plantea un problema nuevo: los defectos ya no están solo en una tabla, sino **entre** fuentes que se diseñaron por separado. El libro describe la meta como reunir los datos con buena calidad, sin contradicciones y disponibles («Adquisición, gestión y gobernanza de datos», pp. 60–61); una contradicción entre sistemas es, en el fondo, un fallo de consistencia que ninguna de las dos tablas muestra por sí sola.' },
        { type: 'table', caption: 'Qué defecto de calidad se vuelve problema de integración (caso de la Clase 04, datos sintéticos)', headers: ['Defecto (Clase 03)', 'Dónde aparece en el caso', 'Qué provoca al integrar'], rows: [
            ['Duplicados (unicidad)', 'El CRM trae C07 dos veces con nombres distintos (Laura Vega y Laura Vega Ríos) y el mismo correo', 'Un JOIN por `customer_id` duplica las facturas de C07 (relación N:1 donde se esperaba 1:1)'],
            ['Valores faltantes (completitud)', 'La factura F15 llega con el valor vacío; la factura F14 llega sin cliente', 'F15 entra a la suma como faltante; F14 no puede unirse a nadie'],
            ['Integridad referencial', 'La factura F13 apunta al cliente 11, que no existe en el CRM', 'Una fila huérfana: el INNER JOIN la descarta y el RIGHT JOIN la conserva con campos vacíos'],
            ['Consistencia entre sistemas', 'C05 es «Empresa» en el CRM y «Hogar» en el ERP (tipo R)', 'Dos valores para el mismo atributo: hay que decidir cuál es la fuente de verdad'],
            ['Exactitud de la identidad', 'El ticket T07 trae un correo que no coincide con ningún cliente del CRM, con la referencia C08', 'Las dos pistas no se confirman entre sí: el ticket queda pendiente, no se asigna']
          ] },
        { type: 'p', text: 'Esta tabla es **elaboración didáctica**: el caso sintético se diseñó con esos defectos sembrados. La regla de trabajo es la misma de la Clase 03: primero perfilar y medir cada fuente, después integrar y, al final, validar el resultado con conteos y sumas que se puedan reconciliar con el origen.' },
        { type: 'code', language: 'python', source: `import json
import pandas as pd

d = json.load(open("dataset.json", encoding="utf-8"))["fuentes"]
crm, erp, sop = (pd.DataFrame(d[k]) for k in ["crm_clientes", "erp_facturas", "soporte_tickets"])

print("CRM  claves duplicadas:", crm.loc[crm.duplicated("customer_id", keep=False), "customer_id"].unique().tolist())
print("ERP  id_cliente nulos :", int(erp["id_cliente"].isna().sum()), "| valor vacío:", int((erp["valor"] == "").sum()))
ids_erp = erp["id_cliente"].dropna().astype(int).map(lambda n: f"C{n:02d}")
print("ERP  clientes huérfanos:", sorted(set(ids_erp) - set(crm["customer_id"])))
print("SOP  correos sin cliente:", sorted(set(sop["correo"].str.strip().str.lower()) - set(crm["email"])))`, explanation: 'Antes de integrar se perfilan las tres fuentes con unas pocas comprobaciones: claves duplicadas, nulos, vacíos, huérfanos y correos sin cliente. Cada hallazgo coincide con un defecto sembrado del caso y es el punto de partida del laboratorio de integración.', output: `CRM  claves duplicadas: ['C07']
ERP  id_cliente nulos : 1 | valor vacío: 1
ERP  clientes huérfanos: ['C11']
SOP  correos sin cliente: ['acano@otra.test', 'nuevo@correo.test']` }
      ],
      aplicacion: [
        { type: 'h', text: 'Una lista de entrada para cualquier integración' },
        { type: 'list', items: [
            '**Grano de cada fuente:** ¿una fila es un cliente, una factura o un ticket? Sin esta respuesta no se puede anticipar el número de filas de un JOIN.',
            '**Clave y su estado:** ¿es única? ¿tiene nulos? ¿tiene el mismo formato en las dos fuentes (`C07` frente a `7`)?',
            '**Atributos compartidos:** ¿el mismo nombre de columna significa lo mismo (segmento del CRM frente a tipo del ERP)?',
            '**Huérfanos y pendientes:** ¿qué filas no tienen pareja y quién decide qué hacer con ellas?',
            '**Reconciliación final:** ¿la suma de la tabla integrada coincide con la suma de las filas válidas del origen?'
          ] },
        { type: 'callout', tone: 'tip', title: 'Integrar no es limpiar en silencio', text: 'Cada fila rechazada, pendiente o resuelta por una regla debe quedar en un registro con su motivo. Es el mismo principio de trazabilidad de la Clase 02 (registro de transformaciones) aplicado a varias fuentes.' }
      ],
      repaso: [
        { type: 'question', prompt: 'En el caso, la factura F13 apunta al cliente 11, que no existe en el CRM. ¿Es un problema de calidad de una tabla o de integración entre tablas?', answer: 'De integración: la fila de la factura es válida por sí sola (tiene factura, periodo y valor); el defecto aparece solo al contrastarla con el CRM. Es un registro huérfano detectado por integridad referencial entre fuentes. Decisión del caso: queda **pendiente de revisión**, no se descarta ni se le inventa un cliente.' },
        { type: 'question', prompt: '¿Por qué conviene validar cada fuente antes de unirlas en lugar de unirlas primero y limpiar después?', answer: 'Porque la unión multiplica los defectos y los esconde: un duplicado de clave se convierte en filas repetidas y en sumas infladas, y una clave nula o inexistente desaparece en un INNER JOIN sin dejar rastro. Con cada fuente validada, el número de filas y las sumas del resultado se pueden reconciliar con lo esperado.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 60–61 (integración: calidad, sin contradicciones, disponibilidad)' },
            { label: 'Clase 03 de la plataforma: integridad referencial y registros huérfanos' },
            { label: 'Elaboración didáctica: caso sintético de telecomunicaciones (tests/fixtures/c04/dataset.json)' }
          ] }
      ]
    }
  },

  /* ---- 3 */
  'integracion-federacion': {
    kind: 'academic',
    context: 'Integrar puede significar copiar los datos a un lugar común (consolidación) o dejarlos donde están y consultarlos de forma unificada (federación y virtualización). Cada camino cambia la frescura, el costo, la autonomía de las fuentes y el control de la calidad.',
    concepts: ['integracion-datos', 'consolidacion-datos', 'federacion-datos', 'virtualizacion-datos', 'fuente-heterogenea', 'etl', 'data-warehouse'],
    guide: { section: '03–04. Integración, consolidación y federación' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Dos caminos para el mismo objetivo' },
        { type: 'p', text: 'El libro presenta la integración como la reunión de los datos de la organización en un lugar, con buena calidad y disponibles, y nombra el Data Warehouse y el Data Lake como centros de información. La **consolidación** se logra con procesos ETL que extraen, transforman y cargan los datos en un repositorio común. La **federación** deja los datos en sus fuentes y los consulta mediante vistas unificadas o virtualizadas; es útil cuando replicar no es factible por seguridad, costo o rendimiento, y respeta la autonomía de cada sistema fuente («Adquisición, gestión y gobernanza de datos», pp. 60–61).' },
        { type: 'table', caption: 'Consolidación y federación frente a frente', headers: ['Aspecto', 'Consolidación (copia)', 'Federación y virtualización (consulta sin mover)'], rows: [
            ['Dónde viven los datos', 'En un repositorio común (Data Warehouse, Data Lake)', 'En cada sistema fuente'],
            ['Frescura', 'La del último ETL: puede estar atrasada', 'La del origen en el momento de la consulta'],
            ['Control de calidad', 'Se aplica en la carga (limpiar, deduplicar, normalizar) y queda en el repositorio', 'Se aplica en cada consulta o en reglas de la vista; las fuentes conservan sus defectos'],
            ['Historia', 'Se puede conservar (no volátil, histórico)', 'Solo lo que cada fuente conserva'],
            ['Carga sobre las fuentes', 'Concentrada en la ventana de extracción', 'En cada consulta analítica'],
            ['Autonomía de las fuentes', 'Se copian sus datos', 'Se respeta: no se replica nada'],
            ['Riesgo típico', 'Datos desactualizados y duplicación de almacenamiento', 'Rendimiento y dependencia de la disponibilidad de todas las fuentes']
          ] },
        { type: 'callout', tone: 'info', title: 'Rótulo de la fuente', text: 'Las definiciones de integración, consolidación y federación y sus ventajas provienen del libro (pp. 60–61). La tabla comparativa por aspectos es **elaboración didáctica**. **Virtualización** se usa aquí como la capa que presenta la vista unificada sin copiar los datos (el libro habla de «vistas unificadas o virtualizadas»); su detalle técnico es profundización.' },
        { type: 'h', text: 'ETL como mecanismo de la consolidación' },
        { type: 'p', text: 'El libro describe el ETL como extraer los datos de las fuentes, limpiarlos (duplicados, inconsistencias), normalizarlos a un modelo común y cargarlos («Adquisición, gestión y gobernanza de datos», p. 62). Es el mismo proceso de la Clase 02, ahora con **varias** fuentes. La frase decisiva es «a un modelo común»: sin un esquema y una semántica compartidos, copiar tres tablas en un mismo lugar no las integra; solo las junta.' },
        { type: 'flow', caption: 'Camino de la consolidación', steps: ['Extraer de cada fuente (CRM, ERP, soporte)', 'Limpiar y validar claves, tipos y duplicados', 'Mapear al modelo común (nombres, formatos, valores)', 'Cargar en el repositorio con trazabilidad', 'Consultar el repositorio'] },
        { type: 'flow', caption: 'Camino de la federación', steps: ['Declarar la vista unificada sobre las fuentes', 'Una consulta llega a la vista', 'La vista lee cada fuente en el momento', 'Se combinan y mapean los resultados', 'Se devuelve el resultado sin haber copiado nada'] }
      ],
      aplicacion: [
        { type: 'h', text: 'Una vista unificada sobre dos fuentes' },
        { type: 'p', text: 'El ejemplo siguiente usa una base SQLite para mostrar la idea de una vista que no copia datos: la vista `vista_cliente` combina el CRM y el ERP, y cada consulta lee las tablas de origen en ese momento. Cuando llega la factura F99 del cliente C09, la vista la refleja de inmediato, algo que una copia consolidada solo mostraría en la siguiente carga.' },
        { type: 'code', language: 'sql', source: `CREATE TABLE crm_clientes (customer_id TEXT, nombre TEXT, segmento TEXT);
INSERT INTO crm_clientes VALUES ('C01','Ana Ruiz','Hogar'),('C02','Luis Peña','Empresa'),('C09','Elena Ríos','Hogar');
CREATE TABLE erp_facturas (factura TEXT, id_cliente INTEGER, valor INTEGER);
INSERT INTO erp_facturas VALUES ('F01',1,45900),('F02',1,45900),('F03',2,189900);

-- Vista unificada: no copia datos; cada consulta lee las tablas de origen en ese momento
CREATE VIEW vista_cliente AS
SELECT c.customer_id, c.nombre, c.segmento,
       COUNT(f.factura) AS n_facturas, COALESCE(SUM(f.valor), 0) AS valor_total
FROM crm_clientes c
LEFT JOIN erp_facturas f ON f.id_cliente = CAST(SUBSTR(c.customer_id, 2) AS INTEGER)
GROUP BY c.customer_id, c.nombre, c.segmento;

SELECT * FROM vista_cliente ORDER BY customer_id;

INSERT INTO erp_facturas VALUES ('F99', 9, 79900);
SELECT customer_id, n_facturas, valor_total FROM vista_cliente WHERE customer_id = 'C09';`, explanation: 'La vista une el CRM con las facturas del ERP (con el mapeo de formato `C09` a `9`) y agrega al grano cliente. La segunda consulta, tras insertar F99 en el ERP, muestra que la vista no necesita una nueva carga. Es un modelo mínimo: una vista de SQLite vive en una sola base y no equivale a una capa de virtualización entre sistemas reales.', output: `customer_id | nombre     | segmento | n_facturas | valor_total
------------+------------+----------+------------+------------
C01         | Ana Ruiz   | Hogar    | 2          | 91800
C02         | Luis Peña  | Empresa  | 1          | 189900
C09         | Elena Ríos | Hogar    | 0          | 0

customer_id | n_facturas | valor_total
------------+------------+------------
C09         | 1          | 79900` },
        { type: 'callout', tone: 'warning', title: 'Límite del ejemplo', text: 'Una federación real consulta sistemas distintos, con conectores, permisos y latencias propias. El ejemplo ilustra el principio (lectura en el momento de la consulta) sin simular esas condiciones; no se infiere de él ninguna cifra de rendimiento.' },
        { type: 'h', text: 'Cómo decidir' },
        { type: 'list', items: [
            '**Se consolida** cuando se necesita historia, calidad aplicada una vez, análisis pesados repetidos o independencia de las fuentes.',
            '**Se federa** cuando replicar es inviable (seguridad, costo, rendimiento) o cuando se necesita la versión más fresca sin mover datos.',
            '**Se combinan** con frecuencia: lo estable e histórico se consolida y lo volátil o sensible se consulta en su origen.'
          ] }
      ],
      repaso: [
        { type: 'question', prompt: 'Una vista unificada (federación) devuelve hoy una factura que un Data Warehouse todavía no tiene. ¿Por qué, y qué se pierde a cambio?', answer: 'La vista lee el origen en el momento de la consulta, mientras que el Data Warehouse refleja el último ETL. Lo que se gana es frescura; lo que se pierde es el control de calidad aplicado una sola vez, la historia que cada fuente no conserva y el aislamiento: cada consulta analítica carga a los sistemas fuente y depende de que todos estén disponibles.' },
        { type: 'question', prompt: 'Se copian el CRM, el ERP y el sistema de soporte a un mismo servidor sin cambiar nada. ¿Es una integración?', answer: 'No completamente. Reunir las tablas es solo el primer paso: falta el modelo común (claves del mismo formato, nombres y valores mapeados, duplicados resueltos). Sin eso los datos conviven pero no se pueden unir de forma confiable: `7` y `C07` no coinciden y «R» no es «Hogar».' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 60–61 (integración, consolidación, federación)' },
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 62 (ETL: extraer, limpiar, normalizar a un modelo común y cargar)' },
            { label: 'Elaboración didáctica: tabla comparativa y ejemplo de vista en SQLite' },
            { label: 'Profundización: virtualización de datos como capa de acceso (documentación del producto que se use)' }
          ] }
      ]
    }
  },

  /* ---- 4 */
  'compatibilidad-linaje': {
    kind: 'academic',
    context: 'Para unir fuentes hay que resolver tres compatibilidades: la de esquema (nombres, tipos y formatos de clave), la semántica (qué significa cada valor) y la de identidad (si dos filas hablan de la misma entidad). El linaje registra cada decisión para poder explicarla y revertirla.',
    concepts: ['compatibilidad-esquema', 'compatibilidad-semantica', 'mapeo-columnas', 'clave-integracion', 'fuente-heterogenea', 'linaje', 'trazabilidad', 'metadatos'],
    guide: { section: '03–04. Integración, consolidación y federación' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Tres preguntas antes de unir' },
        { type: 'table', caption: 'Compatibilidades que debe resolver una integración', headers: ['Nivel', 'Pregunta', 'Ejemplo del caso', 'Decisión'], rows: [
            ['Esquema', '¿Las columnas y tipos se pueden comparar?', 'CRM: `customer_id` de texto («C07»). ERP: `id_cliente` numérico (7). Soporte: correo con mayúsculas y espacios', 'Mapear nombres y formatos: `id_cliente` 7 pasa a «C07»; el correo se pasa a minúsculas y sin espacios'],
            ['Semántica', '¿Un mismo valor significa lo mismo?', 'ERP `tipo` R/B frente a CRM `segmento` Hogar/Empresa', 'Tabla de equivalencias (R = Hogar, B = Empresa) y una fuente de verdad para el segmento: el CRM'],
            ['Identidad', '¿Dos filas con la misma clave son la misma entidad?', 'T07 trae un correo que no coincide con ningún cliente del CRM, con la referencia C08', 'No asumir: dejar el ticket pendiente por conflicto de identidad']
          ] },
        { type: 'p', text: 'Los tres niveles son **elaboración didáctica** sobre la idea del libro de que la fusión exige claves de unión comunes (un identificador, un código, una fecha o un atributo compartido) («Adquisición, gestión y gobernanza de datos», p. 64). Un `mapeo de columnas` es la tabla que dice, por cada columna destino, de qué columna fuente sale y con qué transformación.' },
        { type: 'callout', tone: 'warning', title: 'Igualdad de ID no es identidad semántica', text: 'Que dos filas tengan el mismo identificador solo dice que **pueden** hablar de la misma entidad; que tengan identificadores distintos no prueba que sean entidades distintas. Por eso el caso vincula los tickets por un atributo fuerte (el correo, «Adquisición, gestión y gobernanza de datos», p. 70) y trata como conflicto la contradicción entre el correo y la referencia del ticket.' },
        { type: 'h', text: 'Linaje: por qué cada decisión se registra' },
        { type: 'p', text: 'El **linaje** responde de dónde viene cada valor y qué transformaciones sufrió; la **trazabilidad** permite recorrer ese camino en ambos sentidos. En la integración cada decisión (mapear, descartar un duplicado, rechazar una factura, conservar el segmento del CRM) debe quedar en un registro con la fuente, el registro afectado, la decisión y el motivo. Así, una cifra de la tabla integrada se puede explicar hasta su origen y la decisión se puede revisar si resultó equivocada. El libro insiste en la trazabilidad de las agregaciones y en que las reglas de negocio se documenten y versionen («Adquisición, gestión y gobernanza de datos», pp. 66–67).' }
      ],
      aplicacion: [
        { type: 'p', text: 'El fragmento siguiente muestra el primer obstáculo de esquema: la clave del ERP es numérica (y como hay un nulo, pandas la guarda como `float64`) y la del CRM es texto. El `merge` directo falla de forma explícita; el mapeo acordado la vuelve comparable y deja a la vista qué claves del ERP no existen en el CRM.' },
        { type: 'code', language: 'python', source: `import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
crm = pd.DataFrame(datos["fuentes"]["crm_clientes"])
erp = pd.DataFrame(datos["fuentes"]["erp_facturas"])

print(crm["customer_id"].dtype, erp["id_cliente"].dtype)       # clave de texto frente a clave numérica
try:
    erp.merge(crm, left_on="id_cliente", right_on="customer_id")
except ValueError as e:
    print("merge directo ->", str(e)[:78], "...")

# Mapeo de columnas y de formato acordado: id_cliente 7 -> "C07"
erp["customer_id"] = erp["id_cliente"].map(lambda n: None if pd.isna(n) else f"C{int(n):02d}")
print(erp[["factura", "id_cliente", "customer_id"]].iloc[[0, 12, 13]].to_string(index=False))
print("ids ERP sin cliente en CRM:", sorted(set(erp["customer_id"].dropna()) - set(crm["customer_id"])))`, explanation: 'Primero se confirma el desajuste de tipos y se observa el error de `merge`. Después se aplica el mapeo `id_cliente` → `customer_id` con formato de dos dígitos, y se calcula la diferencia de conjuntos para encontrar los identificadores del ERP sin cliente en el CRM (aquí, C11, que corresponde a la factura F13). La factura F14 conserva un identificador nulo: se trata aparte.', output: `object float64
merge directo -> You are trying to merge on float64 and object columns for key 'id_cliente'. If ...
factura  id_cliente customer_id
    F01         1.0         C01
    F13        11.0         C11
    F14         NaN        None
ids ERP sin cliente en CRM: ['C11']` },
        { type: 'table', caption: 'Registro mínimo de linaje para una decisión de integración', headers: ['Campo', 'Ejemplo (caso)'], rows: [
            ['fuente', 'erp_facturas'],
            ['registro', 'F13'],
            ['decisión', 'pendiente'],
            ['motivo', 'cliente inexistente en CRM (id 11)']
          ] },
        { type: 'callout', tone: 'tip', title: 'Conserva siempre los originales', text: 'El mapeo se aplica sobre copias; las tablas de origen no se modifican. Así se puede rehacer el proceso con otra regla y comparar resultados.' }
      ],
      repaso: [
        { type: 'question', prompt: 'En el ERP el cliente 7 y en el CRM el cliente «C07» son la misma persona. ¿Qué tipo de incompatibilidad impide el JOIN y cómo se resuelve?', answer: 'Es una incompatibilidad de **esquema** (formato y tipo de la clave): 7 es un número y «C07» es un texto de otro formato. Se resuelve con una regla de mapeo explícita y documentada («C» más el número con dos dígitos), aplicada en una copia, no editando el origen.' },
        { type: 'question', prompt: 'El CRM dice que C05 es Empresa y el ERP lo marca como tipo R (Hogar). ¿Es un problema de esquema o de semántica? ¿Qué se decide?', answer: 'De **semántica**: los dos valores son legibles y comparables, pero no coinciden. Hay que decidir una fuente de verdad para el atributo. En el caso se conserva el CRM y la diferencia queda registrada como conflicto, con su decisión («se conserva CRM»), para que alguien pueda revisarla.' },
        { type: 'question', prompt: '¿Qué diferencia hay entre linaje y trazabilidad en una integración?', answer: 'El linaje describe el origen y las transformaciones de un dato (de qué fuente salió y qué reglas se le aplicaron); la trazabilidad es la capacidad de recorrer ese camino, hacia atrás desde una cifra del resultado hasta el registro de origen y hacia adelante desde un registro hasta los lugares donde se usó. El registro de decisiones sostiene a ambos.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 64 (claves de unión) y p. 70 (atributo fuerte: correo)' },
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 66–67 (trazabilidad de las agregaciones; reglas de negocio documentadas y versionadas)' },
            { label: 'Elaboración didáctica: niveles de compatibilidad, mapeo del caso y registro de decisiones' }
          ] }
      ]
    }
  },

  /* ---- 5 */
  'fusion-joins': {
    kind: 'academic',
    context: 'El simulador de JOIN permite elegir un escenario, un tipo de unión y la semántica de nulos (SQL o pandas), y muestra el resultado, los conteos y la expansión de sumas. Esta ampliación explica cómo se calcula cada tipo, por qué el número de filas depende de la cardinalidad y qué controles usar en SQL y en pandas.',
    concepts: ['fusion-datos', 'clave-integracion', 'inner-join', 'left-join', 'right-join', 'full-outer-join', 'cross-join', 'cardinalidad-relacion', 'registro-huerfano'],
    guide: { section: '05–08. Joins, cardinalidad y conflictos' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'La fusión de datos y los tipos de unión' },
        { type: 'p', text: 'La fusión de datos combina fuentes mediante claves de unión (un identificador, un código, una fecha o un atributo común); el libro describe el **Inner Join** (solo coincidencias), el **Left Join** y el **Outer Join** (todos los registros) («Adquisición, gestión y gobernanza de datos», pp. 64–65). El simulador añade **Right Join** y **Cross Join**, que son elaboración didáctica. Todos parten de la misma idea: se compara la clave de cada fila de la izquierda con la de cada fila de la derecha y se decide qué filas conservar.' },
        { type: 'table', caption: 'Qué conserva cada tipo (L = tabla izquierda, R = tabla derecha)', headers: ['Tipo', 'Conserva', 'Filas sin pareja'], rows: [
            ['INNER', 'Solo los pares que coinciden', 'Se descartan las de L y las de R'],
            ['LEFT', 'Todas las filas de L; sus parejas de R si existen', 'Las de L salen con campos de R vacíos; las de R se descartan'],
            ['RIGHT', 'Todas las filas de R; sus parejas de L si existen', 'Las de R salen con campos de L vacíos; las de L se descartan'],
            ['FULL OUTER', 'Todas las filas de L y de R', 'Salen las de ambos lados con campos vacíos del otro'],
            ['CROSS', 'Todos los pares posibles (producto cartesiano)', 'No hay condición de clave: no existen filas sin pareja']
          ] },
        { type: 'h', text: 'Cuántas filas devuelve cada tipo' },
        { type: 'p', text: 'Sea, para cada valor de clave k, a_k el número de filas de L con esa clave y b_k el de R. Cada clave que aparece en los dos lados aporta a_k × b_k filas, porque cada fila de L se empareja con cada fila de R de su misma clave. De ahí salen las fórmulas del conteo.' },
        { type: 'formula', expression: 'INNER = Σ a_k·b_k   |   LEFT = INNER + (L sin pareja)   |   RIGHT = INNER + (R sin pareja)   |   FULL = INNER + (L sin pareja) + (R sin pareja)   |   CROSS = |L|·|R|', explanation: 'Con el escenario uno a muchos del caso: clientes (L, 4 filas: C01, C02, C03, C09) y facturas (R, 6 filas: C01 ×2, C02 ×2, C03 ×1 y C11 ×1). INNER = 1·2 + 1·2 + 1·1 = 5. L sin pareja: C09 (1). R sin pareja: la factura F13 de C11 (1). LEFT = 5 + 1 = 6, RIGHT = 5 + 1 = 6, FULL = 5 + 1 + 1 = 7, CROSS = 4·6 = 24.' },
        { type: 'table', caption: 'Resultado del escenario uno a muchos (clientes y facturas)', headers: ['Tipo', 'Filas', 'Suma de `valor` de las facturas en el resultado'], rows: [
            ['INNER', '5', '551 500'],
            ['LEFT', '6', '551 500'],
            ['RIGHT', '6', '597 400'],
            ['FULL', '7', '597 400'],
            ['CROSS', '24', '2 389 600']
          ] },
        { type: 'p', text: 'La suma de las seis facturas es 597 400. INNER y LEFT la reducen a 551 500 porque pierden la factura F13 (45 900), cuyo cliente no existe; RIGHT y FULL la conservan. CROSS la multiplica por cuatro (597 400 × 4 = 2 389 600) porque cada factura se repite con cada cliente: es el caso extremo de expansión de filas.' }
      ],
      aplicacion: [
        { type: 'h', text: 'El mismo ejercicio en SQL (SQLite) y en pandas' },
        { type: 'code', language: 'sql', source: `CREATE TABLE clientes (cliente TEXT, segmento TEXT);
INSERT INTO clientes VALUES ('C01','Hogar'),('C02','Empresa'),('C03','Hogar'),('C09','Hogar');
CREATE TABLE facturas (factura TEXT, cliente TEXT, valor INTEGER);
INSERT INTO facturas VALUES ('F01','C01',45900),('F02','C01',45900),('F03','C02',189900),
  ('F04','C02',189900),('F05','C03',79900),('F13','C11',45900);

SELECT 'inner' AS tipo, COUNT(*) AS filas, SUM(f.valor) AS suma_valor
FROM clientes c INNER JOIN facturas f ON f.cliente = c.cliente
UNION ALL
SELECT 'left', COUNT(*), SUM(f.valor)
FROM clientes c LEFT JOIN facturas f ON f.cliente = c.cliente
UNION ALL
SELECT 'right', COUNT(*), SUM(f.valor)
FROM clientes c RIGHT JOIN facturas f ON f.cliente = c.cliente
UNION ALL
SELECT 'full', COUNT(*), SUM(f.valor)
FROM clientes c FULL OUTER JOIN facturas f ON f.cliente = c.cliente
UNION ALL
SELECT 'cross', COUNT(*), SUM(f.valor)
FROM clientes c CROSS JOIN facturas f;

SELECT c.cliente, c.segmento, f.factura, f.valor
FROM clientes c LEFT JOIN facturas f ON f.cliente = c.cliente
ORDER BY c.cliente, f.factura;`, explanation: 'Se crean las dos tablas del escenario con `INSERT`, se cuentan las filas y se suma `valor` por tipo de unión, y se lista el LEFT JOIN para ver la fila de C09 con campos vacíos (`NULL`). `RIGHT JOIN` y `FULL OUTER JOIN` requieren SQLite 3.39 o posterior; la versión usada para verificar fue 3.49.', output: `tipo  | filas | suma_valor
------+-------+-----------
inner | 5     | 551500
left  | 6     | 551500
right | 6     | 597400
full  | 7     | 597400
cross | 24    | 2389600

cliente | segmento | factura | valor
--------+----------+---------+-------
C01     | Hogar    | F01     | 45900
C01     | Hogar    | F02     | 45900
C02     | Empresa  | F03     | 189900
C02     | Empresa  | F04     | 189900
C03     | Hogar    | F05     | 79900
C09     | Hogar    | NULL    | NULL` },
        { type: 'code', language: 'python', source: `import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
esc = datos["join_escenarios"]["uno_a_muchos"]
clientes = pd.DataFrame(esc["izquierda"]["filas"])   # grano: cliente (4 filas)
facturas = pd.DataFrame(esc["derecha"]["filas"])     # grano: factura (6 filas)

for how in ["inner", "left", "right", "outer"]:
    m = clientes.merge(facturas, on="cliente", how=how)
    print(f"{how:<6} filas={len(m)}  suma_valor={int(m['valor'].sum())}")

cruz = clientes.merge(facturas, how="cross", suffixes=("_cli", "_fac"))
print(f"cross  filas={len(cruz)}")

# Qué filas no encontraron pareja: indicator=True agrega la columna _merge
m = clientes.merge(facturas, on="cliente", how="outer", indicator=True)
print(m[m["_merge"] != "both"][["cliente", "factura", "_merge"]].to_string(index=False))`, explanation: '`merge` con `how` inner, left, right y outer reproduce los mismos conteos y sumas (en pandas, el FULL OUTER JOIN se llama `outer`; el producto cartesiano es `how=\'cross\'`). Con `indicator=True` se agrega la columna `_merge`, que dice si cada fila vino de ambos lados o de uno solo: es el control más directo para encontrar huérfanos (C09 sin facturas y F13 sin cliente).', output: `inner  filas=5  suma_valor=551500
left   filas=6  suma_valor=551500
right  filas=6  suma_valor=597400
outer  filas=7  suma_valor=597400
cross  filas=24
cliente factura     _merge
    C09     NaN  left_only
    C11     F13 right_only` },
        { type: 'h', text: 'Cómo explorar el simulador' },
        { type: 'list', items: [
            '**Anticipa antes de ejecutar:** con las fórmulas, escribe cuántas filas debe devolver cada tipo y contrasta con el simulador.',
            '**Cambia de escenario:** en el escenario uno a uno (C01, C02 y C03 coinciden; C09 y C11 no) los cuatro tipos de unión producen entre 3 y 5 filas; en el de muchos a muchos (facturas y promociones por plan) la unión **crece** y las sumas se duplican.',
            '**Cambia la semántica de nulos** en el escenario de claves nulas y observa cuándo cambia el conteo (se explica en la diapositiva de claves nulas).',
            '**Lee las dos sumas** (antes y después): si no coinciden y no esperabas pérdida de filas, hubo expansión.'
          ] },
        { type: 'callout', tone: 'warning', title: 'Límites del simulador', text: 'Es una simulación pedagógica sobre tablas pequeñas del caso: no mide rendimiento, no incluye índices, ni estrategias de ejecución (hash, merge, anidado), ni el orden físico de las filas. Los conteos y las sumas son exactos para esas tablas; no se extrapolan a volúmenes reales.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Con L de 4 filas y R de 6 filas, ¿cuántas filas devuelve un CROSS JOIN y cuántas un INNER JOIN con 5 pares coincidentes?', answer: 'El CROSS JOIN devuelve 4 × 6 = 24 filas (no usa clave) y el INNER JOIN, 5. La diferencia ilustra por qué olvidar la condición `ON` es peligroso: el resultado se multiplica en lugar de filtrarse.' },
        { type: 'question', prompt: '¿Por qué LEFT y RIGHT devuelven 6 filas en el escenario uno a muchos y, sin embargo, sus sumas de `valor` son distintas?', answer: 'Los dos conservan 6 filas, pero LEFT conserva a C09 (sin facturas, valor vacío) y descarta la factura F13 (cliente inexistente), mientras que RIGHT conserva F13 y descarta a C09. La suma de `valor` de las facturas es 551 500 en LEFT (sin F13) y 597 400 en RIGHT (con F13). Igual número de filas no implica igual contenido.' },
        { type: 'question', prompt: '¿Para qué sirve `indicator=True` en `merge`?', answer: 'Para etiquetar cada fila resultante como `both`, `left_only` o `right_only`. Permite contar y listar las filas sin pareja (huérfanos) sin reconstruir la unión, y verificar que el número de coincidencias es el esperado.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 64–65 (fusión de datos: Inner, Left y Outer Join; Figura 14)' },
            { label: 'Elaboración didáctica: Right y Cross Join, fórmulas de conteo y escenarios del simulador' },
            { label: 'Documentación oficial de pandas (merge, join y concat) y de SQLite (SELECT y JOIN)' }
          ] }
      ]
    }
  },

  /* ---- 6 */
  'cardinalidad': {
    kind: 'academic',
    context: 'La cardinalidad de la relación entre las dos tablas (1:1, 1:N, N:1, N:M) determina cuántas filas devuelve un JOIN y qué pasa con las sumas y los promedios. Esta ampliación enseña a anticipar el resultado antes de ejecutar la unión y a detectar la expansión de filas.',
    concepts: ['cardinalidad', 'cardinalidad-relacion', 'expansion-filas', 'duplicacion-metricas', 'granularidad', 'clave-primaria', 'clave-foranea', 'duplicados'],
    guide: { section: '05–08. Joins, cardinalidad y conflictos' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Qué mide la cardinalidad y por qué manda sobre el resultado' },
        { type: 'p', text: 'La cardinalidad de una relación indica cuántas filas de una tabla pueden corresponder a una fila de la otra. Observada sobre los datos y no solo sobre el diseño, se obtiene mirando el máximo de repeticiones de una clave en cada lado: si en ambos lados ninguna clave se repite, la relación es **1:1**; si solo se repite en la derecha, **1:N**; si solo en la izquierda, **N:1**; si se repite en ambos, **N:M**. El libro no desarrolla este análisis; es **elaboración didáctica** para entender la fusión de datos de las pp. 64–65.' },
        { type: 'formula', expression: 'filas(INNER) = Σ_k a_k · b_k', explanation: 'a_k y b_k son las filas con la clave k en la tabla izquierda y en la derecha. En 1:1 todos los productos valen 1 (o 0) y el resultado no supera a la tabla más pequeña. En 1:N, cada fila del lado «uno» se repite tantas veces como filas del lado «muchos» tenga. En N:M los dos lados se repiten y el resultado puede ser mayor que cualquiera de las dos tablas.' },
        { type: 'table', caption: 'Escenarios del simulador (datos sintéticos del caso)', headers: ['Escenario', 'Cardinalidad observada', 'Filas L / R', 'INNER', 'LEFT', 'RIGHT', 'FULL', 'CROSS'], rows: [
            ['Clientes y contactos (por `customer_id`)', '1:1', '4 / 4', '3', '4', '4', '5', '16'],
            ['Clientes y facturas (por cliente)', '1:N', '4 / 6', '5', '6', '6', '7', '24'],
            ['Facturas y promociones (por `plan_cod`)', 'N:M', '4 / 3', '5', '6', '5', '6', '12'],
            ['CRM con C07 repetido y facturas', 'N:1 (se esperaba 1:1)', '3 / 2', '3', '3', '3', '3', '6']
          ] },
        { type: 'h', text: 'Expansión de filas y duplicación de sumas y promedios' },
        { type: 'p', text: 'Cuando una fila se repite en el resultado, **todo lo que la acompañe se repite también**, incluidas las medidas numéricas. Sumar o promediar esas medidas sin advertirlo produce cifras que no corresponden a la realidad. Es la **duplicación de métricas**.' },
        { type: 'table', caption: 'Cómo cambia una medida según la relación (suma de `valor` de la tabla de facturas)', headers: ['Escenario', 'Suma antes de unir', 'Suma tras INNER', 'Qué ocurrió'], rows: [
            ['1:N clientes con facturas', '597 400', '551 500', 'Se pierde la factura F13 (cliente inexistente); no hay duplicación'],
            ['N:M facturas con promociones', '505 600', '805 500', 'Las facturas del plan P3 (dos de 189 900) se repiten una vez por cada promoción de P3 (dos); la factura del plan P2 desaparece porque no tiene promociones'],
            ['N:1 por C07 duplicado', '125 800', '205 700', 'La factura F10 (79 900) de C07 aparece dos veces porque el CRM trae a C07 dos veces']
          ] },
        { type: 'p', text: 'En el caso N:M el **promedio** también se distorsiona: antes de unir, las cuatro facturas promedian 126 400 (505 600 / 4); tras el INNER, las cinco filas resultantes promedian 161 100 (805 500 / 5). El promedio subió porque las facturas más caras se contaron dos veces y la más barata se perdió, no porque las facturas hayan cambiado.' },
        { type: 'callout', tone: 'warning', title: 'El conteo de filas no basta como control', text: 'Una unión puede dejar el número de filas igual y aun así corromper las sumas: al unir las 13 facturas válidas con las promociones (INNER por plan) el resultado tiene 13 filas, como la base, pero la suma de Hogar pasa de 457 300 a 137 700 y la de Empresa de 949 500 a 1 899 000. Se pierden filas de unos planes y se duplican las de otros. Además del conteo, se reconcilia la suma.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Anticipar antes de unir' },
        { type: 'flow', caption: 'Antes de ejecutar un JOIN', steps: ['Declarar el grano de cada tabla', 'Contar filas por clave en cada lado', 'Deducir la cardinalidad y el número esperado de filas', 'Ejecutar el JOIN con una validación (validate=) o una prueba', 'Reconciliar conteo y suma con el origen'] },
        { type: 'code', language: 'sql', source: `CREATE TABLE facturas (factura TEXT, plan_cod TEXT, valor INTEGER);
INSERT INTO facturas VALUES ('F01','P1',45900),('F03','P3',189900),('F04','P3',189900),('F05','P2',79900);
CREATE TABLE promociones (promo TEXT, plan_cod TEXT);
INSERT INTO promociones VALUES ('PR1','P1'),('PR2','P3'),('PR3','P3');

-- Antes de unir: cuántas filas hay por clave en cada lado
SELECT plan_cod, COUNT(*) AS facturas, (SELECT COUNT(*) FROM promociones p WHERE p.plan_cod = f.plan_cod) AS promos
FROM facturas f GROUP BY plan_cod ORDER BY plan_cod;

SELECT 'antes' AS momento, COUNT(*) AS filas, SUM(valor) AS suma_valor FROM facturas
UNION ALL
SELECT 'inner', COUNT(*), SUM(f.valor) FROM facturas f JOIN promociones p ON p.plan_cod = f.plan_cod
UNION ALL
SELECT 'left', COUNT(*), SUM(f.valor) FROM facturas f LEFT JOIN promociones p ON p.plan_cod = f.plan_cod;`, explanation: 'Se cuentan las filas por clave en cada lado (P3 tiene 2 facturas y 2 promociones, P2 no tiene promociones) y se compara la tabla antes y después de unirla. La suma pasa de 505 600 a 805 500 con INNER y a 885 400 con LEFT, que conserva la factura de P2. Los números coinciden con el simulador.', output: `plan_cod | facturas | promos
---------+----------+-------
P1       | 1        | 1
P2       | 1        | 0
P3       | 2        | 2

momento | filas | suma_valor
--------+-------+-----------
antes   | 4     | 505600
inner   | 5     | 805500
left    | 6     | 885400` },
        { type: 'code', language: 'python', source: `import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
esc = datos["join_escenarios"]
facturas = pd.DataFrame(esc["muchos_a_muchos"]["izquierda"]["filas"])    # 4 filas, valor por factura
promos = pd.DataFrame(esc["muchos_a_muchos"]["derecha"]["filas"])        # 3 filas, 2 de ellas del plan P3

print("filas por plan en cada lado")
print(pd.concat([facturas.groupby("plan_cod").size().rename("facturas"),
                 promos.groupby("plan_cod").size().rename("promos")], axis=1).fillna(0).astype(int))

m = facturas.merge(promos, on="plan_cod", how="inner")
print("\\nfilas tras inner:", len(m), "| suma de valor antes:", facturas["valor"].sum(),
      "| después:", m["valor"].sum())

# validate= convierte la sospecha en un error explícito
try:
    facturas.merge(promos, on="plan_cod", validate="one_to_many")
except pd.errors.MergeError as e:
    print("\\nvalidate='one_to_many' ->", e)`, explanation: 'En pandas, `validate` convierte la sospecha en un error: pedir `one_to_many` falla porque la clave `plan_cod` se repite también en la izquierda. Con `validate=\'one_to_many\'` (o `many_to_one`) se documenta la cardinalidad que se espera y el código se detiene si los datos la contradicen.', output: `filas por plan en cada lado
          facturas  promos
plan_cod                  
P1               1       1
P2               1       0
P3               2       2

filas tras inner: 5 | suma de valor antes: 505600 | después: 805500

validate='one_to_many' -> Merge keys are not unique in left dataset; not a one-to-many merge` },
        { type: 'list', items: [
            '**Duplicados en una clave que debía ser única** (como C07 en el CRM) convierten un 1:1 en N:1 y duplican las filas del otro lado: se resuelve **antes** de unir.',
            '**Unir y luego agregar** multiplica; **agregar y luego unir** conserva el grano de la tabla principal (se retoma en el laboratorio de agregación y en la contingencia de granularidad).',
            '**N:M** casi nunca debe unirse directamente para sumar: se agrega primero cada lado a un grano común o se usa una tabla puente.'
          ] }
      ],
      repaso: [
        { type: 'question', prompt: 'Una tabla de 100 clientes se une por `customer_id` con una tabla de 300 facturas (cada cliente tiene entre 1 y 5). ¿Cuántas filas devuelve un LEFT JOIN desde clientes, como mínimo y como máximo, si todas las facturas tienen cliente?', answer: 'Como mínimo 300: cada factura aparece una vez con su cliente, y los clientes sin facturas añaden filas. Si todos los clientes tienen al menos una factura, devuelve exactamente 300; si hay clientes sin facturas, 300 más uno por cada cliente sin facturas. Cada fila del lado «uno» se repite según las del lado «muchos», y por eso sumar una columna de clientes tras el JOIN la inflaría.' },
        { type: 'question', prompt: 'Un analista une facturas con promociones por `plan_cod` y suma `valor`. Obtiene un total mayor que el de la tabla de facturas. ¿Qué pasó y cómo lo comprobaría?', answer: 'La relación es N:M: las facturas de un plan se repiten una vez por cada promoción de ese plan, y el valor se suma varias veces. Se comprueba contando filas por `plan_cod` en cada lado antes de unir (o usando `validate` en `merge`) y comparando la suma antes y después de la unión; la diferencia debe explicarse con las repeticiones.' },
        { type: 'question', prompt: '¿Por qué el número de filas igual antes y después de un JOIN no garantiza que la unión sea correcta?', answer: 'Porque pueden perderse filas de unos grupos y duplicarse las de otros en la misma cantidad. En el caso, unir las 13 facturas con las promociones devuelve 13 filas, pero Hogar baja de 457 300 a 137 700 y Empresa sube de 949 500 a 1 899 000. El control debe incluir la reconciliación de sumas por grupo.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 64–65 (fusión de datos y tipos de unión)' },
            { label: 'Elaboración didáctica: cardinalidad observada, expansión de filas y duplicación de métricas' },
            { label: 'Documentación oficial de pandas: merge (parámetros validate e indicator)' }
          ] }
      ]
    }
  },

  /* ---- 7 */
  'union-vs-join': {
    kind: 'academic',
    context: 'Apilar tablas (UNION en SQL, concat en pandas) añade filas con el mismo esquema; unirlas (JOIN, merge) añade columnas según una clave. Confundirlas, o apilar tablas con esquemas distintos, produce resultados que parecen válidos pero no lo son.',
    concepts: ['union-vertical', 'fusion-datos', 'inner-join', 'compatibilidad-esquema', 'duplicados', 'expansion-filas'],
    guide: { section: '05–08. Joins, cardinalidad y conflictos' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Dos operaciones, dos formas del resultado' },
        { type: 'table', caption: 'Unión vertical frente a unión por clave', headers: ['Aspecto', 'Apilar (UNION, concat)', 'Unir por clave (JOIN, merge)'], rows: [
            ['Qué añade', 'Filas', 'Columnas'],
            ['Requisito', 'Mismo esquema: columnas con el mismo significado y orden o nombre', 'Una clave compartida y comparable'],
            ['Pregunta que responde', '«¿Y las demás filas del mismo tipo?» (otro mes, otra sucursal, otro archivo)', '«¿Qué más sé de esta fila?» (atributos de otra tabla sobre la misma entidad)'],
            ['Número de filas', 'Suma de las filas de las tablas', 'Depende de la cardinalidad'],
            ['Riesgo típico', 'Columnas desalineadas o duplicados exactos', 'Expansión de filas, huérfanos y claves nulas']
          ] },
        { type: 'p', text: 'En SQL, `UNION ALL` apila **todas** las filas; `UNION` apila y además **elimina las filas repetidas** (compara la fila completa). En pandas, `concat` apila por defecto sin eliminar repetidos (se usa `drop_duplicates` aparte) y alinea las columnas **por nombre**: una columna que no existe en una de las tablas queda vacía en sus filas. Es **elaboración didáctica**; el libro menciona la combinación de fuentes por clave («Adquisición, gestión y gobernanza de datos», pp. 64–65).' },
        { type: 'callout', tone: 'error', title: 'UNION puede perder hechos', text: 'Si se eliminan repetidos sin incluir la columna que distingue un hecho de otro (la factura), dos hechos distintos con los mismos valores se tratan como uno. Con las facturas del caso, apilar los dos periodos conservando la factura da 15 filas; omitiéndola con `UNION` da 12: se pierden F02, F04 y F07, que repiten el cliente y el valor de F01, F03 y F06 en otro periodo.' }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
erp = pd.DataFrame(datos["fuentes"]["erp_facturas"])
crm = pd.DataFrame(datos["fuentes"]["crm_clientes"])

oct_ = erp[erp["periodo"] == "2026-10"]
nov = erp[erp["periodo"] == "2026-11"]

# Apilar: mismo esquema, más filas, mismas columnas
apilado = pd.concat([oct_, nov], ignore_index=True)
print("concat de dos periodos:", oct_.shape, "+", nov.shape, "->", apilado.shape)

# Unir: otra tabla, más columnas, mismas filas (por cliente) o más (si la relación es 1:N)
erp2 = erp.rename(columns={"id_cliente": "customer_id"}).assign(
    customer_id=lambda d: d["customer_id"].map(lambda n: None if pd.isna(n) else f"C{int(n):02d}"))
unido = crm.drop_duplicates("customer_id").merge(erp2, on="customer_id", how="left")
print("merge CRM(10) x ERP(15):", unido.shape)

# Error típico: apilar tablas con esquemas distintos
mal = pd.concat([crm.head(2), erp.head(2)], ignore_index=True)
print("concat de CRM y ERP sin mapear:", mal.shape, "con", int(mal.isna().sum().sum()), "celdas vacías")
print(list(mal.columns))`, explanation: 'Se apilan los dos periodos de facturas (5 más 10 filas = 15, mismas 6 columnas) y se compara con la unión por clave del CRM con el ERP (14 filas y 11 columnas: más columnas y una fila por cada factura, más C09 sin facturas). El error típico es apilar tablas con esquemas distintos: `concat` de CRM y ERP crea 12 columnas y 24 celdas vacías porque las columnas no se alinean (`customer_id` frente a `id_cliente`) y mezcla clientes con facturas.', output: `concat de dos periodos: (5, 6) + (10, 6) -> (15, 6)
merge CRM(10) x ERP(15): (14, 11)
concat de CRM y ERP sin mapear: (4, 12) con 24 celdas vacías
['customer_id', 'nombre', 'email', 'ciudad', 'segmento', 'fecha_alta', 'factura', 'id_cliente', 'periodo', 'valor', 'plan_cod', 'tipo']` },
        { type: 'code', language: 'python', source: `import json
import sqlite3
import pandas as pd

erp = pd.DataFrame(json.load(open("dataset.json", encoding="utf-8"))["fuentes"]["erp_facturas"])
con = sqlite3.connect(":memory:")
erp.to_sql("erp", con, index=False)

q = lambda sql: con.execute(sql).fetchone()[0]
print("UNION ALL (apila todo)        :", q("""SELECT COUNT(*) FROM (
  SELECT factura, id_cliente, valor FROM erp WHERE periodo = '2026-10'
  UNION ALL SELECT factura, id_cliente, valor FROM erp WHERE periodo = '2026-11')"""))
print("UNION con la factura          :", q("""SELECT COUNT(*) FROM (
  SELECT factura, id_cliente, valor FROM erp WHERE periodo = '2026-10'
  UNION SELECT factura, id_cliente, valor FROM erp WHERE periodo = '2026-11')"""))
print("UNION sin la factura (pierde filas):", q("""SELECT COUNT(*) FROM (
  SELECT id_cliente, valor FROM erp WHERE periodo = '2026-10'
  UNION SELECT id_cliente, valor FROM erp WHERE periodo = '2026-11')"""))`, explanation: 'En SQL, `UNION ALL` apila 15 filas; `UNION` con la columna `factura` conserva 15 porque cada fila es distinta; sin ella, la misma consulta devuelve 12. Se ejecuta con el módulo `sqlite3` de Python sobre el ERP del caso.', output: `UNION ALL (apila todo)        : 15
UNION con la factura          : 15
UNION sin la factura (pierde filas): 12` },
        { type: 'h', text: 'Cuándo apilar y cuándo unir' },
        { type: 'list', items: [
            '**Apila** cuando recibes lotes del mismo esquema (facturas de octubre y de noviembre, archivos de distintas sucursales). Antes, alinea nombres y tipos y, si necesitas saber de dónde vino cada fila, agrega una columna de origen.',
            '**Une** cuando quieres enriquecer una entidad con atributos de otra tabla. Antes, declara la clave y la cardinalidad esperada.',
            '**No uses `UNION` para «quitar duplicados» sin pensar:** primero define qué es un duplicado (¿misma factura? ¿mismo cliente y valor?). Para repetidos exactos de una clave, se usa una regla de consolidación documentada (como la de C07).'
          ] }
      ],
      repaso: [
        { type: 'question', prompt: 'Se tienen las facturas de octubre y de noviembre con las mismas columnas. ¿Se apilan o se unen? ¿Qué cambia en la forma de la tabla?', answer: 'Se apilan: las dos tablas tienen el mismo esquema y representan hechos del mismo tipo en periodos distintos. Cambia el número de filas (suma de las dos) y no cambia el de columnas. Un JOIN por cliente no es lo correcto, porque emparejaría cada factura de octubre con cada factura de noviembre del mismo cliente.' },
        { type: 'question', prompt: '¿Qué ocurre con `pd.concat` al apilar el CRM y el ERP sin mapear sus columnas?', answer: 'Genera la unión de las columnas de ambas tablas (12 en el caso), deja vacías las que una tabla no tiene y mezcla filas de clientes con filas de facturas en la misma tabla. No falla ni avisa: el resultado parece una tabla válida con muchas celdas vacías. La prevención es mapear antes de apilar y revisar las columnas resultantes.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 64–65 (fusión de datos)' },
            { label: 'Elaboración didáctica: UNION frente a JOIN y casos del ERP sintético' },
            { label: 'Documentación oficial de pandas: concat, merge y drop_duplicates; documentación de SQLite: operadores compuestos (UNION, UNION ALL)' }
          ] }
      ]
    }
  },

  /* ---- 8 */
  'claves-nulas': {
    kind: 'academic',
    context: 'Una clave nula no significa lo mismo en SQL y en pandas: SQL nunca empareja NULL con NULL, mientras que `merge` de pandas sí empareja los valores nulos entre sí. El mismo JOIN puede devolver filas distintas según la herramienta. Además, igualdad de identificador no es identidad semántica.',
    concepts: ['semantica-nulos-join', 'valores-faltantes', 'clave-integracion', 'inner-join', 'registro-huerfano', 'integridad-referencial', 'cardinalidad'],
    guide: { section: '05–08. Joins, cardinalidad y conflictos' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Dos semánticas para la misma ausencia' },
        { type: 'p', text: 'En SQL, `NULL` significa «valor desconocido» y la comparación `NULL = NULL` no es verdadera ni falsa: es **desconocida**; una condición de JOIN solo conserva las filas donde es verdadera, de modo que una clave nula **nunca** coincide con nada, ni siquiera con otra nula. En pandas, `merge` trata los valores nulos (`NaN` o `None`) de la clave como **iguales entre sí**, de modo que dos filas con la clave vacía se emparejan. Es una diferencia documentada de las herramientas y **elaboración didáctica** para esta clase.' },
        { type: 'table', caption: 'Escenario de claves nulas (facturas F12, F13 y F14 con tickets T04 y T08)', headers: ['Tipo', 'Filas con semántica SQL', 'Filas con semántica pandas', 'Por qué cambia'], rows: [
            ['INNER', '1', '2', 'pandas empareja F14 (cliente nulo) con T08 (cliente nulo)'],
            ['LEFT', '3', '3', 'La izquierda se conserva igual; cambia cuántas filas tienen pareja (1 frente a 2)'],
            ['RIGHT', '2', '2', 'La derecha se conserva igual; cambia cuántas tienen pareja'],
            ['FULL', '4', '3', 'En SQL, F14 y T08 quedan como filas separadas sin pareja; en pandas se funden en una']
          ] },
        { type: 'callout', tone: 'warning', title: 'El peligro de la coincidencia falsa', text: 'En el caso, la factura F14 (sin cliente) y el ticket T08 (sin cliente) no tienen ninguna relación entre sí. Si la herramienta los empareja por tener ambos la clave vacía, se atribuye al ticket una factura que no le corresponde. La coincidencia entre dos ausencias no es evidencia de nada: dos valores desconocidos no son «el mismo» valor.' },
        { type: 'h', text: 'Igualdad de identificador no es identidad' },
        { type: 'p', text: 'Aun con claves no nulas, dos filas con el mismo identificador pueden no ser la misma entidad, y dos filas con identificadores distintos pueden serlo (C07 en el CRM aparece dos veces con la misma clave y el mismo correo; el ticket T07 trae la referencia C08 con un correo que no coincide con ningún cliente del CRM). La unión por clave decide **igualdad sintáctica**; la identidad semántica se verifica con un atributo fuerte adicional (correo) y se resuelve con una regla de datos maestros (diapositiva de datos maestros).' }
      ],
      aplicacion: [
        { type: 'code', language: 'sql', source: `CREATE TABLE facturas (factura TEXT, cliente TEXT);
INSERT INTO facturas VALUES ('F12','C10'),('F13','C11'),('F14',NULL);
CREATE TABLE tickets (ticket TEXT, cliente TEXT);
INSERT INTO tickets VALUES ('T04','C10'),('T08',NULL);

-- Semántica SQL: NULL = NULL no es verdadero (es desconocido)
SELECT 'inner con =' AS consulta, COUNT(*) AS filas
FROM facturas f JOIN tickets t ON f.cliente = t.cliente
UNION ALL
SELECT 'left con =', COUNT(*)
FROM facturas f LEFT JOIN tickets t ON f.cliente = t.cliente
UNION ALL
SELECT 'inner con IS', COUNT(*)
FROM facturas f JOIN tickets t ON f.cliente IS t.cliente;

SELECT f.factura, t.ticket
FROM facturas f JOIN tickets t ON f.cliente IS t.cliente
ORDER BY f.factura;`, explanation: 'En SQLite, el JOIN con `=` devuelve 1 fila en INNER y 3 en LEFT. El operador `IS` (que en SQLite se comporta como una igualdad que acepta NULL) devuelve 2 filas: es la forma de pedir explícitamente la semántica de pandas. Otros motores usan `IS NOT DISTINCT FROM`. Pedirlo debe ser una decisión consciente y documentada, no un accidente.', output: `consulta     | filas
-------------+------
inner con =  | 1
left con =   | 3
inner con IS | 2

factura | ticket
--------+-------
F12     | T04
F14     | T08` },
        { type: 'code', language: 'python', source: `import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
esc = datos["join_escenarios"]["claves_nulas"]
facturas = pd.DataFrame(esc["izquierda"]["filas"])
tickets = pd.DataFrame(esc["derecha"]["filas"])

m = facturas.merge(tickets, on="cliente", how="inner", indicator=True)
print("inner (pandas):", len(m), "filas")
print(m.to_string(index=False))

# Control 1: excluir las claves nulas ANTES de unir y tratarlas aparte
sin_nulos = facturas.dropna(subset=["cliente"]).merge(tickets.dropna(subset=["cliente"]), on="cliente")
print("\\ninner sin claves nulas:", len(sin_nulos), "fila(s)")

# Control 2: contar cuántas filas se emparejaron por una clave nula (debería ser 0 si la regla es «NULL no empareja»)
print("filas emparejadas por clave nula:", int(m["cliente"].isna().sum()))
print("claves nulas  facturas:", int(facturas["cliente"].isna().sum()), "| tickets:", int(tickets["cliente"].isna().sum()))`, explanation: '`merge` empareja F14 con T08 por la clave nula y devuelve 2 filas. La columna `_merge` (por `indicator=True`) no lo advierte: ambas aparecen como `both`. El control correcto es excluir las claves nulas **antes** de unir (`dropna`) y tratarlas aparte, y contar las claves nulas de cada tabla; así el INNER vuelve a 1 fila.', output: `inner (pandas): 2 filas
factura cliente ticket _merge
    F12     C10    T04   both
    F14    None    T08   both

inner sin claves nulas: 1 fila(s)
filas emparejadas por clave nula: 1
claves nulas  facturas: 1 | tickets: 1` },
        { type: 'h', text: 'Buenas prácticas' },
        { type: 'list', items: [
            '**Cuenta las claves nulas** de cada tabla antes de unir y decide qué se hace con ellas (rechazar, pendiente o investigar).',
            '**Excluye explícitamente** las claves nulas del JOIN de pandas con `dropna(subset=[clave])`; en SQL, ya no coinciden, pero conviene escribir `WHERE clave IS NOT NULL` para que la intención quede a la vista.',
            '**Documenta la semántica** que usas cuando migras una consulta entre SQL y pandas: la misma lógica puede devolver filas distintas.',
            '**No uses una clave nula como si fuera un valor** (por ejemplo, rellenarla con `-1` o «sin dato» y unir): fabrica coincidencias entre registros que no tienen relación.'
          ] }
      ],
      repaso: [
        { type: 'question', prompt: '¿Por qué un INNER JOIN en SQL entre `facturas` y `tickets` no empareja a F14 con T08, aunque ambos tienen cliente nulo?', answer: 'Porque en SQL `NULL = NULL` se evalúa como desconocido, no como verdadero, y el JOIN solo conserva las filas donde la condición es verdadera. Es lo correcto desde el punto de vista de los datos: dos ausencias no demuestran que sean la misma entidad.' },
        { type: 'question', prompt: 'Un analista traslada una consulta de SQL a pandas y obtiene una fila más en un INNER JOIN. ¿Cuál es la causa más probable y cómo la verifica?', answer: 'Hay claves nulas en ambas tablas: `merge` las empareja entre sí. Se verifica contando las claves nulas de cada lado y comparando con `dropna(subset=[clave])` antes de unir; si el conteo vuelve al de SQL, esa era la causa.' },
        { type: 'question', prompt: '¿Qué diferencia hay entre una clave nula y una clave inexistente en el CRM (como el cliente 11 de la factura F13)?', answer: 'La clave nula es ausencia de identificador (no se sabe a qué cliente pertenece la fila) y se rechaza o se investiga en el origen. La clave inexistente es un identificador presente que no tiene registro en la otra tabla (huérfano de integridad referencial) y se deja pendiente de revisión. Son defectos distintos, con decisiones distintas.' },
        { type: 'references', items: [
            { label: 'Elaboración didáctica: semántica de nulos en JOIN (SQL frente a pandas)' },
            { label: 'Documentación oficial de pandas: merge (tratamiento de claves nulas, validate e indicator)' },
            { label: 'Documentación de SQLite: operadores `=` e `IS` y lógica con NULL' },
            { label: 'Clase 03: integridad referencial y registros huérfanos' }
          ] }
      ]
    }
  },

  /* ---- 9 */
  'arquitecturas-analiticas': {
    kind: 'academic',
    context: 'El comparador de arquitecturas contrasta Data Warehouse, Data Lake, Lakehouse, federación y virtualización por dónde viven los datos, cuándo se les da estructura, quién los consume y cómo se gobiernan. Es un modelo cualitativo: no mide costo, latencia ni capacidad.',
    concepts: ['data-warehouse', 'data-lake', 'data-lakehouse', 'federacion-datos', 'virtualizacion-datos', 'etl', 'elt', 'olap', 'oltp', 'metadatos'],
    guide: { section: '09–11. Arquitecturas analíticas' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Qué es cada arquitectura' },
        { type: 'p', text: 'El libro presenta el **Data Warehouse** como un repositorio integrado, histórico, no volátil y separado de los sistemas transaccionales (Inmon, 1990), alimentado con ETL desde fuentes relacionales, planos, CSV, XML u hojas de cálculo («Adquisición, gestión y gobernanza de datos», pp. 61–62). El **Data Lake** conserva los datos en su formato original, sin estructura inicial, en contraste con el Data Warehouse («Adquisición, gestión y gobernanza de datos», pp. 80–81). La **federación** y la virtualización consultan las fuentes sin copiarlas («Adquisición, gestión y gobernanza de datos», pp. 60–61, 67–69). El **Lakehouse** pretende combinar ambos mundos y solo aparece citado en la bibliografía del libro (Janssen et al., 2024, p. 91): su desarrollo aquí es **profundización** (Armbrust et al., 2021).' },
        { type: 'table', caption: 'Comparador por criterios (descripción cualitativa)', headers: ['Criterio', 'Data Warehouse', 'Data Lake', 'Lakehouse (profundización)', 'Federación / virtualización'], rows: [
            ['Qué almacena', 'Datos integrados y limpios, con historia', 'Datos en formato original (estructurados y no estructurados)', 'Datos del lago con una capa de gestión tipo almacén', 'No almacena: consulta las fuentes'],
            ['Cuándo se da estructura', 'Antes de cargar (esquema en la escritura)', 'Al leer o al usar (esquema en la lectura)', 'Se exige esquema y transacciones sobre el almacenamiento abierto', 'La define la vista unificada'],
            ['Consumidores típicos', 'Informes, tableros, análisis OLAP', 'Ciencia de datos y exploración', 'Informes y ciencia de datos sobre la misma copia', 'Consultas puntuales o cuando no se puede copiar'],
            ['Control de calidad', 'En la carga (ETL)', 'Posterior: se aplica al usar o en capas siguientes', 'Mediante reglas y capas sobre el almacenamiento', 'En la vista; las fuentes conservan sus defectos'],
            ['Gobierno', 'Catálogo, linaje y accesos más directos', 'Exige metadatos y catálogo para no volverse un «pantano»', 'Catálogo y control unificados (es su propuesta)', 'Permisos de cada fuente más los de la vista'],
            ['Límite principal', 'Rígido ante datos nuevos o sin estructura', 'Sin gobierno, los datos se vuelven difíciles de encontrar y confiar', 'Mayor complejidad; depende de la plataforma elegida', 'Rendimiento y disponibilidad de las fuentes']
          ] },
        { type: 'callout', tone: 'info', title: 'Rótulos', text: 'Las definiciones de Data Warehouse y Data Lake y la idea de federación provienen del libro (pp. 60–62, 67–69, 80–81). La tabla por criterios es **elaboración didáctica**. El Lakehouse y la distinción esquema en la escritura frente a esquema en la lectura son **profundización**; los detalles de implementación dependen de cada plataforma y no se tratan aquí.' },
        { type: 'h', text: 'Capas, no solo cajas' },
        { type: 'p', text: 'Una arquitectura analítica se entiende por capas: **fuentes**, **ingesta** (ETL o ELT), **almacenamiento**, **gobierno** (metadatos, calidad, linaje, accesos) y **consumo** (informes, análisis, modelos). El ETL transforma antes de cargar; el ELT carga primero y transforma en el destino. Cambiar de arquitectura mueve la responsabilidad de la calidad de una capa a otra, pero no la elimina: el libro advierte que una mala calidad produce hallazgos erróneos («Adquisición, gestión y gobernanza de datos», pp. 54–55).' }
      ],
      aplicacion: [
        { type: 'h', text: 'Cómo usar el comparador' },
        { type: 'list', items: [
            '**Elige un escenario** (por ejemplo, informes mensuales con historia, datos de texto sin esquema o datos que no pueden salir del origen) y observa qué arquitectura destaca por criterio.',
            '**Cambia una condición** (más datos sin estructura, mayor necesidad de frescura, restricciones de seguridad) y observa qué recomendación se desplaza y por qué.',
            '**Escribe la justificación** con el patrón «elijo X porque el escenario exige A y B; su límite es C, y lo mitigo con D». Es la forma del paso 7 de la Actividad 2.1 (Actividad 2.1, p. 4).'
          ] },
        { type: 'callout', tone: 'warning', title: 'Límites del comparador', text: 'Es una simulación pedagógica y cualitativa. No modela infraestructura real, no calcula costos, latencias, volúmenes ni capacidad de almacenamiento, y no hay cifras universales: el resultado de una arquitectura depende del proveedor, del equipo y de las cargas de trabajo. Úsalo para argumentar con criterios, no para dimensionar un sistema.' },
        { type: 'callout', tone: 'tip', title: 'Una arquitectura no es excluyente', text: 'Muchas organizaciones combinan: un lago para datos en bruto, un almacén para los conjuntos gobernados y consultas federadas para lo que no puede copiarse. El comparador ayuda a decidir qué parte va dónde.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿En qué momento se aplica la estructura en un Data Warehouse y en un Data Lake, y qué riesgo introduce cada uno?', answer: 'En el Data Warehouse se aplica antes de cargar (el ETL limpia y mapea al modelo común), de modo que los datos consultables están gobernados; el riesgo es la rigidez frente a datos nuevos o sin estructura. En el Data Lake se conserva el formato original y la estructura se da al usar los datos; el riesgo es que sin metadatos y catálogo nadie sepa qué hay ni si puede confiar en ello.' },
        { type: 'question', prompt: '¿Por qué el Lakehouse se rotula como profundización en esta clase?', answer: 'Porque el libro solo lo cita en la bibliografía («Adquisición, gestión y gobernanza de datos», p. 91, Janssen et al., 2024) sin desarrollarlo. Su descripción proviene de literatura externa (Armbrust et al., 2021) y se marca así para distinguir qué es contenido institucional y qué es ampliación.' },
        { type: 'question', prompt: 'Una vista federada consulta tres sistemas. ¿Qué dependencia crea que un Data Warehouse no tiene?', answer: 'Depende de que todas las fuentes estén disponibles y respondan en el momento de la consulta, y cada consulta analítica carga a esos sistemas. El almacén, en cambio, absorbe esa carga en la ventana del ETL y responde con los datos ya copiados.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 61–62 (Data Warehouse, ETL, esquema en estrella) y pp. 80–81 (Data Lake)' },
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 60–61 y 67–69 (federación); p. 91 (Janssen et al., 2024, solo en referencias)' },
            { label: 'Profundización: Armbrust, M., Ghodsi, A., Xin, R., & Zaharia, M. (2021). Lakehouse: A new generation of open platforms that unify data warehousing and advanced analytics. CIDR 2021' },
            { label: 'Elaboración didáctica: criterios del comparador de arquitecturas (simulación pedagógica)' }
          ] }
      ]
    }
  },

  /* ---- 10 */
  'metodos-federacion': {
    kind: 'academic',
    context: 'El libro describe tres métodos de federación: compartir (acceso bajo reglas), intercambiar (transferir con estándares) y sincronizar (mantener consistentes los datos entre sistemas). Esta ampliación los distingue con ejemplos del caso y explica el riesgo de la desincronización.',
    concepts: ['data-sharing', 'data-exchange', 'sincronizacion-datos', 'federacion-datos', 'fuente-verdad', 'metadatos', 'data-owner', 'data-steward'],
    guide: { section: '09–11. Arquitecturas analíticas' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Tres métodos, tres preguntas' },
        { type: 'table', caption: 'Métodos de federación («Adquisición, gestión y gobernanza de datos», pp. 67–68) y ejemplos del caso', headers: ['Método', 'Pregunta que responde', 'Qué requiere', 'Ejemplo del caso (elaboración didáctica)'], rows: [
            ['Compartición (data sharing)', '¿Quién puede acceder a los datos del otro sistema y bajo qué reglas?', 'Acuerdos, catálogos y controles de acceso', 'El área comercial consulta una vista del CRM con ciudad y segmento, sin ver el correo personal'],
            ['Intercambio (data exchange)', '¿Cómo se transfieren los datos de un sistema a otro?', 'Formatos y protocolos estándar y un contrato de datos', 'El ERP entrega cada mes un archivo de facturas con columnas, tipos y periodos acordados'],
            ['Sincronización', '¿Cómo se mantienen consistentes los datos que viven en varios sistemas?', 'Reglas de qué sistema manda, frecuencia y detección de cambios', 'Un cambio de segmento en el CRM se propaga al ERP para que C05 deje de figurar como Hogar']
          ] },
        { type: 'p', text: 'El libro distingue estos tres métodos y advierte el riesgo de la **desincronización**: cuando los sistemas dejan de coincidir, las decisiones se toman con versiones contradictorias («Adquisición, gestión y gobernanza de datos», pp. 67–68). Los ejemplos son **elaboración didáctica**.' },
        { type: 'h', text: 'La desincronización en el caso' },
        { type: 'p', text: 'El cliente C05 (Sofía León) figura como **Empresa** en el CRM y como tipo **R** (Hogar) en el ERP. Es una desincronización de un atributo compartido. La política del caso es que el CRM es la fuente de verdad del segmento; mientras el ERP no se actualice, cada integración debe resolver el conflicto de la misma forma y registrarlo. Si no, dos informes pueden asignar la misma factura (F08, de 189 900) a segmentos distintos.' },
        { type: 'flow', caption: 'Ciclo básico de una sincronización', steps: ['Detectar el cambio (fecha de modificación, marca de versión o comparación)', 'Decidir qué sistema manda para ese atributo', 'Aplicar el cambio al sistema receptor', 'Verificar con una reconciliación (conteos y sumas de control)', 'Registrar el resultado y los conflictos'] },
        { type: 'callout', tone: 'info', title: 'Límite del libro', text: 'El libro presenta los tres métodos de forma conceptual. Las estrategias concretas (carga completa frente a incremental, resolución de conflictos por «el último gana» o por fuente de verdad) son **elaboración didáctica**; no se atribuyen al libro ni se detallan herramientas.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Qué verificar en cada método' },
        { type: 'table', caption: 'Controles mínimos', headers: ['Método', 'Control', 'Señal de problema'], rows: [
            ['Compartición', 'Qué roles ven qué columnas; quién autoriza y quién audita', 'Acceso a datos personales sin necesidad; accesos sin dueño del dato'],
            ['Intercambio', 'Contrato del archivo: columnas, tipos, formatos de fecha, codificación; conteo de filas recibido frente a enviado', 'Cambio silencioso de una columna; filas recibidas distintas de las enviadas'],
            ['Sincronización', 'Reconciliación periódica (conteos y sumas) y registro de conflictos', 'El mismo atributo con valores distintos en dos sistemas; cambios que nunca llegan']
          ] },
        { type: 'list', items: [
            '**Conecta con la fuente de verdad:** en un atributo compartido (segmento), se define qué sistema manda. Sin esa definición, sincronizar solo propaga el último cambio, sea o no el correcto.',
            '**Conecta con los roles de gobernanza:** el dueño del dato (data owner) decide qué sistema es la fuente y el custodio (data steward) mantiene las reglas y las revisa (Clase 02).',
            '**Con volúmenes reales**, la frecuencia de intercambio y de sincronización es una decisión del negocio; aquí no se propone una cifra.'
          ] }
      ],
      repaso: [
        { type: 'question', prompt: '¿En qué se diferencia el intercambio de la compartición de datos?', answer: 'En el **intercambio** los datos se transfieren de un sistema a otro con formatos y protocolos acordados, y quien los recibe tiene su copia. En la **compartición** el acceso se concede bajo reglas y los datos permanecen en su sistema de origen. La primera mueve datos; la segunda gobierna el acceso.' },
        { type: 'question', prompt: 'El CRM y el ERP tienen el segmento de C05 distinto. ¿Es un problema de intercambio, de compartición o de sincronización? ¿Qué se necesita para resolverlo?', answer: 'De sincronización: un atributo compartido dejó de coincidir entre dos sistemas. Se necesita definir la fuente de verdad (el CRM), un mecanismo para propagar el valor correcto y una reconciliación que detecte cuándo vuelve a divergir; mientras tanto, cada integración debe aplicar la misma regla y registrar el conflicto.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 67–68 (compartición, intercambio y sincronización; riesgo de desincronización)' },
            { label: 'Clase 02: roles de gobernanza (data owner y data steward)' },
            { label: 'Elaboración didáctica: ejemplos del operador sintético y controles mínimos' }
          ] }
      ]
    }
  },

  /* ---- 11 */
  'eleccion-arquitectura': {
    kind: 'academic',
    context: 'Elegir una arquitectura no es escoger la más moderna sino ajustar frescura, volumen y variedad de datos, historia, sensibilidad, consumidores y capacidades del equipo. Esta ampliación entrena el razonamiento con escenarios y su justificación, la misma forma que pide el paso 7 de la Actividad 2.1.',
    concepts: ['data-warehouse', 'data-lake', 'data-lakehouse', 'federacion-datos', 'virtualizacion-datos', 'sincronizacion-datos', 'etl', 'elt'],
    guide: { section: '09–11. Arquitecturas analíticas' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Criterios de decisión' },
        { type: 'table', caption: 'Preguntas que orientan la elección (elaboración didáctica)', headers: ['Criterio', 'Pregunta', 'Empuja hacia'], rows: [
            ['Frescura', '¿Necesito el dato de hace un minuto o el del cierre de ayer?', 'Frescura alta: federación o virtualización. Cierre periódico: almacén con ETL'],
            ['Variedad y estructura', '¿Los datos son tablas estables, o texto, imágenes y archivos sin esquema?', 'Estructurados: Data Warehouse. Variados o sin esquema: Data Lake'],
            ['Historia', '¿Debo conservar versiones pasadas aunque la fuente las borre?', 'Con historia: repositorio propio (almacén o lago)'],
            ['Seguridad y soberanía', '¿Los datos pueden copiarse a otro lugar?', 'Si no pueden salir: federación o virtualización con permisos del origen'],
            ['Consumidores', '¿Quién consulta: directivos con informes, analistas con SQL o científicos de datos?', 'Informes: almacén. Exploración y modelos: lago o Lakehouse'],
            ['Capacidades y gobierno', '¿Hay equipo para mantener ETL, catálogo y calidad?', 'Un lago sin catálogo ni dueños se degrada; un almacén exige modelado y mantenimiento']
          ] },
        { type: 'h', text: 'Cuatro escenarios razonados' },
        { type: 'table', caption: 'Escenarios y una opción defendible (no la única)', headers: ['Escenario', 'Opción', 'Justificación', 'Límite que se acepta'], rows: [
            ['Informes mensuales de facturación y retención con reglas estables y necesidad de historia', 'Data Warehouse con ETL y esquema en estrella', 'Datos estructurados, consumidores de informes, calidad aplicada una vez en la carga', 'Cambios de esquema costosos; datos nuevos sin estructura requieren trabajo previo'],
            ['Registros de llamadas y mensajes de soporte en texto para explorar patrones', 'Data Lake con catálogo de metadatos', 'Variedad y volumen sin esquema fijo; exploración de ciencia de datos', 'Sin gobierno, se vuelve difícil de encontrar y confiar'],
            ['Informes y modelos de aprendizaje sobre los mismos datos, evitando mantener dos copias', 'Lakehouse (profundización)', 'Intenta unir el almacenamiento abierto del lago con la gestión del almacén', 'Complejidad y dependencia de la plataforma elegida'],
            ['Datos de un área que no pueden salir del sistema de origen, consultados de forma puntual', 'Federación o virtualización', 'Respeta la autonomía y la seguridad; sin replicación', 'Rendimiento y disponibilidad de las fuentes']
          ] },
        { type: 'callout', tone: 'warning', title: 'No hay una respuesta única ni cifras universales', text: 'La elección depende del contexto de cada organización. El comparador de la clase es cualitativo y no incluye costos ni latencias; cualquier cifra de costo o rendimiento que se use para decidir debe provenir de la organización y de la plataforma concreta, no de esta clase.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Plantilla para justificar (sin resolver la actividad)' },
        { type: 'list', items: [
            '**Contexto:** ¿qué datos, cuántas fuentes, quién consume y para qué decisión?',
            '**Opciones consideradas:** al menos dos, con el criterio que las separa.',
            '**Decisión y razones:** qué criterios pesaron más (frescura, historia, seguridad, variedad).',
            '**Mecanismos de federación o sincronización** si no se copia todo: compartir, intercambiar o sincronizar, y qué sistema es fuente de verdad.',
            '**Riesgos y controles:** qué puede fallar y cómo se detecta (reconciliación, linaje, calidad).'
          ] },
        { type: 'p', text: 'El paso 7 de la Actividad 2.1 pide diseñar una estrategia con Data Warehouse, Data Lake o virtualización, definir mecanismos de federación, sincronización o data sharing, y justificarla técnicamente (Actividad 2.1, p. 4). La ampliación orienta el razonamiento; la estrategia debe responder a **tu** conjunto de datos y a tu fuente adicional.' },
        { type: 'callout', tone: 'tip', title: 'Una justificación incluye su límite', text: 'Una respuesta sólida no dice «es la mejor»; dice qué problema resuelve, qué costo acepta y cómo lo controla.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Un área de riesgo no puede copiar datos de clientes fuera del sistema de origen por una política de seguridad, pero necesita consultarlos cada día. ¿Qué opción es coherente y qué límite acepta?', answer: 'La federación o la virtualización: respeta la autonomía de la fuente y evita replicar los datos. El límite es que el rendimiento y la disponibilidad dependen del sistema de origen, y que cada consulta carga a ese sistema; se mitiga con permisos específicos de la vista y con controles de acceso, no copiando los datos.' },
        { type: 'question', prompt: '¿Por qué «Data Lake para todo» no es una justificación suficiente?', answer: 'Porque no dice qué problema resuelve ni qué se acepta a cambio. Un lago admite datos sin estructura, pero sin catálogo, metadatos y dueños se vuelve difícil de usar y de confiar. La justificación debe vincular el criterio (variedad, volumen, exploración) con la decisión y declarar el riesgo de gobierno y cómo se controla.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 60–62, 67–69 y 80–81 (integración, federación y repositorios)' },
            { label: 'Actividad 2.1, p. 4 (paso 7: estrategia con Data Warehouse, Data Lake o virtualización)' },
            { label: 'Profundización: Armbrust et al. (2021) sobre el Lakehouse' },
            { label: 'Elaboración didáctica: criterios y escenarios' }
          ] }
      ]
    }
  },

  /* ---- 12 */
  'esquema-estrella': {
    kind: 'academic',
    context: 'El laboratorio dimensional modela las facturas del caso como una tabla de hechos rodeada de dimensiones, declara el grano y distingue las medidas que se pueden sumar de las que no. Esta ampliación explica por qué el grano manda sobre cualquier agregación posterior.',
    concepts: ['modelado-dimensional', 'tabla-hechos', 'tabla-dimension', 'grano-hecho', 'esquema-estrella', 'medida-aditiva', 'agregacion-datos', 'granularidad', 'data-warehouse'],
    guide: { section: '12–13. Modelado dimensional y datos maestros' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Hechos, dimensiones y grano' },
        { type: 'p', text: 'El libro describe el esquema en estrella como una **tabla de hechos** con medidas numéricas rodeada de **dimensiones** jerárquicas que permiten distintos niveles de agregación («Adquisición, gestión y gobernanza de datos», pp. 61–62; Figura 13 en la p. 63: `hechos_ventas` con dimensiones de tiempo, cliente, producto, vendedor y tienda). La declaración del **grano** (qué representa exactamente una fila del hecho), la aditividad de las medidas y el modelado dimensional detallado son **profundización** (Kimball & Ross, 2013).' },
        { type: 'table', caption: 'Estrella del caso (datos sintéticos)', headers: ['Elemento', 'Contenido', 'Grano o rol'], rows: [
            ['`fact_facturacion`', 'factura, cliente, periodo, plan, `valor`', 'Una fila por factura (cliente × periodo): 13 filas'],
            ['`dim_cliente`', 'customer_id, segmento, ciudad', 'Una fila por cliente consolidado: 10 filas'],
            ['`dim_tiempo`', 'periodo', 'Dos periodos: 2026-10 y 2026-11'],
            ['`dim_plan`', 'plan_cod, plan, precio_lista', 'Una fila por plan: 3 filas']
          ] },
        { type: 'callout', tone: 'info', title: 'Declara el grano antes de todo', text: '«Una fila por factura (cliente × periodo)» es una frase de grano. Cada medida y cada dimensión deben ser coherentes con ella: la factura tiene un cliente, un periodo y un plan; no tiene «los tickets del cliente», que pertenecen a otro grano (una fila por ticket).' },
        { type: 'h', text: 'Aditividad de las medidas' },
        { type: 'table', caption: '¿Qué se puede sumar a través de las dimensiones?', headers: ['Medida', 'Tipo', 'Evidencia con el caso'], rows: [
            ['`valor` de la factura', 'Aditiva', 'Se suma por segmento, ciudad, periodo o plan y siempre da 1 406 800 en total'],
            ['`precio_lista` del plan', 'No se suma entre facturas (es un atributo del plan)', 'Sumarlo en las 13 facturas daría 1 486 700 (3 × 45 900 + 5 × 79 900 + 5 × 189 900), distinto del valor facturado; se informa por plan'],
            ['Clientes distintos', 'No aditiva (se cuenta sin repetir)', 'Por periodo: 5 en octubre y 8 en noviembre suman 13, pero los clientes distintos son 9']
          ] },
        { type: 'p', text: 'La razón del último caso es que un cliente puede aparecer en dos periodos: sumar los conteos por periodo cuenta dos veces al cliente que facturó en ambos. Una medida es **aditiva** si sumar sus valores a través de todas las dimensiones da un resultado con sentido. Con `valor`, los totales por segmento (949 500 y 457 300), por ciudad (487 400, 269 800, 459 700 y 189 900), por periodo (395 600 y 1 011 200) y por plan (137 700, 949 500 y 319 600) suman todos 1 406 800.' }
      ],
      aplicacion: [
        { type: 'code', language: 'sql', source: `CREATE TABLE dim_cliente (customer_id TEXT PRIMARY KEY, segmento TEXT, ciudad TEXT);
INSERT INTO dim_cliente VALUES ('C01','Hogar','Bogotá'),('C02','Empresa','Medellín'),('C03','Hogar','Cali'),
 ('C04','Hogar','Bogotá'),('C05','Empresa','Tunja'),('C06','Hogar','Bogotá'),('C07','Hogar','Medellín'),
 ('C08','Empresa','Cali'),('C09','Hogar','Tunja'),('C10','Empresa','Bogotá');
CREATE TABLE dim_plan (plan_cod TEXT PRIMARY KEY, plan TEXT, precio_lista INTEGER);
INSERT INTO dim_plan VALUES ('P1','Básico',45900),('P2','Plus',79900),('P3','Empresa',189900);
-- Hecho al grano «una fila por factura (cliente x periodo)»; la medida aditiva es valor
CREATE TABLE fact_facturacion (factura TEXT PRIMARY KEY, customer_id TEXT, periodo TEXT, plan_cod TEXT, valor INTEGER);
INSERT INTO fact_facturacion VALUES
 ('F01','C01','2026-10','P1',45900),('F02','C01','2026-11','P1',45900),('F03','C02','2026-10','P3',189900),
 ('F04','C02','2026-11','P3',189900),('F05','C03','2026-11','P2',79900),('F06','C04','2026-10','P2',79900),
 ('F07','C04','2026-11','P2',79900),('F08','C05','2026-11','P3',189900),('F09','C06','2026-11','P1',45900),
 ('F10','C07','2026-10','P2',79900),('F11','C08','2026-11','P3',189900),('F12','C10','2026-11','P3',189900),
 ('F15','C03','2026-10','P2',NULL);
-- Tickets: otro hecho, otro grano (una fila por ticket asignado)
CREATE TABLE fact_tickets (ticket TEXT PRIMARY KEY, customer_id TEXT, minutos INTEGER);
INSERT INTO fact_tickets VALUES ('T01','C01',12),('T02','C01',30),('T03','C01',25),('T04','C02',8),('T05','C04',40),('T06','C07',15);

SELECT c.segmento, COUNT(*) AS facturas, SUM(f.valor) AS suma_valor
FROM fact_facturacion f JOIN dim_cliente c ON c.customer_id = f.customer_id
GROUP BY c.segmento ORDER BY c.segmento;

SELECT p.plan, COUNT(*) AS facturas, SUM(f.valor) AS suma_valor, p.precio_lista
FROM fact_facturacion f JOIN dim_plan p ON p.plan_cod = f.plan_cod
GROUP BY p.plan, p.precio_lista ORDER BY p.plan;

-- Error de granularidad: unir dos hechos de grano distinto por cliente y sumar la medida
SELECT c.segmento, COUNT(*) AS filas, SUM(f.valor) AS suma_valor
FROM fact_facturacion f
JOIN dim_cliente c ON c.customer_id = f.customer_id
LEFT JOIN fact_tickets t ON t.customer_id = f.customer_id
GROUP BY c.segmento ORDER BY c.segmento;`, explanation: 'Se crean las dimensiones y los dos hechos en SQLite y se consulta por segmento y por plan: los resultados coinciden con el laboratorio dimensional (Hogar 8 filas y 457 300, Empresa 5 filas y 949 500). La tercera consulta ejecuta el **error de granularidad**: une el hecho de facturas con el de tickets por cliente y suma `valor`; Hogar sube a 640 900 y el resultado tiene 17 filas en lugar de 13 (Hogar no puede facturar 183 600 más que antes).', output: `segmento | facturas | suma_valor
---------+----------+-----------
Empresa  | 5        | 949500
Hogar    | 8        | 457300

plan    | facturas | suma_valor | precio_lista
--------+----------+------------+-------------
Básico  | 3        | 137700     | 45900
Empresa | 5        | 949500     | 189900
Plus    | 5        | 319600     | 79900

segmento | filas | suma_valor
---------+-------+-----------
Empresa  | 5     | 949500
Hogar    | 12    | 640900` },
        { type: 'h', text: 'Cómo usar el laboratorio' },
        { type: 'list', items: [
            '**Cambia la dimensión de la consulta** (segmento, ciudad, periodo, plan) y comprueba que el total de `valor` no cambia: es la prueba de aditividad.',
            '**Activa el error de granularidad** y compara el resultado con el correcto: la suma crece para Hogar porque sus clientes con varios tickets repiten sus facturas.',
            '**Declara el grano de cada tabla** antes de unirlas: una estrella no mezcla hechos de grano distinto en una misma consulta.'
          ] },
        { type: 'callout', tone: 'warning', title: 'Límites', text: 'El laboratorio modela una estrella pequeña y didáctica: no incluye dimensiones de cambio lento, tablas puente, jerarquías profundas ni optimizaciones de almacenamiento. Es una introducción al modelado dimensional, no una guía de diseño de almacenes.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿Qué significa declarar el grano de `fact_facturacion` como «una fila por factura (cliente × periodo)»?', answer: 'Que cada fila representa una factura única de un cliente en un periodo; no puede haber dos filas para la misma pareja ni mezclar filas de otro nivel (tickets, promociones). Esa frase define qué puede contener el hecho y qué dimensiones lo describen, y es la base para saber qué se puede sumar sin duplicar.' },
        { type: 'question', prompt: '¿Por qué no se suma `precio_lista` a través de las facturas para obtener un ingreso total?', answer: 'Porque `precio_lista` es un atributo del plan, no una medida de cada factura: el mismo precio se repite en todas las facturas del plan, y la factura F15 tiene precio de lista pero valor faltante. Sumarlo da 1 486 700, que no es el valor facturado (1 406 800). El ingreso se calcula con `valor`; el precio de lista se informa por plan.' },
        { type: 'question', prompt: 'Los clientes distintos por periodo son 5 y 8. ¿Por qué el total no es 13?', answer: 'Porque el conteo de clientes distintos no es aditivo: algunos clientes facturan en los dos periodos y se cuentan en ambos. El total debe calcularse con un conteo distinto sobre todo el conjunto (9 clientes), no sumando los subtotales.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 61–63 (esquema en estrella, hechos y dimensiones; Figura 13)' },
            { label: 'Profundización: Kimball, R., & Ross, M. (2013). The data warehouse toolkit (3.ª ed.). Wiley (grano y aditividad)' },
            { label: 'Elaboración didáctica: estrella de facturación del caso y error de granularidad' }
          ] }
      ]
    }
  },

  /* ---- 13 */
  'datos-maestros': {
    kind: 'academic',
    context: 'Los datos maestros describen entidades centrales de la organización (clientes, productos) que aparecen en varios sistemas. La gestión de datos maestros (MDM) define reglas para crearlos, unificarlos y gobernarlos, un identificador maestro único y una fuente de verdad. Esta ampliación muestra cómo resolverlo con el caso.',
    concepts: ['datos-maestros', 'fuente-verdad', 'reconciliacion-entidades', 'clave-integracion', 'duplicados', 'data-steward', 'data-owner', 'metadatos'],
    guide: { section: '12–13. Modelado dimensional y datos maestros' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Qué dice el libro' },
        { type: 'p', text: 'El libro presenta la **gestión de datos maestros (MDM)** como el conjunto de reglas para crear, modificar, validar, unificar y gobernar los datos maestros, con una **fuente de verdad** única y un **identificador maestro único** por cliente aunque aparezca en varios sistemas. Su ejemplo con tres sistemas con duplicados enseña dos reglas: **no corregir atributos incompletos por inferencia arbitraria** y, con un atributo fuerte (el correo), elegir un valor canónico, por ejemplo el nombre más completo o el del sistema más confiable («Adquisición, gestión y gobernanza de datos», pp. 68–70).' },
        { type: 'table', caption: 'Decisiones de reconciliación en el caso (elaboración didáctica sobre las pp. 68–70)', headers: ['Situación', 'Evidencia', 'Decisión', 'Motivo'], rows: [
            ['C07 aparece dos veces en el CRM', 'Misma clave y mismo correo; nombres «Laura Vega» y «Laura Vega Ríos»', 'Registro canónico con «Laura Vega Ríos»; el otro se conserva como evidencia', 'Atributo fuerte (correo) coincide; se elige el nombre más completo, como describe el libro'],
            ['C05 es Empresa en el CRM y Hogar en el ERP', 'Dos valores del mismo atributo', 'Se conserva el valor del CRM y se registra el conflicto', 'El CRM es la fuente de verdad del segmento'],
            ['Ticket T07: correo que no está en el CRM, con referencia C08', 'Dos pistas que no se confirman entre sí', 'Pendiente: conflicto de identidad', 'No se infiere la identidad de forma arbitraria'],
            ['Ticket T08 sin cliente ni correo conocido', 'Sin coincidencia', 'Pendiente: sin coincidencia', 'No se inventa un cliente'],
            ['Factura F13 de un cliente inexistente', 'Huérfano', 'Pendiente de revisión', 'Podría ser un cliente nuevo que el CRM aún no tiene']
          ] },
        { type: 'callout', tone: 'warning', title: 'La regla del nombre más largo es una política, no una verdad', text: 'Elegir el nombre más largo funciona en el caso porque un nombre es la versión completa del otro, pero «más largo» no significa «más correcto» (un valor con basura o error de digitación también es más largo). Es una regla de la clase que debe revisar el responsable del dato; el libro habla del valor más completo o del sistema más confiable.' },
        { type: 'p', text: 'Un dato **maestro** es una entidad de referencia (cliente, plan); los datos **transaccionales** (facturas, tickets) la usan y la referencian. Por eso la calidad de los maestros se propaga: una clave maestra duplicada se multiplica en todos los hechos que la referencian.' }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))["fuentes"]
crm = pd.DataFrame(datos["crm_clientes"])

dup = crm[crm.duplicated("customer_id", keep=False)]
print(dup[["customer_id", "nombre", "email"]].to_string(index=False))

# Registro canónico: se elige el valor más completo de un atributo fuerte (el nombre más largo) y se conserva evidencia
orden = crm.assign(largo=crm["nombre"].str.len()).sort_values(["customer_id", "largo"], ascending=[True, False])
canonico = orden.drop_duplicates("customer_id").drop(columns="largo")
descartados = orden[orden.duplicated("customer_id", keep="first")][["customer_id", "nombre"]]
print("\\nregistros:", len(crm), "-> maestros:", len(canonico), "| descartado como evidencia:", descartados.values.tolist())

# Equivalencias entre sistemas (crosswalk) sin inventar nada: id maestro <- id en cada fuente
cruce = pd.DataFrame({"id_maestro": ["C01", "C07"], "crm": ["C01", "C07"], "erp": [1, 7], "correo": ["ana.ruiz@correo.test", "laura.vega@correo.test"]})
print(cruce.to_string(index=False))`, explanation: 'El CRM trae 11 registros para 10 clientes. Se elige como canónico el nombre más largo por cliente y el registro descartado se conserva como evidencia (no se borra). El cruce de equivalencias muestra cómo un identificador maestro relaciona la clave del CRM, la del ERP y el correo. Es un fragmento ilustrativo del laboratorio de integración.', output: `customer_id          nombre                  email
        C07      Laura Vega laura.vega@correo.test
        C07 Laura Vega Ríos laura.vega@correo.test

registros: 11 -> maestros: 10 | descartado como evidencia: [['C07', 'Laura Vega']]
id_maestro crm  erp                 correo
       C01 C01    1   ana.ruiz@correo.test
       C07 C07    7 laura.vega@correo.test` },
        { type: 'h', text: 'Roles y responsabilidades' },
        { type: 'list', items: [
            '**Dueño del dato (data owner):** decide qué sistema es la fuente de verdad de cada atributo maestro y qué regla de consolidación aplica.',
            '**Custodio (data steward):** mantiene las reglas, revisa los conflictos y las pendientes, y registra las decisiones.',
            '**Cambios sobre un maestro:** deben pasar por la misma ruta (crear, modificar, validar, unificar) y quedar en el registro de linaje.'
          ] },
        { type: 'callout', tone: 'tip', title: 'Pendiente no es fracaso', text: 'Dejar un registro como pendiente de revisión es una decisión de gobierno: evita inventar una identidad y deja una tarea con responsable. Los pendientes se miden y se cierran con el dueño del dato.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿Por qué el libro advierte no corregir atributos incompletos «por inferencia arbitraria»?', answer: 'Porque una corrección inventada introduce datos que parecen válidos y no lo son, y es difícil de detectar después. Si un atributo está incompleto, la solución es usar un atributo fuerte para vincular el registro, elegir el valor de un sistema confiable o el más completo con una regla documentada, o dejarlo pendiente.' },
        { type: 'question', prompt: 'En el caso, ¿por qué T07 queda pendiente en lugar de asignarse al cliente C08, que es el que su referencia declara?', answer: 'Porque la referencia (C08) y el correo (que no coincide con ningún cliente del CRM) no se confirman entre sí. Asignarlo por la referencia ignora la evidencia del atributo fuerte; asignarlo por el correo implicaría una persona que no está en el CRM. Sin una fuente de verdad que resuelva la contradicción, la decisión correcta es no asignar y escalar al responsable.' },
        { type: 'question', prompt: '¿Qué diferencia hay entre un dato maestro y uno transaccional en el caso?', answer: 'Los clientes y los planes son datos maestros: entidades de referencia con un identificador estable que varios sistemas comparten. Las facturas y los tickets son transaccionales: eventos que referencian al cliente. Un defecto en el maestro (clave duplicada) se multiplica en las transacciones.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 68–70 (MDM, fuente de verdad, identificador maestro, atributo fuerte, valor canónico)' },
            { label: 'Clase 02: roles de gobernanza (data owner y data steward)' },
            { label: 'Elaboración didáctica: reglas de consolidación y reconciliación del caso sintético' }
          ] }
      ]
    }
  },

  /* ---- 14 */
  'descanso': {
    kind: 'administrative',
    context: 'Pausa de diez minutos entre el bloque de integración y arquitecturas y el laboratorio práctico; sirve para descansar y dejar listo el entorno.',
    concepts: [],
    sections: {
      fundamentos: [
        { type: 'p', text: 'La pausa separa la parte conceptual (integración, joins, arquitecturas, modelado dimensional y datos maestros) de la parte práctica (laboratorio de integración y agregación, variables, clasificación y clustering). Además de descansar, conviene **preparar el entorno**: abrir el notebook de integración y analítica en Google Colab y comprobar que puedes ejecutar una celda. Las simulaciones de la presentación usan datos sintéticos y funcionan aunque no puedas acceder al notebook.' },
        { type: 'list', items: [
            '**Qué repasar durante la pausa:** por qué un INNER JOIN entre 4 clientes y 6 facturas devuelve 5 filas (y no 6), por qué el mismo número de filas no garantiza que las sumas sean correctas, y por qué dos claves nulas se emparejan en pandas pero no en SQL.',
            '**Contadores:** la diapositiva tiene su propio contador de 10:00 con botones para iniciar y reiniciar. El contador de presentación sigue corriendo porque el descanso forma parte de los 90 minutos planificados; el del tema es independiente.',
            '**Al volver:** tener a mano la secuencia de los diez pasos de integración (cargar, inspeccionar, granularidad, mapear, homogeneizar, validar claves, resolver conflictos, integrar, validar el resultado y registrar evidencias).'
          ] }
      ],
      aplicacion: [],
      repaso: []
    }
  },

  /* ---- 15 */
  'laboratorio-integracion': {
    kind: 'academic',
    context: 'El laboratorio recorre diez pasos para integrar CRM, ERP y soporte en una tabla al grano cliente, con reproducción, retroceso y reinicio y con el código sincronizado. Esta ampliación explica la decisión de cada paso, las cifras que debe obtener y los límites del procedimiento.',
    concepts: ['integracion-datos', 'mapeo-columnas', 'clave-integracion', 'reconciliacion-entidades', 'fuente-verdad', 'linaje', 'registro-huerfano', 'duplicados', 'granularidad'],
    guide: { section: '15–17. Laboratorio de integración, agregación y variables' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Los diez pasos y la cifra de cada uno' },
        { type: 'table', caption: 'Procedimiento del laboratorio (elaboración didáctica sobre «Adquisición, gestión y gobernanza de datos», pp. 64–70)', headers: ['Paso', 'Qué se hace', 'Cifra o resultado del caso'], rows: [
            ['1. Cargar', 'Leer las fuentes sin modificarlas', 'CRM 11 filas, ERP 15, soporte 8, planes 3, promociones 3'],
            ['2. Inspeccionar', 'Tipos y nulos por columna', 'ERP: 1 `id_cliente` nulo y 1 `valor` vacío; soporte: 1 `cliente_ref` nulo'],
            ['3. Granularidad', 'Qué es una fila en cada fuente', 'CRM: cliente. ERP: factura (cliente × periodo). Soporte: ticket'],
            ['4. Mapear', 'Alinear claves y valores', '`id_cliente` 7 pasa a C07; correo en minúsculas y sin espacios; R/B pasa a Hogar/Empresa'],
            ['5. Homogeneizar tipos', '`valor` de texto a número; vacío a faltante', '14 convertidos y 1 nulo (F15)'],
            ['6. Validar claves', 'Duplicados, nulos, huérfanos, identidad', 'C07 consolidado (11 a 10 registros); F14 rechazada; F13 pendiente; T07 y T08 pendientes; 13 facturas válidas y 6 tickets asignados'],
            ['7. Resolver conflictos', 'Comparar segmento CRM y tipo ERP', 'Un conflicto: C05 (CRM Empresa, ERP Hogar); se conserva el CRM'],
            ['8. Integrar', 'Agregar cada fuente al grano cliente y unir con LEFT desde el CRM', '10 clientes; `valor_total` y `n_tickets` por cliente'],
            ['9. Validar el resultado', 'Filas, claves únicas y reconciliación de sumas', '10 filas; suma 1 406 800 igual a la de las facturas válidas; 6 tickets; C09 sin facturas ni tickets'],
            ['10. Evidencias', 'Una fila por decisión', 'Consolidado, rechazado, pendiente o conflicto, cada uno con motivo']
          ] },
        { type: 'h', text: 'Por qué estas decisiones y no otras' },
        { type: 'list', items: [
            '**Agregar antes de unir (paso 8):** las facturas y los tickets son hechos de grano distinto; unirlos directamente por cliente produciría el producto de ambos (se muestra en la contingencia de granularidad). Cada fuente se lleva al grano cliente y luego se une.',
            '**LEFT desde el CRM:** el CRM es la lista de clientes válidos; con LEFT, C09 (sin facturas ni tickets) permanece en la tabla en lugar de desaparecer. Sus conteos se rellenan con 0, no con vacío, porque la ausencia de facturas es un hecho conocido.',
            '**Rechazar, dejar pendiente o conflicto:** F14 no tiene cliente y no se puede ubicar (rechazada); F13 tiene un cliente que no existe en el CRM (pendiente de revisión); T07 se contradice (conflicto de identidad) y T08 no tiene coincidencia (pendiente).',
            '**Reconciliar (paso 9):** la suma de `valor_total` (1 406 800) debe ser igual a la de las 13 facturas válidas; si no, algo se duplicó o se perdió. El valor de F15 es faltante y se suma como ausente: C03 tiene una factura sin valor y su total es 79 900.'
          ] },
        { type: 'callout', tone: 'info', title: 'Rótulo', text: 'El procedimiento y sus reglas (nombre más largo, tickets por correo, segmento del CRM como fuente de verdad) son **elaboración didáctica** apoyada en las ideas del libro sobre fusión, transformación y datos maestros (pp. 64–70). Otras organizaciones pueden usar otras reglas.' }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import json
import pandas as pd

d = json.load(open("dataset.json", encoding="utf-8"))["fuentes"]
crm, erp, sop = (pd.DataFrame(d[k]) for k in ["crm_clientes", "erp_facturas", "soporte_tickets"])

# 1-3. Cargar, inspeccionar, granularidad (los originales no se modifican: se trabaja con copias)
print("filas:", len(crm), len(erp), len(sop))

# 4-5. Mapear y homogeneizar
erp = erp.copy()
erp["customer_id"] = erp["id_cliente"].map(lambda n: None if pd.isna(n) else f"C{int(n):02d}")
erp["segmento_erp"] = erp["tipo"].map({"R": "Hogar", "B": "Empresa"})
erp["valor"] = pd.to_numeric(erp["valor"].replace("", None))          # "" -> NaN (faltante)
sop = sop.assign(correo=sop["correo"].str.strip().str.lower())

# 6. Validar claves
crm_c = (crm.assign(largo=crm["nombre"].str.len()).sort_values("largo", ascending=False)
            .drop_duplicates("customer_id").drop(columns="largo").sort_values("customer_id"))
erp["estado"] = "valida"
erp.loc[erp["customer_id"].isna(), "estado"] = "rechazada"
erp.loc[erp["customer_id"].notna() & ~erp["customer_id"].isin(crm_c["customer_id"]), "estado"] = "pendiente"
print("facturas:", erp["estado"].value_counts().to_dict())

sop = sop.merge(crm_c[["customer_id", "email"]], left_on="correo", right_on="email", how="left")
conflicto = sop["cliente_ref"].notna() & (sop["cliente_ref"] != sop["customer_id"])
sop["estado"] = "asignado"
sop.loc[sop["customer_id"].isna(), "estado"] = "pendiente"
print("tickets:", sop["estado"].value_counts().to_dict(), "| conflicto de identidad:", sop.loc[conflicto, "ticket"].tolist())

# 7. Conflicto semántico: el segmento del CRM es la fuente de verdad
val = erp[erp["estado"] == "valida"]
cmp_ = val.drop_duplicates("customer_id").merge(crm_c[["customer_id", "segmento"]], on="customer_id")
print("conflictos de segmento:", cmp_.loc[cmp_["segmento"] != cmp_["segmento_erp"], ["customer_id", "segmento", "segmento_erp"]].values.tolist())

# 8. Integrar: primero se agrega cada fuente al grano cliente y después se une
f = val.groupby("customer_id").agg(n_facturas=("factura", "count"), valor_total=("valor", "sum"),
                                   facturas_sin_valor=("valor", lambda s: int(s.isna().sum())))
t = sop[sop["estado"] == "asignado"].groupby("customer_id").agg(n_tickets=("ticket", "count"), minutos_total=("minutos", "sum"))
tabla = (crm_c.set_index("customer_id").join(f, how="left").join(t, how="left")
         .fillna({"n_facturas": 0, "valor_total": 0, "facturas_sin_valor": 0, "n_tickets": 0, "minutos_total": 0}))

# 9. Validar el resultado
print("filas:", len(tabla), "| claves únicas:", tabla.index.is_unique)
print("suma valor_total:", int(tabla["valor_total"].sum()), "| facturas válidas:", int(val["valor"].sum()))
print("suma n_tickets:", int(tabla["n_tickets"].sum()), "| sin facturas:", tabla.index[tabla["n_facturas"] == 0].tolist())
print(tabla[["nombre", "segmento", "n_facturas", "valor_total", "n_tickets"]].astype({"n_facturas": int, "valor_total": int, "n_tickets": int}).loc[["C01", "C03", "C07", "C09"]].to_string())`, explanation: 'El fragmento reproduce los diez pasos con pandas y comprueba las cifras del laboratorio: 13 facturas válidas, una pendiente y una rechazada; 6 tickets asignados (T07 en conflicto de identidad); un conflicto de segmento (C05); 10 filas, claves únicas, suma 1 406 800 reconciliada y C09 sin facturas. Las últimas líneas muestran cuatro clientes de la tabla final.', output: `filas: 11 15 8
facturas: {'valida': 13, 'pendiente': 1, 'rechazada': 1}
tickets: {'asignado': 6, 'pendiente': 2} | conflicto de identidad: ['T07']
conflictos de segmento: [['C05', 'Empresa', 'Hogar']]
filas: 10 | claves únicas: True
suma valor_total: 1406800 | facturas válidas: 1406800
suma n_tickets: 6 | sin facturas: ['C09']
                      nombre segmento  n_facturas  valor_total  n_tickets
customer_id                                                              
C01                 Ana Ruiz    Hogar           2        91800          3
C03                Marta Gil    Hogar           2        79900          0
C07          Laura Vega Ríos    Hogar           1        79900          1
C09               Elena Ríos    Hogar           0            0          0` },
        { type: 'h', text: 'Cómo recorrer el laboratorio' },
        { type: 'list', items: [
            '**Avanza un paso a la vez** y, antes de ver el resultado, predice la cifra con las reglas.',
            '**Retrocede** para comparar el estado antes y después de un paso (por ejemplo, el CRM antes y después de consolidar C07).',
            '**Revisa las evidencias:** cada fila rechazada, pendiente o en conflicto debe poder explicarse con su motivo.'
          ] },
        { type: 'callout', tone: 'warning', title: 'Límites', text: 'El laboratorio integra cinco tablas pequeñas con reglas determinísticas. No incluye coincidencias aproximadas de nombres, resolución probabilística de entidades, cargas incrementales ni manejo de cambios en el tiempo; esos temas son de un proyecto real y no se simulan.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿Por qué se rechaza F14 pero F13 queda pendiente?', answer: 'F14 no tiene identificador de cliente: no se puede relacionar con nadie y, sin su origen, no hay forma de resolverla en la integración (se rechaza y se devuelve al origen). F13 sí tiene identificador (11) pero el cliente no existe en el CRM: podría ser un cliente nuevo o un error de captura, y alguien con autoridad debe decidirlo, por lo que queda pendiente de revisión.' },
        { type: 'question', prompt: 'La tabla integrada suma 1 406 800 y las facturas válidas suman 1 406 800. ¿Qué demuestra esa igualdad y qué no?', answer: 'Demuestra que la integración no duplicó ni perdió valor entre las facturas válidas y la tabla al grano cliente. No demuestra que las facturas sean correctas, que no falten facturas (F13 está pendiente) ni que los segmentos sean los adecuados: es una verificación de reconciliación, no de exactitud.' },
        { type: 'question', prompt: '¿Por qué C09 tiene `valor_total` igual a 0 y no vacío en la tabla final?', answer: 'Porque el LEFT JOIN desde el CRM conserva a C09 y la ausencia de facturas es un hecho conocido (cero facturas), no un dato desconocido. Rellenar con 0 los conteos y las sumas del cliente sin facturas permite sumar sin error; el vacío se reserva para valores realmente desconocidos, como el valor de F15.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 62, 64–70 (ETL, fusión, agregación, MDM) y Actividad 2.1, p. 4 (paso 6)' },
            { label: 'Elaboración didáctica: procedimiento de diez pasos y reglas del caso (tests/fixtures/c04)' },
            { label: 'Documentación oficial de pandas: merge, groupby y to_numeric' }
          ] }
      ]
    }
  },

  /* ---- 16 */
  'laboratorio-agregacion': {
    kind: 'academic',
    context: 'La agregación resume las filas con sum, count, mean, min y max por grupos. El laboratorio sincroniza pandas y SQL, muestra la diferencia entre COUNT(*) y COUNT(columna), aplica filtros y deriva una variable. Esta ampliación explica los errores típicos: el denominador del promedio, el filtro y el grano.',
    concepts: ['agregacion-datos', 'granularidad', 'variable-derivada', 'valores-faltantes', 'duplicacion-metricas', 'consulta-sql', 'segmentacion', 'transformacion-datos'],
    guide: { section: '15–17. Laboratorio de integración, agregación y variables' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Qué dice el libro y qué añade la clase' },
        { type: 'p', text: 'El libro define la agregación como resumir los datos con suma, promedio, conteo, máximo y mínimo agrupando por dimensiones; es la base de los KPI y de los informes, y una mala agregación puede introducir sesgo si mezcla poblaciones o periodos heterogéneos («Adquisición, gestión y gobernanza de datos», pp. 64–65). También pide criterios de agrupación, trazabilidad y verificación empírica de las agregaciones (pp. 66–67). Las reglas sobre el denominador y la duplicación son **elaboración didáctica**.' },
        { type: 'table', caption: 'Agregación por segmento sobre las 13 facturas válidas', headers: ['Segmento', 'Filas (COUNT(*))', 'Con valor (COUNT(valor))', 'Suma', 'Promedio', 'Clientes distintos'], rows: [
            ['Empresa', '5', '5', '949 500', '189 900,00', '4'],
            ['Hogar', '8', '7', '457 300', '65 328,57', '5']
          ] },
        { type: 'formula', expression: 'promedio = suma / COUNT(valor)   (no suma / COUNT(*))', explanation: 'Las funciones de agregación ignoran los valores faltantes: `AVG` y `mean` dividen por los valores presentes. En Hogar, 457 300 / 7 = 65 328,57. Dividir por las 8 filas daría 57 162,50, que trata el faltante de F15 como si fuera cero. COUNT(*) cuenta filas; COUNT(valor) cuenta valores no nulos.' },
        { type: 'h', text: 'Tres errores que el laboratorio permite provocar' },
        { type: 'table', caption: 'Error, síntoma y control', headers: ['Error', 'Síntoma en el caso', 'Control'], rows: [
            ['Denominador equivocado', 'Promedio de Hogar 57 162,50 en lugar de 65 328,57', 'Informar COUNT(*) y COUNT(valor) juntos'],
            ['Agregar después de unir con una tabla de grano distinto', 'Tras unir las facturas con promociones, Empresa pasa de 949 500 a 1 899 000 y Hogar de 457 300 a 137 700, con 13 filas antes y después', 'Agregar cada tabla a su grano y reconciliar sumas'],
            ['Mezclar periodos o poblaciones', 'Octubre tiene 5 filas y 4 valores; noviembre 8 filas y 8 valores: comparar totales sin ver los conteos engaña', 'Filtrar por periodo o agrupar por él, y mostrar el conteo']
          ] },
        { type: 'p', text: 'El filtro también importa: agrupar por segmento sin filtro suma 1 406 800; con el filtro `periodo = 2026-10` el total es 395 600 (5 filas, 4 con valor) y con `periodo = 2026-11` es 1 011 200 (8 filas). Un filtro aplicado **antes** de agrupar cambia el denominador de los promedios; aplicado **después** (sobre grupos ya calculados) solo oculta grupos.' },
        { type: 'p', text: 'La **variable derivada** `valor_miles = valor / 1000` ilustra una transformación que no cambia el grano: F01 pasa de 45 900 a 45,9. Es una nueva columna calculada, no un nuevo hecho.' }
      ],
      aplicacion: [
        { type: 'code', language: 'sql', source: `CREATE TABLE base (factura TEXT, customer_id TEXT, periodo TEXT, valor INTEGER, plan_cod TEXT, segmento TEXT);
INSERT INTO base VALUES
 ('F01','C01','2026-10',45900,'P1','Hogar'),('F02','C01','2026-11',45900,'P1','Hogar'),
 ('F03','C02','2026-10',189900,'P3','Empresa'),('F04','C02','2026-11',189900,'P3','Empresa'),
 ('F05','C03','2026-11',79900,'P2','Hogar'),('F06','C04','2026-10',79900,'P2','Hogar'),
 ('F07','C04','2026-11',79900,'P2','Hogar'),('F08','C05','2026-11',189900,'P3','Empresa'),
 ('F09','C06','2026-11',45900,'P1','Hogar'),('F10','C07','2026-10',79900,'P2','Hogar'),
 ('F11','C08','2026-11',189900,'P3','Empresa'),('F12','C10','2026-11',189900,'P3','Empresa'),
 ('F15','C03','2026-10',NULL,'P2','Hogar');

SELECT segmento,
       COUNT(*)                    AS filas,
       COUNT(valor)                AS con_valor,
       SUM(valor)                  AS suma,
       ROUND(AVG(valor), 2)        AS promedio,
       COUNT(DISTINCT customer_id) AS clientes
FROM base
GROUP BY segmento
ORDER BY segmento;

SELECT periodo, COUNT(*) AS filas, COUNT(valor) AS con_valor, SUM(valor) AS suma
FROM base WHERE segmento = 'Hogar' GROUP BY periodo ORDER BY periodo;`, explanation: 'En SQL, `COUNT(*)`, `COUNT(valor)`, `SUM`, `AVG` y `COUNT(DISTINCT ...)` por segmento reproducen la tabla del laboratorio. La segunda consulta filtra Hogar y agrupa por periodo: octubre tiene 4 filas y 3 con valor (F15 sin valor) y suma 205 700; noviembre tiene 4 filas con valor y suma 251 600.', output: `segmento | filas | con_valor | suma   | promedio | clientes
---------+-------+-----------+--------+----------+---------
Empresa  | 5     | 5         | 949500 | 189900.0 | 4
Hogar    | 8     | 7         | 457300 | 65328.57 | 5

periodo | filas | con_valor | suma
--------+-------+-----------+-------
2026-10 | 4     | 3         | 205700
2026-11 | 4     | 4         | 251600` },
        { type: 'code', language: 'python', source: `import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
erp = pd.DataFrame(datos["fuentes"]["erp_facturas"])
crm = pd.DataFrame(datos["fuentes"]["crm_clientes"]).drop_duplicates("customer_id")
planes = pd.DataFrame(datos["fuentes"]["planes"])
promos = pd.DataFrame(datos["fuentes"]["promociones"])

erp["customer_id"] = erp["id_cliente"].map(lambda n: None if pd.isna(n) else f"C{int(n):02d}")
erp["valor"] = pd.to_numeric(erp["valor"].replace("", None))
base = (erp[erp["customer_id"].isin(crm["customer_id"])]            # 13 facturas válidas
        .merge(crm[["customer_id", "segmento"]], on="customer_id")
        .merge(planes[["plan_cod", "plan"]], on="plan_cod"))

res = base.groupby("segmento").agg(filas=("factura", "size"), con_valor=("valor", "count"),
                                   suma=("valor", "sum"), promedio=("valor", "mean"),
                                   clientes=("customer_id", "nunique")).round(2)
print(res)
print("promedio con el denominador equivocado (suma / filas) en Hogar:", round(457300 / 8, 2))

# Agregar DESPUÉS de unir con una tabla de grano distinto
dup = base.merge(promos, on="plan_cod", how="inner")
print("\\nfilas antes/después de unir con promociones:", len(base), "->", len(dup))
print(dup.groupby("segmento")["valor"].sum())`, explanation: 'En pandas, `groupby().agg()` con `size`, `count`, `sum`, `mean` y `nunique` da lo mismo. La segunda parte une la tabla base con las promociones: el número de filas no cambia (13), pero las sumas por segmento sí, con el efecto descrito en la diapositiva de cardinalidad.', output: `          filas  con_valor      suma   promedio  clientes
segmento                                                 
Empresa       5          5  949500.0  189900.00         4
Hogar         8          7  457300.0   65328.57         5
promedio con el denominador equivocado (suma / filas) en Hogar: 57162.5

filas antes/después de unir con promociones: 13 -> 13
segmento
Empresa    1899000.0
Hogar       137700.0
Name: valor, dtype: float64` },
        { type: 'callout', tone: 'warning', title: 'Límites', text: 'El laboratorio agrega sobre 13 filas y cuatro dimensiones; no cubre ventanas, percentiles, agregaciones multinivel ni rendimiento con grandes volúmenes. Los resultados son exactos para el caso y no se extrapolan.' }
      ],
      repaso: [
        { type: 'question', prompt: 'En Hogar hay 8 facturas, una sin valor. ¿Cuál es el promedio correcto de `valor` y por qué no es 457 300 / 8?', answer: 'Es 65 328,57 = 457 300 / 7. El promedio de una columna se calcula sobre los valores presentes; dividir por 8 trata el faltante como un cero y subestima el promedio (57 162,50). Se debe informar además que hay un valor faltante.' },
        { type: 'question', prompt: 'Un informe muestra los totales de octubre (395 600) y noviembre (1 011 200) sin más contexto. ¿Qué falta para interpretarlos?', answer: 'Falta el conteo y la cobertura: octubre tiene 5 facturas y solo 4 con valor, noviembre 8 con valor. Además, hay facturas pendientes (F13) y rechazadas (F14) fuera de la base. Sin estos datos, la diferencia puede deberse a cobertura y no a un cambio real del negocio.' },
        { type: 'question', prompt: '¿Por qué agregar después de unir con una tabla de grano distinto suele ser un error?', answer: 'Porque la unión repite las filas del lado «uno» según las del lado «muchos», y la agregación posterior suma cada repetición. Es más seguro llevar cada tabla al grano de la consulta y unir después, validando la cardinalidad.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 64–67 (agregación, criterios de agrupación, trazabilidad y verificación)' },
            { label: 'Actividad 2.1, p. 4 (paso 8: agregación significativa)' },
            { label: 'Documentación oficial de pandas: groupby; documentación de SQLite: funciones de agregación' }
          ] }
      ]
    }
  },

  /* ---- 17 */
  'preparacion-variables': {
    kind: 'academic',
    context: 'Antes de entrenar un modelo hay que derivar variables, escalar las numéricas, codificar las categóricas y partir los datos en entrenamiento y prueba. La regla central es que ninguna decisión de preparación puede usar información de la prueba ni posterior al evento que se predice: eso es fuga de información.',
    concepts: ['ingenieria-caracteristicas', 'variable-derivada', 'escalamiento-variables', 'codificacion-categorica', 'particion-entrenamiento-prueba', 'fuga-informacion', 'variable-objetivo', 'normalizacion-estadistica'],
    guide: { section: '15–17. Laboratorio de integración, agregación y variables' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Preparar variables sin fuga' },
        { type: 'table', caption: 'Pasos de preparación y el riesgo de fuga', headers: ['Paso', 'Qué hace', 'Cómo evitar la fuga'], rows: [
            ['Derivar variables', 'Construye `n_tickets`, `valor_total` u otras desde las fuentes integradas', 'Calcularlas solo con información disponible **antes** del momento de la predicción'],
            ['Escalar', 'Lleva las variables a un rango comparable (min-max: (x − mín) / (máx − mín))', 'Calcular mín y máx **solo con entrenamiento** y reutilizarlos en prueba'],
            ['Codificar categorías', 'Convierte texto en números (por ejemplo, una columna por segmento)', 'Definir las categorías con entrenamiento; las nuevas de prueba se tratan con una regla declarada'],
            ['Particionar', 'Separa entrenamiento y prueba antes de ajustar nada', 'Partición fija y estratificada: aquí 28 y 12 clientes, con abandono 16 y 7'],
            ['Excluir', 'Quita columnas que no son variables', 'Sin el objetivo (`abandono`), el identificador ni el conjunto']
          ] },
        { type: 'p', text: 'El libro ubica la preparación y la selección de variables entre las etapas de un proyecto de aprendizaje automático («Adquisición, gestión y gobernanza de datos», pp. 34–36) y recuerda la normalización y el escalado antes de ML (p. 59). La partición fija, la fuga y la regla de ajustar con entrenamiento son **elaboración didáctica**; la formulación de la fuga proviene de la literatura (Kaufman et al., 2012), **profundización**.' },
        { type: 'h', text: 'Por qué las métricas de entrenamiento no son generalización' },
        { type: 'p', text: 'Un modelo se ajusta a los datos de entrenamiento; medirlo con esos mismos datos mide qué tanto los memorizó, no qué tan bien funciona con clientes nuevos. La prueba se reserva para estimar el comportamiento con datos no vistos. Con 12 clientes de prueba, cada cliente pesa 8,3 puntos de accuracy (1/12), por lo que la estimación es muy incierta: el caso ilustra el procedimiento, no una evaluación fiable.' },
        { type: 'callout', tone: 'error', title: 'Dos formas de fuga', text: '**Fuga por la prueba:** calcular mín y máx con los 40 clientes antes de partir hace que el escalado «vea» la prueba. **Fuga por variable posterior:** usar como variable algo que ocurre después del evento que se predice (por ejemplo, un motivo de baja o una llamada de retención registrada tras abandonar). En ambos casos el modelo parece mejor de lo que sería en producción.' }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
a = pd.DataFrame(datos["analitica"]["clientes"])
print(a["conjunto"].value_counts().to_dict(), "| abandono por conjunto:")
print(a.groupby("conjunto")["abandono"].agg(["count", "sum"]).to_string())

X = ["consumo_mensual", "tickets_6m"]
tr, te = a[a["conjunto"] == "entrenamiento"], a[a["conjunto"] == "prueba"]

# Correcto: el mínimo y el máximo se calculan SOLO con entrenamiento y se reutilizan en prueba
mn, mx = tr[X].min(), tr[X].max()
esc_te = (te[X] - mn) / (mx - mn)
print("\\nmin/max de entrenamiento:", mn.to_dict(), mx.to_dict())
print("prueba escalada con parámetros de entrenamiento: mín", esc_te.min().round(3).to_dict(), "máx", esc_te.max().round(3).to_dict())

# Fuga: el mínimo y el máximo salen de las 40 filas (el escalado «ve» la prueba)
mn40, mx40 = a[X].min(), a[X].max()
print("min/max de las 40 filas:", mn40.to_dict(), mx40.to_dict())
print("columnas que NO deben ser variables del modelo:", ["abandono (objetivo)", "conjunto", "cliente (identificador)"])`, explanation: 'La partición viene dada (28 de entrenamiento con 16 abandonos y 12 de prueba con 7). El mín y el máx de `consumo_mensual` salen de entrenamiento (43 a 217); el cliente de prueba con consumo 42 queda en −0,006: fuera de [0, 1], y es lo correcto, porque la prueba no puede influir en el escalado. Con las 40 filas el mínimo sería 42, resultado de dejar que la prueba «vea» el escalado. La última línea lista las columnas que no deben ser variables.', output: `{'entrenamiento': 28, 'prueba': 12} | abandono por conjunto:
               count  sum
conjunto                 
entrenamiento     28   16
prueba            12    7

min/max de entrenamiento: {'consumo_mensual': 43, 'tickets_6m': 0} {'consumo_mensual': 217, 'tickets_6m': 9}
prueba escalada con parámetros de entrenamiento: mín {'consumo_mensual': -0.006, 'tickets_6m': 0.0} máx {'consumo_mensual': 0.989, 'tickets_6m': 1.0}
min/max de las 40 filas: {'consumo_mensual': 42, 'tickets_6m': 0} {'consumo_mensual': 217, 'tickets_6m': 9}
columnas que NO deben ser variables del modelo: ['abandono (objetivo)', 'conjunto', 'cliente (identificador)']` },
        { type: 'list', items: [
            '**Orden correcto:** particionar → ajustar el escalado y la codificación con entrenamiento → aplicar lo ajustado a prueba → entrenar → evaluar en prueba.',
            '**Variable derivada con fecha de corte:** `tickets_6m` solo es válida si cuenta los tickets de los seis meses **anteriores** a la fecha de la predicción.',
            '**Cuidado con los identificadores:** un identificador único permite memorizar y no generaliza.'
          ] },
        { type: 'callout', tone: 'warning', title: 'Límite', text: 'El caso trabaja con una tabla sintética ya preparada y una sola partición; no cubre validación cruzada, series temporales ni selección automática de variables.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿Por qué el cliente de prueba con consumo 42 queda en −0,006 al escalar y no se corrige a 0?', answer: 'Porque el escalado se ajustó con entrenamiento (mínimo 43) y se aplicó a la prueba sin modificarlo. Un valor fuera del rango observado en entrenamiento es información legítima sobre la generalización. Recalcular el mínimo con la prueba, o recortarlo, haría que los datos de prueba influyeran en la preparación.' },
        { type: 'question', prompt: 'Un modelo para predecir abandono usa la variable «motivo de baja». ¿Cuál es el problema?', answer: 'El motivo de baja solo existe después de que el cliente abandonó, es decir, es información posterior al evento. El modelo aprendería a leer el resultado, no a anticiparlo, y su desempeño aparente no se reproduciría en producción. Se llama fuga de información.' },
        { type: 'question', prompt: 'Un modelo acierta 85,7 % con los datos con los que se entrenó. ¿Es una buena estimación de su desempeño con clientes nuevos?', answer: 'No necesariamente: el modelo se ajustó a esos datos. La estimación se hace con la prueba (83,3 % en el caso), y aun así con solo 12 clientes es muy incierta: un cliente cambia el accuracy en 8,3 puntos.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 34–36 (etapas de un proyecto de aprendizaje automático) y p. 59 (normalización y escalado)' },
            { label: 'Profundización: Kaufman, S., Rosset, S., Perlich, C., & Stitelman, O. (2012). Leakage in data mining. ACM TKDD, 6(4), 1–21' },
            { label: 'Elaboración didáctica: partición fija 28/12, escalado con entrenamiento y reglas de fuga' }
          ] }
      ]
    }
  },

  /* ---- 18 */
  'aprendizaje-supervisado': {
    kind: 'academic',
    context: 'El aprendizaje supervisado aprende de ejemplos con respuesta conocida (la variable objetivo); el no supervisado busca estructura sin respuesta. En la clase, el árbol de decisión es supervisado y K-Means es no supervisado, ambos sobre la tabla analítica de 40 clientes.',
    concepts: ['aprendizaje-supervisado', 'aprendizaje-no-supervisado', 'variable-objetivo', 'clasificacion-supervisada', 'clustering', 'particion-entrenamiento-prueba', 'arbol-decision', 'k-means'],
    guide: { section: '18–20. Clasificación supervisada' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Con etiquetas o sin ellas' },
        { type: 'table', caption: 'Supervisado frente a no supervisado', headers: ['Aspecto', 'Supervisado (clasificación)', 'No supervisado (clustering)'], rows: [
            ['Dato de entrada', 'Variables más una variable objetivo conocida (`abandono`: 0 o 1)', 'Solo variables (`consumo_mensual`, `tickets_6m`)'],
            ['Pregunta', '¿Qué clase corresponde a un cliente nuevo?', '¿Qué grupos naturales hay en los clientes?'],
            ['Evaluación', 'Con la respuesta conocida de la prueba (accuracy, precision, recall)', 'No hay respuesta única: inercia, interpretabilidad y utilidad'],
            ['Técnica del caso', 'Árbol de decisión con Gini', 'K-Means'],
            ['Riesgo', 'Fuga de información; sobreajuste', 'Escala de las variables; elegir K sin criterio']
          ] },
        { type: 'p', text: 'El libro presenta el aprendizaje automático como aprender de los datos para clasificar y predecir y enumera la minería de datos (clasificación, agrupamiento, reglas de asociación y anomalías) («Adquisición, gestión y gobernanza de datos», pp. 34–36). Su ejemplo de segmentación con k-means y de un modelo simple de churn aclara que el objetivo no es la precisión del modelo (pp. 38–39). La clase adopta la misma postura: los modelos se usan para entender el proceso de integración y preparación, no para optimizar un desempeño.' },
        { type: 'h', text: 'El conjunto de la clase' },
        { type: 'list', items: [
            '**Tabla analítica:** 40 clientes sintéticos, una fila por cliente, con `consumo_mensual`, `tickets_6m`, `meses_antiguedad`, `pagos_tardios` y `abandono`.',
            '**Partición fija:** 28 clientes de entrenamiento (16 abandonos, 57,1 %) y 12 de prueba (7 abandonos, 58,3 %), estratificada para conservar la proporción.',
            '**Variables de la clasificación:** `tickets_6m`, `meses_antiguedad` y `pagos_tardios`; el objetivo es `abandono` (1 = abandona).'
          ] },
        { type: 'callout', tone: 'info', title: 'Rótulos', text: 'La definición de aprendizaje supervisado y no supervisado y las técnicas citadas están en el libro (pp. 34–39). La tabla analítica, la partición y la política del árbol son **elaboración didáctica** sobre datos sintéticos. CART y Gini provienen de Breiman et al. (1984), **profundización**.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Para decidir qué técnica corresponde' },
        { type: 'flow', caption: 'Del problema a la técnica', steps: ['¿Existe una variable objetivo conocida?', 'Sí: clasificación (o regresión si el objetivo es numérico)', 'No: agrupamiento (clustering)', 'Preparar variables sin fuga y particionar', 'Evaluar con datos no vistos (supervisado) o interpretar los grupos (no supervisado)'] },
        { type: 'list', items: [
            '**Predecir abandono** a partir de tickets, antigüedad y pagos tardíos es clasificación supervisada.',
            '**Segmentar clientes** por consumo y tickets sin una etiqueta previa es clustering.',
            '**Combinar ambas** es válido: el abandono promedio de cada grupo se calcula **después** de agrupar, sin haber usado el abandono para formar los grupos (diapositiva de interpretar los grupos).'
          ] },
        { type: 'callout', tone: 'warning', title: 'Límite', text: 'La clase no desarrolla IA generativa, redes neuronales ni Blockchain (Clase 05). El árbol y K-Means se usan por su interpretabilidad.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿Qué técnica de la clase necesita una variable objetivo y cuál no?', answer: 'El árbol de decisión necesita una variable objetivo (`abandono`) para aprender qué variables separan las clases. K-Means no la necesita: agrupa por similitud entre las variables. Si se usa el objetivo para formar los grupos, deja de ser no supervisado.' },
        { type: 'question', prompt: '¿Por qué se estratifica la partición entrenamiento/prueba?', answer: 'Para que ambos conjuntos conserven aproximadamente la proporción de la clase objetivo (57,1 % de abandonos en entrenamiento y 58,3 % en prueba). Con pocos clientes, una partición al azar podría dejar casi sin casos positivos a uno de los conjuntos y volver inútil la evaluación.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 34–36 (minería de datos y aprendizaje automático) y pp. 38–39 (k-means y churn)' },
            { label: 'Profundización: Breiman, L., Friedman, J., Olshen, R., & Stone, C. (1984). Classification and regression trees. Wadsworth' },
            { label: 'Elaboración didáctica: tabla analítica de 40 clientes y partición 28/12' }
          ] }
      ]
    }
  },

  /* ---- 19 */
  'arbol-decision': {
    kind: 'academic',
    context: 'El simulador construye un árbol de decisión con el criterio de Gini sobre los 28 clientes de entrenamiento, hasta profundidad 2, y evalúa en los 12 de prueba. Esta ampliación explica el cálculo del Gini, la impureza ponderada, los umbrales en puntos medios y la lectura de las reglas.',
    concepts: ['arbol-decision', 'indice-gini', 'clasificacion-supervisada', 'variable-objetivo', 'particion-entrenamiento-prueba', 'matriz-confusion', 'fuga-informacion'],
    guide: { section: '18–20. Clasificación supervisada' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Gini e impureza ponderada' },
        { type: 'formula', expression: 'Gini(nodo) = 1 − Σ p_k²', explanation: 'p_k es la proporción de la clase k en el nodo. Con dos clases vale 0 en un nodo puro y alcanza el máximo de 0,5 con mitad y mitad. Raíz del caso: 28 clientes, 12 sin abandono y 16 con abandono: p = 0,428571 y 0,571429; Gini = 1 − (0,183673 + 0,326531) = 0,489796.' },
        { type: 'formula', expression: 'impureza ponderada = (n_izq / n) · Gini_izq + (n_der / n) · Gini_der', explanation: 'Cada división candidata se evalúa por la media de la impureza de sus dos hijos ponderada por su tamaño. Se elige la menor; solo se divide si baja estrictamente la impureza del nodo.' },
        { type: 'p', text: '**Umbrales candidatos:** puntos medios entre valores distintos consecutivos de la variable en el nodo; la regla es `x ≤ umbral` a la izquierda. En `tickets_6m` los valores de entrenamiento son 0, 1, 2, 3, 5, 6, 7, 8 y 9; entre 3 y 5 el punto medio es 4.' },
        { type: 'table', caption: 'División por `tickets_6m` en la raíz (impureza ponderada de cada umbral)', headers: ['Umbral', 'Izquierda (n; sin/abandona)', 'Derecha (n; sin/abandona)', 'Impureza ponderada'], rows: [
            ['0,5', '4; 2/2', '24; 10/14', '0,488095'],
            ['1,5', '11; 7/4', '17; 5/12', '0,433919'],
            ['2,5', '16; 10/6', '12; 2/10', '0,386905'],
            ['**4,0**', '**18; 12/6**', '**10; 0/10**', '**0,285714**'],
            ['5,5', '19; 12/7', '9; 0/9', '0,315789'],
            ['6,5', '20; 12/8', '8; 0/8', '0,342857'],
            ['7,5', '23; 12/11', '5; 0/5', '0,409938'],
            ['8,5', '26; 12/14', '2; 0/2', '0,461538']
          ] },
        { type: 'p', text: 'Con el umbral 4,0: izquierda 18 clientes (12 y 6; Gini = 1 − (2/3)² − (1/3)² = 0,444444) y derecha 10 clientes puros (Gini 0). Impureza ponderada = (18/28) · 0,444444 + (10/28) · 0 = 0,285714. La reducción respecto de la raíz es 0,489796 − 0,285714 = 0,204082. Las otras variables empeoran: `meses_antiguedad` (umbral 20,5) da 0,397959 y `pagos_tardios` (0,5) da 0,347826.' },
        { type: 'p', text: 'En el nodo izquierdo (18 clientes) la mejor división es `pagos_tardios ≤ 1,5`: izquierda 8 clientes puros (todos sin abandono) y derecha 10 clientes (4 y 6; Gini = 1 − 0,4² − 0,6² = 0,48). Impureza ponderada = (10/18) · 0,48 = 0,266667, menor que 0,444444. Al llegar a profundidad 2 el árbol se detiene.' },
        { type: 'table', caption: 'Árbol resultante', headers: ['Regla', 'Clientes', 'Sin / con abandono', 'Predicción'], rows: [
            ['`tickets_6m` > 4', '10', '0 / 10', 'Abandona'],
            ['`tickets_6m` ≤ 4 y `pagos_tardios` ≤ 1,5', '8', '8 / 0', 'No abandona'],
            ['`tickets_6m` ≤ 4 y `pagos_tardios` > 1,5', '10', '4 / 6', 'Abandona (mayoría)']
          ] }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
a = pd.DataFrame(datos["analitica"]["clientes"])
tr = a[a["conjunto"] == "entrenamiento"]

def gini(y):
    p = y.value_counts(normalize=True)
    return 1 - (p ** 2).sum()

v = sorted(int(x) for x in tr["tickets_6m"].unique())
print("valores distintos de tickets_6m en entrenamiento:", v)
print(f"{'umbral':>7} {'izq (n, 0/1)':>14} {'der (n, 0/1)':>14} {'impureza ponderada':>19}")
for x, y in zip(v, v[1:]):
    u = (x + y) / 2
    i, d = tr[tr["tickets_6m"] <= u]["abandono"], tr[tr["tickets_6m"] > u]["abandono"]
    imp = (len(i) * gini(i) + len(d) * gini(d)) / len(tr)
    f = lambda s: f"{len(s)}, {int((s == 0).sum())}/{int((s == 1).sum())}"
    print(f"{u:>7} {f(i):>14} {f(d):>14} {imp:>19.6f}")`, explanation: 'Calcula la impureza ponderada de cada umbral de `tickets_6m` con las mismas definiciones del simulador; el mínimo (0,285714) está en 4,0.', output: `valores distintos de tickets_6m en entrenamiento: [0, 1, 2, 3, 5, 6, 7, 8, 9]
 umbral   izq (n, 0/1)   der (n, 0/1)  impureza ponderada
    0.5         4, 2/2      24, 10/14            0.488095
    1.5        11, 7/4       17, 5/12            0.433919
    2.5       16, 10/6       12, 2/10            0.386905
    4.0       18, 12/6       10, 0/10            0.285714
    5.5       19, 12/7         9, 0/9            0.315789
    6.5       20, 12/8         8, 0/8            0.342857
    7.5      23, 12/11         5, 0/5            0.409938
    8.5      26, 12/14         2, 0/2            0.461538` },
        { type: 'code', language: 'python', source: `import json
import pandas as pd
from sklearn.tree import DecisionTreeClassifier, export_text

datos = json.load(open("dataset.json", encoding="utf-8"))
a = pd.DataFrame(datos["analitica"]["clientes"])
V = ["tickets_6m", "meses_antiguedad", "pagos_tardios"]
tr = a[a["conjunto"] == "entrenamiento"]

def gini(y):
    p = y.value_counts(normalize=True)
    return 1 - (p ** 2).sum()

print(f"Gini de la raíz: n={len(tr)}, clases={tr['abandono'].value_counts().sort_index().tolist()}, Gini={gini(tr['abandono']):.6f}")

# Umbrales candidatos: puntos medios entre valores distintos consecutivos; se compara la impureza ponderada
def mejor_division(df, var):
    vals = sorted(df[var].unique())
    mejor = None
    for u in [(x + y) / 2 for x, y in zip(vals, vals[1:])]:
        izq, der = df[df[var] <= u], df[df[var] > u]
        imp = (len(izq) * gini(izq["abandono"]) + len(der) * gini(der["abandono"])) / len(df)
        if mejor is None or imp < mejor[1] - 1e-12:
            mejor = (u, imp)
    return mejor

for v in V:
    u, imp = mejor_division(tr, v)
    print(f"{v:<18} mejor umbral {u:<5} impureza ponderada {imp:.6f}")

arbol = DecisionTreeClassifier(criterion="gini", max_depth=2, random_state=0).fit(tr[V], tr["abandono"])
print(export_text(arbol, feature_names=V, show_weights=True))`, explanation: 'Calcula el Gini de la raíz, busca el mejor umbral de cada variable y entrena `DecisionTreeClassifier(max_depth=2)` de scikit-learn, cuyo árbol coincide con el del simulador (mismas variables, umbrales y conteos). Las diferencias entre implementaciones aparecerían solo ante empates, que el simulador resuelve con la primera variable declarada y el menor umbral.', output: `Gini de la raíz: n=28, clases=[12, 16], Gini=0.489796
tickets_6m         mejor umbral 4.0   impureza ponderada 0.285714
meses_antiguedad   mejor umbral 20.5  impureza ponderada 0.397959
pagos_tardios      mejor umbral 0.5   impureza ponderada 0.347826
|--- tickets_6m <= 4.00
|   |--- pagos_tardios <= 1.50
|   |   |--- weights: [8.00, 0.00] class: 0
|   |--- pagos_tardios >  1.50
|   |   |--- weights: [4.00, 6.00] class: 1
|--- tickets_6m >  4.00
|   |--- weights: [0.00, 10.00] class: 1` },
        { type: 'h', text: 'Política del simulador' },
        { type: 'list', items: [
            '**Criterio:** Gini; profundidad máxima 2; nodos puros o sin mejora no se dividen.',
            '**Hoja:** clase mayoritaria; en empate, clase 0.',
            '**Partición fija:** entrenamiento construye el árbol, prueba solo evalúa.',
            '**Lectura:** el árbol es interpretable (reglas «si... entonces»), pero un árbol sin límite de profundidad tiende a memorizar el entrenamiento.'
          ] },
        { type: 'callout', tone: 'warning', title: 'Límites', text: 'El árbol es didáctico: profundidad 2, 28 clientes, sin poda ni validación cruzada. Las reglas describen estos datos sintéticos y no se generalizan. La importancia de una variable en un árbol no implica causalidad.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Calcula el Gini de un nodo con 6 clientes sin abandono y 4 con abandono.', answer: 'p = 0,6 y 0,4: Gini = 1 − (0,36 + 0,16) = 0,48. Es el mismo valor que tiene la hoja derecha del nodo `pagos_tardios > 1,5` en el caso (4 y 6).' },
        { type: 'question', prompt: '¿Por qué la división `tickets_6m ≤ 4` se prefiere sobre `tickets_6m ≤ 5,5`?', answer: 'Porque su impureza ponderada es menor (0,285714 frente a 0,315789). Con 4,0 el lado derecho queda con 10 clientes puros (todos abandonan); con 5,5 la derecha tiene 9 clientes puros, pero la izquierda mezcla 12 y 7 en 19 clientes, que es más impura.' },
        { type: 'question', prompt: 'El árbol clasifica bien el 85,7 % del entrenamiento. ¿Por qué no basta como evidencia de que funcionará con clientes nuevos?', answer: 'Porque el árbol se construyó con esos clientes y sus métricas son optimistas. La evidencia es el desempeño en prueba (83,3 %), que además es muy incierto con solo 12 casos.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 34–36 (clasificación como técnica de minería de datos)' },
            { label: 'Profundización: Breiman et al. (1984), CART y criterio de Gini; documentación oficial de scikit-learn (DecisionTreeClassifier)' },
            { label: 'Elaboración didáctica: política del árbol y partición del caso' }
          ] }
      ]
    }
  },

  /* ---- 20 */
  'metricas-clasificacion': {
    kind: 'academic',
    context: 'La matriz de confusión cuenta aciertos y errores por clase y de ella salen accuracy, precision y recall. Esta ampliación define cada métrica con la matriz del caso, compara entrenamiento y prueba y explica qué error cuesta más según el uso.',
    concepts: ['matriz-confusion', 'accuracy-clasificacion', 'precision-clasificacion', 'recall-clasificacion', 'clasificacion-supervisada', 'particion-entrenamiento-prueba', 'fuga-informacion'],
    guide: { section: '18–20. Clasificación supervisada' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Matriz de confusión del caso' },
        { type: 'table', caption: 'Matriz (positivo = abandona)', headers: ['Conjunto', 'VP', 'FP', 'FN', 'VN', 'Total'], rows: [
            ['Entrenamiento', '16', '4', '0', '8', '28'],
            ['Prueba', '7', '2', '0', '3', '12']
          ] },
        { type: 'p', text: 'VP (verdadero positivo): predijo abandono y abandonó. FP (falso positivo): predijo abandono y no abandonó. FN (falso negativo): predijo permanencia y abandonó. VN (verdadero negativo): predijo permanencia y permaneció.' },
        { type: 'formula', expression: 'Accuracy = (VP + VN) / n   |   Precision = VP / (VP + FP)   |   Recall = VP / (VP + FN)', explanation: 'Con la matriz de prueba: Accuracy = (7 + 3) / 12 = 83,3 %. Precision = 7 / (7 + 2) = 77,8 %. Recall = 7 / (7 + 0) = 100 %. En entrenamiento: 85,7 %, 80,0 % y 100 %.' },
        { type: 'table', caption: 'Qué responde cada métrica', headers: ['Métrica', 'Pregunta', 'Se degrada cuando', 'Valor en prueba'], rows: [
            ['Accuracy', '¿Qué proporción de todos los clientes se clasificó bien?', 'Hay muchos errores de cualquier tipo; engaña si las clases están desbalanceadas', '83,3 %'],
            ['Precision', 'De los que dije que abandonan, ¿cuántos abandonan?', 'Hay muchos falsos positivos', '77,8 %'],
            ['Recall', 'De los que abandonan, ¿a cuántos detecté?', 'Hay muchos falsos negativos', '100 %']
          ] },
        { type: 'callout', tone: 'warning', title: 'Dos sentidos de «precisión» y «Accuracy»', text: 'La *precisión (Accuracy)* del libro es una dimensión de calidad de datos (Clase 03): qué tan cerca está un dato de la realidad. En clasificación, *Accuracy* es la proporción de predicciones correctas y *Precision* es VP / (VP + FP): no tienen relación con la precisión de una medición. La clase los separa en la contingencia de Accuracy.' },
        { type: 'p', text: 'Estas métricas son **elaboración didáctica** y literatura externa de evaluación (documentación de scikit-learn: métricas de clasificación), **profundización**. El libro no las desarrolla.' }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import json
import pandas as pd
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import confusion_matrix, accuracy_score, precision_score, recall_score

datos = json.load(open("dataset.json", encoding="utf-8"))
a = pd.DataFrame(datos["analitica"]["clientes"])
V = ["tickets_6m", "meses_antiguedad", "pagos_tardios"]
tr, te = a[a["conjunto"] == "entrenamiento"], a[a["conjunto"] == "prueba"]
arbol = DecisionTreeClassifier(max_depth=2, random_state=0).fit(tr[V], tr["abandono"])

for nombre, df in [("entrenamiento", tr), ("prueba", te)]:
    y, p = df["abandono"], arbol.predict(df[V])
    vn, fp, fn, vp = confusion_matrix(y, p).ravel()          # filas = real (0, 1); columnas = predicho (0, 1)
    print(f"{nombre:<13} VP={vp} FP={fp} FN={fn} VN={vn} | accuracy={accuracy_score(y, p):.3f} "
          f"precision={precision_score(y, p):.3f} recall={recall_score(y, p):.3f}")

# Las fórmulas a mano, con la matriz de PRUEBA (VP=7, FP=2, FN=0, VN=3)
vp, fp, fn, vn = 7, 2, 0, 3
print(f"\\nAccuracy  = ({vp}+{vn})/{vp+fp+fn+vn} = {(vp+vn)/(vp+fp+fn+vn):.3f}")
print(f"Precision = {vp}/({vp}+{fp}) = {vp/(vp+fp):.3f}")
print(f"Recall    = {vp}/({vp}+{fn}) = {vp/(vp+fn):.3f}")`, explanation: 'Calcula la matriz con scikit-learn (filas = clase real, columnas = predicha; se extrae `vn, fp, fn, vp`) y las tres métricas para entrenamiento y prueba, y luego repite las fórmulas a mano con la matriz de prueba. Coinciden con el simulador.', output: `entrenamiento VP=16 FP=4 FN=0 VN=8 | accuracy=0.857 precision=0.800 recall=1.000
prueba        VP=7 FP=2 FN=0 VN=3 | accuracy=0.833 precision=0.778 recall=1.000

Accuracy  = (7+3)/12 = 0.833
Precision = 7/(7+2) = 0.778
Recall    = 7/(7+0) = 1.000` },
        { type: 'h', text: 'Cómo interpretar' },
        { type: 'list', items: [
            '**Entrenamiento frente a prueba:** 85,7 % frente a 83,3 %: la diferencia es de dos puntos, pero con 12 clientes un solo cliente mueve el accuracy 8,3 puntos; no se concluye que el modelo generalice «bien».',
            '**Recall 100 % con precision 77,8 %:** el árbol no deja pasar a ningún cliente que abandona (FN = 0) pero señala a 2 que se quedan (FP = 2). Si contactar a un cliente es barato y perderlo es caro, es un perfil aceptable; si contactar es costoso o molesta, no. Es una decisión de negocio; la clase no fija costos.',
            '**Siempre se compara con una base:** un clasificador que siempre prediga abandono tiene en prueba accuracy 58,3 % (se explica en la contingencia de Accuracy).'
          ] },
        { type: 'callout', tone: 'warning', title: 'Límite', text: 'Las métricas dependen de una sola partición de 12 casos. No hay intervalos de confianza ni validación cruzada; los porcentajes ilustran el cálculo.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Con VP = 7, FP = 2, FN = 0 y VN = 3, calcula accuracy, precision y recall.', answer: 'Accuracy = (7 + 3) / 12 = 83,3 %. Precision = 7 / 9 = 77,8 %. Recall = 7 / 7 = 100 %.' },
        { type: 'question', prompt: '¿Qué error cometió el árbol sobre la prueba: falsos positivos o falsos negativos? ¿Qué significa en términos del caso?', answer: 'Solo falsos positivos (2): señaló como abandonos a 2 clientes que permanecieron. No hubo falsos negativos: ningún cliente que abandonó pasó desapercibido. Si el costo de una oferta de retención innecesaria es bajo, el perfil es favorable.' },
        { type: 'question', prompt: '¿Por qué no basta con el accuracy para comparar modelos?', answer: 'Porque agrupa todos los errores y depende de la proporción de clases: con una clase dominante, un modelo trivial obtiene un accuracy alto. Precision y recall separan los dos tipos de error, y deben leerse con la matriz y con una base de comparación.' },
        { type: 'references', items: [
            { label: 'Elaboración didáctica: matriz del caso y métricas (tests/fixtures/c04/expected.json)' },
            { label: 'Profundización: documentación oficial de scikit-learn (métricas de clasificación)' },
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 34–36 (clasificación en minería de datos)' }
          ] }
      ]
    }
  },

  /* ---- 21 */
  'kmeans': {
    kind: 'academic',
    context: 'K-Means agrupa clientes por distancia a centroides. El simulador calcula el algoritmo con los 40 clientes escalados, muestra asignaciones, centroides e inercia por iteración y declara sus políticas de inicio, empate y grupo vacío. Esta ampliación explica la matemática de cada paso.',
    concepts: ['k-means', 'centroide', 'inercia', 'clustering', 'escalamiento-variables', 'aprendizaje-no-supervisado', 'normalizacion-estadistica'],
    guide: { section: '21–22. Clustering con K-Means' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'El algoritmo y su matemática' },
        { type: 'p', text: 'El libro ilustra la segmentación con k-means («Adquisición, gestión y gobernanza de datos», pp. 38–39) y el escalado previo a ML (p. 59). La formulación del algoritmo de Lloyd (Lloyd, 1982) y su análisis son **profundización**; la política del simulador (escalado min-max, empates, grupos vacíos) es **elaboración didáctica**.' },
        { type: 'flow', caption: 'Un ciclo de K-Means', steps: ['Escalar las variables (min-max a [0, 1])', 'Elegir K centroides iniciales', 'Asignar cada punto al centroide más cercano', 'Recalcular cada centroide como la media de sus puntos', 'Repetir hasta que las asignaciones no cambien (o 20 iteraciones)'] },
        { type: 'formula', expression: 'd²(x, c) = Σ_j (x_j − c_j)²   (distancia euclidiana al cuadrado)', explanation: 'La distancia euclidiana es la raíz de esta suma. Para asignar basta el cuadrado porque la raíz no cambia cuál centroide es el más cercano. Ejemplo (variables escaladas): el cliente 1 es (0,131429; 0,111111) y los centroides iniciales (clientes 0, 23 y 32) dan distancias 0,125714, 0,896548 y 0,909874: pertenece al grupo 0.' },
        { type: 'formula', expression: 'c_k = (1 / |G_k|) · Σ_{x ∈ G_k} x', explanation: 'El nuevo centroide es la media de los puntos del grupo. La media minimiza la suma de distancias al cuadrado: si se deriva Σ(x − c)² respecto de c y se iguala a cero, queda Σ(x − c) = 0, es decir, c = media.' },
        { type: 'formula', expression: 'inercia J = Σ_k Σ_{x ∈ G_k} d²(x, c_k)', explanation: 'Es la suma de cuadrados intragrupo. En el simulador se mide en cada iteración con los centroides previos a recalcularlos.' },
        { type: 'h', text: 'Por qué la inercia no crece entre iteraciones' },
        { type: 'p', text: 'Asignar cada punto a su centroide más cercano no puede aumentar J con los centroides fijos (cada punto escoge la distancia mínima). Recalcular los centroides como medias tampoco puede aumentarla con las asignaciones fijas (la media minimiza la suma de cuadrados). Por tanto, J no crece nunca; como el número de particiones posibles es finito, el algoritmo termina. Termina en un **mínimo local**: depende del inicio. En el caso, con K = 2 el inicio por los primeros puntos termina en 5,328687 y el inicio disperso en 4,43014; con K = 4, 0,785211 y 0,709821.' },
        { type: 'table', caption: 'Inercia por iteración en el caso (centroides previos)', headers: ['Caso', 'Inercia por iteración', 'Tamaños finales'], rows: [
            ['K = 3, inicio por los primeros', '12,245559 → 1,701699 → 0,881407', '14 / 12 / 14'],
            ['K = 3, inicio disperso (puntos 0, 23 y 32)', '2,206764 → 0,881407 (2 iteraciones)', '14 / 12 / 14'],
            ['K = 2, primeros', '13,777638 → 5,674206 → 5,328687', '14 / 26'],
            ['K = 4, disperso', '1,621497 → 0,709821', '14 / 7 / 14 / 5']
          ] },
        { type: 'p', text: '**Políticas del simulador:** el empate entre centroides se resuelve a favor del de menor índice; un grupo vacío conserva su centroide anterior y se informa; K debe ser un entero entre 1 y 40. Otras implementaciones reubican los centroides vacíos de otra forma.' }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import json
import numpy as np
datos = json.load(open("dataset.json", encoding="utf-8"))
c = datos["analitica"]["clientes"]
X = np.array([[f["consumo_mensual"], f["tickets_6m"]] for f in c], dtype=float)
Z = (X - X.min(axis=0)) / (X.max(axis=0) - X.min(axis=0))
# distancia del punto 1 a los tres centroides iniciales (puntos 0, 23, 32) y sin escalar
cen = Z[[0, 23, 32]]
d = np.sqrt(((Z[1] - cen) ** 2).sum(axis=1))
print("punto 1 (escalado)", Z[1].round(6).tolist(), "distancias a c0,c1,c2:", d.round(6).tolist())
print("sin escalar: punto 1 =", X[1].tolist(), "centroides =", X[[0,23,32]].tolist())
dr = np.sqrt(((X[1] - X[[0,23,32]]) ** 2).sum(axis=1)); print("distancias sin escalar:", dr.round(3).tolist())`, explanation: 'Verifica el ejemplo de distancia: con las variables escaladas el cliente 1 queda muy cerca del centroide 0 (0,125714). Sin escalar, las distancias a los mismos centroides son 22, 152,013 y 34,928: el consumo domina el cálculo.', output: `punto 1 (escalado) [0.131429, 0.111111] distancias a c0,c1,c2: [0.125714, 0.896548, 0.909874]
sin escalar: punto 1 = [65.0, 1.0] centroides = [[43.0, 1.0], [217.0, 3.0], [99.0, 9.0]]
distancias sin escalar: [22.0, 152.013, 34.928]` },
        { type: 'code', language: 'python', source: `import json
import numpy as np
from sklearn.cluster import KMeans

datos = json.load(open("dataset.json", encoding="utf-8"))
c = datos["analitica"]["clientes"]
X = np.array([[f["consumo_mensual"], f["tickets_6m"]] for f in c], dtype=float)
Z = (X - X.min(axis=0)) / (X.max(axis=0) - X.min(axis=0))      # escalado min-max a [0, 1]

def lloyd(Z, idx, max_iter=20):
    cen = Z[idx].copy(); previo = None
    for it in range(1, max_iter + 1):
        d2 = ((Z[:, None, :] - cen[None, :, :]) ** 2).sum(axis=2)  # distancia euclidiana al cuadrado
        asign = np.argmax(d2 <= d2.min(axis=1, keepdims=True) + 1e-12, axis=1)  # empate: menor índice
        inercia = d2[np.arange(len(Z)), asign].sum()                # suma de cuadrados intragrupo
        print(f"iteración {it}: inercia = {inercia:.6f}")
        if previo is not None and (asign == previo).all():
            return asign, cen, inercia
        for k in range(len(cen)):
            if (asign == k).any():                                  # un grupo vacío conserva su centroide
                cen[k] = Z[asign == k].mean(axis=0)                 # el centroide es la media del grupo
        previo = asign
    return asign, cen, inercia

# Inicio «disperso» de la clase para K = 3: puntos 0, 23 y 32
asign, cen, inercia = lloyd(Z, [0, 23, 32])
print("tamaños:", np.bincount(asign).tolist())

# Misma partida con scikit-learn (un solo inicio, sin aleatoriedad)
km = KMeans(n_clusters=3, init=Z[[0, 23, 32]], n_init=1).fit(Z)
print("scikit-learn: inercia =", round(km.inertia_, 6), "| tamaños:", np.bincount(km.labels_).tolist())

# Inercia frente a K (varios inicios aleatorios con semilla fija: otra política de inicio que la simulación)
for k in range(1, 7):
    m = KMeans(n_clusters=k, n_init=10, random_state=0).fit(Z)
    print(f"K={k}: inercia = {m.inertia_:.4f}")`, explanation: 'Implementa el algoritmo de Lloyd con las reglas del simulador sobre los 40 clientes escalados: imprime la inercia de cada iteración (2,206764 y 0,881407) y los tamaños 14, 12 y 14; scikit-learn con los mismos centroides iniciales da la misma inercia. Al final lista la inercia mínima hallada para K = 1 a 6 (con varios inicios aleatorios y semilla fija, política distinta de la del simulador).', output: `iteración 1: inercia = 2.206764
iteración 2: inercia = 0.881407
tamaños: [14, 12, 14]
scikit-learn: inercia = 0.881407 | tamaños: [14, 12, 14]
K=1: inercia = 8.8249
K=2: inercia = 4.4301
K=3: inercia = 0.8814
K=4: inercia = 0.6082
K=5: inercia = 0.4230
K=6: inercia = 0.3303` },
        { type: 'callout', tone: 'warning', title: 'Límites', text: 'K-Means supone grupos compactos y de tamaño parecido, es sensible al inicio y a los atípicos, y exige variables numéricas comparables. El simulador usa dos variables y 40 clientes sintéticos; no sustituye un análisis de segmentación real.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿Por qué recalcular el centroide como la media reduce o mantiene la inercia?', answer: 'Porque para un grupo fijo, la suma de distancias al cuadrado a un punto c es mínima cuando c es la media del grupo (la derivada se anula ahí). Cualquier otro punto da una suma mayor o igual, así que mover el centroide a la media no puede aumentar la inercia.' },
        { type: 'question', prompt: 'K = 3 con dos inicios distintos termina en la misma inercia (0,881407) pero K = 2 no (5,328687 frente a 4,43014). ¿Qué significa?', answer: 'Que el algoritmo converge a mínimos locales y el resultado depende del inicio. Para K = 3 los dos inicios llegan al mismo mínimo; para K = 2 uno queda en una partición peor. Por eso se prueban varios inicios y se compara la inercia.' },
        { type: 'question', prompt: '¿Qué hace el simulador si un grupo queda vacío?', answer: 'Conserva el centroide anterior y lo informa. Es una política de la clase: no recalcula el centroide de un grupo sin puntos (no existe media de un conjunto vacío) y deja constancia de que el grupo quedó vacío.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 38–39 (ejemplo de k-means) y p. 59 (escalado)' },
            { label: 'Profundización: Lloyd, S. (1982). Least squares quantization in PCM. IEEE Transactions on Information Theory, 28(2), 129–137; documentación oficial de scikit-learn (KMeans)' },
            { label: 'Elaboración didáctica: políticas del simulador (inicio, empate, grupo vacío, convergencia)' }
          ] }
      ]
    }
  },

  /* ---- 22 */
  'interpretar-grupos': {
    kind: 'academic',
    context: 'Tras agrupar hay que decidir cuántos grupos usar, comprobar el efecto de la escala e interpretar cada grupo con sus promedios sin confundir correlación con causa. Esta ampliación muestra la inercia frente a K, el efecto del escalado y el perfil de los tres grupos del caso.',
    concepts: ['k-means', 'inercia', 'centroide', 'escalamiento-variables', 'segmentacion', 'clustering', 'aprendizaje-no-supervisado'],
    guide: { section: '21–22. Clustering con K-Means' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Elegir K: inercia frente a K' },
        { type: 'p', text: 'La inercia siempre disminuye al aumentar K (con K = 40 sería 0, un grupo por cliente), de modo que minimizarla no sirve para elegir K. Se busca el punto donde añadir un grupo ya aporta poco (el «codo»), pero **no existe un codo universal**: puede ser ambiguo y la elección debe valorar también que los grupos sean interpretables y útiles.' },
        { type: 'table', caption: 'Inercia mínima hallada por K en el caso (varios inicios, semilla fija)', headers: ['K', 'Inercia', 'Reducción respecto de K − 1'], rows: [
            ['1', '8,8249', '—'],
            ['2', '4,4301', '4,3948'],
            ['3', '0,8814', '3,5487'],
            ['4', '0,6082', '0,2732'],
            ['5', '0,4230', '0,1852'],
            ['6', '0,3303', '0,0927']
          ] },
        { type: 'p', text: 'En este lote sintético el codo en K = 3 es claro: de 3 a 4 la mejora es pequeña frente a las anteriores. Con datos reales la curva suele ser más suave. Con el inicio disperso de la clase, K = 4 da 0,709821, mayor que el mínimo de 0,6082 hallado con más inicios: un recordatorio de que cada cifra depende del inicio.' },
        { type: 'h', text: 'Efecto de la escala' },
        { type: 'p', text: 'La distancia euclidiana suma las diferencias de todas las variables; si una tiene un rango mucho mayor, domina. Aquí `consumo_mensual` abarca 175 unidades (42 a 217) y `tickets_6m` solo 9 (0 a 9). Con min-max ambas pasan a [0, 1].' },
        { type: 'callout', tone: 'info', title: 'Sin escalar, en este lote, la partición no cambia', text: 'Con K = 3 los grupos resultan idénticos con o sin escala (cambia 0 de 780 pares de clientes), porque los grupos están muy separados en consumo y en tickets. El efecto aparece cuando una variable decide una asignación: un cliente hipotético con 65 de consumo y 8 tickets estaría más cerca del grupo de consumo bajo sin escalar (distancia 23,087 frente a 34,015) y más cerca del grupo de tickets altos escalado (0,224 frente a 0,788). Ese cliente no está en el lote; se calcula para ilustrar.' }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import json
import numpy as np
from sklearn.cluster import KMeans

datos = json.load(open("dataset.json", encoding="utf-8"))
c = datos["analitica"]["clientes"]
X = np.array([[f["consumo_mensual"], f["tickets_6m"]] for f in c], dtype=float)
Z = (X - X.min(axis=0)) / (X.max(axis=0) - X.min(axis=0))

print("rango de cada variable:", (X.max(axis=0) - X.min(axis=0)).tolist(), "-> rango escalado: 1 y 1")
sin = KMeans(n_clusters=3, n_init=10, random_state=0).fit(X)
con = KMeans(n_clusters=3, n_init=10, random_state=0).fit(Z)
print("tamaños sin escalar:", sorted(np.bincount(sin.labels_).tolist()), "| escalado:", sorted(np.bincount(con.labels_).tolist()))

# ¿Cuántos clientes quedan agrupados distinto? (se comparan las particiones, no los números de grupo)
mismo_sin = sin.labels_[:, None] == sin.labels_[None, :]
mismo_con = con.labels_[:, None] == con.labels_[None, :]
dif = (mismo_sin != mismo_con).sum() // 2
print("pares de clientes cuya pertenencia al mismo grupo cambia:", int(dif), "de", 40 * 39 // 2)
for k in range(3):
    g = X[sin.labels_ == k]
    print(f"sin escalar, grupo {k}: n={len(g)}, tickets_6m {int(g[:,1].min())}-{int(g[:,1].max())}, consumo {int(g[:,0].min())}-{int(g[:,0].max())}")

# Cliente HIPOTÉTICO (no está en el lote) para ver qué cambia en la asignación: 65 de consumo y 8 tickets
nuevo = np.array([65.0, 8.0])
cen = X[[0, 23, 32]]                                   # centroides iniciales de la clase (clientes 0, 23 y 32)
d_raw = np.sqrt(((nuevo - cen) ** 2).sum(axis=1))
rng = X.max(axis=0) - X.min(axis=0)
d_esc = np.sqrt((((nuevo - cen) / rng) ** 2).sum(axis=1))
print("distancias sin escalar:", d_raw.round(3).tolist(), "-> más cercano: c%d" % d_raw.argmin())
print("distancias escaladas  :", d_esc.round(3).tolist(), "-> más cercano: c%d" % d_esc.argmin())`, explanation: 'Compara K-Means con y sin escala (tamaños 12, 14 y 14 en ambos y ningún par de clientes cambia de grupo en este lote) y calcula las distancias del cliente hipotético con y sin escalar para ver cómo cambia la asignación.', output: `rango de cada variable: [175.0, 9.0] -> rango escalado: 1 y 1
tamaños sin escalar: [12, 14, 14] | escalado: [12, 14, 14]
pares de clientes cuya pertenencia al mismo grupo cambia: 0 de 780
sin escalar, grupo 0: n=12, tickets_6m 0-3, consumo 153-217
sin escalar, grupo 1: n=14, tickets_6m 0-2, consumo 42-68
sin escalar, grupo 2: n=14, tickets_6m 5-9, consumo 79-111
distancias sin escalar: [23.087, 152.082, 34.015] -> más cercano: c0
distancias escaladas  : [0.788, 1.031, 0.224] -> más cercano: c2` },
        { type: 'code', language: 'python', source: `import json
import numpy as np
import pandas as pd
from sklearn.cluster import KMeans

datos = json.load(open("dataset.json", encoding="utf-8"))
a = pd.DataFrame(datos["analitica"]["clientes"])
X = a[["consumo_mensual", "tickets_6m"]].astype(float)
Z = (X - X.min()) / (X.max() - X.min())
km = KMeans(n_clusters=3, init=Z.iloc[[0, 23, 32]].values, n_init=1).fit(Z)
a["grupo"] = km.labels_
perfil = a.groupby("grupo").agg(n=("cliente", "size"), consumo_medio=("consumo_mensual", "mean"),
                                tickets_medio=("tickets_6m", "mean"), antig_media=("meses_antiguedad", "mean"),
                                abandono=("abandono", "mean")).round(2)
print(perfil)
print(a.groupby("grupo")["abandono"].agg(["sum", "count"]).to_string())`, explanation: 'Perfila los tres grupos del caso con la variable `abandono`, que **no** se usó para agrupar: el grupo 0 (14 clientes) tiene consumo medio 53,57 y 1,00 tickets; el 1 (12 clientes), consumo 190,08 y 1,50 tickets; el 2 (14 clientes), consumo 93,43 y 7,07 tickets, con abandono 14 de 14 (100 %), frente a 5 de 14 (36 %) y 4 de 12 (33 %).', output: `        n  consumo_medio  tickets_medio  antig_media  abandono
grupo                                                         
0      14          53.57           1.00        22.93      0.36
1      12         190.08           1.50        28.58      0.33
2      14          93.43           7.07        25.43      1.00
       sum  count
grupo            
0        5     14
1        4     12
2       14     14` },
        { type: 'h', text: 'Cómo interpretar los grupos' },
        { type: 'list', items: [
            '**Nómbralos por lo que los distingue:** bajo consumo y pocos tickets; alto consumo; muchos tickets.',
            '**Contrasta con una variable no usada** (abandono) para validar utilidad, no para afirmar causa: muchos tickets y abandono van juntos, pero el agrupamiento no prueba que los tickets causen el abandono.',
            '**Pregunta por la acción:** un grupo es útil si lleva a una decisión distinta (por ejemplo, revisar la atención a clientes con muchos tickets).'
          ] },
        { type: 'callout', tone: 'warning', title: 'Límites', text: 'Son 40 clientes sintéticos y dos variables. Los porcentajes por grupo se calculan sobre 12 a 14 clientes; no son estimaciones generalizables.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿Por qué no se elige el K con la menor inercia?', answer: 'Porque la inercia disminuye siempre al aumentar K y llegaría a 0 con un grupo por cliente. La elección busca un equilibrio entre la reducción de inercia, la interpretabilidad y la utilidad de los grupos.' },
        { type: 'question', prompt: 'El grupo con muchos tickets tiene abandono de 14 de 14. ¿Se puede afirmar que los tickets causan el abandono?', answer: 'No. El agrupamiento muestra una asociación en estos datos sintéticos. Puede haber una causa común (mala experiencia del servicio), causalidad inversa o azar con pocos clientes. Para una causa se necesita otro diseño de análisis.' },
        { type: 'question', prompt: '¿Por qué se escalan las variables antes de K-Means aunque en este lote no cambie la partición?', answer: 'Porque el algoritmo usa distancias y una variable de rango grande domina las demás. Que no cambie aquí es una propiedad de estos datos bien separados, no de la técnica; con datos distintos el resultado podría diferir.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 38–39 (segmentación con k-means) y p. 59 (escalado)' },
            { label: 'Profundización: documentación oficial de scikit-learn (KMeans, advertencias sobre la escala)' },
            { label: 'Elaboración didáctica: inercia frente a K, cliente hipotético y perfil de grupos del caso' }
          ] }
      ]
    }
  },

  /* ---- 23 */
  'actividad-21': {
    kind: 'academic',
    context: 'Orientaciones para los pasos 6 a 8 de la Actividad 2.1 (integrar con una fuente adicional, definir una estrategia de almacenamiento y federación, y aplicar agregación y una técnica de clustering o de clasificación supervisada). La clase orienta; no resuelve la actividad ni añade criterios a la rúbrica.',
    concepts: ['integracion-datos', 'fusion-datos', 'agregacion-datos', 'clustering', 'clasificacion-supervisada', 'fuga-informacion', 'data-warehouse', 'data-lake', 'federacion-datos'],
    guide: { section: '23–25. Actividad 2.1 y cierre' },
    sections: {
      fundamentos: [
        { type: 'p', text: 'La Actividad 2.1 pondera el 50 % (Ruta de aprendizaje general, pp. 8–9). Su rúbrica incluye análisis de la calidad e integración (30 %), aplicación de técnicas de preparación y análisis (30 %, clustering o clasificación supervisada) y diseño de la estrategia de gestión, integración y gobernanza (25 %), y el documento técnico con sus evidencias (15 %) (Ruta general, pp. 8–11). La fecha del 19 de enero de 2027 procede del calendario del curso, no de los documentos institucionales; confirma la fecha vigente en el aula.' },
        { type: 'table', caption: 'Pasos 6 a 8 y dónde se trabajan', headers: ['Paso', 'Qué pide (Actividad 2.1, p. 4)', 'Dónde se trabaja en la clase'], rows: [
            ['6', 'Integrar el dataset con una fuente adicional; describir procedimiento, técnicas (fusión, transformación, agregación) y beneficios', 'Joins, cardinalidad, datos maestros y laboratorio de integración'],
            ['7', 'Estrategia con Data Warehouse, Data Lake o virtualización; mecanismos de federación, sincronización o data sharing; justificación técnica', 'Arquitecturas, métodos de federación y elección'],
            ['8', 'Agregación y transformaciones; clustering y clasificación supervisada; cómo la calidad y la integración influyen en el desempeño', 'Laboratorio de agregación, preparación sin fuga, árbol y K-Means']
          ] },
        { type: 'callout', tone: 'warning', title: 'Lo que esta clase no hace', text: 'No resuelve la actividad: el caso del operador de telecomunicaciones es didáctico y tu trabajo usa tu dataset público y una fuente adicional que eliges. Tampoco añade criterios a la rúbrica ni reproduce preguntas del cuestionario final (20 a 22 de enero de 2027, calendario del curso). El paso 9 (IA o Blockchain) se trabaja en la Clase 05.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Preguntas para orientar tu trabajo' },
        { type: 'list', items: [
            '**Paso 6:** ¿cuál es el grano de cada fuente? ¿qué clave usas y cuál es la cardinalidad esperada y observada? ¿cuántas filas esperas y cuántas obtienes? ¿qué hiciste con claves nulas, duplicados y huérfanos? ¿cómo reconcilias sumas?',
            '**Paso 7:** ¿qué criterios (frescura, variedad, historia, seguridad) justifican tu elección? ¿qué límite aceptas y cómo lo controlas? ¿qué mecanismo usas para compartir, intercambiar o sincronizar y cuál es tu fuente de verdad?',
            '**Paso 8:** ¿qué agregación es significativa y cuál es su denominador? ¿qué variables derivas y con qué fecha de corte? ¿cómo evitas la fuga (partición, escalado)? ¿por qué tu K o tu profundidad? ¿cómo interpretas métricas o grupos sin afirmar causas?',
            '**Calidad e integración:** ¿cómo cambiaron tus resultados al tratar (o no) los duplicados, los faltantes y los conflictos entre fuentes?'
          ] },
        { type: 'callout', tone: 'tip', title: 'Comprobación antes de entregar', text: 'Para cada cifra de tu trabajo, ¿puedes decir de qué filas sale, con qué grano y con qué reconciliación? Si no, todavía no es defendible. Los aspectos formales (documento, notebook ejecutado, conjunto de datos, carpeta pública, APA 7) están en la Actividad 2.1, pp. 3–5.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Tu tabla integrada tiene más filas que la tabla principal. ¿Qué revisas primero?', answer: 'La cardinalidad de la unión: si la clave se repite en el lado «muchos» (esperado en 1:N) o si hay duplicados inesperados de clave (un 1:1 que era N:1). Compara filas esperadas con obtenidas y reconcilia sumas antes de seguir; si hay expansión, agrega primero cada tabla al grano de análisis.' },
        { type: 'question', prompt: '¿Qué elementos debe tener la justificación técnica de una estrategia de almacenamiento y federación?', answer: 'El contexto y los criterios (frescura, variedad, historia, seguridad, consumidores), la opción elegida y las alternativas descartadas, el límite que se acepta y cómo se controla, y los mecanismos de compartir, intercambiar o sincronizar con su fuente de verdad. No basta con nombrar una tecnología.' },
        { type: 'references', items: [
            { label: 'Actividad 2.1, p. 4 (pasos 6 a 8) y pp. 3–5 (pasos previos y requisitos técnicos)' },
            { label: 'Ruta de aprendizaje general, pp. 8–9 y 11 (ponderación y rúbrica)' },
            { label: 'Calendario del curso (curso.js): entrega 19 de enero de 2027; cuestionario final 20 a 22 de enero de 2027' }
          ] }
      ]
    }
  },

  /* ---- 24 */
  'cierre': {
    kind: 'academic',
    context: 'Cierre de la Clase 04: cómo se encadenan integrar con claves y cardinalidad conocidas, elegir una arquitectura según el escenario, modelar con grano declarado y preparar variables sin fuga para clasificar y agrupar.',
    concepts: ['integracion-datos', 'cardinalidad-relacion', 'esquema-estrella', 'fuga-informacion', 'k-means', 'arbol-decision'],
    guide: { section: '23–25. Actividad 2.1 y cierre' },
    sections: {
      fundamentos: [
        { type: 'table', caption: 'Ideas centrales y la cifra que las ilustra', headers: ['Idea', 'Cifra del caso'], rows: [
            ['La cardinalidad determina las filas', 'Clientes (4) y facturas (6): INNER 5, LEFT 6, RIGHT 6, FULL 7, CROSS 24'],
            ['La expansión duplica sumas', 'Facturas con promociones: 505 600 antes y 805 500 después'],
            ['Las claves nulas dependen de la herramienta', 'INNER con claves nulas: 1 fila en SQL y 2 en pandas'],
            ['Integrar es decidir y registrar', '13 facturas válidas, F14 rechazada, F13 pendiente; 6 tickets asignados; 10 clientes y suma 1 406 800'],
            ['El grano manda sobre la agregación', 'Hogar: 457 300 correcto y 640 900 con el grano mal unido'],
            ['El promedio usa los valores presentes', 'Hogar: 457 300 / 7 = 65 328,57, no / 8'],
            ['La inercia no crece entre iteraciones', 'K = 3: 2,206764 → 0,881407'],
            ['Gini y umbral', 'Raíz 0,489796; `tickets_6m ≤ 4` deja 0,285714'],
            ['Métricas en prueba', 'Accuracy 83,3 %, precision 77,8 %, recall 100 %']
          ] },
        { type: 'callout', tone: 'tip', title: 'Para llevarse', text: 'Antes de unir, declara el grano y la cardinalidad; después de unir, reconcilia filas y sumas; antes de modelar, particiona; y nunca interpretes una cifra sin su denominador y su base de comparación.' }
      ],
      aplicacion: [
        { type: 'p', text: 'Una forma práctica de cerrar la sesión es repasar el recorrido completo con una sola pregunta por etapa. Al integrar: ¿qué clave une las fuentes, qué cardinalidad se espera y qué registros quedan rechazados, pendientes o en conflicto? Al elegir arquitectura: ¿el escenario exige consolidar, federar o virtualizar, y qué controles de gobierno acompañan esa decisión? Al modelar y agregar: ¿cuál es el grano del hecho y qué medidas se pueden sumar sin duplicarse? Al preparar el modelo: ¿la partición se hizo antes de ajustar escalados y codificaciones, y las métricas se informan por separado para entrenamiento y prueba?' },
        { type: 'p', text: 'Cada respuesta deja una evidencia verificable: un conteo de filas antes y después de unir, una suma que cuadra con la fuente, un registro de decisiones, una semilla fija. Esas evidencias son las que sostienen la interpretación del clustering y de la clasificación: si la tabla integrada duplicó filas o perdió registros, los grupos y las métricas describen el error de integración y no el comportamiento de los clientes.' },
        { type: 'list', items: [
            'Recorre el laboratorio de integración con tu propio conjunto y registra las decisiones.',
            'Prepara la justificación de la estrategia (paso 7) con los criterios de la clase.',
            'Para la Clase 05: calidad para aprendizaje automático, tecnologías emergentes y auditoría.'
          ] }
      ],
      repaso: [
        { type: 'question', prompt: 'Resume en dos frases por qué un JOIN correcto no garantiza una agregación correcta.', answer: 'Un JOIN correcto puede repetir filas de un lado según la cardinalidad, y sumar o promediar después multiplica los valores. Hay que llevar cada tabla al grano de la consulta, validar la cardinalidad y reconciliar sumas.' },
        { type: 'question', prompt: '¿Por qué una métrica de prueba alta no basta para confiar en un modelo entrenado con una tabla mal integrada?', answer: 'Porque la métrica solo mide la concordancia con las etiquetas de esa tabla: si la integración duplicó filas, asignó tickets a la persona equivocada o dejó fuera registros, el modelo aprende y se evalúa sobre esos mismos errores. La calidad y la integración condicionan lo que la métrica puede afirmar.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 60–70 (integración, fusión, agregación, federación y datos maestros)' },
            { label: 'Elaboración didáctica: cifras del caso sintético de la Clase 04' }
          ] }
      ]
    }
  },

  /* ---- 25 */
  'recursos': {
    kind: 'administrative',
    context: 'Cómo usar la guía de repaso y apoyo, el notebook de integración y analítica, los recursos complementarios y la documentación oficial de pandas, SQLite y scikit-learn.',
    concepts: ['integracion-datos'],
    guide: { section: '23–25. Actividad 2.1 y cierre' },
    sections: {
      fundamentos: [
        { type: 'table', caption: 'Materiales de la clase y su uso', headers: ['Recurso', 'Para qué sirve', 'Cómo usarlo'], rows: [
            ['Guía de repaso y apoyo (PDF)', 'Profundiza integración, joins, arquitecturas, modelado, agregación, variables, clasificación y clustering, con código verificado y ejercicios', 'Estudiar un tema completo o repasar antes de la actividad'],
            ['Notebook de integración y analítica', 'Laboratorio en Python, pandas y scikit-learn con las tres fuentes sintéticas, K-Means y el árbol con semilla fija', 'Ejecutar las celdas en orden e interpretar cada salida; en Google Colab hace falta cuenta de Google'],
            ['Recursos complementarios de la Clase 04', 'Orientaciones para los pasos 6 a 8, puente hacia la Clase 05 y documentación', 'Consultar cuando necesites una orientación puntual'],
            ['pandas: merge, join y concat', 'Uniones por clave y apilado; parámetros how, validate e indicator', 'Antes de unir tablas'],
            ['pandas: Group by', 'Agregaciones por grupo', 'Al agregar'],
            ['SQLite: SELECT y JOIN', 'Sintaxis de joins, GROUP BY y agregaciones', 'Al escribir consultas'],
            ['scikit-learn: K-Means y árboles', 'Algoritmo, inercia, escala, CART y Gini', 'Al aplicar clustering o clasificación']
          ] }
      ],
      aplicacion: [
        { type: 'list', items: [
            '**Antes de la actividad:** ejecuta el notebook y comprueba que obtienes las cifras de la clase (por ejemplo 10 clientes y suma 1 406 800), y luego aplica el procedimiento a tu conjunto.',
            '**Recursos externos:** verifica que el enlace siga disponible; la documentación oficial no sustituye la lectura del libro «Adquisición, gestión y gobernanza de datos».',
            '**Privacidad:** los datos de la clase son sintéticos; no subas datos personales reales a servicios externos.'
          ] },
        { type: 'callout', tone: 'tip', title: 'Orden de uso sugerido', text: 'Primero la guía para el concepto, luego el notebook para practicar y por último la documentación oficial para resolver dudas de sintaxis.' }
      ]
    }
  },

  /* ---- 26 */
  'contingencia-granularidad': {
    kind: 'academic',
    context: 'Cuando se unen dos tablas de grano distinto por una clave compartida y luego se suma una medida, la medida se repite. Esta diapositiva de contingencia muestra el error con el caso (Hogar 640 900 en lugar de 457 300), cómo detectarlo y cómo corregirlo agregando primero.',
    concepts: ['grano-hecho', 'granularidad', 'expansion-filas', 'duplicacion-metricas', 'agregacion-datos', 'cardinalidad-relacion', 'tabla-hechos'],
    guide: { section: 'Contingencia: granularidad y Accuracy' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'El error' },
        { type: 'p', text: 'La tabla de facturas tiene grano **factura** (13 filas válidas) y la de tickets asignados, grano **ticket** (6 filas). Si se unen por cliente con LEFT JOIN, un cliente con 3 tickets repite sus facturas 3 veces: la relación es N:M entre hechos. El resultado tiene 17 filas y la suma de `valor` por segmento deja de ser correcta.' },
        { type: 'table', caption: 'Suma de `valor` por segmento', headers: ['Segmento', 'Correcta (grano factura)', 'Tras unir con tickets (LEFT)', 'Diferencia'], rows: [
            ['Empresa', '949 500', '949 500', '0'],
            ['Hogar', '457 300', '640 900', '+183 600'],
            ['Total', '1 406 800', '1 590 400', '+183 600']
          ] },
        { type: 'p', text: 'Empresa no cambia porque sus clientes con facturas (C02, C05, C08, C10) tienen a lo sumo un ticket; el único cliente con varios tickets es C01 (Hogar, 3 tickets, 2 facturas de 45 900): sus dos facturas pasan de aparecer 2 veces a 6, con +183 600 = 4 × 45 900. Con INNER (solo clientes con tickets) la suma de Hogar sería 515 100 (+57 800) y la de Empresa 379 800 (−569 700): se pierde y se duplica a la vez.' },
        { type: 'callout', tone: 'warning', title: 'Es el mismo problema de la cardinalidad', text: 'Los dos lados tienen varias filas por cliente (N:M). La regla de la clase aplica: llevar cada tabla al grano de la consulta antes de unirla.' }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))["fuentes"]
crm = pd.DataFrame(datos["crm_clientes"]).drop_duplicates("customer_id")
erp = pd.DataFrame(datos["erp_facturas"])
sop = pd.DataFrame(datos["soporte_tickets"])

erp["customer_id"] = erp["id_cliente"].map(lambda n: None if pd.isna(n) else f"C{int(n):02d}")
erp["valor"] = pd.to_numeric(erp["valor"].replace("", None))
fact = erp[erp["customer_id"].isin(crm["customer_id"])].merge(crm[["customer_id", "segmento"]], on="customer_id")

# Tickets asignados por correo (resultado del laboratorio): grano = ticket
correo = crm.set_index(crm["email"])["customer_id"]
sop["customer_id"] = sop["correo"].str.strip().str.lower().map(correo)
tickets = sop.dropna(subset=["customer_id"])
print("facturas:", len(fact), "| tickets asignados:", len(tickets), "| suma correcta:", int(fact["valor"].sum()))

# Error: unir dos tablas de grano distinto por cliente y luego sumar la medida de la más fina
mal = fact.merge(tickets[["customer_id", "ticket"]], on="customer_id", how="left")
print("filas tras el JOIN:", len(mal), "| suma:", int(mal["valor"].sum()))
print(mal.groupby("segmento")["valor"].sum().to_dict())

# Control: validate= detecta que no es many_to_one
try:
    fact.merge(tickets[["customer_id", "ticket"]], on="customer_id", validate="many_to_one")
except pd.errors.MergeError as e:
    print("validate='many_to_one' ->", e)

# Corrección: llevar los tickets al grano cliente ANTES de unir
t_cli = tickets.groupby("customer_id").agg(n_tickets=("ticket", "count")).reset_index()
bien = fact.merge(t_cli, on="customer_id", how="left", validate="many_to_one")
print("filas tras agregar primero:", len(bien), "| suma:", int(bien["valor"].sum()))
print(bien.groupby("segmento")["valor"].sum().to_dict())`, explanation: 'Reproduce el error (17 filas, suma 1 590 400 y Hogar 640 900), muestra que `validate=\'many_to_one\'` lo detecta con un error y corrige llevando los tickets al grano cliente antes de unir (13 filas, suma 1 406 800, Hogar 457 300).', output: `facturas: 13 | tickets asignados: 6 | suma correcta: 1406800
filas tras el JOIN: 17 | suma: 1590400
{'Empresa': 949500.0, 'Hogar': 640900.0}
validate='many_to_one' -> Merge keys are not unique in right dataset; not a many-to-one merge
filas tras agregar primero: 13 | suma: 1406800
{'Empresa': 949500.0, 'Hogar': 457300.0}` },
        { type: 'h', text: 'Controles' },
        { type: 'list', items: [
            '**Declarar el grano** de cada tabla antes de unirla.',
            '**Validar la cardinalidad** con `validate=` o contando filas por clave.',
            '**Reconciliar la suma** con el total del origen antes y después de unir.',
            '**Agregar antes de unir** cuando las tablas tengan grano distinto.'
          ] }
      ],
      repaso: [
        { type: 'question', prompt: 'Hogar pasa de 457 300 a 640 900 al unir con tickets. ¿De dónde sale la diferencia de 183 600?', answer: 'De C01: tiene dos facturas de 45 900 y tres tickets; tras el LEFT JOIN cada factura aparece 3 veces en lugar de 1, así que el valor suma 2 × 3 × 45 900 = 275 400 en vez de 91 800, es decir, +183 600. Los demás clientes de Hogar tienen a lo sumo un ticket.' },
        { type: 'question', prompt: '¿Cómo corregirías la consulta para obtener `valor` por segmento junto con el número de tickets?', answer: 'Agrupando primero los tickets por cliente (una fila por cliente con `n_tickets`) y uniendo ese resultado a las facturas con una relación muchos a uno; después se suma `valor` por segmento. La suma debe coincidir con la de las facturas (457 300 y 949 500).' },
        { type: 'references', items: [
            { label: 'Profundización: Kimball & Ross (2013), grano en el modelado dimensional' },
            { label: 'Elaboración didáctica: error de granularidad del caso (tests/fixtures/c04/expected.json)' }
          ] }
      ]
    }
  },

  /* ---- 27 */
  'contingencia-accuracy': {
    kind: 'academic',
    context: 'La palabra Accuracy tiene dos sentidos en el curso: la dimensión de calidad de datos del libro (Clase 03) y la métrica de clasificación. Además, un accuracy alto puede ser engañoso si una clase domina. Esta contingencia los separa y compara el árbol con un clasificador trivial.',
    concepts: ['accuracy-clasificacion', 'precision-clasificacion', 'recall-clasificacion', 'exactitud-datos', 'matriz-confusion', 'calidad-datos'],
    guide: { section: 'Contingencia: granularidad y Accuracy' },
    sections: {
      fundamentos: [
        { type: 'table', caption: 'Dos sentidos de Accuracy', headers: ['Aspecto', 'Precisión (Accuracy) de calidad de datos', 'Accuracy de clasificación'], rows: [
            ['Dónde aparece', '«Adquisición, gestión y gobernanza de datos», Clase 03', 'Evaluación de modelos de clasificación (profundización)'],
            ['Qué mide', 'Qué tan cerca está un dato de la realidad', 'Proporción de predicciones correctas: (VP + VN) / n'],
            ['Objeto evaluado', 'Los datos', 'Un modelo y su partición de prueba'],
            ['Ejemplo', 'Un correo que coincide con la fuente de referencia', '83,3 % en prueba del caso']
          ] },
        { type: 'p', text: 'De manera análoga, la **Precision** de clasificación (VP / (VP + FP)) no es la precisión de una medida (repetibilidad o cifras significativas). Esta separación es una decisión didáctica de la clase para evitar confusiones entre la Clase 03 y la 04.' },
        { type: 'h', text: 'Un accuracy alto no basta' },
        { type: 'p', text: 'En la prueba, 7 de 12 clientes abandonan (58,3 %). Un clasificador trivial que **siempre** prediga abandono acierta esos 7 y falla 5: accuracy 58,3 %, precision 58,3 %, recall 100 %. El árbol alcanza 83,3 %, 77,8 % y 100 %: mejora la accuracy en 25 puntos y la precision en 19,5. Sin esta comparación, 83,3 % no dice si el modelo aporta algo; con clases muy desbalanceadas (por ejemplo, 95 % de una clase) el modelo trivial obtendría un accuracy alto sin detectar nada.' }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import json
import pandas as pd
from sklearn.dummy import DummyClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score

datos = json.load(open("dataset.json", encoding="utf-8"))
a = pd.DataFrame(datos["analitica"]["clientes"])
V = ["tickets_6m", "meses_antiguedad", "pagos_tardios"]
tr, te = a[a["conjunto"] == "entrenamiento"], a[a["conjunto"] == "prueba"]
print("proporción de abandono  entrenamiento:", round(tr["abandono"].mean(), 3), "| prueba:", round(te["abandono"].mean(), 3))

for estrategia in ["most_frequent", "constant"]:
    kw = {"constant": 1} if estrategia == "constant" else {}
    base = DummyClassifier(strategy=estrategia, **kw).fit(tr[V], tr["abandono"])
    p = base.predict(te[V])
    print(f"{estrategia:<14} accuracy={accuracy_score(te['abandono'], p):.3f} "
          f"precision={precision_score(te['abandono'], p):.3f} recall={recall_score(te['abandono'], p):.3f}")`, explanation: 'Compara con `DummyClassifier`: la proporción de abandono es 0,571 en entrenamiento y 0,583 en prueba, y el clasificador trivial obtiene 0,583 de accuracy y de precision y 1,0 de recall. El árbol obtiene 0,833, 0,778 y 1,0.', output: `proporción de abandono  entrenamiento: 0.571 | prueba: 0.583
most_frequent  accuracy=0.583 precision=0.583 recall=1.000
constant       accuracy=0.583 precision=0.583 recall=1.000` },
        { type: 'list', items: [
            '**Siempre reporta una base de comparación** (clase mayoritaria o regla simple).',
            '**Acompaña el accuracy con la matriz**, precision y recall.',
            '**Nombra la métrica completa** («accuracy de clasificación» o «precisión (Accuracy) de calidad») para no mezclar conceptos.'
          ] },
        { type: 'callout', tone: 'warning', title: 'Límite', text: 'Con 12 clientes de prueba las diferencias entre modelos son poco fiables: un cliente cambia 8,3 puntos de accuracy.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿Qué accuracy tiene un clasificador que siempre predice abandono en la prueba del caso y por qué importa?', answer: '58,3 % (7 de 12). Importa porque es la base de comparación: el árbol (83,3 %) debe mejorar esa base para aportar valor; un accuracy aislado no dice si el modelo es bueno.' },
        { type: 'question', prompt: 'Un informe de calidad dice «precisión (Accuracy) del 100 %». ¿Es lo mismo que un modelo con accuracy de 100 %?', answer: 'No. El primero indica que los datos verificables coinciden con una referencia de la realidad (dimensión de calidad); el segundo, que un modelo clasificó bien todos los casos de una partición de prueba. Son conceptos y objetos distintos.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja (Clase 03): precisión (Accuracy) como dimensión de calidad' },
            { label: 'Profundización: documentación oficial de scikit-learn (métricas de clasificación y DummyClassifier)' },
            { label: 'Elaboración didáctica: comparación con la clase mayoritaria en el caso' }
          ] }
      ]
    }
  }

} });
