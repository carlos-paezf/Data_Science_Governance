# Arquitectura

La plataforma usa HTML, CSS y JavaScript nativos en scripts clásicos (IIFE): funciona con `file://` y bajo el subdirectorio de GitHub Pages, sin compilación ni servidor. El detalle de contratos de datos y URL está en `docs/fases/02/contratos.md`.

## Capas

1. **Manifiesto del curso** (`curso.js`): lista de clases publicadas y planificadas, fechas y archivos de datos de cada clase. `AcademicLoader.loadPublished(rootPath)` inyecta esos archivos en portal, biblioteca, glosario y progreso.
2. **Datos de clase** (`clases/<n>/`): `config.js` (metadatos, temas con minutos, diapositivas `{id, topic, title}`, recursos), `temas.js` (estudio por tema), `conocimiento.js` (conceptos), `ampliaciones.js` (una ampliación por diapositiva), `preguntas.js` (autoevaluación) y `guia-paginas.js` (generado por el PDF). Todas las partes se declaran con `AcademicRegistry.define('<n>', parte)`.
3. **Registro** (`shared/course/registry.js`): fusiona partes (listas y mapas) y valida contratos. `tests/support/validate-content.mjs` lo ejecuta para todas las clases publicadas.
4. **Motor de presentación** (`shared/presentation/`):
   - `deck.js` y `deck.css`: núcleo 16:9 genérico (navegación, índice, pantalla completa, atajos, pila de diálogos con trampa y retorno de foco).
   - `blocks.js`: renderizado seguro de bloques de contenido.
   - `academic.js` y `academic.css`: ampliaciones (pestañas Fundamentos/Aplicación/Repaso), modo Estudio, temporizadores (`AcademicTimer`), progreso (`AcademicProgress`), autoevaluación (`AcademicQuiz`) y sincronización de URL.
   - Indicador de contenido desplazable (Fase 3D, RT-C05-02): `deck.js` marca con `data-more="top bottom left right"` todo `.editor-code`, `[role="region"][tabindex]` o `[data-scroll-hint]` según su desbordamiento y posición real; `deck.css` lo dibuja con sombras interiores. Lo actualizan el desplazamiento, un `ResizeObserver` y un `MutationObserver` (cambio de diapositiva, diálogos, modo Estudio).
   - Sugerencia de modo Estudio (RT-C05-01): con `clientWidth < 700` y fuera del modo Estudio, `academic.js` muestra un aviso no modal con «Abrir modo Estudio» y «Seguir en la presentación»; el descarte dura la sesión (`sessionStorage`).
5. **Biblioteca** (`shared/library/search.js`, `library.js`): índice local de clases, temas, conceptos, diapositivas y recursos; normalización de mayúsculas, tildes y equivalencias ES/EN; filtros combinados; glosario A–Z.
6. **Sitio** (`shared/site/`): portal, página de progreso, repaso global (`repaso.js`) y estilos comunes. El repaso global (`repaso.html`) lee `curso-repaso.js` (datos a nivel de curso: resultados de aprendizaje, pregunta guía, conceptos esenciales y ampliaciones clave por clase, relaciones transversales) y reutiliza el banco de preguntas de cada clase; cada intento se registra en el progreso de la clase de la pregunta. `tests/unit/repaso.test.mjs` comprueba sus referencias cruzadas.
7. **Guía PDF** (`scripts/build-guide-pdf.py`): lee `clases/*/guia.config.json`, genera PDF, alias de compatibilidad y el mapa sección→página que usan las ampliaciones.

## Montaje de una clase

```html
<script src="../../shared/course/registry.js"></script>
<script src="config.js"></script> … <script src="preguntas.js"></script>
<script src="../../shared/presentation/deck.js"></script>
<script src="../../shared/presentation/academic.js"></script>
<script>
  const deck = AcademicDeck.mount({ classLabel: 'Clase 01' });
  AcademicPresentation.mount({ classId: '01', deck });
</script>
```

Las simulaciones propias van en `clases/<n>/simulaciones.js` y se detienen al cambiar de diapositiva. La clase sintética `tests/fixtures/clase-99/` usa el mismo motor y no se publica.

## Persistencia

Solo `localStorage`, con claves versionadas `academic-progress:v1:<clase>` y `academic-timer:v1:<clase>:<temporizador>`. Si el almacenamiento falta o está corrupto, el motor usa memoria y avisa sin romper la página.
