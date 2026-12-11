# Revisión independiente · Clase 02 «Transformación y gobernanza de datos»

Revisor: independiente (académico, funcional y adversarial). No se modificó ningún archivo del repositorio; scripts y evidencias en `tmp/c02/rev/`.

## 0. Evidencia ejecutada (no se confía en los autores)

| Comprobación | Resultado |
|---|---|
| `node tests/support/validate-content.mjs` | ok (02: 26 conceptos, 29 ampliaciones, 45 preguntas) |
| `npm run test:unit` | 5/5 archivos en verde |
| `python -m unittest tests/test_guide_pdf.py`, `tests/test_notebooks.py` | OK |
| `npx playwright test` (completo, Chrome) | 132/132 en verde (incluye Clase 01, `multiclass` y `file://`) |
| 26 bloques Python + 6 SQL de ampliaciones, ejecutados con Pandas 2.3.3 / SQLite | 32/32 reproducen la salida declarada (los bloques con `crudo`/`ajustado` se ejecutaron con el prefijo de la diapositiva que los define) |
| 31 bloques Python + 6 SQL de la guía, ejecutados en orden | 27 coinciden; 1 falla (hallazgo M8); 3 difieren solo en el formato de cabeceras/índice (B2); las cifras coinciden |
| Notebook (71 celdas), ejecutado celda a celda | 0 diferencias frente a las salidas guardadas |
| Laboratorio de la presentación (9 pasos) frente a recálculo independiente | filas, duplicados, nulos, inválidos, categorías y bitácora coinciden en cada paso |
| Consultas de la presentación: 23 combinaciones (select, 4 filtros, 6 orden, 3 grupos, 9 agregaciones) frente a Pandas | 23/23 iguales (tabla y orden); interpretaciones con numerador/denominador correctos |
| Desbordes en 29 diapositivas × 1280×720, 1366×768, 1920×1080, 390×844 | 0 desbordes, 0 errores de consola (salvo el 404 de favicon, B9) |
| Citas contrastadas con el texto de página de la fuente | 30 citas verificadas (ver §1); ninguna falsa |

Cifras de referencia recalculadas de forma independiente: 10 filas → 9; abandono 4/10 (40 %) → 3/9 (33,3 %); media `MonthlyCharges` 57,39 (9 válidos) → 57,83 (8 válidos); media `tenure` 12,1 → 15,25; Month-to-month 3/5 (60 %), One year 0/2, Two year 0/2; media mensual del grupo mes a mes 43,6625 (SQLite 43,663, Pandas 43,662; ya advertido por los autores); media de `TotalCharges` ≈ 991,44 sobre 7 válidos; `dropna()` completo 9 → 6 filas, 1/6 (16,7 %); `dropna(subset=[MonthlyCharges, TotalCharges])` 9 → 7, 1/7 (14,3 %). Todas coinciden entre presentación, ampliaciones, conceptos, preguntas, guía y notebook (excepto las discrepancias de método listadas abajo).

## 1. Fidelidad institucional

Verificadas contra `cv/*.txt` (texto por página): Libro p11, 13/26 (etiqueta ETL/ELT, por imagen según el análisis privado), 16, 21–22, 22–25, 24, 40–41, 41 («calidad y gobernanza no son iguales, pero deben trabajarse conjuntamente»; «roles (data owner, data steward)»), 43 (estándares, políticas), 44 (procedimientos; propietario = «responsable del uso estratégico del activo», administrador = «gestiona las operaciones»; ciclo), 45, 57, 58, 59 (ISO 8601, estandarización), 61–62, 65–66 (agregación y sesgo), 66 («documentadas y versionadas»), 67 (Figura 15, ISO), 68, 70 («inferencias arbitrarias», en contexto de datos maestros), 93–96; Ruta S1 p2 (40 %), p3 (≥5 consultas, 5–6 líneas, estándar/política/procedimiento/roles, «punto 8» inexistente, «Apartado Actuar»), p5–6 (25/30/25/20 y niveles); Ruta general p11 (40/50/10 y política de IA); AF1 p2 (foro, no califica).

