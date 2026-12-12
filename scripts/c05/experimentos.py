"""Experimentos con scikit-learn de la Clase 05 (Fase 3D): E0-E7, I1-I3, ventanas de monitoreo e Isolation Forest.

Lee tests/fixtures/c05/dataset.json (NO regenera datos) y escribe:
  - tests/fixtures/c05/experimentos.json   (artefacto completo; versiones en la cabecera)
  - clases/05/experimentos-datos.js        (window.C05Experiments: predicciones como cadena 0/1, probabilidades a 4 decimales)
  - tmp/c05/datos/resumen-efectos.json     (resumen INFORMATIVO de efectos; no es artefacto del repositorio)

Es el resultado de modelos entrenados, no una referencia: las métricas publicadas salen de expected.json (§0 de la
especificación). Requiere scikit-learn (versiones de requirements-notebooks.txt); no se ejecuta en CI.

Uso: python scripts/c05/experimentos.py [--check]
  --check regenera en memoria y compara con lo versionado: predicciones exactas, probabilidades con tolerancia 1e-5
  (1,5e-4 en el .js, que redondea a 4 decimales). Sale con código distinto de 0 si difiere.

Aserciones de diseño que dependen del modelo (si falla una, se ajusta un parámetro documentado de
dataset.json._generacion.parametros, nunca se busca otra semilla): B6 (margen |p-0,5| >= 1e-5), W1 sin degradación,
W4 con degradación y PSI bajo, W2/W3/W5 con alerta de datos.
"""
import importlib.util
import json
import math
import platform
import sys
import warnings
from pathlib import Path

import numpy as np
import pandas as pd
import scipy
import sklearn
from sklearn.ensemble import IsolationForest
from sklearn.exceptions import ConvergenceWarning
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

ROOT = Path(__file__).resolve().parents[2]
DATASET = ROOT / "tests" / "fixtures" / "c05" / "dataset.json"
SALIDA = ROOT / "tests" / "fixtures" / "c05" / "experimentos.json"
BROWSER = ROOT / "clases" / "05" / "experimentos-datos.js"
RESUMEN = ROOT / "tmp" / "c05" / "datos" / "resumen-efectos.json"

_spec = importlib.util.spec_from_file_location("c05_build_fixture", ROOT / "tests" / "support" / "c05_build_fixture.py")
gen = importlib.util.module_from_spec(_spec)
sys.modules["c05_build_fixture"] = gen
_spec.loader.exec_module(gen)  # solo para volcar() y psi()/ks(); no se regenera ningún dato

MARGEN = 1e-5
NUMERICAS = ["consumo_mensual", "tickets_6m", "meses_antiguedad", "pagos_tardios"]
ORDEN_ML = ["E0", "E1", "E1r", "E2", "E3", "E3r", "E4", "E5", "E6", "E7", "I1", "I2", "I3"]
IF_CORRIDAS = [(0.02, 0), (0.05, 0), (0.08, 0), (0.08, 1), (0.08, 2)]


def versiones():
    return {"python": platform.python_version(), "scikit_learn": sklearn.__version__, "numpy": np.__version__,
            "pandas": pd.__version__, "scipy": scipy.__version__}


# ------------------------------------------------------------------ transformaciones por listas de cambios
def aplicar(cambios, base, ids_ent, ids_pru):
    recs = {k: dict(v) for k, v in base.items()}
    ent, pru = list(ids_ent), list(ids_pru)
    for clave, valor in cambios.items():
        if clave == "tickets_6m_a_nulo":
            for i in valor:
                recs[i]["tickets_6m"] = None
        elif clave in ("pagos_tardios", "meses_antiguedad", "consumo_mensual"):
            for i, v in valor.items():
                recs[i][clave] = v
        elif clave == "abandono_a_0":
            for i in valor:
                recs[i]["abandono"] = 0
        elif clave == "abandono_a_1":
            for i in valor:
                recs[i]["abandono"] = 1
        elif clave == "copias_adicionales":
            for i, n in valor.items():
                ent.extend([i] * n)
        elif clave == "deduplicar_por":
            assert valor == "id"
            vistos, nuevo = set(), []
            for i in ent:
                if i not in vistos:
                    vistos.add(i)
                    nuevo.append(i)
            ent = nuevo
        elif clave == "excluir":
            fuera = set(valor)
            ent = [i for i in ent if i not in fuera]
        elif clave == "meses_antiguedad_dividir_30":
            for i in valor:
                m = recs[i]["meses_antiguedad"]
                assert m % 30 == 0, f"{i}: {m} no es múltiplo de 30"
                recs[i]["meses_antiguedad"] = m // 30
        else:
            raise SystemExit(f"cambio desconocido en el dataset: {clave}")
    return recs, ent, pru


