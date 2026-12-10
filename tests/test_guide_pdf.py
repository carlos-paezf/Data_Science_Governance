import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "scripts" / "build-guide-pdf.py"


class GuidePdfTest(unittest.TestCase):
    def test_custom_guide_preserves_first_line_and_metadata(self):
        with tempfile.TemporaryDirectory() as folder:
            folder = Path(folder)
            source = folder / "source.md"
            output = folder / "out" / "guide.pdf"
            alias = folder / "alias" / "guide.pdf"
            source.write_text("# Primer contenido\n\nUn ejemplo de prueba con λ y μ.\n\n"
                              "```python\nif True:\n    print('sangría')\n```\n", encoding="utf-8")
            subprocess.run([sys.executable, str(SCRIPT), "--source", str(source), "--output", str(output),
                            "--legacy-output", str(alias), "--class-id", "99", "--title", "Clase sintética",
                            "--author", "Autor de prueba", "--footer", "PIE DE PRUEBA"], check=True)
            pdf = PdfReader(output)
            text = "\n".join(page.extract_text() for page in pdf.pages)
            self.assertIn("Primer contenido", text)
            self.assertIn("Clase 99", text)
            self.assertIn("PIE DE PRUEBA", text)
            self.assertIn("λ y μ", text)
            self.assertIn("if True:\n    print('sangría')", text)
            self.assertEqual(pdf.metadata.author, "Autor de prueba")
            self.assertIn("Clase 99", pdf.metadata.title)
            self.assertEqual(output.read_bytes(), alias.read_bytes())

    def test_class_one_content_and_outline(self):
        with tempfile.TemporaryDirectory() as folder:
            output = Path(folder) / "class01.pdf"
            subprocess.run([sys.executable, str(SCRIPT), "--source", str(ROOT / "clases/01/guia-repaso.md"),
                            "--output", str(output), "--skip-lines", "4"], check=True)
            pdf = PdfReader(output)
            text = "\n".join(page.extract_text() for page in pdf.pages)
            self.assertIn("Cómo utilizar esta guía", text)
            self.assertIn("Glosario esencial", text)
            self.assertIn("λ", text)
            self.assertIn("μ", text)
            self.assertIn('perfil = pd.DataFrame({\n    "tipo":', text)
            self.assertTrue(pdf.outline)


if __name__ == "__main__":
    unittest.main()
