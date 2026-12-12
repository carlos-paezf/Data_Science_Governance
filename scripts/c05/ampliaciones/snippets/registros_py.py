import json

cadena = json.load(open("dataset.json", encoding="utf-8"))["cadena"]["registros"]
print(f"{'#':>1} {'fecha':<10} {'actor':<24} {'tipo':<11} {'objeto':<20} hash_bloque")
for r in cadena:
    e = r["evento"]
    print(f"{r['indice']:>1} {r['fecha']} {r['actor']:<24} {e['tipo']:<11} {e['objeto']:<20} {r['hash_bloque'][:10]}...")
print(f"\nregistros: {len(cadena)} | actores distintos: {len({r['actor'] for r in cadena})} | primer hash_anterior: {cadena[0]['hash_anterior'][:6]}... (64 ceros)")
