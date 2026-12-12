# Fase 3D · Especificación experimental y de cálculos · Clase 05

Documento normativo para tres implementaciones que no comparten código:

1. **Experimentos con scikit-learn** (`scripts/c05/experimentos.py`): producen el artefacto `tests/fixtures/c05/experimentos.json`. Es el resultado de modelos entrenados, no una referencia.
2. **Referencia independiente** (`tests/support/c05_reference.py`, Python puro sin numpy, pandas ni sklearn): recalcula a partir de `dataset.json` y de las predicciones del artefacto, y escribe `tests/fixtures/c05/expected.json`.
3. **Motor del navegador** (`clases/05/gobernanza-motor.js`, `window.C05Governance`): se prueba contra `expected.json`.

Ninguna cifra del contenido se escribe a mano: sale de `expected.json` o de `experimentos.json`. El generador de datos es `tests/support/c05_build_fixture.py` (con `--check`), que escribe `tests/fixtures/c05/dataset.json` y la copia para el navegador `clases/05/datos.js` (`window.C05Data`). Semilla global: **20270118**. Generador: `numpy.random.default_rng(semilla)` solo en el fixture; los consumidores leen el JSON y no regeneran nada.

## 0. Convenciones comunes

- **Redondeo:**
  - Los valores continuos del dataset se guardan con 2 decimales.
  - Las métricas se publican con 6 decimales, redondeo half-up sobre el valor exacto. La referencia usa `fractions.Fraction`.
  - El motor JS redondea a 6 decimales para comparar, con tolerancia 1e-9.
- **Clase positiva:** 1, «abandona». Umbral de decisión: probabilidad ≥ 0,5. El caso empate = 0,5 cuenta como positivo.
- **Métricas desde la matriz de confusión** (vp, fp, fn, vn):
  - accuracy = (vp+vn)/n, con n > 0 siempre.
  - precision = vp/(vp+fp). Si vp+fp = 0, vale **null** («no definida: el modelo no predijo positivos»).
  - recall = vp/(vp+fn). Si vp+fn = 0, vale **null** («no definida: no hay positivos reales»).
  - F1 = 2·P·R/(P+R). Es null si P o R es null; vale 0 si P = R = 0.
  - No se usa el `zero_division` de sklearn para publicar: el artefacto guarda las predicciones y las métricas se recalculan con esta regla.
- **Particiones:** campo `conjunto` ∈ {entrenamiento, prueba} fijado en el dataset. El conjunto de prueba de referencia no se modifica en ningún experimento de entrenamiento.

## 1. D1 · Clientes para el modelo de abandono (calidad para ML)

**Dataset** `ml.clientes`: 600 filas. Identificador `id` = «M001»…«M600».

| Campo | Generación (orientativa; manda el JSON) |
|---|---|
| `consumo_mensual` | miles COP, lognormal acotada a [40, 260], 2 decimales |
| `tickets_6m` | entero de Poisson (λ≈2), acotado a [0, 12] |
| `meses_antiguedad` | entero en [1, 72] |
| `pagos_tardios` | entero en [0, 5] |
| `fuente` | «crm_a» (≈60 %) o «crm_b» (≈40 %): sistemas de origen, usados en el escenario de integración |
| `abandono` | 0/1 de Bernoulli con logit = −2,2 + 0,45·tickets + 0,55·pagos − 0,035·meses + 0,004·(consumo−120). Prevalencia objetivo 30–40 % |
| `conjunto` | partición estratificada por `abandono`: 400 entrenamiento, 200 prueba |

**Modelo base:** `Pipeline([SimpleImputer(strategy="median"), StandardScaler(), LogisticRegression(max_iter=1000, random_state=0)])`.
- Variables: las cuatro numéricas.
- Se ajusta solo con filas de entrenamiento: imputación y escalado aprenden solo del entrenamiento, sin fuga.

**Experimentos de degradación del entrenamiento.** El conjunto de prueba es siempre las 200 filas originales. Cada experimento declara qué filas o valores cambia y con qué semilla, y la transformación se guarda en `dataset.json` (`ml.experimentos[...]`) como lista de cambios, para que la referencia y el notebook la reproduzcan sin aleatoriedad.

