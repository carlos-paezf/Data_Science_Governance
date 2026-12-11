import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
esc = datos["join_escenarios"]
facturas = pd.DataFrame(esc["muchos_a_muchos"]["izquierda"]["filas"])    # 4 filas, valor por factura
promos = pd.DataFrame(esc["muchos_a_muchos"]["derecha"]["filas"])        # 3 filas, 2 de ellas del plan P3

print("filas por plan en cada lado")
print(pd.concat([facturas.groupby("plan_cod").size().rename("facturas"),
                 promos.groupby("plan_cod").size().rename("promos")], axis=1).fillna(0).astype(int))

m = facturas.merge(promos, on="plan_cod", how="inner")
print("\nfilas tras inner:", len(m), "| suma de valor antes:", facturas["valor"].sum(),
      "| después:", m["valor"].sum())

# validate= convierte la sospecha en un error explícito
try:
    facturas.merge(promos, on="plan_cod", validate="one_to_many")
except pd.errors.MergeError as e:
    print("\nvalidate='one_to_many' ->", e)
