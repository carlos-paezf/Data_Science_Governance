# Revisión académica independiente: Clase 01

Revisor independiente. Fecha: 2026-12-10. Veredicto global frente a QG-06: **NO CUMPLE** mientras ACA-01 y ACA-02 (ALTO) sigan abiertos. No hay hallazgos CRÍTICO.

## 1. Alcance y método

Material revisado: `clases/01/ampliaciones.js` (24 ampliaciones, leídas completas), `conocimiento.js` (52 conceptos, leídos todos, incluidos los 13 de procesamiento), `preguntas.js` (40 preguntas, con opciones, retroalimentación y código), `temas.js`. Contraste con `guia-repaso.md`, `presentacion.html`, `simulaciones.js`, `curso.js` y `contratos.md` §2.3.

Método:
1. Los datos se cargaron en Node mediante `AcademicRegistry` y se volcaron a texto para leerlos por completo.
2. Se ejecutaron en Python 3.13 y pandas 2.3.3 los 17 bloques de código Python con salida declarada (el bloque con `requests` no se ejecutó). Resultado: **todas las salidas coinciden**, salvo un falso negativo del arnés en `tipos` (verificado a mano: `1 1` y `['abc']`).
3. Se recalcularon a mano o con script:
   - la fórmula de espera `min(12, ceil(k/B)·B) − k`, contra `simulaciones.js` (B = 2, 3, 4, 5, 6: 0,5 / 1,0 / 1,5 / 1,75 / 2,5);
   - la cola λ=10, μ=6 y su recuperación;
   - `describe()`, cuartiles e IQR (81,25 / 86,25 / 5 / 73,75 / 93,75);
   - media con 500 (166) y sin duplicado (81,67);
   - `explode` (70 → 140);
   - ventanas por evento y por recepción;
   - idempotencia (150 frente a 250);
   - tasas SQL (30 %, 10 %, 14 %);
   - la latencia descompuesta (4,0 s y 1,0 s).
   Todos son correctos.
4. Se verificaron las etiquetas de la simulación (carriles Por llegar / En espera / Publicados, botones, 1×/2×, tamaños 2/4/6, métrica «Espera media batch» con un decimal) y las fechas de las clases (`curso.js`, diapositiva 3).
5. Detección de duplicados: no hay oraciones idénticas entre ampliaciones. El máximo de 9-gramas compartidos entre dos diapositivas es 4, así que no hay párrafos genéricos reutilizados. Sí hay un esqueleto repetido (ACA-28).
6. Cruces automáticos concepto↔ampliación↔pregunta (ids, relaciones, diapositivas, conceptos sin pregunta), posición de la clave (10/10/10/10) y sesgo de longitud (la correcta es la más larga en 8 de 40; sin sesgo).
7. `node tests/support/validate-content.mjs`: ok (52/24/40). El validador solo comprueba formato; esta revisión evalúa contenido.

Criterio de veredicto por diapositiva: NO CUMPLE si hay un ALTO abierto en esa diapositiva; CUMPLE CON OBSERVACIONES si hay MEDIO o BAJO; CUMPLE si no hay hallazgos.

## 2. Tabla por diapositiva

