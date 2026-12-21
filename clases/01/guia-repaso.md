# Guía de repaso y apoyo

## Clase 01 — Adquisición y exploración de datos

Versión 4.0 · Especialización en Ciencia de Datos · 14 de diciembre de 2026

## Cómo utilizar esta guía

Esta guía pública permite estudiar los fundamentos de la Clase 01 sin haber asistido a la sesión. Acompaña las 24 diapositivas, las ampliaciones conceptuales y el laboratorio interactivo; puedes recorrerla en el orden propuesto o consultar el bloque que necesites. Los ejemplos técnicos y las actividades formativas ayudan a conectar definición, procedimiento, evidencia y decisión. Las profundizaciones vinculadas a las diapositivas 6, 9, 11–12, 13–14, 17–19 y 20 son opcionales: sirven para ampliar comprensión sin sustituir la práctica con datos reales.

**Resultados de aprendizaje.** Al terminar el repaso podrás distinguir dato, información y evidencia; formular requerimientos de adquisición; comparar Batch, Streaming y Microbatch; relacionar almacenamiento con patrones de uso; y ejecutar un diagnóstico inicial de estructura, tipos, faltantes, duplicados y cardinalidad.

**Base documental.** El eje conceptual se apoya en el capítulo 1, §§ 1.4–1.5, del libro «Adquisición, gestión y gobernanza de datos» y en la descripción y rúbrica de la actividad 1.1. Los desarrollos técnicos, diagramas, casos, preguntas y ejemplos de esta guía son elaboraciones didácticas propias. Los ejemplos de programación no son resultados obtenidos del CSV real de Kaggle. La muestra de la diapositiva 20 se reproduce exactamente y sus resultados se verifican con Pandas.

**Idea transversal.** Antes de decidir qué algoritmo utilizar, es necesario establecer qué representa cada dato, de dónde proviene, cómo se obtuvo, qué limitaciones tiene y qué evidencia permite utilizarlo. El proyecto de abandono de clientes servirá como hilo conductor.

| Bloque | Diapositivas | Contenido |
|---|---|---|
| Apertura | 01–03 | Problema, alcance y evaluación |
| Fundamentos | 04–06 | Significado, ciclo de vida, adquisición |
| Fuentes y prácticas | 07–10 | Tipos, formatos, mecanismos, calidad |
| Procesamiento | 11–12 | Batch, streaming, métricas y simulación |
| Contexto | 13–14 | Almacenamiento y recuperación |
| Pausa y práctica | 15–20 | Telco, perfilamiento, Python |
| Cierre | 21–23 | Entrega, comprensión y recursos |
| Reserva | 24 | Saturación, colas y contrapresión |

===
## 01–03. El problema antes que la tecnología

**Resultado de aprendizaje:** relacionar una necesidad empresarial con una pregunta analítica, requerimientos de datos y una decisión sustentada. Referencia: diapositivas 1 a 3 y ruta general de aprendizaje.

### Conceptos teóricos

La ciencia de datos combina métodos estadísticos, computacionales y conocimiento del dominio para extraer evidencia útil. La ingeniería de datos desarrolla los procesos que permiten obtener, transformar y entregar esa evidencia. La gestión de datos incluye las prácticas operativas para conservarlos, recuperarlos y utilizarlos. La gobernanza establece quién puede decidir sobre ellos, bajo qué políticas y con qué responsabilidades. Las cuatro perspectivas se complementan; no son etapas aisladas ni sinónimos.

El primer paso consiste en delimitar el problema. Una empresa de telecomunicaciones quiere comprender el abandono de clientes (churn). Puede estudiar cuántos se fueron, qué características se asocian con la salida o quién podría abandonar en un período futuro. Son objetivos diferentes: descriptivo, exploratorio y predictivo. Cambian las variables requeridas y el corte temporal de observación.

FLOW: Pregunta empresarial | Unidad de análisis | Datos necesarios | Evidencia | Decisión

La unidad de análisis define qué representa una observación: cliente, contrato, factura o cliente-mes. Si la pregunta es cuántos clientes se fueron, contar facturas no equivale a contar personas. Un cliente podría tener varios contratos. El período de referencia también importa: abandono durante un mes, durante un año o desde la contratación no son el mismo indicador.

### Ejemplo y precisión técnica

Para predecir el abandono del próximo mes, la fecha de cancelación del mes siguiente no debería usarse como atributo de entrada: sería información futura. La variable objetivo puede construirse con ese resultado histórico para entrenar, pero las variables predictoras deben estar disponibles al momento en que se realizaría la predicción. Esta distinción evita la fuga de información (data leakage).

**Pregunta:** ¿Es suficiente contar con miles de registros para construir un modelo confiable? No. Importan la cobertura de la población, representatividad, unidad de análisis, significado, calidad y oportunidad de la información.

### Ruta académica

La actividad 1.1 se entrega el 27 de diciembre (40 %), la actividad 2.1 el 19 de enero (50 %) y el cuestionario final (10 %) estará disponible del 20 al 22 de enero. Los foros son formativos. Estas fechas proceden del calendario del curso de este portal; confírmalas en el aula virtual. Esta guía ayuda a iniciar el diagnóstico de la actividad 1.1; los tratamientos de limpieza, consultas y gobernanza se desarrollan en las unidades siguientes.

===
## 04. Dato, información, conocimiento y evidencia

### Conceptos teóricos

Un dato es una representación registrada de una observación, medición o hecho. Puede ser un número, una categoría, un texto, una imagen o una señal. No es necesariamente verdadero: puede estar incompleto, mal medido o representar un hecho ficticio. La información surge cuando el dato tiene contexto y significado, es decir, sabemos qué representa, a qué entidad pertenece y bajo qué condiciones se obtuvo. El conocimiento surge al interpretar información y relacionarla con el dominio para formular conclusiones o hipótesis fundamentadas.

FLOW: Dato: 85 | Contexto: cargo mensual USD | Información: cliente C02 | Hipótesis: relación con abandono

El ejemplo de 85 de la diapositiva no indica por sí solo una cantidad monetaria. Puede representar una edad, un código o una duración. Al especificar que corresponde al cargo mensual del cliente C02 expresado en USD, el número adquiere significado. Al contrastarlo con otros clientes, antigüedad y abandono podemos estudiar una relación. Esto todavía no demuestra causalidad.

### Contexto y metadatos

Los metadatos describen aspectos de los datos: nombre del atributo, tipo, unidad, origen, fecha de actualización, significado, restricciones, responsable o versión. Un diccionario de datos reúne definiciones de campos y facilita que distintas personas interpreten un atributo de forma equivalente. Un catálogo de datos va más allá: ayuda a descubrir activos, conocer propietarios, documentación y relaciones entre fuentes.

| Elemento | Ejemplo | Pregunta que resuelve |
|---|---|---|
| Valor | 85 | ¿Qué se registró? |
| Atributo | MonthlyCharges | ¿Qué representa? |
| Unidad | USD al mes (ejemplo) | ¿En qué escala? |
| Entidad | C02 | ¿A quién corresponde? |
| Corte | Mes observado | ¿Cuándo es válido? |
| Procedencia | Sistema de facturación | ¿De dónde viene? |

### Actividad de repaso

Observa el valor `85` y escribe al menos dos significados posibles. Después añade el atributo `MonthlyCharges`, la unidad y el cliente C02. Comprueba que no puede compararse directamente con otro valor de 85 en pesos colombianos: se necesita una unidad común y una regla de conversión con fecha o tasa pertinente. Finalmente, diferencia observación, asociación e inferencia causal. Una asociación entre cargos y abandono podría estar explicada por tipo de contrato, antigüedad u otras variables.

**Idea para recordar:** los datos no hablan por sí mismos; el contexto permite interpretarlos y la evidencia permite justificar conclusiones.

===
## 05. Ciclo de vida del dato

El libro «Adquisición, gestión y gobernanza de datos» sitúa la adquisición al inicio del ciclo y la gestión en el conjunto de prácticas que permiten localizar, acceder, procesar y reutilizar datos. Para la clase, se representa una secuencia simplificada de seis etapas. No constituye una norma universal ni un flujo necesariamente lineal.

FLOW: Adquirir | Almacenar | Procesar | Analizar | Usar | Disponer

| Etapa | Qué ocurre | Ejemplo de una venta |
|---|---|---|
| Adquisición | Capturar o extraer información | Recibir T001 del sistema de ventas |
| Almacenamiento | Persistir y organizar | Guardar registro y procedencia |
| Procesamiento | Validar, limpiar y transformar | Estandarizar moneda y fecha |
| Análisis | Consultar e interpretar | Calcular ventas por período |
| Uso | Entregar evidencia a un consumidor | Planificar inventario |
| Disposición | Archivar, retener o eliminar | Aplicar política de conservación |

### Procesos transversales

**Calidad:** evalúa adecuación al propósito. Puede haber validaciones en el origen, durante la integración y antes de publicar resultados. **Seguridad:** protege confidencialidad, integridad y disponibilidad; incluye autenticación, autorización, cifrado y trazabilidad de accesos. **Gobernanza:** define reglas de decisión y responsables para todo el ciclo, incluyendo estándares, acceso, clasificación y retención.

El ciclo tiene retroalimentación. Si un indicador resulta inexplicable, el analista puede descubrir que el origen omite ciertas operaciones. Será necesario regresar a la adquisición, modificar el contrato de datos o incorporar otra fuente. Corregir en una capa analítica puede ser útil, pero si el defecto está en el origen conviene gestionar su solución allí cuando sea viable. Una corrección posterior debe conservar evidencia del cambio.

### Ejemplo para la diapositiva interactiva

