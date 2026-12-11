"""Cálculo de referencia independiente de la Clase 03 (Python estándar, sin pandas).

Lee tests/fixtures/c03/dataset.json y escribe tests/fixtures/c03/expected.json con los conteos e
indicadores que deben reproducir las simulaciones (JavaScript), el notebook (pandas), la guía y las
preguntas. Uso: python tests/support/c03_reference.py [--check]
"""
from __future__ import annotations

import json
import re
import sys
from decimal import ROUND_HALF_UP, Decimal
from fractions import Fraction
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "tests/fixtures/c03/dataset.json"
OUT = ROOT / "tests/fixtures/c03/expected.json"

INT_RE = re.compile(r"^\d+$")
NUM_RE = re.compile(r"^[+-]?(\d+\.?\d*|\.\d+)$")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
ID_RE = re.compile(r"^C\d{2}$")


def missing(v) -> bool:
    return v is None or (isinstance(v, str) and v.strip() == "")


def num(v):
    return float(v) if isinstance(v, str) and NUM_RE.match(v.strip()) else None


def pct(a: int, b: int):
    """Porcentaje con un decimal, redondeo mitad hacia arriba sobre la fracción exacta; None si b = 0."""
    if b == 0:
        return None
    f = Fraction(100 * a, b)
    return float((Decimal(f.numerator) / Decimal(f.denominator)).quantize(Decimal("0.1"), rounding=ROUND_HALF_UP))


def valid(col: str, v: str, dom: dict) -> bool:
    v = v.strip()
    if col in dom:
        return v in dom[col]
    if col == "customerID":
        return bool(ID_RE.match(v))
    if col == "tenure":
        return bool(INT_RE.match(v))
    if col == "MonthlyCharges":
        n = num(v)
        return n is not None and n > 0
    if col == "TotalCharges":
        n = num(v)
        return n is not None and n >= 0
    if col == "email":
        return bool(EMAIL_RE.match(v))
    raise KeyError(col)


def label(i: int, row: dict, rows: list) -> str:
    """Identificador legible de una fila: el id, con sufijo si la clave se repite (C07, C07·2)."""
    cid = row["customerID"]
    previous = sum(1 for r in rows[:i] if r["customerID"] == cid)
    return cid if previous == 0 else f"{cid}·{previous + 1}"