| id | Condición | Transformación del entrenamiento (determinista, listada en el JSON) |
|---|---|---|
| `E0` | Referencia | ninguna |
| `E1` | Valores faltantes no aleatorios | `tickets_6m` = nulo en el 35 % de los clientes que abandonan y en el 10 % de los que no |
| `E1r` | Remediación: imputación con indicador | E1 con `SimpleImputer(median, add_indicator=True)` |
| `E2` | Ruido de medición | `pagos_tardios` += ruido entero en {−2…2} (mitad de las filas), acotado a [0, 5] |
| `E3` | Error de etiquetado | el 30 % de los `abandono` = 1 del entrenamiento pasa a 0 (registro tardío de bajas) |
| `E3r` | Remediación: revisión de etiquetas | se restauran las etiquetas de una muestra revisada: 60 % de las alteradas, ids listados |
| `E4` | Duplicados | 120 filas de clientes que no abandonan y tienen antigüedad > 36 se duplican 3 veces |
| `E4r` | Remediación: deduplicación por `id` | vuelve al entrenamiento original; debe coincidir con E0 y se comprueba |
| `E5` | Sesgo de selección | el entrenamiento se reduce a clientes con `meses_antiguedad` > 12 (representación incompleta) |
| `E6` | Problema de integración | en las filas de `fuente` = «crm_b», `meses_antiguedad` llega en días (×30) |
| `E6r` | Remediación: conversión por fuente | ÷30 en «crm_b»; coincide con E0 y se comprueba |

**Escenarios de degradación en inferencia.** El modelo es E0 y no se reentrena; se alteran solo los datos de prueba (copia):

| id | Condición |
|---|---|
| `I1` | 30 % de `tickets_6m` nulo en prueba; el pipeline imputa con la mediana aprendida |
| `I2` | `meses_antiguedad` en días (×30) para `fuente` = «crm_b» |
| `I3` | `consumo_mensual` multiplicado por 1000 (cambio de unidad) en el 50 % de las filas |

**Artefacto `experimentos.json`.** Para cada experimento guarda:
- configuración;
- n_entrenamiento y n_prueba;
- prevalencia de entrenamiento;
- predicciones (0/1) por `id` de prueba;
- probabilidades con 6 decimales;
- coeficientes del modelo;
- versiones de Python, sklearn, numpy y pandas.

No guarda métricas como fuente: las métricas publicadas salen de `expected.json`.

**Comprobaciones de la referencia sobre el artefacto:**
- las predicciones son coherentes con las probabilidades (umbral 0,5);
- la partición es la del dataset y hay 200 filas de prueba en todos los experimentos;
- los ids de entrenamiento y prueba son disjuntos;
- E4r ≡ E0 y E6r ≡ E0 en predicciones;
- la referencia recalcula matriz y métricas.

**Resultados honestos:** no se exige que una remediación mejore. El contenido interpreta lo que salga, sea mejora, empeoramiento o ningún cambio, y explica por qué.

**Prueba de fuga:** el notebook y los experimentos ajustan imputador y escalador dentro del pipeline con `fit` solo en entrenamiento. La referencia comprueba que la mediana usada por el imputador de E0 es la mediana del entrenamiento, no la del conjunto completo. El artefacto la guarda y la referencia la recalcula.

## 2. D2 · Detección de anomalías

**Dataset** `anomalias.eventos`: 260 eventos de facturación con `id` («A001»…), `valor` (miles COP) y `consumo_gb`. Hay 240 eventos normales, con valor y consumo correlacionados, y 20 inyectados, con el campo `referencia`:
- 10 **errores confirmados**:
  - valor negativo (2);
  - unidad ×1000 en valor (3);
  - consumo imposible > 2000 GB (2);
  - consumo 0 con valor alto (3).
- 10 **anomalías legítimas**:
  - clientes empresariales grandes reales (5);
  - picos de una promoción documentada (5).
- El resto: `normal`.

Además, `anomalias.limpio`: los 240 eventos normales, para la prueba «sin anomalías».

**Métodos:**

1. **Reglas deterministas (dominio):**
   - `valor` < 0 → alerta «valor negativo»;
   - `consumo_gb` > 1000 → alerta «consumo fuera del máximo del plan»;
   - `consumo_gb` = 0 y `valor` > 100 → alerta «cobro sin consumo».
   - Los parámetros son fijos y declarados.
