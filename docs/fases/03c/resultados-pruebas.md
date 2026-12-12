# Fase 3C · Resultados de pruebas · Clase 04

Entorno local: Windows 11, Node 22.15.0, Python 3.13.3, pandas 2.3.3, scikit-learn 1.8.0, PyMuPDF, Playwright con Chrome del sistema. Regresión final ejecutada tras las correcciones de la revisión independiente, sin ediciones concurrentes. La verificación remota posterior se registra en «Omisiones y límites».

## Línea base (origin/main `7659947`, antes de cambios)

| Suite | Resultado |
|---|---|
| `validate-content` | ok |
| `npm run test:unit` | 6/6 |
| `c03_reference.py --check` | ok |
| PDF + notebooks | 8/8 |
| `npx playwright test` | 170/170 |

## Regresión final

| Comando | Resultado |
|---|---|
| `node tests/support/validate-content.mjs` | ok (04: 53 conceptos, 27 ampliaciones, 54 preguntas; 01–03 sin cambios) |
| `npm run test:unit` | 7/7 archivos (incluye `c04-motor.test.mjs`) |
| `python tests/support/c03_reference.py --check` | ok |
| `python tests/support/c04_build_fixture.py --check` | ok (dataset y `datos.js` idénticos a los regenerados) |
| `python tests/support/c04_reference.py --check` | ok (`expected.json` idéntico) |
| `python scripts/verify-guide-code.py 03` | 42 bloques, 0 discrepancias |
| `python scripts/verify-guide-code.py 04` | 38 bloques, 0 discrepancias |
| `python -m unittest tests/test_guide_pdf.py tests/test_notebooks.py tests/test_c04_notebook_data.py` | 9/9 OK (97 s; notebooks 01–04 con pandas por defecto y con `future.infer_string`) |
| `npx playwright test` | 224/224 (4,1 min) |

Pruebas nuevas: `tests/e2e/mobile.spec.js` (MOV-01..04), `tests/e2e/editor.spec.js` (EDT-01), `tests/e2e/c04-simulaciones.spec.js`, `tests/unit/c04-motor.test.mjs`, `tests/test_c04_notebook_data.py`. Pruebas ajustadas: `multiclass.spec.js` MC-04 (elige una diapositiva académica: la central de la Clase 04 es administrativa), `site.spec.js` y `search.test.mjs` (04 publicada, 05 planificada), `labs.spec.js` (sin excepciones), `test_guide_pdf.py` (textos esperados de la Clase 04).

## Prueba de regresión del defecto móvil

`mobile.spec.js` con el `deck.js` original: 6 fallos (ancho de página 502–613 px en un viewport de 390 px). Con la corrección: en verde. La evidencia visual confirma `innerWidth` = `scrollWidth` = 390 en presentación, modo Estudio y ampliación de las clases 01–04.

## Evidencia visual

`node scripts/c04/evidencia-visual.mjs` → `docs/fases/03c/evidencia/` (58 capturas). 27 diapositivas × 1280×720, 1366×768 y 1920×1080 con las simulaciones accionadas hasta su estado de mayor contenido: 81 combinaciones, 0 desbordes, 0 errores de consola. Móvil 390×844 con `isMobile` y táctil. Capturas inspeccionadas visualmente (simulaciones, portada, diapositiva 8 tras la corrección H-12, modo Estudio y ampliación en móvil).

## Omisiones y límites

- Ninguna suite se omitió localmente.
- CI remota: en verde en la rama ([ejecución 48884977147](https://github.com/carlos-paezf/Data_Science_Governance/actions/runs/48884977147)) y en main tras la fusión ([ejecución 48885712506](https://github.com/carlos-paezf/Data_Science_Governance/actions/runs/48885712506)), incluido el job `notebooks` con `REQUIRE_NOTEBOOKS=1` y scikit-learn instalado desde el índice.
- pandas 3 real no verificado: solo `future.infer_string` sobre pandas 2.3.3.
