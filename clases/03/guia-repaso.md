# Guía de repaso y apoyo

## Clase 03 — Calidad e integridad de datos

Versión 1.0 · Especialización en Ciencia de Datos · 28 de diciembre de 2026

### Cómo utilizar esta guía

Esta guía pública permite estudiar la Clase 03 sin haber asistido a la sesión. Acompaña las 29 diapositivas de la secuencia, las dos de contingencia, las ampliaciones del modo Estudio, las cinco simulaciones de laboratorio y el notebook de la clase. Puedes recorrerla en orden o consultar el bloque que necesites. Cada sección combina fundamentación, un ejemplo con datos sintéticos, código que puedes ejecutar, interpretación de resultados, ejercicios y preguntas con respuesta explicada.

La Clase 01 perfiló un conjunto de datos sin modificarlo y la Clase 02 lo transformó con decisiones documentadas. La Clase 03 pasa de **transformar** a **medir**: ¿cuán adecuado es este lote para su propósito?, ¿qué regla lo demuestra?, ¿qué se hace con lo que no cumple?, ¿quién responde? La idea que ordena toda la guía es que un indicador de calidad solo significa algo si se declara su **regla**, su **numerador** y su **denominador**, y si se conoce qué registros quedaron fuera por no poder evaluarse.

**Resultados de aprendizaje.** Al terminar el repaso podrás cumplir lo siguiente.

| Id | Podrás... | Dónde se trabaja |
|---|---|---|
| R1 | Distinguir calidad (adecuación al propósito), integridad y exactitud respecto a la realidad | Secciones 01–02 y 03–04 |
| R2 | Diferenciar perfilar, limpiar, validar y evaluar calidad, y ubicarlas en el ciclo de las clases 01–03 | Sección 03–04 |
| R3 | Formular reglas verificables de exactitud, completitud y consistencia (y, como profundización, validez y unicidad) con numerador, denominador y tratamiento de no evaluables | Secciones 05–09 y 10–11 |
| R4 | Calcular e interpretar indicadores sobre un lote, separando cobertura de verificación y resultado | Secciones 10–11 y 12 |
| R5 | Aplicar umbrales y criticidad en un Quality Gate sin que un promedio oculte una regla crítica | Sección 13–14 |
| R6 | Verificar integridad de entidad, referencial, de dominio y semántica con SQL y pandas | Secciones 15–16 y 17–18 |
| R7 | Elegir entre corregir, aislar, rechazar e investigar con evidencia, revalidar y documentar | Secciones 17–18 y 22–23 |
| R8 | Interpretar un monitoreo histórico distinguiendo hipótesis de causa confirmada y asignando responsables | Sección 24–25 |
| R9 | Orientar el diagnóstico de calidad de la Actividad 2.1 sin resolverla | Sección 26–27 |

Los conceptos de las clases 01 y 02 se mencionan por su identificador en la biblioteca (por ejemplo, `data-profiling`, `valores-faltantes`, `duplicados`, `limpieza-datos`, `imputacion`) y no se redefinen aquí.

### Convenciones y límites

- **Contenido institucional.** Se cita por documento y página del visor, por ejemplo «“Adquisición, gestión y gobernanza de datos”, p. 57» o «Actividad 2.1, p. 3». El libro es *Adquisición, gestión y gobernanza de datos*. Está redactado con palabras propias.
- **Elaboración propia.** Las fórmulas con numerador y denominador explícitos, la categoría «no evaluable», la regla de consistencia entre `tenure` y `TotalCharges`, los umbrales, la criticidad, el Quality Gate, el plan corregir/aislar/rechazar/investigar y el monitoreo por lotes son desarrollos didácticos de esta clase. Se rotulan como tales.
- **Ampliación de literatura externa.** Lo que el libro no define se rotula así: validez, unicidad y oportunidad, los tipos de integridad (entidad, referencial, dominio y semántica), las restricciones SQL, la normalización relacional y las características de ISO/IEC 25012 distintas de las tres que el libro cita. No son requisito institucional ni forman parte de la rúbrica.
- **Nomenclatura.** El libro llama **«precisión (Accuracy)»** a lo que esta guía llama **exactitud (Accuracy)**: qué tanto el dato representa el valor verdadero. No debe confundirse con *Precision* (repetibilidad de las mediciones), que se distingue en la sección de contingencia.
- **Umbrales ilustrativos.** Los umbrales pertenecen a una organización ficticia de telecomunicaciones. No son exigencias institucionales, normativas ni de ISO/IEC 25012.
- **Datos sintéticos.** Todos los ejemplos usan datos ficticios, sin datos personales reales. Ningún resultado procede de los conjuntos de la Actividad 2.1.
- **Código verificado.** Cada fragmento de Python y de SQL de esta guía se ejecutó, en orden y en un mismo intérprete (Python con pandas y sqlite3), y cada bloque de salida es la salida real. El código imprime con punto decimal; en el texto los números se escriben con coma, como en español.
- **No se resuelve la actividad.** La guía orienta la Actividad 2.1 sin entregar una solución, una plantilla calificable ni criterios adicionales a los de la rúbrica.

### Datos de trabajo de la guía

Los ejemplos usan una empresa ficticia de telecomunicaciones. Las filas C01 a C09 conservan los valores del conjunto ajustado de la Clase 02; se añaden `email` (obligatorio), `telefono` (opcional), tres clientes nuevos y una fila repetida de C07 que llega después. Los valores numéricos llegan como **texto**, como en un archivo CSV. El código construye el lote, una referencia verificada, una tabla de facturas y los dominios permitidos. Estos objetos se reutilizan en todo el documento.

```python
import re
import sqlite3
from decimal import Decimal, ROUND_HALF_UP
from fractions import Fraction

import numpy as np
import pandas as pd

pd.set_option("display.width", 88)
pd.set_option("display.max_columns", 20)

lote = pd.DataFrame({
    "customerID": ["C01", "C02", "C03", "C04", "C05", "C06", "C07", "C08", "C09",
                   "C10", "C11", "C12", "C07"],
    "gender": ["Female", "Male", "Male", "Female", "Female", "Female", "Male", None,
               "Male", "Male", "Female", "Male", "Male"],
    "Contract": ["Month-to-month", "One year", "Month-to-month", "Two year",
                 "Month-to-month", "One year", "Two year", "Month-to-month",
                 "Month-to-month", "Three year", "One year", "Month-to-month",
                 "Two year"],
    "tenure": ["1", "34", "2", "45", "8", "22", None, "10", "0", "12", "24", "3",
               "15"],
    "MonthlyCharges": ["29.85", "56.95", "53.85", "42.30", "70.70", "89.10", "99.65",
                       None, "20.25", "65.00", "80.00", "35.40", "99.65"],
    "TotalCharges": ["29.85", "1889.50", "108.15", "1840.75", None, "1949.40",
                     "820.50", "301.90", "0.00", "780.00", "45.00", "1O5.20",
                     "820.50"],
    "email": ["c01@correo.test", "c02@correo.test", "", "c04@correo.test",
              "c05@correo.test", None, "c07@correo.test", "c08@correo.test",
              "c09correo.test", "c10@correo.test", "c11@correo.test",
              "c12@correo.test", "c07@nuevo.test"],
    "telefono": ["3001112201", None, "3001112203", "3001112204", None, "3001112206",
                 "3001112207", None, "3001112209", None, "3001112211", None,
                 "3001112207"],
    "Churn": ["No", "No", "Yes", "No", "Yes", "No", "No", "Yes", "No", "No", "Yes",
              "No", "No"],
})
# rid distingue las dos filas de C07: la repetida se rotula C07·2
repetida = np.where(lote["customerID"].duplicated(), "·2", "")
lote.insert(0, "rid", lote["customerID"] + repetida)

referencia = pd.DataFrame({
    "customerID": ["C01", "C02", "C03", "C04", "C06", "C09", "C10", "C11"],
    "Contract": ["Month-to-month", "One year", "Month-to-month", "Two year",
                 "Two year", "Month-to-month", "Two year", "One year"],
    "MonthlyCharges": [29.85, 56.95, 53.85, 45.30, 89.10, 20.25, 65.00, 80.00],
})

facturas = pd.DataFrame({
    "factura": ["F001", "F002", "F003", "F004", "F005", "F006", "F007", "F008", "F009"],
    "customerID": ["C01", "C02", "C03", "C05", "C09", "C11", "C99", None, "C10"],
    "fecha": ["2026-12-01", "2026-12-01", "2026-12-02", "2026-12-02", "2026-12-03",
              "2026-12-03", "2026-12-04", "2026-12-04", "2026-12-05"],
    "monto": [29.85, 59.95, 53.85, 70.70, 20.25, 80.00, 35.00, 41.00, -12.00],
})

dominios = {"gender": ["Female", "Male"],
            "Contract": ["Month-to-month", "One year", "Two year"],
            "Churn": ["Yes", "No"]}
OBL = ["customerID", "gender", "Contract", "tenure", "MonthlyCharges", "TotalCharges",
       "email", "Churn"]

print(lote.drop(columns=["customerID", "telefono", "Churn"]).to_string())
print(referencia.to_string(index=False))
print(facturas.to_string(index=False))
```

```text
      rid  gender        Contract tenure MonthlyCharges TotalCharges            email
0     C01  Female  Month-to-month      1          29.85        29.85  c01@correo.test
1     C02    Male        One year     34          56.95      1889.50  c02@correo.test
2     C03    Male  Month-to-month      2          53.85       108.15
3     C04  Female        Two year     45          42.30      1840.75  c04@correo.test
4     C05  Female  Month-to-month      8          70.70         None  c05@correo.test
5     C06  Female        One year     22          89.10      1949.40             None
6     C07    Male        Two year   None          99.65       820.50  c07@correo.test
7     C08    None  Month-to-month     10           None       301.90  c08@correo.test
8     C09    Male  Month-to-month      0          20.25         0.00   c09correo.test
9     C10    Male      Three year     12          65.00       780.00  c10@correo.test
10    C11  Female        One year     24          80.00        45.00  c11@correo.test
11    C12    Male  Month-to-month      3          35.40       1O5.20  c12@correo.test
12  C07·2    Male        Two year     15          99.65       820.50   c07@nuevo.test
customerID       Contract  MonthlyCharges
       C01 Month-to-month           29.85
       C02       One year           56.95
       C03 Month-to-month           53.85
       C04       Two year           45.30
       C06       Two year           89.10
       C09 Month-to-month           20.25
       C10       Two year           65.00
       C11       One year           80.00
factura customerID      fecha  monto
   F001        C01 2026-12-01  29.85
   F002        C02 2026-12-01  59.95
   F003        C03 2026-12-02  53.85
   F004        C05 2026-12-02  70.70
   F005        C09 2026-12-03  20.25
   F006        C11 2026-12-03  80.00
   F007        C99 2026-12-04  35.00
   F008       None 2026-12-04  41.00
   F009        C10 2026-12-05 -12.00
```

El lote tiene 13 filas y ocho columnas obligatorias (`customerID`, `gender`, `Contract`, `tenure`, `MonthlyCharges`, `TotalCharges`, `email` y `Churn`); `telefono` es opcional. La referencia contiene contratos firmados y verificados, pero solo de ocho clientes. Los defectos se introdujeron a propósito:

| Anomalía | Registro |
|---|---|
| Faltante (`None`) | C05 `TotalCharges`, C06 `email`, C07 `tenure`, C08 `gender` y `MonthlyCharges` |
| Cadena vacía | C03 `email` |
| Duplicado de clave con datos en conflicto | C07 (dos filas; `tenure` y correo distintos) |
| Tipo inválido | C12 `TotalCharges` = `1O5.20` (letra O en lugar de cero) |
| Inconsistencia entre atributos | C11: `tenure` 24 y `TotalCharges` 45.00, menor que `MonthlyCharges` 80.00 |
| Violación de dominio | C10 `Contract` = `Three year`; factura F009 con monto −12.00 |
| Formato inválido | C09 con correo sin `@` |
| Huérfano | F007 apunta a C99; F008 tiene la clave foránea vacía |
| Válido en formato pero incorrecto frente a la referencia | C04 `MonthlyCharges` 42.30 (contrato: 45.30); C06 `Contract` One year (contrato: Two year) |
| Exactitud indeterminable | C05, C07, C07·2, C08 y C12 no están en la referencia |
| Regla de negocio | F002 con monto 59.95, distinto del cargo mensual de C02 (56.95) |

===
## 01–02. De la transformación a la medición

**Resultado de aprendizaje:** ubicar la Clase 03 en la secuencia perfilar, transformar y medir, y reconocer por qué un conteo de nulos no basta para hablar de calidad. Referencia: diapositivas 1 y 2.

### Tres clases, tres preguntas

El perfilamiento (`data-profiling`) de la Clase 01 describe el lote: cuántos nulos, qué tipos, qué duplicados. La limpieza y la estandarización (`limpieza-datos`, `estandarizacion-datos`) de la Clase 02 cambian el lote con decisiones registradas (`registro-transformaciones`). La Clase 03 hace una pregunta distinta: **¿cuán bueno es el lote para su propósito y cómo lo demostramos con números reproducibles?** Para responderla hacen falta reglas, indicadores, umbrales y un procedimiento para decidir qué hacer con lo que no cumple.

FLOW: Perfilar (Clase 01) | Transformar (Clase 02) | Medir y decidir (Clase 03) | Integrar y escalar (Clases 04–05)

El libro sitúa la calidad e integridad como un eje del curso: la precisión, la integridad y la consistencia son dimensiones básicas, y la validación, la normalización y la estandarización son técnicas críticas para asegurarlas; una mala calidad produce hallazgos erróneos y sesgos en los modelos («Adquisición, gestión y gobernanza de datos», pp. 54-55). Además, la calidad no es opcional ni gratuita: sus costos justifican medirla (p. 60).

### Por qué un conteo de nulos no basta

Un perfil que solo cuenta `None` subestima el problema. En el lote de trabajo, la columna `email` tiene un faltante explícito (C06) y una cadena vacía (C03). Para pandas, la cadena vacía es un valor presente.

```python
vacias = lote[OBL].eq("").sum()
perfil = pd.DataFrame({"nulos": lote[OBL].isna().sum(), "vacias": vacias})
print(perfil[perfil.sum(axis=1) > 0].T.to_string())
```

```text
        gender  tenure  MonthlyCharges  TotalCharges  email
nulos        1       1               1             1      1
vacias       0       0               0             0      1
```

La lectura correcta es que el correo no existe en dos de los 13 registros, aunque `isna()` solo vea uno. Esa diferencia es el motivo por el que la clase define una función de «presencia» explícita antes de calcular cualquier indicador (sección 05–09).

### Qué cambia al medir

| Perfilar | Evaluar calidad |
|---|---|
| Describe lo que hay | Compara lo que hay con una regla declarada |
| Produce observaciones | Produce un indicador con numerador, denominador y umbral |
| No toma una decisión | Permite decidir: aprobar, bloquear, corregir o investigar |
| Sirve para descubrir problemas | Sirve para demostrar y vigilar la calidad en el tiempo |

**Pregunta de repaso:** ¿por qué el perfil de la Clase 01 no reemplaza a la evaluación de la Clase 03? **Respuesta:** porque el perfil describe sin juzgar; evaluar exige una regla (qué se considera correcto), un denominador (sobre qué registros) y un umbral (cuánto es suficiente). Sin esos tres elementos, «hay dos nulos» no dice si el lote sirve.

===
## 03–04. Calidad, integridad y adecuación al propósito

**Resultado de aprendizaje:** distinguir calidad, integridad, confiabilidad y exactitud, y diferenciar perfilar, limpiar, validar y evaluar. Referencia: diapositivas 3 y 4; «Adquisición, gestión y gobernanza de datos», pp. 41, 54-56, 58 y 95.

### Calidad es adecuación al propósito

El libro afirma que la calidad de los datos depende del uso para un propósito específico («Adquisición, gestión y gobernanza de datos», p. 56, que cita a Nicholson et al., 2025). Dos usuarios pueden juzgar de forma opuesta el mismo conjunto. El concepto `adecuacion-proposito` (*fitness for use*) resume esa idea: no existe «calidad en abstracto», sino calidad para algo. Un ejemplo con el lote de trabajo muestra por qué.

```python
tel = int(lote["telefono"].notna().sum())
print("telefono presente:", tel, "de", len(lote))
```

```text
telefono presente: 8 de 13
```

El teléfono está presente en 8 de 13 registros, es decir, 61,5 %. Si el propósito es analizar el abandono de clientes, un teléfono ausente no afecta el análisis y la columna es **opcional**. Si el propósito fuera una campaña de llamadas, el mismo faltante sería grave. Por eso la clase mide solo los atributos **obligatorios** según la política («Adquisición, gestión y gobernanza de datos», p. 57), y declara cuáles son antes de calcular.

