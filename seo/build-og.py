#!/usr/bin/env python3
"""Baut das Vorschaubild fuer Link-Previews (WhatsApp, Instagram, X, Google).

Aufruf:  python3 seo/build-og.py
Ergebnis: public/og-image.png (1200x630) -- genau die Groesse, die in
          index.html als og:image:width/height steht.

Gleiches Verfahren wie instagram/build.py: HTML mit eingebetteten Assets, dann
headless Chrome als Renderer. Keine Bibliotheken noetig (auf dem Mac ist kein PIL).
Bildmarke im Original nur ~605 px breit -- deshalb hier bei 300 px belassen,
darueber wird sie unscharf.
"""
import base64, os, pathlib, subprocess, sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
SRC = ROOT / "instagram" / "src"
FONTS = ROOT / "public" / "fonts"
OUT = ROOT / "public" / "og-image.png"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

W, H = 1200, 630


def b64(path: pathlib.Path) -> str:
    return base64.b64encode(path.read_bytes()).decode()


MARK = "data:image/png;base64," + b64(SRC / "mark.png")
WORD = "data:image/png;base64," + b64(SRC / "wordmark.png")

FONT_CSS = "".join(
    f"""@font-face{{font-family:Poppins;font-style:normal;font-weight:{w};
    src:url(data:font/woff2;base64,{b64(FONTS / f'poppins-{w}-latin.woff2')}) format('woff2');}}"""
    for w in (400, 500, 600)
)

HTML = f"""<!doctype html><meta charset="utf-8"><style>
{FONT_CSS}
*{{margin:0;padding:0;box-sizing:border-box}}
:root{{
  /* Farben aus dem Design-Handoff v4 (29.09.2026), wie in App und Landingpage.
     Reihenfolge der Striche = Phasen: Menstruation, Follikel, Ovulation, Luteal. */
  --logobg:#faf3ec; --ink:#3d2b52; --muted:#6a5a7c;
  --coral:#c8405f; --orange:#ffa43a; --blue:#1a6fc0; --purple:#8646d2;
}}
html,body{{width:100%;height:100%;overflow:hidden}}
body{{font-family:Poppins,-apple-system,sans-serif;color:var(--ink);
     -webkit-font-smoothing:antialiased}}
.card{{position:relative;width:{W}px;height:{H}px;overflow:hidden;background:var(--logobg);
      display:flex;flex-direction:column;justify-content:center;padding:0 96px}}
/* Deko-Ring rechts, angeschnitten - wie der Phasen-Hero in der App */
.ring{{position:absolute;right:-150px;top:-150px;width:560px;height:560px;border-radius:50%;
      border:64px solid rgba(200,64,95,.10)}}
.ring2{{position:absolute;right:60px;bottom:-260px;width:420px;height:420px;border-radius:50%;
       border:48px solid rgba(26,111,192,.08)}}
.brand{{display:flex;align-items:center;gap:26px;margin-bottom:38px}}
.mark{{width:96px;height:96px;background:url('{MARK}') center/contain no-repeat}}
.word{{width:300px;height:76px;background:url('{WORD}') center/contain no-repeat}}
h1{{font-size:54px;font-weight:600;line-height:1.2;letter-spacing:-.5px;max-width:900px}}
p{{margin-top:24px;font-size:29px;font-weight:400;color:var(--muted);max-width:780px;line-height:1.4}}
.phases{{display:flex;gap:14px;margin-top:40px}}
.dot{{width:64px;height:10px;border-radius:99px}}
.url{{position:absolute;right:96px;bottom:54px;font-size:27px;font-weight:500;color:var(--coral)}}
</style>
<div class="card">
  <div class="ring"></div><div class="ring2"></div>
  <div class="brand"><div class="mark"></div><div class="word"></div></div>
  <h1>Zyklus, Ernährung und Training in einer App.</h1>
  <p>Kostenlos, ohne Konto – deine Daten bleiben auf deinem Gerät.</p>
  <div class="phases">
    <div class="dot" style="background:var(--coral)"></div>
    <div class="dot" style="background:var(--orange)"></div>
    <div class="dot" style="background:var(--purple)"></div>
    <div class="dot" style="background:var(--blue)"></div>
  </div>
  <div class="url">rhythmus.app</div>
</div>"""


def main() -> None:
    if not os.path.exists(CHROME):
        sys.exit("Google Chrome nicht gefunden - Pfad in CHROME anpassen.")
    tmp = HERE / "og-image.html"
    tmp.write_text(HTML, encoding="utf-8")
    subprocess.run([CHROME, "--headless", "--disable-gpu", "--hide-scrollbars",
                    "--default-background-color=00000000",
                    f"--window-size={W},{H}",
                    f"--screenshot={OUT}", f"file://{tmp}"],
                   check=True, capture_output=True)
    print(f"{OUT}  ({OUT.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
