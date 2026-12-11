"""Ejecuta los notebooks de laboratorio declarados por las clases publicadas sobre sus datos sintéticos.

- Las clases publicadas se leen de `curso.js`; cada una debe declarar `lab.href` en su `config.js`
  y ese notebook debe existir y ejecutarse sin errores (incluidas sus celdas de verificación con assert).
- Cada notebook se ejecuta dos veces: con la configuración por defecto de pandas y con
  `future.infer_string` (cadenas con el comportamiento de pandas 3), para detectar dependencias de
  `object` frente a `str` o de `None` frente a `NaN`.
- Sin pandas/nbconvert/nbformat/ipykernel la prueba se omite con aviso; con REQUIRE_NOTEBOOKS=1
  (CI) la ausencia de dependencias es un fallo, nunca una aprobación.
"""
import importlib.util
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEPENDENCIES = ("pandas", "nbconvert", "nbformat", "ipykernel")
MISSING = [m for m in DEPENDENCIES if importlib.util.find_spec(m) is None]
REQUIRED = os.environ.get("REQUIRE_NOTEBOOKS") == "1"
FUTURE_CELL = {"cell_type": "code", "metadata": {}, "execution_count": None, "outputs": [],
               "source": ["import pandas as pd\n", "pd.set_option('future.infer_string', True)  # cadenas como en pandas 3\n"]}


def published_classes() -> list[str]:
    course = (ROOT / "curso.js").read_text(encoding="utf-8")
    return re.findall(r"\{\s*id:\s*'(\d\d)'[^{}]*?status:\s*'published'", course)


def declared_lab(class_id: str) -> str | None:
    config = (ROOT / "clases" / class_id / "config.js").read_text(encoding="utf-8")
    match = re.search(r"lab:\s*\{\s*href:\s*'([^']+)'", config)
    return match.group(1) if match else None


def execute(notebook: Path, folder: Path, future_strings: bool) -> list:
    copy = folder / ("future" if future_strings else "default") / notebook.name
    copy.parent.mkdir(parents=True, exist_ok=True)
    if future_strings:
        data = json.loads(notebook.read_text(encoding="utf-8"))
        data["cells"].insert(0, FUTURE_CELL)
        copy.write_text(json.dumps(data), encoding="utf-8")
    else:
        shutil.copy(notebook, copy)
    result = subprocess.run([sys.executable, "-m", "jupyter", "nbconvert", "--to", "notebook", "--execute", "--inplace",
                             "--ExecutePreprocessor.timeout=180", str(copy)], cwd=copy.parent, capture_output=True, text=True)
    if result.returncode != 0:
        mode = "cadenas de pandas 3" if future_strings else "configuración por defecto"
        raise AssertionError(f"{notebook.name} no se ejecutó ({mode}):\n{result.stderr[-2500:]}")
    cells = json.loads(copy.read_text(encoding="utf-8"))["cells"]
    return [o for c in cells if c["cell_type"] == "code" for o in c.get("outputs", []) if o.get("output_type") == "error"]


class NotebookDeclarationTest(unittest.TestCase):
    """No necesita pandas: toda clase publicada declara un notebook existente y válido."""

    def test_published_classes_declare_existing_notebooks(self):
        classes = published_classes()
        self.assertGreaterEqual(len(classes), 2, "curso.js debe tener clases publicadas")
        declared = set()
        for class_id in classes:
            with self.subTest(clase=class_id):
                href = declared_lab(class_id)
                self.assertIsNotNone(href, f"la clase {class_id} no declara lab.href en config.js")
                path = ROOT / "clases" / class_id / href
                self.assertTrue(path.is_file(), f"no existe {path.relative_to(ROOT)}")
                data = json.loads(path.read_text(encoding="utf-8"))
                self.assertEqual(data.get("nbformat"), 4)
                self.assertTrue(any(c["cell_type"] == "code" for c in data["cells"]))
                declared.add(path.resolve())
        for notebook in ROOT.glob("clases/*/laboratorios/*.ipynb"):
            if notebook.parts[-3] in classes:
                self.assertIn(notebook.resolve(), declared, f"{notebook.relative_to(ROOT)} no está declarado en config.js")


class NotebookExecutionTest(unittest.TestCase):
    def setUp(self):
        if MISSING:
            message = "faltan dependencias para ejecutar notebooks: " + ", ".join(MISSING)
            if REQUIRED:
                self.fail(message + " (REQUIRE_NOTEBOOKS=1)")
            self.skipTest(message)

    def test_declared_notebooks_run_without_errors(self):
        notebooks = [ROOT / "clases" / c / declared_lab(c) for c in published_classes() if declared_lab(c)]
        self.assertTrue(notebooks, "no hay notebooks declarados")
        for notebook in notebooks:
            for future_strings in (False, True):
                with self.subTest(notebook=notebook.relative_to(ROOT).as_posix(), cadenas_pandas3=future_strings), \
                        tempfile.TemporaryDirectory() as folder:
                    self.assertEqual(execute(notebook, Path(folder), future_strings), [])


if __name__ == "__main__":
    unittest.main()
