import hashlib, json

datos = json.load(open("dataset.json", encoding="utf-8"))["adquisicion"]
V, T, (MIN, MAX) = datos["ventana_s"], datos["tolerancia_s"], datos["rango_valido"]      # 300 s, 120 s, [0, 50]
canon = lambda x: json.dumps(x, sort_keys=True, separators=(",", ":"), ensure_ascii=False)

def procesar(lecturas, modo):
    ventanas, cerradas, vistos = {}, set(), set()
    cuarentena, duplicados, tardios = [], [], []
    def nueva(k): return ventanas.setdefault(k, [])
    for id_, ts_ev, ts_ll, valor, fuente in lecturas:
        if modo == "flujo":          # antes de procesar: se cierran las ventanas cuyo fin + tolerancia ya pasó
            cerradas |= {k for k in ventanas if (k + 1) * V + T <= ts_ll}
        k = ts_ev // V
        if valor is None or not (MIN <= valor <= MAX): cuarentena.append(id_); continue
        if id_ in vistos: duplicados.append(id_); continue
        vistos.add(id_)
        if k in cerradas: tardios.append(id_); continue       # ventana ya cerrada: se reporta aparte
        nueva(k).append(id_)
    return ventanas, cuarentena, duplicados, tardios

for modo in ("flujo", "lote"):
    ventanas, cuar, dup, tard = procesar(datos["eventos"], modo)
    print(f"{modo}: aceptados={sum(map(len, ventanas.values()))} duplicados={dup} inválidos={cuar} tardíos aparte={tard}")
    for k in sorted(ventanas):
        print(f"   ventana {k}: {len(ventanas[k])} aceptados, hash_lote={hashlib.sha256(canon(ventanas[k]).encode()).hexdigest()[:12]}...")

esperado = json.load(open("expected.json", encoding="utf-8"))["adquisicion"]["flujo"]["ventanas"]
print("hash_lote por ventana coincide con la referencia independiente:",
      all(hashlib.sha256(canon(esperado[str(k)]["aceptados"]).encode()).hexdigest() == esperado[str(k)]["hash_lote"] for k in esperado))
