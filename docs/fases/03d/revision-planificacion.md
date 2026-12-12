# Revisión crítica de planificación · Clase 05 (Fase 3D)

Revisor: Sonnet (solo lectura sobre el repositorio). Documentos revisados: `plan-academico.md`, `especificacion-experimental.md`; patrón de referencia: 03c, `c04_build_fixture.py`, `c04_reference.py`, `clases/04/config.js`; fuentes institucionales extraídas (libro §2.6, AF2, Actividad 2.1, Ruta general).

**Método.** No me limité a leer: reproduje D1, D2 y D3 con scikit-learn 1.8.0 / numpy 2.4.4 / pandas 2.3.3 (las versiones de `requirements-notebooks.txt`) en un directorio temporal fuera del repositorio (scripts exploratorios no versionados). Las cifras que cito son de esas corridas (varias semillas, 8–10 por celda) y sirven para dimensionar, no para publicar: las cifras publicables saldrán de los artefactos reales. Ningún archivo del repositorio fue modificado; solo se creó esta carpeta bajo `tmp/` (ignorada por git).

Resumen del veredicto: la arquitectura (generador → sklearn → referencia en Python puro → motor JS) es correcta y se puede aprobar. Pero **la especificación D1/D3 no produce, tal como está escrita, los efectos que el plan promete**: hay cuatro defectos que obligan a cambiar parámetros antes de generar nada (prevalencia, tamaño de prueba, E1/E2/E5, regla de degradación/W4). D4 tiene dos defectos lógicos (escenario 3 indistinguible del 2, separador `|`) y varias ambigüedades de serialización. El plan académico es fiel a las fuentes con cinco correcciones puntuales de cita.

---

## (a) Aprobado tal cual

Plan académico:
- Citas verificadas contra el texto extraído y las imágenes: §2.6.1 pp. 71–79 (Tabla 7 p. 73, Figura 16 p. 72, retos del scraping p. 76 en el recuadro «¿Sabías qué?»); §2.6.2 desde p. 79 (Tabla 8 p. 81, Figura 17 p. 80); §2.6.3 desde p. 83 (Figura 18 p. 84, Tabla 9 p. 85); §2.6.4 desde p. 85; «nunca puede ser alterada» p. 83 (literal); «integridad e inmutabilidad» en la Tabla 9 p. 85 (confirmado en la imagen); «la inteligencia artificial automatiza la validación… Blockchain asegura su transparencia e inmutabilidad» p. 90 (literal); ruido y modelos predictivos p. 57; sesgo en modelos de ML p. 55 y p. 65; anomalías en caracterización p. 44; auditoría continua y políticas éticas de IA p. 43.
- AF2 (pp. 2–4): foro en el apartado Juzgar, «no tendrá incidencia en la calificación», pregunta orientadora, tres criterios y cuatro lecturas coinciden con el original.
- Actividad 2.1: 50 %, individual, paso 9 con el verbo «Explica… podría fortalecer… mediante aspectos como a)–d)», rúbrica 30/30/25/15, el criterio del 25 % contiene la frase citada. Política de IA y porcentajes 40/50/10 en Ruta general p. 11. Fechas atribuidas a `curso.js` y no a los documentos: correcto.
- La interpretación del paso 9 («explicar, no implementar»; se elige una tecnología; aspectos orientativos) es fiel al texto.
- Suma de minutos: 4+8+13+10+10+10+7+15+7+4+1+1 = 90; bloque 1 = 45, bloque 2 = 35. Coherente con `session` de `clases/04/config.js`.
- Matiz obligatorio sobre Blockchain/IA (inmutabilidad práctica; hash ≠ veracidad; alerta ≠ error confirmado).
- Orden de producción datos → referencia → motor y reparto de autoría de §7 de la especificación (con las correcciones de (b)-18).
- Estructura de métricas §0 (null para P/R no definidas, F1 = 0 con P = R = 0, no usar `zero_division` de sklearn) y el principio «una remediación no está obligada a mejorar».

---

## (b) Cambios obligatorios

### D1 · Experimentos con scikit-learn

**B1. La fórmula del logit, tal como está, no da prevalencia 30–40 % y el modelo casi no predice positivos.**
Con consumo lognormal(ln 110; 0,35), tickets Poisson(2), meses uniforme 1–72, pagos Poisson(0,9) y el logit de la especificación, la prevalencia salió **17 %**; con umbral 0,5 el modelo E0 predijo 6 positivos de 200 (recall 0,09). En ese régimen todas las métricas de E0–E6 son ruido. La especificación no fija la distribución de `pagos_tardios` ni el comportamiento del intercepto, así que es indeterminada. Sustituir el cuadro de generación por:

> `consumo_mensual` = clip(round(exp(N(ln 110; 0,35)), 2), 40, 260) · `tickets_6m` = min(Poisson(2), 12) · `meses_antiguedad` = entero uniforme en [1, 72] · `pagos_tardios` = min(Poisson(1,2), 5) · `fuente` = «crm_a» con probabilidad 0,6, si no «crm_b» · `abandono` ~ Bernoulli(σ(η)), η = −1,2 + 0,45·tickets + 0,55·pagos − 0,035·meses + 0,004·(consumo − 120).
> El generador **falla** si la prevalencia global no está en [0,30; 0,40] o si la de entrenamiento y la de prueba difieren de la global en más de 2 puntos porcentuales.

(Comprobado: prevalencia ≈ 0,32 con 20 000 filas; 0,30–0,35 con n = 1000 en varias semillas.)

**B2. Tamaño: 200 filas de prueba son insuficientes; usar 1000 filas (600 entrenamiento / 400 prueba).**
Con 400/200 y los parámetros calibrados, a lo largo de 8–10 semillas la accuracy de **cualquier** experimento queda a ≤ 0,04 de E0 (el error estándar binomial con n = 200 ya es ≈ 0,03) y a veces *sube*. Con 800/400 las diferencias reales (E3, E6) se separan mejor del ruido. Propongo 600/400 (comprobado con 1000 filas en d1e.py). Texto:

> `ml.clientes`: 1000 filas, «M0001»…«M1000». Partición estratificada por `abandono`: 600 `entrenamiento`, 400 `prueba`. Ventanas de monitoreo: 400 filas (ver B14).