| # | slideId | Veredicto | Profundidad | Exactitud | Observaciones |
|---|---|---|---|---|---|
| 01 | introduccion | CUMPLE CON OBSERVACIONES | Media (introductoria) | Sin errores | Referencias solo internas (ACA-14). Sin pregunta en el banco (ACA-12). |
| 02 | problema-requisitos | CUMPLE CON OBSERVACIONES | Alta (corte, ventana, fuga con tabla de fechas) | Sin errores | «Fuga temporal» usada como sinónimo de data leakage (ACA-26). Sin referencia externa (ACA-14). |
| 03 | ruta-aprendizaje (admin.) | **NO CUMPLE** | n/a | Afirmaciones no respaldadas | ACA-01 (ALTO). No fuerza apartados, correcto. |
| 04 | dato-evidencia | CUMPLE CON OBSERVACIONES | Media-alta | Imprecisión menor | «cliente C02 pagó 85 USD» (cargo ≠ pago, ACA-20). Sin fuente externa para la cadena dato–información–conocimiento (ACA-14). |
| 05 | ciclo-vida | CUMPLE CON OBSERVACIONES | Media | Sin errores | Localizador DAMA-DMBOK inexistente (ACA-14). |
| 06 | adquisicion | **NO CUMPLE** | Alta (contrato con 8 componentes, fechas, evidencias) | Pregunta de repaso incoherente | ACA-02 (ALTO). Ejemplo de contrato con SLA contradictorio (ACA-19). |
| 07 | fuentes | CUMPLE CON OBSERVACIONES | Media-alta | Sin errores | Equipara trazabilidad y linaje (ACA-16). Sin pregunta en el banco (ACA-12). |
| 08 | formatos | CUMPLE | Alta (código `explode` verificado: 70 → 140) | Correcta | La trampa de granularidad no tiene pregunta en el banco (ACA-12). |
| 09 | mecanismos | CUMPLE CON OBSERVACIONES | Muy alta (CSV, SQL, API paginada, eventos, incremental, upsert) | Correcta; código y salidas verificados | «Marca de agua» con dos sentidos (ACA-09). Límites no dichos de la extracción incremental y del upsert (ACA-25). 1.837 palabras (ACA-28). |
| 10 | calidad | CUMPLE CON OBSERVACIONES | Alta | Clasificación conceptual discutible | Mezcla dimensión y tipo de control (ACA-05). La dimensión «oportunidad» no está desarrollada (ACA-11). |
| 11 | batch-streaming | CUMPLE CON OBSERVACIONES | Muy alta | Cálculos correctos; una afirmación dudosa | Cubre todo el mandato: acotado/no acotado, disparadores, acumulación, latencia (con descomposición), throughput, lag, microbatch, estado, ventanas, marca de agua, checkpoint, semánticas de entrega, idempotencia, criterios, limitaciones y aplicaciones. Observaciones: «estado reducido» y frontera batch/microbatch (ACA-06); 2.100 palabras (ACA-28). |
| 12 | simulacion-procesamiento | CUMPLE | Muy alta | Correcta, coincide con el código de la página | Interpretación, límites y verificación con B = 3 y B = 5 excelentes. Su concepto asociado `latencia` sí presenta la discrepancia ACA-07. |
| 13 | almacenamiento | CUMPLE CON OBSERVACIONES | Alta | Correcta (SQL PostgreSQL válido) | No desarrolla particionado ni el cálculo del 25 %, que sí figuran en objetivos y concepto (ACA-11). |
| 14 | consulta-prediccion | CUMPLE CON OBSERVACIONES | Alta | Correcta (30 %, 10 %, 14 %; división temporal 4/2) | Cifras ilustrativas inconsistentes con otras piezas (ACA-21). «Fuga temporal» (ACA-26). Solo 1 pregunta en el banco. |
| 15 | descanso (admin.) | CUMPLE | n/a | Correcta (80 + 10 = 90 min) | No fuerza apartados. |
| 16 | caso-telco | CUMPLE | Alta | Correcta; no inventa estadísticas del CSV real | La documentación pública del dataset se cita como expectativa, no como hecho. |
| 17 | perfilamiento | CUMPLE | Alta | Correcta | Sin preguntas propias en el banco; las cubre el laboratorio. |
| 18 | carga-inspeccion | CUMPLE CON OBSERVACIONES | Alta | Salidas verificadas | `object` y `float64` valen para pandas 2.x; falta advertir la versión (ACA-22). |
| 19 | tipos | CUMPLE CON OBSERVACIONES | Alta | Correcta | Alusión a `TotalCharges` del CSV real, cercana a un hallazgo de la Actividad 1.1 (ACA-24). |
| 20 | laboratorio-perfilamiento | CUMPLE CON OBSERVACIONES | Alta (9 pasos con salida exacta) | Correcta | El criterio IQR y la marca de 70 como atípico no están en la ampliación, solo en el concepto (ACA-11). |
| 21 | actividad | CUMPLE | Media-alta | Correcta | No resuelve la Actividad 1.1 ni reproduce su rúbrica. |
| 22 | sintesis | CUMPLE CON OBSERVACIONES | Media-alta | Correcta | La definición de validez («tipo, rango, formato») refuerza la ambigüedad de ACA-05. |
| 23 | recursos (admin.) | CUMPLE | n/a | Correcta | No fuerza apartados. |
| 24 | capacidad-cola | CUMPLE CON OBSERVACIONES | Alta | Cálculos correctos (cola, invariante, M/M/1) | Encabezado «ρ ≥ 1 implica cola creciente» contradice el caso ρ = 1 que se explica a continuación (ACA-18). |

## 3. Hallazgos

### CRÍTICO

Ninguno.

### ALTO

**ACA-01 · ALTO · `ampliaciones.js`, slideId `ruta-aprendizaje`, líneas 104–105**
- Evidencia: la ampliación dice que la Actividad 2.1 «amplía el trabajo hacia calidad, integración y análisis en un entorno distribuido». Ninguna fuente lo respalda: la guía §01–03 solo da fecha y peso, y `curso.js` y la diapositiva 3 tampoco. También dice que la Actividad 1.1 «evalúa la preparación y el diagnóstico inicial de un conjunto de datos». Eso contradice la guía §21 y la ampliación `actividad`, donde la actividad tiene cuatro componentes: carga y profiling, limpieza, consultas y gobernanza. Es información falsa o no verificable sobre entregables calificables.
- Corrección: dejar solo lo verificable. Por ejemplo: «Actividad 1.1 (27 dic. 2026, 40 %): carpeta "Del dato crudo al dato gobernado"; esta clase prepara el componente de carga y perfilamiento; la clase 02 aborda el resto». «Actividad 2.1 (19 ene. 2027, 50 %): consultar descripción y rúbrica oficiales en el aula». Eliminar «entorno distribuido».

