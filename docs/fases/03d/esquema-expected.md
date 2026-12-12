# Fase 3D · Esquema de `tests/fixtures/c05/expected.json` (contrato entre referencia y motor)

Fija el arquitecto. La referencia (`tests/support/c05_reference.py`, Python puro, sin numpy, pandas ni sklearn) **produce** este archivo. El motor (`clases/05/gobernanza-motor.js`) **se compara** con él en `tests/unit/c05-motor.test.mjs`. Ninguno de los dos lee el código del otro. Ante una discrepancia, decide el arquitecto.

## Reglas generales

- Números: los valores van sin redondear, tal como los da `float(Fraction)` o el cálculo en coma flotante de la referencia. El motor compara con tolerancia 1e-6 (B11).
- Las métricas racionales publican además `{num, den}` donde se indica.
- `null` significa «no definido» (regla de §0): precision o recall con denominador 0 dan `null`; F1 da `null` si P o R es `null`, y 0 si P = R = 0. Una AUC sin positivos o sin negativos da `null`.
- Los ids se listan en el orden de los datos de entrada.
- `--check` regenera en memoria y compara byte a byte con lo versionado: `json.dumps(..., ensure_ascii=False, indent=1, sort_keys=True)`.
- Entradas:
  - `tests/fixtures/c05/dataset.json`;
  - `tests/fixtures/c05/experimentos.json`, para las verificaciones B5;
  - `clases/05/experimentos-datos.js`, para todo lo que el navegador muestra. Se lee el JSON que sigue a la asignación `window.C05Experiments =`.

## `_meta`

`{generador: "tests/support/c05_reference.py", sha256_entradas: {dataset, experimentos, experimentos_datos_js}}`, con el SHA-256 de los bytes de cada archivo.

## `metricas_limite`

Lista de matrices sintéticas (B10). Cada elemento: `{id, vp, fp, fn, vn, accuracy, precision, recall, f1}`.

Casos, con estos ids: `sin_predichos_positivos` (vp+fp = 0), `sin_positivos_reales` (vp+fn = 0), `todo_negativo` (vp = fp = fn = 0), `p_r_cero` (vp = 0 con fp > 0 y fn > 0), `todo_acierto`, `n_uno_positivo`, `n_uno_negativo` y `vacia` (n = 0: accuracy `null`).

## `ml`

- `umbral`: 0,5. La regla es p ≥ umbral. A umbral 0,5 la predicción oficial es la cadena `predicciones`; con 1e-5 de margen coincide con p ≥ 0,5 sobre las probabilidades completas.
- `experimentos[id]` para E0, E1, E1r, E2, E3, E3r, E4, E5, E6, E7, I1, I2 e I3. Con las `predicciones` de `experimentos-datos.js` y la `abandono` real de los clientes de prueba (en el orden de `C05Data.ml.clientes` filtrado por `conjunto = "prueba"`):
  - `vp`, `fp`, `fn`, `vn`, `positivos_predichos`;
  - `accuracy`, `precision`, `recall`, `f1`, con `{num, den}` en `accuracy_frac`, `precision_frac`, `recall_frac`;
  - `error_estandar_accuracy` = √(acc·(1 − acc)/n);
  - `auc`: rangos medios con empates, sobre las **probabilidades de 4 decimales** del navegador;
  - `comparacion` = `{cambios, empeoran, mejoran}` frente a E0 (B4).
- `umbrales[id][t]` para t ∈ {"0.3", "0.4", "0.6", "0.7"}: `{vp, fp, fn, vn, precision, recall, f1}` con p ≥ t sobre las probabilidades de 4 decimales del navegador (umbral deslizante).
- `verificaciones[id]` (B5): el cálculo independiente de la referencia frente a `experimentos.json`.
  - `n_entrenamiento`, `prevalencia_entrenamiento` y `mediana_entrenamiento` por columna imputada, con la regla de cuantil entera (B13).
  - `mediana_completa_referencia`, solo informativa.
  - `medianas_coinciden`, `escalador_coincide`, `recomputacion_max_dif` (máx. |p − p_guardada|), `predicciones_coinciden` y `probabilidades_navegador_max_dif` (frente a las de 4 decimales).
  - Todos los booleanos deben ser `true`. Si no, el generador falla.
- `identidades`: `{E4r: true, E6r: true}`. Indica que el entrenamiento corregido equivale fila a fila al de E0.

## `anomalias`

Lotes: `eventos` (260) y `limpio` (240). Variables: `valor` y `consumo_gb`. Para cada lote:

- `reglas`: `{ids, por_regla: {nombre: [ids]}}`. Las tres reglas son las de `dataset.anomalias.reglas`.
- `z[k]` para k ∈ {"2", "2.5", "3"}:
  - `{media: {var}, varianza: {var}, ids, avisos}`, con varianza poblacional.
  - Se alerta si (x − μ)² > k²·σ² en **alguna** variable.
  - `avisos` incluye `SIN_VARIABILIDAD:<var>` cuando corresponde.
