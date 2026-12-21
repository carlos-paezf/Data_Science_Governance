/* Clase 02 · ampliaciones conceptuales por diapositiva. Contrato: docs/fases/02/contratos.md §2.3. Plan: docs/fases/03a/plan-academico.md. */
/* Clase 02 · ampliaciones de las diapositivas 1 a 13. Contrato: docs/fases/02/contratos.md §2.3. Plan: docs/fases/03a/plan-academico.md.
   Los datos de los ejemplos son sintéticos e ilustrativos; las salidas de código se obtuvieron ejecutando el código con Pandas 2.3. */
AcademicRegistry.define('02', { expansions: {

  /* ------------------------------------------------------------------ 1 */
  'introduccion': {
    kind: 'administrative',
    context: 'La sesión pasa del diagnóstico de la Clase 01 a la decisión: transformar los datos con criterio y fijar quién responde por ellos. Esta diapositiva presenta el recorrido, los tiempos y lo que se espera al terminar.',
    concepts: ['transformacion-datos', 'gobernanza-datos', 'data-profiling'],
    guide: { section: '01–02. De la Clase 01 a la transformación' },
    sections: {
      fundamentos: [
        { type: 'p', text: 'La Clase 01 terminó con un diagnóstico: sabías qué columnas tiene un conjunto, cuántos faltantes y duplicados presenta y qué tipo de dato representa cada atributo. La Clase 02 responde la pregunta siguiente: **¿qué hago con lo que encontré y quién responde por esa decisión?** Por eso la sesión combina dos tareas que suelen separarse: transformar los datos con evidencia y gobernarlos con reglas y responsables.' },
        { type: 'table', caption: 'Recorrido de la sesión (90 minutos en los contadores)', headers: ['Tema', 'Minutos', 'Qué se trabaja'], rows: [
          ['Conexión con la Clase 01', '4', 'Del diagnóstico a la decisión'],
          ['Del dato crudo al dato utilizable', '6', 'Procesamiento, transformación y los tres ejes de la clase'],
          ['ETL y ELT', '10', 'Dónde ocurre la transformación; ELT como complemento externo'],
          ['Limpieza y estandarización mínima', '18', 'Faltantes, duplicados, tipos, categorías y registro'],
          ['Descanso', '10', 'Pausa y preparación del notebook'],
          ['Laboratorio de transformación y consultas', '19', 'Limpiar una copia y consultar el conjunto ajustado'],
          ['Gestión y gobernanza', '12', 'Estándar, política de acceso, procedimiento y ciclo'],
          ['Roles responsables', '6', 'Data Owner y Data Steward'],
          ['Actividad 1.1, cierre y recursos', '5', 'Orientaciones sin resolver la actividad']
        ] },
        { type: 'list', items: [
          '**Resultados esperados:** situar la transformación en el flujo de datos y comparar ETL y ELT; limpiar una copia justificando qué cambió, por qué y con qué impacto; formular consultas descriptivas e interpretarlas con numerador y denominador; redactar los elementos mínimos de gobernanza; distinguir las responsabilidades del Data Owner y del Data Steward.',
          '**Dos escenarios de trabajo:** Telco Customer Churn (ilustrativo, con datos sintéticos en la clase) y una institución de educación superior ficticia con datos dispersos y riesgo de deserción estudiantil.',
          '**Relación con la Actividad 1.1:** la clase orienta el razonamiento, pero no entrega la solución; la actividad se resuelve con tu propio conjunto de datos, tu propio análisis y la declaración de uso de herramientas de IA que pide la ruta.'
        ] },
        { type: 'p', text: 'Los contadores de la presentación suman 90 minutos; el ingreso, la reserva de contingencia y el cierre administrativo quedan fuera de esa cuenta. Cada diapositiva tiene una ampliación con teoría, ejemplo, código verificado y preguntas de repaso, de modo que puedes estudiar los temas sin haber asistido.' }
      ],
      aplicacion: [],
      repaso: []
    }
  },

  /* ------------------------------------------------------------------ 2 */
  'puente-clase-01': {
    kind: 'academic',
    context: 'Un perfilamiento describe el estado de los datos pero no decide qué hacer con ellos. Esta diapositiva convierte cada hallazgo de la Clase 01 en una pregunta de decisión con un responsable.',
    concepts: ['data-profiling', 'calidad-datos', 'valores-faltantes', 'duplicados', 'tipo-fisico-semantico', 'ciclo-vida-dato'],
    guide: { section: '01–02. De la Clase 01 a la transformación' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'El perfilamiento describe; la transformación decide' },
        { type: 'p', text: 'El **Data Profiling** de la Clase 01 produce evidencia: cuántos nulos hay, qué tipo de dato tiene cada columna, cuántas filas se repiten. Esa evidencia es un insumo, no una instrucción. La fuente institucional ubica el perfilamiento y la limpieza antes de cargar un conjunto en el sistema de destino («Adquisición, gestión y gobernanza de datos», p. 21–22) y coloca la limpieza dentro de la etapa de procesamiento («Adquisición, gestión y gobernanza de datos», p. 13), pero entre el hallazgo y la corrección hay un paso que no se automatiza: interpretar el hallazgo en función del propósito.' },
        { type: 'flow', caption: 'Del diagnóstico a la decisión', steps: ['Perfilar', 'Interpretar según el propósito', 'Decidir y justificar', 'Transformar una copia', 'Registrar y medir el impacto'] },
        { type: 'table', caption: 'Qué pregunta abre cada hallazgo de la Clase 01', headers: ['Hallazgo del perfilamiento', 'Pregunta de decisión', 'Qué se necesita para responder'], rows: [
          ['Valores faltantes', '¿Falta porque no aplica, porque no se registró o porque se perdió?', 'Conocimiento del proceso de origen'],
          ['Filas duplicadas', '¿Es la misma observación repetida o dos observaciones distintas?', 'Definición de la unidad de análisis'],
          ['Tipo físico distinto del semántico', '¿Qué representa realmente la columna?', 'Metadatos y diccionario de datos'],
          ['Categorías con variantes', '¿Qué valores significan lo mismo?', 'Un estándar de codificación acordado']
        ] },
        { type: 'code', language: 'python', source: `# Requiere el DataFrame \`crudo\` definido en «Del dato crudo al dato utilizable».
print("filas:", len(crudo))
print("nulos por columna:")
print(crudo.isna().sum().to_string())
texto = crudo.select_dtypes(include=["object", "string"])   # robusto ante el tipo de cadena de cada versión de pandas
vacias = texto.apply(lambda c: c.str.strip().eq("")).sum()
print("cadenas vacías o solo espacios:", vacias[vacias > 0].to_dict())
print("filas duplicadas exactas:", int(crudo.duplicated().sum()))
print("customerID único:", crudo["customerID"].is_unique)`, output: `filas: 10
nulos por columna:
customerID        0
gender            1
Contract          0
tenure            0
MonthlyCharges    0
TotalCharges      0
Churn             0
cadenas vacías o solo espacios: {'TotalCharges': 2}
filas duplicadas exactas: 1
customerID único: False`, explanation: 'Es el diagnóstico mínimo de la Clase 01 aplicado al conjunto sintético de la clase (10 filas). `isna()` solo detecta valores ausentes de Pandas: el único nulo es `gender`. Las cadenas vacías o de espacios en `TotalCharges` no son nulos para Pandas, por eso se buscan aparte con `str.strip().eq("")`. `duplicated()` marca como repetida la segunda aparición de una fila idéntica, y `is_unique` confirma que `customerID` no identifica de forma única cada fila.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Leer el diagnóstico antes de actuar' },
        { type: 'p', text: 'El diagnóstico del conjunto sintético arroja cinco síntomas: un nulo, dos cadenas vacías, una fila repetida y un identificador que no es único. Un analista apresurado resolvería todo con `dropna()` y `drop_duplicates()`. Uno cuidadoso nota que las dos celdas vacías de `TotalCharges` pertenecen a clientes con antigüedad distinta (8 y 0 meses): la segunda es un cliente nuevo que todavía no acumula cargos y la primera no tiene explicación aparente. Un mismo síntoma exige dos decisiones diferentes.' },
        { type: 'callout', tone: 'error', title: 'Error frecuente: confundir el diagnóstico con la corrección', text: 'Creer que, porque el perfilamiento ya listó los problemas, basta con aplicar una receta uniforme. El perfilamiento no distingue entre un dato que falta por error y uno que falta porque el hecho no ocurrió.' },
        { type: 'callout', tone: 'tip', title: 'Criterio de aplicación', text: 'Por cada hallazgo escribe una frase con tres partes: qué se encontró, qué se decide y quién confirma la decisión. Si no puedes nombrar a quien confirma, la decisión queda como supuesto.' }
      ],
      repaso: [
        { type: 'question', prompt: 'El perfilamiento reporta un único nulo en `isna()`, pero `TotalCharges` tiene dos celdas vacías. ¿Por qué no coinciden las cifras y qué implica para la limpieza?', answer: 'Pandas considera nulos solo `None`, `NaN` y `NaT`. Una cadena vacía o de espacios es un texto válido, por lo que `isna()` no la cuenta. Hay que convertir o inspeccionar esas columnas aparte (`str.strip().eq("")`). Implica que un diagnóstico basado únicamente en `isna()` subestima los faltantes y que la columna debe convertirse a número antes de calcular promedios.' },
        { type: 'question', prompt: 'Un colega propone eliminar de inmediato todo lo que el perfilamiento marcó. ¿Qué paso falta entre el diagnóstico y la transformación?', answer: 'Falta interpretar cada hallazgo según el propósito y decidir con un responsable. Una fila repetida puede ser una copia exacta o dos eventos legítimos; un faltante puede ser un cliente nuevo y no un error. Sin esa interpretación se pierde información válida y se altera la población analizada sin dejar justificación.' },
        { type: 'references', items: [{ label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 21–22 (perfilamiento y limpieza antes de cargar) y p. 13 (etapa Procesamiento)' }, { label: 'Ruta S1, p. 3 (pasos de perfilamiento y limpieza de la Actividad 1.1)' }, { label: 'Documentación oficial de Pandas: Trabajo con datos faltantes', href: 'https://pandas.pydata.org/docs/user_guide/missing_data.html' }] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 3 */
  'procesamiento-datos': {
    kind: 'academic',
    context: 'Procesar es convertir datos crudos en datos utilizables para un propósito. Un dato puede estar almacenado y aun así no servir: esta diapositiva muestra qué lo vuelve utilizable.',
    concepts: ['procesamiento-datos', 'transformacion-datos', 'gestion-datos', 'ciclo-vida-dato', 'batch', 'almacenamiento'],
    guide: { section: '03–04. Procesar datos: transformar, evaluar calidad y gobernar' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Qué es procesar datos' },
        { type: 'p', text: 'La fuente institucional describe el **procesamiento** como la etapa que transforma datos crudos en información significativa mediante limpieza, integración y análisis («Adquisición, gestión y gobernanza de datos», p. 24). Se ubica dentro de la **gestión de datos**, que además comprende almacenamiento y recuperación («Adquisición, gestión y gobernanza de datos», p. 22–25). En el ciclo de vida de la Clase 01 es la fase que sigue al almacenamiento y precede al análisis. Su modelo de entrada, transformación y salida incluye una realimentación: lo que se aprende al usar los datos mejora su calidad y coherencia («Adquisición, gestión y gobernanza de datos», p. 25–26).' },
        { type: 'p', text: 'En esta clase se trabaja la parte de **limpieza y transformación**. La integración de fuentes y la agregación como técnica de integración pertenecen a la Clase 04 y no se tratan aquí.' },
        { type: 'h', text: 'Crudo no es sinónimo de incorrecto' },
        { type: 'p', text: 'Un dato **crudo** es el que llega tal como lo entregó la fuente. Es evidencia de origen y por eso se conserva. Un dato **utilizable** es el que, para un propósito concreto, tiene tipos correctos, formatos y códigos coherentes, faltantes tratados de forma explícita y un registro de lo que se hizo. Los mismos datos pueden ser utilizables para contar clientes y no serlo para promediar cargos.' },
        { type: 'code', language: 'python', source: `import pandas as pd
crudo = pd.DataFrame({
    "customerID": ["C01", "C02", "C03", "C03", "C04", "C05", "C06", "C07", "C08", "C09"],
    "gender": ["Female", "male ", "Male", "Male", "F", "Female", "female", "Male", None, "Male"],
    "Contract": ["Month-to-month", "One year", "month-to-month", "month-to-month", "Two year", "Month-to-month ", "One year", "Two year", "Month-to-month", "month to month"],
    "tenure": [1, 34, 2, 2, 45, 8, 22, -3, 10, 0],
    "MonthlyCharges": ["29.85", "56.95", "53.85", "53.85", "42.30", "70.70", " 89.10", "99.65", "abc", "20.25"],
    "TotalCharges": ["29.85", "1889.5", "108.15", "108.15", "1840.75", "", "1949.4", "820.5", "301.9", " "],
    "Churn": ["No", "No", "Yes", "Yes", "No", "Yes", "no", "No", "Yes", "No"],
})

print(crudo.shape)
print(crudo.dtypes.to_string())
print(crudo["MonthlyCharges"].sum())`, output: `(10, 7)
customerID        object
gender            object
Contract          object
tenure             int64
MonthlyCharges    object
TotalCharges      object
Churn             object
29.8556.9553.8553.8542.3070.70 89.1099.65abc20.25`, explanation: 'Define el conjunto sintético que se usa en toda la clase: 10 filas y 7 columnas, con una fila repetida (C03), categorías inconsistentes, un cargo no numérico ("abc"), una antigüedad negativa (-3) y cadenas vacías. `dtypes` muestra que `MonthlyCharges` y `TotalCharges` son texto (`object`), aunque semánticamente son cantidades. `sum()` sobre texto no suma: concatena. El resultado parece un número largo, pero es una cadena que incluye el "abc" y un espacio inicial.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Qué impide usar cada columna' },
        { type: 'table', caption: 'Obstáculos del conjunto sintético y tipo de operación que los resuelve', headers: ['Columna', 'Obstáculo', 'Consecuencia si no se trata', 'Operación'], rows: [
          ['`MonthlyCharges`', 'Texto con un espacio inicial y un valor "abc"', 'Promedios imposibles o sumas que concatenan texto', 'Conversión de tipo'],
          ['`TotalCharges`', 'Cadenas vacías y de un espacio', 'La columna no se puede convertir ni promediar', 'Conversión y tratamiento de faltantes'],
          ['`Contract`, `gender`, `Churn`', 'Mayúsculas, espacios y variantes del mismo significado', 'Conteos fragmentados por categoría', 'Estandarización mínima'],
          ['Fila C03', 'Dos filas idénticas', 'Un cliente cuenta dos veces', 'Detección de duplicados'],
          ['`tenure`', 'Un valor negativo', 'Promedios distorsionados', 'Validación de rango']
        ] },
        { type: 'p', text: 'Cada obstáculo se resuelve con un tipo distinto de operación, y varias exigen una decisión que Pandas no puede tomar por sí solo. Procesar bien consiste en ordenar esas decisiones y dejarlas por escrito, no en ejecutar una receta.' },
        { type: 'callout', tone: 'warning', title: 'Límite', text: 'Que un dato sea utilizable es un juicio relativo al propósito. Al pasar a otra pregunta, por ejemplo calcular ingresos por cliente, pueden aparecer nuevas exigencias. Además, procesar no repara errores de origen: si la fuente registra mal la antigüedad, la transformación solo puede marcar el problema.' },
        { type: 'callout', tone: 'error', title: 'Error frecuente', text: 'Sobrescribir el archivo original con la versión limpia. Se pierde la evidencia de origen y deja de ser posible rehacer el proceso con otra regla.' }
      ],
      repaso: [
        { type: 'question', prompt: 'En el ejemplo, `crudo["MonthlyCharges"].sum()` no produce un error pero tampoco un total. ¿Qué ocurrió y cómo se evita?', answer: 'La columna es de tipo `object` (texto), por lo que `sum()` concatena las cadenas en lugar de sumar cantidades. No hay error porque concatenar texto es una operación válida. Se evita convirtiendo primero la columna con `pd.to_numeric` y revisando cuántos valores no convertibles quedan como `NaN`, de modo que el cálculo se haga sobre cantidades y no sobre texto.' },
        { type: 'question', prompt: 'Explica por qué el dato crudo debe conservarse aunque exista una versión limpia.', answer: 'Porque el crudo es la evidencia de origen: permite auditar qué cambió, repetir el proceso con otra regla y detectar errores de transformación. La fuente institucional indica que las reglas aplicadas al transformar deben documentarse para poder rastrearse. Sin crudo, una regla equivocada se vuelve irrecuperable y la versión limpia ya no puede contrastarse con su origen.' },
        { type: 'references', items: [{ label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 22–26 (gestión, procesamiento y Figura 8) y p. 13 (Tabla 1)' }, { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 66–67 (reglas de transformación documentadas)' }, { label: 'Documentación oficial de Pandas: pandas.to_numeric', href: 'https://pandas.pydata.org/docs/reference/api/pandas.to_numeric.html' }] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 4 */
  'tres-ejes': {
    kind: 'academic',
    context: 'Tres palabras se confunden con frecuencia: transformar, medir la calidad y gobernar. Esta diapositiva las separa por la pregunta que responde cada una y por quién decide.',
    concepts: ['transformacion-datos', 'calidad-datos', 'gobernanza-datos', 'estandar-datos', 'data-owner', 'data-steward'],
    guide: { section: '03–04. Procesar datos: transformar, evaluar calidad y gobernar' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Tres ejes, tres preguntas' },
        { type: 'table', caption: 'Distinción central de la clase', headers: ['Eje', 'Pregunta que responde', 'Quién decide', 'Ejemplo (Telco, ilustrativo)'], rows: [
          ['**Transformación técnica**', '¿Cómo se convierte el dato crudo en uno utilizable?', 'Quien construye el proceso, aplicando reglas ya definidas', 'Convertir `TotalCharges` a número y quitar espacios'],
          ['**Calidad de datos**', '¿Es el dato adecuado para este propósito y cómo se evalúa?', 'Se define según el propósito y se evalúa con criterios', 'Preguntar qué proporción de `TotalCharges` falta y si eso es aceptable'],
          ['**Gobernanza organizacional**', '¿Quién decide, con qué reglas y quién responde?', 'El propietario del dato y la estructura de la organización', 'Definir quién autoriza el uso del conjunto y cada cuánto se actualiza']
        ] },
        { type: 'p', text: 'La fuente institucional afirma que calidad y gobernanza **no son lo mismo**, aunque deben trabajar juntas («Adquisición, gestión y gobernanza de datos», p. 41). La medición formal de la calidad, con dimensiones e indicadores, se estudia en la Clase 03; aquí basta saber qué ejes existen y qué le corresponde a cada uno.' },
        { type: 'list', items: [
          'Una transformación puede ejecutarse sin que exista gobernanza, pero entonces no queda justificada ni es repetible.',
          'La gobernanza no corrige datos: define reglas y responsables. Quien corrige es un proceso técnico guiado por esas reglas.',
          'La calidad no se arregla solo con limpiar: hay defectos de origen y de significado que ninguna conversión de tipo repara.'
        ] },
        { type: 'callout', tone: 'info', title: 'Trampa terminológica', text: 'El numeral 1.6 del libro «Adquisición, gestión y gobernanza de datos» se titula «Gestión de Datos», pero su contenido trata de gobernanza («Adquisición, gestión y gobernanza de datos», p. 40). En esta clase «gestión» designa almacenar, recuperar y procesar; «gobernanza» designa políticas, roles, estándares y responsabilidad.' }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `# Requiere el DataFrame \`crudo\` definido en «Del dato crudo al dato utilizable».
# 1) Transformación técnica: convertir texto a número
total = pd.to_numeric(crudo["TotalCharges"], errors="coerce")

# 2) Calidad: ¿cuánto falta para el propósito?
print("TotalCharges sin valor tras convertir:", int(total.isna().sum()), "de", len(total))
print("porcentaje:", round(total.isna().mean() * 100, 1), "%")
print(crudo.loc[total.isna(), ["customerID", "tenure"]].to_string(index=False))

# 3) Gobernanza: la regla que decide qué hacer con esos casos no sale de Pandas
regla = {
    "campo": "TotalCharges",
    "caso": "vacío cuando tenure == 0 (cliente nuevo)",
    "decide": "Data Owner",
    "valida": "Data Steward",
}
print(regla)`, output: `TotalCharges sin valor tras convertir: 2 de 10
porcentaje: 20.0 %
customerID  tenure
       C05       8
       C09       0
{'campo': 'TotalCharges', 'caso': 'vacío cuando tenure == 0 (cliente nuevo)', 'decide': 'Data Owner', 'valida': 'Data Steward'}`, explanation: 'El bloque recorre los tres ejes con un mismo problema. La conversión con `pd.to_numeric(..., errors="coerce")` es la transformación técnica. Contar y localizar las celdas sin valor es el insumo de calidad: 2 de 10 (20,0 %), con antigüedades de 8 y 0 meses. El diccionario `regla` es un ejemplo ilustrativo de gobernanza: Pandas no puede decidir si un total vacío con antigüedad 0 es aceptable ni quién lo confirma; esa decisión la toma una persona con autoridad y queda escrita.' },
        { type: 'h', text: 'Clasificar un problema antes de resolverlo' },
        { type: 'table', caption: 'Ejemplos de clasificación', headers: ['Situación', 'Eje principal', 'Razón'], rows: [
          ['`Contract` aparece como «Month-to-month » (con espacio) y «month-to-month»', 'Transformación técnica', 'La regla ya existe: unificar el formato'],
          ['El 20 % de `TotalCharges` quedó sin valor tras convertir', 'Calidad de datos', 'Hay que juzgar si es aceptable para el propósito'],
          ['Nadie sabe quién puede autorizar que `MonthlyCharges` se comparta con otra área', 'Gobernanza organizacional', 'Falta un responsable y una política de acceso']
        ] },
        { type: 'callout', tone: 'error', title: 'Error frecuente', text: 'Tratar un problema de gobernanza con una transformación: si dos áreas definen distinto «cliente activo», ninguna limpieza resuelve el desacuerdo. Hace falta una definición oficial con propietario.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Un equipo unifica las etiquetas de `Churn` con `str.lower()` y declara que «ya hay gobernanza de datos». ¿Es correcto? Justifica con los tres ejes.', answer: 'No. `str.lower()` es una transformación técnica. La gobernanza exige además un estándar que diga qué códigos son válidos, un responsable que lo apruebe y un procedimiento que lo mantenga. La transformación puede ejecutarse sin gobernanza, pero entonces no queda justificada ni es repetible: otra persona podría usar otra convención sin que nada lo impida.' },
        { type: 'question', prompt: '¿Por qué decir que «limpiar mejora la calidad» es una afirmación incompleta?', answer: 'Porque la calidad se define respecto de un propósito y tiene causas que no siempre están en el formato. Una limpieza corrige variantes y tipos, pero no repara un dato que la fuente registró mal ni un significado ambiguo. Además, la limpieza puede empeorar la adecuación si elimina filas que representaban casos válidos. Calidad y limpieza se relacionan, pero no son lo mismo («Adquisición, gestión y gobernanza de datos», p. 41).' },
        { type: 'references', items: [{ label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 40–41 (gobernanza y relación con la calidad)' }, { label: 'Ruta S1, p. 5–6 (criterios de la rúbrica)' }, { label: 'Khatri, V. y Brown, C. V. (2010). Designing data governance. Communications of the ACM, 53(1), 148–152 (ampliación de literatura externa)' }] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 5 */
  'etl-proceso': {
    kind: 'academic',
    context: 'ETL es el patrón tradicional de procesamiento: se extrae de las fuentes, se transforma fuera del destino y solo entonces se carga. Esta diapositiva descompone cada etapa y muestra qué conserva el destino.',
    concepts: ['etl', 'transformacion-datos', 'batch', 'validacion-esquema', 'registro-transformaciones', 'linaje'],
    guide: { section: '05–07. ETL y ELT' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Las tres etapas' },
        { type: 'p', text: 'La fuente institucional define **ETL** como el proceso tradicional que extrae datos de fuentes internas o externas, los transforma (limpiar, quitar duplicados, corregir inconsistencias, adaptarlos a un modelo común) y los carga en el destino («Adquisición, gestión y gobernanza de datos», p. 61–62 y glosario, p. 95). La validación también puede aplicarse durante el ETL («Adquisición, gestión y gobernanza de datos», p. 58). Un ejemplo de procesamiento por lotes que ofrece la fuente son los ETL nocturnos («Adquisición, gestión y gobernanza de datos», p. 25).' },
        { type: 'flow', caption: 'Orden de un proceso ETL', steps: ['Extraer de la fuente', 'Transformar fuera del destino', 'Validar', 'Cargar el resultado'] },
        { type: 'table', caption: 'Qué ocurre en cada etapa y qué puede fallar', headers: ['Etapa', 'Qué hace', 'Riesgo típico'], rows: [
          ['Extraer', 'Lee los datos de la fuente (completos o solo lo nuevo)', 'Perder cambios o leer una fuente a medio actualizar'],
          ['Transformar', 'Aplica reglas de limpieza, tipos, formatos y códigos', 'Reglas no documentadas que nadie puede revisar'],
          ['Cargar', 'Escribe el resultado en el destino', 'Sobrescribir datos o cargar parcialmente'],
          ['Validar', 'Comprueba reglas antes o después de cargar', 'Validar tarde y detectar el error en el destino']
        ] },
        { type: 'p', text: 'La característica distintiva del ETL es que la transformación ocurre **antes** de cargar y, según la literatura externa, en un espacio intermedio o área de preparación (staging; el libro «Adquisición, gestión y gobernanza de datos» no usa ese término). El destino recibe solo el resultado ya transformado. Este documento usa ETL solo como patrón de procesamiento; la arquitectura de almacenes de datos y la integración de varias fuentes se estudian en la Clase 04.' },
        { type: 'code', language: 'python', source: `# Requiere el DataFrame \`crudo\` definido en «Del dato crudo al dato utilizable».
destino = {}                          # destino simulado: solo guarda lo ya transformado

# Las reglas de transformar son decisiones para el conjunto sintético de la clase.
# Con otro conjunto (por ejemplo, el de la actividad) tienes que decidirlas y justificarlas tú.
def extraer():
    return crudo.copy()               # origen simulado

def transformar(df):
    df = df.copy()
    for col in ["gender", "Contract", "MonthlyCharges", "TotalCharges", "Churn"]:
        df[col] = df[col].str.strip()
    df["gender"] = df["gender"].str.lower().replace({"f": "female"})
    df["Contract"] = df["Contract"].str.lower().replace({"month to month": "month-to-month"})
    df["Churn"] = df["Churn"].str.lower()
    df["MonthlyCharges"] = pd.to_numeric(df["MonthlyCharges"], errors="coerce")
    df["TotalCharges"] = pd.to_numeric(df["TotalCharges"], errors="coerce")
    df["tenure"] = df["tenure"].where(df["tenure"] >= 0)
    return df.drop_duplicates()

def cargar(df):
    destino["clientes"] = df

lote = extraer()
limpio = transformar(lote)
cargar(limpio)
print("extraídas:", len(lote), "| cargadas:", len(destino["clientes"]))
print("¿el destino conserva el crudo?", "crudo" in destino)
print(destino["clientes"]["Churn"].value_counts().to_dict())`, output: `extraídas: 10 | cargadas: 9
¿el destino conserva el crudo? False
{'no': 6, 'yes': 3}`, explanation: 'Las funciones `extraer`, `transformar` y `cargar` reproducen las tres etapas con Pandas. La transformación recorta espacios, unifica minúsculas y variantes, convierte `MonthlyCharges` y `TotalCharges` con `errors="coerce"`, marca `tenure` negativo como `NaN` con `where` y elimina duplicados exactos: de 10 filas extraídas se cargan 9. El diccionario `destino` guarda únicamente `clientes`; la comprobación `"crudo" in destino` es `False`, es decir, en este diseño el destino no conserva el lote original. Los conteos de `Churn` ya salen unificados (6 «no» y 3 «yes»).' }
      ],
      aplicacion: [
        { type: 'h', text: 'Cuándo encaja y qué limita' },
        { type: 'list', items: [
          '**Ventaja:** el destino recibe datos ya consistentes, y quien consulta no necesita conocer las reglas de limpieza. También permite quitar o enmascarar campos sensibles antes de que lleguen al destino, si la política de datos lo exige.',
          '**Limitación:** si la regla de transformación estaba mal o cambia, rehacer el resultado requiere volver a extraer desde la fuente o contar con una copia intermedia del lote; el destino por sí solo no basta.',
          '**Criterio:** usar ETL cuando el destino debe contener únicamente datos ya validados y las reglas son estables y conocidas.'
        ] },
        { type: 'p', text: 'En el ejemplo, la fila C08 tiene un cargo mensual no numérico. El proceso la carga con `NaN` en ese campo en lugar de descartarla; el proceso real debería además enviar el caso a una revisión o cuarentena para que alguien confirme el valor. Decidir qué se carga, qué se rechaza y qué se revisa es una regla de negocio y no de programación.' },
        { type: 'callout', tone: 'error', title: 'Error frecuente', text: 'Transformar dentro de celdas de un cuaderno sin registrar las reglas. El proceso funciona una vez, pero no puede auditarse ni repetirse con el mismo resultado cuando llegue un lote nuevo.' },
        { type: 'callout', tone: 'warning', title: 'Límite', text: 'El ejemplo es un modelo reducido: no incluye reintentos, control de errores, programación ni manejo de grandes volúmenes. Sirve para ver el orden de las etapas, no como diseño de producción.' }
      ],
      repaso: [
        { type: 'question', prompt: 'En el ejemplo de ETL, `"crudo" in destino` es `False`. ¿Qué consecuencia práctica tiene si luego se descubre que `tenure` igual a 0 era válido?', answer: 'El destino solo guarda el resultado transformado, así que no puede reconstruirse desde él la información que la regla descartó o modificó. Habría que volver a extraer el lote desde la fuente (si todavía lo conserva) o recuperar una copia intermedia propia. Por eso un ETL responsable documenta las reglas y decide qué copia del lote se retiene y por cuánto tiempo.' },
        { type: 'question', prompt: 'Indica en qué etapa del ETL ubicarías cada tarea: leer el archivo de facturación, convertir `TotalCharges` a número, escribir la tabla `clientes`, rechazar filas con `tenure` negativo.', answer: 'Leer el archivo es extraer. Convertir a número es transformar. Escribir la tabla es cargar. Rechazar filas con `tenure` negativo es una validación que puede ubicarse en la transformación o inmediatamente antes de cargar; lo importante es que la regla esté definida, registrada y que lo rechazado se pueda revisar en lugar de desaparecer.' },
        { type: 'references', items: [{ label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 61–62 y p. 95 (definición de ETL), p. 58 (validación) y p. 25 (Tabla 2)' }, { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 21–22 (perfilamiento y limpieza antes de cargar)' }, { label: 'Reis, J. y Housley, M. (2022). Fundamentals of Data Engineering. O’Reilly (ampliación de literatura externa)' }] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 6 */
  'elt-comparacion': {
    kind: 'academic',
    context: 'Ampliación de literatura externa: el libro «Adquisición, gestión y gobernanza de datos» no define ELT. Esta diapositiva compara dónde ocurre la transformación en ETL y en ELT sin afirmar que una estrategia sea mejor en general.',
    concepts: ['elt', 'etl', 'transformacion-datos', 'data-lake', 'data-warehouse', 'almacenamiento'],
    guide: { section: '05–07. ETL y ELT' },
    sections: {
      fundamentos: [
        { type: 'callout', tone: 'warning', title: 'Ampliación de literatura externa', text: 'El libro «Adquisición, gestión y gobernanza de datos» solo menciona «ETL/ELT» como etiqueta de herramientas («Adquisición, gestión y gobernanza de datos», p. 13 y p. 26) y define únicamente ETL (p. 61–62, 95). Lo que sigue sobre ELT proviene de literatura externa de ingeniería de datos; no es requisito institucional ni de la Actividad 1.1.' },
        { type: 'h', text: 'Qué cambia en ELT' },
        { type: 'p', text: 'En **ELT** el orden de las dos últimas etapas se invierte: se **extrae**, se **carga** el dato tal como llegó en el destino y se **transforma** allí, usando la capacidad de cómputo del propio destino (por ejemplo, consultas SQL). La literatura de ingeniería de datos presenta ETL y ELT como patrones de diseño cuya elección depende del contexto, no como una jerarquía (Reis y Housley, 2022; DAMA International, 2017, cap. 8).' },
        { type: 'flow', caption: 'Orden de un proceso ELT', steps: ['Extraer de la fuente', 'Cargar el crudo en el destino', 'Transformar dentro del destino'] },
        { type: 'table', caption: 'Comparación por criterio (no hay estrategia superior en general)', headers: ['Criterio', 'ETL', 'ELT (complemento externo)'], rows: [
          ['Dónde ocurre la transformación', 'Antes del destino, en un espacio intermedio o área de preparación (staging; literatura externa)', 'Dentro del destino, después de cargar'],
          ['Qué conserva el destino', 'Solo el resultado transformado', 'El dato crudo y, aparte, el transformado'],
          ['Cuándo conviene', 'Reglas estables; el destino debe recibir solo datos validados; se quiere filtrar o enmascarar campos antes de cargar', 'Destino con capacidad de cómputo; reglas que cambian o se exploran; interesa conservar el crudo para reprocesar'],
          ['Límites principales', 'Difícil rehacer sin volver a extraer; el proceso intermedio es un punto de mantenimiento', 'Se almacena el dato sin tratar (más exposición y más retención que gobernar); depende de las reglas de tipos del destino']
        ] },
        { type: 'code', language: 'python', source: `# Requiere el DataFrame \`crudo\` definido en «Del dato crudo al dato utilizable».
import sqlite3
con = sqlite3.connect(":memory:")

# E y L: se carga el lote tal como llegó
crudo.to_sql("clientes_crudo", con, index=False)

# T: la transformación ocurre dentro del destino, con SQL, y es reejecutable
con.execute("""
CREATE TABLE clientes_ajustado AS
SELECT DISTINCT
       customerID,
       LOWER(TRIM(Churn)) AS churn,
       CAST(NULLIF(TRIM(TotalCharges), '') AS REAL) AS total_charges,
       CAST(TRIM(MonthlyCharges) AS REAL) AS monthly_charges
FROM clientes_crudo
""")

print("crudo conservado:", con.execute("SELECT COUNT(*) FROM clientes_crudo").fetchone()[0])
print("ajustado:", con.execute("SELECT COUNT(*) FROM clientes_ajustado").fetchone()[0])
print(con.execute("SELECT customerID, monthly_charges FROM clientes_ajustado WHERE customerID = 'C08'").fetchall())
print(con.execute("SELECT customerID, total_charges FROM clientes_ajustado WHERE customerID IN ('C06','C09')").fetchall())`, output: `crudo conservado: 10
ajustado: 9
[('C08', 0.0)]
[('C06', 1949.4), ('C09', None)]`, explanation: 'Simula ELT con SQLite en memoria. `to_sql` carga el lote crudo sin tocarlo (E y L); la transformación ocurre después, dentro del destino, con SQL: `TRIM` y `LOWER` unifican texto, `NULLIF(..., \'\')` convierte la cadena vacía en `NULL`, `CAST` convierte a número y `DISTINCT` elimina la fila repetida. El destino conserva las 10 filas crudas y genera 9 ajustadas. El resultado también revela un límite: `CAST(\'abc\' AS REAL)` devuelve 0.0 en SQLite en lugar de `NULL`, de modo que C08 queda con un cargo de cero que no existe en los datos. La transformación depende de las reglas de tipos del destino y debe verificarse.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Cómo decidir sin dogmas' },
        { type: 'p', text: 'Una institución de educación superior ficticia reúne datos de matrícula, notas y bienestar en tres sistemas, con códigos distintos. Si el destino tiene capacidad de cómputo y se espera que las reglas de códigos cambien durante el semestre, conservar el crudo y transformar dentro del destino facilita reprocesar. Si, en cambio, los datos incluyen identificadores personales que no deben llegar a los analistas, quizá convenga quitarlos antes de cargar. La decisión pesa volumen, capacidad del destino, sensibilidad y necesidad de reprocesar, y puede combinar ambos patrones.' },
        { type: 'callout', tone: 'error', title: 'Error frecuente', text: 'Afirmar que ELT «reemplaza» a ETL o que «es mejor». La literatura solo respalda que cada patrón responde a condiciones distintas; además, conservar el crudo no elimina la necesidad de gobernarlo (quién accede, cuánto se retiene).' },
        { type: 'callout', tone: 'warning', title: 'Límite del modelo', text: 'La comparación es conceptual: no mide rendimiento, costo ni tiempos, que dependen de herramientas concretas que esta clase no entrena.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Alguien dice: «ELT siempre es mejor porque conserva el crudo». Evalúa la afirmación.', answer: 'Es una generalización sin respaldo. Conservar el crudo facilita reprocesar y auditar, pero implica almacenar datos sin tratar, que pueden incluir información sensible, y exige políticas de acceso y retención sobre esa zona. ETL puede ser preferible cuando el destino debe recibir solo datos validados o ya enmascarados. La elección depende del volumen, la capacidad del destino, la estabilidad de las reglas y las exigencias de gobernanza.' },
        { type: 'question', prompt: 'En el ejemplo SQL, `CAST(\'abc\' AS REAL)` produjo 0.0. ¿Qué lección deja sobre transformar dentro del destino?', answer: 'Que la transformación hereda las reglas de conversión del destino, que pueden ser más permisivas que las esperadas: aquí un texto no numérico se convierte en cero en lugar de quedar ausente. Un cero inventado distorsiona promedios y tasas sin generar error. Hay que comprobar el comportamiento del destino, validar los resultados contra el crudo (que ELT conserva) y registrar la regla.' },
        { type: 'references', items: [{ label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 13 y p. 26 (etiqueta ETL/ELT sin definición) y p. 61–62 (ETL)' }, { label: 'Reis, J. y Housley, M. (2022). Fundamentals of Data Engineering. O’Reilly (ampliación de literatura externa)' }, { label: 'DAMA International (2017). DAMA-DMBOK (2.ª ed.), cap. 8, integración e interoperabilidad (ampliación de literatura externa)' }] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 7 */
  'simulacion-etl-elt': {
    kind: 'academic',
    context: 'Una simulación conceptual hace visible lo que la teoría describe: dónde se aplica la regla y qué se conserva del dato crudo en el destino. El efecto de cambiar una regla de negocio se ejercita aparte, con código propio. ELT es complemento de literatura externa.',
    concepts: ['etl', 'elt', 'transformacion-datos', 'registro-transformaciones', 'trazabilidad', 'linaje'],
    guide: { section: '05–07. ETL y ELT' },
    sections: {
      fundamentos: [
        { type: 'callout', tone: 'info', title: 'Complemento de literatura externa', text: 'ELT no está definido en el libro «Adquisición, gestión y gobernanza de datos». La simulación lo usa como contraste con el ETL que sí define la fuente («Adquisición, gestión y gobernanza de datos», p. 61–62).' },
        { type: 'p', text: 'La simulación hace recorrer **el mismo lote de 6 registros** por dos carriles, ETL y ELT, a lo largo de 5 etapas. Tiene los controles ejecutar, pausar, avanzar, retroceder y reiniciar. Permite observar dos cosas: **dónde** se aplica la regla de transformación (antes o después de cargar) y **qué se conserva** del dato crudo en el destino: el destino ETL queda sin crudo y el destino ELT conserva el crudo junto al resultado. Es un modelo conceptual: no mide rendimiento, no representa un motor concreto y **no incluye un control para cambiar la regla**. Ese tercer asunto, qué pasa al cambiar una regla de negocio después de cargar, se trabaja como ejercicio mental o con el código de la sección Aplicación, que es propio de esta ampliación y no forma parte de la diapositiva.' },
        { type: 'table', caption: 'Qué observar y qué no concluir', headers: ['Observación', 'ETL', 'ELT', 'Qué no se puede concluir'], rows: [
          ['Dónde se aplica la regla', 'Antes de cargar', 'Después de cargar, en el destino', 'Que un lugar sea más rápido o barato: no se mide'],
          ['Qué hay en el destino', 'Solo el resultado transformado', 'Crudo y transformado', 'Que tener más datos sea mejor sin política de acceso'],
          ['Al cambiar una regla (ejercicio mental o código propio; la simulación no lo muestra)', 'Hay que re-extraer o recuperar una copia intermedia', 'Se re-ejecuta la transformación sobre el crudo ya cargado', 'Que el reproceso sea gratuito: exige validar y registrar']
        ] },
        { type: 'p', text: 'Antes de pulsar los controles conviene **predecir**: ¿qué habrá en cada destino al terminar la etapa 5 y por qué? Después, como ejercicio mental, pregúntate qué cambiaría si la regla se modificara tras cargar. Predecir antes de observar convierte la simulación en una comprobación de ideas y no en una animación.' }
      ],
      aplicacion: [
        { type: 'callout', tone: 'info', title: 'Ejercicio con código propio, no es la simulación', text: 'El siguiente bloque cambia una regla (v1 y v2) sobre el conjunto sintético de la clase. La simulación de la diapositiva no tiene ese control: aquí se ejecuta aparte para razonar sobre lo que la simulación no muestra.' },
        { type: 'code', language: 'python', source: `# Requiere el DataFrame \`crudo\` definido en «Del dato crudo al dato utilizable».
lote = crudo.drop_duplicates().copy()            # lote sin duplicados exactos: 9 filas
lote["tenure"] = lote["tenure"].astype(float)

def validos(df, minimo):
    return int((df["tenure"] >= minimo).sum())

# El crudo conservado (ELT) permite re-aplicar una regla nueva sobre los mismos datos
print("regla v1 (tenure >= 1):", validos(lote, 1), "de", len(lote))
print("regla v2 (tenure >= 0):", validos(lote, 0), "de", len(lote))

# En un ETL que solo guardó la versión v1, el cliente con tenure 0 ya no está en el destino
destino_v1 = lote[lote["tenure"] >= 1]
print("filas en el destino ETL v1:", len(destino_v1))
print("¿aparece C09 (tenure 0)?", "C09" in destino_v1["customerID"].values)`, output: `regla v1 (tenure >= 1): 7 de 9
regla v2 (tenure >= 0): 8 de 9
filas en el destino ETL v1: 7
¿aparece C09 (tenure 0)? False`, explanation: 'Reproduce el cambio de regla con los datos de la clase. El lote ya no tiene la fila repetida (9 filas). La regla v1 considera válida la antigüedad igual o mayor que 1 y deja 7 filas; la regla v2 acepta también 0 y deja 8. Si el destino conservó el lote crudo (comportamiento ELT), basta volver a aplicar la función `validos` con la nueva regla. Si el destino ETL solo guardó la versión v1, el cliente C09, con antigüedad 0, ya no está y no puede recuperarse desde el destino: `"C09" in destino_v1["customerID"].values` es `False`.' },
        { type: 'h', text: 'Cómo leer el resultado' },
        { type: 'p', text: 'El cambio de 7 a 8 filas parece menor, pero ilustra algo importante: quien definió la regla v1 asumió que un cliente con antigüedad 0 no era analizable, y esa suposición eliminó a un cliente nuevo cuyo total acumulado está en blanco por una razón explicable. Si esa decisión no queda registrada, nadie sabrá por qué C09 falta.' },
        { type: 'callout', tone: 'error', title: 'Error frecuente: concluir sobre rendimiento', text: 'Decir que un patrón «es más rápido» a partir de la animación. La simulación no mide tiempos ni costos; solo muestra el orden de las operaciones y qué se conserva.' },
        { type: 'callout', tone: 'warning', title: 'Error frecuente: pensar que ETL no puede reprocesar', text: 'Puede hacerlo si vuelve a extraer desde una fuente que conserve el histórico o si mantiene una copia intermedia del lote. Lo que cambia es dónde está disponible ese material y quién lo gobierna.' },
        { type: 'callout', tone: 'tip', title: 'Criterio de aplicación', text: 'Al comparar patrones, responde siempre por escrito: dónde ocurre la transformación, qué queda guardado, qué ocurre si la regla cambia y quién autoriza el acceso a cada copia.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Con la regla v1 el destino ETL tiene 7 filas; con la v2 debería tener 8. ¿Cómo se obtienen las 8 filas en ETL y cómo en ELT?', answer: 'En ELT se vuelve a ejecutar la transformación sobre el crudo ya cargado en el destino, sin extraer de nuevo. En ETL hay que volver a extraer el lote desde la fuente, o recuperar una copia intermedia, aplicar la regla v2 y cargar de nuevo. En ambos casos conviene registrar el cambio de regla y su motivo; la diferencia está en qué material permanece disponible y dónde.' },
        { type: 'question', prompt: 'La simulación muestra que ELT conserva el crudo. ¿Qué responsabilidades de gobernanza se derivan de ello?', answer: 'Hay que decidir quién puede acceder a la zona cruda, durante cuánto tiempo se retiene y cómo se elimina de forma segura, sobre todo si contiene datos personales. La fuente institucional menciona la retención y la eliminación segura entre los procedimientos de datos («Adquisición, gestión y gobernanza de datos», p. 44). Conservar el crudo da trazabilidad, pero también amplía la superficie que debe protegerse.' },
        { type: 'references', items: [{ label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 61–62 (ETL) y p. 44 (procedimientos: retención y eliminación segura)' }, { label: 'Reis, J. y Housley, M. (2022). Fundamentals of Data Engineering. O’Reilly (ampliación de literatura externa)' }] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 8 */
  'limpieza-concepto': {
    kind: 'academic',
    context: 'Limpiar no es sinónimo de borrar: cada defecto abre varias opciones (corregir, completar, marcar, conservar, excluir) y la elección cambia el resultado del análisis.',
    concepts: ['limpieza-datos', 'imputacion', 'valores-faltantes', 'duplicados', 'registro-transformaciones', 'calidad-datos'],
    guide: { section: '08. Limpieza de datos: decidir antes de borrar' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Qué es la limpieza' },
        { type: 'p', text: 'La **limpieza de datos** (Data Cleansing) consiste en corregir o eliminar registros duplicados, incompletos, incoherentes o erróneos para mejorar la calidad del conjunto («Adquisición, gestión y gobernanza de datos», glosario, p. 93). La fuente justifica su necesidad porque datos defectuosos producen análisis erróneos, reprocesos y pérdida de confianza («Adquisición, gestión y gobernanza de datos», p. 21), y en el procedimiento de datos separa la caracterización (evaluar calidad, duplicidad y anomalías) de la limpieza propiamente dicha («Adquisición, gestión y gobernanza de datos», p. 44).' },
        { type: 'p', text: 'La fuente no indica **cómo** completar un faltante ni **cuándo** eliminar una fila. Sí advierte, a propósito de atributos incompletos, que no deben corregirse con inferencias arbitrarias sino con reglas y un valor justificado («Adquisición, gestión y gobernanza de datos», p. 70, en el contexto de datos maestros; se usa aquí como principio general). Esa idea guía la clase: toda corrección necesita una regla y una razón.' },
        { type: 'table', caption: 'Opciones ante un defecto', headers: ['Opción', 'Qué hace', 'Cuándo puede justificarse', 'Riesgo'], rows: [
          ['Corregir', 'Sustituye por el valor correcto conocido', 'Hay una regla clara o una fuente que confirma', 'Corregir por suposición'],
          ['Completar (imputar)', 'Rellena con un valor estimado o fijo', 'Existe un fundamento y se documenta (ampliación externa)', 'Inventar información que parece real'],
          ['Marcar', 'Conserva el dato y añade un indicador', 'No se puede decidir todavía o se quiere transparencia', 'Que nadie use la marca después'],
          ['Conservar', 'Deja el valor tal cual', 'El valor es válido aunque raro', 'Dejar pasar un error real'],
          ['Excluir', 'Quita la fila', 'No pertenece a la población de estudio o es inutilizable', 'Cambiar la población y los porcentajes']
        ] }
      ],
      aplicacion: [
        { type: 'h', text: 'Tres decisiones sobre el mismo faltante' },
        { type: 'p', text: 'En el conjunto sintético, `TotalCharges` queda sin valor en dos clientes: C05 (antigüedad 8) y C09 (antigüedad 0). El siguiente código compara tres decisiones sobre la población de 9 filas sin duplicados.' },
        { type: 'code', language: 'python', source: `# Requiere el DataFrame \`crudo\` definido en «Del dato crudo al dato utilizable».
total = pd.to_numeric(crudo["TotalCharges"], errors="coerce")
base = crudo.assign(total=total).drop_duplicates()
base["churn_si"] = base["Churn"].str.strip().str.lower().eq("yes")

print("A. eliminar filas sin TotalCharges")
a = base.dropna(subset=["total"])
print("   filas:", len(a), "| tasa de churn:", round(a["churn_si"].mean() * 100, 1), "%")

print("B. imputar con la media")
b = base.assign(total=base["total"].fillna(base["total"].mean()))
print("   filas:", len(b), "| TotalCharges de C05:", round(b.loc[b["customerID"] == "C05", "total"].iloc[0], 1))

print("C. conservar NaN y marcar")
c = base.assign(total_faltante=base["total"].isna())
print("   filas:", len(c), "| marcadas:", int(c["total_faltante"].sum()), "| tasa de churn:", round(c["churn_si"].mean() * 100, 1), "%")`, output: `A. eliminar filas sin TotalCharges
   filas: 7 | tasa de churn: 28.6 %
B. imputar con la media
   filas: 9 | TotalCharges de C05: 991.4
C. conservar NaN y marcar
   filas: 9 | marcadas: 2 | tasa de churn: 33.3 %`, explanation: 'La opción A elimina las filas sin `TotalCharges` con `dropna(subset=...)`: quedan 7 filas y la tasa de churn baja de 33,3 % a 28,6 %, porque se pierde C05, que abandonó. La opción B imputa con `fillna(media)`: asigna a C05 un total de 991,4, aunque con antigüedad 8 y un cargo mensual de 70,70 cabría esperar algo cercano a 565,6 (8 × 70,70); la media inventó un valor sin relación con su caso. La opción C conserva `NaN`, añade `total_faltante` y mantiene las 9 filas y la tasa de 33,3 %.' },
        { type: 'p', text: 'Ninguna opción es correcta por sí sola. La C preserva la población y deja visible el problema, lo que ayuda cuando todavía hay que confirmar con un responsable. Si el análisis exigiera `TotalCharges` completo, habría que decidir caso por caso: C09 se explica como cliente nuevo; C05 requiere consultar a quien conoce el sistema de facturación.' },
        { type: 'callout', tone: 'error', title: 'Error frecuente', text: 'Aplicar `dropna()` o `fillna(media)` «para que corra el código». Ambas instrucciones cambian los resultados y casi siempre en silencio: la primera altera la población, la segunda fabrica valores.' },
        { type: 'callout', tone: 'warning', title: 'Relación con la Actividad 1.1', text: 'La rúbrica de limpieza pide explicar qué se limpió y por qué impacta en el análisis (Ruta S1, p. 5). Una decisión sin motivo ni medida del impacto no cumple ese criterio.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Un analista elimina las dos filas con `TotalCharges` vacío y reporta la tasa de churn de las 7 restantes. ¿Qué problemas tiene ese procedimiento?', answer: 'Cambia la población sin justificarlo: se pierde a C05 (abandonó) y a C09 (cliente nuevo), por lo que la tasa pasa de 33,3 % (3 de 9) a 28,6 % (2 de 7). El cambio no proviene de una diferencia real entre clientes sino de la exclusión. Además, el motivo de cada vacío es distinto. Se debería analizar cada caso, considerar marcar en lugar de eliminar y reportar el efecto de la decisión.' },
        { type: 'question', prompt: '¿Por qué reemplazar el faltante de C05 por la media de la columna no es una decisión neutra?', answer: 'Porque asigna un valor sin relación con el caso: la media arrojó 991,4 para un cliente con antigüedad 8 y cargo mensual de 70,70. Un valor imputado parece observado y, si no se marca, queda mezclado con datos reales. La fuente advierte contra las inferencias arbitrarias («Adquisición, gestión y gobernanza de datos», p. 70, en el contexto de datos maestros; se usa aquí como principio general). Imputar puede ser razonable con una regla justificada y documentada, pero no como atajo.' },
        { type: 'references', items: [{ label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 93 (glosario), p. 44 (procedimiento de limpieza), p. 21–22 y p. 70 (inferencias arbitrarias; en el contexto de datos maestros; se usa aquí como principio general)' }, { label: 'Ruta S1, p. 5 (rúbrica de limpieza y estandarización)' }, { label: 'Documentación oficial de Pandas: DataFrame.fillna', href: 'https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.fillna.html' }] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 9 */
  'faltantes-duplicados': {
    kind: 'academic',
    context: 'Faltantes, duplicados e inconsistencias se detectan con instrucciones distintas y se tratan con criterios distintos. Aquí se aprende a localizarlos con precisión y a no confundir un caso explicable con un error.',
    concepts: ['valores-faltantes', 'duplicados', 'cardinalidad', 'regla-semantica', 'tipo-fisico-semantico', 'imputacion'],
    guide: { section: '09. Faltantes, duplicados e inconsistencias' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Tres familias de defectos' },
        { type: 'p', text: 'Un **faltante** no siempre se ve como `NaN`: puede ser `None`, una cadena vacía, un espacio, un texto no convertible o un valor centinela. Un **duplicado** puede ser exacto (todas las columnas iguales) o parcial (misma clave, otros campos distintos). Una **inconsistencia** aparece cuando un mismo hecho se escribe de varias formas o cuando los valores se contradicen entre columnas. La fuente institucional los considera defectos de calidad y menciona el porcentaje de nulos y de duplicados como métricas posibles («Adquisición, gestión y gobernanza de datos», p. 41, p. 57–58); su medición formal corresponde a la Clase 03.' },
        { type: 'table', caption: 'Defectos del conjunto sintético y cómo detectarlos', headers: ['Defecto', 'Dónde', 'Detección en Pandas', 'Cantidad'], rows: [
          ['Nulo explícito', '`gender` de C08', '`isna().sum()`', '1'],
          ['Cadena vacía o de espacios', '`TotalCharges` de C05 y C09', '`str.strip().eq("")`', '2'],
          ['Fila duplicada exacta', 'C03', '`duplicated()`', '1'],
          ['Identificador repetido', '`customerID` C03', '`duplicated(subset=["customerID"])`', '1'],
          ['Valor fuera de rango', '`tenure` de C07 (-3)', 'Comparación `< 0`', '1']
        ] },
        { type: 'code', language: 'python', source: `# Requiere el DataFrame \`crudo\` definido en «Del dato crudo al dato utilizable».
print(crudo.isna().sum().to_string())
print()
print("TotalCharges vacío o solo espacios:", int(crudo["TotalCharges"].str.strip().eq("").sum()))
print("filas idénticas (marca la repetida):", int(crudo.duplicated().sum()))
print("ambas copias:")
print(crudo[crudo.duplicated(keep=False)].to_string())
print("duplicados solo por customerID:", int(crudo.duplicated(subset=["customerID"]).sum()))
print("filas tras drop_duplicates:", len(crudo.drop_duplicates()))
print("tenure fuera de rango (< 0):", int((crudo["tenure"] < 0).sum()))`, output: `customerID        0
gender            1
Contract          0
tenure            0
MonthlyCharges    0
TotalCharges      0
Churn             0

TotalCharges vacío o solo espacios: 2
filas idénticas (marca la repetida): 1
ambas copias:
  customerID gender        Contract  tenure MonthlyCharges TotalCharges Churn
2        C03   Male  month-to-month       2          53.85       108.15   Yes
3        C03   Male  month-to-month       2          53.85       108.15   Yes
duplicados solo por customerID: 1
filas tras drop_duplicates: 9
tenure fuera de rango (< 0): 1`, explanation: '`isna().sum()` solo cuenta el nulo de `gender`; las dos cadenas vacías de `TotalCharges` aparecen con `str.strip().eq("")`. `duplicated()` devuelve `True` solo en la segunda aparición; con `keep=False` se muestran ambas copias, que son idénticas. Al usar `subset=["customerID"]` se obtiene también 1, pero esa coincidencia es una propiedad de estos datos: si dos filas con el mismo identificador difirieran en otro campo, no serían duplicados exactos sino un conflicto por resolver. `drop_duplicates()` deja 9 filas.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Distinguir antes de tratar' },
        { type: 'list', items: [
          '**C09 (antigüedad 0, `TotalCharges` vacío):** caso conocido de cliente nuevo que aún no acumula cargos; no es necesariamente un error y vaciarlo o eliminarlo sería perder un cliente real.',
          '**C05 (antigüedad 8, `TotalCharges` vacío):** no tiene una explicación evidente; hay que preguntar a quien conoce el sistema de facturación antes de decidir.',
          '**C07 (`tenure` -3):** valor imposible. Corregirlo a 3 sería una suposición: su total de 820,5 con cargo mensual de 99,65 equivale a unos 8,2 meses de cargo, que no coincide con 3. Lo prudente es marcarlo como inválido.',
          '**C03 duplicada:** las dos filas son idénticas, por lo que conservar una es defendible; aun así se registra que se eliminó una copia.'
        ] },
        { type: 'p', text: 'Un **atípico** (por ejemplo, un cargo muy alto) tampoco se elimina automáticamente: puede ser un cliente legítimo con muchos servicios. La fuente indica que los atípicos se identifican por comparación o métodos estadísticos y que afectan la estabilidad de los modelos («Adquisición, gestión y gobernanza de datos», p. 57 y p. 59), pero no que deban borrarse.' },
        { type: 'callout', tone: 'error', title: 'Error frecuente', text: 'Ejecutar `drop_duplicates(subset=["customerID"])` sin comprobar que las filas sean idénticas. Si difieren en el estado de contrato o en el cargo, se descarta una versión sin saber cuál era la vigente.' },
        { type: 'callout', tone: 'warning', title: 'Límite', text: 'Que dos filas sean idénticas prueba que son copias solo si la unidad de análisis admite una fila por cliente. En una tabla de eventos, dos filas iguales pueden ser dos eventos reales.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Distingue C09 de C05 en el conjunto sintético y explica por qué no deben tratarse igual.', answer: 'Ambos tienen `TotalCharges` vacío, pero C09 tiene antigüedad 0: es un cliente nuevo que todavía no acumula cargos, así que el vacío tiene una explicación. C05 tiene antigüedad 8 y debería tener un total acumulado, por lo que su vacío es un posible error de origen. Aplicar la misma regla (eliminar o imputar) ignora esa diferencia y sesga el análisis.' },
        { type: 'question', prompt: '`crudo.duplicated(subset=["customerID"])` y `crudo.duplicated()` dan 1 en ambos casos. ¿Significa que son equivalentes?', answer: 'No. Coinciden en estos datos porque las dos filas de C03 son idénticas. `duplicated()` compara todas las columnas; con `subset` compara solo las indicadas. Si un mismo `customerID` tuviera valores distintos en otras columnas, `subset` lo marcaría como repetido aunque no sea una copia exacta, y eliminar una de las filas descartaría información. Primero se revisa qué se repite y luego se decide.' },
        { type: 'references', items: [{ label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 41, p. 57–58 y p. 62 (faltantes y duplicados como defectos), p. 59 (atípicos) y p. 70 (en el contexto de datos maestros; se usa aquí como principio general)' }, { label: 'Documentación oficial de Pandas: DataFrame.duplicated', href: 'https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.duplicated.html' }, { label: 'Documentación oficial de Pandas: Trabajo con datos faltantes', href: 'https://pandas.pydata.org/docs/user_guide/missing_data.html' }] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 10 */
  'tipos-estandarizacion': {
    kind: 'academic',
    context: 'La estandarización mínima unifica tipo, formato, nomenclatura y codificación para que el mismo hecho se escriba de una sola forma. No es la estandarización estadística de la Clase 03.',
    concepts: ['estandarizacion-datos', 'tipo-fisico-semantico', 'validacion-esquema', 'regla-semantica', 'metadatos', 'estandar-datos'],
    guide: { section: '10. Tipos, formatos y categorías: estandarización mínima' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Qué significa estandarizar aquí' },
        { type: 'p', text: 'La fuente define la **estandarización** como el establecimiento de reglas y formatos comunes para que la interpretación sea uniforme: fechas en ISO 8601, unidades homogéneas, nomenclatura de columnas y catálogos de valores («Adquisición, gestión y gobernanza de datos», p. 59 y glosario, p. 94). El libro muestra, por ejemplo, fechas en varios formatos convertidas a un único formato («Adquisición, gestión y gobernanza de datos», p. 67). En esta clase se trabaja solo el **mínimo**: tipos, espacios, mayúsculas y categorías.' },
        { type: 'callout', tone: 'warning', title: 'Palabras que se confunden', text: '«Normalización» tiene varios sentidos en el libro (relacional, unificación de valores, escalado) y «estandarización» en aprendizaje automático suele significar restar la media y dividir por la desviación típica (puntuación z). Aquí significa formato, unidad, nomenclatura y codificación. La normalización y estandarización formales se estudian en la Clase 03.' },
        { type: 'table', caption: 'Operaciones mínimas y su instrucción en Pandas', headers: ['Problema', 'Ejemplo en el conjunto', 'Instrucción'], rows: [
          ['Espacios sobrantes', '`"male "`, `" 89.10"`', '`str.strip()`'],
          ['Mayúsculas distintas', '`"Female"`, `"female"`', '`str.lower()`'],
          ['Variantes del mismo significado', '`"F"`, `"month to month"`', '`replace({...})` con un diccionario acordado'],
          ['Texto que representa un número', '`"29.85"`', '`pd.to_numeric(..., errors="coerce")`'],
          ['Valor no convertible', '`"abc"`', 'Queda `NaN` y se informa']
        ] },
        { type: 'code', language: 'python', source: `# Requiere el DataFrame \`crudo\` definido en «Del dato crudo al dato utilizable».
for col in ["gender", "Contract", "Churn"]:
    print(col, "->", sorted(crudo[col].dropna().unique().tolist()))

c = crudo.copy()
texto = ["gender", "Contract", "MonthlyCharges", "TotalCharges", "Churn"]
for col in texto:
    c[col] = c[col].str.strip()                       # espacios sobrantes
c["gender"] = c["gender"].str.lower().replace({"f": "female"})
c["Contract"] = c["Contract"].str.lower().replace({"month to month": "month-to-month"})
c["Churn"] = c["Churn"].str.lower()
c["MonthlyCharges"] = pd.to_numeric(c["MonthlyCharges"], errors="coerce")
c["TotalCharges"] = pd.to_numeric(c["TotalCharges"], errors="coerce")

print()
for col in ["gender", "Contract", "Churn"]:
    print(col, "->", sorted(c[col].dropna().unique().tolist()))
print(c[["MonthlyCharges", "TotalCharges"]].dtypes.to_string())
print("MonthlyCharges sin valor:", int(c["MonthlyCharges"].isna().sum()), "| TotalCharges sin valor:", int(c["TotalCharges"].isna().sum()))`, output: `gender -> ['F', 'Female', 'Male', 'female', 'male ']
Contract -> ['Month-to-month', 'Month-to-month ', 'One year', 'Two year', 'month to month', 'month-to-month']
Churn -> ['No', 'Yes', 'no']

gender -> ['female', 'male']
Contract -> ['month-to-month', 'one year', 'two year']
Churn -> ['no', 'yes']
MonthlyCharges    float64
TotalCharges      float64
MonthlyCharges sin valor: 1 | TotalCharges sin valor: 2`, explanation: 'Las categorías pasan de 5 a 2 valores en `gender`, de 6 a 3 en `Contract` y de 3 a 2 en `Churn`. El orden importa: primero `strip` para quitar espacios y después `lower` y `replace`, porque `"male "` no coincidiría con ninguna clave. `to_numeric` con `errors="coerce"` convierte lo no convertible en `NaN`: `MonthlyCharges` queda con 1 valor sin número («abc») y `TotalCharges` con 2 (las cadenas vacías). Pandas admite un espacio inicial en `" 89.10"` y lo convierte sin problema; en cambio `" "` no es un número.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Decisiones que acompañan a la conversión' },
        { type: 'list', items: [
          '**El diccionario de equivalencias es una decisión:** asumir que `"F"` significa `"female"` o que `"month to month"` equivale a `"month-to-month"` debe quedar escrito y, idealmente, acordado con el responsable del dato. En una organización ese acuerdo es un estándar de datos.',
          '**`errors="coerce"` oculta problemas si no se mide:** compara los `NaN` antes y después de convertir. Si el número crece, cada nuevo `NaN` corresponde a un valor que no se pudo interpretar y debe revisarse.',
          '**No todo texto es una categoría:** `customerID` es un identificador; ponerlo en minúsculas podría romper el vínculo con otros sistemas.'
        ] },
        { type: 'p', text: 'El resultado es una tabla más coherente, no una tabla más correcta. La estandarización garantiza que `"Yes"`, `"yes"` y `"YES"` se cuenten juntos, pero no dice si la etiqueta es verdadera. Para el cálculo de una tasa de abandono ese paso es indispensable: con las etiquetas sin unificar, filtrar `Churn == "No"` habría contado 5 clientes en lugar de los 6 que realmente tienen esa categoría.' },
        { type: 'callout', tone: 'error', title: 'Error frecuente', text: 'Convertir a número con `errors="coerce"` y seguir adelante sin contar los `NaN` resultantes. Los valores no convertibles desaparecen del análisis sin dejar rastro.' },
        { type: 'callout', tone: 'tip', title: 'Criterio de aplicación', text: 'Antes de aplicar un diccionario de reemplazos, lista los valores distintos de la columna. Todo valor que no tenga reglas debe quedar a la vista y no mezclado al azar con los demás.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Una persona aplica `str.lower().replace({"month to month": "month-to-month"})` sobre `Contract` y luego `str.strip()`. ¿Por qué podría fallar y cuál es el orden correcto?', answer: 'Porque `"Month-to-month "` conserva un espacio al final y los reemplazos se comparan con el texto exacto: el valor con espacio no coincidiría con la clave del diccionario. El orden correcto es quitar espacios con `strip`, luego unificar mayúsculas con `lower` y por último aplicar `replace` con las equivalencias acordadas; así cada variante llega a la comparación en su forma más simple.' },
        { type: 'question', prompt: 'Al convertir `TotalCharges` con `errors="coerce"` aparecen 2 `NaN`. ¿Qué debes hacer antes de dar por buena la conversión?', answer: 'Comprobar que esos 2 valores eran realmente no numéricos (aquí, una cadena vacía y un espacio) y no valores válidos mal formateados, por ejemplo con separador decimal distinto. Se compara el número de `NaN` antes y después, se inspeccionan las filas afectadas y se decide cómo tratarlas. Si el número de `NaN` creciera más de lo esperado habría que revisar el formato de origen.' },
        { type: 'references', items: [{ label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 59 y p. 94 (estandarización), p. 58 (normalización de valores) y p. 67 (Figura 15, formato de fechas)' }, { label: 'Wickham, H. (2014). Tidy Data. Journal of Statistical Software, 59(10)' }, { label: 'Documentación oficial de Pandas: pandas.to_numeric', href: 'https://pandas.pydata.org/docs/reference/api/pandas.to_numeric.html' }] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 11 */
  'bitacora-impacto': {
    kind: 'academic',
    context: 'Una transformación que no queda registrada no se puede auditar ni repetir. Esta diapositiva muestra qué debe contener el registro de transformaciones y cómo medir el impacto de cada paso.',
    concepts: ['registro-transformaciones', 'trazabilidad', 'linaje', 'metadatos', 'transformacion-datos', 'calidad-datos'],
    guide: { section: '11. Registro de transformaciones e impacto' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Qué cambió, por qué y con qué impacto' },
        { type: 'p', text: 'La fuente institucional señala que las reglas de negocio aplicadas durante la transformación deben **documentarse y versionarse** para que sea posible rastrearlas, ya que afectan la precisión, la integridad y la consistencia del dato («Adquisición, gestión y gobernanza de datos», p. 66–67). También ubica entre los procedimientos de datos las actividades de limpieza y transformación («Adquisición, gestión y gobernanza de datos», p. 44). El **registro de transformaciones** es la evidencia que permite responder tres preguntas: qué cambió, por qué y con qué impacto.' },
        { type: 'table', caption: 'Campos mínimos de un registro', headers: ['Campo', 'Pregunta que contesta', 'Ejemplo'], rows: [
          ['Paso y columna', '¿Qué se tocó?', '`to_numeric` sobre `MonthlyCharges`'],
          ['Regla', '¿Qué se aplicó?', 'No convertible pasa a `NaN`'],
          ['Motivo', '¿Por qué?', 'Un texto no puede promediarse'],
          ['Celdas o filas afectadas', '¿Cuánto cambió?', '1 celda («abc»)'],
          ['Indicador antes y después', '¿Con qué impacto?', 'Filas 10 a 9; tasa de churn 40,0 % a 33,3 %'],
          ['Confirmación y versión', '¿Quién lo validó y con qué versión de la regla?', 'Pendiente del Data Steward; regla v1']
        ] },
        { type: 'code', language: 'python', source: `# Requiere el DataFrame \`crudo\` definido en «Del dato crudo al dato utilizable».
pasos = []

def foto(nombre, df):
    pasos.append({
        "paso": nombre,
        "filas": len(df),
        "churn_%": round(df["Churn"].str.strip().str.lower().eq("yes").mean() * 100, 1),
        "celdas_NaN": int(df.isna().sum().sum()),
    })

d = crudo.copy()
foto("0. crudo", d)

for col in ["gender", "Contract", "MonthlyCharges", "TotalCharges", "Churn"]:
    d[col] = d[col].str.strip()
d["gender"] = d["gender"].str.lower().replace({"f": "female"})
d["Contract"] = d["Contract"].str.lower().replace({"month to month": "month-to-month"})
d["Churn"] = d["Churn"].str.lower()
foto("1. espacios y categorías", d)

d["MonthlyCharges"] = pd.to_numeric(d["MonthlyCharges"], errors="coerce")
d["TotalCharges"] = pd.to_numeric(d["TotalCharges"], errors="coerce")
d["tenure"] = d["tenure"].where(d["tenure"] >= 0)
foto("2. tipos y rangos", d)

d = d.drop_duplicates()
foto("3. duplicados exactos", d)

print(pd.DataFrame(pasos).to_string(index=False))`, output: `                    paso  filas  churn_%  celdas_NaN
                0. crudo     10     40.0           1
1. espacios y categorías     10     40.0           1
       2. tipos y rangos     10     40.0           5
   3. duplicados exactos      9     33.3           5`, explanation: 'La función `foto` toma una instantánea de tres indicadores después de cada grupo de pasos: filas, tasa de churn (comparando `"yes"` ya unificado) y total de celdas `NaN`. Los pasos 1 y 2 no cambian la tasa (40,0 %): unificar etiquetas y tipos no altera cuántos clientes abandonaron aquí. El paso 2 eleva las celdas `NaN` de 1 a 5, porque la conversión y la validación de rango hicieron visibles problemas que antes estaban ocultos como texto o valores negativos. Solo el paso 3 cambia filas (10 a 9) y tasa (40,0 % a 33,3 %).' }
      ],
      aplicacion: [
        { type: 'h', text: 'Leer el registro con criterio' },
        { type: 'p', text: 'El registro anterior enseña que **más celdas `NaN` no significa peor calidad**: significa que el problema pasó de estar oculto a estar explícito. También enseña que la única fuente de cambio en la tasa de churn fue eliminar la copia de C03, que se contaba dos veces: de 4 abandonos en 10 filas se pasó a 3 en 9. Esa cifra se puede explicar y recalcular; una tasa que cambia sin explicación es una señal de alarma.' },
        { type: 'list', items: [
          '**Ejemplo de entrada bien escrita:** «Paso: marcar `tenure` negativo como `NaN`. Columna: `tenure`. Celdas: 1 (C07). Motivo: la antigüedad no puede ser negativa y la corrección a 3 sería una suposición. Impacto: el promedio de `tenure` deja de incluir el -3. Pendiente: confirmar con el Data Steward».',
          '**Ejemplo mal escrito:** «Se limpiaron los datos». No dice qué, cuántos ni por qué.'
        ] },
        { type: 'callout', tone: 'error', title: 'Error frecuente', text: 'Reconstruir el registro de memoria al final del trabajo. El registro se escribe a medida que se transforma, porque después ya no se recuerdan las alternativas descartadas.' },
        { type: 'callout', tone: 'warning', title: 'Límite', text: 'Este registro manual sirve para un notebook o una actividad. En organizaciones grandes el linaje se apoya en herramientas, pero sin reglas escritas y responsables esas herramientas solo registran qué ocurrió, no por qué.' },
        { type: 'callout', tone: 'tip', title: 'Relación con la Actividad 1.1', text: 'La rúbrica de limpieza pide justificar qué se limpió y cuál es el impacto (Ruta S1, p. 5). Un registro con antes y después aporta esa justificación; no sustituye tu propio análisis del conjunto real.' }
      ],
      repaso: [
        { type: 'question', prompt: 'En el registro, la tasa de churn no cambia hasta el paso 3. ¿Qué indica eso sobre los pasos 1 y 2?', answer: 'Indica que unificar espacios, mayúsculas y tipos no modificó cuántos clientes abandonaron en este conjunto; esos pasos cambiaron la forma de los datos, no la población. Solo la eliminación de la copia exacta de C03 alteró el numerador (de 4 a 3) y el denominador (de 10 a 9), y por eso la tasa pasó de 40,0 % a 33,3 %. El registro permite atribuir el cambio a una causa concreta.' },
        { type: 'question', prompt: 'Las celdas `NaN` pasaron de 1 a 5 tras convertir tipos y validar rangos. ¿Es un empeoramiento de la calidad?', answer: 'No necesariamente. Los 4 valores nuevos (dos cadenas vacías, el texto «abc» y el `tenure` negativo) ya eran problemáticos, pero estaban disfrazados como texto o como números válidos. La conversión los hizo visibles. Interpretar este aumento como deterioro confunde la visibilidad del defecto con su creación; lo adecuado es documentar cada caso y decidir su tratamiento.' },
        { type: 'references', items: [{ label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 66–67 (reglas de transformación documentadas y versionadas) y p. 44 (procedimientos)' }, { label: 'Ruta S1, p. 5 (rúbrica de limpieza y estandarización)' }, { label: 'Documentación oficial de Pandas: Comparación con SQL', href: 'https://pandas.pydata.org/docs/getting_started/comparison/comparison_with_sql.html' }] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 12 */
  'descanso': {
    kind: 'administrative',
    context: 'Pausa de diez minutos para descansar y dejar listo el entorno antes del laboratorio de transformación y consultas.',
    concepts: [],
    guide: { section: '13. Laboratorio: del dato crudo al dato ajustado' },
    sections: {
      fundamentos: [
        { type: 'p', text: 'La pausa separa la parte conceptual de la sesión (procesamiento, ETL y ELT, y criterios de limpieza) de la parte práctica. Además de descansar, sirve para **preparar el entorno**: abrir el Notebook de transformación y consultas en Google Colab, comprobar que puedes ejecutar una celda y, si vas a usar el CSV de Telco Customer Churn, tenerlo descargado. Si no puedes acceder temporalmente a Colab o al archivo, el laboratorio de la presentación usa datos sintéticos y puedes continuar con ellos.' },
        { type: 'list', items: [
          '**Qué repasar durante la pausa:** por qué un faltante no se elimina automáticamente (C05 frente a C09), por qué la tasa de churn pasó de 40,0 % a 33,3 % y qué diferencia hay entre ETL y ELT según dónde se transforma.',
          '**Contadores:** la diapositiva tiene su propio contador de 10:00 con Iniciar descanso y Reiniciar. El contador de presentación sigue corriendo porque el descanso forma parte de los 90 minutos planificados; el del tema es independiente.',
          '**Antes de volver:** tener a mano el notebook y la definición de las columnas que usarás en el laboratorio.'
        ] }
      ],
      aplicacion: [],
      repaso: []
    }
  },

  /* ------------------------------------------------------------------ 13 */
  'laboratorio-transformacion': {
    kind: 'academic',
    context: 'El laboratorio interactivo de la presentación aplica paso a paso las operaciones de limpieza sobre una copia de un conjunto sintético con defectos, y muestra indicadores antes y después junto con el registro de operaciones.',
    concepts: ['limpieza-datos', 'estandarizacion-datos', 'registro-transformaciones', 'valores-faltantes', 'duplicados', 'imputacion', 'tipo-fisico-semantico'],
    guide: { section: '13. Laboratorio: del dato crudo al dato ajustado' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Qué hace el laboratorio' },
        { type: 'p', text: 'El laboratorio trabaja sobre una **copia** de un conjunto sintético de 10 filas inspirado en Telco Customer Churn (datos ficticios; no son cifras del CSV real). Cada operación se aplica por separado y el laboratorio muestra qué cambió, un registro de operaciones y los indicadores antes y después. Sus límites: las decisiones dependen del propósito, el conjunto es pequeño y no sustituye el trabajo con el CSV real de la Actividad 1.1.' },
        { type: 'table', caption: 'Defectos del conjunto y operación asociada', headers: ['Defecto', 'Dónde', 'Operación', 'Decisión'], rows: [
          ['Espacios sobrantes', '`gender`, `Contract`, `MonthlyCharges`, `TotalCharges`', '`str.strip`', 'Aplicar: no pierde información'],
          ['Categorías inconsistentes', '`gender`, `Contract`, `Churn`', '`str.lower` y `replace`', 'Aplicar con un diccionario acordado'],
          ['Cadena vacía', '`TotalCharges` (C05, C09)', '`replace("", NA)`, `isna`', 'Hacer explícito el faltante'],
          ['Tipo incorrecto y valor no convertible', '`MonthlyCharges` («abc»)', '`pd.to_numeric(errors="coerce")`', 'Queda `NaN`; no se inventa'],
          ['Valor inválido', '`tenure` de C07 (-3)', 'Comparación de rango', 'Marcar; no corregir por suposición'],
          ['Faltante explicable', '`TotalCharges` de C09 con `tenure` 0', '`fillna`/`mask` condicional', '0.0 provisional, a confirmar con el Data Steward'],
          ['Duplicado exacto', 'C03', '`duplicated`, `drop_duplicates`', 'Conservar una copia y registrar']
        ] },
        { type: 'p', text: 'El orden de las operaciones tiene lógica: primero se quitan espacios (para que las comparaciones sean exactas), luego se unifican categorías y tipos, después se tratan faltantes e inválidos y por último se buscan duplicados. Buscarlos al final permite detectar copias que solo se diferenciaban por espacios o mayúsculas; en este conjunto la única copia es idéntica desde el inicio.' },
        { type: 'code', language: 'python', source: `import pandas as pd
crudo = pd.DataFrame({
    "customerID": ["C01", "C02", "C03", "C03", "C04", "C05", "C06", "C07", "C08", "C09"],
    "gender": ["Female", "male ", "Male", "Male", "F", "Female", "female", "Male", None, "Male"],
    "Contract": ["Month-to-month", "One year", "month-to-month", "month-to-month", "Two year", "Month-to-month ", "One year", "Two year", "Month-to-month", "month to month"],
    "tenure": [1, 34, 2, 2, 45, 8, 22, -3, 10, 0],
    "MonthlyCharges": ["29.85", "56.95", "53.85", "53.85", "42.30", "70.70", " 89.10", "99.65", "abc", "20.25"],
    "TotalCharges": ["29.85", "1889.5", "108.15", "108.15", "1840.75", "", "1949.4", "820.5", "301.9", " "],
    "Churn": ["No", "No", "Yes", "Yes", "No", "Yes", "no", "No", "Yes", "No"],
})

texto = ["gender", "Contract", "MonthlyCharges", "TotalCharges", "Churn"]
bitacora = []

def registrar(paso, columna, celdas, motivo):
    bitacora.append({"paso": paso, "columna": columna, "celdas": celdas, "motivo": motivo})

aj = crudo.copy()                                   # el crudo no se modifica

# 1. Espacios sobrantes: str.strip
for col in texto:
    nuevo = aj[col].str.strip()
    n = int((aj[col].notna() & (nuevo != aj[col])).sum())
    aj[col] = nuevo
    if n:
        registrar("strip", col, n, "espacios al inicio o al final")

# 2. Categorías: minúsculas y un solo código por significado
antes = aj[["gender", "Contract", "Churn"]].copy()
aj["gender"] = aj["gender"].str.lower().replace({"f": "female"})
aj["Contract"] = aj["Contract"].str.lower().replace({"month to month": "month-to-month"})
aj["Churn"] = aj["Churn"].str.lower()
for col in ["gender", "Contract", "Churn"]:
    n = int((antes[col].notna() & (antes[col] != aj[col])).sum())
    registrar("categorías", col, n, "unificar mayúsculas y variantes")

# 3. Vacíos como faltante explícito y conversión de tipo
aj["TotalCharges"] = aj["TotalCharges"].replace("", pd.NA)
registrar("vacío a NA", "TotalCharges", int(aj["TotalCharges"].isna().sum()), "cadena vacía no es un número")
for col in ["MonthlyCharges", "TotalCharges"]:
    antes_na = int(aj[col].isna().sum())
    aj[col] = pd.to_numeric(aj[col], errors="coerce")
    registrar("to_numeric", col, int(aj[col].isna().sum()) - antes_na, "no convertible: queda NaN, no se inventa")

# 4. Valor inválido: se marca, no se corrige por suposición
invalido = aj["tenure"] < 0
aj["tenure"] = aj["tenure"].where(~invalido)
registrar("rango", "tenure", int(invalido.sum()), "antigüedad negativa: se marca NaN")

# 5. Faltante explicable: cliente nuevo (tenure 0) sin cargos acumulados
nuevo = aj["TotalCharges"].isna() & (aj["tenure"] == 0)
aj["TotalCharges"] = aj["TotalCharges"].mask(nuevo, 0.0)
registrar("fillna condicional", "TotalCharges", int(nuevo.sum()), "tenure 0: 0.0 hasta confirmar con el Data Steward")

# 6. Duplicados exactos
n_dup = int(aj.duplicated().sum())
aj = aj.drop_duplicates()
registrar("drop_duplicates", "(fila)", n_dup, "copia exacta de C03")

print(pd.DataFrame(bitacora).to_string(index=False))`, output: `              paso        columna  celdas                                            motivo
             strip         gender       1                     espacios al inicio o al final
             strip       Contract       1                     espacios al inicio o al final
             strip MonthlyCharges       1                     espacios al inicio o al final
             strip   TotalCharges       1                     espacios al inicio o al final
        categorías         gender       7                   unificar mayúsculas y variantes
        categorías       Contract       8                   unificar mayúsculas y variantes
        categorías          Churn       9                   unificar mayúsculas y variantes
        vacío a NA   TotalCharges       2                      cadena vacía no es un número
        to_numeric MonthlyCharges       1          no convertible: queda NaN, no se inventa
        to_numeric   TotalCharges       0          no convertible: queda NaN, no se inventa
             rango         tenure       1                 antigüedad negativa: se marca NaN
fillna condicional   TotalCharges       1 tenure 0: 0.0 hasta confirmar con el Data Steward
   drop_duplicates         (fila)       1                               copia exacta de C03`, explanation: 'Cada paso mide cuántas celdas modificó y las guarda en `bitacora`. La tabla muestra: 4 celdas con espacios, 7, 8 y 9 celdas cambiadas por unificación de categorías (este criterio cuenta cualquier cambio de texto, incluidos los de solo mayúsculas, y por eso sus totales no son comparables con el recuento de «celdas modificadas» de la simulación del laboratorio, que usa otro criterio), 2 cadenas vacías convertidas a faltante explícito, 1 valor no convertible en `MonthlyCharges`, 1 antigüedad negativa marcada, 1 total provisional de 0.0 para C09 y 1 fila repetida eliminada. `TotalCharges` de C05 permanece sin valor a propósito.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Indicadores antes y después' },
        { type: 'code', language: 'python', source: `# Continúa del bloque anterior: \`crudo\` y \`aj\` ya existen.
crudo_num = pd.to_numeric(crudo["MonthlyCharges"], errors="coerce")
tabla = pd.DataFrame({
    "indicador": ["filas", "duplicados exactos", "valores distintos en gender",
                  "valores distintos en Contract", "valores distintos en Churn",
                  "tasa de churn (%)", "promedio de tenure", "promedio de MonthlyCharges"],
    "antes": pd.Series([len(crudo), int(crudo.duplicated().sum()), crudo["gender"].nunique(),
              crudo["Contract"].nunique(), crudo["Churn"].nunique(),
              round(crudo["Churn"].eq("Yes").mean() * 100, 1), round(crudo["tenure"].mean(), 2),
              round(crudo_num.mean(), 2)], dtype=object),
    "después": pd.Series([len(aj), int(aj.duplicated().sum()), aj["gender"].nunique(),
                aj["Contract"].nunique(), aj["Churn"].nunique(),
                round(aj["Churn"].eq("yes").mean() * 100, 1), round(aj["tenure"].mean(), 2),
                round(aj["MonthlyCharges"].mean(), 2)], dtype=object),
})
print(tabla.to_string(index=False))
print()
print("celdas sin valor (después):", aj.isna().sum()[lambda s: s > 0].to_dict())`, output: `                    indicador  antes después
                        filas     10       9
           duplicados exactos      1       0
  valores distintos en gender      5       2
valores distintos en Contract      6       3
   valores distintos en Churn      3       2
            tasa de churn (%)   40.0    33.3
           promedio de tenure   12.1   15.25
   promedio de MonthlyCharges  57.39   57.83

celdas sin valor (después): {'gender': 1, 'tenure': 1, 'MonthlyCharges': 1, 'TotalCharges': 1}`, explanation: 'El bloque se ejecuta a continuación del anterior. Los «antes» se calculan sobre `crudo`: la tasa de churn usa `eq("Yes")` y el promedio de `MonthlyCharges` se obtiene convirtiendo con `to_numeric`. Los «después» salen de `aj`. Las categorías se reducen (5 a 2, 6 a 3, 3 a 2), los duplicados pasan de 1 a 0 y quedan 4 celdas sin valor, todas intencionales: `gender` de C08, `tenure` de C07, `MonthlyCharges` de C08 y `TotalCharges` de C05.' },
        { type: 'list', items: [
          '**Tasa de churn 40,0 % a 33,3 %:** pasa de 4 abandonos en 10 filas a 3 en 9. El cambio proviene de eliminar la copia de C03, no de que los clientes sean distintos.',
          '**Promedio de `tenure` 12,1 a 15,25:** de 121 sobre 10 filas a 122 sobre 8 valores; salen la copia de C03 y el valor -3, y el denominador se reduce.',
          '**Promedio de `MonthlyCharges` 57,39 a 57,83:** pequeño cambio por quitar la copia de C03 (53,85); el «abc» queda fuera en ambos cálculos.'
        ] },
        { type: 'callout', tone: 'error', title: 'Error frecuente: eliminar para limpiar', text: 'Quitar automáticamente C05, C07 y C08 por tener faltantes o valores inválidos. Se perdería población, se alterarían las tasas y se ocultaría el motivo. Un faltante, un duplicado o un atípico solo se elimina cuando se entiende su contexto y la decisión queda registrada.' },
        { type: 'callout', tone: 'warning', title: 'Alternativa justificada a `fillna`', text: 'Rellenar C09 con 0.0 es un supuesto razonable por ser cliente nuevo, pero sigue siendo un supuesto; la alternativa es dejar `NaN` y marcar el caso. Para C05 no hay fundamento y por eso queda sin valor.' },
        { type: 'p', text: 'Con tu propio conjunto de la Actividad 1.1, el procedimiento es el mismo, pero los hallazgos, las decisiones y su justificación deben salir de tu análisis; esta ampliación no los resuelve.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Tras la limpieza, la tasa de churn pasó de 40,0 % a 33,3 %. Explica con numerador y denominador qué cambió y por qué no significa que el abandono real haya bajado.', answer: 'Antes había 4 abandonos de 10 filas; después, 3 de 9. El cambio se debe a que la fila repetida de C03 (que abandonó) se contaba dos veces. El abandono real no cambió: lo que se corrigió fue una duplicación en el registro. Interpretar la baja como mejora de negocio sería confundir una corrección de datos con un cambio en el fenómeno.' },
        { type: 'question', prompt: 'El laboratorio deja `TotalCharges` de C05 como `NaN` pero asigna 0.0 a C09. ¿Con qué criterio se justifica la diferencia?', answer: 'C09 tiene antigüedad 0: es un cliente nuevo y es coherente que no haya acumulado cargos, por lo que 0.0 es una convención explicable, aun provisional hasta que el Data Steward la confirme. C05 tiene antigüedad 8 y debería tener un total; no hay regla que justifique un valor, y rellenar con la media inventaría uno. Se deja el faltante visible y se registra para consulta.' },
        { type: 'question', prompt: '¿Por qué conviene buscar duplicados al final y no al principio de la limpieza?', answer: 'Porque filas que solo difieren por espacios o mayúsculas se vuelven idénticas tras la estandarización y solo entonces `duplicated()` las detecta. Si se buscaran al inicio se pasarían por alto copias que sí eran la misma observación. En este conjunto la copia de C03 era idéntica desde el principio, pero el orden es una buena práctica general.' },
        { type: 'references', items: [{ label: 'Ruta S1, p. 3 (pasos de limpieza y estandarización de la Actividad 1.1) y p. 5 (rúbrica)' }, { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 21–22 (limpieza), p. 66–67 (transformación documentada) y p. 70 (inferencias arbitrarias; en el contexto de datos maestros; se usa aquí como principio general)' }, { label: 'Documentación oficial de Pandas: Trabajo con datos faltantes', href: 'https://pandas.pydata.org/docs/user_guide/missing_data.html' }, { label: 'Documentación oficial de Pandas: DataFrame.duplicated', href: 'https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.duplicated.html' }] }
      ]
    }
  }

} });

/* Clase 02 · ampliaciones de las diapositivas 14 a 29 (consultas, gobernanza, roles, actividad, cierre y contingencias). Contrato: docs/fases/02/contratos.md §2.3 */
/* Datos sintéticos y ficticios: ni el conjunto de clientes ni la institución de educación superior corresponden a datos reales. */
AcademicRegistry.define('02', { expansions: {

  'consultas-recuperacion': {
    kind: 'academic',
    context: 'Una consulta recupera del conjunto ajustado solo lo necesario para responder una pregunta. Esta diapositiva descompone la consulta en cuatro operaciones (seleccionar, filtrar, ordenar, agrupar y medir) y fija primero la limpieza que se aplicó antes de consultar.',
    concepts: ['consulta-descriptiva', 'consulta-sql', 'estadistica-descriptiva', 'valores-faltantes', 'segmentacion'],
    guide: { section: '14–16. Consultas y análisis descriptivo' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Recuperar es una etapa de la gestión de datos' },
        { type: 'p', text: 'El libro «Adquisición, gestión y gobernanza de datos» sitúa la recuperación junto al almacenamiento y el procesamiento: consultar, filtrar y acceder a los datos es lo que permite localizarlos y reutilizarlos («Adquisición, gestión y gobernanza de datos», p. 24 y p. 33). De los tres métodos de recuperación que menciona (consulta, minería de datos y aprendizaje automático, p. 33–34), esta clase usa solo el primero, en su forma descriptiva: un lenguaje como SQL sirve para seleccionar, filtrar y agrupar (p. 34), y el ejemplo con Pandas del libro calcula un promedio sobre un subconjunto (p. 36–37). La minería y el aprendizaje automático quedan fuera de la sesión.' },
        { type: 'table', caption: 'Las cuatro operaciones básicas de una consulta descriptiva', headers: ['Operación', 'Pregunta que responde', 'Pandas', 'SQL'], rows: [
          ['Selección de columnas', '¿Qué atributos necesito?', 'df[["a", "b"]]', 'SELECT a, b'],
          ['Filtrado de filas', '¿Qué filas forman la población de la pregunta?', 'df[df["a"] == v]', 'WHERE a = v'],
          ['Ordenamiento', '¿En qué orden leo el resultado?', 'df.sort_values("a")', 'ORDER BY a'],
          ['Agrupación y agregación', '¿Qué medida calculo por segmento?', 'df.groupby("a").agg(...)', 'GROUP BY a con COUNT, SUM, AVG']
        ] },
        { type: 'flow', caption: 'Anatomía de una pregunta descriptiva', steps: ['Pregunta precisa', 'Filtro (qué filas)', 'Grupo (qué segmentos)', 'Medida (qué cifra)', 'Interpretación con denominador'] },
        { type: 'p', text: 'SQL se escribe empezando por SELECT, pero el motor evalúa primero la tabla de origen, luego el filtro WHERE, después la agrupación y al final la selección y el orden. Entender esa secuencia explica por qué un filtro modifica el denominador de todas las cifras posteriores y por qué un alias definido en SELECT no puede usarse en WHERE.' },
        { type: 'h', text: 'Antes de consultar: la limpieza que produjo el conjunto ajustado' },
        { type: 'p', text: 'Las cifras de las tres diapositivas de consultas salen de un conjunto sintético de diez filas crudas, parecido en estructura a Telco Customer Churn pero inventado para esta clase. Una consulta solo es comparable si todos parten del mismo conjunto ajustado, por eso la limpieza se declara de forma explícita y se aplica sobre una copia.' },
        { type: 'list', items: [
          '**Texto:** se eliminan espacios iniciales y finales; `gender` se normaliza a Female o Male (la letra F pasa a Female); `Contract` a Month-to-month, One year o Two year; `Churn` a Yes o No.',
          '**Numéricos:** `MonthlyCharges` y `TotalCharges` se convierten con `to_numeric(errors="coerce")`; los textos vacíos o no numéricos pasan a NaN y no se imputan, con una única excepción por regla de negocio documentada (siguiente punto).',
          '**Regla de negocio:** un `TotalCharges` en blanco con `tenure` igual a 0 (C09, cliente nuevo sin facturación acumulada) se fija en 0; el de C05 (`tenure` 8) queda NaN y no se imputa.',
          '**Duplicado:** se elimina el duplicado exacto de C03 (la fila repetida idéntica).',
          '**Valor inválido:** un `tenure` negativo no es una antigüedad posible; se marca como NaN, pero la fila no se borra.',
          '**Faltantes que se conservan:** `gender` de C08, `MonthlyCharges` de C08 (valor «abc») y `TotalCharges` de C05 quedan como NaN y se documentan.'
        ] },
        { type: 'table', caption: 'Conjunto ajustado (9 filas, datos sintéticos)', headers: ['customerID', 'gender', 'Contract', 'tenure', 'MonthlyCharges', 'TotalCharges', 'Churn'], rows: [
          ['C01', 'Female', 'Month-to-month', '1', '29.85', '29.85', 'No'],
          ['C02', 'Male', 'One year', '34', '56.95', '1889.50', 'No'],
          ['C03', 'Male', 'Month-to-month', '2', '53.85', '108.15', 'Yes'],
          ['C04', 'Female', 'Two year', '45', '42.30', '1840.75', 'No'],
          ['C05', 'Female', 'Month-to-month', '8', '70.70', 'NaN', 'Yes'],
          ['C06', 'Female', 'One year', '22', '89.10', '1949.40', 'No'],
          ['C07', 'Male', 'Two year', 'NaN', '99.65', '820.50', 'No'],
          ['C08', 'NaN', 'Month-to-month', '10', 'NaN', '301.90', 'Yes'],
          ['C09', 'Male', 'Month-to-month', '0', '20.25', '0.00', 'No']
        ] },
        { type: 'code', language: 'python', source: `import pandas as pd
import numpy as np

crudo = pd.DataFrame({
    "customerID": ["C01", "C02", "C03", "C03", "C04", "C05", "C06", "C07", "C08", "C09"],
    "gender": ["Female", "male ", "Male", "Male", "F", "Female", "female", "Male", None, "Male"],
    "Contract": ["Month-to-month", "One year", "month-to-month", "month-to-month", "Two year", "Month-to-month ", "One year", "Two year", "Month-to-month", "month to month"],
    "tenure": [1, 34, 2, 2, 45, 8, 22, -3, 10, 0],
    "MonthlyCharges": ["29.85", "56.95", "53.85", "53.85", "42.30", "70.70", " 89.10", "99.65", "abc", "20.25"],
    "TotalCharges": ["29.85", "1889.5", "108.15", "108.15", "1840.75", "", "1949.4", "820.5", "301.9", " "],
    "Churn": ["No", "No", "Yes", "Yes", "No", "Yes", "no", "No", "Yes", "No"],
})

ajustado = crudo.drop_duplicates().copy()                      # duplicado exacto de C03
for col in ["gender", "Contract", "Churn"]:
    ajustado[col] = ajustado[col].str.strip().str.lower()
ajustado["gender"] = ajustado["gender"].replace({"f": "Female", "female": "Female", "male": "Male"})
ajustado["Contract"] = (ajustado["Contract"].str.replace(" ", "-")
    .replace({"month-to-month": "Month-to-month", "one-year": "One year", "two-year": "Two year"}))
ajustado["Churn"] = ajustado["Churn"].str.capitalize()
for col in ["MonthlyCharges", "TotalCharges"]:
    ajustado[col] = pd.to_numeric(ajustado[col].str.strip(), errors="coerce")
# regla de negocio documentada: cliente nuevo (tenure 0) sin facturación acumulada
ajustado.loc[(ajustado["tenure"] == 0) & ajustado["TotalCharges"].isna(), "TotalCharges"] = 0.0
ajustado.loc[ajustado["tenure"] < 0, "tenure"] = np.nan        # inválido: se marca, no se borra
ajustado = ajustado.reset_index(drop=True)

print(len(crudo), "->", len(ajustado))
print(ajustado.isna().sum().to_dict())`, output: `10 -> 9
{'customerID': 0, 'gender': 1, 'Contract': 0, 'tenure': 1, 'MonthlyCharges': 1, 'TotalCharges': 1, 'Churn': 0}`, explanation: '`drop_duplicates()` elimina solo filas idénticas en todas las columnas; las dos filas de C03 lo son, por lo que el conjunto pasa de 10 a 9 filas. El texto se pasa a minúsculas y se reasigna con un diccionario para que las variantes «male », «Male» y «F» converjan en una sola categoría; en `Contract`, el espacio interno de «month to month» se convierte en guion antes del mapeo. `to_numeric(errors="coerce")` transforma lo que no es número («abc», cadena vacía) en NaN en lugar de detener el proceso, y `tenure` negativo se reemplaza por NaN para no mantener una antigüedad imposible. La línea con `tenure == 0` aplica la regla de negocio documentada: sin facturación acumulada un cliente nuevo tiene total 0, mientras que C05 (antigüedad 8) no admite esa deducción y queda NaN. El conteo final de faltantes (1 en `gender`, `tenure`, `MonthlyCharges` y `TotalCharges`) es la evidencia de lo que quedó pendiente.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Cuatro consultas sobre el conjunto ajustado' },
        { type: 'p', text: 'Las dos primeras operaciones definen qué atributos y qué filas intervienen. La tercera cambia el orden de lectura, y la cuarta calcula una medida por segmento. En cada caso el resultado debe leerse junto con el número de filas que lo originó.' },
        { type: 'code', language: 'python', source: `# ajustado ya existe: es el resultado de la limpieza anterior
# 1) Selección de columnas (SELECT)
vista = ajustado[["customerID", "Contract", "tenure", "Churn"]]
print(vista.head(4).to_string(index=False))

# 2) Filtrado de filas (WHERE)
mensual = ajustado[ajustado["Contract"] == "Month-to-month"]
print(mensual[["customerID", "tenure", "MonthlyCharges", "Churn"]].to_string(index=False))

# 3) Filtro compuesto: contrato mensual Y abandono
mensual_abandono = ajustado[(ajustado["Contract"] == "Month-to-month") & (ajustado["Churn"] == "Yes")]
print(mensual_abandono["customerID"].tolist())`, output: `customerID       Contract  tenure Churn
       C01 Month-to-month     1.0    No
       C02       One year    34.0    No
       C03 Month-to-month     2.0   Yes
       C04       Two year    45.0    No
customerID  tenure  MonthlyCharges Churn
       C01     1.0           29.85    No
       C03     2.0           53.85   Yes
       C05     8.0           70.70   Yes
       C08    10.0             NaN   Yes
       C09     0.0           20.25    No
['C03', 'C05', 'C08']`, explanation: 'La doble indexación `ajustado[[...]]` devuelve solo las columnas pedidas, equivalente a SELECT. La condición booleana `ajustado["Contract"] == "Month-to-month"` crea una máscara de verdadero o falso por fila, y indexar con ella conserva las filas verdaderas (WHERE). En el filtro compuesto cada condición va entre paréntesis y se une con `&` (y lógico), no con `and`. Observa que C08 permanece en el resultado aunque su cargo mensual sea NaN: filtrar por contrato no elimina filas por tener faltantes en otras columnas. El resultado responde que 5 clientes tienen contrato mensual y que 3 de ellos abandonaron.' },
        { type: 'code', language: 'python', source: `# 4) Ordenamiento (ORDER BY): los NaN quedan al final
orden = ajustado.sort_values("MonthlyCharges", ascending=False)
print(orden[["customerID", "MonthlyCharges", "Churn"]].to_string(index=False))

# 5) Agrupación y agregación (GROUP BY)
resumen = (ajustado.groupby("Contract")
    .agg(clientes=("customerID", "count"),
         abandonos=("Churn", lambda s: (s == "Yes").sum()),
         tasa=("Churn", lambda s: (s == "Yes").mean()),
         cargo_prom=("MonthlyCharges", "mean"),
         con_cargo=("MonthlyCharges", "count"))
    .round(3))
print(resumen)`, output: `customerID  MonthlyCharges Churn
       C07           99.65    No
       C06           89.10    No
       C05           70.70   Yes
       C02           56.95    No
       C03           53.85   Yes
       C04           42.30    No
       C01           29.85    No
       C09           20.25    No
       C08             NaN   Yes
                clientes  abandonos  tasa  cargo_prom  con_cargo
Contract
Month-to-month         5          3   0.6      43.662          4
One year               2          0   0.0      73.025          2
Two year               2          0   0.0      70.975          2`, explanation: '`sort_values` ordena de mayor a menor y deja los NaN al final por omisión. `groupby("Contract").agg(...)` construye una fila por contrato; `count` cuenta valores presentes de la columna (no filas), por lo que `con_cargo` muestra que el promedio del contrato mensual se calculó con 4 cargos y no con 5 clientes. La tasa es la media de una condición booleana: abandonos entre clientes del grupo. Para el contrato mensual, 3 de 5 es 0,6 (60 %); para los otros dos contratos, 0 de 2.' },
        { type: 'code', language: 'sql', source: `SELECT Contract,
       COUNT(*) AS clientes,
       SUM(CASE WHEN Churn = 'Yes' THEN 1 ELSE 0 END) AS abandonos,
       ROUND(1.0 * SUM(CASE WHEN Churn = 'Yes' THEN 1 ELSE 0 END) / COUNT(*), 3) AS tasa,
       ROUND(AVG(MonthlyCharges), 3) AS cargo_prom,
       COUNT(MonthlyCharges) AS con_cargo
FROM clientes
GROUP BY Contract
ORDER BY Contract;`, output: `Contract        clientes  abandonos  tasa  cargo_prom  con_cargo
Month-to-month  5         3          0.6   43.663      4
One year        2         0          0.0   73.025      2
Two year        2         0          0.0   70.975      2`, explanation: 'Es la misma consulta de agrupación escrita en SQL; se comprobó en SQLite sobre la tabla `clientes` con las 9 filas ajustadas. `COUNT(*)` cuenta filas del grupo; `COUNT(MonthlyCharges)` y `AVG` ignoran los valores nulos, igual que `count` y `mean` en Pandas. Multiplicar por 1.0 evita la división entera. Una diferencia menor: el promedio exacto del contrato mensual es 43,6625 y SQLite redondea a 43,663 mientras que Pandas imprime 43,662; es una convención de redondeo, no una diferencia en los datos.' },
        { type: 'list', items: [
          '**Ventaja:** cada operación es verificable por separado; si el filtro devuelve 5 filas y la agrupación suma 5 clientes en el contrato mensual, el resultado es coherente.',
          '**Limitación:** con 9 filas ficticias las cifras ilustran el procedimiento, no estiman ningún fenómeno; en la práctica los tamaños se leen junto con cada tasa.',
          '**Dependencia del motor:** la posición de los nulos al ordenar varía entre sistemas; conviene declararla (por ejemplo `NULLS LAST` donde exista) en lugar de suponerla.'
        ] },
        { type: 'callout', tone: 'error', title: 'Error frecuente: consultar antes de limpiar', text: 'Sobre el crudo, comparar `Contract == "Month-to-month"` por igualdad exacta devuelve solo 2 de las 6 filas que en realidad son contrato mensual (C01 y C08), porque las demás tienen minúsculas, espacios o guiones distintos. La consulta no falla: responde en silencio otra pregunta.' },
        { type: 'callout', tone: 'tip', title: 'Criterio de aplicación', text: 'Escribe cada consulta en una frase antes de codificarla: «de los clientes con contrato mensual, ¿qué proporción abandonó?». Si la frase no nombra la población (filtro), el segmento (grupo) y la cifra (medida), la consulta todavía no está formulada.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Un compañero consulta el conjunto crudo con igualdad exacta sobre `Contract` y concluye que solo hay 2 clientes con contrato mensual. ¿Qué ocurrió y cómo se corrige?', answer: 'La igualdad exacta distingue mayúsculas, espacios y guiones, así que variantes como «month-to-month», «Month-to-month » (con espacio) y «month to month» no coinciden. En el ajustado, tras strip, minúsculas y mapeo de categorías, el filtro devuelve 5 clientes (C01, C03, C05, C08 y C09). La corrección es limpiar primero y documentar la regla; no cambiar la consulta ni ampliarla con comodines hasta que coincida.' },
        { type: 'question', prompt: 'En el resultado agrupado, el contrato mensual muestra 5 clientes pero `con_cargo` vale 4. ¿Qué significa y qué consecuencia tiene para el promedio del cargo?', answer: 'Significa que una de las cinco filas (C08) tiene el cargo mensual ausente como NaN, porque «abc» no era convertible a número y no se imputó. El promedio de 43,66 se calculó con 4 valores; no es el promedio de los 5 clientes. Debe informarse junto con ese denominador y, si la decisión depende del cargo, conviene averiguar el valor real con el responsable de la fuente en lugar de rellenarlo.' },
        { type: 'references', items: [{ label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 24, p. 33–34 y p. 36–37 (recuperación, consulta y ejemplo con Pandas)' }, { label: 'Ruta S1, p. 3 y p. 5–6 (consultas y análisis descriptivo en la Actividad 1.1)' }, { label: 'Documentación oficial de Pandas: Comparison with SQL' }, { label: 'Guía de repaso y apoyo, 14–16. Consultas y análisis descriptivo' }] }
      ]
    }
  },

  'simulacion-consultas': {
    kind: 'academic',
    context: 'La simulación permite construir una consulta eligiendo filtro, grupo y medida, y ver su equivalente en SQL y Pandas junto con el denominador de cada cifra. Esta ampliación explica el patrón general, qué verificar y qué límites tiene el ejercicio.',
    concepts: ['consulta-descriptiva', 'consulta-sql', 'segmentacion', 'cardinalidad', 'estadistica-descriptiva'],
    guide: { section: '14–16. Consultas y análisis descriptivo' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Tres decisiones y un denominador' },
        { type: 'p', text: 'Toda consulta descriptiva de esta clase se arma con tres decisiones: el **filtro** que delimita la población, el **grupo** que la divide en segmentos y la **medida** que se calcula en cada segmento (un conteo, una tasa o un promedio). Hay una cuarta decisión que casi nunca se escribe pero siempre existe: el **denominador**, es decir, cuántas filas o cuántos valores presentes sostienen la cifra. La simulación hace visible esa cuarta decisión mostrando junto al resultado cuántas filas entraron.' },
        { type: 'table', caption: 'Patrones de pregunta (no corresponden a las consultas que debes formular en la actividad)', headers: ['Patrón', 'Filtro', 'Grupo', 'Medida'], rows: [
          ['Tamaño de segmentos', 'Ninguno', 'Variable categórica', 'Conteo de filas'],
          ['Tasa por segmento', 'Ninguno', 'Variable categórica', 'Proporción de filas que cumplen una condición'],
          ['Valor típico por segmento', 'Opcional', 'Variable categórica', 'Promedio de una variable numérica'],
          ['Comparación dentro de un subconjunto', 'Condición sobre otra variable', 'Variable categórica', 'Tasa o promedio'],
          ['Posiciones extremas', 'Opcional', 'Ninguno', 'Ordenar y tomar los primeros registros']
        ] },
        { type: 'flow', caption: 'Orden lógico en que el motor evalúa una consulta', steps: ['Tabla de origen', 'Filtro de filas', 'Grupos', 'Medidas por grupo', 'Orden y presentación'] },
        { type: 'h', text: 'Qué simula y qué no' },
        { type: 'p', text: 'La simulación trabaja con una tabla sintética pequeña y un dialecto de consulta simplificado: no ejecuta SQL real ni mide el rendimiento de un motor. Sirve para entrenar la formulación y la lectura de resultados; no reemplaza ejecutar tus propias consultas sobre el conjunto de la actividad ni sustituye validar el resultado con las filas de origen.' },
        { type: 'p', text: 'Los valores de esta ampliación se pueden recalcular con el conjunto ajustado de la diapositiva anterior. Si tu resultado difiere, revisa primero que partas de la misma limpieza (9 filas, duplicado exacto eliminado, `tenure` negativo en NaN) antes de sospechar de la consulta.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Una función que obliga a mostrar el denominador' },
        { type: 'code', language: 'python', source: `import sqlite3

# Ejemplo de sintaxis e interpretación sobre el conjunto sintético: la actividad
# exige que formules tus propias consultas sobre tu conjunto.
def consulta(df, filtro=None, grupo=None):
    """Patrón general: filtrar, agrupar y medir con numerador y denominador."""
    base = df.query(filtro) if filtro else df
    if grupo is None:
        base = base.assign(todos="todos")
        grupo = "todos"
    return (base.groupby(grupo)
        .agg(n=("customerID", "count"),
             abandonos=("Churn", lambda s: (s == "Yes").sum()))
        .assign(tasa=lambda t: (t["abandonos"] / t["n"]).round(3)))

print(consulta(ajustado, grupo="Contract"))
print(consulta(ajustado, filtro="tenure <= 12", grupo="Contract"))

# Comprobación en SQL real (SQLite en memoria) sobre la misma tabla
con = sqlite3.connect(":memory:")
ajustado.to_sql("clientes", con, index=False)
sql = """SELECT Contract, COUNT(*) AS n,
       SUM(CASE WHEN Churn = 'Yes' THEN 1 ELSE 0 END) AS abandonos
FROM clientes
WHERE tenure <= 12
GROUP BY Contract"""
print(pd.read_sql(sql, con))`, output: `                n  abandonos  tasa
Contract
Month-to-month  5          3   0.6
One year        2          0   0.0
Two year        2          0   0.0
                n  abandonos  tasa
Contract
Month-to-month  5          3   0.6
         Contract  n  abandonos
0  Month-to-month  5          3`, explanation: 'La función encapsula el patrón: `query` aplica el filtro, `groupby` forma los segmentos y `agg` entrega siempre `n` (denominador) y `abandonos` (numerador); la tasa se deriva de ambos y nunca se presenta sola. La primera llamada no filtra y reproduce la agrupación de la diapositiva anterior. La segunda filtra por antigüedad de 12 meses o menos: la fila con `tenure` NaN (C07) no cumple la condición, y las demás filas con antigüedad baja son todas de contrato mensual, por lo que los otros dos contratos desaparecen del resultado. El bloque SQL confirma el mismo resultado con `WHERE tenure <= 12`, donde NULL tampoco satisface la comparación.' },
        { type: 'code', language: 'python', source: `# Consultar el crudo sin limpiar cambia la respuesta
crudo_mensual = crudo[crudo["Contract"] == "Month-to-month"]
print("filas con igualdad exacta en el crudo:", len(crudo_mensual))
print("filas en el ajustado:", (ajustado["Contract"] == "Month-to-month").sum())`, output: `filas con igualdad exacta en el crudo: 2
filas en el ajustado: 5`, explanation: 'El crudo tiene 10 filas y 6 de ellas son de contrato mensual con alguna variante de escritura (incluida la fila duplicada de C03); la igualdad exacta solo reconoce 2. El ajustado, ya normalizado y sin el duplicado, devuelve 5 clientes distintos. La consulta es idéntica en ambos casos; lo que cambia es la calidad del conjunto sobre el que se ejecuta.' },
        { type: 'h', text: 'Experimentos con la simulación' },
        { type: 'list', items: [
          '**Cambia solo el grupo.** Agrupa por contrato y luego por otra variable categórica; la suma de `n` debe seguir siendo el total de filas del filtro. Si no suma, hay filas con la categoría ausente que el motor excluyó.',
          '**Cambia solo el filtro.** Añade una condición y observa que numerador y denominador se mueven a la vez; una tasa no puede interpretarse sin recordar que la población cambió.',
          '**Compara una tasa de 0,0 con una ausencia.** En el resultado filtrado, One year y Two year no aparecen: no tienen tasa cero, no tienen filas. Una tasa cero exige al menos una fila en el denominador.',
          '**Verifica con un conteo manual.** Cuenta a mano las filas de un segmento pequeño y compáralas con `n`; es la prueba más barata contra errores de filtro.'
        ] },
        { type: 'callout', tone: 'error', title: 'Error frecuente: leer la ausencia de un grupo como cero', text: 'Un `GROUP BY` solo produce grupos con al menos una fila que pasó el filtro. Si un segmento no aparece, la consulta no dice que su tasa sea 0 %, dice que no hay datos para él bajo ese filtro.' },
        { type: 'callout', tone: 'tip', title: 'Criterio de aplicación', text: 'Después de cada consulta suma la columna `n` y compárala con las filas que esperabas tras el filtro. Una discrepancia señala filas perdidas por faltantes, filtros mal escritos o categorías sin normalizar.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Al filtrar por `tenure <= 12` y agrupar por contrato, solo aparece el contrato mensual. ¿Se puede afirmar que los contratos de uno y dos años tienen cero abandonos en ese filtro?', answer: 'No. Esos contratos no tienen filas con antigüedad de 12 meses o menos en este conjunto (sus antigüedades registradas son 34, 22 y 45 meses, y una está ausente), de modo que el grupo no existe en el resultado. Cero abandonos requeriría filas en el denominador sin abandono; aquí lo que falta es población. Además, la fila con antigüedad ausente quedó fuera por el filtro y su efecto debe declararse.' },
        { type: 'question', prompt: 'La función `consulta` devuelve siempre `n` y `abandonos` antes de calcular la tasa. ¿Qué error evita esta decisión de diseño?', answer: 'Evita presentar una proporción sin su soporte. Una tasa de 0,6 puede provenir de 3 de 5 o de 600 de 1.000, y la confianza que merece cada caso es distinta. Mostrar numerador y denominador permite detectar muestras pequeñas, filtros que cambiaron la población y filas excluidas por faltantes; ninguna de esas situaciones se ve en el porcentaje aislado.' },
        { type: 'references', items: [{ label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 34 y p. 94 (consulta con SQL y glosario de Data Retrieval)' }, { label: 'Ruta S1, p. 3 y p. 5–6 (cantidad y nivel de las consultas en la Actividad 1.1)' }, { label: 'Documentación oficial de Pandas: Comparison with SQL' }, { label: 'Guía de repaso y apoyo, 14–16. Consultas y análisis descriptivo' }] }
      ]
    }
  },

  'interpretar-resultados': {
    kind: 'academic',
    context: 'Una cifra no es una conclusión. Esta ampliación enseña a leer un resultado con su numerador y su denominador, a distinguir conteos de tasas y de participaciones, y a declarar qué población quedó fuera y qué no puede afirmarse.',
    concepts: ['consulta-descriptiva', 'segmentacion', 'estadistica-descriptiva', 'valores-faltantes', 'evidencia'],
    guide: { section: '14–16. Consultas y análisis descriptivo' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Interpretar es acotar lo que la cifra permite decir' },
        { type: 'p', text: 'Interpretar un resultado consiste en traducirlo a una afirmación con población, denominador y alcance explícitos. El libro advierte, al tratar la agregación, que mezclar poblaciones o períodos introduce sesgo y que los criterios de agrupación deben ser claros y trazables («Adquisición, gestión y gobernanza de datos», p. 65–66); aquí ese aviso se aplica a la lectura descriptiva. La rúbrica de la actividad espera consultas bien formuladas, resultados coherentes e interpretación; su nivel más alto pide además comparaciones, segmentaciones o hallazgos (Ruta S1, p. 5–6).' },
        { type: 'formula', expression: 'tasa del segmento = observaciones que cumplen la condición ÷ observaciones del segmento', explanation: 'En el conjunto ajustado, la tasa de abandono del contrato mensual es 3 ÷ 5 = 0,6 (60 %): el numerador son los 3 clientes con Churn igual a Yes y el denominador los 5 clientes de ese contrato. La tasa global es 3 ÷ 9 = 0,333 (33,3 %).' },
        { type: 'table', caption: 'Cuatro cifras que parecen la misma pregunta y no lo son', headers: ['Cifra', 'Numerador', 'Denominador', 'Lectura correcta'], rows: [
          ['Conteo', 'Clientes con contrato mensual que abandonaron (3)', 'No aplica', 'Cuántos casos hay; no permite comparar segmentos de distinto tamaño'],
          ['Tasa dentro del segmento', 'Abandonos del contrato mensual (3)', 'Clientes del contrato mensual (5)', 'Riesgo observado dentro de ese segmento: 60 %'],
          ['Participación en el total', 'Abandonos del contrato mensual (3)', 'Todos los abandonos (3)', 'Qué parte de los abandonos aporta el segmento: 100 %'],
          ['Promedio', 'Suma de cargos presentes', 'Cargos presentes (no filas)', 'Valor típico entre los registros con dato']
        ] },
        { type: 'list', items: [
          '**¿Qué cuenta el numerador y qué cuenta el denominador?** Nómbralos con palabras antes de calcular.',
          '**¿Qué filas quedaron fuera?** Faltantes, filtros y valores inválidos reducen el denominador de forma silenciosa.',
          '**¿Cuántas observaciones hay?** Con pocas, una diferencia grande puede deberse al azar de pocos casos.',
          '**¿Qué otra variable podría explicar la diferencia?** Dos segmentos rara vez difieren en una sola cosa.',
          '**¿Qué decisión cambiaría el resultado?** Si ninguna, la cifra es informativa pero no accionable.'
        ] }
      ],
      aplicacion: [
        { type: 'h', text: 'Leer las cifras del conjunto ajustado' },
        { type: 'code', language: 'python', source: `total = len(ajustado)
abandonos = (ajustado["Churn"] == "Yes").sum()
print("tasa global:", abandonos, "/", total, "=", round(abandonos / total, 3))

mensual = ajustado[ajustado["Contract"] == "Month-to-month"]
print("tasa en contrato mensual:", (mensual["Churn"] == "Yes").sum(), "/", len(mensual))
print("participación de los abandonos:", (mensual["Churn"] == "Yes").sum(), "/", abandonos)

# Promedio: el denominador son los valores presentes, no las filas
col = ajustado["MonthlyCharges"]
print("cargo promedio:", round(col.mean(), 2), "con", col.count(), "de", len(col), "filas")
print(ajustado.groupby("Churn")["MonthlyCharges"].agg(["count", "mean"]).round(2))

# Segmentación por antigüedad: la fila con tenure NaN queda fuera
tramo = pd.cut(ajustado["tenure"], bins=[-0.1, 12, 100], labels=["0-12", "13+"])
seg = ajustado.assign(tramo=tramo).groupby("tramo", observed=True)["Churn"].agg(
    n="count", abandonos=lambda s: (s == "Yes").sum())
print(seg)
print("sin tramo (tenure NaN):", tramo.isna().sum())`, output: `tasa global: 3 / 9 = 0.333
tasa en contrato mensual: 3 / 5
participación de los abandonos: 3 / 3
cargo promedio: 57.83 con 8 de 9 filas
       count   mean
Churn
No         6  56.35
Yes        2  62.28
       n  abandonos
tramo
0-12   5          3
13+    3          0
sin tramo (tenure NaN): 1`, explanation: 'Las tres primeras líneas muestran que un mismo 3 puede ser numerador de una tasa (3 de 5) o de una participación (3 de 3) según el denominador elegido. `col.count()` devuelve los valores presentes (8), distinto de `len(col)` (9): el promedio de 57,83 resume 8 clientes. Al separar por abandono, el promedio de quienes abandonaron (62,28) descansa en solo 2 cargos, porque C08 no tiene cargo. `pd.cut` crea dos tramos de antigüedad; la fila de C07, con antigüedad NaN, no cae en ningún tramo y por eso 5 + 3 suman 8 y no 9. Nota: la segmentación 0–12 / 13 o más es una decisión declarada de esta ampliación; difiere de los tramos 0–11 / 12–35 / 36 o más que usan la simulación, la guía y el notebook, y cambiar los cortes puede cambiar la lectura.' },
        { type: 'table', caption: 'De la cifra a la afirmación acotada (datos sintéticos)', headers: ['Cifra', 'Afirmación defendible', 'Lo que no se puede afirmar'], rows: [
          ['Tasa global 3/9 = 33,3 %', 'En estas 9 filas, uno de cada tres clientes abandonó.', 'Que esa sea la tasa de la empresa o de otra población.'],
          ['Contrato mensual 3/5 = 60 %; otros 0/4', 'Los abandonos observados se concentran en el contrato mensual.', 'Que el tipo de contrato cause el abandono.'],
          ['Cargo promedio con abandono 62,28 (n = 2) frente a 56,35 (n = 6)', 'Entre los registros con cargo, los dos que abandonaron tienen un promedio algo mayor.', 'Que los cargos altos expliquen el abandono; con dos valores la diferencia no es concluyente.'],
          ['Antigüedad 0–12 meses: 3/5; 13 o más: 0/3', 'Los abandonos observados ocurren en clientes de antigüedad baja.', 'Una comparación que incluya al cliente sin antigüedad válida (C07), excluido por el dato faltante.']
        ] },
        { type: 'p', text: 'Contrato y antigüedad aparecen mezclados en estos datos: los cinco clientes de contrato mensual tienen antigüedad entre 0 y 10 meses, mientras que los de contratos de uno y dos años con antigüedad registrada superan los 20. Cuando dos variables se mueven juntas, una tasa por contrato y una tasa por antigüedad describen en parte el mismo grupo de clientes; no se pueden sumar como si fueran hallazgos independientes. Una comparación más fina exigiría cruzar ambas variables, con tan pocas filas que dejaría celdas de uno o dos casos.' },
        { type: 'callout', tone: 'error', title: 'Error frecuente: comparar conteos de segmentos de distinto tamaño', text: 'Decir que el contrato mensual «tiene más abandonos» porque aporta 3 casos y los demás 0 ignora que también tiene más clientes (5 frente a 2 y 2). Una comparación entre segmentos usa tasas, y las tasas se acompañan de su denominador.' },
        { type: 'callout', tone: 'warning', title: 'Alcance de los datos', text: 'Las cifras de esta clase pertenecen a un conjunto sintético de nueve filas. No describen Telco Customer Churn ni ninguna empresa real, y no deben copiarse a un informe propio; en tu trabajo, cada cifra se recalcula con tu conjunto y se interpreta con su propio denominador.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Se informa que los clientes que abandonaron pagan en promedio 62,28 frente a 56,35 de quienes se quedaron. ¿Qué información falta para juzgar esa diferencia?', answer: 'Faltan los denominadores y el contexto: el promedio de quienes abandonaron se calculó con 2 cargos y el de quienes se quedaron con 6, porque a C08 le falta el cargo. Con tan pocos casos, un solo valor cambia el promedio. También faltan la dispersión de cada grupo y la explicación de por qué falta el cargo de un cliente que abandonó, pues podría ser un patrón del sistema de origen y no un azar.' },
        { type: 'question', prompt: 'Un informe dice «el 100 % de los abandonos son de contrato mensual». Otro dice «el 60 % de los clientes de contrato mensual abandonan». ¿Son contradictorios?', answer: 'No, responden preguntas distintas con el mismo numerador de 3. La primera es una participación (3 de 3 abandonos) y la segunda una tasa dentro del segmento (3 de 5 clientes). Las dos pueden ser ciertas a la vez; el error sería usar la primera como si midiera el riesgo del segmento o la segunda como si dijera cuánto aporta al total de abandonos.' },
        { type: 'question', prompt: 'La segmentación por antigüedad suma 8 clientes pero el conjunto tiene 9. ¿Dónde está la fila que falta y qué debe hacerse con ella en el informe?', answer: 'Es C07, cuya antigüedad era negativa (inválida) y se marcó como NaN al limpiar; `pd.cut` deja sin tramo los NaN. No se elimina del conjunto, porque sigue siendo un cliente válido en otras consultas, pero el informe debe declarar que esta comparación usa 8 de 9 filas y por qué, de modo que nadie interprete los tramos como una partición completa.' },
        { type: 'references', items: [{ label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 65–66 (agregación y sesgo al mezclar poblaciones) y p. 94 (glosario)' }, { label: 'Ruta S1, p. 5–6 (rúbrica de consultas y análisis descriptivo)' }, { label: 'Guía de repaso y apoyo, 14–16. Consultas y análisis descriptivo' }] }
      ]
    }
  },

  'gobernanza-concepto': {
    kind: 'academic',
    context: 'La gobernanza define quién decide sobre los datos, con qué reglas y quién responde por ellas. Esta diapositiva fija la definición institucional, sus tres niveles y la diferencia con la gestión, la calidad y la transformación técnica, usando una institución de educación superior ficticia.',
    concepts: ['gobernanza-datos', 'gestion-datos', 'calidad-datos', 'transformacion-datos', 'trazabilidad'],
    guide: { section: '17–18. Gobernanza de datos: concepto, pilares y marcos' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Definición y tres niveles' },
        { type: 'p', text: 'El libro «Adquisición, gestión y gobernanza de datos» entiende la gobernanza como el sistema de políticas y prácticas que orienta cómo se usa la información, dentro de un marco ético y estratégico; los datos deben ser confiables y estar mantenidos, no solo cumplir la ley («Adquisición, gestión y gobernanza de datos», p. 40). El glosario la resume como el conjunto de políticas, roles, estándares y procesos para una gestión segura, ética y consistente (p. 95). El mismo apartado describe tres niveles que conviene distinguir.' },
        { type: 'table', caption: 'Tres niveles de la gobernanza («Adquisición, gestión y gobernanza de datos», p. 40)', headers: ['Nivel', 'Pregunta que plantea', 'Ejemplo en la institución ficticia'], rows: [
          ['Propiedades de los datos', '¿Qué características se espera que tengan los datos?', 'El estado de matrícula toma valores de un catálogo único'],
          ['Responsabilidad', '¿Quién decide, quién gestiona y quién audita?', 'Una persona nombrada autoriza el acceso a notas; otra coordina su corrección'],
          ['Transparencia', '¿Se pueden ver, rastrear y entender los procesos?', 'Cada cifra de deserción indica de qué corte y de qué reglas proviene']
        ] },
        { type: 'h', text: 'Cuatro palabras que no son sinónimos' },
        { type: 'table', caption: 'Transformación, calidad, gestión y gobernanza', headers: ['Concepto', 'Pregunta central', 'Quién decide', 'Ejemplo'], rows: [
          ['Transformación técnica', '¿Cómo convierto el dato crudo en uno utilizable?', 'Quien construye el proceso, aplicando reglas ya definidas', 'Pasar fechas dd/mm/aaaa a AAAA-MM-DD'],
          ['Calidad de datos', '¿Es adecuado para el propósito y cómo se mide?', 'Se define según el propósito (Clase 03 la formaliza)', 'Revisar cuántos códigos de estudiante se repiten'],
          ['Gestión de datos', '¿Cómo se almacenan, recuperan y procesan?', 'Equipos operativos y técnicos («Adquisición, gestión y gobernanza de datos», p. 22–25)', 'Guardar el extracto del periodo y consultarlo'],
          ['Gobernanza', '¿Quién decide, con qué reglas y quién responde?', 'El propietario del dato y la estructura organizacional', 'Definir quién autoriza que Bienestar vea notas']
        ] },
        { type: 'p', text: 'El libro afirma que calidad y gobernanza no son lo mismo, aunque deben trabajar juntas («Adquisición, gestión y gobernanza de datos», p. 41). Una transformación puede ejecutarse sin gobernanza, pero entonces queda sin justificación ni repetibilidad; la gobernanza, por su parte, no corrige datos: fija reglas y responsables para que las correcciones sean consistentes. Una nota terminológica evita confusiones al leer la fuente: el numeral 1.6 del libro se titula «Gestión de Datos», pero su contenido es de gobernanza (p. 40); en esta clase «gestión» designa almacenar, recuperar y procesar, y «gobernanza» designa las reglas y responsabilidades.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Escenario: una institución con datos dispersos (ficticia)' },
        { type: 'p', text: 'Una institución de educación superior ficticia quiere anticipar la deserción estudiantil. Admisiones, Registro académico y Bienestar guardan información de los mismos estudiantes con códigos, fechas y categorías distintas, y nadie ha escrito quién puede cruzar esos datos. Un analista decide construir el modelo con lo que encuentra. Los problemas del caso pertenecen a ejes distintos y requieren respuestas distintas.' },
        { type: 'table', caption: 'Clasificar el problema antes de proponer la solución', headers: ['Situación observada', 'Eje', 'Respuesta adecuada'], rows: [
          ['El analista unifica las fechas a AAAA-MM-DD en su copia', 'Transformación técnica', 'Útil, pero la regla solo vive en su copia; debe registrarse para que sea repetible'],
          ['Se cuenta qué proporción de códigos de estudiante está repetida', 'Calidad de datos', 'Medir y decidir si el nivel es aceptable para el propósito (la medición formal llega en la Clase 03)'],
          ['Nadie sabe quién autoriza que Bienestar comparta datos con analítica', 'Gobernanza', 'Política de acceso y uso con una persona responsable de decidir'],
          ['Cada oficina entiende «estudiante activo» de forma distinta', 'Gobernanza', 'Estándar de datos con un glosario compartido que alguien aprueba y mantiene']
        ] },
        { type: 'list', items: [
          '**Ventaja de gobernar antes de escalar:** las reglas se escriben una vez y los analistas dejan de reinterpretarlas en cada proyecto.',
          '**Limitación:** un documento de gobernanza sin responsables nombrados ni revisión no cambia la práctica; es un enunciado de intención.',
          '**Costo:** gobernar exige tiempo de personas que conocen el dato, por lo que conviene empezar con los atributos que más decisiones sostienen.'
        ] },
        { type: 'callout', tone: 'error', title: 'Error frecuente: creer que limpiar es gobernar', text: 'Limpiar corrige datos concretos; gobernar decide qué significa correcto, quién lo aprueba y cómo se repite. Una institución puede limpiar todos los meses y volver a sufrir los mismos defectos si ninguna regla ni responsable se modificó.' },
        { type: 'callout', tone: 'tip', title: 'Prueba de la pregunta «¿quién responde?»', text: 'Ante cualquier regla o decisión sobre datos, pregunta quién la aprobó y a quién se acude si falla. Si la respuesta es «nadie en particular», falta gobernanza aunque existan documentos.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Un equipo afirma: «ya tenemos gobernanza, porque limpiamos los datos cada semana». ¿Qué responderías usando la distinción de la clase?', answer: 'Limpiar es una transformación técnica: corrige defectos puntuales. La gobernanza define las reglas que dicen qué es correcto, las políticas de acceso y los responsables que aprueban y responden. Limpiar cada semana sin regla aprobada ni propietario conduce a correcciones inconsistentes entre equipos y a defectos que reaparecen; es un síntoma de falta de gobernanza, no una prueba de su existencia.' },
        { type: 'question', prompt: '¿Qué tres niveles distingue el libro «Adquisición, gestión y gobernanza de datos» dentro de la gobernanza y a cuál pertenece la pregunta «¿quién autoriza el acceso?»?', answer: 'Los niveles son las propiedades de los datos, la responsabilidad y la transparencia («Adquisición, gestión y gobernanza de datos», p. 40). La pregunta pertenece al nivel de responsabilidad, que identifica quién decide, quién gestiona y quién audita. Las propiedades describen cómo deben ser los datos, y la transparencia exige que los procesos sean visibles y rastreables; ninguno de los dos responde por sí solo quién tiene la autoridad de decidir.' },
        { type: 'references', items: [{ label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 11, p. 40–41 y p. 95 (gobernanza: definición, niveles y glosario)' }, { label: 'Khatri, V. y Brown, C. V. (2010). Designing data governance. Communications of the ACM, 53(1), 148–152 (complemento de literatura externa)' }, { label: 'Guía de repaso y apoyo, 17–18. Gobernanza de datos: concepto, pilares y marcos' }] }
      ]
    }
  },

  'pilares-marcos': {
    kind: 'academic',
    context: 'Ampliación complementaria: la gobernanza se apoya en tres componentes (calidad, metadatos y seguridad) y se organiza con marcos que van desde principios generales hasta implementaciones tecnológicas. Se explica cómo ubicar una necesidad en su pilar y qué aporta un marco sin convertirlo en receta.',
    concepts: ['marco-gobernanza', 'principios-fair', 'metadatos', 'calidad-datos', 'seguridad-datos'],
    guide: { section: '17–18. Gobernanza de datos: concepto, pilares y marcos' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Tres componentes de un marco de gobernanza' },
        { type: 'p', text: 'El libro «Adquisición, gestión y gobernanza de datos» presenta un marco de gobernanza con tres componentes clave («Adquisición, gestión y gobernanza de datos», p. 41): la calidad de datos, la gestión de metadatos y la seguridad. Los componentes no compiten: la calidad necesita metadatos que expliquen qué significa cada campo, y la seguridad necesita saber qué datos son sensibles, quién los usa y para qué.' },
        { type: 'table', caption: 'Componentes de un marco de gobernanza', headers: ['Componente', 'Qué aporta', 'Ejemplo en la institución ficticia', 'Dónde se profundiza'], rows: [
          ['Calidad de datos', 'Métricas como porcentaje de duplicados o de nulos y mejora continua', 'Seguir cuántos registros de matrícula incumplen el formato', 'Clase 03 (dimensiones e indicadores)'],
          ['Metadatos', 'Origen, significado, estructura y reglas de uso; base de la trazabilidad y la reutilización', 'Un diccionario que explica qué es «promedio acumulado» y quién lo calcula', 'Clase 01 (concepto) y esta clase (estándares)'],
          ['Seguridad', 'Control de accesos y prevención de pérdida o manipulación', 'Solo el equipo de permanencia ve notas por estudiante', 'Diapositivas 20 y 28 de esta clase']
        ] },
        { type: 'h', text: 'Marcos en tres niveles' },
        { type: 'p', text: 'La Tabla 4 del libro ordena los marcos en tres niveles («Adquisición, gestión y gobernanza de datos», p. 42): el normativo o de principios (por ejemplo, los principios FAIR y las normas ISO 8000 de calidad e ISO 11179 de metadatos), el metodológico u organizacional (marcos de gobernanza de analítica y modelos de madurez) y el tecnológico u operativo (marcos de las plataformas en la nube que integran calidad y gobernanza). Un marco es una guía para decidir; no es un producto que se compra ni un requisito que el libro imponga.' },
        { type: 'p', text: 'Los principios FAIR proponen que los datos sean localizables, accesibles, interoperables y reutilizables (Wilkinson et al., 2016; «Adquisición, gestión y gobernanza de datos», p. 22 y p. 42–43). Se aplican a una institución así: localizable es poder encontrar el conjunto por un identificador y una descripción; accesible, saber bajo qué condiciones se obtiene; interoperable, usar formatos y códigos compartidos; reutilizable, documentar procedencia y licencia o condiciones de uso.' },
        { type: 'callout', tone: 'info', title: 'Ampliación de literatura externa', text: 'El libro «Adquisición, gestión y gobernanza de datos» no cita DAMA-DMBOK ni otros marcos de la industria. Khatri y Brown (2010) proponen organizar las decisiones de gobernanza en cinco dominios (principios, calidad, metadatos, acceso y ciclo de vida del dato), y DAMA International (2017, cap. 3) trata el gobierno de datos como función que coordina esas decisiones. Son lecturas complementarias, no requisitos del curso.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Ubicar una necesidad en su componente' },
        { type: 'table', caption: 'De la necesidad a la decisión de gobernanza', headers: ['Necesidad', 'Componente', 'Principio FAIR relacionado', 'Decisión que corresponde'], rows: [
          ['Dos oficinas usan códigos distintos para el programa', 'Metadatos y calidad', 'Interoperable', 'Aprobar un catálogo de programas y publicarlo'],
          ['Un analista no sabe qué significa la columna «riesgo»', 'Metadatos', 'Reutilizable', 'Documentar definición, escala y fecha de cálculo'],
          ['Cualquier usuario descarga el archivo con correos y notas', 'Seguridad', 'Accesible, con condiciones', 'Definir quién accede y con qué propósito'],
          ['Nadie encuentra la versión vigente del extracto', 'Metadatos', 'Localizable', 'Asignar un identificador y un responsable del catálogo']
        ] },
        { type: 'code', language: 'python', source: `import pandas as pd

# Diccionario de datos (metadatos) de un conjunto ficticio de la IES
diccionario = pd.DataFrame([
    {"campo": "codigo", "descripcion": "Código único del estudiante", "tipo": "texto", "unidad": None, "responsable": "Registro académico"},
    {"campo": "fecha_ingreso", "descripcion": "Fecha de primera matrícula (ISO 8601)", "tipo": "fecha", "unidad": None, "responsable": "Registro académico"},
    {"campo": "promedio", "descripcion": "", "tipo": "numérico", "unidad": None, "responsable": None},
    {"campo": "ingreso_familiar", "descripcion": "Ingreso mensual declarado", "tipo": "numérico", "unidad": None, "responsable": "Bienestar"},
])
diccionario["descripcion"] = diccionario["descripcion"].replace("", pd.NA)

atributos = ["descripcion", "tipo", "unidad", "responsable"]
print(diccionario[atributos].isna().sum())
print("campos con metadatos completos:", diccionario[atributos].notna().all(axis=1).sum(), "de", len(diccionario))`, output: `descripcion    1
tipo           0
unidad         4
responsable    1
dtype: int64
campos con metadatos completos: 0 de 4`, explanation: 'El diccionario es un conjunto de metadatos tratado como una tabla: cada fila describe un campo. `replace("", pd.NA)` convierte la descripción vacía en un faltante para que se cuente igual que un `None`. El conteo muestra qué atributo del diccionario está más incompleto: `unidad` falta en los cuatro campos, pero en el código, la fecha y el promedio no aplica. Por eso «0 de 4 campos completos» no se lee como un fracaso sino como una señal: la plantilla debería exigir un valor «no aplica» explícito en lugar de un vacío ambiguo, y distinguirlo de lo que sí falta (la descripción y el responsable de `promedio`). Esa regla la decide quien aprueba el estándar de metadatos.' },
        { type: 'list', items: [
          '**Ventaja de pensar por componentes:** una carencia concreta (falta de definición, de control de acceso, de medición) se asigna a una acción y a un responsable.',
          '**Limitación:** los componentes se solapan; un catálogo con metadatos completos mejora la calidad y la seguridad a la vez, y separarlos por completo es una simplificación didáctica.',
          '**Costo:** documentar metadatos es trabajo continuo; un diccionario sin dueño envejece en pocos meses.'
        ] },
        { type: 'callout', tone: 'error', title: 'Error frecuente: elegir un marco antes de definir el problema', text: 'Adoptar un marco por su nombre o por la herramienta que lo implementa, sin haber decidido qué decisiones sobre los datos hay que ordenar, produce documentación abundante y poca práctica. Primero se identifica qué falla (definiciones, accesos, calidad); después se escoge el nivel de marco que ayuda.' },
        { type: 'callout', tone: 'warning', title: 'Gobernar no equivale a comprar una herramienta', text: 'La Tabla 4 incluye marcos tecnológicos, pero el libro subraya en otra sección que ninguna herramienta sustituye las políticas, los procesos y los roles («Adquisición, gestión y gobernanza de datos», p. 47–48).' }
      ],
      repaso: [
        { type: 'question', prompt: 'Una oficina propone resolver la dispersión de códigos con un nuevo programa de limpieza nocturna. Según los componentes del marco, ¿qué falta además de la limpieza?', answer: 'Falta definir en metadatos y estándares cuál es el código correcto, quién lo aprueba y dónde se publica el catálogo; sin eso, la limpieza nocturna aplica reglas particulares y los códigos vuelven a divergir. También falta un indicador de calidad que muestre si la divergencia disminuye. La limpieza actúa sobre los síntomas; los componentes de gobernanza atienden la causa.' },
        { type: 'question', prompt: '¿Qué significa que un conjunto sea «interoperable» en el sentido de los principios FAIR y cómo se observa en una institución con datos dispersos?', answer: 'Interoperable significa que sus datos pueden combinarse con los de otros sistemas porque usan formatos, vocabularios y códigos compartidos. En la institución se observa cuando Admisiones y Registro usan el mismo formato de código de estudiante, el mismo catálogo de programas y fechas en AAAA-MM-DD, de modo que cruzar sus extractos no exige reinterpretar cada campo. La interoperabilidad se decide en estándares, no se obtiene al unir archivos.' },
        { type: 'references', items: [{ label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 22, p. 41–43 y p. 47–48 (componentes, Tabla 4 y principio sobre herramientas)' }, { label: 'Wilkinson, M. D. et al. (2016). The FAIR Guiding Principles for scientific data management and stewardship. Scientific Data, 3, 160018' }, { label: 'Khatri, V. y Brown, C. V. (2010). Designing data governance. Communications of the ACM, 53(1), 148–152' }, { label: 'DAMA International (2017). DAMA-DMBOK (2.ª ed.). Technics Publications, cap. 3' }, { label: 'Guía de repaso y apoyo, 17–18. Gobernanza de datos: concepto, pilares y marcos' }] }
      ]
    }
  },

  'estandares-datos': {
    kind: 'academic',
    context: 'Un estándar de datos fija formatos, codificaciones y reglas de validación para que todos escriban y lean el dato de la misma manera. Se distingue del acto de transformar y de la medición de la calidad, y se ejemplifica con una institución ficticia.',
    concepts: ['estandar-datos', 'estandarizacion-datos', 'metadatos', 'validacion-esquema', 'data-contract'],
    guide: { section: '19–20. Estándares, políticas y procedimientos' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Qué es un estándar de datos' },
        { type: 'p', text: 'El libro «Adquisición, gestión y gobernanza de datos» describe los estándares de datos como directrices para organizar los datos de forma consistente y uniforme, y menciona cuatro piezas: un glosario empresarial que fije significados (por ejemplo, qué es un cliente activo), formatos consistentes (como ISO 8601 para las fechas y códigos maestros), reglas de validación (integridad, longitud, obligatoriedad y consistencia) y los principios FAIR («Adquisición, gestión y gobernanza de datos», p. 43). La Ruta S1 pide que el texto de gobernanza de la actividad precise, para el conjunto trabajado, el estándar de datos con sus formatos y codificación (Ruta S1, p. 3).' },
        { type: 'table', caption: 'Piezas de un estándar', headers: ['Pieza', 'Qué fija', 'Ejemplo en la institución ficticia'], rows: [
          ['Glosario', 'El significado de un término', '«Estudiante activo» es quien tiene matrícula vigente en el periodo de corte'],
          ['Formato', 'La forma de escribir el valor', 'Fechas AAAA-MM-DD; código con cuatro dígitos del año, guion y cuatro dígitos'],
          ['Codificación', 'Qué símbolo representa cada categoría', 'Estado: A activo, R retirado, G graduado, S suspendido'],
          ['Regla de validación', 'Qué debe cumplir un valor para aceptarse', 'El código es obligatorio, único y no excede nueve caracteres']
        ] },
        { type: 'p', text: 'La palabra «codificación» tiene dos usos. En los datos de negocio designa el catálogo de códigos que representan las categorías; en los archivos puede referirse además a la codificación de caracteres (por ejemplo, UTF-8), que evita que las tildes y la eñe se corrompan al intercambiar archivos. Un estándar útil declara ambas cosas cuando intervienen.' },
        { type: 'h', text: 'Estandarizar no es normalizar numéricamente' },
        { type: 'p', text: 'En el libro, estandarizar significa definir reglas y formatos comunes (fechas en ISO 8601, catálogos oficiales, unidades uniformes y nomenclatura de columnas) para que la interpretación sea uniforme («Adquisición, gestión y gobernanza de datos», p. 59 y p. 94). No es la puntuación z de la estadística, que en aprendizaje automático también recibe el nombre de estandarización. Distinguir los tres planos evita confusiones: el **estándar** es la regla escrita, la **transformación** es la acción que lleva un dato a esa regla y la **calidad** mide cuánto del conjunto la cumple; esta última se formaliza en la Clase 03.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Convertir el estándar en reglas verificables' },
        { type: 'p', text: 'Un estándar útil se puede comprobar. El ejemplo parte de un extracto ficticio donde dos oficinas escriben distinto el mismo tipo de dato; cada atributo tiene un patrón que el valor debe cumplir, y el resultado indica qué filas y qué reglas fallan sin modificar nada.' },
        { type: 'code', language: 'python', source: `import pandas as pd

# Datos ficticios de una IES: dos oficinas registran al mismo estudiante de forma distinta
matricula = pd.DataFrame({
    "codigo": ["2024-0101", "20240102", "2024-0103", "2025-0104"],
    "fecha_ingreso": ["2024-02-05", "05/02/2024", "2024-02-05", "2025-02-03"],
    "programa": ["ING-SIS", "Ing. Sistemas", "ING-IND", "ADM"],
    "estado": ["A", "Activo", "R", "A"],
})

# El estándar se escribe como reglas verificables
estandar = {
    "codigo": r"^\\d{4}-\\d{4}$",                   # AAAA-NNNN
    "fecha_ingreso": r"^\\d{4}-\\d{2}-\\d{2}$",      # ISO 8601
    "programa": r"^(ING-SIS|ING-IND|ADM)$",        # catálogo de programas
    "estado": r"^[ARGS]$",                         # A activo, R retirado, G graduado, S suspendido
}
cumple = pd.DataFrame({col: matricula[col].str.match(patron) for col, patron in estandar.items()})
print(cumple)
print("filas conformes:", cumple.all(axis=1).sum(), "de", len(cumple))
print("incumplimientos por regla:")
print((~cumple).sum())`, output: `   codigo  fecha_ingreso  programa  estado
0    True           True      True    True
1   False          False     False   False
2    True           True      True    True
3    True           True      True    True
filas conformes: 3 de 4
incumplimientos por regla:
codigo           1
fecha_ingreso    1
programa         1
estado           1
dtype: int64`, explanation: 'Cada expresión regular es la versión ejecutable de una regla del estándar: `\\d{4}` exige cuatro dígitos, `^` y `$` anclan el patrón al inicio y al final del texto, y la alternancia con `|` define el catálogo cerrado de programas. `str.match` devuelve verdadero o falso por celda; apilar los resultados en una tabla permite ver de un vistazo qué fila y qué regla fallan. La segunda fila incumple las cuatro reglas porque usa otro formato de código, otra fecha, un nombre libre de programa y la palabra completa en vez del código de estado. El procedimiento no corrige nada: detectar y corregir son pasos distintos, y quién corrige y con qué valor lo decide el responsable del estándar.' },
        { type: 'code', language: 'sql', source: `SELECT codigo, fecha_ingreso, programa, estado
FROM matricula
WHERE codigo NOT GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9][0-9][0-9]'
   OR estado NOT IN ('A', 'R', 'G', 'S');`, output: `codigo
20240102`, explanation: 'En SQL, `GLOB` (en SQLite; otros motores usan `LIKE`, `SIMILAR TO` o expresiones regulares propias) comprueba el formato del código, y `NOT IN` comprueba el catálogo de estados. La consulta devuelve las filas que violan el estándar. Se verificó en SQLite sobre la tabla de ejemplo; la sintaxis exacta de patrones depende del motor, de modo que el estándar debe describir la regla en palabras y la implementación SQL se adapta a cada sistema.' },
        { type: 'list', items: [
          '**Ventaja:** una regla escrita y verificable convierte discusiones sobre «qué es lo correcto» en una comprobación repetible.',
          '**Limitación:** el estándar valida la forma, no la verdad; un código con formato correcto puede pertenecer a otro estudiante.',
          '**Costo de cambio:** modificar un estándar obliga a revisar los procesos que lo usan; conviene que alguien lo versione y lo apruebe.'
        ] },
        { type: 'callout', tone: 'error', title: 'Error frecuente: confundir estándar con transformación', text: 'Escribir «convertir las fechas a ISO» como estándar describe una acción puntual. El estándar dice que las fechas se registran como AAAA-MM-DD en todo el conjunto; la conversión es la acción que acerca los datos existentes a esa regla.' },
        { type: 'callout', tone: 'warning', title: 'Alcance de la clase', text: 'Aquí se fija el estándar mínimo de formatos y codificación. La validación, la normalización y la estandarización como técnicas formales, con indicadores de calidad, se estudian en la Clase 03.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Una oficina escribe «Un estándar de datos: limpiar los espacios de las columnas de texto». ¿Por qué no es todavía un estándar y cómo se reformula?', answer: 'Porque describe una acción puntual sobre datos ya existentes, no la regla que todos deben cumplir al registrar. Un estándar enuncia el formato esperado, por ejemplo: «los campos de texto se registran sin espacios iniciales ni finales y con las categorías del catálogo aprobado». Con esa redacción se puede verificar cada registro, asignar un responsable y distinguir entre quien define la regla y quien aplica la limpieza.' },
        { type: 'question', prompt: 'El estado de matrícula llega como «A», «Activo» y «ACTIVO». ¿Qué parte del estándar debe fijar la solución y qué tipo de decisión es?', answer: 'Debe fijar la codificación: un catálogo cerrado de valores (por ejemplo A, R, G y S) y su significado en el glosario. Es una decisión de gobernanza, porque implica elegir una convención para toda la institución y nombrar quién la aprueba. Normalizar los valores existentes hacia ese catálogo es la transformación que viene después y la ejecuta quien procesa los datos.' },
        { type: 'references', items: [{ label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 43, p. 59 y p. 94 (estándares de datos y estandarización)' }, { label: 'Ruta S1, p. 3 y p. 6 (elementos del texto de gobernanza)' }, { label: 'Wilkinson, M. D. et al. (2016). The FAIR Guiding Principles for scientific data management and stewardship. Scientific Data, 3, 160018' }, { label: 'Guía de repaso y apoyo, 19–20. Estándares, políticas y procedimientos' }] }
      ]
    }
  },

  'politicas-procedimientos': {
    kind: 'academic',
    context: 'La política de acceso y uso dice quién puede usar qué datos y con qué propósito; el procedimiento de gestión dice cómo se hace una actividad, cada cuánto se actualiza el conjunto y qué se valida como mínimo. Se diferencian entre sí y del estándar de datos.',
    concepts: ['politica-datos', 'procedimiento-datos', 'frecuencia-actualizacion', 'control-acceso', 'validacion-esquema'],
    guide: { section: '19–20. Estándares, políticas y procedimientos' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Tres instrumentos que responden preguntas distintas' },
        { type: 'p', text: 'El libro «Adquisición, gestión y gobernanza de datos» define las políticas de datos como documentos formales sobre cómo proteger y gestionar los datos, incluido quién puede acceder a ellos y con qué criterios («Adquisición, gestión y gobernanza de datos», p. 43 y p. 96), con ejemplos como el consentimiento explícito para datos personales, la autenticación multifactor para datos financieros sensibles, el cifrado según la sensibilidad y la auditoría continua. Los procedimientos, en cambio, guían las actividades del ciclo: caracterización, limpieza, transformación, almacenamiento y retención, eliminación segura y auditoría periódica (p. 44).' },
        { type: 'table', caption: 'Estándar, política y procedimiento', headers: ['Instrumento', 'Responde', 'Cuándo se consulta', 'Ejemplo en la institución ficticia'], rows: [
          ['Estándar de datos', '¿Cómo se escribe y se codifica el dato?', 'Al registrar, transformar y validar', 'Fechas ISO 8601 y estados A, R, G, S'],
          ['Política de acceso y uso', '¿Quién puede usar qué, para qué y bajo qué condiciones?', 'Al solicitar o conceder acceso', 'Solo el equipo de permanencia consulta notas por estudiante'],
          ['Procedimiento de gestión', '¿Qué pasos se siguen, con qué frecuencia y con qué controles?', 'Al ejecutar cada actualización', 'Cada corte semanal se valida antes de publicarse']
        ] },
        { type: 'h', text: 'Elementos de una política de acceso y uso' },
        { type: 'table', caption: 'Preguntas que la política debe contestar', headers: ['Elemento', 'Pregunta', 'Ejemplo ilustrativo'], rows: [
          ['Sujeto', '¿Qué rol accede?', 'Equipo de permanencia estudiantil'],
          ['Alcance', '¿A qué datos y con qué nivel de detalle?', 'Notas por estudiante identificado'],
          ['Propósito', '¿Para qué se usan?', 'Orientar apoyos académicos a quienes muestran riesgo'],
          ['Condiciones', '¿Qué se exige para acceder?', 'Autenticación personal y compromiso de confidencialidad'],
          ['Registro y revisión', '¿Cómo se deja evidencia y se revisa?', 'Registro de consultas y revisión de permisos cada semestre']
        ] },
        { type: 'h', text: 'Frecuencia de actualización y validaciones mínimas' },
        { type: 'p', text: 'La Ruta S1 exige que el procedimiento especifique una frecuencia de actualización y validaciones mínimas (Ruta S1, p. 3); el libro no las define ni fija valores. Como orientación de estudio, una frecuencia razonable depende de qué tan rápido cambia el dato y de qué decisión sostiene: un reporte de riesgo de deserción pierde utilidad si se actualiza una vez al año, mientras que un catálogo de programas puede cambiar una vez por periodo. Las validaciones mínimas son comprobaciones simples y automatizables que impiden publicar un extracto roto; no sustituyen la medición de calidad formal de la Clase 03.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Un procedimiento con puerta de validación' },
        { type: 'flow', caption: 'Procedimiento de actualización semanal (ilustrativo)', steps: ['Recibir el extracto', 'Validar mínimos', 'Registrar el resultado', 'Publicar o devolver a la fuente', 'Notificar al steward'] },
        { type: 'code', language: 'python', source: `import pandas as pd

# Validaciones mínimas antes de publicar una actualización (datos ficticios de una IES)
maestro = {"2024-0101", "2024-0102", "2024-0103"}
notas = pd.DataFrame({
    "codigo": ["2024-0101", "2024-0101", "2024-0102", "2024-0103", "2024-0199"],
    "asignatura": ["MAT1", "MAT1", "FIS1", "FIS1", "MAT1"],
    "nota": [3.2, 3.2, None, 5.6, 4.0],
})

reporte = {
    "filas recibidas": len(notas),
    "claves duplicadas (codigo, asignatura)": int(notas.duplicated(["codigo", "asignatura"]).sum()),
    "nota ausente": int(notas["nota"].isna().sum()),
    "nota fuera de 0.0-5.0": int((~notas["nota"].between(0, 5) & notas["nota"].notna()).sum()),
    "codigo ausente en el maestro": int((~notas["codigo"].isin(maestro)).sum()),
}
for regla, valor in reporte.items():
    print(f"{regla}: {valor}")

publicable = all(v == 0 for k, v in reporte.items() if k != "filas recibidas")
print("publicar sin revisión:", publicable)`, output: `filas recibidas: 5
claves duplicadas (codigo, asignatura): 1
nota ausente: 1
nota fuera de 0.0-5.0: 1
codigo ausente en el maestro: 1
publicar sin revisión: False`, explanation: 'Cada línea del reporte corresponde a una validación mínima: unicidad de la clave, obligatoriedad de la nota, rango permitido y existencia del código en el maestro. `duplicated` marca la segunda aparición de la misma clave; `between(0, 5)` exige el rango y se combina con `notna` para no contar dos veces los ausentes; `isin` compara con el conjunto maestro. El resultado no corrige ni elimina filas: la regla del procedimiento es que un reporte con incidencias no se publica sin revisión, y decidir qué hacer con cada incidencia corresponde al responsable de operar el dato. El rango 0,0 a 5,0 es un supuesto de este ejemplo ficticio.' },
        { type: 'code', language: 'sql', source: `SELECT COUNT(*) AS claves_duplicadas
FROM (SELECT codigo, asignatura
      FROM notas
      GROUP BY codigo, asignatura
      HAVING COUNT(*) > 1);

SELECT SUM(nota IS NULL) AS nota_ausente,
       SUM(nota < 0 OR nota > 5) AS fuera_de_rango
FROM notas;`, output: `claves_duplicadas
1

nota_ausente  fuera_de_rango
1             1`, explanation: 'La primera consulta agrupa por la clave y conserva los grupos con más de una fila, que son los duplicados. La segunda cuenta ausentes y valores fuera del rango; en SQL, una comparación con NULL no es verdadera, por eso el valor ausente no se cuenta como fuera de rango. Se verificó en SQLite; en otros motores la suma de expresiones booleanas se escribe con `CASE WHEN`.' },
        { type: 'list', items: [
          '**Ventaja:** una puerta de validación evita que el error de una fuente se propague a todos los análisis posteriores.',
          '**Limitación:** pasar las validaciones mínimas no demuestra que el dato sea correcto, solo que no incumple las reglas comprobadas.',
          '**Costo:** cada validación necesita un responsable que decida qué hacer cuando falla; sin eso, el reporte se acumula sin efecto.'
        ] },
        { type: 'callout', tone: 'error', title: 'Error frecuente: una frecuencia sin responsable ni evidencia', text: 'Escribir «se actualiza semanalmente» sin decir quién lo hace, qué se valida y dónde queda el registro no es un procedimiento: es una intención. La frecuencia solo es verificable si deja una evidencia de cada ejecución.' },
        { type: 'callout', tone: 'tip', title: 'Criterio de aplicación', text: 'Si necesitas redactar una política o un procedimiento breve, usa las preguntas de la tabla correspondiente como lista de control: cada celda vacía es una decisión pendiente, no un adorno que se pueda omitir.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Un texto dice «los analistas podrán usar los datos de estudiantes cuando lo necesiten». ¿Qué elementos de una política de acceso y uso le faltan?', answer: 'Faltan el alcance (qué datos y con qué detalle), el propósito (para qué se pueden usar), las condiciones de acceso (autenticación, compromiso de confidencialidad), el registro de las consultas y la revisión periódica de permisos. Tampoco nombra a la persona que autoriza. Sin esos elementos, «cuando lo necesiten» no limita nada y no permite auditar si un uso fue legítimo.' },
        { type: 'question', prompt: 'El reporte de validación de un extracto semanal muestra una clave duplicada y una nota fuera de rango. ¿Quién decide y qué debe quedar registrado?', answer: 'El procedimiento debe indicar que el extracto no se publica sin revisión; la decisión sobre cada incidencia la toma el responsable de operar el dato (steward) con la fuente, y el propietario interviene si implica cambiar una regla. Debe quedar registrada la fecha, las validaciones ejecutadas, el número de incidencias, qué se decidió y quién lo decidió, para que el siguiente corte pueda compararse.' },
        { type: 'references', items: [{ label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 43–44 y p. 96 (políticas y procedimientos)' }, { label: 'Ruta S1, p. 3 y p. 6 (política de acceso y uso, frecuencia de actualización y validaciones mínimas)' }, { label: 'Documentación oficial de Pandas: DataFrame.duplicated y missing_data' }, { label: 'Guía de repaso y apoyo, 19–20. Estándares, políticas y procedimientos' }] }
      ]
    }
  },

  'ciclo-gobernanza': {
    kind: 'academic',
    context: 'Ampliación complementaria: la gobernanza funciona como un ciclo de cuatro fases (establecer, implementar, monitorear y mejorar) que se repite, no como un documento que se redacta una vez. Se explica cada fase con un ejemplo y se distingue del ciclo de vida del dato.',
    concepts: ['ciclo-gobernanza', 'ciclo-vida-dato', 'gobernanza-datos', 'data-owner', 'data-steward'],
    guide: { section: '21. Ciclo de gobernanza' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Cuatro fases que se repiten' },
        { type: 'p', text: 'El libro «Adquisición, gestión y gobernanza de datos» presenta un ciclo de gobernanza de cuatro fases en la Figura 12 («Adquisición, gestión y gobernanza de datos», p. 44–45): establecimiento, implementación, monitoreo y mejora continua. Primero se definen estándares, roles, políticas y procedimientos; luego se asignan los roles y se aplican las prácticas; después se supervisa, se mide y se audita; y por último se ajustan las reglas con lo aprendido. Según el libro, se asigna primero al propietario del dato y después al administrador, y el proceso es constante: no se delega a otra persona para dejarlo atrás.' },
        { type: 'flow', caption: 'Ciclo de gobernanza de datos', steps: ['Establecimiento', 'Implementación', 'Monitoreo', 'Mejora continua'] },
        { type: 'table', caption: 'Qué ocurre en cada fase', headers: ['Fase', 'Actividad central', 'Producto', 'Ejemplo en la institución ficticia'], rows: [
          ['Establecimiento', 'Definir estándares, políticas, procedimientos y roles', 'Documentos aprobados con responsables nombrados', 'Se aprueba el estándar de matrícula y se nombra al owner de datos académicos'],
          ['Implementación', 'Asignar roles y aplicar las prácticas', 'Procesos en operación con evidencia de ejecución', 'Cada corte semanal pasa por la validación mínima'],
          ['Monitoreo', 'Supervisar, medir y auditar el cumplimiento', 'Indicadores, reportes y hallazgos', 'Se sigue el porcentaje de registros con formato inválido por corte'],
          ['Mejora continua', 'Ajustar reglas según los hallazgos', 'Nueva versión del estándar o del procedimiento', 'Se añade un estado faltante al catálogo y se actualiza el glosario']
        ] },
        { type: 'h', text: 'No es el ciclo de vida del dato' },
        { type: 'p', text: 'El ciclo de vida del dato (adquisición, almacenamiento, procesamiento, análisis, visualización y gobernanza) describe lo que le ocurre a un conjunto de datos a lo largo del tiempo; el ciclo de gobernanza describe lo que le ocurre a las reglas que lo gobiernan. En la tabla 1 del libro la gobernanza aparece como una etapa del primero, y ella misma funciona como un ciclo propio que actúa sobre todas las etapas. Confundirlos lleva a creer que gobernar es un paso final, cuando las reglas deben existir desde la adquisición.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Una vuelta del ciclo en la institución ficticia' },
        { type: 'p', text: 'En el establecimiento, la institución aprueba un estándar de datos de matrícula y nombra a quien decide sobre los datos académicos. En la implementación, cada corte semanal pasa por la validación mínima del procedimiento. En el monitoreo, un indicador sencillo muestra cuántos registros incumplen el formato. En la mejora, los hallazgos conducen a cambiar el estándar o a capacitar a quien registra.' },
        { type: 'code', language: 'python', source: `import pandas as pd

# Monitoreo: porcentaje de registros con formato inválido en cada corte (datos ficticios)
monitoreo = pd.DataFrame({
    "corte": ["2026-03", "2026-04", "2026-05"],
    "filas": [200, 210, 205],
    "invalidas": [18, 9, 4],
})
monitoreo["pct_invalidas"] = (100 * monitoreo["invalidas"] / monitoreo["filas"]).round(1)
print(monitoreo)
print("variación entre el primer y el último corte:",
      round(monitoreo["pct_invalidas"].iloc[-1] - monitoreo["pct_invalidas"].iloc[0], 1), "puntos porcentuales")`, output: `     corte  filas  invalidas  pct_invalidas
0  2026-03    200         18            9.0
1  2026-04    210          9            4.3
2  2026-05    205          4            2.0
variación entre el primer y el último corte: -7.0 puntos porcentuales`, explanation: 'Cada corte es una fila con su denominador (`filas`) y su numerador (`invalidas`); el porcentaje se calcula por corte porque los tamaños difieren y comparar solo los conteos engañaría. La resta final se expresa en puntos porcentuales, pues compara dos porcentajes. Que la proporción baje de 9,0 % a 2,0 % sugiere que las acciones de mejora funcionan, pero el monitoreo no demuestra por sí mismo la causa: podría deberse a un cambio en el origen de los datos, y para atribuirlo hay que consultar al steward.' },
        { type: 'code', language: 'sql', source: `SELECT corte, filas, invalidas,
       ROUND(100.0 * invalidas / filas, 1) AS pct_invalidas
FROM monitoreo
ORDER BY corte;`, output: `corte    filas  invalidas  pct_invalidas
2026-03  200    18         9.0
2026-04  210    9          4.3
2026-05  205    4          2.0`, explanation: 'El equivalente en SQL calcula el mismo porcentaje por fila. Se verificó en SQLite; la multiplicación por 100.0 evita la división entera.' },
        { type: 'list', items: [
          '**Ventaja:** el ciclo convierte la gobernanza en una práctica con evidencias, no en un documento archivado.',
          '**Limitación:** el monitoreo solo detecta lo que se decidió medir; un indicador mal elegido da una falsa tranquilidad.',
          '**Costo:** mantener el ciclo requiere tiempo de personas con autoridad; sin una revisión programada, la mejora no ocurre.'
        ] },
        { type: 'callout', tone: 'error', title: 'Error frecuente: tratar la gobernanza como un entregable que se firma y se archiva', text: 'Un documento sin implementación, monitoreo ni revisión se vuelve obsoleto. Cada fase deja una evidencia (acta, reporte, versión) que permite comprobar que el ciclo gira.' },
        { type: 'callout', tone: 'tip', title: 'Criterio de aplicación', text: 'Cuando redactes elementos de gobernanza, indica para cada uno cuándo se revisa y quién decide los ajustes; esa frase es la que conecta el establecimiento con la mejora continua.' }
      ],
      repaso: [
        { type: 'question', prompt: 'El monitoreo muestra que el porcentaje de registros inválidos bajó de 9,0 % a 2,0 %. ¿Qué fase del ciclo corresponde actuar a continuación y qué se debe decidir?', answer: 'Corresponde la mejora continua: analizar por qué bajó el porcentaje, decidir si el cambio se consolida (por ejemplo, fijándolo en el estándar o en el procedimiento) y definir qué indicador seguir. También debe comprobarse que la mejora no se deba a un cambio en el origen de los datos. El monitoreo informa, la mejora decide.' },
        { type: 'question', prompt: '¿Por qué decir que «gobernanza es una etapa final del ciclo de vida del dato» es una simplificación engañosa?', answer: 'Porque las reglas de gobernanza (estándares, políticas de acceso, roles) deben existir desde la adquisición: sin ellas, el dato se captura con formatos arbitrarios y sin responsable. La Tabla 1 del libro sitúa la gobernanza como una etapa del ciclo de vida, pero el ciclo de gobernanza actúa sobre todas las etapas y se repite. Tratarla como paso final conduce a gobernar solo cuando ya hay problemas.' },
        { type: 'references', items: [{ label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 13 y p. 44–45 (Tabla 1 y Figura 12)' }, { label: 'Guía de repaso y apoyo, 21. Ciclo de gobernanza' }] }
      ]
    }
  },

  'roles-owner-steward': {
    kind: 'academic',
    context: 'La fuente institucional nombra dos roles de gobernanza: el propietario de los datos (Data Owner) y el administrador de datos (Data Steward). Se distingue quién decide, quién coordina la operación y quién implementa, y se advierte que el reparto concreto cambia entre organizaciones.',
    concepts: ['data-owner', 'data-steward', 'data-custodian', 'gobernanza-datos', 'metadatos'],
    guide: { section: '22–23. Roles: Data Owner y Data Steward' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Los dos roles de la fuente institucional' },
        { type: 'p', text: 'El libro «Adquisición, gestión y gobernanza de datos» nombra el rol de propietario de los datos (Data Owner) y de administrador de datos (Data Steward); el primero es responsable del uso estratégico del activo y el segundo gestiona las operaciones («Adquisición, gestión y gobernanza de datos», p. 41 y p. 44). La rúbrica de la Actividad 1.1 pide expresamente precisar el owner y el steward en el texto de gobernanza (Ruta S1, p. 3 y p. 6). Al hablar de responsabilidad, el libro indica que hay que especificar quiénes son propietarios o administradores y quién decide, quién gestiona y quién audita (p. 40).' },
        { type: 'table', caption: 'Data Owner y Data Steward: qué dice la fuente y qué elabora la clase', headers: ['Rol', 'Según la fuente institucional (Libro, p. 44)', 'Elaboración didáctica de la clase (no es texto de la fuente)', 'Ejemplo en la institución ficticia'], rows: [
          ['Data Owner (propietario)', 'Responsable del uso estratégico del activo', 'Aprueba el estándar y la política de acceso; define propósitos permitidos; responde ante la organización', 'La dirección de Registro académico para los datos de matrícula y notas'],
          ['Data Steward (administrador)', 'Gestiona las operaciones', 'Coordina validaciones, corrige y documenta, mantiene el glosario, canaliza incidencias y gestiona la implementación con el equipo técnico', 'Una persona del equipo de Registro encargada de calidad y catálogos']
        ] },
        { type: 'callout', tone: 'warning', title: 'No es lo mismo que un administrador de base de datos', text: 'La expresión «administrador de datos» puede confundirse con el administrador técnico de una base de datos (DBA). El steward de la fuente institucional se ocupa de reglas, significados y calidad operativa; no necesariamente instala, respalda ni configura sistemas.' },
        { type: 'h', text: 'Decidir, coordinar, implementar' },
        { type: 'p', text: 'Una forma útil de diferenciar responsabilidades es preguntar por tres verbos. **Decidir** es autorizar o aprobar: qué se usa, para qué y con qué regla. **Coordinar** es gestionar la operación: reunir a las partes, hacer cumplir el procedimiento, documentar. **Implementar** es ejecutar en los sistemas: crear el permiso, programar la transformación, restaurar un respaldo. Con solo los dos roles de la fuente, el owner se asocia sobre todo con decidir y el steward con coordinar y **gestionar la implementación junto con el equipo técnico** que ejecuta en los sistemas. En el modelo de literatura externa, ese equipo técnico se nombra Data Custodian.' },
        { type: 'callout', tone: 'info', title: 'Ampliación de literatura externa: Data Custodian', text: 'El libro «Adquisición, gestión y gobernanza de datos» no menciona al Data Custodian. DAMA International (2017, cap. 3) describe funciones de custodia técnica, como mantener la infraestructura donde residen los datos y aplicar controles, que suelen asignarse a un equipo de tecnología. Se incluye solo para nombrar al equipo técnico con el que el steward gestiona la implementación; no es un rol exigido por la fuente institucional ni por la rúbrica.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Repartir decisiones en la institución ficticia' },
        { type: 'table', caption: 'Quién decide y quién coordina (propuesta ilustrativa, no norma)', headers: ['Decisión o tarea', 'Owner', 'Steward', 'Comentario'], rows: [
          ['Autorizar que Bienestar acceda a notas por estudiante', 'Decide', 'Verifica que se cumplan propósito y condiciones', 'La autorización queda registrada con propósito y vigencia'],
          ['Definir qué significa «estudiante activo»', 'Aprueba la definición', 'Redacta la propuesta y mantiene el glosario', 'Se publica una sola versión vigente'],
          ['Coordinar la corrección de códigos duplicados', 'Se informa del resultado', 'Coordina con las oficinas de origen', 'La corrección se registra con fecha y responsable'],
          ['Fijar la frecuencia de actualización del extracto', 'Aprueba', 'Opera y verifica la ejecución', 'Revisable cuando cambie el uso del dato'],
          ['Validar formatos en cada corte', 'No interviene en la rutina', 'Ejecuta y registra', 'Eleva al owner las incidencias que exigen cambiar una regla']
        ] },
        { type: 'p', text: 'Un rol no es una persona ni un cargo: una persona puede ejercer varios roles, y un rol puede recaer en un cargo, en una dependencia o en un comité según el tamaño de la organización. Lo importante es que cada decisión del cuadro anterior tenga un responsable identificable, que no dependa de quién esté disponible ese día. Los casos del libro sobre una clínica y una cadena de supermercados plantean precisamente la pregunta de quién responde por qué («Adquisición, gestión y gobernanza de datos», p. 48–50).' },
        { type: 'list', items: [
          '**Ventaja de nombrar roles:** las decisiones dejan de quedar «entre áreas» y los incidentes tienen a quién acudir.',
          '**Limitación:** el reparto de la tabla anterior es una propuesta para una institución imaginaria; otra organización puede asignar el glosario al owner o la autorización de acceso a un comité.',
          '**Riesgo:** nombrar roles sin responsabilidades, autoridad ni tiempo asignado produce cargos nominales.'
        ] },
        { type: 'callout', tone: 'error', title: 'Error frecuente: propietario es quien guarda el archivo', text: 'La propiedad en gobernanza es una responsabilidad de decisión sobre el uso del dato, no la posesión física del archivo ni el acceso técnico a la carpeta. Quien tiene los permisos de escritura no es por ello owner.' },
        { type: 'callout', tone: 'tip', title: 'Criterio de aplicación', text: 'Al describir un rol, escribe tres verbos concretos (por ejemplo, aprueba, coordina, registra) y el producto que genera cada uno. Un rol sin verbos ni productos no se puede evaluar.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Una persona del área de tecnología crea los permisos en la base y afirma que, por eso, es la propietaria de los datos. ¿Qué respondes con la distinción de la clase?', answer: 'Crear permisos es implementar: ejecutar en los sistemas lo que otro autorizó. La propiedad en gobernanza consiste en decidir sobre el uso estratégico del dato, es decir, aprobar qué se usa, para qué y con qué reglas, y responder por ello. La persona de tecnología cumple una función técnica (en la literatura externa, de custodia) y necesita que un owner autorice las solicitudes; sin esa autorización, el permiso no tiene respaldo.' },
        { type: 'question', prompt: '¿Qué diferencia hay entre el rol de Data Steward y el de administrador de una base de datos (DBA)?', answer: 'El steward de la fuente institucional gestiona la operación del dato desde el punto de vista de significados, reglas, calidad y documentación: mantiene el glosario, coordina correcciones y valida formatos. El DBA se ocupa de la infraestructura técnica de la base: instalación, rendimiento, respaldos y permisos. Pueden coincidir en una persona en una organización pequeña, pero son responsabilidades distintas y el nombre «administrador» no debe hacer pensar que son lo mismo.' },
        { type: 'references', items: [{ label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 40–41, p. 44 y p. 48–50 (responsabilidad, roles y casos)' }, { label: 'Ruta S1, p. 3 y p. 6 (owner y steward en el texto de gobernanza)' }, { label: 'DAMA International (2017). DAMA-DMBOK (2.ª ed.). Technics Publications, cap. 3 (ampliación de literatura externa sobre custodia)' }, { label: 'Guía de repaso y apoyo, 22–23. Roles: Data Owner y Data Steward' }] }
      ]
    }
  },

  'caso-gobernanza': {
    kind: 'academic',
    context: 'Cinco situaciones recurrentes sirven para practicar quién decide, quién coordina y quién implementa. Una matriz RACI ilustrativa (ampliación de literatura externa) ayuda a visualizar el reparto, y una actividad de discusión sobre deserción estudiantil entrena el razonamiento que pide la acción formativa del curso.',
    concepts: ['data-owner', 'data-steward', 'data-custodian', 'matriz-raci', 'politica-datos'],
    guide: { section: '22–23. Roles: Data Owner y Data Steward' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Cinco situaciones, tres preguntas' },
        { type: 'p', text: 'Para cada situación conviene preguntar quién decide, quién coordina y quién implementa. El reparto siguiente es una propuesta ilustrativa para una institución ficticia; las columnas de decisión y coordinación usan los dos roles de la fuente institucional («Adquisición, gestión y gobernanza de datos», p. 41 y p. 44). Con solo esos dos roles, el steward coordina y gestiona la implementación con el equipo técnico; en el modelo de literatura externa, ese equipo se nombra Data Custodian y es quien ejecuta en los sistemas (última columna).' },
        { type: 'table', caption: 'Situaciones y reparto (ilustrativo)', headers: ['Situación', 'Decide (owner)', 'Coordina y gestiona la implementación (steward)', 'Ejecuta en los sistemas (equipo técnico; Data Custodian en el modelo externo)'], rows: [
          ['Incumplimiento de reglas de calidad en un extracto', 'Decide si el extracto se publica o se retiene', 'Reúne evidencias y coordina con la fuente y con el equipo técnico la corrección', 'Ajusta la validación o reprocesa el extracto'],
          ['Solicitud de acceso a un conjunto', 'Autoriza o niega según propósito y política', 'Verifica el propósito y las condiciones', 'Crea el permiso con vigencia'],
          ['Fallo de una transformación', 'Se informa si afecta decisiones', 'Responde por el resultado y la comunicación', 'Diagnostica y repara el proceso'],
          ['Cambio de esquema de la fuente', 'Aprueba el cambio en el estándar', 'Actualiza glosario y metadatos', 'Adapta tablas y procesos'],
          ['Incidente de trazabilidad', 'Se informa del impacto', 'Responde por reconstruir el origen de la cifra', 'Restablece los registros de linaje']
        ] },
        { type: 'h', text: 'Matriz RACI ilustrativa' },
        { type: 'callout', tone: 'info', title: 'Ampliación de literatura externa', text: 'La matriz RACI (Responsible, Accountable, Consulted, Informed) y el rol de Data Custodian no están en la fuente institucional; se toman de la literatura de gestión de datos (DAMA International, 2017, cap. 3). No son requisito de la actividad ni criterio de la rúbrica.' },
        { type: 'p', text: 'En una matriz RACI, **R** (responsable) ejecuta la tarea, **A** (quien rinde cuentas) responde por el resultado y toma la decisión final, **C** se consulta antes de actuar e **I** se informa después. Dos reglas de buen uso: cada tarea tiene una sola A, y al menos una R.' },
        { type: 'table', caption: 'RACI ilustrativa para la institución ficticia', headers: ['Situación', 'Data Owner', 'Data Steward', 'Data Custodian', 'Analista'], rows: [
          ['Incumplimiento de reglas de calidad', 'A', 'R', 'C', 'I'],
          ['Solicitud de acceso a un conjunto', 'A', 'C', 'R', 'I'],
          ['Fallo de una transformación', 'I', 'A', 'R', 'C'],
          ['Cambio de esquema de la fuente', 'A', 'R', 'R', 'C'],
          ['Incidente de trazabilidad', 'I', 'A', 'R', 'C']
        ] },
        { type: 'callout', tone: 'warning', title: 'La asignación no es una norma universal', text: 'Otra organización puede poner la autorización de accesos en un comité, la custodia en un proveedor externo o el glosario en el owner. Lo que la fuente institucional exige es que existan owner y steward con responsabilidades claras, no que se repartan como en esta tabla.' }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import pandas as pd

# Matriz RACI ilustrativa (ampliación de literatura externa): R ejecuta, A responde, C se consulta, I se informa
raci = pd.DataFrame(
    [["Incumplimiento de reglas de calidad", "A", "R", "C", "I"],
     ["Solicitud de acceso a un conjunto",   "A", "C", "R", "I"],
     ["Fallo de una transformación",        "I", "A", "R", "C"],
     ["Cambio de esquema de la fuente",     "A", "R", "R", "C"],
     ["Incidente de trazabilidad",          "I", "A", "R", "C"]],
    columns=["situacion", "data_owner", "data_steward", "data_custodian", "analista"],
).set_index("situacion")

rol = raci.columns
print("A por fila:", (raci[rol] == "A").sum(axis=1).tolist())
print("R por fila:", (raci[rol] == "R").sum(axis=1).tolist())
print("filas válidas (una A y al menos una R):",
      int(((raci[rol] == "A").sum(axis=1).eq(1) & (raci[rol] == "R").sum(axis=1).ge(1)).sum()), "de", len(raci))`, output: `A por fila: [1, 1, 1, 1, 1]
R por fila: [1, 1, 1, 2, 1]
filas válidas (una A y al menos una R): 5 de 5`, explanation: 'La matriz se guarda como tabla para poder comprobar sus propias reglas: `== "A"` produce una tabla de verdadero y falso, `sum(axis=1)` cuenta por fila y `eq(1)` y `ge(1)` exigen exactamente una A y al menos una R. La fila del cambio de esquema tiene dos R (steward y custodian), lo que es válido porque dos personas ejecutan partes distintas de la tarea; lo inválido sería no tener ninguna A o tener dos. Que la validación pase solo prueba que la matriz es coherente, no que el reparto sea el adecuado para una organización concreta.' },
        { type: 'h', text: 'Actividad formativa de discusión: deserción estudiantil' },
        { type: 'p', text: 'La acción formativa del curso propone un foro sobre una institución de educación superior que usa ciencia de datos para anticipar el riesgo de deserción con datos recogidos con criterios y formatos distintos, sin políticas unificadas ni control de calidad; pide valorar riesgos, ventajas y limitaciones, apoyarse en los conceptos del capítulo y proponer una recomendación (AF1, p. 2–3). Esta actividad no se califica (AF1, p. 2). El planteamiento siguiente es una versión original para practicar el razonamiento.' },
        { type: 'p', text: 'Situación: una institución ficticia entrena un modelo de riesgo de deserción con extractos de Admisiones, Registro y Bienestar. Los códigos de estudiante tienen dos formatos, hay estudiantes repetidos entre extractos y nadie ha definido quién puede cruzar datos de Bienestar con notas. La dirección quiere ampliar el modelo a todas las facultades el próximo semestre.' },
        { type: 'list', items: [
          '**Riesgos:** ¿qué ocurre con las predicciones si los duplicados y los formatos distintos no se resuelven? ¿qué riesgos hay al cruzar datos sin una política de acceso?',
          '**Ventajas y limitaciones:** ¿qué se gana con la flexibilidad de que cada oficina registre a su manera y qué se pierde con la estandarización?',
          '**Viabilidad:** ¿puede escalarse el modelo sin un modelo formal de gobierno y calidad? ¿qué mínimos pondrías primero?',
          '**Recomendación:** formula una propuesta breve que mencione estándar de datos, política de acceso y uso, procedimiento con frecuencia y validaciones, y los roles de owner y steward.'
        ] },
        { type: 'question', prompt: 'Redacta una intervención breve para el foro de esta situación y revisa si incluye riesgos, ventaja o limitación de la flexibilidad frente a la estandarización, y una recomendación sustentada en conceptos de la clase.', answer: 'Pauta de revisión (no es una respuesta única): una intervención sólida identifica al menos un riesgo de datos (duplicados que sesgan el modelo, formatos que impiden cruzar extractos) y uno de acceso (cruce de datos sensibles sin autorización); reconoce que la flexibilidad facilita la captura local pero dificulta integrar y comparar, y que la estandarización reduce errores a costa de esfuerzo de coordinación; recomienda un orden realista (estándar mínimo de código y fechas, política de acceso con propósito, procedimiento de validación con frecuencia, y nombramiento de owner y steward) antes de ampliar el modelo; y usa los conceptos con su significado preciso, sin confundir limpieza con gobernanza.' },
        { type: 'callout', tone: 'tip', title: 'Criterio de aplicación', text: 'Antes de responder, clasifica cada problema del caso como transformación, calidad o gobernanza. Una recomendación que solo propone «limpiar más» atiende la transformación y deja sin respuesta la pregunta de quién decide.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Una transformación nocturna falló y el informe semanal salió con cifras vacías. Según el reparto ilustrativo, ¿quién repara, quién responde y quién debe ser informado?', answer: 'En la matriz ilustrativa, el equipo técnico (Data Custodian en el modelo externo) diagnostica y repara el proceso; el steward, que gestiona la implementación con ese equipo, rinde cuentas por el resultado y por comunicar el efecto; el analista que usa el informe es consultado sobre el impacto, y el owner se informa si el fallo afecta decisiones. Es una propuesta didáctica: en otra organización, la misma situación puede repartirse distinto, pero siempre debe quedar claro quién responde.' },
        { type: 'question', prompt: 'En la matriz, la fila del cambio de esquema tiene dos R. ¿Es un error?', answer: 'No. Varios participantes pueden ejecutar partes distintas de una tarea: el steward actualiza glosario y metadatos y el custodian adapta tablas y procesos. Lo que invalidaría la fila sería no tener ninguna A o tener más de una, porque entonces nadie responde o varias personas responden por lo mismo. Revisar «una A por fila y al menos una R» es una comprobación de coherencia, no de adecuación al contexto.' },
        { type: 'question', prompt: '¿Por qué una recomendación para el foro que solo propone «hacer una limpieza general» es insuficiente para el caso de deserción?', answer: 'Porque la limpieza corrige duplicados y formatos de este extracto, pero no establece quién aprueba el formato de código ni quién autoriza el cruce de datos de Bienestar con notas, ni cómo se evitará que los defectos reaparezcan. El caso plantea un problema de gobernanza: faltan estándar, política de acceso, procedimiento con validaciones y roles. La limpieza es necesaria y no suficiente.' },
        { type: 'references', items: [{ label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 40–41, p. 44 y p. 48–51 (responsabilidad, roles y casos)' }, { label: 'Acción formativa 1, p. 2–4 (foro «Gestión de datos», no calificado)' }, { label: 'Ruta S1, p. 3 y p. 6 (owner y steward)' }, { label: 'DAMA International (2017). DAMA-DMBOK (2.ª ed.). Technics Publications, cap. 3 (ampliación de literatura externa: custodia y asignación de responsabilidades)' }, { label: 'Guía de repaso y apoyo, 22–23. Roles: Data Owner y Data Steward' }] }
      ]
    }
  },

  'actividad': {
    kind: 'academic',
    context: 'Esta diapositiva orienta la Actividad 1.1 sin resolverla: resume entregables, procedimiento, interpretación esperada, evidencias, criterios de calidad de la rúbrica y la declaración de uso de inteligencia artificial. Las cifras y textos de la clase son ilustrativos y no se copian al trabajo propio.',
    concepts: ['evidencia', 'registro-transformaciones', 'consulta-descriptiva', 'estandar-datos', 'politica-datos'],
    guide: { section: '24. Orientaciones para la Actividad 1.1' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Qué pide la actividad' },
        { type: 'p', text: 'La Actividad 1.1 vale el 40 % del curso (Ruta S1, p. 2; Ruta general, p. 11) y, según el calendario del curso publicado en el portal, se entrega el 27 de diciembre de 2026 (esa fecha no figura en la Ruta ni en el documento de la actividad: confírmala en el aula virtual). Trabaja con el conjunto Telco Customer Churn y recorre cuatro tareas encadenadas: cargar el archivo y perfilarlo, limpiar y estandarizar de forma mínima sobre una copia, formular al menos cinco consultas con su interpretación y redactar los elementos de gobernanza del conjunto (Ruta S1, p. 2–3).' },
        { type: 'table', caption: 'Rúbrica de la actividad (Ruta S1, p. 5–6)', headers: ['Criterio', 'Peso', 'Qué se espera en términos generales', 'Dónde se prepara'], rows: [
          ['Data Profiling', '25 %', 'Diagnóstico del conjunto: columnas críticas, nulos, duplicados y tipos', 'Clase 01'],
          ['Data Cleansing y estandarización', '30 %', 'Tratamientos justificados y explicación del impacto en el análisis', 'Clase 02 (diapositivas 8 a 13)'],
          ['Consultas y análisis descriptivo', '25 %', 'Al menos cinco consultas bien formuladas, coherentes e interpretadas', 'Clase 02 (diapositivas 14 a 16)'],
          ['Gobernanza', '20 %', 'Estándar de datos, política de acceso y uso, procedimiento de gestión y roles de owner y steward', 'Clase 02 (diapositivas 17 a 23)']
        ] },
        { type: 'h', text: 'Entregables' },
        { type: 'list', items: [
          '**Notebook ejecutado** con el análisis final y el conjunto de datos ajustado (Ruta S1, p. 3).',
          '**Carpeta compartida** (Drive o SharePoint) con los archivos de la entrega.',
          '**Documento Word** con portada en formato APA y el enlace a la carpeta.',
          '**Entrega en la plataforma** en el espacio «Actuar», dentro del plazo de la ruta.',
          '**Texto de gobernanza** de cinco a seis líneas que contenga los cuatro elementos de la rúbrica (Ruta S1, p. 3).'
        ] },
        { type: 'callout', tone: 'info', title: 'Sobre una referencia de la ruta', text: 'La Ruta S1, p. 3, remite a «los pasos indicados en el punto 8», que no existe en el documento (la actividad tiene cinco puntos). Sigue los puntos 1 a 5 y la rúbrica, y consulta al docente si tienes dudas sobre ese pasaje.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Procedimiento sugerido, sin resolver la actividad' },
        { type: 'flow', caption: 'Secuencia de trabajo', steps: ['Cargar y perfilar el CSV', 'Copiar el conjunto y registrar cambios', 'Guardar la versión ajustada', 'Formular y ejecutar las consultas', 'Interpretar con denominador', 'Redactar la gobernanza', 'Verificar evidencias y declarar el uso de IA'] },
        { type: 'table', caption: 'Evidencias y preguntas de autocontrol', headers: ['Criterio', 'Evidencia que conviene conservar', 'Pregunta de autocontrol'], rows: [
          ['Profiling', 'Salidas del diagnóstico inicial en el notebook', '¿Mis decisiones de limpieza parten de lo que observé?'],
          ['Limpieza y estandarización', 'Registro de cada cambio con filas antes y después, motivo e impacto', '¿Puede otra persona repetir mi limpieza y obtener lo mismo?'],
          ['Consultas', 'Código y resultado de cada consulta, con su numerador y denominador', '¿Cada interpretación nombra la población y no afirma más de lo que muestra la cifra?'],
          ['Gobernanza', 'Texto breve con los cuatro elementos y su relación con el conjunto', '¿Cada elemento responde quién, qué, para qué, con qué frecuencia y con qué validación?']
        ] },
        { type: 'h', text: 'Criterios de calidad que se desprenden de la rúbrica' },
        { type: 'list', items: [
          '**Consultas:** el nivel más alto de la rúbrica pide comparaciones, segmentaciones o hallazgos; no basta con repetir conteos (Ruta S1, p. 5–6).',
          '**Gobernanza:** el nivel más alto espera un texto contextualizado al conjunto y con criterios aplicables a un entorno organizacional real, no frases genéricas.',
          '**Limpieza:** explicar qué se cambió, por qué y cómo afecta el análisis (Ruta S1, p. 5).',
          '**Niveles de desempeño:** la ruta define cuatro intervalos de nota (0,0 a 3,4; 3,5 a 3,9; 4,0 a 4,5; 4,6 a 5,0) y la descripción de cada criterio; léelos antes de entregar.'
        ] },
        { type: 'h', text: 'Recomendaciones de trabajo' },
        { type: 'list', items: [
          '**Trabaja sobre una copia** y conserva el crudo para poder comparar antes y después.',
          '**Decide la limpieza con evidencia y evita eliminar filas por comodidad.** Es una buena práctica de la clase (diapositiva 27 y bitácora de la diapositiva 11), no un criterio de la rúbrica.',
          '**Recalcula tus propias cifras.** Los valores de la clase pertenecen a un conjunto sintético de nueve filas y no coinciden con el archivo real; copiarlos al trabajo sería un error de fondo.',
          '**Redacta la gobernanza con tus palabras**, a partir de lo que cada elemento debe responder; la clase muestra ejemplos de otra institución, no un modelo para transcribir.',
          '**Revisa que el notebook se ejecute de principio a fin** en un entorno limpio antes de subirlo.'
        ] },
        { type: 'callout', tone: 'warning', title: 'Declaración de uso de inteligencia artificial', text: 'La ruta general indica que el uso de IA debe declararse con transparencia y no sustituye el trabajo propio; un uso indebido afecta la calificación (Ruta general, p. 11). Si empleas una herramienta de IA en alguna parte, declara dónde y para qué, y asegúrate de poder explicar cada resultado que entregas.' },
        { type: 'callout', tone: 'error', title: 'Error frecuente: confundir un ejemplo con una respuesta', text: 'Los ejemplos de la clase muestran el razonamiento, no las decisiones correctas para tu conjunto. Copiar una decisión sin comprobar que aplica a tus datos es el modo más habitual de perder puntos en limpieza y consultas.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Tu notebook elimina todas las filas con algún valor faltante y calcula la tasa de abandono sobre lo que queda. ¿Qué debería acompañar a esa decisión según lo visto en la clase?', answer: 'Un registro de cuántas filas había antes y después, cuáles se excluyeron y por qué, y una comparación de la tasa antes y después del cambio. Eliminar filas cambia la población y puede modificar la cifra; sin ese registro, la limpieza no es repetible ni justificable. Si el cambio altera la tasa de forma apreciable, la decisión debe revisarse o argumentarse.' },
        { type: 'question', prompt: 'Para el criterio de gobernanza escribes: «los datos se protegerán y se actualizarán periódicamente». ¿Qué le falta para cumplir lo que pide la rúbrica?', answer: 'Concreción en los cuatro elementos: el estándar (formatos y codificación de las columnas), la política de acceso y uso (quién accede y para qué), el procedimiento de gestión (frecuencia de actualización y validaciones mínimas) y los roles de owner y steward. Debe además estar contextualizado al conjunto y expresar criterios aplicables en una organización, en lugar de enunciados generales como «periódicamente».' },
        { type: 'question', prompt: '¿Qué debe incluir la declaración de uso de inteligencia artificial y por qué es importante?', answer: 'Debe indicar de forma transparente si se usó IA, en qué parte del trabajo y con qué propósito, y el estudiante debe poder explicar los resultados. Es importante porque la ruta general establece que la IA no sustituye el trabajo propio y que su uso indebido afecta la calificación (Ruta general, p. 11).' },
        { type: 'references', items: [{ label: 'Ruta S1, p. 1–6 (descripción, pasos, recursos y rúbrica de la Actividad 1.1)' }, { label: 'Ruta general, p. 5–7 y p. 11–12 (calificación y política de uso de IA)' }, { label: 'Guía de repaso y apoyo, 24. Orientaciones para la Actividad 1.1' }] }
      ]
    }
  },

  'sintesis': {
    kind: 'academic',
    context: 'La síntesis retoma los tres ejes de la clase (transformación técnica, calidad y gobernanza) y los recorre con un hilo: del dato crudo a una cifra defendible, y de la cifra a una regla con responsable.',
    concepts: ['transformacion-datos', 'calidad-datos', 'gobernanza-datos', 'registro-transformaciones', 'trazabilidad'],
    guide: { section: '03–04. Procesar datos: transformar, evaluar calidad y gobernar' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Tres ejes, tres preguntas' },
        { type: 'table', caption: 'Qué se llevó cada eje', headers: ['Eje', 'Pregunta', 'Lo que quedó de la clase'], rows: [
          ['Transformación técnica', '¿Cómo se convierte el dato crudo en uno utilizable?', 'Limpiar es decidir con evidencia; las decisiones se registran con filas antes y después'],
          ['Calidad de datos', '¿Es adecuado para el propósito?', 'Hay defectos que la limpieza no corrige (origen, significado); la medición formal llega en la Clase 03'],
          ['Gobernanza', '¿Quién decide, con qué reglas y quién responde?', 'Estándar, política, procedimiento y roles de owner y steward, repetidos en un ciclo']
        ] },
        { type: 'flow', caption: 'El hilo de la clase', steps: ['Dato crudo', 'Transformación registrada', 'Conjunto ajustado', 'Consulta con denominador', 'Cifra interpretada', 'Regla y responsable'] },
        { type: 'p', text: 'Las cifras del laboratorio ilustran el hilo con un conjunto sintético: diez filas crudas pasan a nueve tras eliminar un duplicado exacto; la tasa global de abandono es 3 de 9 (33,3 %) y la del contrato mensual es 3 de 5 (60 %). Esa cadena es defendible porque cada paso tiene una regla escrita y se puede recalcular, no porque el número sea importante.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Una afirmación para examinar con los tres ejes' },
        { type: 'p', text: 'Considera esta afirmación: «la tasa de abandono es 40 %». En el conjunto sintético, 4 de 10 filas crudas tienen Churn igual a Yes, pero una de ellas es el duplicado exacto de C03. Tras limpiar, la tasa es 3 de 9, es decir, 33,3 %. La diferencia no surge de un error de cálculo, sino de una decisión de transformación que solo es defendible si está registrada.' },
        { type: 'table', caption: 'Examinar una afirmación con los tres ejes', headers: ['Eje', 'Qué se verifica en la afirmación', 'Evidencia necesaria'], rows: [
          ['Transformación', '¿Se aplicó la limpieza y se registró el duplicado eliminado?', 'Bitácora con filas antes (10) y después (9) y motivo'],
          ['Calidad', '¿Qué faltantes quedan y cuánto afectan la cifra?', 'Conteo de NaN por columna y denominador de cada cifra'],
          ['Gobernanza', '¿Quién aprobó la definición de «abandono» y la regla del duplicado?', 'Estándar y glosario aprobados por el owner, con steward que los mantiene']
        ] },
        { type: 'list', items: [
          '**Lista de cierre:** ¿puedo explicar cada cambio de mi conjunto en una frase? ¿puedo recalcular cada cifra? ¿sé quién decide si la regla cambia?',
          '**Qué dejar para la Clase 03:** dimensiones formales de calidad con indicadores y técnicas de validación y normalización.',
          '**Qué llevar a la actividad:** el procedimiento, no las cifras; el método de registrar, consultar con denominador y redactar reglas con responsables.'
        ] },
        { type: 'callout', tone: 'error', title: 'Error frecuente: concluir sin recorrer los tres ejes', text: 'Una cifra técnicamente correcta puede ser inutilizable si nadie aprobó la definición que la sostiene, y una definición bien aprobada puede producir una cifra errónea si el dato no se transformó con reglas repetibles. Cada eje cubre lo que los otros dos no ven.' },
        { type: 'callout', tone: 'tip', title: 'Criterio de aplicación', text: 'Antes de comunicar una cifra, ponla frente a tres preguntas: ¿de qué datos transformados sale?, ¿con qué denominador se leyó? y ¿quién respondería si la definición cambia?' }
      ],
      repaso: [
        { type: 'question', prompt: 'Explica con un ejemplo de la clase por qué una limpieza correcta no garantiza una cifra defendible.', answer: 'Una limpieza correcta aplica reglas técnicas, pero la cifra también depende de definiciones y de decisiones de población. Por ejemplo, eliminar el duplicado exacto de C03 cambia la tasa de 40 % a 33,3 %; si nadie documentó esa regla ni aprobó qué se considera duplicado, otra persona puede obtener un valor distinto con datos idénticos. La defendibilidad exige transformación registrada, denominador visible y reglas con responsable.' },
        { type: 'question', prompt: 'Distingue transformación técnica, calidad de datos y gobernanza con una situación del caso de la institución ficticia.', answer: 'Convertir las fechas a AAAA-MM-DD en un extracto es transformación; medir qué proporción de códigos de estudiante está repetida es calidad; decidir que el formato oficial es AAAA-MM-DD, que Registro es su propietario y que el equipo de permanencia puede consultar esos datos con un propósito definido es gobernanza. Las tres actúan sobre el mismo dato y responden preguntas diferentes.' },
        { type: 'question', prompt: '¿Qué dos acciones concretas tomarías para que una cifra de abandono sea trazable?', answer: 'Primero, registrar cada transformación con sus filas antes y después, la regla aplicada y la fecha, de modo que se pueda reconstruir el conjunto ajustado desde el crudo. Segundo, documentar la consulta con su filtro, su grupo, su medida y su denominador, y conservar la versión del conjunto sobre la que se ejecutó. Con ambas, cualquier persona puede recorrer el camino hacia atrás desde la cifra hasta el dato original.' },
        { type: 'references', items: [{ label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 41, p. 66–67 y p. 94 (calidad y gobernanza, transformación y transparencia)' }, { label: 'Guía de repaso y apoyo, 03–04. Procesar datos: transformar, evaluar calidad y gobernar' }] }
      ]
    }
  },

  'recursos': {
    kind: 'administrative',
    context: 'Cómo usar la guía, el notebook, los recursos complementarios y la documentación oficial según el propósito de estudio, y qué cuidar al trabajar con ellos.',
    concepts: ['evidencia', 'metadatos'],
    guide: { section: 'Referencias' },
    sections: {
      fundamentos: [
        { type: 'p', text: 'Los materiales de la Clase 02 se complementan y cada uno responde a una necesidad distinta. Conviene escoger según lo que se quiere lograr y no abrirlos todos a la vez.' },
        { type: 'table', caption: 'Materiales de la clase y su uso', headers: ['Recurso', 'Para qué sirve', 'Cómo usarlo'], rows: [
          ['Guía de repaso y apoyo (PDF)', 'Profundiza transformación, ETL y ELT, limpieza, consultas y gobernanza, con código y ejercicios', 'Estudiar un tema completo o repasar antes de la actividad'],
          ['Notebook de transformación y consultas', 'Permite ejecutar la limpieza y las consultas sobre datos sintéticos, con carga opcional del CSV de Telco Customer Churn', 'Ejecutar las celdas en orden e interpretar cada salida antes de continuar'],
          ['Recursos complementarios de la Clase 02', 'Reúne orientaciones para la Actividad 1.1, lecturas de gobernanza y documentación', 'Consultar cuando se necesite una lectura o una orientación puntual'],
          ['Pandas: trabajo con datos faltantes', 'Documentación oficial sobre faltantes y su tratamiento', 'Consultar antes de decidir cómo tratar un NaN'],
          ['Pandas: comparación con SQL', 'Equivalencias entre SELECT, WHERE, GROUP BY y ORDER BY y su forma en Pandas', 'Traducir una consulta de un lenguaje a otro y comprobarla']
        ] }
      ],
      aplicacion: [
        { type: 'list', items: [
          '**Antes de la actividad:** ejecuta el notebook con los datos sintéticos, comprueba que obtienes las mismas cifras de la clase y luego aplica el procedimiento a tu archivo.',
          '**Si no puedes cargar el CSV:** usa la muestra sintética incluida para practicar, y carga el archivo real cuando puedas.',
          '**Recursos externos:** verifica que el enlace siga disponible y que tengas permiso de uso; los videos divulgativos no sustituyen la lectura del libro «Adquisición, gestión y gobernanza de datos».',
          '**Privacidad:** no subas datos personales reales a servicios externos ni a repositorios; el trabajo de la actividad usa un conjunto público.'
        ] },
        { type: 'callout', tone: 'tip', title: 'Orden de uso sugerido', text: 'Primero la guía para el concepto, luego el notebook para practicar y por último la documentación oficial para resolver dudas puntuales de sintaxis.' }
      ]
    }
  },

  'contingencia-eliminar-filas': {
    kind: 'academic',
    context: 'Diapositiva de reserva: cada decisión de eliminar filas cambia la población sobre la que se calculan las cifras. Se compara el efecto de eliminar un duplicado exacto, filas con un cargo ausente y todas las filas con algún faltante, y se propone una regla de decisión.',
    concepts: ['limpieza-datos', 'duplicados', 'valores-faltantes', 'registro-transformaciones', 'imputacion'],
    guide: { section: 'Contingencia: eliminar filas, datos personales y linaje' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Eliminar es una decisión con consecuencias' },
        { type: 'p', text: 'El libro «Adquisición, gestión y gobernanza de datos» define la limpieza como eliminar o corregir registros duplicados, incompletos, incoherentes o erróneos («Adquisición, gestión y gobernanza de datos», p. 93) y señala que en el procedimiento de limpieza los registros inconsistentes, incompletos o redundantes se corrigen o eliminan (p. 44). Eliminar es, por tanto, una de dos opciones, no la opción por omisión. Al hablar de datos maestros, el libro advierte contra completar atributos con inferencias arbitrarias y pide reglas y valores justificados (p. 70).' },
        { type: 'p', text: 'Cada fila eliminada cambia la población de la que hablan las cifras posteriores. Si los registros con faltantes se concentran en un segmento (por ejemplo, clientes que cancelaron antes de completar su facturación), quitarlos no solo reduce el tamaño del conjunto: modifica qué tipo de clientes quedan y puede sesgar cualquier tasa calculada después.' },
        { type: 'table', caption: 'Cuatro decisiones sobre el conjunto sintético ajustado', headers: ['Decisión', 'Filas', 'Tasa de abandono', 'Comentario'], rows: [
          ['Conservar el duplicado exacto de C03', '10', '4 de 10 = 40,0 %', 'Cuenta dos veces al mismo cliente'],
          ['Eliminar el duplicado exacto (conjunto ajustado)', '9', '3 de 9 = 33,3 %', 'Defendible: es una repetición idéntica de una misma entidad'],
          ['Eliminar además las filas sin cargo mensual (C08)', '8', '2 de 8 = 25,0 %', 'Sale un cliente que abandonó por un dato faltante en otra columna'],
          ['Eliminar toda fila con algún faltante', '6', '1 de 6 = 16,7 %', 'Salen C05, C07 y C08; desaparecen 2 de los 3 abandonos']
        ] }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `def tasa(d):
    return f"{(d['Churn'] == 'Yes').sum()}/{len(d)} = {(d['Churn'] == 'Yes').mean():.1%}"

print("1) con el duplicado exacto  :", tasa(crudo.assign(Churn=crudo["Churn"].str.strip().str.capitalize())))
print("2) ajustado (sin duplicado) :", tasa(ajustado))
sin_cargo = ajustado.dropna(subset=["MonthlyCharges"])
print("3) sin cargo mensual ausente:", tasa(sin_cargo))
completas = ajustado.dropna()
print("4) solo filas completas     :", tasa(completas))
print("   filas excluidas en 4:", sorted(set(ajustado["customerID"]) - set(completas["customerID"])))
print("   contratos que quedan:", completas["Contract"].value_counts().to_dict())
print("   tasa en contrato mensual:", tasa(completas[completas["Contract"] == "Month-to-month"]))`, output: `1) con el duplicado exacto  : 4/10 = 40.0%
2) ajustado (sin duplicado) : 3/9 = 33.3%
3) sin cargo mensual ausente: 2/8 = 25.0%
4) solo filas completas     : 1/6 = 16.7%
   filas excluidas en 4: ['C05', 'C07', 'C08']
   contratos que quedan: {'Month-to-month': 3, 'One year': 2, 'Two year': 1}
   tasa en contrato mensual: 1/3 = 33.3%`, explanation: 'La función `tasa` devuelve numerador, denominador y proporción para que cada decisión muestre su efecto. En el caso 1 se normaliza `Churn` del crudo solo para poder contar. `dropna(subset=[...])` elimina únicamente las filas con faltantes en las columnas indicadas, mientras que `dropna()` sin argumentos elimina cualquier fila con algún NaN, incluidas las que tienen un faltante en una columna irrelevante para la pregunta. La última línea muestra el efecto en un segmento: la tasa del contrato mensual pasa de 3 de 5 (60 %) a 1 de 3 (33,3 %), con una población muy distinta.' },
        { type: 'code', language: 'sql', source: `SELECT COUNT(*) AS n,
       SUM(CASE WHEN Churn = 'Yes' THEN 1 ELSE 0 END) AS abandonos
FROM clientes
WHERE gender IS NOT NULL
  AND tenure IS NOT NULL
  AND MonthlyCharges IS NOT NULL
  AND TotalCharges IS NOT NULL;`, output: `n  abandonos
6  1`, explanation: 'Es el equivalente de `dropna()`: exige que todas las columnas indicadas tengan valor. Se verificó en SQLite sobre las 9 filas ajustadas y devuelve 6 filas con 1 abandono. Observa que el filtro deja fuera, sin avisar, las filas con faltantes: en SQL y en Pandas la exclusión es silenciosa, por eso hay que cuantificarla de manera explícita.' },
        { type: 'h', text: 'Regla de decisión antes de eliminar' },
        { type: 'flow', caption: 'Preguntas antes de eliminar una fila', steps: ['¿Es una repetición exacta?', '¿El faltante afecta la pregunta?', '¿Puede corregirse en la fuente?', '¿Conviene marcarla y conservarla?', 'Documentar filas y efecto'] },
        { type: 'list', items: [
          '**Eliminar un duplicado exacto** suele ser defendible cuando se comprueba que es una misma entidad registrada dos veces; si dos filas parecen iguales pero corresponden a eventos distintos, se pierde información.',
          '**Excluir solo para una consulta concreta** (filtrar las filas con cargo presente al promediar cargos) es preferible a eliminarlas del conjunto, porque las demás consultas siguen usándolas.',
          '**Marcar y conservar** permite decidir caso a caso; un indicador de dato faltante o inválido deja evidencia sin perder la fila.',
          '**Informar siempre:** cuántas filas salieron, cuáles y cómo cambiaron las cifras principales.'
        ] },
        { type: 'callout', tone: 'error', title: 'Error frecuente: eliminar todo lo que tenga un NaN', text: 'En el ejemplo, ese atajo deja 6 de 9 filas y hace desaparecer 2 de los 3 abandonos; la tasa baja de 33,3 % a 16,7 % por pérdida de población, no porque los clientes se comporten mejor. Una cifra construida así no representa al conjunto de partida.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Un compañero propone eliminar todas las filas con algún faltante «para tener un conjunto limpio». ¿Qué le muestras con los datos sintéticos?', answer: 'Que el conjunto pasa de 9 a 6 filas, que desaparecen C05 y C08 (dos de los tres clientes que abandonaron) y C07, y que la tasa baja de 3 de 9 (33,3 %) a 1 de 6 (16,7 %). El cambio proviene de la población que se perdió, no del fenómeno. Una alternativa es conservar las filas, marcar los faltantes y excluirlos solo de las consultas que los necesiten, documentando cuántas filas se usaron en cada una.' },
        { type: 'question', prompt: '¿Por qué eliminar el duplicado exacto de C03 es una decisión más defendible que eliminar la fila de C08?', answer: 'Porque la fila duplicada repite íntegramente a una misma entidad y conservarla cuenta dos veces al mismo cliente, mientras que C08 es un cliente distinto con un cargo ausente; eliminarlo por un dato faltante en otra columna descarta una observación válida, un abandono incluido. Aun así, ambas decisiones deben registrarse con sus conteos para que sean verificables.' },
        { type: 'references', items: [{ label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 44, p. 58, p. 70 y p. 93 (limpieza, duplicados y cautela frente a inferencias arbitrarias; la p. 70 habla de datos maestros y se usa aquí como principio general)' }, { label: 'Documentación oficial de Pandas: missing_data y DataFrame.duplicated' }, { label: 'Guía de repaso y apoyo, Contingencia: eliminar filas, datos personales y linaje' }] }
      ]
    }
  },

  'contingencia-datos-personales': {
    kind: 'academic',
    context: 'Diapositiva de reserva: cuando los datos describen personas, la política de acceso decide qué columnas y qué nivel de detalle ve cada rol. Se menciona la normativa de protección de datos personales solo de forma general, sin asesoría legal, y se ilustra el control de acceso por columnas con una institución ficticia.',
    concepts: ['proteccion-datos-personales', 'control-acceso', 'seguridad-datos', 'politica-datos', 'data-owner'],
    guide: { section: 'Contingencia: eliminar filas, datos personales y linaje' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Datos personales y acceso' },
        { type: 'p', text: 'El libro «Adquisición, gestión y gobernanza de datos» menciona la protección de datos personales como parte de la seguridad dentro de un marco de gobernanza y cita la Ley 1581 de 2012 de Colombia y el Reglamento general europeo («Adquisición, gestión y gobernanza de datos», p. 41 y p. 44); entre los ejemplos de política incluye el consentimiento explícito para datos personales (p. 43). Este material solo menciona esas normas de forma general y no constituye asesoría legal: cualquier tratamiento real de datos personales debe consultarse con las áreas jurídica y de protección de datos de la institución.' },
        { type: 'table', caption: 'Qué debe decidir una política de acceso con datos personales', headers: ['Decisión', 'Pregunta', 'Ejemplo en la institución ficticia'], rows: [
          ['Finalidad', '¿Para qué se usan los datos?', 'Orientar apoyos académicos, no sancionar'],
          ['Alcance mínimo', '¿Qué columnas necesita cada rol?', 'El equipo de permanencia ve código y riesgo; analítica agregada no ve identificadores'],
          ['Nivel de detalle', '¿Individual o agregado?', 'Informes por programa para directivos'],
          ['Condiciones', '¿Qué se exige para acceder?', 'Autenticación personal y registro de consultas'],
          ['Conservación', '¿Cuánto tiempo se mantienen los datos?', 'Se eliminan al terminar el propósito, con procedimiento seguro']
        ] },
        { type: 'p', text: 'Un criterio práctico de diseño, que la fuente no nombra pero resume la lógica de la tabla, es entregar a cada rol únicamente lo que necesita para su propósito. Los identificadores directos (nombre, correo, documento) permiten reconocer a una persona; los cuasi-identificadores (programa, edad, barrio) pueden, combinados, hacerlo. Sustituir un identificador por un código (seudonimización) reduce el riesgo, pero el dato sigue refiriéndose a personas y debe protegerse; no equivale a anonimizar.' },
        { type: 'callout', tone: 'warning', title: 'Alcance', text: 'Esta ampliación no interpreta la ley ni garantiza el cumplimiento normativo. Sirve para entender cómo se traduce una política de acceso en decisiones sobre datos.' }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import pandas as pd

estudiantes = pd.DataFrame({
    "codigo": ["2024-0101", "2024-0102", "2024-0103"],
    "correo": ["a@ies.example", "b@ies.example", "c@ies.example"],
    "programa": ["ING-SIS", "ING-IND", "ING-SIS"],
    "promedio": [3.1, 4.2, 2.6],
    "riesgo_desercion": ["alto", "bajo", "alto"],
})

# Política ilustrativa: columnas permitidas por rol y propósito
permitido = {
    "equipo_permanencia": ["codigo", "programa", "promedio", "riesgo_desercion"],
    "analitica_agregada": ["programa", "promedio", "riesgo_desercion"],
}

def vista_para(rol):
    return estudiantes[permitido[rol]]

print(vista_para("equipo_permanencia"))
agregada = vista_para("analitica_agregada").groupby("programa").agg(
    estudiantes=("promedio", "count"), promedio=("promedio", "mean"))
print(agregada.round(2))
print("columna 'correo' visible para algún rol:", any("correo" in c for c in permitido.values()))`, output: `      codigo programa  promedio riesgo_desercion
0  2024-0101  ING-SIS       3.1             alto
1  2024-0102  ING-IND       4.2             bajo
2  2024-0103  ING-SIS       2.6             alto
          estudiantes  promedio
programa
ING-IND             1      4.20
ING-SIS             2      2.85
columna 'correo' visible para algún rol: False`, explanation: 'El diccionario `permitido` es la política escrita como datos: para cada rol lista las columnas que su propósito justifica. `vista_para` entrega solo esas columnas, de modo que el correo no sale para ningún rol. La vista agregada cuenta estudiantes y promedia por programa. Cuidado con el resultado: el programa ING-IND tiene un solo estudiante, de modo que el promedio de 4,20 revela la nota individual de esa persona; agregar no protege cuando los grupos son muy pequeños. En un sistema real esto se aplicaría con permisos del motor y no con código de análisis, y los umbrales de tamaño mínimo de grupo los fija la política.' },
        { type: 'code', language: 'sql', source: `CREATE VIEW vista_permanencia AS
SELECT codigo, programa, promedio, riesgo_desercion
FROM estudiantes;

CREATE VIEW vista_agregada AS
SELECT programa, COUNT(*) AS estudiantes, ROUND(AVG(promedio), 2) AS promedio
FROM estudiantes
GROUP BY programa;

-- En motores con roles (por ejemplo PostgreSQL), el permiso se concede sobre la vista:
-- GRANT SELECT ON vista_agregada TO analitica;`, output: `programa  estudiantes  promedio
ING-IND   1            4.2
ING-SIS   2            2.85`, explanation: 'Una vista en SQL expone solo ciertas columnas o resultados agregados, y el permiso se concede sobre la vista y no sobre la tabla base. La salida mostrada corresponde a consultar la vista agregada y se comprobó en SQLite; la sentencia de permisos, comentada, no se ejecutó porque SQLite no tiene roles y su sintaxis exacta varía entre motores.' },
        { type: 'list', items: [
          '**Ventaja:** definir columnas por rol hace explícita la política y facilita auditarla.',
          '**Limitación:** limitar columnas no basta si las combinaciones o los grupos pequeños permiten reidentificar a una persona.',
          '**Responsabilidad:** quien autoriza el rol y su propósito es el owner; quien comprueba condiciones y registros es el steward; quien configura el permiso lo implementa.'
        ] },
        { type: 'callout', tone: 'error', title: 'Error frecuente: creer que seudonimizar basta', text: 'Reemplazar el correo por un código no impide reconocer a una persona si el programa, el semestre y el promedio son únicos. El riesgo se evalúa con el conjunto completo de atributos que recibe cada rol.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Un informe agregado muestra el promedio por programa y uno de los programas tiene un solo estudiante. ¿Qué problema hay y cómo lo abordarías en la política?', answer: 'El promedio de un grupo de una sola persona es en realidad su dato individual, de modo que el informe revela información que la política pretendía proteger. La política debe fijar un tamaño mínimo de grupo para publicar agregados (el valor lo decide la institución), y agrupar categorías o suprimir los resultados que no lo alcancen. Es una decisión de gobernanza, no un detalle de la consulta.' },
        { type: 'question', prompt: '¿Por qué sustituir el correo por un código no convierte los datos en anónimos?', answer: 'Porque el código identifica de manera estable a una persona y puede vincularse con otras fuentes; además, otros atributos (programa, semestre, promedio) pueden permitir reconocerla. La seudonimización reduce el riesgo, pero los datos siguen refiriéndose a personas y siguen sujetos a la política de protección. Considerarlos anónimos conduce a relajar controles que todavía son necesarios.' },
        { type: 'references', items: [{ label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 16, p. 41, p. 43–44 (protección de datos personales y política de acceso)' }, { label: 'Ley 1581 de 2012 (Colombia), protección de datos personales: mención general, sin asesoría legal' }, { label: 'Guía de repaso y apoyo, Contingencia: eliminar filas, datos personales y linaje' }] }
      ]
    }
  },

  'contingencia-linaje': {
    kind: 'academic',
    context: 'Diapositiva de reserva: el linaje permite recorrer hacia atrás el camino de una cifra hasta el dato de origen. Se relaciona con la trazabilidad y el registro de transformaciones y se presentan las herramientas de apoyo que menciona el libro, sin entrenamiento en ninguna de ellas.',
    concepts: ['linaje', 'trazabilidad', 'registro-transformaciones', 'metadatos', 'data-steward'],
    guide: { section: 'Contingencia: eliminar filas, datos personales y linaje' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Linaje, trazabilidad y registro' },
        { type: 'p', text: 'El libro «Adquisición, gestión y gobernanza de datos» describe el linaje de datos como la posibilidad de visualizar el origen, la transformación y el uso de un dato («Adquisición, gestión y gobernanza de datos», p. 46). La transparencia, según su glosario, exige poder rastrear, comprender y auditar el origen, el propósito y las transformaciones (p. 94), y el apartado sobre transformación pide documentar y versionar las reglas de negocio para poder rastrearlas (p. 66–67). La **trazabilidad** es la propiedad; el **linaje** es el mapa del recorrido; el **registro de transformaciones** es la evidencia que se escribe en cada paso.' },
        { type: 'flow', caption: 'Linaje de una cifra del laboratorio', steps: ['Dato crudo', 'Conjunto ajustado', 'Resumen por contrato', 'Cifra del informe'] },
        { type: 'table', caption: 'Herramientas de gobernanza citadas en el libro (Tabla 5)', headers: ['Categoría', 'Herramientas mencionadas', 'Qué apoya', 'Qué no sustituye'], rows: [
          ['Catálogo de datos', 'Microsoft Purview, Google Dataplex, Amundsen, DataHub', 'Descubrir y describir los conjuntos', 'La decisión de qué se publica y quién lo aprueba'],
          ['Calidad', 'Great Expectations, OpenRefine, Talend Data Quality', 'Verificar reglas y depurar', 'La definición de las reglas'],
          ['Linaje', 'Apache Atlas, DataHub', 'Visualizar origen, transformación y uso', 'El registro con motivos de cada decisión'],
          ['Seguridad', 'Microsoft Purview, Google Dataplex', 'Aplicar y vigilar controles de acceso', 'La política de acceso y uso']
        ] },
        { type: 'p', text: 'El libro subraya que no existe una herramienta única y que la gobernanza efectiva depende de políticas, procesos y roles («Adquisición, gestión y gobernanza de datos», p. 47–48). La lista es contenido complementario: no se requiere entrenamiento en ninguna herramienta para esta clase ni para la actividad.' }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `# Registro mínimo de linaje: cada paso declara entrada, salida, regla y conteo de filas
linaje = [
    {"paso": 1, "entrada": "crudo", "salida": "ajustado", "regla": "strip, mapeo de categorías, to_numeric(coerce), sin duplicado exacto", "filas": (10, 9)},
    {"paso": 2, "entrada": "ajustado", "salida": "resumen_contrato", "regla": "groupby Contract; tasa = abandonos / clientes", "filas": (9, 3)},
    {"paso": 3, "entrada": "resumen_contrato", "salida": "cifra_informe", "regla": "tasa de Month-to-month", "filas": (3, 1)},
]

def origen(objeto):
    """Recorre el linaje hacia atrás desde un objeto derivado."""
    cadena = [objeto]
    while True:
        previos = [p for p in linaje if p["salida"] == cadena[-1]]
        if not previos:
            return cadena[::-1]
        cadena.append(previos[0]["entrada"])

print(" -> ".join(origen("cifra_informe")))
for p in linaje:
    print(p["paso"], p["entrada"], "->", p["salida"], "| filas", p["filas"][0], "->", p["filas"][1])`, output: `crudo -> ajustado -> resumen_contrato -> cifra_informe
1 crudo -> ajustado | filas 10 -> 9
2 ajustado -> resumen_contrato | filas 9 -> 3
3 resumen_contrato -> cifra_informe | filas 3 -> 1`, explanation: 'El linaje se representa como una lista de pasos con entrada, salida y regla; `origen` parte de una cifra y busca de forma repetida el paso que la produjo hasta llegar al dato crudo. Es una versión mínima de lo que hacen las herramientas de linaje: ellas lo capturan de forma automática desde los sistemas, mientras que aquí se escribe a mano. Los conteos de filas por paso permiten detectar dónde se perdió población, como el paso de 10 a 9 filas. Un registro real añadiría también la fecha, la versión de la regla y el responsable de cada paso.' },
        { type: 'table', caption: 'Preguntas de trazabilidad y qué registro las responde', headers: ['Pregunta', 'Qué responde', 'Registro necesario'], rows: [
          ['¿De dónde sale esta cifra?', 'Recorrido de la cifra hasta el dato crudo', 'Linaje con entradas y salidas'],
          ['¿Por qué cambió entre dos informes?', 'Qué regla o qué versión cambió', 'Registro de transformaciones versionado'],
          ['¿Quién aprobó esta regla?', 'Responsable de la decisión', 'Acta o estándar con propietario'],
          ['¿Qué otros informes dependen de este conjunto?', 'Impacto de un cambio', 'Linaje hacia adelante (uso)']
        ] },
        { type: 'list', items: [
          '**Ventaja:** con el linaje, un incidente se investiga recorriendo pasos, no preguntando a cada persona qué hizo.',
          '**Limitación:** el linaje automático captura lo que los sistemas ejecutan, no el motivo de una decisión; el motivo vive en el registro de transformaciones y en las reglas aprobadas.',
          '**Costo:** adoptar una herramienta exige configurar conectores, mantener catálogos y asignar un responsable de su operación.'
        ] },
        { type: 'callout', tone: 'error', title: 'Error frecuente: esperar que la herramienta resuelva la gobernanza', text: 'Instalar un catálogo o una herramienta de linaje sin políticas, procesos ni roles produce un inventario que nadie mantiene. La herramienta registra; las personas deciden y responden.' },
        { type: 'callout', tone: 'tip', title: 'Criterio de aplicación', text: 'Empieza por un registro manual simple como el del ejemplo: cuando sepas qué pasos y qué preguntas quieres responder, podrás elegir una herramienta con mejor criterio.' }
      ],
      repaso: [
        { type: 'question', prompt: 'El informe de este mes da 58 % de abandono y el anterior 52 %, y nadie sabe por qué. ¿Qué registros te permitirían encontrar la causa?', answer: 'El linaje de la cifra, para ver de qué conjuntos y consultas proviene, y el registro de transformaciones versionado, para identificar si cambió una regla (por ejemplo, el tratamiento de duplicados o de faltantes) o la versión del extracto. Comparar los conteos de filas por paso entre ambos meses suele señalar dónde cambió la población. Sin esos registros, la diferencia solo puede discutirse, no explicarse.' },
        { type: 'question', prompt: '¿Qué diferencia hay entre el linaje y el registro de transformaciones?', answer: 'El linaje muestra el recorrido (qué objetos de datos se derivan de cuáles y por qué pasos); el registro de transformaciones explica cada paso (qué regla se aplicó, cuántas filas cambiaron, por qué y con qué impacto). Una herramienta puede capturar el linaje de forma automática, pero el motivo de una decisión lo escribe una persona. Se complementan: el primero ubica, el segundo justifica.' },
        { type: 'references', items: [{ label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 46–48 (Tabla 5, linaje y herramientas de gobernanza) y p. 66–67 (reglas de transformación documentadas)' }, { label: 'Guía de repaso y apoyo, Contingencia: eliminar filas, datos personales y linaje' }] }
      ]
    }
  }

} });
