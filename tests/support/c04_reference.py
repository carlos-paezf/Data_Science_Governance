"""Cálculo de referencia independiente de la Clase 04 (Python estándar, sin pandas/numpy/sklearn).

Lee tests/fixtures/c04/dataset.json y escribe tests/fixtures/c04/expected.json siguiendo
docs/fases/03c/especificacion-calculos.md (secciones 1-6). Uso: python tests/support/c04_reference.py [--check]
(--check recalcula y compara con el expected.json existente; sale con código distinto de 0 si difiere).

Aritmética: todo se calcula en fracciones exactas (fractions.Fraction); solo se redondea al escribir
(half-up con decimal). Así los empates (K-Means, Gini) se resuelven sin ruido de coma flotante.
Reales: 6 decimales (coordenadas, centroides, inercia, Gini, umbrales, accuracy/precision/recall);
porcentajes: 1 decimal; mean y valor_miles: 2 decimales. Denominador 0 -> null.

ESQUEMA DE expected.json (claves de primer nivel: join, integracion, agregacion, estrella, kmeans, arbol)
---------------------------------------------------------------------------------------------------
join[escenario] = {
  filas_izq, filas_der,
  cardinalidad: "1:1" | "1:N" | "N:1" | "N:M" | "sin coincidencias",
  resultados[tipo][semantica] = {pares, filas, coincidentes, izq_sin_coincidencia, der_sin_coincidencia,
                                 suma_antes, suma_despues}
}  tipo en inner,left,right,full,cross; semantica en sql,pandas ("cross" ignora la semántica: ambas iguales).
  pares = [[i, j], ...] 0-based, null en el lado sin coincidencia.

integracion = {
  cargar[fuente] = {filas, columnas},              (las 5 fuentes del dataset)
  inspeccionar[fuente][columna] = {tipo, nulos},   tipo en texto|entero|decimal|mixto|nulo
  granularidad[fuente] = texto,
  mapear = {erp: [{factura, customer_id, segmento_erp}], soporte: [{ticket, correo}]},
  homogeneizar = {convertidos, nulos, erp: [{factura, valor}]},
  validar_claves = {
    crm: {registros, consolidados, duplicados: [{customer_id, filas, canonico, descartados}]},
    erp: {facturas: [{factura, customer_id, estado: valida|rechazada|pendiente, motivo}],
          validas: [..ids], rechazadas: [..], pendientes: [..]},
    soporte: {tickets: [{ticket, correo, cliente_ref, cliente_por_correo, customer_id, estado: asignado|pendiente,
                         motivo}], asignados: [..], pendientes: [..]}},
  resolver_conflictos = {conflictos: [{cliente, valor_crm, valor_erp, decision}]},
  integrar = {facturas_validas, agregado_erp[cid], agregado_soporte[cid], tabla: [fila por cliente consolidado
              con todas las columnas del CRM + n_facturas, valor_total, facturas_sin_valor, n_tickets, minutos_total]},
  validar_resultado = {filas, clientes_consolidados, claves_unicas, suma_valor_total, suma_valor_facturas_validas,
                       suma_coincide, suma_n_tickets, tickets_asignados, tickets_coinciden,
                       clientes_sin_facturas, clientes_sin_tickets, clientes_sin_facturas_ni_tickets},
  evidencias = [{fuente, registro, decision: consolidado|rechazado|pendiente|conflicto, motivo}]
}

agregacion = {
  tabla_base: {columnas, filas},    filas = las 13 facturas válidas (+ valor_miles)
  sin_filtro[clave_agrupacion] = {columnas, grupos: [{clave: [valores], sum, count_filas, count_valor, mean, min, max,
                                                       clientes_distintos}]},
  filtros[filtro][clave_agrupacion] = igual,     filtro = "periodo=2026-10", ...
  duplicada_por_promociones = {filas_antes, filas_despues, por_segmento[segmento] = {correcta, con_join, diferencia}}
}   clave_agrupacion: columnas unidas con "+" en orden declarado (periodo, segmento, plan, ciudad); "total" = sin columnas.

estrella = {
  fact_facturacion: {columnas, filas}, dim_cliente, dim_tiempo, dim_plan,
  consultas[dimension] = [{valor, suma, count_filas, count_valor, clientes_distintos, (precio_lista solo en plan)}],
  total = {suma, count_filas, count_valor, clientes_distintos},
  error_granularidad = {tickets_asignados, correcta_por_segmento,
                        left|inner: {filas, por_segmento[segmento] = {suma, diferencia}}}
}

kmeans = {
  variables, min{var}, max{var}, puntos_escalados[[x, y]] (40, orden del dataset),
  casos["K{k}_{inicio}"] = {k, inicio, indices_iniciales, historia: [{iteracion, centroides_antes, asignaciones,
                            inercia, vacios}], iteraciones, convergio, inercia_final, tamanos, centroides_finales},
  casos_especiales = {
    grupo_vacio: {descripcion, puntos, k, indices_iniciales, resultado: {... igual que un caso}, empates},
    empate:      {...igual},
    k_invalidos: [{k, error}], inicio_invalido: [{indices, error}] }
}   asignaciones y vacios usan índices 0-based de centroide; puntos de casos_especiales ya están en escala [0,1].
    empates = [{iteracion, punto, centroides}] (puntos equidistantes de varios centroides; gana el menor índice).

arbol = {
  entrenamiento: n, prueba: n, variables, arbol: nodo,
  nodo = {ruta, profundidad, muestras, clases: [n0, n1], gini, prediccion, hoja, variable, umbral, izquierda, derecha},
  predicciones: [{cliente, conjunto, real, prediccion, hoja}],
  metricas: {entrenamiento|prueba: {n, vp, fp, fn, vn, accuracy, precision, recall, accuracy_pct, precision_pct,
                                    recall_pct}}
}

DECISIONES DE INTERPRETACIÓN (donde la especificación es ambigua; se eligió la lectura más literal)
- JOIN: las métricas por combinación son exactamente las 7 de la especificación; filas_izq/filas_der van a nivel de
  escenario. Si ambos lados tuvieran `valor`, se usaría el izquierdo (no ocurre). La cardinalidad de claves_duplicadas
  sale "N:1" (la relación declarada en el dataset dice "1:N esperado, N:N real", pero la regla manda).
- Integración: `cargar` incluye las cinco fuentes; el tipo observado ignora nulos y vacíos. El correo del CRM también se
  normaliza al comparar. Un ticket con correo sin cliente y cliente_ref no nulo que NO existe en el CRM queda
  "pendiente: sin coincidencia". Para tickets, decision = "pendiente" (motivo "conflicto de identidad" o "sin
  coincidencia"); decision "conflicto" se reserva a conflictos de segmento (fuente "crm_clientes", registro = cliente).
  La tabla integrada incluye todas las columnas del CRM consolidado.
- Agregación: subconjuntos de 0, 1 y 2 columnas en el orden declarado (periodo, segmento, plan, ciudad), es decir
  combinaciones (11), no permutaciones. `sum` de un grupo sin valores es 0; mean/min/max son null. Los filtros se
  combinan con todas las agrupaciones.
- Estrella: "conteo" se informa como count_filas y count_valor. Error de granularidad: se calcula con unión left (la
  hecho a la izquierda) y también inner.
- K-Means: K = len(indices) en el inicio manual. `iteraciones` cuenta la iteración que confirma la convergencia
  (asignaciones iguales a la anterior). centroides_finales = centroides tras la actualización de la última iteración.
- Árbol: profundidad 2 = dos niveles de divisiones (raíz en profundidad 0, hojas en 2). accuracy/precision/recall
  se guardan como razón (6 decimales) y como porcentaje de un decimal (*_pct).
"""
from __future__ import annotations

