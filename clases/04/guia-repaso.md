# Guía de repaso y apoyo

## Clase 04 — Integración de datos y arquitecturas analíticas

Versión 1.0 · Especialización en Ciencia de Datos · 11 de enero de 2027

### Cómo utilizar esta guía

Esta guía pública permite estudiar la Clase 04 sin haber asistido a la sesión. Acompaña las 25 diapositivas de la secuencia, las dos de contingencia, las ampliaciones del modo Estudio, las siete simulaciones de la clase y el notebook de laboratorio. Puedes recorrerla en orden o consultar el bloque que necesites. Cada sección combina fundamentación, un ejemplo con datos sintéticos, código que puedes ejecutar, interpretación de resultados, ejercicios y preguntas con respuesta explicada.

La Clase 03 enseñó a **medir** la calidad de un lote. La Clase 04 responde a la pregunta siguiente: cuando los datos viven en varios sistemas, ¿cómo se **reúnen** sin perder trazabilidad, sin duplicar cifras y sin mezclar significados distintos, y qué se puede aprender de la tabla resultante? La idea que ordena toda la guía es que **integrar es decidir**: cada unión, cada regla de mapeo y cada agregación cambia el número de filas o el significado de una cifra, y esa decisión debe poder explicarse y verificarse.

**Resultados de aprendizaje.** Al terminar el repaso podrás cumplir lo siguiente.

| Id | Podrás... | Dónde se trabaja |
|---|---|---|
| R1 | Distinguir integración física (consolidación) y lógica (federación, virtualización) y elegir según el escenario | Secciones 03–04 y 09–11 |
| R2 | Ejecutar y explicar joins y uniones verticales, anticipando el número de filas a partir de la cardinalidad | Sección 05–08 |
| R3 | Detectar expansión de filas, duplicación de métricas y diferencias entre SQL y pandas con claves nulas | Sección 05–08 |
| R4 | Integrar tres fuentes con un procedimiento de diez pasos que conserva los originales y registra rechazos, pendientes y conflictos | Sección 15 |
| R5 | Comparar Data Warehouse, Data Lake, Lakehouse, federación y virtualización por capas, consumidores y gobierno | Sección 09–11 |
| R6 | Diseñar una estrella simple declarando el grano y la aditividad de las medidas, y entender el papel de los datos maestros | Sección 12–13 |
| R7 | Agregar sin cambiar el grano por accidente y distinguir `COUNT(*)` de `COUNT(columna)` | Sección 16 |
| R8 | Preparar variables sin fuga de información y aplicar un árbol de decisión interpretando Gini y métricas | Secciones 17 y 18–20 |
| R9 | Aplicar K-Means con escala, inercia, convergencia y políticas explícitas de empate y de grupo vacío | Sección 21–22 |
| R10 | Orientar los pasos 6 a 8 de la Actividad 2.1 sin resolverla | Sección 23 |

Los conceptos de las clases anteriores se mencionan por su identificador en la biblioteca (por ejemplo, `etl`, `linaje`, `cardinalidad`, `integridad-referencial`, `fuga-informacion`) y no se redefinen aquí.

### Convenciones y límites

- **Contenido institucional.** Se cita por documento y página del visor, por ejemplo «“Adquisición, gestión y gobernanza de datos”, pp. 60-61» o «Actividad 2.1, p. 4». El libro es *Adquisición, gestión y gobernanza de datos*. Está redactado con palabras propias.
- **Elaboración didáctica.** El caso de telecomunicaciones, los joins Right y Cross, la cardinalidad 1:1, 1:N y N:M, la expansión de filas, la comparación entre apilar y unir, la semántica de nulos SQL frente a pandas, los diez pasos del laboratorio, los criterios para comparar arquitecturas, la política de K-Means y el árbol con Gini son desarrollos propios de esta clase. Se rotulan como tales.
- **Profundización de literatura externa.** El Data Lakehouse, el modelado dimensional detallado (grano y aditividad), la virtualización, el criterio de Gini, K-Means, las métricas de clasificación y la fuga de información no están desarrollados en el libro. Se rotulan «Profundización» y no forman parte de la rúbrica.
- **Dos sentidos de «Accuracy».** El libro llama «precisión (Accuracy)» a la dimensión de calidad que la Clase 03 midió. En clasificación, *Accuracy* es la proporción de predicciones correctas. No son lo mismo, y *Precision* de clasificación tampoco es la precisión de medida. La guía los separa donde corresponde.
- **Simulaciones pedagógicas.** Las simulaciones y los ejemplos de arquitectura no son infraestructura real ni afirman cifras universales de costo, latencia o rendimiento.
- **Datos sintéticos.** Todos los ejemplos usan un operador ficticio de telecomunicaciones, sin datos personales reales. Ningún resultado procede de los conjuntos de la Actividad 2.1.
- **Código verificado.** Cada fragmento de Python y de SQL se ejecutó, en orden y en un mismo intérprete (Python con pandas 2.3, sqlite3 y scikit-learn 1.8), y cada bloque de salida es la salida real. El código imprime con punto decimal; en el texto los números se escriben con coma, como en español.
- **No se resuelve la actividad.** La guía orienta la Actividad 2.1 sin entregar una solución, una plantilla calificable ni criterios adicionales a los de la rúbrica.

### Datos de trabajo de la guía

El caso es un operador ficticio de telecomunicaciones con tres sistemas fuente y dos catálogos:

- **CRM** (`crm_clientes`, una fila por cliente): identifica al cliente como `customer_id` (C01 a C10). El cliente C07 aparece dos veces, con dos variantes del nombre y el mismo correo.
- **ERP** (`erp_facturas`, una fila por factura, es decir, por cliente y periodo): usa otro nombre y otro tipo de clave (`id_cliente`, entero), guarda `valor` como texto, codifica el segmento con `tipo` R o B, y contiene una factura de un cliente que no existe (11) y una factura sin cliente.
- **Soporte** (`soporte_tickets`, una fila por ticket): no usa el identificador del CRM; se vincula por correo, con mayúsculas y espacios sobrantes. Un ticket trae un correo que no está en el CRM y una referencia a C08, y otro no tiene cliente.
- **Catálogos**: `planes` y `promociones` (un plan puede tener varias promociones).

Las tablas son pequeñas a propósito y reproducen el conjunto de pruebas de la clase. El código las construye una sola vez y las copia en una base SQLite en memoria (`con`) para las consultas SQL.

```python
import sqlite3

import numpy as np
import pandas as pd

pd.set_option("display.width", 92)
pd.set_option("display.max_columns", 20)

crm = pd.DataFrame([
    ("C01", "Ana Ruiz", "ana.ruiz@correo.test", "Bogotá", "Hogar", "2025-01-15"),
    ("C02", "Luis Peña", "luis.pena@correo.test", "Medellín", "Empresa", "2024-11-03"),
    ("C03", "Marta Gil", "marta.gil@correo.test", "Cali", "Hogar", "2025-03-20"),
    ("C04", "Jorge Díaz", "jorge.diaz@correo.test", "Bogotá", "Hogar", "2024-06-10"),
    ("C05", "Sofía León", "sofia.leon@correo.test", "Tunja", "Empresa", "2025-02-01"),
    ("C06", "Pedro Mora", "pedro.mora@correo.test", "Bogotá", "Hogar", "2025-05-12"),
    ("C07", "Laura Vega", "laura.vega@correo.test", "Medellín", "Hogar", "2024-09-30"),
    ("C07", "Laura Vega Ríos", "laura.vega@correo.test", "Medellín", "Hogar", "2024-09-30"),
    ("C08", "Andrés Cano", "andres.cano@correo.test", "Cali", "Empresa", "2025-04-18"),
    ("C09", "Elena Ríos", "elena.rios@correo.test", "Tunja", "Hogar", "2025-06-25"),
    ("C10", "Raúl Soto", "raul.soto@correo.test", "Bogotá", "Empresa", "2025-07-01"),
], columns=["customer_id", "nombre", "email", "ciudad", "segmento", "fecha_alta"])

erp = pd.DataFrame([
    ("F01", 1, "2026-10", "45900", "P1", "R"), ("F02", 1, "2026-11", "45900", "P1", "R"),
    ("F03", 2, "2026-10", "189900", "P3", "B"), ("F04", 2, "2026-11", "189900", "P3", "B"),
    ("F05", 3, "2026-11", "79900", "P2", "R"), ("F06", 4, "2026-10", "79900", "P2", "R"),
    ("F07", 4, "2026-11", "79900", "P2", "R"), ("F08", 5, "2026-11", "189900", "P3", "R"),
    ("F09", 6, "2026-11", "45900", "P1", "R"), ("F10", 7, "2026-10", "79900", "P2", "R"),
    ("F11", 8, "2026-11", "189900", "P3", "B"), ("F12", 10, "2026-11", "189900", "P3", "B"),
    ("F13", 11, "2026-11", "45900", "P1", "R"), ("F14", None, "2026-11", "45900", "P1", "R"),
    ("F15", 3, "2026-10", "", "P2", "R"),
], columns=["factura", "id_cliente", "periodo", "valor", "plan_cod", "tipo"])
erp["id_cliente"] = erp["id_cliente"].astype("Int64")

soporte = pd.DataFrame([
    ("T01", "ANA.RUIZ@correo.test ", "C01", "2026-10-05", "facturación", 12),
    ("T02", "ana.ruiz@correo.test", "C01", "2026-11-02", "técnico", 30),
    ("T03", "ana.ruiz@correo.test", "C01", "2026-11-20", "técnico", 25),
    ("T04", "luis.pena@correo.test", "C02", "2026-11-11", "comercial", 8),
    ("T05", "jorge.diaz@correo.test", "C04", "2026-10-14", "técnico", 40),
    ("T06", "laura.vega@correo.test", "C07", "2026-11-03", "facturación", 15),
    ("T07", "acano@otra.test", "C08", "2026-11-09", "técnico", 20),
    ("T08", "nuevo@correo.test", None, "2026-11-15", "comercial", 5),
], columns=["ticket", "correo", "cliente_ref", "fecha", "categoria", "minutos"])

planes = pd.DataFrame({"plan_cod": ["P1", "P2", "P3"], "plan": ["Básico", "Plus", "Empresa"],
                       "precio_lista": [45900, 79900, 189900]})
promociones = pd.DataFrame({"promo": ["PR1", "PR2", "PR3"], "plan_cod": ["P1", "P3", "P3"],
                            "descripcion": ["Descuento del 10 %", "Soporte prioritario",
                                            "Línea adicional"]})

tablas = {"crm_clientes": crm, "erp_facturas": erp, "soporte_tickets": soporte,
          "planes": planes, "promociones": promociones}
con = sqlite3.connect(":memory:")
for nombre, tabla in tablas.items():
    tabla.to_sql(nombre, con, index=False)

for nombre, tabla in tablas.items():
    print(f"{nombre:16} {tabla.shape[0]:2} filas, {tabla.shape[1]} columnas")
print(erp.head(4).to_string(index=False))
```

```text
crm_clientes     11 filas, 6 columnas
erp_facturas     15 filas, 6 columnas
soporte_tickets   8 filas, 6 columnas
planes            3 filas, 3 columnas
promociones       3 filas, 3 columnas
factura  id_cliente periodo  valor plan_cod tipo
    F01           1 2026-10  45900       P1    R
    F02           1 2026-11  45900       P1    R
    F03           2 2026-10 189900       P3    B
    F04           2 2026-11 189900       P3    B
```

Las tres fuentes describen al mismo cliente con claves distintas y con granularidades distintas: el CRM tiene una fila por cliente, el ERP una por factura y soporte una por ticket. Sumar o contar sin tener presente esa diferencia es el origen de la mayoría de los errores de esta clase.

===
## 01–02. De la calidad a la integración

**Resultado de aprendizaje:** ubicar la Clase 04 después de medir la calidad (Clase 03) y reconocer por qué integrar datos sin validarlos arrastra los problemas a la tabla integrada. Referencia: diapositivas 1 y 2; «Adquisición, gestión y gobernanza de datos», pp. 60-61.

### Tres preguntas en secuencia

| Clase | Pregunta | Qué produce |
|---|---|---|
| 02 | ¿Cómo se transforma un conjunto de datos con decisiones documentadas? | Datos ajustados |
| 03 | ¿Cuán adecuado es un lote para su propósito y qué regla lo demuestra? | Indicadores y decisiones de calidad |
| 04 | ¿Cómo se reúnen datos de varios sistemas sin perder trazabilidad ni duplicar cifras? | Una tabla integrada y un criterio para elegir arquitectura |

La Actividad 2.1 sigue ese orden: los pasos 3 a 5 (fuentes, diagnóstico y preparación) se trabajaron en la Clase 03 y son el requisito previo de los pasos 6 a 8 de esta clase (Actividad 2.1, pp. 3-4). Integrar datos que no se validaron reproduce en la tabla final las claves duplicadas, los tipos incompatibles y los valores faltantes de cada fuente, y además los multiplica cuando la unión expande filas.

### Qué dice el libro

El libro entiende la integración como reunir los datos de la organización en un lugar, con buena calidad, sin contradicciones y disponibles para quien los necesite. Presenta el Data Warehouse y el Data Lake como centros de información y la consolidación mediante ETL como una vía; describe la federación como la alternativa en la que los datos permanecen en sus fuentes y se consultan mediante vistas unificadas o virtualizadas («Adquisición, gestión y gobernanza de datos», pp. 60-61). La Ruta general de aprendizaje formula la pregunta problematizadora de la sección: cómo operan los procesos de integración y federación y qué ventajas ofrecen.

### Ejercicios y preguntas

- **Pregunta 1.** ¿Por qué no basta con que cada fuente, por separado, tenga buena calidad? **Respuesta:** porque la calidad de una tabla integrada depende también de que las claves sean compatibles, de que los significados coincidan y de que la unión no cambie el número de filas sin que nadie lo advierta. Dos fuentes limpias pueden producir una tabla incorrecta.
- **Pregunta 2.** ¿Qué dice el libro sobre la federación y qué agrega esta clase? **Respuesta:** el libro la describe (datos en sus fuentes, vistas unificadas, útil cuando replicar no es viable). La clase añade la comparación por criterios y las simulaciones, que son elaboración didáctica.

===
## 03–04. Integración, consolidación y federación

**Resultado de aprendizaje:** diferenciar consolidación física de federación y virtualización, y explicar por qué la compatibilidad de esquema, la compatibilidad semántica y el linaje condicionan cualquier integración. Referencia: diapositivas 3 y 4; «Adquisición, gestión y gobernanza de datos», pp. 60-62 y 66-67.

### Consolidar o federar

