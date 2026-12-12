# Línea base de rendimiento · commit `61a37c8` (OPT-16)

Medición reproducible del estado de `main` (`61a37c8`, extraído en `tmp/baseline-61a37c8`) previa a las optimizaciones de la Fase 4. Los mismos scripts (`scripts/performance/`) se ejecutarán contra el árbol de trabajo para comparar.

Reproducción:

```powershell
node scripts/performance/run.mjs --root tmp/baseline-61a37c8 --label baseline-61a37c8
node scripts/performance/summarize.mjs --label baseline-61a37c8
```

Datos brutos: `tmp/perf/baseline-61a37c8/*.json` (no versionados). Duración de la ejecución: 40,7 min.

## 1. Entorno

| Campo | Valor |
|:---|:---|
| SO | Windows 11 Home Single Language 10.0.26300 (x64) |
| CPU | 12th Gen Intel Core i5-12450HX · 8 núcleos físicos / 12 hilos lógicos |
| RAM | 23,7 GiB |
| Navegador | Google Chrome 158.0.8127.109 (instalado en el sistema, `channel: 'chrome'`, headless) |
| Node | v22.15.0 |
| Playwright | 1.66.0 (CDP vía `newCDPSession`) |
| Servidor | `tests/support/server.mjs` en `localhost:4199` bajo `/Data_Science_Governance/`, sin compresión ni cabeceras de caché |
| Equipo | portátil con otras aplicaciones abiertas; sin pruebas ni Docker en ejecución durante la medición (se comprobó con `docker ps`) |

## 2. Metodología

- **Perfiles.** Escritorio 1366×768 · Móvil 390×844 (`isMobile`, `hasTouch`, DPR 2; el agente de usuario no se modifica) · Limitado: 1366×768 con `Emulation.setCPUThrottlingRate` = 4 y `Network.emulateNetworkConditions` con latencia 150 ms, 1,6 Mbps de bajada y 750 Kbps de subida (valores elegidos por el autor del benchmark, no de un estándar).
- **Caché fría.** Contexto nuevo por repetición, visita directa a `server.mjs`.
- **Caché caliente.** Contexto nuevo; primera visita (sin limitación, solo calentamiento) y segunda visita medida al mismo origen, a través de un proxy local que añade `Cache-Control: max-age=600` y `ETag` (lo que publica GitHub Pages). `server.mjs` no envía ninguna cabecera de caché, por lo que con él directamente una recarga volvería a descargar todo; la columna «caliente» es por tanto una simulación del comportamiento de Pages, no del servidor de pruebas. La limitación de perfil se aplica solo a la visita medida.
- **Repeticiones.** 5 por combinación de carga (480 cargas, 0 errores); navegación y búsqueda: 3 contextos por clase/perfil (≥ 138 observaciones por clase y 108 de búsqueda por perfil, suficientes para P95); reposo y trazas: 3 repeticiones. Se muestra mediana y [mín–máx]; el P95 solo en interacciones. Las repeticiones se intercalan (bucle exterior = repetición) para repartir la deriva térmica.
- **Disponibilidad funcional**: portal = `body[data-ready]` y 5 tarjetas de clase renderizadas; biblioteca = `data-ready` y resultados en `#results`; glosario = `data-ready` y entradas en `#glossary`; progreso y repaso = `data-ready`; presentación = `AcademicPresentation.current` definido; Estudio = lo anterior y `body.study-open`; ampliación = lo anterior y el diálogo `#notes` visible. Se sondea cada 10 ms dentro de la página (resolución ≈ 10 ms). Tras la disponibilidad se espera 1 s antes de recoger métricas.
- **Red.** Solicitudes, `transferSize` y `decodedBodySize` de *Resource/Navigation Timing* (incluye el documento). El servidor local no comprime, por lo que «transferido» ≈ «sin comprimir» + cabeceras. Además se calcula el tamaño **gzip nivel 6** (`zlib`) de cada recurso solicitado como estimación de lo que serviría un CDN con gzip. «Datos académicos» = recursos `clases/*/**.js` y `curso*.js` solicitados.
- **CPU y memoria.** `Performance.getMetrics` de CDP (ScriptDuration, LayoutDuration, RecalcStyleDuration, TaskDuration, Nodes, JSEventListeners) tras la carga; heap con `JSHeapUsedSize` antes y después de `HeapProfiler.collectGarbage`. «Nodos DOM» = elementos del documento; «Nodos CDP» incluye nodos de texto y de otros documentos. `performance.memory` no se usa (CDP es más preciso). Long tasks: `PerformanceObserver('longtask', buffered)`.
- **Navegación.** Pulsaciones reales de `ArrowRight` por todas las diapositivas y de vuelta con `ArrowLeft`; tiempo desde `keydown.timeStamp` hasta que cambia la diapositiva `.active` (MutationObserver) y hasta el segundo `requestAnimationFrame` posterior (≈ pintura, resolución de un fotograma de 16,7 ms).
- **Búsqueda.** 36 términos distintos consecutivos por contexto en `#q` (`fill`, un único evento `input`); tiempo hasta que cambia `#results` e hidratación posterior. Incluye el antirrebote de 120 ms de la propia interfaz.
- **Reposo.** 10 s tras 1,5 s de disponibilidad, con `setInterval`, `setTimeout` y `requestAnimationFrame` envueltos para contar callbacks y registrar su origen; los temporizadores del curso están detenidos (estado por defecto).
- **Trazas.** `browser.startTracing` (`devtools.timeline` + `v8`); se suman `EvaluateScript` y `v8.compile` por URL (perfil `cpu4` = escritorio con CPU ×4, sin red limitada). La «primera inicialización de simulaciones» es la evaluación de `clases/0N/simulaciones.js`: las simulaciones se montan **de forma eager** al cargar el script (función `bind()`), no al llegar a su diapositiva; por eso el coste de navegar a una diapositiva de simulación aparece en la sección de navegación.
- **Corrección durante la medición.** Los contadores acumulados de CDP se reinician al navegar; la primera ejecución restaba la instantánea previa en «caliente» y produjo duraciones negativas. Se corrigió el runner y se repitió únicamente la carga caliente de escritorio (5 repeticiones, `--caches warm --profiles desktop`), sustituyendo esas filas (`load-original.json` conserva el original). En caliente, móvil y limitado **solo son válidos los tiempos de navegación y red**; sus columnas de CPU de CDP no se publican.

## 3. Resultados
### Carga de páginas

Mediana [mín–máx]. Pares con error: 0 de 480.


#### Red (caché fría) · perfil escritorio

