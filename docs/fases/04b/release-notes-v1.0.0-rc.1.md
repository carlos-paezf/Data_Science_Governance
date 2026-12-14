# Notas de versión propuestas · `v1.0.0-rc.1`

> **Propuesta.** El tag y la GitHub Release no se han creado; requieren autorización expresa. El tag debe apuntar al commit de `main` resultante de fusionar la Fase 4B: `ae2c652`, con CI de `main` 49288703829 en verde y smoke 330/330 en producción (14-dic-2026).

## Qué es

Primera versión candidata de la plataforma académica de *Adquisición, Gestión y Gobernanza de Datos*. Es un sitio estático que funciona en GitHub Pages bajo `/Data_Science_Governance/` y también abriendo los HTML como archivos locales, sin servidor ni compilación.

## Funcionalidades

**Cinco clases publicadas (01–05).** Cada una incluye:
- presentación 16:9;
- modo Estudio;
- ampliaciones con Fundamentos, Aplicación y Repaso;
- autoevaluación formativa con justificación y retroalimentación por opción;
- simulaciones propias con montaje perezoso;
- Guía de repaso y apoyo en PDF;
- notebook de laboratorio;
- página de recursos.

**Funciones transversales:**
- biblioteca, glosario y búsqueda local con un índice común;
- repaso global;
- progreso anónimo, que solo se guarda en `localStorage`;
- temporizadores de clase, tema y descanso;
- enlaces profundos;
- `?precargar=todas` para preparar la sesión.

## Cambios desde la Fase 4 (`51228a1`)

- **Rendimiento (RC-03):**
  - precalentado ocioso del layout de la diapositiva siguiente;
  - P95 de navegación con CPU×4: C04 de 165–167 a 79–88 ms; mejora del 11 % al 50 % en todas las clases;
  - con escritorio, P95 de 35–36 ms.
- **Accesibilidad:**
  - el descanso de la Clase 01 anuncia su fin con `aria-live` (D-01), igual que las clases 02–05;
  - la leyenda «Referencia (rayado)» de la Clase 05 alcanza contraste AA;
  - nueva auditoría de contraste (`scripts/smoke/contrast-audit.mjs`).
- **Contenido académico:**
  - RC-07: 15 opciones de autoevaluación sin relleno ni pistas. No cambian ids, respuestas, enunciados ni conceptos, y el progreso previo se conserva.
  - RC-08: coherencia transversal. Se añade una salvedad a las fechas, se rotula Data Custodian como ampliación externa, se precisan los papeles de Owner y Steward, se separa «Precision» de la exactitud y se retiran dos restricciones y un criterio que las actividades no exigían.
- **Operación:**
  - smoke test de producción (`scripts/smoke/pages-smoke.mjs`);
  - ensayo técnico de clase (`scripts/smoke/rehearsal.mjs`);
  - perfilador de navegación (`scripts/performance/profile-nav.mjs`).
- **Documentación:** roadmap en seis etapas, matriz de compatibilidad, procedimiento de recuperación y propuesta de protección de `main`.

## Pruebas

En local, antes de la fusión:

| Prueba | Resultado |
|---|---|
| Unitarias | 10/10 |
| `validate-content` | ok |
| Guía PDF | 7/7 |
| Notebooks (`REQUIRE_NOTEBOOKS=1`) | 13/13 |
| Playwright | 338/338 (incluye TRV-08 en cinco clases y TRV-09) |
| Smoke de producción | 330/330 sobre `51228a1` |
| Ensayo de la Clase 01 | 16/16 en `file://`, servidor local y `python -m http.server` |
| Contraste | 0 combinaciones bajo AA |

En remoto, los cuatro jobs de `.github/workflows/checks.yml` pasaron en el PR #9 (49145904663, 338 passed) y en `main` tras la fusión (49288703829).

## Compatibilidad

| Entorno | Estado |
|---|---|
| Chrome de escritorio | Verificado |
| Ancho de 390 px (emulación móvil) | Verificado |
| `file://` | Verificado |
| Python 3.13 + pandas 2.3.3 (local y CI) | Verificado |
| Cadenas con el comportamiento de pandas 3 (`future.infer_string`) | Emulado |
| pandas 3 real | **Pendiente** |
| Google Colab | **Pendiente** |
| Firefox, Safari y dispositivos reales | **Pendiente** |

Detalle en `docs/fases/04b/compatibilidad.md`.

## Uso sin conexión

1. Descarga el repositorio en el commit del tag (ZIP de la Release).
2. Abre `index.html` con doble clic.
3. Si hace falta servidor, ejecuta `python -m http.server 8765 --bind 127.0.0.1` en la carpeta raíz y abre `http://127.0.0.1:8765/`.

Los PDF y los notebooks se abren directamente desde `clases/<n>/`.

## Preparar una clase

La víspera, ejecuta estas dos comprobaciones:

```powershell
node scripts/smoke/pages-smoke.mjs --browser
```
```powershell
node scripts/smoke/rehearsal.mjs --clase 01
```

Después, abre `clases/<n>/presentacion.html?precargar=todas` y recorre las diapositivas. Ten los PDF en el equipo.

## Limitaciones conocidas

- La navegación de C05 con CPU×4 y 80 ms entre pulsaciones tiene un P95 de 136–156 ms. La causa es la primera visita a la diapositiva 3, que se alcanza 80 ms después de la primera pulsación. A ritmo de aula (segundos por diapositiva), la misma transición pinta en 71–82 ms.
- El precalentado sube la latencia de activación con CPU×4 y navegación muy rápida: un máximo de ~330 ms frente a ~100 ms. Es el mismo layout desplazado en el tiempo. En escritorio no hay regresión.
- La biblioteca tarda unos 4 s en producción con CPU×4 y red lenta. El índice compacto queda propuesto, no implementado.
- No se ha probado con un lector de pantalla y no se declara conformidad WCAG.
- Los textos académicos se revisaron con agentes: no hay revisión humana. Hay preguntas que esperan el VoBo del docente (`revision-preguntas.md`).
- Las fechas de las evaluaciones son las del calendario del portal y deben confirmarse en el aula virtual.
- Excluir rutas del sitio desplegado **no las hace privadas**: `docs/`, `scripts/` y `tests/` siguen siendo públicos en el repositorio.

## Recuperación

Revierte en `main` mediante un PR y Pages redespliega solo; nunca reescribas el historial. Mientras tanto, usa la copia local. Procedimiento completo en `docs/fases/04b/recuperacion-y-proteccion.md`.
