# Fase 3D · Plan académico · Clase 05 «Gobernanza avanzada e inteligencia artificial»

Sesión: 18 de enero de 2027 (calendario del curso, `curso.js`). Base: `32c6619` (PR #5 fusionado). Rama: `feat/class-05-advanced-governance-ai`.

## 1. Fuentes consultadas (Campus_Virtual, solo lectura)

Las fuentes se leyeron directamente en los originales (texto extraído con PyMuPDF y páginas renderizadas para las tablas y figuras en imagen). Las páginas son las impresas, que coinciden con las del PDF.

| Fuente | Páginas | Uso en la clase |
|---|---|---|
| Libro institucional *Adquisición, gestión y gobernanza de datos* (2026), §2.6 «Temas avanzados» | 71–90 | Eje de la clase |
| — §2.6.1 Técnicas avanzadas de adquisición | 71–79 | Web scraping, integración de API, Data Streaming (Tabla 7, p. 73; Figura 16, p. 72); ejemplos a–c (pp. 74–79); retos del scraping (p. 76) |
| — §2.6.2 Técnicas avanzadas de gestión | 79–83 | Big Data (volumen, variedad, velocidad), nube, Data Lake en formato original (Tabla 8, p. 81); capas lógicas cruda / procesada / lista para análisis (ejemplo c, p. 83). Los nombres «bronce/plata/oro» son profundización |
| — §2.6.3 Tendencias emergentes en gobernanza | 83–85 | IA para validación, clasificación y detección de anomalías; Blockchain para registro y trazabilidad (Figura 18, p. 84; Tabla 9, p. 85) |
| — §2.6.4 Estudios de caso | 85–90 | Caso 1 (precios: scraping, API, Kafka), caso 2 (Data Lake híbrido en salud), caso 3 (IA + Blockchain en trazabilidad de alimentos): caso 1 etapas I–VIII (pp. 86–87), caso 2 I–VII (p. 88), caso 3 I–V (p. 89) |
| — Minería de datos y aprendizaje automático | 34–35 | Detección de anomalías como técnica de minería; pasos de un proyecto de ML |
| — Gobernanza: roles y políticas | 41, 43–44, 46 | Data Owner y Data Steward (nombrados en p. 41, definidos en p. 44); políticas éticas de IA y auditoría continua (p. 43); caracterización de anomalías y auditoría de datos (p. 44); trazabilidad y linaje (p. 46) |
| — Calidad y modelos | 55, 57, 65 | Mala calidad → sesgos en modelos de ML (p. 55); incompletitud → ruido y errores en modelos predictivos (p. 57); sesgo por mala agregación (p. 65) |
| — Glosario | 92 | Blockchain, Big Data |
| Acción Formativa 2 «Temas avanzados en la adquisición, gestión y gobernanza de datos» | 2–4 | Foro en el apartado Juzgar, **sin incidencia en la calificación**; situación de una empresa comercial (scraping, API, flujos, multicloud); pregunta orientadora; 3 criterios de participación; lecturas: §2.6 y Abraham et al. (2019), Janssen et al. (2020), Paparova et al. (2023), Tonnarelli et al. (2025) |
| Actividad 2.1 «Calidad, integración y gobernanza de datos en un entorno distribuido» (PDF y `2-1.docx`, mismo contenido en imagen) | 2–8 | 50 % (p. 2); pasos 1–8 (pp. 2–4); **paso 9** (pp. 4–5); paso 10 y evidencias (p. 5); criterios técnicos (p. 5); recursos, incluida la AF2 (p. 6); rúbrica de 4 criterios 30/30/25/15 % (pp. 7–8) |
| Ruta de aprendizaje general | 3, 4, 7–11 | Preguntas problematizadoras de la sección 2 (p. 3); resultados de aprendizaje (p. 4); temas de la sección 2 (p. 7); AF2 sin incidencia (p. 8); Act. 2.1 50 % y su rúbrica (pp. 8–10); cuestionario final 10 % (pp. 10–11); **política de uso transparente de IA en los trabajos** (p. 11) |

**Paso 9 (verbatim del verbo):** «Explica cómo una tecnología emergente (Inteligencia Artificial o Blockchain) podría fortalecer la estrategia de calidad, integración y gobernanza propuesta mediante aspectos como: a) Automatización de controles de calidad. b) Trazabilidad. c) Auditoría. d) Monitoreo de los datos.»

