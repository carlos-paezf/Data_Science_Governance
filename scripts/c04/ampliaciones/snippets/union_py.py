import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
erp = pd.DataFrame(datos["fuentes"]["erp_facturas"])
crm = pd.DataFrame(datos["fuentes"]["crm_clientes"])

oct_ = erp[erp["periodo"] == "2026-10"]
nov = erp[erp["periodo"] == "2026-11"]

# Apilar: mismo esquema, más filas, mismas columnas
apilado = pd.concat([oct_, nov], ignore_index=True)
print("concat de dos periodos:", oct_.shape, "+", nov.shape, "->", apilado.shape)

# Unir: otra tabla, más columnas, mismas filas (por cliente) o más (si la relación es 1:N)
erp2 = erp.rename(columns={"id_cliente": "customer_id"}).assign(
    customer_id=lambda d: d["customer_id"].map(lambda n: None if pd.isna(n) else f"C{int(n):02d}"))
unido = crm.drop_duplicates("customer_id").merge(erp2, on="customer_id", how="left")
print("merge CRM(10) x ERP(15):", unido.shape)

# Error típico: apilar tablas con esquemas distintos
mal = pd.concat([crm.head(2), erp.head(2)], ignore_index=True)
print("concat de CRM y ERP sin mapear:", mal.shape, "con", int(mal.isna().sum().sum()), "celdas vacías")
print(list(mal.columns))
