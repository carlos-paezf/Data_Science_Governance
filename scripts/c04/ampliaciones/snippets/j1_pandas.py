import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
esc = datos["join_escenarios"]["uno_a_muchos"]
clientes = pd.DataFrame(esc["izquierda"]["filas"])   # grano: cliente (4 filas)
facturas = pd.DataFrame(esc["derecha"]["filas"])     # grano: factura (6 filas)

for how in ["inner", "left", "right", "outer"]:
    m = clientes.merge(facturas, on="cliente", how=how)
    print(f"{how:<6} filas={len(m)}  suma_valor={int(m['valor'].sum())}")

cruz = clientes.merge(facturas, how="cross", suffixes=("_cli", "_fac"))
print(f"cross  filas={len(cruz)}")

# Qué filas no encontraron pareja: indicator=True agrega la columna _merge
m = clientes.merge(facturas, on="cliente", how="outer", indicator=True)
print(m[m["_merge"] != "both"][["cliente", "factura", "_merge"]].to_string(index=False))
