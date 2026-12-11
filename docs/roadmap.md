# Roadmap

## Fase 2 · Aprendizaje autónomo (cerrada)

Motor académico reutilizable, modelo de conocimiento común, ampliaciones de las 24 diapositivas de la Clase 01, biblioteca, glosario, búsqueda local, progreso anónimo, autoevaluación ampliada, generador PDF portable y portal integrado. Evidencia en `docs/fases/02/`. Integrada en `main` mediante el PR #2 (`58424e9`), con GitHub Actions y despliegue de Pages en verde.

## Fase 3A · Clase 02 (preparada para revisión)

Transformación y gobernanza de datos sobre el motor de la Fase 2, sin cambios en `shared/`: presentación de 29 diapositivas, 29 ampliaciones, 26 conceptos nuevos, 45 preguntas, cuatro simulaciones (ETL/ELT, laboratorio de transformación, consultas, caso de roles), guía PDF y notebook. Evidencia en `docs/fases/03a/`. Pendiente de autorización: commit, push y PR.

## Fase 3 · Laboratorios e integración

Notebooks Python y SQL, datasets sintéticos, ejercicios interactivos, exportación de escenarios e integración desacoplada con Data Visual Lab.

## Fase 4 · Clases restantes

Clase 02: transformación y gobernanza; 03: calidad e integridad; 04: integración y arquitectura; 05: gobernanza avanzada e IA. Cada clase se añade con sus archivos de datos en `clases/<n>/`, su entrada en `curso.js` y su `guia.config.json`, sin modificar `shared/`.

## Fase 5 · Empresa agéntica

Casos, roles, comités, incidentes, decisiones y escenarios de auditoría.

## Fase 6 · Evaluación asistida

Rúbricas, validación determinística, retroalimentación asistida y consola privada docente con revisión humana. No se implementa en GitHub Pages público.