Consecuencia práctica (tamaño de `datos.js`): guardar las filas como arreglos compactos, una fila por línea, no como objetos con `indent=1` (1000 objetos de 8 claves ≈ 200 KB por copia; `datos.js` de la C04 pesa 20 KB). Texto: «`ml.clientes` = `{columnas: [...], filas: [[...], ...]}` con una fila por línea». Verificar que el patrón de `c04_build_fixture.py` (`json.dumps(..., indent=1)`) se adapta con un serializador propio en esa sección.

**B3. Efecto observable real de cada experimento: E1, E2 y E5 no muestran nada con LogisticRegression y la definición actual.**
Resultados (mediana [mín, máx] de 8–10 semillas; 400/200 salvo indicación; «flips» = predicciones de prueba que cambian respecto de E0):

| Experimento | Hallazgo |
|---|---|
| E1 (35 %/10 % nulos en tickets) | accuracy igual a E0; flips 2–5 de 200; AUC igual. **No interpretable.** |
| E1r (con indicador) | **empeora** el recall (0,40 → 0,25 a 400/200; 0,44 → 0,32 a 800/400): el indicador aprende un atajo. Efecto real, reproducible y didáctico. |
| E2 (ruido ±2 en pagos, solo entrenamiento, 50 % filas) | accuracy ±0,01; flips 13. Indistinguible del ruido. Con ruido también en la prueba (instrumento defectuoso), AUC 0,74 → 0,71 y flips 21–38. |
| E3 (30 % de positivos pasan a 0) | recall 0,42 → 0,12 (400/200); 0,45 → 0,15 (800/400). **Robusto.** |
| E4 (duplicados) | recall 0,42 → 0,30 (400/200); 0,45 → 0,39 (800/400), con rango solapado. Moderado. |
| E5 (antigüedad > 12) | flips 8; sin efecto. **No interpretable.** |
| E6 (meses ×30 en crm_b, solo entrenamiento) | AUC 0,74 → 0,68; flips ≈ 31. **Robusto.** |
| I1 (30 % tickets nulo en prueba) | accuracy −0,01: la imputación por mediana lo enmascara. Honesto pero «no pasa nada». |
| I2 (meses ×30 en crm_b, prueba) | AUC 0,77 → 0,59. **Fuerte.** |
| I3 (consumo ×1000 en 50 %) | accuracy 0,75 → 0,56; positivos predichos 48 → 123. **Fuerte.** |

Cambios obligatorios:
- **E5**: sustituir «`meses_antiguedad` > 12» por una representación incompleta que sí importa. Texto: «`E5` Sesgo de selección: el entrenamiento se reduce a los clientes con `pagos_tardios` = 0 (la muestra solo contiene buenos pagadores; la variable queda constante)». Resultado medido (10 semillas, 1000 filas): F1 0,55 → 0,18 (mediana), AUC 0,79 → 0,72, flips 70 de 400.
- **E2**: «ruido de medición en `pagos_tardios` (±2, todas las filas de entrenamiento **y** de prueba, mismas listas de cambios)»; si se prefiere solo entrenamiento, el contenido debe declarar que el efecto es nulo y por qué (los modelos lineales atenúan el coeficiente pero conservan el orden).
- **E1**: se puede conservar la definición, pero el contenido debe afirmar que **E1 no cambia el resultado** y que lo notable es E1r. No inventar un efecto.
- Añadir al §1 la regla de lectura: «Una diferencia de accuracy menor que 2·EE, con EE = √(p(1−p)/n_prueba), no se interpreta como efecto. Para decidir si un experimento afecta se usan además `cambios_vs_E0`, `empeoran` y `mejoran` (B4)».

**B4. Añadir indicadores de comparación apareados (baratos y enteros): `cambios`, `empeoran`, `mejoran`.**
Para cada experimento y escenario con respecto a E0: `cambios` = n.º de filas de prueba cuya predicción difiere de E0; `empeoran` = E0 acertaba y el experimento falla; `mejoran` = al revés. Son enteros, se recalculan en la referencia en tres líneas y en el motor igual; dan una lectura honesta («de 400 clientes, 31 cambian de decisión: 24 empeoran y 7 mejoran») sin necesidad de pruebas estadísticas. Texto: «`expected.json → ml.comparacion[id] = {cambios, empeoran, mejoran, error_estandar_accuracy}` con `error_estandar_accuracy` = √(accuracy·(1 − accuracy)/n_prueba), 6 decimales.»

**B5. Reproducción de las transformaciones en Python puro: listas explícitas y *verificación de recomputación*.**
La referencia no reentrena. Lo que sí puede y debe hacer es reaplicar las listas y comprobar que lo que guardó sklearn es consecuencia de los datos transformados. Esto además es la prueba de ausencia de fuga. Texto para §1:

> **Listas de cambios** (`dataset.json → ml.experimentos[id]`), todas por `id` de cliente, sin aleatoriedad en los consumidores. `E1`: `{"tickets_6m_a_nulo": [ids]}`. `E2`: `{"pagos_tardios": {"M0012": 3, …}}` (valor final). `E3`: `{"abandono_a_0": [ids]}`; `E3r`: `{"abandono_a_1": [ids]}` (restauración de la muestra revisada). `E4`: `{"copias_adicionales": {"M0105": 3, …}}` (cada `id` conserva su identificador en las copias; el entrenamiento tiene 4 apariciones de ese `id`). `E4r`: `{"deduplicar_por": "id"}`. `E5`: `{"excluir": [ids]}`. `E6`: `{"meses_antiguedad": {"M0042": 1260, …}}`; `E6r`: `{"meses_antiguedad_dividir_30": [ids]}`. `I1`–`I3` con el mismo formato sobre prueba.
> **Contenido de cada experimento en `experimentos.json`**: `columnas_modelo` (en orden; con indicador, las columnas indicadoras al final), `imputador` (`estadisticos` = mediana por columna, `indicadores` = columnas con indicador), `escalador` (`media`, `escala`, con **desviación poblacional, ddof = 0**), `coeficientes` e `intercepto` con 12 decimales, `probabilidades` de prueba con 6 decimales, `predicciones` y n.º de filas de entrenamiento.
> **Comprobaciones de la referencia (sin sklearn):** (1) reaplicar la lista al entrenamiento original y verificar `n_entrenamiento`, prevalencia, nulos y que `imputador.estadisticos` es la mediana **del entrenamiento transformado** (la mediana de los valores no nulos; par → media de los dos centrales) y **no** la del conjunto completo (mostrar en `expected.json` ambas medianas y que difieren); (2) `escalador.media` y `escala` coinciden con media y desviación poblacional del entrenamiento imputado; (3) recomputar `p = σ(intercepto + Σ coef_j·(x_j − media_j)/escala_j)` para cada fila de prueba (sigmoide estable: para η < 0 usar e^η/(1 + e^η)) y comprobar |p − p_guardada| ≤ 5e-6; (4) predicción = (p ≥ 0,5) coincide con `predicciones`; (5) `E4r` y `E6r`: el conjunto de filas de entrenamiento tras la corrección es idéntico al de E0 (mismos `id`, mismos valores). Estas comprobaciones sustituyen a «E4r ≡ E0 en predicciones».
> **Fuga**: la prueba (1)–(2) es la prueba de ausencia de fuga. Además, el artefacto guarda `mediana_completa_referencia` (solo informativa) para mostrar cuánto difiere de la de entrenamiento.

