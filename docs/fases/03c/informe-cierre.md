# Fase 3C · Informe de cierre · Clase 04 «Integración de datos y arquitecturas analíticas»

Rama: `feat/class-04-data-integration-architecture` (desde `7659947`). Cambios sin commit, preparados para revisión.

## Veredicto

- **Local: GO.** 14 RF y 4 RT verificados localmente; RT-C04-04 implementado y verificado en local. Revisión independiente sin CRÍTICO ni ALTO; los cuatro MEDIO están corregidos y re-verificados. Regresión completa en verde (`resultados-pruebas.md`).
- **Global: CONDITIONAL GO**, condicionado a la CI remota (GitHub Actions, en especial el job `notebooks` con scikit-learn) y a la publicación en Pages, que requieren commit, push, PR y fusión autorizados.

## Entregado

- Clase 04 completa en `clases/04/`: presentación (27 diapositivas, 90 min), 27 ampliaciones, 53 conceptos, 54 preguntas formativas, siete simulaciones con motor propio (`integracion-motor.js`), guía de repaso y apoyo en PDF, notebook Colab con scikit-learn y página de recursos con la orientación de los pasos 6–8 de la Actividad 2.1.
- Cadena reproducible: generador con semilla → `dataset.json` → referencia independiente en Python puro → `expected.json`, contra la que se prueban el motor JS, la guía y el notebook.
- Transversales: corrección en la causa del defecto móvil (`deck.js`, `clientWidth`), contraste del editor, generadores versionados en `scripts/`, CI ampliada, enlace de recursos de la Clase 01 y documentación (README, roadmap, bitácora, CLAUDE.md, cierre de 3B).

## Riesgos y pendientes reales

1. CI remota no ejecutada: `scipy==1.17.1` y el resto de fijaciones se confirman en la primera ejecución.
2. pandas 3 real no verificado (solo `future.infer_string`); `docs/compatibilidad.md` lo declara así.
3. Riesgos bajos aceptados de la revisión: casos límite del motor fuera del dataset cerrado (H-08), diapositiva 22 que distingue grupos solo por color (H-09), código desplazable sin indicador visual (H-11), presentación diminuta en teléfono sin aviso de modo Estudio (H-13).
4. La fecha de la Actividad 2.1 (19 de enero de 2027) procede del calendario del curso; los materiales piden confirmarla en el aula.

## Commits propuestos (no creados)

1. `fix(deck): calcular la escala con el bloque contenedor y mejorar el contraste del editor`: `shared/presentation/deck.js`, `deck.css`, `tests/e2e/mobile.spec.js`, `tests/e2e/editor.spec.js`.
2. `test(c04): dataset sintético, referencia independiente y especificación de cálculos`: `tests/support/c04_*.py`, `tests/fixtures/c04/`, `docs/fases/03c/especificacion-calculos.md`.
3. `feat(c04): contenido, motor y simulaciones de la Clase 04`: `clases/04/` (excepto laboratorio y guía), `scripts/c04/`, `tests/unit/c04-motor.test.mjs`, `tests/e2e/c04-simulaciones.spec.js`.
4. `feat(c04): guía de repaso y apoyo, notebook y verificador del código de las guías`: `clases/04/guia-*`, `clases/04/laboratorios/`, `scripts/verify-guide-code.py`, `tests/test_c04_notebook_data.py`, `tests/test_guide_pdf.py`, `requirements-notebooks.txt`, `.github/workflows/checks.yml`.
5. `feat(portal): publicar la Clase 04 y enlazar la presentación desde los recursos de la Clase 01`: `curso.js`, `clases/01/recursos/index.html`, `tests/e2e/site.spec.js`, `labs.spec.js`, `multiclass.spec.js`, `tests/unit/search.test.mjs`.
6. `docs: fase 3C y cierre de 3B`: `docs/fases/03c/` (resto), `docs/fases/03b/informe-cierre.md`, `docs/roadmap.md`, `docs/bitacora.md`, `docs/compatibilidad.md`, `README.md`, `CLAUDE.md`.

`.impeccable/` y `tmp/` quedan fuera del control de versiones.
