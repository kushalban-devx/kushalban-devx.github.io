"""Build assets/<Name>_Resume.pdf from data/profile.json (needs: pip install fpdf2).
Run from the site folder:  python tools/build_resume.py
The site's Download button points at the path in profile.json -> "resume"."""
import json
import os
import sys

from fpdf import FPDF

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d = json.load(open(os.path.join(ROOT, "data", "profile.json"), encoding="utf-8"))

ACCENT = (109, 40, 217)
INK = (27, 23, 64)
MUTE = (91, 87, 144)


def t(s):
    """The built-in PDF fonts only cover latin-1, so swap common symbols."""
    s = (s or "").replace("—", "-").replace("–", "-").replace("·", "|").replace("’", "'")
    s = s.replace("→", "->").replace("×", "x").replace("“", '"').replace("”", '"')
    return s.encode("latin-1", "replace").decode("latin-1")


class Doc(FPDF):
    def footer(self):
        if d.get("sample_data"):
            self.set_y(-14)
            self.set_font("Helvetica", "I", 8)
            self.set_text_color(*MUTE)
            self.cell(0, 6, "Sample resume with placeholder data. Replace the entries in data/profile.json before sharing.", align="C")


pdf = Doc(format="A4")
pdf.set_margins(18, 16, 18)
pdf.set_auto_page_break(True, margin=18)
pdf.add_page()
W = pdf.w - pdf.l_margin - pdf.r_margin


def heading(text):
    pdf.ln(3)
    pdf.set_font("Helvetica", "B", 11)
    pdf.set_text_color(*ACCENT)
    pdf.cell(0, 6, t(text.upper()), new_x="LMARGIN", new_y="NEXT")
    y = pdf.get_y()
    pdf.set_draw_color(*ACCENT)
    pdf.set_line_width(0.4)
    pdf.line(pdf.l_margin, y, pdf.l_margin + W, y)
    pdf.ln(2.5)


def para(text, size=10, color=INK, style=""):
    pdf.set_font("Helvetica", style, size)
    pdf.set_text_color(*color)
    pdf.multi_cell(W, 5, t(text), new_x="LMARGIN", new_y="NEXT")


def row(left, right, size=10.5):
    pdf.set_font("Helvetica", "B", size)
    pdf.set_text_color(*INK)
    pdf.cell(W * 0.68, 5.6, t(left))
    pdf.set_font("Helvetica", "", 9.5)
    pdf.set_text_color(*MUTE)
    pdf.cell(W * 0.32, 5.6, t(right), align="R", new_x="LMARGIN", new_y="NEXT")


# header
pdf.set_font("Helvetica", "B", 26)
pdf.set_text_color(*INK)
pdf.cell(0, 11, t(d["name"]), new_x="LMARGIN", new_y="NEXT")
pdf.set_font("Helvetica", "B", 12.5)
pdf.set_text_color(*ACCENT)
pdf.cell(0, 6.5, t(d["title"]), new_x="LMARGIN", new_y="NEXT")
pdf.set_font("Helvetica", "", 9.5)
pdf.set_text_color(*MUTE)
bits = [b for b in (d.get("location"), d.get("email"), d["links"].get("github")) if b]
pdf.cell(0, 5.5, t("  |  ".join(bits)), new_x="LMARGIN", new_y="NEXT")

heading("Summary")
para(d["summary"])

heading("Skills")
for g in d["skills"]:
    pdf.set_font("Helvetica", "B", 10)
    pdf.set_text_color(*INK)
    pdf.cell(46, 5.2, t(g["group"]))
    pdf.set_font("Helvetica", "", 10)
    pdf.set_text_color(*INK)
    pdf.multi_cell(W - 46, 5.2, t(", ".join(g["items"])), new_x="LMARGIN", new_y="NEXT")

heading("Experience")
for e in d["experience"]:
    row(e["role"], e["period"])
    para(e["org"], 10, MUTE, "I")
    for b in e["bullets"]:
        pdf.set_x(pdf.l_margin + 3)
        pdf.set_font("Helvetica", "", 10)
        pdf.set_text_color(*INK)
        pdf.multi_cell(W - 3, 5, t("- " + b), new_x="LMARGIN", new_y="NEXT")
    pdf.ln(1.5)

heading("Projects")
for p in d["projects"]:
    label = p["name"] + ("  (sample)" if p.get("sample") else "")
    row(label, ", ".join(p["tags"][:3]))
    para(p["summary"], 10)
    pdf.ln(1.5)

heading("Education")
for e in d["education"]:
    row(e["degree"], e["period"])
    para(e["org"], 10, MUTE, "I")

if d.get("certifications"):
    heading("Certifications")
    for c in d["certifications"]:
        row(c["name"], c["year"], 10)
        para(c["org"], 9.5, MUTE, "I")

out = os.path.join(ROOT, d["resume"])
os.makedirs(os.path.dirname(out), exist_ok=True)
pdf.output(out)
print("wrote", out, "-", pdf.page, "page(s)")
