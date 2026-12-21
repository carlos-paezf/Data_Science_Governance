/* Clase 03 · banco de preguntas formativas (no evaluativas). Contrato: docs/fases/02/contratos.md §2.4.
   Escenarios sintéticos: lote de clientes y facturas de una empresa ficticia de telecomunicaciones (tests/fixtures/c03). Las cifras provienen de expected.json o de cálculos sobre dataset.json.
   No reproducen evaluaciones oficiales ni resuelven la Actividad 2.1. Validez, unicidad, tipos de integridad y SQL son ampliación de literatura externa; los umbrales son ilustrativos. */
AcademicRegistry.define('03', { questions: [
  {
    "id": "c03-close-01",
    "topic": "close",
    "slide": "sintesis",
    "difficulty": "intermedia",
    "type": "conceptual",
    "prompt": "Un reporte afirma «la calidad del lote es 87 %». ¿Qué falta para que esa cifra permita decidir?",
    "options": [
      {
        "text": "Un gráfico de barras que compare la cifra con el mes anterior y con la meta anual de la institución",
        "feedback": "Comparar en el tiempo ayuda, pero sigue sin decir qué regla se midió ni sobre cuántos registros."
      },
      {
        "text": "La regla de cada dimensión, su numerador y denominador, los no evaluables y el umbral",
        "feedback": "Correcto: sin regla ni conteos el porcentaje no es verificable ni comparable."
      },
      {
        "text": "Redondear la cifra a un entero y presentarla como semáforo verde, amarillo o rojo",
        "feedback": "Un semáforo resume, pero oculta la regla y los denominadores."
      },
      {
        "text": "Nada más: un promedio global de dimensiones ya es suficiente para aceptar el lote",
        "feedback": "Un promedio puede ocultar una regla crítica que falla (por ejemplo, exactitud 5/8)."
      }
    ],
    "answer": 1,
    "justification": "La síntesis de la clase: medir con reglas declaradas. Un indicador sin regla, numerador, denominador y no evaluables no permite verificar ni decidir; el promedio global (87,0 % antes de remediar, de los indicadores redondeados mostrados) oculta que exactitud y unicidad, reglas críticas, fallan.",
    "concept": "indicador-calidad"
  },
  {
    "id": "c03-close-02",
    "topic": "close",
    "slide": "sintesis",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "Tras remediar, completitud baja de 94,2 % a 93,8 % aunque se corrigieron tres registros. ¿Qué conclusión es correcta?",
    "options": [
      {
        "text": "La remediación empeoró el lote y debe revertirse antes de publicar el reporte",
        "feedback": "La cifra cambió de denominador (104 a 80 celdas): no es comparable sin explicarlo."
      },
      {
        "text": "El indicador está mal calculado, porque corregir registros siempre debe subirlo",
        "feedback": "Corregir con evidencia no garantiza subir cada indicador; el cálculo es correcto."
      },
      {
        "text": "Conviene imputar los dos correos faltantes para que la cifra vuelva a subir",
        "feedback": "Imputar cambia el indicador sin aportar información real."
      },
      {
        "text": "Aislar filas cambió el denominador, por lo que se informa con conteos 98/104 y 75/80",
        "feedback": "Correcto: el reporte antes/después debe mostrar conteos y explicar el cambio de población."
      }
    ],
    "answer": 3,
    "justification": "Al aislar C12 y las dos filas de C07 el lote pasa de 13 a 10 filas (104 a 80 celdas obligatorias). Los faltantes que quedan (C03, C05, C06, C08) pesan más sobre un denominador menor. Decidir con evidencia exige mostrar los conteos, no solo el porcentaje.",
    "concept": "reporte-calidad"
  },
  {
    "id": "c03-conexion-01",
    "topic": "conexion",
    "slide": "puente-clases",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "En la Clase 02 se ajustó un lote con reglas documentadas. ¿Qué pregunta nueva aborda la Clase 03 que la transformación, por sí sola, no responde?",
    "options": [
      {
        "text": "¿Cuál es la herramienta de ETL más rápida para repetir las transformaciones del lote?",
        "feedback": "La herramienta es una decisión técnica posterior; la pregunta de la clase es cuánto cumple el dato."
      },
      {
        "text": "¿Cuántas filas se pueden eliminar hasta que todos los indicadores lleguen a su umbral?",
        "feedback": "Eliminar filas para alcanzar un umbral cambia la población y no mejora la calidad."
      },
      {
        "text": "¿Qué columnas conviene imputar para que ningún indicador quede por debajo de 100 %?",
        "feedback": "Imputar para subir un indicador no mejora la calidad real; es una decisión que requiere evidencia."
      },
      {
        "text": "¿Cuánto del lote cumple reglas explícitas y si eso alcanza para el propósito declarado?",
        "feedback": "Correcto: medir convierte lo transformado en indicadores comparables con un umbral y un propósito."
      }
    ],
    "answer": 3,
    "justification": "Perfilar describe, transformar aplica reglas y medir evalúa el cumplimiento con indicadores. La Clase 03 agrega esa tercera actividad y la compara con umbrales fijados según el propósito.",
    "concept": "calidad-datos"
  },
  {
    "id": "c03-conexion-02",
    "topic": "conexion",
    "slide": "puente-clases",
    "difficulty": "intermedia",
    "type": "aplicacion",
    "prompt": "La Clase 01 perfiló un lote de 10 filas sin la columna email; este lote de 13 filas lo amplía, y su perfilamiento mostraría 6 celdas obligatorias vacías entre 8 columnas obligatorias. ¿Qué agrega la Clase 03 a ese hallazgo?",
    "options": [
      {
        "text": "Lo convierte en un indicador con numerador y denominador (98/104 = 94,2 %) que se compara con un umbral",
        "feedback": "Correcto: pasar de «hay 6 celdas vacías» a «98 de 104 presentes» permite comparar contra un umbral."
      },
      {
        "text": "Lo corrige imputando las 6 celdas hasta llegar a 100 % de completitud, con lo que el problema queda resuelto",
        "feedback": "Imputar sin evidencia cambia el indicador, no la calidad; además corregir es otra actividad."
      },
      {
        "text": "Lo vuelve innecesario, porque el indicador reemplaza al perfilamiento y ya no hay que revisar las columnas",
        "feedback": "El perfilamiento sigue siendo necesario para descubrir qué reglas escribir y dónde buscar defectos."
      }
    ],
    "answer": 0,
    "justification": "Con 8 columnas obligatorias y 13 filas hay 104 celdas obligatorias; 98 están presentes y 6 vacías (el lote de la Clase 03 amplía el de 10 filas de la Clase 01). El hallazgo del perfilamiento pasa a ser un indicador de completitud de 94,2 %, que se compara con un umbral.",
    "concept": "data-profiling"
  },
  {
    "id": "c03-conexion-03",
    "topic": "conexion",
    "slide": "introduccion",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "¿Cuál es el orden lógico de las tres actividades que recorren las clases 01, 02 y 03?",
    "options": [
      {
        "text": "Perfilar para describir, transformar para aplicar reglas y medir para evaluar con indicadores",
        "feedback": "Correcto: cada actividad usa el resultado de la anterior."
      },
      {
        "text": "Medir para decidir el propósito, perfilar para corregir y transformar para documentar los resultados",
        "feedback": "Se invierten los papeles: el propósito se define antes y perfilar no corrige."
      },
      {
        "text": "Transformar para descubrir defectos, medir para describir y perfilar para aplicar las reglas del lote",
        "feedback": "Perfilar describe y transformar aplica reglas; no al revés."
      },
      {
        "text": "Las tres son equivalentes y se ejecutan siempre juntas en una sola pasada sobre el conjunto de datos",
        "feedback": "Son actividades distintas con propósitos distintos, aunque se encadenen."
      }
    ],
    "answer": 0,
    "justification": "El ciclo es: perfilar (Clase 01) para conocer el estado del dato, transformar (Clase 02) para aplicar reglas documentadas y medir (Clase 03) para evaluar con indicadores cuánto cumple el dato con el propósito.",
    "concept": "indicador-calidad"
  },
  {
    "id": "c03-fund-01",
    "topic": "fund",
    "slide": "calidad-integridad",
    "difficulty": "basica",
    "type": "caso",
    "prompt": "El lote sintético sirve para contar clientes por tipo de contrato (Contract está presente en 13/13 filas), pero para contactarlos por correo faltan dos correos (C03 y C06) y C09 trae uno sin @. ¿Qué concluye la idea de calidad como adecuación al propósito?",
    "options": [
      {
        "text": "Que el lote tiene calidad alta, porque la mayoría de las columnas obligatorias están presentes",
        "feedback": "La calidad no se resume en una impresión global; se juzga según el uso concreto."
      },
      {
        "text": "Que el lote tiene calidad baja para cualquier uso, porque tres correos presentan algún defecto",
        "feedback": "Un defecto en el correo no afecta un uso que no lo necesita."
      },
      {
        "text": "Que la calidad es una propiedad del dato y no cambia con el uso que se le dé en cada análisis",
        "feedback": "Según el libro (p. 56), la calidad depende del uso para un propósito específico."
      },
      {
        "text": "Que la calidad depende del uso previsto: sirve para un conteo por grupos, pero no para escribirle a cada cliente",
        "feedback": "Correcto: el propósito determina qué atributos importan y cuánto defecto se tolera."
      }
    ],
    "answer": 3,
    "justification": "El libro «Adquisición, gestión y gobernanza de datos» (p. 56) plantea que la calidad depende del uso. Para contar contratos el lote es suficiente; para contactar clientes solo 10 de 13 filas tienen un correo utilizable.",
    "concept": "adecuacion-proposito"
  },
  {
    "id": "c03-fund-02",
    "topic": "fund",
    "slide": "calidad-integridad",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "¿Qué describe mejor la integridad de datos, según el glosario del libro y la elaboración de la clase?",
    "options": [
      {
        "text": "Que cada valor coincida con la realidad que describe, comprobado contra una fuente verificable y externa al lote",
        "feedback": "Eso describe la exactitud, no la integridad."
      },
      {
        "text": "Datos no alterados indebidamente, completos y confiables en el tiempo (glosario); la clase añade coherencia con las restricciones",
        "feedback": "Correcto: lo primero es la definición del glosario (p. 95); «coherencia con las restricciones» es la elaboración de la clase."
      },
      {
        "text": "Que los datos estén disponibles en el momento en que la decisión los necesita para actuar, sin demoras de acceso",
        "feedback": "Eso se acerca a la oportunidad, otra dimensión."
      },
      {
        "text": "Que los datos ocupen poco espacio y se consulten con rapidez en cualquier herramienta o sistema de la organización",
        "feedback": "El almacenamiento y el rendimiento son otra cuestión."
      }
    ],
    "answer": 1,
    "justification": "El glosario del libro (p. 95) define la integridad como datos no alterados indebidamente, completos y confiables en el tiempo. No equivale a exactitud: una factura puede apuntar a un cliente existente y tener un monto equivocado.",
    "concept": "integridad-datos"
  },
  {
    "id": "c03-fund-03",
    "topic": "fund",
    "slide": "exactitud",
    "difficulty": "intermedia",
    "type": "caso",
    "prompt": "C04 trae MonthlyCharges 42.30, un número con el formato correcto; el contrato verificado indica 45.30. C09 trae el correo «c09correo.test», sin @. ¿Qué dimensión detecta cada defecto?",
    "options": [
      {
        "text": "C04 se detecta con exactitud, contrastando con la referencia; C09 con validez, porque incumple el formato",
        "feedback": "Correcto: validar formato no demuestra exactitud, y la exactitud necesita una referencia."
      },
      {
        "text": "C04 y C09 se detectan con validez, porque en ambos hay un valor que no coincide con lo esperado",
        "feedback": "C04 pasa el formato; solo la referencia revela el error."
      },
      {
        "text": "C04 se detecta con validez y C09 con exactitud, porque el correo es el valor más lejano de la realidad",
        "feedback": "Se invierten las dimensiones: el formato es de validez, la coincidencia con la realidad es de exactitud."
      },
      {
        "text": "C04 se detecta con completitud, porque el valor correcto no está presente en el lote analizado",
        "feedback": "El valor 42.30 está presente: no hay un faltante."
      }
    ],
    "answer": 0,
    "justification": "La validez mide si el valor respeta tipo, formato o catálogo; la exactitud mide si coincide con la realidad según una fuente verificable. 42.30 es un número válido pero inexacto frente al contrato (45.30).",
    "concept": "exactitud-datos"
  },
  {
    "id": "c03-fund-04",
    "topic": "fund",
    "slide": "perfilar-validar-evaluar",
    "difficulty": "basica",
    "type": "aplicacion",
    "prompt": "Una analista ejecuta una regla que marca a C10 porque su Contract «Three year» no está en el catálogo {Month-to-month, One year, Two year}. La regla no cambia el valor ni calcula porcentajes. ¿Qué actividad realiza?",
    "options": [
      {
        "text": "Limpiar: modifica los valores incorrectos para que el lote quede utilizable de inmediato",
        "feedback": "Limpiar cambia valores; esta regla solo marca."
      },
      {
        "text": "Validar: comprueba cada dato contra una regla definida y marca lo que incumple sin modificarlo",
        "feedback": "Correcto: la validación detecta y clasifica; no corrige ni calcula indicadores."
      },
      {
        "text": "Perfilar: describe la distribución de los valores sin compararlos con ninguna regla específica",
        "feedback": "El perfilamiento describe; aquí se aplica una regla con un catálogo."
      },
      {
        "text": "Evaluar la calidad: calcula el porcentaje de cumplimiento de la regla sobre el lote completo",
        "feedback": "Evaluar implica calcular el indicador; la regla por sí sola solo marca el caso."
      }
    ],
    "answer": 1,
    "justification": "Perfilar describe, limpiar modifica, validar comprueba contra reglas y evaluar calcula indicadores. La regla del catálogo es una validación (libro, p. 58).",
    "concept": "validacion-datos"
  },
  {
    "id": "c03-fund-05",
    "topic": "fund",
    "slide": "completitud",
    "difficulty": "intermedia",
    "type": "codigo",
    "prompt": "El DataFrame `df` contiene el lote sintético de 13 filas (valores ausentes como None, C03 con correo vacío «»). `obligatorias` lista las 8 columnas obligatorias. ¿Qué imprime el código?",
    "code": {
      "language": "python",
      "source": "celdas = df[obligatorias].replace(\"\", pd.NA)\nprint(celdas.notna().sum().sum(), \"/\", celdas.size)"
    },
    "options": [
      {
        "text": "99 / 104: la cadena vacía de C03 se cuenta como presente porque es texto",
        "feedback": "Con el reemplazo previo, la cadena vacía pasa a ser faltante; sin él se obtendría 99."
      },
      {
        "text": "104 / 104: todas las columnas obligatorias existen en el DataFrame y tienen celda en cada fila",
        "feedback": "Existir la celda no equivale a tener valor; los nulos no se cuentan como presentes."
      },
      {
        "text": "98 / 104: el reemplazo trata la cadena vacía como faltante y se cuentan 6 celdas ausentes",
        "feedback": "Correcto: 104 celdas obligatorias, 98 presentes."
      },
      {
        "text": "13 / 104: se cuentan las filas y no las celdas presentes de las columnas obligatorias",
        "feedback": "`notna().sum().sum()` suma celdas, no filas."
      }
    ],
    "answer": 2,
    "justification": "Las 8 columnas obligatorias por 13 filas dan 104 celdas. Hay 5 nulos y 1 cadena vacía (C03, email): 6 ausentes y 98 presentes. Verificado con Python: sin el replace habría 99 presentes.",
    "concept": "completitud-datos"
  },
  {
    "id": "c03-fund-06",
    "topic": "fund",
    "slide": "completitud",
    "difficulty": "avanzada",
    "type": "resultados",
    "prompt": "En el lote, el correo de C03 llega como cadena vacía y el de C06 como nulo; los demás 11 de 13 correos tienen texto. ¿Cuál es la completitud de la columna email?",
    "options": [
      {
        "text": "11/13 = 84,6 %: la cadena vacía cuenta como faltante igual que el nulo en email",
        "feedback": "Correcto: los dos casos son datos ausentes para efectos de la regla."
      },
      {
        "text": "12/13 = 92,3 %: solo el nulo de C06 es faltante, pues la cadena vacía es texto",
        "feedback": "Una cadena vacía no aporta información; la regla de completitud la trata como ausente."
      },
      {
        "text": "13/13 = 100 %: todas las filas tienen la celda email, aunque algunas estén vacías",
        "feedback": "Tener la celda no es tener el dato."
      },
      {
        "text": "11/11 = 100 %: se excluyen del indicador las filas con correo ausente o vacío",
        "feedback": "Excluir los faltantes del denominador ocultaría justamente lo que la completitud mide."
      }
    ],
    "answer": 0,
    "justification": "Los faltantes son defecto de completitud y deben seguir en el denominador. En email hay 11 valores presentes entre 13 filas: 84,6 %, la columna con menor completitud del lote.",
    "concept": "valores-faltantes"
  },
  {
    "id": "c03-fund-07",
    "topic": "fund",
    "slide": "consistencia",
    "difficulty": "intermedia",
    "type": "conceptual",
    "prompt": "¿Cuál de estos defectos del lote es una inconsistencia entre atributos del mismo registro?",
    "options": [
      {
        "text": "C09: el correo «c09correo.test» no contiene el carácter @ que exige el formato",
        "feedback": "Es un defecto de validez de un solo atributo."
      },
      {
        "text": "C03: el correo está vacío y debería traer una dirección porque es obligatorio",
        "feedback": "Es un faltante: defecto de completitud."
      },
      {
        "text": "C11: tenure 24 y TotalCharges 45.00, que resulta menor que su MonthlyCharges de 80.00",
        "feedback": "Correcto: con 24 meses de antigüedad el total acumulado no puede ser menor que un solo cargo mensual."
      },
      {
        "text": "C04: MonthlyCharges es 42.30 y el contrato verificado indica 45.30 para ese cliente",
        "feedback": "Es una discrepancia con la referencia, es decir, de exactitud; la fila no se contradice a sí misma."
      }
    ],
    "answer": 2,
    "justification": "La consistencia detecta contradicciones entre datos relacionados (libro, pp. 57–58). En C11 los atributos tenure, MonthlyCharges y TotalCharges no pueden ser verdad a la vez.",
    "concept": "consistencia-datos"
  },
  {
    "id": "c03-fund-08",
    "topic": "fund",
    "slide": "consistencia",
    "difficulty": "avanzada",
    "type": "resultados",
    "prompt": "Regla: tenure = 0 implica TotalCharges = 0; tenure ≥ 1 implica TotalCharges ≥ MonthlyCharges. Se aplica a las 13 filas, donde C05, C07, C08 y C12 no tienen los datos necesarios y C11 incumple. ¿Cuál es el resultado correcto?",
    "options": [
      {
        "text": "13 filas evaluadas y 12 conformes: 92,3 %, porque solo C11 incumple la regla",
        "feedback": "Las filas sin datos necesarios no pueden declararse conformes."
      },
      {
        "text": "13 filas evaluadas y 8 conformes: 61,5 %, porque los no evaluables cuentan como incumplimientos",
        "feedback": "Contarlos como no conformes mezcla esta regla con la completitud y la validez."
      },
      {
        "text": "9 filas evaluadas y 8 conformes: 88,9 %, con 4 no evaluables informados aparte",
        "feedback": "Correcto: 13 menos 4 no evaluables son 9, y solo C11 incumple."
      },
      {
        "text": "9 filas evaluadas y 9 conformes: 100 %, porque C11 tiene un TotalCharges mayor que cero",
        "feedback": "Con tenure 24, la regla exige TotalCharges ≥ 80.00; 45.00 incumple."
      }
    ],
    "answer": 2,
    "justification": "Indicador = conformes / evaluados = 8/9 = 88,9 %. Las cuatro filas no evaluables (C05, C07, C08, C12) se informan aparte. La cifra coincide con los resultados de referencia de la clase.",
    "concept": "consistencia-datos"
  },
  {
    "id": "c03-fund-09",
    "topic": "fund",
    "slide": "iso-25012",
    "difficulty": "intermedia",
    "type": "conceptual",
    "prompt": "Un compañero afirma que ISO/IEC 25012 exige un mínimo de 95 % de completitud en cualquier conjunto de datos. ¿Qué corrección es adecuada?",
    "options": [
      {
        "text": "Es cierto, porque la norma fija el 95 % como valor mínimo y lo exige para toda organización",
        "feedback": "La norma no atribuye umbrales ni certificaciones por completitud."
      },
      {
        "text": "Es cierto solo para la completitud, que es la única característica que la norma cuantifica",
        "feedback": "La norma no cuantifica ninguna característica."
      },
      {
        "text": "Es falso porque la norma fija un mínimo de 98 % que aplica a la validez en bases relacionales",
        "feedback": "Tampoco hay un umbral de 98 %; ese número es un umbral ilustrativo de la clase."
      },
      {
        "text": "La norma define un modelo de características; los umbrales de la clase son solo ilustrativos",
        "feedback": "Correcto: ISO/IEC 25012 es un modelo, no una métrica, y no fija umbrales ni fórmulas."
      }
    ],
    "answer": 3,
    "justification": "El libro (p. 56) cita la norma como referencia de las dimensiones. La norma define características, inherentes o dependientes del sistema; las fórmulas y umbrales de la clase son elaboración didáctica.",
    "concept": "iso-25012"
  },
  {
    "id": "c03-fund-10",
    "topic": "fund",
    "slide": "contingencia-precision",
    "difficulty": "intermedia",
    "type": "conceptual",
    "prompt": "El libro llama «precisión (Accuracy)» a la cercanía de un dato al valor verdadero. Si un estudiante lee «Precision» en el informe de un clasificador, ¿qué debe entender?",
    "options": [
      {
        "text": "Una métrica de clasificación (aciertos entre los positivos predichos), distinta de la exactitud",
        "feedback": "Correcto: Precision y Accuracy son conceptos distintos aunque la traducción los acerque."
      },
      {
        "text": "Lo mismo que la exactitud del libro, medida contra una fuente de referencia verificada y en porcentaje",
        "feedback": "Precision no se mide contra una fuente verificada de valores verdaderos."
      },
      {
        "text": "El porcentaje de celdas presentes en las columnas obligatorias de la tabla de entrenamiento",
        "feedback": "Eso es completitud."
      },
      {
        "text": "La cantidad de decimales con que se almacena cada valor numérico en el conjunto de datos de prueba",
        "feedback": "Los decimales son un detalle de almacenamiento, no la métrica."
      }
    ],
    "answer": 0,
    "justification": "La clase usa «exactitud (Accuracy)» y reserva Precision para la repetibilidad o la métrica de clasificación. ISO/IEC 25012 también trata Precision como característica distinta.",
    "concept": "precision-medicion"
  },
  {
    "id": "c03-fund-11",
    "topic": "fund",
    "slide": "dimensiones-calidad",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "Según el libro, exactitud, completitud y consistencia son las dimensiones más comúnmente aceptadas. ¿Qué papel tienen la validez, la unicidad y la oportunidad en la clase?",
    "options": [
      {
        "text": "Son ampliación de literatura externa: dimensiones adicionales que se presentan rotuladas como tales",
        "feedback": "Correcto: el libro aclara que las tres no son las únicas y la clase añade esas como complemento."
      },
      {
        "text": "Son dimensiones oficiales del libro que sustituyen a la exactitud y la completitud en la evaluación",
        "feedback": "No sustituyen a nada: son complementarias."
      },
      {
        "text": "Son sinónimos de las tres dimensiones del libro y se usan indistintamente en los indicadores",
        "feedback": "Cada una responde una pregunta distinta y tiene su denominador."
      },
      {
        "text": "Son dimensiones que el libro rechaza por no poder medirse mediante reglas con numerador y denominador",
        "feedback": "El libro no las rechaza; simplemente no las desarrolla."
      }
    ],
    "answer": 0,
    "justification": "El libro (p. 56) indica que las tres dimensiones no son las únicas. Validez, unicidad y oportunidad provienen de la literatura externa (DAMA-DMBOK; Wang y Strong).",
    "concept": "dimension-calidad"
  },
  {
    "id": "c03-indicadores-01",
    "topic": "indicadores",
    "slide": "anatomia-indicador",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "¿Cuál de estos enunciados es una regla de calidad verificable?",
    "options": [
      {
        "text": "Los datos de los clientes deberían tener una buena calidad antes de pasar al informe mensual",
        "feedback": "No es verificable: no dice qué comprobar ni cómo decidir."
      },
      {
        "text": "El correo electrónico debería estar bien escrito casi siempre, según el criterio de cada analista del equipo",
        "feedback": "Depende de una apreciación; no define cuándo se incumple."
      },
      {
        "text": "Cada una de las 8 columnas obligatorias debe tener un valor no nulo y no vacío en cada fila del lote",
        "feedback": "Correcto: dice qué se comprueba, sobre qué elementos y qué cuenta como incumplimiento."
      },
      {
        "text": "Hay que revisar los correos de los clientes antes de enviar cualquier comunicación comercial",
        "feedback": "Es una instrucción de trabajo, no una condición que pueda evaluarse sobre los datos."
      }
    ],
    "answer": 2,
    "justification": "Una regla de calidad debe poder ejecutarse sobre los datos y devolver conforme, no conforme o no evaluable. Debe declarar la condición, los elementos a los que aplica y el tratamiento de faltantes.",
    "concept": "regla-calidad"
  },
  {
    "id": "c03-indicadores-02",
    "topic": "indicadores",
    "slide": "anatomia-indicador",
    "difficulty": "basica",
    "type": "resultados",
    "prompt": "En el lote hay 98 celdas obligatorias presentes y 95 de ellas son válidas. ¿Cuál es el indicador de validez y su denominador?",
    "options": [
      {
        "text": "96,9 %: 95 válidas entre las 98 celdas presentes, sin contar las 6 ausentes",
        "feedback": "Correcto: los faltantes ya se penalizan en completitud y no entran en el denominador de validez."
      },
      {
        "text": "91,3 %: 95 válidas entre las 104 celdas obligatorias, aunque 6 no estén presentes",
        "feedback": "Dividir entre 104 castiga dos veces a los faltantes."
      },
      {
        "text": "94,2 %: 98 presentes entre 104 obligatorias, que es el cociente de la validez",
        "feedback": "Eso es la completitud, no la validez."
      },
      {
        "text": "100 %: se excluyen del indicador las tres celdas inválidas para dejar solo válidas",
        "feedback": "Excluir los incumplimientos del denominador elimina justamente el defecto que se quiere medir."
      }
    ],
    "answer": 0,
    "justification": "Validez = presentes válidas / presentes = 95/98 = 96,9 %. Las inválidas son C09 (email), C10 (Contract) y C12 (TotalCharges). Dividir entre 104 daría 91,3 %.",
    "concept": "indicador-calidad"
  },
  {
    "id": "c03-indicadores-03",
    "topic": "indicadores",
    "slide": "no-evaluables",
    "difficulty": "intermedia",
    "type": "conceptual",
    "prompt": "En la regla de consistencia, C05 tiene TotalCharges nulo. ¿Cómo se clasifica ese registro?",
    "options": [
      {
        "text": "No conforme: un valor ausente siempre incumple cualquier regla que lo involucre",
        "feedback": "Eso mezclaría la consistencia con la completitud."
      },
      {
        "text": "Conforme: como no hay valor, no hay contradicción posible con el resto del registro",
        "feedback": "Declarar conforme lo que no se pudo comprobar infla el indicador."
      },
      {
        "text": "Se elimina del lote antes de calcular, sin dejar constancia de que existía el registro",
        "feedback": "Eliminar sin constancia hace invisible el problema; debe informarse como no evaluable."
      },
      {
        "text": "No evaluable: la regla no aplica sin el dato; sale del denominador y se informa aparte",
        "feedback": "Correcto: ni cumple ni incumple la regla."
      }
    ],
    "answer": 3,
    "justification": "La categoría no evaluable evita sesgar el indicador en uno u otro sentido. En el lote, C05, C07, C08 y C12 son no evaluables en consistencia y se informan junto al resultado.",
    "concept": "registro-no-evaluable"
  },
  {
    "id": "c03-indicadores-04",
    "topic": "indicadores",
    "slide": "no-evaluables",
    "difficulty": "avanzada",
    "type": "resultados",
    "prompt": "Tras la remediación, la consistencia pasa de 8/9 = 88,9 % a 7/8 = 87,5 %. C11 sigue incumpliendo y no se tocó. ¿Por qué baja el indicador?",
    "options": [
      {
        "text": "Porque las correcciones de C04, C06 y C10 introdujeron nuevas contradicciones entre atributos del lote",
        "feedback": "Esas correcciones no afectan tenure ni TotalCharges."
      },
      {
        "text": "Porque se imputó TotalCharges en C05, y el valor imputado incumple la regla de consistencia",
        "feedback": "No se imputó ningún valor: C05 sigue sin dato y es no evaluable."
      },
      {
        "text": "Es un error de redondeo del reporte; en realidad el indicador debería permanecer en 88,9 %",
        "feedback": "Los conteos exactos son 7/8; no hay error de redondeo."
      },
      {
        "text": "Sale del denominador una fila conforme (C07·2, aislada) y el cociente cambia sin empeorar el lote",
        "feedback": "Correcto: antes había 9 evaluados con 8 conformes; ahora hay 8 evaluados con 7 conformes."
      }
    ],
    "answer": 3,
    "justification": "La consistencia solo evalúa filas con datos suficientes. Al aislar C07 y C12 salen del cálculo C07·2 (conforme) y las dos filas no evaluables restantes; quedan 8 evaluados, 7 conformes. Es una lección sobre denominadores.",
    "concept": "registro-no-evaluable"
  },
  {
    "id": "c03-indicadores-05",
    "topic": "indicadores",
    "slide": "no-evaluables",
    "difficulty": "intermedia",
    "type": "aplicacion",
    "prompt": "La referencia verificada cubre 8 de las 13 filas. De esas 8, 5 coinciden con el lote. ¿Cómo se interpreta el resultado de exactitud?",
    "options": [
      {
        "text": "Exactitud 62,5 % sobre las 13 filas, suponiendo que las 5 filas sin referencia son correctas",
        "feedback": "Suponer correctas las filas sin referencia es una afirmación sin evidencia."
      },
      {
        "text": "Exactitud 5/13 = 38,5 %, porque las filas sin referencia se cuentan como inexactas",
        "feedback": "Tampoco se pueden declarar inexactas: su exactitud no es determinable."
      },
      {
        "text": "Exactitud 5/8 = 62,5 % sobre lo verificable; cobertura 8/13 = 61,5 %; 5 filas indeterminables",
        "feedback": "Correcto: exactitud y cobertura son dos cifras separadas."
      },
      {
        "text": "Exactitud y cobertura son lo mismo: ambas miden qué porción del lote coincide con la referencia",
        "feedback": "La exactitud usa 5 en el numerador y 8 en el denominador; la cobertura usa 8 y 13."
      }
    ],
    "answer": 2,
    "justification": "La exactitud se calcula sobre los registros verificables (coincidencias / verificables). La cobertura mide cuánto del lote se pudo verificar. Las filas sin referencia (C05, C07, C07·2, C08, C12) no se cuentan como exactas ni inexactas.",
    "concept": "cobertura-verificacion"
  },
  {
    "id": "c03-indicadores-06",
    "topic": "indicadores",
    "slide": "exactitud",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "Para medir la exactitud de MonthlyCharges, un colega propone usar como referencia el cociente TotalCharges / tenure del propio lote. ¿Qué problema tiene esa propuesta?",
    "options": [
      {
        "text": "La referencia no es independiente: hereda los errores del lote y no es una fuente verificada",
        "feedback": "Correcto: la exactitud exige contrastar con una fuente independiente, como los contratos firmados."
      },
      {
        "text": "Ninguno, porque derivar una referencia del propio lote es el método estándar para medir exactitud",
        "feedback": "Una referencia derivada del mismo lote puede confirmar sus propios errores."
      },
      {
        "text": "Que el cociente no se puede calcular con pandas cuando hay valores faltantes en alguna fila",
        "feedback": "Pandas lo calcula; el problema es conceptual y no de herramienta."
      },
      {
        "text": "Que las referencias solo pueden ser archivos PDF, no valores calculados a partir de los datos",
        "feedback": "No es una cuestión de formato del archivo, sino de independencia y verificación."
      }
    ],
    "answer": 0,
    "justification": "El libro (p. 57) habla de una fuente verificable. En la clase, los contratos firmados sintéticos son la referencia. Un cálculo del mismo lote puede servir como regla de consistencia, no como referencia de exactitud.",
    "concept": "fuente-referencia"
  },
  {
    "id": "c03-indicadores-07",
    "topic": "indicadores",
    "slide": "laboratorio-dimensiones",
    "difficulty": "intermedia",
    "type": "aplicacion",
    "prompt": "En el lote de 13 filas hay 12 customerID distintos: C07 aparece dos veces, con tenure y correo diferentes. ¿Cuál es la unicidad y qué debe hacerse con esas filas?",
    "options": [
      {
        "text": "100 %, porque todas las filas tienen un customerID y ninguno está vacío en el lote",
        "feedback": "Que no haya claves vacías no garantiza que sean distintas."
      },
      {
        "text": "12/13 = 92,3 %; ambas filas están en conflicto y se aíslan hasta decidir con evidencia cuál vale",
        "feedback": "Correcto: la unicidad mide repetición, y el conflicto de datos impide elegir sin evidencia."
      },
      {
        "text": "84,6 %, porque ambas filas de C07 se cuentan como repetidas aunque sea una sola entidad en el lote",
        "feedback": "Hay 12 claves distintas, no 11; la entidad C07 cuenta una vez en el numerador."
      },
      {
        "text": "92,3 %, y basta borrar la segunda fila de C07 porque es la más reciente que llegó al lote",
        "feedback": "Elegir por orden de llegada es una decisión sin evidencia; los datos están en conflicto."
      }
    ],
    "answer": 1,
    "justification": "Unicidad = claves distintas / registros = 12/13 = 92,3 %. Como las dos filas difieren, no son duplicados exactos: el plan de referencia las aísla (cuarentena) y deja 10/10 = 100 %.",
    "concept": "unicidad-datos"
  },
  {
    "id": "c03-indicadores-08",
    "topic": "indicadores",
    "slide": "laboratorio-dimensiones",
    "difficulty": "basica",
    "type": "resultados",
    "prompt": "La validez del lote es 95/98 = 96,9 %. ¿Cuáles son las tres celdas inválidas?",
    "options": [
      {
        "text": "C04 MonthlyCharges, C06 Contract y C10 Contract, que difieren del contrato verificado",
        "feedback": "Esas son discrepancias de exactitud; C04 y C06 pasan las reglas de formato y catálogo."
      },
      {
        "text": "C03 email vacío, C05 TotalCharges nulo y C06 email nulo, que están ausentes en el lote",
        "feedback": "Son faltantes; la validez solo evalúa las celdas presentes."
      },
      {
        "text": "C09 email sin @, C10 Contract «Three year» y C12 TotalCharges «1O5.20», que incumplen la regla",
        "feedback": "Correcto: formato de correo, catálogo de contrato y tipo numérico."
      },
      {
        "text": "C11 TotalCharges, C07 tenure y C08 gender, que presentan algún problema en su registro",
        "feedback": "C11 es inconsistente pero su valor es numérico válido; C07 y C08 son faltantes."
      }
    ],
    "answer": 2,
    "justification": "La validez se evalúa sobre celdas presentes: tipo, formato y catálogo. Las tres violaciones son C09, C10 y C12. C04 y C06 son válidas en formato y catálogo pero inexactas frente al contrato.",
    "concept": "validez-datos"
  },
  {
    "id": "c03-indicadores-09",
    "topic": "indicadores",
    "slide": "umbrales-criticidad",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "El umbral ilustrativo de completitud es 95 y el lote inicial tiene 94,2 %. ¿Qué se concluye?",
    "options": [
      {
        "text": "Cumple, porque 94,2 % redondea a 95 % al aproximar a la unidad entera más cercana al valor",
        "feedback": "Redondear no cambia la comparación; 94,2 < 95."
      },
      {
        "text": "Incumple la norma ISO/IEC 25012, que exige un mínimo de 95 % de completitud en todo conjunto",
        "feedback": "La norma no define umbrales; el 95 es ilustrativo de la clase."
      },
      {
        "text": "No alcanza el umbral ilustrativo, que es una decisión de la organización y no una norma",
        "feedback": "Correcto: se informa la brecha y se decide qué hacer."
      },
      {
        "text": "Cumple, porque 98 de 104 celdas presentes es más de 90 %, que es el mínimo habitual",
        "feedback": "El umbral aplicable es 95 y no existe un mínimo habitual universal."
      }
    ],
    "answer": 2,
    "justification": "Los umbrales de la clase son ilustrativos y los fija la organización según el propósito. 94,2 % está por debajo de 95 y el Quality Gate de esa regla da FAIL.",
    "concept": "umbral-aceptacion"
  },
  {
    "id": "c03-indicadores-10",
    "topic": "indicadores",
    "slide": "simulador-quality-gate",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "Tras la remediación, los cinco indicadores son 93,8 % (completitud), 98,7 % (validez), 87,5 % (consistencia), 100 % (exactitud) y 100 % (unicidad). Un directivo propone aprobar el lote porque su promedio es 96,0 %, mayor que 95. ¿Cuál es la respuesta correcta?",
    "options": [
      {
        "text": "Sí: 96,0 % supera 95 %, así que el lote cumple el umbral de calidad del conjunto",
        "feedback": "No existe un umbral del promedio; cada regla tiene el suyo."
      },
      {
        "text": "Sí: las dos reglas críticas, exactitud y unicidad, pasan, y las demás no afectan la decisión",
        "feedback": "El lote pasa solo si todas las reglas cumplen su umbral. Completitud y consistencia (no críticas) fallan: el resultado es FAIL y el lote no se acepta automáticamente (solo el Data Owner puede autorizar su uso como excepción documentada)."
      },
      {
        "text": "No: el promedio correcto es 87,0 %, porque se calcula con los indicadores de antes de remediar",
        "feedback": "Esa cifra (87,0 %, promedio de los indicadores redondeados mostrados) corresponde al diagnóstico inicial; el promedio posterior es 96,0 %."
      },
      {
        "text": "No: el promedio oculta que completitud (93,8 %) y consistencia (87,5 %) incumplen su umbral",
        "feedback": "Correcto: un promedio no sustituye la comprobación de cada regla contra su umbral."
      }
    ],
    "answer": 3,
    "justification": "El promedio de 93,8; 98,7; 87,5; 100 y 100 es 96,0 %, que puede inducir al error. El Quality Gate de la clase compara cada regla con su umbral: el lote pasa solo si todas cumplen. Aquí completitud y consistencia incumplen y ninguna es crítica, de modo que el resultado es FAIL (no FAIL_CRITICA) y el lote no se acepta automáticamente; su uso solo podría autorizarlo el Data Owner como excepción documentada. Cálculo verificado con los resultados de referencia de la clase.",
    "concept": "quality-gate"
  },
  {
    "id": "c03-indicadores-11",
    "topic": "indicadores",
    "slide": "simulador-quality-gate",
    "difficulty": "intermedia",
    "type": "arquitectura",
    "prompt": "Al diseñar un Quality Gate, una regla recibe un lote sin registros evaluables (0 evaluados, 0 conformes). ¿Qué estado debe devolver?",
    "options": [
      {
        "text": "SIN_DATOS: el indicador no se puede calcular (0/0) y así debe informarse en el reporte",
        "feedback": "Correcto: ni aprueba ni falla; señala que no hay base para decidir."
      },
      {
        "text": "PASS: si no hay registros evaluables, no hay incumplimientos que impidan aprobar el lote",
        "feedback": "Aprobar sin evidencia oculta un control que no se ejecutó."
      },
      {
        "text": "FAIL con 0 %: sin conformes el indicador vale cero y por tanto queda bajo cualquier umbral",
        "feedback": "El cociente 0/0 no vale cero; es indeterminado."
      },
      {
        "text": "PASS con 100 %: la ausencia de incumplimientos equivale a un cumplimiento completo",
        "feedback": "La ausencia de datos no demuestra cumplimiento."
      }
    ],
    "answer": 0,
    "justification": "El motor de la clase distingue PASS, FAIL, SIN_DATOS y REGLA_INVALIDA. Con denominador 0 el indicador no existe, y el estado SIN_DATOS obliga a revisar por qué no hubo registros evaluables.",
    "concept": "quality-gate"
  },
  {
    "id": "c03-indicadores-12",
    "topic": "indicadores",
    "slide": "contingencia-imputacion",
    "difficulty": "intermedia",
    "type": "caso",
    "prompt": "Para llegar a 13/13 en completitud del correo, un analista rellena C03 y C06 con «sin_correo@correo.test». ¿Qué ocurre con la calidad?",
    "options": [
      {
        "text": "El indicador sube, pero los correos siguen sin conocerse: mejora la cifra, no la calidad",
        "feedback": "Correcto: imputar un valor inventado no recupera el dato verdadero."
      },
      {
        "text": "La calidad mejora, porque la completitud es el único criterio relevante para el uso de los correos",
        "feedback": "Un correo inventado no sirve para contactar a nadie."
      },
      {
        "text": "La calidad no cambia, y además el indicador de completitud tampoco se modifica con el relleno",
        "feedback": "El indicador sí cambia: dos celdas pasan a presentes."
      },
      {
        "text": "La calidad mejora siempre que se documente el relleno, sea cual sea el valor que se use",
        "feedback": "Documentar ayuda a la trazabilidad, pero un valor inventado sigue siendo inútil para el propósito."
      }
    ],
    "answer": 0,
    "justification": "Imputar cambia el indicador, no la realidad. Para el correo de C03 y C06 la remediación de referencia es solicitar el dato al origen. Una imputación debe tener justificación estadística o de negocio y quedar documentada.",
    "concept": "imputacion"
  },
  {
    "id": "c03-integridad-01",
    "topic": "integridad",
    "slide": "tipos-integridad",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "¿Qué garantiza la integridad de entidad?",
    "options": [
      {
        "text": "Que toda clave foránea no nula apunte a una clave existente en la tabla referenciada",
        "feedback": "Eso es integridad referencial."
      },
      {
        "text": "Que cada fila de una tabla se identifique de forma única y no nula por su clave primaria",
        "feedback": "Correcto: se puede señalar una sola fila."
      },
      {
        "text": "Que cada valor pertenezca al tipo, rango o catálogo permitido para su columna correspondiente",
        "feedback": "Eso es integridad de dominio."
      },
      {
        "text": "Que el monto de una factura coincida con el cargo mensual del cliente al que se factura",
        "feedback": "Eso es una regla de negocio: integridad semántica."
      }
    ],
    "answer": 1,
    "justification": "Los cuatro tipos son ampliación de literatura externa. Entidad: identificación única y no nula; referencial: referencias existentes; dominio: valores permitidos; semántica: reglas de negocio.",
    "concept": "integridad-entidad"
  },
  {
    "id": "c03-integridad-02",
    "topic": "integridad",
    "slide": "claves-restricciones",
    "difficulty": "intermedia",
    "type": "resultados",
    "prompt": "La tabla de clientes del lote tiene 13 filas y 12 valores distintos de customerID (C07 se repite). ¿Qué implica para declarar customerID como clave primaria?",
    "options": [
      {
        "text": "Puede declararse sin problema, porque ningún customerID es nulo y eso basta para una clave",
        "feedback": "La clave también debe ser única."
      },
      {
        "text": "Puede declararse, y el motor eliminará automáticamente una de las dos filas repetidas de C07",
        "feedback": "Los motores rechazan la declaración o la inserción; no eligen qué fila borrar."
      },
      {
        "text": "Puede declararse si se renombra la segunda fila a C07-2 para que la clave deje de repetirse",
        "feedback": "Renombrar para esquivar la restricción oculta el conflicto de datos sin resolverlo."
      },
      {
        "text": "No puede declararse hasta resolver el conflicto de C07, pues la clave primaria no admite valores repetidos",
        "feedback": "Correcto: primero se resuelve con evidencia y luego se declara la restricción."
      }
    ],
    "answer": 3,
    "justification": "Una clave primaria exige unicidad y ausencia de nulos. Con 12 valores distintos entre 13 filas la unicidad falla. El plan aísla ambas filas de C07 (cuarentena) y deja 10/10.",
    "concept": "clave-primaria"
  },
  {
    "id": "c03-integridad-03",
    "topic": "integridad",
    "slide": "claves-restricciones",
    "difficulty": "avanzada",
    "type": "codigo",
    "prompt": "Se crea la tabla siguiente en SQLite con las claves foráneas activadas (`PRAGMA foreign_keys = ON`) y la tabla `clientes` no contiene a C99. Se intenta insertar las nueve facturas del lote. ¿Cuáles rechazaría el motor?",
    "code": {
      "language": "sql",
      "source": "CREATE TABLE facturas (\n  factura TEXT PRIMARY KEY,\n  customerID TEXT NOT NULL REFERENCES clientes(customerID),\n  fecha TEXT NOT NULL,\n  monto REAL CHECK (monto > 0)\n);"
    },
    "options": [
      {
        "text": "Solo F008, porque la clave nula es el único incumplimiento que el motor detecta al insertar",
        "feedback": "El motor también comprueba la clave foránea y el CHECK."
      },
      {
        "text": "F002 y F009, porque sus montos no coinciden con el cargo mensual o son negativos",
        "feedback": "F002 no viola ninguna restricción declarada; es una regla de negocio entre tablas."
      },
      {
        "text": "Ninguna: las restricciones solo documentan el esquema y no se hacen cumplir al insertar filas",
        "feedback": "Las restricciones se hacen cumplir al insertar o modificar."
      },
      {
        "text": "F007, F008 y F009, porque violan la clave foránea, la restricción NOT NULL y el CHECK del monto",
        "feedback": "Correcto: F007 viola la clave foránea, F008 viola NOT NULL y F009 viola el CHECK."
      }
    ],
    "answer": 3,
    "justification": "F007 (C99) incumple la FOREIGN KEY, F008 (customerID nulo) incumple NOT NULL y F009 (monto −12,00) incumple CHECK (monto > 0). F002 pasa: su error es de integridad semántica. Sin PRAGMA, SQLite no comprueba claves foráneas.",
    "concept": "restriccion-datos"
  },
  {
    "id": "c03-integridad-04",
    "topic": "integridad",
    "slide": "simulacion-integridad",
    "difficulty": "intermedia",
    "type": "codigo",
    "prompt": "`clientes_u` contiene un cliente por customerID (sin repetidos) y `facturas` las 9 facturas del lote, entre ellas F007 (C99) y F008 (customerID nulo). ¿Qué imprime el código?",
    "code": {
      "language": "python",
      "source": "m = facturas.merge(clientes_u[[\"customerID\"]], on=\"customerID\", how=\"left\", indicator=True)\nhuerfanas = m[m[\"customerID\"].notna() & (m[\"_merge\"] == \"left_only\")]\nprint(huerfanas[\"factura\"].tolist())"
    },
    "options": [
      {
        "text": "['F007', 'F008']: ambas facturas carecen de un cliente correspondiente en la tabla",
        "feedback": "F008 se descarta con notna(); su problema es otro (clave obligatoria vacía)."
      },
      {
        "text": "['F007']: F008 tiene la clave nula y se excluye porque no es evaluable como huérfana",
        "feedback": "Correcto: la condición notna() separa la clave nula de la clave sin padre."
      },
      {
        "text": "[]: el merge con how='left' conserva todas las facturas y por eso no queda ninguna huérfana",
        "feedback": "El indicador `_merge` marca las que no encontraron pareja."
      },
      {
        "text": "['F007', 'F008', 'F009']: F009 también se marca porque su monto negativo es inválido",
        "feedback": "El monto no interviene en el merge; F009 es una violación de dominio."
      }
    ],
    "answer": 1,
    "justification": "Con indicator=True, las filas sin pareja quedan como left_only. El filtro por clave no nula deja solo F007. Verificado con Python sobre el lote: el resultado es [F007].",
    "concept": "registro-huerfano"
  },
  {
    "id": "c03-integridad-05",
    "topic": "integridad",
    "slide": "simulacion-integridad",
    "difficulty": "basica",
    "type": "resultados",
    "prompt": "De las 9 facturas, F008 tiene la clave foránea vacía y F007 apunta al cliente inexistente C99; las otras 7 apuntan a clientes existentes. ¿Cuál es la integridad referencial?",
    "options": [
      {
        "text": "7/9 = 77,8 %: se evalúan las 9 facturas y F008 se cuenta como incumplimiento de la referencia",
        "feedback": "Mezcla la clave obligatoria vacía con la referencia; se informa aparte."
      },
      {
        "text": "7/8 = 87,5 %: se evalúan las 8 facturas con clave no nula y F008 queda fuera del indicador",
        "feedback": "Correcto: la clave nula no es evaluable para la referencia."
      },
      {
        "text": "8/9 = 88,9 %: se cuenta F008 como válida porque no apunta a ningún cliente inexistente",
        "feedback": "Una clave vacía no es una referencia válida."
      },
      {
        "text": "100 %: las claves foráneas existen como columna en todas las filas de la tabla de facturas",
        "feedback": "Existir la columna no implica que los valores apunten a registros existentes."
      }
    ],
    "answer": 1,
    "justification": "Integridad referencial = facturas con cliente existente / facturas con clave no nula = 7/8 = 87,5 %. F007 es huérfana y F008, con clave obligatoria vacía, se rechaza.",
    "concept": "integridad-referencial"
  },
  {
    "id": "c03-integridad-06",
    "topic": "integridad",
    "slide": "tipos-integridad",
    "difficulty": "intermedia",
    "type": "caso",
    "prompt": "F002 factura 59,95 al cliente C02, cuyo cargo mensual es 56,95. La factura tiene clave primaria única, cliente existente y monto positivo. ¿Qué tipo de integridad se viola y cómo se trata?",
    "options": [
      {
        "text": "Referencial: F002 apunta a un cliente inexistente, por lo que debe aislarse como huérfana de la tabla",
        "feedback": "C02 existe: F002 no es huérfana."
      },
      {
        "text": "De dominio: el monto está fuera del rango permitido y se rechaza la factura de inmediato",
        "feedback": "El monto es positivo y está dentro del dominio."
      },
      {
        "text": "Semántica: la regla de negocio monto = cargo mensual la marca, y se investiga antes de corregir",
        "feedback": "Correcto: ninguna restricción simple la detecta y puede haber una causa legítima."
      },
      {
        "text": "De entidad: la clave de F002 se repite en la tabla de facturas y se debe eliminar la fila",
        "feedback": "F002 aparece una sola vez."
      }
    ],
    "answer": 2,
    "justification": "Las reglas de negocio entre tablas se verifican con consultas, no con PK, FK, NOT NULL o CHECK de una columna. El plan de referencia indica investigar F002, porque la diferencia puede ser legítima.",
    "concept": "integridad-semantica"
  },
  {
    "id": "c03-integridad-07",
    "topic": "integridad",
    "slide": "claves-restricciones",
    "difficulty": "basica",
    "type": "aplicacion",
    "prompt": "F009 tiene un monto de −12,00 y C10 tiene Contract «Three year», fuera de {Month-to-month, One year, Two year}. ¿Qué tipo de integridad se viola en ambos casos?",
    "options": [
      {
        "text": "Referencial: ambos valores deberían apuntar a una fila existente en otra tabla de referencia",
        "feedback": "No hay una clave foránea involucrada."
      },
      {
        "text": "De dominio: el valor está fuera del rango o del catálogo permitido para su columna en la tabla",
        "feedback": "Correcto: se resuelve con una restricción CHECK o un catálogo."
      },
      {
        "text": "De entidad: ambos registros carecen de una clave primaria única que permita identificarlos",
        "feedback": "Las claves existen; el problema está en un valor, no en la identificación."
      },
      {
        "text": "Semántica: ambos casos dependen de la comparación con otras columnas del mismo registro",
        "feedback": "Cada valor se evalúa por sí solo, sin comparar con otra columna."
      }
    ],
    "answer": 1,
    "justification": "La integridad de dominio exige que cada valor pertenezca al tipo, rango o conjunto permitido. Se comprueba con CHECK o con un catálogo. F009 viola monto > 0 y C10 el catálogo de Contract.",
    "concept": "integridad-dominio"
  },
  {
    "id": "c03-integridad-08",
    "topic": "integridad",
    "slide": "decisiones-remediacion",
    "difficulty": "intermedia",
    "type": "caso",
    "prompt": "F008 llega con customerID vacío, y en el modelo esa clave foránea es obligatoria. No existe forma de saber a qué cliente corresponde. ¿Qué decisión recomienda el plan?",
    "options": [
      {
        "text": "Corregir asignándole el cliente más probable según la fecha y el monto de la factura",
        "feedback": "Asignar sin evidencia crea una relación inventada."
      },
      {
        "text": "Aislarla en cuarentena indefinidamente hasta que alguien descubra el cliente por sí solo",
        "feedback": "Aislar se usa cuando hay una causa que investigar; aquí falta un campo obligatorio, y devolver es lo indicado."
      },
      {
        "text": "Rechazar la factura y devolverla al origen, porque incumple una condición obligatoria",
        "feedback": "Correcto: sin cliente la factura no puede registrarse, y se pide al origen que la reenvíe completa."
      },
      {
        "text": "Borrarla en silencio y no dejar constancia, para que el indicador de integridad suba a 100 %",
        "feedback": "Borrar sin registro destruye trazabilidad y no resuelve la causa."
      }
    ],
    "answer": 2,
    "justification": "Corregir exige evidencia, aislar es para registros sospechosos con causa por investigar, e investigar es para señales sin causa. Con una clave obligatoria vacía y sin evidencia, la decisión de referencia es rechazar.",
    "concept": "remediacion-datos"
  },
  {
    "id": "c03-integridad-09",
    "topic": "integridad",
    "slide": "decisiones-remediacion",
    "difficulty": "basica",
    "type": "caso",
    "prompt": "C04 tiene MonthlyCharges 42.30; el contrato verificado indica 45.30 para ese cliente. ¿Qué decisión se justifica?",
    "options": [
      {
        "text": "Imputar la media de MonthlyCharges de los demás clientes, que es lo más seguro estadísticamente",
        "feedback": "Existe el valor verdadero; imputar la media sería peor."
      },
      {
        "text": "Corregir a 45.30 y registrar el cambio, la regla aplicada y la evidencia del contrato",
        "feedback": "Correcto: hay una fuente verificada que respalda el valor correcto."
      },
      {
        "text": "Rechazar el registro completo y pedir al origen que lo envíe otra vez desde cero",
        "feedback": "Hay evidencia para corregir un solo campo; rechazar toda la fila es desproporcionado."
      },
      {
        "text": "Aceptarlo tal cual, porque el valor 42.30 es un número válido con el formato esperado",
        "feedback": "Ser válido no significa ser exacto: el contrato muestra que difiere."
      }
    ],
    "answer": 1,
    "justification": "Corregir es la acción cuando existe evidencia verificable del valor correcto. El plan corrige C04 (45.30), C06 y C10 (Two year) con el contrato, y todo cambio queda registrado.",
    "concept": "remediacion-datos"
  },
  {
    "id": "c03-integridad-10",
    "topic": "integridad",
    "slide": "decisiones-remediacion",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "C12 trae TotalCharges «1O5.20», con la letra O, y no hay contrato que lo verifique. Un compañero propone cambiar la O por un cero. ¿Qué decisión se justifica?",
    "options": [
      {
        "text": "Corregir a 105.20, porque el error tipográfico es evidente y no puede ser otra cosa",
        "feedback": "Es una suposición plausible, pero sin referencia no se puede demostrar."
      },
      {
        "text": "Borrar la fila, porque un valor no numérico siempre invalida todo el registro del cliente",
        "feedback": "Borrar descarta información valiosa; el resto de la fila puede ser correcto."
      },
      {
        "text": "Imputar el promedio de TotalCharges, para que el indicador de validez llegue a 100 %",
        "feedback": "Reemplazar por el promedio inventa un valor y oculta el problema."
      },
      {
        "text": "Aislarlo en cuarentena: la sustitución es una hipótesis sin evidencia que la confirme",
        "feedback": "Correcto: se conserva el registro y se pide verificación al origen."
      }
    ],
    "answer": 3,
    "justification": "El plan de referencia aísla C12 («sin referencia para corregir»). Corregir requiere evidencia; una hipótesis razonable se documenta y se verifica, no se aplica como hecho.",
    "concept": "cuarentena-datos"
  },
  {
    "id": "c03-integridad-11",
    "topic": "integridad",
    "slide": "decisiones-remediacion",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "C11 tiene tenure 24, MonthlyCharges 80.00 y TotalCharges 45.00. No hay contrato que indique el valor correcto de TotalCharges. ¿Qué decisión recomienda el plan?",
    "options": [
      {
        "text": "Corregir a 1920.00, que resulta de multiplicar el cargo mensual por los 24 meses de antigüedad",
        "feedback": "Es una estimación, no evidencia: el cliente pudo cambiar de tarifa."
      },
      {
        "text": "Rechazar la fila, porque una contradicción entre atributos siempre indica un error de captura",
        "feedback": "Una contradicción es una señal; la causa puede ser legítima o estar en otro sistema."
      },
      {
        "text": "Investigar: hay una señal de inconsistencia, pero no una causa ni un valor correcto confirmados",
        "feedback": "Correcto: se busca el origen del defecto antes de actuar."
      },
      {
        "text": "Dejarla sin cambios ni constancia, porque el lote supera el umbral de otras reglas del Quality Gate",
        "feedback": "Ignorar el hallazgo deja un incumplimiento abierto y sin responsable."
      }
    ],
    "answer": 2,
    "justification": "Investigar es la acción para señales sin causa confirmada. Corregir con una estimación sería inventar un dato. El plan de referencia investiga C11 y deja el hallazgo registrado.",
    "concept": "consistencia-datos"
  },
  {
    "id": "c03-lab-01",
    "topic": "lab",
    "slide": "tres-normalizaciones",
    "difficulty": "basica",
    "type": "aplicacion",
    "prompt": "Una tabla trae el estado de un cliente escrito «Dado de alta», «D» y «alta». Se unifican en una sola etiqueta. ¿Qué tipo de normalización es?",
    "options": [
      {
        "text": "Normalización estadística: lleva los valores a una escala comparable antes de modelar",
        "feedback": "Esa aplica a variables numéricas, no a etiquetas."
      },
      {
        "text": "Normalización relacional: reparte los atributos en tablas para evitar redundancia",
        "feedback": "Esa trata del diseño del esquema, no de los valores."
      },
      {
        "text": "Estandarización de formato ISO 8601, que convierte las fechas a una representación universal",
        "feedback": "Esa unifica fechas; aquí se unifican etiquetas de estado."
      },
      {
        "text": "Normalización de valores: unifica formas distintas de escribir un mismo valor en la columna",
        "feedback": "Correcto: es la que menciona el libro (p. 58)."
      }
    ],
    "answer": 3,
    "justification": "En la clase «normalizar» tiene tres significados: de valores (variantes de escritura), estadística (escalado) y relacional (diseño). Este caso es de valores.",
    "concept": "normalizacion-datos"
  },
  {
    "id": "c03-lab-02",
    "topic": "lab",
    "slide": "tres-normalizaciones",
    "difficulty": "intermedia",
    "type": "codigo",
    "prompt": "Se escalan con min-max los MonthlyCharges de C01 (29,85), C02 (56,95), C09 (20,25) y C11 (80,00). `x` contiene esos cuatro valores. ¿Qué valor aproximado obtiene C01 y qué implica?",
    "code": {
      "language": "python",
      "source": "x = pd.Series([29.85, 56.95, 20.25, 80.00], index=[\"C01\", \"C02\", \"C09\", \"C11\"])\nesc = (x - x.min()) / (x.max() - x.min())\nprint(round(esc[\"C01\"], 2))"
    },
    "options": [
      {
        "text": "0,37: resulta de dividir 29,85 entre el máximo, que es 80,00, sin restar el mínimo del conjunto",
        "feedback": "Eso es dividir por el máximo, no un escalado min-max."
      },
      {
        "text": "0,16: queda en una escala de 0 a 1, pero el dato no ha mejorado su calidad por escalarse",
        "feedback": "Correcto: (29,85 − 20,25) / (80,00 − 20,25) ≈ 0,16; es un cambio de escala."
      },
      {
        "text": "1,00: C01 alcanza el máximo del conjunto, así que recibe el valor más alto de la escala",
        "feedback": "El máximo es 80,00, que corresponde a C11."
      },
      {
        "text": "0,00: C01 toma el valor mínimo y la normalización lo marca como el cargo más bajo del lote",
        "feedback": "El mínimo es 20,25, que corresponde a C09."
      }
    ],
    "answer": 1,
    "justification": "Min-max = (x − min) / (max − min). Con min 20,25 y max 80,00, C01 da 0,1607. Escalar no valida, corrige ni mide la calidad. Verificado con Python.",
    "concept": "normalizacion-estadistica"
  },
  {
    "id": "c03-lab-03",
    "topic": "lab",
    "slide": "pipeline-validacion",
    "difficulty": "intermedia",
    "type": "arquitectura",
    "prompt": "En un pipeline de validación, una regla marca a C09 por su correo sin @. ¿Qué debe quedar en el registro de excepciones?",
    "options": [
      {
        "text": "Identificador, regla, valor observado, decisión y responsable, sin alterar el dato original",
        "feedback": "Correcto: permite auditar y repetir el proceso."
      },
      {
        "text": "Solo el identificador C09, porque el resto de la información ya está en el lote original",
        "feedback": "Sin regla, valor y decisión, el registro no explica nada."
      },
      {
        "text": "El valor corregido del correo, para que el siguiente paso del pipeline lo use directamente",
        "feedback": "No hay evidencia del correo correcto; corregir sin ella es inventar."
      },
      {
        "text": "Nada, porque las excepciones se descartan para no ensuciar el lote que continúa en el pipeline",
        "feedback": "Descartar sin constancia elimina la trazabilidad del hallazgo."
      }
    ],
    "answer": 0,
    "justification": "El registro de excepciones documenta hallazgos y decisiones, incluidas las de no cambiar. Para C09: validez del correo, valor «c09correo.test», acción investigar y solicitar al origen.",
    "concept": "registro-excepciones"
  },
  {
    "id": "c03-lab-04",
    "topic": "lab",
    "slide": "pipeline-validacion",
    "difficulty": "avanzada",
    "type": "resultados",
    "prompt": "Tras corregir C04, C06 y C10 y aislar C07 y C12 (queda un lote de 10 filas), se revalida la exactitud con la misma referencia de 8 clientes. ¿Qué resultado es correcto?",
    "options": [
      {
        "text": "Exactitud 8/8 = 100 % con cobertura 8/10 = 80 %: no autoriza a decir que todo el lote es exacto",
        "feedback": "Correcto: la cobertura limita lo que el 100 % afirma."
      },
      {
        "text": "Exactitud 10/10 = 100 %: todo el lote queda verificado porque ya se corrigieron los registros",
        "feedback": "La referencia sigue cubriendo solo 8 filas; C05 y C08 no se pueden verificar."
      },
      {
        "text": "Exactitud 8/10 = 80 %: la cobertura y la exactitud son el mismo indicador y se informan juntos",
        "feedback": "Son cifras distintas: 8/8 y 8/10."
      },
      {
        "text": "Exactitud 5/8 = 62,5 %: las correcciones no modifican el resultado de la revalidación posterior",
        "feedback": "Las tres discrepancias se corrigieron: ahora coinciden las 8 verificables."
      }
    ],
    "answer": 0,
    "justification": "Después de corregir, los 8 registros verificables coinciden: 8/8. La cobertura es 8/10 porque C05 y C08 siguen sin referencia. El 100 % describe lo verificado, no el lote entero. Además es circular: se corrigió con la misma referencia con que se mide, así que confirma que las correcciones se aplicaron y no es una verificación independiente (requeriría otra fuente o una muestra verificada).",
    "concept": "revalidacion"
  },
  {
    "id": "c03-lab-05",
    "topic": "lab",
    "slide": "reporte-calidad",
    "difficulty": "avanzada",
    "type": "resultados",
    "prompt": "En el reporte, la completitud pasa de 98/104 = 94,2 % antes a 75/80 = 93,8 % después, y no se imputó ningún dato. ¿Cómo se explica el cambio?",
    "options": [
      {
        "text": "Se borraron correos válidos durante la remediación, por lo que bajaron las celdas presentes del lote",
        "feedback": "No se borraron correos: las celdas presentes bajan porque salen filas completas."
      },
      {
        "text": "La remediación introdujo errores nuevos que redujeron la completitud de forma inevitable",
        "feedback": "La completitud no mide errores nuevos; mide celdas presentes."
      },
      {
        "text": "Se aislaron 3 filas (24 celdas, 1 faltante): cambió el denominador sin recuperar ningún dato",
        "feedback": "Correcto: salen 23 celdas presentes y 1 ausente; quedan 75 de 80."
      },
      {
        "text": "Hay un error en el reporte: remediar nunca puede reducir la completitud de un lote",
        "feedback": "Puede bajar si salen filas del cálculo; el reporte debe explicarlo."
      }
    ],
    "answer": 2,
    "justification": "Antes: 13 filas × 8 = 104 celdas, 98 presentes. Después: 10 filas × 8 = 80 celdas, 75 presentes. Salieron 24 celdas, de las cuales 23 estaban presentes y una (tenure de C07) ausente. Los correos de C03 y C06 se piden al origen.",
    "concept": "reporte-calidad"
  },
  {
    "id": "c03-monitoreo-01",
    "topic": "monitoreo",
    "slide": "monitoreo-historico",
    "difficulty": "basica",
    "type": "resultados",
    "prompt": "En el lote S5 llegaron 172 correos presentes entre 215 registros, con umbral de completitud de 95 %. ¿Cuál es el indicador y el estado?",
    "options": [
      {
        "text": "80,0 %: está por debajo del umbral de 95 %, por lo que el lote incumple el indicador",
        "feedback": "Correcto: 172/215 = 0,80."
      },
      {
        "text": "98,0 %: coincide con el valor de S1 y se mantiene sobre el umbral de calidad",
        "feedback": "Esa cifra corresponde a S1 (196/200)."
      },
      {
        "text": "97,6 %: es el valor al que se recupera el indicador después de aplicar la acción",
        "feedback": "Esa cifra corresponde a S7 (207/212)."
      },
      {
        "text": "99,5 %: es la integridad referencial de S6, que se mantiene por encima de su umbral",
        "feedback": "Esa cifra es de otra regla y de otro lote."
      }
    ],
    "answer": 0,
    "justification": "Completitud de correo S5 = 172/215 = 80,0 %. Con umbral 95 incumple. Los conteos de los ocho lotes están en el dataset y los indicadores se calculan, no se declaran.",
    "concept": "monitoreo-calidad"
  },
  {
    "id": "c03-monitoreo-02",
    "topic": "monitoreo",
    "slide": "monitoreo-historico",
    "difficulty": "intermedia",
    "type": "resultados",
    "prompt": "En S6, 199 de 200 claves foráneas evaluadas son válidas (99,5 %) y el umbral de integridad referencial del monitoreo es 99,0 %. La completitud del correo es 80,0 %. ¿Qué reglas incumplen en S6?",
    "options": [
      {
        "text": "Ambas, porque una clave foránea inválida en el lote basta para declarar el incumplimiento",
        "feedback": "Con ese umbral, una sola inválida entre 200 no incumple."
      },
      {
        "text": "Ninguna, porque el promedio de los dos indicadores de S6 queda por encima de sus umbrales",
        "feedback": "El promedio no sustituye la comparación de cada regla."
      },
      {
        "text": "Solo la integridad referencial, porque cualquier valor distinto de 100 % es un incumplimiento del lote",
        "feedback": "El umbral de la regla en el monitoreo es 99,0 %, no 100 %."
      },
      {
        "text": "Solo la completitud del correo; la integridad referencial queda sobre su umbral, aunque no llegue a 100 %",
        "feedback": "Correcto: 99,5 ≥ 99,0."
      }
    ],
    "answer": 3,
    "justification": "En el monitoreo las reglas se comparan con sus propios umbrales: correo 95, integridad referencial 99 y validez de Contract 98. En S6 solo falla el correo, y la lista de incumplimientos del lote es [completitud_email].",
    "concept": "umbral-aceptacion"
  },
  {
    "id": "c03-monitoreo-03",
    "topic": "monitoreo",
    "slide": "incidencias-roles",
    "difficulty": "avanzada",
    "type": "caso",
    "prompt": "La completitud del correo cae en S5 y S6, y el 27 de noviembre se desplegó la versión 2 del formulario de registro. Un compañero concluye que el formulario es la causa. ¿Qué corresponde?",
    "options": [
      {
        "text": "Cerrar la incidencia, porque la coincidencia de fechas demuestra por sí misma la causa",
        "feedback": "La coincidencia no es evidencia suficiente."
      },
      {
        "text": "Tratarlo como hipótesis y confirmar la causa con evidencia, como la configuración del formulario v2",
        "feedback": "Correcto: la coincidencia temporal por sí sola no prueba la causa."
      },
      {
        "text": "Atribuirla a que los clientes dejaron de dar su correo, porque es la explicación más simple de las posibles",
        "feedback": "Es otra hipótesis sin evidencia."
      },
      {
        "text": "Ignorar la caída, porque dos lotes no bastan para hablar de una incidencia de calidad",
        "feedback": "Un indicador por debajo del umbral ya es una señal que se registra y se investiga."
      }
    ],
    "answer": 1,
    "justification": "El Data Steward revisó la configuración y confirmó que el campo correo quedó marcado como opcional: esa evidencia convierte la hipótesis en causa confirmada.",
    "concept": "incidencia-calidad"
  },
  {
    "id": "c03-monitoreo-04",
    "topic": "monitoreo",
    "slide": "incidencias-roles",
    "difficulty": "intermedia",
    "type": "caso",
    "prompt": "En la incidencia del correo, ¿cómo se reparten las responsabilidades entre los tres roles?",
    "options": [
      {
        "text": "El Custodian aprueba el umbral; el Steward aplica el cambio técnico; el Owner investiga la causa",
        "feedback": "Se invierten los papeles: el Custodian ejecuta, no define umbrales."
      },
      {
        "text": "El Owner aprueba umbral y prioridad; el Steward investiga y coordina; el Custodian aplica el cambio",
        "feedback": "Correcto: es el reparto de la gobernanza visto en la Clase 02."
      },
      {
        "text": "El Steward aprueba la prioridad; el Owner investiga la causa; el Custodian coordina la corrección",
        "feedback": "El Owner no investiga ni el Custodian coordina la corrección de datos."
      },
      {
        "text": "El Owner investiga, aplica el cambio técnico y aprueba el cierre, sin necesidad de otros roles",
        "feedback": "La gobernanza reparte responsabilidades para que nadie concentre todas."
      }
    ],
    "answer": 1,
    "justification": "Owner: decide y responde por el dato; Steward: calidad, definiciones y coordinación; Custodian: ejecución técnica. En la incidencia: Gerencia comercial, analista de datos de clientes y equipo de plataforma.",
    "concept": "data-steward"
  },
  {
    "id": "c03-monitoreo-05",
    "topic": "monitoreo",
    "slide": "monitoreo-historico",
    "difficulty": "intermedia",
    "type": "resultados",
    "prompt": "Tras restaurar la obligatoriedad del correo, S7 tiene 207 correos entre 212 registros (97,6 %) y S8 204 entre 208 (98,1 %). ¿Qué indica?",
    "options": [
      {
        "text": "Que la incidencia queda resuelta para siempre y deja de requerir seguimiento posterior",
        "feedback": "Un monitoreo continuo no se detiene tras dos lotes."
      },
      {
        "text": "Que la acción fue inútil, porque el indicador no volvió al 100 % que tenía antes de la incidencia inicial",
        "feedback": "El valor previo era 98 %; el umbral es 95 %, no 100 %."
      },
      {
        "text": "Que los datos de S5 y S6 quedaron corregidos automáticamente al restaurarse la obligatoriedad",
        "feedback": "La obligatoriedad previene futuros faltantes; los correos de S5 y S6 se solicitan aparte."
      },
      {
        "text": "Que volvió sobre el umbral de 95 %, aunque conviene seguir monitoreando para confirmar estabilidad",
        "feedback": "Correcto: la acción parece efectiva, pero dos lotes no prueban estabilidad."
      }
    ],
    "answer": 3,
    "justification": "S7 = 207/212 = 97,6 % y S8 = 204/208 = 98,1 %, ambos sobre 95. Los correos faltantes de S5 y S6 requieren una acción propia (solicitarlos a los clientes).",
    "concept": "monitoreo-calidad"
  },
  {
    "id": "c03-actividad-01",
    "topic": "actividad",
    "slide": "actividad-21",
    "difficulty": "basica",
    "type": "conceptual",
    "prompt": "La Actividad 2.1 pide un diagnóstico de calidad con Accuracy, Completeness y Consistency en pandas. ¿Qué orienta la Clase 03 al respecto?",
    "options": [
      {
        "text": "Entrega el código y los resultados finales para copiarlos en el notebook de la actividad",
        "feedback": "La clase no resuelve la actividad ni entrega código calificable."
      },
      {
        "text": "A formular cada medida con regla, numerador y denominador y a documentar lo que no se pudo evaluar",
        "feedback": "Correcto: es una orientación sobre cómo plantear el diagnóstico, no una solución."
      },
      {
        "text": "Agrega un criterio nuevo de umbrales a la rúbrica que se aplica en la entrega final de la actividad",
        "feedback": "La clase no modifica la rúbrica."
      },
      {
        "text": "Reemplaza el conjunto de datos público por el lote sintético de la clase en la actividad",
        "feedback": "El lote sintético es solo didáctico; la actividad usa su propio conjunto."
      }
    ],
    "answer": 1,
    "justification": "La actividad (p. 3) pide el diagnóstico con las tres dimensiones. La clase ofrece un método (reglas, denominadores, no evaluables, límites) y no sustituye el trabajo propio del estudiante.",
    "concept": "indicador-calidad"
  },
  {
    "id": "c03-actividad-02",
    "topic": "actividad",
    "slide": "actividad-21",
    "difficulty": "intermedia",
    "type": "caso",
    "prompt": "En un diagnóstico, un estudiante informa solo «la completitud del conjunto es alta» sin más detalle. ¿Qué le falta para que el indicador sea interpretable?",
    "options": [
      {
        "text": "Declarar los atributos obligatorios, qué cuenta como faltante y el numerador y denominador",
        "feedback": "Correcto: sin esos elementos no se puede interpretar ni reproducir el valor."
      },
      {
        "text": "Añadir más decimales al porcentaje, que es lo único que hace falta para dar precisión",
        "feedback": "Más decimales no explican qué se midió."
      },
      {
        "text": "Sustituir la completitud por la validez, porque «alta» es un concepto exclusivo de la validez",
        "feedback": "Son dimensiones distintas; no se sustituyen entre sí."
      },
      {
        "text": "Nada: un adjetivo bastaría si el valor se acompaña de un gráfico con una escala de colores",
        "feedback": "Un adjetivo o un gráfico no sustituyen la regla y los conteos."
      }
    ],
    "answer": 0,
    "justification": "Un indicador de completitud depende de qué columnas son obligatorias y de cómo se tratan los vacíos. Por ejemplo, en el lote: 8 columnas obligatorias, 104 celdas, 98 presentes, 94,2 %.",
    "concept": "completitud-datos"
  },
  {
    "id": "c03-actividad-03",
    "topic": "actividad",
    "slide": "actividad-21",
    "difficulty": "intermedia",
    "type": "caso",
    "prompt": "El conjunto público de una actividad no incluye una fuente de referencia verificada. ¿Qué es honesto informar sobre la exactitud?",
    "options": [
      {
        "text": "Que la exactitud es de 100 %, porque no se detectaron discrepancias con ninguna referencia",
        "feedback": "Sin referencia, la ausencia de discrepancias no demuestra nada."
      },
      {
        "text": "Nada, porque sin una fuente de referencia toda mención a la exactitud debe omitirse del diagnóstico de calidad",
        "feedback": "Se puede informar la limitación y usar métodos estadísticos como señal."
      },
      {
        "text": "Que solo puede evaluarse con una referencia verificable o métodos de atípicos, declarando sus límites",
        "feedback": "Correcto: coincide con lo que el libro (p. 57) indica para evaluar la exactitud."
      },
      {
        "text": "Una cifra calculada contra otra columna del mismo conjunto, presentada como referencia verificada",
        "feedback": "Una columna del mismo conjunto no es una fuente independiente."
      }
    ],
    "answer": 2,
    "justification": "El libro (p. 57) indica comparar con una fuente verificable o aplicar métodos estadísticos de detección de atípicos. Los atípicos son señales que se investigan, no errores demostrados.",
    "concept": "exactitud-datos"
  }
] });
