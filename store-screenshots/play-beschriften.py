#!/usr/bin/env python3
"""Beschriftete Play-Screenshots: Überschrift, Unterzeile, gerahmtes Bildschirmfoto.

Aufruf:  python3 store-screenshots/play-beschriften.py
Quelle:  play-assets/screenshots{,-en,-es}/            (aus aufnahme.mjs)
Ziel:    play-assets/screenshots-annotated{,-en,-es}/  1320 x 2640, ohne Alpha

Die Beschriftungen beschreiben, was zu sehen ist – keine Versprechen über den
Körper (Grundsatz seit 1.6.0). Reihenfolge im Dateinamen: die beiden farbigsten
Bildschirme zuerst, weil Play nur die ersten zwei, drei ohne Scrollen zeigt.
"""
import pathlib, struct, subprocess, sys

HERE = pathlib.Path(__file__).resolve().parent
REPO = HERE.parent
FONTS = REPO / "public" / "fonts"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
B, H = 1320, 2640

# (Position im Store, Quelldatei ohne .png, Überschrift, Unterzeile)
TEXTE = {
    "de": [
        (1, "01-heute", "Dein Tag auf einen Blick", "Zyklusphase, Energie und Training"),
        (2, "02-zyklus", "Zyklusrad & Eisprung", "Berechnet – und als Rechnung gekennzeichnet"),
        (3, "06-kalender", "Zykluskalender", "Phasen in Farbe und Buchstabe"),
        (4, "03-ernaehrung", "Rezeptideen & Einkauf", "Auf dein Kalorienziel skaliert"),
        (5, "04-training", "Was die Forschung weiß", "Zu jeder Phase, mit Quelle und Einstufung"),
        (6, "05-wissen", "Wissen rund um die Frau", "20 Artikel, jede Aussage mit Quelle"),
    ],
    "en": [
        (1, "01-today", "Your day at a glance", "Cycle phase, energy and training"),
        (2, "02-cycle", "Cycle wheel & ovulation", "Calculated – and labelled as a calculation"),
        (3, "06-calendar", "Cycle calendar", "Phases by colour and letter"),
        (4, "03-nutrition", "Recipe ideas & shopping", "Scaled to your calorie target"),
        (5, "04-training", "What research knows", "For every phase, with source and rating"),
        (6, "05-knowledge", "Knowledge for women", "20 articles, every statement sourced"),
    ],
    "es": [
        (1, "01-hoy", "Tu día de un vistazo", "Fase del ciclo, energía y entrenamiento"),
        (2, "02-ciclo", "Rueda del ciclo y ovulación", "Calculada, y marcada como cálculo"),
        (3, "06-calendario", "Calendario del ciclo", "Fases por color y letra"),
        (4, "03-alimentacion", "Recetas y lista de la compra", "Ajustadas a tu objetivo de calorías"),
        (5, "04-entrenamiento", "Lo que sabe la investigación", "Para cada fase, con fuente y valoración"),
        (6, "05-conocimiento", "Salud de la mujer", "20 artículos, cada dato con su fuente"),
    ],
}


def farbtyp(p: pathlib.Path) -> int:
    return struct.unpack(">B", open(p, "rb").read(26)[25:26])[0]


def seite(bild: pathlib.Path, titel: str, unter: str) -> str:
    font = lambda w: f"@font-face{{font-family:P;font-weight:{w};src:url('file://{FONTS}/poppins-{w}-latin.woff2')}}" \
                     f"@font-face{{font-family:P;font-weight:{w};src:url('file://{FONTS}/poppins-{w}-latin-ext.woff2');unicode-range:U+0100-024F,U+2013,U+2019}}"
    return f"""<!doctype html><meta charset='utf-8'><style>
{font(600)}{font(700)}
html,body{{margin:0;width:{B}px;height:{H}px;overflow:hidden}}
body{{background:linear-gradient(180deg,#faf3ec 0%,#f7ebe6 60%,#f3e2e2 100%);font-family:P,sans-serif;color:#4a3b5c}}
h1{{margin:0;padding-top:78px;text-align:center;font-weight:700;font-size:84px;letter-spacing:-1.5px}}
p{{margin:18px 0 0;text-align:center;font-weight:600;font-size:44px;color:#8a7d97}}
.rahmen{{position:absolute;left:131px;top:400px;width:1058px;height:2096px;border-radius:52px;background:#fff;
  box-shadow:0 30px 80px rgba(74,59,92,.16);overflow:hidden}}
.rahmen img{{position:absolute;left:12px;top:12px;width:1034px;border-radius:42px}}
</style><h1>{titel}</h1><p>{unter}</p><div class='rahmen'><img src='file://{bild}'></div>"""


def main():
    if not pathlib.Path(CHROME).exists():
        sys.exit("Google Chrome nicht gefunden.")
    for lang, zeilen in TEXTE.items():
        quelle = REPO / "play-assets" / ("screenshots" if lang == "de" else f"screenshots-{lang}")
        ziel = REPO / "play-assets" / ("screenshots-annotated" if lang == "de" else f"screenshots-annotated-{lang}")
        ziel.mkdir(exist_ok=True)
        for alt in ziel.glob("*.png"):
            alt.unlink()
        for pos, name, titel, unter in zeilen:
            html = HERE / "_play.html"
            html.write_text(seite(quelle / f"{name}.png", titel, unter), encoding="utf-8")
            aus = ziel / f"{pos:02d}-{name}.png"
            subprocess.run(
                [CHROME, "--headless", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
                 f"--window-size={B},{H}", "--default-background-color=faf3ec", "--virtual-time-budget=3000",
                 "--allow-file-access-from-files", f"--screenshot={aus}", f"file://{html}"],
                check=True, capture_output=True,
            )
            html.unlink()
            ft = farbtyp(aus)
            print(f"  {ziel.name}/{aus.name}  {'ok' if ft == 2 else f'ACHTUNG Farbtyp {ft}'}")


if __name__ == "__main__":
    main()
