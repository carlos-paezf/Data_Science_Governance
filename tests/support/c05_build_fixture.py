"""Construye la fuente canónica sintética de la Clase 05 (tests/fixtures/c05/dataset.json) y su copia
para el navegador (clases/05/datos.js, window.C05Data).

Todo es ficticio. Especificación normativa: docs/fases/03d/especificacion-experimental.md (§8 prevalece).
Solo biblioteca estándar: sin numpy, pandas ni sklearn (así `--check` corre en CI).

Aleatoriedad: UNA sola corriente `random.Random(20270118)` y SOLO su método `random()`. Normal por Box-Muller,
Poisson por el algoritmo de Knuth, enteros uniformes = `a + int(random() * n)` y permutaciones por Fisher-Yates.
La corriente se consume en un orden fijo: D1 -> particion -> listas de cambios (E*, I*) -> D2 -> ventanas D3.
D4 y la adquisicion son tablas escritas a mano (sin aleatoriedad); sus hashes salen de hashlib.

Las ventanas de monitoreo son CONSTRUIDAS para ilustrar (no sorteadas): las aserciones de diseno se evaluan aqui
y su resultado queda en dataset.json -> _generacion.aserciones. Si una falla se ajusta un parametro documentado
de _generacion.parametros (nunca se busca otra semilla). Las aserciones que dependen del modelo (degradacion de
W1/W4, margen |p-0,5|) viven en scripts/c05/experimentos.py.

Uso: python tests/support/c05_build_fixture.py [--check]
"""
import hashlib
import json
import math
import random
import re
import sys
import unicodedata
from bisect import bisect_left, bisect_right
from fractions import Fraction
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "tests" / "fixtures" / "c05" / "dataset.json"
BROWSER = ROOT / "clases" / "05" / "datos.js"  # file:// no permite fetch de JSON

SEMILLA = 20270118
N_CLIENTES, N_ENTRENAMIENTO, N_PRUEBA, N_VENTANA = 1000, 600, 400, 400
ZEROS64 = "0" * 64

# Parametros documentados (se copian a _generacion.parametros). Cambiar uno exige regenerar y revisar las aserciones.
PARAMETROS = {
    "consumo_mensual": {"mediana_lognormal": 110, "sigma_log": 0.35, "minimo": 40, "maximo": 260, "decimales": 2},
    "tickets_6m": {"poisson_lambda": 2, "maximo": 12},
    "meses_antiguedad": {"minimo": 1, "maximo": 72},
    "pagos_tardios": {"poisson_lambda": 1.2, "maximo": 5},
    "fuente_crm_a": 0.6,
    "logit": {"intercepto": -1.2, "tickets_6m": 0.45, "pagos_tardios": 0.55, "meses_antiguedad": -0.035,
              "consumo_mensual": 0.004, "consumo_referencia": 120},
    "llamadas_retencion_30d": {"poisson_lambda_si_abandono_0": 0.2, "poisson_lambda_si_abandono_1": 2.5},
    "particion": {"entrenamiento": N_ENTRENAMIENTO, "prueba": N_PRUEBA, "estratificada_por": "abandono"},
    "experimentos": {
        "E1_nulos_tickets": {"abandono_1": 0.35, "abandono_0": 0.10},
        "E2_ruido_pagos": {"fraccion_de_filas": 0.5, "ruido_entero": [-2, 2], "limites": [0, 5]},
        "E3_abandono_a_0": 0.30, "E3r_restaurados": 0.60,
        "E4_filas": 120, "E4_copias_adicionales": 3, "E4_antiguedad_minima_exclusiva": 36,
        "E5_excluye": "pagos_tardios > 0 (queda solo pagos_tardios = 0)",
        "E6_factor_dias": 30,
        "I1_nulos_tickets": 0.30, "I2_factor_dias": 30,
        "I3_factor_unidad": 1000, "I3_fraccion_de_filas": 0.5,
    },
    "anomalias": {"normales": 240, "errores": 10, "legitimas": 10, "mediana_consumo_gb": 60, "sigma_log_consumo": 0.6,
                  "valor_base": 25, "valor_por_gb": 0.9, "ruido_valor": 10},
    "monitoreo": {"n_ventana": N_VENTANA, "W2_factor_consumo": 1.35, "W3_nulos_tickets": 0.25,
                  "W3_fraccion_consumo_x1000": 0.20, "W4_coef_tickets": -0.9,
                  "W4_x": "mismas filas de X que W1 (misma distribucion de X que la referencia)",
                  "W4_c": "calibrado por biseccion para igualar la prevalencia de entrenamiento"},
}
AJUSTES = [  # ajustes de parametros documentados tras una asercion de diseno fallida (nunca se cambia la semilla)
    {"parametro": "monitoreo.W4_coef_tickets", "antes": -0.45, "despues": -0.9,
     "motivo": "con -0,45 la caída de F1 de W4 frente a la prueba de E0 fue 0,0777, por debajo del criterio de degradación (> 0,10) que B15 exige para W4; "
               "con -0,9 (inversión más marcada de la relación tickets-abandono) la caída es > 0,10 con holgura. Solo cambian las etiquetas de W4 y su c calibrado.",
     "exploracion": "rejilla coef_tickets {-0,45; -0,7; -0,9; -1,2} x coef_pagos {0,55; 0,8; 1,1} con las mismas X y los mismos uniformes; se eligió el valor más cercano al original que supera 0,10 con holgura (-0,7 daba 0,117, demasiado cerca del umbral)"},
]

COLUMNAS_CLIENTES = ["id", "consumo_mensual", "tickets_6m", "meses_antiguedad", "pagos_tardios", "fuente",
                     "abandono", "conjunto", "llamadas_retencion_30d"]
COLUMNAS_VENTANA = ["id", "consumo_mensual", "tickets_6m", "meses_antiguedad", "pagos_tardios", "fuente", "abandono"]
VARIABLES_MONITOREO = ["consumo_mensual", "tickets_6m"]


# ------------------------------------------------------------------ utilidades de aleatoriedad
class Aleatorio:
    """Envoltura de la unica corriente. Solo se llama a random()."""

    def __init__(self, semilla):
        self._r = random.Random(semilla)

    def u(self):
        return self._r.random()

    def normal(self):
        u1 = 1.0 - self.u()  # (0, 1]
        u2 = self.u()
        return math.sqrt(-2.0 * math.log(u1)) * math.cos(2.0 * math.pi * u2)

    def poisson(self, lam):
        limite, k, p = math.exp(-lam), 0, 1.0
        while True:
            k += 1
            p *= self.u()
            if p <= limite:
                return k - 1

    def entero(self, a, b):  # uniforme en [a, b]
        return a + int(self.u() * (b - a + 1))

    def barajar(self, lista):  # Fisher-Yates; devuelve una copia
        a = list(lista)
        for i in range(len(a) - 1, 0, -1):
            j = int(self.u() * (i + 1))
            a[i], a[j] = a[j], a[i]
        return a


def sigmoide(x):
    if x >= 0:
        return 1.0 / (1.0 + math.exp(-x))
    e = math.exp(x)
    return e / (1.0 + e)


