# Guía de repaso y apoyo

## Clase 02 — Transformación y gobernanza de datos

Versión 1.0 · Especialización en Ciencia de Datos · 21 de diciembre de 2026

### Cómo utilizar esta guía

Esta guía pública permite estudiar la Clase 02 sin haber asistido a la sesión. Acompaña las 26 diapositivas de la secuencia, las tres de contingencia, las ampliaciones del modo Estudio, las cuatro simulaciones y el notebook de laboratorio. Puedes recorrerla en orden o consultar el bloque que necesites. Cada sección combina fundamentación, un ejemplo con datos sintéticos, código que puedes ejecutar, interpretación de resultados, ejercicios y preguntas con respuesta explicada.

La Clase 01 diagnosticó un conjunto de datos sin modificarlo. La Clase 02 toma ese diagnóstico y responde tres preguntas distintas: cómo se transforma el dato crudo en un dato utilizable (transformación técnica), si el resultado es adecuado para el propósito (calidad de datos) y quién decide, con qué reglas y quién responde (gobernanza organizacional). Mantener separadas esas tres preguntas es la idea que ordena toda la guía.

**Resultados de aprendizaje.** Al terminar el repaso podrás cumplir lo siguiente.

| Id | Podrás... | Criterio de la Actividad 1.1 que apoya |
|---|---|---|
| R1 | Situar la transformación en el flujo de procesamiento y comparar ETL y ELT según dónde y cuándo se transforma | Limpieza y estandarización |
| R2 | Aplicar limpieza y estandarización mínima sobre una copia, y justificar qué cambió, por qué y con qué impacto | Limpieza y estandarización |
| R3 | Formular al menos cinco consultas descriptivas correctas e interpretarlas con numerador y denominador | Consultas y análisis descriptivo |
| R4 | Redactar los elementos mínimos de gobernanza: estándar, política de acceso y uso, y procedimiento | Gobernanza |
| R5 | Distinguir las responsabilidades del Data Owner y del Data Steward y asignarlas en un caso | Gobernanza |
| R6 | Diferenciar transformación técnica, calidad de datos y gobernanza organizacional | Transversal |

El criterio de Data Profiling se trabajó en la Clase 01; aquí se retoma como punto de partida y no se vuelve a enseñar. Los conceptos de la Clase 01 se mencionan por su identificador en la biblioteca (por ejemplo, `data-profiling`, `valores-faltantes`, `duplicados`, `linaje`) y no se redefinen.

### Convenciones y límites

- **Citas institucionales.** Se indican por documento y página del visor, por ejemplo «“Adquisición, gestión y gobernanza de datos”, p. 41» o «Ruta S1, p. 3». El libro es *Adquisición, gestión y gobernanza de datos*; «Ruta S1» es la descripción de la Actividad 1.1. El contenido está redactado con palabras propias.
- **Ampliación de literatura externa.** Todo lo que la fuente institucional no define se rotula así: ELT, imputación, Data Custodian y la matriz RACI. No son requisito institucional ni norma universal, y no forman parte de la rúbrica.
- **Datos sintéticos.** Todos los ejemplos usan datos ficticios. Ningún resultado procede del CSV real de Telco Customer Churn en Kaggle, que debes descargar y analizar por tu cuenta.
- **Código verificado.** Cada fragmento y cada salida de esta guía se ejecutaron con Python y Pandas sobre los datos declarados abajo; puedes recalcularlos. Las consultas SQL usan el dialecto de SQLite.
- **No se resuelve la actividad.** La guía orienta la Actividad 1.1 sin entregar una solución, una plantilla calificable ni criterios adicionales a los de la rúbrica.

### Datos de trabajo de la guía

Los ejemplos de transformación usan una tabla ficticia de diez filas inspirada en la estructura de Telco Customer Churn (cliente, género, contrato, antigüedad, cargos y abandono). Los defectos se introdujeron a propósito para poder identificarlos, decidir un tratamiento y medir su efecto.

```python
import pandas as pd
import numpy as np

crudo = pd.DataFrame({
    "customerID": ["C01", "C02", "C03", "C03", "C04", "C05", "C06", "C07", "C08",
                   "C09"],
    "gender": ["Female", "male ", "Male", "Male", "F", "Female", "female", "Male", None,
               "Male"],
    "Contract": ["Month-to-month", "One year", "month-to-month", "month-to-month",
                 "Two year", "Month-to-month ", "One year", "Two year",
                 "Month-to-month", "month to month"],
    "tenure": [1, 34, 2, 2, 45, 8, 22, -3, 10, 0],
    "MonthlyCharges": ["29.85", "56.95", "53.85", "53.85", "42.30", "70.70", " 89.10",
                       "99.65", "abc", "20.25"],
    "TotalCharges": ["29.85", "1889.5", "108.15", "108.15", "1840.75", "", "1949.4",
                     "820.5", "301.9", " "],
    "Churn": ["No", "No", "Yes", "Yes", "No", "Yes", "no", "No", "Yes", "No"],
})
pd.set_option("display.width", 88)
pd.set_option("display.max_columns", 20)
print(crudo.to_string())
```

```text
  customerID  gender         Contract  tenure MonthlyCharges TotalCharges Churn
0        C01  Female   Month-to-month       1          29.85        29.85    No
1        C02   male          One year      34          56.95       1889.5    No
2        C03    Male   month-to-month       2          53.85       108.15   Yes
3        C03    Male   month-to-month       2          53.85       108.15   Yes
4        C04       F         Two year      45          42.30      1840.75    No
5        C05  Female  Month-to-month        8          70.70                Yes
6        C06  female         One year      22          89.10       1949.4    no
7        C07    Male         Two year      -3          99.65        820.5    No
8        C08    None   Month-to-month      10            abc        301.9   Yes
9        C09    Male   month to month       0          20.25                 No
```

| Defecto | Dónde aparece | Tipo de problema |
|---|---|---|
| Fila repetida | C03 aparece dos veces con todos los campos iguales | Duplicado exacto |
| Variantes de etiqueta | gender: `F`, `female`, `male ` (con espacio) junto a `Female`/`Male` | Inconsistencia de categorías |
| Variantes de contrato | Seis escrituras para tres categorías (`month to month`, `Month-to-month ` y otras) | Inconsistencia de categorías |
| Abandono en minúscula | C06 tiene `no` | Inconsistencia de categorías |
| Cargos como texto | MonthlyCharges y TotalCharges son `object`; hay un espacio inicial en `" 89.10"` | Tipo y formato |
| Valor no numérico | C08 tiene `abc` en MonthlyCharges | Valor inválido |
| Cadenas vacías | C05 (vacía) y C09 (un espacio) en TotalCharges | Faltante disfrazado |
| Antigüedad negativa | C07 tiene tenure igual a -3 | Valor inválido |
| Faltante real | C08 no tiene gender | Faltante |
| Total vacío con tenure 0 | C09 | Faltante con explicación posible |

Para la segunda situación de la clase se usa un caso ficticio de una institución de educación superior (IES) con riesgo de deserción estudiantil y datos dispersos en varias oficinas. Está inspirado en la situación de la acción formativa 1 (AF1, p. 2-3) y redactado de forma original; no contiene datos reales.

===
## 01–02. De la Clase 01 a la transformación

**Resultado de aprendizaje:** pasar de un diagnóstico a una decisión justificada. Referencia: diapositivas 1 y 2.

### De diagnosticar a decidir

El perfilamiento (`data-profiling`) inspecciona estructura, contenido y relaciones sin modificar el conjunto. Su producto es una lista de observaciones con evidencia: cuántos nulos, qué tipos, qué duplicados, qué cardinalidad. Esa lista no dice qué hacer. Entre el diagnóstico y la acción hay una decisión que depende del propósito del análisis, de lo que significa cada campo y de quién tiene autoridad para definirlo.

FLOW: Diagnóstico | Decisión | Transformación en copia | Validación | Registro

Aplicamos el perfilamiento de la Clase 01 a la tabla de trabajo.

```python
print(crudo.shape)
print(crudo.dtypes.to_string())
perfil = pd.DataFrame({
    "nulos": crudo.isna().sum(),
    "vacias": crudo.astype("string").apply(lambda c: c.str.strip().eq("").sum()),
    "distintos": crudo.nunique(),
})
print(perfil)
print("duplicados exactos:", crudo.duplicated().sum())
print("claves repetidas:", crudo.duplicated(subset=["customerID"]).sum())
```

```text
(10, 7)
customerID        object
gender            object
Contract          object
tenure             int64
MonthlyCharges    object
TotalCharges      object
Churn             object
                nulos  vacias  distintos
customerID          0       0          9
gender              1       0          5
Contract            0       0          6
tenure              0       0          9
MonthlyCharges      0       0          9
TotalCharges        0       2          9
Churn               0       0          3
duplicados exactos: 1
claves repetidas: 1
```

### Cómo leer el perfil

- **Dimensiones.** Hay diez filas, pero `customerID` tiene nueve valores distintos: una fila sobra si cada fila debería ser un cliente (`unidad-analisis`, `granularidad`).
- **Nulos.** `isna()` detecta un único nulo (gender de C08). No ve las dos cadenas vacías de TotalCharges: por eso la tabla también cuenta `vacias`. Un conteo de nulos bajo no prueba que la columna esté completa (`valores-faltantes`).
- **Tipos.** MonthlyCharges y TotalCharges figuran como `object`: son números escritos como texto (`tipo-fisico-semantico`). Sin convertirlos no se pueden sumar ni promediar.
- **Cardinalidad.** Contract tiene seis valores distintos y debería tener tres; Churn tiene tres y debería tener dos. La cardinalidad alta de una variable categórica suele delatar variantes de escritura (`cardinalidad`).
- **Duplicados.** Hay un duplicado exacto y una clave repetida, que en este caso coinciden (C03).

### Del hallazgo a la pregunta de decisión

| Hallazgo del perfil | Pregunta que debe responderse | Quién puede responderla |
|---|---|---|
| Fila repetida de C03 | ¿Es un registro duplicado por error o dos observaciones legítimas? | Quien conoce la granularidad y la fuente |
| Seis escrituras de Contract | ¿Cuál es el catálogo de valores válidos? | Quien define el estándar del campo |
| `abc` en MonthlyCharges | ¿Es un error de captura o un código con significado? | Responsable de la fuente |
| TotalCharges vacío con tenure 0 | ¿Un cliente recién vinculado puede tener total cero? | Regla de negocio del propietario |
| tenure igual a -3 | ¿Existe una convención que explique ese valor? | Responsable de la fuente |

La columna de la derecha anticipa la segunda mitad de la clase: algunas decisiones son técnicas y las toma quien construye el proceso; otras son reglas de negocio o de significado y deben tener un responsable. Esa frontera es el hilo entre transformación y gobernanza.

### El caso de la IES

Una institución ficticia quiere anticipar la deserción de sus estudiantes. Los datos están repartidos: la oficina de registro guarda matrículas y notas, bienestar guarda atención y apoyos, y la oficina financiera guarda pagos. Cada una escribe el nombre del programa y las fechas a su manera, y el mismo estudiante aparece en varias fuentes. Antes de pensar en un modelo, el equipo necesita unificar formatos, resolver duplicados y acordar quién define qué. Este caso vuelve en las secciones de gobernanza.

**Ejercicio.** Lee el perfil anterior y escribe, para cada columna, una pregunta de decisión. Por ejemplo: «¿Qué valor debe tener TotalCharges cuando tenure es cero y el campo está en blanco?». Marca cuáles responde el analista con una regla ya definida y cuáles requieren una decisión de otra persona.

**Pregunta de repaso:** ¿Un nulo en `gender` y una cadena vacía en `TotalCharges` son el mismo problema? **Respuesta:** no. El primero es un faltante explícito que `isna()` detecta; el segundo es un faltante disfrazado de texto. Se diagnostican con instrumentos distintos y el tratamiento posterior también puede diferir.

===
## 03–04. Procesar datos: transformar, evaluar calidad y gobernar

**Resultado de aprendizaje:** situar la transformación en el flujo de procesamiento y diferenciar tres ejes. Referencia: diapositivas 3 y 4; «Adquisición, gestión y gobernanza de datos», p. 13, 22-26 y 41.

### Gestión, procesamiento y gobernanza

El libro entiende la gestión de datos como el conjunto de prácticas que permite que los datos sean localizables, accesibles, interoperables y reutilizables («Adquisición, gestión y gobernanza de datos», p. 22), y la organiza en tres componentes: almacenamiento, recuperación y procesamiento (p. 23-25). El procesamiento convierte datos crudos en información significativa mediante limpieza, integración y análisis (p. 24). Su Tabla 2 (p. 25) incluye el procesamiento por lotes, con ejemplos como cargas nocturnas y reportes diarios (`batch`), y su Figura 8 (p. 26) muestra el esquema entrada, transformación o procesamiento y salida, con una realimentación que mejora la calidad. La Tabla 1 (p. 13) ubica en la etapa de procesamiento la limpieza, la depuración, la transformación, la integración y la agregación, con herramientas como Pandas y ETL/ELT.

Una advertencia terminológica: el numeral 1.6 del libro se titula «Gestión de Datos» (p. 40), pero su contenido trata la **gobernanza**. En esta guía, **gestión** designa almacenar, recuperar y procesar; **gobernanza** designa el sistema de reglas, responsables y controles.

FLOW: Entrada (datos crudos) | Transformación o procesamiento | Salida (dato utilizable) | Realimentación

### Tres ejes que no deben mezclarse