**B6. Umbral y empates.** `predict` de sklearn usa p > 0,5; la especificación dice ≥ 0,5. Texto: «El generador de experimentos **falla** si alguna fila de prueba tiene |p − 0,5| < 1e-5 (sin ambigüedad de redondeo ni de empate), de modo que ≥ y > coinciden».

**B7. Generador de datos con la biblioteca estándar, no `numpy.random.default_rng`.**
`numpy.random.Generator` no garantiza igualdad de flujo entre versiones (política NEP 19) y el `--check` de CI compara el fixture byte a byte (el CI fija numpy 2.4.4, pero el fixture dejaría de ser reproducible por quien no tenga esa versión, y `c04_build_fixture.py` solo usa `random`). Texto: «El generador usa `random.Random(20270118)` y **solo su método `random()`**; las demás variables se derivan con funciones propias (normal por Box–Muller; Poisson por el algoritmo de Knuth; entero uniforme = `1 + int(random()·72)`). No usa numpy; las particiones usan una permutación derivada de `random()` (Fisher–Yates) por estrato». Con ello `--check` funciona sin numpy ni sklearn.
Y para Colab: el notebook incluye el mismo generador (no una tabla literal de 1000 filas) y termina con `assert sha256(serialización canónica de ml.clientes) == '<hash>'`; una prueba unitaria compara ese literal con el `dataset.json`. Es la misma función de D4 (§4), con valor didáctico adicional.

**B8. `--check` y versiones.** `experimentos.json` **no** se compara byte a byte en CI: `scripts/c05/experimentos.py --check` (opcional, requiere sklearn) compara predicciones exactas y probabilidades con tolerancia 1e-5; CI solo ejecuta `c05_build_fixture.py --check` y `c05_reference.py --check`, que no importan sklearn. Dejarlo escrito en §0.

**B9. Falta el archivo de navegador del artefacto.** El laboratorio (`#mlQualityLab`) necesita las predicciones; §7 solo declara `clases/05/datos.js`. Añadir: «`clases/05/experimentos-datos.js` (`window.C05Experiments`), generado por `experimentos.py`: por experimento, `predicciones` como cadena de 0/1 en el orden de `ml.clientes` de prueba, y `probabilidades` a 4 decimales solo si la interfaz tiene control de umbral. Autor: Sonnet · datos». Sin él el motor no tiene de dónde leer.

**B10. Casos límite de las métricas.** Los experimentos reales nunca producirán `precision = null`. Añadir: «`expected.json → metricas_limite`: matrices sintéticas (vp+fp = 0; vp+fn = 0; vp = fp = fn = 0; P = R = 0; todo acierto; n = 1) con los valores esperados según §0; el motor las prueba directamente».

**B11. Tolerancia de comparación.** «tolerancia 1e-9 sobre valores redondeados a 6 decimales» es frágil (una diferencia de 1e-6 por redondeo en un empate de media unidad se reportaría como fallo). C04 usa 1e-6. Texto: «El motor compara el valor **sin redondear** con el de `expected.json` con tolerancia 1e-6; las métricas racionales se comparan además por la fracción exacta cuando `expected.json` publica `{num, den}`».

**B12. Redefinir lo que dice el §1 sobre E4.** «se duplican 3 veces» es ambiguo (¿3 copias o total 3?). Texto: «se añaden 3 copias adicionales de cada una de 120 filas (4 apariciones por `id`); 120 filas elegidas por orden de `id` entre los clientes con `abandono` = 0 y `meses_antiguedad` > 36». Con 600 de entrenamiento habrá más de 120 candidatos (en 400 hubo 183): verificar en el generador.

### D2 · Anomalías

**B13.** El z-score con media y desviación del propio lote contaminado **es adecuado y didáctico**, precisamente porque ilustra el enmascaramiento: en una simulación análoga (260 eventos, 3 errores ×1000 en valor), `valor` pasó de media 95/σ 45 (lote limpio) a media 789/σ 6397 (lote contaminado); z con k = 3 capturó 5/10 errores y 0/10 legítimas, mientras que IQR (k = 3) capturó 5/10 errores y 10/10 legítimas con 1 falso positivo. Mantenerlo, con estas precisiones obligatorias:

> - **z**: se compara sin raíz: alerta si (x − μ)² > k²·σ² con μ y σ² del lote (población). Si σ² = 0, esa variable no alerta y se emite aviso `SIN_VARIABILIDAD`.
> - **Cuantiles**: posición p·(n − 1) calculada **con enteros**: para p = a/b, `h = (n − 1)·a`, `f = h // b`, `r = h % b`, `q = x[f] + (r/b)·(x[f+1] − x[f])` (si f = n − 1, `q = x[f]`). Se aplica igual a cuartiles (b = 4), a deciles (b = 10) y a la mediana. Prohibido calcular `(n−1)*0.25` o `(n−1)*0.1` en coma flotante.
> - **IQR**: alerta si x < Q1 − k·IQR o x > Q3 + k·IQR (desigualdad estricta); si IQR = 0, solo alertan los valores distintos de Q1.
> - **Margen de seguridad**: el generador del fixture falla si algún valor está a menos de 1e-6 (relativo a la escala de la variable) de algún umbral publicado (z con k ∈ {2; 2,5; 3}, IQR con k ∈ {1,5; 3}, reglas). Así la comparación en coma flotante del motor y la exacta de la referencia (con `Fraction(str(v))`, nunca `Fraction(float)`) no pueden discrepar.
> - Lotes límite (vacío, un elemento, todos iguales) **también** para IQR.

