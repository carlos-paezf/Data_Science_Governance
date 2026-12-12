// Aserciones: el generador falla si los datos dejan de respaldar la lectura honesta de la clase.
import { raw } from './helpers.mjs';

const X = p => raw('expected', p);
const ok = (cond, msg) => { if (!cond) throw new Error('Afirmación no respaldada: ' + msg); };
const E = id => X('ml.experimentos.' + id);
const base = E('E0');
const ee2 = 2 * base.error_estandar_accuracy;

for (const id of ['E1', 'E1r', 'E2', 'E4']) ok(Math.abs(E(id).accuracy - base.accuracy) < ee2, id + ' sin efecto en accuracy (|Δ| < 2·EE)');
ok(Math.abs(E('E3').accuracy - base.accuracy) < ee2, 'E3 con accuracy dentro de 2·EE');
ok(E('E3').recall < base.recall, 'E3 reduce el recall');
ok(E('E3').f1 < base.f1, 'E3 reduce el F1');
ok(E('E1r').recall <= base.recall + 1e-9 || E('E1r').f1 <= base.f1 + 0.02, 'E1r no mejora');
ok(E('I3').f1 > base.f1, 'I3: el F1 sube');
ok(E('I3').accuracy < base.accuracy, 'I3: la accuracy baja');
ok(E('E7').accuracy - base.accuracy > ee2 && E('E7').auc > 0.9, 'E7 es una mejora poco creíble');
ok(E('I2').auc < base.auc, 'I2 reduce el AUC');

const W = id => X('monitoreo.ventanas.' + id);
ok(W('W1').lectura === 'sin_senales', 'W1 sin señales');
ok(W('W2').lectura === 'cambio_datos_sin_efecto', 'W2 cambio sin efecto');
ok(W('W3').alerta_datos === true && W('W3').caida_f1 < 0.10, 'W3 alerta de datos sin regla de F1');
ok(W('W3').metricas.precision < base.precision && W('W3').metricas.auc < base.auc, 'W3 pierde precisión y AUC');
ok(W('W4').lectura === 'degradacion_sin_cambio' && W('W4').alerta_datos === false, 'W4 degradación sin alerta');
ok(W('W4').psi.consumo_mensual === W('W1').psi.consumo_mensual, 'W4 comparte PSI con W1');
ok(W('W5').lectura === 'solo_alerta_datos_sin_etiquetas' && W('W5').degradacion === null, 'W5 sin etiquetas');

const M = X('anomalias.metricas');
ok(M['iqr_3'].alertas_sobre_legitimas === 10, 'IQR k=3 señala 10 legítimas');
ok(M['reglas'].alertas_sobre_legitimas === 0, 'reglas sin legítimas');
ok(JSON.stringify(X('anomalias.if_inestables')) === JSON.stringify(['A008', 'A100']), 'if_inestables A008 y A100');

const S = X('cadena.escenarios');
ok(S.d_reencadena.valida_interna === true && S.d_reencadena.anclaje_coincide === false, 'reencadenamiento: solo el anclaje lo detecta');
ok(S.trunca_cola.valida_interna === true && S.trunca_cola.anclaje_coincide === false, 'truncamiento: solo el anclaje lo detecta');
ok(S.elimina_registro.valida_interna === false, 'eliminar registro se detecta internamente');