Selecciona cada nodo y sigue una única venta. El registro inicial tiene identificador, importe y fecha; el almacenamiento conserva su procedencia; el procesamiento valida la fecha; el análisis agrupa ventas; el área de negocio decide inventario; y una política de retención determina el destino del histórico. Si se elimina una venta sin conservar su evidencia, una auditoría posterior puede quedar limitada.

**Pregunta:** ¿La disposición equivale siempre a borrar? No. Puede incluir archivado, anonimización o eliminación autorizada; depende de la finalidad y las obligaciones aplicables. Conservar indefinidamente todos los datos tampoco es una regla apropiada.

===
## 06. Adquisición de datos: requerimientos, fuentes y viabilidad

Referencia conceptual: libro «Adquisición, gestión y gobernanza de datos», § 1.4.1. La adquisición determina dónde obtener la información y por qué se necesita. El material institucional estructura el proceso en identificación de requerimientos, identificación de fuentes y evaluación de viabilidad y calidad. En la práctica, la captura técnica debe responder a esas decisiones.

FLOW: Requerimientos | Identificar fuentes | Evaluar viabilidad | Capturar | Registrar evidencia

### 1. Identificar requerimientos

Precisar propósito, variables, granularidad, rango temporal, cobertura, frecuencia de actualización, disponibilidad y restricciones de uso. Los requisitos funcionales describen qué información hace falta; los no funcionales expresan condiciones como seguridad, oportunidad, confiabilidad y capacidad. No es lo mismo adquirir una tabla mensual de ventas para un informe que recibir eventos individuales para una alerta en segundos.

### 2. Identificar fuentes

Determinar qué sistema genera cada atributo, quién es responsable, qué versiones existen y cuál es la fuente autorizada para cada concepto. Una tabla exportada y el sistema que la origina no deben tratarse automáticamente como fuentes independientes. Si dos fuentes discrepan, definir una política de precedencia y conservar evidencia de la discrepancia.

### 3. Evaluar viabilidad y calidad

Examinar disponibilidad, permisos, licencia, formato, estabilidad, cobertura, costo de adquisición y posibles sesgos. Verificar si la frecuencia y granularidad sirven para la decisión. Una fuente pública no garantiza libre reutilización para todos los fines. El libro llama la atención sobre protección de datos personales y cumplimiento desde esta etapa. La aplicación de requisitos jurídicos específicos debe revisarse según el contexto; aquí se enseña el principio de uso autorizado y minimización.

| Requisito | Ejemplo aplicado al abandono |
|---|---|
| Entidad | Cliente o contrato, según la pregunta |
| Atributos | Antigüedad, cargo, tipo de contrato, abandono |
| Corte | Datos observables antes del resultado |
| Origen | CRM y facturación, según catálogo |
| Frecuencia | Mensual para análisis histórico; otra según objetivo |
| Restricciones | Acceso autorizado, datos mínimos necesarios |

**Pregunta:** ¿Debemos adquirir el documento de identidad para una tasa agregada de abandono? Normalmente no. Puede bastar una clave técnica o seudonimizada si se requiere vincular registros. La disponibilidad de un atributo no justifica recopilarlo.

===
## 06. Profundización: diseñar una adquisición confiable

Antes de programar una extracción, conviene definir un **contrato de datos**: un acuerdo sobre qué se entrega, cómo se interpreta, qué condiciones deben cumplirse y quién responde cuando cambian. No se reduce a un esquema técnico. Debe identificar la entidad, granularidad, semántica de los atributos, formatos, reglas, frecuencia y expectativas de disponibilidad. Un contrato formal puede expresarse en un documento, una especificación de API o un esquema versionado acompañado de reglas de negocio.

FLOW: Necesidad de negocio | Contrato | Extracción | Controles | Evidencia y entrega

### Granularidad y ventanas temporales

Considera dos tablas ficticias: `clientes`, con una fila por cliente, y `facturas`, con una fila por factura. Si C01 tiene tres facturas, unir ambas tablas producirá tres filas de C01. No es un error si el resultado tiene granularidad de factura; sí lo sería contar esas tres filas como tres clientes distintos. Para analizar abandono, primero se define la unidad cliente o contrato y, si procede, se agregan las facturas al período de observación.

El tiempo exige distinguir **fecha de ocurrencia** (cuándo sucedió el hecho), **fecha de registro** (cuándo se guardó) y **fecha de adquisición** (cuándo lo recibimos). Una venta del día 1 que se registra el día 3 puede quedar fuera de una extracción que solo revise la fecha de venta del día 3. El criterio temporal de extracción y el del indicador no necesariamente coinciden.

### Evidencias mínimas de una adquisición

| Evidencia | Qué permite comprobar |
|---|---|
| Fuente, versión y permisos | Procedencia y uso autorizado |
| Consulta o parámetros | Alcance de los registros seleccionados |
| Corte temporal y ejecución | Reproducibilidad y oportunidad |
| Conteo y reglas de aceptación | Pérdidas, rechazos y cambios de volumen |
| Identificador o huella del archivo | Correspondencia con la entrada original |

Si se calcula una huella criptográfica de un archivo, esta permite comparar bytes entre dos copias; no certifica que sus datos sean verdaderos. Un conteo idéntico tampoco prueba igualdad: dos conjuntos pueden tener el mismo número de filas y valores diferentes.

**Pregunta de profundización:** ¿Qué harías si el proveedor cambia `MonthlyCharges` de USD a COP sin cambiar el nombre? Una validación de tipo puede seguir pasando; necesitamos una unidad declarada, versión del contrato y un control que impida mezclar importes no comparables. La respuesta no es convertir automáticamente sin evidencia.

**Conexión con la siguiente unidad:** los contratos de datos se retomarán al estudiar gestión y gobernanza. Para la actividad 1.1 basta elaborar un inventario razonado del CSV, su estructura y propósito; no se requiere implementar contratos automatizados.

===
## 07. Fuentes de datos: procedencia y confiabilidad

Referencia: libro «Adquisición, gestión y gobernanza de datos», § 1.4.2. Las cuatro familias expuestas en la diapositiva son una clasificación útil, pero sus categorías pueden superponerse. Un sensor de una empresa puede ser IoT e interno al mismo tiempo. El criterio interno/externo se refiere a la relación con la organización; IoT y redes sociales describen mecanismos o contextos de generación.

| Familia | Qué aporta | Ejemplos | Riesgo típico |
|---|---|---|---|
| Interna | Operación propia | ERP, CRM, facturas, ventas | Silos y definiciones distintas |
| Externa | Contexto fuera de la empresa | Datos abiertos, proveedores | Licencias, cobertura, actualización |
| Redes sociales | Interacciones y opiniones | Comentarios, publicaciones | Sesgo de selección, privacidad |
| IoT | Observaciones automáticas | Sensores, telemetría | Fallos, calibración, reloj |

Un ERP (Enterprise Resource Planning) integra procesos operacionales como inventario, compras o contabilidad. Un CRM (Customer Relationship Management) administra interacciones, contactos y relaciones comerciales. Un sistema transaccional registra operaciones de negocio, y no necesariamente conserva toda la información que un analista necesita. En telecomunicaciones, facturación y contratos pueden tener distintas claves y fechas de actualización.

### Fuente, mecanismo y destino

FLOW: CRM (origen) | API (acceso) | JSON (representación) | Data Lake (destino)

La fuente es el sistema o entidad que genera o proporciona la información. El mecanismo es cómo se accede a ella: archivo exportado, consulta, API o eventos. El formato es cómo se serializa o representa: CSV, JSON, Parquet, etc. El destino es donde se conserva o procesa. Confundir estas capas dificulta diagnosticar errores. Por ejemplo, si un CSV exportado desde un CRM contiene menos filas que el origen, el defecto podría estar en los filtros de exportación y no en el sistema original.

### Evaluar una fuente

Preguntar quién genera los datos, qué población cubre, cuándo se actualizan, qué transformaciones previas existen y cómo verificar consistencia. En redes sociales, las personas que publican comentarios no necesariamente representan a todos los clientes. En IoT, un sensor con mala calibración puede producir valores perfectamente formateados pero inexactos. En datos abiertos, la fecha de publicación no siempre coincide con la fecha de observación.

**Pregunta:** ¿Dos copias del mismo CRM confirman independientemente un dato? No, si ambas derivan de la misma fuente y comparten sus errores. La trazabilidad ayuda a reconocer esa dependencia.

===
## 08. Estructurados, semiestructurados y no estructurados

### Estructurados

Se organizan con un esquema definido, por ejemplo, columnas con tipos, claves y restricciones en una tabla relacional. Facilitan operaciones de selección, filtrado, agregación y relaciones. Un CSV también puede representar información tabular, pero el formato por sí mismo no impone tipos ni restricciones. Un lector debe inferirlos o recibir un contrato.

### Semiestructurados

Contienen organización explícita, habitualmente mediante claves, etiquetas o jerarquías. JSON representa objetos, arreglos, cadenas, números, booleanos y nulos. Puede admitir atributos opcionales o estructuras anidadas, pero también puede validarse contra un esquema. XML es otro ejemplo. La flexibilidad no elimina la necesidad de acuerdos semánticos.

```json
{
  "id": "C01",
  "cargo": 70,
  "servicios": ["internet", "telefonia"],
  "contrato": {"tipo": "mensual", "activo": true}
}
```

El objeto tiene campos de distinto tipo, un arreglo de servicios y un objeto anidado. Para convertirlo a una tabla se debe decidir cómo representar los servicios: una lista, columnas indicadoras o una tabla relacionada. Si se crea una fila por servicio, la granularidad cambia de cliente a cliente-servicio. Sumar el cargo por esas filas podría duplicarlo.

### No estructurados

