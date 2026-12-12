# Fase 3D · Esquema de los artefactos de datos · Clase 05

Documento para agentes que no pueden leer el código del generador ni de los experimentos (B29). Describe el esquema **exacto** de:

- `tests/fixtures/c05/dataset.json` (generado por `tests/support/c05_build_fixture.py`; copia idéntica para el navegador en `clases/05/datos.js`, `window.C05Data`);
- `tests/fixtures/c05/experimentos.json` (generado por `scripts/c05/experimentos.py` con scikit-learn);
- `clases/05/experimentos-datos.js` (`window.C05Experiments`, subconjunto de `experimentos.json` para el navegador).

Los tres se escriben una sola vez; los consumidores **no regeneran nada**. Todo es ficticio. Convenciones: UTF-8; `null` = valor ausente; las filas de tablas son arreglos que siguen el orden de `columnas` y van una por línea; los números enteros de las columnas enteras son enteros JSON; `consumo_mensual` puede aparecer como entero JSON (`260`) cuando el valor acotado es entero: se trata como número.

---

## 1. `dataset.json`

Claves de primer nivel, en este orden: `_descripcion`, `_generacion`, `ml`, `anomalias`, `monitoreo`, `cadena`, `adquisicion`.

### 1.1 `_generacion` (trazabilidad; no es contenido académico)

| Clave | Contenido |
|---|---|
| `semilla` | 20270118 |
| `aleatoriedad`, `orden_de_consumo`, `ventanas` | texto: una sola corriente `random.Random(semilla)` con solo `random()`; Box-Muller, Knuth y Fisher-Yates propios |
| `parametros` | todos los parámetros del generador (distribuciones, coeficientes del logit, porcentajes de cada experimento, composición de D2, parámetros de las ventanas) |
| `ajustes` | lista de ajustes de parámetros tras una aserción fallida: `{parametro, antes, despues, motivo, exploracion}`. Hay uno: `monitoreo.W4_coef_tickets` −0,45 → −0,9 |
| `calibracion` | `prevalencia_global`, `prevalencia_entrenamiento`, `prevalencia_prueba`, `c_W4`, `prevalencia_ventanas` (por ventana; `null` en W5) |
| `indicadores_ventanas_al_generar` | por ventana y por variable (`consumo_mensual`, `tickets_6m`): `psi`, `ks`, `tasa_nulos`, `diferencia_medias`, `n_intervalos`. **Informativo**: lo calculó el generador; la referencia debe recalcularlo |
| `aserciones` | lista `{id, descripcion, valor, ok}` con las aserciones de diseño evaluadas al generar (todas `ok: true`) |

### 1.2 `ml` (D1)

| Clave | Contenido |
|---|---|
| `columnas` | `["id","consumo_mensual","tickets_6m","meses_antiguedad","pagos_tardios","fuente","abandono","conjunto","llamadas_retencion_30d"]` |
| `variables_modelo` | `["consumo_mensual","tickets_6m","meses_antiguedad","pagos_tardios"]` |
| `objetivo`, `clase_positiva`, `umbral`, `margen_umbral` | `"abandono"`, 1, 0,5 (probabilidad ≥ 0,5 es positivo), 1e-5 |
| `pipeline`, `regla_de_lectura` | texto |
| `n` | `{total: 1000, entrenamiento: 600, prueba: 400}` |
| `clientes` | arreglo de 1000 filas en orden de `id` («M0001»…«M1000») |
| `experimentos` | objeto `id → definición` (§1.2.2) |

**Fila de `clientes`** (tipos): `id` cadena; `consumo_mensual` número con 2 decimales (miles COP, en [40, 260]); `tickets_6m` entero [0, 12]; `meses_antiguedad` entero [1, 72]; `pagos_tardios` entero [0, 5]; `fuente` `"crm_a"` | `"crm_b"`; `abandono` 0/1; `conjunto` `"entrenamiento"` | `"prueba"`; `llamadas_retencion_30d` entero ≥ 0, **generada a partir de `abandono`** (Poisson 0,2 si 0 y 2,5 si 1): solo la usa E7 y no existe en producción. Ningún valor es `null` en `clientes`: los nulos nacen de las listas de cambios.

El orden de las filas de prueba (las de `conjunto = "prueba"`, en orden de aparición) es el **orden de `predicciones` y `probabilidades`** de todos los experimentos.

#### 1.2.2 `ml.experimentos[id]`

