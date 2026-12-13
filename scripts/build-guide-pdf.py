"""Genera la Guía de repaso y apoyo de cualquier clase desde su única fuente Markdown.

Uso:
    python scripts/build-guide-pdf.py                      # todas las clases con clases/*/guia.config.json
    python scripts/build-guide-pdf.py --config ruta.json   # una configuración concreta
    python scripts/build-guide-pdf.py --source x.md --output y.pdf --class-id 99 --title "..."

Fuentes: --font/--font-bold, campo "fonts" de la configuración, variables GUIDE_FONT_REGULAR y
GUIDE_FONT_BOLD, fuentes del sistema (Windows, Linux, macOS) y, como último recurso, DejaVu/Vera
incluidas con ReportLab. Se elige el primer par que cubra todos los glifos del documento.
"""
from __future__ import annotations

import argparse
import html
import io
import json
import os
import re
from pathlib import Path

from reportlab import rl_config
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import BaseDocTemplate, Frame, KeepTogether, PageBreak, Paragraph, Spacer, Table, TableStyle, XPreformatted
from reportlab.platypus.tableofcontents import TableOfContents

# Fase 4 · OPT-14: salida reproducible (sin fecha de creación ni /ID aleatorio) para que regenerar sin
# cambios en la fuente no reescriba los PDF publicados ni sus alias.
rl_config.invariant = 1

ROOT = Path(__file__).resolve().parents[1]
ACCENT = colors.HexColor("#1f7185")
INK = colors.HexColor("#172d42")
MUTED = colors.HexColor("#5f7488")


# Bloques de código con el mismo aspecto que el editor de las presentaciones
# (shared/presentation/deck.css y shared/code-editor/code-editor.js).
CODE_BG = colors.HexColor("#0d1117")
CODE_HEAD_BG = colors.HexColor("#161b22")
CODE_BORDER = colors.HexColor("#30363d")
CODE_LABEL = colors.HexColor("#9da7b3")
CODE_TEXT = colors.HexColor("#d9e1e9")
SYNTAX = {"keyword": "#ff7b96", "string": "#a5d6ff", "key": "#79c0ff", "number": "#79c0ff",
          "function": "#d2a8ff", "variable": "#ffa657", "comment": "#8b949e", "punct": "#c9d1d9"}
KEYWORDS = {
    "sql": re.compile(r"^(SELECT|FROM|WHERE|JOIN|LEFT|INNER|ON|AS|GROUP|BY|ORDER|HAVING|AND|OR|NOT|LIMIT|INSERT|INTO|VALUES|UPDATE|SET|DELETE|NULL|DISTINCT|CASE|WHEN|THEN|ELSE|END|WITH|DESC|ASC|IS|IN|BETWEEN)$", re.I),
    "python": re.compile(r"^(import|as|from|def|return|if|elif|else|for|while|in|None|True|False|and|or|not|with|try|except|raise|lambda|class|is)$"),
    "http": re.compile(r"^(GET|POST|PUT|DELETE|PATCH|HTTP|Authorization|Accept|Host)$"),
    "json": re.compile(r"^(true|false|null)$"),
    "bash": re.compile(r"^(curl|python|pip|cd|ls|export|echo)$"),
}
TOKENS = re.compile(r"(\"(?:\\.|[^\"\\])*\"|'(?:\\.|[^'\\])*')|(#[^\n]*|--[^\n]*)|\b(\d+(?:\.\d+)?)\b|\b([A-Za-z_][A-Za-z_0-9]*)\b|([^\w\s])")
CODE_LABELS = {"text": "TEXTO"}


def code_markup(text: str) -> str:
    """Escapa para XPreformatted, que conserva los espacios reales (el código sigue siendo copiable)."""
    return html.escape(text, quote=False)


