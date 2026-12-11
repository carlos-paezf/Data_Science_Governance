# Fase 3B · Revisión independiente y adversarial de la Clase 03 «Calidad e integridad de datos»

Alcance: `clases/03/*` (config, temas, conocimiento, ampliaciones, preguntas, presentación, simulaciones, motor, guía MD y PDF, notebook, recursos) y `tests/fixtures/c03/dataset.json`. Solo lectura sobre el repositorio. Scripts propios en `tmp/c03/revisor/` (no importan `calidad-motor.js`, `c03_reference.py` ni `expected.json`).

## 1. Resumen y veredicto

**Veredicto: CONDITIONAL GO.** Las cifras son correctas y coherentes en todo el material. Mi recálculo independiente coincide con las cifras de ampliaciones, preguntas, guía, notebook, presentación y simulaciones. Las 52 preguntas tienen la respuesta marcada correcta, y solo una admite un segundo distractor defendible (H-01). Los bloques de código se ejecutan y reproducen sus salidas. No encontré hallazgos CRÍTICOS.

Hay dos hallazgos ALTO, ambos de coherencia entre piezas del mismo material, que conviene cerrar antes de declarar la clase terminada:

- **H-01.** La política de decisión del Quality Gate cuando solo fallan reglas no críticas es distinta en notebook, ampliación, guía, simulador y banco de preguntas.
- **H-02.** El número de «excepciones» del paso 5 del pipeline es 9 en la ampliación, 15 en la simulación, 5 filas en la guía y 19 en el notebook, sin que se aclare la unidad.

Además hay 8 hallazgos MEDIO (circularidad de la exactitud tras corregir, una premisa falsa en una pregunta, atribución de la definición de integridad, el DDL SQLite de la diapositiva 15, la integridad referencial «después», una cita de página, nombres de pasos y límites de simulación) y varios BAJO.

Qué se verificó y funciona:

- El recálculo coincide en todos los indicadores (sección 2).
- 30 bloques Python de las ampliaciones y 33 pares código→salida de la guía se ejecutan y reproducen su salida. Los 4 bloques SQL dan lo declarado al ejecutarlos en SQLite.
- El notebook se ejecuta de principio a fin con pandas 2.3.3 y sus salidas guardadas coinciden con las que produce.
- `npm run test:unit` pasa 6/6 y `validate-content` no da errores.
- El PDF tiene 60 páginas, el mapa sección→página es correcto y ninguna línea de código queda cortada.
- Enlaces externos con `rel="noopener"`, `innerHTML` solo con constantes escapadas, sin datos personales ni secretos.
- Sin hallazgos de accesibilidad bloqueantes: nombres accesibles en todos los controles, `aria-live` presentes y teclado operativo.

## 2. Recálculo independiente frente al material

Script: `tmp/c03/revisor/recalc.py`. Reglas que adopté: faltante = `None`, cadena vacía o solo espacios; `telefono` opcional; validez sobre celdas presentes (dominios del dataset, `^C\d{2}$`, entero, número con `MonthlyCharges > 0`, correo con `@` y punto); consistencia `tenure=0 ⇒ Total=0`, `tenure≥1 ⇒ Total≥Monthly`, con no evaluable si falta o es ilegible alguno de los tres campos; exactitud sobre filas con contrato en la referencia, comparando `Contract` y `MonthlyCharges`.

