"""Referencia independiente de la Clase 05 (Python estándar, `fractions` y `hashlib`; sin numpy, pandas ni sklearn).

Lee tests/fixtures/c05/dataset.json, tests/fixtures/c05/experimentos.json y el JSON de
clases/05/experimentos-datos.js, y escribe tests/fixtures/c05/expected.json según
docs/fases/03d/esquema-expected.md. No reutiliza `esperado_diseno` como resultado: solo lo compara al final
(las discrepancias se imprimen en stderr y no alteran el archivo).
Uso: python tests/support/c05_reference.py [--check]
(--check regenera en memoria y compara byte a byte con el expected.json versionado; código != 0 si difiere).
Si alguna verificación B5 falla (medianas, escalador, recomputación, predicciones, identidades) o un vector
SHA-256/canon no coincide, el programa sale con código 1 y NO escribe nada.

Aritmética: valores de entrada con Fraction(str(v)) (nunca Fraction(float)); cuantiles con posición entera (B13);
z sin raíz; IQR, KS y métricas exactos. Determinismo entre plataformas (Fase 4, OPT-01): exp y log no usan la libm
(math.exp/math.log difieren en el último bit entre UCRT de Windows y glibc); se calculan con `decimal` a 50 dígitos
y se convierten una sola vez a float. El PSI se acumula entero en Decimal. Las demás operaciones son las básicas
de IEEE 754 y math.sqrt, con redondeo correcto en toda plataforma. Los números se publican
sin redondear (float de la fracción). Salida: json.dumps(ensure_ascii=False, indent=1, sort_keys=True) + "\\n".

ESQUEMA (claves de primer nivel: _meta, metricas_limite, ml, anomalias, monitoreo, cadena, adquisicion)
---------------------------------------------------------------------------------------------------
_meta = {generador, sha256_entradas: {dataset, experimentos, experimentos_datos_js}}
metricas_limite = [{id, vp, fp, fn, vn, accuracy, precision, recall, f1}]   (8 casos)
ml = {umbral,
      experimentos[id] = {vp, fp, fn, vn, positivos_predichos, accuracy, precision, recall, f1,
                          accuracy_frac|precision_frac|recall_frac: {num, den} | null, error_estandar_accuracy,
                          auc, comparacion: {cambios, empeoran, mejoran}},      id en E0..E7, I1..I3 (13)
      umbrales[id]["0.3"|"0.4"|"0.6"|"0.7"] = {vp, fp, fn, vn, precision, recall, f1},
      verificaciones[id] = {n_entrenamiento, prevalencia_entrenamiento, mediana_entrenamiento{col},
                            mediana_completa_referencia{col}, medianas_coinciden, escalador_coincide,
                            recomputacion_max_dif, predicciones_coinciden, probabilidades_navegador_max_dif},
      identidades = {E4r, E6r}}
anomalias = {eventos|limpio: {reglas: {ids, por_regla{nombre}}, z[k]: {media, varianza, ids, avisos},
                              iqr[k]: {q1, q3, iqr, ids}},
             metricas[metodo] = {n_alertas, recall_errores: {valor, num, den}, alertas_sobre_legitimas,
                                 falsos_positivos_normales, precision_union, recall_union},
             if_inestables, casos_limite = {vacio|uno|iguales: {z, iqr}, parametro_invalido: {"0"|"-1": {z, iqr}}}}
             con z/iqr = {codigo, ids}
monitoreo = {referencia: {n, bordes{var}, n_intervalos{var}, bordes_probabilidad},
             ventanas[W] = {psi{var}, ks{var}, tasa_nulos{var}, con_etiquetas, metricas|null, caida_f1, alerta_datos,
                            degradacion, lectura, sin_etiquetas: {tasa_positivos_predichos, psi_probabilidad}},
             casos_limite = {psi_muestra_vacia, psi_referencia_consigo_misma, ks_identicas, ks_disjuntas}}
cadena = {vectores_sha256{id}, vectores_canon{id: {canon, sha256}}, registros[{indice, hash_contenido, hash_bloque}],
          escenarios[id] = {valida_interna, primer_invalido: {indice, motivo}|null, anclaje_coincide}}
adquisicion = {flujo|lote: {ventanas[k] = {aceptados[ids], duplicados, invalidos, tardios, hash_lote},
                            totales: {aceptados, duplicados, invalidos, tardios}}}

DECISIONES DE INTERPRETACIÓN (donde el contrato es ambiguo)
- Los lotes de anomalías cuelgan directamente de `anomalias.eventos` y `anomalias.limpio`.
- {num, den} van sin simplificar (accuracy: (vp+vn)/n; precision: vp/(vp+fp); recall: vp/(vp+fn)); `null` si no
  está definida. En `adquisicion`, `duplicados`, `invalidos` y `tardios` por ventana son recuentos; `aceptados` es
  la lista de ids. En modo lote, `tardios` sigue contando los incorporados (que también están en `aceptados`).
- IQR con IQR = 0 no emite código de error (OK); `z` con varianza 0 devuelve SIN_VARIABILIDAD. El parámetro
  inválido tiene prioridad sobre el lote vacío.
- Para I1..I3 (sin reentrenamiento) `verificaciones` informa las magnitudes de entrenamiento del modelo E0.
"""
import hashlib
import json
import math
import os
import re
import sys
import unicodedata
from decimal import Decimal, localcontext
from fractions import Fraction
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
F_DATASET = RAIZ / "tests/fixtures/c05/dataset.json"
F_EXPERIMENTOS = RAIZ / "tests/fixtures/c05/experimentos.json"
F_JS = RAIZ / "clases/05/experimentos-datos.js"
OUT = RAIZ / "tests/fixtures/c05/expected.json"

ERRORES = []      # verificaciones fallidas (fatales)
AVISOS = []       # discrepancias informativas


def exigir(cond, mensaje):
    if not cond:
        ERRORES.append(mensaje)
    return bool(cond)


def F(v):
    """Fracción exacta desde el literal decimal (nunca desde el float binario)."""
    return Fraction(str(v))


def fl(x):
    """float de una fracción (None se conserva); evita -0.0."""
    if x is None:
        return None
    v = float(x)
    return 0.0 if v == 0 else v


def sha(texto_o_bytes):
    b = texto_o_bytes.encode("utf-8") if isinstance(texto_o_bytes, str) else texto_o_bytes
    return hashlib.sha256(b).hexdigest()


