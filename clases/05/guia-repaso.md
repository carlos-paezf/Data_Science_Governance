# Guía de repaso y apoyo

## Clase 05 — Gobernanza avanzada e inteligencia artificial

Versión 1.0 · Especialización en Ciencia de Datos · 18 de enero de 2027

### Cómo utilizar esta guía

Esta guía pública permite estudiar la Clase 05 sin haber asistido a la sesión. Acompaña las 23 diapositivas de la secuencia, las dos de contingencia, las ampliaciones del modo Estudio, las seis simulaciones de la clase y el notebook de laboratorio. Puedes recorrerla en orden o consultar el bloque que necesites. Cada sección combina fundamentación, un ejemplo con datos sintéticos, código que puedes ejecutar, interpretación de resultados, ejercicios y preguntas con respuesta explicada.

Las Clases 01 a 04 enseñaron a adquirir, transformar, medir e integrar datos. La Clase 05 pregunta qué ocurre cuando esos datos alimentan un modelo, cuando hay que vigilarlos en producción y cuando hay que poder demostrar, ante un tercero, qué se hizo con ellos. La idea que ordena toda la guía es que **una señal no es un diagnóstico y una huella no es una verdad**: una anomalía, una alerta de monitoreo o una métrica que sube piden interpretación y decisión humana; un hash prueba que un dato no cambió, no que sea correcto.

**Resultados de aprendizaje.** Al terminar el repaso podrás cumplir lo siguiente.

| Id | Podrás... | Dónde se trabaja |
|---|---|---|
| R1 | Explicar las técnicas avanzadas de adquisición (scraping, API, streaming) y de gestión (Big Data, nube, Data Lake) y sus controles de trazabilidad y versión | Sección 02 |
| R2 | Explicar con evidencia experimental cómo la calidad del entrenamiento y de los datos de inferencia condiciona el rendimiento de un modelo | Sección 03 |
| R3 | Aplicar y comparar reglas, métodos estadísticos e Isolation Forest para detectar anomalías, y distinguir una anomalía de un error | Sección 04 |
| R4 | Diferenciar la automatización determinista de la IA y evaluar su uso en la calidad y la gobernanza con supervisión humana | Sección 04 |
| R5 | Explicar hashes, encadenamiento, verificación y los límites de Blockchain | Sección 05 |
| R6 | Interpretar PSI, KS, nulos y rendimiento, y distinguir data drift, concept drift, problema de calidad y degradación | Sección 06 |
| R7 | Proponer controles, responsables y acciones de auditoría en un caso integrador | Sección 07 |
| R8 | Integrar las cinco clases y completar de forma autónoma los componentes pendientes de la Actividad 2.1, sin una solución modelo | Sección 08 |

Los conceptos de las clases anteriores se mencionan por su identificador en la biblioteca (por ejemplo, `trazabilidad`, `linaje`, `regla-calidad`, `quality-gate`, `matriz-confusion`, `fuga-informacion`) y no se redefinen aquí.

### Convenciones y límites

- **Contenido institucional.** Se cita por documento y página del visor, por ejemplo «“Adquisición, gestión y gobernanza de datos”, p. 83» o «Actividad 2.1, pp. 4-5». El libro es *Adquisición, gestión y gobernanza de datos*; en esta clase se apoya sobre todo en la sección 2.6 (pp. 71-90). Está redactado con palabras propias.
- **Elaboración didáctica.** El operador ficticio de telecomunicaciones, los datos sintéticos, los experimentos E0 a E7 e I1 a I3, las ventanas de monitoreo, la cadena de evidencias, el caso integrador, los umbrales ilustrativos y la distinción entre anomalía y error son desarrollos propios de esta clase. Se rotulan como tales.
- **Profundización de literatura externa.** La detección de errores de etiquetado, la fuga de información, Isolation Forest, z-score e IQR como detectores, data drift y concept drift, PSI y KS, las funciones hash (FIPS 180-4), las firmas digitales y el consenso no están desarrollados en el libro. Se rotulan «Profundización» y no forman parte de la rúbrica.
- **Dos sentidos de «Accuracy».** El libro llama «precisión (Accuracy)» a la dimensión de calidad de la Clase 03. En clasificación, *accuracy* es la proporción de predicciones correctas. No son lo mismo, y la *precision* de clasificación tampoco es la precisión de medida.
- **Resultados precalculados.** Los resultados de los modelos (regresión logística y Isolation Forest) los entrenó scikit-learn 1.8.0 al preparar la clase y se guardaron en archivos; esta guía los **lee**, no reentrena. Las métricas se recalculan con la regla de la sección 03 a partir de las predicciones guardadas. Las simulaciones de la clase lo declaran de la misma manera.
- **Cifras.** Todas las cifras de resultados provienen del archivo de resultados de la clase (`expected.json`), calculado con una referencia independiente escrita en Python puro. El código imprime con punto decimal; en el texto los números se escriben con coma, como en español.
- **Datos sintéticos.** Todos los ejemplos usan un operador ficticio de telecomunicaciones, sin datos personales reales. Ningún resultado procede de los conjuntos de la Actividad 2.1.
- **Código verificado.** Cada fragmento de Python se ejecutó, en orden y en un mismo intérprete, y cada bloque de salida es la salida real. Los bloques que leen los archivos de datos (`tests/fixtures/c05/`) se ejecutan dentro del repositorio del portal; el notebook de laboratorio genera sus propios datos y no necesita esos archivos.
- **Uso transparente de la IA.** La Ruta de aprendizaje general (p. 11) pide indicar de forma transparente qué herramientas de IA se usaron como apoyo en un trabajo y en qué medida. Esta guía te lo recuerda porque la clase trata justamente de IA.
- **No se resuelve la actividad.** La guía orienta la Actividad 2.1 sin entregar una solución, una plantilla calificable ni criterios adicionales a los de la rúbrica.

### Datos de trabajo de la guía

El caso es el mismo operador ficticio de telecomunicaciones de la Clase 04, con cinco conjuntos pequeños y reproducibles:

- **D1, clientes para el modelo de abandono** (`ml.clientes`): 1000 clientes con consumo, tickets, antigüedad, pagos tardíos, sistema de origen (`crm_a` o `crm_b`) y la variable objetivo `abandono`. 600 filas son de entrenamiento y 400 de prueba. Es la base de los experimentos de la sección 03.
- **D2, eventos de facturación** (`anomalias.eventos`): 260 eventos con `valor` y `consumo_gb`, de los cuales 10 son errores confirmados, 10 son anomalías legítimas (clientes empresariales grandes o picos de una promoción documentada) y 240 son normales. Es la base de la sección 04.
- **D3, ventanas de monitoreo** (`monitoreo.ventanas`): cinco ventanas de 400 filas, W1 a W5, construidas para ilustrar un caso cada una. Es la base de la sección 06.
- **D4, cadena de evidencias** (`cadena.registros`): ocho registros de decisiones de calidad, remediaciones y aprobaciones del caso integrador. Es la base de la sección 05.
- **Flujo de adquisición** (`adquisicion.eventos`): 24 lecturas de un sensor simulado, con duplicados, tardíos e inválidos. Es la base de la sección 02.

Todo se genera con una semilla fija (20270118). El siguiente bloque carga los datos y los resultados, y deja listas las funciones auxiliares que usan los demás.

```python
import hashlib
import json
import math
from bisect import bisect_left, bisect_right
from pathlib import Path


def raiz_repositorio():
    for carpeta in [Path.cwd(), *Path.cwd().parents]:
        if (carpeta / "tests" / "fixtures" / "c05" / "expected.json").is_file():
            return carpeta
    raise FileNotFoundError("ejecuta el código dentro del repositorio del portal")


FIXTURES = raiz_repositorio() / "tests" / "fixtures" / "c05"
DATOS = json.loads((FIXTURES / "dataset.json").read_text(encoding="utf-8"))
ESPERADO = json.loads((FIXTURES / "expected.json").read_text(encoding="utf-8"))

COLUMNAS = DATOS["ml"]["columnas"]
clientes = [dict(zip(COLUMNAS, fila)) for fila in DATOS["ml"]["clientes"]]
entrenamiento = [c for c in clientes if c["conjunto"] == "entrenamiento"]
prueba = [c for c in clientes if c["conjunto"] == "prueba"]


def prevalencia(filas):
    return sum(c["abandono"] for c in filas) / len(filas)


print("clientes:", len(clientes), "| entrenamiento:", len(entrenamiento),
      "| prueba:", len(prueba))
print("abandono en entrenamiento:", round(prevalencia(entrenamiento), 4))
print("eventos de facturación:", len(DATOS["anomalias"]["eventos"]))
print("ventanas de monitoreo:",
      {w: len(v["filas"]) for w, v in DATOS["monitoreo"]["ventanas"].items()})
print("registros de la cadena:", len(DATOS["cadena"]["registros"]))
print("lecturas del flujo:", len(DATOS["adquisicion"]["eventos"]))
```

```text
clientes: 1000 | entrenamiento: 600 | prueba: 400
abandono en entrenamiento: 0.3183
eventos de facturación: 260
ventanas de monitoreo: {'W1': 400, 'W2': 400, 'W3': 400, 'W4': 400, 'W5': 400}
registros de la cadena: 8
lecturas del flujo: 24
```

La tasa de abandono del entrenamiento (0,3183) es la que reproduce el archivo de resultados. Con esa prevalencia, un modelo que predijera «no abandona» para todos acertaría alrededor del 68 % de las veces y no serviría de nada: por eso en la sección 03 la *accuracy* se lee siempre junto a otras métricas.

## 01. Conexión con las clases anteriores

**Resultado de aprendizaje:** situar la Clase 05 dentro de la secuencia de cinco clases y formular las preguntas nuevas que añade. Referencia: diapositivas 1 y 2; «Adquisición, gestión y gobernanza de datos», sección 2.6 (pp. 71-90) y pp. 41, 43-44 y 46.

### Del dato integrado al dato gobernado

Cada clase respondió una pregunta y dejó un instrumento que la Clase 05 vuelve a usar.

| Clase | Pregunta que respondió | Instrumento que se reutiliza aquí |
|---|---|---|
| 01. Adquisición y exploración | ¿De dónde vienen los datos, cómo llegan y qué hay en ellos? | Lote frente a flujo, ventanas y eventos tardíos (`batch`, `streaming`); perfilado (`data-profiling`) |
| 02. Transformación y gobernanza | ¿Cómo se limpian, estandarizan y gobiernan, y quién decide? | ETL y ELT (`etl`, `elt`), registro de transformaciones, roles de propietario y administrador (`data-owner`, `data-steward`) |
| 03. Calidad e integridad | ¿Cómo se mide la calidad y cuándo un lote pasa? | Dimensiones, reglas, indicadores y *Quality Gates* (`regla-calidad`, `indicador-calidad`, `quality-gate`) y monitoreo de calidad (`monitoreo-calidad`) |
| 04. Integración y arquitectura | ¿Cómo se reúnen datos de varias fuentes y qué se aprende de la tabla resultante? | Uniones y cardinalidad, arquitecturas analíticas, clasificación supervisada y su matriz de confusión (`matriz-confusion`) |
| **05. Gobernanza avanzada e IA** | ¿Qué cambia cuando los datos alimentan un modelo, se vigilan en producción y deben poder auditarse? | Todo lo anterior, más técnicas avanzadas de adquisición, calidad para ML, detección de anomalías, hashes y monitoreo |

### Cuatro preguntas nuevas

- **Primera. ¿Cómo llegan y se gestionan los datos cuando hay escala?** El libro presenta el *web scraping*, la integración de API y el *streaming* como técnicas avanzadas de adquisición, y el Big Data, la nube y el Data Lake como técnicas avanzadas de gestión («Adquisición, gestión y gobernanza de datos», pp. 71-83). La pregunta de gobernanza es qué controles y qué trazas se conservan cuando la captura es automática.
- **Segunda. ¿Cuánto condiciona la calidad el rendimiento de un modelo?** El libro asocia la mala calidad con sesgos en los modelos (p. 55) y la incompletitud con ruido y errores en los modelos predictivos (p. 57). La clase lo convierte en un experimento controlado y lee sus resultados con honestidad: algunos defectos dañan mucho, otros casi nada, y una métrica puede ocultar el daño que otra muestra.
- **Tercera. ¿Cómo se detecta y se demuestra un cambio?** Con reglas, métodos estadísticos o IA para detectar anomalías; con hashes y encadenamiento para detectar alteraciones; con PSI y KS para detectar cambios de distribución. Ninguna de esas señales es, por sí sola, una conclusión.
- **Cuarta. ¿Quién decide, con qué evidencia y dónde queda registrado?** Los roles de propietario y administrador de datos («Adquisición, gestión y gobernanza de datos», pp. 41 y 44), la auditoría (pp. 43-44) y la trazabilidad (p. 46) se integran en un caso en el que un comité decide.

### Qué conserva y qué cambia

- **Se conserva** la idea de que los datos se miden con reglas (Clase 03), se integran con decisiones explícitas (Clase 04) y se gobiernan con roles definidos (Clase 02).
- **Cambia** que el dato ya no solo se consulta: entrena un modelo, y un defecto del dato se convierte en un defecto de la decisión automática.
- **Se añade** una disciplina de evidencia: guardar qué versión de los datos se usó, detectar si cambió y poder demostrarlo.

### Ejercicios y preguntas

- **Pregunta 1.** ¿Qué instrumento de la Clase 03 reaparece cuando se vigila un modelo en producción? **Respuesta:** el monitoreo de calidad con indicadores y umbrales (`monitoreo-calidad`, `umbral-aceptacion`): en la Clase 05 se amplía con indicadores de distribución (PSI, KS) y de rendimiento, pero sigue siendo una señal comparada con un criterio explícito.
- **Pregunta 2.** ¿Por qué la *accuracy* de un modelo no es la dimensión «exactitud (Accuracy)» de la Clase 03? **Respuesta:** la primera es la proporción de predicciones correctas de un clasificador sobre un conjunto de prueba; la segunda mide cuán cerca están los valores de una realidad de referencia. Las cifras no se comparan ni se suman.
- **Pregunta 3.** ¿Qué parte de la gobernanza no se automatiza aunque se use IA? **Respuesta:** la decisión y su responsabilidad. El libro dice que la IA automatiza la validación (p. 90); que una persona supervise las señales es un criterio didáctico de la clase.

## 02. Adquisición y gestión avanzada

**Resultado de aprendizaje:** explicar las técnicas avanzadas de adquisición y de gestión de datos, y los controles que las hacen gobernables. Referencia: diapositivas 3 y 4; «Adquisición, gestión y gobernanza de datos», pp. 71-83 (Figura 16, p. 72; Tabla 7, p. 73; Tabla 8, p. 81); la simulación de adquisición es elaboración didáctica.

### Tres técnicas de adquisición

El libro presenta las técnicas avanzadas de adquisición como una forma de reducir el error humano y acceder a datos relevantes de manera oportuna («Adquisición, gestión y gobernanza de datos», pp. 71-72). Tres de ellas organizan la clase.

