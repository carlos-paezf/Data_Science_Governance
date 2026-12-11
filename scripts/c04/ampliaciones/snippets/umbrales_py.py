import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
a = pd.DataFrame(datos["analitica"]["clientes"])
tr = a[a["conjunto"] == "entrenamiento"]

def gini(y):
    p = y.value_counts(normalize=True)
    return 1 - (p ** 2).sum()

v = sorted(int(x) for x in tr["tickets_6m"].unique())
print("valores distintos de tickets_6m en entrenamiento:", v)
print(f"{'umbral':>7} {'izq (n, 0/1)':>14} {'der (n, 0/1)':>14} {'impureza ponderada':>19}")
for x, y in zip(v, v[1:]):
    u = (x + y) / 2
    i, d = tr[tr["tickets_6m"] <= u]["abandono"], tr[tr["tickets_6m"] > u]["abandono"]
    imp = (len(i) * gini(i) + len(d) * gini(d)) / len(tr)
    f = lambda s: f"{len(s)}, {int((s == 0).sum())}/{int((s == 1).sum())}"
    print(f"{u:>7} {f(i):>14} {f(d):>14} {imp:>19.6f}")