def evaluate(rows: list, data: dict) -> dict:
    mand, dom = data["columnas_obligatorias"], data["dominios"]
    ref = {r["customerID"]: r for r in data["referencia"]["registros"]}
    ids = [label(i, r, rows) for i, r in enumerate(rows)]

    # Completitud: celdas obligatorias presentes / celdas obligatorias.
    faltantes = [(ids[i], c) for i, r in enumerate(rows) for c in mand if missing(r[c])]
    celdas = len(rows) * len(mand)
    por_columna = {c: {"presentes": sum(not missing(r[c]) for r in rows), "registros": len(rows),
                       "indicador": pct(sum(not missing(r[c]) for r in rows), len(rows))} for c in mand}
    completos = [ids[i] for i, r in enumerate(rows) if not any(missing(r[c]) for c in mand)]

    # Validez: sobre celdas presentes; las faltantes no son evaluables.
    invalidas = [(ids[i], c, r[c]) for i, r in enumerate(rows) for c in mand if not missing(r[c]) and not valid(c, r[c], dom)]
    presentes = celdas - len(faltantes)

    # Consistencia R1: tenure 0 -> TotalCharges 0; tenure >= 1 -> TotalCharges >= MonthlyCharges.
    cons_eval, cons_fail, cons_ne = [], [], []
    for i, r in enumerate(rows):
        t, m, tot = r["tenure"], r["MonthlyCharges"], r["TotalCharges"]
        ok_inputs = all(not missing(x) for x in (t, m, tot)) and valid("tenure", t, dom) and valid("MonthlyCharges", m, dom) and valid("TotalCharges", tot, dom)
        if not ok_inputs:
            cons_ne.append(ids[i]); continue
        cons_eval.append(ids[i])
        t, m, tot = int(t), num(m), num(tot)
        conforme = (tot == 0) if t == 0 else (tot >= m)
        if not conforme:
            cons_fail.append(ids[i])

    # Exactitud frente a la referencia: Contract y MonthlyCharges deben coincidir.
    exact_ok, exact_fail, sin_verificar, detalle = [], [], [], []
    por_atributo = {"Contract": [0, 0], "MonthlyCharges": [0, 0]}
    for i, r in enumerate(rows):
        rr = ref.get(r["customerID"])
        if rr is None:
            sin_verificar.append(ids[i]); continue
        diffs = []
        c_ok = (r["Contract"] or "").strip() == rr["Contract"]
        m_val = num(r["MonthlyCharges"]) if not missing(r["MonthlyCharges"]) else None
        m_ok = m_val is not None and round(m_val, 2) == round(rr["MonthlyCharges"], 2)
        por_atributo["Contract"][0] += 1; por_atributo["Contract"][1] += c_ok
        por_atributo["MonthlyCharges"][0] += 1; por_atributo["MonthlyCharges"][1] += m_ok
        if not c_ok:
            diffs.append({"columna": "Contract", "lote": r["Contract"], "referencia": rr["Contract"]})
        if not m_ok:
            diffs.append({"columna": "MonthlyCharges", "lote": r["MonthlyCharges"], "referencia": f'{rr["MonthlyCharges"]:.2f}'})
        (exact_fail if diffs else exact_ok).append(ids[i])
        if diffs:
            detalle.append({"id": ids[i], "diferencias": diffs})

    # Unicidad de la clave.
    claves = [r["customerID"] for r in rows]
    distintas = len(set(claves))
    conflicto = [ids[i] for i, r in enumerate(rows) if claves.count(r["customerID"]) > 1]

    return {
        "registros": len(rows),
        "completitud": {"celdas": celdas, "presentes": presentes, "faltantes": [list(x) for x in faltantes],
                        "indicador": pct(presentes, celdas), "por_columna": por_columna,
                        "registros_completos": len(completos), "indicador_registros": pct(len(completos), len(rows))},
        "validez": {"evaluadas": presentes, "conformes": presentes - len(invalidas), "no_evaluables": len(faltantes),
                    "invalidas": [list(x) for x in invalidas], "indicador": pct(presentes - len(invalidas), presentes)},
        "consistencia": {"regla": "tenure = 0 -> TotalCharges = 0; tenure >= 1 -> TotalCharges >= MonthlyCharges",
                         "evaluados": len(cons_eval), "conformes": len(cons_eval) - len(cons_fail), "no_conformes": cons_fail,
                         "no_evaluables": cons_ne, "indicador": pct(len(cons_eval) - len(cons_fail), len(cons_eval))},
        "exactitud": {"verificables": len(exact_ok) + len(exact_fail), "confirmados": exact_ok, "discrepancias": exact_fail,
                      "sin_verificar": sin_verificar, "detalle": detalle,
                      "indicador": pct(len(exact_ok), len(exact_ok) + len(exact_fail)),
                      "cobertura": pct(len(exact_ok) + len(exact_fail), len(rows)),
                      "por_atributo": {k: {"verificables": v[0], "coinciden": v[1], "indicador": pct(v[1], v[0])} for k, v in por_atributo.items()}},
        "unicidad": {"registros": len(rows), "claves_distintas": distintas, "indicador": pct(distintas, len(rows)), "filas_en_conflicto": conflicto},
        "opcional_telefono": {"presentes": sum(not missing(r["telefono"]) for r in rows), "indicador": pct(sum(not missing(r["telefono"]) for r in rows), len(rows))},
    }


def remediate(data: dict) -> tuple[list, list]:
    rows = [dict(r) for r in data["lote"]]
    plan = data["remediacion"]
    for fix in plan["corregir"]:
        hits = [r for r in rows if r["customerID"] == fix["customerID"]]
        assert len(hits) == 1, fix
        hits[0][fix["columna"]] = fix["nuevo"]
    aislar = {a["customerID"] for a in plan["aislar"]}
    cuarentena = [r for r in rows if r["customerID"] in aislar]
    return [r for r in rows if r["customerID"] not in aislar], cuarentena