def matriz(recs, ids, columnas):
    return np.array([[np.nan if recs[i][c] is None else float(recs[i][c]) for c in columnas] for i in ids], dtype=float)


def firma(recs, ids, columnas):
    return [(i, tuple(recs[i][c] for c in columnas) + (recs[i]["abandono"],)) for i in ids]


def redondear(x, d):
    return [round(float(v), d) for v in x]


# ------------------------------------------------------------------ metricas informativas (regla del §0)
def matriz_confusion(y, pred):
    vp = sum(1 for a, b in zip(y, pred) if a == 1 and b == 1)
    fp = sum(1 for a, b in zip(y, pred) if a == 0 and b == 1)
    fn = sum(1 for a, b in zip(y, pred) if a == 1 and b == 0)
    vn = sum(1 for a, b in zip(y, pred) if a == 0 and b == 0)
    return vp, fp, fn, vn


def metricas(y, pred):
    vp, fp, fn, vn = matriz_confusion(y, pred)
    n = vp + fp + fn + vn
    p = vp / (vp + fp) if vp + fp else None
    r = vp / (vp + fn) if vp + fn else None
    f1 = None if p is None or r is None else (0.0 if p + r == 0 else 2 * p * r / (p + r))
    return {"accuracy": (vp + vn) / n, "precision": p, "recall": r, "f1": f1, "vp": vp, "fp": fp, "fn": fn, "vn": vn}


def auc(y, p):
    """AUC exacta por rangos medios; None si falta una clase."""
    n1 = sum(y)
    n0 = len(y) - n1
    if n1 == 0 or n0 == 0:
        return None
    orden = sorted(range(len(p)), key=lambda i: p[i])
    rangos = [0.0] * len(p)
    i = 0
    while i < len(orden):
        j = i
        while j + 1 < len(orden) and p[orden[j + 1]] == p[orden[i]]:
            j += 1
        for k in range(i, j + 1):
            rangos[orden[k]] = (i + j) / 2 + 1
        i = j + 1
    suma = sum(rangos[k] for k in range(len(p)) if y[k] == 1)
    return (suma - n1 * (n1 + 1) / 2) / (n1 * n0)


# ------------------------------------------------------------------ entrenamiento
def entrenar(recs, ent, columnas, con_indicador):
    X = matriz(recs, ent, columnas)
    y = np.array([recs[i]["abandono"] for i in ent])
    imp = SimpleImputer(strategy="median", add_indicator=con_indicador)
    pipe = Pipeline([("imp", imp), ("esc", StandardScaler()),
                     ("lr", LogisticRegression(max_iter=1000, random_state=0))])
    with warnings.catch_warnings():
        warnings.simplefilter("error", ConvergenceWarning)
        pipe.fit(X, y)
    cols_modelo = list(columnas)
    indicadores = []
    if con_indicador:
        indicadores = [columnas[k] for k in imp.indicator_.features_]
        cols_modelo += ["ind_" + c for c in indicadores]
    return pipe, cols_modelo, indicadores, X, y


