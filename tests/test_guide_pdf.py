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

    def test_class_one_from_config_with_page_map(self):
        import json, re
        with tempfile.TemporaryDirectory() as folder:
            folder = Path(folder)
            config = json.loads((ROOT / "clases/01/guia.config.json").read_text(encoding="utf-8"))
            config.update(source=str(ROOT / "clases/01" / config["source"]), output=str(folder / "class01.pdf"),
                          aliases=[str(folder / "guion.pdf")], pagesOutput=str(folder / "paginas.js"))
            cfg = folder / "guia.config.json"
            cfg.write_text(json.dumps(config), encoding="utf-8")
            subprocess.run([sys.executable, str(SCRIPT), "--config", str(cfg)], check=True)
            pdf = PdfReader(folder / "class01.pdf")
            text = "\n".join(page.extract_text() for page in pdf.pages)
            for expected in ["Cómo utilizar esta guía", "Glosario esencial", "λ", "μ", 'perfil = pd.DataFrame({\n    "tipo":']:
                self.assertIn(expected, text)
            self.assertIn("Clase 01", pdf.metadata.title)
            self.assertTrue(pdf.outline)
            self.assertEqual((folder / "class01.pdf").read_bytes(), (folder / "guion.pdf").read_bytes())
            # El mapa sección→página generado coincide con el contenido real de cada página.
            mapping = json.loads(re.search(r"guidePages: (\{.*\}) \}\);", (folder / "paginas.js").read_text(encoding="utf-8"), re.S).group(1))
            self.assertGreaterEqual(len(mapping), 30)
            for heading, page in mapping.items():
                prefix = heading.split(" ")[0]
                self.assertIn(prefix, pdf.pages[page - 1].extract_text(), f"{heading} en página {page}")
            # El PDF publicado coincide con la fuente actual (misma cantidad de páginas y texto).
            published = PdfReader(ROOT / "clases/01/guia-repaso.pdf")
            base_fonts = lambda doc: {str(f["/BaseFont"]).split("+")[-1] for f in doc.pages[2]["/Resources"]["/Font"].values()}
            if base_fonts(published) != base_fonts(pdf):
                # Otro sistema con otras fuentes: la paginación puede variar legítimamente.
                print(f"Aviso: fuentes distintas {base_fonts(published)} / {base_fonts(pdf)}; se omite la comparación byte a byte del texto.")
                return
            self.assertEqual(len(published.pages), len(pdf.pages))
            self.assertEqual([p.extract_text() for p in published.pages], [p.extract_text() for p in pdf.pages],
                             "regenera el PDF publicado: python scripts/build-guide-pdf.py")

    def test_class_two_from_config_with_page_map(self):
        import json, re
        with tempfile.TemporaryDirectory() as folder:
            folder = Path(folder)
            config = json.loads((ROOT / "clases/02/guia.config.json").read_text(encoding="utf-8"))
            config.update(source=str(ROOT / "clases/02" / config["source"]), output=str(folder / "class02.pdf"),
                          aliases=[], pagesOutput=str(folder / "paginas.js"))
            cfg = folder / "guia.config.json"
            cfg.write_text(json.dumps(config), encoding="utf-8")
            subprocess.run([sys.executable, str(SCRIPT), "--config", str(cfg)], check=True)
            pdf = PdfReader(folder / "class02.pdf")
            text = "\n".join(page.extract_text() for page in pdf.pages)
            self.assertIn("Clase 02", pdf.metadata.title)
            self.assertNotIn("�", text, "glifos sin representar")
            for expected in ["ETL y ELT", "Data Owner", "drop_duplicates", "to_numeric"]:
                self.assertIn(expected, text)
            mapping = json.loads(re.search(r"guidePages: (\{.*\}) \}\);", (folder / "paginas.js").read_text(encoding="utf-8"), re.S).group(1))
            for heading, page in mapping.items():
                self.assertIn(heading.split(" ")[0], pdf.pages[page - 1].extract_text(), f"{heading} en página {page}")
            # Toda sección citada por ampliaciones y conceptos tiene página en el mapa.
            cited = set()
            for name in ("ampliaciones.js", "conocimiento.js"):
                source = (ROOT / "clases/02" / name).read_text(encoding="utf-8")
                cited |= set(re.findall(r"section:\s*'([^']+)'", source))
                cited |= set(re.findall(r"'(\d\d(?:–\d\d)?\. [^\d'][^']*|Contingencia: [^']*)'", source))
            missing = sorted(s for s in cited if s not in mapping)
            self.assertEqual(missing, [], "secciones citadas sin página en la guía")
            published = PdfReader(ROOT / "clases/02/guia-repaso.pdf")
            base_fonts = lambda doc: {str(f["/BaseFont"]).split("+")[-1] for f in doc.pages[2]["/Resources"]["/Font"].values()}
            if base_fonts(published) == base_fonts(pdf):
                self.assertEqual([p.extract_text() for p in published.pages], [p.extract_text() for p in pdf.pages],
                                 "regenera el PDF publicado: python scripts/build-guide-pdf.py --config clases/02/guia.config.json")

    def test_second_synthetic_config_and_portable_fonts(self):
        import json, os, reportlab
        with tempfile.TemporaryDirectory() as folder:
            folder = Path(folder)
            (folder / "guia.md").write_text("# Guía sintética\n\n## 1. Sección única\n\nTexto **sintético**.\n", encoding="utf-8")
            (folder / "guia.config.json").write_text(json.dumps({
                "id": "88", "title": "Clase sintética dos", "author": "Equipo de prueba", "source": "guia.md",
                "output": "salida/guia.pdf", "aliases": ["a/uno.pdf", "b/dos.pdf"], "pagesOutput": "paginas.js",
                "footer": "PIE SINTÉTICO"}), encoding="utf-8")
            # Fuerza las fuentes incluidas con ReportLab mediante variables de entorno portables.
            fonts = Path(reportlab.__file__).parent / "fonts"
            env = {**os.environ, "GUIDE_FONT_REGULAR": str(fonts / "Vera.ttf"), "GUIDE_FONT_BOLD": str(fonts / "VeraBd.ttf")}
            subprocess.run([sys.executable, str(SCRIPT), "--config", str(folder / "guia.config.json")], check=True, env=env)
            pdf = PdfReader(folder / "salida/guia.pdf")
            text = "\n".join(page.extract_text() for page in pdf.pages)
            self.assertIn("Clase 88", pdf.metadata.title)
            self.assertEqual(pdf.metadata.author, "Equipo de prueba")
            self.assertIn("PIE SINTÉTICO", text)
            self.assertIn("1. Sección única", text)
            for alias in ["a/uno.pdf", "b/dos.pdf"]:
                self.assertEqual((folder / alias).read_bytes(), (folder / "salida/guia.pdf").read_bytes())
            self.assertIn('"1. Sección única"', (folder / "paginas.js").read_text(encoding="utf-8"))
            self.assertIn('define("88"', (folder / "paginas.js").read_text(encoding="utf-8"))

    def test_missing_glyphs_fail_clearly(self):
        import reportlab
        with tempfile.TemporaryDirectory() as folder:
            folder = Path(folder)
            (folder / "g.md").write_text("# Prueba\n\nCarácter fuera de cobertura: \u4e2d\n", encoding="utf-8")
            fonts = Path(reportlab.__file__).parent / "fonts"
            result = subprocess.run([sys.executable, str(SCRIPT), "--source", str(folder / "g.md"), "--output", str(folder / "g.pdf"),
                                     "--class-id", "77", "--title", "T", "--font", str(fonts / "Vera.ttf"), "--font-bold", str(fonts / "VeraBd.ttf")],
                                    capture_output=True, text=True)
            self.assertNotEqual(result.returncode, 0)
            self.assertIn("U+4E2D", result.stderr)
            self.assertFalse((folder / "g.pdf").exists())


if __name__ == "__main__":
    unittest.main()