| Indicador | Mi cálculo | Material | Estado |
|---|---|---|---|
| Completitud de celdas | 98/104 = 94,23 % (faltan 6) | 94,2 % en todas las piezas | Coincide |
| Registros completos | 8/13 = 61,5 % | 61,5 % | Coincide |
| Completitud por columna | email 11/13; gender, tenure, Monthly, Total 12/13 | igual | Coincide |
| Validez | 95/98 = 96,94 %; inválidas C09 email, C10 Contract, C12 TotalCharges | 96,9 %, mismas celdas | Coincide |
| Consistencia | 8/9 = 88,9 %; no conforme C11; no evaluables C05, C07, C08, C12 | igual | Coincide |
| Exactitud | 5/8 = 62,5 %; discrepancias C04, C06, C10; sin verificar C05, C07, C07·2, C08, C12; cobertura 8/13 = 61,5 %; Contract 6/8, Monthly 7/8 | igual | Coincide |
| Unicidad | 12/13 = 92,3 % (C07) | 92,3 % | Coincide |
| Integridad referencial | 7/8 = 87,5 % (F007→C99 huérfana; F008 FK nula fuera del denominador) | 87,5 % | Coincide |
| Dominio y regla de negocio de facturas | F009 monto ≤ 0; F002 59,95 ≠ 56,95 | igual | Coincide |
| Después (10 filas) | compl. 75/80 = 93,75 %; completos 6/10; validez 74/75 = 98,7 %; consist. 7/8 = 87,5 % (2 no evaluables); exactitud 8/8 con cobertura 8/10; unicidad 10/10 | igual | Coincide |
| Quality Gates antes | 6 reglas FAIL con los umbrales del dataset | igual | Coincide |
| Quality Gates después | PASS: validez, exactitud, unicidad; FAIL: completitud y consistencia | igual | Coincide |
| Monitoreo S1–S8 | correo 98,0 / 98,1 / 98,05 / 97,98 / 80,0 / 80,0 / 97,64 / 98,08; FK 100 / 100 / 99,46 / 100 / 100 / 99,5 / 100 / 100; Contract 99,5 en todos; solo S5 y S6 incumplen (correo) | igual | Coincide |
| Cifras auxiliares | 84,6 %, 90,6 %, 91,3 %, 96,2 %, 97,96 %, 94,95 %, 1899/2000, 7/10, 10/13, 9/10, 77/80 | todas verificadas | Coinciden |
| Fracciones «a/b = x %» del corpus | script `fraccheck.py` sobre todos los archivos | sin discrepancias aritméticas | Coincide |

Reglas discutibles (no son errores, pero conviene que el material lo diga):

1. La regla de consistencia `TotalCharges ≥ MonthlyCharges` es muy débil. C07·2 (tenure 15, total 820,50, es decir unos 8 meses de cargo) queda «conforme». La ampliación admite que es «necesaria, no suficiente», pero no usa este caso. Ver H-14.
2. La exactitud «después» es 100 % porque se corrigió con la misma referencia con la que se mide. Ver H-03.
3. La consistencia puede bajar tras aislar porque sale una fila conforme. Ya está explicado.
4. La integridad referencial «después» no tiene una cifra única en el material. Ver H-07.

## 3. Banco de preguntas (52)

Revisé las 52 preguntas: enunciado, opciones, justificación y retroalimentación. Reproduje con Python/SQLite las de código (c03-fund-05, c03-integridad-03, c03-integridad-04, c03-lab-02).

- Todas las respuestas marcadas son correctas. La distribución de la clave es 14/13/12/13.
- Ninguna otra opción es correcta, salvo la excepción de H-01 (c03-indicadores-10, opción 1) y la premisa de H-05.
- La opción 2 de c03-indicadores-10 («promedio 86,96 %») es 86,97 % con valores sin redondear. Es un distractor y no cambia la clave (BAJO).

## 4. Hallazgos

### ALTO

**H-01 · ALTO · El Quality Gate decide distinto según la pieza cuando solo fallan reglas no críticas.**
- `laboratorios/calidad_integridad_colab.ipynb`, celdas 37 y 46: el lote «después» queda `APROBADO CON OBSERVACIONES` (decisiones `BLOQUEADO`, `APROBADO CON OBSERVACIONES` y `APROBADO`).
- `ampliaciones.js`, `umbrales-criticidad` (aplicación y repaso): «el gate no detiene la carga por esa vía; cómo se procede… es decisión de política, que esta clase no prescribe».
- `guia-repaso.md` ~l. 1602: «pasa de `FAIL_CRITICA` a `FAIL`». El motor y la guía usan solo `PASS`, `FAIL`, `FAIL_CRITICA` y `REGLA_INVALIDA`.
- Simulador, diapositiva 14: «Lote con fallas no críticas: se corrigen antes de usarlo».
- `preguntas.js` c03-indicadores-10: la justificación dice «falla si alguna incumple» y la retroalimentación de la opción 1 afirma que las reglas «de criticidad alta que fallan también impiden aprobar el lote».

