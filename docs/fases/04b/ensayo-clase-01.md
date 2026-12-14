# RC-02 · Ensayo técnico de la Clase 01 (dictado: 14-dic-2026)

Fecha de ejecución: 13-dic-2026. Navegador: Chrome del sistema 158.0.8127.109, headless, viewport 1366×768, contextos limpios por paso. Rama `feat/phase-04b-release-candidate`.

## Procedimiento

```powershell
node scripts/smoke/rehearsal.mjs --out tmp/smoke/ensayo-prod.json            # producción (GitHub Pages)
node scripts/smoke/rehearsal.mjs --file --out tmp/smoke/ensayo-file.json     # file:// sobre el repositorio local
```

Opciones: `--base <url>` (p. ej. el servidor local), `--clase 01`, `--headed` (necesario para confirmar una pantalla completa real), `--channel`. El script sale con código 1 si algún paso falla. No hay reintentos. Cada paso recoge errores de consola, `pageerror`, recursos fallidos y respuestas >= 400 bajo la base; cualquiera de ellos hace fallar el paso. Los contadores se aceleran con `page.clock` (nunca con esperas reales, salvo S10, que espera 2,2 s reales).

Pasos: S01 portal → presentación; S02 teclado (ArrowRight/Left, Home, End, PageDown, contador y `?diapositiva=` coherentes en las 24 diapositivas); S03 pantalla completa (`#full` y `f`, con espía sobre `requestFullscreen`); S04 contadores de clase y tema (independencia, pausa/continuar, tiempo excedido con «−» y clase `overtime`, reinicio); S04b descanso de 10 min y anuncio `aria-live`; S05 ampliaciones (`n`, `#noteBtn`, pestañas, Escape, retorno de foco); S06 modo Estudio (`e`, enlace profundo, «Ver diapositiva»); S07 copia de código; S08 simulaciones (montaje al visitar, interacción, estado al salir); S09 guía PDF y notebook; S10 recarga; S11 enlaces locales del portal y de recursos; S12-02..05 accesos básicos de las otras clases; P13 `?precargar=todas`.

## Resultados (15 de 16 pasos PASS; 1 defecto real)

| Paso | Producción | file:// | Observaciones |
|---|---|---|---|
| S01 Portal → presentación | PASS | PASS | 24 diapositivas, contador «01 / 24» |
| S02 Teclado | PASS | PASS | 24 diapositivas adelante y atrás; Home/End/PageDown |
| S03 Pantalla completa | PASS | PASS | Solicitada 1 vez y **concedida** (`fullscreenElement` activo) en Chrome headless; `f` la sale. No es prueba de proyección real en el proyector del aula |
| S04 Contadores | PASS | PASS | clase 90:00, tema independiente, pausa/continuar, «−» y `overtime` en diálogo y HUD, reinicio |
| S04b Descanso | **FAIL** | **FAIL** | 10:00→00:00 y reinicio correctos, pero la Clase 01 no tiene región `#timerLive` (ver D-01) |
| S05 Ampliaciones | PASS | PASS | Pestañas Fundamentos/Aplicación/Repaso; el foco vuelve a `#noteBtn` |
| S06 Estudio | PASS | PASS | `?modo=estudio&tema=fund`; «Ver diapositiva» cierra Estudio |
| S07 Copia de código | PASS | PASS | 109 caracteres idénticos al `data-copy` (el portapapeles de Windows convierte LF a CRLF; se normaliza). Con `grantPermissions` funciona también en `file://` en Chrome (contexto seguro). No verificado en Safari/Firefox |
| S08 Simulaciones | PASS | PASS | `lifeSim`, `mechanismSim`, `batchSim`, `profileSim`, `queueSim`: ACTIVE al visitar, sin `.sim-error`, interacción básica correcta |
| S09 Guía y notebook | PASS | PASS | `guia-repaso.pdf#page=5` desde la ampliación (PDF válido, 219 295 B); notebook nbformat 4, 13 celdas. En `file://` solo se verifica el archivo en disco (no se abre el visor PDF) |
| S10 Recarga | PASS | PASS | contador en marcha persiste, diapositiva y tema «visitado» conservados; claves `academic-progress:v1:01` y `academic-timer:v1:01:presentacion` |
| S11 Enlaces portal/recursos | PASS | PASS | 34 enlaces locales del portal y 5 de recursos resuelven |
| S12 Clases 02–05 | PASS ×4 | PASS ×4 | 29, 31, 27 y 25 diapositivas; primera ampliación y Estudio abren; recursos 200 (5, 5, 5 y 6 enlaces) |

## `?precargar=todas` (medición, sin modificar)

