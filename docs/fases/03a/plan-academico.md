# Fase 3A · Plan académico de la Clase 02 «Transformación y gobernanza de datos»

Sesión del 21 dic. 2026, previa a la entrega de la Actividad 1.1 (27 dic. 2026). Este documento es una propuesta de planificación: no contiene texto institucional, solo referencias por documento y página (numeración del visor PDF). El análisis detallado de las fuentes es privado y no se publica.

Siglas: **Libro** = *Adquisición, gestión y gobernanza de datos* (Ediciones USTA Tunja); **Ruta S1** = descripción de la Actividad 1.1; **Ruta general** = ruta de aprendizaje general; **AF1** = Acción formativa 1 «Gestión de datos»; **Act. 2.1** = descripción de la Actividad 2.1 (solo para delimitar exclusiones).

## 1. Resultados de aprendizaje de la clase

Alineados con los criterios de la Actividad 1.1 (Ruta S1, p5–6) y con los resultados de la ruta (Ruta general, p4), sin modificarlos. «RA» remite a los resultados de la ruta general; los de la Sección 2 (RA4) quedan fuera.

| Id | Al finalizar la clase, el estudiante puede… | Criterio de la Actividad 1.1 | RA |
|---|---|---|---|
| R1 | Situar la transformación en el flujo de procesamiento y comparar ETL y ELT según dónde y cuándo se transforma. | Apoya limpieza (30 %) | RA3 |
| R2 | Aplicar tratamientos básicos de limpieza y estandarización mínima sobre una copia del conjunto, y justificar qué cambió, por qué y con qué impacto. | Data Cleansing y estandarización (30 %) | RA3 |
| R3 | Formular al menos cinco consultas descriptivas correctas (filtrar, agrupar, agregar, segmentar) e interpretar su resultado con numerador y denominador. | Consultas y análisis descriptivo (25 %) | RA3 |
| R4 | Redactar los elementos mínimos de gobernanza para un conjunto: estándar de datos, política de acceso y uso, y procedimiento de gestión con frecuencia de actualización y validaciones mínimas. | Gobernanza (20 %) | RA1, RA2 |
| R5 | Distinguir las responsabilidades del Data Owner y del Data Steward y asignarlas en un caso. | Gobernanza (20 %) | RA2 |
| R6 | Diferenciar **transformación técnica**, **calidad de datos** y **gobernanza organizacional**, y decidir cuál responde a cada problema. | Transversal | RA1, RA2 |

El criterio de Data Profiling (25 %) se trabajó en la Clase 01; la Clase 02 lo retoma como punto de partida, no lo reenseña.

## 2. Distinción central de la clase

| Eje | Pregunta que responde | Quién decide | Ejemplo en Telco Customer Churn (ilustrativo) | Dónde se aborda |
|---|---|---|---|---|
| **Transformación técnica** | ¿Cómo se convierte el dato crudo en un dato utilizable? | Quien construye el proceso (analista, ingeniería de datos) aplicando reglas ya definidas | Convertir `TotalCharges` a numérico, quitar espacios, unificar etiquetas «Yes/No», guardar la versión ajustada | Clase 02 (ETL/ELT, limpieza, consultas) |
| **Calidad de datos** | ¿Es el dato adecuado para el propósito? ¿Cómo se mide? | Se define por propósito; se evalúa con dimensiones e indicadores | Cuantificar completitud, consistencia y exactitud con umbrales de aceptación | Clase 01 (calidad por diseño, a nivel conceptual); Clase 03 (dimensiones y técnicas formales) |
| **Gobernanza organizacional** | ¿Quién decide, con qué reglas y quién responde? | Propietario del dato y estructura organizacional | Quién autoriza el uso del conjunto, con qué propósito, cada cuánto se actualiza, quién valida | Clase 02 (estándar, política, procedimiento, roles); Clase 05 (avanzada e IA) |