La **consolidación** (`consolidacion-datos`) copia los datos de las fuentes a un destino común mediante un proceso `etl` o `elt` y los almacena allí, normalmente en un Data Warehouse o en un Data Lake. La consulta se hace sobre la copia. La **federación** (`federacion-datos`) deja los datos en sus sistemas y expone una vista unificada que los consulta cuando se necesita. La **virtualización** (`virtualizacion-datos`) es la capa que presenta esa vista como si fuera una sola base, sin materializarla. El libro describe la federación como útil cuando replicar los datos no es factible por razones de seguridad, de costo o de rendimiento, y resalta la autonomía de cada sistema fuente («Adquisición, gestión y gobernanza de datos», pp. 60-61).

| Criterio | Consolidación | Federación o virtualización |
|---|---|---|
| ¿Dónde viven los datos para consultar? | En el destino, como copia | En las fuentes |
| Frescura | Tan reciente como la última carga | La del sistema fuente en el momento de la consulta |
| Carga sobre los sistemas fuente | Se concentra en las ventanas de carga | Cada consulta puede llegar a los sistemas fuente |
| Histórico y transformaciones pesadas | Se materializan y se conservan | Se recalculan o dependen de cada fuente |
| Riesgo característico | Copia desactualizada (desincronización) | Dependencia de la disponibilidad y el rendimiento de cada fuente |

El cuadro es una **elaboración didáctica** para comparar; no afirma cifras de costo ni de latencia, que dependen de cada implementación. El siguiente ejemplo reduce la idea a lo esencial con una base SQLite en memoria: una copia física (`CREATE TABLE ... AS`) y una vista (`CREATE VIEW`) sobre la misma fuente. La vista de SQLite es una simplificación: una federación real consulta sistemas distintos, no una sola base.

```python
fuente = sqlite3.connect(":memory:")
fuente.execute("CREATE TABLE facturas (factura TEXT, valor INTEGER)")
fuente.executemany("INSERT INTO facturas VALUES (?, ?)", [("F01", 45900), ("F02", 45900)])
fuente.execute("CREATE TABLE copia AS SELECT * FROM facturas")   # consolidación: copia física
fuente.execute("CREATE VIEW vista AS SELECT * FROM facturas")    # virtualización: sin copia
fuente.execute("INSERT INTO facturas VALUES ('F03', 79900)")      # la fuente cambia después

for nombre in ("facturas", "copia", "vista"):
    filas, suma = fuente.execute(f"SELECT COUNT(*), SUM(valor) FROM {nombre}").fetchone()
    print(f"{nombre:9} filas {filas}  suma {suma}")
```

```text
facturas  filas 3  suma 171700
copia     filas 2  suma 91800
vista     filas 3  suma 171700
```

La copia quedó desactualizada: es el riesgo de **desincronización** que el libro asocia a los métodos de sincronización («Adquisición, gestión y gobernanza de datos», pp. 67-68). La vista siempre refleja la fuente, a cambio de depender de ella en cada consulta. Ninguna opción es mejor en abstracto; la elección depende del escenario, como se verá en la sección 09–11.

### Esquema, semántica y linaje

Para integrar hay que resolver tres problemas distintos, que conviene no mezclar.

| Problema | Pregunta | Ejemplo del caso |
|---|---|---|
| **Compatibilidad de esquema** (`compatibilidad-esquema`) | ¿Las columnas, los tipos y las claves se pueden alinear? | `customer_id` (texto «C01») en el CRM frente a `id_cliente` (entero 1) en el ERP; `valor` es texto en el ERP |
| **Compatibilidad semántica** (`compatibilidad-semantica`) | ¿Las columnas con el mismo significado aparente significan lo mismo? | `segmento` (Hogar o Empresa) en el CRM frente a `tipo` (R o B) en el ERP; C05 es Empresa en el CRM y R (Hogar) en el ERP |
| **Linaje** (`linaje`) | ¿Se puede reconstruir de dónde salió cada valor y qué se le hizo? | Qué filas se rechazaron, cuáles quedaron pendientes y por qué |

La compatibilidad de esquema se resuelve con un **mapeo de columnas** (`mapeo-columnas`), que declara cómo cada columna de cada fuente se convierte en la columna del modelo común. La compatibilidad semántica exige una decisión de negocio: cuando dos sistemas discrepan, ¿cuál manda? Es la idea de **fuente de verdad** (`fuente-verdad`) que aparece en la sección 12–13. El linaje es lo que permite auditar después esas decisiones; por eso el libro insiste en documentar y versionar las reglas de transformación («Adquisición, gestión y gobernanza de datos», pp. 66-67).

Un mapeo declarado como datos, y no escondido en el código, ya es una forma de linaje:

```python
mapeo = {
    "clave_cliente": {"crm_clientes": "customer_id",
                      "erp_facturas": "id_cliente -> 'C' + dos dígitos",
                      "soporte_tickets": "correo normalizado contra crm_clientes.email"},
    "valor": "texto -> número; cadena vacía = faltante",
    "tipo_erp": {"R": "Hogar", "B": "Empresa"},
    "fuente_de_verdad_segmento": "crm_clientes",
}
for campo, regla in mapeo.items():
    for clave, valor in (regla.items() if isinstance(regla, dict) else [("", regla)]):
        print(f"{campo:26} {clave + ': ' if clave else ''}{valor}")
```

```text
clave_cliente              crm_clientes: customer_id
clave_cliente              erp_facturas: id_cliente -> 'C' + dos dígitos
clave_cliente              soporte_tickets: correo normalizado contra crm_clientes.email
valor                      texto -> número; cadena vacía = faltante
tipo_erp                   R: Hogar
tipo_erp                   B: Empresa
fuente_de_verdad_segmento  crm_clientes
```

### Ejercicios y preguntas

- **Pregunta 1.** Una consulta federada devuelve hoy un valor distinto del de ayer sin que nadie haya cargado datos. ¿Es un defecto? **Respuesta:** no necesariamente. La federación lee la fuente en el momento de la consulta, así que refleja sus cambios. Si el análisis necesita una foto estable, hace falta una copia versionada.
- **Pregunta 2.** `segmento = 'Hogar'` en el CRM y `tipo = 'R'` en el ERP, ¿es un problema de esquema o de semántica? **Respuesta:** ambos: son nombres y codificaciones distintos (esquema), y además pueden discrepar para un mismo cliente (semántica), como ocurre con C05. El primero se resuelve con un mapeo; el segundo, con una regla de fuente de verdad.
- **Ejercicio 3.** Escribe en una frase por qué no basta con renombrar columnas para integrar dos fuentes. **Respuesta:** renombrar resuelve nombres, pero no tipos, codificaciones, granularidades ni discrepancias de significado; esas decisiones se declaran en el mapeo y se registran.

===
## 05–08. Joins, cardinalidad y conflictos

**Resultado de aprendizaje:** anticipar cuántas filas produce una unión a partir de la cardinalidad, distinguir unir de apilar, y explicar por qué una clave nula se empareja en pandas pero no en SQL. Referencia: diapositivas 5 a 8; «Adquisición, gestión y gobernanza de datos», pp. 64-65 (fusión de datos y tipos de unión); cardinalidad, expansión y nulos son elaboración didáctica.

### Los cinco tipos de unión

La **fusión de datos** (`fusion-datos`) combina registros de varias fuentes mediante una **clave de integración** (`clave-integracion`): un identificador, un código, una fecha o un atributo común («Adquisición, gestión y gobernanza de datos», p. 64). El libro presenta Inner Join (solo coincidencias), Left Join y Outer Join (todos los registros). Esta guía añade Right y Cross Join como elaboración didáctica.

| Tipo | Conserva | Filas sin pareja |
|---|---|---|
| `inner-join` | Solo las parejas que coinciden | Se descartan de ambos lados |
| `left-join` | Todas las filas de la tabla izquierda | Las de la izquierda quedan con nulos a la derecha |
| `right-join` | Todas las filas de la tabla derecha | Las de la derecha quedan con nulos a la izquierda |
| `full-outer-join` | Todas las filas de ambas tablas | Las dos clases de filas sin pareja se conservan |
| `cross-join` | Todas las combinaciones posibles | No usa clave: es el producto cartesiano |

Para verlo con datos pequeños, `clientes_j` tiene cuatro clientes (C09 no tiene facturas) y `facturas_j` seis facturas (la F13 pertenece a C11, que no está en la tabla de clientes). La relación es **uno a muchos (1:N)**: un cliente puede tener varias facturas.

```python
clientes_j = pd.DataFrame({"cliente": ["C01", "C02", "C03", "C09"],
                           "segmento": ["Hogar", "Empresa", "Hogar", "Hogar"]})
facturas_j = pd.DataFrame({"factura": ["F01", "F02", "F03", "F04", "F05", "F13"],
                           "cliente": ["C01", "C01", "C02", "C02", "C03", "C11"],
                           "valor": [45900, 45900, 189900, 189900, 79900, 45900]})

print("suma de valor en facturas_j:", facturas_j["valor"].sum())
for how in ["inner", "left", "right", "outer", "cross"]:
    r = (clientes_j.merge(facturas_j, how="cross") if how == "cross"
         else clientes_j.merge(facturas_j, on="cliente", how=how))
    print(f"{how:6} filas {len(r):2}  suma de valor {int(r['valor'].sum()):>9,}")
```

```text
suma de valor en facturas_j: 597400
inner  filas  5  suma de valor   551,500
left   filas  6  suma de valor   551,500
right  filas  6  suma de valor   597,400
outer  filas  7  suma de valor   597,400
cross  filas 24  suma de valor 2,389,600
```

El `inner` y el `left` pierden la factura F13 (por eso su suma baja de 597 400 a 551 500): la factura de un cliente inexistente no aparece. El `right` y el `outer` la conservan, con el cliente vacío. El `cross` produce 4 × 6 = 24 combinaciones y una suma sin significado: es una herramienta útil para generar combinaciones, no para integrar.

La misma consulta en SQL (SQLite 3.39 o posterior admite `RIGHT JOIN` y `FULL OUTER JOIN`):

```python
clientes_j.to_sql("clientes_j", con, index=False)
facturas_j.to_sql("facturas_j", con, index=False)
```

```sql
SELECT 'inner' AS tipo, COUNT(*) AS filas
FROM clientes_j c JOIN facturas_j f ON f.cliente = c.cliente
UNION ALL
SELECT 'left', COUNT(*) FROM clientes_j c LEFT JOIN facturas_j f ON f.cliente = c.cliente
UNION ALL
SELECT 'right', COUNT(*) FROM clientes_j c RIGHT JOIN facturas_j f ON f.cliente = c.cliente
UNION ALL
SELECT 'full', COUNT(*) FROM clientes_j c FULL OUTER JOIN facturas_j f ON f.cliente = c.cliente
UNION ALL
SELECT 'cross', COUNT(*) FROM clientes_j c CROSS JOIN facturas_j f;
```

```text
tipo   filas
inner  5
left   6
right  6
full   7
cross  24
```

### Cardinalidad y expansión de filas

La **cardinalidad de la relación** (`cardinalidad-relacion`) describe cuántas filas de un lado pueden corresponder a una fila del otro: 1:1, 1:N o N:M. Predice el tamaño del resultado. Para cada valor de la clave, el `inner` produce (filas a la izquierda) × (filas a la derecha). Es la **expansión de filas** (`expansion-filas`). Una relación 1:1 nunca crece; una 1:N crece hasta el tamaño del lado N; una N:M puede crecer más que cualquiera de las dos tablas.

```python
por_clave_i = clientes_j["cliente"].value_counts()
por_clave_d = facturas_j["cliente"].value_counts()
inner_esperado = int((por_clave_i * por_clave_d).dropna().sum())
solo_izquierda = int((~clientes_j["cliente"].isin(facturas_j["cliente"])).sum())
print("filas esperadas del inner:", inner_esperado)
print("filas esperadas del left :", inner_esperado + solo_izquierda)
```

```text
filas esperadas del inner: 5
filas esperadas del left : 6
```

Los valores coinciden con los de la ejecución anterior (5 y 6). La habilidad que importa es **estimar antes de ejecutar**: si el resultado no coincide con la estimación, hay claves duplicadas o nulas que nadie previó.

### Duplicación de métricas

Cuando la relación es N:M, la unión repite filas, y repetir filas repite sus valores. Es la **duplicación de métricas** (`duplicacion-metricas`). El ejemplo une cuatro facturas con las promociones por plan; el plan P3 tiene dos promociones, el P2 ninguna.

```python
fact_nm = pd.DataFrame({"factura": ["F01", "F03", "F04", "F05"],
                        "plan_cod": ["P1", "P3", "P3", "P2"],
                        "valor": [45900, 189900, 189900, 79900]})
promo_nm = promociones.copy()

for how in ("inner", "left"):
    r = fact_nm.merge(promo_nm, on="plan_cod", how=how)
    print(f"{how:5} filas {len(r)}  suma de valor {int(r['valor'].sum()):,}")
print("suma real antes de unir:", fact_nm["valor"].sum())
union = fact_nm.merge(promo_nm, on="plan_cod")
print(union[["factura", "promo", "valor"]].to_string(index=False))
```

```text
inner filas 5  suma de valor 805,500
left  filas 6  suma de valor 885,400
suma real antes de unir: 505600
factura promo  valor
    F01   PR1  45900
    F03   PR2 189900
    F03   PR3 189900
    F04   PR2 189900
    F04   PR3 189900
```

La suma del `inner` supera la real porque F03 y F04 aparecen dos veces, y además F05 desaparece porque su plan no tiene promociones. Una sola unión produjo dos errores opuestos en la misma cifra. Dos defensas:

- **Anticipar la cardinalidad** y declararla al unir. El parámetro `validate=` de `merge` falla si la relación real no es la esperada.
- **Auditar el resultado** con `indicator=True`, que agrega una columna que indica de qué lado vino cada fila.

```python
try:
    fact_nm.merge(promo_nm, on="plan_cod", validate="many_to_one")
except pd.errors.MergeError as error:
    print("MergeError:", error)

auditoria = clientes_j.merge(facturas_j, on="cliente", how="outer", indicator=True)
print(auditoria["_merge"].value_counts().to_string())
```

```text
MergeError: Merge keys are not unique in right dataset; not a many-to-one merge
_merge
both          5
left_only     1
right_only    1
```

`validate="many_to_one"` espera que las claves de la tabla derecha sean únicas; como P3 se repite, pandas lo rechaza antes de producir una cifra engañosa. Los valores de `validate` son `one_to_one`, `one_to_many`, `many_to_one` y `many_to_many`.

### Apilar no es unir

Unir (JOIN) añade **columnas** a partir de una clave. Apilar, con `UNION` en SQL o `concat` en pandas, añade **filas** de tablas con la misma estructura (`union-vertical`). Son operaciones distintas y mezclarlas produce tablas absurdas. Los dos periodos de facturación del ERP son un caso legítimo de apilado.