Texto libre, imágenes y audio no se ajustan directamente a un esquema tabular de atributos de negocio. Sin embargo, tienen formatos técnicos y pueden contar con metadatos (fecha, duración, autor, resolución). Para analizarlos se pueden extraer características, transcribir audio o representar texto numéricamente. Esos atributos derivados deben documentarse y validarse.

| Representación | Ejemplo | Consideración |
|---|---|---|
| Tabular | Cliente, cargo, antigüedad | Definir tipos y claves |
| JSON | Cliente con lista de servicios | Gestionar anidamientos y opcionales |
| Texto libre | Motivo de cancelación | Interpretar significado y contexto |

**Pregunta:** ¿Un JSON carece de estructura por admitir campos opcionales? No. Puede existir una estructura definida y validable. La distinción se refiere a cómo se organizan los datos, no a su calidad intrínseca.

===
## 09. Mecanismos de adquisición (I): archivos y SQL

Los mecanismos de adquisición permiten trasladar o consultar información desde un sistema de origen. No determinan por sí solos si el procesamiento será por lotes o continuo. El criterio de elección incluye el contrato disponible, la frecuencia, el volumen, la seguridad, el impacto sobre el origen y la necesidad de reproducibilidad.

### Archivos CSV

CSV es una representación textual delimitada. Habitualmente cada línea representa un registro y la primera línea contiene nombres de columnas. El lector debe conocer delimitador, codificación, comillas, convenciones para decimales y valores faltantes. Los identificadores con ceros iniciales deben conservarse como cadenas cuando esos ceros sean significativos. La extensión .csv no garantiza que el contenido cumpla el contrato esperado.

FLOW: Exportación | Archivo CSV | Parser y validación | DataFrame o repositorio

```python
import pandas as pd
ventas = pd.read_csv("ventas.csv", dtype={"id": "string"})
print(ventas.shape)
```

`pd.read_csv` interpreta el archivo y crea un DataFrame. `dtype` permite declarar tipos de columnas. Si el archivo usa punto y coma o decimal con coma, deberán indicarse los parámetros adecuados al formato real. Antes de procesar, conviene validar encabezados, filas y origen; una lectura técnicamente exitosa no garantiza que el contenido sea correcto.

### Consulta SQL

SQL permite seleccionar y manipular información en sistemas que lo soportan. En adquisición interesa una lectura autorizada y acotada. `SELECT` proyecta columnas; `FROM` identifica la tabla; `WHERE` filtra filas. Las agregaciones y joins pueden realizarse en el origen, pero su uso debe considerar el impacto operativo y el significado del resultado.

```sql
SELECT id, importe
FROM ventas
WHERE fecha >= '2026-12-01';
```

La consulta devuelve únicamente las columnas indicadas para el criterio temporal establecido. En una extracción reproducible, registrar el corte lógico, la consulta, el esquema y la fecha de adquisición. Si se extraen varias tablas mientras cambian, pueden observarse momentos distintos; una lectura consistente requiere mecanismos que dependan del motor. Evitar credenciales embebidas y usar permisos de lectura mínimos.

**Pregunta:** ¿Una extracción parcial con `WHERE` reduce necesariamente la carga del origen? Puede reducir filas transferidas, pero el costo depende del plan de ejecución, índices, selectividad y motor. No es una garantía.

===
## 09. Mecanismos de adquisición (II): APIs y eventos

### API HTTP

Una API es un contrato de interacción entre componentes de software. En una API HTTP, el cliente solicita un recurso mediante un método y una ruta; el servidor responde con un estado y, frecuentemente, un cuerpo de datos. API no es sinónimo de HTTP ni de JSON, aunque se utilicen juntos con frecuencia.

FLOW: Cliente | Solicitud HTTP | Servicio | Respuesta | Validación y persistencia

```http
GET /api/ventas?fecha=2026-12-14
```

La ruta es ficticia y sirve para explicar el mecanismo. El servidor interpreta el parámetro fecha. Un código 200 indica éxito de la solicitud según HTTP, no exactitud de la información. Se deben validar esquema, atributos, rango temporal y completitud. La paginación evita respuestas enormes; un cliente debe seguir el cursor o regla de navegación hasta completar la extracción. También debe tratar autenticación, límites de solicitudes, errores transitorios y reintentos.

### Eventos

Un evento representa algo que ocurrió: venta creada, contrato actualizado, pago confirmado. Un productor lo emite; un intermediario puede almacenarlo o distribuirlo; un consumidor lo recibe y aplica lógica. Un evento de cambio no es necesariamente el estado completo de una entidad. Debe contar con identidad y contexto suficientes para interpretar su efecto.

```json
{"event": "venta_creada", "id": "T001"}
```

FLOW: Productor | Canal o cola | Consumidor | Procesamiento | Destino

Un sistema de entrega puede reenviar mensajes. Por ello, la identidad del evento y la idempotencia (repetir una operación sin producir efectos adicionales no deseados) son relevantes. La secuencia de llegada puede diferir de la secuencia de ocurrencia. Una cola ayuda a desacoplar productores y consumidores, pero no resuelve automáticamente la consistencia ni evita pérdidas.

| Mecanismo | Adecuado cuando | Control crítico |
|---|---|---|
| CSV | Entregas de archivos o históricos | Esquema, codificación, conteo |
| SQL | Acceso autorizado a tablas | Filtros, consistencia, permisos |
| API | Acceso por contrato de servicio | Paginación, límites, errores |
| Eventos | Cambios y señales frecuentes | Identidad, orden, reentrega |

**Ampliación:** el web scraping extrae datos de páginas mediante su estructura o contenido; es distinto de consumir una API diseñada para ese propósito. Considerar autorización, condiciones de uso, privacidad y cambios de estructura. Se profundizará en sesiones posteriores.

===
## 09. Profundización: contratos HTTP y extracción reproducible

Una API puede devolver miles de registros mediante varias respuestas. El cliente necesita distinguir **éxito del transporte**, **éxito del servicio** y **aceptación de los datos**. Una respuesta HTTP satisfactoria puede contener una lista vacía legítima o un esquema inesperado; una respuesta de error no debe interpretarse como un conjunto vacío válido.

### Ejemplo: consulta paginada

```json
{
  "items": [{"id": "T001", "importe": 100000}],
  "next_cursor": "pagina_2"
}
```

El JSON es ficticio. El cursor es una referencia opaca cuya interpretación pertenece al servicio. No debe inventarse la página siguiente ni asumir que el cursor es un número. La extracción termina conforme al contrato, por ejemplo, cuando `next_cursor` es nulo. Si la fuente cambia mientras se recorren las páginas, pueden aparecer omisiones o repeticiones; una API que ofrece un corte consistente reduce este riesgo.

FLOW: Solicitar página | Validar respuesta | Guardar datos | Registrar cursor | Continuar o terminar

| Situación HTTP | Interpretación y actuación |
|---|---|
| 200 OK | Validar contenido y esquema; no asumir calidad |
| 401 / 403 | Revisar autenticación o autorización; no insistir sin cambios |
| 429 | Respetar límites y espera indicada, si existe |
| 5xx | Evaluar reintento acotado; registrar el fallo |

Un reintento debe ser limitado y considerar la seguridad de repetir la operación. Una lectura puede repetirse sin alterar el recurso según el contrato, pero la escritura puede producir efectos adicionales. Para una ingestión, guardar la respuesta y confirmar el avance de manera coordinada reduce el riesgo de omitir una página. Si se guarda primero y falla la confirmación, puede ocurrir una relectura; entonces se necesita una política de deduplicación o escritura idempotente.

### Extracción completa frente a incremental

Una extracción completa solicita el conjunto definido para un corte; una incremental solicita cambios posteriores a una referencia. El ejemplo SQL de la guía ilustra un filtro temporal, no un mecanismo completo de CDC. Si varias filas tienen la misma marca temporal, guardar solo esa marca y usar `>` puede omitir filas no leídas. Un cursor compuesto por fecha y clave, con orden estable y condiciones coherentes, puede evitar ese caso bajo los supuestos apropiados. Una eliminación física tampoco aparece necesariamente en una consulta a filas vigentes.

**Pregunta:** ¿Es suficiente registrar «se descargaron 500 filas»? No: hacen falta el alcance, los filtros, el estado de la última página y la evidencia de persistencia. Una extracción parcial podría reportar exactamente 500 filas y aun así estar incompleta.

===
## 10. Calidad por diseño y buenas prácticas

Referencia: libro «Adquisición, gestión y gobernanza de datos», § 1.4.3. La calidad por diseño incorpora controles desde la adquisición para reducir la propagación de defectos y el reproceso. No se trata de asegurar calidad exclusivamente al final, sino de prevenir, detectar y gestionar incidencias en cada etapa.

FLOW: Capturar | Validar contrato | Aceptar o aislar | Registrar evidencia | Publicar

### Controles técnicos y semánticos

Un control técnico verifica, por ejemplo, que el archivo pueda leerse, tenga el número esperado de columnas, tipos compatibles o campos obligatorios. Un control semántico o de negocio determina si el dato es coherente con las reglas del dominio: una venta no debe tener importe negativo si el sistema no representa devoluciones; una fecha de cancelación no debe ser anterior al inicio de contrato. Superar controles de formato no demuestra exactitud respecto a la realidad.

| Dimensión | Pregunta | Ejemplo de control |
|---|---|---|
| Completitud | ¿Existe lo requerido? | Identificador obligatorio presente |
| Validez | ¿Respeta el dominio? | Antigüedad no negativa |
| Unicidad | ¿Se repite indebidamente? | Una fila por cliente si esa es la unidad |
| Consistencia | ¿Coincide con datos relacionados? | Estado coherente con cancelación |
| Exactitud | ¿Coincide con una referencia fiable? | Contrastar cargo con facturación |
| Oportunidad | ¿Es suficientemente reciente? | Actualización dentro del período exigido |