**ACA-02 · ALTO · `ampliaciones.js`, slideId `adquisicion`, repaso, pregunta 1 (línea 251)**
- Evidencia: el enunciado dice que la extracción «filtra por fecha de registro del día 3» y «descarta una venta ocurrida el día 1 que se registró el día 3». Eso es lógicamente imposible: una venta registrada el día 3 entraría con ese filtro. Invierte la lección de la propia diapositiva y de la guía §06, que dice que la venta queda fuera de una extracción que solo filtra por fecha de venta del día 3. La pregunta evalúa justo la distinción ocurrencia/registro y su premisa la confunde. Además, «de otro lote» no tiene función.
- Corrección: «Una extracción diaria selecciona las ventas cuya fecha de ocurrencia es el día 3. Una venta ocurrida el día 1 se registra en el sistema el día 3 y no aparece en la extracción del día 1 ni en la del día 3. ¿Qué decisión de adquisición faltó?». Mantener la respuesta (criterio temporal en el contrato, ventana de reingesta, conteos). Alternativa: filtrar por registro y comparar con un indicador por ocurrencia.

### MEDIO

**ACA-03 · MEDIO · `preguntas.js` `acq-03` (línea 176); `conocimiento.js` `data-contract` y `validacion-esquema`**
- Evidencia: la retroalimentación dice que «solo un contrato versionado, con regla asociada, permite detectar el cambio» de USD a COP. Un cambio silencioso del proveedor no viola una unidad declarada si nadie la comprueba. Lo que lo detecta es un control semántico, como rango, distribución o deriva (el COP es aproximadamente 4.000 veces más grande), más el compromiso de versionar. Un contrato no es un control. Los conceptos repiten «sí permite impedir».
- Corrección: reformular el enunciado y la clave como «contrato con unidad y versión **más** una regla de plausibilidad (rango/distribución) que bloquee entregas anómalas». Quitar «solo» de la retroalimentación.

**ACA-04 · MEDIO · `preguntas.js` `profile-04`, opción [1] (línea 958)**
- Evidencia: la retroalimentación dice «C02 aporta dos de ellos con el mismo valor». De los cuatro valores convertibles (70, 85, 85, 90), C02 aporta **tres** (85, 85 y 90); dos de ellos son iguales.
- Corrección: «C02 aporta tres de los cuatro valores (85, 85 y 90), de modo que `count` no cuenta clientes».

**ACA-05 · MEDIO · `ampliaciones.js` `calidad`, tabla de reglas (líneas 505–506); `sintesis` repaso 3; `preguntas.js` `quality-02` y `quality-03`**
- Evidencia: la tabla etiqueta «Rango» y «Unicidad de clave» como «Técnica (validez/unicidad)». La guía §10 define lo técnico como legibilidad, columnas, tipos y obligatorios, y lo semántico como coherencia con el dominio. Su tabla dice que validez responde «¿respeta el dominio?» (ejemplo «antigüedad no negativa»). Se mezclan dos ejes ortogonales: dimensión de calidad y tipo de control. `sintesis` define validez como «tipo, rango, formato». Un estudiante no puede responder si «antigüedad ≥ 0» es técnica o semántica.
- Corrección: separar dos columnas, «Dimensión» y «Tipo de control (técnico/semántico)». Reclasificar rango y unicidad como reglas de dominio o de negocio, o declarar explícitamente que se tratan como técnicas simples. Alinear `sintesis` y `quality-03` con esa convención.

**ACA-06 · MEDIO · `ampliaciones.js` `batch-streaming`, línea 620 y ejemplo del tablero (línea 630); `conocimiento.js` `microbatch`**
- Evidencia:
  - La tabla afirma que el microbatch tiene «estado reducido» y el ejemplo dice «no exige estado fino». En los motores de microbatch el estado de ventanas y deduplicación es el mismo que en streaming por evento; lo que cambia es la granularidad de ejecución y de confirmación.
  - No existe criterio para pasar de lote a microbatch. El concepto usa «lotes de 2» de la simulación como microbatch, mientras la diapositiva los llama Batch.
  - Se clasifica como microbatch un refresco de tablero cada 5 minutos, que no se distingue de un batch frecuente programado.
- Corrección: definir microbatch como la ejecución de un motor de flujo por intervalos o tamaños pequeños sobre una fuente no acotada, con offsets y estado persistentes. Eliminar «estado reducido». Aclarar que en la simulación la etiqueta Batch designa la política de acumulación, no una frontera de producto. Añadir una referencia (por ejemplo Zaharia et al., «Discretized Streams», SOSP 2013).

**ACA-07 · MEDIO · `conocimiento.js` `latencia` (línea 363, ejemplo) frente a `ampliaciones.js` `batch-streaming` y `simulacion-procesamiento`; `preguntas.js` `stream-03`**
- Evidencia: el concepto afirma que «el primer evento tuvo latencia de 3 s y el cuarto de 0 s». Las ampliaciones advierten, como error frecuente, que no se debe tomar esa espera por latencia total (latencia ≥ 3 s más transporte, cómputo y entrega). `stream-03` usa `concept: latencia` para una pregunta de espera de acumulación.
- Corrección: en el concepto escribir «espera de acumulación de 3 s y 0 s (componente de la latencia, no la latencia total)». Re-asociar `stream-03` a `batch`, `microbatch` o un concepto nuevo de espera de acumulación.

