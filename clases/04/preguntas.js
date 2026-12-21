/* Clase 04 · banco de preguntas formativas (no evaluativas). Contrato: docs/fases/02/contratos.md §2.4.
   Escenario sintético: operador ficticio de telecomunicaciones (CRM, ERP, soporte, planes y promociones; tests/fixtures/c04). Las cifras provienen de expected.json.
   No reproducen el cuestionario final oficial ni resuelven la Actividad 2.1; las dos preguntas del tema «actividad» son orientación sin criterios de rúbrica.
   Lakehouse, modelado dimensional, federación y los métodos de intercambio son profundización; las simulaciones son pedagógicas y no afirman costos ni latencias universales. */
AcademicRegistry.define('04', { questions: [
  {
    "id": "c04-conexion-01",
    "topic": "conexion",
    "slide": "introduccion",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "La Clase 03 midió la calidad de un lote. En la Clase 04 se combinan varias fuentes. ¿Qué pregunta nueva aparece al combinarlas?",
    "options": [
      {
        "text": "¿Cuál es el color de gráfico más adecuado para presentar la tabla final a la dirección del área comercial?",
        "feedback": "La presentación visual llega después; antes hay que decidir si las filas se pueden combinar."
      },
      {
        "text": "¿Representan las filas de cada fuente a la misma entidad y a qué grano pueden combinarse sin deformar los datos?",
        "feedback": "Correcto: integrar exige identificar la misma entidad en fuentes distintas y fijar el grano de la tabla resultante."
      },
      {
        "text": "¿Cómo se eliminan las reglas de calidad de cada fuente para que encajen entre sí y no generen ningún rechazo?",
        "feedback": "Las reglas de calidad no se eliminan: se aplican a cada fuente y a la tabla integrada."
      },
      {
        "text": "¿Qué lenguaje de programación debe usarse, si la integración depende solo de la herramienta que ya conoce el equipo?",
        "feedback": "La herramienta no resuelve por sí sola la identidad de la entidad ni el grano."
      }
    ],
    "answer": 1,
    "justification": "La integración introduce preguntas que una sola tabla no plantea: qué entidad representa cada fila, qué clave la identifica en cada fuente y a qué grano queda la tabla resultante. («Adquisición, gestión y gobernanza de datos», pp. 66–70; elaboración didáctica sobre el caso sintético.)",
    "concept": "integracion-datos"
  },
  {
    "id": "c04-conexion-02",
    "topic": "conexion",
    "slide": "puente-clases",
    "difficulty": "intermedia",
    "type": "aplicacion",
    "prompt": "En el ERP, la factura F13 trae un cliente 11 que no existe en el CRM y la factura F14 no trae cliente. ¿Qué problema de la Clase 03 reaparece al integrar?",
    "options": [
      {
        "text": "Unicidad: ambas facturas están duplicadas y se resuelven conservando únicamente la más reciente de ellas",
        "feedback": "No hay evidencia de duplicado: el problema es la clave, no la repetición."
      },
      {
        "text": "Actualidad: ambas facturas son demasiado antiguas y deben archivarse sin revisión alguna",
        "feedback": "La fecha no es el problema planteado; lo es la referencia al cliente."
      },
      {
        "text": "Ninguno: un JOIN corrige las referencias rotas y asigna el cliente más probable a cada una",
        "feedback": "Un JOIN no repara referencias: las deja sin pareja o las descarta según el tipo."
      },
      {
        "text": "Integridad referencial: F13 es un huérfano por referenciar un cliente inexistente y F14 carece de clave",
        "feedback": "Correcto: F13 apunta a un cliente que no existe (huérfano) y F14 carece de la clave necesaria para unirse."
      }
    ],
    "answer": 3,
    "justification": "La integridad referencial exige que una clave foránea apunte a una clave primaria existente. F13 (cliente 11) es un huérfano y F14 (clave nula) no puede unirse. En el laboratorio se rechaza F14 y F13 queda pendiente; quedan 13 facturas válidas de 15.",
    "concept": "registro-huerfano"
  },
  {
    "id": "c04-conexion-03",
    "topic": "conexion",
    "slide": "puente-clases",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "Un equipo quiere unir CRM y ERP «de inmediato porque cada fuente ya se validó por separado». ¿Qué falta?",
    "options": [
      {
        "text": "Verificar que la clave exista y sea comparable entre fuentes, y que la cardinalidad sea la esperada",
        "feedback": "Correcto: validar cada fuente no garantiza que las claves sean compatibles entre ellas."
      },
      {
        "text": "Nada: dos fuentes validadas siempre producen una tabla integrada válida, completa y sin duplicados",
        "feedback": "La validez de cada fuente no implica compatibilidad entre ellas."
      },
      {
        "text": "Aumentar el número de columnas de la tabla para compensar los registros que no lleguen a coincidir luego",
        "feedback": "Más columnas no resuelven claves incompatibles ni cardinalidad inesperada."
      },
      {
        "text": "Cargar ambas fuentes en un data lake, porque así las claves se alinean por sí solas",
        "feedback": "El lugar de almacenamiento no alinea claves por sí mismo."
      }
    ],
    "answer": 0,
    "justification": "Validar cada fuente es necesario pero no suficiente: la integración introduce riesgos nuevos (claves con tipos distintos, entidades que no coinciden, cardinalidades que multiplican filas) que se revisan antes de unir.",
    "concept": "clave-integracion"
  },
  {
    "id": "c04-integracion-01",
    "topic": "integracion",
    "slide": "integracion-federacion",
    "difficulty": "basica",
    "type": "arquitectura",
    "prompt": "Un auditor exige que los datos permanezcan en el sistema de origen y solo se consulten desde allí. ¿Qué enfoque de integración encaja con esa condición?",
    "options": [
      {
        "text": "Consolidación: copiar todo a un repositorio central y borrar después los sistemas de origen para evitar duplicados",
        "feedback": "Consolidar copia los datos; borrar los orígenes contradice la exigencia del auditor."
      },
      {
        "text": "Un JOIN cruzado entre todas las tablas, ya que genera todas las combinaciones posibles",
        "feedback": "El JOIN cruzado multiplica filas y no define dónde residen los datos."
      },
      {
        "text": "Federación o virtualización: la consulta se resuelve en el origen sin copiar los datos a un repositorio",
        "feedback": "Correcto: la federación consulta las fuentes donde están, sin consolidarlas."
      },
      {
        "text": "Una unión vertical de los extractos, para tener un único archivo de trabajo común",
        "feedback": "Apilar extractos crea una copia nueva fuera del origen."
      }
    ],
    "answer": 2,
    "justification": "Consolidar mueve o copia datos a un repositorio; federar y virtualizar dejan los datos en origen y resuelven la consulta en el momento. Es una decisión de gobierno y de arquitectura, no de herramienta. («Adquisición, gestión y gobernanza de datos», pp. 60–61.)",
    "concept": "federacion-datos"
  },
  {
    "id": "c04-integracion-02",
    "topic": "integracion",
    "slide": "integracion-federacion",
    "difficulty": "intermedia",
    "type": "arquitectura",
    "prompt": "Un área necesita historia estable, transformaciones ya aplicadas y respuesta predecible para reportes mensuales. ¿Qué enfoque favorece esas necesidades?",
    "options": [
      {
        "text": "Federar siempre, porque la consulta en vivo garantiza obtener la misma respuesta que se obtuvo ayer mismo",
        "feedback": "La federación depende de la disponibilidad y del estado actual de cada origen."
      },
      {
        "text": "Compartir una copia de la hoja de cálculo por correo y reconciliarla de manera manual",
        "feedback": "Es frágil, sin trazabilidad y multiplica las versiones."
      },
      {
        "text": "Consolidar en un repositorio propio donde los datos se transforman y se conservan versionados",
        "feedback": "Correcto: la consolidación permite fijar transformaciones, historia y desempeño propio."
      },
      {
        "text": "No integrar: cada reporte debería consultar un único sistema operativo directamente",
        "feedback": "Obliga a reportes aislados y a cargar sistemas transaccionales con consultas analíticas."
      }
    ],
    "answer": 2,
    "justification": "La consolidación en un repositorio analítico facilita historia, transformaciones fijas y desempeño estable; la federación prioriza frescura y evita copias. No hay una opción universalmente superior: depende del escenario. (Elaboración didáctica.)",
    "concept": "consolidacion-datos"
  },
  {
    "id": "c04-integracion-03",
    "topic": "integracion",
    "slide": "compatibilidad-linaje",
    "difficulty": "intermedia",
    "type": "caso",
    "prompt": "El CRM guarda el cliente como texto («C01») y el ERP como entero (1). ¿Qué tipo de compatibilidad falla y qué se hace?",
    "options": [
      {
        "text": "Falla la de esquema; se define un mapeo de columnas con una conversión explícita y documentada",
        "feedback": "Correcto: el esquema no coincide en tipo; se documenta el mapeo y se valida el resultado."
      },
      {
        "text": "Falla la semántica; basta con renombrar la columna del ERP para que ambas coincidan siempre",
        "feedback": "Renombrar no cambia el tipo ni confirma que el entero represente al mismo cliente."
      },
      {
        "text": "No falla nada: el motor compara texto y entero sin conversión alguna y siempre acierta en todos los casos",
        "feedback": "Comparar tipos distintos puede no coincidir o producir resultados inesperados."
      },
      {
        "text": "Falla la unicidad; se elimina la columna del ERP y se conserva solo la del CRM por completo",
        "feedback": "Eliminar la columna pierde información y no resuelve la compatibilidad."
      }
    ],
    "answer": 0,
    "justification": "La compatibilidad de esquema compara tipos, nombres y formatos; el mapeo de columnas deja explícito cómo cada campo de origen se convierte en el destino. En el caso, el ERP expresa el cliente como entero y se transforma al formato del CRM (C01).",
    "concept": "compatibilidad-esquema"
  },
  {
    "id": "c04-integracion-04",
    "topic": "integracion",
    "slide": "compatibilidad-linaje",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "Dos fuentes tienen una columna «valor» numérica del mismo tipo, pero una está en pesos y la otra en miles de pesos. ¿Qué problema hay y por qué es difícil de detectar?",
    "options": [
      {
        "text": "Incompatibilidad de esquema, porque los tipos difieren entre sí y el motor lo avisará de inmediato al cargar",
        "feedback": "Los tipos coinciden: el motor no avisará nada."
      },
      {
        "text": "Duplicación de métricas, porque la misma factura aparece dos veces dentro de la suma",
        "feedback": "No hay filas repetidas: hay unidades distintas."
      },
      {
        "text": "Ninguno, porque una columna numérica siempre tiene el mismo significado en cualquier fuente",
        "feedback": "El significado depende de la unidad, el contexto y la definición de negocio."
      },
      {
        "text": "Incompatibilidad semántica: los tipos coinciden y no hay error, pero las magnitudes no son comparables",
        "feedback": "Correcto: el esquema es compatible y la semántica no; por eso no genera errores técnicos."
      }
    ],
    "answer": 3,
    "justification": "La compatibilidad semántica trata del significado (unidad, definición, moneda, periodo). Se descubre con diccionario de datos y revisión, no con errores del motor, porque los tipos coinciden. («Adquisición, gestión y gobernanza de datos», pp. 66–70; elaboración didáctica.)",
    "concept": "compatibilidad-semantica"
  },
  {
    "id": "c04-integracion-05",
    "topic": "integracion",
    "slide": "compatibilidad-linaje",
    "difficulty": "intermedia",
    "type": "caso",
    "prompt": "Al integrar se conservan los originales y se registran rechazos y pendientes: 13 facturas válidas de 15, F14 rechazada y F13 pendiente. ¿Para qué sirve ese registro?",
    "options": [
      {
        "text": "Para borrar los originales después, pues una vez integrado el resultado ya no se necesitan",
        "feedback": "Conservar los originales es precisamente lo que permite reconstruir."
      },
      {
        "text": "Para trazar de dónde viene cada fila y qué se descartó, de modo que el resultado sea reconstruible",
        "feedback": "Correcto: el linaje y la trazabilidad permiten explicar cada fila y reconstruir el resultado."
      },
      {
        "text": "Para que el resultado parezca más completo, ya que las filas rechazadas cuentan también como filas válidas",
        "feedback": "Las filas rechazadas no son válidas: se informan por separado."
      },
      {
        "text": "Para reducir el tamaño del lote, porque guardar los rechazos ocupa menos espacio",
        "feedback": "El objetivo no es el espacio sino la explicabilidad y el control."
      }
    ],
    "answer": 1,
    "justification": "El linaje registra el origen y las transformaciones; la trazabilidad permite seguir una fila del resultado hasta su fuente. Informar 13 válidas, 1 rechazada y 1 pendiente evita ocultar pérdidas y facilita auditar. («Adquisición, gestión y gobernanza de datos», pp. 66–70.)",
    "concept": "linaje"
  },
  {
    "id": "c04-joins-01",
    "topic": "joins",
    "slide": "fusion-joins",
    "difficulty": "basica",
    "type": "resultados",
    "prompt": "Tabla clientes (C01, C02, C03, C09) y tabla facturas (dos de C01, dos de C02, una de C03 y F13 de C11), unidas por cliente. Con INNER JOIN, ¿cuántas filas resultan?",
    "options": [
      {
        "text": "4 filas, una por cada cliente, porque la tabla izquierda tiene 4 filas y se conserva una fila por cada una",
        "feedback": "El INNER JOIN no devuelve una fila por cliente: devuelve una por pareja coincidente."
      },
      {
        "text": "6 filas, porque incluye la factura sin cliente y también el cliente que no tiene ninguna factura",
        "feedback": "Eso corresponde a un LEFT o RIGHT JOIN, no a un INNER JOIN."
      },
      {
        "text": "24 filas, porque combina cada cliente con cada factura disponible",
        "feedback": "Eso es el producto cartesiano (CROSS JOIN), no una unión por clave."
      },
      {
        "text": "5 filas: C01 aporta 2, C02 aporta 2 y C03 aporta 1; C09 y la factura de C11 no tienen pareja",
        "feedback": "Correcto: el INNER JOIN solo conserva las coincidencias."
      }
    ],
    "answer": 3,
    "justification": "Coinciden C01 (2 facturas), C02 (2) y C03 (1): 5 filas. C09 no tiene facturas y F13 apunta a C11, que no existe en la tabla de clientes. Cifra de tests/fixtures/c04/expected.json (uno_a_muchos, inner).",
    "concept": "inner-join"
  },
  {
    "id": "c04-joins-02",
    "topic": "joins",
    "slide": "fusion-joins",
    "difficulty": "intermedia",
    "type": "resultados",
    "prompt": "Tabla clientes (C01, C02, C03, C09) y tabla facturas (dos de C01, dos de C02, una de C03 y F13 de C11), unidas por cliente. Con LEFT JOIN desde clientes, ¿qué ocurre con C09?",
    "options": [
      {
        "text": "Desaparece, porque no tiene facturas y el LEFT JOIN solo conserva las filas que tienen coincidencia",
        "feedback": "Eso describiría un INNER JOIN."
      },
      {
        "text": "Aparece en una fila con las columnas de factura vacías (NULL); en total resultan 6 filas",
        "feedback": "Correcto: el LEFT JOIN conserva todos los clientes y deja NULL donde no hay factura."
      },
      {
        "text": "Aparece 6 veces, una por cada factura de la tabla derecha del escenario",
        "feedback": "Se repite solo cuando hay varias coincidencias; C09 no tiene ninguna."
      },
      {
        "text": "Aparece asociado a la factura de C11, porque el motor empareja la más cercana",
        "feedback": "El motor nunca empareja claves distintas por proximidad."
      }
    ],
    "answer": 1,
    "justification": "LEFT JOIN conserva todas las filas de la tabla izquierda: 5 coincidencias más C09 con NULL = 6 filas. La factura F13 (C11) queda fuera porque la tabla derecha solo se conserva íntegra en RIGHT o FULL.",
    "concept": "left-join"
  },
  {
    "id": "c04-joins-03",
    "topic": "joins",
    "slide": "fusion-joins",
    "difficulty": "intermedia",
    "type": "caso",
    "prompt": "Se quiere listar las facturas cuyo cliente no existe en la tabla de clientes. ¿Qué consulta lo logra?",
    "options": [
      {
        "text": "Un INNER JOIN entre ambas tablas, que expone justamente las filas que no tienen pareja",
        "feedback": "El INNER JOIN excluye esas filas, no las expone."
      },
      {
        "text": "Un CROSS JOIN, que genera todas las combinaciones y permite detectarlas luego",
        "feedback": "Genera combinaciones, no pareja por clave, y multiplica filas."
      },
      {
        "text": "Un LEFT JOIN desde facturas hacia clientes, filtrando donde el cliente resulta NULL",
        "feedback": "Correcto: las facturas sin pareja quedan con NULL en las columnas del cliente."
      },
      {
        "text": "Una unión vertical de ambas tablas, que apila las facturas debajo de los clientes",
        "feedback": "Apilar no relaciona las filas por clave."
      }
    ],
    "answer": 2,
    "justification": "Detectar huérfanos es un uso clásico de LEFT/RIGHT JOIN con filtro por NULL: F13 (cliente C11) aparece sin cliente. En el caso, el RIGHT JOIN devuelve 6 filas y el FULL 7, con las filas sin pareja de ambos lados.",
    "concept": "right-join"
  },
  {
    "id": "c04-joins-04",
    "topic": "joins",
    "slide": "fusion-joins",
    "difficulty": "intermedia",
    "type": "resultados",
    "prompt": "Un analista cruza (CROSS JOIN) 4 clientes con 6 facturas «para ver qué coincide». ¿Qué obtiene?",
    "options": [
      {
        "text": "24 filas: todas las combinaciones, sin condición de clave y casi ninguna es una relación real",
        "feedback": "Correcto: 4 × 6 = 24 filas, y la mayoría de las parejas no son coincidencias."
      },
      {
        "text": "5 filas, porque el cruce detecta automáticamente las coincidencias entre las claves de ambas tablas",
        "feedback": "El cruce no usa claves: no detecta nada."
      },
      {
        "text": "6 filas, porque conserva las facturas y descarta los clientes sin pareja alguna",
        "feedback": "Eso no corresponde al CROSS JOIN."
      },
      {
        "text": "7 filas, porque agrega las filas sin pareja de ambos lados y las cuenta una sola vez en la unión",
        "feedback": "Esa cifra corresponde a un FULL OUTER JOIN."
      }
    ],
    "answer": 0,
    "justification": "El producto cartesiano devuelve filas_izq × filas_der = 24 y la suma de valor de la tabla derecha se infla de 597 400 a 2 389 600. Su uso es excepcional (por ejemplo, generar combinaciones deliberadas).",
    "concept": "cross-join"
  },
  {
    "id": "c04-joins-05",
    "topic": "joins",
    "slide": "cardinalidad",
    "difficulty": "intermedia",
    "type": "resultados",
    "prompt": "La suma de valor de la tabla de facturas es 597 400 antes de unir y 551 500 después del INNER JOIN con clientes. ¿Qué explica la diferencia de 45 900?",
    "options": [
      {
        "text": "Se descartó la factura F13, cuyo cliente C11 no existe en la tabla izquierda",
        "feedback": "Correcto: el INNER JOIN excluye las filas sin pareja y con ellas su valor."
      },
      {
        "text": "El INNER JOIN redondea cada valor hacia abajo para evitar los decimales",
        "feedback": "No hay redondeo: la diferencia equivale exactamente a una factura."
      },
      {
        "text": "Se duplicó la factura de C01 al unir, lo que restó valor en el total final",
        "feedback": "La duplicación aumenta la suma, no la reduce."
      },
      {
        "text": "El motor eliminó las facturas de menor valor para ahorrar memoria de trabajo",
        "feedback": "Ningún motor descarta filas por su valor."
      }
    ],
    "answer": 0,
    "justification": "F13 (cliente C11) vale 45 900 y no tiene cliente: 597 400 − 45 900 = 551 500. Perder filas sin avisar cambia las métricas; por eso se comparan filas y suma antes y después de unir.",
    "concept": "cardinalidad-relacion"
  },
  {
    "id": "c04-joins-06",
    "topic": "joins",
    "slide": "cardinalidad",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "Se unen 4 facturas con 3 promociones por plan (P3 tiene dos promociones). La suma de valor pasa de 505 600 a 805 500 tras el INNER JOIN. ¿Qué ocurrió y cómo se previene?",
    "options": [
      {
        "text": "Aumentaron los precios de lista del plan P3; se previene congelando la tabla de planes antes de cada corte",
        "feedback": "Los precios no cambiaron: aumentaron las filas."
      },
      {
        "text": "El motor sumó las promociones al valor de cada factura; se previene usando LEFT JOIN en todas las uniones",
        "feedback": "LEFT JOIN no evita la expansión de filas en una relación N:M."
      },
      {
        "text": "Cada factura de P3 se repitió por promoción; se previene verificando la cardinalidad y el grano antes de sumar",
        "feedback": "Correcto: en una relación N:M las filas se expanden y las métricas se duplican."
      },
      {
        "text": "Es un error de redondeo en la suma; se previene exportando los datos a una hoja de cálculo para revisarlos",
        "feedback": "No es redondeo: es una repetición de filas."
      }
    ],
    "answer": 2,
    "justification": "Las facturas F03 y F04 (189 900 cada una) se repiten dos veces por las promociones PR2 y PR3: 45 900 + 4 × 189 900 = 805 500, y F05 (P2, sin promoción) desaparece del INNER. Es expansión de filas con duplicación de métricas. Cifras de expected.json (muchos_a_muchos).",
    "concept": "duplicacion-metricas"
  },
  {
    "id": "c04-joins-07",
    "topic": "joins",
    "slide": "union-vs-join",
    "difficulty": "basica",
    "type": "aplicacion",
    "prompt": "Se tienen dos extractos de facturas, octubre y noviembre, con las mismas columnas, y un tercer archivo de clientes. ¿Qué operación corresponde a cada caso?",
    "options": [
      {
        "text": "Unir por clave los extractos y apilar los clientes, para cruzar las columnas",
        "feedback": "Se invierten las operaciones: los extractos comparten estructura y no hay clave que los relacione."
      },
      {
        "text": "Apilar los extractos (unión vertical) y unir los clientes por clave (JOIN)",
        "feedback": "Correcto: apilar suma filas con la misma estructura; unir agrega columnas por clave."
      },
      {
        "text": "Aplicar CROSS JOIN a todos, porque así ninguna fila se pierde en el proceso",
        "feedback": "CROSS JOIN multiplica filas y no representa la relación."
      },
      {
        "text": "Aplicar un JOIN en ambos casos, porque apilar y unir son operaciones sinónimas",
        "feedback": "Son operaciones distintas: una añade filas, la otra columnas por clave."
      }
    ],
    "answer": 1,
    "justification": "La unión vertical (concat o UNION ALL) apila filas con la misma estructura; el JOIN añade columnas relacionando filas por clave. Confundirlas duplica o pierde filas. (Elaboración didáctica.)",
    "concept": "union-vertical"
  },
  {
    "id": "c04-joins-08",
    "topic": "joins",
    "slide": "claves-nulas",
    "difficulty": "intermedia",
    "type": "resultados",
    "prompt": "Facturas (F12→C10, F13→C11, F14→NULL) se unen con tickets (T04→C10, T08→NULL) por cliente. ¿Cuántas filas da el INNER JOIN en SQL y en pandas?",
    "options": [
      {
        "text": "2 en SQL y 1 en pandas, porque SQL trata las dos claves nulas como un mismo valor desconocido",
        "feedback": "Es al revés: SQL no empareja NULL con NULL."
      },
      {
        "text": "0 en ambos, porque una sola clave nula invalida la unión completa de las dos tablas de origen",
        "feedback": "La clave nula solo excluye su propia fila: C10 coincide en ambos, y pandas además empareja NaN con NaN."
      },
      {
        "text": "2 en ambos, porque la clave nula se interpreta como una clave más",
        "feedback": "Solo pandas lo hace; en SQL la comparación NULL = NULL no es verdadera."
      },
      {
        "text": "1 en SQL y 2 en pandas, porque pandas empareja las claves nulas entre sí y SQL no",
        "feedback": "Correcto: en SQL NULL no es igual a NULL; pandas sí empareja NaN con NaN."
      }
    ],
    "answer": 3,
    "justification": "En SQL, NULL = NULL no es verdadero, así que solo coincide C10 (1 fila). pandas.merge empareja NaN/None entre sí: C10 y la pareja F14–T08 (2 filas). expected.json: claves_nulas inner, sql 1 y pandas 2.",
    "concept": "semantica-nulos-join"
  },
  {
    "id": "c04-joins-09",
    "topic": "joins",
    "slide": "claves-nulas",
    "difficulty": "avanzada",
    "type": "codigo",
    "prompt": "El código une facturas y tickets por cliente con una unión completa. ¿Cuántas filas devuelve el equivalente SQL y cuántas imprime pandas?",
    "code": {
      "language": "python",
      "source": "import pandas as pd\nfacturas = pd.DataFrame({'factura': ['F12', 'F13', 'F14'], 'cliente': ['C10', 'C11', None]})\ntickets = pd.DataFrame({'ticket': ['T04', 'T08'], 'cliente': ['C10', None]})\nprint(len(facturas.merge(tickets, on='cliente', how='outer')))\n# Equivalente SQL:\n# SELECT * FROM facturas f FULL OUTER JOIN tickets t ON f.cliente = t.cliente;"
    },
    "options": [
      {
        "text": "3 en SQL y 4 en pandas, porque SQL empareja los nulos para ahorrar filas en la unión completa",
        "feedback": "Es al revés."
      },
      {
        "text": "4 en SQL y 3 en pandas: SQL deja los nulos de cada lado sin pareja y pandas los empareja",
        "feedback": "Correcto: SQL conserva todas las filas sin pareja; pandas empareja los nulos y ahorra una fila."
      },
      {
        "text": "4 en ambos, porque ambas bibliotecas siguen la semántica del estándar SQL",
        "feedback": "pandas no sigue la semántica SQL de NULL."
      },
      {
        "text": "3 en ambos, porque la clave nula nunca genera filas adicionales en la unión",
        "feedback": "Sí genera filas: sin pareja en SQL, emparejada en pandas."
      }
    ],
    "answer": 1,
    "justification": "FULL en SQL: C10 emparejado, F13 sin ticket, F14 sin ticket y T08 sin factura = 4 filas. En pandas F14 y T08 se emparejan: 3 filas (expected.json, claves_nulas, full).",
    "concept": "semantica-nulos-join"
  },
  {
    "id": "c04-arquitecturas-01",
    "topic": "arquitecturas",
    "slide": "arquitecturas-analiticas",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "¿Por qué conviene separar el sistema transaccional (OLTP) del analítico (OLAP) al consultar históricos pesados?",
    "options": [
      {
        "text": "Porque OLTP no admite SQL y solo OLAP lo permite, por lo que las consultas deben moverse a otro sistema",
        "feedback": "Ambos pueden usar SQL; la diferencia es la carga de trabajo."
      },
      {
        "text": "Porque OLAP almacena menos datos que el sistema transaccional y por eso resulta más barato de operar",
        "feedback": "OLAP suele conservar más historia, no menos."
      },
      {
        "text": "Porque OLTP elimina el historial automáticamente cada noche y deja sin datos a las consultas analíticas",
        "feedback": "No es una propiedad de OLTP: depende del diseño."
      },
      {
        "text": "Las consultas analíticas recorren muchas filas y pueden degradar la operación diaria del sistema transaccional",
        "feedback": "Correcto: cargas distintas, con requisitos de desempeño y de modelado distintos."
      }
    ],
    "answer": 3,
    "justification": "OLTP está optimizado para transacciones cortas y consistentes; OLAP para consultas agregadas sobre grandes volúmenes e historia. Mezclarlos puede degradar ambos. («Adquisición, gestión y gobernanza de datos», pp. 60–62; elaboración didáctica.)",
    "concept": "olap"
  },
  {
    "id": "c04-arquitecturas-02",
    "topic": "arquitecturas",
    "slide": "arquitecturas-analiticas",
    "difficulty": "intermedia",
    "type": "arquitectura",
    "prompt": "Una empresa recibe registros de llamadas, archivos de texto y tablas, y aún no sabe qué análisis hará con ellos. ¿Qué arquitectura encaja mejor en la primera etapa?",
    "options": [
      {
        "text": "Un data lake: almacena datos crudos de formatos variados y define la estructura cuando se leen",
        "feedback": "Correcto: el lake admite datos variados y pospone el esquema a la lectura."
      },
      {
        "text": "Un data warehouse con esquema rígido, que obliga a modelar por completo antes de cargar cualquier dato",
        "feedback": "El warehouse exige modelar de antemano; no encaja con usos aún desconocidos."
      },
      {
        "text": "Una base transaccional OLTP, que ofrece las mismas garantías para la analítica",
        "feedback": "OLTP no está pensada para almacenar crudos heterogéneos ni analítica histórica."
      },
      {
        "text": "Ninguna: sin definir antes los análisis no es posible guardar datos de ningún tipo",
        "feedback": "Guardar datos crudos es justamente la función de un lake, con gobierno."
      }
    ],
    "answer": 0,
    "justification": "El data lake conserva datos crudos de múltiples formatos y pospone la estructura; sin gobierno (catálogo, metadatos, calidad) puede degradarse. El warehouse modela antes de cargar. («Adquisición, gestión y gobernanza de datos», pp. 60–62.)",
    "concept": "data-lake"
  },
  {
    "id": "c04-arquitecturas-03",
    "topic": "arquitecturas",
    "slide": "metodos-federacion",
    "difficulty": "intermedia",
    "type": "caso",
    "prompt": "Un socio externo necesita consultar una tabla con actualización constante, sin que la empresa le entregue una copia. ¿Qué mecanismo describe mejor esta necesidad?",
    "options": [
      {
        "text": "Intercambio por archivos planos enviados por correo cada semana, como copia estática al socio",
        "feedback": "Es una copia estática que envejece en cuanto se envía."
      },
      {
        "text": "Consolidación completa de los datos del socio dentro del warehouse propio",
        "feedback": "Excede lo pedido y traslada datos ajenos sin necesidad."
      },
      {
        "text": "Data sharing: se concede acceso controlado a los datos en origen, sin duplicarlos",
        "feedback": "Correcto: el acceso gobernado evita copias y mantiene la actualización."
      },
      {
        "text": "Un CROSS JOIN con los datos del socio para validar los accesos concedidos",
        "feedback": "El JOIN cruzado no es un mecanismo de acceso."
      }
    ],
    "answer": 2,
    "justification": "El data sharing concede acceso controlado a los datos en origen; el data exchange suele implicar entrega o publicación de conjuntos; la sincronización mantiene dos copias alineadas. El mecanismo se elige según control, frescura y propiedad. («Adquisición, gestión y gobernanza de datos», pp. 67–68.)",
    "concept": "data-sharing"
  },
  {
    "id": "c04-arquitecturas-04",
    "topic": "arquitecturas",
    "slide": "metodos-federacion",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "CRM y ERP mantienen copias del mismo cliente y empiezan a diferir. Se propone sincronizarlos sin más. ¿Qué falta definir primero?",
    "options": [
      {
        "text": "La frecuencia de sincronización más alta posible, porque eso garantiza por sí solo la coherencia",
        "feedback": "Sincronizar rápido también propaga rápido los errores."
      },
      {
        "text": "El tamaño del disco de cada sistema, que determina qué valor es el correcto",
        "feedback": "El espacio no determina cuál valor es correcto."
      },
      {
        "text": "Cuál fuente es la fuente de verdad de cada atributo y qué regla resuelve los conflictos",
        "feedback": "Correcto: sin esa regla la sincronización propaga errores de un lado a otro."
      },
      {
        "text": "Nada: una vez sincronizados, las diferencias desaparecen sin necesidad de reglas",
        "feedback": "Sin regla de fuente de verdad, una copia sobrescribe a la otra arbitrariamente."
      }
    ],
    "answer": 2,
    "justification": "La sincronización alinea copias, pero sin fuente de verdad por atributo no se sabe qué valor debe prevalecer. El caso lo ilustra con el segmento de C05 (CRM Empresa, ERP Hogar).",
    "concept": "sincronizacion-datos"
  },
  {
    "id": "c04-arquitecturas-05",
    "topic": "arquitecturas",
    "slide": "eleccion-arquitectura",
    "difficulty": "avanzada",
    "type": "arquitectura",
    "prompt": "Un equipo de BI y uno de ciencia de datos quieren trabajar sobre los mismos archivos del lake, con esquema y transacciones sobre ellos. ¿Qué arquitectura describe esa aspiración?",
    "options": [
      {
        "text": "Lakehouse: combina el almacenamiento abierto del lake con la gestión de esquema del warehouse",
        "feedback": "Correcto: es la idea del lakehouse (profundización fuera del libro)."
      },
      {
        "text": "Un OLTP, porque así ambos equipos reciben los datos de forma transaccional y siempre consistente",
        "feedback": "OLTP sirve operaciones, no análisis masivo."
      },
      {
        "text": "Un data mart aislado por equipo, porque separar elimina la necesidad de gobierno",
        "feedback": "Separar duplica datos y reglas, no elimina el gobierno."
      },
      {
        "text": "Un servidor de archivos compartido, que ofrece esquema y transacciones por defecto",
        "feedback": "Un servidor de archivos no ofrece esquema ni transacciones."
      }
    ],
    "answer": 0,
    "justification": "El lakehouse intenta unir la flexibilidad del lake con gestión de esquema y transacciones del warehouse; es profundización y no sustituye a las demás opciones. No se afirman costos ni latencias universales. (Profundización: literatura externa del plan.)",
    "concept": "data-lakehouse"
  },
  {
    "id": "c04-arquitecturas-06",
    "topic": "arquitecturas",
    "slide": "eleccion-arquitectura",
    "difficulty": "intermedia",
    "type": "arquitectura",
    "prompt": "Para elegir una arquitectura analítica en un escenario real, ¿qué criterio es más defendible?",
    "options": [
      {
        "text": "Elegir la arquitectura más reciente del mercado, porque ya incorpora las ventajas de las anteriores",
        "feedback": "Ninguna arquitectura es universalmente superior."
      },
      {
        "text": "Elegir el data warehouse, porque ya es conocido y estable en la empresa y evita evaluar otras opciones",
        "feedback": "La familiaridad no sustituye el análisis del escenario."
      },
      {
        "text": "Elegir la más barata según cualquier cifra que se encuentre publicada en internet o en folletos",
        "feedback": "Las cifras de costo no son universales y dependen del caso."
      },
      {
        "text": "Partir de consumidores, frescura requerida, gobierno y restricciones, y justificar la elección",
        "feedback": "Correcto: la elección se argumenta según el escenario, no según la moda."
      }
    ],
    "answer": 3,
    "justification": "No existen cifras universales de costo ni de latencia: la decisión se justifica con consumidores, frescura, gobierno, volumen y restricciones. Es el tipo de justificación que orienta el paso 7 de la actividad, sin resolverlo aquí.",
    "concept": "data-warehouse"
  },
  {
    "id": "c04-arquitecturas-07",
    "topic": "arquitecturas",
    "slide": "arquitecturas-analiticas",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "Un tablero consulta en vivo tres sistemas mediante virtualización y se vuelve lento cuando un sistema de origen se carga. ¿Cuál es la explicación más razonable?",
    "options": [
      {
        "text": "Los datos virtualizados se duplican en un lake propio que termina saturándose con el uso del tablero",
        "feedback": "La virtualización no duplica los datos por definición."
      },
      {
        "text": "La virtualización no copia los datos: la respuesta depende de la disponibilidad y la carga de cada origen",
        "feedback": "Correcto: es el compromiso de la federación frente a la consolidación."
      },
      {
        "text": "El tablero emplea un JOIN cruzado entre orígenes que siempre degrada cualquier servicio de la empresa",
        "feedback": "No hay evidencia de un producto cartesiano; el síntoma depende del origen."
      },
      {
        "text": "La virtualización exige un esquema estrella previo que no se llegó a definir en el proyecto de datos",
        "feedback": "No lo exige: el esquema estrella es una decisión de modelado."
      }
    ],
    "answer": 1,
    "justification": "La virtualización consulta en origen: ofrece frescura y evita copias, pero hereda la disponibilidad y la carga de cada fuente. Es un compromiso, no un defecto. (Elaboración didáctica; sin cifras de latencia universales.)",
    "concept": "virtualizacion-datos"
  },
  {
    "id": "c04-modelado-01",
    "topic": "modelado",
    "slide": "esquema-estrella",
    "difficulty": "basica",
    "type": "aplicacion",
    "prompt": "En la tabla de hechos de facturación del caso, cada fila es una factura (cliente × periodo). ¿Cómo se llama esa decisión y por qué importa?",
    "options": [
      {
        "text": "Es la clave primaria de la dimensión de tiempo, que no tiene efecto alguno sobre las sumas",
        "feedback": "El grano es del hecho y afecta directamente a las agregaciones."
      },
      {
        "text": "Es el tipo de dato de la columna valor, que solo importa al almacenarla",
        "feedback": "El tipo de dato no define el significado de la fila."
      },
      {
        "text": "Es el nombre del esquema, un detalle de presentación sin consecuencias analíticas",
        "feedback": "El grano es una decisión de modelado con consecuencias directas."
      },
      {
        "text": "Es el grano del hecho: fija qué representa una fila y qué agregaciones son válidas",
        "feedback": "Correcto: el grano define lo que una fila significa y lo que se puede sumar."
      }
    ],
    "answer": 3,
    "justification": "El grano de una tabla de hechos declara qué representa cada fila (aquí, factura = cliente × periodo). Si se unen tablas de otro grano, las medidas se repiten. (Profundización: modelado dimensional.)",
    "concept": "grano-hecho"
  },
  {
    "id": "c04-modelado-02",
    "topic": "modelado",
    "slide": "esquema-estrella",
    "difficulty": "intermedia",
    "type": "aplicacion",
    "prompt": "En el esquema estrella del caso, ¿dónde conviene colocar «segmento» y «ciudad» frente a «valor»?",
    "options": [
      {
        "text": "Todos en la tabla de hechos, para evitar las uniones en cada una de las consultas del modelo",
        "feedback": "Se pierde la ventaja de reutilizar y mantener las descripciones."
      },
      {
        "text": "Segmento y ciudad como atributos de la dimensión cliente; valor como medida en el hecho",
        "feedback": "Correcto: las dimensiones describen, los hechos miden."
      },
      {
        "text": "Valor en la dimensión cliente y segmento en la tabla de hechos del modelo",
        "feedback": "Se invierte la lógica: el valor es medible, el segmento describe."
      },
      {
        "text": "Ninguno va en el modelo, porque los esquemas estrella solo guardan claves",
        "feedback": "Los hechos incluyen medidas y las dimensiones atributos descriptivos."
      }
    ],
    "answer": 1,
    "justification": "Las tablas de dimensión describen el contexto (cliente, plan, periodo); la tabla de hechos guarda claves y medidas (valor). Así se consulta por segmento, ciudad, periodo o plan con el mismo hecho.",
    "concept": "tabla-dimension"
  },
  {
    "id": "c04-modelado-03",
    "topic": "modelado",
    "slide": "esquema-estrella",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "Un analista suma los promedios mensuales de cada cliente para obtener el promedio total. ¿Por qué es incorrecto y qué propiedad falta?",
    "options": [
      {
        "text": "Es correcto: el promedio total siempre es la suma de los promedios parciales de cada cliente",
        "feedback": "Sumar promedios no da el promedio total."
      },
      {
        "text": "Es incorrecto porque el promedio solo existe en pandas y no en SQL ni en las herramientas de reporte",
        "feedback": "El promedio existe en ambos."
      },
      {
        "text": "El promedio no es aditivo: no se suma entre clientes; se suman medidas aditivas y se divide al final",
        "feedback": "Correcto: se agregan sumas y conteos y luego se calcula la razón."
      },
      {
        "text": "Es incorrecto porque la tabla de hechos no admite medidas numéricas ni agregaciones de ningún tipo",
        "feedback": "Las medidas numéricas son precisamente lo que guarda un hecho."
      }
    ],
    "answer": 2,
    "justification": "El valor sí es aditivo (sumable entre clientes y periodos); promedios y razones no lo son. En el caso, el total 1 406 800 entre 12 facturas con valor da 117 233,33; no se obtiene sumando promedios. (Profundización.)",
    "concept": "medida-aditiva"
  },
  {
    "id": "c04-modelado-04",
    "topic": "modelado",
    "slide": "datos-maestros",
    "difficulty": "intermedia",
    "type": "caso",
    "prompt": "C05 figura como Empresa en el CRM y como Hogar en el ERP. En el laboratorio se conserva el valor del CRM y se documenta el conflicto. ¿Por qué es más defendible que escoger «el más probable»?",
    "options": [
      {
        "text": "Porque se aplica una regla declarada de fuente de verdad, queda trazada y no se infiere al azar",
        "feedback": "Correcto: la regla es explícita y auditable; la inferencia arbitraria no."
      },
      {
        "text": "Porque el CRM siempre es más exacto que cualquier otro sistema de la empresa y no requiere revisión",
        "feedback": "No hay una fuente universalmente más exacta: la regla es del caso."
      },
      {
        "text": "Porque así se evita registrar el conflicto y el resultado queda más limpio para quien lo consulta",
        "feedback": "Ocultar el conflicto reduce la trazabilidad."
      },
      {
        "text": "Porque el valor más largo suele ser el correcto, ya que trae más información que el valor corto",
        "feedback": "No existe esa regla; sería una invención sin evidencia."
      }
    ],
    "answer": 0,
    "justification": "Los datos maestros necesitan una fuente de verdad por atributo y una regla de resolución escrita. Conservar el CRM para el segmento de C05 es una decisión del caso, registrada y reversible, no una inferencia estadística.",
    "concept": "fuente-verdad"
  },
  {
    "id": "c04-modelado-05",
    "topic": "modelado",
    "slide": "datos-maestros",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "El ticket T07 trae un correo que no coincide con ningún cliente del CRM, con una referencia que apunta a C08. ¿Qué decisión de reconciliación es más prudente?",
    "options": [
      {
        "text": "Dejarlo pendiente por conflicto de identidad y pedir evidencia, sin asignarlo a la fuerza",
        "feedback": "Correcto: se evita crear una asociación falsa; el pendiente queda registrado."
      },
      {
        "text": "Asignarlo a C08, porque la referencia siempre prevalece sobre el correo electrónico del ticket",
        "feedback": "Si la identidad está en conflicto, imponer una regla arbitraria arriesga una asociación falsa."
      },
      {
        "text": "Asignarlo a la persona del correo, porque el correo es único por definición",
        "feedback": "El correo podría ser compartido o estar mal registrado."
      },
      {
        "text": "Eliminarlo, porque cualquier ticket con conflicto carece de valor analítico alguno",
        "feedback": "Eliminarlo pierde información que podría resolverse con evidencia."
      }
    ],
    "answer": 0,
    "justification": "La reconciliación de entidades distingue coincidencias seguras de ambiguas. En el caso, 6 de 8 tickets se asignan; T07 (conflicto de identidad) y T08 (sin coincidencia) quedan pendientes, no forzados.",
    "concept": "reconciliacion-entidades"
  },
  {
    "id": "c04-modelado-06",
    "topic": "modelado",
    "slide": "contingencia-granularidad",
    "difficulty": "avanzada",
    "type": "resultados",
    "prompt": "Se une cada factura con los tickets del cliente (LEFT JOIN). El total de Hogar pasa de 457 300 a 640 900 y el de Empresa no cambia. ¿Qué explica el aumento?",
    "options": [
      {
        "text": "Los clientes de Hogar pagaron más de lo informado en el ERP, y el aumento corresponde a pagos sin conciliar",
        "feedback": "Los pagos no cambiaron: aumentaron las filas."
      },
      {
        "text": "El LEFT JOIN suma por sí mismo los valores de los tickets a cada factura, como si fueran cargos adicionales",
        "feedback": "Los tickets no tienen valor monetario en esta suma; solo repiten filas."
      },
      {
        "text": "Las facturas de clientes con varios tickets se repiten una vez por ticket: la tabla ya no está al grano de factura",
        "feedback": "Correcto: la medida valor se repite en cada ticket y se suma de más."
      },
      {
        "text": "Es un error del promedio: bastaría con usar la mediana para corregirlo en todos los segmentos",
        "feedback": "No es una cuestión de estadístico sino de grano."
      }
    ],
    "answer": 2,
    "justification": "La tabla pasa de 13 a 17 filas y Hogar sube 183 600 por facturas repetidas; Empresa no cambia. La causa es mezclar granos (factura y ticket). Cifras de expected.json: estrella.error_granularidad. Corrección: agregar los tickets por cliente antes de unir.",
    "concept": "duplicacion-metricas"
  },
  {
    "id": "c04-lab-01",
    "topic": "lab",
    "slide": "laboratorio-integracion",
    "difficulty": "intermedia",
    "type": "caso",
    "prompt": "En el laboratorio, la validación de claves ocurre antes de integrar y no después. ¿Qué ventaja concreta tiene ese orden?",
    "options": [
      {
        "text": "Reduce el tiempo de ejecución a cero, porque las claves ya validadas no se vuelven a leer en ninguna etapa",
        "feedback": "El orden no se justifica por tiempo de ejecución sino por control."
      },
      {
        "text": "Separa rechazados (F14, sin cliente) y pendientes (F13, cliente inexistente) antes de contaminar la tabla integrada",
        "feedback": "Correcto: detectar huérfanos antes evita arrastrarlos y explica cada pérdida."
      },
      {
        "text": "Garantiza que todas las facturas sean válidas, porque se corrigen sus clientes por inferencia automática",
        "feedback": "Validar no corrige por inferencia: clasifica y registra."
      },
      {
        "text": "Evita escribir el mapeo de columnas, porque se unifican los nombres de manera automática en cada fuente",
        "feedback": "El mapeo de columnas sigue siendo necesario y explícito."
      }
    ],
    "answer": 1,
    "justification": "Validar claves antes de unir clasifica las filas en válidas, rechazadas y pendientes: de 15 facturas, 13 son válidas, F14 se rechaza y F13 queda pendiente. Después de integrar, esas filas ya estarían mezcladas o perdidas sin registro.",
    "concept": "validacion-datos"
  },
  {
    "id": "c04-lab-02",
    "topic": "lab",
    "slide": "laboratorio-integracion",
    "difficulty": "intermedia",
    "type": "resultados",
    "prompt": "La tabla integrada final suma 1 406 800 de valor, igual que las 13 facturas válidas, y C03 conserva una factura sin valor. ¿Qué indica esa coincidencia y qué se hace con el valor ausente?",
    "options": [
      {
        "text": "Que la integración es correcta aunque falte alguna fila; el valor ausente se rellena siempre con cero",
        "feedback": "Rellenar con cero cambia el significado del faltante."
      },
      {
        "text": "Que se duplicaron las facturas con valor; el valor ausente se rellena con el promedio",
        "feedback": "La coincidencia exacta indica lo contrario y el promedio sería una imputación sin evidencia."
      },
      {
        "text": "Que la suma no sirve como control; el valor ausente debe borrarse junto con la factura",
        "feedback": "La conciliación de sumas es un control útil y borrar la factura pierde información."
      },
      {
        "text": "Que no se perdió ni duplicó valor; la factura sin valor se conserva como ausente y no se imputa",
        "feedback": "Correcto: la suma se concilia antes y después y los faltantes se informan sin inventar un valor."
      }
    ],
    "answer": 3,
    "justification": "Conciliar filas y suma antes y después de unir es un control de integridad del resultado. La factura F15 de C03 no tiene valor (nulo): se informa y no se imputa. Cifras de expected.json: integrar y validar_resultado.",
    "concept": "validacion-datos"
  },
  {
    "id": "c04-lab-03",
    "topic": "lab",
    "slide": "laboratorio-agregacion",
    "difficulty": "basica",
    "type": "resultados",
    "prompt": "En el segmento Hogar hay 8 facturas y una no tiene valor. ¿Qué devuelven COUNT(*) y COUNT(valor)?",
    "code": {
      "language": "sql",
      "source": "SELECT segmento, COUNT(*) AS filas, COUNT(valor) AS con_valor, SUM(valor) AS total\nFROM facturas_integradas\nGROUP BY segmento;"
    },
    "options": [
      {
        "text": "Ambas devuelven 8, porque cuentan siempre las filas del grupo completo",
        "feedback": "COUNT(columna) excluye los nulos."
      },
      {
        "text": "COUNT(*) = 8 y COUNT(valor) = 7, porque COUNT(columna) ignora los nulos",
        "feedback": "Correcto: COUNT(*) cuenta filas y COUNT(valor) solo las no nulas."
      },
      {
        "text": "Ambas devuelven 7, porque una fila con un valor ausente no se cuenta nunca",
        "feedback": "COUNT(*) sí cuenta esa fila."
      },
      {
        "text": "COUNT(*) = 7 y COUNT(valor) = 8, porque se cuentan las filas con algún nulo",
        "feedback": "Está invertido."
      }
    ],
    "answer": 1,
    "justification": "COUNT(*) cuenta las 8 filas; COUNT(valor) cuenta las 7 con valor. Hogar suma 457 300. Cifras de expected.json (agregacion, sin_filtro, segmento).",
    "concept": "agregacion-datos"
  },
  {
    "id": "c04-lab-04",
    "topic": "lab",
    "slide": "laboratorio-agregacion",
    "difficulty": "intermedia",
    "type": "resultados",
    "prompt": "El total es 1 406 800 sobre 13 facturas, 12 con valor. ¿Qué devuelve AVG(valor) y por qué?",
    "options": [
      {
        "text": "108 215,38, porque AVG divide entre las 13 filas del grupo, incluida la que no tiene valor",
        "feedback": "Eso sería dividir entre el total de filas; AVG ignora los nulos."
      },
      {
        "text": "1 406 800, porque AVG devuelve la suma cuando hay valores nulos en el grupo",
        "feedback": "No existe tal comportamiento."
      },
      {
        "text": "0, porque un solo nulo anula todo el promedio de la columna completa",
        "feedback": "Los nulos se ignoran en las agregaciones, no anulan el resultado."
      },
      {
        "text": "117 233,33, porque AVG divide entre las 12 filas con valor y excluye el nulo",
        "feedback": "Correcto: 1 406 800 / 12 = 117 233,33; AVG ignora los nulos."
      }
    ],
    "answer": 3,
    "justification": "AVG ignora los valores nulos: 1 406 800 / 12 = 117 233,33. Dividir entre las 13 filas daría 108 215,38, una cifra distinta que mezcla el denominador. expected.json: sin_filtro.total (count_valor 12, mean 117 233,33).",
    "concept": "valores-faltantes"
  },
  {
    "id": "c04-lab-05",
    "topic": "lab",
    "slide": "laboratorio-agregacion",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "Al unir las facturas con las promociones (N:M, INNER JOIN) el total pasa de 1 406 800 a 2 036 700, y Hogar baja de 457 300 a 137 700. ¿Qué diagnóstico es correcto?",
    "options": [
      {
        "text": "Empresa se infla porque sus facturas se repiten por promoción; Hogar baja porque P2 no tiene promociones y esas facturas se pierden",
        "feedback": "Correcto: coexisten duplicación de métricas y pérdida de filas por el INNER JOIN."
      },
      {
        "text": "El total aumentó porque las promociones suman valor a cada factura; Hogar baja por el descuento aplicado en el plan",
        "feedback": "Las promociones no tienen valor en este escenario: solo repiten filas."
      },
      {
        "text": "Todo es un error de redondeo de la suma, que se corrige simplemente informando más decimales en el reporte",
        "feedback": "No es redondeo: cambian las filas."
      },
      {
        "text": "La unión es correcta: un total más alto indica un mejor desempeño comercial en los segmentos que crecieron",
        "feedback": "Un total mayor sin causa de negocio es señal de duplicación."
      }
    ],
    "answer": 0,
    "justification": "Empresa pasa de 949 500 a 1 899 000 (sus facturas de P3 se repiten por PR2 y PR3) y Hogar de 457 300 a 137 700 (las facturas de P2 no tienen promoción y el INNER las descarta). Cifras de expected.json: duplicada_por_promociones.",
    "concept": "duplicacion-metricas"
  },
  {
    "id": "c04-lab-06",
    "topic": "lab",
    "slide": "preparacion-variables",
    "difficulty": "intermedia",
    "type": "caso",
    "prompt": "Antes de dividir en entrenamiento y prueba, un estudiante escala todas las variables con el mínimo y el máximo del conjunto completo. ¿Cuál es el riesgo?",
    "options": [
      {
        "text": "Ninguno, porque escalar con todos los datos no afecta jamás a la evaluación posterior del modelo",
        "feedback": "El escalado ajustado con todos los datos filtra información del conjunto de prueba."
      },
      {
        "text": "El conjunto de entrenamiento quedará sin valores nulos, lo cual sesga el modelo",
        "feedback": "No tiene relación con la ausencia de nulos."
      },
      {
        "text": "Fuga de información: los parámetros del escalado incorporan datos del conjunto de prueba",
        "feedback": "Correcto: el escalado debe ajustarse solo con entrenamiento y aplicarse luego a prueba."
      },
      {
        "text": "El modelo quedará sin variable objetivo, porque el escalado la elimina",
        "feedback": "El escalado no elimina la variable objetivo."
      }
    ],
    "answer": 2,
    "justification": "Cualquier transformación que aprenda parámetros (mínimo, máximo, media) debe ajustarse con entrenamiento y aplicarse a prueba; hacerlo con todo mezcla información que el modelo no tendría en producción. («Adquisición, gestión y gobernanza de datos», p. 59, para el escalado antes de entrenar; fuga de información: profundización, Kaufman et al., 2012.)",
    "concept": "fuga-informacion"
  },
  {
    "id": "c04-lab-07",
    "topic": "lab",
    "slide": "preparacion-variables",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "Para predecir abandono se propone usar como variable de entrada «fecha_de_baja», que solo se registra cuando el cliente ya abandonó. ¿Qué problema tiene?",
    "options": [
      {
        "text": "Ninguno: cuanto más informativa sea una variable, mejor resulta para el modelo en cualquier etapa",
        "feedback": "Una variable posterior al evento no estaría disponible al predecir."
      },
      {
        "text": "Solo un problema de formato: basta convertir la fecha a texto para poder usarla sin otros cambios",
        "feedback": "No es un problema de formato sino de disponibilidad en el momento de predecir."
      },
      {
        "text": "Es una fuga: contiene información posterior al evento y da un desempeño engañoso, inalcanzable en producción",
        "feedback": "Correcto: se usaría para predecir algo que ya ocurrió."
      },
      {
        "text": "Es un problema de escala: se resuelve normalizando la fecha entre 0 y 1 antes de entrenar el modelo",
        "feedback": "Normalizar no corrige una fuga."
      }
    ],
    "answer": 2,
    "justification": "La fuga de información ocurre cuando una variable de entrada incluye información que no existiría al momento de predecir (aquí, la fecha de baja solo existe tras abandonar). Infla las métricas en prueba y falla en producción.",
    "concept": "fuga-informacion"
  },
  {
    "id": "c04-clasificacion-01",
    "topic": "clasificacion",
    "slide": "aprendizaje-supervisado",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "Un operador dispone de clientes con la etiqueta «abandonó / permaneció». ¿Qué tipo de aprendizaje corresponde y qué rol cumple la etiqueta?",
    "options": [
      {
        "text": "Supervisado: la etiqueta es la variable objetivo que el modelo aprende a predecir",
        "feedback": "Correcto: con etiquetas conocidas se entrena un clasificador."
      },
      {
        "text": "No supervisado: la etiqueta se ignora y el modelo descubre los grupos por su cuenta",
        "feedback": "Eso describe el clustering, que no usa etiqueta."
      },
      {
        "text": "No supervisado: la etiqueta sirve solo para ordenar la tabla antes de entrenar",
        "feedback": "La etiqueta es el objetivo, no un criterio de orden."
      },
      {
        "text": "Supervisado: la etiqueta es una variable de entrada más, como el consumo mensual",
        "feedback": "Si fuera entrada habría fuga: la etiqueta es lo que se predice."
      }
    ],
    "answer": 0,
    "justification": "En el aprendizaje supervisado se conoce la variable objetivo para los ejemplos de entrenamiento; en el no supervisado (clustering) no hay etiqueta y se busca estructura. («Adquisición, gestión y gobernanza de datos», pp. 34–39.)",
    "concept": "aprendizaje-supervisado"
  },
  {
    "id": "c04-clasificacion-02",
    "topic": "clasificacion",
    "slide": "aprendizaje-supervisado",
    "difficulty": "intermedia",
    "type": "aplicacion",
    "prompt": "La tabla analítica tiene 40 clientes: 28 para entrenamiento y 12 para prueba. ¿Por qué se reserva el conjunto de prueba?",
    "options": [
      {
        "text": "Para que el modelo disponga de más datos, ya que la prueba se usa para entrenar después",
        "feedback": "Si se entrena con la prueba, deja de ser una evaluación independiente."
      },
      {
        "text": "Para eliminar clientes con valores extremos antes de entrenar con los demás clientes de la cartera",
        "feedback": "La partición no es una limpieza de extremos."
      },
      {
        "text": "Porque 12 clientes bastan para que el modelo alcance una exactitud del 100 % en los datos nuevos",
        "feedback": "No hay tal garantía: el tamaño pequeño genera incertidumbre."
      },
      {
        "text": "Para estimar cómo se comportará el modelo con clientes que no vio durante el entrenamiento",
        "feedback": "Correcto: evaluar con datos no vistos evita medir la memorización."
      }
    ],
    "answer": 3,
    "justification": "La partición entrenamiento/prueba separa los datos con los que se ajusta el modelo de los datos con los que se evalúa: 28 y 12 en el caso. Con tan pocos clientes, las métricas son ilustrativas y no concluyentes.",
    "concept": "particion-entrenamiento-prueba"
  },
  {
    "id": "c04-clasificacion-03",
    "topic": "clasificacion",
    "slide": "arbol-decision",
    "difficulty": "intermedia",
    "type": "resultados",
    "prompt": "En el árbol de profundidad 2, la raíz divide por tickets_6m ≤ 4 sobre 28 clientes (12 permanecen, 16 abandonan; Gini 0,489796). La rama tickets_6m > 4 tiene 10 clientes, todos abandonaron. ¿Qué implica?",
    "options": [
      {
        "text": "Esa hoja es la más impura, porque tiene menos clientes que la rama izquierda del árbol",
        "feedback": "El tamaño no determina la impureza: la mezcla de clases sí."
      },
      {
        "text": "Esa hoja es pura (Gini 0): predice abandono para todos y no necesita dividirse más",
        "feedback": "Correcto: Gini 0 indica una hoja sin mezcla de clases."
      },
      {
        "text": "Esa hoja predice permanencia, porque la clase 0 es la mayoritaria en la raíz",
        "feedback": "Todos los clientes de esa hoja abandonaron: predice abandono."
      },
      {
        "text": "Esa hoja debe eliminarse, pues un Gini bajo señala que el modelo falló",
        "feedback": "Un Gini bajo es deseable: indica homogeneidad."
      }
    ],
    "answer": 1,
    "justification": "El índice de Gini mide la mezcla de clases en un nodo: 0 es pureza total. La rama derecha (10 de clase 1) tiene Gini 0 y predice abandono. Cifras de expected.json: arbol.",
    "concept": "indice-gini"
  },
  {
    "id": "c04-clasificacion-04",
    "topic": "clasificacion",
    "slide": "arbol-decision",
    "difficulty": "avanzada",
    "type": "resultados",
    "prompt": "La rama tickets_6m ≤ 4 y pagos_tardios > 1,5 es una hoja con 10 clientes, 4 permanecieron y 6 abandonaron, y predice abandono. ¿Cuántos errores comete en entrenamiento?",
    "options": [
      {
        "text": "6 falsos negativos, porque los clientes que abandonaron se clasifican de forma errónea",
        "feedback": "Los 6 que abandonaron coinciden con la predicción."
      },
      {
        "text": "Ninguno, porque una hoja con mayoría siempre acierta en todos sus casos",
        "feedback": "Una hoja mixta se equivoca en la clase minoritaria."
      },
      {
        "text": "10 errores, porque la hoja no es pura y todo su contenido se considera error",
        "feedback": "Solo los que no pertenecen a la clase predicha son errores."
      },
      {
        "text": "4 falsos positivos: los 4 que permanecieron quedan clasificados como abandono",
        "feedback": "Correcto: la hoja predice la clase mayoritaria y se equivoca en la minoritaria."
      }
    ],
    "answer": 3,
    "justification": "La hoja mixta (Gini 0,48) predice la clase mayoritaria (abandono): 6 aciertos y 4 falsos positivos. Coincide con la matriz de entrenamiento: vp 16, fp 4, fn 0, vn 8, exactitud 85,7 %.",
    "concept": "arbol-decision"
  },
  {
    "id": "c04-clasificacion-05",
    "topic": "clasificacion",
    "slide": "metricas-clasificacion",
    "difficulty": "intermedia",
    "type": "resultados",
    "prompt": "En prueba, la matriz es vp 7, fp 2, fn 0, vn 3 (positivo = abandono). ¿Cuánto es la precision de clasificación y qué significa?",
    "options": [
      {
        "text": "100 % (7/7): de los clientes que realmente abandonaron, el modelo detecta absolutamente todos",
        "feedback": "Eso es el recall."
      },
      {
        "text": "77,8 % (7/9): de los clientes que el modelo marca como abandono, 7 realmente abandonaron",
        "feedback": "Correcto: precision = vp / (vp + fp)."
      },
      {
        "text": "83,3 % (10/12): proporción de todos los clientes clasificados correctamente",
        "feedback": "Eso es la accuracy de clasificación, no la precision."
      },
      {
        "text": "60 % (3/5): proporción de los que permanecieron clasificados correctamente",
        "feedback": "Es la especificidad, otra métrica distinta."
      }
    ],
    "answer": 1,
    "justification": "Precision = vp / (vp + fp) = 7 / 9 = 77,8 %; recall = 7 / 7 = 100 %; accuracy = 10 / 12 = 83,3 %. Precision de clasificación no es la precisión de medida del instrumento. Cifras de expected.json: arbol.metricas.prueba.",
    "concept": "precision-clasificacion"
  },
  {
    "id": "c04-clasificacion-06",
    "topic": "clasificacion",
    "slide": "metricas-clasificacion",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "El modelo tiene recall de 100 % y accuracy de 83,3 % en prueba. ¿Qué lectura es más completa?",
    "options": [
      {
        "text": "Falla en todos los abandonos, porque la accuracy no llega al 100 % en la matriz de confusión del modelo",
        "feedback": "El recall de 100 % indica que no hay falsos negativos."
      },
      {
        "text": "Es perfecto, porque un recall alto implica que no hay ningún error de otro tipo en el modelo",
        "feedback": "Hay 2 falsos positivos."
      },
      {
        "text": "No deja escapar ningún abandono (fn = 0), pero marca 2 clientes como abandono que permanecieron (fp = 2)",
        "feedback": "Correcto: el recall alto convive con falsos positivos que bajan la precision."
      },
      {
        "text": "Los resultados no sirven, porque 12 clientes jamás permiten calcular métricas de clasificación válidas",
        "feedback": "Se pueden calcular, aunque con poca confianza estadística."
      }
    ],
    "answer": 2,
    "justification": "Con fn = 0 el recall es 100 %: ningún abandono queda sin detectar. Los 2 falsos positivos reducen la precision a 77,8 % y la accuracy a 83,3 %. Qué error cuesta más depende del negocio.",
    "concept": "recall-clasificacion"
  },
  {
    "id": "c04-clasificacion-07",
    "topic": "clasificacion",
    "slide": "contingencia-accuracy",
    "difficulty": "avanzada",
    "type": "conceptual",
    "prompt": "Un informe dice «Accuracy = 83,3 %» para el modelo de abandono y el equipo de calidad lo lee como «el 83,3 % de los datos es exacto». ¿Qué confusión hay?",
    "options": [
      {
        "text": "Confunden la accuracy de clasificación (aciertos del modelo) con la Accuracy de calidad (cercanía del dato a la realidad)",
        "feedback": "Correcto: son conceptos distintos que comparten el nombre."
      },
      {
        "text": "Ninguna: ambos conceptos miden exactamente lo mismo, solo que con distinto nombre según la disciplina",
        "feedback": "Miden cosas distintas: aciertos del modelo frente a fidelidad del dato."
      },
      {
        "text": "La Accuracy de calidad solo existe en el aprendizaje supervisado y no se usa en la gobernanza de datos",
        "feedback": "La dimensión de calidad no depende del tipo de aprendizaje."
      },
      {
        "text": "La accuracy de clasificación mide la calidad del dato de entrada del modelo antes de su entrenamiento",
        "feedback": "Mide las predicciones del modelo, no la calidad de los datos."
      }
    ],
    "answer": 0,
    "justification": "Accuracy de clasificación = aciertos / total (10/12 = 83,3 %). La dimensión de calidad «precisión (Accuracy)» de la Clase 03 trata de si el dato coincide con la realidad. Un modelo puede acertar con datos erróneos si el error es sistemático.",
    "concept": "accuracy-clasificacion"
  },
  {
    "id": "c04-clustering-01",
    "topic": "clustering",
    "slide": "kmeans",
    "difficulty": "intermedia",
    "type": "aplicacion",
    "prompt": "consumo_mensual varía de 42 a 217 y tickets_6m de 0 a 9. ¿Qué pasa si se aplica K-Means sin escalar y por qué se escala?",
    "options": [
      {
        "text": "El consumo dominaría la distancia por su mayor rango; escalar a [0, 1] da peso comparable a ambas variables",
        "feedback": "Correcto: K-Means usa distancias y es sensible a las escalas."
      },
      {
        "text": "Nada: K-Means siempre normaliza las variables por sí mismo antes de agrupar los datos de los clientes",
        "feedback": "K-Means no escala por sí solo."
      },
      {
        "text": "Los tickets dominarían, porque tienen menos valores distintos y más peso en el cálculo de la distancia",
        "feedback": "Con rango 9 frente a 175, pesarían mucho menos."
      },
      {
        "text": "Escalar cambia las etiquetas de las clases, por lo que debe evitarse siempre en problemas de agrupación",
        "feedback": "En clustering no hay etiquetas y el escalado solo iguala los rangos."
      }
    ],
    "answer": 0,
    "justification": "Con distancia euclídea, una diferencia de 1 ticket pesa igual que una de 1 punto de consumo, así que el consumo (rango 175) opaca a los tickets (rango 9). El min-max lleva ambos a [0, 1]. (Elaboración didáctica; scikit-learn advierte sobre la escala.)",
    "concept": "escalamiento-variables"
  },
  {
    "id": "c04-clustering-02",
    "topic": "clustering",
    "slide": "kmeans",
    "difficulty": "intermedia",
    "type": "resultados",
    "prompt": "Con K = 3, la inercia por iteración fue 12,245559, 1,701699 y 0,881407. ¿Por qué baja en cada iteración?",
    "options": [
      {
        "text": "Porque cada iteración elimina algunos puntos y van quedando menos distancias que sumar en el total final",
        "feedback": "Los 40 puntos permanecen en todas las iteraciones."
      },
      {
        "text": "Porque K aumenta en cada iteración y hay más grupos entre los cuales repartir los puntos",
        "feedback": "K se mantiene fijo en 3."
      },
      {
        "text": "Reasignar al centroide más cercano y recalcular las medias no puede aumentar la suma de distancias",
        "feedback": "Correcto: ambos pasos del algoritmo reducen o mantienen la inercia."
      },
      {
        "text": "Porque la inercia se divide entre el número de iteraciones transcurridas hasta el momento",
        "feedback": "No se divide: se recalcula con los nuevos centroides."
      }
    ],
    "answer": 2,
    "justification": "La inercia es la suma de las distancias cuadráticas de cada punto a su centroide. Asignar al más cercano y recalcular la media no la aumenta, por eso es monótona decreciente hasta converger. Cifras de expected.json: kmeans.casos.K3_primeros.",
    "concept": "inercia"
  },
  {
    "id": "c04-clustering-03",
    "topic": "clustering",
    "slide": "kmeans",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "En una iteración, el grupo 1 no recibe ningún punto porque su centroide coincide con el del grupo 0. ¿Cómo se tratan el grupo vacío y el empate en el laboratorio?",
    "options": [
      {
        "text": "El grupo vacío se elimina y K baja automáticamente de forma permanente en todas las iteraciones siguientes",
        "feedback": "En el laboratorio se conserva el centroide, no se reduce K."
      },
      {
        "text": "El empate lo gana el centroide de menor índice y el grupo vacío conserva su centroide anterior",
        "feedback": "Correcto: es la regla declarada para evitar divisiones por cero y resultados inestables."
      },
      {
        "text": "El centroide vacío se recalcula como el promedio de todos los puntos del conjunto de datos",
        "feedback": "No se redefine con el promedio global."
      },
      {
        "text": "El empate se reparte al azar y el vacío se llena con un punto aleatorio del conjunto",
        "feedback": "La regla es determinista, no aleatoria."
      }
    ],
    "answer": 1,
    "justification": "La media de cero puntos no está definida: se conserva el centroide previo. En un empate de distancias se elige el índice menor. Caso de expected.json: casos_especiales.grupo_vacio (K = 3, inercia 0,04 en la primera iteración).",
    "concept": "centroide"
  },
  {
    "id": "c04-clustering-04",
    "topic": "clustering",
    "slide": "interpretar-grupos",
    "difficulty": "intermedia",
    "type": "caso",
    "prompt": "Con arranque disperso, la inercia final fue 4,43014 para K = 2, 0,881407 para K = 3 y 0,709821 para K = 4. ¿Cómo se interpreta?",
    "options": [
      {
        "text": "Debe elegirse K = 4, porque tiene la menor inercia y por eso es siempre el mejor de todos los valores probados",
        "feedback": "La inercia baja al aumentar K sin que eso signifique que los grupos sean mejores."
      },
      {
        "text": "Debe elegirse K = 2, porque una inercia más alta indica un grupo más claro y más fácil de interpretar",
        "feedback": "Una inercia más alta indica menos cohesión."
      },
      {
        "text": "La inercia no sirve para comparar valores de K en ningún caso, ni siquiera sobre los mismos datos escalados",
        "feedback": "Sirve como apoyo, junto con el criterio de negocio."
      },
      {
        "text": "La inercia cae mucho hasta K = 3 y poco después; siempre baja con K, así que se decide también con interpretación de negocio",
        "feedback": "Correcto: se busca el codo y se valida que los grupos tengan sentido."
      }
    ],
    "answer": 3,
    "justification": "La inercia disminuye al aumentar K, por lo que no basta para elegirlo; el codo (4,43 a 0,88 a 0,71) sugiere K = 3, a validar con la lectura de los grupos (tamaños 14/12/14). Cifras de expected.json: kmeans.casos.",
    "concept": "clustering"
  },
  {
    "id": "c04-clustering-05",
    "topic": "clustering",
    "slide": "interpretar-grupos",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "Con K = 4, iniciar con los primeros puntos dio inercia 0,785211 y con puntos dispersos 0,709821. ¿Qué enseñanza se deriva?",
    "options": [
      {
        "text": "Hubo un error de cálculo en el segundo experimento, porque el algoritmo siempre devuelve el mismo resultado",
        "feedback": "No hay error: el resultado depende del arranque."
      },
      {
        "text": "K-Means es sensible a la inicialización: puede converger a soluciones distintas, así que se repite con varios arranques y se compara",
        "feedback": "Correcto: ambos resultados son óptimos locales posibles."
      },
      {
        "text": "El arranque disperso garantiza siempre el mejor resultado global posible, sin importar el conjunto de datos",
        "feedback": "No existe esa garantía."
      },
      {
        "text": "La diferencia indica que los datos tenían valores faltantes sin atender en alguno de los dos experimentos",
        "feedback": "No hay relación con valores faltantes."
      }
    ],
    "answer": 1,
    "justification": "K-Means converge a un mínimo local que depende de los centroides iniciales (aquí 0,785211 frente a 0,709821 para K = 4). Con K = 3 ambos arranques coinciden (0,881407). Los grupos son descripciones útiles, no clases verdaderas.",
    "concept": "k-means"
  },
  {
    "id": "c04-actividad-01",
    "topic": "actividad",
    "slide": "actividad-21",
    "difficulty": "basica",
    "type": "aplicacion",
    "prompt": "Pregunta de orientación sobre el paso 6 de la Actividad 2.1; no hace parte del cuestionario final oficial. Antes de integrar su dataset con una fuente adicional, ¿qué pregunta guía conviene hacerse?",
    "options": [
      {
        "text": "¿Qué fuente tiene más columnas, para quedarse únicamente con ella y descartar las otras?",
        "feedback": "La cantidad de columnas no orienta la integración."
      },
      {
        "text": "¿Cómo evitar documentar el procedimiento para ahorrar tiempo al presentar?",
        "feedback": "Documentar el procedimiento es parte de la integración."
      },
      {
        "text": "¿Qué número de filas se desea en el resultado, para forzarlo con el JOIN?",
        "feedback": "Forzar el resultado oculta problemas de calidad."
      },
      {
        "text": "¿Cuál es el grano y la clave de cada fuente, y qué cardinalidad tendrá la unión?",
        "feedback": "Correcto: es el punto de partida de cualquier integración trazable."
      }
    ],
    "answer": 3,
    "justification": "Orientación, no solución: la actividad pide integrar con una fuente adicional y describir procedimiento, técnicas y beneficios. Preguntar por grano, clave y cardinalidad ayuda a decidirlo con criterio. No se añaden criterios de rúbrica.",
    "concept": "cardinalidad"
  },
  {
    "id": "c04-actividad-02",
    "topic": "actividad",
    "slide": "actividad-21",
    "difficulty": "intermedia",
    "type": "caso",
    "prompt": "Pregunta de orientación sobre el paso 8; no hace parte del cuestionario final oficial. Antes de entrenar un clasificador con su dataset integrado, ¿qué verificación conviene hacer?",
    "options": [
      {
        "text": "Que ninguna variable de entrada contenga información posterior al evento que se quiere predecir",
        "feedback": "Correcto: evita la fuga que infla el desempeño."
      },
      {
        "text": "Que el clasificador utilice la mayor cantidad posible de columnas, sin revisar de dónde proviene cada una",
        "feedback": "Más columnas sin criterio aumentan el riesgo de fuga."
      },
      {
        "text": "Que las métricas se calculen sobre el conjunto de entrenamiento para obtener un valor alto",
        "feedback": "Evaluar con entrenamiento sobreestima el desempeño."
      },
      {
        "text": "Que se evite analizar cómo los problemas de calidad afectan los resultados",
        "feedback": "La actividad pide precisamente analizar esa influencia."
      }
    ],
    "answer": 0,
    "justification": "Orientación, no solución: el paso 8 pide aplicar una técnica de clustering o de clasificación supervisada y analizar cómo la calidad y la integración influyen en el desempeño. Revisar la fuga antes de entrenar es parte de hacerlo bien. No añade criterios de evaluación.",
    "concept": "fuga-informacion"
  },
  {
    "id": "c04-close-01",
    "topic": "close",
    "slide": "cierre",
    "difficulty": "intermedia",
    "type": "caso",
    "prompt": "Tras integrar tres fuentes, ¿qué conjunto de controles da más confianza en que la tabla resultante es utilizable?",
    "options": [
      {
        "text": "Ejecutar el JOIN y confirmar que no hubo errores de sintaxis en el motor de la base de datos",
        "feedback": "Un JOIN sin errores de sintaxis puede duplicar o perder filas sin avisar."
      },
      {
        "text": "Confiar en el tipo de JOIN usado, porque el LEFT JOIN nunca altera el total de filas ni de importes",
        "feedback": "El LEFT JOIN también puede duplicar filas en relaciones 1:N o N:M."
      },
      {
        "text": "Comparar filas y sumas antes y después, revisar la cardinalidad de cada unión y registrar rechazos y pendientes",
        "feedback": "Correcto: son controles verificables que explican cada diferencia."
      },
      {
        "text": "Eliminar las filas con nulos para que las métricas sean siempre comparables entre las dos versiones",
        "feedback": "Eliminar filas cambia la población y oculta los problemas."
      }
    ],
    "answer": 2,
    "justification": "Integrar con confianza exige conciliar filas y sumas (13 facturas válidas, 1 406 800), revisar la cardinalidad y mantener el registro de rechazos y pendientes. Es la síntesis del laboratorio.",
    "concept": "validacion-datos"
  },
  {
    "id": "c04-close-02",
    "topic": "close",
    "slide": "cierre",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "Un modelo con accuracy de 83,3 % se entrenó sobre una tabla donde un JOIN por cliente duplicó facturas. ¿Qué conclusión es más prudente?",
    "options": [
      {
        "text": "El 83,3 % se mantiene válido, porque los modelos corrigen los duplicados por sí mismos durante el entrenamiento",
        "feedback": "Los modelos no corrigen duplicados."
      },
      {
        "text": "Basta con aumentar la profundidad del árbol para compensar los duplicados y recuperar la métrica real",
        "feedback": "Más profundidad suele aumentar el sobreajuste, no corregir el grano."
      },
      {
        "text": "Las métricas no son confiables hasta corregir el grano: los duplicados distorsionan los datos y pueden contaminar la prueba",
        "feedback": "Correcto: la calidad de la integración condiciona el desempeño del modelo."
      },
      {
        "text": "Los duplicados mejoran el modelo, porque así hay más datos de entrenamiento disponibles para aprender",
        "feedback": "Las copias del mismo cliente no son información nueva."
      }
    ],
    "answer": 2,
    "justification": "Si la tabla repite clientes, copias del mismo cliente pueden caer en entrenamiento y prueba, y las métricas se inflan. La calidad y la integración condicionan el desempeño del modelo, no solo el algoritmo elegido.",
    "concept": "duplicados"
  },
  {
    "id": "c04-close-03",
    "topic": "close",
    "slide": "cierre",
    "difficulty": "intermedia",
    "type": "conceptual",
    "prompt": "¿Qué distingue a la clasificación supervisada del clustering K-Means en el caso de la clase?",
    "options": [
      {
        "text": "La clasificación aprende de etiquetas conocidas; K-Means agrupa por similitud sin etiqueta",
        "feedback": "Correcto: uno aprende de etiquetas, el otro descubre grupos."
      },
      {
        "text": "K-Means usa etiquetas conocidas para agrupar y el árbol de decisión no necesita etiquetas de ningún tipo",
        "feedback": "Es al revés."
      },
      {
        "text": "Ambos requieren la misma variable objetivo para poder entrenarse",
        "feedback": "K-Means no la usa."
      },
      {
        "text": "Ninguno necesita datos preparados, porque ambos limpian los datos por sí solos",
        "feedback": "Los dos requieren preparación y buenas variables."
      }
    ],
    "answer": 0,
    "justification": "El árbol de decisión es supervisado (predice abandono con una etiqueta); K-Means es no supervisado (agrupa por distancia entre puntos escalados). Ambos dependen de la preparación de variables y de la calidad de la integración.",
    "concept": "clasificacion-supervisada"
  }
] });
