#!/usr/bin/env python3
"""Rastervorschau: zeigt die Kacheln genau so beschnitten, wie Instagram sie
im Profil darstellt.

Gemessen am echten Profil (Sept. 2026): Zelle 315x420 px, also 3:4 hochkant,
object-fit: cover. Ein 4:5-Bild verliert darin 6,25 % der Breite (je 34 px),
ein quadratisches 25 %.
"""
import base64, pathlib, subprocess

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent / "posts"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

NAMES = ["01-logo-links", "02-logo-mitte", "03-logo-rechts",
         "04-was-ist-rhythmus", "05-vier-phasen", "06-ohne-konto",
         "07-funktionen", "08-ehrlich", "09-los-gehts"]

CELL_W, CELL_H, GAP = 315, 420, 4          # exakt Instagrams Rastermaße
PAD = 24


def b64(p):
    return base64.b64encode(p.read_bytes()).decode()


cells = "".join(
    f'<div class="c"><img src="data:image/png;base64,{b64(OUT / (n + ".png"))}"></div>'
    for n in NAMES)

W = CELL_W * 3 + GAP * 2 + PAD * 2
H = CELL_H * 3 + GAP * 2 + PAD * 2

html = f"""<!doctype html><meta charset="utf-8"><style>
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:{W}px;height:{H}px;background:#000;padding:{PAD}px}}
.g{{display:grid;grid-template-columns:repeat(3,{CELL_W}px);gap:{GAP}px}}
.c{{width:{CELL_W}px;height:{CELL_H}px;overflow:hidden;background:#111}}
.c img{{width:100%;height:100%;object-fit:cover;display:block}}
</style><div class="g">{cells}</div>"""

f = HERE / "grid.html"
f.write_text(html, encoding="utf-8")
target = OUT.parent / "grid-vorschau.png"
subprocess.run([CHROME, "--headless", "--disable-gpu", "--hide-scrollbars",
                "--force-device-scale-factor=2", f"--window-size={W},{H}",
                "--default-background-color=000000", "--virtual-time-budget=4000",
                f"--screenshot={target}", f"file://{f}"], check=True, capture_output=True)
print("grid-vorschau.png", W * 2, "x", H * 2, "(Zellen 3:4 wie im echten Profil)")
