import { p, h, list, table, flow, callout, q, refs, formula, code, G } from './helpers.mjs';

export default {
  'cardinalidad': {
    kind: 'academic',
    context: "La cardinalidad de la relación entre las dos tablas (1:1, 1:N, N:1, N:M) determina cuántas filas devuelve un JOIN y qué pasa con las sumas y los promedios. Esta ampliación enseña a anticipar el resultado antes de ejecutar la unión y a detectar la expansión de filas.",
    concepts: ['cardinalidad', 'cardinalidad-relacion', 'expansion-filas', 'duplicacion-metricas', 'granularidad', 'clave-primaria', 'clave-foranea', 'duplicados'],
    guide: { section: G.g3 },
    sections: {
      fundamentos: [
        h("Qué mide la cardinalidad y por qué manda sobre el resultado"),
        p("La cardinalidad de una relación indica cuántas filas de una tabla pueden corresponder a una fila de la otra. Observada sobre los datos y no solo sobre el diseño, se obtiene mirando el máximo de repeticiones de una clave en cada lado: si en ambos lados ninguna clave se repite, la relación es **1:1**; si solo se repite en la derecha, **1:N**; si solo en la izquierda, **N:1**; si se repite en ambos, **N:M**. El libro no desarrolla este análisis; es **elaboración didáctica** para entender la fusión de datos de las pp. 64–65."),
        formula("filas(INNER) = Σ_k a_k · b_k", "a_k y b_k son las filas con la clave k en la tabla izquierda y en la derecha. En 1:1 todos los productos valen 1 (o 0) y el resultado no supera a la tabla más pequeña. En 1:N, cada fila del lado «uno» se repite tantas veces como filas del lado «muchos» tenga. En N:M los dos lados se repiten y el resultado puede ser mayor que cualquiera de las dos tablas."),
        table("Escenarios del simulador (datos sintéticos del caso)", ['Escenario', 'Cardinalidad observada', 'Filas L / R', 'INNER', 'LEFT', 'RIGHT', 'FULL', 'CROSS'], [
          ['Clientes y contactos (por `customer_id`)', '1:1', '4 / 4', '3', '4', '4', '5', '16'],
          ['Clientes y facturas (por cliente)', '1:N', '4 / 6', '5', '6', '6', '7', '24'],
          ['Facturas y promociones (por `plan_cod`)', 'N:M', '4 / 3', '5', '6', '5', '6', '12'],
          ['CRM con C07 repetido y facturas', 'N:1 (se esperaba 1:1)', '3 / 2', '3', '3', '3', '3', '6']
        ]),
        h("Expansión de filas y duplicación de sumas y promedios"),
        p("Cuando una fila se repite en el resultado, **todo lo que la acompañe se repite también**, incluidas las medidas numéricas. Sumar o promediar esas medidas sin advertirlo produce cifras que no corresponden a la realidad. Es la **duplicación de métricas**."),
        table("Cómo cambia una medida según la relación (suma de `valor` de la tabla de facturas)", ['Escenario', 'Suma antes de unir', 'Suma tras INNER', 'Qué ocurrió'], [
          ['1:N clientes con facturas', '597 400', '551 500', 'Se pierde la factura F13 (cliente inexistente); no hay duplicación'],
          ['N:M facturas con promociones', '505 600', '805 500', 'Las facturas del plan P3 (dos de 189 900) se repiten una vez por cada promoción de P3 (dos); la factura del plan P2 desaparece porque no tiene promociones'],
          ['N:1 por C07 duplicado', '125 800', '205 700', 'La factura F10 (79 900) de C07 aparece dos veces porque el CRM trae a C07 dos veces']
        ]),
        p("En el caso N:M el **promedio** también se distorsiona: antes de unir, las cuatro facturas promedian 126 400 (505 600 / 4); tras el INNER, las cinco filas resultantes promedian 161 100 (805 500 / 5). El promedio subió porque las facturas más caras se contaron dos veces y la más barata se perdió, no porque las facturas hayan cambiado."),
        callout('warning', "El conteo de filas no basta como control", "Una unión puede dejar el número de filas igual y aun así corromper las sumas: al unir las 13 facturas válidas con las promociones (INNER por plan) el resultado tiene 13 filas, como la base, pero la suma de Hogar pasa de 457 300 a 137 700 y la de Empresa de 949 500 a 1 899 000. Se pierden filas de unos planes y se duplican las de otros. Además del conteo, se reconcilia la suma.")
      ],
      aplicacion: [
        h("Anticipar antes de unir"),
        flow("Antes de ejecutar un JOIN", ["Declarar el grano de cada tabla", "Contar filas por clave en cada lado", "Deducir la cardinalidad y el número esperado de filas", "Ejecutar el JOIN con una validación (validate=) o una prueba", "Reconciliar conteo y suma con el origen"]),
        code('card_sql', "Se cuentan las filas por clave en cada lado (P3 tiene 2 facturas y 2 promociones, P2 no tiene promociones) y se compara la tabla antes y después de unirla. La suma pasa de 505 600 a 805 500 con INNER y a 885 400 con LEFT, que conserva la factura de P2. Los números coinciden con el simulador."),
        code('card_py', "En pandas, `validate` convierte la sospecha en un error: pedir `one_to_many` falla porque la clave `plan_cod` se repite también en la izquierda. Con `validate='one_to_many'` (o `many_to_one`) se documenta la cardinalidad que se espera y el código se detiene si los datos la contradicen."),
        list([
          "**Duplicados en una clave que debía ser única** (como C07 en el CRM) convierten un 1:1 en N:1 y duplican las filas del otro lado: se resuelve **antes** de unir.",
          "**Unir y luego agregar** multiplica; **agregar y luego unir** conserva el grano de la tabla principal (se retoma en el laboratorio de agregación y en la contingencia de granularidad).",
          "**N:M** casi nunca debe unirse directamente para sumar: se agrega primero cada lado a un grano común o se usa una tabla puente."
        ])
      ],
      repaso: [
        q("Una tabla de 100 clientes se une por `customer_id` con una tabla de 300 facturas (cada cliente tiene entre 1 y 5). ¿Cuántas filas devuelve un LEFT JOIN desde clientes, como mínimo y como máximo, si todas las facturas tienen cliente?", "Como mínimo 300: cada factura aparece una vez con su cliente, y los clientes sin facturas añaden filas. Si todos los clientes tienen al menos una factura, devuelve exactamente 300; si hay clientes sin facturas, 300 más uno por cada cliente sin facturas. Cada fila del lado «uno» se repite según las del lado «muchos», y por eso sumar una columna de clientes tras el JOIN la inflaría."),
        q("Un analista une facturas con promociones por `plan_cod` y suma `valor`. Obtiene un total mayor que el de la tabla de facturas. ¿Qué pasó y cómo lo comprobaría?", "La relación es N:M: las facturas de un plan se repiten una vez por cada promoción de ese plan, y el valor se suma varias veces. Se comprueba contando filas por `plan_cod` en cada lado antes de unir (o usando `validate` en `merge`) y comparando la suma antes y después de la unión; la diferencia debe explicarse con las repeticiones."),
        q("¿Por qué el número de filas igual antes y después de un JOIN no garantiza que la unión sea correcta?", "Porque pueden perderse filas de unos grupos y duplicarse las de otros en la misma cantidad. En el caso, unir las 13 facturas con las promociones devuelve 13 filas, pero Hogar baja de 457 300 a 137 700 y Empresa sube de 949 500 a 1 899 000. El control debe incluir la reconciliación de sumas por grupo."),
        refs([
          "«Adquisición, gestión y gobernanza de datos», pp. 64–65 (fusión de datos y tipos de unión)",
          "Elaboración didáctica: cardinalidad observada, expansión de filas y duplicación de métricas",
          "Documentación oficial de pandas: merge (parámetros validate e indicator)"
        ])
      ]
    }
  },

  'union-vs-join': {
    kind: 'academic',
    context: "Apilar tablas (UNION en SQL, concat en pandas) añade filas con el mismo esquema; unirlas (JOIN, merge) añade columnas según una clave. Confundirlas, o apilar tablas con esquemas distintos, produce resultados que parecen válidos pero no lo son.",
    concepts: ['union-vertical', 'fusion-datos', 'inner-join', 'compatibilidad-esquema', 'duplicados', 'expansion-filas'],
    guide: { section: G.g3 },
    sections: {
      fundamentos: [
        h("Dos operaciones, dos formas del resultado"),
        table("Unión vertical frente a unión por clave", ['Aspecto', 'Apilar (UNION, concat)', 'Unir por clave (JOIN, merge)'], [
          ['Qué añade', 'Filas', 'Columnas'],
          ['Requisito', 'Mismo esquema: columnas con el mismo significado y orden o nombre', 'Una clave compartida y comparable'],
          ['Pregunta que responde', '«¿Y las demás filas del mismo tipo?» (otro mes, otra sucursal, otro archivo)', '«¿Qué más sé de esta fila?» (atributos de otra tabla sobre la misma entidad)'],
          ['Número de filas', 'Suma de las filas de las tablas', 'Depende de la cardinalidad'],
          ['Riesgo típico', 'Columnas desalineadas o duplicados exactos', 'Expansión de filas, huérfanos y claves nulas']
        ]),
        p("En SQL, `UNION ALL` apila **todas** las filas; `UNION` apila y además **elimina las filas repetidas** (compara la fila completa). En pandas, `concat` apila por defecto sin eliminar repetidos (se usa `drop_duplicates` aparte) y alinea las columnas **por nombre**: una columna que no existe en una de las tablas queda vacía en sus filas. Es **elaboración didáctica**; el libro menciona la combinación de fuentes por clave («Adquisición, gestión y gobernanza de datos», pp. 64–65)."),
        callout('error', "UNION puede perder hechos", "Si se eliminan repetidos sin incluir la columna que distingue un hecho de otro (la factura), dos hechos distintos con los mismos valores se tratan como uno. Con las facturas del caso, apilar los dos periodos conservando la factura da 15 filas; omitiéndola con `UNION` da 12: se pierden F02, F04 y F07, que repiten el cliente y el valor de F01, F03 y F06 en otro periodo.")
      ],
      aplicacion: [
        code('union_py', "Se apilan los dos periodos de facturas (5 más 10 filas = 15, mismas 6 columnas) y se compara con la unión por clave del CRM con el ERP (14 filas y 11 columnas: más columnas y una fila por cada factura, más C09 sin facturas). El error típico es apilar tablas con esquemas distintos: `concat` de CRM y ERP crea 12 columnas y 24 celdas vacías porque las columnas no se alinean (`customer_id` frente a `id_cliente`) y mezcla clientes con facturas."),
        code('union_sql_py', "En SQL, `UNION ALL` apila 15 filas; `UNION` con la columna `factura` conserva 15 porque cada fila es distinta; sin ella, la misma consulta devuelve 12. Se ejecuta con el módulo `sqlite3` de Python sobre el ERP del caso."),
        h("Cuándo apilar y cuándo unir"),
        list([
          "**Apila** cuando recibes lotes del mismo esquema (facturas de octubre y de noviembre, archivos de distintas sucursales). Antes, alinea nombres y tipos y, si necesitas saber de dónde vino cada fila, agrega una columna de origen.",
          "**Une** cuando quieres enriquecer una entidad con atributos de otra tabla. Antes, declara la clave y la cardinalidad esperada.",
          "**No uses `UNION` para «quitar duplicados» sin pensar:** primero define qué es un duplicado (¿misma factura? ¿mismo cliente y valor?). Para repetidos exactos de una clave, se usa una regla de consolidación documentada (como la de C07)."
        ])
      ],
      repaso: [
        q("Se tienen las facturas de octubre y de noviembre con las mismas columnas. ¿Se apilan o se unen? ¿Qué cambia en la forma de la tabla?", "Se apilan: las dos tablas tienen el mismo esquema y representan hechos del mismo tipo en periodos distintos. Cambia el número de filas (suma de las dos) y no cambia el de columnas. Un JOIN por cliente no es lo correcto, porque emparejaría cada factura de octubre con cada factura de noviembre del mismo cliente."),
        q("¿Qué ocurre con `pd.concat` al apilar el CRM y el ERP sin mapear sus columnas?", "Genera la unión de las columnas de ambas tablas (12 en el caso), deja vacías las que una tabla no tiene y mezcla filas de clientes con filas de facturas en la misma tabla. No falla ni avisa: el resultado parece una tabla válida con muchas celdas vacías. La prevención es mapear antes de apilar y revisar las columnas resultantes."),
        refs([
          "«Adquisición, gestión y gobernanza de datos», pp. 64–65 (fusión de datos)",
          "Elaboración didáctica: UNION frente a JOIN y casos del ERP sintético",
          "Documentación oficial de pandas: concat, merge y drop_duplicates; documentación de SQLite: operadores compuestos (UNION, UNION ALL)"
        ])
      ]
    }
  },

  'claves-nulas': {
    kind: 'academic',
    context: "Una clave nula no significa lo mismo en SQL y en pandas: SQL nunca empareja NULL con NULL, mientras que `merge` de pandas sí empareja los valores nulos entre sí. El mismo JOIN puede devolver filas distintas según la herramienta. Además, igualdad de identificador no es identidad semántica.",
    concepts: ['semantica-nulos-join', 'valores-faltantes', 'clave-integracion', 'inner-join', 'registro-huerfano', 'integridad-referencial', 'cardinalidad'],
    guide: { section: G.g3 },
    sections: {
      fundamentos: [
        h("Dos semánticas para la misma ausencia"),
        p("En SQL, `NULL` significa «valor desconocido» y la comparación `NULL = NULL` no es verdadera ni falsa: es **desconocida**; una condición de JOIN solo conserva las filas donde es verdadera, de modo que una clave nula **nunca** coincide con nada, ni siquiera con otra nula. En pandas, `merge` trata los valores nulos (`NaN` o `None`) de la clave como **iguales entre sí**, de modo que dos filas con la clave vacía se emparejan. Es una diferencia documentada de las herramientas y **elaboración didáctica** para esta clase."),
        table("Escenario de claves nulas (facturas F12, F13 y F14 con tickets T04 y T08)", ['Tipo', 'Filas con semántica SQL', 'Filas con semántica pandas', 'Por qué cambia'], [
          ['INNER', '1', '2', 'pandas empareja F14 (cliente nulo) con T08 (cliente nulo)'],
          ['LEFT', '3', '3', 'La izquierda se conserva igual; cambia cuántas filas tienen pareja (1 frente a 2)'],
          ['RIGHT', '2', '2', 'La derecha se conserva igual; cambia cuántas tienen pareja'],
          ['FULL', '4', '3', 'En SQL, F14 y T08 quedan como filas separadas sin pareja; en pandas se funden en una']
        ]),
        callout('warning', "El peligro de la coincidencia falsa", "En el caso, la factura F14 (sin cliente) y el ticket T08 (sin cliente) no tienen ninguna relación entre sí. Si la herramienta los empareja por tener ambos la clave vacía, se atribuye al ticket una factura que no le corresponde. La coincidencia entre dos ausencias no es evidencia de nada: dos valores desconocidos no son «el mismo» valor."),
        h("Igualdad de identificador no es identidad"),
        p("Aun con claves no nulas, dos filas con el mismo identificador pueden no ser la misma entidad, y dos filas con identificadores distintos pueden serlo (C07 en el CRM aparece dos veces con la misma clave y el mismo correo; el ticket T07 trae la referencia C08 con un correo que no coincide con ningún cliente del CRM). La unión por clave decide **igualdad sintáctica**; la identidad semántica se verifica con un atributo fuerte adicional (correo) y se resuelve con una regla de datos maestros (diapositiva de datos maestros).")
      ],
      aplicacion: [
        code('nulos_sql', "En SQLite, el JOIN con `=` devuelve 1 fila en INNER y 3 en LEFT. El operador `IS` (que en SQLite se comporta como una igualdad que acepta NULL) devuelve 2 filas: es la forma de pedir explícitamente la semántica de pandas. Otros motores usan `IS NOT DISTINCT FROM`. Pedirlo debe ser una decisión consciente y documentada, no un accidente."),
        code('nulos_py', "`merge` empareja F14 con T08 por la clave nula y devuelve 2 filas. La columna `_merge` (por `indicator=True`) no lo advierte: ambas aparecen como `both`. El control correcto es excluir las claves nulas **antes** de unir (`dropna`) y tratarlas aparte, y contar las claves nulas de cada tabla; así el INNER vuelve a 1 fila."),
        h("Buenas prácticas"),
        list([
          "**Cuenta las claves nulas** de cada tabla antes de unir y decide qué se hace con ellas (rechazar, pendiente o investigar).",
          "**Excluye explícitamente** las claves nulas del JOIN de pandas con `dropna(subset=[clave])`; en SQL, ya no coinciden, pero conviene escribir `WHERE clave IS NOT NULL` para que la intención quede a la vista.",
          "**Documenta la semántica** que usas cuando migras una consulta entre SQL y pandas: la misma lógica puede devolver filas distintas.",
          "**No uses una clave nula como si fuera un valor** (por ejemplo, rellenarla con `-1` o «sin dato» y unir): fabrica coincidencias entre registros que no tienen relación."
        ])
      ],
      repaso: [
        q("¿Por qué un INNER JOIN en SQL entre `facturas` y `tickets` no empareja a F14 con T08, aunque ambos tienen cliente nulo?", "Porque en SQL `NULL = NULL` se evalúa como desconocido, no como verdadero, y el JOIN solo conserva las filas donde la condición es verdadera. Es lo correcto desde el punto de vista de los datos: dos ausencias no demuestran que sean la misma entidad."),
        q("Un analista traslada una consulta de SQL a pandas y obtiene una fila más en un INNER JOIN. ¿Cuál es la causa más probable y cómo la verifica?", "Hay claves nulas en ambas tablas: `merge` las empareja entre sí. Se verifica contando las claves nulas de cada lado y comparando con `dropna(subset=[clave])` antes de unir; si el conteo vuelve al de SQL, esa era la causa."),
        q("¿Qué diferencia hay entre una clave nula y una clave inexistente en el CRM (como el cliente 11 de la factura F13)?", "La clave nula es ausencia de identificador (no se sabe a qué cliente pertenece la fila) y se rechaza o se investiga en el origen. La clave inexistente es un identificador presente que no tiene registro en la otra tabla (huérfano de integridad referencial) y se deja pendiente de revisión. Son defectos distintos, con decisiones distintas."),
        refs([
          "Elaboración didáctica: semántica de nulos en JOIN (SQL frente a pandas)",
          "Documentación oficial de pandas: merge (tratamiento de claves nulas, validate e indicator)",
          "Documentación de SQLite: operadores `=` e `IS` y lógica con NULL",
          "Clase 03: integridad referencial y registros huérfanos"
        ])
      ]
    }
  },

  'arquitecturas-analiticas': {
    kind: 'academic',
    context: "El comparador de arquitecturas contrasta Data Warehouse, Data Lake, Lakehouse, federación y virtualización por dónde viven los datos, cuándo se les da estructura, quién los consume y cómo se gobiernan. Es un modelo cualitativo: no mide costo, latencia ni capacidad.",
    concepts: ['data-warehouse', 'data-lake', 'data-lakehouse', 'federacion-datos', 'virtualizacion-datos', 'etl', 'elt', 'olap', 'oltp', 'metadatos'],
    guide: { section: G.g4 },
    sections: {
      fundamentos: [
        h("Qué es cada arquitectura"),
        p("El libro presenta el **Data Warehouse** como un repositorio integrado, histórico, no volátil y separado de los sistemas transaccionales (Inmon, 1990), alimentado con ETL desde fuentes relacionales, planos, CSV, XML u hojas de cálculo («Adquisición, gestión y gobernanza de datos», pp. 61–62). El **Data Lake** conserva los datos en su formato original, sin estructura inicial, en contraste con el Data Warehouse («Adquisición, gestión y gobernanza de datos», pp. 80–81). La **federación** y la virtualización consultan las fuentes sin copiarlas («Adquisición, gestión y gobernanza de datos», pp. 60–61, 67–69). El **Lakehouse** pretende combinar ambos mundos y solo aparece citado en la bibliografía del libro (Janssen et al., 2024, p. 91): su desarrollo aquí es **profundización** (Armbrust et al., 2021)."),
        table("Comparador por criterios (descripción cualitativa)", ['Criterio', 'Data Warehouse', 'Data Lake', 'Lakehouse (profundización)', 'Federación / virtualización'], [
          ['Qué almacena', 'Datos integrados y limpios, con historia', 'Datos en formato original (estructurados y no estructurados)', 'Datos del lago con una capa de gestión tipo almacén', 'No almacena: consulta las fuentes'],
          ['Cuándo se da estructura', 'Antes de cargar (esquema en la escritura)', 'Al leer o al usar (esquema en la lectura)', 'Se exige esquema y transacciones sobre el almacenamiento abierto', 'La define la vista unificada'],
          ['Consumidores típicos', 'Informes, tableros, análisis OLAP', 'Ciencia de datos y exploración', 'Informes y ciencia de datos sobre la misma copia', 'Consultas puntuales o cuando no se puede copiar'],
          ['Control de calidad', 'En la carga (ETL)', 'Posterior: se aplica al usar o en capas siguientes', 'Mediante reglas y capas sobre el almacenamiento', 'En la vista; las fuentes conservan sus defectos'],
          ['Gobierno', 'Catálogo, linaje y accesos más directos', 'Exige metadatos y catálogo para no volverse un «pantano»', 'Catálogo y control unificados (es su propuesta)', 'Permisos de cada fuente más los de la vista'],
          ['Límite principal', 'Rígido ante datos nuevos o sin estructura', 'Sin gobierno, los datos se vuelven difíciles de encontrar y confiar', 'Mayor complejidad; depende de la plataforma elegida', 'Rendimiento y disponibilidad de las fuentes']
        ]),
        callout('info', "Rótulos", "Las definiciones de Data Warehouse y Data Lake y la idea de federación provienen del libro (pp. 60–62, 67–69, 80–81). La tabla por criterios es **elaboración didáctica**. El Lakehouse y la distinción esquema en la escritura frente a esquema en la lectura son **profundización**; los detalles de implementación dependen de cada plataforma y no se tratan aquí."),
        h("Capas, no solo cajas"),
        p("Una arquitectura analítica se entiende por capas: **fuentes**, **ingesta** (ETL o ELT), **almacenamiento**, **gobierno** (metadatos, calidad, linaje, accesos) y **consumo** (informes, análisis, modelos). El ETL transforma antes de cargar; el ELT carga primero y transforma en el destino. Cambiar de arquitectura mueve la responsabilidad de la calidad de una capa a otra, pero no la elimina: el libro advierte que una mala calidad produce hallazgos erróneos («Adquisición, gestión y gobernanza de datos», pp. 54–55).")
      ],
      aplicacion: [
        h("Cómo usar el comparador"),
        list([
          "**Elige un escenario** (por ejemplo, informes mensuales con historia, datos de texto sin esquema o datos que no pueden salir del origen) y observa qué arquitectura destaca por criterio.",
          "**Cambia una condición** (más datos sin estructura, mayor necesidad de frescura, restricciones de seguridad) y observa qué recomendación se desplaza y por qué.",
          "**Escribe la justificación** con el patrón «elijo X porque el escenario exige A y B; su límite es C, y lo mitigo con D». Es la forma del paso 7 de la Actividad 2.1 (Actividad 2.1, p. 4)."
        ]),
        callout('warning', "Límites del comparador", "Es una simulación pedagógica y cualitativa. No modela infraestructura real, no calcula costos, latencias, volúmenes ni capacidad de almacenamiento, y no hay cifras universales: el resultado de una arquitectura depende del proveedor, del equipo y de las cargas de trabajo. Úsalo para argumentar con criterios, no para dimensionar un sistema."),
        callout('tip', "Una arquitectura no es excluyente", "Muchas organizaciones combinan: un lago para datos en bruto, un almacén para los conjuntos gobernados y consultas federadas para lo que no puede copiarse. El comparador ayuda a decidir qué parte va dónde.")
      ],
      repaso: [
        q("¿En qué momento se aplica la estructura en un Data Warehouse y en un Data Lake, y qué riesgo introduce cada uno?", "En el Data Warehouse se aplica antes de cargar (el ETL limpia y mapea al modelo común), de modo que los datos consultables están gobernados; el riesgo es la rigidez frente a datos nuevos o sin estructura. En el Data Lake se conserva el formato original y la estructura se da al usar los datos; el riesgo es que sin metadatos y catálogo nadie sepa qué hay ni si puede confiar en ello."),
        q("¿Por qué el Lakehouse se rotula como profundización en esta clase?", "Porque el libro solo lo cita en la bibliografía («Adquisición, gestión y gobernanza de datos», p. 91, Janssen et al., 2024) sin desarrollarlo. Su descripción proviene de literatura externa (Armbrust et al., 2021) y se marca así para distinguir qué es contenido institucional y qué es ampliación."),
        q("Una vista federada consulta tres sistemas. ¿Qué dependencia crea que un Data Warehouse no tiene?", "Depende de que todas las fuentes estén disponibles y respondan en el momento de la consulta, y cada consulta analítica carga a esos sistemas. El almacén, en cambio, absorbe esa carga en la ventana del ETL y responde con los datos ya copiados."),
        refs([
          "«Adquisición, gestión y gobernanza de datos», pp. 61–62 (Data Warehouse, ETL, esquema en estrella) y pp. 80–81 (Data Lake)",
          "«Adquisición, gestión y gobernanza de datos», pp. 60–61 y 67–69 (federación); p. 91 (Janssen et al., 2024, solo en referencias)",
          "Profundización: Armbrust, M., Ghodsi, A., Xin, R., & Zaharia, M. (2021). Lakehouse: A new generation of open platforms that unify data warehousing and advanced analytics. CIDR 2021",
          "Elaboración didáctica: criterios del comparador de arquitecturas (simulación pedagógica)"
        ])
      ]
    }
  },

  'metodos-federacion': {
    kind: 'academic',
    context: "El libro describe tres métodos de federación: compartir (acceso bajo reglas), intercambiar (transferir con estándares) y sincronizar (mantener consistentes los datos entre sistemas). Esta ampliación los distingue con ejemplos del caso y explica el riesgo de la desincronización.",
    concepts: ['data-sharing', 'data-exchange', 'sincronizacion-datos', 'federacion-datos', 'fuente-verdad', 'metadatos', 'data-owner', 'data-steward'],
    guide: { section: G.g4 },
    sections: {
      fundamentos: [
        h("Tres métodos, tres preguntas"),
        table("Métodos de federación («Adquisición, gestión y gobernanza de datos», pp. 67–68) y ejemplos del caso", ['Método', 'Pregunta que responde', 'Qué requiere', 'Ejemplo del caso (elaboración didáctica)'], [
          ['Compartición (data sharing)', '¿Quién puede acceder a los datos del otro sistema y bajo qué reglas?', 'Acuerdos, catálogos y controles de acceso', 'El área comercial consulta una vista del CRM con ciudad y segmento, sin ver el correo personal'],
          ['Intercambio (data exchange)', '¿Cómo se transfieren los datos de un sistema a otro?', 'Formatos y protocolos estándar y un contrato de datos', 'El ERP entrega cada mes un archivo de facturas con columnas, tipos y periodos acordados'],
          ['Sincronización', '¿Cómo se mantienen consistentes los datos que viven en varios sistemas?', 'Reglas de qué sistema manda, frecuencia y detección de cambios', 'Un cambio de segmento en el CRM se propaga al ERP para que C05 deje de figurar como Hogar']
        ]),
        p("El libro distingue estos tres métodos y advierte el riesgo de la **desincronización**: cuando los sistemas dejan de coincidir, las decisiones se toman con versiones contradictorias («Adquisición, gestión y gobernanza de datos», pp. 67–68). Los ejemplos son **elaboración didáctica**."),
        h("La desincronización en el caso"),
        p("El cliente C05 (Sofía León) figura como **Empresa** en el CRM y como tipo **R** (Hogar) en el ERP. Es una desincronización de un atributo compartido. La política del caso es que el CRM es la fuente de verdad del segmento; mientras el ERP no se actualice, cada integración debe resolver el conflicto de la misma forma y registrarlo. Si no, dos informes pueden asignar la misma factura (F08, de 189 900) a segmentos distintos."),
        flow("Ciclo básico de una sincronización", ["Detectar el cambio (fecha de modificación, marca de versión o comparación)", "Decidir qué sistema manda para ese atributo", "Aplicar el cambio al sistema receptor", "Verificar con una reconciliación (conteos y sumas de control)", "Registrar el resultado y los conflictos"]),
        callout('info', "Límite del libro", "El libro presenta los tres métodos de forma conceptual. Las estrategias concretas (carga completa frente a incremental, resolución de conflictos por «el último gana» o por fuente de verdad) son **elaboración didáctica**; no se atribuyen al libro ni se detallan herramientas.")
      ],
      aplicacion: [
        h("Qué verificar en cada método"),
        table("Controles mínimos", ['Método', 'Control', 'Señal de problema'], [
          ['Compartición', 'Qué roles ven qué columnas; quién autoriza y quién audita', 'Acceso a datos personales sin necesidad; accesos sin dueño del dato'],
          ['Intercambio', 'Contrato del archivo: columnas, tipos, formatos de fecha, codificación; conteo de filas recibido frente a enviado', 'Cambio silencioso de una columna; filas recibidas distintas de las enviadas'],
          ['Sincronización', 'Reconciliación periódica (conteos y sumas) y registro de conflictos', 'El mismo atributo con valores distintos en dos sistemas; cambios que nunca llegan']
        ]),
        list([
          "**Conecta con la fuente de verdad:** en un atributo compartido (segmento), se define qué sistema manda. Sin esa definición, sincronizar solo propaga el último cambio, sea o no el correcto.",
          "**Conecta con los roles de gobernanza:** el dueño del dato (data owner) decide qué sistema es la fuente y el custodio (data steward) mantiene las reglas y las revisa (Clase 02).",
          "**Con volúmenes reales**, la frecuencia de intercambio y de sincronización es una decisión del negocio; aquí no se propone una cifra."
        ])
      ],
      repaso: [
        q("¿En qué se diferencia el intercambio de la compartición de datos?", "En el **intercambio** los datos se transfieren de un sistema a otro con formatos y protocolos acordados, y quien los recibe tiene su copia. En la **compartición** el acceso se concede bajo reglas y los datos permanecen en su sistema de origen. La primera mueve datos; la segunda gobierna el acceso."),
        q("El CRM y el ERP tienen el segmento de C05 distinto. ¿Es un problema de intercambio, de compartición o de sincronización? ¿Qué se necesita para resolverlo?", "De sincronización: un atributo compartido dejó de coincidir entre dos sistemas. Se necesita definir la fuente de verdad (el CRM), un mecanismo para propagar el valor correcto y una reconciliación que detecte cuándo vuelve a divergir; mientras tanto, cada integración debe aplicar la misma regla y registrar el conflicto."),
        refs([
          "«Adquisición, gestión y gobernanza de datos», pp. 67–68 (compartición, intercambio y sincronización; riesgo de desincronización)",
          "Clase 02: roles de gobernanza (data owner y data steward)",
          "Elaboración didáctica: ejemplos del operador sintético y controles mínimos"
        ])
      ]
    }
  },

  'eleccion-arquitectura': {
    kind: 'academic',
    context: "Elegir una arquitectura no es escoger la más moderna sino ajustar frescura, volumen y variedad de datos, historia, sensibilidad, consumidores y capacidades del equipo. Esta ampliación entrena el razonamiento con escenarios y su justificación, la misma forma que pide el paso 7 de la Actividad 2.1.",
    concepts: ['data-warehouse', 'data-lake', 'data-lakehouse', 'federacion-datos', 'virtualizacion-datos', 'sincronizacion-datos', 'etl', 'elt'],
    guide: { section: G.g4 },
    sections: {
      fundamentos: [
        h("Criterios de decisión"),
        table("Preguntas que orientan la elección (elaboración didáctica)", ['Criterio', 'Pregunta', 'Empuja hacia'], [
          ['Frescura', '¿Necesito el dato de hace un minuto o el del cierre de ayer?', 'Frescura alta: federación o virtualización. Cierre periódico: almacén con ETL'],
          ['Variedad y estructura', '¿Los datos son tablas estables, o texto, imágenes y archivos sin esquema?', 'Estructurados: Data Warehouse. Variados o sin esquema: Data Lake'],
          ['Historia', '¿Debo conservar versiones pasadas aunque la fuente las borre?', 'Con historia: repositorio propio (almacén o lago)'],
          ['Seguridad y soberanía', '¿Los datos pueden copiarse a otro lugar?', 'Si no pueden salir: federación o virtualización con permisos del origen'],
          ['Consumidores', '¿Quién consulta: directivos con informes, analistas con SQL o científicos de datos?', 'Informes: almacén. Exploración y modelos: lago o Lakehouse'],
          ['Capacidades y gobierno', '¿Hay equipo para mantener ETL, catálogo y calidad?', 'Un lago sin catálogo ni dueños se degrada; un almacén exige modelado y mantenimiento']
        ]),
        h("Cuatro escenarios razonados"),
        table("Escenarios y una opción defendible (no la única)", ['Escenario', 'Opción', 'Justificación', 'Límite que se acepta'], [
          ['Informes mensuales de facturación y retención con reglas estables y necesidad de historia', 'Data Warehouse con ETL y esquema en estrella', 'Datos estructurados, consumidores de informes, calidad aplicada una vez en la carga', 'Cambios de esquema costosos; datos nuevos sin estructura requieren trabajo previo'],
          ['Registros de llamadas y mensajes de soporte en texto para explorar patrones', 'Data Lake con catálogo de metadatos', 'Variedad y volumen sin esquema fijo; exploración de ciencia de datos', 'Sin gobierno, se vuelve difícil de encontrar y confiar'],
          ['Informes y modelos de aprendizaje sobre los mismos datos, evitando mantener dos copias', 'Lakehouse (profundización)', 'Intenta unir el almacenamiento abierto del lago con la gestión del almacén', 'Complejidad y dependencia de la plataforma elegida'],
          ['Datos de un área que no pueden salir del sistema de origen, consultados de forma puntual', 'Federación o virtualización', 'Respeta la autonomía y la seguridad; sin replicación', 'Rendimiento y disponibilidad de las fuentes']
        ]),
        callout('warning', "No hay una respuesta única ni cifras universales", "La elección depende del contexto de cada organización. El comparador de la clase es cualitativo y no incluye costos ni latencias; cualquier cifra de costo o rendimiento que se use para decidir debe provenir de la organización y de la plataforma concreta, no de esta clase.")
      ],
      aplicacion: [
        h("Plantilla para justificar (sin resolver la actividad)"),
        list([
          "**Contexto:** ¿qué datos, cuántas fuentes, quién consume y para qué decisión?",
          "**Opciones consideradas:** al menos dos, con el criterio que las separa.",
          "**Decisión y razones:** qué criterios pesaron más (frescura, historia, seguridad, variedad).",
          "**Mecanismos de federación o sincronización** si no se copia todo: compartir, intercambiar o sincronizar, y qué sistema es fuente de verdad.",
          "**Riesgos y controles:** qué puede fallar y cómo se detecta (reconciliación, linaje, calidad)."
        ]),
        p("El paso 7 de la Actividad 2.1 pide diseñar una estrategia con Data Warehouse, Data Lake o virtualización, definir mecanismos de federación, sincronización o data sharing, y justificarla técnicamente (Actividad 2.1, p. 4). La ampliación orienta el razonamiento; la estrategia debe responder a **tu** conjunto de datos y a tu fuente adicional."),
        callout('tip', "Una justificación incluye su límite", "Una respuesta sólida no dice «es la mejor»; dice qué problema resuelve, qué costo acepta y cómo lo controla.")
      ],
      repaso: [
        q("Un área de riesgo no puede copiar datos de clientes fuera del sistema de origen por una política de seguridad, pero necesita consultarlos cada día. ¿Qué opción es coherente y qué límite acepta?", "La federación o la virtualización: respeta la autonomía de la fuente y evita replicar los datos. El límite es que el rendimiento y la disponibilidad dependen del sistema de origen, y que cada consulta carga a ese sistema; se mitiga con permisos específicos de la vista y con controles de acceso, no copiando los datos."),
        q("¿Por qué «Data Lake para todo» no es una justificación suficiente?", "Porque no dice qué problema resuelve ni qué se acepta a cambio. Un lago admite datos sin estructura, pero sin catálogo, metadatos y dueños se vuelve difícil de usar y de confiar. La justificación debe vincular el criterio (variedad, volumen, exploración) con la decisión y declarar el riesgo de gobierno y cómo se controla."),
        refs([
          "«Adquisición, gestión y gobernanza de datos», pp. 60–62, 67–69 y 80–81 (integración, federación y repositorios)",
          "Actividad 2.1, p. 4 (paso 7: estrategia con Data Warehouse, Data Lake o virtualización)",
          "Profundización: Armbrust et al. (2021) sobre el Lakehouse",
          "Elaboración didáctica: criterios y escenarios"
        ])
      ]
    }
  },

  'esquema-estrella': {
    kind: 'academic',
    context: "El laboratorio dimensional modela las facturas del caso como una tabla de hechos rodeada de dimensiones, declara el grano y distingue las medidas que se pueden sumar de las que no. Esta ampliación explica por qué el grano manda sobre cualquier agregación posterior.",
    concepts: ['modelado-dimensional', 'tabla-hechos', 'tabla-dimension', 'grano-hecho', 'esquema-estrella', 'medida-aditiva', 'agregacion-datos', 'granularidad', 'data-warehouse'],
    guide: { section: G.g5 },
    sections: {
      fundamentos: [
        h("Hechos, dimensiones y grano"),
        p("El libro describe el esquema en estrella como una **tabla de hechos** con medidas numéricas rodeada de **dimensiones** jerárquicas que permiten distintos niveles de agregación («Adquisición, gestión y gobernanza de datos», pp. 61–62; Figura 13 en la p. 63: `hechos_ventas` con dimensiones de tiempo, cliente, producto, vendedor y tienda). La declaración del **grano** (qué representa exactamente una fila del hecho), la aditividad de las medidas y el modelado dimensional detallado son **profundización** (Kimball & Ross, 2013)."),
        table("Estrella del caso (datos sintéticos)", ['Elemento', 'Contenido', 'Grano o rol'], [
          ['`fact_facturacion`', 'factura, cliente, periodo, plan, `valor`', 'Una fila por factura (cliente × periodo): 13 filas'],
          ['`dim_cliente`', 'customer_id, segmento, ciudad', 'Una fila por cliente consolidado: 10 filas'],
          ['`dim_tiempo`', 'periodo', 'Dos periodos: 2026-10 y 2026-11'],
          ['`dim_plan`', 'plan_cod, plan, precio_lista', 'Una fila por plan: 3 filas']
        ]),
        callout('info', "Declara el grano antes de todo", "«Una fila por factura (cliente × periodo)» es una frase de grano. Cada medida y cada dimensión deben ser coherentes con ella: la factura tiene un cliente, un periodo y un plan; no tiene «los tickets del cliente», que pertenecen a otro grano (una fila por ticket)."),
        h("Aditividad de las medidas"),
        table("¿Qué se puede sumar a través de las dimensiones?", ['Medida', 'Tipo', 'Evidencia con el caso'], [
          ['`valor` de la factura', 'Aditiva', 'Se suma por segmento, ciudad, periodo o plan y siempre da 1 406 800 en total'],
          ['`precio_lista` del plan', 'No se suma entre facturas (es un atributo del plan)', 'Sumarlo en las 13 facturas daría 1 486 700 (3 × 45 900 + 5 × 79 900 + 5 × 189 900), distinto del valor facturado; se informa por plan'],
          ['Clientes distintos', 'No aditiva (se cuenta sin repetir)', 'Por periodo: 5 en octubre y 8 en noviembre suman 13, pero los clientes distintos son 9']
        ]),
        p("La razón del último caso es que un cliente puede aparecer en dos periodos: sumar los conteos por periodo cuenta dos veces al cliente que facturó en ambos. Una medida es **aditiva** si sumar sus valores a través de todas las dimensiones da un resultado con sentido. Con `valor`, los totales por segmento (949 500 y 457 300), por ciudad (487 400, 269 800, 459 700 y 189 900), por periodo (395 600 y 1 011 200) y por plan (137 700, 949 500 y 319 600) suman todos 1 406 800.")
      ],
      aplicacion: [
        code('estrella_sql', "Se crean las dimensiones y los dos hechos en SQLite y se consulta por segmento y por plan: los resultados coinciden con el laboratorio dimensional (Hogar 8 filas y 457 300, Empresa 5 filas y 949 500). La tercera consulta ejecuta el **error de granularidad**: une el hecho de facturas con el de tickets por cliente y suma `valor`; Hogar sube a 640 900 y el resultado tiene 17 filas en lugar de 13 (Hogar no puede facturar 183 600 más que antes)."),
        h("Cómo usar el laboratorio"),
        list([
          "**Cambia la dimensión de la consulta** (segmento, ciudad, periodo, plan) y comprueba que el total de `valor` no cambia: es la prueba de aditividad.",
          "**Activa el error de granularidad** y compara el resultado con el correcto: la suma crece para Hogar porque sus clientes con varios tickets repiten sus facturas.",
          "**Declara el grano de cada tabla** antes de unirlas: una estrella no mezcla hechos de grano distinto en una misma consulta."
        ]),
        callout('warning', "Límites", "El laboratorio modela una estrella pequeña y didáctica: no incluye dimensiones de cambio lento, tablas puente, jerarquías profundas ni optimizaciones de almacenamiento. Es una introducción al modelado dimensional, no una guía de diseño de almacenes.")
      ],
      repaso: [
        q("¿Qué significa declarar el grano de `fact_facturacion` como «una fila por factura (cliente × periodo)»?", "Que cada fila representa una factura única de un cliente en un periodo; no puede haber dos filas para la misma pareja ni mezclar filas de otro nivel (tickets, promociones). Esa frase define qué puede contener el hecho y qué dimensiones lo describen, y es la base para saber qué se puede sumar sin duplicar."),
        q("¿Por qué no se suma `precio_lista` a través de las facturas para obtener un ingreso total?", "Porque `precio_lista` es un atributo del plan, no una medida de cada factura: el mismo precio se repite en todas las facturas del plan, y la factura F15 tiene precio de lista pero valor faltante. Sumarlo da 1 486 700, que no es el valor facturado (1 406 800). El ingreso se calcula con `valor`; el precio de lista se informa por plan."),
        q("Los clientes distintos por periodo son 5 y 8. ¿Por qué el total no es 13?", "Porque el conteo de clientes distintos no es aditivo: algunos clientes facturan en los dos periodos y se cuentan en ambos. El total debe calcularse con un conteo distinto sobre todo el conjunto (9 clientes), no sumando los subtotales."),
        refs([
          "«Adquisición, gestión y gobernanza de datos», pp. 61–63 (esquema en estrella, hechos y dimensiones; Figura 13)",
          "Profundización: Kimball, R., & Ross, M. (2013). The data warehouse toolkit (3.ª ed.). Wiley (grano y aditividad)",
          "Elaboración didáctica: estrella de facturación del caso y error de granularidad"
        ])
      ]
    }
  },

  'datos-maestros': {
    kind: 'academic',
    context: "Los datos maestros describen entidades centrales de la organización (clientes, productos) que aparecen en varios sistemas. La gestión de datos maestros (MDM) define reglas para crearlos, unificarlos y gobernarlos, un identificador maestro único y una fuente de verdad. Esta ampliación muestra cómo resolverlo con el caso.",
    concepts: ['datos-maestros', 'fuente-verdad', 'reconciliacion-entidades', 'clave-integracion', 'duplicados', 'data-steward', 'data-owner', 'metadatos'],
    guide: { section: G.g5 },
    sections: {
      fundamentos: [
        h("Qué dice el libro"),
        p("El libro presenta la **gestión de datos maestros (MDM)** como el conjunto de reglas para crear, modificar, validar, unificar y gobernar los datos maestros, con una **fuente de verdad** única y un **identificador maestro único** por cliente aunque aparezca en varios sistemas. Su ejemplo con tres sistemas con duplicados enseña dos reglas: **no corregir atributos incompletos por inferencia arbitraria** y, con un atributo fuerte (el correo), elegir un valor canónico, por ejemplo el nombre más completo o el del sistema más confiable («Adquisición, gestión y gobernanza de datos», pp. 68–70)."),
        table("Decisiones de reconciliación en el caso (elaboración didáctica sobre las pp. 68–70)", ['Situación', 'Evidencia', 'Decisión', 'Motivo'], [
          ['C07 aparece dos veces en el CRM', 'Misma clave y mismo correo; nombres «Laura Vega» y «Laura Vega Ríos»', 'Registro canónico con «Laura Vega Ríos»; el otro se conserva como evidencia', 'Atributo fuerte (correo) coincide; se elige el nombre más completo, como describe el libro'],
          ['C05 es Empresa en el CRM y Hogar en el ERP', 'Dos valores del mismo atributo', 'Se conserva el valor del CRM y se registra el conflicto', 'El CRM es la fuente de verdad del segmento'],
          ['Ticket T07: correo que no está en el CRM, con referencia C08', 'Dos pistas que no se confirman entre sí', 'Pendiente: conflicto de identidad', 'No se infiere la identidad de forma arbitraria'],
          ['Ticket T08 sin cliente ni correo conocido', 'Sin coincidencia', 'Pendiente: sin coincidencia', 'No se inventa un cliente'],
          ['Factura F13 de un cliente inexistente', 'Huérfano', 'Pendiente de revisión', 'Podría ser un cliente nuevo que el CRM aún no tiene']
        ]),
        callout('warning', "La regla del nombre más largo es una política, no una verdad", "Elegir el nombre más largo funciona en el caso porque un nombre es la versión completa del otro, pero «más largo» no significa «más correcto» (un valor con basura o error de digitación también es más largo). Es una regla de la clase que debe revisar el responsable del dato; el libro habla del valor más completo o del sistema más confiable."),
        p("Un dato **maestro** es una entidad de referencia (cliente, plan); los datos **transaccionales** (facturas, tickets) la usan y la referencian. Por eso la calidad de los maestros se propaga: una clave maestra duplicada se multiplica en todos los hechos que la referencian.")
      ],
      aplicacion: [
        code('maestros_py', "El CRM trae 11 registros para 10 clientes. Se elige como canónico el nombre más largo por cliente y el registro descartado se conserva como evidencia (no se borra). El cruce de equivalencias muestra cómo un identificador maestro relaciona la clave del CRM, la del ERP y el correo. Es un fragmento ilustrativo del laboratorio de integración."),
        h("Roles y responsabilidades"),
        list([
          "**Dueño del dato (data owner):** decide qué sistema es la fuente de verdad de cada atributo maestro y qué regla de consolidación aplica.",
          "**Custodio (data steward):** mantiene las reglas, revisa los conflictos y las pendientes, y registra las decisiones.",
          "**Cambios sobre un maestro:** deben pasar por la misma ruta (crear, modificar, validar, unificar) y quedar en el registro de linaje."
        ]),
        callout('tip', "Pendiente no es fracaso", "Dejar un registro como pendiente de revisión es una decisión de gobierno: evita inventar una identidad y deja una tarea con responsable. Los pendientes se miden y se cierran con el dueño del dato.")
      ],
      repaso: [
        q("¿Por qué el libro advierte no corregir atributos incompletos «por inferencia arbitraria»?", "Porque una corrección inventada introduce datos que parecen válidos y no lo son, y es difícil de detectar después. Si un atributo está incompleto, la solución es usar un atributo fuerte para vincular el registro, elegir el valor de un sistema confiable o el más completo con una regla documentada, o dejarlo pendiente."),
        q("En el caso, ¿por qué T07 queda pendiente en lugar de asignarse al cliente C08, que es el que su referencia declara?", "Porque la referencia (C08) y el correo (que no coincide con ningún cliente del CRM) no se confirman entre sí. Asignarlo por la referencia ignora la evidencia del atributo fuerte; asignarlo por el correo implicaría una persona que no está en el CRM. Sin una fuente de verdad que resuelva la contradicción, la decisión correcta es no asignar y escalar al responsable."),
        q("¿Qué diferencia hay entre un dato maestro y uno transaccional en el caso?", "Los clientes y los planes son datos maestros: entidades de referencia con un identificador estable que varios sistemas comparten. Las facturas y los tickets son transaccionales: eventos que referencian al cliente. Un defecto en el maestro (clave duplicada) se multiplica en las transacciones."),
        refs([
          "«Adquisición, gestión y gobernanza de datos», pp. 68–70 (MDM, fuente de verdad, identificador maestro, atributo fuerte, valor canónico)",
          "Clase 02: roles de gobernanza (data owner y data steward)",
          "Elaboración didáctica: reglas de consolidación y reconciliación del caso sintético"
        ])
      ]
    }
  },

  'descanso': {
    kind: 'administrative',
    context: "Pausa de diez minutos entre el bloque de integración y arquitecturas y el laboratorio práctico; sirve para descansar y dejar listo el entorno.",
    concepts: [],
    sections: {
      fundamentos: [
        p("La pausa separa la parte conceptual (integración, joins, arquitecturas, modelado dimensional y datos maestros) de la parte práctica (laboratorio de integración y agregación, variables, clasificación y clustering). Además de descansar, conviene **preparar el entorno**: abrir el notebook de integración y analítica en Google Colab y comprobar que puedes ejecutar una celda. Las simulaciones de la presentación usan datos sintéticos y funcionan aunque no puedas acceder al notebook."),
        list([
          "**Qué repasar durante la pausa:** por qué un INNER JOIN entre 4 clientes y 6 facturas devuelve 5 filas (y no 6), por qué el mismo número de filas no garantiza que las sumas sean correctas, y por qué dos claves nulas se emparejan en pandas pero no en SQL.",
          "**Contadores:** la diapositiva tiene su propio contador de 10:00 con botones para iniciar y reiniciar. El contador de presentación sigue corriendo porque el descanso forma parte de los 90 minutos planificados; el del tema es independiente.",
          "**Al volver:** tener a mano la secuencia de los diez pasos de integración (cargar, inspeccionar, granularidad, mapear, homogeneizar, validar claves, resolver conflictos, integrar, validar el resultado y registrar evidencias)."
        ])
      ],
      aplicacion: [],
      repaso: []
    }
  }
};