2. **Estadístico:**
   - z-score por variable con media y desviación poblacional del propio lote; alerta si |z| > k para alguna variable. k ∈ {2, 2,5, 3}; k ≤ 0 o no numérico → error `PARAMETRO_INVALIDO`. Si la desviación es 0, esa variable no genera alertas, con aviso.
   - IQR por variable, con cuartiles por interpolación lineal (método «linear», como numpy por defecto); alerta fuera de [Q1 − k·IQR, Q3 + k·IQR] con k ∈ {1,5, 3}.
   - La referencia los recalcula en Python puro.
3. **Isolation Forest:** `IsolationForest(n_estimators=200, contamination=c, random_state=0)` sobre (`valor`, `consumo_gb`) sin escalar, con c ∈ {0,02, 0,05, 0,08}. Es un artefacto precalculado (`experimentos.json` → `anomalias.isolation_forest[c]`: lista de ids señalados y puntuaciones). La interfaz lo declara y no lo recalcula.

**Métricas de detección** frente a la referencia conocida (positivo = `error` ∪ `anomalia_legitima`):
- vp, fp, fn, vn, precision, recall y F1, con la regla del §0;
- desglose de alertas por tipo de referencia (cuántos errores y cuántas legítimas captura cada método).

Mensaje obligatorio: una alerta no es un error confirmado; las legítimas detectadas requieren revisión humana y no corrección.

**Casos límite** (en `expected.json`):
- lote limpio, con 0 alertas por reglas;
- lote vacío → error `LOTE_VACIO`;
- lote de un elemento: z con desviación 0 → 0 alertas y aviso;
- todos iguales.

## 3. D3 · Monitoreo de distribuciones y del modelo

**Referencia:** las 400 filas de entrenamiento de D1, variables `consumo_mensual` y `tickets_6m`.

**Ventanas de producción** `monitoreo.ventanas`, de 200 filas cada una, con las mismas columnas de D1 y su `abandono` cuando hay etiquetas:

| id | Escenario | Etiquetas |
|---|---|---|
| `W1` | Estable (mismo generador, otra subsemilla) | sí |
| `W2` | Data drift: consumo desplazado (+35 %), misma relación X→y | sí |
| `W3` | Problema de calidad: 25 % de `tickets_6m` nulo y consumo en COP (×1000) en el 20 % | sí |
| `W4` | Concept drift: misma distribución de X que la referencia y relación X→y cambiada (los tickets ya no predicen abandono; las pagos tardíos pesan más) | sí |
| `W5` | Drift sin etiquetas: como W2, con `abandono` = null | no |

**Indicadores** (calculados en el motor y en la referencia):
- **PSI** por variable:
  - 10 intervalos con bordes en los deciles de la referencia (cuantiles por interpolación lineal, extremos abiertos −∞/+∞);
  - proporciones por intervalo excluyendo nulos;
  - proporción 0 sustituida por ε = 0,0001 antes del logaritmo (se declara);
  - PSI = Σ (o − r)·ln(o / r);
  - valores repetidos en un borde: el intervalo es (a, b], cerrado a la derecha.
- **Estadístico KS** de dos muestras: D = máx |F_ref(x) − F_obs(x)| sobre los valores combinados, excluyendo nulos.
- **Tasa de nulos** por variable y **diferencia de medias**.
- **Rendimiento del modelo E0 en la ventana:** predicciones precalculadas por sklearn en `experimentos.json` (`monitoreo[W]`). Las métricas se recalculan con el §0 **solo si hay etiquetas**; en W5 se declaran «no calculables sin etiquetas».

**Umbrales ilustrativos (convención de la industria, no norma):**
- PSI < 0,10 estable; 0,10–0,25 cambio moderado; > 0,25 cambio significativo.
- Caída de recall > 0,10 respecto a E0 en prueba = degradación observada.

**Lógica de decisión (el motor la implementa; la referencia la verifica)**, de forma que cada señal quede separada de su interpretación:
- alerta de datos si algún PSI > 0,25 o tasa de nulos > 0,05;
- degradación confirmada solo si hay etiquetas y se cumple la caída de recall;
- W4 debe mostrar degradación con PSI bajo (concept drift);
- W2 debe mostrar alerta de datos; la degradación depende de lo que digan las métricas reales, y se reporta tal cual.

## 4. D4 · Cadena de registros con hash (integridad verificable)