Medido en producción (file:// da tiempos de 120–190 ms con el mismo patrón). «Todas listas» = primer instante en que ninguna simulación sigue en UNINITIALIZED, desde el origen de navegación, con muestreo de 1 ms. Los tiempos varían ±100 ms entre ejecuciones; no son un benchmark.

| Clase | Simulaciones | Estados | Todas listas (ms) | Claves `localStorage` nuevas | Errores |
|---|---|---|---|---|---|
| 01 | 5 | 5 READY | 170 | ninguna | 0 |
| 02 | 4 | 4 READY | 208 | ninguna | 0 |
| 03 | 5 | 5 READY | 183 | ninguna | 0 |
| 04 | 7 | 7 READY | 192–228 | ninguna | 0 |
| 05 | 6 | 6 READY | 245–292 | ninguna | 0 |

Ninguna simulación termina en ERROR ni queda en UNINITIALIZED; no hay `.sim-error`. Ninguna usa `setInterval` durante la carga y no queda ninguna en ACTIVE salvo la de la diapositiva visible (aquí ninguna: todas READY). La diferencia de `requestAnimationFrame`/`setTimeout` con y sin precarga es de 0–2 llamadas de inicialización, sin animaciones sostenidas. El conjunto de claves de `localStorage` es idéntico con y sin precarga (la precarga no escribe). Conclusión: aceptable como preparación del docente; el coste adicional de carga es de 0–110 ms.

## Defectos

**D-01 (MEDIO, accesibilidad/paridad) · Clase 01: el descanso no anuncia su fin con `aria-live`.**
Reproducción: abrir `clases/01/presentacion.html?diapositiva=descanso` (o la diapositiva «Descanso»), pulsar Iniciar y dejar correr 10 min (o `page.clock.runFor(601000)`). El visor llega a 00:00 pero no existe `#timerLive` en `clases/01/presentacion.html` ni se escribe «Descanso terminado»; en las clases 02–05 sí existe (`aria-live="polite"`). La lógica del descanso de la Clase 01 está en `clases/01/simulaciones.js` (línea 15) y no tiene la rama `$('timerLive')` que sí tiene la de la Clase 02. Sin impacto en el funcionamiento visual. Alternativa de mitigación en aula: avisar verbalmente. No se corrigió (fuera del alcance del ensayo).

**Corrección (Fase 4B, Opus):**
- `clases/01/presentacion.html` incorpora `#timerLive` (`role=status`, `aria-live=polite`).
- `clases/01/simulaciones.js` escribe «Descanso terminado» al llegar a 00:00 y lo limpia al iniciar y al reiniciar.
- `.sr-live` pasa a `shared/presentation/deck.css` como utilidad genérica; la Clase 01 no la definía.
- Prueba nueva: `tests/e2e/transversal.spec.js` TRV-08, que comprueba el descanso de las cinco clases.
- Resultado del ensayo repetido tras la corrección: ver «Re-ensayo».

Sin otros defectos. Ningún paso produjo errores de consola, `pageerror`, recursos fallidos ni respuestas >= 400.

## Re-ensayo tras la corrección de D-01 (13-dic-2026, Opus)

El ensayo se repitió con `node scripts/smoke/rehearsal.mjs`, en tres variantes, sobre el árbol de trabajo de la rama, que incluye D-01, RC-03, RC-07 y RC-08:

| Variante | Resultado |
|---|---|
| `--file` (file://) | 16/16 PASS, `precargarFallos` 0 |
| `--base http://localhost:4293/Data_Science_Governance/` (`tests/support/server.mjs`) | 16/16 PASS |
| `--base http://127.0.0.1:8765/` (`python -m http.server`, respaldo sin conexión) | 16/16 PASS |

El sitio publicado sigue en `51228a1` y no contiene D-01 hasta que se fusione esta rama. Ese día, el descanso de la Clase 01 no anuncia su fin con lector de pantalla y el docente debe avisarlo de viva voz.

## Control de preparación del docente (RC-02)

No se añade ningún control a la interfaz. `?precargar=todas` ya cumple la función:
- deja todas las simulaciones en READY, sin ERROR;
- tarda 112–206 ms;
- no crea claves nuevas en `localStorage` ni intervalos;
- no inicia animaciones ni cambia el progreso.

El smoke test (`pages-smoke.mjs`) y el ensayo informan de su estado real y de los fallos. Un botón visible añadiría superficie sin aportar información. Uso recomendado la víspera: abre `clases/<n>/presentacion.html?precargar=todas`, recorre las diapositivas y comprueba que no aparece ningún aviso de error en las simulaciones.

## Limitaciones del ensayo

- Headless no equivale a un proyector: la concesión de pantalla completa se observó en Chrome headless; confirmar en el equipo del aula.
- Solo Chrome. No se probó Safari/Firefox/Edge ni móviles reales.
- La visualización del PDF no se prueba en el navegador; se valida el archivo (200, `%PDF-`, `#page=N`).
- Los relojes se aceleran con `page.clock`; no es una prueba de 90 min reales.

## Procedimiento de respaldo (sin conexión o sin GitHub Pages)

1. Antes de la clase, tener en el equipo una copia del repositorio en la rama publicada (carpeta completa; no solo la clase).
2. Abrir `index.html` con doble clic (o `clases/01/presentacion.html`) en Chrome: funciona con `file://` sin servidor; el ensayo `--file` lo verifica (16/16 pasos tras corregir D-01; la copia de código y la pantalla completa también funcionaron).
3. Si se necesita servidor (p. ej. para el portapapeles en otros navegadores): usar cualquier servidor estático sin compilación (p. ej. `python -m http.server 8765 --bind 127.0.0.1` en la carpeta raíz del repositorio; verificado en el re-ensayo: 16/16 PASS) y abrir `http://127.0.0.1:<puerto>/`.
4. PDF: abrir `clases/01/guia-repaso.pdf` y `clases/01/guion.pdf` directamente. Notebook: `clases/01/laboratorios/data_profiling_colab.ipynb` requiere Colab/Jupyter; llevar el archivo local.
5. Pantalla completa: tecla `f`; si el navegador la rechaza, `F11`. Recarga (`F5`) conserva contador y progreso (misma ruta de archivo, mismo `localStorage`).
6. Tener los PDF de guía impresos o en el equipo como último respaldo y comprobar el ensayo con `node scripts/smoke/rehearsal.mjs --file` la víspera.