```python
f_oct = erp[erp["periodo"] == "2026-10"]
f_nov = erp[erp["periodo"] == "2026-11"]
apilado = pd.concat([f_oct, f_nov], ignore_index=True)
print(len(f_oct), "+", len(f_nov), "=", len(apilado), "filas;", apilado.shape[1], "columnas")

mal = pd.concat([crm[["customer_id", "nombre"]], erp[["factura", "valor"]]], ignore_index=True)
vacias = int(mal.isna().sum().sum())
print("apilar tablas distintas:", mal.shape, "con", vacias, "celdas vacías")
```

```text
5 + 10 = 15 filas; 6 columnas
apilar tablas distintas: (26, 4) con 52 celdas vacías
```

El segundo apilado «funciona» sin error y deja la mitad de las celdas vacías: nada en la operación avisa que las tablas no son comparables. En SQL, `UNION ALL` conserva todas las filas y `UNION` elimina las duplicadas, lo que puede cambiar el conteo sin avisar:

```sql
SELECT plan_cod FROM erp_facturas WHERE periodo = '2026-10'
UNION ALL
SELECT plan_cod FROM erp_facturas WHERE periodo = '2026-11';

SELECT plan_cod FROM erp_facturas WHERE periodo = '2026-10'
UNION
SELECT plan_cod FROM erp_facturas WHERE periodo = '2026-11';
```

```text
plan_cod
P1
P3
P2
P2
P2
P1
P3
P2
P2
P3
P1
P3
P3
P1
P1

plan_cod
P1
P2
P3
```

### Claves nulas: SQL y pandas no coinciden

En SQL, `NULL` significa «valor desconocido» y `NULL = NULL` no es verdadero: una fila con clave nula nunca encuentra pareja en un JOIN. En pandas, `merge` **empareja** entre sí las claves `NaN` o `None`. La misma unión produce resultados distintos en cada herramienta.

```python
f_nula = pd.DataFrame({"factura": ["F12", "F13", "F14"], "cliente": ["C10", "C11", None]})
t_nula = pd.DataFrame({"ticket": ["T04", "T08"], "cliente": ["C10", None]})
f_nula.to_sql("f_nula", con, index=False)
t_nula.to_sql("t_nula", con, index=False)

print("pandas inner:", len(f_nula.merge(t_nula, on="cliente")))
print("pandas outer:", len(f_nula.merge(t_nula, on="cliente", how="outer")))
f_ok, t_ok = f_nula.dropna(subset=["cliente"]), t_nula.dropna(subset=["cliente"])
print("pandas inner con dropna previo:", len(f_ok.merge(t_ok, on="cliente")))
```

```text
pandas inner: 2
pandas outer: 3
pandas inner con dropna previo: 1
```

```sql
SELECT (SELECT COUNT(*) FROM f_nula f JOIN t_nula t ON t.cliente = f.cliente) AS sql_inner,
       (SELECT COUNT(*) FROM f_nula f FULL OUTER JOIN t_nula t ON t.cliente = f.cliente)
         AS sql_full;
```

```text
sql_inner  sql_full
1          4
```

Con el mismo dato, el `inner` da 2 filas en pandas (C10 y la pareja de nulos) y 1 en SQL; el `outer` da 3 en pandas y 4 en SQL. La pareja de nulos de pandas es una coincidencia espuria: F14 y T08 no tienen nada en común. La política recomendada es explícita: validar y tratar las claves nulas **antes** de unir (en el caso, F14 se rechaza por no tener cliente), de modo que ninguna herramienta decida por nosotros.

| Tipo | Filas en SQL | Filas en pandas |
|---|---|---|
| inner | 1 | 2 |
| left | 3 | 3 |
| right | 2 | 2 |
| full | 4 | 3 |
| cross | 6 | 6 |

### Ejercicios y preguntas

- **Ejercicio 1.** Una tabla de 4 clientes se une por `cliente` con una de 6 facturas y el resultado del `left` tiene 7 filas en lugar de 6. ¿Qué sospechas? **Respuesta:** que la clave del lado izquierdo no es única (un cliente repetido) o que hay claves nulas emparejadas en pandas. Antes de seguir se verifica la unicidad de la clave y se usa `validate="one_to_many"`.
- **Ejercicio 2.** ¿Cuántas filas da el `inner` si la tabla izquierda tiene el cliente C01 dos veces y la derecha tiene tres facturas de C01? **Respuesta:** 2 × 3 = 6 para esa clave. La expansión es multiplicativa.
- **Pregunta 3.** ¿Por qué `validate=` es mejor que revisar el número de filas después? **Respuesta:** porque falla antes de producir el resultado y declara la cardinalidad esperada como parte del código. El conteo posterior depende de que alguien lo recuerde.
- **Pregunta 4.** ¿Se puede arreglar la duplicación de F03 y F04 con `drop_duplicates` sobre el resultado? **Respuesta:** no de forma segura. Las filas repetidas son legítimas desde la unión (cada una con una promoción distinta) y borrarlas oculta el problema. La solución es unir en el grano correcto o agregar las promociones antes.
- **Pregunta 5.** ¿Qué hace `indicator=True` por la auditoría? **Respuesta:** deja constancia de qué filas tuvieron pareja (`both`) y cuáles no (`left_only`, `right_only`), de modo que los descartes dejan de ser silenciosos.

===
## 09–11. Arquitecturas analíticas

**Resultado de aprendizaje:** comparar Data Warehouse, Data Lake, Lakehouse, federación y virtualización por criterios, y distinguir compartir, intercambiar y sincronizar datos. Referencia: diapositivas 9 a 11; «Adquisición, gestión y gobernanza de datos», pp. 60-62, 67-69 y 80-81; Lakehouse es profundización.

### Cinco opciones

| Opción | Qué es | Respaldo |
|---|---|---|
| **Data Warehouse** (`data-warehouse`) | Repositorio integrado, histórico, no volátil y separado de los sistemas transaccionales; recibe datos limpios y modelados, típicamente por `etl` | «Adquisición, gestión y gobernanza de datos», pp. 61-62 |
| **Data Lake** (`data-lake`) | Almacena los datos en su formato original, sin estructura inicial obligatoria; la estructura se aplica al leer | «Adquisición, gestión y gobernanza de datos», pp. 80-81 |
| **Data Lakehouse** (`data-lakehouse`) | Plataforma que intenta combinar el almacenamiento abierto del lake con la gestión y las garantías de consulta del warehouse | Profundización (Armbrust et al., 2021; Janssen et al., 2024); el libro solo cita a Janssen en su bibliografía, p. 91 |
| **Federación** | Los datos permanecen en las fuentes; una vista unificada los consulta | «Adquisición, gestión y gobernanza de datos», pp. 60-61 y 67-69 |
| **Virtualización** (`virtualizacion-datos`) | La capa lógica que presenta varias fuentes como una sola base, sin copiar | «Adquisición, gestión y gobernanza de datos», pp. 60-61; el término técnico es elaboración didáctica |

El libro describe el Data Warehouse con las cuatro características de Inmon (integrado, histórico, no volátil y separado de lo transaccional) y recuerda que su ETL extrae, limpia, normaliza a un modelo común y carga («Adquisición, gestión y gobernanza de datos», pp. 61-62). También cita que una parte mayoritaria de los datos de las organizaciones es no estructurada, lo que explica el interés en el Data Lake. Un **Data Lakehouse** es una arquitectura posterior que busca reunir ambas ventajas; se presenta aquí como profundización y no como requisito.

### Criterios para comparar

Ninguna opción gana en todos los criterios. El cuadro compara de forma cualitativa y sin cifras; es **elaboración didáctica** y no una norma.

| Criterio | Warehouse | Lake | Lakehouse (prof.) |
|---|---|---|---|
| Esquema | Se define antes de cargar | Se interpreta al leer | Combinado |
| Tipo de datos | Sobre todo estructurados | Cualquiera | Cualquiera |
| ¿Hay copia? | Sí | Sí | Sí |
| Consumidores típicos | Informes e indicadores | Exploración y ciencia de datos | Ambos |
| Gobierno | Fuerte y centralizado | Exige catálogo, metadatos y controles | Controles integrados en la plataforma |
| Riesgo característico | Rigidez ante cambios y datos nuevos | Un lake sin metadatos ni dueño se vuelve ilegible | Complejidad de la plataforma |

| Criterio | Federación | Virtualización |
|---|---|---|
| Esquema | El de cada fuente | Lo define la capa lógica |
| Tipo de datos | Los de cada fuente | Los de cada fuente |
| ¿Hay copia? | No | No |
| Consumidores típicos | Consultas puntuales | Consultas puntuales y capa semántica |
| Gobierno | Cada fuente conserva el suyo | Se suma el control de la capa |
| Riesgo característico | Rendimiento y disponibilidad de las fuentes | Dependencia de la capa lógica |

Dos precisiones evitan errores frecuentes. Primero, un Data Lake **no** es un reemplazo del Data Warehouse: son destinos con propósitos distintos y una organización puede tener ambos. Segundo, la virtualización no elimina el problema de la calidad: si las fuentes tienen claves duplicadas o significados distintos, la vista unificada los expone.

### Compartir, intercambiar y sincronizar

El libro distingue tres métodos que sostienen la federación («Adquisición, gestión y gobernanza de datos», pp. 67-68): `data-sharing`, `data-exchange` y `sincronizacion-datos` en la biblioteca.

| Método | Idea | Pregunta de control | Riesgo |
|---|---|---|---|
| **Compartición** | Acceso a los datos bajo reglas, acuerdos, catálogos y controles | ¿Quién puede ver qué y con qué fin? | Acceso sin gobierno |
| **Intercambio** | Transferencia con estándares, formatos y protocolos acordados | ¿Los formatos y el protocolo son compatibles? | Pérdida de significado al convertir |
| **Sincronización** | Mantener consistentes los datos entre sistemas | ¿Cuánto tarda un cambio en llegar al otro sistema? | Desincronización (el ejemplo de la copia de la sección 03–04) |

### Elegir según el escenario

La decisión se razona, no se memoriza. Estas preguntas ordenan el razonamiento; el cuadro siguiente aplica tres escenarios ficticios y su propósito es mostrar el método, no entregar una respuesta única.

| Escenario ficticio | Rasgos | Razonamiento posible |
|---|---|---|
| Informe mensual de facturación, datos estructurados y definiciones estables | Muchos consumidores, histórico, definiciones únicas | Un Data Warehouse con ETL: el esquema estable y la consistencia pesan más que la flexibilidad |
| Registros de uso de la red en archivos de formatos variados, para explorar patrones | Datos heterogéneos, esquema aún incierto | Un Data Lake con catálogo y metadatos para no perder el contexto |
| Consulta ocasional que cruza el CRM con un sistema de un aliado que no puede copiar sus datos | Replicar no es viable por seguridad o contrato | Federación o virtualización con acuerdos de compartición y controles |

Una buena respuesta de examen nombra **el criterio que decide** (frescura, tipo de dato, restricción de copia, consumidor) y reconoce lo que se sacrifica con la opción elegida.

### Ejercicios y preguntas

- **Pregunta 1.** Un área quiere unificar datos de dos sistemas pero uno de ellos, por contrato, no permite copiar sus datos. ¿Qué opciones quedan y qué se pierde? **Respuesta:** federación o virtualización, con compartición regulada. Se pierde independencia de la fuente (disponibilidad, rendimiento) y la posibilidad de conservar un histórico propio si la fuente no lo guarda.
- **Pregunta 2.** ¿Qué diferencia hay entre intercambiar y sincronizar? **Respuesta:** intercambiar es transferir con formatos y protocolos acordados; sincronizar es mantener consistente el contenido a lo largo del tiempo. Se puede intercambiar una vez sin sincronizar nunca.
- **Pregunta 3.** ¿Por qué un Data Lake sin metadatos es un riesgo? **Respuesta:** porque los datos conservan su formato original y nadie sabe qué significan, de dónde vienen ni quién responde por ellos; el lake pierde valor y dificulta el linaje (`metadatos`, `linaje`).
- **Ejercicio 4.** Propón un criterio que haga preferible un Data Warehouse a un Data Lake para un tablero de indicadores. **Respuesta:** definiciones estables y consistentes entre muchos consumidores, donde importa más la confiabilidad del número que la flexibilidad del esquema.

===
## 12–13. Modelado dimensional y datos maestros

**Resultado de aprendizaje:** diseñar una estrella simple declarando su grano y la aditividad de las medidas, y explicar qué resuelven los datos maestros y la fuente de verdad. Referencia: diapositivas 12 y 13; «Adquisición, gestión y gobernanza de datos», pp. 62-63 y 68-70; el grano y la aditividad son profundización (Kimball y Ross, 2013).

### Hechos, dimensiones y estrella

El libro describe el **esquema en estrella**: una **tabla de hechos** (`tabla-hechos`) con medidas numéricas, rodeada de **tablas de dimensión** (`tabla-dimension`) jerárquicas que permiten consultar la medida con distintos niveles de agregación («Adquisición, gestión y gobernanza de datos», pp. 62-63; la Figura 13 muestra la estrella de ventas con tiempo, cliente, producto, vendedor y tienda). El modelado se asocia al `olap`, en contraste con el `oltp` de los sistemas operativos.

La **profundización** añade dos ideas que evitan los errores más caros:

- **Grano** (`grano-hecho`): lo que representa una fila de la tabla de hechos. Se declara antes de diseñar: «una fila por factura (cliente × periodo)». Todo lo demás debe ser coherente con ese grano.
- **Aditividad** (`medida-aditiva`): una medida es aditiva si se puede sumar a lo largo de todas las dimensiones. El valor de una factura lo es. Un promedio, una razón o un conteo de clientes distintos no lo son.

La estrella del caso toma las facturas válidas como hechos y tres dimensiones: cliente, plan y tiempo. Las facturas se vinculan al cliente con la clave mapeada (`'C' + dos dígitos`) y se descartan, por ahora, las que no tienen cliente en el CRM.

```sql
CREATE TABLE dim_cliente AS
SELECT DISTINCT customer_id, segmento, ciudad FROM crm_clientes;

CREATE TABLE fact_facturacion AS
SELECT factura, 'C' || printf('%02d', id_cliente) AS customer_id, periodo, plan_cod,
       CAST(NULLIF(valor, '') AS INTEGER) AS valor
FROM erp_facturas
WHERE 'C' || printf('%02d', id_cliente) IN (SELECT customer_id FROM dim_cliente);

CREATE TABLE dim_tiempo AS SELECT DISTINCT periodo FROM fact_facturacion;

SELECT COUNT(*) AS filas, COUNT(DISTINCT customer_id || periodo) AS claves_distintas,
       COUNT(valor) AS con_valor, SUM(valor) AS suma
FROM fact_facturacion;
```

