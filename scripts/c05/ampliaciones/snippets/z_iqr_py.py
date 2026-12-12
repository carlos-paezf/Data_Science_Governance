import json
import pandas as pd

datos = json.load(open("dataset.json", encoding="utf-8"))["anomalias"]
ev = pd.DataFrame(datos["eventos"], columns=datos["columnas"])      # 260 eventos con la referencia conocida
limpio = pd.DataFrame(datos["limpio"], columns=datos["columnas"])   # los 240 eventos normales

def z(df, k):                          # (x - media)^2 > k^2 * varianza de la población, en alguna variable
    m, v = df[["valor", "consumo_gb"]].mean(), df[["valor", "consumo_gb"]].var(ddof=0)
    return ((df[["valor", "consumo_gb"]] - m) ** 2 > k ** 2 * v).any(axis=1)

def iqr(df, k):                        # fuera de [Q1 - k*IQR, Q3 + k*IQR] en alguna variable
    x = df[["valor", "consumo_gb"]]
    q1, q3 = x.quantile(0.25), x.quantile(0.75)
    return ((x < q1 - k * (q3 - q1)) | (x > q3 + k * (q3 - q1))).any(axis=1)

reglas = (ev["valor"] < 0) | (ev["consumo_gb"] > 1000) | ((ev["consumo_gb"] == 0) & (ev["valor"] > 100))
print(f"{'método':<11} {'alertas':>7} {'errores/10':>10} {'legítimas/10':>12} {'normales':>8}")
for nombre, marca in [("reglas", reglas), ("z k=3", z(ev, 3)), ("z k=2", z(ev, 2)), ("IQR k=3", iqr(ev, 3)), ("IQR k=1.5", iqr(ev, 1.5))]:
    por = ev[marca]["referencia"].value_counts()
    print(f"{nombre:<11} {int(marca.sum()):7d} {por.get('error', 0):10d} {por.get('anomalia_legitima', 0):12d} {por.get('normal', 0):8d}")

print("\nEnmascaramiento: el lote contaminado desplaza media y desviación de `valor`")
print(f"lote limpio:      media={limpio['valor'].mean():9.2f}  desviación={limpio['valor'].std(ddof=0):9.2f}")
print(f"lote contaminado: media={ev['valor'].mean():9.2f}  desviación={ev['valor'].std(ddof=0):9.2f}")