**ACA-08 · MEDIO · `conocimiento.js` (catálogo)**
- Evidencia: el mandato exige conjuntos acotados frente a no acotados, disparadores y recuperación ante fallos. Las ampliaciones los cubren, pero:
  - `batch` y `streaming` no los mencionan en su definición;
  - no existen conceptos para disparador (trigger), marca de agua (watermark, definido en el glosario de la guía), checkpoint/recuperación ni evento tardío;
  - `gestion-estado` menciona la recuperación sin nombrar el checkpoint.
  El glosario y la biblioteca, que consumen solo el catálogo, no ofrecen esas ideas.
- Corrección: añadir `conjunto-acotado-no-acotado` (o ampliar las definiciones), `disparador`, `watermark`, `checkpoint-recuperacion` y `evento-tardio`, con relaciones recíprocas con `ventana-temporal`, `tiempo-evento`, `gestion-estado` y `semantica-entrega`.

**ACA-09 · MEDIO · `ampliaciones.js` `mecanismos` (línea 458) frente a `batch-streaming`**
- Evidencia: «marca de agua (watermark de extracción)» designa el último valor leído en extracción incremental. En `batch-streaming` y en el glosario de la guía, «marca de agua» es la frontera de progreso del tiempo de evento. La guía no usa «marca de agua» para la extracción incremental, solo «marca temporal».
- Corrección: llamar a lo primero «marca de avance» o «cursor de extracción», o «high-water mark» con aclaración, y reservar «watermark» para streaming.

**ACA-10 · MEDIO · `conocimiento.js` `duplicados` (línea 547)**
- Evidencia: define duplicado de clave como «repiten el identificador **con otros valores distintos**». Pero `duplicated(subset=["customerID"])` da 2, porque cuenta la fila 3 (idéntica) y la 6. Por la definición solo la fila 6 sería duplicado de clave. Contradice su propio ejemplo y la tabla del laboratorio.
- Corrección: «Duplicado de clave: repite el identificador (con los mismos o distintos valores en las demás columnas); un duplicado exacto es el caso en que coinciden todas».

**ACA-11 · MEDIO · `ampliaciones.js`: `laboratorio-perfilamiento`, `almacenamiento` y `calidad`**
- Evidencia: tres objetivos de `temas.js` no tienen sustento en la ampliación correspondiente, aunque sí en los conceptos.
  - IQR (objetivo de `profile`): `laboratorio-perfilamiento` da los cuartiles pero no calcula el IQR ni muestra que 70 queda marcado (límites 73,75/93,75). Solo `estadistica-descriptiva` lo hace.
  - Columnar o particionado (objetivo de `store`): `almacenamiento` no incluye el ejemplo de cuatro archivos trimestrales, que lee aproximadamente el 25 %.
  - Dimensiones de calidad con pregunta y control (objetivo de `quality`): la ampliación `calidad` no tiene la tabla de las seis dimensiones; «oportunidad» solo aparece indirectamente en el SLA de `adquisicion`.
- Corrección: añadir el bloque IQR (código y salida verificados en esta revisión), un párrafo con tabla de partición y la tabla de las seis dimensiones, o retirar los objetivos.

**ACA-12 · MEDIO · `preguntas.js` (cobertura)**
- Evidencia: se cumple ≥2 preguntas por tema sustantivo (fund 4, acq 4, src 4, quality 3, stream 8, store 4, case 2, profile 7, activity 2, close 2). Pero:
  - Sin pregunta alguna: `introduccion`, `fuentes`, `perfilamiento`, `ruta-aprendizaje`, `descanso` y `recursos`.
  - Objetivos de `temas.js` sin pregunta:
    - clasificar estructurado/semi/no estructurado;
    - la trampa de aplanar JSON (`formatos` tiene solo `src-04`, que trata de CSV);
    - evidencias mínimas de una extracción;
    - las seis dimensiones;
    - columnar/particionado;
    - IQR;
    - `Churn` como objetivo (case-01 y case-02 no lo tocan);
    - ventanas deslizante/sesión, marca de agua, estado y recuperación, contrapresión y ρ.
  - 18 de 52 conceptos no tienen pregunta, entre ellos `backpressure`, `ventana-temporal`, `semantica-entrega`, `gestion-estado`, `evento` y `api`.
- Corrección: añadir al menos 8 preguntas:
  - aplanar JSON (suma 140);
  - clasificación de formatos;
  - IQR sobre la muestra;
  - partición del 25 %;
  - marca de agua con retraso permitido de 1 s;
  - at-least-once y checkpoint;
  - contrapresión y buffer;
  - `Churn` como objetivo.

**ACA-13 · MEDIO · `temas.js`, `stream`**
- Evidencia: sus 4 objetivos cubren cálculo de espera, métricas, tasas y evento tardío. Faltan objetivos sobre estado y ventanas (tipos), recuperación y semánticas de entrega con idempotencia, y criterios de selección batch/streaming/microbatch, que es el núcleo del mandato.
- Corrección: añadir dos objetivos evaluables. Por ejemplo: «justificar batch, streaming o microbatch según tolerancia de espera, duplicados y complejidad» y «explicar cómo checkpoint e idempotencia evitan efectos duplicados tras un fallo».