Por qué importa: el estudiante que ejecuta el notebook obtiene «aprobado con observaciones» para el mismo lote que la guía, el simulador y la pregunta dicen que no se aprueba. La opción 1 de c03-indicadores-10 («las dos críticas pasan y las demás no afectan la decisión») es defendible con la política de la ampliación, así que la pregunta deja de tener una única respuesta correcta.

Corrección: definir una sola política y aplicarla en todas las piezas. Por ejemplo: crítica falla ⇒ detener; no crítica falla ⇒ «continuar con incidencia», con la misma etiqueta en motor, guía, simulador, notebook y preguntas. Reescribir la retroalimentación de c03-indicadores-10 en consecuencia, o reformular la opción 1 con un error de otra naturaleza (por ejemplo «porque el promedio supera 95»).

**H-02 · ALTO · El «número de excepciones» del paso 5 del pipeline no coincide entre piezas.**
- `ampliaciones.js`, `pipeline-validacion`: «9 excepciones: 6 ausentes y 3 inválidas», y la pregunta de repaso «En el paso 5 hay 9 excepciones».
- Simulación, diapositiva 22, paso 5: «15 excepciones con fila, columna y tipo» (6 + 3 + 1 + 3 + 2 duplicadas).
- `guia-repaso.md`, bloque del pipeline: «5 filas: formato, dominio o clave» y «5 incumplimientos».
- Notebook, celda 34: «excepciones abiertas: 19» (incluye facturas).

Por qué importa: la misma etapa, con la misma diapositiva en Estudio, da cifras distintas sin decir que cambia la unidad (celdas, filas o hallazgos). La respuesta modelo de la pregunta «¿por qué 9 y 3 no coinciden?» queda contradicha por lo que el estudiante ve en el simulador (15).

Corrección: elegir una definición («hallazgo = celda o registro × regla incumplida») y usarla en todas, o declarar en cada una qué cuenta. Alinear la ampliación con el simulador (15) o rotular la cifra de 9 como «excepciones de completitud y validez».

### MEDIO

**H-03 · MEDIO · La exactitud «después» (8/8 = 100 %, PASS crítico) es circular y no se advierte.**
- Ubicación: `ampliaciones.js` (`exactitud` y `reporte-calidad`), `guia-repaso.md` ~l. 1602, notebook celda 46, diapositiva 23 y c03-lab-04.
- Los registros C04, C06 y C10 se corrigen con la referencia y luego se miden contra esa misma referencia, así que el 100 % es cierto por construcción. El texto solo advierte la cobertura de 80 %. El concepto `fuente-referencia` exige una fuente «independiente», y el simulador y el gate ponen ese PASS como regla crítica cumplida.
- Corrección: añadir una frase explícita («la exactitud posterior no es evidencia independiente: se corrigió con la misma fuente»), y en el gate marcar la regla «cumple por corrección con la referencia».

**H-04 · MEDIO · La definición de integridad se atribuye al glosario con palabras que el glosario no usa.**
- `presentacion.html`, diapositiva 3 («Datos completos, no alterados indebidamente y coherentes con sus restricciones», pie «pp. 56 y 95 (glosario)»), `conocimiento.js` `integridad-datos` y c03-fund-06 (opción 1, «según el glosario del libro y la clase»).
- El glosario (p. 95) dice: «garantía de que los datos no han sido alterados indebidamente y se mantienen completos y confiables a lo largo del tiempo». «Coherentes con sus restricciones» es de la clase, no del libro.
- La ampliación `calidad-integridad` sí separa cita y ampliación. Conviene hacer lo mismo en la diapositiva y la opción de la pregunta.
- Corrección: citar la frase del glosario tal cual y marcar «coherencia con restricciones» como elaboración de la clase. En c03-fund-06 sustituir «confiables» por la forma del glosario en la opción correcta.

**H-05 · MEDIO · c03-conexion-02 atribuye a la Clase 01 un perfilamiento que no existió.**
- Dice que «el perfilamiento de la Clase 01 mostró 6 celdas obligatorias vacías en el lote sintético de 13 filas con 8 columnas obligatorias». La Clase 01 perfiló un lote crudo de 10 filas y la Clase 02 lo ajustó a 9. Las 13 filas y la columna `email` son de la Clase 03.
- Corrección: «Un perfilamiento del lote de esta clase mostraría 6 celdas…».

