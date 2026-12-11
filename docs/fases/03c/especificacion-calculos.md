# Fase 3C · Especificación de cálculos de la Clase 04

Contrato común para el motor JavaScript de las simulaciones (`clases/04/integracion-motor.js`) y la referencia independiente en Python (`tests/support/c04_reference.py`). Los dos se escriben por separado a partir de este documento y de `tests/fixtures/c04/dataset.json` (generado por `tests/support/c04_build_fixture.py`). La referencia escribe `tests/fixtures/c04/expected.json`; el motor se prueba contra ese archivo. Ninguno importa al otro.

Convenciones generales:

- Los porcentajes se redondean a un decimal con mitad hacia arriba (half-up); un denominador 0 produce `null`, no 0.
- Los valores reales (coordenadas escaladas, centroides, inercia, Gini) se guardan con 6 decimales (half-up) en `expected.json` y se comparan con tolerancia 1e-6.
- `null` en JSON representa un faltante. La cadena vacía `""` en `erp_facturas.valor` también es faltante tras la homogeneización.

## 1. JOIN (simulador)

Entrada: un escenario de `join_escenarios` (tablas `izquierda` y `derecha`, cada una con `clave` y `filas`), un tipo (`inner`, `left`, `right`, `full`, `cross`) y una semántica de nulos (`sql` o `pandas`).

- **Coincidencia.** En `sql`, una clave `null` nunca coincide con nada, ni con otra `null`. En `pandas`, `null` coincide con `null` (comportamiento de `DataFrame.merge`). Las demás claves coinciden por igualdad exacta de texto.
- **Resultado.** Lista ordenada de pares `[i, j]` con el índice de fila izquierda `i` y derecha `j` (0-based), o `null` en el lado sin coincidencia.
  - `inner`: para cada fila izquierda en orden, sus coincidencias derechas en orden.
  - `left`: igual que `inner`, pero una fila izquierda sin coincidencias aparece en su posición como `[i, null]`.
  - `right`: para cada fila derecha en orden, sus coincidencias izquierdas en orden; sin coincidencias, `[null, j]`.
  - `full`: el orden de `left` y, al final, las filas derechas sin coincidencia en orden como `[null, j]`.
  - `cross`: todos los pares, fila izquierda mayor (`[0,0], [0,1], …`). Ignora la clave y la semántica de nulos.
- **Métricas por combinación:** `filas` (longitud del resultado), `coincidentes` (pares sin `null`), `izq_sin_coincidencia`, `der_sin_coincidencia` (filas de cada lado que no aparecen emparejadas), `filas_izq`, `filas_der`.
- **Cardinalidad observada** (independiente del tipo de JOIN): sobre las claves no nulas presentes en ambos lados, `m_izq` = máximo de repeticiones de una clave en la izquierda y `m_der` en la derecha; se informa `"1:1"`, `"1:N"` (`m_izq = 1`, `m_der > 1`), `"N:1"` o `"N:M"`. Si no hay claves comunes: `"sin coincidencias"`.
- **Duplicación de métricas:** si la izquierda tiene una columna numérica `valor`, `suma_antes` = suma de `valor` en la izquierda y `suma_despues` = suma de `valor` de la izquierda en cada fila del resultado con `i ≠ null`. Lo mismo con la derecha cuando es ella la que tiene `valor`. Si ninguno de los lados tiene `valor`, ambos son `null`.

`expected.json → join` contiene, para cada escenario × tipo × semántica, `{pares, filas, coincidentes, izq_sin_coincidencia, der_sin_coincidencia, suma_antes, suma_despues}`, y para cada escenario su `cardinalidad`.

## 2. Laboratorio de integración (10 pasos)

Reglas tomadas de `dataset.json → mapeo` (elaboración didáctica sobre Libro pp. 64–70):

