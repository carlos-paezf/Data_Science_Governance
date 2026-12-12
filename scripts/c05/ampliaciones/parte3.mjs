import { p, h, list, table, flow, callout, q, refs, formula, code, G, fx, pc, dif, sdif, mul, sv, tx, ds, dlen, elen, raw, prevW, rpc, regRows, LIB, DID } from './helpers.mjs';

const E = id => 'ml.experimentos.' + id;
const m = (id, k, d) => fx(E(id) + '.' + k, d);
const W = (id, k, d) => fx('monitoreo.ventanas.' + id + '.' + k, d);
const LECT = {
  sin_senales: 'Sin señales',
  cambio_datos_sin_efecto: 'Cambio en los datos sin efecto observado en el rendimiento',
  degradacion_sin_cambio: 'Degradación sin cambio de distribución',
  cambio_con_efecto: 'Cambio en los datos con efecto',
  solo_alerta_datos_sin_etiquetas: 'Alerta de datos; rendimiento no calculable sin etiquetas'
};
const lect = id => LECT[sv('monitoreo.ventanas.' + id + '.lectura')];
const caida = id => raw('expected', 'monitoreo.ventanas.' + id + '.caida_f1') === null ? 'no calculable' : W(id, 'caida_f1', 3);
const ntest = () => fx('ml.experimentos.E0.accuracy_frac.den');

