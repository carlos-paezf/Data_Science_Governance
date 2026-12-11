# Fase 3C · Revisión independiente y adversarial de la Clase 04 «Integración de datos y arquitecturas analíticas»

Alcance: `clases/04/*`, `tests/fixtures/c04/*`, `tests/support/c04_*.py`, `tests/unit/c04-motor.test.mjs`, `scripts/c04/**`, `scripts/verify-guide-code.py`, cambios en `shared/presentation/deck.js` y `deck.css`, `tests/e2e/mobile.spec.js`, `tests/e2e/editor.spec.js`, `curso.js`, `requirements-notebooks.txt`, `.github/workflows/checks.yml` y `docs/compatibilidad.md`. Rama `feat/class-04-data-integration-architecture`. Solo lectura sobre el repositorio; los scripts propios están en `tmp/c04/revisor/` y las capturas en `tmp/c04/revisor/capturas/`.

## 1. Resumen y veredicto

**Veredicto: CONDITIONAL GO.** No hay hallazgos CRÍTICO ni ALTO.

- **El recálculo independiente coincide con `expected.json` en las 2 175 comparaciones** (joins, integración, agregaciones, error de granularidad, K-Means, árbol CART). Lo escribí desde `dataset.json` y la especificación, sin leer `c04_reference.py` ni `integracion-motor.js`.
- Las cifras que el contenido deriva de los datos son correctas: revisé las del corpus que no aparecen literalmente en `expected.json`, como 57 162,50, 108 215,38, 1 486 700, 2 036 700, 126 400 → 161 100, +183 600, las estadísticas de grupos de K = 3, las prevalencias de 57,1 % y 58,3 % y las alternativas de umbral del árbol. Todas salen de los datos.
- Las 26 salidas de los fragmentos de las ampliaciones se regeneran idénticas y están incrustadas tal cual.
- Los 38 bloques de la guía se ejecutan sin discrepancias.
- El notebook se ejecuta completo y sus salidas guardadas son idénticas a las nuevas.
- La batería propia de Playwright pasó en 1280×720, 1366×768, 1920×1080 y móvil real, sin desbordes ni errores de consola, y `innerWidth` = 390 en las clases 01 a 04.

Hay **4 hallazgos MEDIO** y 12 BAJO. Los MEDIO afectan a la fidelidad con las fuentes o a la reproducibilidad por el estudiante, y conviene cerrarlos antes del cierre de la fase:

- **H-01.** La guía implementa K-Means con `argmin` en coma flotante y afirma que cumple «empate: menor índice». El conjunto de datos tiene un empate exacto (A08) que ese código resuelve al revés. Las inercias intermedias de la guía difieren de las del simulador, de la pregunta `c04-clustering-02` y de las ampliaciones.
- **H-02.** Se afirma que el correo de T07 «es de otra persona», pero los datos no lo respaldan.
- **H-03.** El contenido presenta el paso 8 de la Actividad 2.1 como «clustering **y** clasificación»; la fuente dice «una técnica de» y la rúbrica dice «**o**».
- **H-04.** Una pregunta cita el libro para la fuga de información, y el libro no trata ese tema.

## 2. Método

1. `tmp/c04/revisor/recalc.py` (Python puro) recalcula todo a partir de `dataset.json` y la especificación. `compare.py` lo compara con `expected.json` después, no antes.
2. `adv.cjs` ejecuta `integracion-motor.js` en `vm` con entradas adversariales.
3. `nums.py` extrae todos los números del contenido y marca los que no están en el dataset ni en `expected.json`. Después verifiqué a mano los derivados.
4. Copia de `scripts/c04/ampliaciones` en `tmp/` y reejecución de los fragmentos para comparar `out/`.
5. Contraste del contenido con los extractos del libro (pp. 34–39, 54–55, 57, 59–70, 80–81, 91), de la ruta general (pp. 8, 9 y 11) y de la Actividad 2.1 (pp. 2–5).
6. Playwright con canal Chrome sobre `node tests/support/server.mjs` (PORT = 4197, base `/Data_Science_Governance/`): las 27 diapositivas en cuatro viewports, las siete simulaciones, accesibilidad, entradas inválidas de K, modo Estudio y ampliación en móvil. Miré las capturas.
7. Notebook con `nbconvert --execute` sobre una copia.
8. Pruebas del repositorio: `npm run test:unit` (7/7), `validate-content` (04: 53 conceptos, 27 ampliaciones, 54 preguntas), `c04_build_fixture.py --check`, `c04_reference.py --check` (ambos rc = 0), `verify-guide-code.py 04`, `test_guide_pdf.py` (6 OK), `test_notebooks.py` (2 OK, 109 s) y los E2E de c04, mobile y editor (46/46). La suite E2E completa dio 224/224 (sección 9).