### Integridad y confiabilidad

| Concepto | Qué afirma | Fuente |
|---|---|---|
| Calidad (`calidad-datos`, `adecuacion-proposito`) | Los datos son adecuados para el uso previsto | «Adquisición, gestión y gobernanza de datos», p. 56 |
| Integridad (`integridad-datos`) | Los datos no se alteran indebidamente y permanecen completos y confiables en el tiempo | «Adquisición, gestión y gobernanza de datos», glosario p. 95 |
| Confiabilidad (`confiabilidad-datos`) | Se puede confiar en el dato para decidir porque es correcto, coherente y rastreable | Elaboración didáctica propia, apoyada en pp. 41 y 95 |
| Exactitud (`exactitud-datos`) | El dato representa el valor verdadero | «Adquisición, gestión y gobernanza de datos», p. 57 (lo llama precisión, Accuracy) |

La integridad se vigila con reglas y restricciones («Adquisición, gestión y gobernanza de datos», pp. 43-44); la calidad se mide con indicadores. Un dato puede ser íntegro y aun así inexacto: el cargo mensual de C04 (42,30) es un número bien formado y consistente con el resto de la fila, pero el contrato firmado dice 45,30. Ninguna restricción de formato lo detecta; solo una **fuente de referencia** lo hace.

### Perfilar, limpiar, validar y evaluar

| Actividad | Pregunta | ¿Modifica los datos? | Producto |
|---|---|---|---|
| Perfilar (Clase 01) | ¿Qué hay? | No | Observaciones con evidencia |
| Limpiar y estandarizar (Clase 02) | ¿Qué se corrige y cómo? | Sí, sobre una copia y con registro | Datos ajustados y bitácora |
| Validar (Clase 03) | ¿Cumple cada registro las reglas? | No: señala, rechaza o aísla | Registros conformes y no conformes |
| Evaluar calidad (Clase 03) | ¿Cuán bueno es el lote respecto de su propósito? | No | Indicadores, umbrales y decisión |

Las cuatro se complementan y no se reemplazan. Validar produce la lista de incumplimientos; evaluar los resume en indicadores; remediar decide qué hacer con cada uno y revalidar comprueba el resultado.

### Calidad y gobernanza

El libro precisa que calidad y gobernanza no son lo mismo, pero se trabajan conjuntamente: el marco de gobernanza define las métricas de calidad (por ejemplo, porcentaje de duplicados, latencia o porcentaje de nulos) y los procesos de mejora continua, y asigna los roles de Data Owner y Data Steward («Adquisición, gestión y gobernanza de datos», p. 41, que cita a Bernardo et al., 2024). Medir sin que alguien responda por el resultado produce tableros que nadie atiende.

**Pregunta de repaso:** ¿puede un dato ser íntegro y no ser exacto? **Respuesta:** sí. La integridad exige que no esté alterado indebidamente y que cumpla las restricciones del modelo; la exactitud exige que coincida con la realidad. C04 tiene un cargo mensual bien formado y coherente, pero distinto del contrato verificado.

===
## 05–09. Dimensiones de calidad y el modelo ISO/IEC 25012

**Resultado de aprendizaje:** definir y calcular exactitud, completitud y consistencia con regla, numerador y denominador, reconocer validez, unicidad y oportunidad como profundización, y situar ISO/IEC 25012 como modelo y no como fórmula. Referencia: diapositivas 5 a 9; «Adquisición, gestión y gobernanza de datos», pp. 54-58.

### Qué es una dimensión

Una dimensión de calidad (`dimension-calidad`) es un aspecto de la calidad que se puede describir y medir de forma independiente. El libro presenta como las tres «más comúnmente aceptadas» la **precisión (Accuracy)**, la **completitud** y la **consistencia**, aclara que no son las únicas y que una primera verificación se hace conforme a ISO/IEC 25012 («Adquisición, gestión y gobernanza de datos», p. 56, que cita a Pontes y Albuquerque, 2021). Para una visión más amplia de las dimensiones, véase Batini y Scannapieco (2016). En esta guía se escribe **exactitud (Accuracy)** para la primera, para no confundirla con *Precision* (sección de contingencia).

| Dimensión | Pregunta que responde | Estatus en la clase |
|---|---|---|
| Exactitud (Accuracy) | ¿El dato representa el valor verdadero? | Institucional (Libro, p. 57) |
| Completitud (Completeness) | ¿Están los datos obligatorios? | Institucional (Libro, p. 57) |
| Consistencia (Consistency) | ¿Los datos son coherentes entre sí y entre sistemas? | Institucional (Libro, pp. 57-58) |
| Validez (Validity) | ¿El valor respeta formato, tipo y dominio? | Ampliación de literatura externa |
| Unicidad (Uniqueness) | ¿Cada entidad aparece una sola vez? | Ampliación de literatura externa |
| Oportunidad (Timeliness) | ¿El dato está disponible y actualizado cuando se necesita? | Ampliación de literatura externa |

### Una regla para presentar los resultados

Toda dimensión se mide con una **regla verificable**: una condición que cada registro (o celda) cumple, no cumple o no se puede evaluar. El indicador es la proporción de conformes sobre evaluables. Para mostrar los porcentajes con un decimal se usa una función que redondea la fracción exacta, de modo que la decisión frente a un umbral nunca dependa de un redondeo previo.

```python
def pct(n, d):
    """Porcentaje con un decimal (mitad hacia arriba) sobre la fracción exacta."""
    if d == 0:
        return None          # 0/0: el indicador no se puede calcular
    f = Fraction(100 * n, d)
    exacto = Decimal(f.numerator) / Decimal(f.denominator)
    return float(exacto.quantize(Decimal("0.1"), rounding=ROUND_HALF_UP))

def resumen(nombre, r):
    print(f"{nombre}: {r['num']} / {r['den']} = {pct(r['num'], r['den'])}")

print(pct(98, 104), pct(5, 8), pct(0, 0))
```

```text
94.2 62.5 None
```

La última llamada devuelve `None`: con denominador cero no hay indicador, y esa situación se trata más adelante (sección 13–14).

### Exactitud (Accuracy)

El libro la llama «precisión (Accuracy)»: qué tanto el dato representa el valor verdadero; se evalúa comparando con una **fuente verificable** o con métodos estadísticos de detección de atípicos («Adquisición, gestión y gobernanza de datos», p. 57).

| Elemento | Contenido |
|---|---|
| Definición | Grado en que el valor registrado coincide con el valor verdadero (`exactitud-datos`) |
| Propósito | Evitar decisiones basadas en valores bien formados pero equivocados |
| Regla (elaboración propia) | El `Contract` y el `MonthlyCharges` del lote coinciden con el contrato verificado de la referencia |
| Numerador | Registros verificables cuyos atributos comparados coinciden |
| Denominador | Registros verificables, es decir, los que tienen una fuente de referencia (`fuente-referencia`) |
| Fórmula | exactitud = coincidencias confirmadas / registros verificables × 100 |
| Cobertura | cobertura de verificación = registros verificables / registros del lote (`cobertura-verificacion`) |
| Interpretación | Qué fracción de lo que se pudo comprobar es correcta; no dice nada de lo que no se pudo comprobar |
| Limitaciones | Depende de la calidad y la cobertura de la referencia; sin referencia, el registro es indeterminable |
| Errores frecuentes | Dividir por todo el lote como si todo fuera verificable; omitir la cobertura; tomar la consistencia interna como prueba de exactitud |

```python
ref = referencia.set_index("customerID")

def num(valor):
    """Convierte texto a número; None si no se puede."""
    try:
        return float(valor)
    except (TypeError, ValueError):
        return None

def exactitud(df):
    verificables, confirmados, diferencias = 0, 0, []
    por_atributo = {"Contract": [0, 0], "MonthlyCharges": [0, 0]}
    for i in df.index:
        cid = df.at[i, "customerID"]
        if cid not in ref.index:
            continue                       # sin referencia: no verificable
        verificables += 1
        malas = []
        m = num(df.at[i, "MonthlyCharges"])
        comparaciones = {
            "Contract": df.at[i, "Contract"] == ref.at[cid, "Contract"],
            "MonthlyCharges": m is not None
            and round(m, 2) == round(ref.at[cid, "MonthlyCharges"], 2),
        }
        for atributo, coincide in comparaciones.items():
            por_atributo[atributo][1] += 1
            por_atributo[atributo][0] += int(coincide)
            if not coincide:
                malas.append(atributo)
        if malas:
            diferencias.append((df.at[i, "rid"], malas))
        else:
            confirmados += 1
    return {"num": confirmados, "den": verificables, "detalle": diferencias,
            "cobertura": (verificables, len(df)), "por_atributo": por_atributo}

e = exactitud(lote)
resumen("exactitud (coincidencias / verificables)", e)
n, d = e["cobertura"]
print("cobertura de verificacion:", n, "/", d, "=", pct(n, d))
for rid, atributos in e["detalle"]:
    print("  discrepancia:", rid, atributos)
print("por atributo:", e["por_atributo"])
```

```text
exactitud (coincidencias / verificables): 5 / 8 = 62.5
cobertura de verificacion: 8 / 13 = 61.5
  discrepancia: C04 ['MonthlyCharges']
  discrepancia: C06 ['Contract']
  discrepancia: C10 ['Contract']
por atributo: {'Contract': [6, 8], 'MonthlyCharges': [7, 8]}
```

**Ejemplo desarrollado.** De los 13 registros, 8 tienen contrato verificado (C01, C02, C03, C04, C06, C09, C10, C11) y 5 no (C05, C07, C07·2, C08, C12). De los 8 verificables, 5 coinciden en ambos atributos. Entonces:

- Exactitud = 5 / 8 = 0,625, es decir, 62,5 %.
- Cobertura de verificación = 8 / 13 = 0,6154, es decir, 61,5 %.
- Por atributo: `Contract` coincide en 6 de 8 (75 %), porque C06 y C10 difieren; `MonthlyCharges` en 7 de 8 (87,5 %), porque solo difiere C04.

La interpretación honesta combina las dos cifras: de lo que pudimos comprobar (61,5 % del lote) el 62,5 % es correcto; de los otros cinco registros no sabemos nada. Reportar solo «62,5 %» ocultaría que el 38,5 % del lote no se verificó.

### Completitud (Completeness)

La completitud se evalúa a nivel de campo y de registro, y **solo sobre los atributos obligatorios** según la política; los indicadores que menciona el libro son el porcentaje de faltantes por columna, la proporción de registros incompletos y el grado de obligatoriedad («Adquisición, gestión y gobernanza de datos», p. 57).

| Elemento | Contenido |
|---|---|
| Definición | Grado en que los atributos obligatorios tienen valor (`completitud-datos`) |
| Propósito | Asegurar que el registro contiene lo necesario para el uso previsto |
| Regla (elaboración propia) | Cada una de las 8 columnas obligatorias tiene contenido: ni nula, ni vacía, ni solo espacios |
| Numerador | Celdas obligatorias presentes |
| Denominador | Celdas obligatorias esperadas: registros × columnas obligatorias |
| Fórmula | completitud = celdas obligatorias presentes / celdas obligatorias × 100; a nivel de registro: registros sin faltantes obligatorios / registros × 100 |
| Interpretación | Qué fracción de la información requerida existe; la versión por registro es más severa |
| Limitaciones | Presente no significa correcto ni válido; depende de qué columnas se declaren obligatorias |
| Errores frecuentes | Contar solo `None` y olvidar cadenas vacías y espacios; incluir columnas opcionales en el denominador; imputar para «subir» el indicador |

```python
def presente(serie):
    """True si la celda tiene contenido: ni nula, ni vacía, ni solo espacios."""
    texto = serie.astype("string").str.strip()
    return (serie.notna() & texto.ne("")).astype(bool)

def completitud(df):
    pres = df[OBL].apply(presente)
    detalle = [(df.at[i, "rid"], c) for i in df.index for c in OBL if not pres.at[i, c]]
    presentes = int(pres.to_numpy().sum())
    return {"num": presentes, "den": int(pres.size), "detalle": detalle,
            "completos": int(pres.all(axis=1).sum()), "registros": len(df)}

c = completitud(lote)
resumen("completitud (celdas presentes / esperadas)", c)
for rid, columna in c["detalle"]:
    print("  falta:", rid, columna)
print("registros completos:", c["completos"], "/", c["registros"], "=",
      pct(c["completos"], c["registros"]))
pres = lote[OBL].apply(presente)
por_columna = pd.DataFrame({"presentes": pres.sum(), "registros": len(lote)})
por_columna["porcentaje"] = [pct(n, d) for n, d in
                             zip(por_columna["presentes"], por_columna["registros"])]
print(por_columna.to_string())
```

```text
completitud (celdas presentes / esperadas): 98 / 104 = 94.2
  falta: C03 email
  falta: C05 TotalCharges
  falta: C06 email
  falta: C07 tenure
  falta: C08 gender
  falta: C08 MonthlyCharges
registros completos: 8 / 13 = 61.5
                presentes  registros  porcentaje
customerID             13         13       100.0
gender                 12         13        92.3
Contract               13         13       100.0
tenure                 12         13        92.3
MonthlyCharges         12         13        92.3
TotalCharges           12         13        92.3
email                  11         13        84.6
Churn                  13         13       100.0
```

**Ejemplo desarrollado.** Las celdas esperadas son 13 registros × 8 columnas = 104. Faltan 6: el correo de C03 (cadena vacía) y de C06, `TotalCharges` de C05, `tenure` de C07, y `gender` y `MonthlyCharges` de C08. Presentes: 104 − 6 = 98.

- Completitud de celdas = 98 / 104 = 0,9423, es decir, 94,2 %.
- Registros completos: 5 registros tienen al menos un faltante (C03, C05, C06, C07, C08), así que 13 − 5 = 8 completos y 8 / 13 = 0,6154, es decir, 61,5 %.
- Por columna, `email` es la más débil: 11 / 13 = 84,6 %.

Las dos cifras responden preguntas distintas: casi 94 % de las celdas está presente, pero solo seis de cada diez registros están completos. Para un modelo que descarta filas incompletas, la segunda cifra es la relevante.

### Consistencia (Consistency)

La consistencia exige coherencia entre datos y entre sistemas, sin contradicciones. El libro da ejemplos (fechas distintas en dos sistemas, una fecha de salida anterior a la de entrada) y técnicas: reglas de integridad lógica, comparación entre sistemas y diccionarios o catálogos («Adquisición, gestión y gobernanza de datos», pp. 57-58).

| Elemento | Contenido |
|---|---|
| Definición | Ausencia de contradicciones entre atributos del mismo registro o entre fuentes (`consistencia-datos`) |
| Propósito | Detectar combinaciones imposibles que cada campo, por separado, no revela |
| Regla (elaboración propia) | Si `tenure` = 0 entonces `TotalCharges` = 0; si `tenure` ≥ 1 entonces `TotalCharges` ≥ `MonthlyCharges` |
| Numerador | Registros evaluables que cumplen la regla |
| Denominador | Registros evaluables: los tres atributos de la regla están presentes y son numéricos |
| Fórmula | consistencia = registros conformes / registros evaluables × 100 |
| Interpretación | Qué fracción de los registros que se pudieron examinar es coherente |
| Limitaciones | Una regla de consistencia no prueba exactitud: un registro puede ser coherente y falso; la regla es una simplificación didáctica |
| Errores frecuentes | Contar los no evaluables como conformes o como no conformes sin decirlo; escribir reglas que se contradicen con casos legítimos |

```python
def estado_consistencia(fila):
    t, m = num(fila["tenure"]), num(fila["MonthlyCharges"])
    total = num(fila["TotalCharges"])
    if t is None or m is None or total is None:
        return "no evaluable"
    conforme = total == 0 if t == 0 else total >= m
    return "conforme" if conforme else "no conforme"

def consistencia(df):
    estado = df.apply(estado_consistencia, axis=1)
    conformes = int((estado == "conforme").sum())
    evaluables = int(estado.isin(["conforme", "no conforme"]).sum())
    detalle = {e: list(df.loc[estado == e, "rid"])
               for e in ["no conforme", "no evaluable"]}
    return {"num": conformes, "den": evaluables, "detalle": detalle}

k = consistencia(lote)
resumen("consistencia (conformes / evaluables)", k)
for estado, filas in k["detalle"].items():
    print(estado + ":", ", ".join(filas))
```

```text
consistencia (conformes / evaluables): 8 / 9 = 88.9
no conforme: C11
no evaluable: C05, C07, C08, C12
```

