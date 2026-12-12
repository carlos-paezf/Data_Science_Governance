import json, hashlib, sys
from pathlib import Path as _P
ROOT = str(_P(__file__).resolve().parents[3]) + "/"
d = json.load(open(ROOT + "tests/fixtures/c05/dataset.json", encoding="utf-8"))
def ser(filas):
    return "\n".join(f"{r[0]},{r[1]:.2f},{r[2]},{r[3]},{r[4]},{r[5]},{r[6]},{r[7]},{r[8]}" for r in filas)
SHA = hashlib.sha256(ser(d["ml"]["clientes"]).encode()).hexdigest()
E3 = d["ml"]["experimentos"]["E3"]["cambios"]["abandono_a_0"]
EV = d["anomalias"]["eventos"]
ev_txt = "EVENTOS = [\n" + "".join(f"    {json.dumps(e, ensure_ascii=False)},\n" for e in EV) + "]"
e3_txt = "E3_IDS = [\n" + "".join("    " + ", ".join(json.dumps(x) for x in E3[i:i+8]) + ",\n" for i in range(0, len(E3), 8)) + "]"

cells = []
def md(t): cells.append(("markdown", t.strip("\n")))
def code(t): cells.append(("code", t.strip("\n")))

md("""
# Laboratorio · Calidad para Machine Learning, anomalías y trazabilidad (Clase 05)

Notebook de la **Guía de repaso y apoyo** de la Clase 05, *Gobernanza avanzada e inteligencia artificial*. Se **verificó ejecutándolo completo en Jupyter local** (Python 3.13, scikit-learn 1.8.0). Está escrito para que también funcione en Google Colab, pero **esa ejecución no se ha verificado**. Usa solo las dependencias de `requirements-notebooks.txt` (`numpy`, `pandas`, `scikit-learn`) y la biblioteca estándar; no instala nada, no requiere credenciales ni servicios de IA, y **todos los datos son sintéticos**: no representan a ninguna persona real.

**Uso responsable.** Es un material de aprendizaje con resultados ilustrativos sobre datos construidos para la clase. Los umbrales (PSI mayor que 0,25, caída de F1 mayor que 0,10) son **convenciones didácticas**, no normas. **No es una solución de la Actividad 2.1**: no responde el paso 9 ni sustituye tu análisis sobre tu propio escenario. Si usas herramientas de IA en tus trabajos, declara cuáles y en qué medida (Ruta de aprendizaje general).
""")
code("""
import hashlib
import json
import math
import random
import sys

import numpy as np
import pandas as pd

try:
    import sklearn
    from sklearn.ensemble import IsolationForest
    from sklearn.impute import SimpleImputer
    from sklearn.linear_model import LogisticRegression
    from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score, roc_auc_score
    from sklearn.pipeline import Pipeline
    from sklearn.preprocessing import StandardScaler
except ImportError:
    print("scikit-learn no está instalado y este notebook no instala nada automáticamente.")
    print("Si lo necesita, ejecute usted en una celda aparte:  pip install scikit-learn==1.8.0")
    raise

print("Python", sys.version.split()[0], "| pandas", pd.__version__, "| numpy", np.__version__,
      "| scikit-learn", sklearn.__version__)
if sklearn.__version__ != "1.8.0":
    print("Aviso: probado con scikit-learn 1.8.0; con otra versión los números del modelo pueden variar un poco.")
""")
md("""
## 1. Datos sintéticos: el generador

Los 1000 clientes ficticios de un operador de telecomunicaciones se **generan aquí** con una sola corriente `random.Random(20270118)` (solo su método `random()`): normal por Box-Muller, Poisson por Knuth, enteros uniformes y permutaciones de Fisher-Yates. Es el mismo procedimiento que usa la fuente canónica de la clase, de modo que los datos son idénticos.

La última celda de esta parte **comprueba por SHA-256** que la tabla generada es exactamente la canónica. Si alguna vez falla, el resto de resultados no es comparable con la guía. La columna `llamadas_retencion_30d` existe pero **no es una variable válida para predecir** (ver parte 6).
""")
code('''
SEMILLA = 20270118
N_CLIENTES, N_ENTRENAMIENTO = 1000, 600


class Aleatorio:
    """Una sola corriente; solo se usa random()."""

    def __init__(self, semilla):
        self._r = random.Random(semilla)

    def u(self):
        return self._r.random()

    def normal(self):  # Box-Muller
        u1 = 1.0 - self.u()
        u2 = self.u()
        return math.sqrt(-2.0 * math.log(u1)) * math.cos(2.0 * math.pi * u2)

    def poisson(self, lam):  # Knuth
        limite, k, p = math.exp(-lam), 0, 1.0
        while True:
            k += 1
            p *= self.u()
            if p <= limite:
                return k - 1

    def entero(self, a, b):
        return a + int(self.u() * (b - a + 1))

    def barajar(self, lista):  # Fisher-Yates
        a = list(lista)
        for i in range(len(a) - 1, 0, -1):
            j = int(self.u() * (i + 1))
            a[i], a[j] = a[j], a[i]
        return a


def sigmoide(x):
    if x >= 0:
        return 1.0 / (1.0 + math.exp(-x))
    e = math.exp(x)
    return e / (1.0 + e)


def generar_clientes(rng):
    filas = []
    for i in range(N_CLIENTES):
        z = rng.normal()
        consumo = round(min(max(math.exp(math.log(110) + 0.35 * z), 40), 260), 2)
        tickets = min(rng.poisson(2), 12)
        meses = rng.entero(1, 72)
        pagos = min(rng.poisson(1.2), 5)
        fuente = "crm_a" if rng.u() < 0.6 else "crm_b"
        logit = (-1.2 + 0.45 * tickets + 0.55 * pagos - 0.035 * meses + 0.004 * (consumo - 120))
        abandono = 1 if rng.u() < sigmoide(logit) else 0
        llamadas = rng.poisson(2.5 if abandono else 0.2)
        filas.append([f"M{i + 1:04d}", consumo, tickets, meses, pagos, fuente, abandono, None, llamadas])
    # Partición estratificada por abandono: permutación por estrato.
    pos = rng.barajar([i for i, f in enumerate(filas) if f[6] == 1])
    neg = rng.barajar([i for i, f in enumerate(filas) if f[6] == 0])
    tp = int(len(pos) * N_ENTRENAMIENTO / N_CLIENTES + 0.5)
    tn = N_ENTRENAMIENTO - tp
    for lista, n_ent in ((pos, tp), (neg, tn)):
        for k, idx in enumerate(lista):
            filas[idx][7] = "entrenamiento" if k < n_ent else "prueba"
    return filas


COLUMNAS = ["id", "consumo_mensual", "tickets_6m", "meses_antiguedad", "pagos_tardios", "fuente",
            "abandono", "conjunto", "llamadas_retencion_30d"]
CLIENTES = generar_clientes(Aleatorio(SEMILLA))


def serializar(filas):
    """Serialización canónica: una línea por cliente, consumo con dos decimales."""
    return "\\n".join(f"{r[0]},{r[1]:.2f},{r[2]},{r[3]},{r[4]},{r[5]},{r[6]},{r[7]},{r[8]}" for r in filas)


SHA256_CANONICO = "__SHA__"
sha_generado = hashlib.sha256(serializar(CLIENTES).encode("utf-8")).hexdigest()
print("SHA-256 de la tabla generada:", sha_generado)
assert len(CLIENTES) == 1000
assert sha_generado == SHA256_CANONICO, "el generador no reproduce los datos canónicos de la clase"
print("La tabla generada coincide con los datos canónicos de la clase.")
'''.replace("__SHA__", SHA))
md("""
## 2. Perfil de calidad

Antes de modelar se perfila el conjunto: tamaño, partición, prevalencia, faltantes y rangos. Un perfil no corrige nada; deja **evidencia de partida**.
""")
code("""
df = pd.DataFrame(CLIENTES, columns=COLUMNAS)
entrenamiento = df[df["conjunto"] == "entrenamiento"].reset_index(drop=True)
prueba = df[df["conjunto"] == "prueba"].reset_index(drop=True)
VARIABLES = ["consumo_mensual", "tickets_6m", "meses_antiguedad", "pagos_tardios"]

print("filas:", len(df), "| entrenamiento:", len(entrenamiento), "| prueba:", len(prueba))
print("prevalencia de abandono: entrenamiento", round(entrenamiento["abandono"].mean(), 4),
      "| prueba", round(prueba["abandono"].mean(), 4))
print("nulos en las variables:", int(df[VARIABLES].isna().sum().sum()))
print("fuentes:", df["fuente"].value_counts().to_dict())
print(df[VARIABLES].describe().loc[["min", "50%", "max"]].round(2))

assert (len(entrenamiento), len(prueba)) == (600, 400)
assert df[VARIABLES].isna().sum().sum() == 0
assert df["id"].is_unique
assert abs(entrenamiento["abandono"].mean() - prueba["abandono"].mean()) < 0.005  # partición estratificada
assert df["consumo_mensual"].between(40, 260).all()
""")
md("""
## 3. Modelo base sin fuga

Una regresión logística dentro de un `Pipeline`: la imputación por mediana y el escalado **aprenden solo de las filas de entrenamiento**, así que no hay fuga por preprocesamiento. Variables: las cuatro de la tabla (sin `llamadas_retencion_30d`). La clase positiva es «abandona» y el umbral de decisión es 0,5.

Se mide con accuracy, precision, recall, F1 y AUC. Si el denominador de una métrica es cero, esa métrica **no está definida** (aquí se devuelve `None`, no se oculta con un cero).
""")
code("""
def nuevo_modelo():
    return Pipeline([
        ("imputador", SimpleImputer(strategy="median")),
        ("escalador", StandardScaler()),
        ("modelo", LogisticRegression(max_iter=1000, random_state=0)),
    ])


def metricas(modelo, X, y):
    pred = modelo.predict(X)
    prob = modelo.predict_proba(X)[:, 1]
    return {
        "accuracy": accuracy_score(y, pred),
        "precision": precision_score(y, pred, zero_division=0) if pred.sum() else None,
        "recall": recall_score(y, pred),
        "f1": f1_score(y, pred, zero_division=0),
        "auc": roc_auc_score(y, prob),
        "positivos_predichos": int(pred.sum()),
    }


def mostrar(nombre, m):
    p = "n/d" if m["precision"] is None else f"{m['precision']:.4f}"
    print(f"{nombre:6} accuracy {m['accuracy']:.4f} | precision {p} | recall {m['recall']:.4f} | "
          f"F1 {m['f1']:.4f} | AUC {m['auc']:.4f} | positivos predichos {m['positivos_predichos']}")


X_te, y_te = prueba[VARIABLES], prueba["abandono"]
base = nuevo_modelo().fit(entrenamiento[VARIABLES], entrenamiento["abandono"])
E0 = metricas(base, X_te, y_te)
mostrar("E0", E0)

# El modelo base es mediocre y conviene saberlo: la accuracy parece aceptable, el recall es bajo.
assert abs(E0["accuracy"] - 0.715) <= 0.02
assert E0["recall"] < 0.45
assert 0.70 <= E0["auc"] <= 0.80
""")
md("""
## 4. Degradación en el entrenamiento: E3 y E5

Dos defectos en los **datos de entrenamiento**, con la misma prueba de 400 filas para todos:

- **E3, error de etiquetado.** El 30 % de las bajas del entrenamiento figura como «no abandona» (bajas registradas tarde). La lista de clientes afectados es la de la fuente canónica.
- **E5, sesgo de selección.** Se entrena solo con clientes sin pagos tardíos.

Lectura honesta: en ambos casos la **accuracy casi no cambia** y por eso no revela el daño; el recall y el AUC sí lo muestran.
""")
code(e3_txt + """

assert len(E3_IDS) == 57 and set(E3_IDS) <= set(entrenamiento.loc[entrenamiento["abandono"] == 1, "id"])

# E3: etiquetas erróneas en el entrenamiento
ent_e3 = entrenamiento.copy()
ent_e3.loc[ent_e3["id"].isin(E3_IDS), "abandono"] = 0
E3 = metricas(nuevo_modelo().fit(ent_e3[VARIABLES], ent_e3["abandono"]), X_te, y_te)

# E5: solo clientes sin pagos tardíos
ent_e5 = entrenamiento[entrenamiento["pagos_tardios"] == 0]
E5 = metricas(nuevo_modelo().fit(ent_e5[VARIABLES], ent_e5["abandono"]), X_te, y_te)

for nombre, m in (("E0", E0), ("E3", E3), ("E5", E5)):
    mostrar(nombre, m)

for nombre, m in (("E3", E3), ("E5", E5)):
    assert abs(m["accuracy"] - E0["accuracy"]) <= 0.02, nombre + ": la accuracy casi no cambia"
    assert m["recall"] < E0["recall"] - 0.10, nombre + ": el recall sí cae"
assert E5["auc"] < E0["auc"] - 0.04
print("La accuracy se mantiene dentro de 0,02 de E0; el recall cae más de 0,10: la accuracy no reveló el daño.")
""")
md("""
## 5. Degradación en la inferencia: I2

Aquí **el modelo es el mismo (E0)** y cambia lo que llega al predecir: en la fuente `crm_b` la antigüedad empieza a llegar en **días** y no en meses (problema de integración, Clase 04). El modelo no se reentrena ni se entera: solo recibe números muy grandes. Reentrenar no lo arregla; hay que corregir lo que llega.
""")
code("""
prueba_i2 = prueba.copy()
es_b = prueba_i2["fuente"] == "crm_b"
prueba_i2.loc[es_b, "meses_antiguedad"] = prueba_i2.loc[es_b, "meses_antiguedad"] * 30
I2 = metricas(base, prueba_i2[VARIABLES], y_te)
mostrar("E0", E0)
mostrar("I2", I2)
print("filas de prueba afectadas:", int(es_b.sum()))

assert abs(I2["accuracy"] - E0["accuracy"]) <= 0.03, "la accuracy apenas se mueve"
assert I2["auc"] < E0["auc"] - 0.12, "el AUC sí revela el daño"
assert I2["recall"] < E0["recall"] - 0.08

# La guía y la presentación publican el AUC calculado sobre probabilidades redondeadas a 4 decimales.
# En I2 muchas probabilidades quedan saturadas cerca de 0 o 1 y empatan al redondear: el AUC baja un poco.
auc_4_decimales = roc_auc_score(y_te, base.predict_proba(prueba_i2[VARIABLES])[:, 1].round(4))
print(f"AUC de I2 con precisión completa: {I2['auc']:.4f} | con probabilidades a 4 decimales: {auc_4_decimales:.4f}")
assert auc_4_decimales <= I2["auc"], "el redondeo solo crea empates"
""")
md("""
## 6. Fuga de información: E7

Se añade `llamadas_retencion_30d`: las llamadas de retención ocurren **después** de la decisión de abandonar, así que no existe cuando hay que predecir. El resultado «mejora» muchísimo, pero es **fuga**, no un buen modelo. Tres preguntas para detectarla: ¿existe en el momento de predecir?, ¿se genera después del resultado?, ¿por qué mejora tanto?
""")
code("""
promedio = df.groupby("abandono")["llamadas_retencion_30d"].mean().round(2).to_dict()
print("llamadas de retención, promedio por clase:", promedio)

con_fuga = VARIABLES + ["llamadas_retencion_30d"]
E7 = metricas(nuevo_modelo().fit(entrenamiento[con_fuga], entrenamiento["abandono"]), prueba[con_fuga], y_te)
mostrar("E0", E0)
mostrar("E7", E7)

assert promedio[1] > 5 * promedio[0], "la variable es consecuencia del abandono"
assert E7["accuracy"] > E0["accuracy"] + 0.15
assert E7["auc"] > 0.88
print("E7 mejora, pero la mejora es una ilusión: la variable no existe al predecir. Es fuga, no un modelo mejor.")
""")
md("""
## 7. Anomalías: reglas, z-score, IQR e Isolation Forest

260 eventos de facturación sintéticos: 240 normales, **10 errores confirmados** (por ejemplo, valor negativo o consumo imposible) y **10 anomalías legítimas** (picos reales de promoción, clientes empresariales grandes). Una **anomalía no es un error confirmado**: señala algo que se aparta de lo esperado y alguien debe revisarlo. Corregir automáticamente las alertas destruiría datos legítimos.

Columnas: `[id, valor, consumo_gb, referencia, tipo]`. `referencia` dice si el evento es `normal`, `error` o `anomalia_legitima` (la etiqueta existe solo para evaluar los métodos).
""")
code(ev_txt + """

ev = pd.DataFrame(EVENTOS, columns=["id", "valor", "consumo_gb", "referencia", "tipo"])
print(ev["referencia"].value_counts().to_dict())
assert len(EVENTOS) == 260
assert ev["referencia"].value_counts().to_dict() == {"normal": 240, "error": 10, "anomalia_legitima": 10}
""")
code("""
def alertas_reglas(t):
    return set(t.loc[(t["valor"] < 0) | (t["consumo_gb"] > 1000) | ((t["consumo_gb"] == 0) & (t["valor"] > 100)), "id"])


def alertas_z(t, k):
    marcados = set()
    for col in ("valor", "consumo_gb"):
        z = (t[col] - t[col].mean()) / t[col].std(ddof=0)
        marcados |= set(t.loc[z.abs() > k, "id"])
    return marcados


def alertas_iqr(t, k):
    marcados = set()
    for col in ("valor", "consumo_gb"):
        q1, q3 = t[col].quantile(0.25), t[col].quantile(0.75)
        iqr = q3 - q1
        marcados |= set(t.loc[(t[col] < q1 - k * iqr) | (t[col] > q3 + k * iqr), "id"])
    return marcados


def alertas_if(t, contaminacion):
    X = t[["valor", "consumo_gb"]].to_numpy()
    modelo = IsolationForest(n_estimators=200, contamination=contaminacion, random_state=0).fit(X)
    return set(t.loc[modelo.score_samples(X) < modelo.offset_, "id"])


tipo = dict(zip(ev["id"], ev["referencia"]))


def contar(ids, que):
    return sum(tipo[i] == que for i in ids)


detectores = {"reglas": alertas_reglas(ev), "z con k = 3": alertas_z(ev, 3), "IQR con k = 1,5": alertas_iqr(ev, 1.5),
              "IF c = 0,05": alertas_if(ev, 0.05)}
print(f"{'método':16} alertas  errores  legítimas  normales")
for nombre, ids in detectores.items():
    print(f"{nombre:16} {len(ids):7} {contar(ids, 'error'):8} {contar(ids, 'anomalia_legitima'):10} "
          f"{contar(ids, 'normal'):9}")

r = detectores["reglas"]
assert len(r) == 7 and contar(r, "error") == 7 and contar(r, "anomalia_legitima") == 0
z3 = detectores["z con k = 3"]
assert len(z3) == 5 and contar(z3, "error") == 5 and contar(z3, "normal") == 0
q = detectores["IQR con k = 1,5"]
assert len(q) == 21 and contar(q, "error") == 8 and contar(q, "anomalia_legitima") == 10 and contar(q, "normal") == 3
fi = detectores["IF c = 0,05"]
assert 8 <= len(fi) <= 18 and contar(fi, "normal") <= 3  # depende de la versión de scikit-learn
union = r | z3
assert len(union) == 10 and contar(union, "error") == 10 and contar(union, "anomalia_legitima") == 0
print("Reglas + z (k = 3): 10 alertas, 10 de 10 errores, 0 legítimas. IQR con k = 1,5 marca además las 10 legítimas.")
""")
md("""
Lectura: las **reglas** capturan errores que alguien previó (7 de 10) y ninguna anomalía legítima. El **z-score** con k = 3 solo señala cinco eventos, todos errores. El **IQR** con k = 1,5 señala 21: captura 8 errores, pero también las 10 anomalías legítimas y 3 eventos normales. **Isolation Forest** depende de la contaminación elegida, que **fija el número de señalados**: es una decisión del operador, no un hallazgo. Ninguna alerta es un error confirmado hasta que una persona la revisa.
""")
md("""
## 8. SHA-256 y una cadena de hashes con verificación

Un **hash** es una huella: cambiar un solo carácter produce otra huella sin relación visible (efecto avalancha). Una huella igual indica que el contenido no cambió; **no prueba que el contenido sea verdadero**. Aquí se encadenan registros: cada uno incluye el hash del anterior. Es una **cadena local de hashes, no una blockchain distribuida**: no hay red, consenso ni firmas. La inmutabilidad es práctica y depende de dónde se guarde un **anclaje externo**.
""")
code("""
def sha256(texto):
    return hashlib.sha256(texto.encode("utf-8")).hexdigest()


# Vectores de prueba publicados (FIPS 180-4)
assert sha256("") == "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
assert sha256("abc") == "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"

a, b = sha256("abc"), sha256("abd")
distintos = bin(int(a, 16) ^ int(b, 16)).count("1")
print("abc ->", a[:16], "| abd ->", b[:16], "| bits distintos:", distintos, "de 256")
assert len(a) == 64 and 90 <= distintos <= 166  # avalancha: cerca de la mitad de los bits
""")
code('''
CEROS = "0" * 64


def canon(objeto):
    return json.dumps(objeto, ensure_ascii=False, sort_keys=True, separators=(",", ":"))


def hash_bloque(r):
    return sha256(canon({c: r[c] for c in ("actor", "fecha", "hash_anterior", "hash_contenido", "indice")}))


def encadenar(eventos):
    registros, previo = [], CEROS
    for i, evento in enumerate(eventos, start=1):
        r = {"indice": i, "actor": "steward", "fecha": f"2027-01-{i:02d}", "evento": evento,
             "hash_anterior": previo, "hash_contenido": sha256(canon(evento))}
        r["hash_bloque"] = hash_bloque(r)
        registros.append(r)
        previo = r["hash_bloque"]
    return registros


def verificar(registros):
    """None si la cadena es válida; si no, (índice, motivo) del primer registro inválido."""
    previo = CEROS
    for r in registros:
        if r["hash_contenido"] != sha256(canon(r["evento"])):
            return r["indice"], "contenido_alterado"
        if r["hash_bloque"] != hash_bloque(r):
            return r["indice"], "bloque_alterado"
        if r["hash_anterior"] != previo:
            return r["indice"], "enlace_roto"
        previo = r["hash_bloque"]
    return None


EVENTOS_CADENA = [{"tipo": "carga", "objeto": "dataset_clientes_v1"}, {"tipo": "perfilado", "objeto": "dataset_clientes_v1"},
                  {"tipo": "limpieza", "objeto": "tickets_6m"}, {"tipo": "entrenamiento", "objeto": "modelo_abandono_v1"},
                  {"tipo": "aprobacion", "objeto": "modelo_abandono_v1", "aprobado": False, "motivo": "recall bajo"}]
cadena = encadenar(EVENTOS_CADENA)
ANCLA = {"indice": 5, "hash_bloque": cadena[-1]["hash_bloque"]}  # se guardaría FUERA de la cadena


def coincide_ancla(registros):
    return any(r["indice"] == ANCLA["indice"] and r["hash_bloque"] == ANCLA["hash_bloque"] for r in registros)


def copia(registros):
    return json.loads(json.dumps(registros))


assert verificar(cadena) is None and coincide_ancla(cadena)

# 1. Editar el contenido sin tocar nada más
c1 = copia(cadena)
c1[3]["evento"]["objeto"] = "modelo_abandono_v2"
assert verificar(c1) == (4, "contenido_alterado")

# 2. Editar y recalcular el hash del contenido: lo detecta el hash del bloque
c2 = copia(c1)
c2[3]["hash_contenido"] = sha256(canon(c2[3]["evento"]))
assert verificar(c2) == (4, "bloque_alterado")

# 3. Recalcular también el hash del bloque: se rompe el enlace del siguiente
c3 = copia(c2)
c3[3]["hash_bloque"] = hash_bloque(c3[3])
assert verificar(c3) == (5, "enlace_roto")

# 4. Reencadenar todo lo posterior: la cadena es internamente válida, pero el ancla externo ya no coincide
c4 = encadenar([r["evento"] for r in c1])
assert verificar(c4) is None and not coincide_ancla(c4)

print("1 contenido editado   ->", verificar(c1))
print("2 + hash de contenido ->", verificar(c2))
print("3 + hash del bloque   ->", verificar(c3))
print("4 cadena reencadenada -> válida internamente:", verificar(c4) is None,
      "| coincide con el ancla externo:", coincide_ancla(c4))
print("Quien reencadena engaña a la verificación interna; solo el ancla externo lo delata.")
''')
md("""
## 9. Monitoreo: PSI y KS

Para vigilar un modelo en producción se compara la distribución de una variable en una **ventana** frente a la **referencia** (aquí, el entrenamiento). Dos medidas: el **PSI** (índice de estabilidad de la población, sobre deciles de la referencia) y el **KS** (máxima diferencia entre las distribuciones acumuladas). También se vigila la tasa de nulos. Los umbrales (PSI mayor que 0,25, nulos mayores que 0,05) son **convenciones**, no normas. Un cambio en los datos (**data drift**) **no implica** que el modelo empeore, y sin etiquetas no se pueden calcular métricas de rendimiento.

Las ventanas de esta celda son **ilustrativas y propias del notebook** (no son las de la guía): la prueba sin tocar, y la misma prueba con el consumo multiplicado por 1,35.
""")
code("""
def bordes_deciles(ref):
    xs = sorted(v for v in ref if not pd.isna(v))
    bordes = []
    for i in range(1, 10):
        h = (len(xs) - 1) * i / 10
        f = int(h)
        q = xs[f] if f >= len(xs) - 1 else xs[f] + (h - f) * (xs[f + 1] - xs[f])
        if not bordes or bordes[-1] != q:
            bordes.append(q)
    return bordes


def conteos(valores, bordes):
    c = [0] * (len(bordes) + 1)
    for v in valores:
        if not pd.isna(v):
            c[sum(1 for b in bordes if v > b)] += 1  # intervalos (a, b]
    return c


def psi(ref, obs, eps=0.0001):
    bordes = bordes_deciles(ref)
    cr, co = conteos(ref, bordes), conteos(obs, bordes)
    nr, no = sum(cr), sum(co)
    total = 0.0
    for a, b in zip(cr, co):
        r, o = a / nr or eps, b / no or eps
        total += (o - r) * math.log(o / r)
    return total


def ks(ref, obs):
    a = sorted(v for v in ref if not pd.isna(v))
    b = sorted(v for v in obs if not pd.isna(v))
    mejor = 0.0
    for x in sorted(set(a) | set(b)):
        fa = sum(1 for v in a if v <= x) / len(a)
        fb = sum(1 for v in b if v <= x) / len(b)
        mejor = max(mejor, abs(fa - fb))
    return mejor


ref = entrenamiento["consumo_mensual"].tolist()
ventanas = {"sin cambio": prueba["consumo_mensual"].tolist(),
            "consumo x 1,35": (prueba["consumo_mensual"] * 1.35).tolist()}
resultados = {n: (psi(ref, v), ks(ref, v)) for n, v in ventanas.items()}
for n, (p, k) in resultados.items():
    print(f"{n:16} PSI {p:.4f} | KS {k:.4f} | alerta de datos (PSI > 0,25): {p > 0.25}")

assert abs(psi(ref, ref)) < 1e-12 and ks(ref, ref) == 0.0, "una variable frente a sí misma no cambia"
assert resultados["sin cambio"][0] < 0.10 and resultados["sin cambio"][1] < 0.15
assert resultados["consumo x 1,35"][0] > 0.25
assert resultados["consumo x 1,35"][1] > resultados["sin cambio"][1]

# Con etiquetas se puede medir el efecto; sin ellas solo se observa el cambio de los datos.
prueba_w = prueba.copy()
prueba_w["consumo_mensual"] = prueba_w["consumo_mensual"] * 1.35
Wm = metricas(base, prueba_w[VARIABLES], y_te)
mostrar("E0", E0)
mostrar("x 1,35", Wm)
print("Caída de F1 frente a E0:", round(E0["f1"] - Wm["f1"], 4), "(convención de degradación: caída mayor que 0,10)")
print("Hay alerta de datos; si hay degradación o no se decide mirando el rendimiento, y eso exige etiquetas.")
""")
md("""
## 10. Reflexión de gobernanza y conexión con el paso 9

Qué muestra el notebook, sin resolver nada por ti:

- **Calidad y modelo.** Defectos en los datos de entrenamiento (E3, E5) o en lo que llega al predecir (I2) cambian el modelo, y la **accuracy puede no revelarlo**. Hay que leer recall, AUC y la causa.
- **Fuga.** Una mejora enorme sin explicación es una señal de revisar, no de celebrar (E7).
- **Anomalía no es error.** Un detector señala; una persona confirma. Corregir automáticamente destruye datos legítimos.
- **Hash no es verdad.** Una huella igual prueba que el contenido no cambió, no que sea cierto; la cadena local y el ancla externo dan **inmutabilidad práctica**, no una blockchain distribuida.
- **Monitorear no es decidir.** PSI y KS avisan; el criterio de decisión es una convención y la decide un responsable con evidencia registrada.

**Conexión con el paso 9 de la Actividad 2.1.** El paso 9 pide **explicar** cómo **una** tecnología emergente (Inteligencia Artificial **o** Blockchain) podría fortalecer la estrategia de calidad, integración y gobernanza que construiste en los pasos 3 a 8. Este notebook no elige por ti ni da una respuesta: te ayuda a identificar **qué evidencia y qué límites** tendrías que reconocer si eliges una u otra. Escribe tu explicación sobre tu propio escenario y tus datos, y consulta las instrucciones oficiales en el aula virtual.
""")

nb_cells = []
for i, (t, src) in enumerate(cells):
    lines = src.split("\n")
    s = [l + "\n" for l in lines[:-1]] + [lines[-1]]
    c = {"cell_type": t, "id": f"c05-{i:02d}", "metadata": {}, "source": s}
    if t == "code":
        c["execution_count"] = None; c["outputs"] = []
    nb_cells.append(c)
nb = {"cells": nb_cells, "metadata": {"colab": {"provenance": []},
      "kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"},
      "language_info": {"name": "python"}}, "nbformat": 4, "nbformat_minor": 5}
json.dump(nb, open(ROOT + "clases/05/laboratorios/calidad_ml_gobernanza_colab.ipynb", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("ok", len(nb_cells), SHA)