Ids: `E0, E1, E1r, E2, E3, E3r, E4, E4r, E5, E6, E6r, E7, I1, I2, I3`. Cada definición:

| Clave | Contenido |
|---|---|
| `titulo` | texto |
| `conjunto_modificado` | `null` (E0, E7) \| `"entrenamiento"` \| `"prueba"` \| `"ambos"` (solo E2) |
| `reentrena` | `true` si se ajusta un modelo propio; `false` en E4r, E6r (sin modelo ni predicciones: son identidades con E0) e I1–I3 (usan el modelo E0) |
| `modelo` | solo I1–I3: `"E0"` |
| `identidad_con` | solo E4r, E6r: `"E0"` |
| `imputador_con_indicador` | `true` solo en E1r (`SimpleImputer(median, add_indicator=True)`) |
| `columnas_extra` | `[]`, salvo E7: `["llamadas_retencion_30d"]` (se añade a las cuatro variables del modelo, tanto en entrenamiento como en prueba) |
| `cambios` | objeto de **listas de cambios por `id`** (sin aleatoriedad). Se aplican **en el orden de las claves** sobre una copia de los datos originales |

Operaciones de `cambios` (claves posibles):

| Clave | Forma | Efecto |
|---|---|---|
| `tickets_6m_a_nulo` | `[ids]` | `tickets_6m = null` en esas filas (entrenamiento en E1/E1r; prueba en I1) |
| `pagos_tardios` | `{id: valor_final}` | fija `pagos_tardios` (E2; ids de entrenamiento **y** de prueba; solo aparecen las filas cuyo valor cambia) |
| `abandono_a_0` | `[ids]` | etiqueta pasa a 0 (E3, E3r; solo entrenamiento) |
| `abandono_a_1` | `[ids]` | restaura etiqueta 1 (E3r: subconjunto de `abandono_a_0`, aplicado después) |
| `copias_adicionales` | `{id: n}` | añade `n` copias de la fila al entrenamiento (cada copia conserva el `id`; el `id` aparece 1 + n veces). E4: 120 ids con `n = 3` |
| `deduplicar_por` | `"id"` | conserva la primera aparición de cada `id` (E4r) |
| `excluir` | `[ids]` | quita esas filas del entrenamiento (E5: todas las que tienen `pagos_tardios` > 0) |
| `meses_antiguedad` | `{id: valor}` | fija la antigüedad (E6: entrenamiento `crm_b` × 30; I2: prueba `crm_b` × 30) |
| `meses_antiguedad_dividir_30` | `[ids]` | divide entre 30 (E6r; los valores son múltiplos exactos de 30) |
| `consumo_mensual` | `{id: valor}` | fija el consumo (I3: 200 filas de prueba × 1000, 2 decimales) |

Reglas de reproducción: E1r usa la misma lista que E1; E3r = lista de E3 más la restauración; E4r y E6r incluyen la corrupción y luego su remediación, y el resultado debe ser **idéntico a E0** (mismos `id` y mismos valores, en el mismo orden); E2 modifica además la prueba; I1–I3 modifican solo la prueba y no reentrenan.

### 1.3 `anomalias` (D2)

| Clave | Contenido |
|---|---|
| `columnas` | `["id","valor","consumo_gb","referencia","tipo"]` |
| `unidades` | `{valor: "miles de COP", consumo_gb: "GB"}` |
| `reglas` | texto de las tres reglas deterministas (`valor < 0`; `consumo_gb > 1000`; `consumo_gb = 0` y `valor > 100`) |
| `parametros_estadisticos` | `{z_k: [2, 2.5, 3], iqr_k: [1.5, 3], isolation_forest_contaminacion: [0.02, 0.05, 0.08]}` |
| `eventos` | 260 filas `[id, valor, consumo_gb, referencia, tipo]`, ids «A001»…«A260», mezcladas |
| `limpio` | las 240 filas con `referencia = "normal"` (mismos `id` que en `eventos`, mismo orden relativo) |

`referencia` ∈ `normal` (240) | `error` (10) | `anomalia_legitima` (10). `tipo`: `normal`; errores `valor_negativo` (2), `unidad_x1000` (3), `consumo_imposible` (2), `cobro_sin_consumo` (3); legítimas `empresa_grande` (5), `pico_promocion` (5). Los valores son números con 2 decimales; en `cobro_sin_consumo`, `consumo_gb` es el entero 0. Por diseño: las reglas capturan 7 de 10 errores (no hay regla para `unidad_x1000`) y ninguna legítima; el lote `limpio` no activa ninguna regla; ningún valor está a menos de 1e-6 (relativo) de un umbral z/IQR/regla (B13).

