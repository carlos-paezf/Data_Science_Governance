# RC-07 · Revisión dirigida de opciones de preguntas formativas (Fase 4B)

> Revisión realizada por un **agente (Sonnet), no por una persona**. No sustituye el VoBo del docente; las preguntas de la sección «Necesitan VoBo humano» requieren decisión humana antes del cierre.

## Método

1. Se extrajeron las opciones cuyo texto cambió entre `61a37c8` y `51228a1` (Fase 4): 188 opciones en 99 preguntas (Clases 01–05).
2. Cada opción se leyó junto con el enunciado, el código (si lo había), la retroalimentación de la opción y la justificación, verificando: plausibilidad, precisión conceptual, ambigüedad, una sola respuesta defendible, calidad del distractor, relleno irrelevante y pistas (absolutos solo en distractores, repetición literal del enunciado solo en la correcta, coletillas idénticas).
3. Comprobaciones numéricas puntuales (min-max de c03-lab-02, 172/215, 207/212 y 204/208, reglas SQL de c03-integridad-03, 24 combinaciones de c04-joins-04, accuracy/recall de c04-clasificacion-06).
4. Un script (`tmp/rc07-hints.mjs`) señaló solapamientos léxicos y absolutos para priorizar la lectura; todo hallazgo se confirmó manualmente.
5. Sólo se editó texto de opciones; la Clase 05 se corrigió en la fuente `scripts/c05/preguntas/ajustes.mjs` y se regeneró con `scripts/c05/preguntas/gen-preguntas.mjs`.
6. Invariantes: `tmp/rc07-inv.mjs` compara con HEAD id, respuesta, enunciado, concepto, tema, diapositiva, dificultad, tipo, justificación, código, número de opciones y retroalimentación: 0 diferencias; solo cambian los textos de las 15 opciones corregidas.

## Resultado por clase

| Clase | Preguntas con opciones editadas en Fase 4 | Opciones editadas | Opciones CORREGIDAS ahora |
|---|---|---|---|
| 01 | 17 | 27 | 1 |
| 02 | 9 | 33 | 3 |
| 03 | 31 | 35 | 2 |
| 04 | 23 | 74 | 5 |
| 05 | 19 | 19 | 4 |

Total: 15 opciones corregidas; ninguna cambia la respuesta correcta ni la interpretación de la pregunta, por lo que no afectan a intentos previos guardados por id.

## Opciones revisadas