**SHA-256:** implementación propia sincrónica en el motor (FIPS 180-4), verificada con vectores conocidos:
- `""` → `e3b0c442…b855`;
- `"abc"` → `ba7816bf…15ad`;
- `"abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq"` → `248d6a61…06c1`;
- la cadena UTF-8 `"Gobernanza de datos"`, con el valor que dé `hashlib`.

En las pruebas E2E se contrasta además con Web Crypto (`crypto.subtle.digest`) cuando está disponible. La interfaz no depende de Web Crypto, así que funciona igual en `file://` y en Pages.

**Registros** `cadena.registros`: 8 evidencias del caso integrador (decisiones de calidad, remediaciones, aprobaciones), con `indice`, `fecha`, `actor` (rol) y `evento` (objeto).

**Serialización canónica:** JSON con claves ordenadas, separadores `,` y `:` sin espacios, UTF-8 sin escapar (`ensure_ascii=False`).

**Hashes:**
- `hash_contenido` = SHA-256(serialización canónica de `evento`);
- `hash_anterior` = `hash_bloque` del registro previo; en el génesis, 64 ceros;
- `hash_bloque` = SHA-256(`indice|fecha|actor|hash_contenido|hash_anterior`), con `|` como separador literal y el índice en decimal.

**Referencia confiable:** el `hash_bloque` del último registro original, guardado aparte, que representa un anclaje externo (por ejemplo, publicado o firmado).

**Verificación** del registro i, en orden:
1. `contenido_alterado`: recalcular hash_contenido; si difiere, el contenido se alteró.
2. `bloque_alterado`: recalcular hash_bloque; si difiere, se editó un hash o un campo.
3. `enlace_roto`: hash_anterior ≠ hash_bloque del registro i−1.

El primer registro inválido marca los siguientes como «no confiables a partir de i».

**Escenarios en `expected.json`:**
- original válida;
- contenido del registro 4 modificado;
- hash_contenido del registro 4 editado a mano;
- hash_anterior del registro 6 cambiado;
- registro 3 eliminado;
- **reencadenamiento** tras modificar el 4: la cadena es internamente válida, pero su último hash ≠ referencia confiable → «alteración detectada solo frente al anclaje externo».

Límites que el contenido debe declarar:
- una cadena local no es una blockchain distribuida: no hay red, consenso ni firma;
- un hash prueba integridad respecto de un valor previo, no veracidad del dato;
- quien controla todo el registro puede reencadenar.

## 5. Adquisición avanzada (RF-C05-03)

**Datos** `adquisicion.eventos`: 24 lecturas de un flujo simulado (sensor o API), con `id`, `ts_evento`, `ts_llegada`, `valor` y `fuente`. Incluyen:
- 2 duplicados (mismo `id`);
- 2 tardíos, con llegada posterior al cierre de su ventana;
- 2 inválidos, con `valor` nulo o fuera de rango.

**Procesamiento comparado:**
- **lote** (todo junto al final);
- **flujo** con ventanas de 5 minutos por `ts_evento`, que cierran cuando llega un evento con `ts_llegada` ≥ fin de ventana + 2 min de tolerancia.

Por ventana se publican: aceptados, duplicados descartados, inválidos a cuarentena, tardíos (en flujo se reportan aparte; en lote se incorporan) y promedio de `valor` aceptado.

**Registro de trazabilidad:** por cada lote o ventana, `{fuente, n_entrada, n_aceptados, hash_lote}`, con `hash_lote` = SHA-256 de la serialización canónica de la lista de ids aceptados en orden.

La referencia recalcula todo. CDC, IoT real, Kafka y Flink solo se mencionan, como profundización.

## 6. Caso integrador (RF-C05-08)

El escenario es elaboración didáctica (`clases/05/caso.js` o dentro de `simulaciones.js`).
- Sus cifras citan D1 (E0, E6, I2), D3 (W3, W4) y D4. No calcula métricas nuevas.
- Su máquina de estados (evidencias examinadas, hipótesis, información faltante, responsables asignados, acciones, controles, decisiones registradas, verificación) es determinista y se prueba en el motor: transiciones y retroalimentación por decisión.

## 7. Archivos y responsables