**ACA-14 · MEDIO · referencias (`ampliaciones.js` y `conocimiento.js`)**
- Evidencia: no se detectaron fuentes inventadas. RFC 8259 y RFC 9110, Kleppmann, Akidau et al., Kimball y Ross, Reis y Housley, la documentación de pandas y Kaggle son reales. Pero:
  - `ciclo-vida` cita «DAMA-DMBOK, capítulo sobre gestión del ciclo de vida de los datos». DMBOK2 no tiene un capítulo así; el ciclo se trata en el capítulo 1 y se relaciona con el 6 (Data Storage and Operations).
  - `fuentes` cita Kleppmann «capítulos sobre sistemas de registro y datos derivados», que no son capítulos nombrados.
  - 4 ampliaciones solo citan la guía: `introduccion`, `problema-requisitos`, `dato-evidencia` y `adquisicion`.
  - 22 de 52 conceptos solo citan la guía.
  - Los demás ejemplares carecen de edición o año (DMBOK, Kleppmann, Akidau).
- Corrección: ajustar el localizador del DMBOK (por ejemplo «DAMA-DMBOK2 (2017), cap. 1 y cap. 6») o eliminarlo, y concretar o retirar el de Kleppmann. Añadir bibliografía real a las ampliaciones débiles: fuga de datos (Kaufman et al., «Leakage in Data Mining», 2012), contratos de datos, ISO/IEC 25012 para dimensiones de calidad. Homogeneizar autor, año y edición en todas las referencias.

**ACA-15 · MEDIO · `preguntas.js` `src-04` (línea 329)**
- Evidencia: la clave «Imprime `123 00123`» supone que **todos** los valores de `cod` son numéricos. El enunciado solo dice que la primera fila vale `00123`. Con un valor no numérico en otra fila pandas infiere `object` y `a["cod"][0]` imprimiría `00123`. La premisa es ambigua.
- Corrección: añadir «todas las filas de `cod` contienen solo dígitos» y fijar «pandas 2.x o 3.x».

**ACA-16 · MEDIO · `ampliaciones.js` `fuentes`, callout (línea 288)**
- Evidencia: dice «La trazabilidad (linaje) permite reconocer esa dependencia», equiparando términos que `conocimiento.js` distingue deliberadamente (`trazabilidad` es el registro de evidencias; `linaje` es el mapa de dependencias).
- Corrección: «El linaje (mapa de dependencias) y la trazabilidad (registro de la extracción) permiten reconocer esa dependencia».

### BAJO

**ACA-17 · BAJO · `conocimiento.js` `cardinalidad`.** Dice que una cardinalidad igual al número de filas «solo sugiere» que cada identificador aparece una vez. Como `nunique` excluye nulos, esa igualdad **implica** que no hay repetidos. La imprecisión está en «solo sugiere». Corrección: «con cardinalidad = n filas (sin nulos) los valores son únicos; con cardinalidad menor hay repetidos».

**ACA-18 · BAJO · `ampliaciones.js` `capacidad-cola`, línea 1411.** El encabezado «ρ ≥ 1 implica cola creciente» se contradice dos líneas después («con ρ = 1 el modelo determinista no crece»). Corrección: «ρ ≥ 1 implica que la cola nunca disminuye, y crece si ρ > 1».

**ACA-19 · BAJO · `ampliaciones.js` `adquisicion` (línea 230) y `conocimiento.js` `data-contract`.**
- El ejemplo de contrato fija entrega «en 3 días hábiles tras el cierre» y a la vez un SLA de frescura de 72 horas. Con fines de semana eso se incumple.
- El ejemplo de `data-contract` usa una fila por factura con `MonthlyCharges`, mientras la ampliación usa un cliente por corte mensual.
- Corrección: alinear ambos ejemplos (por ejemplo 5 días naturales y una fila por cliente y corte).

**ACA-20 · BAJO · `ampliaciones.js` `dato-evidencia`, línea 127.** «cliente C02 pagó 85 USD» confunde cargo mensual (`MonthlyCharges`) con pago. Corrección: «cliente C02 tiene un cargo mensual de 85 USD».

**ACA-21 · BAJO · `preguntas.js` (diseño de distractores y cifras).**
- Distractores con absolutos delatadores en 14 opciones incorrectas, frente a 4 correctas. `stream-08` [2] y [3] usan «siempre»; `src-04` [1] y `quality-01` [1] también.
- `store-01` (básica) se resuelve por el vocabulario del enunciado («garantías transaccionales»).
- `store-04` invierte el patrón del dominio (anual 30 % frente a mensual 15 %), mientras la ampliación `consulta-prediccion` usa mensual 30 % y anual 10 %, y `evidencia` usa 40 %. Las cifras son ilustrativas pero crean confusión.
- Corrección: neutralizar los absolutos o ponerlos también en alguna opción correcta. Usar en `store-04` el mismo patrón que la ampliación.