| Pregunta | Opción | Veredicto | Motivo |
|---|---|---|---|
| fund-03 | 0 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| acq-01 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| acq-01 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| acq-01 | 2 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| src-02 | 1 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| src-02 | 2 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| src-03 | 2 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| src-04 | 0 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| src-04 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| stream-01 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| stream-01 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| stream-01 | 2 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| stream-01 | 3 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| store-04 | 3 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| case-01 | 1 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| profile-01 | 1 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| activity-02 | 0 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| close-02 | 3 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| fund-05 | 0 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| src-05 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| src-05 | 2 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| acq-05 | 3 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| profile-09 | 1 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| stream-09 | 0 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| stream-12 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| stream-12 | 2 | CORREGIDA | absoluto de relleno («de ningún tipo»); sustituido por la idea errónea típica (flujo sin fin) |
| stream-12 | 3 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-limpieza-05 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-limpieza-05 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-limpieza-05 | 2 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-limpieza-05 | 3 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-limpieza-07 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-limpieza-07 | 2 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-limpieza-07 | 3 | CORREGIDA | coletilla irrelevante («y en los informes»); ahora justifica la falacia |
| c02-limpieza-08 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-limpieza-08 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-lab-06 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-lab-06 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-lab-06 | 2 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-lab-06 | 3 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-gob-05 | 0 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-gob-05 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-gob-05 | 2 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-gob-05 | 3 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-gob-07 | 0 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-gob-07 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-gob-07 | 2 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-gob-07 | 3 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-roles-04 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-roles-04 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-roles-04 | 2 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-roles-04 | 3 (correcta) | CORREGIDA | «la fuente» ambigua tras acortar; se restituye «fuente institucional» |
| c02-actividad-01 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-actividad-01 | 1 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-actividad-01 | 2 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-actividad-01 | 3 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-close-02 | 0 | CORREGIDA | coletilla irrelevante («y el tablero»); ahora expresa la falacia real (ocultar detalle) |
| c02-close-02 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-close-02 | 2 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c02-close-02 | 3 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-close-01 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-close-02 | 3 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-fund-01 | 3 (correcta) | CORREGIDA | repetía literal «contar clientes/contactarlos» del enunciado solo en la correcta |
| c03-fund-02 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-fund-02 | 1 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-fund-02 | 2 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-fund-02 | 3 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-fund-04 | 1 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-fund-05 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-fund-06 | 0 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-fund-07 | 2 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-fund-11 | 0 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-indicadores-01 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-indicadores-02 | 0 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-indicadores-04 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-indicadores-07 | 2 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-indicadores-08 | 2 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-indicadores-11 | 0 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-integridad-02 | 3 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-integridad-03 | 3 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-integridad-05 | 1 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-integridad-06 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-integridad-07 | 1 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-integridad-09 | 1 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-lab-01 | 3 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-lab-02 | 1 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-lab-03 | 0 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-lab-05 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-monitoreo-01 | 0 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-monitoreo-02 | 2 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-monitoreo-02 | 3 (correcta) | CORREGIDA | repetía literal las cifras 99,5/99,0 del enunciado solo en la correcta |
| c03-monitoreo-03 | 2 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-monitoreo-05 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-actividad-01 | 2 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c03-actividad-03 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-conexion-01 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-conexion-01 | 3 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-conexion-03 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-joins-04 | 3 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-joins-06 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-joins-06 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-joins-06 | 2 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-joins-06 | 3 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-arquitecturas-01 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-arquitecturas-01 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-arquitecturas-01 | 2 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-arquitecturas-01 | 3 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-arquitecturas-06 | 0 | CORREGIDA | «siempre … todo uso» solo en distractores (pista de absoluto) |
| c04-arquitecturas-06 | 1 | CORREGIDA | «siempre» solo en distractores (pista de absoluto) |
| c04-arquitecturas-07 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-arquitecturas-07 | 1 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-arquitecturas-07 | 2 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-arquitecturas-07 | 3 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-modelado-03 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-modelado-03 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-modelado-03 | 2 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-modelado-03 | 3 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-modelado-04 | 0 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-modelado-04 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-modelado-04 | 2 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-modelado-04 | 3 | CORREGIDA | coletilla sin sentido («de cada sistema fuente»); ahora justificación plausible |
| c04-modelado-06 | 0 | CORREGIDA | relleno irrelevante («analizado en el cierre»); ahora afirmación conceptual |
| c04-modelado-06 | 1 | CORREGIDA | relleno irrelevante («de cada cliente involucrado»); ahora afirmación conceptual |
| c04-modelado-06 | 2 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-modelado-06 | 3 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-lab-01 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-lab-01 | 1 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-lab-01 | 2 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-lab-01 | 3 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-lab-05 | 0 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-lab-05 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-lab-05 | 2 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-lab-05 | 3 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-lab-07 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-lab-07 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-lab-07 | 2 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-lab-07 | 3 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-clasificacion-02 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-clasificacion-02 | 2 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-clasificacion-06 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-clasificacion-06 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-clasificacion-06 | 3 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-clasificacion-07 | 0 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-clasificacion-07 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-clasificacion-07 | 2 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-clasificacion-07 | 3 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-clustering-01 | 0 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-clustering-01 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-clustering-01 | 2 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-clustering-01 | 3 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-clustering-02 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-clustering-02 | 3 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-clustering-03 | 2 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-clustering-03 | 3 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-clustering-04 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-clustering-04 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-clustering-04 | 2 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-clustering-04 | 3 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-clustering-05 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-clustering-05 | 1 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-clustering-05 | 2 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-clustering-05 | 3 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-close-01 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-close-01 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-close-01 | 3 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-close-02 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-close-02 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-close-02 | 2 (correcta) | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c04-close-02 | 3 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c05-conexion-03 | 2 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c05-avanzadas-03 | 0 | CORREGIDA | relleno («y publica»); ahora justificación conceptual |
| c05-calidad-ml-07 | 0 | CORREGIDA | relleno («ni para el equipo»); ahora justificación conceptual |
| c05-calidad-ml-08 | 2 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c05-ia-gobernanza-02 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c05-ia-gobernanza-05 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c05-blockchain-05 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c05-blockchain-07 | 0 | CORREGIDA | «humana posible» agramatical/relleno; ahora contenido técnico (control de la mayoría) |
| c05-monitoreo-02 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c05-monitoreo-03 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c05-caso-02 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c05-actividad-01 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c05-close-01 | 2 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c05-repaso-01 | 2 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c05-repaso-02 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c05-repaso-03 | 1 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c05-repaso-07 | 0 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |
| c05-repaso-09 | 2 | CORREGIDA | relleno («reporte mensual de la dirección»); ahora conceptual (sin registro) |
| c05-repaso-10 | 2 | OK | Ajuste de longitud sin pérdida conceptual; coherente con enunciado y retroalimentación |