Estas dimensiones anticipan la clase 3. Una anomalía es una señal que requiere investigación; no equivale a un error demostrado. Un cliente con un cargo excepcionalmente alto puede ser legítimo. La decisión de aceptar, corregir, poner en cuarentena o rechazar depende del propósito y la evidencia disponible.

### Trazabilidad y prácticas de adquisición

Registrar procedencia, momento de extracción, versión del esquema, número de registros, reglas aplicadas, incidencias y responsables. Conservar el dato original o una referencia reproducible cuando la política lo permita; separar datos brutos de los tratados. El perfilamiento diagnostica y la limpieza actúa sobre problemas según una política. Una transformación que mejora completitud mediante imputación no demuestra que el valor imputado sea exacto.

**Pregunta:** ¿Un importe de -5 es siempre incorrecto? No. Puede ser una devolución o ajuste válido. La regla debe estar ligada al significado del atributo y al tipo de operación.

===
## 11. Batch, streaming y microbatch

### Procesamiento por lotes (Batch Processing)

Agrupa un conjunto de registros y lo procesa al cumplirse un criterio: horario, volumen acumulado, ventana o disponibilidad. Suele utilizarse en reportes periódicos, cargas de históricos y conciliaciones. Facilita operar sobre un conjunto delimitado, pero existe una espera antes de que se dispare el procesamiento. Un lote no es necesariamente un archivo ni tiene que ejecutarse una vez al día.

FLOW: Eventos | Acumulación | Disparo del lote | Procesamiento | Resultado

### Procesamiento de flujos (Stream Processing)

Procesa eventos a medida que se encuentran disponibles, normalmente con una lógica que puede mantener estado y ventanas. Permite responder con menor latencia cuando el sistema y el caso lo requieren. No significa tiempo cero, ausencia de buffers ni procesamiento necesariamente individual. Un flujo puede contener eventos tardíos, duplicados y desordenados.

FLOW: Eventos | Canal continuo | Procesamiento | Estado o ventana | Resultado

Microbatch divide una corriente en lotes pequeños, por tiempo o cantidad. Es una forma de implementación que combina procesamiento frecuente con agrupación. No constituye una garantía de latencia: esta depende de la frecuencia, espera y costo de ejecución.

### Métricas fundamentales

**Latencia:** tiempo transcurrido entre un origen definido y un efecto observado. Puede incluir transporte, espera, cómputo y publicación. **Throughput (tasa de procesamiento):** cantidad efectivamente procesada por unidad de tiempo; debe indicarse qué se cuenta y durante qué intervalo. **Lag o retraso:** diferencia respecto a un estado de referencia, por ejemplo, eventos pendientes o retraso temporal; no son unidades intercambiables.

| Criterio | Batch | Streaming |
|---|---|---|
| Disparo | Por ventana, horario o tamaño | Conforme hay eventos disponibles |
| Caso típico | Informe periódico | Alerta operacional |
| Complejidad | Gestión de lotes y reintentos | Estado, orden, reentrega, recuperación |
| Costo | Depende de recursos y frecuencia | Depende de recursos y operación |

La elección debe basarse en el servicio esperado. Un informe mensual puede tolerar un procesamiento nocturno. Una alerta de fraude podría exigir latencias menores, aunque también necesita controles y puede combinar información histórica por lotes.

===
## 12. Simulación: cómo interpretar los eventos en movimiento

La presentación HTML utiliza 12 eventos, uno por segundo simulado, y procesamiento instantáneo idealizado. El lote puede ser de 2, 4 o 6. El tiempo de llegada del evento i es i segundos. Streaming publica al llegar. Batch publica al completar el lote (o al finalizar la entrada, según el modelo). Como 12 es divisible por los tamaños permitidos, no queda un lote incompleto en la demostración.

### Ejemplo calculado: lote de cuatro

| Tiempo simulado | Llegados | Batch publicados | Batch pendientes | Streaming publicados |
|---|---:|---:|---:|---:|
| 1 s | 1 | 0 | 1 | 1 |
| 3 s | 3 | 0 | 3 | 3 |
| 4 s | 4 | 4 | 0 | 4 |
| 5 s | 5 | 4 | 1 | 5 |
| 8 s | 8 | 8 | 0 | 8 |
| 12 s | 12 | 12 | 0 | 12 |

El primer lote se publica en t = 4 s. Las esperas de los cuatro eventos son 3, 2, 1 y 0 segundos. La espera media es (3 + 2 + 1 + 0) / 4 = 1,5 s. Para un lote de tamaño B, con llegada regular de un evento por segundo y publicación instantánea al completar el lote, la espera media de un lote completo es (B − 1) / 2 segundos.

| Tamaño del lote | Espera media | Espera máxima |
|---|---:|---:|
| 2 | 0,5 s | 1 s |
| 4 | 1,5 s | 3 s |
| 6 | 2,5 s | 5 s |

### Explora la simulación

Reinicia y avanza hasta `t = 3`. Identifica qué sistema ya publicó resultados. Avanza un paso y observa que Batch publica cuatro eventos juntos. En `t = 5` vuelve a quedar un evento en espera. Cambia el lote a 6, reinicia y compara. Al llegar a `t = 12`, ambas estrategias publican 12 registros: la diferencia observable es la distribución temporal de publicación, no el total final. En este modelo la espera media solo considera eventos ya publicados; si todavía no se publica ninguno, no hay media calculable.

**Límite del modelo:** no representa tiempos de CPU, transporte, escritura, fallos, capacidad ni costos reales. El throughput acumulado al final es 12/12 = 1 evento/s para ambas rutas. Esto no demuestra equivalencia de capacidad máxima en sistemas reales. Velocidad 2× cambia la reproducción visual, no el tiempo simulado ni los resultados.

===
## 11–12. Profundización: ventanas, estado y métricas de streaming

En un flujo potencialmente continuo, no siempre existe un «total final». Para calcular ventas por minuto o detectar una tasa anormal se define un horizonte de observación. Una **ventana fija** divide el tiempo en intervalos que no se superponen; una **ventana deslizante** puede solaparse con otras; una **ventana de sesión** agrupa actividad separada por períodos de inactividad. Son estrategias de agregación, no mecanismos de transporte.

### Tiempo de evento frente a tiempo de procesamiento

Un evento puede ocurrir a las 10:00:02 y recibirse a las 10:00:07. Si la ventana es [10:00:00, 10:00:05), pertenece a la primera ventana por tiempo de evento, pero a la siguiente por tiempo de recepción. Una política de eventos tardíos determina si se actualiza una agregación, se deriva a revisión o se descarta el evento de esa ventana. Un watermark es una estimación o frontera de progreso temporal definida por el motor; no prueba que nunca llegarán eventos anteriores.

| Evento | Ocurre (s) | Se recibe (s) | Ventana por ocurrencia |
|---|---:|---:|---|
| E01 | 1 | 1 | [0, 5) |
| E02 | 3 | 3 | [0, 5) |
| E03 | 6 | 6 | [5, 10) |
| E04 | 4 | 8 | [0, 5) |

E04 llega después de E03. Si se admiten tardíos y se actualiza la primera ventana, su conteo pasa de 2 a 3. Si la ventana se cerró de forma definitiva, el resultado depende de la política declarada. Este caso complementa la simulación de la diapositiva 12, que supone orden y procesamiento inmediato.

### Semántica de entrega y efectos

At-most-once permite pérdidas pero no reentregas dentro de la garantía definida; at-least-once procura entregar al menos una vez bajo sus condiciones, lo que admite repeticiones. Exactly-once requiere precisar la frontera y qué efecto se garantiza. Recibir un mensaje una vez no equivale automáticamente a registrar una venta una sola vez en todos los sistemas.

FLOW: Evento | Procesar | Persistir efecto | Confirmar avance

Si el consumidor persiste T001 y falla antes de confirmar, el evento puede reaparecer. Si la escritura vuelve a sumar su importe, el indicador se infla; si se reconoce el identificador ya aplicado de forma consistente con la escritura, la reentrega no repite el efecto.

### Lectura correcta de las métricas

Si en 10 s llegan 100 eventos y se publican 80, las tasas observadas son 10 eventos/s de llegada y 8 eventos/s de publicación. Sin pérdidas ni pendientes iniciales, quedan 20 pendientes. No significa que la latencia media sea 2 s: se necesitan los tiempos individuales de llegada y publicación para calcularla. Un promedio tampoco revela por sí solo las esperas extremas.

**Para profundizar:** pérdida, duplicación y orden de eventos requieren garantías explícitas. Consulta el simulador completo de Data Visual Lab si deseas explorar estos casos con más detalle.

===
## 13. Contexto: almacenamiento y arquitectura

Referencia: libro «Adquisición, gestión y gobernanza de datos», § 1.5.1–1.5.2. Almacenar consiste en conservar y organizar datos de modo que puedan utilizarse posteriormente. El libro distingue capas física, lógica, de acceso y de seguridad. Esta separación ayuda a no confundir los dispositivos de almacenamiento con las estructuras de datos y los servicios que las consultan.

FLOW: Capa física | Organización lógica | Acceso y consultas | Consumo autorizado

La seguridad atraviesa las capas: permisos, cifrado, autenticación, disponibilidad y recuperación. Los metadatos, los esquemas y las restricciones describen cómo se organizan e interpretan los datos. Los respaldos permiten recuperar información bajo una política, pero no garantizan por sí solos disponibilidad continua.

### Perfiles de almacenamiento