### 1.4 `monitoreo` (D3)

| Clave | Contenido |
|---|---|
| `referencia` | `{origen, n: 600, variables: ["consumo_mensual","tickets_6m"]}`: los clientes de `ml.clientes` con `conjunto = "entrenamiento"` |
| `columnas` | `["id","consumo_mensual","tickets_6m","meses_antiguedad","pagos_tardios","fuente","abandono"]` |
| `umbrales` | `{psi_moderado: 0.10, psi_significativo: 0.25, tasa_nulos: 0.05, caida_f1: 0.10, etiqueta}` (criterio operativo, convención) |
| `ventanas` | objeto `W1…W5 → {titulo, con_etiquetas, filas[, c]}` |

Cada ventana tiene **400 filas** con ids `W1-001`… y las columnas de `monitoreo.columnas`. `abandono` es `null` en todas las filas de W5 (`con_etiquetas: false`). Construcción (ventanas **construidas** para ilustrar, no sorteadas):

- **W1** estable; mismo generador que la referencia.
- **W2** `consumo_mensual` × 1,35 (redondeado a 2 decimales, sin acotar); etiquetas con la misma relación X→y aplicada al consumo ya desplazado.
- **W3** 25 % de `tickets_6m` = `null` (100 filas) y 20 % de `consumo_mensual` × 1000 (80 filas); las etiquetas se calcularon con los valores previos a la corrupción.
- **W4** **las mismas filas de X que W1** (misma distribución de X que la referencia; los PSI, KS y positivos predichos coinciden con los de W1) con etiquetas de otra relación: η' = c − 0,9·tickets + 0,55·pagos − 0,035·meses + 0,004·(consumo − 120); `c` está guardado en `monitoreo.ventanas.W4.c` y se calibró por bisección para igualar la prevalencia de la referencia.
- **W5** como W2, muestra independiente, sin etiquetas.

### 1.5 `cadena` (D4)

| Clave | Contenido |
|---|---|
| `reglas_canon`, `hash_contenido`, `hash_bloque`, `hash_anterior_genesis`, `verificacion` | texto (reglas B20/B21), 64 ceros, y `["contenido_alterado","bloque_alterado","enlace_roto"]` |
| `registros` | 8 objetos `{indice, fecha, actor, evento, hash_contenido, hash_anterior, hash_bloque}`; `indice` entero 1…8; `fecha` `AAAA-MM-DD`; `evento` objeto con claves `[a-z0-9_]` y valores entero/cadena/booleano |
| `anclaje` | `{indice: 8, hash_bloque}` (B23) |
| `escenarios` | 8 objetos (escalera del atacante, B22) |
| `vectores_sha256` | `{id, mensaje, bytes_utf8, sha256}` (`mensaje` cadena; el vector `millon_a` lleva `mensaje: null`, `repetir: {texto: "a", veces: 1000000}` y `opcional: true`); incluye `""`, `"abc"`, la cadena de dos bloques, «Gobernanza de datos», `a`×{55, 56, 63, 64, 65, 119, 120, 1000}, dos cadenas con acentos y ñ (una cruza el límite de bloque 64) |
| `vectores_canon` | `{id, valor, canon, sha256}`: 11 valores JSON y su serialización canónica y hash |

Funciones: `canon(v)` = `json.dumps(v, ensure_ascii=False, sort_keys=True, separators=(",", ":"))` con las validaciones de B20 (solo enteros, claves `[a-z0-9_]`, NFC, sin controles). `hash_contenido = SHA-256(canon(evento))`. `hash_bloque = SHA-256(canon({actor, fecha, hash_anterior, hash_contenido, indice}))`. `hash_anterior` del registro 1 = 64 ceros; del resto, el `hash_bloque` del anterior. SHA-256 en hexadecimal minúsculas.

`escenarios[k] = {id, orden, titulo, atacante, operaciones, registros, esperado_diseno}`: `registros` es la cadena **ya manipulada** (mismos campos que `cadena.registros`; con indices conservados, p. ej. sin el 3 en `elimina_registro`); `operaciones` es una lista descriptiva `{op, indice[, actor]}`; `esperado_diseno = {primer_invalido, motivo, anclaje_coincide}` es la **intención de diseño** que el generador comprobó con su propia verificación (no es fuente: la referencia verifica por su cuenta). Ids y orden: 1 `original`, 2 `a_modifica_contenido`, 3 `b_recalcula_contenido`, 4 `c_recalcula_bloque`, 5 `d_reencadena`, 6 `cambia_actor`, 7 `elimina_registro`, 8 `trunca_cola`.