## 3. Resultado del recálculo

| Cifra | Fuente | Esperado | Obtenido | Estado |
|---|---|---|---|---|
| Joins: 6 escenarios × 5 tipos × 2 semánticas (pares, filas, coincidentes, sin coincidencia, sumas) | especificación §1 | `expected.join` | idéntico (60 combinaciones, 420 comparaciones) | Coincide |
| Cardinalidad: 1:1, 1:N, N:M, N:1, 1:1 (claves nulas), sin coincidencias | §1 | igual | igual | Coincide |
| Suma de valor del N:M: 505 600 → 805 500; del 1:N: 597 400 → 551 500; cross 4 × 597 400 = 2 389 600 | §1 | igual | igual | Coincide |
| Claves nulas: INNER sql 1 / pandas 2; LEFT 3 / 3; FULL 4 / 3 | §1 | igual | igual | Coincide |
| Integración: 11 → 10 clientes, C07 conserva «Laura Vega Ríos», F14 rechazada, F13 pendiente, 13 válidas | §2 | igual | igual | Coincide |
| Tickets: 6 asignados, T07 conflicto, T08 sin coincidencia | §2 | igual | igual | Coincide |
| Conflicto C05 (CRM Empresa, ERP Hogar) | §2 | 1 conflicto | 1 | Coincide |
| `valor_total` = 1 406 800 = suma de facturas válidas; clientes sin tickets: C03, C05, C06, C08, C09, C10; sin facturas: C09 | §2 | igual | igual | Coincide |
| Agregación: 0, 1 y 2 columnas, 4 filtros, `mean` a 2 decimales; Hogar 8 filas / 7 valores / media 65 328,57 | §3 | igual | igual | Coincide |
| Con promociones (INNER): Empresa 1 899 000, Hogar 137 700, total 2 036 700, 13 filas antes y después | §3 | igual | igual | Coincide |
| Error de granularidad: LEFT 17 filas, Hogar 640 900 (+183 600); INNER 11 filas, Empresa 379 800, Hogar 515 100 | §4 | igual | igual | Coincide |
| Estrella: total 1 406 800, 13 filas, 12 con valor, 9 clientes distintos | §4 | igual | igual | Coincide |
| K-Means: 40 puntos escalados (mín. 42 / 0, máx. 217 / 9) | §5 | igual | igual | Coincide |
| Inercia final: K2 primeros 5,328687, K2 dispersos 4,430140, K3 0,881407 (ambos), K4 primeros 0,785211, K4 dispersos 0,709821 | §5 | igual | igual | Coincide |
| Historias completas (asignaciones, centroides, inercia, vacíos) de los 6 casos | §5 | igual | igual **solo con tolerancia 1e-12 en los empates** | Coincide con la salvedad de H-01 |
| K inválidos 0, 41, 2,5, −1, `true` → `K_INVALIDO`; manual repetido o fuera de rango → `INICIO_INVALIDO` | §5 | igual | igual | Coincide |
| Árbol: raíz `tickets_6m ≤ 4` (n = 28, [12, 16], Gini 0,489796), `pagos_tardios ≤ 1,5` (n = 18), hojas 8 / 10 / 10 | §6 | igual | igual | Coincide |
| Matriz de entrenamiento 16 / 4 / 0 / 8 (85,7 %, 80,0 %, 100 %); prueba 7 / 2 / 0 / 3 (83,3 %, 77,8 %, 100 %); 40 predicciones | §6 | igual | igual | Coincide |
| Prevalencias 16/28 = 57,1 % y 7/12 = 58,3 %; mejora de 25 puntos de accuracy y 19,5 de precision frente al modelo trivial | contenido | derivadas | correctas | Coincide |
| Estadísticas de K = 3 (consumo 53,57 / 190,08 / 93,43; tickets 1,00 / 1,50 / 7,07; abandonos 5, 4 y 14 de 14) | contenido | derivadas | correctas | Coincide |
| Umbrales alternativos del árbol: impureza 0,285714 (4,0), 0,315789 (5,5), 0,342857 (6,5) | ampliaciones | derivadas | correctas | Coincide |