| Archivo | Autor | Prohibido |
|---|---|---|
| `tests/support/c05_build_fixture.py`, `tests/fixtures/c05/dataset.json`, `clases/05/datos.js` | Sonnet · datos | escribir la referencia o el motor |
| `scripts/c05/experimentos.py`, `tests/fixtures/c05/experimentos.json` | Sonnet · datos | — |
| `tests/support/c05_reference.py`, `tests/fixtures/c05/expected.json` | Sonnet · referencia | leer `experimentos.py` o el motor JS |
| `clases/05/gobernanza-motor.js`, `tests/unit/c05-motor.test.mjs` | Sonnet · motor | leer `c05_reference.py` |

## 8. Enmiendas normativas tras la planificación conjunta (prevalecen sobre §0–§7)

Fuente: `docs/fases/03d/revision-planificacion.md`, la revisión crítica de Sonnet con corridas exploratorias. Decisión del arquitecto:

**Aceptadas como normativas.** Las enmiendas B1–B29 se aplican con su texto literal, salvo lo que se precisa abajo. Resumen:
- **D1:**
  - Calibración (B1): prevalencia entre 0,30 y 0,40.
  - 1000 filas, 600/400 (B2), con filas compactas.
  - E5 = entrenamiento solo con `pagos_tardios` = 0. E2 con ruido en entrenamiento y prueba. E1 declarado sin efecto (B3).
  - Comparación apareada `cambios`/`empeoran`/`mejoran` y EE (B4).
  - Listas de cambios por id y recomputación en Python puro como prueba de ausencia de fuga (B5).
  - Margen |p − 0,5| ≥ 1e-5 (B6).
  - Generador solo con `random.Random(20270118).random()` (B7).
  - CI sin sklearn (B8).
  - `clases/05/experimentos-datos.js` (B9).
  - Casos límite de métricas (B10). Tolerancia 1e-6 (B11). E4 = 3 copias adicionales de 120 filas (B12).
- **D2:**
  - z sin raíz, `SIN_VARIABILIDAD`.
  - Cuantiles con posición entera, IQR estricto y margen de seguridad (B13).
  - Isolation Forest con `score_samples`, `offset_` y semillas 1 y 2 para c = 0,08; tres vistas de métricas (B14).
- **D3:**
  - Degradación por caída de F1 > 0,10. Ventanas de 400. W4 = inversión del signo de tickets con prevalencia calibrada. Aserciones de diseño (B15).
  - PSI con bordes deduplicados (B16). KS exacto (B17). Tabla de decisión (B18). Indicadores sin etiquetas (B19).
- **D4:**
  - `canon` con solo enteros, claves ASCII y NFC (B20).
  - `hash_bloque` = SHA-256(`canon({...})`) sin «|» (B21).
  - Escalera del atacante de 8 escenarios (B22). Anclaje (índice, hash) (B23).
  - Vectores SHA y `canon` (B24). `hash_lote` con `canon` (B25).
- **Contenido:**
  - Correcciones de cita (B26).
  - Reutilización de ids (B27). Matriz de mapeo del paso 9 sin respuesta redactada (B28).
  - Esquema de artefactos `docs/fases/03d/esquema-artefactos.md`, escrito por el agente de datos (B29).

**Sugerencias opcionales aceptadas:**
- (c)1: AUC (rangos medios, exacta) como métrica informativa de I1–I3 y del monitoreo. No interviene en las decisiones.
- (c)5: la contingencia `contingencia-fuga` pasa a «Una variable que llega del futuro». E7 incluye `llamadas_retencion_30d`, generada a partir de `abandono`. La fuga de escalado o imputación se declara error de método con efecto menor.
- (c)6: E4r y E6r sin predicciones propias. Se verifica la identidad de las filas.
- (c)7: umbral deslizante con probabilidades de 4 decimales.
- (c)9: en sesión se proyectan E3, E6, E1/E1r e I2, y W2 y W4. El resto queda en Estudio.
- (c)10: el contenido no escribe cifras a mano. Los generadores (`scripts/c05/`) las insertan desde `expected.json` / `experimentos.json`, y una prueba busca cada cifra publicada en esos JSON.
- (c)12: etiqueta «Criterio operativo (convención)» para los umbrales.

**Rechazadas o diferidas:**
- R5: el repaso global ya está implementado y probado (`repaso.html`, `tests/unit/repaso.test.mjs`, `tests/e2e/repaso.spec.js`) y lo exige RF-C05-13. Se mantiene en la 3D.
- (c)2: z con referencia limpia; queda solo como mención en la ampliación.
- (c)4: E1m; diferido por alcance.