| Técnica | Qué es | Qué exige desde la gobernanza |
|---|---|---|
| *Web scraping* (`web-scraping`) | Extracción automatizada de información de páginas web («Adquisición, gestión y gobernanza de datos», p. 72) | El libro advierte retos que deben preverse desde el diseño y aspectos éticos y legales (p. 76). En gobernanza es una fuente sin contrato de datos: conviene registrar la URL, la fecha de captura y la versión del script. Elaboración didáctica |
| Integración de API (`integracion-api`) | Acceso directo y más confiable a datos estructurados entre aplicaciones («Adquisición, gestión y gobernanza de datos», p. 73) | Más confiable no es infalible: versión de la API, paginación, límites de uso, credenciales y validación de lo recibido. Retomar una petición debe ser seguro (`idempotencia`). Elaboración didáctica |
| *Data streaming* (`data-streaming`) | Procesamiento de flujos de datos para el monitoreo en tiempo real («Adquisición, gestión y gobernanza de datos», p. 73 y Tabla 7) | En un flujo el dato no espera a ser revisado: los controles deben ejecutarse sobre la marcha y dejar traza por ventana. Elaboración didáctica |

La captura por CDC (`captura-cambios-cdc`), que lee los cambios de una fuente en lugar de comparar tablas completas, y herramientas como Kafka o Flink se mencionan solo como profundización: el libro no las desarrolla.

### Lote y flujo con controles

Un mismo conjunto de lecturas se puede procesar **todo junto al final** (lote) o **por ventanas** a medida que llega (flujo). La clase usa una convención didáctica: ventanas de 5 minutos según la hora del evento, que se cierran cuando llega un evento cuya hora de llegada supera el fin de la ventana más 2 minutos de tolerancia. No es una regla del libro. El procesamiento aplica cuatro reglas, en este orden de precedencia:

- **Primero**, un valor nulo o fuera del rango válido es **inválido** y va a cuarentena.
- **Segundo**, un `id` ya visto entre los válidos es **duplicado** y se descarta (se conserva la primera llegada).
- **Tercero**, un evento válido cuya ventana ya estaba cerrada al llegar es **tardío**: en flujo se reporta aparte; en lote se incorpora.
- **Cuarto**, el resto se **acepta**.

Por cada ventana se guarda un registro de trazabilidad con un hash de la lista de identificadores aceptados (`hash_lote`). El hash de un dato se trabaja en la sección 05; aquí basta saber que cambia si la lista cambia.

```python
def canon(valor):
    """Serialización canónica: claves ordenadas, sin espacios y UTF-8 sin escapar."""
    return json.dumps(valor, ensure_ascii=False, sort_keys=True, separators=(",", ":"))


def sha256(texto):
    return hashlib.sha256(texto.encode("utf-8")).hexdigest()


ADQ = DATOS["adquisicion"]
VENTANA, TOLERANCIA = ADQ["ventana_s"], ADQ["tolerancia_s"]
BAJO, ALTO = ADQ["rango_valido"]


def procesar(eventos, modo):
    """Procesa en orden de llegada. 'flujo' deja aparte los tardíos; 'lote' los incorpora."""
    ventanas, vistos = {}, set()
    for id_, ts_evento, ts_llegada, valor, _fuente in eventos:
        k = ts_evento // VENTANA
        v = ventanas.setdefault(
            k, {"aceptados": [], "duplicados": 0, "invalidos": 0, "tardios": 0})
        if valor is None or not BAJO <= valor <= ALTO:
            v["invalidos"] += 1
        elif id_ in vistos:
            v["duplicados"] += 1
        else:
            vistos.add(id_)
            tardio = ts_llegada >= (k + 1) * VENTANA + TOLERANCIA
            v["tardios"] += tardio
            if modo == "lote" or not tardio:
                v["aceptados"].append(id_)
    return dict(sorted(ventanas.items()))


for modo in ("flujo", "lote"):
    resultado = procesar(ADQ["eventos"], modo)
    esperado = ESPERADO["adquisicion"][modo]["ventanas"]
    print(f"modo {modo}")
    for k, v in resultado.items():
        huella = sha256(canon(v["aceptados"]))
        e = esperado[str(k)]
        coincide = (v["aceptados"], v["duplicados"], v["invalidos"], v["tardios"],
                    huella) == (e["aceptados"], e["duplicados"], e["invalidos"],
                                e["tardios"], e["hash_lote"])
        print(f"  ventana {k}: aceptados {len(v['aceptados'])}, duplicados {v['duplicados']},"
              f" inválidos {v['invalidos']}, tardíos {v['tardios']},"
              f" hash {huella[:10]}, coincide: {coincide}")
```

```text
modo flujo
  ventana 0: aceptados 5, duplicados 0, inválidos 0, tardíos 0, hash 2e207ed601, coincide: True
  ventana 1: aceptados 4, duplicados 1, inválidos 1, tardíos 1, hash 8c63c719e4, coincide: True
  ventana 2: aceptados 5, duplicados 0, inválidos 0, tardíos 1, hash 9f8ebdbefc, coincide: True
  ventana 3: aceptados 4, duplicados 1, inválidos 1, tardíos 0, hash 69bce28283, coincide: True
modo lote
  ventana 0: aceptados 5, duplicados 0, inválidos 0, tardíos 0, hash 2e207ed601, coincide: True
  ventana 1: aceptados 5, duplicados 1, inválidos 1, tardíos 1, hash 2185b3e94a, coincide: True
  ventana 2: aceptados 6, duplicados 0, inválidos 0, tardíos 1, hash b26c657182, coincide: True
  ventana 3: aceptados 4, duplicados 1, inválidos 1, tardíos 0, hash 69bce28283, coincide: True
```

La tabla resume los totales que publica el archivo de resultados.

| Modo | Aceptados | Duplicados descartados | Inválidos a cuarentena | Tardíos |
| --- | --- | --- | --- | --- |
| flujo | 18 | 2 | 2 | 2 |
| lote | 20 | 2 | 2 | 2 |

La diferencia es la de los dos tardíos: en flujo se reportan aparte y el resultado de la ventana no cambia después de cerrarse; en lote se incorporan y los totales suben de 18 a 20 aceptados. Ninguna de las dos formas es «la correcta»: depende de si importa más la oportunidad (flujo) o la completitud (lote). Lo que no es negociable es que la decisión quede registrada.

### Big Data, nube y Data Lake

El libro parte de tres desafíos de la gestión contemporánea: volumen, variedad y velocidad (`big-data`), y presenta la computación en la nube (`computacion-nube`) como una forma de gestión que reduce gastos operativos y mejora la colaboración («Adquisición, gestión y gobernanza de datos», pp. 79-80). El Data Lake guarda los datos en su formato original (Tabla 8, p. 81; `data-lake`, de la Clase 01). Las **capas lógicas** (datos crudos, procesados y listos para el análisis) aparecen en el ejemplo c (p. 83); la Tabla 8 no las menciona. Los nombres «bronce, plata y oro», «landing» o «curated» son profundización: terminología de la industria, no del libro.

La razón de las capas es de gobernanza (`capas-data-lake`; elaboración didáctica): lo crudo se conserva sin tocar como evidencia, lo procesado deja registro de las transformaciones (`registro-transformaciones`) y lo que se entrega al análisis ya pasó las puertas de calidad (`quality-gate`). Dos precisiones evitan errores frecuentes:

- **La escala no sustituye a la calidad.** Más datos con los mismos defectos solo los reproducen más rápido; los controles de calidad y de trazabilidad también deben escalar.
- **Mover datos a la nube no mueve la responsabilidad.** Siguen siendo necesarios un propietario, una política de acceso, una clasificación y un registro de dónde está cada copia. Cómo se reparte la operación con el proveedor depende del contrato (elaboración didáctica).

### Automatizar sin perder el control

Automatizar la captura no automatiza la responsabilidad: una tarea que corre sola también falla sola (`automatizacion-adquisicion`). La clase propone controles mínimos por corrida: cuántos registros entraron y cuántos se aceptaron, descarte de duplicados, cuarentena de inválidos, un hash del lote aceptado y una alerta cuando algo se desvía de lo esperado. Es **automatización determinista** (reglas fijas escritas por personas), no inteligencia artificial: la distinción se desarrolla en la sección 04. Para poder reproducir un resultado conviene además versionar los datos (`versionado-datos`): guardar por lote la fuente, el número de registros, la fecha y una huella del contenido aceptado.

### Ejercicios y preguntas

- **Pregunta 1.** En el flujo de la guía, ¿por qué dos eventos «tardíos» no cambian el resultado de su ventana en modo flujo y sí en modo lote? **Respuesta:** porque en flujo la ventana ya se cerró y se publicó cuando llegaron, así que se reportan aparte; en lote se procesa todo al final y se incorporan a la ventana que les corresponde por su hora de evento.
- **Pregunta 2.** ¿Qué dato mínimo registrarías al capturar por *scraping* y por qué? **Respuesta:** la URL, la fecha de captura y la versión del script, porque la fuente no ofrece un contrato de datos y sin esa traza el resultado no se puede reproducir ni auditar.
- **Pregunta 3.** ¿Qué afirma el libro sobre las capas del Data Lake y qué es profundización? **Respuesta:** el libro menciona capas lógicas de datos crudos, procesados y listos para el análisis en el ejemplo c (p. 83); los nombres bronce, plata y oro son terminología externa.

## 03. Calidad para Machine Learning

**Resultado de aprendizaje:** explicar, con evidencia experimental, cómo la calidad del entrenamiento y la de los datos de inferencia condicionan un modelo, y leer los resultados sin atribuirles más de lo que muestran. Referencia: diapositivas 5 a 7 y contingencia (diapositiva 24); «Adquisición, gestión y gobernanza de datos», pp. 55, 57 y 65; los experimentos son elaboración didáctica y los errores de etiquetado, los sesgos y la fuga son profundización (Northcutt et al., 2021; Mehrabi et al., 2021; Kaufman et al., 2012).

### Qué dice el libro y qué añade la clase

El libro asocia la mala calidad de los datos con sesgos en los modelos de aprendizaje automático («Adquisición, gestión y gobernanza de datos», p. 55), la incompletitud con ruido y errores en los modelos predictivos (p. 57) y la mala agregación con sesgos (p. 65). La clase convierte esas afirmaciones en un **laboratorio controlado**: un modelo base, una degradación a la vez y la misma prueba. La calidad para ML (`calidad-datos-ml`) incluye problemas que ya conoces con otro nombre.

| Problema | Concepto | Ejemplo del laboratorio |
|---|---|---|
| Faltantes no aleatorios y ruido | `ruido-datos` | E1 (tickets ausentes de forma sistemática), E2 (ruido en pagos tardíos) |
| Error de medición | `error-medicion` | E2; I2 e I3 (unidad errónea) |
| Error de etiquetado | `error-etiquetado` | E3 (bajas registradas tarde) |
| Sesgo de selección y de representación | `sesgo-seleccion`, `sesgo-representacion` | E5 (solo clientes sin pagos tardíos) |
| Duplicados | `duplicados` (Clase 01) | E4 |
| Problema de integración | `integracion-datos` (Clase 04) | E6, I2 |

La degradación puede ocurrir en dos momentos: en los datos de **entrenamiento** (`degradacion-entrenamiento`: el modelo aprende algo equivocado) o en los de **inferencia** (`degradacion-inferencia`: el modelo es el mismo, pero la entrada llega distinta). Sirve distinguirlas porque la remediación es distinta: reentrenar con datos corregidos o corregir lo que llega.

### El modelo base y la prueba de referencia

El modelo es una regresión logística (`regresion-logistica`) dentro de un *Pipeline* que imputa con la mediana, escala y clasifica. Todo se ajusta **solo con las filas de entrenamiento**: la imputación y el escalado aprenden únicamente del entrenamiento, así que no hay fuga por preprocesamiento (`fuga-informacion`). El conjunto de prueba, 400 filas fijadas de antemano, es la referencia común (`conjunto-prueba-referencia`): si cambiara entre experimentos, no se podrían comparar. La única excepción es E2, que aplica ruido también a la prueba, y está declarada.

```python
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

modelo_base = Pipeline([
    ("imputador", SimpleImputer(strategy="median")),
    ("escalador", StandardScaler()),
    ("modelo", LogisticRegression(max_iter=1000, random_state=0)),
])
print("pasos:", [nombre for nombre, _ in modelo_base.steps])
print("variables:", DATOS["ml"]["variables_modelo"])
print("clase positiva:", DATOS["ml"]["clase_positiva"], "| umbral:", DATOS["ml"]["umbral"])
```

```text
pasos: ['imputador', 'escalador', 'modelo']
variables: ['consumo_mensual', 'tickets_6m', 'meses_antiguedad', 'pagos_tardios']
clase positiva: 1 | umbral: 0.5
```

El bloque solo **define** el modelo: no lo entrena, porque los coeficientes dependen de la versión de scikit-learn y de la biblioteca numérica del equipo. Las predicciones guardadas de cada experimento se leen del archivo de resultados.

La **clase positiva** es «abandona» y se predice positivo cuando la probabilidad es mayor o igual que 0,5 (`umbral-decision`). Con la matriz de confusión de la Clase 04 se calculan cuatro métricas. Si el denominador es cero la métrica **no está definida** y vale `None`: no se oculta con un cero.

```python
def metricas(vp, fp, fn, vn):
    n = vp + fp + fn + vn
    precision = vp / (vp + fp) if vp + fp else None
    recall = vp / (vp + fn) if vp + fn else None
    if precision is None or recall is None:
        f1 = None
    elif precision + recall == 0:
        f1 = 0.0
    else:
        f1 = 2 * precision * recall / (precision + recall)
    return {"accuracy": (vp + vn) / n, "precision": precision, "recall": recall, "f1": f1}


EXP = ESPERADO["ml"]["experimentos"]
e0 = EXP["E0"]
print("E0: vp", e0["vp"], "fp", e0["fp"], "fn", e0["fn"], "vn", e0["vn"])
for nombre, valor in metricas(e0["vp"], e0["fp"], e0["fn"], e0["vn"]).items():
    print(f"  {nombre}: {valor:.4f}")

peor = 0.0
for nombre, x in EXP.items():
    calculo = metricas(x["vp"], x["fp"], x["fn"], x["vn"])
    for metrica, valor in calculo.items():
        peor = max(peor, abs(valor - x[metrica]))
print("experimentos recalculados:", len(EXP), "| coinciden con el archivo:", peor < 1e-12)
sin_positivos = metricas(0, 0, 5, 10)
print("sin positivos predichos: precision", sin_positivos["precision"],
      "| F1", sin_positivos["f1"])
```

```text
E0: vp 42 fp 28 fn 86 vn 244
  accuracy: 0.7150
  precision: 0.6000
  recall: 0.3281
  f1: 0.4242
experimentos recalculados: 13 | coinciden con el archivo: True
sin positivos predichos: precision None | F1 None
```

El **F1** es la media armónica de precision y recall (`f1-score`) y se anula si alguna de las dos es cero. Además de estas métricas, la clase reporta el **AUC** (área bajo la curva ROC): mide cuán bien ordena el modelo a los clientes por riesgo, sin depender del umbral. Un AUC de 0,5 equivale a ordenar al azar. Es informativa; no interviene en las decisiones de la clase. Se calcula sobre las probabilidades publicadas con 4 decimales (rangos medios para los empates); cuando muchas probabilidades quedan saturadas cerca de 0 o 1, como en I2, el redondeo crea empates y el valor con precisión completa puede ser algo mayor (en I2, en torno a 0,59 frente a 0,5733), sin cambiar la conclusión.

**El modelo base no es un buen modelo, y es importante verlo.** Con accuracy 0,7150, parece aceptable, pero su recall es 0,3281: de los clientes que realmente abandonan en la prueba (vp + fn = 42 + 86), solo detecta 42. Es una línea base para comparar, no un modelo para desplegar.

