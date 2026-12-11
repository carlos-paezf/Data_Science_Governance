import json
import pandas as pd
from sklearn.dummy import DummyClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score

datos = json.load(open("dataset.json", encoding="utf-8"))
a = pd.DataFrame(datos["analitica"]["clientes"])
V = ["tickets_6m", "meses_antiguedad", "pagos_tardios"]
tr, te = a[a["conjunto"] == "entrenamiento"], a[a["conjunto"] == "prueba"]
print("proporción de abandono  entrenamiento:", round(tr["abandono"].mean(), 3), "| prueba:", round(te["abandono"].mean(), 3))

for estrategia in ["most_frequent", "constant"]:
    kw = {"constant": 1} if estrategia == "constant" else {}
    base = DummyClassifier(strategy=estrategia, **kw).fit(tr[V], tr["abandono"])
    p = base.predict(te[V])
    print(f"{estrategia:<14} accuracy={accuracy_score(te['abandono'], p):.3f} "
          f"precision={precision_score(te['abandono'], p):.3f} recall={recall_score(te['abandono'], p):.3f}")