| Página | n | Solicitudes | Transferido KiB | Sin comprimir KiB | gzip-6 KiB | Datos académicos KiB (sin comprimir) | Datos académicos KiB (gzip-6) | Archivos académicos |
|:---|---:|---:|---:|---:|---:|---:|---:|---:|
| portal | 5 | 37 | 1.969,0 | 1.958,2 | 563,3 | 1.927,4 | 552,9 | 31 |
| biblioteca | 5 | 37 | 1.986,3 | 1.975,4 | 568,2 | 1.927,4 | 552,9 | 31 |
| glosario | 5 | 37 | 1.985,8 | 1.975,0 | 568,1 | 1.927,4 | 552,9 | 31 |
| progreso | 5 | 37 | 1.970,8 | 1.959,9 | 563,7 | 1.927,4 | 552,9 | 31 |
| repaso | 5 | 42 | 2.013,8 | 2.001,5 | 576,6 | 1.932,4 | 554,9 | 32 |
| pres-01 | 5 | 18 | 522,4 | 517,1 | 154,5 | 390,3 | 117,5 | 7 |
| pres-02 | 5 | 18 | 559,3 | 554,0 | 160,0 | 409,6 | 119,0 | 7 |
| pres-03 | 5 | 20 | 681,8 | 675,9 | 190,1 | 510,7 | 144,5 | 9 |
| pres-04 | 5 | 21 | 694,2 | 688,1 | 195,4 | 512,8 | 147,1 | 9 |
| pres-05 | 5 | 22 | 1.022,7 | 1.016,3 | 272,9 | 841,8 | 224,0 | 10 |
| estudio-01 | 5 | 18 | 522,4 | 517,1 | 154,5 | 390,3 | 117,5 | 7 |
| estudio-04 | 5 | 21 | 694,2 | 688,1 | 195,4 | 512,8 | 147,1 | 9 |
| estudio-05 | 5 | 22 | 1.022,7 | 1.016,3 | 272,9 | 841,8 | 224,0 | 10 |
| ampliacion-01 | 5 | 18 | 522,4 | 517,1 | 154,5 | 390,3 | 117,5 | 7 |
| ampliacion-04 | 5 | 21 | 694,2 | 688,1 | 195,4 | 512,8 | 147,1 | 9 |
| ampliacion-05 | 5 | 22 | 1.022,7 | 1.016,3 | 272,9 | 841,8 | 224,0 | 10 |


#### Red (caché caliente, cabeceras tipo GitHub Pages) · perfil escritorio

| Página | n | Solicitudes | Transferido KiB | Sin comprimir KiB | gzip-6 KiB | Datos académicos KiB (sin comprimir) | Datos académicos KiB (gzip-6) | Archivos académicos |
|:---|---:|---:|---:|---:|---:|---:|---:|---:|
| portal | 5 | 37 | 0,0 | 1.958,2 | 563,3 | 1.927,4 | 552,9 | 31 |
| biblioteca | 5 | 37 | 0,0 | 1.975,4 | 568,2 | 1.927,4 | 552,9 | 31 |
| glosario | 5 | 37 | 0,0 | 1.975,0 | 568,1 | 1.927,4 | 552,9 | 31 |
| progreso | 5 | 37 | 0,0 | 1.959,9 | 563,7 | 1.927,4 | 552,9 | 31 |
| repaso | 5 | 42 | 0,0 | 2.001,5 | 576,6 | 1.932,4 | 554,9 | 32 |
| pres-01 | 5 | 18 | 0,0 | 517,1 | 154,5 | 390,3 | 117,5 | 7 |
| pres-02 | 5 | 18 | 0,0 | 554,0 | 160,0 | 409,6 | 119,0 | 7 |
| pres-03 | 5 | 20 | 0,0 | 675,9 | 190,1 | 510,7 | 144,5 | 9 |
| pres-04 | 5 | 21 | 0,0 | 688,1 | 195,4 | 512,8 | 147,1 | 9 |
| pres-05 | 5 | 22 | 0,0 | 1.016,3 | 272,9 | 841,8 | 224,0 | 10 |
| estudio-01 | 5 | 18 | 0,0 | 517,1 | 154,5 | 390,3 | 117,5 | 7 |
| estudio-04 | 5 | 21 | 0,0 | 688,1 | 195,4 | 512,8 | 147,1 | 9 |
| estudio-05 | 5 | 22 | 0,0 | 1.016,3 | 272,9 | 841,8 | 224,0 | 10 |
| ampliacion-01 | 5 | 18 | 0,0 | 517,1 | 154,5 | 390,3 | 117,5 | 7 |
| ampliacion-04 | 5 | 21 | 0,0 | 688,1 | 195,4 | 512,8 | 147,1 | 9 |
| ampliacion-05 | 5 | 22 | 0,0 | 1.016,3 | 272,9 | 841,8 | 224,0 | 10 |


#### Tiempos (ms) · Escritorio 1366×768 · caché fría

| Página | n | DOMContentLoaded | FCP | load | Disponibilidad funcional |
|:---|---:|---:|---:|---:|---:|
| portal | 5 | 130 [101–142] | 140 [136–500] | 459 [321–650] | 459 [322–651] |
| biblioteca | 5 | 115 [96–159] | 156 [132–232] | 601 [493–689] | 603 [494–692] |
| glosario | 5 | 111 [88–132] | 136 [104–152] | 598 [415–624] | 599 [416–625] |
| progreso | 5 | 170 [102–332] | 216 [132–336] | 575 [312–805] | 575 [313–806] |
| repaso | 5 | 137 [105–218] | 172 [120–252] | 547 [420–686] | 550 [420–687] |
| pres-01 | 5 | 203 [147–335] | 328 [188–432] | 205 [149–337] | 203 [147–335] |
| pres-02 | 5 | 209 [177–262] | 280 [224–340] | 211 [179–264] | 208 [176–261] |
| pres-03 | 5 | 220 [168–432] | 284 [204–492] | 223 [170–435] | 220 [168–432] |
| pres-04 | 5 | 266 [182–293] | 336 [232–384] | 269 [184–296] | 265 [175–293] |
| pres-05 | 5 | 256 [230–338] | 292 [252–392] | 258 [233–340] | 254 [230–337] |
| estudio-01 | 5 | 345 [278–399] | 364 [180–508] | 347 [280–401] | 344 [274–399] |
| estudio-04 | 5 | 363 [301–454] | 336 [204–376] | 365 [304–456] | 362 [299–452] |
| estudio-05 | 5 | 339 [302–387] | 264 [228–308] | 342 [306–390] | 337 [299–386] |
| ampliacion-01 | 5 | 261 [203–415] | 376 [268–548] | 263 [205–417] | 261 [203–413] |
| ampliacion-04 | 5 | 365 [309–397] | 272 [220–316] | 368 [311–399] | 364 [308–395] |
| ampliacion-05 | 5 | 428 [352–444] | 300 [204–360] | 431 [355–446] | 427 [351–442] |


#### Tiempos (ms) · Escritorio 1366×768 · caché caliente

| Página | n | DOMContentLoaded | FCP | load | Disponibilidad funcional |
|:---|---:|---:|---:|---:|---:|
| portal | 5 | 29 [26–30] | 56 [56–92] | 132 [126–150] | 138 [127–152] |
| biblioteca | 5 | 76 [70–100] | 104 [96–124] | 283 [262–323] | 285 [263–325] |
| glosario | 5 | 85 [66–109] | 108 [88–124] | 234 [209–329] | 236 [212–335] |
| progreso | 5 | 37 [27–57] | 64 [56–88] | 147 [123–163] | 148 [124–164] |
| repaso | 5 | 43 [39–47] | 68 [60–80] | 151 [144–154] | 152 [137–154] |
| pres-01 | 5 | 63 [52–73] | 76 [56–88] | 63 [52–74] | 65 [56–76] |
| pres-02 | 5 | 71 [57–80] | 72 [64–84] | 71 [57–81] | 72 [58–81] |
| pres-03 | 5 | 81 [78–92] | 92 [72–100] | 82 [79–93] | 82 [80–93] |
| pres-04 | 5 | 90 [83–95] | 76 [68–76] | 91 [84–96] | 92 [84–97] |
| pres-05 | 5 | 127 [120–152] | 76 [72–96] | 129 [121–155] | 131 [122–157] |
| estudio-01 | 5 | 91 [78–101] | 104 [100–116] | 92 [78–102] | 93 [79–95] |
| estudio-04 | 5 | 107 [105–129] | 72 [68–112] | 109 [107–130] | 101 [99–122] |
| estudio-05 | 5 | 143 [129–165] | 72 [60–112] | 144 [131–166] | 144 [131–166] |
| ampliacion-01 | 5 | 73 [56–78] | 76 [56–108] | 73 [57–79] | 73 [57–80] |
| ampliacion-04 | 5 | 124 [103–144] | 96 [68–132] | 126 [104–146] | 126 [94–137] |
| ampliacion-05 | 5 | 143 [135–153] | 80 [60–108] | 144 [137–154] | 145 [130–151] |