# ---------------------------------------------------------------- canon (B20)
CLAVE_RE = re.compile(r"^[a-z0-9_]+$")


def _validar_cadena(s):
    if unicodedata.normalize("NFC", s) != s:
        raise ValueError("cadena no NFC")
    for ch in s:
        o = ord(ch)
        if o <= 0x1F:
            raise ValueError("carácter de control")
        if 0xD800 <= o <= 0xDFFF:
            raise ValueError("sustituto solitario")


def _validar(v):
    if v is None or isinstance(v, bool):
        return
    if isinstance(v, int):
        if not (-(2 ** 53) < v < 2 ** 53):
            raise ValueError("entero fuera de rango")
        return
    if isinstance(v, str):
        _validar_cadena(v)
        return
    if isinstance(v, list):
        for e in v:
            _validar(e)
        return
    if isinstance(v, dict):
        for k, e in v.items():
            if not isinstance(k, str) or not CLAVE_RE.match(k):
                raise ValueError("clave no válida: %r" % (k,))
            _validar(e)
        return
    raise ValueError("tipo no admitido: %s" % type(v).__name__)  # incluye float (incluso 1.0)


def canon(v):
    _validar(v)
    return json.dumps(v, ensure_ascii=False, sort_keys=True, separators=(",", ":"))


# ---------------------------------------------------------------- aritmética común
def cuantil(xs, a, b):
    """Cuantil p = a/b de la lista ordenada xs (Fractions), con posición entera (B13)."""
    n = len(xs)
    h = (n - 1) * a
    f, r = h // b, h % b
    if f >= n - 1:
        return xs[n - 1]
    return xs[f] + Fraction(r, b) * (xs[f + 1] - xs[f])


def metricas_frac(vp, fp, fn, vn):
    n = vp + fp + fn + vn
    acc = Fraction(vp + vn, n) if n > 0 else None
    p = Fraction(vp, vp + fp) if vp + fp > 0 else None
    r = Fraction(vp, vp + fn) if vp + fn > 0 else None
    if p is None or r is None:
        f1 = None
    elif p + r == 0:
        f1 = Fraction(0)
    else:
        f1 = 2 * p * r / (p + r)
    return acc, p, r, f1


def auc_exacta(probs, ys):
    """AUC por rangos medios (empates), exacta. probs: Fractions; ys: 0/1."""
    n = len(probs)
    npos = sum(ys)
    nneg = n - npos
    if npos == 0 or nneg == 0:
        return None
    orden = sorted(range(n), key=lambda i: probs[i])
    rangos = [0] * n
    i = 0
    while i < n:
        j = i
        while j + 1 < n and probs[orden[j + 1]] == probs[orden[i]]:
            j += 1
        medio = Fraction(i + 1 + j + 1, 2)
        for k in range(i, j + 1):
            rangos[orden[k]] = medio
        i = j + 1
    suma = sum(rangos[i] for i in range(n) if ys[i] == 1)
    return (suma - Fraction(npos * (npos + 1), 2)) / (npos * nneg)


PREC_DEC = 50


def exp_det(x):
    """exp(x) determinista: Decimal(x) es exacto desde el float; una sola conversión final a float."""
    with localcontext() as c:
        c.prec = PREC_DEC
        return float(Decimal(x).exp())


def ln_dec(q):
    """ln de una fracción positiva, en Decimal (sin pasar por float)."""
    with localcontext() as c:
        c.prec = PREC_DEC
        return (Decimal(q.numerator) / Decimal(q.denominator)).ln()


def sigmoide(eta):
    if eta >= 0:
        return 1.0 / (1.0 + exp_det(-eta))
    e = exp_det(eta)
    return e / (1.0 + e)


# ---------------------------------------------------------------- entradas
def cargar():
    raw_ds = F_DATASET.read_bytes()
    raw_ex = F_EXPERIMENTOS.read_bytes()
    raw_js = F_JS.read_bytes()
    ds = json.loads(raw_ds.decode("utf-8"))
    ex = json.loads(raw_ex.decode("utf-8"))
    txt = raw_js.decode("utf-8")
    i = txt.index("window.C05Experiments =") + len("window.C05Experiments =")
    js, _ = json.JSONDecoder().raw_decode(txt[i:].lstrip())
    hashes = {"dataset": sha(raw_ds), "experimentos": sha(raw_ex), "experimentos_datos_js": sha(raw_js)}
    return ds, ex, js, hashes


# ---------------------------------------------------------------- métricas de límite (B10)
def metricas_limite():
    casos = [
        ("sin_predichos_positivos", 0, 0, 5, 15),
        ("sin_positivos_reales", 0, 4, 0, 16),
        ("todo_negativo", 0, 0, 0, 20),
        ("p_r_cero", 0, 6, 4, 10),
        ("todo_acierto", 8, 0, 0, 12),
        ("n_uno_positivo", 1, 0, 0, 0),
        ("n_uno_negativo", 0, 0, 0, 1),
        ("vacia", 0, 0, 0, 0),
    ]
    res = []
    for cid, vp, fp, fn, vn in casos:
        acc, p, r, f1 = metricas_frac(vp, fp, fn, vn)
        res.append({"id": cid, "vp": vp, "fp": fp, "fn": fn, "vn": vn, "accuracy": fl(acc),
                    "precision": fl(p), "recall": fl(r), "f1": fl(f1)})
    return res


# ---------------------------------------------------------------- ML (D1)
def filas_ml(ds):
    cols = ds["ml"]["columnas"]
    filas = []
    for r in ds["ml"]["clientes"]:
        d = dict(zip(cols, r))
        for c in ("consumo_mensual", "tickets_6m", "meses_antiguedad", "pagos_tardios", "llamadas_retencion_30d"):
            d[c] = None if d[c] is None else F(d[c])
        filas.append(d)
    return filas


def copiar(filas):
    return [dict(f) for f in filas]


def firma(filas, cols):
    return [(f["id"],) + tuple(f[c] for c in cols) + (f["abandono"],) for f in filas]