def descripcion_modelo(pipe, columnas, cols_modelo, indicadores, X, y, ent):
    imp, esc, lr = pipe.named_steps["imp"], pipe.named_steps["esc"], pipe.named_steps["lr"]
    return {
        "n_entrenamiento": len(ent),
        "prevalencia_entrenamiento": round(float(np.mean(y)), 6),
        "nulos_entrenamiento": {c: int(np.isnan(X[:, k]).sum()) for k, c in enumerate(columnas)},
        "columnas_modelo": cols_modelo,
        "imputador": {"estrategia": "median", "estadisticos": {c: round(float(imp.statistics_[k]), 6) for k, c in enumerate(columnas)},
                      "indicadores": indicadores},
        "escalador": {"media": [round(float(v), 12) for v in esc.mean_], "escala": [round(float(v), 12) for v in esc.scale_]},
        "coeficientes": [round(float(v), 12) for v in lr.coef_[0]],
        "intercepto": round(float(lr.intercept_[0]), 12),
    }


def predecir(pipe, X, etiqueta):
    p = pipe.predict_proba(X)[:, 1]
    cerca = np.where(np.abs(p - 0.5) < MARGEN)[0]
    if len(cerca):
        raise SystemExit(f"B6: {etiqueta} tiene {len(cerca)} filas con |p-0,5| < 1e-5 (posiciones {list(cerca)[:5]}); "
                         "ajuste un parámetro documentado de dataset.json._generacion.parametros")
    return redondear(p, 6), [int(v >= 0.5) for v in p]


