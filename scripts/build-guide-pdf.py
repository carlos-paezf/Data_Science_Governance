"""Genera la Guía de repaso y apoyo desde su única fuente Markdown."""
from __future__ import annotations

import argparse
import html
import re
import shutil
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import BaseDocTemplate, Frame, KeepTogether, PageBreak, Paragraph, Spacer, Table, TableStyle
from reportlab.platypus.tableofcontents import TableOfContents

ROOT = Path(__file__).resolve().parents[1]
FONT = Path(r"C:\Windows\Fonts\arial.ttf")
FONT_BOLD = Path(r"C:\Windows\Fonts\arialbd.ttf")
ACCENT = colors.HexColor("#1f7185")
INK = colors.HexColor("#172d42")
MUTED = colors.HexColor("#5f7488")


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
            if text in {"Guía de repaso y apoyo", "Índice"}:
                return
            key = f"heading-{self.seq.nextf('heading')}"
            self.canv.bookmarkPage(key)
            self.canv.addOutlineEntry(text, key, level=level, closed=False)
            self.notify("TOCEntry", (level, text, self.page, key))


def page(canvas, doc):
    canvas.saveState()
    canvas.setTitle("Guía de repaso y apoyo | Clase 01")
    canvas.setAuthor("Data Science Governance")
    canvas.setFillColor(MUTED)
    canvas.setFont("Guide", 9)
    canvas.drawString(2 * cm, 1.35 * cm, "DATA SCIENCE GOVERNANCE / CLASE 01")
    canvas.drawRightString(A4[0] - 2 * cm, 1.35 * cm, f"{doc.page}")
    canvas.restoreState()


def styles():
    base = getSampleStyleSheet()
    return {
        "body": ParagraphStyle("GuideBody", parent=base["BodyText"], fontName="Guide", fontSize=10.3, leading=15.5, textColor=INK, spaceAfter=7),
        "h1": ParagraphStyle("GuideH1", parent=base["Heading1"], fontName="GuideBold", fontSize=25, leading=30, textColor=INK, spaceBefore=10, spaceAfter=12, keepWithNext=True),
        "h2": ParagraphStyle("GuideH2", parent=base["Heading2"], fontName="GuideBold", fontSize=16, leading=21, textColor=colors.HexColor("#17435a"), spaceBefore=16, spaceAfter=8, keepWithNext=True),
        "h3": ParagraphStyle("GuideH3", parent=base["Heading3"], fontName="GuideBold", fontSize=11.4, leading=15, textColor=ACCENT, spaceBefore=11, spaceAfter=5, keepWithNext=True),
        "code": ParagraphStyle("GuideCode", parent=base["Code"], fontName="GuideMono", fontSize=8.2, leading=10.8, textColor=INK, backColor=colors.HexColor("#eef3f6"), borderColor=colors.HexColor("#d2e0e6"), borderWidth=0.4, borderPadding=7, spaceBefore=5, spaceAfter=8),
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
    widths = [15.5 * cm / len(rows[0])] * len(rows[0])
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


def build(source: Path, output: Path, legacy: Path):
    pdfmetrics.registerFont(TTFont("Guide", str(FONT)))
    pdfmetrics.registerFont(TTFont("GuideBold", str(FONT_BOLD)))
    pdfmetrics.registerFont(TTFont("GuideMono", r"C:\Windows\Fonts\consola.ttf"))
    st = styles()
    doc = GuideDoc(str(output), pagesize=A4, leftMargin=2 * cm, rightMargin=2 * cm, topMargin=2.1 * cm, bottomMargin=2.1 * cm)
    frame = Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id="body")
    doc.addPageTemplates([__import__("reportlab.platypus", fromlist=["PageTemplate"]).PageTemplate(id="Guide", frames=[frame], onPage=page)])
    lines = source.read_text(encoding="utf-8").splitlines()[4:]
    story = [Spacer(1, 3.4 * cm), Paragraph("Guía de repaso y apoyo", st["h1"]), Paragraph("Clase 01 - Adquisición y exploración de datos", ParagraphStyle("Cover", parent=st["h2"], fontSize=19, textColor=ACCENT)), Spacer(1, 1.2 * cm), Paragraph("Material público para aprendizaje autónomo", st["body"]), PageBreak(), Paragraph("Índice", st["h1"])]
    toc = TableOfContents(); toc.levelStyles = [ParagraphStyle("TOC0", parent=st["toc"], fontName="GuideBold", spaceBefore=5), ParagraphStyle("TOC1", parent=st["toc"], leftIndent=14, spaceBefore=2)]
    story.extend([toc, PageBreak()])
    paragraph, table, code = [], [], []
    def flush_paragraph():
        if paragraph:
            story.append(Paragraph(inline(" ".join(paragraph)), st["body"])); paragraph.clear()
    def flush_table():
        if table:
            story.extend([table_from(table, st), Spacer(1, 8)]); table.clear()
    def flush_code():
        if code:
            story.append(Paragraph("<br/>".join(html.escape(item) for item in code), st["code"])); code.clear()
    in_code = False
    for line in lines:
        if line.startswith("```"):
            flush_paragraph(); flush_table(); in_code = not in_code; flush_code() if not in_code else None; continue
        if in_code: code.append(line); continue
        if line == "===": flush_paragraph(); flush_table(); continue
        if line.startswith("|"): flush_paragraph(); table.append(line); continue
        flush_table()
        match = re.match(r"^(#{1,3})\s+(.*)", line)
        if match:
            flush_paragraph(); story.append(Paragraph(inline(match.group(2)), st[{1:"h1",2:"h2",3:"h3"}[len(match.group(1))]])); continue
        if line.startswith("FLOW:"):
            flush_paragraph(); story.append(flow_from(line[5:].split("|"), st)); continue
        if not line.strip(): flush_paragraph(); continue
        if line.startswith(("- ", "* ")): flush_paragraph(); story.append(Paragraph("• " + inline(line[2:]), st["body"])); continue
        paragraph.append(line)
    flush_paragraph(); flush_table(); flush_code()
    output.parent.mkdir(parents=True, exist_ok=True)
    doc.multiBuild(story)
    shutil.copyfile(output, legacy)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", type=Path, default=ROOT / "clases/01/guia-repaso.md")
    parser.add_argument("--output", type=Path, default=ROOT / "clases/01/guia-repaso.pdf")
    parser.add_argument("--legacy-output", type=Path, default=ROOT / "clases/01/guion.pdf")
    args = parser.parse_args()
    build(args.source, args.output, args.legacy_output)
