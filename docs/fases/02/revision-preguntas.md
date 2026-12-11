# Revisión independiente de preguntas de Clase 01

Revisión de clases/01/config.js frente a la guía de repaso, secciones 04–20, y al catálogo de conceptos. Alcance: contenido de las 16 preguntas, respuestas, explicaciones y referencias. No equivale a una prueba completa de interfaz.

| Preguntas | Bloque | Resultado |
|---|---|---|
| fund-01, fund-02 | Fundamentos | Respuestas sobre contexto y evidencia coherentes con la guía. Distractores mejorados. |
| acq-01, acq-02 | Adquisición | Unidad de análisis y exclusión de información futura correctas. El concepto asignado a acq-02, trazabilidad, existe pero no explica específicamente fuga temporal. |
| src-01, src-02 | Fuentes y mecanismos | Distinción fuente/SQL y recorrido de paginación coherentes con la guía. Los conceptos fuente y API existen. |
| quality-01, quality-02 | Calidad | Las respuestas distinguen reglas de negocio y tipo técnico. El enlace a perfilamiento es relacionado, pero no define específicamente validación semántica ni exactitud. |
| stream-01, stream-02 | Procesamiento | Espera por disparador y crecimiento de cola de cuatro eventos por segundo coherentes bajo el modelo ideal indicado. |
| store-01, store-02 | Almacenamiento | OLTP para pagos y función de catálogo son respuestas razonables; metadatos explica parcialmente el segundo caso. |
| case-01, case-02 | Caso empresarial | Unidad de cliente y distinción entre asociación y causalidad correctas. El concepto evidencia es general y no desarrolla causalidad. |
| profile-01, profile-02 | Perfilamiento | Una cadena con espacios no es necesariamente nula; duplicated con subset compara la clave indicada. Referencias a faltantes y duplicados correctas. |

## Evidencia y límites

- Hay dos preguntas por cada uno de los ocho bloques sustantivos identificados. Actividad, cierre y recursos no añaden preguntas.
- Cada pregunta tiene identificador, tema, opciones, índice de respuesta, explicación y conceptId. La prueba node tests/questions-contract-test.mjs pasó y comprueba existencia de identificadores conceptuales; no demuestra pertinencia académica ni navegación visual.
- Hay interpretación de código en profile-02 y cálculo de resultados en stream-02. La evaluación de resultados de perfilamiento a partir de una muestra concreta sigue limitada; algunos distractores, por ejemplo case-01 y stream-01, siguen siendo fácilmente descartables.
- Los enlaces se generan en shared/presentation/v3.js y shared/quiz/quiz.js. La presencia de un destino no acredita que el navegador desplace correctamente al concepto insertado dinámicamente. Deben probarse apertura, recarga y foco con datos reales.
- No se identificó una respuesta correcta materialmente errónea en esta revisión. La pertinencia parcial de los enlaces señalados y la falta de pruebas integradas impiden declarar RF-209 verificado.
