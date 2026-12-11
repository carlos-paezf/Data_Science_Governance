"""Ejecuta los notebooks de laboratorio de las clases publicadas sobre sus datos sintéticos.

Requiere pandas y nbconvert; si no están disponibles (por ejemplo, en CI) la prueba se omite
con un aviso explícito en lugar de fallar.
"""
import importlib.util
import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
NOTEBOOKS = sorted(ROOT.glob("clases/*/laboratorios/*.ipynb"))
AVAILABLE = all(importlib.util.find_spec(m) for m in ("pandas", "nbconvert", "nbformat"))


@unittest.skipUnless(AVAILABLE, "pandas/nbconvert no disponibles: notebooks no ejecutados")
class NotebookExecutionTest(unittest.TestCase):
    def test_notebooks_run_without_errors(self):
        self.assertTrue(any("clases" in str(p) and "02" in p.parts for p in NOTEBOOKS), "falta el notebook de la Clase 02")
        for notebook in NOTEBOOKS:
            with self.subTest(notebook=notebook.relative_to(ROOT).as_posix()), tempfile.TemporaryDirectory() as folder:
                copy = Path(folder) / notebook.name
                shutil.copy(notebook, copy)
                subprocess.run([sys.executable, "-m", "jupyter", "nbconvert", "--to", "notebook", "--execute",
                                "--inplace", "--ExecutePreprocessor.timeout=120", str(copy)],
                               check=True, cwd=folder, capture_output=True)
                cells = json.loads(copy.read_text(encoding="utf-8"))["cells"]
                errors = [o for c in cells if c["cell_type"] == "code" for o in c.get("outputs", []) if o.get("output_type") == "error"]
                self.assertEqual(errors, [])


if __name__ == "__main__":
    unittest.main()
