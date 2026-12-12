import json
from sklearn.metrics import roc_auc_score

datos = json.load(open("dataset.json", encoding="utf-8"))
xp = json.load(open("experimentos.json", encoding="utf-8"))
esperado = json.load(open("expected.json", encoding="utf-8"))["monitoreo"]["ventanas"]   # PSI y nulos del paso anterior

def metricas(y, pred):
    vp = sum(a == 1 and b == 1 for a, b in zip(y, pred)); fp = sum(a == 0 and b == 1 for a, b in zip(y, pred)); fn = sum(a == 1 and b == 0 for a, b in zip(y, pred))
    pre, rec = vp / (vp + fp), vp / (vp + fn)
    return pre, rec, 2 * pre * rec / (pre + rec)

y0 = [r[6] for r in datos["ml"]["clientes"] if r[7] == "prueba"]
_, _, f1_base = metricas(y0, [int(v) for v in xp["ml"]["experimentos"]["E0"]["predicciones"]])
print(f"F1 de E0 en la prueba: {f1_base:.4f}  (degradación observada si la caída supera 0,10)\n")
print(f"{'ventana':<8} {'+pred':>5} {'precisión':>9} {'recall':>6} {'F1':>6} {'caída F1':>8} {'AUC':>6}  alerta datos  degradación")
for w, v in datos["monitoreo"]["ventanas"].items():
    pred = [int(c) for c in xp["monitoreo"]["ventanas"][w]["predicciones"]]
    alerta = "sí" if (max(esperado[w]["psi"].values()) > 0.25 or max(esperado[w]["tasa_nulos"].values()) > 0.05) else "no"
    if not v["con_etiquetas"]:
        print(f"{w:<8} {sum(pred) / len(pred):5.3f}  rendimiento no calculable sin etiquetas{'':>12}  {alerta:<12}  null")
        continue
    y = [f[6] for f in v["filas"]]
    pre, rec, f1 = metricas(y, pred)
    auc = roc_auc_score(y, xp["monitoreo"]["ventanas"][w]["probabilidades"])
    print(f"{w:<8} {sum(pred) / len(pred):5.3f} {pre:9.4f} {rec:6.4f} {f1:6.4f} {f1_base - f1:8.4f} {auc:6.4f}  {alerta:<12}  {'sí' if f1_base - f1 > 0.10 else 'no'}")