def highlight(code: str, language: str) -> str:
    """Equivalente de AcademicCode.highlight: misma tokenización y mismas clases de color."""
    out, last = [], 0
    keywords = KEYWORDS.get(language)
    for match in TOKENS.finditer(code):
        out.append(code_markup(code[last:match.start()]))
        word, after, kind = match.group(0), code[match.end():], ""
        if match.group(1):
            kind = "key" if language == "json" and re.match(r"^\s*:", after) else "string"
        elif match.group(2):
            kind = "comment"
        elif match.group(3):
            kind = "number"
        elif match.group(4):
            if keywords and keywords.match(word):
                kind = "keyword"
            elif re.match(r"^\s*\(", after):
                kind = "function"
            elif re.match(r"^(pd|df|np)$", word):
                kind = "variable"
        elif match.group(5):
            kind = "punct"
        out.append(f'<font color="{SYNTAX[kind]}">{code_markup(word)}</font>' if kind else code_markup(word))
        last = match.end()
    out.append(code_markup(code[last:]))
    return "".join(out)


def code_block(lines: list[str], language: str, st: dict, width: float) -> Table:
    """Caja de editor oscura: cabecera con el lenguaje y resaltado en color, una fila por línea.

    Sin numeración de líneas: en un PDF los números se mezclarían con el código al copiarlo.
    """
    label = CODE_LABELS.get(language, (language or "código").upper())
    rows = [[Paragraph(html.escape(label), st["code_label"])]]
    rows += [[XPreformatted(highlight(line, language), st["code"]) if line.strip() else Spacer(1, st["code"].leading)] for line in lines]
    table = Table(rows, colWidths=[width], repeatRows=1)
    last = len(rows) - 1
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), CODE_HEAD_BG),
        ("BACKGROUND", (0, 1), (-1, -1), CODE_BG),
        ("BOX", (0, 0), (-1, -1), 0.6, CODE_BORDER),
        ("LINEBELOW", (0, 0), (-1, 0), 0.6, CODE_BORDER),
        ("LEFTPADDING", (0, 0), (-1, -1), 10), ("RIGHTPADDING", (0, 0), (-1, -1), 10),
        ("TOPPADDING", (0, 0), (-1, 0), 5), ("BOTTOMPADDING", (0, 0), (-1, 0), 5),
        ("TOPPADDING", (0, 1), (-1, -1), 0.4), ("BOTTOMPADDING", (0, 1), (-1, -1), 0.4),
        ("TOPPADDING", (0, 1), (-1, 1), 7), ("BOTTOMPADDING", (0, last), (-1, last), 7),
    ]))
    table.spaceBefore, table.spaceAfter = 5, 8
    return table


def code_font():
    """Fuente monoespaciada de los bloques: Consolas como en las presentaciones, con alternativas."""
    windir = Path(os.environ.get("WINDIR", "C:/Windows")) / "Fonts"
    for path in (windir / "consola.ttf", Path("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"),
                 Path("/usr/share/fonts/TTF/DejaVuSansMono.ttf"), Path("/usr/share/fonts/dejavu/DejaVuSansMono.ttf"),
                 Path("/usr/share/fonts/truetype/liberation2/LiberationMono-Regular.ttf"),
                 Path("/usr/share/fonts/truetype/liberation/LiberationMono-Regular.ttf"), Path("/Library/Fonts/Menlo.ttc")):
        if path.is_file() and path.suffix == ".ttf":
            return TTFont("GuideCode", str(path))
    return pdfmetrics.Font("GuideCode", "Courier", "WinAnsiEncoding")


def inline(value: str) -> str:
    value = html.escape(value.strip())
    value = re.sub(r"`([^`]+)`", r'<font face="GuideMono">\1</font>', value)
    value = re.sub(r"\*\*([^*]+)\*\*", r"<b>\1</b>", value)
    value = re.sub(r"\*([^*]+)\*", r"<i>\1</i>", value)
    return value.replace("—", "-")


