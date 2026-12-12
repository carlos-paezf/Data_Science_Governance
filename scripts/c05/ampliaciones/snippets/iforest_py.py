import json
import pandas as pd
from sklearn.ensemble import IsolationForest

datos = json.load(open("dataset.json", encoding="utf-8"))["anomalias"]
ev = pd.DataFrame(datos["eventos"], columns=datos["columnas"])
guardado = {(f["contaminacion"], f["random_state"]): f["ids_senalados"]
            for f in json.load(open("experimentos.json", encoding="utf-8"))["anomalias"]["isolation_forest"]}

print(f"{'c':>5} {'semilla':>7} {'señalados':>9} {'errores':>7} {'legítimas':>9} {'normales':>8}  coincide con el artefacto")
for c, rs in [(0.02, 0), (0.05, 0), (0.08, 0), (0.08, 1), (0.08, 2)]:
    modelo = IsolationForest(n_estimators=200, contamination=c, random_state=rs)
    marca = modelo.fit_predict(ev[["valor", "consumo_gb"]]) == -1           # -1 = señalado; variables sin escalar
    por = ev[marca]["referencia"].value_counts()
    ids = list(ev[marca]["id"])
    print(f"{c:5.2f} {rs:7d} {int(marca.sum()):9d} {por.get('error', 0):7d} {por.get('anomalia_legitima', 0):9d} {por.get('normal', 0):8d}  {ids == guardado[(c, rs)]}")
