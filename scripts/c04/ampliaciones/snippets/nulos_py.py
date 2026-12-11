import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
esc = datos["join_escenarios"]["claves_nulas"]
facturas = pd.DataFrame(esc["izquierda"]["filas"])
tickets = pd.DataFrame(esc["derecha"]["filas"])

m = facturas.merge(tickets, on="cliente", how="inner", indicator=True)
print("inner (pandas):", len(m), "filas")
print(m.to_string(index=False))

# Control 1: excluir las claves nulas ANTES de unir y tratarlas aparte
sin_nulos = facturas.dropna(subset=["cliente"]).merge(tickets.dropna(subset=["cliente"]), on="cliente")
print("\ninner sin claves nulas:", len(sin_nulos), "fila(s)")

# Control 2: contar cuántas filas se emparejaron por una clave nula (debería ser 0 si la regla es «NULL no empareja»)
print("filas emparejadas por clave nula:", int(m["cliente"].isna().sum()))
print("claves nulas  facturas:", int(facturas["cliente"].isna().sum()), "| tickets:", int(tickets["cliente"].isna().sum()))