import itertools
import json
import sys
from decimal import ROUND_HALF_UP, Decimal, localcontext
from fractions import Fraction
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "tests/fixtures/c04/dataset.json"
OUT = ROOT / "tests/fixtures/c04/expected.json"


# ----------------------------------------------------------------------------------------------- utilidades
def rnd(f, places: int):
    """Fracción exacta -> float con `places` decimales, mitad hacia arriba (sobre el valor exacto)."""
    f = Fraction(f)
    with localcontext() as ctx:
        ctx.prec = 80
        d = Decimal(f.numerator) / Decimal(f.denominator)
        return float(d.quantize(Decimal(1).scaleb(-places), rounding=ROUND_HALF_UP))


def r6(f):
    return rnd(f, 6)


def pct(a: int, b: int):
    return None if b == 0 else rnd(Fraction(100 * a, b), 1)


def ratio(a: int, b: int):
    return None if b == 0 else rnd(Fraction(a, b), 6)


def vacio(v) -> bool:
    return v is None or (isinstance(v, str) and v.strip() == "")


def norm_correo(s):
    return s.strip().lower()


# ----------------------------------------------------------------------------------------------- 1. JOIN
TIPOS = ["inner", "left", "right", "full", "cross"]
SEMANTICAS = ["sql", "pandas"]


def _coincide(a, b, sem: str) -> bool:
    if a is None or b is None:
        return sem == "pandas" and a is None and b is None
    return a == b


def join_pares(izq: list, der: list, clave: str, tipo: str, sem: str) -> list:
    lk = [r[clave] for r in izq]
    rk = [r[clave] for r in der]
    if tipo == "cross":
        return [[i, j] for i in range(len(izq)) for j in range(len(der))]
    if tipo == "right":
        out = []
        for j in range(len(der)):
            ms = [i for i in range(len(izq)) if _coincide(lk[i], rk[j], sem)]
            out.extend([i, j] for i in ms) if ms else out.append([None, j])
        return out
    out = []
    for i in range(len(izq)):
        ms = [j for j in range(len(der)) if _coincide(lk[i], rk[j], sem)]
        if ms:
            out.extend([i, j] for j in ms)
        elif tipo in ("left", "full"):
            out.append([i, None])
    if tipo == "full":
        usadas = {j for _, j in out if j is not None}
        out.extend([None, j] for j in range(len(der)) if j not in usadas)
    return out