Prueba de que la tolerancia importa: sin ella, mi primer script dio 17 diferencias, todas en iteraciones intermedias de «primeros» (H-01).

## 4. Hallazgos

### MEDIO

**H-01 · Empate exacto del conjunto de datos no declarado, y el código de la guía no implementa la política que afirma.**
- Archivos: `clases/04/guia-repaso.md:1301` y `:1309`; `clases/04/preguntas.js:1325` (`c04-clustering-02`); `clases/04/ampliaciones.js:1518`.
- Evidencia:
  - A08 (consumo 54, tickets 1) está a distancia exactamente igual de A01 (43, 1) y A02 (65, 1). En aritmética exacta la distancia es 121/30625 en ambos casos; en coma flotante difiere en el último bit.
  - El motor JS y la referencia usan tolerancia de 1e-12 y asignan A08 al grupo 0, como exige la especificación.
  - El código de la guía usa `np.linalg.norm(...).argmin(axis=1)` con el comentario «empate: el centroide de menor índice». Lo ejecuté tal cual: asigna A08 al grupo 1.
  - Para K = 3 con los primeros puntos, la guía produce las inercias 12,245559 → **1,896489** → 0,881407. La pregunta y la ampliación citan 12,245559 → **1,701699** → 0,881407.
  - La guía solo imprime la inercia final, así que `verify-guide-code.py` no lo detecta. Pasa igual con K = 2 y K = 4 «primeros».
  - El empate no se menciona en ninguna pieza de contenido (grep de «A08»: 0 resultados).
- Impacto: un estudiante que replica el código de la guía no obtiene las cifras intermedias que la clase le muestra, y la política de empates se enseña con un ejemplo de juguete mientras el dato real la contradice.
- Corrección propuesta:
  - Implementar el desempate en la guía con tolerancia, por ejemplo `asign = np.argmax(dist <= dist.min(axis=1, keepdims=True) + 1e-12, axis=1)`.
  - Imprimir la inercia por iteración en el bloque y hacer que `verify-guide-code.py` la compare con `expected.json`.
  - Añadir una nota breve («A08 equidista de A01 y A02; el desempate exige tolerancia en coma flotante»), idealmente en la sección «Empates y grupos vacíos».

**H-02 · Se afirma que el correo de T07 «es de otra persona», y el dato no lo respalda.**
- Archivos: `clases/04/ampliaciones.js:194`, `:571` y `:940`; `clases/04/conocimiento.js:307`; `clases/04/preguntas.js:828` (`c04-modelado-05`, el enunciado); `clases/04/simulaciones.js:381`.
- Evidencia:
  - `dataset.json`: T07 trae `acano@otra.test` y `cliente_ref` = C08. Ese correo no está en el CRM, y C08 es «Andrés Cano» con otro correo. Con los datos no se puede saber de quién es.
  - Atribuirlo a «otra persona» es la inferencia arbitraria que el libro (p. 70) y la propia clase desaconsejan.
  - El simulador lo dice bien (`cliente_por_correo` es null → «ningún cliente»), así que hay inconsistencia entre piezas. Su redacción, «su correo pertenece a ningún cliente», es además incorrecta gramaticalmente («no corresponde a ningún cliente»).
- Corrección propuesta: reemplazar en todo el contenido por «un correo que no coincide con ningún cliente del CRM, con una referencia a C08». En `c04-modelado-05`, reescribir el enunciado y conservar la respuesta («pendiente por conflicto de identidad»).