**ACA-22 · BAJO · `ampliaciones.js` `carga-inspeccion` y `tipos`; `preguntas.js` `profile-03`.** Las salidas con `object` y `float64` son de pandas 2.x (verificadas con 2.3.3). `profile-03` ya dice «2.x»; las ampliaciones no. En versiones con tipo `str` por defecto (según las notas de versión de pandas 3, a verificar) `customerID` y `Churn` pueden mostrarse como `str`. Añadir nota de versión.

**ACA-23 · BAJO · mapeo concepto↔diapositiva.** 10 diapositivas listadas en `concept.slides` no figuran en la lista `concepts` de la ampliación, y 58 conceptos declarados por ampliaciones no listan esa diapositiva en `concept.slides`. Ejemplos: `dato` en `introduccion`; `olap` figura en `consulta-prediccion` pero esa ampliación no lo trata. Efecto: biblioteca y enlaces «Ver diapositiva» incompletos. Corrección: generar una lista a partir de la otra con un chequeo en el validador.

**ACA-24 · BAJO · `ampliaciones.js` `tipos`, línea 1133.** «Si la columna TotalCharges está presente en el archivo real, debe revisarse igual» orienta hacia un hallazgo conocido del CSV de la Actividad 1.1. Es condicional y no resuelve nada, pero roza «sin soluciones de la actividad». Corrección: generalizar («cualquier columna numérica como cargos acumulados») o retirar el nombre.

**ACA-25 · BAJO · `ampliaciones.js` `mecanismos`.**
- Extracción incremental: el cursor `(actualizado_en, id)` no cubre transacciones que confirman tarde con marca anterior; falta decirlo.
- UPSERT: reaplicar una página antigua puede pisar una versión más nueva; añadir `WHERE EXCLUDED.actualizado_en >= pagos_dw.actualizado_en`.

**ACA-26 · BAJO · `ampliaciones.js` `consulta-prediccion` y `conocimiento.js` `fuga-informacion`.** «Fuga temporal (data leakage)» presenta como sinónimos términos de distinto alcance: la fuga de objetivo y la contaminación entre entrenamiento y prueba. El concepto no menciona la división aleatoria de series temporales, que la ampliación y `Q3` sí tratan. Corrección: usar «fuga de información» y distinguir ambos mecanismos.

**ACA-27 · BAJO · `conocimiento.js` (taxonomía).** `api`, `consulta-sql`, `paginacion` y `evento` tienen `topic: src` pero `category: Adquisición`. `csv` y `json` tienen `category: Fuentes y formatos`. `fuga-informacion` tiene `topic: acq` y sus diapositivas son `problema-requisitos` y `caso-telco`. Homogeneizar categoría y tema.

**ACA-28 · BAJO · estructura y longitud.** `mecanismos` (1.837 palabras), `batch-streaming` (2.100) y `simulacion-procesamiento` (1.514) son muy densas para estudio en una sola pantalla. Hay 14 apariciones de «Ventaja» y 11 de «Limitación», una plantilla repetida, aunque con contenido específico. Valorar dividir con subtítulos y colapsables, y variar la estructura en las diapositivas de contenido corto.

## 4. Resumen de preguntas (40)

Cobertura por tema (todos ≥2): fund 4, acq 4, src 4, quality 3, stream 8, store 4, case 2, profile 7, activity 2, close 2. Los temas pausa y resources son administrativos y no tienen preguntas.

Dificultad: 13 básicas, 18 intermedias, 9 avanzadas. Tipos: 9 conceptuales, 8 aplicación, 7 código, 7 resultados, 6 caso, 3 arquitectura.

Calidad formal:
- Todas tienen justificación y retroalimentación por opción, y `concept` y `slide` existentes.
- La clave está repartida 10/10/10/10.
- La correcta es la opción más larga solo en 8 de 40, y supera la longitud media de las demás en 11 de 40. No hay sesgo de longitud.
- `acq-01` tiene 3 opciones (admisible).
- Las claves numéricas se verificaron (`stream-02` 20; `stream-03` 1,5; `stream-04` 20 pendientes y 8/s; `stream-06` 3 y 2; `store-04` 30 % y 15 %; `profile-05` 25 %; `profile-02` 1 y 2). Todas son correctas.
- Ninguna resuelve la Actividad 1.1; `activity-01` y `activity-02` orientan solo el método.

Problemas por id:
- ACA-03: `acq-03`.
- ACA-04: `profile-04`.
- ACA-07: `stream-03` (concepto asociado).
- ACA-15: `src-04`.
- ACA-21: `stream-08`, `src-04`, `quality-01`, `store-01`, `store-04`.
- ACA-12: huecos de cobertura.

## 5. Resumen de conceptos (52, todos revisados)

