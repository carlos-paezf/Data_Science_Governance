import json
import numpy as np
from sklearn.cluster import KMeans

datos = json.load(open("dataset.json", encoding="utf-8"))
c = datos["analitica"]["clientes"]
X = np.array([[f["consumo_mensual"], f["tickets_6m"]] for f in c], dtype=float)
Z = (X - X.min(axis=0)) / (X.max(axis=0) - X.min(axis=0))      # escalado min-max a [0, 1]

def lloyd(Z, idx, max_iter=20):
    cen = Z[idx].copy(); previo = None
    for it in range(1, max_iter + 1):
        d2 = ((Z[:, None, :] - cen[None, :, :]) ** 2).sum(axis=2)  # distancia euclidiana al cuadrado
        asign = np.argmax(d2 <= d2.min(axis=1, keepdims=True) + 1e-12, axis=1)  # empate: menor índice
        inercia = d2[np.arange(len(Z)), asign].sum()                # suma de cuadrados intragrupo
        print(f"iteración {it}: inercia = {inercia:.6f}")
        if previo is not None and (asign == previo).all():
            return asign, cen, inercia
        for k in range(len(cen)):
            if (asign == k).any():                                  # un grupo vacío conserva su centroide
                cen[k] = Z[asign == k].mean(axis=0)                 # el centroide es la media del grupo
        previo = asign
    return asign, cen, inercia

# Inicio «disperso» de la clase para K = 3: puntos 0, 23 y 32
asign, cen, inercia = lloyd(Z, [0, 23, 32])
print("tamaños:", np.bincount(asign).tolist())

# Misma partida con scikit-learn (un solo inicio, sin aleatoriedad)
km = KMeans(n_clusters=3, init=Z[[0, 23, 32]], n_init=1).fit(Z)
print("scikit-learn: inercia =", round(km.inertia_, 6), "| tamaños:", np.bincount(km.labels_).tolist())

# Inercia frente a K (varios inicios aleatorios con semilla fija: otra política de inicio que la simulación)
for k in range(1, 7):
    m = KMeans(n_clusters=k, n_init=10, random_state=0).fit(Z)
    print(f"K={k}: inercia = {m.inertia_:.4f}")
