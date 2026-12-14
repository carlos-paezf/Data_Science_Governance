# Fase 4B · Revisión independiente adversarial (Sonnet)

> Revisión realizada por un agente (Sonnet), no por una persona. Solo lectura del producto; este es el único archivo creado. Rama `feat/phase-04b-release-candidate`, cambios sin commit sobre `f327479`. Fecha: 13-dic-2026.

## Resumen

**Veredicto del revisor: sin hallazgos CRÍTICO ni ALTO. 0 CRÍTICO, 0 ALTO, 3 MEDIO, 6 BAJO.** Nada de lo hallado impide dictar la Clase 01 el 14-dic-2026 con el cambio actual. Los tres MEDIO son de exactitud de documentación o de contenido de la Clase 05 y de evidencia de rendimiento.

Lo que se sostiene (reproducido por mí):
- El pre-calentado no deja `.prewarm` visible ni interfiere con el host de simulaciones, el foco ni el progreso. Lo estresé con ráfagas, Home/End, ampliación, Estudio, redimensionado y pantalla completa en las clases 01, 04 y 05 (ver comandos).
- D-01 está corregido y TRV-08 detecta su regresión.
- Los generadores de la Clase 05 reproducen exactamente `ampliaciones.js`, `presentacion.html`, `preguntas.js`, `temas.js` y `conocimiento.js` (comparación con `cmp` en una copia de trabajo).
- Id, respuesta, enunciado, concepto, retroalimentación y justificación de las preguntas están intactos: comparé HEAD con el árbol de trabajo y solo difieren los textos de 15 opciones, como declara RC-07.
- Producción: el smoke HTTP reproduce los 258 y 11 de la capa HTTP, y el control negativo da los 10 fallos declarados.

## Tabla de hallazgos

| ID | Sev. | Archivo:línea | Resumen |
|---|---|---|---|
| H-A | MEDIO | `shared/presentation/deck.js:238-251`; `docs/fases/04b/rendimiento-residual.md:77` | El pre-calentado empeora la latencia de entrada y el máximo con CPU×4; el informe solo muestra la pintura y afirma que nada empeora |
| H-B | MEDIO | `clases/05/ampliaciones.js:1304`; `scripts/c05/ampliaciones/parte4.mjs:79` | Persiste «Eliges **una** sola tecnología» tras corregir H-05: contradice la fuente |
| H-C | MEDIO | `docs/fases/04b/rendimiento-residual.md:87-89` | Diagnóstico de C05 con numeración y mecanismo erróneos |
| H-D | BAJO | `clases/03/preguntas.js:167,1343`; `clases/04/preguntas.js:860` | RC-07 introduce pistas de longitud y de contenido, y un error gramatical |
| H-E | BAJO | `scripts/smoke/contrast-audit.mjs:54,57`; `docs/fases/04b/accesibilidad.md:9,21` | Auditoría de contraste: «0 combinaciones» deja fuera 30 elementos atenuados (2,0 a 4,4:1) y el comentario promete listarlos |
| H-F | BAJO | `tests/e2e/transversal.spec.js` (TRV-09) | Las assertions pasan aunque el pre-calentado no exista |
| H-G | BAJO | `smoke-pages.md:44`; `ensayo-clase-01.md:78,94`; `accesibilidad.md:9` | Cifras internamente inconsistentes |
| H-H | BAJO | `scripts/smoke/rehearsal.mjs` (S08, P13, S04b) | Mensajes de PASS que afirman más de lo comprobado |
| H-I | BAJO | `git status` | Ruido de fin de línea: 5 `guia-paginas.js` figuran modificados sin diferencia de contenido |

### H-A · MEDIO · Latencia de entrada y máximos peores con el pre-calentado (no declarado)