| Eje | Pregunta que responde | Quién decide | Ejemplo con Telco (ilustrativo) | Dónde se aborda |
|---|---|---|---|---|
| Transformación técnica | ¿Cómo se convierte el dato crudo en un dato utilizable? | Quien construye el proceso, con reglas ya definidas | Convertir TotalCharges a número, quitar espacios, unificar Yes y No, guardar la versión ajustada | Clase 02 |
| Calidad de datos | ¿Es adecuado para el propósito y cómo se mide? | Se define por propósito; se evalúa con dimensiones e indicadores | Cuantificar completitud, consistencia y exactitud con umbrales | Clase 01 a nivel conceptual; Clase 03 en forma sistemática |
| Gobernanza organizacional | ¿Quién decide, con qué reglas y quién responde? | El propietario del dato y la estructura organizacional | Quién autoriza el uso, con qué propósito, cada cuánto se actualiza y quién valida | Clase 02 (estándar, política, procedimiento, roles); Clase 05 en profundidad |

Tres ideas se desprenden de la tabla. Primera: una transformación puede ejecutarse sin gobernanza, pero entonces no queda justificada ni es repetible. Segunda: la gobernanza no corrige datos; define reglas y responsables. Tercera: la calidad no se arregla solo limpiando, porque hay defectos de origen (el sistema deja escribir texto libre) y de significado (nadie definió qué es «cliente activo»). El libro afirma que calidad y gobernanza no son lo mismo y que deben trabajar juntas («Adquisición, gestión y gobernanza de datos», p. 41).

### Un mismo problema, tres preguntas

Tomemos las cadenas vacías de TotalCharges en la tabla de trabajo.

| Mirada | Pregunta | Respuesta posible |
|---|---|---|
| Transformación | ¿Cómo la columna pasa de texto a número sin perder información? | `pd.to_numeric(..., errors="coerce")` tras quitar espacios; la cadena vacía queda como NaN |
| Calidad | ¿Cuántas filas quedan incompletas y eso afecta el propósito? | Dos de diez filas antes de decidir; el impacto se mide en la consulta que use esa columna |
| Gobernanza | ¿Quién define que un total en blanco con tenure cero vale cero? | El propietario del dato aprueba la regla; el administrador la aplica y la documenta |

### Clasifica y justifica

**Ejercicio.** Indica qué eje responde primero a cada situación y por qué.

- Las fechas llegan como `01/02/2023` y como `2023-02-01`.
- No se sabe si el campo «promedio» de la IES usa escala de 0 a 5 o de 0 a 100.
- El 11 % de los registros no tiene programa académico y el informe exige completitud.
- Un analista de otra área pide el archivo con los nombres de los estudiantes.
- Nadie recuerda quién aprobó la regla con la que se eliminaron registros.

**Solución comentada.** La primera es transformación (unificar formato), con un estándar de fecha que debería existir. La segunda es una cuestión de significado y metadatos: la transformación no puede inferirla, la define gobernanza y se documenta. La tercera es calidad: hay que medir completitud frente a un umbral del propósito. La cuarta es gobernanza: política de acceso y uso. La quinta es gobernanza y trazabilidad: sin responsable ni registro, la limpieza no es auditable.

===
## 05–07. ETL y ELT

**Resultado de aprendizaje:** comparar ETL y ELT según dónde y cuándo se transforma. Referencia: diapositivas 5 a 7 y simulación «ETL vs. ELT».

### ETL: extraer, transformar, cargar

El libro define ETL como el proceso que extrae datos de fuentes internas o externas, los transforma (limpia, quita duplicados, corrige inconsistencias y los lleva a un modelo común) y los carga en el destino («Adquisición, gestión y gobernanza de datos», p. 60-62; glosario, p. 95), y lo presenta como el proceso tradicional. También indica que el perfilamiento y la limpieza se hacen antes de cargar (p. 21-22) y que la validación puede aplicarse durante el ETL (p. 58). En esta clase ETL se usa como **patrón de procesamiento**; el almacén de datos, la integración y la federación pertenecen a la Clase 04.

FLOW: Extraer de la fuente | Transformar fuera del destino | Cargar el resultado | Analizar

Un ETL típico es por lotes (`batch`): una carga nocturna toma lo nuevo (`extraccion-incremental`), aplica las reglas y entrega la tabla lista. Lo que se carga es ya el dato ajustado; el crudo se conserva, si se conserva, en el sistema de origen o en una zona de aterrizaje.

### ELT: cargar primero, transformar después

**Ampliación de literatura externa.** El libro «Adquisición, gestión y gobernanza de datos» no define ELT: solo aparece como etiqueta junto a ETL («Adquisición, gestión y gobernanza de datos», p. 13 y 26). La descripción que sigue procede de la literatura de ingeniería de datos, por ejemplo Reis y Housley (2022) y el capítulo sobre integración e interoperabilidad de DAMA International (2017, cap. 8). En ELT los datos se extraen y se cargan casi sin cambios en el destino, y la transformación se ejecuta allí, normalmente con el motor del propio destino (por ejemplo, con SQL). No es una norma ni una versión «mejor» de ETL: es otra decisión de diseño con ventajas y costos.

FLOW: Extraer de la fuente | Cargar el dato crudo | Transformar dentro del destino | Analizar

### ETL y ELT frente a frente

| Aspecto | ETL | ELT (ampliación externa) |
|---|---|---|
| Dónde se transforma | En un proceso intermedio, antes del destino | Dentro del destino, después de cargar |
| Qué llega al destino | Dato ya transformado | Dato crudo y, luego, el transformado |
| Conservación del crudo | Depende de la zona de aterrizaje o del origen | Natural: el crudo queda cargado |
| Cambio de una regla de negocio | Se corrige el proceso y puede requerir volver a extraer | Se reejecuta la transformación sobre el crudo ya cargado |
| Datos sensibles | Los sensibles pueden excluirse o tratarse antes de cargar | El crudo en el destino exige control de acceso estricto |
| Requisito principal | Capacidad del proceso intermedio | Capacidad de cómputo y reglas de acceso del destino |
| Riesgo típico | Reglas ocultas en el código del proceso | Conversiones implícitas del motor que nadie documentó |

Ninguna columna decide por sí sola. La elección depende del volumen, de la capacidad del destino, de si hace falta conservar el crudo para reprocesar o auditar, de la sensibilidad de los datos y de las habilidades del equipo. Para profundizar, Kleppmann (2017) analiza el procesamiento por lotes y la derivación de datos, y Reis y Housley (2022) comparan patrones de ingesta y transformación.

### El mismo resultado, en otro lugar

Para observar la diferencia, se carga la tabla cruda sin cambios (E y L) y la transformación se escribe como SQL dentro del destino (T). El objetivo no es aprender SQL avanzado, sino ver que las reglas siguen siendo las mismas y que cambia el lugar donde viven.

```python
import sqlite3
con = sqlite3.connect(":memory:")
crudo.to_sql("crudo", con, index=False)        # E y L: se carga sin transformar
print(pd.read_sql("SELECT COUNT(*) AS filas FROM crudo", con).to_string(index=False))
print(pd.read_sql("SELECT CAST('abc' AS REAL) AS cast_abc", con).to_string(index=False))
```

```text
 filas
    10
 cast_abc
      0.0
```

La segunda consulta es una advertencia: en SQLite, `CAST('abc' AS REAL)` no falla ni devuelve nulo; devuelve 0.0. Un motor puede convertir en silencio un valor inválido en un número aparentemente correcto. Por eso la transformación declara la regla de forma explícita, aceptando solo textos formados por dígitos y punto.

```sql
CREATE TABLE clientes_elt AS
SELECT DISTINCT
    customerID,
    CASE LOWER(TRIM(gender))
        WHEN 'female' THEN 'Female' WHEN 'f' THEN 'Female'
        WHEN 'male' THEN 'Male' END AS gender,
    CASE LOWER(TRIM(Contract))
        WHEN 'month-to-month' THEN 'Month-to-month'
        WHEN 'month to month' THEN 'Month-to-month'
        WHEN 'one year' THEN 'One year' WHEN 'two year' THEN 'Two year' END AS Contract,
    CASE WHEN tenure < 0 THEN NULL ELSE tenure END AS tenure,
    CASE WHEN TRIM(MonthlyCharges) GLOB '[0-9]*'
          AND TRIM(MonthlyCharges) NOT GLOB '*[^0-9.]*'
         THEN CAST(TRIM(MonthlyCharges) AS REAL) END AS MonthlyCharges,
    CASE WHEN TRIM(TotalCharges) GLOB '[0-9]*'
          AND TRIM(TotalCharges) NOT GLOB '*[^0-9.]*'
         THEN CAST(TRIM(TotalCharges) AS REAL)
         WHEN TRIM(TotalCharges) = '' AND tenure = 0 THEN 0.0 END AS TotalCharges,
    CASE LOWER(TRIM(Churn)) WHEN 'yes' THEN 'Yes' WHEN 'no' THEN 'No' END AS Churn
FROM crudo
ORDER BY customerID;
```

La comprobación de que este resultado coincide con el de la limpieza con Pandas se hace en la sección 13, cuando ya existe la tabla ajustada: el lugar y el lenguaje cambian, no la decisión. Si la regla de negocio se modifica (por ejemplo, otro tratamiento de `tenure` negativo), en ELT basta reejecutar la transformación sobre la tabla `crudo`, que sigue intacta.

### Cuándo conviene cada patrón: tres escenarios

**Ejercicio.** Justifica ETL o ELT, o una combinación, con una razón y un riesgo.

- Una IES recibe cada noche un archivo con identificadores y notas de estudiantes y solo necesita publicar la tabla depurada.
- Un equipo analítico quiere conservar todo lo recibido para reprocesarlo cuando cambien las reglas.
- Una fuente trae documentos de identidad que no deben llegar al destino analítico.

**Solución comentada.** En el primero, ETL es razonable: el resultado esperado es una tabla ya depurada y no hace falta reprocesar. En el segundo, ELT facilita reprocesar porque el crudo queda en el destino; el costo es gobernar su acceso. En el tercero, conviene transformar antes de cargar (excluir o seudonimizar el identificador), es decir, ETL para ese campo, aunque el resto del flujo pueda ser ELT. Los patrones se combinan.

**Pregunta de repaso:** ¿ELT significa que no se transforma? **Respuesta:** no. Significa que la transformación ocurre después de cargar y dentro del destino. Las reglas siguen existiendo y siguen necesitando documentación y responsable.

===
## 08. Limpieza de datos: decidir antes de borrar

**Resultado de aprendizaje:** tratar la limpieza como una decisión justificada. Referencia: diapositiva 8; «Adquisición, gestión y gobernanza de datos», p. 21-22, 44, 57-58, 70 y 93.

### Qué es limpiar

La limpieza de datos (`limpieza-datos`, en inglés Data Cleansing) consiste en corregir o eliminar registros duplicados, incompletos, incoherentes o erróneos para mejorar la calidad del conjunto («Adquisición, gestión y gobernanza de datos», glosario, p. 93). El libro la ubica antes de cargar el dato en el destino (p. 21-22) y la incluye entre las actividades de un procedimiento de datos, donde se corrigen o eliminan registros inconsistentes, incompletos o redundantes (p. 44). Pero ni el libro ni esta guía la reducen a borrar: **limpiar es decidir**. Cada operación cambia la población, la distribución o el significado del dato, y por eso necesita una razón.

FLOW: Diagnosticar | Decidir | Aplicar en una copia | Validar | Registrar

### Principios

- **Conservar el original.** El dato crudo es evidencia. Se trabaja sobre una copia y se conserva el crudo.
- **Decidir con el propósito.** Un faltante en una columna que no se usará no merece el mismo tratamiento que uno en la variable objetivo.
- **No inferir de forma arbitraria.** El libro advierte, a propósito de los datos maestros, contra completar atributos con inferencias arbitrarias y pide reglas con valores justificados («Adquisición, gestión y gobernanza de datos», p. 70, en el contexto de datos maestros; se usa aquí como principio general). El principio sirve aquí: toda corrección necesita una regla.
- **Un faltante, un duplicado o un atípico no se elimina automáticamente** sin entender el contexto.
- **Registrar.** Lo que no queda registrado no se puede explicar ni repetir (sección 11).

### El original no se sobrescribe

En Pandas, asignar un DataFrame a otro nombre no copia nada: ambos nombres apuntan al mismo objeto. La copia se pide de forma explícita.

```python
alias = crudo                       # no es una copia: son el mismo objeto
print("alias es el mismo objeto:", alias is crudo)
trabajo = crudo.copy()              # copia independiente
print("copia es otro objeto:", trabajo is not crudo,
      "| mismos datos:", trabajo.equals(crudo))
trabajo.loc[0, "Churn"] = "Yes"
print("crudo:", crudo.loc[0, "Churn"], "| trabajo:", trabajo.loc[0, "Churn"])
```

```text
alias es el mismo objeto: True
copia es otro objeto: True | mismos datos: True
crudo: No | trabajo: Yes
```

La primera línea muestra el riesgo del alias; las últimas, que modificar la copia no altera `crudo`.

### Opciones frente a un defecto

| Opción | Cuándo es razonable | Riesgo |
|---|---|---|
| Corregir con una regla | La forma correcta es conocida (por ejemplo, `F` es `Female`) | Que la regla sea incorrecta o no esté documentada |
| Convertir en faltante | El valor es inválido y no se puede corregir (`abc`, tenure negativo) | Aumenta el conteo de nulos, aunque sea más honesto |
| Imputar | Hay una regla de negocio o un método justificado (ver sección 09) | Cambia la distribución y la dispersión |
| Excluir la fila | El registro no representa lo que se quiere estudiar, o es una repetición exacta | Cambia la población; puede sesgar (ver Contingencia) |
| Conservar y marcar | Aún no hay evidencia para decidir | Arrastra el problema a los cálculos posteriores |
| Escalar la decisión | Es una regla de significado o de negocio | Más lento, pero deja un responsable |

### Un orden de trabajo defendible

Un orden razonable aplica primero las operaciones que no cambian el número de filas y deja para el final las que sí lo cambian: quitar espacios, unificar categorías, convertir tipos, tratar inválidos y faltantes, y por último eliminar duplicados exactos. Así los duplicados se detectan cuando las variantes de escritura ya fueron unificadas. Este orden es una recomendación didáctica, no una norma; lo importante es declararlo.

