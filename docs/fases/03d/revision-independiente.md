# Fase 3D · Revisión independiente y adversarial de la Clase 05

Revisor sin participación en la construcción. Solo lectura, salvo este informe y los scripts de `tmp/c05/revision/`. No se editó, instaló ni confirmó nada.

**Veredicto de la revisión: sin hallazgos CRÍTICO ni ALTO.** Hay 1 hallazgo MEDIO y 5 BAJO (tabla siguiente). Ninguno bloquea QG-06 ni QG-07 según los criterios de CLAUDE.md. El MEDIO conviene corregirlo o declararlo antes del cierre.

## 1. Tabla de hallazgos

| ID | Sev. | Requisito | Ubicación | Evidencia reproducible | Corrección propuesta |
|---|---|---|---|---|---|
| REV-C05-01 | MEDIO | RF-C05-04, RT-C05-03 | `tests/fixtures/c05/expected.json` → `ml.experimentos.I2.auc`; `clases/05/guia-repaso.md` líneas 385, 421, 446, 1062; `clases/05/ampliaciones.js` líneas 476 y 1080; `clases/05/laboratorios/calidad_ml_gobernanza_colab.ipynb` (sección 5) | El AUC de I2 es **0,5733** en `expected.json`, la guía, las ampliaciones y la diapositiva. Pero: (a) `tmp/c05/revision/runnb.py`, que ejecuta las celdas del cuaderno, imprime `I2 ... AUC 0.5867` (roc_auc_score con probabilidades sin redondear); (b) con las `probabilidades` de 6 decimales de `experimentos.json` el AUC es 0,5760; (c) con 4 decimales, 0,5733. Causa: en I2 el consumo de antigüedad ×30 satura la regresión logística (probabilidades del orden de 1e-32 y cercanas a 1) y redondear a 4 o 6 decimales crea empates artificiales. La guía y el cuaderno, que se presentan como «los mismos datos», dan cifras distintas (0,5733 y 0,5867). La conclusión cualitativa no cambia (el AUC cae unos 0,17 a 0,18 frente a 0,7532). El resto de AUC coincide a 4 decimales (E0: 0,7532 en los tres cálculos; I3: 0,5573 frente a 0,5572). | Declarar en la guía, las ampliaciones y la diapositiva que el AUC se calcula sobre probabilidades redondeadas y que en I2 (probabilidades saturadas) el redondeo introduce empates. Alternativa mejor: guardar en `experimentos-datos.js` probabilidades con suficiente precisión (notación científica) o los rangos para el AUC, y alinear el cuaderno con la misma cifra. |
| REV-C05-02 | BAJO | RF-C05-11, RT-C05-03 | `guia-repaso.md` (tabla de resultados y tabla de comparación) | La guía imprime con `round()` de Python (mitades hacia el par) cifras que caen en un empate exacto: F1 de E2 = 78/192 = 0,40625 sale «0,4062»; recall de E6 = 36/128 = 0,28125 sale «0,2812»; −0,0175 y 0,1775 salen con 4 decimales exactos. En `ampliaciones.js` las mismas magnitudes salen con 3 decimales redondeadas «a la baja» («0,017», «0,177») y la UI de la diapositiva redondea con `toFixed`. Una misma cifra puede verse como 0,4062 en un sitio y 0,4063 en otro (`node tmp/c05/revision/cifras.mjs`, categoría «no hallados»). | Fijar una regla de redondeo única en los generadores (mitad hacia arriba, con `Decimal`/`Fraction`) para guía, ampliaciones y UI. |
| REV-C05-03 | BAJO | RF-C05-11 | `clases/05/preguntas.js` (65 preguntas) | La opción correcta es la más larga en 23 de 65 preguntas (35 %, frente al 25 % esperado por azar): `node tmp/c05/revision/preg.mjs`. Las posiciones sí están equilibradas (0: 16, 1: 17, 2: 16, 3: 16). Es una pista no conceptual que favorece a quien «elige la más larga». | Acortar o alargar distractores en las preguntas señaladas hasta bajar de ~28 %. |
| REV-C05-04 | BAJO | RF-C05-08, RF-C05-01 | `clases/05/presentacion.html` línea 251 (diapositiva 16, subtítulo) | El subtítulo dice «cuatro incidencias **reales** de las simulaciones». Los datos son sintéticos; el pie de la misma diapositiva lo aclara, pero «reales» puede leerse como casos reales. | Cambiar a «cuatro incidencias de las simulaciones» o «incidencias simuladas». |
| REV-C05-05 | BAJO | RT-C05-04 / calidad de pruebas | `tests/e2e/c05-simulaciones.spec.js` líneas 14-19 | El `beforeEach` sustituye por un JS vacío cualquier 404 de `temas.js`, `ampliaciones.js` y `guia-paginas.js`. Es andamiaje de cuando esos archivos no existían; hoy podría ocultar la pérdida de uno de ellos en estas pruebas (la existencia sí la cubre `validate-content`, por lo que el riesgo es residual). | Retirar el `page.route` ahora que los archivos existen. |
| REV-C05-06 | BAJO | QG-08 / higiene | `.impeccable/` (sin seguimiento, contiene `hook.cache.json`); `docs/fases/03d/revision-planificacion.md` línea 5 | `.impeccable/` no pertenece a la fase y no debe confirmarse sin decisión. La revisión de planificación cita una ruta temporal local (`…\scratchpad\c05rev\…`), sin datos personales, pero innecesaria en un documento versionado. | No incluir `.impeccable/` en el commit de la fase (o ignorarlo); quitar la ruta local del documento. |

