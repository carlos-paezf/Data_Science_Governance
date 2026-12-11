import json
import sqlite3
import pandas as pd

erp = pd.DataFrame(json.load(open("dataset.json", encoding="utf-8"))["fuentes"]["erp_facturas"])
con = sqlite3.connect(":memory:")
erp.to_sql("erp", con, index=False)

q = lambda sql: con.execute(sql).fetchone()[0]
print("UNION ALL (apila todo)        :", q("""SELECT COUNT(*) FROM (
  SELECT factura, id_cliente, valor FROM erp WHERE periodo = '2026-10'
  UNION ALL SELECT factura, id_cliente, valor FROM erp WHERE periodo = '2026-11')"""))
print("UNION con la factura          :", q("""SELECT COUNT(*) FROM (
  SELECT factura, id_cliente, valor FROM erp WHERE periodo = '2026-10'
  UNION SELECT factura, id_cliente, valor FROM erp WHERE periodo = '2026-11')"""))
print("UNION sin la factura (pierde filas):", q("""SELECT COUNT(*) FROM (
  SELECT id_cliente, valor FROM erp WHERE periodo = '2026-10'
  UNION SELECT id_cliente, valor FROM erp WHERE periodo = '2026-11')"""))
