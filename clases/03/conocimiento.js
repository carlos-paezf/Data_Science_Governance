/* Clase 03 · catálogo de conceptos nuevos (fuente única de biblioteca, glosario y búsqueda). Contrato: docs/fases/02/contratos.md §2.2 */
/* Los ejemplos usan el lote sintético de tests/fixtures/c03/dataset.json (empresa ficticia de telecomunicaciones): no hay datos reales.
   Cifras de referencia: tests/fixtures/c03/expected.json. Los umbrales son ilustrativos de una organización ficticia, nunca exigencias.
   Son ampliación de literatura externa: validez, unicidad, oportunidad, los cuatro tipos de integridad (entidad, referencial, dominio, semántica),
   clave primaria y foránea, restricciones SQL, normalización relacional y las características de ISO/IEC 25012 distintas de las tres del libro. */
(function () {
  const G = {
    puente: '01–02. De la transformación a la medición',
    calidad: '03–04. Calidad, integridad y adecuación al propósito',
    dim: '05–09. Dimensiones de calidad y el modelo ISO/IEC 25012',
    ind: '10–11. Indicadores: regla, numerador, denominador y no evaluables',
    labdim: '12. Laboratorio de dimensiones',
    gate: '13–14. Umbrales, criticidad y Quality Gates',
    integ: '15–16. Integridad de datos: claves y restricciones',
    labint: '17–18. Laboratorio de integridad y decisiones de remediación',
    tecnicas: '20–21. Validar, normalizar y estandarizar',
    pipeline: '22–23. Pipeline de validación y reporte de calidad',
    monitoreo: '24–25. Monitoreo histórico, incidencias y roles',
    actividad: '26–27. Orientaciones para la Actividad 2.1',
    contingencia: 'Contingencia: precisión e imputación'
  };
  const guia = seccion => ({ label: 'Guía de repaso, Clase 03: ' + seccion });
  const libro = pags => ({ label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, ' + pags });
  const act = pags => ({ label: 'Actividad 2.1, ' + pags });
  const ISO = { label: 'ISO/IEC 25012:2008. Software engineering — SQuaRE — Data quality model (literatura externa: modelo de características, sin fórmulas ni umbrales)' };
  const DAMA = { label: 'DAMA International (2017). DAMA-DMBOK: Data Management Body of Knowledge (2.ª ed.). Technics Publications (literatura externa)' };
  const WANG = { label: 'Wang, R. Y. y Strong, D. M. (1996). Beyond accuracy: What data quality means to data consumers. Journal of Management Information Systems, 12(4), 5–33 (literatura externa)' };
  const ELMASRI = { label: 'Elmasri, R. y Navathe, S. B. (2016). Fundamentals of Database Systems (7.ª ed.). Pearson (literatura externa)' };
  const BATINI = { label: 'Batini, C. y Scannapieco, M. (2016). Data and Information Quality. Springer (literatura externa)' };
  const sqlite = { label: 'Documentación de SQLite: CREATE TABLE y restricciones', href: 'https://www.sqlite.org/lang_createtable.html' };
  const pandasMissing = { label: 'Documentación de Pandas: datos faltantes', href: 'https://pandas.pydata.org/docs/user_guide/missing_data.html' };
  const pandasMerge = { label: 'Documentación de Pandas: merge e indicator', href: 'https://pandas.pydata.org/docs/user_guide/merging.html' };

  AcademicRegistry.define('03', { concepts: [

    /* ---------- Calidad ---------- */
    {
      id: 'adecuacion-proposito', name: 'Adecuación al propósito (fitness for use)', english: 'Fitness for use', aliases: ['fitness for use', 'calidad según el uso', 'aptitud para el uso', 'adecuado al propósito'],
      category: 'Calidad', topic: 'fund',
      definition: 'Criterio según el cual la calidad de un dato se juzga por su capacidad de servir al uso concreto para el que se emplea, no de forma abstracta.',
      explanation: 'El libro «Adquisición, gestión y gobernanza de datos» (p. 56) establece que la calidad depende del uso para un propósito específico. De ahí se sigue que el propósito debe declararse antes de medir: define qué atributos son obligatorios, qué dimensiones importan y qué umbral es aceptable. La misma tabla puede ser adecuada para una decisión e inadecuada para otra, y por eso «calidad alta» sin propósito no es una afirmación verificable. No equivale a perfección: un dato puede tener defectos tolerables para un uso y críticos para otro.',
      example: 'El lote sintético de 13 filas sirve para contar clientes por tipo de contrato (Contract está presente en 13/13), pero no para contactarlos por correo: C03 y C06 no tienen correo y C09 lo trae sin @, así que solo 10 de 13 filas tienen un correo utilizable. El mismo lote es adecuado para un propósito e inadecuado para otro.',
      related: ['calidad-datos', 'dimension-calidad', 'confiabilidad-datos', 'umbral-aceptacion', 'unidad-analisis'],
      slides: ['calidad-integridad', 'puente-clases'], guideSection: G.calidad,
      references: [guia(G.calidad), libro('p. 56 (2.4)')]
    },
    {
      id: 'confiabilidad-datos', name: 'Confiabilidad de los datos', english: 'Data reliability', aliases: ['datos confiables', 'confianza en los datos', 'fiabilidad de los datos', 'data trust'],
      category: 'Calidad', topic: 'fund',
      definition: 'Grado en que se puede decidir con base en los datos porque se conoce su origen, se controlan sus cambios y se mantienen íntegros y coherentes en el tiempo.',
      explanation: 'El glosario del libro (p. 95) describe la integridad como datos completos y confiables en el tiempo; la definición operativa de confiabilidad que usa esta clase es elaboración didáctica. Se apoya en tres condiciones: trazabilidad del origen, control de los cambios y verificación periódica. Se distingue de la exactitud: un valor puede coincidir con la realidad y aun así no ser confiable si nadie sabe de dónde vino ni quién lo modificó, y un valor confiable puede ser inexacto si el error está documentado y en seguimiento.',
      example: 'C07 llega dos veces: una fila sin tenure y otra con tenure 15, con correos distintos. Ninguna de las dos es confiable hasta verificarla con el origen: se aíslan ambas en cuarentena y se documenta la decisión en lugar de elegir una al azar.',
      related: ['integridad-datos', 'trazabilidad', 'linaje', 'exactitud-datos', 'cuarentena-datos'],
      slides: ['calidad-integridad'], guideSection: G.calidad,
      references: [guia(G.calidad), libro('p. 95 (glosario)')]
    },
    {
      id: 'dimension-calidad', name: 'Dimensión de calidad', english: 'Data quality dimension', aliases: ['dimensiones de calidad', 'dimensión', 'data quality dimension', 'criterio de calidad'],
      category: 'Calidad', topic: 'fund',
      definition: 'Aspecto medible de la calidad de los datos que se formula como una pregunta y se evalúa con una regla y un indicador propios.',
      explanation: 'El libro (p. 56) menciona tres dimensiones «más comúnmente aceptadas», exactitud, completitud y consistencia, y aclara que no son las únicas. Esta clase añade validez, unicidad y oportunidad como ampliación de literatura externa. Cada dimensión responde una pregunta distinta y por eso tiene su propio denominador: confundirlas produce indicadores que no se pueden comparar. Que un dato supere una dimensión no implica que supere las demás.',
      example: 'Sobre el mismo lote de 13 filas: completitud 98/104 = 94,2 %, validez 95/98 = 96,9 %, consistencia 8/9 = 88,9 %, exactitud 5/8 = 62,5 % y unicidad 12/13 = 92,3 %. Cinco preguntas, cinco denominadores y cinco resultados distintos sobre los mismos datos.',
      related: ['calidad-datos', 'exactitud-datos', 'completitud-datos', 'consistencia-datos', 'validez-datos', 'unicidad-datos', 'oportunidad-datos', 'indicador-calidad'],
      slides: ['dimensiones-calidad', 'laboratorio-dimensiones'], guideSection: G.dim,
      references: [guia(G.dim), libro('p. 56–57'), WANG, DAMA]
    },
    {
      id: 'exactitud-datos', name: 'Exactitud (Accuracy)', english: 'Accuracy', aliases: ['accuracy', 'exactitud', 'precisión (accuracy)', 'precisión del libro', 'correctitud'],
      category: 'Calidad', topic: 'fund',
      definition: 'Grado en que un dato representa el valor verdadero de lo que describe, evaluado contra una fuente verificable o con métodos estadísticos de detección de atípicos.',
      explanation: 'El libro «Adquisición, gestión y gobernanza de datos» (p. 57) la llama «precisión (Accuracy)»; esta clase usa «exactitud (Accuracy)» para no confundirla con Precision, que es otra cosa (véase precision-medicion). La fórmula didáctica es coincidencias confirmadas entre registros verificables, y la cobertura de verificación se informa aparte. Los registros sin fuente de referencia no se cuentan como exactos ni como inexactos: su exactitud es indeterminable. Un valor que cumple formato y dominio puede ser inexacto, y ese es el límite de la validación.',
      example: 'Contra los contratos verificados, 5 de 8 registros verificables coinciden: 5/8 = 62,5 %, con cobertura 8/13 = 61,5 %. C04 trae MonthlyCharges 42.30 (contrato: 45.30), C06 trae Contract One year (contrato: Two year) y C10 trae Three year. Por atributo: Contract 6/8 = 75 % y MonthlyCharges 7/8 = 87,5 %.',
      related: ['fuente-referencia', 'cobertura-verificacion', 'precision-medicion', 'validez-datos', 'registro-no-evaluable', 'dimension-calidad'],
      slides: ['exactitud', 'laboratorio-dimensiones', 'contingencia-precision'], guideSection: G.dim,
      references: [guia(G.dim), libro('p. 57'), act('p. 3 (diagnóstico de Accuracy, Completeness y Consistency)')]
    },
    {
      id: 'completitud-datos', name: 'Completitud (Completeness)', english: 'Completeness', aliases: ['completeness', 'completitud', 'datos completos', 'grado de obligatoriedad', 'porcentaje de faltantes'],
      category: 'Calidad', topic: 'fund',
      definition: 'Grado en que están presentes los datos obligatorios, medido por campo y por registro, solo para los atributos que la política declara obligatorios.',
      explanation: 'El libro (p. 57) distingue la completitud a nivel de campo y de registro y propone como indicadores el porcentaje de faltantes por columna, la proporción de registros incompletos y el grado de obligatoriedad. La fórmula didáctica es celdas obligatorias presentes entre celdas obligatorias. Los atributos opcionales no entran en el denominador. Una cadena vacía cuenta como faltante igual que un nulo, y un valor presente pero inválido es un problema de validez, no de completitud.',
      example: 'Lote de 13 filas con 8 columnas obligatorias: 104 celdas, 98 presentes, 98/104 = 94,2 %. Por columna, email tiene 11/13 = 84,6 % (C03 viene vacío y C06 nulo). Por registro, 8/13 = 61,5 % están completos. telefono es opcional (8/13 presentes) y no cuenta.',
      related: ['valores-faltantes', 'dimension-calidad', 'validez-datos', 'registro-no-evaluable', 'imputacion', 'data-profiling'],
      slides: ['completitud', 'laboratorio-dimensiones', 'contingencia-imputacion'], guideSection: G.dim,
      references: [guia(G.dim), libro('p. 57'), pandasMissing]
    },
    {
      id: 'consistencia-datos', name: 'Consistencia (Consistency)', english: 'Consistency', aliases: ['consistency', 'consistencia', 'coherencia entre datos', 'integridad lógica', 'contradicción entre atributos'],
      category: 'Calidad', topic: 'fund',
      definition: 'Grado en que los datos son coherentes entre sí, dentro de un registro o entre sistemas, sin contradicciones.',
      explanation: 'El libro (pp. 57–58) da ejemplos como fechas distintas del mismo evento en dos sistemas o una fecha de salida anterior a la de entrada, y menciona técnicas: reglas de integridad lógica, comparación entre sistemas y diccionarios o catálogos. La regla de la clase entre tenure y TotalCharges es elaboración didáctica. La consistencia solo se evalúa donde los datos necesarios existen; los demás registros son no evaluables, y por eso el indicador puede bajar aunque el lote mejore.',
      example: 'Regla: tenure = 0 implica TotalCharges = 0, y tenure ≥ 1 implica TotalCharges ≥ MonthlyCharges. De 13 filas, 9 son evaluables y 8 cumplen: 8/9 = 88,9 %. C11 incumple (tenure 24, TotalCharges 45.00 menor que MonthlyCharges 80.00). C05, C07, C08 y C12 son no evaluables.',
      related: ['regla-semantica', 'integridad-semantica', 'registro-no-evaluable', 'regla-calidad', 'dimension-calidad'],
      slides: ['consistencia', 'laboratorio-dimensiones'], guideSection: G.dim,
      references: [guia(G.dim), libro('p. 57–58')]
    },
    {
      id: 'validez-datos', name: 'Validez (Validity)', english: 'Validity', aliases: ['validity', 'validez', 'formato válido', 'valores permitidos', 'cumplimiento de formato y dominio'],
      category: 'Calidad', topic: 'fund',
      definition: 'Grado en que los valores presentes respetan el tipo, el formato, el rango o el catálogo permitidos para su atributo. Ampliación de literatura externa.',
      explanation: 'Ampliación de literatura externa (DAMA-DMBOK; Wang y Strong): el libro no la lista entre las tres dimensiones. Se evalúa sobre las celdas presentes, porque los faltantes pertenecen a la completitud. Es la dimensión más fácil de automatizar, pero también la más engañosa: validar formato no demuestra exactitud. Se relaciona con la integridad de dominio: la validez es la dimensión que se mide y el dominio es la restricción que la define.',
      example: 'De 98 celdas obligatorias presentes, 95 son válidas: 95/98 = 96,9 %. Las tres inválidas son C09 (email sin @), C10 (Contract «Three year», fuera del catálogo) y C12 (TotalCharges «1O5.20», con la letra O). En cambio C04 trae MonthlyCharges 42.30: es un número válido, pero inexacto frente al contrato.',
      related: ['integridad-dominio', 'validacion-datos', 'exactitud-datos', 'completitud-datos', 'validacion-esquema', 'tipo-fisico-semantico'],
      slides: ['dimensiones-calidad', 'laboratorio-dimensiones'], guideSection: G.dim,
      references: [guia(G.dim), DAMA, WANG]
    },
    {
      id: 'unicidad-datos', name: 'Unicidad (Uniqueness)', english: 'Uniqueness', aliases: ['uniqueness', 'unicidad', 'sin repetidos', 'claves únicas'],
      category: 'Calidad', topic: 'fund',
      definition: 'Grado en que cada entidad del mundo real aparece una sola vez en el conjunto, medido por claves distintas entre registros. Ampliación de literatura externa.',
      explanation: 'Ampliación de literatura externa (DAMA-DMBOK). Se calcula como claves distintas entre registros y mide la repetición de la entidad, no solo las filas idénticas: dos filas con la misma clave y datos en conflicto violan la unicidad aunque no sean copias exactas. Resolver el problema exige decidir qué fila vale y con qué evidencia; borrar una al azar o por orden de llegada es una decisión sin sustento. Se distingue de duplicados (concepto de la Clase 01) por su formulación como indicador con denominador.',
      example: 'En el lote de 13 filas hay 12 customerID distintos: 12/13 = 92,3 %. C07 aparece dos veces con tenure distinto (vacío y 15) y correos distintos. Tras aislar ambas filas en cuarentena quedan 10 filas con 10 claves distintas: 10/10 = 100 %.',
      related: ['duplicados', 'clave-primaria', 'integridad-entidad', 'cuarentena-datos', 'dimension-calidad'],
      slides: ['dimensiones-calidad', 'laboratorio-dimensiones'], guideSection: G.dim,
      references: [guia(G.dim), DAMA]
    },
    {
      id: 'oportunidad-datos', name: 'Oportunidad (Timeliness)', english: 'Timeliness', aliases: ['timeliness', 'oportunidad', 'actualidad', 'datos a tiempo', 'currentness'],
      category: 'Calidad', topic: 'fund',
      definition: 'Grado en que los datos están disponibles y vigentes en el momento en que se necesitan. Ampliación de literatura externa.',
      explanation: 'Ampliación de literatura externa (DAMA-DMBOK; Wang y Strong): no figura entre las tres dimensiones del libro y la clase no la calcula, porque el lote didáctico no incluye una regla de oportunidad. Importa porque un dato exacto, completo y consistente puede ser inútil si llega tarde para la decisión. Se evalúa contra un plazo acordado con quien usa el dato, y por eso depende del propósito más que cualquier otra dimensión. En ISO/IEC 25012 se relaciona con la característica Currentness.',
      example: 'Los lotes de monitoreo son semanales (S1 el 2 de noviembre de 2026, S8 el 21 de diciembre). Si el tablero se consulta cada lunes y un lote llegara con dos semanas de retraso, incumpliría oportunidad aunque todo su contenido fuera correcto. Es un ejemplo hipotético: el dataset de la clase no define esa regla.',
      related: ['adecuacion-proposito', 'dimension-calidad', 'monitoreo-calidad', 'iso-25012'],
      slides: ['dimensiones-calidad'], guideSection: G.dim,
      references: [guia(G.dim), DAMA, WANG]
    },
    {
      id: 'iso-25012', name: 'ISO/IEC 25012', english: 'ISO/IEC 25012 data quality model', aliases: ['iso 25012', 'iso/iec 25012', 'modelo de calidad de datos', 'SQuaRE', 'norma de calidad de datos', 'características de calidad de datos'],
      category: 'Calidad', topic: 'fund',
      definition: 'Norma internacional (serie SQuaRE) que define un modelo de calidad de datos: un conjunto de características y su perspectiva inherente o dependiente del sistema.',
      explanation: 'El libro (p. 56) indica que las tres dimensiones citadas se verifican conforme a esta norma (Pontes y Albuquerque, 2021). La norma define 15 características: exactitud (Accuracy), completitud y consistencia, junto con credibilidad y actualidad, son inherentes al dato; disponibilidad, portabilidad y recuperabilidad dependen del sistema; accesibilidad, cumplimiento, confidencialidad, eficiencia, Precision, trazabilidad y comprensibilidad tienen ambas perspectivas. Las características distintas de las tres del libro son ampliación de literatura externa. Es un modelo, no una métrica: no atribuye fórmulas, umbrales ni certificaciones. Las fórmulas y los umbrales de la clase son operativos de una organización ficticia.',
      example: 'La regla «completitud ≥ 95 %» del lote sintético es un umbral ilustrativo de la organización ficticia y no proviene de la norma. Lo que sí aporta la norma es el vocabulario: que la completitud es una característica inherente al dato y que Precision es una característica distinta de la exactitud.',
      related: ['dimension-calidad', 'exactitud-datos', 'completitud-datos', 'consistencia-datos', 'precision-medicion', 'estandar-datos', 'umbral-aceptacion'],
      slides: ['iso-25012', 'dimensiones-calidad'], guideSection: G.dim,
      references: [guia(G.dim), libro('p. 56 y p. 100, 102 (referencias)'), ISO]
    },
    {
      id: 'precision-medicion', name: 'Precisión (Precision)', english: 'Precision', aliases: ['precision', 'precisión', 'repetibilidad', 'precisión de clasificación', 'precision vs accuracy', 'exactitud vs precisión'],
      category: 'Calidad', topic: 'fund',
      definition: 'Palabra con dos sentidos distintos de exactitud: la repetibilidad de las mediciones y, en clasificación, la proporción de aciertos entre los casos que el modelo predijo como positivos.',
      explanation: 'El libro «Adquisición, gestión y gobernanza de datos» (p. 57) usa «precisión» para Accuracy, es decir, para la cercanía al valor verdadero; la clase la llama exactitud (Accuracy) y conserva la palabra del libro en las citas. Precision es otra cosa: en medición, qué tanto coinciden mediciones repetidas entre sí, aunque todas se desvíen del valor real; en aprendizaje automático, verdaderos positivos entre positivos predichos. ISO/IEC 25012 trata Precision como una característica distinta de la exactitud (el nivel de detalle o discriminación de un dato). Conviene fijar el sentido antes de leer una cifra.',
      example: 'Un sensor que repite 45.30 y 45.31 es preciso (repetible) y exacto frente a un contrato de 45.30; si repitiera 42.30 y 42.31 sería preciso pero inexacto, como C04 frente a su contrato. En el lote, la métrica de calidad es la exactitud 5/8 = 62,5 %, no una Precision de clasificación.',
      related: ['exactitud-datos', 'iso-25012', 'dimension-calidad', 'fuente-referencia'],
      slides: ['contingencia-precision', 'exactitud'], guideSection: G.contingencia,
      references: [guia(G.contingencia), libro('p. 57'), ISO]
    },

    /* ---------- Indicadores ---------- */
    {
      id: 'regla-calidad', name: 'Regla de calidad', english: 'Data quality rule', aliases: ['regla de validación', 'quality rule', 'condición de calidad', 'regla verificable', 'regla de negocio medible'],
      category: 'Indicadores', topic: 'indicadores',
      definition: 'Enunciado verificable que establece la condición que debe cumplir un dato o registro para considerarse conforme, el alcance al que se aplica y el tratamiento de los datos que faltan.',
      explanation: 'Una regla útil se puede ejecutar sobre los datos y devolver conforme, no conforme o no evaluable para cada elemento. Debe declarar tres cosas: qué se comprueba, sobre qué elementos y qué pasa cuando falta un dato necesario. Una frase como «el correo debería estar bien» no es regla porque no es verificable. El libro (pp. 43–44) menciona reglas de validación de longitud, obligatoriedad y consistencia como apoyo a la integridad.',
      example: 'Regla de completitud: cada celda de las 8 columnas obligatorias debe tener un valor no nulo y no vacío; alcance: 13 filas × 8 columnas = 104 celdas. Regla de consistencia: si tenure = 0, TotalCharges = 0; si tenure ≥ 1, TotalCharges ≥ MonthlyCharges; se aplica solo a filas con ambos valores numéricos.',
      related: ['regla-semantica', 'validacion-datos', 'indicador-calidad', 'registro-no-evaluable', 'umbral-aceptacion'],
      slides: ['anatomia-indicador', 'consistencia'], guideSection: G.ind,
      references: [guia(G.ind), libro('p. 43–44')]
    },
    {
      id: 'indicador-calidad', name: 'Indicador de calidad', english: 'Data quality indicator', aliases: ['métrica de calidad', 'KPI de calidad', 'data quality metric', 'numerador y denominador', 'porcentaje de cumplimiento'],
      category: 'Indicadores', topic: 'indicadores',
      definition: 'Medida cuantitativa del cumplimiento de una regla sobre un lote: registros o celdas conformes entre las evaluadas, expresada en porcentaje.',
      explanation: 'Un indicador solo se puede interpretar si se informan su numerador, su denominador y los elementos no evaluables. El mismo lote da resultados distintos según el denominador, así que comparar indicadores sin comparar denominadores es un error frecuente. El libro (p. 41) indica que el marco de gobernanza define métricas de calidad como el porcentaje de duplicados, la latencia o el porcentaje de nulos; las fórmulas de esta clase son elaboración didáctica. Un indicador no dice si el resultado es aceptable: para eso se compara con un umbral.',
      example: 'Validez: 95 celdas válidas entre 98 presentes = 96,9 %. Si por error se dividiera entre las 104 obligatorias se obtendría 91,3 % y se castigaría doble a los faltantes, que ya penalizó la completitud.',
      related: ['regla-calidad', 'registro-no-evaluable', 'umbral-aceptacion', 'reporte-calidad', 'calidad-datos', 'dimension-calidad'],
      slides: ['anatomia-indicador', 'perfilar-validar-evaluar', 'actividad-21'], guideSection: G.ind,
      references: [guia(G.ind), libro('p. 41 y p. 57')]
    },
    {
      id: 'registro-no-evaluable', name: 'Registro no evaluable', english: 'Non-evaluable record', aliases: ['no evaluable', 'no evaluables', 'indeterminable', 'sin dato para evaluar', 'excluido del denominador'],
      category: 'Indicadores', topic: 'indicadores',
      definition: 'Registro o celda a la que una regla no puede aplicarse porque falta un dato necesario: no es conforme ni no conforme y sale del denominador, pero se informa aparte.',
      explanation: 'Es una tercera categoría didáctica, junto a conforme y no conforme. Contarlo como no conforme mezcla la regla evaluada con la completitud, y excluirlo en silencio infla el indicador. Por eso toda cifra debe acompañarse de cuántos elementos quedaron fuera. Como consecuencia, el indicador puede bajar tras una remediación: si sale del denominador una fila conforme, el cociente cambia sin que el lote empeore.',
      example: 'En consistencia, C05, C07, C08 y C12 son no evaluables porque les falta tenure, MonthlyCharges o TotalCharges, o este no es numérico: 9 evaluados y 4 no evaluables. Tras aislar C07 y C12 el indicador pasa de 8/9 = 88,9 % a 7/8 = 87,5 %: sale del denominador la fila conforme C07·2.',
      related: ['indicador-calidad', 'consistencia-datos', 'completitud-datos', 'cobertura-verificacion', 'regla-calidad'],
      slides: ['no-evaluables', 'consistencia'], guideSection: G.ind,
      references: [guia(G.ind)]
    },
    {
      id: 'fuente-referencia', name: 'Fuente de referencia verificada', english: 'Verified reference source', aliases: ['fuente de verdad', 'ground truth', 'referencia verificable', 'fuente verificable', 'contrato verificado'],
      category: 'Indicadores', topic: 'indicadores',
      definition: 'Fuente independiente y verificada contra la que se compara un valor para evaluar su exactitud.',
      explanation: 'El libro (p. 57) indica que la exactitud se evalúa comparando con una fuente verificable o con métodos estadísticos de atípicos. La referencia debe ser independiente del dato evaluado: calcular una columna a partir de otra del mismo lote hereda sus errores. Rara vez cubre todos los registros, y de ahí la cobertura de verificación. Los métodos estadísticos señalan valores sospechosos, no los confirman como incorrectos.',
      example: 'Los contratos firmados sintéticos cubren 8 clientes (C01, C02, C03, C04, C06, C09, C10 y C11) y no cubren C05, C07, C08 ni C12. Con esa referencia, C04, C06 y C10 son discrepancias confirmadas y los cinco registros restantes quedan sin verificar.',
      related: ['exactitud-datos', 'cobertura-verificacion', 'data-contract', 'trazabilidad'],
      slides: ['exactitud', 'no-evaluables'], guideSection: G.ind,
      references: [guia(G.ind), libro('p. 57')]
    },
    {
      id: 'cobertura-verificacion', name: 'Cobertura de verificación', english: 'Verification coverage', aliases: ['cobertura', 'cobertura de la referencia', 'registros verificables', 'proporción verificada'],
      category: 'Indicadores', topic: 'indicadores',
      definition: 'Proporción de registros del lote que pudieron contrastarse con la fuente de referencia; acompaña a la exactitud y la matiza.',
      explanation: 'La exactitud solo habla de los registros verificables. Una exactitud de 100 % con cobertura baja describe una parte pequeña del lote y no autoriza a decir que todo el lote es exacto. Por eso la exactitud y la cobertura se informan juntas y como cifras separadas: una mide qué tan bien coincide lo verificado, la otra cuánto se pudo verificar. Ampliar la cobertura exige ampliar la referencia, no reinterpretar los datos.',
      example: 'Antes: exactitud 5/8 = 62,5 % con cobertura 8/13 = 61,5 %. Después de corregir C04, C06 y C10 y aislar tres filas: exactitud 8/8 = 100 % con cobertura 8/10 = 80 %. El 100 % solo afirma algo sobre 8 de las 10 filas.',
      related: ['exactitud-datos', 'fuente-referencia', 'registro-no-evaluable', 'indicador-calidad'],
      slides: ['exactitud', 'no-evaluables', 'reporte-calidad'], guideSection: G.ind,
      references: [guia(G.ind)]
    },
    {
      id: 'umbral-aceptacion', name: 'Umbral de aceptación', english: 'Acceptance threshold', aliases: ['umbral', 'umbral de calidad', 'threshold', 'valor mínimo aceptable', 'umbral ilustrativo'],
      category: 'Indicadores', topic: 'indicadores',
      definition: 'Valor mínimo (o exacto) que debe alcanzar un indicador para considerarse aceptable para el propósito declarado.',
      explanation: 'Es una decisión de la organización, no un hecho técnico, y por eso se justifica con el propósito y la aprueba el Data Owner. Los umbrales de la clase son ilustrativos de una organización ficticia y no provienen del libro, de ISO/IEC 25012 ni de ninguna norma. Se aplican regla por regla: un mismo lote puede cumplir unos y fallar otros. Un umbral sin evidencia de qué ocurre al incumplirlo es solo un número.',
      example: 'Umbrales ilustrativos: completitud ≥ 95, validez ≥ 98, consistencia ≥ 95, exactitud ≥ 95, unicidad = 100 e integridad referencial = 100. Con el lote inicial, la completitud 94,2 % no alcanza 95; tras la remediación, la validez 98,7 % supera 98 y la unicidad 100 % cumple su exigencia exacta.',
      related: ['criticidad-regla', 'quality-gate', 'indicador-calidad', 'data-owner', 'adecuacion-proposito'],
      slides: ['umbrales-criticidad', 'simulador-quality-gate'], guideSection: G.gate,
      references: [guia(G.gate)]
    },
    {
      id: 'criticidad-regla', name: 'Criticidad de una regla', english: 'Rule criticality', aliases: ['criticidad', 'severidad de la regla', 'regla crítica', 'prioridad de la regla', 'gravedad del incumplimiento'],
      category: 'Indicadores', topic: 'indicadores',
      definition: 'Nivel de gravedad asignado a una regla según el daño que causa su incumplimiento al propósito declarado.',
      explanation: 'Distingue lo que se prioriza y lo que bloquea: una regla crítica que falla impide aprobar el lote aunque el promedio de los demás indicadores sea alto. La criticidad la define el propósito y se asigna junto con el umbral; no es una propiedad intrínseca de la dimensión. Los niveles de la clase (crítica, alta, media) son ilustrativos de la organización ficticia.',
      example: 'Criticidad ilustrativa: exactitud, unicidad e integridad referencial son críticas; completitud y consistencia son altas; validez es media. Un lote con unicidad 92,3 % (crítica) no pasa aunque su promedio de indicadores parezca aceptable.',
      related: ['umbral-aceptacion', 'quality-gate', 'regla-calidad', 'data-owner'],
      slides: ['umbrales-criticidad', 'simulador-quality-gate'], guideSection: G.gate,
      references: [guia(G.gate)]
    },
    {
      id: 'quality-gate', name: 'Quality Gate (puerta de calidad)', english: 'Quality gate', aliases: ['puerta de calidad', 'quality gate', 'control de calidad de lote', 'compuerta de calidad', 'gate'],
      category: 'Indicadores', topic: 'indicadores',
      definition: 'Punto de control que compara los indicadores de un lote con sus umbrales y decide si el lote avanza, se retiene o se investiga.',
      explanation: 'Evalúa regla por regla y no con un promedio, porque un promedio puede ocultar una regla crítica que falla. El simulador de la clase distingue cuatro estados: PASS, FAIL, SIN_DATOS (denominador 0, el indicador no se puede calcular) y REGLA_INVALIDA (conteos o umbral imposibles). Es una compuerta de decisión sobre el lote, no una corrección: aprobar o detener un lote no cambia los datos. Su diseño de umbrales y criticidades es didáctico, no una exigencia.',
      example: 'Antes de remediar, las cinco reglas evaluadas fallan. Después, validez 98,7 %, exactitud 100 % y unicidad 100 % pasan, pero completitud 93,8 % y consistencia 87,5 % siguen fallando. El promedio simple de los cinco indicadores es 96,0 %, superior a 95, y aprobaría un lote que no cumple dos reglas.',
      related: ['umbral-aceptacion', 'criticidad-regla', 'indicador-calidad', 'reporte-calidad', 'monitoreo-calidad'],
      slides: ['umbrales-criticidad', 'simulador-quality-gate'], guideSection: G.gate,
      references: [guia(G.gate)]
    },

    /* ---------- Integridad ---------- */
    {
      id: 'integridad-datos', name: 'Integridad de datos', english: 'Data integrity', aliases: ['integridad', 'data integrity', 'datos íntegros', 'integridad lógica', 'integridad de la base'],
      category: 'Integridad', topic: 'integridad',
      definition: 'Garantía de que los datos no han sido alterados indebidamente y se mantienen completos y confiables a lo largo del tiempo (glosario del libro, p. 95). Elaboración de la clase: en una base de datos se verifica como coherencia con restricciones y relaciones declaradas (claves, dominios y reglas de negocio).',
      explanation: 'El glosario del libro (p. 95) la describe como datos no alterados indebidamente, completos y confiables en el tiempo; «coherentes con sus restricciones» es elaboración de la clase y no una frase del libro. Las pp. 43–44 mencionan reglas de validación y auditoría para sostenerla. La clasificación en integridad de entidad, referencial, de dominio y semántica es ampliación de literatura externa (Codd; Elmasri y Navathe). Es distinta de la exactitud: una factura puede apuntar a un cliente existente (integridad referencial cumplida) y tener un monto equivocado. La integridad se hace cumplir con restricciones; la exactitud se verifica contra la realidad.',
      example: 'En las 9 facturas, la integridad referencial es 7/8 = 87,5 % (F007 apunta a C99, inexistente; F008 tiene la clave nula y no es evaluable). La clave de clientes tiene 12 valores distintos entre 13 filas (C07 repetida), de modo que falla la integridad de entidad.',
      related: ['integridad-entidad', 'integridad-referencial', 'integridad-dominio', 'integridad-semantica', 'confiabilidad-datos', 'exactitud-datos'],
      slides: ['tipos-integridad', 'calidad-integridad'], guideSection: G.integ,
      references: [guia(G.integ), libro('p. 43–44 y p. 95'), ELMASRI]
    },
    {
      id: 'integridad-entidad', name: 'Integridad de entidad', english: 'Entity integrity', aliases: ['entity integrity', 'identificación única de filas', 'clave sin nulos ni repetidos'],
      category: 'Integridad', topic: 'integridad',
      definition: 'Garantía de que cada fila de una tabla se identifica de forma única y no nula mediante su clave primaria. Ampliación de literatura externa.',
      explanation: 'Ampliación de literatura externa (Codd; Elmasri y Navathe). Responde a «¿puedo señalar una sola fila?». Se viola con claves repetidas o nulas. Verificarla antes de unir tablas evita que una unión multiplique filas sin que nadie lo note. No dice nada sobre si los demás valores de la fila son correctos.',
      example: 'facturas.factura contiene F001 a F009, todas distintas y no nulas: cumple. clientes.customerID tiene 13 filas y 12 valores distintos porque C07 aparece dos veces: no cumple, y la tabla no podría declararse con clave primaria sin resolver antes ese conflicto.',
      related: ['clave-primaria', 'unicidad-datos', 'integridad-datos', 'duplicados'],
      slides: ['tipos-integridad', 'claves-restricciones'], guideSection: G.integ,
      references: [guia(G.integ), ELMASRI]
    },
    {
      id: 'integridad-referencial', name: 'Integridad referencial', english: 'Referential integrity', aliases: ['referential integrity', 'consistencia de claves foráneas', 'relación entre tablas', 'integridad de relaciones'],
      category: 'Integridad', topic: 'integridad',
      definition: 'Garantía de que todo valor no nulo de una clave foránea existe como clave en la tabla referenciada. Ampliación de literatura externa.',
      explanation: 'Ampliación de literatura externa (Codd; Elmasri y Navathe). El indicador didáctico es facturas con cliente existente entre facturas con clave no nula: las facturas con clave nula salen del denominador porque no hay referencia que comprobar, y se tratan aparte (si la clave es obligatoria, se rechazan). Se viola al insertar un hijo sin padre, al borrar un padre con hijos y al corregir una clave en un solo lado.',
      example: 'De 9 facturas, 8 tienen clave no nula y 7 apuntan a un cliente existente: 7/8 = 87,5 %. F007 apunta a C99 (inexistente) y F008 tiene customerID vacío, por lo que no es evaluable y se rechaza por incumplir una clave obligatoria.',
      related: ['clave-foranea', 'clave-primaria', 'registro-huerfano', 'integridad-datos', 'registro-no-evaluable'],
      slides: ['tipos-integridad', 'claves-restricciones', 'simulacion-integridad'], guideSection: G.integ,
      references: [guia(G.integ), ELMASRI, pandasMerge]
    },
    {
      id: 'integridad-dominio', name: 'Integridad de dominio', english: 'Domain integrity', aliases: ['domain integrity', 'valores permitidos', 'dominio de un atributo', 'rango y catálogo'],
      category: 'Integridad', topic: 'integridad',
      definition: 'Garantía de que cada valor de una columna pertenece al tipo, rango o conjunto de valores permitidos para ella. Ampliación de literatura externa.',
      explanation: 'Ampliación de literatura externa (Codd; Elmasri y Navathe). El dominio se declara en el esquema con tipos, listas y CHECK. La dimensión de validez mide cuánto de los datos lo respeta; la integridad de dominio es la restricción que se declara para exigirlo. Detecta valores imposibles individuales (un monto negativo), pero no los inconsistentes entre columnas, que son de integridad semántica.',
      example: 'C10 tiene Contract «Three year», fuera del dominio {Month-to-month, One year, Two year}. F009 tiene monto −12,00 y viola monto mayor que 0. C12 tiene TotalCharges «1O5.20», que no es numérico. Las tres son violaciones de dominio.',
      related: ['validez-datos', 'restriccion-datos', 'integridad-datos', 'validacion-esquema', 'tipo-fisico-semantico'],
      slides: ['tipos-integridad', 'claves-restricciones'], guideSection: G.integ,
      references: [guia(G.integ), ELMASRI, sqlite]
    },
    {
      id: 'integridad-semantica', name: 'Integridad semántica y reglas de negocio', english: 'Semantic integrity and business rules', aliases: ['reglas de negocio', 'integridad de negocio', 'semantic integrity', 'regla entre columnas', 'coherencia de negocio'],
      category: 'Integridad', topic: 'integridad',
      definition: 'Coherencia de los datos con las reglas del negocio, que suelen involucrar varias columnas o tablas y que el esquema no expresa con restricciones simples. Ampliación de literatura externa.',
      explanation: 'Ampliación de literatura externa (Elmasri y Navathe). Es la integridad que ni la clave primaria, ni la foránea, ni NOT NULL, ni un CHECK de una sola columna garantizan. Se verifica con consultas o reglas que comparan columnas o tablas. Un incumplimiento es una señal que se investiga, no un error demostrado: puede haber una causa legítima, como un cargo adicional.',
      example: 'F002 factura 59,95 al cliente C02, cuyo cargo mensual es 56,95. Ningún tipo de dato ni restricción de columna la rechaza. La regla «el monto coincide con el cargo mensual» la marca, y el plan de remediación indica investigar antes de corregir.',
      related: ['regla-semantica', 'consistencia-datos', 'regla-calidad', 'integridad-datos', 'remediacion-datos'],
      slides: ['tipos-integridad', 'simulacion-integridad'], guideSection: G.integ,
      references: [guia(G.integ), ELMASRI]
    },
    {
      id: 'clave-primaria', name: 'Clave primaria', english: 'Primary key', aliases: ['primary key', 'PRIMARY KEY', 'PK', 'identificador de fila', 'clave principal'],
      category: 'Integridad', topic: 'integridad',
      definition: 'Columna o combinación de columnas que identifica de forma única cada fila de una tabla y no admite valores nulos ni repetidos. Ampliación de literatura externa.',
      explanation: 'Ampliación de literatura externa (Elmasri y Navathe). Cada tabla tiene una; en SQL se declara con PRIMARY KEY y el motor impide duplicados al insertar. Una clave debe ser estable: si cambia, rompe las referencias que la usan. Declararla sobre datos que ya contienen repetidos falla, y por eso primero se resuelven los conflictos con evidencia.',
      example: 'En facturas, la clave primaria es factura (F001 a F009, sin repetidos ni nulos). En clientes se querría customerID, pero con las dos filas de C07 la declaración fallaría hasta aislar o resolver el conflicto.',
      related: ['integridad-entidad', 'clave-foranea', 'unicidad-datos', 'restriccion-datos'],
      slides: ['claves-restricciones', 'tipos-integridad'], guideSection: G.integ,
      references: [guia(G.integ), ELMASRI, sqlite]
    },
    {
      id: 'clave-foranea', name: 'Clave foránea', english: 'Foreign key', aliases: ['foreign key', 'FOREIGN KEY', 'FK', 'llave foránea', 'clave externa', 'REFERENCES'],
      category: 'Integridad', topic: 'integridad',
      definition: 'Columna cuyo valor debe coincidir con la clave primaria de otra tabla (o ser nulo si se permite), y que expresa la relación entre ambas. Ampliación de literatura externa.',
      explanation: 'Ampliación de literatura externa (Elmasri y Navathe). Se declara con REFERENCES o FOREIGN KEY. Permitir nulo o no es una decisión de diseño: si la relación es obligatoria, la columna lleva además NOT NULL. En SQLite, la comprobación de claves foráneas se activa con PRAGMA foreign_keys = ON; por defecto está desactivada. La clave foránea evita huérfanos nuevos, pero no corrige los que ya existen.',
      example: 'facturas.customerID referencia clientes.customerID. F007 (C99) viola la referencia y F008 (nula) viola NOT NULL, de modo que ambas se rechazarían al insertar con las claves activadas.',
      related: ['clave-primaria', 'integridad-referencial', 'registro-huerfano', 'restriccion-datos'],
      slides: ['claves-restricciones', 'simulacion-integridad'], guideSection: G.integ,
      references: [guia(G.integ), ELMASRI, sqlite]
    },
    {
      id: 'restriccion-datos', name: 'Restricción (NOT NULL, UNIQUE, CHECK)', english: 'Constraint', aliases: ['constraint', 'restricciones SQL', 'NOT NULL', 'UNIQUE', 'CHECK', 'restricciones de integridad'],
      category: 'Integridad', topic: 'integridad',
      definition: 'Regla declarada en el esquema de la base que el motor hace cumplir al insertar o modificar: NOT NULL, UNIQUE, CHECK, y también PRIMARY KEY y FOREIGN KEY. Ampliación de literatura externa.',
      explanation: 'Ampliación de literatura externa (Elmasri y Navathe). Previene en la entrada, a diferencia de la validación posterior en pandas que detecta tras cargar. Cada restricción cubre una parte: NOT NULL la obligatoriedad, UNIQUE la unicidad, CHECK un predicado sobre la fila, PRIMARY KEY y FOREIGN KEY la identificación y las relaciones. Ninguna sustituye a las reglas semánticas entre tablas ni garantiza exactitud.',
      example: 'CHECK (monto > 0) rechaza F009 (−12,00); NOT NULL en customerID rechaza F008; la clave foránea rechaza F007. Ninguna restricción rechaza F002 (59,95 frente a 56,95): es una regla de negocio entre tablas.',
      related: ['clave-primaria', 'clave-foranea', 'integridad-dominio', 'validacion-esquema', 'integridad-semantica'],
      slides: ['claves-restricciones'], guideSection: G.integ,
      references: [guia(G.integ), ELMASRI, sqlite]
    },
    {
      id: 'registro-huerfano', name: 'Registro huérfano', english: 'Orphan record', aliases: ['huérfano', 'registro sin padre', 'orphan', 'orphan record', 'clave foránea sin referencia'],
      category: 'Integridad', topic: 'integridad',
      definition: 'Registro hijo cuya clave foránea, no nula, no tiene un registro padre correspondiente en la tabla referenciada. Ampliación de literatura externa.',
      explanation: 'Se detecta con una unión externa por la izquierda y filtrando las que no encuentran padre (LEFT JOIN con IS NULL en SQL, o merge con indicator en pandas). Un registro con clave nula no es huérfano: tiene otro problema, la clave obligatoria vacía, y debe excluirse de la detección para no mezclar causas. Un huérfano no se borra por reflejo: se aísla y se busca el padre, porque pudo llegar antes que él.',
      example: 'F007 apunta a C99, que no existe en clientes: es huérfana y el plan la aísla. F008 no es huérfana: tiene customerID vacío y se rechaza. En pandas, tras un merge con indicator y filtrar claves no nulas, el resultado es [F007].',
      related: ['integridad-referencial', 'clave-foranea', 'cuarentena-datos', 'remediacion-datos'],
      slides: ['simulacion-integridad', 'decisiones-remediacion'], guideSection: G.labint,
      references: [guia(G.labint), ELMASRI, pandasMerge]
    },

    /* ---------- Aseguramiento ---------- */
    {
      id: 'validacion-datos', name: 'Validación de datos', english: 'Data validation', aliases: ['validar datos', 'data validation', 'validación', 'comprobación de reglas', 'control de formato e integridad'],
      category: 'Aseguramiento', topic: 'lab',
      definition: 'Comprobación de que los datos cumplen requisitos de formato, integridad y lógica antes de usarse; marca lo que incumple sin cambiarlo.',
      explanation: 'El libro (p. 58, 2.4.2) la describe como técnica crítica con ejemplos de campos completos, fechas correctas, rangos, duplicados, una edad negativa o un código ausente del catálogo maestro. Validar detecta y clasifica; limpiar modifica; evaluar la calidad calcula indicadores. Son actividades distintas que se encadenan. La actividad 2.1 (p. 3) pide diagnosticar con Accuracy, Completeness y Consistency en pandas. Que una validación pase no demuestra exactitud.',
      example: 'Una validación sobre el lote marca C10 (Contract «Three year», fuera del catálogo) y C09 (correo sin @). Solo marca: no corrige ni calcula el 96,9 % de validez. Corregir C10 con el contrato (Two year) es remediación, y el indicador se calcula después.',
      related: ['regla-calidad', 'validacion-esquema', 'limpieza-datos', 'registro-excepciones', 'validez-datos', 'regla-semantica'],
      slides: ['tecnicas-aseguramiento', 'pipeline-validacion', 'perfilar-validar-evaluar'], guideSection: G.tecnicas,
      references: [guia(G.tecnicas), libro('p. 58'), act('p. 3')]
    },
    {
      id: 'normalizacion-datos', name: 'Normalización de datos (valores)', english: 'Value normalization', aliases: ['normalizar valores', 'normalización de valores', 'unificar etiquetas', 'normalización de categorías', 'value normalization'],
      category: 'Aseguramiento', topic: 'lab',
      definition: 'Unificación de las distintas formas de escribir un mismo valor en una representación canónica, para que equivalentes se traten como iguales.',
      explanation: 'El libro (p. 58) la ejemplifica con estados como «Dado de alta» y «D»; el glosario (pp. 93–95) la recoge como normalización de datos. Es uno de los tres significados de normalizar: no es la normalización estadística ni la relacional. Resuelve variantes de escritura, no valores equivocados: «Three year» no es una variante de «Two year», es un valor fuera de catálogo que ninguna normalización decide.',
      example: 'Si el mismo contrato llegara como «month to month», «Month-to-month» y «M2M», se unificarían en Month-to-month. En el lote de la Clase 03 las etiquetas ya llegan normalizadas, y por eso C10 (Three year) no se arregla normalizando: requiere la evidencia del contrato.',
      related: ['estandarizacion-datos', 'normalizacion-estadistica', 'normalizacion-relacional', 'limpieza-datos', 'registro-transformaciones'],
      slides: ['tecnicas-aseguramiento', 'tres-normalizaciones'], guideSection: G.tecnicas,
      references: [guia(G.tecnicas), libro('p. 58 y pp. 93–95 (glosario)')]
    },
    {
      id: 'normalizacion-estadistica', name: 'Normalización estadística (escalado)', english: 'Statistical normalization (scaling)', aliases: ['escalado', 'min-max', 'estandarización estadística', 'scaling', 'transformación logarítmica', 'normalizar variables numéricas'],
      category: 'Aseguramiento', topic: 'lab',
      definition: 'Transformación de variables numéricas (escalado, logaritmo) para llevarlas a una escala comparable, habitual antes de entrenar modelos de aprendizaje automático.',
      explanation: 'El libro (p. 59) menciona logaritmos y escalado antes de aprendizaje automático. Cambia la escala de los valores, no su calidad: no corrige faltantes, formatos ni errores, y no es un indicador. No debe confundirse con normalizar valores ni con estandarizar formatos, aunque a veces se llama «estandarización» al escalado por media y desviación (z-score). Se aplica sobre datos ya validados, porque escalar un valor inválido solo lo disimula.',
      example: 'Escalado min-max sobre MonthlyCharges de C01, C02, C09 y C11 (29,85; 56,95; 20,25; 80,00): C01 queda en (29,85 − 20,25) / (80,00 − 20,25) ≈ 0,16 y C09 en 0, mientras C11 queda en 1. Los datos siguen siendo los mismos.',
      related: ['normalizacion-datos', 'normalizacion-relacional', 'estandarizacion-datos', 'validacion-datos'],
      slides: ['tres-normalizaciones'], guideSection: G.tecnicas,
      references: [guia(G.tecnicas), libro('p. 59')]
    },
    {
      id: 'normalizacion-relacional', name: 'Normalización relacional', english: 'Relational normalization', aliases: ['formas normales', 'normal forms', '1FN 2FN 3FN', 'normalización de bases de datos', 'diseño relacional'],
      category: 'Aseguramiento', topic: 'lab',
      definition: 'Diseño de tablas que reparte los atributos según sus dependencias para evitar redundancia y anomalías de actualización (formas normales). Ampliación de literatura externa.',
      explanation: 'Ampliación de literatura externa (Elmasri y Navathe): no figura en el libro y no se evalúa. Es el tercer significado de normalizar, referido a la estructura del esquema y no a los valores. Una tabla desnormalizada repite datos del cliente en cada factura y obliga a corregir el mismo valor en varios lugares, con riesgo de contradecirse. Se relaciona con la integridad referencial, que mantiene los vínculos entre las tablas resultantes.',
      example: 'En lugar de copiar Contract y MonthlyCharges en cada fila de facturas, se guardan una vez en clientes y facturas conserva solo customerID como clave foránea. Si C04 cambia de cargo mensual, se corrige en un solo lugar.',
      related: ['clave-primaria', 'clave-foranea', 'integridad-referencial', 'normalizacion-datos', 'normalizacion-estadistica'],
      slides: ['tres-normalizaciones'], guideSection: G.tecnicas,
      references: [guia(G.tecnicas), ELMASRI]
    },
    {
      id: 'registro-excepciones', name: 'Registro de excepciones', english: 'Exception log', aliases: ['log de excepciones', 'exception log', 'registro de incumplimientos', 'bitácora de excepciones', 'tabla de rechazos'],
      category: 'Aseguramiento', topic: 'lab',
      definition: 'Registro de cada caso que incumple una regla, con su identificador, la regla incumplida, el valor observado, la decisión tomada y el responsable.',
      explanation: 'Permite auditar y repetir el proceso: quien lea el reporte puede ver qué se marcó y por qué. Complementa el registro de transformaciones de la Clase 02: aquel documenta cambios aplicados, este documenta hallazgos y decisiones, incluidas las de no cambiar. Guarda el valor observado sin alterar el original y no debe incluir datos personales reales. El libro (pp. 43–44) menciona auditoría y trazabilidad como apoyo a la integridad.',
      example: 'Entrada para C09: regla de validez del correo; valor observado «c09correo.test»; decisión investigar y solicitar la corrección al origen; responsable: Data Steward. El valor original se conserva intacto.',
      related: ['registro-transformaciones', 'cuarentena-datos', 'validacion-datos', 'trazabilidad', 'data-steward'],
      slides: ['pipeline-validacion', 'reporte-calidad'], guideSection: G.pipeline,
      references: [guia(G.pipeline), libro('p. 43–44')]
    },
    {
      id: 'cuarentena-datos', name: 'Cuarentena (aislamiento) de registros', english: 'Record quarantine', aliases: ['cuarentena', 'aislar registros', 'quarantine', 'zona de cuarentena', 'aislamiento de datos'],
      category: 'Aseguramiento', topic: 'integridad',
      definition: 'Aislamiento de registros sospechosos en una zona separada, sin borrarlos, hasta contar con evidencia para corregirlos, aceptarlos o rechazarlos.',
      explanation: 'Se elige cuando el defecto es claro pero no hay evidencia para corregirlo, o cuando incluirlo contaminaría los indicadores. Conserva el registro y su historia, a diferencia de borrar. Los registros en cuarentena salen del cálculo del lote, por lo que cambian los denominadores y conviene informarlo. Debe registrarse el motivo en el registro de excepciones y tener un responsable que decida la salida.',
      example: 'Se aíslan las dos filas de C07 (clave duplicada con datos en conflicto) y C12 (TotalCharges «1O5.20» sin referencia para corregir): el lote pasa de 13 a 10 filas y la unicidad de 12/13 = 92,3 % a 10/10 = 100 %.',
      related: ['remediacion-datos', 'registro-huerfano', 'registro-excepciones', 'limpieza-datos', 'confiabilidad-datos'],
      slides: ['decisiones-remediacion', 'pipeline-validacion'], guideSection: G.labint,
      references: [guia(G.labint)]
    },

    /* ---------- Monitoreo y gobernanza ---------- */
    {
      id: 'remediacion-datos', name: 'Remediación de datos', english: 'Data remediation', aliases: ['remediar', 'plan de remediación', 'corregir aislar rechazar investigar', 'tratamiento de hallazgos', 'data remediation'],
      category: 'Monitoreo y gobernanza', topic: 'integridad',
      definition: 'Conjunto de acciones para resolver un hallazgo de calidad (corregir, aislar, rechazar o investigar) con evidencia y con registro de la decisión.',
      explanation: 'Corregir exige evidencia de que el valor correcto es otro; aislar conserva el registro apartado; rechazar devuelve al origen lo que incumple una condición obligatoria; investigar se elige cuando hay una señal pero no una causa. Ninguna acción es la correcta por defecto: depende de la evidencia disponible y del propósito. Es más amplia que la limpieza de la Clase 02, que modifica valores: incluye decidir no modificar. Debe cerrarse con revalidación.',
      example: 'Plan de referencia: corregir C04 (45,30), C06 y C10 (Two year) con el contrato; aislar C12 y C07; investigar C11 y C09; pedir al origen el correo de C03 y C06. Facturas: F002 investigar, F007 aislar, F008 rechazar, F009 investigar.',
      related: ['limpieza-datos', 'cuarentena-datos', 'revalidacion', 'registro-excepciones', 'registro-huerfano', 'imputacion'],
      slides: ['decisiones-remediacion', 'contingencia-imputacion', 'incidencias-roles'], guideSection: G.labint,
      references: [guia(G.labint)]
    },
    {
      id: 'revalidacion', name: 'Revalidación', english: 'Revalidation', aliases: ['volver a validar', 're-ejecución de reglas', 'revalidar', 'validación posterior', 'comparación antes y después'],
      category: 'Monitoreo y gobernanza', topic: 'lab',
      definition: 'Nueva ejecución de las mismas reglas tras remediar, para comprobar el efecto de las acciones y comparar con el estado inicial.',
      explanation: 'Sin revalidar no se sabe si una corrección funcionó ni si introdujo otro problema. Se usan exactamente las mismas reglas y denominadores del diagnóstico inicial para que la comparación sea válida, y se informa cómo cambió cada denominador. Una mejora puede deberse a corregir datos o a sacar filas del cálculo: son cosas distintas que el reporte debe distinguir.',
      example: 'Antes y después de remediar: completitud 94,2 % a 93,8 %, validez 96,9 % a 98,7 %, consistencia 88,9 % a 87,5 %, exactitud 62,5 % a 100 % (cobertura de 61,5 % a 80 %) y unicidad 92,3 % a 100 %. Dos indicadores bajan porque salen filas del cálculo o cambian denominadores, no porque se dañen datos.',
      related: ['remediacion-datos', 'reporte-calidad', 'indicador-calidad', 'registro-no-evaluable'],
      slides: ['pipeline-validacion', 'reporte-calidad'], guideSection: G.pipeline,
      references: [guia(G.pipeline)]
    },
    {
      id: 'reporte-calidad', name: 'Reporte de calidad', english: 'Data quality report', aliases: ['informe de calidad', 'data quality report', 'reporte antes y después', 'scorecard de calidad', 'tablero de calidad'],
      category: 'Monitoreo y gobernanza', topic: 'lab',
      definition: 'Documento que presenta, por regla, el numerador, el denominador, el indicador, el umbral y el resultado, junto con los no evaluables, el cambio entre antes y después y las decisiones tomadas.',
      explanation: 'Su función es que otra persona pueda entender, auditar y reproducir el diagnóstico. Debe declarar el propósito, las reglas, los umbrales ilustrativos y qué se hizo con cada hallazgo. Un reporte que solo muestra porcentajes sin denominadores no es auditable. Cada cifra debe poder rastrearse a una regla y a los registros que la componen.',
      example: 'Fila del reporte: completitud, celdas obligatorias presentes entre obligatorias, antes 98/104 = 94,2 %, después 75/80 = 93,8 %, umbral 95, resultado FAIL en ambos casos; observación: no se imputó el correo de C03 ni de C06.',
      related: ['indicador-calidad', 'revalidacion', 'quality-gate', 'registro-excepciones', 'registro-transformaciones'],
      slides: ['reporte-calidad', 'pipeline-validacion'], guideSection: G.pipeline,
      references: [guia(G.pipeline)]
    },
    {
      id: 'monitoreo-calidad', name: 'Monitoreo de calidad', english: 'Data quality monitoring', aliases: ['monitoreo', 'data quality monitoring', 'seguimiento de calidad', 'control continuo', 'monitoreo histórico'],
      category: 'Monitoreo y gobernanza', topic: 'monitoreo',
      definition: 'Medición repetida de los mismos indicadores en lotes sucesivos para detectar desvíos, tendencias e incidencias.',
      explanation: 'Convierte el diagnóstico de un lote en un proceso continuo. El libro (p. 41) habla de métricas de calidad y procesos de mejora continua dentro del marco de gobernanza, y las pp. 43–44 de auditoría periódica. Exige los mismos denominadores y umbrales en cada lote para que sean comparables, y registra eventos del entorno que puedan explicar cambios. Detecta el desvío; no lo explica.',
      example: 'Ocho lotes semanales S1 a S8. La completitud del correo, con umbral 95, pasa de 98,0 % en S1 a 80,0 % en S5 (172/215) y S6 (176/220), y se recupera a 97,6 % en S7 y 98,1 % en S8. La integridad referencial baja a 99,5 % en S6, aún sobre su umbral de 99.',
      related: ['incidencia-calidad', 'umbral-aceptacion', 'quality-gate', 'oportunidad-datos', 'gobernanza-datos', 'indicador-calidad'],
      slides: ['monitoreo-historico', 'incidencias-roles'], guideSection: G.monitoreo,
      references: [guia(G.monitoreo), libro('p. 41 y p. 43–44')]
    },
    {
      id: 'incidencia-calidad', name: 'Incidencia de calidad', english: 'Data quality incident', aliases: ['incidente de calidad', 'data quality incident', 'incidente de datos', 'desvío de calidad', 'hipótesis y causa'],
      category: 'Monitoreo y gobernanza', topic: 'monitoreo',
      definition: 'Desvío de un indicador respecto de su umbral que se registra, se investiga y se cierra con una causa confirmada, una acción y un responsable.',
      explanation: 'Una coincidencia temporal es una hipótesis, no una causa: la causa se confirma con evidencia (configuración, registros de prueba, cambios versionados). Entre la señal y el cierre intervienen los roles de gobernanza: el Data Owner aprueba el umbral y la prioridad, el Data Steward investiga, documenta y coordina la corrección, y el Data Custodian (ampliación de literatura externa de la Clase 02, no exigida por la actividad) aplica el cambio técnico. Es el flujo de la gobernanza (Clases 02 y 03) aplicado a la calidad.',
      example: 'La caída del correo en S5 y S6 coincide con el despliegue del formulario v2 del 27 de noviembre: eso es una hipótesis. El Data Steward revisó la configuración y confirmó la causa: el campo quedó marcado como opcional. Acción: restaurar la obligatoriedad y pedir los correos a los clientes de S5 y S6.',
      related: ['monitoreo-calidad', 'data-owner', 'data-steward', 'data-custodian', 'gobernanza-datos', 'trazabilidad', 'remediacion-datos'],
      slides: ['incidencias-roles', 'monitoreo-historico'], guideSection: G.monitoreo,
      references: [guia(G.monitoreo), libro('p. 41')]
    }
  ] });
})();