### Atípicos y valores extremos

El libro menciona los atípicos como un defecto detectable con comparaciones o métodos estadísticos («Adquisición, gestión y gobernanza de datos», p. 57) que pueden volver inestables los modelos (p. 59). Un valor extremo no es automáticamente un error: en la tabla de trabajo, el cargo mensual más alto (99.65) puede ser un plan legítimo. Sin una referencia (catálogo de planes, rango permitido) no hay evidencia para tocarlo. El tratamiento formal de atípicos con indicadores pertenece a la Clase 03.

**Pregunta de repaso:** ¿Por qué no basta con `dropna()` para «limpiar»? **Respuesta:** porque elimina filas sin preguntar por qué faltan, cambia la población analizada y esconde el defecto de origen. Primero se diagnostica y se decide; borrar es una opción entre varias.

===
## 09. Faltantes, duplicados e inconsistencias

**Resultado de aprendizaje:** reconocer tres familias de defectos y decidir un tratamiento para cada una. Referencia: diapositiva 9; «Adquisición, gestión y gobernanza de datos», p. 41, 57-58, 62, 66 y 70.

### Faltantes

Un faltante es la ausencia de un valor esperado (`valores-faltantes`). El libro lo trata como un defecto de completitud, medible con el porcentaje de faltantes por columna y la proporción de registros incompletos («Adquisición, gestión y gobernanza de datos», p. 57). Antes de tratar un faltante conviene preguntar de qué tipo es.

| Tipo | Ejemplo en la tabla de trabajo | Cómo se ve | Tratamiento posible |
|---|---|---|---|
| Faltante explícito | gender de C08 es `None` | `isna()` lo cuenta | Conservar como faltante o imputar con regla |
| Faltante disfrazado | TotalCharges con `""` o `" "` | `isna()` no lo cuenta | Convertir a nulo tras quitar espacios |
| Valor inválido | `abc` en MonthlyCharges | No convierte a número | Convertir a nulo y registrar |
| Faltante con explicación | TotalCharges vacío con tenure cero | Depende de otra columna | Regla de negocio documentada |

```python
for col in ["MonthlyCharges", "TotalCharges"]:
    num = pd.to_numeric(crudo[col].str.strip(), errors="coerce")
    malos = crudo.loc[num.isna(), ["customerID", col]]
    print(col, "->", len(malos), "valores no convertibles")
    print(malos.map(repr).to_string())
```

```text
MonthlyCharges -> 1 valores no convertibles
  customerID MonthlyCharges
8      'C08'          'abc'
TotalCharges -> 2 valores no convertibles
  customerID TotalCharges
5      'C05'           ''
9      'C09'          ' '
```

Los dos casos de TotalCharges son cadenas sin contenido; el de MonthlyCharges es un texto que no puede ser un importe. Los tres terminarán como NaN después de la conversión, pero no significan lo mismo: lo que se escribe en la bitácora es la causa.

### Un valor imposible y un faltante con explicación

```python
sospechosas = crudo.loc[crudo["tenure"] <= 0, ["customerID", "tenure", "TotalCharges"]]
print(sospechosas.map(repr).to_string())
```

```text
  customerID tenure TotalCharges
7      'C07'     -3      '820.5'
9      'C09'      0          ' '
```

Son dos situaciones distintas. C07 tiene tenure igual a -3: una antigüedad negativa viola una regla semántica (`regla-semantica`) y no existe una interpretación evidente, de modo que se convierte en faltante sin eliminar la fila (el resto de sus datos sigue siendo útil). C09 tiene tenure igual a 0 y TotalCharges en blanco: un cliente que aún no completa un mes puede no haber acumulado cargos, de modo que una regla de negocio puede establecer que ese total vale 0. Esa regla debe ser aprobada y documentada por quien responde por el significado del campo; el analista no debería inventarla. Fuera de ese caso (C05, con tenure 8), el total en blanco no tiene explicación y se deja como faltante.

### Imputar, con cautela

**Ampliación de literatura externa.** La imputación (`imputacion`) es reemplazar un faltante por un valor estimado, por ejemplo la media o la mediana. El libro «Adquisición, gestión y gobernanza de datos» no describe métodos de imputación; solo advierte contra inferencias arbitrarias (p. 70, en el contexto de datos maestros; se usa aquí como principio general). La documentación oficial de Pandas explica `fillna` y el tratamiento de datos faltantes. Veamos qué cambia al imputar la mediana en la columna de cargos mensuales de la tabla sin el duplicado exacto.

```python
base = crudo.drop_duplicates()
monthly = pd.to_numeric(base["MonthlyCharges"], errors="coerce")
print("sin imputar:", monthly.count(), "valores | media",
      round(monthly.mean(), 2), "| desv.", round(monthly.std(), 2))
con_mediana = monthly.fillna(monthly.median())
print("con mediana:", con_mediana.count(), "valores | media",
      round(con_mediana.mean(), 2), "| desv.", round(con_mediana.std(), 2))
print("mediana usada:", round(monthly.median(), 2))
```

```text
sin imputar: 8 valores | media 57.83 | desv. 27.63
con mediana: 9 valores | media 57.56 | desv. 25.86
mediana usada: 55.4
```

La media casi no se mueve (de 57.83 a 57.56), pero la desviación estándar baja de 27.63 a 25.86: el valor imputado fue creado, no observado, y hace que los datos parezcan menos dispersos. Imputar puede ser razonable si hay una regla justificada y se documenta; hacerlo de forma automática oculta incertidumbre. En esta guía la decisión por defecto es conservar el faltante.

### Duplicados

Hay duplicados exactos (todas las columnas iguales) y duplicados por clave (la misma clave con otros valores). No son lo mismo y se tratan distinto (`duplicados`).

```python
print(crudo[crudo.duplicated(subset=["customerID"], keep=False)])
print("exactos:", crudo.duplicated().sum())
```

```text
  customerID gender        Contract  tenure MonthlyCharges TotalCharges Churn
2        C03   Male  month-to-month       2          53.85       108.15   Yes
3        C03   Male  month-to-month       2          53.85       108.15   Yes
exactos: 1
```

En la tabla de trabajo, C03 es un duplicado exacto: repite todos los campos, de modo que la fila sobrante no aporta información y puede eliminarse conservando la primera. Un caso distinto aparece si la repetición trae otro valor.

```python
caso = crudo.copy()
caso.loc[3, "MonthlyCharges"] = "55.00"      # misma clave, otro cargo
print("exactos:", caso.duplicated().sum(),
      "| por clave:", caso.duplicated(subset=["customerID"]).sum())
print(caso.loc[caso["customerID"] == "C03", ["customerID", "tenure", "MonthlyCharges"]])
```

```text
exactos: 0 | por clave: 1
  customerID  tenure MonthlyCharges
2        C03       2          53.85
3        C03       2          55.00
```

Aquí `duplicated()` no detecta nada (cero duplicados exactos) y la clave sí está repetida. No hay forma de saber cuál cargo es correcto sin información adicional: una fecha de actualización, una versión, una fuente autorizada. Eliminar por orden de aparición sería una política arbitraria. La solución es una regla de precedencia aprobada por el responsable del dato. Lección: eliminar solo el duplicado exacto es una decisión segura; resolver conflictos de clave es una decisión de gobernanza.

### Inconsistencias

Una inconsistencia es un dato que contradice una regla o a otro dato. Hay inconsistencias de **forma** (`male `, `Male`, `F`: tres escrituras del mismo significado), de **dominio** (un valor que no pertenece al catálogo, como `Mensual` entre tipos de contrato) y de **relación entre campos** (tenure cero con un total acumulado distinto de cero). Las primeras se corrigen con un catálogo de equivalencias; las demás exigen una regla.

```python
for col in ["gender", "Contract", "Churn"]:
    print(crudo[col].map(repr).value_counts().sort_index().to_string())
```

```text
gender
'F'         1
'Female'    2
'Male'      4
'female'    1
'male '     1
None        1
Contract
'Month-to-month '    1
'Month-to-month'     2
'One year'           2
'Two year'           2
'month to month'     1
'month-to-month'     2
Churn
'No'     5
'Yes'    4
'no'     1
```

Los números cuadran con el perfil: gender tiene cinco escrituras distintas y un `None`; Contract, seis; Churn, tres. Cada cual debería reducirse a un catálogo: dos, tres y dos categorías.

**Ejercicio.** Para cada defecto de la tabla de trabajo, escribe si prefieres corregir, convertir en faltante, imputar, excluir o conservar y marcar, y qué evidencia necesitarías. Compara con un compañero: ¿en cuáles coinciden? Las diferencias suelen indicar que falta una regla o un responsable.

**Pregunta de repaso:** ¿Puede eliminarse la fila de C07 porque su tenure es negativo? **Respuesta:** no sin entender el contexto. Esa fila tiene otros campos útiles; borrarla cambia la población. La opción más conservadora es convertir el valor inválido en faltante y registrarlo.

===
## 10. Tipos, formatos y categorías: estandarización mínima

**Resultado de aprendizaje:** aplicar estandarización mínima sobre una copia. Referencia: diapositiva 10; «Adquisición, gestión y gobernanza de datos», p. 43, 58-59, 66-67 y 94.

### Qué significa estandarizar aquí

En esta clase, **estandarización** (`estandarizacion-datos`) significa fijar reglas y formatos comunes para que el dato se interprete de manera uniforme: formato de fechas, unidades, nomenclatura de columnas y codificación de categorías («Adquisición, gestión y gobernanza de datos», p. 59 y glosario, p. 94). No significa la puntuación z (restar la media y dividir por la desviación estándar), que en aprendizaje automático también se llama «estandarizar». Y no hay que confundirla con la **normalización**, un término con varios sentidos en el libro (relacional, de valores y escalado numérico, p. 27-28, 58-59 y 95). La validación, la normalización y la estandarización como técnicas formales con indicadores se estudian en la Clase 03; aquí se trata solo el mínimo.

| Operación mínima | Pandas | Precaución |
|---|---|---|
| Quitar espacios en los extremos | `str.strip()` | No corrige variantes internas como `month to month` |
| Unificar mayúsculas y equivalencias | `str.lower()` y `map` con un catálogo | `map` deja nulo lo que no conoce: revisar |
| Convertir texto a número | `pd.to_numeric(..., errors="coerce")` | El inválido pasa a NaN: cuantificarlo |
| Convertir texto a fecha | `pd.to_datetime(..., format=...)` | Declarar el formato; evitar ambigüedad día-mes |
| Corregir el tipo entero con faltantes | `astype("Int64")` | El tipo `int64` clásico no admite nulos |
| Unificar nomenclatura de columnas | Renombrar a un estilo único | Mantener el diccionario de datos |

### Catálogo de equivalencias en acción

La estandarización se apoya en un **catálogo**: una lista explícita de valores válidos y sus variantes. Es un ejemplo de estándar de datos (sección 19-20). El código quita espacios, aplica el catálogo y cuenta cuántos valores no tienen equivalencia, para que una variante nueva no pase inadvertida.

```python
registro = []                                  # bitácora: una entrada por regla aplicada
def anotar(columna, regla, filas):
    registro.append({"columna": columna, "regla": regla, "filas": int(filas)})

df = crudo.copy()                              # el original no se modifica
texto = ["gender", "Contract", "MonthlyCharges", "TotalCharges", "Churn"]
for col in texto:
    antes = df[col]
    df[col] = antes.str.strip()                # espacios en los extremos
    anotar(col, "strip", (antes.notna() & (antes != df[col])).sum())

catalogo = {
    "gender": {"female": "Female", "f": "Female", "male": "Male"},
    "Contract": {"month-to-month": "Month-to-month", "month to month": "Month-to-month",
                 "one year": "One year", "two year": "Two year"},
    "Churn": {"yes": "Yes", "no": "No"},
}
for col, mapa in catalogo.items():
    antes = df[col]
    nuevo = antes.str.lower().map(mapa)
    sin_regla = nuevo.isna() & antes.notna()    # valores que el catalogo no conoce
    print(col, "| sin equivalencia:", int(sin_regla.sum()))
    anotar(col, "catalogo", (antes.notna() & (antes != nuevo)).sum())
    df[col] = nuevo
for col in catalogo:
    print(df[col].value_counts(dropna=False).to_string())
```

```text
gender | sin equivalencia: 0
Contract | sin equivalencia: 0
Churn | sin equivalencia: 0
gender
Male      5
Female    4
NaN       1
Contract
Month-to-month    6
One year          2
Two year          2
Churn
No     6
Yes    4
```

Observa tres detalles. Primero, `sin equivalencia` es cero: el catálogo cubre todas las variantes presentes. Segundo, gender conserva un faltante (`NaN`): no se inventó un valor. Tercero, el conteo de Contract pasa de seis escrituras a tres, y Month-to-month reúne seis filas, entre ellas la fila duplicada de C03.

### Tipos

Convertir de texto a número habilita las sumas y los promedios. Con `errors="coerce"` el inválido se vuelve NaN y no interrumpe el proceso, pero tampoco avisa: por eso se cuantifica antes (sección 09) y se registra después.

```python
for col in ["MonthlyCharges", "TotalCharges"]:
    antes = df[col]
    df[col] = pd.to_numeric(antes, errors="coerce")
    anotar(col, "a numerico (invalido a NaN)", (antes.notna() & df[col].isna()).sum())
df["tenure"] = df["tenure"].astype("Int64")     # entero que admite faltantes
print(df.dtypes.to_string())
```

```text
customerID         object
gender             object
Contract           object
tenure              Int64
MonthlyCharges    float64
TotalCharges      float64
Churn              object
```

`tenure` pasa a `Int64`, un entero que admite valores nulos: el tipo `int64` clásico no puede representar el faltante que se creará al tratar el valor negativo.

