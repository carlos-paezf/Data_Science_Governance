/* Clase 04 · estudio autónomo por tema (introducción y objetivos). Contrato: docs/fases/02/contratos.md §2.1 (topics.intro / objectives) */
/* Caso sintético de un operador ficticio de telecomunicaciones (tests/fixtures/c04); cifras de tests/fixtures/c04/expected.json. Plan: docs/fases/03c/plan-academico.md */
AcademicRegistry.define('04', {
  topicStudy: {
    conexion: {
      intro: 'La Clase 03 midió la calidad de un conjunto de datos con indicadores y decidió qué hacer con lo que no cumplía. Esta clase da el paso siguiente: reunir varias fuentes que describen a los mismos clientes, con claves, tipos y significados distintos, y dejarlas listas para analizar y modelar. El caso es un operador sintético (CRM, ERP, soporte, planes y promociones) y la sesión corresponde a los pasos 6 a 8 de la Actividad 2.1.',
      objectives: [
        'Explicar por qué integrar datos sin haber medido su calidad arrastra los defectos a la tabla integrada.',
        'Describir las fuentes del caso (CRM, ERP, soporte, planes y promociones) y la granularidad de cada una.',
        'Ubicar qué pasos de la Actividad 2.1 se orientan en esta clase (6 a 8) y cuáles pertenecen a las clases 03 y 05.'
      ]
    },
    integracion: {
      intro: 'Integrar es reunir datos de varias fuentes con buena calidad, sin contradicciones y disponibles. Se puede hacer consolidando los datos en un lugar mediante ETL o dejándolos en sus fuentes y federándolos. En ambos casos, antes de unir hay que resolver compatibilidad de esquema, compatibilidad semántica, mapeo de columnas y linaje de lo que se transforma.',
      objectives: [
        'Diferenciar consolidación, federación y virtualización con un ejemplo del caso de cada una.',
        'Identificar en el CRM, el ERP y soporte las diferencias de nombre de clave, tipo, codificación y granularidad que impiden unirlos directamente.',
        'Distinguir un conflicto de esquema (por ejemplo, entero frente a texto) de un conflicto semántico (el segmento de C05 es Empresa en el CRM y Hogar en el ERP).',
        'Redactar un mapeo de columnas con origen, destino y regla de conversión, y explicar por qué forma parte del linaje.'
      ]
    },
    joins: {
      intro: 'Unir tablas es la operación central de la integración y también la que más errores silenciosos produce. La cardinalidad de la relación (1:1, 1:N, N:M) permite anticipar cuántas filas saldrán de cada tipo de join (inner, left, right, full outer y cross) y prever la expansión de filas y la duplicación de métricas. También importan la diferencia entre apilar y unir y el trato distinto de las claves nulas en SQL y en pandas.',
      objectives: [
        'Anticipar el número de filas de un inner, left, right, full outer y cross join a partir de la cardinalidad (con clientes y facturas: 5, 6, 6, 7 y 24).',
        'Explicar por qué una suma puede cambiar tras una unión (597 400 antes y 551 500 tras el inner o el left) y cómo detectar la duplicación de métricas.',
        'Distinguir una unión vertical (concat o UNION) de un join y decidir cuál corresponde a cada necesidad.',
        'Explicar por qué una unión por claves nulas da 1 fila en SQL y 2 en pandas, y qué se hace con esas claves antes de unir.',
        'Reconocer una relación N:M y predecir su efecto sobre una suma por segmento.'
      ]
    },
    arquitecturas: {
      intro: 'Un mismo problema de integración puede resolverse con arquitecturas distintas. Data Warehouse, Data Lake, Lakehouse, federación y virtualización difieren en capas, consumidores y controles de gobierno; la federación opera además por compartición, intercambio o sincronización. El comparador es una simulación pedagógica; no mide infraestructura real ni entrega cifras universales de costo o latencia.',
      objectives: [
        'Comparar Data Warehouse, Data Lake, Lakehouse, federación y virtualización según capas, consumidores y controles de gobierno.',
        'Diferenciar compartición, intercambio y sincronización de datos y mencionar el riesgo principal de cada uno.',
        'Justificar con criterios, y no con cifras universales, qué arquitectura conviene para un escenario dado.',
        'Reconocer el límite de la simulación: es una herramienta pedagógica y no una medición de infraestructura.'
      ]
    },
    modelado: {
      intro: 'Para responder preguntas de negocio con datos integrados hay que organizarlos. El esquema en estrella (tabla de hechos y dimensiones) obliga a decidir el grano y qué medidas son aditivas. Los datos maestros añaden la fuente de verdad, el identificador maestro y la reconciliación de entidades, y la contingencia muestra el error de granularidad.',
      objectives: [
        'Declarar el grano de una tabla de hechos y señalar las dimensiones y medidas de una estrella simple del caso.',
        'Explicar por qué el valor de una factura es aditivo y los clientes distintos no (5 y 8 por periodo, 9 en total).',
        'Reconocer el error de granularidad: unir facturas con tickets por cliente expande 13 filas a 17 y lleva Hogar de 457 300 a 640 900.',
        'Aplicar una fuente de verdad y un valor canónico para resolver un duplicado y un conflicto, y registrar la decisión.'
      ]
    },
    pausa: {
      intro: 'Descanso de diez minutos con temporizador propio. Aprovéchalo para abrir el notebook de integración y analítica, comprobar que las fuentes sintéticas se cargan y tener a mano los tipos de join y las reglas del mapeo de columnas que se usarán en el laboratorio.',
      objectives: []
    },
    lab: {
      intro: 'El laboratorio integra tres fuentes en diez pasos trazables: cargar, inspeccionar, mapear, homogeneizar, validar claves, resolver conflictos, integrar y validar el resultado, conservando los originales. Después agrega por dimensión (cuidando COUNT(*) frente a COUNT(columna)), deriva variables, escala y particiona sin fuga de información para preparar el modelo.',
      objectives: [
        'Ejecutar y explicar los pasos de la integración y reconocer qué debe quedar en la evidencia: la factura F14 rechazada, F13 y los tickets T07 y T08 pendientes, y el conflicto de C05.',
        'Verificar la tabla integrada: 10 clientes, suma de valor 1 406 800, 6 tickets asignados y C09 sin facturas ni tickets.',
        'Agregar valor por segmento (Hogar 457 300 con 8 filas y 7 con valor; Empresa 949 500) y explicar la diferencia entre COUNT(*) y COUNT(valor).',
        'Derivar variables, escalarlas y particionar en 28 clientes de entrenamiento y 12 de prueba sin usar información del conjunto de prueba.',
        'Explicar cómo la calidad y la integración condicionan lo que un modelo puede aprender.'
      ]
    },
    clasificacion: {
      intro: 'La clasificación supervisada predice una categoría a partir de ejemplos con respuesta conocida. Aquí se contrasta aprender con etiquetas y sin ellas, se construye un árbol de decisión de profundidad 2 con el índice de Gini y se evalúa con la matriz de confusión, accuracy, precision y recall. La contingencia separa el Accuracy de clasificación de la precisión (Accuracy) como dimensión de calidad de la Clase 03.',
      objectives: [
        'Distinguir aprendizaje supervisado y no supervisado y reconocer cuál usa cada técnica de la clase.',
        'Leer el árbol del caso: raíz tickets_6m ≤ 4 con 28 muestras, rama de abandono con 10 casos y pregunta pagos_tardios ≤ 1,5 en la otra.',
        'Construir la matriz de confusión de la prueba (VP 7, FP 2, FN 0, VN 3) y calcular accuracy 83,3 %, precision 77,8 % y recall 100 %.',
        'Explicar por qué el Accuracy de un modelo no es la exactitud (Accuracy) de los datos y por qué se evalúa con datos no vistos.'
      ]
    },
    clustering: {
      intro: 'El clustering agrupa casos parecidos sin etiquetas previas. K-Means se aplica a consumo_mensual y tickets_6m escalados: asigna cada cliente al centroide más cercano, recalcula los centroides y mide la inercia, con reglas para los empates y los grupos vacíos. Los grupos resultantes se interpretan sin tomarlos como categorías oficiales.',
      objectives: [
        'Seguir las iteraciones de K-Means sobre variables escaladas y explicar cuándo converge.',
        'Comparar K=2, K=3 y K=4 mediante la inercia (5,328687 con K=2 y primeros puntos; 0,881407 con K=3; 0,709821 con K=4 disperso) y explicar por qué no basta para elegir K.',
        'Aplicar las políticas de la clase: empate al centroide de menor índice y grupo vacío que conserva el centroide anterior.',
        'Interpretar los tres grupos de K=3 (tamaños 14, 12 y 14) en lenguaje de negocio, sin tratarlos como categorías oficiales.'
      ]
    },
    actividad: {
      intro: 'La Actividad 2.1 (50 % de la asignatura, individual) pide en el paso 6 integrar el conjunto con una fuente adicional, en el paso 7 definir una estrategia de integración o federación y en el paso 8 agregar, transformar y aplicar una técnica de clustering o de clasificación supervisada (a elección). Aquí hay preguntas guía para esos pasos, que no los resuelven ni añaden criterios a la rúbrica; la fecha de entrega, 19 de enero de 2027, proviene del calendario del curso.',
      objectives: [
        'Relacionar cada técnica de la clase con los pasos 6, 7 y 8 de la actividad sin sustituir el trabajo propio.',
        'Plantear preguntas guía para justificar la fuente adicional, la estrategia de integración y las técnicas de análisis de la actividad.',
        'Ubicar qué queda para la Clase 05 (el paso 9) y para el cuestionario final del 20 al 22 de enero de 2027, según el calendario del curso.'
      ]
    },
    close: {
      intro: 'La secuencia de la clase es compatibilizar fuentes, unir anticipando filas y sumas, elegir arquitectura, declarar grano, agregar sin duplicar, preparar variables sin fuga y aplicar clasificación y clustering interpretando sus límites.',
      objectives: [
        'Resumir la secuencia de integración y análisis de la clase en pasos ordenados.',
        'Enumerar las verificaciones que se hacen tras unir o agregar: filas, sumas, claves y evidencia de lo rechazado o pendiente.'
      ]
    },
    resources: {
      intro: 'Recursos para el estudio autónomo: la Guía de repaso y apoyo, el notebook de integración y analítica, los recursos complementarios con orientaciones para los pasos 6 a 8 de la Actividad 2.1 y la documentación oficial de pandas, SQLite y scikit-learn sobre uniones, agregación, K-Means y árboles. Úsalos para practicar después de la sesión.',
      objectives: []
    }
  }
});
