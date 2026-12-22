import { p, h, list, table, flow, callout, q, refs, formula, code, G, fx, pc, dif, sdif, ids, sv, tx, h8, dlen, elen, evc, LIB, DID } from './helpers.mjs';

const A = 'anomalias.metricas.';
const alertas = k => fx(A + k + '.n_alertas');
const errs = k => fx(A + k + '.recall_errores.num') + ' de ' + fx(A + k + '.recall_errores.den');
const leg = k => fx(A + k + '.alertas_sobre_legitimas');
const fpn = k => fx(A + k + '.falsos_positivos_normales');
const fila = (nombre, k) => [nombre, alertas(k), errs(k), leg(k), fpn(k)];
const esc = (id, titulo) => [titulo, sv('cadena.escenarios.' + id + '.primer_invalido.indice'), sv('cadena.escenarios.' + id + '.primer_invalido.motivo'), sv('cadena.escenarios.' + id + '.valida_interna'), sv('cadena.escenarios.' + id + '.anclaje_coincide')];
const escOriginal = () => ['Cadena original', 'ninguno', 'ninguno', sv('cadena.escenarios.original.valida_interna'), sv('cadena.escenarios.original.anclaje_coincide')];
const escSin = (id, titulo) => [titulo, 'ninguno', 'ninguno', sv('cadena.escenarios.' + id + '.valida_interna'), sv('cadena.escenarios.' + id + '.anclaje_coincide')];