### Fechas y nomenclatura (caso de la IES)

El libro ilustra que fechas escritas de varias maneras se unifican al formato ISO 8601 (AAAA-MM-DD) («Adquisición, gestión y gobernanza de datos», p. 59, 67 y glosario p. 94). Para la IES ficticia, dos oficinas registran la fecha de ingreso de forma distinta y el programa con variantes.

```python
ies = pd.DataFrame({
    "id_estudiante": ["E01", "E02", "E03", "E04", "E04"],
    "programa": ["Ingenieria", "ingenieria ", "Derecho", "DERECHO", "DERECHO"],
    "fecha_ingreso": ["2023-02-01", "01/02/2023", "2022-08-15", "15/08/2022",
                      "15/08/2022"],
    "estado": ["Activo", "Activo", "Retirado", "retirado", "retirado"],
})
iso = pd.to_datetime(ies["fecha_ingreso"], format="%Y-%m-%d", errors="coerce")
dmy = pd.to_datetime(ies["fecha_ingreso"], format="%d/%m/%Y", errors="coerce")
ies["fecha_ingreso"] = iso.fillna(dmy).dt.strftime("%Y-%m-%d")
ies["programa"] = ies["programa"].str.strip().str.title()
ies["estado"] = ies["estado"].str.strip().str.capitalize()
print(ies.drop_duplicates())
```

```text
  id_estudiante    programa fecha_ingreso    estado
0           E01  Ingenieria    2023-02-01    Activo
1           E02  Ingenieria    2023-02-01    Activo
2           E03     Derecho    2022-08-15  Retirado
3           E04     Derecho    2022-08-15  Retirado
```

La conversión usa dos formatos declarados y los combina. Una cadena como `01/02/2023` es ambigua: puede ser el 1 de febrero o el 2 de enero. El estándar de datos debe fijar cuál de las dos es la convención de origen; el código no puede adivinarlo. La fila repetida de E04 desaparece al final, cuando ya se unificaron las variantes: de ahí la ventaja del orden de trabajo. En términos de datos ordenados (Wickham, 2014), cada variable queda en una columna y cada observación en una fila, que es el estado de partida que esperan las consultas.

**Ejercicio.** Escribe el catálogo de valores válidos de la columna `estado` de la IES (Activo, Retirado y otros que consideres) y decide qué hacer con un valor que el catálogo no conoce. ¿Quién debería aprobar el catálogo?

**Pregunta de repaso:** ¿Por qué se revisan los valores sin equivalencia después de aplicar `map`? **Respuesta:** porque `map` convierte en nulo todo lo que no está en el catálogo, y eso puede borrar información sin avisar. Contar esos casos convierte un error silencioso en un hallazgo.

===
## 11. Registro de transformaciones e impacto

**Resultado de aprendizaje:** justificar qué cambió, por qué y con qué impacto. Referencia: diapositiva 11; «Adquisición, gestión y gobernanza de datos», p. 44, 66-67.

### Por qué registrar

El libro señala que las reglas de negocio aplicadas durante la transformación deben documentarse y versionarse para poder rastrearse, porque afectan la precisión, la integridad y la consistencia («Adquisición, gestión y gobernanza de datos», p. 66-67). Un registro de transformaciones (`registro-transformaciones`) convierte la limpieza en algo explicable y repetible; es la forma operativa de la trazabilidad (`trazabilidad`) y alimenta el linaje (`linaje`) del dato ajustado.

### Qué contiene una entrada

| Campo | Pregunta que responde | Ejemplo |
|---|---|---|
| Columna | ¿Dónde se aplicó? | TotalCharges |
| Problema | ¿Qué se observó? | Dos valores vacíos |
| Regla | ¿Qué se hizo? | Convertir a NaN; con tenure 0, asignar 0 |
| Filas afectadas | ¿Cuántas? | 2 y 1 |
| Justificación | ¿Por qué? | Cliente sin mes completo no acumula cargos |
| Impacto | ¿Qué cambia en los resultados? | Total 0.0 en lugar de faltante |
| Responsable | ¿Quién aprobó la regla? | Data Owner (si es regla de negocio) |

### Ejecución: un proceso con bitácora

Las reglas de las secciones 09 y 10 se aplicaron una a una sobre la copia `df` y cada una dejó una entrada en `registro`. Ahora se completan, también paso a paso, los tratamientos pendientes. No se empaqueta todo en una función reutilizable: cada regla pertenece a este conjunto sintético y, con otros datos, tendrías que decidirla y justificarla de nuevo.

```python
negativo = (df["tenure"] < 0).fillna(False)
df.loc[negativo, "tenure"] = pd.NA               # invalido: no se borra la fila
anotar("tenure", "negativo a NaN", negativo.sum())
regla = (df["TotalCharges"].isna() & (df["tenure"] == 0)).fillna(False)
df.loc[regla, "TotalCharges"] = 0.0              # regla de negocio documentada
anotar("TotalCharges", "vacio con tenure 0 a 0", regla.sum())
repetidas = df.duplicated()
anotar("(fila)", "duplicado exacto eliminado", repetidas.sum())
df = df.drop_duplicates().reset_index(drop=True) # solo el duplicado exacto
print("tenure negativo:", int(negativo.sum()), "| total=0 por regla:", int(regla.sum()),
      "| duplicado exacto:", int(repetidas.sum()))
print(df.shape, "| faltantes por columna:")
print(df.isna().sum().to_string())
```

```text
tenure negativo: 1 | total=0 por regla: 1 | duplicado exacto: 1
(9, 7) | faltantes por columna:
customerID        0
gender            1
Contract          0
tenure            1
MonthlyCharges    1
TotalCharges      1
Churn             0
```

Con los tratamientos aplicados, la copia `df` pasa a ser la tabla ajustada y el registro se convierte en la bitácora.

```python
ajustado = df.copy()
bitacora = pd.DataFrame(registro)
print(bitacora.to_string())
print("filas:", len(crudo), "->", len(ajustado))
print("crudo intacto:", crudo.shape, crudo["Churn"].tolist().count("no"))
```

```text
           columna                        regla  filas
0           gender                        strip      1
1         Contract                        strip      1
2   MonthlyCharges                        strip      1
3     TotalCharges                        strip      1
4            Churn                        strip      0
5           gender                     catalogo      3
6         Contract                     catalogo      3
7            Churn                     catalogo      1
8   MonthlyCharges  a numerico (invalido a NaN)      1
9     TotalCharges  a numerico (invalido a NaN)      2
10          tenure               negativo a NaN      1
11    TotalCharges       vacio con tenure 0 a 0      1
12          (fila)   duplicado exacto eliminado      1
filas: 10 -> 9
crudo intacto: (10, 7) 1
```

La bitácora cuenta filas afectadas **antes** de eliminar el duplicado, por eso `catalogo` suma tres en Contract (la fila repetida de C03 cuenta dos veces). Las variantes de `strip` son una por columna; `Churn` tiene cero, pero el cero también es información: se revisó y no había espacios. El crudo sigue intacto, porque todo se hizo sobre una copia.

```python
print(ajustado.to_string())
```

```text
  customerID  gender        Contract  tenure  MonthlyCharges  TotalCharges Churn
0        C01  Female  Month-to-month       1           29.85         29.85    No
1        C02    Male        One year      34           56.95       1889.50    No
2        C03    Male  Month-to-month       2           53.85        108.15   Yes
3        C04  Female        Two year      45           42.30       1840.75    No
4        C05  Female  Month-to-month       8           70.70           NaN   Yes
5        C06  Female        One year      22           89.10       1949.40    No
6        C07    Male        Two year    <NA>           99.65        820.50    No
7        C08     NaN  Month-to-month      10             NaN        301.90   Yes
8        C09    Male  Month-to-month       0           20.25          0.00    No
```

### Impacto: antes y después

El impacto se mide con las mismas métricas antes y después, cuidando que el denominador sea explícito.

```python
si_antes = (crudo["Churn"].str.strip().str.lower() == "yes")
cargo_antes = pd.to_numeric(crudo["MonthlyCharges"], errors="coerce")
antes = pd.Series({
    "filas": len(crudo),
    "ids distintos": crudo["customerID"].nunique(),
    "etiquetas gender": crudo["gender"].nunique(),
    "etiquetas Contract": crudo["Contract"].nunique(),
    "etiquetas Churn": crudo["Churn"].nunique(),
    "celdas nulas": int(crudo.isna().sum().sum()),
    "Churn Yes (%)": round(si_antes.mean() * 100, 1),
    "MonthlyCharges: media": round(cargo_antes.mean(), 2),
    "MonthlyCharges: validos": int(cargo_antes.count()),
}, dtype=object)
despues = pd.Series({
    "filas": len(ajustado),
    "ids distintos": ajustado["customerID"].nunique(),
    "etiquetas gender": ajustado["gender"].nunique(),
    "etiquetas Contract": ajustado["Contract"].nunique(),
    "etiquetas Churn": ajustado["Churn"].nunique(),
    "celdas nulas": int(ajustado.isna().sum().sum()),
    "Churn Yes (%)": round((ajustado["Churn"] == "Yes").mean() * 100, 1),
    "MonthlyCharges: media": round(ajustado["MonthlyCharges"].mean(), 2),
    "MonthlyCharges: validos": int(ajustado["MonthlyCharges"].count()),
}, dtype=object)
comparacion = pd.DataFrame({"antes": antes, "despues": despues})
print(comparacion)
```

```text
                         antes despues
filas                       10       9
ids distintos                9       9
etiquetas gender             5       2
etiquetas Contract           6       3
etiquetas Churn              3       2
celdas nulas                 1       4
Churn Yes (%)             40.0    33.3
MonthlyCharges: media    57.39   57.83
MonthlyCharges: validos      9       8
```

- **Filas e identificadores.** Pasamos de 10 filas a 9, igual al número de clientes distintos: ahora una fila equivale a un cliente.
- **Etiquetas.** Las escrituras de gender bajan de 5 a 2, las de Contract de 6 a 3 y las de Churn de 3 a 2: las agrupaciones ya no se fragmentan.
- **Celdas nulas.** Suben de 1 a 4. No es un deterioro: los faltantes disfrazados (cadena vacía, `abc`, antigüedad negativa) ahora son visibles. Una limpieza honesta puede aumentar el conteo de nulos.
- **Abandono.** La proporción de Yes baja de 40.0 % a 33.3 %. Se debe a que el duplicado de C03 inflaba tanto el numerador (4 a 3) como el denominador (10 a 9). La cifra anterior contaba filas; la actual cuenta clientes.
- **Cargo mensual.** La media sube de 57.39 a 57.83. Antes incluía dos veces el cargo de C03 y nueve valores; después usa ocho valores válidos.

**Versionado.** Si guardas la tabla ajustada en un archivo (por ejemplo, `clientes_ajustado_v1.csv`), conserva junto a ella la bitácora y el código; así cualquiera puede reconstruir el camino desde el crudo.

**Pregunta de repaso:** ¿Por qué aumentan los nulos si limpiamos? **Respuesta:** porque se convirtieron en nulos explícitos valores que antes parecían texto válido. El dato no empeoró; el diagnóstico se volvió más honesto.

===
## 13. Laboratorio: del dato crudo al dato ajustado

**Resultado de aprendizaje:** ejecutar el proceso completo de forma reproducible. Referencia: diapositiva 13, simulación «Laboratorio de transformación» y notebook `transformacion_consultas_colab.ipynb`.

### Ruta del laboratorio

FLOW: Crudo | Perfil | Copia de trabajo | Pasos con medición | Validación | Ajustado

El notebook del laboratorio usa la misma tabla sintética y muestra la limpieza paso a paso solo sobre ella. Permite cargar manualmente el CSV real de Telco (sin credenciales de Kaggle), pero con ese archivo solo carga y perfila: las decisiones de limpieza, estandarización y consultas son tuyas y se trabajan en ejercicios abiertos. No resuelve la Actividad 1.1 ni incluye una función de limpieza reutilizable sobre el archivo real. La simulación de la clase aplica operaciones de limpieza una a una sobre una copia y muestra el registro de cambios y el efecto sobre una tasa y un promedio con datos ficticios; no sustituye el trabajo con el CSV real.

### Medir después de cada paso

Cada paso se mide con las mismas métricas para ver qué cambió y en qué momento. Las columnas son: filas, celdas nulas, etiquetas distintas en gender, Contract y Churn, y columnas numéricas.

```python
lab = crudo.copy()
filas = []
def medir(paso, d):
    cat = sum(d[c].nunique() for c in ["gender", "Contract", "Churn"])
    num = sum(pd.api.types.is_numeric_dtype(d[c]) for c in d.columns)
    filas.append({"paso": paso, "filas": len(d), "nulos": int(d.isna().sum().sum()),
                  "etiquetas": cat, "cols_numericas": num})
medir("0 crudo", lab)
for c in ["gender", "Contract", "MonthlyCharges", "TotalCharges", "Churn"]:
    lab[c] = lab[c].str.strip()
medir("1 strip", lab)
lab["gender"] = lab["gender"].str.lower().map(
    {"female": "Female", "f": "Female", "male": "Male"})
lab["Contract"] = lab["Contract"].str.lower().map(
    {"month-to-month": "Month-to-month", "month to month": "Month-to-month",
     "one year": "One year", "two year": "Two year"})
lab["Churn"] = lab["Churn"].str.lower().map({"yes": "Yes", "no": "No"})
medir("2 categorias", lab)
for c in ["MonthlyCharges", "TotalCharges"]:
    lab[c] = pd.to_numeric(lab[c], errors="coerce")
medir("3 tipos numericos", lab)
lab["tenure"] = lab["tenure"].astype("Int64")
lab.loc[(lab["tenure"] < 0).fillna(False), "tenure"] = pd.NA
medir("4 tenure negativo", lab)
vacio_nuevo = (lab["TotalCharges"].isna() & (lab["tenure"] == 0)).fillna(False)
lab.loc[vacio_nuevo, "TotalCharges"] = 0.0
medir("5 regla tenure 0", lab)
lab = lab.drop_duplicates().reset_index(drop=True)
medir("6 sin duplicado", lab)
print(pd.DataFrame(filas).to_string(index=False))
```