def integrity(data: dict) -> dict:
    clientes = {r["customerID"] for r in data["lote"]}
    mensual = {}
    for r in data["lote"]:
        if not missing(r["MonthlyCharges"]) and num(r["MonthlyCharges"]) is not None:
            mensual.setdefault(r["customerID"], num(r["MonthlyCharges"]))
    fac = data["facturas"]
    nulas = [f["factura"] for f in fac if f["customerID"] is None]
    evaluadas = [f for f in fac if f["customerID"] is not None]
    huerfanas = [f["factura"] for f in evaluadas if f["customerID"] not in clientes]
    dominio = [f["factura"] for f in fac if not f["monto"] > 0]
    negocio = [f["factura"] for f in evaluadas if f["customerID"] in mensual and f["monto"] > 0 and round(f["monto"], 2) != round(mensual[f["customerID"]], 2)]
    pk = [f["factura"] for f in fac]
    claves = [r["customerID"] for r in data["lote"]]
    return {
        "facturas": len(fac),
        "pk_facturas_unica": len(set(pk)) == len(pk),
        "pk_clientes": {"registros": len(claves), "distintas": len(set(claves)), "duplicadas": sorted({c for c in claves if claves.count(c) > 1})},
        "fk_nula": nulas,
        "fk_evaluadas": len(evaluadas),
        "fk_validas": len(evaluadas) - len(huerfanas),
        "huerfanas": huerfanas,
        "integridad_referencial": pct(len(evaluadas) - len(huerfanas), len(evaluadas)),
        "dominio_monto_positivo": dominio,
        "regla_negocio_monto_igual_cargo": negocio,
    }


def monitoring(data: dict) -> dict:
    mon, out = data["monitoreo"], []
    u = mon["umbrales"]
    for l in mon["lotes"]:
        ind = {"completitud_email": pct(l["email_presentes"], l["registros"]),
               "integridad_referencial": pct(l["fk_validas"], l["fk_evaluadas"]),
               "validez_contract": pct(l["contract_validos"], l["registros"])}
        exact = {"completitud_email": Fraction(l["email_presentes"], l["registros"]) * 100,
                 "integridad_referencial": Fraction(l["fk_validas"], l["fk_evaluadas"]) * 100,
                 "validez_contract": Fraction(l["contract_validos"], l["registros"]) * 100}
        breaches = [k for k in u if exact[k] < Fraction(str(u[k]))]
        out.append({"lote": l["lote"], "fecha": l["fecha"], **ind, "incumple": breaches})
    return {"lotes": out, "lotes_con_incumplimiento": [x["lote"] for x in out if x["incumple"]]}


def gates(result: dict, umbrales: dict) -> dict:
    vals = {"completitud": result["completitud"]["indicador"], "validez": result["validez"]["indicador"],
            "consistencia": result["consistencia"]["indicador"], "exactitud": result["exactitud"]["indicador"],
            "unicidad": result["unicidad"]["indicador"]}
    return {k: {"indicador": v, "minimo": umbrales[k]["minimo"], "criticidad": umbrales[k]["criticidad"],
                "resultado": "PASS" if v is not None and v >= umbrales[k]["minimo"] else "FAIL"} for k, v in vals.items()}


def build() -> dict:
    data = json.loads(SRC.read_text(encoding="utf-8"))
    antes = evaluate(data["lote"], data)
    limpio, cuarentena = remediate(data)
    despues = evaluate(limpio, data)
    u = data["umbrales_ilustrativos"]
    return {"_generado_por": "tests/support/c03_reference.py", "antes": antes, "despues": despues,
            "cuarentena": [r["customerID"] for r in cuarentena], "gates_antes": gates(antes, u), "gates_despues": gates(despues, u),
            "integridad": integrity(data), "monitoreo": monitoring(data)}


if __name__ == "__main__":
    text = json.dumps(build(), ensure_ascii=False, indent=2) + "\n"
    if "--check" in sys.argv:
        sys.exit(0 if OUT.read_text(encoding="utf-8") == text else "expected.json desactualizado")
    OUT.write_text(text, encoding="utf-8")
    print("escrito", OUT.relative_to(ROOT))
