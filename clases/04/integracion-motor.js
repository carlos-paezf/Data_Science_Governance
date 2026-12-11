/*
 * Clase 04 · motor de cálculo de las simulaciones (sin DOM, sin dependencias, funciones puras).
 * Implementa docs/fases/03c/especificacion-calculos.md sobre la forma de tests/fixtures/c04/dataset.json.
 * Ninguna función muta sus entradas: las que reorganizan datos trabajan sobre clones.
 * Los generadores de código devuelven texto plano; nada se ejecuta.
 */
(function (global) {
  'use strict';

  /* ---------- Utilidades ---------- */

  const clone = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
  const esNulo = v => v === null || v === undefined;

  function fallo(code, mensaje) {
    const e = new Error(mensaje || code);
    e.code = code;
    return e;
  }

  /**
   * Redondeo half-up (mitad hacia arriba en magnitud) sobre la representación decimal más corta del número.
   * Evita el sesgo binario de Math.round(x * 10^d) y de toFixed (1.005 -> 1.01, 2.675 -> 2.68, 0.285 -> 0.29).
   * Se trabaja con los dígitos de String(x) y BigInt; no hay aritmética de coma flotante en el desempate.
   * Negativos: mitad alejándose de cero (simétrico). null/undefined/no finitos se devuelven sin cambios.
   */
  function redondear(x, decimales) {
    const d = decimales === undefined ? 0 : decimales;
    if (typeof x !== 'number' || !isFinite(x)) return x;
    if (x === 0) return 0;
    const neg = x < 0;
    const m = /^(\d+)(?:\.(\d+))?(?:e([+-]\d+))?$/.exec(String(Math.abs(x)));
    const ent = m[1];
    const frac = m[2] || '';
    const exp = m[3] ? parseInt(m[3], 10) : 0;
    const digitos = ent + frac;
    const mantener = ent.length + exp + d; // dígitos que se conservan desde el inicio de `digitos`
    if (mantener >= digitos.length) return x;
    let n;
    if (mantener < 0) n = 0n;
    else {
      n = BigInt(digitos.slice(0, mantener) || '0');
      if (digitos.charCodeAt(mantener) >= 53) n += 1n; // '5' o más
    }
    const r = Number(n.toString() + 'e-' + d);
    return neg ? -r : r;
  }

  /** Porcentaje a un decimal (half-up); denominador 0 produce null. */
  function pct(parte, total) {
    return total === 0 ? null : redondear((100 * parte) / total, 1);
  }

  const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0); // orden por unidades de código, no por configuración regional

  /* ---------- 1. JOIN ---------- */

  const TIPOS_JOIN = ['inner', 'left', 'right', 'full', 'cross'];

  function tieneValor(tabla) {
    return tabla.filas.some(f => Object.prototype.hasOwnProperty.call(f, 'valor'));
  }

  function claveDe(fila, clave) {
    const v = fila[clave];
    return esNulo(v) ? null : String(v);
  }

  function coincide(ki, kj, semantica) {
    if (ki === null || kj === null) return semantica === 'pandas' && ki === null && kj === null;
    return ki === kj;
  }

  /**
   * join(escenario, tipo, semantica = 'sql')
   * -> { tipo, semantica, pares:[[i|null, j|null]...], filas, coincidentes, izq_sin_coincidencia, der_sin_coincidencia,
   *      filas_izq, filas_der, suma_antes, suma_despues }
   * izq_sin_coincidencia / der_sin_coincidencia se calculan sobre los pares con ambos lados presentes:
   * son las filas de cada lado que no quedaron emparejadas, aparezcan o no en el resultado del tipo elegido.
   */
  function join(escenario, tipo, semantica) {
    const sem = semantica === undefined ? 'sql' : semantica;
    if (TIPOS_JOIN.indexOf(tipo) < 0) throw fallo('TIPO_INVALIDO', 'Tipo de JOIN no válido: ' + tipo);
    if (sem !== 'sql' && sem !== 'pandas') throw fallo('SEMANTICA_INVALIDA', 'Semántica de nulos no válida: ' + sem);
    const L = escenario.izquierda;
    const R = escenario.derecha;
    const nI = L.filas.length;
    const nD = R.filas.length;
    const kI = L.filas.map(f => claveDe(f, L.clave));
    const kD = R.filas.map(f => claveDe(f, R.clave));
    const pares = [];
    const derUsada = new Array(nD).fill(false);

    if (tipo === 'cross') {
      for (let i = 0; i < nI; i++) for (let j = 0; j < nD; j++) pares.push([i, j]);
    } else if (tipo === 'right') {
      for (let j = 0; j < nD; j++) {
        let hubo = false;
        for (let i = 0; i < nI; i++) if (coincide(kI[i], kD[j], sem)) { pares.push([i, j]); hubo = true; }
        if (!hubo) pares.push([null, j]);
      }
    } else {
      for (let i = 0; i < nI; i++) {
        let hubo = false;
        for (let j = 0; j < nD; j++) {
          if (coincide(kI[i], kD[j], sem)) { pares.push([i, j]); derUsada[j] = true; hubo = true; }
        }
        if (!hubo && (tipo === 'left' || tipo === 'full')) pares.push([i, null]);
      }
      if (tipo === 'full') for (let j = 0; j < nD; j++) if (!derUsada[j]) pares.push([null, j]);
    }

    const izqEmp = new Set();
    const derEmp = new Set();
    let coincidentes = 0;
    for (const [i, j] of pares) {
      if (i !== null && j !== null) { coincidentes++; izqEmp.add(i); derEmp.add(j); }
    }

    let suma_antes = null;
    let suma_despues = null;
    const lado = tieneValor(L) ? 'izq' : tieneValor(R) ? 'der' : null;
    if (lado) {
      const tabla = lado === 'izq' ? L : R;
      const pos = lado === 'izq' ? 0 : 1;
      const v = idx => { const x = tabla.filas[idx].valor; return typeof x === 'number' ? x : 0; };
      suma_antes = tabla.filas.reduce((s, _f, idx) => s + v(idx), 0);
      suma_despues = pares.reduce((s, p) => (p[pos] === null ? s : s + v(p[pos])), 0);
    }

    return {
      tipo, semantica: sem, pares, filas: pares.length, coincidentes,
      izq_sin_coincidencia: nI - izqEmp.size, der_sin_coincidencia: nD - derEmp.size,
      filas_izq: nI, filas_der: nD, suma_antes, suma_despues
    };
  }

  /** Cardinalidad observada sobre las claves no nulas presentes en ambos lados: '1:1' | '1:N' | 'N:1' | 'N:M' | 'sin coincidencias'. */
  function cardinalidad(escenario) {
    const L = escenario.izquierda;
    const R = escenario.derecha;
    const cuenta = (t) => {
      const m = new Map();
      for (const f of t.filas) { const k = claveDe(f, t.clave); if (k !== null) m.set(k, (m.get(k) || 0) + 1); }
      return m;
    };
    const cI = cuenta(L);
    const cD = cuenta(R);
    let mI = 0;
    let mD = 0;
    for (const [k, n] of cI) if (cD.has(k)) { mI = Math.max(mI, n); mD = Math.max(mD, cD.get(k)); }
    if (mI === 0) return 'sin coincidencias';
    return (mI === 1 ? '1' : 'N') + ':' + (mD === 1 ? '1' : mD > 1 && mI === 1 ? 'N' : 'M');
  }

  /**
   * filasResultado(escenario, pares) -> { columnas:[{nombre, lado:'izq'|'der', origen}], filas:[[valores...]] }
   * Si una columna existe en ambos lados, se prefija con `izq_` / `der_`. Un lado ausente aporta null.
   */
  function filasResultado(escenario, pares) {
    const L = escenario.izquierda;
    const R = escenario.derecha;
    const colsDe = t => {
      const orden = [];
      for (const f of t.filas) for (const k of Object.keys(f)) if (orden.indexOf(k) < 0) orden.push(k);
      return orden;
    };
    const cI = colsDe(L);
    const cD = colsDe(R);
    const choque = new Set(cI.filter(c => cD.indexOf(c) >= 0));
    const columnas = cI.map(c => ({ nombre: choque.has(c) ? 'izq_' + c : c, lado: 'izq', origen: c }))
      .concat(cD.map(c => ({ nombre: choque.has(c) ? 'der_' + c : c, lado: 'der', origen: c })));
    const filas = pares.map(([i, j]) => columnas.map(c => {
      const idx = c.lado === 'izq' ? i : j;
      if (idx === null) return null;
      const v = (c.lado === 'izq' ? L : R).filas[idx][c.origen];
      return v === undefined ? null : v;
    }));
    return { columnas, filas };
  }

  /* ---------- 2. Integración (10 pasos) ---------- */

  const normCorreo = s => (esNulo(s) ? null : String(s).trim().toLowerCase());
  const mapId = n => (esNulo(n) ? null : 'C' + String(n).padStart(2, '0'));

  function tipoObservado(valores) {
    const noNulos = valores.filter(v => !esNulo(v) && v !== '');
    if (!noNulos.length) return 'nulo';
    if (noNulos.every(v => typeof v === 'number' && Number.isInteger(v))) return 'entero';
    return 'texto';
  }

  function inspeccionar(filas) {
    const cols = [];
    for (const f of filas) for (const k of Object.keys(f)) if (cols.indexOf(k) < 0) cols.push(k);
    const res = {};
    for (const c of cols) {
      const vals = filas.map(f => (f[c] === undefined ? null : f[c]));
      res[c] = { tipo: tipoObservado(vals), nulos: vals.filter(v => esNulo(v) || v === '').length };
    }
    return res;
  }

  /** Cálculo común de los pasos 4-8; trabaja sobre un clon. */
  function preparar(datasetEntrada) {
    const ds = clone(datasetEntrada);
    const F = ds.fuentes;
    const mapeoTipo = ds.mapeo.tipo_erp;

    // Paso 6 (CRM): consolidación por customer_id; se conserva el nombre más largo (primer registro si hay empate).
    const canonico = new Map();
    const descartados = [];
    for (const r of F.crm_clientes) {
      const previo = canonico.get(r.customer_id);
      if (!previo) { canonico.set(r.customer_id, r); continue; }
      if (String(r.nombre).length > String(previo.nombre).length) { descartados.push(previo); canonico.set(r.customer_id, r); }
      else descartados.push(r);
    }
    const crm = Array.from(canonico.values()).sort((a, b) => cmp(a.customer_id, b.customer_id));
    const crmPorId = new Map(crm.map(c => [c.customer_id, c]));
    const crmPorCorreo = new Map(crm.map(c => [normCorreo(c.email), c]));
    const duplicados = [];
    for (const id of Array.from(new Set(descartados.map(d => d.customer_id)))) {
      const dd = descartados.filter(d => d.customer_id === id);
      duplicados.push({ customer_id: id, filas: dd.length + 1, canonico: canonico.get(id), descartados: dd });
    }

    // Pasos 4-5: mapeo y homogeneización de facturas.
    const facturas = F.erp_facturas.map(f => ({
      factura: f.factura,
      id_cliente: f.id_cliente,
      customer_id: mapId(f.id_cliente),
      periodo: f.periodo,
      valor: f.valor === '' || esNulo(f.valor) ? null : Number(f.valor),
      plan_cod: f.plan_cod,
      tipo: f.tipo,
      segmento_erp: mapeoTipo[f.tipo] === undefined ? null : mapeoTipo[f.tipo]
    }));

    // Paso 6 (ERP): rechazadas (id nulo), pendientes (cliente inexistente en CRM), válidas.
    const rechazados = [];
    const pendientes = [];
    const validas = [];
    const estadoFacturas = [];
    for (const f of facturas) {
      if (f.customer_id === null) {
        rechazados.push({ fuente: 'erp_facturas', registro: f.factura, motivo: 'id_cliente nulo' });
        estadoFacturas.push({ factura: f.factura, customer_id: null, estado: 'rechazada', motivo: 'id_cliente nulo' });
      } else if (!crmPorId.has(f.customer_id)) {
        pendientes.push({ fuente: 'erp_facturas', registro: f.factura, motivo: 'cliente inexistente en CRM', detalle: f.customer_id });
        estadoFacturas.push({ factura: f.factura, customer_id: f.customer_id, estado: 'pendiente', motivo: 'cliente inexistente en CRM' });
      } else {
        validas.push(f);
        estadoFacturas.push({ factura: f.factura, customer_id: f.customer_id, estado: 'valida', motivo: null });
      }
    }

    // Paso 6 (soporte): vínculo por correo normalizado.
    const tickets = F.soporte_tickets.map(t => ({
      ticket: t.ticket, correo: normCorreo(t.correo), cliente_ref: esNulo(t.cliente_ref) ? null : t.cliente_ref,
      fecha: t.fecha, categoria: t.categoria, minutos: t.minutos
    }));
    const asignados = [];
    const ticketsPendientes = [];
    const estadoTickets = [];
    for (const t of tickets) {
      const porCorreo = crmPorCorreo.get(t.correo);
      const porId = porCorreo ? porCorreo.customer_id : null;
      const reg = (estado, motivo, id) => estadoTickets.push({ ticket: t.ticket, correo: t.correo, cliente_ref: t.cliente_ref, cliente_por_correo: porId, customer_id: id, estado, motivo });
      const pend = (motivo, detalle) => { ticketsPendientes.push({ fuente: 'soporte_tickets', registro: t.ticket, motivo, detalle }); reg('pendiente', motivo, null); };
      if (porCorreo) {
        if (t.cliente_ref !== null && t.cliente_ref !== porId) pend('conflicto de identidad', 'cliente_ref ' + t.cliente_ref + ' difiere del cliente por correo ' + porId);
        else { asignados.push(Object.assign({}, t, { customer_id: porId })); reg('asignado', null, porId); }
      } else if (t.cliente_ref !== null && crmPorId.has(t.cliente_ref)) {
        pend('conflicto de identidad', 'el correo no corresponde a ningún cliente pero cliente_ref ' + t.cliente_ref + ' existe en CRM');
      } else pend('sin coincidencia', null);
    }

    // Paso 7: conflictos de segmento (CRM manda).
    const conflictos = [];
    const vistos = new Set();
    for (const f of validas) {
      const crmSeg = crmPorId.get(f.customer_id).segmento;
      const clave = f.customer_id + '|' + f.segmento_erp;
      if (f.segmento_erp !== crmSeg && !vistos.has(clave)) {
        vistos.add(clave);
        conflictos.push({
          cliente: f.customer_id, valor_crm: crmSeg, valor_erp: f.segmento_erp, decision: 'se conserva CRM',
          facturas: validas.filter(g => g.customer_id === f.customer_id && g.segmento_erp === f.segmento_erp).map(g => g.factura)
        });
      }
    }

    // Paso 8: agregar cada fuente al grano cliente y unir con left desde el CRM consolidado.
    const tablaFinal = crm.map(c => {
      const fs = validas.filter(f => f.customer_id === c.customer_id);
      const ts = asignados.filter(t => t.customer_id === c.customer_id);
      return {
        customer_id: c.customer_id, nombre: c.nombre, email: c.email, ciudad: c.ciudad, segmento: c.segmento, fecha_alta: c.fecha_alta,
        n_facturas: fs.length,
        valor_total: fs.reduce((s, f) => s + (f.valor === null ? 0 : f.valor), 0),
        facturas_sin_valor: fs.filter(f => f.valor === null).length,
        n_tickets: ts.length,
        minutos_total: ts.reduce((s, t) => s + (typeof t.minutos === 'number' ? t.minutos : 0), 0)
      };
    });

    return { ds, crm, crmPorId, duplicados, descartados, estadoFacturas, estadoTickets, facturas, validas, rechazados, pendientes, tickets, asignados, ticketsPendientes, conflictos, tablaFinal, canonico };
  }

  /**
   * integracion(dataset) -> { pasos:[10 x {id, titulo, cifras, tablas}], tablaFinal, evidencias, rechazados, pendientes, conflictos }
   * `pendientes` incluye facturas y tickets (campo `fuente`). No muta la entrada.
   */
  function integracion(dataset) {
    const p = preparar(dataset);
    const F = p.ds.fuentes;
    const fuentes = ['crm_clientes', 'erp_facturas', 'soporte_tickets', 'planes', 'promociones'];
    const pendientes = p.pendientes.concat(p.ticketsPendientes);
    const T = p.tablaFinal;
    const suma = (arr, k) => arr.reduce((s, r) => s + r[k], 0);
    const sumaValida = p.validas.reduce((s, f) => s + (f.valor === null ? 0 : f.valor), 0);

    // Orden: CRM (consolidaciones), ERP en el orden de las facturas, soporte en el orden de los tickets, conflictos de segmento.
    const evidencias = [];
    for (const d of p.duplicados) {
      evidencias.push({ fuente: 'crm_clientes', registro: d.customer_id, decision: 'consolidado', motivo: 'clave duplicada; se conserva el nombre más largo: ' + d.canonico.nombre });
    }
    for (const f of p.estadoFacturas) {
      if (f.estado !== 'valida') evidencias.push({ fuente: 'erp_facturas', registro: f.factura, decision: f.estado === 'rechazada' ? 'rechazado' : 'pendiente', motivo: f.motivo });
    }
    for (const t of p.estadoTickets) {
      if (t.estado === 'pendiente') evidencias.push({ fuente: 'soporte_tickets', registro: t.ticket, decision: 'pendiente', motivo: t.motivo });
    }
    for (const c of p.conflictos) {
      evidencias.push({ fuente: 'crm_clientes', registro: c.cliente, decision: 'conflicto', motivo: 'segmento CRM ' + c.valor_crm + ' vs ERP ' + c.valor_erp + '; se conserva CRM' });
    }

    const pasos = [
      {
        id: 'cargar', titulo: '1. Cargar las fuentes',
        cifras: Object.fromEntries(fuentes.map(f => [f, { filas: F[f].length, columnas: Object.keys(F[f][0]).length }])),
        tablas: {}
      },
      {
        id: 'inspeccionar', titulo: '2. Inspeccionar tipos y nulos',
        cifras: Object.fromEntries(fuentes.map(f => [f, inspeccionar(F[f])])),
        tablas: {}
      },
      {
        id: 'granularidad', titulo: '3. Identificar la granularidad',
        cifras: { crm_clientes: 'cliente', erp_facturas: 'factura (cliente × periodo)', soporte_tickets: 'ticket', planes: 'plan', promociones: 'promoción' },
        tablas: {}
      },
      {
        id: 'mapear', titulo: '4. Mapear columnas y códigos',
        cifras: { facturas_mapeadas: p.facturas.length, tickets_mapeados: p.tickets.length },
        tablas: {
          erp_facturas: p.facturas.map(f => ({ factura: f.factura, customer_id: f.customer_id, tipo: f.tipo, segmento_erp: f.segmento_erp })),
          soporte_tickets: p.tickets.map(t => ({ ticket: t.ticket, correo: t.correo, cliente_ref: t.cliente_ref }))
        }
      },
      {
        id: 'homogeneizar', titulo: '5. Homogeneizar tipos',
        cifras: { valores_numericos: p.facturas.filter(f => f.valor !== null).length, valores_faltantes: p.facturas.filter(f => f.valor === null).length },
        tablas: { erp_facturas: p.facturas.map(f => ({ factura: f.factura, valor: f.valor })) }
      },
      {
        id: 'validar-claves', titulo: '6. Validar claves',
        cifras: {
          crm_filas_antes: F.crm_clientes.length, crm_consolidados: p.crm.length, crm_duplicados_descartados: p.descartados.length,
          facturas_validas: p.validas.length, facturas_rechazadas: p.rechazados.length, facturas_pendientes: p.pendientes.length,
          tickets_asignados: p.asignados.length, tickets_pendientes: p.ticketsPendientes.length
        },
        tablas: { crm_consolidado: p.crm, duplicados: p.duplicados, facturas: p.estadoFacturas, tickets: p.estadoTickets, rechazados: p.rechazados, pendientes }
      },
      {
        id: 'resolver-conflictos', titulo: '7. Resolver conflictos',
        cifras: { conflictos: p.conflictos.length },
        tablas: { conflictos: p.conflictos }
      },
      {
        id: 'integrar', titulo: '8. Integrar al grano cliente',
        cifras: { clientes: T.length, facturas_integradas: suma(T, 'n_facturas'), tickets_integrados: suma(T, 'n_tickets') },
        tablas: { integrado: T }
      },
      {
        id: 'validar-resultado', titulo: '9. Validar el resultado',
        cifras: {
          filas: T.length, filas_igual_clientes_consolidados: T.length === p.crm.length,
          claves_unicas: new Set(T.map(r => r.customer_id)).size === T.length,
          suma_valor_total: suma(T, 'valor_total'), suma_valor_facturas_validas: sumaValida,
          valor_total_cuadra: suma(T, 'valor_total') === sumaValida,
          suma_n_tickets: suma(T, 'n_tickets'), tickets_asignados: p.asignados.length,
          tickets_cuadran: suma(T, 'n_tickets') === p.asignados.length,
          clientes_sin_facturas: T.filter(r => r.n_facturas === 0).map(r => r.customer_id),
          clientes_sin_tickets: T.filter(r => r.n_tickets === 0).map(r => r.customer_id),
          clientes_sin_facturas_ni_tickets: T.filter(r => r.n_facturas === 0 && r.n_tickets === 0).map(r => r.customer_id)
        },
        tablas: {}
      },
      {
        id: 'evidencias', titulo: '10. Registrar evidencias',
        cifras: {
          total: evidencias.length,
          consolidado: evidencias.filter(e => e.decision === 'consolidado').length,
          rechazado: evidencias.filter(e => e.decision === 'rechazado').length,
          pendiente: evidencias.filter(e => e.decision === 'pendiente').length,
          conflicto: evidencias.filter(e => e.decision === 'conflicto').length
        },
        tablas: { evidencias }
      }
    ];

    return { pasos, tablaFinal: T, evidencias, rechazados: p.rechazados, pendientes, conflictos: p.conflictos };
  }

  /* ---------- 3. Agregaciones ---------- */

  const COLUMNAS_AGRUPACION = ['periodo', 'segmento', 'plan', 'ciudad'];

  /** Las facturas válidas enriquecidas: factura, customer_id, periodo, valor, plan_cod, plan, segmento, ciudad. */
  function basesAgregacion(dataset) {
    const p = preparar(dataset);
    const planes = new Map(p.ds.fuentes.planes.map(x => [x.plan_cod, x]));
    return p.validas.map(f => {
      const c = p.crmPorId.get(f.customer_id);
      const pl = planes.get(f.plan_cod);
      return { factura: f.factura, customer_id: f.customer_id, periodo: f.periodo, valor: f.valor, valor_miles: valorMiles(f.valor), plan_cod: f.plan_cod, plan: pl ? pl.plan : null, segmento: c.segmento, ciudad: c.ciudad };
    });
  }

  /** valor_miles = valor / 1000 con 2 decimales half-up (null se conserva). */
  function valorMiles(valor) {
    return esNulo(valor) ? null : redondear(valor / 1000, 2);
  }

  function resumir(filas) {
    const vals = filas.map(f => f.valor).filter(v => !esNulo(v));
    const suma = vals.reduce((s, v) => s + v, 0);
    return {
      sum: suma, // sin valores, la suma es 0 (como pandas y como valor_total del paso 8)
      count_filas: filas.length,
      count_valor: vals.length,
      mean: vals.length ? redondear(suma / vals.length, 2) : null,
      min: vals.length ? Math.min.apply(null, vals) : null,
      max: vals.length ? Math.max.apply(null, vals) : null,
      clientes_distintos: new Set(filas.map(f => f.customer_id)).size
    };
  }

  /**
   * agregar(filasBase, { por:[...], filtro:{col, valor}|null })
   * -> { por, filtro, filas_entrada, grupos:[{ clave:{col:valor}, sum, count_filas, count_valor, mean, min, max, clientes_distintos }] }
   * Grupos ordenados lexicográficamente por sus claves. `por` vacío = un solo grupo (aun sin filas).
   */
  function agregar(filasBase, opciones) {
    const op = opciones || {};
    const por = op.por || [];
    const filtro = op.filtro || null;
    for (const c of por) if (COLUMNAS_AGRUPACION.indexOf(c) < 0) throw fallo('COLUMNA_INVALIDA', 'Columna de agrupación no válida: ' + c);
    if (filtro && COLUMNAS_AGRUPACION.indexOf(filtro.col) < 0) throw fallo('COLUMNA_INVALIDA', 'Columna de filtro no válida: ' + filtro.col);
    const filas = filtro ? filasBase.filter(f => f[filtro.col] === filtro.valor) : filasBase.slice();
    let grupos;
    if (!por.length) {
      grupos = [Object.assign({ clave: {} }, resumir(filas))];
    } else {
      const m = new Map();
      for (const f of filas) {
        const k = JSON.stringify(por.map(c => f[c]));
        if (!m.has(k)) m.set(k, []);
        m.get(k).push(f);
      }
      grupos = Array.from(m.values()).map(fs => Object.assign({ clave: Object.fromEntries(por.map(c => [c, fs[0][c]])) }, resumir(fs)));
      grupos.sort((a, b) => {
        for (const c of por) { const r = cmp(a.clave[c], b.clave[c]); if (r) return r; }
        return 0;
      });
    }
    return { por: por.slice(), filtro: filtro ? { col: filtro.col, valor: filtro.valor } : null, filas_entrada: filas.length, grupos };
  }

  function unirConPromociones(filas, promociones) {
    const salida = [];
    for (const f of filas) for (const pr of promociones) if (pr.plan_cod === f.plan_cod) salida.push(Object.assign({}, f, { promo: pr.promo }));
    return salida;
  }

  /** Contraste: suma de valor por segmento antes y después de unir facturas con promociones por plan_cod (inner). */
  function agregacionDuplicadaPorPromociones(dataset) {
    const base = basesAgregacion(dataset);
    const promos = clone(dataset.fuentes.promociones);
    const unida = unirConPromociones(base, promos);
    const antes = agregar(base, { por: ['segmento'] });
    const despues = agregar(unida, { por: ['segmento'] });
    const total = a => a.grupos.reduce((s, g) => s + g.sum, 0);
    return {
      por: ['segmento'], filas_antes: base.length, filas_despues: unida.length,
      correcta: antes.grupos, duplicada: despues.grupos,
      total_correcto: total(antes), total_duplicado: total(despues), diferencia: total(despues) - total(antes)
    };
  }

  /* ---------- 4. Esquema estrella ---------- */

  const DIMENSIONES = ['segmento', 'ciudad', 'periodo', 'plan'];

  /**
   * estrella(dataset) -> { hecho:{nombre, grano, filas}, dimensiones:{dim_cliente, dim_tiempo, dim_plan}, consultas:{segmento, ciudad, periodo, plan: grupos},
   *                        precio_lista_por_plan }
   * dim_cliente contiene los clientes consolidados del CRM; el hecho, las 13 facturas válidas.
   */
  function estrella(dataset) {
    const p = preparar(dataset);
    const base = basesAgregacion(dataset);
    const planes = p.ds.fuentes.planes;
    const precio = new Map(planes.map(x => [x.plan_cod, x.precio_lista]));
    const hecho = base.map(f => ({ factura: f.factura, customer_id: f.customer_id, periodo: f.periodo, plan_cod: f.plan_cod, valor: f.valor, precio_lista: precio.get(f.plan_cod) }));
    const dim_cliente = p.crm.map(c => ({ customer_id: c.customer_id, segmento: c.segmento, ciudad: c.ciudad }));
    const dim_tiempo = Array.from(new Set(base.map(f => f.periodo))).sort(cmp).map(x => ({ periodo: x }));
    const dim_plan = planes.map(x => ({ plan_cod: x.plan_cod, plan: x.plan, precio_lista: x.precio_lista }));
    const consultas = {};
    for (const d of DIMENSIONES) consultas[d] = agregar(base, { por: [d] }).grupos.map(g => ({ clave: g.clave, sum: g.sum, count_filas: g.count_filas, count_valor: g.count_valor, clientes_distintos: g.clientes_distintos }));
    return {
      hecho: { nombre: 'fact_facturacion', grano: 'factura', filas: hecho.length, tabla: hecho },
      dimensiones: { dim_cliente, dim_tiempo, dim_plan },
      consultas,
      precio_lista_por_plan: planes.map(x => ({ plan_cod: x.plan_cod, plan: x.plan, precio_lista: x.precio_lista }))
    };
  }

  /**
   * errorGranularidad(dataset, how = 'left'): une el hecho (grano factura) con los tickets asignados (grano ticket) por cliente
   * y suma valor por segmento. Con 'left' (caso principal) cada factura se repite por cada ticket de su cliente y las facturas
   * sin tickets se conservan; con 'inner' los clientes sin tickets desaparecen.
   */
  function errorGranularidad(dataset, how) {
    const modo = how === undefined ? 'left' : how;
    if (modo !== 'left' && modo !== 'inner') throw fallo('TIPO_INVALIDO', "how debe ser 'left' o 'inner'");
    const p = preparar(dataset);
    const base = basesAgregacion(dataset);
    const unida = [];
    for (const f of base) {
      const ts = p.asignados.filter(t => t.customer_id === f.customer_id);
      if (ts.length) for (const t of ts) unida.push(Object.assign({}, f, { ticket: t.ticket }));
      else if (modo === 'left') unida.push(Object.assign({}, f, { ticket: null }));
    }
    const correcta = agregar(base, { por: ['segmento'] });
    const erronea = agregar(unida, { por: ['segmento'] });
    const total = a => a.grupos.reduce((s, g) => s + g.sum, 0);
    return {
      how: modo, por: ['segmento'], filas_hecho: base.length, tickets_asignados: p.asignados.length, filas_unidas: unida.length,
      correcta: correcta.grupos, erronea: erronea.grupos,
      total_correcto: total(correcta), total_erroneo: total(erronea), diferencia: total(erronea) - total(correcta)
    };
  }

  /* ---------- 5. K-Means ---------- */

  const MAX_ITER = 20;

  /** escalar(clientes, variables) -> { variables, minimos, maximos, puntos:[[x,y]...] } min-max a [0,1]; rango 0 produce 0. */
  function escalar(clientes, variables) {
    const minimos = variables.map(v => Math.min.apply(null, clientes.map(c => c[v])));
    const maximos = variables.map(v => Math.max.apply(null, clientes.map(c => c[v])));
    const puntos = clientes.map(c => variables.map((v, j) => (maximos[j] === minimos[j] ? 0 : (c[v] - minimos[j]) / (maximos[j] - minimos[j]))));
    return { variables: variables.slice(), minimos, maximos, puntos };
  }

  // Las distancias de puntos escalados dividen enteros (p. ej. 11/175 a ambos lados de un centroide): un empate exacto en
  // aritmética real puede diferir en el último bit en coma flotante. Dos distancias a menos de EMPATE se tratan como empate
  // (gana el menor índice, como exige la especificación).
  const EMPATE = 1e-12;
  const dist2 = (a, b) => { let s = 0; for (let d = 0; d < a.length; d++) { const t = a[d] - b[d]; s += t * t; } return s; };

  function validarK(k, n) {
    if (typeof k !== 'number' || !Number.isInteger(k) || k < 1 || k > n) throw fallo('K_INVALIDO', 'K debe ser un entero entre 1 y ' + n + '; se recibió ' + k);
  }

  function indicesIniciales(puntos, k, modo, indices) {
    if (modo === 'primeros') return Array.from({ length: k }, (_, i) => i);
    if (modo === 'dispersos') {
      const elegidos = [0];
      while (elegidos.length < k) {
        let mejor = -1;
        let mejorD = -1;
        for (let i = 0; i < puntos.length; i++) {
          if (elegidos.indexOf(i) >= 0) continue;
          let dm = Infinity;
          for (const e of elegidos) dm = Math.min(dm, dist2(puntos[i], puntos[e]));
          if (dm > mejorD + EMPATE) { mejorD = dm; mejor = i; } // estricto: el empate conserva el menor índice
        }
        elegidos.push(mejor);
      }
      return elegidos;
    }
    if (modo === 'manual') {
      if (!Array.isArray(indices) || indices.length !== k) throw fallo('INICIO_INVALIDO', 'La inicialización manual requiere exactamente K índices');
      const vistos = new Set();
      for (const i of indices) {
        if (!Number.isInteger(i) || i < 0 || i >= puntos.length || vistos.has(i)) throw fallo('INICIO_INVALIDO', 'Índice de inicio repetido o fuera de rango: ' + i);
        vistos.add(i);
      }
      return indices.slice();
    }
    throw fallo('INICIO_INVALIDO', 'Modo de inicialización desconocido: ' + modo);
  }

  /**
   * kmeansInit(puntos, k, modo, indices) -> estado { puntos, k, modo, indices, centroides, asignaciones:null,
   *   iteracion:0, historia:[], convergio:false, motivo:null }
   * Lanza Error con .code = 'K_INVALIDO' o 'INICIO_INVALIDO'.
   */
  function kmeansInit(puntos, k, modo, indices) {
    validarK(k, puntos.length);
    const idx = indicesIniciales(puntos, k, modo, indices);
    return {
      puntos: clone(puntos), k, modo, indices: idx, centroides: idx.map(i => puntos[i].slice()),
      asignaciones: null, iteracion: 0, historia: [], convergio: false, motivo: null
    };
  }

  /**
   * kmeansPaso(estado) -> nuevo estado tras una iteración (asignar + actualizar). No muta `estado`.
   * La entrada de historia es { iteracion, centroides_antes, asignaciones, inercia, vacios, empates:[{punto, centroides}], centroides_despues, cambio }.
   * Converge cuando las asignaciones coinciden con las de la iteración anterior (motivo 'asignaciones_estables') o al llegar a 20 ('max_iter').
   */
  function kmeansPaso(estado) {
    if (estado.convergio) return clone(estado);
    const { puntos, k } = estado;
    const antes = estado.centroides.map(c => c.slice());
    const empates = [];
    const asign = puntos.map((pt, i) => {
      let mejor = 0;
      let mejorD = Infinity;
      const ds = [];
      for (let c = 0; c < k; c++) { const d = dist2(pt, antes[c]); ds.push(d); if (d < mejorD - EMPATE) { mejorD = d; mejor = c; } }
      const empatados = [];
      ds.forEach((d, c) => { if (Math.abs(d - mejorD) <= EMPATE) empatados.push(c); });
      if (empatados.length > 1) empates.push({ punto: i, centroides: empatados }); // gana el menor índice
      return mejor;
    });
    let inercia = 0;
    puntos.forEach((pt, i) => { inercia += dist2(pt, antes[asign[i]]); });
    const dim = puntos[0].length;
    const despues = [];
    const vacios = [];
    for (let c = 0; c < k; c++) {
      const miembros = puntos.filter((_, i) => asign[i] === c);
      if (!miembros.length) { vacios.push(c); despues.push(antes[c].slice()); continue; }
      const m = new Array(dim).fill(0);
      for (const pt of miembros) for (let d = 0; d < dim; d++) m[d] += pt[d];
      despues.push(m.map(s => s / miembros.length));
    }
    const iteracion = estado.iteracion + 1;
    const cambio = !estado.asignaciones || estado.asignaciones.some((a, i) => a !== asign[i]);
    const motivo = !cambio ? 'asignaciones_estables' : iteracion >= MAX_ITER ? 'max_iter' : null;
    return {
      puntos: clone(puntos), k, modo: estado.modo, indices: estado.indices.slice(), centroides: despues, asignaciones: asign,
      iteracion, historia: estado.historia.concat([{ iteracion, centroides_antes: antes, asignaciones: asign, inercia, vacios, empates, centroides_despues: despues.map(c => c.slice()), cambio }]),
      convergio: motivo === 'asignaciones_estables', motivo
    };
  }

  /**
   * kmeans(puntos, k, modo, indices) -> { k, modo, indices, historia, iteraciones, convergio, motivo, inercia_final, tamanos, asignaciones, centroides }
   * `iteraciones` es la iteración en la que se detuvo (la de convergencia, o 20).
   */
  function kmeans(puntos, k, modo, indices) {
    let e = kmeansInit(puntos, k, modo, indices);
    while (!e.motivo) e = kmeansPaso(e);
    const ult = e.historia[e.historia.length - 1];
    const tamanos = new Array(k).fill(0);
    e.asignaciones.forEach(a => { tamanos[a]++; });
    return {
      k, modo, indices: e.indices, historia: e.historia, iteraciones: e.iteracion, convergio: e.convergio, motivo: e.motivo,
      inercia_final: ult.inercia, tamanos, asignaciones: e.asignaciones, centroides: e.centroides
    };
  }

  /* ---------- 6. Árbol de decisión (CART, Gini) ---------- */

  function conteos(filas, objetivo) {
    const c = {};
    for (const f of filas) c[f[objetivo]] = (c[f[objetivo]] || 0) + 1;
    return c;
  }

  const sumaCuadrados = c => Object.keys(c).reduce((s, k) => s + c[k] * c[k], 0);
  const gini = (c, n) => (n === 0 ? 0 : 1 - sumaCuadrados(c) / (n * n));

  function mayoritaria(c) {
    const claves = Object.keys(c).sort((a, b) => Number(a) - Number(b));
    let mejor = null;
    for (const k of claves) if (mejor === null || c[k] > c[mejor]) mejor = k;
    // Empate: la clase 0 si participa en el empate (el orden ascendente ya la favorece).
    return Number(mejor);
  }

  const EPS = 1e-12; // tolerancia al comparar impurezas: dos divisiones que empatan en aritmética exacta deben empatar aquí

  function construir(filas, variables, objetivo, profundidad, maxProf) {
    const n = filas.length;
    const c = conteos(filas, objetivo);
    const g = gini(c, n);
    const nodo = { muestras: n, conteos: c, gini: g, profundidad, clase: mayoritaria(c), hoja: true };
    if (profundidad >= maxProf || Object.keys(c).length <= 1 || n < 2) return nodo;
    let mejor = null;
    for (const v of variables) {
      const distintos = Array.from(new Set(filas.map(f => f[v]))).sort((a, b) => a - b);
      for (let t = 0; t + 1 < distintos.length; t++) {
        const umbral = (distintos[t] + distintos[t + 1]) / 2;
        const izq = filas.filter(f => f[v] <= umbral);
        const der = filas.filter(f => f[v] > umbral);
        const ci = conteos(izq, objetivo);
        const cd = conteos(der, objetivo);
        const imp = (izq.length * gini(ci, izq.length) + der.length * gini(cd, der.length)) / n;
        if (mejor === null || imp < mejor.imp - EPS) mejor = { variable: v, umbral, imp, izq, der };
      }
    }
    if (mejor === null || !(mejor.imp < g - EPS)) return nodo;
    return {
      muestras: n, conteos: c, gini: g, profundidad, clase: nodo.clase, hoja: false,
      variable: mejor.variable, umbral: mejor.umbral, impureza_ponderada: mejor.imp,
      izq: construir(mejor.izq, variables, objetivo, profundidad + 1, maxProf),
      der: construir(mejor.der, variables, objetivo, profundidad + 1, maxProf)
    };
  }

  /**
   * entrenarArbol(filas, variables, objetivo, opciones = { conjunto:'entrenamiento', profundidadMaxima:2 })
   * Solo usa las filas cuyo `conjunto` coincide (opciones.conjunto = null desactiva el filtro).
   * Nodo: { hoja, clase, muestras, conteos:{clase:n}, gini, profundidad } y, si no es hoja, { variable, umbral, impureza_ponderada, izq, der }.
   */
  function entrenarArbol(filas, variables, objetivo, opciones) {
    const op = opciones || {};
    const conjunto = op.conjunto === undefined ? 'entrenamiento' : op.conjunto;
    const maxProf = op.profundidadMaxima === undefined ? 2 : op.profundidadMaxima;
    const usadas = conjunto === null ? filas : filas.filter(f => f.conjunto === conjunto);
    return construir(usadas.map(f => Object.assign({}, f)), variables, objetivo, 0, maxProf);
  }

  /** Clase predicha para una fila (regla x <= umbral va a la izquierda). */
  function predecir(arbol, fila) {
    let n = arbol;
    while (!n.hoja) n = fila[n.variable] <= n.umbral ? n.izq : n.der;
    return n.clase;
  }

  /** metricas(reales, predichos) -> { n, vp, fp, fn, vn, accuracy, precision, recall } con positivo = 1; razones en [0,1], null sin denominador. */
  function metricas(reales, predichos) {
    let vp = 0; let fp = 0; let fn = 0; let vn = 0;
    reales.forEach((r, i) => {
      const p = predichos[i];
      if (p === 1 && r === 1) vp++; else if (p === 1) fp++; else if (r === 1) fn++; else vn++;
    });
    const n = reales.length;
    return {
      n, vp, fp, fn, vn,
      accuracy: n ? (vp + vn) / n : null,
      precision: vp + fp ? vp / (vp + fp) : null,
      recall: vp + fn ? vp / (vp + fn) : null
    };
  }

  /* ---------- Generadores de código (texto plano) ---------- */

  function ident(s) {
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(String(s))) throw fallo('IDENTIFICADOR_INVALIDO', 'Identificador no válido: ' + s);
    return String(s);
  }
  const sqlTexto = s => "'" + String(s).replace(/'/g, "''") + "'";
  const pyTexto = s => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";

  /** codigoJoin(escenario, tipo) -> { sql, pandas } equivalentes. Solo texto. */
  function codigoJoin(escenario, tipo) {
    if (TIPOS_JOIN.indexOf(tipo) < 0) throw fallo('TIPO_INVALIDO', 'Tipo de JOIN no válido: ' + tipo);
    const a = ident(escenario.izquierda.nombre);
    const b = ident(escenario.derecha.nombre);
    const ka = ident(escenario.izquierda.clave);
    const kb = ident(escenario.derecha.clave);
    const sqlTipo = { inner: 'INNER JOIN', left: 'LEFT JOIN', right: 'RIGHT JOIN', full: 'FULL OUTER JOIN', cross: 'CROSS JOIN' }[tipo];
    const sql = tipo === 'cross'
      ? 'SELECT *\nFROM ' + a + '\nCROSS JOIN ' + b + ';'
      : 'SELECT *\nFROM ' + a + '\n' + sqlTipo + ' ' + b + '\n  ON ' + a + '.' + ka + ' = ' + b + '.' + kb + ';\n-- En SQL, NULL = NULL no es verdadero: las claves nulas no se emparejan.';
    const pandas = tipo === 'cross'
      ? 'resultado = ' + a + '.merge(' + b + ', how="cross")'
      : 'resultado = ' + a + '.merge(\n    ' + b + ',\n    how="' + (tipo === 'full' ? 'outer' : tipo) + '",\n    left_on="' + ka + '",\n    right_on="' + kb + '",\n)\n# En pandas, merge empareja NaN/None con NaN/None: limpie o filtre las claves nulas antes si no lo desea.';
    return { sql, pandas };
  }

  /** codigoAgregacion({ por:[...], filtro:{col,valor}|null }) -> { sql, pandas } sobre la tabla facturas_enriquecidas. Solo texto. */
  function codigoAgregacion(opciones) {
    const op = opciones || {};
    const por = (op.por || []).map(ident);
    const filtro = op.filtro || null;
    const tabla = 'facturas_enriquecidas';
    const selCols = por.length ? por.join(', ') + ',\n       ' : '';
    const sql = 'SELECT ' + selCols + 'COALESCE(SUM(valor), 0)       AS suma_valor,\n       COUNT(*)                      AS n_filas,\n       COUNT(valor)                  AS n_valor,\n       ROUND(AVG(valor), 2)          AS promedio,\n       MIN(valor)                    AS minimo,\n       MAX(valor)                    AS maximo,\n       COUNT(DISTINCT customer_id)   AS clientes_distintos\nFROM ' + tabla +
      (filtro ? '\nWHERE ' + ident(filtro.col) + ' = ' + sqlTexto(filtro.valor) : '') +
      (por.length ? '\nGROUP BY ' + por.join(', ') + '\nORDER BY ' + por.join(', ') : '') + ';';
    const df = filtro ? tabla + '[' + tabla + '[' + pyTexto(ident(filtro.col)) + '] == ' + pyTexto(filtro.valor) + ']' : tabla;
    const agg = '.agg(\n    suma_valor=("valor", "sum"),\n    n_filas=("factura", "size"),\n    n_valor=("valor", "count"),\n    promedio=("valor", "mean"),\n    minimo=("valor", "min"),\n    maximo=("valor", "max"),\n    clientes_distintos=("customer_id", "nunique"),\n)';
    const pandas = por.length
      ? 'resultado = (\n    ' + df + '\n    .groupby([' + por.map(pyTexto).join(', ') + '])' + agg.replace(/\n/g, '\n    ') + '\n    .round(2)\n    .reset_index()\n)'
      : 'resultado = (\n    ' + df + '\n    .assign(todo=1)\n    .groupby("todo")' + agg.replace(/\n/g, '\n    ') + '\n    .round(2)\n)';
    return { sql, pandas };
  }

  const API = {
    redondear, pct, join, cardinalidad, filasResultado, integracion,
    agregar, basesAgregacion, valorMiles, agregacionDuplicadaPorPromociones,
    estrella, errorGranularidad,
    escalar, kmeansInit, kmeansPaso, kmeans,
    entrenarArbol, predecir, metricas,
    codigoJoin, codigoAgregacion,
    TIPOS_JOIN, MAX_ITER
  };
  global.C04Integration = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
