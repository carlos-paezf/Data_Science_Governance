# Fase 4 · Informe de cierre

Base `61a37c8` · rama `feat/phase-04-stabilization-performance` · 12 commits por bloque (`063a14e`…`be0caaf`) · PR #7 fusionado en `main` (`51228a1`, 13-dic-2026).

## Veredicto

**GO local condicionado.** Todos los P0 están verificados en Windows y en Linux (contenedor). La regresión completa está en verde y la revisión adversarial no tiene CRÍTICO ni ALTO abiertos. Se cumplen los presupuestos salvo uno: navegación P95 ≤ 100 ms con CPU ×4 en las clases 04 y 05.

**CI remota en verde.** Ejecución [49017566701](https://github.com/carlos-paezf/Data_Science_Governance/actions/runs/49017566701) del PR #7 (head `be0caaf`, 12-dic-2026): los 4 jobs en verde. «Contratos y pruebas unitarias» (8 s); «Generador de guías» (7 pruebas, 33 s); «Notebooks de laboratorio» (`c05_reference --check` byte a byte en Linux y 13 pruebas, 1 min 7 s); «Navegador» (332 passed en 3,3 min, 4 workers, sin omitidas). Quedan confirmadas las acciones `@v7`/`cache@v6` y el input `package-manager-cache`.

**GO global.** PR #7 fusionado en `main` (`51228a1`, 13-dic-2026). CI de `main` [49120840595](https://github.com/carlos-paezf/Data_Science_Governance/actions/runs/49120840595) con los 4 jobs en verde (E2E 332 passed en 4,1 min; `c05_reference --check` byte a byte). Pages [49120838902](https://github.com/carlos-paezf/Data_Science_Governance/actions/runs/49120838902) desplegado. Comprobación del sitio publicado: portal, `biblioteca/`, `repaso.html`, `progreso.html`, `clases/01/guion.pdf`, las guías PDF, los 5 notebooks y la presentación de la Clase 05 (con `simulations.js`) responden 200; `docs/`, `docs/bitacora.md`, `tests/`, `scripts/`, `CLAUDE.md` y `package.json` responden 404.

Siguen abiertos, sin bloquear el despliegue: revisión académica humana de los distractores alargados (M3), lector de pantalla real, Colab manual, pandas 3 real y el P95 de navegación con CPU ×4 en las clases 04 y 05.

## Estado por requisito

Ver `matriz-trazabilidad.md`. Resumen:
- **VERIFICADO:** OPT-01 a OPT-14 y OPT-16 (local, CI remota y, para OPT-13, sitio publicado).
- **PARCIAL:** OPT-15. El sesgo de longitud está verificado. Faltan el lector de pantalla real, Colab manual, pandas 3 real y la revisión académica humana de los distractores alargados.

## Regresión final

| Comprobación | Resultado |
|---|---|
| Unitarias | 10/10 |
| `validate-content` | ok |
| PDF | 7/7 |
| Job de notebooks | Completo con `REQUIRE_NOTEBOOKS=1` |
| E2E | 332/332 en Windows (Chrome, 2,0 min) y 332/332 en Linux (Playwright 1.66, 4,1 min) |
| CI remota ([49017566701](https://github.com/carlos-paezf/Data_Science_Governance/actions/runs/49017566701)) | 4/4 jobs en verde; E2E 332 passed en 3,3 min |

## Riesgos reales

1. **Navegación con CPU ×4.** El P95 de la clase 04 empeora de 104 a 137 ms. El coste de montar la simulación pasa a la primera visita de su diapositiva. Está declarado y no se cambia el objetivo.
2. **Repaso «Todas».** La lista completa tarda más en terminar de pintarse: escritorio de 94 a 277 ms, CPU ×4 de 327 a 435 ms. A cambio desaparece la tarea larga de 225 ms.
3. **Distractores alargados (M3).** Pueden contener relleno genérico. Necesitan revisión académica humana antes de considerarse definitivos.
4. **CI remota.** Cerrado: ejecución [49017566701](https://github.com/carlos-paezf/Data_Science_Governance/actions/runs/49017566701) en verde con las acciones `@v7`/`cache@v6`, `package-manager-cache` y 4 workers en los runners de GitHub.
5. **Cambio de despliegue.** Cerrado: tras el despliegue [49120838902](https://github.com/carlos-paezf/Data_Science_Governance/actions/runs/49120838902), el material académico responde 200 y las herramientas y evidencias, 404.
6. **PDF.** Los PDF versionados cambian una vez, solo en los metadatos de fecha e /ID, para quedar reproducibles. Su fecha de creación queda fija en 2000-01-01.

## Protección de `main` (recomendación; sin cambios remotos)

Exigir PR con los 4 checks requeridos («Unitarias y contratos», «Guía PDF», «Notebooks de laboratorio», «Navegador»), rama actualizada antes de fusionar y sin pushes directos. Esto evita repetir la fusión del PR #6 con la CI en rojo. Su aplicación requiere permisos de administración y autorización explícita.

## Commits por bloque

| Bloque | Commit | Archivos |
|---|---|---|
| P0 | `fix(c05): referencia reproducible entre plataformas con contrato de 0 ULP` | `tests/support/c05_reference.py`, `tests/fixtures/c05/expected.json`, `tests/test_c05_reference_contract.py`, `docs/fases/04/opt01-reproducibilidad-c05.md` |
| P0 | `fix(movil): código y opciones de autoevaluación sin desbordamiento a 320–390 px` | `shared/presentation/deck.css`, `shared/presentation/academic.css` (opciones), `tests/e2e/mobile.spec.js` |
| Instrumentación | `test(perf): benchmark reproducible y línea base de rendimiento` | `scripts/performance/`, `docs/fases/04/performance-baseline.md` |
| Carga y frontend | `perf(carga): perfiles de carga por página y cargador concurrente deduplicado` | `shared/course/loader.js`, `shared/course/registry.js`, `shared/site/portal.js`, `progress-page.js`, `repaso.js`, `tests/e2e/loader.spec.js`, `tests/e2e/resilience.spec.js` |
| Carga y frontend | `perf(ui): temporizadores sin refresco en reposo, observadores compartidos, búsqueda y repaso progresivos` | `shared/presentation/academic.js`, `deck.js`, `shared/library/`, `shared/quiz/quiz.js`, `shared/site/site.css`, `tests/e2e/timers.spec.js`, `memory.spec.js`, `library.spec.js`, `repaso.spec.js` |
| Ciclo de vida | `perf(simulaciones): inicialización perezosa y suspensión gestionada` | `shared/presentation/simulations.js`, `academic.css` (`.sim-error`), `clases/0N/simulaciones*.js`, `clases/0N/presentacion.html`, `scripts/c0{4,5}/build-presentacion.mjs`, `tests/e2e/simulation-lifecycle.spec.js` |
| Refactor | `refactor(c05): proporciones por intervalo desde el motor canónico` | `clases/05/gobernanza-motor.js`, `clases/05/simulaciones.js` (histograma), `tests/unit/c05-motor.test.mjs` |
| CI y generación | `ci: caché, concurrencia, artefactos y 4 workers medidos` | `.github/workflows/checks.yml`, `playwright.config.js` |
| CI y generación | `build(guia): PDF reproducibles e incrementales` | `scripts/build-guide-pdf.py`, `tests/test_guide_pdf.py`, `clases/0N/guia-repaso.pdf`, `clases/01/guion.pdf`, `clases/0N/guia-paginas.js`, `docs/fases/04/opt14-generacion.md` |
| Publicación | `chore(pages): publicar solo material académico` | `_config.yml`, `tests/unit/pages-config.test.mjs`, `.gitignore`, `docs/fases/04/opt13-evidencias-almacenamiento.md` |
| Auditoría | `fix(preguntas): equilibrio de longitud de opciones con umbrales en pruebas` | `clases/0N/preguntas.js`, `scripts/c05/preguntas/ajustes.mjs`, `tests/unit/content.test.mjs` |
| Documentación | `docs(fase-04): matriz, resultados de rendimiento y cierre` | `docs/fases/04/matriz-trazabilidad.md`, `performance-results.md`, `informe-cierre.md`, `docs/bitacora.md`, `docs/roadmap.md`, `docs/arquitectura.md`, `scripts/performance/summarize.mjs` (etiqueta) |

Los archivos que mezclaban dos bloques (`academic.css`, `clases/05/simulaciones.js`) se prepararon por fragmentos, de modo que cada commit contiene solo los cambios de su bloque.