| Perfil | Organización típica | Uso ilustrativo |
|---|---|---|
| Relacional | Tablas, claves y relaciones | Operación de ventas y contratos |
| NoSQL | Documentos, clave-valor, grafos, columnas amplias | Patrones de acceso específicos |
| Data Warehouse | Tablas y modelos analíticos | BI, indicadores, históricos |
| Data Lake | Archivos u objetos diversos | Datos brutos y preparados |

Una base relacional permite expresar relaciones y restricciones de integridad. SQL es un lenguaje, no un dispositivo de almacenamiento. NoSQL agrupa tecnologías diferentes; no implica ausencia de esquema ni incapacidad para ofrecer transacciones. Un Data Warehouse se orienta a consultas analíticas sobre información organizada; un Data Lake conserva diversos datos y puede contar con catálogo y gobernanza. Las categorías no son completamente excluyentes: hay soluciones híbridas.

### Ampliación técnica: OLTP y OLAP

OLTP (Online Transaction Processing) se orienta a transacciones operacionales, por ejemplo registrar una venta o actualizar un contrato. OLAP (Online Analytical Processing) se orienta a consultas de análisis, como sumar ventas históricas por región. Son patrones de carga, no categorías absolutas de productos. Una consulta analítica grande sobre una base operacional puede competir por recursos; separar cargas o usar réplicas puede ser una opción según los requisitos.

El Lakehouse incorpora capacidades de gestión de tablas sobre almacenamiento de archivos, como metadatos y snapshots según la implementación. Es un contenido complementario para la clase 4, no un requisito de profundización hoy.

**Pregunta:** ¿Un Data Lake está necesariamente desorganizado? No. Puede tener un catálogo, contratos, controles de calidad, particiones y políticas de acceso.

===
## 14. Recuperar, consultar, descubrir y predecir

Referencia: libro «Adquisición, gestión y gobernanza de datos», § 1.5.3. La recuperación de datos permite localizar, acceder y obtener información almacenada mediante consultas y mecanismos de búsqueda. Su eficacia depende de la organización lógica, metadatos, controles de acceso y, según la tecnología, índices y planes de ejecución.

FLOW: Pregunta | Consulta y recuperación | Análisis exploratorio | Hipótesis | Decisión

### Consulta y agregación

Una consulta expresa qué información se desea recuperar o resumir. Una agregación combina múltiples observaciones en estadísticas como conteo, suma, promedio o proporción. Es indispensable definir denominadores y granularidad. Si una fila corresponde a un contrato, una tasa calculada sobre filas es una tasa de contratos, no necesariamente de clientes.

```sql
SELECT tipo_contrato, COUNT(*) AS registros
FROM clientes
WHERE abandono = 'Yes'
GROUP BY tipo_contrato;
```

Esta consulta ilustrativa cuenta registros con abandono por tipo de contrato. No calcula una tasa: para ello se necesita dividir los abandonos de cada grupo por el total de registros elegibles del mismo grupo. Un grupo grande puede tener más abandonos absolutos y una tasa menor que uno pequeño.

### Exploración, minería y aprendizaje automático

EDA (Exploratory Data Analysis) busca comprender patrones, relaciones, distribuciones y posibles problemas, mediante estadísticas y visualizaciones. La minería de datos busca patrones útiles con métodos sistemáticos; el aprendizaje automático estima relaciones o construye modelos a partir de ejemplos. Las fronteras pueden solaparse, pero explorar una relación no equivale a entrenar un modelo predictivo. Un modelo supervisado requiere un objetivo definido y evaluación sobre información no utilizada para ajustar el modelo.

**Ejemplo:** observar mayor abandono entre contratos mensuales no demuestra que cambiar a todos los clientes de contrato reducirá la deserción. Puede haber diferencias de antigüedad, precio, perfil o preferencias. La decisión requiere hipótesis y evidencia adicional.

**Pregunta:** ¿Un indicador correcto matemáticamente garantiza una buena decisión? No. También deben evaluarse significado, denominador, cobertura, vigencia, sesgo y finalidad.

===
## 13–14. Profundización: diseño de almacenamiento y consulta

Una arquitectura de datos se elige por la carga de trabajo, la naturaleza de la información, el nivel de consistencia requerido, las capacidades de consulta, la gobernanza y los costos de operación. **Modelo de datos**, **motor de almacenamiento** y **arquitectura analítica** describen niveles distintos: una base relacional puede ser operacional o analítica; una arquitectura de lago puede admitir consultas SQL mediante un motor externo.

FLOW: Fuentes operacionales | Ingestión | Repositorio | Motor analítico | Consumidores

### OLTP frente a OLAP: ejemplo de telecomunicaciones

El sistema OLTP registra un nuevo contrato y sus actualizaciones. Una transacción puede comprobar reglas de integridad y persistir el contrato y los cambios relacionados. El OLAP, por su parte, consulta históricos y agrupa grandes conjuntos para comparar regiones, segmentos y períodos. Cargar un reporte pesado contra el sistema operacional podría competir con las operaciones de negocio. Separar cargas es una estrategia, no una obligación universal.

| Necesidad | Perfil apropiado (orientativo) |
|---|---|
| Actualizar contratos y facturas | Base operacional relacional o equivalente |
| Conservar respuestas JSON y archivos brutos | Lago de datos con catálogo y controles |
| Consultar indicadores históricos recurrentes | Warehouse o motor analítico gestionado |
| Combinar archivos con tablas versionadas | Lakehouse con capacidades verificadas |

### Organización por filas y columnas

En una representación orientada a filas se conservan juntos los atributos de cada observación; en una organización columnar se agrupan valores de la misma columna. Una consulta que solo requiere `tenure` y `Churn` podría leer menos datos en un formato columnar si el motor realiza proyección selectiva. El beneficio real depende de compresión, metadatos, filtros y tamaño de los archivos. Parquet es un formato columnar de archivos; no es por sí solo una base transaccional ni garantiza ACID.

FLOW: Consulta | Selección de columnas | Selección de particiones | Lectura | Agregación

Si se tienen cuatro archivos por trimestre y la consulta solo necesita el trimestre 4, una organización particionada por trimestre podría evitar leer los otros tres. Si los cuatro tienen igual tamaño, la lectura de datos de esos archivos se reduciría aproximadamente al 25 %, sin contar metadatos ni otros costos. Es un modelo ilustrativo; no una medición de rendimiento real.

### Consistencia del resultado

Supón que dos reportes consultan una venta antes y después de su modificación. Ambos pueden ser correctos para cortes diferentes. Para reconciliarlos hay que igualar corte temporal, claves, reglas de negocio y versión del dataset. El catálogo permite descubrir dónde está el activo, mientras que los metadatos y el linaje ayudan a explicar su significado y transformación.

**Pregunta:** ¿Un Data Lake elimina la necesidad de definir esquemas? No. La interpretación al leer requiere reglas, tipos y significado. Un lago sin documentación ni controles puede dificultar la recuperación, pero esa situación no es inherente a todos los lagos.

===
## 15–16. Descanso y contextualización de Telco Customer Churn

### Pausa de diez minutos

La diapositiva 15 incorpora un temporizador de descanso independiente. Antes de iniciar la práctica, confirma que tu entorno de notebook esté disponible. Si no puedes acceder temporalmente a Kaggle o Colab, utiliza la muestra sintética incluida y continúa con el diagnóstico; la carga manual del CSV puede realizarse después.

### Caso de negocio y unidad de análisis

El dataset Telco Customer Churn es el recurso indicado por la actividad 1.1. El ejercicio propone estudiar los atributos de clientes de una empresa de telecomunicaciones, sus servicios, contrato, cargos y condición de abandono. La versión exacta del archivo que descargue cada estudiante es la fuente de verdad para los resultados. No se han calculado aquí estadísticas sobre ese CSV real.

| Variable de la diapositiva | Significado | Tipo semántico |
|---|---|---|
| customerID | Identificador del cliente | Identificador categórico |
| tenure | Antigüedad | Cuantitativa discreta si se expresa en meses |
| MonthlyCharges | Cargo mensual | Cuantitativa |
| Churn | Condición de abandono | Categórica binaria |

En versiones habituales del dataset existen campos de contratos, servicios y cargos acumulados; los nombres y dominios deben comprobarse tras descargar. Antes de asumir que cada fila es un cliente único, verificar la clave y la granularidad. Antes de interpretar `tenure`, confirmar unidad y sentido temporal. `Churn` puede servir para describir el resultado observado; en un modelo supervisado sería un objetivo, no una variable predictora de sí misma.

### Preparación del entorno

FLOW: Kaggle | Descargar CSV | Subir a Colab | Leer con Pandas | Diagnosticar

Utilizar el recurso indicado en la guía: https://www.kaggle.com/datasets/blastchar/telco-customer-churn. Según la actividad, puede descargarse con una cuenta gratuita. En Colab, cargar el archivo manualmente y verificar su nombre. Si se trabaja localmente, situar el CSV en la carpeta del notebook o indicar una ruta válida. No se necesita una suscripción de IA.

**Pregunta:** ¿Una columna `customerID` numérica sería cuantitativa? No necesariamente. Un identificador distingue entidades; calcular su promedio normalmente no tiene significado de negocio. Debe conservarse como clave, aunque su representación parezca numérica.

===
## 17. Data Profiling: diagnosticar antes de transformar

El perfilamiento de datos es la inspección sistemática de estructura, contenido y relaciones de un dataset para comprender qué contiene, identificar anomalías y diseñar controles. El libro lo sitúa como práctica de diagnóstico temprano. A diferencia de la limpieza, el perfilamiento puede realizarse sin modificar el conjunto original. EDA profundiza en patrones y relaciones para responder preguntas analíticas; ambos se complementan.

FLOW: Cargar | Perfil estructural | Perfil de contenido | Perfil de relaciones | Diagnóstico documentado

### Tres niveles de perfilamiento