**H-03 · El paso 8 de la Actividad 2.1 se presenta como «clustering y clasificación».**
- Archivos: `clases/04/temas.js:83`; `clases/04/conocimiento.js:470`; `clases/04/ampliaciones.js:43`; `clases/04/preguntas.js:1490` (`c04-actividad-02`); `clases/04/recursos/index.html:16`; presentación, diapositiva 23 («¿Cómo influyen… en el clustering y la clasificación?»); `clases/04/guia-repaso.md:1426`.
- Fuente: Actividad 2.1, p. 4, paso 8: «aplica **una técnica** de: a) Clustering, b) clasificación supervisada». La rúbrica (Ruta general, p. 9) dice «clustering **o** clasificación supervisada».
- Incoherencia interna: `guia-repaso.md:1428` y `ampliaciones.js:1716` sí escriben «o». El plan (`plan-academico.md`, tabla de fuentes) también dice «y».
- Impacto: un estudiante puede entender que debe aplicar ambas técnicas. Es la afirmación sobre un requisito evaluable que más conviene que sea exacta.
- Corrección propuesta: «clustering o clasificación supervisada (a elección)». En la diapositiva 23, «¿Cómo influyen la calidad y la integración en el resultado de la técnica elegida?». Corregir también el plan.

**H-04 · La pregunta de fuga cita el libro para algo que el libro no trata.**
- Archivo: `clases/04/preguntas.js:1030` (`c04-lab-06`, justificación): «(Libro institucional, pp. 34–39 y 65, y elaboración didáctica.)».
- Evidencia: el escalado antes de entrenar está en la p. 59 (la diapositiva 17 la cita bien). Las pp. 34–39 tratan minería de datos y ML, y la p. 65 trata el sesgo por mala agregación. En ninguna página hay «fuga» (el libro no usa el término ni su concepto; grep sobre las 104 páginas). La fuga es profundización (Kaufman et al., 2012), como dice el plan.
- Corrección propuesta: «(Libro institucional, p. 59, para el escalado; fuga de información: profundización, Kaufman et al., 2012)».

### BAJO

**H-05 · Justificaciones rotuladas «profundización» cuando el libro las respalda.**
- `preguntas.js:119` (`c04-integracion-01`, federación: datos en origen; libro pp. 60–61) y `:562` (`c04-arquitecturas-03`, compartición y acceso controlado; libro pp. 67–68).
- Es una subatribución: el rotulado institucional / didáctico / profundización debe ser fiel.
- Corrección: citar «Libro institucional, pp. 60–61» y «pp. 67–68».

**H-06 · Distractores copiados que no responden a la pregunta.**
- `preguntas.js:442` (`c04-joins-08`, «¿cuántas filas…?»): las opciones 0 y 1 son las de `c04-joins-07` («Unir por clave… apilar los clientes», «CROSS JOIN… ninguna fila se pierde»). Son descartables sin leer el enunciado.
- Corrección: usar distractores numéricos plausibles («2 en SQL y 1 en pandas»; «3 en ambos»).

**H-07 · Lista incompleta de la rúbrica.**
- `ampliaciones.js:1716` enumera tres criterios (30 %, 30 %, 25 %). El cuarto, «Calidad técnica de la documentación y de las evidencias» (15 %, Ruta p. 9), no figura, y los porcentajes citados suman 85 %.
- Corrección: añadir «y calidad técnica de la documentación (15 %)» o indicar que son «tres de los cuatro criterios».

**H-08 · Casos límite del motor** (`clases/04/integracion-motor.js`). No hay error grave, pero sí comportamientos silenciosos. Reproducible con `tmp/c04/revisor/adv.cjs`.
- `claveDe` (líneas 64–67) convierte con `String()`: la clave entera 1 empareja con el texto «1» (`join` INNER → 1 fila). SQL y pandas no lo harían, y la clase enseña precisamente que C01 (texto) frente a 1 (entero) exige mapeo.
- `join` (líneas 117–121): un `valor` de texto o nulo cuenta como 0 en `suma_antes` y `suma_despues` sin avisar.
- `predecir` (líneas 745–749): un valor faltante sigue caminos distintos (`undefined` y NaN van a la derecha, `null` a la izquierda).
- `mayoritaria` (línea 693): con clases no numéricas devuelve NaN.
- `metricas` (línea 752): con arreglos de longitud distinta no falla.
- `integracion({fuentes vacías})` lanza `TypeError` sin `code`.
- Resultados correctos en el resto: tablas vacías, todas las claves nulas (SQL 0 coincidencias y pandas 4), claves duplicadas en ambos lados (N:M, 6 filas, suma 15 → 45), cross con vacías (0), K = 1 (inercia 1,1875), K = n (inercia 0), K > n y K no entero → `K_INVALIDO`, puntos idénticos (grupo vacío, converge en 2), manual repetido o fuera de rango → `INICIO_INVALIDO`, árbol de una sola clase, métricas con denominador 0 → `null`, sin mutación de entradas, e identificadores inválidos rechazados en los generadores de código.
- Corrección: opcional (el dataset es cerrado). Rechazar claves de tipos mezclados o documentarlo; devolver error con `code` en `integracion`.