- **Evidencia.** `tmp/perf/rc03-*/resumen.md`, perfil `throttled`, «Activa» (keydown hasta que cambia la diapositiva activa):

  | Clase | Activa P95 base / base-q | Activa P95 warm / warm-q | Activa máx. base / base-q | Activa máx. warm / warm-q |
  |---|---|---|---|---|
  | 03 | 15,6 / 14,4 | 64,6 / 45,4 | 42 / 40 | 166 / 197 |
  | 04 | 53,3 / 53,0 | 44,0 / 46,0 | 99 / 86 | 324 / 330 |
  | 05 | 39,9 / 40,4 | 119,1 / 47,1 | 110 / 90 | 391 / 318 |

  La pintura máxima también sube: C04 309 / 302 → 362 / 384 ms y C05 400 / 367 → 467 / 386 ms. En `desktop` no hay regresión.
- **Causa.** El trabajo de pre-calentado es una tarea de 250 a 330 ms con CPU×4 (`deck.js:243-250`). Una pulsación que llega durante esa tarea espera a que termine.
- **Impacto.** `rendimiento-residual.md:77` dice «Las medianas no empeoran» y solo tabula P95 de pintura. Es cierto, pero omite que el peor caso de respuesta al teclado empeora hasta unas 3 veces con CPU lenta. En un equipo de aula rápido es imperceptible, pero la conclusión «mejora» queda incompleta.
- **Corrección propuesta.** Añadir al informe las columnas «Activa» y los máximos, y declarar el trade-off: el coste del primer layout pasa de la primera visita a una tarea ociosa. Opcional: ceder el hilo antes del `offsetHeight` si `navigator.scheduling?.isInputPending?.()` es verdadero.

### H-B · MEDIO · «Eliges una sola tecnología» sigue en la Clase 05 (H-05 incompleto)

- **Evidencia.**
  - `grep -n -o ".\{0,160\}sola tecnolog.\{0,100\}" clases/05/ampliaciones.js` → línea 1304: «Eliges **una** sola tecnología. No se exige implementar…» (callout «Mapa de orientación, no una respuesta»).
  - La misma frase en la fuente, `scripts/c05/ampliaciones/parte4.mjs:79`.
  - La fuente institucional (`Actividad_2_1_…pdf`, paso 9) dice «Explica cómo **una tecnología emergente** (IA o Blockchain)…».
- **Impacto.** `coherencia-academica.md` §9 dice que se corrigieron «los mismos enunciados» y que el documento no aclara si pueden combinarse. Este callout sigue afirmando como regla lo que la fuente no dice; es contradictorio con la nueva respuesta de la pregunta, que sí fue matizada. Afecta a la Clase 05 (18-ene-2027), no a la 01.
- **Corrección propuesta.** En `parte4.mjs:79`, sustituir por «El paso 9 habla de una tecnología emergente; consulta al docente si puedes combinar» y regenerar con `node scripts/c05/ampliaciones/build.mjs`.

### H-C · MEDIO · Diagnóstico de C05 mal numerado y mal atribuido

- **Evidencia.** `interaction.json` (`rc03-warm`, `throttled`, clase 05, ArrowRight) y `profile-nav.mjs` (`--to N` es el índice 0-based de destino):

  | Transición | Pintura base (ms) | Pintura warm (ms) |
  |---|---|---|
  | 0→1 «Del dato integrado…» (primera pulsación) | 193 / 176 / 141 | 30 / 25 / 86 |
  | 1→2 «Flujo de adquisición avanzada» (**diapositiva 3**) | 253 / 345 / 400 | 374 / 467 / 284 |

- **Qué es erróneo.**
  1. `rendimiento-residual.md:87` llama «Diapositiva 2» a «Flujo de adquisición avanzada», que es la 3.ª; «Detector de anomalías» es la 8.ª (no la 7.ª) y «Laboratorio de calidad» la 5.ª (no la 4.ª).
  2. Dice que es «la primera pulsación, 500 ms después de `ready`» y que la carga inicial consume el margen. Falso: la primera pulsación queda en 25–86 ms. La lenta es la segunda, 80 ms después de la primera, como las demás (turno ocioso doble sin completar).
  3. En esa transición el pre-calentado no mejora la base: 284–467 frente a 253–400 ms.