#### Tiempos (ms) · Móvil 390×844 (DPR 2, táctil) · caché fría

| Página | n | DOMContentLoaded | FCP | load | Disponibilidad funcional |
|:---|---:|---:|---:|---:|---:|
| portal | 5 | 111 [103–157] | 128 [100–160] | 389 [308–442] | 390 [309–443] |
| biblioteca | 5 | 112 [80–133] | 140 [88–164] | 624 [550–674] | 626 [552–676] |
| glosario | 5 | 94 [52–119] | 116 [92–144] | 442 [405–585] | 443 [406–586] |
| progreso | 5 | 93 [86–124] | 112 [104–144] | 409 [342–425] | 409 [343–425] |
| repaso | 5 | 152 [124–207] | 176 [152–240] | 583 [450–692] | 583 [451–692] |
| pres-01 | 5 | 195 [177–240] | 260 [228–356] | 197 [178–242] | 195 [173–240] |
| pres-02 | 5 | 213 [164–254] | 276 [184–304] | 215 [165–255] | 213 [160–251] |
| pres-03 | 5 | 282 [183–298] | 352 [192–372] | 287 [185–303] | 282 [179–298] |
| pres-04 | 5 | 227 [208–268] | 264 [220–364] | 233 [211–270] | 227 [205–260] |
| pres-05 | 5 | 261 [200–290] | 260 [164–312] | 266 [202–294] | 260 [199–290] |
| estudio-01 | 5 | 337 [277–408] | 416 [284–520] | 339 [279–410] | 337 [276–407] |
| estudio-04 | 5 | 398 [319–438] | 300 [216–484] | 401 [321–440] | 397 [318–437] |
| estudio-05 | 5 | 374 [324–468] | 296 [172–360] | 377 [327–471] | 373 [322–467] |
| ampliacion-01 | 5 | 256 [215–295] | 296 [268–376] | 258 [216–296] | 255 [214–285] |
| ampliacion-04 | 5 | 360 [304–415] | 308 [188–464] | 363 [307–417] | 359 [302–414] |
| ampliacion-05 | 5 | 426 [313–498] | 264 [232–384] | 428 [315–503] | 425 [311–496] |


#### Tiempos (ms) · Móvil 390×844 (DPR 2, táctil) · caché caliente

| Página | n | DOMContentLoaded | FCP | load | Disponibilidad funcional |
|:---|---:|---:|---:|---:|---:|
| portal | 5 | 24 [23–26] | 52 [44–52] | 125 [119–134] | 126 [119–137] |
| biblioteca | 5 | 79 [36–85] | 104 [52–144] | 288 [236–314] | 289 [238–316] |
| glosario | 5 | 75 [72–86] | 100 [84–116] | 243 [239–265] | 181 [179–267] |
| progreso | 5 | 30 [28–34] | 56 [52–68] | 139 [129–153] | 140 [129–147] |
| repaso | 5 | 38 [37–48] | 60 [52–76] | 153 [148–185] | 153 [149–187] |
| pres-01 | 5 | 57 [56–64] | 68 [60–72] | 58 [57–65] | 60 [58–67] |
| pres-02 | 5 | 64 [64–74] | 72 [64–88] | 65 [64–75] | 66 [64–75] |
| pres-03 | 5 | 82 [77–105] | 72 [64–96] | 83 [78–106] | 84 [80–107] |
| pres-04 | 5 | 91 [86–98] | 76 [72–84] | 93 [89–102] | 95 [90–104] |
| pres-05 | 5 | 130 [123–138] | 84 [76–96] | 132 [125–140] | 136 [127–142] |
| estudio-01 | 5 | 84 [81–92] | 100 [80–104] | 85 [81–92] | 86 [82–91] |
| estudio-04 | 5 | 108 [100–114] | 68 [64–100] | 109 [102–116] | 103 [95–109] |
| estudio-05 | 5 | 154 [147–158] | 92 [84–100] | 156 [149–160] | 153 [143–160] |
| ampliacion-01 | 5 | 65 [63–81] | 80 [72–112] | 66 [64–82] | 70 [64–82] |
| ampliacion-04 | 5 | 112 [102–129] | 80 [76–112] | 114 [103–131] | 111 [96–132] |
| ampliacion-05 | 5 | 159 [137–164] | 100 [60–104] | 160 [138–165] | 158 [139–166] |


#### Tiempos (ms) · Limitado: 1366×768, CPU ×4, 150 ms, 1,6 Mbps ↓ / 750 Kbps ↑ · caché fría

| Página | n | DOMContentLoaded | FCP | load | Disponibilidad funcional |
|:---|---:|---:|---:|---:|---:|
| portal | 5 | 857 [770–912] | 732 [672–764] | 16.237 [16.122–16.350] | 16.237 [16.123–16.350] |
| biblioteca | 5 | 811 [723–861] | 812 [744–856] | 16.804 [16.753–16.881] | 16.811 [16.756–16.904] |
| glosario | 5 | 755 [653–834] | 768 [652–840] | 16.599 [16.193–16.815] | 16.599 [16.199–16.816] |
| progreso | 5 | 698 [642–750] | 720 [644–752] | 16.130 [16.090–16.322] | 16.131 [16.091–16.325] |
| repaso | 5 | 884 [859–910] | 884 [864–924] | 16.686 [16.370–16.876] | 16.686 [16.372–16.877] |
| pres-01 | 5 | 3.255 [3.234–3.370] | 3.308 [3.228–3.404] | 3.258 [3.237–3.408] | 3.253 [3.227–3.360] |
| pres-02 | 5 | 3.394 [3.316–3.526] | 3.372 [3.280–3.432] | 3.410 [3.317–3.528] | 3.393 [3.314–3.525] |
| pres-03 | 5 | 4.177 [4.127–4.270] | 4.148 [4.068–4.220] | 4.180 [4.135–4.274] | 4.177 [4.127–4.263] |
| pres-04 | 5 | 4.364 [4.287–4.501] | 4.240 [4.152–4.336] | 4.366 [4.290–4.520] | 4.348 [4.286–4.500] |
| pres-05 | 5 | 5.964 [5.948–6.072] | 5.420 [5.400–5.452] | 5.966 [5.957–6.082] | 5.963 [5.936–6.068] |
| estudio-01 | 5 | 3.671 [3.564–3.981] | 3.300 [3.272–4.048] | 3.672 [3.566–3.986] | 3.668 [3.559–3.972] |
| estudio-04 | 5 | 4.773 [4.581–4.877] | 4.288 [4.208–4.420] | 4.790 [4.583–4.880] | 4.763 [4.579–4.874] |
| estudio-05 | 5 | 6.307 [6.166–6.381] | 5.472 [5.400–5.564] | 6.310 [6.170–6.384] | 6.304 [6.164–6.379] |
| ampliacion-01 | 5 | 3.521 [3.380–3.632] | 3.284 [3.216–3.324] | 3.527 [3.394–3.633] | 3.516 [3.377–3.627] |
| ampliacion-04 | 5 | 5.046 [4.902–5.353] | 4.228 [4.204–4.268] | 5.049 [4.905–5.382] | 5.040 [4.899–5.336] |
| ampliacion-05 | 5 | 6.563 [6.297–6.698] | 5.436 [5.384–5.468] | 6.591 [6.299–6.701] | 6.562 [6.295–6.693] |