### Los experimentos y los escenarios de inferencia

La tabla contiene los resultados de diez modelos entrenados (E0 a E7, con E1r y E3r) y de tres escenarios de inferencia sobre las mismas 400 filas de prueba (en E2 la prueba lleva el mismo ruido que el entrenamiento; en I1 a I3 solo se altera la prueba y no se reentrena).

Qué se cambia en cada caso:

- **E0.** Referencia (modelo base sin degradar).
- **E1.** 35 % de tickets nulo entre quienes abandonan y 10 % entre quienes no (faltantes no aleatorios).
- **E1r.** E1 con imputación e indicador de faltante.
- **E2.** Ruido de ±2 en `pagos_tardios` en la mitad de las filas (entrenamiento y prueba).
- **E3.** El 30 % de las bajas del entrenamiento figura como no baja (error de etiquetado).
- **E3r.** E3 con una muestra de etiquetas revisada.
- **E4.** 120 clientes antiguos que no abandonan, con tres copias adicionales (duplicados).
- **E5.** Entrenamiento solo con clientes sin pagos tardíos (sesgo de selección).
- **E6.** Antigüedad en días para `crm_b` en el entrenamiento (problema de integración).
- **E7.** Se añade `llamadas_retencion_30d`, que no existe al predecir (fuga).
- **I1.** 30 % de tickets nulo en la prueba, con el modelo E0.
- **I2.** Antigüedad en días para `crm_b` en la prueba, con el modelo E0.
- **I3.** Consumo multiplicado por 1000 en la mitad de la prueba, con el modelo E0.

Y los resultados, calculados con la regla de las métricas sobre las predicciones guardadas:

| Id | Accuracy | Recall | F1 | AUC | Positivos predichos |
| --- | --- | --- | --- | --- | --- |
| **E0** | 0,7150 | 0,3281 | 0,4242 | 0,7532 | 70 |
| **E1** | 0,7175 | 0,3203 | 0,4205 | 0,7472 | 67 |
| **E1r** | 0,7225 | 0,2500 | 0,3657 | 0,7458 | 47 |
| **E2** | 0,7150 | 0,3047 | 0,4063 | 0,7298 | 64 |
| **E3** | 0,7000 | 0,1406 | 0,2308 | 0,7445 | 28 |
| **E3r** | 0,7225 | 0,2578 | 0,3729 | 0,7520 | 49 |
| **E4** | 0,7175 | 0,2969 | 0,4021 | 0,7275 | 61 |
| **E5** | 0,7075 | 0,2031 | 0,3077 | 0,6883 | 41 |
| **E6** | 0,7100 | 0,2813 | 0,3830 | 0,7223 | 60 |
| **E7** | 0,8925 | 0,7109 | 0,8089 | 0,9300 | 97 |
| **I1** | 0,7075 | 0,2891 | 0,3874 | 0,7228 | 63 |
| **I2** | 0,6975 | 0,1953 | 0,2924 | 0,5733 | 43 |
| **I3** | 0,5175 | 0,6797 | 0,4741 | 0,5572 | 239 |

### Cómo leer los cambios: el error estándar y la comparación apareada

Con 400 filas de prueba, una accuracy de 0,7150 tiene un error estándar de 0,0226 (`sqrt(acc·(1 - acc)/n)`, con n = 400). Diferencias de uno o dos errores estándar entre dos modelos **no distinguen** una mejora real del azar de la muestra. Por eso la clase añade dos ayudas, que son convenciones didácticas de lectura: expresar la diferencia de accuracy en errores estándar, y contar cuántas de las 400 predicciones **cambian** frente a E0, de ellas cuántas empeoran y cuántas mejoran (comparación apareada).

| Id | Predicciones que cambian (de 400) | Empeoran | Mejoran | Diferencia de accuracy | Diferencia en errores estándar |
| --- | --- | --- | --- | --- | --- |
| **E1** | 5 | 2 | 3 | 0,0025 | 0,11 |
| **E1r** | 23 | 10 | 13 | 0,0075 | 0,33 |
| **E2** | 28 | 14 | 14 | 0,0000 | 0,00 |
| **E3** | 42 | 24 | 18 | -0,0150 | -0,66 |
| **E3r** | 21 | 9 | 12 | 0,0075 | 0,33 |
| **E4** | 11 | 5 | 6 | 0,0025 | 0,11 |
| **E5** | 43 | 23 | 20 | -0,0075 | -0,33 |
| **E6** | 64 | 33 | 31 | -0,0050 | -0,22 |
| **E7** | 101 | 15 | 86 | 0,1775 | 7,86 |
| **I1** | 7 | 5 | 2 | -0,0075 | -0,33 |
| **I2** | 27 | 17 | 10 | -0,0175 | -0,78 |
| **I3** | 169 | 124 | 45 | -0,1975 | -8,75 |

### Lecturas honestas, experimento por experimento

La clase no promete que limpiar los datos mejore el modelo. Se interpreta lo que salió, tal cual.

- **E1 no tiene efecto observable.** Solo 5 de 400 predicciones cambian (2 para peor y 3 para mejor) y la accuracy pasa de 0,7150 a 0,7175. No se puede afirmar que los faltantes de este experimento degraden el modelo.
- **E1r no mejora.** La imputación con indicador deja la accuracy en 0,7225 (dentro del ruido), pero el recall baja de 0,3281 a 0,2500 y el F1 de 0,4242 a 0,3657, porque el modelo predice menos positivos (47 frente a 70). Una remediación razonable en teoría no mejoró en esta muestra, y con estos datos no se puede atribuir el cambio a una causa concreta.
- **E2 no muestra efecto neto en la accuracy.** Los cambios son simétricos (14 para peor y 14 para mejor) y la accuracy queda en 0,7150. El AUC baja de 0,7532 a 0,7298, pero no se afirma degradación sólida.
- **E3: la accuracy no revela el daño.** Con las etiquetas de abandono alteradas, la accuracy es 0,7000, dentro del ruido; pero el recall cae de 0,3281 a 0,1406, el F1 de 0,4242 a 0,2308 y los positivos predichos de 70 a 28. El AUC casi no cambia (0,7445): el modelo sigue ordenando bien el riesgo, pero con el umbral 0,5 deja de detectar abandonos. Si solo se mirara la accuracy, el daño pasaría inadvertido.
- **E3r recupera solo una parte.** Al restaurar una muestra de etiquetas, el recall sube a 0,2578 y el F1 a 0,3729, sin llegar a E0 (0,3281 y 0,4242). Revisar una muestra ayuda; revisarlo todo cuesta.
- **E4 queda dentro del ruido.** Hay 11 cambios (5 para peor y 6 para mejor): no se puede afirmar degradación sólida por los duplicados. La deduplicación devuelve exactamente el entrenamiento original: E4r es idéntico a E0 y se comprobó fila a fila.
- **E5: la accuracy vuelve a no mostrar el daño.** La accuracy (0,7075) está dentro del ruido y los cambios son casi equilibrados, pero el recall baja a 0,2031, el F1 a 0,3077 y el AUC a 0,6883. La señal está en F1 y AUC, no en la accuracy. Atención: E5 mezcla el sesgo de selección con un entrenamiento mucho menor (ver el bloque siguiente), así que no se puede aislar la causa.
- **E6 cambia decisiones sin cambiar la accuracy neta.** Es el entrenamiento que más predicciones reordena (64 de 400), casi de forma simétrica (33 para peor y 31 para mejor), con accuracy 0,7100. Lo afirmable es que la unidad errónea cambia decisiones, no que empeore la accuracy en esta muestra. La conversión por fuente (E6r) devuelve el entrenamiento de E0.
- **E7 es fuga.** La accuracy sube a 0,8925, unos 8 errores estándar sobre E0, y el AUC a 0,9300. Parece una gran mejora y no lo es: `llamadas_retencion_30d` se generó a partir de la etiqueta y no existe en el momento de predecir. Una mejora espectacular es una señal para sospechar, no para celebrar (contingencia de esta sección).
- **I1 casi no se nota.** Con 30 % de tickets nulo en la prueba, solo 7 predicciones cambian: la imputación con la mediana aprendida lo enmascara. «No pasa nada visible» no es «no importa».
- **I2: la accuracy no revela el daño.** Con la antigüedad en días para `crm_b`, la accuracy es 0,6975, dentro del ruido, pero el AUC cae de 0,7532 a 0,5733 y el recall de 0,3281 a 0,1953. El daño de una unidad errónea en producción está en el ranking y en el recall.
- **I3: el F1 sube aunque el modelo empeora.** Con el consumo multiplicado por 1000 en la mitad de la prueba, la accuracy cae a 0,5175 (más de 8 errores estándar) y el AUC a 0,5572; los positivos predichos pasan de 70 a 239. Sin embargo, el F1 **sube** de 0,4242 a 0,4741, porque el recall sube a 0,6797 al predecir «abandona» casi para todos. Un F1 aislado puede aplaudir un modelo que dejó de discriminar.

Dos lecciones transversales: la **accuracy** no revela el daño en E3, E5 e I2, y el **F1** no lo revela en I3. Una buena práctica es mirar varias métricas a la vez (matriz, recall, precision, AUC) y declarar el error estándar.

```python
base = EXP["E0"]
for id_ in ("E3", "E5", "I2", "I3"):
    x = EXP[id_]
    en_ee = (x["accuracy"] - base["accuracy"]) / base["error_estandar_accuracy"]
    print(f"{id_}: accuracy {x['accuracy']:.4f} ({en_ee:+.2f} EE) | recall {x['recall']:.4f}"
          f" | F1 {x['f1']:.4f} | AUC {x['auc']:.4f}")

d = DATOS["ml"]["experimentos"]
alteradas = len(d["E3"]["cambios"]["abandono_a_0"])
restauradas = len(d["E3r"]["cambios"]["abandono_a_1"])
print("E3:", alteradas, "etiquetas alteradas; E3r restaura", restauradas)
excluidas = len(d["E5"]["cambios"]["excluir"])
print("E5: filas de entrenamiento", len(entrenamiento) - excluidas, "de", len(entrenamiento))
print("identidades E4r y E6r con E0:", ESPERADO["ml"]["identidades"])
```

```text
E3: accuracy 0.7000 (-0.66 EE) | recall 0.1406 | F1 0.2308 | AUC 0.7445
E5: accuracy 0.7075 (-0.33 EE) | recall 0.2031 | F1 0.3077 | AUC 0.6883
I2: accuracy 0.6975 (-0.78 EE) | recall 0.1953 | F1 0.2924 | AUC 0.5733
I3: accuracy 0.5175 (-8.75 EE) | recall 0.6797 | F1 0.4741 | AUC 0.5572
E3: 57 etiquetas alteradas; E3r restaura 34
E5: filas de entrenamiento 187 de 600
identidades E4r y E6r con E0: {'E4r': True, 'E6r': True}
```

Los valores en «EE» son errores estándar de E0. E3 y E5 quedan a menos de una unidad (dentro del ruido) mientras su recall o su AUC caen con claridad; I3 está a más de 8.

### El umbral de decisión es una decisión

El 0,5 es una convención. Cambiarlo intercambia un tipo de error por otro: baja el umbral y el modelo detecta más abandonos, a costa de más falsas alarmas. El archivo de resultados guarda la matriz de E0 con otros umbrales.

| Umbral | vp | fp | fn | Precision | Recall | F1 |
| --- | --- | --- | --- | --- | --- | --- |
| 0,3 | 93 | 98 | 35 | 0,4869 | 0,7266 | 0,5831 |
| 0,4 | 71 | 57 | 57 | 0,5547 | 0,5547 | 0,5547 |
| 0,5 | 42 | 28 | 86 | 0,6000 | 0,3281 | 0,4242 |
| 0,6 | 27 | 15 | 101 | 0,6429 | 0,2109 | 0,3176 |
| 0,7 | 15 | 3 | 113 | 0,8333 | 0,1172 | 0,2055 |

Con 0,3 el recall es 0,7266, a cambio de una precision de 0,4869; con 0,7 la precision es 0,8333 y el recall 0,1172. No hay un umbral «correcto» en abstracto: lo fija el costo de cada error para el negocio, y esa decisión corresponde a quien responde por el proceso.

### Ejercicios y preguntas

- **Pregunta 1.** E3 tiene una accuracy dentro del ruido. ¿Por qué no se concluye que el error de etiquetado es inocuo? **Respuesta:** porque el recall, el F1 y los positivos predichos cambian mucho: el modelo detecta menos abandonos aunque acierte casi igual en total. La accuracy no distingue qué clase de error comete el modelo.
- **Pregunta 2.** En I3 el F1 sube. ¿Mejoró el modelo? **Respuesta:** no. La accuracy y el AUC cayeron; el F1 subió porque el recall aumentó al predecir positivo casi siempre. Una sola métrica puede ocultar un deterioro.
- **Pregunta 3.** ¿Qué diferencia hay entre una remediación que mejora la calidad del dato y una que mejora el modelo? **Respuesta:** la primera corrige un defecto medible del dato (por ejemplo, E4r y E6r restablecen el entrenamiento original); la segunda es un efecto que hay que comprobar sobre la prueba, y puede no aparecer (E1r) o ser parcial (E3r).
- **Pregunta 4.** ¿Qué señales debe despertar una mejora espectacular tras añadir una variable? **Respuesta:** sospecha de fuga: preguntar si la variable existe en el momento de predecir y cómo se generó.

## 04. IA aplicada a calidad y gobernanza

**Resultado de aprendizaje:** aplicar y comparar reglas, métodos estadísticos e Isolation Forest para detectar anomalías, distinguir una anomalía de un error y diferenciar la automatización determinista de la IA. Referencia: diapositivas 8 a 10; «Adquisición, gestión y gobernanza de datos», pp. 34-35 (detección de anomalías como técnica de minería), p. 83 y Tabla 9, p. 85 (IA para validación, clasificación y detección de anomalías), caso 3 (pp. 89-90); z-score, IQR e Isolation Forest son profundización (Chandola et al., 2009; Liu et al., 2008).

### Anomalía no es error

Una **anomalía** (`anomalia`) es una observación inusual respecto de una referencia: un valor lejos de los demás, una combinación rara. Un **error confirmado** (`error-confirmado`) es un dato que, tras verificarlo, se sabe incorrecto. La primera es una propiedad estadística; el segundo exige verificación. Hay anomalías que no son errores: un cliente empresarial grande o el pico de una promoción documentada generan valores extremos y legítimos. Por eso una alerta **no se corrige automáticamente**: se revisa, se confirma o se descarta.

En los eventos de facturación del operador ficticio hay 10 errores confirmados (valor negativo, consumo imposible, cobro sin consumo y una unidad multiplicada por 1000), 10 anomalías legítimas y 240 eventos normales. Eso permite medir cuánto de cada tipo captura cada detector.

### Cuatro detectores

| Método | Cómo decide | Quién fija el criterio |
|---|---|---|
| **Reglas deterministas** | Condiciones escritas por una persona del dominio: `valor < 0`, `consumo_gb > 1000`, `consumo_gb = 0` con `valor > 100` | La persona que escribe la regla. Cada alerta es explicable |
| **z-score** | Señala los puntos a más de k desviaciones de la media del propio lote | El valor de k y el lote. Los extremos inflan la desviación y se enmascaran entre sí |
| **IQR** | Señala los valores fuera de [Q1 - k·IQR, Q3 + k·IQR] | El valor de k y el lote; es más robusto que z frente a extremos |
| **Isolation Forest** | Aísla puntos con muchos árboles aleatorios: los que se aíslan con pocos cortes son más anómalos | El parámetro de contaminación c, que **fija cuántos puntos se señalan** |