**Estructural:** dimensiones, nombres de columnas, tipos físicos, formatos, esquemas y granularidad. **Contenido:** valores faltantes, cadenas vacías, dominios, cardinalidad, frecuencias, estadísticas y extremos. **Relaciones:** claves, duplicados, dependencias entre campos, correspondencia con catálogos y coherencia entre tablas. Una columna puede tener un buen perfil individual y resultar inconsistente al contrastarla con otra.

| Indicador | Interpretación | Precaución |
|---|---|---|
| Nulos / total | Proporción de valores faltantes | Depende de campos requeridos |
| Cardinalidad | Cantidad de valores distintos | No equivale a unicidad de cada fila |
| Duplicados excedentes | Repeticiones adicionales | Depende de columnas y precedencia |
| Distribución | Frecuencia o forma de valores | Considerar datos faltantes |
| Extremos | Valores poco frecuentes | No implica error automáticamente |

Una observación de perfilamiento debe relacionar evidencia y significado: «la variable X contiene n valores que no pueden convertirse a número; esto puede afectar agregaciones; investigar el formato y origen». No basta con mostrar el resultado de `df.info()` o una tabla de nulos sin interpretarla.

### Perfilamiento vs. limpieza

El flujo de trabajo recomendado conserva el dataset original, realiza un diagnóstico, decide un tratamiento justificado, aplica cambios en una copia, revalida y compara resultados. Eliminar filas al inicio puede ocultar el defecto y modificar la población observada. Imputar un valor cambia la distribución y debe registrarse. La segunda sesión se dedicará a esas decisiones.

**Pregunta:** ¿Por qué revisar la calidad antes de calcular promedios? Porque los valores inválidos, duplicados o ausentes pueden cambiar el conjunto evaluable y sesgar el cálculo. Primero se debe saber qué representa el denominador.

===
## 18. Python y Pandas: carga e inspección inicial

Pandas es una biblioteca de análisis de datos tabulares en Python. Un DataFrame es una estructura bidimensional con filas, columnas, índices y tipos asociados. Una Series representa un conjunto unidimensional, por ejemplo una columna. El índice de Pandas no es necesariamente una clave de negocio ni tiene por qué ser único.

```python
import pandas as pd

df = pd.read_csv("Telco-Customer-Churn.csv")
print(df.shape)
display(df.head())
df.info()
```

### Explicación línea por línea

`import pandas as pd` importa la biblioteca con un alias convencional. `pd.read_csv` lee el archivo y crea un DataFrame; el nombre debe coincidir exactamente con el archivo subido. `df.shape` es una propiedad que devuelve una tupla (filas, columnas). `df.head()` muestra las primeras cinco filas por defecto; no es una muestra aleatoria ni demuestra la calidad del resto. `display` permite visualizar la tabla en notebooks. `df.info()` imprime un resumen de columnas, conteos no nulos, tipos y, según el caso, memoria.

```python
print(df.columns.tolist())
print(df.dtypes)
print(df.isna().sum())
print(df.duplicated().sum())
```

`columns` permite revisar nombres; `dtypes` identifica tipos inferidos; `isna()` produce una matriz booleana y `sum()` cuenta valores verdaderos por columna; `duplicated()` marca repeticiones según sus parámetros, conservando por defecto la primera ocurrencia. No confundir esta última operación con eliminar filas.

### Diagnóstico de problemas frecuentes

| Síntoma | Posible causa y verificación |
|---|---|
| FileNotFoundError | Ruta o nombre no coincide; revisar archivos |
| Una sola columna | Delimitador incorrecto; verificar contenido |
| Texto ilegible | Codificación distinta; confirmar origen |
| Tipo object inesperado | Mezcla de valores o símbolos; inspeccionar |
| Conteo de nulos bajo | Espacios o sentinelas pueden no detectarse |

**Práctica guiada:** ejecuta las celdas en orden e interpreta cada salida antes de continuar. No supongas resultados del CSV sin haberlo cargado. Si un archivo contiene datos personales o credenciales, no lo compartas con servicios externos sin autorización. Para practicar, utiliza el recurso público indicado o la muestra sintética.

===
## 19. Tipos físicos, tipos semánticos y variables críticas

El tipo físico indica cómo la herramienta representa un valor; el tipo semántico indica qué significa en el dominio y qué operaciones tienen sentido. Pandas puede inferir una columna numérica como `object` cuando contiene texto, espacios o símbolos. Una columna de identificadores puede inferirse como entero aunque no tenga sentido aritmético. Los tipos inferidos deben contrastarse con el diccionario de datos.

| Tipo semántico | Ejemplo | Operaciones pertinentes |
|---|---|---|
| Identificador | customerID | Unicidad, vínculo, conteo distinto |
| Nominal | Tipo de servicio | Frecuencias, agrupaciones |
| Ordinal | Nivel de satisfacción | Orden y comparaciones |
| Discreta | tenure en meses | Conteo, mediana, distribución |
| Cuantitativa | MonthlyCharges | Media, percentiles, dispersión |
| Temporal | Fecha de alta | Rango, vigencia, intervalos |

Una variable crítica es relevante para el propósito, la identificación de registros, la calidad del análisis o los riesgos del negocio. Para abandono, `customerID` puede ser clave; `Churn` permite definir la condición observada; `tenure` y `MonthlyCharges` aportan atributos de contexto. No todos los atributos sirven como predictores y su importancia debe evaluarse.

### Detectar diferencias entre representación y significado

```python
s = df["MonthlyCharges"]
numerico = pd.to_numeric(s, errors="coerce")
conversion_fallida = s.notna() & numerico.isna()
print(s[conversion_fallida])
```

`pd.to_numeric` intenta interpretar los valores como números. Con `errors="coerce"`, los que no pueden convertirse pasan a faltantes en la Series resultante. La máscara identifica valores originalmente no nulos cuya conversión falla; no modifica `df`. Puede incluir cadenas vacías, por lo que se deben distinguir de valores inválidos no vacíos. Conservar el original permite explicar el origen de cada fallo.

**Precisión:** una columna categórica codificada con 0 y 1 sigue siendo categórica si esos números representan estados. En una variable binaria, la media puede interpretarse como proporción solo si la codificación y el denominador se definen expresamente. No ocurre lo mismo con códigos nominales arbitrarios.

===
## 17–19. Profundización: un diagnóstico sistemático en Pandas

Un diagnóstico reproducible distingue **lo que se observó**, **la regla aplicada**, **la interpretación** y **la acción propuesta**. Antes de modificar la tabla conviene conservar una copia de la entrada, identificar el origen y registrar las condiciones de lectura. El código siguiente es complementario; puede ejecutarse después de cargar el CSV real, sin imponer tratamientos.

```python
perfil = pd.DataFrame({
    "tipo": df.dtypes.astype(str),
    "nulos": df.isna().sum(),
    "distintos": df.nunique(dropna=True)
})
perfil["nulos_pct"] = (
    perfil["nulos"] / len(df) * 100
    if len(df) else float("nan")
)
display(perfil)
```

La tabla resultante conserva una fila por atributo y permite ordenar prioridades. `df.nunique()` excluye faltantes por defecto; no equivale a contar categorías válidas. Si el dataset está vacío, el porcentaje no tiene denominador y se representa como no calculable, no como cero.

### Faltantes: tres mecanismos de referencia

**MCAR** (faltantes completamente al azar): la ausencia no depende de variables observadas ni no observadas en el modelo planteado. **MAR** (faltantes al azar condicionados a información observada): la ausencia puede depender de variables observadas, pero no del valor faltante una vez condicionadas esas variables. **MNAR** (faltantes no al azar): la probabilidad de ausencia depende de información no observada, como el propio valor faltante, aun considerando lo observado. Son hipótesis estadísticas, no etiquetas deducibles únicamente del porcentaje de nulos.

Por ejemplo, si la falta de un cargo se concentra en clientes recién vinculados, eliminar esas filas puede modificar la distribución de antigüedad. Esa asociación puede orientar la investigación; no confirma por sí sola MAR ni MNAR. Se deben considerar el proceso de generación y las evidencias disponibles.

### Perfil por grupos y sesgo de cobertura

```python
por_grupo = df.groupby("Churn", dropna=False).agg(
    filas=("customerID", "size"),
    tenure_nulos=("tenure", lambda s: s.isna().sum())
)
por_grupo["nulos_pct"] = (
    por_grupo["tenure_nulos"] / por_grupo["filas"] * 100
)
```

Este diagnóstico compara faltantes entre los grupos observados. Debe interpretarse sobre filas y no sobre clientes hasta confirmar la unidad y claves. Una diferencia de porcentajes puede evidenciar problemas de captura o cobertura, no necesariamente una causa del abandono.

**Profundización opcional:** MCAR, MAR y MNAR son marcos teóricos para analizar faltantes. En esta clase basta reconocerlos y describir su posible impacto; la selección de una estrategia de imputación se abordará en una unidad posterior.

===
## 20. Laboratorio interactivo (I): faltantes y conversión

La diapositiva 20 contiene seis filas sintéticas. No es una muestra obtenida de Kaggle. Los problemas fueron introducidos deliberadamente para que se puedan identificar y explicar durante la simulación.

| Fila | customerID | tenure | MonthlyCharges | Churn |
|---:|---|---:|---|---|
| 1 | C01 | 12 | 70 | No |
| 2 | C02 | 3 | 85 | Yes |
| 3 | C02 | 3 | 85 | Yes |
| 4 | C03 | NaN | " " | No |
| 5 | C04 | 8 | abc | No |
| 6 | C02 | 3 | 90 | Yes |

### Paso 1. Dimensiones

`df.shape` devuelve (6, 4): seis filas y cuatro columnas. No implica seis clientes distintos. La unidad observada debe confirmarse. Cada fila es una observación; el número de entidades depende de la clave y del criterio de identificación.