**Ejemplo desarrollado.** Los registros C05 (sin `TotalCharges`), C07 (sin `tenure`), C08 (sin `MonthlyCharges`) y C12 (`TotalCharges` no numérico) **no pueden evaluarse**: faltan o no son números. Los otros 9 sí. C11 incumple porque con `tenure` 24 se espera un total acumulado de al menos 80,00 y el registro trae 45,00. C09 cumple: `tenure` 0 y total 0,00.

- Consistencia = 8 / 9 = 0,8889, es decir, 88,9 %.
- Si C07·2 (que sí es evaluable y conforme) saliera del lote, el cociente bajaría a 7 / 8 = 87,5 %. Esa es la lección sobre denominadores que reaparece en el reporte antes y después (sección 22–23).

### Ampliación de literatura externa: validez, unicidad y oportunidad

Estas tres dimensiones (`validez-datos`, `unicidad-datos` y `oportunidad-datos`) no están desarrolladas por el libro; aparecen en marcos como DAMA-DMBOK y en Wang y Strong (1996). Se muestran para completar el mapa y porque la validez y la unicidad se usan después en el laboratorio.

| Elemento | Validez | Unicidad | Oportunidad |
|---|---|---|---|
| Definición | El valor respeta formato, tipo y dominio permitidos | Cada entidad del mundo real aparece una sola vez | El dato está disponible y actualizado cuando se necesita |
| Regla | Presente y conforme a su patrón o catálogo | La clave identifica a un único registro | El dato llega dentro de la ventana acordada |
| Numerador | Celdas presentes válidas | Claves distintas | Registros disponibles dentro de la ventana |
| Denominador | Celdas presentes | Registros | Registros esperados |
| Limitaciones | Válido no es exacto: `45.30` y `42.30` son igualmente válidos | Dos filas con la misma clave pueden diferir, y la unicidad no dice cuál es la correcta | Requiere marcas de tiempo de llegada, que este lote no trae |

```python
EMAIL = r"[^@\s]+@[^@\s]+\.[^@\s]+"
PATRONES = {"customerID": r"C\d{2}", "tenure": r"\d+", "MonthlyCharges": r"\d+\.\d{2}",
            "TotalCharges": r"\d+\.\d{2}", "email": EMAIL}

def es_valido(columna, valor):
    if columna in dominios:
        return valor in dominios[columna]
    return re.fullmatch(PATRONES[columna], valor) is not None

def validez(df):
    pres = df[OBL].apply(presente)
    malas = [(df.at[i, "rid"], c, df.at[i, c]) for i in df.index for c in OBL
             if pres.at[i, c] and not es_valido(c, df.at[i, c])]
    evaluadas = int(pres.to_numpy().sum())
    return {"num": evaluadas - len(malas), "den": evaluadas, "detalle": malas}

def unicidad(df):
    claves = df["customerID"]
    repetidas = sorted(set(claves[claves.duplicated(keep=False)]))
    return {"num": int(claves.nunique()), "den": len(df), "detalle": repetidas}

v, u = validez(lote), unicidad(lote)
resumen("validez (validas / presentes)", v)
for fila in v["detalle"]:
    print("  invalida:", fila)
resumen("unicidad (claves distintas / registros)", u)
print("  claves repetidas:", u["detalle"])
```

```text
validez (validas / presentes): 95 / 98 = 96.9
  invalida: ('C09', 'email', 'c09correo.test')
  invalida: ('C10', 'Contract', 'Three year')
  invalida: ('C12', 'TotalCharges', '1O5.20')
unicidad (claves distintas / registros): 12 / 13 = 92.3
  claves repetidas: ['C07']
```

**Validez.** Se evalúan solo las celdas presentes: 98. Fallan tres: el correo de C09 (sin `@`), el contrato `Three year` de C10 (fuera del catálogo) y el total `1O5.20` de C12 (contiene la letra O). Validez = 95 / 98 = 0,9694, es decir, 96,9 %. Las celdas ausentes no cuentan aquí porque ya penalizan la completitud; así cada defecto se mide una sola vez.

**Unicidad.** Las 13 filas tienen 12 claves distintas porque C07 aparece dos veces, con `tenure` y correo diferentes. Unicidad = 12 / 13 = 0,9231, es decir, 92,3 %. No se puede resolver el conflicto con el dato mismo: hay que investigar cuál fila es la vigente.

**Oportunidad.** El lote no registra cuándo llegó cada fila, así que no se calcula ningún valor. Solo se muestra la fórmula, que se aplicaría con una marca de tiempo de llegada y una ventana acordada, por ejemplo «el lote semanal llega antes del lunes».

### ISO/IEC 25012: un modelo, no una fórmula

ISO/IEC 25012:2008 es un **modelo de calidad de datos** que define 15 características y las clasifica según su perspectiva. Es la referencia que menciona el libro para la primera verificación («Adquisición, gestión y gobernanza de datos», p. 56). Se nombran a continuación sin atribuirles fórmulas, umbrales ni certificaciones.

| Perspectiva | Características |
|---|---|
| Inherente (propia del dato) | Exactitud, completitud, consistencia, credibilidad, actualidad |
| Inherente y dependiente del sistema | Accesibilidad, conformidad, confidencialidad, eficiencia, precisión, trazabilidad, comprensibilidad |
| Dependiente del sistema | Disponibilidad, portabilidad, recuperabilidad |

El libro cita tres: exactitud, completitud y consistencia. Las demás son **ampliación de literatura externa**. Las fórmulas, los umbrales y las categorías «no evaluable» de esta guía son operativos de una organización ficticia, no provienen de la norma (`iso-25012`). La norma tampoco fija cuánta calidad es «suficiente»: eso lo decide cada organización según el propósito.

### Ejercicios y preguntas

- **1.** Con el lote de trabajo, calcula la completitud de celdas si `telefono` fuera obligatoria (nueve columnas obligatorias). **Respuesta:** `telefono` está presente en 8 de 13, de modo que las celdas presentes serían 98 + 8 = 106 sobre 13 × 9 = 117, es decir, 90,6 %. El ejercicio muestra que declarar una columna obligatoria cambia el denominador, y por eso la política debe fijarse antes de medir.
- **2.** Un colega afirma «el lote tiene 100 % de exactitud porque todos los contratos tienen formato correcto». ¿Qué dimensión confunde? **Respuesta:** confunde validez con exactitud. El formato correcto (validez) no garantiza que el valor sea el verdadero; C04 y C06 tienen formatos correctos y valores distintos de los contratos.
- **3.** **Pregunta:** ¿por qué la consistencia de C07 es «no evaluable» y no «no conforme»? **Respuesta:** porque a C07 le falta `tenure`; no se puede aplicar la regla. Declararla «no conforme» afirmaría una contradicción que no se observó, y declararla «conforme» afirmaría un cumplimiento que no se comprobó.

===
## 10–11. Indicadores: regla, numerador, denominador y no evaluables

**Resultado de aprendizaje:** construir un indicador de calidad con todos sus elementos y tratar los registros que no se pueden evaluar sin ocultarlos. Referencia: diapositivas 10 y 11; «Adquisición, gestión y gobernanza de datos», pp. 41 y 57.

### Anatomía de un indicador

Una regla de calidad (`regla-calidad`) es una condición verificable sobre un dato. Un indicador de calidad (`indicador-calidad`) resume cuántos registros la cumplen. El libro menciona indicadores como el porcentaje de nulos por columna o la proporción de registros incompletos, y señala que el marco de gobernanza define las métricas («Adquisición, gestión y gobernanza de datos», pp. 41 y 57). La **ficha** que usa la clase para cada indicador es de elaboración didáctica propia.

| Elemento | Pregunta | Ejemplo (consistencia) |
|---|---|---|
| Regla | ¿Qué condición se verifica? | `tenure` = 0 implica total = 0; `tenure` ≥ 1 implica total ≥ cargo mensual |
| Población | ¿Qué registros se examinan? | Los 13 registros del lote |
| Evaluables (denominador) | ¿Cuáles se pueden examinar? | Los que tienen los tres atributos numéricos: 9 |
| Conformes (numerador) | ¿Cuáles la cumplen? | 8 |
| Fórmula | ¿Cómo se calcula? | 8 / 9 × 100 = 88,9 % |
| Umbral | ¿Qué mínimo se acepta? | 95 % (ilustrativo, sección 13–14) |
| Criticidad | ¿Qué pasa si falla? | Alta |
| Responsable | ¿Quién responde? | Data Steward (sección 24–25) |

El código siguiente reúne las cinco dimensiones del lote en una tabla con numerador, denominador y porcentaje. Esta tabla es el insumo del Quality Gate.

```python
def indicadores(df):
    filas = [("completitud", completitud(df)), ("validez", validez(df)),
             ("consistencia", consistencia(df)), ("exactitud", exactitud(df)),
             ("unicidad", unicidad(df))]
    tabla = pd.DataFrame([(n, r["num"], r["den"], pct(r["num"], r["den"]))
                          for n, r in filas],
                         columns=["dimension", "numerador", "denominador", "porcentaje"])
    return tabla.set_index("dimension")

antes = indicadores(lote)
print(antes.to_string())
```

```text
              numerador  denominador  porcentaje
dimension
completitud          98          104        94.2
validez              95           98        96.9
consistencia          8            9        88.9
exactitud             5            8        62.5
unicidad             12           13        92.3
```

### Registros no evaluables

Un registro es **no evaluable** (`registro-no-evaluable`) para una regla cuando no se puede decidir si la cumple, porque falta un dato que la regla necesita o porque no hay referencia. Es un tercer estado, distinto de «conforme» y «no conforme». Ignorarlo cambia el indicador; esconderlo cambia la conclusión.

| Estado | Significa | Entra al denominador | Ejemplo |
|---|---|---|---|
| Conforme | Se evaluó y cumple | Sí | C01 en consistencia |
| No conforme | Se evaluó y no cumple | Sí | C11 en consistencia |
| No evaluable | No se pudo evaluar | No, pero se reporta aparte | C05, C07, C08 y C12 en consistencia |

La siguiente prueba muestra cuánto depende el resultado de cómo se trate a los cuatro no evaluables de consistencia.

```python
k = consistencia(lote)
conformes, evaluables = k["num"], k["den"]
sin_evaluar = len(k["detalle"]["no evaluable"])
total = evaluables + sin_evaluar
print("excluidos y reportados:", conformes, "/", evaluables, "=", pct(conformes, evaluables))
print("contados como conformes:", conformes + sin_evaluar, "/", total, "=",
      pct(conformes + sin_evaluar, total))
print("contados como no conformes:", conformes, "/", total, "=", pct(conformes, total))
```

```text
excluidos y reportados: 8 / 9 = 88.9
contados como conformes: 12 / 13 = 92.3
contados como no conformes: 8 / 13 = 61.5
```

El tratamiento declarado por la clase es el primero: los no evaluables se excluyen del denominador **y se reportan aparte**. Con esta política, 88,9 % significa «de los 9 registros que pudimos examinar, 8 cumplen», acompañado de «y 4 no se pudieron examinar». Las otras dos opciones producen 92,3 % y 61,5 %, cifras sin base: la primera asume un cumplimiento que nadie comprobó y la segunda una falla que nadie observó.

### Resultado y cobertura son cifras distintas

En la exactitud el denominador son los registros verificables, y la parte del lote que se pudo verificar es la **cobertura de verificación**. Un 100 % de exactitud con 10 % de cobertura es un dato débil; un 62,5 % con 61,5 % de cobertura dice algo concreto sobre una parte del lote y nada sobre el resto. Por eso la ficha de exactitud siempre reporta las dos cifras.

### Casos límite

- **Denominador cero (0/0).** No hay evaluables; el indicador no se puede calcular. No es 0 % ni 100 %: es «sin datos». La función `pct` devuelve `None` y el Quality Gate lo trata aparte (sección 13–14).
- **Regla inválida.** Si la regla está mal escrita (una columna inexistente, conformes mayores que evaluados), el resultado no es confiable y debe señalarse como regla inválida, no como aprobado ni como falla de datos.

### Ejercicios y preguntas

- **1.** Un indicador de completitud tiene 98 celdas presentes. Si el equipo agrega por error una columna opcional con 5 vacíos al denominador, ¿qué ocurre? **Respuesta:** el denominador crece en 13 celdas y el numerador en 8 (celdas presentes de esa columna), de modo que el indicador baja por una columna que la política no exige. Por eso se declara primero qué es obligatorio.
- **2.** **Pregunta:** ¿por qué se reportan por separado los no evaluables en lugar de ignorarlos? **Respuesta:** porque su número es parte de la evidencia: 4 de 13 registros sin evaluar en consistencia indican un problema de completitud que el indicador de consistencia no refleja.

===
## 12. Laboratorio de dimensiones

**Resultado de aprendizaje:** inspeccionar qué registros explican cada indicador y comprobar cómo cambia un indicador al corregir un valor o quitar una fila. Referencia: diapositiva 12 (simulación `#dimLab`).

### Qué hace la simulación

En la diapositiva 12 se cambia la dimensión y se inspeccionan los registros conformes, no conformes y no evaluables. La simulación y esta guía usan los mismos datos y el mismo cálculo. Declara sus límites: usa un lote sintético pequeño y reglas fijas; no sustituye el diagnóstico de un conjunto real. A continuación se reproduce la inspección en código: una matriz de registros por dimensión.

```python
def matriz(df):
    pres = df[OBL].apply(presente)
    invalidos = {rid for rid, _, _ in validez(df)["detalle"]}
    cons = consistencia(df)["detalle"]
    discrepan = {rid for rid, _ in exactitud(df)["detalle"]}
    repetida = df["customerID"].duplicated(keep=False)
    filas = []
    for i in df.index:
        rid = df.at[i, "rid"]
        if rid in cons["no conforme"]:
            c = "no conforme"
        else:
            c = "no evaluable" if rid in cons["no evaluable"] else "ok"
        if df.at[i, "customerID"] not in ref.index:
            x = "sin ref."
        else:
            x = "discrepa" if rid in discrepan else "ok"
        filas.append({"rid": rid, "completitud": "ok" if pres.loc[i].all() else "falta",
                      "validez": "invalido" if rid in invalidos else "ok",
                      "consistencia": c, "exactitud": x,
                      "unicidad": "repetida" if repetida[i] else "ok"})
    return pd.DataFrame(filas).set_index("rid")

print(matriz(lote).to_string())
```

```text
      completitud   validez  consistencia exactitud  unicidad
rid
C01            ok        ok            ok        ok        ok
C02            ok        ok            ok        ok        ok
C03         falta        ok            ok        ok        ok
C04            ok        ok            ok  discrepa        ok
C05         falta        ok  no evaluable  sin ref.        ok
C06         falta        ok            ok  discrepa        ok
C07         falta        ok  no evaluable  sin ref.  repetida
C08         falta        ok  no evaluable  sin ref.        ok
C09            ok  invalido            ok        ok        ok
C10            ok  invalido            ok  discrepa        ok
C11            ok        ok   no conforme        ok        ok
C12            ok  invalido  no evaluable  sin ref.        ok
C07·2          ok        ok            ok  sin ref.  repetida
```

Cada columna se lee con su propio criterio. C07 y C07·2 son «repetida» en unicidad, y «sin ref.» en exactitud porque no están en la referencia. C11 es el único «no conforme» de consistencia. Nótese que un mismo registro puede estar bien en una dimensión y mal en otra: C04 es «ok» en completitud, validez y consistencia, y aun así «discrepa» en exactitud.

### Experimentos con una copia

Los experimentos siguientes trabajan sobre copias del lote, nunca sobre el original (principio de la Clase 02).

```python
copia = lote.copy()
copia.loc[copia["rid"] == "C09", "email"] = "c09@correo.test"
v = validez(copia)
print("experimento A, corregir el correo de C09")
print("  validez:", v["num"], "/", v["den"], "=", pct(v["num"], v["den"]))
print("  98 % exacto?", Fraction(v["num"], v["den"]) >= Fraction(98, 100))

copia = lote[lote["rid"] != "C07·2"]
u, k = unicidad(copia), consistencia(copia)
print("experimento B, quitar la fila repetida C07·2")
print("  unicidad:", u["num"], "/", u["den"], "=", pct(u["num"], u["den"]))
print("  consistencia:", k["num"], "/", k["den"], "=", pct(k["num"], k["den"]))
```

```text
experimento A, corregir el correo de C09
  validez: 96 / 98 = 98.0
  98 % exacto? False
experimento B, quitar la fila repetida C07·2
  unicidad: 12 / 12 = 100.0
  consistencia: 7 / 8 = 87.5
```

El experimento A produce 96 / 98, que se muestra como 98,0 % porque se redondea a un decimal, pero **no alcanza** el 98 % exacto (la fracción vale 97,96 %). Por eso la comparación con un umbral se hace con la fracción exacta y no con el número redondeado. El experimento B mejora la unicidad (12 / 12 = 100 %) pero **empeora** la consistencia (7 / 8 = 87,5 %): la fila retirada era conforme y salía del denominador. Una mejora en una dimensión puede tener un efecto de denominador en otra; por eso se revalida todo después de cada cambio.

