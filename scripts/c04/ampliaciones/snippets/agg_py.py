import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
erp = pd.DataFrame(datos["fuentes"]["erp_facturas"])
crm = pd.DataFrame(datos["fuentes"]["crm_clientes"]).drop_duplicates("customer_id")
planes = pd.DataFrame(datos["fuentes"]["planes"])
promos = pd.DataFrame(datos["fuentes"]["promociones"])

erp["customer_id"] = erp["id_cliente"].map(lambda n: None if pd.isna(n) else f"C{int(n):02d}")
erp["valor"] = pd.to_numeric(erp["valor"].replace("", None))
base = (erp[erp["customer_id"].isin(crm["customer_id"])]            # 13 facturas válidas
        .merge(crm[["customer_id", "segmento"]], on="customer_id")
        .merge(planes[["plan_cod", "plan"]], on="plan_cod"))

res = base.groupby("segmento").agg(filas=("factura", "size"), con_valor=("valor", "count"),
                                   suma=("valor", "sum"), promedio=("valor", "mean"),
                                   clientes=("customer_id", "nunique")).round(2)
print(res)
print("promedio con el denominador equivocado (suma / filas) en Hogar:", round(457300 / 8, 2))

# Agregar DESPUÉS de unir con una tabla de grano distinto
dup = base.merge(promos, on="plan_cod", how="inner")
print("\nfilas antes/después de unir con promociones:", len(base), "->", len(dup))
print(dup.groupby("segmento")["valor"].sum())