```text
filas  claves_distintas  con_valor  suma
13     13                12         1406800
```

Hay 13 hechos y 13 combinaciones de cliente y periodo distintas: el grano se cumple. La suma de 1 406 800 es la cifra de referencia de la clase; la usarán las secciones 15 y 16. Una consulta típica sobre la estrella une el hecho con una dimensión y agrega:

```sql
SELECT c.segmento, COUNT(*) AS filas, COUNT(f.valor) AS con_valor, SUM(f.valor) AS suma
FROM fact_facturacion f JOIN dim_cliente c USING (customer_id)
GROUP BY c.segmento ORDER BY c.segmento;
```

```text
segmento  filas  con_valor  suma
Empresa   5      5          949500
Hogar     8      7          457300
```

El segmento Hogar tiene 8 filas pero solo 7 con valor: la factura F15 de C03 no tiene valor. La diferencia entre las dos columnas de conteo es una pieza de información, no un error.

### Aditividad en la práctica

La suma de `valor` es aditiva y puede recomponerse por cualquier dimensión. El promedio y los clientes distintos no.

```python
hechos = pd.read_sql("SELECT * FROM fact_facturacion JOIN dim_cliente USING (customer_id)", con)
por_segmento = hechos.groupby("segmento")["valor"].agg(["sum", "count", "mean"])
print(por_segmento.round(2).to_string())
print("suma de las sumas :", int(por_segmento["sum"].sum()))
print("promedio de los promedios:", round(por_segmento["mean"].mean(), 2))
print("promedio global          :", round(hechos["valor"].mean(), 2))

por_periodo = hechos.groupby("periodo")["customer_id"].nunique()
print("clientes por periodo:", por_periodo.to_dict(), "-> suma", int(por_periodo.sum()))
print("clientes distintos en total:", hechos["customer_id"].nunique())
```

```text
               sum  count       mean
segmento
Empresa   949500.0      5  189900.00
Hogar     457300.0      7   65328.57
suma de las sumas : 1406800
promedio de los promedios: 127614.29
promedio global          : 117233.33
clientes por periodo: {'2026-10': 5, '2026-11': 8} -> suma 13
clientes distintos en total: 9
```

Las sumas se recomponen exactamente; el promedio de los promedios (127 614,29) no es el promedio global (117 233,33) porque cada segmento pesa distinto; y los clientes que compraron en cada periodo no se suman porque un cliente puede estar en ambos. La regla de diseño es guardar en la tabla de hechos las **medidas aditivas** (los componentes) y calcular la razón en la consulta.

### Datos maestros y fuente de verdad

Cuando un mismo cliente aparece en varios sistemas, alguien debe decidir cuál es su registro correcto. El libro describe la gestión de **datos maestros** (`datos-maestros`) como las reglas para crear, modificar, validar, unificar y gobernar esos datos, con una **fuente de verdad** (`fuente-verdad`) única y un identificador maestro por cliente aunque aparezca en varios sistemas («Adquisición, gestión y gobernanza de datos», pp. 68-70). El ejemplo del libro ilustra tres sistemas con duplicados y dos criterios que esta guía reproduce:

- **No corregir atributos incompletos por inferencia arbitraria.** Si un dato falta o es dudoso, no se inventa.
- **Con un atributo fuerte** (el correo) se unifican los registros y se elige un **valor canónico**: el nombre más completo o el del sistema más confiable.

La **reconciliación de entidades** (`reconciliacion-entidades`) es el proceso que decide que dos registros representan a la misma persona. En el caso, el CRM tiene dos filas de C07 con el mismo correo y dos variantes del nombre:

```python
c07 = crm[crm["customer_id"] == "C07"]
canonico = c07.loc[c07["nombre"].str.len().idxmax()]
print(c07[["customer_id", "nombre", "email"]].to_string(index=False))
print("canónico (nombre más completo):", canonico["nombre"])
```

```text
customer_id          nombre                  email
        C07      Laura Vega laura.vega@correo.test
        C07 Laura Vega Ríos laura.vega@correo.test
canónico (nombre más completo): Laura Vega Ríos
```

La regla es explícita y registrable: se conserva el nombre más largo. Cualquier otra elección (el más reciente, el del sistema más confiable) sería igualmente válida **si se declara**. Lo que no es válido es elegir en silencio.

### Ejercicios y preguntas

- **Pregunta 1.** ¿Por qué el grano se declara antes que las dimensiones? **Respuesta:** porque determina qué dimensiones tienen sentido y cuántas filas hay. Si el grano es la factura, la dimensión de ticket (varios por cliente) no puede unirse al hecho sin cambiar su grano; es el error de la sección 16.
- **Pregunta 2.** ¿Por qué no se guarda el promedio en la tabla de hechos? **Respuesta:** porque no es aditivo: promediar promedios da un número distinto del global. Se guardan la suma y el conteo, y el promedio se calcula al consultar.
- **Pregunta 3.** El correo de dos registros coincide pero los nombres difieren. ¿Se pueden unir? **Respuesta:** sí, si el correo es un atributo fuerte y se declara la regla de unificación; se conserva un valor canónico y se registra el descarte. Lo que no se hace es completar o corregir atributos por inferencia.
- **Ejercicio 4.** Declara el grano de una tabla de hechos de llamadas de soporte. **Respuesta:** por ejemplo, «una fila por ticket»; las dimensiones serían cliente, tiempo y categoría, y la medida aditiva, los minutos de atención.

===
## 15–17. Laboratorio de integración, agregación y variables

Este bloque reúne las diapositivas 15 a 17: la integración de tres fuentes (15), la agregación y el grano (16) y la preparación de variables sin fuga (17).

### 15. Laboratorio de integración de tres fuentes

**Resultado de aprendizaje:** ejecutar un procedimiento de diez pasos que integra CRM, ERP y soporte, conserva los originales, y deja un registro de rechazos, pendientes y conflictos. Referencia: diapositiva 15; «Adquisición, gestión y gobernanza de datos», pp. 62 y 66-70; Actividad 2.1, paso 6 (p. 4). Los diez pasos son elaboración didáctica.

### El procedimiento

Los diez pasos van de lo seguro a lo discutible: primero conocer las fuentes, después homogeneizar, luego validar las claves y solo al final decidir los conflictos y unir. **Los originales no se modifican**: cada paso escribe en copias.

| Paso | Nombre | Pregunta |
|---|---|---|
| 1 | Cargar | ¿Qué tablas hay y cuántas filas tiene cada una? |
| 2 | Inspeccionar | ¿Qué tipos, nulos y vacíos hay en cada columna? |
| 3 | Granularidad | ¿Qué representa una fila y cuál es la clave? |
| 4 | Mapear | ¿Cómo se alinean las claves y las codificaciones? |
| 5 | Homogeneizar | ¿Cómo se convierten tipos y formatos? |
| 6 | Validar claves | ¿Qué filas se aceptan, se rechazan o quedan pendientes? |
| 7 | Resolver conflictos | ¿Qué fuente manda cuando discrepan? |
| 8 | Integrar | ¿Cómo se unen las tablas sin cambiar el grano? |
| 9 | Validar el resultado | ¿Las cifras de la tabla final cuadran con las de las fuentes? |
| 10 | Registrar la evidencia | ¿Qué decisiones se tomaron y por qué? |

### Pasos 1 a 4: cargar, inspeccionar, granularidad y mapeo

```python
for nombre, tabla in tablas.items():                                   # 1. cargar
    nulos = {c: int(n) for c, n in tabla.isna().sum().items() if n}    # 2. inspeccionar
    print(f"{nombre:16} {len(tabla):2} filas | nulos {nulos}")
print("vacíos en erp.valor:", int((erp["valor"] == "").sum()))

print("crm: filas", len(crm), "| clientes distintos", crm["customer_id"].nunique())  # 3. grano
print("erp: facturas repetidas", int(erp["factura"].duplicated().sum()),
      "| cliente-periodo repetidos", int(erp.duplicated(["id_cliente", "periodo"]).sum()))

erp2 = erp.copy()                                                      # 4. mapear (copias)
erp2["customer_id"] = erp2["id_cliente"].map(lambda v: None if pd.isna(v) else f"C{int(v):02d}")
erp2["segmento_erp"] = erp2["tipo"].map({"R": "Hogar", "B": "Empresa"})
sop2 = soporte.copy()
sop2["correo_norm"] = sop2["correo"].str.strip().str.lower()
cols = ["factura", "id_cliente", "customer_id", "segmento_erp"]
print(erp2[cols].tail(3).to_string(index=False))
```

```text
crm_clientes     11 filas | nulos {}
erp_facturas     15 filas | nulos {'id_cliente': 1}
soporte_tickets   8 filas | nulos {'cliente_ref': 1}
planes            3 filas | nulos {}
promociones       3 filas | nulos {}
vacíos en erp.valor: 1
crm: filas 11 | clientes distintos 10
erp: facturas repetidas 0 | cliente-periodo repetidos 0
factura  id_cliente customer_id segmento_erp
    F13          11         C11        Hogar
    F14        <NA>        None        Hogar
    F15           3         C03        Hogar
```

El CRM tiene 11 filas y 10 clientes distintos: la clave no es única y hay que consolidar. El ERP no tiene facturas repetidas; la clave de una factura es cliente × periodo. Los valores vacíos de `valor` (una cadena vacía) no cuentan como `NaN` hasta que se convierten, por eso el paso 2 los cuenta aparte.

### Pasos 5 y 6: homogeneizar y validar claves

```python
erp2["valor"] = pd.to_numeric(erp2["valor"].replace("", np.nan)).astype("Int64")   # 5
print("convertidos:", int(erp2["valor"].notna().sum()),
      "| nulos:", int(erp2["valor"].isna().sum()))

crm_c = (crm.assign(largo=crm["nombre"].str.len())                     # 6. validar claves
            .sort_values("largo", ascending=False)
            .drop_duplicates("customer_id")
            .sort_values("customer_id").drop(columns="largo").reset_index(drop=True))
conocidos = set(crm_c["customer_id"])

def estado_factura(cid):
    if cid is None or pd.isna(cid):
        return "rechazada", "id_cliente nulo"
    return ("valida", "") if cid in conocidos else ("pendiente", "cliente inexistente en CRM")

erp2[["estado", "motivo"]] = [estado_factura(c) for c in erp2["customer_id"]]
print("CRM consolidado:", len(crm_c), "clientes")
print(erp2["estado"].value_counts().to_string())
no_validas = erp2[erp2["estado"] != "valida"]
print(no_validas[["factura", "estado", "motivo"]].to_string(index=False))

por_correo = dict(zip(crm_c["email"], crm_c["customer_id"]))
sop2["customer_id"] = sop2["correo_norm"].map(por_correo)
sop2["estado"] = np.where(sop2["customer_id"].notna(), "asignado", "pendiente")
sop2["motivo"] = np.where(sop2["estado"] == "asignado", "",
                          np.where(sop2["cliente_ref"].notna(), "conflicto de identidad",
                                   "sin coincidencia"))
print(sop2.loc[sop2["estado"] == "pendiente", ["ticket", "cliente_ref", "estado", "motivo"]]
      .to_string(index=False))
asignados = sop2[sop2["estado"] == "asignado"]
print("tickets asignados:", len(asignados),
      "| cliente_ref coincide:",
      bool((asignados["customer_id"] == asignados["cliente_ref"]).all()))
```

```text
convertidos: 14 | nulos: 1
CRM consolidado: 10 clientes
estado
valida       13
pendiente     1
rechazada     1
factura    estado                     motivo
    F13 pendiente cliente inexistente en CRM
    F14 rechazada            id_cliente nulo
ticket cliente_ref    estado                 motivo
   T07         C08 pendiente conflicto de identidad
   T08        None pendiente       sin coincidencia
tickets asignados: 6 | cliente_ref coincide: True
```

Este es el paso más importante porque aquí aparecen las tres categorías que la tabla final no debe esconder:

- **Rechazada:** la factura F14 no tiene cliente; sin clave no hay a quién asignarla.
- **Pendiente:** la factura F13 apunta a un cliente (11) que no existe en el CRM. No se descarta ni se inventa su cliente: queda a la espera de que el responsable del dato decida.
- **Ticket pendiente por conflicto de identidad:** T07 trae un correo que no está en el CRM y una referencia a C08. Asignarlo por la referencia sería inferir; asignarlo por el correo es imposible. Es la regla del libro de no corregir por inferencia arbitraria («Adquisición, gestión y gobernanza de datos», p. 70). T08 queda pendiente por no tener coincidencia alguna.

### Pasos 7 y 8: resolver conflictos e integrar

```python
validas = erp2[erp2["estado"] == "valida"]                              # 7. conflictos
segmento_erp = validas.groupby("customer_id")["segmento_erp"].first().rename("segmento_erp")
cotejo = crm_c.set_index("customer_id")[["segmento"]].join(segmento_erp, how="inner")
conflictos = cotejo[cotejo["segmento"] != cotejo["segmento_erp"]]
print(conflictos.to_string())
print("decisión: se conserva el segmento del CRM (fuente de verdad)")

agr_erp = validas.groupby("customer_id").agg(                           # 8. integrar
    n_facturas=("factura", "count"), valor_total=("valor", "sum"),
    facturas_sin_valor=("valor", lambda s: int(s.isna().sum())))
agr_sop = asignados.groupby("customer_id").agg(n_tickets=("ticket", "count"),
                                               minutos_total=("minutos", "sum"))
integrada = (crm_c.merge(agr_erp, on="customer_id", how="left", validate="one_to_one")
                  .merge(agr_sop, on="customer_id", how="left", validate="one_to_one"))
columnas_cuenta = ["n_facturas", "valor_total", "facturas_sin_valor", "n_tickets",
                   "minutos_total"]
integrada[columnas_cuenta] = integrada[columnas_cuenta].fillna(0).astype(int)
print(integrada[["customer_id", "segmento", "n_facturas", "valor_total", "facturas_sin_valor",
                 "n_tickets"]].to_string(index=False))
```

```text
            segmento segmento_erp
customer_id
C05          Empresa        Hogar
decisión: se conserva el segmento del CRM (fuente de verdad)
customer_id segmento  n_facturas  valor_total  facturas_sin_valor  n_tickets
        C01    Hogar           2        91800                   0          3
        C02  Empresa           2       379800                   0          1
        C03    Hogar           2        79900                   1          0
        C04    Hogar           2       159800                   0          1
        C05  Empresa           1       189900                   0          0
        C06    Hogar           1        45900                   0          0
        C07    Hogar           1        79900                   0          1
        C08  Empresa           1       189900                   0          0
        C09    Hogar           0            0                   0          0
        C10  Empresa           1       189900                   0          0
```