#### Tiempos (ms) · Limitado: 1366×768, CPU ×4, 150 ms, 1,6 Mbps ↓ / 750 Kbps ↑ · caché caliente

| Página | n | DOMContentLoaded | FCP | load | Disponibilidad funcional |
|:---|---:|---:|---:|---:|---:|
| portal | 5 | 58 [31–115] | 60 [52–96] | 396 [364–426] | 396 [365–426] |
| biblioteca | 5 | 116 [39–292] | 112 [72–308] | 782 [696–1.124] | 784 [697–1.123] |
| glosario | 5 | 189 [29–296] | 216 [40–308] | 687 [554–887] | 687 [566–891] |
| progreso | 5 | 39 [34–122] | 76 [52–108] | 389 [313–604] | 390 [314–604] |
| repaso | 5 | 87 [44–112] | 84 [52–132] | 486 [360–567] | 486 [360–567] |
| pres-01 | 5 | 199 [136–261] | 216 [120–248] | 199 [137–262] | 174 [137–264] |
| pres-02 | 5 | 158 [122–284] | 168 [128–292] | 158 [122–285] | 161 [124–285] |
| pres-03 | 5 | 249 [208–271] | 184 [160–256] | 255 [209–273] | 256 [209–281] |
| pres-04 | 5 | 340 [251–420] | 240 [160–296] | 341 [252–432] | 345 [254–418] |
| pres-05 | 5 | 427 [378–490] | 212 [180–244] | 430 [380–493] | 461 [393–479] |
| estudio-01 | 5 | 248 [209–277] | 224 [156–268] | 249 [210–279] | 264 [190–287] |
| estudio-04 | 5 | 385 [317–399] | 184 [112–248] | 388 [318–402] | 379 [286–418] |
| estudio-05 | 5 | 488 [353–577] | 244 [196–252] | 489 [355–580] | 502 [355–582] |
| ampliacion-01 | 5 | 166 [130–262] | 164 [132–264] | 166 [130–265] | 160 [131–267] |
| ampliacion-04 | 5 | 373 [308–600] | 196 [184–296] | 374 [310–613] | 372 [307–589] |
| ampliacion-05 | 5 | 359 [328–700] | 224 [164–332] | 360 [329–708] | 362 [330–709] |


#### CPU y memoria · Escritorio 1366×768 · caché fría

Duraciones de CDP `Performance.getMetrics` en ms (acumuladas durante la carga de la visita medida); heap tras `HeapProfiler.collectGarbage`.


| Página | Long tasks (nº) | Long tasks (ms) | Tarea más larga (ms) | ScriptDuration | LayoutDuration | RecalcStyleDuration | TaskDuration | Nodos DOM | Nodos CDP | Heap JS tras GC (MiB) | Heap JS sin GC (MiB) | Listeners |
|:---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| portal | 0 | 0 | 0 | 28 | 41 | 10 | 162 | 138 | 246 | 3,5 | 3,9 | 78 |
| biblioteca | 1 | 68 | 68 | 11 | 118 | 18 | 321 | 3.084 | 5.653 | 7,0 | 9,9 | 312 |
| glosario | 0 | 0 | 0 | 13 | 93 | 19 | 276 | 3.640 | 7.646 | 3,7 | 4,8 | 1.307 |
| progreso | 0 | 0 | 0 | 9 | 45 | 11 | 160 | 536 | 834 | 3,5 | 3,9 | 84 |
| repaso | 0 | 0 | 0 | 10 | 96 | 13 | 270 | 598 | 1.301 | 3,6 | 4,0 | 132 |
| pres-01 | 1 | 66 | 66 | 19 | 51 | 5 | 130 | 929 | 1.677 | 2,1 | 2,9 | 74 |
| pres-02 | 1 | 53 | 53 | 24 | 50 | 5 | 140 | 1.240 | 2.264 | 2,1 | 3,1 | 77 |
| pres-03 | 0 | 0 | 0 | 37 | 49 | 6 | 156 | 1.899 | 3.429 | 2,4 | 3,0 | 121 |
| pres-04 | 1 | 71 | 71 | 51 | 50 | 5 | 168 | 2.762 | 5.289 | 2,6 | 3,6 | 126 |
| pres-05 | 1 | 63 | 57 | 74 | 52 | 5 | 197 | 1.896 | 3.670 | 3,1 | 4,1 | 116 |
| estudio-01 | 1 | 187 | 187 | 31 | 157 | 11 | 282 | 1.526 | 2.733 | 2,2 | 2,4 | 126 |
| estudio-04 | 2 | 194 | 119 | 59 | 151 | 11 | 299 | 3.206 | 6.200 | 2,7 | 3,4 | 152 |
| estudio-05 | 2 | 155 | 109 | 79 | 135 | 10 | 300 | 2.160 | 4.178 | 3,1 | 4,6 | 151 |
| ampliacion-01 | 1 | 118 | 118 | 23 | 99 | 9 | 207 | 994 | 1.815 | 2,2 | 3,0 | 85 |
| ampliacion-04 | 2 | 200 | 127 | 56 | 153 | 14 | 311 | 2.862 | 5.498 | 2,6 | 3,7 | 138 |
| ampliacion-05 | 2 | 209 | 150 | 79 | 180 | 12 | 356 | 2.008 | 3.913 | 3,1 | 4,2 | 127 |


#### CPU y memoria · Escritorio 1366×768 · caché caliente

Duraciones de CDP `Performance.getMetrics` en ms (acumuladas durante la carga de la visita medida); heap tras `HeapProfiler.collectGarbage`.


| Página | Long tasks (nº) | Long tasks (ms) | Tarea más larga (ms) | ScriptDuration | LayoutDuration | RecalcStyleDuration | TaskDuration | Nodos DOM | Nodos CDP | Heap JS tras GC (MiB) | Heap JS sin GC (MiB) | Listeners |
|:---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| portal | 0 | 0 | 0 | 8 | 2 | 1 | 141 | 138 | 498 | 3,5 | 5,4 | 156 |
| biblioteca | 1 | 52 | 52 | 11 | 32 | 8 | 253 | 3.084 | 11.268 | 6,9 | 12,4 | 617 |
| glosario | 0 | 0 | 0 | 14 | 19 | 9 | 214 | 3.640 | 7.630 | 3,7 | 4,1 | 1.307 |
| progreso | 0 | 0 | 0 | 7 | 3 | 2 | 145 | 536 | 1.674 | 3,5 | 5,5 | 168 |
| repaso | 0 | 0 | 0 | 7 | 6 | 3 | 149 | 598 | 2.624 | 3,6 | 5,8 | 264 |
| pres-01 | 0 | 0 | 0 | 12 | 2 | 3 | 91 | 929 | 3.275 | 2,1 | 3,7 | 148 |
| pres-02 | 0 | 0 | 0 | 17 | 2 | 3 | 103 | 1.240 | 4.441 | 2,1 | 3,8 | 154 |
| pres-03 | 0 | 0 | 0 | 20 | 2 | 4 | 114 | 1.899 | 6.797 | 2,4 | 4,4 | 242 |
| pres-04 | 0 | 0 | 0 | 28 | 2 | 4 | 122 | 2.762 | 10.481 | 2,6 | 4,7 | 252 |
| pres-05 | 1 | 50 | 50 | 51 | 2 | 4 | 159 | 1.896 | 7.206 | 3,1 | 6,7 | 232 |
| estudio-01 | 0 | 0 | 0 | 19 | 10 | 6 | 133 | 1.526 | 5.520 | 2,2 | 3,9 | 252 |
| estudio-04 | 0 | 0 | 0 | 39 | 7 | 6 | 160 | 3.206 | 12.290 | 2,7 | 4,9 | 304 |
| estudio-05 | 0 | 0 | 0 | 56 | 7 | 6 | 182 | 2.160 | 8.209 | 3,1 | 6,5 | 302 |
| ampliacion-01 | 0 | 0 | 0 | 16 | 3 | 4 | 111 | 994 | 3.548 | 2,2 | 3,8 | 170 |
| ampliacion-04 | 0 | 0 | 0 | 35 | 9 | 9 | 153 | 2.862 | 10.890 | 2,6 | 4,7 | 276 |
| ampliacion-05 | 1 | 50 | 50 | 52 | 7 | 7 | 187 | 2.008 | 3.793 | 3,1 | 3,5 | 127 |