Lo que se desprende de la fuente:
- El paso pide una **explicación** de cómo la tecnología **podría** fortalecer la estrategia propuesta. No exige implementar IA ni Blockchain.
- Se elige **una** tecnología.
- Los aspectos a)–d) son orientativos («aspectos como»).
- La rúbrica (criterio de 25 %) valora «el aporte de tecnologías emergentes al fortalecimiento del proceso».

La clase no cambia ese alcance. Las simulaciones de la clase ilustran conceptos, pero no son una exigencia de la actividad.

**Fechas:**
- 19 de enero de 2027 (entrega de la Act. 2.1) y 20–22 de enero de 2027 (cuestionario final): calendario del curso (`curso.js`); los documentos institucionales no fijan esas fechas.
- Ponderaciones institucionales: Act. 1.1 40 %, Act. 2.1 50 %, cuestionario 10 % (Ruta general, p. 11).

**Limitación:** las tablas 7–9 y las figuras 16–18 son imágenes. Se leyeron renderizadas y se citan por página, pero no se copian al repositorio público.

## 2. Distinción de fuentes en el contenido

| Rótulo | Qué cubre |
|---|---|
| **Institucional** | Técnicas de adquisición y gestión (§2.6.1–2.6.2); IA para validación, clasificación y detección de anomalías y Blockchain para trazabilidad (§2.6.3); estudios de caso (§2.6.4); roles Owner y Steward (pp. 41 y 44); ETL (glosario, pp. 92–95); auditoría (pp. 43–44); calidad → sesgos en modelos (p. 55); AF2; Act. 2.1; Ruta general |
| **Elaboración didáctica** | Datasets sintéticos y experimentos; simulaciones; caso integrador y su máquina de estados; umbrales ilustrativos; separación entre automatización determinista e IA; distinción entre anomalía y error |
| **Profundización (literatura externa, §9)** | Errores de etiquetado y aprendizaje con etiquetas ruidosas; fuga de información; Isolation Forest; z-score e IQR como detectores; data drift y concept drift; PSI y KS; funciones hash (FIPS 180-4), cadenas de hashes, firma digital y consenso; CDC; Data Custodian (ya rotulado así en la Clase 02) |

Matiz obligatorio:
- El libro describe Blockchain como registro «que nunca puede ser alterada» (p. 83) y que «asegura integridad e inmutabilidad» (Tabla 9, p. 85). La clase lo cita y precisa: la inmutabilidad es práctica y depende de supuestos (red distribuida, consenso, mayoría honesta, anclajes externos). Un hash prueba que un dato no cambió respecto de un valor previo; no prueba que el dato sea verdadero.
- De igual modo, la IA «automatiza» la validación (p. 90); la **supervisión humana** es criterio didáctico de la clase, no cita del libro: una alerta no es un error confirmado.

## 3. Resultados de aprendizaje de la sesión

1. Explicar las técnicas avanzadas de adquisición (scraping, API, streaming) y gestión (Big Data, nube, Data Lake) y sus controles de trazabilidad y versión.
2. Explicar con evidencia experimental cómo la calidad del entrenamiento y de los datos de inferencia condiciona el rendimiento de un modelo.
3. Aplicar y comparar reglas, métodos estadísticos e Isolation Forest para detectar anomalías, y distinguir una anomalía de un error.
4. Diferenciar automatización determinista de IA y evaluar su uso en procesos de calidad y gobernanza con supervisión humana.
5. Explicar hashes, encadenamiento, verificación y los límites de Blockchain.
6. Interpretar indicadores de monitoreo (PSI, KS, nulos, rendimiento) y distinguir data drift, concept drift, problema de calidad y degradación.
7. Proponer controles, responsables y acciones de auditoría en un caso integrador.
8. Integrar las cinco clases y completar de forma autónoma los componentes pendientes de la Actividad 2.1, sin una solución modelo.

## 4. Plan de sesión (120 min; el contador de presentación cubre 90)

Estructura: ingreso 10 · primer bloque 45 · descanso 10 · segundo bloque 35 · contingencia 10 · cierre 10.