# ------------------------------------------------------------------ D1: generador de clientes
def generar_x(rng):
    L = PARAMETROS
    z = rng.normal()
    consumo = round(min(max(math.exp(math.log(L["consumo_mensual"]["mediana_lognormal"])
                                      + L["consumo_mensual"]["sigma_log"] * z), L["consumo_mensual"]["minimo"]),
                        L["consumo_mensual"]["maximo"]), 2)
    tickets = min(rng.poisson(L["tickets_6m"]["poisson_lambda"]), L["tickets_6m"]["maximo"])
    meses = rng.entero(L["meses_antiguedad"]["minimo"], L["meses_antiguedad"]["maximo"])
    pagos = min(rng.poisson(L["pagos_tardios"]["poisson_lambda"]), L["pagos_tardios"]["maximo"])
    fuente = "crm_a" if rng.u() < L["fuente_crm_a"] else "crm_b"
    return [consumo, tickets, meses, pagos, fuente]


def eta(consumo, tickets, meses, pagos, intercepto=None, coef_tickets=None):
    g = PARAMETROS["logit"]
    return ((g["intercepto"] if intercepto is None else intercepto)
            + (g["tickets_6m"] if coef_tickets is None else coef_tickets) * tickets
            + g["pagos_tardios"] * pagos + g["meses_antiguedad"] * meses
            + g["consumo_mensual"] * (consumo - g["consumo_referencia"]))


def generar_clientes(rng):
    filas = []
    ll = PARAMETROS["llamadas_retencion_30d"]
    for i in range(N_CLIENTES):
        consumo, tickets, meses, pagos, fuente = generar_x(rng)
        abandono = 1 if rng.u() < sigmoide(eta(consumo, tickets, meses, pagos)) else 0
        llamadas = rng.poisson(ll["poisson_lambda_si_abandono_1"] if abandono else ll["poisson_lambda_si_abandono_0"])
        filas.append([f"M{i + 1:04d}", consumo, tickets, meses, pagos, fuente, abandono, None, llamadas])
    # Particion estratificada: permutacion Fisher-Yates por estrato.
    pos = rng.barajar([i for i, f in enumerate(filas) if f[6] == 1])
    neg = rng.barajar([i for i, f in enumerate(filas) if f[6] == 0])
    tp = int(len(pos) * N_ENTRENAMIENTO / N_CLIENTES + 0.5)
    tn = N_ENTRENAMIENTO - tp
    for lista, n_ent in ((pos, tp), (neg, tn)):
        for k, idx in enumerate(lista):
            filas[idx][7] = "entrenamiento" if k < n_ent else "prueba"
    return filas


def elegir(rng, ids, cantidad):
    """Subconjunto de `cantidad` ids por permutacion Fisher-Yates (primeros k), ordenado por id."""
    return sorted(rng.barajar(ids)[:cantidad])


def redondear_fraccion(n, fraccion):
    return int(n * fraccion + 0.5)