#### CPU y memoria · Móvil 390×844 (DPR 2, táctil) · caché fría

Duraciones de CDP `Performance.getMetrics` en ms (acumuladas durante la carga de la visita medida); heap tras `HeapProfiler.collectGarbage`.


| Página | Long tasks (nº) | Long tasks (ms) | Tarea más larga (ms) | ScriptDuration | LayoutDuration | RecalcStyleDuration | TaskDuration | Nodos DOM | Nodos CDP | Heap JS tras GC (MiB) | Heap JS sin GC (MiB) | Listeners |
|:---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| portal | 0 | 0 | 0 | 27 | 37 | 10 | 159 | 138 | 260 | 3,5 | 4,6 | 78 |
| biblioteca | 1 | 72 | 72 | 11 | 115 | 17 | 327 | 3.084 | 5.653 | 7,0 | 10,0 | 312 |
| glosario | 0 | 0 | 0 | 12 | 91 | 18 | 283 | 3.640 | 7.646 | 3,7 | 4,8 | 1.307 |
| progreso | 0 | 0 | 0 | 8 | 49 | 11 | 159 | 536 | 834 | 3,5 | 3,9 | 84 |
| repaso | 0 | 0 | 0 | 10 | 99 | 14 | 276 | 598 | 1.301 | 3,6 | 4,0 | 132 |
| pres-01 | 1 | 63 | 63 | 18 | 55 | 5 | 138 | 933 | 1.684 | 2,1 | 3,0 | 76 |
| pres-02 | 1 | 54 | 54 | 24 | 52 | 5 | 141 | 1.244 | 2.271 | 2,2 | 3,1 | 79 |
| pres-03 | 0 | 0 | 0 | 39 | 54 | 6 | 164 | 1.903 | 3.436 | 2,4 | 3,1 | 123 |
| pres-04 | 0 | 0 | 0 | 51 | 54 | 6 | 176 | 2.766 | 5.296 | 2,6 | 3,7 | 128 |
| pres-05 | 1 | 55 | 55 | 72 | 56 | 6 | 200 | 1.900 | 3.677 | 3,1 | 4,1 | 118 |
| estudio-01 | 1 | 190 | 190 | 29 | 163 | 10 | 284 | 1.526 | 2.733 | 2,2 | 2,4 | 126 |
| estudio-04 | 2 | 202 | 122 | 60 | 152 | 11 | 302 | 3.206 | 6.200 | 2,7 | 3,4 | 152 |
| estudio-05 | 2 | 176 | 113 | 81 | 144 | 10 | 321 | 2.160 | 4.178 | 3,2 | 4,6 | 151 |
| ampliacion-01 | 1 | 117 | 117 | 23 | 106 | 8 | 203 | 998 | 1.822 | 2,2 | 3,1 | 87 |
| ampliacion-04 | 2 | 194 | 125 | 54 | 153 | 15 | 313 | 2.866 | 5.505 | 2,7 | 3,7 | 140 |
| ampliacion-05 | 2 | 212 | 149 | 80 | 184 | 12 | 358 | 2.012 | 3.920 | 3,2 | 4,2 | 129 |


#### CPU y memoria · Limitado: 1366×768, CPU ×4, 150 ms, 1,6 Mbps ↓ / 750 Kbps ↑ · caché fría

Duraciones de CDP `Performance.getMetrics` en ms (acumuladas durante la carga de la visita medida); heap tras `HeapProfiler.collectGarbage`.


| Página | Long tasks (nº) | Long tasks (ms) | Tarea más larga (ms) | ScriptDuration | LayoutDuration | RecalcStyleDuration | TaskDuration | Nodos DOM | Nodos CDP | Heap JS tras GC (MiB) | Heap JS sin GC (MiB) | Listeners |
|:---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| portal | 1 | 115 | 115 | 233 | 184 | 33 | 1.128 | 138 | 260 | 3,5 | 4,6 | 78 |
| biblioteca | 1 | 252 | 252 | 136 | 391 | 71 | 1.727 | 3.084 | 5.653 | 7,0 | 10,0 | 312 |
| glosario | 1 | 100 | 100 | 138 | 276 | 66 | 1.447 | 3.640 | 7.646 | 3,6 | 4,7 | 1.307 |
| progreso | 0 | 0 | 0 | 112 | 167 | 54 | 1.015 | 536 | 848 | 3,5 | 4,7 | 84 |
| repaso | 1 | 111 | 111 | 129 | 402 | 54 | 1.484 | 598 | 1.328 | 3,6 | 4,5 | 132 |
| pres-01 | 1 | 189 | 174 | 108 | 185 | 19 | 660 | 929 | 1.680 | 2,1 | 2,9 | 74 |
| pres-02 | 2 | 190 | 174 | 100 | 163 | 28 | 636 | 1.240 | 2.267 | 2,1 | 3,1 | 77 |
| pres-03 | 2 | 192 | 156 | 150 | 162 | 38 | 766 | 1.899 | 3.439 | 2,4 | 3,0 | 121 |
| pres-04 | 3 | 340 | 197 | 223 | 157 | 21 | 791 | 2.762 | 5.295 | 2,6 | 3,6 | 126 |
| pres-05 | 3 | 419 | 222 | 341 | 194 | 16 | 1.005 | 1.896 | 3.680 | 3,1 | 4,1 | 116 |
| estudio-01 | 2 | 599 | 432 | 111 | 538 | 40 | 1.035 | 1.526 | 2.733 | 2,2 | 2,4 | 126 |
| estudio-04 | 3 | 691 | 377 | 240 | 450 | 37 | 1.189 | 3.206 | 6.217 | 2,7 | 3,4 | 152 |
| estudio-05 | 3 | 818 | 383 | 369 | 539 | 28 | 1.399 | 2.160 | 4.195 | 3,1 | 4,6 | 151 |
| ampliacion-01 | 3 | 481 | 287 | 118 | 336 | 35 | 867 | 994 | 1.823 | 2,2 | 3,0 | 85 |
| ampliacion-04 | 4 | 937 | 663 | 216 | 759 | 65 | 1.552 | 2.862 | 5.506 | 2,6 | 3,7 | 138 |
| ampliacion-05 | 4 | 985 | 613 | 291 | 704 | 42 | 1.655 | 2.008 | 3.923 | 3,1 | 4,2 | 127 |


### Interacción


### Navegación con flechas (avance y retroceso por todas las diapositivas)

«Activa» = desde el `keydown` hasta que la diapositiva activa cambia en el DOM; «hasta pintura» = hasta el segundo `requestAnimationFrame` posterior. Cada observación es una pulsación; mediana, P95 y máximo en ms.