- Owner/Steward coinciden con la fuente en lo esencial (propietario: uso estratégico; administrador: operaciones). Excesos: ver M5.
- Custodian, RACI, ELT, imputación: rotulados «Ampliación de literatura externa» en los conceptos, ampliaciones, preguntas, guía, recursos, notebook y diapositivas 6, 7, 22, 23. Barrido automático por proximidad: no hay mención sin rótulo salvo los casos B5 (zona intermedia) y la etiqueta de la diapositiva 6 (el rótulo está en el cuerpo).
- Pesos 40 %, 25/30/25/20, ≥5 consultas, 5–6 líneas: coinciden con S1/RG. La fecha 27-dic **no está** en S1 ni RG (solo en `curso.js`): M1.
- Copia de texto institucional: n-gramas de 7 palabras contra las 8 fuentes; la coincidencia más larga es de 12 palabras (frase de AF1) y de 10 palabras (definición de glosario p93 de limpieza), ambas citadas. Sin copia extensa.
- Sin anticipos de Clases 3–5 (búsqueda de ISO 25012, joins, federación, scraping, blockchain, esquema en estrella, clustering, virtualización: 0 ocurrencias; ISO 8000/11179 solo como mención de la Tabla 4 del libro). Matices en B13.

## 2. Veredicto por requisito

| RF | Veredicto | Síntesis |
|---|---|---|
| RF-C02-01 Presentación | CUMPLE | Negro, 16:9, sin desbordes en 4 resoluciones, código estilo editor con numeración, temporizadores (HUD 90:00 y por tema; descanso propio funcional), 29 diapositivas sin relleno ni botones decorativos. |
| RF-C02-02 Ampliaciones | CUMPLE CON OBSERVACIONES | 29 ampliaciones; 26 académicas con 4–9 bloques por sección, 700–1900 palabras, sin frases repetidas entre ampliaciones. Observaciones: M2, M8 (código dependiente de `crudo` de otra diapositiva), B1. |
| RF-C02-03 Simulación ETL vs ELT | CUMPLE CON OBSERVACIONES | Funciona (ejecutar/pausar/paso/atrás/reiniciar, parada al cambiar de diapositiva, clics rápidos), sin superioridad universal. Observaciones: M2, M3, M4, B5, B8. |
| RF-C02-04 Laboratorio | CUMPLE | Dataset sintético con todos los defectos pedidos, código sincronizado paso a paso, indicadores antes/después derivados de los datos, no elimina faltantes ni atípicos (C05, C07, C08 quedan NaN), solo el duplicado exacto. Falta `replace`/`fillna` literales (alternativas `map`/`loc`): B7. |
| RF-C02-05 Consultas | CUMPLE | 5 operaciones, Pandas y SQL, entrada/resultado/lectura, sin ejecución arbitraria (todo por `select`/casillas). Riesgo de transferencia a la actividad: M7. |
| RF-C02-06 Caso de gobernanza | CUMPLE CON OBSERVACIONES | 5 situaciones, decide/coordina/implementa, RACI ilustrativa rotulada, escenario de deserción ficticio. Observaciones: M6, B4. |
| RF-C02-07 Guía PDF | CUMPLE CON OBSERVACIONES | 47 páginas, mapa sección→página correcto en las 17 secciones, sin texto fuera de márgenes. Observaciones: M8, B2, B10, B12. |
| RF-C02-08 Notebook | CUMPLE CON OBSERVACIONES | Se ejecuta de principio a fin sin diferencias; solo pandas/numpy/sqlite3; CSV real opcional y manual. Observación: B3 (pandas ≥3 sin verificar). |
| RF-C02-09 Biblioteca y glosario | CUMPLE | Dos clases, 26 conceptos nuevos únicos, MC-11/12 en verde. Observación menor: M5 (alias). |
| RF-C02-10 Preguntas | CUMPLE CON OBSERVACIONES | 45 preguntas, 33 revisadas a mano: la respuesta marcada es correcta en todas y la retroalimentación es coherente. Incoherencias de contexto: M3, B4. |
| RF-C02-11 Actividad 1.1 | CUMPLE CON OBSERVACIONES | Fiel a S1 en entregables, pasos y rúbrica; señala el «punto 8» inexistente y la política de IA. Observaciones: A1, M1, M7, B-equivale (B11). |
| RF-C02-12 Portal | CUMPLE | Clases 3–5 «PLANIFICADA», progreso y contadores por clase (MC-10), recursos y enlaces sin rotos (187 URLs internas comprobadas), `file://` operativo. Observaciones: M9, B9. |

