# Roadmap

## Fase 2 · Aprendizaje autónomo (cerrada)

Motor académico reutilizable, modelo de conocimiento común, ampliaciones de las 24 diapositivas de la Clase 01, biblioteca, glosario, búsqueda local, progreso anónimo, autoevaluación ampliada, generador PDF portable y portal integrado. Evidencia en `docs/fases/02/`. Integrada en `main` mediante el PR #2 (`58424e9`), con GitHub Actions y despliegue de Pages en verde.

## Fase 3A · Clase 02 (cerrada)

Transformación y gobernanza de datos sobre el motor de la Fase 2, sin cambios en `shared/`: presentación de 29 diapositivas, 29 ampliaciones, 26 conceptos nuevos, 45 preguntas, cuatro simulaciones (ETL/ELT, laboratorio de transformación, consultas, caso de roles), guía PDF y notebook. Evidencia en `docs/fases/03a/`. Integrada en `main` mediante el PR #3 (`9e3a386`, 11-dic-2026); la ejecución de «Comprobaciones académicas» y el despliegue de GitHub Pages de ese commit terminaron en verde y el sitio publicado responde bajo `/Data_Science_Governance/`. Los ajustes posteriores a la fusión (portada centrada, flechas centradas, fecha del cuestionario y código con estilo de editor en el PDF) no llegaron a ese PR y se incorporan con la Fase 3B.

## Fase 3B · Clase 03 (cerrada)

Calidad e integridad de datos sobre el mismo motor: 31 diapositivas, 31 ampliaciones, 39 conceptos nuevos, 52 preguntas, cinco simulaciones (dimensiones, Quality Gate, integridad, pipeline de validación, monitoreo) con un motor de cálculo verificado contra una referencia independiente, guía PDF de 62 páginas y notebook ejecutado. CI ejecuta los notebooks y falla si faltan dependencias. Evidencia en `docs/fases/03b/`. Integrada en `main` mediante el PR #4 (`7659947`, 11-dic-2026); la ejecución de «Comprobaciones académicas» ([48857042932](https://github.com/carlos-paezf/Data_Science_Governance/actions/runs/48857042932)) y el despliegue de GitHub Pages ([48857040204](https://github.com/carlos-paezf/Data_Science_Governance/actions/runs/48857040204)) de ese commit terminaron en verde, y la presentación y la guía de la Clase 03 responden con HTTP 200 en el sitio publicado.

## Fase 3C · Clase 04 (cerrada: PR #5, `32c6619`)

Integración de datos y arquitecturas analíticas sobre el mismo motor: 27 diapositivas, 27 ampliaciones, 53 conceptos nuevos, 54 preguntas, siete simulaciones (JOIN y cardinalidad, laboratorio de integración, comparador de arquitecturas, laboratorio dimensional, agregación, K-Means y árbol de decisión) con un motor verificado contra una referencia independiente, guía PDF y notebook con scikit-learn. Corrige en `shared/` el ensanchamiento de la página en teléfonos (escala calculada con el viewport de diseño) y el contraste de los números de línea del editor. Evidencia en `docs/fases/03c/`.

## Fase 3D · Clase 05 (cierre local; pendiente de commit, PR y CI autorizados)

Gobernanza avanzada e inteligencia artificial: 25 diapositivas, 25 ampliaciones, 57 conceptos nuevos, 65 preguntas (10 integradoras de las cinco clases), seis simulaciones (adquisición avanzada, laboratorio de calidad para ML con resultados precalculados de scikit-learn, detector de anomalías con decisión humana, cadena SHA-256 con anclaje, monitor de deriva y comité de gobernanza), guía PDF, notebook y repaso global de la asignatura (`repaso.html`). Transversales en `shared/`: indicador de contenido desplazable y sugerencia de modo Estudio en pantallas pequeñas; la diapositiva 22 de la Clase 04 ya no distingue grupos solo por color. Evidencia en `docs/fases/03d/`.

## Fase 4 de estabilización (cierre local con commits en la rama; pendiente de push, PR y CI autorizados)

Reproducibilidad de la referencia de la Clase 05 en Linux, corrección del desbordamiento móvil, carga selectiva, ciclo de vida de simulaciones, temporizadores y observadores eficientes, búsqueda y repaso progresivos, CI más rápida, sitio publicado solo con material académico, PDF reproducibles y equilibrio de longitud de opciones. Evidencia en `docs/fases/04/`.

## Cierre general (propuesto)

Revisión integral de las cinco clases publicadas: coherencia terminológica entre clases, enlaces cruzados, accesibilidad con lector de pantalla real, verificación manual en Google Colab, pandas 3.x real (requiere autorización de dependencias), revisión académica humana de los distractores alargados en la Fase 4 y limpieza de documentación histórica.

## Fase 3 · Laboratorios e integración

Notebooks Python y SQL, datasets sintéticos, ejercicios interactivos, exportación de escenarios e integración desacoplada con Data Visual Lab.

## Fase 4 · Clases restantes

Clases 02 a 05 publicadas en las fases 3A–3D. Cada clase nueva se añade con sus archivos de datos en `clases/<n>/`, su entrada en `curso.js` y su `guia.config.json`, sin modificar `shared/`.

## Fase 5 · Empresa agéntica

Casos, roles, comités, incidentes, decisiones y escenarios de auditoría. La Clase 05 solo introduce un comité formativo sin infraestructura agéntica; la integración con Data Visual Lab también queda para fases futuras.

## Fase 6 · Evaluación asistida

Rúbricas, validación determinística, retroalimentación asistida y consola privada docente con revisión humana. No se implementa en GitHub Pages público.
