import importlib.util
import json
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "scripts" / "build-guide-pdf.py"

# Fragmentos que deben aparecer en el texto de cada guía publicada (protegen contenido concreto de cada clase).
EXPECTED_TEXT = {
    "01": ["Cómo utilizar esta guía", "Glosario esencial", "λ", "μ", 'perfil = pd.DataFrame({\n    "tipo":'],
    "02": ["ETL y ELT", "Data Owner", "drop_duplicates", "to_numeric"],
    "03": ["Completeness", "Consistency", "ISO/IEC 25012", "PRAGMA foreign_keys", "FOREIGN KEY"],
    "04": ["Joins, cardinalidad y conflictos", "Clustering con K-Means", "indicator=True", "DecisionTreeClassifier", "LEFT JOIN"],
    "05": ["Hashes, cadenas y Blockchain", "Monitoreo y auditoría", "hashlib.sha256", "Isolation Forest", "repaso de las cinco clases"],
}


def published_classes() -> list[str]:
    course = (ROOT / "curso.js").read_text(encoding="utf-8")
    return re.findall(r"\{\s*id:\s*'(\d\d)'[^{}]*?status:\s*'published'", course)


def guide_config(class_id: str) -> dict:
    return json.loads((ROOT / "clases" / class_id / "guia.config.json").read_text(encoding="utf-8"))


def versioned_map(path: Path) -> dict:
    return json.loads(re.search(r"guidePages: (\{.*\}) \}\);", path.read_text(encoding="utf-8"), re.S).group(1))


def markdown_headings(class_id: str) -> list[str]:
    config = guide_config(class_id)
    lines = (ROOT / "clases" / class_id / config["source"]).read_text(encoding="utf-8").splitlines()[config.get("skipLines", 0):]
    headings, fence = [], False
    for line in lines:
        if line.startswith("```"):
            fence = not fence
        elif not fence and re.match(r"^#{1,2}\s", line):
            headings.append(re.sub(r"^#{1,2}\s+", "", line).strip())
    return headings


def code_characters(class_id: str) -> set[str]:
    source = (ROOT / "clases" / class_id / guide_config(class_id)["source"]).read_text(encoding="utf-8")
    return {c for block in re.findall(r"^```[a-z]*\n(.*?)^```", source, re.S | re.M) for c in block if not c.isspace()}