Resultados útiles para el contenido (simulación análoga, no publicar): reglas capturan 7/10 errores y 0 legítimas (las 3 de unidad ×1000 no tienen regla: declararlo); IQR k = 1,5 da 11 falsos positivos en datos asimétricos; z y IQR asumen simetría. Cada método tiene un nicho: es **diseño didáctico** y debe declararse como tal, sin concluir «cuál método es mejor».

**B14 (Isolation Forest).** Es razonable usar variables sin escalar y justificarlo: IF elige cortes uniformes entre el mínimo y el máximo de cada variable, por lo que es invariante a transformaciones afines por variable (comprobado: mismos 13 señalados escalado y sin escalar con c = 0,05). Es un buen contraste con z e IQR. Pero:
- Los señalados en el borde del contaminante **dependen de `random_state`** (con 0,08: ids {174} frente a {54} entre semillas 0, 1, 2). Texto: «El artefacto guarda además los señalados con `random_state` 1 y 2 para c = 0,08; el contenido no interpreta como hallazgo ningún id que cambie entre semillas».
- Guardar `score_samples` con 6 decimales y el umbral efectivo (`offset_`), no solo ids.
- `contamination = c` fija el *número* de alertas (≈ c·n); la interfaz debe decir que c es una decisión del operador, no un resultado.
- Métricas: la especificación define positivo = error ∪ legítima y exige a la vez el mensaje «legítima ≠ error». Publicar **dos** vistas: `recall_errores` (sobre los 10 errores) y `alertas_sobre_legitimas` (n.º de legítimas señaladas = casos que una corrección automática destruiría), y mantener la precisión/recall sobre error ∪ legítima como tercera vista.

### D3 · Monitoreo

**B15. El criterio «caída de recall > 0,10 = degradación» no es robusto y puede contradecir los escenarios.**
Medido con modelo E0, 5 semillas, ventanas de 400:
- Recall de la **ventana estable** frente al de prueba de E0: diferencias de hasta ±0,12 (ruido).
- Con la definición del borrador de W4 («los tickets ya no predicen; pagos pesan más», prevalencia libre) el recall **subió** en 2 de 3 semillas (0,38 → 0,41; 0,39 → 0,60): la degradación no se ve en recall.
- W3: el recall sube (0,48 → 0,55) porque el modelo marca como positivos las filas con consumo ×1000; lo que se degrada es la precisión (0,62 → 0,55 y 0,44) y la AUC (0,75 → 0,64).

