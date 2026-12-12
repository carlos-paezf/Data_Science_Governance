import json
import pandas as pd
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score, recall_score, roc_auc_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

datos = json.load(open("dataset.json", encoding="utf-8"))
df = pd.DataFrame(datos["ml"]["clientes"], columns=datos["ml"]["columnas"])
tr, te = df[df["conjunto"] == "entrenamiento"], df[df["conjunto"] == "prueba"]
base = ["consumo_mensual", "tickets_6m", "meses_antiguedad", "pagos_tardios"]

def ajustar(variables):
    m = Pipeline([("imp", SimpleImputer(strategy="median")), ("esc", StandardScaler()),
                  ("lr", LogisticRegression(max_iter=1000, random_state=0))])
    return m.fit(tr[variables], tr["abandono"])           # el pipeline aprende solo con entrenamiento

for nombre, variables in [("E0 sin la variable", base), ("E7 con llamadas_retencion_30d", base + ["llamadas_retencion_30d"])]:
    m = ajustar(variables)
    pred, prob = m.predict(te[variables]), m.predict_proba(te[variables])[:, 1]
    print(f"{nombre:<31} acc={accuracy_score(te['abandono'], pred):.4f} recall={recall_score(te['abandono'], pred):.4f} "
          f"F1={f1_score(te['abandono'], pred):.4f} AUC={roc_auc_score(te['abandono'], prob):.4f}")
coef = {v: round(float(c), 3) for v, c in zip(base + ["llamadas_retencion_30d"], m.named_steps["lr"].coef_[0])}
print("coeficientes de E7 (variables escaladas):", coef)

# La variable existe solo DESPUÉS del desenlace: se genera a partir de la etiqueta
print("\nllamadas_retencion_30d promedio según abandono (entrenamiento):")
print(tr.groupby("abandono")["llamadas_retencion_30d"].mean().round(2).to_string())
