# Fase 4B · RC-09 · Accesibilidad

**Esto no es una declaración de conformidad WCAG.** Las comprobaciones son automáticas (Playwright y una auditoría de contraste) más revisión de código. Falta la prueba con un lector de pantalla real.

## Lo verificado

| Aspecto | Evidencia | Estado |
|---|---|---|
| Teclado: navegación, ampliaciones, Estudio, temporizadores y simulaciones | Suite E2E: `deck.spec.js`, `study-progress.spec.js`, `timers.spec.js`, `c0N-simulaciones.spec.js`, con 23 pruebas de teclado, foco, Escape y `aria`. Resultado: 337/337 en verde y, tras la Fase 4B, transversal y c05 47/47 | Verificado (automático) |
| Foco visible y retorno de foco al cerrar diálogos | `deck.spec.js` 04 (Escape y Cerrar devuelven el foco a `#noteBtn`); `c05-simulaciones` «el foco es visible…» | Verificado (automático) |
| Solo la diapositiva activa es accesible | `deck.spec.js` 02c (`aria-hidden` / `inert`) | Verificado (automático) |
| Fin del descanso anunciado (`aria-live`) | TRV-08, nueva: las cinco clases. D-01 corregido en la Clase 01 | Verificado (automático) |
| `prefers-reduced-motion` | `c05-simulaciones.spec.js`; la auditoría de contraste también corre con `reducedMotion: 'reduce'` | Verificado (automático) |
| Contraste de texto (AA: 4,5:1, o 3:1 en texto grande) | `scripts/smoke/contrast-audit.mjs` (nuevo): 151 vistas, que son 5 páginas del portal, todas las diapositivas de las cinco clases con sus simulaciones precargadas, el modo Estudio y una ampliación por clase. Primera pasada: **1 combinación** bajo el umbral, la leyenda «Referencia (rayado)» de la Clase 05 (texto sobre rayado, 4,31:1). Se corrigió en `clases/05/simulaciones.css`: el texto va sobre fondo liso y el rayado pasa a una muestra (sigue distinguiéndose por patrón, no solo por color). Segunda pasada: **0** | Verificado (aproximación automática) |
| Ancho de 390 px y 4 resoluciones | `mobile.spec.js` y QG-05 de la Fase 4 | Verificado (automático) |
| Distinción que no depende solo del color | Revisión de la leyenda corregida; las demás leyendas usan etiqueta o patrón (estándar visual) | Revisión de código |

**Límites de la auditoría de contraste:**
- En los degradados toma el color más claro como fondo, que es el peor caso para texto claro.
- Omite los controles deshabilitados, exentos en WCAG 1.4.3.
- El texto atenuado con `opacity` < 1 se informa aparte, con una razón aproximada, y no hace fallar la auditoría. Antes de la revisión independiente (H-E) se omitía sin listarlo. Resultado: 1 combinación, los eventos futuros (`span.event.future`, opacidad 0,32, ~3,9:1) de la simulación de flujo de la Clase 01, diapositiva 12, en unos 30 elementos. Representan eventos que aún no han llegado: es una decisión de diseño y la debe valorar una persona. Su contenido, el número del evento, se ve completo cuando llega.
- No evalúa el texto dibujado dentro de SVG ni el contraste de componentes no textuales (1.4.11).

## Lo pendiente: requiere una persona

| Aspecto | Motivo | Procedimiento propuesto |
|---|---|---|
| Lector de pantalla (NVDA o Narrador) | NVDA no está instalado en el equipo. Narrador existe, pero un agente no puede verificar qué se oye | Con NVDA y Chrome, recorre la Clase 01: portal → presentación → 3 diapositivas → ampliación (n, Tab, Escape) → modo Estudio → descanso (deja que termine) → una simulación con el teclado. Anota qué se anuncia y qué falta |
| Ampliación del navegador al 200 % | No se automatizó: el escenario 16:9 escala con `clientWidth`, y el efecto del zoom del sistema debe juzgarse visualmente | Ctrl + al 200 % en portal, biblioteca y una presentación; comprueba que no se pierde contenido |
| Contraste en el proyector del aula | Depende del equipo | Proyecta la diapositiva más densa de cada clase |
| Componentes no textuales (1.4.11) y texto en SVG | Fuera del alcance de la auditoría automática | Revisión visual |

Por tanto, la accesibilidad con lector de pantalla queda **pendiente de verificación humana**. Este documento no declara conformidad WCAG.