def join_metricas(izq: list, der: list, pares: list) -> dict:
    con_i = {i for i, j in pares if i is not None and j is not None}
    con_j = {j for i, j in pares if i is not None and j is not None}
    if any("valor" in r for r in izq):
        lado, idx = izq, 0
    elif any("valor" in r for r in der):
        lado, idx = der, 1
    else:
        lado = None
    antes = despues = None
    if lado is not None:
        antes = sum(r["valor"] for r in lado)
        despues = sum(lado[p[idx]]["valor"] for p in pares if p[idx] is not None)
    return {
        "pares": pares,
        "filas": len(pares),
        "coincidentes": sum(1 for i, j in pares if i is not None and j is not None),
        "izq_sin_coincidencia": len(izq) - len(con_i),
        "der_sin_coincidencia": len(der) - len(con_j),
        "suma_antes": antes,
        "suma_despues": despues,
    }


def cardinalidad(izq: list, der: list, clave: str) -> str:
    lk = [r[clave] for r in izq if r[clave] is not None]
    rk = [r[clave] for r in der if r[clave] is not None]
    comunes = set(lk) & set(rk)
    if not comunes:
        return "sin coincidencias"
    m_izq = max(lk.count(k) for k in comunes)
    m_der = max(rk.count(k) for k in comunes)
    if m_izq == 1 and m_der == 1:
        return "1:1"
    if m_izq == 1:
        return "1:N"
    if m_der == 1:
        return "N:1"
    return "N:M"


def build_join(data: dict) -> dict:
    out = {}
    for nombre, esc in data["join_escenarios"].items():
        if nombre.startswith("_"):
            continue
        izq, der = esc["izquierda"], esc["derecha"]
        # Las dos tablas de cada escenario comparten el nombre de la columna clave.
        assert izq["clave"] == der["clave"], nombre
        clave = izq["clave"]
        res = {}
        for tipo in TIPOS:
            res[tipo] = {}
            for sem in SEMANTICAS:
                res[tipo][sem] = join_metricas(izq["filas"], der["filas"], join_pares(izq["filas"], der["filas"], clave, tipo, sem))
        out[nombre] = {"filas_izq": len(izq["filas"]), "filas_der": len(der["filas"]),
                       "cardinalidad": cardinalidad(izq["filas"], der["filas"], clave), "resultados": res}
    return out


# ----------------------------------------------------------------------------------------------- 2. Integración
GRANO = {"crm_clientes": "cliente", "erp_facturas": "factura (cliente × periodo)", "soporte_tickets": "ticket",
         "planes": "plan", "promociones": "promoción"}


def tipo_observado(vals: list) -> str:
    tipos = set()
    for v in vals:
        if vacio(v):
            continue
        if isinstance(v, bool):
            tipos.add("booleano")
        elif isinstance(v, int):
            tipos.add("entero")
        elif isinstance(v, float):
            tipos.add("decimal")
        else:
            tipos.add("texto")
    if not tipos:
        return "nulo"
    return tipos.pop() if len(tipos) == 1 else "mixto"


def consolidar_crm(filas: list) -> tuple[list, list]:
    """Un registro por customer_id; canónico = nombre más largo (empate: el primero). Devuelve (consolidado, duplicados)."""
    grupos: dict = {}
    for r in filas:
        grupos.setdefault(r["customer_id"], []).append(r)
    consolidado, dups = [], []
    for cid, rs in grupos.items():
        canon = rs[0]
        for r in rs[1:]:
            if len(r["nombre"]) > len(canon["nombre"]):
                canon = r
        consolidado.append(dict(canon))
        if len(rs) > 1:
            descartados = [dict(r) for r in rs if r is not canon]
            dups.append({"customer_id": cid, "filas": len(rs), "canonico": dict(canon), "descartados": descartados})
    return consolidado, dups