1. **Cargar:** número de filas y columnas de cada fuente, sin modificarlas.
2. **Inspeccionar:** por fuente y columna, el tipo observado (`texto`, `entero`, `nulo`) y el número de nulos o vacíos.
3. **Granularidad:** CRM = cliente, ERP = factura (cliente × periodo), soporte = ticket.
4. **Mapear:** `id_cliente` entero `n` → `"C"` + `n` con dos dígitos (`null` se mantiene `null`); `correo` → minúsculas sin espacios al inicio ni al final; `tipo` R/B → `Hogar`/`Empresa`.
5. **Homogeneizar tipos:** `valor` texto → número entero; `""` → `null`.
6. **Validar claves:**
   - CRM: `customer_id` duplicado (C07, 2 filas, mismo correo) → se consolida en un registro canónico con el **nombre más largo** (Libro p. 70). El registro descartado se conserva como evidencia.
   - ERP: `id_cliente` nulo → factura **rechazada** (F14); cliente inexistente en CRM → factura **pendiente de revisión** (F13, C11).
   - Soporte: se vincula por correo normalizado contra `crm_clientes.email`. Si `cliente_ref` no es nulo y difiere del cliente encontrado por correo, o si el correo no encuentra cliente pero `cliente_ref` existe en CRM, el ticket queda **pendiente: conflicto de identidad** y no se asigna (T07: `cliente_ref` C08, correo de otra persona). Un ticket cuyo correo no encuentra cliente y sin `cliente_ref` queda **pendiente: sin coincidencia** (T08).
7. **Resolver conflictos:** el segmento del CRM es la fuente de verdad. Por cada cliente con facturas válidas se compara el segmento CRM con el `tipo` ERP mapeado; cada diferencia se registra como conflicto (cliente, valor CRM, valor ERP, decisión `"se conserva CRM"`).
8. **Integrar:** primero se agrega cada fuente al grano cliente y después se une con `left` desde el CRM consolidado (10 clientes): `n_facturas` (filas de facturas válidas), `valor_total` (suma de `valor` no nulos; 0 si no hay facturas), `facturas_sin_valor` (valor nulo), `n_tickets`, `minutos_total`. Las facturas válidas son las que no fueron rechazadas ni quedaron pendientes.
9. **Validar el resultado:** filas = clientes consolidados; claves únicas; `sum(valor_total)` = suma de `valor` de las facturas válidas; `sum(n_tickets)` = tickets asignados; clientes sin facturas y sin tickets.
10. **Evidencias:** registro con una fila por decisión: `{fuente, registro, decision, motivo}`; `decision` ∈ `consolidado`, `rechazado`, `pendiente`, `conflicto`.

`expected.json → integracion`: el estado de cada paso con las cifras anteriores, la tabla integrada final (ordenada por `customer_id`) y el registro de evidencias.

## 3. Agregaciones

Tabla base: las facturas válidas del paso 8, enriquecidas con `segmento` y `ciudad` del CRM consolidado y `plan` del catálogo (13 filas). Columnas: `factura, customer_id, periodo, valor, plan_cod, plan, segmento, ciudad`.

- Agrupación por cualquier subconjunto ordenado de `periodo, segmento, plan, ciudad` (incluido el vacío: un solo grupo). Grupos ordenados por sus claves en orden lexicográfico.
- Funciones sobre `valor`: `sum`, `count_filas` (COUNT(*)), `count_valor` (COUNT(valor), sin nulos), `mean` (suma / count_valor; `null` si count_valor = 0, redondeo a 2 decimales half-up), `min`, `max` (sin nulos; `null` si no hay valores). Además `clientes_distintos`.
- Filtro opcional por igualdad en una de las columnas de agrupación.
- Variable derivada: `valor_miles = valor / 1000` (2 decimales).

`expected.json → agregacion`: los resultados para todas las agrupaciones de 0, 1 y 2 columnas, sin filtro, y para los filtros `periodo = 2026-10`, `periodo = 2026-11`, `segmento = Hogar`, `segmento = Empresa`.

