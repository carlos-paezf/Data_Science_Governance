import json
import pandas as pd

d = json.load(open("dataset.json", encoding="utf-8"))["fuentes"]
crm, erp, sop = (pd.DataFrame(d[k]) for k in ["crm_clientes", "erp_facturas", "soporte_tickets"])

# 1-3. Cargar, inspeccionar, granularidad (los originales no se modifican: se trabaja con copias)
print("filas:", len(crm), len(erp), len(sop))

# 4-5. Mapear y homogeneizar
erp = erp.copy()
erp["customer_id"] = erp["id_cliente"].map(lambda n: None if pd.isna(n) else f"C{int(n):02d}")
erp["segmento_erp"] = erp["tipo"].map({"R": "Hogar", "B": "Empresa"})
erp["valor"] = pd.to_numeric(erp["valor"].replace("", None))          # "" -> NaN (faltante)
sop = sop.assign(correo=sop["correo"].str.strip().str.lower())

# 6. Validar claves
crm_c = (crm.assign(largo=crm["nombre"].str.len()).sort_values("largo", ascending=False)
            .drop_duplicates("customer_id").drop(columns="largo").sort_values("customer_id"))
erp["estado"] = "valida"
erp.loc[erp["customer_id"].isna(), "estado"] = "rechazada"
erp.loc[erp["customer_id"].notna() & ~erp["customer_id"].isin(crm_c["customer_id"]), "estado"] = "pendiente"
print("facturas:", erp["estado"].value_counts().to_dict())

sop = sop.merge(crm_c[["customer_id", "email"]], left_on="correo", right_on="email", how="left")
conflicto = sop["cliente_ref"].notna() & (sop["cliente_ref"] != sop["customer_id"])
sop["estado"] = "asignado"
sop.loc[sop["customer_id"].isna(), "estado"] = "pendiente"
print("tickets:", sop["estado"].value_counts().to_dict(), "| conflicto de identidad:", sop.loc[conflicto, "ticket"].tolist())

# 7. Conflicto semántico: el segmento del CRM es la fuente de verdad
val = erp[erp["estado"] == "valida"]
cmp_ = val.drop_duplicates("customer_id").merge(crm_c[["customer_id", "segmento"]], on="customer_id")
print("conflictos de segmento:", cmp_.loc[cmp_["segmento"] != cmp_["segmento_erp"], ["customer_id", "segmento", "segmento_erp"]].values.tolist())

# 8. Integrar: primero se agrega cada fuente al grano cliente y después se une
f = val.groupby("customer_id").agg(n_facturas=("factura", "count"), valor_total=("valor", "sum"),
                                   facturas_sin_valor=("valor", lambda s: int(s.isna().sum())))
t = sop[sop["estado"] == "asignado"].groupby("customer_id").agg(n_tickets=("ticket", "count"), minutos_total=("minutos", "sum"))
tabla = (crm_c.set_index("customer_id").join(f, how="left").join(t, how="left")
         .fillna({"n_facturas": 0, "valor_total": 0, "facturas_sin_valor": 0, "n_tickets": 0, "minutos_total": 0}))

# 9. Validar el resultado
print("filas:", len(tabla), "| claves únicas:", tabla.index.is_unique)
print("suma valor_total:", int(tabla["valor_total"].sum()), "| facturas válidas:", int(val["valor"].sum()))
print("suma n_tickets:", int(tabla["n_tickets"].sum()), "| sin facturas:", tabla.index[tabla["n_facturas"] == 0].tolist())
print(tabla[["nombre", "segmento", "n_facturas", "valor_total", "n_tickets"]].astype({"n_facturas": int, "valor_total": int, "n_tickets": int}).loc[["C01", "C03", "C07", "C09"]].to_string())
