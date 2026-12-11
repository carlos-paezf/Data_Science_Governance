# Fase 3B · Informe de cierre · Clase 03 «Calidad e integridad de datos»

**Veredicto: GO.** La clase está completa y verificada localmente y en GitHub Actions. La CI de la rama publicada ([ejecución 48854354244](https://github.com/carlos-paezf/Data_Science_Governance/actions/runs/48854354244), commit `17ffc7d`) terminó en verde en sus cuatro jobs: contratos y unitarias, generador de guías en Linux, notebooks con ejecución real y Playwright bajo el subdirectorio de Pages. 

**Integración (actualizado en la Fase 3C):** el PR #4 se fusionó en `main` el 11-dic-2026 (commit de fusión `7659947`). En ese commit, «Comprobaciones académicas» ([48857042932](https://github.com/carlos-paezf/Data_Science_Governance/actions/runs/48857042932)) y el despliegue de Pages ([48857040204](https://github.com/carlos-paezf/Data_Science_Governance/actions/runs/48857040204)) terminaron en verde; `clases/03/presentacion.html` y `clases/03/guia-repaso.pdf` responden con HTTP 200 en el sitio publicado.

## Base y rama

- Base `9e3a386` (fusión del PR #3). Rama `feat/class-03-data-quality-integrity`.
- Incluye, sin commit, los ajustes de `4b4ddce` (portada y flechas centradas, cuestionario 20–22 ene., código con estilo de editor en los PDF), que quedaron fuera del PR #3.
- Cierre de la Fase 3A verificado con la API pública de GitHub: CI «Comprobaciones académicas» y despliegue de Pages en verde, sitio con HTTP 200 (`docs/fases/03a/matriz-trazabilidad.md`, `docs/roadmap.md`).

## Entregables

| Pieza | Resultado |
|---|---|
| Presentación | 31 diapositivas (29 + 2 de contingencia), 90 min de presentación |
| Ampliaciones | 31 (28 académicas con Fundamentos, Aplicación y Repaso) |
| Conceptos | 39 nuevos y 21 reutilizados por id |
| Preguntas | 52 formativas, de 8 temas |
| Simulaciones | Dimensiones, Quality Gate, integridad, pipeline de 9 pasos, monitoreo S1–S8, y temporizador de descanso |
| Motor | `calidad-motor.js` = referencia independiente (`c03_reference.py` → `expected.json`) |
| Guía | 62 páginas, 15 secciones, 42 bloques de código ejecutados |
| Notebook | 52 celdas, ejecutado, con asserts |
| Recursos | Página de recursos y orientación de la Actividad 2.1, sin resolverla |
| Portal | Clase 03 publicada; 04 y 05 planificadas |

## Requisitos y gates

- RF-C03-01…12: VERIFICADO localmente. RT-C03-02 y RT-C03-04: VERIFICADO.
- RT-C03-01: VERIFICADO localmente y en GitHub Actions (job «Notebooks de laboratorio» en verde con `REQUIRE_NOTEBOOKS=1`).
- RT-C03-03: verificado con pandas 2.3.3 y con cadenas de pandas 3. pandas 3 real no verificado.
- QG-01 a QG-08 cumplen; QG-05 con una observación (ver riesgos). Detalle en `matriz-trazabilidad.md`.

## Pruebas

Detalle en `resultados-pruebas.md`.

| Comando | Resultado |
|---|---|
| `validate-content` | ok |
| unitarias | 6/6 |
| `c03_reference --check` | ok |
| PDF y notebooks | 8/8 |
| Playwright | 170/170 |

## Revisión independiente

- Primera ronda (`revision-independiente.md`): 0 CRÍTICO, 2 ALTO, 9 MEDIO y 9 BAJO. El revisor recalculó todo con su propio script y las cifras coinciden.
- Correcciones aplicadas con decisiones únicas: política del gate, unidad de excepción, integridad referencial, nombres de pasos, circularidad de la exactitud «después», citas y páginas, límites de las simulaciones y favicon.
- Re-verificación: 17 de 20 cerrados. N-01 (MEDIO) y N-02 se corrigieron y se comprobaron después.
- Abiertos aceptados (BAJO): H-14, H-15 y H-18 parcial.

## Riesgos y pendientes reales

1. **Publicación**: cerrado. PR #4 fusionado y Pages desplegado (ver arriba).
2. **Defecto previo del motor compartido**: con emulación de dispositivo móvil, la presentación y el modo Estudio de las tres clases ensanchan la página (613 y 502 px en lugar de 390). En un teléfono real la página aparecería reducida. No lo introdujo esta fase. Se recomienda una corrección propia en `shared/` con prueba E2E móvil.
3. pandas 3 real y Google Colab no se probaron directamente (`docs/compatibilidad.md`).
4. Los recursos de la Clase 01 no enlazan su presentación; quedó como excepción documentada en `labs.spec.js`.
5. Fuentes no disponibles: no existe «Ruta S2»; el video institucional no se consultó. La fecha de entrega del 19-ene-2027 viene del calendario del curso.
6. El PDF y el mapa de páginas se generan en Windows. En CI, con otras fuentes, la regeneración solo avisa; el mapa versionado se comprueba contra el PDF versionado.

## Commits

1. `fix: centrar portada y flechas, fecha del cuestionario y código con estilo de editor en guías`: los cambios de `4b4ddce`, es decir `shared/presentation/deck.css`, `clases/01/*`, `clases/02/presentacion.html`, `clases/02/guia-*`, `curso.js` (fecha del cuestionario), `scripts/build-guide-pdf.py` y PDFs regenerados.
2. `docs: cerrar la Fase 3A con PR #3, CI y Pages`: `docs/roadmap.md` (sección 3A) y `docs/fases/03a/matriz-trazabilidad.md`.
3. `test: generalizar pruebas de notebooks, guías y laboratorios por clase`: `tests/test_notebooks.py`, `tests/test_guide_pdf.py`, `tests/e2e/labs.spec.js`, `requirements-notebooks.txt` y `docs/compatibilidad.md`.
4. `feat: clase 03 de calidad e integridad de datos`: `clases/03/`, `tests/fixtures/c03/`, `tests/support/c03_reference.py`, `tests/unit/c03-motor.test.mjs`, `tests/e2e/c03-simulaciones.spec.js`, las pruebas de portal, biblioteca y búsqueda derivadas del manifiesto (`site.spec.js`, `library.spec.js`, `search.test.mjs`), el job `notebooks` de `.github/workflows/checks.yml` (usa la referencia de la Clase 03) y `curso.js` (publicación de la 03; la fecha del cuestionario va en el commit 1). Así cada commit queda con sus pruebas en verde.
5. `docs: evidencia y cierre de la Fase 3B`: `docs/fases/03b/`, `README.md`, `docs/bitacora.md` y `docs/roadmap.md` (sección 3B).

El generador de la presentación (`tmp/c03/build-presentacion.mjs`) queda en `tmp/`, ignorado por Git, como en la Clase 02. `.impeccable/` no se incluye.