| Perfil | Clase | n | Activa mediana | Activa P95 | Activa máx. | Pintura mediana | Pintura P95 | Pintura máx. |
|:---|---:|---:|---:|---:|---:|---:|---:|---:|
| desktop | 01 | 138 | 1,1 | 2,3 | 80,9 | 25,6 | 46,9 | 220,9 |
| desktop | 02 | 168 | 1,2 | 1,6 | 2,3 | 26,3 | 35,4 | 62,2 |
| desktop | 03 | 180 | 1,2 | 2,0 | 2,6 | 26,1 | 34,2 | 82,2 |
| desktop | 04 | 156 | 1,3 | 2,1 | 3,2 | 26,4 | 41,7 | 67,2 |
| desktop | 05 | 144 | 1,3 | 2,3 | 3,9 | 28,0 | 48,9 | 295,1 |
| throttled | 01 | 138 | 4,4 | 26,0 | 77,2 | 33,9 | 77,8 | 243,1 |
| throttled | 02 | 168 | 7,8 | 29,9 | 59,4 | 34,3 | 104,6 | 160,0 |
| throttled | 03 | 180 | 6,0 | 28,3 | 52,3 | 33,6 | 126,9 | 265,4 |
| throttled | 04 | 156 | 6,9 | 29,5 | 50,9 | 40,4 | 104,0 | 279,9 |
| throttled | 05 | 144 | 6,3 | 25,4 | 73,9 | 37,5 | 166,1 | 350,4 |

Escritorio, todas las clases: n=786; activa mediana 1,2 ms, P95 2,1 ms; hasta pintura mediana 26,4 ms, P95 41,3 ms.


### Diapositivas más lentas al entrar (escritorio, mediana de «hasta pintura»)

| Clase | Diapositiva | Mediana ms |
|:---|---:|---:|
| 01 | 12. Observa los eventos en movimiento | 37,6 |
| 01 | 22. Antes de transformar, comprende. | 29,5 |
| 01 | 17. Data Profiling: observar antes de limpiar | 29,4 |
| 02 | 7. Observa dónde ocurre la transformación | 47,0 |
| 02 | 2. Del diagnóstico a la decisión | 32,7 |
| 02 | 13. Del dato crudo al dato ajustado | 31,4 |
| 03 | 12. Laboratorio de dimensiones | 46,6 |
| 03 | 17. Laboratorio de integridad | 42,6 |
| 03 | 2. De transformar a medir | 31,1 |
| 04 | 5. Simulador de JOIN | 45,9 |
| 04 | 2. De medir la calidad a integrar fuentes | 38,0 |
| 04 | 15. Laboratorio de integración | 34,6 |
| 05 | 3. Flujo de adquisición avanzada | 58,1 |
| 05 | 2. Del dato integrado al dato gobernado | 35,1 |
| 05 | 8. Detector de anomalías | 33,4 |


### Búsqueda en la biblioteca (36 términos × repeticiones; incluye el antirrebote de 120 ms de la propia interfaz)

| Perfil | n | Resultados actualizados mediana | P95 | mín–máx | Pintura mediana | P95 | mín–máx |
|:---|---:|---:|---:|---:|---:|---:|---:|
| desktop | 108 | 128,7 | 139,6 | 124,6–147,0 | 150,1 | 163,6 | 139,0–170,4 |
| throttled | 108 | 146,1 | 192,7 | 126,4–263,9 | 175,8 | 235,9 | 146,9–274,3 |


### Actividad periódica en reposo (10 s, temporizadores del curso detenidos)

Callbacks ejecutados durante 10 s sin interacción (contados envolviendo `setInterval`, `setTimeout` y `requestAnimationFrame`; el envoltorio añade una sobrecarga mínima). Mediana de las repeticiones. Intervalos activos = `setInterval` creados y no cancelados al final.


| Página | n | setInterval | setTimeout | rAF | Intervalos activos | Timeouts pendientes | TaskDuration ms / 10 s | ScriptDuration ms / 10 s | Layouts | Long tasks |
|:---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| portal | 3 | 0 | 0 | 0 | 0 | 0 | 1,0 | 0,0 | 0 | 0 |
| biblioteca | 3 | 0 | 0 | 0 | 0 | 0 | 1,4 | 0,0 | 0 | 0 |
| pres-01 | 3 | 40 | 0 | 40 | 1 | 0 | 65,4 | 17,4 | 40 | 0 |
| pres-02 | 3 | 40 | 0 | 40 | 1 | 0 | 67,9 | 18,0 | 40 | 0 |
| pres-03 | 3 | 40 | 0 | 40 | 1 | 0 | 72,0 | 22,1 | 40 | 0 |
| pres-04 | 3 | 40 | 0 | 40 | 1 | 0 | 79,8 | 28,6 | 40 | 0 |
| pres-05 | 3 | 40 | 0 | 40 | 1 | 0 | 73,5 | 24,2 | 40 | 0 |


### Fuentes de callbacks en reposo (primera repetición)

| Página | Callbacks / estado | Origen |
|:---|---:|---:|
| pres-01 | 40 | `interval Object.mount (shared/presentation/academic.js:77:5) <- clases/01/presentacion.html:37:22` |
| pres-01 | 40 | `raf refreshScrollHints (shared/presentation/deck.js:42:17) <- MutationObserver.observe.subtree (shared/presentation/deck.js:58:89)` |
| pres-01 | activo | intervalo 250 ms · `Object.mount (shared/presentation/academic.js:77:5) <- clases/01/presentacion.html:37:22` |
| pres-02 | 40 | `interval Object.mount (shared/presentation/academic.js:77:5) <- clases/02/presentacion.html:207:22` |
| pres-02 | 40 | `raf refreshScrollHints (shared/presentation/deck.js:42:17) <- MutationObserver.observe.subtree (shared/presentation/deck.js:58:89)` |
| pres-02 | activo | intervalo 250 ms · `Object.mount (shared/presentation/academic.js:77:5) <- clases/02/presentacion.html:207:22` |
| pres-03 | 40 | `interval Object.mount (shared/presentation/academic.js:77:5) <- clases/03/presentacion.html:427:22` |
| pres-03 | 40 | `raf refreshScrollHints (shared/presentation/deck.js:42:17) <- MutationObserver.observe.subtree (shared/presentation/deck.js:58:89)` |
| pres-03 | activo | intervalo 250 ms · `Object.mount (shared/presentation/academic.js:77:5) <- clases/03/presentacion.html:427:22` |
| pres-04 | 40 | `interval Object.mount (shared/presentation/academic.js:77:5) <- clases/04/presentacion.html:289:22` |
| pres-04 | 40 | `raf refreshScrollHints (shared/presentation/deck.js:42:17) <- MutationObserver.observe.subtree (shared/presentation/deck.js:58:89)` |
| pres-04 | activo | intervalo 250 ms · `Object.mount (shared/presentation/academic.js:77:5) <- clases/04/presentacion.html:289:22` |
| pres-05 | 40 | `interval Object.mount (shared/presentation/academic.js:77:5) <- clases/05/presentacion.html:288:22` |
| pres-05 | 40 | `raf refreshScrollHints (shared/presentation/deck.js:42:17) <- MutationObserver.observe.subtree (shared/presentation/deck.js:58:89)` |
| pres-05 | activo | intervalo 250 ms · `Object.mount (shared/presentation/academic.js:77:5) <- clases/05/presentacion.html:288:22` |


### Evaluación y compilación de scripts (trazas `devtools.timeline` + `v8`, caché fría)

Suma por URL de eventos `EvaluateScript` (ejecución del cuerpo del script, incluye el montaje síncrono, p. ej. `simulaciones.js`) y `v8.compile`; mediana de las repeticiones, en ms. Perfil `cpu4` = escritorio con CPU ×4 sin limitación de red. Se listan los 6 mayores por página.