Ideas que la clase debe dejar claras: una transformación puede ejecutarse sin que exista gobernanza, pero entonces no queda justificada ni es repetible; la gobernanza no corrige datos, define reglas y responsables; la calidad no se «arregla» con limpiar (hay defectos de origen y de significado). El libro afirma que calidad y gobernanza no son lo mismo y deben trabajar juntas (Libro, p41). El libro titula «Gestión de Datos» al numeral 1.6 aunque su contenido es de gobernanza (Libro, p40); la clase usa **gestión** para el contexto de almacenamiento, recuperación y procesamiento (Libro, p22–25) y **gobernanza** para el numeral 1.6.

## 3. Secuencia de temas y minutos

Sesión de 120 min con la misma estructura que la Clase 01: contenido 80 + pausa 10 = 90 en los contadores; ingreso, contingencia (10) y cierre administrativo quedan fuera.

Ajustes frente a la propuesta orientativa (todo sigue sumando 90), con fundamento:

- **ETL/ELT 12 → 10 min.** El libro define ETL con brevedad (Libro, p60–62) y no define ELT (solo aparece como etiqueta, Libro, p13 y p26): el tiempo se concentra en la idea de transformación y se usa el ELT como comparación externa señalada.
- **Fundamentos 8 → 6 y conexión 5 → 4.** La Clase 01 ya cubrió ciclo de vida, perfilamiento y calidad por diseño; basta un puente.
- **Limpieza 20 → 18 antes del descanso y laboratorio 15 → 19 después.** La rúbrica pondera limpieza 30 % y consultas 25 % (Ruta S1, p5–6); la práctica con simulaciones concentra el tiempo tras la pausa, como en la Clase 01.
- **Gobernanza 10 → 12 y roles 5 → 6.** La rúbrica exige cuatro elementos y dos roles (Ruta S1, p3 y p6) y la actividad de gobernanza vale 20 %, sin plantilla en la fuente.
- **Actividad 5 → 5** (3 actividad + 1 cierre + 1 recursos).

| id del tema | Tema | Min |
|---|---|---|
| `conexion` | Conexión con la Clase 01 | 4 |
| `fund` | Fundamentos: del dato crudo al dato utilizable | 6 |
| `etl` | ETL y ELT | 10 |
| `limpieza` | Limpieza y estandarización mínima | 18 |
| `pausa` | Descanso | 10 |
| `lab` | Laboratorio de transformación y consultas | 19 |
| `gob` | Gestión y gobernanza | 12 |
| `roles` | Roles responsables | 6 |
| `actividad` | Actividad 1.1 | 3 |
| `close` | Cierre | 1 |
| `resources` | Recursos autónomos | 1 |
| | **Total (contenido 80 + pausa 10)** | **90** |

Los minutos son un presupuesto orientativo por tema para los contadores; no hay horarios por diapositiva. Las diapositivas de contingencia consumen la reserva de 10 min fuera del conteo, siguiendo el patrón de la Clase 01.

## 4. Diapositivas propuestas

Convenciones: **tipo** = académica (A) o administrativa (D); **contenido** = obligatorio (se presenta en vivo), complementario (se amplía en modo Estudio y guía, se puede omitir si falta tiempo) o contingencia (reserva). Orden de presentación; `title` definitivo se fija en la implementación. Total: **29 diapositivas** (26 en secuencia + 3 de contingencia).

