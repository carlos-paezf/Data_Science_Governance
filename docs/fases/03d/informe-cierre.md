# Fase 3D · Informe de cierre · Clase 05 «Gobernanza avanzada e inteligencia artificial»

> **Actualización posterior (Fase 4B, 13-dic-2026).** Este informe describe el estado local previo a la integración y se conserva como evidencia histórica. La Clase 05 se integró después en `main` mediante el PR #6 (`61a37c8`, 11-dic-2026). La CI de ese commit quedó en rojo (ejecución 48904852484: jobs «Notebooks» por la referencia C05 en Linux y «Navegador» por MOV-02 en el tema blockchain) aunque Pages desplegó (48904851797). Ambos fallos se corrigieron en la Fase 4 (PR #7, `51228a1`): CI de `main` 49120840595 con los cuatro jobs en verde y Pages 49120838902. Ver `docs/fases/04/informe-cierre.md`.

## Veredicto

- **GO local**: los 14 requisitos funcionales y 4 de los 5 transversales están VERIFICADOS localmente con pruebas ejecutadas; RT-C05-04 (CI) está IMPLEMENTADO con su equivalente local en verde.
- **GO global: pendiente.** Requiere commit, push y PR autorizados, CI remota en verde (cuatro jobs) y despliegue de Pages con las URL de la Clase 05 respondiendo 200. No se hizo commit, push ni PR.

## Quality gates

| Gate | Estado | Evidencia |
|---|---|---|
| QG-01 Arquitectura | Cumple | `static.test` (sin datos de clase en `shared/`); clase sintética 99 sin cambios; `repaso.js` genérico con datos en `curso-repaso.js` |
| QG-02 Contratos | Cumple | `validate-content` ok en cinco clases |
| QG-03 Unitarias y PDF | Cumple | 9/9; Python 13/13; `verify-guide-code` 03/04/05 sin discrepancias |
| QG-04 E2E | Cumple (local) | 281/281, incluidos teclado, foco, enlaces profundos, subdirectorio y móvil |
| QG-05 Visual | Cumple | 75 diapositivas×vista sin desborde; 390×844 en cinco clases; un recorte interno detectado por inspección y corregido |
| QG-06 Académica | Cumple | Revisión independiente: citas verificadas contra las fuentes; sin CRÍTICO/ALTO |
| QG-07 Adversarial | Cumple | 0 CRÍTICO, 0 ALTO; MEDIO corregido y re-verificado |
| QG-08 Trazabilidad y seguridad | Cumple | Matriz al día; sin secretos ni datos personales en lo nuevo; `.impeccable/` fuera del commit |

## Riesgos reales

1. CI remota no ejecutada: el `--check` del fixture no se ha corrido en Linux (riesgo bajo de diferencia de libm) y `experimentos.py --check` depende de scikit-learn 1.8.0 fijado.
2. Google Colab y pandas 3.x real no verificados (declarado en notebook y `docs/compatibilidad.md`).
3. AUC de I2 sensible al redondeo de probabilidades saturadas (0,5733 a 4 decimales; 0,5867 exacto); declarado, conclusión estable.
4. La opción correcta es la más larga en 35 % de las preguntas de la Clase 05 (riesgo bajo de pista involuntaria).
5. W4 se diseñó con coeficiente −0,9 (no −0,45) para que la caída de F1 superara 0,10; documentado en `dataset.json._generacion` y declarado «ventanas construidas para ilustrar».

## Evaluación acumulada de las cinco clases

| Clase | Fase | Estado | Contenido | Verificación |
|---|---|---|---|---|
| 01 Adquisición y exploración | 1–2 | Publicada (main) | 57 conceptos, 24 ampliaciones, 54 preguntas | CI y Pages en fases previas |
| 02 Transformación y gobernanza | 3A | Publicada (main) | 26 / 29 / 45 | CI y Pages |
| 03 Calidad e integridad | 3B | Publicada (main) | 39 / 31 / 52 | CI y Pages; referencia independiente |
| 04 Integración y arquitectura | 3C | Publicada (main, PR #5) | 53 / 27 / 54 | CI (rama y main) y Pages |
| 05 Gobernanza avanzada e IA | 3D | Lista en la rama, sin commit | 57 / 25 / 65 | Local completo; CI y Pages pendientes |

El curso cubre las cinco sesiones del calendario con 232 conceptos, 136 ampliaciones y 270 preguntas formativas, una guía PDF y un notebook por clase, y el repaso global. Las clases 03, 04 y 05 comparten el patrón de reproducibilidad (fuente canónica, referencia independiente, motor separado, `--check`).

## Tareas para la fase de cierre general (propuestas, no realizadas)

- Verificación manual de los cinco notebooks en Google Colab y, con autorización de dependencias, en pandas 3.x real.
- Revisión con lector de pantalla real (NVDA) de presentación, Estudio, simulaciones y repaso.
- Equilibrio de la longitud de opciones en los bancos de preguntas de las cinco clases.
- Coherencia terminológica entre clases (por ejemplo, rótulos de roles y de dimensiones de calidad) y enlaces cruzados entre ampliaciones.
- Exportar `proporciones` del motor de la 05 para que el monitor no la recalcule (sugerencia del agente de interfaz).
- Capacidades futuras que siguen en el roadmap: integración con Data Visual Lab, empresa agéntica y evaluación asistida privada.

## Commits propuestos (pendientes de autorización)

1. `feat(shared): indicador de contenido desplazable y sugerencia de modo Estudio en móvil` — `shared/presentation/*`, `tests/e2e/transversal.spec.js`.
2. `fix(c04): grupos de la diapositiva 22 distinguibles sin color` — `scripts/c04/*`, `clases/04/presentacion.html`.
3. `feat(site): repaso global de la asignatura` — `repaso.html`, `curso-repaso.js`, `shared/site/repaso.js`, `shared/site/site.css`, `index.html`, `tests/unit/repaso.test.mjs`, `tests/e2e/repaso.spec.js`.
4. `feat(c05): datos, experimentos, referencia y motor` — `tests/support/c05_*`, `tests/fixtures/c05/`, `scripts/c05/experimentos.py`, `clases/05/datos.js`, `experimentos-datos.js`, `gobernanza-motor.js`, `tests/unit/c05-motor.test.mjs`.
5. `feat(c05): contenido, presentación, simulaciones, guía y notebook` — resto de `clases/05/`, `scripts/c05/` (salvo experimentos), `tests/e2e/c05-simulaciones.spec.js`, `tests/test_c05_notebook_data.py`.
6. `feat: publicar la Clase 05 y ampliar CI` — `curso.js`, `.github/workflows/checks.yml`, `tests/e2e/site.spec.js`, `tests/unit/search.test.mjs`, `tests/test_guide_pdf.py`.
7. `docs: cierre de la Fase 3C y documentación de la Fase 3D` — `docs/`, README, CLAUDE.md, AGENTS.md.