def generar_experimentos(rng, clientes):
    P = PARAMETROS["experimentos"]
    fila = {f[0]: f for f in clientes}
    entren = [f for f in clientes if f[7] == "entrenamiento"]
    prueba = [f for f in clientes if f[7] == "prueba"]
    ids_e1 = [f[0] for f in entren if f[6] == 1]
    ids_e0 = [f[0] for f in entren if f[6] == 0]
    e1 = sorted(elegir(rng, ids_e1, redondear_fraccion(len(ids_e1), P["E1_nulos_tickets"]["abandono_1"]))
                + elegir(rng, ids_e0, redondear_fraccion(len(ids_e0), P["E1_nulos_tickets"]["abandono_0"])))
    # E2: ruido entero en {-2..2} en la mitad de las filas de entrenamiento Y de la mitad de las de prueba.
    e2 = {}
    for grupo in (entren, prueba):
        ids = [f[0] for f in grupo]
        for i in elegir(rng, ids, len(ids) // 2):
            ruido = rng.entero(-2, 2)
            nuevo = min(max(fila[i][4] + ruido, 0), 5)
            if nuevo != fila[i][4]:
                e2[i] = nuevo
    e2 = dict(sorted(e2.items()))
    positivos = [f[0] for f in entren if f[6] == 1]
    e3 = elegir(rng, positivos, redondear_fraccion(len(positivos), P["E3_abandono_a_0"]))
    e3r = elegir(rng, e3, redondear_fraccion(len(e3), P["E3r_restaurados"]))
    candidatos = [f[0] for f in entren if f[6] == 0 and f[3] > P["E4_antiguedad_minima_exclusiva"]]
    e4_ids = candidatos[:P["E4_filas"]]  # por orden de id
    e5 = [f[0] for f in entren if f[4] > 0]
    e6 = {f[0]: f[3] * P["E6_factor_dias"] for f in entren if f[5] == "crm_b"}
    ids_prueba = [f[0] for f in prueba]
    i1 = elegir(rng, ids_prueba, redondear_fraccion(len(ids_prueba), P["I1_nulos_tickets"]))
    i2 = {f[0]: f[3] * P["I2_factor_dias"] for f in prueba if f[5] == "crm_b"}
    i3_ids = elegir(rng, ids_prueba, redondear_fraccion(len(ids_prueba), P["I3_fraccion_de_filas"]))
    i3 = {i: round(fila[i][1] * P["I3_factor_unidad"], 2) for i in i3_ids}
    ex = {
        "E0": {"titulo": "Referencia", "conjunto_modificado": None, "reentrena": True, "imputador_con_indicador": False,
               "columnas_extra": [], "cambios": {}},
        "E1": {"titulo": "Valores faltantes no aleatorios en tickets", "conjunto_modificado": "entrenamiento",
               "reentrena": True, "imputador_con_indicador": False, "columnas_extra": [],
               "cambios": {"tickets_6m_a_nulo": e1}},
        "E1r": {"titulo": "Remediación: imputación con indicador de faltante", "conjunto_modificado": "entrenamiento",
                "reentrena": True, "imputador_con_indicador": True, "columnas_extra": [],
                "cambios": {"tickets_6m_a_nulo": e1}},
        "E2": {"titulo": "Ruido de medición en pagos tardíos (entrenamiento y prueba)", "conjunto_modificado": "ambos",
               "reentrena": True, "imputador_con_indicador": False, "columnas_extra": [],
               "cambios": {"pagos_tardios": e2}},
        "E3": {"titulo": "Error de etiquetado: bajas registradas tarde", "conjunto_modificado": "entrenamiento",
               "reentrena": True, "imputador_con_indicador": False, "columnas_extra": [],
               "cambios": {"abandono_a_0": e3}},
        "E3r": {"titulo": "Remediación: revisión de una muestra de etiquetas", "conjunto_modificado": "entrenamiento",
                "reentrena": True, "imputador_con_indicador": False, "columnas_extra": [],
                "cambios": {"abandono_a_0": e3, "abandono_a_1": e3r}},
        "E4": {"titulo": "Duplicados de clientes antiguos que no abandonan", "conjunto_modificado": "entrenamiento",
               "reentrena": True, "imputador_con_indicador": False, "columnas_extra": [],
               "cambios": {"copias_adicionales": {i: P["E4_copias_adicionales"] for i in e4_ids}}},
        "E4r": {"titulo": "Remediación: deduplicación por id (identidad con E0)", "conjunto_modificado": "entrenamiento",
                "reentrena": False, "identidad_con": "E0", "imputador_con_indicador": False, "columnas_extra": [],
                "cambios": {"copias_adicionales": {i: P["E4_copias_adicionales"] for i in e4_ids},
                            "deduplicar_por": "id"}},
        "E5": {"titulo": "Sesgo de selección: solo clientes sin pagos tardíos", "conjunto_modificado": "entrenamiento",
               "reentrena": True, "imputador_con_indicador": False, "columnas_extra": [],
               "cambios": {"excluir": e5}},
        "E6": {"titulo": "Problema de integración: antigüedad en días en crm_b (entrenamiento)",
               "conjunto_modificado": "entrenamiento", "reentrena": True, "imputador_con_indicador": False,
               "columnas_extra": [], "cambios": {"meses_antiguedad": e6}},
        "E6r": {"titulo": "Remediación: conversión por fuente (identidad con E0)",
                "conjunto_modificado": "entrenamiento", "reentrena": False, "identidad_con": "E0",
                "imputador_con_indicador": False, "columnas_extra": [],
                "cambios": {"meses_antiguedad": e6, "meses_antiguedad_dividir_30": sorted(e6)}},
        "E7": {"titulo": "Fuga: variable que llega del futuro (llamadas de retención)", "conjunto_modificado": None,
               "reentrena": True, "imputador_con_indicador": False, "columnas_extra": ["llamadas_retencion_30d"],
               "cambios": {}},
        "I1": {"titulo": "Inferencia: 30 % de tickets nulo en prueba", "conjunto_modificado": "prueba",
               "reentrena": False, "modelo": "E0", "imputador_con_indicador": False, "columnas_extra": [],
               "cambios": {"tickets_6m_a_nulo": i1}},
        "I2": {"titulo": "Inferencia: antigüedad en días en crm_b (prueba)", "conjunto_modificado": "prueba",
               "reentrena": False, "modelo": "E0", "imputador_con_indicador": False, "columnas_extra": [],
               "cambios": {"meses_antiguedad": i2}},
        "I3": {"titulo": "Inferencia: consumo multiplicado por 1000 en el 50 % de las filas de prueba",
               "conjunto_modificado": "prueba", "reentrena": False, "modelo": "E0", "imputador_con_indicador": False,
               "columnas_extra": [], "cambios": {"consumo_mensual": i3}},
    }
    return ex, len(e4_ids), len(candidatos)


# ------------------------------------------------------------------ D3: PSI, KS, nulos
def a_fraccion(v):
    return Fraction(str(v))


def cuantil_entero(xs, a, b):
    """Cuantil p = a/b por posicion entera (xs ordenado, Fractions). Devuelve (valor, exacto)."""
    n = len(xs)
    h = (n - 1) * a
    f, r = h // b, h % b
    if f >= n - 1:
        return xs[n - 1], True
    return xs[f] + Fraction(r, b) * (xs[f + 1] - xs[f]), (r == 0 or xs[f] == xs[f + 1])


def bordes_deciles(ref):
    """Bordes (valor Fraction, exacto) de los 9 deciles de ref sin nulos, sin repetidos."""
    xs = sorted(a_fraccion(v) for v in ref if v is not None)
    out = []
    for i in range(1, 10):
        q, exacto = cuantil_entero(xs, i, 10)
        if not out or out[-1][0] != q:
            out.append((q, exacto))
    return out


def conteos(valores, bordes):
    es = [b[0] for b in bordes]
    c = [0] * (len(es) + 1)
    for v in valores:
        if v is not None:
            c[bisect_left(es, a_fraccion(v))] += 1
    return c


def psi(ref, obs, eps=0.0001):
    """PSI segun B16. Devuelve (psi|None, bordes). Proporcion 0 -> eps."""
    bordes = bordes_deciles(ref)
    cr, co = conteos(ref, bordes), conteos(obs, bordes)
    nr, no = sum(cr), sum(co)
    if nr == 0 or no == 0:
        return None, bordes
    total = 0.0
    for a, b in zip(cr, co):
        r = a / nr or eps
        o = b / no or eps
        total += (o - r) * math.log(o / r)
    return total, bordes


def margen_bordes(obs, bordes):
    """Distancia relativa minima entre un valor y un borde NO exacto (interpolado). Igualdad exacta -> 0."""
    peor = None
    for v in obs:
        if v is None:
            continue
        fv = a_fraccion(v)
        for q, exacto in bordes:
            if exacto:
                continue
            d = abs(fv - q) / max(Fraction(1), abs(q))
            if peor is None or d < peor:
                peor = d
    return peor


def ks(ref, obs):
    a = sorted(v for v in ref if v is not None)
    b = sorted(v for v in obs if v is not None)
    if not a or not b:
        return None
    n1, n2 = len(a), len(b)
    mejor = 0
    for x in sorted(set(a) | set(b)):
        mejor = max(mejor, abs(bisect_right(a, x) * n2 - bisect_right(b, x) * n1))
    return mejor / (n1 * n2)


def tasa_nulos(v):
    return sum(1 for x in v if x is None) / len(v)


def media(v):
    w = [x for x in v if x is not None]
    return sum(w) / len(w)


def estadisticos_ventana(ref_cols, filas, idx):
    out = {}
    for nombre in VARIABLES_MONITOREO:
        j = idx[nombre]
        obs = [f[j] for f in filas]
        p, bordes = psi(ref_cols[nombre], obs)
        out[nombre] = {"psi": p, "ks": ks(ref_cols[nombre], obs), "tasa_nulos": tasa_nulos(obs),
                       "diferencia_medias": media(obs) - media(ref_cols[nombre]),
                       "n_intervalos": len(bordes) + 1, "margen_borde": margen_bordes(obs, bordes)}
    return out


def generar_ventanas(rng, clientes):
    P = PARAMETROS["monitoreo"]
    entren = [f for f in clientes if f[7] == "entrenamiento"]
    prev_ref = sum(f[6] for f in entren) / len(entren)

    def con_etiquetas(xs, calcular):
        return [x + [1 if rng.u() < sigmoide(calcular(x)) else 0] for x in xs]

    base = lambda x: eta(x[0], x[1], x[2], x[3])
    ventanas = {}
    # W1: estable
    x1 = [generar_x(rng) for _ in range(N_VENTANA)]
    ventanas["W1"] = con_etiquetas(x1, base)
    # W2: consumo +35 %, misma relacion X->y (etiquetas con el consumo ya desplazado)
    x2 = [generar_x(rng) for _ in range(N_VENTANA)]
    for x in x2:
        x[0] = round(x[0] * P["W2_factor_consumo"], 2)
    ventanas["W2"] = con_etiquetas(x2, base)
    # W3: calidad (nulos en tickets y consumo en COP x1000); etiquetas con los valores previos a la corrupcion
    x3 = [generar_x(rng) for _ in range(N_VENTANA)]
    w3 = con_etiquetas(x3, base)
    ids = list(range(N_VENTANA))
    for i in elegir(rng, ids, redondear_fraccion(N_VENTANA, P["W3_nulos_tickets"])):
        w3[i][1] = None
    for i in elegir(rng, ids, redondear_fraccion(N_VENTANA, P["W3_fraccion_consumo_x1000"])):
        w3[i][0] = round(w3[i][0] * 1000, 2)
    ventanas["W3"] = w3
    # W4: misma X que W1, relacion invertida en tickets; c calibrado por biseccion
    u4 = [rng.u() for _ in range(N_VENTANA)]

    def prevalencia(c):
        return sum(1 for x, u in zip(x1, u4) if u < sigmoide(eta(x[0], x[1], x[2], x[3], c, P["W4_coef_tickets"]))) / N_VENTANA

    lo, hi = -6.0, 6.0
    for _ in range(80):
        mid = (lo + hi) / 2
        if prevalencia(mid) < prev_ref:
            lo = mid
        else:
            hi = mid
    c4 = round(hi, 6)
    ventanas["W4"] = [x + [1 if u < sigmoide(eta(x[0], x[1], x[2], x[3], c4, P["W4_coef_tickets"])) else 0]
                      for x, u in zip(x1, u4)]
    # W5: como W2 pero sin etiquetas (muestra independiente)
    x5 = [generar_x(rng) for _ in range(N_VENTANA)]
    for x in x5:
        x[0] = round(x[0] * P["W2_factor_consumo"], 2)
    ventanas["W5"] = [x + [None] for x in x5]
    out = {}
    for w, filas in ventanas.items():
        out[w] = [[f"{w}-{i + 1:03d}"] + f for i, f in enumerate(filas)]
    return out, c4, prev_ref


# ------------------------------------------------------------------ D2: anomalias
def generar_anomalias(rng):
    A = PARAMETROS["anomalias"]

    def normal():
        c = round(min(max(math.exp(math.log(A["mediana_consumo_gb"]) + A["sigma_log_consumo"] * rng.normal()), 5), 400), 2)
        v = round(max(A["valor_base"] + A["valor_por_gb"] * c + A["ruido_valor"] * rng.normal(), 20), 2)
        return c, v

    items = []  # (referencia, tipo, valor, consumo)
    for _ in range(A["normales"]):
        c, v = normal()
        items.append(("normal", "normal", v, c))
    for _ in range(2):
        c, v = normal()
        items.append(("error", "valor_negativo", -v, c))
    for _ in range(3):
        c, v = normal()
        items.append(("error", "unidad_x1000", round(v * 1000, 2), c))
    for _ in range(2):
        _, v = normal()
        items.append(("error", "consumo_imposible", v, round(2100 + 1900 * rng.u(), 2)))
    for _ in range(3):
        items.append(("error", "cobro_sin_consumo", round(120 + 280 * rng.u(), 2), 0))
    for _ in range(5):  # empresa grande: relacion valor-consumo conservada, muy por encima de la masa
        c = round(650 + 300 * rng.u(), 2)
        items.append(("anomalia_legitima", "empresa_grande",
                      round(A["valor_base"] + A["valor_por_gb"] * c + A["ruido_valor"] * rng.normal(), 2), c))
    for _ in range(5):  # pico de promocion documentada: bolsa de datos con descuento
        c = round(420 + 200 * rng.u(), 2)
        items.append(("anomalia_legitima", "pico_promocion",
                      round(0.8 * (A["valor_base"] + A["valor_por_gb"] * c + A["ruido_valor"] * rng.normal()), 2), c))
    items = rng.barajar(items)
    eventos = [[f"A{i + 1:03d}", v, c, ref, tipo] for i, (ref, tipo, v, c) in enumerate(items)]
    limpio = [e for e in eventos if e[3] == "normal"]
    return eventos, limpio


def margen_anomalias(filas, nombre):
    """Margen de seguridad B13: falla si un valor esta a < 1e-6 relativo de un umbral publicado."""
    problemas, minimo = [], None
    for j, var in ((1, "valor"), (2, "consumo_gb")):
        xs = [a_fraccion(f[j]) for f in filas]
        n = len(xs)
        mu = sum(xs) / n
        var2 = sum((x - mu) ** 2 for x in xs) / n
        for k in (Fraction(2), Fraction(5, 2), Fraction(3)):
            umbral = k * k * var2
            for f, x in zip(filas, xs):
                d = abs((x - mu) ** 2 - umbral) / umbral
                minimo = d if minimo is None or d < minimo else minimo
                if d < Fraction(1, 10 ** 6):
                    problemas.append(f"{nombre}: z k={k} {var} {f[0]} margen {float(d):.2e}")
        s = sorted(xs)
        q1, _ = cuantil_entero(s, 1, 4)
        q3, _ = cuantil_entero(s, 3, 4)
        iqr = q3 - q1
        for k in (Fraction(3, 2), Fraction(3)):
            for lim in (q1 - k * iqr, q3 + k * iqr):
                for f, x in zip(filas, xs):
                    d = abs(x - lim) / max(Fraction(1), abs(lim))
                    minimo = d if minimo is None or d < minimo else minimo
                    if d < Fraction(1, 10 ** 6):
                        problemas.append(f"{nombre}: IQR k={k} {var} {f[0]} margen {float(d):.2e}")
    for f in filas:
        for valor, umbral in ((f[1], 0), (f[2], 1000), (f[1], 100)):
            if valor != umbral and abs(valor - umbral) < 1e-6 * max(1, abs(umbral)):
                problemas.append(f"{nombre}: regla {f[0]} {valor} cerca de {umbral}")
        if f[2] != 0 and abs(f[2]) < 1e-6:
            problemas.append(f"{nombre}: consumo {f[0]} casi 0")
    return problemas, minimo


def reglas_alertan(f):
    return f[1] < 0 or f[2] > 1000 or (f[2] == 0 and f[1] > 100)


# ------------------------------------------------------------------ D4: hashes y serializacion canonica
CLAVE = re.compile(r"^[a-z0-9_]+$")
LIMITE_ENTERO = 2 ** 53


def validar_canon(v, ruta="$"):
    if v is None or isinstance(v, bool):
        return
    if isinstance(v, int):
        if not -LIMITE_ENTERO < v < LIMITE_ENTERO:
            raise ValueError(f"canon: entero fuera de rango en {ruta}")
        return
    if isinstance(v, float):
        raise ValueError(f"canon: número no entero en {ruta}")
    if isinstance(v, str):
        if unicodedata.normalize("NFC", v) != v:
            raise ValueError(f"canon: cadena no NFC en {ruta}")
        for ch in v:
            o = ord(ch)
            if o < 0x20 or 0xD800 <= o <= 0xDFFF:
                raise ValueError(f"canon: carácter prohibido U+{o:04X} en {ruta}")
        return
    if isinstance(v, list):
        for i, x in enumerate(v):
            validar_canon(x, f"{ruta}[{i}]")
        return
    if isinstance(v, dict):
        for k, x in v.items():
            if not isinstance(k, str) or not CLAVE.match(k):
                raise ValueError(f"canon: clave inválida {k!r} en {ruta}")
            validar_canon(x, f"{ruta}.{k}")
        return
    raise ValueError(f"canon: tipo no admitido {type(v).__name__} en {ruta}")


def canon(v):
    validar_canon(v)
    return json.dumps(v, ensure_ascii=False, sort_keys=True, separators=(",", ":"))


def sha(texto):
    return hashlib.sha256(texto.encode("utf-8")).hexdigest()


def hash_contenido(evento):
    return sha(canon(evento))


def hash_bloque(r):
    return sha(canon({"actor": r["actor"], "fecha": r["fecha"], "hash_anterior": r["hash_anterior"],
                      "hash_contenido": r["hash_contenido"], "indice": r["indice"]}))


EVENTOS_CADENA = [
    ("2026-11-03", "Steward de datos", {"tipo": "calidad", "objeto": "clientes_crm", "decision": "abrir_incidente",
                                          "detalle": "La antigüedad de crm_b llega en días", "severidad": 2}),
    ("2026-11-04", "Responsable del dominio", {"tipo": "decision", "objeto": "clientes_crm", "decision": "corregir_en_origen",
                                                "plazo_dias": 10, "responsable": "ingeniería de datos"}),
    ("2026-11-06", "Ingeniero de datos", {"tipo": "remediacion", "objeto": "clientes_crm", "accion": "convertir_dias_a_meses",
                                           "filas_afectadas": 387, "verificado": True}),
    ("2026-11-10", "Comité de calidad", {"tipo": "aprobacion", "objeto": "modelo_abandono_v2", "aprobado": False,
                                          "motivo": "F1 en la ventana W4 por debajo del criterio operativo"}),
    ("2026-11-12", "Oficial de gobierno", {"tipo": "decision", "objeto": "modelo_abandono_v2", "decision": "reentrenar",
                                            "plazo_dias": 15}),
    ("2026-11-18", "Ingeniero de datos", {"tipo": "remediacion", "objeto": "modelo_abandono_v2",
                                           "accion": "reentrenar_con_etiquetas_revisadas", "filas_revisadas": 120}),
    ("2026-11-25", "Comité de calidad", {"tipo": "aprobacion", "objeto": "modelo_abandono_v3", "aprobado": True,
                                          "motivo": "Etiquetas revisadas y monitoreo activo"}),
    ("2026-12-02", "Oficial de gobierno", {"tipo": "cierre", "objeto": "caso_integrador", "estado": "cerrado",
                                            "evidencias": 7}),
]


def armar_registro(indice, fecha, actor, evento, anterior):
    r = {"indice": indice, "fecha": fecha, "actor": actor, "evento": evento, "hash_contenido": hash_contenido(evento),
         "hash_anterior": anterior}
    r["hash_bloque"] = hash_bloque(r)
    return r


def cadena_original():
    regs, anterior = [], ZEROS64
    for i, (fecha, actor, evento) in enumerate(EVENTOS_CADENA, start=1):
        r = armar_registro(i, fecha, actor, evento, anterior)
        regs.append(r)
        anterior = r["hash_bloque"]
    return regs


def verificar(regs, anclaje):
    """Verificacion de diseno (la referencia la reimplementa de forma independiente)."""
    for pos, r in enumerate(regs):
        if hash_contenido(r["evento"]) != r["hash_contenido"]:
            return {"primer_invalido": r["indice"], "motivo": "contenido_alterado", "anclaje_coincide": None}
        if hash_bloque(r) != r["hash_bloque"]:
            return {"primer_invalido": r["indice"], "motivo": "bloque_alterado", "anclaje_coincide": None}
        previo = ZEROS64 if pos == 0 else regs[pos - 1]["hash_bloque"]
        if r["hash_anterior"] != previo:
            return {"primer_invalido": r["indice"], "motivo": "enlace_roto", "anclaje_coincide": None}
    ok = any(r["indice"] == anclaje["indice"] and r["hash_bloque"] == anclaje["hash_bloque"] for r in regs)
    return {"primer_invalido": None, "motivo": None, "anclaje_coincide": ok}


def rehacer(regs, desde, recalcular_contenido=False):
    """Recalcula hashes de los registros desde la posicion `desde` (0-based) en adelante (atacante que reencadena)."""
    out = [dict(r) for r in regs]
    for k in range(desde, len(out)):
        r = out[k]
        if recalcular_contenido and k == desde:
            r["hash_contenido"] = hash_contenido(r["evento"])
        r["hash_anterior"] = out[k - 1]["hash_bloque"] if k > 0 else ZEROS64
        r["hash_bloque"] = hash_bloque(r)
    return out


def escenarios_cadena(orig, anclaje):
    def copia(regs):
        return [dict(r, evento=dict(r["evento"])) for r in regs]

    def marca(texto):
        return {"op": texto}

    # 2: A modifica el evento del registro 4 (aprobacion falsificada)
    a = copia(orig)
    a[3]["evento"] = {"tipo": "aprobacion", "objeto": "modelo_abandono_v2", "aprobado": True,
                      "motivo": "Cumple el criterio operativo"}
    # 3: B ademas recalcula hash_contenido del 4
    b = copia(a)
    b[3]["hash_contenido"] = hash_contenido(b[3]["evento"])
    # 4: C ademas recalcula hash_bloque del 4
    c = copia(b)
    c[3]["hash_bloque"] = hash_bloque(c[3])
    # 5: D recalcula todos los posteriores (reencadenamiento)
    d = rehacer(c, 3)
    # 6: cambia el actor del 4 sin tocar hashes
    e = copia(orig)
    e[3]["actor"] = "Oficial de gobierno"
    # 7: elimina el registro 3
    f = copia(orig)
    del f[2]
    # 8: trunca la cola (elimina 7 y 8)
    g = copia(orig)[:6]
    defs = [
        ("original", "Cadena original válida", "ninguno", [], orig),
        ("a_modifica_contenido", "A modifica el evento del registro 4", "A",
         [{"op": "modificar_evento", "indice": 4}], a),
        ("b_recalcula_contenido", "B además recalcula el hash de contenido del 4", "B",
         [{"op": "modificar_evento", "indice": 4}, {"op": "recalcular_hash_contenido", "indice": 4}], b),
        ("c_recalcula_bloque", "C además recalcula el hash del bloque 4", "C",
         [{"op": "modificar_evento", "indice": 4}, {"op": "recalcular_hash_contenido", "indice": 4},
          {"op": "recalcular_hash_bloque", "indice": 4}], c),
        ("d_reencadena", "D recalcula todos los registros posteriores (reencadenamiento)", "D",
         [{"op": "modificar_evento", "indice": 4}, {"op": "recalcular_hash_contenido", "indice": 4},
          {"op": "recalcular_hash_bloque", "indice": 4}, {"op": "reencadenar_desde", "indice": 5}], d),
        ("cambia_actor", "Se cambia el actor del registro 4 sin tocar hashes", "E",
         [{"op": "modificar_actor", "indice": 4, "actor": "Oficial de gobierno"}], e),
        ("elimina_registro", "Se elimina el registro 3", "F", [{"op": "eliminar_registro", "indice": 3}], f),
        ("trunca_cola", "Se truncan los registros 7 y 8", "G",
         [{"op": "eliminar_registro", "indice": 7}, {"op": "eliminar_registro", "indice": 8}], g),
    ]
    out = []
    for n, (ident, titulo, atacante, ops, regs) in enumerate(defs, start=1):
        out.append({"id": ident, "orden": n, "titulo": titulo, "atacante": atacante, "operaciones": ops,
                    "registros": regs, "esperado_diseno": verificar(regs, anclaje)})
    return out


def vectores_sha():
    mensajes = [("vacio", ""), ("abc", "abc"),
                ("dos_bloques", "abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq"),
                ("gobernanza", "Gobernanza de datos")]
    for n in (55, 56, 63, 64, 65, 119, 120, 1000):
        mensajes.append((f"a_x{n}", "a" * n))
    mensajes.append(("utf8_cruza_bloque", "a" * 63 + "ñ" + "áéíóú" * 3))
    mensajes.append(("utf8_cadena_larga", "Integridad verificable: señal, niño, acción y corazón " * 3))
    out = []
    for ident, m in mensajes:
        out.append({"id": ident, "mensaje": m, "bytes_utf8": len(m.encode("utf-8")), "sha256": sha(m)})
    mill = "a" * 1_000_000
    out.append({"id": "millon_a", "mensaje": None, "repetir": {"texto": "a", "veces": 1_000_000},
                "bytes_utf8": len(mill), "sha256": sha(mill), "opcional": True})
    return out


def vectores_canon():
    valores = [
        ("objeto_simple", {"b": 2, "a": 1}),
        ("anidado_orden", {"z": {"y": [3, 2, 1], "x": None}, "a": {"c": True, "b": False}}),
        ("acentos", {"actor": "Comité de calidad", "nota": "señal, niño y acción"}),
        ("comillas_y_barra", {"texto": "dijo \"hola\" y escribió C:\\datos\\ruta"}),
        ("enteros_negativos", {"n": -1, "cero": 0, "grande": 9007199254740991, "pequeno": -9007199254740991}),
        ("lista_mixta", [1, "dos", None, True, {"k": [ ]}]),
        ("lista_vacia_y_objeto_vacio", {"a": [], "b": {}}),
        ("claves_con_digitos_y_guion_bajo", {"x_10": 1, "x_2": 2, "x_1": 3}),
        ("cadena_vacia", {"vacia": ""}),
        ("unicode_no_latino", {"saludo": "Привет, 世界 ✓"}),
        ("lista_de_ids", ["L01", "L02", "L04"]),
    ]
    return [{"id": i, "valor": v, "canon": canon(v), "sha256": sha(canon(v))} for i, v in valores]


# ------------------------------------------------------------------ Adquisicion avanzada (RF-C05-03)
ADQ_FILAS = [  # id, ts_evento (s), ts_llegada (s), valor, fuente; en orden de llegada
    ["L01", 20, 22, 21.4, "sensor_a"], ["L02", 70, 73, 21.9, "sensor_b"], ["L03", 130, 133, 22.3, "sensor_a"],
    ["L04", 190, 192, 22.1, "sensor_b"], ["L05", 250, 253, 22.8, "sensor_a"], ["L06", 310, 312, 23.0, "sensor_b"],
    ["L07", 360, 362, 23.4, "sensor_a"], ["L07", 360, 366, 23.4, "sensor_a"], ["L08", 420, 423, None, "sensor_b"],
    ["L09", 480, 482, 24.1, "sensor_a"], ["L10", 560, 563, 24.6, "sensor_b"], ["L11", 610, 612, 24.9, "sensor_a"],
    ["L12", 660, 662, 25.2, "sensor_b"], ["L13", 725, 727, 25.0, "sensor_a"], ["L14", 790, 793, 25.4, "sensor_b"],
    ["L15", 540, 800, 24.3, "sensor_a"], ["L16", 850, 852, 25.7, "sensor_b"], ["L17", 905, 907, 999, "sensor_a"],
    ["L18", 960, 962, 26.0, "sensor_b"], ["L19", 1030, 1032, 26.2, "sensor_a"], ["L21", 1080, 1082, 26.4, "sensor_a"],
    ["L20", 870, 1100, 25.8, "sensor_b"], ["L22", 1150, 1152, 26.5, "sensor_b"], ["L22", 1150, 1155, 26.5, "sensor_b"],
]
ADQ_VENTANA, ADQ_TOLERANCIA, ADQ_RANGO = 300, 120, [0, 50]


def procesar_flujo(filas):
    """Procesamiento de diseno (la referencia lo reimplementa). Devuelve conteos por ventana y por lote."""
    vistos, cerradas, ventanas = set(), set(), {}
    orden = []
    for ident, ts_e, ts_l, valor, fuente in filas:
        for k in list(ventanas):
            if k not in cerradas and (k + 1) * ADQ_VENTANA + ADQ_TOLERANCIA <= ts_l:
                cerradas.add(k)
        k = ts_e // ADQ_VENTANA
        w = ventanas.setdefault(k, {"aceptados": [], "duplicados": 0, "invalidos": 0, "tardios": 0})
        if valor is None or not ADQ_RANGO[0] <= valor <= ADQ_RANGO[1]:
            w["invalidos"] += 1
        elif ident in vistos:
            w["duplicados"] += 1
        elif k in cerradas or (k + 1) * ADQ_VENTANA + ADQ_TOLERANCIA <= ts_l:
            vistos.add(ident)
            w["tardios"] += 1
        else:
            vistos.add(ident)
            w["aceptados"].append(ident)
        orden.append(ident)
    return {str(k): {"aceptados": len(v["aceptados"]), "duplicados": v["duplicados"], "invalidos": v["invalidos"],
                     "tardios": v["tardios"]} for k, v in sorted(ventanas.items())}


# ------------------------------------------------------------------ serializacion compacta
def _ln(v):
    return json.dumps(v, ensure_ascii=False, separators=(",", ":"), allow_nan=False)


def volcar(o, nivel=0):
    pad, cierre = " " * (nivel + 1), " " * nivel
    if isinstance(o, dict):
        if not o:
            return "{}"
        if all(not isinstance(v, (list, dict)) for v in o.values()) or len(_ln(o)) <= 600:
            return _ln(o)
        return "{\n" + ",\n".join(f"{pad}{_ln(str(k))}: {volcar(v, nivel + 1)}" for k, v in o.items()) + "\n" + cierre + "}"
    if isinstance(o, list):
        if not o:
            return "[]"
        if all(not isinstance(x, (list, dict)) for x in o):
            return _ln(o)
        if all(isinstance(x, list) and all(not isinstance(y, (list, dict)) for y in x) for x in o):
            return "[\n" + ",\n".join(pad + _ln(x) for x in o) + "\n" + cierre + "]"
        return "[\n" + ",\n".join(pad + volcar(x, nivel + 1) for x in o) + "\n" + cierre + "]"
    return _ln(o)


def texto_navegador(texto, nombre, global_name, script):
    return (f"/* Generado por {script} a partir de tests/fixtures/c05/{nombre}. No editar a mano. */\n"
            f"window.{global_name} = " + texto.rstrip("\n") + ";\n")


# ------------------------------------------------------------------ construccion y aserciones
def construir():
    rng = Aleatorio(SEMILLA)
    aserciones = []

    def afirma(ident, descripcion, valor, ok):
        aserciones.append({"id": ident, "descripcion": descripcion, "valor": valor, "ok": bool(ok)})

    clientes = generar_clientes(rng)
    entren = [f for f in clientes if f[7] == "entrenamiento"]
    prueba = [f for f in clientes if f[7] == "prueba"]
    prev_g = sum(f[6] for f in clientes) / N_CLIENTES
    prev_e = sum(f[6] for f in entren) / len(entren)
    prev_p = sum(f[6] for f in prueba) / len(prueba)
    afirma("B1_prevalencia_global", "prevalencia global entre 0,30 y 0,40", round(prev_g, 4), 0.30 <= prev_g <= 0.40)
    afirma("B1_prevalencia_entrenamiento", "|entrenamiento - global| <= 0,02", round(prev_e, 4), abs(prev_e - prev_g) <= 0.02)
    afirma("B1_prevalencia_prueba", "|prueba - global| <= 0,02", round(prev_p, 4), abs(prev_p - prev_g) <= 0.02)
    afirma("B2_particion", "600 entrenamiento y 400 prueba", [len(entren), len(prueba)],
           (len(entren), len(prueba)) == (N_ENTRENAMIENTO, N_PRUEBA))
    experimentos, n_e4, n_cand = generar_experimentos(rng, clientes)
    afirma("B12_candidatos_E4", "al menos 120 clientes con abandono 0 y antigüedad > 36 en entrenamiento", n_cand, n_cand >= 120)
    e5 = experimentos["E5"]["cambios"]["excluir"]
    restantes = [f for f in entren if f[4] == 0]
    afirma("E5_restantes", "E5 conserva filas de ambas clases", [len(restantes), sum(f[6] for f in restantes)],
           len(restantes) >= 100 and 20 <= sum(f[6] for f in restantes) < len(restantes))

    eventos, limpio = generar_anomalias(rng)
    for nombre, lote in (("eventos", eventos), ("limpio", limpio)):
        problemas, minimo = margen_anomalias(lote, nombre)
        afirma(f"B13_margen_{nombre}", "ningún valor a < 1e-6 relativo de un umbral z/IQR/regla",
               None if minimo is None else float(f"{float(minimo):.3e}"), not problemas)
        for p in problemas:
            afirma("B13_detalle", p, None, False)
    afirma("D2_lote_limpio_sin_alertas_reglas", "el lote limpio no activa ninguna regla determinista",
           sum(1 for f in limpio if reglas_alertan(f)), not any(reglas_alertan(f) for f in limpio))
    tipos = {}
    for e in eventos:
        tipos[e[4]] = tipos.get(e[4], 0) + 1
    afirma("D2_composicion", "240 normales, 10 errores (2/3/2/3), 10 legítimas (5/5)", tipos,
           tipos == {"normal": 240, "valor_negativo": 2, "unidad_x1000": 3, "consumo_imposible": 2,
                     "cobro_sin_consumo": 3, "empresa_grande": 5, "pico_promocion": 5})
    reglas_errores = sum(1 for e in eventos if e[3] == "error" and reglas_alertan(e))
    reglas_legit = sum(1 for e in eventos if e[3] == "anomalia_legitima" and reglas_alertan(e))
    afirma("D2_reglas", "las reglas capturan 7 de 10 errores (no los x1000) y 0 legítimas", [reglas_errores, reglas_legit],
           reglas_errores == 7 and reglas_legit == 0)

    ventanas, c4, prev_ref = generar_ventanas(rng, clientes)
    idx = {n: i for i, n in enumerate(COLUMNAS_VENTANA)}
    ref_cols = {n: [f[COLUMNAS_CLIENTES.index(n)] for f in entren] for n in VARIABLES_MONITOREO}
    stats = {w: estadisticos_ventana(ref_cols, filas, idx) for w, filas in ventanas.items()}
    prev_w = {w: (None if filas[0][idx["abandono"]] is None else sum(f[idx["abandono"]] for f in filas) / len(filas))
              for w, filas in ventanas.items()}
    for w, s in stats.items():
        for v in s.values():
            if v["margen_borde"] is not None:
                afirma(f"B16_margen_{w}", "ningún valor a < 1e-6 relativo de un borde interpolado", float(f"{float(v['margen_borde']):.3e}"),
                       v["margen_borde"] >= Fraction(1, 10 ** 6))
    afirma("B15_W1", "W1: PSI < 0,10 en ambas variables y sin nulos",
           {n: round(stats["W1"][n]["psi"], 6) for n in VARIABLES_MONITOREO},
           all(stats["W1"][n]["psi"] < 0.10 and stats["W1"][n]["tasa_nulos"] == 0 for n in VARIABLES_MONITOREO))
    for w in ("W2", "W5"):
        afirma(f"B15_{w}", f"{w}: PSI de consumo > 0,25 y nulos < 0,05", round(stats[w]["consumo_mensual"]["psi"], 6),
               stats[w]["consumo_mensual"]["psi"] > 0.25
               and all(stats[w][n]["tasa_nulos"] < 0.05 for n in VARIABLES_MONITOREO))
    afirma("B15_W3", "W3: tasa de nulos de tickets > 0,05", round(stats["W3"]["tickets_6m"]["tasa_nulos"], 4),
           stats["W3"]["tickets_6m"]["tasa_nulos"] > 0.05)
    afirma("B15_W4_psi", "W4: ambos PSI < 0,10", {n: round(stats["W4"][n]["psi"], 6) for n in VARIABLES_MONITOREO},
           all(stats["W4"][n]["psi"] < 0.10 for n in VARIABLES_MONITOREO))
    afirma("B15_W4_prevalencia", "W4: prevalencia a ±3 pp de la de entrenamiento",
           {"entrenamiento": round(prev_ref, 4), "W4": round(prev_w["W4"], 4), "c": c4},
           abs(prev_w["W4"] - prev_ref) <= 0.03)

    # D4 y adquisicion (sin aleatoriedad)
    orig = cadena_original()
    anclaje = {"indice": 8, "hash_bloque": orig[-1]["hash_bloque"]}
    escenarios = escenarios_cadena(orig, anclaje)
    esperado = {"original": (None, None, True), "a_modifica_contenido": (4, "contenido_alterado", None),
                "b_recalcula_contenido": (4, "bloque_alterado", None), "c_recalcula_bloque": (5, "enlace_roto", None),
                "d_reencadena": (None, None, False), "cambia_actor": (4, "bloque_alterado", None),
                "elimina_registro": (4, "enlace_roto", None), "trunca_cola": (None, None, False)}
    for s in escenarios:
        r = s["esperado_diseno"]
        afirma(f"B22_{s['id']}", "diagnóstico de la escalera del atacante",
               [r["primer_invalido"], r["motivo"], r["anclaje_coincide"]],
               (r["primer_invalido"], r["motivo"], r["anclaje_coincide"]) == esperado[s["id"]])
    diseno = procesar_flujo(ADQ_FILAS)
    totales = {k: sum(v[k] for v in diseno.values()) for k in ("aceptados", "duplicados", "invalidos", "tardios")}
    afirma("RF03_composicion", "24 lecturas: 2 duplicados, 2 tardíos, 2 inválidos", totales,
           len(ADQ_FILAS) == 24 and (totales["duplicados"], totales["tardios"], totales["invalidos"]) == (2, 2, 2)
           and totales["aceptados"] == 18)
    afirma("RF03_orden_llegada", "las filas están en orden de llegada", None,
           all(a[2] <= b[2] for a, b in zip(ADQ_FILAS, ADQ_FILAS[1:])))
    vsha, vcanon = vectores_sha(), vectores_canon()

    fallidas = [a for a in aserciones if not a["ok"]]
    if fallidas:
        raise SystemExit("ASERCIONES DE DISEÑO FALLIDAS (ajuste un parámetro documentado de PARAMETROS, no la semilla):\n"
                         + "\n".join(f"  - {a['id']}: {a['descripcion']} -> {a['valor']}" for a in fallidas))

    def tabla(filas):
        return filas

    ds = {
        "_descripcion": "Caso sintético de la Clase 05 (gobernanza avanzada e IA): operador de telecomunicaciones ficticio. Calidad de datos para ML, anomalías, monitoreo, cadena de registros con hash y adquisición por flujo. Ningún dato es real.",
        "_generacion": {
            "semilla": SEMILLA,
            "generador": "tests/support/c05_build_fixture.py",
            "aleatoriedad": "una sola corriente random.Random(semilla), solo random(); Box-Muller, Knuth y Fisher-Yates propios; sin numpy",
            "orden_de_consumo": "D1 clientes -> partición -> listas de cambios E*/I* -> D2 anomalías -> ventanas D3 (W1, W2, W3, W4, W5)",
            "ventanas": "construidas para ilustrar, no sorteadas: las aserciones de diseño se evalúan al generar y un ajuste se documenta en `ajustes`",
            "parametros": PARAMETROS,
            "ajustes": AJUSTES,
            "calibracion": {
                "prevalencia_global": round(prev_g, 6), "prevalencia_entrenamiento": round(prev_e, 6),
                "prevalencia_prueba": round(prev_p, 6), "c_W4": c4,
                "prevalencia_ventanas": {w: (None if v is None else round(v, 6)) for w, v in prev_w.items()},
            },
            "indicadores_ventanas_al_generar": {
                w: {n: {"psi": round(v["psi"], 6), "ks": round(v["ks"], 6), "tasa_nulos": round(v["tasa_nulos"], 6),
                        "diferencia_medias": round(v["diferencia_medias"], 6), "n_intervalos": v["n_intervalos"]}
                    for n, v in s.items()} for w, s in stats.items()},
            "aserciones": aserciones,
        },
        "ml": {
            "_nota": "1000 clientes ficticios. `clientes.filas` sigue el orden de `columnas`; una fila por línea. `llamadas_retencion_30d` solo la usa E7 (fuga).",
            "columnas": COLUMNAS_CLIENTES,
            "variables_modelo": ["consumo_mensual", "tickets_6m", "meses_antiguedad", "pagos_tardios"],
            "objetivo": "abandono",
            "clase_positiva": 1,
            "umbral": 0.5,
            "margen_umbral": 0.00001,
            "pipeline": "Pipeline([SimpleImputer(strategy='median'), StandardScaler(), LogisticRegression(max_iter=1000, random_state=0)]); ajustado solo con entrenamiento",
            "regla_de_lectura": "Una diferencia de accuracy menor que 2·EE, con EE = sqrt(p(1-p)/n_prueba), no se interpreta como efecto; además se usan cambios, empeoran y mejoran frente a E0",
            "n": {"total": N_CLIENTES, "entrenamiento": N_ENTRENAMIENTO, "prueba": N_PRUEBA},
            "clientes": clientes,
            "experimentos": experimentos,
        },
        "anomalias": {
            "_nota": "260 eventos de facturación ficticios: 240 normales, 10 errores confirmados y 10 anomalías legítimas. `limpio` son los 240 normales con sus mismos id.",
            "columnas": ["id", "valor", "consumo_gb", "referencia", "tipo"],
            "unidades": {"valor": "miles de COP", "consumo_gb": "GB"},
            "reglas": {"valor_negativo": "valor < 0", "consumo_fuera_de_plan": "consumo_gb > 1000",
                       "cobro_sin_consumo": "consumo_gb = 0 y valor > 100"},
            "parametros_estadisticos": {"z_k": [2, 2.5, 3], "iqr_k": [1.5, 3], "isolation_forest_contaminacion": [0.02, 0.05, 0.08]},
            "eventos": eventos,
            "limpio": limpio,
        },
        "monitoreo": {
            "_nota": "Ventanas CONSTRUIDAS para ilustrar escenarios; no son datos típicos. Referencia = clientes de entrenamiento de D1.",
            "referencia": {"origen": "ml.clientes con conjunto = entrenamiento", "n": N_ENTRENAMIENTO,
                           "variables": VARIABLES_MONITOREO},
            "columnas": COLUMNAS_VENTANA,
            "umbrales": {"psi_moderado": 0.10, "psi_significativo": 0.25, "tasa_nulos": 0.05, "caida_f1": 0.10,
                         "etiqueta": "Criterio operativo (convención), no norma"},
            "ventanas": {
                "W1": {"titulo": "Estable", "con_etiquetas": True, "filas": ventanas["W1"]},
                "W2": {"titulo": "Data drift: consumo +35 %", "con_etiquetas": True, "filas": ventanas["W2"]},
                "W3": {"titulo": "Calidad: 25 % de tickets nulo y 20 % del consumo en COP (x1000)", "con_etiquetas": True,
                       "filas": ventanas["W3"]},
                "W4": {"titulo": "Concept drift: la relación tickets-abandono se invierte", "con_etiquetas": True,
                       "c": c4, "filas": ventanas["W4"]},
                "W5": {"titulo": "Drift sin etiquetas (como W2)", "con_etiquetas": False, "filas": ventanas["W5"]},
            },
        },
        "cadena": {
            "_nota": "8 evidencias del caso integrador. Serialización canónica `canon` (B20) y hash de bloque sin separador `|` (B21).",
            "reglas_canon": "JSON; solo enteros (sin decimales), claves [a-z0-9_] ordenadas recursivamente, sin espacios, UTF-8 sin escapar, cadenas NFC sin controles; SHA-256 en hexadecimal minúsculas",
            "hash_contenido": "SHA-256(canon(evento))",
            "hash_bloque": "SHA-256(canon({actor, fecha, hash_anterior, hash_contenido, indice}))",
            "hash_anterior_genesis": ZEROS64,
            "verificacion": ["contenido_alterado", "bloque_alterado", "enlace_roto"],
            "registros": orig,
            "anclaje": anclaje,
            "escenarios": escenarios,
            "vectores_sha256": vsha,
            "vectores_canon": vcanon,
        },
        "adquisicion": {
            "_nota": "Flujo simulado de 24 lecturas en orden de llegada. Tiempos en segundos desde el inicio del flujo.",
            "flujo": "sensores_planta_demo",
            "columnas": ["id", "ts_evento", "ts_llegada", "valor", "fuente"],
            "unidades": {"ts_evento": "s", "ts_llegada": "s", "valor": "grados C"},
            "rango_valido": ADQ_RANGO,
            "ventana_s": ADQ_VENTANA,
            "tolerancia_s": ADQ_TOLERANCIA,
            "reglas": {
                "ventana": "k = ts_evento // ventana_s; la ventana k cubre [k·ventana_s, (k+1)·ventana_s)",
                "cierre": "antes de procesar un evento con llegada T se cierran las ventanas abiertas con (k+1)·ventana_s + tolerancia_s <= T; al terminar el flujo se cierran las abiertas",
                "invalido": "valor nulo o fuera de rango_valido: cuarentena (se evalúa primero)",
                "duplicado": "id ya visto entre los válidos: se descarta (se conserva la primera llegada)",
                "tardio": "evento válido y no duplicado cuya ventana ya estaba cerrada al llegar; en flujo se reporta aparte; en lote se incorpora",
                "lote": "todo el conjunto al final: inválidos a cuarentena, duplicados descartados, tardíos incorporados",
                "hash_lote": "SHA-256(canon(lista de id aceptados en orden de llegada)); lista vacía = []",
                "registro_trazabilidad": "{fuente, n_entrada, n_aceptados, hash_lote} por lote o ventana; fuente = flujo",
            },
            "esperado_diseno": {"por_ventana": diseno, "totales": totales},
            "eventos": [list(f) for f in ADQ_FILAS],
        },
    }
    return ds


def contenido():
    texto = volcar(construir()) + "\n"
    return texto, texto_navegador(texto, "dataset.json", "C05Data", "tests/support/c05_build_fixture.py")


if __name__ == "__main__":
    texto, navegador = contenido()
    if "--check" in sys.argv:
        a = OUT.read_bytes() if OUT.exists() else b""
        b = BROWSER.read_bytes() if BROWSER.exists() else b""
        if a != texto.encode("utf-8") or b != navegador.encode("utf-8"):
            sys.exit("dataset.json o clases/05/datos.js no coinciden con el generador")
        print("OK: dataset.json y datos.js coinciden con el generador")
        sys.exit(0)
    for ruta, cont in ((OUT, texto), (BROWSER, navegador)):
        ruta.parent.mkdir(parents=True, exist_ok=True)
        ruta.write_bytes(cont.encode("utf-8"))
        print("escrito", ruta.relative_to(ROOT), f"{len(cont.encode('utf-8'))} bytes")