No se encontró ningún hallazgo sobre citas inventadas, cifras que contradigan los datos, fuga de información, soluciones de la Actividad 2.1, preguntas oficiales, dependencias externas ni seguridad.

## 2. Verificado sin hallazgo

**Citas y rotulado.**
- `tmp/c05/revision/citas.mjs` busca cada texto entre «…» del contenido en las cinco fuentes extraídas. Las citas literales del libro existen; entre ellas «nunca puede ser alterada» (p. 83) y «nunca puede alterarse», que figura como paráfrasis. Lo no encontrado son rótulos, etiquetas de la interfaz, el título de Sambasivan et al. (2021, rotulado profundización) y términos propios.
- Páginas comprobadas a mano en el libro:
  - pp. 34-35: minería de datos y detección de anomalías por aprendizaje automático.
  - p. 41: data owner y data steward.
  - p. 43: auditoría continua y políticas éticas de IA.
  - p. 44: propietario y administrador de los datos, caracterización de anomalías y auditoría.
  - p. 46: trazabilidad y linaje.
  - p. 55: calidad y sesgos en ML.
  - p. 57: incompletitud y ruido.
  - p. 65: mala agregación y sesgo.
  - pp. 71-73: scraping, API y streaming.
  - pp. 79-80: nube y Data Lake.
  - p. 83: IA y «nunca puede ser alterada».
  - p. 84: Figura 18 (la imagen incluye «detección de anomalías» e «inmutable y distribuido»).
  - p. 85: Tabla 9.
  - p. 92: glosario «Accuracy (Exactitud)».
- AF2: p. 2, «no tendrá incidencia en la calificación». Pregunta orientadora y los tres criterios en p. 3, coherentes con lo citado. Lecturas de AF2 en p. 3-4, coincidentes con la guía.
- Ruta general: p. 8 (AF2 sin incidencia; 50 %), p. 10-11 (10 %; 40 %; política de uso transparente de IA).
- Actividad 2.1: 50 % en p. 2, «Individual», paso 9 con «Explica» y los incisos a)-d) (pp. 4-5; el texto citado por la guía es literal), paso 10 en p. 5, rúbrica 30/30/25/15 (pp. 7-8). Fechas 19 y 20-22 de enero de 2027 según `curso.js`, rotuladas como calendario del curso y no como dato institucional.
- Referencias externas (Breck 2017, Chandola 2009, Gama 2014, Haber y Stornetta 1991, Kaufman 2012, Liu 2008, Mehrabi 2021, Nakamoto 2008, NIST FIPS 180-4, Northcutt 2021, Rabanser 2019, Sambasivan 2021, Sculley 2015): todas existen con volumen, páginas y año coherentes según mi conocimiento. No se pudieron comprobar en línea.
- Los rótulos «Elaboración didáctica» y «Profundización» están presentes en la guía (secciones de límites y glosario) y las ampliaciones.