Cambios:
> - **Métrica de degradación = F1** (con la regla de nulos del §0), no recall: «degradación observada si F1_prueba(E0) − F1_ventana > 0,10. Si F1 es `null` en la ventana o en la prueba, `null` (no evaluable)». Se publican también precisión, recall y accuracy, sin intervenir en la decisión.
> - **Tamaño de ventana 400** (ruido muestral de PSI ≈ (B − 1)·(1/n_ref + 1/n_obs) = 9·(1/600 + 1/400) ≈ 0,04 en lugar de 0,07 con 400/200). Con 200 filas observadas una ventana estable llegó a PSI = 0,12 en `tickets_6m` (> 0,10) solo por azar.
> - **W4 = inversión de la relación, no solo «pierde peso»**: misma distribución de X que la referencia (mismo generador y misma sub-semilla de X); `abandono` ~ Bernoulli(σ(η')), η' = c + **−0,45**·tickets + 0,55·pagos − 0,035·meses + 0,004·(consumo − 120), con c calibrado para que la prevalencia de W4 esté a ±3 puntos de la de la referencia (en mis corridas c ≈ +0,6 da prevalencia 0,32 igual a la de la referencia; calibrarlo en el generador por bisección y guardar `c`). Historia didáctica: «una campaña de retención atiende primero a quienes más reclaman». Medido con c = 0,5 (5 semillas, prevalencia de W4 entre 0,26 y 0,34): ΔF1 entre −0,13 y −0,22, AUC 0,56–0,64 frente a 0,71–0,77, **PSI de consumo y tickets ≤ 0,05**.
> - **Aserciones de diseño en el generador/experimentos** (se declara que las ventanas son construidas, no sorteadas; si una aserción falla, se ajusta un parámetro documentado, no se busca semilla en silencio): W1 con PSI < 0,10 en ambas variables, sin nulos y sin degradación; W2 y W5 con PSI_consumo > 0,25 y nulos < 0,05; W3 con nulos_tickets > 0,05; W4 con ambos PSI < 0,10, prevalencia a ±3 pp y degradación; esas aserciones se repiten como pruebas unitarias sobre `expected.json`.

**B16. PSI: definición inequívoca.** Reemplazar la viñeta actual por:
> - Bordes: los 9 deciles (p = i/10, i = 1…9) de la referencia con la regla entera de B13, **sin nulos**; se eliminan los bordes repetidos (conservando el orden). Con `k` bordes distintos hay `k + 1` intervalos: (−∞, e₁], (e₁, e₂], …, (e_k, +∞). Un valor v cae en el primer intervalo con v ≤ e_j (comparación estricta contra el borde superior: v > e_j pasa al siguiente).
> - Con `tickets_6m` (Poisson, discreta) los deciles se repiten: se obtienen ≈ 6 intervalos, no 10. El `expected.json` guarda `bordes` y `n_intervalos` por variable.
> - Proporciones sobre los valores no nulos de cada muestra; si el denominador es 0, PSI = `null`.
> - Para cada intervalo: r, o ← 0,0001 si valen 0 (se declara; las proporciones sustituidas ya no suman 1). PSI = Σ (o − r)·ln(o/r), con logaritmo natural. Redondeo a 6 decimales (half-up sobre el valor en coma flotante; tolerancia de B11).
> - El «umbral de 0,10/0,25» es una convención sin tabla de significancia; con ventanas de 400 y 6–10 intervalos el PSI de una ventana sin cambio ronda 0,02–0,06.
> - Aritmética de bordes entera (B13) y margen de seguridad: el generador falla si algún valor de una ventana está a menos de 1e-6 de un borde.

**B17. KS.** Texto: «D = máx_x |F_ref(x) − F_obs(x)| con F(x) = (n.º de valores ≤ x)/n sobre los valores no nulos; x recorre la unión de valores. Se calcula con fracciones exactas. No se publica p-valor». (Mi corrida: KS ≈ 0,05–0,08 en ventanas estables y 0,36–0,38 en W2/W5.)

**B18. Lógica de decisión: tabla explícita para que la interfaz no mezcle señal e interpretación.**
> `alerta_datos` = (algún PSI > 0,25) ∨ (alguna tasa de nulos > 0,05). `degradacion` = F1 definida y caída > 0,10 (B15); `null` si no hay etiquetas. Cuatro lecturas: (alerta_datos = no, degradación = no) → «sin señales»; (sí, no) → «cambio en los datos sin efecto observado en el rendimiento (aún)»; (no, sí) → «degradación sin cambio de distribución: revisar la relación entre variables y objetivo (concept drift) o etiquetas»; (sí, sí) → «cambio en los datos con efecto; investigar calidad antes de reentrenar». Con `degradacion = null` solo se muestra la alerta de datos y se declara «rendimiento no calculable sin etiquetas».
> Resultados esperados por diseño: W1 (no, no); W2 (sí, no); W3 (sí, resultado según métricas: se informa tal cual); W4 (no, sí); W5 (sí, null). Cuidado con W3: PSI_consumo con 20 % de valores ×1000 osciló entre 0,15 y 0,29 según la semilla, es decir, **cruza el umbral de 0,25 por azar**; no escribir en el contenido que W3 supera 0,25 sin leerlo de `expected.json`. La alerta de W3 la garantiza la tasa de nulos (> 0,05), no el PSI.

**B19. W5.** Es válido y no requiere etiquetas para lo que hace (PSI y KS). Añadir como indicador sin etiquetas la **tasa de positivos predichos** (y, opcional, el PSI de la probabilidad del modelo), porque ilustra un límite que vale la pena declarar: con W4, que tiene la misma X, esos indicadores sin etiquetas **no detectan** el cambio. Texto: «`expected.json → monitoreo[W].sin_etiquetas = {tasa_positivos_predichos, psi_probabilidad}`».

### D4 · Cadena SHA-256

**B20. Serialización canónica: regla inequívoca (reemplaza a «JSON con claves ordenadas…»).**

> **Serialización canónica (`canon`)**: de un valor JSON se produce una cadena de texto Unicode y luego se codifica en **UTF-8**. Reglas:
> 1. Tipos admitidos: objeto, arreglo, cadena, **entero** (−2⁵³ < n < 2⁵³), booleano y `null`. **Se prohíben los números no enteros** (los importes se guardan como enteros en unidades menores o como cadenas); el generador y el motor rechazan cualquier otro valor. Motivo: `json.dumps(1.0)` da `1.0` y `JSON.stringify(1.0)` da `1`; con enteros no hay discrepancia.
> 2. Claves de objeto: solo ASCII `[a-z0-9_]`, de modo que el orden por punto de código (Python) y por unidades UTF-16 (JavaScript) coinciden; ordenadas ascendentemente **de forma recursiva** en todos los niveles. Los arreglos conservan el orden.
> 3. Sin espacios ni saltos de línea: separadores `,` y `:`.
> 4. Cadenas: Unicode en **NFC**; sin caracteres de control (U+0000–U+001F) ni sustitutos solitarios (U+D800–U+DFFF). Se escapan solo `"` → `\"`, `\` → `\\`; los caracteres no ASCII (acentos, «ñ») **no** se escapan (`ensure_ascii=False`). El generador falla si una cadena del fixture viola NFC o contiene control.
> 5. Python: `json.dumps(v, ensure_ascii=False, sort_keys=True, separators=(",", ":"))`. JavaScript: función propia recursiva que ordena claves y delega las cadenas en `JSON.stringify(cadena)`; **no** usar `JSON.stringify` del objeto completo, ni `replacer` con lista de claves.
> 6. Hash: SHA-256 del UTF-8 de `canon(v)`, en hexadecimal **minúsculas** de 64 caracteres.
> 7. Texto que el estudiante teclea en la interfaz se usa **tal cual** (sin normalizar): «dos textos que se ven iguales pueden tener hashes distintos (NFC/NFD)»; es un hecho didáctico, no un fallo.

**B21. Hash del bloque sin separador `|`.** `indice|fecha|actor|…` es ambiguo si algún campo (editable en la simulación) contiene `|` (`a|b`,`c` colisiona con `a`,`b|c`). Texto:
> `hash_bloque` = SHA-256(`canon({"actor": …, "fecha": …, "hash_anterior": …, "hash_contenido": …, "indice": …})`). El índice es un entero. No hay otra función de serialización.

**B22. Escenarios: el escenario 3 es indistinguible del 2 con las reglas de verificación dadas.**
Editar a mano `hash_contenido` del registro 4 (con `evento` intacto) y modificar el contenido (con `hash_contenido` intacto) producen el mismo diagnóstico: `hash_contenido` ≠ recálculo → `contenido_alterado`. La etiqueta `bloque_alterado` solo aparece si se cambia `actor`, `fecha`, un hash o `indice`. Sustituir los escenarios por la **escalera del atacante**, que además es el mejor hilo didáctico:
> 1. original válida.
> 2. Atacante A modifica el `evento` del registro 4 → `contenido_alterado` en 4.
> 3. Atacante B además recalcula `hash_contenido` de 4 → `bloque_alterado` en 4 (el hash del bloque ya no coincide).
> 4. Atacante C además recalcula `hash_bloque` de 4 → `enlace_roto` en 5 (el `hash_anterior` de 5 no coincide).
> 5. Atacante D recalcula todos los registros posteriores (reencadenamiento) → cadena válida internamente; **solo el anclaje detecta** (`alteracion_solo_frente_al_anclaje`).
> 6. Se cambia `actor` del 4 sin tocar hashes → `bloque_alterado` en 4.
> 7. Se elimina el registro 3 → `enlace_roto` en el registro que ocupaba la posición 4.
> 8. Se **trunca** la cola (se eliminan 7 y 8) → cadena válida internamente; solo el anclaje (índice 8 inexistente) lo detecta. Es el caso más olvidado.

**B23. El anclaje debe ser un par (índice, hash), no «el último hash».** Si el ancla es solo el último hash, cualquier registro legítimo agregado después de anclar rompe la verificación. Texto: «`anclaje = {indice: 8, hash_bloque: "…"}`; es válido si existe el registro `indice` y su `hash_bloque` coincide; los registros posteriores no invalidan el anclaje».

**B24. Vectores de prueba de SHA-256 insuficientes.** Los 4 listados no cubren el relleno (padding). Añadir, generados con `hashlib` por el fixture en `cadena.vectores_sha256`: mensajes de **55, 56, 63, 64, 65, 119, 120 y 1000 bytes** (`"a" * n`), uno con acentos y «ñ» que cruce un límite de bloque, el millón de «a» (opcional, es lento en JS puro; si se incluye, solo en la prueba unitaria Node) y `""`. Más `cadena.vectores_canon`: 8–10 objetos con acentos, comillas, barra invertida, anidados, `null`, booleanos, listas y enteros negativos con su `canon` y su hash esperados (calculados con Python), para que motor y referencia se contrasten **por separado** con los mismos vectores. La referencia usa `hashlib`; el motor su propia implementación; ninguno importa al otro.

**B25. `hash_lote` (§5).** Misma función `canon` aplicada a la lista de `id` aceptados (arreglo de cadenas; lista vacía = `[]`). Dejarlo escrito: «`hash_lote` = SHA-256(`canon(lista de id aceptados en orden de llegada)`)».

### Contenido, plan académico y citas

**B26. Correcciones de cita (plan §1, §2).**
- «Data Lake con capas (Tabla 8, p. 81; Figura 17, p. 80; ejemplos pp. 82–83)»: la **Tabla 8** (Big Data, Computación en la Nube, Data Lake) **no** menciona capas; las capas (datos crudos, procesados, listos para analizar) aparecen en el texto del ejemplo c, **p. 83**. Reescribir: «Data Lake: formato original (Tabla 8, p. 81); capas lógicas cruda/procesada/lista para análisis (ejemplo c, p. 83)». Cualquier nombre de capa adicional («bronce/plata/oro», «landing», «curated») es profundización.
- **ETL/ELT**: el libro no usa «ETL» ni «ELT» entre pp. 71–90 (ETL sí está en el glosario pp. 92–95; ELT no). La simulación `#acqSim` declara «lote o flujo (ETL/ELT)»: rotular ELT como profundización y ETL como institucional por glosario.
- **Lote/flujo**: el libro trata streaming (Tabla 7, p. 73; Kafka pp. 78, 85) pero apenas «lote» (p. 79). La **ventana de 5 min con tolerancia de 2 min y eventos tardíos** (§5 de la especificación) es elaboración didáctica, no institucional: el plan lo rotula así solo en forma genérica; hacerlo explícito en la tabla de §2.
- **Estudios de caso, «etapas I–VIII»**: solo el caso 1 tiene etapas I–VIII (pp. 86–87); el caso 2 tiene I–VII (p. 88) y el caso 3 solo I–V (p. 89). Reescribir: «caso 1 (etapas I–VIII), caso 2 (I–VII), caso 3 (I–V)».
- **Roles Owner/Steward**: p. 41 los nombra en inglés; las definiciones («propietario… administrador de datos») están en **p. 44**. Citar «pp. 41 y 44».
- **«con supervisión humana»** (plan §2, matiz): no aparece en p. 90. Es afirmación de elaboración didáctica (y buena práctica). Escribir «la IA “automatiza” la validación (p. 90); la supervisión humana es criterio didáctico de la clase».
- **Actividad 2.1, paso 10 y criterios técnicos (plan §7)**: «PDF» y «APA 7» pertenecen al ítem **11 «Criterios técnicos»**, no al paso 10; el paso 10 es el documento (contexto, metodología, análisis técnico, resultados) más las evidencias (notebook ejecutado, dataset final, carpeta en Drive o SharePoint con enlace público). Reescribir «ruta completa: pasos 1–10 e ítem 11 (criterios técnicos)», y mencionar que la actividad es **individual**.
- **Resultados de aprendizaje** (plan §3): añadir la fuente por resultado, como hace la 03c («Libro pp. …; elaboración didáctica»), y una columna «Fuente principal» en el plan de sesión.

**B27. Solapes con clases previas.** El plan debe inventariar antes de redactar los ids que ya existen en `clases/*/conocimiento.js` y **referenciarlos**, no redefinirlos: `fuga-informacion` (C01), `streaming` (C01), `data-lake` (C01), `data-lakehouse` (C04). La C04 ya tiene la diapositiva `preparacion-variables` «Variables para el modelo sin fuga». Consecuencia: la contingencia «fuga de información en el preprocesamiento» duplica material y, con LogisticRegression, la fuga de escalado/imputación tiene efecto **numéricamente casi nulo** (medianas de entrenamiento y del conjunto completo difieren poco): sería una demostración débil. Cambiar la contingencia a «fuga por una variable del futuro» (ver (c)-5) o a otro asunto, p. ej. «cuando el PSI no alcanza» (sin etiquetas no se detecta W4).

**B28. Paso 9 y simetría IA/Blockchain.** El estudiante elige **una** tecnología. El plan dedica 15 min de simulaciones a IA y a Blockchain, pero la diapositiva de la Actividad 2.1 (7 min) solo mencionará «preguntas guía por aspecto a)–d)». Propongo una matriz de **mapeo**, no de respuesta: filas = a) automatización de controles de calidad, b) trazabilidad, c) auditoría, d) monitoreo; columnas = qué aporta IA / qué aporta Blockchain / qué *no* garantiza cada una (límites) / qué evidencia se pide. Debe llevar la advertencia «no se exige implementar; es explicar cómo podría fortalecer la estrategia» y no incluir texto redactado como respuesta. Esto es fiel al verbo «Explica» y evita que el material se lea como solución modelo.

