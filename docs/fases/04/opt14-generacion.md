# OPT-14 · Generación reproducible e incremental

Entorno: Windows 11, i5-12450HX, Node 22.15, Python 3.13.3. Tres ejecuciones consecutivas de cada generador sobre el árbol de la fase (milisegundos de reloj, proceso completo).

| Generador | Ejecución 1 | 2 | 3 | Salida |
|---|---|---|---|---|
| `scripts/c04/ampliaciones/build.mjs` | 1100 | 1011 | 1025 | `clases/04/ampliaciones.js` |
| `scripts/c05/ampliaciones/build.mjs` | 1257 | 1076 | 1033 | `clases/05/ampliaciones.js`, `temas.js` |
| `scripts/c04/build-presentacion.mjs` | 919 | 1187 | 1181 | `clases/04/presentacion.html` |
| `scripts/c05/build-presentacion.mjs` | 1027 | 1035 | 1020 | `clases/05/presentacion.html` |
| `scripts/c05/preguntas/gen-preguntas.mjs` | 943 | 976 | 1139 | `clases/05/preguntas.js` |
| `scripts/c05/guia/gen.py` | 181 | 136 | 206 | `clases/05/guia-repaso.md` (sin salidas) |
| `scripts/verify-guide-code.py 05 --fill` | — | — | — | completa las salidas de código de la guía |
| `scripts/c05/guia/build_nb.py` | 163 | 224 | 151 | notebook de la Clase 05 |
| `scripts/build-guide-pdf.py` (5 guías) | 5688 | 5383 | 5894 | PDF, alias y `guia-paginas.js` |
| `tests/support/c05_reference.py --check` | 1048 | 733 | 700 | comprobación |

Todos los generadores son rápidos (≤ 1,3 s cada uno salvo las guías PDF, ≈ 1,1 s por guía). La cadena completa ronda 14 s; regenerar todo no es un cuello de botella, por lo que no se introduce un sistema de construcción ni caché de dependencias (sería complejidad sin necesidad demostrada).

## Defecto encontrado y corregido: PDF no reproducibles

Antes, cada ejecución de `build-guide-pdf.py` reescribía los seis PDF (cinco guías y el alias `guion.pdf`) aunque la fuente no cambiara: ReportLab incrusta `CreationDate`/`ModDate` y un `/ID` aleatorio (comprobado con `cmp`: mismos tamaños, bytes distintos solo en metadatos). Eso producía diferencias binarias espurias en cada regeneración y hacía imposible distinguir un PDF desactualizado de uno regenerado.

Corrección (`scripts/build-guide-pdf.py`):
- `rl_config.invariant = 1`: salida determinista.
- El PDF se genera en memoria y `write_if_changed` solo escribe el PDF, sus alias y `guia-paginas.js` si los bytes cambian (no toca fechas de archivo ⇒ incremental de hecho).

Verificación: dos ejecuciones seguidas producen MD5 idénticos en los 6 PDF y no cambian su fecha de modificación; `tests/test_guide_pdf.py::test_regeneration_is_reproducible_and_incremental` lo fija (misma fuente ⇒ mismos bytes y mismo `mtime`; fuente distinta ⇒ bytes distintos). Los PDF versionados cambian una única vez (solo metadatos de fecha e /ID; mismo tamaño y mismo mapa de páginas `guia-paginas.js`).

## Comprobación de artefactos desactualizados

Tras regenerar toda la cadena, `git diff` no muestra cambios de contenido en ampliaciones, temas, presentaciones, preguntas, guía Markdown, notebook ni `guia-paginas.js`; `verify-guide-code.py 05` informa 0 discrepancias. Orden obligatorio para la guía de la Clase 05: `gen.py` → `verify-guide-code.py 05 --fill` → `build-guide-pdf.py` (ejecutar `gen.py` sin `--fill` deja la guía sin salidas: `verify-guide-code.py 05` lo detecta con código de salida 1).