```text
             paso  filas  nulos  etiquetas  cols_numericas
          0 crudo     10      1         14               1
          1 strip     10      1         13               1
     2 categorias     10      1          7               1
3 tipos numericos     10      4          7               3
4 tenure negativo     10      5          7               3
 5 regla tenure 0     10      4          7               3
  6 sin duplicado      9      4          7               3
```

Interpretación paso a paso:

- **1, strip.** Las etiquetas bajan de 14 a 13: `Month-to-month ` y `Month-to-month` eran la misma categoría con un espacio.
- **2, categorías.** Bajan a 7 (2, 3 y 2). Los nulos no cambian: unificar variantes no crea ni elimina datos faltantes.
- **3, tipos numéricos.** Las columnas numéricas pasan de 1 a 3 y los nulos de 1 a 4: aparecen los faltantes que estaban disfrazados.
- **4, tenure negativo.** Se crea otro nulo (5 en total) sin eliminar la fila.
- **5, regla de tenure 0.** El total de C09 pasa de faltante a 0.0 y los nulos bajan a 4.
- **6, duplicado exacto.** Es el único paso que reduce las filas, y se hace al final.

### Comprobación: el ELT de la sección 07 produce lo mismo

La tabla `clientes_elt` se creó en la sección 07 con SQL dentro de SQLite. Ahora que existe `ajustado`, se compara con él (nueve filas, mismos valores y mismos faltantes).

```python
elt = pd.read_sql("SELECT * FROM clientes_elt", con)
txt = ["customerID", "gender", "Contract", "Churn"]
num = ["tenure", "MonthlyCharges", "TotalCharges"]
igual_txt = elt[txt].fillna("NA").equals(ajustado[txt].fillna("NA"))
igual_num = np.allclose(elt[num].astype(float).fillna(-1),
                        ajustado[num].astype(float).fillna(-1))
print("filas ELT:", len(elt), "| texto igual:", igual_txt,
      "| numeros iguales:", igual_num)
```

```text
filas ELT: 9 | texto igual: True | numeros iguales: True
```

### Validación

Después de transformar se comprueba que el resultado cumple lo que se declaró. Las comprobaciones con `assert` detienen el notebook si algo falla; es la forma más simple de convertir una decisión en una verificación automática.

```python
assert crudo.shape == (10, 7), "el crudo cambio"
assert ajustado["customerID"].is_unique
assert set(ajustado["Contract"]) == {"Month-to-month", "One year", "Two year"}
assert set(ajustado["Churn"]) == {"Yes", "No"}
assert ajustado["MonthlyCharges"].dropna().ge(0).all()
assert (ajustado["tenure"].dropna() >= 0).all()
assert ajustado.loc[ajustado["tenure"] == 0, "TotalCharges"].eq(0).all()
print("validaciones superadas:", 7)
```

```text
validaciones superadas: 7
```

Las validaciones de esta sección son mínimas y específicas de este ejemplo. La definición sistemática de reglas con indicadores y umbrales es materia de la Clase 03.

**Ejercicio.** En el notebook, agrega una regla de validación nueva (por ejemplo, que TotalCharges no sea menor que MonthlyCharges cuando tenure sea mayor que 1) y comprueba si el ajustado la cumple. Decide qué harías si no la cumple: ¿corregir, marcar o escalar?

**Pregunta de repaso:** ¿Qué prueba `assert crudo.shape == (10, 7)`? **Respuesta:** que el original conserva sus dimensiones; es una comprobación de que se trabajó sobre una copia. No prueba que los valores del crudo sean idénticos, para eso existe `equals`.

===
## 14–16. Consultas y análisis descriptivo

**Resultado de aprendizaje:** formular consultas correctas e interpretarlas con numerador y denominador. Referencia: diapositivas 14 a 16 y simulación «Consultas»; «Adquisición, gestión y gobernanza de datos», p. 24, 33-34, 37, 65-66 y 94-96; Ruta S1, p. 3 y 5-6.

### Una consulta es una pregunta precisa

Una consulta descriptiva (`consulta-descriptiva`) recupera y resume datos para responder una pregunta concreta. El libro describe la consulta como el método de recuperación más directo, con SQL para seleccionar, filtrar y agrupar, y muestra un ejemplo con Pandas sobre clientes ficticios («Adquisición, gestión y gobernanza de datos», p. 33-34 y 37). Toda consulta se descompone en cuatro decisiones.

| Parte | Pregunta | SQL | Pandas |
|---|---|---|---|
| Medida | ¿Qué se calcula? | `COUNT`, `SUM`, `AVG` | `size`, `count`, `sum`, `mean` |
| Filtro | ¿Sobre qué filas? | `WHERE` | Máscara booleana o `loc` |
| Agrupación | ¿Comparada por qué? | `GROUP BY` | `groupby` |
| Orden | ¿Cómo se presenta? | `ORDER BY` | `sort_values` |

A la tabla se suma una quinta decisión que suele olvidarse: el **denominador**. Una cifra sin su base («el 33 %») no se puede interpretar. La documentación oficial de Pandas incluye una guía de equivalencias con SQL que conviene tener a mano.

La agregación (sumar, promediar, contar por grupos) se usa aquí solo de forma descriptiva. El libro advierte que agrupar poblaciones o períodos distintos puede producir sesgo y que se necesitan criterios de agrupación y trazabilidad («Adquisición, gestión y gobernanza de datos», p. 65-66); su papel como técnica de integración se estudia en la Clase 04.

### Preparación

Las consultas se ejecutan sobre la tabla ajustada, cargada en una base SQLite en memoria para poder escribir cada una en SQL y en Pandas y comprobar que dan lo mismo.

```python
con.execute("DROP TABLE IF EXISTS clientes")
ajustado.astype({"tenure": "float"}).to_sql("clientes", con, index=False)
print(pd.read_sql("SELECT COUNT(*) AS filas FROM clientes", con).to_string(index=False))
```

```text
 filas
     9
```

### Seis consultas de ejemplo

Los ejemplos son **ejemplos de sintaxis e interpretación** sobre datos sintéticos; no son las consultas de la actividad y no deben copiarse. La Actividad 1.1 exige que formules consultas propias, con preguntas que decidas tú sobre tu conjunto. Cada ejemplo se acompaña de su interpretación; tras cada bloque SQL o Pandas se copia su salida real, y las dos salidas pueden diferir en el formato (por ejemplo, el índice) aunque las cifras coincidan.

### Consulta 1. Tasa global de abandono

```sql
SELECT COUNT(*) AS clientes,
       SUM(CASE WHEN Churn = 'Yes' THEN 1 ELSE 0 END) AS churn_si,
       ROUND(100.0 * SUM(CASE WHEN Churn = 'Yes' THEN 1 ELSE 0 END) / COUNT(*), 1)
           AS tasa_pct
FROM clientes;
```

```text
 clientes  churn_si  tasa_pct
        9         3      33.3
```

```python
es_si = ajustado["Churn"].eq("Yes")
print(es_si.sum(), "de", len(ajustado), "->", round(es_si.mean() * 100, 1), "%")
```

```text
3 de 9 -> 33.3 %
```

**Interpretación.** Tres de nueve clientes únicos tienen Churn igual a Yes (33.3 %). El denominador son clientes, no filas, porque el duplicado ya se eliminó; en la tabla cruda la cifra habría sido 4 de 10 (40 %). Con nueve observaciones sintéticas, el porcentaje describe la muestra y no una población.

### Consulta 2. Abandono por tipo de contrato

```sql
SELECT Contract,
       COUNT(*) AS clientes,
       SUM(CASE WHEN Churn = 'Yes' THEN 1 ELSE 0 END) AS churn_si,
       ROUND(100.0 * SUM(CASE WHEN Churn = 'Yes' THEN 1 ELSE 0 END) / COUNT(*), 1)
           AS tasa_pct
FROM clientes
GROUP BY Contract
ORDER BY Contract;
```

```text
      Contract  clientes  churn_si  tasa_pct
Month-to-month         5         3      60.0
      One year         2         0       0.0
      Two year         2         0       0.0
```

```python
q2 = ajustado.groupby("Contract").agg(
    clientes=("customerID", "size"),
    churn_si=("Churn", lambda s: (s == "Yes").sum()),
)
q2["tasa_pct"] = (q2["churn_si"] / q2["clientes"] * 100).round(1)
print(q2)
```

```text
                clientes  churn_si  tasa_pct
Contract                                    
Month-to-month         5         3      60.0
One year               2         0       0.0
Two year               2         0       0.0
```

**Interpretación.** Los tres abandonos están en contratos mes a mes: 3 de 5 (60 %); los de uno y dos años tienen 0 de 2. Es una asociación en una muestra pequeña: un 0 % con solo dos clientes no demuestra riesgo nulo, y la asociación no prueba que el contrato cause la salida. La consulta conviene presentarla siempre con la columna de clientes.

### Consulta 3. Cargo mensual promedio por abandono

```sql
SELECT Churn,
       COUNT(*) AS clientes,
       COUNT(MonthlyCharges) AS cargos_validos,
       ROUND(AVG(MonthlyCharges), 2) AS media_cargo
FROM clientes
GROUP BY Churn;
```

```text
Churn  clientes  cargos_validos  media_cargo
   No         6               6        56.35
  Yes         3               2        62.28
```

```python
q3 = ajustado.groupby("Churn").agg(
    clientes=("customerID", "size"),
    cargos_validos=("MonthlyCharges", "count"),
    media_cargo=("MonthlyCharges", "mean"),
).round(2)
print(q3)
```

```text
       clientes  cargos_validos  media_cargo
Churn                                       
No            6               6        56.35
Yes           3               2        62.28
```

**Interpretación.** Entre quienes abandonaron, el cargo promedio es 62.28; entre quienes no, 56.35. Pero el promedio de los que abandonaron usa solo dos de tres cargos válidos, porque C08 tiene `abc`. Por eso la consulta incluye `cargos_validos`: sin esa columna el lector supondría tres. SQL muestra 62.28 por el redondeo a dos decimales de 62.275. Una diferencia así, con dos observaciones, no es concluyente.

### Consulta 4. Segmentación por antigüedad

```sql
SELECT CASE WHEN tenure IS NULL THEN 'sin dato'
            WHEN tenure < 12 THEN '0-11'
            WHEN tenure < 36 THEN '12-35'
            ELSE '36+' END AS tramo,
       COUNT(*) AS clientes,
       SUM(CASE WHEN Churn = 'Yes' THEN 1 ELSE 0 END) AS churn_si
FROM clientes
GROUP BY tramo
ORDER BY tramo;
```

```text
   tramo  clientes  churn_si
    0-11         5         3
   12-35         2         0
     36+         1         0
sin dato         1         0
```

```python
tramo = pd.cut(ajustado["tenure"].astype(float), [-0.5, 11, 35, float("inf")],
               labels=["0-11", "12-35", "36+"])
tramo = tramo.cat.add_categories("sin dato").fillna("sin dato")
q4 = ajustado.assign(tramo=tramo).groupby("tramo", observed=True).agg(
    clientes=("customerID", "size"),
    churn_si=("Churn", lambda s: (s == "Yes").sum()),
)
print(q4)
```

```text
          clientes  churn_si
tramo                       
0-11             5         3
12-35            2         0
36+              1         0
sin dato         1         0
```

**Interpretación.** La segmentación (`segmentacion`) compara grupos definidos por un criterio, aquí tramos de antigüedad en meses. Tres de los cinco clientes con menos de 12 meses abandonaron; ninguno de los demás. La fila `sin dato` es C07, cuya antigüedad negativa se convirtió en faltante: en lugar de desaparecer, queda visible como un grupo aparte. Los tramos son decisiones del analista y deben declararse: cambiar los cortes cambia la lectura. Otras partes de la clase (por ejemplo, una ampliación) usan los cortes 0–12 y 13 o más: no son comparables entre sí.

### Consulta 5. Filtro compuesto con una referencia

```sql
SELECT customerID, Contract, MonthlyCharges, Churn
FROM clientes
WHERE Contract = 'Month-to-month'
  AND MonthlyCharges > (SELECT AVG(MonthlyCharges) FROM clientes)
ORDER BY MonthlyCharges DESC;
```

```text
customerID       Contract  MonthlyCharges Churn
       C05 Month-to-month            70.7   Yes
```

```python
promedio = ajustado["MonthlyCharges"].mean()
q5 = ajustado[(ajustado["Contract"] == "Month-to-month")
              & (ajustado["MonthlyCharges"] > promedio)]
print(round(promedio, 2))
print(q5[["customerID", "Contract", "MonthlyCharges", "Churn"]].to_string(index=False))
```

```text
57.83
customerID       Contract  MonthlyCharges Churn
       C05 Month-to-month            70.7   Yes
```

**Interpretación.** El único cliente con contrato mes a mes y cargo mensual superior al promedio (57.83) es C05, con 70.70, y abandonó. La subconsulta reutiliza el promedio calculado sobre los ocho cargos válidos; si el promedio se obtuviera sobre un dato sin limpiar, el umbral sería otro.

### Consulta 6. Resumen de cargos por contrato

```sql
SELECT Contract,
       COUNT(MonthlyCharges) AS cargos_validos,
       ROUND(SUM(MonthlyCharges), 2) AS suma_mensual,
       ROUND(AVG(MonthlyCharges), 2) AS media
FROM clientes
GROUP BY Contract
ORDER BY Contract;
```

