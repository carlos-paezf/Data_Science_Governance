/* Clase 03 · ampliaciones de las diapositivas 1 a 15. Contrato: docs/fases/02/contratos.md §2.3. Plan: docs/fases/03b/plan-academico.md.
   Las cifras provienen del lote sintético (tests/fixtures/c03/dataset.json y expected.json). El código se ejecutó sobre ese lote
   (Python 3.13, pandas 2.3, SQLite y calidad-motor.js) y las salidas de cada bloque son las reales. Umbrales y criticidades: ilustrativos. */
AcademicRegistry.define('03', { expansions: {

  /* ------------------------------------------------------------------ 1 */
  'introduccion': {
    kind: 'administrative',
    context: 'La sesión pasa de transformar los datos a medir su calidad con reglas, numeradores y denominadores, y a decidir con evidencia. Esta diapositiva presenta el recorrido, los tiempos y lo que se espera al terminar.',
    concepts: ['calidad-datos', 'dimension-calidad', 'quality-gate', 'data-profiling'],
    guide: { section: '01–02. De la transformación a la medición' },
    sections: {
      fundamentos: [
        { type: 'p', text: 'La Clase 02 terminó con un conjunto de datos ajustado y con decisiones documentadas. La Clase 03 plantea la pregunta siguiente: **¿qué tan buenos son esos datos para el uso que les vamos a dar, cómo lo demuestro con un número y qué hago si no alcanza?** La fuente institucional ubica este eje en la calidad y la integridad: precisión, integridad y consistencia como dimensiones básicas, y la validación, la normalización y la estandarización como técnicas críticas; una mala calidad produce hallazgos erróneos y sesgos en los modelos («Adquisición, gestión y gobernanza de datos», pp. 54–55).' },
        { type: 'table', caption: 'Recorrido de la sesión (90 minutos en los contadores)', headers: ['Tema', 'Minutos', 'Qué se trabaja'], rows: [
            ['Conexión con las clases 01 y 02', '5', 'De perfilar y transformar a medir'],
            ['Fundamentos y dimensiones', '12', 'Calidad, integridad, exactitud, completitud, consistencia, ISO/IEC 25012'],
            ['Indicadores y evaluación', '15', 'Regla, numerador, denominador, no evaluables, umbrales y Quality Gates'],
            ['Integridad y validaciones', '13', 'Tipos de integridad, claves, restricciones y decisiones de remediación'],
            ['Descanso', '10', 'Pausa'],
            ['Laboratorio de validación', '18', 'Validar, normalizar, estandarizar; pipeline y reporte de calidad'],
            ['Monitoreo, remediación y gobernanza', '10', 'Lotes históricos, incidencias, causas y responsables'],
            ['Actividad 2.1', '5', 'Orientaciones para el diagnóstico de calidad'],
            ['Cierre y recursos', '2', 'Síntesis y material de apoyo']
          ] },
        { type: 'h', text: 'Resultados esperados' },
        { type: 'list', items: [
            'Distinguir calidad (adecuación al propósito), integridad y exactitud respecto a la realidad.',
            'Diferenciar perfilar, limpiar, validar y evaluar calidad.',
            'Formular reglas con numerador, denominador y tratamiento de los registros no evaluables, y calcular exactitud, completitud y consistencia sobre un lote.',
            'Aplicar umbrales y criticidad en un Quality Gate sin que un promedio oculte una regla crítica.',
            'Verificar integridad de entidad, referencial, de dominio y semántica; elegir entre corregir, aislar, rechazar e investigar con evidencia.',
            'Interpretar un monitoreo histórico distinguiendo hipótesis de causa confirmada y asignando responsables.'
          ] },
        { type: 'h', text: 'Cómo se trabaja' },
        { type: 'list', items: [
            '**Un lote sintético:** 13 filas de una empresa ficticia de telecomunicaciones con anomalías sembradas a propósito. Todas las cifras de la clase salen de ese lote; ningún dato es real.',
            '**Umbrales ilustrativos:** los porcentajes mínimos y las criticidades pertenecen a una organización ficticia y sirven para practicar la decisión; no son exigencias institucionales ni normativas.',
            '**Obligatorio y complementario:** las diapositivas 1 a 29 con su apartado Fundamentos son el núcleo; Aplicación, Repaso, la guía y el notebook profundizan; las diapositivas 30 y 31 son contingencia.',
            '**Actividad 2.1:** la clase orienta cómo diagnosticar exactitud, completitud y consistencia con pandas (Actividad 2.1, p. 3), pero no entrega la solución ni añade criterios a la rúbrica.'
          ] }
      ],
      aplicacion: [],
      repaso: []
    }
  },

  /* ------------------------------------------------------------------ 2 */
  'puente-clases': {
    kind: 'academic',
    context: 'Perfilar (Clase 01) describe lo que hay, transformar (Clase 02) decide qué hacer y medir (Clase 03) demuestra con un indicador qué tan bien está el dato para su propósito. Esta diapositiva conecta las tres.',
    concepts: ['data-profiling', 'limpieza-datos', 'calidad-datos', 'registro-transformaciones', 'indicador-calidad'],
    guide: { section: '01–02. De la transformación a la medición' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Tres preguntas encadenadas' },
        { type: 'table', caption: 'De describir a medir', headers: ['Clase', 'Pregunta', 'Qué produce'], rows: [
            ['01 · Perfilar', '¿Qué hay y cómo es?', 'Perfil: tipos, nulos, duplicados, categorías (data profiling).'],
            ['02 · Transformar', '¿Qué hago con lo que encontré?', 'Conjunto ajustado y registro de transformaciones con su impacto.'],
            ['03 · Medir', '¿Qué tan bien está para su propósito y cómo lo demuestro?', 'Indicadores con regla, numerador, denominador y umbral; decisiones con evidencia.']
          ] },
        { type: 'p', text: 'El libro señala que calidad y gobernanza no son lo mismo, pero se trabajan conjuntamente: un marco de gobernanza define las métricas de calidad (por ejemplo, el porcentaje de duplicados o de nulos) y los procesos de mejora continua («Adquisición, gestión y gobernanza de datos», p. 41). La Clase 03 convierte esas métricas en reglas verificables.' },
        { type: 'p', text: 'El lote de esta clase continúa el de la Clase 02: las filas C01 a C09 conservan los valores del conjunto ajustado y se añaden el correo (obligatorio), el teléfono (opcional), tres clientes nuevos y una fila repetida de C07 que llega después con datos distintos. Es la misma empresa ficticia, ahora con defectos que se pueden medir.' },
        { type: 'flow', caption: 'Ciclo de trabajo de las clases 01 a 03', steps: ['Perfilar: describir el lote', 'Transformar: limpiar con registro', 'Medir: reglas e indicadores', 'Decidir: umbral y Quality Gate', 'Monitorear: repetir por lote'] },
        { type: 'h', text: 'Contar no es medir' },
        { type: 'p', text: 'El perfilado cuenta defectos; la medición los pone en proporción a una población y a una regla. El siguiente código muestra la diferencia con el lote: `isna()` solo ve los nulos, mientras que la regla de completitud también trata la cadena vacía como faltante.' },
        { type: 'code', language: 'python', source: `import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
lote = pd.DataFrame(datos["lote"])
obligatorias = datos["columnas_obligatorias"]

# Perfilado ingenuo: solo cuenta nulos explícitos
print("isna() cuenta:", int(lote[obligatorias].isna().sum().sum()), "celdas vacías")

# Regla de completitud: nulo, cadena vacía o solo espacios
vacias = lote[obligatorias].apply(lambda c: c.str.strip().eq(""))
falta = lote[obligatorias].isna() | vacias
print("la regla cuenta:", int(falta.sum().sum()), "celdas faltantes")
print("cadenas vacías que isna() no ve:", lote.loc[vacias.any(axis=1), "customerID"].tolist())

# Medición: el conteo se convierte en un indicador con denominador explícito
celdas = falta.size
print(f"completitud = {celdas - int(falta.sum().sum())}/{celdas}")`, explanation: '`isna()` cuenta 5 celdas vacías: no detecta la cadena vacía del correo de C03. La regla de completitud (nulo, cadena vacía o solo espacios) cuenta 6. Al dividir las 98 celdas presentes entre las 104 celdas obligatorias (13 registros por 8 atributos) el conteo se convierte en un indicador: 98/104 = 94,2 %. El perfilado aporta la lista de defectos; la medición agrega el denominador y permite compararlos con un umbral.', output: `isna() cuenta: 5 celdas vacías
la regla cuenta: 6 celdas faltantes
cadenas vacías que isna() no ve: ['C03']
completitud = 98/104` }
      ],
      aplicacion: [
        { type: 'h', text: 'Qué cambia al medir' },
        { type: 'list', items: [
            '**Denominador explícito:** «6 celdas vacías» no dice si es mucho o poco; «98 de 104 celdas presentes» sí permite compararlo con otro lote o con un umbral.',
            '**Regla escrita:** quién decide qué es un faltante, un correo válido o una inconsistencia deja de ser implícito. Dos personas aplicando la misma regla obtienen el mismo número.',
            '**Medir antes y después:** una transformación puede mejorar un indicador y empeorar otro. En este lote, aislar C07 y C12 baja la completitud de 94,2 % a 93,8 % porque salen filas completas del denominador (se explica en la diapositiva de completitud).',
            '**Registro de la decisión:** lo que se mide y lo que se cambia queda documentado, como en el registro de transformaciones de la Clase 02, para poder auditarlo y repetirlo.'
          ] },
        { type: 'callout', tone: 'error', title: 'Error frecuente', text: 'Concluir que un dato «limpio» es un dato «de calidad». Limpiar es una operación sobre los datos; la calidad se mide frente a una regla y a un propósito, con un indicador que se puede comparar antes y después.' },
        { type: 'callout', tone: 'info', title: 'Dónde se sitúa cada clase', text: 'La Clase 04 llevará estos datos a la integración (almacén, lago, virtualización) y la Clase 05 a modelos de aprendizaje automático; en ambos casos la calidad medida aquí es la condición de partida.' }
      ],
      repaso: [
        { type: 'question', prompt: 'En el lote, `isna()` cuenta 5 celdas vacías y la regla de completitud cuenta 6. ¿Qué explica la diferencia y por qué importa?', answer: 'La diferencia es el correo de C03, que llega como cadena vacía y no como nulo. `isna()` solo reconoce los nulos explícitos; la regla de completitud define faltante como nulo, cadena vacía o solo espacios. Importa porque el indicador depende de la definición: con 5 celdas la completitud sería 99/104 = 95,2 %, que superaría el umbral ilustrativo de 95 % y ocultaría un defecto real. Por eso la regla debe escribirse y aplicarse igual cada vez.' },
        { type: 'question', prompt: 'Una compañera dice: «ya limpié el lote, así que su calidad es alta». ¿Qué le responderías?', answer: 'Que limpiar y medir son actividades distintas. La limpieza transforma los datos; la calidad se evalúa con reglas, denominadores y un umbral ligado al propósito. Además, una limpieza puede empeorar un indicador: al aislar C07 y C12 la completitud pasa de 94,2 % a 93,8 %. Hay que medir antes y después y registrar qué cambió.' },
        { type: 'question', prompt: 'Explica con tus palabras qué aporta cada una de las tres clases (01, 02 y 03) a una misma tabla de clientes.', answer: 'La Clase 01 describe la tabla: tipos, nulos, duplicados y categorías. La Clase 02 decide qué hacer con lo encontrado y deja un registro de transformaciones con su impacto. La Clase 03 mide la calidad con reglas e indicadores que tienen numerador, denominador y umbral, y con ellos decide si el lote es aceptable para su propósito.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 41 (calidad y gobernanza se trabajan conjuntamente; métricas definidas por el marco) y pp. 54–55 (eje de calidad e integridad)' },
            { label: 'Clases 01 y 02 de esta plataforma: perfilamiento y registro de transformaciones' }
          ] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 3 */
  'calidad-integridad': {
    kind: 'academic',
    context: 'Calidad, integridad y confiabilidad se mencionan juntas, pero responden preguntas distintas. Aquí se separan con ejemplos del lote para saber cuál estás evaluando en cada momento.',
    concepts: ['calidad-datos', 'adecuacion-proposito', 'integridad-datos', 'confiabilidad-datos', 'exactitud-datos'],
    guide: { section: '03–04. Calidad, integridad y adecuación al propósito' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Calidad como adecuación al propósito' },
        { type: 'p', text: 'El libro sostiene que la calidad de los datos depende de su uso para un propósito específico («Adquisición, gestión y gobernanza de datos», p. 56, a partir de Nicholson et al., 2025). Esa idea se conoce como *fitness for use*: un mismo dato puede ser suficiente para un uso e insuficiente para otro. Por eso la calidad no se declara en abstracto: se define para un propósito y se mide con reglas.' },
        { type: 'h', text: 'Integridad de datos' },
        { type: 'p', text: 'El glosario del libro entiende la integridad como el estado en que los datos no han sido alterados indebidamente y se mantienen completos y confiables en el tiempo («Adquisición, gestión y gobernanza de datos», p. 95). En bases de datos esa idea se concreta en restricciones: claves únicas, referencias que existen, valores dentro de un dominio y reglas de negocio; los cuatro tipos se estudian en la diapositiva de integridad.' },
        { type: 'table', caption: 'Cuatro conceptos que se confunden', headers: ['Concepto', 'Pregunta que responde', 'Ejemplo en el lote'], rows: [
            ['Calidad (adecuación al propósito)', '¿El dato sirve para el uso previsto?', 'Para avisar por correo, el correo importa (11 de 13 presentes); para contar clientes por tipo de contrato, no.'],
            ['Integridad', '¿Los datos se mantienen completos, sin alteraciones indebidas y coherentes con sus restricciones (esto último, elaboración de la clase)?', 'C07 aparece con dos filas distintas bajo la misma clave; la factura F007 apunta a un cliente C99 que no existe.'],
            ['Exactitud (una dimensión de calidad)', '¿El dato representa el valor verdadero?', 'C04 figura con cargo mensual 42,30 y el contrato verificado dice 45,30.'],
            ['Confiabilidad (elaboración didáctica)', '¿Puedo apoyar una decisión en este dato?', 'Depende de la calidad medida y de saber de dónde viene y quién lo cambió (trazabilidad y linaje).']
          ] },
        { type: 'p', text: 'Los conceptos se cruzan sin coincidir. **C04** cumple tipo, rango y formato (es un número positivo con dos decimales), de modo que no viola ninguna restricción, y aun así no coincide con el contrato: es válido pero inexacto. **C12** tiene todos sus campos presentes y no es utilizable: su `TotalCharges` es «1O5.20», con la letra O en lugar de un cero. Un dato puede estar completo y ser inválido, íntegro y ser inexacto, o exacto y llegar tarde.' },
        { type: 'callout', tone: 'warning', title: 'Límite', text: 'Esta distinción es didáctica. Algunos textos usan «integridad» como sinónimo de calidad global o de seguridad (que nadie modifique el dato sin autorización). Aquí se usa en el sentido del glosario institucional y de las restricciones de bases de datos.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Un mismo lote, tres propósitos' },
        { type: 'table', caption: 'El propósito decide qué indicador pesa', headers: ['Propósito', 'Qué se necesita del dato', 'Indicadores del lote que importan'], rows: [
            ['Enviar avisos por correo', 'Correo presente y bien formado', 'Completitud del correo 11/13 = 84,6 %; validez del correo 10/11 = 90,9 % (C09 sin @).'],
            ['Facturar', 'Cargo mensual correcto y cliente existente', 'Exactitud de `MonthlyCharges` 7/8 = 87,5 %; integridad referencial 7/8 = 87,5 % (F007 huérfana).'],
            ['Estimar la antigüedad promedio', '`tenure` presente y coherente', 'Completitud de `tenure` 12/13 = 92,3 %; C07 sin antigüedad y con dos filas conflictivas.']
          ] },
        { type: 'p', text: 'Cada fila exige reglas, umbrales y criticidades distintos. Un lote puede ser aceptable para estimar antigüedades y no serlo para facturar. Antes de escribir reglas, conviene responder cuatro preguntas: ¿quién usará el dato?, ¿para decidir qué?, ¿qué error cuesta más? y ¿qué dimensión es crítica para ese uso? El libro recuerda además que los costos de la mala calidad existen y que la calidad no es opcional («Adquisición, gestión y gobernanza de datos», p. 60).' },
        { type: 'callout', tone: 'error', title: 'Error frecuente', text: 'Perseguir «100 % de calidad» sin propósito. Una regla que no responde a un uso concreto consume esfuerzo y puede ocultar las que sí importan; por eso las reglas y umbrales se fijan según el propósito y el riesgo, y se revisan.' },
        { type: 'callout', tone: 'tip', title: 'Criterio de aplicación', text: 'Escribe el propósito en una frase («facturar a clientes activos») antes de elegir dimensiones. Si no puedes decir para qué se usará el dato, no puedes decidir qué significa que tenga calidad suficiente.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿Puede un dato tener integridad y no ser exacto? Justifica con un caso del lote.', answer: 'Sí. C04 respeta tipo, rango y formato, y ninguna restricción lo rechaza, pero su cargo mensual (42,30) no coincide con el contrato verificado (45,30). Las restricciones comprueban que el valor sea posible; la exactitud exige compararlo con una fuente de referencia sobre la realidad.' },
        { type: 'question', prompt: 'El mismo lote se usa para facturar y para estimar la antigüedad promedio. ¿Por qué el veredicto de calidad puede ser distinto?', answer: 'Porque la calidad es adecuación al propósito. Para facturar importan la exactitud del cargo (7/8 = 87,5 %) y la integridad referencial (7/8 = 87,5 %), con umbrales exigentes. Para estimar antigüedades importan la completitud y la coherencia de `tenure`. Un indicador que pasa para un uso puede fallar para otro, porque el umbral y la criticidad dependen del riesgo del uso.' },
        { type: 'question', prompt: '¿Por qué «100 % de calidad» no es un objetivo razonable por defecto?', answer: 'Porque la calidad se define respecto de un propósito y de un costo. Exigir 100 % en todas las reglas ignora cuáles errores cuestan más y puede hacer imposible cualquier carga de datos. Lo razonable es fijar umbrales según el riesgo, marcar como críticas solo las reglas cuyo fallo es inaceptable y revisar el criterio cuando cambia el uso.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 56 (calidad según el propósito; Nicholson et al., 2025), p. 60 (costos de la mala calidad) y p. 95 (glosario: integridad de datos)' },
            { label: 'Wang, R. Y., & Strong, D. M. (1996). Beyond accuracy: What data quality means to data consumers. Journal of Management Information Systems, 12(4), 5–33 (literatura externa)' }
          ] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 4 */
  'perfilar-validar-evaluar': {
    kind: 'academic',
    context: 'Perfilar, limpiar, validar y evaluar calidad son cuatro actividades distintas que a veces se llaman igual. Distinguirlas evita medir mal y permite ubicar cada paso en el ciclo de trabajo.',
    concepts: ['data-profiling', 'limpieza-datos', 'validacion-datos', 'validacion-esquema', 'regla-calidad', 'indicador-calidad'],
    guide: { section: '03–04. Calidad, integridad y adecuación al propósito' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Cuatro verbos, cuatro resultados' },
        { type: 'table', caption: 'Qué hace cada actividad con los datos', headers: ['Actividad', 'Pregunta', '¿Modifica los datos?', 'Salida', 'Ejemplo en el lote'], rows: [
            ['Perfilar', '¿Qué hay?', 'No', 'Descripción: tipos, nulos, duplicados, categorías', 'C07 aparece dos veces; `Contract` tiene la categoría «Three year».'],
            ['Limpiar', '¿Qué cambio y con qué evidencia?', 'Sí', 'Datos ajustados y registro de transformaciones', 'Corregir C04 con el contrato verificado.'],
            ['Validar', '¿Este registro cumple la regla?', 'No (acepta, marca o rechaza)', 'Decisión por registro', 'C09 no pasa: su correo no tiene arroba.'],
            ['Evaluar calidad', '¿Cuánto cumple el lote y alcanza el umbral?', 'No', 'Indicador con numerador, denominador y umbral', 'Validez del correo: 10/11 = 90,9 %.']
          ] },
        { type: 'p', text: 'El libro describe la **validación** como la verificación de requisitos de formato, integridad y lógica: campos completos, fechas correctas, rangos, duplicados, una edad que no sea negativa o un código que exista en el catálogo maestro («Adquisición, gestión y gobernanza de datos», p. 58). Validar actúa sobre cada registro y produce una decisión; **evaluar** resume el lote en un indicador. Se parecen porque usan las mismas reglas, y por eso se confunden.' },
        { type: 'flow', caption: 'Del defecto al indicador', steps: [
            'Perfilar: detectar el defecto',
            'Regla: declarar la condición de conformidad',
            'Validar: decidir por registro',
            'Evaluar: contar conformes y evaluados',
            'Decidir: comparar con el umbral'
          ] },
        { type: 'code', language: 'python', source: `import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
lote = pd.DataFrame(datos["lote"])
patron = r"^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$"

correo = lote["email"].fillna("").str.strip()
presente = correo.ne("")
valido = correo.str.match(patron)

# VALIDAR: decisión por registro (pasa o se marca)
lote["email_ok"] = presente & valido
print(lote.loc[presente & ~valido, ["customerID", "email"]].to_string(index=False))

# EVALUAR: el lote se resume en un indicador con numerador y denominador
print(f"validez del correo: {int((presente & valido).sum())}/{int(presente.sum())} = {(presente & valido).sum() / presente.sum():.1%}")`, explanation: 'La validación marca por registro: solo C09 tiene un correo presente que no cumple el patrón. La evaluación resume el mismo resultado como 10 correos válidos de 11 presentes, es decir, 90,9 % (Python imprime el punto decimal). Los dos que no entran en el denominador, C03 (cadena vacía) y C06 (nulo), no se juzgan aquí: son faltantes y corresponden a completitud.', output: `customerID          email
       C09 c09correo.test
validez del correo: 10/11 = 90.9%` }
      ],
      aplicacion: [
        { type: 'h', text: 'Dónde ocurre cada paso' },
        { type: 'list', items: [
            '**Perfilar y evaluar no cambian los datos:** producen información. Por eso pueden ejecutarse tantas veces como haga falta, incluso sobre la fuente original.',
            '**Validar puede rechazar:** en la entrada de un proceso decide si un registro continúa, se aísla o vuelve al origen. Es una decisión operativa por registro.',
            '**Limpiar siempre se registra:** cada cambio queda con su motivo y su evidencia; sin ese registro no hay forma de auditar ni de repetir.',
            '**Evaluar se repite después de cada cambio:** el indicador antes y después de una limpieza es la evidencia de su efecto.'
          ] },
        { type: 'callout', tone: 'error', title: 'Error frecuente', text: 'Reportar como «calidad» el conteo de registros que fallaron la validación, sin denominador ni regla. «Falló 1 correo» no dice si es el 1 % o el 50 % del lote ni a qué población se aplica.' },
        { type: 'callout', tone: 'tip', title: 'Criterio de aplicación', text: 'Si la respuesta es un sí o un no por registro, estás validando. Si es un porcentaje del lote con su umbral, estás evaluando. Si cambia los valores, estás limpiando.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Clasifica cada acción como perfilar, limpiar, validar o evaluar: a) listar las categorías de `Contract`; b) cambiar «One year» por «Two year» en C06 con el contrato en mano; c) rechazar la factura F008 porque no tiene cliente; d) informar que la integridad referencial es 7/8 = 87,5 %.', answer: 'a) Perfilar: describe sin modificar. b) Limpiar: modifica un valor con evidencia y debe registrarse. c) Validar: decisión por registro según una regla (clave foránea obligatoria). d) Evaluar: resume el lote en un indicador con numerador (7 facturas con cliente existente) y denominador (8 facturas con clave informada).' },
        { type: 'question', prompt: 'La validación del correo marca solo a C09, pero la validez del correo es 10/11 y no 12/13. ¿Por qué?', answer: 'Porque la validez se calcula sobre los correos presentes. C03 (cadena vacía) y C06 (nulo) no tienen correo que validar: son faltantes y se miden en completitud. Entran en el denominador los 11 correos presentes, y de ellos 10 cumplen el patrón. Usar 13 como denominador mezclaría dos dimensiones distintas.' },
        { type: 'question', prompt: '¿Por qué el resultado de evaluar no debe confundirse con haber limpiado?', answer: 'Porque evaluar solo mide: dice cuánto cumple el lote. La limpieza cambia los datos y puede mejorar o empeorar los indicadores. La secuencia correcta es medir, limpiar con registro y volver a medir, de modo que el cambio de indicador sea la evidencia del efecto.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 58 (validación: requisitos de formato, integridad y lógica)' },
            { label: 'Documentación oficial de Pandas: Series.str.match', href: 'https://pandas.pydata.org/docs/reference/api/pandas.Series.str.match.html' }
          ] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 5 */
  'dimensiones-calidad': {
    kind: 'academic',
    context: 'Una dimensión de calidad es un aspecto medible de los datos. El libro destaca tres; la literatura externa añade otras. Aquí se muestran todas con su fuente y con un indicador del lote.',
    concepts: ['dimension-calidad', 'exactitud-datos', 'completitud-datos', 'consistencia-datos', 'validez-datos', 'unicidad-datos', 'oportunidad-datos'],
    guide: { section: '05–09. Dimensiones de calidad y el modelo ISO/IEC 25012' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Qué es una dimensión' },
        { type: 'p', text: 'Una dimensión agrupa un tipo de defecto bajo una pregunta medible: «¿están los datos?», «¿son correctos?», «¿se contradicen?». Cada dimensión se materializa en reglas e indicadores propios. El libro identifica tres dimensiones **comúnmente aceptadas** (exactitud, completitud y consistencia), aclara que **no son las únicas** y recuerda que la primera verificación de calidad se hace conforme a ISO/IEC 25012 («Adquisición, gestión y gobernanza de datos», p. 56, con Pontes y Albuquerque, 2021).' },
        { type: 'table', caption: 'Dimensiones y su fuente', headers: ['Dimensión', 'Origen en la clase', 'Pregunta', 'Indicador (lote de 13 filas)'], rows: [
            ['Exactitud (Accuracy)', 'Institucional (el libro la llama «precisión»), p. 57', '¿Representa el valor verdadero?', '5/8 = 62,5 % (cobertura 8/13 = 61,5 %)'],
            ['Completitud (Completeness)', 'Institucional, p. 57', '¿Están los datos obligatorios?', '98/104 = 94,2 % de celdas; 8/13 = 61,5 % de registros'],
            ['Consistencia (Consistency)', 'Institucional, pp. 57–58', '¿Hay contradicciones?', '8/9 = 88,9 % (4 no evaluables)'],
            ['Validez (Validity)', 'Ampliación de literatura externa (DAMA-DMBOK)', '¿Cumple tipo, formato y dominio?', '95/98 = 96,9 %'],
            ['Unicidad (Uniqueness)', 'Ampliación de literatura externa', '¿Cada entidad aparece una sola vez?', '12/13 = 92,3 %'],
            ['Oportunidad (Timeliness)', 'Ampliación de literatura externa', '¿Está disponible y actualizado cuando se necesita?', 'No se calcula con este lote: exige una fecha de referencia y una expectativa de actualización']
          ] },
        { type: 'p', text: 'La literatura sobre calidad de datos insiste en que la calidad tiene muchas facetas y en que sus dimensiones se eligen según los consumidores del dato (Wang y Strong, 1996). Por eso la lista es abierta: una organización incorpora la dimensión que su propósito exige, la define con una regla y la mide.' },
        { type: 'callout', tone: 'warning', title: 'Palabras que se confunden', text: 'El libro llama «precisión (Accuracy)» a lo que esta clase llama exactitud (Accuracy), para no confundirla con *Precision* en el sentido de repetibilidad de las mediciones o de métrica de clasificación (diapositiva de contingencia). Las citas del libro conservan su palabra.' },
        { type: 'code', language: 'python', source: `import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
lote = pd.DataFrame(datos["lote"])
obligatorias = datos["columnas_obligatorias"]
dom = datos["dominios"]
patron = r"^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$"

# Unicidad (literatura externa): claves distintas / registros
print(f"unicidad de customerID: {lote['customerID'].nunique()}/{len(lote)} = {lote['customerID'].nunique() / len(lote):.1%}")

# Validez (literatura externa): se evalúan solo las celdas presentes
falta = lote[obligatorias].isna() | lote[obligatorias].apply(lambda c: c.str.strip().eq(""))
reglas = {
    "customerID": lambda s: s.str.match(r"^C\\d{2}$"),
    "gender": lambda s: s.isin(dom["gender"]),
    "Contract": lambda s: s.isin(dom["Contract"]),
    "tenure": lambda s: s.str.match(r"^\\d+$"),
    "MonthlyCharges": lambda s: pd.to_numeric(s, errors="coerce") > 0,
    "TotalCharges": lambda s: pd.to_numeric(s, errors="coerce") >= 0,
    "email": lambda s: s.str.match(patron),
    "Churn": lambda s: s.isin(dom["Churn"]),
}
presentes = validas = 0
for col in obligatorias:
    ok = reglas[col](lote[col].fillna("")) & ~falta[col]
    presentes += int((~falta[col]).sum())
    validas += int(ok.sum())
    for i in lote.index[~falta[col] & ~ok]:
        print("inválida:", lote.loc[i, "customerID"], col, repr(lote.loc[i, col]))
print(f"validez: {validas}/{presentes} = {validas / presentes:.1%}")`, explanation: 'Dos dimensiones externas calculadas con el lote. La unicidad de `customerID` es 12/13 = 92,3 % porque C07 aparece dos veces. La validez evalúa solo las 98 celdas presentes y encuentra tres inválidas: `Contract` «Three year» de C10 (fuera del catálogo), `TotalCharges` «1O5.20» de C12 (no numérico) y el correo de C09 (sin arroba), lo que da 95/98 = 96,9 %. Las celdas vacías no se cuentan como inválidas: son faltantes y pertenecen a completitud.', output: `unicidad de customerID: 12/13 = 92.3%
inválida: C10 Contract 'Three year'
inválida: C12 TotalCharges '1O5.20'
inválida: C09 email 'c09correo.test'
validez: 95/98 = 96.9%` }
      ],
      aplicacion: [
        { type: 'h', text: 'Un defecto, una dimensión dueña' },
        { type: 'p', text: 'Para que los indicadores no se solapen, cada defecto se asigna a la dimensión que lo mide. El correo vacío de C03 es un problema de **completitud**; el correo sin arroba de C09, de **validez**; el cargo 42,30 de C04, de **exactitud**; la pareja `tenure` 24 y `TotalCharges` 45,00 de C11, de **consistencia**; la repetición de C07, de **unicidad**. Un mismo registro puede aparecer en varias dimensiones, como C10, que viola el dominio de `Contract` y además discrepa del contrato, pero cada indicador responde su propia pregunta.' },
        { type: 'callout', tone: 'info', title: 'Validez no es exactitud', text: 'Un valor puede estar dentro del dominio y ser falso (C04: 42,30 es un cargo posible pero incorrecto) o ser inválido sin que se pueda decir que sea inexacto (el correo de C09 incumple el formato, pero no hay una fuente de referencia con el correo verdadero). Algunas fuentes, como Batini y Scannapieco (2016), distinguen exactitud sintáctica y semántica; en esta clase la primera se mide como validez y la segunda como exactitud.' },
        { type: 'callout', tone: 'error', title: 'Error frecuente', text: 'Elegir las dimensiones por costumbre en lugar de por propósito. Si la decisión depende de la actualidad del dato, medir solo completitud y exactitud deja sin cubrir la oportunidad.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Menciona las tres dimensiones del libro y dos dimensiones complementarias, indicando de dónde proviene cada grupo.', answer: 'Las del libro («Adquisición, gestión y gobernanza de datos», pp. 56–57) son exactitud (que el libro llama precisión), completitud y consistencia. Dos complementarias son validez y unicidad, que proceden de la literatura externa sobre gestión de datos (por ejemplo, DAMA-DMBOK) y se rotulan así en la clase. El libro aclara que las tres no son las únicas dimensiones.' },
        { type: 'question', prompt: 'C10 aparece en validez y en exactitud. ¿Se está contando dos veces el mismo error?', answer: 'No. Son dos preguntas distintas sobre el mismo registro. En validez, «Three year» no pertenece al catálogo de `Contract`, así que es inválido. En exactitud, el contrato verificado dice «Two year», así que el valor no representa la realidad. Un valor puede fallar una, la otra o ambas; cada indicador tiene su numerador y su denominador y no se suman entre sí.' },
        { type: 'question', prompt: 'El correo de C09 no tiene arroba. ¿Se puede afirmar que es inexacto?', answer: 'No. Incumple la regla de formato (validez), pero la exactitud exige una fuente de referencia con el valor verdadero y el lote no la tiene para el correo. Lo correcto es decir que es inválido y que su exactitud es indeterminable; se solicita la corrección al origen.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 56 (tres dimensiones comúnmente aceptadas; ISO/IEC 25012) y pp. 57–58 (definiciones)' },
            { label: 'DAMA International (2017). DAMA-DMBOK: Data Management Body of Knowledge (2.ª ed.). Technics Publications (literatura externa: validez, unicidad, oportunidad)' },
            { label: 'Wang, R. Y., & Strong, D. M. (1996). Beyond accuracy: What data quality means to data consumers. Journal of Management Information Systems, 12(4), 5–33' },
            { label: 'Batini, C., & Scannapieco, M. (2016). Data and Information Quality. Springer' }
          ] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 6 */
  'exactitud': {
    kind: 'academic',
    context: 'La exactitud responde si el dato representa el valor verdadero. Solo puede medirse contra una fuente de referencia verificada, por lo que su indicador siempre se acompaña de la cobertura de esa verificación.',
    concepts: ['exactitud-datos', 'fuente-referencia', 'cobertura-verificacion', 'registro-no-evaluable', 'precision-medicion', 'regla-calidad', 'indicador-calidad'],
    guide: { section: '05–09. Dimensiones de calidad y el modelo ISO/IEC 25012' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Definición' },
        { type: 'p', text: 'El libro define la **precisión (Accuracy)** como qué tanto el dato representa el valor verdadero, y propone dos vías de evaluación: comparar con una fuente verificable o aplicar métodos estadísticos para detectar atípicos («Adquisición, gestión y gobernanza de datos», p. 57). Esta clase usa el nombre **exactitud (Accuracy)** para distinguirla de *Precision*, la repetibilidad de las mediciones, y mantiene la palabra «precisión» solo en las citas del libro.' },
        { type: 'h', text: 'Propósito' },
        { type: 'p', text: 'Responde si lo que está registrado coincide con la realidad que describe. Es la dimensión que más cuesta verificar, porque exige saber cuál es el valor verdadero; sin una fuente de referencia, lo único que se puede decir es que un valor es plausible o válido, no que sea correcto.' },
        { type: 'callout', tone: 'warning', title: 'Exactitud no es validación de formato', text: 'Que `42.30` sea un número positivo con dos decimales es validez. Que sea el cargo mensual real del cliente es exactitud, y solo se sabe comparándolo con el contrato firmado (45,30). Un dato que no está en la fuente de referencia no es incorrecto: está **no verificado**, y el indicador no lo cuenta ni como acierto ni como error.' },
        { type: 'h', text: 'Regla de evaluación' },
        { type: 'p', text: 'La fuente de referencia sintética son ocho contratos firmados y verificados que cubren solo una parte de los clientes. Para cada fila del lote cuyo `customerID` existe en la referencia se comparan dos atributos: `Contract` (texto idéntico) y `MonthlyCharges` (redondeado a dos decimales). La fila **coincide** si ambos atributos coinciden; si alguno difiere, es una **discrepancia**. Las filas sin contrato en la referencia quedan **sin verificar**.' },
        { type: 'table', caption: 'Conteos con el lote de 13 filas', headers: ['Concepto', 'Cantidad', 'Filas'], rows: [
            ['Filas del lote', '13', 'C01 a C12, con C07 dos veces'],
            ['Verificables (denominador)', '8', 'C01, C02, C03, C04, C06, C09, C10, C11'],
            ['Coinciden (numerador)', '5', 'C01, C02, C03, C09, C11'],
            ['Discrepan', '3', 'C04 (cargo 42,30 frente a 45,30), C06 (contrato One year frente a Two year), C10 (Three year frente a Two year)'],
            ['Sin verificar', '5', 'C05, C07, C07·2, C08, C12 (no tienen contrato en la referencia)']
          ] },
        { type: 'formula', expression: `Exactitud (%) = coincidencias confirmadas ÷ registros verificables × 100
Cobertura (%) = registros verificables ÷ registros del lote × 100`, explanation: 'Numerador: filas verificables cuyos atributos comparados coinciden con la referencia. Denominador: filas que existen en la referencia, no todas las del lote. La cobertura dice qué parte del lote pudo comprobarse.' },
        { type: 'table', caption: 'Resultado y lectura', headers: ['Indicador', 'Cálculo', 'Resultado'], rows: [
            ['Exactitud por registro', '5 / 8', '62,5 %'],
            ['Cobertura de verificación', '8 / 13', '61,5 %'],
            ['Exactitud de `Contract`', '6 / 8', '75,0 %'],
            ['Exactitud de `MonthlyCharges`', '7 / 8', '87,5 %']
          ] },
        { type: 'code', language: 'python', source: `import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
lote = pd.DataFrame(datos["lote"])                      # 13 filas; los números llegan como texto
ref = pd.DataFrame(datos["referencia"]["registros"])    # contratos verificados (8 clientes)

# Solo se pueden comparar los clientes que existen en la referencia
cmp = lote.merge(ref, on="customerID", how="left", suffixes=("", "_ref"), indicator=True)
ver = cmp[cmp["_merge"] == "both"].copy()

ver["contract_ok"] = ver["Contract"] == ver["Contract_ref"]
ver["monthly_ok"] = pd.to_numeric(ver["MonthlyCharges"]).round(2) == ver["MonthlyCharges_ref"].round(2)
ver["exacto"] = ver["contract_ok"] & ver["monthly_ok"]

verificables = len(ver)
coinciden = int(ver["exacto"].sum())
print(f"cobertura: {verificables}/{len(lote)} = {verificables / len(lote):.1%}")
print(f"exactitud: {coinciden}/{verificables} = {coinciden / verificables:.1%}")
print(f"Contract: {int(ver['contract_ok'].sum())}/{verificables} | MonthlyCharges: {int(ver['monthly_ok'].sum())}/{verificables}")
print(ver.loc[~ver["exacto"], ["customerID", "Contract", "Contract_ref", "MonthlyCharges", "MonthlyCharges_ref"]].to_string(index=False))
print("sin verificar:", cmp.loc[cmp["_merge"] == "left_only", "customerID"].tolist())`, explanation: 'El `merge` con `indicator=True` separa las filas presentes en la referencia (`both`) de las que no lo están (`left_only`). Solo las primeras forman el denominador: 8 de 13, cobertura 61,5 %. De esas 8, 5 coinciden en los dos atributos: exactitud 62,5 % (Python imprime el punto decimal). Por atributo, `Contract` acierta 6 de 8 y `MonthlyCharges` 7 de 8. La lista «sin verificar» muestra C07 dos veces porque son dos filas. Los valores se comparan como texto y número según su tipo; el cargo se redondea a dos decimales para evitar diferencias de coma flotante.', output: `cobertura: 8/13 = 61.5%
exactitud: 5/8 = 62.5%
Contract: 6/8 | MonthlyCharges: 7/8
customerID   Contract Contract_ref MonthlyCharges  MonthlyCharges_ref
       C04   Two year     Two year          42.30                45.3
       C06   One year     Two year          89.10                89.1
       C10 Three year     Two year          65.00                65.0
sin verificar: ['C05', 'C07', 'C08', 'C12', 'C07']` },
        { type: 'code', language: 'sql', source: `SELECT COUNT(*) AS verificables,
       SUM(CASE WHEN l.Contract = r.Contract
                 AND ROUND(CAST(l.MonthlyCharges AS REAL), 2) = ROUND(r.MonthlyCharges, 2)
                THEN 1 ELSE 0 END) AS coinciden
FROM lote AS l
JOIN referencia AS r ON r.customerID = l.customerID;`, explanation: 'El `JOIN` interno deja solo las filas con contrato en la referencia, que son los verificables, y la suma condicional cuenta las que coinciden: 8 verificables y 5 coinciden. Un `LEFT JOIN` con la condición `r.customerID IS NULL` listaría las no verificadas.', output: `verificables | coinciden
8 | 5` }
      ],
      aplicacion: [
        { type: 'h', text: 'Interpretación' },
        { type: 'p', text: 'El 62,5 % no significa que el 62,5 % de todo el lote sea correcto. Significa que, **de los 8 registros que se pudieron comprobar**, 5 coinciden y 3 no. Los otros 5 registros son una incógnita: pueden estar bien o mal. Con el umbral ilustrativo de 95 % (criticidad crítica) la regla no pasa, y hay evidencia concreta para actuar: C04, C06 y C10 tienen un valor distinto al contrato y pueden corregirse con ese mismo contrato como evidencia.' },
        { type: 'p', text: 'Tras la remediación de referencia (corregir C04, C06 y C10; aislar C12 y las dos filas de C07), el lote de 10 filas tiene exactitud 8/8 = 100 %, pero la cobertura es 8/10 = 80,0 %: C05 y C08 siguen sin verificar. Un 100 % con cobertura parcial es una afirmación sobre lo comprobado, no sobre todo el lote. Para ampliar la cobertura se necesita ampliar la fuente de referencia, no cambiar el indicador. Además, esa exactitud posterior no es una verificación independiente: se corrigió con la misma referencia con que se mide, así que confirma que las correcciones se aplicaron y no que los valores sean verdaderos.' },
        { type: 'h', text: 'Limitaciones' },
        { type: 'list', items: [
            '**La referencia puede estar equivocada o desactualizada:** la exactitud mide la coincidencia con la fuente, no con la realidad en sí. Por eso se habla de «fuente de referencia verificada» y se documenta quién la mantiene.',
            '**Solo se comparan los atributos presentes en la referencia:** C09 y C11 figuran como confirmados porque sus `Contract` y `MonthlyCharges` coinciden, aunque C09 tenga un correo inválido y C11 sea inconsistente; esos defectos pertenecen a otras dimensiones.',
            '**Los métodos estadísticos son otra vía:** un valor atípico sugiere un posible error, pero no prueba que sea falso ni que los valores normales sean verdaderos («Adquisición, gestión y gobernanza de datos», p. 57).',
            '**La cobertura no es una muestra aleatoria:** los ocho verificables no representan necesariamente a los cinco restantes, así que el porcentaje no se extrapola.'
          ] },
        { type: 'callout', tone: 'error', title: 'Errores frecuentes', text: 'a) Dividir entre 13: 5/13 = 38,5 % mezcla lo desconocido con lo incorrecto. b) Informar la exactitud sin la cobertura. c) Contar un valor «no verificado» como error. d) Confundir un valor válido en formato con un valor correcto. e) Corregir sin evidencia: solo se modifica un valor cuando una fuente de referencia lo respalda.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿Por qué el denominador de la exactitud es 8 y no 13?', answer: 'Porque la exactitud solo puede evaluarse donde existe una fuente de referencia verificada. Ocho clientes tienen contrato; para los otros cinco registros (C05, C07 dos veces, C08, C12) no se sabe si el dato es correcto. Incluirlos como errores falsearía el indicador (5/13 = 38,5 %) y como aciertos también. Se informa la exactitud sobre los verificables (5/8 = 62,5 %) y, aparte, la cobertura (8/13 = 61,5 %).' },
        { type: 'question', prompt: 'Si se obtuvieran contratos de C05 y C08 y ambos coincidieran con el lote, ¿cuáles serían la exactitud y la cobertura del lote de 13 filas? (Es un supuesto para practicar, no un dato del lote.)', answer: 'Los verificables pasarían de 8 a 10 y los que coinciden de 5 a 7. La exactitud sería 7/10 = 70,0 % y la cobertura 10/13 = 76,9 %. La exactitud sube de 62,5 % a 70,0 % porque se añaden dos aciertos al numerador y al denominador, y la cobertura mejora de 61,5 % a 76,9 %. Lo importante es que el indicador se calcula siempre sobre lo verificable y que la cobertura se informa aparte.' },
        { type: 'question', prompt: 'Un compañero afirma que `MonthlyCharges` de C04 es exacto porque es un número positivo con dos decimales. ¿Qué dimensión está usando y qué le falta?', answer: 'Está usando validez (tipo, rango y formato). Para hablar de exactitud le falta una fuente de referencia: el contrato verificado de C04 dice 45,30, así que el 42,30 del lote no coincide. Es un valor válido pero inexacto, y la discrepancia solo aparece al compararlo con la referencia.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 57 (precisión / Accuracy: valor verdadero; fuente verificable o métodos estadísticos)' },
            { label: 'Batini, C., & Scannapieco, M. (2016). Data and Information Quality. Springer (literatura externa)' },
            { label: 'Documentación oficial de Pandas: DataFrame.merge e indicador de coincidencia', href: 'https://pandas.pydata.org/docs/user_guide/merging.html' }
          ] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 7 */
  'completitud': {
    kind: 'academic',
    context: 'La completitud mide si están presentes los datos que la política declara obligatorios. Se calcula a nivel de celda, de columna y de registro, y cada nivel responde una pregunta distinta.',
    concepts: ['completitud-datos', 'valores-faltantes', 'regla-calidad', 'indicador-calidad', 'politica-datos', 'imputacion'],
    guide: { section: '05–09. Dimensiones de calidad y el modelo ISO/IEC 25012' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Definición y propósito' },
        { type: 'p', text: 'El libro define la **completitud (Completeness)** como la presencia de los datos requeridos, y la evalúa a nivel de campo y de registro, considerando solo los atributos obligatorios según la política. Sus indicadores son el porcentaje de faltantes por columna, la proporción de registros incompletos y el grado de obligatoriedad («Adquisición, gestión y gobernanza de datos», p. 57). Responde si el dato que debería estar, está.' },
        { type: 'h', text: 'Regla de evaluación' },
        { type: 'list', items: [
            '**Atributos obligatorios:** `customerID`, `gender`, `Contract`, `tenure`, `MonthlyCharges`, `TotalCharges`, `email` y `Churn` (8). `telefono` es opcional y no entra en el cálculo.',
            '**Faltante:** celda nula, cadena vacía o solo espacios. El correo de C03 llega como cadena vacía y cuenta como faltante.',
            '**Unidad de análisis:** la celda (un registro por un atributo), la columna o el registro completo.'
          ] },
        { type: 'table', caption: 'Tres lecturas de la misma dimensión', headers: ['Nivel', 'Numerador', 'Denominador', 'Resultado'], rows: [
            ['Celdas obligatorias', 'Celdas presentes: 98', 'Registros × atributos obligatorios: 13 × 8 = 104', '98/104 = 94,2 %'],
            ['Registros completos', 'Registros sin faltantes obligatorios: 8', 'Registros: 13', '8/13 = 61,5 %'],
            ['Una columna (`email`)', 'Correos presentes: 11', 'Registros: 13', '11/13 = 84,6 %']
          ] },
        { type: 'formula', expression: `Completitud de celdas (%) = celdas obligatorias presentes ÷ (registros × atributos obligatorios) × 100
Completitud de registros (%) = registros sin faltantes obligatorios ÷ registros × 100
Completitud de columna (%) = valores presentes de la columna ÷ registros × 100`, explanation: 'Los tres usan el mismo criterio de faltante; cambia la unidad que se cuenta. El nombre del indicador debe incluir la unidad.' },
        { type: 'table', caption: 'Las seis celdas faltantes del lote', headers: ['Registro', 'Atributo', 'Forma del faltante'], rows: [
            ['C03', 'email', 'Cadena vacía'],
            ['C05', 'TotalCharges', 'Nulo'],
            ['C06', 'email', 'Nulo'],
            ['C07', 'tenure', 'Nulo'],
            ['C08', 'gender', 'Nulo'],
            ['C08', 'MonthlyCharges', 'Nulo']
          ] },
        { type: 'p', text: 'Hay 6 celdas faltantes en 5 registros (C03, C05, C06, C07 y C08; C08 tiene dos). Por eso el 94,2 % de celdas convive con un 61,5 % de registros completos: 5 de 13 registros no pueden usarse en un análisis que requiera todos los atributos. Por columna, `email` es la más débil (11/13 = 84,6 %); `gender`, `tenure`, `MonthlyCharges` y `TotalCharges` tienen 12/13 = 92,3 % y las demás 13/13 = 100 %.' },
        { type: 'code', language: 'python', source: `import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
lote = pd.DataFrame(datos["lote"])
obligatorias = datos["columnas_obligatorias"]          # \`telefono\` es opcional y no entra

campos = lote[obligatorias]
falta = campos.isna() | campos.apply(lambda col: col.str.strip().eq(""))   # nulo o cadena vacía

celdas = falta.size
presentes = int((~falta).sum().sum())
print(f"celdas: {presentes}/{celdas} = {presentes / celdas:.1%}")

por_columna = (~falta).sum()
print((por_columna.astype(str) + "/" + str(len(lote))).to_string())

completos = int((~falta).all(axis=1).sum())
print(f"registros completos: {completos}/{len(lote)} = {completos / len(lote):.1%}")
print("celdas faltantes:", [(lote.loc[i, "customerID"], obligatorias[j]) for i, j in zip(*falta.values.nonzero())])`, explanation: 'La condición `isna() | strip() == ""` trata nulos y cadenas vacías como faltantes. `falta.size` es 104 (13 filas por 8 columnas) y `(~falta).sum().sum()` es 98. El conteo por columna muestra que `email` tiene 11 de 13. `all(axis=1)` identifica los registros sin ningún faltante: 8 de 13. La última línea lista las celdas faltantes con el identificador del registro. Python imprime el punto decimal.', output: `celdas: 98/104 = 94.2%
customerID        13/13
gender            12/13
Contract          13/13
tenure            12/13
MonthlyCharges    12/13
TotalCharges      12/13
email             11/13
Churn             13/13
registros completos: 8/13 = 61.5%
celdas faltantes: [('C03', 'email'), ('C05', 'TotalCharges'), ('C06', 'email'), ('C07', 'tenure'), ('C08', 'gender'), ('C08', 'MonthlyCharges')]` },
        { type: 'code', language: 'sql', source: `SELECT COUNT(*) AS registros,
       SUM(CASE WHEN email IS NOT NULL AND TRIM(email) <> '' THEN 1 ELSE 0 END) AS email_presente
FROM lote;`, explanation: 'La consulta cuenta los registros y los correos presentes: 13 y 11, de donde 11/13 = 84,6 %. `TRIM(email) <> \'\'` es lo que excluye la cadena vacía; sin esa condición, `IS NOT NULL` contaría 12 correos presentes porque C03 no es nulo.', output: `registros | email_presente
13 | 11` }
      ],
      aplicacion: [
        { type: 'h', text: 'Interpretación' },
        { type: 'p', text: 'Con el umbral ilustrativo de 95 % (criticidad alta), la completitud de celdas no pasa: 94,2 % < 95 %. La causa dominante es el correo: 2 de las 6 celdas faltantes. El nivel de registro muestra otra cara: si el uso exige todos los atributos, solo 8 de 13 registros son utilizables. Qué nivel reportar depende del propósito, y lo razonable es informar ambos.' },
        { type: 'h', text: 'Lo que enseña el lote después de la remediación' },
        { type: 'p', text: 'Tras aislar C07 (dos filas) y C12, el lote de 10 filas tiene 75/80 = 93,8 % de completitud de celdas y 6/10 = 60,0 % de registros completos, es decir, **menos** que antes. No se perdió información: salieron del denominador filas completas (C07·2 y C12, con 8 celdas presentes cada una) y solo una fila con un faltante (C07, con `tenure` nulo). Al quitar más celdas buenas que malas, el porcentaje baja aunque el lote sea más confiable. El indicador solo sube si se obtienen los datos faltantes: el correo de C03 y C06 se solicita al origen y no se inventa.' },
        { type: 'h', text: 'Limitaciones' },
        { type: 'list', items: [
            '**La obligatoriedad es una decisión de política:** `telefono` está presente en 8 de 13 registros (61,5 %), pero al ser opcional no penaliza. Si la política cambiara, la cifra cambiaría.',
            '**Obligatoriedad condicional:** algunos campos solo son obligatorios en ciertos casos (por ejemplo, un total acumulado puede estar vacío en un cliente recién llegado). La regla de este lote es más simple y debe revisarse en datos reales.',
            '**Completo no es correcto:** C12 tiene las 8 celdas presentes y su `TotalCharges` es ilegible; esa falla pertenece a validez.'
          ] },
        { type: 'callout', tone: 'error', title: 'Errores frecuentes', text: 'a) Mezclar niveles y comparar 94,2 % con 61,5 % como si fueran el mismo indicador. b) Contar solo los nulos y pasar por alto cadenas vacías o espacios. c) Imputar un valor ficticio para «subir» el indicador: el porcentaje mejora, pero el dato no existe. d) Incluir columnas opcionales en el denominador. e) Olvidar que 61,5 % aparece tres veces en el lote con significados distintos (registros completos 8/13, teléfono presente 8/13 y cobertura de exactitud 8/13): se identifica por su regla, no por su valor.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿Por qué la completitud de celdas (94,2 %) y la de registros (61,5 %) son tan distintas si usan los mismos faltantes?', answer: 'Porque cuentan unidades distintas. Las 6 celdas faltantes son pocas sobre 104 celdas (5,8 %), pero están repartidas en 5 registros distintos, así que 5 de 13 registros (38,5 %) quedan incompletos. Cuando los faltantes se dispersan en muchas filas, el nivel de registro cae mucho más que el de celda. Cuál usar depende de si el análisis tolera filas incompletas.' },
        { type: 'question', prompt: '`telefono` está presente en 8 de 13 registros. ¿Debe restarse a la completitud del lote?', answer: 'No. La completitud considera solo los atributos obligatorios según la política («Adquisición, gestión y gobernanza de datos», p. 57) y `telefono` es opcional. Su presencia puede informarse como dato descriptivo, pero no entra en el numerador ni en el denominador de la regla. Si la organización decidiera que el teléfono es obligatorio, habría que cambiar la regla y recalcular: 8 de 13 en esa columna.' },
        { type: 'question', prompt: 'Después de aislar C07 y C12 la completitud de celdas baja de 94,2 % a 93,8 %. ¿Empeoró la calidad del lote?', answer: 'No necesariamente. Salieron del denominador dos filas completas (C07·2 y C12) y una incompleta (C07), de modo que desaparecen 24 celdas del denominador y solo 1 de las 6 faltantes. El indicador baja porque el denominador pierde más celdas buenas que malas. La calidad mejora en otros indicadores (unicidad y exactitud), pero la completitud solo sube con datos nuevos, no con quitar filas.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 57 (completitud: campo y registro; atributos obligatorios; indicadores de faltantes) y p. 93 (glosario)' },
            { label: 'Documentación oficial de Pandas: Trabajo con datos faltantes', href: 'https://pandas.pydata.org/docs/user_guide/missing_data.html' }
          ] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 8 */
  'consistencia': {
    kind: 'academic',
    context: 'La consistencia busca contradicciones entre datos relacionados. Para medirla hay que escribir la regla de coherencia y decidir qué se hace con los registros en los que la regla no puede ejecutarse.',
    concepts: ['consistencia-datos', 'regla-semantica', 'registro-no-evaluable', 'regla-calidad', 'indicador-calidad', 'cobertura-verificacion'],
    guide: { section: '05–09. Dimensiones de calidad y el modelo ISO/IEC 25012' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Definición y propósito' },
        { type: 'p', text: 'El libro define la **consistencia (Consistency)** como la coherencia entre los datos, dentro de un conjunto y entre sistemas, sin contradicciones. Sus ejemplos son fechas distintas para el mismo hecho en dos sistemas o una fecha de salida anterior a la de entrada, y sus técnicas son las reglas de integridad lógica, la comparación entre sistemas y el uso de diccionarios o catálogos («Adquisición, gestión y gobernanza de datos», pp. 57–58). Responde si los datos pueden ser verdad al mismo tiempo.' },
        { type: 'h', text: 'Regla de evaluación del lote' },
        { type: 'p', text: 'Una regla de consistencia relaciona atributos del mismo registro. Esta clase usa una regla didáctica para la antigüedad (`tenure`, en meses) y el total facturado (`TotalCharges`): un cliente sin antigüedad no puede tener cargos acumulados, y uno con al menos un mes debe haber acumulado al menos un cargo mensual.' },
        { type: 'list', items: [
            '`tenure` = 0 ⇒ `TotalCharges` = 0',
            '`tenure` ≥ 1 ⇒ `TotalCharges` ≥ `MonthlyCharges`'
          ] },
        { type: 'p', text: '**Evaluable** significa que los tres campos están presentes y son interpretables como número. Si falta alguno o es ilegible, la regla no puede ejecutarse y el registro sale del denominador como **no evaluable**: no es conforme ni es contradictorio, simplemente no se sabe.' },
        { type: 'table', caption: 'Estado de cada fila frente a la regla', headers: ['Estado', 'Filas', 'Motivo'], rows: [
            ['Conforme (8)', 'C01, C02, C03, C04, C06, C09, C10, C07·2', 'Cumplen la regla. C09 cumple por la rama `tenure` = 0 con total 0,00.'],
            ['No conforme (1)', 'C11', '`tenure` 24 pero `TotalCharges` 45,00 es menor que `MonthlyCharges` 80,00.'],
            ['No evaluable (4)', 'C05, C07, C08, C12', 'Falta `TotalCharges` (C05), `tenure` (C07) o `MonthlyCharges` (C08); `TotalCharges` es «1O5.20», no numérico (C12).']
          ] },
        { type: 'formula', expression: `Consistencia (%) = registros conformes ÷ registros evaluables × 100
Registros evaluables = registros − no evaluables`, explanation: 'Numerador: filas que cumplen la regla. Denominador: filas en las que los datos necesarios están presentes y son legibles. Con el lote: 8 ÷ (13 − 4) = 8 ÷ 9 = 88,9 %.' },
        { type: 'code', language: 'python', source: `import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
lote = pd.DataFrame(datos["lote"])
lote["fila"] = lote["customerID"] + lote.groupby("customerID").cumcount().map(lambda n: "" if n == 0 else f"·{n + 1}")

t = pd.to_numeric(lote["tenure"], errors="coerce")             # texto no numérico -> NaN
m = pd.to_numeric(lote["MonthlyCharges"], errors="coerce")
tot = pd.to_numeric(lote["TotalCharges"], errors="coerce")

evaluable = t.notna() & m.notna() & tot.notna()                # sin los tres datos no se puede juzgar
cumple = ((t == 0) & (tot == 0)) | ((t >= 1) & (tot >= m))     # la regla

estado = pd.Series("no evaluable", index=lote.index)
estado[evaluable & cumple] = "conforme"
estado[evaluable & ~cumple] = "no conforme"

print(estado.value_counts().to_string())
evaluados = int(evaluable.sum())
conformes = int((estado == "conforme").sum())
print(f"consistencia: {conformes}/{evaluados} = {conformes / evaluados:.1%}")
for nombre in ["no conforme", "no evaluable"]:
    print(nombre + ":", lote.loc[estado == nombre, "fila"].tolist())`, explanation: 'Se convierten los tres campos a número con `errors="coerce"`: el texto «1O5.20» y los nulos quedan como `NaN`, y solo las filas con los tres valores son evaluables. La regla se expresa con comparaciones booleanas y el estado se asigna en tres categorías. El resultado reproduce el cuadro: 8 conformes, 1 no conforme (C11) y 4 no evaluables, de modo que la consistencia es 8/9 = 88,9 % (Python imprime el punto decimal).', output: `conforme        8
no evaluable    4
no conforme     1
consistencia: 8/9 = 88.9%
no conforme: ['C11']
no evaluable: ['C05', 'C07', 'C08', 'C12']` },
        { type: 'code', language: 'sql', source: `WITH num AS (
  SELECT customerID,
         CAST(tenure AS INTEGER)       AS t,
         CAST(MonthlyCharges AS REAL)  AS m,
         CASE WHEN TotalCharges GLOB '*[^0-9.]*' THEN NULL      -- texto no numérico: no evaluable
              ELSE CAST(TotalCharges AS REAL) END AS tot
  FROM lote
),
evaluables AS (
  SELECT * FROM num WHERE t IS NOT NULL AND m IS NOT NULL AND tot IS NOT NULL
)
SELECT COUNT(*) AS evaluados,
       SUM(CASE WHEN (t = 0 AND tot = 0) OR (t >= 1 AND tot >= m) THEN 1 ELSE 0 END) AS conformes
FROM evaluables;`, explanation: 'En SQLite `CAST(\'1O5.20\' AS REAL)` devuelve 1.0 porque lee el prefijo numérico y descarta el resto, lo que haría evaluable (y hasta conforme) una fila ilegible. Por eso la consulta anula primero el texto que contiene algo distinto de dígitos y punto con `GLOB` y deja que ese valor sea no evaluable. Resultado: 9 evaluados y 8 conformes.', output: `evaluados | conformes
9 | 8` }
      ],
      aplicacion: [
        { type: 'h', text: 'Interpretación' },
        { type: 'p', text: 'La consistencia de 88,9 % queda por debajo del umbral ilustrativo de 95 % (criticidad alta). Pero hay dos lecturas que no deben mezclarse: el porcentaje dice qué parte de lo **evaluable** es coherente, y los 4 no evaluables dicen qué parte del lote no pudo juzgarse. Con 9 de 13 registros evaluables, la regla alcanza una cobertura de 69,2 %; informar solo el 88,9 % sería más optimista de lo que el lote permite afirmar. Cada no evaluable tiene su propia dimensión: C05, C07 y C08 son faltantes (completitud) y C12 es inválido (validez); contarlos otra vez como inconsistentes duplicaría el defecto.' },
        { type: 'p', text: 'Después de la remediación (lote de 10 filas) la consistencia es 7/8 = 87,5 %, con 2 no evaluables (C05 y C08). Baja de 88,9 % a 87,5 % aunque el lote mejoró en otros aspectos, porque al aislar C07 sale del numerador y del denominador una fila conforme y evaluable (C07·2); las otras dos filas aisladas, C07 y C12, eran no evaluables y por eso los no evaluables pasan de 4 a 2. C11 sigue siendo el único no conforme y se **investiga**: la regla señala una contradicción, pero no dice cuál de los dos valores es el erróneo.' },
        { type: 'h', text: 'Limitaciones' },
        { type: 'list', items: [
            '**La regla es una condición necesaria, no suficiente:** `TotalCharges` ≥ `MonthlyCharges` no prueba que el total sea correcto; C02 y C04 pasan sin que eso garantice sus montos. La exactitud es otra dimensión.',
            '**La regla es didáctica:** en un negocio real podría haber descuentos, créditos o cambios de plan que justifiquen un total menor; esas excepciones se acuerdan con quien conoce el proceso.',
            '**La consistencia entre sistemas exige dos fuentes:** comparar el monto de una factura con el cargo mensual del cliente cruza dos tablas; en esta clase se trata como regla de negocio dentro de la integridad semántica.'
          ] },
        { type: 'callout', tone: 'error', title: 'Errores frecuentes', text: 'a) Contar los no evaluables como no conformes (8/13 = 61,5 %) o como conformes (12/13 = 92,3 %): ambas decisiones inventan información. b) Imputar un valor para forzar la evaluación. c) Convertir texto a número sin detectar lo ilegible (en SQL, `CAST` perdona). d) Informar el porcentaje sin decir cuántos registros no se pudieron evaluar.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿Por qué C09, con `TotalCharges` 0,00 y `tenure` 0, es consistente, y C11 no?', answer: 'Porque la regla distingue dos casos. Con `tenure` = 0 exige `TotalCharges` = 0, y C09 lo cumple. Con `tenure` ≥ 1 exige `TotalCharges` ≥ `MonthlyCharges`, y C11 tiene 24 meses pero un total de 45,00 menor que su cargo mensual de 80,00, lo que es contradictorio. La regla no dice cuál valor es el equivocado; por eso C11 se investiga.' },
        { type: 'question', prompt: 'La consistencia pasa de 88,9 % a 87,5 % tras la remediación. ¿Es un empeoramiento?', answer: 'No necesariamente. El numerador baja de 8 a 7 y el denominador de 9 a 8 porque sale C07·2, que era conforme y evaluable. C07 y C12 también salen, pero eran no evaluables y no estaban en el denominador (por eso los no evaluables pasan de 4 a 2). El único registro no conforme (C11) sigue igual. El cociente cambia por la composición del denominador, no por un defecto nuevo. Por eso se compara siempre con los conteos y se informa la cobertura.' },
        { type: 'question', prompt: 'C12 pasa a ser 105,20 en `TotalCharges` si se confirma en el origen que «1O5.20» era un error de digitación (supuesto para practicar). ¿Cuánto sería la consistencia del lote de 13 filas?', answer: 'C12 tiene `tenure` 3 y `MonthlyCharges` 35,40; con total 105,20 cumple la regla (105,20 ≥ 35,40), así que pasaría de no evaluable a conforme. Evaluables: 10; conformes: 9. La consistencia sería 9/10 = 90,0 %. Aun así, el valor solo se corrige con evidencia del origen; no se supone.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 57–58 (consistencia: reglas de integridad lógica, comparación entre sistemas, catálogos) y p. 93 (glosario)' },
            { label: 'SQLite: expresiones CAST y operador GLOB', href: 'https://www.sqlite.org/lang_expr.html' }
          ] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 9 */
  'iso-25012': {
    kind: 'academic',
    context: 'ISO/IEC 25012 es un modelo de características de calidad de datos, no un conjunto de fórmulas ni de umbrales. Aquí se separa lo que la norma aporta (un vocabulario organizado) de lo que esta clase define por su cuenta (indicadores operativos).',
    concepts: ['iso-25012', 'dimension-calidad', 'exactitud-datos', 'completitud-datos', 'consistencia-datos', 'indicador-calidad', 'metadatos'],
    guide: { section: '05–09. Dimensiones de calidad y el modelo ISO/IEC 25012' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Qué dice el libro' },
        { type: 'p', text: 'El libro presenta exactitud (que llama precisión), completitud y consistencia como las dimensiones más comúnmente aceptadas, aclara que no son las únicas y señala que la primera verificación de calidad se realiza conforme a **ISO/IEC 25012** («Adquisición, gestión y gobernanza de datos», p. 56, con Pontes y Albuquerque, 2021). Es lo único que la fuente institucional afirma sobre la norma; lo que sigue es ampliación de literatura externa.' },
        { type: 'h', text: 'Ampliación de literatura externa: qué es el modelo' },
        { type: 'p', text: 'ISO/IEC 25012:2008 forma parte de la familia SQuaRE (calidad de sistemas y software) y define un **modelo de calidad de datos**: un conjunto de **características** que describen aspectos de la calidad de un dato. Las clasifica según dos puntos de vista: **inherente**, cuando la característica depende del dato mismo (su contenido, su dominio, sus relaciones), y **dependiente del sistema**, cuando depende de la tecnología donde el dato se guarda y se usa (acceso, almacenamiento, recuperación). Algunas características pertenecen a ambos puntos de vista. La norma define 15 características; la tabla las nombra como lo hace la literatura sobre ella y conviene consultar el texto de la norma para su redacción oficial.' },
        { type: 'table', caption: 'Las 15 características (ampliación de literatura externa)', headers: ['Punto de vista', 'Características'], rows: [
            ['Inherente', 'Exactitud (Accuracy), Completitud (Completeness), Consistencia (Consistency), Credibilidad (Credibility), Actualidad (Currentness)'],
            ['Inherente y dependiente del sistema', 'Accesibilidad (Accessibility), Conformidad (Compliance), Confidencialidad (Confidentiality), Eficiencia (Efficiency), Precisión (Precision), Trazabilidad (Traceability), Comprensibilidad (Understandability)'],
            ['Dependiente del sistema', 'Disponibilidad (Availability), Portabilidad (Portability), Recuperabilidad (Recoverability)']
          ] },
        { type: 'p', text: 'Las tres dimensiones que desarrolla el libro (exactitud, completitud y consistencia) son características inherentes. Las demás son literatura externa para esta clase, y no se evalúan con el lote. Dos aclaraciones sobre nombres: la característica *Precision* de la norma se refiere, según la literatura, al nivel de detalle con que se representa el dato, y no es lo que el libro llama precisión (nuestra exactitud); y validez y unicidad, que la clase mide como dimensiones complementarias, vienen de la literatura de gestión de datos (por ejemplo, DAMA-DMBOK) y no se presentan como características nombradas de la norma.' },
        { type: 'h', text: 'Modelo frente a métrica' },
        { type: 'table', caption: 'Lo que aporta la norma y lo que define la clase', headers: ['Pregunta', 'Modelo (ISO/IEC 25012)', 'Operativo (esta clase)'], rows: [
            ['¿Qué aspectos de calidad existen?', 'Lista y clasificación de características', 'Se eligen según el propósito'],
            ['¿Cómo se calcula?', 'La norma no prescribe aquí una fórmula', 'Regla, numerador, denominador y tratamiento de no evaluables'],
            ['¿Cuánto es suficiente?', 'La norma no fija umbrales', 'Umbrales ilustrativos de una organización ficticia'],
            ['¿Quién lo acuerda?', '—', 'Data Owner aprueba, Data Steward mantiene la regla']
          ] },
        { type: 'callout', tone: 'warning', title: 'Límite', text: 'Esta clase no atribuye fórmulas, umbrales ni certificaciones a ISO/IEC 25012. Una frase como «el lote cumple ISO 25012 al 94,2 %» mezcla un modelo con una métrica propia: el 94,2 % es la completitud de celdas según la regla de esta clase, no un resultado de la norma.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Cómo usar el modelo en la práctica' },
        { type: 'p', text: 'El modelo sirve como **lista de comprobación y vocabulario común**: antes de escribir reglas, revisar qué características importan para el propósito evita olvidar dimensiones. Cada regla se documenta con la característica a la que responde (por ejemplo, en los metadatos y en el contrato de datos), de modo que dos equipos hablen de lo mismo.' },
        { type: 'table', caption: 'Reglas del lote y la característica a la que responden (correspondencia didáctica)', headers: ['Regla del lote', 'Característica del modelo', 'Indicador'], rows: [
            ['Contract y MonthlyCharges frente al contrato verificado', 'Exactitud (Accuracy)', '5/8 = 62,5 %'],
            ['Atributos obligatorios presentes', 'Completitud (Completeness)', '98/104 = 94,2 %'],
            ['`TotalCharges` coherente con `tenure` y `MonthlyCharges`', 'Consistencia (Consistency)', '8/9 = 88,9 %'],
            ['Estado de las cargas semanales', 'Actualidad (Currentness) y oportunidad: no se mide en este lote', '—']
          ] },
        { type: 'list', items: [
            '**El modelo no sustituye al propósito:** dos organizaciones pueden elegir características distintas con la misma norma.',
            '**Las características dependientes del sistema** (disponibilidad, recuperabilidad) se evalúan con métricas de la plataforma, no con reglas sobre el contenido de las filas.',
            '**Documenta lo propio:** la definición operativa (qué es un faltante, cómo se trata un no evaluable) es de la organización y debe quedar escrita.'
          ] },
        { type: 'callout', tone: 'error', title: 'Error frecuente', text: 'Citar la norma para justificar un umbral («95 % porque lo dice ISO»). El umbral es una decisión de la organización según su riesgo; la norma aporta el vocabulario de las características, no el número.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Un informe dice «nuestro lote cumple ISO/IEC 25012 al 94,2 %». ¿Qué está mal y cómo se corrige?', answer: 'Mezcla un modelo con una métrica. ISO/IEC 25012 define características de calidad y no prescribe esa fórmula ni ese umbral; el 94,2 % es la completitud de celdas del lote según una regla propia (98 celdas presentes de 104 obligatorias). Se corrige informando la regla, el numerador, el denominador y el umbral con su origen: «completitud de celdas obligatorias 98/104 = 94,2 %, frente a un umbral ilustrativo de 95 %».' },
        { type: 'question', prompt: '¿Qué diferencia hay entre una característica inherente y una dependiente del sistema? Da un ejemplo de cada una.', answer: 'Una característica inherente depende del dato mismo, de su contenido y sus relaciones, por ejemplo la exactitud o la completitud: se evalúa mirando los valores. Una dependiente del sistema depende de la tecnología donde el dato vive, por ejemplo la disponibilidad o la recuperabilidad: se evalúa con el comportamiento de la plataforma. Algunas, como la trazabilidad, dependen de ambos. Esta clasificación es de la norma y se presenta aquí como literatura externa.' },
        { type: 'question', prompt: 'El libro cita tres dimensiones. ¿Por qué la clase también mide validez y unicidad, y cómo se rotulan?', answer: 'Porque el libro aclara que sus tres dimensiones no son las únicas y la validez y la unicidad responden defectos reales del lote (C10, C12 y C09 inválidos; C07 repetido). Se rotulan como ampliación de literatura externa (gestión de datos, por ejemplo DAMA-DMBOK) y no se atribuyen a la norma ni al libro.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 56 (tres dimensiones; verificación conforme a ISO/IEC 25012; Pontes y Albuquerque, 2021)' },
            { label: 'ISO/IEC 25012:2008. Software engineering. Software product Quality Requirements and Evaluation (SQuaRE). Data quality model (literatura externa)' },
            { label: 'DAMA International (2017). DAMA-DMBOK: Data Management Body of Knowledge (2.ª ed.). Technics Publications' }
          ] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 10 */
  'anatomia-indicador': {
    kind: 'academic',
    context: 'Un indicador de calidad es una regla convertida en proporción. Esta diapositiva descompone sus partes (regla, población, numerador, denominador, no evaluables, umbral) para poder leer o escribir cualquiera.',
    concepts: ['regla-calidad', 'indicador-calidad', 'umbral-aceptacion', 'registro-no-evaluable', 'criticidad-regla', 'cobertura-verificacion'],
    guide: { section: '10–11. Indicadores: regla, numerador, denominador y no evaluables' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'De la regla al número' },
        { type: 'p', text: 'Una **regla de calidad** es una condición verificable que un dato debe cumplir; un **indicador** es el porcentaje de la población que la cumple. Sin regla, el indicador no significa nada; sin denominador, tampoco. El libro habla de métricas como el porcentaje de nulos o de duplicados («Adquisición, gestión y gobernanza de datos», p. 41, y p. 57): esta clase les añade una estructura fija para que cualquiera pueda calcularlas igual.' },
        { type: 'table', caption: 'Partes de un indicador', headers: ['Parte', 'Qué es', 'Ejemplo: completitud del correo', 'Ejemplo: exactitud'], rows: [
            ['Regla', 'Condición de conformidad, sin ambigüedad', '`email` no es nulo ni vacío', '`Contract` y `MonthlyCharges` coinciden con el contrato verificado'],
            ['Unidad de análisis', 'Qué se cuenta', 'Registro', 'Registro'],
            ['Denominador', 'Población sobre la que la regla puede juzgarse', '13 registros del lote', '8 registros presentes en la referencia'],
            ['Numerador', 'Elementos de esa población que la cumplen', '11 con correo', '5 que coinciden'],
            ['No evaluables', 'Elementos donde la regla no puede ejecutarse', 'Ninguno: faltar es el defecto', '5 sin contrato (se informan como cobertura)'],
            ['Resultado', 'Numerador ÷ denominador × 100', '84,6 %', '62,5 %'],
            ['Umbral', 'Mínimo aceptable (ilustrativo)', '≥ 95 %', '≥ 95 %'],
            ['Criticidad', 'Gravedad de incumplir', 'Alta', 'Crítica']
          ] },
        { type: 'formula', expression: 'Indicador (%) = numerador ÷ denominador × 100, con denominador = población evaluable', explanation: 'Si el denominador es 0, el indicador no se puede calcular: 0/0 no es 0 % ni 100 %. Se informa «sin datos» y se revisa por qué no hay registros evaluables.' },
        { type: 'code', language: 'python', source: `import pandas as pd

def indicador(conformes, evaluados):
    """Porcentaje con un decimal; None si no hay denominador (0/0 no es 0 %)."""
    return None if evaluados == 0 else round(100 * conformes / evaluados, 1)

filas = [
    ("completitud (celdas)", 98, 104),
    ("validez", 95, 98),
    ("consistencia", 8, 9),
    ("exactitud", 5, 8),
    ("unicidad", 12, 13),
    ("regla sin registros evaluables", 0, 0),
]
tabla = pd.DataFrame(filas, columns=["regla", "numerador", "denominador"])
tabla["indicador_%"] = [indicador(n, d) for _, n, d in filas]
print(tabla.to_string(index=False))`, explanation: 'La función devuelve `None` si el denominador es 0, de modo que la última fila muestra `NaN` (no calculable) y no un porcentaje inventado. Los cinco indicadores del lote salen de los conteos: 98/104, 95/98, 8/9, 5/8 y 12/13. Python imprime el punto decimal.', output: `                         regla  numerador  denominador  indicador_%
          completitud (celdas)         98          104         94.2
                       validez         95           98         96.9
                  consistencia          8            9         88.9
                     exactitud          5            8         62.5
                      unicidad         12           13         92.3
regla sin registros evaluables          0            0          NaN` },
        { type: 'h', text: 'Una regla bien escrita' },
        { type: 'p', text: 'Una ficha de regla reúne en un mismo lugar todo lo anterior. Es una plantilla didáctica, no un formato normativo.' },
        { type: 'code', language: 'yaml', source: `id: R-EXA-01
dimension: exactitud
descripcion: Contract y MonthlyCharges coinciden con el contrato firmado y verificado
unidad_de_analisis: registro (cliente)
fuente_de_referencia: contratos verificados (8 clientes)
denominador: registros del lote que existen en la referencia
numerador: registros cuyos Contract y MonthlyCharges coinciden con la referencia
no_evaluables: registros sin contrato en la referencia (se informan como cobertura)
umbral_ilustrativo: ">= 95 %"
criticidad: crítica
responsables: Data Steward propone la regla; Data Owner aprueba umbral y prioridad`, explanation: 'La ficha obliga a decidir qué se cuenta, sobre qué población y qué se hace con lo que no se puede evaluar. Los campos de umbral y criticidad son ilustrativos y el reparto de responsabilidades (el Data Steward propone la regla y el Data Owner aprueba el umbral y la prioridad) se basa en los roles de la Clase 02.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Leer un indicador con criterio' },
        { type: 'list', items: [
            '**Pregunta 1 · ¿Qué regla?** Dos indicadores con el mismo nombre pueden medir cosas distintas. La completitud es 94,2 % por celdas y 61,5 % por registros; ambas son correctas.',
            '**Pregunta 2 · ¿Sobre qué población?** El denominador define el alcance. Un 100 % sobre 8 registros no equivale a un 100 % sobre 13.',
            '**Pregunta 3 · ¿Qué quedó fuera?** Los no evaluables, la cobertura y los registros aislados cambian el significado del número.',
            '**Pregunta 4 · ¿Contra qué umbral y con qué criticidad?** El mismo 94,2 % puede aceptarse en una regla informativa y detener una carga si la regla es crítica.'
          ] },
        { type: 'callout', tone: 'error', title: 'Errores frecuentes', text: 'a) Informar un porcentaje sin su regla. b) Cambiar el denominador entre dos mediciones y comparar los porcentajes como si midieran lo mismo. c) Convertir 0/0 en 0 % o en 100 %. d) Fijar el umbral después de ver el resultado para que «pase»: el umbral se acuerda antes de medir.' },
        { type: 'callout', tone: 'tip', title: 'Criterio de aplicación', text: 'Cuando alguien te dé un porcentaje de calidad, pregunta tres cosas: ¿cuál es la regla, cuántos entran en el denominador y cuántos quedaron fuera por no poder evaluarse?' }
      ],
      repaso: [
        { type: 'question', prompt: 'La completitud del lote es 94,2 % por celdas y 61,5 % por registros. ¿Hay un error de cálculo?', answer: 'No. Son dos indicadores con la misma dimensión pero distinta unidad de análisis. Por celdas: 98 presentes de 104 obligatorias. Por registros: 8 registros sin faltantes de 13. El nombre del indicador debe incluir la unidad («completitud de celdas», «registros completos») para que no se comparen como si fueran lo mismo.' },
        { type: 'question', prompt: 'Una regla tiene 0 registros evaluables. ¿Qué indicador se informa y por qué no 0 % ni 100 %?', answer: 'Se informa «sin datos» (no calculable). 0/0 es indeterminado: informar 0 % diría que todo falla y 100 % que todo cumple, y ninguna de las dos cosas se sabe. Además, que no haya registros evaluables es una señal que se investiga (una columna vacía, un filtro mal aplicado o un cruce que no encuentra coincidencias).' },
        { type: 'question', prompt: '¿Qué parte de la ficha de la regla R-EXA-01 impide que alguien divida entre los 13 registros?', answer: 'El campo del denominador: «registros del lote que existen en la referencia». Declarar la población evaluable y el tratamiento de los no evaluables (se informan como cobertura) evita mezclar los 5 registros sin contrato con los errores.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 41 (métricas de calidad definidas por el marco de gobernanza) y p. 57 (indicadores de completitud)' },
            { label: 'Clase 02 de esta plataforma: roles Data Owner y Data Steward' }
          ] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 11 */
  'no-evaluables': {
    kind: 'academic',
    context: 'Cuando una regla no puede ejecutarse sobre un registro, ese registro no es conforme ni no conforme: es no evaluable. Decidir cómo contarlo cambia el indicador, y por eso se declara.',
    concepts: ['registro-no-evaluable', 'cobertura-verificacion', 'indicador-calidad', 'regla-calidad', 'consistencia-datos', 'exactitud-datos'],
    guide: { section: '10–11. Indicadores: regla, numerador, denominador y no evaluables' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Tres estados, no dos' },
        { type: 'p', text: 'Toda regla clasifica sus registros en tres estados. **Conforme:** la regla se pudo ejecutar y se cumple. **No conforme:** se pudo ejecutar y no se cumple. **No evaluable:** faltan datos o no se puede interpretar alguno de los necesarios, de modo que la regla no se puede ejecutar. El tercer estado no es un defecto de la regla: es una limitación del dato y suele pertenecer a otra dimensión (faltante o inválido).' },
        { type: 'table', caption: 'Dónde aparecen los no evaluables en el lote', headers: ['Regla', 'No evaluables', 'Por qué', 'Dimensión que los mide'], rows: [
            ['Consistencia `tenure`/`TotalCharges`', 'C05, C07, C08, C12 (4)', 'Falta `TotalCharges`, `tenure` o `MonthlyCharges`; `TotalCharges` ilegible en C12', 'Completitud y validez'],
            ['Exactitud', 'C05, C07, C07·2, C08, C12 (5 filas)', 'No hay contrato verificado en la referencia', 'Cobertura de verificación'],
            ['Validez', '6 celdas faltantes', 'No hay valor que validar', 'Completitud'],
            ['Integridad referencial', 'F008', 'Clave foránea vacía: no hay cliente que buscar', 'Obligatoriedad de la clave foránea (NOT NULL)']
          ] },
        { type: 'h', text: 'Tres formas de contar y sus consecuencias' },
        { type: 'table', caption: 'Consistencia del lote con los 4 no evaluables', headers: ['Tratamiento', 'Cálculo', 'Resultado', 'Qué supone'], rows: [
            ['A. Contarlos como fallas', '8 ÷ 13', '61,5 %', 'Que todo dato desconocido es contradictorio'],
            ['B. Contarlos como aciertos', '12 ÷ 13', '92,3 %', 'Que todo dato desconocido es coherente'],
            ['C. Excluirlos e informar la cobertura', '8 ÷ 9, con cobertura 9 ÷ 13', '88,9 % y 69,2 %', 'Nada: se afirma solo lo que se puede juzgar']
          ] },
        { type: 'code', language: 'python', source: `# Tres formas de tratar los 4 registros no evaluables de la regla de consistencia
conformes, no_conformes, no_evaluables = 8, 1, 4
total = conformes + no_conformes + no_evaluables          # 13 registros del lote

print(f"A. no evaluable = falla : {conformes}/{total} = {conformes / total:.1%}")
print(f"B. no evaluable = pasa  : {conformes + no_evaluables}/{total} = {(conformes + no_evaluables) / total:.1%}")
evaluados = conformes + no_conformes
print(f"C. se excluye y se informa: {conformes}/{evaluados} = {conformes / evaluados:.1%}"
      f" con cobertura {evaluados}/{total} = {evaluados / total:.1%}")`, explanation: 'Las opciones A y B inventan información: una resta 27,4 puntos al indicador (de 88,9 % a 61,5 %) por datos que solo faltan, la otra suma 3,4 puntos (hasta 92,3 %) por los mismos datos. La opción C, que usa la clase, informa 8/9 = 88,9 % sobre lo evaluable y deja visible, con la cobertura de 9/13 = 69,2 %, que cuatro registros no pudieron juzgarse (Python imprime el punto decimal).', output: `A. no evaluable = falla : 8/13 = 61.5%
B. no evaluable = pasa  : 12/13 = 92.3%
C. se excluye y se informa: 8/9 = 88.9% con cobertura 9/13 = 69.2%` },
        { type: 'formula', expression: `Indicador = conformes ÷ (conformes + no conformes) × 100
Cobertura = (conformes + no conformes) ÷ registros × 100`, explanation: 'Los no evaluables salen del denominador del indicador y se reflejan en la cobertura. Así el porcentaje describe la parte juzgable y la cobertura dice qué tan grande es esa parte.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Qué hacer con un no evaluable' },
        { type: 'list', items: [
            '**Averiguar por qué no es evaluable:** si es un faltante, se pide al origen; si es ilegible, se aísla o se corrige con evidencia; si falta la referencia, se amplía la fuente.',
            '**No imputar para evaluar:** rellenar un valor con una suposición convierte un no evaluable en un conforme inventado. La imputación es una decisión de limpieza con su propio registro y no un atajo para mejorar el indicador.',
            '**Informar siempre el recuento:** «8/9 = 88,9 % (4 no evaluables)» es una afirmación honesta; «88,9 %» a secas, no.',
            '**Vigilar la cobertura en el tiempo:** una cobertura que cae sugiere un problema de captura aunque el porcentaje se mantenga.'
          ] },
        { type: 'h', text: 'La lección de los denominadores' },
        { type: 'p', text: 'Tras la remediación de referencia, la consistencia es 7/8 = 87,5 %, menos que el 88,9 % inicial. Salió del lote C07·2, que era conforme y evaluable, y no salió ningún no conforme: C11 sigue pendiente de investigación. El porcentaje baja por la composición del denominador, no por un defecto nuevo. Por eso un indicador nunca se interpreta sin sus conteos.' },
        { type: 'callout', tone: 'error', title: 'Error frecuente', text: 'Presentar «sin verificar» como «incorrecto» (en exactitud) o «sin datos» como «inconsistente» (en consistencia). El primer error castiga el dato por no tener referencia; el segundo, por tener un faltante que ya mide la completitud.' },
        { type: 'callout', tone: 'warning', title: 'Límite', text: 'Excluir no evaluables puede ocultar un problema si son muchos. Con cobertura muy baja, el porcentaje describe una porción pequeña del lote y la regla de decisión debe tratarlo así (por ejemplo, exigir una cobertura mínima además del umbral).' }
      ],
      repaso: [
        { type: 'question', prompt: '¿Qué diferencia hay entre un registro no conforme y uno no evaluable? Da un ejemplo de cada uno en la regla de consistencia.', answer: 'Un no conforme se pudo evaluar y contradice la regla: C11 tiene 24 meses de antigüedad y un total de 45,00 menor que su cargo mensual de 80,00. Un no evaluable no se pudo evaluar porque faltan datos o son ilegibles: C05 no tiene `TotalCharges`. El primero es un defecto de coherencia; el segundo es una limitación del dato y no suma ni resta al indicador, aunque se informa en la cobertura.' },
        { type: 'question', prompt: 'Calcula la consistencia del lote contando los no evaluables como conformes y explica por qué ese cálculo es engañoso.', answer: 'Sería (8 + 4) ÷ 13 = 12/13 = 92,3 %. Es engañoso porque presenta como coherentes cuatro registros de los que no se sabe nada: faltan o son ilegibles sus datos. Inflaría el indicador por la mera ausencia de información, y con más faltantes el resultado mejoraría, lo que es absurdo. La clase los excluye y los informa por separado.' },
        { type: 'question', prompt: '¿Por qué F008 se considera no evaluable en la integridad referencial y no huérfana?', answer: 'Porque su clave foránea está vacía: no apunta a ningún cliente, de modo que no hay referencia que comprobar. Una huérfana (F007) tiene una clave informada (C99) que no existe en clientes. F008 incumple otra cosa, la obligatoriedad de la clave foránea, y se rechaza. Por eso el indicador referencial es 7/8 = 87,5 %, con 8 facturas con clave informada.' },
        { type: 'references', items: [
            { label: 'Elaboración didáctica de la clase (categoría «no evaluable»); relación con la completitud y la validez según «Adquisición, gestión y gobernanza de datos», pp. 57–58' }
          ] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 12 */
  'laboratorio-dimensiones': {
    kind: 'academic',
    context: 'En el laboratorio se cambia de dimensión y se inspecciona qué registros entran al numerador, al denominador o quedan fuera. Esta ampliación da el mapa de resultados esperados para comprobar lo que muestra el simulador.',
    concepts: ['dimension-calidad', 'indicador-calidad', 'registro-no-evaluable', 'validez-datos', 'unicidad-datos', 'cobertura-verificacion'],
    guide: { section: '12. Laboratorio de dimensiones' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Para qué sirve el laboratorio' },
        { type: 'p', text: 'El laboratorio permite aplicar cada dimensión al mismo lote, cambiar entre ellas e inspeccionar qué registros son conformes, no conformes o no evaluables. El objetivo no es memorizar cifras, sino ver que **un mismo registro puede aparecer en varias dimensiones con significados distintos** y que cada indicador tiene su propio denominador.' },
        { type: 'table', caption: 'Mapa de resultados del lote de 13 filas', headers: ['Dimensión', 'Numerador', 'Denominador', 'Resultado', 'Registros que explican el resultado'], rows: [
            ['Completitud de celdas', '98', '104', '94,2 %', 'Faltantes: C03, C05, C06, C07, C08 (dos celdas)'],
            ['Registros completos', '8', '13', '61,5 %', 'Incompletos: C03, C05, C06, C07, C08'],
            ['Validez', '95', '98', '96,9 %', 'Inválidas: C09 (correo), C10 (`Contract`), C12 (`TotalCharges`)'],
            ['Consistencia', '8', '9', '88,9 %', 'No conforme: C11. No evaluables: C05, C07, C08, C12'],
            ['Exactitud', '5', '8', '62,5 %', 'Discrepan: C04, C06, C10. Sin verificar: C05, C07, C07·2, C08, C12'],
            ['Unicidad', '12', '13', '92,3 %', 'Clave repetida: C07 (dos filas)']
          ] },
        { type: 'table', caption: 'Vista por registro: qué dimensión señala a cada uno', headers: ['Registro', 'Completitud', 'Validez', 'Consistencia', 'Exactitud', 'Unicidad'], rows: [
            ['C03', 'Falta `email` (vacío)', 'Sin hallazgo', 'Conforme', 'Confirmado', 'Única'],
            ['C04', 'Sin hallazgo', 'Sin hallazgo', 'Conforme', 'Discrepa (`MonthlyCharges`)', 'Única'],
            ['C05', 'Falta `TotalCharges`', 'Sin hallazgo', 'No evaluable', 'Sin verificar', 'Única'],
            ['C06', 'Falta `email`', 'Sin hallazgo', 'Conforme', 'Discrepa (`Contract`)', 'Única'],
            ['C07', 'Falta `tenure`', 'Sin hallazgo', 'No evaluable', 'Sin verificar', 'Clave repetida'],
            ['C07·2', 'Sin hallazgo', 'Sin hallazgo', 'Conforme', 'Sin verificar', 'Clave repetida'],
            ['C08', 'Faltan `gender` y `MonthlyCharges`', 'Sin hallazgo', 'No evaluable', 'Sin verificar', 'Única'],
            ['C09', 'Sin hallazgo', 'Correo inválido', 'Conforme', 'Confirmado', 'Única'],
            ['C10', 'Sin hallazgo', '`Contract` fuera de catálogo', 'Conforme', 'Discrepa (`Contract`)', 'Única'],
            ['C11', 'Sin hallazgo', 'Sin hallazgo', 'No conforme', 'Confirmado', 'Única'],
            ['C12', 'Sin hallazgo', '`TotalCharges` ilegible', 'No evaluable', 'Sin verificar', 'Única']
          ] },
        { type: 'p', text: 'C01 y C02 no tienen hallazgos en ninguna dimensión. Observa que C10 aparece en validez y en exactitud con motivos distintos, y que cada defecto se cuenta en una sola dimensión «dueña» (un faltante no se cuenta además como inválido).' }
      ],
      aplicacion: [
        { type: 'h', text: 'Guía de exploración' },
        { type: 'list', items: [
            '**Tarea 1 · Predice y comprueba:** antes de cambiar a consistencia, anota qué registros esperas como no evaluables. Compara con la tabla: C05, C07, C08 y C12.',
            '**Tarea 2 · Denominadores:** pasa de completitud de celdas a registros completos y explica por qué el denominador cambia de 104 a 13.',
            '**Tarea 3 · Una fila, varias lecturas:** localiza C10 en validez y en exactitud y escribe en una frase por qué no es doble conteo.',
            '**Tarea 4 · Conforme no significa sano:** localiza a C11 en exactitud (confirmado) y en consistencia (no conforme) y explica la diferencia.',
            '**Tarea 5 · Cobertura:** en exactitud, compara el 62,5 % con la cobertura de 61,5 % y escribe qué afirmación haría falta añadir al informar el indicador.'
          ], ordered: true },
        { type: 'callout', tone: 'tip', title: 'Criterio de aplicación', text: 'Cada vez que cambies de dimensión, lee en voz alta el numerador y el denominador antes de leer el porcentaje. Si no puedes decir qué registros son cada uno, aún no entiendes el indicador.' },
        { type: 'callout', tone: 'warning', title: 'Límite', text: 'Las cifras del laboratorio provienen de un lote de 13 filas diseñado para enseñar. Con datos reales, los porcentajes son más cercanos a 100 % y las diferencias se aprecian en las décimas, por lo que conviene comparar con los conteos y no solo con el porcentaje.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Predice: al cambiar de consistencia a exactitud, ¿cuántos registros dejan de estar «sin juzgar» y cuáles?', answer: 'En consistencia hay 4 no evaluables (C05, C07, C08, C12). En exactitud hay 5 filas sin verificar (C05, C07, C07·2, C08, C12). Coinciden C05, C07, C08 y C12, pero por motivos distintos: en consistencia, por datos faltantes o ilegibles; en exactitud, por no tener contrato de referencia. C07·2 solo está sin verificar en exactitud, porque su fila sí es evaluable en consistencia (es conforme).' },
        { type: 'question', prompt: 'C11 es «confirmado» en exactitud y «no conforme» en consistencia. ¿Es contradictorio?', answer: 'No. Exactitud solo compara `Contract` y `MonthlyCharges` con el contrato, y en C11 coinciden. Consistencia compara `TotalCharges` con `tenure` y `MonthlyCharges`, y el total de 45,00 es menor que el cargo mensual de 80,00. Son preguntas sobre atributos y reglas distintas. El hallazgo de consistencia indica que algo está mal en `TotalCharges` o `tenure`, atributos que la referencia no cubre, así que se investiga.' },
        { type: 'question', prompt: '¿Por qué la lista de registros incompletos (C03, C05, C06, C07, C08) tiene 5 filas si hay 6 celdas faltantes?', answer: 'Porque C08 tiene dos celdas faltantes (`gender` y `MonthlyCharges`). Las 6 celdas se reparten en 5 registros. Por eso la completitud de celdas (98/104) y la de registros (8/13) son indicadores distintos: una cuenta celdas y la otra registros que no tienen ningún faltante.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 56–58 (dimensiones); cifras del lote sintético de la Clase 03' }
          ] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 13 */
  'umbrales-criticidad': {
    kind: 'academic',
    context: 'Un indicador solo se vuelve una decisión cuando se compara con un umbral y se pondera por la criticidad de su regla. Un Quality Gate combina ambos para aceptar o detener una carga de datos.',
    concepts: ['umbral-aceptacion', 'criticidad-regla', 'quality-gate', 'indicador-calidad', 'politica-datos', 'data-owner'],
    guide: { section: '13–14. Umbrales, criticidad y Quality Gates' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Tres ideas encadenadas' },
        { type: 'list', items: [
            '**Umbral de aceptación:** el valor mínimo del indicador por debajo del cual la regla se considera incumplida para un propósito. Se acuerda antes de medir.',
            '**Criticidad de la regla:** qué tan grave es incumplirla. Una regla **crítica** que falla bloquea el lote (`FAIL_CRITICA`) aunque las demás se cumplan; una de criticidad alta o media que falla no lo bloquea por sí sola, pero tampoco deja que pase (resultado `FAIL`).',
            '**Quality Gate (puerta de calidad):** punto de control donde se evalúan las reglas de un lote. El lote pasa (`PASS`) solo si todas las reglas cumplen su umbral; si falla una regla crítica el resultado es `FAIL_CRITICA` (bloqueo, sin compensación por promedio); si solo fallan reglas no críticas el resultado es `FAIL`: el lote no se acepta automáticamente y su uso solo puede autorizarlo el Data Owner como excepción documentada (decisión de gobernanza, no resultado del gate).'
          ] },
        { type: 'p', text: 'Un marco de gobernanza define las métricas de calidad y los procesos de mejora («Adquisición, gestión y gobernanza de datos», p. 41); fijar umbrales y criticidades es una decisión de gobernanza que corresponde al Data Owner, apoyada por el Data Steward. Los valores de la tabla siguiente son **ilustrativos** de una organización ficticia; no provienen del libro ni de ninguna norma.' },
        { type: 'table', caption: 'Umbrales y criticidades ilustrativos', headers: ['Regla', 'Umbral', 'Criticidad', 'Razón didáctica'], rows: [
            ['Completitud', '≥ 95 %', 'Alta', 'Los faltantes limitan análisis, pero se pueden solicitar al origen'],
            ['Validez', '≥ 98 %', 'Media', 'Los formatos inválidos suelen corregirse con reglas de captura'],
            ['Consistencia', '≥ 95 %', 'Alta', 'Una contradicción exige investigar antes de usar el dato'],
            ['Exactitud', '≥ 95 %', 'Crítica', 'Un dato falso con apariencia válida llega a facturación'],
            ['Unicidad', '= 100 %', 'Crítica', 'Una clave repetida corrompe cruces y conteos'],
            ['Integridad referencial', '= 100 %', 'Crítica', 'Una factura sin cliente no se puede cobrar ni auditar']
          ] },
        { type: 'formula', expression: `PASS ⇔ conformes ÷ evaluados × 100 ≥ umbral
equivalente exacto con enteros: 100 × conformes ≥ umbral × evaluados`, explanation: 'La comparación se hace sobre los conteos y no sobre el porcentaje redondeado. Un 94,95 % se muestra como 95,0 % con un decimal, pero no cumple un umbral de 95 %.' },
        { type: 'table', caption: 'Resultado del Quality Gate con el lote', headers: ['Regla', 'Antes (13 filas)', 'Después (10 filas)', 'Criticidad'], rows: [
            ['Completitud (≥ 95 %)', '98/104 = 94,2 %: FAIL', '75/80 = 93,8 %: FAIL', 'Alta'],
            ['Validez (≥ 98 %)', '95/98 = 96,9 %: FAIL', '74/75 = 98,7 %: PASS', 'Media'],
            ['Consistencia (≥ 95 %)', '8/9 = 88,9 %: FAIL', '7/8 = 87,5 %: FAIL', 'Alta'],
            ['Exactitud (≥ 95 %)', '5/8 = 62,5 %: FAIL', '8/8 = 100 %: PASS', 'Crítica'],
            ['Unicidad (= 100 %)', '12/13 = 92,3 %: FAIL', '10/10 = 100 %: PASS', 'Crítica']
          ] },
        { type: 'code', language: 'python', source: `import pandas as pd

reglas = pd.DataFrame([
    ("completitud", 98, 104, 95, "alta"),
    ("validez", 95, 98, 98, "media"),
    ("consistencia", 8, 9, 95, "alta"),
    ("exactitud", 5, 8, 95, "crítica"),
    ("unicidad", 12, 13, 100, "crítica"),
], columns=["regla", "conformes", "evaluados", "umbral", "criticidad"])

reglas["indicador"] = (100 * reglas["conformes"] / reglas["evaluados"]).round(1)
# Comparación exacta con enteros: conformes/evaluados >= umbral/100  <=>  100*conformes >= umbral*evaluados
reglas["pasa"] = 100 * reglas["conformes"] >= reglas["umbral"] * reglas["evaluados"]
print(reglas.to_string(index=False))

criticas = reglas.loc[~reglas["pasa"] & (reglas["criticidad"] == "crítica"), "regla"].tolist()
print("decisión:", "FAIL_CRITICA (falla regla crítica: " + ", ".join(criticas) + ")" if criticas
      else "PASS" if reglas["pasa"].all() else "FAIL (no se acepta automáticamente)")`, explanation: 'La comparación `100 * conformes >= umbral * evaluados` usa solo enteros, de modo que no depende del redondeo. Con el lote inicial las cinco reglas fallan y dos de ellas, exactitud y unicidad, son críticas: el resultado es `FAIL_CRITICA` (bloqueo). La columna `indicador` coincide con las cifras de la clase y se imprime con punto decimal.', output: `       regla  conformes  evaluados  umbral criticidad  indicador  pasa
 completitud         98        104      95       alta       94.2 False
     validez         95         98      98      media       96.9 False
consistencia          8          9      95       alta       88.9 False
   exactitud          5          8      95    crítica       62.5 False
    unicidad         12         13     100    crítica       92.3 False
decisión: FAIL_CRITICA (falla regla crítica: exactitud, unicidad)` }
      ],
      aplicacion: [
        { type: 'h', text: 'Leer el resultado del Quality Gate' },
        { type: 'p', text: '**Antes de la remediación** el gate bloquea el lote (`FAIL_CRITICA`): fallan exactitud (62,5 %) y unicidad (92,3 %), ambas críticas. **Después** pasan exactitud y unicidad (críticas) y validez (media), y siguen fallando completitud y consistencia, ambas de criticidad alta. Ninguna falla es crítica, de modo que el resultado es `FAIL` y no `FAIL_CRITICA`: el lote no se bloquea de forma absoluta, pero tampoco se acepta automáticamente. Si la organización decide usarlo igualmente, solo puede autorizarlo el Data Owner como excepción documentada (con su incidencia y un plan de corrección): es una decisión de gobernanza, no un resultado del gate.' },
        { type: 'p', text: 'Observa lo que enseña cada fallo restante. La **completitud** no mejora porque no se imputa el correo: la solución es obtener el dato, no inventarlo. La **consistencia** baja a 87,5 % por la composición del denominador (sale C07·2, conforme) y C11 sigue en investigación.' },
        { type: 'h', text: 'Cómo definir umbrales con criterio' },
        { type: 'list', items: [
            '**Partir del riesgo y del propósito:** facturar exige más exactitud que explorar tendencias.',
            '**Acordar antes de medir:** cambiar el umbral después de ver el resultado convierte la medición en una justificación.',
            '**Reservar «crítica» para lo inaceptable:** si todas las reglas son críticas, ninguna lo es y el gate detiene todo.',
            '**Revisar con datos históricos:** un umbral demasiado bajo no protege y uno demasiado alto produce alarmas permanentes; se ajusta con evidencia y con el visto bueno del Data Owner.'
          ] },
        { type: 'callout', tone: 'error', title: 'Errores frecuentes', text: 'a) Copiar el umbral de otra organización sin revisar el propósito. b) Aprobar el lote porque el promedio de los indicadores es alto cuando una regla crítica falla (se desarrolla en el simulador). c) Comparar el valor redondeado con el umbral. d) Tratar el umbral como verdad normativa: aquí es una convención didáctica.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Explica por qué antes de la remediación el resultado del Quality Gate es `FAIL_CRITICA` y después es `FAIL`, aunque completitud y consistencia sigan fallando.', answer: 'Antes fallan exactitud (62,5 % frente a ≥ 95 %) y unicidad (92,3 % frente a = 100 %), que son reglas críticas, y una regla crítica fallida bloquea el lote (`FAIL_CRITICA`). Después, exactitud (8/8 = 100 %) y unicidad (10/10 = 100 %) pasan. Quedan fallando completitud (93,8 %) y consistencia (87,5 %), de criticidad alta: ninguna es crítica, así que no hay bloqueo (`FAIL_CRITICA`), pero el lote tampoco pasa: el resultado es `FAIL` y no se acepta automáticamente; usarlo exigiría que el Data Owner lo autorice como excepción documentada. Esa política es ilustrativa.' },
        { type: 'question', prompt: '¿Por qué se compara con enteros (`100 × conformes ≥ umbral × evaluados`) y no con el porcentaje redondeado?', answer: 'Porque el redondeo puede hacer que un valor que no cumple parezca que cumple. Con 1899/2000 el indicador es 94,95 %, que a un decimal se muestra como 95,0 %; con el umbral de 95 % la comparación exacta (189 900 frente a 190 000) dice que no pasa. Comparar enteros evita ese error y no depende del formato de salida.' },
        { type: 'question', prompt: 'Un equipo propone marcar todas las reglas como críticas «por seguridad». ¿Qué problema trae?', answer: 'Que el gate detendría casi cualquier carga y el equipo terminaría ignorando las alertas o relajando los umbrales sin criterio. La criticidad sirve para distinguir lo inaceptable de lo mejorable: se reserva para las reglas cuyo fallo causa daño directo (por ejemplo, facturar con datos falsos o claves repetidas) y se acuerda con el Data Owner.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 41 (métricas de calidad y mejora continua en un marco de gobernanza). Los umbrales y las criticidades son ilustrativos de una organización ficticia.' },
            { label: 'Clase 02 de esta plataforma: Data Owner y política de datos' }
          ] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 14 */
  'simulador-quality-gate': {
    kind: 'academic',
    context: 'El simulador permite probar el Quality Gate con distintas anomalías, reglas, umbrales y criticidades. Esta ampliación explica los casos límite que conviene provocar: igualdad al umbral, denominador cero, regla inválida y una regla crítica que falla con un promedio alto.',
    concepts: ['quality-gate', 'umbral-aceptacion', 'criticidad-regla', 'registro-no-evaluable', 'regla-calidad', 'indicador-calidad'],
    guide: { section: '13–14. Umbrales, criticidad y Quality Gates' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Estados que devuelve una regla' },
        { type: 'table', caption: 'Estados de una regla en el gate', headers: ['Estado', 'Cuándo ocurre', 'Ejemplo'], rows: [
            ['PASS', 'El indicador cumple el umbral (≥ para reglas de mínimo)', '19/20 = 95,0 % con umbral 95 %'],
            ['FAIL', 'El indicador no cumple el umbral', '1899/2000 = 94,95 % con umbral 95 %'],
            ['SIN_DATOS', 'El denominador es 0: no se puede calcular', '0/0'],
            ['REGLA_INVALIDA', 'Los conteos o el umbral son imposibles', '21/20, o un umbral de 120 %']
          ] },
        { type: 'p', text: '**Igualdad al umbral.** Con 19 conformes de 20 evaluados el indicador es exactamente 95 % y, con la regla «≥ 95 %», **pasa**. Si la política dijera «> 95 %» la misma cifra fallaría: el signo de la comparación es parte de la regla y debe estar escrito. **Redondeo.** 1899/2000 es 94,95 %, que a un decimal se muestra como 95,0 %: el gate compara los enteros (189 900 frente a 190 000) y falla. **Denominador cero.** Sin registros evaluables no hay indicador; el estado es SIN_DATOS y se investiga la causa, no se aprueba ni se rechaza por defecto. **Regla inválida.** Más conformes que evaluados o un umbral fuera de 0 a 100 indican un error de configuración, y no se debe evaluar el lote con ella.' },
        { type: 'code', language: 'python', source: `def gate(conformes, evaluados, umbral):
    """Estados: PASS, FAIL, SIN_DATOS (0/0) o REGLA_INVALIDA."""
    if conformes < 0 or evaluados < 0 or conformes > evaluados or not 0 <= umbral <= 100:
        return "REGLA_INVALIDA"
    if evaluados == 0:
        return "SIN_DATOS"
    return "PASS" if 100 * conformes >= umbral * evaluados else "FAIL"

casos = [
    ("19/20 con umbral 95 (igual al umbral)", 19, 20, 95),
    ("1899/2000 con umbral 95 (94,95 %)", 1899, 2000, 95),
    ("0/0 (sin registros evaluables)", 0, 0, 95),
    ("21/20 (más conformes que evaluados)", 21, 20, 95),
    ("19/20 con umbral 120 (fuera de rango)", 19, 20, 120),
]
for nombre, c, e, u in casos:
    print(f"{nombre:<40} -> {gate(c, e, u)}")

# El valor redondeado a un decimal puede igualar el umbral sin cumplirlo
print(f"1899/2000 = {100 * 1899 / 2000:.2f} %, que a un decimal se muestra como {100 * 1899 / 2000:.1f} %")`, explanation: 'La función devuelve cuatro estados. Primero valida los conteos y el umbral (REGLA_INVALIDA), luego revisa el denominador (SIN_DATOS) y por último compara con enteros. La última línea muestra por qué no se compara el valor redondeado: 94,95 % se imprime como 95,0 %, pero no alcanza el umbral. Es la misma lógica del simulador.', output: `19/20 con umbral 95 (igual al umbral)    -> PASS
1899/2000 con umbral 95 (94,95 %)        -> FAIL
0/0 (sin registros evaluables)           -> SIN_DATOS
21/20 (más conformes que evaluados)      -> REGLA_INVALIDA
19/20 con umbral 120 (fuera de rango)    -> REGLA_INVALIDA
1899/2000 = 94.95 %, que a un decimal se muestra como 95.0 %` },
        { type: 'h', text: 'Una regla crítica con promedio alto' },
        { type: 'p', text: 'Si se promedian los indicadores, una regla muy mala puede quedar oculta por otras muy buenas. Supón que tres columnas están completas al 100 % (13/13 en `customerID`, `Contract` y `Churn`) y la exactitud, regla crítica, es 5/8 = 62,5 %. El promedio simple de los cuatro indicadores es 90,6 %, que parece razonable. Pero la exactitud crítica falla, y el gate resulta `FAIL_CRITICA`.' },
        { type: 'code', language: 'javascript', source: `const { gateBatch } = window.C03Quality;

// Tres columnas completas al 100 % y una regla crítica (exactitud 5/8)
const lote = gateBatch([
  { id: 'completitud-customerID', evaluados: 13, conformes: 13, umbral: 95, criticidad: 'alta' },
  { id: 'completitud-Contract', evaluados: 13, conformes: 13, umbral: 95, criticidad: 'alta' },
  { id: 'completitud-Churn', evaluados: 13, conformes: 13, umbral: 95, criticidad: 'alta' },
  { id: 'exactitud', evaluados: 8, conformes: 5, umbral: 95, criticidad: 'crítica' }
]);
console.log(lote.estado, '| promedio', lote.promedio, '| críticas que fallan:', lote.criticas.join(', '));

// Lote «antes» (cinco reglas) y «después» de la remediación
const antes = gateBatch([
  { id: 'completitud', evaluados: 104, conformes: 98, umbral: 95, criticidad: 'alta' },
  { id: 'validez', evaluados: 98, conformes: 95, umbral: 98, criticidad: 'media' },
  { id: 'consistencia', evaluados: 9, conformes: 8, umbral: 95, criticidad: 'alta' },
  { id: 'exactitud', evaluados: 8, conformes: 5, umbral: 95, criticidad: 'crítica' },
  { id: 'unicidad', evaluados: 13, conformes: 12, umbral: 100, criticidad: 'crítica' }
]);
const despues = gateBatch([
  { id: 'completitud', evaluados: 80, conformes: 75, umbral: 95, criticidad: 'alta' },
  { id: 'validez', evaluados: 75, conformes: 74, umbral: 98, criticidad: 'media' },
  { id: 'consistencia', evaluados: 8, conformes: 7, umbral: 95, criticidad: 'alta' },
  { id: 'exactitud', evaluados: 8, conformes: 8, umbral: 95, criticidad: 'crítica' },
  { id: 'unicidad', evaluados: 10, conformes: 10, umbral: 100, criticidad: 'crítica' }
]);
console.log('antes  :', antes.estado, '| promedio', antes.promedio, '| críticas:', antes.criticas.join(', '));
console.log('después:', despues.estado, '| promedio', despues.promedio, '| fallan:',
  despues.resultados.filter(r => r.estado !== 'PASS').map(r => r.id).join(', '));`, explanation: 'El primer lote muestra el promedio de 90,6 % y el estado `FAIL_CRITICA`, porque exactitud es crítica y falla. El segundo reproduce los lotes de la clase: antes de la remediación, promedio 87,0 % (promedio de los cinco indicadores redondeados mostrados) y dos críticas fallidas (exactitud y unicidad); después, promedio 96,0 % con estado `FAIL`, porque fallan completitud y consistencia (alta) pero ninguna crítica. El promedio solo ilustra el riesgo de resumir; la decisión nunca se toma con él.', output: `FAIL_CRITICA | promedio 90.6 | críticas que fallan: exactitud
antes  : FAIL_CRITICA | promedio 87 | críticas: exactitud, unicidad
después: FAIL | promedio 96 | fallan: completitud, consistencia` }
      ],
      aplicacion: [
        { type: 'h', text: 'Escenarios para explorar' },
        { type: 'table', caption: 'Qué provocar en el simulador y qué observar', headers: ['Escenario', 'Qué ajustar', 'Resultado esperado'], rows: [
            ['Igualdad', 'Umbral 95 % con 19 conformes de 20', 'PASS: la igualdad cumple una regla de mínimo'],
            ['Redondeo', 'Umbral 95 % con 1899 de 2000', 'FAIL aunque el indicador se muestre como 95,0 %'],
            ['Sin evaluables', 'Reducir los evaluables a 0', 'SIN_DATOS: no hay indicador'],
            ['Regla inválida', 'Conformes mayores que evaluados', 'REGLA_INVALIDA: no se evalúa'],
            ['Crítica con promedio alto', 'Una regla crítica baja y las demás al 100 %', 'FAIL_CRITICA aunque el promedio sea alto'],
            ['Lote remediado', 'Reglas del lote después de corregir y aislar', 'FAIL por completitud y consistencia, sin críticas fallidas']
          ] },
        { type: 'list', items: [
            '**Cambia la criticidad de una regla fallida de crítica a alta** y observa cómo el estado del lote pasa de `FAIL_CRITICA` (bloqueo) a `FAIL` (no se acepta automáticamente): la criticidad cambia la decisión sin cambiar el indicador.',
            '**Baja el umbral de validez de 98 % a 96 % en el lote inicial:** el indicador sigue siendo 95/98 = 96,9 % y la regla pasa. El indicador no cambió; la decisión depende del umbral acordado, por eso el umbral se fija antes de medir.',
            '**Anota el estado y la causa de cada caso:** SIN_DATOS y REGLA_INVALIDA se resuelven corrigiendo la configuración o investigando el origen, no cambiando el umbral.'
          ] },
        { type: 'callout', tone: 'error', title: 'Errores frecuentes', text: 'a) Aprobar porque «el promedio es alto». b) Tratar SIN_DATOS como aprobado. c) Cambiar el signo de la comparación sin documentarlo. d) Corregir un umbral para que un lote pase en lugar de revisar el dato.' },
        { type: 'callout', tone: 'warning', title: 'Límite', text: 'El simulador evalúa reglas aisladas con conteos dados; no ejecuta las reglas sobre las tablas ni sustituye el análisis de cada defecto. Las criticidades y umbrales son ilustrativos.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Una regla con umbral «≥ 95 %» tiene 19 conformes de 20 evaluados. ¿Pasa? ¿Y si el umbral fuera «> 95 %»?', answer: 'Con «≥ 95 %» pasa: 19/20 = 95,0 % y la igualdad cumple. Con «> 95 %» no pasa, porque 95,0 % no es mayor que 95 %. El signo es parte de la definición de la regla y debe declararse; cambiarlo cambia la decisión sin cambiar el dato.' },
        { type: 'question', prompt: 'El promedio de cuatro indicadores es 90,6 % y el umbral promedio del equipo es 90 %. ¿Se aprueba el lote?', answer: 'No necesariamente. El promedio incluye tres columnas completas al 100 % y una exactitud crítica de 62,5 %. La regla crítica falla, y el gate resulta `FAIL_CRITICA` (bloqueo) aunque el promedio supere el umbral: el promedio oculta el defecto más grave. La decisión se toma regla por regla, empezando por las críticas, y el promedio no sustituye ese análisis.' },
        { type: 'question', prompt: 'Una regla muestra SIN_DATOS tras un cambio en la carga. ¿Cuál es la respuesta correcta: aprobar el lote, rechazarlo o investigar?', answer: 'Investigar. 0 evaluables significa que la regla no pudo ejecutarse y no hay evidencia de calidad ni de defecto. Se revisa si la columna llegó vacía, si un filtro dejó el lote sin filas o si el cruce no encuentra coincidencias. Aprobar sería afirmar sin datos; rechazar sin causa también. Hasta aclararlo, el gate no puede declarar el lote conforme a esa regla.' },
        { type: 'references', items: [
            { label: 'Elaboración didáctica de la clase (motor de cálculo `C03Quality.gateBatch`). Umbrales y criticidades ilustrativos de una organización ficticia.' }
          ] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 15 */
  'tipos-integridad': {
    kind: 'academic',
    context: 'La integridad de datos se concreta en cuatro tipos de restricción: de entidad, referencial, de dominio y semántica. Cada uno tiene su regla, su mecanismo y un ejemplo en el lote y en las facturas.',
    concepts: ['integridad-datos', 'integridad-entidad', 'integridad-referencial', 'integridad-dominio', 'integridad-semantica', 'clave-primaria', 'clave-foranea', 'registro-huerfano'],
    guide: { section: '15–16. Integridad de datos: claves y restricciones' },
    sections: {
      fundamentos: [
        { type: 'h', text: 'Qué es integridad de datos' },
        { type: 'p', text: 'El glosario institucional define la integridad como el estado de datos no alterados indebidamente y que se mantienen completos y confiables en el tiempo («Adquisición, gestión y gobernanza de datos», p. 95). El libro asocia la integridad con reglas de validación como longitud, obligatoriedad y consistencia, y con auditoría y trazabilidad («Adquisición, gestión y gobernanza de datos», pp. 43–44).' },
        { type: 'p', text: '**Ampliación de literatura externa.** En bases de datos relacionales, la integridad se clasifica en cuatro tipos (Codd; Elmasri y Navathe, 2016). La clasificación es la que se usa en la clase para ordenar las reglas; el libro no la presenta con estos nombres.' },
        { type: 'table', caption: 'Los cuatro tipos de integridad y su ejemplo (ampliación de literatura externa)', headers: ['Tipo', 'Regla', 'Mecanismo habitual', 'Ejemplo en el lote'], rows: [
            ['Entidad', 'Cada fila se identifica con una clave única y no nula', 'Clave primaria (PRIMARY KEY)', '`customerID`: 13 filas y 12 claves distintas; C07 se repite con datos en conflicto. Facturas: 9 claves únicas.'],
            ['Referencial', 'Toda clave foránea informada apunta a una fila que existe', 'Clave foránea (FOREIGN KEY)', 'F007 apunta a C99, que no existe (huérfana). F008 tiene la clave vacía.'],
            ['Dominio', 'El valor pertenece a un conjunto o rango permitido', 'Tipo, catálogo, CHECK, NOT NULL', 'C10 `Contract` = «Three year» (fuera de catálogo); F009 monto −12,00 (no positivo).'],
            ['Semántica / reglas de negocio', 'Los datos respetan las reglas del negocio', 'CHECK, validaciones de aplicación, procedimientos', 'F002 factura 59,95 y el cargo mensual de C02 es 56,95.']
          ] },
        { type: 'formula', expression: 'Integridad referencial (%) = facturas con cliente existente ÷ facturas con clave foránea informada × 100', explanation: 'Con el lote: 9 facturas, 8 con clave informada (F008 no la tiene, por lo que no es evaluable), 1 huérfana (F007) y 7 válidas: 7 ÷ 8 = 87,5 %. F008 se trata por separado porque incumple la obligatoriedad de la clave.' },
        { type: 'code', language: 'python', source: `import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
clientes = pd.DataFrame(datos["lote"])
facturas = pd.DataFrame(datos["facturas"])

# Entidad: la clave primaria debe ser única y no nula
repetidas = clientes.loc[clientes["customerID"].duplicated(keep=False), "customerID"].unique().tolist()
print("clientes:", len(clientes), "filas,", clientes["customerID"].nunique(), "claves distintas; repetidas:", repetidas)
print("facturas con PK única:", facturas["factura"].is_unique)

# Referencial: solo se evalúan las facturas con clave foránea informada
con_fk = facturas[facturas["customerID"].notna()]
union = con_fk.merge(clientes[["customerID"]].drop_duplicates(), on="customerID", how="left", indicator=True)
huerfanas = union.loc[union["_merge"] == "left_only", "factura"].tolist()
print(f"referencial: {len(con_fk) - len(huerfanas)}/{len(con_fk)}; huérfanas: {huerfanas}; FK nula:",
      facturas.loc[facturas["customerID"].isna(), "factura"].tolist())

# Dominio: monto positivo y Contract dentro del catálogo
print("monto no positivo:", facturas.loc[~(facturas["monto"] > 0), "factura"].tolist())
print("Contract fuera de catálogo:", clientes.loc[~clientes["Contract"].isin(datos["dominios"]["Contract"]), "customerID"].tolist())

# Semántica: el monto facturado debe igualar el cargo mensual del cliente
cargo = clientes.drop_duplicates("customerID").set_index("customerID")["MonthlyCharges"].astype(float)
fac = con_fk[con_fk["monto"] > 0].copy()
fac["cargo"] = fac["customerID"].map(cargo)
print("monto distinto del cargo:", fac.loc[fac["cargo"].notna() & (fac["monto"].round(2) != fac["cargo"].round(2)), "factura"].tolist())`, explanation: 'Cada bloque revisa un tipo. Entidad: `customerID` tiene 13 filas y 12 claves distintas, con C07 repetida, mientras que las facturas tienen clave única. Referencial: de las facturas con clave foránea informada (8), 7 encuentran su cliente; F007 es huérfana y F008 tiene la clave nula. Dominio: F009 tiene monto no positivo y C10 un `Contract` fuera de catálogo. Semántica: solo F002 difiere del cargo mensual de su cliente. En el cruce se usa `drop_duplicates` porque, con la clave de cliente repetida, un `merge` podría duplicar facturas.', output: `clientes: 13 filas, 12 claves distintas; repetidas: ['C07']
facturas con PK única: True
referencial: 7/8; huérfanas: ['F007']; FK nula: ['F008']
monto no positivo: ['F009']
Contract fuera de catálogo: ['C10']
monto distinto del cargo: ['F002']` },
        { type: 'code', language: 'sql', source: `-- Huérfanas: clave foránea informada que no existe en clientes
SELECT f.factura, f.customerID
FROM facturas AS f
LEFT JOIN (SELECT DISTINCT customerID FROM lote) AS c ON c.customerID = f.customerID
WHERE f.customerID IS NOT NULL AND c.customerID IS NULL;

-- Claves de cliente repetidas
SELECT customerID, COUNT(*) AS filas
FROM lote
GROUP BY customerID
HAVING COUNT(*) > 1;`, explanation: 'La primera consulta encuentra facturas huérfanas con un `LEFT JOIN` y la condición «la clave foránea existe pero el cliente no»: F007 apunta a C99. La segunda detecta claves repetidas con `GROUP BY` y `HAVING`: C07 aparece 2 veces. Es la misma comprobación de pandas, expresada en SQL.', output: `factura | customerID
F007 | C99
customerID | filas
C07 | 2` }
      ],
      aplicacion: [
        { type: 'h', text: 'Qué hacer con cada hallazgo' },
        { type: 'table', caption: 'Hallazgos de integridad y su tratamiento de referencia', headers: ['Hallazgo', 'Tipo', 'Acción de referencia', 'Motivo'], rows: [
            ['C07 (dos filas)', 'Entidad', 'Aislar ambas en cuarentena', 'Datos en conflicto: no se sabe cuál es vigente'],
            ['F007 → C99', 'Referencial', 'Aislar', 'Cliente inexistente (huérfana); se conserva para investigar'],
            ['F008 sin cliente', 'Referencial (clave obligatoria)', 'Rechazar', 'Clave foránea obligatoria vacía'],
            ['C10 «Three year»', 'Dominio', 'Corregir', 'El contrato verificado indica «Two year»'],
            ['F009 monto −12,00', 'Dominio', 'Investigar', 'Posible nota crédito registrada como factura'],
            ['F002 59,95 frente a 56,95', 'Semántica', 'Investigar', 'Monto distinto del cargo mensual del cliente']
          ] },
        { type: 'list', items: [
            '**Una clave primaria repetida contamina el resto:** al comprobar la integridad referencial contra una tabla de clientes con claves duplicadas, un cruce directo puede duplicar facturas. Primero se resuelve la entidad.',
            '**Dominio y exactitud son distintos:** C10 viola el dominio porque «Three year» no está en el catálogo. Un valor dentro del catálogo (C06 «One year») puede violar la exactitud sin violar el dominio.',
            '**La semántica requiere conocimiento del negocio:** ninguna restricción técnica sabe que el monto debe igualar el cargo mensual; hay que declarar la regla.'
          ] },
        { type: 'callout', tone: 'error', title: 'Error frecuente', text: 'Borrar las huérfanas para «cumplir» la integridad referencial. El indicador mejora y se pierde la evidencia de un cliente que no fue registrado; primero se investiga el origen y, si procede, se aísla.' },
        { type: 'callout', tone: 'warning', title: 'Límite', text: 'La integridad (el sentido de bases de datos) no garantiza exactitud: una fila puede satisfacer todas las restricciones y seguir siendo falsa. Y, a la inversa, una restricción mal diseñada rechaza datos válidos.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿Por qué la integridad referencial del lote es 7/8 y no 7/9?', answer: 'Porque una de las nueve facturas, F008, no tiene clave foránea informada: no apunta a ningún cliente, así que la regla «la clave informada existe» no puede ejecutarse sobre ella. El denominador es el número de facturas con clave informada (8). F008 se trata por la obligatoriedad de la clave y se rechaza. De las 8 evaluadas, 7 encuentran su cliente y F007 es huérfana.' },
        { type: 'question', prompt: 'Clasifica estas anomalías según el tipo de integridad: a) C07 con dos filas; b) F009 con monto −12,00; c) F002 con monto distinto del cargo mensual; d) F007 con cliente C99.', answer: 'a) Entidad: la clave primaria debe ser única. b) Dominio: el monto debe ser positivo. c) Semántica o regla de negocio: el monto debe igualar el cargo mensual del cliente. d) Referencial: la clave foránea apunta a un cliente que no existe.' },
        { type: 'question', prompt: 'C06 tiene `Contract` «One year» y el contrato dice «Two year». ¿Es un problema de integridad de dominio?', answer: 'No. «One year» pertenece al catálogo de `Contract`, así que no viola el dominio. Es un problema de exactitud: el valor es posible pero no coincide con el contrato verificado. La integridad de dominio detecta valores imposibles (como «Three year»); la exactitud detecta valores posibles pero falsos.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 43–44 (reglas de validación e integridad; auditoría y trazabilidad) y p. 95 (glosario: integridad de datos)' },
            { label: 'Elmasri, R., & Navathe, S. B. (2016). Fundamentals of Database Systems (7.ª ed.). Pearson (literatura externa: tipos de integridad)' },
            { label: 'SQLite: CREATE TABLE y restricciones', href: 'https://www.sqlite.org/lang_createtable.html' }
          ] }
      ]
    }
  }

} });


/* Clase 03 · ampliaciones de las diapositivas 16 a 31 (claves y restricciones, integridad, técnicas de aseguramiento, pipeline, reporte, monitoreo, actividad y contingencias).
   Contrato: docs/fases/02/contratos.md §2.3. Plan: docs/fases/03b/plan-academico.md.
   Datos sintéticos y ficticios (tests/fixtures/c03/dataset.json). El código se ejecutó con Python 3.13, pandas 2.3 y SQLite 3.49; las salidas mostradas son las reales.
   Umbrales y roles: ilustrativos de una organización ficticia, no exigencias institucionales. */
AcademicRegistry.define('03', { expansions: {

  /* ------------------------------------------------------------------ 16 */
  'claves-restricciones': {
    kind: 'academic',
    context: 'Cómo se declara la integridad en una base relacional (clave primaria, NOT NULL, UNIQUE, CHECK y clave foránea) y su equivalente en pandas, con SQL de SQLite ejecutado sobre el lote de la clase y la salida real del motor.',
    concepts: ['clave-primaria', 'clave-foranea', 'restriccion-datos', 'integridad-datos', 'integridad-entidad', 'integridad-referencial', 'integridad-dominio', 'registro-huerfano', 'validacion-esquema'],
    guide: { section: '15–16. Integridad de datos: claves y restricciones' },
    sections: {
      fundamentos: [
        { type: 'p', text: 'El libro «Adquisición, gestión y gobernanza de datos» describe la integridad de datos como datos no alterados indebidamente, completos y confiables en el tiempo (glosario, p. 95) y menciona reglas de validación de longitud, obligatoriedad y consistencia (pp. 43–44). **Ampliación de literatura externa:** las bases de datos relacionales llevan esa idea a claves y restricciones declarativas (Codd; Elmasri & Navathe, 2016) que rechazan un registro al cargarlo, en lugar de descubrir el problema después.' },
        { type: 'table', caption: 'Restricciones, lo que garantizan y su equivalente en pandas', headers: ['Restricción', 'Qué exige', 'Tipo de integridad', 'Equivalente en pandas', 'Caso del lote'], rows: [
            ['`PRIMARY KEY`', 'Identifica cada fila: valor no nulo y único', 'Entidad', '`is_unique`, `duplicated(keep=False)`', 'C07 aparece en dos filas'],
            ['`NOT NULL`', 'El atributo siempre tiene valor', 'Entidad y completitud', '`isna()`', 'C05 sin `TotalCharges`, C06 sin correo, C07 sin `tenure`, C08 sin `gender`'],
            ['`UNIQUE`', 'Un atributo candidato no se repite', 'Entidad', '`duplicated("email")`', 'La misma fila cargada dos veces choca por el correo'],
            [
              '`CHECK`',
              'Condición sobre los valores de la fila',
              'Dominio y semántica dentro de la fila',
              '`isin()`, comparaciones, `str.fullmatch`',
              'C10 `Three year`; F009 con monto −12,00; C11 con `TotalCharges` menor que `MonthlyCharges`'
            ],
            ['`FOREIGN KEY`', 'El valor existe en la tabla padre', 'Referencial', '`merge(..., indicator=True)`', 'F007 apunta a C99, que no existe']
          ] },
        { type: 'callout', tone: 'warning', title: 'Particularidades de SQLite', text: 'Por omisión SQLite no verifica claves foráneas: hay que ejecutar `PRAGMA foreign_keys = ON` al abrir la conexión (no surte efecto dentro de una transacción abierta). Una `PRIMARY KEY` de tipo `TEXT` admite `NULL` si no se declara `NOT NULL`, y la afinidad de tipos guarda `1O5.20` como texto en una columna `REAL`; por eso el DDL usa `NOT NULL` explícito y `typeof()`. Se comprobó con SQLite 3.49; otros motores difieren en estos detalles.' },
        { type: 'code', language: 'python', source: `import json, sqlite3

datos = json.load(open("dataset.json", encoding="utf-8"))
con = sqlite3.connect(":memory:")
con.execute("PRAGMA foreign_keys = ON")      # SQLite no verifica claves foráneas por omisión

con.execute("""
CREATE TABLE cliente (
    customerID     TEXT    NOT NULL PRIMARY KEY,
    gender         TEXT    NOT NULL CHECK (gender   IN ('Female', 'Male')),
    Contract       TEXT    NOT NULL CHECK (Contract IN ('Month-to-month', 'One year', 'Two year')),
    tenure         INTEGER NOT NULL CHECK (tenure >= 0),
    MonthlyCharges REAL    NOT NULL CHECK (MonthlyCharges > 0),
    TotalCharges   REAL    NOT NULL CHECK (typeof(TotalCharges) IN ('real', 'integer')),
    email          TEXT    NOT NULL UNIQUE CHECK (email LIKE '_%@_%._%'),
    telefono       TEXT,
    Churn          TEXT    NOT NULL CHECK (Churn IN ('Yes', 'No')),
    CHECK ((tenure = 0 AND TotalCharges = 0) OR (tenure >= 1 AND TotalCharges >= MonthlyCharges))
)""")

cols = ["customerID", "gender", "Contract", "tenure", "MonthlyCharges",
        "TotalCharges", "email", "telefono", "Churn"]
sql = f"INSERT INTO cliente ({', '.join(cols)}) VALUES ({', '.join('?' * len(cols))})"

def cargar(fila):
    try:
        con.execute(sql, [fila[c] for c in cols])
        return "aceptada"
    except sqlite3.IntegrityError as e:
        return f"rechazada: {e}"

for i, fila in enumerate(datos["lote"], start=1):
    print(f"fila {i:>2} {fila['customerID']}  {cargar(fila)}")

ultima = datos["lote"][-1]                       # C07 con el correo c07@nuevo.test
print("\\nMisma fila otra vez:        ", cargar(ultima))
print("Mismo C07, otro correo:     ", cargar({**ultima, "email": "otro@correo.test"}))
print("\\nFilas en la tabla:", con.execute("SELECT COUNT(*) FROM cliente").fetchone()[0])`, output: `fila  1 C01  aceptada
fila  2 C02  aceptada
fila  3 C03  rechazada: CHECK constraint failed: email LIKE '_%@_%._%'
fila  4 C04  aceptada
fila  5 C05  rechazada: NOT NULL constraint failed: cliente.TotalCharges
fila  6 C06  rechazada: NOT NULL constraint failed: cliente.email
fila  7 C07  rechazada: NOT NULL constraint failed: cliente.tenure
fila  8 C08  rechazada: NOT NULL constraint failed: cliente.gender
fila  9 C09  rechazada: CHECK constraint failed: email LIKE '_%@_%._%'
fila 10 C10  rechazada: CHECK constraint failed: Contract IN ('Month-to-month', 'One year', 'Two year')
fila 11 C11  rechazada: CHECK constraint failed: (tenure = 0 AND TotalCharges = 0) OR (tenure >= 1 AND TotalCharges >= MonthlyCharges)
fila 12 C12  rechazada: CHECK constraint failed: typeof(TotalCharges) IN ('real', 'integer')
fila 13 C07  aceptada

Misma fila otra vez:         rechazada: UNIQUE constraint failed: cliente.email
Mismo C07, otro correo:      rechazada: UNIQUE constraint failed: cliente.customerID

Filas en la tabla: 4`, explanation: 'La tabla `cliente` declara clave primaria, `NOT NULL`, `UNIQUE` y `CHECK` (catálogos, formato del correo, `typeof` y una regla entre columnas: `tenure` 0 implica total 0; `tenure` de 1 o más implica total no menor que el cargo mensual). De 13 filas se aceptan 4 (C01, C02, C04 y la segunda fila de C07) y se rechazan 9, cada una con el motivo exacto del motor. Dos lecciones: (1) C04 pasa aunque su `MonthlyCharges` (42.30) difiere del contrato verificado (45.30): una restricción garantiza validez, no exactitud; (2) se acepta la segunda fila de C07 y no la primera, porque esa tiene `tenure` nulo: la restricción protege la tabla, pero no decide cuál de las dos filas en conflicto es la verdadera. Las dos pruebas finales muestran `UNIQUE` sobre el correo y `PRIMARY KEY` sobre `customerID`. Los ejemplos leen `dataset.json`, el lote sintético de la clase.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Claves foráneas y dominio en las facturas' },
        { type: 'code', language: 'python', source: `import json, sqlite3

datos = json.load(open("dataset.json", encoding="utf-8"))
con = sqlite3.connect(":memory:")
con.execute("PRAGMA foreign_keys = ON")

con.executescript("""
CREATE TABLE cliente_ref (customerID TEXT NOT NULL PRIMARY KEY);
CREATE TABLE factura (
    factura    TEXT NOT NULL PRIMARY KEY,
    customerID TEXT NOT NULL REFERENCES cliente_ref (customerID),
    fecha      TEXT NOT NULL,
    monto      REAL NOT NULL CHECK (monto > 0)
);""")
ids = sorted({f["customerID"] for f in datos["lote"]})
con.executemany("INSERT INTO cliente_ref VALUES (?)", [(i,) for i in ids])
print("Clientes de referencia:", len(ids))

for f in datos["facturas"]:
    try:
        con.execute("INSERT INTO factura VALUES (?, ?, ?, ?)",
                    (f["factura"], f["customerID"], f["fecha"], f["monto"]))
        resultado = "aceptada"
    except sqlite3.IntegrityError as e:
        resultado = f"rechazada: {e}"
    print(f["factura"], f["customerID"], resultado)
print("Facturas cargadas:", con.execute("SELECT COUNT(*) FROM factura").fetchone()[0])`, output: `Clientes de referencia: 12
F001 C01 aceptada
F002 C02 aceptada
F003 C03 aceptada
F004 C05 aceptada
F005 C09 aceptada
F006 C11 aceptada
F007 C99 rechazada: FOREIGN KEY constraint failed
F008 None rechazada: NOT NULL constraint failed: factura.customerID
F009 C10 rechazada: CHECK constraint failed: monto > 0
Facturas cargadas: 6`, explanation: 'El padre `cliente_ref` se carga con los 12 identificadores distintos del lote para aislar el efecto de la clave foránea (con la tabla estricta anterior, muchas facturas fallarían solo porque su cliente fue rechazado). F007 viola la `FOREIGN KEY` (C99 no existe), F008 viola `NOT NULL` (clave foránea vacía) y F009 viola el `CHECK` de monto positivo: se cargan 6 de 9 facturas. F002 se acepta: su monto (59.95) no coincide con el cargo mensual de C02 (56.95), pero esa regla compara dos tablas y un `CHECK` solo ve la fila; es integridad semántica y se verifica con una consulta (diapositiva 17).' },
        { type: 'h', text: 'Las mismas comprobaciones en pandas' },
        { type: 'code', language: 'python', source: `import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
cli = pd.DataFrame(datos["lote"])
fac = pd.DataFrame(datos["facturas"])

# PRIMARY KEY / UNIQUE: ¿la clave identifica una sola fila?
print("customerID es única:", cli["customerID"].is_unique)
print(cli.loc[cli.duplicated("customerID", keep=False), ["customerID", "tenure", "email"]])

# NOT NULL de la clave foránea: se separa antes de comparar
evaluables = fac[fac["customerID"].notna()]
print("\\nFacturas con clave nula:", fac.loc[fac["customerID"].isna(), "factura"].tolist())

# FOREIGN KEY: left merge con indicator=True; left_only = huérfana
m = evaluables.merge(cli[["customerID"]].drop_duplicates(), on="customerID",
                     how="left", indicator=True)
print(m[["factura", "customerID", "_merge"]].to_string(index=False))
print("\\nHuérfanas:", m.loc[m["_merge"] == "left_only", "factura"].tolist())

# CHECK de dominio: monto positivo
print("Monto no positivo:", fac.loc[~(fac["monto"] > 0), "factura"].tolist())`, output: `customerID es única: False
   customerID tenure            email
6         C07   None  c07@correo.test
12        C07     15   c07@nuevo.test

Facturas con clave nula: ['F008']
factura customerID    _merge
   F001        C01      both
   F002        C02      both
   F003        C03      both
   F004        C05      both
   F005        C09      both
   F006        C11      both
   F007        C99 left_only
   F009        C10      both

Huérfanas: ['F007']
Monto no positivo: ['F009']`, explanation: 'En pandas no hay rechazo automático: cada restricción se convierte en una consulta que **reporta** sin modificar. `keep=False` marca todas las filas de una clave repetida y no solo la segunda. La clave nula (F008) se separa antes del `merge`: si no, `indicator=True` la marcaría `left_only` igual que a una huérfana y se mezclarían dos defectos distintos. Quedan 8 facturas evaluables, 7 con cliente: 87,5 %.' },
        { type: 'callout', tone: 'tip', title: 'Rechazar sin perder evidencia', text: 'Una restricción protege el destino, pero rechazar sin registrar descarta información. En un flujo de calidad la fila rechazada va a un registro de excepciones o a cuarentena (diapositiva 18); no desaparece.' },
        { type: 'callout', tone: 'warning', title: 'Lo que ninguna restricción detecta', text: 'C04 con 42.30 en lugar de 45.30, o F002 con 59.95 en lugar de 56.95, cumplen todas las restricciones de formato y dominio. La exactitud y la integridad semántica necesitan una fuente de referencia o una regla de negocio explícita.' }
      ],
      repaso: [
        { type: 'question', prompt: 'La tabla `cliente` aceptó a C04 aunque su cargo mensual (42,30) no coincide con el contrato verificado (45,30). ¿Qué dimensión detecta ese problema y por qué no lo detecta una restricción?', answer: 'Lo detecta la exactitud (Accuracy), que compara contra una fuente de referencia verificada. Una restricción solo conoce reglas internas del dato (obligatorio, único, en un catálogo, mayor que cero): 42,30 es un número positivo bien formado y cumple todas. Saber que es incorrecto exige información externa al registro, como el contrato.' },
        { type: 'question', prompt: '¿Por qué se separa la clave nula de F008 antes del `merge` y cómo cambiaría la cifra si no se hiciera?', answer: 'Una clave nula no permite saber si el cliente existe: es un problema de obligatoriedad, no de referencia. Sin separarla, `indicator=True` la marcaría `left_only` y se contaría como huérfana: 7 de 9 = 77,8 % en lugar de 7 de 8 = 87,5 %. Se mezclarían dos defectos con acciones distintas (rechazar una clave vacía frente a aislar o investigar una huérfana).' },
        { type: 'question', prompt: 'Si se omite `PRAGMA foreign_keys = ON` en SQLite, ¿qué ocurre con F007?', answer: 'La factura se acepta: SQLite no verifica claves foráneas por omisión y la inserción de una clave inexistente en la tabla padre tiene éxito (comprobado con SQLite 3.49). La tabla queda con una huérfana sin ninguna advertencia y solo una consulta posterior (`LEFT JOIN ... IS NULL` o `merge`) la encontraría. Además el pragma debe ejecutarse al abrir la conexión, antes de iniciar una transacción.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 43–44 (reglas de validación para la integridad) y p. 95 (glosario: integridad de datos)' },
            { label: 'Ampliación de literatura externa: Elmasri, R., & Navathe, S. B. (2016). Fundamentals of Database Systems (7.ª ed.). Pearson' },
            { label: 'Documentación de SQLite: CREATE TABLE', href: 'https://www.sqlite.org/lang_createtable.html' },
            { label: 'Documentación de Pandas: merge e indicator', href: 'https://pandas.pydata.org/docs/user_guide/merging.html' }
          ] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 17 */
  'simulacion-integridad': {
    kind: 'academic',
    context: 'Laboratorio con dos tablas relacionadas (clientes y facturas): se ejecutan las comprobaciones de integridad de entidad, referencial, de dominio y semántica y se elige una acción para cada hallazgo. Esta ampliación explica qué mide cada comprobación, con qué denominador y qué decisión sugiere la referencia.',
    concepts: ['integridad-datos', 'integridad-entidad', 'integridad-referencial', 'integridad-dominio', 'integridad-semantica', 'registro-huerfano', 'registro-no-evaluable'],
    guide: { section: '17–18. Laboratorio de integridad y decisiones de remediación' },
    sections: {
      fundamentos: [
        { type: 'p', text: 'Los cuatro tipos de integridad son **ampliación de literatura externa** (Codd; Elmasri & Navathe, 2016). El libro «Adquisición, gestión y gobernanza de datos» habla de integridad como datos no alterados indebidamente y de reglas de validación (glosario, p. 95; pp. 43–44). Aquí cada tipo se vuelve una regla con numerador, denominador y tratamiento de no evaluables, igual que las dimensiones de calidad.' },
        { type: 'table', caption: 'Cuatro comprobaciones sobre 13 filas de clientes y 9 facturas', headers: ['Tipo', 'Regla', 'Numerador / denominador', 'Resultado', 'Hallazgos'], rows: [
            ['Entidad', 'La clave de cliente identifica una sola fila', 'claves distintas / filas', '12/13 = 92,3 %', 'C07 en dos filas con datos en conflicto'],
            [
              'Referencial',
              'Toda factura con clave no nula apunta a un cliente existente',
              'facturas con cliente existente / facturas con clave no nula',
              '7/8 = 87,5 %',
              'F007 huérfana (C99); F008 no evaluable (clave nula)'
            ],
            ['Dominio', 'El monto de una factura es mayor que cero', '8 de 9 facturas cumplen', 'una incumple', 'F009 con monto −12,00'],
            ['Semántica', 'El monto iguala el cargo mensual del cliente (regla ilustrativa)', '5 de 6 facturas evaluables cumplen', 'una incumple', 'F002: 59,95 frente a 56,95']
          ] },
        { type: 'formula', expression: 'integridad referencial = facturas con cliente existente / facturas con clave no nula', explanation: 'Con los datos: 7/8 = 87,5 %. F008 sale del denominador porque su clave nula no permite saber si el cliente existe; se reporta aparte como no evaluable.' },
        { type: 'callout', tone: 'warning', title: 'El tratamiento de F008 cambia la cifra', text: 'Si F008 se contara como conforme el indicador sería 8/9 = 88,9 %; si se contara como incumplimiento, 7/9 = 77,8 %; excluida por no evaluable, 7/8 = 87,5 %. Son tres respuestas a preguntas distintas. La clase adopta la tercera y reporta F008 con su propia acción (rechazar), para que el defecto ni se oculte ni se confunda con una huérfana.' }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
cli = pd.DataFrame(datos["lote"])
fac = pd.DataFrame(datos["facturas"])
cli["MonthlyCharges"] = pd.to_numeric(cli["MonthlyCharges"], errors="coerce")

# 1. Entidad: clave única y no nula
print("Entidad  | PK clientes:", cli["customerID"].notna().sum(), "filas,",
      cli["customerID"].nunique(), "claves distintas; repetidas:",
      cli.loc[cli.duplicated("customerID", keep=False), "customerID"].unique().tolist())
print("Entidad  | PK facturas única:", fac["factura"].is_unique)

# 2. Referencial: denominador = facturas con clave no nula
evaluables = fac[fac["customerID"].notna()]
existe = evaluables["customerID"].isin(cli["customerID"])
print(f"Referencial | {int(existe.sum())}/{len(evaluables)} = {100 * existe.mean():.1f} %",
      "| huérfanas:", evaluables.loc[~existe, "factura"].tolist(),
      "| clave nula (no evaluable):", fac.loc[fac["customerID"].isna(), "factura"].tolist())

# 3. Dominio: monto positivo
print("Dominio  | monto <= 0:", fac.loc[fac["monto"] <= 0, "factura"].tolist())

# 4. Semántica: la factura debe igualar el cargo mensual del cliente (regla ilustrativa)
mensual = cli.dropna(subset=["MonthlyCharges"]).drop_duplicates("customerID").set_index("customerID")["MonthlyCharges"]
ev = evaluables[evaluables["monto"] > 0].copy()
ev["cargo_mensual"] = ev["customerID"].map(mensual)
ev = ev.dropna(subset=["cargo_mensual"])
difiere = ev[ev["monto"].round(2) != ev["cargo_mensual"].round(2)]
print(f"Semántica | evaluadas {len(ev)}, no conformes {len(difiere)}")
print(difiere[["factura", "customerID", "monto", "cargo_mensual"]].to_string(index=False))`, output: `Entidad  | PK clientes: 13 filas, 12 claves distintas; repetidas: ['C07']
Entidad  | PK facturas única: True
Referencial | 7/8 = 87.5 % | huérfanas: ['F007'] | clave nula (no evaluable): ['F008']
Dominio  | monto <= 0: ['F009']
Semántica | evaluadas 6, no conformes 1
factura customerID  monto  cargo_mensual
   F002        C02  59.95          56.95`, explanation: 'Cada comprobación es una consulta que reporta sin modificar. La entidad compara filas con claves distintas (13 y 12). La referencial separa la clave nula (F008) antes de comparar. El dominio busca montos no positivos. La regla de negocio se aplica solo a facturas con monto positivo y cliente con cargo mensual conocido, de modo que F009 (ya señalada por dominio), F007 (sin cliente) y F008 (sin clave) no se cuentan dos veces: quedan 6 facturas evaluables y una no conforme, F002. Los datos y la regla son ilustrativos de una organización ficticia.' },
        { type: 'table', caption: 'Hallazgo, acción de referencia y motivo', headers: ['Hallazgo', 'Acción de referencia', 'Motivo'], rows: [
            ['C07 (dos filas)', 'Aislar ambas', 'Clave duplicada con datos en conflicto: sin evidencia para elegir la correcta'],
            ['F002', 'Investigar', 'Monto distinto del cargo mensual: puede ser un cargo adicional legítimo o un error'],
            ['F007', 'Aislar', 'Cliente C99 inexistente (huérfana)'],
            ['F008', 'Rechazar', 'Clave foránea obligatoria vacía'],
            ['F009', 'Investigar', 'Monto negativo: posible nota crédito mal registrada']
          ] },
        { type: 'callout', tone: 'info', title: 'Límites del laboratorio', text: 'Es una simulación con 13 clientes y 9 facturas ficticias. Sirve para razonar con numerador y denominador y para ver cómo cada acción cambia los indicadores; no permite extrapolar cifras a una base real.' }
      ],
      repaso: [
        { type: 'question', prompt: 'F007 y F008 son facturas sin cliente válido. ¿Por qué una se trata como huérfana y la otra como no evaluable?', answer: 'F007 tiene una clave informada (C99) y se puede comprobar que no existe en clientes: es una huérfana y cuenta como incumplimiento en el denominador. F008 no tiene clave: no se puede comprobar si el cliente existe, así que no es evaluable para la regla referencial; su defecto es de obligatoriedad y se reporta aparte. Por eso el indicador es 7/8 y no 7/9.' },
        { type: 'question', prompt: 'F002 tiene cliente existente, monto positivo y formato correcto. ¿Por qué aun así es un hallazgo?', answer: 'Porque incumple una regla de negocio: el monto debería igualar el cargo mensual del cliente (59,95 frente a 56,95). Es integridad semántica: compara el significado de dos atributos de tablas distintas y no puede declararse con una restricción de fila. La acción de referencia es investigar, porque podría ser un cargo adicional legítimo; borrar o corregir sin evidencia sería suponer.' },
        { type: 'question', prompt: '¿Por qué F009 se investiga y no se rechaza ni se corrige a +12,00?', answer: 'Un monto negativo viola el dominio, pero la causa es desconocida: puede ser una nota crédito mal registrada o un error de signo. Corregir a +12,00 sería una suposición, y rechazar perdería un registro que quizá refleja una operación real. Se investiga con una pregunta concreta (¿es una nota crédito?) y un responsable, y el registro se conserva sin modificar.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 43–44 y p. 95' },
            { label: 'Ampliación de literatura externa: Elmasri, R., & Navathe, S. B. (2016). Fundamentals of Database Systems (7.ª ed.). Pearson' },
            { label: 'Datos sintéticos y resultados de referencia de la clase (lote ficticio de clientes y facturas)' }
          ] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 18 */
  'decisiones-remediacion': {
    kind: 'academic',
    context: 'Cuatro decisiones frente a un registro que incumple una regla: corregir con evidencia, aislar en cuarentena, rechazar en la entrada o investigar. Ninguna consiste en borrar por defecto. Se aplica el plan de referencia al lote y se registra cada cambio.',
    concepts: ['remediacion-datos', 'cuarentena-datos', 'registro-excepciones', 'fuente-referencia', 'limpieza-datos', 'registro-transformaciones'],
    guide: { section: '17–18. Laboratorio de integridad y decisiones de remediación' },
    sections: {
      fundamentos: [
        { type: 'p', text: 'Medir calidad no mejora los datos: la mejora llega con una decisión sobre cada excepción. El plan didáctico de la clase propone cuatro acciones, y la regla común es que **cada una se justifica con evidencia y deja rastro**. Como en la Clase 02, eliminar no es la opción por omisión.' },
        { type: 'table', caption: 'Cuatro acciones y sus criterios', headers: ['Acción', 'Cuándo', 'Evidencia necesaria', 'Casos del lote', 'Qué se conserva'], rows: [
            [
              'Corregir',
              'Existe un valor correcto verificable en una fuente de referencia',
              'Contrato verificado',
              'C04 `MonthlyCharges` 42.30 a 45.30; C06 `Contract` One year a Two year; C10 `Contract` Three year a Two year',
              'El valor original, en el registro de transformaciones'
            ],
            [
              'Aislar (cuarentena)',
              'El registro no es confiable ni corregible con la evidencia disponible y distorsionaría los indicadores',
              'Motivo documentado',
              'C12 (`TotalCharges` no numérico, sin referencia); C07 (dos filas en conflicto); F007 (huérfana)',
              'El registro completo, fuera del conjunto de cálculo'
            ],
            ['Rechazar', 'No cumple un requisito obligatorio de entrada', 'La regla incumplida', 'F008 (clave foránea obligatoria vacía)', 'El registro rechazado, en el registro de excepciones'],
            [
              'Investigar',
              'Se ignora si es un error o un caso legítimo',
              'Una pregunta concreta y un responsable',
              'C11 (`TotalCharges` 45,00 menor que `MonthlyCharges` 80,00 con 24 meses), C09 (correo sin `@`), F002, F009',
              'El registro, sin modificar'
            ]
          ] },
        { type: 'p', text: 'Una variante de investigar es **solicitar al origen** el dato que falta: el correo vacío de C03 y el ausente de C06. El dato no se inventa; se pide a quien puede entregarlo.' },
        { type: 'flow', caption: 'Criterio de decisión (orden de preguntas)', steps: [
            'Registrar la excepción con la regla incumplida',
            '¿Hay evidencia verificable del valor correcto? Si la hay: corregir y anotar antes, después y evidencia',
            'Si no: ¿el registro distorsiona los indicadores o a quien lo consuma? Entonces aislarlo en cuarentena',
            '¿Incumple un requisito obligatorio de entrada? Entonces rechazarlo y conservar la excepción',
            'Si la causa se ignora: investigar con pregunta y responsable',
            'Revalidar con las mismas reglas y reportar'
          ] },
        { type: 'callout', tone: 'error', title: 'Error frecuente: borrar como solución universal', text: 'Borrar C07 por «duplicado» habría eliminado una de dos filas sin saber cuál es la verdadera (`tenure` vacío frente a 15 y dos correos distintos); borrar C11 habría ocultado una posible falla de facturación. Eliminar solo es defendible con evidencia (por ejemplo, un duplicado exacto) y registrado. Aislar conserva el registro y permite reabrir la decisión.' }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
plan = datos["remediacion"]
crudo = pd.DataFrame(datos["lote"])

# Corregir: solo con evidencia verificable; cada cambio queda registrado
bitacora = []
ajustado = crudo.copy()                            # el original no se modifica
for fix in plan["corregir"]:
    idx = ajustado.index[ajustado["customerID"] == fix["customerID"]]
    antes = ajustado.loc[idx[0], fix["columna"]]
    ajustado.loc[idx, fix["columna"]] = fix["nuevo"]
    bitacora.append({"cliente": fix["customerID"], "columna": fix["columna"],
                     "antes": antes, "después": fix["nuevo"], "evidencia": fix["evidencia"]})

# Aislar: se separa en cuarentena (no se borra)
ids_aislar = [a["customerID"] for a in plan["aislar"]]
cuarentena = ajustado[ajustado["customerID"].isin(ids_aislar)]
ajustado = ajustado[~ajustado["customerID"].isin(ids_aislar)]

print(pd.DataFrame(bitacora).to_string(index=False))
print(f"\\nLote: {len(crudo)} filas -> ajustado {len(ajustado)} + cuarentena {len(cuarentena)}")
print(cuarentena[["customerID", "tenure", "TotalCharges", "email"]].to_string())

# Investigar y solicitar al origen: se marcan, no se modifican
print("\\nInvestigar:", [(x["customerID"]) for x in plan["investigar"]])
print("Solicitar al origen:", [(x["customerID"]) for x in plan["solicitar_al_origen"]])
for f in plan["facturas"]:
    print(f"Factura {f['factura']}: {f['accion']} ({f['motivo']})")`, output: `cliente        columna      antes  después           evidencia
    C04 MonthlyCharges      42.30    45.30 contrato verificado
    C06       Contract   One year Two year contrato verificado
    C10       Contract Three year Two year contrato verificado

Lote: 13 filas -> ajustado 10 + cuarentena 3
   customerID tenure TotalCharges            email
6         C07   None       820.50  c07@correo.test
11        C12      3       1O5.20  c12@correo.test
12        C07     15       820.50   c07@nuevo.test

Investigar: ['C11', 'C09']
Solicitar al origen: ['C03', 'C06']
Factura F002: investigar (monto distinto del cargo mensual del cliente)
Factura F007: aislar (cliente C99 inexistente (huérfana))
Factura F008: rechazar (clave foránea obligatoria vacía)
Factura F009: investigar (monto negativo: posible nota crédito mal registrada)`, explanation: 'El plan sale del propio conjunto de datos (`remediacion`). Se corrige sobre una copia con evidencia (3 cambios registrados) y se aísla sin borrar: el lote de 13 filas queda en 10 filas ajustadas y 3 en cuarentena (C07 en sus dos filas y C12). C11, C09, C03 y C06 permanecen en el conjunto con su defecto, marcados para investigar o solicitar al origen: remediar no es dejar los indicadores en verde, y por eso la completitud no sube (se verá en la diapositiva 23).' },
        { type: 'callout', tone: 'warning', title: 'Corregir sin evidencia es imputar a escondidas', text: 'C12 tiene `1O5.20`, que parece un 105.20 con una letra O. Tentadora, esa corrección sería una inferencia sin respaldo: no hay contrato que la verifique. Se aísla y se solicita la fuente. Lo mismo vale para rellenar el correo de C03 (ver diapositiva 31).' },
        { type: 'list', items: [
            '**Registro mínimo de cada decisión:** identificador, regla incumplida, acción, evidencia, valor antes y después, responsable y fecha.',
            '**Cuarentena con salida:** cada registro aislado indica qué falta para liberarlo (una fuente, una confirmación) y quién la aporta.',
            '**Revalidar:** después de remediar se aplican las mismas reglas al conjunto resultante (diapositiva 22).'
          ] }
      ],
      repaso: [
        { type: 'question', prompt: 'C10 y C12 tienen un valor inválido. ¿Por qué se corrige C10 y se aísla C12?', answer: 'C10 tiene `Contract` = Three year, fuera del catálogo, y existe un contrato verificado que dice Two year: hay evidencia para corregir. C12 tiene `TotalCharges` = 1O5.20 y no hay fuente que confirme el valor: suponer 105.20 sería una inferencia sin respaldo. Con evidencia se corrige; sin ella se aísla, se conserva y se pide la fuente.' },
        { type: 'question', prompt: '¿En qué se diferencia aislar un registro de borrarlo y por qué C07 se aísla en sus dos filas?', answer: 'Borrar elimina el registro y su rastro; aislar lo separa del conjunto de cálculo pero lo conserva con su motivo, de modo que puede reincorporarse cuando haya evidencia. C07 tiene dos filas con `tenure` y correo distintos y ninguna fuente que diga cuál es la verdadera; conservar una arbitrariamente sería elegir sin evidencia, y borrar ambas perdería al cliente. Las dos filas van a cuarentena hasta resolver el conflicto.' },
        { type: 'question', prompt: 'F008 se rechaza y F007 se aísla. ¿Qué criterio las distingue?', answer: 'F008 incumple un requisito obligatorio de entrada (la clave foránea no puede estar vacía): se rechaza en la puerta y la excepción queda registrada. F007 sí informa una clave, pero apunta a un cliente que no existe (C99): puede ser un cliente aún no cargado o un error de captura, así que se aísla fuera del cálculo hasta aclararlo. En ambos casos el registro se conserva.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 43–44 (reglas de validación, auditoría periódica y trazabilidad)' },
            { label: 'Clase 02: limpieza de datos y registro de transformaciones' },
            { label: 'Plan de remediación de referencia de la clase (datos sintéticos)' }
          ] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 19 */
  'descanso': {
    kind: 'administrative',
    context: 'Pausa de diez minutos entre el bloque de integridad y el laboratorio de validación; sirve para descansar y dejar listo el entorno.',
    concepts: [],
    sections: {
      fundamentos: [
        { type: 'p', text: 'La pausa separa la parte conceptual (calidad, indicadores e integridad) de la parte práctica (técnicas de aseguramiento, pipeline, reporte y monitoreo). Además de descansar, conviene **preparar el entorno**: abrir el notebook de evaluación de calidad en Google Colab y comprobar que puedes ejecutar una celda. El laboratorio de la presentación usa datos sintéticos y funciona aunque no puedas acceder al notebook.' },
        { type: 'list', items: [
            '**Qué repasar durante la pausa:** por qué la integridad referencial es 7/8 y no 8/9 (F008 no es evaluable), por qué C04 pasa todas las restricciones y aun así es inexacto, y por qué se aísla C12 en lugar de corregirlo.',
            '**Contadores:** la diapositiva tiene su propio contador de 10:00 con botones para iniciar y reiniciar. El contador de presentación sigue corriendo porque el descanso forma parte de los 90 minutos planificados; el del tema es independiente.',
            '**Al volver:** tener a mano las reglas de la diapositiva 18 (corregir, aislar, rechazar, investigar), porque el pipeline las aplica de forma ordenada.'
          ] }
      ],
      aplicacion: [],
      repaso: []
    }
  },

  /* ------------------------------------------------------------------ 20 */
  'tecnicas-aseguramiento': {
    kind: 'academic',
    context: 'Tres técnicas de aseguramiento de la calidad que el libro presenta juntas: validación (comprobar), normalización de valores (unificar variantes) y estandarización (adoptar una convención común). Se distinguen por si modifican el dato y por la pregunta que responden.',
    concepts: ['validacion-datos', 'normalizacion-datos', 'estandarizacion-datos', 'estandar-datos', 'validacion-esquema', 'registro-excepciones'],
    guide: { section: '20–21. Validar, normalizar y estandarizar' },
    sections: {
      fundamentos: [
        { type: 'p', text: 'El libro «Adquisición, gestión y gobernanza de datos» presenta la validación, la normalización y la estandarización como técnicas críticas para asegurar la calidad («Adquisición, gestión y gobernanza de datos», pp. 54–55) y las desarrolla en el apartado 2.4.2 (pp. 58–59). **Validación:** comprobar que los datos cumplen requisitos de formato, integridad y lógica: campos completos, fechas correctas, rangos, duplicados, una edad negativa o un código ausente del catálogo maestro (p. 58). **Normalización de valores:** llevar variantes a una forma común; el libro ejemplifica con estados como «Dado de alta» y «D» (p. 58). **Estandarización:** adoptar convenciones como ISO 8601 para las fechas, catálogos oficiales, unidades y nomenclatura de columnas (p. 59).' },
        { type: 'table', caption: 'Tres técnicas, tres preguntas', headers: ['Técnica', 'Pregunta que responde', '¿Modifica el dato?', 'Ejemplo del libro', 'Ejemplo del lote'], rows: [
            [
              'Validación',
              '¿Cumple la regla?',
              'No: produce excepciones',
              'Edad negativa; código fuera del catálogo maestro (p. 58)',
              'C10 `Three year` fuera del catálogo de `Contract`; C09 con correo sin `@`; C12 con `TotalCharges` no numérico'
            ],
            [
              'Normalización de valores',
              '¿Las variantes de un mismo significado tienen un único valor?',
              'Sí: sustituye variantes por un valor canónico',
              '«Dado de alta» y «D» (p. 58)',
              'Ejemplo ilustrativo: cuatro escrituras de «Dado de alta» pasan a `D`'
            ],
            [
              'Estandarización',
              '¿Todo el conjunto usa la misma convención?',
              'Sí: reescribe a la convención',
              'ISO 8601, catálogos oficiales, unidades, nombres de columnas (p. 59)',
              'Las 9 fechas de facturas ya están en AAAA-MM-DD'
            ]
          ] },
        { type: 'p', text: '**Relación con las clases anteriores:** la Clase 02 aplicó una estandarización mínima (espacios, mayúsculas y tipos); aquí se coloca en un marco con la validación que la precede y la sigue. **Relación con las dimensiones:** la validación sustenta la consistencia y la validez (esta última, ampliación de literatura externa); normalizar y estandarizar evita falsas inconsistencias, como contar «D» y «Dado de alta» como categorías distintas.' },
        { type: 'callout', tone: 'tip', title: 'Orden de trabajo', text: 'Validar, normalizar o estandarizar y volver a validar. La segunda validación comprueba el efecto: si una regla sigue fallando después de unificar, el problema no era de escritura sino de contenido.' }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
cli = pd.DataFrame(datos["lote"])
fac = pd.DataFrame(datos["facturas"])

# 1. VALIDAR: comprueba reglas y reporta; no modifica el dato
def presente(s):
    return s.notna() & s.fillna("").str.strip().ne("")

reglas = {
    "Contract está en el catálogo": ("Contract", lambda s: s.isin(datos["dominios"]["Contract"])),
    "email tiene formato":          ("email", lambda s: s.str.fullmatch(r"[^@\\s]+@[^@\\s]+\\.[^@\\s]+").fillna(False)),
    "TotalCharges es numérico":     ("TotalCharges", lambda s: pd.to_numeric(s, errors="coerce").notna()),
}
for nombre, (col, ok) in reglas.items():
    ev = cli[presente(cli[col])]                      # solo celdas presentes
    malos = ev.loc[~ok(ev[col]), "customerID"].tolist()
    print(f"VALIDAR     {nombre}: {len(ev) - len(malos)}/{len(ev)}; incumplen {malos}")

# 2. NORMALIZAR valores: variantes de un mismo significado -> un valor canónico
#    (ejemplo ilustrativo propio, en la línea de «Dado de alta» / «D» del libro)
estado = pd.Series(["Dado de alta", "D", " dado de alta ", "DADO DE ALTA", "Baja"])
canon = {"dado de alta": "D", "d": "D", "baja": "B"}
print("NORMALIZAR ", estado.str.strip().str.lower().map(canon).tolist())

# 3. ESTANDARIZAR: una convención común (ISO 8601: AAAA-MM-DD)
mixtas = pd.Series(["2026-12-01", "01/12/2026", "2026/12/02"])      # formatos mezclados
estandar = pd.concat([pd.to_datetime(mixtas[mixtas.str.fullmatch(r"\\d{4}-\\d{2}-\\d{2}")], format="%Y-%m-%d"),
                      pd.to_datetime(mixtas[mixtas.str.fullmatch(r"\\d{2}/\\d{2}/\\d{4}")], format="%d/%m/%Y"),
                      pd.to_datetime(mixtas[mixtas.str.fullmatch(r"\\d{4}/\\d{2}/\\d{2}")], format="%Y/%m/%d")]).sort_index()
print("ESTANDARIZAR", estandar.dt.strftime("%Y-%m-%d").tolist())
iso = pd.to_datetime(fac["fecha"], format="%Y-%m-%d", errors="coerce")
print("Fechas de facturas en ISO 8601:", int(iso.notna().sum()), "de", len(fac))`, output: `VALIDAR     Contract está en el catálogo: 12/13; incumplen ['C10']
VALIDAR     email tiene formato: 10/11; incumplen ['C09']
VALIDAR     TotalCharges es numérico: 11/12; incumplen ['C12']
NORMALIZAR  ['D', 'D', 'D', 'D', 'B']
ESTANDARIZAR ['2026-12-01', '2026-12-01', '2026-12-02']
Fechas de facturas en ISO 8601: 9 de 9`, explanation: 'La validación cuenta sobre celdas presentes (lo que falta se mide como completitud, no como invalidez) y solo reporta: C10, C09 y C12 incumplen. La normalización lleva cuatro escrituras de «Dado de alta» a `D`; el diccionario es explícito y una escritura desconocida daría `NaN`, que debe revisarse y no rellenarse. La estandarización lleva a ISO 8601 fechas con tres formatos mezclados usando un formato declarado para cada patrón (nunca se adivina el orden día-mes). Los ejemplos de estado y de fechas mezcladas son ilustrativos y están construidos para la clase; las fechas de facturas sí vienen del lote.' },
        { type: 'callout', tone: 'warning', title: 'Normalizar no corrige un error', text: '«Three year» (C10) no es una variante de «Two year»: es un valor fuera del catálogo. Solo la evidencia del contrato permitió corregirlo (diapositiva 18). Normalizar una variante cuyo significado se ignora oculta el problema en lugar de resolverlo.' },
        { type: 'callout', tone: 'error', title: 'Error frecuente: convertir fechas sin declarar el formato', text: 'La cadena `05/12/2026` puede ser 5 de diciembre o 12 de mayo. Convertir sin `format=` deja la decisión a la configuración regional o a una heurística; estandarizar a ISO 8601 exige declarar primero el formato de origen.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿Por qué la validación no modifica los datos, mientras que la normalización y la estandarización sí?', answer: 'La validación responde si un dato cumple una regla y su resultado es un informe de excepciones; no sabe cuál debería ser el valor correcto. Normalizar y estandarizar aplican una transformación conocida (variantes a un canon; formatos a una convención) y por eso cambian valores. Mantenerlas separadas permite medir el problema antes de tocarlo y comprobar después que la transformación lo resolvió.' },
        { type: 'question', prompt: 'En el lote, C10 tiene `Three year` en `Contract`. ¿Es un caso de normalización de valores? Justifica.', answer: 'No. La normalización unifica variantes de un mismo significado (por ejemplo «Dado de alta» y «D»). `Three year` no es otra escritura de un contrato existente: no pertenece al catálogo (Month-to-month, One year, Two year). Es una violación de dominio que la validación detecta; solo se corrigió porque un contrato verificado indicaba Two year.' },
        { type: 'question', prompt: 'El libro menciona ISO 8601 al hablar de estandarización. ¿Qué problema resuelve y qué precaución exige al convertir?', answer: 'ISO 8601 fija un formato de fecha inequívoco (AAAA-MM-DD), de modo que dos sistemas lean la misma fecha igual y que el orden alfabético coincida con el cronológico. Al convertir desde otro formato hay que declarar el formato de origen (por ejemplo día/mes/año), porque `05/12/2026` es ambiguo; de lo contrario se estandariza una fecha equivocada con apariencia de correcta.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 54–55 (técnicas críticas), p. 58 (validación y normalización de valores) y p. 59 (estandarización)' },
            { label: 'Clase 02: estandarización mínima y registro de transformaciones' },
            { label: 'Documentación de Pandas: to_datetime', href: 'https://pandas.pydata.org/docs/reference/api/pandas.to_datetime.html' }
          ] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 21 */
  'tres-normalizaciones': {
    kind: 'academic',
    context: 'La palabra normalización tiene tres significados en este curso: unificar valores, cambiar la escala de una variable y organizar tablas en formas normales. Se distinguen por lo que cambian, para qué sirven y quién las usa.',
    concepts: ['normalizacion-datos', 'normalizacion-estadistica', 'normalizacion-relacional', 'estandarizacion-datos'],
    guide: { section: '20–21. Validar, normalizar y estandarizar' },
    sections: {
      fundamentos: [
        { type: 'p', text: 'El libro «Adquisición, gestión y gobernanza de datos» trata la normalización de valores (p. 58) y la normalización estadística, con logaritmos y escalado antes de aprendizaje automático (p. 59); su glosario incluye «Normalización de datos» (p. 95). La **normalización relacional** (formas normales) es **ampliación de literatura externa** (Codd; Elmasri & Navathe, 2016) y no se desarrolla en el libro.' },
        { type: 'table', caption: 'Tres significados de normalizar', headers: ['Significado', 'Qué cambia', 'Para qué', 'Quién la usa', 'Fuente'], rows: [
            ['De valores', 'El texto de los valores: variantes a un valor canónico', 'Comparar, agrupar y validar contra catálogos', 'Calidad y limpieza de datos', '«Adquisición, gestión y gobernanza de datos», p. 58'],
            [
              'Estadística (escalado)',
              'La escala de una variable numérica',
              'Que variables de magnitud distinta sean comparables para un modelo',
              'Ciencia de datos y aprendizaje automático',
              '«Adquisición, gestión y gobernanza de datos», p. 59'
            ],
            ['Relacional', 'La estructura de las tablas según sus dependencias', 'Evitar redundancia y anomalías de actualización', 'Diseño de bases de datos', 'Literatura externa']
          ] },
        { type: 'formula', expression: 'x′ = (x − mín) / (máx − mín);  z = (x − μ) / σ;  x′ = log(1 + x)', explanation: 'Fórmulas habituales de la estadística; el libro nombra logaritmos y escalado sin fórmulas. Min-max lleva los valores a [0, 1]; el z-score deja media 0 y desviación 1; el logaritmo reduce el peso de colas largas (con `log1p` se admiten ceros).' },
        { type: 'callout', tone: 'warning', title: 'Tres palabras iguales, tres decisiones distintas', text: 'Normalizar un campo categórico no escala nada; escalar `MonthlyCharges` no corrige un error de captura (el 42.30 de C04 sigue siendo inexacto en cualquier escala); y la normalización relacional no se hace sobre un DataFrame para «limpiar»: reorganiza tablas para que cada dato dependa de su clave. Al oír «normalicé la base», la primera pregunta es cuál de las tres.' }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import json
import numpy as np
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
cli = pd.DataFrame(datos["lote"])

# 1. De valores: variantes -> un valor canónico (cambia el texto, no la escala)
variantes = pd.Series(["Month-to-month", "month to month ", "MONTH-TO-MONTH", "One year", "one year"])
canon = {"month-to-month": "Month-to-month", "month to month": "Month-to-month", "one year": "One year"}
limpio = variantes.str.strip().str.lower().map(canon)
print("De valores :", variantes.nunique(), "variantes ->", limpio.unique().tolist())

# 2. Estadística: cambia la escala de una variable numérica (para modelos)
unico = cli.drop_duplicates("customerID")            # una fila por cliente
mc = pd.to_numeric(unico["MonthlyCharges"], errors="coerce").dropna()
tc = pd.to_numeric(unico["TotalCharges"], errors="coerce").dropna()
tabla = pd.DataFrame({
    "MonthlyCharges": mc,
    "min-max": ((mc - mc.min()) / (mc.max() - mc.min())).round(3),
    "z-score": ((mc - mc.mean()) / mc.std(ddof=0)).round(2),
})
print("\\nEstadística:", len(mc), "clientes con MonthlyCharges numérico")
print(tabla.sort_values("MonthlyCharges").head(3).to_string(index=False))
print("Rango de TotalCharges:", tc.min(), "a", tc.max(), "-> con log1p:",
      round(np.log1p(tc).min(), 2), "a", round(np.log1p(tc).max(), 2))

# 3. Relacional: ¿cada correo depende solo del cliente? (dependencia customerID -> email)
dep = cli.dropna(subset=["email"]).groupby("customerID")["email"].nunique()
print("\\nRelacional : clientes con más de un correo:", dep[dep > 1].index.tolist())
cliente = cli.drop_duplicates("customerID")[["customerID", "gender", "email"]]
print("Tabla cliente:", cliente.shape, "- una fila por cliente (sin repetir sus atributos)")`, output: `De valores : 5 variantes -> ['Month-to-month', 'One year']

Estadística: 11 clientes con MonthlyCharges numérico
 MonthlyCharges  min-max  z-score
          20.25    0.000    -1.59
          29.85    0.121    -1.19
          35.40    0.191    -0.96
Rango de TotalCharges: 0.0 a 1949.4 -> con log1p: 0.0 a 7.58

Relacional : clientes con más de un correo: ['C07']
Tabla cliente: (12, 3) - una fila por cliente (sin repetir sus atributos)`, explanation: 'Primero, cinco escrituras de contratos se reducen a dos valores canónicos con un diccionario explícito. Segundo, sobre una fila por cliente, 11 clientes tienen `MonthlyCharges` numérico: min-max y z-score (con desviación poblacional) cambian la escala y conservan el orden; `log1p` comprime `TotalCharges` de 0.0–1949.4 a 0.0–7.58. Tercero, se prueba la dependencia «el cliente determina su correo»: solo se viola en C07, la misma fila en conflicto de las diapositivas 16 y 18. Una clave que no determina sus atributos es la señal que la normalización relacional trata de evitar; la tabla `cliente` sin duplicar tiene 12 filas.' },
        { type: 'h', text: 'Formas normales en una línea' },
        { type: 'list', items: [
            '**1FN:** valores atómicos y sin grupos repetidos en una celda.',
            '**2FN:** además, ningún atributo depende solo de una parte de la clave compuesta.',
            '**3FN:** además, ningún atributo depende de otro atributo que no sea clave (dependencia transitiva).'
          ] },
        { type: 'callout', tone: 'tip', title: 'Escalar sin filtrar información', text: 'Cuando el escalado prepara un modelo, el mínimo, el máximo, la media y la desviación se calculan con los datos de entrenamiento y se reutilizan para los datos nuevos; calcularlos con todo el conjunto filtra información del futuro. Es práctica estándar de aprendizaje automático (complemento externo).' }
      ],
      repaso: [
        { type: 'question', prompt: 'Alguien dice «normalicé la base de clientes». ¿Qué tres preguntas harías para saber qué hizo?', answer: 'Preguntaría si unificó valores (variantes a un canon, normalización de valores), si cambió la escala de variables numéricas (normalización estadística, para un modelo) o si reorganizó tablas según dependencias (normalización relacional, formas normales). Cada una cambia cosas distintas (texto, escala, estructura) y se evalúa con criterios distintos, así que sin precisar cuál no se puede juzgar el resultado.' },
        { type: 'question', prompt: 'Tras escalar con min-max, el `MonthlyCharges` de C04 (42.30) vale un número entre 0 y 1. ¿Mejoró su exactitud?', answer: 'No. El escalado transforma la magnitud de todos los valores con la misma función y conserva su orden; no consulta ninguna fuente. El valor correcto según el contrato es 45.30 y, escalado o no, 42.30 sigue siendo incorrecto. La exactitud se corrige con evidencia (el contrato), no con una transformación de escala.' },
        { type: 'question', prompt: 'La comprobación «cada `customerID` tiene un único correo» falla solo en C07. ¿Qué indica en términos de integridad y de normalización relacional?', answer: 'Indica que la clave `customerID` no determina sus atributos en C07, que aparece en dos filas con correos distintos: es una violación de integridad de entidad (la clave no identifica una sola fila) y, a la vez, el tipo de dependencia que una estructura normalizada protege. La solución no es normalizar más sino resolver el conflicto con evidencia; mientras tanto C07 permanece en cuarentena.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 58 (normalización de valores), p. 59 (normalización estadística) y p. 95 (glosario)' },
            { label: 'Ampliación de literatura externa: Elmasri, R., & Navathe, S. B. (2016). Fundamentals of Database Systems (7.ª ed.). Pearson' },
            { label: 'Ampliación de literatura externa: Codd, E. F. (1970). A relational model of data for large shared data banks. Communications of the ACM, 13(6)' }
          ] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 22 */
  'pipeline-validacion': {
    kind: 'academic',
    context: 'Los nueve pasos de un flujo de validación (cargar datos, identificar estructura, definir reglas, ejecutar validaciones, identificar excepciones, calcular indicadores, proponer remediaciones, revalidar y generar reporte) con el código que los ejecuta sobre el lote de la clase. El simulador de la diapositiva sincroniza cada paso con su fragmento de código.',
    concepts: ['regla-calidad', 'indicador-calidad', 'validacion-datos', 'registro-excepciones', 'remediacion-datos', 'revalidacion', 'cuarentena-datos', 'registro-no-evaluable', 'reporte-calidad'],
    guide: { section: '22–23. Pipeline de validación y reporte de calidad' },
    sections: {
      fundamentos: [
        { type: 'p', text: 'Un pipeline de validación convierte las ideas de la clase en un procedimiento repetible: **mismas reglas, mismos pasos y cifras comparables**. Es una elaboración didáctica de la clase, apoyada en las técnicas de validación del libro «Adquisición, gestión y gobernanza de datos» (pp. 58–59) y en el diagnóstico que pide la Actividad 2.1 (Actividad 2.1, p. 3).' },
        { type: 'flow', caption: 'Nueve pasos', steps: [
            '1. Cargar datos: el lote tal como llega',
            '2. Identificar estructura: columnas esperadas',
            '3. Definir reglas de calidad',
            '4. Ejecutar validaciones: aplicar las reglas a cada celda o registro',
            '5. Identificar excepciones: registrar cada incumplimiento',
            '6. Calcular indicadores (antes)',
            '7. Proponer remediaciones: corregir, aislar, rechazar o investigar',
            '8. Revalidar con las mismas reglas',
            '9. Generar reporte antes y después'
          ] },
        { type: 'table', caption: 'Qué ocurre en cada paso con el lote de la clase', headers: ['Paso', 'Pregunta', 'Resultado en el lote'], rows: [
            ['1. Cargar datos', '¿Qué llegó?', '13 filas; todos los valores como texto, como en un CSV'],
            ['2. Identificar estructura', '¿Están las columnas esperadas?', 'Las 8 columnas obligatorias están presentes'],
            ['3. Definir reglas', '¿Qué significa cumplir?', '8 reglas de columna y 3 reglas entre filas o frente a una referencia (consistencia, exactitud, unicidad)'],
            ['4. Ejecutar validaciones', '¿Qué celdas incumplen?', '104 celdas obligatorias evaluadas'],
            ['5. Identificar excepciones', '¿Cuáles y por qué?', '15 excepciones, cada una un incumplimiento (fila, columna, regla), en 11 filas: 6 faltantes, 3 inválidos, 1 inconsistencia, 3 discrepancias de exactitud y 2 claves duplicadas'],
            ['6. Calcular indicadores', '¿Cuánto?', 'Completitud 98/104 = 94,2 %; validez 95/98 = 96,9 %; consistencia 8/9 = 88,9 %; exactitud 5/8 = 62,5 %; unicidad 12/13 = 92,3 %'],
            ['7. Proponer remediaciones', '¿Qué se hace con cada excepción?', '13 filas pasan a 10 ajustadas y 3 en cuarentena'],
            ['8. Revalidar', '¿Se resolvió?', 'Completitud 75/80 = 93,8 %; validez 74/75 = 98,7 %; consistencia 7/8 = 87,5 %; exactitud 8/8 = 100 %; unicidad 10/10 = 100 %'],
            ['9. Generar reporte', '¿Qué se comunica y qué se decide?', 'Tabla antes y después con umbrales (diapositiva 23)']
          ] },
        { type: 'callout', tone: 'warning', title: 'Las mismas reglas antes y después', text: 'Si se cambian las reglas entre medir y revalidar, la comparación pierde sentido: una «mejora» podría deberse a que se relajó la regla y no a que el dato mejoró. Las reglas se versionan junto con el reporte.' }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import json
from decimal import Decimal, ROUND_HALF_UP
import pandas as pd

def pct(n, d):                                   # porcentaje con un decimal, mitad hacia arriba
    return float((Decimal(100 * n) / Decimal(d)).quantize(Decimal("0.1"), ROUND_HALF_UP)) if d else None

# 1. CARGAR: todo llega como texto, como en un CSV
datos = json.load(open("dataset.json", encoding="utf-8"))
OBLIG, DOM = datos["columnas_obligatorias"], datos["dominios"]
lote = pd.DataFrame(datos["lote"])
lote["fila"] = lote["customerID"] + lote.groupby("customerID").cumcount().map(lambda n: "" if n == 0 else f"·{n + 1}")

# 2. ESTRUCTURA: columnas esperadas y forma del lote
print("2. Estructura:", lote.shape[0], "filas;", "faltan columnas:", sorted(set(OBLIG) - set(lote.columns)))

# 3. REGLAS: cada columna obligatoria con su condición de validez
num = lambda s: pd.to_numeric(s, errors="coerce")
REGLAS = {
    "customerID": lambda s: s.str.fullmatch(r"C\\d{2}"),
    "gender": lambda s: s.isin(DOM["gender"]),
    "Contract": lambda s: s.isin(DOM["Contract"]),
    "tenure": lambda s: s.str.fullmatch(r"\\d+"),
    "MonthlyCharges": lambda s: num(s) > 0,
    "TotalCharges": lambda s: num(s) >= 0,
    "email": lambda s: s.str.fullmatch(r"[^@\\s]+@[^@\\s]+\\.[^@\\s]+"),
    "Churn": lambda s: s.isin(DOM["Churn"]),
}

def evaluar(df):
    falta = df[OBLIG].isna() | df[OBLIG].apply(lambda s: s.fillna("").str.strip().eq(""))
    valida = pd.DataFrame({c: REGLAS[c](df[c].fillna("")).fillna(False).astype(bool) for c in OBLIG})
    # consistencia: evaluable solo si tenure, MonthlyCharges y TotalCharges existen y son válidos
    base = ~falta[["tenure", "MonthlyCharges", "TotalCharges"]].any(axis=1) & valida[["tenure", "MonthlyCharges", "TotalCharges"]].all(axis=1)
    t, m, tot = num(df["tenure"]), num(df["MonthlyCharges"]), num(df["TotalCharges"])
    conforme = base & ((t == 0) & (tot == 0) | (t >= 1) & (tot >= m))
    # exactitud: solo filas con contrato verificado en la referencia
    ref = pd.DataFrame(datos["referencia"]["registros"]).rename(columns={"Contract": "C_ref", "MonthlyCharges": "M_ref"})
    r = df[["customerID", "Contract", "MonthlyCharges"]].merge(ref, on="customerID", how="left")
    verif = r["C_ref"].notna().to_numpy()
    c_ok = verif & (r["Contract"].str.strip() == r["C_ref"]).to_numpy()
    m_ok = verif & (num(r["MonthlyCharges"]).round(2) == r["M_ref"].round(2)).to_numpy()
    return {"falta": falta, "valida": valida, "base": base, "conforme": conforme,
            "verif": pd.Series(verif, index=df.index), "c_ok": pd.Series(c_ok, index=df.index),
            "m_ok": pd.Series(m_ok, index=df.index), "coincide": pd.Series(c_ok & m_ok, index=df.index)}

def indicadores(df):
    e, n = evaluar(df), len(df)
    presentes = int((~e["falta"]).to_numpy().sum())
    celdas = n * len(OBLIG)
    validas = int((e["valida"] & ~e["falta"]).to_numpy().sum())
    return {
        "completitud": (presentes, celdas),
        "validez": (validas, presentes),
        "consistencia": (int(e["conforme"].sum()), int(e["base"].sum())),
        "exactitud": (int(e["coincide"].sum()), int(e["verif"].sum())),
        "cobertura": (int(e["verif"].sum()), n),
        "unicidad": (int(df["customerID"].nunique()), n),
    }

# 4. EJECUTAR VALIDACIONES y 5. IDENTIFICAR EXCEPCIONES: una excepción es un incumplimiento (fila, columna, regla)
e = evaluar(lote)
ex = [(lote.loc[i, "fila"], c, lote.loc[i, c], "regla de validez")
      for c in OBLIG for i in lote.index if not e["falta"].loc[i, c] and not e["valida"].loc[i, c]]
ex += [(lote.loc[i, "fila"], c, "(vacío)", "obligatorio ausente") for c in OBLIG for i in lote.index if e["falta"].loc[i, c]]
ex += [(lote.loc[i, "fila"], "TotalCharges", lote.loc[i, "TotalCharges"], "inconsistencia")
       for i in lote.index if e["base"][i] and not e["conforme"][i]]
ex += [(lote.loc[i, "fila"], c, lote.loc[i, c], "distinto de la referencia")
       for c, ok in (("Contract", "c_ok"), ("MonthlyCharges", "m_ok")) for i in lote.index
       if e["verif"][i] and not e[ok][i]]
rep = lote["customerID"].duplicated(keep=False)
ex += [(lote.loc[i, "fila"], "customerID", lote.loc[i, "customerID"], "clave duplicada") for i in lote.index if rep[i]]
excepciones = pd.DataFrame(ex, columns=["fila", "columna", "valor", "motivo"]).sort_values("fila", kind="stable")
print("5. Excepciones:", len(excepciones), "en", excepciones["fila"].nunique(), "filas")
print(excepciones.groupby("motivo").size().to_string())
print(excepciones.to_string(index=False))

# 6. INDICADORES (antes)
ind_antes = indicadores(lote)

# 7. REMEDIACIÓN: corregir con evidencia y aislar sin borrar
plan = datos["remediacion"]
ajustado = lote.copy()
for fix in plan["corregir"]:
    ajustado.loc[ajustado["customerID"] == fix["customerID"], fix["columna"]] = fix["nuevo"]
aislar = [a["customerID"] for a in plan["aislar"]]
cuarentena = ajustado[ajustado["customerID"].isin(aislar)]
ajustado = ajustado[~ajustado["customerID"].isin(aislar)].reset_index(drop=True)
print("7. Remediación:", len(lote), "->", len(ajustado), "filas; cuarentena:", cuarentena["fila"].tolist())

# 8. REVALIDAR con las mismas reglas
ind_despues = indicadores(ajustado)

# 9. REPORTE
filas = []
for k in ["completitud", "validez", "consistencia", "exactitud", "cobertura", "unicidad"]:
    (a, b), (c, d) = ind_antes[k], ind_despues[k]
    filas.append({"indicador": k, "antes": f"{a}/{b} = {pct(a, b)}", "después": f"{c}/{d} = {pct(c, d)}"})
print("\\n" + pd.DataFrame(filas).to_string(index=False))`, output: `2. Estructura: 13 filas; faltan columnas: []
5. Excepciones: 15 en 11 filas
motivo
clave duplicada              2
distinto de la referencia    3
inconsistencia               1
obligatorio ausente          6
regla de validez             3
 fila        columna          valor                    motivo
  C03          email        (vacío)       obligatorio ausente
  C04 MonthlyCharges          42.30 distinto de la referencia
  C05   TotalCharges        (vacío)       obligatorio ausente
  C06          email        (vacío)       obligatorio ausente
  C06       Contract       One year distinto de la referencia
  C07         tenure        (vacío)       obligatorio ausente
  C07     customerID            C07           clave duplicada
C07·2     customerID            C07           clave duplicada
  C08         gender        (vacío)       obligatorio ausente
  C08 MonthlyCharges        (vacío)       obligatorio ausente
  C09          email c09correo.test          regla de validez
  C10       Contract     Three year          regla de validez
  C10       Contract     Three year distinto de la referencia
  C11   TotalCharges          45.00            inconsistencia
  C12   TotalCharges         1O5.20          regla de validez
7. Remediación: 13 -> 10 filas; cuarentena: ['C07', 'C12', 'C07·2']

   indicador         antes       después
 completitud 98/104 = 94.2  75/80 = 93.8
     validez  95/98 = 96.9  74/75 = 98.7
consistencia    8/9 = 88.9    7/8 = 87.5
   exactitud    5/8 = 62.5   8/8 = 100.0
   cobertura   8/13 = 61.5   8/10 = 80.0
    unicidad  12/13 = 92.3 10/10 = 100.0`, explanation: 'La función `evaluar` produce máscaras (faltante, válida, evaluable, conforme, verificable) y `indicadores` las resume como pares (numerador, denominador): ninguna cifra está escrita a mano. La consistencia solo evalúa filas con `tenure`, `MonthlyCharges` y `TotalCharges` presentes y válidos; la exactitud solo cuenta filas con contrato verificado en la referencia y la cobertura se reporta aparte. El helper `pct` redondea con mitad hacia arriba para coincidir con los resultados de referencia de la clase. Los fragmentos corresponden a los nueve pasos del simulador; las reglas y la referencia son ilustrativas de una organización ficticia.' },
        { type: 'callout', tone: 'warning', title: 'Límite', text: 'La simulación y este código usan datos sintéticos, un lote fijo de 13 filas, reglas y umbrales ilustrativos y una remediación fija; no ejecutan nada sobre datos del estudiante ni sustituyen un perfilado real.' },
        { type: 'callout', tone: 'info', title: 'Plantilla de razonamiento, no solución', text: 'Las reglas dependen de tu conjunto y de su propósito. Lo que se reutiliza es la estructura: declarar la regla, separar evaluables de no evaluables, registrar excepciones, medir con numerador y denominador, remediar con evidencia y revalidar.' }
      ],
      repaso: [
        { type: 'question', prompt: 'En el paso 5 hay 15 excepciones y la cuarentena del paso 7 tiene 3 filas. ¿Por qué los números no coinciden y por qué no es una contradicción?', answer: 'Miden unidades distintas. Una excepción es un incumplimiento (fila, columna, regla): 6 faltantes, 3 inválidos, 1 inconsistencia, 3 discrepancias de exactitud y 2 claves duplicadas, repartidos en 11 filas. La cuarentena cuenta filas aisladas. Además, no toda excepción termina en cuarentena: C04, C06 y C10 se corrigen con el contrato, C09 y C11 se investigan, C03 y C06 se solicitan al origen, y solo C12 y las dos filas de C07 se aíslan. Con las facturas (F002, F007, F008 y F009) el registro del notebook llega a 19: 15 del lote de clientes y 4 de facturas. El registro de excepciones es el insumo de la decisión, no su resultado.' },
        { type: 'question', prompt: '¿Por qué los indicadores «antes» se calculan en el paso 6, antes de remediar, y no al final?', answer: 'Porque el reporte necesita una línea base: sin medir antes de tocar los datos no se puede demostrar qué cambió ni separar la mejora real de los efectos de salir del denominador. Medir después de remediar y llamar a eso «el diagnóstico» ocultaría los problemas que ya se corrigieron.' },
        { type: 'question', prompt: 'Si en el paso 8 se relajara la regla del correo para aceptar cadenas sin `@`, ¿qué pasaría con la validez y qué opinas?', answer: 'C09 pasaría a ser válida y la validez subiría de 74/75 = 98,7 % a 75/75 = 100 %, sin que el dato haya mejorado: el indicador subió porque la regla se aflojó. La comparación antes y después solo es válida con las mismas reglas; un cambio de regla debe declararse y medirse de nuevo en ambos momentos.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 58–59 (validación, normalización y estandarización)' },
            { label: 'Actividad 2.1, p. 3 (diagnóstico con Accuracy, Completeness y Consistency en pandas; validación, normalización y estandarización documentadas)' },
            { label: 'Datos sintéticos y resultados de referencia de la clase (lote ficticio de 13 clientes y 9 facturas)' }
          ] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 23 */
  'reporte-calidad': {
    kind: 'academic',
    context: 'Reporte de calidad que compara el lote antes y después de la remediación: cada cifra con numerador y denominador, la cobertura de verificación, los no evaluables y la lectura frente a los umbrales ilustrativos. Explica por qué algunos indicadores empeoran aunque se corrigió el lote.',
    concepts: ['reporte-calidad', 'revalidacion', 'indicador-calidad', 'cobertura-verificacion', 'umbral-aceptacion', 'criticidad-regla', 'quality-gate', 'registro-no-evaluable'],
    guide: { section: '22–23. Pipeline de validación y reporte de calidad' },
    sections: {
      fundamentos: [
        { type: 'p', text: 'Un reporte de calidad comunica el resultado de las mediciones para que alguien decida. El libro «Adquisición, gestión y gobernanza de datos» asocia el marco de gobernanza con métricas de calidad definidas y procesos de mejora continua («Adquisición, gestión y gobernanza de datos», p. 41) y con auditoría periódica y trazabilidad (pp. 43–44). La estructura del reporte de esta clase es una elaboración didáctica; los umbrales son ilustrativos de una organización ficticia y no son exigencias.' },
        { type: 'table', caption: 'Antes (13 filas) y después (10 filas)', headers: ['Indicador', 'Regla', 'Antes', 'Después', 'Umbral (criticidad)', 'Lectura después'], rows: [
            ['Completitud', 'celdas obligatorias presentes / celdas obligatorias', '98/104 = 94,2 %', '75/80 = 93,8 %', '≥ 95 (alta)', 'FAIL'],
            ['Validez', 'celdas presentes válidas / celdas presentes', '95/98 = 96,9 %', '74/75 = 98,7 %', '≥ 98 (media)', 'PASS'],
            ['Consistencia', 'registros conformes / registros evaluables', '8/9 = 88,9 %', '7/8 = 87,5 %', '≥ 95 (alta)', 'FAIL'],
            ['Exactitud', 'coincidencias confirmadas / registros verificables', '5/8 = 62,5 %', '8/8 = 100 %', '≥ 95 (crítica)', 'PASS'],
            ['Cobertura de verificación', 'registros verificables / registros', '8/13 = 61,5 %', '8/10 = 80,0 %', 'sin umbral', 'informativa'],
            ['Unicidad', 'claves distintas / registros', '12/13 = 92,3 %', '10/10 = 100 %', '= 100 (crítica)', 'PASS'],
            ['Integridad referencial', 'facturas con cliente existente / facturas con clave evaluable', '7/8 = 87,5 %', '7/7 = 100 % (F007 aislada y F008 rechazada)', '= 100 (crítica)', 'PASS']
          ] },
        { type: 'h', text: 'Por qué algunos números empeoran o engañan' },
        { type: 'list', items: [
            '**Consistencia 88,9 % a 87,5 %:** la fila C07·2 era conforme y sale del denominador al pasar a cuarentena; 8/9 pasa a 7/8. Cambió el denominador, no la regla. C05 y C08 siguen sin poder evaluarse (2 no evaluables; antes eran 4).',
            '**Completitud 94,2 % a 93,8 %:** salen 24 celdas (3 filas por 8 columnas), de las que 23 estaban presentes y solo 1 faltante (`tenure` de C07). Quedan 5 faltantes (correo de C03 y C06, `TotalCharges` de C05, `gender` y `MonthlyCharges` de C08) porque no se imputó nada.',
            '**Validez 96,9 % a 98,7 %:** C10 se corrigió con el contrato y C12 salió a cuarentena; solo queda C09 (correo sin `@`). Parte de la mejora es corrección real y parte es salida de una fila.',
            '**Exactitud 62,5 % a 100 %:** C04, C06 y C10 se corrigieron con el contrato verificado. Pero la cobertura es 80,0 %: C05 y C08 siguen sin verificarse. «100 % exacto» no significa «todo es exacto». Además, el 8/8 es circular: solo confirma que las correcciones se aplicaron con la misma referencia con que se mide; no es una verificación independiente (requeriría otra fuente o una muestra verificada).',
            '**Integridad referencial 87,5 % a 100 %:** F007 (cliente C99 inexistente) se aísla y F008 (clave vacía) se rechaza, y ambas se conservan como evidencia. Quedan 7 facturas con clave evaluable y las 7 son válidas: 7/7 = 100 %. Arreglar los clientes por sí solo no cambia esta cifra (seguía en 7/8), y F002 y F009 siguen en investigación porque son errores de otro tipo.',
            '**Cobertura 61,5 % a 80,0 %:** sube porque salen del denominador tres filas no verificables (C07 por dos y C12), no porque se verificara algún registro nuevo (los verificables siguen siendo 8).',
            '**Unicidad 92,3 % a 100 %:** el conflicto de C07 no se resolvió, se aisló.'
          ] },
        { type: 'callout', tone: 'warning', title: 'Mejorar el indicador no es mejorar el dato', text: 'Un indicador sube al corregir un valor, pero también al sacar filas del denominador o al relajar una regla. El reporte debe decir cuál de las tres cosas ocurrió; si no, se premia a quien aísla más y no a quien repara mejor.' }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `# Continúa del bloque de la diapositiva 22: usa lote, ajustado, ind_antes e ind_despues.
UMBRAL = {k: (v["minimo"], v["criticidad"]) for k, v in datos["umbrales_ilustrativos"].items() if not k.startswith("_")}

def gate(ind):
    filas = []
    for k in ["completitud", "validez", "consistencia", "exactitud", "unicidad"]:
        n, d = ind[k]
        minimo, crit = UMBRAL[k]
        filas.append({"indicador": k, "valor": pct(n, d), "mínimo": minimo, "criticidad": crit,
                      "resultado": "PASS" if pct(n, d) >= minimo else "FAIL"})
    return pd.DataFrame(filas)

print("ANTES\\n", gate(ind_antes).to_string(index=False))
print("\\nDESPUÉS\\n", gate(ind_despues).to_string(index=False))

# ¿Por qué baja la consistencia si se corrigió el lote? Cambió el denominador.
ev_antes = set(lote.loc[evaluar(lote)["base"], "fila"])
ev_despues = set(ajustado.loc[evaluar(ajustado)["base"], "fila"])
print("\\nSalen del denominador de consistencia:", sorted(ev_antes - ev_despues))
print("No evaluables después:", sorted(set(ajustado["fila"]) - ev_despues))`, output: `ANTES
    indicador  valor  mínimo criticidad resultado
 completitud   94.2    95.0       alta      FAIL
     validez   96.9    98.0      media      FAIL
consistencia   88.9    95.0       alta      FAIL
   exactitud   62.5    95.0    crítica      FAIL
    unicidad   92.3   100.0    crítica      FAIL

DESPUÉS
    indicador  valor  mínimo criticidad resultado
 completitud   93.8    95.0       alta      FAIL
     validez   98.7    98.0      media      PASS
consistencia   87.5    95.0       alta      FAIL
   exactitud  100.0    95.0    crítica      PASS
    unicidad  100.0   100.0    crítica      PASS

Salen del denominador de consistencia: ['C07·2']
No evaluables después: ['C05', 'C08']`, explanation: 'El código continúa el de la diapositiva 22 (usa `lote`, `ajustado`, `ind_antes` e `ind_despues`) y lee los umbrales ilustrativos del conjunto de datos. La función `gate` compara cada indicador con su mínimo y muestra el resultado. Antes todas las reglas fallan; después pasan validez, exactitud y unicidad (las dos críticas incluidas) y siguen en FAIL completitud y consistencia, ambas de criticidad alta. La última parte demuestra el efecto del denominador: solo C07·2 sale de las filas evaluables para consistencia, y C05 y C08 siguen sin evaluar.' },
        { type: 'callout', tone: 'info', title: 'Qué decidir con este resultado', text: 'Con estos umbrales ilustrativos, dos reglas de criticidad alta siguen en FAIL, de modo que el resultado del gate es FAIL (no FAIL_CRITICA): el lote no se acepta automáticamente. Su uso solo puede autorizarlo el Data Owner como excepción documentada, una decisión de gobernanza y no un resultado del gate (diapositiva 25); el reporte debe presentarla con sus cifras, no esconderla.' },
        { type: 'h', text: 'Contenido mínimo de un reporte' },
        { type: 'list', items: [
            'Alcance: lote, fecha, número de registros y versión de las reglas.',
            'Para cada indicador: regla, numerador, denominador y no evaluables.',
            'Cobertura de verificación aparte de la exactitud.',
            'Umbral y criticidad usados, con su resultado.',
            'Excepciones principales y acción tomada, con evidencia.',
            'Comparación antes y después con los cambios de denominador explicados.',
            'Límites y decisiones pendientes con su responsable.'
          ] }
      ],
      repaso: [
        { type: 'question', prompt: 'La consistencia bajó de 88,9 % a 87,5 % después de remediar. ¿Empeoró la calidad? Explica con numerador y denominador.', answer: 'No necesariamente. Antes eran 8 registros conformes de 9 evaluables; después, 7 de 8. La fila C07·2 era conforme y salió de los dos términos al pasar a cuarentena, mientras que C11, el único no conforme, sigue. La razón cambió porque lo que se pone en el denominador cambió, no porque aparecieran nuevos errores. Por eso el reporte siempre muestra numerador y denominador y no solo el porcentaje.' },
        { type: 'question', prompt: 'La exactitud llegó a 100 % con una cobertura de 80,0 %. ¿Puede el reporte afirmar que el lote es exacto?', answer: 'No. El 100 % se calcula sobre los 8 registros verificables y la cobertura indica que 2 de las 10 filas (C05 y C08) no tienen contrato contra el cual comparar. Se puede afirmar que lo verificable es exacto, no que todo lo sea. Además esa cobertura subió solo porque salieron del denominador filas no verificables.' },
        { type: 'question', prompt: 'La unicidad llegó a 100 %. ¿Se resolvió el conflicto de C07?', answer: 'No. Se aislaron ambas filas de C07 en cuarentena y por eso las claves restantes son distintas. El conflicto (dos valores de `tenure` y dos correos) sigue pendiente y exige evidencia para decidir cuál es la verdadera. El indicador mide el conjunto de cálculo, no el estado de la cuarentena, y el reporte debe nombrarla.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 41 (métricas de calidad en el marco de gobernanza) y pp. 43–44 (auditoría periódica y trazabilidad)' },
            { label: 'Umbrales ilustrativos de una organización ficticia (no son exigencias institucionales ni normativas)' }
          ] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 24 */
  'monitoreo-historico': {
    kind: 'academic',
    context: 'Monitoreo de tres indicadores en ocho lotes semanales (S1 a S8): completitud del correo, integridad referencial y validez de `Contract`, frente a umbrales ilustrativos. Muestra cómo detectar una incidencia, qué hipótesis plantea y cómo se verifica.',
    concepts: ['monitoreo-calidad', 'indicador-calidad', 'umbral-aceptacion', 'incidencia-calidad', 'completitud-datos', 'integridad-referencial', 'validez-datos'],
    guide: { section: '24–25. Monitoreo histórico, incidencias y roles' },
    sections: {
      fundamentos: [
        { type: 'p', text: 'Medir un lote responde cómo están hoy los datos; monitorear repite la medición con las mismas reglas en el tiempo para ver tendencias y detectar incidencias. El libro «Adquisición, gestión y gobernanza de datos» asocia el marco de gobernanza con métricas de calidad y procesos de mejora continua («Adquisición, gestión y gobernanza de datos», p. 41) y con auditoría periódica (pp. 43–44). Los lotes, las fechas y los umbrales de esta diapositiva son sintéticos e ilustrativos.' },
        { type: 'table', caption: 'Ocho lotes y tres indicadores (umbrales: correo ≥ 95,0 %; integridad referencial ≥ 99,0 %; `Contract` válido ≥ 98,0 %)', headers: ['Lote', 'Fecha', 'Completitud del correo', 'Integridad referencial', 'Validez de `Contract`', 'Incumple'], rows: [
            ['S1', '2026-11-02', '98,0 %', '100,0 %', '99,5 %', 'ninguno'],
            ['S2', '2026-11-09', '98,1 %', '100,0 %', '99,5 %', 'ninguno'],
            ['S3', '2026-11-16', '98,0 %', '99,46 %', '99,5 %', 'ninguno'],
            ['S4', '2026-11-23', '98,0 %', '100,0 %', '99,5 %', 'ninguno'],
            ['S5', '2026-11-30', '80,0 %', '100,0 %', '99,5 %', 'completitud del correo'],
            ['S6', '2026-12-07', '80,0 %', '99,5 %', '99,5 %', 'completitud del correo'],
            ['S7', '2026-12-14', '97,6 %', '100,0 %', '99,5 %', 'ninguno'],
            ['S8', '2026-12-21', '98,1 %', '100,0 %', '99,5 %', 'ninguno']
          ] },
        { type: 'list', items: [
            '**S5:** 172 de 215 registros con correo = 80,0 %. **S6:** 176 de 220 = 80,0 %. Dos lotes seguidos por debajo del umbral de 95,0 %.',
            '**S6, integridad referencial:** 199 de 200 = 99,5 %. Es una huérfana, y 99,5 % cumple el umbral de 99,0 %: no es incumplimiento. S3 tuvo un valor casi igual: 184 de 185 = 99,46 % (se muestra como 99,5 %), mientras que S6 es 199/200 = 99,5 % exacto; no son el mismo valor. Con 200 claves evaluadas el umbral tolera hasta 2 huérfanas (198/200 = 99,0 %).',
            '**S7 y S8:** 207 de 212 = 97,6 % y 204 de 208 = 98,1 %: el indicador se recupera tras la acción correctiva (diapositiva 25).',
            '**Validez de `Contract`:** 99,5 % en los ocho lotes: un valor inválido por lote, estable y por encima del umbral.'
          ] },
        { type: 'callout', tone: 'info', title: 'Un umbral no es una tendencia', text: 'Un lote que cumple no está libre de defectos: S3 y S6 tuvieron una huérfana y todos los lotes tienen un `Contract` inválido. El umbral decide cuándo se escala; la serie dice si el defecto es estable, crece o aparece de pronto, como en S5.' }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import json
from decimal import Decimal, ROUND_HALF_UP
import pandas as pd

def pct(n, d):
    return float((Decimal(100 * n) / Decimal(d)).quantize(Decimal("0.1"), ROUND_HALF_UP))

mon = json.load(open("dataset.json", encoding="utf-8"))["monitoreo"]
u = mon["umbrales"]
filas = []
for l in mon["lotes"]:
    v = {"completitud_email": pct(l["email_presentes"], l["registros"]),
         "integridad_referencial": pct(l["fk_validas"], l["fk_evaluadas"]),
         "validez_contract": pct(l["contract_validos"], l["registros"])}
    filas.append({"lote": l["lote"], "fecha": l["fecha"], **v,
                  "incumple": [k for k in v if v[k] < u[k]]})
tabla = pd.DataFrame(filas)
print(tabla.to_string(index=False))

# Conteos que sostienen las cifras de los lotes bajo análisis
for l in mon["lotes"]:
    if l["lote"] in ("S4", "S5", "S6", "S7"):
        print(l["lote"], f"correo {l['email_presentes']}/{l['registros']}",
              f"| FK {l['fk_validas']}/{l['fk_evaluadas']}")
print("\\nEvento:", mon["evento"]["fecha"], "-", mon["evento"]["descripcion"])
print("Lotes con incumplimiento:", tabla.loc[tabla["incumple"].str.len() > 0, "lote"].tolist())`, output: `lote      fecha  completitud_email  integridad_referencial  validez_contract            incumple
  S1 2026-11-02               98.0                   100.0              99.5                  []
  S2 2026-11-09               98.1                   100.0              99.5                  []
  S3 2026-11-16               98.0                    99.5              99.5                  []
  S4 2026-11-23               98.0                   100.0              99.5                  []
  S5 2026-11-30               80.0                   100.0              99.5 [completitud_email]
  S6 2026-12-07               80.0                    99.5              99.5 [completitud_email]
  S7 2026-12-14               97.6                   100.0              99.5                  []
  S8 2026-12-21               98.1                   100.0              99.5                  []
S4 correo 194/198 | FK 178/178
S5 correo 172/215 | FK 195/195
S6 correo 176/220 | FK 199/200
S7 correo 207/212 | FK 192/192

Evento: 2026-11-27 - Despliegue de la versión 2 del formulario web de registro
Lotes con incumplimiento: ['S5', 'S6']`, explanation: 'Cada indicador se calcula con los conteos del lote (`email_presentes / registros`, `fk_validas / fk_evaluadas`, `contract_validos / registros`) y la lista `incumple` sale de comparar con los umbrales; nada está escrito a mano. Las líneas posteriores a la tabla muestran los conteos de los lotes S4 a S7, alrededor de la incidencia. El denominador de integridad referencial es `fk_evaluadas` (claves no nulas), no el número de registros. Datos sintéticos; la fecha del evento (27 de noviembre) cae entre S4 y S5.' },
        { type: 'list', items: [
            '**Mirar el umbral:** ¿qué lotes lo incumplen?',
            '**Mirar la serie:** ¿es un salto (S5) o una deriva lenta?',
            '**Mirar los denominadores:** S6 tiene 220 registros y 200 claves evaluadas; un cambio de volumen puede mover el porcentaje.',
            '**Mirar los eventos:** ¿ocurrió algo entre el último lote sano y el primero afectado? Es el origen de una hipótesis, no de una conclusión.'
          ] },
        { type: 'callout', tone: 'info', title: 'Umbral de alerta frente a umbral de aceptación', text: 'El umbral de monitoreo de la integridad referencial (99 %) es de alerta: dice cuándo una serie debe escalarse. No es el umbral de aceptación del Quality Gate (100 %), que decide si un lote se acepta. Un lote con 99,5 % no dispara la alerta de monitoreo y, aun así, no pasaría el gate.' },
        { type: 'callout', tone: 'warning', title: 'Límites del monitoreo de la clase', text: 'Son ocho puntos y umbrales fijos. No hay un modelo estadístico de control ni se infieren causas: la serie solo permite detectar y formular hipótesis que luego se verifican.' }
      ],
      repaso: [
        { type: 'question', prompt: 'En S6 la integridad referencial fue 199/200 = 99,5 %. ¿Es una incidencia? ¿Qué haría el equipo igualmente?', answer: 'No según el umbral ilustrativo de 99,0 %: 99,5 % lo cumple. Aun así, una huérfana es un hallazgo que se registra (la clave y el lote) y se vigila: S3 tuvo una huérfana de 185 (99,46 %) y no se repitió el patrón. Si se repitiera, o si el umbral fuera 100 %, pasaría a incidencia. Lo que no corresponde es atribuirla al formulario v2 sin evidencia.' },
        { type: 'question', prompt: '¿Por qué S5 y S6 se tratan como una sola incidencia y no como dos?', answer: 'Porque comparten el mismo indicador (completitud del correo), el mismo comportamiento (80,0 % en ambos), son lotes consecutivos posteriores al mismo evento y se recuperan juntos en S7. Tratarlos como dos incidencias duplicaría el trabajo y ocultaría que tienen una causa común. La integridad de S6 es una observación distinta.' },
        { type: 'question', prompt: 'Si el umbral de integridad referencial fuera 100 %, ¿qué lotes lo incumplirían y qué enseña?', answer: 'S3 (184/185 = 99,46 %, que se muestra como 99,5 %) y S6 (199/200 = 99,5 % exacto). Enseña que el umbral es una decisión de política: uno de 100 % convierte una sola huérfana en incidencia, mientras que uno de 99,0 % la tolera. Esa decisión corresponde al propietario del dato, con el costo de revisar más alertas frente al riesgo de dejar pasar defectos.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 41 (métricas de calidad y mejora continua) y pp. 43–44 (auditoría periódica)' },
            { label: 'Datos sintéticos de monitoreo de la clase (ocho lotes semanales ficticios)' }
          ] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 25 */
  'incidencias-roles': {
    kind: 'academic',
    context: 'Cómo se gestiona una incidencia de calidad: detectar, formular una hipótesis, verificarla con evidencia, actuar, comprobar la recuperación y documentar. Se distingue correlación temporal de causa confirmada y se asignan responsables (Owner, Steward y Custodian; este último es ampliación de literatura externa de la Clase 02, no exigida por la actividad).',
    concepts: ['incidencia-calidad', 'monitoreo-calidad', 'data-owner', 'data-steward', 'data-custodian', 'gobernanza-datos', 'trazabilidad', 'remediacion-datos'],
    guide: { section: '24–25. Monitoreo histórico, incidencias y roles' },
    sections: {
      fundamentos: [
        { type: 'p', text: 'El libro «Adquisición, gestión y gobernanza de datos» afirma que la calidad y la gobernanza no son lo mismo, pero se trabajan conjuntamente, y que un marco de gobernanza define métricas de calidad y procesos de mejora continua («Adquisición, gestión y gobernanza de datos», p. 41; Bernardo et al., 2024). En ese marco aparecen los roles de data owner y data steward (p. 41), junto con auditoría periódica y trazabilidad (pp. 43–44). El rol de custodio es una ampliación de literatura externa trabajada en la Clase 02 y no está exigido por la actividad.' },
        { type: 'flow', caption: 'Ciclo de una incidencia', steps: [
            'Detectar: el indicador cruza el umbral (S5)',
            'Registrar la incidencia con indicador, lote, valor y umbral',
            'Formular una hipótesis a partir de lo que cambió',
            'Verificar la hipótesis con evidencia',
            'Actuar sobre la causa y sobre los datos afectados',
            'Comprobar la recuperación en los lotes siguientes',
            'Documentar y cerrar'
          ] },
        { type: 'table', caption: 'Hipótesis frente a causa confirmada (caso ficticio)', headers: ['Etapa', 'Qué se afirma', 'Estado'], rows: [
            ['Observación', 'La completitud del correo cae a 80,0 % en S5 (172/215) y S6 (176/220)', 'Hecho medido'],
            ['Hipótesis', 'La caída coincide con el despliegue de la versión 2 del formulario web, el 27 de noviembre; la coincidencia temporal por sí sola no prueba la causa', 'No probada'],
            ['Verificación', 'El Data Steward revisó la configuración versionada del formulario v2 y los registros de prueba: el campo correo quedó marcado como opcional', 'Causa confirmada'],
            ['Acción', 'Restaurar la obligatoriedad del correo (equipo del formulario) y solicitar el dato faltante a los clientes de S5 y S6', 'Decidida'],
            ['Recuperación', 'S7 = 97,6 % y S8 = 98,1 %', 'Evidencia de apoyo']
          ] },
        { type: 'p', text: 'La recuperación en S7 **apoya** la explicación, pero no la prueba por sí sola; lo que la confirma es la revisión de la configuración. La huérfana de S6 (199/200) tampoco se atribuye al formulario: no hay evidencia que la relacione con él. El «equipo del formulario» que aparece en la acción forma parte del Data Custodian (Equipo de plataforma): es quien aplica el cambio técnico.' },
        { type: 'table', caption: 'Roles en la incidencia (cargos de la organización ficticia)', headers: ['Rol', 'Qué hace en una incidencia', 'En el caso'], rows: [
            ['Data Owner', 'Decide umbrales y prioridades; responde por el dato', 'Gerencia comercial: aprueba el umbral y la prioridad'],
            ['Data Steward', 'Investiga, documenta y coordina la corrección', 'Analista de datos de clientes'],
            ['Data Custodian (ampliación externa, no exigida por la actividad)', 'Aplica los cambios técnicos y protege el dato', 'Equipo de plataforma, que incluye al equipo del formulario: aplica el cambio técnico']
          ] },
        { type: 'callout', tone: 'error', title: 'Correlación temporal no es causalidad', text: 'Que dos cosas ocurran en fechas próximas es una pista, no una prueba: otra campaña, un cambio de fuente o un fallo de carga podrían coincidir también. La hipótesis orienta qué revisar; la causa se confirma con evidencia verificable, como la configuración versionada.' }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import json
import pandas as pd

mon = json.load(open("dataset.json", encoding="utf-8"))["monitoreo"]
lotes = {l["lote"]: l for l in mon["lotes"]}

incidencia = {
    "detectada en": "S5 (2026-11-30)",
    "indicador": "completitud del correo",
    "valor": f"{lotes['S5']['email_presentes']}/{lotes['S5']['registros']} (umbral {mon['umbrales']['completitud_email']} %)",
    "evento coincidente": f"{mon['evento']['fecha']}: {mon['evento']['descripcion']}",
    "hipótesis (no probada)": mon["hipotesis"],
    "causa confirmada": mon["causa_confirmada"],
    "acción": mon["accion"],
}
for k, v in incidencia.items():
    print(f"{k:24}{v}")

print("\\nResponsables")
for rol, quien in mon["responsables"].items():
    print(f"  {rol:15}{quien}")

# Verificación posterior a la acción: la hipótesis se sostiene si el indicador se recupera
for nombre in ("S6", "S7", "S8"):
    l = lotes[nombre]
    print(nombre, f"correo {l['email_presentes']}/{l['registros']} = {100 * l['email_presentes'] / l['registros']:.1f} %")`, output: `detectada en            S5 (2026-11-30)
indicador               completitud del correo
valor                   172/215 (umbral 95.0 %)
evento coincidente      2026-11-27: Despliegue de la versión 2 del formulario web de registro
hipótesis (no probada)  La caída de completitud del correo coincide con el despliegue del formulario v2; la coincidencia temporal por sí sola no prueba la causa.
causa confirmada        El Data Steward revisó la configuración del formulario v2: el campo correo quedó marcado como opcional. Evidencia: configuración versionada y registros de prueba.
acción                  Restaurar la obligatoriedad del correo (equipo del formulario) y solicitar el dato faltante a los clientes de S5 y S6.

Responsables
  data_owner     Gerencia comercial (aprueba umbral y prioridad)
  data_steward   Analista de datos de clientes (investiga, documenta y coordina la corrección)
  data_custodian Equipo de plataforma (aplica el cambio técnico)
S6 correo 176/220 = 80.0 %
S7 correo 207/212 = 97.6 %
S8 correo 204/208 = 98.1 %`, explanation: 'El registro de la incidencia se arma con los datos del conjunto: separa la observación, la hipótesis (no probada), la causa confirmada con su evidencia, la acción y los responsables, y comprueba la recuperación con los conteos de S6, S7 y S8. Los textos de hipótesis, causa y responsables son parte del caso ficticio de la clase.' },
        { type: 'h', text: 'Registro mínimo de una incidencia' },
        { type: 'list', items: [
            'Identificador, indicador, lote y valor frente al umbral.',
            'Hipótesis y evidencia con la que se verificó.',
            'Causa confirmada (si la hay) o estado pendiente.',
            'Acción, responsable y fecha.',
            'Verificación posterior (lotes siguientes) y fecha de cierre.'
          ] },
        { type: 'callout', tone: 'tip', title: 'Quién decide qué', text: 'Bajar el umbral del correo de 95 % a 80 % para que la alerta desaparezca no corrige nada y la decisión no es del analista: corresponde al Data Owner, con la evidencia del Steward y sin ocultar el defecto.' }
      ],
      repaso: [
        { type: 'question', prompt: 'En el caso del correo, ¿qué separa la hipótesis de la causa confirmada y qué papel juega la recuperación de S7?', answer: 'La hipótesis salió de una coincidencia temporal (el despliegue del formulario v2 el 27 de noviembre). Se convirtió en causa confirmada cuando el Data Steward revisó la configuración versionada y los registros de prueba y comprobó que el campo correo estaba marcado como opcional. La recuperación de S7 (97,6 %) apoya la explicación tras la acción, pero por sí sola no prueba la causa: la prueba fue la verificación directa.' },
        { type: 'question', prompt: 'Alguien propone cambiar el umbral del correo a 80 % para que S5 y S6 «pasen». ¿Quién decide y qué opinas?', answer: 'El umbral lo decide el Data Owner (aquí la gerencia comercial), con la evidencia del Steward y la implementación del Custodian si cambia algo técnico. Bajar el umbral para que desaparezca la alerta no corrige el dato: los correos siguen faltando. Solo sería defendible si el propósito del dato cambió y el propietario lo aprueba de forma documentada.' },
        { type: 'question', prompt: '¿Por qué no se atribuye la huérfana de S6 al formulario v2?', answer: 'No hay evidencia que las relacione: la causa confirmada (campo correo opcional) explica la falta de correos, no una clave foránea sin cliente. Además la integridad de S5 fue 100 % pese a estar también afectado por el formulario. Atribuirla al mismo evento sería confundir coincidencia con causa; se trata como una observación aparte que se vigila.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 41 (calidad y gobernanza; data owner y data steward), pp. 43–44 (auditoría y trazabilidad)' },
            { label: 'Clase 02: roles Data Owner, Data Steward y Data Custodian' },
            { label: 'Caso ficticio de monitoreo de la clase (correo, formulario v2 y roles)' }
          ] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 26 */
  'actividad-21': {
    kind: 'academic',
    context: 'Orientaciones para la parte de calidad de la Actividad 2.1 (pasos 4 y 5): qué pide, cómo se conecta con lo visto en la clase y qué preguntas conviene hacerse. La clase orienta; no resuelve la actividad ni añade criterios a la rúbrica.',
    concepts: [
  'exactitud-datos',
  'completitud-datos',
  'consistencia-datos',
  'validacion-datos',
  'normalizacion-datos',
  'estandarizacion-datos',
  'indicador-calidad',
  'registro-no-evaluable',
  'data-profiling'
],
    guide: { section: '26–27. Orientaciones para la Actividad 2.1' },
    sections: {
      fundamentos: [
        { type: 'p', text: 'La Actividad 2.1 pondera el 50 % (Actividad 2.1, p. 2; Ruta de aprendizaje general, pp. 8–9). Los documentos institucionales remiten la fecha de entrega al cronograma académico del aula (Ruta de aprendizaje general, p. 12); la fecha **19 de enero de 2027** que muestra la plataforma de la clase procede del calendario del curso, no de esos documentos. Confirma siempre la fecha vigente en el aula.' },
        { type: 'table', caption: 'Lo que la actividad pide en la parte de calidad y dónde se trabaja en la clase', headers: ['Paso de la actividad', 'Qué pide', 'Dónde se trabaja'], rows: [
            ['1 a 3', 'Escenario, conjunto de datos público y fuentes con problemas de calidad', 'La clase orienta cómo reconocer problemas (diapositivas 10, 11 y 15)'],
            ['4', 'Diagnóstico con Accuracy, Completeness y Consistency en pandas (Actividad 2.1, pp. 3–4)', 'Diapositivas 6 a 8, 10 y 11, 22 y 23'],
            ['5', 'Validación, normalización y estandarización, documentadas (Actividad 2.1, pp. 3–4)', 'Diapositivas 18, 20 y 21'],
            ['6 a 9', 'Integración, estrategia de almacenamiento, agregación y modelos, IA o Blockchain', 'Clases 04 y 05 (diapositiva 27)'],
            ['10 y 11', 'Documento, notebook ejecutado, conjunto de datos, carpeta pública, APA 7 y PDF', 'Transversal']
          ] },
        { type: 'callout', tone: 'info', title: 'La rúbrica, solo como información', text: 'La rúbrica de la actividad se reparte en 30 %, 30 %, 25 % y 15 % (Actividad 2.1, rúbrica). Se menciona solo para informar: la clase no la reinterpreta, no añade criterios ni propone una plantilla calificable. Para su detalle, consulta el documento de la actividad y el video institucional que menciona (p. 6).' },
        { type: 'h', text: 'Preguntas para orientar tu propio diagnóstico' },
        { type: 'list', items: [
            '¿Qué columnas son obligatorias para el propósito de tu análisis y cuál es tu criterio de obligatoriedad? El libro limita la completitud a los atributos obligatorios según la política («Adquisición, gestión y gobernanza de datos», p. 57).',
            'Para cada dimensión: ¿cuál es tu regla verificable, cuál es el numerador, cuál es el denominador y qué registros quedan como no evaluables?',
            'Exactitud: ¿tienes una fuente verificable con la que comparar? Si no, el libro menciona métodos estadísticos para atípicos (p. 57); declara su límite y la cobertura.',
            'Consistencia: ¿qué relaciones entre atributos o entre sistemas deberían cumplirse? («Adquisición, gestión y gobernanza de datos», pp. 57–58).',
            'Paso 5: ¿qué transformaciones aplicaste, por qué y cómo registraste el antes y el después?',
            '¿Qué decisiones dejaste pendientes por falta de evidencia y quién podría aportarla?'
          ] },
        { type: 'callout', tone: 'warning', title: 'Lo que esta clase no hace', text: 'No entrega una solución, una plantilla calificable ni criterios nuevos de la rúbrica, y no reproduce preguntas del cuestionario final. Tu diagnóstico debe salir de tu conjunto de datos y de tu análisis.' }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
df = pd.DataFrame(datos["lote"])

def indicador(cumple, evaluable, nombre):
    """Numerador, denominador y no evaluables: lo que debe poder explicar cualquier cifra."""
    n, d = int(cumple[evaluable].sum()), int(evaluable.sum())
    print(f"{nombre}: {n}/{d} = {100 * n / d:.1f} %  | no evaluables: {int((~evaluable).sum())}")

# Regla ejemplo sobre el lote sintético de la clase (no sobre tu conjunto de la actividad)
tiene_correo = df["email"].notna() & df["email"].str.strip().ne("")
indicador(df["email"].str.contains("@", na=False), tiene_correo, "Correo con @ entre los presentes")
indicador(tiene_correo, pd.Series(True, index=df.index), "Correo presente entre todas las filas")`, output: `Correo con @ entre los presentes: 10/11 = 90.9 %  | no evaluables: 2
Correo presente entre todas las filas: 11/13 = 84.6 %  | no evaluables: 0`, explanation: 'El ejemplo muestra el patrón mínimo que debe poder explicar cualquier cifra: numerador, denominador y no evaluables. Se aplica al lote sintético de la clase (no a tu conjunto): entre las 11 filas con correo presente, 10 tienen `@` (90,9 %) y 2 filas no se evalúan por no tener correo; en cambio, la presencia del correo sobre todas las filas es 11/13 = 84,6 %. Son dos preguntas distintas que se responden con la misma estructura. Es un patrón de razonamiento: las reglas de tu conjunto las defines tú.' },
        { type: 'list', items: [
            '**Organiza el notebook por pasos:** carga, perfilado, reglas, indicadores, transformaciones documentadas y conclusiones; el notebook de la clase muestra una forma de hacerlo y puedes adaptarla.',
            '**Comenta lo que decides:** cada regla, umbral o transformación debe tener una frase que explique por qué.',
            '**Declara los límites:** qué no pudiste verificar, qué supusiste y qué quedó fuera.'
          ] },
        { type: 'callout', tone: 'tip', title: 'Comprobación antes de entregar', text: 'Para cada cifra de tu diagnóstico, ¿puedes decir de dónde sale el numerador, qué entra en el denominador y qué se dejó fuera? Si no, la cifra todavía no es defendible.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Un diagnóstico informa «exactitud de 100 %» sin más. ¿Qué falta para poder interpretarlo?', answer: 'Falta saber contra qué se comparó y cuántos registros se pudieron verificar: la cobertura de verificación y el denominador. Un 100 % sobre 8 registros verificables de 10 no dice nada de los otros 2, y un 100 % contra una fuente poco confiable no es evidencia de exactitud. La cifra necesita su regla, su numerador, su denominador y su cobertura.' },
        { type: 'question', prompt: 'Alguien calcula la completitud contando todas las columnas de su conjunto, incluida una opcional con 40 % de vacíos. ¿Qué problema hay?', answer: 'El libro limita la completitud a los atributos obligatorios según la política («Adquisición, gestión y gobernanza de datos», p. 57). Incluir una columna opcional penaliza la cifra por vacíos que son legítimos y mezcla dos preguntas: «¿falta lo obligatorio?» y «¿qué tan poblado está lo opcional?». Lo adecuado es declarar qué columnas son obligatorias y reportar lo opcional aparte.' },
        { type: 'question', prompt: '¿Qué debería quedar registrado al documentar una normalización?', answer: 'Al menos la columna afectada, la regla aplicada (por ejemplo, el diccionario de variantes), cuántas celdas cambiaron, ejemplos del antes y el después, el motivo y quién la decidió. Con ese registro otra persona puede reproducir el resultado y revertir la decisión si era incorrecta; sin él, el cambio es opaco y no trazable.' },
        { type: 'references', items: [
            { label: 'Actividad 2.1, p. 2 (ponderación y entrega), pp. 3–4 (diagnóstico y técnicas de aseguramiento), p. 6 (video institucional) y rúbrica' },
            { label: 'Ruta de aprendizaje general, pp. 8–9 (ponderación) y 12 (cronograma)' },
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, pp. 57–58 (dimensiones y su evaluación)' }
          ] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 27 */
  'ruta-actividad': {
    kind: 'academic',
    context: 'Qué parte de la Actividad 2.1 cubre la Clase 03 y qué parte llegará con la Clase 04 (integración) y la Clase 05 (inteligencia artificial y Blockchain), y cómo se relaciona la calidad con esos pasos. Los recursos introductorios son anticipados y no obligatorios.',
    concepts: ['calidad-datos', 'trazabilidad', 'linaje'],
    guide: { section: '26–27. Orientaciones para la Actividad 2.1' },
    sections: {
      fundamentos: [
        { type: 'table', caption: 'Pasos de la Actividad 2.1 y clase que los trabaja', headers: ['Pasos', 'Contenido', 'Clase'], rows: [
            ['1 a 3', 'Escenario, dataset público y fuentes con problemas de calidad', '03 (orienta la identificación de problemas)'],
            ['4', 'Diagnóstico Accuracy, Completeness y Consistency en pandas', '03'],
            ['5', 'Validación, normalización y estandarización documentadas', '03'],
            ['6 y 7', 'Integración, estrategia de almacenamiento (Data Warehouse, Data Lake o virtualización) y federación', '04 («Adquisición, gestión y gobernanza de datos», apartado 2.5, pp. 60–71)'],
            ['8', 'Agregación y clustering o clasificación supervisada', '04 y 05'],
            ['9', 'IA o Blockchain para calidad, trazabilidad, auditoría o monitoreo', '05 («Adquisición, gestión y gobernanza de datos», apartado 2.6.3, pp. 83–85)'],
            ['10 y 11', 'Documento, notebook, dataset y referencias', 'Transversal']
          ] },
        { type: 'p', text: 'La Clase 03 termina donde empieza la integración: con datos medidos, validados y con excepciones registradas. La Clase 04 pondrá varias fuentes en un mismo espacio; la Clase 05 revisará cómo la inteligencia artificial y Blockchain se relacionan con la calidad, la trazabilidad, la auditoría y el monitoreo.' },
        { type: 'callout', tone: 'info', title: 'Contexto, no contenido de esta clase', text: 'La Acción formativa 2 (foro no calificable sobre temas avanzados del apartado 2.6) es contexto de la sección; no es contenido evaluable de la Clase 03.' }
      ],
      aplicacion: [
        { type: 'h', text: 'Por qué la calidad va antes de integrar' },
        { type: 'table', caption: 'Defectos de la Clase 03 que se agravan al integrar', headers: ['Defecto del lote', 'Qué pasa al integrar fuentes'], rows: [
            ['Clave duplicada con datos en conflicto (C07)', 'Un `merge` repite o enfrenta filas y las cifras posteriores se inflan o se contradicen'],
            ['Factura huérfana (F007) o clave nula (F008)', 'Los registros quedan sin pareja o se cuentan mal en el cruce'],
            ['Valores fuera de catálogo (C10)', 'Dos fuentes con catálogos distintos producen categorías que no se pueden unir'],
            ['Formatos mezclados (fechas, correos)', 'Las comparaciones y uniones fallan o coinciden por error']
          ] },
        { type: 'list', items: [
            '**Antes de la Clase 04:** claves únicas y no nulas verificadas, catálogos y formatos estandarizados (por ejemplo, fechas ISO 8601), reglas versionadas y un registro de excepciones y cuarentena.',
            '**Después:** la integración hereda esas garantías o las pone en evidencia: una unión que multiplica filas suele señalar una clave que no es única.'
          ] },
        { type: 'callout', tone: 'tip', title: 'Recursos anticipados y no obligatorios', text: 'La página de recursos de la clase incluye lecturas introductorias hacia integración y aprendizaje automático, marcadas como anticipadas. No son requisito de la Clase 03 ni sustituyen lo que se trabajará en las clases 04 y 05.' }
      ],
      repaso: [
        { type: 'question', prompt: '¿Qué pasos de la Actividad 2.1 trabaja la Clase 03 y cuáles quedan para las clases 04 y 05?', answer: 'La Clase 03 trabaja el diagnóstico de calidad con exactitud, completitud y consistencia en pandas (paso 4) y la validación, normalización y estandarización documentadas (paso 5), y orienta la identificación de problemas de los pasos 1 a 3. Integración y estrategia de almacenamiento (pasos 6 y 7) corresponden a la Clase 04; agregación y modelos (paso 8) a las clases 04 y 05; y el uso de IA o Blockchain (paso 9) a la Clase 05. Los pasos 10 y 11 son transversales.' },
        { type: 'question', prompt: '¿Por qué conviene validar las claves antes de integrar dos fuentes?', answer: 'Porque una unión depende de que la clave identifique una sola fila y exista en ambas tablas. Con una clave duplicada la unión multiplica o contradice filas; con huérfanas o nulos quedan registros sin pareja. Detectarlo antes (integridad de entidad y referencial) es más barato y deja evidencia de qué registros se aislaron, en lugar de descubrir el problema en cifras ya integradas.' }
      ]
    }
  },

  /* ------------------------------------------------------------------ 28 */
  'sintesis': {
    kind: 'academic',
    context: 'Cierre de la Clase 03: cómo se encadenan medir con reglas, leer con numerador y denominador, remediar con evidencia, revalidar y monitorear con responsables.',
    concepts: ['indicador-calidad', 'remediacion-datos', 'quality-gate', 'integridad-datos', 'monitoreo-calidad'],
    guide: { section: '01–02. De la transformación a la medición' },
    sections: {
      fundamentos: [
        { type: 'p', text: 'La clase pasó de transformar datos (Clase 02) a **medir** su calidad y a decidir con evidencia. Cada idea tiene una cifra del lote que la ilustra.' },
        { type: 'table', caption: 'Ideas centrales y la cifra que las ilustra', headers: ['Idea', 'Cifra del lote'], rows: [
            ['Un indicador es regla, numerador, denominador y no evaluables', 'Consistencia 8/9 = 88,9 %, con 4 registros no evaluables'],
            ['La exactitud se lee junto con la cobertura de verificación', 'Exactitud 5/8 = 62,5 % con cobertura 8/13 = 61,5 %'],
            ['La integridad se verifica con claves y restricciones', 'Integridad referencial 7/8 = 87,5 %; F008 no evaluable'],
            ['Se remedia con evidencia y sin borrar por defecto', '3 correcciones con contrato y 3 filas en cuarentena'],
            ['Revalidar exige leer los denominadores', 'Consistencia 88,9 % a 87,5 % porque sale C07·2'],
            ['Monitorear detecta y los roles resuelven', 'Correo al 80,0 % en S5 y S6; causa confirmada por el Data Steward']
          ] },
        { type: 'callout', tone: 'tip', title: 'Cinco preguntas antes de comunicar una cifra', text: '¿Cuál es la regla? ¿Qué hay en el denominador y qué quedó fuera? ¿Con qué evidencia se corrigió lo que se corrigió? ¿Qué cobertura tiene la verificación? ¿Quién responde por el dato?' }
      ],
      aplicacion: [
        { type: 'list', items: [
            '**Qué llevar a la actividad:** el procedimiento, no las cifras; el método de declarar reglas, separar no evaluables, registrar excepciones y revalidar con las mismas reglas.',
            '**Qué estudiar después:** las ampliaciones de cada diapositiva, la guía de repaso y apoyo y el notebook de evaluación de calidad.'
          ] }
      ],
      repaso: [
        { type: 'question', prompt: 'Explica con un ejemplo de la clase por qué una cifra de calidad que mejora no siempre indica datos mejores.', answer: 'La unicidad pasó de 92,3 % a 100 % porque las dos filas en conflicto de C07 salieron del conjunto de cálculo (se aislaron), no porque el conflicto se resolviera. El indicador mide el conjunto resultante; una cifra puede mejorar por corrección real, por salida de filas del denominador o por relajar una regla, y el reporte debe decir cuál ocurrió.' },
        { type: 'question', prompt: '¿Por qué la clase insiste en conservar los registros aislados y registrar cada decisión?', answer: 'Porque eliminar o corregir sin rastro impide revisar la decisión si era errónea, y porque la evidencia puede llegar después (un contrato, una confirmación del origen). La cuarentena y el registro de excepciones convierten una decisión definitiva en una reversible y auditable, que es lo que permiten la trazabilidad y la gobernanza.' }
      ]
    }
  },

  /* ------------------------------------------------------------------ 29 */
  'recursos': {
    kind: 'administrative',
    context: 'Cómo usar la guía de repaso y apoyo, el notebook de evaluación de calidad, los recursos complementarios y la documentación oficial según el propósito de estudio, y qué cuidar al trabajar con ellos.',
    concepts: ['reporte-calidad', 'indicador-calidad'],
    guide: { section: '26–27. Orientaciones para la Actividad 2.1' },
    sections: {
      fundamentos: [
        { type: 'p', text: 'Los materiales de la Clase 03 se complementan y cada uno responde a una necesidad distinta. Conviene escoger según lo que se quiere lograr y no abrirlos todos a la vez.' },
        { type: 'table', caption: 'Materiales de la clase y su uso', headers: ['Recurso', 'Para qué sirve', 'Cómo usarlo'], rows: [
            [
              'Guía de repaso y apoyo (PDF)',
              'Profundiza dimensiones, indicadores, integridad, técnicas de aseguramiento, monitoreo y gobernanza, con fórmulas, código y ejercicios',
              'Estudiar un tema completo o repasar antes de la actividad'
            ],
            [
              'Notebook de evaluación de calidad',
              'Permite ejecutar en Python y pandas el perfilamiento, las reglas, los indicadores, la integridad, la remediación y el reporte sobre datos sintéticos',
              'Ejecutar las celdas en orden e interpretar cada salida antes de continuar; en Google Colab hace falta una cuenta de Google'
            ],
            [
              'Recursos complementarios de la Clase 03',
              'Orientaciones para el diagnóstico de la Actividad 2.1, ruta anticipada hacia integración y aprendizaje automático y documentación',
              'Consultar cuando se necesite una orientación o lectura puntual'
            ],
            ['Pandas: datos faltantes', 'Documentación oficial sobre NaN, None y NA y sobre `isna` y `fillna`', 'Consultar antes de decidir cómo tratar un faltante'],
            ['Pandas: merge e indicator', 'Documentación oficial sobre uniones y el parámetro `indicator`, útil para detectar huérfanos', 'Consultar al comprobar integridad referencial'],
            ['SQLite: CREATE TABLE', 'Documentación oficial de `PRIMARY KEY`, `NOT NULL`, `UNIQUE`, `CHECK` y `FOREIGN KEY`', 'Consultar al declarar restricciones']
          ] }
      ],
      aplicacion: [
        { type: 'list', items: [
            '**Antes de la actividad:** ejecuta el notebook con los datos sintéticos, comprueba que obtienes las cifras de la clase (por ejemplo 98/104 de completitud y 7/8 de integridad referencial) y luego aplica el procedimiento a tu conjunto.',
            '**Recursos anticipados:** las lecturas sobre integración y aprendizaje automático están marcadas como anticipadas y no son obligatorias.',
            '**Recursos externos:** verifica que el enlace siga disponible y los permisos de uso; la documentación oficial no sustituye la lectura del libro «Adquisición, gestión y gobernanza de datos».',
            '**Privacidad:** los datos de la clase son sintéticos; no subas datos personales reales a servicios externos ni a repositorios.'
          ] },
        { type: 'callout', tone: 'tip', title: 'Orden de uso sugerido', text: 'Primero la guía para el concepto, luego el notebook para practicar y por último la documentación oficial para resolver dudas puntuales de sintaxis.' }
      ]
    }
  },

  /* ------------------------------------------------------------------ 30 */
  'contingencia-precision': {
    kind: 'academic',
    context: 'Reserva: tres significados que se confunden cuando se dice «precisión»: la exactitud (Accuracy), que el libro llama precisión, la Precision como repetibilidad de las mediciones y la Precision como métrica de clasificación.',
    concepts: ['exactitud-datos', 'precision-medicion', 'fuente-referencia', 'cobertura-verificacion'],
    guide: { section: 'Contingencia: precisión e imputación' },
    sections: {
      fundamentos: [
        { type: 'p', text: 'El libro «Adquisición, gestión y gobernanza de datos» llama **«Precisión (Accuracy)»** a la dimensión que mide qué tanto el dato representa el valor verdadero, y propone evaluarla comparando con una fuente verificable o con métodos estadísticos de atípicos («Adquisición, gestión y gobernanza de datos», p. 57). Esta clase usa **exactitud (Accuracy)** para la misma dimensión y deja «Precision» para otros dos significados; no cambia la palabra en las citas del libro.' },
        { type: 'table', caption: 'Tres significados que se confunden', headers: ['Término', 'Pregunta que responde', 'Cómo se mide', 'Ejemplo con los datos de la clase', 'Origen'], rows: [
            [
              'Exactitud (Accuracy); «precisión» en el libro',
              '¿El dato se parece al valor verdadero?',
              'Coincidencias / registros verificables, con la cobertura aparte',
              '`MonthlyCharges`: 7/8 = 87,5 %; C04 no coincide con el contrato',
              '«Adquisición, gestión y gobernanza de datos», p. 57'
            ],
            [
              'Precision como repetibilidad',
              '¿Mediciones repetidas dan valores cercanos entre sí?',
              'Dispersión (desviación) de lecturas repetidas',
              'Sistema B: desviación 0.008 pero sesgo −3.00 (lecturas ficticias)',
              'Estadística de mediciones (complemento externo)'
            ],
            [
              'Precision en clasificación',
              'De lo que el modelo predijo positivo, ¿cuánto lo era?',
              'VP / (VP + FP)',
              'Regla ingenua «Month-to-month implica abandono»: 3/6 = 50,0 %',
              'Aprendizaje automático (complemento externo)'
            ]
          ] },
        { type: 'formula', expression: 'Precision (clasificación) = VP / (VP + FP)', explanation: 'VP son los casos que el modelo marcó positivos y lo eran; FP los que marcó positivos sin serlo. No mide si los datos son correctos sino cuán fiable es una predicción positiva.' },
        { type: 'p', text: 'La literatura sobre el modelo ISO/IEC 25012 distingue además una característica llamada Precision, relacionada con el nivel de detalle o discriminación del dato, de la exactitud (ampliación de literatura externa; sin fórmulas ni umbrales atribuidos a la norma). Un dato puede ser muy preciso en ese sentido y aun así inexacto.' },
        { type: 'callout', tone: 'warning', title: 'Accuracy no siempre es la dimensión de calidad', text: 'En aprendizaje automático, `accuracy_score` suele ser la proporción de predicciones correctas: evalúa un modelo, no la calidad de un conjunto de datos. Al leer «Accuracy» conviene preguntar de qué se habla.' }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import json
import numpy as np
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
ref = pd.DataFrame(datos["referencia"]["registros"]).set_index("customerID")["MonthlyCharges"]

# 1. Exactitud (el «precisión (Accuracy)» del libro): ¿coincide con la referencia verificada?
lote = pd.DataFrame(datos["lote"]).drop_duplicates("customerID").set_index("customerID")
m = pd.to_numeric(lote["MonthlyCharges"], errors="coerce")
comun = ref.index.intersection(m.dropna().index)
coincide = (m[comun].round(2) == ref[comun].round(2))
print(f"Exactitud de MonthlyCharges: {int(coincide.sum())}/{len(comun)} = {100 * coincide.mean():.1f} %"
      f" | no coinciden: {coincide[~coincide].index.tolist()}")

# 2. Precision como repetibilidad: dispersión de mediciones repetidas (lecturas ficticias)
valor_verdadero = float(ref["C04"])                              # 45.30
sistema_a = np.array([45.30, 45.33, 45.31, 45.34])               # cerca del valor y poco dispersas
sistema_b = np.array([42.30, 42.31, 42.29, 42.30])               # muy repetible pero sesgado
sistema_c = np.array([44.10, 46.60, 45.10, 45.80])               # sin sesgo claro pero muy dispersas
for nombre, x in (("A", sistema_a), ("B", sistema_b), ("C", sistema_c)):
    print(f"Sistema {nombre}: sesgo {x.mean() - valor_verdadero:+.2f} | desviación (repetibilidad) {x.std(ddof=1):.3f}")

# 3. Precision como métrica de clasificación: verdaderos positivos / positivos predichos
pred = lote["Contract"].eq("Month-to-month")                     # regla ingenua: predice abandono
real = lote["Churn"].eq("Yes")
vp, predichos = int((pred & real).sum()), int(pred.sum())
print(f"Precision (clasificación): {vp}/{predichos} = {100 * vp / predichos:.1f} %")`, output: `Exactitud de MonthlyCharges: 7/8 = 87.5 % | no coinciden: ['C04']
Sistema A: sesgo +0.02 | desviación (repetibilidad) 0.018
Sistema B: sesgo -3.00 | desviación (repetibilidad) 0.008
Sistema C: sesgo +0.10 | desviación (repetibilidad) 1.061
Precision (clasificación): 3/6 = 50.0 %`, explanation: 'La primera parte calcula la exactitud de `MonthlyCharges` frente a la referencia verificada: 7 de 8 coinciden y falla C04. La segunda compara tres sistemas de medición ficticios frente a un valor verdadero de 45.30: A es cercano y poco disperso; B es muy repetible pero sesgado (−3.00); C no tiene sesgo claro pero es muy disperso. Un sistema puede ser preciso sin ser exacto, y viceversa. La tercera calcula la Precision de clasificación de una regla ingenua sobre el lote de la clase, solo como ejemplo del término (3 verdaderos positivos entre 6 predichos). Las lecturas de los sistemas A, B y C son inventadas para la clase.' },
        { type: 'list', items: [
            '**Al escribir:** la primera vez, «exactitud (Accuracy; el libro la llama precisión)»; después, solo exactitud.',
            '**Para dispersión de mediciones:** «Precision (repetibilidad)» o «dispersión».',
            '**Para modelos:** «precision (métrica de clasificación)».',
            '**No mezclar:** una cifra de exactitud acompañada de su cobertura no se cita como «precisión» sin aclarar a cuál de los tres significados se refiere.'
          ] }
      ],
      repaso: [
        { type: 'question', prompt: 'El libro llama «precisión (Accuracy)» a la dimensión de calidad. ¿Por qué la clase prefiere «exactitud (Accuracy)» y qué evaluaría con los datos del lote?', answer: 'Porque «precisión» también significa repetibilidad de las mediciones y una métrica de clasificación, y usar la misma palabra para tres cosas lleva a conclusiones erróneas. Con el lote se evaluaría la coincidencia con una referencia verificada, por ejemplo `MonthlyCharges`: 7 de 8 coinciden (87,5 %) y C04 difiere (42,30 frente a 45,30). Siempre se informa junto con la cobertura de verificación.' },
        { type: 'question', prompt: 'Un sistema de medición entrega siempre valores casi idénticos pero 3 unidades por debajo del valor verdadero. ¿Es preciso, exacto o ambos?', answer: 'Es preciso en el sentido de repetibilidad (poca dispersión) y no es exacto, porque presenta un sesgo sistemático de −3. Se parece al sistema B del ejemplo. La repetibilidad no garantiza que el valor sea correcto; la exactitud exige compararlo con un valor verdadero o una referencia verificable.' },
        { type: 'question', prompt: 'Un clasificador acierta 3 de 6 casos que predijo como positivos. ¿Cuál es su Precision y por qué no es un indicador de calidad de los datos?', answer: 'Su Precision es 3/6 = 50,0 %: la fracción de predicciones positivas que fueron correctas. Evalúa al modelo, no al conjunto de datos: no dice si faltan valores, si hay duplicados o si coinciden con la realidad. Un modelo puede tener buena Precision con datos de mala calidad, o al contrario; por eso se mantienen como métricas distintas.' },
        { type: 'references', items: [
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 57 (precisión [Accuracy]: definición y formas de evaluación)' },
            { label: 'Ampliación de literatura externa: ISO/IEC 25012:2008. Software engineering. SQuaRE. Data quality model' },
            { label: 'Ampliación de literatura externa: Batini, C., & Scannapieco, M. (2016). Data and Information Quality. Springer' }
          ] }
      ]
    }
  },

  /* ------------------------------------------------------------------ 31 */
  'contingencia-imputacion': {
    kind: 'academic',
    context: 'Reserva: imputar valores faltantes cambia el indicador de completitud pero no la realidad. Con los dos correos que faltan en el lote ajustado, la completitud pasa de 75/80 a 77/80 sin ninguna información nueva.',
    concepts: ['imputacion', 'valores-faltantes', 'completitud-datos', 'registro-no-evaluable', 'quality-gate'],
    guide: { section: 'Contingencia: precisión e imputación' },
    sections: {
      fundamentos: [
        { type: 'p', text: 'En el lote ajustado la completitud es 75/80 = 93,8 %, por debajo del umbral ilustrativo de 95,0 %, y faltan dos correos (C03 y C06). Rellenarlos con un marcador sube la cifra a 77/80 = 96,3 % y el indicador cruza el umbral. Pero **nadie entregó un correo**: lo que cambió fue la medición, no los datos. La imputación se trató en la Clase 02; aquí interesa su efecto sobre los indicadores.' },
        { type: 'table', caption: 'Antes y después de imputar los dos correos', headers: ['Medida', 'Sin imputar', 'Con marcador'], rows: [
            ['Completitud (celdas obligatorias presentes / celdas obligatorias)', '75/80 = 93,8 %', '77/80 = 96,3 %'],
            ['Resultado frente al umbral ilustrativo (≥ 95, criticidad alta)', 'FAIL', 'PASS'],
            ['Correos reales con formato válido', '7', '7'],
            ['Clientes con quien se puede contactar por correo', 'los mismos', 'los mismos']
          ] },
        { type: 'callout', tone: 'warning', title: 'Cuando el indicador se vuelve la meta', text: 'Si el objetivo es «llegar a 95 %», rellenar es el atajo más barato. Es la lógica de la ley de Goodhart (complemento externo): una medida usada como meta deja de medir bien. La remediación válida es obtener el dato (solicitar al origen) o reconocer que falta.' },
        { type: 'h', text: 'Cuándo la imputación sí es defendible' },
        { type: 'list', items: [
            'Existe una **regla explicable** (como en la Clase 02: un total acumulado de 0.0 provisional para un cliente con antigüedad 0), no un relleno arbitrario.',
            'El valor imputado queda **marcado** y registrado, con su motivo y responsable.',
            'El reporte presenta la completitud **con y sin** imputación, para que se vea el efecto.',
            'El dato imputado no se confunde con un dato observado en la exactitud ni en los análisis posteriores.'
          ] }
      ],
      aplicacion: [
        { type: 'code', language: 'python', source: `import json
from decimal import Decimal, ROUND_HALF_UP
import pandas as pd

def pct(n, d):
    return float((Decimal(100 * n) / Decimal(d)).quantize(Decimal("0.1"), ROUND_HALF_UP))

datos = json.load(open("dataset.json", encoding="utf-8"))
OBLIG = datos["columnas_obligatorias"]
rem = datos["remediacion"]
df = pd.DataFrame(datos["lote"])
df = df[~df["customerID"].isin([a["customerID"] for a in rem["aislar"]])].copy()   # lote ajustado (10 filas)
for fix in rem["corregir"]:
    df.loc[df["customerID"] == fix["customerID"], fix["columna"]] = fix["nuevo"]

def completitud(d):
    vacio = d[OBLIG].isna() | d[OBLIG].apply(lambda s: s.fillna("").str.strip().eq(""))
    n = int((~vacio).to_numpy().sum())
    return n, vacio.size

n, d = completitud(df)
print(f"Completitud honesta: {n}/{d} = {pct(n, d)} %  (umbral 95,0 %)")

# «Mejora» artificial: rellenar los correos ausentes con un marcador
imputado = df.copy()
faltan = imputado["email"].isna() | imputado["email"].str.strip().eq("")
print("Correos a imputar:", imputado.loc[faltan, "customerID"].tolist())
imputado.loc[faltan, "email"] = "sin-correo@correo.test"
n2, d2 = completitud(imputado)
print(f"Completitud tras imputar:  {n2}/{d2} = {pct(n2, d2)} %")
formato = r"[^@\\s]+@[^@\\s]+\\.[^@\\s]+"
reales = lambda d: int(d["email"].fillna("").str.fullmatch(formato).sum() - (d["email"] == "sin-correo@correo.test").sum())
print("Correos reales con formato válido:", reales(df), "antes y", reales(imputado), "después de imputar")`, output: `Completitud honesta: 75/80 = 93.8 %  (umbral 95,0 %)
Correos a imputar: ['C03', 'C06']
Completitud tras imputar:  77/80 = 96.3 %
Correos reales con formato válido: 7 antes y 7 después de imputar`, explanation: 'Primero se reconstruye el lote ajustado con el plan de remediación y se mide la completitud honesta (75/80). Luego se rellenan los correos ausentes de C03 y C06 con un marcador y se vuelve a medir: 77/80 = 96,3 %. El marcador tiene formato válido, así que ninguna regla lo rechaza. Los correos reales con formato válido siguen siendo 7: el indicador mejoró y la información de contacto no. El marcador es inventado para la clase.' },
        { type: 'callout', tone: 'tip', title: 'Qué reportar', text: 'Reporta la completitud antes de imputar y, si se imputa, una segunda cifra que lo declare («93,8 % observada; 96,3 % con 2 valores imputados»). Y deja la solicitud del dato al origen como acción pendiente con responsable.' }
      ],
      repaso: [
        { type: 'question', prompt: 'Al imputar los dos correos la completitud pasa de 93,8 % a 96,3 % y cumple el umbral. ¿Mejoró la calidad de los datos? Responde con numerador y denominador.', answer: 'No. La completitud pasa de 75/80 a 77/80 porque dos celdas obligatorias antes vacías ahora contienen un marcador, pero esos clientes siguen sin correo real: los correos válidos observados siguen siendo 7. Cambió la medición, no la información; cruzar el umbral así sería aprobar el lote con un número que no refleja la realidad.' },
        { type: 'question', prompt: '¿En qué se diferencia imputar C03 y C06 con un marcador de imputar el `TotalCharges` de un cliente con antigüedad 0 como 0.0?', answer: 'En el segundo caso existe una regla explicable: un cliente nuevo sin tiempo de servicio no ha acumulado cargos, y el valor es provisional, marcado y revisable. En el caso del correo no existe regla que genere el dato: un marcador no representa a ningún cliente. La diferencia está en el fundamento y en la trazabilidad, no en la técnica.' },
        { type: 'question', prompt: '¿Qué acción correcta corresponde a los correos faltantes de C03 y C06 según el plan de remediación?', answer: 'Solicitar el dato al origen: el plan los marca como «solicitar al origen» (C03 con correo vacío, C06 con correo ausente). Mientras llega, siguen contando como faltantes en la completitud, que seguirá en FAIL y así reflejará una situación real pendiente de resolver.' },
        { type: 'references', items: [
            { label: 'Clase 02: imputación de valores y registro de transformaciones' },
            { label: 'Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). Adquisición, gestión y gobernanza de datos. Ediciones USTA Tunja, p. 57 (completitud: atributos obligatorios según política)' },
            { label: 'Plan de remediación de referencia de la clase (datos sintéticos)' }
          ] }
      ]
    }
  }

} });
