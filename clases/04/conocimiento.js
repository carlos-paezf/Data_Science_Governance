/* Clase 04 · catálogo de conceptos nuevos (fuente única de biblioteca, glosario y búsqueda). Contrato: docs/fases/02/contratos.md §2.2 */
/* Los ejemplos usan el caso sintético de tests/fixtures/c04/dataset.json (operador ficticio de telecomunicaciones; CRM, ERP, soporte, planes y promociones):
   no hay datos reales. Cifras de referencia: tests/fixtures/c04/expected.json. Plan: docs/fases/03c/plan-academico.md.
   Rotulado: «“Adquisición, gestión y gobernanza de datos”, p. N» solo respalda lo que el libro dice; los casos, los criterios de comparación y los cálculos son elaboración didáctica;
   Lakehouse, virtualización, modelado dimensional detallado (grano, aditividad), CART/Gini, métricas de clasificación y fuga de información son profundización
   de literatura externa. Las simulaciones son pedagógicas, no infraestructura real, y no se dan cifras universales de costo ni de latencia.
   «Accuracy» de clasificación (proporción de predicciones correctas) no es la dimensión de calidad «precisión (Accuracy)» de la Clase 03. */
(function () {
  const G = {
    puente: '01–02. De la calidad a la integración',
    integ: '03–04. Integración, consolidación y federación',
    joins: '05–08. Joins, cardinalidad y conflictos',
    arq: '09–11. Arquitecturas analíticas',
    modelado: '12–13. Modelado dimensional y datos maestros',
    lab: '15–17. Laboratorio de integración, agregación y variables',
    clasif: '18–20. Clasificación supervisada',
    clust: '21–22. Clustering con K-Means',
    conting: 'Contingencia: granularidad y Accuracy'
  };
  const guia = seccion => ({ label: 'Guía de repaso y apoyo, Clase 04: ' + seccion });
  const libro = pags => ({ label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, ' + pags });
  const act = pags => ({ label: 'Actividad 2.1, ' + pags });
  const DID = { label: 'Elaboración didáctica de la Clase 04 (no proviene del libro «Adquisición, gestión y gobernanza de datos»)' };
  const KIMBALL = { label: 'Kimball, R. y Ross, M. (2013). The data warehouse toolkit (3.ª ed.). Wiley (profundización: literatura externa)' };
  const ARMBRUST = { label: 'Armbrust, M., Ghodsi, A., Xin, R. y Zaharia, M. (2021). Lakehouse: A new generation of open platforms that unify data warehousing and advanced analytics. CIDR 2021 (profundización: literatura externa)' };
  const BREIMAN = { label: 'Breiman, L., Friedman, J., Olshen, R. y Stone, C. (1984). Classification and regression trees. Wadsworth (profundización: literatura externa)' };
  const KAUFMAN = { label: 'Kaufman, S., Rosset, S., Perlich, C. y Stitelman, O. (2012). Leakage in data mining: Formulation, detection, and avoidance. ACM TKDD, 6(4), 1–21 (profundización: literatura externa)' };
  const LLOYD = { label: 'Lloyd, S. (1982). Least squares quantization in PCM. IEEE Transactions on Information Theory, 28(2), 129–137 (profundización: literatura externa)' };
  const pandasMerge = { label: 'Documentación de pandas: merge, join y concat', href: 'https://pandas.pydata.org/docs/user_guide/merging.html' };
  const pandasGroupby = { label: 'Documentación de pandas: Group by', href: 'https://pandas.pydata.org/docs/user_guide/groupby.html' };
  const sqliteSelect = { label: 'Documentación de SQLite: SELECT y JOIN', href: 'https://www.sqlite.org/lang_select.html' };
  const skKmeans = { label: 'Documentación de scikit-learn: Clustering (K-Means)', href: 'https://scikit-learn.org/stable/modules/clustering.html#k-means' };
  const skTree = { label: 'Documentación de scikit-learn: Árboles de decisión', href: 'https://scikit-learn.org/stable/modules/tree.html' };

  AcademicRegistry.define('04', { concepts: [

    /* ---------- Integración ---------- */
    {
      id: 'integracion-datos', name: 'Integración de datos', english: 'Data integration', aliases: ['data integration', 'integrar fuentes', 'unificar datos', 'integración y federación'],
      category: 'Integración', topic: 'integracion',
      definition: 'Proceso de reunir los datos de varias fuentes de una organización para ofrecer una vista única, con buena calidad, sin contradicciones y disponible para quien la necesita.',
      explanation: 'El libro «Adquisición, gestión y gobernanza de datos» (pp. 60–61) la presenta como reunir los datos de la organización con calidad y sin contradicciones, y distingue dos caminos: consolidar los datos en un lugar (ETL hacia un Data Warehouse o un Data Lake) o dejarlos en sus fuentes y consultarlos de forma unificada (federación). Integrar no es solo unir tablas: exige alinear esquemas y significados, resolver duplicados y conflictos y conservar la trazabilidad. Se apoya en la calidad medida en la Clase 03: integrar datos sin validar traslada sus defectos a la tabla integrada.',
      example: 'Tres sistemas del operador ficticio describen al mismo cliente: el CRM (11 filas), el ERP de facturación (15 filas) y el sistema de soporte (8 tickets). Tras mapear claves, homogeneizar, validar y resolver conflictos, la tabla integrada queda con 10 clientes y una suma de valor de 1 406 800, y la evidencia registra qué se rechazó, qué quedó pendiente y qué se consolidó.',
      related: ['consolidacion-datos', 'federacion-datos', 'fuente-heterogenea', 'fusion-datos', 'etl', 'calidad-datos', 'linaje'],
      slides: ['integracion-federacion', 'compatibilidad-linaje', 'laboratorio-integracion', 'puente-clases'], guideSection: G.integ,
      references: [guia(G.integ), libro('pp. 60–61 (2.5) y glosario, pp. 92–95'), act('p. 4 (paso 6)')]
    },
    {
      id: 'consolidacion-datos', name: 'Consolidación de datos', english: 'Data consolidation', aliases: ['integración física', 'replicar y centralizar', 'consolidar fuentes', 'data consolidation'],
      category: 'Integración', topic: 'integracion',
      definition: 'Estrategia de integración que copia los datos de las fuentes a un repositorio común, normalmente mediante un proceso ETL, y los consulta desde allí.',
      explanation: 'El libro (pp. 60–62) la asocia al ETL y a los centros de información, el Data Warehouse y el Data Lake: extraer, limpiar, normalizar a un modelo común y cargar. Su ventaja es que el consumo ocurre sobre una copia ya preparada, con historia y con reglas aplicadas una sola vez; su costo es mantener copias, procesos de carga y la sincronía con las fuentes. Es una decisión de arquitectura, no una propiedad de los datos: la clase compara cuándo conviene consolidar y cuándo conviene federar.',
      example: 'Las 13 facturas válidas del ERP, ya homogeneizadas (valor numérico, clave de cliente en formato C01), se cargan junto con los 10 clientes consolidados del CRM en una única tabla integrada. Las consultas posteriores leen esa copia y no los sistemas de origen.',
      related: ['integracion-datos', 'federacion-datos', 'etl', 'elt', 'data-warehouse', 'data-lake'],
      slides: ['integracion-federacion', 'eleccion-arquitectura', 'arquitecturas-analiticas'], guideSection: G.integ,
      references: [guia(G.integ), libro('pp. 60–62 (2.5 y 2.5.1)')]
    },
    {
      id: 'federacion-datos', name: 'Federación de datos', english: 'Data federation', aliases: ['data federation', 'integración lógica', 'vista unificada', 'consulta federada', 'federar fuentes'],
      category: 'Integración', topic: 'integracion',
      definition: 'Estrategia de integración en la que los datos permanecen en sus fuentes y se consultan mediante vistas unificadas, sin copiarlos a un repositorio central.',
      explanation: 'El libro (pp. 60–61 y 67–69) la presenta como alternativa cuando replicar no es factible por seguridad, costo o rendimiento, y subraya la autonomía de cada sistema fuente. Se materializa con compartición, intercambio y sincronización de datos. Reduce las copias, pero hereda la disponibilidad, el rendimiento y la calidad de cada fuente, y exige acuerdos y controles entre sistemas. Las simulaciones de la clase son pedagógicas: no miden costos ni latencias reales.',
      example: 'Supuesto didáctico: si el ERP no puede copiarse fuera de su sistema por restricciones de seguridad, una vista federada consulta el CRM y el ERP donde viven y los combina por la clave de cliente en el momento de la consulta; los 11 clientes del CRM y las 15 facturas del ERP nunca se replican en un tercer lugar.',
      related: ['virtualizacion-datos', 'consolidacion-datos', 'integracion-datos', 'data-sharing', 'data-exchange', 'sincronizacion-datos'],
      slides: ['integracion-federacion', 'metodos-federacion', 'eleccion-arquitectura'], guideSection: G.integ,
      references: [guia(G.integ), libro('pp. 60–61 (2.5) y pp. 67–69 (2.5.3)'), act('p. 4 (paso 7)')]
    },
    {
      id: 'virtualizacion-datos', name: 'Virtualización de datos', english: 'Data virtualization', aliases: ['data virtualization', 'capa virtual de datos', 'vistas virtualizadas', 'capa semántica virtual'],
      category: 'Integración', topic: 'arquitecturas',
      definition: 'Capa lógica que expone datos de varias fuentes como si fueran una sola, sin moverlos, y que aplica traducciones y reglas de acceso al consultarlos. Es profundización de literatura externa.',
      explanation: 'El libro (pp. 60–61) menciona vistas unificadas «o virtualizadas» al describir la federación, y la Actividad 2.1 (paso 7) nombra la virtualización entre las opciones de estrategia. La clase la trata como una forma de federación con énfasis en la capa de acceso: ofrece un punto único de consulta y de control, pero cada consulta depende de las fuentes subyacentes. Los matices de producto o de rendimiento son profundización y no se cuantifican aquí.',
      example: 'Una vista virtual llamada clientes_integrados traduce id_cliente entero a C01 y el código de tipo R/B a Hogar/Empresa en el momento de consultar, de modo que el analista ve un esquema único aunque el CRM y el ERP no cambian.',
      related: ['federacion-datos', 'mapeo-columnas', 'compatibilidad-esquema', 'data-lakehouse', 'metadatos'],
      slides: ['arquitecturas-analiticas', 'eleccion-arquitectura', 'integracion-federacion'], guideSection: G.arq,
      references: [guia(G.arq), libro('pp. 60–61 (vistas unificadas o virtualizadas)'), act('p. 4 (paso 7)')]
    },
    {
      id: 'fuente-heterogenea', name: 'Fuente heterogénea', english: 'Heterogeneous source', aliases: ['fuentes heterogéneas', 'heterogeneidad de fuentes', 'sistemas fuente', 'fuentes diversas'],
      category: 'Integración', topic: 'integracion',
      definition: 'Fuente de datos que difiere de las demás en formato, esquema, tipos, claves, granularidad o significado, de modo que no puede combinarse sin reconciliar esas diferencias.',
      explanation: 'El libro (pp. 61–62) enumera fuentes relacionales, planos, CSV, XML y hojas de cálculo como orígenes del Data Warehouse, y recuerda que gran parte de los datos no está estructurada. La heterogeneidad aparece en varios planos: técnico (formato y tipo), estructural (nombres de columnas y claves), semántico (qué significa un valor) y de granularidad (qué representa una fila). Detectarla es el primer paso de la integración y alimenta el mapeo de columnas.',
      example: 'El CRM tiene granularidad de cliente con customer_id texto; el ERP, de factura (cliente por periodo) con id_cliente entero y valor como texto; el soporte, de ticket y vinculado por correo. Tres fuentes, tres claves y tres granularidades.',
      related: ['compatibilidad-esquema', 'compatibilidad-semantica', 'mapeo-columnas', 'granularidad', 'integracion-datos'],
      slides: ['compatibilidad-linaje', 'laboratorio-integracion'], guideSection: G.integ,
      references: [guia(G.integ), libro('pp. 61–62 (2.5.1)')]
    },
    {
      id: 'compatibilidad-esquema', name: 'Compatibilidad de esquema', english: 'Schema compatibility', aliases: ['esquemas compatibles', 'diferencias de esquema', 'tipos de datos incompatibles', 'schema matching'],
      category: 'Integración', topic: 'integracion',
      definition: 'Grado en que los nombres de columna, los tipos de dato, las claves y la estructura de dos fuentes permiten combinarlas sin pérdida ni error.',
      explanation: 'Se resuelve antes de unir: columnas equivalentes con nombres distintos se mapean, los tipos se convierten (por ejemplo, texto a número) y las claves se llevan a un mismo formato. Un esquema compatible no garantiza que los significados coincidan: eso es compatibilidad semántica. Es elaboración didáctica sobre el procedimiento de transformación del libro (pp. 66–67).',
      example: 'El CRM nombra la clave customer_id (texto «C01»); el ERP la llama id_cliente (entero 1); la columna valor del ERP llega como texto y una factura la trae vacía. Tras convertir, hay 14 valores numéricos y 1 faltante, y las claves quedan en el formato C01.',
      related: ['compatibilidad-semantica', 'mapeo-columnas', 'fuente-heterogenea', 'transformacion-datos', 'estandarizacion-datos'],
      slides: ['compatibilidad-linaje', 'laboratorio-integracion'], guideSection: G.integ,
      references: [guia(G.integ), libro('pp. 66–67 (transformación)'), DID]
    },
    {
      id: 'compatibilidad-semantica', name: 'Compatibilidad semántica', english: 'Semantic compatibility', aliases: ['conflicto semántico', 'mismo nombre distinto significado', 'significado de los datos', 'semantic conflict'],
      category: 'Integración', topic: 'integracion',
      definition: 'Grado en que dos fuentes dan el mismo significado y las mismas reglas de uso a los valores que parecen equivalentes.',
      explanation: 'Dos columnas pueden tener el mismo tipo y la misma clave y aun así contradecirse: una conversión de tipo no resuelve un conflicto de significado. Se decide con una fuente de verdad y se documenta en lugar de promediar o elegir al azar. Es elaboración didáctica; el libro (pp. 68–70) la enmarca al hablar de reglas para unificar y gobernar datos maestros.',
      example: 'El cliente C05 figura como Empresa en el CRM y como Hogar en el ERP (donde el tipo es el código R o B). Se declara el CRM como fuente de verdad del segmento y se conserva Empresa; el conflicto queda en la evidencia con ese motivo.',
      related: ['compatibilidad-esquema', 'fuente-verdad', 'datos-maestros', 'reconciliacion-entidades', 'trazabilidad'],
      slides: ['compatibilidad-linaje', 'datos-maestros', 'laboratorio-integracion'], guideSection: G.integ,
      references: [guia(G.integ), libro('pp. 68–70 (MDM)'), DID]
    },
    {
      id: 'mapeo-columnas', name: 'Mapeo de columnas', english: 'Column mapping', aliases: ['mapeo de esquemas', 'diccionario de correspondencias', 'column mapping', 'correspondencia de campos'],
      category: 'Integración', topic: 'integracion',
      definition: 'Tabla de correspondencias que declara qué columna de cada fuente equivale a qué columna del esquema común y qué transformación se aplica a sus valores.',
      explanation: 'Es el artefacto que vuelve reproducible la integración: lista origen, destino, regla de conversión y fuente de verdad. Se versiona como las demás reglas de negocio (libro, pp. 66–67) y es parte del linaje. Un mapeo que solo renombra columnas es insuficiente cuando los valores también cambian de código o de tipo.',
      example: 'customer_id (CRM) = id_cliente convertido a «C» más dos dígitos (ERP): 1 pasa a C01 y 11 pasa a C11. El código tipo R pasa a Hogar y B a Empresa. En soporte, el correo se normaliza (minúsculas, sin espacios) y se compara con el email del CRM.',
      related: ['compatibilidad-esquema', 'clave-integracion', 'linaje', 'metadatos', 'transformacion-datos'],
      slides: ['compatibilidad-linaje', 'laboratorio-integracion'], guideSection: G.integ,
      references: [guia(G.integ), libro('pp. 66–67 (transformación documentada y versionada)'), DID]
    },
    {
      id: 'fusion-datos', name: 'Fusión de datos (Data Merging)', english: 'Data merging', aliases: ['data merging', 'merge', 'unir tablas', 'combinar conjuntos', 'fusión'],
      category: 'Joins y cardinalidad', topic: 'joins',
      definition: 'Combinación de registros de dos conjuntos mediante una o más claves de unión, de modo que los datos de una misma entidad queden en una sola fila.',
      explanation: 'El libro (pp. 64–65 y glosario) la define con claves de unión (ID, código, fecha o un atributo común) y presenta los tipos Inner Join, Left Join y Outer Join. El resultado depende del tipo de unión, de la cardinalidad de la relación y de la calidad de las claves; por eso se verifica el número de filas y las sumas antes y después. En pandas se hace con merge y en SQL con JOIN.',
      example: 'Unir los 4 clientes de un escenario con 6 facturas por la clave de cliente da 5 filas con inner, 6 con left, 6 con right y 7 con full. La unión es la misma operación; lo que cambia es qué registros sin pareja se conservan.',
      related: ['inner-join', 'left-join', 'right-join', 'full-outer-join', 'clave-integracion', 'cardinalidad-relacion'],
      slides: ['fusion-joins', 'cardinalidad', 'laboratorio-integracion'], guideSection: G.joins,
      references: [guia(G.joins), libro('pp. 64–65 (2.5.2, Figura 14) y glosario'), pandasMerge]
    },
    {
      id: 'clave-integracion', name: 'Clave de integración', english: 'Join key', aliases: ['clave de unión', 'join key', 'clave de enlace', 'atributo fuerte', 'clave común'],
      category: 'Joins y cardinalidad', topic: 'joins',
      definition: 'Atributo o conjunto de atributos que identifica a la misma entidad en fuentes distintas y se usa para emparejar sus registros.',
      explanation: 'El libro (p. 64) habla de claves de unión como ID, código, fecha o atributo común, y (p. 70) reconoce el correo como atributo fuerte para vincular registros. Una clave sirve si es única en el lado que se supone único, está normalizada (formato, mayúsculas, espacios) y no tiene nulos. Si no cumple, la unión duplica, pierde o empareja filas incorrectas. No es lo mismo que la clave primaria de una tabla, aunque suela apoyarse en ella.',
      example: 'Entre CRM y ERP la clave es el identificador de cliente tras mapearlo al formato C01. Entre CRM y soporte es el correo normalizado: el ticket T01 llega con «ANA.RUIZ@correo.test » (mayúsculas y un espacio) y solo empareja con C01 tras normalizarlo.',
      related: ['clave-primaria', 'clave-foranea', 'mapeo-columnas', 'fusion-datos', 'semantica-nulos-join', 'cardinalidad-relacion'],
      slides: ['fusion-joins', 'claves-nulas', 'compatibilidad-linaje', 'laboratorio-integracion'], guideSection: G.joins,
      references: [guia(G.joins), libro('p. 64 (claves de unión) y p. 70 (atributo fuerte)')]
    },
    {
      id: 'inner-join', name: 'Inner Join', english: 'Inner join', aliases: ['inner', 'unión interna', 'intersección de claves', 'how="inner"'],
      category: 'Joins y cardinalidad', topic: 'joins',
      definition: 'Unión que conserva solo las filas cuya clave existe en ambas tablas.',
      explanation: 'El libro (pp. 64–65) la describe como la unión que devuelve solo las coincidencias. Es la más estricta: descarta sin aviso los registros sin pareja de cualquiera de los dos lados, de modo que puede reducir una suma o un conteo. Conviene contrastar su número de filas con el de un left join para ver qué se perdió.',
      example: 'Clientes (4) con facturas (6): inner devuelve 5 filas. Se pierden C09, que no tiene facturas, y la factura F13 del cliente C11, que no está en la tabla de clientes; la suma de valor baja de 597 400 a 551 500.',
      related: ['left-join', 'right-join', 'full-outer-join', 'fusion-datos', 'registro-huerfano'],
      slides: ['fusion-joins', 'cardinalidad'], guideSection: G.joins,
      references: [guia(G.joins), libro('pp. 64–65 (2.5.2)'), pandasMerge, sqliteSelect]
    },
    {
      id: 'left-join', name: 'Left Join', english: 'Left join', aliases: ['left outer join', 'unión izquierda', 'how="left"', 'conserva la tabla izquierda'],
      category: 'Joins y cardinalidad', topic: 'joins',
      definition: 'Unión que conserva todas las filas de la tabla izquierda y completa con vacíos las columnas de la derecha cuando no hay pareja.',
      explanation: 'El libro (pp. 64–65) la presenta junto al Inner y al Outer Join. Es la opción habitual cuando una tabla es la base del análisis y no se quiere perder ninguno de sus registros. Los vacíos que introduce son información: marcan qué entidades no tienen datos en la otra fuente y no deben tratarse como ceros sin una decisión explícita.',
      example: 'Con clientes a la izquierda y facturas a la derecha, el left join devuelve 6 filas: las 5 coincidentes y una fila de C09 con las columnas de factura vacías. La factura F13 de C11 no aparece porque su cliente no está en la tabla izquierda.',
      related: ['inner-join', 'right-join', 'full-outer-join', 'valores-faltantes', 'fusion-datos'],
      slides: ['fusion-joins', 'cardinalidad', 'contingencia-granularidad'], guideSection: G.joins,
      references: [guia(G.joins), libro('pp. 64–65 (2.5.2)'), pandasMerge, sqliteSelect]
    },
    {
      id: 'right-join', name: 'Right Join', english: 'Right join', aliases: ['right outer join', 'unión derecha', 'how="right"', 'conserva la tabla derecha'],
      category: 'Joins y cardinalidad', topic: 'joins',
      definition: 'Unión que conserva todas las filas de la tabla derecha y completa con vacíos las columnas de la izquierda cuando no hay pareja.',
      explanation: 'Es el espejo del left join: intercambiar el orden de las tablas y usar left da el mismo resultado. El libro lista Inner, Left y Outer; el Right Join es elaboración didáctica que se incluye para completar el simulador. Útil para detectar registros huérfanos del lado derecho.',
      example: 'Con clientes a la izquierda y facturas a la derecha, el right join devuelve 6 filas e incluye la factura F13 con los datos de cliente vacíos, porque C11 no existe en el CRM. Allí se ve el registro huérfano; la suma de valor de las facturas se conserva en 597 400.',
      related: ['left-join', 'inner-join', 'full-outer-join', 'registro-huerfano', 'integridad-referencial'],
      slides: ['fusion-joins', 'cardinalidad'], guideSection: G.joins,
      references: [guia(G.joins), libro('pp. 64–65 (Inner, Left y Outer Join)'), DID, pandasMerge]
    },
    {
      id: 'full-outer-join', name: 'Full Outer Join (Outer Join)', english: 'Full outer join', aliases: ['outer join', 'full join', 'unión externa completa', 'how="outer"'],
      category: 'Joins y cardinalidad', topic: 'joins',
      definition: 'Unión que conserva todas las filas de ambas tablas, emparejadas cuando hay coincidencia y con vacíos en el lado sin pareja.',
      explanation: 'El libro (pp. 64–65) la llama Outer Join: conserva todos los registros de los dos conjuntos. Es la unión que menos descarta y por eso la más útil para auditar coincidencias, pero su resultado mezcla filas completas con filas a medias que hay que tratar de forma explícita. En pandas es how="outer"; en SQL, FULL OUTER JOIN (no todos los dialectos lo admiten).',
      example: 'Con clientes y facturas, el full outer devuelve 7 filas: 5 coincidentes, la de C09 sin facturas y la de la factura F13 sin cliente. La suma de valor se conserva en 597 400.',
      related: ['inner-join', 'left-join', 'right-join', 'fusion-datos', 'registro-huerfano'],
      slides: ['fusion-joins', 'cardinalidad'], guideSection: G.joins,
      references: [guia(G.joins), libro('pp. 64–65 (Outer Join)'), pandasMerge, sqliteSelect]
    },
    {
      id: 'cross-join', name: 'Cross Join (producto cartesiano)', english: 'Cross join', aliases: ['producto cartesiano', 'cartesian product', 'how="cross"', 'unión cruzada'],
      category: 'Joins y cardinalidad', topic: 'joins',
      definition: 'Combinación de cada fila de una tabla con cada fila de la otra, sin usar ninguna clave: produce filas por el producto de los tamaños.',
      explanation: 'Es elaboración didáctica (el libro no lo lista). Se incluye porque muestra el caso extremo de duplicación: el número de filas es el producto de las filas de ambas tablas y cualquier suma de la tabla repetida se multiplica. Tiene usos legítimos, como generar todas las combinaciones de cliente y periodo, pero casi siempre aparece por olvido de la clave.',
      example: '4 clientes por 6 facturas dan 24 filas, y la suma de valor de las facturas pasa de 597 400 a 2 389 600 porque cada factura se repite 4 veces. Nada de eso es un dato nuevo: es una multiplicación.',
      related: ['expansion-filas', 'duplicacion-metricas', 'fusion-datos', 'cardinalidad-relacion'],
      slides: ['fusion-joins', 'cardinalidad'], guideSection: G.joins,
      references: [guia(G.joins), DID, pandasMerge]
    },
    {
      id: 'union-vertical', name: 'Unión vertical (apilado, UNION / concat)', english: 'Vertical union', aliases: ['apilar tablas', 'concat', 'UNION', 'UNION ALL', 'concatenar filas', 'pd.concat'],
      category: 'Joins y cardinalidad', topic: 'joins',
      definition: 'Operación que apila las filas de tablas con el mismo esquema, una debajo de otra, sin emparejar entidades por clave.',
      explanation: 'Apilar no es unir: un join agrega columnas a las filas que comparten clave; la unión vertical agrega filas. Es elaboración didáctica. Exige columnas equivalentes y tipos compatibles, y puede repetir registros si las extracciones se solapan, por lo que se revisan duplicados después. En SQL, UNION elimina repetidos y UNION ALL los conserva; en pandas, concat los conserva.',
      example: 'Las facturas válidas de 2026-10 (5 filas) y de 2026-11 (8 filas) se apilan en una tabla de 13 filas con las mismas columnas. En cambio, combinar facturas con clientes para añadir ciudad y segmento requiere un join por la clave de cliente.',
      related: ['fusion-datos', 'duplicados', 'compatibilidad-esquema', 'inner-join'],
      slides: ['union-vs-join'], guideSection: G.joins,
      references: [guia(G.joins), DID, pandasMerge, sqliteSelect]
    },
    {
      id: 'cardinalidad-relacion', name: 'Cardinalidad de una relación (1:1, 1:N, N:M)', english: 'Relationship cardinality', aliases: ['1:N', 'uno a muchos', 'muchos a muchos', 'N:M', 'uno a uno', 'tipo de relación entre tablas'],
      category: 'Joins y cardinalidad', topic: 'joins',
      definition: 'Número de filas de una tabla que pueden corresponder a una fila de la otra a través de la clave de unión: uno a uno, uno a muchos o muchos a muchos.',
      explanation: 'No es la cardinalidad de la Clase 01, que cuenta valores distintos de una columna. Aquí describe la relación entre dos tablas y permite anticipar el número de filas del resultado antes de ejecutar la unión. Es elaboración didáctica: verificarla (por ejemplo, con validate en pandas o contando claves repetidas) evita sorpresas. Una clave que se creía única y no lo es convierte un 1:1 supuesto en un 1:N o N:M.',
      example: 'En los escenarios del simulador: clientes y su ficha, 1:1 (inner 3, left 4, cross 16); clientes y facturas, 1:N (inner 5, left 6); facturas y promociones por plan, N:M (inner 5, left 6, cross 12); y facturas contra un catálogo con clave repetida, N:1 (inner 3).',
      related: ['cardinalidad', 'expansion-filas', 'duplicacion-metricas', 'clave-integracion', 'clave-primaria'],
      slides: ['cardinalidad', 'fusion-joins', 'laboratorio-agregacion'], guideSection: G.joins,
      references: [guia(G.joins), DID, pandasMerge]
    },
    {
      id: 'expansion-filas', name: 'Expansión de filas', english: 'Row expansion', aliases: ['multiplicación de filas', 'explosión de filas', 'fan-out', 'row explosion'],
      category: 'Joins y cardinalidad', topic: 'joins',
      definition: 'Aumento del número de filas del resultado de una unión por encima del de la tabla base, porque una fila coincide con varias de la otra tabla.',
      explanation: 'Es consecuencia natural de la cardinalidad 1:N o N:M y no es un error por sí misma; lo es contar esas filas como si fueran entidades de la tabla base. Se detecta comparando el número de filas antes y después, y se controla agregando antes de unir o unificando al nivel correcto de granularidad. Es elaboración didáctica.',
      example: 'Con 4 clientes y 6 facturas, el inner join devuelve 5 filas: C01 y C02 aparecen dos veces cada uno, una por factura. Si se cuenta filas como clientes, el conteo saldría inflado.',
      related: ['cardinalidad-relacion', 'duplicacion-metricas', 'granularidad', 'grano-hecho', 'inner-join'],
      slides: ['cardinalidad', 'contingencia-granularidad'], guideSection: G.joins,
      references: [guia(G.joins), DID]
    },
    {
      id: 'duplicacion-metricas', name: 'Duplicación de métricas', english: 'Metric duplication', aliases: ['suma inflada', 'métrica duplicada', 'doble conteo', 'double counting', 'sobreconteo'],
      category: 'Joins y cardinalidad', topic: 'joins',
      definition: 'Error por el que una medida numérica se repite en varias filas tras una unión y, al sumarla, se cuenta más veces de las que corresponde.',
      explanation: 'Ocurre cuando se une a un nivel de detalle más fino que el de la medida. Las cifras quedan plausibles pero equivocadas, de modo que la defensa es comparar la suma antes y después de la unión y razonar el grano. Es elaboración didáctica; el libro (pp. 64–65) advierte que una mala agregación puede sesgar los resultados.',
      example: 'Unir las facturas con las promociones por plan (N:M) eleva la suma de 505 600 a 805 500 en el inner join y a 885 400 en el left: las facturas del plan P3 se repiten una vez por promoción. En la agregación por segmento, Empresa pasa de 949 500 a 1 899 000 al duplicar, y Hogar cae de 457 300 a 137 700 porque su plan P2 no tiene promociones y desaparece.',
      related: ['expansion-filas', 'grano-hecho', 'agregacion-datos', 'medida-aditiva', 'cardinalidad-relacion'],
      slides: ['cardinalidad', 'laboratorio-agregacion', 'contingencia-granularidad'], guideSection: G.joins,
      references: [guia(G.joins), libro('pp. 64–65 (riesgo de sesgo en la agregación)'), DID]
    },
    {
      id: 'semantica-nulos-join', name: 'Semántica de nulos en un join (SQL frente a pandas)', english: 'Null semantics in joins', aliases: ['NULL no es igual a NULL', 'claves nulas', 'NaN en merge', 'nulos en la clave', 'null keys'],
      category: 'Joins y cardinalidad', topic: 'joins',
      definition: 'Diferencia de comportamiento: en SQL un NULL nunca es igual a otro NULL y por eso no empareja; en pandas, merge empareja claves nulas (NaN o None) entre sí.',
      explanation: 'La misma unión puede dar resultados distintos según la herramienta, y el segundo emparejamiento suele ser un falso positivo: dos registros sin identificador no son la misma entidad. La defensa es validar o rechazar las claves nulas antes de unir (integridad de entidad) y comparar el conteo de filas de ambas versiones. Es elaboración didáctica sobre la documentación de pandas y SQLite.',
      example: 'Facturas F12 (C10), F13 (C11) y F14 (sin cliente) contra tickets T04 (C10) y T08 (sin cliente): con semántica SQL, inner da 1 fila y full 4; con pandas, inner da 2 filas (F14 con T08, emparejados por nulo) y full 3. Por eso F14 se rechaza antes de unir.',
      related: ['clave-integracion', 'valores-faltantes', 'registro-huerfano', 'integridad-referencial', 'fusion-datos'],
      slides: ['claves-nulas', 'fusion-joins'], guideSection: G.joins,
      references: [guia(G.joins), pandasMerge, sqliteSelect, DID]
    },

    /* ---------- Arquitecturas ---------- */
    {
      id: 'data-lakehouse', name: 'Data Lakehouse', english: 'Data lakehouse', aliases: ['lakehouse', 'arquitectura lakehouse', 'lago y almacén unificados'],
      category: 'Arquitecturas', topic: 'arquitecturas',
      definition: 'Arquitectura que busca combinar el almacenamiento flexible de un Data Lake con la gestión y el rendimiento de consulta de un Data Warehouse sobre una misma base de datos. Es profundización de literatura externa.',
      explanation: 'El libro «Adquisición, gestión y gobernanza de datos» solo la cita en la bibliografía (p. 91, Janssen et al., 2024) y desarrolla el Data Lake (pp. 80–81) y el Data Warehouse (pp. 61–62); el resto es profundización (Armbrust et al., 2021). La clase la incluye en el comparador de arquitecturas como idea de integración de ambas, con capas, consumidores y controles de gobierno. El comparador es pedagógico: no mide infraestructura real y no ofrece cifras universales de costo o latencia.',
      example: 'Supuesto didáctico: si el operador ficticio quisiera servir con una misma capa de datos tanto los informes de facturación como el entrenamiento de modelos con los tickets de soporte, el comparador le permite revisar capas, consumidores y controles de gobierno; la decisión real dependería de sus requisitos, no de este caso sintético.',
      related: ['data-lake', 'data-warehouse', 'virtualizacion-datos', 'etl', 'elt'],
      slides: ['arquitecturas-analiticas', 'eleccion-arquitectura'], guideSection: G.arq,
      references: [guia(G.arq), libro('p. 91 (referencia bibliográfica), pp. 61–62 y 80–81'), ARMBRUST]
    },
    {
      id: 'data-sharing', name: 'Compartición de datos (Data Sharing)', english: 'Data sharing', aliases: ['data sharing', 'compartir datos', 'acceso bajo acuerdo', 'compartición'],
      category: 'Arquitecturas', topic: 'arquitecturas',
      definition: 'Método de federación en el que un sistema permite el acceso a sus datos bajo reglas, acuerdos y controles, sin transferirlos de forma definitiva.',
      explanation: 'El libro (pp. 67–68) la plantea como acceso gobernado: acuerdos entre las partes, catálogos que describen lo disponible y controles de acceso. Es la base de la federación entre áreas o entidades autónomas. Se diferencia del intercambio en que no hay una transferencia estandarizada de archivos o mensajes, sino acceso a la fuente.',
      example: 'El área de facturación da acceso de lectura a la vista de facturas válidas al área de analítica, con un catálogo que describe sus columnas y un control de quién puede ver cada una; no se entrega una copia.',
      related: ['federacion-datos', 'data-exchange', 'sincronizacion-datos', 'metadatos', 'data-owner'],
      slides: ['metodos-federacion', 'eleccion-arquitectura'], guideSection: G.arq,
      references: [guia(G.arq), libro('pp. 67–68 (2.5.3)'), act('p. 4 (paso 7)')]
    },
    {
      id: 'data-exchange', name: 'Intercambio de datos (Data Exchange)', english: 'Data exchange', aliases: ['data exchange', 'intercambiar datos', 'transferencia con estándares', 'intercambio'],
      category: 'Arquitecturas', topic: 'arquitecturas',
      definition: 'Método de federación en el que los sistemas se transfieren datos siguiendo estándares, formatos y protocolos acordados.',
      explanation: 'El libro (pp. 67–68) lo distingue de la compartición: aquí hay un movimiento de datos entre sistemas con formatos y protocolos pactados. Facilita la interoperabilidad, pero genera copias que pueden desactualizarse y exige validar lo recibido (la calidad de la Clase 03 se aplica en la frontera).',
      example: 'Supuesto didáctico: soporte envía a analítica un archivo con los tickets en un formato y con columnas pactados; analítica valida claves y formato antes de aceptarlo, y T07 y T08 quedan pendientes por conflicto de identidad y falta de coincidencia.',
      related: ['data-sharing', 'sincronizacion-datos', 'federacion-datos', 'validacion-datos', 'etl'],
      slides: ['metodos-federacion', 'eleccion-arquitectura'], guideSection: G.arq,
      references: [guia(G.arq), libro('pp. 67–68 (2.5.3)'), act('p. 4 (paso 7)')]
    },
    {
      id: 'sincronizacion-datos', name: 'Sincronización de datos', english: 'Data synchronization', aliases: ['data synchronization', 'sincronizar sistemas', 'desincronización', 'consistencia entre sistemas'],
      category: 'Arquitecturas', topic: 'arquitecturas',
      definition: 'Método de federación que mantiene consistentes los datos que viven en varios sistemas, propagando los cambios entre ellos.',
      explanation: 'El libro (pp. 67–68) la señala como la tercera técnica y alerta del riesgo de desincronización: si un cambio no llega, dos sistemas dicen cosas distintas sobre la misma entidad. Obliga a definir qué sistema manda (fuente de verdad), con qué frecuencia se actualiza y qué se hace con los conflictos.',
      example: 'Si el CRM corrige el segmento de C05 a Empresa y el ERP sigue registrando Hogar, hay desincronización. Se define que el CRM manda y el cambio se propaga al ERP; mientras tanto el conflicto queda documentado.',
      related: ['fuente-verdad', 'data-sharing', 'data-exchange', 'datos-maestros', 'compatibilidad-semantica'],
      slides: ['metodos-federacion', 'datos-maestros'], guideSection: G.arq,
      references: [guia(G.arq), libro('pp. 67–68 (2.5.3)'), act('p. 4 (paso 7)')]
    },

    /* ---------- Modelado y datos maestros ---------- */
    {
      id: 'fuente-verdad', name: 'Fuente de verdad (Source of Truth)', english: 'Source of truth', aliases: ['source of truth', 'single source of truth', 'sistema de registro', 'fuente autoritativa'],
      category: 'Datos maestros', topic: 'modelado',
      definition: 'Sistema o conjunto de datos declarado como autoridad para un atributo o entidad, de modo que prevalece cuando las demás fuentes lo contradicen.',
      explanation: 'El libro (pp. 68–70) la presenta dentro del MDM como la fuente única de datos maestros. Se define atributo por atributo, no para todo el sistema: el CRM puede ser la fuente del segmento y el ERP la de las facturas. Declararla es una decisión de gobernanza (la decide el Data Owner, con la evidencia y la propuesta del Data Steward) y no una inferencia automática.',
      example: 'Para el segmento del cliente, el caso declara al CRM como fuente de verdad. Por eso, ante el conflicto de C05 (CRM Empresa, ERP Hogar), se conserva Empresa y el conflicto queda en la evidencia.',
      related: ['datos-maestros', 'compatibilidad-semantica', 'sincronizacion-datos', 'data-owner', 'data-steward'],
      slides: ['datos-maestros', 'laboratorio-integracion'], guideSection: G.modelado,
      references: [guia(G.modelado), libro('pp. 68–70 (MDM)')]
    },
    {
      id: 'datos-maestros', name: 'Datos maestros (MDM)', english: 'Master data', aliases: ['master data', 'MDM', 'gestión de datos maestros', 'master data management', 'identificador maestro'],
      category: 'Datos maestros', topic: 'modelado',
      definition: 'Datos de las entidades centrales del negocio (clientes, productos, planes) que se comparten entre sistemas y se gestionan con reglas para crearlos, validarlos, unificarlos y gobernarlos.',
      explanation: 'El libro (pp. 68–70) describe el MDM como el conjunto de reglas para crear, modificar, validar, unificar y gobernar esos datos, con un identificador maestro único por cliente aunque aparezca en varios sistemas. Dos advertencias del libro: no se corrigen atributos incompletos por inferencia arbitraria, y con un atributo fuerte como el correo se elige un valor canónico (el nombre más completo o el del sistema más confiable).',
      example: 'C07 aparece dos veces en el CRM («Laura Vega» y «Laura Vega Ríos») con el mismo correo. El registro maestro conserva el nombre más completo, «Laura Vega Ríos», y la decisión queda registrada. La tabla de clientes consolidada tiene 10 filas.',
      related: ['fuente-verdad', 'reconciliacion-entidades', 'duplicados', 'data-steward', 'metadatos'],
      slides: ['datos-maestros', 'laboratorio-integracion'], guideSection: G.modelado,
      references: [guia(G.modelado), libro('pp. 68–70 (MDM)')]
    },
    {
      id: 'reconciliacion-entidades', name: 'Reconciliación de entidades', english: 'Entity reconciliation', aliases: ['entity resolution', 'resolución de entidades', 'conciliación de registros', 'record linkage', 'identidad del cliente'],
      category: 'Datos maestros', topic: 'modelado',
      definition: 'Proceso de decidir cuándo registros de fuentes distintas describen a la misma entidad real, y de unificarlos o dejarlos pendientes si la evidencia no basta.',
      explanation: 'Se apoya en un atributo fuerte (el correo, según el libro, p. 70) y en reglas explícitas; cuando la evidencia es insuficiente o se contradice, el registro no se fuerza: queda pendiente con su motivo. Es el MDM aplicado a la práctica de integración. Los procedimientos de coincidencia aproximada son profundización y no se desarrollan aquí.',
      example: 'De 8 tickets de soporte, 6 se asignan por correo a un cliente (C01 ×3, C02, C04, C07). T07 queda pendiente por conflicto de identidad: su correo no coincide con ningún cliente del CRM, pero su referencia apunta a C08. T08 queda pendiente por no tener coincidencia.',
      related: ['datos-maestros', 'clave-integracion', 'fuente-verdad', 'registro-huerfano', 'trazabilidad'],
      slides: ['datos-maestros', 'laboratorio-integracion', 'compatibilidad-linaje'], guideSection: G.modelado,
      references: [guia(G.modelado), libro('pp. 68–70 (MDM y atributo fuerte)'), DID]
    },
    {
      id: 'modelado-dimensional', name: 'Modelado dimensional', english: 'Dimensional modeling', aliases: ['dimensional modeling', 'modelo dimensional', 'hechos y dimensiones', 'modelo para analítica'],
      category: 'Modelado', topic: 'modelado',
      definition: 'Forma de organizar los datos para análisis que separa los hechos medibles de las dimensiones que los describen y los hace consultables a distintos niveles de agregación.',
      explanation: 'El libro (pp. 62–63) presenta la tabla de hechos con medidas numéricas rodeada de dimensiones jerárquicas; el desarrollo del modelado (grano, aditividad, tipos de dimensiones) es profundización de Kimball y Ross (2013). La primera decisión es el grano; sin él no se sabe qué medidas son válidas ni cómo unirlas.',
      example: 'Con el caso sintético: el hecho es la factura (valor), y las dimensiones son cliente (segmento, ciudad), tiempo (2026-10 y 2026-11) y plan (Básico, Plus, Empresa). Con ello se responde cuánto se facturó por segmento, ciudad, periodo o plan.',
      related: ['tabla-hechos', 'tabla-dimension', 'grano-hecho', 'esquema-estrella', 'data-warehouse', 'olap'],
      slides: ['esquema-estrella', 'contingencia-granularidad'], guideSection: G.modelado,
      references: [guia(G.modelado), libro('pp. 62–63 (esquema en estrella, Figura 13)'), KIMBALL]
    },
    {
      id: 'tabla-hechos', name: 'Tabla de hechos', english: 'Fact table', aliases: ['fact table', 'hechos', 'medidas numéricas', 'tabla de hecho'],
      category: 'Modelado', topic: 'modelado',
      definition: 'Tabla central de un modelo dimensional: cada fila registra un evento o transacción con sus medidas numéricas y las claves hacia las dimensiones.',
      explanation: 'El libro (pp. 62–63) la describe como la tabla con indicadores cuantitativos (en su Figura 13, las ventas) rodeada de dimensiones. Se define por su grano y contiene sobre todo medidas y claves foráneas, no descripciones. Una fila equivocadamente repetida en la tabla de hechos duplica toda medida que se sume.',
      example: 'fact_facturacion tiene una fila por factura válida (13 filas: cliente, periodo, plan y valor) y suma 1 406 800; 12 filas tienen valor porque la factura F15 de C03 no lo trae.',
      related: ['tabla-dimension', 'grano-hecho', 'medida-aditiva', 'esquema-estrella', 'clave-foranea'],
      slides: ['esquema-estrella', 'contingencia-granularidad'], guideSection: G.modelado,
      references: [guia(G.modelado), libro('pp. 62–63 (Figura 13)'), KIMBALL]
    },
    {
      id: 'tabla-dimension', name: 'Tabla de dimensión', english: 'Dimension table', aliases: ['dimension table', 'dimensiones', 'atributos descriptivos', 'dimensión'],
      category: 'Modelado', topic: 'modelado',
      definition: 'Tabla que describe el contexto de los hechos (quién, cuándo, qué) mediante atributos y jerarquías que permiten agrupar y filtrar.',
      explanation: 'El libro (pp. 62–63) habla de dimensiones jerárquicas que permiten distintos niveles de agregación (tiempo, cliente, producto). Cada dimensión tiene una clave y atributos descriptivos; los atributos de la dimensión se usan para agrupar, no para sumar. Una clave de dimensión repetida en la dimensión duplica las filas del hecho al unir.',
      example: 'dim_cliente lleva el segmento y la ciudad de cada cliente; dim_tiempo, los periodos 2026-10 y 2026-11; dim_plan, los tres planes con su precio de lista. Agrupar la tabla de hechos por segmento usa dim_cliente.',
      related: ['tabla-hechos', 'esquema-estrella', 'modelado-dimensional', 'clave-primaria', 'datos-maestros'],
      slides: ['esquema-estrella'], guideSection: G.modelado,
      references: [guia(G.modelado), libro('pp. 62–63 (Figura 13)'), KIMBALL]
    },
    {
      id: 'grano-hecho', name: 'Grano de la tabla de hechos', english: 'Fact table grain', aliases: ['grain', 'grano', 'declarar el grano', 'nivel de detalle del hecho'],
      category: 'Modelado', topic: 'modelado',
      definition: 'Definición exacta de qué representa una fila de la tabla de hechos, por ejemplo una factura por cliente y periodo.',
      explanation: 'Es la primera decisión del modelado dimensional (Kimball y Ross, 2013, profundización) y es la concreción de la granularidad vista en la Clase 01. Determina qué dimensiones aplican y qué medidas pueden sumarse. Unir hechos con una tabla de grano distinto, en lugar de agregar antes de unir, duplica las medidas: es el error de la diapositiva de contingencia.',
      example: 'El grano de fact_facturacion es factura (cliente × periodo). Si se une esa tabla con los tickets por cliente con un left join, las 13 facturas se expanden a 17 filas y Hogar pasa de 457 300 a 640 900: el grano de ticket duplicó el valor de las facturas de C01.',
      related: ['granularidad', 'tabla-hechos', 'expansion-filas', 'duplicacion-metricas', 'modelado-dimensional'],
      slides: ['esquema-estrella', 'contingencia-granularidad'], guideSection: G.conting,
      references: [guia(G.conting), KIMBALL, DID]
    },
    {
      id: 'esquema-estrella', name: 'Esquema en estrella', english: 'Star schema', aliases: ['star schema', 'modelo en estrella', 'estrella', 'schema estrella'],
      category: 'Modelado', topic: 'modelado',
      definition: 'Modelo dimensional en el que una tabla de hechos central se relaciona directamente con varias tablas de dimensión.',
      explanation: 'El libro (pp. 62–63) lo describe como una tabla de hechos con medidas numéricas rodeada de dimensiones jerárquicas, y la Figura 13 lo ilustra con ventas, tiempo, cliente, producto, vendedor y tienda (Salem y Ben-Abdallah, 2015). Es la forma típica de un Data Warehouse. Variantes como el copo de nieve y el diseño detallado de dimensiones lentas son profundización.',
      example: 'Estrella del caso: fact_facturacion en el centro, con dim_cliente, dim_tiempo y dim_plan alrededor. Una consulta por segmento arroja Empresa 949 500 y Hogar 457 300; por ciudad, Bogotá 487 400, Cali 269 800, Medellín 459 700 y Tunja 189 900.',
      related: ['modelado-dimensional', 'tabla-hechos', 'tabla-dimension', 'data-warehouse', 'olap', 'agregacion-datos'],
      slides: ['esquema-estrella'], guideSection: G.modelado,
      references: [guia(G.modelado), libro('pp. 62–63 (esquema en estrella, Figura 13)'), KIMBALL]
    },
    {
      id: 'medida-aditiva', name: 'Medida aditiva', english: 'Additive measure', aliases: ['aditividad', 'additive measure', 'medida semiaditiva', 'medida no aditiva', 'se puede sumar'],
      category: 'Modelado', topic: 'modelado',
      definition: 'Medida que puede sumarse correctamente a lo largo de todas las dimensiones; si solo puede sumarse en algunas, es semiaditiva, y si no puede sumarse, no aditiva. Es profundización de literatura externa.',
      explanation: 'El valor de una factura es aditivo por cliente, por periodo y por plan. Un conteo de clientes distintos no lo es: sumar subtotales cuenta varias veces a quien aparece en varios grupos. Un precio de lista o un porcentaje tampoco se suman: se promedian o se recalculan. Es profundización (Kimball y Ross, 2013); en el libro (pp. 64–65) solo se advierte del sesgo de una agregación mal hecha.',
      example: 'Clientes distintos con factura: 5 en 2026-10 y 8 en 2026-11, pero 9 en total, no 13, porque algunos pagan en ambos periodos. La suma de valor, en cambio, sí es aditiva: 395 600 + 1 011 200 = 1 406 800.',
      related: ['tabla-hechos', 'agregacion-datos', 'duplicacion-metricas', 'grano-hecho', 'granularidad'],
      slides: ['esquema-estrella', 'laboratorio-agregacion', 'contingencia-granularidad'], guideSection: G.modelado,
      references: [guia(G.modelado), KIMBALL, libro('pp. 64–65 (sesgo en la agregación)')]
    },

    /* ---------- Laboratorio: agregación y variables ---------- */
    {
      id: 'agregacion-datos', name: 'Agregación de datos', english: 'Data aggregation', aliases: ['data aggregation', 'groupby', 'GROUP BY', 'resumir por grupos', 'agrupar y sumar'],
      category: 'Agregación y variables', topic: 'lab',
      definition: 'Resumen de los datos con funciones como suma, promedio, conteo, máximo o mínimo, agrupando por una o más dimensiones.',
      explanation: 'El libro (pp. 64–65 y glosario) la define así y la presenta como base de KPI e informes; advierte de que una mala agregación puede introducir sesgo si mezcla poblaciones o periodos heterogéneos, y en las pp. 66–67 pide criterios de agrupación, trazabilidad y verificación empírica. En pandas se hace con groupby y en SQL con GROUP BY. COUNT(*) cuenta filas y COUNT(columna) cuenta valores no nulos: son números distintos si hay faltantes.',
      example: 'Valor por segmento sobre las 13 facturas válidas: Hogar 457 300 (8 filas, 7 con valor, por eso COUNT(*) 8 y COUNT(valor) 7) y Empresa 949 500 (5 filas). Los dos suman 1 406 800.',
      related: ['granularidad', 'medida-aditiva', 'duplicacion-metricas', 'variable-derivada', 'valores-faltantes'],
      slides: ['laboratorio-agregacion', 'contingencia-granularidad'], guideSection: G.lab,
      references: [guia(G.lab), libro('pp. 64–65 (2.5.2) y pp. 66–67 (Tabla 6, Figura 15) y glosario'), pandasGroupby, sqliteSelect]
    },
    {
      id: 'variable-derivada', name: 'Variable derivada', english: 'Derived variable', aliases: ['derived variable', 'columna calculada', 'nueva variable', 'variable calculada'],
      category: 'Agregación y variables', topic: 'lab',
      definition: 'Variable nueva que se calcula a partir de otras, por conversión, combinación o agregación, y que no existía en la fuente.',
      explanation: 'El libro (pp. 66–67) incluye entre las transformaciones la creación de nuevas variables. Toda variable derivada debe documentarse (fórmula, grano, ventana de tiempo) para que sea reproducible. Si se calcula con información posterior al evento que se quiere predecir, introduce fuga de información.',
      example: 'valor_miles = valor / 1000 (45 900 pasa a 45,9). A nivel de cliente se derivan n_facturas, valor_total y facturas_sin_valor (C03: 2 facturas, 79 900 y 1 sin valor) y, desde soporte, n_tickets y minutos_total (C01: 3 tickets, 67 minutos).',
      related: ['agregacion-datos', 'ingenieria-caracteristicas', 'transformacion-datos', 'fuga-informacion', 'linaje'],
      slides: ['laboratorio-agregacion', 'preparacion-variables', 'laboratorio-integracion'], guideSection: G.lab,
      references: [guia(G.lab), libro('pp. 66–67 (transformación)')]
    },
    {
      id: 'ingenieria-caracteristicas', name: 'Ingeniería de características', english: 'Feature engineering', aliases: ['feature engineering', 'selección de variables', 'preparar variables', 'features', 'variables predictoras'],
      category: 'Agregación y variables', topic: 'lab',
      definition: 'Conjunto de decisiones para preparar las variables que usará un modelo: elegirlas, derivarlas, transformarlas y excluir las que no deben usarse.',
      explanation: 'El libro (pp. 34–36) enumera entre las etapas de un proyecto de aprendizaje automático preparar los datos y seleccionar variables. El nombre técnico y su práctica detallada son elaboración didáctica. Un criterio central es no usar información que no estaría disponible al predecir: esa es la fuga de información.',
      example: 'Tabla analítica de 40 clientes, una fila por cliente. Para K-Means se usan consumo_mensual y tickets_6m; para el árbol, tickets_6m, meses_antiguedad y pagos_tardios con el objetivo abandono. El resultado de la clasificación nunca entra como predictora.',
      related: ['variable-derivada', 'escalamiento-variables', 'codificacion-categorica', 'fuga-informacion', 'variable-objetivo'],
      slides: ['preparacion-variables', 'aprendizaje-supervisado'], guideSection: G.lab,
      references: [guia(G.lab), libro('pp. 34–36 (etapas de un proyecto de aprendizaje automático)'), DID]
    },
    {
      id: 'escalamiento-variables', name: 'Escalamiento de variables (min-max)', english: 'Feature scaling', aliases: ['feature scaling', 'min-max', 'escalado', 'reescalar', 'min max scaler'],
      category: 'Agregación y variables', topic: 'lab',
      definition: 'Transformación que lleva variables numéricas a una escala común, por ejemplo [0, 1] con (x − mínimo) / (máximo − mínimo).',
      explanation: 'El libro (p. 59) menciona el escalado antes de aprendizaje automático, y la Clase 03 ya lo trató como normalización estadística. En esta clase es imprescindible para K-Means porque la distancia euclidiana mezcla variables: sin escalar, la de mayor rango domina. El mínimo y el máximo deben provenir de los datos de referencia y aplicarse igual a datos nuevos. Escalar no mejora la calidad del dato.',
      example: 'consumo_mensual va de 42 a 217 y tickets_6m de 0 a 9. El cliente A01, con consumo 43 y 1 ticket, queda en (0,005714; 0,111111). Sin escalar, el consumo (rango 175) dominaría sobre los tickets (rango 9).',
      related: ['normalizacion-estadistica', 'k-means', 'normalizacion-datos', 'ingenieria-caracteristicas'],
      slides: ['preparacion-variables', 'kmeans'], guideSection: G.lab,
      references: [guia(G.lab), libro('p. 59'), skKmeans]
    },
    {
      id: 'codificacion-categorica', name: 'Codificación de variables categóricas', english: 'Categorical encoding', aliases: ['one-hot', 'codificar categorías', 'variables dummy', 'encoding', 'etiquetas numéricas'],
      category: 'Agregación y variables', topic: 'lab',
      definition: 'Representación numérica de una variable categórica para que un modelo pueda usarla, por ejemplo con una columna 0/1 por categoría.',
      explanation: 'Es elaboración didáctica. No debe confundirse con la homogeneización de códigos entre fuentes, que traduce valores de un sistema al vocabulario de otro (R a Hogar), ni con asignar números arbitrarios a categorías sin orden, que sugiere un orden inexistente. Los modelos de esta clase usan variables numéricas y no necesitan codificación; se menciona porque el segmento sería el primer candidato si se incluyera.',
      example: 'El ERP codifica el tipo como R o B; la integración lo traduce a Hogar o Empresa (homogeneización). Para un modelo, el segmento podría representarse como una columna es_empresa con 1 para Empresa y 0 para Hogar; el árbol del caso no la usa.',
      related: ['ingenieria-caracteristicas', 'estandarizacion-datos', 'mapeo-columnas', 'transformacion-datos'],
      slides: ['preparacion-variables'], guideSection: G.lab,
      references: [guia(G.lab), DID]
    },

    /* ---------- Clasificación supervisada ---------- */
    {
      id: 'aprendizaje-supervisado', name: 'Aprendizaje supervisado', english: 'Supervised learning', aliases: ['supervised learning', 'aprender con etiquetas', 'datos etiquetados', 'modelo predictivo'],
      category: 'Aprendizaje automático', topic: 'clasificacion',
      definition: 'Aprendizaje automático en el que el modelo aprende de ejemplos con respuesta conocida (la etiqueta) para predecirla en casos nuevos.',
      explanation: 'El libro (pp. 34–36) lo enmarca como aprender de los datos para clasificar y predecir, con un ejemplo de clientes con churn. Exige una variable objetivo fiable y una evaluación sobre datos que el modelo no vio. Incluye clasificación (categorías) y regresión (valores numéricos); en esta clase se desarrolla la clasificación. La calidad e integración de los datos de entrada condiciona el desempeño del modelo (Actividad 2.1, paso 8).',
      example: 'La tabla analítica de 40 clientes trae la etiqueta abandono (sí/no). El modelo aprende, con los 28 clientes de entrenamiento, qué patrón de tickets y pagos tardíos acompaña al abandono y lo aplica a los 12 de prueba.',
      related: ['aprendizaje-no-supervisado', 'variable-objetivo', 'clasificacion-supervisada', 'particion-entrenamiento-prueba', 'fuga-informacion'],
      slides: ['aprendizaje-supervisado', 'arbol-decision'], guideSection: G.clasif,
      references: [guia(G.clasif), libro('pp. 34–36 (aprendizaje automático)'), act('p. 4 (paso 8)')]
    },
    {
      id: 'aprendizaje-no-supervisado', name: 'Aprendizaje no supervisado', english: 'Unsupervised learning', aliases: ['unsupervised learning', 'aprender sin etiquetas', 'agrupamiento', 'descubrir estructura'],
      category: 'Aprendizaje automático', topic: 'clustering',
      definition: 'Aprendizaje automático que busca estructura en datos sin etiqueta conocida, por ejemplo grupos de objetos parecidos.',
      explanation: 'El libro (p. 34) incluye el agrupamiento entre las técnicas de minería de datos. No hay respuesta correcta contra la cual medir: los resultados se interpretan, no se califican, y dependen de las variables elegidas, de su escala y de decisiones como el número de grupos. Es el caso del clustering de esta clase.',
      example: 'K-Means agrupa a los 40 clientes por consumo_mensual y tickets_6m sin saber quién abandonó. El analista decide qué significan los grupos al interpretarlos.',
      related: ['aprendizaje-supervisado', 'clustering', 'k-means', 'segmentacion'],
      slides: ['aprendizaje-supervisado', 'kmeans', 'interpretar-grupos'], guideSection: G.clasif,
      references: [guia(G.clasif), libro('p. 34 y pp. 38–39 (agrupamiento y segmentación)')]
    },
    {
      id: 'variable-objetivo', name: 'Variable objetivo (etiqueta)', english: 'Target variable', aliases: ['target', 'etiqueta', 'label', 'variable respuesta', 'variable dependiente', 'abandono'],
      category: 'Aprendizaje automático', topic: 'clasificacion',
      definition: 'Variable que el modelo supervisado intenta predecir; en clasificación toma un valor de un conjunto de categorías.',
      explanation: 'Debe definirse con claridad (qué cuenta como abandono, en qué ventana de tiempo) y con la misma calidad que el resto de los datos, porque los errores de etiquetado se aprenden. En el libro (pp. 34–36) el ejemplo de clientes usa la variable churn. Ninguna variable calculada con el resultado puede estar entre las predictoras.',
      example: 'En la tabla analítica, abandono vale 1 si el cliente se fue y 0 si no. En el entrenamiento hay 12 clientes con 0 y 16 con 1; el modelo predice esa columna a partir de tickets_6m, meses_antiguedad y pagos_tardios.',
      related: ['aprendizaje-supervisado', 'clasificacion-supervisada', 'fuga-informacion', 'ingenieria-caracteristicas'],
      slides: ['aprendizaje-supervisado', 'arbol-decision', 'preparacion-variables'], guideSection: G.clasif,
      references: [guia(G.clasif), libro('pp. 34–36 (ejemplo con churn)')]
    },
    {
      id: 'particion-entrenamiento-prueba', name: 'Partición entrenamiento-prueba', english: 'Train-test split', aliases: ['train test split', 'conjunto de prueba', 'conjunto de entrenamiento', 'partición estratificada', 'holdout'],
      category: 'Aprendizaje automático', topic: 'lab',
      definition: 'División de los datos en un conjunto para ajustar el modelo y otro, separado, para evaluarlo con casos que no vio.',
      explanation: 'Medir un modelo con los mismos datos con que se entrenó sobrestima su desempeño. La partición debe hacerse antes de calcular cualquier estadístico que use todos los datos (como el escalado) para evitar fuga de información (Kaufman et al., 2012, profundización). Una partición estratificada conserva la proporción de clases. La partición fija de la clase es elaboración didáctica para que los resultados sean reproducibles.',
      example: 'Los 40 clientes se dividen en 28 de entrenamiento y 12 de prueba, de forma fija y estratificada. El árbol se ajusta con los 28 y se evalúa con los 12: 7 abandonos y 5 no abandonos en la prueba.',
      related: ['fuga-informacion', 'aprendizaje-supervisado', 'matriz-confusion', 'accuracy-clasificacion'],
      slides: ['preparacion-variables', 'arbol-decision', 'metricas-clasificacion'], guideSection: G.lab,
      references: [guia(G.lab), KAUFMAN, DID]
    },
    {
      id: 'clasificacion-supervisada', name: 'Clasificación supervisada', english: 'Supervised classification', aliases: ['classification', 'clasificar', 'modelo de clasificación', 'clasificador'],
      category: 'Aprendizaje automático', topic: 'clasificacion',
      definition: 'Tarea de aprendizaje supervisado que asigna cada caso a una de varias categorías a partir de sus variables.',
      explanation: 'El libro (pp. 34–36) la incluye entre las técnicas de minería de datos y de aprendizaje automático. La Actividad 2.1 (paso 8) pide aplicar una técnica de clustering o de clasificación supervisada (a elección); la clase muestra la técnica con un árbol de decisión sobre datos sintéticos que el estudiante adapta a su propio conjunto. No pretende optimizar el modelo: el libro aclara que el objetivo del ejemplo no es la precisión del modelo (pp. 38–39).',
      example: 'Un árbol clasifica a cada cliente como abandono o no abandono con tickets_6m, meses_antiguedad y pagos_tardios. En la prueba acierta 10 de 12 casos (accuracy 83,3 %) y no deja escapar ningún abandono (recall 100 %).',
      related: ['arbol-decision', 'aprendizaje-supervisado', 'matriz-confusion', 'variable-objetivo', 'accuracy-clasificacion'],
      slides: ['aprendizaje-supervisado', 'arbol-decision', 'metricas-clasificacion', 'actividad-21'], guideSection: G.clasif,
      references: [guia(G.clasif), libro('pp. 34–36 y pp. 38–39'), act('p. 4 (paso 8)'), skTree]
    },
    {
      id: 'arbol-decision', name: 'Árbol de decisión', english: 'Decision tree', aliases: ['decision tree', 'CART', 'árbol de clasificación', 'reglas si-entonces'],
      category: 'Aprendizaje automático', topic: 'clasificacion',
      definition: 'Modelo que clasifica con una secuencia de preguntas sobre las variables, cada una de las cuales divide los datos hasta llegar a una hoja con la clase predicha.',
      explanation: 'El criterio de división (Gini) y los árboles de clasificación CART son profundización (Breiman et al., 1984); el libro no los desarrolla. Es interpretable porque cada hoja es una regla, pero un árbol profundo memoriza el entrenamiento. En la clase se limita a profundidad 2 para poder leerlo, y las simulaciones muestran el cálculo real, no un resultado de ejemplo. scikit-learn con max_depth=2 da el mismo árbol.',
      example: 'Raíz: tickets_6m ≤ 4 sobre 28 muestras (12 sin abandono, 16 con abandono). Si es mayor, hoja de abandono con 10 casos. Si es menor o igual, se pregunta pagos_tardios ≤ 1,5: la hoja izquierda tiene 8 casos sin abandono y la derecha 10, con 4 sin y 6 con abandono, y predice abandono.',
      related: ['indice-gini', 'clasificacion-supervisada', 'matriz-confusion', 'particion-entrenamiento-prueba', 'variable-objetivo'],
      slides: ['arbol-decision', 'metricas-clasificacion'], guideSection: G.clasif,
      references: [guia(G.clasif), BREIMAN, skTree, DID]
    },
    {
      id: 'indice-gini', name: 'Índice de Gini (impureza)', english: 'Gini impurity', aliases: ['Gini', 'impureza de Gini', 'impureza', 'criterio Gini'],
      category: 'Aprendizaje automático', topic: 'clasificacion',
      definition: 'Medida de la mezcla de clases en un nodo: vale 0 si todos los casos son de una clase y crece cuanto más mezcladas estén.',
      explanation: 'Para dos clases es 1 − (p₀² + p₁²), con p la proporción de cada clase en el nodo. El árbol elige la pregunta que más reduce la impureza ponderada de los nodos hijos. Es profundización (Breiman et al., 1984) y no tiene relación con el coeficiente de Gini de la economía. Un Gini de 0 significa nodo puro, no necesariamente un buen modelo: con pocos casos, la pureza puede ser casual.',
      example: 'En la raíz (12 casos de una clase y 16 de la otra) el Gini es 0,489796. La hoja derecha, con 10 casos de abandono, tiene Gini 0; la hoja izquierda con 4 y 6 casos tiene 0,48.',
      related: ['arbol-decision', 'clasificacion-supervisada', 'matriz-confusion'],
      slides: ['arbol-decision'], guideSection: G.clasif,
      references: [guia(G.clasif), BREIMAN, skTree]
    },
    {
      id: 'matriz-confusion', name: 'Matriz de confusión', english: 'Confusion matrix', aliases: ['confusion matrix', 'verdaderos positivos', 'falsos positivos', 'falsos negativos', 'VP FP FN VN'],
      category: 'Aprendizaje automático', topic: 'clasificacion',
      definition: 'Tabla que cuenta los aciertos y errores de un clasificador comparando la clase real con la predicha: verdaderos positivos, falsos positivos, falsos negativos y verdaderos negativos.',
      explanation: 'Es la base de las métricas de clasificación (profundización). Mide errores de distinto costo: un falso negativo deja escapar un abandono y un falso positivo gasta una acción de retención. Se calcula sobre el conjunto de prueba, no sobre el de entrenamiento, para estimar el desempeño con casos nuevos. Se define qué clase es la positiva antes de leerla.',
      example: 'Con abandono como clase positiva. Entrenamiento (28): VP 16, FP 4, FN 0, VN 8. Prueba (12): VP 7, FP 2, FN 0, VN 3. En ambos conjuntos no hay falsos negativos, pero sí falsos positivos.',
      related: ['accuracy-clasificacion', 'precision-clasificacion', 'recall-clasificacion', 'particion-entrenamiento-prueba', 'clasificacion-supervisada'],
      slides: ['metricas-clasificacion', 'contingencia-accuracy'], guideSection: G.clasif,
      references: [guia(G.clasif), skTree, DID]
    },
    {
      id: 'accuracy-clasificacion', name: 'Accuracy de clasificación', english: 'Classification accuracy', aliases: ['exactitud del modelo', 'accuracy del modelo', 'proporción de aciertos', 'tasa de aciertos', 'accuracy'],
      category: 'Aprendizaje automático', topic: 'clasificacion',
      definition: 'Proporción de predicciones correctas de un clasificador: (VP + VN) dividido por el total de casos.',
      explanation: 'Es una métrica del modelo, no la dimensión de calidad «precisión (Accuracy)» del libro (p. 57, Clase 03), que mide si un dato representa la realidad. Se confunden por el nombre, y por eso la clase les dedica una diapositiva de contingencia. Puede engañar cuando las clases están desbalanceadas, y por eso se acompaña de precision y recall.',
      example: 'Prueba: (7 + 3) / 12 = 83,3 %. Entrenamiento: (16 + 8) / 28 = 85,7 %. Que el accuracy del modelo sea 83,3 % no dice nada de la exactitud (Accuracy) de los datos de entrada, que se midió aparte.',
      related: ['exactitud-datos', 'precision-clasificacion', 'recall-clasificacion', 'matriz-confusion', 'calidad-datos'],
      slides: ['metricas-clasificacion', 'contingencia-accuracy'], guideSection: G.conting,
      references: [guia(G.conting), libro('p. 57 (precisión o Accuracy como dimensión de calidad)'), skTree, DID]
    },
    {
      id: 'precision-clasificacion', name: 'Precision (de clasificación)', english: 'Precision', aliases: ['precision', 'valor predictivo positivo', 'exactitud de las alarmas', 'precision del modelo'],
      category: 'Aprendizaje automático', topic: 'clasificacion',
      definition: 'De los casos que el clasificador marcó como positivos, proporción que realmente lo era: VP / (VP + FP).',
      explanation: 'Responde cuánto se puede confiar en una alerta. No es la «precisión» del libro como dimensión de calidad ni la Precision de medida (la dispersión de medidas repetidas de la Clase 03): es una métrica de clasificación. Sube al reducir falsos positivos y puede bajar si el modelo marca más casos para no perder ninguno.',
      example: 'Prueba: 7 / (7 + 2) = 77,8 %: de 9 clientes marcados como abandono, 7 lo eran. En entrenamiento, 16 / (16 + 4) = 80 %.',
      related: ['recall-clasificacion', 'accuracy-clasificacion', 'matriz-confusion', 'precision-medicion', 'exactitud-datos'],
      slides: ['metricas-clasificacion', 'contingencia-accuracy'], guideSection: G.clasif,
      references: [guia(G.clasif), skTree, DID]
    },
    {
      id: 'recall-clasificacion', name: 'Recall (sensibilidad)', english: 'Recall', aliases: ['recall', 'sensibilidad', 'tasa de verdaderos positivos', 'cobertura de positivos'],
      category: 'Aprendizaje automático', topic: 'clasificacion',
      definition: 'De los casos realmente positivos, proporción que el clasificador logró detectar: VP / (VP + FN).',
      explanation: 'Responde cuántos casos importantes se escaparon. Es la métrica que prioriza quien no puede dejar pasar un positivo, a costa de más falsos positivos. Por eso se lee junto con la precision y no por separado. Un recall de 100 % no prueba que el modelo sea bueno si marca todo como positivo.',
      example: 'Prueba: 7 / (7 + 0) = 100 %: ningún abandono quedó sin detectar. Su contrapartida son los 2 falsos positivos, que bajan la precision a 77,8 %.',
      related: ['precision-clasificacion', 'accuracy-clasificacion', 'matriz-confusion', 'clasificacion-supervisada'],
      slides: ['metricas-clasificacion'], guideSection: G.clasif,
      references: [guia(G.clasif), skTree, DID]
    },

    /* ---------- Clustering ---------- */
    {
      id: 'clustering', name: 'Clustering (agrupamiento)', english: 'Clustering', aliases: ['agrupamiento', 'análisis de conglomerados', 'cluster analysis', 'segmentación automática', 'grupos de clientes'],
      category: 'Aprendizaje automático', topic: 'clustering',
      definition: 'Técnica no supervisada que agrupa casos parecidos entre sí y distintos de los de otros grupos, sin etiquetas previas.',
      explanation: 'El libro (p. 34) lo incluye entre las técnicas de minería de datos, y (pp. 38–39) ilustra la segmentación con k-means. La Actividad 2.1 (paso 8) pide aplicar clustering. El resultado depende de las variables elegidas, de su escala y del número de grupos, y los grupos no son categorías oficiales: son una ayuda para interpretar. Segmentar con clustering es distinto de la segmentación comercial declarada (Hogar o Empresa).',
      example: 'Con consumo_mensual y tickets_6m escalados, K-Means con K=3 forma tres grupos de 14, 12 y 14 clientes con inercia 0,881407.',
      related: ['k-means', 'centroide', 'inercia', 'aprendizaje-no-supervisado', 'segmentacion'],
      slides: ['kmeans', 'interpretar-grupos', 'actividad-21'], guideSection: G.clust,
      references: [guia(G.clust), libro('p. 34 y pp. 38–39'), act('p. 4 (paso 8)'), skKmeans]
    },
    {
      id: 'k-means', name: 'K-Means', english: 'K-means', aliases: ['kmeans', 'k-medias', 'algoritmo de Lloyd', 'k means'],
      category: 'Aprendizaje automático', topic: 'clustering',
      definition: 'Algoritmo de clustering que alterna asignar cada punto al centroide más cercano y recalcular los centroides como el promedio de sus puntos, hasta que las asignaciones no cambian.',
      explanation: 'El libro (pp. 38–39) lo usa como ejemplo de segmentación; la formulación (Lloyd, 1982) es profundización. Requiere elegir K y la inicialización, y es sensible a la escala. Las políticas de la clase, elaboración didáctica, son: escalado min-max, empate para el centroide de menor índice y grupo vacío que conserva el centroide anterior. Converge cuando las asignaciones no cambian o a las 20 iteraciones.',
      example: 'Con K=3 e inicio disperso converge en 2 iteraciones, con tamaños 14, 12 y 14 e inercia 0,881407; con inicio en los primeros puntos llega al mismo resultado. Con K=2 e inicio en los primeros puntos, la inercia es 5,328687 con grupos de 14 y 26.',
      related: ['clustering', 'centroide', 'inercia', 'escalamiento-variables', 'aprendizaje-no-supervisado'],
      slides: ['kmeans', 'interpretar-grupos'], guideSection: G.clust,
      references: [guia(G.clust), libro('pp. 38–39 (k-means)'), LLOYD, skKmeans]
    },
    {
      id: 'centroide', name: 'Centroide', english: 'Centroid', aliases: ['centroid', 'centro del grupo', 'punto promedio', 'prototipo del grupo'],
      category: 'Aprendizaje automático', topic: 'clustering',
      definition: 'Punto cuyo valor en cada variable es el promedio de los puntos de un grupo; representa al grupo en K-Means.',
      explanation: 'Su lectura en la escala original ayuda a interpretar el grupo, pero el centroide puede no coincidir con ningún cliente real. Si un grupo se queda sin puntos, el centroide no se puede recalcular; la política de la clase es conservar el anterior y avisar. Con empate de distancia, el punto va al centroide de menor índice.',
      example: 'Con K=3, los centroides finales escalados son (0,066; 0,111), (0,846; 0,167) y (0,294; 0,786) en (consumo, tickets): consumo bajo con pocos tickets, consumo alto con pocos tickets, y consumo medio con muchos tickets.',
      related: ['k-means', 'inercia', 'clustering', 'escalamiento-variables'],
      slides: ['kmeans', 'interpretar-grupos'], guideSection: G.clust,
      references: [guia(G.clust), libro('pp. 38–39'), LLOYD, skKmeans]
    },
    {
      id: 'inercia', name: 'Inercia (suma de cuadrados intragrupo)', english: 'Inertia', aliases: ['inertia', 'WCSS', 'suma de cuadrados dentro de los grupos', 'dispersión intragrupo'],
      category: 'Aprendizaje automático', topic: 'clustering',
      definition: 'Suma de las distancias al cuadrado de cada punto a su centroide: mide cuán compactos son los grupos.',
      explanation: 'K-Means busca minimizarla en cada iteración. Siempre baja o se mantiene al aumentar K, por lo que no basta por sí sola para elegir K: con tantos grupos como puntos valdría 0. Solo es comparable entre soluciones con las mismas variables y la misma escala. Es profundización (Lloyd, 1982; documentación de scikit-learn).',
      example: 'Misma tabla y misma escala: K=2 con primeros puntos, 5,328687; K=3, 0,881407; K=4 con inicio disperso, 0,709821. La caída de 2 a 3 es grande y la de 3 a 4 es pequeña, pero la elección de K se justifica además con la interpretación.',
      related: ['k-means', 'centroide', 'clustering', 'escalamiento-variables'],
      slides: ['kmeans', 'interpretar-grupos'], guideSection: G.clust,
      references: [guia(G.clust), LLOYD, skKmeans]
    }
  ] });
})();
