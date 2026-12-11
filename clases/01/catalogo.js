(function (global) {
  'use strict';
  const concepts = [
    ['dato','Dato','Data','Fundamentos','Registro de una observación.','Su interpretación requiere conocer atributo, entidad, unidad y periodo.','85 puede representar edad, importe o un código.',['metadatos','evidencia']],
    ['metadatos','Metadatos','Metadata','Fundamentos','Información que describe un dato.','Documentan significado, procedencia, estructura y condiciones de uso.','La fecha de extracción y la unidad de una columna permiten interpretarla.',['dato','trazabilidad']],
    ['evidencia','Evidencia','Evidence','Fundamentos','Información utilizada para justificar una conclusión o decisión.','Su fuerza depende de la fuente, el método y las limitaciones declaradas.','Una tasa calculada con periodo y denominador explícitos apoya una decisión.',['dato','metadatos']],
    ['granularidad','Granularidad','Granularity','Adquisición','Nivel de detalle representado por un registro.','La unidad de análisis debe corresponder a la pregunta.','Una fila por factura no equivale necesariamente a una fila por cliente.',['dato','fuente']],
    ['fuente','Fuente de datos','Data source','Adquisición','Origen de los registros utilizados.','Su cobertura, procedencia, actualización y permisos condicionan los usos válidos.','Una base de facturación y una encuesta cubren aspectos distintos del cliente.',['granularidad','api','trazabilidad']],
    ['trazabilidad','Trazabilidad','Data lineage','Adquisición','Registro del origen y las transformaciones de los datos.','Permite investigar cómo se produjo un resultado y reproducirlo.','Registrar versión del archivo y reglas de limpieza permite auditar una tabla.',['fuente','metadatos']],
    ['api','Interfaz de programación','Application programming interface (API)','Mecanismos','Contrato que permite a sistemas intercambiar solicitudes y respuestas.','Una API HTTP puede requerir autenticación, paginación y gestión de errores.','Una consulta paginada recupera resultados en varias solicitudes.',['fuente','evento']],
    ['evento','Evento','Event','Mecanismos','Representación de un cambio o hecho ocurrido.','Su identificador, fecha y esquema ayudan a tratar repeticiones y cambios.','Una venta creada puede generar un evento con identificador y fecha.',['api','streaming']],
    ['batch','Procesamiento por lotes','Batch processing','Procesamiento','Procesamiento de un conjunto delimitado de registros.','El lote se dispara por horario, tamaño u otra condición y publica resultados al procesarse.','Un informe mensual procesa las transacciones acumuladas del periodo.',['streaming','microbatch']],
    ['streaming','Procesamiento de flujos','Stream processing','Procesamiento','Tratamiento progresivo de eventos potencialmente continuos.','La latencia depende de colas, ventanas y capacidad; no garantiza inmediatez.','Una alerta examina eventos de transacciones conforme llegan.',['evento','batch','microbatch']],
    ['microbatch','Microlotes','Microbatch','Procesamiento','Procesamiento de grupos pequeños de eventos.','Agrupa por tiempo o cantidad, combinando procesamiento por lotes con publicación frecuente.','Un proceso analiza cada minuto los eventos acumulados.',['batch','streaming']],
    ['oltp','Procesamiento transaccional','Online transaction processing (OLTP)','Almacenamiento','Procesamiento orientado a operaciones transaccionales frecuentes.','Prioriza registrar y consultar operaciones con las garantías requeridas por el sistema.','Una aplicación registra pagos individuales de clientes.',['olap']],
    ['olap','Procesamiento analítico','Online analytical processing (OLAP)','Almacenamiento','Procesamiento orientado al análisis y agregación de datos.','Facilita consultas sobre conjuntos históricos y distintas dimensiones.','Un análisis resume facturación por región y mes.',['oltp']],
    ['profiling','Perfilamiento de datos','Data profiling','Calidad','Examen sistemático de estructura, contenido y calidad de un conjunto de datos.','Detecta señales sobre tipos, faltantes, claves, cardinalidad y distribución; no demuestra por sí solo sus causas.','Comparar nulos, cadenas vacías y claves repetidas orienta una investigación.',['faltantes','duplicados','granularidad']],
    ['faltantes','Valores faltantes','Missing values','Calidad','Valores ausentes o no disponibles para un atributo.','Su representación varía: un nulo y una cadena vacía pueden requerir reglas distintas.','isna() detecta nulos reconocidos, no necesariamente espacios.',['profiling','duplicados']],
    ['duplicados','Duplicados','Duplicates','Calidad','Registros que se repiten según una comparación definida.','La duplicación exacta de filas difiere de la repetición de una clave.','Dos filas con el mismo cliente pueden tener atributos contradictorios.',['profiling','granularidad','faltantes']]
  ].map(([id,name,english,category,definition,explanation,example,related]) => ({id,name,english,category,definition,explanation,example,related,classId:'01',classTitle:'Adquisición y exploración de datos',context:'../clases/01/guia-repaso.pdf'}));
  const conceptTopics = {
    dato:'fund', metadatos:'fund', evidencia:'fund', granularidad:'acq', fuente:'src',
    trazabilidad:'acq', api:'src', evento:'src', batch:'stream', streaming:'stream',
    microbatch:'stream', oltp:'store', olap:'store', profiling:'profile',
    faltantes:'profile', duplicados:'profile'
  };
  concepts.forEach(item => { item.topicId = conceptTopics[item.id]; });
  const resources = [
    {id:'guia',name:'Guía de repaso y apoyo',category:'Recursos',definition:'Guía académica de la clase 01 en PDF.',example:'Consulta explicaciones, diagramas y ejemplos de adquisición y exploración.',context:'../clases/01/guia-repaso.pdf'},
    {id:'notebook',name:'Laboratorio de Data Profiling',category:'Recursos',definition:'Notebook para practicar el perfilamiento de datos.',example:'Explora la muestra sintética o carga manualmente el conjunto autorizado.',context:'../clases/01/laboratorios/data_profiling_colab.ipynb'},
    {id:'presentacion',name:'Presentación de la Clase 01',category:'Recursos',definition:'Diapositivas e interacciones de adquisición y exploración.',example:'Consulta la simulación de Batch y Streaming o el laboratorio de calidad.',context:'../clases/01/presentacion.html'},
    {id:'lecturas',name:'Recursos de la Clase 01',category:'Recursos',definition:'Selección de lecturas y materiales complementarios.',example:'Encuentra el dataset y fuentes recomendadas para práctica autónoma.',context:'../clases/01/recursos/index.html'}
  ].map(item => ({...item,classId:'01',classTitle:'Adquisición y exploración de datos',english:'',explanation:'',related:[],kind:'resource'}));
  const topics = [
    ['fund','Fundamentos del dato','Dato, información, evidencia y ciclo de vida.','Relaciona la unidad de observación con una pregunta de negocio.'],
    ['acq','Requerimientos y adquisición','Definición de requerimientos, granularidad y viabilidad de adquisición.','Describe periodo, cobertura y permisos antes de extraer datos.'],
    ['src','Fuentes y mecanismos','Procedencia, formatos, archivos, consultas, interfaces y eventos.','Compara una extracción CSV con una API paginada.'],
    ['quality','Calidad por diseño','Reglas técnicas y semánticas en la adquisición.','Investiga si un importe negativo es un error o una devolución válida.'],
    ['stream','Batch, streaming y capacidad','Procesamiento por lotes, flujos, latencia y capacidad.','Compara los momentos de publicación de lotes y eventos.'],
    ['store','Almacenamiento y uso','Almacenamiento transaccional y analítico y criterios de consulta.','Relaciona facturación operacional y análisis histórico.'],
    ['case','Caso Telco Customer Churn','Unidad de análisis y contexto del abandono de clientes.','Distingue cliente, contrato y periodo antes de interpretar la tasa.'],
    ['profile','Data Profiling','Perfilamiento y diagnóstico de estructura, tipos, faltantes, duplicados y distribución.','Compara nulos reconocidos, cadenas vacías y claves repetidas.'],
    ['activity','Actividad aplicada','Orientación para organizar evidencia de perfilamiento y gobernanza.','Documenta la regla y el resultado antes de proponer limpieza.'],
    ['close','Cierre','Síntesis de procedencia, calidad y decisiones sustentadas.','Separa observaciones, hipótesis y limitaciones.'],
    ['resources','Recursos autónomos','Guía, notebook y lecturas para continuar la práctica.','Contrasta la documentación con la fuente y el alcance de cada dato.']
  ].map(([id,name,definition,example]) => ({
    id, name, definition, example, category:'Temas', classId:'01',
    classTitle:'Adquisición y exploración de datos', english:'', explanation:'', related:[],
    context:'../clases/01/presentacion.html?modo=estudio&tema=' + encodeURIComponent(id), kind:'topic'
  }));
  global.AcademicCatalog = { classes: [{id:'01',title:'Adquisición y exploración de datos'}], concepts, topics, resources };
})(window);