Diagnóstico de diseño: 1 válida y anclaje coincide; 2 `contenido_alterado` en 4; 3 `bloque_alterado` en 4; 4 `enlace_roto` en 5; 5 válida internamente y el anclaje **no** coincide (`hash_bloque` del índice 8 distinto); 6 `bloque_alterado` en 4; 7 `enlace_roto` en el registro de índice 4; 8 válida internamente y el anclaje no coincide (no existe el índice 8).

### 1.6 `adquisicion` (§5)

| Clave | Contenido |
|---|---|
| `flujo`, `columnas`, `unidades` | `"sensores_planta_demo"`; `["id","ts_evento","ts_llegada","valor","fuente"]`; tiempos en segundos desde el inicio, `valor` en grados C |
| `rango_valido`, `ventana_s`, `tolerancia_s` | `[0, 50]`, 300, 120 |
| `reglas` | texto de las reglas de ventana, cierre, inválido, duplicado, tardío, lote, `hash_lote` y registro de trazabilidad |
| `eventos` | 24 filas **en orden de llegada** (`ts_llegada` no decreciente). `valor` puede ser `null` o 999 (inválidos), `fuente` `sensor_a` \| `sensor_b` |
| `esperado_diseno` | `{por_ventana: {"0": {aceptados, duplicados, invalidos, tardios}, …}, totales}`: **intención de diseño**, no fuente (la referencia recalcula) |

Reglas (precedencia): un evento se procesa en orden de llegada. Antes de procesarlo se cierran las ventanas abiertas con `(k+1)·300 + 120 ≤ ts_llegada`. Luego: valor nulo o fuera de rango → **inválido** (cuarentena); si no, `id` ya visto entre los válidos → **duplicado** descartado; si no, y su ventana ya estaba cerrada (o se cierra con su propia llegada) → **tardío** (en flujo se reporta aparte; en lote se incorpora); si no → aceptado. Al terminar el flujo se cierran las ventanas abiertas. `hash_lote = SHA-256(canon(lista de id aceptados en orden de llegada))`. Composición: 2 duplicados (`L07`, `L22`), 2 tardíos (`L15`, `L20`), 2 inválidos (`L08` nulo, `L17` = 999).

---

## 2. `experimentos.json`

Resultado de modelos entrenados; **no guarda métricas** (las métricas salen de `expected.json` aplicando el §0). Claves: `_descripcion`, `versiones`, `semilla_modelo`, `umbral`, `margen_umbral`, `ids_prueba`, `ml`, `monitoreo`, `anomalias`.

- `versiones`: `{python, scikit_learn, numpy, pandas, scipy}` (hoy 3.13.3, 1.8.0, 2.4.4, 2.3.3, 1.17.1).
- `semilla_modelo` 0; `umbral` 0,5; `margen_umbral` 1e-5 (el generador falla si algún |p − 0,5| < 1e-5, así que ≥ y > coinciden).
- `ids_prueba`: los 400 `id` de prueba, en el orden de todas las listas `predicciones`/`probabilidades`.

### 2.1 `ml.experimentos[id]` (13: E0, E1, E1r, E2, E3, E3r, E4, E5, E6, E7, I1, I2, I3)

Modelos propios (E0–E7):

| Clave | Contenido |
|---|---|
| `titulo`, `reentrena` (true), `usa_modelo` (= su id), `conjunto_modificado`, `n_prueba` (400) | |
| `n_entrenamiento` | filas de entrenamiento tras aplicar los cambios (E0: 600; E4: 960; E5: 187; …) |
| `prevalencia_entrenamiento` | media de `abandono` del entrenamiento transformado, 6 decimales |
| `nulos_entrenamiento` | `{columna: n.º de nulos}` de las columnas base |
| `columnas_modelo` | columnas base en orden (más `llamadas_retencion_30d` en E7); con indicador (E1r) se añaden **al final** `ind_<columna>` |
| `imputador` | `{estrategia: "median", estadisticos: {columna base: mediana del entrenamiento transformado, ignorando nulos; con cantidad par, media de los dos centrales}, indicadores: [columnas con indicador]}` |
| `escalador` | `{media: [...], escala: [...]}` alineados con `columnas_modelo`; **desviación poblacional (ddof = 0)**; si la varianza es 0 (la columna `pagos_tardios` en E5), `escala` = 1 (convención de `StandardScaler`) |
| `coeficientes`, `intercepto` | de la regresión logística sobre las columnas escaladas, 12 decimales |
| `probabilidades` | 400 valores `P(abandono = 1)` de las filas de prueba (tras los cambios del experimento), 6 decimales |
| `predicciones` | 400 enteros 0/1 = (probabilidad exacta ≥ 0,5) |

