# Fase 3B · Resultados de pruebas

Regresión final local, sin ediciones concurrentes de código, rama `feat/class-03-data-quality-integrity` (base `9e3a386`), 11-dic-2026. Entorno: Windows 11, Node 22.15.0, Python 3.13.3, pandas 2.3.3, Chrome del sistema.

| Comando | Resultado |
|---|---|
| `node tests/support/validate-content.mjs` | ok (01: 57 conceptos, 24 ampliaciones, 54 preguntas; 02: 26, 29, 45; 03: 39, 31, 52) |
| `npm run test:unit` | 6/6 archivos (nuevo: `c03-motor.test.mjs`) |
| `python tests/support/c03_reference.py --check` | ok: `expected.json` coincide con la referencia |
| `python -m unittest tests/test_guide_pdf.py tests/test_notebooks.py` | 8/8 OK (guías de las tres clases; tres notebooks, cada uno con pandas por defecto y con cadenas de pandas 3) |
| `npx playwright test` | 170/170 (Chromium/Chrome; incluye `c03-simulaciones.spec.js` 16 y `labs.spec.js` 10) |

CI remota: [ejecución 48854354244](https://github.com/carlos-paezf/Data_Science_Governance/actions/runs/48854354244) sobre `17ffc7d` (push de la rama), completada con éxito. Jobs: «Contratos y pruebas unitarias», «Generador de guías (portabilidad Linux)», «Notebooks de laboratorio (ejecución real)» y «Navegador (Playwright, subdirectorio de GitHub Pages)», todos `success`.

## Pruebas añadidas o generalizadas

- `tests/unit/c03-motor.test.mjs`: el motor embebe exactamente el dataset canónico y reproduce `expected.json` (antes, después, cuarentena, integridad, monitoreo); 0/0 → sin datos; reglas inválidas (umbral fuera de rango, `NaN`, texto, conformes > evaluados, evaluados no enteros); igualdad al umbral; 2/3 frente a 66,7 % (falla aunque se muestre 66,7 %); regla crítica con promedio alto y regla crítica sin datos; exactitud sin referencia ≠ incorrecta.
- `tests/support/c03_reference.py`: referencia independiente en Python puro (`Fraction`, redondeo half-up) que genera y comprueba `expected.json`.
- `tests/e2e/c03-simulaciones.spec.js` (16): dimensiones, Quality Gate (6 escenarios y umbrales inválidos), integridad, pipeline (9 pasos, reproducción con reloj controlado, parada al cambiar de diapositiva), monitoreo (hipótesis antes de investigar, causa confirmada después), descanso anunciado en aria-live, consola y desbordes. Los valores esperados se leen de `expected.json`.
- `tests/e2e/labs.spec.js` (10, RT-C03-02): por cada clase publicada, notebook nbformat 4 accesible, recursos con enlaces válidos y simulaciones con contenido sin errores. Excepción documentada: los recursos de la Clase 01 no enlazan la presentación.
- `tests/test_notebooks.py` (RT-C03-01/03): notebooks declarados por cada clase publicada; doble ejecución; `REQUIRE_NOTEBOOKS=1` convierte la ausencia de dependencias en fallo (comprobado simulando la ausencia de `nbconvert`: 1 fallo con la variable, 1 omisión sin ella).
- `tests/test_guide_pdf.py` (RT-C03-04): regeneración por clase publicada con mapa = encabezados en orden; mapa versionado = PDF publicado sin regenerar (prueba de mutación: alterar una página del mapa de la Clase 02 la hace fallar); caracteres de código cubiertos por la fuente monoespaciada y presentes en el PDF.
- Portal (01, 01b), biblioteca (18a) y búsqueda: las clases esperadas se derivan del manifiesto en lugar de estar escritas a mano.
- `.github/workflows/checks.yml`: job `notebooks` (Python 3.13, `requirements-notebooks.txt`, `c03_reference.py --check`, `REQUIRE_NOTEBOOKS=1`).

## Verificaciones de contenido

- Guía: `tmp/c03/agente-guia/verificar.py --check` ejecuta los 42 bloques (35 python, 7 sql) en un intérprete y compara cada salida con su bloque `text`: 0 discrepancias; contraste con `dataset.json` y `expected.json`: OK.
- Ampliaciones: cada bloque de código se ejecutó con Python 3.13, pandas 2.3 y SQLite; el revisor lo repitió de forma independiente.
- Revisión independiente: recálculo con un script propio, coincidencia total; 52 respuestas revisadas.

## Evidencia visual

`evidencia/` (45 capturas). Script: `tmp/c03/opus/visual.mjs`.

- 31 diapositivas × 1280×720, 1366×768 y 1920×1080 = 93 vistas, con el pipeline en el paso 6, la integridad ejecutada y el monitoreo en S6: 0 elementos fuera de la diapositiva, 0 errores de consola.
- Ampliación (Aplicación), portal, biblioteca filtrada y recursos en las tres resoluciones; 10 temas de Estudio, portal, recursos y presentación a 390×844: sin scroll horizontal.
- Observación: con emulación de dispositivo móvil (`isMobile`), la presentación y el modo Estudio de las tres clases ensanchan el documento (613 y 502 px). El origen está en el motor compartido (`#stage` de 1280 px centrado con `left:50%` y otro elemento del modo Estudio) y existe desde la Fase 2. No se corrigió en esta fase.