- **Impacto.** La conclusión operativa («riesgo bajo; el docente permanece segundos») es defendible, pero el mecanismo documentado no es el real y lleva a investigar donde no es.
- **Corrección propuesta.** Corregir los números de diapositiva, sustituir el mecanismo por «pulsaciones cada 80 ms: el turno ocioso doble no llega a ejecutarse» y reconocer que no hay mejora en esa transición.

### H-D · BAJO · RC-07: pistas introducidas en tres preguntas

- `clases/03/preguntas.js:167` (c03-fund-01, correcta): ahora tiene 112 caracteres frente a 94, 94 y 93; pasó a ser la única más larga por 19 %. RC-07 usa ese mismo criterio de longitud (`revision-preguntas.md`, «Métricas de longitud»).
- `clases/03/preguntas.js:1343` (c03-monitoreo-02, correcta): «…aunque no llegue a 100 %» rebate exactamente el distractor 2 («cualquier valor distinto de 100 %…»); es una pista cruzada. También es la más larga, 105 frente a 102.
- `clases/05/preguntas.js:1046` (c05-blockchain-07, distractor): «ni siquiera con el control de la mayoría de la red» sugiere el matiz que contiene la correcta («depende de supuestos»).
- `clases/04/preguntas.js:860` (c04-modelado-06, distractor): «el aumento son pagos aún sin conciliar» (concordancia).
- No cambian la respuesta, ni la corrección ni el id (comparación HEAD frente a árbol de trabajo: 0 diferencias en id, respuesta, enunciado, concepto, tema, diapositiva, justificación y retroalimentación). La opción de c02-roles-04 pasó de 132 a 122 caracteres y sigue siendo la más larga, como antes.
- **Corrección propuesta.** Acortar c03-fund-01 a 94–100 caracteres, y en c03-monitoreo-02 omitir «aunque no llegue a 100 %». Dejar el resto a la revisión humana ya listada en «VoBo».

### H-E · BAJO · Auditoría de contraste: omisiones mayores de lo que sugiere el «0»

- **Evidencia (sonda propia, `reducedMotion`, diapositiva activa).**
  - Clase 01, diapositiva 12: 12 tokens `.event.future` con opacidad 0,32; contraste efectivo 2,03:1.
  - Clase 02, diapositiva 7: textos de etapas (`h4`, `p`, `.holds`) con opacidad 0,5; 2,97 a 4,99:1 (ejemplos: «Área de preparación» 2,97, «Transformación» 3,58, «Copia cruda» 4,40).
  - En total hay 30 elementos con texto informativo y `op < 0,99` que `contrast-audit.mjs:57` omite.
  - El comentario de la línea 57 dice «se listan aparte», pero el código no lo hace.
  - `accesibilidad.md:21` declara que la auditoría omite lo atenuado, pero la tabla (línea 9 y la fila de contraste) lo titula «Verificado» y «0 combinaciones» sin cuantificar.
  - `accesibilidad.md:21` dice que no evalúa SVG. El código sí incluye `<text>` de SVG (línea 49) y usa `color` en vez de `fill`. Mi sonda con `fill` no encontró ninguno bajo 4,5:1.
  - También se omiten 162 elementos bajo `aria-hidden` (por ejemplo números de línea y flechas decorativas): razonable, pero no se declara.
- **Impacto.** Texto atenuado a propósito, probablemente inactivo. Lo declarado como límite está bien; el titular «0» sobreestima.
- **Corrección propuesta.** Emitir una segunda lista «atenuados» con su razón efectiva y citar el número en el informe. Subir esos textos a 0,6 o más si se consideran contenido.
- Menor: el selector `.deck-warm` (línea 54) no existe en el código.

### H-F · BAJO · TRV-09 no falla si se elimina el pre-calentado

- Las assertions son `prewarm === 0`, `visible === 1`, estados y `localStorage`: todas se cumplen también sin la funcionalidad. Verifiqué con un espía de `DOMTokenList.add` que el pre-calentado sí se ejecuta (clase 04: `[728, 1727, 2952, 4185, 5421] ms` tras cuatro avances, y 118 ms tras un enlace profundo), pero la prueba no lo exige.
- **Corrección propuesta.** Instrumentar `classList.add('prewarm')` en `addInitScript` y exigir que se llamó al menos una vez.