```text
      Contract  cargos_validos  suma_mensual  media
Month-to-month               4        174.65  43.66
      One year               2        146.05  73.03
      Two year               2        141.95  70.97
```

```python
q6 = ajustado.groupby("Contract")["MonthlyCharges"].agg(["count", "sum", "mean"])
print(q6.round(2))
```

```text
                count     sum   mean
Contract                            
Month-to-month      4  174.65  43.66
One year            2  146.05  73.03
Two year            2  141.95  70.97
```

**Interpretación.** El grupo mes a mes tiene cuatro cargos válidos de cinco clientes (falta el de C08), así que su suma (174.65) está subestimada si se la quiere leer como ingreso del grupo. La media (43.66) es más comparable, pero también depende de esos cuatro valores. Una suma de cargos mensuales tampoco es ingreso real: no considera períodos ni descuentos.

### Cómo escribir una interpretación

Una interpretación completa tiene cuatro partes: la afirmación con su cifra, el numerador y el denominador, la limitación y, si procede, una pregunta pendiente. Por ejemplo: «Tres de cinco clientes mes a mes abandonaron (60 %); la muestra es de nueve clientes sintéticos, de modo que el resultado no se generaliza; falta confirmar si el contrato cambió antes del abandono». Evita afirmar causas, extrapolar a una población y presentar un porcentaje sin su base.

**Ejercicios abiertos.**

- Formula una consulta que use un filtro y otra que use dos agrupaciones. Escríbelas en SQL y en Pandas y verifica que coinciden.
- Formula una consulta cuya interpretación cambie según el tratamiento que elijas para un faltante, y explica cómo cambia.
- Identifica una consulta de este apartado que no debería presentarse sin la columna de denominador y explica por qué.

**Pregunta de repaso:** ¿Por qué `AVG(MonthlyCharges)` en SQL y `mean()` en Pandas dan el mismo valor aunque haya un nulo? **Respuesta:** porque ambos ignoran los nulos; calculan el promedio sobre los valores presentes. Esa propiedad hace imprescindible informar cuántos valores se usaron.

===
## 17–18. Gobernanza de datos: concepto, pilares y marcos

**Resultado de aprendizaje:** explicar qué es la gobernanza y cómo se relaciona con la calidad, los metadatos y la seguridad. Referencia: diapositivas 17 y 18; «Adquisición, gestión y gobernanza de datos», p. 11, 40-43 y 95.

### Qué es la gobernanza de datos

El libro describe la gobernanza de datos (`gobernanza-datos`) como un sistema de políticas y prácticas que orienta cómo se usa la información, con un marco ético y estratégico: no se trata solo de cumplir normas, sino de que los datos se mantengan y sean confiables («Adquisición, gestión y gobernanza de datos», p. 40; glosario, p. 95). Se distingue de la gestión técnica y se despliega en tres niveles:

| Nivel | Qué cubre | Pregunta guía |
|---|---|---|
| Propiedades de los datos | Calidad, integridad, precisión, completitud y consistencia | ¿Los datos son adecuados? |
| Responsabilidad | Quiénes son propietarios o administradores; quién decide, quién gestiona y quién audita | ¿Quién responde? |
| Transparencia | Procesos visibles, rastreables y comprensibles | ¿Se puede ver y explicar qué se hizo? |

La Tabla 1 del libro (p. 13) la ubica como etapa del ciclo con políticas, normas, roles y controles, y su ejemplo es un glosario maestro de términos (programa, estudiante, docente). En el resumen del capítulo la presenta como responsabilidad, transparencia y trazabilidad, vinculada a calidad, metadatos y seguridad (p. 11).

FLOW: Reglas | Responsables | Controles | Confianza

### Tres pilares y su relación con la calidad

El libro identifica tres componentes de los marcos de gobernanza («Adquisición, gestión y gobernanza de datos», p. 41).

| Pilar | Qué aporta | Ejemplo en la IES ficticia |
|---|---|---|
| Calidad de datos | Métricas y mejora continua (por ejemplo, porcentaje de duplicados y de nulos) | Medir cuántos estudiantes aparecen duplicados entre oficinas |
| Gestión de metadatos | Origen, significado, estructura y reglas de uso, base de la trazabilidad (`metadatos`) | Un diccionario que defina «estudiante activo» |
| Seguridad | Control de accesos y protección frente a pérdida o manipulación (`seguridad-datos`) | Quién puede ver notas y datos de bienestar |

Calidad y gobernanza **no son lo mismo y deben trabajar juntas** («Adquisición, gestión y gobernanza de datos», p. 41). La calidad mide si el dato es adecuado; la gobernanza decide quién define el umbral, quién actúa cuando no se cumple y dónde queda registrado. Un porcentaje de duplicados sin un responsable que actúe es un indicador sin consecuencias; un responsable sin indicador decide sin evidencia.

### Marcos y principios FAIR

Un marco de gobernanza (`marco-gobernanza`) organiza principios, procesos, roles y tecnologías. La Tabla 4 del libro (p. 42) los agrupa en tres niveles: normativo (principios como FAIR y estándares como ISO 8000 para calidad e ISO/IEC 11179 para metadatos), metodológico y organizacional (marcos de gobernanza analítica y modelos de madurez) y tecnológico y operativo (plataformas en la nube que integran calidad y gobernanza). No hay un marco único: se elige y se adapta según el contexto.

Los principios FAIR (`principios-fair`; «Adquisición, gestión y gobernanza de datos», p. 42-43; Wilkinson et al., 2016) describen datos que son localizables, accesibles, interoperables y reutilizables.

| Principio | Idea | Aplicación a la IES ficticia |
|---|---|---|
| Findable (localizable) | Los datos se encuentran con identificadores y metadatos | Un catálogo con el nombre y el responsable de cada tabla |
| Accessible (accesible) | Se obtienen con un mecanismo claro, con autenticación si hace falta | Acceso solicitado a la oficina responsable |
| Interoperable | Usan formatos y vocabularios compartidos | Fechas ISO y programas del catálogo institucional |
| Reusable (reutilizable) | Tienen procedencia y condiciones de uso claras | Documentar origen, versión y propósito permitido |

**Ampliación de literatura externa.** El DAMA-DMBOK (DAMA International, 2017, cap. 3) trata el gobierno de datos como una función de la gestión de datos, y Khatri y Brown (2010) proponen organizar las decisiones de gobierno en dominios como principios, calidad, metadatos, acceso y ciclo de vida. Abraham, Schneider y vom Brocke (2019) ofrecen una revisión estructurada y un marco conceptual (lectura de la AF2). Ninguno es requisito institucional ni sustituye la lectura del libro; sirven para ver cómo se organiza el campo.

### Flexibilidad frente a estandarización en la IES

La AF1 plantea si una institución con datos dispersos y sin políticas unificadas puede escalar el uso de ciencia de datos sin un modelo formal de gobierno y calidad (AF1, p. 2-3; actividad formativa sin calificación). Sin resolver el foro, una guía de razonamiento es la siguiente. La flexibilidad permite que cada oficina trabaje con su propio formato y avance rápido; el costo aparece al integrar: duplicados, categorías incompatibles, métricas que no coinciden y falta de responsables. La estandarización reduce esos costos y facilita la reutilización, pero exige acuerdos, tiempo y puede frenar la adaptación a cada oficina. Un argumento sólido distingue qué se estandariza (el mínimo común necesario para integrar) de qué queda abierto, y nombra quién decide.

**Ejercicio.** Para la IES ficticia, escribe tres riesgos de escalar sin gobernanza y una ventaja de mantener cierta flexibilidad local. Sustenta cada afirmación con uno de los tres pilares.

**Pregunta de repaso:** Si el porcentaje de duplicados es alto, ¿es un problema de calidad o de gobernanza? **Respuesta:** ambos. El porcentaje es un indicador de calidad; que nadie sea responsable de revisarlo, o que no exista un estándar de identificación, es un problema de gobernanza. Por eso trabajan juntas.

===
## 19–20. Estándares, políticas y procedimientos

**Resultado de aprendizaje:** redactar los elementos mínimos de gobernanza de un conjunto. Referencia: diapositivas 19 y 20; «Adquisición, gestión y gobernanza de datos», p. 41, 43-44, 96; Ruta S1, p. 3 y 5-6.

### Tres instrumentos, tres preguntas

| Instrumento | Pregunta que responde | Qué contiene | Ejemplo en la IES ficticia |
|---|---|---|---|
| Estándar de datos (`estandar-datos`) | ¿Cómo se escribe y se codifica el dato? | Formatos, codificación, glosario, reglas de validación | Fecha AAAA-MM-DD; estado de matrícula con tres valores permitidos |
| Política de datos (`politica-datos`) | ¿Quién puede acceder y para qué? | Reglas de acceso, uso, protección y criterios | Solo la oficina de permanencia ve datos identificables |
| Procedimiento (`procedimiento-datos`) | ¿Qué pasos se siguen y cada cuánto? | Pasos del ciclo, frecuencia de actualización, validaciones | Actualización mensual con verificación de clave única |

El libro presenta los estándares como directrices para organizar los datos de forma consistente (formatos como ISO 8601, códigos maestros, glosarios y reglas de validación sobre integridad, longitud, obligatoriedad y consistencia) («Adquisición, gestión y gobernanza de datos», p. 43). Las políticas son documentos formales sobre cómo proteger y gestionar los datos, incluido **quién puede acceder y con qué criterios** (p. 43 y glosario, p. 96). Los procedimientos guían las actividades del ciclo: caracterización, limpieza, transformación, almacenamiento y retención, eliminación segura y auditoría periódica (p. 44).

El estándar de la sección 10 (catálogo de valores) y la bitácora de la sección 11 son, respectivamente, un estándar de datos y un registro de procedimiento en pequeño.

### Estándar de datos: formatos y codificación

La Ruta S1 (p. 3) pide que el texto de gobernanza incluya un estándar con formatos y codificación. Los ejemplos de esta sección usan la institución ficticia; el estándar de tu conjunto lo defines tú, a partir de lo que observes al perfilarlo. Un estándar útil es verificable: dice cómo se escribe cada campo clave y qué valores acepta. Pregúntate para cada columna: ¿cuál es su tipo y formato?, ¿qué valores son válidos?, ¿hay unidad?, ¿es obligatoria?, ¿cómo se codifica una categoría?

### Política de acceso y uso

Responde cuatro preguntas: quién (rol, no persona), a qué (qué datos o columnas), para qué (propósito) y bajo qué condiciones (autenticación, registro, duración). Los datos personales exigen especial cuidado: el libro menciona consentimiento explícito, autenticación multifactor, cifrado según la sensibilidad y auditoría continua como ejemplos de política (p. 43), y la Ley 1581 de 2012 de Colombia sobre protección de datos personales (p. 16, 41 y 44). La guía menciona la norma de forma general y no ofrece asesoría legal; consulta a quien corresponda en tu institución. En términos de diseño, es buena práctica conceder solo el acceso necesario para el propósito (mínimo necesario), idea que el libro no formula con ese nombre y que en la literatura se conoce como principio de mínimo privilegio.

### Procedimiento: frecuencia de actualización y validaciones mínimas

La Ruta S1 (p. 3) exige que el procedimiento indique la **frecuencia de actualización** (`frecuencia-actualizacion`) y las **validaciones mínimas**. La fuente institucional no define ninguno de los dos términos ni ofrece criterios, de modo que lo siguiente son criterios didácticos de esta guía, no requisitos de la rúbrica.

| Para decidir... | Pregunta útil | Ejemplo |
|---|---|---|
| La frecuencia | ¿Con qué ritmo cambia la fuente y con qué ritmo se toman decisiones con el dato? | Si las matrículas se consolidan por semestre, actualizar a diario no aporta |
| La frecuencia | ¿Qué costo tiene actualizar y qué costo tiene decidir con datos viejos? | Un riesgo de deserción pide corte mensual |
| Las validaciones | ¿Qué fallos harían inválido el análisis? | Clave repetida, categoría fuera del catálogo, fecha imposible |
| Las validaciones | ¿Qué se puede comprobar automáticamente y con poco costo? | Unicidad, obligatoriedad, rangos y conteo frente a la fuente |

Un conjunto razonable de validaciones mínimas cubre unicidad de la clave, obligatoriedad de los campos críticos, tipo y formato, dominio de las categorías (el catálogo), rangos plausibles y consistencia entre campos. Una forma de expresarlas es una función que devuelve verdadero o falso por cada regla; el ejemplo usa la tabla `matricula` de la institución ficticia, no los datos de la actividad.

```python
matricula = pd.DataFrame({
    "codigo": ["2024-0101", "2024-0102", "2025-0103"],
    "estado": ["A", "R", "G"],
    "fecha_ingreso": ["2024-02-05", "2024-02-05", "2025-02-03"],
    "promedio": [3.8, 4.1, 3.2],
})

def validar(d):
    return pd.Series({
        "codigo unico": bool(d["codigo"].is_unique),
        "codigo con formato AAAA-NNNN": bool(d["codigo"].str.match(r"^\d{4}-\d{4}$").all()),
        "estado en catalogo": bool(d["estado"].isin(["A", "R", "G", "S"]).all()),
        "fecha en ISO 8601": bool(d["fecha_ingreso"].str.match(r"^\d{4}-\d{2}-\d{2}$").all()),
        "promedio entre 0 y 5": bool(d["promedio"].between(0, 5).all()),
    })

print(validar(matricula).to_string())
roto = matricula.copy()
roto.loc[0, "estado"] = "Activo"
print(validar(roto).to_string())
```

```text
codigo unico                    True
codigo con formato AAAA-NNNN    True
estado en catalogo              True
fecha en ISO 8601               True
promedio entre 0 y 5            True
codigo unico                     True
codigo con formato AAAA-NNNN     True
estado en catalogo              False
fecha en ISO 8601                True
promedio entre 0 y 5             True
```

