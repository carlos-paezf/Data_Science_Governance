# Revisión adversarial · Fase 2

Rama `feat/phase-02-autonomous-learning` (HEAD `0ec74cb`) frente a la base `82e150c`. Revisor independiente: no se modificó código ni contenido; scripts de ataque en `tmp/adv*.mjs` (ignorado por git, salidas en `tmp/adv*.out`).

Línea base ejecutada antes de atacar: `npm run test:unit` 5/5, `node tests/support/validate-content.mjs` ok (57 conceptos, 24 ampliaciones, 54 preguntas), `python -m unittest tests/test_guide_pdf.py` 4/4, `npx playwright test` 108/108. Es decir, ningún defecto de abajo lo detecta la suite actual.

Leyenda: **[E]** confirmado por ejecución; **[L]** inferido por lectura de código.

## Resumen

| Id | Sev. | Req. | Hallazgo | Tipo |
|---|---|---|---|---|
| ADV-01 | MEDIO | RF-208 | Reiniciar el progreso en una pestaña se deshace cuando otra pestaña abierta vuelve a guardar (estado en memoria obsoleto) | [E] |
| ADV-02 | MEDIO | RF-205/206/211 | Si falla la carga de un script de datos de clase, portal, progreso y biblioteca quedan en blanco con error no capturado y el aviso de fallo se sobrescribe | [E] |
| ADV-03 | MEDIO | Sesión 120 min / AGENTS (cronómetros) | El modelo de 120 min no está representado ni probado; la diapositiva de reserva (contingencia) consume el contador del tema `stream` | [E]+[L] |
| ADV-04 | BAJO | RF-207 | Consultas solo de palabras vacías o símbolos (`de`, `la`, `%`, `.*`) devuelven todo el catálogo como «99 resultados para «de»» | [E] |
| ADV-05 | BAJO | AGENTS (temporizadores) | El temporizador acepta valores guardados sin acotar (HUD `−150000000000:00`) y la duración guardada prevalece sobre la configuración | [E] |
| ADV-06 | BAJO | RF-203 | 3 de las 24 ampliaciones (administrativas) no tienen Aplicación y/o Repaso; la matriz promete «24 con tres apartados» | [E] |
| ADV-07 | BAJO | RF-210 / QG-03 | La prueba PDF omite la comparación con el PDF publicado cuando cambian las fuentes (siempre en CI Linux); el mapa `guia-paginas.js` versionado no se verifica contra el PDF versionado | [L] |
| ADV-08 | BAJO | RF-210 | Código y `código` en línea usan Courier WinAnsi; glifos fuera de cp1252 (λ, →, ≥) no se comprueban contra esa fuente | [L] |
| ADV-09 | BAJO | CLAUDE.md (file://) | No hay prueba automática de `file://` ni de otros motores; `tests/fixtures` se publica en Pages | [E]/[L] |
| ADV-10 | BAJO | RF-208 | `attempts` crece sin límite (un registro por clic) | [L] |

No hay hallazgos CRÍTICO ni ALTO. Cinco puntos que se atacaron y **resistieron** están al final.

---

## ADV-01 · MEDIO · Reinicio de progreso revertido por otra pestaña [E]

- **Requisito:** RF-208 (reinicio con alcance; persistencia coherente).
- **Evidencia:** `shared/progress/progress.js:47-52` lee `localStorage` una sola vez en `create()` y `changed()` (`:60`) reescribe todo el estado en memoria. Salida de `tmp/adv5b.mjs`:
  `crosstab {"afterReset":"{\"visited\":[],\"studied\":[],\"lastTopic\":null,\"attempts\":[]}","afterTab":"{\"visited\":[\"fund\",\"acq\"],\"studied\":[\"fund\"],\"lastTopic\":\"acq\",\"attempts\":[]}"}`
- **Reproducción:** (1) pestaña A: `clases/01/presentacion.html?modo=estudio&tema=fund`, pulsar «Marcar tema como estudiado». (2) pestaña B: `progreso.html`, «Reiniciar progreso de la Clase 01», aceptar (almacenamiento queda vacío). (3) pestaña A: pulsar otro tema del Estudio. El almacenamiento vuelve a tener `studied:["fund"]`.
- **Causa raíz:** el módulo no relee ni escucha el evento `storage`; cada escritura persiste una copia obsoleta completa. Lo mismo ocurre con intentos de autoevaluación (se pierden o resucitan). La prueba 26d solo cubre lectura entre pestañas.
- **Corrección propuesta:** en `changed()` releer y fusionar con el almacenamiento antes de guardar, o mantener un `version`/`resetAt`; escuchar `window.addEventListener('storage', …)` para recargar `state` y emitir `onChange`.
- **Re-verificar:** prueba E2E de dos pestañas (marcar en A, reiniciar en B, interactuar en A, comprobar clave vacía o solo con la nueva acción) y reejecutar `tmp/adv5b.mjs`.

## ADV-02 · MEDIO · Fallo parcial de carga de datos deja páginas en blanco y oculta el aviso [E]

- **Requisito:** RF-205, RF-206, RF-211 (contrato §4: errores se informan y la aplicación sigue).
- **Evidencia:** `tmp/adv6.out`, bloqueando `clases/01/config.js` (aborto de red):
  - `index.html`, `progreso.html`: `pageerror: Cannot read properties of undefined (reading 'filter')`, `ready:null`, sin ningún mensaje (el portal ni lista las clases 02–05).
  - `biblioteca/index.html`: `pageerror … (reading 'forEach')`; `glosario.html`: `… (reading 'find')`; presentación: `… (reading 'map')`.
  - Bloqueando `conocimiento.js`: la biblioteca muestra «7 resultados para «latencia»» y el glosario «Ningún término coincide…» sin avisar de que faltan datos.
- **Causa raíz:** `shared/course/loader.js:25-29` registra `failures` pero entrega una clase parcial; `portal.js`/`progress-page.js` acceden a `data.topics` sin guarda y `progress-page.js:9` ignora `loaded.failures`. En `library.js` `failureNotice(...)` (`:156`, `:299`) se ejecuta justo antes de `render()`, que reescribe `status.textContent`.
- **Corrección propuesta:** el loader debe descartar (o marcar `incomplete`) clases a las que les falten `config.js`/`temas.js`; mostrar `failures` en un elemento aparte (`#load-notice`) que `render()` no sobrescriba; envolver el portal para que siempre pinte el cronograma.
- **Re-verificar:** prueba E2E con `page.route('**/clases/01/config.js', r => r.abort())` en las cinco páginas (sin `pageerror`, aviso visible tras interactuar con la búsqueda).

## ADV-03 · MEDIO · El modelo de sesión de 120 min no está modelado ni verificado [E]+[L]

- **Requisito:** sesión 120 min = 10 ingreso + 80 contenido + 10 pausa + 10 contingencia + 10 cierre (DA-09).
- **Evidencia:** `clases/01/config.js:5-21`: temas suman 12+8+10+6+12+8+10+4+15+3+1+1 = 90 = `presentationMinutes`; ingreso, contingencia y cierre solo aparecen en un comentario (`:5`). `grep presentationMinutes|\.minutes tests` no devuelve ninguna aserción que sume 80+10 ni que fije el tema `pausa` a 10. La diapositiva 24 `capacidad-cola` («Reserva», contingencia según `ampliaciones.js:1422`) está después de `recursos` pero pertenece al tema `stream`: al llegar a ella el HUD reactiva «Batch, streaming y capacidad» (12 min ya posiblemente agotados) y pausa «Recursos autónomos».
- **Causa raíz:** los 10 min de contingencia no tienen tema/contador propio y el «cierre» (10 min) se confunde con el tema `close` (1 min).
- **Corrección propuesta:** tema `contingencia` (10 min) para la diapositiva 24 o declarar `sessionPlan` en `config.js` (ingreso, contenido, pausa, contingencia, cierre) validado en `registry.js` y comprobado en `content.test.mjs` (suma 120; contenido sin pausa = 80).
- **Re-verificar:** `content.test` con la aserción de suma y E2E: en la diapositiva 24 el contador de tema no es el de `stream`.

## ADV-04 · BAJO · Palabras vacías o símbolos devuelven todo el catálogo [E]

- **Evidencia:** `tmp/adv2.out`: `q:"de" → 99 resultados para «de»`, igual con `la`, `%`, `.*`. `shared/library/search.js:88-89`: si `words` queda vacío se devuelve `filtered` completo, pero `library.js:140-143` lo presenta como resultados de la consulta (lista plana, sin agrupar por clase/tema).
- **Reproducción:** `biblioteca/index.html?q=de`.
- **Corrección propuesta:** si `q` normalizado no vacío y `words` vacío, devolver vacío con el mensaje de «sin resultados» (o tratar como sin consulta y no decir «para «de»»).
- **Re-verificar:** caso en `search.test.mjs` (`search(index,'de')` → 0) y repetir `tmp/adv2.mjs`.

## ADV-05 · BAJO · Temporizador: valores persistidos sin acotar y duración obsoleta [E]

- **Evidencia:** con `academic-timer:v1:01:fund={"durationMs":1e12,"remainingMs":-9e15,…}` el HUD muestra `−150000000000:00` (desborda el botón). Con `durationMs:600000` guardado y 12 min en configuración el HUD muestra `10:00` (`tmp/adv5b.out` «stale duration HUD»). `shared/timer/timer.js:11` acepta cualquier número finito y fusiona con `...saved`; no compara con `durationMs` de la configuración ni limita 1–240 min (como sí hace la interfaz). Una reprogramación futura de minutos por tema (como DA-09) nunca llegaría a quienes ya guardaron un contador.
- **Corrección propuesta:** validar `1 ≤ durationMs ≤ 240·60000` y `|remainingMs| ≤ durationMs + 24 h`; guardar `configuredMs` y reiniciar si cambia la configuración (o subir `schema`); no propagar claves extra.
- **Re-verificar:** `timer.test.mjs` con esos casos y reejecutar `tmp/adv1.mjs` (sección `corrupt`).

## ADV-06 · BAJO · Ampliaciones administrativas incompletas respecto de RF-203 [E]

- **Evidencia (`tmp/exp.mjs`, bloques fundamentos/aplicación/repaso):** `ruta-aprendizaje 4/0/1`, `descanso 2/0/0`, `recursos 2/3/0`. El validador (`registry.js:90`) solo exige fundamentos; `content.test.mjs:57-62` exime a las `administrative`. El requisito de la tarea («24 ampliaciones con Fundamentos/Aplicación/Repaso») y la matriz RF-203 no mencionan esa excepción en la fila; las pestañas «Aplicación»/«Repaso» no existen en esas tres (comprobado en la UI).
- **Corrección propuesta:** o completar los tres apartados (aunque sea breve: criterios de uso de la pausa, cómo estudiar los recursos) o documentar la excepción en RF-203 y en `estandar-pedagogico.md`.
- **Re-verificar:** `tmp/exp.mjs` y `content.test`.

## ADV-07 · BAJO · La prueba del PDF no protege el artefacto publicado en CI [L]

- **Evidencia:** `tests/test_guide_pdf.py` (`test_class_one_from_config_with_page_map`): si las fuentes del PDF publicado (Arial, generado en Windows) difieren de las del entorno, imprime «Aviso» y hace `return`; en `ubuntu-latest` con DejaVu esto ocurre siempre. Además el mapa de páginas se comprueba contra el PDF temporal, no contra `clases/01/guia-paginas.js` versionado vs `guia-repaso.pdf` versionado (yo lo verifiqué a mano: 32 entradas, 0 discrepancias, `guion.pdf` idéntico). El PDF incorpora fecha de creación variable, por lo que cualquier regeneración produce diff binario.
- **Corrección propuesta:** comparar siempre el mapa versionado con el texto del PDF versionado (independiente de fuentes) y `guion.pdf == guia-repaso.pdf`; fijar `invariant=1` en ReportLab para reproducibilidad.
- **Re-verificar:** modificar un encabezado del `.md` sin regenerar y confirmar que la prueba falla en Linux.

## ADV-08 · BAJO · Fuente monoespaciada del PDF no verificada para glifos [L]

- **Evidencia:** `scripts/build-guide-pdf.py` registra `GuideMono` como `Courier`/`WinAnsiEncoding` y `resolve_fonts` solo comprueba los glifos contra `Guide`/`GuideBold`. Hoy el contenido de la Clase 01 no tiene caracteres fuera de cp1252 en código (comprobado: 0), pero una clase futura con `λ`, `→` o `≥` dentro de ``` o `…` pasa la comprobación y puede salir con glifo ausente; el texto se extrae igual, así que ni `test_missing_glyphs_fail_clearly` ni la extracción lo detectan. No lo confirmé visualmente.
- **Corrección propuesta:** usar una TTF monoespaciada comprobada con el mismo `required` (DejaVu Sans Mono) o fallar si hay caracteres fuera de cp1252 en código.
- **Re-verificar:** ampliar `test_missing_glyphs_fail_clearly` con `` `λ` `` y un bloque con `→`.

## ADV-09 · BAJO · Cobertura de `file://` y publicación de fixtures [E]/[L]

- **Evidencia:** manualmente `file://` funciona (portal, biblioteca, glosario, presentación con `?ampliacion=1`, sin errores: `tmp/adv2.out`), pero `grep -rn "file://" tests` no devuelve nada: CLAUDE.md lo exige y ninguna prueba lo protege. `tests/fixtures/clase-99/` está versionada y se publicaría en Pages (`/tests/fixtures/clase-99/presentacion.html`), accesible aunque fuera de `curso.js`. `static.test.mjs` depende de `git ls-files` (falla fuera de un repositorio). Las pruebas E2E solo usan Chrome/Chromium (reconocido en `resultados-pruebas.md`).
- **Corrección propuesta:** una prueba E2E mínima con `file://` (portal + biblioteca + presentación); excluir `tests/` del despliegue o aceptar y documentar.

## ADV-10 · BAJO · Historial de intentos sin límite [L]

- `progress.js:75` añade un elemento por clic; `progress-page.js`/`summary()` lo recorren completo y `localStorage` (~5 MB) acabaría en cuota. Reintentos ilimitados es una característica declarada; falta un tope (p. ej. últimos 20 por pregunta) y una prueba.

---

## Ataques que resistieron (sin defecto)

- **XSS/inyección:** `?q=`, `?concepto=`, `?termino=`, `?clase=`, `?diapositiva=`, `?tema=` con `<img src=x onerror=…>` y `"><script>…`: `window.__x` indefinido, 0 imágenes inyectadas, valores solo vía `textContent`; no hay `innerHTML` con datos de URL o de contenido (el único uso está en `clases/01/simulaciones.js` con constantes internas).
- **Claves de prototipo:** `concepto=__proto__|constructor|toString`, `termino=…`, `diapositiva=constructor`, `tema=toString|__proto__`: avisos correctos, sin errores (Maps/`hasOwn`).
- **Almacenamiento:** `localStorage` inaccesible (getter lanza), cuota excedida, JSON corrupto, `null`/`[]`/cadena/formas inesperadas: ninguna página emite `pageerror`; se avisa.
- **Teclado/foco:** pestañas ARIA (`aria-selected`, `tabindex` itinerante, `aria-controls`/`aria-labelledby`, flechas, Home/End con vuelta), trampa de foco (60 Tab y Shift+Tab sin salir), Escape devuelve el foco a «Ampliar», Estudio y el índice; `ampliacion=1` desaparece de la URL al cerrar.
- **Desbordes:** 24 ampliaciones × pestañas disponibles a 1280×720, 1366×768, 1920×1080 y 390×844 sin desborde horizontal de documento ni de panel; Estudio sin desborde salvo el carrusel de temas intencional en móvil. Simulaciones (Batch/Perfilamiento) se detienen al cambiar de diapositiva y no hay errores de consola al accionar los controles. Temporizadores: -5, 241, 0 y 1.5 min se rechazan; al cambiar de tema se pausa el contador del tema anterior.
- **Privacidad:** sin `fetch`/telemetría/scripts externos (la prueba estática lo comprueba y no encontré lo contrario).

## Observación no reproducida

Una carga con `?diapositiva=&modo=` provocó «Page crashed» una sola vez durante una ráfaga de 14 URL con el equipo cargado por otros procesos; 5 reintentos aislados con esa y variantes (`diapositiva=%E0%A4%A`, `modo=estudio&tema=`) cargaron en ~0,6 s. Se descarta como defecto de la aplicación, sin evidencia.

## Veredicto QG-07 (revisión inicial, commit 0ec74cb)

Cumple condicionalmente: sin CRÍTICO/ALTO, con 3 MEDIO y 7 BAJO abiertos. Superado por la re-verificación siguiente.

---

## Re-verificación (commit 4ae2d61)

Regresión completa ejecutada sobre 4ae2d61: `npm run test:unit` 5/5, `validate-content` ok, `test_guide_pdf` 4/4 OK, `npx playwright test` **118/118** (antes 108; las 10 nuevas incluyen `resilience.spec.js`). Se reejecutaron los ataques (`tmp/adv8.mjs`, `tmp/adv8b.mjs`, `tmp/adv9.mjs`; salidas `tmp/adv8*.out`).

| Id | Estado | Evidencia de la re-verificación |
|---|---|---|
| ADV-01 | VERIFICADO CORREGIDO | Mismo escenario de dos pestañas: tras reiniciar en `progreso.html`, la pestaña A muestra «0 de 12 temas marcados como estudiados» (escucha `storage`) y, al pulsar otro tema, el almacenamiento queda `{"visited":["acq"],"studied":[],…}`; ya no resucita `studied:["fund"]`. Lectura-modificación-escritura en `mutate()` (`progress.js`). |
| ADV-02 | VERIFICADO CORREGIDO | Con `config.js`, `temas.js`, `conocimiento.js`, `preguntas.js` o `guia-paginas.js` abortados (y en `ampliaciones.js` no aplica fallo visible): 0 `pageerror` en las cinco páginas; `progreso`, `biblioteca` y `glosario` muestran `role="alert"` persistente (también tras escribir en el buscador); el portal lista las 5 clases con aviso en la publicada; la presentación con `config.js` ausente conserva `01 / 24` navegable con `.academic-load-error`. Observación residual BAJO (no regresión): si faltan `temas.js`, `conocimiento.js`, `preguntas.js` o `guia-paginas.js` la presentación no avisa (degradación silenciosa de Estudio/conceptos), porque no pasa por el loader. |
| ADV-03 | VERIFICADO CORREGIDO (decisión aceptada) | `config.js` declara `session` (10/80/10/10/10); el validador exige suma de temas = `presentationMinutes` (90) y contenido+pausa = 90 (pruebas en `content.test`); el diálogo de contadores muestra «Sesión de 120 min: 10 de ingreso, 80 de contenido, 10 de pausa, 10 de contingencia y 10 de cierre». La diapositiva 24 sigue usando el contador `stream` (12:00) por decisión documentada; es coherente con la contingencia fuera de los contadores por tema. |
| ADV-04 | VERIFICADO CORREGIDO | `de`, `la`, `%`, `.*` → 0 resultados con mensaje específico; `latencia` → 15; `a` → 97 (término significativo, sin cambio). |
| ADV-05 | VERIFICADO CORREGIDO | Almacenamiento `durationMs:1e12 / remainingMs:-9e15` se descarta y el HUD muestra `12:00` (antes `−150000000000:00`); duración personalizada (10 min) se conserva, como se decidió. |
| ADV-06 | NO CORREGIDO | Sin cambios (aceptado por el coordinador). |
| ADV-07 | NO CORREGIDO | Sin cambios. |
| ADV-08 | NO CORREGIDO | Sin cambios. |
| ADV-09 | NO CORREGIDO | Sin cambios. |
| ADV-10 | VERIFICADO CORREGIDO | Con 3000 intentos sembrados y un clic de respuesta, el almacenamiento contiene exactamente 1000. |

**Regresiones:** ninguna encontrada. Reejecutados sin cambio de resultado: XSS por URL (`window.__x` indefinido, 0 errores), `localStorage` denegado y cuota excedida (0 `pageerror` en portal, progreso, presentación y biblioteca), 118 E2E en verde.

## Veredicto final QG-07

**QG-07: CUMPLE.** Sin hallazgos CRÍTICO ni ALTO abiertos y los 3 MEDIO verificados como corregidos por ejecución. Quedan abiertos solo BAJO no corregidos (ADV-06, 07, 08, 09) y la observación residual de aviso silencioso en la presentación ante ausencia de `temas.js`/`conocimiento.js`/`preguntas.js`/`guia-paginas.js`; ninguno bloquea la puerta. Limitación: la verificación se hizo en Chrome sobre Windows; CI en GitHub sigue sin ejecutarse.
