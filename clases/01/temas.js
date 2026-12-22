/* Clase 01 · estudio autónomo por tema (introducción y objetivos). Contrato: docs/fases/02/contratos.md. Fuente académica: guia-repaso.md. */
/* Clase 01 · orientación de estudio por tema. Contrato: docs/fases/02/contratos.md §2.1 (topics.intro / objectives) */
AcademicRegistry.define('01', {
  topicStudy: {
    fund: {
      intro: 'Antes de elegir una técnica hay que saber qué representa cada dato, para qué decisión se necesita y qué evidencia permite sustentarla. Este tema parte del problema de abandono de clientes (churn) y fija el vocabulario base: dato, información, conocimiento y evidencia, junto con la unidad de análisis, la granularidad y el ciclo de vida. Ese marco se usa en el resto de la clase.',
      objectives: [
        'Distinguir dato, información, conocimiento y evidencia a partir de un mismo valor, por ejemplo el 85 de MonthlyCharges.',
        'Formular la unidad de análisis y el período de referencia de una pregunta de negocio sobre abandono.',
        'Explicar por qué una variable no disponible al momento de predecir constituye fuga de información.',
        'Ubicar una situación concreta en las seis etapas del ciclo de vida del dato e identificar qué proceso transversal interviene.'
      ]
    },
    acq: {
      intro: 'Una vez definido el problema, hay que decidir qué datos adquirir, de dónde y con qué condiciones. La respuesta empieza por identificar requerimientos, fuentes y viabilidad, y queda pactada en el contrato de datos, el acuerdo entre quien entrega y quien consume. Los formatos y mecanismos concretos vienen después.',
      objectives: [
        'Formular un requerimiento de datos con propósito, variables, granularidad, corte temporal, frecuencia y restricciones.',
        'Distinguir fuente, mecanismo, formato y destino en una cadena de adquisición.',
        'Explicar qué debe declarar un contrato de datos que un esquema técnico por sí solo no cubre.',
        'Identificar qué evidencias mínimas conviene registrar en una extracción para poder reproducirla.'
      ]
    },
    src: {
      intro: 'Los datos llegan con formas y por vías distintas. Pueden ser estructurados, semiestructurados o no estructurados, y se accede a ellos mediante archivos CSV, consultas SQL, APIs o eventos, cada uno con sus controles críticos. Aquí los requerimientos se convierten en decisiones de extracción y se ve dónde se aplican las validaciones.',
      objectives: [
        'Clasificar un conjunto de datos como estructurado, semiestructurado o no estructurado y justificar la decisión.',
        'Interpretar una respuesta de API paginada y decidir cuándo termina la extracción.',
        'Diferenciar éxito del transporte (código HTTP 200) de aceptación de los datos recibidos.',
        'Anticipar el efecto de aplanar un JSON con lista de servicios sobre la granularidad y los totales.'
      ]
    },
    quality: {
      intro: 'Si un defecto entra al sistema, se propaga a todo lo que viene después. La calidad por diseño pone controles técnicos y semánticos desde la adquisición y se apoya en las dimensiones de calidad y en prácticas de trazabilidad para saber si lo adquirido es adecuado para el propósito.',
      objectives: [
        'Diferenciar un control técnico de una regla semántica con un ejemplo de cada uno.',
        'Asociar cada dimensión de calidad (completitud, validez, unicidad, consistencia, exactitud, oportunidad) con una pregunta y un control.',
        'Argumentar por qué una anomalía, como un importe negativo, no es necesariamente un error.',
        'Explicar qué registrar en una extracción para que sea trazable.'
      ]
    },
    stream: {
      intro: 'Los datos pueden procesarse por lotes o a medida que llegan, y esa elección cambia la espera, la complejidad y el costo. Batch, streaming y microbatch se comparan con las medidas de latencia, throughput y lag, y una simulación de 12 eventos permite calcular las esperas. El punto de partida son los eventos como mecanismo de acceso; de aquí sale la idea de capacidad.',
      objectives: [
        'Calcular la espera media de un lote completo con (B − 1) / 2 y contrastarla con streaming para B = 2, 4 y 6.',
        'Distinguir latencia, throughput y lag, y explicar por qué no son intercambiables.',
        'Interpretar tasas de llegada y de publicación para estimar eventos pendientes, sin deducir la latencia media.',
        'Explicar el efecto de un evento tardío sobre una ventana y la diferencia entre tiempo de evento y de procesamiento.',
        'Distinguir ventanas fija, deslizante y de sesión, y explicar para qué se conserva estado y cómo la marca de agua decide si un evento llega tarde.',
        'Justificar batch, streaming o microbatch según la tolerancia de espera, los duplicados admisibles y la complejidad operativa, y distinguir un microbatch de un batch frecuente.',
        'Explicar cómo el checkpoint y la idempotencia evitan efectos duplicados tras un fallo con entrega al menos una vez.'
      ]
    },
    store: {
      intro: 'Una vez adquiridos y procesados, los datos se conservan según cómo se usarán. De ese uso depende la elección entre perfiles de almacenamiento (relacional, NoSQL, data warehouse, data lake), entre patrones OLTP y OLAP y entre organización por filas o por columnas, así como la forma de recuperar y consultar. Es el paso previo al análisis que se practica después del descanso.',
      objectives: [
        'Elegir un perfil de almacenamiento para una necesidad concreta y justificar la elección por la carga de trabajo.',
        'Distinguir OLTP de OLAP y explicar por qué un reporte pesado puede competir con las operaciones.',
        'Explicar cuándo una organización columnar o particionada reduce la lectura de datos y cuándo no.',
        'Calcular una tasa de abandono por grupo con numerador y denominador definidos y justificar la unidad.'
      ]
    },
    pausa: {
      intro: 'Descanso de diez minutos con temporizador propio. Aprovéchalo para comprobar que tu entorno de notebook esté disponible y que puedas acceder al conjunto de datos de la práctica.',
      objectives: []
    },
    case: {
      intro: 'El caso Telco Customer Churn reúne datos de clientes de telecomunicaciones: servicios, contrato, cargos y condición de abandono. Antes de perfilarlo hay que fijar la unidad de análisis, entender las variables principales y preparar el entorno.',
      objectives: [
        'Identificar el significado y el tipo semántico de customerID, tenure, MonthlyCharges y Churn.',
        'Formular qué debe verificarse antes de asumir que cada fila es un cliente único.',
        'Explicar por qué Churn no puede ser un predictor de sí mismo en un modelo supervisado.'
      ]
    },
    profile: {
      intro: 'Antes de limpiar o modelar hay que diagnosticar. El Data Profiling lo hace en tres niveles (estructural, de contenido y de relaciones), a partir de la carga e inspección inicial con Pandas y de la diferencia entre tipo físico y tipo semántico. En el laboratorio, con una muestra sintética de seis filas, cada cifra se puede reproducir.',
      objectives: [
        'Ejecutar e interpretar una inspección inicial con Pandas: dimensiones, tipos, nulos y duplicados.',
        'Calcular completitud, tasa de convertibilidad y proporciones en la muestra de seis filas.',
        'Distinguir duplicados exactos, claves repetidas y cardinalidad, y justificar por qué no se resuelven sin una regla de negocio.',
        'Interpretar media, mediana, desviación y criterio IQR de una variable e identificar cómo cambia el denominador la respuesta.'
      ]
    },
    activity: {
      intro: 'La práctica de la Actividad 1.1 consiste en cargar el conjunto de datos, hacer un diagnóstico preliminar e interpretar sus resultados. Aquí se indica qué evidencias conservar y cómo se conectan con la rúbrica oficial, sin sustituir ni resolver la actividad calificable.',
      objectives: [
        'Planificar un diagnóstico inicial de columnas críticas, tipos, nulos, duplicados y variables categóricas o numéricas.',
        'Redactar una observación de perfilamiento que enlace evidencia, significado y acción propuesta.'
      ]
    },
    close: {
      intro: 'Tres preguntas organizan el diagnóstico y sirven para cerrar la clase: de dónde provienen los datos, qué evidencia hay de su calidad y qué decisión permite tomar.',
      objectives: [
        'Responder con evidencia a las tres preguntas de cierre sobre procedencia, calidad y decisión.',
        'Explicar por qué un diagnóstico no implica eliminar automáticamente toda anomalía.'
      ]
    },
    resources: {
      intro: 'Recursos para el estudio autónomo: la guía de repaso, el notebook de Data Profiling, el conjunto de datos y la documentación de Pandas. Úsalos para consultar y practicar después de la sesión; la ficha de cada recurso indica para qué sirve.',
      objectives: []
    }
  }
});