El primer bloque de salida corresponde a la tabla `matricula` de la institución ficticia: todo se cumple. El segundo, a una copia a la que se le cambió un estado por `Activo`: la regla del catálogo falla y las demás siguen en verdadero. Una validación útil no solo pasa; también falla cuando debe y señala cuál regla se rompió. Para tu conjunto, qué reglas y qué catálogos corresponden es una decisión que debes tomar y justificar tú.

### Un texto de gobernanza ilustrativo (otro caso, no el de la actividad)

El siguiente ejemplo de cuatro a seis líneas usa la IES ficticia y **no es una plantilla oficial**: sirve para ver cómo se vinculan los cuatro elementos. En tu actividad, el texto debe referirse a tu conjunto y a tus propias decisiones.

«Estándar: las fechas se registran en formato AAAA-MM-DD; el programa usa los nombres del catálogo institucional y el estado de matrícula solo admite Activo, Retirado o Graduado. Acceso y uso: los datos con identificación personal los consulta únicamente la oficina de permanencia, con fines de seguimiento de la deserción; el resto del equipo analítico trabaja con identificadores seudonimizados. Procedimiento: la tabla se actualiza al cierre de cada mes académico y, antes de publicarla, se verifican clave única, categorías del catálogo y fechas válidas, y se registran los conteos. Roles: la dirección de permanencia (Data Owner) aprueba el estándar y los accesos; la coordinación de información académica (Data Steward) aplica las validaciones y corrige duplicados.»

**Ejercicio.** Lee el ejemplo y marca dónde aparece cada elemento exigido (estándar, acceso y uso, frecuencia, validaciones, roles). Luego identifica qué parte sería diferente si el conjunto fuera una tabla de pagos y por qué.

**Pregunta de repaso:** ¿Una política de acceso dice qué formato tiene una fecha? **Respuesta:** no. El formato es del estándar de datos; la política define quién puede ver o usar la información y con qué criterios. Mezclarlos produce documentos que nadie sabe dónde actualizar.

===
## 21. Ciclo de gobernanza

**Resultado de aprendizaje:** entender la gobernanza como un proceso continuo. Referencia: diapositiva 21; «Adquisición, gestión y gobernanza de datos», p. 44-45 (Figura 12).

### Un ciclo, no un documento

El libro presenta el ciclo de gobernanza (`ciclo-gobernanza`) con cuatro fases, tomadas de Shah et al. (2021) («Adquisición, gestión y gobernanza de datos», p. 44-45).

FLOW: Establecimiento | Implementación | Monitoreo | Mejora continua

| Fase | Qué se hace | Ejemplo en la IES ficticia |
|---|---|---|
| Establecimiento | Definir estándares, roles, políticas y procedimientos | Redactar el catálogo de programas y designar a quién aprueba |
| Implementación | Asignar roles y aplicar las prácticas | El administrador valida los formatos al cargar |
| Monitoreo | Supervisar, medir y auditar el cumplimiento | Revisar cada mes el porcentaje de duplicados y de nulos |
| Mejora continua | Ajustar reglas según lo observado | Añadir una categoría al catálogo cuando aparece un valor legítimo nuevo |

El libro indica que se asigna primero el propietario del dato y después el administrador, y que es un proceso constante que no se delega en otra persona. No debe confundirse con el ciclo de vida del dato (`ciclo-vida-dato`): el ciclo de vida describe por dónde pasa el dato (adquirir, almacenar, procesar, analizar, usar, disponer); el ciclo de gobernanza describe cómo se mantienen las reglas que lo gobiernan.

### Monitorear con indicadores simples

El libro cita el porcentaje de duplicados y de nulos entre las métricas de calidad que acompañan a la gobernanza («Adquisición, gestión y gobernanza de datos», p. 41). Un monitoreo mínimo sobre la tabla ajustada puede ser este.

```python
monitor = pd.DataFrame({
    "nulos_pct": (ajustado.isna().mean() * 100).round(1),
    "distintos": ajustado.nunique(),
})
print(monitor)
print("duplicados (%):", round(ajustado.duplicated().mean() * 100, 1))
```

```text
                nulos_pct  distintos
customerID            0.0          9
gender               11.1          2
Contract              0.0          3
tenure               11.1          8
MonthlyCharges       11.1          8
TotalCharges         11.1          8
Churn                 0.0          2
duplicados (%): 0.0
```

Hoy la tabla no tiene duplicados exactos y tiene un 11.1 % de nulos en cuatro columnas (uno de nueve registros en cada una). El indicador no dice si es aceptable: el umbral lo fija quien responde por el propósito. Cuando el valor sale del rango acordado, la fase de mejora continua decide si se corrige la fuente, se ajusta la regla o se documenta una excepción.

**Ejercicio.** Elige dos indicadores del monitoreo y define, para cada uno, quién lo revisa, con qué frecuencia y qué ocurre si supera el umbral.

**Pregunta de repaso:** ¿Basta con escribir los estándares una vez? **Respuesta:** no. Las fuentes cambian, aparecen categorías nuevas y se comprueba que las reglas se cumplen. Sin monitoreo y mejora, el documento se desactualiza y deja de ser una referencia.

===
## 22–23. Roles: Data Owner y Data Steward

**Resultado de aprendizaje:** distinguir las responsabilidades de los dos roles institucionales y asignarlas en un caso. Referencia: diapositivas 22 y 23 y simulación «Caso de gobernanza con roles»; «Adquisición, gestión y gobernanza de datos», p. 40-41 y 44; Ruta S1, p. 3 y 6.

### Los dos roles de la fuente institucional

La fuente institucional exige dos roles: **Data Owner** y **Data Steward** («Adquisición, gestión y gobernanza de datos», p. 41 y 44; Ruta S1, p. 3 y 6). El libro presenta al propietario de los datos (`data-owner`) como responsable del uso estratégico del activo, y al administrador de datos (`data-steward`) como quien gestiona las operaciones (p. 44). Además pide especificar quiénes son propietarios o administradores y quién decide, quién gestiona y quién audita (p. 40). Cuidado con la traducción: «administrador de datos» no es el administrador de la base de datos (DBA), que cuida el motor y su infraestructura.

| Aspecto | Data Owner | Data Steward |
|---|---|---|
| Según la fuente («Adquisición, gestión y gobernanza de datos», p. 44) | Responsable del uso estratégico del activo | Gestiona las operaciones |
| Elaboración didáctica: idea central | Responde por el valor y el uso del dato como activo | Gestiona el dato día a día según las reglas y coordina la implementación con el equipo técnico |
| Elaboración didáctica: decide | Qué se puede hacer con el dato, quién accede, prioridades y definiciones de negocio | Cómo aplicar las reglas en la operación |
| Elaboración didáctica: hace | Aprueba estándares y políticas; resuelve conflictos de significado | Aplica el estándar, valida formatos, coordina la corrección de duplicados, mantiene el glosario |
| Ejemplo en la IES | Dirección de permanencia estudiantil | Coordinación de información académica |
| Pregunta típica | ¿Se puede usar este dato para este propósito? | ¿Este campo cumple el formato y la regla? |

Las filas que no dicen «según la fuente» son una elaboración didáctica de esta guía, no texto del libro. Los roles se asignan a **funciones** de la organización, no a personas con nombre. Una misma unidad puede ejercer ambos papeles en una organización pequeña, pero conviene que la decisión y la ejecución sean distinguibles.

### Un caso para practicar: la IES y seis decisiones

La IES ficticia debe preparar un conjunto para estudiar la deserción. Hay seis decisiones o tareas: definir el estándar de fechas y programas, autorizar el acceso a los datos de bienestar, corregir los duplicados entre oficinas, validar los formatos en cada carga, fijar la frecuencia de actualización y auditar los accesos.

| Decisión o tarea | Rol que la lidera | Razón |
|---|---|---|
| Definir el estándar de fechas y programas | Data Owner aprueba; Data Steward propone | El estándar fija significado y debe tener respaldo del propietario |
| Autorizar el acceso a datos de bienestar | Data Owner | Es una decisión sobre el uso del activo |
| Corregir los duplicados entre oficinas | Data Steward | Es una operación de gestión según el estándar |
| Validar los formatos en cada carga | Data Steward | Es ejecución del procedimiento |
| Fijar la frecuencia de actualización | Data Owner con el Steward como consulta | Depende del ritmo de decisión y de la capacidad operativa |
| Auditar los accesos | Función independiente de auditoría | El libro pide identificar quién audita, pero no nombra un rol específico (p. 40) |

Si dos roles parecen igual de adecuados para una tarea, la pregunta útil es: ¿quién responde si sale mal? Quien responde decide; quien ejecuta, aplica.

### Ampliación de literatura externa: Data Custodian y matriz RACI

**Ampliación de literatura externa; no forma parte de la rúbrica ni de la fuente institucional.** En la literatura (por ejemplo, DAMA International, 2017, cap. 3) es habitual distinguir además un **custodio de datos** (`data-custodian`), quien opera y protege la infraestructura técnica donde residen los datos (almacenamiento, copias, permisos). Con solo los dos roles de la fuente, el Steward coordina y gestiona la implementación con el equipo técnico; en el modelo externo, ese equipo se nombra Custodian. Los nombres y los límites de los roles varían entre autores y organizaciones. Una **matriz RACI** (`matriz-raci`) es una tabla que asigna, para cada tarea, quién es Responsable (ejecuta), quién rinde cuentas (Accountable, uno por tarea), a quién se Consulta y a quién se Informa.

| Tarea de la IES | Data Owner | Data Steward | Custodio (ampliación) | Equipo analítico |
|---|---|---|---|---|
| Aprobar el estándar de datos | A | R | I | C |
| Autorizar el acceso | A | C | R | I |
| Corregir duplicados | I | A y R | I | C |
| Fijar la frecuencia | A | C | C | I |

La matriz es un ejemplo de estudio; en la actividad no se exige y no debe reemplazar la definición de Data Owner y Data Steward.

**Ejercicio.** Elige otra institución (un hospital, una tienda) y escribe cuatro tareas de gobernanza. Asigna a cada una un rol de los dos institucionales y justifica quién rinde cuentas. Si decides probar la matriz RACI, indícalo como ampliación.

**Pregunta de repaso:** ¿El Data Steward puede decidir quién accede a los datos? **Respuesta:** en el reparto de esta guía, la decisión sobre el uso del activo corresponde al Data Owner; el Steward la aplica, con el equipo técnico, y la documenta. En una organización concreta el reparto puede variar, por eso se documenta.

===
## 24. Orientaciones para la Actividad 1.1

**Referencia:** diapositiva 24; Ruta S1, p. 1-6; Ruta general, p. 5-7 y 11-12; AF1, p. 2-4. Esta sección **orienta y no resuelve**: no incluye una solución, no añade criterios y no establece ponderaciones distintas de las publicadas.

### Qué se pide

La Actividad 1.1 («Del dato crudo al dato gobernado») vale 40 % del curso (Ruta S1, p. 2) y, según el calendario del curso publicado en el portal, se entrega el 27 de diciembre de 2026. Esa fecha no figura en la Ruta S1 ni en la Ruta general: confírmala en el aula virtual. La ruta describe un conjunto de entregables; según la Ruta S1 (p. 2-3) son:

- El notebook ejecutado con el análisis final, que incluye el perfilamiento, la limpieza y estandarización, las consultas y su interpretación.
- El dataset ajustado.
- Un texto breve de gobernanza de 5 a 6 líneas con estándar de datos, política de acceso y uso, procedimiento con frecuencia de actualización y validaciones mínimas, y los roles de Data Owner y Data Steward.
- Una carpeta compartida (Drive o SharePoint) con esos materiales y un documento Word con portada en formato APA, nombre de la actividad y enlace de acceso libre, que se entrega en el apartado «Actuar».

### Procedimiento (tal como lo describe la ruta)

La ruta enumera, en orden: descargar el conjunto Telco Customer Churn (Kaggle, con cuenta gratuita); cargarlo; hacer el perfilamiento (columnas críticas, nulos, duplicados, categóricas y numéricas); aplicar limpieza y estandarización mínima explicando por qué y con qué impacto; guardar la versión ajustada; formular al menos cinco consultas; redactar el texto de gobernanza; reunir los materiales y entregarlos. La Ruta S1 (p. 3) remite a «los pasos indicados en el punto 8», que no existe en el documento: sigue los puntos 1 a 5 de la actividad y la rúbrica.

### Cómo se pondera (rúbrica de la Ruta S1, p. 5-6)

| Criterio | Peso interno | Evidencia que sustenta el criterio |
|---|---|---|
| Data Profiling | 25 % | Diagnóstico sistemático e interpretado |
| Data Cleansing y estandarización | 30 % | Tratamientos, justificación e impacto |
| Consultas y análisis descriptivo | 25 % | Al menos cinco consultas con interpretación |
| Gobernanza | 20 % | Estándar, política de acceso y uso, procedimiento y roles |

La rúbrica define cuatro niveles de desempeño (de 0.0 a 5.0) que describen qué tan completo, contextualizado y fundamentado es cada criterio; consúltalos en la descripción oficial. En consultas, el nivel superior valora comparaciones, segmentaciones u observaciones útiles; en gobernanza, que el texto esté contextualizado al conjunto y sea aplicable a un entorno organizacional real.

### Cómo interpretar los resultados y qué evidencias conservar

- **Interpretación.** Cada cifra debe llevar su base (numerador y denominador), el tratamiento aplicado y una limitación. Una salida de código sin explicación no demuestra comprensión.
- **Evidencias de limpieza.** Perfil antes y después, bitácora de decisiones (qué, por qué, cuántas filas, qué impacto) y validaciones de que el ajustado cumple lo declarado.
- **Evidencias de consultas.** Código o SQL reproducible, resultado e interpretación; cada consulta debe responder una pregunta que tenga sentido para el negocio.
- **Evidencias de gobernanza.** Un texto breve que vincule los cuatro elementos entre sí y con las características de tu conjunto.