| # | id | Tema | Título propuesto | Tipo | Contenido | Simulación |
|---|---|---|---|---|---|---|
| 1 | `introduccion` | `conexion` | Transformación y gobernanza de datos | D | Obligatorio | |
| 2 | `puente-clase-01` | `conexion` | Del diagnóstico a la decisión | A | Obligatorio | |
| 3 | `procesamiento-datos` | `fund` | Del dato crudo al dato utilizable | A | Obligatorio | |
| 4 | `tres-ejes` | `fund` | Transformar, evaluar calidad, gobernar | A | Obligatorio | |
| 5 | `etl-proceso` | `etl` | ETL: extraer, transformar, cargar | A | Obligatorio | |
| 6 | `elt-comparacion` | `etl` | ELT: ¿dónde y cuándo se transforma? (complemento externo) | A | Obligatorio | |
| 7 | `simulacion-etl-elt` | `etl` | Observa dónde ocurre la transformación | A | Obligatorio | **ETL vs. ELT** |
| 8 | `limpieza-concepto` | `limpieza` | Limpiar es decidir, no solo borrar | A | Obligatorio | |
| 9 | `faltantes-duplicados` | `limpieza` | Faltantes, duplicados e inconsistencias | A | Obligatorio | |
| 10 | `tipos-estandarizacion` | `limpieza` | Tipos, formatos y categorías: estandarización mínima | A | Obligatorio | |
| 11 | `bitacora-impacto` | `limpieza` | Registrar qué cambió, por qué y con qué impacto | A | Obligatorio | |
| 12 | `descanso` | `pausa` | 10 minutos | D | Obligatorio | |
| 13 | `simulacion-laboratorio-transformacion` | `lab` | Del dato crudo al dato ajustado | A | Obligatorio | **Laboratorio de transformación** |
| 14 | `consultas-recuperacion` | `lab` | Una consulta es una pregunta con filtro, grupo y medida | A | Obligatorio | |
| 15 | `simulacion-consultas` | `lab` | Consultar el conjunto ajustado | A | Obligatorio | **Consultas** |
| 16 | `interpretar-resultados` | `lab` | De la cifra a la interpretación | A | Obligatorio | |
| 17 | `gobernanza-concepto` | `gob` | Gobernanza: reglas, responsables y confianza | A | Obligatorio | |
| 18 | `pilares-marcos` | `gob` | Calidad, metadatos y seguridad dentro de un marco | A | Complementario | |
| 19 | `estandares-datos` | `gob` | Estándar de datos: formatos y codificación | A | Obligatorio | |
| 20 | `politicas-procedimientos` | `gob` | Política de acceso y uso, y procedimiento de gestión | A | Obligatorio | |
| 21 | `ciclo-gobernanza` | `gob` | Un ciclo, no un documento | A | Complementario | |
| 22 | `roles-owner-steward` | `roles` | Data Owner y Data Steward | A | Obligatorio | |
| 23 | `simulacion-caso-gobernanza` | `roles` | Asigna responsabilidades en un caso | A | Obligatorio | **Caso de gobernanza con roles** |
| 24 | `actividad` | `actividad` | Del dato crudo al dato gobernado | A | Obligatorio | |
| 25 | `sintesis` | `close` | Transformar con evidencia, gobernar con responsables | A | Obligatorio | |
| 26 | `recursos` | `resources` | Material de apoyo | D | Obligatorio | |
| 27 | `contingencia-eliminar-filas` | `limpieza` | Cuando eliminar filas cambia la población | A | Contingencia | |
| 28 | `contingencia-acceso-datos-personales` | `gob` | Política de acceso con datos personales | A | Contingencia | |
| 29 | `contingencia-linaje-herramientas` | `gob` | Linaje y herramientas de apoyo | A | Contingencia | |

Notas de contenido:

- **#4 `tres-ejes`** presenta la distinción de la sección 2 y es la diapositiva que debe retomar la síntesis (#25).
- **#6 `elt-comparacion`** es obligatoria por la secuencia curricular (Ruta S1 no la exige) pero debe rotularse como complemento de literatura externa (por ejemplo, Reis y Housley, 2022, ya usada en la Clase 01), con la advertencia de que la fuente institucional no define ELT.
- **#10 `tipos-estandarizacion`** cubre solo el mínimo (tipos, espacios, mayúsculas, formatos de fecha, nomenclatura, categorías); la validación, normalización y estandarización formales y las dimensiones medidas con indicadores pertenecen a la Clase 03.
- **#14–#16** usan la agregación solo de forma descriptiva (`groupby`, conteos, promedios); no se presenta como técnica de integración.
- **#18, #21 y #29** (marcos, ciclo y herramientas) son complementarias: el ciclo de gobernanza y la tabla de marcos se tratan a fondo en el modo Estudio.
- **#23** y **#22** incorporan Data Custodian y RACI solo como ampliación rotulada (sección 8); la fuente institucional exige únicamente Data Owner y Data Steward.
- **#24 `actividad`** orienta sin resolver la Actividad 1.1: resume pasos, evidencias y rúbrica y recuerda la declaración de uso de IA (Ruta general, p11); menciona el foro formativo «Gestión de datos» de la AF1, que no califica (AF1, p2).

