/* Clase 05 · banco de preguntas formativas (no evaluativas). Contrato: docs/fases/02/contratos.md §2.4.
   Escenario sintético: operador ficticio de telecomunicaciones (cartera de clientes, facturación, lecturas de sensores y registro de decisiones).
   Ninguna pregunta cita resultados de los laboratorios (experimentos.json, expected.json): las cifras son autocontenidas y verificables a mano.
   No reproducen el cuestionario final oficial ni resuelven la Actividad 2.1; las dos preguntas del tema «actividad» son orientación sin criterios de rúbrica.
   Anomalía no es error confirmado; un hash prueba integridad frente a un valor previo, no veracidad; una cadena local no es una blockchain distribuida;
   la inmutabilidad es práctica y depende de supuestos; el data drift no implica degradación; los umbrales de PSI son convención;
   la accuracy de clasificación no es la exactitud de la Clase 03; la automatización determinista no es IA.
   Las preguntas del tema «repaso» integran las cinco clases. Isolation Forest, z-score, IQR, drift, PSI, KS, hashes y consenso son profundización. */
AcademicRegistry.define('05', { questions: [
  {
    "id": "c05-conexion-01",
    "topic": "conexion",
    "slide": "introduccion",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "Las clases 01 a 04 trataron la calidad y la integración de los datos. ¿Qué cambia cuando esos datos alimentan un modelo de Machine Learning?",
    "options": [
      {
        "text": "Los modelos corrigen por sí solos los defectos de los datos si tienen suficientes filas para entrenar",
        "feedback": "Un modelo no distingue un dato defectuoso de uno correcto: aprende de ambos."
      },
      {
        "text": "Los defectos dejan de ser solo un problema de informe: el modelo los aprende y los reproduce",
        "feedback": "Correcto: el modelo aprende de lo que recibe, de modo que los defectos se convierten en comportamiento del modelo."
      },
      {
        "text": "Las reglas de calidad de la Clase 03 dejan de ser necesarias porque el modelo las reemplaza al entrenarse con datos históricos",
        "feedback": "Las reglas siguen siendo necesarias: controlan lo que entra al modelo y lo que sale de él."
      },
      {
        "text": "La calidad solo importa al final, cuando se presentan las métricas del modelo a la dirección",
        "feedback": "La calidad condiciona el entrenamiento, la evaluación y la inferencia, no solo la presentación."
      }
    ],
    "answer": 1,
    "justification": "El libro «Adquisición, gestión y gobernanza de datos» asocia la mala calidad con sesgos en los modelos de ML (p. 55) y la incompletitud con ruido y errores en los modelos predictivos (p. 57). Un modelo aprende de los datos que recibe, con sus defectos. Elaboración didáctica sobre el escenario sintético del operador ficticio.",
    "concept": "calidad-datos-ml"
  },
  {
    "id": "c05-conexion-02",
    "topic": "conexion",
    "slide": "puente-clases",
    "difficulty": "intermedia",
    "type": "aplicacion",
    "prompt": "La tabla integrada de la Clase 04 pasó todas sus reglas de calidad. Antes de entrenar un modelo con ella, ¿qué sigue sin comprobarse?",
    "options": [
      {
        "text": "Si la unión usó el tipo de JOIN que lleva el nombre del modelo que se va a entrenar después",
        "feedback": "El nombre del modelo no depende del tipo de JOIN usado."
      },
      {
        "text": "Si se pueden usar también las filas de prueba para entrenar y aprovechar todos los datos",
        "feedback": "Usar la prueba para entrenar invalida la evaluación."
      },
      {
        "text": "Si el archivo se puede exportar a CSV, único formato que un modelo puede leer sin conversión",
        "feedback": "Los modelos leen datos de muchos formatos; el formato no sustituye la calidad."
      },
      {
        "text": "Si las filas representan a la población de uso y si la variable objetivo es confiable",
        "feedback": "Correcto: una tabla válida puede tener sesgos de cobertura o etiquetas con errores que las reglas de formato no detectan."
      }
    ],
    "answer": 3,
    "justification": "Cumplir reglas de validez, unicidad o consistencia no garantiza que la muestra sea representativa ni que la etiqueta refleje la realidad. Son problemas específicos de la calidad para ML (sesgos y errores de etiquetado). Elaboración didáctica.",
    "concept": "calidad-datos-ml"
  },
  {
    "id": "c05-conexion-03",
    "topic": "conexion",
    "slide": "puente-clases",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "¿Qué aporta la gobernanza a un proyecto con IA que no aporta el algoritmo por sí solo?",
    "options": [
      {
        "text": "Responsables, políticas y evidencia sobre qué datos se usan, quién decide y cómo se verifica lo propuesto",
        "feedback": "Correcto: la gobernanza define roles, reglas y registros alrededor del modelo."
      },
      {
        "text": "Una exactitud garantizada, porque el algoritmo elegido ya incorpora las políticas de la organización",
        "feedback": "Ningún algoritmo garantiza la exactitud por sí mismo ni incorpora las políticas."
      },
      {
        "text": "La eliminación de la revisión de alertas, porque la IA decide con autoridad propia sobre los datos de la empresa",
        "feedback": "La IA propone; la decisión corresponde a un rol con autoridad."
      },
      {
        "text": "Una forma de no documentar las transformaciones, ya que el modelo guarda su propio historial interno",
        "feedback": "Documentar las transformaciones sigue siendo necesario para la trazabilidad."
      }
    ],
    "answer": 0,
    "justification": "La gobernanza de datos (Clase 02) establece roles, políticas y evidencias. En un proyecto con IA esos elementos son todavía más importantes porque el sistema produce señales con error que alguien debe revisar y asumir. Elaboración didáctica.",
    "concept": "gobernanza-datos"
  },
  {
    "id": "c05-conexion-04",
    "topic": "conexion",
    "slide": "introduccion",
    "difficulty": "intermedia",
    "type": "conceptual",
    "prompt": "La Clase 03 definió la «exactitud (Accuracy)» como dimensión de calidad y la Clase 04 la «accuracy» de un clasificador. ¿Qué relación hay entre ambas?",
    "options": [
      {
        "text": "Son el mismo concepto con dos nombres, así que una cifra de una sirve igual para la otra en cualquier informe",
        "feedback": "No son intercambiables: una describe datos y la otra, predicciones."
      },
      {
        "text": "La exactitud de la Clase 03 es la accuracy del modelo calculada sobre cada columna del dataset de entrenamiento",
        "feedback": "La exactitud de un dato no se calcula con un modelo, sino contra una fuente de referencia."
      },
      {
        "text": "Son conceptos distintos: la primera compara el dato con la realidad y la segunda cuenta aciertos del modelo",
        "feedback": "Correcto: comparten el nombre en inglés, pero miden cosas diferentes."
      },
      {
        "text": "La accuracy de clasificación mide la calidad de las etiquetas y la exactitud mide la calidad del modelo",
        "feedback": "Es al revés de lo que mide cada una, y además se confunden dos objetos distintos."
      }
    ],
    "answer": 2,
    "justification": "La exactitud de la Clase 03 mide si un valor refleja la realidad y se verifica contra una fuente de referencia. La accuracy de clasificación (Clase 04) es la proporción de predicciones correctas de un modelo. La coincidencia de nombres en inglés es un riesgo de confusión.",
    "concept": "accuracy-clasificacion"
  },
  {
    "id": "c05-conexion-05",
    "topic": "conexion",
    "slide": "puente-clases",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "Un modelo del operador ficticio produce predicciones llamativas para un grupo de clientes. ¿Qué evidencia de las clases anteriores ayuda a investigar el origen del problema?",
    "options": [
      {
        "text": "Solo el algoritmo elegido, porque el origen de los datos no influye en las predicciones del modelo",
        "feedback": "El origen y las transformaciones sí influyen en lo que el modelo recibe."
      },
      {
        "text": "El número de columnas del archivo final, sin necesidad de conocer su procedencia ni su historial",
        "feedback": "El número de columnas no permite rastrear un defecto."
      },
      {
        "text": "El linaje y el registro de transformaciones: de qué fuente salió el dato y qué se le hizo antes",
        "feedback": "Correcto: permiten reconstruir el camino del dato y ubicar dónde se introdujo el defecto."
      },
      {
        "text": "La apariencia del tablero con el que se presentan las métricas a la dirección de la empresa",
        "feedback": "La presentación no ayuda a investigar el origen."
      }
    ],
    "answer": 2,
    "justification": "El linaje (Clase 01) y el registro de transformaciones (Clase 02) permiten reconstruir la ruta de un dato. En un modelo, esa trazabilidad es indispensable para explicar una predicción o un fallo. «Adquisición, gestión y gobernanza de datos», p. 46 (trazabilidad y linaje).",
    "concept": "linaje"
  },
  {
    "id": "c05-avanzadas-01",
    "topic": "avanzadas",
    "slide": "adquisicion-avanzada",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "¿Cuál de estos retos del web scraping señala el libro «Adquisición, gestión y gobernanza de datos»?",
    "options": [
      {
        "text": "Un cambio en la estructura HTML del sitio puede romper el script de extracción",
        "feedback": "Correcto: el libro advierte que pequeños cambios en etiquetas o jerarquías provocan fallos en los scripts (p. 76)."
      },
      {
        "text": "Que solo puede obtener datos privados y nunca los de páginas públicas",
        "feedback": "El scraping se usa para reunir datos públicos de portales, medios o instituciones."
      },
      {
        "text": "Que devuelve siempre datos estructurados y validados, por lo que no requiere limpieza",
        "feedback": "El libro indica lo contrario: los datos suelen llegar incompletos o con formatos distintos."
      },
      {
        "text": "Que no exige revisar políticas de uso porque todo contenido web puede extraerse libremente",
        "feedback": "El libro subraya los aspectos éticos y legales: no todos los sitios permiten la extracción."
      }
    ],
    "answer": 0,
    "justification": "El libro «Adquisición, gestión y gobernanza de datos» (p. 76, recuadro «¿Sabías qué?») señala la variabilidad del HTML, las tablas parecidas, el contenido cargado con JavaScript, los datos incompletos y los aspectos éticos y legales.",
    "concept": "web-scraping"
  },
  {
    "id": "c05-avanzadas-02",
    "topic": "avanzadas",
    "slide": "adquisicion-avanzada",
    "difficulty": "intermedia",
    "type": "aplicacion",
    "prompt": "El script del operador ficticio devolvió 0 filas tras el rediseño de un portal y la corrida terminó sin error técnico. ¿Qué control habría evitado cargar ese resultado como válido?",
    "options": [
      {
        "text": "Dar por buena la corrida, pues terminar sin error técnico indica que los datos están completos",
        "feedback": "Terminar sin error no implica completitud."
      },
      {
        "text": "Aumentar la frecuencia del script para que los vacíos se compensen solos con más corridas",
        "feedback": "Repetir una extracción rota solo repite el vacío."
      },
      {
        "text": "Borrar el historial de corridas anteriores para evitar comparaciones que generen alertas",
        "feedback": "El historial es la referencia que permite detectar la desviación."
      },
      {
        "text": "Comparar el número de filas con lo esperado y enviar a cuarentena la corrida que no cumple",
        "feedback": "Correcto: un control de volumen y de esquema convierte un fallo silencioso en una alerta."
      }
    ],
    "answer": 3,
    "justification": "Automatizar la captura no automatiza la validación: una tarea que corre sola también falla sola. Se necesitan controles de volumen, esquema y cuarentena, y registro por corrida. Elaboración didáctica; reto señalado en el libro (p. 76).",
    "concept": "automatizacion-adquisicion"
  },
  {
    "id": "c05-avanzadas-03",
    "topic": "avanzadas",
    "slide": "adquisicion-avanzada",
    "difficulty": "intermedia",
    "type": "conceptual",
    "prompt": "¿Qué diferencia principal presenta la integración de API frente al web scraping según el libro?",
    "options": [
      {
        "text": "La API no necesita validación porque siempre entrega datos de calidad, ya que el sistema que la expone los controla",
        "feedback": "Aun con una API hay que validar esquema, versión y completitud."
      },
      {
        "text": "La API da acceso directo y confiable a datos estructurados; el scraping depende de una página que cambia",
        "feedback": "Correcto: la API usa un contrato de petición y respuesta, el scraping lee páginas pensadas para otro fin."
      },
      {
        "text": "El scraping usa protocolos estándar como REST o GraphQL y la API no, por eso es más confiable",
        "feedback": "Son los protocolos que el libro asocia con las API."
      },
      {
        "text": "La API sirve solo para datos no estructurados, como imágenes o textos libres de usuarios",
        "feedback": "El libro habla de datos estructurados entre aplicaciones."
      }
    ],
    "answer": 1,
    "justification": "El libro «Adquisición, gestión y gobernanza de datos» (p. 73) describe las integraciones de API como acceso directo y confiable a datos estructurados entre aplicaciones, con protocolos como REST o GraphQL. Confiable no significa exento de validación.",
    "concept": "integracion-api"
  },
  {
    "id": "c05-avanzadas-04",
    "topic": "avanzadas",
    "slide": "adquisicion-avanzada",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "En la simulación de adquisición, una ventana de 5 minutos con 2 de tolerancia ya cerró y llega una lectura que le pertenecía. ¿Cómo la trata el procesamiento por flujo?",
    "options": [
      {
        "text": "La incorpora en silencio al promedio ya publicado, sin avisar de que cambió",
        "feedback": "Cambiar un resultado ya publicado sin registro rompe la trazabilidad."
      },
      {
        "text": "La descarta sin registrarla, para que las ventanas siempre coincidan con el lote",
        "feedback": "Descartar sin registro oculta información y no es trazable."
      },
      {
        "text": "La marca como duplicado de otra lectura y la elimina de la cuenta",
        "feedback": "Un evento tardío no es un duplicado."
      },
      {
        "text": "La informa como tardía, aparte de los aceptados de la ventana cerrada",
        "feedback": "Correcto: el flujo no reescribe una ventana cerrada; reporta el evento tardío por separado."
      }
    ],
    "answer": 3,
    "justification": "La ventana de 5 minutos con tolerancia de 2 minutos es una convención didáctica de la simulación (no del libro). En flujo, el evento tardío se reporta aparte; en lote se incorpora al procesarlo todo junto.",
    "concept": "data-streaming"
  },
  {
    "id": "c05-avanzadas-05",
    "topic": "avanzadas",
    "slide": "gestion-avanzada",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "¿Qué tres desafíos centrales asocia el libro «Adquisición, gestión y gobernanza de datos» a la gestión de datos en Big Data?",
    "options": [
      {
        "text": "Veracidad, validez y valor",
        "feedback": "Son otras características que algunos autores añaden, pero no las tres que enuncia el libro."
      },
      {
        "text": "Volumen, variedad y velocidad",
        "feedback": "Correcto: son los desafíos que el libro enuncia al introducir las técnicas avanzadas de gestión (p. 79)."
      },
      {
        "text": "Calidad, costo y cumplimiento",
        "feedback": "Son criterios de gestión de proyectos, no los desafíos del Big Data según el libro."
      },
      {
        "text": "Captura, consulta y cierre",
        "feedback": "Describen etapas de un proceso, no los desafíos señalados."
      }
    ],
    "answer": 1,
    "justification": "El libro «Adquisición, gestión y gobernanza de datos» (p. 79) indica que la gestión contemporánea enfrenta tres desafíos centrales: volumen, variedad y velocidad, propios del Big Data.",
    "concept": "big-data"
  },
  {
    "id": "c05-avanzadas-06",
    "topic": "avanzadas",
    "slide": "gestion-avanzada",
    "difficulty": "intermedia",
    "type": "arquitectura",
    "prompt": "¿Qué función cumple conservar una capa de datos crudos en un Data Lake organizado por capas?",
    "options": [
      {
        "text": "Entregar el dato directo a los tableros, sin pasar por validaciones adicionales",
        "feedback": "Lo que se entrega al análisis debe haber pasado por la capa procesada y las puertas de calidad."
      },
      {
        "text": "Reemplazar el registro de transformaciones, pues el dato original lo contiene todo",
        "feedback": "El registro de transformaciones documenta lo que se hizo; el dato crudo no lo sustituye."
      },
      {
        "text": "Preservar el dato original como evidencia para reprocesarlo o resolver disputas",
        "feedback": "Correcto: lo crudo se conserva sin alterar y permite reconstruir lo que se hizo después."
      },
      {
        "text": "Garantizar que el dato es correcto por el solo hecho de guardarse sin modificar",
        "feedback": "Guardar sin modificar preserva el dato, no lo valida."
      }
    ],
    "answer": 2,
    "justification": "El libro (ejemplo c, p. 83) separa datos crudos, procesados y listos para analizar; conservar lo crudo es una práctica de evidencia. Los nombres bronce, plata y oro son profundización. Elaboración didáctica sobre la función de cada capa.",
    "concept": "capas-data-lake"
  },
  {
    "id": "c05-calidad-ml-01",
    "topic": "calidad-ml",
    "slide": "laboratorio-calidad-ml",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "¿Por qué el laboratorio evalúa todos los experimentos con las mismas filas de prueba?",
    "options": [
      {
        "text": "Para atribuir las diferencias a lo que cambió en el entrenamiento y no a la prueba",
        "feedback": "Correcto: una prueba de referencia fija hace comparables los experimentos."
      },
      {
        "text": "Para que el modelo vea esas filas durante el entrenamiento y aprenda más rápido",
        "feedback": "Si el modelo viera la prueba, la evaluación quedaría invalidada."
      },
      {
        "text": "Porque las filas de prueba siempre carecen de defectos y no necesitan revisión",
        "feedback": "Una prueba de referencia debe construirse con calidad conocida, no se supone perfecta."
      },
      {
        "text": "Para reducir el tiempo de cómputo aunque la comparación entre modelos se vuelva ambigua",
        "feedback": "La fijeza de la prueba busca claridad en la comparación, no ahorro de tiempo."
      }
    ],
    "answer": 0,
    "justification": "Si junto con el entrenamiento también cambia el conjunto de evaluación, no se sabe qué produjo la diferencia. La prueba de referencia permanece intacta y separada del entrenamiento. Elaboración didáctica; partición entrenamiento-prueba de la Clase 04.",
    "concept": "conjunto-prueba-referencia"
  },
  {
    "id": "c05-calidad-ml-02",
    "topic": "calidad-ml",
    "slide": "laboratorio-calidad-ml",
    "difficulty": "intermedia",
    "type": "resultados",
    "prompt": "Sobre 200 clientes ficticios, un modelo de abandono produce 40 verdaderos positivos, 10 falsos positivos, 20 falsos negativos y 130 verdaderos negativos. ¿Qué afirmación es correcta?",
    "options": [
      {
        "text": "Accuracy 0,85 y recall 0,67: acierta mucho en conjunto, pero deja sin detectar a 1 de cada 3 abandonos",
        "feedback": "Correcto: accuracy = 170/200 = 0,85 y recall = 40/60 = 0,67; la accuracy alta oculta los 20 abandonos no detectados."
      },
      {
        "text": "La accuracy es 0,80 y el recall 0,80: el modelo detecta 4 de cada 5 abandonos reales y casi no deja casos sin detectar",
        "feedback": "El 0,80 es la precisión (40/50), no la accuracy ni el recall."
      },
      {
        "text": "La accuracy es 0,67 y la precisión 0,85: acierta menos que la mayoría de las veces y debe descartarse por completo",
        "feedback": "Se intercambiaron los valores: 0,85 es la accuracy y la precisión vale 0,80."
      },
      {
        "text": "La accuracy y el F1 valen lo mismo porque ambas usan los verdaderos negativos en el numerador de su fórmula",
        "feedback": "El F1 no usa los verdaderos negativos y aquí vale aproximadamente 0,73."
      }
    ],
    "answer": 0,
    "justification": "Accuracy = (40 + 130)/200 = 0,85. Precisión = 40/(40 + 10) = 0,80. Recall = 40/(40 + 20) = 0,6667. F1 = 2·0,80·0,6667/(0,80 + 0,6667) = 0,7273. Una accuracy alta puede ocultar un recall bajo. Los números son autocontenidos y no provienen de los laboratorios.",
    "concept": "matriz-confusion"
  },
  {
    "id": "c05-calidad-ml-03",
    "topic": "calidad-ml",
    "slide": "problemas-calidad-ml",
    "difficulty": "intermedia",
    "type": "aplicacion",
    "prompt": "Las bajas de clientes se registran semanas tarde, así que muchas filas de entrenamiento figuran como «no abandona» cuando en realidad se fueron. ¿Qué problema de calidad para ML es este?",
    "options": [
      {
        "text": "Ruido de medición en una variable de entrada, como el consumo mensual",
        "feedback": "El defecto está en la variable objetivo, no en una entrada."
      },
      {
        "text": "Sesgo de representación, por falta de clientes empresariales en la muestra",
        "feedback": "No se describe un grupo ausente, sino etiquetas equivocadas."
      },
      {
        "text": "Error de etiquetado: la variable objetivo no refleja la realidad",
        "feedback": "Correcto: la etiqueta es el defecto, y el modelo aprenderá lo que las etiquetas digan."
      },
      {
        "text": "Fuga de información, por usar una variable que llega después del evento",
        "feedback": "No hay variable posterior al evento; hay etiquetas registradas tarde."
      }
    ],
    "answer": 2,
    "justification": "Un error de etiquetado es una etiqueta que no corresponde a la realidad (por ejemplo, por registro tardío). Es profundización (Northcutt et al., 2021): el modelo aprende exactamente lo que dicen las etiquetas. Elaboración didáctica sobre el caso.",
    "concept": "error-etiquetado"
  },
  {
    "id": "c05-calidad-ml-04",
    "topic": "calidad-ml",
    "slide": "problemas-calidad-ml",
    "difficulty": "intermedia",
    "type": "caso",
    "prompt": "Para «limpiar», un equipo entrena solo con clientes sin pagos tardíos. En producción el modelo falla con quienes sí los tienen. ¿Qué explica el fallo?",
    "options": [
      {
        "text": "Error de etiquetado, porque el filtro modifica la etiqueta de los clientes excluidos",
        "feedback": "El filtro quita filas; no cambia las etiquetas de las que quedan."
      },
      {
        "text": "Sesgo de selección: el filtro excluyó a un grupo que el modelo nunca vio",
        "feedback": "Correcto: un filtro aparentemente inocente cambió a quién describe el dataset."
      },
      {
        "text": "Concept drift, porque la relación entre variables y abandono cambió con el tiempo",
        "feedback": "No hay evidencia de cambio temporal; el grupo nunca estuvo en el entrenamiento."
      },
      {
        "text": "Data drift de producción, porque llegaron más nulos de los que había al entrenar",
        "feedback": "El problema es de cobertura del entrenamiento, no de nulos nuevos."
      }
    ],
    "answer": 1,
    "justification": "El libro asocia la mala calidad con sesgos en los modelos (p. 55). Un filtro que excluye casos de forma no aleatoria produce un sesgo de selección (Mehrabi et al., 2021, profundización); el modelo desconoce al grupo excluido.",
    "concept": "sesgo-seleccion"
  },
  {
    "id": "c05-calidad-ml-05",
    "topic": "calidad-ml",
    "slide": "entrenamiento-inferencia",
    "difficulty": "intermedia",
    "type": "aplicacion",
    "prompt": "Una fuente nueva entrega la antigüedad del cliente en días y no en meses; el modelo ya entrenado sigue prediciendo sin error técnico. ¿Qué tipo de degradación es y qué control ayuda?",
    "options": [
      {
        "text": "De entrenamiento; reentrenar con más filas aunque la unidad siga llegando mal",
        "feedback": "Más filas con la unidad equivocada repiten el problema."
      },
      {
        "text": "De inferencia; no hace falta actuar porque no hay un error técnico en las predicciones",
        "feedback": "Un fallo silencioso es precisamente el que más conviene controlar."
      },
      {
        "text": "De entrenamiento; subir el umbral de decisión de 0,5 a 0,9 para compensar",
        "feedback": "El umbral no corrige la unidad de una variable."
      },
      {
        "text": "De inferencia; una regla de rango o de unidad aplicada a la entrada antes de predecir",
        "feedback": "Correcto: el modelo no cambió, cambió la entrada; el control debe estar antes del modelo."
      }
    ],
    "answer": 3,
    "justification": "La degradación en inferencia afecta a los datos que recibe un modelo ya entrenado. Muchos fallos de unidad no generan errores técnicos: se controlan con reglas de validez y consistencia en la entrada. Elaboración didáctica.",
    "concept": "degradacion-inferencia"
  },
  {
    "id": "c05-calidad-ml-06",
    "topic": "calidad-ml",
    "slide": "entrenamiento-inferencia",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "¿En qué se diferencia degradar los datos de entrenamiento de degradar los de inferencia?",
    "options": [
      {
        "text": "En el primero se altera la prueba y en el segundo se altera el algoritmo del modelo entrenado",
        "feedback": "Ninguno altera el algoritmo; el primero afecta el entrenamiento."
      },
      {
        "text": "No se diferencian: en ambos casos el modelo se vuelve a entrenar con los mismos datos de siempre",
        "feedback": "En inferencia el modelo no se reentrena."
      },
      {
        "text": "En el primero el modelo aprende de datos defectuosos; en el segundo, ya entrenado, los recibe",
        "feedback": "Correcto: en uno se daña lo aprendido; en el otro, lo que se le presenta al modelo."
      },
      {
        "text": "En el primero se cambia el umbral de decisión y en el segundo se cambia la métrica de evaluación",
        "feedback": "Umbral y métrica no definen ninguno de los dos tipos de degradación."
      }
    ],
    "answer": 2,
    "justification": "La degradación del entrenamiento afecta lo que el modelo aprende; la de inferencia afecta los datos nuevos que procesa un modelo que no cambió. Elaboración didáctica del laboratorio de la clase.",
    "concept": "degradacion-entrenamiento"
  },
  {
    "id": "c05-calidad-ml-07",
    "topic": "calidad-ml",
    "slide": "laboratorio-calidad-ml",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "Tras remediar un defecto del entrenamiento, la métrica sobre la prueba de referencia no mejora. ¿Qué conclusión es la más razonable?",
    "options": [
      {
        "text": "Revertir siempre la remediación, porque lo que no mejora la métrica no tiene valor, aunque corrija defectos reales",
        "feedback": "Una remediación puede tener valor de calidad aunque una métrica no cambie."
      },
      {
        "text": "Ajustar el conjunto de prueba hasta que la métrica suba y se confirme la hipótesis inicial del equipo",
        "feedback": "Modificar la prueba para lograr un resultado invalida la comparación."
      },
      {
        "text": "Concluir que hubo un error de cálculo, ya que limpiar los datos siempre mejora el modelo entrenado",
        "feedback": "No existe garantía de que limpiar mejore siempre una métrica."
      },
      {
        "text": "Interpretar el resultado real: limpiar no promete mejorar una métrica; se revisan otras métricas y causas",
        "feedback": "Correcto: se informa lo observado, sea mejora, empeoramiento o ausencia de cambio, y se explica por qué."
      }
    ],
    "answer": 3,
    "justification": "La clase no promete que limpiar mejore el modelo: se interpretan los resultados reales de los experimentos, sean mejora, empeoramiento o ningún cambio, y se explican. Elaboración didáctica.",
    "concept": "remediacion-datos"
  },
  {
    "id": "c05-calidad-ml-08",
    "topic": "calidad-ml",
    "slide": "contingencia-fuga",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "Un modelo de abandono usa la variable «llamadas de retención en los últimos 30 días», que solo se registra después de que el cliente anuncia su baja. ¿Qué problema tiene?",
    "options": [
      {
        "text": "Ninguno: es una buena variable porque se relaciona con fuerza con el abandono de los clientes",
        "feedback": "Una relación fuerte creada por información posterior al evento no se tendrá al predecir."
      },
      {
        "text": "Fuga de información: contiene información posterior al evento y hace ver mejor al modelo de lo que es",
        "feedback": "Correcto: la variable «llega del futuro» y delata el resultado que se quiere predecir."
      },
      {
        "text": "Ruido de medición, pues las llamadas se registran con errores aleatorios en el sistema de soporte de la empresa",
        "feedback": "El problema no es el error de registro, sino el momento en que existe la variable."
      },
      {
        "text": "Sesgo de selección, porque solo se ven los clientes que ya habían decidido irse de la empresa",
        "feedback": "El defecto central es la fuga temporal de la variable, no cómo se eligieron las filas."
      }
    ],
    "answer": 1,
    "justification": "Una variable que solo existe después del evento predicho produce fuga de información (Kaufman et al., 2012, profundización) y desempeño inflado en evaluación. En producción esa variable no estará disponible al predecir.",
    "concept": "fuga-informacion"
  },
  {
    "id": "c05-calidad-ml-09",
    "topic": "calidad-ml",
    "slide": "laboratorio-calidad-ml",
    "difficulty": "basica",
    "type": "codigo",
    "prompt": "¿Qué imprime el código para un modelo con 30 verdaderos positivos, 10 falsos positivos y 20 falsos negativos?",
    "code": {
      "language": "python",
      "source": "vp, fp, fn = 30, 10, 20\np = vp / (vp + fp)\nr = vp / (vp + fn)\nprint(round(2 * p * r / (p + r), 4))"
    },
    "options": [
      {
        "text": "0.6667",
        "feedback": "Correcto: precisión 0,75, recall 0,60 y F1 = 2·0,75·0,60/1,35 = 0,6667."
      },
      {
        "text": "0.75",
        "feedback": "Es la precisión (30/40), no el F1."
      },
      {
        "text": "0.6",
        "feedback": "Es el recall (30/50), no el F1."
      },
      {
        "text": "0.675",
        "feedback": "Es la media aritmética de precisión y recall; el F1 usa la media armónica."
      }
    ],
    "answer": 0,
    "justification": "El F1 es la media armónica de la precisión (0,75) y el recall (0,60): 2·0,75·0,60/(0,75 + 0,60) = 0,6667. La media aritmética daría 0,675.",
    "concept": "f1-score"
  },
  {
    "id": "c05-calidad-ml-10",
    "topic": "calidad-ml",
    "slide": "laboratorio-calidad-ml",
    "difficulty": "intermedia",
    "type": "conceptual",
    "prompt": "El operador ficticio baja el umbral de decisión de 0,5 a 0,3 sin cambiar el modelo. ¿Qué efecto esperado tiene?",
    "options": [
      {
        "text": "Se señalan más clientes: sube el recall y suelen aumentar los falsos positivos",
        "feedback": "Correcto: un umbral más bajo captura más positivos reales, pero también más falsas alarmas."
      },
      {
        "text": "El modelo se vuelve más exacto, porque cambia sus coeficientes con el nuevo umbral",
        "feedback": "El umbral no cambia los coeficientes; solo el punto de corte de la decisión."
      },
      {
        "text": "Se señalan menos clientes como abandono: sube la precisión y el recall no cambia",
        "feedback": "Es al revés: bajar el umbral señala más clientes."
      },
      {
        "text": "No cambia nada, porque el umbral es una propiedad fija de cualquier modelo de clasificación",
        "feedback": "El umbral es una decisión de uso que se puede mover."
      }
    ],
    "answer": 0,
    "justification": "Bajar el umbral clasifica como positivos más casos: aumenta el recall y suelen aumentar los falsos positivos. El umbral es una decisión de uso, no una propiedad del modelo; depende del costo de cada tipo de error.",
    "concept": "umbral-decision"
  },
  {
    "id": "c05-ia-gobernanza-01",
    "topic": "ia-gobernanza",
    "slide": "detector-anomalias",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "¿Qué significa que un evento de facturación sea una anomalía?",
    "options": [
      {
        "text": "Que es un error confirmado y debe eliminarse del conjunto de datos antes de cualquier análisis",
        "feedback": "Una anomalía no se elimina sin verificar: puede ser legítima."
      },
      {
        "text": "Que se aparta de lo esperado según la regla o el modelo usados; aún no se sabe si es un error",
        "feedback": "Correcto: es una sospecha respecto de una referencia, que requiere revisión."
      },
      {
        "text": "Que proviene de una fuente no autorizada por el propietario de los datos de la organización",
        "feedback": "El origen no define a la anomalía."
      },
      {
        "text": "Que incumple la política de datos de la organización por definición, sin importar su contexto",
        "feedback": "Una anomalía puede ser perfectamente válida según la política."
      }
    ],
    "answer": 1,
    "justification": "Una anomalía es una observación inusual respecto de una referencia. Un error confirmado exige verificación. Chandola et al. (2009) estudian la detección de anomalías como familia de métodos (profundización); la distinción con el error es elaboración didáctica.",
    "concept": "anomalia"
  },
  {
    "id": "c05-ia-gobernanza-02",
    "topic": "ia-gobernanza",
    "slide": "anomalia-error",
    "difficulty": "intermedia",
    "type": "aplicacion",
    "prompt": "El detector señala una factura ficticia de 4 800 000 de un cliente empresarial, cuando el promedio es de 120 000. ¿Qué conviene hacer primero?",
    "options": [
      {
        "text": "Eliminarla de inmediato, porque supera ampliamente tres desviaciones estándar respecto del promedio",
        "feedback": "Eliminar sin verificar puede destruir un dato legítimo."
      },
      {
        "text": "Corregirla automáticamente al promedio para que no distorsione los indicadores",
        "feedback": "Reemplazarla por el promedio inventa un dato."
      },
      {
        "text": "Ignorarla, ya que los detectores estadísticos siempre generan falsas alarmas",
        "feedback": "Ignorarla sin revisar puede dejar pasar un error real."
      },
      {
        "text": "Revisarla con el administrador y contrastarla con el contrato: puede ser legítima",
        "feedback": "Correcto: antes de decidir hay que verificar; una anomalía no es todavía un error confirmado."
      }
    ],
    "answer": 3,
    "justification": "Una alerta de anomalía exige verificación: contraste con el contrato o la fuente de referencia. Solo entonces se corrige, se explica o se conserva con una nota. Elaboración didáctica.",
    "concept": "error-confirmado"
  },
  {
    "id": "c05-ia-gobernanza-03",
    "topic": "ia-gobernanza",
    "slide": "detector-anomalias",
    "difficulty": "intermedia",
    "type": "resultados",
    "prompt": "Un lote de consumos tiene media 50 y desviación 5. Con el criterio |z| > 3, ¿cuál de estos valores queda señalado?",
    "options": [
      {
        "text": "64, con z = 2,8",
        "feedback": "z = (64 − 50)/5 = 2,8, que no supera 3."
      },
      {
        "text": "62, con z = 2,4",
        "feedback": "z = (62 − 50)/5 = 2,4, que no supera 3."
      },
      {
        "text": "66, con z = 3,2",
        "feedback": "Correcto: z = (66 − 50)/5 = 3,2, que supera 3."
      },
      {
        "text": "59, con z = 1,8",
        "feedback": "z = (59 − 50)/5 = 1,8, que no supera 3."
      }
    ],
    "answer": 2,
    "justification": "z = (x − media)/desviación. Solo 66 tiene |z| = 3,2 > 3. El umbral 3 es una convención y no se debe tomar como norma. Números autocontenidos.",
    "concept": "z-score"
  },
  {
    "id": "c05-ia-gobernanza-04",
    "topic": "ia-gobernanza",
    "slide": "detector-anomalias",
    "difficulty": "intermedia",
    "type": "resultados",
    "prompt": "En un lote, Q1 = 40 y Q3 = 60. Con k = 1,5, ¿cuál es el intervalo considerado normal por el criterio del rango intercuartílico?",
    "options": [
      {
        "text": "Entre 30 y 70, al sumar y restar medio IQR a los cuartiles",
        "feedback": "Con k = 0,5 se obtendría ese intervalo, pero el criterio usa k = 1,5."
      },
      {
        "text": "Entre 25 y 75, al sumar y restar 15 a los cuartiles",
        "feedback": "Ese intervalo no corresponde a la fórmula Q1 − k·IQR y Q3 + k·IQR."
      },
      {
        "text": "Entre −20 y 120, al sumar y restar tres IQR",
        "feedback": "Con k = 3 se obtendría ese intervalo, pero el enunciado fija k = 1,5."
      },
      {
        "text": "Entre 10 y 90: IQR = 20, y los límites son 40 − 30 y 60 + 30",
        "feedback": "Correcto: 40 − 1,5·20 = 10 y 60 + 1,5·20 = 90; un valor de 95 quedaría señalado."
      }
    ],
    "answer": 3,
    "justification": "IQR = Q3 − Q1 = 20. Límites = Q1 − 1,5·IQR = 10 y Q3 + 1,5·IQR = 90. El valor de k es convención, no ley. Números autocontenidos.",
    "concept": "rango-intercuartilico"
  },
  {
    "id": "c05-ia-gobernanza-05",
    "topic": "ia-gobernanza",
    "slide": "detector-anomalias",
    "difficulty": "avanzada",
    "type": "conceptual",
    "prompt": "¿Qué ventaja tiene Isolation Forest sobre aplicar un z-score variable por variable?",
    "options": [
      {
        "text": "Aísla combinaciones inusuales de varias variables aunque cada valor sea corriente por separado",
        "feedback": "Correcto: evalúa la observación en conjunto y no solo columna por columna."
      },
      {
        "text": "Demuestra que los eventos señalados son errores, sin necesidad de ninguna revisión posterior por parte de una persona",
        "feedback": "Sigue entregando una señal de revisión, no una confirmación de error."
      },
      {
        "text": "No requiere decidir de antemano qué proporción de los puntos va a señalarse como anómala",
        "feedback": "En scikit-learn el parámetro contamination fija esa proporción."
      },
      {
        "text": "Se entrena en vivo en el navegador, por lo que no necesita datos previos de entrenamiento",
        "feedback": "En la clase sus resultados son precalculados con scikit-learn y se declaran como tales."
      }
    ],
    "answer": 0,
    "justification": "Isolation Forest (Liu et al., 2008) aísla observaciones con particiones aleatorias de varias variables; z-score e IQR miran una variable a la vez. En la clase es un resultado precalculado, y sigue produciendo alertas, no errores confirmados.",
    "concept": "isolation-forest"
  },
  {
    "id": "c05-ia-gobernanza-06",
    "topic": "ia-gobernanza",
    "slide": "anomalia-error",
    "difficulty": "intermedia",
    "type": "resultados",
    "prompt": "Un detector señala 40 eventos; la revisión confirma 10 errores. Si el objetivo es encontrar errores, ¿qué precisión tiene y qué implica?",
    "options": [
      {
        "text": "0,75: la mayoría de las alertas son errores y la revisión casi siempre se justifica",
        "feedback": "0,75 es la proporción de falsas alarmas, no la precisión."
      },
      {
        "text": "0,25: 30 de las 40 alertas no son errores confirmados y gastan tiempo de revisión",
        "feedback": "Correcto: 10/40 = 0,25; las otras 30 son falsos positivos para ese objetivo, aunque algunas puedan ser anomalías legítimas."
      },
      {
        "text": "0,10: solo uno de cada diez eventos revisados resulta ser un error",
        "feedback": "Se dividió entre 100 en vez de entre las 40 alertas."
      },
      {
        "text": "0,40: cuatro de cada diez alertas son errores confirmados",
        "feedback": "Con 10 errores sobre 40 alertas la proporción es 0,25, no 0,40."
      }
    ],
    "answer": 1,
    "justification": "Precisión = verdaderos positivos / alertas = 10/40 = 0,25. Los falsos positivos cuestan tiempo y producen fatiga de alertas; una anomalía legítima señalada es un falso positivo para el objetivo «encontrar errores». Números autocontenidos.",
    "concept": "falso-positivo"
  },
  {
    "id": "c05-ia-gobernanza-07",
    "topic": "ia-gobernanza",
    "slide": "automatizacion-supervisada",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "¿Cuál de estos controles es automatización determinista y no inteligencia artificial?",
    "options": [
      {
        "text": "Un modelo entrenado con facturas pasadas que asigna a cada nueva factura una puntuación de rareza",
        "feedback": "Aprende patrones de datos: es un modelo, no una regla fija."
      },
      {
        "text": "Un clasificador que aprende a asignar categorías a las incidencias a partir de las ya resueltas",
        "feedback": "También aprende de datos históricos."
      },
      {
        "text": "Rechazar toda factura con valor negativo mediante una regla escrita por el equipo",
        "feedback": "Correcto: ante la misma entrada produce siempre la misma salida y no aprende de los datos."
      },
      {
        "text": "Un Isolation Forest que decide qué eventos están aislados con particiones aleatorias",
        "feedback": "Es un modelo no supervisado; su resultado depende de los datos con que se ajusta."
      }
    ],
    "answer": 2,
    "justification": "La automatización determinista ejecuta reglas fijas; la IA usa modelos que aprenden de datos. Ambas requieren responsables y supervisión, pero con riesgos distintos. Elaboración didáctica.",
    "concept": "automatizacion-determinista"
  },
  {
    "id": "c05-ia-gobernanza-08",
    "topic": "ia-gobernanza",
    "slide": "automatizacion-supervisada",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "Para ahorrar tiempo, el comité propone que el modelo de alertas corrija solo los valores sospechosos. ¿Cuál es la respuesta más adecuada?",
    "options": [
      {
        "text": "Aceptar, pues un modelo entrenado distingue siempre los errores de los casos legítimos",
        "feedback": "Un modelo no distingue siempre; puede equivocarse en ambos sentidos."
      },
      {
        "text": "El modelo propone y una persona con autoridad confirma, con evidencia y registro del cambio",
        "feedback": "Correcto: la supervisión humana se diseña según impacto y confianza, y deja registro."
      },
      {
        "text": "Rechazar cualquier uso de IA en calidad porque los modelos no pueden aportar a la gobernanza",
        "feedback": "La IA puede apoyar la validación y la detección, con supervisión."
      },
      {
        "text": "Aceptar si el modelo tiene una accuracy global alta, sin necesidad de registrar cada cambio",
        "feedback": "Una accuracy global no sustituye el registro ni la responsabilidad de cada corrección."
      }
    ],
    "answer": 1,
    "justification": "El libro dice que la IA automatiza la validación (p. 90); la supervisión humana es criterio didáctico de la clase: una alerta no es un error confirmado y cualquier corrección necesita autoridad, evidencia y registro.",
    "concept": "supervision-humana"
  },
  {
    "id": "c05-blockchain-01",
    "topic": "blockchain",
    "slide": "cadena-hashes",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "¿Qué ocurre con el hash SHA-256 de un archivo si se cambia un solo carácter de su contenido?",
    "options": [
      {
        "text": "Cambia solo un carácter de la huella, en proporción al cambio realizado",
        "feedback": "Una función hash no cambia de forma proporcional: la huella nueva es muy distinta."
      },
      {
        "text": "No cambia, porque el hash depende solo del nombre y la fecha del archivo",
        "feedback": "El hash se calcula sobre el contenido."
      },
      {
        "text": "Cambia por completo, y por eso sirve para detectar modificaciones",
        "feedback": "Correcto: una variación mínima produce una huella totalmente distinta."
      },
      {
        "text": "Se invierte, lo que permite recuperar el contenido original a partir del hash",
        "feedback": "Las funciones hash criptográficas no son reversibles en la práctica."
      }
    ],
    "answer": 2,
    "justification": "Una función hash criptográfica (FIPS 180-4, profundización) produce una huella de longitud fija: dos contenidos distintos producen huellas sin relación visible y no se puede recuperar el original desde la huella.",
    "concept": "funcion-hash"
  },
  {
    "id": "c05-blockchain-02",
    "topic": "blockchain",
    "slide": "cadena-hashes",
    "difficulty": "intermedia",
    "type": "codigo",
    "prompt": "¿Qué imprime este código en Python?",
    "code": {
      "language": "python",
      "source": "import hashlib\n\ndef h(texto):\n    return hashlib.sha256(texto.encode(\"utf-8\")).hexdigest()\n\na = h(\"abc\")\nb = h(\"abc\")\nc = h(\"abd\")\nprint(a == b, a == c, len(a))"
    },
    "options": [
      {
        "text": "True False 64",
        "feedback": "Correcto: la misma entrada da el mismo hash, una entrada distinta da otro, y SHA-256 tiene 64 caracteres hexadecimales."
      },
      {
        "text": "False False 64",
        "feedback": "La misma entrada siempre produce el mismo hash, así que la primera comparación es verdadera."
      },
      {
        "text": "True True 64",
        "feedback": "Las entradas «abc» y «abd» son distintas y producen huellas distintas."
      },
      {
        "text": "True False 256",
        "feedback": "Los 256 son bits; escritos en hexadecimal son 64 caracteres."
      }
    ],
    "answer": 0,
    "justification": "SHA-256 es determinista: la misma entrada da la misma huella. Cambiar una letra produce otra totalmente distinta. La huella tiene 256 bits, que se escriben como 64 caracteres hexadecimales (hashlib, FIPS 180-4).",
    "concept": "sha-256"
  },
  {
    "id": "c05-blockchain-03",
    "topic": "blockchain",
    "slide": "cadena-hashes",
    "difficulty": "avanzada",
    "type": "codigo",
    "prompt": "En una cadena de dos registros, el segundo guarda el hash del primero. Se modifica el texto del primero y se recalcula solo su hash. ¿Qué imprime el código y por qué?",
    "code": {
      "language": "python",
      "source": "import hashlib\n\ndef h(texto):\n    return hashlib.sha256(texto.encode(\"utf-8\")).hexdigest()\n\nh1 = h(\"0|alta de regla\")\nh2 = h(h1 + \"|1|excepcion aprobada\")      # hash guardado del registro 2\n\nh1_nuevo = h(\"0|alta de regla modificada\")  # se edita el registro 1\nprint(h(h1_nuevo + \"|1|excepcion aprobada\") == h2)"
    },
    "options": [
      {
        "text": "True: el hash del segundo registro depende solo de su propio texto",
        "feedback": "En una cadena, el hash del segundo registro incluye el hash del anterior."
      },
      {
        "text": "True: SHA-256 devuelve el mismo valor para entradas parecidas aunque cambien en pocas letras",
        "feedback": "Entradas parecidas producen huellas completamente distintas."
      },
      {
        "text": "Error: hashlib no permite calcular un hash que ya se calculó antes con otra entrada",
        "feedback": "hashlib puede calcular cualquier cantidad de hashes sin restricción."
      },
      {
        "text": "False: el enlace del segundo registro depende del hash del primero, que cambió",
        "feedback": "Correcto: modificar el primero rompe el enlace con el segundo, y eso permite detectar la alteración."
      }
    ],
    "answer": 3,
    "justification": "El hash del segundo registro se calcula con el hash del primero. Al cambiar el primero, el valor que entra al cálculo cambia y la huella guardada del segundo ya no coincide: se imprime False. El enlace roto es la evidencia de la alteración. Si el atacante recalcula también el segundo, la cadena local pasaría; ver reencadenamiento.",
    "concept": "cadena-hashes"
  },
  {
    "id": "c05-blockchain-04",
    "topic": "blockchain",
    "slide": "alcance-blockchain",
    "difficulty": "intermedia",
    "type": "conceptual",
    "prompt": "Un archivo de facturación coincide con el hash que se guardó hace un año. ¿Qué se puede afirmar?",
    "options": [
      {
        "text": "Que su contenido es correcto y coincide con lo que dice la fuente oficial",
        "feedback": "Un dato falso también tiene hash: el hash no verifica la verdad."
      },
      {
        "text": "Que nadie lo consultó sin autorización durante ese año completo de almacenamiento",
        "feedback": "El hash no registra accesos, solo compara contenido."
      },
      {
        "text": "Que el hash está respaldado por una blockchain pública distribuida",
        "feedback": "Un hash guardado localmente no está en ninguna red."
      },
      {
        "text": "Que no cambió desde que se calculó ese hash; no que su contenido sea verdadero",
        "feedback": "Correcto: el hash prueba integridad respecto de un valor previo, no veracidad."
      }
    ],
    "answer": 3,
    "justification": "Un hash prueba que un dato no cambió respecto de un valor previo, no que sea verdadero, ni quién lo creó, ni quién lo vio. Es una precisión que la clase hace sobre la integridad. Elaboración didáctica sobre FIPS 180-4.",
    "concept": "funcion-hash"
  },
  {
    "id": "c05-blockchain-05",
    "topic": "blockchain",
    "slide": "alcance-blockchain",
    "difficulty": "intermedia",
    "type": "conceptual",
    "prompt": "¿Cuál es la diferencia esencial entre la cadena de hashes local de la simulación y una blockchain distribuida?",
    "options": [
      {
        "text": "La local usa hashes y la distribuida no, por eso la primera es más sencilla de operar y de verificar a diario",
        "feedback": "Ambas usan hashes."
      },
      {
        "text": "La local es más inmutable porque vive en un solo servidor que nadie más controla ni consulta",
        "feedback": "Quien controla el servidor puede reescribir toda la cadena."
      },
      {
        "text": "La local no tiene red, consenso ni firma; la distribuida los usa para impedir reescrituras en solitario",
        "feedback": "Correcto: esos elementos son los que sostienen la garantía de la blockchain distribuida."
      },
      {
        "text": "No hay diferencia: ambas son igual de seguras siempre que usen SHA-256 como función hash",
        "feedback": "SHA-256 no basta: sin red ni consenso, la cadena puede reescribirse."
      }
    ],
    "answer": 2,
    "justification": "El libro presenta Blockchain como registro distribuido (p. 83). La cadena local de la clase usa hashes, pero no tiene red, consenso ni firma digital; por eso es solo una ilustración. Profundización: Nakamoto (2008) y Narayanan et al. (2016).",
    "concept": "blockchain"
  },
  {
    "id": "c05-blockchain-06",
    "topic": "blockchain",
    "slide": "alcance-blockchain",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "Alguien modificó el registro 4 de una cadena local y recalculó los hashes del 5 al 8; la verificación interna no falla. ¿Cómo se detecta la alteración?",
    "options": [
      {
        "text": "Comparando el último hash con uno guardado fuera de la cadena",
        "feedback": "Correcto: un anclaje externo delata la reescritura aunque la cadena sea internamente válida."
      },
      {
        "text": "Repitiendo la verificación interna varias veces hasta que falle",
        "feedback": "La cadena es internamente consistente; repetir la verificación da el mismo resultado."
      },
      {
        "text": "Comprobando que cada hash tenga 64 caracteres hexadecimales",
        "feedback": "Todos los hashes recalculados tendrán esa longitud."
      },
      {
        "text": "Pidiendo al responsable del registro que confirme que no hizo cambios",
        "feedback": "Una confirmación verbal no es una verificación técnica."
      }
    ],
    "answer": 0,
    "justification": "El reencadenamiento deja una cadena internamente válida. Para detectarlo se necesita una referencia fuera del control de quien reescribe: un hash anclado, firmas digitales o réplicas independientes con consenso. Elaboración didáctica; sellado de tiempo: Haber y Stornetta (1991).",
    "concept": "reencadenamiento"
  },
  {
    "id": "c05-blockchain-07",
    "topic": "blockchain",
    "slide": "alcance-blockchain",
    "difficulty": "intermedia",
    "type": "conceptual",
    "prompt": "El libro afirma que Blockchain asegura integridad e inmutabilidad. ¿Cómo lo precisa la clase?",
    "options": [
      {
        "text": "Es absoluta: ninguna cadena puede modificarse jamás, ni siquiera con el control de la mayoría de la red",
        "feedback": "La inmutabilidad depende de supuestos y de costos."
      },
      {
        "text": "Es práctica y depende de supuestos, como red distribuida y consenso; no implica que el dato sea verdadero",
        "feedback": "Correcto: la clase cita la afirmación y la matiza."
      },
      {
        "text": "Aplica a cualquier registro con hashes, aunque esté en un solo equipo bajo control de una persona",
        "feedback": "Sin red ni consenso, quien controla el equipo puede reescribirlo."
      },
      {
        "text": "Depende únicamente de usar SHA-256 y no de cómo está organizada la red ni de sus participantes",
        "feedback": "SHA-256 por sí solo no impide la reescritura del registro completo."
      }
    ],
    "answer": 1,
    "justification": "«Adquisición, gestión y gobernanza de datos»: «nunca puede ser alterada» (p. 83) e «integridad e inmutabilidad» (Tabla 9, p. 85). La clase lo cita y lo precisa: es una inmutabilidad práctica, con supuestos, y no prueba veracidad.",
    "concept": "inmutabilidad"
  },
  {
    "id": "c05-blockchain-08",
    "topic": "blockchain",
    "slide": "contingencia-hash",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "¿Qué aporta una firma digital que un hash solo no ofrece?",
    "options": [
      {
        "text": "Hace verdadero el contenido que se firma, al validarlo criptográficamente",
        "feedback": "Una firma no vuelve verdadero un contenido."
      },
      {
        "text": "Identifica a quien firmó, pues solo quien tiene la clave privada puede producirla",
        "feedback": "Correcto: añade autenticidad del emisor, que el hash por sí solo no da."
      },
      {
        "text": "Cifra el dato para que nadie pueda leerlo sin la clave privada del firmante original",
        "feedback": "Firmar no es cifrar: el contenido puede seguir siendo legible."
      },
      {
        "text": "Impide que el dato sea modificado en cualquier circunstancia futura de almacenamiento",
        "feedback": "La firma permite detectar la modificación, no la impide."
      }
    ],
    "answer": 1,
    "justification": "La firma digital (profundización, Narayanan et al., 2016) permite verificar quién emitió el registro y que no cambió después de firmarse. No prueba veracidad del contenido y exige proteger la clave privada.",
    "concept": "firma-digital"
  },
  {
    "id": "c05-monitoreo-01",
    "topic": "monitoreo",
    "slide": "monitor-deriva",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "¿Qué es el data drift?",
    "options": [
      {
        "text": "Un cambio en la distribución de las variables de entrada respecto del entrenamiento",
        "feedback": "Correcto: se observa comparando distribuciones y no requiere etiquetas."
      },
      {
        "text": "Una caída medida del F1 del modelo respecto de su referencia, calculada con etiquetas",
        "feedback": "Eso describe la degradación observada, no el data drift."
      },
      {
        "text": "Un cambio en la relación entre las variables de entrada y la etiqueta",
        "feedback": "Eso es concept drift."
      },
      {
        "text": "Un error al cargar un archivo que impide leerlo completo y detiene el proceso de ingesta",
        "feedback": "Es un fallo de carga, no un cambio de distribución."
      }
    ],
    "answer": 0,
    "justification": "El data drift es un cambio en la distribución de X (profundización: Rabanser et al., 2019; Gama et al., 2014). No implica degradación: el rendimiento solo se mide con etiquetas.",
    "concept": "data-drift"
  },
  {
    "id": "c05-monitoreo-02",
    "topic": "monitoreo",
    "slide": "monitor-deriva",
    "difficulty": "intermedia",
    "type": "caso",
    "prompt": "Una ventana de producción sin etiquetas muestra un PSI de 0,40 en el consumo. ¿Qué se puede concluir sobre el rendimiento del modelo?",
    "options": [
      {
        "text": "Que el modelo se degradó, porque todo PSI superior a 0,25 implica pérdida de rendimiento",
        "feedback": "El PSI no mide el rendimiento del modelo."
      },
      {
        "text": "Que no ocurre nada, porque el PSI es solo una medida decorativa sin utilidad en producción ni en monitoreo",
        "feedback": "Es un indicador útil de cambio de distribución."
      },
      {
        "text": "Hay una alerta de datos; sin etiquetas no se puede medir el rendimiento ni afirmar degradación",
        "feedback": "Correcto: el PSI señala cambio de distribución, no caída de métricas."
      },
      {
        "text": "Que el modelo mejoró, porque llegaron datos con más variación que los del entrenamiento",
        "feedback": "No hay evidencia de mejora; sin etiquetas no se puede decir nada del rendimiento."
      }
    ],
    "answer": 2,
    "justification": "Sin etiquetas no hay métricas de rendimiento. Un PSI alto se interpreta como alerta de datos según una convención ilustrativa; cualquier conclusión sobre degradación espera a las etiquetas. Elaboración didáctica.",
    "concept": "data-drift"
  },
  {
    "id": "c05-monitoreo-03",
    "topic": "monitoreo",
    "slide": "tipos-deriva",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "Todas las variables de entrada muestran PSI bajo, pero el F1 con etiquetas cayó. ¿Qué hipótesis conviene investigar primero?",
    "options": [
      {
        "text": "Data drift, porque un PSI bajo señala que las distribuciones de entrada cambiaron mucho",
        "feedback": "Un PSI bajo indica que la distribución casi no cambió."
      },
      {
        "text": "Un error de cálculo del PSI, porque si no cambian los datos no puede caer el F1 del modelo en producción",
        "feedback": "El F1 puede caer por un cambio de relación, sin cambio en los datos de entrada."
      },
      {
        "text": "Fuga de información, porque el modelo usa una variable posterior al evento que se predice",
        "feedback": "No hay indicio de una variable futura; la señal es una caída con entradas estables."
      },
      {
        "text": "Concept drift: cambió la relación entre entradas y etiqueta aunque las entradas sigan iguales",
        "feedback": "Correcto: el rendimiento puede caer sin cambio en la distribución de X."
      }
    ],
    "answer": 3,
    "justification": "El concept drift (Gama et al., 2014) puede degradar al modelo sin cambiar la distribución de X, por lo que PSI y KS no lo detectan. Solo el rendimiento con etiquetas lo revela.",
    "concept": "concept-drift"
  },
  {
    "id": "c05-monitoreo-04",
    "topic": "monitoreo",
    "slide": "tipos-deriva",
    "difficulty": "intermedia",
    "type": "conceptual",
    "prompt": "¿Qué estatus tienen los umbrales de PSI de 0,10 y 0,25 usados en la clase?",
    "options": [
      {
        "text": "Son una convención ilustrativa, no una norma; cada organización debe justificar los suyos",
        "feedback": "Correcto: se rotulan como criterio operativo (convención)."
      },
      {
        "text": "Son límites establecidos por una norma ISO de cumplimiento obligatorio para toda organización",
        "feedback": "No hay una norma que los fije."
      },
      {
        "text": "Son valores teóricos que garantizan que el modelo se degradó al superarlos en cualquier variable",
        "feedback": "El PSI no mide degradación."
      },
      {
        "text": "Son resultados de los experimentos de la clase con el conjunto de prueba de referencia",
        "feedback": "Son criterios de lectura, no resultados experimentales."
      }
    ],
    "answer": 0,
    "justification": "Los umbrales de PSI (0,10 y 0,25) provienen de la práctica de la analítica de riesgo (Siddiqi, 2006) y son convención ilustrativa. La clase los rotula como criterio operativo (convención).",
    "concept": "psi"
  },
  {
    "id": "c05-monitoreo-05",
    "topic": "monitoreo",
    "slide": "tipos-deriva",
    "difficulty": "intermedia",
    "type": "resultados",
    "prompt": "Una variable tiene dos intervalos. En la referencia sus proporciones son 0,6 y 0,4; en la ventana nueva son 0,4 y 0,6. Con PSI = Σ (o − r)·ln(o/r), ¿qué valor aproximado resulta y cómo se lee con la convención?",
    "options": [
      {
        "text": "0,00: distribuciones iguales y variable estable",
        "feedback": "Las proporciones se invirtieron, así que el PSI no es cero."
      },
      {
        "text": "0,40: cambio significativo, por encima de 0,25",
        "feedback": "Se confundió la diferencia entre proporciones con el PSI."
      },
      {
        "text": "0,06: cambio pequeño, por debajo de 0,10",
        "feedback": "El cálculo correcto da 0,16, no 0,06."
      },
      {
        "text": "0,16: cambio moderado, entre 0,10 y 0,25",
        "feedback": "Correcto: 2·(0,2·ln 1,5) = 0,162; está en la zona de cambio moderado."
      }
    ],
    "answer": 3,
    "justification": "PSI = (0,4 − 0,6)·ln(0,4/0,6) + (0,6 − 0,4)·ln(0,6/0,4) = 2·0,2·0,405465 = 0,1622. Con la convención, está entre 0,10 y 0,25 (moderado). Los umbrales son convención; números autocontenidos.",
    "concept": "psi"
  },
  {
    "id": "c05-monitoreo-06",
    "topic": "monitoreo",
    "slide": "tipos-deriva",
    "difficulty": "intermedia",
    "type": "caso",
    "prompt": "En una ventana de producción, el 25 % de los tickets llega nulo y el consumo llega en pesos y no en miles. ¿Cómo se clasifica la situación?",
    "options": [
      {
        "text": "Concept drift, porque cambió la relación entre las entradas y la etiqueta del modelo",
        "feedback": "No se sabe nada de la relación; hay defectos evidentes en la entrada."
      },
      {
        "text": "Data drift legítimo del negocio, que no exige acción alguna del equipo responsable",
        "feedback": "Un cambio de unidad y nulos masivos son defectos, no un cambio natural del negocio."
      },
      {
        "text": "Problema de calidad en la entrada (nulos y unidad), que se corrige en la fuente",
        "feedback": "Correcto: hay defectos de datos que se resuelven con remediación y revalidación."
      },
      {
        "text": "Degradación confirmada del modelo, porque ya hay nulos en la entrada de producción",
        "feedback": "La degradación se confirma con métricas y etiquetas, no con nulos."
      }
    ],
    "answer": 2,
    "justification": "Nulos masivos y un cambio de unidad son problemas de calidad (completitud, consistencia, validez) en la entrada. Se separan de data drift y concept drift porque la acción es distinta: corregir en la fuente. Elaboración didáctica.",
    "concept": "degradacion-inferencia"
  },
  {
    "id": "c05-monitoreo-07",
    "topic": "monitoreo",
    "slide": "monitor-deriva",
    "difficulty": "avanzada",
    "type": "conceptual",
    "prompt": "¿Qué mide el estadístico KS de dos muestras que se usa en el monitor?",
    "options": [
      {
        "text": "La diferencia de medias entre las dos muestras, calculada sobre los valores sin nulos",
        "feedback": "La diferencia de medias es otro indicador, más limitado."
      },
      {
        "text": "La máxima diferencia entre las distribuciones acumuladas de ambas muestras",
        "feedback": "Correcto: D = máx |F_ref(x) − F_obs(x)|."
      },
      {
        "text": "La proporción de valores nulos de la ventana nueva respecto de la referencia",
        "feedback": "La tasa de nulos es un indicador distinto."
      },
      {
        "text": "La caída de recall del modelo frente a su referencia en el conjunto de prueba",
        "feedback": "Eso es rendimiento y exige etiquetas; el KS solo compara distribuciones."
      }
    ],
    "answer": 1,
    "justification": "El estadístico de Kolmogórov-Smirnov mide la máxima distancia entre dos funciones de distribución acumulada, sin definir intervalos. Detecta cambio de distribución, no degradación (profundización: Rabanser et al., 2019).",
    "concept": "estadistico-ks"
  },
  {
    "id": "c05-caso-01",
    "topic": "caso",
    "slide": "comite-gobernanza",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "¿Cuál es la función principal del comité de gobernanza en el caso integrador?",
    "options": [
      {
        "text": "Ejecutar las consultas y las transformaciones técnicas sobre los datos del operador ficticio",
        "feedback": "La ejecución técnica corresponde a roles operativos."
      },
      {
        "text": "Entrenar y ajustar el modelo de abandono para mejorar sus métricas de rendimiento",
        "feedback": "Entrenar el modelo es una tarea técnica; el comité decide sobre riesgos y excepciones."
      },
      {
        "text": "Decidir sobre políticas, excepciones y prioridades con evidencia, y registrar sus decisiones",
        "feedback": "Correcto: el comité decide y asigna; otros ejecutan los controles técnicos."
      },
      {
        "text": "Sustituir al propietario de los datos cuando este no responde las alertas del sistema",
        "feedback": "El comité no sustituye roles: define autoridad y responsabilidades."
      }
    ],
    "answer": 2,
    "justification": "Elaboración didáctica sobre los roles del libro (pp. 41 y 44) y el marco de gobernanza de la Clase 02. El comité decide con evidencia, asigna responsables y deja registro.",
    "concept": "comite-gobernanza"
  },
  {
    "id": "c05-caso-02",
    "topic": "caso",
    "slide": "roles-evidencias",
    "difficulty": "intermedia",
    "type": "aplicacion",
    "prompt": "Una analista detecta que un grupo de facturas tiene la unidad equivocada y propone corregirlas en masa, lo que cambiaría cifras ya publicadas. ¿Quién debe aprobar la corrección?",
    "options": [
      {
        "text": "La propia analista, porque fue quien detectó el error y conoce mejor el problema técnico del caso",
        "feedback": "Detectar el error no otorga autoridad para decidir un cambio masivo."
      },
      {
        "text": "El rol con autoridad sobre esos datos, normalmente su propietario, con evidencia y registro",
        "feedback": "Correcto: quien propone no aprueba; la decisión necesita autoridad, evidencia y registro."
      },
      {
        "text": "El modelo de detección, si asigna una puntuación alta a esas facturas por su rareza",
        "feedback": "Un modelo propone alertas; no tiene autoridad de decisión."
      },
      {
        "text": "Nadie: las correcciones masivas se aplican de inmediato para ahorrar tiempo de revisión",
        "feedback": "Sin aprobación ni registro, la corrección no es una decisión gobernada."
      }
    ],
    "answer": 1,
    "justification": "Una decisión autorizada requiere un rol con autoridad (propietario, libro p. 44), evidencia y registro. La matriz RACI de la Clase 02 sirve para explicitar quién aprueba y quién ejecuta. Elaboración didáctica.",
    "concept": "decision-autorizada"
  },
  {
    "id": "c05-caso-03",
    "topic": "caso",
    "slide": "roles-evidencias",
    "difficulty": "intermedia",
    "type": "conceptual",
    "prompt": "¿Qué debe contener como mínimo una entrada del registro de decisiones?",
    "options": [
      {
        "text": "Solo la fecha y la hora en que se realizó la reunión, sin más detalles",
        "feedback": "Sin qué, quién y por qué, la fecha no permite reconstruir la decisión."
      },
      {
        "text": "El resultado numérico del modelo en el momento de la reunión, sin otras descripciones",
        "feedback": "Un número sin contexto no documenta una decisión."
      },
      {
        "text": "El nombre de la herramienta usada, porque los responsables ya se conocen",
        "feedback": "Registrar responsables es esencial para rendir cuentas."
      },
      {
        "text": "Qué se decidió, quién, con qué evidencia, cuándo y qué acciones se derivan",
        "feedback": "Correcto: esos elementos permiten explicar y auditar la decisión."
      }
    ],
    "answer": 3,
    "justification": "El registro de decisiones recoge el porqué: qué se decidió, quién, con qué evidencia, cuándo y con qué acciones. Se diferencia del registro de transformaciones (Clase 02). Elaboración didáctica.",
    "concept": "registro-decisiones"
  },
  {
    "id": "c05-caso-04",
    "topic": "caso",
    "slide": "roles-evidencias",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "Una auditoría por muestreo encuentra 3 registros incorrectos que ningún control automático había señalado. ¿Qué indica?",
    "options": [
      {
        "text": "Falsos negativos de los controles: falta una regla o señal que debe ajustarse y documentarse",
        "feedback": "Correcto: la auditoría revela lo que los controles no vieron y alimenta su mejora."
      },
      {
        "text": "Que los controles funcionan perfectamente y que la auditoría por muestreo exagera los hallazgos",
        "feedback": "Si existen errores sin alerta, hay falsos negativos."
      },
      {
        "text": "Que los registros son anomalías legítimas, porque ningún control automático las señaló",
        "feedback": "No haber sido señalados no los convierte en legítimos."
      },
      {
        "text": "Que no se deben informar, porque la auditoría solo corrige y nunca reporta sus hallazgos",
        "feedback": "La auditoría verifica y reporta hallazgos para que los responsables decidan."
      }
    ],
    "answer": 0,
    "justification": "Un falso negativo es un caso positivo que el control no señaló. La auditoría de datos (libro pp. 43–44) verifica y reporta; sus hallazgos deben alimentar los controles. Elaboración didáctica.",
    "concept": "falso-negativo"
  },
  {
    "id": "c05-caso-05",
    "topic": "caso",
    "slide": "accion-formativa-2",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "¿Qué incidencia tiene la Acción Formativa 2 (el foro) en la calificación?",
    "options": [
      {
        "text": "Pesa el 10 %, igual que el cuestionario final de la sección",
        "feedback": "10 % es la ponderación del cuestionario final, no del foro."
      },
      {
        "text": "Ninguna: es un foro sin incidencia en la calificación",
        "feedback": "Correcto: así lo establecen la propia Acción Formativa 2 (p. 2) y la Ruta de aprendizaje general (p. 8)."
      },
      {
        "text": "Pesa el 40 %, igual que la Actividad 1.1",
        "feedback": "40 % corresponde a la Actividad 1.1."
      },
      {
        "text": "Pesa el 50 %, igual que la Actividad 2.1",
        "feedback": "50 % corresponde a la Actividad 2.1; el foro no tiene incidencia."
      }
    ],
    "answer": 1,
    "justification": "La Acción Formativa 2 es un foro «sin incidencia en la calificación» (AF2, p. 2; Ruta general, p. 8). Las ponderaciones institucionales son: Actividad 1.1 40 %, Actividad 2.1 50 % y cuestionario final 10 % (Ruta general, p. 11).",
    "concept": "gobernanza-datos"
  },
  {
    "id": "c05-caso-06",
    "topic": "caso",
    "slide": "accion-formativa-2",
    "difficulty": "intermedia",
    "type": "aplicacion",
    "prompt": "Una persona usó una herramienta de IA para mejorar la redacción de un trabajo de la asignatura. ¿Qué exige la política institucional?",
    "options": [
      {
        "text": "Nada, siempre que la IA solo haya revisado la redacción y no el contenido del trabajo",
        "feedback": "La política incluye la asistencia en la redacción."
      },
      {
        "text": "Ocultar el uso, para que el trabajo parezca escrito íntegramente por la persona que lo entrega",
        "feedback": "Ocultarlo contradice la política de transparencia."
      },
      {
        "text": "Que el trabajo lo produzca la IA completa, ya que es una herramienta autorizada",
        "feedback": "El trabajo debe reflejar principalmente el esfuerzo personal."
      },
      {
        "text": "Indicar de forma transparente qué herramienta usó y en qué grado, con el análisis propio",
        "feedback": "Correcto: la Ruta general (p. 11) pide declarar el grado de uso y cuáles herramientas."
      }
    ],
    "answer": 3,
    "justification": "La Ruta de aprendizaje general (p. 11) exige indicar de manera transparente el grado de utilización y las herramientas de IA empleadas, y que el uso sea complementario y no reemplace el análisis propio.",
    "concept": "uso-transparente-ia"
  },
  {
    "id": "c05-caso-07",
    "topic": "caso",
    "slide": "comite-gobernanza",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "El comité tiene dos hallazgos: A) una unidad mal convertida afecta a todo un segmento y alimenta un modelo; B) errores ortográficos en una columna de comentarios. ¿Cómo debe priorizarlos?",
    "options": [
      {
        "text": "B primero, porque es más fácil de corregir y se cierra más rápido",
        "feedback": "La facilidad no es el criterio principal de prioridad."
      },
      {
        "text": "Tratarlos igual, porque todos los defectos de datos tienen el mismo riesgo",
        "feedback": "Los riesgos difieren según el alcance y el impacto."
      },
      {
        "text": "A primero, por su mayor alcance e impacto; B se programa después",
        "feedback": "Correcto: la prioridad combina probabilidad e impacto, no solo la facilidad de corregir."
      },
      {
        "text": "No actuar sobre ninguno hasta que el modelo muestre una degradación medida",
        "feedback": "Esperar daño medido puede ser tarde para un defecto de alto impacto."
      }
    ],
    "answer": 2,
    "justification": "Valorar el riesgo de datos (probabilidad e impacto) permite priorizar controles y supervisión. Es un juicio con criterios declarados, no un número exacto. Elaboración didáctica sobre el caso integrador.",
    "concept": "riesgo-datos"
  },
  {
    "id": "c05-actividad-01",
    "topic": "actividad",
    "slide": "actividad-21",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "Pregunta de orientación sobre el paso 9 de la Actividad 2.1; no hace parte del cuestionario final oficial. ¿Qué pide ese paso?",
    "options": [
      {
        "text": "Explicar cómo una tecnología emergente (IA o Blockchain) podría fortalecer la estrategia; no implementarla",
        "feedback": "Correcto: se elige una tecnología y se explica su aporte; el paso no pide desarrollarla."
      },
      {
        "text": "Implementar y desplegar ambas tecnologías sobre el dataset completo y entregar el código fuente del proyecto",
        "feedback": "El verbo del paso es explicar, no implementar."
      },
      {
        "text": "Elegir cualquier tecnología nueva, aunque no sea IA ni Blockchain, siempre que sea reciente",
        "feedback": "El paso acota las opciones a IA o Blockchain."
      },
      {
        "text": "Reemplazar por completo la estrategia de calidad por la tecnología elegida para el caso",
        "feedback": "La tecnología fortalece la estrategia propuesta, no la sustituye."
      }
    ],
    "answer": 0,
    "justification": "El paso 9 de la Actividad 2.1 (pp. 4–5) pide explicar cómo una tecnología emergente (IA o Blockchain) podría fortalecer la estrategia mediante aspectos como automatización de controles, trazabilidad, auditoría y monitoreo. Orientación sin respuesta modelo.",
    "concept": "ia-gobernanza"
  },
  {
    "id": "c05-actividad-02",
    "topic": "actividad",
    "slide": "ruta-actividad",
    "difficulty": "intermedia",
    "type": "caso",
    "prompt": "Pregunta de orientación sobre la Actividad 2.1; no hace parte del cuestionario final oficial. Al explicar el aspecto de trazabilidad con una tecnología emergente, ¿qué conviene tener presente?",
    "options": [
      {
        "text": "Afirmar que la tecnología asegura la veracidad de todos los datos registrados en el sistema",
        "feedback": "Ninguna de las dos tecnologías asegura veracidad."
      },
      {
        "text": "Omitir los límites de la tecnología para que la propuesta parezca más sólida y completa",
        "feedback": "Omitir límites debilita el análisis."
      },
      {
        "text": "Copiar un texto generado por IA sin declarar su uso, para ahorrar tiempo de redacción",
        "feedback": "La política de la asignatura exige declarar el uso de IA."
      },
      {
        "text": "Señalar qué aporta y qué no garantiza la tecnología, como la veracidad del dato",
        "feedback": "Correcto: una explicación sólida incluye los límites de la tecnología."
      }
    ],
    "answer": 3,
    "justification": "La rúbrica valora el aporte de las tecnologías emergentes al fortalecimiento del proceso (Actividad 2.1, pp. 7–8). Una explicación honesta incluye lo que la tecnología no garantiza. No se redacta una respuesta modelo.",
    "concept": "inmutabilidad"
  },
  {
    "id": "c05-close-01",
    "topic": "close",
    "slide": "cierre",
    "difficulty": "intermedia",
    "type": "conceptual",
    "prompt": "¿Por qué detectar data drift no basta para afirmar que el modelo empeoró?",
    "options": [
      {
        "text": "Porque el rendimiento se mide con etiquetas; el cambio de entradas no implica caída de métricas",
        "feedback": "Correcto: son señales distintas: una de datos y otra de rendimiento."
      },
      {
        "text": "Porque el data drift siempre indica que el modelo mejoró con los datos nuevos de producción",
        "feedback": "El drift no implica mejora ni empeoramiento."
      },
      {
        "text": "Porque el PSI se calcula solo sobre el conjunto de entrenamiento original, sin ventanas nuevas de datos",
        "feedback": "El PSI compara una referencia con una ventana nueva."
      },
      {
        "text": "Porque las métricas del modelo se calculan sin necesidad de etiquetas de ningún tipo",
        "feedback": "Las métricas de clasificación exigen etiquetas."
      }
    ],
    "answer": 0,
    "justification": "El data drift es un cambio de distribución de las entradas; la degradación es una caída medida del rendimiento con etiquetas. Pueden ir juntas o por separado.",
    "concept": "degradacion-modelo"
  },
  {
    "id": "c05-close-02",
    "topic": "close",
    "slide": "cierre",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "Idea para llevar: ¿qué principio resume la clase sobre IA y gobernanza de datos?",
    "options": [
      {
        "text": "La IA sustituye a los responsables de datos porque aprende de los datos históricos",
        "feedback": "Los responsables y el registro de decisiones siguen siendo indispensables."
      },
      {
        "text": "Un hash o una blockchain garantizan que los datos registrados son verdaderos",
        "feedback": "Garantizan integridad frente a un valor previo, no veracidad."
      },
      {
        "text": "La automatización propone; el gobierno exige responsables, evidencia y supervisión",
        "feedback": "Correcto: la tecnología apoya los controles, pero no sustituye roles ni registros."
      },
      {
        "text": "Un modelo sin alertas de datos no necesita monitoreo ni auditoría posterior en producción",
        "feedback": "La ausencia de alertas no garantiza que el modelo funcione."
      }
    ],
    "answer": 2,
    "justification": "La IA automatiza validación y detección (libro, p. 83 y p. 90); la supervisión humana y el registro de decisiones son criterio de la clase. La tecnología apoya la gobernanza, no la sustituye.",
    "concept": "ia-gobernanza"
  },
  {
    "id": "c05-repaso-01",
    "topic": "repaso",
    "slide": "repaso-cinco-clases",
    "difficulty": "intermedia",
    "type": "conceptual",
    "prompt": "Un clasificador de abandono alcanza una accuracy de 0,90. ¿Qué dice eso sobre la exactitud (Accuracy) de los datos como dimensión de calidad?",
    "options": [
      {
        "text": "Que los datos son exactos en un 90 %, porque la accuracy resume su calidad general",
        "feedback": "La accuracy del modelo no mide la calidad de los datos."
      },
      {
        "text": "Nada directo: la accuracy cuenta predicciones correctas; la exactitud se verifica contra una fuente",
        "feedback": "Correcto: son conceptos de clases distintas que comparten un nombre en inglés."
      },
      {
        "text": "Que el 10 % restante de los datos está duplicado, porque ese porcentaje no se acertó en la prueba del modelo",
        "feedback": "Los errores del modelo no equivalen a duplicados en los datos."
      },
      {
        "text": "Que la exactitud del dato se calcula como el recall del modelo sobre el conjunto de prueba",
        "feedback": "El recall mide otra cosa: la proporción de positivos detectados."
      }
    ],
    "answer": 1,
    "justification": "La exactitud de la Clase 03 compara un valor con la realidad (fuente de referencia). La accuracy de clasificación de la Clase 04 es la proporción de predicciones correctas del modelo. Una accuracy alta tampoco prueba que los datos o las etiquetas estén bien.",
    "concept": "exactitud-datos"
  },
  {
    "id": "c05-repaso-02",
    "topic": "repaso",
    "slide": "repaso-cinco-clases",
    "difficulty": "intermedia",
    "type": "aplicacion",
    "prompt": "Cada lote que ingresa al Data Lake del operador ficticio se guarda con su fuente, su número de registros y un hash del contenido aceptado. ¿Qué aporta a la trazabilidad de las clases 01 y 05?",
    "options": [
      {
        "text": "Demuestra que los datos del lote son exactos y completos según las reglas de calidad",
        "feedback": "El hash no mide exactitud ni completitud."
      },
      {
        "text": "Sustituye al linaje, porque el hash ya describe todas las transformaciones aplicadas al lote de datos",
        "feedback": "El hash no describe transformaciones; el linaje y el registro de transformaciones siguen siendo necesarios."
      },
      {
        "text": "Permite saber qué lote alimentó una corrida y detectar si cambió, sin probar que fuera correcto",
        "feedback": "Correcto: aporta identidad e integridad del lote, no veracidad."
      },
      {
        "text": "Evita que alguien con acceso a ese almacenamiento modifique el lote y su hash sin dejar rastro",
        "feedback": "Quien controla el almacenamiento puede modificar ambos; se necesitaría un anclaje externo."
      }
    ],
    "answer": 2,
    "justification": "El linaje y la trazabilidad (Clase 01) responden de dónde viene un dato y qué se le hizo. La huella del lote añade verificación de integridad respecto de un valor previo; no prueba veracidad y no impide la alteración si el atacante controla ambos.",
    "concept": "trazabilidad"
  },
  {
    "id": "c05-repaso-03",
    "topic": "repaso",
    "slide": "repaso-cinco-clases",
    "difficulty": "intermedia",
    "type": "caso",
    "prompt": "Se debe corregir en la fuente un grupo de registros con unidad equivocada. En una matriz RACI de la Clase 02, ¿cómo se reparte razonablemente el trabajo?",
    "options": [
      {
        "text": "El propietario aprueba, el administrador gestiona y verifica, y el custodio ejecuta el cambio técnico",
        "feedback": "Correcto: se separa quién rinde cuentas, quién gestiona y quién opera."
      },
      {
        "text": "El propietario ejecuta el cambio técnico, el custodio aprueba y el administrador solo observa el proceso",
        "feedback": "Se invirtieron las funciones: el propietario no opera ni el custodio aprueba."
      },
      {
        "text": "Solo el administrador de datos decide, ejecuta, aprueba y verifica sin informar a nadie más",
        "feedback": "Concentrar todas las funciones elimina el control mutuo."
      },
      {
        "text": "El modelo de detección aprueba y ejecuta el cambio sin intervención de ningún rol humano",
        "feedback": "El modelo no es un rol con autoridad en la matriz RACI."
      }
    ],
    "answer": 0,
    "justification": "La Clase 02 define propietario (uso estratégico, libro p. 44), administrador (gestión de operaciones, p. 44) y custodio (operación técnica, profundización), y la matriz RACI para asignar tareas. En la Clase 05 una corrección masiva exige autoridad, evidencia y registro.",
    "concept": "matriz-raci"
  },
  {
    "id": "c05-repaso-04",
    "topic": "repaso",
    "slide": "repaso-cinco-clases",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "Un lote falla la puerta de calidad antes de alimentar el entrenamiento del modelo. ¿Cuál es la ruta más coherente con las clases 03 y 05?",
    "options": [
      {
        "text": "Entrenar con el lote y revisar después las métricas del modelo para ver si hay problemas",
        "feedback": "El defecto ya habría entrado al modelo."
      },
      {
        "text": "Cuarentena, registro de la incidencia, remediación, revalidación y solo entonces entrenar",
        "feedback": "Correcto: respeta la cadena de la Clase 03 antes de que el dato llegue al modelo."
      },
      {
        "text": "Eliminar la regla que falla para que el lote pase y el entrenamiento continúe sin demoras",
        "feedback": "Quitar la regla oculta el defecto, no lo resuelve."
      },
      {
        "text": "Corregir el lote sin registrar la incidencia ni revalidar, para ahorrar pasos y tiempo",
        "feedback": "Sin registro ni revalidación no hay evidencia de que se corrigió."
      }
    ],
    "answer": 1,
    "justification": "La puerta de calidad (Clase 03) protege lo que llega al modelo. La ruta es cuarentena, incidencia, remediación y revalidación; luego se entrena. Una remediación no promete mejorar una métrica, pero evita aprender de datos con defecto conocido.",
    "concept": "quality-gate"
  },
  {
    "id": "c05-repaso-05",
    "topic": "repaso",
    "slide": "repaso-cinco-clases",
    "difficulty": "intermedia",
    "type": "aplicacion",
    "prompt": "Al unir el CRM y el ERP quedan facturas con clientes inexistentes y el equipo entrena el modelo con la tabla tal cual. ¿Qué riesgo se introduce según las clases 04 y 05?",
    "options": [
      {
        "text": "Ninguno: el modelo ignora automáticamente las filas con referencias rotas al entrenar",
        "feedback": "Un modelo no distingue una fila defectuosa de una correcta."
      },
      {
        "text": "Solo un riesgo de formato, ya que las referencias rotas no afectan el aprendizaje del modelo",
        "feedback": "Afectan cobertura y relaciones entre variables."
      },
      {
        "text": "Una mejora del modelo, porque tiene más filas disponibles para aprender patrones",
        "feedback": "Más filas defectuosas no equivalen a más información útil."
      },
      {
        "text": "El modelo hereda filas incompletas o con referencias rotas sin criterio documentado",
        "feedback": "Correcto: los defectos de integración se vuelven defectos del modelo."
      }
    ],
    "answer": 3,
    "justification": "Los huérfanos y las claves nulas (Clases 03 y 04) deben resolverse, documentarse o aislarse antes de integrar. En la Clase 05, un defecto de integración se traslada al entrenamiento y al modelo.",
    "concept": "integracion-datos"
  },
  {
    "id": "c05-repaso-06",
    "topic": "repaso",
    "slide": "repaso-cinco-clases",
    "difficulty": "avanzada",
    "type": "conceptual",
    "prompt": "Dos casos: un imputador ajustado con todo el dataset antes de dividir en entrenamiento y prueba, y una variable registrada después de la baja del cliente. ¿Qué tienen en común y en qué se diferencian?",
    "options": [
      {
        "text": "Ambos son fuga: el primero filtra estadísticas de la prueba al entrenamiento; el segundo entrega el resultado mismo",
        "feedback": "Correcto: ambas violan la separación, pero la segunda delata directamente lo que se predice."
      },
      {
        "text": "Ninguno es fuga: ajustar un imputador con todos los datos solo mejora la calidad del entrenamiento y es práctica recomendada",
        "feedback": "Ajustar con la prueba incluida es una fuga de método."
      },
      {
        "text": "Solo el primero es fuga, porque las variables posteriores a un evento son datos más completos y válidos",
        "feedback": "Una variable posterior al evento es el ejemplo clásico de fuga."
      },
      {
        "text": "Los dos son sesgos de selección, porque ambos filtran filas del conjunto de datos de entrenamiento",
        "feedback": "No se filtran filas; se filtra información."
      }
    ],
    "answer": 0,
    "justification": "La fuga de información (Clase 01 y 04; Kaufman et al., 2012) ocurre cuando el entrenamiento usa información que no estaría disponible al predecir. El ajuste de imputación o escalado con todo el dataset es un error de método; una variable del futuro entrega el resultado.",
    "concept": "fuga-informacion"
  },
  {
    "id": "c05-repaso-07",
    "topic": "repaso",
    "slide": "repaso-cinco-clases",
    "difficulty": "intermedia",
    "type": "arquitectura",
    "prompt": "Un proceso nocturno por lotes del operador ficticio pasa a recibir lecturas en flujo continuo. ¿Qué controles de las clases anteriores deben trasladarse al flujo?",
    "options": [
      {
        "text": "Ninguno: en un flujo los datos son siempre confiables porque llegan en tiempo real y sin errores",
        "feedback": "Que lleguen en tiempo real no los hace confiables."
      },
      {
        "text": "Solo la validación posterior que se hacía al final de la noche, sin cambios",
        "feedback": "Revisar al final no sirve si los resultados se publican durante el día."
      },
      {
        "text": "Validación, descarte de duplicados, cuarentena y registro por ventana, sobre la marcha",
        "feedback": "Correcto: el flujo no espera a que el dato se revise; los controles deben ir en el camino."
      },
      {
        "text": "Solo el almacenamiento en capas, ya que las reglas de calidad no aplican a eventos",
        "feedback": "Las reglas de calidad aplican a eventos igual que a lotes."
      }
    ],
    "answer": 2,
    "justification": "Los controles de calidad (Clase 03) y la idempotencia, las ventanas y los eventos tardíos (Clase 01) se aplican al flujo. En flujo, además, cada ventana debe dejar trazabilidad (fuente, aceptados, hash). Elaboración didáctica; Tabla 7 del libro (p. 73).",
    "concept": "data-streaming"
  },
  {
    "id": "c05-repaso-08",
    "topic": "repaso",
    "slide": "repaso-cinco-clases",
    "difficulty": "intermedia",
    "type": "conceptual",
    "prompt": "Un control rechaza valores fuera de rango con una regla fija y otro usa un modelo que puntúa eventos raros. ¿Qué comparten ambos desde la gobernanza?",
    "options": [
      {
        "text": "Ninguna exigencia, porque una vez automatizados dejan de requerir supervisión",
        "feedback": "Un control automático también falla y debe revisarse."
      },
      {
        "text": "Ambos son IA, porque cualquier control automático aprende de los datos",
        "feedback": "La regla fija no aprende de los datos."
      },
      {
        "text": "Ambos garantizan la ausencia de errores en los datos que revisan durante la corrida",
        "feedback": "Ningún control garantiza ausencia de errores."
      },
      {
        "text": "Ambos requieren responsables, evidencia y supervisión, aunque con riesgos distintos",
        "feedback": "Correcto: la regla es predecible y limitada; el modelo puede captar más, pero también equivocarse sin avisar."
      }
    ],
    "answer": 3,
    "justification": "La automatización determinista y la IA se distinguen por cómo operan (reglas fijas frente a aprendizaje de datos), pero comparten el requisito de roles, evidencia y supervisión. Elaboración didáctica.",
    "concept": "automatizacion-determinista"
  },
  {
    "id": "c05-repaso-09",
    "topic": "repaso",
    "slide": "repaso-cinco-clases",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "Un detector de anomalías señala un evento de facturación. ¿Qué ruta de las clases 03 y 05 es la correcta?",
    "options": [
      {
        "text": "Corregirlo automáticamente porque toda alerta es un error por definición del detector",
        "feedback": "Una alerta no es un error confirmado."
      },
      {
        "text": "Revisar: si es error confirmado, incidencia, remediación y revalidación; si es legítimo, documentarlo",
        "feedback": "Correcto: la alerta es una sospecha y la acción depende de lo que revele la verificación."
      },
      {
        "text": "Eliminarlo de inmediato para que los indicadores de calidad suban, sin dejar registro de la decisión",
        "feedback": "Eliminar sin verificar puede destruir un dato legítimo."
      },
      {
        "text": "Ignorarlo, porque los detectores no deben usarse para ninguna decisión de calidad",
        "feedback": "Se usan para priorizar la revisión, con supervisión humana."
      }
    ],
    "answer": 1,
    "justification": "Anomalía no es error confirmado. La ruta de la Clase 03 (incidencia, remediación, revalidación) se aplica cuando la verificación confirma el error; si es legítimo se conserva con una nota. Elaboración didáctica.",
    "concept": "incidencia-calidad"
  },
  {
    "id": "c05-repaso-10",
    "topic": "repaso",
    "slide": "repaso-cinco-clases",
    "difficulty": "avanzada",
    "type": "arquitectura",
    "prompt": "¿Cuál es una secuencia coherente para gobernar un proyecto de IA con los conceptos de las cinco clases?",
    "options": [
      {
        "text": "Entrenar el modelo, adquirir los datos, validarlos al final y monitorear solo si hay quejas",
        "feedback": "Entrenar antes de adquirir y validar invierte la lógica."
      },
      {
        "text": "Adquirir con trazabilidad, validar, integrar, entrenar con una prueba aislada, monitorear y auditar con registro",
        "feedback": "Correcto: mantiene calidad antes del modelo y control después de él."
      },
      {
        "text": "Integrar los datos, publicar el modelo, validar la calidad cuando haya incidencias y auditar al cierre del proyecto",
        "feedback": "Validar solo después de publicar traslada defectos a producción."
      },
      {
        "text": "Adquirir los datos, entrenar con todas las filas, evaluar con las mismas filas y archivar el resultado",
        "feedback": "Evaluar con las filas de entrenamiento invalida la evaluación y no hay monitoreo ni registro."
      }
    ],
    "answer": 1,
    "justification": "La ruta de la asignatura: adquirir con trazabilidad (Clase 01), transformar y gobernar (02), validar la calidad (03), integrar y preparar el modelo (04), y en la 05 monitorear, auditar y registrar decisiones con supervisión.",
    "concept": "gobernanza-datos"
  }
] });