### Criterios de calidad

Pregúntate antes de entregar: ¿puede otra persona reproducir mi proceso desde el crudo? ¿conservé el original? ¿justifiqué cada tratamiento? ¿mis consultas indican el denominador? ¿el texto de gobernanza responde quién, qué, para qué, cada cuánto y con qué comprobaciones? ¿evité datos sensibles en lo que subo? ¿el enlace abre sin permisos especiales?

### Recomendaciones

- Comienza por el diagnóstico y no elimines filas hasta entender por qué están como están.
- Escribe la bitácora a medida que transformas, no al final.
- Verifica que el notebook se ejecute de principio a fin en una sesión limpia.
- **Declaración de uso de IA.** La Ruta general (p. 11) establece que el uso de herramientas de IA debe declararse con transparencia y no sustituir el trabajo propio; un uso indebido afecta la calificación. Declara qué herramienta usaste y para qué.
- El foro formativo «Gestión de datos» de la AF1 no califica (AF1, p. 2) y puede ayudarte a razonar el texto de gobernanza.

### Preguntas de repaso de toda la clase

| Pregunta | Respuesta explicada |
|---|---|
| ¿Qué diferencia hay entre transformar y gobernar? | Transformar convierte el dato en uno utilizable aplicando reglas; gobernar define esas reglas, quién las aprueba y quién responde. |
| ¿Dónde cambia ELT frente a ETL? | En el lugar y el momento de la transformación (después de cargar, en el destino). Es una ampliación externa, no un requisito. |
| ¿Por qué se trabaja sobre una copia del crudo? | Porque el crudo es evidencia: permite repetir, auditar y corregir una regla equivocada. |
| ¿Un valor extremo se elimina? | No automáticamente: se investiga con una referencia o una regla de negocio. |
| ¿Cuándo es seguro eliminar una fila duplicada? | Cuando es un duplicado exacto o una regla de precedencia aprobada lo justifica; un conflicto de clave requiere una decisión. |
| ¿Qué significa estandarizar aquí? | Fijar formato, unidad, nomenclatura y codificación; no la puntuación z. |
| ¿Por qué una consulta lleva denominador? | Porque una cifra sin su base no se puede interpretar ni comparar. |
| ¿Qué distingue un estándar de una política? | El estándar dice cómo se escribe el dato; la política, quién puede usarlo y para qué. |
| ¿Quién aprueba y quién aplica? | El Data Owner aprueba y responde por el uso; el Data Steward aplica las reglas en la operación. |
| ¿Por qué el ciclo de gobernanza se repite? | Porque las fuentes y las necesidades cambian; el monitoreo detecta desvíos y la mejora continua ajusta las reglas. |

===
## Contingencia: eliminar filas, datos personales y linaje

Estas tres piezas corresponden a las diapositivas de reserva 27 a 29. Se estudian si el tiempo de la clase lo permitió o como profundización autónoma.

### Cuando eliminar filas cambia la población

Eliminar las filas con algún faltante (`dropna`) parece cómodo, pero responde implícitamente a otra pregunta: «¿qué ocurre con los clientes que tienen todos los datos?». Aplicado a la tabla ajustada:

```python
incompletas = ajustado[ajustado.isna().any(axis=1)]
print(incompletas[["customerID", "Contract", "Churn"]].to_string(index=False))
quedan = ajustado.dropna()
print("filas:", len(ajustado), "->", len(quedan))
print("Churn Yes completo:", round((ajustado["Churn"] == "Yes").mean() * 100, 1), "%")
tasa_quedan = (quedan["Churn"] == "Yes").mean() * 100
print("Churn Yes sin incompletas:", round(tasa_quedan, 1), "%")
conservada = ajustado["customerID"].isin(quedan["customerID"])
print(pd.crosstab(ajustado["Contract"], conservada, colnames=["conservada"]))
```

```text
customerID       Contract Churn
       C05 Month-to-month   Yes
       C07       Two year    No
       C08 Month-to-month   Yes
filas: 9 -> 6
Churn Yes completo: 33.3 %
Churn Yes sin incompletas: 16.7 %
conservada      False  True 
Contract                    
Month-to-month      2      3
One year            0      2
Two year            1      1
```

De nueve clientes quedan seis, y la tasa de abandono baja de 33.3 % a 16.7 %. La razón es que dos de las tres filas eliminadas (C05 y C08) eran abandonos: los faltantes no se distribuyen al azar entre las categorías, y el contrato mes a mes pierde dos de cinco clientes. La conclusión sobre el contrato y el abandono cambiaría solo por borrar. Alternativas: conservar la fila y excluirla solo de los cálculos que usan la columna incompleta (como hicieron las consultas), imputar con una regla justificada o investigar el origen del faltante. Eliminar solo se justifica con una razón explícita, y debe registrarse con su efecto en el denominador.

### Política de acceso con datos personales

Un conjunto puede contener datos personales directos (nombre, documento) o indirectos (combinaciones que identifican a alguien). La Ley 1581 de 2012 (Colombia) regula la protección de datos personales; esta guía la menciona de forma general y no ofrece asesoría legal. El libro la cita al hablar de seguridad y de eliminación segura («Adquisición, gestión y gobernanza de datos», p. 16, 41 y 44). Una política de acceso razonable aplica ideas sencillas.

- **Minimización.** Si la pregunta es una tasa agregada, no hace falta recopilar el documento de identidad (`proteccion-datos-personales`).
- **Seudonimización.** Usar una clave técnica en lugar del identificador personal cuando se necesite vincular registros.
- **Acceso por rol y propósito.** Quien analiza ve la vista que necesita; el dato identificable queda con la oficina responsable (`control-acceso`).
- **Registro de accesos.** Para poder auditar.
- **Datos de ejemplo.** No subas a un servicio externo ni a una carpeta pública datos reales o sensibles.

En el caso de la IES, el analista que construye el modelo de deserción trabaja con un identificador seudonimizado y sin datos de bienestar; la oficina de permanencia conserva la correspondencia con las personas.

### Linaje y herramientas de apoyo

El linaje (`linaje`) describe de dónde viene un dato, cómo se transformó y dónde se usa. Un linaje mínimo del ejercicio de esta guía se puede escribir sin herramientas.

| Paso | Insumo | Proceso | Resultado | Evidencia |
|---|---|---|---|---|
| 1 | Tabla cruda de diez filas | Perfilamiento | Observaciones | Salida del perfil |
| 2 | Crudo | Reglas de limpieza aplicadas paso a paso (versión 1) | Ajustado de nueve filas | Bitácora de trece reglas |
| 3 | Ajustado | Consultas 1 a 6 | Cifras interpretadas | Código SQL y Pandas |

El libro describe herramientas de catálogo, calidad, linaje y seguridad (Tabla 5, p. 46-47): Microsoft Purview, Google Dataplex, Amundsen, DataHub, Great Expectations, OpenRefine, Talend Data Quality y Apache Atlas, entre otras. Afirma además que no hay una herramienta única y que la gobernanza eficaz depende de políticas, procesos y roles (p. 47-48). Esta clase no entrena en herramientas; basta saber que existen y que automatizan lo que ya se definió. Una herramienta sin estándares ni responsables no gobierna nada.

===
## Glosario

| Término | Definición de trabajo |
|---|---|
| Bitácora de transformaciones | Registro de qué se cambió, en qué columna, con qué regla, cuántas filas y con qué justificación (`registro-transformaciones`). |
| Catálogo de equivalencias | Lista de valores válidos de un campo y de las variantes que se unifican con cada uno. |
| Ciclo de gobernanza | Establecimiento, implementación, monitoreo y mejora continua (`ciclo-gobernanza`). |
| Consulta descriptiva | Pregunta con filtro, agrupación y medida que resume datos sin inferir causas (`consulta-descriptiva`). |
| Control de acceso | Mecanismo que define quién puede ver o modificar qué datos y con qué criterios (`control-acceso`). |
| Data Custodian (ampliación externa) | Rol de la literatura que opera y protege la infraestructura técnica de los datos; no es un rol institucional de la clase. |
| Data Owner | Propietario de los datos: responde por su uso estratégico y aprueba reglas y accesos (`data-owner`). |
| Data Steward | Administrador de datos: gestiona las operaciones y aplica los estándares (`data-steward`). |
| Denominador | Base sobre la que se calcula una proporción o un promedio; debe declararse. |
| ELT (ampliación externa) | Patrón en el que los datos se cargan casi crudos y se transforman en el destino (`elt`). |
| ETL | Proceso de extraer, transformar y cargar; el libro lo presenta como el proceso tradicional (`etl`). |
| Estandarización | Fijar formato, unidad, nomenclatura y codificación comunes; no es la puntuación z (`estandarizacion-datos`). |
| Estándar de datos | Directriz sobre cómo se escribe y se codifica un dato (`estandar-datos`). |
| Frecuencia de actualización | Cada cuánto se refresca un conjunto; la ruta la exige y la fuente no la define (`frecuencia-actualizacion`). |
| Gestión de datos | Prácticas de almacenar, recuperar y procesar datos (`gestion-datos`). |
| Gobernanza de datos | Sistema de reglas, responsables y controles que orienta el uso de los datos (`gobernanza-datos`). |
| Imputación (ampliación externa) | Sustituir un faltante por un valor estimado con una regla (`imputacion`). |
| Limpieza de datos | Corregir o eliminar registros duplicados, incompletos o erróneos con una decisión justificada (`limpieza-datos`). |
| Marco de gobernanza | Organización de principios, procesos, roles y tecnologías para gobernar datos (`marco-gobernanza`). |
| Matriz RACI (ampliación externa) | Tabla que asigna responsables, quien rinde cuentas, consultados e informados por tarea (`matriz-raci`). |
| Política de datos | Documento formal sobre protección, acceso y uso (`politica-datos`). |
| Principios FAIR | Localizable, accesible, interoperable y reutilizable (`principios-fair`). |
| Procedimiento de datos | Pasos y controles del ciclo de gestión, con frecuencia y validaciones (`procedimiento-datos`). |
| Procesamiento de datos | Transformar datos crudos en información útil (`procesamiento-datos`). |
| Protección de datos personales | Principios y normas sobre el tratamiento de datos de personas (`proteccion-datos-personales`). |
| Segmentación | Comparar grupos definidos por un criterio (`segmentacion`). |
| Seguridad de datos | Protección frente a acceso indebido, pérdida o manipulación (`seguridad-datos`). |
| Transformación de datos | Cambiar la estructura, el formato o el contenido del dato (`transformacion-datos`). |

## Referencias

### Documentos institucionales consultados

Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). *Adquisición, gestión y gobernanza de datos*. Ediciones USTA Tunja. Se citan por página del visor PDF: gestión y procesamiento (p. 13, 22-26), recuperación y consulta (p. 24, 33-34, 37), ETL y transformación (p. 60-62, 66-67, 93-95), limpieza (p. 21-22, 44, 57-58, 70, 93), estandarización (p. 43, 59, 94), gobernanza (p. 11, 40-45, 95-96) y herramientas (p. 46-48).

Universidad Santo Tomás. *Descripción de la Actividad 1.1 (Ruta S1)*. Pasos, entregables y rúbrica (p. 1-6).

Universidad Santo Tomás. *Ruta general de aprendizaje: Adquisición, Gestión y Gobernanza de Datos*. Competencias, método y política de IA (p. 3-7 y 11-12).

Universidad Santo Tomás. *Acción formativa 1: Gestión de datos* (AF1, p. 2-4). Foro formativo sin calificación.

### Referencias externas (ampliaciones y lecturas)

- DAMA International (2017). *DAMA-DMBOK: Data Management Body of Knowledge* (2.ª ed.). Technics Publications. Cap. 3 (gobierno de datos), cap. 8 (integración e interoperabilidad, incluidos ETL y ELT) y cap. 13 (calidad).
- Reis, J. y Housley, M. (2022). *Fundamentals of Data Engineering*. O'Reilly.
- Kleppmann, M. (2017). *Designing Data-Intensive Applications*. O'Reilly.
- Khatri, V. y Brown, C. V. (2010). Designing data governance. *Communications of the ACM*, 53(1), 148-152.
- Wilkinson, M. D. et al. (2016). The FAIR Guiding Principles for scientific data management and stewardship. *Scientific Data*, 3, 160018.
- Wickham, H. (2014). Tidy Data. *Journal of Statistical Software*, 59(10).
- Abraham, R., Schneider, J. y vom Brocke, J. (2019). Data governance: A conceptual framework, structured review, and research agenda. *International Journal of Information Management*, 49, 424-438.
- Documentación oficial de Pandas: datos faltantes (`missing_data`), comparación con SQL (`comparison_with_sql`), `DataFrame.duplicated`, `to_numeric` y `fillna`. https://pandas.pydata.org/docs/
- Ley 1581 de 2012 (Colombia), protección de datos personales. Mención general, sin asesoría legal.

### Recursos de la clase

- Dataset Telco Customer Churn: https://www.kaggle.com/datasets/blastchar/telco-customer-churn
- Notebook de transformación y consultas (carpeta `laboratorios` de la clase) y página de recursos de la Clase 02.

### Límites de la guía

Los ejemplos, el caso de la IES, las tablas de decisión, los criterios para elegir frecuencia y validaciones, y el texto de gobernanza ilustrativo son desarrollos didácticos propios; no reproducen texto institucional ni son requisitos de la actividad. Las secciones rotuladas como ampliación de literatura externa (ELT, imputación, Data Custodian, matriz RACI y los marcos de DAMA y de Khatri y Brown) no forman parte de la rúbrica. Ningún resultado numérico procede del CSV real de Kaggle; todos se calculan con los datos sintéticos declarados al inicio y pueden recalcularse con el código incluido. Las consultas SQL se ejecutaron en SQLite. Esta guía no es asesoría legal y no sustituye las instrucciones oficiales de la actividad.