## Antes / después de las corregidas

- **stream-12** opción 2
  - Antes: Ninguna, porque un flujo no admite agregaciones por tiempo de ningún tipo
  - Después: Ninguna, porque un flujo continuo no tiene fin y no admite agregaciones por tiempo
- **c02-close-02** opción 0
  - Antes: Pedir que no se mencione el duplicado eliminado para evitar que el directivo tenga más dudas sobre el dato y el tablero
  - Después: Pedir que no se mencione el duplicado eliminado, porque los detalles del tratamiento confunden más de lo que ayudan
- **c02-limpieza-07** opción 3
  - Antes: Eliminar todos los clientes con `tenure` 0 sin revisarlos, para evitar casos raros en el análisis posterior y en los informes
  - Después: Eliminar todos los clientes con `tenure` 0 sin revisarlos, porque un cliente sin cargos acumulados no aporta al análisis
- **c02-roles-04** opción 3
  - Antes: Como ampliación de literatura externa (por ejemplo, DAMA-DMBOK), útil para detallar responsabilidades, pero no exigida por la fuente
  - Después: Como ampliación externa (p. ej., DAMA-DMBOK), útil para detallar responsabilidades, no exigida por la fuente institucional
- **c03-fund-01** opción 3
  - Antes: Que la calidad depende del uso del dato: sirve para contar clientes, pero no para contactarlos
  - Después: Que la calidad depende del uso previsto: sirve para un conteo por grupos, pero no para escribirle a cada cliente
- **c03-monitoreo-02** opción 3
  - Antes: Solo la completitud del correo; la integridad referencial de 99,5 % supera su umbral de 99,0 %
  - Después: Solo la completitud del correo; la integridad referencial queda sobre su umbral, aunque no llegue a 100 %
- **c04-arquitecturas-06** opción 0
  - Antes: Elegir siempre la arquitectura más reciente del mercado, porque reemplaza a las anteriores en todo uso
  - Después: Elegir la arquitectura más reciente del mercado, porque ya incorpora las ventajas de las anteriores
- **c04-arquitecturas-06** opción 1
  - Antes: Elegir siempre el data warehouse, porque ya es conocido y estable en la empresa desde hace años
  - Después: Elegir el data warehouse, porque ya es conocido y estable en la empresa y evita evaluar otras opciones
- **c04-modelado-04** opción 3
  - Antes: Porque el valor más largo suele ser el correcto en los segmentos de clientes de cada sistema fuente
  - Después: Porque el valor más largo suele ser el correcto, ya que trae más información que el valor corto
- **c04-modelado-06** opción 0
  - Antes: Los clientes de Hogar pagaron más de lo informado en el ERP durante el periodo analizado en el cierre
  - Después: Los clientes de Hogar pagaron más de lo informado en el ERP, y el aumento son pagos aún sin conciliar
- **c04-modelado-06** opción 1
  - Antes: El LEFT JOIN suma por sí mismo los valores de los tickets a cada factura de cada cliente involucrado
  - Después: El LEFT JOIN suma por sí mismo los valores de los tickets a cada factura, como si fueran cargos adicionales
- **c05-avanzadas-03** opción 0
  - Antes: La API no necesita validación porque siempre entrega datos de calidad desde el sistema que la expone y publica
  - Después: La API no necesita validación porque siempre entrega datos de calidad, ya que el sistema que la expone los controla
- **c05-calidad-ml-07** opción 0
  - Antes: Revertir siempre la remediación, porque lo que no mejora la métrica no tiene valor para la organización ni para el equipo
  - Después: Revertir siempre la remediación, porque lo que no mejora la métrica no tiene valor, aunque corrija defectos reales
- **c05-blockchain-07** opción 0
  - Antes: Es absoluta: ninguna cadena puede modificarse jamás en ninguna circunstancia técnica, legal ni humana posible
  - Después: Es absoluta: ninguna cadena puede modificarse jamás, ni siquiera con el control de la mayoría de la red
