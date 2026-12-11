# Bitácora

## Fase 1

Se preservaron las 24 diapositivas y simulaciones de Clase 01. Se añadieron temporizadores persistentes por presentación y tema, modo Estudio, autoevaluación, notebook sintético, biblioteca de recursos y documentación de plataforma. La fuente docente se convirtió en Guía de repaso y apoyo pública, con PDF reproducible y alias de compatibilidad.

## Fase 2

- Se recuperó el trabajo previo sin confirmar y se sustituyeron los parches encadenados por un motor por capas (`deck`, `blocks`, `academic`) y un registro de clases con contratos validados.
- La Clase 01 se separó en datos (`config`, `temas`, `conocimiento`, `ampliaciones`, `preguntas`) y simulaciones propias; `shared/` quedó sin contenido de clase y una clase sintética demuestra la reutilización.
- Se reescribieron las 24 ampliaciones (Fundamentos, Aplicación, Repaso), 52 conceptos y 40 preguntas con justificación y retroalimentación por opción.
- Biblioteca, glosario y búsqueda comparten el mismo índice local; el progreso distingue visita, estudio y resultado de autoevaluación.
- El generador PDF se volvió portable y basado en configuración, con mapa sección→página generado.
- Se añadieron pruebas unitarias, de contrato, estáticas, de PDF y E2E con Playwright, y CI en GitHub Actions.
