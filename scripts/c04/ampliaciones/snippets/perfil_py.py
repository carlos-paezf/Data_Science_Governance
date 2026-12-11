import json
import pandas as pd

d = json.load(open("dataset.json", encoding="utf-8"))["fuentes"]
crm, erp, sop = (pd.DataFrame(d[k]) for k in ["crm_clientes", "erp_facturas", "soporte_tickets"])

print("CRM  claves duplicadas:", crm.loc[crm.duplicated("customer_id", keep=False), "customer_id"].unique().tolist())
print("ERP  id_cliente nulos :", int(erp["id_cliente"].isna().sum()), "| valor vacío:", int((erp["valor"] == "").sum()))
ids_erp = erp["id_cliente"].dropna().astype(int).map(lambda n: f"C{n:02d}")
print("ERP  clientes huérfanos:", sorted(set(ids_erp) - set(crm["customer_id"])))
print("SOP  correos sin cliente:", sorted(set(sop["correo"].str.strip().str.lower()) - set(crm["email"])))
