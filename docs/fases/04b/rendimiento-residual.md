# Fase 4B · RC-03 / RC-05 · Rendimiento residual de navegación

## Objetivo y método

Objetivo: P95 de navegación de las clases 04 y 05 de 100 ms o menos con el perfil `throttled` (CPU×4).

El método es el de la Fase 4, sin cambios (`scripts/performance/run.mjs --only interaction`, `summarize.mjs`):
- ArrowRight por todas las diapositivas y luego ArrowLeft de vuelta, con 80 ms entre pulsaciones;
- primera pulsación 500 ms después de `ready`;
- 3 repeticiones por perfil;
- medida «hasta pintura»: desde el `keydown` hasta el segundo `requestAnimationFrame`.

**Entorno común a las cuatro ejecuciones (13-dic-2026):**
- Windows 11, i5-12450HX, 23,7 GiB;
- Node 22.15.0, Playwright 1.66.0, Chrome 158.0.8127.109;
- servidor directo de `run.mjs`.

**Ejecuciones comparadas:**
- **base**: `git archive 51228a1` en `tmp/baseline-51228a1`;
- **warm**: la rama con el cambio.

Se hicieron dos pasadas en orden inverso: base → warm y, después, warm → base, marcada con «-q», sin otras cargas.

> Las cifras finales de la Fase 4 (C04 146 ms, C05 111,7 ms) no se comparan con estas porque se midieron otro día y con otra carga de la máquina. En esta sesión, la base dio 165–167 ms en C04. Solo se comparan ejecuciones de la misma sesión.

## Perfilado (antes de optimizar)

`scripts/performance/profile-nav.mjs` captura una traza CDP de una sola pulsación.

| Observación | Dato |
|---|---|
| C04 3→4 (JOIN) en frío, CPU×4 | Pintura en 330 ms. Layout de 260–270 ms, del que 172,8 ms es `ShapeTextIncludingFirstLine` (×144 nodos de texto). Fuentes de respaldo: FontCache 29,7 ms, FallbackFont 11 ms y FontDataManager ~25 ms |
| Script de la simulación | Bajo: el montaje perezoso de `AcademicSimulationHost` ya ocurría en un turno ocioso |
| Segunda visita a la misma diapositiva (`--revisit`) | 27–34 ms: la caché de forma de texto persiste |
| Tamaño del DOM | Pequeño: JOIN 266 nodos, integración 619, C05 flujo 291. No es un problema de nodos |

**Causa.** La primera maquetación de cada diapositiva con mucho texto nuevo da forma a ese texto: *shaping* y fuentes de respaldo. Las diapositivas inactivas tienen `display:none` y no se maquetan hasta que se visitan.

**Hipótesis descartadas con medición:**

| Hipótesis | Resultado |
|---|---|
| Precalentar solo las familias tipográficas | Sin cambio |
| `overflow-wrap` (break-word o normal inyectados) | Sin cambio |
| Dar forma al texto por trozos en un contenedor oculto aparte | La caché no se reutiliza: C04→4 siguió en ~250 ms incluso con pausas de 2,5 s |
| Precalentar 2 o 3 diapositivas en cadena | Peor: las tareas ociosas largas bloquean las pulsaciones siguientes con 80 ms entre ellas; medianas de 200–295 ms |

No se usaron Web Workers porque el coste está en layout del hilo principal, que un worker no puede hacer. No se volvió al montaje anticipado de todas las simulaciones.

## Cambio aplicado

En `shared/presentation/deck.js`, tras cada `go()`, se precalienta **solo la diapositiva siguiente** en un segundo turno ocioso (`requestIdleCallback`, `timeout` 3000):
- se añade `.prewarm` (`display:flex; visibility:hidden`);
- se lee `offsetHeight` para forzar estilo y layout;
- se retira la clase en la misma tarea, de modo que nunca se pinta.

Un token cancela el trabajo pendiente si el usuario navega antes, y un `Set` evita repetirlo.

El cambio no toca `AcademicSimulationHost`, el progreso, `localStorage`, las animaciones ni el foco. Lo protege la prueba TRV-09 (`tests/e2e/transversal.spec.js`):
- no queda ninguna `.prewarm`;
- solo hay una diapositiva visible;
- solo la simulación siguiente pasa a READY;
- `localStorage` queda idéntico.

## Resultados: pintura P95 (ms), `summarize.mjs`

| Perfil | Clase | base | base-q | warm | warm-q | Variación (media de las dos pasadas) |
|---|---|---:|---:|---:|---:|---:|
| throttled | 01 | 93,7 | 94,9 | 66,5 | 51,6 | −37 % |
| throttled | 02 | 118,3 | 123,5 | 65,0 | 59,6 | −48 % |
| throttled | 03 | 136,4 | 146,1 | 97,1 | 79,3 | −38 % |
| throttled | **04** | 165,0 | 166,9 | **88,3** | **78,8** | **−50 %** |
| throttled | **05** | 154,3 | 174,6 | **155,7** | **135,8** | −11 % |
| desktop | 01 | 82,5 | 37,4 | 36,3 | 127,1* | — |
| desktop | 02–05 | 35,8–53,5 | | 34,9–36,0 | | −15 a −33 % |

Las medianas de pintura no empeoran: con `throttled` bajan de 33–45 ms a 30–35 ms.

**Coste del cambio (revisión independiente, H-A).** Con `throttled` empeoran el tiempo hasta que cambia la diapositiva activa y los máximos de pintura:

