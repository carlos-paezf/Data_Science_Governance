# Resultados de pruebas · Fase 2

Ejecución local en Windows 11, Node 22, Python 3, Chrome del sistema (Playwright 1.66), sobre la rama `feat/phase-02-autonomous-learning`. El commit exacto de la regresión final figura en el informe de cierre.

| Suite | Comando | Alcance | Resultado |
|---|---|---|---|
| Contratos de contenido | `node tests/support/validate-content.mjs` | Registro de todas las clases publicadas: temas, diapositivas, 57 conceptos, 24 ampliaciones, 54 preguntas | ok |
| Unitarias | `npm run test:unit` | `content`, `progress`, `search`, `static`, `timer` (contratos, validador negativo, clase sintética, títulos frente al DOM, profundidad de ampliaciones, sesgos de preguntas, progreso, búsqueda, enlaces locales, ausencia de datos de clase en `shared/`, secretos y telemetría) | 5/5 archivos aprobados |
| PDF | `python -m unittest tests/test_guide_pdf.py` | Metadatos e indentación, Clase 01 por configuración con mapa de páginas verificado contra el texto, segunda configuración sintética con fuente portable y dos alias, fallo claro por glifo ausente | 4/4 OK |
| E2E | `npx playwright test` | 118 casos en 6 especificaciones que cubren los 35 puntos de la estrategia y la clase sintética 99; relojes controlados con `page.clock`; cualquier `pageerror` o `console.error` hace fallar la prueba | 118 passed |


## Defectos detectados por las pruebas

| ID | Descripción | Corrección | Verificación |
|---|---|---|---|
| D1 | Al pulsar «Ampliación siguiente/anterior» el foco caía en `<body>` porque se enfocaban botones del render anterior. | `academic.js` enfoca el botón equivalente del render nuevo o su alterno. | E2E `05c` (antes `test.fail()`) aprobada. |
| V1 | En 390 px el pie de la ampliación ocupaba ~40 % de la pantalla. | En ≤760 px el panel entero se desplaza, pestañas fijas y pie al final. | Capturas `evidencia/390x844-*`, E2E de viewport móvil. |
| R1 | Tras Escape el foco volvía a `<body>` si el diálogo se abrió por atajo. | Opción `returnFocus` en la pila de diálogos. | E2E de teclado y foco. |

## Evidencia visual

`docs/fases/02/evidencia/`: 12 estados a 1280×720 (portal, búsqueda, concepto, glosario, presentación, tres pestañas de ampliación, estudio, autoevaluación, temporizadores, progreso) y estados representativos a 1366×768, 1920×1080 y 390×844; `pdf-guia-paginas.jpg` con portada, índice y páginas interiores del PDF. Un detector de desbordes horizontales recorrió los 48 estados: el único aviso es el carrusel horizontal intencional de temas del modo Estudio en móvil (`overflow-x: auto`). La regresión visual por píxeles de las 24 diapositivas frente a la base solo mostró diferencias en HUD de temporizadores y barra de navegación.

## Límites

- CI (`.github/workflows/checks.yml`): tras el push autorizado, la ejecución sobre `a96136b` (eventos push y pull_request del PR #2) terminó en verde en los tres trabajos; el despliegue de Pages tras la fusión (`58424e9`) también.
- Las pruebas E2E corren en Chromium/Chrome; no se probaron Firefox ni Safari.
- La comparación byte a byte del PDF publicado solo aplica cuando las fuentes base coinciden con las de la generación.