def aplicar_cambios(train, test, cambios):
    """Reaplica las listas de cambios (en el orden de las claves) sobre copias de entrenamiento y prueba."""
    train, test = copiar(train), copiar(test)
    for op, arg in cambios.items():
        if op == "tickets_6m_a_nulo":
            s = set(arg)
            for f in train + test:
                if f["id"] in s:
                    f["tickets_6m"] = None
        elif op == "pagos_tardios":
            for f in train + test:
                if f["id"] in arg:
                    f["pagos_tardios"] = F(arg[f["id"]])
        elif op == "abandono_a_0":
            s = set(arg)
            for f in train + test:
                if f["id"] in s:
                    f["abandono"] = 0
        elif op == "abandono_a_1":
            s = set(arg)
            for f in train + test:
                if f["id"] in s:
                    f["abandono"] = 1
        elif op == "copias_adicionales":
            extra = []
            for f in train:
                for _ in range(arg.get(f["id"], 0)):
                    extra.append(dict(f))
            train = train + extra
        elif op == "deduplicar_por":
            assert arg == "id"
            vistos, nuevo = set(), []
            for f in train:
                if f["id"] not in vistos:
                    vistos.add(f["id"])
                    nuevo.append(f)
            train = nuevo
        elif op == "excluir":
            s = set(arg)
            train = [f for f in train if f["id"] not in s]
        elif op == "meses_antiguedad":
            for f in train + test:
                if f["id"] in arg:
                    f["meses_antiguedad"] = F(arg[f["id"]])
        elif op == "meses_antiguedad_dividir_30":
            s = set(arg)
            for f in train + test:
                if f["id"] in s:
                    q = f["meses_antiguedad"] / 30
                    if q.denominator != 1:
                        ERRORES.append("meses_antiguedad no divisible entre 30 en %s" % f["id"])
                    f["meses_antiguedad"] = q
        elif op == "consumo_mensual":
            for f in train + test:
                if f["id"] in arg:
                    f["consumo_mensual"] = F(arg[f["id"]])
        else:
            ERRORES.append("operación de cambios desconocida: %s" % op)
    return train, test


def mediana(valores):
    xs = sorted(valores)
    return cuantil(xs, 1, 2)


def ajustar(train, base_cols, con_indicador):
    """Imputación por mediana del entrenamiento, indicadores y escalado poblacional. Devuelve el modelo-estadísticos."""
    medianas, nulos = {}, {}
    for c in base_cols:
        v = [f[c] for f in train if f[c] is not None]
        nulos[c] = len(train) - len(v)
        medianas[c] = mediana(v)
    indicadores = [c for c in base_cols if nulos[c] > 0] if con_indicador else []
    columnas = list(base_cols) + ["ind_" + c for c in indicadores]
    X = [matriz_fila(f, base_cols, medianas, indicadores) for f in train]
    n = len(X)
    media, escala, varianza = [], [], []
    for j in range(len(columnas)):
        m = sum(x[j] for x in X) / n
        var = sum((x[j] - m) ** 2 for x in X) / n
        media.append(m)
        varianza.append(var)
        escala.append(1.0 if var == 0 else math.sqrt(float(var)))
    prev = Fraction(sum(f["abandono"] for f in train), n)
    return {"base": list(base_cols), "medianas": medianas, "nulos": nulos, "indicadores": indicadores,
            "columnas": columnas, "media": [float(m) for m in media], "escala": escala,
            "n": n, "prevalencia": prev}


def matriz_fila(f, base_cols, medianas, indicadores):
    fila = [(medianas[c] if f[c] is None else f[c]) for c in base_cols]
    fila += [Fraction(1 if f[c] is None else 0) for c in indicadores]
    return fila


def probabilidades(modelo, coef, interc, test):
    ps = []
    for f in test:
        x = matriz_fila(f, modelo["base"], modelo["medianas"], modelo["indicadores"])
        eta = interc
        for j, c in enumerate(coef):
            eta += c * (float(x[j]) - modelo["media"][j]) / modelo["escala"][j]
        ps.append(sigmoide(eta))
    return ps


def matriz_conf(preds, ys):
    vp = sum(1 for p, y in zip(preds, ys) if p == 1 and y == 1)
    fp = sum(1 for p, y in zip(preds, ys) if p == 1 and y == 0)
    fn = sum(1 for p, y in zip(preds, ys) if p == 0 and y == 1)
    vn = sum(1 for p, y in zip(preds, ys) if p == 0 and y == 0)
    return vp, fp, fn, vn


def frac_dict(num, den):
    return None if den == 0 else {"num": num, "den": den}


