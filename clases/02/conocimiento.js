/* Clase 02 · catálogo de conceptos nuevos (fuente única de biblioteca, glosario y búsqueda). Contrato: docs/fases/02/contratos.md §2.2 */
/* Los ejemplos son ilustrativos: datos sintéticos, no provienen del CSV real de Telco Customer Churn ni de una institución real.
   Los conceptos elt, imputacion, data-custodian y matriz-raci son ampliaciones de literatura externa. */
(function () {
  const G = {
    puente: '01–02. De la Clase 01 a la transformación',
    proc: '03–04. Procesar datos: transformar, evaluar calidad y gobernar',
    etl: '05–07. ETL y ELT',
    limpieza: '08. Limpieza de datos: decidir antes de borrar',
    faltantes: '09. Faltantes, duplicados e inconsistencias',
    tipos: '10. Tipos, formatos y categorías: estandarización mínima',
    registro: '11. Registro de transformaciones e impacto',
    lab: '13. Laboratorio: del dato crudo al dato ajustado',
    consultas: '14–16. Consultas y análisis descriptivo',
    gob: '17–18. Gobernanza de datos: concepto, pilares y marcos',
    normas: '19–20. Estándares, políticas y procedimientos',
    ciclo: '21. Ciclo de gobernanza',
    roles: '22–23. Roles: Data Owner y Data Steward',
    actividad: '24. Orientaciones para la Actividad 1.1',
    contingencia: 'Contingencia: eliminar filas, datos personales y linaje'
  };
  const guia = seccion => ({ label: 'Guía de repaso, Clase 02: ' + seccion });
  const libro = pags => ({ label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, ' + pags });
  const ruta = pags => ({ label: 'Ruta S1, ' + pags });
  const pandasDoc = (nombre, ruta) => ({ label: 'Documentación de Pandas: ' + nombre, href: 'https://pandas.pydata.org/docs/' + ruta });
  const DAMA = { label: 'DAMA International (2017). DAMA-DMBOK: Data Management Body of Knowledge (2.ª ed.). Technics Publications' };
  const REIS = { label: 'Reis, J. y Housley, M. (2022). Fundamentals of Data Engineering. O\'Reilly' };
  const KHATRI = { label: 'Khatri, V. y Brown, C. V. (2010). Designing data governance. Communications of the ACM, 53(1), 148–152' };
  const FAIR = { label: 'Wilkinson, M. D. et al. (2016). The FAIR Guiding Principles for scientific data management and stewardship. Scientific Data, 3, 160018' };
  const ABRAHAM = { label: 'Abraham, R., Schneider, J. y vom Brocke, J. (2019). Data governance: A conceptual framework, structured review, and research agenda. International Journal of Information Management, 49, 424–438' };
  const LEY1581 = { label: 'Ley 1581 de 2012 (Colombia), protección de datos personales (mención general, sin asesoría legal)' };

  AcademicRegistry.define('02', { concepts: [

    /* ---------- Procesamiento y transformación ---------- */
    {
      id: 'procesamiento-datos', name: 'Procesamiento de datos', english: 'Data processing', aliases: ['procesar datos', 'data processing', 'etapa de procesamiento', 'tratamiento de datos'],
      category: 'Procesamiento', topic: 'fund',
      definition: 'Etapa del ciclo de vida en la que el dato crudo se transforma en un dato utilizable mediante operaciones como limpieza, transformación, integración y cálculo.',
      explanation: 'Ocupa la posición intermedia entre el almacenamiento y el análisis: recibe lo adquirido y entrega insumos para consultar, analizar y visualizar. Puede ejecutarse por lotes, en tiempo real o de forma distribuida, y suele tener retroalimentación: lo que el análisis revela mejora las reglas de procesamiento. Procesar no equivale a gobernar ni a medir calidad: son tres actividades distintas que se apoyan entre sí. Un error frecuente es creer que procesar «arregla» el dato; solo aplica reglas, y si la regla es incorrecta el defecto se propaga con apariencia de limpieza. En esta clase se estudia únicamente la transformación básica; la integración de varias fuentes corresponde a la Clase 04.',
      example: 'Un lote sintético de 10 filas de clientes llega como CSV (adquisición) y se guarda tal cual. En procesamiento se convierten `MonthlyCharges` y `TotalCharges` a número, se unifican las etiquetas de `Contract`, `gender` y `Churn` y se descarta el duplicado exacto de C03: de 10 filas crudas se pasa a 9 filas ajustadas (ejemplo ilustrativo).',
      related: ['ciclo-vida-dato', 'transformacion-datos', 'batch', 'almacenamiento', 'gestion-datos', 'calidad-datos'],
      slides: ['procesamiento-datos', 'tres-ejes'], guideSection: G.proc,
      references: [guia(G.proc), libro('p. 24–26'), REIS]
    },
    {
      id: 'gestion-datos', name: 'Gestión de datos', english: 'Data management', aliases: ['administración de datos', 'data management', 'gestión técnica de datos'],
      category: 'Procesamiento', topic: 'fund',
      definition: 'Conjunto de prácticas para almacenar, recuperar y procesar los datos de modo que sean localizables, accesibles y reutilizables.',
      explanation: 'Es el plano técnico y operativo: dónde viven los datos, cómo se consultan y cómo se procesan. Se distingue de la gobernanza, que define quién decide, con qué reglas y quién responde. En la fuente institucional el numeral titulado «Gestión de Datos» desarrolla en realidad la gobernanza; por eso esta clase usa «gestión» para almacenamiento, recuperación y procesamiento, y «gobernanza» para políticas, estándares, procedimientos y roles. La confusión de términos lleva a creer que contratar una herramienta de almacenamiento equivale a tener gobernanza, cuando una puede existir sin la otra.',
      example: 'En la institución de educación superior ficticia, el equipo de TI mantiene tres bases (matrícula, notas, bienestar) y ejecuta consultas diarias: eso es gestión. Que nadie haya decidido qué significa «estudiante activo» en las tres bases es una carencia de gobernanza.',
      related: ['gobernanza-datos', 'almacenamiento', 'procesamiento-datos', 'consulta-sql', 'ciclo-vida-dato'],
      slides: ['procesamiento-datos', 'gobernanza-concepto'], guideSection: G.proc,
      references: [guia(G.proc), libro('p. 22–25')]
    },
    {
      id: 'transformacion-datos', name: 'Transformación de datos', english: 'Data transformation', aliases: ['transformación', 'data transformation', 'data wrangling', 'preparación de datos', 'reglas de transformación'],
      category: 'Transformación', topic: 'fund',
      definition: 'Cambio deliberado de la estructura, el formato o el contenido de un conjunto de datos mediante reglas explícitas para volverlo utilizable.',
      explanation: 'Abarca limpieza, corrección de tipos, estandarización de formatos y unidades, enriquecimiento (crear variables derivadas) y reestructuración. Cada regla debe poder explicarse, repetirse y revertirse: por eso se aplica sobre una copia y se documenta. Es solo uno de los tres ejes de la clase: la transformación técnica responde cómo se vuelve utilizable el dato; la calidad responde si es adecuado para el propósito; la gobernanza responde quién decide y con qué reglas. Puede ejecutarse sin gobernanza, pero entonces no queda justificada ni es repetible. Una transformación no mide por sí misma si el resultado es correcto: requiere validación posterior.',
      example: 'Regla sintética: `pd.to_numeric(df["TotalCharges"].str.strip(), errors="coerce")`. En el lote de 10 filas la columna llega como texto; tras la conversión quedan 8 números y 2 faltantes (C05, con cadena vacía, y C09, con un espacio). La regla es técnica: qué hacer con esos 2 faltantes es otra decisión.',
      related: ['procesamiento-datos', 'etl', 'limpieza-datos', 'estandarizacion-datos', 'registro-transformaciones', 'calidad-datos'],
      slides: ['tres-ejes', 'etl-proceso', 'laboratorio-transformacion'], guideSection: G.proc,
      references: [guia(G.proc), libro('p. 66–67 y 94'), pandasDoc('to_numeric', 'reference/api/pandas.to_numeric.html')]
    },
    {
      id: 'etl', name: 'ETL (extraer, transformar, cargar)', english: 'Extract, Transform, Load', aliases: ['ETL', 'extract transform load', 'extracción transformación y carga', 'proceso ETL', 'pipeline ETL'],
      category: 'Transformación', topic: 'etl',
      definition: 'Proceso que extrae datos de las fuentes, los transforma en un área intermedia aplicando reglas y luego carga el resultado al destino.',
      explanation: 'El orden es el rasgo definitorio: la transformación ocurre antes de la carga, de modo que el destino recibe datos ya limpios y con el modelo común. Ventajas: el destino solo guarda lo validado y la regla queda centralizada. Límites: si cambia una regla de negocio hay que volver a extraer o reprocesar desde la fuente, y lo que se descartó en la transformación puede no conservarse. Suele ejecutarse por lotes (por ejemplo, cada noche). Error frecuente: confundir ETL con cualquier movimiento de datos, o con la integración de varias fuentes, tema de la Clase 04. Aquí se usa solo como patrón de procesamiento.',
      example: 'Un ETL nocturno sintético extrae las 10 filas del sistema de facturación, deja 9 tras quitar el duplicado exacto de C03 y unificar etiquetas, y carga esas 9 al repositorio de análisis. La fila repetida no llega al destino.',
      related: ['transformacion-datos', 'elt', 'batch', 'extraccion-incremental', 'data-warehouse', 'limpieza-datos'],
      slides: ['etl-proceso', 'simulacion-etl-elt'], guideSection: G.etl,
      references: [guia(G.etl), libro('p. 60–62 y 95'), DAMA]
    },
    {
      id: 'elt', name: 'ELT (extraer, cargar, transformar)', english: 'Extract, Load, Transform', aliases: ['ELT', 'extract load transform', 'carga primero', 'transformación en destino'],
      category: 'Transformación', topic: 'etl',
      definition: 'Variante en la que los datos se cargan primero al destino y se transforman allí, normalmente con la capacidad de cómputo del propio almacén. Ampliación de literatura externa.',
      explanation: 'Ampliación de literatura externa: la fuente institucional solo menciona la etiqueta «ETL/ELT» sin definir ELT, por lo que no figura en la fuente institucional ni es requisito del curso. En ELT el dato crudo se conserva en el destino, lo que permite rehacer transformaciones cuando cambia una regla sin volver a extraer. A cambio, exige un destino con capacidad de cómputo y gobernar bien el acceso al dato crudo, que puede contener información sensible o sin validar. No es «mejor» que ETL: la elección depende del volumen, la capacidad del destino, la necesidad de conservar el crudo y los controles de seguridad. Un error común es presentarlo como sustituto universal de ETL.',
      example: 'Con el mismo lote sintético de 10 filas, un ELT carga las 10 al destino y luego una consulta de transformación produce una vista de 9. Si mañana se decide conservar el duplicado de C03 para auditoría, el crudo sigue disponible sin volver a extraer.',
      related: ['etl', 'transformacion-datos', 'data-lake', 'data-warehouse', 'linaje', 'control-acceso'],
      slides: ['elt-comparacion', 'simulacion-etl-elt'], guideSection: G.etl,
      references: [guia(G.etl), REIS, DAMA]
    },
    {
      id: 'limpieza-datos', name: 'Limpieza de datos (Data Cleansing)', english: 'Data cleansing', aliases: ['Data Cleansing', 'Data Cleaning', 'depuración de datos', 'depuración', 'limpiar datos', 'data scrubbing'],
      category: 'Transformación', topic: 'limpieza',
      definition: 'Corrección o eliminación justificada de registros duplicados, incompletos, incoherentes o erróneos para mejorar la adecuación del conjunto a su propósito.',
      explanation: 'Limpiar es decidir, no solo borrar. Parte de un diagnóstico previo (`data-profiling`), se aplica sobre una copia y registra qué cambió, por qué y con qué impacto. Las opciones habituales son corregir, conservar marcando, imputar o eliminar, y cada una altera la población o la distribución. Un faltante, duplicado o atípico no se elimina automáticamente sin comprender el contexto: puede ser un caso legítimo (un cliente nuevo con 0 meses sin cargos acumulados). Limpiar mejora la calidad pero no la garantiza: hay defectos de origen y de significado que ninguna operación técnica repara. Las dimensiones formales de calidad se estudian en la Clase 03.',
      example: 'En el lote sintético de 10 filas: 1 duplicado exacto (C03; se conserva una, quedan 9), `tenure` = -3 en C07 (valor inválido: se marca como faltante sin borrar la fila), `MonthlyCharges` = "abc" en C08 (no convertible: faltante) y etiquetas inconsistentes en `Contract`, `gender` y `Churn` (se unifican). La tasa de abandono pasa de 4/10 = 40 % a 3/9 = 33,3 %: la limpieza cambió la cifra.',
      related: ['data-profiling', 'valores-faltantes', 'duplicados', 'imputacion', 'estandarizacion-datos', 'registro-transformaciones', 'calidad-datos'],
      slides: ['limpieza-concepto', 'faltantes-duplicados', 'laboratorio-transformacion', 'contingencia-eliminar-filas'], guideSection: G.limpieza,
      references: [guia(G.limpieza), libro('p. 21–22, 44 y 93'), pandasDoc('DataFrame.drop_duplicates', 'reference/api/pandas.DataFrame.drop_duplicates.html')]
    },
    {
      id: 'imputacion', name: 'Imputación de valores', english: 'Imputation', aliases: ['imputar', 'imputation', 'rellenar faltantes', 'fillna', 'relleno de valores', 'sustitución de faltantes'],
      category: 'Transformación', topic: 'limpieza',
      definition: 'Sustitución de valores faltantes por valores estimados (constante, promedio, mediana, moda o regla de negocio) para conservar los registros. Ampliación de literatura externa.',
      explanation: 'Ampliación de literatura externa: no figura en la fuente institucional, que no describe métodos de imputación y solo advierte, a propósito de atributos incompletos y en el contexto de datos maestros, contra las inferencias arbitrarias (se usa aquí como principio general); por eso toda imputación debe regirse por una regla justificada. Imputar conserva filas pero introduce valores que no fueron observados: reduce la variabilidad si se usa la media y puede sesgar si el faltante no es aleatorio. Antes de imputar hay que preguntarse por qué falta el dato. Alternativas: dejarlo como faltante, marcarlo con un indicador o excluirlo del cálculo concreto. Debe registrarse qué columna, cuántos valores y con qué regla.',
      example: 'En el lote sintético, tras quitar el duplicado y convertir a número, `TotalCharges` tiene 2 faltantes: C09 (cadena " ", `tenure` = 0: aún no ha facturado) y C05 (cadena vacía, `tenure` = 8). Solo C09 recibe 0 por una regla de negocio documentada; C05 no se imputa y queda como faltante (1 de 9). Imputar la media o la mediana en C05 inventaría un cargo no observado.',
      related: ['valores-faltantes', 'limpieza-datos', 'regla-semantica', 'registro-transformaciones', 'estadistica-descriptiva'],
      slides: ['faltantes-duplicados', 'contingencia-eliminar-filas'], guideSection: G.faltantes,
      references: [guia(G.faltantes), libro('p. 70 (advertencia sobre inferencias arbitrarias, en el contexto de datos maestros; se usa aquí como principio general)'), pandasDoc('Trabajo con datos faltantes', 'user_guide/missing_data.html'), pandasDoc('DataFrame.fillna', 'reference/api/pandas.DataFrame.fillna.html')]
    },
    {
      id: 'estandarizacion-datos', name: 'Estandarización de datos (mínima)', english: 'Data standardization', aliases: ['estandarización', 'data standardization', 'unificar formatos', 'normalización de formatos', 'formatos comunes', 'unificar categorías'],
      category: 'Transformación', topic: 'limpieza',
      definition: 'Aplicación de reglas y formatos comunes (tipos, formato de fecha, unidades, nomenclatura y codificación de categorías) para que el dato se interprete de modo uniforme.',
      explanation: 'En esta clase significa formato, unidad, nomenclatura y codificación: quitar espacios, unificar mayúsculas, escribir las fechas en un formato único (ISO 8601, AAAA-MM-DD) y reducir variantes de una categoría a un valor. No es la puntuación z de aprendizaje automático, aunque ese uso del término es común y conviene no confundirlo. Tampoco incluye la validación y normalización formales, que se estudian en la Clase 03. El criterio mínimo es no cambiar el significado: unificar «Yes» y «yes» es seguro; fusionar categorías distintas por parecerse no lo es. Los códigos y formatos acordados se formalizan en un estándar de datos.',
      example: 'En el lote sintético de 10 filas, `Contract` tiene 6 escrituras distintas (por ejemplo «Month-to-month», «month-to-month», «Month-to-month » con espacio y «month to month»). Con `strip` y un mapeo explícito a las etiquetas del estándar quedan 3 categorías; tras quitar el duplicado de C03, `Month-to-month` agrupa 5 filas, `One year` 2 y `Two year` 2.',
      related: ['estandar-datos', 'transformacion-datos', 'tipo-fisico-semantico', 'validacion-esquema', 'limpieza-datos', 'calidad-datos'],
      slides: ['tipos-estandarizacion', 'estandares-datos'], guideSection: G.tipos,
      references: [guia(G.tipos), libro('p. 59 y 94'), pandasDoc('Series.str.strip', 'reference/api/pandas.Series.str.strip.html')]
    },
    {
      id: 'registro-transformaciones', name: 'Registro de transformaciones', english: 'Transformation log', aliases: ['bitácora de transformaciones', 'bitácora de limpieza', 'log de cambios', 'documentar transformaciones', 'registro de cambios', 'antes y después'],
      category: 'Transformación', topic: 'limpieza',
      definition: 'Documento o estructura que anota, para cada transformación, qué cambió, por qué, con qué regla, cuántos registros afectó y con qué impacto en los resultados.',
      explanation: 'Convierte una limpieza en evidencia: permite repetirla, auditarla y explicarla a terceros. Un registro mínimo incluye columna o conjunto, regla aplicada, conteos antes y después, motivo e impacto sobre al menos una medida (una tasa, un promedio). Es la base práctica de la trazabilidad y del linaje del dato, y desde la gobernanza las reglas aplicadas deben documentarse y versionarse. No basta con guardar el archivo final: sin registro no se sabe qué se perdió. Un error común es anotar la acción sin el impacto («eliminé duplicados») cuando el valor está en cuantificarlo.',
      example: 'Entrada sintética: «`Churn`/duplicados: se eliminó 1 de 10 filas (C03 repetida, duplicado exacto); tasa de abandono antes 4/10 = 40 %, después 3/9 = 33,3 %». Otra: «`TotalCharges`: 2 no convertibles; C09 (tenure 0) = 0 por regla de negocio; C05 queda faltante». Cualquiera puede recalcularlo con el lote declarado.',
      related: ['trazabilidad', 'linaje', 'limpieza-datos', 'transformacion-datos', 'procedimiento-datos', 'evidencia'],
      slides: ['bitacora-impacto', 'laboratorio-transformacion', 'contingencia-linaje'], guideSection: G.registro,
      references: [guia(G.registro), libro('p. 44 y 66–67')]
    },

    /* ---------- Consultas y análisis descriptivo ---------- */
    {
      id: 'consulta-descriptiva', name: 'Consulta descriptiva', english: 'Descriptive query', aliases: ['consulta', 'análisis descriptivo', 'agrupar y agregar', 'groupby', 'filtrar y agrupar', 'consulta de resumen'],
      category: 'Exploración', topic: 'lab',
      definition: 'Pregunta formulada sobre los datos con filtro, agrupación y medida (conteo, suma, promedio, proporción) cuya respuesta resume lo observado sin explicar causas.',
      explanation: 'Una consulta bien formulada declara la población, el filtro, la agrupación, la medida y el denominador. Puede escribirse en SQL (`SELECT`, `WHERE`, `GROUP BY`) o en Pandas (`query`, `groupby`, `agg`). Describe: dice cuántos o qué proporción, no por qué. Errores frecuentes: calcular un porcentaje sin aclarar el denominador, agrupar con categorías sin estandarizar, ignorar los faltantes que excluye un promedio e interpretar una diferencia como causa. La agregación se usa aquí solo de modo descriptivo; como técnica de integración pertenece a la Clase 04. Minería y aprendizaje automático quedan fuera.',
      example: 'Sobre el lote ajustado de 9 filas: `df.groupby("Contract")["churn"].agg(["count", "sum", "mean"])` entrega `Month-to-month`: 5 clientes, 3 abandonos (60 %); `One year`: 2 clientes, 0 (0 %); `Two year`: 2 clientes, 0 (0 %). Total: 3/9 = 33,3 %.',
      related: ['consulta-sql', 'estadistica-descriptiva', 'segmentacion', 'granularidad', 'unidad-analisis', 'valores-faltantes'],
      slides: ['consultas-recuperacion', 'simulacion-consultas', 'interpretar-resultados'], guideSection: G.consultas,
      references: [guia(G.consultas), libro('p. 33–34 y 37'), ruta('p. 3 y 5'), pandasDoc('Comparación con SQL', 'getting_started/comparison/comparison_with_sql.html')]
    },
    {
      id: 'segmentacion', name: 'Segmentación y comparación', english: 'Segmentation', aliases: ['segmentar', 'segmentación', 'comparar grupos', 'segmentos', 'análisis por segmento'],
      category: 'Exploración', topic: 'lab',
      definition: 'División de la población en grupos definidos por una o más variables para comparar una misma medida entre ellos.',
      explanation: 'Es el paso que convierte una cifra global en una comparación útil: la tasa total puede ocultar que un segmento se comporta muy distinto. Para que sea válida, los grupos deben ser excluyentes, estar bien definidos y tener un tamaño visible: una proporción alta en un grupo de 3 clientes pesa poco. Mezclar poblaciones o períodos produce sesgo. Comparar no demuestra causalidad: que dos variables coincidan en un segmento no prueba que una cause la otra. En la rúbrica de la actividad, las comparaciones y segmentaciones distinguen el nivel superior de análisis.',
      example: 'Con el lote sintético ajustado de 9 filas, abandono por contrato: `Month-to-month` 3 de 5 (60 %); `One year` 0 de 2; `Two year` 0 de 2. La conclusión prudente es descriptiva: en esta muestra de 9 clientes el abandono se concentra en contratos mensuales; no basta para afirmar la causa.',
      related: ['consulta-descriptiva', 'estadistica-descriptiva', 'granularidad', 'estandarizacion-datos', 'unidad-analisis'],
      slides: ['simulacion-consultas', 'interpretar-resultados'], guideSection: G.consultas,
      references: [guia(G.consultas), ruta('p. 5'), libro('p. 65')]
    },

    /* ---------- Gobernanza ---------- */
    {
      id: 'gobernanza-datos', name: 'Gobernanza de datos', english: 'Data governance', aliases: ['gobierno de datos', 'data governance', 'gobernanza', 'gobierno del dato'],
      category: 'Gobernanza', topic: 'gob',
      definition: 'Sistema de políticas, estándares, procesos y responsabilidades que define quién decide, con qué reglas y quién responde por el uso de los datos de una organización.',
      explanation: 'Opera en tres niveles: propiedades de los datos (calidad, integridad), responsabilidad (quién es propietario, quién administra, quién audita) y transparencia (procesos visibles y rastreables). La gobernanza no corrige datos: define reglas y responsables; la transformación las ejecuta y la calidad mide el resultado. Calidad y gobernanza no son lo mismo y deben trabajar juntas. Sin gobernanza, una limpieza puede ser técnicamente correcta pero no estar autorizada, ni ser repetible. Error frecuente: reducirla a un documento o a una herramienta; es una práctica continua que requiere roles.',
      example: 'En la institución de educación superior ficticia hay tres bases con códigos de programa distintos y duplicados de estudiantes. Limpiarlas una vez es transformación; decidir qué código es el oficial, quién lo mantiene y cada cuánto se revisa es gobernanza.',
      related: ['gestion-datos', 'calidad-datos', 'metadatos', 'marco-gobernanza', 'politica-datos', 'data-owner', 'data-steward'],
      slides: ['gobernanza-concepto', 'tres-ejes', 'sintesis'], guideSection: G.gob,
      references: [guia(G.gob), libro('p. 11, 40 y 95'), KHATRI, ABRAHAM]
    },
    {
      id: 'marco-gobernanza', name: 'Marco de gobernanza', english: 'Governance framework', aliases: ['framework de gobernanza', 'marco de gobierno de datos', 'pilares de gobernanza', 'DAMA', 'modelo de gobernanza'],
      category: 'Gobernanza', topic: 'gob',
      definition: 'Estructura organizada que articula los componentes de la gobernanza (calidad, metadatos, seguridad, políticas, roles) para aplicarlos de forma coherente.',
      explanation: 'La fuente institucional destaca tres componentes: calidad de datos, gestión de metadatos y seguridad, y presenta marcos en tres niveles: normativo (principios como FAIR y normas ISO), metodológico u organizacional y tecnológico u operativo. Un marco no es una receta única: se adapta al tamaño, al sector y al riesgo de cada organización. Existen marcos de referencia externos (por ejemplo el de DAMA), que son ampliación y no requisito. Error frecuente: adoptar un marco completo sin definir primero quién decide; un marco sin roles asignados queda en el papel.',
      example: 'Para el conjunto sintético de la institución ficticia, un marco mínimo define calidad (duplicados y formatos), metadatos (glosario de «estudiante activo») y seguridad (quién consulta datos de bienestar), con un propietario por componente.',
      related: ['gobernanza-datos', 'principios-fair', 'calidad-datos', 'metadatos', 'seguridad-datos', 'ciclo-gobernanza'],
      slides: ['pilares-marcos'], guideSection: G.gob,
      references: [guia(G.gob), libro('p. 41–42'), DAMA, ABRAHAM]
    },
    {
      id: 'principios-fair', name: 'Principios FAIR', english: 'FAIR principles', aliases: ['FAIR', 'findable accessible interoperable reusable', 'localizable accesible interoperable reutilizable', 'datos FAIR'],
      category: 'Gobernanza', topic: 'gob',
      definition: 'Conjunto de principios para que los datos sean localizables, accesibles, interoperables y reutilizables (Findable, Accessible, Interoperable, Reusable).',
      explanation: 'Se apoyan en metadatos ricos, identificadores persistentes, formatos y vocabularios comunes y condiciones de uso claras. Accesible no significa abierto: significa que se sabe cómo y bajo qué condiciones obtener el dato, y puede haber autenticación. No son una norma de cumplimiento ni una medida de calidad: orientan el diseño de estándares y catálogos. Error frecuente: creer que aplicar FAIR garantiza que los datos sean correctos; solo facilita encontrarlos, entenderlos y reutilizarlos.',
      example: 'Un conjunto sintético de deserción es más reutilizable si su descripción declara unidad de análisis y diccionario de variables (localizable e interoperable) y su política indica quién puede solicitarlo (accesible), aunque no sea público.',
      related: ['metadatos', 'estandar-datos', 'marco-gobernanza', 'data-contract', 'gestion-datos'],
      slides: ['pilares-marcos', 'estandares-datos'], guideSection: G.gob,
      references: [guia(G.gob), libro('p. 42–43'), FAIR]
    },
    {
      id: 'estandar-datos', name: 'Estándar de datos', english: 'Data standard', aliases: ['estándar', 'data standard', 'glosario empresarial', 'diccionario de datos', 'reglas de formato', 'formatos y codificación'],
      category: 'Gobernanza', topic: 'gob',
      definition: 'Directriz acordada que fija cómo se nombran, formatean y codifican los datos y qué reglas básicas deben cumplir, para que se organicen de forma consistente.',
      explanation: 'Reúne cuatro elementos habituales: glosario de términos (qué significa «cliente activo»), formatos (por ejemplo fechas ISO 8601), códigos maestros (catálogos de categorías) y reglas de validación (obligatoriedad, longitud, valores permitidos). La estandarización mínima aplicada en la limpieza ejecuta un estándar; sin estándar escrito cada analista decide distinto. Un estándar efectivo es específico y verificable: «la fecha se escribe AAAA-MM-DD» sí lo es, «los datos deben ser consistentes» no. Se complementa con la política (quién accede) y el procedimiento (cómo y cuándo se gestiona).',
      example: 'Estándar sintético para el conjunto de deserción: `programa` usa el código del catálogo institucional (`ING-SIS`, no «Sistemas» ni «Ing. Sist.»); `fecha_matricula` en AAAA-MM-DD; `estado` solo admite `activo` o `retirado`.',
      related: ['estandarizacion-datos', 'metadatos', 'politica-datos', 'procedimiento-datos', 'principios-fair', 'validacion-esquema', 'regla-semantica'],
      slides: ['estandares-datos', 'actividad'], guideSection: G.normas,
      references: [guia(G.normas), libro('p. 43'), ruta('p. 3')]
    },
    {
      id: 'politica-datos', name: 'Política de datos', english: 'Data policy', aliases: ['política de acceso y uso', 'política de gobernanza', 'data policy', 'política de acceso', 'política de uso de datos'],
      category: 'Gobernanza', topic: 'gob',
      definition: 'Documento formal que establece cómo se protegen y gestionan los datos: quién puede acceder, con qué criterios y para qué propósito.',
      explanation: 'Responde a quién, qué y para qué: roles autorizados, propósito permitido, nivel de sensibilidad y condiciones (consentimiento, autenticación, cifrado, auditoría). Debe ser breve, aplicable y aprobada por quien responde por el dato. Se diferencia del estándar (cómo se escribe el dato) y del procedimiento (cómo se hace la tarea). Error frecuente: redactar la política como un listado de prohibiciones generales sin roles ni criterios verificables. Para datos personales hay normativa específica; aquí solo se alude a ella en términos generales, sin asesoría legal.',
      example: 'Política sintética de una línea: «El tablero de riesgo de deserción solo lo consultan coordinadores de programa y bienestar, para acciones de acompañamiento; los datos individuales no se exportan fuera de la institución».',
      related: ['estandar-datos', 'procedimiento-datos', 'control-acceso', 'proteccion-datos-personales', 'data-owner', 'seguridad-datos'],
      slides: ['politicas-procedimientos', 'actividad', 'contingencia-datos-personales'], guideSection: G.normas,
      references: [guia(G.normas), libro('p. 43 y 96'), KHATRI]
    },
    {
      id: 'procedimiento-datos', name: 'Procedimiento de datos', english: 'Data procedure', aliases: ['procedimiento de gestión', 'procedimiento', 'data procedure', 'proceso documentado', 'validaciones mínimas'],
      category: 'Gobernanza', topic: 'gob',
      definition: 'Descripción paso a paso de cómo se ejecutan las actividades sobre los datos: caracterización, limpieza, transformación, almacenamiento, retención, eliminación y auditoría.',
      explanation: 'Convierte la política en acciones repetibles: quién hace qué, en qué orden, con qué frecuencia y con qué validaciones. Un procedimiento mínimo indica la frecuencia de actualización y las validaciones previas a publicar (formato, duplicados, faltantes en columnas obligatorias). Si no se audita periódicamente que se cumple, pierde valor. Error frecuente: confundirlo con el código que ejecuta la tarea; el código puede cambiar, el procedimiento declara responsables y controles. No necesita herramientas específicas.',
      example: 'Procedimiento sintético semanal: (1) el steward carga el extracto del lunes; (2) valida que `id_estudiante` no se repita y que las fechas sean AAAA-MM-DD; (3) registra conteos antes y después; (4) publica o devuelve a la fuente con la observación.',
      related: ['politica-datos', 'estandar-datos', 'frecuencia-actualizacion', 'registro-transformaciones', 'ciclo-gobernanza', 'data-steward'],
      slides: ['politicas-procedimientos', 'ciclo-gobernanza', 'actividad'], guideSection: G.normas,
      references: [guia(G.normas), libro('p. 44'), ruta('p. 3')]
    },
    {
      id: 'frecuencia-actualizacion', name: 'Frecuencia de actualización', english: 'Update frequency', aliases: ['periodicidad de actualización', 'refresco de datos', 'cadencia de actualización', 'update frequency', 'actualización periódica'],
      category: 'Gobernanza', topic: 'gob',
      definition: 'Intervalo con el que se renueva un conjunto de datos, definido según la necesidad de la decisión que apoya.',
      explanation: 'No hay una frecuencia correcta en abstracto: depende de qué tan rápido cambia el fenómeno, qué decisión se toma y cuánto cuesta actualizar. La Ruta S1 la exige como parte del procedimiento, pero la fuente institucional no la define ni da criterios; los de esta clase son orientativos. Debe declararse junto con el corte temporal, para saber de qué fecha es el dato. Una frecuencia más alta no siempre mejora el resultado: puede aumentar costos y propagar errores sin validar. Error frecuente: declarar «periódicamente» sin intervalo ni responsable.',
      example: 'Para el tablero sintético de deserción: actualización semanal (los lunes), porque la institución decide acompañamientos semanales; el conjunto de matrícula, que cambia por semestre, se actualiza al cierre de cada período académico.',
      related: ['procedimiento-datos', 'batch', 'ciclo-vida-dato', 'data-contract', 'extraccion-incremental'],
      slides: ['politicas-procedimientos', 'actividad'], guideSection: G.normas,
      references: [guia(G.normas), ruta('p. 3')]
    },
    {
      id: 'control-acceso', name: 'Control de acceso', english: 'Access control', aliases: ['permisos', 'autorización', 'access control', 'mínimo privilegio', 'quién puede ver los datos', 'privilegios'],
      category: 'Seguridad y privacidad', topic: 'gob',
      definition: 'Conjunto de reglas y mecanismos que determinan quién puede consultar, modificar o compartir un conjunto de datos y con qué criterios.',
      explanation: 'Se decide en la política (quién y para qué) y se implementa técnicamente con cuentas, roles y permisos. Un criterio práctico es otorgar solo el acceso necesario para la tarea y revisarlo periódicamente. El acceso se define por rol y propósito, no por jerarquía. Error frecuente: confundir acceso con propiedad: quien puede leer un dato no es su propietario ni puede redefinir su uso. Registrar los accesos permite auditar. Los mecanismos concretos (autenticación, cifrado) quedan fuera de esta clase.',
      example: 'Caso sintético: coordinadores de programa ven el riesgo de sus propios estudiantes; el analista ve datos sin nombre ni documento; solo el steward puede modificar los códigos del catálogo. Cada permiso responde a una tarea.',
      related: ['politica-datos', 'seguridad-datos', 'proteccion-datos-personales', 'data-owner', 'fuga-informacion'],
      slides: ['politicas-procedimientos', 'contingencia-datos-personales'], guideSection: G.normas,
      references: [guia(G.normas), libro('p. 24, 43 y 68')]
    },
    {
      id: 'seguridad-datos', name: 'Seguridad de datos', english: 'Data security', aliases: ['seguridad de la información', 'data security', 'protección frente a accesos indebidos', 'confidencialidad e integridad'],
      category: 'Seguridad y privacidad', topic: 'gob',
      definition: 'Medidas para proteger los datos frente a accesos no autorizados, pérdida, alteración o divulgación a lo largo de su ciclo de vida.',
      explanation: 'Es uno de los tres componentes de un marco de gobernanza, junto con la calidad y los metadatos. Incluye control de acceso, protección en almacenamiento y tránsito, copias de respaldo y auditoría. Seguridad y gobernanza se relacionan pero no son iguales: la gobernanza decide qué debe protegerse y quién responde; la seguridad aporta los mecanismos. Un dato bien protegido puede ser de mala calidad, y viceversa. Error frecuente: pensar que la seguridad es solo tarea de TI, cuando la clasificación de qué es sensible la decide quien responde por el dato.',
      example: 'En la institución ficticia, el extracto de deserción con notas y datos de bienestar se clasifica como sensible: acceso por rol, registro de consultas y prohibición de enviarlo por correo sin protección.',
      related: ['control-acceso', 'proteccion-datos-personales', 'marco-gobernanza', 'politica-datos', 'fuga-informacion'],
      slides: ['pilares-marcos', 'contingencia-datos-personales'], guideSection: G.gob,
      references: [guia(G.gob), libro('p. 41 y 96'), DAMA]
    },
    {
      id: 'proteccion-datos-personales', name: 'Protección de datos personales', english: 'Personal data protection', aliases: ['habeas data', 'datos personales', 'privacidad', 'Ley 1581', 'consentimiento', 'GDPR', 'datos sensibles'],
      category: 'Seguridad y privacidad', topic: 'gob',
      definition: 'Conjunto de principios y normas que regulan cómo se recolectan, usan y conservan los datos que identifican a una persona.',
      explanation: 'En Colombia la Ley 1581 de 2012 es el marco general; en Europa existe el GDPR. Esta clase solo la menciona en términos generales y no da asesoría legal. Para la práctica de datos implica preguntarse si hay datos que identifican a alguien, para qué se recolectaron, quién puede verlos y por cuánto tiempo se conservan. Los conjuntos de práctica deben usar datos sintéticos o anonimizados. Error frecuente: creer que quitar el nombre basta; combinar variables (programa, edad, fecha) puede volver a identificar a una persona. La decisión sobre el uso de datos personales corresponde a quien responde por ellos y al área legal.',
      example: 'El conjunto sintético de deserción de la clase usa identificadores ficticios (`E001`, `E002`). Si fuera real, el campo `diagnostico_bienestar` requeriría autorización específica, acceso restringido y propósito declarado.',
      related: ['control-acceso', 'seguridad-datos', 'politica-datos', 'fuga-informacion', 'data-owner'],
      slides: ['contingencia-datos-personales'], guideSection: G.contingencia,
      references: [guia(G.contingencia), libro('p. 16, 41 y 44'), LEY1581]
    },

    /* ---------- Roles ---------- */
    {
      id: 'data-owner', name: 'Propietario de los datos (Data Owner)', english: 'Data owner', aliases: ['data owner', 'propietario de datos', 'dueño del dato', 'responsable del dato', 'propietario de los datos'],
      category: 'Roles y responsabilidades', topic: 'roles',
      definition: 'Rol responsable del uso estratégico de un activo de datos («Adquisición, gestión y gobernanza de datos», p. 44).',
      explanation: 'Según la fuente institucional, es el responsable del uso estratégico del activo y es uno de sus dos roles. Elaboración didáctica de la clase (no es texto de la fuente): se lo asocia con decidir el propósito, el acceso y los estándares aplicables, y con responder por esas decisiones; no ejecuta la operación diaria. Su ámbito suele ser un dominio concreto (matrícula, facturación), no «todos los datos». Un rol no es una persona única ni un cargo fijo: lo importante es que alguien esté nombrado. Error frecuente: confundir al propietario con quien guarda el archivo o con quien tiene más permisos; poder leer un dato no implica ser su propietario. Se complementa con el Data Steward, que gestiona la operación.',
      example: 'En la institución ficticia, la vicerrectoría académica es propietaria del conjunto de matrícula: aprueba quién lo consulta, para qué y qué significa «estudiante activo». No corrige los duplicados.',
      related: ['data-steward', 'politica-datos', 'control-acceso', 'gobernanza-datos', 'metadatos'],
      slides: ['roles-owner-steward', 'caso-gobernanza'], guideSection: G.roles,
      references: [guia(G.roles), libro('p. 41 y 44'), ruta('p. 3 y 6')]
    },
    {
      id: 'data-steward', name: 'Administrador de datos (Data Steward)', english: 'Data steward', aliases: ['data steward', 'administrador de datos', 'steward', 'responsable operativo del dato'],
      category: 'Roles y responsabilidades', topic: 'roles',
      definition: 'Rol que gestiona las operaciones sobre los datos («Adquisición, gestión y gobernanza de datos», p. 44).',
      explanation: 'Según la fuente institucional, es quien gestiona las operaciones y es el segundo de sus dos roles. Elaboración didáctica de la clase (no es texto de la fuente): coordina lo decidido por el propietario, valida formatos, atiende duplicados, mantiene el glosario y el catálogo de códigos, avisa de los problemas y, con el equipo técnico, gestiona la implementación (en el modelo externo, ese equipo se nombra Data Custodian). «Administrador de datos» no equivale a administrador de base de datos (DBA), cuyo foco es el motor técnico. Error frecuente: asignarle decisiones de acceso o de significado que son del propietario, o esperar que corrija el origen sin autorización. Trabaja con el propietario y con quienes transforman los datos.',
      example: 'En la institución ficticia, una coordinadora de registro académico actúa como steward: detecta que `ING-SIS` aparece escrito de cuatro formas, propone el código oficial al propietario y valida cada semana que no haya identificadores repetidos.',
      related: ['data-owner', 'estandar-datos', 'calidad-datos', 'metadatos', 'procedimiento-datos', 'limpieza-datos'],
      slides: ['roles-owner-steward', 'caso-gobernanza'], guideSection: G.roles,
      references: [guia(G.roles), libro('p. 41 y 44'), ruta('p. 3 y 6')]
    },
    {
      id: 'ciclo-gobernanza', name: 'Ciclo de gobernanza de datos', english: 'Data governance cycle', aliases: ['ciclo de gobierno de datos', 'establecimiento implementación monitoreo mejora', 'governance lifecycle', 'mejora continua'],
      category: 'Gobernanza', topic: 'gob',
      definition: 'Proceso continuo de cuatro fases: establecer estándares, roles, políticas y procedimientos; implementarlos; monitorear su cumplimiento; y mejorarlos.',
      explanation: 'Las fases son establecimiento (definir estándares, roles, políticas y procedimientos), implementación (asignar los roles, primero propietario y luego administrador, y aplicar las prácticas), monitoreo (supervisar, medir, auditar) y mejora continua. Es un ciclo, no un documento: los hallazgos del monitoreo retroalimentan los estándares. No se delega a una sola persona. Error frecuente: redactar las reglas y no monitorear su cumplimiento. Una regla sin seguimiento deja de aplicarse sin que nadie lo note.',
      example: 'Ciclo sintético para el conjunto de deserción: establecer (código de programa, propietario y steward); implementar (carga semanal con validaciones); monitorear (porcentaje de filas rechazadas); mejorar (añadir una validación si sube el rechazo).',
      related: ['gobernanza-datos', 'procedimiento-datos', 'data-owner', 'data-steward', 'ciclo-vida-dato', 'marco-gobernanza'],
      slides: ['ciclo-gobernanza'], guideSection: G.ciclo,
      references: [guia(G.ciclo), libro('p. 44–45'), DAMA]
    },
    {
      id: 'data-custodian', name: 'Custodio de datos (Data Custodian)', english: 'Data custodian', aliases: ['data custodian', 'custodio de datos', 'custodio', 'custodio técnico', 'responsable técnico del dato'],
      category: 'Roles y responsabilidades', topic: 'roles',
      definition: 'Rol de la literatura externa encargado de la operación técnica del almacenamiento, respaldo y seguridad de los datos. Ampliación de literatura externa.',
      explanation: 'Ampliación de literatura externa: no figura en la fuente institucional, que solo define Data Owner y Data Steward, ni es criterio de la rúbrica. Aparece en algunas guías, como DAMA-DMBOK, para separar la ejecución técnica (infraestructura, copias de seguridad, permisos) de la administración funcional del dato. Con solo los dos roles de la fuente, el steward coordina y gestiona la implementación con el equipo técnico; el modelo externo nombra a ese equipo Data Custodian. Los nombres y límites entre custodio y steward varían entre organizaciones y autores; no es una norma universal. Se incluye para que el estudiante reconozca el término, no para exigirlo en la actividad.',
      example: 'En la institución ficticia, el área de TI custodia la base de matrícula: mantiene los respaldos y aplica los permisos que autoriza el propietario. Decidir qué columnas se comparten no le corresponde.',
      related: ['data-owner', 'data-steward', 'matriz-raci', 'seguridad-datos', 'almacenamiento'],
      slides: ['roles-owner-steward', 'caso-gobernanza'], guideSection: G.roles,
      references: [guia(G.roles), DAMA]
    },
    {
      id: 'matriz-raci', name: 'Matriz RACI', english: 'RACI matrix', aliases: ['RACI', 'responsable aprobador consultado informado', 'matriz de responsabilidades', 'responsible accountable consulted informed'],
      category: 'Roles y responsabilidades', topic: 'roles',
      definition: 'Tabla que asigna a cada tarea un rol Responsable, Aprobador (accountable), Consultado e Informado. Ampliación de literatura externa.',
      explanation: 'Ampliación de literatura externa: no figura en la fuente institucional y no se evalúa. Es una herramienta de gestión organizacional que obliga a nombrar un único aprobador por tarea y evita que varias personas crean que otra se encarga. Puede usarse para repartir tareas entre propietario, steward y custodio, pero no es la única forma ni una exigencia de la actividad. Error frecuente: llenar la matriz con muchas «R» y ninguna «A», o dejar tareas sin asignar.',
      example: 'Fila sintética: tarea «autorizar acceso al tablero de deserción»; propietario = A, steward = R, TI = C, coordinadores = I.',
      related: ['data-owner', 'data-steward', 'data-custodian', 'politica-datos', 'gobernanza-datos'],
      slides: ['caso-gobernanza'], guideSection: G.roles,
      references: [guia(G.roles), DAMA]
    }
  ] });
})();
