# Revisión académica independiente de las ampliaciones

Se contrastó `clases/01/ampliaciones.js` con `clases/01/guia-repaso.md` y el estándar pedagógico del proyecto. Este revisor no elaboró las ampliaciones. La revisión cubre las 24 entradas, incluidos fundamentos, aplicación, preguntas, respuestas, ejemplos, detalles y referencias configuradas; no sustituye la comprobación visual ni la verificación de fuentes institucionales externas. «Coherente» significa que no se identificó contradicción material con la guía, no que se haya demostrado cada afirmación en una fuente externa. La suficiencia se valora para estudio autónomo introductorio, no por reproducir toda la guía.

| Diapositiva | Exactitud frente a la guía | Suficiencia y observación concreta |
|---|---|---|
| 01 | Coherente: pregunta, población expuesta, periodo y autorización. | Suficiente como orientación inicial; el ejemplo no calcula una tasa y no debe presentarse como resultado. |
| 02 | Coherente: corte, unidad y fuga de información. | Adecuada para distinguir predictor y objetivo; sería útil mostrar un corte y dos fechas concretas para practicar. |
| 03 | Coherente: perspectivas y responsabilidades, sin imponer departamentos. | Suficiente como mapa introductorio; no inventa una política institucional específica. |
| 04 | Coherente: dato, contexto y evidencia; asociación no prueba causalidad. | Suficiente para interpretar el ejemplo 85; la pregunta tiene respuesta fundamentada. |
| 05 | Coherente: etapas y controles transversales; no impone orden universal. | Suficiente para seguir el ejemplo de venta; retención y disposición dependen de la política aplicable. |
| 06 | Coherente: requisitos, granularidad, permisos, unidad y cambio de moneda. | Útil para reconocer componentes de un contrato, pero no desarrolla un contrato completo ni una verificación de viabilidad. |
| 07 | Coherente: fuente distinta de mecanismo, procedencia y dependencia. | Suficiente para una evaluación inicial; cobertura y actualización se describen cualitativamente. |
| 08 | Coherente: JSON anidado, campos opcionales y cambio de granularidad al aplanar. | El ejemplo de pedido y productos es pertinente; falta mostrar filas concretas antes y después para comprobar la multiplicación. |
| 09 | Coherente: CSV, SQL, API, eventos y paginación; el código CSV es ilustrativo. | Explica la omisión de páginas, pero no muestra una solicitud/respuesta paginada ni su continuación como sí lo desarrolla la guía. La lectura de CSV no ejemplifica los cuatro mecanismos. |
| 10 | Coherente: validez técnica no garantiza exactitud; el importe negativo puede ser devolución. | Suficiente para identificar la necesidad de una regla semántica, sin decidir el tratamiento por anticipado. |
| 11 | Coherente: lote acotado, disparadores, latencia, throughput, ventanas y límites. | La aplicación explica componentes y disparadores; falta un cálculo temporal de llegada y publicación para aplicar cuantitativamente la diferencia. |
| 12 | Coherente: doce eventos, publicación por lote y espera de eventos ya publicados. | Permite seguir la simulación y declara sus límites; faltan valores explícitos de espera media para contrastar una ejecución. |
| 13 | Coherente: OLTP/OLAP, repositorios, catálogo y acceso. | Adecuada para comparar enfoques; el ejemplo no desarrolla una decisión de arquitectura con requisitos y compromisos completos. |
| 14 | Coherente: consultar, explorar y predecir no son equivalentes; asociación no implica causalidad. | Suficiente para interpretar el ejemplo sin inferir un efecto causal. |
| 15 | Coherente con el carácter administrativo de la pausa y la independencia de relojes. | Suficiente para la pausa; requiere prueba funcional de controles, no más teoría. |
| 16 | Coherente: unidad, periodo, claves repetidas y fuga; no atribuye resultados sintéticos a Kaggle. | Suficiente para formular el diagnóstico inicial; la unicidad debe comprobarse en el archivo real. |
| 17 | Coherente: estructura, contenido, relaciones y diferencia entre diagnóstico y limpieza. | Adecuada para reconocer señales; no desarrolla una matriz completa de hallazgo, evidencia e impacto como la guía. |
| 18 | Coherente: `shape`, `head`, `info` y límite de representatividad; el bloque presupone `df` cargado. | Suficiente para una primera inspección si se conoce ese prerrequisito; no muestra salida concreta. |
| 19 | Coherente: tipo físico/semántico y máscara de conversión; presupone `pd` y `df`. | El ejemplo distingue nulos originales y valores presentes no convertibles; espacios pueden ser ausencia semántica y requieren decisión de negocio. |
| 20 | Coherente con la muestra de seis filas: cuatro cargos convertibles, un duplicado exacto excedente, dos repeticiones de clave y media 82,50. | Presenta los nueve pasos, tabla y código; debe contrastarse su render y resultados con la simulación en navegador. Tres `Yes` de seis son filas, no necesariamente clientes. |
| 21 | Coherente con la orientación y los criterios resumidos de la guía; no publica solución calificable. | Adecuada como orientación; no reemplaza la rúbrica ni verifica por sí misma los documentos oficiales vigentes. |
| 22 | Coherente: procedencia, controles, hechos e hipótesis. | Suficiente como síntesis si se estudian los temas previos; no propone borrar anomalías automáticamente. |
| 23 | Coherente: distingue guía, notebook y recursos externos. | Suficiente como orientación de recursos; la disponibilidad y vigencia de destinos externos no se verificaron en esta revisión. |
| 24 | Coherente con la cola ideal: diez entradas y seis procesados por segundo generan doce pendientes en tres segundos. | Suficiente para interpretar el ejemplo y la limitación de pérdidas/contrapresión; no representa infraestructura real. |