El conflicto de C05 es semántico: el CRM lo clasifica como Empresa y su factura F08 trae el tipo R (Hogar). La política declarada del caso es que el CRM es la fuente de verdad del segmento, así que el segmento final es Empresa y el conflicto queda registrado. Las dos uniones usan `validate="one_to_one"`: al agregar cada fuente por cliente antes de unir, el grano del resultado sigue siendo un cliente y `pandas` lo comprueba. Unir las facturas a nivel de factura y después los tickets a nivel de ticket reproduciría el error de granularidad de la sección 16.

### Pasos 9 y 10: validar el resultado y registrar la evidencia

```python
total_validas = int(validas["valor"].sum())                             # 9. validar resultado
print("filas:", len(integrada), "| claves únicas:", bool(integrada["customer_id"].is_unique))
print("suma de valor_total:", int(integrada["valor_total"].sum()),
      "| suma de facturas válidas:", total_validas)
print("tickets en la tabla:", int(integrada["n_tickets"].sum()), "| asignados:", len(asignados))
print("sin facturas:", integrada.loc[integrada["n_facturas"] == 0, "customer_id"].tolist())
print("sin tickets :", integrada.loc[integrada["n_tickets"] == 0, "customer_id"].tolist())
sin_valor = integrada.loc[integrada["facturas_sin_valor"] > 0, "customer_id"]
print("facturas sin valor:", sin_valor.tolist())

evidencias = pd.DataFrame([                                             # 10. evidencia
    ("crm_clientes", "C07", "consolidado", "clave duplicada; se conserva Laura Vega Ríos"),
    ("erp_facturas", "F13", "pendiente", "cliente inexistente en CRM"),
    ("erp_facturas", "F14", "rechazado", "id_cliente nulo"),
    ("soporte_tickets", "T07", "pendiente", "conflicto de identidad"),
    ("soporte_tickets", "T08", "pendiente", "sin coincidencia"),
    ("crm_clientes", "C05", "conflicto", "segmento CRM Empresa vs ERP Hogar; se conserva CRM"),
], columns=["fuente", "registro", "decision", "motivo"])
print(evidencias.to_string(index=False))

asignados[["ticket", "customer_id", "minutos"]].to_sql("tickets_cliente", con, index=False)
```

```text
filas: 10 | claves únicas: True
suma de valor_total: 1406800 | suma de facturas válidas: 1406800
tickets en la tabla: 6 | asignados: 6
sin facturas: ['C09']
sin tickets : ['C03', 'C05', 'C06', 'C08', 'C09', 'C10']
facturas sin valor: ['C03']
         fuente registro    decision                                             motivo
   crm_clientes      C07 consolidado       clave duplicada; se conserva Laura Vega Ríos
   erp_facturas      F13   pendiente                         cliente inexistente en CRM
   erp_facturas      F14   rechazado                                    id_cliente nulo
soporte_tickets      T07   pendiente                             conflicto de identidad
soporte_tickets      T08   pendiente                                   sin coincidencia
   crm_clientes      C05   conflicto segmento CRM Empresa vs ERP Hogar; se conserva CRM
```

La verificación del paso 9 busca que las cifras de la tabla integrada **cuadren con las de las fuentes**: la suma de `valor_total` es 1 406 800, igual que la suma de las 13 facturas válidas; los seis tickets asignados están todos en la tabla; C09 no tiene facturas ni tickets y C03 tiene una factura sin valor (que no se imputa). Cuadrar no demuestra que todo esté bien, pero descuadrar demuestra que algo falló. La tabla de evidencia es el **linaje** de la integración: las decisiones sobre F13, F14, T07, T08, C05 y C07 pueden reconstruirse sin releer el código. El último comando deja los tickets asignados en `con` para la sección siguiente.

### Ejercicios y preguntas

- **Pregunta 1.** ¿Por qué F13 queda *pendiente* y no *rechazada*? **Respuesta:** F13 sí tiene una clave, pero apunta a un cliente que el CRM no conoce; puede ser un cliente aún no cargado o un error. Rechazar es para registros que no pueden evaluarse (F14, sin clave); pendiente es para los que requieren una decisión externa.
- **Pregunta 2.** ¿Por qué el paso 9 compara con la suma de las facturas válidas y no con la de todas? **Respuesta:** porque la tabla integrada solo debe contener lo que se aceptó. Comparar con todas las facturas haría descuadrar la cifra por F13 y F14 y ocultaría si hubo otros errores.
- **Pregunta 3.** ¿Qué pasaría con la suma si se asignara T07 a C08 por la referencia? **Respuesta:** la suma de valor no cambia (T07 no tiene valor), pero se asignaría un ticket a un cliente cuyo correo no coincide: se convierte una sospecha en un hecho sin evidencia. El costo es de confianza, no de aritmética.
- **Ejercicio 4.** Añade una regla de calidad de la Clase 03 al paso 6 (por ejemplo, validar el formato del correo antes de normalizarlo). **Respuesta:** la regla se aplica al lote de soporte antes de buscar coincidencias; los correos inválidos pasan a *pendiente* con el motivo «formato inválido», y el indicador se reporta con numerador y denominador.

### 16. Agregación y granularidad

**Resultado de aprendizaje:** agregar sin cambiar el grano por accidente, distinguir `COUNT(*)` de `COUNT(columna)`, declarar el denominador de un promedio y reconocer cuándo una unión multiplica una cifra. Referencia: diapositiva 16; «Adquisición, gestión y gobernanza de datos», pp. 64-67 (agregación, Tabla 6 y Figura 15); `COUNT` frente a `COUNT(columna)` y el error de granularidad son elaboración didáctica.

### Resumir con sentido

La **agregación de datos** (`agregacion-datos`) resume registros con suma, promedio, conteo, máximo o mínimo agrupando por una o más dimensiones; es la base de los indicadores y los informes. El libro advierte que una mala agregación puede introducir sesgo si mezcla poblaciones o periodos heterogéneos, y que los criterios de agrupación deben ser trazables y verificables empíricamente («Adquisición, gestión y gobernanza de datos», pp. 64-67). Dos preguntas acompañan toda agregación: **qué es una fila** (el grano) y **qué cuenta cada columna** (el denominador).

### COUNT(*) frente a COUNT(columna)

`COUNT(*)` cuenta filas; `COUNT(columna)` cuenta las filas donde la columna **no es nula**. Con valores faltantes, no coinciden. Por eso un promedio puede calcularse con denominadores distintos y producir cifras distintas, sin que ninguna sea un error de aritmética.

```sql
SELECT c.segmento,
       COUNT(*) AS filas,
       COUNT(f.valor) AS con_valor,
       SUM(f.valor) AS suma,
       ROUND(AVG(f.valor), 2) AS promedio_con_valor,
       ROUND(1.0 * SUM(f.valor) / COUNT(*), 2) AS suma_sobre_filas
FROM fact_facturacion f JOIN dim_cliente c USING (customer_id)
GROUP BY c.segmento ORDER BY c.segmento;
```

```text
segmento  filas  con_valor  suma    promedio_con_valor  suma_sobre_filas
Empresa   5      5          949500  189900.0            189900.0
Hogar     8      7          457300  65328.57            57162.5
```

En Hogar, el promedio con denominador 7 (las facturas que tienen valor) es 65 328,57; dividir la misma suma entre las 8 filas da 57 162,50. La primera responde «¿cuánto vale una factura medida?» y la segunda mezcla en el denominador una factura de valor desconocido. **Cuál usar es una decisión que se declara**, no un detalle. En pandas, `count` equivale a `COUNT(columna)` y `size` a `COUNT(*)`:

```python
agrupado = hechos.groupby("segmento")["valor"].agg(
    suma="sum", count="count", size="size", mean="mean")
print(agrupado.round(2).to_string())
hechos["valor_miles"] = hechos["valor"] / 1000       # variable derivada, sin cambiar el grano
print(hechos[["factura", "valor", "valor_miles"]].tail(3).to_string(index=False))
```

```text
              suma  count  size       mean
segmento
Empresa   949500.0      5     5  189900.00
Hogar     457300.0      7     8   65328.57
factura    valor  valor_miles
    F11 189900.0        189.9
    F12 189900.0        189.9
    F15      NaN          NaN
```

### Cuando una unión multiplica una cifra

Agregar **después** de una unión N:M multiplica las filas y, con ellas, las sumas. Unir las facturas con las promociones por plan da, para toda la tabla, una suma que no es la real.

```sql
WITH j AS (
  SELECT c.segmento, f.valor
  FROM fact_facturacion f
  JOIN dim_cliente c USING (customer_id)
  JOIN promociones p ON p.plan_cod = f.plan_cod
)
SELECT segmento, COUNT(*) AS filas, SUM(valor) AS suma FROM j GROUP BY segmento
UNION ALL
SELECT 'total', COUNT(*), SUM(valor) FROM j;
```

```text
segmento  filas  suma
Empresa   10     1899000
Hogar     3      137700
total     13     2036700
```

La suma total del `inner` es 2 036 700 en lugar de 1 406 800: Empresa se duplica (1 899 000 en lugar de 949 500, porque cada factura del plan P3 coincide con dos promociones) y Hogar cae a 137 700 (en lugar de 457 300, porque el plan P2 no tiene promociones y sus facturas desaparecen). **Los dos errores se compensan en el número de filas** (13 antes y 13 después), lo que oculta el problema si solo se mira ese conteo. La corrección es resumir las promociones al grano del plan antes de unir:

```sql
SELECT c.segmento, COUNT(*) AS filas, SUM(f.valor) AS suma, SUM(p.n_promos) AS promos
FROM fact_facturacion f
JOIN dim_cliente c USING (customer_id)
LEFT JOIN (SELECT plan_cod, COUNT(*) AS n_promos FROM promociones GROUP BY plan_cod) p
  ON p.plan_cod = f.plan_cod
GROUP BY c.segmento ORDER BY c.segmento;
```

```text
segmento  filas  suma    promos
Empresa   5      949500  10
Hogar     8      457300  3
```

### Error de granularidad

Hay una variante más sutil: unir el hecho con una tabla de **grano más fino** sin darse cuenta. Las facturas son por cliente y periodo; los tickets son varios por cliente. Unir ambas por cliente repite cada factura tantas veces como tickets tenga ese cliente.

```sql
SELECT c.segmento, COUNT(*) AS filas, SUM(f.valor) AS suma
FROM fact_facturacion f
JOIN dim_cliente c USING (customer_id)
LEFT JOIN tickets_cliente t ON t.customer_id = f.customer_id
GROUP BY c.segmento ORDER BY c.segmento;

SELECT c.segmento, COUNT(*) AS filas, SUM(f.valor) AS suma
FROM fact_facturacion f
JOIN dim_cliente c USING (customer_id)
LEFT JOIN (SELECT customer_id, COUNT(*) AS n_tickets FROM tickets_cliente
           GROUP BY customer_id) t ON t.customer_id = f.customer_id
GROUP BY c.segmento ORDER BY c.segmento;
```

```text
segmento  filas  suma
Empresa   5      949500
Hogar     12     640900

segmento  filas  suma
Empresa   5      949500
Hogar     8      457300
```

En la primera consulta Hogar suma 640 900 en lugar de 457 300 (C01, con tres tickets, repite sus dos facturas tres veces) y Empresa no cambia porque sus clientes tienen a lo sumo un ticket. En la segunda, los tickets se **resumen al grano del cliente antes de unir** y la suma vuelve a ser la correcta. Es el mismo principio de las secciones anteriores: **antes de unir, ambos lados deben estar en el grano de la clave de unión**.

### Ejercicios y preguntas

- **Pregunta 1.** Un informe dice que el valor promedio de una factura Hogar es 57 162,50. ¿Qué preguntas haces? **Respuesta:** cuál es el denominador. Si incluye la factura sin valor (8 filas), el promedio está diluido; el promedio de las facturas con valor es 65 328,57. Ambos pueden justificarse si se declara cuál se usó.
- **Pregunta 2.** El total de filas no cambió tras la unión (13 antes y 13 después). ¿Garantiza eso que la unión es correcta? **Respuesta:** no. En la unión con promociones, filas que desaparecen compensan filas duplicadas. Hay que comparar también las sumas y los conteos por grupo.
- **Ejercicio 3.** Escribe una consulta que cuente cuántas facturas de cada segmento no tienen valor. **Respuesta:** `SELECT c.segmento, COUNT(*) - COUNT(f.valor) AS sin_valor FROM fact_facturacion f JOIN dim_cliente c USING (customer_id) GROUP BY c.segmento;`
- **Pregunta 4.** ¿Cómo evitas el error de granularidad con tickets? **Respuesta:** agregando los tickets por cliente antes de unirlos al hecho, o consultando los tickets por separado y combinando resultados ya agregados.

### 17. Preparación de variables sin fuga de información

**Resultado de aprendizaje:** derivar, escalar y codificar variables, y explicar por qué cualquier cálculo que use información del conjunto de prueba o posterior al evento es una fuga. Referencia: diapositiva 17; «Adquisición, gestión y gobernanza de datos», pp. 34-36, 59 y 66-67; la fuga de información es profundización (Kaufman et al., 2012).

### La tabla analítica

Para el aprendizaje automático hace falta una tabla con **una fila por cliente**, que es el grano de la decisión (¿abandona este cliente?). La clase usa 40 clientes sintéticos con cuatro variables de entrada (consumo mensual, tickets en seis meses, meses de antigüedad y pagos tardíos), la variable de interés `abandono` y una partición fija en entrenamiento (28) y prueba (12), estratificada por `abandono`.

