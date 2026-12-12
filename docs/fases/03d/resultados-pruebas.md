# Fase 3D · Resultados de pruebas · Clase 05

Base: `32c6619` (main tras el PR #5). Rama: `feat/class-05-advanced-governance-ai`. Entorno local: Windows 11, Node 22.15, Python 3.13.3, Chrome del sistema (Playwright), pandas 2.3.3, numpy 2.4.4, scikit-learn 1.8.0, scipy 1.17.1. Regresión final ejecutada sin ediciones concurrentes después de corregir los hallazgos de la revisión independiente (salida bruta conservada fuera del repositorio).

## Línea base (antes de la fase, sobre `32c6619`)

validate-content ok · unitarias 7/7 · `--check` de c03/c04 ok · verify-guide-code 03: 42 bloques, 0 discrepancias; 04: 38 bloques, 0 · Python 9/9 · E2E 224/224.

## Regresión final

| Suite | Comando | Resultado |
|---|---|---|
| Contratos de contenido | `node tests/support/validate-content.mjs` | ok. 01: 57/24/54 · 02: 26/29/45 · 03: 39/31/52 · 04: 53/27/54 · 05: 57 conceptos, 25 ampliaciones, 65 preguntas |
| Unitarias | `npm run test:unit` | 9/9 archivos (nuevos: `c05-motor.test.mjs`, `repaso.test.mjs`; `content.test` incluye ya la 05) |
| Fixture Clase 05 | `python tests/support/c05_build_fixture.py --check` | OK, byte a byte (`dataset.json`, `datos.js`) |
| Referencia Clase 05 | `python tests/support/c05_reference.py --check` | OK, byte a byte (`expected.json`) |
| Experimentos sklearn | `python scripts/c05/experimentos.py --check` | OK (predicciones exactas; probabilidades ±1e-5) |
| Clases 03 y 04 | `c03_reference.py`, `c04_build_fixture.py`, `c04_reference.py --check` | código de salida 0 en los tres |
| Código de las guías | `python scripts/verify-guide-code.py 03 / 04 / 05` | 42 / 38 / 16 bloques, 0 discrepancias |
| PDF y notebooks | `REQUIRE_NOTEBOOKS=1 python -m unittest tests/test_guide_pdf.py tests/test_notebooks.py tests/test_c04_notebook_data.py tests/test_c05_notebook_data.py` | 13 pruebas OK (los notebooks de las cinco clases se ejecutan también con `future.infer_string`) |
| Navegador | `npx playwright test` | **281/281** (nuevas: `c05-simulaciones.spec.js`, `repaso.spec.js`, `transversal.spec.js`) |
| Evidencia visual | `node scripts/c05/evidencia-visual.mjs` | 75 diapositivas×vista sin desborde; 390×844 sin scroll horizontal en las cinco clases y el repaso; 0 errores de consola |

## Comprobaciones específicas de la Clase 05

- Motor JS frente a `expected.json`: comparación completa con tolerancia 1e-6, 0 discrepancias (excluidas `_meta`, `ml.verificaciones` y `ml.identidades`, que solo puede calcular la referencia porque exigen los coeficientes del modelo).
- SHA-256 propio: vectores NIST y de relleno (55, 56, 63, 64, 65, 119, 120 y 1000 bytes, acentos que cruzan un bloque, millón de «a» en ~5 ms) y comparación con `crypto.subtle.digest` en el navegador (18 vectores).
- Verificaciones de ausencia de fuga (referencia, B5): en los 13 experimentos la mediana de imputación y el escalador provienen solo del entrenamiento; recomputación de probabilidades desde los coeficientes con diferencia máxima 5,0e-7; E4r y E6r idénticos a E0 fila a fila.
- Escalera del atacante: los 8 escenarios producen el diagnóstico de diseño; reencadenar y truncar la cola solo los detecta el anclaje.
- Notebook: reproduce E0, E3, E5 y E7 con las cifras de `expected.json` y el AUC de I2 a 4 decimales (0,5733); con precisión completa 0,5867 (diferencia explicada por empates de probabilidades saturadas, declarada en guía y ampliación).

## No verificado

- Google Colab (solo Jupyter local; el notebook lo declara).
- pandas 3.x real (solo `future.infer_string`).
- CI remota y GitHub Pages: requieren commit, push y PR autorizados.
- Lector de pantalla real (solo árbol de accesibilidad y teclado en Playwright).
