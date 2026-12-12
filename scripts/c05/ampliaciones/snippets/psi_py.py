import json, math

datos = json.load(open("dataset.json", encoding="utf-8"))["monitoreo"]
cols = datos["columnas"]
ref = [dict(zip(cols, r)) for r in json.load(open("dataset.json", encoding="utf-8"))["ml"]["clientes"] if r[7] == "entrenamiento"]

def cuantil(x, a, b):                 # posición entera: sin coma flotante en la posición
    h = (len(x) - 1) * a; f, r = divmod(h, b)
    return x[f] if f == len(x) - 1 else x[f] + (r / b) * (x[f + 1] - x[f])

def bordes(x):                        # 9 deciles de la referencia, sin repetidos
    x = sorted(v for v in x if v is not None)
    b = []
    for i in range(1, 10):
        q = cuantil(x, i, 10)
        if q not in b: b.append(q)
    return b

def proporciones(x, b):               # intervalos (-inf, e1], (e1, e2], ..., (ek, +inf)
    x = [v for v in x if v is not None]
    n = [0] * (len(b) + 1)
    for v in x: n[sum(v > e for e in b)] += 1
    return [c / len(x) for c in n]

def psi(r, o, b, eps=0.0001):         # PSI = suma (o - r) * ln(o / r), con 0 sustituido por eps
    pr, po = proporciones(r, b), proporciones(o, b)
    return sum((max(a, eps) - max(c, eps)) * math.log(max(a, eps) / max(c, eps)) for a, c in zip(po, pr))

def ks(r, o):                         # máxima distancia entre las dos funciones de distribución acumuladas
    r, o = [v for v in r if v is not None], [v for v in o if v is not None]
    return max(abs(sum(v <= x for v in r) / len(r) - sum(v <= x for v in o) / len(o)) for x in sorted(set(r + o)))

print(f"{'ventana':<8} {'PSI consumo':>11} {'PSI tickets':>11} {'KS consumo':>10} {'nulos tickets':>13}")
for w, v in datos["ventanas"].items():
    obs = [dict(zip(cols, f)) for f in v["filas"]]
    fila = []
    for var in ["consumo_mensual", "tickets_6m"]:
        r, o = [d[var] for d in ref], [d[var] for d in obs]
        fila.append((psi(r, o, bordes(r)), ks(r, o)))
    nulos = sum(d["tickets_6m"] is None for d in obs) / len(obs)
    print(f"{w:<8} {fila[0][0]:11.4f} {fila[1][0]:11.4f} {fila[0][1]:10.4f} {nulos:13.2f}")