- `iqr[k]` para k ∈ {"1.5", "3"}:
  - `{q1: {var}, q3: {var}, iqr: {var}, ids}`.
  - Cuantiles con la posición entera de B13. La desigualdad es estricta. Si IQR = 0, solo alertan los valores distintos de Q1.

Además:

- `metricas[metodo]`, solo para el lote `eventos`. `metodo` ∈ `reglas`, `z_2`, `z_2.5`, `z_3`, `iqr_1.5`, `iqr_3`, `if_0.02_0`, `if_0.05_0`, `if_0.08_0`, `if_0.08_1`, `if_0.08_2`. Los métodos `if_*` toman los `ids_senalados` de `experimentos-datos.js`. Contenido:
  - `n_alertas`;
  - `recall_errores` `{valor, num, den}`;
  - `alertas_sobre_legitimas`;
  - `falsos_positivos_normales`;
  - `precision_union` y `recall_union`, considerando positivo = error ∪ legítima (B14).
- `if_inestables`: ids señalados en alguna, pero no en todas, de las corridas con c = 0,08.
- `casos_limite`: para entradas sintéticas `vacio` ([]), `uno` ([5]) e `iguales` ([3,3,3,3]), y `parametro_invalido` (k = 0 y k = −1), resultado de `z` e `iqr` con k = 3 (con la k indicada en el caso inválido) sobre una sola variable:
  - `{codigo, ids}`, con `codigo` ∈ `OK`, `LOTE_VACIO`, `SIN_VARIABILIDAD`, `PARAMETRO_INVALIDO`;
  - los ids son las posiciones, empezando en 0.

## `monitoreo`

- `referencia`: `{n, bordes: {var}, n_intervalos: {var}}` para `consumo_mensual` y `tickets_6m`.
  - Se usan los 9 deciles con la regla entera, sin nulos, y se eliminan los bordes repetidos (B16).
  - `bordes_probabilidad` se calcula igual sobre `probabilidades_entrenamiento` (6 decimales, del navegador).
- `ventanas[W]` para W1…W5:
  - `psi`: `{var: valor | null}`. Con ε = 0,0001 sustituyendo las proporciones 0 y logaritmo natural; intervalos (e_{j−1}, e_j].
  - `ks`: `{var}`, la D exacta.
  - `tasa_nulos`: `{var}`.
  - `con_etiquetas`.
  - `metricas`: `{vp, fp, fn, vn, accuracy, precision, recall, f1, auc}` con las predicciones de E0 de la ventana, o `null` si no hay etiquetas.
  - `caida_f1` = F1 de prueba de E0 − F1 de la ventana, o `null`.
  - `alerta_datos`: algún PSI > 0,25 o alguna tasa de nulos > 0,05.
  - `degradacion`: `true`, `false` o `null`.
  - `lectura` ∈ `sin_senales`, `cambio_datos_sin_efecto`, `degradacion_sin_cambio`, `cambio_con_efecto`, `solo_alerta_datos_sin_etiquetas` (B18).
  - `sin_etiquetas`: `{tasa_positivos_predichos, psi_probabilidad}`.
- `casos_limite`:
  - PSI de una muestra observada vacía: `null`.
  - PSI de la referencia contra sí misma: 0.
  - KS de muestras idénticas: 0.
  - KS de muestras disjuntas: 1.

## `cadena`

- `vectores_sha256`: `{id: sha256}`, recalculado con `hashlib`. El vector `millon_a` se incluye.
- `vectores_canon`: `{id: {canon, sha256}}`, recalculado.
- `registros`: `[{indice, hash_contenido, hash_bloque}]` de la cadena original, recalculados.
- `escenarios[id]`:
  - `{valida_interna, primer_invalido: {indice, motivo} | null, anclaje_coincide}`.
  - La verificación recorre los registros en orden. Para cada uno, en este orden: `contenido_alterado` (hash_contenido ≠ recálculo), `bloque_alterado` (hash_bloque ≠ recálculo) y `enlace_roto` (hash_anterior ≠ hash_bloque del registro previo **presente**, o 64 ceros si es el primero). Se detiene en el primero inválido.
  - Anclaje (B23): válido si existe el registro de `indice` 8 y su `hash_bloque` coincide.

## `adquisicion`

Hay dos modos: `flujo` (los tardíos se reportan aparte y no entran) y `lote` (los tardíos se incorporan a su ventana). Para cada modo:

- `ventanas[k]` (k como cadena): `{aceptados: [ids], duplicados, invalidos, tardios, hash_lote}`.
- `totales`: `{aceptados, duplicados, invalidos, tardios}`, como recuentos.

`hash_lote` = SHA-256(canon(aceptados)) según B25. En el modo lote, los aceptados incluyen los tardíos incorporados a su ventana, en orden de llegada.
