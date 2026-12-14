# Fase 4B · Matriz de trazabilidad RC-01..RC-12

Estados: **VERIFICADO** (hay evidencia ejecutada), **IMPLEMENTADO** (hecho, falta verificación completa), **PARCIAL**, **PENDIENTE** (necesita a una persona o una autorización), **DESCARTADO** (decisión basada en evidencia).

| Id | Prioridad | Requisito | Estado | Evidencia |
|---|---|---|---|---|
| RC-01 | P0 | Verificación HTTP y en navegador del sitio publicado y de las exclusiones | **VERIFICADO** | `smoke-pages.md`: 330/330 sobre `51228a1`, con control negativo. Repetido tras la fusión: 330/330 sobre `ae2c652` (14-dic). `scripts/smoke/pages-smoke.mjs`. OPT-13 pasa a VERIFICADO |
| RC-02 | P0 | Ensayo técnico de la Clase 01 y acceso a las clases 02–05; evaluación de `?precargar=todas`; respaldo sin conexión | **VERIFICADO** | `ensayo-clase-01.md`: 16/16 en `file://`, servidor local y `python -m http.server` tras corregir D-01. No se añade control de preparación: está justificado. La pantalla completa en un proyector real queda pendiente del docente |
| RC-03 | P1 | P95 de navegación de C04 y C05 de 100 ms o menos con CPU×4 | **PARCIAL** | `rendimiento-residual.md`: C04 cumple (78,8–88,3 ms); C05 no cumple (135,8–155,7 ms). Responsables: diapositiva 3 (segunda pulsación, 80 ms después de la primera) y diapositivas 5 y 8. Coste aceptado: con CPU×4 y navegación rápida sube la latencia de activación (máximo de ~330 ms; revisión H-A). Se documentan la causa y las hipótesis descartadas |
| RC-04 | P2 | Disponibilidad de la biblioteca e índice compacto | **DESCARTADO en esta fase** | `rendimiento-residual.md` §Biblioteca: producción ~4 s; ahorro estimado del 41 % en bytes con gzip (unos 130 KB), sin una mejora medida de al menos el 30 % en `ready`; riesgo alto antes de clase |
| RC-05 | — | Regresión de rendimiento con el mismo entorno | **VERIFICADO** | Cuatro ejecuciones en la misma sesión, base y rama en orden inverso. Mediana y P95 en los dos perfiles; resultados favorables y desfavorables (C05, desktop 01*) |
| RC-06 | P1 | Notebooks desde kernel limpio y matriz de compatibilidad | **VERIFICADO** (local y CI) / **PENDIENTE** (Colab, pandas 3) | `compatibilidad.md`: 13/13 en 192 s con `REQUIRE_NOTEBOOKS=1`. CI 49120840595. Colab y pandas 3 no se ejecutaron |
| RC-07 | P1 | Revisión académica de las opciones modificadas | **VERIFICADO** (agente) / **PENDIENTE** (VoBo humano) | `revision-preguntas.md`: 188 opciones revisadas y 15 corregidas; invariantes frente a HEAD sin violaciones. Lista de preguntas para el VoBo del docente |
| RC-08 | — | Coherencia académica transversal | **VERIFICADO** (agente) | `coherencia-academica.md`: 0 CRÍTICO o ALTO; 6 MEDIO corregidos (§9); 5 BAJO pendientes |
| RC-09 | — | Accesibilidad | **PARCIAL** | `accesibilidad.md`: teclado, foco, `aria-live`, movimiento reducido y contraste automático (0 bajo AA tras corregir uno). El lector de pantalla queda pendiente de una persona. No se declara conformidad WCAG |
| RC-10 | — | Coherencia documental | **IMPLEMENTADO** | `docs/roadmap.md` en seis etapas; anotación posterior en `docs/fases/03d/informe-cierre.md`; `docs/compatibilidad.md`; `docs/bitacora.md` |
| RC-11 | — | CI, protección y recuperación | **VERIFICADO** (lectura) / **PENDIENTE** (aplicar la protección) | `recuperacion-y-proteccion.md`: `main` sin protección (API). Cuatro jobs y 4 workers sin cambios. Procedimiento de reversión documentado |
| RC-12 | — | Materiales de `v1.0.0-rc.1` | **IMPLEMENTADO** | `release-notes-v1.0.0-rc.1.md`. Fusionado en `main` (`ae2c652`). El tag y la Release no se han creado (requieren autorización) |

## Cambios de código y sus pruebas

| Cambio | Archivo | Prueba |
|---|---|---|
| Precalentado de la diapositiva siguiente | `shared/presentation/deck.js`, `deck.css` | TRV-09; suite completa |
| `aria-live` del descanso en la Clase 01 (D-01) | `clases/01/presentacion.html`, `simulaciones.js`; `.sr-live` en `deck.css` | TRV-08 (cinco clases); re-ensayo |
| Contraste de la leyenda de la Clase 05 | `clases/05/simulaciones.css` | `contrast-audit.mjs` (0); `c05-simulaciones.spec.js` |
| Opciones de autoevaluación (RC-07) | `clases/0N/preguntas.js`, `scripts/c05/preguntas/ajustes.mjs` | `validate-content`, `content.test`, invariantes |
| Coherencia (RC-08) | `curso.js`, `curso-repaso.js`, ampliaciones y conocimiento de las clases 01–05, `scripts/c05/**`, guías 01 y 05 con sus PDF | `validate-content`, unitarias, PDF, `verify-guide-code 05`, E2E |