Los identificadores en la biblioteca son `regla-determinista`, `z-score`, `rango-intercuartilico` e `isolation-forest`.

### Los cuatro métodos sobre los mismos 260 eventos

El código implementa las reglas, z y IQR y los compara con la referencia conocida. Isolation Forest es un resultado **precalculado** con scikit-learn y no se recalcula aquí.

```python
EV = DATOS["anomalias"]["eventos"]  # [id, valor, consumo_gb, referencia, tipo]
ids = [e[0] for e in EV]
referencia = {e[0]: e[3] for e in EV}
variables = {"valor": [e[1] for e in EV], "consumo_gb": [e[2] for e in EV]}


def reglas(eventos):
    return {e[0] for e in eventos if e[1] < 0 or e[2] > 1000 or (e[2] == 0 and e[1] > 100)}


def alertas_z(k):
    marcados = set()
    for xs in variables.values():
        media = sum(xs) / len(xs)
        varianza = sum((x - media) ** 2 for x in xs) / len(xs)
        marcados |= {i for i, x in zip(ids, xs) if (x - media) ** 2 > k * k * varianza}
    return marcados


def cuantil(xs, a, b):
    """Cuantil a/b con posición entera e interpolación lineal (como numpy por defecto)."""
    h = (len(xs) - 1) * a
    f, r = divmod(h, b)
    return xs[-1] if f >= len(xs) - 1 else xs[f] + r / b * (xs[f + 1] - xs[f])


def alertas_iqr(k):
    marcados = set()
    for xs in variables.values():
        orden = sorted(xs)
        q1, q3 = cuantil(orden, 1, 4), cuantil(orden, 3, 4)
        iqr = q3 - q1
        marcados |= {i for i, x in zip(ids, xs) if x < q1 - k * iqr or x > q3 + k * iqr}
    return marcados


detectores = {"reglas": reglas(EV), "z_3": alertas_z(3), "z_2": alertas_z(2),
              "iqr_3": alertas_iqr(3), "iqr_1.5": alertas_iqr(1.5)}
print(f"{'método':8} {'alertas':>7} {'errores':>7} {'legítimas':>9} {'normales':>8}  igual")
for nombre, marcados in detectores.items():
    tipos = [referencia[i] for i in marcados]
    fila = (len(tipos), tipos.count("error"), tipos.count("anomalia_legitima"),
            tipos.count("normal"))
    m = ESPERADO["anomalias"]["metricas"][nombre]
    ref = (m["n_alertas"], m["recall_errores"]["num"], m["alertas_sobre_legitimas"],
           m["falsos_positivos_normales"])
    print(f"{nombre:8} {fila[0]:7} {fila[1]:7} {fila[2]:9} {fila[3]:8}  {fila == ref}")
union = detectores["reglas"] | detectores["z_3"]
tipos = [referencia[i] for i in union]
print("reglas + z_3:", len(union), "alertas,", tipos.count("error"), "errores de 10,",
      tipos.count("anomalia_legitima"), "legítimas")
```

```text
método   alertas errores legítimas normales  igual
reglas         7       7         0        0  True
z_3            5       5         0        0  True
z_2           11       5         6        0  True
iqr_3         15       5        10        0  True
iqr_1.5       21       8        10        3  True
reglas + z_3: 10 alertas, 10 errores de 10, 0 legítimas
```

La tabla incluye también Isolation Forest, tomado del archivo de resultados.

| Método | Alertas | Errores capturados | Legítimas señaladas | Normales señalados |
| --- | --- | --- | --- | --- |
| Reglas deterministas | 7 | 7 de 10 | 0 de 10 | 0 |
| z con k = 3 | 5 | 5 de 10 | 0 de 10 | 0 |
| z con k = 2,5 | 7 | 5 de 10 | 2 de 10 | 0 |
| z con k = 2 | 11 | 5 de 10 | 6 de 10 | 0 |
| IQR con k = 3 | 15 | 5 de 10 | 10 de 10 | 0 |
| IQR con k = 1,5 | 21 | 8 de 10 | 10 de 10 | 3 |
| Isolation Forest, c = 0,02 | 6 | 5 de 10 | 1 de 10 | 0 |
| Isolation Forest, c = 0,05 | 13 | 6 de 10 | 7 de 10 | 0 |
| Isolation Forest, c = 0,08 | 21 | 8 de 10 | 10 de 10 | 3 |

### Lecturas honestas de los detectores

- **Las reglas capturan 7 de 10 errores y ninguna anomalía legítima**, por diseño: no hay regla para la unidad multiplicada por 1000, y las reglas no señalan nada que no hayan previsto. Son explicables, pero ciegas a lo que nadie previó.
- **z con k = 3 señala solo 5 eventos, todos errores.** Entre ellos están los tres de unidad multiplicada por 1000, que las reglas no ven, y dos consumos imposibles que las reglas también capturan: reglas y z son complementarios. Con k = 2 sube a 11 y ya incluye 6 legítimas. Cambiar k cambia lo que se llama «anómalo».
- **IQR con k = 1,5 señala 21 eventos** y captura 8 de 10 errores, pero también las 10 legítimas y 3 eventos normales (falsos positivos, `falso-positivo`). Los errores que no se detectan son falsos negativos (`falso-negativo`).
- **Isolation Forest depende de c.** Con c = 0,02 señala 6 eventos; con 0,05, 13; con 0,08, 21. La contaminación **fija el número de señalados**: es una decisión del operador, no un hallazgo. Con c = 0,08 captura 8 de 10 errores y las 10 legítimas, y entre las semillas 0, 1 y 2 solo difieren dos eventos (A008 y A100; ver el bloque siguiente), que no deben interpretarse como un hallazgo.
- **Corregir automáticamente las alertas destruiría datos legítimos.** Los métodos que más errores capturan son los que más legítimas señalan. Nadie puede decidir por el modelo cuáles de esas alertas son errores.

```python
m = ESPERADO["anomalias"]
print("Isolation Forest inestables entre semillas (c = 0.08):", m["if_inestables"])
limpio = m["limpio"]
print("lote limpio (240 eventos normales, sin errores ni legítimas):")
print("  reglas:", len(limpio["reglas"]["ids"]), "alertas")
for k in ("2", "3"):
    print(f"  z con k={k}:", len(limpio["z"][k]["ids"]), "alertas")
for k in ("1.5", "3"):
    print(f"  IQR con k={k}:", len(limpio["iqr"][k]["ids"]), "alertas")
casos = m["casos_limite"]
print("lote vacío:", casos["vacio"]["z"]["codigo"])
print("un elemento:", casos["uno"]["z"]["codigo"])
print("todos iguales:", casos["iguales"]["z"]["codigo"])
print("k no positivo:", casos["parametro_invalido"]["0"]["z"]["codigo"])
```

```text
Isolation Forest inestables entre semillas (c = 0.08): ['A008', 'A100']
lote limpio (240 eventos normales, sin errores ni legítimas):
  reglas: 0 alertas
  z con k=2: 9 alertas
  z con k=3: 3 alertas
  IQR con k=1.5: 3 alertas
  IQR con k=3: 0 alertas
lote vacío: LOTE_VACIO
un elemento: SIN_VARIABILIDAD
todos iguales: SIN_VARIABILIDAD
k no positivo: PARAMETRO_INVALIDO
```

Sobre un lote **sin ningún error**, los métodos estadísticos igualmente señalan extremos: z y IQR siempre encuentran «lo más raro», aunque no sea malo. Solo las reglas, que condenan algo concreto, quedan en cero. Los casos límite se tratan de forma explícita: un lote vacío, de un elemento o de valores iguales no tiene variabilidad y se informa como tal, y un k no positivo es un parámetro inválido.

### Automatización determinista e IA

El libro presenta la IA como tendencia emergente de la gobernanza: automatiza la clasificación, la validación y la detección de inconsistencias («Adquisición, gestión y gobernanza de datos», p. 83 y Tabla 9, p. 85; la IA «automatiza» la validación, p. 90). La clase separa dos cosas que suelen mezclarse:

| | **Automatización determinista** | **IA** |
|---|---|---|
| Qué es | Reglas fijas escritas por personas | Modelos que aprenden patrones de los datos |
| Resultado | Mismo dato, misma respuesta; cada alerta se explica con su regla | Una puntuación o clasificación con error; depende de los datos de entrenamiento y de sus parámetros |
| Riesgo típico | No ve lo que nadie previó | Se degrada, hereda sesgos y puede ser opaca |
| Necesita | Un responsable de las reglas | Datos de calidad, monitoreo, un responsable y registro de decisiones |

Los identificadores son `automatizacion-determinista` e `ia-gobernanza`. Las dos requieren **supervisión humana** (`supervision-humana`), que es un criterio didáctico de la clase y no una cita del libro. No significa revisar todo: significa decidir en qué puntos interviene una persona (alto impacto, baja confianza, casos nuevos), con criterios y autoridad definidos. Sin ella, una alerta se confunde con una conclusión; con ella mal diseñada aparece la fatiga de alertas. La clasificación de incidencias de calidad (`clasificacion-incidencias`; «Adquisición, gestión y gobernanza de datos», p. 83) es un buen uso: la IA propone una categoría y una persona la confirma.

### Uso transparente de la IA

Si usas IA como apoyo en tus trabajos, la Ruta de aprendizaje general (p. 11) pide que indiques de forma transparente qué herramientas usaste y en qué medida: generación, modificación o asistencia en la redacción u otras partes (`uso-transparente-ia`). Es la misma lógica de gobierno de la clase aplicada a tu propio trabajo: lo que no se declara no se puede auditar.

### Ejercicios y preguntas

- **Pregunta 1.** Un detector señala un evento con valor 40 veces la mediana. ¿Es un error? **Respuesta:** todavía no: es una anomalía. Hay que verificarlo con la fuente, porque podría ser un cliente empresarial legítimo. Solo después de verificar se llama error confirmado.
- **Pregunta 2.** ¿Por qué las reglas no detectan la unidad multiplicada por 1000 y el z con k = 3 sí detecta parte de ellos? **Respuesta:** nadie escribió una regla para esa condición; el método estadístico no necesita conocer el error, solo que el valor está lejos de los demás. A cambio, no distingue entre error y valor legítimo.
- **Pregunta 3.** ¿Qué parámetro de Isolation Forest decide cuántos eventos se señalan? **Respuesta:** la contaminación c. No es un resultado del modelo sino una decisión de quien lo configura.
- **Pregunta 4.** ¿Por qué un detector no debería corregir los datos por su cuenta? **Respuesta:** porque señala lo inusual, no lo incorrecto; corregir sin verificar destruiría anomalías legítimas y dejaría sin responsable la decisión.

## 05. Hashes, cadenas y Blockchain

**Resultado de aprendizaje:** explicar qué es un hash, cómo se encadenan registros, cómo se verifica una cadena y qué garantiza y qué no una Blockchain. Referencia: diapositivas 11 y 12 y contingencia (diapositiva 25); «Adquisición, gestión y gobernanza de datos», p. 83, Figura 18 (p. 84), Tabla 9 (p. 85), caso 3 (p. 89) y glosario (p. 92); funciones hash, cadenas de hashes, firma digital y consenso son profundización (NIST, 2015; Haber y Stornetta, 1991; Nakamoto, 2008; Narayanan et al., 2016).

### Qué es una función hash

Una **función hash criptográfica** (`funcion-hash`) transforma cualquier dato en una huella de longitud fija, de modo que un cambio mínimo en el dato cambia la huella por completo. **SHA-256** (`sha-256`) produce 256 bits, que se escriben como 64 caracteres hexadecimales. Es determinista (misma entrada, misma huella) y no reversible en la práctica. Se usa para comprobar integridad: si el hash recalculado coincide con uno guardado antes, el dato no cambió desde entonces. Está definida en FIPS 180-4 y la biblioteca estándar de Python la incluye (`hashlib`).

```python
VECTORES = ESPERADO["cadena"]["vectores_sha256"]
for nombre, mensaje in (("vacio", ""), ("abc", "abc"), ("gobernanza", "Gobernanza de datos")):
    huella = sha256(mensaje)
    print(f"{nombre:10} {huella[:16]}... coincide con el vector: {huella == VECTORES[nombre]}")

a, b = sha256("abc"), sha256("abd")
distintos = bin(int(a, 16) ^ int(b, 16)).count("1")
print("abc ->", a[:16], "| abd ->", b[:16])
print("bits distintos entre las dos huellas:", distintos, "de 256")
```

```text
vacio      e3b0c44298fc1c14... coincide con el vector: True
abc        ba7816bf8f01cfea... coincide con el vector: True
gobernanza 788f3b7c8cf1f932... coincide con el vector: True
abc -> ba7816bf8f01cfea | abd -> a52d159f262b2c6d
bits distintos entre las dos huellas: 122 de 256
```

Los vectores de prueba publicados permiten comprobar una implementación. Cambiar una sola letra no produce una huella «parecida»: produce otra sin relación visible (efecto avalancha), y no hay manera de saber que las entradas eran casi iguales.

### Serialización canónica y registros encadenados

Para hashear un registro hay que escribirlo siempre igual: **forma canónica** con claves ordenadas, sin espacios y UTF-8 sin escapar (`canon`, definida en la sección 02). Cada registro de la cadena de evidencias tiene un `hash_contenido` (el hash de su evento), un `hash_anterior` (el hash del bloque anterior; 64 ceros en el primero) y un `hash_bloque` que resume el registro entero. Esa estructura es una **cadena de hashes** (`cadena-hashes`): alterar un registro rompe los enlaces de todos los siguientes. Es la misma idea del sellado de tiempo de documentos digitales de Haber y Stornetta (1991).

La **verificación** recorre los registros en orden y se detiene en el primero inválido, con tres comprobaciones: `contenido_alterado` (el hash del evento ya no coincide), `bloque_alterado` (el hash del bloque ya no coincide con sus campos) y `enlace_roto` (el hash anterior no es el del registro previo).

```python
CEROS = "0" * 64
CADENA = DATOS["cadena"]
CAMPOS_BLOQUE = ("actor", "fecha", "hash_anterior", "hash_contenido", "indice")


def hash_bloque(registro):
    return sha256(canon({campo: registro[campo] for campo in CAMPOS_BLOQUE}))


def verificar(registros):
    """Devuelve None si la cadena es válida o (índice, motivo) del primer registro inválido."""
    previo = CEROS
    for r in registros:
        if r["hash_contenido"] != sha256(canon(r["evento"])):
            return r["indice"], "contenido_alterado"
        if r["hash_bloque"] != hash_bloque(r):
            return r["indice"], "bloque_alterado"
        if r["hash_anterior"] != previo:
            return r["indice"], "enlace_roto"
        previo = r["hash_bloque"]
    return None


def coincide_anclaje(registros):
    ancla = CADENA["anclaje"]
    return any(r["indice"] == ancla["indice"] and r["hash_bloque"] == ancla["hash_bloque"]
               for r in registros)


print(f"{'escenario':22} {'válida':6} {'primer inválido':28} {'ancla':5} igual al archivo")
for escenario in CADENA["escenarios"]:
    registros = escenario["registros"]
    invalido = verificar(registros)
    ref = ESPERADO["cadena"]["escenarios"][escenario["id"]]
    ref_invalido = ref["primer_invalido"]
    igual = ((invalido is None) == ref["valida_interna"]
             and coincide_anclaje(registros) == ref["anclaje_coincide"])
    if invalido:
        igual = igual and invalido == (ref_invalido["indice"], ref_invalido["motivo"])
    print(f"{escenario['id']:22} {str(invalido is None):6} {str(invalido):28} "
          f"{str(coincide_anclaje(registros)):5} {igual}")
```