class GuideDoc(BaseDocTemplate):
    def afterFlowable(self, flowable):
        if isinstance(flowable, Paragraph) and flowable.style.name in {"GuideH1", "GuideH2"}:
            level = 0
            text = flowable.getPlainText()
            if getattr(flowable, "skip_toc", False):
                return
            key = f"heading-{self.seq.nextf('heading')}"
            raw = getattr(flowable, "raw_heading", None)
            if raw is not None:
                self.heading_pages[raw] = self.page
            self.canv.bookmarkPage(key)
            self.canv.addOutlineEntry(text, key, level=level, closed=False)
            self.notify("TOCEntry", (level, text, self.page, key))


def page(canvas, doc):
    canvas.saveState()
    canvas.setTitle(doc.guide_title)
    canvas.setAuthor(doc.guide_author)
    canvas.setFillColor(MUTED)
    canvas.setFont("Guide", 9)
    canvas.drawString(2 * cm, 1.35 * cm, doc.guide_footer)
    canvas.drawRightString(A4[0] - 2 * cm, 1.35 * cm, f"{doc.page}")
    canvas.restoreState()


def styles():
    base = getSampleStyleSheet()
    return {
        "body": ParagraphStyle("GuideBody", parent=base["BodyText"], fontName="Guide", fontSize=10.3, leading=15.5, textColor=INK, spaceAfter=7),
        "h1": ParagraphStyle("GuideH1", parent=base["Heading1"], fontName="GuideBold", fontSize=25, leading=30, textColor=INK, spaceBefore=10, spaceAfter=12, keepWithNext=True),
        "h2": ParagraphStyle("GuideH2", parent=base["Heading2"], fontName="GuideBold", fontSize=16, leading=21, textColor=colors.HexColor("#17435a"), spaceBefore=16, spaceAfter=8, keepWithNext=True),
        "h3": ParagraphStyle("GuideH3", parent=base["Heading3"], fontName="GuideBold", fontSize=11.4, leading=15, textColor=ACCENT, spaceBefore=11, spaceAfter=5, keepWithNext=True),
        "code": ParagraphStyle("GuideCodeLine", parent=base["Code"], fontName="GuideCode", fontSize=8.2, leading=10.8, textColor=CODE_TEXT, leftIndent=0, firstLineIndent=0),
        "code_label": ParagraphStyle("GuideCodeLabel", parent=base["BodyText"], fontName="GuideCode", fontSize=7.4, leading=9, textColor=CODE_LABEL),
        "toc": ParagraphStyle("GuideToc", parent=base["BodyText"], fontName="Guide", fontSize=10, leading=14, leftIndent=8),
    }


def table_from(lines, st):
    rows = []
    for line in lines:
        cells = [cell.strip() for cell in line.strip().strip("|").split("|")]
        if all(re.fullmatch(r":?-{3,}:?", cell) for cell in cells):
            continue
        style = ParagraphStyle("TableHead", parent=st["body"], textColor=colors.white, fontName="GuideBold") if not rows else st["body"]
        rows.append([Paragraph(inline(cell), style) for cell in cells])
    equal = 15.5 * cm / len(rows[0])
    # Preserve long header tokens by borrowing only the space other columns can spare.
    minimums = [max(40, max((pdfmetrics.stringWidth(word, cell.style.fontName, cell.style.fontSize)
                             for word in cell.getPlainText().split()), default=0) + 12)
                for cell in rows[0]]
    deficits = [max(0, value - equal) for value in minimums]
    spare = [max(0, equal - value) for value in minimums]
    transfer = min(sum(deficits), sum(spare))
    widths = [equal + (transfer * deficit / sum(deficits) if sum(deficits) else 0)
              - (transfer * available / sum(spare) if sum(spare) else 0)
              for deficit, available in zip(deficits, spare)]
    table = Table(rows, colWidths=widths, repeatRows=1, hAlign="LEFT")
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1a455b")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "GuideBold"),
        ("GRID", (0, 0), (-1, -1), 0.25, colors.HexColor("#c9d7df")),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("BACKGROUND", (0, 1), (-1, -1), colors.HexColor("#f1f5f7")),
        ("LEFTPADDING", (0, 0), (-1, -1), 6), ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 5), ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))
    return table


