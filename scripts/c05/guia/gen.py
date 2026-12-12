"""Genera clases/05/guia-repaso.md desde plantilla.md insertando las cifras de tests/fixtures/c05/expected.json.

Marcadores:
  {{v:ruta/con/barras:N}}  número con N decimales y coma decimal (N=i: entero)
  {{@TABLA}}               tabla Markdown generada desde expected.json
Uso: python scripts/c05/guia/gen.py   (después: python scripts/verify-guide-code.py 05 --fill)
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
E = json.loads((ROOT / "tests/fixtures/c05/expected.json").read_text(encoding="utf-8"))
CONCEPTOS = json.loads((ROOT / "scripts/c05/guia/conceptos.json").read_text(encoding="utf-8"))


def get(path):
    nodo = E
    for parte in path.split("/"):
        nodo = nodo[parte]
    return nodo


def num(valor, dec):
    if valor is None:
        return "no definido"
    if dec == "i":
        return str(int(valor))
    # Mitad hacia arriba sobre el valor decimal exacto, igual que Number.prototype.toFixed en las demás superficies.
    from decimal import Decimal, ROUND_HALF_UP
    q = Decimal(valor).quantize(Decimal(1).scaleb(-int(dec)), rounding=ROUND_HALF_UP)
    return f"{q:.{dec}f}".replace(".", ",")


def sino(valor):
    return "sí" if valor else "no"


def fila(*celdas):
    return "| " + " | ".join(str(c) for c in celdas) + " |"


def tabla(cabecera, filas):
    return "\n".join([fila(*cabecera), fila(*["---"] * len(cabecera))] + [fila(*f) for f in filas])


QUE = {
    "E0": "Referencia (modelo base sin degradar)",
    "E1": "35 % de tickets nulo entre quienes abandonan y 10 % entre quienes no (faltantes no aleatorios)",
    "E1r": "E1 con imputación e indicador de faltante",
    "E2": "Ruido de ±2 en `pagos_tardios` en la mitad de las filas (entrenamiento y prueba)",
    "E3": "El 30 % de las bajas del entrenamiento figura como no baja (error de etiquetado)",
    "E3r": "E3 con una muestra de etiquetas revisada",
    "E4": "120 clientes antiguos que no abandonan, con tres copias adicionales (duplicados)",
    "E5": "Entrenamiento solo con clientes sin pagos tardíos (sesgo de selección)",
    "E6": "Antigüedad en días para `crm_b` en el entrenamiento (problema de integración)",
    "E7": "Se añade `llamadas_retencion_30d`, que no existe al predecir (fuga)",
    "I1": "30 % de tickets nulo en la prueba, con el modelo E0",
    "I2": "Antigüedad en días para `crm_b` en la prueba, con el modelo E0",
    "I3": "Consumo multiplicado por 1000 en la mitad de la prueba, con el modelo E0",
}


def l_ml():
    return "\n".join(f"- **{k}.** {label}." for k, label in QUE.items())


def t_ml():
    exp = get("ml/experimentos")
    filas = []
    for k in QUE:
        x = exp[k]
        filas.append((f"**{k}**", num(x["accuracy"], 4), num(x["recall"], 4), num(x["f1"], 4),
                      num(x["auc"], 4), num(x["positivos_predichos"], "i")))
    return tabla(["Id", "Accuracy", "Recall", "F1", "AUC", "Positivos predichos"], filas)


def t_comp():
    exp = get("ml/experimentos")
    base = exp["E0"]
    filas = []
    for k in QUE:
        if k == "E0":
            continue
        x = exp[k]
        c = x["comparacion"]
        d = (x["accuracy"] - base["accuracy"]) / base["error_estandar_accuracy"]
        filas.append((f"**{k}**", num(c["cambios"], "i"), num(c["empeoran"], "i"), num(c["mejoran"], "i"),
                      num(x["accuracy"] - base["accuracy"], 4), num(d, 2)))
    return tabla(["Id", "Predicciones que cambian (de 400)", "Empeoran", "Mejoran", "Diferencia de accuracy",
                  "Diferencia en errores estándar"], filas)


def t_umbral():
    u = get("ml/umbrales/E0")
    e0 = get("ml/experimentos/E0")
    filas = []
    for t in ("0.3", "0.4", "0.5", "0.6", "0.7"):
        x = e0 if t == "0.5" else u[t]
        filas.append((num(float(t), 1), num(x["vp"], "i"), num(x["fp"], "i"), num(x["fn"], "i"), num(x["precision"], 4),
                      num(x["recall"], 4), num(x["f1"], 4)))
    return tabla(["Umbral", "vp", "fp", "fn", "Precision", "Recall", "F1"], filas)


def t_anom():
    m = get("anomalias/metricas")
    orden = [("reglas", "Reglas deterministas"), ("z_3", "z con k = 3"), ("z_2.5", "z con k = 2,5"), ("z_2", "z con k = 2"),
             ("iqr_3", "IQR con k = 3"), ("iqr_1.5", "IQR con k = 1,5"), ("if_0.02_0", "Isolation Forest, c = 0,02"),
             ("if_0.05_0", "Isolation Forest, c = 0,05"), ("if_0.08_0", "Isolation Forest, c = 0,08")]
    filas = []
    for k, label in orden:
        x = m[k]
        filas.append((label, num(x["n_alertas"], "i"), f'{x["recall_errores"]["num"]} de 10', f'{x["alertas_sobre_legitimas"]} de 10',
                      num(x["falsos_positivos_normales"], "i")))
    return tabla(["Método", "Alertas", "Errores capturados", "Legítimas señaladas", "Normales señalados"], filas)


def t_mon():
    v = get("monitoreo/ventanas")
    filas = []
    for w in ("W1", "W2", "W3", "W4", "W5"):
        x = v[w]
        filas.append((f"**{w}**", num(x["psi"]["consumo_mensual"], 4), num(x["psi"]["tickets_6m"], 4), num(x["ks"]["consumo_mensual"], 4),
                      num(x["ks"]["tickets_6m"], 4), num(x["tasa_nulos"]["tickets_6m"], 2), sino(x["alerta_datos"])))
    return tabla(["Ventana", "PSI consumo", "PSI tickets", "KS consumo", "KS tickets", "Nulos en tickets", "Alerta de datos"], filas)


LECTURA = {"sin_senales": "sin señales", "cambio_datos_sin_efecto": "cambio en los datos sin efecto observado",
           "degradacion_sin_cambio": "degradación sin cambio en los datos", "cambio_con_efecto": "cambio con efecto",
           "solo_alerta_datos_sin_etiquetas": "solo alerta de datos, sin etiquetas"}


def t_mon2():
    v = get("monitoreo/ventanas")
    filas = []
    for w in ("W1", "W2", "W3", "W4", "W5"):
        m = v[w]["metricas"]
        if m is None:
            filas.append((f"**{w}**",) + ("no calculable",) * 5)
        else:
            filas.append((f"**{w}**", num(m["accuracy"], 4), num(m["precision"], 4), num(m["recall"], 4),
                          num(m["f1"], 4), num(m["auc"], 4)))
    return tabla(["Ventana", "Accuracy", "Precision", "Recall", "F1", "AUC"], filas)


def t_mon3():
    v = get("monitoreo/ventanas")
    filas = []
    for w in ("W1", "W2", "W3", "W4", "W5"):
        x = v[w]
        if x["metricas"] is None:
            filas.append((f"**{w}**", "no calculable", "no determinable", LECTURA[x["lectura"]]))
        else:
            filas.append((f"**{w}**", num(x["caida_f1"], 4), sino(x["degradacion"]), LECTURA[x["lectura"]]))
    return tabla(["Ventana", "Caída de F1 frente a E0", "Degradación (caída mayor que 0,10)", "Lectura"], filas)


def t_mon_base():
    e0 = get("ml/experimentos/E0")
    return (f"Referencia de comparación (E0 en la prueba): precision {num(e0['precision'], 4)}, recall {num(e0['recall'], 4)}, "
            f"F1 {num(e0['f1'], 4)}, AUC {num(e0['auc'], 4)}.")


def t_cadena():
    esc = get("cadena/escenarios")
    motivo = {"contenido_alterado": "contenido alterado", "bloque_alterado": "bloque alterado", "enlace_roto": "enlace roto"}
    nombres = {"original": ("1", "Cadena original"), "a_modifica_contenido": ("2", "A modifica el evento del registro 4"),
               "b_recalcula_contenido": ("3", "B recalcula además el hash de contenido del 4"),
               "c_recalcula_bloque": ("4", "C recalcula además el hash del bloque 4"),
               "d_reencadena": ("5", "D reencadena todo desde el 5"), "cambia_actor": ("6", "Se cambia el actor del registro 4"),
               "elimina_registro": ("7", "Se elimina el registro 3"), "trunca_cola": ("8", "Se truncan los registros 7 y 8")}
    filas = []
    for k, (n, label) in sorted(nombres.items(), key=lambda kv: kv[1][0]):
        x = esc[k]
        pi = x["primer_invalido"]
        filas.append((n, label, sino(x["valida_interna"]), f'registro {pi["indice"]}: {motivo[pi["motivo"]]}' if pi else "ninguno", sino(x["anclaje_coincide"])))
    return tabla(["N.º", "Escenario", "Válida internamente", "Primer registro inválido", "Coincide con el anclaje"], filas)


def t_adq():
    a = get("adquisicion")
    filas = []
    for modo in ("flujo", "lote"):
        t = a[modo]["totales"]
        filas.append((modo, t["aceptados"], t["duplicados"], t["invalidos"], t["tardios"]))
    return tabla(["Modo", "Aceptados", "Duplicados descartados", "Inválidos a cuarentena", "Tardíos"], filas)


ROT = {}
for c in CONCEPTOS:
    r = c["rot"]
    if r.startswith(("Profundización", "Es profundización")):
        ROT[c["id"]] = "Profundización."
    elif r.startswith(("Elaboración didáctica", "Es elaboración")):
        ROT[c["id"]] = "Elaboración didáctica."
ROT.update({"anomalia": "Elaboración didáctica.", "f1-score": "Profundización.", "umbral-decision": "Profundización.",
            "regresion-logistica": "Elaboración didáctica.", "falso-positivo": "Profundización.", "falso-negativo": "Profundización.",
            "degradacion-modelo": "Elaboración didáctica.", "conjunto-prueba-referencia": "Elaboración didáctica.",
            "sesgo-representacion": "Profundización.", "versionado-datos": "Elaboración didáctica.",
            "cadena-hashes": "Profundización.", "anclaje-externo": "Profundización.", "ruido-datos": "Institucional (p. 57) y elaboración didáctica."})


def t_glosario():
    filas = []
    for c in sorted(CONCEPTOS, key=lambda c: c["name"].lower().replace("(", "")):
        d = c["definition"].strip().replace("|F_ref(x) − F_obs(x)|", "abs(F_ref(x) − F_obs(x))")
        assert "|" not in d, d
        r = ROT.get(c["id"], "")
        filas.append((c["name"], f'{d} (`{c["id"]}`). {r}'.strip()))
    return tabla(["Término", "Definición breve"], filas)


TABLAS = {"TABLA_ML": t_ml, "TABLA_COMP": t_comp, "TABLA_UMBRAL": t_umbral, "TABLA_ANOM": t_anom, "TABLA_MON": t_mon,
          "TABLA_MON2": t_mon2, "TABLA_MON3": t_mon3, "LISTA_ML": l_ml, "TABLA_MON_BASE": t_mon_base, "TABLA_CADENA": t_cadena, "TABLA_ADQ": t_adq, "GLOSARIO": t_glosario}


def main():
    texto = (ROOT / "scripts/c05/guia/plantilla.md").read_text(encoding="utf-8")
    texto = re.sub(r"\{\{@([A-Z0-9_]+)\}\}", lambda m: TABLAS[m.group(1)](), texto)
    texto = re.sub(r"\{\{v:([^:}]+):([0-9i]+)\}\}", lambda m: num(get(m.group(1)), m.group(2) if m.group(2) == "i" else int(m.group(2))), texto)
    assert "{{" not in texto, re.findall(r"\{\{[^}]*\}\}", texto)
    (ROOT / "clases/05/guia-repaso.md").write_text(texto, encoding="utf-8", newline="\n")
    print("guia-repaso.md:", len(texto), "caracteres")


main()
