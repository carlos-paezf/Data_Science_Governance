/* Clase 02 · banco de preguntas formativas (no evaluativas). Contrato: docs/fases/02/contratos.md §2.4.
   Escenarios sintéticos o ilustrativos (Telco Customer Churn con datos ficticios; institución de educación superior ficticia).
   No reproducen evaluaciones oficiales ni resuelven la Actividad 1.1. Data Custodian, RACI y ELT son ampliación de literatura externa. */
AcademicRegistry.define('02', { questions: [
  {
    "id": "c02-conexion-01",
    "topic": "conexion",
    "slide": "puente-clase-01",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "Al cerrar la Clase 01, el perfilamiento de una tabla sintética de Telco mostró dos celdas vacías o en blanco en `TotalCharges` y etiquetas escritas de varias formas. ¿Qué papel cumple ese diagnóstico al comenzar la Clase 02?",
    "options": [
      {
        "text": "Reemplaza a la limpieza, porque detectar un problema equivale a haberlo corregido",
        "feedback": "Perfilar solo describe: los valores siguen igual hasta que alguien decide y aplica un tratamiento."
      },
      {
        "text": "Es el punto de partida: indica qué problemas existen, dónde están y cuáles hay que decidir tratar y con qué criterio",
        "feedback": "Correcto: el perfilamiento describe el estado del dato; la Clase 02 convierte esos hallazgos en decisiones de transformación documentadas."
      },
      {
        "text": "Sirve únicamente para el informe final y no condiciona qué transformaciones se aplican, sin necesidad de volver a revisar los datos de origen en etapas posteriores",
        "feedback": "Al contrario: los hallazgos del perfilamiento orientan qué se transforma, en qué orden y qué se deja intacto."
      },
      {
        "text": "Demuestra que el conjunto es inservible y que debe descartarse por completo",
        "feedback": "Un hallazgo no equivale a un veredicto: muchos defectos se tratan o se documentan sin descartar el conjunto."
      }
    ],
    "answer": 1,
    "justification": "El perfilamiento (Clase 01) describe estructura, formatos, vacíos y valores inusuales. La Clase 02 parte de ese diagnóstico para decidir qué transformar, cómo y con qué registro. Diagnosticar y transformar son pasos distintos y complementarios.",
    "concept": "data-profiling"
  },
  {
    "id": "c02-conexion-02",
    "topic": "conexion",
    "slide": "puente-clase-01",
    "difficulty": "intermedia",
    "type": "caso",
    "prompt": "Una institución de educación superior ficticia quiere anticipar la deserción con datos de matrícula, notas y bienestar que están en tres sistemas distintos. Antes de pensar en transformaciones, ¿qué pregunta es previa?",
    "options": [
      {
        "text": "¿Cómo se ocultan en el tablero los campos con más errores para no generar dudas en la dirección?",
        "feedback": "Ocultar defectos va contra la trazabilidad: los problemas se documentan y se tratan, no se esconden."
      },
      {
        "text": "¿Qué herramienta de ETL es la más usada en el mercado para consolidar los tres sistemas de información, por ser la opción habitual en las organizaciones?",
        "feedback": "La herramienta es una decisión posterior; primero se define para qué se usan los datos y qué representa cada fila."
      },
      {
        "text": "¿Cuántas filas se pueden eliminar sin que las áreas responsables de cada sistema lo noten?",
        "feedback": "Eliminar sin criterio cambia la población estudiada; la pregunta correcta es qué representa cada fila y qué se necesita conservar."
      },
      {
        "text": "¿Qué decisión se apoyará y cuál es la unidad de análisis (estudiante, matrícula o semestre) que la tabla debe representar?",
        "feedback": "Correcto: sin decisión y unidad de análisis definidas, no se sabe qué filas son duplicados, qué variables sobran ni qué transformar."
      }
    ],
    "answer": 3,
    "justification": "Transformar bien exige saber para qué se usará el dato y qué representa cada fila. La unidad de análisis y la decisión a apoyar (conceptos de la Clase 01) condicionan qué se considera duplicado, faltante o atípico. El caso es ficticio y no corresponde a ninguna institución real.",
    "concept": "unidad-analisis"
  },
  {
    "id": "c02-conexion-03",
    "topic": "conexion",
    "slide": "introduccion",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "¿Cómo se relaciona el ciclo de vida del dato visto en la Clase 01 con el tema de la Clase 02?",
    "options": [
      {
        "text": "La clase profundiza dos aspectos de ese ciclo: procesar el dato para hacerlo utilizable y gobernarlo con reglas y responsables",
        "feedback": "Correcto: la transformación actúa en la etapa de procesamiento y la gobernanza acompaña todo el ciclo."
      },
      {
        "text": "El ciclo de vida solo trata del almacenamiento, por lo que no tiene relación con transformar datos en la práctica y sin vínculo con las etapas intermedias",
        "feedback": "El ciclo incluye generación, captura, procesamiento, uso y retiro; el procesamiento es donde ocurre la transformación."
      },
      {
        "text": "La gobernanza comienza únicamente cuando el dato ya fue archivado o retirado del sistema de origen en uso",
        "feedback": "La gobernanza define reglas y responsables desde la generación del dato, no solo al final."
      },
      {
        "text": "La Clase 02 reemplaza el ciclo de vida por un modelo nuevo de cuatro pasos que lo vuelve obsoleto por completo",
        "feedback": "No hay reemplazo: la clase usa el ciclo de vida como marco para ubicar dónde se transforma y dónde se gobierna."
      }
    ],
    "answer": 0,
    "justification": "El ciclo de vida describe las etapas por las que pasa un dato. La transformación pertenece a la etapa de procesamiento; la gobernanza establece reglas y responsables a lo largo de todo el ciclo.",
    "concept": "ciclo-vida-dato"
  },
  {
    "id": "c02-conexion-04",
    "topic": "conexion",
    "slide": "puente-clase-01",
    "difficulty": "intermedia",
    "type": "aplicacion",
    "prompt": "Tu perfilamiento de la tabla sintética de Telco encontró `TotalCharges` como texto, con 2 celdas vacías o en blanco. ¿Qué evidencia conviene llevar a la Clase 02 para que la limpieza posterior sea justificable?",
    "options": [
      {
        "text": "Solo la conclusión «la columna está sucia», sin cifras que permitan contrastar los resultados después del tratamiento sin necesidad de más pruebas",
        "feedback": "Una conclusión sin conteos ni ejemplos no permite verificar qué cambió ni si el tratamiento resolvió el problema."
      },
      {
        "text": "El nombre de la persona que detectó el problema, como garantía suficiente de que el hallazgo es real y completo",
        "feedback": "Quién lo detectó no sustituye la evidencia; hace falta registrar qué se encontró y dónde."
      },
      {
        "text": "El hallazgo documentado: columna, conteo, ejemplos de valores problemáticos y fecha, para registrar luego qué se cambió y por qué",
        "feedback": "Correcto: con columna, conteo y ejemplos, cada tratamiento puede enlazarse con un hallazgo verificable."
      },
      {
        "text": "Una copia del archivo original sobrescrita con los valores ya corregidos a mano por quien lo revisó primero",
        "feedback": "Sobrescribir el crudo destruye la evidencia y rompe la trazabilidad: el original debe conservarse."
      }
    ],
    "answer": 2,
    "justification": "La trazabilidad exige poder reconstruir qué se observó y qué se hizo. Un hallazgo con columna, conteo y ejemplos permite luego comparar antes y después y justificar cada decisión. Los datos del caso son sintéticos.",
    "concept": "trazabilidad"
  },
  {
    "id": "c02-fund-01",
    "topic": "fund",
    "slide": "procesamiento-datos",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "¿Cuál descripción corresponde mejor a procesar datos en el sentido de esta clase?",
    "options": [
      {
        "text": "Publicar el tablero final para que lo vea toda la organización y pueda tomar decisiones",
        "feedback": "Publicar es comunicar un resultado; el procesamiento ocurre antes, al preparar el dato que alimenta ese resultado."
      },
      {
        "text": "Guardar copias de seguridad del conjunto de datos completo con una frecuencia fija y verificable, independientemente de si el dato se usa después",
        "feedback": "Las copias de seguridad protegen el dato, pero no lo transforman ni lo preparan para su uso."
      },
      {
        "text": "Aplicar operaciones, como cálculos, limpieza o reglas, que convierten datos crudos en datos utilizables para un propósito",
        "feedback": "Correcto: el procesamiento transforma el dato crudo mediante operaciones definidas hasta que sirva a un propósito."
      },
      {
        "text": "Definir qué personas pueden ver cada tabla y con qué propósito pueden usar su contenido",
        "feedback": "Eso es una política de acceso, un asunto de gobernanza, no una operación de procesamiento."
      }
    ],
    "answer": 2,
    "justification": "Procesar datos es aplicar operaciones (cálculo, limpieza, reglas, conversión) para obtener datos utilizables. No es lo mismo que almacenarlos, publicarlos o definir quién puede acceder a ellos.",
    "concept": "procesamiento-datos"
  },
  {
    "id": "c02-fund-02",
    "topic": "fund",
    "slide": "tres-ejes",
    "difficulty": "intermedia",
    "type": "caso",
    "prompt": "Un equipo de Telco detecta tres problemas: (1) `TotalCharges` llega como texto; (2) nadie define quién autoriza compartir el conjunto con un proveedor externo; (3) no hay criterio explícito de cuándo el conjunto es adecuado para predecir cancelaciones. ¿Qué correspondencia entre problema y eje es la correcta?",
    "options": [
      {
        "text": "(1) transformación técnica, (2) gobernanza organizacional, (3) calidad de datos según el propósito",
        "feedback": "Correcto: convertir tipos es técnico, decidir quién autoriza el uso es organizacional y valorar la adecuación al propósito es calidad."
      },
      {
        "text": "Los tres son transformación técnica, porque todos se resuelven escribiendo código en Python sobre el conjunto",
        "feedback": "Escribir código no resuelve una decisión de autorización ni un criterio de adecuación: requieren responsables y reglas."
      },
      {
        "text": "(1) calidad de datos, (2) transformación técnica, (3) gobernanza organizacional según el propósito",
        "feedback": "Quién autoriza el uso no se resuelve con código; y valorar la adecuación al propósito es calidad, no gobernanza."
      },
      {
        "text": "(1) gobernanza organizacional, (2) transformación técnica, (3) calidad de datos según el propósito",
        "feedback": "Se invierten los dos primeros: cambiar un tipo es técnico y definir quién autoriza es gobernanza."
      }
    ],
    "answer": 0,
    "justification": "La clase distingue tres ejes: la transformación técnica convierte el dato; la calidad valora su adecuación al propósito; la gobernanza define reglas y responsables. Un mismo conjunto puede tener problemas de los tres tipos que no se resuelven con las mismas herramientas.",
    "concept": "gobernanza-datos"
  },
  {
    "id": "c02-fund-03",
    "topic": "fund",
    "slide": "tres-ejes",
    "difficulty": "avanzada",
    "type": "conceptual",
    "prompt": "¿Por qué limpiar un conjunto de datos no equivale a garantizar su calidad?",
    "options": [
      {
        "text": "Porque la calidad solo se consigue aumentando el volumen de datos almacenados en el repositorio analítico",
        "feedback": "El volumen no mejora la calidad: más datos con los mismos defectos no son mejores."
      },
      {
        "text": "Porque toda operación de limpieza empeora el conjunto y conviene evitarla en cualquier proyecto de análisis en proyectos medianos y grandes",
        "feedback": "Limpiar bien mejora el dato utilizable; el problema es creer que basta con ello."
      },
      {
        "text": "Porque la calidad la fija únicamente el Data Owner, sin ningún criterio técnico ni evaluación del contenido",
        "feedback": "La calidad combina criterios técnicos y de propósito; el owner decide el uso, pero no sustituye la evaluación."
      },
      {
        "text": "Porque hay defectos de origen o de significado que el código no corrige, y la calidad se valora respecto de un propósito",
        "feedback": "Correcto: limpiar corrige errores de forma, pero la adecuación al propósito y los defectos de captura exigen otras decisiones."
      }
    ],
    "answer": 3,
    "justification": "Un valor puede quedar bien formado y aun así ser inadecuado para cierto análisis. La calidad depende del propósito; las dimensiones formales con indicadores se estudian en la Clase 03.",
    "concept": "calidad-datos"
  },
  {
    "id": "c02-fund-04",
    "topic": "fund",
    "slide": "procesamiento-datos",
    "difficulty": "intermedia",
    "type": "aplicacion",
    "prompt": "En el laboratorio, convertir `TotalCharges` de texto a número, quitar espacios y unificar las etiquetas «Yes/No» es un ejemplo de:",
    "options": [
      {
        "text": "Extracción de la fuente, la primera fase de cualquier proceso de datos de una organización",
        "feedback": "Extraer es leer desde la fuente; convertir tipos y etiquetas ocurre después, en la fase de transformación."
      },
      {
        "text": "Transformación técnica con reglas ya definidas, cuyo resultado conviene registrar",
        "feedback": "Correcto: son operaciones de conversión y normalización que se aplican con reglas explícitas y deben quedar registradas."
      },
      {
        "text": "Gobernanza organizacional, porque modifica datos que pertenecen a los clientes de la empresa",
        "feedback": "Modificar valores no es gobernar: la gobernanza define reglas y responsables, no ejecuta la conversión."
      },
      {
        "text": "Cálculo de un indicador formal de calidad con umbrales de aceptación definidos de antemano",
        "feedback": "Medir calidad con indicadores y umbrales es tema de la Clase 03; aquí se aplican cambios, no se mide."
      }
    ],
    "answer": 1,
    "justification": "Cambiar tipos, quitar espacios y unificar etiquetas modifica el formato y la codificación del dato: es transformación técnica. Se aplica con reglas previas y se documenta para que el resultado sea repetible.",
    "concept": "transformacion-datos"
  },
  {
    "id": "c02-etl-01",
    "topic": "etl",
    "slide": "etl-proceso",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "En un proceso ETL, ¿cuál es el orden de las fases?",
    "options": [
      {
        "text": "Extraer los datos de la fuente, transformarlos antes de la carga y cargar el resultado en el destino",
        "feedback": "Correcto: ETL son las siglas de extract, transform, load, en ese orden."
      },
      {
        "text": "Transformar en la fuente, cargar los resultados y después extraer una copia de los mismos",
        "feedback": "La transformación no ocurre antes de extraer; primero se obtiene el dato de la fuente."
      },
      {
        "text": "Extraer y cargar a la vez, sin aplicar ninguna regla intermedia sobre el contenido de los datos en la práctica habitual",
        "feedback": "Sin la fase de transformación no habría ETL: el dato llegaría crudo al destino."
      },
      {
        "text": "Cargar en el destino, transformar allí mismo y finalmente extraer los datos desde la fuente",
        "feedback": "Se invierte la lógica: sin extraer primero no hay nada que cargar."
      }
    ],
    "answer": 0,
    "justification": "ETL ordena las fases: extraer de la fuente, transformar y cargar en el destino. La fuente institucional lo presenta con brevedad («Adquisición, gestión y gobernanza de datos», p. 61–62); lo relevante es dónde y cuándo se aplican las reglas. El «área de preparación» (staging) donde a veces se transforma es un término de literatura externa; el libro «Adquisición, gestión y gobernanza de datos» no lo menciona.",
    "concept": "etl"
  },
  {
    "id": "c02-etl-02",
    "topic": "etl",
    "slide": "elt-comparacion",
    "difficulty": "intermedia",
    "type": "arquitectura",
    "prompt": "Un equipo carga primero los datos crudos de Telco en un repositorio analítico y transforma allí con SQL (ELT). Frente a ETL, ¿qué ventaja y qué riesgo describe mejor esta decisión? (Ampliación de literatura externa.)",
    "options": [
      {
        "text": "Evita toda transformación, de modo que no existe ningún riesgo de error en las reglas ni en los datos",
        "feedback": "ELT no elimina la transformación: solo la mueve a después de la carga, con los mismos riesgos de regla mal definida."
      },
      {
        "text": "Impide conservar el dato original, porque la carga lo sobrescribe directamente en el sistema de origen",
        "feedback": "Al contrario: cargar el crudo suele conservarlo en el destino; la fuente no se sobrescribe."
      },
      {
        "text": "Conserva el crudo y permite rehacer reglas, pero exige gobernar el acceso a datos todavía sin limpiar",
        "feedback": "Correcto: tener el crudo disponible facilita reaplicar reglas, a costa de controlar quién ve datos sin tratar."
      },
      {
        "text": "Siempre es más barato y más rápido que ETL, sin importar el volumen de datos ni la plataforma de destino",
        "feedback": "No hay superioridad general: el costo y el rendimiento dependen del volumen, la plataforma y el caso."
      }
    ],
    "answer": 2,
    "justification": "ELT (Reis y Housley, 2022; DAMA-DMBOK, cap. 8: literatura externa, no definida en la fuente institucional) carga primero y transforma en el destino. Ayuda a rehacer reglas porque conserva el crudo, pero amplía la superficie de acceso a datos sin tratar. Ninguna opción es superior en general.",
    "concept": "elt"
  },
  {
    "id": "c02-etl-03",
    "topic": "etl",
    "slide": "elt-comparacion",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "Una institución de educación superior ficticia redefine cada semestre qué cuenta como deserción. Al elegir entre ETL y ELT para su proceso, ¿qué planteamiento es el más sólido?",
    "options": [
      {
        "text": "Elegir ETL siempre, porque transformar antes de cargar es más seguro en cualquier institución y en cualquier caso, sin revisar volumen ni costos del proyecto",
        "feedback": "ETL puede ser adecuado, pero no es más seguro en todos los casos ni se adapta bien a reglas muy cambiantes."
      },
      {
        "text": "Comparar ambos según cuánto cambian las reglas, el volumen, la capacidad del destino, los costos y la privacidad, sin asumir un patrón superior",
        "feedback": "Correcto: la decisión depende de varias condiciones; conservar el crudo ayuda con reglas cambiantes, pero hay que sopesar el resto."
      },
      {
        "text": "Elegir ELT siempre, porque las reglas cambian y por eso es la mejor práctica universal en cualquier institución",
        "feedback": "Que las reglas cambien favorece conservar el crudo, pero no vuelve universal a ELT."
      },
      {
        "text": "Evitar ambos y trabajar con copias manuales en hojas de cálculo para ganar flexibilidad en cada semestre",
        "feedback": "Las copias manuales pierden repetibilidad y trazabilidad; no resuelven el problema de las reglas cambiantes."
      }
    ],
    "answer": 1,
    "justification": "ETL y ELT son patrones con ventajas y límites distintos; no hay uno superior en general. Reglas cambiantes sugieren conservar el crudo, pero deben pesarse el volumen, los costos, la capacidad del destino y la protección de datos personales. El caso es ficticio.",
    "concept": "etl"
  },
  {
    "id": "c02-etl-04",
    "topic": "etl",
    "slide": "simulacion-etl-elt",
    "difficulty": "intermedia",
    "type": "resultados",
    "prompt": "Escenario hipotético, independiente de la simulación de la diapositiva: un lote de 4 filas incluye una con `MonthlyCharges` igual a «abc». Un ETL con la regla «rechazar valores no numéricos antes de cargar» se ejecuta sobre ese lote. ¿Cuál es el resultado esperado y qué debe quedar registrado?",
    "options": [
      {
        "text": "No se carga nada, porque un valor inválido anula siempre el lote completo en cualquier diseño de ETL",
        "feedback": "Eso depende del diseño; con la regla descrita solo se rechaza la fila problemática."
      },
      {
        "text": "Se cargan las 4 filas y el motor corrige «abc» solo, porque infiere el valor a partir de las demás",
        "feedback": "Ningún motor infiere el valor correcto de «abc»; sin una regla explícita no hay corrección fiable."
      },
      {
        "text": "Se cargan las 4 filas y «abc» pasa a valer 0 sin dejar aviso ni registro alguno del cambio",
        "feedback": "Una conversión silenciosa a 0 inventa un dato y oculta el defecto; la regla descrita rechaza la fila."
      },
      {
        "text": "Se cargan 3 filas y queda registrada la fila rechazada, con el motivo y la regla aplicada",
        "feedback": "Correcto: la regla excluye la fila antes de cargar y el registro permite saber qué se descartó y por qué."
      }
    ],
    "answer": 3,
    "justification": "La regla rechaza la fila inválida antes de la carga: llegan 3 de 4 filas. Lo importante es que el rechazo quede registrado (qué fila, qué regla, por qué), porque descartar sin registro rompe la trazabilidad. Es un escenario hipotético: la simulación de la diapositiva no rechaza filas, convierte «abc» en un faltante (NaN) y lo carga; aquí la regla de rechazo es un supuesto del enunciado. No mide rendimiento.",
    "concept": "etl"
  },
  {
    "id": "c02-etl-05",
    "topic": "etl",
    "slide": "elt-comparacion",
    "difficulty": "avanzada",
    "type": "conceptual",
    "prompt": "¿Qué afirmación describe correctamente la relación entre la fuente institucional del curso y el término ELT?",
    "options": [
      {
        "text": "El libro «Adquisición, gestión y gobernanza de datos» define ELT en detalle y lo recomienda de forma explícita sobre ETL en todos los casos, según lo aclara la propia bibliografía",
        "feedback": "La fuente no define ELT ni recomienda un patrón sobre otro."
      },
      {
        "text": "ETL y ELT son sinónimos, así que el orden de las letras carece de importancia para el diseño del proceso",
        "feedback": "El orden indica cuándo se transforma: antes de cargar (ETL) o después (ELT), con consecuencias distintas."
      },
      {
        "text": "ELT es un requisito de la Actividad 1.1 y debe aplicarse obligatoriamente en el laboratorio del curso",
        "feedback": "La Actividad 1.1 no lo exige; ELT es solo una comparación conceptual de esta clase."
      },
      {
        "text": "La fuente institucional define ETL, pero no ELT; este se incorpora como ampliación externa (por ejemplo, Reis y Housley, 2022)",
        "feedback": "Correcto: ELT se rotula como complemento externo y no como requisito institucional."
      }
    ],
    "answer": 3,
    "justification": "Conviene distinguir qué es fuente institucional y qué es literatura externa. ELT aparece como ampliación (Reis y Housley, 2022; DAMA-DMBOK, cap. 8) y no como requisito de la actividad.",
    "concept": "elt"
  },
  {
    "id": "c02-limpieza-01",
    "topic": "limpieza",
    "slide": "limpieza-concepto",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "¿Por qué se afirma que limpiar datos es decidir y no solo borrar?",
    "options": [
      {
        "text": "Porque limpiar consiste solamente en cambiar mayúsculas y minúsculas del texto de las columnas",
        "feedback": "Es solo una de las operaciones posibles; no cubre faltantes, duplicados ni valores fuera de rango."
      },
      {
        "text": "Porque cada tratamiento posible (corregir, imputar, conservar o excluir) depende del contexto y cambia lo que el dato representa",
        "feedback": "Correcto: elegir un tratamiento implica criterio sobre el significado del valor y sobre el impacto en el análisis."
      },
      {
        "text": "Porque eliminar filas es siempre la opción más segura y no requiere justificación alguna ante terceros",
        "feedback": "Eliminar cambia la población y puede sesgar resultados; siempre requiere justificación."
      },
      {
        "text": "Porque la limpieza es automática y se resuelve con una única función de Pandas aplicada a toda la tabla en proyectos de análisis de datos",
        "feedback": "Una función aplica una decisión, pero alguien debe tomarla según el contexto."
      }
    ],
    "answer": 1,
    "justification": "Un faltante, un duplicado o un atípico no se eliminan automáticamente: se interpreta su causa y se elige un tratamiento defendible. Por eso la limpieza exige registro de qué cambió, por qué y con qué impacto.",
    "concept": "limpieza-datos"
  },
  {
    "id": "c02-limpieza-02",
    "topic": "limpieza",
    "slide": "faltantes-duplicados",
    "difficulty": "intermedia",
    "type": "codigo",
    "prompt": "Sobre el DataFrame crudo sintético se ejecuta el código mostrado. En `TotalCharges` hay una cadena vacía y una cadena con un espacio. ¿Qué imprime y qué implica?",
    "code": {
      "language": "python",
      "source": "print(crudo.isna().sum()[\"TotalCharges\"])"
    },
    "options": [
      {
        "text": "0: Pandas no reconoce «» ni « » como NaN, así que hay faltantes que el conteo no detecta",
        "feedback": "Correcto: al ser texto, esas celdas no son NaN; hay que convertir o normalizar antes de contar faltantes."
      },
      {
        "text": "1, porque detecta la cadena vacía pero deja pasar la celda que solo contiene un espacio en blanco",
        "feedback": "Ninguna de las dos cadenas se detecta: ambas son texto distinto de NaN."
      },
      {
        "text": "10, porque toda columna de tipo object se considera faltante hasta que se convierta a otro tipo",
        "feedback": "El tipo object no implica faltante; el conteo cuenta únicamente NaN o None."
      },
      {
        "text": "2, porque Pandas trata automáticamente las cadenas vacías como valores faltantes al leer la tabla",
        "feedback": "Pandas solo cuenta como faltante NaN o None; una cadena vacía es texto."
      }
    ],
    "answer": 0,
    "justification": "En el crudo sintético `TotalCharges` tiene «» y « » como texto; `isna()` no los marca. Para contarlos hay que convertir con `pd.to_numeric(..., errors=\"coerce\")` o normalizar primero. Verificado con Python: el resultado para esa columna es 0.",
    "concept": "valores-faltantes"
  },
  {
    "id": "c02-limpieza-03",
    "topic": "limpieza",
    "slide": "faltantes-duplicados",
    "difficulty": "intermedia",
    "type": "codigo",
    "prompt": "En el crudo sintético de 10 filas, el cliente C03 aparece dos veces con todos los campos idénticos. ¿Qué imprime el código mostrado?",
    "code": {
      "language": "python",
      "source": "print(crudo.duplicated().sum(), crudo.drop_duplicates().shape[0])"
    },
    "options": [
      {
        "text": "2 y 8: marca las dos filas de C03 y elimina ambas apariciones del cliente repetido",
        "feedback": "Por defecto se conserva la primera aparición; solo la repetición se marca y elimina."
      },
      {
        "text": "1 y 10: marca una fila duplicada pero `drop_duplicates()` no llega a eliminar ninguna fila como lo documenta Pandas por defecto",
        "feedback": "`drop_duplicates()` elimina exactamente las filas que `duplicated()` marca."
      },
      {
        "text": "1 y 9: `duplicated()` marca la segunda aparición y `drop_duplicates()` deja una fila por cada cliente repetido",
        "feedback": "Correcto: con keep=\"first\" se marca como duplicada solo la repetición, y quedan 9 filas."
      },
      {
        "text": "0 y 10: la coincidencia de `customerID` por sí sola no basta para considerarla duplicada",
        "feedback": "Las filas son idénticas en todos los campos, de modo que sí se detectan como duplicadas."
      }
    ],
    "answer": 2,
    "justification": "Con el valor por defecto `keep=\"first\"`, `duplicated()` marca solo la segunda aparición de C03 (suma 1) y `drop_duplicates()` deja 9 filas. Verificado con Python. Decidir si un duplicado es un error o un registro legítimo depende de la unidad de análisis.",
    "concept": "duplicados"
  },
  {
    "id": "c02-limpieza-04",
    "topic": "limpieza",
    "slide": "tipos-estandarizacion",
    "difficulty": "intermedia",
    "type": "resultados",
    "prompt": "En el crudo sintético, `Contract` aparece con 6 escrituras distintas, por ejemplo «Month-to-month», «month-to-month», «Month-to-month » (con espacio) y «month to month». Tras aplicar el código mostrado, ¿cuántos valores distintos quedan y qué indica?",
    "code": {
      "language": "python",
      "source": "print(crudo[\"Contract\"].str.strip().str.lower().nunique())"
    },
    "options": [
      {
        "text": "6, porque `strip` y `lower` no cambian la cantidad de valores distintos de la columna",
        "feedback": "Sí la cambian: quitar espacios y unificar mayúsculas fusiona varias escrituras."
      },
      {
        "text": "4: se unifican mayúsculas y espacios, pero «month to month» sigue separado y exige una regla de nomenclatura",
        "feedback": "Correcto: la normalización de forma no basta para variantes de escritura distintas; hace falta una regla explícita."
      },
      {
        "text": "3, que son exactamente las categorías de contrato esperadas y por tanto la limpieza ya terminó en este conjunto de ejemplo",
        "feedback": "Quedan 4: «month to month» (sin guiones) sigue siendo distinto de «month-to-month»."
      },
      {
        "text": "2, porque `lower` fusiona los contratos anuales con los de dos años en una sola categoría",
        "feedback": "`lower` solo cambia mayúsculas; «one year» y «two year» siguen siendo distintos."
      }
    ],
    "answer": 1,
    "justification": "Estandarizar es unificar formato, unidad, nomenclatura y codificación («Adquisición, gestión y gobernanza de datos», p. 59). `strip` y `lower` reducen 6 variantes a 4; «month to month» necesita una regla adicional (por ejemplo, un mapeo explícito a Month-to-month, One year y Two year, las etiquetas del conjunto ajustado). Verificado con Python.",
    "concept": "estandarizacion-datos"
  },
  {
    "id": "c02-limpieza-05",
    "topic": "limpieza",
    "slide": "tipos-estandarizacion",
    "difficulty": "intermedia",
    "type": "codigo",
    "prompt": "Se quiere convertir `TotalCharges` del crudo sintético a número. ¿Qué ocurre con `astype(float)` y qué alternativa deja evidencia de los fallos?",
    "code": {
      "language": "python",
      "source": "crudo[\"TotalCharges\"].astype(float)\n# alternativa\npd.to_numeric(crudo[\"TotalCharges\"], errors=\"coerce\")"
    },
    "options": [
      {
        "text": "`to_numeric(errors=\"coerce\")` elimina del DataFrame las filas con celdas que no son numéricas, sin dejar rastro de ellas",
        "feedback": "Coerce no elimina filas: las celdas inválidas pasan a NaN y la fila permanece."
      },
      {
        "text": "`astype(float)` devuelve NaN para las celdas vacías, igual que lo hace `to_numeric` con coerce, sin lanzar ningún error",
        "feedback": "La conversión estricta no tolera cadenas vacías; el comportamiento tolerante es el de `errors=\"coerce\"`."
      },
      {
        "text": "`astype(float)` convierte las celdas vacías a 0 y continúa sin avisar de ningún problema al usuario del análisis",
        "feedback": "Pandas no convierte «» a 0: lanza un error."
      },
      {
        "text": "`astype(float)` lanza ValueError por la cadena vacía; `pd.to_numeric(errors=\"coerce\")` produce NaN y permite contar los fallos",
        "feedback": "Correcto: la conversión estricta se detiene y la tolerante convierte a NaN, lo que permite cuantificar y decidir."
      }
    ],
    "answer": 3,
    "justification": "Convertir el tipo físico es una transformación con consecuencias: `astype(float)` falla ante «» y « »; `to_numeric(errors=\"coerce\")` los vuelve NaN. Luego se cuentan con `isna()` y se decide qué hacer. Verificado con Python: en el crudo sintético hay 2 NaN tras la conversión.",
    "concept": "tipo-fisico-semantico"
  },
  {
    "id": "c02-limpieza-06",
    "topic": "limpieza",
    "slide": "bitacora-impacto",
    "difficulty": "avanzada",
    "type": "resultados",
    "prompt": "En el crudo sintético, `Churn` vale «Yes» en 4 de 10 filas (40 %). Se elimina la repetición de C03 y se unifica «no» con «No». ¿Qué tasa de «Yes» resulta y qué debe quedar en el registro de transformaciones?",
    "code": {
      "language": "python",
      "source": "sin_duplicado = crudo.drop_duplicates()\nprint(crudo[\"Churn\"].eq(\"Yes\").mean())             # antes: 0.4\nprint(sin_duplicado[\"Churn\"].eq(\"Yes\").mean())    # después"
    },
    "options": [
      {
        "text": "3 de 9, es decir 33,3 %; se registran la fila eliminada, la regla de etiquetas y el cambio de denominador de 10 a 9",
        "feedback": "Correcto: al quitar un «Yes» repetido cambian numerador y denominador, y eso debe quedar anotado."
      },
      {
        "text": "4 de 9, es decir 44,4 %, porque el numerador no cambia al quitar una fila duplicada del conjunto con los datos del ejemplo",
        "feedback": "La fila eliminada era un «Yes» (C03), de modo que el numerador baja de 4 a 3."
      },
      {
        "text": "3 de 10, es decir 30 %, porque el denominador permanece igual al eliminar la fila repetida",
        "feedback": "El denominador también cambia: pasa de 10 a 9 filas."
      },
      {
        "text": "40 %, porque unificar etiquetas y quitar un duplicado no afecta ninguna tasa calculada después",
        "feedback": "Eliminar la repetición de C03 sí cambia la tasa: de 40 % a 33,3 %."
      }
    ],
    "answer": 0,
    "justification": "El duplicado eliminado era un «Yes», así que la tasa baja de 4/10 a 3/9. Un registro de transformaciones indica qué cambió, por qué y con qué impacto (antes y después). Cálculos verificados con Python sobre el dataset sintético.",
    "concept": "registro-transformaciones"
  },
  {
    "id": "c02-limpieza-07",
    "topic": "limpieza",
    "slide": "faltantes-duplicados",
    "difficulty": "avanzada",
    "type": "aplicacion",
    "prompt": "En el sintético, el cliente C09 tiene `tenure` 0 y `TotalCharges` en blanco; el cliente C05, con `tenure` 8, también lo tiene vacío. ¿Qué decisión es más defendible para C09?",
    "options": [
      {
        "text": "Reemplazar por el valor máximo de la columna para no subestimar los cargos de los clientes nuevos y evitar promedios bajos",
        "feedback": "Usar el máximo distorsiona los totales y no tiene justificación de contexto."
      },
      {
        "text": "Imputar la media de los 7 valores válidos de `TotalCharges` (≈ 991,4) porque es lo más simple y evita tener un NaN en la columna",
        "feedback": "La media asignaría cargos que el cliente no tiene; imputar sin entender la causa introduce un dato inventado."
      },
      {
        "text": "Revisar el contexto: con `tenure` 0 aún no hay cargos; fijar 0 con una regla de negocio documentada y dejar C05 como NaN sin imputar",
        "feedback": "Correcto: la causa del faltante guía el tratamiento; C09 tiene explicación de negocio y C05 no, y el relleno se registra."
      },
      {
        "text": "Eliminar todos los clientes con `tenure` 0 sin revisarlos, porque un cliente sin cargos acumulados no aporta al análisis",
        "feedback": "Eliminar sin revisar cambia la población y puede borrar clientes legítimos."
      }
    ],
    "answer": 2,
    "justification": "La imputación (ampliación de literatura externa; el libro «Adquisición, gestión y gobernanza de datos» solo advierte contra inferencias arbitrarias, p. 70, en el contexto de datos maestros; se usa aquí como principio general) no es un trámite automático: la causa del faltante guía el tratamiento. Antes de aplicar la regla de C09, la media de las 7 celdas válidas de `TotalCharges` es ≈ 991,44; con C09 en 0 hay 8 valores y la media es ≈ 867,51 (verificado con Python). C05 sigue como NaN. Ninguna media describe a un cliente nuevo.",
    "concept": "imputacion"
  },
  {
    "id": "c02-limpieza-08",
    "topic": "limpieza",
    "slide": "contingencia-eliminar-filas",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "Con los 9 clientes únicos del conjunto ajustado (`ajustado`: ya con C09 en 0 y C05 en NaN), se aplica `dropna(subset=[\"MonthlyCharges\", \"TotalCharges\"])`. Quedan 7 filas y la tasa de «Yes» pasa de 3/9 (33,3 %) a 1/7 (14,3 %). ¿Qué interpretación es correcta?",
    "code": {
      "language": "python",
      "source": "sin_na = ajustado.dropna(subset=[\"MonthlyCharges\", \"TotalCharges\"])\nprint(len(ajustado), len(sin_na))\nprint(ajustado[\"Churn\"].eq(\"Yes\").mean(), sin_na[\"Churn\"].eq(\"Yes\").mean())"
    },
    "options": [
      {
        "text": "La diferencia se debe a un error de redondeo del cálculo al obtener la media de la columna de abandono del conjunto",
        "feedback": "No es redondeo: se pasó de 3 de 9 a 1 de 7 por quitar dos filas concretas."
      },
      {
        "text": "Nada puede concluirse, porque una tasa solo puede calcularse con la tabla completa original sin ninguna modificación",
        "feedback": "Sí puede concluirse algo: que la eliminación sesgó la tasa y que hay que documentarlo."
      },
      {
        "text": "La eliminación mejoró la calidad: la tasa de 14,3 % es ahora más cercana a la realidad del negocio del conjunto de datos analizado",
        "feedback": "No hay base para afirmar que sea más real; solo cambió la población analizada."
      },
      {
        "text": "Las filas eliminadas no eran aleatorias: las 2 (C05 y C08) eran «Yes», así que eliminarlas cambió la población y la conclusión",
        "feedback": "Correcto: los clientes descartados diferían del resto en la variable de interés."
      }
    ],
    "answer": 3,
    "justification": "Eliminar filas cambia la población. En el conjunto ajustado se descartan C05 y C08 (ambos «Yes»), por lo que la tasa baja de 33,3 % a 14,3 %; C09 se conserva porque su `TotalCharges` es 0 por regla de negocio. Antes de excluir hay que comprender el contexto y registrar el impacto. Cifras verificadas con Python.",
    "concept": "valores-faltantes"
  },
  {
    "id": "c02-lab-01",
    "topic": "lab",
    "slide": "laboratorio-transformacion",
    "difficulty": "basica",
    "type": "aplicacion",
    "prompt": "En el laboratorio se trabaja sobre una copia del conjunto y se conserva el original sin cambios. ¿Cuál es la razón principal?",
    "options": [
      {
        "text": "Permite repetir y auditar cada paso y comparar antes y después sin perder la evidencia original",
        "feedback": "Correcto: conservar el crudo hace la limpieza repetible, auditable y comparable."
      },
      {
        "text": "Reduce el espacio ocupado en disco por los archivos del proyecto y facilita su transporte",
        "feedback": "Mantener dos versiones ocupa más espacio, no menos; el motivo es la trazabilidad."
      },
      {
        "text": "El original deja de ser necesario una vez que se limpia, porque la copia lo reemplaza del todo",
        "feedback": "El original sigue siendo la evidencia; sin él no se puede verificar ni rehacer la limpieza."
      },
      {
        "text": "Pandas impide modificar el DataFrame original en cualquier circunstancia y por diseño del lenguaje",
        "feedback": "Pandas sí permite modificar el original; copiar es una decisión de método."
      }
    ],
    "answer": 0,
    "justification": "Limpiar sobre una copia deja el crudo como referencia. Así se pueden comparar los conteos antes y después, repetir el proceso y justificar cada decisión.",
    "concept": "limpieza-datos"
  },
  {
    "id": "c02-lab-02",
    "topic": "lab",
    "slide": "consultas-recuperacion",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "¿Qué componentes forman una consulta descriptiva bien formulada?",
    "options": [
      {
        "text": "Un gráfico de barras con una paleta de colores accesible y títulos para cada eje del gráfico en este contexto",
        "feedback": "La visualización comunica el resultado; no es el componente central de la consulta."
      },
      {
        "text": "Solo el nombre de la tabla consultada y el nombre de la persona que escribió la consulta",
        "feedback": "Esos datos identifican la consulta, pero no la definen ni permiten interpretarla."
      },
      {
        "text": "Un filtro que selecciona filas, una agrupación opcional y una medida con su numerador y denominador",
        "feedback": "Correcto: qué filas se consideran, por qué categoría se separa y qué se calcula."
      },
      {
        "text": "Una predicción del comportamiento futuro de los clientes, basada en un modelo estadístico",
        "feedback": "Una consulta descriptiva resume lo observado; no predice."
      }
    ],
    "answer": 2,
    "justification": "Una consulta descriptiva responde una pregunta precisa: qué filas (filtro), separadas por qué (agrupación), y qué medida (conteo, proporción, promedio). Sin numerador y denominador claros, la cifra no se interpreta.",
    "concept": "consulta-descriptiva"
  },
  {
    "id": "c02-lab-03",
    "topic": "lab",
    "slide": "consultas-recuperacion",
    "difficulty": "basica",
    "type": "codigo",
    "prompt": "La consulta SQL mostrada cuenta clientes por tipo de contrato. ¿Cuál es el equivalente en Pandas sobre un DataFrame `clientes`?",
    "code": {
      "language": "sql",
      "source": "SELECT Contract, COUNT(*)\nFROM clientes\nGROUP BY Contract;"
    },
    "options": [
      {
        "text": "`clientes.drop_duplicates(\"Contract\")`",
        "feedback": "Deja una fila por categoría, pero no calcula cuántas había."
      },
      {
        "text": "`clientes.groupby(\"Contract\").size()`",
        "feedback": "Correcto: agrupa por la columna y cuenta las filas de cada grupo."
      },
      {
        "text": "`clientes.sort_values(\"Contract\")`",
        "feedback": "Ordena las filas, pero no las agrupa ni las cuenta."
      },
      {
        "text": "`clientes[\"Contract\"].sum()`",
        "feedback": "`sum()` suma valores de una columna; no cuenta filas por categoría."
      }
    ],
    "answer": 1,
    "justification": "GROUP BY con COUNT(*) equivale a `groupby(...).size()` (Pandas, comparación con SQL). La equivalencia ayuda a razonar la consulta: agrupar y contar filas.",
    "concept": "consulta-sql"
  },
  {
    "id": "c02-lab-04",
    "topic": "lab",
    "slide": "simulacion-consultas",
    "difficulty": "intermedia",
    "type": "resultados",
    "prompt": "Con los 9 clientes únicos del sintético, ya ajustados, el código mostrado agrupa por tipo de contrato. Resultado: Month-to-month tiene 3 «Yes» entre 5 clientes, y One year y Two year tienen 0 de 2 cada uno. ¿Qué interpretación respeta el denominador y los límites?",
    "code": {
      "language": "python",
      "source": "print(ajustado.groupby(\"Contract\")[\"Churn\"]\n      .agg(cancelan=lambda s: (s == \"Yes\").sum(), total=\"size\"))"
    },
    "options": [
      {
        "text": "El tipo de contrato mensual causa el 60 % de las cancelaciones de la empresa Telco en general",
        "feedback": "No hay base para causalidad ni para extrapolar a Telco: son 9 filas sintéticas."
      },
      {
        "text": "Los contratos anuales tienen 0 % de riesgo de cancelación en cualquier población de clientes",
        "feedback": "0 de 2 en un conjunto diminuto no permite afirmar riesgo nulo en general."
      },
      {
        "text": "En Month-to-month cancelaron 3 de 5 clientes (60 %); con 9 filas es solo una ilustración y no evidencia de un efecto",
        "feedback": "Correcto: se cita numerador y denominador y se reconoce la limitación de un conjunto sintético pequeño."
      },
      {
        "text": "El 60 % es la proporción de cancelaciones sobre los 9 clientes del conjunto completo y ajustado en el conjunto de ejemplo",
        "feedback": "El 60 % es 3 de 5, dentro del grupo Month-to-month, no 3 de 9."
      }
    ],
    "answer": 2,
    "justification": "La proporción 3/5 = 60 % se calcula dentro del grupo. Con un conjunto sintético de 9 filas no se generaliza: la segmentación describe lo observado. Cifras verificadas con Python.",
    "concept": "segmentacion"
  },
  {
    "id": "c02-lab-05",
    "topic": "lab",
    "slide": "interpretar-resultados",
    "difficulty": "avanzada",
    "type": "codigo",
    "prompt": "En el conjunto ajustado (9 clientes únicos), `MonthlyCharges` ya es numérica y C08 es NaN. El código mostrado filtra los 5 clientes con contrato Month-to-month. ¿Qué devuelve y cómo se interpreta?",
    "code": {
      "language": "python",
      "source": "g = ajustado[ajustado[\"Contract\"] == \"Month-to-month\"]\nprint(g[\"MonthlyCharges\"].mean())"
    },
    "options": [
      {
        "text": "≈ 57,83: el promedio de `MonthlyCharges` calculado sobre toda la tabla, sin considerar el filtro",
        "feedback": "Se filtró el grupo Month-to-month; 57,83 es el promedio de los 8 valores de toda la tabla."
      },
      {
        "text": "≈ 43,66: Pandas omite el NaN de C08, así que el promedio usa 4 de los 5 clientes del grupo",
        "feedback": "Correcto: `mean()` ignora los NaN por defecto, y por eso el denominador efectivo es 4."
      },
      {
        "text": "≈ 34,93: la suma dividida entre los 5 clientes del grupo, con el NaN contado como cero cargos",
        "feedback": "Pandas no cuenta el NaN como 0; lo omite, y divide entre los 4 valores presentes."
      },
      {
        "text": "NaN: basta con que exista un solo valor faltante para que todo el promedio quede indefinido",
        "feedback": "Por defecto `mean()` usa `skipna=True`, así que no devuelve NaN."
      }
    ],
    "answer": 1,
    "justification": "Con `skipna=True` el promedio se calcula con los valores presentes: (29,85 + 53,85 + 70,70 + 20,25) / 4 ≈ 43,66. Siempre conviene verificar con cuántas filas se calculó una medida. Verificado con Python.",
    "concept": "estadistica-descriptiva"
  },
  {
    "id": "c02-lab-06",
    "topic": "lab",
    "slide": "interpretar-resultados",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "En el conjunto ajustado de 9 clientes únicos, `tenure` de C07 era -3 y se convirtió en NaN. El código mostrado calcula la proporción de «Yes» entre clientes con `tenure` menor que 12 y devuelve 3 «Yes» entre 5 clientes (60 %). ¿Qué interpretación es correcta?",
    "code": {
      "language": "python",
      "source": "r = ajustado[ajustado[\"tenure\"] < 12]   # NaN < 12 es False\nprint(r[\"Churn\"].eq(\"Yes\").sum(), len(r))"
    },
    "options": [
      {
        "text": "Que conviene rehacer la consulta con otros filtros hasta lograr una proporción más favorable al argumento que se defiende",
        "feedback": "Ajustar hasta obtener un resultado deseado es manipular la evidencia, no depurarla."
      },
      {
        "text": "Que `tenure` = -3 prueba que el cliente canceló antes de registrarse en la empresa de telefonía y debe contarse aparte",
        "feedback": "Un valor negativo es un error de captura; no se interpreta como un hecho del negocio."
      },
      {
        "text": "La cifra correcta es 3 de 6 (50 %), porque el filtro siempre cuenta a todos los clientes de la tabla, incluidos los nulos",
        "feedback": "El filtro solo selecciona filas donde la condición es verdadera; con NaN es falsa y C07 no entra."
      },
      {
        "text": "C07 queda fuera del filtro sin aviso, porque comparar NaN con 12 da falso; el denominador es 5; conviene declarar el criterio y cuántas filas quedaron fuera",
        "feedback": "Correcto: un NaN no cumple ninguna comparación, así que cambia el denominador de forma silenciosa si no se documenta."
      }
    ],
    "answer": 3,
    "justification": "Sin tratar el -3 habría 3 de 6 (50 %); con la regla «negativo a NaN», C07 sale del filtro y resulta 3 de 5 (60 %). Lo importante es decidir el tratamiento, registrarlo y declarar cuántas filas quedan fuera de cada cifra. Verificado con Python.",
    "concept": "estadistica-descriptiva"
  },
  {
    "id": "c02-gob-01",
    "topic": "gob",
    "slide": "gobernanza-concepto",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "¿Cuál es el aporte distintivo de la gobernanza de datos?",
    "options": [
      {
        "text": "Definir reglas, responsables y decisiones sobre el dato para que su uso sea confiable, sin corregir datos por sí misma",
        "feedback": "Correcto: la gobernanza establece quién decide, con qué reglas y quién responde."
      },
      {
        "text": "Corregir automáticamente valores atípicos y faltantes en cada carga de datos que se realice dentro de los procesos de la organización",
        "feedback": "Corregir es una operación técnica; la gobernanza define las reglas que la orientan."
      },
      {
        "text": "Sustituir a la calidad de datos para que ya no haya necesidad de medirla ni de valorarla",
        "feedback": "Calidad y gobernanza no son lo mismo y deben trabajar juntas («Adquisición, gestión y gobernanza de datos», p. 41)."
      },
      {
        "text": "Acelerar las consultas que se ejecutan sobre el almacén de datos de la organización",
        "feedback": "El rendimiento es un asunto técnico, no el aporte de la gobernanza."
      }
    ],
    "answer": 0,
    "justification": "La gobernanza define reglas, responsables y decisiones. La calidad se evalúa respecto de un propósito y la transformación aplica cambios técnicos; las tres son distintas y se complementan.",
    "concept": "gobernanza-datos"
  },
  {
    "id": "c02-gob-02",
    "topic": "gob",
    "slide": "pilares-marcos",
    "difficulty": "intermedia",
    "type": "conceptual",
    "prompt": "¿Cómo se relacionan la calidad, los metadatos y la seguridad con un marco de gobernanza?",
    "options": [
      {
        "text": "Son lo mismo con distintos nombres, de modo que da igual cuál se use para referirse a ellos",
        "feedback": "No son sinónimos: se refieren a aspectos diferentes del dato."
      },
      {
        "text": "Son componentes que el marco organiza bajo reglas y responsables; ninguno sustituye a los demás",
        "feedback": "Correcto: el marco articula los componentes y define quién responde de cada uno."
      },
      {
        "text": "Son alternativas excluyentes entre sí: basta con implantar solo una de las tres en una organización",
        "feedback": "Cada una cubre un aspecto distinto: confianza en el contenido, comprensión y protección."
      },
      {
        "text": "Solo la seguridad forma parte del marco; la calidad y los metadatos son asuntos puramente técnicos",
        "feedback": "Calidad y metadatos también se gobiernan: requieren reglas y responsables."
      }
    ],
    "answer": 1,
    "justification": "Un marco de gobernanza organiza componentes como calidad, metadatos y seguridad bajo reglas, roles y procesos. DAMA-DMBOK (cap. 3) y otros marcos son literatura externa que sirve de referencia; no son requisitos de la actividad.",
    "concept": "marco-gobernanza"
  },
  {
    "id": "c02-gob-03",
    "topic": "gob",
    "slide": "pilares-marcos",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "¿Qué significan las siglas FAIR en los principios de Wilkinson et al. (2016)?",
    "options": [
      {
        "text": "Federado, agregado, incremental y resiliente, orientado a la arquitectura de sistemas",
        "feedback": "Son términos técnicos de arquitectura, ajenos a los principios FAIR."
      },
      {
        "text": "Gratuito, anónimo, integrado y fiable, orientado a la apertura total de los datos",
        "feedback": "Los principios no exigen gratuidad ni anonimato: un dato FAIR puede ser restringido."
      },
      {
        "text": "Rápido, automatizado, indexado y replicado, orientado al rendimiento de las consultas en el contexto de la gestión de datos",
        "feedback": "Inventa una lectura de las siglas; FAIR no habla de velocidad ni de replicación."
      },
      {
        "text": "Localizable, accesible, interoperable y reutilizable (Findable, Accessible, Interoperable, Reusable)",
        "feedback": "Correcto: los cuatro principios buscan que el dato pueda encontrarse, accederse, combinarse y reutilizarse."
      }
    ],
    "answer": 3,
    "justification": "Los principios FAIR (Findable, Accessible, Interoperable, Reusable) orientan cómo describir y compartir datos. FAIR no equivale a datos abiertos: un dato puede ser accesible bajo condiciones.",
    "concept": "principios-fair"
  },
  {
    "id": "c02-gob-04",
    "topic": "gob",
    "slide": "estandares-datos",
    "difficulty": "intermedia",
    "type": "aplicacion",
    "prompt": "Para el conjunto de Telco sintético se redactan cuatro enunciados. ¿Cuál es un estándar de datos?",
    "options": [
      {
        "text": "«Solo el área de analítica puede consultar Churn, con fines de retención de clientes de la empresa dentro del conjunto de ejemplo»",
        "feedback": "Es una política de acceso y uso: indica quién y con qué propósito."
      },
      {
        "text": "«Cada lunes se actualiza el conjunto y se rechazan las filas con identificador de cliente repetido»",
        "feedback": "Es un procedimiento de gestión: frecuencia y validaciones."
      },
      {
        "text": "«Churn se codifica como Yes o No; tenure es un entero en meses y no puede ser negativo; MonthlyCharges usa punto decimal»",
        "feedback": "Correcto: define formatos, codificación y reglas de valor para los campos."
      },
      {
        "text": "«Se prohíbe compartir el conjunto con terceros sin autorización expresa del propietario del dato»",
        "feedback": "Es una política: regula el acceso, no define formatos ni codificación."
      }
    ],
    "answer": 2,
    "justification": "Un estándar de datos fija formatos y codificación («Adquisición, gestión y gobernanza de datos», p. 43; Ruta S1, p. 3). La política regula acceso y uso; el procedimiento define cómo y cuándo se gestiona. Los ejemplos son ilustrativos y no resuelven la Actividad 1.1.",
    "concept": "estandar-datos"
  },
  {
    "id": "c02-gob-05",
    "topic": "gob",
    "slide": "politicas-procedimientos",
    "difficulty": "intermedia",
    "type": "aplicacion",
    "prompt": "En la institución ficticia con datos de matrícula, ¿cuál enunciado corresponde a un procedimiento de gestión con frecuencia de actualización y validaciones mínimas?",
    "options": [
      {
        "text": "«Cada semana se actualiza la matrícula y, antes de publicarla, se verifica que el ID sea único y las notas estén entre 0 y 5»",
        "feedback": "Correcto: incluye frecuencia y validaciones concretas antes de publicar."
      },
      {
        "text": "«La vicerrectoría académica es la propietaria de los datos de matrícula y de las notas de la institución, y responde por ellos»",
        "feedback": "Es la asignación de un rol, no un procedimiento."
      },
      {
        "text": "«Solo coordinación académica puede consultar las notas, con fines de acompañamiento estudiantil y de seguimiento de casos»",
        "feedback": "Es una política de acceso y uso (quién y para qué), no un procedimiento."
      },
      {
        "text": "«El código de programa tiene cuatro dígitos, es texto, es obligatorio y no contiene espacios intermedios ni finales»",
        "feedback": "Es un estándar de datos: formato y codificación."
      }
    ],
    "answer": 0,
    "justification": "Un procedimiento describe cómo y cada cuánto se gestiona el dato y qué se valida. La frecuencia de actualización no la define la fuente; debe decidirse y justificarse para cada conjunto. Ejemplo ilustrativo, sin resolver la Actividad 1.1.",
    "concept": "procedimiento-datos"
  },
  {
    "id": "c02-gob-06",
    "topic": "gob",
    "slide": "ciclo-gobernanza",
    "difficulty": "intermedia",
    "type": "conceptual",
    "prompt": "¿Por qué se presenta la gobernanza como un ciclo y no como un documento?",
    "options": [
      {
        "text": "Porque el ciclo elimina la necesidad de asignar responsables concretos para cada decisión del dato en la práctica",
        "feedback": "Al contrario: los roles se definen en el establecimiento y se asignan en la implementación."
      },
      {
        "text": "Porque solo el equipo técnico participa y no requiere decisiones de otras áreas de la organización",
        "feedback": "La gobernanza es organizacional: involucra a quienes deciden y responden por el dato."
      },
      {
        "text": "Porque cada documento de gobernanza caduca automáticamente a los 30 días de haber sido redactado",
        "feedback": "No existe ese plazo; la vigencia depende de los cambios del dato y de la organización."
      },
      {
        "text": "Porque tras establecer e implementar reglas hay que monitorear, auditar y mejorar de forma continua",
        "feedback": "Correcto: el ciclo (establecer, implementar, monitorear, mejorar) mantiene vivas las reglas."
      }
    ],
    "answer": 3,
    "justification": "La gobernanza se sostiene en un ciclo continuo: establecimiento, implementación, monitoreo y mejora. Redactar el documento es solo el inicio.",
    "concept": "ciclo-gobernanza"
  },
  {
    "id": "c02-gob-07",
    "topic": "gob",
    "slide": "contingencia-datos-personales",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "En el piloto de deserción de la institución ficticia, un analista pide acceso a nombres, documentos de identidad y notas de todos los estudiantes. ¿Qué decisión de política de acceso es más defendible?",
    "options": [
      {
        "text": "Conceder el mínimo necesario para el propósito declarado, con identificadores seudonimizados, aprobación del Data Owner, registro de accesos y consulta de la normativa (Ley 1581 de 2012, mención general)",
        "feedback": "Correcto: acceso mínimo, propósito declarado, aprobación y registro; sin asesoría legal."
      },
      {
        "text": "Concederlo todo, porque el analista pertenece a la institución, es de confianza y necesita agilidad para cumplir con los plazos del proyecto",
        "feedback": "La confianza no sustituye al principio de mínimo acceso ni a la aprobación del propietario."
      },
      {
        "text": "Enviar el archivo completo por correo para que el trabajo avance sin demora y sin trámites previos de aprobación ni revisión del contenido",
        "feedback": "Enviarlo por correo multiplica copias sin control y viola el acceso mínimo."
      },
      {
        "text": "Negar para siempre cualquier acceso a datos personales, aunque exista un propósito legítimo y declarado y haya salvaguardas suficientes",
        "feedback": "Una negativa absoluta bloquea usos legítimos; la política regula cómo y con qué condiciones."
      }
    ],
    "answer": 0,
    "justification": "La política de acceso y uso define quién accede, a qué y con qué propósito («Adquisición, gestión y gobernanza de datos», p. 43). Con datos personales se aplica el mínimo necesario y se deja registro. La Ley 1581 de 2012 se menciona de forma general; esto no constituye asesoría legal.",
    "concept": "proteccion-datos-personales"
  },
  {
    "id": "c02-gob-08",
    "topic": "gob",
    "slide": "contingencia-linaje",
    "difficulty": "intermedia",
    "type": "arquitectura",
    "prompt": "Un indicador del tablero cambió tras ajustar una regla de limpieza y nadie recuerda por qué. ¿Qué recurso permite explicar el cambio?",
    "options": [
      {
        "text": "El nombre comercial de la herramienta con la que se construyó el tablero de indicadores en uso",
        "feedback": "La herramienta no dice qué reglas se aplicaron al dato."
      },
      {
        "text": "El linaje y el registro de transformaciones: de qué fuente proviene el dato, qué pasos se aplicaron y quién aprobó la regla",
        "feedback": "Correcto: el linaje permite reconstruir el recorrido del dato y justificar el cambio."
      },
      {
        "text": "Repetir la consulta una y otra vez hasta que reproduzca el valor que mostraba el tablero antes, una vez publicado en el tablero de la organización",
        "feedback": "Ajustar hasta coincidir oculta el problema en lugar de explicarlo."
      },
      {
        "text": "El tamaño en megabytes del archivo que alimenta el tablero de indicadores de la organización",
        "feedback": "El tamaño no explica un cambio de valor."
      }
    ],
    "answer": 1,
    "justification": "El linaje documenta el origen y las transformaciones de un dato (Clase 01); junto con el registro de transformaciones permite explicar variaciones. Las herramientas lo apoyan, pero no sustituyen el criterio ni los responsables.",
    "concept": "linaje"
  },
  {
    "id": "c02-roles-01",
    "topic": "roles",
    "slide": "roles-owner-steward",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "Según la fuente institucional («Adquisición, gestión y gobernanza de datos», p. 44), ¿cómo se describe al Data Owner?",
    "options": [
      {
        "text": "El analista que escribe las consultas del tablero y prepara los informes para la dirección",
        "feedback": "Un analista usa el dato; no es responsable de su uso estratégico."
      },
      {
        "text": "El administrador de la base de datos que gestiona los servidores y la infraestructura de la plataforma",
        "feedback": "Es un rol técnico de infraestructura distinto de Data Owner."
      },
      {
        "text": "Propietario del dato, responsable del uso estratégico del activo",
        "feedback": "Correcto: decide sobre el uso del conjunto y responde por él."
      },
      {
        "text": "La persona que ejecuta a diario las tareas de limpieza y carga de los datos de la organización",
        "feedback": "Esa descripción corresponde más bien al Data Steward."
      }
    ],
    "answer": 2,
    "justification": "El Data Owner es el propietario del dato y responde por su uso estratégico. El Data Steward gestiona las operaciones del dato («Adquisición, gestión y gobernanza de datos», p. 41 y 44; Ruta S1, p. 3 y 6).",
    "concept": "data-owner"
  },
  {
    "id": "c02-roles-02",
    "topic": "roles",
    "slide": "roles-owner-steward",
    "difficulty": "intermedia",
    "type": "conceptual",
    "prompt": "¿Qué distingue al Data Steward (administrador de datos) de un administrador de base de datos (DBA)?",
    "options": [
      {
        "text": "El steward gestiona el dato como activo (definiciones, validaciones, calidad operativa); el DBA administra la infraestructura de la base",
        "feedback": "Correcto: el steward cuida el dato; el DBA, la plataforma que lo aloja."
      },
      {
        "text": "No hay diferencia alguna: son dos nombres distintos para designar exactamente el mismo cargo en la organización dentro de la estructura de la organización",
        "feedback": "Se confunden con facilidad, pero sus responsabilidades difieren."
      },
      {
        "text": "El steward aprueba el presupuesto de la plataforma y el DBA define el significado de cada uno de los campos",
        "feedback": "Los papeles están invertidos: definir significado es del steward; presupuesto, de otra instancia."
      },
      {
        "text": "El steward decide quién es el propietario del dato y el DBA se limita a validar esa decisión posteriormente",
        "feedback": "El steward no designa al owner; los roles se definen en el establecimiento y se asignan en la implementación del ciclo."
      }
    ],
    "answer": 0,
    "justification": "El Data Steward (administrador de datos) gestiona operaciones del dato según las reglas del owner («Adquisición, gestión y gobernanza de datos», p. 44). No debe confundirse con el DBA, que administra bases de datos.",
    "concept": "data-steward"
  },
  {
    "id": "c02-roles-03",
    "topic": "roles",
    "slide": "caso-gobernanza",
    "difficulty": "intermedia",
    "type": "caso",
    "prompt": "En la institución ficticia se presentan tres tareas: (a) autorizar el uso del conjunto de deserción en un piloto; (b) corregir duplicados en la tabla de matrícula; (c) validar cada semana el formato del código de programa. Solo están nombrados los dos roles de la fuente. ¿Qué asignación es coherente?",
    "options": [
      {
        "text": "(a) y (b) Data Steward; (c) Data Owner, porque validar formatos exige autoridad sobre el activo",
        "feedback": "Autorizar el uso no es una tarea operativa, y validar formatos tampoco corresponde al owner."
      },
      {
        "text": "(a) Data Steward; (b) y (c) Data Owner, porque corregir y validar son decisiones estratégicas",
        "feedback": "Se invierten los roles: autorizar es del owner y corregir y validar, del steward."
      },
      {
        "text": "(a) Data Owner; (b) y (c) Data Steward",
        "feedback": "Correcto: autorizar el uso es una decisión del propietario y las tareas operativas corresponden al administrador de datos."
      },
      {
        "text": "(a), (b) y (c) Data Owner, porque todo el conjunto pertenece al propietario y debe hacerlo él",
        "feedback": "El owner decide, pero las operaciones cotidianas las gestiona el steward."
      }
    ],
    "answer": 2,
    "justification": "La fuente institucional distingue al propietario (uso estratégico, autorización) del administrador (operaciones, calidad operativa). Con solo esos dos roles, el steward coordina y gestiona la implementación con el equipo técnico; en el modelo externo ese equipo se nombra Data Custodian. En un caso real los límites pueden variar; la asignación se justifica y se documenta.",
    "concept": "data-owner"
  },
  {
    "id": "c02-roles-04",
    "topic": "roles",
    "slide": "caso-gobernanza",
    "difficulty": "avanzada",
    "type": "arquitectura",
    "prompt": "Una docente propone ampliar el caso con un Data Custodian y una matriz RACI. ¿Cómo debe tratarse esa propuesta en el curso?",
    "options": [
      {
        "text": "Como un error conceptual, porque RACI no existe como herramienta en la gestión de datos ni en proyectos de ningún tipo",
        "feedback": "RACI es una herramienta conocida; simplemente no es parte de la fuente institucional."
      },
      {
        "text": "Como norma universal que toda organización debe adoptar tal cual, sin adaptarla a su estructura propia ni a su tamaño",
        "feedback": "Los roles varían entre organizaciones; no hay norma universal."
      },
      {
        "text": "Como requisito de la Actividad 1.1, porque la rúbrica exige presentar siempre una matriz RACI completa y detallada",
        "feedback": "La ruta pide roles Owner y Steward; no menciona RACI."
      },
      {
        "text": "Como ampliación externa (p. ej., DAMA-DMBOK), útil para detallar responsabilidades, no exigida por la fuente institucional",
        "feedback": "Correcto: se rotula como ampliación externa y no como requisito."
      }
    ],
    "answer": 3,
    "justification": "Data Custodian y RACI (DAMA-DMBOK, cap. 3: literatura externa) pueden detallar responsabilidades, pero la fuente institucional solo pide Data Owner y Data Steward. Se presentan siempre rotulados como ampliación.",
    "concept": "matriz-raci"
  },
  {
    "id": "c02-actividad-01",
    "topic": "actividad",
    "slide": "actividad",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "¿Qué elementos de gobernanza pide la Actividad 1.1 según la ruta (Ruta S1, p. 3)?",
    "options": [
      {
        "text": "Solo un diagrama del proceso ETL y un modelo predictivo sobre el conjunto de datos analizado, sin documentar reglas ni responsables",
        "feedback": "No son elementos de gobernanza ni los pide la ruta."
      },
      {
        "text": "Estándar de datos, política de acceso y uso, procedimiento con frecuencia y validaciones mínimas, y roles Owner y Steward",
        "feedback": "Correcto: son los cuatro elementos que la ruta exige para el criterio de gobernanza."
      },
      {
        "text": "Únicamente una lista de consultas escritas en SQL con sus resultados para cada columna del conjunto, sin más documentos",
        "feedback": "Las consultas pertenecen a otro criterio de la rúbrica."
      },
      {
        "text": "Un plan de infraestructura con servidores, costos de licencias y calendario de adquisiciones técnicas para el proyecto",
        "feedback": "La actividad no pide plan de infraestructura."
      }
    ],
    "answer": 1,
    "justification": "La ruta pide estándar, política de acceso y uso, procedimiento (frecuencia y validaciones mínimas) y roles Owner y Steward. Esta pregunta orienta; no resuelve la actividad.",
    "concept": "gobernanza-datos"
  },
  {
    "id": "c02-actividad-02",
    "topic": "actividad",
    "slide": "actividad",
    "difficulty": "intermedia",
    "type": "aplicacion",
    "prompt": "Un compañero quiere entregar el CSV ajustado sin explicar qué hizo. ¿Qué falta para sustentar la limpieza?",
    "options": [
      {
        "text": "Solo un nombre de archivo que incluya la palabra «final» para distinguirlo del resto de las versiones",
        "feedback": "Un nombre no documenta ninguna decisión."
      },
      {
        "text": "Un registro de transformaciones que indique qué cambió, por qué y con qué impacto antes y después",
        "feedback": "Correcto: el registro vuelve el proceso verificable y repetible."
      },
      {
        "text": "Nada más: si el archivo quedó limpio, el proceso que lo produjo es irrelevante para quien lo evalúe",
        "feedback": "Sin registro no se puede verificar ni justificar ningún cambio."
      },
      {
        "text": "Reemplazar el original por el ajustado para evitar confusiones entre las distintas versiones del archivo",
        "feedback": "Sobrescribir destruye la evidencia y la trazabilidad."
      }
    ],
    "answer": 1,
    "justification": "El registro de transformaciones documenta qué cambió, por qué y con qué impacto. Es la evidencia de que la limpieza fue una decisión y no un reemplazo silencioso.",
    "concept": "registro-transformaciones"
  },
  {
    "id": "c02-actividad-03",
    "topic": "actividad",
    "slide": "actividad",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "Un estudiante entrega cinco consultas que solo muestran conteos, sin denominador ni interpretación. ¿Por qué es débil esa entrega?",
    "options": [
      {
        "text": "Porque una cifra sin población, denominador e interpretación no es evidencia: hay que decir qué filas cuenta y qué significa",
        "feedback": "Correcto: la interpretación con numerador y denominador es parte de la consulta descriptiva."
      },
      {
        "text": "Porque la interpretación de resultados solo se pide en el criterio de gobernanza de la rúbrica de la ruta dentro de la ruta de aprendizaje",
        "feedback": "Interpretar resultados es parte del análisis descriptivo."
      },
      {
        "text": "Porque un conteo nunca puede considerarse una consulta válida dentro de un análisis descriptivo básico",
        "feedback": "Un conteo es válido, pero necesita contexto para interpretarse."
      },
      {
        "text": "Porque cinco consultas son siempre insuficientes si no se incluye además un modelo predictivo completo",
        "feedback": "Una consulta descriptiva no necesita modelo predictivo."
      }
    ],
    "answer": 0,
    "justification": "Una consulta es una pregunta precisa con filtro, agrupación y medida. Su resultado se interpreta con numerador, denominador y límites. Esta pregunta orienta; no resuelve la Actividad 1.1.",
    "concept": "consulta-descriptiva"
  },
  {
    "id": "c02-close-01",
    "topic": "close",
    "slide": "sintesis",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "¿Cuál es la mejor síntesis de la Clase 02?",
    "options": [
      {
        "text": "Limpiar siempre elimina los problemas de los datos y vuelve innecesaria la gobernanza en la organización en cualquier caso",
        "feedback": "Limpiar no define reglas ni responsables."
      },
      {
        "text": "La gobernanza es un documento que se redacta y se firma una sola vez para luego archivarlo",
        "feedback": "Es un ciclo continuo, no un documento."
      },
      {
        "text": "ELT reemplaza a ETL y a la limpieza en todos los casos y en todos los tipos de organización",
        "feedback": "ELT no reemplaza nada: es otro patrón, con ventajas y límites."
      },
      {
        "text": "Transformar con evidencia y registro, valorar la calidad según el propósito y gobernar con reglas y responsables",
        "feedback": "Correcto: integra transformación, calidad y gobernanza como ejes distintos y complementarios."
      }
    ],
    "answer": 3,
    "justification": "La síntesis recupera los tres ejes: transformación técnica, calidad y gobernanza organizacional. Cada uno responde a una pregunta distinta.",
    "concept": "gobernanza-datos"
  },
  {
    "id": "c02-close-02",
    "topic": "close",
    "slide": "sintesis",
    "difficulty": "intermedia",
    "type": "caso",
    "prompt": "Telco muestra un tablero con una tasa de cancelación del 33,3 % y un directivo pregunta si es confiable. ¿Qué respuesta es más sólida?",
    "options": [
      {
        "text": "Pedir que no se mencione el duplicado eliminado, porque los detalles del tratamiento confunden más de lo que ayudan",
        "feedback": "Ocultar un paso viola la trazabilidad."
      },
      {
        "text": "Responder que es confiable porque Pandas hizo el cálculo y las herramientas no suelen equivocarse en operaciones tan simples",
        "feedback": "Una herramienta no garantiza que la regla aplicada sea correcta."
      },
      {
        "text": "Mostrar el registro: fuente, transformaciones (duplicado eliminado, etiquetas unificadas), denominador de 9 clientes y límites del conjunto sintético",
        "feedback": "Correcto: la confianza se apoya en evidencia verificable."
      },
      {
        "text": "Pedir que se recalcule con otra herramienta hasta obtener un valor más alto que el actual del tablero para presentarlo",
        "feedback": "Buscar un valor deseado es manipulación, no verificación."
      }
    ],
    "answer": 2,
    "justification": "Una cifra se acepta como evidencia cuando se conocen su fuente, las transformaciones y los límites. Ese es el valor del registro de transformaciones y del linaje. Los datos son sintéticos.",
    "concept": "evidencia"
  },
  {
    "id": "c02-close-03",
    "topic": "close",
    "slide": "sintesis",
    "difficulty": "avanzada",
    "type": "aplicacion",
    "prompt": "Un estudiante afirma que, tras limpiar el conjunto, este «quedó gobernado». ¿Qué le falta a esa afirmación?",
    "options": [
      {
        "text": "Estándar, política, procedimiento y roles asignados, mantenidos en un ciclo de revisión: limpiar es un paso técnico puntual",
        "feedback": "Correcto: la gobernanza es un marco continuo de reglas y responsables."
      },
      {
        "text": "Solo guardar el archivo resultante en un formato de mayor tamaño y con más columnas descriptivas",
        "feedback": "El tamaño o el formato no tienen relación con la gobernanza."
      },
      {
        "text": "Solo un tablero con más gráficos que muestre los resultados de la limpieza a toda la organización",
        "feedback": "Un tablero comunica; no establece reglas."
      },
      {
        "text": "Nada: limpiar un conjunto de datos equivale a gobernarlo, porque deja de haber errores que atender en el conjunto de datos limpio",
        "feedback": "Limpiar es una transformación técnica puntual; no define reglas ni responsables."
      }
    ],
    "answer": 0,
    "justification": "Limpiar es transformación técnica; gobernar exige reglas (estándar, política, procedimiento), responsables (Owner y Steward) y un ciclo de monitoreo y mejora.",
    "concept": "ciclo-gobernanza"
  }
] });
