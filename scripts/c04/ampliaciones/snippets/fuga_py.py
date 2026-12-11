import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
a = pd.DataFrame(datos["analitica"]["clientes"])
print(a["conjunto"].value_counts().to_dict(), "| abandono por conjunto:")
print(a.groupby("conjunto")["abandono"].agg(["count", "sum"]).to_string())

X = ["consumo_mensual", "tickets_6m"]
tr, te = a[a["conjunto"] == "entrenamiento"], a[a["conjunto"] == "prueba"]

# Correcto: el mínimo y el máximo se calculan SOLO con entrenamiento y se reutilizan en prueba
mn, mx = tr[X].min(), tr[X].max()
esc_te = (te[X] - mn) / (mx - mn)
print("\nmin/max de entrenamiento:", mn.to_dict(), mx.to_dict())
print("prueba escalada con parámetros de entrenamiento: mín", esc_te.min().round(3).to_dict(), "máx", esc_te.max().round(3).to_dict())

# Fuga: el mínimo y el máximo salen de las 40 filas (el escalado «ve» la prueba)
mn40, mx40 = a[X].min(), a[X].max()
print("min/max de las 40 filas:", mn40.to_dict(), mx40.to_dict())
print("columnas que NO deben ser variables del modelo:", ["abandono (objetivo)", "conjunto", "cliente (identificador)"])
