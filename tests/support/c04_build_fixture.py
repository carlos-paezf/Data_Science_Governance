"""Construye la fuente canónica sintética de la Clase 04 (tests/fixtures/c04/dataset.json).

Todo es ficticio. Las tablas de integración están escritas a mano para que cada anomalía sea deliberada;
la tabla analítica (40 clientes) se genera una sola vez con una semilla fija y se guarda como literal.
El archivo resultante es la fuente única: motor JS, referencia Python, guía, notebook y pruebas lo leen.
Uso: python tests/support/c04_build_fixture.py [--check]
"""
import json
import random
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "tests" / "fixtures" / "c04" / "dataset.json"
BROWSER = ROOT / "clases" / "04" / "datos.js"  # copia para el navegador (file:// no permite fetch de JSON)

CRM = [  # Fuente A · CRM: una fila por cliente (C07 llega duplicado con dos variantes del nombre)
    ["C01", "Ana Ruiz", "ana.ruiz@correo.test", "Bogotá", "Hogar", "2025-01-15"],
    ["C02", "Luis Peña", "luis.pena@correo.test", "Medellín", "Empresa", "2024-11-03"],
    ["C03", "Marta Gil", "marta.gil@correo.test", "Cali", "Hogar", "2025-03-20"],
    ["C04", "Jorge Díaz", "jorge.diaz@correo.test", "Bogotá", "Hogar", "2024-06-10"],
    ["C05", "Sofía León", "sofia.leon@correo.test", "Tunja", "Empresa", "2025-02-01"],
    ["C06", "Pedro Mora", "pedro.mora@correo.test", "Bogotá", "Hogar", "2025-05-12"],
    ["C07", "Laura Vega", "laura.vega@correo.test", "Medellín", "Hogar", "2024-09-30"],
    ["C07", "Laura Vega Ríos", "laura.vega@correo.test", "Medellín", "Hogar", "2024-09-30"],
    ["C08", "Andrés Cano", "andres.cano@correo.test", "Cali", "Empresa", "2025-04-18"],
    ["C09", "Elena Ríos", "elena.rios@correo.test", "Tunja", "Hogar", "2025-06-25"],
    ["C10", "Raúl Soto", "raul.soto@correo.test", "Bogotá", "Empresa", "2025-07-01"],
]
ERP = [  # Fuente B · ERP: una fila por factura mensual; id_cliente entero, valor como texto, tipo R/B propio
    ["F01", 1, "2026-10", "45900", "P1", "R"], ["F02", 1, "2026-11", "45900", "P1", "R"],
    ["F03", 2, "2026-10", "189900", "P3", "B"], ["F04", 2, "2026-11", "189900", "P3", "B"],
    ["F05", 3, "2026-11", "79900", "P2", "R"], ["F06", 4, "2026-10", "79900", "P2", "R"],
    ["F07", 4, "2026-11", "79900", "P2", "R"], ["F08", 5, "2026-11", "189900", "P3", "R"],
    ["F09", 6, "2026-11", "45900", "P1", "R"], ["F10", 7, "2026-10", "79900", "P2", "R"],
    ["F11", 8, "2026-11", "189900", "P3", "B"], ["F12", 10, "2026-11", "189900", "P3", "B"],
    ["F13", 11, "2026-11", "45900", "P1", "R"], ["F14", None, "2026-11", "45900", "P1", "R"],
    ["F15", 3, "2026-10", "", "P2", "R"],
]
SOPORTE = [  # Fuente C · soporte: una fila por ticket; la clave fuerte es el correo (Libro p. 70)
    ["T01", "ANA.RUIZ@correo.test ", "C01", "2026-10-05", "facturación", 12],
    ["T02", "ana.ruiz@correo.test", "C01", "2026-11-02", "técnico", 30],
    ["T03", "ana.ruiz@correo.test", "C01", "2026-11-20", "técnico", 25],
    ["T04", "luis.pena@correo.test", "C02", "2026-11-11", "comercial", 8],
    ["T05", "jorge.diaz@correo.test", "C04", "2026-10-14", "técnico", 40],
    ["T06", "laura.vega@correo.test", "C07", "2026-11-03", "facturación", 15],
    ["T07", "acano@otra.test", "C08", "2026-11-09", "técnico", 20],
    ["T08", "nuevo@correo.test", None, "2026-11-15", "comercial", 5],
]
PLANES = [["P1", "Básico", 45900], ["P2", "Plus", 79900], ["P3", "Empresa", 189900]]
PROMOCIONES = [["PR1", "P1", "Descuento del 10 %"], ["PR2", "P3", "Soporte prioritario"], ["PR3", "P3", "Línea adicional"]]