**B29. Reparto de responsabilidades en §7 de la especificación: huecos.**
- Falta quién escribe `clases/05/experimentos-datos.js` (B9) y el generador de `datos.js`: el de D1/D4 (`c05_build_fixture.py`) lo escribe «Sonnet · datos», pero `experimentos.py` también necesita leer `dataset.json`; fijar que **`experimentos.py` no regenera datos**.
- El agente «referencia» tiene prohibido leer `experimentos.py` y el motor, pero necesita **el esquema de `experimentos.json`**: debe entregarlo el agente de datos como documento (`docs/fases/03d/esquema-artefactos.md`), no la referencia leyendo el código. Igual para el esquema de `expected.json` (lo escribe el agente de la referencia en el docstring, como `c04_reference.py`) que consume el agente del motor.

---

## (c) Sugerencias opcionales

1. **AUC** (`roc_auc`) como métrica adicional en monitoreo y en I1–I3 (en pura Python por rangos medios con `Fraction`): es robusto al umbral y a la prevalencia, y fue el indicador más estable de W3 y W4. Si se añade, la decisión de degradación sigue en F1 por simplicidad.
2. **Z robusto (mediana y MAD)** como cuarto detector didáctico, o mejor: **z con estadísticos de un período limpio** (`anomalias.limpio`) aplicado al lote contaminado. Con esa referencia confiable, las legítimas (z ≈ 6–8) y los errores se separan; es la puerta natural hacia D3 («los umbrales vienen de un período de referencia»).
3. **Contador de ruido** visible en el laboratorio: mostrar `±EE` junto a cada accuracy y marcar «dentro del ruido».
4. **E1m (faltantes informativos)**: faltantes solo entre quienes abandonan (70 %/0 %) con E1r mostrando que el indicador se vuelve un atajo y el recall cae a ≈ 0,10 (mediana de 10 semillas). Es el hallazgo más contundente de toda la batería y enseña «faltante ≠ ausencia de información»; añadirlo como E1m/E1mr solo si el tiempo lo permite.
5. **Fuga real (contingencia)**: una columna `llamadas_retencion_30d` generada **a partir** de `abandono` (Poisson(0,2) frente a Poisson(2,5)) incluida solo en E7. La accuracy sube a ≈ 0,9 en prueba y no existe en producción. Muestra la fuga seria; la de escalado/imputación se declara «menor, pero error de método».
6. **E4r y E6r sin predicciones propias**: son identidades; la interfaz muestra E0 y la comprobación de ids. Reduce el artefacto de 11 a 9 experimentos.
7. **Umbral deslizante** en la matriz de confusión del laboratorio usando las probabilidades: es el mejor modo de enseñar por qué «recall bajo» en E3 es una decisión de corte; costo: guardar probabilidades a 4 decimales (≈ 14 KB por experimento).
8. **Sesión**: marcar por diapositiva «en sesión» o «solo Estudio». Hoy «obligatorio/complementario/contingencia» existe solo en el plan; el registro (`registry.js`) solo conoce `session` y temas, y la distinción obligatorio/complementario no se materializa en `config.js`. Declarar en el plan una columna por diapositiva, y la regla: lo complementario vive en ampliaciones y guía; en sesión solo lo obligatorio.
9. **Distribución de tiempos**: `calidad-ml` (13 min, 3 diapositivas, con 11 experimentos + 3 escenarios) y `monitoreo` (7 min, 2 diapositivas, 5 ventanas) son los dos cuellos de botella. En sesión proyectar solo cuatro casos del laboratorio (E3, E6, E1/E1r, I2) y llevar el resto a Estudio. Para monitoreo, proyectar W2 y W4 (los dos contrastes clave) y dejar W1/W3/W5 como selector de Estudio.
10. **Cifras sin escribir a mano**: la 03c lo logra con comprobaciones en `tests/unit/content.test.mjs`; replicarlo: etiquetas `{{c05:ml.E3.recall}}` en datos de clase que un paso de compilación del contenido rellena desde `expected.json`, o una prueba que busque cada cifra citada en el JSON. Decidir cuál antes de que se escriba contenido.
11. **Guía de repaso y `verify-guide-code.py`**: el script ejecuta los bloques `python` de la guía en un mismo intérprete y compara salidas. Si la guía reentrena sklearn, la salida (coeficientes, probabilidades) depende de la versión de BLAS. Imprimir solo métricas redondeadas a 2 decimales o leer `experimentos.json`; fijar versiones ya está en `requirements-notebooks.txt` (scikit-learn 1.8.0).
12. **Rotulado**: añadir una cuarta etiqueta interna «**Criterio operativo (convención de la industria)**» para los umbrales PSI 0,10/0,25, que el plan y la especificación ya declaran «ilustrativos» pero hoy caen en «Elaboración didáctica»; evita que se lean como norma. La «Profundización» ya cubre PSI/KS por Siddiqi 2006 y Rabanser 2019; verificar que el origen del PSI se atribuya con cautela («origen habitual en scorecards de crédito») porque no es una fuente primaria verificable aquí.