def calcular_ml(ds, ex, js):
    ml = ds["ml"]
    filas = filas_ml(ds)
    train0 = [f for f in filas if f["conjunto"] == "entrenamiento"]
    test0 = [f for f in filas if f["conjunto"] == "prueba"]
    ys = [f["abandono"] for f in test0]
    exigir(len(train0) == ml["n"]["entrenamiento"] and len(test0) == ml["n"]["prueba"], "tamaños de partición")
    exigir([f["id"] for f in test0] == ex["ids_prueba"], "ids_prueba del artefacto no coinciden con el dataset")
    exigir(not ({f["id"] for f in train0} & {f["id"] for f in test0}), "entrenamiento y prueba no disjuntos")
    variables = ml["variables_modelo"]
    cols_firma = variables + ["fuente", "llamadas_retencion_30d"]

    # medianas de las 1000 filas (solo informativas)
    def mediana_completa(c):
        return mediana([f[c] for f in filas if f[c] is not None])

    modelos = {}          # id -> modelo ajustado (estadísticos)
    verif, experimentos, umbrales, preds_js, probs_js = {}, {}, {}, {}, {}
    identidades = {}

    orden = list(ml["experimentos"].keys())
    for eid in orden:
        d = ml["experimentos"][eid]
        train_t, test_t = aplicar_cambios(train0, test0, d["cambios"])
        cm = d["conjunto_modificado"]
        tr_cambia = firma(train_t, cols_firma) != firma(train0, cols_firma)
        te_cambia = firma(test_t, cols_firma) != firma(test0, cols_firma)
        exigir("identidad_con" in d or tr_cambia == (cm in ("entrenamiento", "ambos")), "%s: cambio de entrenamiento inconsistente con conjunto_modificado" % eid)
        exigir("identidad_con" in d or te_cambia == (cm in ("prueba", "ambos")), "%s: cambio de prueba inconsistente con conjunto_modificado" % eid)
        # los ids de prueba nunca cambian de orden ni de etiqueta real
        exigir([f["id"] for f in test_t] == [f["id"] for f in test0], "%s: orden de prueba alterado" % eid)

        if "identidad_con" in d:
            ok = firma(train_t, cols_firma) == firma(train0, cols_firma) and firma(test_t, cols_firma) == firma(test0, cols_firma)
            exigir(ok, "%s: el entrenamiento remediado no es idéntico al de E0" % eid)
            identidades[eid] = bool(ok)
            continue

        art = ex["ml"]["experimentos"][eid]
        if d["reentrena"]:
            base = variables + list(d["columnas_extra"])
            modelo = ajustar(train_t, base, d["imputador_con_indicador"])
            modelo["coef"] = art["coeficientes"]
            modelo["interc"] = art["intercepto"]
            modelos[eid] = modelo
            modelo_id = eid
        else:
            modelo = modelos[d["modelo"]]
            modelo_id = d["modelo"]
            art_modelo = ex["ml"]["experimentos"][modelo_id]
            exigir(art["usa_modelo"] == modelo_id, "%s: usa_modelo" % eid)
        art_m = ex["ml"]["experimentos"][modelo_id]

        # ---- verificaciones B5
        ps = probabilidades(modelo, art_m["coeficientes"], art_m["intercepto"], test_t)
        p_art = art["probabilidades"]
        dif = max(abs(a - b) for a, b in zip(ps, p_art))
        ok_recomp = exigir(len(ps) == len(p_art) == 400 and dif <= 5e-6, "%s: recomputación máx dif %g > 5e-6" % (eid, dif))
        preds_art = art["predicciones"]
        preds_js_s = js["ml"]["experimentos"][eid]["predicciones"]
        preds_rec = [1 if p >= 0.5 else 0 for p in ps]
        margen = min(abs(p - 0.5) for p in ps)
        ok_pred = (preds_rec == preds_art == [int(c) for c in preds_js_s]
                   and preds_art == [1 if p >= 0.5 else 0 for p in p_art] and margen >= 1e-5)
        exigir(ok_pred, "%s: predicciones no coinciden (margen mínimo %g)" % (eid, margen))
        pj = [F(v) for v in js["ml"]["experimentos"][eid]["probabilidades"]]
        dif_nav = max(abs(float(a) - b) for a, b in zip(pj, ps))
        exigir(dif_nav <= 1.5e-4, "%s: probabilidades del navegador difieren %g" % (eid, dif_nav))

        # estado de entrenamiento del modelo usado
        art_t = art_m
        med_ok = (set(art_t["imputador"]["estadisticos"]) == set(modelo["medianas"]) and
                  all(abs(float(modelo["medianas"][c]) - art_t["imputador"]["estadisticos"][c]) <= 1e-9 for c in modelo["medianas"])
                  and art_t["imputador"]["indicadores"] == modelo["indicadores"]
                  and art_t["columnas_modelo"] == modelo["columnas"])
        exigir(med_ok, "%s: las medianas/columnas guardadas no son las del entrenamiento" % eid)
        esc_ok = (len(art_t["escalador"]["media"]) == len(modelo["media"]) and
                  all(abs(a - b) <= 1e-9 for a, b in zip(modelo["media"], art_t["escalador"]["media"])) and
                  all(abs(a - b) <= 1e-9 for a, b in zip(modelo["escala"], art_t["escalador"]["escala"])))
        exigir(esc_ok, "%s: el escalador guardado no coincide (media/desviación poblacional)" % eid)
        n_ok = modelo["n"] == art_t["n_entrenamiento"]
        exigir(n_ok, "%s: n_entrenamiento" % eid)
        exigir(abs(float(modelo["prevalencia"]) - art_t["prevalencia_entrenamiento"]) <= 6e-7, "%s: prevalencia" % eid)
        exigir(all(modelo["nulos"][c] == art_t["nulos_entrenamiento"].get(c) for c in modelo["base"]), "%s: nulos de entrenamiento" % eid)
        completa = {c: fl(mediana_completa(c)) for c in modelo["base"]}
        ref_art = ex["ml"]["mediana_completa_referencia"]
        exigir(all(abs(completa[c] - ref_art[c]) <= 1e-9 for c in completa if c in ref_art), "%s: mediana completa de referencia" % eid)
        verif[eid] = {
            "n_entrenamiento": modelo["n"],
            "prevalencia_entrenamiento": fl(modelo["prevalencia"]),
            "mediana_entrenamiento": {c: fl(modelo["medianas"][c]) for c in modelo["base"]},
            "mediana_completa_referencia": completa,
            "medianas_coinciden": bool(med_ok),
            "escalador_coincide": bool(esc_ok),
            "recomputacion_max_dif": dif,
            "predicciones_coinciden": bool(ok_pred),
            "probabilidades_navegador_max_dif": dif_nav,
        }
        preds_js[eid] = [int(c) for c in preds_js_s]
        probs_js[eid] = pj

    # ---- métricas y comparaciones
    e0 = preds_js["E0"]
    n_prueba = len(ys)
    for eid, preds in preds_js.items():
        vp, fp, fn, vn = matriz_conf(preds, ys)
        acc, p, r, f1 = metricas_frac(vp, fp, fn, vn)
        cambios = sum(1 for a, b in zip(preds, e0) if a != b)
        empeoran = sum(1 for a, b, y in zip(preds, e0, ys) if b == y and a != y)
        mejoran = sum(1 for a, b, y in zip(preds, e0, ys) if b != y and a == y)
        ee = math.sqrt(float(acc * (1 - acc) / n_prueba))
        experimentos[eid] = {
            "vp": vp, "fp": fp, "fn": fn, "vn": vn, "positivos_predichos": vp + fp,
            "accuracy": fl(acc), "precision": fl(p), "recall": fl(r), "f1": fl(f1),
            "accuracy_frac": {"num": vp + vn, "den": n_prueba},
            "precision_frac": frac_dict(vp, vp + fp),
            "recall_frac": frac_dict(vp, vp + fn),
            "error_estandar_accuracy": ee,
            "auc": fl(auc_exacta(probs_js[eid], ys)),
            "comparacion": {"cambios": cambios, "empeoran": empeoran, "mejoran": mejoran},
        }
        u = {}
        for t in ("0.3", "0.4", "0.6", "0.7"):
            ft = F(t)
            pr = [1 if p4 >= ft else 0 for p4 in probs_js[eid]]
            a, b, c, dd = matriz_conf(pr, ys)
            _, pp, rr, ff = metricas_frac(a, b, c, dd)
            u[t] = {"vp": a, "fp": b, "fn": c, "vn": dd, "precision": fl(pp), "recall": fl(rr), "f1": fl(ff)}
        umbrales[eid] = u

    for k in ("E4r", "E6r"):
        exigir(k in identidades, "falta identidad %s" % k)
        exigir(ex["ml"]["identidades"][k]["identico"] is True, "identidad del artefacto %s" % k)

    return {"umbral": ml["umbral"], "experimentos": experimentos, "umbrales": umbrales,
            "verificaciones": verif, "identidades": {"E4r": identidades.get("E4r"), "E6r": identidades.get("E6r")}}, \
        {"f1_e0": metricas_frac(*matriz_conf(e0, ys))[3]}