def base_fonts(doc):
    return {str(f["/BaseFont"]).split("+")[-1] for f in doc.pages[2]["/Resources"]["/Font"].values()}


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

    def test_regeneration_is_reproducible_and_incremental(self):
        # Fase 4 · OPT-14: la misma fuente produce los mismos bytes y no se reescribe un PDF sin cambios.
        with tempfile.TemporaryDirectory() as folder:
            folder = Path(folder)
            source = folder / "source.md"
            output = folder / "guide.pdf"
            source.write_text("# Reproducible\n\nTexto estable.\n", encoding="utf-8")
            cmd = [sys.executable, str(SCRIPT), "--source", str(source), "--output", str(output),
                   "--class-id", "99", "--title", "Clase sintética"]
            subprocess.run(cmd, check=True)
            first, mtime = output.read_bytes(), output.stat().st_mtime_ns
            subprocess.run(cmd, check=True)
            self.assertEqual(output.read_bytes(), first)
            self.assertEqual(output.stat().st_mtime_ns, mtime, "un PDF sin cambios no debe reescribirse")
            source.write_text("# Reproducible\n\nTexto modificado.\n", encoding="utf-8")
            subprocess.run(cmd, check=True)
            self.assertNotEqual(output.read_bytes(), first)


    def test_published_guides_regenerate_with_page_map(self):
        """Cada clase publicada regenera su guía desde la configuración, con mapa sección→página coherente."""
        classes = published_classes()
        self.assertGreaterEqual(len(classes), 2)
        for class_id in classes:
            with self.subTest(clase=class_id), tempfile.TemporaryDirectory() as folder:
                folder = Path(folder)
                config = guide_config(class_id)
                aliases = [str(folder / f"alias-{i}.pdf") for i, _ in enumerate(config.get("aliases", []))]
                config.update(source=str(ROOT / "clases" / class_id / config["source"]), output=str(folder / "guia.pdf"),
                              aliases=aliases, pagesOutput=str(folder / "paginas.js"))
                (folder / "guia.config.json").write_text(json.dumps(config), encoding="utf-8")
                subprocess.run([sys.executable, str(SCRIPT), "--config", str(folder / "guia.config.json")], check=True)
                pdf = PdfReader(folder / "guia.pdf")
                text = "\n".join(page.extract_text() for page in pdf.pages)
                self.assertIn(f"Clase {class_id}", pdf.metadata.title)
                self.assertNotIn("\ufffd", text, "glifos sin representar")
                for expected in EXPECTED_TEXT.get(class_id, []):
                    self.assertIn(expected, text)
                self.assertTrue(pdf.outline)
                for alias in aliases:
                    self.assertEqual(Path(alias).read_bytes(), (folder / "guia.pdf").read_bytes())
                mapping = versioned_map(folder / "paginas.js")
                self.assertEqual(list(mapping), markdown_headings(class_id), "el mapa debe contener cada encabezado # y ## en orden")
                for heading, page in mapping.items():
                    self.assertIn(heading.split(" ")[0], pdf.pages[page - 1].extract_text(), f"{heading} en página {page}")
                # Toda sección citada por ampliaciones y conceptos tiene página en el mapa.
                cited = set()
                for name in ("ampliaciones.js", "conocimiento.js"):
                    source = (ROOT / "clases" / class_id / name).read_text(encoding="utf-8")
                    cited |= set(re.findall(r"section:\s*'([^']+)'", source))
                    cited |= set(re.findall(r"guideSection:\s*'([^']+)'", source))
                self.assertEqual(sorted(s for s in cited if s not in mapping), [], "secciones citadas sin página en la guía")
                published = PdfReader(ROOT / "clases" / class_id / "guia-repaso.pdf")
                if base_fonts(published) == base_fonts(pdf):
                    self.assertEqual([p.extract_text() for p in published.pages], [p.extract_text() for p in pdf.pages],
                                     f"regenera el PDF publicado: python scripts/build-guide-pdf.py --config clases/{class_id}/guia.config.json")
                else:
                    print(f"Aviso: clase {class_id} con fuentes distintas {base_fonts(published)} / {base_fonts(pdf)}; "
                          "la paginación puede variar y no se compara el texto con el PDF publicado.")

    def test_versioned_page_map_matches_published_pdf(self):
        """Independiente de las fuentes del entorno: el mapa versionado describe el PDF versionado."""
        for class_id in published_classes():
            with self.subTest(clase=class_id):
                config = guide_config(class_id)
                folder = ROOT / "clases" / class_id
                pdf = PdfReader(folder / config["output"])
                mapping = versioned_map(folder / config["pagesOutput"])
                self.assertEqual(list(mapping), markdown_headings(class_id), "regenera guia-paginas.js con el PDF")
                pages = [page.extract_text() for page in pdf.pages]
                for heading, page in mapping.items():
                    self.assertLessEqual(page, len(pages), f"{heading}: página {page} fuera del PDF")
                    words = heading.split()
                    self.assertIn(" ".join(words[:2]) if len(words) > 1 else words[0], " ".join(pages[page - 1].split()),
                                  f"{heading} no está en la página {page} del PDF publicado")
                for alias in config.get("aliases", []):
                    self.assertEqual((folder / alias).read_bytes(), (folder / config["output"]).read_bytes(), f"alias {alias} desactualizado")

    def test_code_block_characters_are_covered_by_code_font(self):
        """Los caracteres de los bloques de código existen en la fuente monoespaciada que usará el generador."""
        spec = importlib.util.spec_from_file_location("guide", SCRIPT)
        guide = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(guide)
        font = guide.code_font()
        widths = getattr(getattr(font, "face", None), "charWidths", None)
        covered = (lambda c: ord(c) in widths) if widths is not None else (lambda c: c.encode("cp1252", "strict") is not None)
        for class_id in published_classes():
            with self.subTest(clase=class_id):
                missing = []
                for c in sorted(code_characters(class_id)):
                    try:
                        if not covered(c):
                            missing.append(f"U+{ord(c):04X}")
                    except UnicodeEncodeError:
                        missing.append(f"U+{ord(c):04X}")
                self.assertEqual(missing, [], f"caracteres de código sin glifo en {font.fontName}")
                pdf_text = "".join(p.extract_text() for p in PdfReader(ROOT / "clases" / class_id / "guia-repaso.pdf").pages)
                self.assertEqual(sorted(c for c in code_characters(class_id) if c not in pdf_text), [],
                                 "caracteres de código ausentes del PDF publicado")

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