---

## (d) Riesgos

| # | Riesgo | Prob. | Impacto | Mitigación |
|---|---|---|---|---|
| R1 | Generar datos con la especificación actual y descubrir tarde que los efectos no se ven (ya ocurrió en mis corridas). | Alta | Alto | Aplicar B1–B5 antes de escribir `c05_build_fixture.py`; el agente de datos entrega primero un informe de *efectos observados* (tabla de B3 con los datos reales) y el arquitecto lo aprueba antes de que arranque el contenido. |
| R2 | Calibración de W4 y de las aserciones de diseño es iterativa; se confunde «diseñar» con «buscar semilla». | Media | Medio | Declarar en `dataset.json._generacion` los parámetros ajustados y las aserciones; el contenido dice «ventanas construidas para ilustrar», no «datos típicos». |
| R3 | Diferencias flotantes entre referencia (Fraction) y motor (float) en bordes de PSI/cuantiles/z. | Media | Medio | Aritmética entera de posiciones (B13), margen de seguridad en el fixture, tolerancia 1e-6 (B11), pruebas del motor con datos sintéticos exactos sobre el umbral. |
| R4 | Serialización canónica distinta entre JS y Python (números, orden, escapes, NFC). | Media | Alto (rompe D4 entera) | B20, B21 y vectores `canon` y SHA propios (B24) contrastados **por separado** en motor y referencia. |
| R5 | Alcance: 6 simulaciones + `repaso.html` en la raíz + notebook + guía PDF + ampliaciones + preguntas, en una sola fase. `repaso.html` es infraestructura de portal (toca `shared/site`, índice de biblioteca, pruebas E2E del portal) y filtra el banco de preguntas de cinco clases, ~400 KB de scripts cargables bajo `file://`. | Alta | Alto | Separar `repaso.html` en una **fase 3E posterior** o en un paquete propio con su propio criterio de aceptación; en 3D dejar solo el tema `repaso` de la C05 (preguntas integradoras). |
| R6 | Dependencia de versiones de sklearn en CI. | Baja | Medio | B8: CI no ejecuta sklearn; el artefacto se versiona con las versiones en su cabecera. |
| R7 | Contenido que contradiga resultados «honestos» (p. ej. afirmar que E1 degrada). | Media | Alto | La redacción de contenido recibe `expected.json` ya cerrado y una lista «qué se puede afirmar de cada experimento» (columna «Hallazgo» de B3 con los valores reales). Revisión adversarial específica de afirmaciones numéricas. |
| R8 | Rotulado: lo institucional se infla (p. ej. «ELT», capas con nombres propios, «supervisión humana»). | Media | Medio | B26 y revisión académica independiente (QG-06) con lista de verificación de citas por página. |
| R9 | Duplicación de conceptos entre clases (`fuga-informacion`, `streaming`, `data-lake`). | Media | Bajo | B27. Comprobar con `validate-content` que no se redefine. |
| R10 | Tamaño de `datos.js` y `experimentos-datos.js` si se guardan objetos con `indent=1`. | Alta | Bajo | B2 (filas como arreglos). |