**H-06 · MEDIO · Diapositiva 15, DDL SQLite con `customerID TEXT PRIMARY KEY` sin `NOT NULL`.**
- En SQLite una clave `TEXT PRIMARY KEY` admite NULL. Lo verifiqué: acepta `INSERT … NULL`. La diapositiva enseña «Entidad: clave única y no nula» y «La restricción impide el dato inválido», lo cual es falso para ese DDL.
- La guía (l. 925 y 1010) y la ampliación `claves-restricciones` sí agregan `NOT NULL` y explican la peculiaridad. La diapositiva y su equivalencia pandas (`is_unique # PRIMARY KEY`, sin `notna`) no.
- Menor: la diapositiva usa `CHECK (monto > 0)` y la guía `monto >= 0`.
- Corrección: `customerID TEXT NOT NULL PRIMARY KEY` en la diapositiva, `notna().all()` en la equivalencia, y unificar `monto > 0`.

**H-07 · MEDIO · No hay una cifra única de integridad referencial «después» de remediar.**
- Guía, «Revalidación»: sigue en 7/8 «huérfanas [F007], sin clave [F008]» porque solo se remediaron clientes, pero dice que «ya no hay reglas críticas incumplidas», aunque la propia guía (l. 776) define integridad referencial como regla crítica = 100 %.
- Notebook celda 46: 7/7 = 100 %, apartando F007 y F008.
- Diapositiva 23 y plan: sin fila.
- Corrección: decidir si el «después» incluye la remediación de facturas, incorporar la fila a la diapositiva 23 y a la guía, y corregir «ya no hay críticas incumplidas» o limitarlo a las cinco reglas del gate.

**H-08 · MEDIO · La ampliación `monitoreo-historico` dice que S3 y S6 «tuvieron el mismo valor».**
- 184/185 = 99,46 % no es igual a 199/200 = 99,50 %. La guía (ejercicio 1) lo trata correctamente: S3 falla el umbral endurecido a 99,5 % y S6 no. La tabla de la ampliación muestra ambos como «99,5 %» por redondeo.
- Contradice el principio que la clase enseña: comparar con la fracción exacta y no con el valor redondeado.
- Corrección: «S3 tuvo un valor casi igual (99,46 %)» o mostrar dos decimales para esa columna.

**H-09 · MEDIO · Cita de página inexacta para la ponderación del 50 %.**
- `presentacion.html` (diapositiva 26, «Ruta general, p. 7»), `ampliaciones.js` `actividad-21` («Ruta de aprendizaje general, p. 7»), `recursos/index.html` y el plan 3B (tabla de fuentes, fila «Ruta de aprendizaje general»).
- En la Ruta general, la página 7 solo lista los temas de la sección. El «Valor porcentual: 50 %» está en las pp. 8, 9 y 11. La cita junto a «Actividad 2.1, p. 2» sí es correcta.
- Corrección: «Ruta de aprendizaje general, pp. 8–9» para la ponderación (y p. 7 solo para el tema).

**H-10 · MEDIO · Los nombres de los nueve pasos del pipeline difieren entre ampliación y simulación/guía.**
- Simulación y guía: «Ejecutar validaciones», «Identificar excepciones», «Proponer remediaciones», «Generar reporte».
- Ampliación `pipeline-validacion` (FLOW y tabla): «Validar», «Registrar las excepciones», «Remediar», «Reportar».
- Corrección: usar los nombres de la simulación en la ampliación.

**H-11 · MEDIO · Las simulaciones no declaran sus límites en la diapositiva y el pipeline no los declara en ninguna parte.**
- `docs/estandar-pedagogico.md`: «Las simulaciones… deben declarar sus límites».
- En la diapositiva solo hay una línea «Datos sintéticos / umbrales ilustrativos». Los límites explícitos están en las ampliaciones (modo Estudio) de laboratorio-dimensiones, simulador, integridad y monitoreo, y en la guía.
- La ampliación `pipeline-validacion` y la diapositiva 22 no tienen ningún aviso de límites (la guía sí, en la sección 22–23).
- Corrección: añadir un pie corto de límites en la diapositiva 22 y un callout «Límite» en su ampliación (por ejemplo, «reglas y datos fijos, solo 13 filas, no ejecuta sobre datos del estudiante»).

