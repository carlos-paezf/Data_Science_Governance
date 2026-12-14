# Bitácora

## Fase 1

Se preservaron las 24 diapositivas y simulaciones de Clase 01. Se añadieron temporizadores persistentes por presentación y tema, modo Estudio, autoevaluación, notebook sintético, biblioteca de recursos y documentación de plataforma. La fuente docente se convirtió en Guía de repaso y apoyo pública, con PDF reproducible y alias de compatibilidad.

## Fase 2

- Se recuperó el trabajo previo sin confirmar y se sustituyeron los parches encadenados por un motor por capas (`deck`, `blocks`, `academic`) y un registro de clases con contratos validados.
- La Clase 01 se separó en datos (`config`, `temas`, `conocimiento`, `ampliaciones`, `preguntas`) y simulaciones propias; `shared/` quedó sin contenido de clase y una clase sintética demuestra la reutilización.
- Se reescribieron las 24 ampliaciones (Fundamentos, Aplicación, Repaso), 57 conceptos y 54 preguntas (cifras finales tras la revisión académica) con justificación y retroalimentación por opción.
- Biblioteca, glosario y búsqueda comparten el mismo índice local; el progreso distingue visita, estudio y resultado de autoevaluación.
- El generador PDF se volvió portable y basado en configuración, con mapa sección→página generado.
- Se añadieron pruebas unitarias, de contrato, estáticas, de PDF y E2E con Playwright, y CI en GitHub Actions; la ejecución de CI del commit `a96136b` (push y pull request) y el despliegue tras la fusión del PR #2 terminaron en verde.

## Fase 3A · Clase 02

- Se inventarió Campus Virtual (solo lectura) y se trazó cada tema a documento y página (`docs/fases/03a/plan-academico.md`, `matriz-trazabilidad.md`). ELT, Data Custodian, RACI e imputación se rotulan como complemento de literatura externa: la fuente institucional solo define ETL, Data Owner y Data Steward.
- La Clase 02 se construyó solo con datos de clase (`clases/02/`) sobre el motor compartido, sin modificar `shared/`: 29 diapositivas, 29 ampliaciones, 26 conceptos nuevos que reutilizan 29 de la Clase 01 por referencia, 45 preguntas, guía PDF de 47 páginas y notebook ejecutado.
- Presentación, ampliaciones, conceptos, preguntas, guía y notebook comparten un dataset sintético de 10 filas y una limpieza de referencia; las cifras se obtienen ejecutando el código (10→9 filas, abandono 3/9).
- Las pruebas se generalizaron a todas las clases publicadas (`tests/e2e/multiclass.spec.js`, mapa de páginas de la guía de la Clase 02, ejecución de notebooks) sin eliminar las comprobaciones de la Clase 01; se añadió una prueba con `file://`.
- Se corrigieron inconsistencias de cierre de la Fase 2 (estado del roadmap, cifras finales y referencia de CI).
- Defectos del motor corregidos en su módulo dueño, con regresión en ambas clases: `academic.js` leía `?seccion=` al abrir una ampliación, pero `syncUrl` lo eliminaba de la URL y no seguía la pestaña activa (causa raíz: el estado de la pestaña no se guardaba); `portal.js` enlazaba `recursos/`, que bajo `file://` no resuelve `index.html`. Las páginas declaran un icono vacío para evitar el 404 de `favicon.ico`.

## Fase 3B · Clase 03

- Se cerró documentalmente la Fase 3A: PR #3 fusionado (`9e3a386`), CI y despliegue de Pages en verde, sitio publicado con respuesta 200. Los ajustes del commit `4b4ddce` (posteriores a la fusión) se incorporan a esta rama.
- Se trazaron las fuentes de Campus Virtual con página (`docs/fases/03b/plan-academico.md`). El libro llama «precisión (Accuracy)» a la exactitud; la clase lo explica y separa *Precision*. Validez, unicidad, oportunidad, tipos de integridad y el resto de ISO/IEC 25012 se rotulan como literatura externa; los umbrales son ilustrativos.
- Un dataset sintético único (`tests/fixtures/c03/dataset.json`) alimenta presentación, simulaciones, ampliaciones, preguntas, guía y notebook. Una referencia en Python puro genera `expected.json`; el motor JS de las simulaciones (`calidad-motor.js`) se prueba contra ella y el revisor recalculó todo con un tercer script.
- Decisiones de criterio unificadas tras la revisión: política única del Quality Gate (crítica incumplida → bloqueo; solo no críticas → FAIL con posible excepción documentada del Data Owner), excepción = incumplimiento (fila, columna, regla), integridad referencial como regla aparte de facturas, nombres únicos de los 9 pasos del pipeline.
- Correcciones transversales: job de CI para notebooks que falla sin dependencias, notebooks ejecutados también con cadenas de pandas 3, mapa de páginas comprobado contra el PDF publicado, glifos de código, pruebas de portal, biblioteca y búsqueda derivadas del manifiesto.
- Se detectó un defecto previo del motor compartido: con emulación de dispositivo móvil, la presentación y el modo Estudio ensanchan la página (613 y 502 px a 390 px) en todas las clases; queda registrado como riesgo para una corrección propia en `shared/`.


