# Decisiones arquitectónicas de la Fase 2

- El sitio continúa siendo estático y usa rutas relativas para GitHub Pages; no se añade backend ni servicio de búsqueda externo.
- La configuración de la clase 01 y sus ampliaciones se separaron parcialmente de los componentes compartidos. La prueba de clase sintética verifica una parte del contrato, no la reutilización integral de todas las simulaciones y ampliaciones.
- Biblioteca y glosario utilizan un catálogo común; la búsqueda normaliza mayúsculas y tildes. Los temas y recursos publicados también son consultables.
- El progreso es local, anónimo, versionado y aislado por clase. Una visita y una confirmación de estudio son acciones distintas; los intentos guardan el identificador de pregunta y resultado, no datos personales.
- La fuente Markdown de la guía sigue siendo canónica. El generador acepta parámetros y detecta fuentes con cobertura de glifos; la guía publicada no se ha sustituido hasta completar inspección visual.

Pendiente: eliminar duplicaciones entre conceptos, Estudio y ampliaciones; completar contratos reutilizables, referencias y pruebas visuales antes de declarar la arquitectura cerrada.