```text
escenario              válida primer inválido              ancla igual al archivo
original               True   None                         True  True
a_modifica_contenido   False  (4, 'contenido_alterado')    True  True
b_recalcula_contenido  False  (4, 'bloque_alterado')       True  True
c_recalcula_bloque     False  (5, 'enlace_roto')           True  True
d_reencadena           True   None                         False True
cambia_actor           False  (4, 'bloque_alterado')       True  True
elimina_registro       False  (4, 'enlace_roto')           True  True
trunca_cola            True   None                         False True
```

La tabla muestra qué detecta la verificación a medida que el atacante hace más trabajo.

| N.º | Escenario | Válida internamente | Primer registro inválido | Coincide con el anclaje |
| --- | --- | --- | --- | --- |
| 1 | Cadena original | sí | ninguno | sí |
| 2 | A modifica el evento del registro 4 | no | registro 4: contenido alterado | sí |
| 3 | B recalcula además el hash de contenido del 4 | no | registro 4: bloque alterado | sí |
| 4 | C recalcula además el hash del bloque 4 | no | registro 5: enlace roto | sí |
| 5 | D reencadena todo desde el 5 | sí | ninguno | no |
| 6 | Se cambia el actor del registro 4 | no | registro 4: bloque alterado | sí |
| 7 | Se elimina el registro 3 | no | registro 4: enlace roto | sí |
| 8 | Se truncan los registros 7 y 8 | sí | ninguno | no |

Cuatro lecturas:

- **Alterar el contenido, el hash de contenido o el actor se detecta** (escenarios 2, 3, 4 y 6): cada intento rompe el enlace con el registro siguiente o con su propio hash.
- **Eliminar un registro rompe el enlace** del siguiente (escenario 7).
- **Reencadenar todo desde el registro modificado produce una cadena internamente válida** (escenario 5). La verificación interna no ve nada. Solo se detecta comparando el último hash con una referencia guardada **fuera** del alcance de quien alteró: un **anclaje externo** (`anclaje-externo`), por ejemplo un hash publicado o firmado. Esa comparación es la que delata el escenario 5.
- **Truncar la cola también deja una cadena válida** (escenario 8): un registro final eliminado no rompe ningún enlace. Otra vez, el anclaje que recuerda cuál era el último registro es lo que lo detecta.

Quien controla todo el registro puede **reencadenar** (`reencadenamiento`). El hash no impide la alteración: solo la hace detectable frente a una referencia externa.

### Un hash no prueba que el dato sea verdadero

Un hash prueba que un dato **no cambió** respecto de un valor anterior; no prueba que sea verdadero, completo ni de quién es. Un registro falso, bien encadenado, tiene un hash perfectamente válido.

```python
def agregar(registros, fecha, actor, evento):
    r = {"indice": registros[-1]["indice"] + 1, "fecha": fecha, "actor": actor,
         "evento": evento, "hash_contenido": sha256(canon(evento)),
         "hash_anterior": registros[-1]["hash_bloque"]}
    r["hash_bloque"] = hash_bloque(r)
    return registros + [r]


original = CADENA["registros"]
falso = {"tipo": "remediacion", "objeto": "clientes_crm", "accion": "convertir_dias_a_meses",
         "filas_afectadas": 9999, "verificado": True}
ampliada = agregar(original, "2026-12-03", "Ingeniero de datos", falso)
print("la cadena original es válida:", verificar(original) is None)
print("agregar un registro con una cifra inventada:", verificar(ampliada) is None)
print("hash del registro falso:", ampliada[-1]["hash_bloque"][:16] + "...")
```

```text
la cadena original es válida: True
agregar un registro con una cifra inventada: True
hash del registro falso: 6971bd718b4beaba...
```

La cadena sigue siendo válida: nada en el mecanismo evalúa si 9999 filas afectadas es verdad. La veracidad se establece con verificación del origen, controles de calidad, firmas de quien escribe y revisión humana.

### Cadena local y Blockchain distribuida

El libro presenta Blockchain como una forma descentralizada de gestionar y registrar datos, transparente y verificable, cuyos bloques encadenados y protegidos criptográficamente permiten rastrear cada transacción o modificación («Adquisición, gestión y gobernanza de datos», pp. 83-84), y afirma que asegura integridad e inmutabilidad (Tabla 9, p. 85). El glosario la define (p. 92) y el caso 3 la combina con IA en la trazabilidad de alimentos (p. 89). La clase conserva esa idea y la precisa.

| | **Cadena de hashes local** | **Blockchain distribuida** |
|---|---|---|
| Quién controla el registro | Una sola parte | Una red de participantes |
| Red y consenso | No hay | Hay: un mecanismo por el que la red acepta el siguiente bloque (`consenso-distribuido`) |
| Firma digital | No incluye | Cada transacción se firma (`firma-digital`): prueba quién la autorizó |
| Reescribir la historia | Posible: quien controla todo puede reencadenar | Costoso: exige rehacer los bloques y vencer al consenso |
| Qué demuestra | Que el contenido no cambió desde el registro | Lo mismo, con más garantías de que nadie pudo reescribirlo a solas |

Lo que la clase construye es una cadena **local**: no hay red, consenso ni firma. Sirve para entender el mecanismo, y no equivale a una blockchain.

**La inmutabilidad es práctica, no absoluta** (`inmutabilidad`). El libro dice que el registro «nunca puede ser alterado» (p. 83). La precisión de la clase: lo que se logra es que una alteración sea detectable o muy costosa, y depende de supuestos: una red distribuida, un consenso, una mayoría honesta, anclajes externos y el costo de reescribir. Ni garantiza que el dato registrado sea verdadero, ni elimina la obligación de corregir un dato incorrecto ni de suprimir datos personales cuando corresponda.

| Una blockchain... | |
|---|---|
| Sí aporta | Evidencia de alteración con mayor costo de reescritura; un registro compartido y verificable; trazabilidad de quién registró qué y cuándo, si hay firmas |
| No garantiza | Que el dato de origen sea verdadero; que el registro esté completo; que sea la herramienta adecuada para un problema que una base de datos con controles resuelve |

Para el paso 9 de la Actividad 2.1, Blockchain es una de las dos tecnologías posibles; no se exige implementarla.

### Ejercicios y preguntas

- **Pregunta 1.** Si el hash de un archivo hoy coincide con el de hace un mes, ¿qué se puede afirmar? **Respuesta:** que el archivo no cambió. No que sus datos fueran correctos ni completos.
- **Pregunta 2.** ¿Por qué el reencadenamiento no se detecta verificando la cadena por dentro? **Respuesta:** porque quien reencadena recalcula todos los hashes siguientes, de modo que los enlaces vuelven a ser consistentes. Solo se detecta comparando con un hash guardado fuera de su alcance (anclaje externo).
- **Pregunta 3.** ¿Qué dos cosas le faltan a una cadena de hashes local para parecerse a una blockchain? **Respuesta:** una red de participantes con un mecanismo de consenso, y firmas digitales de quienes registran.
- **Pregunta 4.** ¿Por qué no se dice que una blockchain «nunca puede alterarse»? **Respuesta:** porque su resistencia depende de supuestos (red distribuida, consenso, mayoría honesta, anclajes) y del costo de reescribir; se prefiere hablar de inmutabilidad práctica y de evidencia de alteración.

## 06. Monitoreo y auditoría

**Resultado de aprendizaje:** interpretar PSI, KS, nulos y rendimiento, distinguir data drift, concept drift, problema de calidad y degradación, y explicar qué hace una auditoría de datos. Referencia: diapositivas 14 y 15; «Adquisición, gestión y gobernanza de datos», pp. 43-44 (auditoría continua y auditoría de datos) y p. 46 (trazabilidad y linaje); PSI, KS, data drift y concept drift son profundización (Siddiqi, 2006; Rabanser et al., 2019; Gama et al., 2014; Breck et al., 2017).

### Cuatro cosas que pueden cambiar

Un modelo en producción puede enfrentarse a cuatro situaciones distintas que a menudo se confunden:

| Situación | Qué cambió | Qué la delata | Qué NO implica |
|---|---|---|---|
| **Data drift** | La distribución de las variables de entrada | PSI y KS altos | Que el modelo empeore: puede seguir funcionando |
| **Concept drift** | La relación entre las variables y el resultado | Caída de las métricas con etiquetas | Que la distribución de X cambie: puede estar igual |
| **Problema de calidad** | Nulos, unidades erróneas, formatos | Tasa de nulos, PSI alto en una variable | Que sea un cambio real del mundo |
| **Degradación del modelo** | El rendimiento medido | Métricas con etiquetas | Una causa: no dice por qué |

Los identificadores son `data-drift`, `concept-drift` y `degradacion-modelo`. El **data drift no implica degradación**, y sin etiquetas el rendimiento no se puede medir. El **concept drift** puede degradar el modelo sin ningún cambio visible en la distribución de X. El monitoreo (`monitoreo-modelos`) combina indicadores de distribución, de calidad y de rendimiento, y cada señal debe leerse junto a las demás.

### PSI, KS y nulos

El **PSI** (`psi`; *Population Stability Index*) compara la distribución de una variable en una ventana con la de una referencia, repartida en intervalos. Con proporciones de referencia *r* y observadas *o* por intervalo: PSI = suma de (*o* − *r*)·ln(*o* / *r*). En la clase los intervalos se forman con los deciles de la referencia (bordes repetidos eliminados; intervalos cerrados a la derecha) y una proporción de cero se sustituye por 0,0001 antes del logaritmo, para evitar un logaritmo de cero. El **estadístico KS** (`estadistico-ks`) es la máxima distancia entre las funciones de distribución acumuladas de las dos muestras. También se mide la **tasa de nulos** de cada variable.

Las **convenciones de lectura** del PSI son criterio operativo, no norma: menos de 0,10 estable, entre 0,10 y 0,25 cambio moderado, más de 0,25 cambio significativo. La clase usa ese mismo criterio para activar una **alerta de datos** (algún PSI mayor que 0,25 o una tasa de nulos mayor que 0,05) y, para la degradación, una caída del F1 mayor que 0,10 frente a la prueba de E0. Son umbrales de la clase, ilustrativos; cada organización fija los suyos.

La referencia son las 600 filas de entrenamiento (variables `consumo_mensual` y `tickets_6m`) y las cinco ventanas son:

| Ventana | Qué ilustra | Etiquetas |
|---|---|---|
| W1 | Estable: el mismo generador que la referencia | Sí |
| W2 | Data drift: consumo desplazado un 35 % | Sí |
| W3 | Problema de calidad: 25 % de tickets nulo y consumo en COP (×1000) en el 20 % de las filas | Sí |
| W4 | Concept drift: la misma X que W1 y otra relación X-abandono (los tickets ya no predicen abandono) | Sí |
| W5 | Drift sin etiquetas: como W2, pero sin la variable objetivo | No |

```python
def cuantil_entero(xs, a, b):
    h = (len(xs) - 1) * a
    f, r = divmod(h, b)
    return xs[-1] if f >= len(xs) - 1 else xs[f] + r / b * (xs[f + 1] - xs[f])


def bordes_deciles(ref):
    xs = sorted(v for v in ref if v is not None)
    bordes = []
    for i in range(1, 10):
        q = cuantil_entero(xs, i, 10)
        if not bordes or q != bordes[-1]:
            bordes.append(q)
    return bordes


def psi(ref, obs, eps=0.0001):
    bordes = bordes_deciles(ref)

    def proporciones(valores):
        validos = [v for v in valores if v is not None]
        if not validos:
            return None
        conteos = [0] * (len(bordes) + 1)
        for v in validos:
            conteos[bisect_left(bordes, v)] += 1
        return [c / len(validos) for c in conteos]

    r, o = proporciones(ref), proporciones(obs)
    if r is None or o is None:
        return None
    return sum(((b or eps) - (a or eps)) * math.log((b or eps) / (a or eps))
               for a, b in zip(r, o))


def ks(ref, obs):
    a = sorted(v for v in ref if v is not None)
    b = sorted(v for v in obs if v is not None)
    return max(abs(bisect_right(a, x) / len(a) - bisect_right(b, x) / len(b))
               for x in set(a) | set(b))


def columna(filas, nombre):
    return [f[nombre] for f in filas]


COLS_VENTANA = DATOS["monitoreo"]["columnas"]
VENTANAS = {w: [dict(zip(COLS_VENTANA, f)) for f in v["filas"]]
            for w, v in DATOS["monitoreo"]["ventanas"].items()}
MON = ESPERADO["monitoreo"]["ventanas"]
print(f"{'':3} {'PSI consumo':>12} {'PSI tickets':>12} {'KS consumo':>11} {'nulos':>6}  igual")
for w, filas in VENTANAS.items():
    p_c = psi(columna(entrenamiento, "consumo_mensual"), columna(filas, "consumo_mensual"))
    p_t = psi(columna(entrenamiento, "tickets_6m"), columna(filas, "tickets_6m"))
    k_c = ks(columna(entrenamiento, "consumo_mensual"), columna(filas, "consumo_mensual"))
    nulos = sum(v is None for v in columna(filas, "tickets_6m")) / len(filas)
    e = MON[w]
    dif = max(abs(p_c - e["psi"]["consumo_mensual"]), abs(p_t - e["psi"]["tickets_6m"]),
              abs(k_c - e["ks"]["consumo_mensual"]), abs(nulos - e["tasa_nulos"]["tickets_6m"]))
    print(f"{w:3} {p_c:12.4f} {p_t:12.4f} {k_c:11.4f} {nulos:6.2f}  {dif < 1e-9}")
```

```text
     PSI consumo  PSI tickets  KS consumo  nulos  igual
W1        0.0380       0.0271      0.0700   0.00  True
W2        0.6998       0.0254      0.3333   0.00  True
W3        0.2869       0.0345      0.2083   0.25  True
W4        0.0380       0.0271      0.0700   0.00  True
W5        0.9565       0.0297      0.3742   0.00  True
```

| Ventana | PSI consumo | PSI tickets | KS consumo | KS tickets | Nulos en tickets | Alerta de datos |
| --- | --- | --- | --- | --- | --- | --- |
| **W1** | 0,0380 | 0,0271 | 0,0700 | 0,0392 | 0,00 | no |
| **W2** | 0,6998 | 0,0254 | 0,3333 | 0,0583 | 0,00 | sí |
| **W3** | 0,2869 | 0,0345 | 0,2083 | 0,0467 | 0,25 | sí |
| **W4** | 0,0380 | 0,0271 | 0,0700 | 0,0392 | 0,00 | no |
| **W5** | 0,9565 | 0,0297 | 0,3742 | 0,0333 | 0,00 | sí |

### Lecturas honestas de las cinco ventanas

Cuando hay etiquetas, el rendimiento del modelo E0 en cada ventana se mide con la misma regla de la sección 03. Referencia de comparación (E0 en la prueba): precision 0,6000, recall 0,3281, F1 0,4242, AUC 0,7532.