def flow_from(parts, st):
    cells = [Paragraph(inline(part), ParagraphStyle("Flow", parent=st["body"], alignment=TA_LEFT, textColor=INK)) for part in parts]
    table = Table([cells], colWidths=[15.5 * cm / len(cells)] * len(cells), hAlign="LEFT")
    table.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#e9f4f6")), ("BOX", (0, 0), (-1, -1), 0.5, ACCENT), ("VALIGN", (0, 0), (-1, -1), "MIDDLE"), ("LEFTPADDING", (0, 0), (-1, -1), 7), ("RIGHTPADDING", (0, 0), (-1, -1), 7), ("TOPPADDING", (0, 0), (-1, -1), 7), ("BOTTOMPADDING", (0, 0), (-1, -1), 7)]))
    return KeepTogether([table, Spacer(1, 8)])


def font_candidates():
    """Pares (regular, negrita) en orden de preferencia, sin rutas fijas de un único sistema."""
    windir = Path(os.environ.get("WINDIR", "C:/Windows")) / "Fonts"
    pairs = []
    env = (os.environ.get("GUIDE_FONT_REGULAR"), os.environ.get("GUIDE_FONT_BOLD"))
    if all(env):
        pairs.append((Path(env[0]), Path(env[1])))
    pairs += [
        (windir / "arial.ttf", windir / "arialbd.ttf"),
        (windir / "segoeui.ttf", windir / "segoeuib.ttf"),
        (Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"), Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")),
        (Path("/usr/share/fonts/TTF/DejaVuSans.ttf"), Path("/usr/share/fonts/TTF/DejaVuSans-Bold.ttf")),
        (Path("/usr/share/fonts/dejavu/DejaVuSans.ttf"), Path("/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf")),
        (Path("/usr/share/fonts/truetype/liberation2/LiberationSans-Regular.ttf"), Path("/usr/share/fonts/truetype/liberation2/LiberationSans-Bold.ttf")),
        (Path("/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"), Path("/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf")),
        (Path("/Library/Fonts/Arial.ttf"), Path("/Library/Fonts/Arial Bold.ttf")),
        (Path("/System/Library/Fonts/Supplemental/Arial.ttf"), Path("/System/Library/Fonts/Supplemental/Arial Bold.ttf")),
    ]
    bundled = Path(__import__("reportlab").__file__).parent / "fonts"
    pairs.append((bundled / "Vera.ttf", bundled / "VeraBd.ttf"))
    return pairs


def resolve_fonts(required: set[int], font=None, font_bold=None):
    """Devuelve el primer par de fuentes disponible que cubre todos los glifos requeridos."""
    if bool(font) != bool(font_bold):
        raise ValueError("Se requieren tanto --font como --font-bold.")
    candidates = [(Path(font), Path(font_bold))] if font else font_candidates()
    rejected = []
    for regular, bold in candidates:
        if not (regular.is_file() and bold.is_file()):
            continue
        normal_face, bold_face = TTFont("Guide", str(regular)), TTFont("GuideBold", str(bold))
        missing = sorted(c for c in required if c not in normal_face.face.charWidths or c not in bold_face.face.charWidths)
        if not missing:
            return normal_face, bold_face
        rejected.append(f"{regular.name}: faltan " + ", ".join(f"U+{c:04X}" for c in missing[:8]))
    detail = "; ".join(rejected) or "ningún par de fuentes encontrado"
    raise FileNotFoundError(f"No hay fuentes que cubran el documento ({detail}). Indique --font y --font-bold o GUIDE_FONT_REGULAR/GUIDE_FONT_BOLD.")


def write_if_changed(path: Path, data: bytes) -> bool:
    """Escribe solo si el contenido cambia (generación incremental: no toca archivos ni sus fechas)."""
    if path.exists() and path.read_bytes() == data:
        return False
    path.write_bytes(data)
    return True


