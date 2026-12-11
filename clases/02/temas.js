/* Clase 02 · estudio autónomo por tema (introducción y objetivos). Contrato: docs/fases/02/contratos.md §2.1 (topics.intro / objectives) */
/* Datos y escenarios ilustrativos y sintéticos. Plan: docs/fases/03a/plan-academico.md */
AcademicRegistry.define('02', {
  topicStudy: {
    conexion: {
      intro: 'La Clase 01 terminó con un diagnóstico: el Data Profiling mostró qué contiene el conjunto de Telco Customer Churn y qué defectos tiene. Este tema conecta ese diagnóstico con la decisión que viene después: qué hacer con cada hallazgo, quién lo decide y cómo dejarlo documentado. Presenta además el recorrido de la sesión y su relación con la Actividad 1.1.',
      objectives: [
        'Explicar cómo un hallazgo del Data Profiling (un faltante, un duplicado, una etiqueta inconsistente) se convierte en una decisión de tratamiento.',
        'Ubicar la Clase 02 en el ciclo de vida del dato: qué etapa retoma y qué entrega a las clases siguientes.',
        'Relacionar los temas de la sesión con los criterios de la Actividad 1.1 que apoyan.'
      ]
    },
    fund: {
      intro: 'Procesar datos es convertir lo adquirido en algo utilizable, pero no todo problema de datos se resuelve igual. Este tema fija la distinción central de la clase: la transformación técnica ejecuta reglas, la calidad de datos evalúa si el dato es adecuado para el propósito y la gobernanza define quién decide y con qué reglas. También aclara por qué se usa «gestión» para el plano técnico y «gobernanza» para el organizacional.',
      objectives: [
        'Describir qué ocurre en la etapa de procesamiento del ciclo de vida y qué entrada y salida tiene.',
        'Diferenciar transformación técnica, calidad de datos y gobernanza organizacional con un ejemplo de cada una.',
        'Clasificar un problema concreto (por ejemplo, un código de programa escrito de cuatro maneras) según el eje que lo resuelve.',
        'Explicar por qué una transformación puede ejecutarse sin gobernanza y qué pierde si no la tiene.'
      ]
    },
    etl: {
      intro: 'Una vez claro qué es transformar, hay que ubicar dónde y cuándo ocurre. Este tema presenta ETL como proceso en el que se extrae, se transforma y luego se carga, y lo compara con ELT, una variante de la literatura externa en la que se carga primero y se transforma en el destino. La comparación se apoya en una simulación con un lote pequeño y conecta con el procesamiento por lotes de la Clase 01.',
      objectives: [
        'Describir las tres fases de ETL y señalar en cuál se aplican las reglas de limpieza.',
        'Comparar ETL y ELT según el momento y el lugar de la transformación y la conservación del dato crudo.',
        'Predecir qué ocurre en cada enfoque cuando cambia una regla de negocio.',
        'Reconocer que ELT es una ampliación de literatura externa y que ninguno de los dos enfoques es superior en todos los casos.'
      ]
    },
    limpieza: {
      intro: 'Limpiar no es borrar: es decidir qué hacer con cada defecto y justificarlo. Este tema aborda faltantes, duplicados, inconsistencias de tipo, formato y categoría, y la estandarización mínima que pide la Actividad 1.1, siempre sobre una copia del conjunto. Cierra con el registro de transformaciones, que permite explicar qué cambió, por qué y con qué impacto, y retoma el diagnóstico de la Clase 01 como punto de partida.',
      objectives: [
        'Elegir, ante un faltante, un duplicado o un atípico, entre corregir, marcar, imputar o eliminar, y justificar la decisión con el contexto.',
        'Aplicar conversión de tipos, recorte de espacios y unificación de categorías sobre una copia y verificar cuántos registros cambian.',
        'Distinguir estandarización mínima (formato, unidad, nomenclatura, codificación) de la puntuación z y de la normalización formal de la Clase 03.',
        'Redactar una entrada de registro con regla, conteos antes y después e impacto sobre una medida.',
        'Anticipar cómo eliminar filas modifica la población y la tasa que se reporta.'
      ]
    },
    pausa: {
      intro: 'Descanso de diez minutos con temporizador propio. Aprovéchalo para comprobar que tu entorno de notebook esté disponible, que el conjunto de datos se cargue y que tengas a mano el registro de cambios que se usará en el laboratorio.',
      objectives: []
    },
    lab: {
      intro: 'Con las decisiones de limpieza ya tomadas, este tema pasa a la práctica: aplicar transformaciones paso a paso sobre una tabla sintética parecida a Telco y luego consultar el conjunto ajustado. Cada consulta se formula con filtro, agrupación y medida, se compara con su equivalente en SQL y Pandas y se interpreta con numerador y denominador. Prepara directamente los criterios de transformación y de consultas de la Actividad 1.1.',
      objectives: [
        'Aplicar en orden las operaciones de limpieza sobre una copia y comprobar el efecto en el registro de cambios.',
        'Formular una consulta descriptiva declarando población, filtro, agrupación, medida y denominador.',
        'Traducir una consulta entre SQL y Pandas e identificar las cláusulas equivalentes.',
        'Calcular e interpretar una tasa por segmento sin atribuir causalidad.',
        'Detectar cuándo una cifra cambia por el denominador o por haber eliminado filas.'
      ]
    },
    gob: {
      intro: 'Transformar bien un conjunto no basta si nadie sabe quién autorizó el uso, qué reglas aplican o cada cuánto se actualiza. Este tema presenta la gobernanza de datos, sus tres niveles y sus componentes (calidad, metadatos, seguridad), y desarrolla los tres elementos que pide la actividad: estándar de datos, política de acceso y uso y procedimiento con frecuencia de actualización y validaciones mínimas. Se ilustra con una institución de educación superior ficticia con datos dispersos.',
      objectives: [
        'Definir gobernanza de datos y distinguirla de la gestión técnica y de la calidad de datos.',
        'Redactar un estándar de datos verificable que fije formatos y codificación para un conjunto.',
        'Formular una política de acceso y uso que indique quién accede y con qué propósito.',
        'Escribir un procedimiento con frecuencia de actualización y al menos dos validaciones mínimas.',
        'Describir las cuatro fases del ciclo de gobernanza y dar un ejemplo de monitoreo.'
      ]
    },
    roles: {
      intro: 'Las reglas de gobernanza solo funcionan si alguien responde por ellas. Este tema distingue el Data Owner, que decide sobre el uso del dato, del Data Steward, que gestiona su operación, y los aplica en un caso ficticio de institución con datos dispersos. Data Custodian y la matriz RACI se mencionan como ampliación de literatura externa, sin ser parte de lo que exige la actividad.',
      objectives: [
        'Diferenciar las responsabilidades del Data Owner y del Data Steward con un ejemplo de cada una.',
        'Asignar al rol correcto decisiones y tareas de un caso (definir estándar, autorizar acceso, corregir duplicados, fijar frecuencia).',
        'Explicar por qué tener permiso para leer un dato no convierte a alguien en su propietario.',
        'Identificar qué roles de la literatura externa son ampliación y no requisito de la rúbrica.'
      ]
    },
    actividad: {
      intro: 'Este tema orienta, sin resolverla, la Actividad 1.1 sobre Telco Customer Churn. Resume los pasos, las evidencias que conviene conservar y los cuatro criterios de la rúbrica (Data Profiling, limpieza y estandarización, consultas y gobernanza), y recuerda que el uso de inteligencia artificial debe declararse. La fecha de entrega es la del calendario del curso publicado en el portal; confírmala en el aula virtual.',
      objectives: [
        'Planificar el orden de trabajo de la actividad: diagnóstico, limpieza sobre copia, consultas y texto de gobernanza.',
        'Relacionar cada entregable con el criterio de la rúbrica que lo evalúa.',
        'Identificar qué evidencias debe contener la justificación de una limpieza.',
        'Reconocer los elementos mínimos del texto de gobernanza que exige la ruta.'
      ]
    },
    close: {
      intro: 'Cierre y síntesis de la clase. Retoma la distinción entre transformar, evaluar la calidad y gobernar, y recuerda que transformar con evidencia exige registrar cada cambio y gobernar con responsables exige nombrar quién decide y quién ejecuta.',
      objectives: [
        'Explicar con un ejemplo cómo se relacionan transformación, calidad y gobernanza.',
        'Enumerar qué debe quedar registrado para que una limpieza sea justificable.',
        'Nombrar los dos roles institucionales de gobernanza y su responsabilidad principal.'
      ]
    },
    resources: {
      intro: 'Recursos para el estudio autónomo: la guía de repaso, el notebook de transformación y consultas, los recursos complementarios y la documentación oficial de Pandas sobre faltantes y comparación con SQL. Úsalos para practicar después de la sesión; la ficha de cada recurso indica para qué sirve.',
      objectives: []
    }
  }
});