### Ejercicios y preguntas

- **1.** Con la matriz, ¿qué registros afectan a más de una dimensión? **Respuesta:** C07 (completitud, consistencia, exactitud y unicidad), C12 (validez y consistencia), C08 y C05 (completitud y consistencia), entre otros. La matriz permite priorizar: un registro que falla en varias dimensiones suele merecer atención primero.
- **2.** **Pregunta:** ¿por qué corregir el correo de C09 no basta para «pasar» una regla de validez con umbral 98 %? **Respuesta:** porque 96 / 98 es 97,96 %; el redondeo a 98,0 % engaña. La decisión debe basarse en la fracción exacta.

===
## 13–14. Umbrales, criticidad y Quality Gates

**Resultado de aprendizaje:** decidir si un lote pasa o se detiene aplicando umbrales y criticidad, sin que un promedio oculte una regla crítica. Referencia: diapositivas 13 y 14 (simulación `#gateSim`).

### Tres elementos de una decisión

Un indicador por sí solo no decide nada. Para decidir hacen falta tres elementos, todos de **elaboración didáctica propia** de la clase y no de la literatura institucional ni de ISO/IEC 25012:

- **Umbral de aceptación** (`umbral-aceptacion`): el mínimo que el indicador debe alcanzar. Se compara con «mayor o igual», de modo que un resultado exactamente igual al umbral **pasa**.
- **Criticidad** (`criticidad-regla`): cuánto daño causa que la regla falle. Una regla crítica que falla bloquea el lote (`FAIL_CRITICA`) aunque las demás cumplan.
- **Quality Gate** (`quality-gate`, puerta de calidad): el punto del proceso donde se aplican las reglas, umbrales y criticidades. El lote pasa (`PASS`) solo si todas las reglas cumplen su umbral; si falla una regla crítica el resultado es `FAIL_CRITICA` (bloqueo, sin compensación por promedio); si solo fallan reglas no críticas el resultado es `FAIL`: el lote no se acepta automáticamente y su uso solo puede autorizarlo el Data Owner como excepción documentada (decisión de gobernanza, no resultado del gate).

Los umbrales de la clase son **ilustrativos** y pertenecen a una organización ficticia; en una organización real los fija el Data Owner según el propósito y el riesgo.

| Dimensión | Umbral mínimo (ilustrativo) | Criticidad | Por qué |
|---|---|---|---|
| Completitud | 95 % | Alta | Faltantes limitan análisis, pero algunos se pueden solicitar al origen |
| Validez | 98 % | Media | Los formatos inválidos suelen detectarse y corregirse con facilidad |
| Consistencia | 95 % | Alta | Una contradicción cuestiona la fiabilidad del registro completo |
| Exactitud | 95 % | Crítica | Un dato falso con apariencia válida contamina las decisiones |
| Unicidad | 100 % | Crítica | Una clave repetida corrompe uniones, conteos y totales |
| Integridad referencial | 100 % | Crítica | Una factura sin cliente no se puede atribuir a nadie |

### Un Quality Gate en código

La función `gate` devuelve el estado de una regla. Compara con la fracción exacta, no con el porcentaje redondeado, y distingue cuatro estados: `PASS`, `FAIL`, `SIN_DATOS` (denominador 0) y `REGLA_INVALIDA` (conteos imposibles o umbral fuera de 0 a 100).

```python
umbrales = {"completitud": (95.0, "alta"), "validez": (98.0, "media"),
            "consistencia": (95.0, "alta"), "exactitud": (95.0, "crítica"),
            "unicidad": (100.0, "crítica")}

def gate(conformes, evaluados, minimo):
    if conformes < 0 or evaluados < 0 or conformes > evaluados or not 0 <= minimo <= 100:
        return "REGLA_INVALIDA"
    if evaluados == 0:
        return "SIN_DATOS"
    exacto = 100 * Fraction(conformes, evaluados)
    return "PASS" if exacto >= Fraction(str(minimo)) else "FAIL"

casos = {"igual al umbral (10/10, minimo 100)": gate(10, 10, 100.0),
         "bajo el umbral por redondeo (96/98, minimo 98)": gate(96, 98, 98.0),
         "sin evaluables (0/0)": gate(0, 0, 95.0),
         "regla invalida (5 conformes de 4)": gate(5, 4, 95.0)}
for nombre, estado in casos.items():
    print(f"{nombre}: {estado}")
```

```text
igual al umbral (10/10, minimo 100): PASS
bajo el umbral por redondeo (96/98, minimo 98): FAIL
sin evaluables (0/0): SIN_DATOS
regla invalida (5 conformes de 4): REGLA_INVALIDA
```

Cada caso ilustra una decisión de diseño:

- **Igual al umbral.** 10 / 10 = 100 % con mínimo 100 % pasa, porque el criterio es «mayor o igual».
- **Redondeo.** 96 / 98 se muestra como 98,0 %, pero vale 97,96 % y no alcanza 98 %. Comparar con el valor redondeado daría un aprobado falso.
- **0/0.** Sin registros evaluables no hay indicador. Aprobar sería afirmar algo que no se midió; el estado explícito `SIN_DATOS` obliga a un humano a decidir.
- **Regla inválida.** Cinco conformes de cuatro evaluados es imposible: la regla está mal escrita. Se señala como inválida y no como aprobada ni reprobada.

### Decidir un lote con varias reglas

El estado del lote combina los de sus reglas con una política didáctica: pasa (`PASS`) solo si todas las reglas cumplen su umbral; si alguna regla **crítica** no pasa, el resultado es `FAIL_CRITICA` aunque el promedio de los indicadores sea alto; si solo fallan reglas no críticas, el resultado es `FAIL` y el lote no se acepta automáticamente (su uso solo puede autorizarlo el Data Owner como excepción documentada, una decisión de gobernanza y no un resultado del gate).

```python
def gate_lote(tabla):
    filas = []
    for dim, n, d, p in zip(tabla.index, tabla["numerador"], tabla["denominador"],
                            tabla["porcentaje"]):
        minimo, criticidad = umbrales[dim]
        filas.append((dim, p, minimo, criticidad, gate(int(n), int(d), minimo)))
    res = pd.DataFrame(filas, columns=["dimension", "porcentaje", "minimo",
                                       "criticidad", "resultado"]).set_index("dimension")
    if (res["resultado"] == "REGLA_INVALIDA").any():
        estado = "REGLA_INVALIDA"
    elif ((res["criticidad"] == "crítica") & (res["resultado"] != "PASS")).any():
        estado = "FAIL_CRITICA"
    elif (res["resultado"] != "PASS").any():
        estado = "FAIL"
    else:
        estado = "PASS"
    return res, estado

res_antes, estado_antes = gate_lote(antes)
print(res_antes.to_string())
print("estado del lote:", estado_antes)
```

```text
              porcentaje  minimo criticidad resultado
dimension
completitud         94.2    95.0       alta      FAIL
validez             96.9    98.0      media      FAIL
consistencia        88.9    95.0       alta      FAIL
exactitud           62.5    95.0    crítica      FAIL
unicidad            92.3   100.0    crítica      FAIL
estado del lote: FAIL_CRITICA
```

Las cinco reglas del lote original fallan, y dos de ellas son críticas (exactitud y unicidad): el estado es `FAIL_CRITICA` y el lote no avanza. Para ver por qué el promedio engaña se construye un caso hipotético en el que cuatro dimensiones son perfectas y la exactitud conserva su 5 / 8.

```python
hip = pd.DataFrame({"numerador": [104, 98, 9, 5, 13], "denominador": [104, 98, 9, 8, 13]},
                   index=antes.index)
hip["porcentaje"] = [pct(n, d) for n, d in zip(hip["numerador"], hip["denominador"])]
res_hip, estado_hip = gate_lote(hip)
print("promedio de los indicadores:", round(float(hip["porcentaje"].mean()), 1))
print(res_hip["resultado"].to_string())
print("estado del lote:", estado_hip)
```

```text
promedio de los indicadores: 92.5
dimension
completitud     PASS
validez         PASS
consistencia    PASS
exactitud       FAIL
unicidad        PASS
estado del lote: FAIL_CRITICA
```

El promedio es 92,5 %: parece aceptable. Pero la exactitud, una regla crítica, quedó en 62,5 % y el estado es `FAIL_CRITICA`. **Un promedio compensa una regla débil con las fuertes; un Quality Gate no debe permitirlo**, porque un dato falso no se arregla con muchos datos correctos. Por eso la criticidad existe.

### Cómo usar la simulación

La diapositiva 14 permite activar anomalías, elegir una regla, mover el umbral y cambiar la criticidad, y recorrer seis escenarios. Declara sus límites: usa una política de decisión fija y datos sintéticos. Ejercicio sugerido: busca el escenario en que el promedio es alto y el lote igual se detiene, y explica por qué.

### Ejercicios y preguntas

- **1.** Una regla de completitud tiene 190 conformes de 200 evaluados y umbral 95 %. ¿Pasa? **Respuesta:** 190 / 200 = 95 % exacto, es igual al umbral y por tanto **pasa**. Si fueran 189, valdría 94,5 % y fallaría.
- **2.** **Pregunta:** ¿por qué `SIN_DATOS` no es un aprobado? **Respuesta:** porque no se evaluó nada. Aprobar un lote sin evaluables convertiría la ausencia de evidencia en evidencia de calidad.
- **3.** **Pregunta:** si la unicidad (crítica) falla pero el promedio supera el 95 %, ¿se libera el lote? **Respuesta:** no. Una regla crítica fallida bloquea el lote (`FAIL_CRITICA`) sin importar el promedio.

===
## 15–16. Integridad de datos: claves y restricciones

**Resultado de aprendizaje:** reconocer los cuatro tipos de integridad, expresarlos como restricciones en SQL (SQLite) y detectarlos con consultas y con pandas. Referencia: diapositivas 15 y 16; «Adquisición, gestión y gobernanza de datos», pp. 43-44 y 95.

### Integridad de datos

El glosario del libro define la integridad como la propiedad de que los datos no se alteren indebidamente y se mantengan completos y confiables en el tiempo («Adquisición, gestión y gobernanza de datos», p. 95). Entre las medidas, el libro menciona reglas de validación de longitud, obligatoriedad y consistencia, y auditoría periódica con trazabilidad (pp. 43-44). La integridad (`integridad-datos`) es, entonces, una propiedad que se **protege** con reglas; la calidad es una propiedad que se **mide** con indicadores. Ambas se solapan, pero no son lo mismo.

### Cuatro tipos de integridad

**Ampliación de literatura externa.** La clasificación en integridad de entidad, referencial, de dominio y semántica proviene de la teoría de bases de datos relacionales (Elmasri y Navathe, 2016). El libro no la desarrolla.

| Tipo | Idea | Mecanismo SQL | Ejemplo del lote |
|---|---|---|---|
| Entidad | Cada registro tiene una clave única y no nula | `PRIMARY KEY`, `NOT NULL` | C07 aparece dos veces |
| Referencial | Toda clave foránea apunta a un registro existente | `FOREIGN KEY ... REFERENCES` | F007 apunta a C99, que no existe |
| Dominio | El valor pertenece al conjunto permitido | `CHECK`, tipos, catálogos | `Three year` de C10; monto −12,00 de F009 |
| Semántica y reglas de negocio | El dato respeta el significado y las reglas de la organización | `CHECK` entre columnas, disparadores, consultas | C11 con total menor que el cargo mensual; F002 con monto distinto del cargo |

Identificadores en la biblioteca: `integridad-entidad`, `integridad-referencial`, `integridad-dominio` e `integridad-semantica`. Términos asociados: clave primaria (`clave-primaria`), clave foránea (`clave-foranea`), restricción (`restriccion-datos`) y registro huérfano (`registro-huerfano`), que es un registro hijo cuya clave foránea no tiene padre.

### Restricciones SQL en SQLite

Se crea una base en memoria. SQLite no aplica claves foráneas salvo que se active `PRAGMA foreign_keys`.

```python
con = sqlite3.connect(":memory:")
con.execute("PRAGMA foreign_keys = ON")
```

La tabla `clientes` declara las cuatro integridades que un esquema puede expresar. Cada restricción se nombra para que el error sea legible.

```sql
CREATE TABLE clientes (
    customerID     TEXT NOT NULL PRIMARY KEY,
    gender         TEXT NOT NULL
        CONSTRAINT ck_gender CHECK (gender IN ('Female', 'Male')),
    Contract       TEXT NOT NULL CONSTRAINT ck_contract
        CHECK (Contract IN ('Month-to-month', 'One year', 'Two year')),
    tenure         INTEGER NOT NULL CONSTRAINT ck_tenure CHECK (tenure >= 0),
    MonthlyCharges REAL NOT NULL CONSTRAINT ck_cargo CHECK (MonthlyCharges >= 0),
    TotalCharges   REAL NOT NULL CONSTRAINT ck_total_numerico
        CHECK (typeof(TotalCharges) IN ('real', 'integer')),
    email          TEXT NOT NULL CONSTRAINT ck_email CHECK (email LIKE '_%@_%._%'),
    telefono       TEXT,
    Churn          TEXT NOT NULL CONSTRAINT ck_churn CHECK (Churn IN ('Yes', 'No')),
    CONSTRAINT ck_semantica CHECK (
        (tenure = 0 AND TotalCharges = 0)
        OR (tenure >= 1 AND TotalCharges >= MonthlyCharges))
);

CREATE TABLE facturas (
    factura    TEXT NOT NULL PRIMARY KEY,
    customerID TEXT NOT NULL REFERENCES clientes (customerID),
    fecha      TEXT NOT NULL
        CHECK (fecha GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
    monto      REAL NOT NULL CONSTRAINT ck_monto CHECK (monto > 0)
);
```

Detalles que conviene notar. `TEXT PRIMARY KEY` en SQLite admite nulos por una peculiaridad histórica, de modo que se agrega `NOT NULL` explícito. Un `CHECK` **se considera cumplido cuando su resultado es nulo**: por eso la obligatoriedad se declara con `NOT NULL` y no solo con `CHECK`. La columna `TotalCharges` tiene afinidad numérica, pero SQLite conserva como texto lo que no puede convertir (`1O5.20`); la restricción `typeof` lo detecta. El teléfono es opcional y no lleva restricción.

### Qué rechaza el esquema

Se intenta cargar el lote fila por fila. Cada rechazo muestra qué restricción actuó.

```python
orden = ["customerID", "gender", "Contract", "tenure", "MonthlyCharges", "TotalCharges",
         "email", "telefono", "Churn"]
INSERTAR = "INSERT INTO clientes VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"

def cargar(conexion, df):
    resultado = []
    for rid, fila in zip(df["rid"], df[orden].itertuples(index=False, name=None)):
        try:
            conexion.execute(INSERTAR, fila)
            resultado.append((rid, "aceptada"))
        except sqlite3.IntegrityError as error:
            resultado.append((rid, str(error)))
    return resultado

for rid, mensaje in cargar(con, lote):
    print(f"{rid:6}", mensaje)
print("repetir C07·2:", cargar(con, lote[lote["rid"] == "C07·2"])[0][1])
```

```text
C01    aceptada
C02    aceptada
C03    CHECK constraint failed: ck_email
C04    aceptada
C05    NOT NULL constraint failed: clientes.TotalCharges
C06    NOT NULL constraint failed: clientes.email
C07    NOT NULL constraint failed: clientes.tenure
C08    NOT NULL constraint failed: clientes.gender
C09    CHECK constraint failed: ck_email
C10    CHECK constraint failed: ck_contract
C11    CHECK constraint failed: ck_semantica
C12    CHECK constraint failed: ck_total_numerico
C07·2  aceptada
repetir C07·2: UNIQUE constraint failed: clientes.customerID
```

Se aceptan C01, C02, C04 y C07·2; se rechazan las demás. Tres lecciones surgen del resultado:

- **1.** Las restricciones protegen la **entidad, el dominio y la semántica** del esquema: el segundo intento de insertar la fila C07·2 falla por clave duplicada, y C11 y C10 son rechazadas por la regla semántica y el dominio.
- **2.** **C04 fue aceptada con un cargo equivocado** (42,30 en lugar de 45,30). Ninguna restricción detecta un valor bien formado pero falso. La integridad no sustituye a la exactitud; hace falta la referencia.
- **3.** Un rechazo es una **decisión**: lo que el esquema detiene hay que dirigirlo (corregir, aislar, rechazar o investigar), no solo descartarlo. Es el tema de la sección 17–18.

### Integridad referencial en las facturas

