import json
import numpy as np
import pandas as pd
from sklearn.cluster import KMeans

datos = json.load(open("dataset.json", encoding="utf-8"))
a = pd.DataFrame(datos["analitica"]["clientes"])
X = a[["consumo_mensual", "tickets_6m"]].astype(float)
Z = (X - X.min()) / (X.max() - X.min())
km = KMeans(n_clusters=3, init=Z.iloc[[0, 23, 32]].values, n_init=1).fit(Z)
a["grupo"] = km.labels_
perfil = a.groupby("grupo").agg(n=("cliente", "size"), consumo_medio=("consumo_mensual", "mean"),
                                tickets_medio=("tickets_6m", "mean"), antig_media=("meses_antiguedad", "mean"),
                                abandono=("abandono", "mean")).round(2)
print(perfil)
print(a.groupby("grupo")["abandono"].agg(["sum", "count"]).to_string())