| Ventana | Accuracy | Precision | Recall | F1 | AUC |
| --- | --- | --- | --- | --- | --- |
| **W1** | 0,7450 | 0,6486 | 0,3871 | 0,4848 | 0,7966 |
| **W2** | 0,7075 | 0,6261 | 0,4932 | 0,5517 | 0,7547 |
| **W3** | 0,6875 | 0,5177 | 0,5615 | 0,5387 | 0,7087 |
| **W4** | 0,6400 | 0,3919 | 0,2266 | 0,2871 | 0,6000 |
| **W5** | no calculable | no calculable | no calculable | no calculable | no calculable |

Y la lectura de cada ventana según la tabla de decisión de la clase (el código siguiente imprime los identificadores de la lectura):

| Ventana | Caída de F1 frente a E0 | Degradación (caída mayor que 0,10) | Lectura |
| --- | --- | --- | --- |
| **W1** | -0,0606 | no | sin señales |
| **W2** | -0,1275 | no | cambio en los datos sin efecto observado |
| **W3** | -0,1145 | no | cambio en los datos sin efecto observado |
| **W4** | 0,1371 | sí | degradación sin cambio en los datos |
| **W5** | no calculable | no determinable | solo alerta de datos, sin etiquetas |

- **W1: sin señales.** Ningún indicador supera sus criterios y el F1 no cae.
- **W2: data drift sin degradación observada.** Hay alerta de datos (PSI de consumo 0,6998), pero el F1 (0,5517) y el AUC (0,7547) no empeoran. El cambio de distribución no implicó una degradación.
- **W3: la regla de F1 no detecta el daño; la precisión y el AUC sí.** La alerta de datos se activa por la tasa de nulos (0,25) y por el PSI de consumo (0,2869, por encima de 0,25 pero con poco margen: sensible al diseño de la ventana). El F1 (0,5387) **sube** frente a E0 porque el recall sube, de modo que la regla «caída de F1 mayor que 0,10» no ve nada. Pero la precisión baja de 0,6000 a 0,5177 y el AUC de 0,7532 a 0,7087. Igual que en I3, el F1 solo no basta. Parte de la diferencia es composición: las ventanas no tienen la misma tasa de abandono.
- **W4: concept drift.** Las distribuciones de X son las de la referencia (PSI de consumo 0,0380, sin alerta de datos), pero el F1 cae a 0,2871: una caída de 0,1371, mayor que 0,10, y un AUC de 0,6000. El modelo se degradó sin que la entrada cambiara. Lo delata el rendimiento con etiquetas, no la distribución.
- **W5: sin etiquetas no hay métricas de rendimiento.** La alerta de datos está activa (PSI de consumo 0,9565), pero no se puede decir si el modelo empeoró: no se calculan accuracy, recall ni F1, y no se declara una degradación (queda indeterminada). Lo que sí se puede observar sin etiquetas es la tasa de positivos predichos (0,2900 frente a 0,1850 en W1).

W1 y W4 comparten las mismas filas de X: por eso sus PSI, sus KS y su tasa de positivos predichos son idénticos. Es la prueba de que **los indicadores sin etiquetas no pueden ver un concept drift**. La única defensa es obtener etiquetas, aunque sea con retraso o por muestreo.

```python
def prevalencia_ventana(m):
    return (m["vp"] + m["fn"]) / (m["vp"] + m["fp"] + m["fn"] + m["vn"])


print("prevalencia por ventana (desde la matriz de confusión), caída de F1 y lectura:")
for w, e in MON.items():
    if e["metricas"]:
        print(f"  {w}: prevalencia {prevalencia_ventana(e['metricas']):.4f}"
              f" | caída de F1 {e['caida_f1']:+.4f} | degradación {e['degradacion']}")
    else:
        print(f"  {w}: sin etiquetas | degradación {e['degradacion']}")
    print(f"      lectura: {e['lectura']}")
for w in ("W1", "W4"):
    ind = MON[w]["sin_etiquetas"]
    print(f"{w}: positivos predichos {ind['tasa_positivos_predichos']}"
          f" | PSI de la probabilidad {ind['psi_probabilidad']:.6f}")
limites = ESPERADO["monitoreo"]["casos_limite"]
print("casos límite:", {k: v for k, v in limites.items() if k.startswith("ks")})
print("PSI con muestra vacía:", limites["psi_muestra_vacia"],
      "| consigo misma:", limites["psi_referencia_consigo_misma"])
```

```text
prevalencia por ventana (desde la matriz de confusión), caída de F1 y lectura:
  W1: prevalencia 0.3100 | caída de F1 -0.0606 | degradación False
      lectura: sin_senales
  W2: prevalencia 0.3650 | caída de F1 -0.1275 | degradación False
      lectura: cambio_datos_sin_efecto
  W3: prevalencia 0.3250 | caída de F1 -0.1145 | degradación False
      lectura: cambio_datos_sin_efecto
  W4: prevalencia 0.3200 | caída de F1 +0.1371 | degradación True
      lectura: degradacion_sin_cambio
  W5: sin etiquetas | degradación None
      lectura: solo_alerta_datos_sin_etiquetas
W1: positivos predichos 0.185 | PSI de la probabilidad 0.025448
W4: positivos predichos 0.185 | PSI de la probabilidad 0.025448
casos límite: {'ks_disjuntas': 1.0, 'ks_identicas': 0.0}
PSI con muestra vacía: None | consigo misma: 0.0
```

### Cómo decidir con varias señales

Cada indicador se separa de su interpretación. La clase usa una tabla de decisión simple, que es un criterio operativo (convención) y no una norma.

| Señal | Qué sugiere | Qué hay que hacer antes de concluir |
|---|---|---|
| Alerta de datos (PSI o nulos) sin caída de rendimiento | Cambio en los datos de entrada | Investigar si es un problema de calidad (nulos, unidades) o un cambio real; no reentrenar solo por la alerta |
| Caída de rendimiento sin alerta de datos | Posible concept drift | Revisar las etiquetas y la relación X-resultado; considerar reentrenar con datos recientes |
| Alerta de datos y caída de rendimiento | Cambio con efecto | Diagnosticar la causa antes de actuar |
| Alerta de datos sin etiquetas | Cambio que no se puede evaluar | Obtener etiquetas, aunque sea una muestra; declarar que no se conoce el rendimiento |
| Sin señales | Estabilidad aparente | Seguir monitoreando: la ausencia de señales no demuestra ausencia de problemas |

### Auditoría de datos

La auditoría de datos (`auditoria-datos`) es una verificación independiente: revisa si los controles existen, se ejecutan y dejan evidencia. El libro vincula la auditoría continua con las políticas éticas de IA («Adquisición, gestión y gobernanza de datos», p. 43) y menciona la caracterización de anomalías y la auditoría de datos al describir los roles (p. 44); la trazabilidad y el linaje se tratan en p. 46. Una auditoría **no corrige**: verifica y reporta hallazgos para que los responsables decidan. Se apoya en evidencias (registro de auditoría, linaje, reportes de calidad, registro de decisiones) y en muestreo, y es lo que descubre los falsos negativos que los controles automáticos no vieron. Un buen **registro de auditoría** (`registro-auditoria`) lleva fecha, actor (rol), objeto y evento, no se edita (las correcciones se agregan como registros nuevos) y se puede encadenar con hashes, como en la sección 05.

### Ejercicios y preguntas

- **Pregunta 1.** En W2 el PSI de consumo es alto y el F1 no cae. ¿Hay que reentrenar? **Respuesta:** no por la alerta sola: hay data drift sin degradación observada. Conviene investigar la causa (¿cambio real o problema de calidad?) y seguir monitoreando.
- **Pregunta 2.** ¿Por qué W4 no activa la alerta de datos si el modelo empeora? **Respuesta:** porque la distribución de X no cambió; cambió la relación entre X y el abandono (concept drift). Solo el rendimiento con etiquetas lo revela.
- **Pregunta 3.** ¿Qué se puede afirmar del rendimiento del modelo en W5? **Respuesta:** nada: sin etiquetas no se calculan métricas de rendimiento. Se puede afirmar que hay un cambio de distribución y observar la tasa de positivos predichos, pero no que el modelo empeoró.
- **Pregunta 4.** ¿Por qué en W3 la regla «caída de F1 mayor que 0,10» no detecta el daño? **Respuesta:** porque el F1 subió (el recall aumentó); el daño aparece en la precisión y en el AUC. Una regla basada en una sola métrica puede no ver un deterioro.
- **Pregunta 5.** ¿Qué distingue a una auditoría de una corrección? **Respuesta:** la auditoría verifica y reporta; la corrección la decide y la ejecuta quien tiene autoridad para hacerlo, y queda registrada.

## 07. Caso integrador y gobierno

**Resultado de aprendizaje:** proponer controles, responsables y acciones de auditoría en un caso integrador, y entender la Acción Formativa 2. Referencia: diapositivas 16 a 18; «Adquisición, gestión y gobernanza de datos», pp. 41 y 44 (roles), pp. 43-44 (auditoría) y p. 46; Acción Formativa 2, pp. 2-3; el caso integrador y su máquina de estados son elaboración didáctica.

### El caso

El operador ficticio pone en producción un modelo de abandono (`modelo_abandono_v2`) y en pocas semanas coinciden varias señales: un problema de unidades en una fuente, indicadores de datos en alerta, un rendimiento que cae y un registro de decisiones que hay que poder demostrar. El **comité de gobernanza** (`comite-gobernanza`) debe decidir qué hacer. No ejecuta controles técnicos: decide, asigna responsables, aprueba o rechaza excepciones y revisa evidencias.

La simulación guía el caso en ocho pasos: **evidencias examinadas, hipótesis, información faltante, responsables asignados, acciones, controles, decisiones registradas y verificación**. El caso no calcula métricas nuevas: cita las ya conocidas.

| Evidencia | De dónde sale | Qué dice, y qué no |
|---|---|---|
| Antigüedad en días en `crm_b` | E6 (entrenamiento) e I2 (producción), sección 03 | Un problema de integración que cambia decisiones, aunque la accuracy no lo muestre |
| Tasa de nulos y PSI de consumo | W3, sección 06 | Un problema de calidad; la regla de F1 no lo ve |
| Caída de F1 sin alerta de datos | W4, sección 06 | Posible concept drift; no dice por qué |
| Ocho registros de decisiones encadenados | D4, sección 05 | Que el registro no cambió desde el anclaje; no que las decisiones fueran las correctas |

```python
EXP = ESPERADO["ml"]["experimentos"]
CAD = ESPERADO["cadena"]["escenarios"]
evidencias = [
    ("E6 cambia de decisión (de 400)", EXP["E6"]["comparacion"]["cambios"]),
    ("I2 AUC", round(EXP["I2"]["auc"], 4)),
    ("W3 tasa de nulos en tickets", MON["W3"]["tasa_nulos"]["tickets_6m"]),
    ("W3 alerta de datos", MON["W3"]["alerta_datos"]),
    ("W4 caída de F1", round(MON["W4"]["caida_f1"], 4)),
    ("W4 alerta de datos", MON["W4"]["alerta_datos"]),
    ("D4 original: coincide con el anclaje", CAD["original"]["anclaje_coincide"]),
    ("D4 reencadenada: coincide con el anclaje", CAD["d_reencadena"]["anclaje_coincide"]),
]
for nombre, valor in evidencias:
    print(f"{nombre:42} {valor}")
```

```text
E6 cambia de decisión (de 400)             64
I2 AUC                                     0.5733
W3 tasa de nulos en tickets                0.25
W3 alerta de datos                         True
W4 caída de F1                             0.1371
W4 alerta de datos                         False
D4 original: coincide con el anclaje       True
D4 reencadenada: coincide con el anclaje   False
```

### Roles y decisión autorizada

Los roles ya se conocen. El libro nombra al propietario y al administrador de los datos (*Data Owner* y *Data Steward*, p. 41) y los define en p. 44. El *Data Custodian* es profundización, rotulado así desde la Clase 02. La pregunta que añade la clase es «¿quién puede decidir esto?» (`decision-autorizada`): una decisión vale si está respaldada por evidencia, queda registrada y la ejecuta quien tiene autoridad para hacerlo. Un ejemplo ilustrativo, con una tabla de autoridad inventada para la clase:

```python
AUTORIDAD = {
    "abrir_incidente": {"Steward de datos", "Responsable del dominio"},
    "corregir_en_origen": {"Responsable del dominio"},
    "aprobar_modelo": {"Comité de calidad"},
    "reentrenar": {"Oficial de gobierno"},
}
registro_decisiones = []


def decidir(rol, decision, evidencia):
    permitido = rol in AUTORIDAD.get(decision, set())
    registro_decisiones.append({"rol": rol, "decision": decision, "evidencia": evidencia,
                                "resultado": "autorizada" if permitido else "rechazada"})
    return permitido


decidir("Steward de datos", "abrir_incidente", "E6 e I2")
decidir("Ingeniero de datos", "aprobar_modelo", "W4")
decidir("Comité de calidad", "aprobar_modelo", "W4")
for r in registro_decisiones:
    print(f"{r['rol']:20} {r['decision']:18} {r['evidencia']:8} {r['resultado']}")
```

```text
Steward de datos     abrir_incidente    E6 e I2  autorizada
Ingeniero de datos   aprobar_modelo     W4       rechazada
Comité de calidad    aprobar_modelo     W4       autorizada
```

El ejemplo es ilustrativo: la tabla de autoridad no es una norma, y cada organización define la suya. Dos ideas importan: una decisión **rechazada también se registra**, y el registro de decisiones (`registro-decisiones`) hace que una decisión sea explicable meses después. El riesgo de datos (`riesgo-datos`) permite priorizar: no todos los defectos pesan lo mismo.

### Acción Formativa 2: foro

La AF2, «Temas avanzados en la adquisición, gestión y gobernanza de datos», es un foro en el apartado Juzgar y **no tiene incidencia en la calificación** (AF2, p. 2; Ruta de aprendizaje general, p. 8). Su situación plantea una empresa comercial que reúne información con *web scraping*, API y flujos en tiempo real, y que al integrar grandes volúmenes en entornos multicloud enfrenta problemas de calidad, duplicidad, seguridad y trazabilidad (AF2, pp. 2-3). Su pregunta orientadora (AF2, p. 3) es cómo pueden las organizaciones aprovechar las técnicas avanzadas de adquisición y gestión para fortalecer sus decisiones estratégicas, garantizando calidad, seguridad, trazabilidad y uso responsable. Los tres criterios de participación (AF2, p. 3) piden:

- **Criterio 1.** Explicar cómo scraping, API y flujos en tiempo real transforman la captura de información estratégica.
- **Criterio 2.** Identificar los principales retos técnicos y éticos de gestionar datos en entornos distribuidos, multicloud y Big Data.
- **Criterio 3.** Proponer mecanismos de gobernanza que garanticen calidad, trazabilidad, seguridad y uso responsable en proyectos de Ciencia de Datos e IA.

Las lecturas indicadas son la sección 2.6 del libro y cuatro artículos (Abraham et al., 2019; Janssen et al., 2020; Paparova et al., 2023; Tonnarelli et al., 2025). Esta guía **no redacta una intervención modelo**: la participación es tuya. El caso integrador es un insumo de discusión, y si usas IA para preparar tu intervención, indícalo (Ruta de aprendizaje general, p. 11).

