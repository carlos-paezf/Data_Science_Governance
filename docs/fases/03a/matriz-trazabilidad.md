# Fase 3A · Matriz de trazabilidad · Clase 02

Base: `58424e9` (origin/main tras el PR #2). Rama: `feat/class-02-transformation-governance`. Estados: PENDIENTE, IMPLEMENTADO, VERIFICADO. VERIFICADO exige prueba ejecutada y evidencia citada; la revisión independiente se registra en `revision-independiente.md`.

## Requisitos funcionales

| ID | Requisito | Implementación | Prueba | Evidencia | Estado |
|---|---|---|---|---|---|
| RF-C02-01 | Presentación interactiva | `clases/02/presentacion.html` (29 diapositivas: 26 de secuencia y 3 de contingencia), motor compartido sin cambios, temporizadores 90 min por clase y por tema | E2E MC-01, MC-03, MC-04, MC-10, MC-20; `content.test` (títulos config = DOM) | `evidencia/*-laboratorio-transformacion.jpg` y demás; revisión de mosaicos en 4 resoluciones sin desbordes (`tmp/c02/visual.mjs`, 0 desbordes en 116 diapositiva×resolución) | VERIFICADO |
| RF-C02-02 | Ampliaciones Fundamentos/Aplicación/Repaso | `clases/02/ampliaciones.js` (29: 26 académicas y 3 administrativas) | `validate-content`; `content.test` (≥350 palabras, aplicación, ≥2 preguntas de repaso, sin párrafos repetidos); E2E MC-02 (pestañas, contenido, desbordes, enlace a página de la guía) | Salidas de código obtenidas ejecutando Pandas 2.3 y SQLite | VERIFICADO |
| RF-C02-03 | Simulación ETL vs ELT | `simulaciones.js` (lote de 6 registros, 5 etapas por carril; ejecutar, pausar, avanzar, retroceder, reiniciar; ELT rotulado como complemento externo) | E2E `c02-simulaciones` (destinos ETL 0 crudos / ELT 6, ejecución, parada al cambiar de diapositiva, reinicio) | `evidencia/*-simulacion-etl-elt.jpg` | VERIFICADO |
| RF-C02-04 | Laboratorio de transformación | `simulaciones.js` (dataset sintético de 10 filas; 8 pasos con código sincronizado, celdas resaltadas, indicadores antes/después y registro de operaciones; sin borrado automático de faltantes) | E2E `c02-simulaciones` (10→9 filas, 4 nulos, tabla final contra cálculo independiente, registro por paso); recálculo independiente del revisor | `evidencia/*-laboratorio-transformacion.jpg`; 10→9 filas, 3/9 abandono | VERIFICADO |
| RF-C02-05 | Consultas | `simulaciones.js` (selección, filtro, orden, agrupación, agregación; Pandas y SQL; entrada, resultado, interpretación; opciones fijas, sin `eval`) | E2E `c02-simulaciones`; recálculo independiente del revisor (23 combinaciones) | `evidencia/*-simulacion-consultas.jpg` | VERIFICADO |
| RF-C02-06 | Caso de gobernanza y roles | `simulaciones.js` (5 situaciones en una IES ficticia; decide/coordina/implementa; Custodian rotulado; RACI ilustrativa con aviso); ampliación `caso-gobernanza` (discusión sobre deserción) | E2E `c02-simulaciones` (referencia, error, Steward y Custodian en «implementa», reinicio); 135 combinaciones verificadas por el revisor | `evidencia/*-caso-gobernanza.jpg` | VERIFICADO |
| RF-C02-07 | Guía de repaso y apoyo PDF | `guia-repaso.md` → `guia-repaso.pdf` (47 páginas, 17 secciones), `guia-paginas.js` | `test_guide_pdf.py` (clase 02: regeneración, mapa sección→página, secciones citadas por ampliaciones y conceptos con página, sin glifos de reemplazo, PDF publicado = fuente) | Inspección de las 47 páginas renderizadas; código en Courier solo con caracteres cp1252 (ADV-08) | VERIFICADO |
| RF-C02-08 | Notebook compatible con Colab | `laboratorios/transformacion_consultas_colab.ipynb` (39 celdas de código; original conservado; carga opcional del CSV real sin cifras inventadas) | `tests/test_notebooks.py` (ejecuta los notebooks de ambas clases con nbconvert; se omite si faltan pandas/nbconvert) | 0 errores | VERIFICADO |
| RF-C02-09 | Biblioteca y glosario | 26 conceptos nuevos; 29 reutilizados por referencia; relaciones entre clases | `content.test` (ids únicos entre clases); E2E MC-11, MC-12, 18a, 19a–b; `search.test` | `evidencia/*-biblioteca-clase02.jpg`, `*-concepto.jpg` | VERIFICADO |
| RF-C02-10 | Preguntas formativas | `preguntas.js` (45; 6 tipos; posiciones 12/11/11/11; correcta más larga 17,8 %) | `content.test` (cobertura por tema, sesgos, tipos); E2E MC-03 | Cifras de código verificadas con Python | VERIFICADO |
| RF-C02-11 | Orientación de la Actividad 1.1 | Diapositiva 24, ampliación `actividad`, guía §24, `recursos/index.html` | Revisión independiente contra Ruta S1 | 40 %, 25/30/25/20, ≥5 consultas, sin resolver la actividad | VERIFICADO |
| RF-C02-12 | Integración en el portal | `curso.js` (02 publicada con sus 6 archivos de datos; 03–05 planificadas) | E2E 01, 01b, MC-10 (progreso y temporizadores independientes), MC-20 (`file://`) | `evidencia/*-portal.jpg`, `*-progreso.jpg` | VERIFICADO |

## Trazabilidad académica (Campus Virtual, solo lectura)

Los documentos institucionales no se copian al repositorio; se citan por documento y página del visor.

| Tema / diapositivas | Fuente y página |
|---|---|
| Conexión (#1–2) | Ruta S1 pp. 2–3; Ruta general pp. 3, 5 |
| Procesamiento y tres ejes (#3–4) | Libro pp. 13, 22–26, 41 |
| ETL y ELT (#5–7) | Libro pp. 60–62, 93, 95 (ETL); pp. 13, 26 (solo etiqueta «ETL/ELT»). ELT: Reis y Housley (2022), complemento externo |
| Limpieza y estandarización (#8–11, #27) | Libro pp. 21–22, 44, 57–59, 62, 66–67, 70, 93–94; Ruta S1 pp. 3, 5 |
| Laboratorio (#13) | Ruta S1 p. 3; Libro pp. 21–22, 66–67 |
| Consultas (#14–16) | Libro pp. 24, 33–34, 37, 65–66, 94, 96; Ruta S1 pp. 3, 5–6 |
| Gobernanza (#17–21, #28–29) | Libro pp. 11, 16, 40–47, 95 |
| Roles (#22–23) | Libro pp. 40–41, 44, 48–51; Ruta S1 pp. 3, 6; Acción formativa 1 pp. 2–3. Custodian y RACI: DAMA-DMBOK2 cap. 3, complemento externo |
| Actividad 1.1, cierre y recursos (#24–26) | Ruta S1 pp. 1–6; Ruta general pp. 5–7, 11–12 |

Documentos inventariados: Ruta general (12 pp.), Ruta S1 (6 pp.), Libro institucional (104 pp.), Acción formativa 1 (4 pp.), Acción formativa 2 (4 pp.), Actividad 2.1 (8 pp.), `2-1.docx` (solo imágenes; sin información nueva). Ningún documento bloqueado. Inconsistencias de la fuente registradas en `plan-academico.md` §10.

## Quality gates

| Gate | Evidencia | Estado |
|---|---|---|
| QG-01 | `shared/` sin cambios; `static.test`; clase 99 monta | CUMPLE |
| QG-02 | `validate-content` ok (01 y 02) | CUMPLE |
| QG-03 | Unitarias, PDF y notebooks | CUMPLE (unitarias 5/5; PDF y notebooks 6/6) |
| QG-04 | E2E completas | CUMPLE (139/139, incluidas 7 de simulaciones de la Clase 02) |
| QG-05 | Evidencia visual en 4 resoluciones | CUMPLE (`evidencia/`; 0 desbordes en 4 resoluciones) |
| QG-06 | Revisión académica | CUMPLE (`revision-independiente.md`: 0 CRÍTICO; ALTO A1 cerrado) |
| QG-07 | Revisión adversarial con re-verificación | CUMPLE (re-verificación §5: A1 y M1–M9 cerrados; abiertos solo BAJO) |
| QG-08 | Matriz, documentación y seguridad | CUMPLE |

## Riesgos residuales

Cerrados tras la re-verificación (commit posterior a `8655a82`):

- B6: ampliación y guía declaran que los cortes de antigüedad son decisión propia y no comparables.
- B9: las páginas declaran un icono vacío (sin 404 de `favicon.ico`); portal, configuración y diapositiva enlazan `recursos/index.html`, que abre bajo `file://` (E2E MC-20).
- B14: `?seccion=` se conserva y sigue a la pestaña activa (E2E MC-04 en ambas clases).
- N1: la prueba de simulaciones comprueba términos clave, no la redacción exacta.

Abiertos (BAJO, aceptados):

- B10: la guía salta de §11 a §13 (la §12 es el descanso).
- B13: indicadores de monitoreo sencillos rozan el tema de la Clase 03; sin umbrales.
- E2E solo en Chromium; notebook probado con pandas 2.3 (aviso para pandas ≥ 3); en CI la prueba de notebooks se omite si faltan pandas/nbconvert.

## Cierre (actualizado en la Fase 3B)

Integrada en `main` mediante el PR #3 (commit de fusión `9e3a386`, 11-dic-2026). GitHub Actions («Comprobaciones académicas», evento push) y «pages build and deployment» de ese commit: completados con éxito (consulta a la API pública de GitHub). `https://carlos-paezf.github.io/Data_Science_Governance/` y la presentación de la Clase 02 responden HTTP 200. El commit `4b4ddce` (ajustes visuales y de PDF) se publicó después de la fusión y quedó fuera del PR #3; se integra en la rama de la Fase 3B.
