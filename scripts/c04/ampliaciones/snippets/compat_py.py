import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))
crm = pd.DataFrame(datos["fuentes"]["crm_clientes"])
erp = pd.DataFrame(datos["fuentes"]["erp_facturas"])

print(crm["customer_id"].dtype, erp["id_cliente"].dtype)       # clave de texto frente a clave numérica
try:
    erp.merge(crm, left_on="id_cliente", right_on="customer_id")
except ValueError as e:
    print("merge directo ->", str(e)[:78], "...")

# Mapeo de columnas y de formato acordado: id_cliente 7 -> "C07"
erp["customer_id"] = erp["id_cliente"].map(lambda n: None if pd.isna(n) else f"C{int(n):02d}")
print(erp[["factura", "id_cliente", "customer_id"]].iloc[[0, 12, 13]].to_string(index=False))
print("ids ERP sin cliente en CRM:", sorted(set(erp["customer_id"].dropna()) - set(crm["customer_id"])))
