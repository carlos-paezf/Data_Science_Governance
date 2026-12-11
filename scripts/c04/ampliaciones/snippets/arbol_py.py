import json
import pandas as pd
from sklearn.tree import DecisionTreeClassifier, export_text

datos = json.load(open("dataset.json", encoding="utf-8"))
a = pd.DataFrame(datos["analitica"]["clientes"])
V = ["tickets_6m", "meses_antiguedad", "pagos_tardios"]
tr = a[a["conjunto"] == "entrenamiento"]

def gini(y):
    p = y.value_counts(normalize=True)
    return 1 - (p ** 2).sum()

print(f"Gini de la raíz: n={len(tr)}, clases={tr['abandono'].value_counts().sort_index().tolist()}, Gini={gini(tr['abandono']):.6f}")

# Umbrales candidatos: puntos medios entre valores distintos consecutivos; se compara la impureza ponderada
def mejor_division(df, var):
    vals = sorted(df[var].unique())
    mejor = None
    for u in [(x + y) / 2 for x, y in zip(vals, vals[1:])]:
        izq, der = df[df[var] <= u], df[df[var] > u]
        imp = (len(izq) * gini(izq["abandono"]) + len(der) * gini(der["abandono"])) / len(df)
        if mejor is None or imp < mejor[1] - 1e-12:
            mejor = (u, imp)
    return mejor

for v in V:
    u, imp = mejor_division(tr, v)
    print(f"{v:<18} mejor umbral {u:<5} impureza ponderada {imp:.6f}")

arbol = DecisionTreeClassifier(criterion="gini", max_depth=2, random_state=0).fit(tr[V], tr["abandono"])
print(export_text(arbol, feature_names=V, show_weights=True))