**Cifras (muestra mayor de 25, contra `expected.json`).**
- `cifras.mjs` extrajo todas las cifras decimales con coma: guía 193, ampliaciones 170, preguntas 9, presentación 70. Todas se hallaron en `expected.json` (tras formateo) salvo 19 casos: deltas por diferencias de redondeo (REV-C05-02), derivados de EE y los cálculos autocontenidos de preguntas.
- Comprobadas a mano, sin discrepancia:
  - Rendimiento: E0 (0,7150; 0,3281; 0,4242; 0,7532; 70 positivos); E1 (0,7175; 5 cambios, 2/3); E3 (recall 0,1406, F1 0,2308, AUC 0,7445, 28 positivos); E5 (0,7075; 0,2031; 0,3077; 0,6883; 41); E6 (64 cambios, 33/31); E7 (0,8925; 0,9300; +7,86 EE; 97); I3 (0,5175; F1 0,4741; 239 positivos).
  - Resúmenes: EE de E0 (0,0226 = √(0,715·0,285/400)); E1r y E3r (47 positivos; recall 0,25 y 0,2578).
  - Monitoreo: PSI W2 0,6998, W3 0,2869, W4 0,0380, W5 0,9565; KS W2 0,3333, W3 0,2083; caídas de F1 W2 −0,1275, W3 −0,1145, W4 +0,1371.
  - Anomalías: reglas 7/10, z con k=3 señala 5 (los 5 son errores: 3 de unidad ×1000 y 2 consumos imposibles, comprobados con `dataset.json`), IQR 1,5 con 21 alertas (8 errores, 10 legítimas, 3 normales), IF con c=0,02/0,05/0,08 (6/13/21), inestables A008 y A100.
  - Cadena: reencadenamiento y truncado solo los delata el anclaje, coincidente con `cadena.escenarios` de `expected.json`.
- Las conclusiones respetan los datos: E1 «sin efecto observable» (5/400 cambios); E2, E4 y E6 sin degradación afirmada; E1r «no mejora» (recall 0,3281 a 0,2500); E3r «recupera solo una parte»; W2 y W3 son cambio en los datos sin degradación por la regla de F1, y se declara que la regla de F1 no detecta el daño en W3; W4 es degradación sin cambio de X; W5 sin etiquetas no calcula métricas ni declara degradación.
- La accuracy no se presenta como medida del daño: se dice explícitamente que no lo revela en E3, E5 e I2, y que el F1 sube en I3 aunque el modelo empeora.

**Precisión conceptual.** Anomalía frente a error confirmado, alerta que no se corrige automáticamente y decisión humana (guía, ampliaciones, diapositiva 8). Hash frente a veracidad. Cadena local frente a blockchain: sin red, consenso ni firma. Inmutabilidad práctica y dependiente de supuestos, con la afirmación del libro citada y precisada. PSI 0,10/0,25 como convención. Accuracy de clasificación distinta de la exactitud de calidad. Automatización determinista distinta de la IA. Data drift sin etiquetas sin conclusión de rendimiento, y concept drift sin cambio de X (W1 y W4 con idénticos PSI/KS). No se encontró afirmación de «inmutabilidad absoluta» ni de «hash = verdad».

**Reproducibilidad y fuga.**
- `c05_reference.py` solo importa `hashlib`, `json`, `math`, `re`, `sys`, `unicodedata`, `fractions` y `pathlib`: no importa el generador ni el motor. Lee `dataset.json`, `experimentos.json` y `experimentos-datos.js`.
- Todas las banderas de `ml.verificaciones` son `true` para los 13 experimentos; `recomputacion_max_dif` ≈ 5e-7; `probabilidades_navegador_max_dif` ≈ 5e-5; `identidades` E4r y E6r en `true`.
- `experimentos.py` ajusta imputador, escalador y modelo solo con entrenamiento (`Pipeline.fit(X_entrenamiento)`); el conjunto de prueba es fijo (400 filas) y la fuga E7 está rotulada como tal, con la diapositiva y el cuaderno diciendo que es una ilusión.
- Límite: la comprobación independiente recalcula las probabilidades desde los coeficientes de scikit-learn; no reentrena con otra implementación.