### H-G · BAJO · Cifras inconsistentes en los documentos

- `smoke-pages.md:44`: «4 enlaces profundos»; el script hace 5 visitas (ampliación, concepto, glosario, `?q=`, repaso). Los 35 coinciden con 15+5+15.
- `ensayo-clase-01.md:94`: «15/16 pasos», cuando todo el resto del documento y el re-ensayo dicen 16/16.
- `ensayo-clase-01.md:78`: «tarda 112–206 ms», frente a 170–292 ms de su propia tabla.
- `accesibilidad.md:9`: «337/337»; `npx playwright test --list` da **338** (332 de la Fase 4 + 6 nuevos).
- `deck.js:228-229`: «layout de 236 ms…»; el informe da 260–270 ms.

### H-H · BAJO · Mensajes de `rehearsal.mjs` que afirman más de lo comprobado

- S08 devuelve «UNINITIALIZED→ACTIVE al visitar y SUSPENDED/READY al salir», pero solo se comprueba ACTIVE al visitar y ausencia de ERROR/UNINITIALIZED al final.
- P13: `rec.ok` ignora `problemas` (console warning/error).
- S04b conserva el texto «DEFECTO: …(las clases 02-05 sí lo tienen)» como mensaje de fallo, ya obsoleto.
- S03 tiene una rama `if (a.el) … else …` con la misma acción en las dos.

### H-I · BAJO · Ruido de EOL

`git status` lista como modificados `clases/02|03|04/guia-paginas.js` y otros regenerados sin diferencia de contenido (`git diff --stat` no los muestra). Conviene confirmar el fin de línea antes del commit para no versionar cambios vacíos.

## Dimensión por dimensión

1. **Producción y sesión.** Las comprobaciones HTTP miden lo que dicen; la prueba negativa lo confirma. Los 200 de enlaces y los 404 de rutas excluidas no tienen falsos positivos evidentes: un 200 inesperado en una exclusión falla. Límites: el smoke no comprueba qué commit sirve Pages (eso lo da la API); el contenido se valida solo para PDF y notebooks. Pasos de `rehearsal.mjs` sólidos (S04 y S04b con reloj simulado, S05 con foco real). Observaciones en H-G y H-H.
2. **Pre-calentado.** No encontré fugas ni parpadeo. La carrera está acotada: el token se incrementa en cada `go()` y el trabajo es síncrono dentro de una tarea, por lo que `.prewarm` se añade y se retira antes de pintar. `aria-hidden` e `inert` no se tocan. Persiste la limitación de H-A. La comparación base y warm usa condiciones compatibles (misma sesión, orden invertido, mismo Chrome y mismo servidor); aun así, el árbol «warm» incluye además los cambios de contenido de RC-07 y RC-08, no solo el pre-calentado. Las cifras de variación de la tabla las recalculé y son exactas (−37, −48, −38, −50, −11 %).
3. **D-01.** `#timerLive` con `role="status"` y `aria-live="polite"`; se limpia al iniciar y al reiniciar; `.sr-live` duplicada en las clases 02–05 (idéntica, inofensiva). TRV-08 falla si se retira la rama de la Clase 01 (texto vacío), y comprueba el atributo, el tamaño oculto, el texto final y la limpieza. Límite heredado: si el docente cambia de diapositiva antes de que termine el descanso, la región queda `inert`/`aria-hidden` y no anuncia nada.
4. **Académico.** Ver H-B y H-D. Fechas: ni 27-dic, 19-ene ni 20 a 22-ene aparecen en los PDF institucionales (solo 40, 50 y 10 %); la nueva redacción «según el calendario del curso de este portal; confírmalas» es honesta. La rúbrica 30/30/25/15 de la Actividad 2.1 coincide con el PDF; la cita «Ruta S1, p. 5» para limpieza existe. No se publican soluciones de actividades calificables.
5. **Búsqueda y biblioteca.** El índice se construye en ejecución desde `conocimiento.js` y `ampliaciones.js` (`shared/library/search.js:45`); no hay artefacto que pueda desincronizarse. `search.test.mjs` y `site`/`library` en verde.
6. **Accesibilidad.** La leyenda `.c5-lg.ref` queda con fondo liso y muestra rayada separada: correcto. Ver H-E. `accesibilidad.md` declara correctamente que no es conformidad WCAG y deja el lector de pantalla como pendiente humano.
7. **Documentación.** `roadmap.md`: los PR #2 a #7 y los hashes `58424e9`, `61a37c8`, `51228a1` existen. `gh run view` confirma 49120840595 (success, `51228a1`), 48904852484 (failure, `61a37c8`), 48854354244 (success) y Pages 49120838902 (success, `51228a1`). `requirements-notebooks.txt` y `pip` coinciden con las versiones citadas (pandas 2.3.3, numpy 2.4.4, scikit-learn 1.8.0, nbconvert 7.16.6, Python 3.13.3). Las celdas de Colab de las clases 01 y 02 están comentadas, y no hay `http`, `token`, `password` ni `openai` en las celdas de código. No se declara verificado Colab, pandas 3 real ni lector de pantalla: bien.
8. **Regresiones y seguridad.** Búsqueda en los diffs y los archivos no rastreados de secretos, correos, tokens y rutas de usuario: sin coincidencias relevantes. Sin cambios a `shared/` fuera de `deck.js` y `deck.css`.