# ---------------------------------------------------------------- anomalías (D2)
VARS = ("valor", "consumo_gb")


def filas_anom(lote):
    return [(r[0], F(r[1]), F(r[2]), r[3], r[4]) for r in lote]


def reglas_ids(filas):
    por = {"valor_negativo": [], "consumo_fuera_de_plan": [], "cobro_sin_consumo": []}
    for (i, v, g, _ref, _tipo) in filas:
        if v < 0:
            por["valor_negativo"].append(i)
        if g > 1000:
            por["consumo_fuera_de_plan"].append(i)
        if g == 0 and v > 100:
            por["cobro_sin_consumo"].append(i)
    todos = [i for (i, *_r) in filas if any(i in por[k] for k in por)]
    return {"ids": todos, "por_regla": por}


def z_lote(xs, k):
    """xs: lista de Fractions (una variable). Devuelve (codigo, indices, media, varianza)."""
    if not isinstance(k, (int, Fraction)) or isinstance(k, bool) or k <= 0:
        return "PARAMETRO_INVALIDO", [], None, None
    if len(xs) == 0:
        return "LOTE_VACIO", [], None, None
    n = len(xs)
    mu = sum(xs) / n
    var = sum((x - mu) ** 2 for x in xs) / n
    if var == 0:
        return "SIN_VARIABILIDAD", [], mu, var
    k2 = k * k
    return "OK", [i for i, x in enumerate(xs) if (x - mu) ** 2 > k2 * var], mu, var


def iqr_lote(xs, k):
    if not isinstance(k, (int, Fraction)) or isinstance(k, bool) or k <= 0:
        return "PARAMETRO_INVALIDO", [], None
    if len(xs) == 0:
        return "LOTE_VACIO", [], None
    s = sorted(xs)
    q1, q3 = cuantil(s, 1, 4), cuantil(s, 3, 4)
    r = q3 - q1
    lo, hi = q1 - k * r, q3 + k * r
    return "OK", [i for i, x in enumerate(xs) if x < lo or x > hi], (q1, q3, r)


def anomalias_lote(filas, ks_z, ks_iqr):
    ids = [f[0] for f in filas]
    cols = {"valor": [f[1] for f in filas], "consumo_gb": [f[2] for f in filas]}
    out = {"reglas": reglas_ids(filas), "z": {}, "iqr": {}}
    for ks in ks_z:
        k = F(ks)
        alert, media, varz, avisos = set(), {}, {}, []
        for v in VARS:
            cod, idx, mu, var = z_lote(cols[v], k)
            media[v], varz[v] = fl(mu), fl(var)
            if cod == "SIN_VARIABILIDAD":
                avisos.append("SIN_VARIABILIDAD:" + v)
            alert.update(idx)
        out["z"][ks] = {"media": media, "varianza": varz, "ids": [ids[i] for i in sorted(alert)], "avisos": avisos}
    for ks in ks_iqr:
        k = F(ks)
        alert, q1, q3, ir = set(), {}, {}, {}
        for v in VARS:
            cod, idx, qs = iqr_lote(cols[v], k)
            q1[v], q3[v], ir[v] = fl(qs[0]), fl(qs[1]), fl(qs[2])
            alert.update(idx)
        out["iqr"][ks] = {"q1": q1, "q3": q3, "iqr": ir, "ids": [ids[i] for i in sorted(alert)]}
    return out


def caso_limite(xs, k):
    cz = z_lote(xs, k)
    ci = iqr_lote(xs, k)
    return {"z": {"codigo": cz[0], "ids": cz[1]}, "iqr": {"codigo": ci[0], "ids": ci[1]}}


def calcular_anomalias(ds, js):
    an = ds["anomalias"]
    ks_z = [str(k) for k in an["parametros_estadisticos"]["z_k"]]
    ks_iqr = [str(k) for k in an["parametros_estadisticos"]["iqr_k"]]
    eventos = filas_anom(an["eventos"])
    limpio = filas_anom(an["limpio"])
    exigir(len(eventos) == 260 and len(limpio) == 240, "tamaño de lotes de anomalías")
    res = {"eventos": anomalias_lote(eventos, ks_z, ks_iqr), "limpio": anomalias_lote(limpio, ks_z, ks_iqr)}
    exigir(res["limpio"]["reglas"]["ids"] == [], "el lote limpio activa reglas")

    ref = {f[0]: f[3] for f in eventos}
    n_err = sum(1 for f in eventos if f[3] == "error")
    n_leg = sum(1 for f in eventos if f[3] == "anomalia_legitima")
    ids_orden = [f[0] for f in eventos]
    ifs = {}
    for corrida in js["anomalias"]["isolation_forest"]:
        ifs["if_%s_%d" % (corrida["contaminacion"], corrida["random_state"])] = list(corrida["ids_senalados"])

    def metrica(alertas):
        s = set(alertas)
        err = sum(1 for i in s if ref[i] == "error")
        leg = sum(1 for i in s if ref[i] == "anomalia_legitima")
        nor = sum(1 for i in s if ref[i] == "normal")
        tp = err + leg
        p = Fraction(tp, len(s)) if s else None
        r = Fraction(tp, n_err + n_leg) if n_err + n_leg else None
        return {"n_alertas": len(s),
                "recall_errores": {"valor": fl(Fraction(err, n_err)) if n_err else None, "num": err, "den": n_err},
                "alertas_sobre_legitimas": leg, "falsos_positivos_normales": nor,
                "precision_union": fl(p), "recall_union": fl(r)}

    metodos = {"reglas": res["eventos"]["reglas"]["ids"]}
    for ks in ks_z:
        metodos["z_" + ks] = res["eventos"]["z"][ks]["ids"]
    for ks in ks_iqr:
        metodos["iqr_" + ks] = res["eventos"]["iqr"][ks]["ids"]
    for nombre in ("if_0.02_0", "if_0.05_0", "if_0.08_0", "if_0.08_1", "if_0.08_2"):
        exigir(nombre in ifs, "falta la corrida %s" % nombre)
        metodos[nombre] = ifs[nombre]
    metricas = {m: metrica(a) for m, a in metodos.items()}

    c8 = [set(ifs[n]) for n in ("if_0.08_0", "if_0.08_1", "if_0.08_2")]
    union, inter = set().union(*c8), set.intersection(*c8)
    inestables = [i for i in ids_orden if i in union and i not in inter]

    k3 = Fraction(3)
    casos = {"vacio": caso_limite([], k3), "uno": caso_limite([Fraction(5)], k3),
             "iguales": caso_limite([Fraction(3)] * 4, k3),
             "parametro_invalido": {"0": caso_limite([Fraction(1), Fraction(2), Fraction(3)], 0),
                                    "-1": caso_limite([Fraction(1), Fraction(2), Fraction(3)], -1)}}
    res["metricas"] = metricas
    res["if_inestables"] = inestables
    res["casos_limite"] = casos
    return res


