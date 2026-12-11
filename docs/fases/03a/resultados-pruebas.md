# Fase 3A · Resultados de pruebas

Regresión final sin ediciones concurrentes, sobre la rama `feat/class-02-transformation-governance` (base `58424e9`).

| Comando | Resultado |
|---|---|
| `node tests/support/validate-content.mjs` | ok (01: 57 conceptos, 24 ampliaciones, 54 preguntas; 02: 26 conceptos, 29 ampliaciones, 45 preguntas) |
| `npm run test:unit` | 5/5 archivos |
| `python -m unittest tests/test_guide_pdf.py tests/test_notebooks.py` | 6/6 (incluye guía de la Clase 02 y ejecución de los notebooks de ambas clases) |
| `npx playwright test` | 139/139 (Chromium; incluye `multiclass.spec.js` y `c02-simulaciones.spec.js`) |

Pruebas añadidas o generalizadas:

- `tests/e2e/multiclass.spec.js`: por cada clase publicada, navegación, ampliaciones (pestañas, contenido, desbordes, enlace a la página de la guía), modo Estudio con autoevaluación, enlaces profundos, guía y laboratorio; entre clases, independencia de progreso y temporizadores, biblioteca filtrada por clase y relaciones entre clases, glosario; apertura con `file://`.
- `tests/e2e/c02-simulaciones.spec.js`: ETL/ELT, laboratorio, consultas, caso de gobernanza y descanso, con cifras calculadas de forma independiente en la prueba.
- `tests/test_guide_pdf.py`: guía de la Clase 02 (mapa sección→página, secciones citadas con página, glifos, PDF publicado = fuente).
- `tests/test_notebooks.py`: ejecuta los notebooks con nbconvert (se omite si faltan pandas/nbconvert).
- Pruebas de la Clase 01 ajustadas a dos clases publicadas sin retirar comprobaciones (portal, biblioteca, glosario, búsqueda, progreso).

Tras cerrar los BAJO (B9, B14, N1) se repitió la regresión con el mismo resultado: validación ok, unitarias 5/5, PDF y notebooks 6/6, E2E 139/139, consola sin errores.

Evidencia visual: `evidencia/` (1280×720, 1366×768, 1920×1080, 390×844); 29 diapositivas, 11 temas de Estudio y 7 páginas por resolución sin desbordes. El 404 de `favicon.ico` inicial quedó resuelto.