def build_integracion(data: dict) -> dict:
    f = data["fuentes"]
    mapeo = data["mapeo"]
    out = {}

    # 1. Cargar
    out["cargar"] = {n: {"filas": len(rs), "columnas": len(rs[0]) if rs else 0} for n, rs in f.items()}

    # 2. Inspeccionar
    insp = {}
    for n, rs in f.items():
        insp[n] = {c: {"tipo": tipo_observado([r[c] for r in rs]), "nulos": sum(vacio(r[c]) for r in rs)} for c in (rs[0] if rs else {})}
    out["inspeccionar"] = insp

    # 3. Granularidad
    out["granularidad"] = {n: GRANO[n] for n in f}

    # 4. Mapear
    def cid_de(n):
        return None if n is None else f"C{n:02d}"

    tipo_erp = mapeo["tipo_erp"]
    erp = [dict(r) for r in f["erp_facturas"]]
    for r in erp:
        r["customer_id"] = cid_de(r["id_cliente"])
        r["segmento_erp"] = tipo_erp[r["tipo"]]
    out["mapear"] = {"erp": [{"factura": r["factura"], "customer_id": r["customer_id"], "segmento_erp": r["segmento_erp"]} for r in erp],
                     "soporte": [{"ticket": t["ticket"], "correo": norm_correo(t["correo"])} for t in f["soporte_tickets"]]}

    # 5. Homogeneizar tipos
    for r in erp:
        r["valor_num"] = None if vacio(r["valor"]) else int(r["valor"])
    out["homogeneizar"] = {"convertidos": sum(r["valor_num"] is not None for r in erp), "nulos": sum(r["valor_num"] is None for r in erp),
                           "erp": [{"factura": r["factura"], "valor": r["valor_num"]} for r in erp]}

    # 6. Validar claves
    crm, dups = consolidar_crm(f["crm_clientes"])
    crm_ids = {c["customer_id"] for c in crm}
    crm_por_id = {c["customer_id"]: c for c in crm}
    crm_por_correo = {norm_correo(c["email"]): c["customer_id"] for c in crm}

    for r in erp:
        if r["customer_id"] is None:
            r["estado"], r["motivo"] = "rechazada", "id_cliente nulo"
        elif r["customer_id"] not in crm_ids:
            r["estado"], r["motivo"] = "pendiente", "cliente inexistente en CRM"
        else:
            r["estado"], r["motivo"] = "valida", None
    validas = [r for r in erp if r["estado"] == "valida"]

    tickets = []
    for t in f["soporte_tickets"]:
        correo = norm_correo(t["correo"])
        por_correo = crm_por_correo.get(correo)
        ref = t["cliente_ref"]
        if por_correo is not None:
            if ref is not None and ref != por_correo:
                estado, motivo, asignado = "pendiente", "conflicto de identidad", None
            else:
                estado, motivo, asignado = "asignado", None, por_correo
        else:
            if ref is not None and ref in crm_ids:
                estado, motivo, asignado = "pendiente", "conflicto de identidad", None
            else:
                estado, motivo, asignado = "pendiente", "sin coincidencia", None
        tickets.append({"ticket": t["ticket"], "correo": correo, "cliente_ref": ref, "cliente_por_correo": por_correo,
                        "customer_id": asignado, "estado": estado, "motivo": motivo, "minutos": t["minutos"]})
    asignados = [t for t in tickets if t["estado"] == "asignado"]

    out["validar_claves"] = {
        "crm": {"registros": len(f["crm_clientes"]), "consolidados": len(crm), "duplicados": dups},
        "erp": {"facturas": [{"factura": r["factura"], "customer_id": r["customer_id"], "estado": r["estado"], "motivo": r["motivo"]} for r in erp],
                "validas": [r["factura"] for r in validas],
                "rechazadas": [r["factura"] for r in erp if r["estado"] == "rechazada"],
                "pendientes": [r["factura"] for r in erp if r["estado"] == "pendiente"]},
        "soporte": {"tickets": [{k: t[k] for k in ("ticket", "correo", "cliente_ref", "cliente_por_correo", "customer_id", "estado", "motivo")} for t in tickets],
                    "asignados": [t["ticket"] for t in asignados],
                    "pendientes": [t["ticket"] for t in tickets if t["estado"] == "pendiente"]},
    }

    # 7. Resolver conflictos de segmento (CRM manda)
    conflictos = []
    for c in crm:
        vistos = []
        for r in validas:
            if r["customer_id"] == c["customer_id"] and r["segmento_erp"] != c["segmento"] and r["segmento_erp"] not in vistos:
                vistos.append(r["segmento_erp"])
        for v in vistos:
            conflictos.append({"cliente": c["customer_id"], "valor_crm": c["segmento"], "valor_erp": v, "decision": "se conserva CRM"})
    out["resolver_conflictos"] = {"conflictos": conflictos}

    # 8. Integrar: agregar al grano cliente y unir con left desde el CRM consolidado
    ag_erp, ag_sop = {}, {}
    for r in validas:
        a = ag_erp.setdefault(r["customer_id"], {"n_facturas": 0, "valor_total": 0, "facturas_sin_valor": 0})
        a["n_facturas"] += 1
        if r["valor_num"] is None:
            a["facturas_sin_valor"] += 1
        else:
            a["valor_total"] += r["valor_num"]
    for t in asignados:
        a = ag_sop.setdefault(t["customer_id"], {"n_tickets": 0, "minutos_total": 0})
        a["n_tickets"] += 1
        a["minutos_total"] += t["minutos"]
    tabla = []
    for c in sorted(crm, key=lambda c: c["customer_id"]):
        e = ag_erp.get(c["customer_id"], {"n_facturas": 0, "valor_total": 0, "facturas_sin_valor": 0})
        s = ag_sop.get(c["customer_id"], {"n_tickets": 0, "minutos_total": 0})
        tabla.append({**c, **e, **s})
    out["integrar"] = {"facturas_validas": len(validas), "agregado_erp": dict(sorted(ag_erp.items())),
                       "agregado_soporte": dict(sorted(ag_sop.items())), "tabla": tabla}

    # 9. Validar el resultado
    suma_tabla = sum(r["valor_total"] for r in tabla)
    suma_fact = sum(r["valor_num"] for r in validas if r["valor_num"] is not None)
    sin_f = [r["customer_id"] for r in tabla if r["n_facturas"] == 0]
    sin_t = [r["customer_id"] for r in tabla if r["n_tickets"] == 0]
    out["validar_resultado"] = {
        "filas": len(tabla), "clientes_consolidados": len(crm),
        "claves_unicas": len({r["customer_id"] for r in tabla}) == len(tabla),
        "suma_valor_total": suma_tabla, "suma_valor_facturas_validas": suma_fact, "suma_coincide": suma_tabla == suma_fact,
        "suma_n_tickets": sum(r["n_tickets"] for r in tabla), "tickets_asignados": len(asignados),
        "tickets_coinciden": sum(r["n_tickets"] for r in tabla) == len(asignados),
        "clientes_sin_facturas": sin_f, "clientes_sin_tickets": sin_t,
        "clientes_sin_facturas_ni_tickets": [c for c in sin_f if c in sin_t],
    }

    # 10. Evidencias (orden: CRM, ERP, soporte, conflictos de segmento)
    ev = []
    for d in dups:
        ev.append({"fuente": "crm_clientes", "registro": d["customer_id"], "decision": "consolidado",
                   "motivo": f"clave duplicada; se conserva el nombre más largo: {d['canonico']['nombre']}"})
    for r in erp:
        if r["estado"] == "rechazada":
            ev.append({"fuente": "erp_facturas", "registro": r["factura"], "decision": "rechazado", "motivo": r["motivo"]})
        elif r["estado"] == "pendiente":
            ev.append({"fuente": "erp_facturas", "registro": r["factura"], "decision": "pendiente", "motivo": r["motivo"]})
    for t in tickets:
        if t["estado"] == "pendiente":
            ev.append({"fuente": "soporte_tickets", "registro": t["ticket"], "decision": "pendiente", "motivo": t["motivo"]})
    for c in conflictos:
        ev.append({"fuente": "crm_clientes", "registro": c["cliente"], "decision": "conflicto",
                   "motivo": f"segmento CRM {c['valor_crm']} vs ERP {c['valor_erp']}; {c['decision']}"})
    out["evidencias"] = ev

    out["_estado"] = {"crm": crm, "validas": validas, "asignados": asignados, "crm_por_id": crm_por_id}  # interno
    return out