### Ejercicios y preguntas

- **Pregunta 1.** ¿Qué hace el comité de gobernanza y qué no? **Respuesta:** decide, asigna responsables y revisa evidencias; no ejecuta los controles técnicos ni corrige los datos.
- **Pregunta 2.** ¿Por qué se registra una decisión rechazada? **Respuesta:** porque el registro debe permitir explicar y auditar qué se intentó y quién lo intentó, no solo lo que se aprobó.
- **Pregunta 3.** ¿La AF2 se califica? **Respuesta:** no: no tiene incidencia en la calificación. Profundiza los contenidos de la sección.

## 08. Actividad 2.1, AF2 y repaso de las cinco clases

**Resultado de aprendizaje:** completar de forma autónoma los pasos pendientes de la Actividad 2.1 sin una solución modelo, e integrar las cinco clases. Referencia: diapositivas 19 a 21; Actividad 2.1, pp. 2-8; Ruta de aprendizaje general, pp. 8-11.

### Aviso

Esta sección **orienta** y no resuelve. No entrega una solución, una plantilla calificable ni criterios adicionales a la rúbrica, y no reproduce preguntas del cuestionario final. Los datos de esta guía son sintéticos y no corresponden a los de la actividad: tú trabajas con un conjunto público propio. Las instrucciones oficiales están en el documento de la actividad en el aula virtual; en caso de duda, prevalecen ellas.

### La ruta completa, pasos 1 a 10

La Actividad 2.1, «Calidad, integración y gobernanza de datos en un entorno distribuido», es individual y vale el **50 %** de la calificación total del curso (Actividad 2.1, p. 2; Ruta de aprendizaje general, p. 11). Su fecha de entrega, según el calendario del curso de este portal, es el **19 de enero de 2027**, y el cuestionario final (10 %) se programa del 20 al 22 de enero de 2027; ninguna de las dos fechas proviene de un documento institucional, así que confírmalas siempre en el aula. La rúbrica tiene cuatro criterios con valores de 30 %, 30 %, 25 % y 15 % (Actividad 2.1, pp. 7-8).

| Pasos | Qué pide, en términos generales | Dónde se orientó |
|---|---|---|
| 1 a 2 | Elegir un escenario y justificarlo; proponer un dataset público | Decisión propia; el vocabulario viene de las Clases 01 a 03 |
| 3 a 5 | Identificar fuentes; diagnosticar la calidad (Accuracy, Completeness, Consistency); validar, normalizar y estandarizar | Clase 03 |
| 6 a 8 | Integrar con una fuente adicional; plantear la estrategia de gestión e integración; agregar y aplicar clustering o clasificación supervisada | Clase 04 |
| **9** | **Explicar cómo una tecnología emergente podría fortalecer la estrategia** | **Clase 05, esta guía** |
| 10 | Elaborar el documento con el contexto, la metodología, el análisis técnico y los resultados, y adjuntar las evidencias | Clase 05 |

El ítem 11, «Criterios técnicos», reúne los requisitos de forma: documento según las normas institucionales de presentación, referencias en APA 7, notebook completamente ejecutado, dataset final adjunto, carpeta en Drive o SharePoint con acceso público y entrega en PDF (Actividad 2.1, p. 5). La evidencia del paso 10 es el notebook ejecutado, el dataset final y la carpeta con el enlace público incluido en el documento (p. 5).

### El paso 9: «Explica»

El texto del paso 9 es este (Actividad 2.1, pp. 4-5): «Explica cómo una tecnología emergente (Inteligencia Artificial o Blockchain) podría fortalecer la estrategia de calidad, integración y gobernanza propuesta mediante aspectos como: a) Automatización de controles de calidad. b) Trazabilidad. c) Auditoría. d) Monitoreo de los datos.»

Qué se desprende de él:

- **Es una explicación**, no una implementación: el verbo es «Explica» y la tecnología «podría» fortalecer la estrategia. No se exige programar IA ni Blockchain.
- **Una tecnología:** el paso habla de «una tecnología emergente (IA o Blockchain)». El documento no aclara si puede combinarse; consulta al docente antes de usar ambas.
- **Los aspectos a) a d) son orientativos** («aspectos como»).
- **Se valora el aporte de las tecnologías emergentes** al fortalecimiento del proceso, dentro del criterio de diseño de la estrategia de gestión, integración y gobernanza (25 %; Actividad 2.1, pp. 7-8).

La siguiente matriz de **mapeo** (no de respuesta) te ayuda a ubicar qué estudiar y qué preguntarte. No contiene texto para copiar, y las preguntas dependen de tu escenario.

| Aspecto | Para estudiar si eliges IA | Para estudiar si eliges Blockchain | Límite que debes reconocer | Qué evidencia puedes necesitar |
|---|---|---|---|---|
| a) Automatización de controles de calidad | Sección 04: reglas frente a modelos, falsos positivos y falsos negativos | Sección 05: qué se registra y qué no se verifica | Una alerta no es un error confirmado; un hash no es veracidad | ¿Qué control concreto de tu estrategia y quién revisa sus resultados? |
| b) Trazabilidad | Sección 04: clasificación de incidencias; sección 06: registro | Sección 05: cadena de hashes, anclaje externo | La cadena local no es una blockchain distribuida | ¿Qué evento de tu proceso quedaría trazado y con qué responsable? |
| c) Auditoría | Sección 06: auditoría de datos y registro de decisiones | Sección 05: evidencia de alteración, inmutabilidad práctica | La auditoría reporta, no corrige; la inmutabilidad depende de supuestos | ¿Qué evidencia revisaría un auditor y dónde está guardada? |
| d) Monitoreo de los datos | Sección 06: PSI, KS, nulos y rendimiento | Sección 05: verificación periódica y anclajes | El data drift no implica degradación; sin etiquetas no hay rendimiento | ¿Qué indicadores, con qué criterio y con qué responsable? |

Recuerda que, si usas IA como apoyo en tu trabajo, la Ruta de aprendizaje general (p. 11) pide declarar qué herramientas usaste y en qué medida.

### Preguntas para orientar el trabajo (pasos 9 y 10)

Son ayudas de estudio, no una lista de verificación calificable.

- **Paso 9.** ¿Qué tecnología elijo y por qué esa y no la otra? ¿Qué parte de mi estrategia refuerza y cuál no? ¿Qué no garantiza? ¿Quién decide a partir de lo que la tecnología señale?
- **Paso 10.** ¿Mi documento separa el contexto, la metodología, el análisis técnico y los resultados? ¿Mi notebook se ejecuta de principio a fin? ¿Diferencié lo institucional de lo externo y cité en APA 7? ¿Declaré el uso de IA?

### Síntesis de las cinco clases

| Clase | Idea central | Se mide o se decide con... | Pasos de la Actividad 2.1 (correspondencia didáctica) |
|---|---|---|---|
| 01. Adquisición y exploración | El dato se adquiere con un propósito, desde una fuente confiable y con trazabilidad; antes de usarlo se explora | Perfilado, fuentes, lote frente a flujo | 2 y 3 |
| 02. Transformación y gobernanza | Transformar es decidir: limpiar sin borrar el original, estandarizar y registrar; la gobernanza define roles y políticas | ETL y ELT, registro de transformaciones, propietario y administrador | 5 (apoyo) |
| 03. Calidad e integridad | La calidad se mide con reglas, numerador y denominador, y se decide con umbrales y *Quality Gates* | Dimensiones (Accuracy, Completeness, Consistency), indicadores, integridad | 3 a 5 |
| 04. Integración y arquitectura | Integrar es decidir: cada unión cambia filas o significados; la arquitectura se elige por criterios | Cardinalidad, `validate=`, arquitecturas, clasificación y clustering | 6 a 8 |
| 05. Gobernanza avanzada e IA | Una señal no es un diagnóstico y una huella no es una verdad; la calidad condiciona al modelo | Métricas con error estándar, detectores, hashes, PSI y KS, registro de decisiones | 9 y 10 |

Tres hilos atraviesan las cinco clases:

- **Evidencia sobre afirmación.** Cada cifra se acompaña de su cálculo (Clase 03), de su cardinalidad (Clase 04) y, aquí, de su ruido y de su lectura honesta.
- **Una decisión humana detrás de cada automatización.** Desde la Clase 02 (roles) hasta la Clase 05 (supervisión y comité): la herramienta señala y una persona con autoridad decide.
- **Trazabilidad.** El linaje (Clase 01), el registro de transformaciones (Clase 02), la evidencia de calidad (Clase 03), la integración con claves (Clase 04) y la cadena de hashes (Clase 05) responden a la misma pregunta: ¿puedo demostrar qué se hizo con este dato?

### Ejercicios y preguntas

- **Pregunta 1.** ¿Cuántas tecnologías menciona el paso 9 y qué se debe hacer con ella? **Respuesta:** el paso habla de una tecnología (Inteligencia Artificial o Blockchain); se debe explicar cómo podría fortalecer la estrategia, sin implementarla.
- **Pregunta 2.** ¿Por qué la guía no incluye una solución del paso 9? **Respuesta:** porque la actividad evalúa tu explicación sobre tu propia estrategia y tus datos; la clase enseña los conceptos con datos sintéticos distintos.
- **Pregunta 3.** ¿Qué relación hay entre los pasos 3 a 8 y el paso 9? **Respuesta:** el paso 9 se aplica sobre la estrategia de calidad, integración y gobernanza que construiste antes; sin esa estrategia no hay nada que fortalecer.
- **Pregunta 4.** ¿Dónde aparece la política de uso de IA? **Respuesta:** en la Ruta de aprendizaje general (p. 11): hay que declarar de forma transparente qué herramientas de IA se usaron y en qué medida.

## Contingencias

**Resultado de aprendizaje:** repasar con dos ejemplos cortos dos ideas que se confunden con facilidad. Referencia: diapositivas 24 y 25 (reserva de tiempo).

### Una variable que llega del futuro

Una variable explicativa que **solo existe después** del resultado que se quiere predecir produce una mejora espectacular y falsa: es fuga de información (`fuga-informacion`, de la Clase 01). En E7 se añade `llamadas_retencion_30d` al modelo: la accuracy sube a 0,8925 y el recall a 0,7109. Es poco creíble porque la variable se generó a partir de la etiqueta: los clientes que van a abandonar reciben llamadas de retención, así que la llamada **es consecuencia** del abandono y no existe cuando hay que predecir.

```python
for valor, etiqueta in ((0, "no abandonan"), (1, "abandonan")):
    llamadas = [c["llamadas_retencion_30d"] for c in clientes if c["abandono"] == valor]
    print(f"llamadas de retención, promedio entre quienes {etiqueta}:",
          round(sum(llamadas) / len(llamadas), 2))
print("E7: accuracy", round(EXP["E7"]["accuracy"], 4), "| E0:", round(EXP["E0"]["accuracy"], 4))
```

```text
llamadas de retención, promedio entre quienes no abandonan: 0.19
llamadas de retención, promedio entre quienes abandonan: 2.47
E7: accuracy 0.8925 | E0: 0.715
```

Tres preguntas ayudan a detectarla: ¿esta variable existe en el momento de predecir?, ¿se genera después del resultado o a partir de él?, ¿por qué mejora tanto el modelo? La fuga de preprocesamiento (escalar o imputar con todo el conjunto) es un error de método de efecto menor con este modelo, y se evita ajustando todo solo con el entrenamiento.

### Un hash no es una blockchain

Con la cadena de la sección 05, quien altera un registro y **reencadena** todo lo posterior obtiene una cadena internamente válida. Se puede hacer con un cálculo corto.

```python
def reencadenar(registros, indice, evento_nuevo):
    """Modifica un evento y recalcula todos los hashes desde ese registro."""
    resultado, previo = [], CEROS
    for r in registros:
        r = dict(r)
        if r["indice"] == indice:
            r["evento"] = evento_nuevo
        r["hash_contenido"] = sha256(canon(r["evento"]))
        r["hash_anterior"] = previo
        r["hash_bloque"] = hash_bloque(r)
        previo = r["hash_bloque"]
        resultado.append(r)
    return resultado


reescrita = reencadenar(CADENA["registros"], 4,
                        {"tipo": "aprobacion", "objeto": "modelo_abandono_v2", "aprobado": True,
                         "motivo": "Aprobado sin revisión"})
print("verificación interna de la cadena reescrita:", verificar(reescrita) is None)
print("coincide con el anclaje externo:", coincide_anclaje(reescrita))
print("el original sí coincide:", coincide_anclaje(CADENA["registros"]))
```

```text
verificación interna de la cadena reescrita: True
coincide con el anclaje externo: False
el original sí coincide: True
```

La verificación interna **no ve nada**; el anclaje externo sí. Una blockchain distribuida añade lo que esta cadena no tiene: una red de participantes que no pueden ser reescritos todos a la vez, un consenso y firmas. Aun así, tampoco prueba que lo registrado sea verdadero.

## Glosario

Cada término remite, entre paréntesis, al identificador del concepto en la biblioteca de la clase. Los marcados como profundización o elaboración didáctica no forman parte del contenido institucional. Los conceptos de las clases anteriores se encuentran en sus propias guías.