```python
consumo = [43, 65, 51, 59, 48, 45, 52, 54, 68, 56, 42, 60, 47, 60, 165, 153, 215, 209, 211,
           183, 179, 167, 204, 217, 209, 169, 97, 93, 91, 83, 92, 109, 99, 84, 96, 86,
           107, 81, 79, 111]
tickets = [1, 1, 2, 0, 2, 2, 1, 1, 0, 0, 0, 2, 0, 2, 1, 0, 2, 1, 2, 1,
           0, 2, 2, 3, 1, 3, 9, 7, 8, 5, 9, 8, 9, 5, 8, 5, 7, 6, 7, 6]
antiguedad = [7, 42, 13, 42, 18, 23, 26, 22, 5, 19, 19, 37, 4, 44, 23, 42, 34, 26, 17, 15,
              7, 30, 24, 43, 43, 39, 14, 14, 7, 27, 27, 18, 38, 41, 26, 38, 14, 31, 14, 47]
pagos = [0, 1, 2, 2, 3, 2, 1, 0, 2, 3, 0, 3, 0, 0, 3, 2, 3, 3, 0, 2,
         2, 1, 1, 0, 2, 2, 4, 1, 1, 2, 1, 1, 3, 2, 2, 4, 2, 2, 1, 2]
abandono = [0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1,
            1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
prueba = {4, 6, 11, 14, 17, 21, 22, 25, 30, 33, 36, 40}      # números de cliente (A04, A06...)

analitica = pd.DataFrame({
    "cliente": [f"A{i:02d}" for i in range(1, 41)], "consumo_mensual": consumo,
    "tickets_6m": tickets, "meses_antiguedad": antiguedad, "pagos_tardios": pagos,
    "abandono": abandono,
    "conjunto": ["prueba" if i in prueba else "entrenamiento" for i in range(1, 41)]})
entrenamiento = analitica[analitica["conjunto"] == "entrenamiento"]
prueba_df = analitica[analitica["conjunto"] == "prueba"]

resumen = analitica.groupby("conjunto")["abandono"].agg(["size", "sum", "mean"])
print(resumen.round(3).to_string())
print(analitica.describe().loc[["min", "max"]].to_string())
```

```text
               size  sum   mean
conjunto
entrenamiento    28   16  0.571
prueba           12    7  0.583
     consumo_mensual  tickets_6m  meses_antiguedad  pagos_tardios  abandono
min             42.0         0.0               4.0            0.0       0.0
max            217.0         9.0              47.0            4.0       1.0
```

### Variables derivadas, escalado y codificación

La **ingeniería de características** (`ingenieria-caracteristicas`) crea y transforma variables para que el modelo aprenda mejor («Adquisición, gestión y gobernanza de datos», pp. 34-36 y 66-67). Tres operaciones frecuentes:

- **Variable derivada** (`variable-derivada`): se calcula a partir de otras columnas **de la misma fila y del mismo momento**, por ejemplo una bandera de antigüedad o un cociente.
- **Escalamiento** (`escalamiento-variables`): lleva las variables a una escala comparable. El min-max de la clase lleva cada variable a [0, 1] con su mínimo y su máximo (`normalizacion-estadistica`, «Adquisición, gestión y gobernanza de datos», p. 59).
- **Codificación categórica** (`codificacion-categorica`): convierte categorías en números. Una variable nominal (segmento) se codifica en columnas indicadoras; una ordinal (nivel de plan) puede conservar el orden.

```python
analitica["antiguo"] = (analitica["meses_antiguedad"] >= 24).astype(int)    # variable derivada
x = analitica["consumo_mensual"]
analitica["consumo_escalado"] = (x - x.min()) / (x.max() - x.min())         # min-max a [0, 1]
print(analitica[["cliente", "consumo_mensual", "consumo_escalado", "antiguo"]].head(3).round(3)
      .to_string(index=False))

print(pd.get_dummies(integrada["segmento"], dtype=int).head(3).to_string())   # codificación
```

```text
cliente  consumo_mensual  consumo_escalado  antiguo
    A01               43             0.006        0
    A02               65             0.131        1
    A03               51             0.051        0
   Empresa  Hogar
0        0      1
1        1      0
2        0      1
```

### Fuga de información

La **fuga de información** (`fuga-informacion`) ocurre cuando el modelo, al entrenarse, usa información que no tendría al decidir en la práctica, y por eso sus métricas parecen mejores de lo que serán. Hay dos fuentes frecuentes (Kaufman et al., 2012, profundización):

- **Variables que dependen del resultado:** columnas registradas después del evento, como un código de baja.
- **Preprocesamiento con el conjunto completo:** calcular el mínimo, el máximo, la media o los umbrales con los datos de prueba incluidos.

```python
c_ent, c_all = entrenamiento["consumo_mensual"], analitica["consumo_mensual"]
mins_ent, maxs_ent = c_ent.min(), c_ent.max()
mins_all, maxs_all = c_all.min(), c_all.max()
print("consumo con solo el entrenamiento:", mins_ent, "a", maxs_ent)
print("consumo con todos los clientes   :", mins_all, "a", maxs_all)

codigo_baja = np.where(analitica["abandono"] == 1, 1, 0)   # variable construida, posterior
acierto = float((codigo_baja == analitica["abandono"]).mean()) * 100
print("acierto con solo codigo_baja:", round(acierto, 1), "%")
```

```text
consumo con solo el entrenamiento: 43 a 217
consumo con todos los clientes   : 42 a 217
acierto con solo codigo_baja: 100.0 %
```

Una variable que dependa del resultado produce un acierto perfecto que no tiene ningún valor predictivo. La regla es **ajustar con el entrenamiento y aplicar a la prueba**: los parámetros del escalado (mínimo y máximo) se calculan solo con los datos de entrenamiento. En la clase, el escalado de K-Means usa los 40 clientes porque el clustering es **no supervisado** y no hay partición ni objetivo que proteger; el principio sigue valiendo para cualquier modelo supervisado.

### Ejercicios y preguntas

- **Pregunta 1.** ¿Por qué se parte en entrenamiento y prueba *antes* de escalar? **Respuesta:** porque el escalado usa estadísticos del conjunto; si se calculan con todos los datos, la prueba influye en el entrenamiento y la evaluación queda optimista.
- **Pregunta 2.** Una variable «minutos de llamada de retención» se registra cuando el cliente ya anunció que se va. ¿Qué problema tiene? **Respuesta:** es posterior al evento que se quiere predecir: el modelo la usaría en el entrenamiento, pero no la tendría al decidir a tiempo. Es una fuga.
- **Pregunta 3.** ¿Es una fuga crear una variable derivada como «tickets por año de antigüedad»? **Respuesta:** no, si se calcula con información disponible en el momento de decidir y sin usar el resultado. Sí lo sería si el denominador se tomara de un periodo posterior al evento.

===
## 18–20. Clasificación supervisada

**Resultado de aprendizaje:** distinguir aprendizaje supervisado y no supervisado, construir un árbol de decisión con Gini, y calcular e interpretar accuracy, precision y recall sin confundirlos con las dimensiones de calidad de la Clase 03. Referencia: diapositivas 18 a 20; «Adquisición, gestión y gobernanza de datos», pp. 34-36 y 39; Gini y métricas son profundización (Breiman et al., 1984).

### Supervisado y no supervisado

El libro presenta la minería de datos (clasificación, agrupamiento, reglas de asociación, detección de anomalías) y el aprendizaje automático como la capacidad de aprender de los datos para clasificar o predecir, con un ejemplo de diez clientes con la variable `churn` («Adquisición, gestión y gobernanza de datos», pp. 34-36). Dos familias organizan esas técnicas:

| | **Aprendizaje supervisado** (`aprendizaje-supervisado`) | **Aprendizaje no supervisado** (`aprendizaje-no-supervisado`) |
|---|---|---|
| ¿Hay respuesta conocida? | Sí: una **variable objetivo** (`variable-objetivo`) | No |
| Pregunta | ¿Qué clase o valor corresponde a este caso? | ¿Qué estructura o grupos hay en los datos? |
| Ejemplo de la clase | Clasificar si un cliente abandona (`clasificacion-supervisada`) | Agrupar clientes por consumo y tickets (`clustering`) |
| Evaluación | Contra la respuesta conocida, en un conjunto de prueba (`particion-entrenamiento-prueba`) | Sin respuesta de referencia: se interpreta |

El libro aclara que sus ejemplos no buscan la precisión del modelo, sino ilustrar la técnica («Adquisición, gestión y gobernanza de datos», pp. 38-39); esta clase mantiene ese espíritu.

### El árbol de decisión y el índice de Gini

Un **árbol de decisión** (`arbol-decision`) pregunta, paso a paso, por una variable y un umbral, y reparte los casos en dos ramas hasta llegar a hojas con una predicción. El criterio con el que elige cada pregunta es el **índice de Gini** (`indice-gini`): para un grupo con proporciones de clase p, el índice es 1 menos la suma de los cuadrados de las proporciones. Vale 0 si el grupo es puro y 0,5 si dos clases están igualmente mezcladas. La mejor pregunta es la que más reduce el Gini ponderado de los hijos respecto del padre.

```python
def gini(y):
    p = np.bincount(y, minlength=2) / len(y)
    return float(1 - (p ** 2).sum())

izq = entrenamiento[entrenamiento["tickets_6m"] <= 4]
der = entrenamiento[entrenamiento["tickets_6m"] > 4]
for nombre, d in (("raíz", entrenamiento), ("tickets_6m <= 4", izq), ("tickets_6m > 4", der)):
    print(f"{nombre:16} n={len(d):2} clases {np.bincount(d['abandono']).tolist()} "
          f"gini {gini(d['abandono']):.6f}")
ponderado = (len(izq) * gini(izq["abandono"])
             + len(der) * gini(der["abandono"])) / len(entrenamiento)
print(f"gini ponderado de los hijos: {ponderado:.6f}")
```

```text
raíz             n=28 clases [12, 16] gini 0.489796
tickets_6m <= 4  n=18 clases [12, 6] gini 0.444444
tickets_6m > 4   n=10 clases [0, 10] gini 0.000000
gini ponderado de los hijos: 0.285714
```

La división `tickets_6m <= 4` separa una rama pura (10 clientes, todos abandonan) de otra con 18 clientes mezclados. El umbral 4 es el punto medio entre los valores distintos consecutivos 3 y 5. Con `scikit-learn`, el mismo árbol de profundidad 2 se obtiene con `DecisionTreeClassifier`:

```python
from sklearn.metrics import confusion_matrix
from sklearn.tree import DecisionTreeClassifier, export_text

variables = ["tickets_6m", "meses_antiguedad", "pagos_tardios"]
arbol = DecisionTreeClassifier(max_depth=2, criterion="gini", random_state=0)
arbol.fit(entrenamiento[variables], entrenamiento["abandono"])
print(export_text(arbol, feature_names=variables, show_weights=True))
```

```text
|--- tickets_6m <= 4.00
|   |--- pagos_tardios <= 1.50
|   |   |--- weights: [8.00, 0.00] class: 0
|   |--- pagos_tardios >  1.50
|   |   |--- weights: [4.00, 6.00] class: 1
|--- tickets_6m >  4.00
|   |--- weights: [0.00, 10.00] class: 1
```

La raíz pregunta por `tickets_6m <= 4`; a la derecha queda la hoja «abandona» (10 clientes); a la izquierda se pregunta por `pagos_tardios <= 1,5`, que separa una hoja pura de «no abandona» (8 clientes, Gini 0) de una hoja mezclada (10 clientes, 4 y 6) que se predice como «abandona» por mayoría. La profundidad máxima 2 es una decisión que limita la complejidad: un árbol sin límite memorizaría el entrenamiento.

### Matriz de confusión y métricas

La **matriz de confusión** (`matriz-confusion`) cuenta los aciertos y los errores de un clasificador cuando se toma una clase como **positiva** (aquí, abandona = 1).

| | Predicho: abandona | Predicho: no abandona |
|---|---|---|
| **Real: abandona** | Verdaderos positivos (VP) | Falsos negativos (FN) |
| **Real: no abandona** | Falsos positivos (FP) | Verdaderos negativos (VN) |

Con esas cuatro cifras se calculan las tres métricas de la clase:

- **Accuracy** (`accuracy-clasificacion`) = (VP + VN) / total: la proporción de predicciones correctas.
- **Precision** (`precision-clasificacion`) = VP / (VP + FP): de los que el modelo marcó como «abandona», cuántos realmente lo hacen.
- **Recall** (`recall-clasificacion`) = VP / (VP + FN): de los que realmente abandonan, cuántos detectó el modelo.

```python
for nombre, d in (("entrenamiento", entrenamiento), ("prueba", prueba_df)):
    real, pred = d["abandono"], arbol.predict(d[variables])
    vn, fp, fn, vp = confusion_matrix(real, pred).ravel()
    n = vn + fp + fn + vp
    print(f"{nombre:13} VP {vp:2} FP {fp} FN {fn} VN {vn:2} | "
          f"accuracy {100 * (vp + vn) / n:.1f} % | "
          f"precision {100 * vp / (vp + fp):.1f} % | recall {100 * vp / (vp + fn):.1f} %")
tasa = float(prueba_df["abandono"].mean()) * 100
print("proporción de abandono en prueba:", round(tasa, 1), "%")
```

```text
entrenamiento VP 16 FP 4 FN 0 VN  8 | accuracy 85.7 % | precision 80.0 % | recall 100.0 %
prueba        VP  7 FP 2 FN 0 VN  3 | accuracy 83.3 % | precision 77.8 % | recall 100.0 %
proporción de abandono en prueba: 58.3 %
```

En el entrenamiento hay 4 falsos positivos y ningún falso negativo (accuracy 85,7 %). En la prueba hay 2 falsos positivos y 0 falsos negativos: accuracy 83,3 %, precision 77,8 %, recall 100 %. El modelo no deja escapar a ningún cliente que abandona, a costa de avisar de más (dos de nueve alertas fueron falsas). Cuál error pesa más depende del uso: si contactar a un cliente es barato y perderlo es caro, se prefiere el recall alto; si cada alerta cuesta mucho, la precision cobra importancia. La **Accuracy sola** puede engañar: en la prueba el 58,3 % de los clientes abandona, de modo que un modelo que predijera «abandona» siempre alcanzaría esa accuracy sin aprender nada.

### Accuracy de clasificación no es Accuracy de calidad

La palabra aparece en dos lugares de la asignatura y significa dos cosas:

| Término | Dónde | Qué mide | Pregunta |
|---|---|---|---|
| «Precisión (Accuracy)» del libro (exactitud) | Calidad de datos (Clase 03; «Adquisición, gestión y gobernanza de datos», p. 57) | Qué tanto un **dato** representa el valor verdadero | ¿El dato se parece a la realidad? |
| Accuracy de clasificación | Evaluación de un modelo (Clase 04) | La proporción de **predicciones** correctas | ¿Acertó el modelo? |
| *Precision* de clasificación | Evaluación de un modelo | De las alertas, cuántas fueron correctas | ¿Se puede confiar en una alerta? |
| *Precision* de medida | Instrumentos (Clase 03, profundización) | Repetibilidad de las mediciones | ¿Las mediciones se parecen entre sí? |

Un modelo con alta accuracy entrenado con datos de baja exactitud (Accuracy de calidad) aprende con la misma precisión los errores del dato. La calidad de los datos de entrada y las métricas del modelo se evalúan por separado, y una no sustituye a la otra.

### Ejercicios y preguntas