Para aislar el efecto de la clave foránea se crea una segunda base cuya tabla de clientes solo contiene los identificadores del lote, y se reutiliza la definición real de `facturas`.

```python
consulta = "SELECT sql FROM sqlite_master WHERE name = 'facturas'"
ddl_facturas = con.execute(consulta).fetchone()[0]
con2 = sqlite3.connect(":memory:")
con2.execute("PRAGMA foreign_keys = ON")
con2.execute("CREATE TABLE clientes (customerID TEXT NOT NULL PRIMARY KEY)")
con2.executemany("INSERT INTO clientes VALUES (?)", [(c,) for c in lote["customerID"].unique()])
con2.execute(ddl_facturas)
for fila in facturas.itertuples(index=False, name=None):
    try:
        con2.execute("INSERT INTO facturas VALUES (?, ?, ?, ?)", fila)
        estado = "aceptada"
    except sqlite3.IntegrityError as error:
        estado = str(error)
    print(fila[0], "->", estado)
```

```text
F001 -> aceptada
F002 -> aceptada
F003 -> aceptada
F004 -> aceptada
F005 -> aceptada
F006 -> aceptada
F007 -> FOREIGN KEY constraint failed
F008 -> NOT NULL constraint failed: facturas.customerID
F009 -> CHECK constraint failed: ck_monto
```

F007 viola la clave foránea (el cliente C99 no existe); F008 viola `NOT NULL` (clave foránea vacía); F009 viola el dominio del monto. **F002 se acepta**: su monto de 59,95 difiere del cargo mensual de C02 (56,95), pero ninguna restricción simple compara tablas. Esa es una **regla de negocio** y se detecta con una consulta o un disparador.

### Detección con consultas SQL

Cuando la base ya no puede rechazar (porque los datos llegaron antes que las restricciones, o desde un archivo), se detecta con consultas. Se cargan los datos crudos en tablas de preparación sin restricciones.

```python
lote.to_sql("lote_crudo", con, index=False)
facturas.to_sql("facturas_crudo", con, index=False)
```

Entidad: claves repetidas o nulas.

```sql
SELECT customerID, COUNT(*) AS filas
FROM lote_crudo
GROUP BY customerID
HAVING COUNT(*) > 1 OR customerID IS NULL;
```

```text
customerID  filas
C07         2
```

Referencial: facturas con clave foránea sin padre, y facturas sin clave foránea.

```sql
SELECT f.factura, f.customerID AS cliente_inexistente
FROM facturas_crudo AS f
LEFT JOIN (SELECT DISTINCT customerID FROM lote_crudo) AS c
       ON c.customerID = f.customerID
WHERE f.customerID IS NOT NULL AND c.customerID IS NULL;

SELECT factura AS sin_cliente FROM facturas_crudo WHERE customerID IS NULL;
```

```text
factura  cliente_inexistente
F007     C99

sin_cliente
F008
```

Indicador de integridad referencial: facturas con cliente existente sobre facturas con clave no nula.

```sql
SELECT COUNT(*) AS evaluadas, SUM(c.customerID IS NOT NULL) AS validas
FROM facturas_crudo AS f
LEFT JOIN (SELECT DISTINCT customerID FROM lote_crudo) AS c
       ON c.customerID = f.customerID
WHERE f.customerID IS NOT NULL;
```

```text
evaluadas  validas
8          7
```

Dominio: valores fuera del catálogo o montos que no son positivos (regla `monto > 0`).

```sql
SELECT rid, Contract FROM lote_crudo
WHERE Contract NOT IN ('Month-to-month', 'One year', 'Two year');

SELECT factura, monto FROM facturas_crudo WHERE monto <= 0;
```

```text
rid  Contract
C10  Three year

factura  monto
F009     -12.0
```

Semántica: facturas positivas cuyo monto no es el cargo mensual del cliente.

```sql
SELECT f.factura, f.monto, CAST(c.MonthlyCharges AS REAL) AS cargo_mensual
FROM facturas_crudo AS f
JOIN lote_crudo AS c ON c.rid = f.customerID
WHERE f.monto > 0
  AND ROUND(f.monto, 2) <> ROUND(CAST(c.MonthlyCharges AS REAL), 2);
```

```text
factura  monto  cargo_mensual
F002     59.95  56.95
```

El indicador es 7 / 8 = 87,5 %: ocho facturas tienen clave foránea y siete apuntan a un cliente existente. F008 queda **fuera del denominador** porque su clave está vacía: es no evaluable para la regla referencial y, además, un incumplimiento de obligatoriedad que se trata aparte.

### Los mismos controles con pandas

```python
claves = lote["customerID"]
print("entidad, claves repetidas:", sorted(set(claves[claves.duplicated(keep=False)])))
con_clave = facturas[facturas["customerID"].notna()]
huerfanas = con_clave[~con_clave["customerID"].isin(set(claves))]
print("referencial, huerfanas:", list(huerfanas["factura"]))
print("referencial, sin clave:", list(facturas.loc[facturas["customerID"].isna(), "factura"]))
print("referencial:", len(con_clave) - len(huerfanas), "/", len(con_clave), "=",
      pct(len(con_clave) - len(huerfanas), len(con_clave)))
print("dominio, contrato:", list(lote.loc[~lote["Contract"].isin(dominios["Contract"]), "rid"]))
print("dominio, monto no positivo:", list(facturas.loc[facturas["monto"] <= 0, "factura"]))
```

```text
entidad, claves repetidas: ['C07']
referencial, huerfanas: ['F007']
referencial, sin clave: ['F008']
referencial: 7 / 8 = 87.5
dominio, contrato: ['C10']
dominio, monto no positivo: ['F009']
```

La equivalencia es directa: `groupby` con `HAVING` equivale a `duplicated`, `LEFT JOIN ... IS NULL` equivale a `isin` negado, y `NOT IN` equivale a `isin` negado sobre el catálogo.

### Ejercicios y preguntas

- **1.** **Pregunta:** ¿por qué F008 no cuenta como huérfana? **Respuesta:** una huérfana tiene una clave foránea que no encuentra su padre; F008 no tiene clave. Es otro incumplimiento (obligatoriedad) y es no evaluable para la regla referencial.
- **2.** Escribe una consulta que liste los clientes sin ninguna factura. **Respuesta:** el patrón `LEFT JOIN ... IS NULL` detecta ausencias.

```sql
SELECT DISTINCT c.customerID
FROM lote_crudo AS c
LEFT JOIN facturas_crudo AS f ON f.customerID = c.customerID
WHERE f.factura IS NULL
ORDER BY c.customerID;
```

```text
customerID
C04
C06
C07
C08
C12
```

Que un cliente no tenga factura no es un defecto de integridad, sino una pregunta de negocio: quizá aún no se le factura.

- **3.** **Pregunta:** ¿por qué una restricción `CHECK` no rechaza una celda vacía? **Respuesta:** porque un `CHECK` cuyo resultado es nulo se considera cumplido; para exigir un valor se necesita `NOT NULL`.

===
## 17–18. Laboratorio de integridad y decisiones de remediación

**Resultado de aprendizaje:** validar tablas relacionadas, interpretar los hallazgos y elegir, con evidencia, entre corregir, aislar, rechazar e investigar. Referencia: diapositivas 17 y 18 (simulación `#integritySim`).

### Validar dos tablas a la vez

La simulación de la diapositiva 17 valida clientes y facturas y permite aplicar acciones sobre los hallazgos. Declara sus límites: datos sintéticos y reglas fijas. La función siguiente reproduce la validación y reúne los hallazgos de las cuatro integridades.

```python
def integridad(clientes, fact):
    claves = clientes["customerID"]
    con_clave = fact[fact["customerID"].notna()]
    huerfanas = list(con_clave.loc[~con_clave["customerID"].isin(set(claves)), "factura"])
    cargo = clientes.drop_duplicates("customerID").set_index("customerID")["MonthlyCharges"]
    negocio = []
    for factura, cliente, monto in zip(fact["factura"], fact["customerID"], fact["monto"]):
        mensual = num(cargo.get(cliente)) if cliente in cargo.index else None
        if monto > 0 and mensual is not None and round(monto, 2) != round(mensual, 2):
            negocio.append(factura)
    return {"entidad_repetidas": sorted(set(claves[claves.duplicated(keep=False)])),
            "ref_evaluadas": len(con_clave),
            "ref_validas": len(con_clave) - len(huerfanas),
            "ref_huerfanas": huerfanas,
            "ref_sin_clave": list(fact.loc[fact["customerID"].isna(), "factura"]),
            "dominio_monto": list(fact.loc[fact["monto"] <= 0, "factura"]),
            "negocio_monto": negocio}

hallazgos = integridad(lote, facturas)
for regla, valor in hallazgos.items():
    print(f"{regla:18}", valor)
print("integridad referencial:", pct(hallazgos["ref_validas"], hallazgos["ref_evaluadas"]), "%")
```

```text
entidad_repetidas  ['C07']
ref_evaluadas      8
ref_validas        7
ref_huerfanas      ['F007']
ref_sin_clave      ['F008']
dominio_monto      ['F009']
negocio_monto      ['F002']
integridad referencial: 87.5 %
```

Los hallazgos coinciden con los de las consultas SQL de la sección anterior. Conviene leerlos como una **lista de trabajo**: cada elemento exige una decisión y un responsable.

### Cuatro acciones

La remediación (`remediacion-datos`) no es «arreglar los números». Es decidir, registro por registro, qué hacer con evidencia y dejar rastro. Las cuatro acciones de la clase son de elaboración didáctica propia.

| Acción | Cuándo corresponde | Qué se conserva | Ejemplo del lote |
|---|---|---|---|
| Corregir | Existe evidencia verificable del valor correcto | El registro con el valor corregido y la bitácora del cambio | C04: cargo 42,30 a 45,30 según el contrato verificado |
| Aislar (cuarentena) | El registro no se puede usar ni corregir todavía, pero no hay base para borrarlo | El registro completo, apartado en cuarentena | C12 (total no numérico, sin referencia) y las dos filas de C07 |
| Rechazar | El registro incumple una condición obligatoria de ingreso y no debe entrar | Nada en el destino; se registra el rechazo y el motivo | F008: clave foránea obligatoria vacía |
| Investigar | Hay una anomalía cuya causa o corrección no se conoce | El registro, marcado, mientras alguien averigua | C11 (total menor que el cargo mensual), F002 y F009 |

Reglas de decisión que ordenan la tabla:

- **Corregir solo con evidencia.** Sin una referencia verificada, un cambio es una conjetura. C04, C06 y C10 se corrigen porque el contrato firmado dice el valor.
- **Ningún registro se borra sin evidencia.** Aislar (cuarentena, `cuarentena-datos`) conserva el dato. Si más tarde se descubre que C12 es legítimo, se puede recuperar.
- **Solicitar al origen** lo que no se puede inferir: el correo de C03 (vacío) y de C06 (ausente). Inventarlo, o imputarlo, no mejora la calidad (sección de contingencia).
- **Toda decisión se registra** en un registro de excepciones (`registro-excepciones`): qué se hizo, con qué evidencia y quién lo aprobó.

### El plan de remediación del lote

| Hallazgo | Acción | Evidencia o motivo |
|---|---|---|
| C04 `MonthlyCharges` 42,30 | Corregir a 45,30 | Contrato verificado |
| C06 `Contract` One year | Corregir a Two year | Contrato verificado |
| C10 `Contract` Three year | Corregir a Two year | Contrato verificado |
| C12 `TotalCharges` = `1O5.20` | Aislar | No numérico; sin referencia para corregir |
| C07 (dos filas) | Aislar ambas | Clave duplicada con datos en conflicto |
| C11 | Investigar | `TotalCharges` menor que `MonthlyCharges` con 24 meses de antigüedad |
| C09 | Investigar | Correo sin `@`: solicitar la corrección al origen |
| C03 y C06, correo | Solicitar al origen | Correo vacío o ausente |
| F002 | Investigar | Monto distinto del cargo mensual del cliente |
| F007 | Aislar | Cliente C99 inexistente (huérfana) |
| F008 | Rechazar | Clave foránea obligatoria vacía |
| F009 | Investigar | Monto negativo: posible nota crédito mal registrada |

La corrección se implementa sobre una **copia**, tomando el valor nuevo de la referencia y no de un literal escrito a mano, de modo que la evidencia quede incorporada al código. Las filas en cuarentena se separan del lote, no se eliminan.

```python
CORRECCIONES = [("C04", "MonthlyCharges"), ("C06", "Contract"), ("C10", "Contract")]
AISLAR = ["C12", "C07"]

def remediar(df):
    limpio, bitacora = df.copy(), []
    for cid, columna in CORRECCIONES:
        i = limpio.index[limpio["customerID"] == cid][0]
        valor = ref.at[cid, columna]
        nuevo = f"{valor:.2f}" if columna == "MonthlyCharges" else valor
        bitacora.append((cid, columna, limpio.at[i, columna], nuevo, "contrato verificado"))
        limpio.at[i, columna] = nuevo
    aislada = limpio["customerID"].isin(AISLAR)
    bitacora = pd.DataFrame(bitacora, columns=["cliente", "columna", "antes", "despues",
                                               "evidencia"])
    return (limpio[~aislada].reset_index(drop=True),
            limpio[aislada].reset_index(drop=True), bitacora)

limpio, cuarentena, bitacora = remediar(lote)
print(bitacora.to_string(index=False))
print("registros:", len(lote), "->", len(limpio), "| cuarentena:", list(cuarentena["rid"]))
print("el lote original no cambio:", lote.loc[lote["rid"] == "C04", "MonthlyCharges"].item())
```

```text
cliente        columna      antes  despues           evidencia
    C04 MonthlyCharges      42.30    45.30 contrato verificado
    C06       Contract   One year Two year contrato verificado
    C10       Contract Three year Two year contrato verificado
registros: 13 -> 10 | cuarentena: ['C07', 'C12', 'C07·2']
el lote original no cambio: 42.30
```

### Qué no resuelve esta remediación

Corregir tres valores y aislar tres filas deja pendientes que dependen de personas: el correo de C03 y C06 (solicitar al origen), C09 y C11 (investigar) y las facturas F002, F007, F008 y F009. La remediación mejora algunos indicadores y no todos; el siguiente apartado de la guía (sección 22–23) lo mide con una revalidación completa.

### Ejercicios y preguntas

- **Ejercicio 1.** ¿Por qué C07 se aísla en lugar de conservar una de las dos filas? **Respuesta:** porque las dos tienen datos en conflicto (`tenure` y correo distintos) y no hay evidencia de cuál es la vigente. Escoger una sería una conjetura; ambas quedan en cuarentena hasta que alguien con autoridad resuelva.
- **Ejercicio 2.** Un analista propone eliminar C11 porque «está mal». ¿Qué responde la clase? **Respuesta:** investigar. No se sabe si el error está en `tenure`, en `TotalCharges` o en ambos, y eliminar destruye la evidencia. Si la investigación encuentra la causa y una referencia, entonces se corrige.
- **Pregunta.** ¿En qué se diferencia aislar de rechazar? **Respuesta:** aislar conserva el registro apartado para su análisis; rechazar impide el ingreso y solo deja el registro del rechazo. Se rechaza lo que incumple una condición obligatoria de ingreso, como una clave foránea vacía; se aísla lo que ya está dentro y no es utilizable todavía.

===
## 20–21. Validar, normalizar y estandarizar

**Resultado de aprendizaje:** distinguir tres técnicas de aseguramiento de calidad (validación, normalización y estandarización), reconocer los tres sentidos de «normalizar» y aplicar cada técnica con código. Referencia: diapositivas 20 y 21; «Adquisición, gestión y gobernanza de datos», pp. 58-59.

### Las tres técnicas del libro

El libro presenta la validación, la normalización y la estandarización como técnicas críticas para asegurar la calidad («Adquisición, gestión y gobernanza de datos», pp. 54-55 y 58-59). Son acciones distintas, con preguntas distintas:

| Técnica | Pregunta | Qué hace | Fuente |
|---|---|---|---|
| Validación | ¿El dato cumple los requisitos? | Comprueba formato, integridad y lógica: campos completos, fechas correctas, rangos, duplicados; por ejemplo, una edad negativa o un código ausente del catálogo maestro | «Adquisición, gestión y gobernanza de datos», p. 58 |
| Normalización | ¿Los valores equivalentes se escriben igual? | Unifica variantes de un mismo valor, por ejemplo «Dado de alta» y «D» | «Adquisición, gestión y gobernanza de datos», p. 58 |
| Estandarización | ¿Todos los datos siguen un mismo estándar? | Fija formatos (ISO 8601 para fechas), catálogos oficiales, unidades y nomenclatura de columnas | «Adquisición, gestión y gobernanza de datos», p. 59 |