Recomposición: `p = σ(intercepto + Σ coef_j · (x_j − media_j) / escala_j)`, con `x_j` ya imputado (mediana de `estadisticos`; el indicador vale 1 donde el valor original era nulo) y σ estable (para η < 0, e^η / (1 + e^η)). La prueba de ausencia de fuga es comprobar que `estadisticos` es la mediana del entrenamiento transformado y no la de todo el conjunto, y que `media`/`escala` son las del entrenamiento imputado.

Escenarios de inferencia (I1–I3): solo `{titulo, reentrena: false, usa_modelo: "E0", conjunto_modificado: "prueba", n_prueba, probabilidades, predicciones}`. Usan el modelo E0 sobre la prueba con la lista de cambios de `dataset.json`.

### 2.2 Otras claves de `ml`

- `identidades`: `{E4r: {identico_a: "E0", n_filas: 600, identico: true}, E6r: {...}}`. E4r y E6r **no tienen predicciones**: el generador de experimentos comprobó que el entrenamiento remediado es idéntico al de E0 (mismos `id`, mismos valores, mismo orden); la referencia debe repetir la comprobación a partir de las listas.
- `mediana_completa_referencia`: `{columna: mediana de las 1000 filas}`, solo informativa (muestra cuánto difiere de `imputador.estadisticos` de E0).

### 2.3 `monitoreo`

- `referencia`: `{n: 600, modelo: "E0", probabilidades_entrenamiento: [600 valores, 6 decimales]}`: `P(abandono = 1)` del modelo E0 sobre las filas de entrenamiento (en el orden de `ml.clientes`).
- `ventanas[W1…W5] = {n: 400, con_etiquetas, probabilidades, predicciones}`: predicciones del modelo E0 (nunca reentrenado) sobre cada ventana, en el orden de sus filas; los `tickets_6m` nulos se imputan con la mediana de E0. Se cumple el margen |p − 0,5| ≥ 1e-5.

### 2.4 `anomalias`

`isolation_forest`: lista de 5 corridas `{contaminacion, random_state, n_estimators: 200, offset, n_senalados, ids_senalados, puntuaciones}` sobre `(valor, consumo_gb)` de `anomalias.eventos` **sin escalar**: (0,02; 0), (0,05; 0), (0,08; 0), (0,08; 1), (0,08; 2). `puntuaciones` = `score_samples` (6 decimales) en el orden de `eventos`; `offset` = `offset_`; un evento se señala si su puntuación < `offset`. `contaminacion` fija el número de señalados (≈ c·260): es una decisión del operador, no un hallazgo. Artefacto precalculado: la interfaz no lo recalcula.

---

## 3. `experimentos-datos.js` (`window.C05Experiments`)

Subconjunto de `experimentos.json` para el navegador (B9). Mismas claves y significado, con estas diferencias:

- sin `ids_prueba` (se obtienen de `C05Data.ml.clientes` filtrando `conjunto = "prueba"`, en orden);
- `ml.experimentos[id].predicciones` es una **cadena** de 400 caracteres `0`/`1`; `probabilidades` va a **4 decimales** (para el umbral deslizante); se omite `nulos_entrenamiento`;
- `monitoreo.ventanas[W].predicciones` es cadena de 400 caracteres y sus `probabilidades` van a **6 decimales** (y `monitoreo.referencia.probabilidades_entrenamiento` también), para que el PSI de la probabilidad coincida con la referencia;
- `anomalias.isolation_forest` idéntico.

`--check` de `experimentos.py` compara predicciones exactas y probabilidades con tolerancia 1e-5 (1,5e-4 en el `.js`).

## 4. Tamaños

`dataset.json` 241 676 bytes; `datos.js` 241 811; `experimentos.json` 111 304; `experimentos-datos.js` 90 027. `datos.js` + `experimentos-datos.js` = 331 838 bytes (< 600 KB).