| Clase (throttled) | Activa P95 base / base-q | Activa P95 warm / warm-q | Activa máx. base / base-q | Activa máx. warm / warm-q | Pintura máx. base / base-q | Pintura máx. warm / warm-q |
|---|---|---|---|---|---|---|
| 01 | 18,2 / 12,8 | 31,0 / 14,8 | 38 / 22 | 118 / 129 | 209 / 203 | 151 / 157 |
| 02 | 20,3 / 11,3 | 29,9 / 30,5 | 74 / 31 | 141 / 127 | 240 / 209 | 174 / 174 |
| 03 | 15,6 / 14,4 | 64,6 / 45,4 | 42 / 40 | 166 / 197 | 301 / 273 | 213 / 228 |
| 04 | 53,3 / 53,0 | 44,0 / 46,0 | 99 / 86 | 324 / 330 | 309 / 302 | 362 / 384 |
| 05 | 39,9 / 40,4 | 119,1 / 47,1 | 110 / 90 | 391 / 318 | 400 / 367 | 467 / 386 |

Causa: el precalentado es una tarea ociosa del hilo principal de 250–330 ms con CPU×4, y no se puede trocear porque un layout es indivisible. Si una pulsación llega mientras se ejecuta, espera a que termine. La espera no es trabajo extra: es el mismo layout que, sin el cambio, se pagaba al pintar la diapositiva siguiente, que entonces aparece ya maquetada. Solo se ve en navegación muy rápida, con 80 ms entre pulsaciones. Con `desktop` no hay regresión: el P95 de activación es de 1,7–5,9 ms en warm-q, frente a 2,6–16,9 ms en base-q.

**Decisión.** Se mantiene el cambio, por dos motivos:
- al ritmo de una clase, con segundos por diapositiva, el precalentado termina antes de la pulsación siguiente y la latencia percibida baja;
- en el peor caso de navegación rápida con CPU×4, la espera no supera el coste de un layout en frío que ya existía.

Este coste se registra como riesgo bajo.

\* Desktop 01 en warm-q: la primera repetición de la primera ejecución de la sesión fue lenta en **todas** sus diapositivas (554, 443, 380… ms) y las dos siguientes no (18–36 ms). La base muestra el mismo patrón en `base` (máximo de 543 ms). Se interpreta como arranque en frío de Chrome y del sistema, no como efecto del cambio.

## Veredicto RC-03

- **C04: cumple** (78,8–88,3 ms, frente a 165–167 ms en la base).
- **C05: no cumple** (135,8–155,7 ms).

Responsables en C05, con el perfil `throttled` y en las tres repeticiones. Las diapositivas se numeran desde 1; `run.mjs` registra el índice desde 0 (`to`):
- **Diapositiva 3, «Flujo de adquisición avanzada»** (`to` = 2): 350–386 ms en warm-q, frente a 243–367 ms en base-q. Es la **segunda** pulsación, 80 ms después de la primera, que pinta en 22–98 ms. En ese intervalo, con CPU×4, no cabe el turno ocioso doble y el precalentado de esta diapositiva no llega a ejecutarse, de modo que el cambio no la mejora. Con 2,5 s de pausa (`profile-nav.mjs --cls 05 --to 2`), la misma transición pinta en 71–82 ms.
- **Diapositiva 8, «Detector de anomalías»:** 138–162 ms, por la misma causa (cadencia de 80 ms).
- **Diapositiva 5, «Laboratorio de calidad»:** 136–161 ms, por la misma causa.

No se cambió la metodología para cumplir el objetivo. En el aula, el docente permanece segundos o minutos en cada diapositiva, de modo que el precalentado tiene tiempo de ejecutarse. El objetivo sintético con 80 ms de cadencia sigue abierto para C05 y se registra como riesgo bajo.

## Biblioteca (RC-04, P2)

| Medida | Dato |
|---|---|
| Fase 4, local, `throttled`, frío (`tmp/perf/final`) | `ready` en 9.466 ms. 1,6 MB transferidos sin compresión: el servidor de pruebas no comprime. El 70 % son los cinco `ampliaciones.js` (1.092 KB) |
| Producción (Pages con gzip), `throttled`, frío, 3 repeticiones | `ready` en 3.840–4.128 ms, 478 KiB. Portal en 957–1.059 ms y glosario en 1.898–2.251 ms |
| Índice compacto estimado (texto plano de las ampliaciones, generado desde las fuentes) | 603 KB sin comprimir y 188 KB con gzip, frente a 1.092 KB y 317 KB actuales: −41 % en bytes con gzip |

Decisión: **no se implementa en esta fase.**
- En producción, que es la condición real, la biblioteca ya está disponible en unos 4 s con CPU×4 y red lenta. Ahorrar 130 KB con gzip con ese perfil de red supone del orden de 1 s, menos del 30 % del total y sin una medición directa que lo confirme.
- Exigiría un artefacto generado nuevo, con su prueba de coherencia frente a las ampliaciones.
- El riesgo de introducirlo un día antes de la primera clase no compensa.

Queda como propuesta para una fase posterior: generar `biblioteca/indice.js` desde las fuentes canónicas y comprobar en una prueba que los resultados de búsqueda coinciden con los del índice completo.

## Reproducir

```powershell
node scripts/performance/run.mjs --root . --label rc03-warm --only interaction --pages pres-01,pres-02,pres-03,pres-04,pres-05
```
```powershell
node scripts/performance/summarize.mjs --label rc03-warm
```
```powershell
node scripts/performance/profile-nav.mjs --cls 05 --to 2 --reps 3
```