Identificadores en la biblioteca: `validacion-datos`, `normalizacion-datos` y `estandarizacion-datos`. La validación **señala**; la normalización y la estandarización **transforman**. Por eso la primera produce una lista de incumplimientos y las otras producen datos ajustados con bitácora.

### Validación

El código siguiente valida el lote contra las reglas de formato, dominio y unicidad ya definidas. No modifica nada: solo reúne las violaciones.

```python
def validar(df):
    filas = []
    pres = df[OBL].apply(presente)
    for i in df.index:
        for columna in OBL:
            valor = df.at[i, columna]
            if pres.at[i, columna] and not es_valido(columna, valor):
                regla = "dominio" if columna in dominios else "formato"
                filas.append((df.at[i, "rid"], columna, valor, regla))
    repetida = df["customerID"].duplicated(keep=False)
    filas += [(rid, "customerID", clave, "clave duplicada")
              for rid, clave in zip(df.loc[repetida, "rid"], df.loc[repetida, "customerID"])]
    return pd.DataFrame(filas, columns=["rid", "columna", "valor", "regla"])

print(validar(lote).to_string(index=False))
```

```text
  rid      columna          valor           regla
  C09        email c09correo.test         formato
  C10     Contract     Three year         dominio
  C12 TotalCharges         1O5.20         formato
  C07   customerID            C07 clave duplicada
C07·2   customerID            C07 clave duplicada
```

La lista no dice qué hacer con cada fila. Esa decisión corresponde a la remediación (sección 17–18). Lo que la validación sí asegura es que los incumplimientos tengan nombre, ubicación y regla.

### Los tres sentidos de «normalizar»

El término se usa para tres cosas diferentes. Confundirlas es un error frecuente en la Actividad 2.1.

| Sentido | Qué hace | Ejemplo | Estatus |
|---|---|---|---|
| De valores | Unifica variantes de un valor en una forma canónica | «Dado de alta», «D» y «dado de alta » pasan a `Alta` | Institucional (Libro, p. 58) |
| Estadística | Reescala o transforma variables numéricas, por ejemplo con logaritmos o escalado, antes de entrenar modelos | Cargo mensual a escala 0 a 1 | Institucional (Libro, p. 59) |
| Relacional | Organiza tablas para evitar redundancia y anomalías de actualización (formas normales) | Guardar `Contract` solo en `clientes`, no en cada factura | Ampliación de literatura externa |

Identificadores en la biblioteca: `normalizacion-datos`, `normalizacion-estadistica` y `normalizacion-relacional`.

### Normalización de valores

Usa un catálogo de equivalencias con minúsculas y espacios recortados. Los valores que no están en el catálogo no se adivinan: quedan sin mapear y se revisan. Los datos son un ejemplo aparte, con las variantes que menciona el libro.

```python
estados = pd.Series(["Dado de alta", "D", "dado de alta ", "ALTA", "Baja", "B", "Suspendido"])
catalogo = {"dado de alta": "Alta", "d": "Alta", "alta": "Alta", "baja": "Baja", "b": "Baja"}
normal = estados.str.strip().str.lower().map(catalogo)
print(pd.DataFrame({"original": estados.map(repr), "normalizado": normal}).to_string())
```

```text
          original normalizado
0   'Dado de alta'        Alta
1              'D'        Alta
2  'dado de alta '        Alta
3           'ALTA'        Alta
4           'Baja'        Baja
5              'B'        Baja
6     'Suspendido'         NaN
```

«Suspendido» queda en `NaN`, porque nadie definió su equivalente. Eso es correcto: un valor desconocido se señala, no se fuerza a una categoría.

### Normalización estadística

Se aplica sobre números y normalmente después de limpiar. Con el lote ajustado de la sección 17–18, el cargo mensual se reescala de dos formas: mínimo-máximo (valores entre 0 y 1) y puntuación z (media 0 y desviación 1).

```python
mensual = limpio["MonthlyCharges"].map(num).dropna()
tabla = pd.DataFrame({"cargo": mensual,
                      "min_max": (mensual - mensual.min()) / (mensual.max() - mensual.min()),
                      "z": (mensual - mensual.mean()) / mensual.std(ddof=0)})
tabla.index = limpio.loc[mensual.index, "rid"]
print(tabla.round(3).to_string())
```

```text
     cargo  min_max      z
rid
C01  29.85    0.139 -1.270
C02  56.95    0.533  0.008
C03  53.85    0.488 -0.138
C04  45.30    0.364 -0.541
C05  70.70    0.733  0.657
C06  89.10    1.000  1.525
C09  20.25    0.000 -1.723
C10  65.00    0.650  0.388
C11  80.00    0.868  1.095
```

El reescalado cambia la magnitud, no la información de orden. Dos precauciones: los parámetros (mínimo, máximo, media) deben calcularse solo con los datos de entrenamiento para no filtrar información del conjunto de prueba, y la puntuación z **no es** la estandarización del libro, que trata de formatos, catálogos, unidades y nomenclatura.

### Estandarización

Se fija un estándar para toda la organización. Tres ejemplos del libro (p. 59): fechas en ISO 8601 (año-mes-día), catálogos oficiales y nomenclatura de columnas.

```python
fechas = pd.Series(["01/12/2026", "02/12/2026", "05/12/2026"])
iso = pd.to_datetime(fechas, format="%d/%m/%Y").dt.strftime("%Y-%m-%d")
print(pd.DataFrame({"original": fechas, "iso_8601": iso}).to_string())

renombrar = {"customerID": "customer_id", "MonthlyCharges": "cargo_mensual",
             "TotalCharges": "cargo_total", "tenure": "antiguedad_meses"}
for antes_n, nuevo_n in renombrar.items():
    print(f"{antes_n:15} -> {nuevo_n}")
```

```text
     original    iso_8601
0  01/12/2026  2026-12-01
1  02/12/2026  2026-12-02
2  05/12/2026  2026-12-05
customerID      -> customer_id
MonthlyCharges  -> cargo_mensual
TotalCharges    -> cargo_total
tenure          -> antiguedad_meses
```

La conversión explícita con `format` evita la ambigüedad entre día-mes y mes-día. Registrar la unidad (meses, pesos) en los metadatos (`metadatos`) y en un contrato de datos (`data-contract`) es parte del mismo esfuerzo.

### Normalización relacional (ampliación de literatura externa)

La normalización relacional organiza las tablas en formas normales para eliminar la redundancia: la primera exige valores atómicos, la segunda que cada atributo dependa de toda la clave y la tercera que no existan dependencias entre atributos que no son clave (Elmasri y Navathe, 2016). Un ejemplo cercano: si cada factura repitiera el contrato y el cargo del cliente, un cambio de contrato obligaría a actualizar todas sus facturas, y una omisión generaría contradicciones.

```python
atributos = lote.drop_duplicates("customerID")[["customerID", "Contract", "MonthlyCharges"]]
plana = facturas.merge(atributos, on="customerID", how="left")
print(plana.drop(columns="fecha").to_string(index=False))
```

```text
factura customerID  monto       Contract MonthlyCharges
   F001        C01  29.85 Month-to-month          29.85
   F002        C02  59.95       One year          56.95
   F003        C03  53.85 Month-to-month          53.85
   F004        C05  70.70 Month-to-month          70.70
   F005        C09  20.25 Month-to-month          20.25
   F006        C11  80.00       One year          80.00
   F007        C99  35.00            NaN            NaN
   F008       None  41.00            NaN            NaN
   F009        C10 -12.00     Three year          65.00
```

La tabla plana repite `Contract` y `MonthlyCharges` en cada factura de un mismo cliente. El diseño normalizado, como el de la sección 15–16, guarda esos atributos una sola vez en `clientes` y relaciona las facturas por la clave foránea. Es un aporte a la **integridad**, no a la exactitud de los valores.

### Ejercicios y preguntas

- **Ejercicio 1.** Clasifica cada acción: (a) convertir `01/12/2026` en `2026-12-01`; (b) convertir `D` en `Alta`; (c) reescalar el cargo entre 0 y 1; (d) comprobar que `tenure` no sea negativa; (e) mover `Contract` a la tabla de clientes. **Respuesta:** (a) estandarización; (b) normalización de valores; (c) normalización estadística; (d) validación; (e) normalización relacional.
- **Ejercicio 2.** El libro menciona una validación sobre un código ausente del catálogo maestro. ¿Qué regla del lote la ejemplifica? **Respuesta:** `Contract` = `Three year` de C10, que no está en el catálogo de contratos.
- **Pregunta.** ¿Por qué no se «normaliza» `Suspendido` a `Baja`? **Respuesta:** porque no existe evidencia de que sean equivalentes. Normalizar exige una regla aprobada; forzar un valor oculta un problema y puede introducir un error.

===
## 22–23. Pipeline de validación y reporte de calidad

**Resultado de aprendizaje:** encadenar perfilado, validación, evaluación, Quality Gate, remediación y revalidación en un proceso reproducible, y comunicar el resultado con un reporte antes y después. Referencia: diapositivas 22 y 23 (simulación `#pipelineSim`).

### De piezas sueltas a un proceso

Las secciones anteriores definieron las piezas: reglas, indicadores, puerta de calidad y remediación. Un **pipeline de validación** las ejecuta siempre en el mismo orden y deja evidencia de cada paso, de modo que cualquier persona obtenga el mismo resultado con el mismo lote. La simulación de la diapositiva 22 recorre los pasos con el código sincronizado; declara sus límites: usa datos sintéticos y una remediación fija. La secuencia tiene nueve pasos, los mismos de la simulación.

FLOW: 1 Cargar datos | 2 Identificar estructura | 3 Definir reglas | 4 Ejecutar validaciones | 5 Identificar excepciones

FLOW: 6 Calcular indicadores | 7 Proponer remediaciones | 8 Revalidar | 9 Generar reporte

El Quality Gate se aplica en el paso 6 (antes de remediar) y de nuevo en el paso 8 (después), con las mismas reglas y umbrales.

```python
def pipeline(crudo):
    log = []
    trabajo = crudo.copy()
    log.append(("1 Cargar datos", f"{len(trabajo)} registros (copia de trabajo)"))
    log.append(("2 Identificar estructura", f"{len(OBL)} columnas obligatorias y 1 opcional"))
    log.append(("3 Definir reglas", f"{len(umbrales)} dimensiones con umbral"))
    violaciones = validar(trabajo)
    log.append(("4 Ejecutar validaciones", f"{len(violaciones)} de formato, dominio o clave"))
    comp, cons, exa = completitud(trabajo), consistencia(trabajo), exactitud(trabajo)
    # excepcion = incumplimiento (fila, columna, regla)
    n_exc = (len(comp["detalle"]) + len(violaciones) + len(cons["detalle"]["no conforme"])
             + sum(len(atributos) for _, atributos in exa["detalle"]))
    filas = (set(rid for rid, _ in comp["detalle"]) | set(violaciones["rid"])
             | set(cons["detalle"]["no conforme"]) | set(rid for rid, _ in exa["detalle"]))
    log.append(("5 Identificar excepciones",
                f"{n_exc} incumplimientos en {len(filas)} filas"))
    ind_antes = indicadores(trabajo)
    res_a, estado_a = gate_lote(ind_antes)
    log.append(("6 Calcular indicadores", f"{len(ind_antes)} indicadores; gate {estado_a}"))
    limpio, cuarentena, bitacora = remediar(trabajo)
    log.append(("7 Proponer remediaciones",
                f"{len(bitacora)} correcciones, {len(cuarentena)} en cuarentena"))
    ind_despues = indicadores(limpio)
    res_d, estado_d = gate_lote(ind_despues)
    log.append(("8 Revalidar", f"{len(limpio)} registros; gate {estado_d}"))
    log.append(("9 Generar reporte", "comparacion antes y despues"))
    return {"log": log, "antes": ind_antes, "despues": ind_despues, "gate_antes": res_a,
            "gate_despues": res_d, "estado_antes": estado_a, "estado_despues": estado_d,
            "limpio": limpio, "cuarentena": cuarentena, "bitacora": bitacora}

r = pipeline(lote)
for paso, detalle in r["log"]:
    print(f"{paso:26}{detalle}")
```

```text
1 Cargar datos            13 registros (copia de trabajo)
2 Identificar estructura  8 columnas obligatorias y 1 opcional
3 Definir reglas          5 dimensiones con umbral
4 Ejecutar validaciones   5 de formato, dominio o clave
5 Identificar excepciones 15 incumplimientos en 11 filas
6 Calcular indicadores    5 indicadores; gate FAIL_CRITICA
7 Proponer remediaciones  3 correcciones, 3 en cuarentena
8 Revalidar               10 registros; gate FAIL
9 Generar reporte         comparacion antes y despues
```

En el paso 5, una **excepción** es un incumplimiento, es decir, una combinación (fila, columna, regla). En el lote de clientes hay 15: 6 faltantes, 3 valores inválidos, 1 inconsistencia, 3 discrepancias de exactitud y 2 claves duplicadas, repartidas en 11 filas. El paso 4 solo cuenta los incumplimientos de formato, dominio y clave (5), y el paso 5 los reúne con los de las demás reglas. El notebook suma además las facturas F002, F007, F008 y F009: 19 en total, 15 del lote y 4 de facturas.

Dos propiedades hacen valioso al pipeline: **no modifica el lote original** (trabaja sobre copias y entrega el lote ajustado y la cuarentena por separado) y **vuelve a medir con las mismas funciones** después de remediar, de modo que el «después» es comparable con el «antes».

### Reporte antes y después

El reporte de calidad (`reporte-calidad`) comunica el resultado a quien decide. Debe mostrar para cada regla el numerador y el denominador, el porcentaje, el umbral y el estado, y no solo porcentajes sueltos.

```python
filas = []
for dim in r["antes"].index:
    a, d = r["antes"].loc[dim], r["despues"].loc[dim]
    filas.append((f"{int(a['numerador'])}/{int(a['denominador'])}", a["porcentaje"],
                  r["gate_antes"].at[dim, "resultado"],
                  f"{int(d['numerador'])}/{int(d['denominador'])}", d["porcentaje"],
                  r["gate_despues"].at[dim, "resultado"]))
columnas = pd.MultiIndex.from_tuples([("antes", "n/d"), ("antes", "%"), ("antes", "gate"),
                                      ("despues", "n/d"), ("despues", "%"),
                                      ("despues", "gate")])
comparacion = pd.DataFrame(filas, index=r["antes"].index, columns=columnas)
print(comparacion.to_string())
print("estado del lote:", r["estado_antes"], "->", r["estado_despues"])
```

```text
               antes             despues
                 n/d     %  gate     n/d      %  gate
dimension
completitud   98/104  94.2  FAIL   75/80   93.8  FAIL
validez        95/98  96.9  FAIL   74/75   98.7  PASS
consistencia     8/9  88.9  FAIL     7/8   87.5  FAIL
exactitud        5/8  62.5  FAIL     8/8  100.0  PASS
unicidad       12/13  92.3  FAIL   10/10  100.0  PASS
estado del lote: FAIL_CRITICA -> FAIL
```

### Cobertura, no evaluables y registros completos

Los porcentajes solos son engañosos. El reporte debe acompañarlos de lo que quedó fuera del denominador.

```python
def extras(df):
    c, k, e = completitud(df), consistencia(df), exactitud(df)
    return {"registros": len(df), "completos": c["completos"],
            "pct_completos": pct(c["completos"], c["registros"]),
            "no_eval_consistencia": len(k["detalle"]["no evaluable"]),
            "cobertura_exactitud": pct(*e["cobertura"])}

ex_antes, ex_despues = extras(lote), extras(r["limpio"])
print(f"{'':22}{'antes':>8}{'despues':>9}")
for clave in ex_antes:
    print(f"{clave:22}{ex_antes[clave]:>8}{ex_despues[clave]:>9}")
```

```text
                         antes  despues
registros                   13       10
completos                    8        6
pct_completos             61.5     60.0
no_eval_consistencia         4        2
cobertura_exactitud       61.5     80.0
```

### Cómo leer el resultado

Los números cuentan una historia con matices que un reporte honesto no oculta:

