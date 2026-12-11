import json
import numpy as np
datos = json.load(open("dataset.json", encoding="utf-8"))
c = datos["analitica"]["clientes"]
X = np.array([[f["consumo_mensual"], f["tickets_6m"]] for f in c], dtype=float)
Z = (X - X.min(axis=0)) / (X.max(axis=0) - X.min(axis=0))
# distancia del punto 1 a los tres centroides iniciales (puntos 0, 23, 32) y sin escalar
cen = Z[[0, 23, 32]]
d = np.sqrt(((Z[1] - cen) ** 2).sum(axis=1))
print("punto 1 (escalado)", Z[1].round(6).tolist(), "distancias a c0,c1,c2:", d.round(6).tolist())
print("sin escalar: punto 1 =", X[1].tolist(), "centroides =", X[[0,23,32]].tolist())
dr = np.sqrt(((X[1] - X[[0,23,32]]) ** 2).sum(axis=1)); print("distancias sin escalar:", dr.round(3).tolist())