Veredicto global (a juicio del revisor): **CONDITIONAL GO**. No hay hallazgos CRÍTICOS. El único ALTO es una decisión pedagógica de fácil corrección. Los MEDIO son de coherencia y de atribución, no de exactitud técnica.

## 3. Hallazgos

### ALTO

**A1 · Diapositiva 19 entrega un estándar de datos completo para las columnas reales de Telco** (`clases/02/presentacion.html`, diapositiva «Estándar de datos: formatos y codificación»).
Evidencia: tabla `customerID` texto único; `gender` Female, Male; `Contract` Month-to-month, One year, Two year; `tenure` entero ≥ 0; `MonthlyCharges` decimal ≥ 0; `Churn` Yes, No. Son las columnas y los códigos del CSV real de la actividad. El plan (`docs/fases/03a/plan-academico.md` §10.7) exige ejemplos «sobre un caso distinto del entregable», y la ampliación de la actividad dice que «la clase muestra ejemplos de otra institución». Las ampliaciones de la sección usan correctamente la institución ficticia; la diapositiva no.
Corrección: reemplazar la tabla por el estándar de la tabla `matricula` (código, estado A/R/G/S, fecha ISO, promedio 0–5) que ya usan `estandares-datos` y `politicas-procedimientos`; mantener el pie «Ejemplo ilustrativo» y añadir «el estándar de tu conjunto lo defines tú».

### MEDIO

**M1 · Atribución de la fecha de entrega a «la ruta»** (`ampliaciones.js` línea ~1566: «se entrega el 27 de diciembre de 2026, según la ruta»; `recursos/index.html`: «Fecha de entrega publicada»; `guia-repaso.md` línea ~1392: «según el cronograma publicado»).
Evidencia: `grep` de «diciembre», «27» y «2026» en S1 y Ruta general: ninguna fecha de entrega; la fecha solo está en `curso.js` (Clase 01 la rotula «aula virtual»). Además las tres superficies usan tres atribuciones distintas.
Corrección: unificar a «fecha publicada en el portal del curso (consulta el aula virtual)» y no citar la ruta.

**M2 · La ampliación de la simulación ETL/ELT describe capacidades que la simulación no tiene** (`ampliaciones.js`, `simulacion-etl-elt`, fundamentos y aplicación; `simulaciones.js` bloque ETL/ELT).
Evidencia: texto «Permite observar … qué pasa al cambiar una regla de negocio después de haber cargado», tabla «Al cambiar una regla» y ejercicio «regla v1/v2: 7 → 8 filas» (conjunto de 9 filas). La interfaz tiene un lote de 6 registros (C11–C16), sin control de regla ni v1/v2; el cambio de regla solo existe en el fragmento de código de la ampliación.
Corrección: reformular la ampliación («en la diapositiva observas lugar y conservación; el cambio de regla se ejercita con el código de abajo») o añadir a la simulación un conmutador de regla que muestre el efecto en ETL y ELT.

**M3 · Pregunta `c02-etl-04` contradice la simulación** (`preguntas.js`).
Evidencia: «En la simulación, un lote de 4 filas incluye una con `MonthlyCharges` igual a «abc» … regla «rechazar valores no numéricos»» y respuesta «se cargan 3 filas». La simulación procesa 6 registros y **no rechaza**: convierte «abc» en NaN y lo carga.
Corrección: eliminar «En la simulación» y declararlo hipotético («Imagina un lote de 4 filas…»), o alinear con la simulación (6 registros, 1 NaN cargado, la fila se conserva con faltante).

**M4 · Cifra mal descrita en la etapa 1 de la simulación ETL/ELT** (`simulaciones.js` línea 277, `eeNarration(0)`).
Evidencia: UI: «9 celdas tienen espacios o etiquetas distintas y 1 cargo no es numérico». `eeChanged` cuenta toda celda cuyo valor cambia, incluidas las 6 conversiones de texto a número. Recuento real: 5 celdas con espacios o etiqueta distinta (3 en `contrato`, 2 en `cargo`), 1 no numérica y 3 conversiones simples. «9» no se puede reproducir con la definición enunciada.
Corrección: «9 celdas cambian de valor o de tipo (5 por espacios o etiquetas, 4 por conversión a número; 1 de ellas no es numérica)» y calcularlo por categorías.