**Contraste de duplicación:** la misma suma de `valor` por segmento calculada tras unir facturas con promociones (`plan_cod`, inner): `expected.json → agregacion.duplicada_por_promociones`.

## 4. Esquema estrella

- Hecho `fact_facturacion` al grano factura (las 13 facturas válidas) con medidas `valor` (aditiva), `precio_lista` del plan (no aditiva entre facturas: se informa por plan, no se suma) y `cliente` para el conteo distinto.
- Dimensiones: `dim_cliente` (customer_id, segmento, ciudad), `dim_tiempo` (periodo), `dim_plan` (plan_cod, plan, precio_lista).
- Consultas: suma y conteo de `valor` por cada dimensión (segmento, ciudad, periodo, plan), y clientes distintos por dimensión.
- Error de granularidad: unir `fact_facturacion` con los tickets asignados (grano ticket) por cliente y sumar `valor` por segmento.

`expected.json → estrella`.

## 5. K-Means didáctico

- Puntos: `analitica.clientes` en orden, variables `consumo_mensual` (eje x) y `tickets_6m` (eje y), escalados min-max a [0, 1] con el mínimo y el máximo de los 40 clientes.
- Distancia euclidiana al cuadrado para asignar; empate → centroide de menor índice.
- Inicialización:
  - `primeros`: los K primeros puntos.
  - `dispersos`: el punto 0 y, repetidamente, el punto cuya distancia mínima a los ya elegidos es máxima; empate → menor índice.
  - `manual`: índices dados.
- Iteración: (1) asignar cada punto al centroide más cercano; (2) recalcular cada centroide como la media de sus puntos; un grupo vacío conserva su centroide anterior y se informa en `vacios`. La inercia de la iteración es la suma de las distancias al cuadrado de cada punto a su centroide tras la asignación (1).
- Convergencia: cuando las asignaciones no cambian respecto de la iteración anterior, o a las 20 iteraciones.
- K válido: entero con 1 ≤ K ≤ número de puntos; en otro caso, error `K_INVALIDO`. Índices manuales repetidos o fuera de rango: error `INICIO_INVALIDO`.

`expected.json → kmeans`: los puntos escalados; para K = 2, 3, 4 con `primeros` y `dispersos`, la historia completa (centroides antes de asignar, asignaciones, inercia, vacíos por iteración), la iteración de convergencia, la inercia final y el tamaño de cada grupo. Incluye además un caso construido con un grupo vacío, un caso de empate (puntos equidistantes de dos centroides) y los K inválidos 0, 41 y 2.5.

## 6. Árbol de decisión didáctico (CART con Gini)

- Entrenamiento con las filas `conjunto = entrenamiento`; variables en el orden `tickets_6m`, `meses_antiguedad`, `pagos_tardios`; objetivo `abandono`.
- Gini de un nodo: `1 − Σ p_k²`. La impureza de una división es la media ponderada del Gini de los hijos.
- Umbrales candidatos: puntos medios entre valores distintos consecutivos de la variable en el nodo; la regla es `x ≤ umbral` a la izquierda.
- Se elige la división de menor impureza ponderada; empate → primera variable en el orden declarado y menor umbral. Solo se divide si la impureza ponderada es estrictamente menor que la del nodo.
- Se para en profundidad 2, en nodos puros o cuando ninguna división reduce la impureza. Hoja: clase mayoritaria; empate → 0.
- Predicción sobre entrenamiento y prueba. Matriz de confusión con positivo = 1: `vp, fp, fn, vn`. Accuracy = (vp + vn) / n; Precision = vp / (vp + fp) (`null` si no hay positivos predichos); Recall = vp / (vp + fn) (`null` si no hay positivos reales).

`expected.json → arbol`: el árbol (variable, umbral, Gini, muestras y conteo por clase en cada nodo), las predicciones por cliente y las métricas de entrenamiento y de prueba.
