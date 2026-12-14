# Fase 4B · Informe de cierre · Release Candidate

Fecha: 13-dic-2026. Primera sesión de clase: 14-dic-2026.

## Línea base y rama

- **Línea base pública:** `51228a1`, la fusión del PR #7. CI de `main` 49120840595 con 4/4 jobs y Pages 49120838902.
- **Rama:** `feat/phase-04b-release-candidate`, creada desde `f327479` (rama del PR #8, solo documentación, todavía abierto). Al redactar este informe (13-dic) los cambios estaban sin commit. Después se crearon 6 commits, el PR #9 y su fusión (`ae2c652`); ver «Integración y verificación posterior». No hay tag ni release.

## Estado de producción (RC-01)

El sitio publicado `51228a1` está verificado: el smoke test da 330/330, con control negativo de las exclusiones (`smoke-pages.md`). OPT-13 pasa a VERIFICADO. Ningún enlace académico apunta a rutas excluidas.

Excluir rutas del despliegue no las hace privadas: siguen siendo públicas en el repositorio.

## Ensayo de la Clase 01 (RC-02)

- **Primer ensayo**, sobre producción y `file://`: 15/16. El único fallo real fue D-01, de severidad MEDIO: el descanso de la Clase 01 no anunciaba su fin con `aria-live`.
- **Tras corregir D-01:** 16/16 en `file://`, en el servidor local y en `python -m http.server` (`ensayo-clase-01.md`).
- **`?precargar=todas`:** sin efectos secundarios. No se añade un control de interfaz.

> La corrección de D-01 **no estará en producción el 14-dic** si esta rama no se fusiona antes. Mientras tanto, el fin del descanso de la Clase 01 se avisa de viva voz. El resto de la Clase 01 funciona en producción.

## Requisitos

Se detallan en `matriz-trazabilidad.md`.

| Estado | Requisitos |
|---|---|
| VERIFICADO | RC-01, RC-02, RC-05; RC-06 en local y CI; RC-07 y RC-08 por agente; RC-11 por lectura |
| PARCIAL | RC-03: C04 cumple y C05 no. RC-09: el lector de pantalla está pendiente |
| DESCARTADO con evidencia | RC-04 (índice compacto) |
| IMPLEMENTADO | RC-10, RC-12 |
| PENDIENTE (persona o autorización) | Colab, pandas 3, lector de pantalla, VoBo académico, protección de `main`, tag y release |

## Cambios

| Bloque | Archivos |
|---|---|
| Precalentado de la diapositiva siguiente (RC-03) | `shared/presentation/deck.js`, `deck.css`; prueba TRV-09 con control negativo |
| Aviso del descanso en la Clase 01 (D-01) | `clases/01/presentacion.html`, `clases/01/simulaciones.js`; `.sr-live` en `deck.css`; TRV-08 en las cinco clases |
| Contraste de la leyenda de la Clase 05 | `clases/05/simulaciones.css` |
| Opciones de autoevaluación (RC-07 y H-D) | `clases/0N/preguntas.js`, `scripts/c05/preguntas/ajustes.mjs` |
| Coherencia académica (RC-08 H-01..H-06 y H-B) | `curso.js`, `curso-repaso.js`, ampliaciones y conocimiento de las clases 01–05; `scripts/c05/**` y sus salidas regeneradas; guías 01 y 05 con sus PDF y `guion.pdf` |
| Herramientas de operación | `scripts/smoke/pages-smoke.mjs`, `rehearsal.mjs`, `contrast-audit.mjs`; `scripts/performance/profile-nav.mjs` |
| Documentación | `docs/fases/04b/*`, `docs/roadmap.md`, `docs/bitacora.md`, `docs/arquitectura.md`, `docs/compatibilidad.md`, `docs/fases/04/matriz-trazabilidad.md`, `docs/fases/03d/informe-cierre.md` |

## Benchmarks: pintura P95 con CPU×4 (ms), misma sesión y dos pasadas

| Clase | Base (`51228a1`) | Rama | Resultado |
|---|---|---|---|
| 01 | 93,7 / 94,9 | 66,5 / 51,6 | Mejora |
| 02 | 118,3 / 123,5 | 65,0 / 59,6 | Mejora |
| 03 | 136,4 / 146,1 | 97,1 / 79,3 | Mejora |
| 04 | 165,0 / 166,9 | 88,3 / 78,8 | **Cumple ≤ 100** |
| 05 | 154,3 / 174,6 | 155,7 / 135,8 | **No cumple** (diapositiva 3, segunda pulsación) |

Con `desktop`, el P95 de las clases 02–05 queda en 35–36 ms.

Coste del cambio: con CPU×4 y navegación muy rápida, la latencia de activación sube a un máximo de ~330 ms, frente a ~100 ms en la base (H-A, aceptado). La metodología no cambió. Detalle en `rendimiento-residual.md`.

## Pruebas (árbol final de la rama)

| Prueba | Resultado |
|---|---|
| `npm run test:unit` | 10/10 archivos aprobados |
| `node tests/support/validate-content.mjs` | ok (01: 57/24/54; 02: 26/29/45; 03: 39/31/52; 04: 53/27/54; 05: 57/25/65) |
| `python -m unittest tests/test_guide_pdf.py` | OK |
| `python scripts/verify-guide-code.py 05` | 16 bloques, 0 discrepancias |
| `npx playwright test` | **338 passed** (4,9 min, 4 workers, sin reintentos) |
| Notebooks (`REQUIRE_NOTEBOOKS=1`, 4 módulos) | 13 tests OK en 192 s. Se ejecutaron antes de las ediciones de contenido RC-08, que no tocan los notebooks ni sus datos |
| Smoke de producción | 330/330 |
| Re-ensayo | 16/16 ×3 |
| Contraste | 0 bajo AA; 1 combinación atenuada, informativa |
| Búsqueda de secretos y datos personales en el diff y en los archivos nuevos | Sin coincidencias |

## Compatibilidad

| Entorno | Estado |
|---|---|
| Local (pandas 2.3.3) | Verificado |
| CI | Verificado |
| `future.infer_string` | Emulado |
| pandas 3 real | **Pendiente** |
| Colab | **Pendiente** |

Detalle en `compatibilidad.md`.

## Hallazgos académicos

- **RC-07:** 15 opciones corregidas, más la concordancia de `c04-modelado-06`. Las invariantes se mantienen y el progreso previo se conserva.
- **RC-08:** 0 CRÍTICO o ALTO. Los 6 MEDIO están corregidos, más el residuo H-B. Quedan 5 BAJO pendientes.
- **VoBo del docente pendiente** en las preguntas listadas en `revision-preguntas.md` y en los BAJO H-07..H-11.
- No se publican soluciones de las actividades calificables.

## Revisión independiente

`revision-independiente.md`: 0 CRÍTICO o ALTO, 3 MEDIO y 6 BAJO.

| Hallazgo | Disposición |
|---|---|
| H-B, H-C, H-D (parcial), H-E, H-F, H-G | Corregidos |
| H-A | Aceptado y documentado |
| H-H | Abierto, BAJO |
| H-I | Sin efecto |

Las correcciones se re-verificaron con la regresión completa.

## Riesgos reales

1. **Descanso de la Clase 01 sin anuncio para lector de pantalla el 14-dic** si no se fusiona antes. Mitigación: aviso verbal.
2. **C05 con CPU×4 y navegación rápida:** P95 de 136–156 ms y activación de hasta ~330 ms. Al ritmo de aula no se observa.
3. **`main` sin protección:** un merge con la CI en rojo se publicaría, como ocurrió con el PR #6. La propuesta está en `recuperacion-y-proteccion.md`.
4. **Sin verificación humana** de lector de pantalla, Colab, proyector ni contenido académico.
5. **PR #8 sigue abierto:** esta rama lo contiene. Fusionarlo primero, o integrar ambos, evita conflictos documentales.

## Quality gates

| Gate | Estado |
|---|---|
| QG-01 Arquitectura | Cumple: `static.test` sin datos de clase en `shared/`; clase sintética en la suite |
| QG-02 Contratos | Cumple |
| QG-03 Unitarias y PDF | Cumple |
| QG-04 E2E | Cumple: 338/338 |
| QG-05 Visual | Cumple (automático): pruebas de desbordamiento a 1280×720, 1366×768, 1920×1080 y 390 px dentro de la suite. No se tomaron capturas nuevas; los cambios visuales son la leyenda de C05 y una clase que nunca se pinta |
| QG-06 Revisión académica | Cumple sin CRÍTICO ni ALTO (agente; VoBo humano pendiente) |
| QG-07 Revisión adversarial | Cumple sin CRÍTICO ni ALTO, con re-verificación |
| QG-08 Trazabilidad, documentación y seguridad | Cumple |

## Commits propuestos (requieren autorización)

1. `perf(deck): precalentado ocioso de la diapositiva siguiente (RC-03)`: `shared/presentation/deck.js`, `shared/presentation/deck.css`, `tests/e2e/transversal.spec.js`, `scripts/performance/profile-nav.mjs`
2. `fix(a11y): fin del descanso anunciado en la Clase 01 y contraste de la leyenda de C05`: `clases/01/presentacion.html`, `clases/01/simulaciones.js`, `clases/05/simulaciones.css`
3. `fix(contenido): opciones de autoevaluación sin relleno ni pistas (RC-07)`: `clases/0[1-5]/preguntas.js`, `scripts/c05/preguntas/ajustes.mjs`
4. `fix(contenido): coherencia académica transversal (RC-08)`: `curso.js`, `curso-repaso.js`, `clases/0[1-5]/{ampliaciones,conocimiento}.js` (los modificados), `clases/05/{temas.js,presentacion.html}`, `clases/0[15]/guia-repaso.{md,pdf}`, `clases/01/guion.pdf`, `scripts/c05/{ampliaciones,guia}/**`, `scripts/c05/build-presentacion.mjs`
5. `test(smoke): smoke de producción, ensayo de clase y auditoría de contraste`: `scripts/smoke/`
6. `docs(fase-04b): evidencias, roadmap, compatibilidad y notas de versión rc.1`: `docs/**`

## Integración y verificación posterior (14-dic-2026)

- **PR #9** (`feat/phase-04b-release-candidate`, cabeza `e94178d`): CI remota 49145904663 en verde en sus 4 jobs (Playwright 338 passed en 3,1 min; guías 7 tests; notebooks; `c05_reference --check` byte a byte) y GitGuardian. Fusionado por el usuario en `main` como `ae2c652`. El PR #8 (solo documentación) también se fusionó (`683058d`).
- **`main` tras la fusión:** CI 49288703829 en verde y Pages 49288700079 desplegado, ambos sobre `ae2c652`.
- **Smoke contra producción** (`node scripts/smoke/pages-smoke.mjs --browser`): 330/330 en 28,9 s (manifiesto 1, HTTP 200 283, exclusiones 404 11, navegador 35). Producción sirve la corrección D-01 (`#timerLive` en `clases/01/presentacion.html`) y el precalentado (`prewarmNeighbour` en `deck.js`).

## Veredictos

- **GO para uso académico el 14-dic: GO.** Producción sirve ahora `ae2c652`, que incluye la corrección de D-01; ya no hace falta mitigarlo de viva voz.
  - Pages está verificado y el ensayo de la Clase 01 pasó en producción (sobre `51228a1`, 15/16 con D-01; 16/16 en local tras la corrección).
  - Los recursos esenciales responden 200 y hay respaldo sin conexión verificado.
  - No hay defectos CRÍTICO ni ALTO para la sesión.
- **GO técnico RC: CONDITIONAL GO.**
  - Se cumplen la regresión completa local en verde, las optimizaciones con evidencia, los cambios académicos verificados dentro del alcance, los riesgos documentados, los 8 QG y el procedimiento de recuperación.
  - Condiciones: RC-03 queda PARCIAL (C05) y el VoBo humano está pendiente, declarado y fuera del alcance de un agente.
- **GO global: GO** (registrado el 14-dic-2026). Se cumplieron, por orden, las cuatro condiciones: commits, push y PR autorizados; cuatro checks remotos en verde en `e94178d`; fusión en `main` por el usuario (`ae2c652`); Pages desplegado y smoke 330/330 contra producción.
  - El GO global no cambia el GO técnico RC: siguen abiertos RC-03 en C05 (PARCIAL) y las verificaciones humanas (VoBo académico, lector de pantalla, Colab, pandas 3, proyector y protección de `main`).
  - El tag `v1.0.0-rc.1` y la GitHub Release no se han creado; requieren autorización expresa y apuntarían a `ae2c652`.
