"""Las tablas literales del notebook de la Clase 04 deben coincidir con la fuente canónica.

El notebook construye sus datos dentro de las celdas para ser autosuficiente en Colab. Esta prueba lee
esas asignaciones literales (CRM, ERP, SOPORTE, PLANES, PROMOCIONES, ANALITICA) con `ast`, sin ejecutar
el notebook, y las compara fila a fila con `tests/fixtures/c04/dataset.json`. Si cambia el dataset y el
notebook no se regenera, la prueba falla. Solo usa la biblioteca estándar.
"""
import ast
import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
NOTEBOOK = ROOT / "clases" / "04" / "laboratorios" / "integracion_analitica_colab.ipynb"
DATASET = ROOT / "tests" / "fixtures" / "c04" / "dataset.json"

# Nombre en el notebook -> (ruta en dataset.json, columnas en el orden de las tuplas del notebook)
TABLAS = {
    "CRM": (("fuentes", "crm_clientes"), ["customer_id", "nombre", "email", "ciudad", "segmento", "fecha_alta"]),
    "ERP": (("fuentes", "erp_facturas"), ["factura", "id_cliente", "periodo", "valor", "plan_cod", "tipo"]),
    "SOPORTE": (("fuentes", "soporte_tickets"), ["ticket", "correo", "cliente_ref", "fecha", "categoria", "minutos"]),
    "PLANES": (("fuentes", "planes"), ["plan_cod", "plan", "precio_lista"]),
    "PROMOCIONES": (("fuentes", "promociones"), ["promo", "plan_cod", "descripcion"]),
    "ANALITICA": (("analitica", "clientes"), ["cliente", "consumo_mensual", "tickets_6m", "meses_antiguedad",
                                              "pagos_tardios", "abandono", "conjunto"]),
}


def literales_del_notebook() -> dict:
    nb = json.loads(NOTEBOOK.read_text(encoding="utf-8"))
    encontrados = {}
    for celda in nb["cells"]:
        if celda["cell_type"] != "code":
            continue
        for nodo in ast.parse("".join(celda["source"])).body:
            if (isinstance(nodo, ast.Assign) and len(nodo.targets) == 1
                    and isinstance(nodo.targets[0], ast.Name) and nodo.targets[0].id in TABLAS):
                encontrados[nodo.targets[0].id] = ast.literal_eval(nodo.value)
    return encontrados


class NotebookC04DataTest(unittest.TestCase):
    def test_tablas_literales_coinciden_con_dataset(self):
        datos = json.loads(DATASET.read_text(encoding="utf-8"))
        literales = literales_del_notebook()
        self.assertEqual(set(literales), set(TABLAS), "faltan tablas literales en el notebook")
        for nombre, (ruta, columnas) in TABLAS.items():
            filas = datos
            for clave in ruta:
                filas = filas[clave]
            esperadas = [tuple(f[c] for c in columnas) for f in filas]
            with self.subTest(tabla=nombre):
                self.assertEqual([tuple(t) for t in literales[nombre]], esperadas)


if __name__ == "__main__":
    unittest.main()
