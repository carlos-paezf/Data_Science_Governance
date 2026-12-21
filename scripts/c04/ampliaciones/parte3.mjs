import { p, h, list, table, flow, callout, q, refs, formula, code, G } from './helpers.mjs';

export default {
  'laboratorio-integracion': {
    kind: 'academic',
    context: "El laboratorio recorre diez pasos para integrar CRM, ERP y soporte en una tabla al grano cliente, con reproducción, retroceso y reinicio y con el código sincronizado. Esta ampliación explica la decisión de cada paso, las cifras que debe obtener y los límites del procedimiento.",
    concepts: ['integracion-datos', 'mapeo-columnas', 'clave-integracion', 'reconciliacion-entidades', 'fuente-verdad', 'linaje', 'registro-huerfano', 'duplicados', 'granularidad'],
    guide: { section: G.g6 },
    sections: {
      fundamentos: [
        h("Los diez pasos y la cifra de cada uno"),
        table("Procedimiento del laboratorio (elaboración didáctica sobre «Adquisición, gestión y gobernanza de datos», pp. 64–70)", ['Paso', 'Qué se hace', 'Cifra o resultado del caso'], [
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
        ]),
        h("Por qué estas decisiones y no otras"),
        list([
          "**Agregar antes de unir (paso 8):** las facturas y los tickets son hechos de grano distinto; unirlos directamente por cliente produciría el producto de ambos (se muestra en la contingencia de granularidad). Cada fuente se lleva al grano cliente y luego se une.",
          "**LEFT desde el CRM:** el CRM es la lista de clientes válidos; con LEFT, C09 (sin facturas ni tickets) permanece en la tabla en lugar de desaparecer. Sus conteos se rellenan con 0, no con vacío, porque la ausencia de facturas es un hecho conocido.",
          "**Rechazar, dejar pendiente o conflicto:** F14 no tiene cliente y no se puede ubicar (rechazada); F13 tiene un cliente que no existe en el CRM (pendiente de revisión); T07 se contradice (conflicto de identidad) y T08 no tiene coincidencia (pendiente).",
          "**Reconciliar (paso 9):** la suma de `valor_total` (1 406 800) debe ser igual a la de las 13 facturas válidas; si no, algo se duplicó o se perdió. El valor de F15 es faltante y se suma como ausente: C03 tiene una factura sin valor y su total es 79 900."
        ]),
        callout('info', "Rótulo", "El procedimiento y sus reglas (nombre más largo, tickets por correo, segmento del CRM como fuente de verdad) son **elaboración didáctica** apoyada en las ideas del libro sobre fusión, transformación y datos maestros (pp. 64–70). Otras organizaciones pueden usar otras reglas.")
      ],
      aplicacion: [
        code('lab_int', "El fragmento reproduce los diez pasos con pandas y comprueba las cifras del laboratorio: 13 facturas válidas, una pendiente y una rechazada; 6 tickets asignados (T07 en conflicto de identidad); un conflicto de segmento (C05); 10 filas, claves únicas, suma 1 406 800 reconciliada y C09 sin facturas. Las últimas líneas muestran cuatro clientes de la tabla final."),
        h("Cómo recorrer el laboratorio"),
        list([
          "**Avanza un paso a la vez** y, antes de ver el resultado, predice la cifra con las reglas.",
          "**Retrocede** para comparar el estado antes y después de un paso (por ejemplo, el CRM antes y después de consolidar C07).",
          "**Revisa las evidencias:** cada fila rechazada, pendiente o en conflicto debe poder explicarse con su motivo."
        ]),
        callout('warning', "Límites", "El laboratorio integra cinco tablas pequeñas con reglas determinísticas. No incluye coincidencias aproximadas de nombres, resolución probabilística de entidades, cargas incrementales ni manejo de cambios en el tiempo; esos temas son de un proyecto real y no se simulan.")
      ],
      repaso: [
        q("¿Por qué se rechaza F14 pero F13 queda pendiente?", "F14 no tiene identificador de cliente: no se puede relacionar con nadie y, sin su origen, no hay forma de resolverla en la integración (se rechaza y se devuelve al origen). F13 sí tiene identificador (11) pero el cliente no existe en el CRM: podría ser un cliente nuevo o un error de captura, y alguien con autoridad debe decidirlo, por lo que queda pendiente de revisión."),
        q("La tabla integrada suma 1 406 800 y las facturas válidas suman 1 406 800. ¿Qué demuestra esa igualdad y qué no?", "Demuestra que la integración no duplicó ni perdió valor entre las facturas válidas y la tabla al grano cliente. No demuestra que las facturas sean correctas, que no falten facturas (F13 está pendiente) ni que los segmentos sean los adecuados: es una verificación de reconciliación, no de exactitud."),
        q("¿Por qué C09 tiene `valor_total` igual a 0 y no vacío en la tabla final?", "Porque el LEFT JOIN desde el CRM conserva a C09 y la ausencia de facturas es un hecho conocido (cero facturas), no un dato desconocido. Rellenar con 0 los conteos y las sumas del cliente sin facturas permite sumar sin error; el vacío se reserva para valores realmente desconocidos, como el valor de F15."),
        refs([
          "«Adquisición, gestión y gobernanza de datos», pp. 62, 64–70 (ETL, fusión, agregación, MDM) y Actividad 2.1, p. 4 (paso 6)",
          "Elaboración didáctica: procedimiento de diez pasos y reglas del caso (tests/fixtures/c04)",
          "Documentación oficial de pandas: merge, groupby y to_numeric"
        ])
      ]
    }
  },

  'laboratorio-agregacion': {
    kind: 'academic',
    context: "La agregación resume las filas con sum, count, mean, min y max por grupos. El laboratorio sincroniza pandas y SQL, muestra la diferencia entre COUNT(*) y COUNT(columna), aplica filtros y deriva una variable. Esta ampliación explica los errores típicos: el denominador del promedio, el filtro y el grano.",
    concepts: ['agregacion-datos', 'granularidad', 'variable-derivada', 'valores-faltantes', 'duplicacion-metricas', 'consulta-sql', 'segmentacion', 'transformacion-datos'],
    guide: { section: G.g6 },
    sections: {
      fundamentos: [
        h("Qué dice el libro y qué añade la clase"),
        p("El libro define la agregación como resumir los datos con suma, promedio, conteo, máximo y mínimo agrupando por dimensiones; es la base de los KPI y de los informes, y una mala agregación puede introducir sesgo si mezcla poblaciones o periodos heterogéneos («Adquisición, gestión y gobernanza de datos», pp. 64–65). También pide criterios de agrupación, trazabilidad y verificación empírica de las agregaciones (pp. 66–67). Las reglas sobre el denominador y la duplicación son **elaboración didáctica**."),
        table("Agregación por segmento sobre las 13 facturas válidas", ['Segmento', 'Filas (COUNT(*))', 'Con valor (COUNT(valor))', 'Suma', 'Promedio', 'Clientes distintos'], [
          ['Empresa', '5', '5', '949 500', '189 900,00', '4'],
          ['Hogar', '8', '7', '457 300', '65 328,57', '5']
        ]),
        formula("promedio = suma / COUNT(valor)   (no suma / COUNT(*))", "Las funciones de agregación ignoran los valores faltantes: `AVG` y `mean` dividen por los valores presentes. En Hogar, 457 300 / 7 = 65 328,57. Dividir por las 8 filas daría 57 162,50, que trata el faltante de F15 como si fuera cero. COUNT(*) cuenta filas; COUNT(valor) cuenta valores no nulos."),
        h("Tres errores que el laboratorio permite provocar"),
        table("Error, síntoma y control", ['Error', 'Síntoma en el caso', 'Control'], [
          ['Denominador equivocado', 'Promedio de Hogar 57 162,50 en lugar de 65 328,57', 'Informar COUNT(*) y COUNT(valor) juntos'],
          ['Agregar después de unir con una tabla de grano distinto', 'Tras unir las facturas con promociones, Empresa pasa de 949 500 a 1 899 000 y Hogar de 457 300 a 137 700, con 13 filas antes y después', 'Agregar cada tabla a su grano y reconciliar sumas'],
          ['Mezclar periodos o poblaciones', 'Octubre tiene 5 filas y 4 valores; noviembre 8 filas y 8 valores: comparar totales sin ver los conteos engaña', 'Filtrar por periodo o agrupar por él, y mostrar el conteo']
        ]),
        p("El filtro también importa: agrupar por segmento sin filtro suma 1 406 800; con el filtro `periodo = 2026-10` el total es 395 600 (5 filas, 4 con valor) y con `periodo = 2026-11` es 1 011 200 (8 filas). Un filtro aplicado **antes** de agrupar cambia el denominador de los promedios; aplicado **después** (sobre grupos ya calculados) solo oculta grupos."),
        p("La **variable derivada** `valor_miles = valor / 1000` ilustra una transformación que no cambia el grano: F01 pasa de 45 900 a 45,9. Es una nueva columna calculada, no un nuevo hecho.")
      ],
      aplicacion: [
        code('agg_sql', "En SQL, `COUNT(*)`, `COUNT(valor)`, `SUM`, `AVG` y `COUNT(DISTINCT ...)` por segmento reproducen la tabla del laboratorio. La segunda consulta filtra Hogar y agrupa por periodo: octubre tiene 4 filas y 3 con valor (F15 sin valor) y suma 205 700; noviembre tiene 4 filas con valor y suma 251 600."),
        code('agg_py', "En pandas, `groupby().agg()` con `size`, `count`, `sum`, `mean` y `nunique` da lo mismo. La segunda parte une la tabla base con las promociones: el número de filas no cambia (13), pero las sumas por segmento sí, con el efecto descrito en la diapositiva de cardinalidad."),
        callout('warning', "Límites", "El laboratorio agrega sobre 13 filas y cuatro dimensiones; no cubre ventanas, percentiles, agregaciones multinivel ni rendimiento con grandes volúmenes. Los resultados son exactos para el caso y no se extrapolan.")
      ],
      repaso: [
        q("En Hogar hay 8 facturas, una sin valor. ¿Cuál es el promedio correcto de `valor` y por qué no es 457 300 / 8?", "Es 65 328,57 = 457 300 / 7. El promedio de una columna se calcula sobre los valores presentes; dividir por 8 trata el faltante como un cero y subestima el promedio (57 162,50). Se debe informar además que hay un valor faltante."),
        q("Un informe muestra los totales de octubre (395 600) y noviembre (1 011 200) sin más contexto. ¿Qué falta para interpretarlos?", "Falta el conteo y la cobertura: octubre tiene 5 facturas y solo 4 con valor, noviembre 8 con valor. Además, hay facturas pendientes (F13) y rechazadas (F14) fuera de la base. Sin estos datos, la diferencia puede deberse a cobertura y no a un cambio real del negocio."),
        q("¿Por qué agregar después de unir con una tabla de grano distinto suele ser un error?", "Porque la unión repite las filas del lado «uno» según las del lado «muchos», y la agregación posterior suma cada repetición. Es más seguro llevar cada tabla al grano de la consulta y unir después, validando la cardinalidad."),
        refs([
          "«Adquisición, gestión y gobernanza de datos», pp. 64–67 (agregación, criterios de agrupación, trazabilidad y verificación)",
          "Actividad 2.1, p. 4 (paso 8: agregación significativa)",
          "Documentación oficial de pandas: groupby; documentación de SQLite: funciones de agregación"
        ])
      ]
    }
  },

  'preparacion-variables': {
    kind: 'academic',
    context: "Antes de entrenar un modelo hay que derivar variables, escalar las numéricas, codificar las categóricas y partir los datos en entrenamiento y prueba. La regla central es que ninguna decisión de preparación puede usar información de la prueba ni posterior al evento que se predice: eso es fuga de información.",
    concepts: ['ingenieria-caracteristicas', 'variable-derivada', 'escalamiento-variables', 'codificacion-categorica', 'particion-entrenamiento-prueba', 'fuga-informacion', 'variable-objetivo', 'normalizacion-estadistica'],
    guide: { section: G.g6 },
    sections: {
      fundamentos: [
        h("Preparar variables sin fuga"),
        table("Pasos de preparación y el riesgo de fuga", ['Paso', 'Qué hace', 'Cómo evitar la fuga'], [
          ['Derivar variables', 'Construye `n_tickets`, `valor_total` u otras desde las fuentes integradas', 'Calcularlas solo con información disponible **antes** del momento de la predicción'],
          ['Escalar', 'Lleva las variables a un rango comparable (min-max: (x − mín) / (máx − mín))', 'Calcular mín y máx **solo con entrenamiento** y reutilizarlos en prueba'],
          ['Codificar categorías', 'Convierte texto en números (por ejemplo, una columna por segmento)', 'Definir las categorías con entrenamiento; las nuevas de prueba se tratan con una regla declarada'],
          ['Particionar', 'Separa entrenamiento y prueba antes de ajustar nada', 'Partición fija y estratificada: aquí 28 y 12 clientes, con abandono 16 y 7'],
          ['Excluir', 'Quita columnas que no son variables', 'Sin el objetivo (`abandono`), el identificador ni el conjunto']
        ]),
        p("El libro ubica la preparación y la selección de variables entre las etapas de un proyecto de aprendizaje automático («Adquisición, gestión y gobernanza de datos», pp. 34–36) y recuerda la normalización y el escalado antes de ML (p. 59). La partición fija, la fuga y la regla de ajustar con entrenamiento son **elaboración didáctica**; la formulación de la fuga proviene de la literatura (Kaufman et al., 2012), **profundización**."),
        h("Por qué las métricas de entrenamiento no son generalización"),
        p("Un modelo se ajusta a los datos de entrenamiento; medirlo con esos mismos datos mide qué tanto los memorizó, no qué tan bien funciona con clientes nuevos. La prueba se reserva para estimar el comportamiento con datos no vistos. Con 12 clientes de prueba, cada cliente pesa 8,3 puntos de accuracy (1/12), por lo que la estimación es muy incierta: el caso ilustra el procedimiento, no una evaluación fiable."),
        callout('error', "Dos formas de fuga", "**Fuga por la prueba:** calcular mín y máx con los 40 clientes antes de partir hace que el escalado «vea» la prueba. **Fuga por variable posterior:** usar como variable algo que ocurre después del evento que se predice (por ejemplo, un motivo de baja o una llamada de retención registrada tras abandonar). En ambos casos el modelo parece mejor de lo que sería en producción.")
      ],
      aplicacion: [
        code('fuga_py', "La partición viene dada (28 de entrenamiento con 16 abandonos y 12 de prueba con 7). El mín y el máx de `consumo_mensual` salen de entrenamiento (43 a 217); el cliente de prueba con consumo 42 queda en −0,006: fuera de [0, 1], y es lo correcto, porque la prueba no puede influir en el escalado. Con las 40 filas el mínimo sería 42, resultado de dejar que la prueba «vea» el escalado. La última línea lista las columnas que no deben ser variables."),
        list([
          "**Orden correcto:** particionar → ajustar el escalado y la codificación con entrenamiento → aplicar lo ajustado a prueba → entrenar → evaluar en prueba.",
          "**Variable derivada con fecha de corte:** `tickets_6m` solo es válida si cuenta los tickets de los seis meses **anteriores** a la fecha de la predicción.",
          "**Cuidado con los identificadores:** un identificador único permite memorizar y no generaliza."
        ]),
        callout('warning', "Límite", "El caso trabaja con una tabla sintética ya preparada y una sola partición; no cubre validación cruzada, series temporales ni selección automática de variables.")
      ],
      repaso: [
        q("¿Por qué el cliente de prueba con consumo 42 queda en −0,006 al escalar y no se corrige a 0?", "Porque el escalado se ajustó con entrenamiento (mínimo 43) y se aplicó a la prueba sin modificarlo. Un valor fuera del rango observado en entrenamiento es información legítima sobre la generalización. Recalcular el mínimo con la prueba, o recortarlo, haría que los datos de prueba influyeran en la preparación."),
        q("Un modelo para predecir abandono usa la variable «motivo de baja». ¿Cuál es el problema?", "El motivo de baja solo existe después de que el cliente abandonó, es decir, es información posterior al evento. El modelo aprendería a leer el resultado, no a anticiparlo, y su desempeño aparente no se reproduciría en producción. Se llama fuga de información."),
        q("Un modelo acierta 85,7 % con los datos con los que se entrenó. ¿Es una buena estimación de su desempeño con clientes nuevos?", "No necesariamente: el modelo se ajustó a esos datos. La estimación se hace con la prueba (83,3 % en el caso), y aun así con solo 12 clientes es muy incierta: un cliente cambia el accuracy en 8,3 puntos."),
        refs([
          "«Adquisición, gestión y gobernanza de datos», pp. 34–36 (etapas de un proyecto de aprendizaje automático) y p. 59 (normalización y escalado)",
          "Profundización: Kaufman, S., Rosset, S., Perlich, C., & Stitelman, O. (2012). Leakage in data mining. ACM TKDD, 6(4), 1–21",
          "Elaboración didáctica: partición fija 28/12, escalado con entrenamiento y reglas de fuga"
        ])
      ]
    }
  },

  'aprendizaje-supervisado': {
    kind: 'academic',
    context: "El aprendizaje supervisado aprende de ejemplos con respuesta conocida (la variable objetivo); el no supervisado busca estructura sin respuesta. En la clase, el árbol de decisión es supervisado y K-Means es no supervisado, ambos sobre la tabla analítica de 40 clientes.",
    concepts: ['aprendizaje-supervisado', 'aprendizaje-no-supervisado', 'variable-objetivo', 'clasificacion-supervisada', 'clustering', 'particion-entrenamiento-prueba', 'arbol-decision', 'k-means'],
    guide: { section: G.g7 },
    sections: {
      fundamentos: [
        h("Con etiquetas o sin ellas"),
        table("Supervisado frente a no supervisado", ['Aspecto', 'Supervisado (clasificación)', 'No supervisado (clustering)'], [
          ['Dato de entrada', 'Variables más una variable objetivo conocida (`abandono`: 0 o 1)', 'Solo variables (`consumo_mensual`, `tickets_6m`)'],
          ['Pregunta', '¿Qué clase corresponde a un cliente nuevo?', '¿Qué grupos naturales hay en los clientes?'],
          ['Evaluación', 'Con la respuesta conocida de la prueba (accuracy, precision, recall)', 'No hay respuesta única: inercia, interpretabilidad y utilidad'],
          ['Técnica del caso', 'Árbol de decisión con Gini', 'K-Means'],
          ['Riesgo', 'Fuga de información; sobreajuste', 'Escala de las variables; elegir K sin criterio']
        ]),
        p("El libro presenta el aprendizaje automático como aprender de los datos para clasificar y predecir y enumera la minería de datos (clasificación, agrupamiento, reglas de asociación y anomalías) («Adquisición, gestión y gobernanza de datos», pp. 34–36). Su ejemplo de segmentación con k-means y de un modelo simple de churn aclara que el objetivo no es la precisión del modelo (pp. 38–39). La clase adopta la misma postura: los modelos se usan para entender el proceso de integración y preparación, no para optimizar un desempeño."),
        h("El conjunto de la clase"),
        list([
          "**Tabla analítica:** 40 clientes sintéticos, una fila por cliente, con `consumo_mensual`, `tickets_6m`, `meses_antiguedad`, `pagos_tardios` y `abandono`.",
          "**Partición fija:** 28 clientes de entrenamiento (16 abandonos, 57,1 %) y 12 de prueba (7 abandonos, 58,3 %), estratificada para conservar la proporción.",
          "**Variables de la clasificación:** `tickets_6m`, `meses_antiguedad` y `pagos_tardios`; el objetivo es `abandono` (1 = abandona)."
        ]),
        callout('info', "Rótulos", "La definición de aprendizaje supervisado y no supervisado y las técnicas citadas están en el libro (pp. 34–39). La tabla analítica, la partición y la política del árbol son **elaboración didáctica** sobre datos sintéticos. CART y Gini provienen de Breiman et al. (1984), **profundización**.")
      ],
      aplicacion: [
        h("Para decidir qué técnica corresponde"),
        flow("Del problema a la técnica", ["¿Existe una variable objetivo conocida?", "Sí: clasificación (o regresión si el objetivo es numérico)", "No: agrupamiento (clustering)", "Preparar variables sin fuga y particionar", "Evaluar con datos no vistos (supervisado) o interpretar los grupos (no supervisado)"]),
        list([
          "**Predecir abandono** a partir de tickets, antigüedad y pagos tardíos es clasificación supervisada.",
          "**Segmentar clientes** por consumo y tickets sin una etiqueta previa es clustering.",
          "**Combinar ambas** es válido: el abandono promedio de cada grupo se calcula **después** de agrupar, sin haber usado el abandono para formar los grupos (diapositiva de interpretar los grupos)."
        ]),
        callout('warning', "Límite", "La clase no desarrolla IA generativa, redes neuronales ni Blockchain (Clase 05). El árbol y K-Means se usan por su interpretabilidad.")
      ],
      repaso: [
        q("¿Qué técnica de la clase necesita una variable objetivo y cuál no?", "El árbol de decisión necesita una variable objetivo (`abandono`) para aprender qué variables separan las clases. K-Means no la necesita: agrupa por similitud entre las variables. Si se usa el objetivo para formar los grupos, deja de ser no supervisado."),
        q("¿Por qué se estratifica la partición entrenamiento/prueba?", "Para que ambos conjuntos conserven aproximadamente la proporción de la clase objetivo (57,1 % de abandonos en entrenamiento y 58,3 % en prueba). Con pocos clientes, una partición al azar podría dejar casi sin casos positivos a uno de los conjuntos y volver inútil la evaluación."),
        refs([
          "«Adquisición, gestión y gobernanza de datos», pp. 34–36 (minería de datos y aprendizaje automático) y pp. 38–39 (k-means y churn)",
          "Profundización: Breiman, L., Friedman, J., Olshen, R., & Stone, C. (1984). Classification and regression trees. Wadsworth",
          "Elaboración didáctica: tabla analítica de 40 clientes y partición 28/12"
        ])
      ]
    }
  },

  'arbol-decision': {
    kind: 'academic',
    context: "El simulador construye un árbol de decisión con el criterio de Gini sobre los 28 clientes de entrenamiento, hasta profundidad 2, y evalúa en los 12 de prueba. Esta ampliación explica el cálculo del Gini, la impureza ponderada, los umbrales en puntos medios y la lectura de las reglas.",
    concepts: ['arbol-decision', 'indice-gini', 'clasificacion-supervisada', 'variable-objetivo', 'particion-entrenamiento-prueba', 'matriz-confusion', 'fuga-informacion'],
    guide: { section: G.g7 },
    sections: {
      fundamentos: [
        h("Gini e impureza ponderada"),
        formula("Gini(nodo) = 1 − Σ p_k²", "p_k es la proporción de la clase k en el nodo. Con dos clases vale 0 en un nodo puro y alcanza el máximo de 0,5 con mitad y mitad. Raíz del caso: 28 clientes, 12 sin abandono y 16 con abandono: p = 0,428571 y 0,571429; Gini = 1 − (0,183673 + 0,326531) = 0,489796."),
        formula("impureza ponderada = (n_izq / n) · Gini_izq + (n_der / n) · Gini_der", "Cada división candidata se evalúa por la media de la impureza de sus dos hijos ponderada por su tamaño. Se elige la menor; solo se divide si baja estrictamente la impureza del nodo."),
        p("**Umbrales candidatos:** puntos medios entre valores distintos consecutivos de la variable en el nodo; la regla es `x ≤ umbral` a la izquierda. En `tickets_6m` los valores de entrenamiento son 0, 1, 2, 3, 5, 6, 7, 8 y 9; entre 3 y 5 el punto medio es 4."),
        table("División por `tickets_6m` en la raíz (impureza ponderada de cada umbral)", ['Umbral', 'Izquierda (n; sin/abandona)', 'Derecha (n; sin/abandona)', 'Impureza ponderada'], [
          ['0,5', '4; 2/2', '24; 10/14', '0,488095'],
          ['1,5', '11; 7/4', '17; 5/12', '0,433919'],
          ['2,5', '16; 10/6', '12; 2/10', '0,386905'],
          ['**4,0**', '**18; 12/6**', '**10; 0/10**', '**0,285714**'],
          ['5,5', '19; 12/7', '9; 0/9', '0,315789'],
          ['6,5', '20; 12/8', '8; 0/8', '0,342857'],
          ['7,5', '23; 12/11', '5; 0/5', '0,409938'],
          ['8,5', '26; 12/14', '2; 0/2', '0,461538']
        ]),
        p("Con el umbral 4,0: izquierda 18 clientes (12 y 6; Gini = 1 − (2/3)² − (1/3)² = 0,444444) y derecha 10 clientes puros (Gini 0). Impureza ponderada = (18/28) · 0,444444 + (10/28) · 0 = 0,285714. La reducción respecto de la raíz es 0,489796 − 0,285714 = 0,204082. Las otras variables empeoran: `meses_antiguedad` (umbral 20,5) da 0,397959 y `pagos_tardios` (0,5) da 0,347826."),
        p("En el nodo izquierdo (18 clientes) la mejor división es `pagos_tardios ≤ 1,5`: izquierda 8 clientes puros (todos sin abandono) y derecha 10 clientes (4 y 6; Gini = 1 − 0,4² − 0,6² = 0,48). Impureza ponderada = (10/18) · 0,48 = 0,266667, menor que 0,444444. Al llegar a profundidad 2 el árbol se detiene."),
        table("Árbol resultante", ['Regla', 'Clientes', 'Sin / con abandono', 'Predicción'], [
          ['`tickets_6m` > 4', '10', '0 / 10', 'Abandona'],
          ['`tickets_6m` ≤ 4 y `pagos_tardios` ≤ 1,5', '8', '8 / 0', 'No abandona'],
          ['`tickets_6m` ≤ 4 y `pagos_tardios` > 1,5', '10', '4 / 6', 'Abandona (mayoría)']
        ])
      ],
      aplicacion: [
        code('umbrales_py', "Calcula la impureza ponderada de cada umbral de `tickets_6m` con las mismas definiciones del simulador; el mínimo (0,285714) está en 4,0."),
        code('arbol_py', "Calcula el Gini de la raíz, busca el mejor umbral de cada variable y entrena `DecisionTreeClassifier(max_depth=2)` de scikit-learn, cuyo árbol coincide con el del simulador (mismas variables, umbrales y conteos). Las diferencias entre implementaciones aparecerían solo ante empates, que el simulador resuelve con la primera variable declarada y el menor umbral."),
        h("Política del simulador"),
        list([
          "**Criterio:** Gini; profundidad máxima 2; nodos puros o sin mejora no se dividen.",
          "**Hoja:** clase mayoritaria; en empate, clase 0.",
          "**Partición fija:** entrenamiento construye el árbol, prueba solo evalúa.",
          "**Lectura:** el árbol es interpretable (reglas «si... entonces»), pero un árbol sin límite de profundidad tiende a memorizar el entrenamiento."
        ]),
        callout('warning', "Límites", "El árbol es didáctico: profundidad 2, 28 clientes, sin poda ni validación cruzada. Las reglas describen estos datos sintéticos y no se generalizan. La importancia de una variable en un árbol no implica causalidad.")
      ],
      repaso: [
        q("Calcula el Gini de un nodo con 6 clientes sin abandono y 4 con abandono.", "p = 0,6 y 0,4: Gini = 1 − (0,36 + 0,16) = 0,48. Es el mismo valor que tiene la hoja derecha del nodo `pagos_tardios > 1,5` en el caso (4 y 6)."),
        q("¿Por qué la división `tickets_6m ≤ 4` se prefiere sobre `tickets_6m ≤ 5,5`?", "Porque su impureza ponderada es menor (0,285714 frente a 0,315789). Con 4,0 el lado derecho queda con 10 clientes puros (todos abandonan); con 5,5 la derecha tiene 9 clientes puros, pero la izquierda mezcla 12 y 7 en 19 clientes, que es más impura."),
        q("El árbol clasifica bien el 85,7 % del entrenamiento. ¿Por qué no basta como evidencia de que funcionará con clientes nuevos?", "Porque el árbol se construyó con esos clientes y sus métricas son optimistas. La evidencia es el desempeño en prueba (83,3 %), que además es muy incierto con solo 12 casos."),
        refs([
          "«Adquisición, gestión y gobernanza de datos», pp. 34–36 (clasificación como técnica de minería de datos)",
          "Profundización: Breiman et al. (1984), CART y criterio de Gini; documentación oficial de scikit-learn (DecisionTreeClassifier)",
          "Elaboración didáctica: política del árbol y partición del caso"
        ])
      ]
    }
  },

  'metricas-clasificacion': {
    kind: 'academic',
    context: "La matriz de confusión cuenta aciertos y errores por clase y de ella salen accuracy, precision y recall. Esta ampliación define cada métrica con la matriz del caso, compara entrenamiento y prueba y explica qué error cuesta más según el uso.",
    concepts: ['matriz-confusion', 'accuracy-clasificacion', 'precision-clasificacion', 'recall-clasificacion', 'clasificacion-supervisada', 'particion-entrenamiento-prueba', 'fuga-informacion'],
    guide: { section: G.g7 },
    sections: {
      fundamentos: [
        h("Matriz de confusión del caso"),
        table("Matriz (positivo = abandona)", ['Conjunto', 'VP', 'FP', 'FN', 'VN', 'Total'], [
          ['Entrenamiento', '16', '4', '0', '8', '28'],
          ['Prueba', '7', '2', '0', '3', '12']
        ]),
        p("VP (verdadero positivo): predijo abandono y abandonó. FP (falso positivo): predijo abandono y no abandonó. FN (falso negativo): predijo permanencia y abandonó. VN (verdadero negativo): predijo permanencia y permaneció."),
        formula("Accuracy = (VP + VN) / n   |   Precision = VP / (VP + FP)   |   Recall = VP / (VP + FN)", "Con la matriz de prueba: Accuracy = (7 + 3) / 12 = 83,3 %. Precision = 7 / (7 + 2) = 77,8 %. Recall = 7 / (7 + 0) = 100 %. En entrenamiento: 85,7 %, 80,0 % y 100 %."),
        table("Qué responde cada métrica", ['Métrica', 'Pregunta', 'Se degrada cuando', 'Valor en prueba'], [
          ['Accuracy', '¿Qué proporción de todos los clientes se clasificó bien?', 'Hay muchos errores de cualquier tipo; engaña si las clases están desbalanceadas', '83,3 %'],
          ['Precision', 'De los que dije que abandonan, ¿cuántos abandonan?', 'Hay muchos falsos positivos', '77,8 %'],
          ['Recall', 'De los que abandonan, ¿a cuántos detecté?', 'Hay muchos falsos negativos', '100 %']
        ]),
        callout('warning', "Dos sentidos de «precisión» y «Accuracy»", "La *precisión (Accuracy)* del libro es una dimensión de calidad de datos (Clase 03): qué tan cerca está un dato de la realidad. En clasificación, *Accuracy* es la proporción de predicciones correctas y *Precision* es VP / (VP + FP): no tienen relación con la precisión de una medición. La clase los separa en la contingencia de Accuracy."),
        p("Estas métricas son **elaboración didáctica** y literatura externa de evaluación (documentación de scikit-learn: métricas de clasificación), **profundización**. El libro no las desarrolla.")
      ],
      aplicacion: [
        code('metricas_py', "Calcula la matriz con scikit-learn (filas = clase real, columnas = predicha; se extrae `vn, fp, fn, vp`) y las tres métricas para entrenamiento y prueba, y luego repite las fórmulas a mano con la matriz de prueba. Coinciden con el simulador."),
        h("Cómo interpretar"),
        list([
          "**Entrenamiento frente a prueba:** 85,7 % frente a 83,3 %: la diferencia es de dos puntos, pero con 12 clientes un solo cliente mueve el accuracy 8,3 puntos; no se concluye que el modelo generalice «bien».",
          "**Recall 100 % con precision 77,8 %:** el árbol no deja pasar a ningún cliente que abandona (FN = 0) pero señala a 2 que se quedan (FP = 2). Si contactar a un cliente es barato y perderlo es caro, es un perfil aceptable; si contactar es costoso o molesta, no. Es una decisión de negocio; la clase no fija costos.",
          "**Siempre se compara con una base:** un clasificador que siempre prediga abandono tiene en prueba accuracy 58,3 % (se explica en la contingencia de Accuracy)."
        ]),
        callout('warning', "Límite", "Las métricas dependen de una sola partición de 12 casos. No hay intervalos de confianza ni validación cruzada; los porcentajes ilustran el cálculo.")
      ],
      repaso: [
        q("Con VP = 7, FP = 2, FN = 0 y VN = 3, calcula accuracy, precision y recall.", "Accuracy = (7 + 3) / 12 = 83,3 %. Precision = 7 / 9 = 77,8 %. Recall = 7 / 7 = 100 %."),
        q("¿Qué error cometió el árbol sobre la prueba: falsos positivos o falsos negativos? ¿Qué significa en términos del caso?", "Solo falsos positivos (2): señaló como abandonos a 2 clientes que permanecieron. No hubo falsos negativos: ningún cliente que abandonó pasó desapercibido. Si el costo de una oferta de retención innecesaria es bajo, el perfil es favorable."),
        q("¿Por qué no basta con el accuracy para comparar modelos?", "Porque agrupa todos los errores y depende de la proporción de clases: con una clase dominante, un modelo trivial obtiene un accuracy alto. Precision y recall separan los dos tipos de error, y deben leerse con la matriz y con una base de comparación."),
        refs([
          "Elaboración didáctica: matriz del caso y métricas (tests/fixtures/c04/expected.json)",
          "Profundización: documentación oficial de scikit-learn (métricas de clasificación)",
          "«Adquisición, gestión y gobernanza de datos», pp. 34–36 (clasificación en minería de datos)"
        ])
      ]
    }
  },

  'kmeans': {
    kind: 'academic',
    context: "K-Means agrupa clientes por distancia a centroides. El simulador calcula el algoritmo con los 40 clientes escalados, muestra asignaciones, centroides e inercia por iteración y declara sus políticas de inicio, empate y grupo vacío. Esta ampliación explica la matemática de cada paso.",
    concepts: ['k-means', 'centroide', 'inercia', 'clustering', 'escalamiento-variables', 'aprendizaje-no-supervisado', 'normalizacion-estadistica'],
    guide: { section: G.g8 },
    sections: {
      fundamentos: [
        h("El algoritmo y su matemática"),
        p("El libro ilustra la segmentación con k-means («Adquisición, gestión y gobernanza de datos», pp. 38–39) y el escalado previo a ML (p. 59). La formulación del algoritmo de Lloyd (Lloyd, 1982) y su análisis son **profundización**; la política del simulador (escalado min-max, empates, grupos vacíos) es **elaboración didáctica**."),
        flow("Un ciclo de K-Means", ["Escalar las variables (min-max a [0, 1])", "Elegir K centroides iniciales", "Asignar cada punto al centroide más cercano", "Recalcular cada centroide como la media de sus puntos", "Repetir hasta que las asignaciones no cambien (o 20 iteraciones)"]),
        formula("d²(x, c) = Σ_j (x_j − c_j)²   (distancia euclidiana al cuadrado)", "La distancia euclidiana es la raíz de esta suma. Para asignar basta el cuadrado porque la raíz no cambia cuál centroide es el más cercano. Ejemplo (variables escaladas): el cliente 1 es (0,131429; 0,111111) y los centroides iniciales (clientes 0, 23 y 32) dan distancias 0,125714, 0,896548 y 0,909874: pertenece al grupo 0."),
        formula("c_k = (1 / |G_k|) · Σ_{x ∈ G_k} x", "El nuevo centroide es la media de los puntos del grupo. La media minimiza la suma de distancias al cuadrado: si se deriva Σ(x − c)² respecto de c y se iguala a cero, queda Σ(x − c) = 0, es decir, c = media."),
        formula("inercia J = Σ_k Σ_{x ∈ G_k} d²(x, c_k)", "Es la suma de cuadrados intragrupo. En el simulador se mide en cada iteración con los centroides previos a recalcularlos."),
        h("Por qué la inercia no crece entre iteraciones"),
        p("Asignar cada punto a su centroide más cercano no puede aumentar J con los centroides fijos (cada punto escoge la distancia mínima). Recalcular los centroides como medias tampoco puede aumentarla con las asignaciones fijas (la media minimiza la suma de cuadrados). Por tanto, J no crece nunca; como el número de particiones posibles es finito, el algoritmo termina. Termina en un **mínimo local**: depende del inicio. En el caso, con K = 2 el inicio por los primeros puntos termina en 5,328687 y el inicio disperso en 4,43014; con K = 4, 0,785211 y 0,709821."),
        table("Inercia por iteración en el caso (centroides previos)", ['Caso', 'Inercia por iteración', 'Tamaños finales'], [
          ['K = 3, inicio por los primeros', '12,245559 → 1,701699 → 0,881407', '14 / 12 / 14'],
          ['K = 3, inicio disperso (puntos 0, 23 y 32)', '2,206764 → 0,881407 (2 iteraciones)', '14 / 12 / 14'],
          ['K = 2, primeros', '13,777638 → 5,674206 → 5,328687', '14 / 26'],
          ['K = 4, disperso', '1,621497 → 0,709821', '14 / 7 / 14 / 5']
        ]),
        p("**Políticas del simulador:** el empate entre centroides se resuelve a favor del de menor índice; un grupo vacío conserva su centroide anterior y se informa; K debe ser un entero entre 1 y 40. Otras implementaciones reubican los centroides vacíos de otra forma.")
      ],
      aplicacion: [
        code('kmeans_calc', "Verifica el ejemplo de distancia: con las variables escaladas el cliente 1 queda muy cerca del centroide 0 (0,125714). Sin escalar, las distancias a los mismos centroides son 22, 152,013 y 34,928: el consumo domina el cálculo."),
        code('kmeans_py', "Implementa el algoritmo de Lloyd con las reglas del simulador sobre los 40 clientes escalados: imprime la inercia de cada iteración (2,206764 y 0,881407) y los tamaños 14, 12 y 14; scikit-learn con los mismos centroides iniciales da la misma inercia. Al final lista la inercia mínima hallada para K = 1 a 6 (con varios inicios aleatorios y semilla fija, política distinta de la del simulador)."),
        callout('warning', "Límites", "K-Means supone grupos compactos y de tamaño parecido, es sensible al inicio y a los atípicos, y exige variables numéricas comparables. El simulador usa dos variables y 40 clientes sintéticos; no sustituye un análisis de segmentación real.")
      ],
      repaso: [
        q("¿Por qué recalcular el centroide como la media reduce o mantiene la inercia?", "Porque para un grupo fijo, la suma de distancias al cuadrado a un punto c es mínima cuando c es la media del grupo (la derivada se anula ahí). Cualquier otro punto da una suma mayor o igual, así que mover el centroide a la media no puede aumentar la inercia."),
        q("K = 3 con dos inicios distintos termina en la misma inercia (0,881407) pero K = 2 no (5,328687 frente a 4,43014). ¿Qué significa?", "Que el algoritmo converge a mínimos locales y el resultado depende del inicio. Para K = 3 los dos inicios llegan al mismo mínimo; para K = 2 uno queda en una partición peor. Por eso se prueban varios inicios y se compara la inercia."),
        q("¿Qué hace el simulador si un grupo queda vacío?", "Conserva el centroide anterior y lo informa. Es una política de la clase: no recalcula el centroide de un grupo sin puntos (no existe media de un conjunto vacío) y deja constancia de que el grupo quedó vacío."),
        refs([
          "«Adquisición, gestión y gobernanza de datos», pp. 38–39 (ejemplo de k-means) y p. 59 (escalado)",
          "Profundización: Lloyd, S. (1982). Least squares quantization in PCM. IEEE Transactions on Information Theory, 28(2), 129–137; documentación oficial de scikit-learn (KMeans)",
          "Elaboración didáctica: políticas del simulador (inicio, empate, grupo vacío, convergencia)"
        ])
      ]
    }
  },

  'interpretar-grupos': {
    kind: 'academic',
    context: "Tras agrupar hay que decidir cuántos grupos usar, comprobar el efecto de la escala e interpretar cada grupo con sus promedios sin confundir correlación con causa. Esta ampliación muestra la inercia frente a K, el efecto del escalado y el perfil de los tres grupos del caso.",
    concepts: ['k-means', 'inercia', 'centroide', 'escalamiento-variables', 'segmentacion', 'clustering', 'aprendizaje-no-supervisado'],
    guide: { section: G.g8 },
    sections: {
      fundamentos: [
        h("Elegir K: inercia frente a K"),
        p("La inercia siempre disminuye al aumentar K (con K = 40 sería 0, un grupo por cliente), de modo que minimizarla no sirve para elegir K. Se busca el punto donde añadir un grupo ya aporta poco (el «codo»), pero **no existe un codo universal**: puede ser ambiguo y la elección debe valorar también que los grupos sean interpretables y útiles."),
        table("Inercia mínima hallada por K en el caso (varios inicios, semilla fija)", ['K', 'Inercia', 'Reducción respecto de K − 1'], [
          ['1', '8,8249', '—'],
          ['2', '4,4301', '4,3948'],
          ['3', '0,8814', '3,5487'],
          ['4', '0,6082', '0,2732'],
          ['5', '0,4230', '0,1852'],
          ['6', '0,3303', '0,0927']
        ]),
        p("En este lote sintético el codo en K = 3 es claro: de 3 a 4 la mejora es pequeña frente a las anteriores. Con datos reales la curva suele ser más suave. Con el inicio disperso de la clase, K = 4 da 0,709821, mayor que el mínimo de 0,6082 hallado con más inicios: un recordatorio de que cada cifra depende del inicio."),
        h("Efecto de la escala"),
        p("La distancia euclidiana suma las diferencias de todas las variables; si una tiene un rango mucho mayor, domina. Aquí `consumo_mensual` abarca 175 unidades (42 a 217) y `tickets_6m` solo 9 (0 a 9). Con min-max ambas pasan a [0, 1]."),
        callout('info', "Sin escalar, en este lote, la partición no cambia", "Con K = 3 los grupos resultan idénticos con o sin escala (cambia 0 de 780 pares de clientes), porque los grupos están muy separados en consumo y en tickets. El efecto aparece cuando una variable decide una asignación: un cliente hipotético con 65 de consumo y 8 tickets estaría más cerca del grupo de consumo bajo sin escalar (distancia 23,087 frente a 34,015) y más cerca del grupo de tickets altos escalado (0,224 frente a 0,788). Ese cliente no está en el lote; se calcula para ilustrar.")
      ],
      aplicacion: [
        code('escala_py', "Compara K-Means con y sin escala (tamaños 12, 14 y 14 en ambos y ningún par de clientes cambia de grupo en este lote) y calcula las distancias del cliente hipotético con y sin escalar para ver cómo cambia la asignación."),
        code('grupos_py', "Perfila los tres grupos del caso con la variable `abandono`, que **no** se usó para agrupar: el grupo 0 (14 clientes) tiene consumo medio 53,57 y 1,00 tickets; el 1 (12 clientes), consumo 190,08 y 1,50 tickets; el 2 (14 clientes), consumo 93,43 y 7,07 tickets, con abandono 14 de 14 (100 %), frente a 5 de 14 (36 %) y 4 de 12 (33 %)."),
        h("Cómo interpretar los grupos"),
        list([
          "**Nómbralos por lo que los distingue:** bajo consumo y pocos tickets; alto consumo; muchos tickets.",
          "**Contrasta con una variable no usada** (abandono) para validar utilidad, no para afirmar causa: muchos tickets y abandono van juntos, pero el agrupamiento no prueba que los tickets causen el abandono.",
          "**Pregunta por la acción:** un grupo es útil si lleva a una decisión distinta (por ejemplo, revisar la atención a clientes con muchos tickets)."
        ]),
        callout('warning', "Límites", "Son 40 clientes sintéticos y dos variables. Los porcentajes por grupo se calculan sobre 12 a 14 clientes; no son estimaciones generalizables.")
      ],
      repaso: [
        q("¿Por qué no se elige el K con la menor inercia?", "Porque la inercia disminuye siempre al aumentar K y llegaría a 0 con un grupo por cliente. La elección busca un equilibrio entre la reducción de inercia, la interpretabilidad y la utilidad de los grupos."),
        q("El grupo con muchos tickets tiene abandono de 14 de 14. ¿Se puede afirmar que los tickets causan el abandono?", "No. El agrupamiento muestra una asociación en estos datos sintéticos. Puede haber una causa común (mala experiencia del servicio), causalidad inversa o azar con pocos clientes. Para una causa se necesita otro diseño de análisis."),
        q("¿Por qué se escalan las variables antes de K-Means aunque en este lote no cambie la partición?", "Porque el algoritmo usa distancias y una variable de rango grande domina las demás. Que no cambie aquí es una propiedad de estos datos bien separados, no de la técnica; con datos distintos el resultado podría diferir."),
        refs([
          "«Adquisición, gestión y gobernanza de datos», pp. 38–39 (segmentación con k-means) y p. 59 (escalado)",
          "Profundización: documentación oficial de scikit-learn (KMeans, advertencias sobre la escala)",
          "Elaboración didáctica: inercia frente a K, cliente hipotético y perfil de grupos del caso"
        ])
      ]
    }
  },

  'actividad-21': {
    kind: 'academic',
    context: "Orientaciones para los pasos 6 a 8 de la Actividad 2.1 (integrar con una fuente adicional, definir una estrategia de almacenamiento y federación, y aplicar agregación y una técnica de clustering o de clasificación supervisada). La clase orienta; no resuelve la actividad ni añade criterios a la rúbrica.",
    concepts: ['integracion-datos', 'fusion-datos', 'agregacion-datos', 'clustering', 'clasificacion-supervisada', 'fuga-informacion', 'data-warehouse', 'data-lake', 'federacion-datos'],
    guide: { section: G.g9 },
    sections: {
      fundamentos: [
        p("La Actividad 2.1 pondera el 50 % (Ruta de aprendizaje general, pp. 8–9). Su rúbrica incluye análisis de la calidad e integración (30 %), aplicación de técnicas de preparación y análisis (30 %, clustering o clasificación supervisada) y diseño de la estrategia de gestión, integración y gobernanza (25 %), y el documento técnico con sus evidencias (15 %) (Ruta general, pp. 8–11). La fecha del 19 de enero de 2027 procede del calendario del curso, no de los documentos institucionales; confirma la fecha vigente en el aula."),
        table("Pasos 6 a 8 y dónde se trabajan", ['Paso', 'Qué pide (Actividad 2.1, p. 4)', 'Dónde se trabaja en la clase'], [
          ['6', 'Integrar el dataset con una fuente adicional; describir procedimiento, técnicas (fusión, transformación, agregación) y beneficios', 'Joins, cardinalidad, datos maestros y laboratorio de integración'],
          ['7', 'Estrategia con Data Warehouse, Data Lake o virtualización; mecanismos de federación, sincronización o data sharing; justificación técnica', 'Arquitecturas, métodos de federación y elección'],
          ['8', 'Agregación y transformaciones; clustering y clasificación supervisada; cómo la calidad y la integración influyen en el desempeño', 'Laboratorio de agregación, preparación sin fuga, árbol y K-Means']
        ]),
        callout('warning', "Lo que esta clase no hace", "No resuelve la actividad: el caso del operador de telecomunicaciones es didáctico y tu trabajo usa tu dataset público y una fuente adicional que eliges. Tampoco añade criterios a la rúbrica ni reproduce preguntas del cuestionario final (20 a 22 de enero de 2027, calendario del curso). El paso 9 (IA o Blockchain) se trabaja en la Clase 05.")
      ],
      aplicacion: [
        h("Preguntas para orientar tu trabajo"),
        list([
          "**Paso 6:** ¿cuál es el grano de cada fuente? ¿qué clave usas y cuál es la cardinalidad esperada y observada? ¿cuántas filas esperas y cuántas obtienes? ¿qué hiciste con claves nulas, duplicados y huérfanos? ¿cómo reconcilias sumas?",
          "**Paso 7:** ¿qué criterios (frescura, variedad, historia, seguridad) justifican tu elección? ¿qué límite aceptas y cómo lo controlas? ¿qué mecanismo usas para compartir, intercambiar o sincronizar y cuál es tu fuente de verdad?",
          "**Paso 8:** ¿qué agregación es significativa y cuál es su denominador? ¿qué variables derivas y con qué fecha de corte? ¿cómo evitas la fuga (partición, escalado)? ¿por qué tu K o tu profundidad? ¿cómo interpretas métricas o grupos sin afirmar causas?",
          "**Calidad e integración:** ¿cómo cambiaron tus resultados al tratar (o no) los duplicados, los faltantes y los conflictos entre fuentes?"
        ]),
        callout('tip', "Comprobación antes de entregar", "Para cada cifra de tu trabajo, ¿puedes decir de qué filas sale, con qué grano y con qué reconciliación? Si no, todavía no es defendible. Los aspectos formales (documento, notebook ejecutado, conjunto de datos, carpeta pública, APA 7) están en la Actividad 2.1, pp. 3–5.")
      ],
      repaso: [
        q("Tu tabla integrada tiene más filas que la tabla principal. ¿Qué revisas primero?", "La cardinalidad de la unión: si la clave se repite en el lado «muchos» (esperado en 1:N) o si hay duplicados inesperados de clave (un 1:1 que era N:1). Compara filas esperadas con obtenidas y reconcilia sumas antes de seguir; si hay expansión, agrega primero cada tabla al grano de análisis."),
        q("¿Qué elementos debe tener la justificación técnica de una estrategia de almacenamiento y federación?", "El contexto y los criterios (frescura, variedad, historia, seguridad, consumidores), la opción elegida y las alternativas descartadas, el límite que se acepta y cómo se controla, y los mecanismos de compartir, intercambiar o sincronizar con su fuente de verdad. No basta con nombrar una tecnología."),
        refs([
          "Actividad 2.1, p. 4 (pasos 6 a 8) y pp. 3–5 (pasos previos y requisitos técnicos)",
          "Ruta de aprendizaje general, pp. 8–9 y 11 (ponderación y rúbrica)",
          "Calendario del curso (curso.js): entrega 19 de enero de 2027; cuestionario final 20 a 22 de enero de 2027"
        ])
      ]
    }
  },

  'cierre': {
    kind: 'academic',
    context: "Cierre de la Clase 04: cómo se encadenan integrar con claves y cardinalidad conocidas, elegir una arquitectura según el escenario, modelar con grano declarado y preparar variables sin fuga para clasificar y agrupar.",
    concepts: ['integracion-datos', 'cardinalidad-relacion', 'esquema-estrella', 'fuga-informacion', 'k-means', 'arbol-decision'],
    guide: { section: G.g9 },
    sections: {
      fundamentos: [
        table("Ideas centrales y la cifra que las ilustra", ['Idea', 'Cifra del caso'], [
          ['La cardinalidad determina las filas', 'Clientes (4) y facturas (6): INNER 5, LEFT 6, RIGHT 6, FULL 7, CROSS 24'],
          ['La expansión duplica sumas', 'Facturas con promociones: 505 600 antes y 805 500 después'],
          ['Las claves nulas dependen de la herramienta', 'INNER con claves nulas: 1 fila en SQL y 2 en pandas'],
          ['Integrar es decidir y registrar', '13 facturas válidas, F14 rechazada, F13 pendiente; 6 tickets asignados; 10 clientes y suma 1 406 800'],
          ['El grano manda sobre la agregación', 'Hogar: 457 300 correcto y 640 900 con el grano mal unido'],
          ['El promedio usa los valores presentes', 'Hogar: 457 300 / 7 = 65 328,57, no / 8'],
          ['La inercia no crece entre iteraciones', 'K = 3: 2,206764 → 0,881407'],
          ['Gini y umbral', 'Raíz 0,489796; `tickets_6m ≤ 4` deja 0,285714'],
          ['Métricas en prueba', 'Accuracy 83,3 %, precision 77,8 %, recall 100 %']
        ]),
        callout('tip', "Para llevarse", "Antes de unir, declara el grano y la cardinalidad; después de unir, reconcilia filas y sumas; antes de modelar, particiona; y nunca interpretes una cifra sin su denominador y su base de comparación.")
      ],
      aplicacion: [
        p("Una forma práctica de cerrar la sesión es repasar el recorrido completo con una sola pregunta por etapa. Al integrar: ¿qué clave une las fuentes, qué cardinalidad se espera y qué registros quedan rechazados, pendientes o en conflicto? Al elegir arquitectura: ¿el escenario exige consolidar, federar o virtualizar, y qué controles de gobierno acompañan esa decisión? Al modelar y agregar: ¿cuál es el grano del hecho y qué medidas se pueden sumar sin duplicarse? Al preparar el modelo: ¿la partición se hizo antes de ajustar escalados y codificaciones, y las métricas se informan por separado para entrenamiento y prueba?"),
        p("Cada respuesta deja una evidencia verificable: un conteo de filas antes y después de unir, una suma que cuadra con la fuente, un registro de decisiones, una semilla fija. Esas evidencias son las que sostienen la interpretación del clustering y de la clasificación: si la tabla integrada duplicó filas o perdió registros, los grupos y las métricas describen el error de integración y no el comportamiento de los clientes."),
        list([
          "Recorre el laboratorio de integración con tu propio conjunto y registra las decisiones.",
          "Prepara la justificación de la estrategia (paso 7) con los criterios de la clase.",
          "Para la Clase 05: calidad para aprendizaje automático, tecnologías emergentes y auditoría."
        ])
      ],
      repaso: [
        q("Resume en dos frases por qué un JOIN correcto no garantiza una agregación correcta.", "Un JOIN correcto puede repetir filas de un lado según la cardinalidad, y sumar o promediar después multiplica los valores. Hay que llevar cada tabla al grano de la consulta, validar la cardinalidad y reconciliar sumas."),
        q("¿Por qué una métrica de prueba alta no basta para confiar en un modelo entrenado con una tabla mal integrada?", "Porque la métrica solo mide la concordancia con las etiquetas de esa tabla: si la integración duplicó filas, asignó tickets a la persona equivocada o dejó fuera registros, el modelo aprende y se evalúa sobre esos mismos errores. La calidad y la integración condicionan lo que la métrica puede afirmar."),
        refs([
          "«Adquisición, gestión y gobernanza de datos», pp. 60–70 (integración, fusión, agregación, federación y datos maestros)",
          "Elaboración didáctica: cifras del caso sintético de la Clase 04"
        ])
      ]
    }
  },

  'recursos': {
    kind: 'administrative',
    context: "Cómo usar la guía de repaso y apoyo, el notebook de integración y analítica, los recursos complementarios y la documentación oficial de pandas, SQLite y scikit-learn.",
    concepts: ['integracion-datos'],
    guide: { section: G.g9 },
    sections: {
      fundamentos: [
        table("Materiales de la clase y su uso", ['Recurso', 'Para qué sirve', 'Cómo usarlo'], [
          ['Guía de repaso y apoyo (PDF)', 'Profundiza integración, joins, arquitecturas, modelado, agregación, variables, clasificación y clustering, con código verificado y ejercicios', 'Estudiar un tema completo o repasar antes de la actividad'],
          ['Notebook de integración y analítica', 'Laboratorio en Python, pandas y scikit-learn con las tres fuentes sintéticas, K-Means y el árbol con semilla fija', 'Ejecutar las celdas en orden e interpretar cada salida; en Google Colab hace falta cuenta de Google'],
          ['Recursos complementarios de la Clase 04', 'Orientaciones para los pasos 6 a 8, puente hacia la Clase 05 y documentación', 'Consultar cuando necesites una orientación puntual'],
          ['pandas: merge, join y concat', 'Uniones por clave y apilado; parámetros how, validate e indicator', 'Antes de unir tablas'],
          ['pandas: Group by', 'Agregaciones por grupo', 'Al agregar'],
          ['SQLite: SELECT y JOIN', 'Sintaxis de joins, GROUP BY y agregaciones', 'Al escribir consultas'],
          ['scikit-learn: K-Means y árboles', 'Algoritmo, inercia, escala, CART y Gini', 'Al aplicar clustering o clasificación']
        ])
      ],
      aplicacion: [
        list([
          "**Antes de la actividad:** ejecuta el notebook y comprueba que obtienes las cifras de la clase (por ejemplo 10 clientes y suma 1 406 800), y luego aplica el procedimiento a tu conjunto.",
          "**Recursos externos:** verifica que el enlace siga disponible; la documentación oficial no sustituye la lectura del libro «Adquisición, gestión y gobernanza de datos».",
          "**Privacidad:** los datos de la clase son sintéticos; no subas datos personales reales a servicios externos."
        ]),
        callout('tip', "Orden de uso sugerido", "Primero la guía para el concepto, luego el notebook para practicar y por último la documentación oficial para resolver dudas de sintaxis.")
      ]
    }
  },

  'contingencia-granularidad': {
    kind: 'academic',
    context: "Cuando se unen dos tablas de grano distinto por una clave compartida y luego se suma una medida, la medida se repite. Esta diapositiva de contingencia muestra el error con el caso (Hogar 640 900 en lugar de 457 300), cómo detectarlo y cómo corregirlo agregando primero.",
    concepts: ['grano-hecho', 'granularidad', 'expansion-filas', 'duplicacion-metricas', 'agregacion-datos', 'cardinalidad-relacion', 'tabla-hechos'],
    guide: { section: G.g10 },
    sections: {
      fundamentos: [
        h("El error"),
        p("La tabla de facturas tiene grano **factura** (13 filas válidas) y la de tickets asignados, grano **ticket** (6 filas). Si se unen por cliente con LEFT JOIN, un cliente con 3 tickets repite sus facturas 3 veces: la relación es N:M entre hechos. El resultado tiene 17 filas y la suma de `valor` por segmento deja de ser correcta."),
        table("Suma de `valor` por segmento", ['Segmento', 'Correcta (grano factura)', 'Tras unir con tickets (LEFT)', 'Diferencia'], [
          ['Empresa', '949 500', '949 500', '0'],
          ['Hogar', '457 300', '640 900', '+183 600'],
          ['Total', '1 406 800', '1 590 400', '+183 600']
        ]),
        p("Empresa no cambia porque sus clientes con facturas (C02, C05, C08, C10) tienen a lo sumo un ticket; el único cliente con varios tickets es C01 (Hogar, 3 tickets, 2 facturas de 45 900): sus dos facturas pasan de aparecer 2 veces a 6, con +183 600 = 4 × 45 900. Con INNER (solo clientes con tickets) la suma de Hogar sería 515 100 (+57 800) y la de Empresa 379 800 (−569 700): se pierde y se duplica a la vez."),
        callout('warning', "Es el mismo problema de la cardinalidad", "Los dos lados tienen varias filas por cliente (N:M). La regla de la clase aplica: llevar cada tabla al grano de la consulta antes de unirla.")
      ],
      aplicacion: [
        code('grano_py', "Reproduce el error (17 filas, suma 1 590 400 y Hogar 640 900), muestra que `validate='many_to_one'` lo detecta con un error y corrige llevando los tickets al grano cliente antes de unir (13 filas, suma 1 406 800, Hogar 457 300)."),
        h("Controles"),
        list([
          "**Declarar el grano** de cada tabla antes de unirla.",
          "**Validar la cardinalidad** con `validate=` o contando filas por clave.",
          "**Reconciliar la suma** con el total del origen antes y después de unir.",
          "**Agregar antes de unir** cuando las tablas tengan grano distinto."
        ])
      ],
      repaso: [
        q("Hogar pasa de 457 300 a 640 900 al unir con tickets. ¿De dónde sale la diferencia de 183 600?", "De C01: tiene dos facturas de 45 900 y tres tickets; tras el LEFT JOIN cada factura aparece 3 veces en lugar de 1, así que el valor suma 2 × 3 × 45 900 = 275 400 en vez de 91 800, es decir, +183 600. Los demás clientes de Hogar tienen a lo sumo un ticket."),
        q("¿Cómo corregirías la consulta para obtener `valor` por segmento junto con el número de tickets?", "Agrupando primero los tickets por cliente (una fila por cliente con `n_tickets`) y uniendo ese resultado a las facturas con una relación muchos a uno; después se suma `valor` por segmento. La suma debe coincidir con la de las facturas (457 300 y 949 500)."),
        refs([
          "Profundización: Kimball & Ross (2013), grano en el modelado dimensional",
          "Elaboración didáctica: error de granularidad del caso (tests/fixtures/c04/expected.json)"
        ])
      ]
    }
  },

  'contingencia-accuracy': {
    kind: 'academic',
    context: "La palabra Accuracy tiene dos sentidos en el curso: la dimensión de calidad de datos del libro (Clase 03) y la métrica de clasificación. Además, un accuracy alto puede ser engañoso si una clase domina. Esta contingencia los separa y compara el árbol con un clasificador trivial.",
    concepts: ['accuracy-clasificacion', 'precision-clasificacion', 'recall-clasificacion', 'exactitud-datos', 'matriz-confusion', 'calidad-datos'],
    guide: { section: G.g10 },
    sections: {
      fundamentos: [
        table("Dos sentidos de Accuracy", ['Aspecto', 'Precisión (Accuracy) de calidad de datos', 'Accuracy de clasificación'], [
          ['Dónde aparece', '«Adquisición, gestión y gobernanza de datos», Clase 03', 'Evaluación de modelos de clasificación (profundización)'],
          ['Qué mide', 'Qué tan cerca está un dato de la realidad', 'Proporción de predicciones correctas: (VP + VN) / n'],
          ['Objeto evaluado', 'Los datos', 'Un modelo y su partición de prueba'],
          ['Ejemplo', 'Un correo que coincide con la fuente de referencia', '83,3 % en prueba del caso']
        ]),
        p("De manera análoga, la **Precision** de clasificación (VP / (VP + FP)) no es la precisión de una medida (repetibilidad o cifras significativas). Esta separación es una decisión didáctica de la clase para evitar confusiones entre la Clase 03 y la 04."),
        h("Un accuracy alto no basta"),
        p("En la prueba, 7 de 12 clientes abandonan (58,3 %). Un clasificador trivial que **siempre** prediga abandono acierta esos 7 y falla 5: accuracy 58,3 %, precision 58,3 %, recall 100 %. El árbol alcanza 83,3 %, 77,8 % y 100 %: mejora la accuracy en 25 puntos y la precision en 19,5. Sin esta comparación, 83,3 % no dice si el modelo aporta algo; con clases muy desbalanceadas (por ejemplo, 95 % de una clase) el modelo trivial obtendría un accuracy alto sin detectar nada.")
      ],
      aplicacion: [
        code('baseline_py', "Compara con `DummyClassifier`: la proporción de abandono es 0,571 en entrenamiento y 0,583 en prueba, y el clasificador trivial obtiene 0,583 de accuracy y de precision y 1,0 de recall. El árbol obtiene 0,833, 0,778 y 1,0."),
        list([
          "**Siempre reporta una base de comparación** (clase mayoritaria o regla simple).",
          "**Acompaña el accuracy con la matriz**, precision y recall.",
          "**Nombra la métrica completa** («accuracy de clasificación» o «precisión (Accuracy) de calidad») para no mezclar conceptos."
        ]),
        callout('warning', "Límite", "Con 12 clientes de prueba las diferencias entre modelos son poco fiables: un cliente cambia 8,3 puntos de accuracy.")
      ],
      repaso: [
        q("¿Qué accuracy tiene un clasificador que siempre predice abandono en la prueba del caso y por qué importa?", "58,3 % (7 de 12). Importa porque es la base de comparación: el árbol (83,3 %) debe mejorar esa base para aportar valor; un accuracy aislado no dice si el modelo es bueno."),
        q("Un informe de calidad dice «precisión (Accuracy) del 100 %». ¿Es lo mismo que un modelo con accuracy de 100 %?", "No. El primero indica que los datos verificables coinciden con una referencia de la realidad (dimensión de calidad); el segundo, que un modelo clasificó bien todos los casos de una partición de prueba. Son conceptos y objetos distintos."),
        refs([
          "«Adquisición, gestión y gobernanza de datos» (Clase 03): precisión (Accuracy) como dimensión de calidad",
          "Profundización: documentación oficial de scikit-learn (métricas de clasificación y DummyClassifier)",
          "Elaboración didáctica: comparación con la clase mayoritaria en el caso"
        ])
      ]
    }
  }
};