# ---------------------------------------------------------------- monitoreo (D3)
def bordes_deciles(valores):
    xs = sorted(valores)
    bordes = []
    for i in range(1, 10):
        q = cuantil(xs, i, 10)
        if not bordes or q != bordes[-1]:
            bordes.append(q)
    return bordes


def intervalo(v, bordes):
    for j, e in enumerate(bordes):
        if v <= e:
            return j
    return len(bordes)


EPS = Fraction(1, 10000)


def psi(ref, obs, bordes):
    if len(obs) == 0 or len(ref) == 0:
        return None
    k = len(bordes) + 1
    cr, co = [0] * k, [0] * k
    for v in ref:
        cr[intervalo(v, bordes)] += 1
    for v in obs:
        co[intervalo(v, bordes)] += 1
    total = Decimal(0)
    for j in range(k):
        r = Fraction(cr[j], len(ref))
        o = Fraction(co[j], len(obs))
        if r == 0:
            r = EPS
        if o == 0:
            o = EPS
        with localcontext() as c:
            c.prec = PREC_DEC
            d = o - r
            total += Decimal(d.numerator) / Decimal(d.denominator) * ln_dec(o / r)
    return float(total)


def ks(ref, obs):
    if len(ref) == 0 or len(obs) == 0:
        return None
    a, b = sorted(ref), sorted(obs)
    na, nb = len(a), len(b)
    i = j = 0
    d = Fraction(0)
    for x in sorted(set(a) | set(b)):
        while i < na and a[i] <= x:
            i += 1
        while j < nb and b[j] <= x:
            j += 1
        dif = abs(Fraction(i, na) - Fraction(j, nb))
        if dif > d:
            d = dif
    return fl(d)


def calcular_monitoreo(ds, js, f1_e0):
    mon = ds["monitoreo"]
    um = mon["umbrales"]
    cols = mon["columnas"]
    variables = mon["referencia"]["variables"]
    filas = filas_ml(ds)
    ref_rows = [f for f in filas if f["conjunto"] == "entrenamiento"]
    ref = {v: [f[v] for f in ref_rows if f[v] is not None] for v in variables}
    bordes = {v: bordes_deciles(ref[v]) for v in variables}
    prob_ref = [F(p) for p in js["monitoreo"]["referencia"]["probabilidades_entrenamiento"]]
    exigir(len(prob_ref) == 600 and len(ref_rows) == 600, "referencia de monitoreo")
    b_prob = bordes_deciles(prob_ref)
    referencia = {"n": len(ref_rows),
                  "bordes": {v: [fl(b) for b in bordes[v]] for v in variables},
                  "n_intervalos": {v: len(bordes[v]) + 1 for v in variables},
                  "bordes_probabilidad": [fl(b) for b in b_prob]}

    umbral_psi, umbral_nulos, umbral_f1 = F(um["psi_significativo"]), F(um["tasa_nulos"]), F(um["caida_f1"])
    ventanas = {}
    for w, vd in mon["ventanas"].items():
        rows = [dict(zip(cols, r)) for r in vd["filas"]]
        n = len(rows)
        obs = {}
        for v in variables:
            obs[v] = [F(r[v]) for r in rows if r[v] is not None]
        nulos = {v: Fraction(n - len(obs[v]), n) for v in variables}
        ps = {v: psi(ref[v], obs[v], bordes[v]) for v in variables}
        kss = {v: ks(ref[v], obs[v]) for v in variables}
        alerta = any(p is not None and p > float(umbral_psi) for p in ps.values()) or any(t > umbral_nulos for t in nulos.values())
        jw = js["monitoreo"]["ventanas"][w]
        preds = [int(c) for c in jw["predicciones"]]
        probs = [F(p) for p in jw["probabilidades"]]
        exigir(len(preds) == n == len(probs), "%s: longitudes de predicciones" % w)
        con_et = bool(vd["con_etiquetas"])
        exigir(con_et == (jw["con_etiquetas"]), "%s: con_etiquetas del artefacto" % w)
        if con_et:
            ys = [r["abandono"] for r in rows]
            exigir(all(y in (0, 1) for y in ys), "%s: etiquetas" % w)
            vp, fp, fn, vn = matriz_conf(preds, ys)
            acc, p, r, f1 = metricas_frac(vp, fp, fn, vn)
            metricas = {"vp": vp, "fp": fp, "fn": fn, "vn": vn, "accuracy": fl(acc), "precision": fl(p),
                        "recall": fl(r), "f1": fl(f1), "auc": fl(auc_exacta(probs, ys))}
            if f1 is None or f1_e0 is None:
                caida, degr = None, None
            else:
                caida_f = f1_e0 - f1
                caida, degr = fl(caida_f), bool(caida_f > umbral_f1)
        else:
            metricas, caida, degr = None, None, None
        if degr is None:
            lectura = "solo_alerta_datos_sin_etiquetas"
        elif not alerta and not degr:
            lectura = "sin_senales"
        elif alerta and not degr:
            lectura = "cambio_datos_sin_efecto"
        elif not alerta and degr:
            lectura = "degradacion_sin_cambio"
        else:
            lectura = "cambio_con_efecto"
        ventanas[w] = {
            "psi": ps, "ks": kss, "tasa_nulos": {v: fl(nulos[v]) for v in variables},
            "con_etiquetas": con_et, "metricas": metricas, "caida_f1": caida,
            "alerta_datos": bool(alerta), "degradacion": degr, "lectura": lectura,
            "sin_etiquetas": {"tasa_positivos_predichos": fl(Fraction(sum(preds), n)),
                              "psi_probabilidad": psi(prob_ref, probs, b_prob)},
        }
    muestra = ref["consumo_mensual"]
    limite = {"psi_muestra_vacia": psi(muestra, [], bordes["consumo_mensual"]),
              "psi_referencia_consigo_misma": psi(muestra, muestra, bordes["consumo_mensual"]),
              "ks_identicas": ks(muestra, list(muestra)),
              "ks_disjuntas": ks([Fraction(1), Fraction(2), Fraction(3)], [Fraction(10), Fraction(11)])}
    return {"referencia": referencia, "ventanas": ventanas, "casos_limite": limite}