| Perfil | Página | Σ evaluación (ms) | Script | Evaluación | Compilación |
|:---|---:|---:|---:|---:|---:|
| desktop | portal | 30,8 | `shared/site/portal.js` | 22,2 | 0,0 |
| desktop | portal |  | `clases/01/config.js` | 0,8 | 0,0 |
| desktop | portal |  | `clases/01/ampliaciones.js` | 0,5 | 0,1 |
| desktop | portal |  | `clases/03/ampliaciones.js` | 0,4 | 0,1 |
| desktop | portal |  | `clases/02/ampliaciones.js` | 0,4 | 0,1 |
| desktop | portal |  | `clases/01/conocimiento.js` | 0,4 | 0,1 |
| desktop | biblioteca | 11,0 | `biblioteca/index.html` | 2,5 | 0,1 |
| desktop | biblioteca |  | `clases/01/config.js` | 0,8 | 0,0 |
| desktop | biblioteca |  | `clases/02/ampliaciones.js` | 0,5 | 0,1 |
| desktop | biblioteca |  | `clases/01/ampliaciones.js` | 0,5 | 0,1 |
| desktop | biblioteca |  | `clases/01/conocimiento.js` | 0,4 | 0,0 |
| desktop | biblioteca |  | `clases/03/ampliaciones.js` | 0,4 | 0,1 |
| desktop | pres-01 | 67,2 | `clases/01/presentacion.html` | 60,8 | 0,2 |
| desktop | pres-01 |  | `clases/01/simulaciones.js` | 3,3 | 0,0 |
| desktop | pres-01 |  | `clases/01/config.js` | 0,8 | 0,0 |
| desktop | pres-01 |  | `clases/01/ampliaciones.js` | 0,5 | 0,1 |
| desktop | pres-01 |  | `clases/01/conocimiento.js` | 0,4 | 0,0 |
| desktop | pres-01 |  | `shared/course/registry.js` | 0,2 | 0,1 |
| desktop | pres-04 | 101,1 | `clases/04/simulaciones.js` | 74,5 | 0,0 |
| desktop | pres-04 |  | `clases/04/presentacion.html` | 21,8 | 0,2 |
| desktop | pres-04 |  | `clases/04/config.js` | 1,0 | 0,0 |
| desktop | pres-04 |  | `clases/04/conocimiento.js` | 0,4 | 0,0 |
| desktop | pres-04 |  | `clases/04/ampliaciones.js` | 0,4 | 0,1 |
| desktop | pres-04 |  | `shared/course/registry.js` | 0,2 | 0,1 |
| desktop | pres-05 | 85,4 | `clases/05/simulaciones.js` | 57,5 | 0,0 |
| desktop | pres-05 |  | `clases/05/presentacion.html` | 21,3 | 0,2 |
| desktop | pres-05 |  | `clases/05/config.js` | 0,9 | 0,0 |
| desktop | pres-05 |  | `clases/05/datos.js` | 0,8 | 0,1 |
| desktop | pres-05 |  | `clases/05/conocimiento.js` | 0,4 | 0,1 |
| desktop | pres-05 |  | `clases/05/ampliaciones.js` | 0,3 | 0,1 |
| desktop | estudio-04 | 197,4 | `clases/04/presentacion.html?modo=estudio` | 127,8 | 0,2 |
| desktop | estudio-04 |  | `clases/04/simulaciones.js` | 64,9 | 0,0 |
| desktop | estudio-04 |  | `clases/04/config.js` | 0,9 | 0,0 |
| desktop | estudio-04 |  | `clases/04/ampliaciones.js` | 0,4 | 0,1 |
| desktop | estudio-04 |  | `shared/course/registry.js` | 0,3 | 0,1 |
| desktop | estudio-04 |  | `clases/04/conocimiento.js` | 0,3 | 0,0 |
| cpu4 | portal | 155,1 | `shared/site/portal.js` | 115,3 | 0,0 |
| cpu4 | portal |  | `clases/04/conocimiento.js` | 6,6 | 0,0 |
| cpu4 | portal |  | `clases/01/ampliaciones.js` | 2,7 | 0,1 |
| cpu4 | portal |  | `clases/01/config.js` | 0,9 | 0,0 |
| cpu4 | portal |  | `clases/05/ampliaciones.js` | 0,5 | 0,1 |
| cpu4 | portal |  | `clases/03/ampliaciones.js` | 0,4 | 0,1 |
| cpu4 | biblioteca | 43,4 | `clases/02/ampliaciones.js` | 7,4 | 0,3 |
| cpu4 | biblioteca |  | `clases/01/ampliaciones.js` | 4,7 | 0,4 |
| cpu4 | biblioteca |  | `biblioteca/index.html` | 3,1 | 0,1 |
| cpu4 | biblioteca |  | `clases/04/conocimiento.js` | 2,4 | 0,1 |
| cpu4 | biblioteca |  | `clases/03/conocimiento.js` | 1,9 | 0,2 |
| cpu4 | biblioteca |  | `clases/05/conocimiento.js` | 1,2 | 0,1 |
| cpu4 | pres-01 | 99,0 | `clases/01/presentacion.html` | 84,2 | 0,1 |
| cpu4 | pres-01 |  | `clases/01/simulaciones.js` | 3,5 | 0,0 |
| cpu4 | pres-01 |  | `clases/01/config.js` | 1,1 | 0,0 |
| cpu4 | pres-01 |  | `clases/01/temas.js` | 0,9 | 0,0 |
| cpu4 | pres-01 |  | `clases/01/conocimiento.js` | 0,8 | 0,1 |
| cpu4 | pres-01 |  | `clases/01/ampliaciones.js` | 0,5 | 0,1 |
| cpu4 | pres-04 | 171,8 | `clases/04/presentacion.html` | 57,8 | 0,3 |
| cpu4 | pres-04 |  | `clases/04/simulaciones.js` | 56,1 | 0,0 |
| cpu4 | pres-04 |  | `clases/04/config.js` | 0,9 | 0,0 |
| cpu4 | pres-04 |  | `clases/04/conocimiento.js` | 0,7 | 0,0 |
| cpu4 | pres-04 |  | `clases/04/ampliaciones.js` | 0,6 | 0,1 |
| cpu4 | pres-04 |  | `shared/course/registry.js` | 0,3 | 0,1 |
| cpu4 | pres-05 | 206,8 | `clases/05/simulaciones.js` | 135,6 | 0,0 |
| cpu4 | pres-05 |  | `clases/05/presentacion.html` | 54,8 | 0,2 |
| cpu4 | pres-05 |  | `clases/05/config.js` | 11,7 | 0,0 |
| cpu4 | pres-05 |  | `clases/05/ampliaciones.js` | 1,9 | 0,4 |
| cpu4 | pres-05 |  | `clases/05/conocimiento.js` | 1,4 | 0,1 |
| cpu4 | pres-05 |  | `clases/05/datos.js` | 0,8 | 0,1 |
| cpu4 | estudio-04 | 545,0 | `clases/04/presentacion.html?modo=estudio` | 423,7 | 0,2 |
| cpu4 | estudio-04 |  | `clases/04/simulaciones.js` | 92,8 | 0,0 |
| cpu4 | estudio-04 |  | `clases/04/config.js` | 1,0 | 0,0 |
| cpu4 | estudio-04 |  | `shared/code-editor/code-editor.js` | 0,8 | 0,0 |
| cpu4 | estudio-04 |  | `clases/04/ampliaciones.js` | 0,4 | 0,1 |
| cpu4 | estudio-04 |  | `clases/04/conocimiento.js` | 0,3 | 0,0 |


