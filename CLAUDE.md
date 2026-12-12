# CLAUDE.md · Plataforma académica de Gobernanza de Datos

Este archivo complementa `AGENTS.md` (reglas compartidas con cualquier agente) y lo amplía para sesiones de Claude Code. Si hay conflicto, prevalecen las instrucciones explícitas del usuario, luego `AGENTS.md` y después este documento.

## Propósito

Portal estático para la asignatura *Adquisición, Gestión y Gobernanza de Datos*. Publica en GitHub Pages (subdirectorio `/Data_Science_Governance/`) presentaciones 16:9, modo Estudio, ampliaciones, autoevaluación formativa, biblioteca, glosario, búsqueda local, progreso anónimo y Guías de repaso y apoyo en PDF. Debe funcionar abriendo los HTML con `file://` y bajo un subdirectorio, sin servidor ni compilación.

## Organización de agentes

- **Opus (arquitecto):** decide arquitectura, contratos, prioridades y cierre; integra y verifica todo lo que entregan otros agentes antes de declararlo terminado.
- **Sonnet (ingeniería senior):** contenido académico extenso, suites de prueba, revisiones independientes y adversariales. Cada encargo declara archivos permitidos, criterios de aceptación y formato del informe.
- **Haiku (opcional):** inventarios de solo lectura y comprobaciones mecánicas.
- Ninguna delegación se da por hecha sin su informe real y sin verificación posterior (pruebas, validador o inspección). Dos agentes no escriben el mismo archivo a la vez.

## Arquitectura

| Capa | Archivos | Responsabilidad |
|---|---|---|
| Manifiesto del curso | `curso.js` | Clases publicadas/planificadas, fechas, archivos de datos por clase. |
| Datos de clase | `clases/<n>/config.js`, `temas.js`, `conocimiento.js`, `ampliaciones.js`, `preguntas.js`, `guia-paginas.js` (generado) | Todo el contenido académico, declarado con `AcademicRegistry.define('<n>', {...})`. |
| Registro y contratos | `shared/course/registry.js`, `docs/fases/02/contratos.md` | Fusión de partes, `validate()` de temas, diapositivas, conceptos, ampliaciones y preguntas. |
| Motor de presentación | `shared/presentation/deck.js`, `deck.css`, `blocks.js`, `academic.js`, `academic.css` | Navegación, diálogos con trampa y retorno de foco, ampliaciones, modo Estudio, temporizadores, enlaces profundos. Sin datos de clase. |
| Componentes | `shared/timer/`, `shared/quiz/`, `shared/progress/`, `shared/code-editor/` | `AcademicTimer`, `AcademicQuiz`, `AcademicProgress`, `AcademicCode`. |
| Biblioteca y portal | `shared/library/`, `shared/site/`, `biblioteca/`, `index.html`, `progreso.html`, `repaso.html`, `curso-repaso.js` | Índice y búsqueda local, glosario, portal, progreso y repaso global (datos de nivel curso en `curso-repaso.js`; reutiliza el banco de preguntas de cada clase). |
| Simulaciones | `clases/<n>/simulaciones.js` | Propias de cada clase; exponen `AcademicSimulations.stop()`. |
| Guía PDF | `clases/<n>/guia-repaso.md`, `guia.config.json`, `scripts/build-guide-pdf.py` | Fuente única Markdown → PDF, alias y mapa sección→página. |

`shared/` nunca contiene contenido de una clase concreta (lo comprueba `tests/unit/static.test.mjs`). La clase sintética `tests/fixtures/clase-99/` demuestra que el motor monta otra clase sin cambios.

## Estándares

- **Ingeniería:** JavaScript clásico en IIFE, rutas relativas, sin dependencias de ejecución ni llamadas externas. Contenido dinámico tratado como datos (`textContent`, bloques tipados). No parches encadenados ni redefinición de funciones globales: se corrige el módulo dueño.
- **Visual:** fondo negro, contraste alto, acento cian moderado, 16:9 en presentación, foco visible, sin desbordes a 1280×720, 1366×768, 1920×1080 y 390 px de ancho; respetar `prefers-reduced-motion`. Ver `docs/estandar-visual.md`.
- **Pedagógico:** cada ampliación académica tiene *Fundamentos*, *Aplicación* y *Repaso* con contenido específico de su diapositiva; las preguntas tienen justificación, retroalimentación por opción y concepto asociado; las simulaciones declaran sus límites. Las guías públicas se llaman siempre «Guía de repaso y apoyo». Ver `docs/estandar-pedagogico.md`.
- **Privacidad:** sin secretos, datos personales, entregas, calificaciones ni telemetría. El progreso vive solo en `localStorage` del navegador.