## 5. Simulaciones

Cada una vive en `clases/02/simulaciones.js`, expone `AcademicSimulations.stop()`, usa datos sintéticos propios (no el CSV real de Kaggle) y declara sus límites. No se copia la lógica de las simulaciones de la Clase 01; se reutilizan los componentes de `shared/`.

| id | Qué permite observar | Límites declarados |
|---|---|---|
| `simulacion-etl-elt` | Un mismo lote pequeño recorre ETL y ELT: dónde se aplica la regla, qué se conserva del dato crudo y qué ocurre al cambiar una regla de negocio. | Modelo conceptual; no mide rendimiento ni representa un motor concreto; ELT es complemento externo. |
| `simulacion-laboratorio-transformacion` | Aplicar paso a paso operaciones de limpieza sobre una **copia** de una tabla sintética parecida a Telco (conversión de tipo, espacios, etiquetas, faltantes, duplicados) y ver el registro de cambios con conteos antes y después y el efecto sobre una tasa y un promedio. | Datos ficticios; las decisiones dependen del propósito; no sustituye el trabajo con el CSV real. |
| `simulacion-consultas` | Construir consultas (filtro, agrupación, medida), ver el equivalente en SQL y Pandas y revisar el denominador de cada cifra; incluye patrones de preguntas, no la solución de las cinco consultas de la actividad. | Tabla sintética y dialecto simplificado; no ejecuta SQL real. |
| `simulacion-caso-gobernanza` | Asignar a roles decisiones y tareas en un caso ficticio de una institución con datos dispersos (inspirado en la situación de la AF1, redactado de forma original): definir estándar, autorizar acceso, corregir duplicados, validar formatos, fijar frecuencia de actualización, auditar accesos. | Los roles varían entre organizaciones; la fuente institucional define Owner y Steward, y cualquier otro rol es ampliación rotulada. |

## 6. Conceptos

### 6.1 Conceptos de la Clase 01 que se reutilizan por id (no se redefinen)

`dato`, `evidencia`, `metadatos`, `unidad-analisis`, `granularidad`, `trazabilidad`, `linaje`, `ciclo-vida-dato`, `data-contract`, `fuente-datos`, `calidad-datos`, `validacion-esquema`, `regla-semantica`, `batch`, `streaming`, `extraccion-incremental`, `almacenamiento`, `data-warehouse`, `data-lake`, `oltp`, `olap`, `consulta-sql`, `data-profiling`, `estadistica-descriptiva`, `valores-faltantes`, `duplicados`, `cardinalidad`, `tipo-fisico-semantico`, `fuga-informacion`.

### 6.2 Conceptos nuevos propuestos

| id | Nombre | Origen |
|---|---|---|
| `procesamiento-datos` | Procesamiento de datos | Libro p24–26 |
| `transformacion-datos` | Transformación de datos | Libro p66–67, p94 |
| `etl` | ETL (extraer, transformar, cargar) | Libro p61–62, p95 |
| `elt` | ELT (extraer, cargar, transformar) | Complemento externo |
| `limpieza-datos` | Limpieza de datos (Data Cleansing) | Libro p21–22, p44, p93 |
| `imputacion` | Imputación de valores | Complemento externo (Libro p70 solo advierte contra inferencias arbitrarias) |
| `estandarizacion-datos` | Estandarización de datos (mínima) | Libro p59, p94 |
| `registro-transformaciones` | Registro de transformaciones | Libro p66–67, p44 |
| `consulta-descriptiva` | Consulta descriptiva | Libro p33–34, p37; Ruta S1 p3 y p5 |
| `segmentacion` | Segmentación y comparación | Ruta S1 p5 (nivel superior de la rúbrica); Libro p65 |
| `gestion-datos` | Gestión de datos | Libro p22 |
| `gobernanza-datos` | Gobernanza de datos | Libro p40, p95 |
| `marco-gobernanza` | Marco de gobernanza | Libro p41–42 |
| `principios-fair` | Principios FAIR | Libro p42–43 |
| `estandar-datos` | Estándar de datos | Libro p43 |
| `politica-datos` | Política de datos | Libro p43, p96 |
| `procedimiento-datos` | Procedimiento de datos | Libro p44 |
| `frecuencia-actualizacion` | Frecuencia de actualización | Ruta S1 p3 (no definida en el libro) |
| `control-acceso` | Control de acceso | Libro p24, p43, p68 |
| `seguridad-datos` | Seguridad de datos | Libro p41, p96 |
| `proteccion-datos-personales` | Protección de datos personales | Libro p16, p41, p44 (Ley 1581 de 2012; mención general, sin asesoría legal) |
| `data-owner` | Propietario de los datos (Data Owner) | Libro p41, p44 |
| `data-steward` | Administrador de datos (Data Steward) | Libro p41, p44 |
| `ciclo-gobernanza` | Ciclo de gobernanza de datos | Libro p44–45 |
| `data-custodian` | Custodio de datos (Data Custodian) | Complemento externo (DAMA-DMBOK2); opcional |
| `matriz-raci` | Matriz RACI | Complemento externo; opcional |