| Tema (id) | Min | Tipo | Diapositivas |
|---|---|---|---|
| Conexión con las clases 01–04 (`conexion`) | 4 | obligatorio | introducción; del modelo al gobierno |
| Adquisición y gestión avanzada (`avanzadas`) | 8 | obligatorio | flujo de adquisición avanzada (simulación); Big Data, nube y Data Lake con capas |
| Calidad para Machine Learning (`calidad-ml`) | 13 | obligatorio | laboratorio de calidad y modelo (simulación); problemas de calidad que afectan a un modelo; entrenamiento frente a inferencia |
| IA aplicada a calidad y gobernanza (`ia-gobernanza`) | 10 | obligatorio | detector de anomalías (simulación); anomalía no es error; automatizar con supervisión |
| Blockchain y trazabilidad (`blockchain`) | 10 | obligatorio | cadena de hashes (simulación); qué garantiza y qué no |
| Descanso (`pausa`) | 10 | administrativo | descanso |
| Monitoreo y auditoría (`monitoreo`) | 7 | obligatorio | monitor de distribuciones (simulación); drift, calidad y degradación |
| Caso integrador (`caso`) | 15 | obligatorio | comité de gobernanza (simulación); roles, evidencias y decisiones; Acción Formativa 2 |
| Actividad 2.1 (`actividad`) | 7 | obligatorio | paso 9 y ruta completa 1–10 |
| Repaso general (`repaso`) | 4 | obligatorio | mapa de las cinco clases |
| Cierre (`close`) | 1 | administrativo | cierre |
| Recursos (`resources`) | 1 | complementario | recursos autónomos |
| Contingencia | — | contingencia | una variable que llega del futuro (fuga seria, E7); un hash no es una blockchain |

**Ajuste frente a la distribución inicial:** Actividad 2.1 pasa de 8 a 7 min y repaso de 5 a 4 min, para reservar 1 min a cierre y 1 a recursos, igual que en las clases anteriores. Motivo: la Act. 2.1 ya se orientó en las clases 03 y 04 (pasos 3–8); aquí se añade el paso 9 y la consolidación, que se dejan en Estudio para consulta anticipada.

**Obligatorio y complementario:**
- La profundidad de las ampliaciones (fórmulas de PSI y KS, SHA-256, aprendizaje con etiquetas ruidosas) es complementaria: no se expone completa en la sesión.
- La guía y el notebook amplían; el repaso global es autónomo.

## 5. Datos y cálculos

Ver `docs/fases/03d/especificacion-experimental.md`.

Datasets sintéticos del operador ficticio de telecomunicaciones (continuidad con la Clase 04):
- D1, clientes para el modelo de abandono;
- D2, eventos de facturación con anomalías conocidas;
- D3, ventanas de monitoreo;
- D4, cadena de evidencias;
- flujo de adquisición.

Patrón de las clases 03 y 04:
- generador con semilla;
- artefacto de experimentos con scikit-learn;
- referencia independiente en Python puro;
- motor JS probado contra la referencia.

## 6. Simulaciones

| Requisito | Simulación | Contenedor |
|---|---|---|
| RF-C05-03 | Flujo de adquisición avanzada: fuente → captura → procesamiento lote o flujo (ETL institucional por glosario; ELT profundización; la ventana de 5 min con tolerancia de 2 min es elaboración didáctica) → almacenamiento por capas → validación → trazabilidad con hash de lote | `#acqSim` |
| RF-C05-04 | Laboratorio de calidad y modelo: experimentos E0–E6r y escenarios de inferencia I1–I3 con matrices y métricas precalculados por scikit-learn | `#mlQualityLab` |
| RF-C05-05 | Detector de anomalías: reglas, z/IQR (en vivo) e Isolation Forest (precalculado) | `#anomalySim` |
| RF-C05-06 | Cadena de hashes: SHA-256, verificación, alteración, reencadenamiento y anclaje | `#chainSim` |
| RF-C05-07 | Monitor de distribuciones y del modelo: W1–W5, PSI, KS, nulos y rendimiento | `#monitorSim` |
| RF-C05-08 | Comité de gobernanza: caso integrador con estado y registro de decisiones | `#caseSim` |

El Data Visual Lab no se enlaza ni se duplica, igual que en la Clase 04.

## 7. Acción Formativa 2 y Actividad 2.1

**AF2** (foro, sin calificación):
- La diapositiva y la ampliación del caso conservan la pregunta orientadora y los tres criterios, citados de las pp. 2–3.
- El caso integrador sirve de insumo de discusión, sin redactar una intervención modelo.
- Se recuerda la política de uso transparente de IA (Ruta general, p. 11).

**Act. 2.1, ruta completa:**
- Consolida la orientación de las clases 03 (pasos 3–5), 04 (6–8) y 05 (9–10).
- Paso 9: preguntas guía por aspecto a)–d) sin respuesta modelo.
- Paso 10: documento (contexto, metodología, análisis técnico, resultados) y evidencias (notebook ejecutado, dataset final, carpeta en Drive o SharePoint con enlace público). Ítem 11 «Criterios técnicos»: PDF y APA 7. La actividad es individual.
- Rúbrica de cuatro criterios citada sin añadir criterios.
- Disponible en modo Estudio y en recursos antes de la sesión.