## Convenciones de contenido

- Identificadores en kebab-case y estables (se usan en URL y en `localStorage`).
- Un concepto se define una sola vez en `conocimiento.js`; ampliaciones, Estudio, biblioteca y glosario lo referencian por id.
- Bloques admitidos en ampliaciones: `p`, `h`, `list`, `table`, `code`, `flow`, `callout`, `question`, `references`, `formula`; negrita `**…**` y código `` `…` `` en línea.
- Tras editar datos de una clase: `node tests/support/validate-content.mjs`.
- Tras editar `guia-repaso.md`: `python scripts/build-guide-pdf.py` (regenera PDF, alias y `guia-paginas.js`).
- Las cifras de simulaciones salen de una fuente canónica (`tests/fixtures/<cNN>/dataset.json`) y de una referencia independiente (`tests/support/<cNN>_reference.py --check` → `expected.json`); el contenido no escribe cifras a mano. Los generadores de una clase se versionan en `scripts/` (nunca solo en `tmp/`); el código de las guías se comprueba con `python scripts/verify-guide-code.py <NN>`.
- La escala del escenario usa el bloque contenedor inicial (`clientWidth`), no `innerWidth`; los cambios de maquetación se prueban con emulación móvil real (`tests/e2e/mobile.spec.js`).
- Contenedores desplazables (código, tablas): usar `.editor-code`, `[role="region"][tabindex="0"]` o `[data-scroll-hint]` para que `deck.js` muestre el indicador de contenido restante. Ninguna distinción solo por color (forma, etiqueta o patrón).
- Resultados de modelos (scikit-learn) se precalculan con un script versionado (`scripts/<cNN>/experimentos.py --check`) y la interfaz lo declara; el navegador no entrena. Las cifras del contenido las insertan los generadores desde `expected.json` (Clase 05: `scripts/c05/`).

## Git

- Trabajar en ramas `feat/…`, nunca en `main`. Commits pequeños con mensajes convencionales (`feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`).
- `commit`, `push`, `reset`, `clean`, `rebase`, borrado de ramas, `--force` y PR requieren autorización explícita del usuario; una autorización no es permanente. No fusionar en `main` ni alterar el despliegue público sin aprobación.

## Pruebas

```powershell
npm run test:unit
```
```powershell
node tests/support/validate-content.mjs
```
```powershell
python -m unittest tests/test_guide_pdf.py
```
```powershell
npx playwright test
```

Playwright (devDependency) sirve el sitio bajo `/Data_Science_Governance/` con `tests/support/server.mjs`, usa Chrome del sistema localmente y Chromium en CI, y controla relojes en las pruebas de temporizador. CI: `.github/workflows/checks.yml`.

## Quality gates

| Gate | Condición |
|---|---|
| QG-01 | Arquitectura: `shared/` sin datos de clase; clase sintética monta con el mismo motor. |
| QG-02 | Contratos: `validate-content` sin errores. |
| QG-03 | Unitarias y PDF en verde. |
| QG-04 | E2E en verde, incluidos teclado, foco, enlaces profundos y subdirectorio. |
| QG-05 | Evidencia visual en las cuatro resoluciones sin desbordes ni regresiones. |
| QG-06 | Revisión académica sin hallazgos CRÍTICO/ALTO abiertos. |
| QG-07 | Revisión adversarial sin CRÍTICO/ALTO abiertos y con re-verificación. |
| QG-08 | Matriz de trazabilidad, documentación y seguridad (sin secretos ni datos personales) al día. |

## Eficiencia de modelos

Usar búsquedas dirigidas antes de abrir archivos completos; delegar a Sonnet contenido extenso o revisiones con un encargo acotado; reservar Opus para decisiones e integración; usar Haiku para inventarios. No leer archivos generados grandes (`ampliaciones.js`, PDF) salvo para la tarea concreta.

## Procedimiento de cierre

1. Regresión completa sin ediciones concurrentes (comandos de *Pruebas*).
2. `git status` y `git diff` revisados; búsqueda de secretos y datos personales.
3. Matriz `docs/fases/<n>/matriz-trazabilidad.md` con estado final basado en evidencia (IMPLEMENTADO ≠ VERIFICADO).
4. Actualizar `docs/bitacora.md`, `docs/roadmap.md`, `docs/arquitectura.md` y README si cambió algo visible.
5. Informe de cierre con veredicto GO / CONDITIONAL GO / NO-GO y riesgos reales.