def analytic_table():
    """40 clientes sintéticos con tres perfiles; semilla fija. Abandono depende de tickets y pagos tardíos."""
    rng = random.Random(2027)
    perfiles = [("A", 14, (40, 70), (0, 2)), ("B", 12, (150, 220), (0, 3)), ("C", 14, (75, 120), (5, 10))]
    filas, n = [], 0
    for perfil, cantidad, consumo, tickets in perfiles:
        for _ in range(cantidad):
            n += 1
            c = rng.randint(*consumo)
            t = rng.randint(*tickets)
            antig = rng.randint(2, 48)
            tardios = rng.randint(0, 3) if perfil != "C" else rng.randint(1, 4)
            score = 0.35 * t + 1.2 * tardios - 0.04 * antig + rng.uniform(-1.2, 1.2)
            filas.append({"cliente": f"A{n:02d}", "consumo_mensual": c, "tickets_6m": t,
                          "meses_antiguedad": antig, "pagos_tardios": tardios, "abandono": int(score > 2.0)})
    # Partición fija y estratificada: cada 10 filas de cada clase, 3 van a prueba (posiciones 2, 5 y 8).
    for clase in (0, 1):
        miembros = [f for f in filas if f["abandono"] == clase]
        for i, f in enumerate(miembros):
            f["conjunto"] = "prueba" if i % 10 in (2, 5, 8) else "entrenamiento"
    return filas


