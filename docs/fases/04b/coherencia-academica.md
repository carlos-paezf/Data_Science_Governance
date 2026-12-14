# RC-08 · Coherencia académica transversal de las cinco clases (Fase 4B)

**Naturaleza de este informe.** Es una revisión de agente (Sonnet), no una revisión humana ni docente. No sustituye la validación del titular de la asignatura. Es de solo lectura: no se modificó ningún archivo del producto y no se hizo commit ni push. Las correcciones se proponen sin aplicar.

## 1. Alcance

- Clases 01 a 05: `conocimiento.js` (232 conceptos), `temas.js`, `ampliaciones.js`, `preguntas.js`, `guia-repaso.md` (secciones de actividades), `recursos/index.html`.
- Nivel curso: `curso.js` (`assessments`), `curso-repaso.js`, `repaso.html`.
- Contraste con las fuentes institucionales de `Campus_Virtual` (solo lectura, sin copiarlas aquí): Ruta general de aprendizaje, Ruta S1, Libro (V1), Acciones Formativas 1 y 2, Actividad 2.1 (PDF) y `2-1.docx`.
- Conceptos prioritarios: calidad de datos, Accuracy y Precision, integridad, normalización, ETL y ELT, granularidad, cardinalidad, Data Owner, Data Steward y Data Custodian, linaje, gobernanza, Machine Learning, Data Drift y Concept Drift.

## 2. Método

1. Se cargó el registro con un script Node de solo lectura (`tmp/rc08/dump.mjs`, volcado local en `tmp/rc08/all.json`). `AcademicRegistry.validate` devolvió 0 errores.
2. Se localizaron los conceptos prioritarios y sus ocurrencias con búsquedas dirigidas por expresión regular sobre definiciones, explicaciones, ejemplos, ampliaciones, preguntas y diapositivas. Las ampliaciones no se leyeron completas.
3. Se extrajo el texto de las fuentes institucionales (`pdftotext`, `pypdf`, `python-docx`). Se comprobaron las páginas citadas buscando cada frase en el PDF del libro. Coinciden las pp. 41, 44, 46, 56, 57, 58, 59, 92 y 95.
4. Referencias rotas: `tmp/rc08/refs.mjs` comprueba, sobre las 5 clases (232 conceptos):
   - `related` de cada concepto, `slides` de cada concepto y `concepts` de cada ampliación;
   - `concept` de cada pregunta, `essentials`, `slides` y `relations` de `curso-repaso.js`;
   - que cada `guide.section` y `guideSection` exista en `guidePages` y que cada tema tenga `topicStudy`;
   - nombres de concepto duplicados y los `href` relativos de `recursos/index.html`.
5. Limitaciones: las cifras de las simulaciones y los PDF de las guías no se regeneraron. Las páginas 13 y 26 del libro, que según `docs/fases/03a` contienen la etiqueta «ETL/ELT», no tienen texto extraíble (probablemente figuras) y no se pudieron verificar. No se ejecutaron Playwright ni suites pesadas.

## 3. Verificación de evaluación (`curso.js`)

| Elemento | Resultado |
|---|---|
| Actividad 1.1 = 40 % | Coherente (Ruta general p. 11; Ruta S1 p. 2). |
| Actividad 2.1 = 50 % | Coherente (Actividad 2.1 p. 2; Ruta general pp. 8 y 11). |
| Cuestionario final = 10 % | Coherente (Ruta general pp. 10–11). |
| Pesos de la rúbrica 1.1 (25/30/25/20) y 2.1 (30/30/25/15) | Coherentes con ambos documentos. Las clases 02, 03, 04 y 05 los citan bien. |
| Niveles de nota 0,0–3,4 / 3,5–3,9 / 4,0–4,5 / 4,6–5,0 | Coherentes. |
| Fechas 27 dic. 2026, 19 ene. 2027 y 20–22 ene. 2027 | **No verificables.** Ninguna fuente institucional las contiene. La Ruta general (p. 12) remite al «cronograma académico del aula». Ver H-01. |

## 4. Tabla por concepto