**M5 · Funciones de Owner y Steward que exceden la fuente, presentadas como institucionales** (`conocimiento.js` conceptos `data-owner`, `data-steward`; diapositiva 22).
Evidencia: Libro p44: propietario = «responsable del uso estratégico del activo»; administrador = «gestiona las operaciones». Los conceptos dicen «decide su propósito, quién puede acceder a él y qué estándares aplican» y «aplica estándares, vigila la calidad, resuelve incidencias y mantiene los metadatos»; la diapositiva dice «decide propósito, acceso y prioridades» / «gestiona estándares, calidad y procedimientos», bajo el rótulo «los dos roles institucionales». Además `data-steward` tiene el alias «custodio funcional», que mezcla el término con `data-custodian` (externo) en la búsqueda.
Corrección: separar «Según la fuente» (una frase) de «Elaboración didáctica de la clase» (el resto); quitar el alias.

**M6 · Respuesta de referencia de la simulación de gobernanza depende de un rol externo y discrepa de la pregunta `c02-roles-03`** (`simulaciones.js` `CASES`, `ref.impl = 'custodian'`; `preguntas.js`).
Evidencia: en las 5 situaciones «¿Quién implementa?» tiene como referencia «Data Custodian (literatura externa)» y el Steward solo «Aceptable». `c02-roles-03` marca como única correcta «(b) corregir duplicados y (c) validar … Data Steward». Un estudiante recibe dos referencias distintas para la misma tarea, y la actividad solo exige Owner y Steward.
Corrección: en la simulación, aceptar Steward como respuesta plena cuando no existe custodio (o declarar en el enunciado de cada caso «la institución tiene área de TI con custodio») y alinear `roles-03`.

**M7 · Riesgo de transferencia directa a la Actividad 1.1** (`laboratorios/*.ipynb` celdas 38–63; `guia-repaso.md` §14–16; diapositivas 15–16).
Evidencia: seis consultas ya resueltas, en SQL y Pandas, con interpretación, sobre `Contract`, `Churn`, `MonthlyCharges`, `tenure` (los mismos nombres de columna del CSV real); `limpiar()` completa y reutilizable. El plan (§5) pedía «patrones de preguntas, no la solución de las cinco consultas». Hay avisos explícitos («no son las consultas de la actividad»), pero la consulta 2 (abandono por contrato) es la más obvia del conjunto real.
Corrección propuesta: variar los ejemplos resueltos hacia otras columnas o medidas (p. ej., sobre la tabla `matricula`) y dejar para Telco solo la plantilla de interpretación; o mantenerlos y registrar la decisión en `docs/bitacora.md`.

**M8 · Bloques de código no autosuficientes** (`guia-repaso.md` §05–07; ampliaciones).
Evidencia: ejecutando la guía en orden, el bloque de verificación ELT falla con `NameError: name 'ajustado' is not defined` (`ajustado` se crea después, en §13); el texto dice «la limpieza con Pandas de las secciones siguientes». Las ampliaciones con `crudo` llevan el comentario «Requiere el DataFrame `crudo` definido en…», correcto pero no ejecutable de forma aislada en modo Estudio.
Corrección: en la guía, mover la verificación ELT tras §13 o incluir la limpieza mínima en el bloque; en ampliaciones, aceptar la dependencia (documentada) o incluir el `DataFrame` en cada bloque (≈10 líneas).

**M9 · Sin pruebas E2E de las cuatro simulaciones ni del descanso de la Clase 02** (`tests/e2e/`).
Evidencia: `grep` de `labNext|eeRun|qOps|gCheck|timerStart` en `tests/`: 0 coincidencias. `multiclass.spec.js` solo comprueba navegación, ampliaciones y estudio. QG-04 exige E2E con teclado y foco. Mis scripts (`tmp/c02/rev/pw_*.mjs`) cubren: 9 pasos del laboratorio, 23 consultas contra Pandas, 135 combinaciones del caso, ciclo ejecutar/pausar/reiniciar, parada al cambiar de diapositiva y descanso con salto de reloj, sin fallos.
Corrección: portar a `tests/e2e/class02-sim.spec.js` los asertos de cifras (10→9, 40,0→33,3 %, 4→4 nulos, 3/5 mes a mes) y la parada de ETL/ELT al navegar.