### Paso 2. Nulos

`df.isna().sum()` identifica un nulo en `tenure`; los otros campos tienen cero nulos en la muestra original. La completitud observada de `tenure`, suponiendo obligatoriedad de las seis filas, es 5/6 = 83,33 %. `MonthlyCharges` parece tener cero nulos, pero contiene un espacio y el texto `abc`.

### Paso 3. Cadenas vacías

`df["MonthlyCharges"].astype("string").str.strip().eq("")` convierte a cadena nullable, elimina espacios de los extremos y compara con una cadena vacía. La fila 4 cumple la condición. Una cadena con espacio puede no ser un nulo, aunque semánticamente represente ausencia de información. En otros archivos, los tokens interpretados como nulos dependen del lector y su configuración.

### Paso 4. Conversión numérica

`pd.to_numeric(df["MonthlyCharges"], errors="coerce")` produce 70, 85, 85, NaN, NaN y 90. Hay cuatro valores numéricos evaluables y dos no convertibles. Distinguir el espacio de `abc`: el primero puede representar ausencia; el segundo podría ser un error de formato o un valor no previsto. La tasa de convertibilidad es 4/6 = 66,67 %.

**Experimenta paso a paso:** avanza de uno en uno. Antes del paso 3, decide si cero nulos significa que todos los cargos están disponibles. Antes del paso 4, anticipa qué ocurrirá con `abc`. Comprueba que la operación produce una Series nueva; no limpia el original de manera automática.

===
## 20. Laboratorio interactivo (II): duplicados y cardinalidad

### Paso 5. Duplicados exactos

`df.duplicated().sum()` devuelve 1. Por defecto compara todas las columnas y considera duplicada la ocurrencia posterior; en la muestra la fila 3 repite exactamente la fila 2. Hay dos filas que pertenecen al grupo de repetición exacta, pero un duplicado excedente. No se debe confundir contar grupos, contar filas de grupos y contar ocurrencias excedentes.

### Paso 6. Claves repetidas

`df.duplicated(subset=["customerID"]).sum()` devuelve 2, pues las filas 3 y 6 repiten la clave C02 después de su primera aparición. La fila 6 no es un duplicado exacto: su cargo es 90 y no 85. Puede representar una actualización, otra observación legítima o un conflicto. La regla de negocio debe decidir qué significa la repetición.

```python
# Todas las filas del grupo de claves repetidas
mask = df.duplicated(subset=["customerID"], keep=False)
display(df[mask])
```

`keep=False` marca todas las filas pertenecientes a grupos repetidos, incluida la primera. En el ejemplo devuelve tres filas de C02. Para deduplicar, se necesita una política de precedencia: versión, fecha autorizada, prioridad de fuente u otra evidencia. No elegir `keep="first"` como política universal: el orden físico del archivo puede ser arbitrario.

### Paso 7. Cardinalidad

`df["customerID"].nunique()` devuelve 4 (C01, C02, C03 y C04). Por defecto excluye nulos. Cardinalidad distinta de identificadores no significa automáticamente que los cuatro sean válidos ni que representen cuatro clientes reales; solo describe valores distintos observados. Si se esperan exactamente una fila por cliente, el excedente de claves repetidas es 2/6 = 33,33 % de filas. Si el dataset representa cliente-mes, una clave compuesta podría ser necesaria.

| Concepto | Resultado de la muestra |
|---|---|
| Filas | 6 |
| Identificadores distintos | 4 |
| Duplicados exactos excedentes | 1 (fila 3) |
| Claves repetidas excedentes | 2 (filas 3 y 6) |
| Filas en grupo de clave repetida | 3 (filas 2, 3 y 6) |

**Pregunta:** ¿Cuál de las filas con C02 es correcta? No se puede determinar con estas columnas. Necesitamos conocer la granularidad, fechas de actualización o una referencia autorizada. El perfilamiento permite detectar la situación, no resolverla sin evidencia.

===
## 20. Laboratorio interactivo (III): estadísticas y distribución

### Paso 8. Estadística descriptiva

`pd.to_numeric(df["MonthlyCharges"], errors="coerce").describe()` calcula estadísticas sobre cuatro valores convertibles: 70, 85, 85 y 90. Pandas excluye los faltantes del resumen numérico. El conteo de valores evaluables es 4, no 6.

| Estadística | Resultado | Interpretación |
|---|---:|---|
| count | 4 | Valores no nulos convertidos |
| mean | 82,50 | (70 + 85 + 85 + 90) / 4 |
| std | 8,66 | Desviación estándar muestral (n − 1) |
| min / max | 70 / 90 | Extremos observados |
| 25 % / 50 % / 75 % | 81,25 / 85 / 86,25 | Cuartiles con interpolación predeterminada |

La media resume el centro aritmético y es sensible a extremos y repeticiones. La mediana es el valor central ordenado, y es más resistente a valores extremos. La desviación estándar representa dispersión alrededor de la media. Los cuartiles dividen la distribución ordenada; el rango intercuartílico (IQR) es Q3 − Q1. El criterio IQR identifica posibles outliers por fuera de Q1 − 1,5·IQR y Q3 + 1,5·IQR; es una señal estadística, no una regla universal de negocio. Con cuatro observaciones, su interpretación requiere especial cautela.

### Paso 9. Frecuencias de abandono

`df["Churn"].value_counts()` devuelve No = 3 y Yes = 3. Por filas, la proporción Yes es 3/6 = 50 %. La función excluye nulos por defecto; `dropna=False` permite incluirlos en el conteo. `normalize=True` calcula proporciones sobre las observaciones incluidas. En este caso no es válido afirmar que el 50 % de los clientes abandonó: C02 está repetido tres veces. El resultado describe filas de la muestra sintética.

```python
frecuencias = df["Churn"].value_counts(dropna=False)
proporciones = df["Churn"].value_counts(
    dropna=False, normalize=True
)
```

**Conclusión del laboratorio:** una cifra puede ser matemáticamente correcta para las filas incluidas y ser inadecuada para responder la pregunta empresarial. La clave, los faltantes, los duplicados y la granularidad modifican el significado de los indicadores. No es necesario corregir aún todos los problemas: documentar y justificar los tratamientos será parte de la clase 2.

===
## 20. Profundización: interpretación estadística de la muestra

El propósito de `describe()` no es memorizar nombres de estadísticas, sino identificar cómo cambia la lectura del conjunto según las observaciones incluidas. Retomemos los cuatro cargos convertibles de la muestra sintética: 70, 85, 85 y 90. La media es 82,50. La suma de desviaciones cuadráticas respecto a esa media es 225; al dividir entre n − 1 = 3 se obtiene varianza muestral de 75 y su raíz cuadrada es aproximadamente 8,66.

| Escenario ilustrativo | Valores | Media | Mediana |
|---|---|---:|---:|
| Muestra convertible | 70, 85, 85, 90 | 82,50 | 85 |
| Sin duplicado exacto | 70, 85, 90 | 81,67 | 85 |
| Con un cargo extremo adicional | 70, 85, 85, 90, 500 | 166 | 85 |

La primera comparación elimina únicamente la fila que repite todos los campos. No resuelve el conflicto de C02. La tercera agrega un dato ficticio independiente para mostrar la sensibilidad de la media. No demuestra que 500 sea un error: depende de la unidad monetaria, la referencia y el servicio contratado.

### Cuartiles y valores atípicos

Para los cuatro cargos iniciales, Q1 = 81,25 y Q3 = 86,25 con interpolación lineal predeterminada de Pandas. IQR = 5. El límite inferior convencional es 81,25 − 1,5 × 5 = 73,75 y el superior 86,25 + 1,5 × 5 = 93,75. El valor 70 sería señalado como posible atípico por ese criterio, aunque resulta perfectamente plausible como cargo. Con muestras pequeñas, este procedimiento tiene utilidad limitada y no reemplaza reglas de negocio.

```python
cargos = pd.to_numeric(df["MonthlyCharges"], errors="coerce")
q1, q3 = cargos.quantile([0.25, 0.75])
iqr = q3 - q1
atipicos = (cargos < q1 - 1.5 * iqr) | (cargos > q3 + 1.5 * iqr)
display(df.loc[atipicos.fillna(False)])
```

### El denominador cambia la respuesta

La muestra tiene seis filas y tres valores `Yes` (50 % de filas). Si solo se retira el duplicado exacto, quedan cinco filas con dos `Yes` (40 %). Si se confirma que hay una única observación válida por cliente y que C02 es el único cliente con `Yes`, serían cuatro clientes y una proporción del 25 %. Esta última interpretación requiere confirmar la granularidad y resolver el conflicto del cargo antes de usar el registro consolidado para otros cálculos.

**Pregunta integradora:** ¿cuál porcentaje es el correcto? Cada uno responde a una unidad y una política diferentes. El informe debe declarar numerador, denominador, tratamiento y limitaciones; no escoger el resultado que parezca más conveniente.

===
## 21. Actividad 1.1: orientación y criterios de evaluación

La carpeta «Del dato crudo al dato gobernado» corresponde al 40 % de la calificación total. Fecha de entrega según el calendario del curso de este portal: 27 de diciembre de 2026 (no figura en la Ruta ni en el documento de la actividad; confírmala en el aula virtual). Esta primera clase prepara directamente el criterio de carga y Data Profiling; la segunda aborda los demás componentes. Los siguientes requisitos proceden del documento oficial de la actividad 1.1.

| Criterio | Peso interno | Evidencia esperada |
|---|---:|---|
| Carga y Data Profiling | 25 % | Tipos, nulos, duplicados, columnas críticas |
| Limpieza y estandarización | 30 % | Tratamientos, justificación e impacto |
| Consultas y análisis | 25 % | Al menos cinco consultas relevantes |
| Principios de gobernanza | 20 % | Estándar, acceso, gestión y roles |

