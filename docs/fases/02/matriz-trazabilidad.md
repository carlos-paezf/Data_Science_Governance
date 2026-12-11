# Fase 2 · Matriz de trazabilidad

Base: `82e150c` (origin/main). Estados: PENDIENTE, EN DESARROLLO, IMPLEMENTADO, VERIFICADO, BLOQUEADO, DIFERIDO CON AUTORIZACIÓN. IMPLEMENTADO no equivale a VERIFICADO: VERIFICADO exige prueba ejecutada y evidencia citada. El estado inicial corresponde a la auditoría del trabajo heredado (parches `v3*.js`, `expansions*.js`, 16 preguntas, rutas de fuentes de Windows, números de página codificados).

| ID | Requisito | Prioridad | Criterios | Estado inicial | Implementación | Prueba | Evidencia | Estado final |
|---|---|---|---|---|---|---|---|---|
| RF-201 | Motor académico reutilizable | P0 | Clase 01 y clase sintética montan con el mismo motor; `shared/` sin datos de clase; simulaciones conservadas | EN DESARROLLO | `shared/presentation/deck.js`, `blocks.js`, `academic.js`; `clases/01/simulaciones.js`; `tests/fixtures/clase-99/` | `static.test` (sin datos de clase en `shared/`), `content.test` (sintética válida), E2E 14, 99* (clase sintética), 10–11 (simulaciones) | `resultados-pruebas.md`; regresión visual de 24 diapositivas | VERIFICADO |
| RF-202 | Modelo académico común | P0 | Un concepto se define una vez y lo usan ampliaciones, Estudio, biblioteca y glosario; referencias válidas | EN DESARROLLO | `shared/course/registry.js`; `clases/01/conocimiento.js` (57 conceptos); `docs/fases/02/contratos.md` | `validate-content`; `content.test` (ids únicos, conceptos requeridos, relaciones); E2E 18–19, 23 | Salida de `validate-content` | VERIFICADO |
| RF-203 | Ampliaciones completas y profundas | P0 | 24 ampliaciones específicas; académicas con Fundamentos, Aplicación y Repaso; Batch/Streaming detallada | EN DESARROLLO | `clases/01/ampliaciones.js` | `content.test` (≥350 palabras, aplicación, ≥2 preguntas de repaso, sin párrafos repetidos); revisión académica | `revision-academica.md` (0 CRÍTICO; ALTO corregidos, §7) | VERIFICADO |
| RF-204 | Calidad visual y accesibilidad de ampliaciones | P0 | Cabecera, pestañas ARIA, pie, teclado, trampa y retorno de foco, sin desbordes en 4 resoluciones | EN DESARROLLO | `academic.js`, `academic.css`, pila de diálogos en `deck.js` | E2E 03–05, 08–09, 34 (pestañas, teclado, foco, móvil) | `evidencia/*ampliacion*`; defectos D1, V1, R1 corregidos | VERIFICADO |
| RF-205 | Biblioteca académica | P0 | Navegación por clase, tema, categoría y concepto; ficha con relaciones y contexto; ≥22 conceptos exigidos | EN DESARROLLO | `shared/library/library.js`, `biblioteca/index.html` | E2E 18, 21, 23; `content.test` (conceptos requeridos) | `evidencia/1280x720-busqueda.jpg`, `-concepto.jpg` | VERIFICADO |
| RF-206 | Glosario interactivo | P1 | Mismo catálogo; A–Z; filtro ES/EN/alias; `?termino=` | EN DESARROLLO | `mountGlossary` en `library.js`, `biblioteca/glosario.html` | E2E 19, 23 | `evidencia/1280x720-glosario.jpg` | VERIFICADO |
| RF-207 | Buscador académico | P0 | Mayúsculas, tildes, equivalencias ES-EN, filtros combinados, vacíos y limpiar | EN DESARROLLO | `shared/library/search.js` | `search.test`; E2E 20–22 | `resultados-pruebas.md` | VERIFICADO |
| RF-208 | Progreso local | P0 | Visita, estudiado y resultado distintos; persistencia; aislamiento por clase; reinicio con alcance; almacenamiento corrupto o no disponible | EN DESARROLLO | `shared/progress/progress.js`, `progreso.html`, `shared/site/progress-page.js` | `progress.test`; E2E 26–29 | `evidencia/1280x720-progreso.jpg` | VERIFICADO |
| RF-209 | Autoevaluación formativa | P0 | ≥2 preguntas por bloque sustantivo con id, tema, dificultad, enunciado, opciones, respuesta, justificación, retroalimentación y concepto | EN DESARROLLO (16) | `clases/01/preguntas.js` (54), `shared/quiz/quiz.js` | `content.test` (cobertura, sesgo de posición y longitud, tipos); E2E 24–25 | `revision-academica.md` | VERIFICADO |
| RF-210 | Generador PDF portable | P0 | Cualquier clase por configuración; metadatos; alias; sin rutas solo-Windows; segunda configuración; inspección visual | EN DESARROLLO | `scripts/build-guide-pdf.py`, `clases/01/guia.config.json`, `guia-paginas.js` generado | `tests/test_guide_pdf.py` (4); E2E 30, 32 | `evidencia/pdf-guia-paginas.jpg`; PDF de 36 páginas | VERIFICADO |
| RF-211 | Portal integrado | P0 | Accesos reales de Clase 01; clases 02–05 planificadas sin enlaces; progreso real | EN DESARROLLO | `index.html`, `shared/site/portal.js`, `curso.js` | E2E 01, 31, 33; `static.test` (enlaces locales existen) | `evidencia/*portal.jpg` | VERIFICADO |
| RF-212 | Enlaces profundos | P1 | Diapositiva, ampliación, modo y tema, concepto, búsqueda con filtros, término; recarga; ids desconocidos | EN DESARROLLO | `academic.js` (sincronía de URL), `library.js` | E2E 07, 21, 23 | `contratos.md` (tabla de URL) | VERIFICADO |

