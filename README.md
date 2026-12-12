# Adquisición, Gestión y Gobernanza de Datos

Plataforma académica estática para la Especialización en Ciencia de Datos.

## Uso

Abre `index.html` en Chrome o Edge. No requiere instalación ni servidor. En el portal, las Clases 01, 02, 03 y 04 ofrecen Modo Presentación, Modo Estudio, Guía de repaso y apoyo, laboratorio y biblioteca de recursos. Para GitHub Pages se publica la raíz del repositorio.

La biblioteca permite buscar conceptos, temas y recursos y consultar el glosario. El progreso es anónimo y permanece en el almacenamiento local del navegador: visitar un tema y marcarlo como estudiado son acciones distintas. El reinicio del portal afecta únicamente la clase indicada; no mide aprendizaje por tiempo de navegación.

## Atajos en la presentación

Flechas, Re Pág/Av Pág, Inicio y Fin: navegar · `O`: índice · `N`: ampliación de la diapositiva · `E`: modo Estudio · `T`: temporizadores · `F`: pantalla completa · `Esc`: cerrar diálogo.

## Enlaces profundos

`clases/01/presentacion.html?diapositiva=batch-streaming&ampliacion=1`, `?modo=estudio&tema=stream`, `biblioteca/index.html?concepto=latencia`, `biblioteca/index.html?q=calidad&clase=01`, `biblioteca/glosario.html?termino=latencia` y `progreso.html`.

## Desarrollo y pruebas

Requiere Node 20+ y Python 3.10+ con `reportlab` y `pypdf` solo para desarrollo; para ejecutar los notebooks, las versiones de `requirements-notebooks.txt` (compatibilidad en `docs/compatibilidad.md`). El sitio publicado no tiene dependencias.

```powershell
npm ci
```
```powershell
npm run test:unit
```
```powershell
node tests/support/validate-content.mjs
```
```powershell
python -m unittest tests/test_guide_pdf.py tests/test_notebooks.py
```
```powershell
npx playwright test
```

Para regenerar todas las guías: `python scripts/build-guide-pdf.py` (o `--config clases/01/guia.config.json`). Para comprobar el código de una guía: `python scripts/verify-guide-code.py 04`.

Datos de referencia de las simulaciones (Clases 03 y 04): `python tests/support/c03_reference.py --check`, `python tests/support/c04_build_fixture.py --check` (dataset sintético y su copia `clases/04/datos.js`) y `python tests/support/c04_reference.py --check` (cifras esperadas calculadas sin pandas). La presentación y las ampliaciones de la Clase 04 se generan con `node scripts/c04/build-presentacion.mjs` y `node scripts/c04/ampliaciones/build.mjs` (tras `python scripts/c04/ampliaciones/run_snippets.py`, que ejecuta el código de las ampliaciones y guarda su salida real).

## Estructura

- `curso.js`: manifiesto de clases publicadas y planificadas.
- `clases/01/` a `clases/05/`: presentación, datos académicos (`config.js`, `temas.js`, `conocimiento.js`, `ampliaciones.js`, `preguntas.js`), simulaciones, Guía de repaso y apoyo (`guia-repaso.md` como fuente, `guia.config.json`, PDF y alias `guion.pdf`) y laboratorio.
- `shared/`: motor de presentación, temporizador, autoevaluación, progreso, biblioteca y estilos del sitio; no contiene contenido de clases.
- `biblioteca/`: búsqueda, catálogo por clase/tema y glosario.
- `progreso.html`: progreso local por clase y tema, con reinicio por clase.
- `repaso.html` y `curso-repaso.js`: repaso global de la asignatura (mapa de clases, resultados de aprendizaje, conceptos esenciales, accesos y preguntas formativas filtrables por clase y tema).
- `tests/`: unitarias (`tests/unit`), E2E (`tests/e2e`), PDF y clase sintética (`tests/fixtures/clase-99`).
- `docs/`: arquitectura, estándares, criterios, roadmap y evidencia de fases (`docs/fases/02`, `docs/fases/03a` a `docs/fases/03d`).

No se incluyen credenciales, datos personales, calificaciones ni documentos institucionales restringidos.