## Comandos ejecutados y resultado

| Comando | Resultado |
|---|---|
| `npm run test:unit` | `10/10 archivos de pruebas unitarias aprobados` |
| `node tests/support/validate-content.mjs` | `ok (01: 57 conceptos, 24 ampliaciones, 54 preguntas; 02: 26, 29, 45; 03: 39, 31, 52; 04: 53, 27, 54; 05: 57, 25, 65)` |
| `python -m unittest tests/test_guide_pdf.py` | `Ran 7 tests in 40.846s · OK` |
| `npx playwright test tests/e2e/transversal.spec.js --workers=2` | `13 passed (14.1s)` (incluye TRV-08 ×5 y TRV-09) |
| `npx playwright test tests/e2e/c05-simulaciones.spec.js tests/e2e/deck.spec.js --workers=2` | `76 passed (1.2m)` |
| `npx playwright test --list` | `Total: 338 tests in 19 files` |
| `node scripts/smoke/contrast-audit.mjs` | `151 vistas · 0 combinaciones bajo el umbral AA` (29 s) |
| `node scripts/smoke/pages-smoke.mjs` (producción, solo HTTP) | `manifiesto 1 ok; http-200: 258 ok, 0 fallos; http-404: 11 ok, 0 fallos` (3,9 s) |
| `node scripts/smoke/pages-smoke.mjs --base http://localhost:4391/Data_Science_Governance/` | `http-200: 258 ok; http-404: 1 ok, 10 fallos` (control negativo, como declara el informe) |
| `node scripts/smoke/rehearsal.mjs --base http://localhost:4391/Data_Science_Governance/` | `{"pasos":{"PASS":16},"precargarFallos":0} · 45.2 s`; S03 concedida en headless, S04b «Descanso terminado» |
| `python scripts/verify-guide-code.py 05` | `bloques ejecutados: 16; discrepancias/avisos: 0` |
| Regeneración de la Clase 05 en copia temporal (`build.mjs`, `build-presentacion.mjs`, `gen-preguntas.mjs`) y `cmp` | `ok 25/25 ampliaciones…`, `ok 42068`, `preguntas: 65`; los cinco archivos idénticos al árbol de trabajo. `gen.py` difiere solo por los bloques de salida que inserta `verify-guide-code.py --fill`, paso documentado |
| Sondas propias con Playwright (ráfagas, Home/End, `n`, `e`, redimensionado, `f`, enlace profundo) en clases 01, 04, 05 | `left: 0` (`.prewarm` restantes), `leaked: 0` en rAF, 1 diapositiva activa y visible, 0 errores, 0 animaciones en curso; foco en `#noteBtn` |
| `gh run view <id> --json conclusion,headSha` | los cuatro ids coinciden con lo documentado |

