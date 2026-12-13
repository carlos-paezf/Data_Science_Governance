/*
 * Clase 05 · motor de cálculo de las simulaciones (sin DOM, sin dependencias, funciones puras).
 * Implementa docs/fases/03d/esquema-expected.md y las enmiendas B10-B25 de docs/fases/03d/revision-planificacion.md
 * sobre la forma de tests/fixtures/c05/dataset.json (window.C05Data) y experimentos-datos.js (window.C05Experiments).
 * Ninguna función muta sus entradas. Se expone como window.C05Engine (alias window.C05Governance).
 * Compatible con file:// y con Node (vm): no usa DOM, ni módulos, ni Web Crypto.
 */
(function (global) {
  'use strict';

  /* ======================================================================
   * Utilidades
   * ====================================================================== */

  const esNulo = v => v === null || v === undefined || (typeof v === 'number' && !isFinite(v));
  const esNumero = v => typeof v === 'number' && isFinite(v);

  /** Error con código estable (`e.code`). */
  function fallo(code, mensaje) {
    const e = new Error(mensaje || code);
    e.code = code;
    return e;
  }

  const aArreglo = v => (typeof v === 'string' ? v.split('').map(Number) : Array.from(v));
  const sinNulos = valores => Array.from(valores).filter(v => !esNulo(v));
  const ordenar = valores => valores.slice().sort((a, b) => a - b);

  /**
   * Convierte filas en arreglos (según `columnas`) a objetos. Las filas que ya son objetos se devuelven sin cambios.
   * @param {string[]} columnas nombres de columna
   * @param {Array} filas filas como arreglos u objetos
   * @returns {Object[]}
   */
  function filasAObjetos(columnas, filas) {
    return filas.map(f => {
      if (Array.isArray(f)) {
        const o = {};
        columnas.forEach((c, i) => { o[c] = f[i]; });
        return o;
      }
      return f;
    });
  }

  /* ======================================================================
   * Métricas de clasificación (§0, B10)
   * ====================================================================== */

  const fraccion = (num, den) => ({ num, den });
  const dividir = (num, den) => (den === 0 ? null : num / den);

  /**
   * Matriz de confusión desde vectores reales y predichos (0/1, arreglo o cadena «0101»). Clase positiva = 1.
   * @param {Array|string} reales
   * @param {Array|string} predichos mismo largo que `reales`
   * @returns {{vp:number, fp:number, fn:number, vn:number}}
   */
  function matrizConfusion(reales, predichos) {
    const r = aArreglo(reales);
    const p = aArreglo(predichos);
    if (r.length !== p.length) throw fallo('LARGO_DISTINTO', 'reales y predichos tienen distinto largo');
    let vp = 0, fp = 0, fn = 0, vn = 0;
    for (let i = 0; i < r.length; i++) {
      if (p[i] === 1) { if (r[i] === 1) vp++; else fp++; } else if (r[i] === 1) fn++; else vn++;
    }
    return { vp, fp, fn, vn };
  }

  /**
   * Métricas desde una matriz de confusión con la regla de nulos del §0:
   * precision = null si vp+fp = 0; recall = null si vp+fn = 0; F1 = null si P o R es null y 0 si P = R = 0; accuracy = null si n = 0.
   * @param {{vp:number, fp:number, fn:number, vn:number}} m
   * @returns {Object} {vp, fp, fn, vn, n, positivos_predichos, accuracy, precision, recall, f1, accuracy_frac, precision_frac, recall_frac, f1_frac}
   */
  function metricasMatriz(m) {
    const { vp, fp, fn, vn } = m;
    const n = vp + fp + fn + vn;
    const dP = vp + fp, dR = vp + fn;
    const precision = dividir(vp, dP);
    const recall = dividir(vp, dR);
    let f1 = null;
    let f1Frac = null;
    if (precision !== null && recall !== null) {
      const den = 2 * vp + fp + fn; // 2PR/(P+R) = 2vp/(2vp+fp+fn); den = 0 solo si P = R = 0 imposible: vp = 0 con fp, fn > 0 da den > 0
      f1 = den === 0 ? 0 : (2 * vp) / den;
      f1Frac = fraccion(2 * vp, den);
    }
    return {
      vp, fp, fn, vn, n,
      positivos_predichos: dP,
      accuracy: dividir(vp + vn, n),
      precision,
      recall,
      f1,
      accuracy_frac: fraccion(vp + vn, n),
      precision_frac: fraccion(vp, dP),
      recall_frac: fraccion(vp, dR),
      f1_frac: f1Frac
    };
  }

  /**
   * Métricas desde vectores reales y predichos.
   * @param {Array|string} reales
   * @param {Array|string} predichos
   * @returns {Object} ver {@link metricasMatriz}
   */
  function metricas(reales, predichos) {
    return metricasMatriz(matrizConfusion(reales, predichos));
  }

  /**
   * Error estándar binomial de la accuracy: √(acc·(1 − acc)/n). null si n = 0 o accuracy es null.
   * @param {number|null} accuracy
   * @param {number} n
   * @returns {number|null}
   */
  function errorEstandar(accuracy, n) {
    if (accuracy === null || !n) return null;
    return Math.sqrt((accuracy * (1 - accuracy)) / n);
  }

  /**
   * AUC exacta por rangos medios (empates = rango medio). null si no hay positivos o no hay negativos.
   * @param {Array|string} reales 0/1
   * @param {number[]} puntajes probabilidades o puntuaciones
   * @returns {number|null}
   */
  function auc(reales, puntajes) {
    const r = aArreglo(reales);
    const s = Array.from(puntajes);
    if (r.length !== s.length) throw fallo('LARGO_DISTINTO', 'reales y puntajes tienen distinto largo');
    const idx = s.map((_, i) => i).sort((a, b) => s[a] - s[b]);
    const rangos = new Array(s.length);
    let i = 0;
    while (i < idx.length) {
      let j = i;
      while (j + 1 < idx.length && s[idx[j + 1]] === s[idx[i]]) j++;
      const medio = (i + j) / 2 + 1; // rangos desde 1
      for (let t = i; t <= j; t++) rangos[idx[t]] = medio;
      i = j + 1;
    }
    let nPos = 0, sumaPos = 0;
    for (let t = 0; t < r.length; t++) if (r[t] === 1) { nPos++; sumaPos += rangos[t]; }
    const nNeg = r.length - nPos;
    if (nPos === 0 || nNeg === 0) return null;
    return (sumaPos - (nPos * (nPos + 1)) / 2) / (nPos * nNeg);
  }

  /**
   * Predicción por umbral: 1 si p ≥ umbral, 0 si no (el empate cuenta como positivo).
   * @param {number[]} probabilidades
   * @param {number} [umbral=0.5]
   * @returns {number[]}
   */
  function predecirUmbral(probabilidades, umbral) {
    const t = umbral === undefined ? 0.5 : umbral;
    return Array.from(probabilidades).map(p => (p >= t ? 1 : 0));
  }

  /**
   * Comparación apareada contra una línea base: cambios (predicciones distintas), empeoran (la base acertaba y la nueva falla) y mejoran (al revés).
   * @param {Array|string} reales
   * @param {Array|string} base predicciones de la línea base (E0)
   * @param {Array|string} nuevas predicciones del experimento
   * @returns {{cambios:number, empeoran:number, mejoran:number}}
   */
  function comparacionApareada(reales, base, nuevas) {
    const r = aArreglo(reales), b = aArreglo(base), n = aArreglo(nuevas);
    let cambios = 0, empeoran = 0, mejoran = 0;
    for (let i = 0; i < r.length; i++) {
      if (b[i] !== n[i]) {
        cambios++;
        if (b[i] === r[i]) empeoran++; else mejoran++;
      }
    }
    return { cambios, empeoran, mejoran };
  }

  /**
   * Evaluación completa de un experimento: métricas, error estándar, AUC y (opcional) comparación frente a una línea base.
   * @param {Array|string} reales
   * @param {Array|string} predicciones
   * @param {Object} [opciones] {probabilidades, base}
   * @returns {Object}
   */
  function evaluarExperimento(reales, predicciones, opciones) {
    const o = opciones || {};
    const m = metricas(reales, predicciones);
    m.error_estandar_accuracy = errorEstandar(m.accuracy, m.n);
    m.auc = o.probabilidades ? auc(reales, o.probabilidades) : null;
    if (o.base !== undefined) m.comparacion = comparacionApareada(reales, o.base, predicciones);
    return m;
  }

  /* ======================================================================
   * Cuantiles, z, IQR y reglas (B13)
   * ====================================================================== */

  /**
   * Cuantil p = a/b por interpolación lineal con posición entera (B13): h = (n−1)·a; f = h // b; r = h % b;
   * q = x[f] + (r/b)·(x[f+1] − x[f]); si f = n−1, q = x[f]. No usa (n−1)·0.25 en coma flotante.
   * @param {number[]} valores sin nulos (se ordena una copia)
   * @param {number} a numerador (entero)
   * @param {number} b denominador (entero positivo)
   * @returns {number|null} null si no hay valores
   */
  function cuantil(valores, a, b) {
    const x = ordenar(sinNulos(valores));
    const n = x.length;
    if (n === 0) return null;
    const h = (n - 1) * a;
    const f = Math.floor(h / b);
    const r = h - f * b;
    if (f >= n - 1) return x[n - 1];
    return r === 0 ? x[f] : x[f] + (r / b) * (x[f + 1] - x[f]);
  }

  const kValido = k => esNumero(k) && k > 0;

  /** Normaliza `datos` (arreglo = una variable «x»; objeto = variables) a {nombres, columnas, n} o un código de error. */
  function prepararLote(datos, ids) {
    const columnas = Array.isArray(datos) ? { x: datos } : datos;
    const nombres = Object.keys(columnas);
    if (!nombres.length) return { codigo: 'LOTE_VACIO' };
    const n = columnas[nombres[0]].length;
    if (nombres.some(v => columnas[v].length !== n) || (ids && ids.length !== n)) return { codigo: 'PARAMETRO_INVALIDO' };
    if (n === 0) return { codigo: 'LOTE_VACIO' };
    return { nombres, columnas, n, ids: ids || Array.from({ length: n }, (_, i) => i) };
  }

  /**
   * Detector z sin raíz: alerta si (x − μ)² > k²·σ² en alguna variable (μ, σ² poblacionales del propio lote; nulos ignorados).
   * Códigos: PARAMETRO_INVALIDO (k no numérico o ≤ 0, o columnas de distinto largo), LOTE_VACIO, SIN_VARIABILIDAD
   * (todas las variables con σ² = 0: nadie puede alertar) y OK. Las variables con σ² = 0 se avisan como `SIN_VARIABILIDAD:<var>`.
   * @param {number[]|Object<string, number[]>} datos una variable (arreglo) o varias (objeto nombre → arreglo)
   * @param {number} k umbral en desviaciones estándar
   * @param {Array} [ids] identificadores por posición; por omisión, las posiciones desde 0
   * @returns {{codigo:string, indices:number[], ids:Array, avisos:string[], media:Object, varianza:Object}}
   */
  function detectarZ(datos, k, ids) {
    const vacio = codigo => ({ codigo, indices: [], ids: [], avisos: [], media: {}, varianza: {} });
    if (!kValido(k)) return vacio('PARAMETRO_INVALIDO');
    const lote = prepararLote(datos, ids);
    if (lote.codigo) return vacio(lote.codigo);
    const media = {}, varianza = {}, avisos = [];
    const alerta = new Array(lote.n).fill(false);
    let conVariabilidad = 0;
    for (const v of lote.nombres) {
      const col = lote.columnas[v];
      const x = sinNulos(col);
      if (!x.length) { media[v] = null; varianza[v] = null; avisos.push('SIN_VARIABILIDAD:' + v); continue; }
      const mu = x.reduce((s, t) => s + t, 0) / x.length;
      const s2 = x.reduce((s, t) => s + (t - mu) * (t - mu), 0) / x.length;
      media[v] = mu;
      varianza[v] = s2;
      if (s2 === 0) { avisos.push('SIN_VARIABILIDAD:' + v); continue; }
      conVariabilidad++;
      const lim = k * k * s2;
      col.forEach((t, i) => { if (!esNulo(t) && (t - mu) * (t - mu) > lim) alerta[i] = true; });
    }
    const indices = [];
    alerta.forEach((a, i) => { if (a) indices.push(i); });
    return {
      codigo: conVariabilidad === 0 ? 'SIN_VARIABILIDAD' : 'OK',
      indices, ids: indices.map(i => lote.ids[i]), avisos, media, varianza
    };
  }

  /**
   * Detector IQR: alerta si x < Q1 − k·IQR o x > Q3 + k·IQR (desigualdad estricta) en alguna variable; cuartiles con la regla entera de B13.
   * Si IQR = 0, solo alertan los valores distintos de Q1. Códigos como en {@link detectarZ}, salvo que IQR = 0 (también un lote constante o de un elemento) devuelve OK con avisos SIN_VARIABILIDAD:<var> / IQR_CERO:<var> (contrato de expected.json).
   * @param {number[]|Object<string, number[]>} datos
   * @param {number} k
   * @param {Array} [ids]
   * @returns {{codigo:string, indices:number[], ids:Array, avisos:string[], q1:Object, q3:Object, iqr:Object}}
   */
  function detectarIQR(datos, k, ids) {
    const vacio = codigo => ({ codigo, indices: [], ids: [], avisos: [], q1: {}, q3: {}, iqr: {} });
    if (!kValido(k)) return vacio('PARAMETRO_INVALIDO');
    const lote = prepararLote(datos, ids);
    if (lote.codigo) return vacio(lote.codigo);
    const q1 = {}, q3 = {}, iqr = {}, avisos = [];
    const alerta = new Array(lote.n).fill(false);
    for (const v of lote.nombres) {
      const col = lote.columnas[v];
      const x = sinNulos(col);
      if (!x.length) { q1[v] = null; q3[v] = null; iqr[v] = null; avisos.push('SIN_VARIABILIDAD:' + v); continue; }
      const a = cuantil(x, 1, 4), b = cuantil(x, 3, 4), r = b - a;
      q1[v] = a; q3[v] = b; iqr[v] = r;
      if (Math.min.apply(null, x) === Math.max.apply(null, x)) { avisos.push('SIN_VARIABILIDAD:' + v); continue; }
      if (r === 0) avisos.push('IQR_CERO:' + v);
      const bajo = a - k * r, alto = b + k * r;
      col.forEach((t, i) => { if (!esNulo(t) && (t < bajo || t > alto)) alerta[i] = true; });
    }
    const indices = [];
    alerta.forEach((a, i) => { if (a) indices.push(i); });
    return {
      codigo: 'OK',
      indices, ids: indices.map(i => lote.ids[i]), avisos, q1, q3, iqr
    };
  }

  /** Parámetros declarados de las reglas deterministas (§2). */
  const PARAMETROS_REGLAS = { valor_minimo: 0, consumo_maximo: 1000, consumo_cero: 0, valor_alto: 100 };

  /**
   * Reglas deterministas de dominio: valor_negativo (valor < 0), consumo_fuera_de_plan (consumo_gb > 1000),
   * cobro_sin_consumo (consumo_gb = 0 y valor > 100). Un evento puede cumplir varias.
   * @param {Object[]} eventos objetos {id, valor, consumo_gb}
   * @param {Object} [parametros] sustituye a PARAMETROS_REGLAS
   * @returns {{codigo:string, ids:string[], por_regla:Object<string, string[]>}} LOTE_VACIO si no hay eventos
   */
  function aplicarReglas(eventos, parametros) {
    const p = Object.assign({}, PARAMETROS_REGLAS, parametros || {});
    const por_regla = { valor_negativo: [], consumo_fuera_de_plan: [], cobro_sin_consumo: [] };
    if (!eventos || !eventos.length) return { codigo: 'LOTE_VACIO', ids: [], por_regla };
    const todos = new Set();
    for (const e of eventos) {
      if (esNumero(e.valor) && e.valor < p.valor_minimo) { por_regla.valor_negativo.push(e.id); todos.add(e.id); }
      if (esNumero(e.consumo_gb) && e.consumo_gb > p.consumo_maximo) { por_regla.consumo_fuera_de_plan.push(e.id); todos.add(e.id); }
      if (esNumero(e.consumo_gb) && e.consumo_gb === p.consumo_cero && esNumero(e.valor) && e.valor > p.valor_alto) {
        por_regla.cobro_sin_consumo.push(e.id); todos.add(e.id);
      }
    }
    return { codigo: 'OK', ids: eventos.filter(e => todos.has(e.id)).map(e => e.id), por_regla };
  }

  /**
   * Métricas de detección con las tres vistas de B14, frente a la referencia conocida.
   * Vista 1: recall sobre errores. Vista 2: alertas sobre legítimas y falsos positivos sobre normales.
   * Vista 3: precisión/recall/F1 con positivo = error ∪ anomalia_legitima.
   * @param {Array<string>} idsAlertas ids señalados
   * @param {Object[]} eventos objetos {id, referencia} con referencia ∈ normal | error | anomalia_legitima
   * @returns {Object}
   */
  function metricasDeteccion(idsAlertas, eventos) {
    const alertas = new Set(idsAlertas);
    let nErr = 0, nLeg = 0, errAl = 0, legAl = 0, normAl = 0;
    for (const e of eventos) {
      const a = alertas.has(e.id);
      if (e.referencia === 'error') { nErr++; if (a) errAl++; }
      else if (e.referencia === 'anomalia_legitima') { nLeg++; if (a) legAl++; }
      else if (a) normAl++;
    }
    const vp = errAl + legAl, fp = normAl;
    const fn = nErr + nLeg - vp, vn = eventos.length - nErr - nLeg - normAl;
    const m = metricasMatriz({ vp, fp, fn, vn });
    return {
      n_alertas: alertas.size,
      n_errores: nErr,
      n_legitimas: nLeg,
      alertas_sobre_errores: errAl,
      recall_errores: { valor: dividir(errAl, nErr), num: errAl, den: nErr },
      alertas_sobre_legitimas: legAl,
      falsos_positivos_normales: normAl,
      vp, fp, fn, vn,
      precision_union: m.precision,
      recall_union: m.recall,
      f1_union: m.f1
    };
  }

  /**
   * Ids señalados en alguna, pero no en todas, de las corridas (listas de ids).
   * @param {Array<Array<string>>} corridas
   * @returns {string[]} ordenados
   */
  function idsInestables(corridas) {
    const cuenta = {};
    corridas.forEach(c => new Set(c).forEach(id => { cuenta[id] = (cuenta[id] || 0) + 1; }));
    return Object.keys(cuenta).filter(id => cuenta[id] < corridas.length).sort();
  }

  /* ======================================================================
   * Monitoreo: PSI, KS, nulos, ventana (B15-B19)
   * ====================================================================== */

  /**
   * Bordes de los 9 deciles (p = i/10) de la referencia con la regla entera de B13, sin nulos y sin bordes repetidos (B16).
   * @param {number[]} referencia
   * @returns {number[]} bordes estrictamente crecientes (k bordes dan k + 1 intervalos)
   */
  function bordesDeciles(referencia) {
    const x = ordenar(sinNulos(referencia));
    const bordes = [];
    if (!x.length) return bordes;
    for (let i = 1; i <= 9; i++) {
      const q = cuantil(x, i, 10);
      if (!bordes.length || q > bordes[bordes.length - 1]) bordes.push(q);
    }
    return bordes;
  }

  /** Intervalo de v: primero j con v ≤ e_j (intervalos (e_{j−1}, e_j]); si v > todos, el último. */
  function intervalo(v, bordes) {
    let j = 0;
    while (j < bordes.length && v > bordes[j]) j++;
    return j;
  }

  /** Proporciones por intervalo sobre los valores no nulos; null si no hay valores. */
  function proporciones(valores, bordes) {
    const x = sinNulos(valores);
    if (!x.length) return null;
    const c = new Array(bordes.length + 1).fill(0);
    x.forEach(v => { c[intervalo(v, bordes)]++; });
    return c.map(t => t / x.length);
  }

  /**
   * PSI = Σ (o − r)·ln(o/r) con intervalos (e_{j−1}, e_j], proporciones sobre no nulos y ε sustituyendo las proporciones 0 (B16).
   * @param {number[]} referencia
   * @param {number[]} observada
   * @param {Object} [opciones] {bordes: number[] (por omisión, deciles de la referencia), epsilon: 0.0001}
   * @returns {number|null} null si una de las muestras no tiene valores no nulos
   */
  function psi(referencia, observada, opciones) {
    const o = opciones || {};
    const eps = o.epsilon === undefined ? 0.0001 : o.epsilon;
    const bordes = o.bordes || bordesDeciles(referencia);
    const r = proporciones(referencia, bordes);
    const ob = proporciones(observada, bordes);
    if (!r || !ob) return null;
    let s = 0;
    for (let j = 0; j < r.length; j++) {
      const a = r[j] === 0 ? eps : r[j];
      const b = ob[j] === 0 ? eps : ob[j];
      s += (b - a) * Math.log(b / a);
    }
    return s;
  }

  /**
   * Estadístico KS de dos muestras, D exacto = máx |F_ref − F_obs| sobre la unión de valores (nulos excluidos), con enteros: |c1·n2 − c2·n1|/(n1·n2).
   * @param {number[]} referencia
   * @param {number[]} observada
   * @returns {number|null} null si una de las muestras está vacía
   */
  function ks(referencia, observada) {
    const a = ordenar(sinNulos(referencia)), b = ordenar(sinNulos(observada));
    const n1 = a.length, n2 = b.length;
    if (!n1 || !n2) return null;
    let i = 0, j = 0, maxNum = 0;
    while (i < n1 || j < n2) {
      const x = i < n1 && (j >= n2 || a[i] <= b[j]) ? a[i] : b[j];
      while (i < n1 && a[i] <= x) i++;
      while (j < n2 && b[j] <= x) j++;
      const d = Math.abs(i * n2 - j * n1);
      if (d > maxNum) maxNum = d;
    }
    return maxNum / (n1 * n2);
  }

  /**
   * Tasa de nulos (nulo, indefinido o no finito) de una variable.
   * @param {Array} valores
   * @returns {number|null} null si no hay filas
   */
  function tasaNulos(valores) {
    const v = Array.from(valores);
    return v.length ? v.filter(esNulo).length / v.length : null;
  }

  /** Umbrales ilustrativos (criterio operativo, convención; no norma). */
  const UMBRALES_MONITOREO = { psi_moderado: 0.10, psi_significativo: 0.25, tasa_nulos: 0.05, caida_f1: 0.10 };

  /**
   * Lectura de B18 que cruza la señal de datos con la de rendimiento.
   * @param {boolean} alertaDatos
   * @param {boolean|null} degradacion null si no hay etiquetas o F1 no evaluable
   * @returns {string} sin_senales | cambio_datos_sin_efecto | degradacion_sin_cambio | cambio_con_efecto | solo_alerta_datos_sin_etiquetas
   */
  function lecturaVentana(alertaDatos, degradacion) {
    if (degradacion === null) return alertaDatos ? 'solo_alerta_datos_sin_etiquetas' : 'sin_senales';
    if (alertaDatos) return degradacion ? 'cambio_con_efecto' : 'cambio_datos_sin_efecto';
    return degradacion ? 'degradacion_sin_cambio' : 'sin_senales';
  }

  /** ¿F1_base − F1_ventana > umbral? Exacto con fracciones enteras cuando se dispone de ellas; si no, en coma flotante. */
  function caidaSuperaUmbral(base, ventana, umbral) {
    if (base.frac && ventana.frac && Number.isInteger(umbral * 100)) {
      const u = Math.round(umbral * 100); // umbral en centésimas
      const { num: a, den: b } = base.frac, { num: c, den: d } = ventana.frac;
      return 100 * (a * d - c * b) > u * b * d;
    }
    return base.valor - ventana.valor > umbral;
  }

  /**
   * Evalúa una ventana de producción frente a la referencia (D3).
   * @param {Object} p
   * @param {Object<string, number[]>} p.referencia variables de referencia (nombre → valores)
   * @param {Object<string, number[]>} p.observada variables de la ventana (mismos nombres)
   * @param {Array|string} [p.etiquetas] abandono real de la ventana; null/omitido si no hay etiquetas (también si todo es null)
   * @param {Array|string} [p.predicciones] predicciones 0/1 de E0 en la ventana
   * @param {number[]} [p.probabilidades] probabilidades de E0 en la ventana (AUC y PSI de la probabilidad)
   * @param {number[]} [p.probabilidadesReferencia] probabilidades de E0 sobre el entrenamiento (bordes del PSI de la probabilidad)
   * @param {{vp,fp,fn,vn}|number} [p.base] matriz de E0 en prueba (preferible, comparación exacta) o su F1
   * @param {Object} [p.umbrales] sustituye a UMBRALES_MONITOREO
   * @returns {Object} {psi, ks, tasa_nulos, con_etiquetas, metricas, caida_f1, alerta_datos, degradacion, lectura, sin_etiquetas}
   */
  function evaluarVentana(p) {
    const u = Object.assign({}, UMBRALES_MONITOREO, p.umbrales || {});
    const nombres = Object.keys(p.referencia);
    const res = { psi: {}, ks: {}, tasa_nulos: {} };
    for (const v of nombres) {
      res.psi[v] = psi(p.referencia[v], p.observada[v]);
      res.ks[v] = ks(p.referencia[v], p.observada[v]);
      res.tasa_nulos[v] = tasaNulos(p.observada[v]);
    }
    const etiquetas = p.etiquetas ? aArreglo(p.etiquetas) : null;
    const conEtiquetas = !!etiquetas && etiquetas.length > 0 && etiquetas.every(e => e === 0 || e === 1);
    res.con_etiquetas = conEtiquetas;
    res.metricas = null;
    res.caida_f1 = null;
    res.degradacion = null;
    if (conEtiquetas && p.predicciones !== undefined) {
      const m = metricas(etiquetas, p.predicciones);
      m.auc = p.probabilidades ? auc(etiquetas, p.probabilidades) : null;
      res.metricas = m;
      if (p.base !== undefined && m.f1 !== null) {
        const b = typeof p.base === 'number' ? { valor: p.base, frac: null } : (() => {
          const mb = metricasMatriz(p.base);
          return { valor: mb.f1, frac: mb.f1_frac };
        })();
        if (b.valor !== null) {
          res.caida_f1 = b.valor - m.f1;
          res.degradacion = caidaSuperaUmbral(b, { valor: m.f1, frac: m.f1_frac }, u.caida_f1);
        }
      }
    }
    res.alerta_datos = nombres.some(v => res.psi[v] !== null && res.psi[v] > u.psi_significativo) ||
      nombres.some(v => res.tasa_nulos[v] !== null && res.tasa_nulos[v] > u.tasa_nulos);
    res.lectura = lecturaVentana(res.alerta_datos, res.degradacion);
    const pred = p.predicciones !== undefined ? aArreglo(p.predicciones) : null;
    res.sin_etiquetas = {
      tasa_positivos_predichos: pred && pred.length ? pred.filter(x => x === 1).length / pred.length : null,
      psi_probabilidad: p.probabilidades && p.probabilidadesReferencia
        ? psi(p.probabilidadesReferencia, p.probabilidades, { bordes: bordesDeciles(p.probabilidadesReferencia) })
        : null
    };
    return res;
  }

  /* ======================================================================
   * SHA-256 (FIPS 180-4), UTF-8 y canon (B20, B24)
   * ====================================================================== */

  /**
   * Codificador UTF-8 propio: cadena → Uint8Array. Los sustitutos solitarios dan U+FFFD, como TextEncoder.
   * @param {string} s
   * @returns {Uint8Array}
   */
  function utf8Propio(s) {
    const out = [];
    for (let i = 0; i < s.length; i++) {
      let c = s.charCodeAt(i);
      if (c >= 0xd800 && c <= 0xdbff && i + 1 < s.length) {
        const d = s.charCodeAt(i + 1);
        if (d >= 0xdc00 && d <= 0xdfff) { c = 0x10000 + ((c - 0xd800) << 10) + (d - 0xdc00); i++; }
      }
      if (c >= 0xd800 && c <= 0xdfff) c = 0xfffd;
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    return Uint8Array.from(out);
  }

  /**
   * Cadena → bytes UTF-8 (TextEncoder si existe; si no, el codificador propio).
   * @param {string} s
   * @returns {Uint8Array}
   */
  function utf8(s) {
    return typeof TextEncoder === 'function' ? new TextEncoder().encode(s) : utf8Propio(s);
  }

  const K256 = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ]);

  /**
   * SHA-256 síncrono sobre bytes.
   * @param {Uint8Array|number[]} bytes
   * @returns {string} 64 caracteres hexadecimales en minúsculas
   */
  function sha256Bytes(bytes) {
    const len = bytes.length;
    const total = Math.ceil((len + 9) / 64) * 64;
    const buf = new Uint8Array(total);
    buf.set(bytes);
    buf[len] = 0x80;
    const bitsAlto = Math.floor(len / 0x20000000);
    const bitsBajo = (len % 0x20000000) * 8;
    buf[total - 8] = (bitsAlto >>> 24) & 255; buf[total - 7] = (bitsAlto >>> 16) & 255;
    buf[total - 6] = (bitsAlto >>> 8) & 255; buf[total - 5] = bitsAlto & 255;
    buf[total - 4] = (bitsBajo >>> 24) & 255; buf[total - 3] = (bitsBajo >>> 16) & 255;
    buf[total - 2] = (bitsBajo >>> 8) & 255; buf[total - 1] = bitsBajo & 255;

    const h = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
    const w = new Uint32Array(64);
    for (let off = 0; off < total; off += 64) {
      for (let t = 0; t < 16; t++) {
        const o = off + t * 4;
        w[t] = ((buf[o] << 24) | (buf[o + 1] << 16) | (buf[o + 2] << 8) | buf[o + 3]) >>> 0;
      }
      for (let t = 16; t < 64; t++) {
        const x = w[t - 15], y = w[t - 2];
        const s0 = ((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3);
        const s1 = ((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0;
      }
      let a = h[0], b = h[1], c = h[2], d = h[3], e = h[4], f = h[5], g = h[6], hh = h[7];
      for (let t = 0; t < 64; t++) {
        const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        const ch = (e & f) ^ (~e & g);
        const t1 = (hh + S1 + ch + K256[t] + w[t]) >>> 0;
        const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) >>> 0;
        hh = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      h[0] += a; h[1] += b; h[2] += c; h[3] += d; h[4] += e; h[5] += f; h[6] += g; h[7] += hh;
    }
    let hex = '';
    for (let i = 0; i < 8; i++) hex += ('00000000' + h[i].toString(16)).slice(-8);
    return hex;
  }

  /**
   * SHA-256 de un texto (UTF-8) o de bytes.
   * @param {string|Uint8Array|number[]} entrada
   * @returns {string} hexadecimal en minúsculas
   */
  function sha256(entrada) {
    return sha256Bytes(typeof entrada === 'string' ? utf8(entrada) : entrada);
  }

  const REGEX_CLAVE = /^[a-z0-9_]+$/;
  const REGEX_CONTROL = /[\u0000-\u001f]/;
  const REGEX_SUSTITUTO_SOLITARIO = /[\ud800-\udbff](?![\udc00-\udfff])|(?:^|[^\ud800-\udbff])[\udc00-\udfff]/;

  function canonCadena(s, opciones) {
    if (REGEX_CONTROL.test(s)) throw fallo('CANON_CONTROL', 'cadena con caracteres de control');
    if (REGEX_SUSTITUTO_SOLITARIO.test(s)) throw fallo('CANON_SUSTITUTO', 'cadena con sustituto solitario');
    if (!opciones.permitirNoNFC && s.normalize('NFC') !== s) throw fallo('CANON_NO_NFC', 'cadena no normalizada en NFC');
    return JSON.stringify(s);
  }

  function canonValor(v, opciones) {
    if (v === null) return 'null';
    switch (typeof v) {
      case 'boolean': return v ? 'true' : 'false';
      case 'number':
        if (!Number.isInteger(v) || !Number.isSafeInteger(v)) throw fallo('CANON_NO_ENTERO', 'solo se admiten enteros seguros');
        return String(v === 0 ? 0 : v); // evita «-0»
      case 'string': return canonCadena(v, opciones);
      case 'object': {
        if (Array.isArray(v)) return '[' + v.map(x => canonValor(x, opciones)).join(',') + ']';
        if (Object.prototype.toString.call(v) !== '[object Object]') throw fallo('CANON_TIPO', 'objeto no admitido');
        const claves = Object.keys(v).sort();
        return '{' + claves.map(k => {
          if (!REGEX_CLAVE.test(k)) throw fallo('CANON_CLAVE', 'clave fuera de [a-z0-9_]: ' + k);
          return JSON.stringify(k) + ':' + canonValor(v[k], opciones);
        }).join(',') + '}';
      }
      default: throw fallo('CANON_TIPO', 'tipo no admitido: ' + typeof v);
    }
  }

  /**
   * Serialización canónica (B20): claves ASCII [a-z0-9_] ordenadas recursivamente, sin espacios, solo enteros seguros,
   * cadenas NFC sin controles ni sustitutos solitarios, sin escapar los no ASCII. Lanza un Error con `code`:
   * CANON_NO_ENTERO, CANON_CLAVE, CANON_NO_NFC, CANON_CONTROL, CANON_SUSTITUTO o CANON_TIPO.
   * @param {*} valor valor JSON
   * @param {{permitirNoNFC?: boolean}} [opciones] `permitirNoNFC: true` usa el texto tal cual (regla 7: texto tecleado)
   * @returns {string}
   */
  function canon(valor, opciones) {
    return canonValor(valor, opciones || {});
  }

  /* ======================================================================
   * Cadena de registros (B21-B23)
   * ====================================================================== */

  const CEROS = new Array(65).join('0');

  /**
   * hash_contenido = SHA-256(canon(evento)).
   * @param {Object} evento
   * @param {Object} [opciones] se pasa a {@link canon}
   * @returns {string}
   */
  function hashContenido(evento, opciones) {
    return sha256(canon(evento, opciones));
  }

  /**
   * hash_bloque = SHA-256(canon({actor, fecha, hash_anterior, hash_contenido, indice})) (B21).
   * @param {{indice:number, fecha:string, actor:string, hash_contenido:string, hash_anterior:string}} registro
   * @param {Object} [opciones] se pasa a {@link canon}
   * @returns {string}
   */
  function hashBloque(registro, opciones) {
    return sha256(canon({
      actor: registro.actor,
      fecha: registro.fecha,
      hash_anterior: registro.hash_anterior,
      hash_contenido: registro.hash_contenido,
      indice: registro.indice
    }, opciones));
  }

  /**
   * Verifica una cadena en orden. Para cada registro, y en este orden: contenido_alterado, bloque_alterado, enlace_roto
   * (hash_anterior ≠ hash_bloque del registro previo presente, o 64 ceros si es el primero). Se detiene en el primer inválido.
   * El anclaje (B23) {indice, hash_bloque} coincide si existe el registro de ese índice y su hash_bloque es igual.
   * @param {Object[]} registros
   * @param {{indice:number, hash_bloque:string}} [anclaje]
   * @param {Object} [opciones] se pasa a {@link canon}
   * @returns {{valida_interna:boolean, primer_invalido:({indice:number, motivo:string}|null), anclaje_coincide:(boolean|null), veredicto:string}}
   *   `anclaje_coincide` es null si no se da anclaje. veredicto: integra | alterada | alteracion_solo_frente_al_anclaje
   */
  function verificarCadena(registros, anclaje, opciones) {
    let primero = null;
    let previo = null;
    for (const r of registros) {
      let motivo = null;
      if (hashContenido(r.evento, opciones) !== r.hash_contenido) motivo = 'contenido_alterado';
      else if (hashBloque(r, opciones) !== r.hash_bloque) motivo = 'bloque_alterado';
      else if (r.hash_anterior !== (previo ? previo.hash_bloque : CEROS)) motivo = 'enlace_roto';
      if (motivo) { primero = { indice: r.indice, motivo }; break; }
      previo = r;
    }
    let coincide = null;
    if (anclaje) {
      const r = registros.find(x => x.indice === anclaje.indice);
      coincide = !!r && r.hash_bloque === anclaje.hash_bloque;
    }
    const valida = primero === null;
    return {
      valida_interna: valida,
      primer_invalido: primero,
      anclaje_coincide: coincide,
      veredicto: !valida ? 'alterada' : coincide === false ? 'alteracion_solo_frente_al_anclaje' : 'integra'
    };
  }

  /**
   * Reencadenamiento (atacante D): recalcula hash_contenido, hash_anterior y hash_bloque de los registros cuyo índice ≥ `desde`
   * (por omisión, de todos), enlazando cada uno con el nuevo hash_bloque del previo. Devuelve una copia.
   * @param {Object[]} registros
   * @param {number} [desde] índice desde el cual se recalcula
   * @param {Object} [opciones] se pasa a {@link canon}
   * @returns {Object[]}
   */
  function reencadenar(registros, desde, opciones) {
    const out = [];
    registros.forEach(r => {
      const c = JSON.parse(JSON.stringify(r));
      if (desde === undefined || desde === null || r.indice >= desde) {
        c.hash_contenido = hashContenido(c.evento, opciones);
        c.hash_anterior = out.length ? out[out.length - 1].hash_bloque : CEROS;
        c.hash_bloque = hashBloque(c, opciones);
      }
      out.push(c);
    });
    return out;
  }

  /**
   * Construye una cadena completa desde cero a partir de {indice, fecha, actor, evento}.
   * @param {Object[]} entradas
   * @param {Object} [opciones]
   * @returns {Object[]}
   */
  function construirCadena(entradas, opciones) {
    return reencadenar(entradas.map(e => ({ indice: e.indice, fecha: e.fecha, actor: e.actor, evento: e.evento })), undefined, opciones);
  }

  /**
   * hash_lote = SHA-256(canon(lista de ids aceptados en orden de llegada)); lista vacía = «[]» (B25).
   * @param {string[]} ids
   * @returns {string}
   */
  function hashLote(ids) {
    return sha256(canon(Array.from(ids)));
  }

  /* ======================================================================
   * Adquisición: flujo y lote (§5, esquema-artefactos §1.6)
   * ====================================================================== */

  const COLUMNAS_ADQUISICION = ['id', 'ts_evento', 'ts_llegada', 'valor', 'fuente'];

  /**
   * Procesa eventos en orden de llegada.
   * Precedencia: inválido (valor nulo o fuera de rango) → duplicado (id ya visto entre los válidos; se conserva la primera llegada)
   * → tardío (la ventana k = ts_evento // ventana_s ya estaba cerrada: (k+1)·ventana_s + tolerancia_s ≤ ts_llegada) → aceptado.
   * En `flujo` los tardíos se reportan aparte y no entran; en `lote` se incorporan a su ventana (y a `aceptados`, en orden de llegada)
   * y además quedan listados en `tardios`.
   * @param {Array} eventos arreglos según `columnas` u objetos, en orden de llegada
   * @param {Object} [opciones] {modo: 'flujo'|'lote' (def. flujo), columnas, ventana_s (300), tolerancia_s (120), rango_valido ([0, 50]), fuente}
   * @returns {{modo:string, ventanas:Object, totales:Object, trazabilidad:Object[]}}
   *   ventanas[k] = {aceptados:[ids], duplicados:[ids], invalidos:[ids], tardios:[ids], n_*, promedio, hash_lote}; totales = recuentos
   */
  function procesarAdquisicion(eventos, opciones) {
    const o = opciones || {};
    const modo = o.modo || 'flujo';
    if (modo !== 'flujo' && modo !== 'lote') throw fallo('PARAMETRO_INVALIDO', 'modo debe ser flujo o lote');
    const vent = o.ventana_s === undefined ? 300 : o.ventana_s;
    const tol = o.tolerancia_s === undefined ? 120 : o.tolerancia_s;
    const rango = o.rango_valido || [0, 50];
    const filas = filasAObjetos(o.columnas || COLUMNAS_ADQUISICION, eventos);
    const vistos = new Set();
    const ventanas = {};
    const sumas = {};
    const tot = { aceptados: 0, duplicados: 0, invalidos: 0, tardios: 0 };
    const abrir = k => (ventanas[k] || (ventanas[k] = { aceptados: [], duplicados: [], invalidos: [], tardios: [], entrada: 0 }));
    for (const e of filas) {
      const k = Math.floor(e.ts_evento / vent);
      const w = abrir(k);
      w.entrada++;
      if (!esNumero(e.valor) || e.valor < rango[0] || e.valor > rango[1]) { w.invalidos.push(e.id); tot.invalidos++; continue; }
      if (vistos.has(e.id)) { w.duplicados.push(e.id); tot.duplicados++; continue; }
      vistos.add(e.id);
      const cerrada = (k + 1) * vent + tol <= e.ts_llegada;
      if (cerrada) {
        w.tardios.push(e.id); tot.tardios++;
        if (modo === 'flujo') continue;
      }
      w.aceptados.push(e.id);
      sumas[k] = (sumas[k] || 0) + e.valor;
    }
    const orden = Object.keys(ventanas).map(Number).sort((a, b) => a - b);
    const out = {};
    const trazabilidad = [];
    for (const k of orden) {
      const w = ventanas[k];
      const aceptados = w.aceptados.length;
      out[k] = {
        aceptados: w.aceptados, duplicados: w.duplicados, invalidos: w.invalidos, tardios: w.tardios,
        n_aceptados: aceptados, n_duplicados: w.duplicados.length, n_invalidos: w.invalidos.length, n_tardios: w.tardios.length,
        promedio: aceptados ? sumas[k] / aceptados : null,
        hash_lote: hashLote(w.aceptados)
      };
      trazabilidad.push({ fuente: o.fuente || 'flujo', ventana: k, n_entrada: w.entrada, n_aceptados: aceptados, hash_lote: out[k].hash_lote });
    }
    tot.aceptados = orden.reduce((s, k) => s + out[k].n_aceptados, 0);
    return { modo, ventanas: out, totales: tot, trazabilidad };
  }

  /* ======================================================================
   * API pública
   * ====================================================================== */

  const API = {
    version: '1.0.0',
    // utilidades
    filasAObjetos,
    // métricas
    matrizConfusion, metricasMatriz, metricas, errorEstandar, auc, predecirUmbral, comparacionApareada, evaluarExperimento,
    // anomalías
    cuantil, detectarZ, detectarIQR, aplicarReglas, metricasDeteccion, idsInestables, PARAMETROS_REGLAS,
    // monitoreo
    bordesDeciles, intervalo, proporciones, psi, ks, tasaNulos, lecturaVentana, evaluarVentana, UMBRALES_MONITOREO,
    // hash y cadena
    utf8, utf8Propio, sha256, sha256Bytes, canon, hashContenido, hashBloque, verificarCadena, reencadenar, construirCadena, hashLote, CEROS,
    // adquisición
    procesarAdquisicion
  };

  global.C05Engine = API;
  global.C05Governance = API;
})(typeof window !== 'undefined' ? window : globalThis);