| Concepto | Estado | Observación |
|---|---|---|
| Calidad de datos | Hallazgo BAJO | Coherente entre 01 (`calidad-datos`) y 03 (`adecuacion-proposito`, `dimension-calidad`). 01 presenta seis dimensiones sin indicar que el libro destaca tres (H-08). |
| Accuracy y Precision | Hallazgo MEDIO y BAJO | El tratamiento es sólido: 03 `exactitud-datos`, `precision-medicion` y 04 `accuracy-clasificacion`, `precision-clasificacion` se advierten mutuamente. 05 usa «precisión» sin advertencia (H-04). 03 omite que el glosario del libro dice «Accuracy (Exactitud)» (H-07). |
| Integridad | Coherente | 03 usa la definición del glosario (p. 95) y marca su elaboración propia. 05 `funcion-hash` usa «integridad» en el sentido del glosario (no alterado) y enlaza `integridad-datos`. |
| Normalización | Coherente | 02 `estandarizacion-datos`, 03 `normalizacion-datos/estadistica/relacional` y 04 `escalamiento-variables` separan los tres sentidos y se remiten entre sí. El glosario del libro (p. 95) cubre «estructuras o valores». |
| ETL y ELT | Coherente | Definidos una vez en 02. ELT está rotulado como literatura externa (`elt`, Reis y Housley). El libro no define ELT (comprobado en el texto extraíble). Ver H-11. |
| Granularidad | Coherente | 01 `granularidad` es el origen. 04 `grano-hecho` la remite explícitamente y añade la advertencia de contingencia. |
| Cardinalidad | Coherente | 01 `cardinalidad` (valores distintos de una columna) y 04 `cardinalidad-relacion` (relación entre tablas). 04 declara la diferencia. |
| Data Owner y Data Steward | Hallazgo MEDIO y BAJO | Definidos una vez en 02, con base en el libro pp. 41 y 44. 04 `fuente-verdad` y 05 `comite-gobernanza` los matizan distinto (H-03, H-09). |
| Data Custodian | Hallazgo MEDIO | Rotulado como literatura externa en 02. 03, 05 y el repaso global lo usan sin el rótulo (H-02). |
| Linaje | Coherente | 01 define la diferencia entre linaje y trazabilidad. 02, 04 y 05 la respetan (`registro-transformaciones`, `mapeo-columnas`, `versionado-datos`, `registro-auditoria`). |
| Gobernanza | Coherente | 02 `gobernanza-datos` coincide con el glosario (p. 95) y con 1.6 del libro. 03 a 05 la usan sin redefinirla. |
| Machine Learning | Coherente (nota BAJA) | No existe un concepto propio. 04 `aprendizaje-supervisado` y `no-supervisado` usan «aprendizaje automático». El glosario del libro lo define. No se encontró contradicción. |
| Data Drift y Concept Drift | Coherente | Definidos solo en 05. Distinguen cambio de entrada y de relación, sin igualar drift con degradación ni con error de calidad. Coinciden con la matriz del paso 9. |

## 5. Hallazgos

Recuento: **CRÍTICO 0, ALTO 0, MEDIO 6, BAJO 5.** No se encontró ninguna solución de actividad calificable publicada ni una contradicción conceptual entre clases que invalide contenido.

### MEDIO

**H-01 · Fechas presentadas como hecho sin la salvedad que sí usan las clases 02 a 05.**
- Ubicación: `curso.js` `assessments`, que se muestra en el pie del portal vía `shared/site/portal.js`. También `clases/01/guia-repaso.md` línea 51 («La actividad 1.1 se entrega el 27 de diciembre…») y línea 834 («Fecha de entrega del cronograma: 27 de diciembre de 2026»). Además `clases/01/ampliaciones.js`, id `ruta-aprendizaje`, cuyo `context` dice «Las fechas coinciden con las publicadas en el portal del curso».
- Fuente: Ruta general p. 12 remite al cronograma del aula; ningún documento institucional trae esas fechas. Las clases 02, 03, 04 y 05 ya lo advierten.
- Corrección mínima, `curso.js`: anteponer a `assessments` «Fechas según el calendario del curso de este portal (confírmalas en el aula virtual). »
- Corrección mínima, guía 01 línea 834: reemplazar «Fecha de entrega del cronograma: 27 de diciembre de 2026.» por «Fecha de entrega según el calendario del curso de este portal: 27 de diciembre de 2026 (no figura en la Ruta ni en el documento de la actividad; confírmala en el aula virtual).»
- Corrección mínima, línea 51: añadir al final «Estas fechas proceden del calendario del curso de este portal; confírmalas en el aula virtual.»

**H-02 · Data Custodian usado sin el rótulo «ampliación externa» fuera de la Clase 02.**
- Ubicación:
  - `clases/03/conocimiento.js`, `incidencia-calidad.explanation` («…y el Data Custodian aplica el cambio técnico»);
  - `clases/03/ampliaciones.js`, id `incidencias-roles` («El rol de custodio se trabajó en la Clase 02» y la tabla de roles);
  - `clases/05/ampliaciones.js`, id `repaso-cinco-clases` (tabla: «Owner, Steward, Custodian, RACI» y la pregunta «¿quién responde: Owner, Steward o Custodian?»);
  - `curso-repaso.js`, relación «Responsables y decisiones», que lista `data-custodian` con «Los roles de la Clase 02 deciden…».
