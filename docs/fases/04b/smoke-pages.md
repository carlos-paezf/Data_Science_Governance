# Fase 4B · RC-01 · Verificación efectiva de GitHub Pages

Sitio: <https://carlos-paezf.github.io/Data_Science_Governance/> · commit desplegado `51228a1` (Pages 49120838902, build *legacy* desde `main` y la raíz `/`) · fecha 13-dic-2026 · Chrome 158 headless, 1366×768.

## Herramienta

`scripts/smoke/pages-smoke.mjs`: smoke test con URL base configurable. No forma parte de las pruebas unitarias ni de la CI, porque depende de la disponibilidad externa del sitio.

```powershell
node scripts/smoke/pages-smoke.mjs --browser --out tmp/smoke/pages.json
```
```powershell
node scripts/smoke/pages-smoke.mjs --base http://localhost:4173/Data_Science_Governance/
```

**Capa HTTP:**
- páginas y archivos de datos de cada clase publicada en `curso.js`, con 200;
- alias `clases/01/guion.pdf` y `guion.md`;
- tipo de los PDF: `application/pdf` y cabecera `%PDF-`;
- notebooks: JSON con `nbformat` 4;
- rastreo de todos los `href` y `src` relativos de las 15 páginas HTML: cada uno responde 200 y ninguno apunta a una ruta excluida;
- 11 rutas excluidas por `_config.yml`, con 404.

**Capa de navegador (`--browser`):**
- cada página sin errores de consola, `pageerror` ni respuestas de 400 o más bajo la base;
- enlaces del DOM ya renderizado, que incluyen los generados por JavaScript, con 200;
- enlaces profundos:
  - ampliación: `?diapositiva=batch-streaming&ampliacion=1`;
  - ficha de concepto y término del glosario;
  - búsqueda `?q=calidad`;
  - repaso `?clase=01`;
- modo Estudio de las cinco clases;
- `?precargar=todas`: ninguna simulación queda en ERROR ni en UNINITIALIZED.

Se permite un único reintento, y solo ante un error de red: nunca ante un código HTTP.

## Resultado sobre el sitio publicado

| Capa | Comprobaciones | Fallos |
|---|---|---|
| Manifiesto (5 clases publicadas) | 1 | 0 |
| HTTP 200: páginas, datos, PDF, notebooks, alias, enlaces rastreados y del DOM | 283 | 0 |
| HTTP 404: rutas excluidas | 11 | 0 |
| Navegador: 15 páginas, 5 enlaces profundos y 3 modos por clase | 35 | 0 |

Duración: 30,1 s. Salida JSON en `tmp/smoke/pages-51228a1.json`; `tmp/` está ignorado y no se versiona.

**Rutas excluidas comprobadas, todas con 404:**
- `docs/`, `docs/bitacora.md` y `docs/fases/04/informe-cierre.md`;
- `scripts/build-guide-pdf.py`;
- `tests/e2e/site.spec.js` y `tests/fixtures/c05/expected.json`;
- `CLAUDE.md`, `AGENTS.md`, `package.json`, `playwright.config.js` y `requirements-notebooks.txt`.

**Control negativo.** El mismo script contra `tests/support/server.mjs`, que sirve el repositorio sin aplicar `_config.yml`, da 10 fallos de los 11 esperados en la capa 404. El único 404 es `docs/`, porque ese servidor no lista directorios. Esto confirma que el script detecta una exclusión que no se aplica.

**Enlaces académicos hacia rutas excluidas:** ninguno. Lo comprueban los 283 enlaces rastreados y los del DOM renderizado. Localmente también lo comprueba `tests/unit/pages-config.test.mjs`.

## Alcance y límites

- La exclusión del despliegue **no es privacidad**: `docs/`, `scripts/` y `tests/` siguen siendo públicos en el repositorio de GitHub.
- El sitio se verificó con Chrome. Otros navegadores y la red del aula no se probaron.
- OPT-13 (Fase 4) pasa a VERIFICADO con esta evidencia del comportamiento publicado.
