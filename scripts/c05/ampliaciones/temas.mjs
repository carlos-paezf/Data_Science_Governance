// Estudio por tema de la Clase 05 (introducción y objetivos). Las cifras se insertan desde expected.json con los ayudantes.
import { fx, pc, dif, mul, sv, dlen, elen, prevW } from './helpers.mjs';

const E = id => 'ml.experimentos.' + id;
const m = (id, k, d) => fx(E(id) + '.' + k, d);
const W = (id, k, d) => fx('monitoreo.ventanas.' + id + '.' + k, d);
const ntest = () => fx(E('E0') + '.accuracy_frac.den');
const A = 'anomalias.metricas.';

export default {
  conexion: {
    intro: 'La Clase 04 integró fuentes y entrenó un clasificador. Esta clase pregunta qué ocurre cuando ese modelo se alimenta de datos defectuosos, cuando se automatizan los controles con inteligencia artificial y cuando hay que demostrar que un registro no cambió. Así se enlazan las cuatro clases anteriores con la gobernanza avanzada. El modelo de referencia de los experimentos es una regresión logística con accuracy ' + pc(E('E0') + '.accuracy') + ' y recall ' + m('E0', 'recall', 2) + ' sobre ' + ntest() + ' clientes de prueba.',
    objectives: [
      'Explicar por qué una métrica de prueba aceptable no basta para decir que un modelo está bien gobernado.',
      'Distinguir la accuracy de un clasificador de la dimensión de calidad «exactitud» de la Clase 03.',
      'Ubicar qué aportó cada una de las cinco clases y qué pregunta deja abierta a la siguiente.',
      'Aplicar la regla de lectura de la clase: una diferencia de accuracy menor que 2·EE (unos ' + mul(E('E0') + '.error_estandar_accuracy', 2, 3) + ' en proporción) no se interpreta como efecto.'
    ]
  },
  avanzadas: {
    intro: 'El web scraping, la integración de API y el streaming son técnicas avanzadas de adquisición; Big Data, computación en la nube y Data Lake son técnicas de gestión («Adquisición, gestión y gobernanza de datos», pp. 71–83). Gobernarlas exige decidir qué se registra al capturar, cómo se tratan duplicados, inválidos y eventos tardíos, y qué capas lógicas (cruda, procesada y lista para análisis) conviene separar. La simulación procesa ' + dlen('adquisicion.eventos') + ' lecturas por lote y por flujo y deja un hash de lote como evidencia.',
    objectives: [
      'Distinguir web scraping, integración de API y streaming por lo que entregan y por su riesgo principal.',
      'Explicar por qué el flujo acepta ' + fx('adquisicion.flujo.totales.aceptados') + ' lecturas y el lote ' + fx('adquisicion.lote.totales.aceptados') + ' sobre las mismas ' + dlen('adquisicion.eventos') + ' (la diferencia son los eventos tardíos).',
      'Describir las capas cruda, procesada y lista para análisis de un Data Lake y los controles que pide cada una.',
      'Explicar qué prueba y qué no prueba un hash de lote.',
      'Relacionar las técnicas avanzadas («Adquisición, gestión y gobernanza de datos», pp. 71–83) con la ventana ilustrativa de la simulación (5 minutos con 2 de tolerancia) y con CDC, ELT y los nombres bronce, plata y oro.'
    ]
  },
  'calidad-ml': {
    intro: 'El daño que un defecto de datos causa a un modelo se mide con experimentos controlados. Varios defectos no muestran efecto (E1, E2, E4); otros dañan lo que la accuracy no deja ver (E3, E5, I2); y en un escenario el F1 sube aunque el modelo empeora (I3). Con una regla de lectura (2·EE) y tres conteos apareados se separa el efecto real del ruido. La contingencia añade una variable que llega del futuro: una fuga que produce una mejora poco creíble.',
    objectives: [
      'Aplicar la regla de lectura de 2·EE y los conteos de cambios, empeoran y mejoran para decidir si un experimento muestra un efecto.',
      'Explicar por qué en E3 la accuracy cambia ' + dif(E('E0') + '.accuracy', E('E3') + '.accuracy', 3) + ' mientras el recall cae de ' + m('E0', 'recall', 3) + ' a ' + m('E3', 'recall', 3) + '.',
      'Afirmar con precisión qué muestran E1, E1r, E2 y E4: sin efecto observable, sin mejora por la remediación y sin distinción del ruido.',
      'Distinguir ruido, sesgo, error de medición, error de etiquetado y sesgo de selección, y relacionarlos con el efecto de la mala calidad, la incompletitud y la agregación en los modelos («Adquisición, gestión y gobernanza de datos», pp. 55, 57 y 65).',
      'Distinguir la degradación del entrenamiento de la de la inferencia y explicar por qué en I3 el F1 sube de ' + m('E0', 'f1', 3) + ' a ' + m('I3', 'f1', 3) + ' aunque el modelo empeora.',
      'Reconocer una fuga de información por una variable futura y explicar por qué una mejora espectacular (accuracy ' + m('E7', 'accuracy', 3) + ') es poco creíble.'
    ]
  },
  'ia-gobernanza': {
    intro: 'La inteligencia artificial automatiza la validación, la clasificación y la detección de anomalías («Adquisición, gestión y gobernanza de datos», p. 83), pero una alerta no es un error confirmado. Reglas deterministas, z-score, IQR e Isolation Forest se comparan sobre ' + dlen('anomalias.eventos') + ' eventos de facturación con errores e irregularidades legítimas conocidas, y cada método tiene su nicho. Sea determinista o con IA, la automatización necesita supervisión humana, responsables y uso transparente de la IA.',
    objectives: [
      'Distinguir una anomalía (observación inusual) de un error confirmado (verificado contra la fuente) y explicar por qué una alerta no se corrige sola.',
      'Comparar reglas, z-score, IQR e Isolation Forest sin concluir cuál es mejor: cada uno tiene un nicho (con IQR k = 3 se capturan ' + fx(A + 'iqr_3.recall_errores.num') + ' de ' + fx(A + 'iqr_3.recall_errores.den') + ' errores y se señalan ' + fx(A + 'iqr_3.alertas_sobre_legitimas') + ' legítimas).',
      'Explicar el enmascaramiento: un lote contaminado desplaza la media y la desviación (la media de valor pasa de ' + fx('anomalias.limpio.z.3.media.valor', 2) + ' a ' + fx('anomalias.eventos.z.3.media.valor', 2) + ') y z-score deja pasar errores.',
      'Reconocer que contamination fija el número de alertas de Isolation Forest y que los resultados mostrados están precalculados con scikit-learn.',
      'Diferenciar automatización determinista de IA y describir el papel de la supervisión humana y del uso transparente de la IA.'
    ]
  },
  blockchain: {
    intro: 'Un hash es una huella de un dato; encadenar hashes permite detectar alteraciones respecto de un valor previo. Se trabaja con una cadena local de ' + dlen('cadena.registros') + ' registros del caso, la escalera de ocho escenarios de un atacante y el papel de un anclaje externo. Blockchain suele describirse como un registro que no puede alterarse («Adquisición, gestión y gobernanza de datos», p. 83; Tabla 9, p. 85), pero esa inmutabilidad es práctica y depende de supuestos. Un hash no prueba que un dato sea verdadero.',
    objectives: [
      'Explicar qué propiedades de una función hash (determinista, longitud fija, efecto avalancha) la hacen útil para verificar integridad.',
      'Describir cómo se encadenan los registros (hash de contenido, hash de bloque y hash anterior) y en qué orden se verifica una cadena.',
      'Interpretar la escalera del atacante: qué detecta la verificación interna y qué solo detecta un anclaje externo (reencadenamiento y truncamiento).',
      'Precisar que una cadena local no es una blockchain distribuida (sin red, consenso ni firma) y que la inmutabilidad depende de supuestos.',
      'Explicar por qué un hash prueba integridad frente a un valor previo y no veracidad del dato.'
    ]
  },
  pausa: {
    intro: 'Descanso de diez minutos con temporizador propio. Aprovéchalo para abrir el notebook de calidad para ML, anomalías y trazabilidad y para repasar la regla de lectura de 2·EE y la diferencia entre una anomalía y un error confirmado antes de pasar a monitoreo y al caso integrador.',
    objectives: []
  },
  monitoreo: {
    intro: 'Un modelo en uso se vigila con dos familias de indicadores: los que miran los datos de entrada (PSI, KS, tasa de nulos), que no necesitan etiquetas, y los que miran el rendimiento, que sí las necesitan. Para separar cada señal de su interpretación se usan cinco ventanas construidas (W1 a W5) y una tabla de decisión de dos señales: alerta de datos y degradación. Los umbrales de PSI (0,10 y 0,25) son un criterio operativo (convención), no una norma.',
    objectives: [
      'Calcular e interpretar PSI, KS y tasa de nulos de una ventana frente a la referencia de entrenamiento.',
      'Distinguir data drift (W2, PSI de consumo ' + W('W2', 'psi.consumo_mensual', 3) + ' sin degradación observada), concept drift (W4, caída de F1 ' + W('W4', 'caida_f1', 3) + ' con PSI bajo), problema de calidad (W3) y degradación del modelo.',
      'Explicar por qué los indicadores sin etiquetas no detectan W4: sus variables de entrada son las mismas filas que las de W1.',
      'Reconocer que la regla de degradación por F1 no detecta el daño en W3, donde sí caen la precisión (' + m('E0', 'precision', 3) + ' a ' + W('W3', 'metricas.precision', 3) + ') y el AUC (' + m('E0', 'auc', 3) + ' a ' + W('W3', 'metricas.auc', 3) + ').',
      'Explicar por qué en W5 no se pueden calcular métricas de rendimiento sin etiquetas.'
    ]
  },
  caso: {
    intro: 'El caso integrador reúne lo visto en un comité de gobernanza del operador: evidencias de los experimentos y del monitoreo, una cadena de ' + dlen('cadena.registros') + ' registros de decisiones, responsables según una matriz RACI y una máquina de estados que va de examinar evidencias a verificar el cierre. También presenta la Acción Formativa 2, un foro sin incidencia en la calificación, con su pregunta orientadora y sus tres criterios, sin una intervención modelo.',
    objectives: [
      'Relacionar cada decisión del comité con una evidencia, un responsable y un registro verificable.',
      'Asignar roles (Owner, Steward, Custodian, comité) con una matriz RACI y explicar qué es una decisión autorizada.',
      'Explicar qué prueba la cadena de hashes sobre las decisiones y qué no prueba.',
      'Resumir la pregunta orientadora y los tres criterios de la Acción Formativa 2 y reconocer que el foro no tiene incidencia en la calificación.'
    ]
  },
  actividad: {
    intro: 'La Actividad 2.1 (50 % de la asignatura, individual) incluye en el paso 9 explicar cómo una tecnología emergente, Inteligencia Artificial o Blockchain, podría fortalecer la estrategia de calidad, integración y gobernanza que propusiste. Un mapa conceptual orienta ese paso dentro de la ruta de los pasos 1 a 10 y el ítem 11 de criterios técnicos, sin resolver la actividad ni exigir implementación. Aplica la política de uso transparente de la IA. La entrega es el 19 de enero de 2027, según el calendario del curso.',
    objectives: [
      'Identificar que el paso 9 pide explicar, con una tecnología emergente (IA o Blockchain), sin implementarla.',
      'Ubicar los aspectos a) a d) como ejes orientativos y los conceptos de la clase que los iluminan.',
      'Recorrer los pasos 1 a 10 y el ítem 11, con el documento, las evidencias y los criterios técnicos.',
      'Reconocer los cuatro criterios de la rúbrica y sus pesos: 30, 30, 25 y 15 %.',
      'Aplicar la política de uso transparente de la IA en los trabajos del curso (Ruta de aprendizaje general, p. 11).'
    ]
  },
  repaso: {
    intro: 'El repaso de las cinco clases organiza el curso en un mapa: qué idea central aportó cada clase, qué conceptos clave quedan y cómo se encadenan. Sirve de preparación autónoma para el cuestionario final (20 a 22 de enero de 2027, 10 %), que esta clase no reproduce; para practicar se usa el banco formativo y la página de repaso global.',
    objectives: [
      'Resumir en una frase la idea central de cada una de las cinco clases.',
      'Formular preguntas puente entre clases (por ejemplo, entre calidad, integración y monitoreo).',
      'Distinguir los pares de conceptos que más se confunden: accuracy y exactitud, anomalía y error, integridad y veracidad, data drift y concept drift.',
      'Usar el banco de preguntas formativas por clase y tema como práctica, sin confundirlo con el cuestionario oficial.'
    ]
  },
  close: {
    intro: 'El cierre reúne siete ideas centrales de la clase con la cifra que las ilustra, repasa los límites declarados (resultados precalculados, umbrales como convención, cadena local frente a blockchain distribuida) y recuerda los pasos siguientes: la entrega de la Actividad 2.1 y el cuestionario final.',
    objectives: [
      'Enunciar las siete ideas centrales con la evidencia que las respalda (por ejemplo, el recall de E3, el F1 de I3 y el reencadenamiento de la cadena).',
      'Recordar los límites de la clase al hablar de IA y Blockchain en la Actividad 2.1.',
      'Ubicar los pasos siguientes y las fechas del calendario del curso.'
    ]
  },
  resources: {
    intro: 'Los recursos autónomos de la clase son la guía de repaso y apoyo, el notebook de calidad para ML, anomalías y trazabilidad, los recursos complementarios con la orientación de la Actividad 2.1, el repaso global y la documentación oficial de scikit-learn y hashlib. Importa el orden en que se usan y el cuidado con los datos.',
    objectives: [
      'Usar la guía, el notebook y la documentación oficial en un orden de estudio útil.',
      'Comprobar que el notebook reproduce las cifras de la clase antes de aplicarlo a un conjunto propio.',
      'Reconocer que los datos de la clase son sintéticos y que no se suben datos personales reales a servicios externos.'
    ]
  }
};
