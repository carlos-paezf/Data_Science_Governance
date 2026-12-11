import json
import pandas as pd
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import confusion_matrix, accuracy_score, precision_score, recall_score

datos = json.load(open("dataset.json", encoding="utf-8"))
a = pd.DataFrame(datos["analitica"]["clientes"])
V = ["tickets_6m", "meses_antiguedad", "pagos_tardios"]
tr, te = a[a["conjunto"] == "entrenamiento"], a[a["conjunto"] == "prueba"]
arbol = DecisionTreeClassifier(max_depth=2, random_state=0).fit(tr[V], tr["abandono"])

for nombre, df in [("entrenamiento", tr), ("prueba", te)]:
    y, p = df["abandono"], arbol.predict(df[V])
    vn, fp, fn, vp = confusion_matrix(y, p).ravel()          # filas = real (0, 1); columnas = predicho (0, 1)
    print(f"{nombre:<13} VP={vp} FP={fp} FN={fn} VN={vn} | accuracy={accuracy_score(y, p):.3f} "
          f"precision={precision_score(y, p):.3f} recall={recall_score(y, p):.3f}")

# Las fórmulas a mano, con la matriz de PRUEBA (VP=7, FP=2, FN=0, VN=3)
vp, fp, fn, vn = 7, 2, 0, 3
print(f"\nAccuracy  = ({vp}+{vn})/{vp+fp+fn+vn} = {(vp+vn)/(vp+fp+fn+vn):.3f}")
print(f"Precision = {vp}/({vp}+{fp}) = {vp/(vp+fp):.3f}")
print(f"Recall    = {vp}/({vp}+{fn}) = {vp/(vp+fn):.3f}")