export default {
  'monitor-deriva': {
    kind: 'academic',
    context: "El monitor compara cinco ventanas de producción con los datos de entrenamiento mediante indicadores que no necesitan etiquetas (PSI, KS, tasa de nulos) y mide el rendimiento del modelo cuando hay etiquetas. Esta ampliación define cada indicador, declara cómo se calculan y qué umbrales se usan como criterio operativo (convención), y lee cada ventana con honestidad.",
    concepts: ['monitoreo-modelos', 'data-drift', 'concept-drift', 'psi', 'estadistico-ks', 'alerta-monitoreo', 'monitoreo-calidad', 'degradacion-modelo', 'valores-faltantes'],
    guide: { section: G.g6 },
    sections: {
      fundamentos: [
        h("La referencia y las ventanas"),
        p("La **referencia** son las " + fx('monitoreo.referencia.n') + " filas de entrenamiento del modelo base, con las variables `consumo_mensual` y `tickets_6m`. Cada **ventana** de producción tiene " + ntest() + " filas del mismo operador. Las cinco ventanas (W1 a W5) están **construidas**, no sorteadas, para ilustrar cinco situaciones; esa construcción es **Elaboración didáctica**. El monitoreo de un modelo y la auditoría continua son prácticas que el libro menciona en sus casos de estudio (" + LIB('p. 88, etapa VII; p. 43') + "); los indicadores concretos son **Profundización** (Rabanser, Günnemann y Lipton, 2019; Siddiqi, 2006; Breck et al., 2017)."),
        formula("PSI = Σ (o − r) · ln(o / r)", "r y o son las proporciones de la referencia y de la ventana en cada intervalo. Los intervalos salen de los deciles de la referencia (para consumo, " + fx('monitoreo.referencia.n_intervalos.consumo_mensual') + " intervalos; para tickets, que es discreta, " + fx('monitoreo.referencia.n_intervalos.tickets_6m') + ", porque los deciles se repiten). Si una proporción es 0 se sustituye por 0,0001 antes del logaritmo; la clase lo declara."),
        formula("KS = máx | F_ref(x) − F_obs(x) |", "Es la mayor distancia entre las funciones de distribución acumulada de la referencia y de la ventana, calculada sobre los valores no nulos. La clase no publica p-valor."),
        callout('warning', "Criterio operativo (convención)", "Los umbrales PSI < 0,10 (estable), 0,10 a 0,25 (cambio moderado) y > 0,25 (cambio significativo), y la alerta de nulos por encima de 5 %, son una convención de la industria, no una norma ni una tabla de significancia. Se usan como criterio operativo en la clase. La degradación se declara si el F1 cae más de 0,10 respecto del F1 de la prueba del modelo base (" + m('E0', 'f1', 3) + ")."),
        table("Cinco ventanas, indicadores y lectura", ['Ventana', 'PSI consumo', 'PSI tickets', 'KS consumo', 'Nulos en tickets', 'Alerta de datos', 'Caída de F1', 'Lectura'], [
          ['W1 · estable', W('W1', 'psi.consumo_mensual', 3), W('W1', 'psi.tickets_6m', 3), W('W1', 'ks.consumo_mensual', 3), W('W1', 'tasa_nulos.tickets_6m', 2), sv('monitoreo.ventanas.W1.alerta_datos'), caida('W1'), lect('W1')],
          ['W2 · consumo desplazado', W('W2', 'psi.consumo_mensual', 3), W('W2', 'psi.tickets_6m', 3), W('W2', 'ks.consumo_mensual', 3), W('W2', 'tasa_nulos.tickets_6m', 2), sv('monitoreo.ventanas.W2.alerta_datos'), caida('W2'), lect('W2')],
          ['W3 · problemas de calidad', W('W3', 'psi.consumo_mensual', 3), W('W3', 'psi.tickets_6m', 3), W('W3', 'ks.consumo_mensual', 3), W('W3', 'tasa_nulos.tickets_6m', 2), sv('monitoreo.ventanas.W3.alerta_datos'), caida('W3'), lect('W3')],
          ['W4 · relación cambiada', W('W4', 'psi.consumo_mensual', 3), W('W4', 'psi.tickets_6m', 3), W('W4', 'ks.consumo_mensual', 3), W('W4', 'tasa_nulos.tickets_6m', 2), sv('monitoreo.ventanas.W4.alerta_datos'), caida('W4'), lect('W4')],
          ['W5 · sin etiquetas', W('W5', 'psi.consumo_mensual', 3), W('W5', 'psi.tickets_6m', 3), W('W5', 'ks.consumo_mensual', 3), W('W5', 'tasa_nulos.tickets_6m', 2), sv('monitoreo.ventanas.W5.alerta_datos'), caida('W5'), lect('W5')]
        ]),
        h("Cómo se lee cada ventana"),
        list([
          "**W1, sin señales:** los PSI son bajos y no hay nulos. Es la referencia de cómo se ve una ventana sin cambio: incluso ahí el PSI no es cero por azar de muestreo.",
          "**W2, data drift sin degradación observada:** el consumo se desplazó y el PSI de consumo es " + W('W2', 'psi.consumo_mensual', 3) + ", muy por encima de 0,25; pero el F1 no cae, incluso sube. Que cambien los datos no implica que el modelo se degrade. Parte de la diferencia de F1 se explica porque la prevalencia de W2 es " + prevW('W2') + " frente a " + rpc(E('E0') + '.recall_frac.den', E('E0') + '.accuracy_frac.den') + " en la prueba: es composición, no solo modelo.",
          "**W3, problemas de calidad:** la alerta de datos está garantizada por la tasa de nulos (" + pc('monitoreo.ventanas.W3.tasa_nulos.tickets_6m', 0) + ", frente al límite de 5 %). El PSI de consumo (" + W('W3', 'psi.consumo_mensual', 3) + ") también supera 0,25 pero está cerca del umbral y es sensible al diseño de la muestra: no se usa como medida precisa.",
          "**W4, concept drift:** los PSI y el KS son idénticos a los de W1 porque las variables de entrada son las mismas filas; sin embargo el F1 cae " + W('W4', 'caida_f1', 3) + " y el AUC baja a " + W('W4', 'metricas.auc', 3) + ". La relación entre las variables y el abandono cambió. Ningún indicador de entrada lo ve.",
          "**W5, sin etiquetas:** hay alerta de datos (PSI de consumo " + W('W5', 'psi.consumo_mensual', 3) + "), pero las métricas de rendimiento no se pueden calcular sin etiquetas. No se afirma ni se descarta degradación."
        ])
      ],
      aplicacion: [
        code('psi_py', "Implementa en Python puro los deciles con posición entera, la asignación a intervalos (e_{j−1}, e_j], el PSI con 0,0001 para proporciones cero, el KS exacto y la tasa de nulos, y los aplica a las cinco ventanas contra las 600 filas de entrenamiento. Los valores coinciden con la referencia independiente."),
        h("Cómo interpretar"),
        list([
          "**W1 y W4 comparten PSI, KS y nulos** porque sus variables de entrada son las mismas filas. Es la prueba de que un monitoreo basado solo en la distribución de las entradas no puede distinguirlas.",
          "**El indicador depende del diseño de los intervalos:** con ventanas pequeñas el PSI de una ventana estable puede superar 0,10 solo por azar; por eso las ventanas son de " + ntest() + " filas y los umbrales se declaran como convención.",
          "**Decisión de ventanas y frecuencia:** cuánto tarda en llegar la etiqueta (en abandono, meses) determina cuándo se puede medir el rendimiento; mientras tanto, solo hay indicadores de entrada."
        ]),
        callout('info', "Resultados precalculados", "Las predicciones del modelo en cada ventana son resultados de scikit-learn precalculados. El motor de la página calcula PSI, KS, nulos y métricas con la misma regla que este fragmento.")
      ],
      repaso: [
        q("En W2 el PSI de consumo es " + W('W2', 'psi.consumo_mensual', 3) + " y el F1 no cae. ¿Qué lectura corresponde?", "Hay un cambio de distribución (data drift) con alerta de datos, pero sin degradación observada del rendimiento. No se reentrena por reflejo: se investiga la causa del cambio y se sigue midiendo. El data drift no implica degradación."),
        q("¿Por qué el monitoreo de PSI no detecta W4?", "Porque en W4 las variables de entrada tienen la misma distribución que la referencia; lo que cambió es la relación entre ellas y el abandono. Eso es concept drift: se detecta con las etiquetas, por ejemplo con la caída de F1 o de AUC, no con indicadores de entrada."),
        q("¿Por qué los umbrales de PSI 0,10 y 0,25 se llaman criterio operativo (convención)?", "Porque son reglas prácticas de la industria, sin una tabla de significancia ni una norma que las respalde. Se pueden ajustar según el tamaño de la muestra, la variable y el costo de una falsa alarma."),
        refs([
          LIB('p. 43 (auditoría continua) y p. 88 (etapa VII del caso 2: monitoreo y mejora continua)'),
          'Profundización: Siddiqi, N. (2006). Credit risk scorecards. Wiley (origen del PSI); Rabanser, S., Günnemann, S. y Lipton, Z. (2019). Failing loudly. NeurIPS 32; Breck, E. et al. (2017). The ML test score. IEEE Big Data, 1123–1132',
          'Elaboración didáctica: ventanas W1 a W5, indicadores y umbrales ilustrativos (tests/fixtures/c05/expected.json)'
        ])
      ]
    }
  },

  'tipos-deriva': {
    kind: 'academic',
    context: "Cuatro situaciones se confunden con facilidad: un cambio en la distribución de los datos (data drift), un cambio en la relación entre variables y respuesta (concept drift), un problema de calidad y una degradación del modelo. Esta ampliación las separa con una tabla de decisión de dos señales y las aplica a las ventanas, incluidos los casos en que la regla de F1 no detecta el daño.",
    concepts: ['data-drift', 'concept-drift', 'degradacion-modelo', 'calidad-datos-ml', 'alerta-monitoreo', 'monitoreo-modelos', 'f1-score', 'psi', 'degradacion-inferencia'],
    guide: { section: G.g6 },
    sections: {
      fundamentos: [
        h("Cuatro conceptos, dos señales"),
        table("Qué es cada situación y cómo se manifiesta", ['Situación', 'Qué cambió', 'Cómo se ve', 'Ejemplo de la clase'], [
          ['Data drift', 'La distribución de las variables de entrada', 'PSI o KS altos; el rendimiento puede no cambiar', 'W2: consumo desplazado'],
          ['Concept drift', 'La relación entre las variables y la respuesta', 'Cae el rendimiento con PSI y KS bajos', 'W4: misma entrada, otra relación'],
          ['Problema de calidad', 'Valores faltantes, unidades o rangos erróneos', 'Nulos altos o valores fuera de rango', 'W3: nulos en tickets y consumo en otra escala'],
          ['Degradación del modelo', 'El rendimiento medido con etiquetas', 'F1 cae más de 0,10 respecto de la referencia', 'W4']
        ]),
        p("Estas definiciones siguen la literatura (Gama et al., 2014; Rabanser et al., 2019), por lo que son **Profundización**. La tabla de decisión que las combina es **Elaboración didáctica**: separa cada señal de su interpretación para que la interfaz no mezcle «los datos cambiaron» con «el modelo empeoró»."),
        table("Tabla de decisión: dos señales, cuatro lecturas", ['Alerta de datos', 'Degradación', 'Lectura'], [
          ['No', 'No', 'Sin señales'],
          ['Sí', 'No', 'Cambio en los datos sin efecto observado en el rendimiento (aún)'],
          ['No', 'Sí', 'Degradación sin cambio de distribución: revisar la relación entre variables y objetivo (concept drift) o las etiquetas'],
          ['Sí', 'Sí', 'Cambio en los datos con efecto: investigar la calidad antes de reentrenar'],
          ['Sí', 'No evaluable (sin etiquetas)', 'Solo alerta de datos; rendimiento no calculable sin etiquetas']
        ]),
        p("La alerta de datos se declara si algún PSI supera 0,25 o alguna tasa de nulos supera 5 %. La degradación se declara si hay etiquetas y el F1 de la ventana cae más de 0,10 respecto del F1 de la prueba del modelo base. Con ambas definiciones, las lecturas de las ventanas son: W1, «" + lect('W1') + "»; W2, «" + lect('W2') + "»; W3, «" + lect('W3') + "»; W4, «" + lect('W4') + "»; W5, «" + lect('W5') + "».")
      ],
      aplicacion: [
        code('degradacion_py', "Aplica la regla de degradación a cada ventana: calcula precision, recall, F1, la caída respecto del F1 de la prueba y el AUC con las predicciones precalculadas del modelo base, toma la alerta de datos de la tabla de PSI y nulos, y muestra la tasa de positivos predichos, que no necesita etiquetas."),
        h("Lecturas honestas que el fragmento permite ver"),
        list([
          "**W3: la regla de F1 no detecta el daño.** El F1 de W3 (" + W('W3', 'metricas.f1', 3) + ") es mayor que el de la prueba (" + m('E0', 'f1', 3) + "): la caída es " + W('W3', 'caida_f1', 3) + ", así que la regla dice «sin degradación». Pero la precisión baja de " + m('E0', 'precision', 3) + " a " + W('W3', 'metricas.precision', 3) + " y el AUC de " + m('E0', 'auc', 3) + " a " + W('W3', 'metricas.auc', 3) + ". El recall sube porque el modelo señala más clientes; el F1 lo compensa. Igual que en I3, mirar solo F1 no basta.",
          "**W4: concept drift con los mismos datos de entrada.** La caída de F1 es " + W('W4', 'caida_f1', 3) + " (mayor que 0,10) y el AUC baja a " + W('W4', 'metricas.auc', 3) + " con PSI de " + W('W4', 'psi.consumo_mensual', 3) + " y " + W('W4', 'psi.tickets_6m', 3) + ". La tasa de positivos predichos (" + W('W4', 'sin_etiquetas.tasa_positivos_predichos', 3) + ") es idéntica a la de W1: los indicadores sin etiquetas no ven el cambio.",
          "**W5: sin etiquetas no hay métricas de rendimiento.** La tasa de positivos predichos (" + W('W5', 'sin_etiquetas.tasa_positivos_predichos', 3) + ") y el PSI de la probabilidad (" + W('W5', 'sin_etiquetas.psi_probabilidad', 3) + ") dan pistas, pero no sustituyen el F1, que exige etiquetas.",
          "**W2: data drift sin daño observado.** El F1 de W2 es mayor que el de la prueba, y su prevalencia (" + prevW('W2') + ") difiere de la de la prueba; no se interpreta como mejora del modelo."
        ]),
        h("Qué hacer con cada lectura"),
        list([
          "**Sin señales:** seguir midiendo con la frecuencia acordada.",
          "**Cambio sin efecto:** investigar la causa (¿un nuevo segmento? ¿un cambio en el proceso?) y documentar; no reentrenar sin evidencia de daño.",
          "**Degradación sin cambio de distribución:** revisar si cambió la relación entre variables y respuesta o si hay errores de etiquetado; puede ser necesario reentrenar con datos nuevos y etiquetas revisadas.",
          "**Cambio con efecto:** investigar la calidad primero (¿unidad, nulos, fuente?); reentrenar con datos defectuosos propaga el defecto.",
          "**En todos los casos,** la decisión de reentrenar o retirar un modelo es una decisión autorizada por los responsables y se registra."
        ])
      ],
      repaso: [
        q("¿Cuál es la diferencia entre data drift y concept drift?", "En el data drift cambia la distribución de las variables de entrada; en el concept drift cambia la relación entre esas variables y la respuesta. El segundo puede degradar el modelo con la misma distribución de entrada (W4), por lo que los indicadores de entrada no lo detectan."),
        q("En W3 la regla de degradación por F1 dice «no hay degradación». ¿Por qué esa conclusión es insuficiente?", "Porque el F1 sube al aumentar el recall, mientras la precisión y el AUC caen. El modelo señala más clientes y acierta menos. Una sola métrica puede ocultar un daño que otras sí muestran; por eso se leen varias."),
        q("¿Por qué en W5 no se puede decir si el modelo se degradó?", "Porque no hay etiquetas: las métricas de rendimiento (precision, recall, F1, AUC) necesitan comparar predicciones con la respuesta real. Con solo indicadores de entrada se puede alertar sobre un cambio de datos, pero no afirmar degradación."),
        refs([
          'Profundización: Gama, J., Žliobaitė, I., Bifet, A., Pechenizkiy, M. y Bouchachia, A. (2014). A survey on concept drift adaptation. ACM Computing Surveys, 46(4), 44',
          'Profundización: Rabanser, S., Günnemann, S. y Lipton, Z. (2019). Failing loudly: An empirical study of methods for detecting dataset shift. NeurIPS 32',
          'Elaboración didáctica: tabla de decisión y ventanas W1 a W5 (tests/fixtures/c05/expected.json)'
        ])
      ]
    }
  },

  'comite-gobernanza': {
    kind: 'academic',
    context: "El comité de gobernanza es la simulación integradora: recibe evidencias de los experimentos, del monitoreo y de la cadena de registros, formula hipótesis, identifica información faltante, asigna responsables y registra decisiones. Esta ampliación explica la máquina de estados del caso, qué evidencias cita y cómo se verifica el cierre.",
    concepts: ['comite-gobernanza', 'registro-decisiones', 'decision-autorizada', 'riesgo-datos', 'registro-auditoria', 'auditoria-datos', 'gobernanza-datos', 'matriz-raci', 'evidencia'],
    guide: { section: G.g7 },
    sections: {
      fundamentos: [
        h("El caso y sus evidencias"),
        p("El caso integrador es **Elaboración didáctica**: un comité del operador ficticio de telecomunicaciones debe decidir qué hacer cuando el modelo de abandono se usa con datos defectuosos y cuando una ventana de producción muestra una caída de rendimiento. El comité no calcula métricas nuevas: cita las de los experimentos y el monitoreo ya vistos y las de la cadena de registros. La fuente institucional respalda el enfoque: un modelo de gobernanza combina roles, políticas y auditoría continua (" + LIB('pp. 41, 43 y 44') + "), y los casos de estudio cierran con una etapa de evaluación y mejora (pp. 87–89)."),
        table("Evidencias que el comité examina", ['Evidencia', 'Qué muestra', 'Cifra citada'], [
          ['E6 (entrenamiento con antigüedad en días en crm_b)', 'La unidad errónea cambia decisiones', m('E6', 'comparacion.cambios') + ' de ' + ntest() + ' predicciones cambian; accuracy sin cambio neto'],
          ['I2 (inferencia con la misma unidad errónea)', 'El daño se ve en el orden de riesgo, no en la accuracy', 'AUC de ' + m('E0', 'auc', 3) + ' a ' + m('I2', 'auc', 3)],
          ['W3 (ventana con nulos y escala errónea)', 'Alerta de datos; la regla de F1 no detecta el daño', 'Nulos ' + pc('monitoreo.ventanas.W3.tasa_nulos.tickets_6m', 0) + '; caída de F1 ' + W('W3', 'caida_f1', 3)],
          ['W4 (ventana con la relación cambiada)', 'Degradación sin alerta de datos', 'Caída de F1 ' + W('W4', 'caida_f1', 3) + '; PSI ' + W('W4', 'psi.consumo_mensual', 3)],
          ['Cadena de registros', 'Qué se decidió, quién y cuándo', dlen('cadena.registros') + ' registros verificables']
        ]),
        h("La máquina de estados del comité"),
        flow("Estados por los que avanza el caso", ["Evidencias examinadas", "Hipótesis formulada", "Información faltante identificada", "Responsables asignados", "Acciones definidas", "Controles definidos", "Decisiones registradas", "Verificación del cierre"]),
        p("La simulación es determinista: cada decisión tiene una retroalimentación y no se avanza al estado siguiente sin completar el anterior. No hay una única respuesta correcta que se premie; lo que se evalúa es que cada decisión cite una evidencia, tenga un responsable y quede registrada. Una **decisión autorizada** es la que toma quien tiene la autoridad para ella (por ejemplo, el Owner del dato) y no un analista por su cuenta."),
        callout('warning', "Límites del caso", "Es un escenario didáctico con datos sintéticos. No sustituye el análisis de un caso real ni establece criterios para la Actividad 2.1. El riesgo de datos se discute cualitativamente (probabilidad e impacto); la clase no asigna puntajes de riesgo.")
      ],
      aplicacion: [
        h("La cadena de decisiones del caso"),
        table("Registros de la cadena del caso (fechas ficticias)", ['#', 'Fecha', 'Actor', 'Tipo', 'Objeto'], regRows()),
        p("Siguiendo la cadena, el Steward abre un incidente porque la antigüedad de crm_b llega en días; el Owner decide corregir en origen con un plazo; el Ingeniero de datos remedia (" + ds('cadena.registros.2.evento.filas_afectadas') + " filas convertidas); el Comité de calidad no aprueba el modelo por el F1 de la ventana W4; el Oficial de gobierno decide reentrenar; se reentrena con " + ds('cadena.registros.5.evento.filas_revisadas') + " filas de etiquetas revisadas; se aprueba la versión nueva con monitoreo activo y se cierra el caso con " + ds('cadena.registros.7.evento.evidencias') + " evidencias."),
        list([
          "**Cada decisión cita una evidencia** (un experimento, una ventana o un registro anterior). Sin evidencia no hay decisión defendible.",
          "**Cada decisión tiene un responsable nombrado por rol.** Los roles son los de la Clase 02 más un Comité de calidad y un Oficial de gobierno, propuestos por la clase.",
          "**Cada decisión se registra de forma verificable:** la cadena de hashes de la diapositiva anterior permite demostrar después que el registro no se alteró, no que la decisión fuera la correcta."
        ]),
        callout('info', "Relación con la Acción Formativa 2", "El caso sirve como insumo de discusión para el foro, que no tiene incidencia en la calificación. La clase no redacta una intervención modelo: presenta la situación, los datos y las preguntas para que cada estudiante construya su participación.")
      ],
      repaso: [
        q("¿Por qué el comité no calcula métricas nuevas?", "Porque su función es decidir con evidencia existente, no producirla. Las evidencias provienen de los experimentos y del monitoreo ya realizados, y el comité examina cuál sustenta cada decisión y qué información falta."),
        q("¿Qué hace que una decisión sea «autorizada»?", "Que la tome quien tiene la autoridad para ello (por ejemplo, el Owner del dato o el comité), con evidencia y registro. Una decisión tomada por un analista sin esa autoridad, aunque sea técnicamente razonable, no es una decisión autorizada."),
        q("¿Qué prueba la cadena de hashes sobre las decisiones y qué no prueba?", "Prueba que los registros no se alteraron respecto de lo que se selló. No prueba que la decisión fuera correcta ni que la evidencia citada fuera verdadera. La corrección de la decisión se evalúa con auditoría; la veracidad, con los controles de calidad."),
        refs([
          LIB('pp. 41, 43, 44 y 46 (roles, políticas, auditoría, trazabilidad y linaje) y pp. 87–89 (etapas finales de los casos 1 a 3)'),
          'Elaboración didáctica: caso integrador, máquina de estados y registro de decisiones (tests/fixtures/c05/dataset.json y expected.json)'
        ])
      ]
    }
  },

  'roles-evidencias': {
    kind: 'academic',
    context: "Una decisión de gobierno se sostiene con tres cosas: un responsable, una evidencia y un registro verificable. Esta ampliación asigna roles con una matriz RACI para el caso, clasifica las evidencias que sustentan cada decisión, explica cómo se audita una cadena y qué separación de funciones evita conflictos.",
    concepts: ['data-owner', 'data-steward', 'data-custodian', 'matriz-raci', 'auditoria-datos', 'registro-auditoria', 'evidencia', 'trazabilidad', 'linaje', 'decision-autorizada', 'registro-decisiones', 'riesgo-datos', 'politica-datos'],
    guide: { section: G.g7 },
    sections: {
      fundamentos: [
        h("Roles, políticas y auditoría en el libro"),
        p("El libro nombra al Data Owner y al Data Steward (" + LIB('p. 41') + ") y los define como el propietario del dato y el administrador de los datos (p. 44). Plantea además políticas éticas de IA y auditoría continua (p. 43), la caracterización de anomalías y la auditoría de datos (p. 44) y la trazabilidad y el linaje como principios del flujo de información (p. 46). El Data Custodian y la matriz RACI se reutilizan de la Clase 02 y son **Profundización**; su aplicación al caso es **Elaboración didáctica**."),
        table("Matriz RACI del caso (R responsable, A quien rinde cuentas, C consultado, I informado)", ['Actividad', 'Owner', 'Steward', 'Custodian', 'Comité de calidad', 'Oficial de gobierno'], [
          ['Abrir y clasificar un incidente de calidad', 'I', 'R', 'C', 'I', 'I'],
          ['Decidir corregir en origen', 'A', 'C', 'C', 'I', 'R'],
          ['Ejecutar la remediación de datos', 'I', 'C', 'R', 'I', 'A'],
          ['Aprobar o rechazar un modelo', 'C', 'C', 'I', 'R', 'A'],
          ['Decidir reentrenar', 'C', 'C', 'C', 'C', 'A y R'],
          ['Verificar la cadena de registros', 'I', 'C', 'I', 'C', 'A y R']
        ]),
        p("La matriz es una propuesta de la clase para el caso, no un esquema obligatorio; cada organización define la suya en su política de datos. Lo que sí se mantiene es que a cada actividad le corresponde exactamente un responsable que rinde cuentas (A) y que quien opera un control no es quien lo audita."),
        table("Evidencias que sustentan una decisión", ['Tipo de evidencia', 'Ejemplo del caso', 'Cómo se comprueba que no cambió'], [
          ['Resultado de un experimento', 'E6 e I2: el cambio de unidad altera decisiones y el AUC', 'Archivo versionado y hash del conjunto de datos'],
          ['Indicador de monitoreo', 'W3 y W4: alerta de nulos y caída de F1', 'Reporte con fecha, versión del modelo y ventana'],
          ['Registro de decisión', 'Registros 2, 5 y 7 de la cadena', 'Verificación de la cadena de hashes y anclaje'],
          ['Evidencia de remediación', 'Filas convertidas y verificadas (registro 3)', 'Consulta de verificación guardada y su resultado']
        ])
      ],
      aplicacion: [
        code('registros_py', "Lista los registros de la cadena del caso con su fecha, actor, tipo y objeto, junto con el inicio de su hash de bloque, y cuenta los actores distintos. Un auditor parte de esta vista para preguntar por cada decisión quién la tomó, con qué evidencia y si el registro es verificable."),
        h("Cómo se audita"),
        list([
          "**¿Qué se decidió y sobre qué objeto?** Cada registro tiene un tipo (calidad, decisión, remediación, aprobación o cierre) y un objeto (los datos del CRM o el modelo de abandono).",
          "**¿Quién lo decidió y con qué rol?** Los registros guardan el actor por rol, no por nombre, y la auditoría contrasta el rol con la matriz RACI: un registro de decisión firmado por quien no tenía la autoridad es un hallazgo.",
          "**¿Con qué evidencia?** El registro de una aprobación o de un reentrenamiento debe poder rastrearse hasta un experimento o una ventana.",
          "**¿El registro es verificable?** Se recalculan los hashes y se compara con el anclaje. Esa comprobación demuestra integridad, no que la decisión fuera correcta."
        ]),
        callout('tip', "Separación de funciones (Elaboración didáctica)", "Quien opera el control no debería ser quien audita su resultado, y quien aprueba un modelo no debería ser el único que verifica su registro. La separación evita conflictos de interés y refuerza el valor de la evidencia ante un tercero.")
      ],
      repaso: [
        q("¿Qué roles nombra el libro y en qué páginas?", "El Data Owner y el Data Steward se nombran en la p. 41 y se definen en la p. 44 (propietario del dato y administrador de los datos). El Data Custodian y la matriz RACI son profundización de la clase, rotulados así desde la Clase 02."),
        q("Un registro de la cadena es válido según los hashes. ¿Qué más debe revisar un auditor?", "Que el actor tuviera la autoridad según la matriz de responsabilidades, que la decisión cite una evidencia verificable y que la evidencia sea veraz. La validez de los hashes solo prueba que el registro no cambió desde que se selló."),
        q("¿Por qué conviene separar a quien opera un control de quien lo audita?", "Porque quien opera tiene interés en que el control se vea correcto. Una auditoría independiente reduce el riesgo de que los errores o las manipulaciones pasen sin ser vistos y aumenta la credibilidad de la evidencia."),
        refs([
          LIB('pp. 41, 43, 44 y 46 (Owner y Steward; políticas éticas de IA y auditoría continua; anomalías y auditoría de datos; trazabilidad y linaje)'),
          'Elaboración didáctica: matriz RACI del caso y clasificación de evidencias',
          'Profundización: Data Custodian y RACI (Clase 02)'
        ])
      ]
    }
  },

  'accion-formativa-2': {
    kind: 'academic',
    context: "La Acción Formativa 2 es un foro sin incidencia en la calificación que pide analizar cómo aprovechar técnicas avanzadas de adquisición y gestión sin perder calidad, seguridad, trazabilidad ni uso responsable. Esta ampliación resume su situación, su pregunta orientadora y sus tres criterios de participación, los relaciona con los temas de la clase y no ofrece una intervención modelo.",
    concepts: ['web-scraping', 'integracion-api', 'data-streaming', 'big-data', 'computacion-nube', 'uso-transparente-ia', 'trazabilidad', 'gobernanza-datos', 'politica-datos'],
    guide: { section: G.g8 },
    sections: {
      fundamentos: [
        h("Qué es y qué no es la Acción Formativa 2"),
        p("La Acción Formativa 2, «Temas avanzados en la adquisición, gestión y gobernanza de datos», es un foro ubicado en el apartado Juzgar. **No tiene incidencia en la calificación**: su objetivo es profundizar los contenidos de la sección (Acción Formativa 2, p. 2; Ruta de aprendizaje general, p. 8). Por eso no hay una nota que asegurar con una respuesta «perfecta»; el valor está en pensar y argumentar con rigor."),
        p("La **situación** (AF2, pp. 2–3): una empresa comercial recopila información de varias fuentes con scraping, API y flujos en tiempo real; al integrar grandes volúmenes en entornos multicloud, enfrenta problemas de calidad, duplicidad, seguridad y trazabilidad, y debe aprovechar la información sin comprometer su uso responsable."),
        p("La **pregunta orientadora** (AF2, p. 3), resumida: ¿cómo pueden las organizaciones aprovechar las técnicas avanzadas de adquisición y gestión de grandes volúmenes de datos para fortalecer sus decisiones estratégicas, garantizando calidad, seguridad, trazabilidad y uso responsable?"),
        table("Los tres criterios de participación (AF2, p. 3) y dónde se trabajan en la clase", ['Criterio (resumen)', 'Dónde se trabaja'], [
          ['1. Explicar cómo scraping, API y flujos en tiempo real transforman la captura de información estratégica', 'Adquisición avanzada: tres técnicas, riesgos y controles'],
          ['2. Identificar retos técnicos y éticos de gestionar datos en entornos distribuidos, multicloud y Big Data', 'Gestión avanzada: Big Data, nube, Data Lake por capas; límites éticos y legales del scraping (libro, p. 76)'],
          ['3. Proponer mecanismos de gobernanza para garantizar calidad, trazabilidad, seguridad y uso responsable en proyectos de Ciencia de Datos e IA', 'Calidad para ML, IA con supervisión, hashes y trazabilidad, monitoreo y caso integrador']
        ]),
        callout('warning', "Sin intervención modelo", "La clase no redacta una participación de ejemplo. Tu intervención debe ser propia, argumentada con las lecturas y, si usas herramientas de IA para prepararla, declarar su uso de forma transparente (Ruta de aprendizaje general, p. 11).")
      ],
      aplicacion: [
        h("Lecturas y preguntas para preparar tu participación"),
        p("La acción formativa indica leer el numeral 2.6 del libro y cuatro documentos: Abraham, Schneider y vom Brocke (2019), sobre un marco conceptual de gobernanza de datos; Janssen, Brous, Estevez, Barbosa y Janowski (2020), sobre organizar datos para una IA confiable; Paparova, Aanestad, Vassilakopoulou y Bahus (2023), sobre espacios de gobernanza en un servicio nacional de datos de salud; y Tonnarelli et al. (2025), sobre herramientas de catálogo de datos (AF2, pp. 3–4)."),
        list([
          "**Para el criterio 1:** ¿qué técnica de captura conviene a cada fuente de la situación y qué validación posterior necesita? ¿qué dejarías registrado para poder reconstruir cada captura?",
          "**Para el criterio 2:** ¿qué reto técnico (volumen, variedad, velocidad, duplicidad) y qué reto ético o legal (condiciones de uso, privacidad, sesgos) aparece al integrar varias plataformas? ¿cuál es más difícil de detectar?",
          "**Para el criterio 3:** ¿quién sería responsable de qué? ¿qué control automatizarías con reglas y cuál con un modelo? ¿qué evidencia permitiría auditar la cadena?",
          "**Para toda la intervención:** ¿qué afirmaciones apoya el libro y cuáles son tu elaboración? ¿puedes citar la página o la lectura?"
        ]),
        callout('info', "Cómo usar el caso integrador", "El comité de gobernanza de la clase sirve para ver cómo se conectan evidencias, responsables y decisiones. No es una respuesta al foro ni un modelo de intervención: la situación del foro es otra y la participación es tuya.")
      ],
      repaso: [
        q("¿La Acción Formativa 2 se califica?", "No. La acción formativa no tiene incidencia en la calificación; su objetivo es profundizar los contenidos de la sección (Acción Formativa 2, p. 2; Ruta de aprendizaje general, p. 8). Es una participación en foro en el apartado Juzgar."),
        q("¿Cuáles son las tres ideas que debe abordar tu participación según los criterios?", "Explicar cómo las técnicas de adquisición (scraping, API, flujos) transforman la captura de información; identificar retos técnicos y éticos de gestionar datos en entornos distribuidos, multicloud y Big Data; y proponer mecanismos de gobernanza que garanticen calidad, trazabilidad, seguridad y uso responsable."),
        q("Si usas una herramienta de IA para preparar tu participación, ¿qué debes hacer?", "Declarar de forma transparente cuáles herramientas usaste y en qué grado, y mantener tu análisis propio como núcleo del trabajo (Ruta de aprendizaje general, p. 11)."),
        refs([
          'Acción Formativa 2 «Temas avanzados en la adquisición, gestión y gobernanza de datos», pp. 2–4 (foro sin incidencia en la calificación; situación; pregunta orientadora; criterios; lecturas)',
          'Ruta de aprendizaje general, p. 8 (acción formativa sin incidencia) y p. 11 (uso transparente de IA)',
          LIB('2.6 Temas avanzados (pp. 71–90), lectura requerida por la acción formativa')
        ])
      ]
    }
  }
};
