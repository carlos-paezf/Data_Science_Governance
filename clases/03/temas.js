/* Clase 03 · estudio autónomo por tema (introducción y objetivos). Contrato: docs/fases/02/contratos.md §2.1 (topics.intro / objectives) */
/* Datos sintéticos de una empresa ficticia de telecomunicaciones; umbrales ilustrativos. Plan: docs/fases/03b/plan-academico.md */
AcademicRegistry.define('03', {
  topicStudy: {
    conexion: {
      intro: 'La Clase 01 describió el conjunto con Data Profiling y la Clase 02 lo transformó con reglas documentadas. Este tema cierra el recorrido: ahora hay que medir qué tan bueno quedó el dato para un propósito y decidir qué hacer con lo que no cumple. Presenta el lote sintético que se usará toda la sesión y la relación de la clase con la Actividad 2.1.',
      objectives: [
        'Distinguir con un ejemplo perfilar (describir), transformar (aplicar reglas) y medir (evaluar con indicadores).',
        'Explicar qué pregunta nueva responde la Clase 03 que el perfilamiento y la limpieza no responden por sí solos.',
        'Describir el lote de trabajo: 13 filas, 8 columnas obligatorias y una tabla de facturas, con sus anomalías sembradas.'
      ]
    },
    fund: {
      intro: 'La calidad de un dato no es una propiedad absoluta: depende del uso para el que se emplea. Este tema define calidad, integridad y confiabilidad, presenta las tres dimensiones del libro (exactitud, completitud y consistencia) y las complementarias que añade la literatura externa, y aclara qué aporta ISO/IEC 25012: un modelo de características, no fórmulas ni umbrales. Incluye la contingencia sobre la palabra «precisión».',
      objectives: [
        'Explicar por qué la calidad se define como adecuación al propósito y dar un ejemplo en que el mismo lote sea adecuado para un uso e inadecuado para otro.',
        'Diferenciar calidad, integridad y exactitud con un caso del lote (por ejemplo, un valor válido en formato pero inexacto).',
        'Calcular completitud (98/104 = 94,2 %) y consistencia (8/9 = 88,9 %) sobre el lote e identificar a qué dimensión pertenece cada defecto.',
        'Distinguir exactitud (Accuracy), Precision y la palabra «precisión» del libro, y decir qué sentido tiene cada una.',
        'Explicar qué aporta y qué no aporta ISO/IEC 25012 a la medición de la calidad.'
      ]
    },
    indicadores: {
      intro: 'Una dimensión se vuelve medible cuando se escribe como regla y se calcula como indicador con numerador, denominador y tratamiento explícito de los no evaluables. Este tema muestra por qué el denominador importa tanto como el numerador, cómo se separa la cobertura de verificación del resultado y cómo los umbrales y la criticidad alimentan un Quality Gate que no se deja engañar por un promedio. Incluye la contingencia sobre imputación.',
      objectives: [
        'Formular una regla de calidad verificable e identificar su numerador, su denominador y sus registros no evaluables.',
        'Calcular validez (95/98), unicidad (12/13) y exactitud (5/8, cobertura 8/13) sobre el lote e interpretar cada cifra.',
        'Explicar por qué un indicador puede bajar tras una remediación (8/9 a 7/8) sin que el lote haya empeorado.',
        'Decidir con umbrales y criticidad ilustrativos si un lote pasa un Quality Gate, y justificar por qué un promedio no basta.',
        'Explicar por qué imputar un dato puede mejorar un indicador sin mejorar la calidad.'
      ]
    },
    integridad: {
      intro: 'La integridad pregunta si los datos conservan sus relaciones y restricciones: filas identificables, referencias que apuntan a algo, valores dentro de su dominio y reglas de negocio respetadas. Este tema recorre los cuatro tipos (ampliación de literatura externa), las claves y restricciones con SQL y pandas, y las cuatro decisiones de remediación: corregir, aislar, rechazar e investigar.',
      objectives: [
        'Clasificar un defecto en integridad de entidad, referencial, de dominio o semántica.',
        'Interpretar una definición SQL con PRIMARY KEY, FOREIGN KEY, NOT NULL y CHECK y predecir qué filas rechazaría.',
        'Detectar registros huérfanos con un merge en pandas y distinguirlos de claves nulas.',
        'Calcular la integridad referencial de las facturas (7/8 = 87,5 %) y explicar el denominador.',
        'Elegir entre corregir, aislar, rechazar e investigar según la evidencia disponible y registrar la decisión.'
      ]
    },
    pausa: {
      intro: 'Descanso de diez minutos con temporizador propio. Aprovéchalo para abrir el notebook de la clase, comprobar que el lote sintético se carga y tener a mano las fórmulas de completitud, validez y consistencia que se usarán en el laboratorio.',
      objectives: []
    },
    lab: {
      intro: 'El laboratorio encadena las técnicas de aseguramiento: validar con reglas, normalizar y estandarizar, ejecutar un pipeline que registra excepciones y cuarentena, revalidar y emitir un reporte de calidad de antes y después. Se distinguen los tres significados de «normalizar» (valores, estadística y relacional) para no mezclarlos.',
      objectives: [
        'Diferenciar validar, normalizar valores y estandarizar con un ejemplo de cada uno.',
        'Distinguir normalización de valores, estadística y relacional, y reconocer cuál es la que corrige variantes de escritura.',
        'Ordenar los pasos de un pipeline de validación y explicar qué debe quedar en el registro de excepciones.',
        'Interpretar un reporte antes y después, incluidos los cambios de denominador (completitud 94,2 % a 93,8 %).',
        'Explicar por qué la exactitud de 100 % con cobertura de 80 % no equivale a un lote totalmente exacto.'
      ]
    },
    monitoreo: {
      intro: 'Un diagnóstico puntual no basta: la calidad cambia con cada lote. Este tema lee un monitoreo histórico de ocho lotes semanales, separa la hipótesis de la causa confirmada y reparte las responsabilidades entre Data Owner, Data Steward y Data Custodian. Aplica la gobernanza de la Clase 02 a la gestión de incidencias de calidad.',
      objectives: [
        'Leer una serie de lotes e identificar cuáles incumplen su umbral (completitud del correo 80,0 % en S5 y S6).',
        'Distinguir una hipótesis basada en coincidencia temporal de una causa confirmada con evidencia.',
        'Asignar a Data Owner, Data Steward y Data Custodian sus responsabilidades en una incidencia.',
        'Explicar por qué una integridad referencial de 99,5 % puede ser aceptable con un umbral de 99,0 %.'
      ]
    },
    actividad: {
      intro: 'La Actividad 2.1 pide un diagnóstico de calidad con Accuracy, Completeness y Consistency en pandas, y documentar la validación, la normalización y la estandarización. Este tema orienta cómo plantear ese diagnóstico sin resolverlo, y ubica qué cubren las clases 04 y 05 (integración, almacenamiento y aprendizaje automático). No añade criterios a la rúbrica ni entrega una solución.',
      objectives: [
        'Relacionar lo visto en la clase con el paso de diagnóstico de la Actividad 2.1 sin sustituir el trabajo propio.',
        'Declarar propósito, columnas obligatorias, denominadores y límites al informar un indicador.',
        'Ubicar qué pasos de la actividad se apoyan en la Clase 03 y cuáles en las clases 04 y 05.'
      ]
    },
    close: {
      intro: 'Cierre y síntesis: medir con reglas, decidir con evidencia. Retoma la secuencia de la clase: propósito, dimensiones, indicadores con denominador, umbrales y criticidad, integridad, remediación con registro, revalidación y monitoreo con responsables.',
      objectives: [
        'Resumir el recorrido desde el propósito hasta el monitoreo en una secuencia de pasos.',
        'Enumerar qué debe informar un indicador para poder interpretarse.'
      ]
    },
    resources: {
      intro: 'Recursos para el estudio autónomo: la guía de repaso y apoyo, el notebook de evaluación de calidad, los recursos complementarios con orientaciones para la Actividad 2.1 y la documentación de Pandas y SQLite sobre faltantes, uniones y restricciones. Úsalos para practicar después de la sesión.',
      objectives: []
    }
  }
});