Requisito transversal de `AGENTS.md`: cronómetros por clase y tema con `AcademicTimer` (presupuesto 80 min de contenido + 10 de pausa, DA-09), cubiertos por `timer.test` y E2E 12–17 con relojes controlados.

## Quality gates

| Gate | Condición | Evidencia | Estado |
|---|---|---|---|
| QG-01 | Arquitectura reutilizable | RF-201; `static.test` | CUMPLE |
| QG-02 | Contratos válidos | `validate-content` ok | CUMPLE |
| QG-03 | Unitarias y PDF | 5/5 y 4/4 | CUMPLE |
| QG-04 | E2E | 118/118 | CUMPLE |
| QG-05 | Evidencia visual | `evidencia/` en 4 resoluciones | CUMPLE |
| QG-06 | Revisión académica sin CRÍTICO/ALTO abiertos | `revision-academica.md` §7 | CUMPLE |
| QG-07 | Revisión adversarial sin CRÍTICO/ALTO abiertos | `revision-adversarial.md` (0 CRÍTICO, 0 ALTO; 3 MEDIO corregidos y re-verificados) | CUMPLE |
| QG-08 | Documentación, matriz y seguridad | README, `CLAUDE.md`, `docs/`, `static.test` (secretos y telemetría) | CUMPLE |

## Documentos históricos

`revision-independiente.md` y `revision-preguntas.md` describen la iteración anterior (Codex, 16 preguntas, parches `v3`) y se conservan solo como antecedente; sus hallazgos quedaron sustituidos por esta matriz.

## Riesgos residuales aceptados (BAJO)

- ADV-06: tres ampliaciones administrativas (ruta, descanso, recursos) no tienen todas las pestañas; es intencional y validado por el contrato `kind: administrative`.
- ADV-07: en CI Linux la prueba PDF no compara con el PDF publicado (fuentes distintas); la coherencia de `guia-paginas.js` se verificó manualmente.
- ADV-08: no se comprueba cobertura de glifos de la fuente monoespaciada del PDF.
- ADV-09: sin prueba automática bajo `file://` (verificado a mano); `tests/fixtures/` se publicaría en Pages si se despliega la raíz.
- Observación de re-verificación: si faltan `temas.js`, `conocimiento.js`, `preguntas.js` o `guia-paginas.js`, la presentación se degrada sin aviso (no pasa por el cargador).
- ACA-23, ACA-28 y parte de ACA-14: comprobación adicional en el validador, reestructuración editorial de ampliaciones densas y referencias externas en tres ampliaciones.
- E2E solo en Chromium. (CI ejecutado en GitHub en verde sobre `a96136b` tras el push autorizado; PR #2 fusionado como `58424e9`.)