## 8. Repaso global (RF-C05-13)

Página `repaso.html` en la raíz del portal, que lee `curso.js` y los datos de cada clase, sin datos de clase en `shared/`. Incluye:
- mapa conceptual de las cinco clases;
- resultados de aprendizaje;
- conceptos esenciales por clase (por id del catálogo);
- accesos a ampliaciones, guías y laboratorios;
- modo de preguntas formativas que reutiliza el banco existente, filtrable por clase y tema, rotulado como formativo y no oficial;
- un conjunto breve de preguntas integradoras nuevas, como tema `repaso` de la Clase 05.

Calendario: cuestionario final 20–22 ene. 2027, 10 %.

## 9. Literatura externa (profundización)

- Breck, E., Cai, S., Nielsen, E., Salib, M., & Sculley, D. (2017). The ML test score: A rubric for ML production readiness and technical debt reduction. *IEEE International Conference on Big Data*, 1123–1132.
- Chandola, V., Banerjee, A., & Kumar, V. (2009). Anomaly detection: A survey. *ACM Computing Surveys, 41*(3), 15.
- Gama, J., Žliobaitė, I., Bifet, A., Pechenizkiy, M., & Bouchachia, A. (2014). A survey on concept drift adaptation. *ACM Computing Surveys, 46*(4), 44.
- Haber, S., & Stornetta, W. S. (1991). How to time-stamp a digital document. *Journal of Cryptology, 3*(2), 99–111.
- Kaufman, S., Rosset, S., Perlich, C., & Stitelman, O. (2012). Leakage in data mining: Formulation, detection, and avoidance. *ACM Transactions on Knowledge Discovery from Data, 6*(4), 15.
- Liu, F. T., Ting, K. M., & Zhou, Z.-H. (2008). Isolation forest. *Eighth IEEE International Conference on Data Mining*, 413–422.
- Mehrabi, N., Morstatter, F., Saxena, N., Lerman, K., & Galstyan, A. (2021). A survey on bias and fairness in machine learning. *ACM Computing Surveys, 54*(6), 115.
- Nakamoto, S. (2008). *Bitcoin: A peer-to-peer electronic cash system*.
- Narayanan, A., Bonneau, J., Felten, E., Miller, A., & Goldfeder, S. (2016). *Bitcoin and cryptocurrency technologies*. Princeton University Press.
- National Institute of Standards and Technology. (2015). *Secure Hash Standard (SHS)* (FIPS PUB 180-4).
- Northcutt, C., Jiang, L., & Chuang, I. (2021). Confident learning: Estimating uncertainty in dataset labels. *Journal of Artificial Intelligence Research, 70*, 1373–1411.
- Rabanser, S., Günnemann, S., & Lipton, Z. (2019). Failing loudly: An empirical study of methods for detecting dataset shift. *Advances in Neural Information Processing Systems, 32*.
- Sambasivan, N., Kapania, S., Highfill, H., Akrong, D., Paritosh, P., & Aroyo, L. M. (2021). «Everyone wants to do the model work, not the data work»: Data cascades in high-stakes AI. *CHI '21*.
- Sculley, D., et al. (2015). Hidden technical debt in machine learning systems. *Advances in Neural Information Processing Systems, 28*.
- Siddiqi, N. (2006). *Credit risk scorecards: Developing and implementing intelligent credit scoring*. Wiley. (Origen del PSI.)
- Lecturas de la AF2 (institucionales por inclusión en la acción formativa): Abraham, Schneider y vom Brocke (2019); Janssen, Brous, Estevez, Barbosa y Janowski (2020); Paparova, Aanestad, Vassilakopoulou y Bahus (2023); Tonnarelli et al. (2025).


## 10. Correcciones tras la planificación conjunta

Se aplicaron las correcciones de cita B26 y la decisión B27/B28 de `revision-planificacion.md`. La diapositiva `ruta-actividad` presenta una matriz de **mapeo** del paso 9: filas a)–d); columnas «qué aporta la IA», «qué aporta Blockchain», «qué no garantiza» y «qué evidencia se pide». No contiene texto redactado como respuesta. En sesión se proyectan E3, E6, E1/E1r e I2 (laboratorio) y W2 y W4 (monitoreo); el resto queda en Estudio.