# ----------------------------------------------------------------------------------------------- 3. Agregaciones
COLS_AGR = ["periodo", "segmento", "plan", "ciudad"]


def agrupar(filas: list, cols: list) -> dict:
    grupos: dict = {}
    for r in filas:
        grupos.setdefault(tuple(r[c] for c in cols), []).append(r)
    res = []
    for clave in sorted(grupos):
        rs = grupos[clave]
        vals = [r["valor"] for r in rs if r["valor"] is not None]
        res.append({
            "clave": list(clave), "sum": sum(vals), "count_filas": len(rs), "count_valor": len(vals),
            "mean": rnd(Fraction(sum(vals), len(vals)), 2) if vals else None,
            "min": min(vals) if vals else None, "max": max(vals) if vals else None,
            "clientes_distintos": len({r["customer_id"] for r in rs}),
        })
    return {"columnas": cols, "grupos": res}


def todas_agrupaciones(filas: list) -> dict:
    out = {"total": agrupar(filas, [])}
    for n in (1, 2):
        for cols in itertools.combinations(COLS_AGR, n):
            out["+".join(cols)] = agrupar(filas, list(cols))
    return out


def tabla_base(data: dict, integ: dict) -> list:
    planes = {p["plan_cod"]: p for p in data["fuentes"]["planes"]}
    crm = integ["_estado"]["crm_por_id"]
    filas = []
    for r in integ["_estado"]["validas"]:
        c = crm[r["customer_id"]]
        v = r["valor_num"]
        filas.append({"factura": r["factura"], "customer_id": r["customer_id"], "periodo": r["periodo"], "valor": v,
                      "valor_miles": None if v is None else rnd(Fraction(v, 1000), 2), "plan_cod": r["plan_cod"],
                      "plan": planes[r["plan_cod"]]["plan"], "segmento": c["segmento"], "ciudad": c["ciudad"]})
    return filas