### BAJO

- **B1** Métrica de «celdas modificadas» distinta entre superficies: la ampliación del laboratorio cuenta 7, 8 y 9 celdas por columna al aplicar `lower()` a todo (explicado en su texto), mientras la simulación cuenta 7 en total (3 + 3 + 1). Unificar el criterio o rotular «cambios de mayúsculas incluidos».
- **B2** Salidas de la guía editadas a mano: los bloques `q2`, `q4`, `q6` muestran cabeceras o índices (`Contract` como columna, `cargos_validos`, `suma_mensual`) que el código impreso no produce (`count`, `sum`, `mean`; índice). Las cifras son correctas; copiar la salida real o mostrar la salida SQL junto a su SQL.
- **B3** El notebook declara «Probado con pandas 2.3». No se verificó pandas ≥ 3 (cadenas por defecto como `str`; `select_dtypes("object")` de la ampliación `puente-clase-01` y las salidas `object` de `dtypes` podrían cambiar). Añadir cota superior («2.1–2.3») o fijar la versión en la primera celda.
- **B4** `c02-gob-06` dice «asignar roles es parte de la implementación»; `c02-roles-02` dice que owner y steward «se asignan en la fase de establecimiento». La Figura 12 los sitúa en ambas fases (definir roles y luego asignarlos). Armonizar el texto.
- **B5** «Zona intermedia / área de preparación» (staging) aparece en la simulación y en `c02-etl-01` sin rótulo de literatura externa; el libro no lo menciona.
- **B6** Segmentación por antigüedad distinta: `0-12 / 13+` (ampliación `interpretar-resultados`) frente a `0-11 / 12-35 / 36+` (simulación, guía, notebook). Ambas son decisiones declaradas; conviene una nota que lo señale.
- **B7** El código de la simulación del laboratorio no incluye `replace` ni `fillna` (usa `map` y asignación condicional). Es una alternativa válida y declarada, pero el requisito listaba esas funciones.
- **B8** Accesibilidad: `#eeRun` usa `aria-pressed` y además cambia su etiqueta («Pausar»); duplica la semántica. El temporizador de descanso (`role="timer"`) no anuncia el final.
- **B9** Un 404 de recurso en la primera carga de cada sesión (favicon) genera «Failed to load resource» en consola, también en Clase 01 y portal; y el enlace `recursos/` no abre `index.html` bajo `file://` (heredado de la Clase 01).
- **B10** La guía salta de §11 a §13 (no hay §12: es el descanso) y las referencias de los conceptos se rotulan «Guía de repaso, Clase 02: …» sin «y apoyo» (mismo patrón en la Clase 01).
- **B11** La tabla «Equivale en la nota definitiva» (10/12/10/8 %) de la guía §24 es una multiplicación de los pesos S1 por 40 %, rotulada como tal; no figura en la fuente. Puede mantenerse; si se quiere cero cifras derivadas, eliminarla.
- **B12** La advertencia del libro p70 se cita «a propósito de atributos incompletos» sin decir que la fuente habla de datos maestros (tema de la Clase 04). Añadir «en el contexto de datos maestros; se usa aquí como principio general».
- **B13** Indicadores de monitoreo con porcentajes (`pct_invalidas`, `nulos_pct`) rozan el tema «indicadores» de la Clase 03; están presentados como simples y sin umbrales. Aceptable; vigilar que no se formalicen.
- **B14** Deep link `?diapositiva=…&ampliacion=1&seccion=repaso`: `syncUrl` descarta `seccion` (motor, fuera del alcance de la Clase 02).

## 4. Observaciones sobre el proceso del revisor