# ---------------------------------------------------------------- cadena (D4)
CEROS = "0" * 64


def hash_contenido(evento):
    return sha(canon(evento))


def hash_bloque(r, hash_ant, hash_cont):
    return sha(canon({"actor": r["actor"], "fecha": r["fecha"], "hash_anterior": hash_ant,
                      "hash_contenido": hash_cont, "indice": r["indice"]}))


def verificar_cadena(registros, anclaje):
    previo = None
    primer = None
    for r in registros:
        esperado_ant = CEROS if previo is None else previo["hash_bloque"]
        motivo = None
        if hash_contenido(r["evento"]) != r["hash_contenido"]:
            motivo = "contenido_alterado"
        elif hash_bloque(r, r["hash_anterior"], r["hash_contenido"]) != r["hash_bloque"]:
            motivo = "bloque_alterado"
        elif r["hash_anterior"] != esperado_ant:
            motivo = "enlace_roto"
        if motivo:
            primer = {"indice": r["indice"], "motivo": motivo}
            break
        previo = r
    ancla = next((r for r in registros if r["indice"] == anclaje["indice"]), None)
    coincide = bool(ancla is not None and ancla["hash_bloque"] == anclaje["hash_bloque"])
    return {"valida_interna": primer is None, "primer_invalido": primer, "anclaje_coincide": coincide}


def calcular_cadena(ds):
    c = ds["cadena"]
    vsha = {}
    for v in c["vectores_sha256"]:
        if v.get("mensaje") is None:
            r = v["repetir"]
            datos = (r["texto"] * r["veces"]).encode("utf-8")
        else:
            datos = v["mensaje"].encode("utf-8")
        h = sha(datos)
        exigir(len(datos) == v["bytes_utf8"], "vector %s: bytes_utf8" % v["id"])
        exigir(h == v["sha256"], "vector SHA-256 %s no coincide" % v["id"])
        vsha[v["id"]] = h
    vcan = {}
    for v in c["vectores_canon"]:
        s = canon(v["valor"])
        h = sha(s)
        exigir(s == v["canon"], "vector canon %s: serialización difiere" % v["id"])
        exigir(h == v["sha256"], "vector canon %s: hash difiere" % v["id"])
        vcan[v["id"]] = {"canon": s, "sha256": h}
    # rechazos de B20 (comprobación de la propia canon)
    for malo in (1.0, 0.5, {"A": 1}, {"a-b": 1}, "é", "x\x01y", 2 ** 53, float("nan")):
        try:
            canon(malo)
            exigir(False, "canon aceptó un valor inválido: %r" % (malo,))
        except ValueError:
            pass
    # cadena original recalculada
    regs, previo = [], CEROS
    for r in c["registros"]:
        hc = hash_contenido(r["evento"])
        hb = hash_bloque(r, previo, hc)
        exigir(hc == r["hash_contenido"] and previo == r["hash_anterior"] and hb == r["hash_bloque"],
               "registro %d de la cadena original no coincide con su recálculo" % r["indice"])
        regs.append({"indice": r["indice"], "hash_contenido": hc, "hash_bloque": hb})
        previo = hb
    exigir(c["anclaje"]["hash_bloque"] == regs[-1]["hash_bloque"] and c["anclaje"]["indice"] == regs[-1]["indice"],
           "anclaje distinto del último registro original")
    esc = {}
    for e in c["escenarios"]:
        esc[e["id"]] = verificar_cadena(e["registros"], c["anclaje"])
        d = e["esperado_diseno"]
        obtenido = esc[e["id"]]
        pi = obtenido["primer_invalido"]
        dis = (d["primer_invalido"], d["motivo"])
        got = (pi["indice"], pi["motivo"]) if pi else (None, None)
        if dis != got:
            AVISOS.append("cadena %s: diseño %s vs referencia %s" % (e["id"], dis, got))
        if d["anclaje_coincide"] is not None and d["anclaje_coincide"] != obtenido["anclaje_coincide"]:
            AVISOS.append("cadena %s: anclaje diseño %s vs referencia %s" % (e["id"], d["anclaje_coincide"], obtenido["anclaje_coincide"]))
    return {"vectores_sha256": vsha, "vectores_canon": vcan, "registros": regs, "escenarios": esc}


# ---------------------------------------------------------------- adquisición (§5)
def calcular_adquisicion(ds):
    a = ds["adquisicion"]
    s, tol = a["ventana_s"], a["tolerancia_s"]
    lo, hi = a["rango_valido"]
    ev = [dict(zip(a["columnas"], r)) for r in a["eventos"]]
    exigir(all(ev[i]["ts_llegada"] <= ev[i + 1]["ts_llegada"] for i in range(len(ev) - 1)), "ts_llegada decreciente")
    abiertas, cerradas, vistos = set(), set(), set()
    clasif = []     # (evento, ventana, clase)
    for e in ev:
        for k in sorted(abiertas):
            if (k + 1) * s + tol <= e["ts_llegada"]:
                abiertas.discard(k)
                cerradas.add(k)
        k = e["ts_evento"] // s
        v = e["valor"]
        if v is None or v < lo or v > hi:
            clase = "invalido"
        elif e["id"] in vistos:
            clase = "duplicado"
        else:
            vistos.add(e["id"])
            tardio = k in cerradas or (k + 1) * s + tol <= e["ts_llegada"]
            clase = "tardio" if tardio else "aceptado"
            if clase == "aceptado":
                abiertas.add(k)
        clasif.append((e, k, clase))
    # coherencia con la forma cerrada: tardío <=> llegada >= fin de ventana + tolerancia
    for e, k, clase in clasif:
        if clase in ("aceptado", "tardio"):
            exigir((clase == "tardio") == ((k + 1) * s + tol <= e["ts_llegada"]), "tardío inconsistente en %s" % e["id"])
    kmax = max(k for _e, k, _c in clasif)
    out = {}
    for modo in ("flujo", "lote"):
        vent = {}
        for k in range(0, kmax + 1):
            acept = [e["id"] for e, kk, c in clasif if kk == k and (c == "aceptado" or (modo == "lote" and c == "tardio"))]
            vent[str(k)] = {"aceptados": acept,
                            "duplicados": sum(1 for _e, kk, c in clasif if kk == k and c == "duplicado"),
                            "invalidos": sum(1 for _e, kk, c in clasif if kk == k and c == "invalido"),
                            "tardios": sum(1 for _e, kk, c in clasif if kk == k and c == "tardio"),
                            "hash_lote": sha(canon(acept))}
        tot = {"aceptados": sum(len(w["aceptados"]) for w in vent.values()),
               "duplicados": sum(w["duplicados"] for w in vent.values()),
               "invalidos": sum(w["invalidos"] for w in vent.values()),
               "tardios": sum(w["tardios"] for w in vent.values())}
        out[modo] = {"ventanas": vent, "totales": tot}
    dis = a["esperado_diseno"]
    for k, w in dis["por_ventana"].items():
        got = out["flujo"]["ventanas"].get(k)
        if got is None or (len(got["aceptados"]), got["duplicados"], got["invalidos"], got["tardios"]) != (
                w["aceptados"], w["duplicados"], w["invalidos"], w["tardios"]):
            AVISOS.append("adquisición ventana %s: diseño %s vs referencia %s" % (k, w, got and {x: (len(got[x]) if x == "aceptados" else got[x]) for x in ("aceptados", "duplicados", "invalidos", "tardios")}))
    if out["flujo"]["totales"] != dis["totales"]:
        AVISOS.append("adquisición totales: diseño %s vs referencia %s" % (dis["totales"], out["flujo"]["totales"]))
    return out


