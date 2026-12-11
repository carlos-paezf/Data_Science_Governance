# Decisiones arquitectónicas de la Fase 2

| ID | Decisión | Motivo | Alternativa descartada |
|---|---|---|---|
| DA-01 | Sitio estático con scripts clásicos e IIFE; sin bundler. | Debe abrir con `file://` y en GitHub Pages bajo subdirectorio. | Módulos ES (fallan con `file://`), framework (dependencia innecesaria). |
| DA-02 | Reemplazar los parches `v3.js`, `v3-fixes.js`, `expansions*.js` y `guide-links.js` por un motor por capas (`deck`, `blocks`, `academic`). | Los parches redefinían funciones, inicializaban varias veces y contenían datos de la Clase 01. | Seguir parcheando: no era reutilizable ni verificable. |
| DA-03 | Registro de clase `AcademicRegistry.define` con partes en varios archivos y validación de contrato. | Separar contenido de motor y permitir validar en Node y navegador. | Un único JSON grande: peor para revisión y sin comentarios. |
| DA-04 | Conceptos definidos una vez en `conocimiento.js`; ampliaciones, Estudio, biblioteca y glosario los referencian por id. | Eliminar definiciones duplicadas y vínculos por índice. | Catálogos paralelos por vista. |
| DA-05 | `deck.css` pasa a ser el sistema visual de diapositivas compartido; el HTML de la clase conserva solo el marcado de sus diapositivas. | Reutilizar el diseño 16:9 en clases futuras; la regresión visual por píxeles de las 24 diapositivas solo mostró cambios en HUD y barra de navegación. | CSS en línea por clase. |
| DA-06 | Títulos de diapositivas en `config.js` (y comprobados contra `data-title` del DOM). | La biblioteca indexa diapositivas sin cargar la presentación. | Leer el HTML en tiempo de ejecución. |
| DA-07 | El generador PDF registra la página real de cada encabezado y escribe `guia-paginas.js`. | Los enlaces `#page=N` codificados a mano quedaban desfasados al editar la guía. | Mantener números manuales. |
| DA-08 | Fuentes del PDF resueltas por candidatos multiplataforma y cobertura de glifos (`GUIDE_FONT_REGULAR/BOLD` para forzar). | Las rutas de Windows rompían la generación en Linux/CI. | Incluir fuentes en el repositorio. |
| DA-09 | Minutos por tema redistribuidos para sumar 80 de contenido + 10 de pausa (antes sumaban 123). | Cumplir la sesión de 120 min: 10 ingreso, 80 contenido, 10 pausa, 10 contingencia, 10 cierre. Se añadió el tema `pausa` para la diapositiva 15. | Mantener tiempos inconsistentes. |
| DA-10 | Progreso: visita (navegación) y estudio (confirmación explícita) separados; intentos guardan solo `{questionId, correct}`. | No medir aprendizaje por tiempo; sin datos personales. | Marcar estudiado al visitar. |
| DA-11 | Playwright como devDependency (autorizada) con servidor Node que replica el subdirectorio de Pages. | Probar rutas, foco, teclado y relojes controlados de forma reproducible. | Páginas HTML de prueba manuales con perfil aislado. |
| DA-12 | Clases 02–05 se muestran como planificadas sin enlaces. | No publicar enlaces a material inexistente. | Páginas vacías. |
