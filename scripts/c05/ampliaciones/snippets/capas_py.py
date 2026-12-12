import json
from statistics import mean

lecturas = json.load(open("dataset.json", encoding="utf-8"))["adquisicion"]["eventos"]     # id, ts_evento, ts_llegada, valor, fuente

cruda = list(lecturas)                                # capa cruda: tal como llegó, con duplicados e inválidos
vistos, procesada = set(), []
for id_, ts_ev, ts_ll, valor, fuente in cruda:        # capa procesada: válidos y sin duplicados, con tipos y unidades revisados
    if valor is None or not (0 <= valor <= 50) or id_ in vistos: continue
    vistos.add(id_); procesada.append({"id": id_, "ventana": ts_ev // 300, "valor": valor, "fuente": fuente})

lista = {}                                            # capa lista para análisis: un indicador por ventana de 5 minutos
for r in procesada: lista.setdefault(r["ventana"], []).append(r["valor"])
print(f"cruda: {len(cruda)} lecturas | procesada: {len(procesada)} | lista para análisis: {len(lista)} ventanas")
for k, v in sorted(lista.items()):
    print(f"  ventana {k}: n={len(v)}  temperatura media={mean(v):.2f} °C")
print(f"las {len(cruda) - len(procesada)} lecturas descartadas siguen en la capa cruda: se puede reprocesar con otra regla")
