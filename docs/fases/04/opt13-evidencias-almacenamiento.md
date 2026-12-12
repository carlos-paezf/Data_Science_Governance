# OPT-13 · Política de evidencias y almacenamiento

## Situación medida (árbol versionado en `61a37c8` + cambios de la fase)

| Conjunto | Archivos | Tamaño |
|---|---|---|
| Repositorio versionado completo | 548 | 32,6 MB |
| Evidencias `docs/fases/*/evidencia/` (capturas JPG de QG-05) | 242 | 24,5 MB (02: 2,5 · 03a: 4,4 · 03b: 5,1 · 03c: 6,0 · 03d: 6,5) |
| `tests/` + `scripts/` | — | 2,0 MB |
| PDF de guías (incluido el alias `guion.pdf`) | 6 | 1,5 MB |
| Material académico publicable (todo menos `tests/`, `scripts/`, `docs/`, configuración de desarrollo) | 94 archivos web + PDF + notebooks | 5,7 MB |

Medición: `git ls-files -z <rutas> | xargs -0 du -cb`.

## Decisiones

1. **No se borra ninguna evidencia ni se reescribe el historial.** Las capturas de cada fase demuestran QG-05 de esa fase y están citadas en su matriz e informe de cierre.
2. **El sitio público publica solo material académico** (`_config.yml`, `exclude:`). GitHub Pages usa Jekyll en el despliegue por rama; el mecanismo de despliegue no cambia. El sitio deja de servir 26,9 MB de herramientas y evidencias (−83 %). Las evidencias siguen consultables en el repositorio de GitHub.
   - Garantía: `tests/unit/pages-config.test.mjs` falla si un archivo publicado enlaza `tests/`, `scripts/`, `docs/` u otra ruta excluida; `site.spec.js` 33c sigue comprobando que todos los enlaces internos responden 200.
   - Efecto real verificable solo tras fusionar en `main` (GO global): comprobar que `…/Data_Science_Governance/docs/bitacora.md` responde 404 y que el portal, las presentaciones, los PDF (incluido `clases/01/guion.pdf`) y los notebooks responden 200.
3. **Fases futuras:** evidencia visual en JPG (calidad 80, ancho ≤ 1920) limitada a las resoluciones de QG-05 por pantalla representativa; capturas exploratorias y repeticiones en `tmp/` (ignorado). Los informes de Playwright (`playwright-report/`, `test-results/`) no se versionan: en CI se suben como artefactos con retención de 7 días solo si falla un job.
4. **Alias públicos de PDF:** se conservan (`clases/01/guion.pdf`); `build-guide-pdf.py` los regenera byte a byte iguales a la guía.

## Riesgos

- Si en el futuro una página pública necesitara enlazar un documento de `docs/`, habría que moverlo a una ruta publicada o retirarlo de `exclude`; la prueba unitaria lo detecta.
- El tamaño del repositorio (clonado) no baja: reducirlo exigiría reescribir el historial, prohibido en esta fase.