Los términos formales de calidad (precisión/exactitud, completitud, consistencia como métricas) y técnicas (validación, normalización) no se definen de nuevo: se enlazan a `calidad-datos` y se desarrollan en la Clase 03.

## 7. Qué se excluye por pertenecer a las clases 3 a 5

| Clase | Contenido excluido | Referencia |
|---|---|---|
| 03 · Calidad e integridad | Dimensiones formales con indicadores (precisión, completitud, consistencia), ISO/IEC 25012, validación, normalización y estandarización como técnicas formales, importancia de la calidad en ciencia de datos, diagnóstico de calidad de la Actividad 2.1 | Libro p56–60; Act. 2.1 p3–4 |
| 04 · Integración y arquitectura | Data Warehouse como arquitectura, esquema en estrella, fusión y joins, agregación como técnica de integración, federación, virtualización, compartición/intercambio/sincronización de datos, datos maestros | Libro p60–70; Act. 2.1 p3–4 |
| 05 · Gobernanza avanzada e IA | Web scraping, API avanzada, streaming y Big Data a escala, nube y Data Lake como arquitectura, IA y Blockchain en gobernanza, auditoría automatizada, casos del capítulo 2, minería de datos, clustering y aprendizaje automático | Libro p34–39, p71–91; Act. 2.1 p4–5 |

Ya cubierto en la Clase 01 y solo reutilizado: opciones de almacenamiento (Libro p26–33), ciclo de vida, fuentes y calidad por diseño (Libro p12–22).

## 8. Complementos de literatura externa (no son requisito institucional)

La fuente institucional (Ruta S1, p3 y p6; Libro, p41 y p44) fija como roles solo **Data Owner** y **Data Steward**. No menciona Data Custodian, RACI ni DAMA-DMBOK. Si se incluyen, deben rotularse «Ampliación de literatura externa» en todas las superficies (diapositiva, modo Estudio, guía y glosario):

- **Data Custodian y RACI:** presentados como una forma habitual de repartir tareas técnicas y de seguimiento, citando DAMA International (2017), *DAMA-DMBOK* (2.ª ed.), ya referenciado en la Clase 01. No son criterio de la rúbrica ni se evalúan.
- **ELT:** Reis y Housley (2022), *Fundamentals of Data Engineering*, ya referenciado en la Clase 01.
- **Imputación y operaciones de limpieza:** documentación oficial de Pandas.
- Verificar cada referencia externa contra su fuente antes de publicarla.

## 9. Trazabilidad: tema → documento y página