- **Pregunta 1.** ¿Qué indica un Gini de 0 en una hoja? **Respuesta:** que todos los casos de la hoja pertenecen a la misma clase. No garantiza que el modelo generalice: una hoja pura con pocos casos puede ser casualidad.
- **Pregunta 2.** ¿Por qué se mide también en el conjunto de prueba? **Respuesta:** porque el rendimiento sobre los datos de entrenamiento es optimista: el modelo ya los vio. La prueba, separada antes de entrenar, estima cómo se comportará con casos nuevos.
- **Pregunta 3.** Con VP 7, FP 2, FN 0, VN 3, ¿cómo se calcula la accuracy y por qué difiere de la precision? **Respuesta:** accuracy = (7 + 3) / 12 = 83,3 %; precision = 7 / (7 + 2) = 77,8 %. La accuracy cuenta todos los aciertos; la precision solo mira las alertas de «abandona».
- **Ejercicio 4.** Explica en una frase por qué decir «el modelo tiene 83 % de accuracy, así que los datos son exactos al 83 %» es un error. **Respuesta:** mezcla la accuracy de clasificación (aciertos del modelo) con la exactitud de calidad (fidelidad del dato a la realidad); son magnitudes distintas.

===
## 21–22. Clustering con K-Means

**Resultado de aprendizaje:** ejecutar K-Means paso a paso, calcular la inercia, explicar por qué se escala, elegir K con criterio y aplicar las políticas de empate y de grupo vacío. Referencia: diapositivas 21 y 22; «Adquisición, gestión y gobernanza de datos», pp. 34, 38 y 59; el algoritmo y las políticas son profundización (Lloyd, 1982).

### La idea

El **clustering** (`clustering`) agrupa casos parecidos sin una respuesta conocida. El libro lo menciona entre las técnicas de minería y lo ilustra con la segmentación de clientes mediante **k-means** (`k-means`) («Adquisición, gestión y gobernanza de datos», pp. 34 y 38). El algoritmo de Lloyd repite dos pasos:

- **Asignar** cada punto al **centroide** (`centroide`) más cercano, por distancia euclidiana.
- **Recalcular** cada centroide como el promedio de los puntos asignados.

Termina cuando las asignaciones no cambian (convergencia) o al llegar al máximo de iteraciones. La **inercia** (`inercia`) es la suma de los cuadrados de las distancias de cada punto a su centroide: mide qué tan compactos son los grupos, y baja siempre al aumentar K. La política de la clase usa K entre 1 y el número de puntos, un máximo de 20 iteraciones, desempate por el centroide de menor índice y, ante un grupo vacío, conserva el centroide anterior.

### Escalar antes de medir distancias

El consumo mensual va de 42 a 217 y los tickets de 0 a 9. Sin escalar, la distancia la dominaría el consumo y los tickets casi no influirían. El min-max lleva ambas variables a [0, 1] («Adquisición, gestión y gobernanza de datos», p. 59, aplicado al clustering).

```python
columnas = ["consumo_mensual", "tickets_6m"]
bruto = analitica[columnas].to_numpy(dtype=float)
puntos = (bruto - bruto.min(axis=0)) / (bruto.max(axis=0) - bruto.min(axis=0))
print("rangos sin escalar:", (bruto.max(axis=0) - bruto.min(axis=0)).tolist())
print("rangos escalados  :", (puntos.max(axis=0) - puntos.min(axis=0)).tolist())
print("primer cliente escalado:", puntos[0].round(6).tolist())
```

```text
rangos sin escalar: [175.0, 9.0]
rangos escalados  : [1.0, 1.0]
primer cliente escalado: [0.005714, 0.111111]
```

### Implementación paso a paso

El código siguiente implementa el algoritmo con las políticas de la clase. La inicialización puede ser `primeros` (los K primeros puntos) o `dispersos` (el primer punto y, repetidamente, el que está más lejos de los ya elegidos).

```python
def iniciales(p, k, modo):
    if modo == "primeros":
        return list(range(k))
    elegidos = [0]
    while len(elegidos) < k:
        dist = np.linalg.norm(p[:, None, :] - p[elegidos][None, :, :], axis=2).min(axis=1)
        elegidos.append(int(np.argmax(dist >= dist.max() - 1e-12)))  # empate: menor índice
    return elegidos

def kmeans(p, k, modo, max_iter=20):
    centroides = p[iniciales(p, k, modo)].copy()
    previas, historia = None, []
    for it in range(1, max_iter + 1):
        dist = np.linalg.norm(p[:, None, :] - centroides[None, :, :], axis=2)
        # Empate: el centroide de menor índice. Con coma flotante, dos distancias iguales en
        # aritmética exacta pueden diferir en el último bit; por eso se compara con tolerancia.
        asign = np.argmax(dist <= dist.min(axis=1, keepdims=True) + 1e-12, axis=1)
        inercia = float((dist[np.arange(len(p)), asign] ** 2).sum())
        historia.append(round(inercia, 6))
        if previas is not None and np.array_equal(asign, previas):
            break                                    # convergió: nada cambió
        previas = asign
        for j in range(k):
            if (asign == j).any():                   # grupo vacío: conserva el centroide
                centroides[j] = p[asign == j].mean(axis=0)
    return asign, centroides, inercia, it, historia

for k, modo in [(2, "primeros"), (2, "dispersos"), (3, "primeros"), (3, "dispersos"),
                (4, "primeros"), (4, "dispersos")]:
    asign, _, inercia, it, historia = kmeans(puntos, k, modo)
    print(f"K={k} {modo:9} iteraciones {it} inercia {inercia:.6f} "
          f"tamaños {np.bincount(asign, minlength=k).tolist()}")
    print(f"    inercia por iteración: {historia}")
```

```text
K=2 primeros  iteraciones 3 inercia 5.328687 tamaños [14, 26]
    inercia por iteración: [13.777638, 5.674206, 5.328687]
K=2 dispersos iteraciones 3 inercia 4.430140 tamaños [28, 12]
    inercia por iteración: [9.025834, 4.491453, 4.43014]
K=3 primeros  iteraciones 3 inercia 0.881407 tamaños [14, 12, 14]
    inercia por iteración: [12.245559, 1.701699, 0.881407]
K=3 dispersos iteraciones 2 inercia 0.881407 tamaños [14, 12, 14]
    inercia por iteración: [2.206764, 0.881407]
K=4 primeros  iteraciones 3 inercia 0.785211 tamaños [9, 12, 14, 5]
    inercia por iteración: [12.196239, 1.219591, 0.785211]
K=4 dispersos iteraciones 2 inercia 0.709821 tamaños [14, 7, 14, 5]
    inercia por iteración: [1.621497, 0.709821]
```

Cuatro lecturas de la tabla de resultados:

- **La inicialización importa para K = 2**: con `primeros` la inercia final es 5,328687 y con `dispersos` es 4,430140. Dos arranques distintos pueden llegar a soluciones distintas (mínimos locales).
- **Para K = 3 ambos arranques coinciden**: inercia 0,881407 y grupos de 14, 12 y 14 clientes; los dispersos convergen en 2 iteraciones y los primeros en 3.
- **La inercia baja al subir K** (4,43 con K = 2, 0,88 con K = 3, 0,71 con K = 4) pero no de forma pareja: el mayor descenso ocurre al pasar de 2 a 3 grupos y el siguiente es pequeño. Es el criterio del **codo**: se busca el K a partir del cual agregar un grupo ya mejora poco. Con K = 4 el modelo parte un grupo sin que eso cambie la lectura del negocio.
- **No hay un K «correcto» demostrable**: la elección combina la inercia, la interpretabilidad y la utilidad para la decisión.

`scikit-learn` implementa el mismo algoritmo; fijando los mismos centroides iniciales produce el mismo resultado:

```python
from sklearn.cluster import KMeans

semillas = puntos[iniciales(puntos, 3, "dispersos")]
asign3, _, inercia3, _, _ = kmeans(puntos, 3, "dispersos")
km = KMeans(n_clusters=3, init=semillas, n_init=1, algorithm="lloyd", max_iter=20).fit(puntos)
print("inercia sklearn:", round(float(km.inertia_), 6), "| iguales a la propia:",
      bool(np.array_equal(km.labels_, asign3)))
```

```text
inercia sklearn: 0.881407 | iguales a la propia: True
```

### Empates y grupos vacíos

Dos situaciones son raras con datos reales y frecuentes en ejercicios, así que la política las define de antemano. El caso de la clase tiene un empate real: con K = 2 y K = 3 iniciados con los primeros puntos, el cliente A08 (consumo 54, 1 ticket) queda exactamente a la misma distancia de A01 (43, 1) y de A02 (65, 1) en la primera asignación. En aritmética exacta las dos distancias son iguales, pero en coma flotante difieren en el último bit; un `argmin` sin tolerancia lo enviaría al grupo equivocado y cambiaría la inercia intermedia (1,701699 pasaría a 1,896489). Por eso el código compara con una tolerancia de 1e-12. En el ejemplo siguiente, el punto (1, 0) equidista de los centroides 0 y 1, y el centroide 2 queda lejos de todo.

```python
pts = np.array([[0.0, 0.0], [1.0, 0.0], [2.0, 0.0], [0.0, 1.0]])
cent = np.array([[0.0, 0.0], [2.0, 0.0], [9.0, 9.0]])
dist = np.linalg.norm(pts[:, None, :] - cent[None, :, :], axis=2)
asign = dist.argmin(axis=1)
print("asignación:", asign.tolist(), "(el punto 1 empata entre 0 y 1 y va al 0)")
vacios = [j for j in range(3) if not (asign == j).any()]
print("grupos vacíos:", vacios, "-> se conserva el centroide", cent[vacios].tolist())
```

```text
asignación: [0, 0, 1, 0] (el punto 1 empata entre 0 y 1 y va al 0)
grupos vacíos: [2] -> se conserva el centroide [[9.0, 9.0]]
```

### Interpretar los grupos

Los grupos no traen nombre ni explicación: se interpretan describiendo su perfil con las unidades originales. Los números de grupo son arbitrarios (el 0 de una ejecución puede ser el 2 de otra).

```python
analitica["grupo"] = asign3
perfil = analitica.groupby("grupo").agg(clientes=("cliente", "count"),
                                        consumo=("consumo_mensual", "mean"),
                                        tickets=("tickets_6m", "mean"),
                                        abandono=("abandono", "mean")).round(2)
print(perfil.to_string())
```

```text
       clientes  consumo  tickets  abandono
grupo
0            14    53.57     1.00      0.36
1            12   190.08     1.50      0.33
2            14    93.43     7.07      1.00
```

El grupo 0 reúne a 14 clientes de consumo y tickets bajos; el grupo 1, a 12 de consumo alto y pocos tickets; el grupo 2, a 14 con muchos tickets y consumo intermedio. Como el clustering no usa `abandono`, la tasa por grupo es una **validación externa** posterior, no un resultado del algoritmo. El grupo de tickets altos abandona en el 100 % de los casos frente a 36 % y 33 % de los otros dos, lo que sugiere que la segmentación captura algo útil, pero **no demuestra una causa**: es una asociación en datos sintéticos. Un grupo no se debe nombrar por una causa que los datos no prueban.

### Ejercicios y preguntas

- **Pregunta 1.** ¿Por qué cambiar K de 3 a 4 siempre baja la inercia y eso no prueba que 4 sea mejor? **Respuesta:** porque con más centroides cada punto está más cerca de uno; en el límite (K igual al número de puntos) la inercia es 0. Hay que mirar cuánto baja y si los grupos nuevos tienen sentido.
- **Pregunta 2.** ¿Qué pasaría con los resultados si no se escalan las variables? **Respuesta:** el consumo (rango de 175) dominaría la distancia frente a los tickets (rango de 9) y los grupos reflejarían casi solo el consumo.
- **Pregunta 3.** Dos ejecuciones dan grupos con números permutados pero los mismos clientes. ¿Son resultados distintos? **Respuesta:** no. Los números son etiquetas arbitrarias; lo que cuenta es qué clientes quedan juntos.
- **Ejercicio 4.** ¿Cuál es la inercia de K = 1? **Respuesta:** la suma de los cuadrados de las distancias de todos los puntos a su promedio global; es la «inercia total» contra la que se compara la reducción de los K mayores. Puedes comprobarlo con `kmeans(puntos, 1, "primeros")`.

===
## 23–25. Actividad 2.1 y cierre

### 23. Orientaciones para la Actividad 2.1 (pasos 6 a 8)

**Resultado de aprendizaje:** relacionar lo aprendido con los pasos 6 a 8 de la Actividad 2.1 sin resolverla. Referencia: diapositiva 23; Actividad 2.1, p. 4; Ruta general de aprendizaje, pp. 8-9.

### Aviso

Esta sección **orienta** y no resuelve. No entrega una solución, una plantilla calificable ni criterios adicionales a la rúbrica, y no reproduce preguntas del cuestionario final. Los datos de esta guía son sintéticos y no corresponden a los de la actividad: el estudiante trabaja con un conjunto público propio y una fuente adicional de su elección. Las instrucciones oficiales están en el documento de la actividad en el aula virtual; en caso de duda, prevalecen ellas.

### Qué pide la actividad y qué aporta la clase

La Actividad 2.1 es individual y tiene una ponderación del 50 % del curso (Ruta general de aprendizaje, pp. 8-9). Su fecha de entrega, según el calendario del curso de este portal, es el **19 de enero de 2027**; no proviene de un documento institucional consultado, así que confírmala siempre en el aula. El cuestionario final se programa del 20 al 22 de enero de 2027, según el mismo calendario.

| Paso de la actividad | Qué pide, en términos generales | Qué aporta esta clase |
|---|---|---|
| 6 | Integrar el conjunto con una fuente adicional y describir el procedimiento, las técnicas (fusión, transformación, agregación) y los beneficios | Secciones 05–08 y 15: tipos de unión, cardinalidad, `validate=`, evidencia de decisiones |
| 7 | Estrategia de almacenamiento con Data Warehouse, Data Lake o virtualización; mecanismos de federación, sincronización o compartición; justificación técnica | Secciones 03–04, 09–11 y 12–13: criterios de comparación, métodos de federación, fuente de verdad |
| 8 | Agregación significativa y transformaciones; una técnica de clustering o de clasificación supervisada; cómo influyen la calidad y la integración en el desempeño | Secciones 16, 17, 18–20 y 21–22: agregación con grano declarado, variables sin fuga, árbol y K-Means |

La rúbrica de la actividad (Ruta general, pp. 8-9) evalúa, entre otros, el análisis de la calidad y la integración, la aplicación de técnicas de preparación y análisis (clustering o clasificación supervisada) y el diseño de la estrategia de gestión, integración y gobernanza. Se menciona solo como información: los criterios y sus niveles se consultan en el documento oficial y esta guía no los reproduce ni los amplía.

### Preguntas para orientar el trabajo (pasos 6 a 8)

Son ayudas de estudio, no una lista de verificación calificable.

