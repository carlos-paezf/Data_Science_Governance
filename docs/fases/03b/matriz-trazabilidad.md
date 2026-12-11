# Fase 3B · Matriz de trazabilidad · Clase 03

Base: `9e3a386` (origin/main tras el PR #3). Rama: `feat/class-03-data-quality-integrity`. Estados: PENDIENTE, IMPLEMENTADO, VERIFICADO. VERIFICADO exige prueba ejecutada y evidencia citada. La revisión independiente y su re-verificación están en `revision-independiente.md`; los resultados exactos, en `resultados-pruebas.md`.

Fuente numérica única: `tests/fixtures/c03/dataset.json`. Resultados de referencia: `tests/fixtures/c03/expected.json`, generados por `tests/support/c03_reference.py` (Python puro, `Fraction`/`Decimal`, independiente del motor JS). El revisor recalculó todo con un tercer script propio.

## Requisitos funcionales

| ID | Requisito | Implementación | Prueba | Evidencia | Estado |
|---|---|---|---|---|---|
| RF-C03-01 | Presentación | `clases/03/presentacion.html` (31 diapositivas: 29 de secuencia y 2 de contingencia), generada por `tmp/c03/build-presentacion.mjs`; 90 min de presentación (contenido 80 + pausa 10) y temporizador por tema | E2E MC-01, MC-03, MC-04, MC-10, MC-20; `content.test` (títulos de config = DOM) | `evidencia/` (31 diapositivas × 3 resoluciones, 0 desbordes, 0 errores de consola) | VERIFICADO |
| RF-C03-02 | Ampliaciones Fundamentos / Aplicación / Repaso | `clases/03/ampliaciones.js` (31: 28 académicas y 3 administrativas) | `validate-content`; `content.test`; E2E MC-02; ejecución real de cada bloque de código (revisor: 30 bloques python y SQL coinciden con su salida) | `evidencia/*-ampliacion-exactitud.jpg` | VERIFICADO |
| RF-C03-03 | Laboratorio de dimensiones | `simulaciones.js` `#dimLab` (completitud, consistencia, exactitud; validez y unicidad como profundización; estado por registro; exactitud con confirmados / discrepancias / sin verificar y cobertura aparte) | `c03-simulaciones.spec.js` (4 pruebas, cifras leídas de `expected.json`); `c03-motor.test` | `evidencia/*-laboratorio-dimensiones.jpg` | VERIFICADO |
| RF-C03-04 | Reglas y Quality Gate | `#gateSim` y `C03Quality.gate`/`gateBatch` (aceptado, rechazado, igual al umbral, sin evaluables, regla inválida, falla crítica; 0/0 → sin datos) | `c03-motor.test` (límites, 2/3 frente a 66,7 %, regla crítica sin datos); `c03-simulaciones.spec.js` (6 escenarios, umbrales 150 / −5 / vacío) | `evidencia/*-simulador-quality-gate.jpg` | VERIFICADO |
| RF-C03-05 | Simulación de integridad | `#integritySim` (PK duplicada C07, FK nula F008, huérfana F007, dominio F009, regla de negocio F002; corregir / aislar / rechazar / investigar; evidencia conservada; SQL y pandas) | `c03-simulaciones.spec.js`; recálculo del revisor (7/8 = 87,5 %) | `evidencia/*-simulacion-integridad.jpg` | VERIFICADO |
| RF-C03-06 | Pipeline de validación | `simulaciones-laboratorio.js` `#pipelineSim` (9 pasos, código pandas sincronizado y ejecutado sobre el dataset; antes/después y cuarentena) | `c03-simulaciones.spec.js` (9 pasos, reproducción con reloj, parada al cambiar de diapositiva) | `evidencia/*-pipeline-validacion.jpg` | VERIFICADO |
| RF-C03-07 | Monitoreo histórico e incidencias | `#monitorSim` (S1–S8, tres indicadores con umbral, hipótesis frente a causa confirmada tras «Investigar», Owner / Steward / Custodian, revalidación S7–S8) | `c03-simulaciones.spec.js` (4 pruebas) | `evidencia/*-monitoreo-historico.jpg` | VERIFICADO |
| RF-C03-08 | Guía de repaso y apoyo PDF | `guia-repaso.md` → `guia-repaso.pdf` (62 páginas, 15 secciones), `guia-paginas.js` | `test_guide_pdf.py` (regeneración, mapa = encabezados, mapa versionado = PDF publicado, glifos de código); `verificar.py --check` (42 bloques ejecutados, 0 discrepancias) | Revisión de las páginas renderizadas | VERIFICADO |
| RF-C03-09 | Notebook Colab | `laboratorios/calidad_integridad_colab.ipynb` (52 celdas, ejecutado, asserts con valores de referencia literales, sin archivos externos) | `test_notebooks.py` (pandas 2.3.3 por defecto y con cadenas de pandas 3) | Salidas guardadas en el notebook | VERIFICADO (local y CI) |
| RF-C03-10 | Biblioteca, glosario y preguntas | 39 conceptos nuevos (21 reutilizados por id), 10 temas de Estudio, 52 preguntas formativas | `validate-content`; `content.test` (≥2 preguntas por tema, posición de la respuesta equilibrada); E2E MC-11, MC-12, 18a; revisión de las 52 respuestas | `evidencia/*-biblioteca-clase03.jpg` | VERIFICADO |
| RF-C03-11 | Orientación de la Actividad 2.1 | Diapositivas 26–27, ampliaciones `actividad-21` y `ruta-actividad`, guía §26–27, `recursos/index.html` | Revisión independiente contra la Actividad 2.1 (pp. 2–8) y la Ruta general (pp. 8–9) | Sin resolver la actividad; rúbrica solo informativa; 50 % | VERIFICADO |
| RF-C03-12 | Integración en el portal | `curso.js` (03 publicada con sus 6 archivos de datos; 04 y 05 planificadas) | E2E 01, 01b, 18a, MC-10, MC-20 (`file://`), `labs.spec.js` | `evidencia/*-portal.jpg`, `*-recursos.jpg` | VERIFICADO localmente; visible en Pages solo tras fusión autorizada |

## Requisitos transversales

| ID | Requisito | Implementación | Verificación | Estado |
|---|---|---|---|---|
| RT-C03-01 | CI que ejecuta los notebooks y falla si faltan dependencias | Job `notebooks` en `.github/workflows/checks.yml` (Python 3.13, `requirements-notebooks.txt`, `c03_reference.py --check`, `REQUIRE_NOTEBOOKS=1`) | Local: con una dependencia ausente simulada, `REQUIRE_NOTEBOOKS=1` → 1 fallo, sin la variable → 1 omisión | VERIFICADO: local (fallo simulado sin dependencias) y GitHub Actions ([ejecución 48854354244](https://github.com/carlos-paezf/Data_Science_Governance/actions/runs/48854354244), en verde) |
| RT-C03-02 | Pruebas generalizadas por clase | `test_notebooks.py` y `test_guide_pdf.py` iteran las clases publicadas de `curso.js`; `labs.spec.js` comprueba notebook, recursos y simulaciones de cada clase; portal, biblioteca y progreso derivan las clases del manifiesto | Suites completas en verde (ver `resultados-pruebas.md`) | VERIFICADO |
| RT-C03-03 | Versiones compatibles de pandas | `docs/compatibilidad.md`, `requirements-notebooks.txt`; ejecución doble (por defecto y `future.infer_string`) | `test_notebooks.py` | VERIFICADO para pandas 2.3.3 y cadenas de pandas 3; pandas 3 real NO verificado (requiere instalar dependencias) |
| RT-C03-04 | Mapa de páginas = PDF publicado; caracteres de código | `test_versioned_page_map_matches_published_pdf` (sin regenerar, independiente de las fuentes) y `test_code_block_characters_are_covered_by_code_font` | Prueba de mutación: alterar una página del mapa de la Clase 02 hace fallar la prueba | VERIFICADO |

## Trazabilidad académica (Campus Virtual, solo lectura)

Detalle por documento y página en `plan-academico.md` §1. Resumen por bloque:

| Bloque / diapositivas | Fuente |
|---|---|
| Conexión y calidad frente a integridad (#1–4) | Libro pp. 41, 54–56, 95 (glosario); Ruta general pp. 2–4, 7 |
| Dimensiones (#5–8) | Libro pp. 56–58 (precisión (Accuracy), completitud, consistencia) |
| ISO/IEC 25012 (#9) | Libro p. 56 (mención); resto de características: literatura externa |
| Indicadores, umbrales y gates (#10–14) | Elaboración propia sobre Libro pp. 41, 57; umbrales ilustrativos |
| Integridad y restricciones (#15–18) | Libro pp. 43–44, 58, 95; tipos de integridad y SQL: literatura externa |
| Aseguramiento y pipeline (#20–23) | Libro pp. 58–59 (validación, normalización, estandarización) |
| Monitoreo y roles (#24–25) | Libro pp. 41, 44; Data Custodian: literatura externa (Clase 02) |
| Actividad 2.1 y ruta (#26–27) | Actividad 2.1 pp. 2–8; Ruta general pp. 8–9, 12; Libro 2.5 (pp. 60–71) y 2.6.3 (pp. 83–85) |

Bloqueos: no hay «Ruta S2» en Campus_Virtual; el video institucional no se consultó; `2-1.docx` sin texto. La fecha del 19-ene-2027 procede del calendario del curso, no de los documentos institucionales.

## Quality gates

| Gate | Evidencia | Estado |
|---|---|---|
| QG-01 | `shared/` sin datos de clase (`static.test`); la clase 99 monta; único cambio en `shared/` = portada de `deck.css` (arrastrado de `4b4ddce`) | CUMPLE |
| QG-02 | `validate-content` ok (01, 02, 03) | CUMPLE |
| QG-03 | Unitarias, referencia, PDF y notebooks | CUMPLE (ver `resultados-pruebas.md`) |
| QG-04 | E2E completas | CUMPLE (ver `resultados-pruebas.md`) |
| QG-05 | Evidencia visual en 4 resoluciones | CUMPLE con observación: 93 vistas de diapositiva y 4 páginas por resolución sin desbordes; 390×844 sin desborde con ventana de 390 px. Con emulación de dispositivo móvil, el motor compartido ensancha la página en las tres clases (defecto previo, ver riesgos) |
| QG-06 | Revisión académica | CUMPLE (0 CRÍTICO; ALTO H-01 y H-02 cerrados) |
| QG-07 | Revisión adversarial con re-verificación | CUMPLE (re-verificación: 17 cerrados; N-01 MEDIO corregido y comprobado; abiertos solo BAJO H-14, H-15, H-18 parcial) |
| QG-08 | Matriz, documentación y seguridad | CUMPLE (sin secretos ni datos personales; ver `informe-cierre.md`) |