## Hallazgos transversales

1. **CORREGIDO EN DATOS — referencias por sección:** las 24 referencias ahora incluyen `#page=`. `python -m unittest tests/test_guide_pdf.py` verifica los 20 destinos distintos en un PDF regenerado; también se comprobó con `pypdf` que los 20 encabezados aparecen en las páginas correspondientes del PDF publicado de 36 páginas. Queda pendiente comprobar el comportamiento del fragmento en visores reales y repetir la verificación al cambiar la paginación.
2. **ALTO — suficiencia autónoma heterogénea:** las diapositivas 08, 09, 11, 12, 13 y 17 necesitan los ejemplos o procedimientos señalados arriba para alcanzar el nivel demostrativo de la guía. La existencia de una definición y una pregunta no demuestra por sí sola que puedan aplicarse los conceptos sin haber asistido.
3. **MEDIO — verificación práctica pendiente:** en 15, 20, 23 y 24 la exactitud del texto se contrastó con la guía y reglas visibles; esta revisión no ejecutó todos los controles, enlaces ni el código Pandas.
4. **MEDIO — revisión editorial pendiente:** algunos conceptos se presentan tanto en textos de Estudio como en ampliaciones y catálogo. Se observó coherencia en los ejemplos examinados, pero no existe aquí una prueba exhaustiva que descarte futuras divergencias.

## Ejemplos concretos recomendados para autonomía

- **08:** partir del objeto de la guía con cliente C01, cargo 70 y dos servicios; mostrar dos filas cliente-servicio y explicar que sumar 70 en ambas produciría 140, aunque el cargo de origen es 70. Conservar una tabla de clientes separada evita esa agregación indebida.
- **09:** mostrar una respuesta JSON ficticia con `items` y `next_cursor: "pagina_2"`; explicar que el cursor se envía en la siguiente solicitud según el contrato, que termina cuando el servicio lo indica y que un HTTP 200 no certifica esquema o cobertura.
- **11:** con llegada de un evento por segundo y disparador de cuatro eventos, mostrar que el primero llega en t=1 y se publica en t=4, por lo que su espera ideal de acumulación es 3 s; distinguirla del tiempo total que incluiría transporte y ejecución.
- **12:** comparar el primer lote de cuatro: esperas 3, 2, 1 y 0 s, media 1,5 s; precisar que el cálculo supone llegada regular y publicación instantánea, y que la cifra corresponde al modelo, no a infraestructura medida.
- **13:** contrastar un registro de pago individual con una agregación histórica mensual, identificando frecuencia, consistencia, latencia y patrón de consulta antes de elegir OLTP u OLAP; conservar una copia analítica exige procedencia y controles de acceso.
- **17:** presentar un hallazgo reproducible sobre la muestra sintética: dos cargos de seis no se convierten a número; evidencia `pd.to_numeric(..., errors="coerce")`; impacto posible en agregaciones; acción pendiente: distinguir espacio vacío de texto inválido y consultar la regla de negocio antes de modificar.

La revisión no declara RF-203 verificado: permanece abierto el hallazgo de suficiencia autónoma y la validación funcional y visual de los cambios finales.
