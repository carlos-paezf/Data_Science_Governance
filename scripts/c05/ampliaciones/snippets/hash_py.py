import copy, hashlib, json

def canon(obj):                        # serialización canónica: claves ordenadas, sin espacios, UTF-8 sin escapar
    return json.dumps(obj, sort_keys=True, separators=(",", ":"), ensure_ascii=False)

def sha(texto):
    return hashlib.sha256(texto.encode("utf-8")).hexdigest()

print("abc                 ->", sha("abc")[:16], "...")
print("abd (cambia 1 letra) ->", sha("abd")[:16], "...")

datos = json.load(open("dataset.json", encoding="utf-8"))["cadena"]
ancla = datos["anclaje"]                # (índice, hash) guardado FUERA de la cadena

def verificar(registros):
    previo = "0" * 64                   # el primer registro encadena con 64 ceros
    for r in registros:
        if sha(canon(r["evento"])) != r["hash_contenido"]: return r["indice"], "contenido_alterado"
        cuerpo = {k: r[k] for k in ("actor", "fecha", "hash_anterior", "hash_contenido", "indice")}
        if sha(canon(cuerpo)) != r["hash_bloque"]: return r["indice"], "bloque_alterado"
        if r["hash_anterior"] != previo: return r["indice"], "enlace_roto"
        previo = r["hash_bloque"]
    return None, "válida internamente"

def anclaje_ok(registros):
    return any(r["indice"] == ancla["indice"] and r["hash_bloque"] == ancla["hash_bloque"] for r in registros)

def sellar(r, previo):                  # recalcula los hashes de un registro
    r["hash_anterior"] = previo
    r["hash_contenido"] = sha(canon(r["evento"]))
    r["hash_bloque"] = sha(canon({k: r[k] for k in ("actor", "fecha", "hash_anterior", "hash_contenido", "indice")}))
    return r["hash_bloque"]

cadena = datos["registros"]
print("\noriginal                       ->", verificar(cadena), "| anclaje coincide:", anclaje_ok(cadena))

a = copy.deepcopy(cadena); a[3]["evento"]["aprobado"] = True               # A cambia el evento del registro 4
print("A modifica el evento           ->", verificar(a), "| anclaje coincide:", anclaje_ok(a))

d = copy.deepcopy(a)                    # D rehace TODOS los hashes desde el registro 4 hasta el final
previo = d[2]["hash_bloque"]
for r in d[3:]: previo = sellar(r, previo)
print("D reencadena todo desde el 4   ->", verificar(d), "| anclaje coincide:", anclaje_ok(d))

t = cadena[:6]                          # se truncan los registros 7 y 8
print("se truncan los registros 7 y 8 ->", verificar(t), "| anclaje coincide:", anclaje_ok(t))