# ------------------------------------------------------------------ construccion
def construir():
    ds = json.loads(DATASET.read_text(encoding="utf-8"))
    ml = ds["ml"]
    cols = ml["columnas"]
    base = {}
    for f in ml["clientes"]:
        r = dict(zip(cols, f))
        base[r["id"]] = r
    ids_ent = [i for i, r in base.items() if r["conjunto"] == "entrenamiento"]
    ids_pru = [i for i, r in base.items() if r["conjunto"] == "prueba"]
    y_prueba = [base[i]["abandono"] for i in ids_pru]
    exps = ml["experimentos"]
    salida, identidades, modelos = {}, {}, {}
    firma_e0 = None
    for ident in ORDEN_ML + ["E4r", "E6r"]:
        e = exps[ident]
        recs, ent, pru = aplicar(e["cambios"], base, ids_ent, ids_pru)
        columnas = NUMERICAS + e["columnas_extra"]
        if not e["reentrena"] and "identidad_con" in e:
            igual = firma(recs, ent, NUMERICAS) == firma_e0
            identidades[ident] = {"identico_a": e["identidad_con"], "n_filas": len(ent), "identico": igual}
            if not igual:
                raise SystemExit(f"{ident} debería ser idéntico a {e['identidad_con']} y no lo es")
            continue
        if e["reentrena"]:
            pipe, cols_modelo, indicadores, X, y = entrenar(recs, ent, columnas, e["imputador_con_indicador"])
            modelos[ident] = pipe
            desc = descripcion_modelo(pipe, columnas, cols_modelo, indicadores, X, y, ent)
            if ident == "E0":
                firma_e0 = firma(recs, ent, NUMERICAS)
            usa = ident
        else:
            pipe, desc, usa = modelos[e["modelo"]], {}, e["modelo"]
        probs, preds = predecir(pipe, matriz(recs, pru, columnas), ident)
        salida[ident] = {"titulo": e["titulo"], "reentrena": e["reentrena"], "usa_modelo": usa,
                         "conjunto_modificado": e["conjunto_modificado"], "n_prueba": len(pru), **desc,
                         "probabilidades": probs, "predicciones": preds}
    # mediana del conjunto completo (solo informativa, para mostrar la fuga de imputacion)
    completa = {c: round(float(np.median([base[i][c] for i in base])), 6) for c in NUMERICAS}

    # ---- monitoreo
    e0 = modelos["E0"]
    ref_probs = redondear(e0.predict_proba(matriz({i: base[i] for i in ids_ent}, ids_ent, NUMERICAS))[:, 1], 6)
    mon = ds["monitoreo"]
    cw = mon["columnas"]
    ventanas, ventanas_js = {}, {}
    ref_cols = {n: [base[i][n] for i in ids_ent] for n in gen.VARIABLES_MONITOREO}
    for w, v in mon["ventanas"].items():
        filas = [dict(zip(cw, f)) for f in v["filas"]]
        X = np.array([[np.nan if r[c] is None else float(r[c]) for c in NUMERICAS] for r in filas], dtype=float)
        probs, preds = predecir(e0, X, w)
        ventanas[w] = {"n": len(filas), "con_etiquetas": v["con_etiquetas"], "probabilidades": probs, "predicciones": preds}

    # ---- Isolation Forest sobre (valor, consumo_gb) sin escalar
    ev = ds["anomalias"]["eventos"]
    Xa = np.array([[e[1], e[2]] for e in ev], dtype=float)
    iforest = []
    for c, rs in IF_CORRIDAS:
        m = IsolationForest(n_estimators=200, contamination=c, random_state=rs).fit(Xa)
        pred = m.predict(Xa)
        iforest.append({"contaminacion": c, "random_state": rs, "n_estimators": 200, "offset": round(float(m.offset_), 6),
                        "n_senalados": int((pred == -1).sum()),
                        "ids_senalados": [ev[k][0] for k in range(len(ev)) if pred[k] == -1],
                        "puntuaciones": redondear(m.score_samples(Xa), 6)})

    art = {
        "_descripcion": "Resultado de modelos scikit-learn entrenados sobre tests/fixtures/c05/dataset.json (Clase 05). No es una referencia ni guarda métricas: las métricas salen de expected.json aplicando el §0 de la especificación.",
        "versiones": versiones(), "semilla_modelo": 0, "umbral": 0.5, "margen_umbral": MARGEN,
        "ids_prueba": ids_pru,
        "ml": {"experimentos": salida, "identidades": identidades, "mediana_completa_referencia": completa},
        "monitoreo": {"referencia": {"n": len(ids_ent), "modelo": "E0", "probabilidades_entrenamiento": ref_probs},
                      "ventanas": ventanas},
        "anomalias": {"nota": "Isolation Forest(n_estimators=200, contamination=c, random_state=rs) sobre (valor, consumo_gb) sin escalar; artefacto precalculado, la interfaz no lo recalcula.",
                      "isolation_forest": iforest},
    }
    resumen = resumir(ds, base, ids_pru, y_prueba, salida, ventanas, iforest, ref_cols)
    verificar_diseno(resumen)
    # ---- copia para el navegador (B9)
    js = {"_nota": "Generado por scripts/c05/experimentos.py. Predicciones como cadena 0/1 en el orden de ml.clientes con conjunto = prueba; probabilidades a 4 decimales (monitoreo a 6).",
          "versiones": art["versiones"], "umbral": 0.5,
          "ml": {"experimentos": {k: {kk: (("".join(map(str, vv)) if kk == "predicciones" else
                                            [round(x, 4) for x in vv] if kk == "probabilidades" else vv))
                                    for kk, vv in v.items() if kk != "nulos_entrenamiento"} for k, v in salida.items()},
                 "identidades": identidades, "mediana_completa_referencia": completa},
          "monitoreo": {"referencia": art["monitoreo"]["referencia"],
                        "ventanas": {w: {"n": v["n"], "con_etiquetas": v["con_etiquetas"],
                                         "predicciones": "".join(map(str, v["predicciones"])),
                                         "probabilidades": v["probabilidades"]} for w, v in ventanas.items()}},
          "anomalias": art["anomalias"]}
    return art, js, resumen