**H-09 · Accesibilidad de las simulaciones.**
- Ninguna tabla de las siete simulaciones tiene `caption` ni `aria-label`. Los contenedores con desplazamiento sí tienen `role="region"` y nombre.
- En K-Means, un valor de K inválido aparece en dos regiones vivas (`role="alert"` y `aria-live="polite"`), así que el lector de pantalla lo anuncia dos veces.
- En la diapositiva 22 los grupos se distinguen solo por color. La simulación interactiva sí añade forma.
- Corrección: añadir `aria-label` a las tablas, evitar el doble anuncio y añadir marcadores de forma en la diapositiva 22.

**H-10 · Atribución mezclada en el comparador de arquitecturas.**
- `simulaciones.js:446–455` y `:573`: el panel «Criterios» muestra «+ fuerte / − límite» junto a «Fuente: Libro institucional, pp. 61–62…». Esos criterios son elaboración didáctica (lo dice el pie de la diapositiva, no el panel).
- Corrección: rotular el panel «Criterios (elaboración didáctica)».

**H-11 · Código recortado y mensajes duplicados en pantalla.**
- A 1280×720, el simulador de JOIN recorta el código pandas (`editor-code` scrollHeight 174 > 159, con `tabindex=0` y `overflow:auto`); el laboratorio de integración recorta el código (1164 > 225, desplazable). No hay indicio visual de que continúe.
- Algunas simulaciones muestran el mismo mensaje de estado dos veces (por ejemplo, «1. Cargar las fuentes…» dentro del panel y de nuevo en la franja inferior).
- Corrección: un degradado o una sombra inferior en el contenedor, y mantener solo la franja `aria-live` de estado.

**H-12 · La diapositiva 8 no muestra el código que produce las 2 filas de pandas.**
- Presenta `dropna` + `merge` (1 fila) junto a la etiqueta «pandas merge inner · 2 filas». El título «decidir antes de unir» aclara el propósito, pero el código resaltado es el que da 1 fila.
- Corrección: añadir la línea `facturas.merge(tickets, on="cliente", how="inner")` como primer bloque.

**H-13 · Modo presentación en teléfono ilegible.**
- A 390 px el escenario de 1280 px se reduce al 30 % (capturas `m390_*`). El motor no sugiere el modo Estudio. No es un defecto de la corrección móvil (`innerWidth` = 390 en las clases 01 a 04; `deck.js` con `clientWidth`, E2E MOV-01 a MOV-04 en verde), pero es un límite de uso.
- Corrección: un aviso «En teléfono, usa el modo Estudio» o un redireccionamiento opcional.

**H-14 · Margen mínimo de contraste en el editor de código.**
- `deck.css`: números de línea `#8b949e` sobre la línea resaltada `#12303a` = **4,52:1** (mínimo AA 4,5). La prueba EDT-01 pasa, pero con un margen de 0,02.
- Corrección: un tono ligeramente más claro, por ejemplo `#9aa4b0`.

**H-15 · El notebook reconstruye los datos en lugar de leer la fuente canónica.**
- El notebook construye las tablas internamente (para ser autosuficiente en Colab), y las `assert` comparan decenas de cifras. Si cambia `dataset.json`, nada obliga a regenerarlo, aunque `c04_build_fixture.py --check` no lo cubre.
- Corrección: una prueba que compare las tablas literales del notebook con `dataset.json`.

**H-16 · Notas de método.**
- `docs/compatibilidad.md` declara scikit-learn «verificado localmente» y «pendiente en CI», que es honesto. `scipy==1.17.1` está fijado, y `pip` no se probó aquí: confirmar que esa versión existe en el índice antes del primer CI.

## 5. Revisión académica (resumen)