### BAJO

**H-12.** `preguntas.js` c03-indicadores-10, opción 2: «86,96 %» es 86,97 % (434,866/5) con valores sin redondear. c03-close-01 usa «87,0 %». Alinear a 87,0 % o a 86,97 %.

**H-13.** `ampliaciones.js` `recursos` y `recursos/index.html`: «ejecutable en Google Colab sin cuentas» es impreciso, porque Colab requiere cuenta de Google. El notebook dice bien «no requiere cuentas ni servicios externos».

**H-14.** Regla de consistencia débil. C07·2 (15 meses, total 820,50 ≈ 8,2 cargos mensuales) pasa como conforme. Podría usarse en la ampliación `consistencia` como ejemplo de «necesaria, no suficiente».

**H-15.** Contraste del número de línea del editor de código: 3,77:1 (`rgb(101,112,128)` sobre `rgb(13,17,23)`) en diapositivas 16, 17 y 22. Es decorativo, pero queda bajo 4,5:1 (componente compartido).

**H-16.** Responsable de aplicar el cambio de la incidencia: `dataset.json` dice «equipo del formulario» en la acción y «Equipo de plataforma» como Custodian. Aclarar que ambos son el mismo equipo o unificar.

**H-17.** La integridad referencial figura con umbral 100 % (gate, diapositiva 12) y 99 % (monitoreo, diapositiva 24). La guía (l. 1683) lo explica, pero las diapositivas no.

**H-18.** Las referencias al público de la ampliación `pipeline-validacion` citan archivos internos (`tests/support/c03_reference.py`, `expected.json`). No aportan al estudiante; retirarlos de las referencias visibles.

**H-19.** Cita del libro «2.6.3 (pp. 83–86)»: el apartado ocupa las pp. 83–85 (empieza el 2.6.4 en la 85). Ajustar a «pp. 83–85».

**H-20.** En consola aparece un 404 al cargar la presentación (probablemente el favicon). Es ajeno a la clase.

## 5. Fidelidad a las fuentes

- **Libro, pp. 41, 43–44, 54–59, 60, 93–95:** contrastadas con el texto privado. Las citas por página son correctas, con las excepciones de H-04 (definición de integridad) y H-19. La definición de precisión (Accuracy), los indicadores de completitud, la consistencia, la validación, la normalización de valores («Dado de alta»), la estadística y la estandarización (ISO 8601) corresponden al libro.
- **«Precisión (Accuracy)» / exactitud / Precision:** el libro usa «precisión (Accuracy)». La clase conserva la palabra en las citas, usa «exactitud» y separa Precision (repetibilidad, clasificación y característica ISO). Es correcto y consistente en diapositivas 5 y 29, ampliaciones, guía y glosario.
- **ISO/IEC 25012:** no se atribuyen fórmulas, umbrales ni certificaciones. Las 15 características de la tabla de la ampliación son las de la norma (5 inherentes, 7 mixtas y 3 dependientes del sistema), rotuladas como literatura externa. Las diapositivas y la guía advierten que es un modelo, no una métrica.
- **Actividad 2.1:** pasos 3, 4, 5, la rúbrica 30/30/25/15, el video de la p. 6 y los criterios técnicos están citados con la página correcta. La clase no resuelve la actividad ni añade criterios a la rúbrica. Los ejercicios del notebook son abiertos. La fecha del 19-ene-2027 se atribuye al calendario del curso y no a los documentos. La única imprecisión es H-09.
- **Literatura externa:** DAMA-DMBOK (2017), Wang y Strong (1996, JMIS 12(4), 5–33), Elmasri y Navathe (2016) y Batini y Scannapieco (2016) están bien referenciados y rotulados.

## 6. Coherencia, accesibilidad y seguridad

