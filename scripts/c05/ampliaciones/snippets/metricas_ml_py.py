import json

datos = json.load(open("dataset.json", encoding="utf-8"))
xp = json.load(open("experimentos.json", encoding="utf-8"))["ml"]["experimentos"]

# Conjunto de prueba: 400 clientes, en el mismo orden que las predicciones guardadas
y = [r[6] for r in datos["ml"]["clientes"] if r[7] == "prueba"]
base = [int(v) for v in xp["E0"]["predicciones"]]

def div(a, b):
    return None if b == 0 else a / b            # «no definida» cuando el denominador es 0

def fila(pred):
    vp = sum(a == 1 and b == 1 for a, b in zip(y, pred)); fp = sum(a == 0 and b == 1 for a, b in zip(y, pred))
    fn = sum(a == 1 and b == 0 for a, b in zip(y, pred)); vn = len(y) - vp - fp - fn
    acc, pre, rec = (vp + vn) / len(y), div(vp, vp + fp), div(vp, vp + fn)
    f1 = None if pre is None or rec is None else (0 if pre + rec == 0 else 2 * pre * rec / (pre + rec))
    ee = (acc * (1 - acc) / len(y)) ** 0.5
    peor = sum(a == b0 and a != b for a, b0, b in zip(y, base, pred))     # acertaba con E0 y ahora falla
    mejor = sum(a != b0 and a == b for a, b0, b in zip(y, base, pred))    # fallaba con E0 y ahora acierta
    return acc, pre, rec, f1, sum(pred), ee, peor, mejor

print(f"{'exp':<4} {'acc':>6} {'prec':>6} {'recall':>6} {'F1':>6} {'pos':>4} {'2·EE':>6} {'peor':>5} {'mejor':>5}")
for e in ["E0", "E1", "E1r", "E2", "E3", "E3r", "E4", "E5", "E6", "E7", "I1", "I2", "I3"]:
    acc, pre, rec, f1, pos, ee, peor, mejor = fila([int(v) for v in xp[e]["predicciones"]])
    print(f"{e:<4} {acc:6.4f} {pre:6.4f} {rec:6.4f} {f1:6.4f} {pos:4d} {2 * ee:6.4f} {peor:5d} {mejor:5d}")
