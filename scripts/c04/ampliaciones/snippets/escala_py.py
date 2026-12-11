import json
import numpy as np
from sklearn.cluster import KMeans

datos = json.load(open("dataset.json", encoding="utf-8"))
c = datos["analitica"]["clientes"]
X = np.array([[f["consumo_mensual"], f["tickets_6m"]] for f in c], dtype=float)
Z = (X - X.min(axis=0)) / (X.max(axis=0) - X.min(axis=0))

print("rango de cada variable:", (X.max(axis=0) - X.min(axis=0)).tolist(), "-> rango escalado: 1 y 1")
sin = KMeans(n_clusters=3, n_init=10, random_state=0).fit(X)
con = KMeans(n_clusters=3, n_init=10, random_state=0).fit(Z)
print("tamaños sin escalar:", sorted(np.bincount(sin.labels_).tolist()), "| escalado:", sorted(np.bincount(con.labels_).tolist()))

# ¿Cuántos clientes quedan agrupados distinto? (se comparan las particiones, no los números de grupo)
mismo_sin = sin.labels_[:, None] == sin.labels_[None, :]
mismo_con = con.labels_[:, None] == con.labels_[None, :]
dif = (mismo_sin != mismo_con).sum() // 2
print("pares de clientes cuya pertenencia al mismo grupo cambia:", int(dif), "de", 40 * 39 // 2)
for k in range(3):
    g = X[sin.labels_ == k]
    print(f"sin escalar, grupo {k}: n={len(g)}, tickets_6m {int(g[:,1].min())}-{int(g[:,1].max())}, consumo {int(g[:,0].min())}-{int(g[:,0].max())}")

# Cliente HIPOTÉTICO (no está en el lote) para ver qué cambia en la asignación: 65 de consumo y 8 tickets
nuevo = np.array([65.0, 8.0])
cen = X[[0, 23, 32]]                                   # centroides iniciales de la clase (clientes 0, 23 y 32)
d_raw = np.sqrt(((nuevo - cen) ** 2).sum(axis=1))
rng = X.max(axis=0) - X.min(axis=0)
d_esc = np.sqrt((((nuevo - cen) / rng) ** 2).sum(axis=1))
print("distancias sin escalar:", d_raw.round(3).tolist(), "-> más cercano: c%d" % d_raw.argmin())
print("distancias escaladas  :", d_esc.round(3).tolist(), "-> más cercano: c%d" % d_esc.argmin())