export default {
  'detector-anomalias': {
    kind: 'academic',
    context: "Reglas deterministas, z-score, rango intercuartílico (IQR) e Isolation Forest señalan cosas distintas en un mismo lote de 260 eventos de facturación, con errores confirmados y anomalías legítimas conocidas. Cada uno captura algo y deja escapar otra cosa, así que no hay un ganador general.",
    concepts: ['deteccion-anomalias', 'anomalia', 'error-confirmado', 'regla-determinista', 'z-score', 'rango-intercuartilico', 'isolation-forest', 'falso-positivo', 'falso-negativo', 'automatizacion-determinista', 'estadistica-descriptiva'],
    guide: { section: G.g4 },
    sections: {
      fundamentos: [
        h("El lote de eventos y lo que se conoce de él"),
        p("La detección de anomalías es una técnica de minería de datos (" + LIB('pp. 34–35') + "); apoyada en IA, permite identificar errores y patrones inusuales a medida que surgen (p. 83). Aquí se estudia con un lote sintético de " + dlen('anomalias.eventos') + " eventos de facturación (valor en miles de COP y consumo en GB). El lote tiene tres grupos con referencia conocida: " + evc('normal') + " eventos normales, " + evc('error') + " **errores confirmados** (valor negativo, valor ×1000, consumo imposible y cobro sin consumo) y " + evc('anomalia_legitima') + " **anomalías legítimas** (clientes empresariales grandes y picos de una promoción documentada). Esa referencia existe porque el lote se construyó así; en una organización real, saber cuáles son errores es justamente lo que falta."),
        table("Los cuatro métodos y su idea", ['Método', 'Idea', 'Supuesto o parámetro', 'Qué se le escapa'], [
          ['Reglas deterministas', 'Reglas de dominio fijas: valor menor que 0, consumo mayor que 1000 GB, cobro alto con consumo 0', 'Se conocen de antemano los defectos', 'Todo defecto sin regla: los eventos con valor ×1000 no tienen regla'],
          ['z-score', 'Alerta si un valor se aleja más de k desviaciones de la media del lote', 'Distribución aproximadamente simétrica; k = 2, 2,5 o 3', 'Con un lote contaminado la media y la desviación se desplazan y los extremos se enmascaran'],
          ['IQR', 'Alerta fuera de [Q1 − k·IQR, Q3 + k·IQR]', 'Cuartiles robustos; k = 1,5 o 3', 'Con datos asimétricos señala valores normales de la cola larga'],
          ['Isolation Forest', 'Aísla con cortes aleatorios; lo que se aísla con pocos cortes es sospechoso (Liu, Ting y Zhou, 2008)', 'contamination fija cuántos eventos se señalan', 'No explica por qué señala; los límites del borde dependen de la semilla']
        ]),
        p("Las reglas son controles de dominio como los de la Clase 03; los métodos estadísticos e Isolation Forest pertenecen a las técnicas de detección de anomalías (Chandola, Banerjee y Kumar, 2009; Liu et al., 2008). Las reglas y los métodos estadísticos se recalculan en la página en vivo; Isolation Forest es un resultado **precalculado** con scikit-learn y la interfaz lo declara."),
        table("Resultado de cada método sobre el lote de " + dlen('anomalias.eventos') + " eventos", ['Método', 'Alertas', 'Errores capturados', 'Legítimas señaladas', 'Normales señalados'], [
          fila('Reglas deterministas', 'reglas'),
          fila('z-score, k = 3', 'z_3'),
          fila('z-score, k = 2,5', 'z_2.5'),
          fila('z-score, k = 2', 'z_2'),
          fila('IQR, k = 3', 'iqr_3'),
          fila('IQR, k = 1,5', 'iqr_1.5'),
          fila('Isolation Forest, c = 0,02', 'if_0.02_0'),
          fila('Isolation Forest, c = 0,05', 'if_0.05_0'),
          fila('Isolation Forest, c = 0,08', 'if_0.08_0')
        ]),
        callout('warning', "No hay un método «mejor»", "Cada método tiene su nicho, y el lote está **construido a propósito** para que cada uno capture algo distinto y falle en otra cosa. Las reglas capturan " + errs('reglas') + " errores sin señalar ninguna legítima, pero ignoran los de valor ×1000. IQR con k = 3 señala las " + leg('iqr_3') + " legítimas con " + fpn('iqr_3') + " normales; con k = 1,5 señala " + fpn('iqr_1.5') + " normales. z con k = 3 es muy conservador pero deja pasar la mitad de los errores. Con otros datos el orden cambiaría. La clase no concluye qué método es mejor.")
      ],
      aplicacion: [
        code('z_iqr_py', "Implementa las reglas, el z-score (compara (x − media)² con k²·varianza de la población) y el IQR sobre el lote de eventos y cuenta, por método, cuántos errores, anomalías legítimas y eventos normales señala. La última parte muestra el enmascaramiento: la media y la desviación de `valor` en el lote contaminado frente al lote limpio."),
        p("Los conteos coinciden con la tabla de la simulación. Leer el enmascaramiento es clave: la media de `valor` pasa de " + fx('anomalias.limpio.z.3.media.valor', 2) + " en el lote limpio a " + fx('anomalias.eventos.z.3.media.valor', 2) + " en el contaminado, porque tres eventos con valor ×1000 arrastran el promedio. Con esa media y esa desviación infladas, los propios errores quedan «dentro de lo normal» para el z-score."),
        code('iforest_py', "Entrena Isolation Forest con 200 árboles sobre `valor` y `consumo_gb` sin escalar, con tres niveles de contaminación y con tres semillas para c = 0,08, y compara con los resultados guardados. Los resultados mostrados por la simulación son esos mismos, precalculados; la página no entrena en vivo."),
        h("Cómo interpretar"),
        list([
          "**`contamination` es una decisión del operador, no un resultado:** fija el número de eventos señalados (" + alertas('if_0.02_0') + ", " + alertas('if_0.05_0') + " y " + alertas('if_0.08_0') + " con c = 0,02, 0,05 y 0,08). Subir c captura más errores pero también señala más legítimas y normales.",
          "**Los bordes dependen de la semilla:** con c = 0,08 los ids que cambian entre semillas son " + ids('anomalias.if_inestables') + ". La clase no interpreta como hallazgo ningún id que cambie con la semilla.",
          "**Sin escalar a propósito:** Isolation Forest elige cortes uniformes entre el mínimo y el máximo de cada variable, por lo que no cambia si se reescala cada variable por separado.",
          "**Casos límite:** un lote vacío devuelve «" + tx('expected', 'anomalias.casos_limite.vacio.z.codigo') + "»; un lote de un elemento o de valores iguales, «" + tx('expected', 'anomalias.casos_limite.uno.z.codigo') + "» (desviación 0); un parámetro k menor o igual que 0, «" + tx('expected', 'anomalias.casos_limite.parametro_invalido.0.z.codigo') + "»."
        ]),
        callout('warning', "Límites", "Un lote sintético, dos variables, una referencia conocida y una sola partida de datos. Las cifras no se extrapolan a otros datos ni a otro operador. Una alerta no es un error confirmado: se estudia en la diapositiva siguiente.")
      ],
      repaso: [
        q("Con z-score k = 3 se capturan " + errs('z_3') + " errores y ninguna anomalía legítima. ¿Por qué no se concluye que z es el método más preciso?", "Porque deja pasar la mitad de los errores: los eventos con valor ×1000 inflan la media y la desviación del lote y quedan enmascarados. Que no señale legítimas es una virtud en ese lote, no una propiedad general. Cada método tiene su nicho y la comparación depende del diseño del lote."),
        q("¿Qué efecto tiene aumentar `contamination` en Isolation Forest?", "Aumenta el número de eventos señalados, porque c fija cuántas observaciones se declaran anómalas. Con c = 0,08 se señalan " + alertas('if_0.08_0') + " eventos, entre ellos " + leg('if_0.08_0') + " legítimas y " + fpn('if_0.08_0') + " normales. Es una decisión del operador según cuántas alertas puede revisar."),
        q("¿Por qué las reglas deterministas no capturan los errores de unidad ×1000?", "Porque no existe una regla que los describa: el valor es alto pero no viola un rango declarado. Las reglas solo detectan lo que alguien previó. Un método estadístico o un modelo puede señalar lo imprevisto, a costa de más alertas por revisar."),
        refs([
          LIB('pp. 34–35 (detección de anomalías como técnica de minería de datos) y p. 83 (IA para detectar inconsistencias)'),
          'Chandola, V., Banerjee, A. y Kumar, V. (2009). Anomaly detection: A survey. ACM Computing Surveys, 41(3), 15',
          'Liu, F. T., Ting, K. M. y Zhou, Z.-H. (2008). Isolation forest. Eighth IEEE International Conference on Data Mining, 413–422',
          'Elaboración didáctica: lote de eventos y métricas de detección (tests/fixtures/c05/expected.json). Isolation Forest: resultados precalculados'
        ])
      ]
    }
  },

  'anomalia-error': {
    kind: 'academic',
    context: "Una anomalía es una observación inusual; un error confirmado exige verificación contra la fuente. Si un método señala anomalías legítimas y estas se corrigen automáticamente, se destruyen datos válidos, por lo que cada alerta necesita una revisión con responsables.",
    concepts: ['anomalia', 'error-confirmado', 'falso-positivo', 'falso-negativo', 'deteccion-anomalias', 'supervision-humana', 'incidencia-calidad', 'remediacion-datos', 'cuarentena-datos', 'registro-excepciones', 'data-steward'],
    guide: { section: G.g4 },
    sections: {
      fundamentos: [
        h("Dos conceptos que no son sinónimos"),
        p("Una **anomalía** es una observación que se aparta de lo esperado según algún criterio: una regla, una distribución o un modelo. Un **error confirmado** es una anomalía que, tras verificarla contra la fuente o con el responsable del dato, resulta ser un defecto: un valor mal registrado, una unidad equivocada, un dato imposible. La diferencia no está en el valor sino en la verificación. Caracterizar las anomalías es una tarea de gobernanza (" + LIB('p. 44') + ") y la IA puede detectar errores automáticamente (p. 83)."),
        table("Tipos de evento del lote y qué acción es adecuada", ['Tipo de evento', 'Ejemplo del lote', '¿Anomalía?', '¿Error?', 'Acción adecuada'], [
          ['Normal', 'Valor y consumo proporcionales', 'No', 'No', 'Ninguna'],
          ['Error: valor negativo', 'Factura con valor menor que 0', 'Sí', 'Sí, tras verificar', 'Cuarentena, corregir en origen y registrar'],
          ['Error: unidad ×1000', 'Valor mil veces mayor que el de clientes con consumo similar', 'Sí', 'Sí, tras verificar', 'Cuarentena y conversión documentada'],
          ['Anomalía legítima: empresa grande', 'Cliente corporativo con consumo y valor altos y coherentes', 'Sí', 'No', 'Conservar; documentar como excepción'],
          ['Anomalía legítima: pico de promoción', 'Consumo alto durante una promoción registrada', 'Sí', 'No', 'Conservar; relacionar con la campaña']
        ]),
        h("Lo que cuesta cada confusión"),
        p("Si un método señala una legítima y alguien la «corrige», se destruye un dato válido y se sesga el análisis. Si un error pasa sin señalar, entra al modelo o al reporte. Los dos errores tienen costos distintos: un **falso positivo** (alerta sobre algo que no es un defecto) consume tiempo de revisión y, si se corrige solo, destruye datos; un **falso negativo** (defecto sin alerta) deja pasar un error. En este lote, Isolation Forest con c = 0,08 señala " + fx('anomalias.metricas.if_0.08_0.alertas_sobre_legitimas') + " legítimas, es decir, todas; IQR con k = 3 también señala " + fx('anomalias.metricas.iqr_3.alertas_sobre_legitimas') + "; una corrección automática las habría destruido. Las reglas señalan " + fx('anomalias.metricas.reglas.alertas_sobre_legitimas') + "."),
        callout('error', "Una alerta no se corrige sola", "Una alerta abre una revisión; no es una orden de corrección. Corregir exige identificar la causa, verificar contra la fuente y registrar quién autorizó el cambio. Esa secuencia es la supervisión humana, una práctica que la clase propone para tratar las alertas.")
      ],
      aplicacion: [
        flow("Flujo de revisión de una alerta", ["Alerta de una regla, de un método estadístico o de un modelo", "Cuarentena reversible: el dato no se borra ni se corrige", "Revisión por el Steward contra la fuente", "Clasificación: error confirmado, anomalía legítima o indeterminada", "Decisión autorizada por el Owner (corregir, conservar con excepción o investigar)", "Registro de la decisión con responsable y evidencia"]),
        p("Un ejemplo con el lote: los ids " + ids('anomalias.eventos.reglas.ids') + " son los que señalan las reglas. " + elen('anomalias.eventos.reglas.por_regla.valor_negativo') + " corresponden a valores negativos, " + elen('anomalias.eventos.reglas.por_regla.consumo_fuera_de_plan') + " a consumo sobre el máximo del plan y " + elen('anomalias.eventos.reglas.por_regla.cobro_sin_consumo') + " a cobro sin consumo. Aun así, el Steward verifica antes de corregir: una regla codifica un criterio de validez ya aceptado (como los de la Clase 03), pero el cambio de un dato sigue pasando por el flujo y quedando registrado."),
        list([
          "**Al clasificar** conviene guardar el motivo: «empresa grande», «pico de promoción», «unidad ×1000». Ese motivo evita revisar de nuevo el mismo caso y alimenta las reglas del dominio (por ejemplo, una regla de unidad que antes no existía).",
          "**El lote limpio también produce alertas:** con z-score k = 3, el lote sin defectos señala " + elen('anomalias.limpio.z.3.ids') + " eventos normales. En cualquier distribución con colas hay observaciones extremas sin que haya error. Por eso se mide cuántas alertas se pueden revisar.",
          "**Las reglas no producen alertas sobre el lote limpio** (" + elen('anomalias.limpio.reglas.ids') + "), porque definen un defecto concreto. Cuanto más específico el criterio, menos alertas y menos cobertura."
        ]),
        callout('tip', "Medir la revisión", "Para cada método interesa cuántas alertas por semana puede revisar el equipo, cuántas resultan errores y cuántas legítimas. Un método que genera más alertas de las que se pueden revisar es, en la práctica, un método que se ignora.")
      ],
      repaso: [
        q("¿Qué diferencia una anomalía de un error confirmado?", "Una anomalía es una observación inusual según un criterio; un error confirmado es una anomalía que se verificó contra la fuente y resultó ser un defecto. No toda anomalía es un error: los clientes empresariales grandes o los picos de promoción son inusuales y válidos."),
        q("¿Por qué una alerta no debe corregirse automáticamente?", "Porque puede ser una anomalía legítima. Corregirla destruye un dato válido y sesga los análisis. La alerta abre una revisión con responsable; solo después de verificar se decide corregir, conservar con excepción o investigar, y la decisión se registra."),
        q("¿Qué es un falso positivo y qué es un falso negativo en la detección de anomalías?", "Falso positivo: una alerta sobre un evento que no es un defecto (consume revisión y, si se corrige solo, destruye datos). Falso negativo: un defecto que no genera alerta y pasa a los análisis. En este contexto, señalar una anomalía legítima también obliga a distinguirla de un error en la revisión."),
        refs([
          LIB('p. 44 (caracterización de anomalías y auditoría de datos) y p. 83 (detección de errores con IA)'),
          'Elaboración didáctica: distinción entre anomalía y error confirmado; flujo de revisión y supervisión humana',
          'Clase 03 del curso: cuarentena, remediación e incidencias de calidad'
        ])
      ]
    }
  },

  'automatizacion-supervisada': {
    kind: 'academic',
    context: "Automatizar un control no es lo mismo que usar inteligencia artificial, y ninguna de las dos elimina la responsabilidad humana. Cuanta más autonomía tiene el control, más claros deben estar sus responsables y la forma de supervisarlo.",
    concepts: ['automatizacion-determinista', 'ia-gobernanza', 'clasificacion-incidencias', 'supervision-humana', 'uso-transparente-ia', 'regla-determinista', 'data-owner', 'data-steward', 'data-custodian', 'matriz-raci', 'quality-gate'],
    guide: { section: G.g4 },
    sections: {
      fundamentos: [
        h("Reglas que ejecutan y modelos que aprenden"),
        p("La **automatización determinista** ejecuta reglas escritas por personas: una consulta que valida un rango, un quality gate que rechaza un lote, una conversión de unidades. Para la misma entrada produce siempre la misma salida y se puede auditar leyendo la regla. La **inteligencia artificial** que se estudia aquí, en cambio, usa modelos que aprenden de datos (por ejemplo, Isolation Forest o un clasificador de incidencias): su salida depende de los datos de entrenamiento y puede cambiar si cambian. En gobernanza, la IA es una tendencia que automatiza la validación, la clasificación y la detección de inconsistencias (" + LIB('p. 83; Tabla 9, p. 85') + "); en el caso 3, por ejemplo, automatiza la validación de la información (pp. 89–90)."),
        table("Niveles de automatización y qué control exige cada uno", ['Nivel', 'Qué hace', 'Quién decide', 'Control mínimo'], [
          ['0 · Alerta informativa', 'Señala y notifica; no toca datos', 'Una persona revisa', 'Registro de alertas y de su resolución'],
          ['1 · Cuarentena reversible', 'Aparta el registro señalado, sin borrarlo', 'Una persona libera o confirma', 'Reversibilidad y registro de quién libera'],
          ['2 · Corrección determinista aprobada', 'Aplica una conversión o regla ya validada y documentada', 'Owner aprobó la regla antes', 'Versión de la regla, evidencia de prueba, registro de filas afectadas'],
          ['3 · Corrección por modelo', 'Un modelo propone o aplica una corrección', 'Humano aprueba cada propuesta o un muestreo la valida', 'Monitoreo del modelo, tasa de falsos positivos, uso transparente de IA']
        ]),
        p("Estos niveles son una **propuesta de la clase** para ordenar la decisión. A mayor autonomía crece la exigencia de supervisión, y la corrección automática sobre alertas de un modelo sin revisión humana no es aceptable cuando, como en el lote de la clase, hay anomalías legítimas entre las alertas."),
        callout('warning', "Qué pide la política de uso transparente de IA", "La Ruta de aprendizaje general (p. 11) establece que quien usa herramientas de IA en un trabajo debe indicar de forma transparente el grado de utilización y cuáles empleó, y que la IA debe complementar, no reemplazar, el análisis propio. Es una norma sobre tus entregas, no una descripción técnica de la IA.")
      ],
      aplicacion: [
        h("Responsables y decisiones"),
        table("Quién hace qué cuando se automatiza un control (propuesta didáctica)", ['Actividad', 'Owner', 'Steward', 'Custodian', 'Comité'], [
          ['Definir qué se controla y el umbral de aceptación', 'Responsable', 'Consulta', 'Informado', 'Aprueba'],
          ['Implementar y operar la regla o el modelo', 'Informado', 'Consulta', 'Responsable', 'Informado'],
          ['Revisar alertas y clasificarlas', 'Informado', 'Responsable', 'Consulta', 'Informado'],
          ['Autorizar una corrección o un reentrenamiento', 'Responsable', 'Consulta', 'Consulta', 'Aprueba'],
          ['Revisar el desempeño del modelo', 'Informado', 'Responsable', 'Consulta', 'Informado']
        ]),
        p("La tabla reutiliza los roles de la Clase 02. El Data Owner y el Data Steward (" + LIB('pp. 41 y 44') + ") actúan dentro de políticas éticas de IA y auditoría continua (p. 43). El Data Custodian completa el reparto en esta matriz RACI, que es una propuesta y no un esquema obligatorio."),
        h("Antes de adoptar un modelo en un control"),
        list([
          "**Línea base con reglas:** ¿qué captura ya el control determinista y cuánto cuesta mantenerlo? El modelo debe aportar algo que las reglas no dan.",
          "**Capacidad de revisión:** ¿cuántas alertas por semana puede revisar el equipo? Con Isolation Forest, `contamination` lo decide el operador.",
          "**Registro y trazabilidad:** ¿queda constancia de qué modelo y qué versión señaló cada alerta y de quién resolvió?",
          "**Monitoreo del propio modelo:** el modelo también se degrada (siguiente sección). Un control automático sin vigilancia es un riesgo.",
          "**Transparencia:** ¿se declara que el control usa IA y con qué límites?"
        ]),
        p("Un ejemplo con el lote: un detector señala un evento de un cliente empresarial grande. El Steward lo revisa, lo clasifica como anomalía legítima y registra la decisión; no se modifica ningún dato. Si el detector se hubiera configurado para corregir automáticamente, el valor correcto habría sido sustituido. La clasificación de incidencias con modelos (agrupar alertas por causa probable) es útil como ayuda de priorización, también bajo supervisión.")
      ],
      repaso: [
        q("¿En qué se distinguen la automatización determinista y la IA?", "La determinista ejecuta reglas escritas por personas y siempre da la misma salida para la misma entrada; se audita leyendo la regla. La IA usa modelos que aprenden de datos, cuya salida depende del entrenamiento y puede cambiar. Ambas requieren responsables y supervisión."),
        q("Si la IA puede automatizar la validación, ¿por qué se propone supervisión humana?", "Automatizar la validación (" + LIB('p. 90') + ") no resuelve quién responde por un cambio en los datos. La supervisión humana es una buena práctica que la clase propone a partir de los resultados, no un requisito dado: las alertas incluyen anomalías legítimas que una corrección automática destruiría."),
        q("¿Qué debes declarar al usar una herramienta de IA en un trabajo del curso?", "Debes indicar de forma transparente el grado de utilización y cuáles herramientas usaste, y recordar que la IA debe complementar y no reemplazar tu análisis propio (Ruta de aprendizaje general, p. 11)."),
        refs([
          LIB('p. 83, Tabla 9 (p. 85) y pp. 89–90 (IA para validación, clasificación y detección de inconsistencias)'),
          LIB('pp. 41, 43 y 44 (Owner y Steward; políticas éticas de IA y auditoría continua)'),
          'Ruta de aprendizaje general, p. 11 (política de uso transparente de IA)',
          'Elaboración didáctica: niveles de automatización y matriz de responsables; Data Custodian y RACI (Clase 02)'
        ])
      ]
    }
  },

  'cadena-hashes': {
    kind: 'academic',
    context: "Una cadena de hashes registra eventos de forma que sus alteraciones posteriores se puedan detectar. Qué se detecta depende de cómo se encadenan los registros, en qué orden se verifican y si existe un anclaje externo; la simulación lo prueba con SHA-256 sobre 8 registros del caso y ocho escenarios de un atacante.",
    concepts: ['funcion-hash', 'sha-256', 'cadena-hashes', 'reencadenamiento', 'anclaje-externo', 'registro-auditoria', 'integridad-datos', 'inmutabilidad', 'trazabilidad', 'firma-digital'],
    guide: { section: G.g5 },
    sections: {
      fundamentos: [
        h("Qué es una función hash"),
        p("Una función hash transforma cualquier dato en una huella de longitud fija. SHA-256 (norma FIPS 180-4) produce 256 bits, que se escriben como 64 caracteres hexadecimales. Tiene tres propiedades útiles: es **determinista** (el mismo dato da siempre la misma huella), cambia por completo con una alteración mínima (**efecto avalancha**) y es impracticable invertirla o fabricar dos datos con la misma huella. Por eso sirve para verificar que un dato no cambió respecto de un valor previo. El mismo principio sostiene los bloques encadenados y protegidos criptográficamente (" + LIB('pp. 83–84') + ")."),
        h("Cómo se encadenan los registros"),
        flow("Estructura de cada registro de la cadena", ["hash_contenido = SHA-256(canon(evento))", "hash_bloque = SHA-256(canon({actor, fecha, hash_anterior, hash_contenido, indice}))", "hash_anterior del registro siguiente = hash_bloque de este", "El primer registro usa 64 ceros como hash_anterior"]),
        p("La función `canon` produce una serialización única: claves ordenadas, sin espacios y con texto UTF-8 normalizado, de modo que el mismo evento siempre genere los mismos bytes. La cadena del caso tiene " + dlen('cadena.registros') + " registros (incidente de calidad, decisiones, remediaciones y aprobaciones), diseñados para la clase."),
        h("Verificar y anclar"),
        p("La verificación recorre los registros en orden y, para cada uno, aplica tres comprobaciones: **contenido alterado** (el hash del evento recalculado no coincide), **bloque alterado** (el hash del bloque recalculado no coincide) y **enlace roto** (el hash anterior no coincide con el hash del bloque previo). El primer registro inválido hace que los siguientes dejen de ser confiables. Aparte, un **anclaje externo** guarda el par (índice, hash) de un registro en un lugar que el atacante no controla; la verificación contra el anclaje es válida si ese registro existe y su hash coincide."),
        table("Escalera del atacante: qué detecta cada comprobación", ['Escenario', 'Primer registro inválido', 'Motivo', 'Válida internamente', 'Anclaje coincide'], [
          escOriginal(),
          esc('a_modifica_contenido', 'A modifica el evento del registro 4'),
          esc('b_recalcula_contenido', 'B recalcula además el hash de contenido del 4'),
          esc('c_recalcula_bloque', 'C recalcula además el hash del bloque 4'),
          escSin('d_reencadena', 'D reencadena todos los registros desde el 4'),
          esc('cambia_actor', 'Se cambia el actor del registro 4 sin tocar hashes'),
          esc('elimina_registro', 'Se elimina el registro 3'),
          escSin('trunca_cola', 'Se truncan los registros 7 y 8')
        ]),
        callout('info', "Las dos comprobaciones se complementan", "Los escenarios A, B, C, el cambio de actor y la eliminación se detectan con la verificación interna, aunque el anclaje (que guarda el hash del registro 8) siga coincidiendo. En cambio D (reencadenamiento) y el truncamiento pasan la verificación interna y solo se descubren frente al anclaje. Quien controla todo el registro puede reescribirlo de forma coherente; por eso el valor de referencia debe estar fuera de su control.")
      ],
      aplicacion: [
        code('hash_py', "Calcula SHA-256 con la biblioteca estándar, verifica la cadena del caso y reproduce cuatro escenarios: la cadena original, la modificación del evento 4, el reencadenamiento posterior (D) y el truncamiento. Después de cada escenario imprime también si el anclaje coincide."),
        h("Cómo interpretar"),
        list([
          "**El efecto avalancha se ve en las dos primeras líneas:** «abc» y «abd» solo difieren en una letra y sus huellas no se parecen.",
          "**La modificación del evento 4 se detecta en el 4:** el hash del evento recalculado ya no coincide con el guardado. Los registros 5 a 8 quedan «no confiables a partir de 4».",
          "**El reencadenamiento (D) deja una cadena internamente válida,** porque el atacante rehizo todos los hashes. Solo el anclaje, que guarda el hash del registro 8 original, delata que algo cambió.",
          "**El truncamiento también pasa la verificación interna:** una cadena más corta sigue siendo coherente. El anclaje apunta al registro 8, que ya no existe. Es el caso que más se olvida."
        ]),
        callout('warning', "Qué no es esta simulación", "Es una cadena **local**: no hay red, consenso ni firma digital. No es una blockchain distribuida. Demuestra el mecanismo de detección de alteraciones frente a un valor previo, nada más. La diapositiva siguiente precisa qué añade una blockchain y qué no resuelve.")
      ],
      repaso: [
        q("¿Qué ocurre con la cadena si se modifica el evento del registro 4 sin recalcular nada?", "El hash del evento recalculado ya no coincide con el guardado y la verificación marca «contenido alterado» en el registro 4. Los registros siguientes quedan como no confiables a partir de ese punto. La detección es interna: no necesita ningún anclaje."),
        q("¿Por qué el reencadenamiento y el truncamiento no se detectan con la verificación interna?", "Porque en ambos la cadena resultante es coherente consigo misma: el atacante recalculó todos los hashes posteriores o simplemente cortó la cola. Solo se descubren comparando con un valor guardado fuera de la cadena, el anclaje, que apunta a un registro y a un hash que ya no coinciden o ya no existen."),
        q("¿Por qué el anclaje es un par (índice, hash) y no solo «el último hash»?", "Porque si el ancla fuera solo el último hash, agregar un registro legítimo posterior rompería la verificación. Con el par, el anclaje sigue siendo válido mientras exista el registro de ese índice y su hash coincida; los registros posteriores no lo invalidan."),
        refs([
          LIB('pp. 83–84 (bloques encadenados y protegidos criptográficamente)'),
          'National Institute of Standards and Technology (2015). Secure Hash Standard (SHS), FIPS PUB 180-4; Haber, S. y Stornetta, W. S. (1991). How to time-stamp a digital document. Journal of Cryptology, 3(2), 99–111',
          'Elaboración didáctica: cadena de 8 registros del caso y escalera de escenarios (tests/fixtures/c05/expected.json)'
        ])
      ]
    }
  },

  'alcance-blockchain': {
    kind: 'academic',
    context: "Blockchain suele presentarse como un registro descentralizado, verificable y que no puede alterarse. Esa inmutabilidad es práctica y depende de supuestos (red distribuida, consenso, mayoría honesta, anclajes y costo de reescritura), que fijan qué garantiza, qué no y cuándo no hace falta.",
    concepts: ['blockchain', 'consenso-distribuido', 'inmutabilidad', 'firma-digital', 'anclaje-externo', 'cadena-hashes', 'funcion-hash', 'registro-auditoria', 'integridad-datos', 'trazabilidad'],
    guide: { section: G.g5 },
    sections: {
      fundamentos: [
        h("Registro encadenado e inmutabilidad práctica"),
        p("Blockchain es una forma descentralizada de gestión y registro de datos, transparente y verificable, cuyos bloques encadenados y protegidos criptográficamente permiten rastrear cada transacción o modificación (" + LIB('pp. 83–84') + "). Como tendencia de gobernanza se asocia con integridad e inmutabilidad (Tabla 9, p. 85), y en el caso 3 sirve para registrar cada actividad logística con transparencia (pp. 89–90). Expresiones como «nunca puede ser alterada» valen como visión general: la inmutabilidad es **práctica**, no absoluta, y depende de supuestos."),
        table("De qué depende la inmutabilidad", ['Supuesto', 'Qué significa', 'Qué pasa si falla'], [
          ['Red distribuida', 'Muchos participantes independientes guardan copias del registro', 'Con pocos nodos o un solo operador, quien los controla puede reescribir'],
          ['Consenso', 'Reglas para que la red acuerde qué bloque se acepta (Nakamoto, 2008)', 'Un atacante con la mayoría del poder de decisión puede imponer una versión'],
          ['Mayoría honesta', 'La mayoría de los participantes sigue las reglas', 'Se rompe la garantía de que lo ya aceptado no se reescribe'],
          ['Costo de reescritura', 'Rehacer bloques ya aceptados es muy costoso', 'Si el costo baja, la reescritura se vuelve factible'],
          ['Anclajes externos', 'Referencias publicadas fuera del sistema', 'Sin ellas, una cadena aislada puede reencadenarse']
        ]),
        table("Qué garantiza y qué no garantiza", ['Garantiza (bajo sus supuestos)', 'No garantiza'], [
          ['Que un registro pasado no se alteró sin que se note', 'Que el dato registrado sea verdadero: un hash prueba integridad frente a un valor previo, no veracidad'],
          ['Un orden de los eventos verificable por terceros', 'La calidad del dato en su origen (basura que entra, basura que queda registrada)'],
          ['Verificación independiente sin confiar en un único operador', 'Que se cumplan las políticas de privacidad: lo registrado puede ser difícil de suprimir'],
          ['Una huella de lo que existía en un momento dado', 'Que exista un responsable ni una decisión autorizada: la gobernanza sigue siendo humana']
        ]),
        callout('warning', "Una cadena local no es una blockchain distribuida", "La cadena de hashes de la diapositiva anterior no tiene red, consenso ni firma digital. Con ella se ve el mecanismo; no se obtiene la resistencia a la reescritura que ofrece una red distribuida con consenso. En la escalera del atacante, el reencadenamiento (válida internamente: " + sv('cadena.escenarios.d_reencadena.valida_interna') + ") solo se detecta frente al anclaje externo.")
      ],
      aplicacion: [
        h("Cuándo ayuda y cuándo no hace falta"),
        list([
          "**Ayuda cuando hay varias partes que no confían del todo entre sí** y necesitan un registro común que ninguna controle, como la cadena de suministro con productores, distribuidores y clientes (" + LIB('caso 3') + ").",
          "**Ayuda cuando importa detectar la reescritura por quien administra el sistema,** no solo por terceros externos.",
          "**Puede no hacer falta cuando existe un tercero de confianza** (por ejemplo, un auditor o un regulador) y un registro de solo anexado con anclajes periódicos es suficiente. Introducir una blockchain tiene costo y complejidad que deben justificarse (Narayanan et al., 2016).",
          "**Nunca sustituye la calidad del dato:** si el dato entra mal, queda registrado mal con toda su integridad."
        ]),
        p("Una forma de usar estas ideas en el trabajo de la Actividad 2.1 es plantear preguntas sobre tu propia estrategia, no copiar respuestas: ¿qué registro de tu estrategia (reglas aplicadas, decisiones de calidad, versiones de datos) necesitaría demostrar que no cambió? ¿quién podría tener interés en alterarlo? ¿qué referencia externa lo respaldaría? ¿qué parte de la veracidad queda sin cubrir? Si eliges Blockchain en el paso 9, la actividad pide explicar cómo podría fortalecer tu estrategia; no pide implementarla."),
        callout('info', "Blockchain y datos personales", "Un registro que no se puede suprimir entra en tensión con los derechos sobre los datos personales. Para profundizar, hay un trabajo sobre Blockchain y protección de datos personales (GDPR) en gobernanza colaborativa entre las lecturas complementarias (" + LIB('p. 90') + ").")
      ],
      repaso: [
        q("Se dice que una Blockchain «nunca puede ser alterada». ¿Cómo se precisa esa afirmación?", "La idea de un registro inalterable (" + LIB('p. 83 y Tabla 9, p. 85') + ") debe leerse como inmutabilidad práctica, que depende de supuestos: una red distribuida con nodos independientes, un consenso, una mayoría honesta, un costo de reescritura alto y anclajes externos. Si esos supuestos fallan, la reescritura es posible."),
        q("¿Por qué una blockchain no garantiza que un dato sea verdadero?", "Porque el hash y el consenso prueban que el dato registrado no cambió desde que se registró, no que fuera correcto al entrar. Un dato falso registrado correctamente conserva su integridad. La veracidad depende de los controles de calidad en el origen y de los responsables."),
        q("¿Qué diferencia hay entre la cadena de hashes local de la clase y una blockchain distribuida?", "La cadena local no tiene red de participantes independientes, consenso para aceptar bloques ni firmas digitales. Quien controle toda la cadena puede reencadenarla. Una blockchain distribuida añade esos elementos para que reescribir el pasado sea impracticable bajo ciertos supuestos."),
        refs([
          LIB('pp. 83–85 (Blockchain; Figura 18 y Tabla 9) y pp. 89–90 (caso 3: IA y Blockchain en trazabilidad de alimentos)'),
          'Nakamoto, S. (2008). Bitcoin: A peer-to-peer electronic cash system; Narayanan, A., Bonneau, J., Felten, E., Miller, A. y Goldfeder, S. (2016). Bitcoin and cryptocurrency technologies. Princeton University Press',
          'Elaboración didáctica: comparación entre la cadena local de la clase y una blockchain distribuida'
        ])
      ]
    }
  },

  'descanso': {
    kind: 'administrative',
    context: "Pausa de diez minutos entre el primer bloque (adquisición, calidad para ML, IA y Blockchain) y el segundo (monitoreo, caso integrador, Actividad 2.1 y repaso). Sirve para descansar y dejar listo el entorno de práctica.",
    concepts: [],
    sections: {
      fundamentos: [
        p("La pausa separa la parte de técnicas y evidencias de la parte de gobierno. Además de descansar, conviene **preparar el entorno**: abrir el notebook de calidad para ML, anomalías y trazabilidad en Google Colab o Jupyter y comprobar que puedes ejecutar la primera celda."),
        list([
          "**Qué repasar durante la pausa:** la regla de lectura de 2·EE (una diferencia de accuracy menor que 2·EE no se interpreta como efecto) y por qué en E3 el recall cae de " + fx('ml.experimentos.E0.recall', 3) + " a " + fx('ml.experimentos.E3.recall', 3) + " aunque la accuracy se mantiene.",
          "**Otra idea para recordar:** una alerta no es un error confirmado y un hash prueba integridad frente a un valor previo, no veracidad.",
          "**Contadores:** la diapositiva tiene su propio contador de 10:00. El contador de presentación sigue corriendo porque el descanso forma parte de los 90 minutos planificados; el del tema es independiente.",
          "**Al volver:** tener a mano las preguntas de la sección de monitoreo: ¿qué indicadores no necesitan etiquetas y cuáles sí?"
        ])
      ],
      aplicacion: [],
      repaso: []
    }
  }
};