def build_agregacion(data: dict, base: list) -> dict:
    out = {"tabla_base": {"columnas": list(base[0]), "filas": base}, "sin_filtro": todas_agrupaciones(base), "filtros": {}}
    for col, val in (("periodo", "2026-10"), ("periodo", "2026-11"), ("segmento", "Hogar"), ("segmento", "Empresa")):
        out["filtros"][f"{col}={val}"] = todas_agrupaciones([r for r in base if r[col] == val])
    # Contraste de duplicación: facturas ⋈ promociones por plan_cod (inner), suma por segmento
    promos = data["fuentes"]["promociones"]
    unidas = [r for r in base for p in promos if p["plan_cod"] == r["plan_cod"]]
    por_seg = {}
    for seg in sorted({r["segmento"] for r in base}):
        ok = sum(r["valor"] for r in base if r["segmento"] == seg and r["valor"] is not None)
        dup = sum(r["valor"] for r in unidas if r["segmento"] == seg and r["valor"] is not None)
        por_seg[seg] = {"correcta": ok, "con_join": dup, "diferencia": dup - ok}
    out["duplicada_por_promociones"] = {"filas_antes": len(base), "filas_despues": len(unidas), "por_segmento": por_seg}
    return out


# ----------------------------------------------------------------------------------------------- 4. Estrella
def resumen(rs: list) -> dict:
    vals = [r["valor"] for r in rs if r["valor"] is not None]
    return {"suma": sum(vals), "count_filas": len(rs), "count_valor": len(vals), "clientes_distintos": len({r["customer_id"] for r in rs})}


def build_estrella(data: dict, integ: dict, base: list) -> dict:
    planes = data["fuentes"]["planes"]
    precio = {p["plan"]: p["precio_lista"] for p in planes}
    hecho = [{"factura": r["factura"], "customer_id": r["customer_id"], "periodo": r["periodo"], "plan_cod": r["plan_cod"],
              "valor": r["valor"], "precio_lista": next(p["precio_lista"] for p in planes if p["plan_cod"] == r["plan_cod"])} for r in base]
    consultas = {}
    for dim in ("segmento", "ciudad", "periodo", "plan"):
        lista = []
        for v in sorted({r[dim] for r in base}):
            q = {"valor": v, **resumen([r for r in base if r[dim] == v])}
            if dim == "plan":
                q["precio_lista"] = precio[v]
            lista.append(q)
        consultas[dim] = lista
    # Error de granularidad: hecho (grano factura) unido con tickets asignados (grano ticket) por cliente
    tk = integ["_estado"]["asignados"]
    correcta = {s: sum(r["valor"] for r in base if r["segmento"] == s and r["valor"] is not None) for s in sorted({r["segmento"] for r in base})}
    err = {"tickets_asignados": len(tk), "correcta_por_segmento": correcta}
    for tipo in ("left", "inner"):
        unidas = []
        for r in base:
            ms = [t for t in tk if t["customer_id"] == r["customer_id"]]
            if ms:
                unidas.extend(r for _ in ms)
            elif tipo == "left":
                unidas.append(r)
        ps = {}
        for s in correcta:
            suma = sum(r["valor"] for r in unidas if r["segmento"] == s and r["valor"] is not None)
            ps[s] = {"suma": suma, "diferencia": suma - correcta[s]}
        err[tipo] = {"filas": len(unidas), "por_segmento": ps}
    crm = integ["_estado"]["crm"]
    return {
        "fact_facturacion": {"columnas": list(hecho[0]), "filas": hecho},
        "dim_cliente": [{"customer_id": c["customer_id"], "segmento": c["segmento"], "ciudad": c["ciudad"]} for c in sorted(crm, key=lambda c: c["customer_id"])],
        "dim_tiempo": [{"periodo": p} for p in sorted({r["periodo"] for r in base})],
        "dim_plan": [dict(p) for p in planes],
        "consultas": consultas,
        "total": resumen(base),
        "error_granularidad": err,
    }


# ----------------------------------------------------------------------------------------------- 5. K-Means
MAX_ITER = 20


def d2(a, b):
    return sum((x - y) ** 2 for x, y in zip(a, b))


def k_valido(k, n) -> bool:
    return isinstance(k, int) and not isinstance(k, bool) and 1 <= k <= n


def inicio_primeros(pts, k):
    return list(range(k))


def inicio_dispersos(pts, k):
    elegidos = [0]
    while len(elegidos) < k:
        mejor, mejor_d = None, None
        for i in range(len(pts)):
            dmin = min(d2(pts[i], pts[e]) for e in elegidos)
            if mejor_d is None or dmin > mejor_d:  # estricto: empate -> menor índice
                mejor, mejor_d = i, dmin
        elegidos.append(mejor)
    return elegidos


