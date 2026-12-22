# Arquitectura

La plataforma usa HTML, CSS y JavaScript nativos en scripts clásicos (IIFE): funciona con `file://` y bajo el subdirectorio de GitHub Pages, sin compilación ni servidor. El detalle de contratos de datos y URL está en `docs/fases/02/contratos.md`.

## Capas

1. **Manifiesto del curso** (`curso.js`): lista de clases publicadas y planificadas, fechas y archivos de datos de cada clase. `AcademicLoader.loadPublished(rootPath, { profile })` inyecta solo los archivos que cada página necesita (Fase 4, OPT-03/04): perfiles `portal` (config), `progreso` (config, preguntas), `glosario`, `biblioteca`, `repaso` y `preguntas`; `completo` carga todo. Descarga en paralelo y ejecuta en orden (`async=false`), deduplica solicitudes, permite reintentar un archivo fallido y excluye la clase incompleta con aviso. Un archivo nuevo de datos de clase se carga con `completo`; si una página lo necesita, se añade a su perfil en `shared/course/loader.js`.
2. **Datos de clase** (`clases/<n>/`): `config.js` (metadatos, temas con minutos, diapositivas `{id, topic, title}`, recursos), `temas.js` (estudio por tema), `conocimiento.js` (conceptos), `ampliaciones.js` (una ampliación por diapositiva), `preguntas.js` (autoevaluación) y `guia-paginas.js` (generado por el PDF). Todas las partes se declaran con `AcademicRegistry.define('<n>', parte)`.
3. **Registro** (`shared/course/registry.js`): fusiona partes (listas y mapas) y valida contratos. Volver a ejecutar una parte idéntica no duplica elementos; un id repetido con contenido distinto se informa en `validate()` como «id duplicado». `tests/support/validate-content.mjs` lo ejecuta para todas las clases publicadas.
4. **Motor de presentación** (`shared/presentation/`):
   - `deck.js` y `deck.css`: núcleo 16:9 genérico (navegación, índice, pantalla completa, atajos, pila de diálogos con trampa y retorno de foco).
   - `blocks.js`: renderizado seguro de bloques de contenido.
   - `academic.js` y `academic.css`: ampliaciones (pestañas Fundamentos/Aplicación/Repaso), modo Estudio, temporizadores (`AcademicTimer`), progreso (`AcademicProgress`), autoevaluación (`AcademicQuiz`) y sincronización de URL.
   - Indicador de contenido desplazable (Fase 3D, RT-C05-02): `deck.js` marca con `data-more="top bottom left right"` todo `.editor-code`, `[role="region"][tabindex]` o `[data-scroll-hint]` según su desbordamiento y posición real; `deck.css` lo dibuja con sombras interiores. Lo actualizan un único listener de desplazamiento en captura, un `ResizeObserver` compartido y un `MutationObserver`; los cambios se agrupan por frame (lectura y luego escritura) y los contenedores desconectados se dejan de observar (Fase 4, OPT-07). Los temporizadores del HUD solo programan un refresco cuando hay un contador visible en marcha y la pestaña está visible (OPT-06).
   - Sugerencia de modo Estudio (RT-C05-01): con `clientWidth < 700` y fuera del modo Estudio, `academic.js` muestra un aviso no modal con «Abrir modo Estudio» y «Seguir en la presentación»; el descarte dura la sesión (`sessionStorage`).
5. **Biblioteca** (`shared/library/search.js`, `library.js`): índice local de clases, temas, conceptos, diapositivas y recursos; normalización de mayúsculas, tildes y equivalencias ES/EN; filtros combinados; glosario A–Z.
6. **Sitio** (`shared/site/`): portal, página de progreso, repaso global (`repaso.js`) y estilos comunes. El repaso global (`repaso.html`) lee `curso-repaso.js` (datos a nivel de curso: resultados de aprendizaje, pregunta guía, conceptos esenciales y ampliaciones clave por clase, relaciones transversales) y reutiliza el banco de preguntas de cada clase; cada intento se registra en el progreso de la clase de la pregunta. `tests/unit/repaso.test.mjs` comprueba sus referencias cruzadas.
7. **Guía PDF** (`scripts/build-guide-pdf.py`): lee `clases/*/guia.config.json`, genera PDF, alias de compatibilidad y el mapa sección→página que usan las ampliaciones. La salida es reproducible y solo se escribe si cambia (Fase 4, OPT-14).
8. **Publicación** (`_config.yml`): GitHub Pages publica solo el material académico; `tests/`, `scripts/`, `docs/` y la configuración de desarrollo quedan fuera del sitio (Fase 4, OPT-13).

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

Las simulaciones propias van en `clases/<n>/simulaciones.js` y se registran en `AcademicSimulationHost` (`shared/presentation/simulations.js`, Fase 4 OPT-05): cada una se inicializa la primera vez que se visita su diapositiva (la siguiente se prepara en tiempo ocioso; `?precargar=todas` las monta todas), se suspende al salir o al ocultar la pestaña conservando su estado, y un fallo de inicialización se muestra en su recuadro (`.sim-error`, `role=alert`). La página carga `simulations.js` antes de `simulaciones.js` y llama `AcademicSimulationHost.connect(deck)` antes de `AcademicPresentation.mount`. El temporizador de descanso no es una simulación y sigue corriendo al cambiar de diapositiva. La clase sintética `tests/fixtures/clase-99/` usa el mismo motor y no se publica.

Fase 4B (RC-03): tras cada cambio de diapositiva, `deck.js` precalienta en un segundo turno ocioso el layout de la diapositiva **siguiente** (clase `.slide.prewarm`, que se retira en la misma tarea y nunca se pinta), porque el coste de la primera visita es el *shaping* de texto del primer layout. No monta simulaciones ni toca el progreso (TRV-09). Herramientas de operación fuera de la CI: `scripts/smoke/pages-smoke.mjs` (producción), `scripts/smoke/rehearsal.mjs` (ensayo de clase), `scripts/smoke/contrast-audit.mjs` (contraste) y `scripts/performance/profile-nav.mjs` (traza de una pulsación).

Contadores automáticos por tema (`academic.js`): solo avanza el contador del tema actual. Al cambiar de tema se pausa el que se deja y se inicia o reanuda el del nuevo; el primer cambio de diapositiva inicia el tema actual si está intacto. Abrir la página o restaurar un enlace profundo no inicia nada, una pausa manual se respeta dentro del tema y el contador de la presentación sigue siendo manual (pruebas 13–13e). Refrescar la página reinicia y detiene todos los contadores y conserva la duración configurada; salir por un enlace y volver mantiene el tiempo (pruebas 15a, 15b y 17c). Animaciones (`deck.css`): entrada escalonada de `.tile` al mostrarse la diapositiva (`card-in`, 0,34 s) y marcas de datos en gráficas con `.chart-anim` + `.anim-bar`/`.anim-pt` y retardo `--i` (histogramas de la Clase 05 en cada cambio de ventana; puntos de K-Means de la Clase 04 solo en el primer dibujo). Solo `transform` y `opacity`; se desactivan con `prefers-reduced-motion` (ANI-01..04). `deck.js` añade `#stage.nav-rapida` cuando un cambio de diapositiva llega a menos de 250 ms del anterior y entonces las tarjetas entran sin animación (ANI-05); el HUD de contadores usa `contain: layout style` para que su refresco por segundo no invalide el layout de la diapositiva.

## Persistencia

Solo `localStorage`, con claves versionadas `academic-progress:v1:<clase>` y `academic-timer:v1:<clase>:<temporizador>`. Si el almacenamiento falta o está corrupto, el motor usa memoria y avisa sin romper la página.