## Fase 3C · Clase 04

- Se cerró documentalmente la Fase 3B: PR #4 fusionado (`7659947`), CI «Comprobaciones académicas» y despliegue de Pages en verde, presentación y guía de la Clase 03 con respuesta 200.
- Fuentes trazadas con página en `docs/fases/03c/plan-academico.md` (Libro 2.5, pp. 60–70, y pp. 34–39; Actividad 2.1, pasos 6–8, p. 4; rúbrica en la ruta general, pp. 8–11). Lakehouse y el modelado dimensional detallado se rotulan como profundización; Right/Cross Join, cardinalidad, semántica de nulos y las políticas de K-Means y del árbol, como elaboración didáctica.
- Reproducibilidad: dataset sintético generado con semilla (`tests/support/c04_build_fixture.py`, con copia para el navegador en `clases/04/datos.js`), especificación de cálculos (`docs/fases/03c/especificacion-calculos.md`), referencia en Python puro con aritmética exacta (`c04_reference.py` → `expected.json`) y motor JS (`integracion-motor.js`) escritos por agentes distintos sin ver el código del otro. La única diferencia numérica fue un empate exacto de K-Means que la coma flotante rompía; el motor trata ahora distancias a menos de 1e-12 como empate. El árbol coincide con `DecisionTreeClassifier(max_depth=2)`.
- Defecto móvil del motor compartido corregido en su causa: `deck.js` calculaba la escala con `innerWidth`, que en un navegador móvil es el viewport de diseño y crece con el contenido desbordado del escenario de 1280 px; se usa el bloque contenedor inicial (`clientWidth`/`clientHeight`). `tests/e2e/mobile.spec.js` (emulación con `isMobile` y táctil) falla con el código anterior y pasa con el nuevo en todas las clases: presentación, modo Estudio y cada ampliación.
- Contraste de los números de línea del editor (`#9aa4b0`): de 3,77:1 a 7,49:1 sobre el fondo y 5,51:1 sobre la línea resaltada (`tests/e2e/editor.spec.js`). La página de recursos de la Clase 01 enlaza ya la presentación y se retiró la excepción de la prueba.
- Generadores versionados: presentación (`scripts/c04/build-presentacion.mjs`), ampliaciones con fragmentos ejecutados (`scripts/c04/ampliaciones/`) y verificador del código de las guías (`scripts/verify-guide-code.py`). scikit-learn 1.8.0 (ya instalado localmente) se fija en `requirements-notebooks.txt` con sus dependencias.
- Revisión independiente adversarial (Sonnet, recálculo propio: 2 175 comparaciones coincidentes con `expected.json`): 0 CRÍTICO, 0 ALTO, 4 MEDIO, 12 BAJO. Corregidos los cuatro MEDIO (desempate de K-Means con tolerancia en el código de la guía, atribución del correo de T07, «una técnica de clustering o de clasificación supervisada» en el paso 8, cita de la fuga de información) y nueve BAJO; los demás quedan como riesgo bajo documentado. Nueva prueba `tests/test_c04_notebook_data.py` (tablas del notebook = `dataset.json`).
- Integración: seis commits en la rama (CI en verde en sus cuatro jobs, ejecución 48884977147), PR #5 fusionado en `32c6619`; CI de main en verde (48885712506) y Pages desplegado (48885710466). El job de notebooks verificó en remoto scikit-learn 1.8.0 y sus dependencias fijadas; RT-C04-04 pasa a VERIFICADO.

## Fase 3D · Clase 05 (gobernanza avanzada e IA)

- Planificación conjunta con revisión crítica previa a generar datos (`docs/fases/03d/revision-planificacion.md`): la especificación inicial daba prevalencia 17 %, experimentos sin efecto observable, un hash de bloque ambiguo con «|» y un escenario de la cadena indistinguible; se corrigió antes de escribir el generador (§8 de la especificación).
- Datos con biblioteca estándar (semilla 20270118); experimentos con scikit-learn precalculados y declarados; referencia independiente en Python puro (verificaciones de ausencia de fuga); motor JS con SHA-256 propio, comparado sin discrepancias con la referencia.
- Lecturas honestas impuestas por el generador del contenido: E1 sin efecto, E1r no mejora, E3/E5/I2 con daño que la accuracy no revela, I3 con F1 que sube, E7 como fuga, W3 sin degradación por F1 pero con caída de precisión y AUC, W4 concept drift invisible sin etiquetas.
- Transversales: indicador de contenido desplazable y sugerencia de modo Estudio en pantallas pequeñas (`shared/presentation/`); diapositiva 22 de la Clase 04 con formas. Repaso global de la asignatura (`repaso.html`).
- Revisión independiente: 0 CRÍTICO, 0 ALTO, 1 MEDIO, 5 BAJO; corregidos el MEDIO y tres BAJO y re-verificados. Regresión final: unitarias 9/9, Python 13/13, E2E 281/281.