def kmeans(pts: list, indices: list) -> dict:
    cent = [list(pts[i]) for i in indices]
    k = len(cent)
    historia, empates, previas = [], [], None
    convergio = False
    for it in range(1, MAX_ITER + 1):
        antes = [list(c) for c in cent]
        asign, inercia = [], Fraction(0)
        for p, pt in enumerate(pts):
            ds = [d2(pt, c) for c in cent]
            m = min(ds)
            cand = [j for j, d in enumerate(ds) if d == m]
            if len(cand) > 1:
                empates.append({"iteracion": it, "punto": p, "centroides": cand})
            asign.append(cand[0])
            inercia += m
        nuevos, vacios = [], []
        for j in range(k):
            miembros = [pts[p] for p in range(len(pts)) if asign[p] == j]
            if not miembros:
                vacios.append(j)
                nuevos.append(list(cent[j]))
            else:
                nuevos.append([sum(m[d] for m in miembros) / len(miembros) for d in range(len(pts[0]))])
        historia.append({"iteracion": it, "centroides_antes": [[r6(x) for x in c] for c in antes], "asignaciones": asign,
                         "inercia": r6(inercia), "vacios": vacios})
        cent = nuevos
        if previas is not None and asign == previas:
            convergio = True
            break
        previas = asign
    return {"k": k, "indices_iniciales": list(indices), "historia": historia, "iteraciones": len(historia), "convergio": convergio,
            "inercia_final": historia[-1]["inercia"], "tamanos": [asign.count(j) for j in range(k)],
            "centroides_finales": [[r6(x) for x in c] for c in cent], "_empates": empates}


def caso(pts, indices, inicio_nombre):
    r = kmeans(pts, indices)
    empates = r.pop("_empates")
    return {"k": r["k"], "inicio": inicio_nombre, **{x: r[x] for x in r if x != "k"}}, empates


def build_kmeans(data: dict) -> dict:
    cli = data["analitica"]["clientes"]
    vars_ = data["analitica"]["variables_clustering"]
    mn = {v: min(c[v] for c in cli) for v in vars_}
    mx = {v: max(c[v] for c in cli) for v in vars_}
    pts = [[Fraction(c[v] - mn[v], mx[v] - mn[v]) for v in vars_] for c in cli]
    casos = {}
    for k in (2, 3, 4):
        for nombre, fn in (("primeros", inicio_primeros), ("dispersos", inicio_dispersos)):
            casos[f"K{k}_{nombre}"], _ = caso(pts, fn(pts, k), nombre)

    # Casos especiales construidos a mano (puntos ya en escala [0, 1], coordenadas exactas)
    F = Fraction
    # Grupo vacío: A y B coinciden; ambos son centroides iniciales (0 y 1). Gana el menor índice (empate) y el
    # centroide 1 queda sin puntos: conserva su posición y se informa en `vacios`.
    pv = [[F(0), F(0)], [F(0), F(0)], [F(1), F(1)], [F(1), F(4, 5)]]
    iv = [0, 1, 2]
    rv, ev = caso(pv, iv, "manual")
    # Empate: P2 y P3 están sobre la mediatriz (x = 0.5) entre los centroides iniciales P0 y P1.
    pe = [[F(0), F(0)], [F(1), F(0)], [F(1, 2), F(1, 2)], [F(1, 2), F(1)]]
    ie = [0, 1]
    re_, ee = caso(pe, ie, "manual")
    especiales = {
        "grupo_vacio": {"descripcion": "Puntos 0 y 1 idénticos usados como centroides 0 y 1: el empate favorece al 0 y el 1 queda vacío.",
                        "puntos": [[r6(x) for x in p] for p in pv], "k": len(iv), "indices_iniciales": iv, "resultado": rv, "empates": ev},
        "empate": {"descripcion": "Los puntos 2 y 3 equidistan de los centroides 0 y 1 (x = 0,5): se asignan al de menor índice.",
                   "puntos": [[r6(x) for x in p] for p in pe], "k": len(ie), "indices_iniciales": ie, "resultado": re_, "empates": ee},
        "k_invalidos": [{"k": k, "error": None if k_valido(k, len(pts)) else "K_INVALIDO"} for k in (0, 41, 2.5)],
        "inicio_invalido": [{"indices": ix, "error": "INICIO_INVALIDO" if (len(set(ix)) != len(ix) or any(i < 0 or i >= len(pts) for i in ix)) else None}
                            for ix in ([0, 0], [0, 40], [-1, 3])],
    }
    return {"variables": vars_, "min": mn, "max": mx, "puntos_escalados": [[r6(x) for x in p] for p in pts],
            "casos": casos, "casos_especiales": especiales}


# ----------------------------------------------------------------------------------------------- 6. Árbol
def gini(cnt: list):
    n = sum(cnt)
    return Fraction(1) - sum(Fraction(c, n) ** 2 for c in cnt) if n else Fraction(0)


def conteo(rows: list) -> list:
    return [sum(1 for r in rows if r["abandono"] == 0), sum(1 for r in rows if r["abandono"] == 1)]