- **Mejoran los críticos.** La exactitud pasa de 5/8 (62,5 %) a 8/8 (100 %) y la unicidad de 12/13 (92,3 %) a 10/10 (100 %). El estado del lote pasa de `FAIL_CRITICA` a `FAIL`: ya no hay reglas críticas incumplidas, pero completitud y consistencia (no críticas) siguen por debajo de su umbral. El lote pasa solo si todas las reglas cumplen, así que con `FAIL` no se acepta automáticamente: su uso solo puede autorizarlo el Data Owner como excepción documentada, una decisión de gobernanza y no un resultado del gate.
- **La exactitud posterior es circular.** El 8/8 = 100 % solo confirma que las correcciones se aplicaron con la misma referencia con que se mide; no es una verificación independiente (requeriría otra fuente o una muestra verificada), y la cobertura sigue en 80 %.
- **La validez supera su umbral.** 74/75 = 98,7 % frente a 98 %: aislar C12 y corregir C10 eliminó dos de las tres celdas inválidas.
- **La completitud no sube.** Pasa de 98/104 (94,2 %) a 75/80 (93,8 %). Los faltantes de C03, C05, C06 y C08 siguen allí, y las filas aisladas se llevaron el faltante de C07 y las celdas presentes de C07·2 y C12. **No se imputa un correo para que la cifra suba**: un correo inventado no mejora la calidad, la simula (sección de contingencia).
- **La consistencia baja** de 8/9 (88,9 %) a 7/8 (87,5 %), aunque ningún registro empeoró: salió del denominador una fila conforme (C07·2). Es la lección sobre denominadores: un indicador puede empeorar porque mejoró la población evaluada.
- **La cobertura de exactitud baja** de 8/13 (61,5 %) a 8/10 (80 %) por lo mismo: el numerador de verificables no cambió, pero el lote es menor.

Lo que **no** se puede afirmar es que los datos del lote «ahora son correctos». Se afirma que, respecto de las reglas y de la referencia disponibles, los registros verificables coinciden y los críticos cumplen su umbral.

### Revalidación

La revalidación (`revalidacion`) es volver a aplicar todas las reglas después de cambiar los datos. Es necesaria porque una acción puede resolver un problema y crear otro. La integridad referencial de las facturas, por ejemplo, no cambia con la remediación de los clientes; solo cambia cuando también se actúa sobre las facturas (F007 se aísla y F008 se rechaza, y ambas se conservan como evidencia):

```python
apartadas = ["F007", "F008"]
facturas_ok = facturas[~facturas["factura"].isin(apartadas)]
casos = (("antes", lote, facturas), ("solo clientes", r["limpio"], facturas),
         ("despues", r["limpio"], facturas_ok))
for nombre, clientes, fact in casos:
    h = integridad(clientes, fact)
    print(f"{nombre:14}| facturas validas: {h['ref_validas']} / {h['ref_evaluadas']}",
          f"| huerfanas: {h['ref_huerfanas']} | sin clave: {h['ref_sin_clave']}")
```

```text
antes         | facturas validas: 7 / 8 | huerfanas: ['F007'] | sin clave: ['F008']
solo clientes | facturas validas: 7 / 8 | huerfanas: ['F007'] | sin clave: ['F008']
despues       | facturas validas: 7 / 7 | huerfanas: [] | sin clave: []
```

F007 y F008 requieren acciones propias (aislar y rechazar); arreglar clientes no las resuelve. Al apartarlas, quedan 7 facturas con clave evaluable y las 7 son válidas: 7/7 = 100 %, de modo que la integridad referencial (crítica) cumple su umbral. F002 y F009 siguen en investigación: son errores de dominio y de regla de negocio, que esta regla no mide. El reporte completo debe incluir también la bitácora de cambios, la lista de cuarentena y los pendientes con su responsable.

### Ejercicios y preguntas

- **Ejercicio 1.** Ordena las acciones de un reporte útil: (a) umbral y estado; (b) numerador y denominador; (c) acción propuesta y responsable; (d) porcentaje. **Respuesta:** (b), (d), (a), (c): primero los conteos, luego el porcentaje, luego la comparación con el umbral y por último la decisión con responsable.
- **Ejercicio 2.** Un directivo pregunta por qué la completitud «empeoró» si el equipo trabajó en el lote. **Respuesta:** porque la remediación no tocó los faltantes y las filas aisladas contenían celdas presentes; el indicador mide el lote que queda, no el esfuerzo. Los faltantes se atacan solicitando los datos al origen.
- **Pregunta.** ¿Por qué se revalida con las mismas funciones? **Respuesta:** para que la comparación sea justa. Si el «antes» y el «después» se midieran con reglas distintas, la diferencia no sería evidencia de mejora.

===
## 24–25. Monitoreo histórico, incidencias y roles

**Resultado de aprendizaje:** vigilar la calidad a lo largo de varios lotes, distinguir una hipótesis de una causa confirmada y asignar responsables a la incidencia. Referencia: diapositivas 24 y 25 (simulación `#monitorSim`); «Adquisición, gestión y gobernanza de datos», pp. 41 y 43-44.

### Medir una vez no basta

Un lote puede pasar y el siguiente fallar. El monitoreo de calidad (`monitoreo-calidad`) repite la medición en cada lote y compara con los umbrales y con la historia. El libro vincula la calidad con procesos de mejora continua definidos por el marco de gobernanza y menciona la auditoría periódica y la trazabilidad («Adquisición, gestión y gobernanza de datos», pp. 41 y 43-44). El diseño del tablero de ocho lotes semanales (S1 a S8) y sus umbrales es de **elaboración didáctica propia** y sintético.

Para cada lote se registran cuatro conteos: registros, correos presentes, facturas con clave evaluadas y válidas, y contratos válidos. Los indicadores se calculan con los conteos, no se declaran.

```python
lotes = pd.DataFrame({
    "lote": ["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8"],
    "fecha": ["2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23", "2026-11-30",
              "2026-12-07", "2026-12-14", "2026-12-21"],
    "registros": [200, 210, 205, 198, 215, 220, 212, 208],
    "email_presentes": [196, 206, 201, 194, 172, 176, 207, 204],
    "fk_evaluadas": [180, 190, 185, 178, 195, 200, 192, 188],
    "fk_validas": [180, 190, 184, 178, 195, 199, 192, 188],
    "contract_validos": [199, 209, 204, 197, 214, 219, 211, 207],
})
alerta = {"email": 95.0, "ref": 99.0, "contract": 98.0}

filas = []
for f in lotes.itertuples(index=False):
    medidas = {"email": (f.email_presentes, f.registros),
               "ref": (f.fk_validas, f.fk_evaluadas),
               "contract": (f.contract_validos, f.registros)}
    incumple = [k for k, (n, d) in medidas.items() if gate(n, d, alerta[k]) == "FAIL"]
    filas.append([f.lote, f.fecha] + [pct(*medidas[k]) for k in medidas]
                 + [", ".join(incumple) or "-"])
monitoreo = pd.DataFrame(filas, columns=["lote", "fecha", "email_%", "ref_%", "contract_%",
                                         "incumple"])
print(monitoreo.to_string(index=False))
```

```text
lote      fecha  email_%  ref_%  contract_% incumple
  S1 2026-11-02     98.0  100.0        99.5        -
  S2 2026-11-09     98.1  100.0        99.5        -
  S3 2026-11-16     98.0   99.5        99.5        -
  S4 2026-11-23     98.0  100.0        99.5        -
  S5 2026-11-30     80.0  100.0        99.5    email
  S6 2026-12-07     80.0   99.5        99.5    email
  S7 2026-12-14     97.6  100.0        99.5        -
  S8 2026-12-21     98.1  100.0        99.5        -
```

Los umbrales de alerta del tablero (correo 95 %, integridad referencial 99 %, validez del contrato 98 %) son ilustrativos y distintos de los del Quality Gate de un lote: un monitoreo busca **tendencias y desviaciones**, no solo aprobar o detener.

### Leer la serie

- **S1 a S4** están estables: el correo ronda el 98 %, la integridad referencial es 99,5 % o 100 % y el contrato es 99,5 %.
- **S5 y S6** incumplen la alerta de completitud del correo: 172 de 215 (80,0 %) y 176 de 220 (80,0 %).
- **S7 y S8** se recuperan: 207 de 212 (97,6 %) y 204 de 208 (98,1 %).
- La integridad referencial baja a 99,5 % en S3 y en S6 por una factura huérfana en cada lote. No supera la alerta de 99 %, pero es un hecho que conviene registrar y vigilar.

El monitoreo muestra **qué** ocurrió y **cuándo**. No explica por qué.

### Hipótesis y causa confirmada

La caída de S5 coincide con un evento: el 27 de noviembre se desplegó la versión 2 del formulario web de registro, entre los lotes S4 (23 de noviembre) y S5 (30 de noviembre). La coincidencia temporal sugiere una explicación, pero no la prueba.

| Concepto | Qué es | En este caso |
|---|---|---|
| Hipótesis | Una explicación plausible que aún no se comprobó | La caída coincide con el despliegue del formulario v2 |
| Causa confirmada | Una explicación respaldada por evidencia | El Data Steward revisó la configuración del formulario v2: el campo correo quedó marcado como opcional. Evidencia: configuración versionada y registros de prueba |
| Acción | Lo que corrige la causa y el daño | Restaurar la obligatoriedad del correo (equipo del formulario, que forma parte del Data Custodian: el Equipo de plataforma) y solicitar el dato faltante a los clientes de S5 y S6 |

La regla de oro: **correlación temporal no es causa**. Declarar «el formulario v2 causó la caída» sin revisar la configuración sería actuar sobre una hipótesis como si fuera un hecho. Se actúa sobre la causa confirmada, y la hipótesis solo orienta dónde buscar. Que S7 y S8 se recuperen tras la acción es consistente con la causa, pero sigue vigilándose.

### Una incidencia de calidad

Una incidencia de calidad (`incidencia-calidad`) es el registro de un incumplimiento que merece seguimiento. Una ficha útil contiene:

| Campo | Contenido para el caso |
|---|---|
| Lotes y regla | S5 y S6, completitud del correo |
| Medición | 172/215 y 176/220 (80,0 %) frente al 95 % de alerta |
| Hipótesis | Coincidencia con el despliegue del formulario v2 (27 de noviembre) |
| Causa confirmada | Campo correo marcado como opcional en la configuración |
| Acción | Restaurar la obligatoriedad y solicitar los correos faltantes |
| Verificación | S7 en 97,6 % y S8 en 98,1 % |
| Responsables | Los tres roles de la tabla siguiente |

### Roles

El libro asigna el trabajo de calidad a los roles de gobernanza, en particular Data Owner y Data Steward («Adquisición, gestión y gobernanza de datos», p. 41). La asignación concreta de este caso es didáctica. El Data Custodian es una **ampliación de literatura externa** introducida en la Clase 02.

| Rol | Responsabilidad en el caso | Concepto |
|---|---|---|
| Data Owner | Gerencia comercial: aprueba el umbral y la prioridad de la acción | `data-owner` |
| Data Steward | Analista de datos de clientes: investiga, documenta y coordina la corrección | `data-steward` |
| Data Custodian (ampliación externa) | Equipo de plataforma: aplica el cambio técnico | `data-custodian` |

Separar los roles evita dos fallas típicas: que nadie decida (porque todos observan) y que quien opera cambie las reglas sin aprobación. Estas funciones se enlazan con la política de datos (`politica-datos`), con el marco de gobernanza (`gobernanza-datos`) y con la trazabilidad (`trazabilidad`) de los cambios.

### Ejercicios y preguntas

- **Ejercicio 1.** Averigua qué lotes incumplirían la alerta de integridad referencial si se endurece a 99,5 %.

```python
for f in lotes.itertuples(index=False):
    if gate(f.fk_validas, f.fk_evaluadas, 99.5) == "FAIL":
        print(f.lote, f.fk_validas, "/", f.fk_evaluadas, "=", pct(f.fk_validas, f.fk_evaluadas))
```

```text
S3 184 / 185 = 99.5
```

**Respuesta del ejercicio 1:** solo S3, aunque su porcentaje redondeado se imprime como 99,5. Vale 99,46 % y no alcanza el umbral, mientras que S6 (199 de 200) es exactamente 99,5 % y pasa. Es el mismo principio de la sección 13–14.

- **Ejercicio 2.** El equipo del formulario dice que la caída es culpa del Data Steward porque «los datos llegan mal». ¿Qué falla en el razonamiento? **Respuesta:** asigna una causa sin evidencia y a un rol que no opera el formulario. La incidencia se resuelve revisando la configuración; el Data Steward investiga y coordina, y el equipo de plataforma o del formulario aplica el cambio.
- **Pregunta.** ¿Por qué se confirma la causa si S7 y S8 ya mejoraron? **Respuesta:** porque una recuperación puede deberse a otra cosa (un lote atípico, una campaña). Sin causa confirmada no se sabe si el problema podría volver.

===
## 26–27. Orientaciones para la Actividad 2.1

**Resultado de aprendizaje:** relacionar lo aprendido con el diagnóstico de calidad de la Actividad 2.1 y saber qué cubrirán las clases 04 y 05, sin resolver la actividad. Referencia: diapositivas 26 y 27; Actividad 2.1, pp. 2-8.

### Aviso

Esta sección **orienta** y no resuelve. No entrega una solución, una plantilla calificable ni criterios adicionales a la rúbrica, y no reproduce preguntas del cuestionario final. Los datos de esta guía son sintéticos y no corresponden a los de la actividad. Las instrucciones oficiales están en el documento de la actividad en el aula virtual; en caso de duda, prevalecen ellas.

### Qué pide la actividad y qué aporta la clase

La Actividad 2.1 tiene una ponderación del 50 % del curso (Actividad 2.1, p. 2; Ruta general de aprendizaje, pp. 8-9). Sus documentos remiten la fecha de entrega al cronograma académico del aula (Ruta general, p. 12); el calendario del curso de este portal indica el **19 de enero de 2027**. Confirma siempre la fecha en el aula.

| Paso de la actividad | Qué pide, en términos generales | Qué aporta esta clase |
|---|---|---|
| 1 a 3 | Escenario, conjunto de datos y tres fuentes con problemas de calidad | Un vocabulario para nombrar los problemas: faltantes, inválidos, duplicados, inconsistentes, inexactos |
| 4 | Diagnóstico con Accuracy, Completeness y Consistency en pandas (Actividad 2.1, p. 3) | Reglas, numerador, denominador, no evaluables y cobertura (secciones 05–09 y 10–11) |
| 5 | Validación, normalización y estandarización documentadas | Las tres técnicas y su diferencia, y el registro de cambios y revalidación (secciones 20–21 y 22–23) |
| 6 y 7 | Integración y estrategia de almacenamiento | Clase 04 |
| 8 | Agregación y clustering o clasificación | Clases 04 y 05 |
| 9 | Inteligencia artificial o Blockchain para calidad y trazabilidad | Clase 05 |
| 10 y 11 | Documento, notebook ejecutado, conjunto de datos, citas APA 7 y PDF | Transversal |

La rúbrica de la actividad tiene cuatro componentes con ponderaciones del 30, 30, 25 y 15 %. Se menciona aquí solo como información: los criterios se consultan en el documento oficial y esta guía no los reproduce ni los amplía.

### Preguntas para orientar el diagnóstico (pasos 4 y 5)

Estas preguntas son una ayuda de estudio, no una lista de verificación calificable.

- ¿Qué columnas son **obligatorias** para el propósito de mi análisis y cuáles opcionales? ¿Dónde lo dejé escrito?
- Para cada dimensión que mido, ¿puedo decir en una frase cuál es la **regla**, qué cuenta como **numerador** y qué cuenta como **denominador**?
- ¿Qué registros quedaron **fuera del denominador** y por qué? ¿Los reporté?
- Para la exactitud, ¿tengo una **fuente de referencia** verificable o solo comparé el dato con sí mismo? Si no la tengo, ¿lo declaro como una limitación?
- ¿Mi informe usa los mismos nombres de dimensión que el libro? Recuerda que el libro llama «precisión (Accuracy)» a la exactitud.
- En validación, normalización y estandarización, ¿puedo mostrar **qué cambió, por qué y con qué impacto** en los indicadores?
- ¿Revalidé después de transformar? ¿Cambió algún denominador?
- ¿Mi código se ejecuta de principio a fin y documenta lo que hace?
- ¿Cité las fuentes en APA 7 y diferencié lo institucional de lo externo?

### Errores frecuentes en un diagnóstico de calidad

| Error | Por qué es un problema | Cómo evitarlo |
|---|---|---|
| Presentar solo porcentajes | No se sabe sobre qué registros se calcularon | Mostrar numerador y denominador |
| Contar `None` y olvidar cadenas vacías | Subestima los faltantes | Definir una función de presencia explícita |
| Llamar «exactitud» a una validación de formato | Confunde validez y exactitud | Declarar contra qué referencia se compara |
| Imputar para «mejorar» la completitud | El indicador sube y el dato sigue siendo desconocido | Documentar la imputación y no presentarla como calidad |
| Eliminar filas sin registro | Cambia la población sin evidencia | Aislar, registrar y justificar |
| No revalidar | No se sabe si la transformación empeoró otra dimensión | Medir antes y después con las mismas funciones |

