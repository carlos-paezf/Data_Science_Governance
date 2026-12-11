# Fase 3B · Plan académico de la Clase 03 «Calidad e integridad de datos»

Fecha de la sesión: 28 de diciembre de 2026. Baseline: `9e3a386` (fusión del PR #3). Rama: `feat/class-03-data-quality-integrity`.
Fuentes consultadas en `Campus_Virtual` (solo lectura). Las páginas son las del visor PDF; en el libro coinciden con la numeración impresa.

## 1. Fuentes institucionales y su aporte

| Documento | Páginas | Qué respalda |
|---|---|---|
| Libro *Adquisición, gestión y gobernanza de datos* (V1) | 54–55 (2.1–2.2) | Eje «calidad e integridad»: precisión, integridad y consistencia como dimensiones básicas; validación, normalización y estandarización como técnicas críticas; mala calidad → hallazgos erróneos y sesgos en modelos. |
| Libro | 56 (2.4, 2.4.1) | Calidad depende del uso para un propósito específico (Nicholson et al., 2025). Tres dimensiones «más comúnmente aceptadas»: precisión, completitud, consistencia; «no son las únicas»; primera verificación conforme a ISO/IEC 25012 (Pontes & Albuquerque, 2021). |
| Libro | 57 | **Precisión (Accuracy)**: qué tanto el dato representa el valor verdadero; se evalúa comparando con una fuente verificable o con métodos estadísticos de atípicos. **Completitud (Completeness)**: a nivel de campo y de registro; solo atributos obligatorios según política; indicadores: % de faltantes por columna, proporción de registros incompletos, grado de obligatoriedad. |
| Libro | 57–58 | **Consistencia (Consistency)**: coherencia entre datos y entre sistemas, sin contradicciones; ejemplos (fechas distintas en dos sistemas, fecha de salida anterior a la de entrada); técnicas: reglas de integridad lógica, comparación entre sistemas, diccionarios o catálogos. |
| Libro | 58 (2.4.2) | **Validación**: requisitos de formato, integridad y lógica (campos completos, fechas correctas, rangos, duplicados; edad negativa; código en catálogo maestro). **Normalización** de valores («Dado de alta», «D»…). |
| Libro | 59 | Normalización estadística (logaritmos, escalado antes de ML). **Estandarización**: ISO 8601, catálogos oficiales, unidades, nomenclatura de columnas. 2.4.3: importancia en Data Science. |
| Libro | 60 | Costos de la mala calidad; la calidad no es opcional. |
| Libro | 41 | Un marco de gobernanza define métricas de calidad (% de duplicados, latencia, % de nulos) y procesos de mejora continua; **calidad y gobernanza no son iguales, pero se trabajan conjuntamente** (Bernardo et al., 2024). Roles data owner y data steward. |
| Libro | 43–44 | Reglas de validación para la integridad (longitud, obligatoriedad, consistencia); auditoría periódica y trazabilidad. |
| Libro | 93–95 (glosario) | Completitud, Consistencia, Data Profiling, Integridad de datos («no alterados indebidamente; completos y confiables en el tiempo»), Normalización de datos, Metadatos. |
| Libro | 100, 102 | Referencias citadas: Nicholson et al. (2025), Orellana et al. (2024), Pontes & Albuquerque (2021), Shah et al. (2021). |
| Ruta de aprendizaje general | 2, 3, 4, 7, 8, 9 | Sección 2 «Gobernanza, calidad e integración»: calidad, integridad, validación; pregunta problematizadora «¿Por qué la calidad y la integridad…?»; resultado «Diseña procesos básicos de evaluación de calidad e integración… validación, normalización…»; tema «Calidad e Integridad de Los Datos» (p. 7); ponderación Actividad 2.1 = 50 % (pp. 8–9). |
| Actividad 2.1 | 2–8 | Escenarios; dataset público; tres fuentes con problemas de calidad (paso 3); **diagnóstico con Accuracy, Completeness y Consistency en pandas** (paso 4); validación, normalización, estandarización documentadas (paso 5); integración (6); estrategia DW/Lake/virtualización (7); agregación + clustering/clasificación (8); IA o Blockchain (9); documento, notebook ejecutado, dataset, carpeta pública, APA 7, PDF (10–11); rúbrica 30/30/25/15 %. |
| Acción formativa 2 | 1–4 | Foro no calificable sobre temas avanzados (2.6); lecturas de gobernanza. Contexto de la sección, no contenido evaluable de la Clase 03. |

**Bloqueos registrados.** No existe en `Campus_Virtual` un documento «Ruta S2» (solo la ruta general y la Ruta S1); la sección 2 se trazó con la ruta general (pp. 2–7). El video institucional «Calidad e integridad de los Datos» (Act. 2.1, p. 6) está en la plataforma y no se consultó. `2-1.docx` no contiene texto (19 caracteres). Ninguna de estas ausencias inventa contenido: la clase se apoya en el libro y la actividad.

**Fecha de entrega de la Actividad 2.1.** Los documentos institucionales fijan el 50 % (Act. 2.1 p. 2; Ruta general pp. 8–9) y remiten la fecha al «cronograma académico del aula» (Ruta general p. 12). El 19 de enero de 2027 procede del calendario del curso (`curso.js`), no de los documentos.

## 2. Nomenclatura

- El libro usa **«Precisión (Accuracy)»**. La clase usa «exactitud (Accuracy)» y advierte explícitamente que el libro la llama precisión; distingue *Precision* (repetibilidad de mediciones o métrica de clasificación) en la diapositiva de contingencia `contingencia-precision`. No se reemplaza la palabra del libro en las citas.
- Completitud (Completeness) y consistencia (Consistency) se usan como en el libro.

## 3. Distinción de contenidos

| Tipo | Contenido |
|---|---|
| **Institucional** | Tres dimensiones y sus definiciones, formas de evaluación e indicadores de completitud (p. 57); técnicas de detección de inconsistencias (p. 58); validación, normalización (de valores y estadística) y estandarización (pp. 58–59); ISO/IEC 25012 como referencia de las dimensiones (p. 56); calidad ≠ gobernanza, métricas definidas por el marco (p. 41); integridad de datos (glosario p. 95); diagnóstico Accuracy/Completeness/Consistency en pandas (Act. 2.1 p. 3). |
| **Elaboración didáctica propia** | Fórmulas con numerador y denominador explícitos; categoría «no evaluable»; exactitud = coincidencias / registros verificables, con cobertura aparte; regla de consistencia `tenure`/`TotalCharges`; umbrales y criticidad ilustrativos; Quality Gate; plan corregir/aislar/rechazar/investigar; dataset sintético y simulaciones; monitoreo por lotes. |
| **Literatura externa (complemento)** | Validez, unicidad y oportunidad como dimensiones adicionales (DAMA-DMBOK; Wang & Strong, 1996); tipos de integridad de bases de datos: entidad, referencial, dominio, semántica (Codd; Elmasri & Navathe); claves y restricciones SQL; normalización relacional (formas normales); características de ISO/IEC 25012 más allá de las tres citadas por el libro (la norma define 15; se nombran sin atribuir fórmulas). |

No se atribuyen a ISO/IEC 25012 fórmulas, umbrales ni certificaciones: la norma define un **modelo** (características y su perspectiva inherente o dependiente del sistema); las métricas y umbrales de la clase son operativos de una organización ficticia.

## 4. Resultados de aprendizaje de la clase

Al terminar, el estudiante podrá:

1. Distinguir calidad (adecuación al propósito), integridad (glosario, p. 95: datos no alterados indebidamente, completos y confiables en el tiempo; «coherentes con sus restricciones» es elaboración de la clase) y exactitud respecto a la realidad.
2. Diferenciar perfilar, limpiar, validar y evaluar calidad, y ubicar cada actividad en el ciclo de las clases 01–03.
3. Formular reglas verificables para exactitud, completitud y consistencia (y, como profundización, validez y unicidad) con numerador, denominador y tratamiento de no evaluables.
4. Calcular e interpretar indicadores sobre un lote, separando cobertura de verificación y resultado.
5. Aplicar umbrales y criticidad en un Quality Gate sin que un promedio oculte una regla crítica.
6. Verificar integridad de entidad, referencial, de dominio y semántica con SQL y pandas.
7. Elegir entre corregir, aislar, rechazar e investigar con evidencia, revalidar y documentar.
8. Interpretar un monitoreo histórico distinguiendo hipótesis de causa confirmada y asignando responsables.
9. Orientar el diagnóstico de calidad de la Actividad 2.1 sin resolverla.

## 5. Sesión y temas (contador de presentación = 90 min)

Sesión nominal de 120 min: ingreso 10 · primer bloque 45 · descanso 10 · segundo bloque 35 · contingencia 10 · cierre 10.

| Bloque | Tema (`id`) | Min | Diapositivas |
|---|---|---|---|
| 1 | Conexión (`conexion`) | 5 | 1–2 |
| 1 | Fundamentos y dimensiones (`fund`) | 12 | 3–9 |
| 1 | Indicadores y evaluación (`indicadores`) | 15 | 10–14 |
| 1 | Integridad y validaciones (`integridad`) | 13 | 15–18 |
| — | Descanso (`pausa`) | 10 | 19 |
| 2 | Laboratorio de validación (`lab`) | 18 | 20–23 |
| 2 | Monitoreo, remediación y gobernanza (`monitoreo`) | 10 | 24–25 |
| 2 | Actividad 2.1 (`actividad`) | 5 | 26–27 |
| 2 | Cierre (`close`) y recursos (`resources`) | 1 + 1 | 28–29 |
| Reserva | Contingencia | (10) | 30–31 |

Ajuste respecto a la distribución inicial: la actividad pasa de 7 a 5 minutos y los 2 minutos restantes se asignan a cierre y recursos, como en las clases 01–02.

**Obligatorio:** diapositivas 1–29 y sus Fundamentos. **Complementario:** pestañas Aplicación y Repaso, guía, notebook, dimensiones validez/unicidad, tipos de integridad formales, ruta anticipada de clases 04–05. **Contingencia:** 30 (precisión vs. Precision) y 31 (imputar no mejora la calidad).

## 6. Dataset didáctico (fuente única: `tests/fixtures/c03/dataset.json`)

Empresa ficticia de telecomunicaciones. Continuidad: las filas C01–C09 conservan los valores del conjunto ajustado de la Clase 02; se añaden `email` (obligatorio), `telefono` (opcional) y tres clientes nuevos, más una fila duplicada de C07 que llega después. Los valores numéricos llegan como texto (CSV).

| Anomalía | Registro |
|---|---|
| Faltante (`None`) | C05 `TotalCharges`, C06 `email`, C07 `tenure`, C08 `gender` y `MonthlyCharges` |
| Cadena vacía | C03 `email` = `""` |
| Duplicado de clave con datos en conflicto | C07 (dos filas; `tenure` y correo distintos) |
| Tipo inválido | C12 `TotalCharges` = `"1O5.20"` (letra O) |
| Inconsistencia entre atributos | C11: `tenure` 24, `TotalCharges` 45.00 < `MonthlyCharges` 80.00 |
| Violación de dominio | C10 `Contract` = `"Three year"`; F009 monto −12.00 |
| Formato inválido | C09 correo sin `@` |
| Huérfano | F007 → C99; F008 con clave foránea vacía |
| Válido en formato pero incorrecto frente a la referencia | C04 `MonthlyCharges` 42.30 (contrato: 45.30); C06 `Contract` One year (contrato: Two year) |
| Exactitud indeterminable | C05, C07, C07·2, C08, C12 (sin contrato verificado) |
| Regla de negocio | F002 monto 59.95 ≠ cargo mensual de C02 (56.95) |

Resultados de referencia (calculados por `tests/support/c03_reference.py`, Python estándar, y guardados en `tests/fixtures/c03/expected.json`):

| Indicador | Regla | Antes (13 filas) | Después (10 filas) |
|---|---|---|---|
| Completitud | celdas obligatorias presentes / celdas obligatorias | 98/104 = 94,2 % | 75/80 = 93,8 % |
| Registros completos | registros sin faltantes obligatorios / registros | 8/13 = 61,5 % | 6/10 = 60,0 % |
| Validez | celdas presentes válidas / celdas presentes | 95/98 = 96,9 % | 74/75 = 98,7 % |
| Consistencia | registros conformes / registros evaluables | 8/9 = 88,9 % (4 no evaluables) | 7/8 = 87,5 % (2 no evaluables) |
| Exactitud | coincidencias confirmadas / registros verificables | 5/8 = 62,5 % (cobertura 8/13 = 61,5 %) | 8/8 = 100 % (cobertura 8/10 = 80 %) |
| Exactitud por atributo | Contract 6/8 = 75 %; MonthlyCharges 7/8 = 87,5 % | | |
| Unicidad | claves distintas / registros | 12/13 = 92,3 % | 10/10 = 100 % |
| Integridad referencial | facturas con cliente existente / facturas con clave no nula | 7/8 = 87,5 % (F008 no evaluable, rechazada) | — |

Remediación de referencia: corregir C04, C06 y C10 con el contrato verificado; aislar C12 y las dos filas de C07 en cuarentena (se conservan); investigar C11 y C09; solicitar al origen el correo de C03 y C06. La consistencia baja de 88,9 % a 87,5 % porque sale del denominador una fila conforme (C07·2): lección sobre denominadores. La completitud no sube porque no se imputa un correo.

Umbrales **ilustrativos** de la organización ficticia: completitud ≥ 95 (alta), validez ≥ 98 (media), consistencia ≥ 95 (alta), exactitud ≥ 95 (crítica), unicidad = 100 (crítica), integridad referencial = 100 (crítica).

Monitoreo: ocho lotes semanales (S1–S8). La completitud del correo cae a 80,0 % en S5 (172/215) y S6 (176/220) y la integridad referencial a 99,5 % en S6; coincide con el despliegue del formulario v2 (27-nov) — hipótesis — y se confirma revisando la configuración (campo marcado como opcional); tras la acción, S7 = 97,6 % y S8 = 98,1 %.

## 7. Diapositivas, simulaciones y conceptos

| # | Id | Contenido | Interacción |
|---|---|---|---|
| 1 | `introduccion` | Portada | — |
| 2 | `puente-clases` | Perfilar (01) → transformar (02) → medir (03) | — |
| 3 | `calidad-integridad` | Calidad = adecuación al propósito; integridad; confiabilidad | — |
| 4 | `perfilar-validar-evaluar` | Cuatro actividades distintas | — |
| 5 | `dimensiones-calidad` | 3 institucionales + complementarias rotuladas | — |
| 6–8 | `exactitud`, `completitud`, `consistencia` | Definición, regla, fórmula, ejemplo con el lote | — |
| 9 | `iso-25012` | Modelo vs. métricas operativas | — |
| 10 | `anatomia-indicador` | Regla, numerador, denominador, umbral | — |
| 11 | `no-evaluables` | Conforme / no conforme / no evaluable | — |
| 12 | `laboratorio-dimensiones` | **RF-C03-03** | Cambiar dimensión, inspeccionar registros |
| 13 | `umbrales-criticidad` | Umbral, criticidad, Quality Gate | — |
| 14 | `simulador-quality-gate` | **RF-C03-04** | Anomalías, regla, umbral, criticidad, 6 escenarios |
| 15 | `tipos-integridad` | Entidad, referencial, dominio, semántica | — |
| 16 | `claves-restricciones` | DDL SQLite y equivalencia pandas | — |
| 17 | `simulacion-integridad` | **RF-C03-05** | Validar tablas relacionadas, acciones |
| 18 | `decisiones-remediacion` | Corregir, aislar, rechazar, investigar | — |
| 19 | `descanso` | Temporizador | — |
| 20 | `tecnicas-aseguramiento` | Validación, normalización, estandarización (libro) | — |
| 21 | `tres-normalizaciones` | De valores, estadística, relacional | — |
| 22 | `pipeline-validacion` | **RF-C03-06** | 9 pasos con código sincronizado |
| 23 | `reporte-calidad` | Antes/después, revalidación | — |
| 24 | `monitoreo-historico` | **RF-C03-07** | Lotes, umbrales, incidencia |
| 25 | `incidencias-roles` | Hipótesis vs. causa; Owner/Steward/Custodian | — |
| 26 | `actividad-21` | Diagnóstico de calidad de la Act. 2.1 | — |
| 27 | `ruta-actividad` | Qué cubren las clases 04 y 05 | — |
| 28 | `sintesis` | Cierre | — |
| 29 | `recursos` | Guía, notebook, recursos | — |
| 30 | `contingencia-precision` | Precisión del libro, exactitud, Precision | — |
| 31 | `contingencia-imputacion` | Imputar cambia el indicador, no la realidad | — |

Conceptos reutilizados por id (no se redefinen): `calidad-datos`, `validacion-esquema`, `regla-semantica`, `data-profiling`, `valores-faltantes`, `duplicados`, `tipo-fisico-semantico`, `metadatos`, `trazabilidad`, `linaje`, `data-contract`, `limpieza-datos`, `imputacion`, `estandarizacion-datos`, `registro-transformaciones`, `estandar-datos`, `gobernanza-datos`, `politica-datos`, `data-owner`, `data-steward`, `data-custodian`.

## 8. Relación con las clases 04 y 05 y la Actividad 2.1

| Paso de la Act. 2.1 | Clase |
|---|---|
| 1–3 escenario, dataset, fuentes con problemas de calidad | 03 (orienta la identificación de problemas) |
| 4 diagnóstico Accuracy/Completeness/Consistency en pandas | **03** |
| 5 validación, normalización, estandarización documentadas | **03** |
| 6–7 integración, Data Warehouse/Lake/virtualización, federación | 04 (Libro 2.5, pp. 60–71) |
| 8 agregación, clustering o clasificación supervisada | 04–05 |
| 9 IA o Blockchain para calidad, trazabilidad, auditoría, monitoreo | 05 (Libro 2.6.3, pp. 83–85) |
| 10–11 documento, notebook, dataset, APA 7 | transversal |

La clase no entrega una solución ni plantilla calificable, no añade criterios a la rúbrica y no reproduce el banco del cuestionario final.

## 9. Literatura externa usada

- DAMA International (2017). *DAMA-DMBOK: Data Management Body of Knowledge* (2.ª ed.). Technics Publications.
- ISO/IEC 25012:2008. *Software engineering — SQuaRE — Data quality model*.
- Wang, R. Y., & Strong, D. M. (1996). Beyond accuracy: What data quality means to data consumers. *Journal of Management Information Systems, 12*(4), 5–33.
- Elmasri, R., & Navathe, S. B. (2016). *Fundamentals of Database Systems* (7.ª ed.). Pearson.
- Batini, C., & Scannapieco, M. (2016). *Data and Information Quality*. Springer.