# ---------------------------------------------------------------- construcción
def construir():
    ds, ex, js, hashes = cargar()
    ml, aux = calcular_ml(ds, ex, js)
    esperado = {
        "_meta": {"generador": "tests/support/c05_reference.py", "sha256_entradas": hashes},
        "metricas_limite": metricas_limite(),
        "ml": ml,
        "anomalias": calcular_anomalias(ds, js),
        "monitoreo": calcular_monitoreo(ds, js, aux["f1_e0"]),
        "cadena": calcular_cadena(ds),
        "adquisicion": calcular_adquisicion(ds),
    }
    return esperado


# Contrato de precisión de --check (OPT-01). Conteos, ids, hashes, decisiones, cadenas, booleanos, enteros y la
# estructura (claves, longitudes, tipos) se comparan exactamente. Los float se comparan en ULP: el cálculo es
# determinista (solo IEEE 754 básico, math.sqrt y Decimal) y es byte a byte igual en Windows y Linux, así que por
# defecto se exige 0 ULP (cualquier diferencia es material). Solo para diagnóstico local puede fijarse
# C05_MAX_ULP=<n> (p. ej. 4) y ver las diferencias continuas como avisos; la CI no lo fija.
MAX_ULP = int(os.environ.get("C05_MAX_ULP", "0"))


def ulps(a, b):
    if a == b:
        return 0
    return abs(a - b) / math.ulp(max(abs(a), abs(b)))


def comparar(versionado, generado, ruta="$", max_ulp=None):
    max_ulp = MAX_ULP if max_ulp is None else max_ulp
    materiales, menores = [], []

    def rec(a, b, r):
        if isinstance(a, bool) or isinstance(b, bool) or not (isinstance(a, (int, float)) and isinstance(b, (int, float))):
            if type(a) is not type(b):
                materiales.append("%s: tipo %s != %s" % (r, type(a).__name__, type(b).__name__))
            elif isinstance(a, dict):
                for k in sorted(set(a) | set(b)):
                    if k not in a or k not in b:
                        materiales.append("%s.%s: clave solo en %s" % (r, k, "versionado" if k in a else "generado"))
                    else:
                        rec(a[k], b[k], "%s.%s" % (r, k))
            elif isinstance(a, list):
                if len(a) != len(b):
                    materiales.append("%s: longitud %d != %d" % (r, len(a), len(b)))
                else:
                    for i, (x, y) in enumerate(zip(a, b)):
                        rec(x, y, "%s[%d]" % (r, i))
            elif a != b:
                materiales.append("%s: %r != %r" % (r, a, b))
            return
        if isinstance(a, int) and isinstance(b, int):
            if a != b:
                materiales.append("%s: entero %d != %d" % (r, a, b))
            return
        if isinstance(a, int) != isinstance(b, int):
            materiales.append("%s: tipo numérico %s != %s" % (r, type(a).__name__, type(b).__name__))
            return
        if not (math.isfinite(a) and math.isfinite(b)):
            materiales.append("%s: valor no finito %r / %r" % (r, a, b))
            return
        u = ulps(a, b)
        if u == 0:
            return
        rel = abs(a - b) / max(abs(a), abs(b))
        linea = "%s: versionado %r, generado %r, abs %.3g, rel %.3g, %g ULP" % (r, a, b, abs(a - b), rel, u)
        (menores if u <= max_ulp else materiales).append(linea)

    rec(versionado, generado, ruta)
    return materiales, menores


def main():
    esperado = construir()
    if ERRORES:
        for m in ERRORES:
            print("ERROR:", m, file=sys.stderr)
        sys.exit("verificaciones fallidas: %d" % len(ERRORES))
    for m in AVISOS:
        print("AVISO (diseño):", m, file=sys.stderr)
    texto = json.dumps(esperado, ensure_ascii=False, indent=1, sort_keys=True) + "\n"
    if "--check" in sys.argv:
        if OUT.exists() and OUT.read_bytes() == texto.encode("utf-8"):
            print("OK: expected.json coincide byte a byte")
            return
        if not OUT.exists():
            sys.exit("expected.json no existe")
        materiales, menores = comparar(json.loads(OUT.read_text(encoding="utf-8")), esperado)
        for m in materiales + menores:
            print(m, file=sys.stderr)
        if materiales:
            sys.exit("expected.json desactualizado: %d diferencias materiales" % len(materiales))
        print("OK con avisos (C05_MAX_ULP=%d, solo diagnóstico): %d valores continuos difieren en <= %d ULP" % (MAX_ULP, len(menores), MAX_ULP))
        return
    OUT.write_bytes(texto.encode("utf-8"))
    print("escrito %s (%d bytes)" % (OUT.relative_to(RAIZ), len(texto.encode("utf-8"))))


if __name__ == "__main__":
    main()