### Propuesta de reparto de trabajo (archivos permitidos por agente, orden y dependencias)

Principio: **dos agentes nunca escriben el mismo archivo; la referencia y el motor no se leen entre sí; ante discrepancias el arquitecto corrige la especificación, no un agente el código del otro**.

| Paso | Agente | Archivos que puede escribir | Lee | Depende de | Entrega |
|---|---|---|---|---|---|
| 0 | Opus | Especificación corregida (este informe), `esquema-artefactos.md`, `curso.js` (estado), `config.js` (esqueleto) | — | — | Especificación congelada v2 |
| 1 | Sonnet-datos | `tests/support/c05_build_fixture.py`, `tests/fixtures/c05/dataset.json`, `clases/05/datos.js` | especificación, `c04_build_fixture.py` | 0 | Informe de aserciones de diseño (prevalencia, PSI de W1–W5 de la X, listas de cambios) |
| 2 | Sonnet-datos (mismo agente, tras 1) | `scripts/c05/experimentos.py`, `tests/fixtures/c05/experimentos.json`, `clases/05/experimentos-datos.js`, `docs/fases/03d/esquema-artefactos.md` | `dataset.json` | 1 | **Informe de efectos observados** (tabla B3 con datos reales; qué se puede afirmar) |
| 3a | Sonnet-referencia | `tests/support/c05_reference.py`, `tests/fixtures/c05/expected.json` | especificación, `dataset.json`, `experimentos.json`, `esquema-artefactos.md` | 2 | `--check` y docstring de esquema de `expected.json` |
| 3b | Sonnet-motor (en paralelo con 3a) | `clases/05/gobernanza-motor.js`, `tests/unit/c05-motor.test.mjs` | especificación, `dataset.json`, `experimentos-datos.js` | 1–2 (datos); la comparación con `expected.json` queda condicionada a 3a | Pruebas propias con datos sintéticos; comparación final cuando exista `expected.json` |
| 4 | Opus | — | informes 2, 3a, 3b | 3a y 3b | Integración: diferencias resueltas en la especificación; congelar `expected.json` |
| 5a | Sonnet-contenido A | `clases/05/conocimiento.js`, `preguntas.js` | especificación, `expected.json`, plan académico | 4 | Conceptos y preguntas (sin reescribir ids de otras clases) |
| 5b | Sonnet-contenido B | `clases/05/temas.js`, `clases/05/ampliaciones.js` (o `scripts/c05/ampliaciones/*` como en C04) | ídem + 5a | 5a | Ampliaciones por tema |
| 5c | Sonnet-guía | `clases/05/guia-repaso.md`, `guia.config.json`, notebook y su prueba de datos | ídem | 4, 5a | PDF, `guia-paginas.js`, verificación de código |
| 6 | Sonnet-interfaz | `clases/05/simulaciones.js`, `simulaciones.css`, `integracion-motor`-equivalente (cableado), `presentacion.html`, `scripts/c05/build-presentacion.mjs`, `tests/e2e/c05-simulaciones.spec.js` | motor y `datos.js` | 3b | Presentación y E2E |
| 7 | Sonnet-revisión (independiente) y Sonnet-adversarial | `docs/fases/03d/revision-*.md` | todo | 5–6 | Hallazgos CRÍTICO/ALTO |
| 8 | Opus | `docs/bitacora.md`, `roadmap.md`, `arquitectura.md`, matriz, cierre | todo | 7 | GO / CONDITIONAL GO / NO-GO |

Notas del reparto:
- El paso 3b puede empezar con el dataset y las fórmulas aunque 3a no haya terminado; así no se serializa todo. El contraste con `expected.json` se hace al final y los desacuerdos van al arquitecto.
- El motor no debe importar ni leer `expected.json` para calcular; solo para comparar en sus pruebas.
- Haiku (inventarios): lista de ids existentes de `conocimiento.js` de las clases 01–04 (para B27) y verificación mecánica de que las páginas citadas en los datos de clase existen en las fuentes.
- Colisión probable: `clases/05/simulaciones.js` (interfaz) y `config.js` (arquitecto); `config.js` pasa a Opus únicamente y los agentes piden ids de diapositiva por escrito.
- `repaso.html` (R5) queda como paquete propio con archivos propios (`repaso.html`, `shared/site/repaso.js` o equivalente y su prueba), posterior al cierre de la Clase 05.