def build(source: Path, output: Path, legacy=None, *, class_id: str, title: str,
          author="Data Science Governance", guide_name="Guía de repaso y apoyo", footer=None,
          subtitle="Material público para aprendizaje autónomo", skip_lines=0, font=None, font_bold=None,
          pages_output: Path | None = None):
    aliases = [Path(a) for a in (legacy if isinstance(legacy, (list, tuple)) else [legacy] if legacy else [])]
    text = source.read_text(encoding="utf-8")
    required = {ord(c) for c in text + title + guide_name + author + (footer or "") + subtitle if not c.isspace()}
    normal, bold = resolve_fonts(required, font, font_bold)
    pdfmetrics.registerFont(normal)
    pdfmetrics.registerFont(bold)
    pdfmetrics.registerFont(pdfmetrics.Font("GuideMono", "Courier", "WinAnsiEncoding"))
    pdfmetrics.registerFont(code_font())
    pdfmetrics.registerFontFamily("GuideCode", normal="GuideCode", bold="GuideCode", italic="GuideCode", boldItalic="GuideCode")
    pdfmetrics.registerFontFamily("GuideMono", normal="GuideMono", bold="GuideMono", italic="GuideMono", boldItalic="GuideMono")
    pdfmetrics.registerFontFamily("Guide", normal="Guide", bold="GuideBold", italic="Guide", boldItalic="GuideBold")
    st = styles()
    buffer = io.BytesIO()
    doc = GuideDoc(buffer, pagesize=A4, leftMargin=2 * cm, rightMargin=2 * cm, topMargin=2.1 * cm, bottomMargin=2.1 * cm)
    doc.heading_pages = {}
    doc.guide_title = f"{guide_name} | Clase {class_id}"
    doc.guide_author = author
    doc.guide_footer = footer or f"{author.upper()} / CLASE {class_id}"
    frame = Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id="body")
    doc.addPageTemplates([__import__("reportlab.platypus", fromlist=["PageTemplate"]).PageTemplate(id="Guide", frames=[frame], onPage=page)])
    lines = text.splitlines()[skip_lines:]
    cover_heading = Paragraph(inline(guide_name), st["h1"])
    cover_heading.skip_toc = True
    index_heading = Paragraph("Índice", st["h1"])
    index_heading.skip_toc = True
    story = [Spacer(1, 3.4 * cm), cover_heading, Paragraph(inline(f"Clase {class_id} - {title}"), ParagraphStyle("Cover", parent=st["h2"], fontSize=19, textColor=ACCENT)), Spacer(1, 1.2 * cm), Paragraph(inline(subtitle), st["body"]), PageBreak(), index_heading]
    toc = TableOfContents(); toc.levelStyles = [ParagraphStyle("TOC0", parent=st["toc"], fontName="GuideBold", spaceBefore=5), ParagraphStyle("TOC1", parent=st["toc"], leftIndent=14, spaceBefore=2)]
    story.extend([toc, PageBreak()])
    paragraph, table, code = [], [], []
    code_language = ""
    def flush_paragraph():
        if paragraph:
            story.append(Paragraph(inline(" ".join(paragraph)), st["body"])); paragraph.clear()
    def flush_table():
        if table:
            story.extend([table_from(table, st), Spacer(1, 8)]); table.clear()
    def flush_code():
        if code:
            story.append(code_block(list(code), code_language, st, frame.width - frame.leftPadding - frame.rightPadding)); code.clear()
    in_code = False
    for line in lines:
        if line.startswith("```"):
            flush_paragraph(); flush_table(); in_code = not in_code
            if in_code:
                code_language = line[3:].strip().lower()
            else:
                flush_code()
            continue
        if in_code: code.append(line); continue
        if line == "===": flush_paragraph(); flush_table(); continue
        if line.startswith("|"): flush_paragraph(); table.append(line); continue
        flush_table()
        match = re.match(r"^(#{1,3})\s+(.*)", line)
        if match:
            flush_paragraph(); heading = Paragraph(inline(match.group(2)), st[{1:"h1",2:"h2",3:"h3"}[len(match.group(1))]])
            heading.raw_heading = match.group(2).strip(); story.append(heading); continue
        if line.startswith("FLOW:"):
            flush_paragraph(); story.append(flow_from(line[5:].split("|"), st)); continue
        if not line.strip(): flush_paragraph(); continue
        if line.startswith(("- ", "* ")): flush_paragraph(); story.append(Paragraph("• " + inline(line[2:]), st["body"])); continue
        paragraph.append(line)
    flush_paragraph(); flush_table(); flush_code()
    output.parent.mkdir(parents=True, exist_ok=True)
    doc.multiBuild(story)
    pdf = buffer.getvalue()
    for target in [output, *aliases]:
        target.parent.mkdir(parents=True, exist_ok=True)
        write_if_changed(target, pdf)
    if pages_output:
        pages_output.parent.mkdir(parents=True, exist_ok=True)
        payload = json.dumps(doc.heading_pages, ensure_ascii=False, indent=2)
        write_if_changed(pages_output, (
            f"/* Generado por scripts/build-guide-pdf.py: página del PDF de cada encabezado de la guía. No editar. */\n"
            f"AcademicRegistry.define({json.dumps(class_id)}, {{ guidePages: {payload} }});\n").encode("utf-8"))
    return doc.heading_pages