**Funcionalidad y accesibilidad.**
- Con Chrome (Playwright) se recorrieron las 25 diapositivas a 1280×720 y 390×844: sin errores de consola ni de página, sin solicitudes de red externas, sin desbordamiento horizontal y sin controles visibles sin nombre accesible (`explora.mjs`).
- Con `file://` abren sin errores presentación, `repaso.html`, recursos e índice, y `crypto.subtle` está disponible. La cadena de hashes funciona y los escenarios dan «válida internamente pero el anclaje no coincide» en reencadenado y truncado.
- Capturas a 1280×720 del laboratorio de ML, detector de anomalías y comité, y a 390 px del monitor y el laboratorio, revisadas. Se distinguen por texto, forma e iconos (✓, ✕, ▲, etiquetas), no solo por color. El monitor a 390 px se reduce mucho de escala, pero la sugerencia de modo Estudio resuelve el caso.
- El comité declara que no califica, no impone una respuesta y se alinea con AF2 (foro sin incidencia).
- Los cambios en `shared/presentation/*` (indicador de desplazamiento, sugerencia móvil) se compararon con `tmp/c05/opus/*.orig`. No usan `innerHTML`, no tienen datos de clase y la sugerencia no cambia de modo sin petición.
- La Clase 04, diapositiva 22: círculos, cuadrados y triángulos más etiquetas (TRV-07 pasa).
- Pruebas de las simulaciones y del repaso pasan (ver comandos).

**Seguridad, privacidad y brief.**
- Sin `fetch`, `XMLHttpRequest`, `sendBeacon`, `WebSocket`, `eval`, `new Function`, `innerHTML` ni `insertAdjacentHTML` en `clases/05/simulaciones.js`, `gobernanza-motor.js`, `shared/site/repaso.js` ni `shared/presentation/*.js`. Las únicas URL externas son enlaces de documentación (scikit-learn, Python, NIST) en `config.js`, `conocimiento.js`, `presentacion.html` y `recursos/index.html`.
- Sin secretos ni datos personales en el repositorio (excluida `tmp/`, ignorada por git), salvo lo anotado en REV-C05-06.
- `shared/` no contiene contenido de la Clase 05 (búsqueda por `clases/05`, `C05`, `data-drift` e `isolation`: sin coincidencias). `static.test.mjs` pasa.
- Cuestionario oficial: ninguna pregunta lo reproduce; las preguntas del tema «actividad» se rotulan «no hace parte del cuestionario final oficial»; `repaso.html` y `curso-repaso.js` lo declaran (20-22 de enero de 2027, 10 %).
- Actividad 2.1: el contenido orienta (paso 9 con «Explica», una tecnología, sin criterios añadidos) y el cuaderno dice «no es una solución de la Actividad 2.1».
- Cuaderno: 24 celdas, 12 de código y 39 `assert`. El encabezado más el apartado 1 al 10 suman las 11 partes. Se ejecutó completo por exec en Python 3.13.3, pandas 2.3.3, numpy 2.4.4 y scikit-learn 1.8.0 en 2,8 s, sin errores, y dice que Colab **no** se verificó. No hay afirmación de compatibilidad con pandas 3.
- La guía y el PDF se llaman «Guía de repaso y apoyo» (`guia.config.json`, portada del PDF). No hay otras denominaciones. El PDF tiene 54 páginas, está al día respecto de `guia-repaso.md` y de `guia-paginas.js` (mismo instante de generación), y las páginas de «01», «06», «Contingencias», «Glosario» y «Referencias» contienen su encabezado.
- 65 preguntas: todas con 4 opciones, justificación, retroalimentación por opción y concepto; 10 integradoras en el tema `repaso`; 54+ formativas en 9 temas con al menos 2 por tema.
- CI: `.github/workflows/checks.yml` añade `c05_build_fixture.py --check`, `c05_reference.py --check`, `experimentos.py --check` y `test_c05_notebook_data.py`.

