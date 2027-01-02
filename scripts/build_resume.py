#!/usr/bin/env python3
"""Build the standalone HTML and ATS-friendly PDF from resume/data.json.

HTML uses only the stdlib. PDF generation uses optional ReportLab locally;
neither the portfolio build nor hosting needs any PDF dependency.
"""
import argparse
from html import escape
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIR = ROOT / "resume"
FILENAME = "Rahul-Gembali-Resume.pdf"


def html_page(d):
    e = escape
    links = "".join(f'<a href="{e(l["url"])}">{e(l["label"])}</a>' for l in d["links"])
    def heading(title):
        return f'<h2>{e(title)}</h2>'
    def role(item):
        return f'<div class="role"><h3>{e(item["title"])}</h3><span class="date">{e(item["date"])}</span></div><div class="meta">{e(item["organization"])}</div>'
    skills = "".join(f'<p><strong>{e(s["label"])}:</strong> {e(s["detail"])}</p>' for s in d["skills"])
    projects = "".join(f'<article class="article"><h3><a href="{e(p["url"])}">{e(p["title"])}</a> <span class="tech">| {e(p["tech"])}</span></h3><p>{e(p["detail"])}</p></article>' for p in d["projects"])
    achievements = "".join(f'<article class="article"><h3>{e(a["title"])}</h3><p>{e(a["detail"])}</p></article>' for a in d["achievements"])
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>{e(d['name'])} - Résumé</title><link rel="icon" type="image/png" sizes="192x192" href="../favicon.png"><link rel="apple-touch-icon" sizes="180x180" href="../apple-touch-icon.png"><link rel="stylesheet" href="style.css"></head>
<body><nav class="toolbar" aria-label="Résumé actions"><a href="../">← Back to portfolio</a><a class="download" href="{FILENAME}" download>Download PDF ↓</a></nav>
<main class="paper"><header><h1>{e(d['name'])}</h1><p class="headline">{e(d['headline'])}</p><p class="location">{e(d['location'])}</p><div class="links">{links}</div></header>
<section>{heading('Profile')}<p>{e(d['summary'])}</p></section>
<section>{heading('Education')}{role(d['education'])}</section>
<section>{heading('Skills')}{skills}</section>
<section>{heading('Selected projects')}{projects}</section>
<section>{heading('Experience')}{role(d['experience'])}<p>{e(d['experience']['detail'])}</p></section>
<section>{heading('Recognition')}{achievements}</section>
</main></body></html>\n"""


def make_pdf(d, dest):
    from reportlab.lib.colors import HexColor
    from reportlab.lib.enums import TA_LEFT
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import ParagraphStyle
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, HRFlowable, KeepTogether
    from reportlab.pdfgen import canvas
    e = escape
    dark = HexColor("#17212d")
    muted = HexColor("#455260")
    accent = HexColor("#233e59")
    rule = HexColor("#acb7c4")
    def style(name, size, weight="Helvetica", color=dark, leading=None, after=0):
        return ParagraphStyle(name, fontName=weight, fontSize=size, leading=leading or size*1.27,
                              textColor=color, alignment=TA_LEFT, spaceAfter=after)
    name = style("name", 28, "Helvetica-Bold", leading=31, after=3)
    headline = style("headline", 11, "Helvetica-Bold", after=3)
    location = style("location", 9.6, color=muted, after=4)
    contact = style("contact", 9.3, color=accent, leading=12.5, after=2)
    section = style("section", 10.3, "Helvetica-Bold", accent, leading=13, after=3)
    text = style("text", 10.25, leading=13.1, after=3)
    title = style("title", 10.6, "Helvetica-Bold", leading=13.1, after=1)
    meta = style("meta", 9.6, color=muted, leading=12, after=2)
    story = []
    def add(content, st=text): story.append(Paragraph(content, st))
    def divider():
        story.append(HRFlowable(width="100%", thickness=.55, color=rule, spaceBefore=0, spaceAfter=4))
    def label(t):
        story.append(Spacer(1, 7))
        add(e(t.upper()), section)
        divider()
    def hyperlink(link):
        return f'<link href="{e(link["url"])}" color="#233e59">{e(link["label"])}</link>'
    def role(item):
        add(e(item["title"]), title)
        add(e(item["organization"])+"  |  "+e(item["date"]), meta)
    add(e(d["name"]), name)
    add(e(d["headline"]), headline)
    add(e(d["location"]), location)
    for offset in (0, 2):
        add(" &nbsp; | &nbsp; ".join(hyperlink(x) for x in d["links"][offset:offset+2]), contact)
    story.append(Spacer(1, 4))
    story.append(HRFlowable(width="100%", thickness=1.3, color=accent, spaceBefore=0, spaceAfter=0))
    label("Profile")
    add(e(d["summary"]))
    label("Education")
    role(d["education"])
    label("Skills")
    for s in d["skills"]:
        add(f'<b>{e(s["label"])}:</b> {e(s["detail"])}')
    label("Selected projects")
    for p in d["projects"]:
        add(f'<link href="{e(p["url"])}" color="#17212d">{e(p["title"])}</link> <font name="Helvetica" size="9.5" color="#455260">| {e(p["tech"])}</font>', title)
        add(e(p["detail"]))
    label("Experience")
    role(d["experience"])
    add(e(d["experience"]["detail"]))
    label("Recognition")
    for a in d["achievements"]:
        add(e(a["title"]), title)
        add(e(a["detail"]))
    class StableCanvas(canvas.Canvas):
        def __init__(self,*args,**kwargs):
            kwargs["invariant"]=1
            super().__init__(*args,**kwargs)
            self.setTitle(d["name"]+" - Resume")
            self.setAuthor(d["name"])
            self.setSubject("Computer science student resume")
    doc = SimpleDocTemplate(str(dest), pagesize=A4, leftMargin=38, rightMargin=38, topMargin=31, bottomMargin=31,
                            title=d["name"]+" - Resume", author=d["name"])
    doc.build(story, canvasmaker=StableCanvas)
    if doc.page != 1:
        dest.unlink(missing_ok=True)
        raise RuntimeError(f"Resume must fit one page; got {doc.page}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Check current HTML and PDF existence")
    args = parser.parse_args()
    data = json.loads((DIR/"data.json").read_text(encoding="utf-8"))
    page = html_page(data)
    if args.check:
        if (DIR/"index.html").read_text(encoding="utf-8") != page or not (DIR/FILENAME).read_bytes().startswith(b"%PDF"):
            raise SystemExit("Resume artifacts are missing or stale")
    else:
        (DIR/"index.html").write_text(page, encoding="utf-8")
        make_pdf(data, DIR/FILENAME)
        print("Built resume HTML and one-page PDF")


if __name__ == "__main__":
    main()