- **c05-repaso-09** opción 2
  - Antes: Eliminarlo de inmediato para que los indicadores de calidad suban en el próximo reporte mensual de la dirección
  - Después: Eliminarlo de inmediato para que los indicadores de calidad suban, sin dejar registro de la decisión

## Propuestas no aplicadas

| Elemento | Tipo | Propuesta |
|---|---|---|
| c02-limpieza-08:0 | opción | Relleno leve («del conjunto»); no afecta respuesta. Podría recortarse a «…al obtener la media de la columna de abandono». |
| c02-limpieza-05:2 | opción | Coletilla «al usuario del análisis» algo redundante; sin efecto sobre respuesta. |
| c02-gob-05:2 | opción | Coletilla «y de seguimiento de casos» redundante; sin efecto. |
| c03-close-01:0 | opción | «de la institución» redundante; sin efecto. |
| c04-arquitecturas-06:2 | opción | Conserva «cualquier cifra… en internet» (absoluto solo en distractores); no se tocó por ser texto previo a la Fase 4. |
| patrón del banco | sistémico | Absolutos («siempre/nunca/ningún/solo») concentrados en distractores en muchas preguntas (ver tmp/rc07-hints.mjs): no se corrige en bloque; revisar en una fase de calidad del banco con VoBo. |

Ninguna propuesta cambia la respuesta ni su interpretación; impacto sobre intentos previos: nulo.

## Necesitan VoBo humano del docente

- **c02-gob-07**: Alcance de la mención a la Ley 1581 de 2012 y política de acceso mínima (criterio institucional/jurídico).
- **c02-roles-04**: Tratamiento de Data Custodian y RACI como ampliación externa frente a la fuente institucional.
- **c05-repaso-03**: Reparto RACI con «custodio»: figura que la Clase 02 declara externa a la fuente.
- **c02-actividad-01**: Elementos exigidos por la Actividad 1.1 (depende de la guía/rúbrica oficial).
- **c03-actividad-01**: Orientación sobre la Actividad 2.1 (depende de la rúbrica oficial).
- **c05-actividad-01**: Qué pide el paso 9 de la Actividad 2.1 (depende de la guía oficial).
- **c03-fund-02**: Definición de integridad «según el glosario del libro» vs ampliación de la clase.
- **c03-fund-11**: Qué dimensiones son del libro y cuáles ampliación externa.
- **c03-integridad-05**: Convención: la FK nula queda fuera del denominador de integridad referencial (7/8).
- **c03-indicadores-11**: Convención: estado SIN_DATOS ante 0/0 en un Quality Gate.
- **c03-monitoreo-05**: Umbral de 95 % como criterio de «sobre el umbral» (convención de la clase).
- **c05-avanzadas-03**: «API da acceso directo y confiable» según el libro (afirmación de la fuente).
- **c05-caso-02**: «Normalmente su propietario» aprueba correcciones masivas (decisión de gobierno institucional).
- **c04-clasificacion-07**: Terminología accuracy de clasificación vs Accuracy de calidad (coherencia con el libro).

## Métricas de longitud tras los cambios

Umbrales de `tests/unit/content.test.mjs` (sección 7): única más larga/corta ≤ 30 %, razón media en [0,90; 1,10].

- 01: N=54 unicaMasLarga=4 (7.4%) unicaMasCorta=7 (13.0%) razonMedia=1.015 | preguntas editadas Fase4=17 opciones=27
- 02: N=45 unicaMasLarga=6 (13.3%) unicaMasCorta=7 (15.6%) razonMedia=1.050 | preguntas editadas Fase4=9 opciones=33
- 03: N=52 unicaMasLarga=13 (25.0%) unicaMasCorta=3 (5.8%) razonMedia=1.036 | preguntas editadas Fase4=31 opciones=35
- 04: N=54 unicaMasLarga=14 (25.9%) unicaMasCorta=2 (3.7%) razonMedia=1.058 | preguntas editadas Fase4=23 opciones=74
- 05: N=65 unicaMasLarga=4 (6.2%) unicaMasCorta=11 (16.9%) razonMedia=1.011 | preguntas editadas Fase4=19 opciones=19
- total opciones editadas Fase 4 188

Verificación: `node tests/support/validate-content.mjs` y `node tests/unit/content.test.mjs` en verde (ver informe).