- Fuente: el libro y la Ruta S1 solo definen Data Owner y Data Steward. 02 `data-custodian` declara que el rol no figura en la fuente ni es criterio de la rúbrica.
- Riesgo: el estudiante puede creer que el Custodian es obligatorio en la Actividad 1.1.
- Corrección mínima: añadir «(Data Custodian: ampliación de literatura externa de la Clase 02, no exigida por la actividad)» en la primera mención de cada lugar. En `curso-repaso.js`, cambiar el texto a «Los roles de la Clase 02 (propietario y administrador; el custodio es ampliación externa) deciden…».

**H-03 · 04 `fuente-verdad` asigna al Steward una decisión que 02 reserva al Owner.**
- Ubicación: `clases/04/conocimiento.js`, `fuente-verdad.explanation`: «Declararla es una decisión de gobernanza (la toman el Data Owner y el Data Steward)…».
- Contraste: 02 `data-steward` señala como error «asignarle decisiones de acceso o de significado que son del propietario».
- Corrección mínima: «(la decide el Data Owner, con la evidencia y la propuesta del Data Steward)».

**H-04 · 05 usa «precisión» para la métrica de clasificación sin la advertencia que 03 y 04 establecen.**
- Ubicación: `clases/05/conocimiento.js`, `f1-score` (definición: «Media armónica de la precisión y el recall…», más explicación y ejemplo), `umbral-decision.explanation` («cambian la precisión y el recall»), `falso-positivo.example` («la precisión del detector es 9/25»). En `error-medicion`, «precisión» significa repetibilidad.
- Problema: en el mismo documento «precisión» es la métrica de clasificación y es repetibilidad, y en el libro es Accuracy. 04 `precision-clasificacion` escribe «Precision».
- Corrección mínima:
  - `f1-score.definition`: «Media armónica de la Precision (de clasificación, Clase 04) y el recall de la clase positiva: F1 = 2·P·R / (P + R).»
  - `umbral-decision`: «cambian la Precision y el recall».
  - `falso-positivo.example`: «la Precision (de clasificación) del detector es 9/25 = 0,36».
  - Añadir a `f1-score.explanation`: «Aquí “Precision” es la métrica de clasificación, no la «precisión» del libro (Accuracy) ni la repetibilidad de la Clase 03.»

**H-05 · 05 impone restricciones y atribuye evidencias que la Actividad 2.1 no establece.**
- Ubicación: `clases/05/ampliaciones.js`, id `actividad-21`: «**Eliges una sola tecnología:** IA o Blockchain, no ambas. Elegir bien y justificar la elección forma parte de la explicación». La pregunta de repaso «¿Cuántas tecnologías debes elegir…?» responde «Una sola». En id `ruta-actividad`, la columna de la tabla se titula «Qué evidencia se pide».
- Fuente: Actividad 2.1 p. 4, paso 9: «una tecnología emergente (Inteligencia Artificial o Blockchain)». No dice «no ambas» ni pide evidencia por aspecto. La rúbrica valora «el aporte de tecnologías emergentes», no la calidad de la elección.
- Corrección mínima:
  - Reemplazar el ítem por «**Una tecnología:** el paso habla de «una tecnología emergente (IA o Blockchain)». El documento no aclara si puede combinarse; consulta al docente antes de usar ambas.»
  - Cambiar la respuesta de la pregunta a «El paso habla de una tecnología (IA o Blockchain); se pide explicar, no implementar.»
  - Renombrar la columna a «Evidencia sugerida (orientación didáctica, no exigida)».

**H-06 · 02 incluye entre los «criterios que se desprenden de la rúbrica» uno que la rúbrica no contiene.**
- Ubicación: `clases/02/ampliaciones.js`, id `actividad`, lista «Criterios de calidad que se desprenden de la rúbrica»: «**Limpieza:** … y sin eliminar filas por comodidad (diapositiva 27 y bitácora…)».
- Fuente: Ruta S1 p. 5 pide «explicando qué se hizo y por qué mejora la calidad del dataset»; no restringe la eliminación de filas.
- Corrección mínima: terminar el ítem en «…y cómo afecta el análisis.» y mover la frase «evita eliminar filas por comodidad» a «Recomendaciones de trabajo», rotulada como buena práctica de la clase.