- **Fidelidad a las fuentes:** las citas del libro coinciden con las páginas (60–61 federación y ETL, 61–62 DW y estrella, 64–65 joins y agregación, 66–67 transformación, 67–68 compartición, intercambio y sincronización, 68–70 MDM y valor canónico, 57 Accuracy como dimensión, 59 escalado, 80–81 Data Lake, 91 Janssen en la bibliografía). Las excepciones son H-04 y H-05.
- **Rotulado:** Lakehouse, CART/Gini, fuga, k-means (Lloyd), métricas, grano y aditividad aparecen como profundización. Los criterios de arquitecturas, los 10 pasos y el caso aparecen como elaboración didáctica (con el matiz de H-10).
- **Accuracy:** la separación entre calidad y clasificación es clara (diapositiva 27, pregunta `c04-clasificacion-07`, guía y glosario). La precisión de medida aparece como tercer sentido.
- **Entrenamiento y generalización:** la diapositiva 20, la pregunta `c04-clasificacion-02` y la guía separan entrenamiento (85,7 %) y prueba (83,3 %), y declaran que 12 filas son ilustrativas (cada cliente pesa 8,3 puntos).
- **Costo y latencia:** no hay afirmaciones universales; el comparador declara «criterios cualitativos» y la pregunta `c04-arquitecturas-06` lo enseña.
- **Actividad 2.1:** sin solución, sin criterios nuevos, 50 % con su fuente (Actividad p. 2, Ruta pp. 8 y 11), fechas atribuidas al calendario del curso. Con las salvedades H-03 y H-07.
- **Clase 05:** solo un puente breve y rotulado como opcional, con el apartado 2.6.3 (pp. 83–85) correctamente referenciado.
- **Preguntas (54):** la respuesta marcada es correcta y única en todas las que revisé una por una. La retroalimentación por opción es coherente: «Correcto» solo en la opción acertada, 0 discrepancias. Las posiciones se reparten 14 / 13 / 14 / 13, y la correcta es la más larga en 19 de 54 (35 %), un sesgo moderado.

## 6. Revisión funcional y visual

- Diapositivas: 27 recorridas en 1280×720, 1366×768, 1920×1080 y 390×844 (`isMobile`, táctil). Verificación automática de desbordes y errores de consola: 0 problemas. Revisión visual de las capturas: sin solapes ni textos cortados salvo H-11.
- Simulaciones: nombres accesibles en todos los controles, foco visible (contorno de 3 px), regiones `aria-live="polite"` en todas, K-Means con `role="alert"`. K de 1 a 6 aplicado, 7 y 40 rechazados por la interfaz con mensaje, 0, 2,5, vacío, −3 y «abc» rechazados por el motor conservando la simulación anterior. `AcademicSimulations.stop` existe.
- Modo Estudio y ampliaciones en 390 px: sin desbordes horizontales, texto legible.
- Móvil real: `innerWidth` = 390 y `scrollWidth` = 390 en las presentaciones y en el modo Estudio de las clases 01, 02, 03 y 04.
- La batería E2E de c04, móvil y editor: 46/46.

## 7. Notebook

- Se ejecuta completo con pandas 2.3.3, numpy 2.4.4 y scikit-learn 1.8.0. Las salidas guardadas son idénticas a las nuevas en las 15 celdas de código (0 diferencias, 0 celdas sin salida).
- Sin fuga: el escalado y la codificación se ajustan solo con entrenamiento (`preparacion.fit(entrenamiento…)`); la celda de fuga ajusta `fuga` con todos los datos solo para demostrar el contraste y lo comprueba con `assert not np.allclose(...)`. K-Means usa 40 clientes y el min–max de los 40, con `abandono` excluido.
- Semillas: `random_state=0` y `n_init=10` en la serie, `init=` explícito y `n_init=1` en las referencias.
- Los `assert` comprueban cifras concretas, estructura del árbol (nodos, umbral 4,0 y 1,5, Gini) e inercias; son fuertes.
- Sin red, sin archivos externos y sin credenciales; no hay URL en el código. Instalación solo sugerida en texto, no automática.
- Débil: H-15.

## 8. Seguridad

