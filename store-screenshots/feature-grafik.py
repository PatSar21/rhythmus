#!/usr/bin/env python3
"""Play-Feature-Grafik (1024 x 500) in drei Sprachen.

Aufruf:  python3 store-screenshots/feature-grafik.py
Ziel:    play-assets/feature-graphic-1024x500-{de,en,es}.png, ohne Alpha

Nachbau der bisherigen, von Hand entstandenen Grafik. Neu ist die Unterzeile:
Die alte versprach Ernährung und Training „passend zur Zyklusphase“ – genau das
beschreibt die App seit 1.6.0 nicht mehr (beschreiben statt anweisen).
"""
import pathlib, struct, subprocess, sys

HERE = pathlib.Path(__file__).resolve().parent
REPO = HERE.parent
FONTS = REPO / "public" / "fonts"
ICON = REPO / "play-assets" / "app-icon-512.png"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
B, H = 1024, 500

TEXTE = {
    "de": ("Dein Zyklus.", "Dein Rhythmus.", "Zyklus, Ernährung, Training und Wissen – jede Aussage mit Quelle."),
    "en": ("Your cycle.", "Your rhythm.", "Cycle, nutrition, training and knowledge – every statement sourced."),
    "es": ("Tu ciclo.", "Tu ritmo.", "Ciclo, alimentación, entrenamiento y salud: cada dato con su fuente."),
}


def seite(z1: str, z2: str, unter: str) -> str:
    font = lambda w: (f"@font-face{{font-family:P;font-weight:{w};src:url('file://{FONTS}/poppins-{w}-latin.woff2')}}"
                      f"@font-face{{font-family:P;font-weight:{w};src:url('file://{FONTS}/poppins-{w}-latin-ext.woff2');"
                      f"unicode-range:U+0100-024F,U+2013,U+2019}}")
    return f"""<!doctype html><meta charset='utf-8'><style>
{font(500)}{font(600)}{font(700)}
html,body{{margin:0;width:{B}px;height:{H}px;overflow:hidden}}
body{{position:relative;font-family:P,sans-serif;background:linear-gradient(115deg,#e8768a 0%,#ee8f7c 38%,#f2a86d 72%,#f5b765 100%)}}
.k{{position:absolute;border:1.5px solid rgba(255,255,255,.35);border-radius:50%}}
.icon{{position:absolute;left:72px;top:166px;width:168px;height:168px;border-radius:38px;background:#faf3ec;
  box-shadow:0 18px 40px rgba(90,40,60,.22);overflow:hidden}}
.icon img{{width:100%;height:100%}}
.t{{position:absolute;left:285px;top:118px;right:40px}}
.marke{{font-weight:600;font-size:22px;letter-spacing:9px;color:#fff}}
h1{{margin:14px 0 0;font-weight:700;font-size:58px;line-height:1.08;letter-spacing:-1px;color:#fff}}
h1 span{{color:#4a3b5c}}
p{{margin:22px 0 0;max-width:560px;font-weight:500;font-size:22px;line-height:1.45;color:#fff}}
</style>
<div class='k' style='left:676px;top:-160px;width:540px;height:540px'></div>
<div class='k' style='left:765px;top:330px;width:420px;height:420px'></div>
<div class='icon'><img src='file://{ICON}'></div>
<div class='t'><div class='marke'>RHYTHMUS</div><h1>{z1}<br><span>{z2}</span></h1><p>{unter}</p></div>"""


def farbtyp(p: pathlib.Path) -> int:
    return struct.unpack(">B", open(p, "rb").read(26)[25:26])[0]


def main():
    if not pathlib.Path(CHROME).exists():
        sys.exit("Google Chrome nicht gefunden.")
    for lang, (z1, z2, unter) in TEXTE.items():
        html = HERE / "_feature.html"
        html.write_text(seite(z1, z2, unter), encoding="utf-8")
        aus = REPO / "play-assets" / f"feature-graphic-1024x500-{lang}.png"
        subprocess.run(
            [CHROME, "--headless", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
             f"--window-size={B},{H}", "--default-background-color=f2a86d", "--virtual-time-budget=3000",
             "--allow-file-access-from-files", f"--screenshot={aus}", f"file://{html}"],
            check=True, capture_output=True,
        )
        html.unlink()
        ft = farbtyp(aus)
        print(f"  {aus.name}  {'ok' if ft == 2 else f'ACHTUNG Farbtyp {ft}'}")


if __name__ == "__main__":
    main()
