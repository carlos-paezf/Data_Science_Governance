import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))["fuentes"]
crm = pd.DataFrame(datos["crm_clientes"]).drop_duplicates("customer_id")
erp = pd.DataFrame(datos["erp_facturas"])
sop = pd.DataFrame(datos["soporte_tickets"])

erp["customer_id"] = erp["id_cliente"].map(lambda n: None if pd.isna(n) else f"C{int(n):02d}")
erp["valor"] = pd.to_numeric(erp["valor"].replace("", None))
fact = erp[erp["customer_id"].isin(crm["customer_id"])].merge(crm[["customer_id", "segmento"]], on="customer_id")

# Tickets asignados por correo (resultado del laboratorio): grano = ticket
correo = crm.set_index(crm["email"])["customer_id"]
sop["customer_id"] = sop["correo"].str.strip().str.lower().map(correo)
tickets = sop.dropna(subset=["customer_id"])
print("facturas:", len(fact), "| tickets asignados:", len(tickets), "| suma correcta:", int(fact["valor"].sum()))

# Error: unir dos tablas de grano distinto por cliente y luego sumar la medida de la más fina
mal = fact.merge(tickets[["customer_id", "ticket"]], on="customer_id", how="left")
print("filas tras el JOIN:", len(mal), "| suma:", int(mal["valor"].sum()))
print(mal.groupby("segmento")["valor"].sum().to_dict())

# Control: validate= detecta que no es many_to_one
try:
    fact.merge(tickets[["customer_id", "ticket"]], on="customer_id", validate="many_to_one")
except pd.errors.MergeError as e:
    print("validate='many_to_one' ->", e)

# Corrección: llevar los tickets al grano cliente ANTES de unir
t_cli = tickets.groupby("customer_id").agg(n_tickets=("ticket", "count")).reset_index()
bien = fact.merge(t_cli, on="customer_id", how="left", validate="many_to_one")
print("filas tras agregar primero:", len(bien), "| suma:", int(bien["valor"].sum()))
print(bien.groupby("segmento")["valor"].sum().to_dict())