- **Paso 6.** ¿Qué granularidad tiene cada fuente y cuál es la clave de unión? ¿Cuántas filas espero tras la unión y cuántas obtengo? ¿Qué hice con las claves nulas, duplicadas o sin pareja, y dónde lo dejé registrado? ¿Validé los datos de cada fuente antes de unirlos (pasos 3 a 5)?
- **Paso 7.** ¿Qué criterio (frescura, tipo de dato, restricciones de copia, consumidor) decide mi estrategia? ¿Qué sacrifico con la opción elegida? ¿Cómo mantengo consistentes los sistemas y quién responde por la fuente de verdad?
- **Paso 8.** ¿Mis agregaciones respetan el grano y declaran el denominador? ¿Preparé las variables sin usar información del resultado ni del conjunto de prueba? ¿Escalé antes de medir distancias? ¿Cómo interpreto los grupos o las métricas sin atribuir causas que los datos no prueban? ¿Cómo cambió el desempeño al mejorar la calidad o la integración?
- **Transversal.** ¿Mi notebook se ejecuta de principio a fin? ¿Diferencié lo institucional de lo externo y cité en APA 7?

### Errores frecuentes

| Error | Por qué es un problema | Cómo evitarlo |
|---|---|---|
| Unir sin comprobar la cardinalidad | La expansión de filas duplica las cifras | Contar claves y usar `validate=` |
| Contar solo filas después de unir | Las filas perdidas compensan las duplicadas | Comparar también sumas y conteos por grupo |
| Elegir la arquitectura por moda | No responde al escenario | Nombrar el criterio que decide y el sacrificio |
| Escalar con todo el conjunto antes de partir | Fuga de información | Ajustar con el entrenamiento y aplicar a la prueba |
| Reportar solo accuracy | Puede ocultar el error que importa | Mostrar la matriz de confusión, precision y recall |
| Nombrar los grupos por una causa | El clustering no demuestra causas | Describir el perfil y declarar la limitación |

### Ejercicios y preguntas

- **Pregunta 1.** ¿Por qué la guía no incluye una solución de los pasos 6 a 8? **Respuesta:** porque la actividad evalúa el trabajo propio del estudiante con sus datos. La clase enseña el método con datos sintéticos distintos.
- **Pregunta 2.** ¿De dónde sale la fecha del 19 de enero de 2027? **Respuesta:** del calendario del curso de este portal, no de un documento institucional; por eso se recomienda confirmarla en el aula.
- **Pregunta 3.** ¿Qué relación hay entre los pasos 3 a 5 y el paso 6? **Respuesta:** los primeros validan y preparan cada fuente; el sexto las integra. Integrar sin validar arrastra los problemas a la tabla final.

### 24–25. Cierre y puente con la Clase 05

**Resultado de aprendizaje:** consolidar las ideas de la clase y anticipar, sin desarrollarlo, lo que retoma la Clase 05. Referencia: diapositivas 24 y 25.

### Qué debe quedar

- Integrar es decidir: cada unión y cada regla de mapeo cambia filas o significados y debe registrarse.
- La cardinalidad predice el tamaño del resultado; `validate=` e `indicator=True` auditan lo que ocurrió.
- Consolidar copia y federar consulta en las fuentes; la elección se razona por criterios, no por moda.
- El grano declarado y las medidas aditivas protegen contra el doble conteo.
- Un conjunto de entrenamiento y otro de prueba separados antes de preparar variables evitan la fuga.
- Accuracy de clasificación no es Accuracy de calidad.

### Puente con la Clase 05

La Clase 05, «Gobernanza avanzada e IA» (18 de enero de 2027, según el calendario del curso), retoma la calidad para los modelos de aprendizaje, las tecnologías emergentes y la auditoría. Esta clase solo prepara el terreno: el árbol y K-Means son técnicas de aprendizaje automático sencillas que la Clase 05 vuelve a usar como ejemplo; la inteligencia artificial y Blockchain no se desarrollan aquí. El paso 9 de la Actividad 2.1 y la sección 2.6 del libro se trabajan allí.

===
## Contingencia: granularidad y Accuracy

**Resultado de aprendizaje:** repasar con dos ejemplos cortos los dos errores que más se repiten, el grano que duplica y la Accuracy ambigua. Referencia: diapositivas 26 y 27 (reserva de tiempo).

### Cuando el grano duplica

El error de la sección 16 se resume en una regla: una unión de un hecho con una tabla de grano más fino multiplica las filas y las sumas. El ejemplo de las facturas y los tickets dio 640 900 en Hogar en lugar de 457 300. Se detecta de tres maneras: comparar el número de filas antes y después, comparar la suma antes y después, y comprobar que la clave de unión es única en el lado que debería serlo.

```python
facturas_cliente = pd.read_sql(
    "SELECT customer_id, COUNT(*) AS n FROM fact_facturacion GROUP BY customer_id", con)
tickets_por_cliente = pd.read_sql(
    "SELECT customer_id, COUNT(*) AS n FROM tickets_cliente GROUP BY customer_id", con)
print("clave única en facturas por cliente:", facturas_cliente["customer_id"].is_unique)
print("clave única en tickets por cliente :", tickets_por_cliente["customer_id"].is_unique)
print("tickets sin agregar: C01 tiene", int((asignados["customer_id"] == "C01").sum()), "filas")
```

```text
clave única en facturas por cliente: True
clave única en tickets por cliente : True
tickets sin agregar: C01 tiene 3 filas
```

### Accuracy: dos significados

Si alguien dice «la Accuracy es 83 %», la primera pregunta es de qué Accuracy habla. Si habla de un modelo, 83 % es la proporción de predicciones correctas en un conjunto de prueba; si habla de la calidad de un dato, el 83 % habría que calcularlo con una regla, un numerador y un denominador, como en la Clase 03. Las dos cifras no se comparan ni se suman.

### Ejercicios y preguntas

- **Pregunta 1.** ¿Qué dos comprobaciones detectan el error de grano antes de reportar una suma? **Respuesta:** comparar el número de filas y la suma antes y después de la unión, y verificar la unicidad de la clave en el lado que debería ser único.
- **Pregunta 2.** ¿Qué agregarías a un informe que diga solo «Accuracy 83 %»? **Respuesta:** de qué tipo de Accuracy se trata, sobre qué conjunto (prueba), la matriz de confusión y las métricas precision y recall.

===
## Glosario

Cada término remite, entre paréntesis, al identificador del concepto en la biblioteca de la clase. Los marcados como profundización no forman parte del contenido institucional.

| Término | Definición breve |
|---|---|
| Accuracy de clasificación | Proporción de predicciones correctas de un modelo; no es la exactitud de calidad (`accuracy-clasificacion`). Profundización. |
| Agregación de datos | Resumir registros con suma, promedio, conteo, máximo o mínimo, agrupando por dimensiones (`agregacion-datos`). |
| Árbol de decisión | Modelo que reparte los casos con preguntas sucesivas sobre variables y umbrales (`arbol-decision`). Profundización. |
| Cardinalidad de la relación | Cuántas filas de un lado pueden corresponder a una del otro: 1:1, 1:N o N:M (`cardinalidad-relacion`). Elaboración didáctica. |
| Centroide | Promedio de los puntos de un grupo en K-Means (`centroide`). Profundización. |
| Clave de integración | Columna o conjunto de columnas con las que se unen registros de fuentes distintas (`clave-integracion`). |
| Clasificación supervisada | Predecir una clase conocida a partir de ejemplos etiquetados (`clasificacion-supervisada`). |
| Clustering | Agrupar casos parecidos sin respuesta conocida (`clustering`). |
| Codificación categórica | Convertir categorías en números para un modelo (`codificacion-categorica`). Profundización. |
| Compatibilidad de esquema | Posibilidad de alinear columnas, tipos y claves entre fuentes (`compatibilidad-esquema`). |
| Compatibilidad semántica | Que columnas con el mismo significado aparente signifiquen lo mismo (`compatibilidad-semantica`). |
| Consolidación de datos | Copiar los datos de las fuentes a un destino común (`consolidacion-datos`). |
| Cross join | Todas las combinaciones de filas de dos tablas, sin clave (`cross-join`). Elaboración didáctica. |
| Data Lake | Almacén de datos en su formato original, sin estructura inicial obligatoria (`data-lake`). |
| Data Lakehouse | Plataforma que combina almacenamiento abierto y gestión de consultas (`data-lakehouse`). Profundización. |
| Data Warehouse | Repositorio integrado, histórico, no volátil y separado de lo transaccional (`data-warehouse`). |
| Datos maestros | Datos clave de la organización, como clientes, gobernados con una fuente de verdad (`datos-maestros`). |
| Duplicación de métricas | Que una cifra se repita porque la unión repite filas (`duplicacion-metricas`). Elaboración didáctica. |
| Esquema en estrella | Tabla de hechos rodeada de dimensiones (`esquema-estrella`). |
| Expansión de filas | Aumento del número de filas por una relación 1:N o N:M (`expansion-filas`). Elaboración didáctica. |
| Federación de datos | Mantener los datos en sus fuentes y consultarlos mediante vistas unificadas (`federacion-datos`). |
| Fuente de verdad | Sistema cuyo valor prevalece cuando las fuentes discrepan (`fuente-verdad`). |
| Fuga de información | Usar en el entrenamiento información que no se tendría al decidir (`fuga-informacion`). Profundización. |
| Fusión de datos | Combinar registros de varias fuentes mediante una clave (`fusion-datos`). |
| Grano | Lo que representa una fila de la tabla de hechos (`grano-hecho`). Profundización. |
| Índice de Gini | Medida de impureza de un grupo según la mezcla de sus clases (`indice-gini`). Profundización. |
| Inercia | Suma de los cuadrados de las distancias de cada punto a su centroide (`inercia`). Profundización. |
| Inner join | Unión que conserva solo las parejas que coinciden (`inner-join`). |
| K-Means | Algoritmo de clustering que alterna asignar a un centroide y recalcular centroides (`k-means`). |
| Left, right y full outer join | Uniones que conservan todas las filas de la izquierda, de la derecha o de ambas (`left-join`, `right-join`, `full-outer-join`). |
| Linaje | Rastro del origen y las transformaciones de un dato (`linaje`). |
| Matriz de confusión | Conteo de aciertos y errores de un clasificador (`matriz-confusion`). Profundización. |
| Medida aditiva | Medida que se puede sumar a lo largo de todas las dimensiones (`medida-aditiva`). Profundización. |
| Modelado dimensional | Organizar datos en hechos y dimensiones para análisis (`modelado-dimensional`). |
| Precision de clasificación | De las alertas positivas, la proporción correcta (`precision-clasificacion`). Profundización. |
| Recall | De los casos realmente positivos, la proporción detectada (`recall-clasificacion`). Profundización. |
| Reconciliación de entidades | Decidir que dos registros representan la misma entidad (`reconciliacion-entidades`). |
| Sincronización de datos | Mantener consistentes los datos entre sistemas (`sincronizacion-datos`). |
| Tabla de hechos | Tabla con las medidas numéricas del modelo dimensional (`tabla-hechos`). |
| Unión vertical | Apilar filas de tablas con la misma estructura (`union-vertical`). Elaboración didáctica. |
| Variable derivada | Variable calculada a partir de otras columnas (`variable-derivada`). |
| Variable objetivo | Variable que el modelo supervisado debe predecir (`variable-objetivo`). |
| Virtualización de datos | Capa lógica que presenta varias fuentes como una sola sin copiarlas (`virtualizacion-datos`). |

## Referencias

### Documentos institucionales consultados

Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). *Adquisición, gestión y gobernanza de datos*. Ediciones USTA Tunja. Se cita por página del visor PDF: aprendizaje automático (pp. 34-36 y 38-39), calidad y normalización estadística (p. 59), integración y federación (pp. 60-62), fusión y agregación (pp. 64-67), métodos de federación (pp. 67-68), datos maestros (pp. 68-70), Data Lake (pp. 80-81), referencias (p. 91) y glosario (pp. 92-95).

Universidad Santo Tomás. (s. f.). *Actividad 2.1* (descripción de la actividad, p. 4). Aula virtual.

Universidad Santo Tomás. (s. f.). *Ruta general de aprendizaje: Adquisición, Gestión y Gobernanza de Datos* (pp. 2-4, 7-9 y 11). Aula virtual.

Las citas del libro a Aramburu et al. (2023), Lagani et al. (2016), Cai et al. (2018), Salem y Ben-Abdallah (2015) y otros autores se mencionan tal como las usa el libro; sus referencias completas están en su bibliografía. La guía no las reproduce ni las verificó de forma independiente.

### Referencias externas (profundización y lecturas)

- Armbrust, M., Ghodsi, A., Xin, R. y Zaharia, M. (2021). Lakehouse: A new generation of open platforms that unify data warehousing and advanced analytics. *CIDR 2021*.
- Breiman, L., Friedman, J., Olshen, R. y Stone, C. (1984). *Classification and regression trees*. Wadsworth.
- Kaufman, S., Rosset, S., Perlich, C. y Stitelman, O. (2012). Leakage in data mining: Formulation, detection, and avoidance. *ACM Transactions on Knowledge Discovery from Data, 6*(4), 1-21.
- Kimball, R. y Ross, M. (2013). *The data warehouse toolkit* (3.ª ed.). Wiley.
- Lloyd, S. (1982). Least squares quantization in PCM. *IEEE Transactions on Information Theory, 28*(2), 129-137.
- Documentación oficial de pandas (`merge`, `concat`, `groupby`), del módulo `sqlite3` y de SQLite (`SELECT` y `JOIN`), y de scikit-learn (`KMeans`, `DecisionTreeClassifier`, métricas de clasificación).

### Recursos de la clase

- Notebook de integración y analítica y página de recursos de la Clase 04 (diapositiva 25).
- Simulaciones de las diapositivas 5, 9, 12, 15, 16, 19 y 21, con los mismos datos y el mismo cálculo de referencia que esta guía.

### Límites de la guía

Los ejemplos, los datos sintéticos, los diez pasos de integración, los criterios para comparar arquitecturas, la política de K-Means y el árbol con Gini son desarrollos didácticos propios; no reproducen texto institucional ni son requisitos de la actividad. Las secciones rotuladas como profundización (Lakehouse, grano y aditividad, Gini, K-Means, métricas de clasificación y fuga de información) no forman parte de la rúbrica. Las simulaciones y los ejemplos de arquitectura son pedagógicos: no son infraestructura real ni afirman cifras de costo o latencia. Todos los resultados se calculan con los datos sintéticos declarados al inicio y pueden recalcularse con el código incluido, que se ejecutó con Python, pandas, sqlite3 y scikit-learn. Esta guía no sustituye las instrucciones oficiales de la Actividad 2.1.