- Las definiciones y ejemplos numéricos son consistentes con la guía (dato, información, conocimiento, evidencia, metadatos, ciclo de vida, contrato, requerimiento, API, evento, semánticas de entrega, OLTP/OLAP, columnar, profiling). Las cifras de `batch`, `microbatch`, `throughput`, `lag`, `estadistica-descriptiva`, `valores-faltantes` y `cardinalidad` se verificaron.
- Hallazgos de contenido: ACA-07 (`latencia`), ACA-08 (conceptos ausentes), ACA-10 (`duplicados`), ACA-17 (`cardinalidad`), ACA-19 (`data-contract`), ACA-26 (`fuga-informacion`).
- Relaciones: todas las listas `related` apuntan a ids existentes y son recíprocas. Faltan enlaces de `streaming` hacia `gestion-estado`, `semantica-entrega` y `tiempo-evento`, lo que se resolvería con ACA-08.
- No se detectó contenido ficticio de relleno: los ejemplos están rotulados «ilustrativo» o «ficticio».
- Cobertura: 18 conceptos sin pregunta (ACA-12); 22 con referencia solo a la guía (ACA-14); desajuste de mapeo con las diapositivas (ACA-23).
- Procesamiento (13 conceptos: `batch`, `streaming`, `microbatch`, `latencia`, `throughput`, `lag`, `backpressure`, `ventana-temporal`, `tiempo-evento`, `idempotencia`, `semantica-entrega`, `gestion-estado`; más `evento` en fuentes): correctos y consistentes con la ampliación 11, salvo ACA-06, ACA-07 y ACA-08.

## 6. Conteo por severidad

| Severidad | Cantidad | Ids |
|---|---|---|
| CRÍTICO | 0 | – |
| ALTO | 2 | ACA-01, ACA-02 |
| MEDIO | 14 | ACA-03 a ACA-16 |
| BAJO | 12 | ACA-17 a ACA-28 |

Condición de cierre de QG-06: corregir ACA-01 y ACA-02 y re-verificar. Se recomienda cerrar también ACA-03, ACA-04, ACA-05 y ACA-10 por ser errores o ambigüedades que afectan la corrección de una respuesta.

## 7. Estado de corrección

Actualizado tras la ronda de correcciones de contenido. Archivos tocados: `clases/01/ampliaciones.js` (A), `conocimiento.js` (C), `preguntas.js` (P) y `temas.js` (T). Estado final: 57 conceptos, 24 ampliaciones y 54 preguntas; `validate-content` y `test:unit` en verde.

