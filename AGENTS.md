# Plataforma académica

## Propósito y arquitectura

Portal estático para la asignatura. La Clase 01 vive en `clases/01`; los componentes reutilizables están en `shared/`. GitHub Pages debe conservar rutas relativas y funcionamiento sin servidor.

## Convenciones

- Fondo negro, interfaz minimalista, contraste alto y formato 16:9 en presentación.
- El modo Estudio reutiliza la misma presentación y amplía conceptos para lectura autónoma.
- No duplicar simulaciones ni introducir dependencias sin una necesidad comprobable.
- Tratar contenido dinámico como datos; no incluir secretos, datos personales, entregas ni calificaciones.

## Desarrollo y cierre

- Reutilizar `AcademicTimer` para cronómetros por clase/tema y `AcademicQuiz` para preguntas formativas.
- Probar navegación, modos, temporizadores, simulaciones, accesibilidad y rutas bajo subdirectorio.
- Mantener cambios pequeños, documentar decisiones en `docs/` y trabajar fuera de `main`.
- Consultar `docs/arquitectura.md`, `docs/estandar-visual.md`, `docs/estandar-pedagogico.md`, `docs/criterios-aceptacion.md` y `docs/roadmap.md`.