### BAJO

**H-07 · 03 omite que el glosario del libro usa «Accuracy (Exactitud)».**
- Ubicación: `clases/03/conocimiento.js`, `exactitud-datos.explanation` («El libro institucional (p. 57) la llama «precisión (Accuracy)»…») y `precision-medicion.explanation`.
- Fuente: el glosario (p. 92) dice «Accuracy (Exactitud)» y el texto (p. 57) dice «Precisión (Accuracy)». El libro es internamente variable y respalda la elección de la clase.
- Corrección mínima: añadir «; el glosario del libro (p. 92) la rotula «Accuracy (Exactitud)», nombre que esta clase adopta».

**H-08 · 01 `calidad-datos` lista seis dimensiones sin diferenciar las del libro.**
- Ubicación: `clases/01/conocimiento.js`, `calidad-datos.definition` y `aliases`.
- Contraste: 03 `dimension-calidad` aclara que el libro destaca tres (exactitud, completitud, consistencia) y que validez, unicidad y oportunidad son ampliación externa.
- Corrección mínima: añadir al final de `explanation`: «El libro institucional (p. 56) destaca exactitud, completitud y consistencia; validez, unicidad y oportunidad son ampliación de literatura que se formaliza en la Clase 03.»

**H-09 · 05 `comite-gobernanza.example` asigna al propietario la corrección de una fuente.**
- Contraste: 02 `data-owner.example` dice que el propietario «no corrige los duplicados» y no ejecuta la operación.
- Corrección mínima: «asigna al equipo que opera la fuente su corrección, bajo autorización del propietario, y al administrador la revalidación».

**H-10 · Política desigual entre foros: 02 ofrece pauta de revisión para el foro AF1; 05 declara no ofrecer intervención modelo para AF2.**
- Ubicación: `clases/02/ampliaciones.js`, id `caso-gobernanza`, sección «Actividad formativa de discusión»: el punto «Recomendación» y la pauta de revisión.
- Observación: la pauta recomienda mencionar los cuatro elementos de gobernanza de la Actividad 1.1. Esos elementos no son criterio de AF1. AF1 pide riesgos, ventajas y limitaciones, y una recomendación sustentada (AF1 p. 2–3). El foro no califica, por lo que no es una solución calificable.
- Corrección mínima: encabezar el punto «Recomendación» con «Ejercicio de práctica de la clase (los elementos citados son los de la Actividad 1.1, no criterios del foro AF1):».

**H-11 · No verificable en texto la afirmación «el libro solo menciona la etiqueta ETL/ELT» (pp. 13 y 26).**
- Ubicación: `clases/02/conocimiento.js`, `elt.explanation`.
- Observación: el texto extraíble del libro no contiene «ELT» en ninguna página, así que el rótulo de ampliación externa se sostiene. La mención de la etiqueta puede estar en figuras.
- Corrección mínima: ninguna obligatoria. Si no se confirma con el PDF visual, cambiar a «el texto del libro no define ELT».

### Observación sin hallazgo

Los alias coincidentes entre clases son voluntarios y están diferenciados por nombre (por ejemplo `accuracy`, `precision`, `grano`, `escalado`). Hay alias de 01 `calidad-datos` que coinciden con nombres de conceptos de 03 (`completitud`, `exactitud`, `validez`, etc.). La búsqueda local devolverá ambos; no se considera error.

## 6. Referencias rotas

**Ninguna encontrada.** Método: `tmp/rc08/refs.mjs` (ver §2, punto 4). Resultado:
- 232 conceptos sin `related`, `slides` ni `concepts` de ampliación rotos;
- 0 preguntas con `concept` inexistente;
- `essentials`, `slides` y `relations` de `curso-repaso.js` resueltos;
- todas las `guide.section` y `guideSection` presentes en `guidePages`;
- todos los temas con `topicStudy`;
- ningún nombre de concepto duplicado entre clases;
- los `href` relativos de `recursos/index.html` apuntan a archivos existentes.

Quedan fuera las páginas del PDF de la guía: no se leyeron ni regeneraron.

## 7. Actividades 1.1 y 2.1, foros y repaso global