- **Umbrales y criticidad:** idénticos en dataset, motor, diapositiva 12, guía, ampliaciones y notebook. Persisten H-01 y H-17.
- **Acciones de remediación:** corregir C04, C06, C10; aislar C12 y C07 (dos filas) y F007; rechazar F008; investigar C11, C09, F002, F009; solicitar al origen C03 y C06. Coinciden en dataset, diapositiva 18, simulación de integridad, guía y notebook.
- **Accesibilidad:** en las nueve diapositivas interactivas revisadas todos los controles tienen nombre accesible, hay regiones `aria-live` en las simulaciones y el simulador y el pipeline se operan con teclado. Solo se observó el contraste de H-15.
- **Seguridad:** `innerHTML` solo recibe constantes y pasa por `AcademicCode.escape`. Los enlaces externos llevan `target="_blank"` con `rel="noopener"`. No hay `fetch` ni peticiones externas, ni correos reales, teléfonos reales, tokens ni secretos (los correos son `@correo.test`).
- **Archivos auxiliares del revisor:** `tmp/c03/revisor/` (`recalc.py`, `fraccheck.py`, `runnb.py`, `rungu.py`, `runblocks.py`, `loadamp.cjs`, `dump.cjs`, scripts de Playwright). El servidor de pruebas en el puerto 4191 se detuvo al terminar.

---

## Re-verificación (tras las correcciones del coordinador)

Método: recálculo propio (`tmp/c03/revisor/`: `recalc.py`, `fraccheck.py`, `runblocks.py`, `rungu.py`, `runnb.py`, scripts Playwright en el puerto 4191, ya detenido), rastreo textual por pieza y lectura del PDF con PyMuPDF.

Resultados mecánicos: `validate-content` sin errores (03: 39 conceptos, 31 ampliaciones, 52 preguntas); `npm run test:unit` 6/6; `fraccheck` sin discrepancias aritméticas; notebook 0 diferencias (asserts incluidos); 33 pares de la guía y 30 bloques python de ampliaciones reproducen sus salidas (el único aviso, `reporte-calidad/aplicacion#0`, es un bloque declarado como continuación del bloque de la diapositiva 22: falla solo si se ejecuta aislado, no es un defecto); PDF de 62 páginas, mapa sección→página coherente, sin líneas de código truncadas; sin desbordes en 1280×720, 1366×768 y 1920×1080 en las diapositivas tocadas; 52 preguntas sin cambio de clave de respuesta.

| Hallazgo | Estado | Evidencia |
|---|---|---|
| H-01 | CERRADO | Política `gateBatch` idéntica en notebook (celdas 36, 37, 46, 50), guía (secciones del gate y reporte), ampliación `umbrales-criticidad`, mensaje del simulador («Lote con fallas no críticas… excepción documentada del Data Owner»), concepto `quality-gate` y pregunta `c03-indicadores-10` (opción 1 y justificación). Diapositiva 13: «se rechaza si falla una regla crítica» sigue siendo compatible. |
| H-02 | CERRADO | Paso 5 del simulador: «15 excepciones»; ampliación: 15 en 11 filas (6+3+1+3+2); guía: «15 incumplimientos en 11 filas»; notebook: 19 = 15 + 4 facturas con la unidad explícita. Mi recálculo da 15 y 11 filas distintas. |
| H-03 | CERRADO | Circularidad declarada en pregunta, diapositiva 23 (pie), ampliación `reporte-calidad`, guía y notebook. |
| H-04 | CERRADO | Diapositiva 3 y `integridad-datos`: la definición del glosario (p. 95) se cita aparte de la elaboración de la clase; pregunta `c03-fund-02` reformulada. |
| H-05 | CERRADO | `c03-conexion-02` ya no atribuye el lote de 13 filas a la Clase 01. |
| H-06 | CERRADO | Diapositiva 16: `NOT NULL PRIMARY KEY`, `CHECK (monto > 0)`, equivalencia pandas con `notna()`; guía y ampliación usan `monto > 0`; pie de la diapositiva explica el caso SQLite. |
| H-07 | CERRADO | 7/7 = 100 % en guía (con comparación «solo clientes» 7/8), notebook, ampliación y diapositiva 23 (fila nueva). |
| H-08 | CERRADO | `monitoreo-historico`: S3 = 184/185 = 99,46 % y S6 = 199/200 = 99,5 %, «no son el mismo valor». |
| H-09 | CERRADO | «Ruta general, pp. 8–9» en diapositiva 26, ampliación, guía, recursos y plan; ya no hay «p. 7». |
| H-10 | CERRADO | Los nueve pasos coinciden en ampliación, simulación y guía. |
| H-11 | CERRADO | Pie `sim-note` en las cinco simulaciones, incluido el pipeline; límite en la ampliación. |
| H-12 | CERRADO | La opción pasó a «87,0 %» con aclaración de que es el promedio de los indicadores redondeados (los sin redondear dan 86,97). |
| H-13 | CERRADO | Notebook y recursos dicen que Colab requiere cuenta de Google y Jupyter local no. |
| H-14 | ABIERTO | No se corrigió (BAJO, opcional): la regla de consistencia sigue débil para C07·2. |
| H-15 | ABIERTO | Contraste 3,77:1 del número de línea en el componente compartido `shared/code-editor`; fuera del alcance de la clase. |
| H-16 | CERRADO | Se aclara que «equipo del formulario» forma parte del Data Custodian (Equipo de plataforma). |
| H-17 | CERRADO | Pie de la diapositiva de monitoreo: 99 % de alerta frente a 100 % de aceptación del gate. |
| H-18 | PARCIAL | Las referencias públicas de `pipeline-validacion` ya no nombran archivos internos, pero persisten menciones a `expected.json` y `dataset.json` en comentarios de cabecera de `ampliaciones.js`, `conocimiento.js`, `preguntas.js` y `simulaciones-laboratorio.js` (no visibles al estudiante; BAJO). |
| H-19 | CERRADO | «2.6.3, pp. 83–85» en las cuatro piezas. |
| H-20 | CERRADO | `presentacion.html` ya incluye el enlace `rel="icon"` como la Clase 02. |

