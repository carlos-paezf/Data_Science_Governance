# Plataforma académica

## Propósito y arquitectura

Portal estático para la asignatura. La Clase 01 vive en `clases/01`; los componentes reutilizables están en `shared/`. GitHub Pages debe conservar rutas relativas y funcionamiento sin servidor.

## Convenciones

- Fondo negro, interfaz minimalista, contraste alto y formato 16:9 en presentación.
- El modo Estudio reutiliza la misma presentación y amplía conceptos para lectura autónoma. Cada clase publica una Guía de repaso y apoyo dirigida a estudiantes.
- No duplicar simulaciones ni introducir dependencias sin una necesidad comprobable.
- Tratar contenido dinámico como datos; no incluir secretos, datos personales, entregas ni calificaciones.

## Desarrollo y cierre

- Reutilizar `AcademicTimer` para cronómetros por clase/tema y `AcademicQuiz` para preguntas formativas.
- Usar `clases/<n>/guia-repaso.md` como fuente única de la guía y regenerar su PDF con `python scripts/build-guide-pdf.py` (lee `clases/*/guia.config.json`); conservar aliases públicos solo como compatibilidad.
- Probar navegación, modos, temporizadores, simulaciones, accesibilidad y rutas bajo subdirectorio.
- Mantener cambios pequeños, documentar decisiones en `docs/` y trabajar fuera de `main`.
- Los datos de cada clase viven en `clases/<n>/` y se registran con `AcademicRegistry`; `shared/` no contiene contenido de clases.
- Consultar `CLAUDE.md`, `docs/arquitectura.md`, `docs/estandar-visual.md`, `docs/estandar-pedagogico.md`, `docs/criterios-aceptacion.md` y `docs/roadmap.md`.
