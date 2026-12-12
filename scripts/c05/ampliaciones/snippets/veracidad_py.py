import hashlib, json

def canon(obj):
    return json.dumps(obj, sort_keys=True, separators=(",", ":"), ensure_ascii=False)

def sha(texto):
    return hashlib.sha256(texto.encode("utf-8")).hexdigest()

def sellar(registro, previo):          # calcula hash_contenido y hash_bloque como lo haría quien registra
    registro["hash_anterior"] = previo
    registro["hash_contenido"] = sha(canon(registro["evento"]))
    registro["hash_bloque"] = sha(canon({k: registro[k] for k in ("actor", "fecha", "hash_anterior", "hash_contenido", "indice")}))
    return registro

def verificar(registro):               # recalcula ambos hashes y compara con lo guardado
    cuerpo = {k: registro[k] for k in ("actor", "fecha", "hash_anterior", "hash_contenido", "indice")}
    return sha(canon(registro["evento"])) == registro["hash_contenido"] and sha(canon(cuerpo)) == registro["hash_bloque"]

original = json.load(open("dataset.json", encoding="utf-8"))["cadena"]["registros"][2]       # remediación del registro 3
verdadero = sellar(json.loads(json.dumps(original)), original["hash_anterior"])
falso = json.loads(json.dumps(original)); falso["evento"]["filas_afectadas"] = 0               # nadie convirtió ninguna fila
falso = sellar(falso, original["hash_anterior"])

for nombre, r in [("registro con el dato original", verdadero), ("registro con un dato falso", falso)]:
    print(f"{nombre:<30} filas_afectadas={r['evento']['filas_afectadas']:>3}  hash_contenido={r['hash_contenido'][:12]}...  verificación válida: {verificar(r)}")
print("\nAmbos pasan la verificación: el hash prueba que el contenido no cambió desde que se selló, no que sea cierto.")
