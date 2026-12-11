# Adquisición, Gestión y Gobernanza de Datos

Plataforma académica estática para la Especialización en Ciencia de Datos.

## Uso

Abre `index.html` en Chrome o Edge. No requiere instalación ni servidor. En el portal, la Clase 01 ofrece Modo Presentación, Modo Estudio, Guía de repaso y apoyo, laboratorio y biblioteca de recursos. Para GitHub Pages se publica la raíz del repositorio.

La biblioteca permite buscar conceptos, temas y recursos y consultar el glosario. El progreso es anónimo y permanece en el almacenamiento local del navegador: visitar un tema y marcarlo como estudiado son acciones distintas. El reinicio del portal afecta únicamente la clase indicada; no mide aprendizaje por tiempo de navegación.

## Verificación rápida

1. Abre el portal y confirma los enlaces de Clase 01.
2. En la presentación, navega con flechas, abre Ampliar y alterna Modo Estudio.
3. Inicia, pausa y reinicia los cronómetros de presentación y tema; recarga para comprobar persistencia local.
4. Ejecuta el notebook con su muestra sintética antes de cargar un CSV real manualmente.

## Estructura

- `clases/01/`: presentación, Guía de repaso y apoyo, laboratorio y recursos de Clase 01. `guion.md` y `guion.pdf` se conservan como rutas de compatibilidad; la fuente canónica es `guia-repaso.md` y el PDF se regenera con `python scripts/build-guide-pdf.py`.
- `shared/`: temporizador, cuestionario y capa de estudio reutilizables.
- `biblioteca/`: catálogo navegable, glosario y búsqueda local.
- `tests/`: pruebas de contratos y comportamiento; las pruebas HTML que reinician progreso deben ejecutarse con un perfil de navegador aislado.
- `docs/`: arquitectura, estándares, criterios y roadmap.

No se incluyen credenciales, datos personales, calificaciones ni documentos institucionales restringidos. Las clases 02–05 están planificadas; no existen aún enlaces a material no publicado.