def load_config(path: Path) -> dict:
    """Lee una configuración de guía; las rutas relativas se resuelven respecto del archivo."""
    data = json.loads(path.read_text(encoding="utf-8"))
    base = path.parent
    rel = lambda value: (base / value).resolve() if value else None
    fonts = data.get("fonts") or {}
    return {
        "source": rel(data["source"]), "output": rel(data["output"]),
        "legacy": [rel(a) for a in data.get("aliases", [])],
        "class_id": data["id"], "title": data["title"],
        "author": data.get("author", "Data Science Governance"),
        "guide_name": data.get("guideName", "Guía de repaso y apoyo"),
        "subtitle": data.get("subtitle", "Material público para aprendizaje autónomo"),
        "footer": data.get("footer"), "skip_lines": int(data.get("skipLines", 0)),
        "font": rel(fonts.get("regular")), "font_bold": rel(fonts.get("bold")),
        "pages_output": rel(data.get("pagesOutput")),
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Genera Guías de repaso y apoyo en PDF.")
    parser.add_argument("--config", type=Path, action="append", help="guia.config.json de una clase (repetible)")
    parser.add_argument("--source", type=Path)
    parser.add_argument("--output", type=Path)
    parser.add_argument("--legacy-output", type=Path, action="append", default=[])
    parser.add_argument("--class-id")
    parser.add_argument("--title")
    parser.add_argument("--author", default="Data Science Governance")
    parser.add_argument("--guide-name", default="Guía de repaso y apoyo")
    parser.add_argument("--footer")
    parser.add_argument("--subtitle", default="Material público para aprendizaje autónomo")
    parser.add_argument("--skip-lines", type=int, default=0)
    parser.add_argument("--font", type=Path)
    parser.add_argument("--font-bold", type=Path)
    parser.add_argument("--pages-output", type=Path)
    args = parser.parse_args()
    if args.source:
        if not (args.output and args.class_id and args.title):
            parser.error("--source requiere --output, --class-id y --title")
        build(args.source, args.output, args.legacy_output, class_id=args.class_id, title=args.title, author=args.author,
              guide_name=args.guide_name, footer=args.footer, subtitle=args.subtitle, skip_lines=args.skip_lines,
              font=args.font, font_bold=args.font_bold, pages_output=args.pages_output)
    else:
        configs = args.config or sorted(ROOT.glob("clases/*/guia.config.json"))
        if not configs:
            parser.error("No se encontraron configuraciones clases/*/guia.config.json")
        for config in configs:
            options = load_config(config)
            if args.font:
                options.update(font=args.font, font_bold=args.font_bold)
            pages = build(**{k: v for k, v in options.items() if k not in {"source", "output"}}, source=options["source"], output=options["output"])
            print(f"{options['output'].relative_to(ROOT) if options['output'].is_relative_to(ROOT) else options['output']}: {len(pages)} secciones indexadas")
