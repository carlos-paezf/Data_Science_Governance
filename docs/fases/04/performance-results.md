# Fase 4 · Resultados de rendimiento (baseline `61a37c8` frente al árbol final de la fase)

Mismo entorno, script y metodología para la línea base y la medición final: `scripts/performance/run.mjs` (ver `performance-baseline.md` §1–2 y §6). Windows 11, i5-12450HX, Chrome 158 headless, Node 22.15, Playwright 1.66. Carga: 5 repeticiones por página y perfil, mediana [mín–máx]. Interacción: 3 repeticiones; P95 calculado sobre n ≥ 108 observaciones. Datos crudos: `tmp/perf/baseline-61a37c8/` y `tmp/perf/final/` (no versionados; se regeneran con los comandos de `scripts/performance/README.md`). La medición final se ejecutó sobre el árbol de trabajo de la rama (sin commit), con el mismo `--root`.

**Advertencia de comparabilidad.** En el perfil de escritorio sin limitar, páginas sin cambios relevantes de carga (p. ej. `pres-01`: DOMContentLoaded 203 → 65 ms) también bajan mucho entre ejecuciones; parte de esa diferencia es del estado del equipo y no de la fase. Por eso las conclusiones sobre carga se basan en el **perfil limitado** (CPU ×4, 150 ms, 1,6 Mbps), dominado por la red y estable entre ejecuciones: allí las presentaciones, cuya carga no cambió, quedan iguales (`pres-01` 3.253 → 3.251 ms), lo que sirve de control.

| Métrica | Baseline | Resultado final | Diferencia absoluta | Variación porcentual | Entorno | Evidencia |
|---|---|---|---|---|---|---|
| Datos académicos iniciales del portal (sin comprimir) | 1.927,4 KiB (31 archivos, 37 solicitudes) | 32,1 KiB (6 archivos, 12 solicitudes) | −1.895,3 KiB | −98,3 % | Escritorio, caché fría | resumen «Red (caché fría)»; `loader.spec` LOAD-01 (≤ 100 KB) |
| Disponibilidad funcional del portal | 16.237 ms [16.123–16.350] | 1.122 ms [1.104–1.146] | −15.115 ms | −93,1 % | Limitado, caché fría | resumen «Tiempos · Limitado» |
| Disponibilidad funcional del portal | 459 ms [322–651] | 65 ms [59–72] | −394 ms | −85,8 % | Escritorio, caché fría (ver advertencia) | resumen «Tiempos · Escritorio» |
| Disponibilidad de biblioteca | 16.811 ms | 9.296 ms | −7.515 ms | −44,7 % | Limitado, caché fría | ídem |
| Disponibilidad del glosario | 16.599 ms | 3.427 ms | −13.172 ms | −79,4 % | Limitado, caché fría | ídem |
| Disponibilidad de progreso | 16.131 ms | 3.307 ms | −12.824 ms | −79,5 % | Limitado, caché fría | ídem |
| Disponibilidad de repaso | 16.686 ms | 5.579 ms | −11.107 ms | −66,6 % | Limitado, caché fría | ídem |
| Disponibilidad de presentación 01 (control, sin cambio de carga) | 3.253 ms | 3.251 ms | −2 ms | −0,1 % | Limitado, caché fría | ídem |
| Callbacks periódicos en reposo, presentaciones (10 s, contadores detenidos) | 40 `setInterval` + 40 rAF + 40 layouts | 0 + 0 + 0 | −120 | −100 % | Escritorio | resumen «Actividad periódica en reposo»; `timers.spec` 18a/18c |
| TaskDuration en reposo, presentaciones (10 s) | 65,4–79,8 ms | 8,0–9,4 ms | ≈ −60 a −71 ms | −86 a −89 % | Escritorio | ídem |
| Evaluación de `simulaciones.js` al cargar · clase 04 | 74,5 ms | 0,4 ms | −74,1 ms | −99,5 % | Escritorio, traza `devtools.timeline` | resumen «Evaluación y compilación de scripts» |
| Evaluación de `simulaciones.js` al cargar · clase 05 | 135,6 ms | 6,1 ms | −129,5 ms | −95,5 % | CPU ×4 | ídem |
| Simulaciones inicializadas sin visitar su diapositiva | todas (27 en 5 clases) | 0 (solo la visitada y, en tiempo ocioso, la siguiente) | −27 | −100 % | — | `simulation-lifecycle.spec.js` |
| Búsqueda en biblioteca, pulsación → resultados, P95 | 139,6 ms | 27,0 ms | −112,6 ms | −80,7 % | Escritorio, n = 108 | resumen «Búsqueda en la biblioteca» |
| Búsqueda, pulsación → pintura, P95 | 163,6 ms | 53,2 ms | −110,4 ms | −67,5 % | Escritorio, n = 108 | ídem |
| Búsqueda, pulsación → pintura, P95 | 235,9 ms | 70,0 ms | −165,9 ms | −70,3 % | Limitado (CPU ×4), n = 108 | ídem |
| Navegación, tecla → pintura, P95 (todas las clases) | 41,3 ms | 35,0 ms | −6,3 ms | −15,3 % | Escritorio, n = 786 | resumen «Navegación con flechas» |
| **Navegación, tecla → pintura, P95 · clase 04** | 104,0 ms | **136,8 ms** | **+32,8 ms** | **+31,5 %** | Limitado (CPU ×4), n = 156 | ídem (desfavorable) |
| Navegación, tecla → pintura, P95 · clase 05 | 166,1 ms | 109,5 ms | −56,6 ms | −34,1 % | Limitado (CPU ×4), n = 144 | ídem |
| Navegación, tecla → pintura, máximo · clase 04 | 279,9 ms | **374,9 ms** | **+95,0 ms** | **+33,9 %** | Limitado (CPU ×4) | ídem (desfavorable) |
| Repaso «Todas» (270 preguntas): tarea larga máxima | 225 ms | 78 ms | −147 ms | −65,3 % | CPU ×4, mediana de 5 | `tmp/perf/m-repaso.mjs` |
| **Repaso «Todas»: hasta pintar las 270 tarjetas** | 327 ms | **435 ms** | **+108 ms** | **+33,0 %** | CPU ×4, mediana de 5 | ídem (desfavorable, consecuencia de los lotes) |
| **Repaso «Todas»: hasta pintar las 270 tarjetas** | 94 ms | **277 ms** | **+183 ms** | **+194,7 %** | Escritorio, mediana de 5 | ídem (desfavorable) |
| E2E completa (Linux, contenedor Playwright 1.66) | 6,2 min (292 pruebas, 1 worker) | 3,9–4,0 min (331 pruebas, 4 workers) | ≈ −2,2 min | ≈ −36 % | Docker en el mismo equipo | `tmp/perf/workers.txt`; ver nota E2E |
| Tamaño publicado en Pages (archivos servidos) | 32,6 MB | 5,7 MB | −26,9 MB | −82,6 % | Cálculo estático sobre `git ls-files` y `_config.yml` | `opt13-evidencias-almacenamiento.md` (efecto real pendiente del despliegue) |
| PDF reescritos al regenerar sin cambios en la fuente | 6 | 0 | −6 | −100 % | Windows | `opt14-generacion.md`; `test_guide_pdf` |

