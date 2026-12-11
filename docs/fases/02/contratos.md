# Fase 2 · Contratos del modelo académico

Fuente de verdad del formato de datos de cada clase. El validador está en `shared/course/registry.js` (`AcademicRegistry.validate`) y se ejecuta con `node tests/support/validate-content.mjs`.

## 1. Manifiesto del curso (`curso.js`, raíz)

`window.AcademicCourse = { title, classes: [...] }`. Cada clase: `id`, `title`, `date` (ISO), `status` (`published` | `planned`), `summary`, y si está publicada `base` (carpeta relativa a la raíz) y `data` (scripts de datos relativos a `base`). Solo las clases `published` se cargan en biblioteca, glosario, buscador y progreso. Añadir una clase = añadir su carpeta y su entrada; ningún componente de `shared/` cambia.

## 2. Registro por clase

Cada script de datos llama `AcademicRegistry.define('<id>', parte)`. Las listas (`topics`, `slides`, `concepts`, `questions`, `resources`) se concatenan; `expansions` se combina por clave.

### 2.1 Configuración (`config.js`)

| Campo | Contenido |
|---|---|
| `title`, `shortTitle` | Título académico y rótulo breve (`Clase 01`). |
| `presentationMinutes` | Presupuesto del contador de presentación (80 contenido + 10 descanso); debe igualar la suma de minutos de los temas. |
| `session` | Opcional: `{ingreso, contenido, pausa, contingencia, cierre}` en minutos; `contenido + pausa` debe igualar `presentationMinutes`. Se muestra en el diálogo de contadores. |
| `guide` | `{ pdf, label, markdown }` de la Guía de repaso y apoyo. |
| `lab` | `{ href, label }` del notebook. |
| `resources` | Lista `{ id, name, category, href, description, external }`. |
| `topics` | `{ id, name, minutes }` en orden de estudio. |
| `topicStudy` | Mapa `topicId → { intro, objectives[] }` para el modo Estudio (archivo `temas.js`). |
| `slides` | `{ id, topic, title }` en el mismo orden que las `.slide` del DOM; `title` coincide con `data-title`. |

### 2.2 Conceptos (`conocimiento.js`)

`{ id, name, english, aliases[], category, topic, definition, explanation, example, related[], slides[], guideSection, references[] }`. `id` es estable, en minúsculas con guiones y único en todo el curso. `related` y `slides` solo pueden apuntar a identificadores existentes. Biblioteca, glosario, buscador, ampliaciones y preguntas consumen este mismo catálogo: una definición vive en un solo lugar.

### 2.3 Ampliaciones (`ampliaciones.js`)

`expansions[slideId] = { kind, context, concepts[], guide: { section, page }, sections: { fundamentos[], aplicacion[], repaso[] } }`.

- `kind`: `academic` o `administrative` (apertura, pausa, recursos). Las administrativas no fuerzan apartados.
- Bloques permitidos:
  - `{ type:'p', text }` párrafo; admite `**negrita**` y `` `código` ``.
  - `{ type:'h', text }` subtítulo interno.
  - `{ type:'list', items[], ordered? }`.
  - `{ type:'table', caption?, headers[], rows[][] }`.
  - `{ type:'code', language, source, explanation, output? }`.
  - `{ type:'flow', caption?, steps[] }` diagrama de flujo lineal.
  - `{ type:'callout', tone:'info'|'warning'|'error'|'tip', title?, text }` (límites, errores frecuentes, criterios).
  - `{ type:'formula', expression, explanation }`.
  - `{ type:'question', prompt, answer }` pregunta de repaso con respuesta fundamentada (solo en `repaso`).
  - `{ type:'references', items:[{ label, href? }] }`.
- Toda ampliación académica incluye al menos una pregunta en `repaso`.

### 2.4 Preguntas formativas (`preguntas.js`)

`{ id, topic, slide?, difficulty: basica|intermedia|avanzada, type: conceptual|aplicacion|codigo|resultados|arquitectura|caso, prompt, code?, options:[{ text, feedback }], answer, justification, concept }`. Mínimo tres opciones con retroalimentación por opción. Son formativas: no reproducen evaluaciones oficiales ni resuelven la Actividad 1.1.

## 3. Identificadores de navegación

| Destino | URL |
|---|---|
| Diapositiva | `clases/<id>/presentacion.html?diapositiva=<slideId>` |
| Ampliación | `...?diapositiva=<slideId>&ampliacion=1` |
| Tema en Estudio | `...?modo=estudio&tema=<topicId>` |
| Concepto | `biblioteca/index.html?concepto=<conceptId>` |
| Búsqueda | `biblioteca/index.html?q=<texto>&clase=<id>&categoria=<cat>` |
| Glosario | `biblioteca/glosario.html?termino=<conceptId>` |
| Progreso | `progreso.html` |

Los identificadores desconocidos muestran un aviso y conservan un destino válido. Todas las rutas son relativas.

## 4. Almacenamiento local

| Clave | Contenido |
|---|---|
| `academic-progress:v1:<classId>` | `{ visited[], studied[], lastTopic, attempts[{ questionId, correct }] }` |
| `academic-timer:v1:<classId>:<timerId>` | Estado del contador. |

Sin datos personales. Datos corruptos se descartan sin bloquear; la indisponibilidad se informa y la aplicación sigue funcionando en memoria.