## Fase 4 · Estabilización, rendimiento y consolidación

- P0: reproducibilidad de la referencia de la Clase 05 entre Windows y Linux (exp/ln en `decimal`, contrato de 0 ULP) y desbordamiento móvil de código y opciones de autoevaluación (`break-spaces`, `minmax(0,1fr)`), reproducido en el contenedor Linux de Playwright antes de corregirlo.
- Línea base de rendimiento instrumentada (`scripts/performance/`) antes de optimizar; resultados en `docs/fases/04/performance-results.md`, incluidos los desfavorables (navegación con CPU ×4 en la Clase 04, duración total del repaso «Todas»).
- Carga selectiva por página, cargador concurrente y deduplicado, ciclo de vida de simulaciones, temporizadores sin refresco en reposo, observadores compartidos, búsqueda sin antirrebote fijo con resultados por páginas, repaso por lotes, PDF reproducibles, CI con caché, concurrencia y 4 workers, sitio publicado sin herramientas ni evidencias.
- Auditoría académica: equilibrio de longitud de opciones en los cinco bancos con umbrales en las pruebas; la revisión adversarial detectó seis opciones con pérdida de matiz, corregidas. Sin fuga de memoria reproducible (no se declara corregida ninguna).
- Revisión adversarial: 0 CRÍTICO, 0 ALTO, 4 MEDIO, 9 BAJO; corregidos M1, M2, M4, B1–B4 y B9; M3 (calidad de los distractores alargados) queda para revisión académica humana.
- Integración: 12 commits por bloque en la rama y PR #7 hacia `main`; CI remota en verde en sus 4 jobs (ejecución 49017566701, E2E 332 passed en 3,3 min, `c05_reference --check` byte a byte en Linux). PR #7 fusionado en `main` (`51228a1`, 13-dic-2026); CI de `main` en verde (49120840595, 332 passed) y Pages desplegado (49120838902): material académico 200, `docs/`, `tests/` y `scripts/` 404. GO global.


## Fase 4B · Release Candidate (integrada, PR #9 → `ae2c652`)

- Producción verificada con un smoke test reproducible y URL base configurable (`scripts/smoke/pages-smoke.mjs`): 330/330 sobre `51228a1`, con control negativo de las exclusiones. OPT-13 pasa a VERIFICADO. Excluir rutas del despliegue no las hace privadas.
- Ensayo técnico de la Clase 01 (`scripts/smoke/rehearsal.mjs`). Detectó D-01: el descanso de la Clase 01 no anunciaba su fin con `aria-live`. Corregido y cubierto por TRV-08 en las cinco clases. El re-ensayo dio 16/16 en `file://`, servidor local y `python -m http.server`. `?precargar=todas` no tiene efectos secundarios, así que no se añade un control de interfaz.
- Navegación: el perfilado CDP atribuye la latencia de la primera visita al *shaping* de texto en el primer layout, no a script ni al tamaño del DOM. El precalentado ocioso de la diapositiva siguiente baja C04 con CPU×4 de 165–167 a 79–88 ms. C05 sigue en 136–156 ms por su diapositiva 3, visitada 80 ms después de la primera pulsación. Coste documentado: con CPU×4 y navegación rápida sube la latencia de activación. Se descartaron, con medición, el precalentado de fuentes, `overflow-wrap`, el *shaping* fuera de contexto y la cadena de 2–3 diapositivas.
- Biblioteca: ~4 s en producción con CPU×4. El índice compacto (−41 % en bytes con gzip) queda propuesto y no se implementa antes de clase.
- Notebooks: 13/13 desde kernel limpio con `REQUIRE_NOTEBOOKS=1`. Colab y pandas 3 siguen pendientes.
- Contenido: RC-07 corrigió 15 opciones de autoevaluación sin tocar ids, respuestas, enunciados ni conceptos. RC-08 corrigió 6 hallazgos MEDIO de coherencia: fechas con salvedad, Custodian rotulado, Owner y Steward, «Precision», y restricciones y criterio no respaldados por las actividades. Son revisiones de agente: el VoBo humano está pendiente.
- Accesibilidad: auditoría de contraste automática (`scripts/smoke/contrast-audit.mjs`, 151 vistas). Se corrigió la leyenda rayada de la Clase 05. El lector de pantalla está pendiente y no se declara conformidad WCAG.
- Roadmap reorganizado en seis etapas. Documentados la propuesta de protección de `main`, que sigue sin protección, y el procedimiento de recuperación. Notas de versión propuestas para `v1.0.0-rc.1`, sin tag.
- Integración: 6 commits y PR #9 hacia `main`; CI remota en verde en sus 4 jobs (49145904663, E2E 338 passed en 3,1 min). PR #9 fusionado en `main` (`ae2c652`, 14-dic-2026); CI de `main` (49288703829) y Pages (49288700079) en verde; smoke contra producción 330/330, con D-01 y el precalentado servidos. GO global; GO técnico RC sigue CONDITIONAL (RC-03 C05 y verificaciones humanas). Sin tag.