### Ruta hacia las clases 04 y 05

La Clase 03 cierra el bloque de **calidad e integridad**. Las clases siguientes continúan con los pasos restantes de la actividad:

- **Clase 04, «Integración y arquitectura»** (11 de enero de 2027): integración de fuentes, uniones, almacenamiento analítico y arquitecturas como Data Warehouse, Data Lake y virtualización, que corresponden a la sección 2.5 del libro (pp. 60-71). La integridad referencial y la normalización relacional de esta clase son el punto de partida para unir tablas sin duplicar ni perder registros.
- **Clase 05, «Gobernanza avanzada e IA»** (18 de enero de 2027): calidad para modelos de aprendizaje, tecnologías emergentes y auditoría, relacionadas con la sección 2.6.3 del libro (pp. 83-85). El monitoreo y la trazabilidad de esta clase se amplían allí.

Los pasos 6 a 9 de la actividad se desarrollan en esas clases; no se anticipan aquí.

### Ejercicios y preguntas

- **Pregunta 1.** ¿Por qué la guía no incluye una solución del diagnóstico? **Respuesta:** porque la actividad evalúa el trabajo propio del estudiante sobre sus datos. La clase enseña el método (reglas, denominadores, evidencia) con datos distintos.
- **Pregunta 2.** Si tu conjunto de la actividad no tiene fuente de referencia para medir la exactitud, ¿qué haces? **Respuesta:** lo declaras como una limitación, indicas qué comparación alternativa usaste (por ejemplo, métodos estadísticos de atípicos, que el libro menciona en la p. 57) y no presentas esa comparación como una verificación contra la realidad.
- **Pregunta 3.** ¿Qué cambia entre validar y normalizar en tu informe? **Respuesta:** validar produce una lista de incumplimientos sin modificar datos; normalizar produce datos ajustados y exige documentar qué se transformó y con qué efecto.

===
## Contingencia: precisión e imputación

**Resultado de aprendizaje:** distinguir la «precisión» del libro, la exactitud y *Precision*, y comprender por qué imputar un faltante cambia el indicador sin cambiar la realidad. Referencia: diapositivas 30 y 31 (reserva de tiempo).

### Precisión del libro, exactitud y Precision

La palabra «precisión» tiene dos usos en esta clase y conviene no mezclarlos.

| Término | Qué significa | Pregunta | Estatus |
|---|---|---|---|
| «Precisión (Accuracy)» del libro | Qué tanto el dato representa el valor verdadero; es lo que la guía llama **exactitud** | ¿Se parece a la realidad? | Institucional (Libro, p. 57) |
| Exactitud (Accuracy) | Igual que lo anterior; se evalúa contra una fuente verificable o con métodos estadísticos | ¿Coincide con la referencia? | Institucional, con numerador y denominador de elaboración propia |
| *Precision* | Repetibilidad: cuánto concuerdan entre sí mediciones repetidas de lo mismo | ¿Las mediciones se parecen entre sí? | Ampliación de literatura externa (`precision-medicion`) |
| *Precision* de clasificación | Proporción de predicciones positivas que son realmente positivas | De lo que el modelo marcó, ¿cuánto acertó? | Ampliación de literatura externa (Clase 05) |

Un instrumento puede ser muy repetible y estar descalibrado, o acertar en promedio con mucha dispersión. El ejemplo siguiente usa mediciones ilustrativas de una magnitud cuyo valor verdadero es 10,0 y no tiene relación con el lote de la clase.

```python
verdadero = 10.0
instrumentos = {"A": [10.9, 11.0, 11.1, 11.0, 10.9], "B": [9.2, 10.9, 10.1, 9.6, 10.4]}
for nombre, valores in instrumentos.items():
    s = pd.Series(valores)
    print(f"{nombre}: media {s.mean():.2f} | sesgo {s.mean() - verdadero:+.2f} | "
          f"desviacion {s.std():.2f}")
```

```text
A: media 10.98 | sesgo +0.98 | desviacion 0.08
B: media 10.04 | sesgo +0.04 | desviacion 0.67
```

El instrumento A es **repetible** (desviación pequeña) pero **inexacto** (sesgo de casi +1). El instrumento B es **exacto en promedio** (sesgo casi nulo) pero **poco repetible**. La exactitud del libro se parece al sesgo; *Precision* se parece a la dispersión. Para un dato de negocio, un valor puede ser consistente entre sistemas (repetible) y aun así estar equivocado, que es el caso de C04 si ambos sistemas copiaran el mismo cargo erróneo.

### Imputar no mejora la calidad

Imputar es reemplazar un faltante por un valor estimado o convencional (`imputacion`, Clase 02). Puede ser una decisión analítica legítima, documentada y aplicada sobre una copia. Lo que **no** hace es mejorar la calidad del dato de origen. Para verlo, se rellenan los dos correos que faltan con un valor convencional y se recalculan los indicadores.

```python
imputado = lote.copy()
sin_correo = ~presente(imputado["email"])
imputado.loc[sin_correo, "email"] = "sin-correo@correo.test"
for nombre, df in (("original", lote), ("imputado", imputado)):
    c, v = completitud(df), validez(df)
    print(f"{nombre:9} completitud {c['num']}/{c['den']} = {pct(c['num'], c['den'])}"
          f" ({gate(c['num'], c['den'], 95.0)}) | validez {v['num']}/{v['den']}"
          f" = {pct(v['num'], v['den'])}")
```

```text
original  completitud 98/104 = 94.2 (FAIL) | validez 95/98 = 96.9
imputado  completitud 100/104 = 96.2 (PASS) | validez 97/100 = 97.0
```

La completitud pasa de 98/104 (94,2 %, `FAIL`) a 100/104 (96,2 %, `PASS`). El indicador **cruzó el umbral sin que el mundo cambiara**: dos clientes siguen sin correo conocido, pero ahora el lote afirma que lo tienen. La validez, además, sube de 96,9 % a 97,0 % (sobre 100 celdas en lugar de 98) únicamente porque las dos celdas nuevas son «válidas» por formato. Los dos indicadores se movieron por una convención y no por un dato nuevo.

Reglas prácticas, de elaboración didáctica propia:

- No imputar identificadores, datos de contacto ni datos con efecto legal o contractual: se **solicitan al origen**.
- Si se imputa para un análisis, hacerlo sobre una copia, con una regla documentada y con una columna que **marque** los valores imputados.
- Reportar la completitud **antes de imputar** y la columna de marca, no solo el resultado.
- Distinguir «el dato falta» de «el dato no aplica»: en C09, `TotalCharges` 0,00 con `tenure` 0 es coherente y no es un faltante.

### Ejercicios y preguntas

- **Ejercicio 1.** Un informe dice «la calidad de los correos subió del 84,6 % al 100 % tras la limpieza». ¿Qué preguntas debes hacer? **Respuesta:** cuántos correos se imputaron o inventaron, con qué regla, y cuántos son verificables. Si subió por imputación, la cifra mide una convención y no la existencia del dato.
- **Ejercicio 2.** Dos sistemas guardan el mismo cargo mensual de un cliente, 42,30, y el contrato dice 45,30. ¿Qué dimensiones están bien y cuál falla? **Respuesta:** la consistencia entre sistemas está bien (coinciden), la validez de formato está bien, y la exactitud falla frente al contrato. Coincidir no equivale a ser correcto.
- **Pregunta.** ¿Por qué el libro llama «precisión» a algo que la guía llama exactitud? **Respuesta:** es una elección de traducción del libro para *Accuracy*. La guía mantiene la palabra del libro en las citas, usa «exactitud (Accuracy)» para evitar la confusión con *Precision* y lo advierte donde corresponde.

===
## Glosario

Cada término remite, entre paréntesis, al identificador del concepto en la biblioteca de la clase. Los marcados como ampliación externa no forman parte del contenido institucional.

| Término | Definición breve |
|---|---|
| Adecuación al propósito | La calidad de un dato depende de que sirva para el uso previsto (`adecuacion-proposito`). |
| Calidad de datos | Grado en que los datos son adecuados para su propósito; se mide con dimensiones, reglas e indicadores (`calidad-datos`). |
| Clave foránea | Columna que referencia la clave primaria de otra tabla (`clave-foranea`). Ampliación externa. |
| Clave primaria | Columna o conjunto de columnas que identifica de forma única y no nula cada registro (`clave-primaria`). Ampliación externa. |
| Cobertura de verificación | Proporción del lote que tiene una fuente de referencia con la cual verificar la exactitud (`cobertura-verificacion`). |
| Completitud (Completeness) | Grado en que los atributos obligatorios tienen valor (`completitud-datos`). |
| Confiabilidad de los datos | Confianza en que el dato es correcto, coherente y rastreable para decidir (`confiabilidad-datos`). |
| Consistencia (Consistency) | Ausencia de contradicciones entre datos y entre sistemas (`consistencia-datos`). |
| Criticidad de una regla | Gravedad de que la regla falle; una regla crítica detiene el lote (`criticidad-regla`). |
| Cuarentena de registros | Apartar registros inutilizables sin borrarlos hasta decidir su destino (`cuarentena-datos`). |
| Data Custodian | Rol que opera y protege la infraestructura técnica de los datos (`data-custodian`). Ampliación externa. |
| Data Owner | Propietario de los datos; aprueba reglas, umbrales y prioridades (`data-owner`). |
| Data Steward | Administrador de datos; investiga, documenta y coordina la corrección (`data-steward`). |
| Dimensión de calidad | Aspecto medible de la calidad: exactitud, completitud, consistencia y otras (`dimension-calidad`). |
| Estandarización de datos | Fijar formatos, catálogos, unidades y nomenclatura comunes (`estandarizacion-datos`). |
| Exactitud (Accuracy) | Qué tanto el dato representa el valor verdadero; el libro la llama precisión (`exactitud-datos`). |
| Fuente de referencia verificada | Fuente confiable contra la que se compara un dato para evaluar su exactitud (`fuente-referencia`). |
| Imputación | Sustituir un faltante por un valor estimado con una regla (`imputacion`). Ampliación externa. |
| Incidencia de calidad | Registro de un incumplimiento con su medición, hipótesis, causa, acción y responsable (`incidencia-calidad`). |
| Indicador de calidad | Resumen cuantitativo de cuántos registros cumplen una regla (`indicador-calidad`). |
| Integridad de datos | Datos no alterados indebidamente, completos y confiables en el tiempo (`integridad-datos`). |
| Integridad de dominio | El valor pertenece al conjunto permitido (`integridad-dominio`). Ampliación externa. |
| Integridad de entidad | Cada registro tiene una clave única y no nula (`integridad-entidad`). Ampliación externa. |
| Integridad referencial | Toda clave foránea apunta a un registro existente (`integridad-referencial`). Ampliación externa. |
| Integridad semántica | El dato respeta el significado y las reglas de negocio (`integridad-semantica`). Ampliación externa. |
| ISO/IEC 25012 | Modelo de calidad de datos con 15 características; no define fórmulas ni umbrales aquí (`iso-25012`). |
| Monitoreo de calidad | Repetir la medición por lotes para detectar tendencias y desviaciones (`monitoreo-calidad`). |
| Normalización de datos (valores) | Unificar variantes de un mismo valor, por ejemplo «Dado de alta» y «D» (`normalizacion-datos`). |
| Normalización estadística | Reescalar o transformar variables numéricas, por ejemplo antes de modelar (`normalizacion-estadistica`). |
| Normalización relacional | Organizar tablas en formas normales para evitar redundancia (`normalizacion-relacional`). Ampliación externa. |
| Oportunidad (Timeliness) | El dato está disponible y actualizado cuando se necesita (`oportunidad-datos`). Ampliación externa. |
| Precision (Precisión) | Repetibilidad de mediciones; no es la «precisión (Accuracy)» del libro (`precision-medicion`). Ampliación externa. |
| Quality Gate | Punto de decisión donde las reglas, umbrales y criticidades dejan pasar o detienen un lote (`quality-gate`). |
| Registro de excepciones | Bitácora de las excepciones y decisiones tomadas sobre registros no conformes (`registro-excepciones`). |
| Registro huérfano | Registro hijo cuya clave foránea no tiene registro padre (`registro-huerfano`). Ampliación externa. |
| Registro no evaluable | Registro para el que no se puede decidir si cumple una regla; sale del denominador y se reporta aparte (`registro-no-evaluable`). |
| Regla de calidad | Condición verificable sobre un dato (`regla-calidad`). |
| Remediación de datos | Decidir y aplicar, con evidencia, qué hacer con los registros no conformes (`remediacion-datos`). |
| Reporte de calidad | Comunicación de los indicadores, estados y acciones de un lote (`reporte-calidad`). |
| Restricción | Regla declarada en el esquema: `NOT NULL`, `UNIQUE`, `CHECK`, clave primaria o foránea (`restriccion-datos`). Ampliación externa. |
| Revalidación | Volver a aplicar todas las reglas después de cambiar los datos (`revalidacion`). |
| Umbral de aceptación | Mínimo que debe alcanzar un indicador; ilustrativo en esta clase (`umbral-aceptacion`). |
| Unicidad (Uniqueness) | Cada entidad aparece una sola vez (`unicidad-datos`). Ampliación externa. |
| Validación de datos | Comprobar que los datos cumplen requisitos de formato, integridad y lógica (`validacion-datos`). |
| Validez (Validity) | El valor respeta formato, tipo y dominio permitidos (`validez-datos`). Ampliación externa. |

## Referencias

### Documentos institucionales consultados

Contreras Ortiz, M. S., Puerto Moreno, S. A. y Suárez Rojas, A. L. (2026). *Adquisición, gestión y gobernanza de datos*. Ediciones USTA Tunja. Se cita por página del visor PDF: eje de calidad e integridad (pp. 54-55), calidad por propósito y dimensiones (pp. 56-58), validación, normalización y estandarización (pp. 58-59), costos de la mala calidad (p. 60), marco de gobernanza y roles (p. 41), reglas de validación y auditoría (pp. 43-44) y glosario (pp. 93-95).

Universidad Santo Tomás. (s. f.). *Actividad 2.1* (descripción de la actividad, pp. 2-8). Aula virtual.

Universidad Santo Tomás. (s. f.). *Ruta general de aprendizaje: Adquisición, Gestión y Gobernanza de Datos* (pp. 2-4, 7-9 y 12). Aula virtual.

Las citas del libro a Nicholson et al. (2025), Bernardo et al. (2024), Pontes y Albuquerque (2021), Orellana et al. (2024) y Shah et al. (2021) se mencionan tal como las usa el libro; sus referencias completas están en su bibliografía (por ejemplo, pp. 100 y 102). La guía no las reproduce ni las verificó de forma independiente.

### Referencias externas (ampliaciones y lecturas)

- Batini, C. y Scannapieco, M. (2016). *Data and information quality*. Springer.
- DAMA International. (2017). *DAMA-DMBOK: Data management body of knowledge* (2.ª ed.). Technics Publications.
- Elmasri, R. y Navathe, S. B. (2016). *Fundamentals of database systems* (7.ª ed.). Pearson.
- ISO/IEC. (2008). *ISO/IEC 25012:2008. Software engineering — Software product quality requirements and evaluation (SQuaRE) — Data quality model*.
- Wang, R. Y. y Strong, D. M. (1996). Beyond accuracy: What data quality means to data consumers. *Journal of Management Information Systems, 12*(4), 5-33.
- Documentación oficial de pandas y del módulo `sqlite3` de Python, y documentación de SQLite sobre restricciones y claves foráneas.

### Recursos de la clase

- Notebook de la clase y página de recursos de la Clase 03 (diapositiva 29).
- Simulaciones de las diapositivas 12, 14, 17, 22 y 24, con los mismos datos y el mismo cálculo de referencia que esta guía.

### Límites de la guía

Los ejemplos, los datos sintéticos, las fórmulas con numerador y denominador, la categoría «no evaluable», los umbrales, la criticidad, el Quality Gate, el plan de remediación y el monitoreo son desarrollos didácticos propios; no reproducen texto institucional ni son requisitos de la actividad. Los umbrales pertenecen a una organización ficticia y no son exigencias institucionales, normativas ni de ISO/IEC 25012. Las secciones rotuladas como ampliación de literatura externa (validez, unicidad, oportunidad, tipos de integridad, restricciones SQL, normalización relacional y las características de ISO/IEC 25012 distintas de las tres que cita el libro) no forman parte de la rúbrica. Todos los resultados se calculan con los datos sintéticos declarados al inicio y pueden recalcularse con el código incluido, que se ejecutó con Python, pandas y sqlite3. Las mediciones del apartado sobre *Precision* y el catálogo de estados del apartado de normalización son ejemplos aparte, sin relación con el lote. Esta guía no sustituye las instrucciones oficiales de la Actividad 2.1.