| Término | Definición breve |
| --- | --- |
| Alerta de monitoreo | Aviso generado cuando un indicador supera un criterio operativo (nulos, PSI, caída de rendimiento) y que da inicio a una revisión. (`alerta-monitoreo`). Elaboración didáctica. |
| Anclaje externo de un hash | Práctica de guardar el hash de un registro en un lugar independiente (publicado, firmado o sellado en el tiempo) para poder detectar que la cadena se reescribió. (`anclaje-externo`). Profundización. |
| Anomalía | Observación que se aparta del comportamiento esperado según una regla, una distribución o un modelo. (`anomalia`). Elaboración didáctica. |
| Auditoría de datos | Revisión sistemática e independiente de si los datos y los procesos que los gestionan cumplen las políticas, las reglas y las evidencias esperadas. (`auditoria-datos`). |
| Automatización de la adquisición | Ejecución programada y repetible de la captura de datos, sin intervención manual en cada corrida, con controles que dejan evidencia de lo que entró. (`automatizacion-adquisicion`). |
| Automatización determinista | Ejecución automática de reglas fijas escritas por personas: ante la misma entrada produce siempre la misma salida y no aprende de los datos. (`automatizacion-determinista`). Elaboración didáctica. |
| Big Data (volumen, variedad y velocidad) | Conjunto de técnicas y tecnologías para gestionar volúmenes de información, estructurada, semiestructurada y no estructurada, que superan el alcance de los sistemas clásicos. (`big-data`). |
| Blockchain (cadena de bloques) | Registro distribuido de datos organizado en bloques encadenados por hash y mantenido por una red de participantes que acuerdan su contenido mediante un mecanismo de consenso. (`blockchain`). |
| Cadena de hashes | Secuencia de registros en que cada uno incluye el hash del anterior, de modo que modificar uno rompe el enlace con los siguientes. (`cadena-hashes`). Profundización. |
| Calidad de datos para Machine Learning | Conjunto de condiciones que deben cumplir los datos de entrenamiento, evaluación e inferencia para que un modelo aprenda y se evalúe de forma fiable. (`calidad-datos-ml`). |
| Cambio en la distribución de los datos (data drift) | Cambio en la distribución de las variables de entrada de un modelo respecto de los datos con que se entrenó. (`data-drift`). Profundización. |
| Cambio en la relación entre variables y resultado (concept drift) | Cambio en la relación entre las variables de entrada y la variable objetivo, de modo que lo que el modelo aprendió deja de describir la realidad. (`concept-drift`). Profundización. |
| Capas lógicas del Data Lake | Organización lógica de un Data Lake en zonas según el grado de preparación del dato: crudo, procesado y listo para análisis. (`capas-data-lake`). |
| Captura de cambios de datos (CDC) | Técnica que detecta y propaga solo las inserciones, actualizaciones y borrados ocurridos en una fuente, en lugar de copiarla completa en cada ejecución. (`captura-cambios-cdc`). Profundización. |
| Clasificación de incidencias de calidad | Asignación de una categoría y una prioridad a cada alerta o incidencia (tipo de defecto, severidad, responsable) para ordenar su atención. (`clasificacion-incidencias`). |
| Comité de gobernanza de datos | Instancia con autoridad que decide sobre políticas, excepciones, prioridades y riesgos de los datos, con roles definidos y decisiones registradas. (`comite-gobernanza`). Elaboración didáctica. |
| Computación en la nube | Uso de almacenamiento, procesamiento y software como servicio sobre infraestructura remota, flexible y escalable, sin depender de servidores locales. (`computacion-nube`). |
| Conjunto de prueba de referencia | Conjunto de prueba que no se modifica entre experimentos, de modo que las diferencias de rendimiento se atribuyen a lo que cambió en el entrenamiento y no a la prueba. (`conjunto-prueba-referencia`). Elaboración didáctica. |
| Consenso distribuido | Procedimiento por el cual varios participantes independientes acuerdan cuál es el estado válido del registro compartido, sin una autoridad central. (`consenso-distribuido`). Profundización. |
| Decisión autorizada | Decisión tomada por quien tiene la autoridad definida para ello (según roles y política), con la evidencia requerida y registrada. (`decision-autorizada`). Elaboración didáctica. |
| Degradación de los datos de entrenamiento | Deterioro de la calidad de los datos con los que se ajusta un modelo (faltantes, ruido, etiquetas erróneas, duplicados, sesgo, integración defectuosa), que lo lleva a aprender un patrón distinto del real. (`degradacion-entrenamiento`). Elaboración didáctica. |
| Degradación de los datos de inferencia | Deterioro de los datos que recibe un modelo ya entrenado para predecir (faltantes, cambios de unidad, errores de integración), sin que el modelo se haya reentrenado. (`degradacion-inferencia`). Elaboración didáctica. |
| Degradación del modelo | Caída medida del rendimiento de un modelo en producción respecto de su referencia, calculada con etiquetas. (`degradacion-modelo`). Elaboración didáctica. |
| Detección de anomalías | Conjunto de técnicas para encontrar observaciones que se desvían del comportamiento esperado de los datos. (`deteccion-anomalias`). |
| Error confirmado | Dato incorrecto cuya falla se verificó contra una regla del dominio, una fuente de referencia o la revisión de una persona responsable. (`error-confirmado`). Elaboración didáctica. |
| Error de etiquetado | Etiqueta de la variable objetivo que no corresponde a la realidad del caso, por registro tardío, criterios distintos entre quienes etiquetan o fallos de captura. (`error-etiquetado`). Profundización. |
| Error de medición | Diferencia entre el valor registrado de una variable y su valor real, causada por el instrumento, la captura o la conversión. (`error-medicion`). Elaboración didáctica. |
| Estadístico de Kolmogórov-Smirnov (KS) | Máxima diferencia absoluta entre las funciones de distribución acumulada de dos muestras: D = máx abs(F_ref(x) − F_obs(x)). (`estadistico-ks`). Profundización. |
| Extracción de datos web (Web Scraping) | Extracción automatizada de información de páginas web mediante herramientas o scripts, para reunir datos públicos de portales, medios o instituciones. (`web-scraping`). |
| F1-score | Media armónica de la precisión y el recall de la clase positiva: F1 = 2·P·R / (P + R). (`f1-score`). Profundización. |
| Falso negativo | Caso positivo en la referencia verificada que el método no señaló. (`falso-negativo`). Profundización. |
| Falso positivo | Caso que el método señala como positivo (por ejemplo, alerta de error) y que en la referencia verificada no lo es. (`falso-positivo`). Profundización. |
| Firma digital | Mecanismo criptográfico con un par de claves que permite verificar que un mensaje o registro fue emitido por quien posee la clave privada y que no cambió después de firmarse. (`firma-digital`). Profundización. |
| Función hash criptográfica | Función que transforma cualquier dato en una huella de longitud fija, de modo que un cambio mínimo en el dato cambia la huella por completo. (`funcion-hash`). Profundización. |
| Inmutabilidad práctica | Propiedad de un registro cuyo contenido pasado no puede modificarse sin que se note o sin un costo prohibitivo, bajo ciertos supuestos. (`inmutabilidad`). |
| Integración de API | Obtención de datos estructurados directamente de otra aplicación mediante una interfaz de programación (API), con un contrato de petición y respuesta. (`integracion-api`). |
| Inteligencia artificial aplicada a la gobernanza | Uso de modelos de aprendizaje automático para apoyar la validación, la clasificación y la detección de inconsistencias o patrones anormales en los datos. (`ia-gobernanza`). |
| Isolation Forest | Método no supervisado que aísla cada observación con particiones aleatorias de las variables: las anomalías se aíslan con menos particiones que los casos comunes. (`isolation-forest`). Profundización. |
| Monitoreo de modelos y de datos | Seguimiento continuo de las distribuciones de los datos de entrada y del rendimiento de un modelo en producción, con alertas cuando algo se desvía. (`monitoreo-modelos`). Profundización. |
| Puntuación z (z-score) | Número de desviaciones estándar que un valor se aleja de la media del lote: z = (x − media) / desviación. (`z-score`). Profundización. |
| Rango intercuartílico (IQR) | Diferencia entre el tercer y el primer cuartil (Q3 − Q1); sirve para fijar límites de normalidad: [Q1 − k·IQR, Q3 + k·IQR]. (`rango-intercuartilico`). Profundización. |
| Reencadenamiento | Ataque que modifica un registro y recalcula todos los hashes siguientes, de modo que la cadena resultante es internamente válida. (`reencadenamiento`). Elaboración didáctica. |
| Registro de auditoría (audit trail) | Registro cronológico de quién hizo qué, cuándo y sobre qué objeto, que permite reconstruir lo ocurrido y revisar responsabilidades. (`registro-auditoria`). |
| Registro de decisiones | Registro de qué se decidió, quién lo decidió, con qué evidencia, cuándo y con qué acciones asociadas. (`registro-decisiones`). Elaboración didáctica. |
| Regla determinista de dominio | Condición explícita y fija, definida por una persona del dominio, que siempre produce el mismo resultado para el mismo dato. (`regla-determinista`). Elaboración didáctica. |
| Regresión logística | Modelo de clasificación supervisada que estima la probabilidad de pertenecer a la clase positiva a partir de una combinación lineal de las variables. (`regresion-logistica`). Elaboración didáctica. |
| Riesgo de datos | Posibilidad de que un problema de datos (calidad, seguridad, trazabilidad, sesgo o uso indebido) cause un perjuicio, valorada por su probabilidad y su impacto. (`riesgo-datos`). Elaboración didáctica. |
| Ruido en los datos | Variación o error en los valores que no corresponde a la señal que se quiere modelar y que dificulta que el modelo encuentre la relación real. (`ruido-datos`). Institucional (p. 57) y elaboración didáctica. |
| Sesgo de representación | Distorsión que aparece cuando el conjunto de datos no refleja la diversidad de la población donde se usará el modelo: algunos grupos o rangos tienen muy poca presencia. (`sesgo-representacion`). Profundización. |
| Sesgo de selección | Distorsión que aparece cuando el proceso con el que se eligen o conservan las filas excluye casos de forma no aleatoria. (`sesgo-seleccion`). |
| SHA-256 | Función hash de la familia SHA-2 que produce una huella de 256 bits, que se escribe como 64 caracteres hexadecimales. (`sha-256`). Profundización. |
| Supervisión humana | Participación de una persona responsable que revisa, confirma o rechaza lo que propone un sistema automático, y deja registro de su decisión. (`supervision-humana`). |
| Transmisión de datos (Data Streaming) | Técnica de adquisición que procesa de forma continua flujos de información a medida que se generan, en lugar de esperar a juntar un lote. (`data-streaming`). |
| Umbral de decisión | Valor de probabilidad a partir del cual un modelo de clasificación asigna la clase positiva. (`umbral-decision`). Profundización. |
| Uso transparente de la IA en los trabajos | Obligación de indicar de forma transparente qué herramientas de IA se usaron en un trabajo y con qué grado, sin sustituir el análisis propio. (`uso-transparente-ia`). |
| Versionado de datos | Práctica de identificar cada estado de un conjunto de datos con una versión (fecha, identificador o huella) para poder reproducir un análisis y explicar qué cambió. (`versionado-datos`). Elaboración didáctica. |
| Índice de estabilidad de la población (PSI) | Medida de cuánto cambió la distribución de una variable entre una referencia y una ventana nueva: PSI = Σ (o − r)·ln(o / r) sobre intervalos. (`psi`). Profundización. |

## Referencias

### Documentos institucionales consultados

Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). *Adquisición, gestión y gobernanza de datos*. Ediciones USTA Tunja. Se cita por página del visor PDF: minería de datos y aprendizaje automático (pp. 34-35), roles de gobernanza (pp. 41 y 44), políticas éticas de IA y auditoría continua (pp. 43-44), trazabilidad y linaje (p. 46), calidad y modelos (pp. 55, 57 y 65), técnicas avanzadas de adquisición (pp. 71-79; Figura 16, p. 72; Tabla 7, p. 73), técnicas avanzadas de gestión (pp. 79-83; Tabla 8, p. 81), tendencias emergentes en gobernanza (pp. 83-85; Figura 18, p. 84; Tabla 9, p. 85), estudios de caso (pp. 85-90) y glosario (p. 92).

Universidad Santo Tomás. (s. f.). *Acción Formativa 2: Temas avanzados en la adquisición, gestión y gobernanza de datos* (pp. 2-4). Aula virtual.

Universidad Santo Tomás. (s. f.). *Actividad 2.1: Calidad, integración y gobernanza de datos en un entorno distribuido* (descripción de la actividad, pp. 2-8). Aula virtual.

Universidad Santo Tomás. (s. f.). *Ruta de aprendizaje general: Adquisición, Gestión y Gobernanza de Datos* (pp. 3-4 y 7-11). Aula virtual.

### Lecturas de la Acción Formativa 2

- Abraham, R., Schneider, J. y vom Brocke, J. (2019). Data governance: A conceptual framework, structured review, and research agenda. *International Journal of Information Management, 49*, 424-438.
- Janssen, M., Brous, P., Estevez, E., Barbosa, L. S. y Janowski, T. (2020). Data governance: Organizing data for trustworthy Artificial Intelligence. *Government Information Quarterly, 37*(3), 101493.
- Paparova, D., Aanestad, M., Vassilakopoulou, P. y Bahus, M. K. (2023). Data governance spaces: The case of a national digital service for personal health data. *Information and Organization, 33*(1), 100451.
- Tonnarelli, M., Kumara, I., Driessen, S., Tamburri, D. A., van den Heuvel, W.-J. y Oor, P. (2025). Data catalog tools: A systematic multivocal literature review. *Journal of Systems and Software, 230*, 112584.

### Referencias externas (profundización)

- Breck, E., Cai, S., Nielsen, E., Salib, M. y Sculley, D. (2017). The ML test score: A rubric for ML production readiness and technical debt reduction. *IEEE International Conference on Big Data*, 1123-1132.
- Chandola, V., Banerjee, A. y Kumar, V. (2009). Anomaly detection: A survey. *ACM Computing Surveys, 41*(3), 15.
- Gama, J., Žliobaitė, I., Bifet, A., Pechenizkiy, M. y Bouchachia, A. (2014). A survey on concept drift adaptation. *ACM Computing Surveys, 46*(4), 44.
- Haber, S. y Stornetta, W. S. (1991). How to time-stamp a digital document. *Journal of Cryptology, 3*(2), 99-111.
- Kaufman, S., Rosset, S., Perlich, C. y Stitelman, O. (2012). Leakage in data mining: Formulation, detection, and avoidance. *ACM Transactions on Knowledge Discovery from Data, 6*(4), 15.
- Liu, F. T., Ting, K. M. y Zhou, Z.-H. (2008). Isolation forest. *Eighth IEEE International Conference on Data Mining*, 413-422.
- Mehrabi, N., Morstatter, F., Saxena, N., Lerman, K. y Galstyan, A. (2021). A survey on bias and fairness in machine learning. *ACM Computing Surveys, 54*(6), 115.
- Nakamoto, S. (2008). *Bitcoin: A peer-to-peer electronic cash system*.
- Narayanan, A., Bonneau, J., Felten, E., Miller, A. y Goldfeder, S. (2016). *Bitcoin and cryptocurrency technologies*. Princeton University Press.
- National Institute of Standards and Technology. (2015). *Secure Hash Standard (SHS)* (FIPS PUB 180-4).
- Northcutt, C., Jiang, L. y Chuang, I. (2021). Confident learning: Estimating uncertainty in dataset labels. *Journal of Artificial Intelligence Research, 70*, 1373-1411.
- Rabanser, S., Günnemann, S. y Lipton, Z. (2019). Failing loudly: An empirical study of methods for detecting dataset shift. *Advances in Neural Information Processing Systems, 32*.
- Sambasivan, N., Kapania, S., Highfill, H., Akrong, D., Paritosh, P. y Aroyo, L. M. (2021). «Everyone wants to do the model work, not the data work»: Data cascades in high-stakes AI. *CHI '21*.
- Sculley, D., et al. (2015). Hidden technical debt in machine learning systems. *Advances in Neural Information Processing Systems, 28*.
- Siddiqi, N. (2006). *Credit risk scorecards: Developing and implementing intelligent credit scoring*. Wiley.
- Documentación oficial de Python (`hashlib`, `json`) y de scikit-learn (`Pipeline`, `LogisticRegression`, `IsolationForest`, métricas de clasificación).

### Recursos de la clase

- Notebook de calidad para ML, anomalías y trazabilidad, y página de recursos de la Clase 05 (diapositiva 23).
- Simulaciones de las diapositivas 3, 5, 8, 11, 14 y 16, con los mismos datos y el mismo cálculo de referencia que esta guía.

### Límites de la guía

Los ejemplos, los datos sintéticos, los experimentos, las ventanas de monitoreo, la cadena de evidencias, el caso integrador, los umbrales y la distinción entre anomalía y error son desarrollos didácticos propios; no reproducen texto institucional ni son requisitos de la actividad. Las secciones rotuladas como profundización (errores de etiquetado y fuga, Isolation Forest, z-score e IQR, data drift y concept drift, PSI y KS, hashes, firmas y consenso) no forman parte de la rúbrica. Las simulaciones y los resultados de modelos son precalculados, ilustrativos y limitados a los datos sintéticos declarados: no afirman cifras universales ni el rendimiento de un modelo real. Los umbrales de PSI y de caída de F1 son convenciones de la clase, no normas. Una cadena local de hashes no es una blockchain distribuida, y un hash no prueba la veracidad de un dato. Esta guía no sustituye las instrucciones oficiales de la Actividad 2.1.