La ponderación interna del perfilamiento es 25 % del 40 % de la actividad, equivalente al 10 % de la nota definitiva. No añadir criterios calificables externos a la rúbrica. Para alcanzar niveles superiores, el diagnóstico debe ser sistemático, interpretado y vinculado con el propósito analítico, no una colección de salidas sin explicación.

### Ruta de práctica recomendada

Descarga el dataset, cárgalo en un notebook y realiza un diagnóstico preliminar de columnas críticas, tipos, nulos, duplicados y variables categóricas o numéricas. Conserva evidencias, observaciones y preguntas que permitan justificar tratamientos posteriores. Como ampliación, revisa distribuciones, extremos e inconsistencias. Esta guía no sustituye la actividad calificable ni propone una solución completa.

### Entrega final solicitada por la guía

Notebook ejecutado con análisis final, dataset ajustado y texto breve de gobernanza (5–6 líneas) que incluya estándar de datos, política de acceso y uso, frecuencia de actualización, validaciones mínimas y Data Owner y Data Steward. Se deben formular al menos cinco consultas de interés. Subir los materiales a una carpeta Drive o SharePoint y elaborar un documento Word con portada según APA, nombre de la actividad y enlace de acceso libre. Entregar el Word en el apartado Actuar. Verificar el acceso al enlace y evitar datos sensibles.

**Pregunta:** ¿Se evalúa solo que el código ejecute? No. La rúbrica valora diagnóstico, interpretación, relevancia de consultas, justificación de limpieza y coherencia de gobernanza. La evidencia técnica y la explicación deben acompañarse.

===
## 22–23. Cierre, repaso y lecturas

### Tres preguntas para consolidar

**¿De dónde provienen los datos?** Explicar procedencia, mecanismo de adquisición, entidad observada, período y restricciones. No basta decir que los datos están en un CSV: hay que identificar su origen y finalidad cuando se conozcan.

**¿Qué evidencia tenemos de su calidad?** Citar tipos, reglas, nulos, repeticiones, formatos, distribución y controles aplicados. Distinguir indicadores descriptivos de garantías de exactitud. Cuando no exista referencia, reconocer lo que no puede determinarse.

**¿Qué decisión permite tomar el diagnóstico?** Determinar si se puede continuar con el análisis, si se requiere tratamiento, una fuente adicional o aclarar el contrato. No asumir que toda anomalía debe eliminarse. El diagnóstico sirve para priorizar acciones justificadas.

### Preguntas de repaso

| Pregunta | Respuesta orientativa |
|---|---|
| ¿API y streaming son equivalentes? | No. API es un contrato de acceso; streaming es un patrón de procesamiento. |
| ¿Un nulo es siempre un error? | No. Depende de obligatoriedad, aplicabilidad y propósito. |
| ¿Batch es siempre más lento? | Depende de la métrica, recursos y configuración; la espera del ejemplo no mide capacidad real. |
| ¿Cardinalidad alta implica unicidad? | No necesariamente. Un conjunto puede tener muchas categorías y repeticiones. |
| ¿Qué diferencia hay entre validez y exactitud? | Validez comprueba reglas; exactitud requiere contrastar el valor con una referencia fiable. |
| ¿Un promedio con duplicados es incorrecto? | Puede ser correcto para filas y no para entidades; depende de la granularidad. |

### Trabajo autónomo y transición

Consulta los numerales 1.4–1.5 del libro «Adquisición, gestión y gobernanza de datos» y los recursos de EDA y análisis con Python. Adquiere el CSV, ejecuta e interpreta el perfilamiento y registra preguntas sobre valores que requieran tratamiento. ETL/ELT, limpieza, estandarización, consultas y gobernanza amplían posteriormente este diagnóstico hasta convertirlo en un proceso reproducible y argumentado.

===
## 24. Reserva: saturación, colas y capacidad

Esta diapositiva es opcional. El laboratorio representa una cola ideal sin pérdidas ni contrapresión. En cada segundo simulado ingresan λ eventos y se procesan hasta μ eventos, según la capacidad seleccionada. Si la entrada sostenida supera la capacidad, se acumulan pendientes. No hay límite de memoria modelado ni latencias reales de red o CPU.

FLOW: Productor (λ) | Cola pendiente | Consumidor (μ) | Procesados

### Ejemplo numérico

Con entrada de 10 eventos/s y capacidad de 6 eventos/s, al finalizar cada segundo el sistema recibe 10 y procesa 6, mientras haya eventos disponibles. La cola crece 4 eventos por segundo. El modelo de actualización es: Q(t+1) = max(0, Q(t) + λ − μ). El total de eventos procesados en un paso no puede superar ni la capacidad ni la suma de eventos pendientes y nuevos.

| Segundo | Entrada acumulada | Procesados acumulados | Pendientes |
|---:|---:|---:|---:|
| 1 | 10 | 6 | 4 |
| 2 | 20 | 12 | 8 |
| 3 | 30 | 18 | 12 |
| 4 | 40 | 24 | 16 |
| 5 | 50 | 30 | 20 |

Invariante del modelo: entrada acumulada = procesados acumulados + pendientes. La cola no se vuelve negativa. Si λ disminuye a 4 y μ continúa en 6, una cola existente se reduce a razón de 2 eventos por segundo hasta vaciarse. Si queda vacía, el procesamiento real no puede superar la nueva entrada disponible.

### Interpretación en sistemas reales

Un buffer puede absorber picos transitorios, pero no resuelve una sobrecarga sostenida. Las alternativas incluyen aumentar capacidad, reducir la tasa de llegada, redistribuir la carga, aplicar contrapresión (backpressure), limitar solicitudes o descartar eventos bajo una política explícita. La contrapresión es una señal o mecanismo que permite controlar la producción o entrega de datos cuando el consumidor no puede mantener el ritmo. No es equivalente a perder datos. Cada estrategia tiene efectos sobre latencia, disponibilidad, costos y consistencia.

**Pregunta:** ¿Aumentar el tamaño de la cola resuelve permanentemente λ > μ? No. Solo retrasa la saturación bajo entrada sostenida. Es necesario modificar la relación entre entrada y servicio o aceptar una política explícita de descarte o diferimiento.

===
## Glosario esencial

| Término | Definición de trabajo |
|---|---|
| Cardinalidad | Número de valores distintos de un atributo dentro de un conjunto observado. |
| Contrato de datos | Acuerdo sobre estructura, semántica, calidad, disponibilidad y responsabilidades de un intercambio de datos. |
| Granularidad | Nivel de detalle que representa cada registro, por ejemplo cliente, factura o cliente-mes. |
| Idempotencia | Propiedad por la cual repetir una operación no altera el resultado más allá de la primera aplicación válida. |
| Latencia | Tiempo que transcurre desde un evento hasta que un resultado queda disponible. |
| Throughput | Tasa a la que un sistema procesa o publica registros durante un intervalo. |
| Watermark | Criterio de procesamiento que ayuda a decidir cuánto esperar por eventos tardíos en una ventana. |

## Referencias y límites de la guía

### Documentos base consultados

Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). *Adquisición, gestión y gobernanza de datos*. Ediciones USTA Tunja. La ficha inicial del archivo consigna 2025; se cita la primera edición indicada, 2026. ISBN 978-628-7845-44-2. Capítulo 1, §§ 1.4, 1.4.1–1.4.3, 1.5, 1.5.1–1.5.3.

Universidad Santo Tomás. *Ruta general de aprendizaje: Adquisición, Gestión y Gobernanza de Datos*, versión 4. Competencias, metodología, organización formativa y distribución de evaluación.

Universidad Santo Tomás. *Descripción de la actividad 1.1. Sección formativa 1. Carpeta «Del dato crudo al dato gobernado»*, versión 4. Instrucciones, criterios técnicos y rúbrica.

Presentación propia *Clase 01 — Adquisición y exploración de datos*, HTML V3. Fuente de la secuencia, ejemplos sintéticos y controles de las demostraciones.

### Recursos sugeridos por la actividad

- Dataset Telco Customer Churn: https://www.kaggle.com/datasets/blastchar/telco-customer-churn
- Datademia (2025). ¿Qué es el EDA? https://www.youtube.com/watch?v=QXf1-4vftYk
- datasciencecamp (2023). Análisis de datos con Python, parte I. https://www.youtube.com/watch?v=ludqgCJe1aI
- Codificando Bits (2022). Limpieza de datos con Python y Pandas. https://www.youtube.com/watch?v=bGnD1Ki7j-g
- Documentación de Pandas (consulta técnica complementaria): https://pandas.pydata.org/docs/

Los enlaces externos se conservan como recursos propuestos; no se ha revisado el contenido íntegro de los videos ni se ha descargado el dataset real. Los flujos, ejemplos y las seis profundizaciones de la versión 3 son desarrollos explicativos propios y no reproducen figuras del libro. Los modelos de entrega, ventanas, contratos de datos y mecanismos estadísticos de faltantes se incluyen como preparación técnica complementaria, no como exigencias adicionales de las guías institucionales. La muestra de seis filas y sus cálculos se han verificado localmente con Pandas. Las cifras de Batch y de saturación derivan de las reglas explícitas de la simulación HTML, no de mediciones en infraestructura de producción.

### Antes de continuar el aprendizaje

Comprueba que la presentación abre, que los botones de simulación responden, que puedes acceder al CSV real y que el notebook de práctica tiene la ruta correcta. Revisa la guía institucional y el aula para confirmar las entregas. Mantén los conceptos complementarios como profundización; prioriza siempre la interpretación sobre la acumulación de contenido.
