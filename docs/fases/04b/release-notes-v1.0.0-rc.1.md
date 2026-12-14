# Notas de versión · `v1.0.0-rc.1`

> El usuario autorizó el tag y la GitHub Release el 14-dic-2026. El tag apunta al commit de `main` que fusiona la mejora de rendimiento de las animaciones; antes se integraron la Fase 4B (`ae2c652`), los contadores automáticos, las animaciones y la vista Ampliar (`aef643d`).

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
- temporizadores de clase, tema y descanso; el contador de cada tema se inicia o reanuda al entrar en él y se pausa al salir;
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

## Cambios posteriores a la Fase 4B (PR #11 y siguiente)

- **Contadores automáticos por tema:** al cambiar de tema se pausa el contador del que se deja y se inicia o reanuda el del nuevo; solo avanza uno. Abrir la página o un enlace profundo no inicia nada. Los controles manuales se conservan y el contador de la presentación sigue siendo manual.
- **Animaciones:** entrada escalonada de tarjetas (0,34 s), barras de los histogramas de la Clase 05 y puntos de K-Means de la Clase 04. Solo `transform` y `opacity`; desactivadas con `prefers-reduced-motion`.
- **Vista Ampliar:** más padding y texto justificado a todo el ancho del contenedor.
- **Rendimiento de las animaciones:** al navegar rápido (menos de 250 ms entre cambios) la diapositiva entra sin animación de tarjetas, y el HUD de contadores usa `contain: layout style`. En la misma sesión, con CPU×4, el P95 de navegación pasa de 93–95 a 97–98 ms en C04 (sin cambio, dentro del ruido) y de 144–148 a 90–105 ms en C05; la versión anterior a las animaciones dio 96–111 y 101–135 ms. Escritorio sin cambios (P95 ≈33 ms). Las mediciones de esta sesión son más lentas que las de la Fase 4B: no se comparan entre sesiones.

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

- La navegación de C05 con CPU×4 y 80 ms entre pulsaciones tuvo en la Fase 4B un P95 de 136–156 ms, por la primera visita a la diapositiva 3. Tras la mejora de las animaciones, en una sesión distinta, dio 90–105 ms; el ruido entre sesiones es alto y el objetivo de 100 ms no se considera garantizado. A ritmo de aula (segundos por diapositiva), la misma transición pinta en 71–82 ms.
- Una navegación aislada a una diapositiva con tarjetas conserva su animación y el coste de estilo y pintura asociado; solo se omite al navegar rápido.
- El precalentado sube la latencia de activación con CPU×4 y navegación muy rápida: un máximo de ~330 ms frente a ~100 ms. Es el mismo layout desplazado en el tiempo. En escritorio no hay regresión.
- La biblioteca tarda unos 4 s en producción con CPU×4 y red lenta. El índice compacto queda propuesto, no implementado.
- No se ha probado con un lector de pantalla y no se declara conformidad WCAG.
- Los textos académicos se revisaron con agentes: no hay revisión humana. Hay preguntas que esperan el VoBo del docente (`revision-preguntas.md`).
- Las fechas de las evaluaciones son las del calendario del portal y deben confirmarse en el aula virtual.
- Excluir rutas del sitio desplegado **no las hace privadas**: `docs/`, `scripts/` y `tests/` siguen siendo públicos en el repositorio.

## Recuperación

Revierte en `main` mediante un PR y Pages redespliega solo; nunca reescribas el historial. Mientras tanto, usa la copia local. Procedimiento completo en `docs/fases/04b/recuperacion-y-proteccion.md`.