| Elemento | Resultado |
|---|---|
| Actividad 1.1 (01 `actividad` y guía §21; 02 `actividad` y guía §24) | No publica solución, texto modelo ni cifras del dataset real. Declara que orienta y no resuelve. Pesos y niveles correctos. Detecta bien la remisión inexistente al «punto 8». Hallazgos: H-01 y H-06. |
| Actividad 2.1 (03 `actividad-21`, 04 `actividad-21`, 05 `actividad-21` y `ruta-actividad`) | Pasos, páginas y pesos 30/30/25/15 correctos. No hay respuestas redactadas. La matriz del paso 9 es orientativa y sin texto de respuesta. Hallazgo: H-05. |
| Foros AF1 y AF2 | Ambos se presentan como no calificables (AF1 p. 2, AF2 p. 2; Ruta general p. 8), coherente con las fuentes. Hallazgo: H-10. |
| Repaso global (`curso-repaso.js`, `repaso.html`) | Los resultados de aprendizaje citan la Ruta general. Dice que las preguntas son formativas y no reproducen el cuestionario. El peso 10 % es correcto. Hallazgos: H-01 y H-02. |

## 8. Veredicto del revisor de agente

Sin CRÍTICO ni ALTO. Los seis MEDIO conviene resolverlos antes del cierre, porque tocan fechas y criterios percibidos como oficiales. Esta revisión no sustituye la validación humana.

## 9. Correcciones aplicadas (H-01 a H-06)

Aplicadas por un agente (Sonnet); sin commit ni push. H-07 a H-11 (BAJO) quedan pendientes. Las ampliaciones y temas de la Clase 05 y su guía se regeneraron desde sus fuentes versionadas.

| Hallazgo | Archivos | Antes → después (breve) | Regeneración |
|---|---|---|---|
| H-01 | `curso.js`; `clases/01/guia-repaso.md` (l. 51 y 834); `clases/01/ampliaciones.js` (`ruta-aprendizaje`) | Fechas como hecho → «según el calendario del curso de este portal; confírmalas en el aula virtual» (en la guía 834 se añade que no figuran en la Ruta ni en el documento de la actividad). El `context` ya no dice «coinciden con las publicadas». | `python scripts/build-guide-pdf.py` |
| H-02 | `clases/03/conocimiento.js` (`incidencia-calidad`); `clases/03/ampliaciones.js` (`incidencias-roles`: context, párrafo y fila de la tabla); `scripts/c05/ampliaciones/parte1.mjs` y `parte4.mjs` (`repaso-cinco-clases`, 3 menciones); `curso-repaso.js` | Custodian sin rótulo → «ampliación de literatura externa de la Clase 02, no exigida por la actividad» en la primera mención de cada lugar; repaso global: «(propietario y administrador; el custodio es ampliación externa)». | `node scripts/c05/ampliaciones/build.mjs` |
| H-03 | `clases/04/conocimiento.js` (`fuente-verdad`) | «la toman el Data Owner y el Data Steward» → «la decide el Data Owner, con la evidencia y la propuesta del Data Steward». | No aplica |
| H-04 | `clases/05/conocimiento.js` (`f1-score` definición y explicación, `umbral-decision`, `falso-positivo`) | «precisión» → «Precision» (de clasificación) y nota de que no es la «precisión» del libro (Accuracy) ni la repetibilidad de la Clase 03. | No aplica |
| H-05 | `scripts/c05/ampliaciones/parte4.mjs` (`actividad-21`, `ruta-actividad`, `repaso-cinco-clases`), `temas.mjs`, `scripts/c05/build-presentacion.mjs`, `scripts/c05/guia/plantilla.md` | «Eliges una sola tecnología… no ambas» → «Una tecnología: el paso habla de “una tecnología emergente”; el documento no aclara si puede combinarse; consulta al docente». Respuesta de la pregunta y columna «Evidencia sugerida (orientación didáctica, no exigida)». Se corrigieron también los mismos enunciados en el objetivo del tema, la diapositiva 20 y la guía 05 (mismo defecto, mismo origen). | `node scripts/c05/ampliaciones/build.mjs`, `node scripts/c05/build-presentacion.mjs`, `python scripts/c05/guia/gen.py`, `python scripts/verify-guide-code.py 05 --fill`, `python scripts/build-guide-pdf.py` |
| H-06 | `clases/02/ampliaciones.js` (`actividad`) | El ítem «Limpieza» termina en «cómo afecta el análisis (Ruta S1, p. 5)»; «Decide la limpieza con evidencia y evita eliminar filas por comodidad» pasa a «Recomendaciones de trabajo» rotulada como buena práctica de la clase, no criterio de la rúbrica. | No aplica |

Verificación: `node tests/support/validate-content.mjs` ok; `npm run test:unit` 10/10; `python -m unittest tests/test_guide_pdf.py` 7 tests OK; `python scripts/verify-guide-code.py 05` 0 discrepancias; Playwright `deck`, `multiclass` y `site` 89 passed.