def resumir(ds, base, ids_pru, y, salida, ventanas, iforest, ref_cols):
    e0p = salida["E0"]["predicciones"]
    m0 = metricas(y, e0p)
    filas = {}
    for k in ORDEN_ML:
        s = salida[k]
        m = metricas(y, s["predicciones"])
        ee = math.sqrt(m["accuracy"] * (1 - m["accuracy"]) / len(y))
        cambios = sum(1 for a, b in zip(s["predicciones"], e0p) if a != b)
        emp = sum(1 for a, b, t in zip(s["predicciones"], e0p, y) if b == t and a != t)
        mej = sum(1 for a, b, t in zip(s["predicciones"], e0p, y) if b != t and a == t)
        filas[k] = {**{q: (None if v is None else round(v, 4)) for q, v in m.items() if q in ("accuracy", "precision", "recall", "f1")},
                    "auc": round(auc(y, s["probabilidades"]), 4), "positivos_predichos": sum(s["predicciones"]),
                    "cambios": cambios, "empeoran": emp, "mejoran": mej, "ee": round(ee, 4),
                    "delta_accuracy": round(m["accuracy"] - m0["accuracy"], 4),
                    "dentro_del_ruido": abs(m["accuracy"] - m0["accuracy"]) < 2 * ee}
    f1_ref = m0["f1"]
    ventana = {}
    for w, v in ventanas.items():
        fil = ds["monitoreo"]["ventanas"][w]["filas"]
        cw = ds["monitoreo"]["columnas"]
        j = cw.index("abandono")
        est = gen.estadisticos_ventana(ref_cols, fil, {n: i for i, n in enumerate(cw)})
        item = {"psi_consumo": round(est["consumo_mensual"]["psi"], 4), "psi_tickets": round(est["tickets_6m"]["psi"], 4),
                "ks_consumo": round(est["consumo_mensual"]["ks"], 4), "ks_tickets": round(est["tickets_6m"]["ks"], 4),
                "nulos_consumo": round(est["consumo_mensual"]["tasa_nulos"], 4),
                "nulos_tickets": round(est["tickets_6m"]["tasa_nulos"], 4),
                "positivos_predichos": round(sum(v["predicciones"]) / v["n"], 4)}
        if v["con_etiquetas"]:
            yw = [f[j] for f in fil]
            mw = metricas(yw, v["predicciones"])
            item.update({"accuracy": round(mw["accuracy"], 4), "precision": None if mw["precision"] is None else round(mw["precision"], 4),
                         "recall": None if mw["recall"] is None else round(mw["recall"], 4),
                         "f1": None if mw["f1"] is None else round(mw["f1"], 4),
                         "auc": round(auc(yw, v["probabilidades"]), 4),
                         "caida_f1": None if mw["f1"] is None else round(f1_ref - mw["f1"], 4)})
        item["alerta_datos"] = max(item["psi_consumo"], item["psi_tickets"]) > 0.25 or max(item["nulos_consumo"], item["nulos_tickets"]) > 0.05
        ventana[w] = item
    inter = {}
    for c, rs in ((0.08, 0), (0.08, 1), (0.08, 2)):
        inter[rs] = set(next(x for x in iforest if x["contaminacion"] == c and x["random_state"] == rs)["ids_senalados"])
    ref = {e[0]: e[3] for e in ds["anomalias"]["eventos"]}
    if_res = []
    for x in iforest:
        s = x["ids_senalados"]
        if_res.append({"contaminacion": x["contaminacion"], "random_state": x["random_state"], "n_senalados": len(s),
                       "errores": sum(1 for i in s if ref[i] == "error"), "legitimas": sum(1 for i in s if ref[i] == "anomalia_legitima"),
                       "normales": sum(1 for i in s if ref[i] == "normal"), "ids": s})
    return {"f1_E0_prueba": None if f1_ref is None else round(f1_ref, 4), "prueba_E0": {k: (round(v, 4) if isinstance(v, float) else v) for k, v in m0.items()},
            "ml": filas, "ventanas": ventana, "isolation_forest": if_res,
            "if_c008_ids_distintos_entre_semillas": sorted(set.union(*inter.values()) - set.intersection(*inter.values()))}


