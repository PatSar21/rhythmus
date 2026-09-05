#!/usr/bin/env python3
"""Baut das Favicon - das kleine Logo neben der Adresse in den Google-Treffern.

Aufruf:  python3 seo/build-favicon.py [--variante coral|mark]
Ergebnis: public/favicon.png (144x144) und eine Vergleichstafel im Scratchpad.

Warum ueberhaupt neu: Die bisherige Datei war das VOLLE Logo samt Schriftzug,
auf 48x48 gequetscht. Google zeigt das Favicon mit rund 16 px an - der
Schriftzug ist dort nicht klein, sondern unlesbar. In ein Favicon gehoert nur
die Bildmarke.

Googles Anforderungen (Stand 2026): quadratisch, Kantenlaenge ein Vielfaches von
48 px, ueber eine stabile URL erreichbar, per <link rel="icon"> verlinkt und
nicht durch robots.txt gesperrt. Deshalb 144x144 und weiterhin /favicon.png --
die URL bleibt bewusst gleich, damit Google den Wechsel als Aktualisierung und
nicht als neues Symbol behandelt.
"""
import base64
import pathlib
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
MARK = ROOT / "instagram" / "src" / "mark.png"          # freigestellt, transparent
MARK_WHITE = ROOT / "instagram" / "src" / "mark-white.png"
OUT = ROOT / "public" / "favicon.png"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

SIZE = 144


def b64(path: pathlib.Path) -> str:
    return "data:image/png;base64," + base64.b64encode(path.read_bytes()).decode()


def tile_css(variante: str) -> str:
    """Die Marke ist feine Linienzeichnung. Bei 16 px zaehlt nur noch die
    Silhouette - deshalb sitzt sie randfuellend, nicht mit Luft drumherum."""
    if variante == "coral":
        # Kraeftiger Grund, weisse Marke: haelt bei 16 px am besten durch.
        return f"""
        .icon{{background:#e8768c}}
        .mark{{background:url('{b64(MARK_WHITE)}') center/86% no-repeat}}"""
    # Markenfassung: Marke in Originalfarben auf dem hellen Grund der Marke.
    return f"""
        .icon{{background:#fdf8f5}}
        .mark{{background:url('{b64(MARK)}') center/94% no-repeat}}"""


def render(html: str, out: pathlib.Path, w: int, h: int) -> None:
    tmp = HERE / f".render-{out.stem}.html"
    tmp.write_text(html, encoding="utf-8")
    subprocess.run(
        [CHROME, "--headless", "--disable-gpu", "--hide-scrollbars",
         f"--window-size={w},{h}", f"--screenshot={out}", f"file://{tmp}"],
        check=True, capture_output=True,
    )
    tmp.unlink()


def favicon_html(variante: str) -> str:
    return f"""<!doctype html><meta charset="utf-8"><style>
*{{margin:0;padding:0}}html,body{{width:100%;height:100%;overflow:hidden}}
.icon{{width:{SIZE}px;height:{SIZE}px;position:relative}}
.mark{{position:absolute;inset:0}}
{tile_css(variante)}
</style><div class="icon"><div class="mark"></div></div>"""


def vergleich_html(alt: pathlib.Path) -> str:
    """Tafel, die beide Vorschlaege neben der alten Fassung in echter
    Anzeigegroesse zeigt. 16 px ist das, was Google tatsaechlich rendert."""
    zeilen = []
    for titel, quelle in [
        ("bisher (volles Logo)", b64(alt)),
        ("A · Marke auf Creme", b64(HERE / "favicon-a.png")),
        ("B · weiss auf Coral", b64(HERE / "favicon-b.png")),
    ]:
        stufen = "".join(
            f'<div class="s"><img src="{quelle}" style="width:{px}px;height:{px}px">'
            f'<span>{px}px</span></div>'
            for px in (16, 24, 32, 64)
        )
        zeilen.append(f'<div class="row"><div class="lbl">{titel}</div>{stufen}</div>')
    return f"""<!doctype html><meta charset="utf-8"><style>
*{{margin:0;padding:0;box-sizing:border-box}}
body{{background:#202124;color:#e8eaed;font:14px -apple-system,sans-serif;padding:28px 30px}}
h1{{font-size:15px;font-weight:600;margin-bottom:6px}}
.hint{{font-size:12.5px;color:#9aa0a6;margin-bottom:22px}}
.row{{display:flex;align-items:center;gap:26px;padding:16px 0;border-top:1px solid #3c4043}}
.lbl{{width:170px;font-size:13px;color:#bdc1c6}}
.s{{display:flex;flex-direction:column;align-items:center;gap:7px}}
.s img{{border-radius:50%;background:#fff}}
.s span{{font-size:10.5px;color:#80868b}}
</style>
<h1>Favicon im Google-Treffer</h1>
<div class="hint">Google rendert es mit rund 16 px. Die Spalte ganz links entscheidet.</div>
{''.join(zeilen)}"""


def main() -> None:
    variante = "coral"   # gewaehlt am 02.09.2026: bei 16 px die einzig lesbare
    if "--variante" in sys.argv:
        variante = sys.argv[sys.argv.index("--variante") + 1]

    # Beide Vorschlaege rendern, damit die Vergleichstafel entstehen kann.
    render(favicon_html("mark"), HERE / "favicon-a.png", SIZE, SIZE)
    render(favicon_html("coral"), HERE / "favicon-b.png", SIZE, SIZE)

    gewaehlt = HERE / ("favicon-b.png" if variante == "coral" else "favicon-a.png")
    OUT.write_bytes(gewaehlt.read_bytes())
    print(f"{OUT}  ({SIZE}x{SIZE}, Variante {variante})")


if __name__ == "__main__":
    main()
