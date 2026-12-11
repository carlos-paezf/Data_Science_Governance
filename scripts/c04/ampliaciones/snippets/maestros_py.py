import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))["fuentes"]
crm = pd.DataFrame(datos["crm_clientes"])

dup = crm[crm.duplicated("customer_id", keep=False)]
print(dup[["customer_id", "nombre", "email"]].to_string(index=False))

# Registro canónico: se elige el valor más completo de un atributo fuerte (el nombre más largo) y se conserva evidencia
orden = crm.assign(largo=crm["nombre"].str.len()).sort_values(["customer_id", "largo"], ascending=[True, False])
canonico = orden.drop_duplicates("customer_id").drop(columns="largo")
descartados = orden[orden.duplicated("customer_id", keep="first")][["customer_id", "nombre"]]
print("\nregistros:", len(crm), "-> maestros:", len(canonico), "| descartado como evidencia:", descartados.values.tolist())

# Equivalencias entre sistemas (crosswalk) sin inventar nada: id maestro <- id en cada fuente
cruce = pd.DataFrame({"id_maestro": ["C01", "C07"], "crm": ["C01", "C07"], "erp": [1, 7], "correo": ["ana.ruiz@correo.test", "laura.vega@correo.test"]})
print(cruce.to_string(index=False))
