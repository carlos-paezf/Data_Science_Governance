# Fase 3C · Plan académico de la Clase 04 «Integración de datos y arquitecturas analíticas»

Fecha de la sesión: 11 de enero de 2027 (`curso.js`). Baseline: `7659947` (fusión del PR #4). Rama: `feat/class-04-data-integration-architecture`.
Fuentes consultadas en `Campus_Virtual` (solo lectura). Las páginas son las del visor PDF; en el libro coinciden con la numeración impresa. Ningún documento institucional se copia al repositorio: se citan con página y se resumen con palabras propias.

## 1. Fuentes institucionales y su aporte

| Documento | Páginas | Qué respalda |
|---|---|---|
| Libro *Adquisición, gestión y gobernanza de datos* (V1) | 60–61 (2.5) | Integración = reunir los datos de la organización en un lugar con buena calidad, sin contradicciones y disponibles; Data Warehouse y Data Lake como centros de información; consolidación por ETL (Aramburu et al., 2023). **Federación**: los datos permanecen en sus fuentes y se consultan mediante vistas unificadas o virtualizadas, útil cuando replicar no es factible por seguridad, costo o rendimiento; autonomía de cada sistema fuente. Lista de técnicas de la sección. |
| Libro | 61–62 (2.5.1) | **Data Warehouse** (Inmon, 1990): integrado, histórico, no volátil, separado de los sistemas transaccionales; fuentes relacionales, planos, CSV, XML, hojas de cálculo; ~80 % de datos no estructurados según IBM (Jonker & Gomstyn, 2023). **ETL**: extraer, limpiar (duplicados, inconsistencias), normalizar a un modelo común y cargar (Walha et al., 2024). **Esquema en estrella**: tabla de hechos con medidas numéricas rodeada de dimensiones jerárquicas que permiten distintos niveles de agregación (Salem & Ben-Abdallah, 2015). |
| Libro | 63 (Figura 13) | Estrella de ventas: `hechos_ventas` con indicadores cuantitativos y dimensiones de tiempo, cliente, producto, vendedor y tienda. |
| Libro | 64–65 (2.5.2, Figura 14) | **Fusión de datos** con claves de unión (ID, código, fecha, atributo común) (Lagani et al., 2016); **Inner Join** (solo coincidencias), **Left Join**, **Outer Join** (todos los registros). **Agregación**: resumir con suma, promedio, conteo, máximo/mínimo agrupando por dimensiones (Cai et al., 2018); base de KPI e informes; una mala agregación puede introducir sesgo si mezcla poblaciones o periodos heterogéneos. |
| Libro | 66–67 (Tabla 6, Figura 15) | Criterios de agrupación, trazabilidad y verificación empírica de las agregaciones. **Transformación**: limpieza, duplicados, faltantes, formatos y unidades, nuevas variables, pivoteo; reglas de negocio documentadas y versionadas (Nithish et al., 2024); fechas a ISO `YYYY-MM-DD`. |
| Libro | 67–68 (2.5.3) | Métodos de federación: **compartición** (acceso bajo reglas, acuerdos, catálogos, controles), **intercambio** (transferencia con estándares, formatos y protocolos), **sincronización** (mantener los datos consistentes entre sistemas; riesgo de desincronización). |
| Libro | 68–70 | **MDM**: reglas para crear, modificar, validar, unificar y gobernar datos maestros; «fuente de verdad» única; identificador maestro único por cliente aunque aparezca en varios sistemas; ejemplo de tres sistemas con duplicados; **no corregir atributos incompletos por inferencia arbitraria**; con un atributo fuerte (correo) se elige un valor canónico (el nombre más completo o el del sistema más confiable). |
| Libro | 34–36 | Querying, minería de datos (clasificación, agrupamiento, reglas de asociación, anomalías; Kalita et al., 2025) y aprendizaje automático (aprender de los datos, clasificar, predecir); etapas de un proyecto de ML: preparar datos, seleccionar variables, entrenar y validar, implementar, monitorear. Ejemplo de 10 clientes con `churn`. |
| Libro | 38–39 | Ejemplo de segmentación con **k-means** y de un modelo simple de predicción de churn (regresión logística); el propio libro aclara que el objetivo no es la precisión del modelo. |
| Libro | 59 | Normalización estadística y escalado antes de ML (citado en la Clase 03; aquí se aplica a K-Means). |
| Libro | 80–81 | Data Lake: datos en formato original, sin estructura inicial; contraste con el Data Warehouse. |
| Libro | 91 (referencias) | Janssen et al. (2024) sobre la evolución hacia el **Data Lakehouse**: el libro solo lo cita en la bibliografía; en la clase se rotula como **profundización**. |
| Libro | 92–95 (glosario) | Agregación de Datos, Data Federation, Data Integration, Data Lake, Data Merging, ETL, Machine Learning, Metadatos. |
| Ruta de aprendizaje general | 2, 3, 4, 7 | Sección 2 «Gobernanza, calidad e integración»; pregunta problematizadora «¿Cómo operan los procesos de integración y federación de datos y qué ventajas ofrecen…?»; resultado: diseña procesos básicos de calidad e integración aplicando validación, normalización e integración o federación; contenidos: «Integración y federación de los datos». |
| Ruta general | 8–11 | Actividad 2.1: valor **50 %**, individual; rúbrica con criterios «Análisis de la calidad e integración» (30 %), «Aplicación de técnicas de preparación y análisis» (30 %: clustering o clasificación supervisada) «Diseño de la estrategia de gestión, integración y gobernanza» (25 %) y el documento técnico con sus evidencias (15 %, p. 10). La clase no añade criterios ni niveles. |
| Actividad 2.1 | 4 | **Paso 6**: integrar el dataset con una fuente adicional y describir procedimiento, técnicas (merging, transformación, agregación) y beneficios. **Paso 7**: estrategia con Data Warehouse, Data Lake o virtualización; mecanismos de federación, sincronización o data sharing; justificación técnica. **Paso 8**: agregación significativa y transformaciones; aplicar **una técnica** de **clustering** o de **clasificación supervisada**; analizar cómo la calidad y la integración influyen en el desempeño. |
| Actividad 2.1 | 3–5 | Pasos 3–5 (fuentes, diagnóstico de Accuracy/Completeness/Consistency, preparación) trabajados en la Clase 03; paso 9 (IA o Blockchain) queda para la Clase 05; paso 10 y criterios técnicos (documento PDF, APA 7, notebook ejecutado, dataset final, carpeta pública). |
| Acción formativa 2 | 1–4 | Foro no calificable sobre temas avanzados (sección 2.6). Contexto de la Clase 05, no contenido de esta clase. |

**Fechas.** La fecha de entrega de la Actividad 2.1 (19 ene. 2027) y la del cuestionario final (20–22 ene. 2027) provienen del calendario del curso (`curso.js`), no de los documentos institucionales consultados, que no fijan fechas. La clase lo indica así.

**Bloqueos registrados (sin cambios respecto de la Fase 3B).** No hay un documento «Ruta S2» en `Campus_Virtual`; la sección 2 se traza con la ruta general. El video institucional citado en la Actividad 2.1 no se consultó. Impacto: ninguno sobre los requisitos; ningún contenido depende de esas fuentes.

## 2. Distinción de contenidos

| Tipo | Qué incluye en esta clase | Cómo se rotula |
|---|---|---|
| Institucional | Integración y federación, ETL, Data Warehouse, Data Lake, estrella con hechos y dimensiones, Inner/Left/Outer Join, agregación, transformación, compartición/intercambio/sincronización, MDM y fuente de verdad, clustering y clasificación como técnicas de minería y ML, k-means. | Cita al libro con página. |
| Elaboración didáctica | Caso sintético de telecomunicaciones, Right y Cross Join, cardinalidad 1:1/1:N/N:M, expansión de filas, UNION/concat frente a JOIN, semántica de nulos SQL frente a pandas, los 10 pasos del laboratorio, criterios de comparación de arquitecturas, granularidad, aditividad de medidas, política de K-Means (escalado, empates, grupos vacíos), árbol con Gini, partición fija, fuga de información. | «Elaboración didáctica» en ampliaciones y guía. |
| Literatura externa | Lakehouse (Armbrust et al., 2021; Janssen et al., 2024), modelado dimensional y grano (Kimball & Ross, 2013), virtualización, CART y Gini (Breiman et al., 1984), k-means (Lloyd, 1982), métricas de clasificación, fuga de información (Kaufman et al., 2012). | «Profundización» o referencia explícita. |

**Accuracy en dos sentidos.** El libro llama «precisión (Accuracy)» a la dimensión de calidad (Clase 03). En clasificación, *Accuracy* es la proporción de predicciones correctas. La clase los separa en una diapositiva de contingencia, en el glosario y en la guía.

## 3. Resultados de aprendizaje de la clase

1. Distinguir integración física (consolidación) y lógica (federación, virtualización) y elegir según el escenario (Libro pp. 60–61, 67–69).
2. Ejecutar y explicar joins y uniones verticales, anticipando el número de filas a partir de la cardinalidad y detectando duplicación de métricas (Libro pp. 64–65; elaboración didáctica).
3. Integrar tres fuentes heterogéneas con un procedimiento trazable que conserva los originales e identifica rechazos, pendientes y conflictos (Libro pp. 62, 66–70; Act. 2.1 paso 6).
4. Comparar Data Warehouse, Data Lake, Lakehouse, federación y virtualización por capas, consumidores y controles de gobierno (Libro pp. 60–62, 67–69, 80; Act. 2.1 paso 7).
5. Diseñar una estrella simple declarando el grano y la aditividad de las medidas (Libro pp. 62–63; profundización).
6. Agregar y derivar variables sin fuga de información y aplicar K-Means y un árbol de decisión interpretando sus resultados (Libro pp. 34–39, 65; Act. 2.1 paso 8).

## 4. Sesión y temas (contador de presentación = 90 min)

Sesión de 120 min: ingreso 10, bloque 1 de 45, descanso 10, bloque 2 de 35, contingencia 10, cierre 10. La distribución inicial del encargo se ajusta solo en el bloque 2 (clustering 8 → 7 y Actividad 2.1 5 → 4) para dejar 1 min de cierre y 1 de recursos, igual que en las clases 01–03.

| Tema (`id`) | Min | Diapositivas | Fuente principal |
|---|---|---|---|
| `conexion` | 4 | introduccion, puente-clases | Clases 02–03 |
| `integracion` | 8 | integracion-federacion, compatibilidad-linaje | Libro 60–62, 66–67 |
| `joins` | 15 | fusion-joins (simulador), cardinalidad, union-vs-join, claves-nulas | Libro 64–65; didáctica |
| `arquitecturas` | 12 | arquitecturas-analiticas (comparador), metodos-federacion, eleccion-arquitectura | Libro 60–62, 67–69, 80 |
| `modelado` | 6 | esquema-estrella (laboratorio dimensional), datos-maestros | Libro 62–63, 68–70 |
| `pausa` | 10 | descanso | — |
| `lab` | 15 | laboratorio-integracion (10 pasos), laboratorio-agregacion, preparacion-variables | Libro 64–67; Act. 2.1 pasos 6 y 8 |
| `clasificacion` | 7 | aprendizaje-supervisado, arbol-decision (simulador), metricas-clasificacion | Libro 34–36, 39 |
| `clustering` | 7 | kmeans (simulador), interpretar-grupos | Libro 34, 38, 59 |
| `actividad` | 4 | actividad-21 | Act. 2.1 pasos 6–8; Ruta 8–9 |
| `close` | 1 | cierre | — |
| `resources` | 1 | recursos | — |

Contingencia (al final, con el contador de su tema): `contingencia-granularidad` (modelado) y `contingencia-accuracy` (clasificacion).

## 5. Dataset didáctico (fuente única: `tests/fixtures/c04/dataset.json`)

Generado por `tests/support/c04_build_fixture.py` (semilla fija, `--check` para comprobar que no se editó a mano). Operador de telecomunicaciones ficticio que extiende el escenario de servicios de la Clase 03:

- **CRM** (`crm_clientes`, grano cliente, 11 filas): `customer_id` C01–C10; C07 duplicado con dos variantes del nombre y el mismo correo.
- **ERP** (`erp_facturas`, grano factura = cliente × periodo, 15 filas): `id_cliente` entero (otro nombre y otro tipo de clave), `valor` como texto (una vacía), `tipo` R/B (codificación propia frente a Hogar/Empresa), una factura de un cliente inexistente (11), una sin cliente.
- **Soporte** (`soporte_tickets`, grano ticket, 8 filas): vinculación por correo (atributo fuerte, Libro p. 70) con mayúsculas y espacios; un ticket con correo de otra persona y referencia a C08 (conflicto de identidad) y uno sin cliente.
- **Catálogo** (`planes`) y **promociones** (relación N:M facturas–promociones por `plan_cod`).
- **Tabla analítica** (40 clientes sintéticos, una fila por cliente) para clustering (`consumo_mensual`, `tickets_6m`) y clasificación (`abandono` con `tickets_6m`, `meses_antiguedad`, `pagos_tardios`), con partición entrenamiento/prueba fija y estratificada (28/12).

Cubre: claves compatibles e incompatibles, nombres de columna distintos, diferencias de tipo, duplicados, entidades sin correspondencia, relaciones 1:N y N:M, conflictos semánticos (segmento CRM frente a tipo ERP) y diferencias de granularidad. No resuelve la Actividad 2.1: el estudiante trabaja con un dataset público propio y una fuente adicional de su elección.

Cálculos: `docs/fases/03c/especificacion-calculos.md`. Referencia independiente: `tests/support/c04_reference.py` → `tests/fixtures/c04/expected.json`. Motor de las simulaciones: `clases/04/integracion-motor.js`, probado contra `expected.json`.

## 6. Simulaciones

| Requisito | Simulación | Contenedor |
|---|---|---|
| RF-C04-03 | JOIN y cardinalidad: seis escenarios, cinco tipos, semántica SQL/pandas, conteos, expansión de sumas, SQL y pandas equivalentes | `#joinSim` |
| RF-C04-04 | Laboratorio de integración de 10 pasos con código sincronizado, reproducción, retroceso y reinicio | `#integrationLab` |
| RF-C04-05 | Comparador de arquitecturas (DW, Lake, Lakehouse, federación, virtualización) con escenarios; simulación pedagógica | `#archSim` |
| RF-C04-06 | Laboratorio dimensional: hechos, dimensiones, grano y error de granularidad | `#starSim` |
| RF-C04-07 | Agregación con pandas y SQL sincronizados, COUNT(*) frente a COUNT(col), filtros y variable derivada | `#aggLab` |
| RF-C04-08 | K-Means paso a paso con cálculo real, inercia y políticas explícitas | `#kmeansSim` |
| RF-C04-09 | Árbol de decisión didáctico con Gini, partición fija, matriz de confusión y métricas | `#treeSim` |

El Data Visual Lab no se enlaza: no se verificó un enlace estable para esta fase, por lo que no se duplica ni se referencia su motor.

## 7. Relación con las clases 03 y 05 y la Actividad 2.1

- Pasos 3–5 de la Actividad 2.1 (Clase 03: diagnóstico y preparación) son el requisito previo del paso 6: integrar datos sin validar arrastra los problemas a la tabla integrada.
- Pasos 6–8 se orientan aquí con preguntas guía, sin solución ni criterios nuevos; el notebook muestra técnicas sobre datos sintéticos que el estudiante adapta a su caso.
- El paso 9 (IA o Blockchain) y la sección 2.6 se desarrollan en la Clase 05; esta clase solo anticipa los recursos de ML que la Clase 05 retoma.

## 8. Literatura externa usada

- Armbrust, M., Ghodsi, A., Xin, R., & Zaharia, M. (2021). Lakehouse: A new generation of open platforms that unify data warehousing and advanced analytics. *CIDR 2021*.
- Breiman, L., Friedman, J., Olshen, R., & Stone, C. (1984). *Classification and regression trees*. Wadsworth.
- Kaufman, S., Rosset, S., Perlich, C., & Stitelman, O. (2012). Leakage in data mining: Formulation, detection, and avoidance. *ACM TKDD, 6*(4), 1–21.
- Kimball, R., & Ross, M. (2013). *The data warehouse toolkit* (3.ª ed.). Wiley.
- Lloyd, S. (1982). Least squares quantization in PCM. *IEEE Transactions on Information Theory, 28*(2), 129–137.
- Documentación oficial de pandas (`merge`, `concat`, `groupby`) y scikit-learn (`KMeans`, `DecisionTreeClassifier`, `train_test_split`, métricas).