| ACA | Estado | Detalle |
|---|---|---|
| ACA-01 | CORREGIDO PREVIAMENTE | Ampliación `ruta-aprendizaje`. |
| ACA-02 | CORREGIDO PREVIAMENTE | Ampliación `adquisicion`, repaso. |
| ACA-03 | CORREGIDO PREVIAMENTE | `acq-03`, `data-contract`, `validacion-esquema`. |
| ACA-04 | CORREGIDO PREVIAMENTE | `profile-04`. |
| ACA-05 | CORREGIDO PREVIAMENTE | Tabla de `calidad` con dimensión y tipo de control separados; `sintesis`, `quality-02` y `quality-03`. |
| ACA-06 | CORREGIDO | Celda «estado reducido»: previamente. Ahora, C `microbatch`: definición como ejecución por un motor de flujo sobre fuente no acotada con offsets y estado persistentes, criterio para pasar de lote a microbatch (batch frecuente frente a microbatch), aclaración de que «Batch» en la simulación es una política de acumulación, referencia Zaharia et al. (2013). A `batch-streaming`: definición, nuevo párrafo «Criterio para pasar de lote a microbatch», ejemplo del tablero (sin «no exige estado fino»; distingue batch frecuente de microbatch) y referencia. |
| ACA-07 | CORREGIDO PREVIAMENTE | `latencia` y `stream-03`. |
| ACA-08 | CORREGIDO | C: cinco conceptos nuevos (`conjunto-acotado-no-acotado`, `disparador`, `watermark`, `checkpoint-recuperacion`, `evento-tardio`) con el esquema existente y relaciones recíprocas. `batch` y `streaming` mencionan acotado/no acotado; `streaming` enlaza a `gestion-estado`, `semantica-entrega` y `tiempo-evento`; `microbatch`, `ventana-temporal`, `tiempo-evento`, `gestion-estado`, `semantica-entrega` e `idempotencia` enlazan a los nuevos. Se retiraron de `tiempo-evento` y `gestion-estado` los alias que pasaron a los conceptos nuevos. A `batch-streaming`: los cinco ids añadidos a `concepts`. |
| ACA-09 | CORREGIDO | A `mecanismos`: la referencia de la extracción incremental pasa a «cursor de extracción» (*high-water mark*), con aclaración de que no es la marca de agua del streaming; ajustada la pregunta de repaso. «Marca de agua» queda reservada para streaming. |
| ACA-10 | CORREGIDO PREVIAMENTE | `duplicados`. |
| ACA-11 | CORREGIDO | A `laboratorio-perfilamiento`: párrafo y bloque de código del criterio IQR (salida `81.25 86.25 5.0 / 73.75 93.75 / [70.0]`, verificada con pandas 2.3.3). A `almacenamiento`: sección «Particionado» con tabla (100 %, 25 %, aprox. 2,5 %) y sus límites. A `calidad`: tabla de las seis dimensiones con pregunta y control, incluida oportunidad. |
| ACA-12 | CORREGIDO | P: 14 preguntas nuevas al final (`fund-05`, `src-05`, `src-06`, `acq-05`, `acq-06`, `quality-04`, `store-05`, `profile-08`, `profile-09`, `stream-09`, `stream-10`, `stream-11`, `stream-12`, `case-03`). Cubren `introduccion`, `fuentes`, `perfilamiento`, clasificación de formatos, aplanar JSON (140), evidencias mínimas, seis dimensiones, particionado 25 %, IQR, marca de agua con retraso de 1 s, checkpoint, contrapresión, ventana de sesión y `Churn` como objetivo. Quedan sin pregunta `ruta-aprendizaje`, `descanso` y `recursos` (administrativas) y 14 conceptos. Posición de la clave 14/13/13/14; la correcta es la más larga en 3 de 54. |
| ACA-13 | CORREGIDO | T `stream`: tres objetivos nuevos (ventanas y marca de agua; criterios batch/streaming/microbatch; checkpoint e idempotencia). |
| ACA-14 | CORREGIDO | Localizadores del DMBOK sustituidos por `DAMA-DMBOK2 (2017)` con capítulos (1 y 6 ciclo de vida; 13 calidad; 12 metadatos; 3 gobierno; 6 almacenamiento) en A y C. Kleppmann en `fuentes` pasa a la introducción de la Parte III. Se homogeneizaron autor, año y edición (Kleppmann 2017, Akidau 2018, Reis 2022, Kimball y Ross 2013, DAMA 2017). Añadidas Kaufman et al. (2012) en `problema-requisitos`, ISO/IEC 25012 en `calidad` y Zaharia et al. (2013). Los capítulos del DMBOK2 y del libro de Kleppmann se citan de memoria; conviene que el docente los contraste con su ejemplar. Quedan sin referencia externa `introduccion`, `dato-evidencia` y `adquisicion`, y los conceptos que solo citan la guía: NO CORREGIDO en esa parte por no inventar bibliografía. |
| ACA-15 | CORREGIDO | P `src-04`: el enunciado fija que todas las filas de `cod` contienen solo dígitos y la versión «pandas 2.x o 3.x». |
| ACA-16 | CORREGIDO | A `fuentes`: «El linaje (mapa de dependencias) y la trazabilidad (registro de la extracción)…». |
| ACA-17 | CORREGIDO | C `cardinalidad`: sin nulos, `nunique` igual al número de filas implica que no hay repetidos. |
| ACA-18 | CORREGIDO | A `capacidad-cola`: «ρ ≥ 1 implica que la cola nunca disminuye, y crece si ρ > 1». |
| ACA-19 | CORREGIDO | A `adquisicion`: entrega en 5 días naturales y frescura de 5 días naturales al recibir; C `data-contract`: una fila por cliente y corte mensual, 5 días naturales. |
| ACA-20 | CORREGIDO | A `dato-evidencia`: «cliente C02 tiene un cargo mensual de 85 USD». |
| ACA-21 | CORREGIDO | P: neutralizados los absolutos de `stream-08`, `src-04` y `quality-01`; `store-01` ya no se resuelve por el vocabulario del enunciado; `store-04` usa el patrón mensual 30 % frente a anual 10 % (60 de 200 y 90 de 900, para conservar la inversión conteo/tasa). No se redistribuyeron otros absolutos del banco. |
| ACA-22 | CORREGIDO | A `carga-inspeccion` y `tipos`: nota de versión (pandas 2.x; en 3.x el texto puede mostrarse como `str`). El comportamiento de pandas 3 se cita según las notas de versión y no se verificó localmente. |
| ACA-23 | NO CORREGIDO | Exige generar una lista a partir de la otra con un chequeo en el validador (`shared/` y `tests/`, fuera de los archivos permitidos). Los conceptos nuevos sí declaran `batch-streaming` en ambos lados. |
| ACA-24 | CORREGIDO | A `tipos`: se generaliza a «cualquier columna numérica de cargos acumulados o totales», sin nombrar `TotalCharges`. |
| ACA-25 | CORREGIDO | A `mecanismos`: límite de las transacciones que confirman tarde (mitigación con ventana de solape) y cláusula `WHERE EXCLUDED.actualizado_en >= pagos_dw.actualizado_en` en el UPSERT. |
| ACA-26 | CORREGIDO | A `consulta-prediccion`: «fuga de información», con fuga de objetivo y contaminación entre entrenamiento y prueba como mecanismos distintos; C `fuga-informacion`: ambos mecanismos y la división por tiempo en series temporales. |
| ACA-27 | CORREGIDO | C: `api`, `consulta-sql`, `paginacion` y `evento` pasan a la categoría «Fuentes y formatos»; `fuga-informacion` pasa a `topic: fund` y categoría «Fundamentos». Efecto: los filtros de biblioteca por categoría cambian; hay que revisar los conteos que usen las pruebas e2e. |
| ACA-28 | NO CORREGIDO | Reestructurar o dividir `mecanismos`, `batch-streaming` y `simulacion-procesamiento` es un cambio editorial de mayor alcance; además esta ronda añadió contenido a `batch-streaming`, que crece. |