| Tema / diapositivas | Documento y página |
|---|---|
| Conexión y puente (#1–2) | Ruta S1 p2–3; Ruta general p3 y p5; Clase 01 (`clases/01/`) |
| Fundamentos del procesamiento (#3–4) | Libro p13 (Tabla 1), p22–26 (gestión y procesamiento, Figura 8), p41 (calidad y gobernanza) |
| ETL y ELT (#5–7) | Libro p60–62, p93 y p95 (ETL); p13 y p26 (etiqueta ETL/ELT sin definición); p25 (Tabla 2, procesamiento por lotes); p58 (validación en ETL); p100 (referencia sobre transformación en ETL). ELT: complemento externo |
| Limpieza y estandarización mínima (#8–11, #27) | Libro p21–22 (profiling y cleansing antes de cargar), p44 (procedimiento de limpieza), p57–58 (faltantes y duplicados como defectos), p59 y p94 (estandarización), p62 y p66–67 (transformación, Figura 15), p70 (no inferir arbitrariamente), p93 (glosario); Ruta S1 p3 y p5 |
| Laboratorio de transformación (#13) | Ruta S1 p3 (pasos 1.3–1.4); Libro p21–22, p66–67 |
| Consultas y análisis descriptivo (#14–16) | Libro p24, p33–34 y p37 (consulta, ejemplo con Pandas), p65–66 (agregación y sesgo, uso descriptivo), p94 y p96 (glosario); Ruta S1 p3 y p5–6 (≥5 consultas) |
| Gobernanza: concepto, pilares y marcos (#17–18) | Libro p11, p40 (niveles), p41–42 (pilares, Tabla 4), p95 (glosario) |
| Estándares, políticas, procedimientos (#19–20, #28) | Libro p43 (estándares y políticas), p44 (procedimientos), p16, p41 y p44 (Ley 1581 y GDPR); Ruta S1 p3 |
| Ciclo de gobernanza (#21) | Libro p44–45 (Figura 12) |
| Herramientas y linaje (#29) | Libro p46–47 (Tabla 5) |
| Roles (#22–23) | Libro p40–41 y p44; Ruta S1 p3 y p6; Libro p48–50 (casos, como inspiración); Libro p51 (lectura sobre responsabilidad); AF1 p2–3 |
| Actividad, cierre y recursos (#24–26) | Ruta S1 p1–6; Ruta general p5–7 y p11–12; AF1 p2–4 |
| Exclusiones (sección 7) | Libro p34–39, p56–91; Act. 2.1 p2–6 |

## 10. Hallazgos de las fuentes que condicionan el diseño

1. ELT no se define en el libro (solo etiqueta en p13 y p26). Es complemento externo rotulado.
2. ETL y transformación se definen en el capítulo 2 (2.5), cuyo foco (almacén, integración, federación) corresponde a la Clase 04. La Clase 02 los toma como patrón de procesamiento y transformación.
3. Roles institucionales: solo Data Owner y Data Steward. Custodian y RACI son ampliación externa.
4. «Normalización» tiene varios sentidos en el libro (relacional, de valores, escalado) y «estandarización» significa formato y unidad, no puntuación z. La clase fija el sentido y avisa de la diferencia.
5. El numeral 1.6 se titula «Gestión de Datos» pero trata gobernanza; el índice del libro está desfasado una página en varias secciones (se cita por visor).
6. La Ruta general trae en su primer párrafo una descripción de plantilla que no corresponde a la asignatura (p2); la Ruta S1 remite a un «punto 8» inexistente (p3). Se usan sus listas de competencias, resultados y pasos, y se avisa al estudiante.
7. El texto de gobernanza (5–6 líneas) carece de plantilla y de criterios de «frecuencia de actualización» y «validaciones mínimas» en la fuente: la clase debe ofrecer criterios y ejemplos propios sobre un caso distinto del entregable, sin resolver la actividad.

## 11. Criterios de aceptación sugeridos para la implementación

- `topics` suman 90 y `slides` coinciden con `data-title` del DOM; ids en kebab-case y estables.
- Conceptos nuevos validados por `validate-content`; ninguno redefine un concepto de la Clase 01.
- Cada simulación declara sus límites y usa datos sintéticos; ninguna contiene datos del CSV de Kaggle.
- Toda superficie que mencione Custodian, RACI o ELT los rotula como complemento externo.
- La guía `guia-repaso.md` conserva las citas por documento y página y no copia texto institucional.
