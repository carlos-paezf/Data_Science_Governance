import json

datos = json.load(open("dataset.json", encoding="utf-8"))
xp = json.load(open("experimentos.json", encoding="utf-8"))["ml"]["experimentos"]
cols = datos["ml"]["columnas"]
clientes = {r[0]: dict(zip(cols, r)) for r in datos["ml"]["clientes"] if r[7] == "entrenamiento"}
cambios = {e: datos["ml"]["experimentos"][e]["cambios"] for e in ["E1", "E2", "E3", "E4", "E5", "E6"]}
pos = [i for i, c in clientes.items() if c["abandono"] == 1]
neg = [i for i, c in clientes.items() if c["abandono"] == 0]
print(f"entrenamiento: {len(clientes)} clientes, {len(pos)} abandonan ({len(pos) / len(clientes):.1%})")

nulos = cambios["E1"]["tickets_6m_a_nulo"]
print(f"E1 tickets nulos: {len(nulos)} | de los que abandonan: {sum(i in pos for i in nulos)}/{len(pos)} | de los que no: {sum(i in neg for i in nulos)}/{len(neg)}")
print(f"E2 pagos_tardios con ruido: {len(cambios['E2']['pagos_tardios'])} filas")
alteradas = cambios["E3"]["abandono_a_0"]
print(f"E3 etiquetas 1 -> 0: {len(alteradas)} de {len(pos)} positivos ({len(alteradas) / len(pos):.0%}); prevalencia {xp['E0']['prevalencia_entrenamiento']:.3f} -> {xp['E3']['prevalencia_entrenamiento']:.3f}")
copias = cambios["E4"]["copias_adicionales"]
print(f"E4 {len(copias)} clientes con {sum(copias.values()) // len(copias)} copias adicionales: {len(clientes)} -> {len(clientes) + sum(copias.values())} filas")
fuera = cambios["E5"]["excluir"]
print(f"E5 se excluyen {len(fuera)}: quedan {len(clientes) - len(fuera)} filas; prevalencia {xp['E5']['prevalencia_entrenamiento']:.3f}")
b = cambios["E6"]["meses_antiguedad"]
ej = next(iter(b))
print(f"E6 meses_antiguedad en días para {len(b)} filas de crm_b (ej. {ej}: {clientes[ej]['meses_antiguedad']} meses -> {b[ej]})")