### Hallazgos nuevos

- **N-01 (MEDIO). «Cinco reglas» frente a «seis reglas» tras añadir integridad referencial.** La diapositiva 23 y el notebook (celda 38: «fallan las seis reglas») ya tratan seis reglas; la guía («Las cinco reglas del lote original fallan», sección del gate), la ampliación `umbrales-criticidad` (tabla de cinco filas), el simulador del pipeline (paso 6: «Cumplen 0 de 5»; paso 9: «cumplen 3 de 5», que con integridad serían 4 de 6) y el bloque de código de `reporte-calidad` (`gate` solo itera cinco dimensiones) siguen contando cinco. Corrección sugerida: unificar en seis (con integridad referencial crítica, umbral 100) o declarar que el gate de cinco dimensiones excluye la integridad referencial de facturas; recalcular «3 de 5» a «4 de 6» si se unifica.
- **N-02 (BAJO).** La aclaración «no son el mismo valor» en `monitoreo-historico` está bien, pero la tabla de la ampliación mantiene S3 como «99,5 % (99,46 %)»: conviene mostrar 99,46 % también en la columna visible para no recrear la confusión.

### Veredicto de la re-verificación

Cerrados 17 de 20 hallazgos. Abiertos: H-14 y H-15 (BAJO, aceptables). Parcial: H-18 (BAJO). Nuevo MEDIO: N-01. No hay CRÍTICO ni ALTO abiertos. Veredicto: CONDITIONAL GO, condicionado a resolver N-01 (coherencia numérica entre piezas).

## Cierre de N-01 y N-02 (verificación del arquitecto)

- **N-01 (MEDIO) · CERRADO.** Decisión: el Quality Gate del lote de clientes tiene cinco reglas; la integridad referencial es una regla aparte de la tabla de facturas (umbral 100 %, crítica: antes 7/8 = 87,5 %, después 7/7 = 100 %). La diapositiva 23 la rotula «facturas, regla aparte»; el notebook usa `gate_facturas` con asserts propios. Comprobado: ninguna mención a «seis reglas» o «6 reglas» en `clases/03`; notebook reejecutado sin errores; regresión completa en verde.
- **N-02 (BAJO) · CERRADO.** `monitoreo-historico` muestra 99,46 % para S3.
- Siguen abiertos y aceptados: H-14 (regla de consistencia necesaria, no suficiente), H-15 (contraste del número de línea en el componente compartido) y H-18 parcial (nombres de archivos internos solo en comentarios de cabecera, no visibles).
