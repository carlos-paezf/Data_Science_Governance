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