No ejecuté `profile-nav.mjs` ni la suite completa de Playwright, según el encargo. El servidor local de las sondas (puerto 4391) se detuvo al terminar.

## No pude verificar

- Lector de pantalla (NVDA, Narrador): lo que se oye al terminar el descanso no es comprobable por un agente.
- Pantalla completa real en el proyector del aula; solo la concesión en Chrome headless.
- Colab, pandas 3 real, Safari, Firefox y Edge, y móviles reales.
- La suite Playwright completa (338) y el job de notebooks completo (`Ran 13 tests in 192.432s`); solo reproduje las partes indicadas.
- La capa de navegador del smoke contra producción (35 comprobaciones): no la ejecuté.
- Los números `283` y `35` del smoke se explican (258 + DOM renderizado, 15+5+15), pero no los reproduje enteros.
- Que la redacción de las 15 opciones de RC-07 y de H-01 a H-06 sea la que el docente quiere: requiere VoBo humano.
- La conformidad WCAG, los tiempos reales sobre 90 minutos y el rendimiento en el equipo del aula.

## Disposición de los hallazgos (Opus, re-verificación)

| Hallazgo | Severidad | Disposición | Verificación |
|---|---|---|---|
| H-A · latencia de activación con CPU×4 | MEDIO | **Aceptado y documentado.** Se mantiene el precalentado: es el mismo layout desplazado en el tiempo; al ritmo de aula mejora y con `desktop` no hay regresión. Se tabulan la activación P95, los máximos de activación y los máximos de pintura en `rendimiento-residual.md` | Tabla recalculada desde `tmp/perf/rc03-*/resumen.md` |
| H-B · residuo «una sola tecnología» | MEDIO | **Corregido** en `scripts/c05/ampliaciones/parte4.mjs:79` y regenerado con `build.mjs` (`ok 25/25`) | grep: no queda «sola tecnología» en `clases/05` ni en `scripts/c05` |
| H-C · numeración y diagnóstico de C05 | MEDIO | **Corregido**: es la diapositiva 3 (`to` = 2) y la segunda pulsación; base 243–367 ms y warm 350–386 ms, sin mejora. Corregidos `rendimiento-residual.md`, la matriz, las notas de versión y la bitácora | Datos por repetición de `interaction.json` |
| H-D · opciones RC-07 | BAJO | Concordancia de `c04-modelado-06` **corregida** («el aumento corresponde a pagos sin conciliar»). `c03-fund-01` (la correcta es la más larga, dentro de los umbrales de `content.test`) y `c03-monitoreo-02` quedan para el VoBo del docente | `content.test`, `validate-content` |
| H-E · texto atenuado omitido | BAJO | **Corregido**: el auditor lista aparte el texto con `opacity` < 1. Hay 1 combinación (eventos futuros de la Clase 01, diapositiva 12), documentada en `accesibilidad.md` como decisión de diseño pendiente de valoración humana | `contrast-audit.mjs`: 0 bajo AA y 1 atenuada |
| H-F · TRV-09 sin control | BAJO | **Corregido**: un `MutationObserver` comprueba que `.prewarm` se aplicó. Control negativo: con la llamada desactivada, TRV-09 **falla** (`toBeGreaterThan`); restaurado y verificado con `cmp` | Playwright TRV-09 |
| H-G · cifras inconsistentes | BAJO | **Corregido**: 5 enlaces profundos y 16/16 en el respaldo. El total de Playwright se toma de la regresión final | — |
| H-H · mensajes de `rehearsal.mjs` | BAJO | Abierto: los mensajes de PASS de S08 describen más de lo que se comprueba. El paso sí comprueba el montaje y la interacción. Queda para una revisión posterior del script, sin impacto en el aula | — |
| H-I · fin de línea de `guia-paginas.js` | BAJO | Sin efecto: `git diff` no muestra contenido, y la normalización de Git no los incluirá como cambio | `git diff --stat` |