## 3. Comandos ejecutados

| Comando | Resultado |
|---|---|
| `python tests/support/c05_build_fixture.py --check` | OK: dataset.json y datos.js coinciden con el generador |
| `python tests/support/c05_reference.py --check` | OK: expected.json coincide byte a byte |
| `python scripts/c05/experimentos.py --check` | OK: predicciones exactas, probabilidades dentro de tolerancia |
| `node tests/unit/c05-motor.test.mjs` | `c05-motor: OK` (omite por requerir coeficientes: `_meta`, `ml.verificaciones`, `ml.identidades`) |
| `node tests/support/validate-content.mjs` | ok (Clase 05: 57 conceptos, 25 ampliaciones, 65 preguntas) |
| `npm run test:unit` | 9/9 archivos aprobados |
| `python -m unittest tests/test_c05_notebook_data.py tests/test_guide_pdf.py` | 10 pruebas, OK |
| `python scripts/verify-guide-code.py 05` | 16 bloques ejecutados, 0 discrepancias |
| `npx playwright test tests/e2e/c05-simulaciones.spec.js tests/e2e/repaso.spec.js tests/e2e/transversal.spec.js` | 46 aprobadas |
| Scripts propios en `tmp/c05/revision/` (`cifras.mjs`, `citas.mjs`, `preg.mjs`, `runnb.py`, `explora.mjs`, `file.mjs`, `chain.mjs`) | resultados citados arriba |

## 4. No verificado

- La suite Playwright completa (solo se ejecutaron las tres especificaciones de la fase); tampoco se re-ejecutó `tests/e2e/mobile.spec.js` ni los de otras clases.
- Ejecución del cuaderno en Google Colab (el cuaderno lo declara como no verificado) y compatibilidad con pandas 3.
- Capturas a 1366×768 y 1920×1080 (solo 1280×720 y 390×844) y revisión página por página del PDF; solo se comprobaron texto de portada y encabezados de las páginas del mapa.
- Las referencias externas contra fuentes en línea (se juzgaron por conocimiento previo).
- Los 8 escenarios de la cadena fuera de «original», «A», «D» y «sin cola» por interacción manual (el resto lo cubren las pruebas e2e, que pasan).

## Re-verificación del arquitecto (tras la revisión)

| Hallazgo | Acción | Verificación |
|---|---|---|
| REV-C05-01 (MEDIO) AUC de I2 distinto en guía y notebook | Guía y ampliación declaran que el AUC se calcula con probabilidades a 4 decimales (empates por saturación); el notebook imprime ambos valores y comprueba que el redondeado no supera al exacto | Ejecución del notebook: «AUC de I2 con precisión completa: 0.5867 \| con probabilidades a 4 decimales: 0.5733»; `test_notebooks` OK |
| REV-C05-02 (BAJO) redondeo de mitades | `scripts/c05/guia/gen.py` redondea mitad hacia arriba (`Decimal`, `ROUND_HALF_UP`) | La guía muestra 0,4063 y 0,2813; `verify-guide-code 05` 0 discrepancias |
| REV-C05-03 (BAJO) opción correcta más larga en 35 % | Se mantiene (ya reducido desde 86 %); tarea del cierre general | — |
| REV-C05-04 (BAJO) «incidencias reales» | Diapositiva 16: «incidencias tomadas de las simulaciones (datos sintéticos)» | Presentación regenerada |
| REV-C05-05 (BAJO) andamiaje de 404 en el spec | Eliminado el `beforeEach` | E2E completa 281/281 |
| REV-C05-06 (BAJO) higiene | `.impeccable/` sigue sin seguimiento y no se propone para commit; ruta temporal retirada de `revision-planificacion.md` | `git status`; búsqueda sin coincidencias |

Defecto adicional encontrado por inspección visual del arquitecto: recorte de la calculadora SHA-256 en la diapositiva 11 a 1280×720; corregido y verificado en captura (ver `evidencias-visuales.md`).