def verificar_diseno(r):
    problemas = []
    v = r["ventanas"]
    if v["W1"]["alerta_datos"] or (v["W1"]["caida_f1"] is not None and v["W1"]["caida_f1"] > 0.10):
        problemas.append(f"W1 debe estar sin señales: {v['W1']}")
    for w in ("W2", "W3", "W5"):
        if not v[w]["alerta_datos"]:
            problemas.append(f"{w} debe tener alerta de datos")
    if v["W4"]["alerta_datos"]:
        problemas.append("W4 no debe tener alerta de datos (PSI bajo, sin nulos)")
    if v["W4"]["caida_f1"] is None or v["W4"]["caida_f1"] <= 0.10:
        problemas.append(f"W4 debe mostrar degradación (caída de F1 > 0,10): {v['W4']['caida_f1']}")
    if problemas:
        raise SystemExit("ASERCIONES DE DISEÑO DEL MODELO FALLIDAS (ajuste un parámetro documentado, no la semilla):\n  - "
                         + "\n  - ".join(problemas))


# ------------------------------------------------------------------ comparacion y salida
def comparar(a, b, tol, ruta="$"):
    if isinstance(a, dict) and isinstance(b, dict):
        if set(a) != set(b):
            return f"{ruta}: claves distintas {sorted(set(a) ^ set(b))[:5]}"
        for k in a:
            if k == "versiones":
                continue
            m = comparar(a[k], b[k], tol, f"{ruta}.{k}")
            if m:
                return m
        return None
    if isinstance(a, list) and isinstance(b, list):
        if len(a) != len(b):
            return f"{ruta}: longitud {len(a)} != {len(b)}"
        for i, (x, y) in enumerate(zip(a, b)):
            m = comparar(x, y, tol, f"{ruta}[{i}]")
            if m:
                return m
        return None
    if isinstance(a, bool) or isinstance(b, bool) or a is None or b is None or isinstance(a, str) or isinstance(b, str):
        return None if a == b else f"{ruta}: {a!r} != {b!r}"
    if isinstance(a, int) and isinstance(b, int):
        return None if a == b else f"{ruta}: {a} != {b}"
    return None if abs(a - b) <= tol else f"{ruta}: {a} != {b} (tol {tol})"


def leer_js(ruta):
    t = ruta.read_text(encoding="utf-8")
    return json.loads(t[t.index("window.C05Experiments = ") + len("window.C05Experiments = "):].rstrip().rstrip(";"))


def main():
    art, js, resumen = construir()
    if "--check" in sys.argv:
        errores = []
        for ruta, obj, tol, leer in ((SALIDA, art, 1e-5, lambda r: json.loads(r.read_text(encoding="utf-8"))),
                                      (BROWSER, js, 1.5e-4, leer_js)):
            if not ruta.exists():
                errores.append(f"falta {ruta.relative_to(ROOT)}")
                continue
            m = comparar(leer(ruta), json.loads(json.dumps(obj)), tol)
            if m:
                errores.append(f"{ruta.relative_to(ROOT)}: {m}")
        sv = leer_js(BROWSER)["versiones"] if BROWSER.exists() else {}
        if sv != versiones():
            print("aviso: versiones distintas de las del artefacto:", sv, "vs", versiones())
        if errores:
            sys.exit("experimentos no coinciden:\n  " + "\n  ".join(errores))
        print("OK: experimentos.json y experimentos-datos.js coinciden (predicciones exactas, probabilidades dentro de tolerancia)")
        return
    texto = gen.volcar(art) + "\n"
    textojs = gen.texto_navegador(gen.volcar(js) + "\n", "experimentos.json", "C05Experiments", "scripts/c05/experimentos.py")
    for ruta, cont in ((SALIDA, texto), (BROWSER, textojs)):
        ruta.parent.mkdir(parents=True, exist_ok=True)
        ruta.write_bytes(cont.encode("utf-8"))
        print("escrito", ruta.relative_to(ROOT), f"{len(cont.encode('utf-8'))} bytes")
    RESUMEN.parent.mkdir(parents=True, exist_ok=True)
    RESUMEN.write_bytes((json.dumps(resumen, ensure_ascii=False, indent=1) + "\n").encode("utf-8"))
    print("escrito", RESUMEN.relative_to(ROOT))


if __name__ == "__main__":
    main()