- Se descargó con `pip download` el wheel de pandas 3.0.0 al directorio temporal del sistema para valorar B3, **sin instalarlo ni ejecutarlo**. Al limpiar, se borró por error todo `/tmp/x` (ruta de Git Bash), que además contenía archivos ajenos (`p4.js`, `p5.js`, `p6.js`, `p7.js`, `patch.js`, `pw.txt`), probables restos de scripts de otros agentes y no parte del repositorio. No pertenecían a `D:\Docente_Catedra\...`. Se informa para que el arquitecto confirme que no hacían falta.
- El servidor `node tests/support/server.mjs` ya estaba activo en el puerto 4173; no se arrancó ni se detuvo.
- No se modificó ningún archivo del repositorio.

---

## 5. Re-verificación (tras las correcciones)

Método: re-ejecución de mis scripts (`tmp/c02/rev/`) contra los archivos actuales, sin modificar el repositorio. Resultados globales: `validate-content` ok (02: 26 conceptos, 29 ampliaciones, 45 preguntas); unitarias 5/5; `test_guide_pdf` + `test_notebooks` OK (6 pruebas); Playwright completo **139/139**; bloques de ampliaciones 32 (30 ejecutables) con 0 diferencias de salida; `guide_run.py` ejecutado en orden acumulativo: 0 diferencias (el NameError de M8 desapareció); 135 combinaciones de gobernanza y flujos del laboratorio sin discrepancias.

