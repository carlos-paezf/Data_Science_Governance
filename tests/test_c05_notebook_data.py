"""El SHA-256 literal del notebook de la Clase 05 debe coincidir con el de la fuente canónica.

El notebook genera sus 1000 clientes sintéticos con el mismo procedimiento que `tests/support/c05_build_fixture.py`
y termina con un `assert` contra una constante `SHA256_CANONICO`. Esta prueba lee esa constante con `ast`, sin
ejecutar el notebook, y la compara con el SHA-256 de la serialización canónica de `ml.clientes` de
`tests/fixtures/c05/dataset.json` (una línea por cliente, consumo con dos decimales). Solo biblioteca estándar.
"""
import ast
import hashlib
import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
NOTEBOOK = ROOT / "clases" / "05" / "laboratorios" / "calidad_ml_gobernanza_colab.ipynb"
DATASET = ROOT / "tests" / "fixtures" / "c05" / "dataset.json"


def serializar(filas) -> str:
    return "\n".join(f"{r[0]},{r[1]:.2f},{r[2]},{r[3]},{r[4]},{r[5]},{r[6]},{r[7]},{r[8]}" for r in filas)


def literal_del_notebook(nombre: str):
    nb = json.loads(NOTEBOOK.read_text(encoding="utf-8"))
    for celda in nb["cells"]:
        if celda["cell_type"] != "code":
            continue
        for nodo in ast.parse("".join(celda["source"])).body:
            if (isinstance(nodo, ast.Assign) and len(nodo.targets) == 1
                    and isinstance(nodo.targets[0], ast.Name) and nodo.targets[0].id == nombre):
                return ast.literal_eval(nodo.value)
    return None


class NotebookC05DataTest(unittest.TestCase):
    def test_sha256_literal_coincide_con_dataset(self):
        datos = json.loads(DATASET.read_text(encoding="utf-8"))
        esperado = hashlib.sha256(serializar(datos["ml"]["clientes"]).encode("utf-8")).hexdigest()
        self.assertEqual(literal_del_notebook("SHA256_CANONICO"), esperado)

    def test_semilla_literal(self):
        datos = json.loads(DATASET.read_text(encoding="utf-8"))
        self.assertEqual(literal_del_notebook("SEMILLA"), 20270118)
        self.assertEqual(len(datos["ml"]["clientes"]), 1000)

    def test_eventos_literales_coinciden_con_dataset(self):
        datos = json.loads(DATASET.read_text(encoding="utf-8"))
        self.assertEqual(literal_del_notebook("EVENTOS"), datos["anomalias"]["eventos"])

    def test_lista_e3_coincide_con_dataset(self):
        datos = json.loads(DATASET.read_text(encoding="utf-8"))
        self.assertEqual(literal_del_notebook("E3_IDS"), datos["ml"]["experimentos"]["E3"]["cambios"]["abandono_a_0"])


if __name__ == "__main__":
    unittest.main()