## Presupuestos de la fase

| Presupuesto | Estado | Comentario |
|---|---|---|
| Portal ≤ 100 KB de datos académicos iniciales | **Cumplido** | 32,1 KiB; LOAD-01 lo fija en E2E. |
| Tiempo del portal −50 % | **Cumplido** | −93,1 % en limitado; −85,8 % en escritorio (con la advertencia de comparabilidad). |
| 0 simulaciones inicializadas innecesariamente | **Cumplido** | Se inicializa la simulación visitada; la precarga ociosa prepara solo la de la diapositiva siguiente (decisión documentada; puede discutirse si cuenta como «innecesaria»). |
| 0 refrescos periódicos con contadores detenidos | **Cumplido** | 0 callbacks en 10 s; 18a lo fija. |
| Búsqueda P95 ≤ 100 ms | **Cumplido** | 27 ms (resultados) y 53 ms (pintura) en escritorio; 70 ms pintura limitado. |
| Navegación P95 ≤ 100 ms | **Cumplido en escritorio; no cumplido con CPU ×4** | Limitado: clase 04 136,8 ms (empeora frente a 104,0 ms) y clase 05 109,5 ms (mejora frente a 166,1 ms, pero sigue sobre el objetivo). La línea base tampoco lo cumplía con CPU ×4 en las clases 02–05. El empeoramiento de la clase 04 coincide con el montaje diferido de su simulación al entrar a la diapositiva: el coste pasó de la carga a la primera visita. No se cambia el objetivo. |
| E2E −25 % | **Cumplido (local, Linux)** | −36 % con 39 pruebas más; depende de 4 workers. En CI remota no medido (requiere push). |
| 0 errores, regresiones o pérdida de contenido | **Cumplido localmente** | E2E Linux y Windows, unitarias, contratos y PDF en verde; validación sin cambios de contenido salvo las ediciones académicas declaradas (OPT-15). Las regresiones de tiempo de la tabla se declaran arriba. |

## Notas

- **E2E.** La línea base de la suite en `61a37c8` no podía medirse completa porque fallaba (MOV-02, OPT-02); la referencia es la primera ejecución completa en verde tras las correcciones P0 (292 pruebas, 1 worker, 6,2 min). Benchmark de workers sobre el árbol final (331 pruebas): 1 → 9,2 min; 2 → 5,1 min; 4 → 4,0 y 3,9 min (dos repeticiones, 331/331, sin flaky ni retries). El incremento de 6,2 a 9,2 min con 1 worker se debe a las 39 pruebas nuevas (MOV-05 a 320/360 px en las cinco clases, ciclo de vida, cargador, temporizadores, memoria).
- **Repaso.** El renderizado por lotes cambia una tarea larga de 225 ms por varias cortas: la página responde antes, pero la lista completa tarda más en estar pintada. Se acepta por accesibilidad e interactividad y se declara como resultado desfavorable de duración total.
- **Navegación con CPU ×4.** Queda como deuda: las diapositivas de simulación de las clases 04 y 05 superan 100 ms en P95 en la primera visita. Mitigación posible (no aplicada): ampliar la precarga ociosa a la diapositiva anterior y siguiente o al tiempo ocioso tras la carga.
- **Tiempos de pruebas y generación.** Ver la tabla siguiente (Windows, mismo equipo, una ejecución salvo indicación).

| Tarea | Duración | Resultado | Entorno |
|---|---|---|---|
| `npm run test:unit` | 13,7 s | 10/10 archivos | Windows |
| `node tests/support/validate-content.mjs` | 1,1 s | ok | Windows |
| `python -m unittest tests/test_guide_pdf.py` | 18,7 s | 7 pruebas OK | Windows |
| Job «Notebooks» completo (6 `--check` + 13 pruebas con `REQUIRE_NOTEBOOKS=1`) | 106 s | OK | Windows |
| `npx playwright test` (Chrome del sistema, 4 workers) | 2,0 min | 332/332 | Windows |
| `npx playwright test` (contenedor Linux, 4 workers) | 4,1 min | 332/332 | Docker |
| Generación de las 5 guías PDF | 5,4–5,9 s | sin reescrituras si no cambian | Windows |