| Hallazgo | Estado | Evidencia |
|---|---|---|
| A1 diap. 19 / `estandares-datos` | CERRADO | Diap. 19 usa tabla `matricula` (id_estudiante, programa, estado_matricula, fecha_corte, promedio) rotulada «institución ficticia; no es el estándar de la actividad». Ampliación `estandares-datos` y `politicas-procedimientos`: 0 apariciones de Telco, gender, Churn, Contract, MonthlyCharges, tenure. El notebook (celda 29) también usa `matricula` ficticia. |
| M1 atribución de fecha | CERRADO | Ampliación `actividad`, guía §24 y `recursos/index.html` dicen «según el calendario del curso publicado en el portal» y declaran que la fecha no figura en Ruta S1 ni Ruta general (fuente única `curso.js`). Ya no aparecen «según la ruta», «cronograma publicado» ni «Fecha de entrega publicada». |
| M2 ampliación `simulacion-etl-elt` | CERRADO | Describe «mismo lote de 6 registros», 5 etapas, controles reales, y dice expresamente que la simulación «no incluye un control para cambiar la regla»; el cambio de regla se presenta como ejercicio mental/código propio. Coincide con `#eeRun/#eeStep/#eeBack/#eeReset`. |
| M3 `c02-etl-04` | CERRADO | El enunciado es ahora «escenario hipotético, independiente de la simulación»; respuesta correcta 3 de 4 con registro del rechazo; la justificación aclara que la simulación no rechaza filas sino que convierte «abc» en NaN. Sin contradicción. |
| M4 «9 celdas…» | CERRADO | `eeNarration(0)` ya no afirma 9 celdas; separa celdas con espacios/etiquetas, conversiones de tipo y cargo no numérico; el E2E lo comprueba (`not.toContain('9 celdas tienen')`). |
| M5 Owner/Steward vs p. 41/44 | CERRADO | `data-owner`: «responsable del uso estratégico del activo (p. 44)»; `data-steward`: «gestiona las operaciones (p. 44)». Lo que excede la fuente está rotulado «Elaboración didáctica de la clase (no es texto de la fuente)». Alias de steward: administrador de datos, steward, responsable operativo; **sin «custodio funcional»** (0 apariciones en `clases/02`). Diap. 22 rotula Custodian/RACI como «literatura externa». |
| M6 «quién implementa» | CERRADO | Simulación: `ref.impl='custodian'` con `alt.impl='steward'` en 4 de 5 casos (en uno también `alt.decide`). UI real: Steward y Custodian dan «3 de 3 correctas» con retroalimentación distinta y explicativa; Owner marca error. `c02-roles-03` reformulada («solo están nombrados los dos roles de la fuente») y su justificación coincide: el Steward gestiona con el equipo técnico, Custodian como modelo externo. Guía (líneas 1371, 1394–1398) y concepto de steward coherentes. |
| M7 notebook/guía sin limpieza empaquetada para el CSV real | CERRADO | Notebook: celda 4 declara que no incluye función de limpieza para el archivo real (solo `perfilar()` genérica; `crudo_real` solo se perfila); el código de limpieza está escrito sobre la tabla sintética y la sección ELT lo dice. Guía §14–16 y ejercicios (celda 67) piden consultas y decisiones propias. No hay `limpiar()` en guía ni ampliaciones. |
| M8 guía ejecutable en orden | CERRADO | `guide_run.py`: 30 bloques python + 6 SQL, 0 diferencias; el bloque ELT ya no falla. |
| M9 E2E | CERRADO | `tests/e2e/c02-simulaciones.spec.js` (244 líneas): comprueba cinco etapas y destinos (crudo 0 en ETL, n en ELT), parada al cambiar de diapositiva, laboratorio 10→9, duplicados 1→0, 4 nulos y tabla final contra cálculo independiente, paso/atrás/reinicio, consultas con 3 de 5 (60,0 %) y cambio del código Pandas/SQL, gobernanza con aciertos/errores y aceptación de Steward y Custodian. Aserciones sustantivas, no triviales. |
| B1 «celdas modificadas» | CERRADO | Una sola nomenclatura («celdas modificadas»/«conversiones de tipo»/«celdas con espacios o etiquetas») en simulación y ampliación; E2E la fija. |
| B2 salidas de guía | CERRADO | Salidas reales: 0 diferencias en `guide_run.py`. |
| B3 pandas ≥3 | CERRADO | Encabezado del notebook: probado con pandas 2.3, requiere ≥2.1 y advierte del cambio de dtype `str` en pandas 3. (Sin ejecución en pandas 3; es una advertencia honesta.) |
| B4 gob-06 vs roles-02 | CERRADO | Ambas coinciden: roles definidos en establecimiento y asignados en implementación (retroalimentación de gob-06 y de roles-02). |
| B5 «área de preparación» | CERRADO | Rotulada «ELT es complemento de literatura externa» y carril ETL «(concepto de literatura externa)»; «área de preparación» aparece como parte del modelo externo. |
| B6 tramos | PARCIALMENTE ABIERTO (BAJO) | La ampliación sigue usando 0-12/13+ y la guía 0-11/12-35/36+. Son ejemplos distintos y sus salidas son consistentes con su código, pero el lector puede notar la diferencia; basta un comentario que indique que los cortes son una decisión propia. |
| B7 `replace`/`fillna` | CERRADO (aceptable) | El código mostrado usa `to_numeric(errors="coerce")` y mapeos; no pretende mostrar `replace`/`fillna`; no hay discrepancia entre código mostrado y efecto simulado. |
| B8 `aria-pressed` en `#eeRun` | CERRADO | `#eeRun` ya no tiene `aria-pressed` (E2E: `not.toHaveAttribute('aria-pressed')`); el cambio de etiqueta Ejecutar/Pausar queda como única señal. |
| B11 columna «Equivale en la nota definitiva» | CERRADO | `grep` sin resultados en `clases/02`. La atribución del 40 % (Ruta S1 p. 2) se mantiene. |
| B12 p. 70 | CERRADO | Todas las referencias a p. 70 llevan «en el contexto de datos maestros; se usa aquí como analogía». |
| B9, B10, B13, B14 | ABIERTOS (por decisión) | Se mantienen como indicó el coordinador; el 404 de favicon en 1280×720 persiste (heredado). |

### Hallazgos nuevos
- **N1 (BAJO):** el E2E `c02-simulaciones.spec.js` fija textos largos de retroalimentación (p. ej. la frase del Steward); un cambio editorial legítimo lo romperá. Sugerencia: comprobar clases `.fb.ok/.fb.no` y una palabra clave.
- Sin regresiones detectadas: no hay nuevos CRÍTICO, ALTO ni MEDIO.

### Veredicto
**GO CONDICIONADO a nada bloqueante**: A1 y los 9 MEDIO están CERRADOS con evidencia reproducible; quedan solo BAJOS (B6 parcial, N1, y los B9/B10/B13/B14 aceptados). Recomendación: GO para la Clase 02, con los BAJOS registrados como deuda.
