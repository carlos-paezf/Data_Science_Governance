/*
 * Clase 03 · motor de cálculo de calidad e integridad (sin DOM).
 * Datos sintéticos idénticos a tests/fixtures/c03/dataset.json (lo comprueba tests/unit/c03-motor.test.mjs).
 * Cada indicador se calcula con conteos; ningún porcentaje está escrito a mano.
 * Espejo de la referencia independiente tests/support/c03_reference.py.
 */
(function (global) {
  'use strict';

  const DATA = {
    "columnas_obligatorias": [
      "customerID",
      "gender",
      "Contract",
      "tenure",
      "MonthlyCharges",
      "TotalCharges",
      "email",
      "Churn"
    ],
    "columnas_opcionales": [
      "telefono"
    ],
    "lote": [
      {
        "customerID": "C01",
        "gender": "Female",
        "Contract": "Month-to-month",
        "tenure": "1",
        "MonthlyCharges": "29.85",
        "TotalCharges": "29.85",
        "email": "c01@correo.test",
        "telefono": "3001112201",
        "Churn": "No"
      },
      {
        "customerID": "C02",
        "gender": "Male",
        "Contract": "One year",
        "tenure": "34",
        "MonthlyCharges": "56.95",
        "TotalCharges": "1889.50",
        "email": "c02@correo.test",
        "telefono": null,
        "Churn": "No"
      },
      {
        "customerID": "C03",
        "gender": "Male",
        "Contract": "Month-to-month",
        "tenure": "2",
        "MonthlyCharges": "53.85",
        "TotalCharges": "108.15",
        "email": "",
        "telefono": "3001112203",
        "Churn": "Yes"
      },
      {
        "customerID": "C04",
        "gender": "Female",
        "Contract": "Two year",
        "tenure": "45",
        "MonthlyCharges": "42.30",
        "TotalCharges": "1840.75",
        "email": "c04@correo.test",
        "telefono": "3001112204",
        "Churn": "No"
      },
      {
        "customerID": "C05",
        "gender": "Female",
        "Contract": "Month-to-month",
        "tenure": "8",
        "MonthlyCharges": "70.70",
        "TotalCharges": null,
        "email": "c05@correo.test",
        "telefono": null,
        "Churn": "Yes"
      },
      {
        "customerID": "C06",
        "gender": "Female",
        "Contract": "One year",
        "tenure": "22",
        "MonthlyCharges": "89.10",
        "TotalCharges": "1949.40",
        "email": null,
        "telefono": "3001112206",
        "Churn": "No"
      },
      {
        "customerID": "C07",
        "gender": "Male",
        "Contract": "Two year",
        "tenure": null,
        "MonthlyCharges": "99.65",
        "TotalCharges": "820.50",
        "email": "c07@correo.test",
        "telefono": "3001112207",
        "Churn": "No"
      },
      {
        "customerID": "C08",
        "gender": null,
        "Contract": "Month-to-month",
        "tenure": "10",
        "MonthlyCharges": null,
        "TotalCharges": "301.90",
        "email": "c08@correo.test",
        "telefono": null,
        "Churn": "Yes"
      },
      {
        "customerID": "C09",
        "gender": "Male",
        "Contract": "Month-to-month",
        "tenure": "0",
        "MonthlyCharges": "20.25",
        "TotalCharges": "0.00",
        "email": "c09correo.test",
        "telefono": "3001112209",
        "Churn": "No"
      },
      {
        "customerID": "C10",
        "gender": "Male",
        "Contract": "Three year",
        "tenure": "12",
        "MonthlyCharges": "65.00",
        "TotalCharges": "780.00",
        "email": "c10@correo.test",
        "telefono": null,
        "Churn": "No"
      },
      {
        "customerID": "C11",
        "gender": "Female",
        "Contract": "One year",
        "tenure": "24",
        "MonthlyCharges": "80.00",
        "TotalCharges": "45.00",
        "email": "c11@correo.test",
        "telefono": "3001112211",
        "Churn": "Yes"
      },
      {
        "customerID": "C12",
        "gender": "Male",
        "Contract": "Month-to-month",
        "tenure": "3",
        "MonthlyCharges": "35.40",
        "TotalCharges": "1O5.20",
        "email": "c12@correo.test",
        "telefono": null,
        "Churn": "No"
      },
      {
        "customerID": "C07",
        "gender": "Male",
        "Contract": "Two year",
        "tenure": "15",
        "MonthlyCharges": "99.65",
        "TotalCharges": "820.50",
        "email": "c07@nuevo.test",
        "telefono": "3001112207",
        "Churn": "No"
      }
    ],
    "referencia": {
      "_descripcion": "Contratos firmados y verificados (fuente de referencia sintética para exactitud). Solo cubre parte de los clientes.",
      "registros": [
        {
          "customerID": "C01",
          "Contract": "Month-to-month",
          "MonthlyCharges": 29.85
        },
        {
          "customerID": "C02",
          "Contract": "One year",
          "MonthlyCharges": 56.95
        },
        {
          "customerID": "C03",
          "Contract": "Month-to-month",
          "MonthlyCharges": 53.85
        },
        {
          "customerID": "C04",
          "Contract": "Two year",
          "MonthlyCharges": 45.3
        },
        {
          "customerID": "C06",
          "Contract": "Two year",
          "MonthlyCharges": 89.1
        },
        {
          "customerID": "C09",
          "Contract": "Month-to-month",
          "MonthlyCharges": 20.25
        },
        {
          "customerID": "C10",
          "Contract": "Two year",
          "MonthlyCharges": 65
        },
        {
          "customerID": "C11",
          "Contract": "One year",
          "MonthlyCharges": 80
        }
      ]
    },
    "facturas": [
      {
        "factura": "F001",
        "customerID": "C01",
        "fecha": "2026-12-01",
        "monto": 29.85
      },
      {
        "factura": "F002",
        "customerID": "C02",
        "fecha": "2026-12-01",
        "monto": 59.95
      },
      {
        "factura": "F003",
        "customerID": "C03",
        "fecha": "2026-12-02",
        "monto": 53.85
      },
      {
        "factura": "F004",
        "customerID": "C05",
        "fecha": "2026-12-02",
        "monto": 70.7
      },
      {
        "factura": "F005",
        "customerID": "C09",
        "fecha": "2026-12-03",
        "monto": 20.25
      },
      {
        "factura": "F006",
        "customerID": "C11",
        "fecha": "2026-12-03",
        "monto": 80
      },
      {
        "factura": "F007",
        "customerID": "C99",
        "fecha": "2026-12-04",
        "monto": 35
      },
      {
        "factura": "F008",
        "customerID": null,
        "fecha": "2026-12-04",
        "monto": 41
      },
      {
        "factura": "F009",
        "customerID": "C10",
        "fecha": "2026-12-05",
        "monto": -12
      }
    ],
    "dominios": {
      "gender": [
        "Female",
        "Male"
      ],
      "Contract": [
        "Month-to-month",
        "One year",
        "Two year"
      ],
      "Churn": [
        "Yes",
        "No"
      ]
    },
    "umbrales_ilustrativos": {
      "_nota": "Umbrales didácticos de esta organización ficticia. No son exigencias institucionales ni normativas.",
      "completitud": {
        "minimo": 95,
        "criticidad": "alta"
      },
      "validez": {
        "minimo": 98,
        "criticidad": "media"
      },
      "consistencia": {
        "minimo": 95,
        "criticidad": "alta"
      },
      "exactitud": {
        "minimo": 95,
        "criticidad": "crítica"
      },
      "unicidad": {
        "minimo": 100,
        "criticidad": "crítica"
      },
      "integridad_referencial": {
        "minimo": 100,
        "criticidad": "crítica"
      }
    },
    "remediacion": {
      "_descripcion": "Plan de remediación de referencia. Corregir solo con evidencia de la referencia; aislar conserva el registro en cuarentena; ningún registro se borra sin evidencia.",
      "corregir": [
        {
          "customerID": "C04",
          "columna": "MonthlyCharges",
          "nuevo": "45.30",
          "evidencia": "contrato verificado"
        },
        {
          "customerID": "C06",
          "columna": "Contract",
          "nuevo": "Two year",
          "evidencia": "contrato verificado"
        },
        {
          "customerID": "C10",
          "columna": "Contract",
          "nuevo": "Two year",
          "evidencia": "contrato verificado"
        }
      ],
      "aislar": [
        {
          "customerID": "C12",
          "motivo": "TotalCharges no numérico; sin referencia para corregir"
        },
        {
          "customerID": "C07",
          "motivo": "clave duplicada con datos en conflicto (ambas filas)"
        }
      ],
      "investigar": [
        {
          "customerID": "C11",
          "motivo": "TotalCharges menor que MonthlyCharges con 24 meses de antigüedad"
        },
        {
          "customerID": "C09",
          "motivo": "correo sin @: solicitar corrección al origen"
        }
      ],
      "solicitar_al_origen": [
        {
          "customerID": "C03",
          "motivo": "correo vacío"
        },
        {
          "customerID": "C06",
          "motivo": "correo ausente"
        }
      ],
      "facturas": [
        {
          "factura": "F002",
          "accion": "investigar",
          "motivo": "monto distinto del cargo mensual del cliente"
        },
        {
          "factura": "F007",
          "accion": "aislar",
          "motivo": "cliente C99 inexistente (huérfana)"
        },
        {
          "factura": "F008",
          "accion": "rechazar",
          "motivo": "clave foránea obligatoria vacía"
        },
        {
          "factura": "F009",
          "accion": "investigar",
          "motivo": "monto negativo: posible nota crédito mal registrada"
        }
      ]
    },
    "monitoreo": {
      "_descripcion": "Lotes semanales sintéticos. Cada indicador se calcula con los conteos, no se declara.",
      "lotes": [
        {
          "lote": "S1",
          "fecha": "2026-11-02",
          "registros": 200,
          "email_presentes": 196,
          "fk_evaluadas": 180,
          "fk_validas": 180,
          "contract_validos": 199
        },
        {
          "lote": "S2",
          "fecha": "2026-11-09",
          "registros": 210,
          "email_presentes": 206,
          "fk_evaluadas": 190,
          "fk_validas": 190,
          "contract_validos": 209
        },
        {
          "lote": "S3",
          "fecha": "2026-11-16",
          "registros": 205,
          "email_presentes": 201,
          "fk_evaluadas": 185,
          "fk_validas": 184,
          "contract_validos": 204
        },
        {
          "lote": "S4",
          "fecha": "2026-11-23",
          "registros": 198,
          "email_presentes": 194,
          "fk_evaluadas": 178,
          "fk_validas": 178,
          "contract_validos": 197
        },
        {
          "lote": "S5",
          "fecha": "2026-11-30",
          "registros": 215,
          "email_presentes": 172,
          "fk_evaluadas": 195,
          "fk_validas": 195,
          "contract_validos": 214
        },
        {
          "lote": "S6",
          "fecha": "2026-12-07",
          "registros": 220,
          "email_presentes": 176,
          "fk_evaluadas": 200,
          "fk_validas": 199,
          "contract_validos": 219
        },
        {
          "lote": "S7",
          "fecha": "2026-12-14",
          "registros": 212,
          "email_presentes": 207,
          "fk_evaluadas": 192,
          "fk_validas": 192,
          "contract_validos": 211
        },
        {
          "lote": "S8",
          "fecha": "2026-12-21",
          "registros": 208,
          "email_presentes": 204,
          "fk_evaluadas": 188,
          "fk_validas": 188,
          "contract_validos": 207
        }
      ],
      "umbrales": {
        "completitud_email": 95,
        "integridad_referencial": 99,
        "validez_contract": 98
      },
      "evento": {
        "fecha": "2026-11-27",
        "descripcion": "Despliegue de la versión 2 del formulario web de registro"
      },
      "hipotesis": "La caída de completitud del correo coincide con el despliegue del formulario v2; la coincidencia temporal por sí sola no prueba la causa.",
      "causa_confirmada": "El Data Steward revisó la configuración del formulario v2: el campo correo quedó marcado como opcional. Evidencia: configuración versionada y registros de prueba.",
      "accion": "Restaurar la obligatoriedad del correo (equipo del formulario) y solicitar el dato faltante a los clientes de S5 y S6.",
      "responsables": {
        "data_owner": "Gerencia comercial (aprueba umbral y prioridad)",
        "data_steward": "Analista de datos de clientes (investiga, documenta y coordina la corrección)",
        "data_custodian": "Equipo de plataforma (aplica el cambio técnico)"
      }
    }
  };

  const INT_RE = /^\d+$/;
  const NUM_RE = /^[+-]?(\d+\.?\d*|\.\d+)$/;
  const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  const ID_RE = /^C\d{2}$/;

  const missing = v => v === null || v === undefined || (typeof v === 'string' && v.trim() === '');
  const num = v => (typeof v === 'string' && NUM_RE.test(v.trim()) ? Number(v) : null);
  /** Porcentaje con un decimal y redondeo «mitad hacia arriba» sobre la fracción exacta; null si el denominador es 0. */
  function pct(a, b) {
    if (!b) return null;
    const scaled = (1000 * a) / b; // décimas de punto porcentual
    return Math.round(scaled + 1e-9) / 10;
  }
  const r2 = n => Math.round(n * 100) / 100;

  function valid(col, value, dom) {
    const v = String(value).trim();
    if (dom[col]) return dom[col].includes(v);
    switch (col) {
      case 'customerID': return ID_RE.test(v);
      case 'tenure': return INT_RE.test(v);
      case 'MonthlyCharges': { const n = num(v); return n !== null && n > 0; }
      case 'TotalCharges': { const n = num(v); return n !== null && n >= 0; }
      case 'email': return EMAIL_RE.test(v);
      default: throw new Error(`Columna sin regla: ${col}`);
    }
  }

  /** Etiqueta legible de cada fila: el id, con sufijo si la clave ya apareció (C07, C07·2). */
  function labels(rows) {
    const seen = {};
    return rows.map(r => {
      const id = r.customerID;
      seen[id] = (seen[id] || 0) + 1;
      return seen[id] === 1 ? id : `${id}·${seen[id]}`;
    });
  }

  function evaluate(rows, data = DATA) {
    const mand = data.columnas_obligatorias;
    const dom = data.dominios;
    const ref = Object.fromEntries(data.referencia.registros.map(r => [r.customerID, r]));
    const ids = labels(rows);

    const faltantes = [];
    rows.forEach((r, i) => mand.forEach(c => { if (missing(r[c])) faltantes.push([ids[i], c]); }));
    const celdas = rows.length * mand.length;
    const presentes = celdas - faltantes.length;
    const porColumna = Object.fromEntries(mand.map(c => {
      const p = rows.filter(r => !missing(r[c])).length;
      return [c, { presentes: p, registros: rows.length, indicador: pct(p, rows.length) }];
    }));
    const completos = rows.filter(r => mand.every(c => !missing(r[c]))).length;

    const invalidas = [];
    rows.forEach((r, i) => mand.forEach(c => { if (!missing(r[c]) && !valid(c, r[c], dom)) invalidas.push([ids[i], c, r[c]]); }));

    const consEval = [], consFail = [], consNe = [];
    rows.forEach((r, i) => {
      const t = r.tenure, m = r.MonthlyCharges, tot = r.TotalCharges;
      const ok = [t, m, tot].every(x => !missing(x)) && valid('tenure', t, dom) && valid('MonthlyCharges', m, dom) && valid('TotalCharges', tot, dom);
      if (!ok) { consNe.push(ids[i]); return; }
      consEval.push(ids[i]);
      const tn = Number(t), mn = num(m), totn = num(tot);
      const conforme = tn === 0 ? totn === 0 : totn >= mn;
      if (!conforme) consFail.push(ids[i]);
    });

    const ok = [], fail = [], sinVerificar = [], detalle = [];
    const porAtributo = { Contract: [0, 0], MonthlyCharges: [0, 0] };
    rows.forEach((r, i) => {
      const rr = ref[r.customerID];
      if (!rr) { sinVerificar.push(ids[i]); return; }
      const diffs = [];
      const cOk = String(r.Contract ?? '').trim() === rr.Contract;
      const mVal = missing(r.MonthlyCharges) ? null : num(r.MonthlyCharges);
      const mOk = mVal !== null && r2(mVal) === r2(rr.MonthlyCharges);
      porAtributo.Contract[0] += 1; porAtributo.Contract[1] += cOk ? 1 : 0;
      porAtributo.MonthlyCharges[0] += 1; porAtributo.MonthlyCharges[1] += mOk ? 1 : 0;
      if (!cOk) diffs.push({ columna: 'Contract', lote: r.Contract, referencia: rr.Contract });
      if (!mOk) diffs.push({ columna: 'MonthlyCharges', lote: r.MonthlyCharges, referencia: rr.MonthlyCharges.toFixed(2) });
      (diffs.length ? fail : ok).push(ids[i]);
      if (diffs.length) detalle.push({ id: ids[i], diferencias: diffs });
    });

    const claves = rows.map(r => r.customerID);
    const distintas = new Set(claves).size;
    const conflicto = ids.filter((_, i) => claves.filter(c => c === claves[i]).length > 1);
    const tel = rows.filter(r => !missing(r.telefono)).length;

    return {
      registros: rows.length,
      completitud: { celdas, presentes, faltantes, indicador: pct(presentes, celdas), por_columna: porColumna,
        registros_completos: completos, indicador_registros: pct(completos, rows.length) },
      validez: { evaluadas: presentes, conformes: presentes - invalidas.length, no_evaluables: faltantes.length,
        invalidas, indicador: pct(presentes - invalidas.length, presentes) },
      consistencia: { regla: 'tenure = 0 -> TotalCharges = 0; tenure >= 1 -> TotalCharges >= MonthlyCharges',
        evaluados: consEval.length, conformes: consEval.length - consFail.length, no_conformes: consFail,
        no_evaluables: consNe, indicador: pct(consEval.length - consFail.length, consEval.length) },
      exactitud: { verificables: ok.length + fail.length, confirmados: ok, discrepancias: fail, sin_verificar: sinVerificar,
        detalle, indicador: pct(ok.length, ok.length + fail.length), cobertura: pct(ok.length + fail.length, rows.length),
        por_atributo: Object.fromEntries(Object.entries(porAtributo).map(([k, v]) => [k, { verificables: v[0], coinciden: v[1], indicador: pct(v[1], v[0]) }])) },
      unicidad: { registros: rows.length, claves_distintas: distintas, indicador: pct(distintas, rows.length), filas_en_conflicto: conflicto },
      opcional_telefono: { presentes: tel, indicador: pct(tel, rows.length) }
    };
  }

  /** Aplica el plan de remediación: corrige con evidencia y aísla en cuarentena (nada se borra). */
  function remediate(data = DATA) {
    const rows = data.lote.map(r => ({ ...r }));
    for (const fix of data.remediacion.corregir) {
      const hits = rows.filter(r => r.customerID === fix.customerID);
      if (hits.length !== 1) throw new Error(`Corrección ambigua: ${fix.customerID}`);
      hits[0][fix.columna] = fix.nuevo;
    }
    const aislar = new Set(data.remediacion.aislar.map(a => a.customerID));
    return { limpio: rows.filter(r => !aislar.has(r.customerID)), cuarentena: rows.filter(r => aislar.has(r.customerID)) };
  }

  function integrity(data = DATA) {
    const clientes = new Set(data.lote.map(r => r.customerID));
    const mensual = {};
    data.lote.forEach(r => { const m = missing(r.MonthlyCharges) ? null : num(r.MonthlyCharges); if (m !== null && !(r.customerID in mensual)) mensual[r.customerID] = m; });
    const fac = data.facturas;
    const evaluadas = fac.filter(f => f.customerID !== null);
    const huerfanas = evaluadas.filter(f => !clientes.has(f.customerID)).map(f => f.factura);
    const claves = data.lote.map(r => r.customerID);
    const pk = fac.map(f => f.factura);
    return {
      facturas: fac.length,
      pk_facturas_unica: new Set(pk).size === pk.length,
      pk_clientes: { registros: claves.length, distintas: new Set(claves).size, duplicadas: [...new Set(claves.filter(c => claves.filter(x => x === c).length > 1))].sort() },
      fk_nula: fac.filter(f => f.customerID === null).map(f => f.factura),
      fk_evaluadas: evaluadas.length,
      fk_validas: evaluadas.length - huerfanas.length,
      huerfanas,
      integridad_referencial: pct(evaluadas.length - huerfanas.length, evaluadas.length),
      dominio_monto_positivo: fac.filter(f => !(f.monto > 0)).map(f => f.factura),
      regla_negocio_monto_igual_cargo: evaluadas.filter(f => f.customerID in mensual && f.monto > 0 && r2(f.monto) !== r2(mensual[f.customerID])).map(f => f.factura)
    };
  }

  function monitoring(data = DATA) {
    const u = data.monitoreo.umbrales;
    const lotes = data.monitoreo.lotes.map(l => {
      const exact = {
        completitud_email: [l.email_presentes, l.registros],
        integridad_referencial: [l.fk_validas, l.fk_evaluadas],
        validez_contract: [l.contract_validos, l.registros]
      };
      // Comparación exacta con enteros: a/b < umbral/100  ⇔  100·a < umbral·b (umbral con hasta un decimal).
      const breaches = Object.keys(u).filter(k => 1000 * exact[k][0] < Math.round(u[k] * 10) * exact[k][1]);
      return { lote: l.lote, fecha: l.fecha, completitud_email: pct(...exact.completitud_email),
        integridad_referencial: pct(...exact.integridad_referencial), validez_contract: pct(...exact.validez_contract), incumple: breaches };
    });
    return { lotes, lotes_con_incumplimiento: lotes.filter(x => x.incumple.length).map(x => x.lote) };
  }

  /**
   * Quality Gate de una regla: compara conformes/evaluados con el umbral (en %), con comparación exacta por enteros.
   * Devuelve estado PASS, FAIL, SIN_DATOS (denominador 0) o REGLA_INVALIDA.
   */
  function gate({ evaluados, conformes, umbral }) {
    const isInt = n => Number.isInteger(n) && n >= 0;
    if (!isInt(evaluados) || !isInt(conformes) || conformes > evaluados) return { estado: 'REGLA_INVALIDA', motivo: 'Conteos no válidos: los conformes deben ser enteros entre 0 y los evaluados.' };
    if (typeof umbral !== 'number' || !Number.isFinite(umbral) || umbral < 0 || umbral > 100) return { estado: 'REGLA_INVALIDA', motivo: 'El umbral debe estar entre 0 y 100 %.' };
    if (evaluados === 0) return { estado: 'SIN_DATOS', indicador: null, motivo: 'No hay registros evaluables: el indicador no se puede calcular (0/0).' };
    const indicador = pct(conformes, evaluados);
    const pasa = 1000 * conformes >= Math.round(umbral * 10) * evaluados;
    return { estado: pasa ? 'PASS' : 'FAIL', indicador, igualAlUmbral: 1000 * conformes === Math.round(umbral * 10) * evaluados };
  }

  /**
   * Decisión de un lote con varias reglas: falla si alguna regla crítica falla o no puede evaluarse,
   * aunque el promedio simple de los indicadores supere el umbral promedio.
   */
  function gateBatch(rules) {
    const results = rules.map(r => ({ ...r, ...gate(r) }));
    const calculables = results.filter(r => r.indicador !== null && r.indicador !== undefined);
    const promedio = calculables.length ? Math.round((calculables.reduce((s, r) => s + r.indicador, 0) / calculables.length) * 10) / 10 : null;
    const criticas = results.filter(r => r.criticidad === 'crítica' && r.estado !== 'PASS');
    const invalidas = results.filter(r => r.estado === 'REGLA_INVALIDA');
    const algunaFalla = results.some(r => r.estado !== 'PASS');
    const estado = invalidas.length ? 'REGLA_INVALIDA' : criticas.length ? 'FAIL_CRITICA' : algunaFalla ? 'FAIL' : 'PASS';
    return { estado, promedio, criticas: criticas.map(r => r.id), resultados: results };
  }

  global.C03Quality = { DATA, missing, num, pct, valid, labels, evaluate, remediate, integrity, monitoring, gate, gateBatch };
})(typeof window !== 'undefined' ? window : globalThis);