def mejor_division(rows: list, vars_: list):
    g0 = gini(conteo(rows))
    mejor = None  # (impureza, variable, umbral)
    for v in vars_:
        xs = sorted({r[v] for r in rows})
        for a, b in zip(xs, xs[1:]):
            u = Fraction(a + b, 2)
            izq = [r for r in rows if r[v] <= u]
            der = [r for r in rows if r[v] > u]
            w = Fraction(len(izq), len(rows)) * gini(conteo(izq)) + Fraction(len(der), len(rows)) * gini(conteo(der))
            if mejor is None or w < mejor[0]:  # estricto: empate -> primera variable y menor umbral
                mejor = (w, v, u)
    if mejor is not None and mejor[0] < g0:
        return mejor
    return None


def construir(rows: list, vars_: list, prof: int, ruta: str, max_prof: int) -> dict:
    cnt = conteo(rows)
    pred = 1 if cnt[1] > cnt[0] else 0
    nodo = {"ruta": ruta, "profundidad": prof, "muestras": len(rows), "clases": cnt, "gini": r6(gini(cnt)), "prediccion": pred,
            "hoja": True, "variable": None, "umbral": None, "izquierda": None, "derecha": None}
    if prof >= max_prof or gini(cnt) == 0:
        return nodo
    div = mejor_division(rows, vars_)
    if div is None:
        return nodo
    _, v, u = div
    nodo.update({"hoja": False, "variable": v, "umbral": r6(u),
                 "izquierda": construir([r for r in rows if r[v] <= u], vars_, prof + 1, ruta + ".izq", max_prof),
                 "derecha": construir([r for r in rows if r[v] > u], vars_, prof + 1, ruta + ".der", max_prof)})
    nodo["_u"] = u  # umbral exacto, se retira antes de escribir
    return nodo


def predecir(nodo: dict, fila: dict) -> dict:
    while not nodo["hoja"]:
        nodo = nodo["izquierda"] if fila[nodo["variable"]] <= nodo["_u"] else nodo["derecha"]
    return nodo


def limpiar(nodo: dict) -> dict:
    nodo.pop("_u", None)
    for k in ("izquierda", "derecha"):
        if nodo[k] is not None:
            limpiar(nodo[k])
    return nodo


def metricas(preds: list) -> dict:
    vp = sum(1 for p in preds if p["real"] == 1 and p["prediccion"] == 1)
    fp = sum(1 for p in preds if p["real"] == 0 and p["prediccion"] == 1)
    fn = sum(1 for p in preds if p["real"] == 1 and p["prediccion"] == 0)
    vn = sum(1 for p in preds if p["real"] == 0 and p["prediccion"] == 0)
    n = len(preds)
    return {"n": n, "vp": vp, "fp": fp, "fn": fn, "vn": vn,
            "accuracy": ratio(vp + vn, n), "precision": ratio(vp, vp + fp), "recall": ratio(vp, vp + fn),
            "accuracy_pct": pct(vp + vn, n), "precision_pct": pct(vp, vp + fp), "recall_pct": pct(vp, vp + fn)}


def build_arbol(data: dict) -> dict:
    a = data["analitica"]
    vars_ = a["variables_clasificacion"]
    cli = a["clientes"]
    ent = [c for c in cli if c["conjunto"] == "entrenamiento"]
    raiz = construir(ent, vars_, 0, "raiz", data["politicas"]["arbol"]["profundidad_maxima"])
    preds = []
    for c in cli:
        h = predecir(raiz, c)
        preds.append({"cliente": c["cliente"], "conjunto": c["conjunto"], "real": c["abandono"], "prediccion": h["prediccion"], "hoja": h["ruta"]})
    limpiar(raiz)
    return {"entrenamiento": len(ent), "prueba": len(cli) - len(ent), "variables": vars_, "arbol": raiz, "predicciones": preds,
            "metricas": {"entrenamiento": metricas([p for p in preds if p["conjunto"] == "entrenamiento"]),
                         "prueba": metricas([p for p in preds if p["conjunto"] == "prueba"])}}


# ----------------------------------------------------------------------------------------------- main
def build() -> dict:
    data = json.loads(SRC.read_text(encoding="utf-8"))
    integ = build_integracion(data)
    base = tabla_base(data, integ)
    agreg = build_agregacion(data, base)
    estrella = build_estrella(data, integ, base)
    integ.pop("_estado")
    return {"_generado_por": "tests/support/c04_reference.py", "join": build_join(data), "integracion": integ, "agregacion": agreg,
            "estrella": estrella, "kmeans": build_kmeans(data), "arbol": build_arbol(data)}


if __name__ == "__main__":
    texto = json.dumps(build(), ensure_ascii=False, indent=1) + "\n"
    if "--check" in sys.argv:
        sys.exit(0 if OUT.exists() and OUT.read_text(encoding="utf-8") == texto else "expected.json desactualizado")
    OUT.write_text(texto, encoding="utf-8", newline="\n")
    print("escrito", OUT.relative_to(ROOT))