- Sin secretos, tokens ni correos reales: todos los correos son `@correo.test` u `@otra.test`; los datos son sintéticos.
- Sin llamadas externas en el código (`fetch`, `XMLHttpRequest`, `sendBeacon`: 0). Los enlaces externos usan `rel="noopener"` y `target="_blank"`.
- `innerHTML`: solo en `simulaciones.js:140`, con `AcademicCode.rows()`, que escapa `&`, `<` y `>`. Lo comprobé con un `<img onerror>` y sale escapado. La otra aparición (`:377`) solo vacía un nodo. El resto del contenido dinámico usa `textContent`.
- Los generadores de código rechazan identificadores no válidos y escapan comillas en literales SQL y Python.

## 9. Suite completa

`npx playwright test` (224 pruebas): **224 aprobadas** (3,7 min) con el árbol de trabajo tal como estaba durante la revisión. Mantengo la corrección del texto de la sección 2, punto 8: la ejecución terminó después de redactarlo.

## 10. Correcciones y re-verificación (Opus)

| Hallazgo | Corrección | Re-verificación |
|---|---|---|
| H-01 (MEDIO) | Guía §K-Means: desempate con tolerancia (`np.argmax(dist <= dist.min(axis=1, keepdims=True) + 1e-12, axis=1)`, también en `iniciales`); el bloque imprime la inercia por iteración; nota del empate real de A08 en «Empates y grupos vacíos». Mismo desempate en `scripts/c04/ampliaciones/snippets/kmeans_py.py` | `verify-guide-code.py 04`: 38 bloques, 0 discrepancias; las seis historias de inercia de la guía = `expected.json` (K3 primeros 12,245559 → 1,701699 → 0,881407); salida del fragmento de la ampliación idéntica |
| H-02 (MEDIO) | T07: «un correo que no coincide con ningún cliente del CRM, con la referencia C08» en ampliaciones (parte1/parte2), `conocimiento.js`, `c04-modelado-05`, guía y `simulaciones.js` («no corresponde a ningún cliente del CRM») | `grep "otra persona"` en `clases/04` y `scripts/c04`: 0 |
| H-03 (MEDIO) | Paso 8: «una técnica de clustering o de clasificación supervisada (a elección)» en `temas.js`, `conocimiento.js`, `c04-actividad-02`, recursos, guía, ampliaciones, diapositiva 23 y plan académico | `grep "clustering y (la )?clasificaci"` en contenido de la clase: 0 |
| H-04 (MEDIO) | `c04-lab-06`: «Libro institucional, p. 59, para el escalado…; fuga de información: profundización, Kaufman et al., 2012» | Inspección del texto |
| H-05 | `c04-integracion-01` → pp. 60–61; `c04-arquitecturas-03` → pp. 67–68 | Inspección |
| H-06 | `c04-joins-08`: distractores numéricos («2 en SQL y 1 en pandas…», «0 en ambos…») con retroalimentación propia | `content.test` (posiciones equilibradas) en verde |
| H-07 | Cuarto criterio de la rúbrica (documento técnico, 15 %, Ruta p. 10) en la ampliación y el plan | Comprobado en el texto extraído de la Ruta general, p. 10 |
| H-09 | Nombre accesible en todas las tablas de las simulaciones (`aria-label`) y en las matrices de confusión; el error de K se anuncia una sola vez (la franja de estado ya no repite el detalle) | E2E `c04-simulaciones.spec.js` |
| H-10 | Panel «Criterios (elaboración didáctica)» | Inspección |
| H-12 | Diapositiva 8: primera línea `facturas.merge(tickets, on="cliente", how="inner")  # 2 filas: NaN con NaN` | Presentación regenerada |
| H-14 | Números de línea `#9aa4b0` | E2E EDT-01 |
| H-15 | `tests/test_c04_notebook_data.py`: compara las tablas literales del notebook (CRM, ERP, SOPORTE, PLANES, PROMOCIONES, ANALITICA) con `dataset.json` mediante `ast`; añadida al job `notebooks` de CI | 1/1 en verde |

Aceptados como riesgo bajo, sin cambio: H-08 (casos límite del motor fuera del dataset cerrado; documentados), H-09 (marcadores de forma en la diapositiva 22 estática), H-11 (indicador visual de código desplazable), H-13 (aviso de modo Estudio en teléfono; la escala móvil es correcta), H-16 (`scipy==1.17.1` se confirmará en la primera ejecución de CI).