### Tamaño del árbol versionado

Archivos: 548; total 31,12 MiB (suma de tamaños de `git ls-files`, sin comprimir).


| Directorio | Archivos | MiB |
|:---|---:|---:|
| docs | 282 | 23,79 |
| clases | 76 | 5,26 |
| tests | 47 | 1,09 |
| scripts | 109 | 0,80 |
| shared | 17 | 0,15 |
| (raíz) | 14 | 0,03 |
| biblioteca | 2 | 0,00 |
| .github | 1 | 0,00 |

`docs/fases/*/evidencia`: 242 archivos, 23,37 MiB. fase 02: 28 archivos / 2,34 MiB; fase 03a: 52 archivos / 4,23 MiB; fase 03b: 45 archivos / 4,84 MiB; fase 03c: 58 archivos / 5,72 MiB; fase 03d: 59 archivos / 6,24 MiB

| Extensión | Archivos | MiB |
|:---|---:|---:|
| .jpg | 242 | 23,37 |
| .js | 77 | 2,97 |
| .pdf | 6 | 1,41 |
| .md | 50 | 1,05 |
| .mjs | 32 | 0,62 |
| .json | 15 | 0,58 |
| .ipynb | 5 | 0,42 |
| .py | 49 | 0,30 |

| Archivos mayores | KiB |
|:---|---:|
| `clases/03/guia-repaso.pdf` | 277,6 |
| `docs/fases/03b/evidencia/1920x1080-pipeline-validacion.jpg` | 262,1 |
| `clases/03/ampliaciones.js` | 256,2 |
| `docs/fases/03d/evidencia/1920x1080-11-cadena-hashes.jpg` | 255,5 |
| `clases/05/guia-repaso.pdf` | 249,9 |
| `clases/02/guia-repaso.pdf` | 246,4 |
| `clases/04/guia-repaso.pdf` | 242,2 |
| `docs/fases/03d/evidencia/1920x1080-03-adquisicion-avanzada.jpg` | 240,5 |
| `clases/05/datos.js` | 240,1 |
| `tests/fixtures/c05/dataset.json` | 239,9 |

## 4. Tiempos de pruebas y de generación de materiales

Pendiente (los ejecuta el arquitecto): `npm run test:unit`, `node tests/support/validate-content.mjs`, `python -m unittest tests/test_guide_pdf.py`, `npx playwright test`, `python scripts/build-guide-pdf.py`, generadores de `scripts/c0N/`.

| Tarea | Duración | Entorno | Observaciones |
|:---|---:|:---|:---|
| Pruebas unitarias | pendiente | | |
| `validate-content` | pendiente | | |
| Pruebas PDF | pendiente | | |
| Playwright E2E | pendiente | | |
| Generación de guías PDF | pendiente | | |

## 5. Hallazgos de la línea base

1. **El portal descarga todos los datos académicos de las cinco clases**: 31 archivos y 1,88 MiB sin comprimir (≈ 540 KiB con gzip-6) para pintar cinco tarjetas y su progreso; `biblioteca`, `glosario`, `progreso` y `repaso` cargan lo mismo (37–42 solicitudes). En el perfil limitado la disponibilidad funcional del portal es de ≈ 16,2 s (biblioteca 16,8 s, repaso 16,7 s) frente a ≈ 0,46–0,60 s en escritorio sin limitar: es el mayor cuello de botella medido y crece con cada clase publicada. Con caché caliente (Pages) baja a ≈ 0,4 s limitado.
2. **Actividad periódica en reposo en todas las presentaciones**, sin cronómetros activos: un `setInterval` de 250 ms (`shared/presentation/academic.js:77`) dispara 40 callbacks cada 10 s y, a su vez, 40 `requestAnimationFrame` de `refreshScrollHints` (`deck.js:42`, activados por un `MutationObserver` de subárbol en `deck.js:58`) con 40 recálculos de layout en 10 s. Coste en reposo: 65–80 ms de TaskDuration y 17–29 ms de script por cada 10 s (≈ 0,7–0,8 % de un núcleo), con 0 long tasks. Portal y biblioteca: 0 callbacks.
3. **Evaluación de scripts**: lo mayor en presentaciones es `clases/0N/simulaciones.js` (mediana 57–75 ms en escritorio; 56–136 ms con CPU ×4) y el script en línea de `presentacion.html` (montaje de `AcademicPresentation`, 21–61 ms; 128 ms en Estudio de la clase 04 en escritorio y 424 ms con CPU ×4). La clase 01 tiene el mayor script en línea (61 ms; 84 ms con CPU ×4).
4. **Modo Estudio y ampliaciones** son los más costosos de renderizar: 1 a 2 long tasks (118–209 ms en total) en escritorio y 4 de hasta 663 ms con limitación (`ampliacion-04`/`05`: 937–985 ms de long tasks totales), con LayoutDuration 135–180 ms (3 a 4 veces la de la presentación).
5. **Navegación con flechas**: mediana 1,2 ms hasta cambio de DOM y P95 2,1 ms; hasta pintura 26 ms de mediana y P95 41 ms en escritorio (límite por resolución de fotograma). Con CPU ×4 el P95 sube a 77–166 ms; los máximos observados son 220–350 ms. Las diapositivas más lentas al entrar son las de laboratorios/simulaciones (p. ej. clase 05 diap. 3: 58 ms; clase 02 diap. 7: 47 ms; clase 04 diap. 5 «Simulador de JOIN»: 46 ms).
6. **Búsqueda en biblioteca**: mediana 129 ms (P95 140 ms; mín–máx 125–147 ms), dominada por el antirrebote de 120 ms; descontado el antirrebote, el trabajo propio de búsqueda y render es de ≈ 9 ms de mediana en escritorio y ≈ 26 ms con CPU ×4 (P95 limitado: 193 ms en total). La página de biblioteca tiene ≈ 3.100 nodos DOM y el glosario ≈ 3.600 con 1.307 listeners.
7. **`server.mjs` no envía cabeceras de caché**: sin proxy, cada visita repetida vuelve a descargar los 0,5–2 MiB.
8. **Árbol versionado**: 548 archivos, 31,1 MiB; `docs/fases/*/evidencia` pesa 23,4 MiB (242 JPG, 75 % del árbol).

## 6. Limitaciones

- Una sola máquina Windows, Chrome 158 headless; las cifras absolutas no son trasladables a otros equipos, solo comparables entre ejecuciones del mismo entorno y condiciones (otras aplicaciones abiertas, temperatura de CPU).
- El perfil móvil es emulación de viewport y táctil, sin CPU ni red móviles (las del perfil limitado se miden en escritorio). Son datos de laboratorio, no de campo; no hay LCP, INP ni CLS reales.
- n = 5 en cargas (la dispersión mín–máx es la mitad de la información; P95 con n = 5 equivaldría al máximo y no se publica); el FCP de caché fría presenta alta dispersión relativa (p. ej. portal 136–500 ms).
- «Caliente» usa cabeceras simuladas de GitHub Pages; no incluye revalidaciones condicionales ni expiración. El gzip-6 es una estimación calculada, no un tamaño transferido.
- En caliente, móvil y limitado no se publican las métricas de CPU de CDP (ver metodología). Las métricas de nodos/heap en caliente de escritorio pueden incluir el documento de la primera visita (los «Nodos CDP» caliente duplican aproximadamente a los fríos).
- La instrumentación de reposo (envoltorios de temporizadores) añade una sobrecarga mínima; el envoltorio no cuenta callbacks de `MutationObserver`, `ResizeObserver` ni eventos.
- Tiempos de pruebas y generación de materiales: pendientes (sección 4).
