import json

datos = json.load(open("dataset.json", encoding="utf-8"))
e0 = json.load(open("experimentos.json", encoding="utf-8"))["ml"]["experimentos"]["E0"]
y = [r[6] for r in datos["ml"]["clientes"] if r[7] == "prueba"]
prob = [round(p, 4) for p in e0["probabilidades"]]       # probabilidades de abandono del modelo base E0

print(f"prevalencia en prueba: {sum(y)}/{len(y)}")
print(f"{'umbral':>6} {'VP':>4} {'FP':>4} {'FN':>4} {'VN':>4} {'precision':>9} {'recall':>7} {'F1':>6}")
for t in [0.3, 0.4, 0.5, 0.6, 0.7]:
    pred = [1 if p >= t else 0 for p in prob]            # regla: probabilidad >= umbral => «abandona»
    vp = sum(a == 1 and b == 1 for a, b in zip(y, pred)); fp = sum(a == 0 and b == 1 for a, b in zip(y, pred))
    fn = sum(a == 1 and b == 0 for a, b in zip(y, pred)); vn = len(y) - vp - fp - fn
    pre, rec = vp / (vp + fp), vp / (vp + fn)
    print(f"{t:6.1f} {vp:4d} {fp:4d} {fn:4d} {vn:4d} {pre:9.4f} {rec:7.4f} {2 * pre * rec / (pre + rec):6.4f}")