def build():
    cols = lambda names, rows: [dict(zip(names, r)) for r in rows]
    return {
        "_descripcion": "Caso sintético de la Clase 04: operador de telecomunicaciones ficticio con tres sistemas fuente, catálogo y promociones; tabla analítica para clustering y clasificación. Ningún dato es real.",
        "fuentes": {
            "crm_clientes": cols(["customer_id", "nombre", "email", "ciudad", "segmento", "fecha_alta"], CRM),
            "erp_facturas": cols(["factura", "id_cliente", "periodo", "valor", "plan_cod", "tipo"], ERP),
            "soporte_tickets": cols(["ticket", "correo", "cliente_ref", "fecha", "categoria", "minutos"], SOPORTE),
            "planes": cols(["plan_cod", "plan", "precio_lista"], PLANES),
            "promociones": cols(["promo", "plan_cod", "descripcion"], PROMOCIONES),
        },
        "mapeo": {
            "_nota": "Mapeo de columnas y reglas de homogeneización acordadas (elaboración didáctica).",
            "clave_cliente": {"crm_clientes": "customer_id", "erp_facturas": "id_cliente -> 'C' + dos dígitos", "soporte_tickets": "correo normalizado (minúsculas, sin espacios) contra crm_clientes.email"},
            "valor": "texto -> número; cadena vacía = faltante",
            "tipo_erp": {"R": "Hogar", "B": "Empresa"},
            "fuente_de_verdad_segmento": "crm_clientes",
            "registro_canonico_duplicado": "nombre más completo (Libro p. 70)",
        },
        "join_escenarios": {
            "_nota": "Tablas pequeñas para el simulador de JOIN, tomadas del caso. Ninguna tabla de resultado se guarda: se calculan.",
            "uno_a_uno": {"relacion": "1:1", "izquierda": {"nombre": "clientes", "clave": "customer_id", "filas": [{"customer_id": k, "ciudad": c} for k, c in [("C01", "Bogotá"), ("C02", "Medellín"), ("C03", "Cali"), ("C09", "Tunja")]]},
                          "derecha": {"nombre": "contacto_mdm", "clave": "customer_id", "filas": [{"customer_id": k, "email": e} for k, e in [("C01", "ana.ruiz@correo.test"), ("C02", "luis.pena@correo.test"), ("C03", "marta.gil@correo.test"), ("C11", "sin.cliente@correo.test")]]}},
            "uno_a_muchos": {"relacion": "1:N", "izquierda": {"nombre": "clientes", "clave": "cliente", "filas": [{"cliente": k, "segmento": s} for k, s in [("C01", "Hogar"), ("C02", "Empresa"), ("C03", "Hogar"), ("C09", "Hogar")]]},
                             "derecha": {"nombre": "facturas", "clave": "cliente", "filas": [{"factura": f, "cliente": k, "valor": v} for f, k, v in [("F01", "C01", 45900), ("F02", "C01", 45900), ("F03", "C02", 189900), ("F04", "C02", 189900), ("F05", "C03", 79900), ("F13", "C11", 45900)]]}},
            "muchos_a_muchos": {"relacion": "N:M", "izquierda": {"nombre": "facturas", "clave": "plan_cod", "filas": [{"factura": f, "plan_cod": p, "valor": v} for f, p, v in [("F01", "P1", 45900), ("F03", "P3", 189900), ("F04", "P3", 189900), ("F05", "P2", 79900)]]},
                                "derecha": {"nombre": "promociones", "clave": "plan_cod", "filas": [{"promo": pr, "plan_cod": p} for pr, p in [("PR1", "P1"), ("PR2", "P3"), ("PR3", "P3")]]}},
            "clave_duplicada": {"relacion": "1:1 esperado, N:1 real", "izquierda": {"nombre": "crm", "clave": "customer_id", "filas": [{"customer_id": k, "nombre": n} for k, n in [("C06", "Pedro Mora"), ("C07", "Laura Vega"), ("C07", "Laura Vega Ríos")]]},
                                "derecha": {"nombre": "facturas", "clave": "customer_id", "filas": [{"factura": f, "customer_id": k, "valor": v} for f, k, v in [("F09", "C06", 45900), ("F10", "C07", 79900)]]}},
            "claves_nulas": {"relacion": "1:N con nulos", "izquierda": {"nombre": "facturas", "clave": "cliente", "filas": [{"factura": f, "cliente": k} for f, k in [("F12", "C10"), ("F13", "C11"), ("F14", None)]]},
                             "derecha": {"nombre": "tickets", "clave": "cliente", "filas": [{"ticket": t, "cliente": k} for t, k in [("T04", "C10"), ("T08", None)]]}},
            "sin_coincidencias": {"relacion": "vacío", "izquierda": {"nombre": "clientes", "clave": "cliente", "filas": [{"cliente": "C09"}, {"cliente": "C10"}]},
                                  "derecha": {"nombre": "tickets", "clave": "cliente", "filas": [{"cliente": "C01"}, {"cliente": "C04"}]}},
        },
        "analitica": {
            "_nota": "Tabla agregada sintética (una fila por cliente) para clustering y clasificación. Generada con semilla 2027; la partición entrenamiento/prueba es fija y estratificada.",
            "variables_clustering": ["consumo_mensual", "tickets_6m"],
            "variables_clasificacion": ["tickets_6m", "meses_antiguedad", "pagos_tardios"],
            "objetivo": "abandono",
            "clientes": analytic_table(),
        },
        "politicas": {
            "kmeans": {"escalamiento": "min-max a [0, 1] con mínimo y máximo de los 40 clientes", "empate": "el centroide de menor índice", "grupo_vacio": "conserva el centroide anterior y se informa", "convergencia": "asignaciones sin cambios o 20 iteraciones", "k_valido": "entero entre 1 y el número de puntos"},
            "arbol": {"criterio": "Gini", "profundidad_maxima": 2, "umbrales": "puntos medios entre valores distintos consecutivos", "empate_division": "primera variable en el orden declarado y menor umbral", "empate_hoja": "clase 0 (no abandono)", "min_muestras_hoja": 1},
            "join_nulos": {"sql": "NULL nunca es igual a NULL", "pandas": "merge empareja NaN/None con NaN/None"},
        },
    }


def browser_text(text):
    return ("/* Generado por tests/support/c04_build_fixture.py a partir de tests/fixtures/c04/dataset.json. No editar a mano. */\n"
            "window.C04Data = " + text.rstrip("\n") + ";\n")


if __name__ == "__main__":
    text = json.dumps(build(), ensure_ascii=False, indent=1) + "\n"
    if "--check" in sys.argv:
        ok = OUT.read_text(encoding="utf-8") == text and BROWSER.read_text(encoding="utf-8") == browser_text(text)
        sys.exit(0 if ok else "dataset.json o clases/04/datos.js no coinciden con el generador")
    for path, content in ((OUT, text), (BROWSER, browser_text(text))):
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding="utf-8")
        print("escrito", path.relative_to(ROOT))
