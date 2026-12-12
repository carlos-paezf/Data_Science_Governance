# Fase 3D · Matriz de trazabilidad · Clase 05

Base: `32c6619`. Rama: `feat/class-05-advanced-governance-ai`. Estados: PENDIENTE, IMPLEMENTADO, VERIFICADO. VERIFICADO exige prueba ejecutada y evidencia citada. «VERIFICADO (local)» indica que la verificación remota (CI, Pages) requiere commit, push y PR autorizados. Resultados en `resultados-pruebas.md`; revisión en `revision-independiente.md`.

Cadena de reproducibilidad: `tests/support/c05_build_fixture.py` (semilla 20270118, solo biblioteca estándar) → `tests/fixtures/c05/dataset.json`; `scripts/c05/experimentos.py` (scikit-learn 1.8.0) → `experimentos.json`; `tests/support/c05_reference.py` (Python puro, independiente) → `expected.json`; motor `clases/05/gobernanza-motor.js` contrastado con `expected.json`.

## Requisitos funcionales

| ID | Requisito | Implementación | Prueba | Estado |
|---|---|---|---|---|
| RF-C05-01 | Presentación (90 min) | `clases/05/presentacion.html` (25 diapositivas, 2 de contingencia), generada por `scripts/c05/build-presentacion.mjs`; 12 temas que suman 90 min | `content.test`, `validate-content`, E2E `c05-simulaciones`, `mobile`, `deck`; evidencia visual | VERIFICADO (local) |
| RF-C05-02 | Ampliaciones Fundamentos / Aplicación / Repaso | `clases/05/ampliaciones.js` (25) desde `scripts/c05/ampliaciones/` con 474 cifras insertadas desde los JSON y aserciones de honestidad (`afirmaciones.mjs`) | `content.test` (≥350 palabras, ≥2 preguntas de repaso, sección de guía válida); build determinista | VERIFICADO (local) |
| RF-C05-03 | Adquisición avanzada (CDC/IoT como profundización) | `#acqSim`: flujo/lote, ventana 5 min + 2 de tolerancia, cuarentena, `hash_lote` | E2E (totales y hashes = `expected.json`); referencia | VERIFICADO (local) |
| RF-C05-04 | Laboratorio de calidad para ML | `#mlQualityLab`: E0–E7, E1r, E3r, I1–I3; matriz, métricas, ±EE, cambios apareados, umbral deslizante; aviso «precalculado» | `experimentos.py --check`; verificaciones B5 (sin fuga); E2E; notebook | VERIFICADO (local) |
| RF-C05-05 | Anomalías: reglas / estadística / Isolation Forest | `#anomalySim` con decisión humana por fila, tres vistas de métricas, ids inestables, códigos de casos límite | Referencia + motor (1e-6); E2E | VERIFICADO (local) |
| RF-C05-06 | Cadena SHA-256 real | `#chainSim`: escalera de 8 escenarios, reencadenar, anclaje (índice, hash), límites declarados; SHA-256 propio (file:// y Pages) | Vectores NIST/`hashlib`; `crypto.subtle` en E2E; escenarios = referencia | VERIFICADO (local) |
| RF-C05-07 | Monitoreo (data/concept drift, calidad, degradación) | `#monitorSim`: PSI/KS con bordes deduplicados, nulos, F1 y lectura B18, indicadores sin etiquetas; W5 sin métricas | Referencia + motor; casos límite PSI/KS; E2E | VERIFICADO (local) |
| RF-C05-08 | Caso integrador de comité | `#caseSim`: cuatro incidencias de las simulaciones, roles, registro de decisiones con hash, criterios sin respuesta calificable | E2E (registro, hash, reinicio) | VERIFICADO (local) |
| RF-C05-09 | Guía PDF con síntesis de cinco clases | `clases/05/guia-repaso.md` (desde `scripts/c05/guia/`), PDF de 54 páginas, `guia-paginas.js` | `verify-guide-code 05` (16 bloques, 0); `test_guide_pdf` (texto esperado de la 05); inspección de todas las páginas | VERIFICADO (local) |
| RF-C05-10 | Notebook de 11 partes | `clases/05/laboratorios/calidad_ml_gobernanza_colab.ipynb` (desde `scripts/c05/guia/build_nb.py`), asserts, SHA-256 del dataset, Colab declarado no verificado | `test_notebooks` (REQUIRE_NOTEBOOKS=1, dos modos); `test_c05_notebook_data` | VERIFICADO (local, Jupyter); Colab no verificado |
| RF-C05-11 | Conceptos, glosario y autoevaluación | 57 conceptos nuevos (ids reutilizados de 01–04), 65 preguntas (55 + 10 integradoras), generador `scripts/c05/preguntas/` | `validate-content`; `content.test`; `search.test`; E2E biblioteca | VERIFICADO (local) |
| RF-C05-12 | Orientación final de la Actividad 2.1 | Diapositivas `actividad-21` y `ruta-actividad` (matriz de mapeo sin respuesta); `recursos/index.html`; paso 9 «Explica», una tecnología; 19 ene. 2027 y 50 % desde `curso.js` | Revisión independiente (citas y alcance); disponible en Estudio | VERIFICADO (local) |
| RF-C05-13 | Repaso global | `repaso.html`, `curso-repaso.js`, `shared/site/repaso.js`; preguntas existentes filtrables por clase y tema; progreso por clase; cuestionario 20–22 ene. 2027, 10 % | `repaso.test` (referencias cruzadas); E2E `repaso.spec` (5), `site.spec` (enlaces 200) | VERIFICADO (local) |
| RF-C05-14 | Integración en el portal | `curso.js` publica la 05 tras verificar; portal, biblioteca, glosario, progreso y repaso la listan | E2E `site.spec`, `library.spec`, `study-progress.spec` | VERIFICADO (local); Pages pendiente |

## Requisitos transversales

| ID | Requisito | Implementación | Prueba | Estado |
|---|---|---|---|---|
| RT-C05-01 | Móvil, color, contraste, teclado | Escala con `clientWidth` conservada; sugerencia de modo Estudio no modal (`academic.js`); diapositiva 22 de la Clase 04 con formas y etiquetas; simulaciones con etiquetas VP/FP/FN/VN y patrones | `mobile.spec`; `transversal.spec` TRV-01–04, TRV-07; E2E de teclado de la 05 | VERIFICADO (local) |
| RT-C05-02 | Indicadores de desplazamiento | `deck.js` (`data-more` según estado real) + `deck.css` | `transversal.spec` TRV-05/06 | VERIFICADO (local) |
| RT-C05-03 | Reproducibilidad | Semilla, generador versionado, referencia independiente, motor separado, `--check`, vectores SHA | Tres `--check`; `c05-motor.test` | VERIFICADO (local) |
| RT-C05-04 | CI | `checks.yml`: cuatro jobs; el de notebooks añade `c05_build_fixture`, `c05_reference`, `experimentos.py --check` y `test_c05_notebook_data` con REQUIRE_NOTEBOOKS=1 | Equivalente local en verde | IMPLEMENTADO (CI remota pendiente de autorización) |
| RT-C05-05 | Documentación | README, CLAUDE.md, AGENTS.md, arquitectura, roadmap, bitácora, compatibilidad; cierre 3C actualizado | Revisión del diff | VERIFICADO (local) |
