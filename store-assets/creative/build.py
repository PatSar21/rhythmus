#!/usr/bin/env python3
"""App-Store-„Creative Assets“ bauen: Kopfzeile der Produktseite und Bild im Suchergebnis.

Aufruf:  python3 store-assets/creative/build.py
Ziel:    store-assets/creative/kopfzeile-3840x1646.png          (eine Fassung, ohne Text)
         store-assets/creative/suchergebnis-3840x2560-<de|en|es>.png

Vorgaben (App Store Connect, „Creative assets specifications“, seit 05.10.2026,
sichtbar ab iOS/iPadOS 27):
- Kopfzeile 21:9, genau 3840 x 1646; Suchergebnis 3:2, 1920 x 1280 bis 3840 x 2560
- kein Alphakanal, keine Transparenz
- keine Preise, keine URLs, kein ©, keine anderen Plattformen oder Apps,
  keine unbelegten Auszeichnungen; Inhalt muss 4+ sein
- Wichtiges in die Mitte: Apple schneidet je nach Geraet zu und nennt keinen
  festen Ausschnitt. Die Vorlagen nennen als sichere Flaeche etwa 1646 x 661
  (Kopfzeile) und 2168 x 1030 (Suchergebnis), jeweils mittig.

Deshalb traegt die Kopfzeile keinen Text: Angeschnittene Schrift sieht kaputt
aus, drei Bildschirme vertragen den Zuschnitt. Das Suchergebnis braucht laut
Apple den Zweck „auf einen Blick“ – dort steht ein kurzer Satz, je Sprache.

Die Bildschirme sind die Store-Screenshots (store-screenshots/6.9-zoll*), also
der aktuelle Stand der Oberflaeche. Den Wissen-Screenshot nicht verwenden: Er
nennt fremde Apps beim Namen, und das verbietet Apple hier.
Chrome rendert auf deckendem Grund und schreibt PNG ohne Alpha (Farbtyp 2).
"""
import pathlib, struct, subprocess, sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
FONTS = ROOT / "public" / "fonts"
SHOTS = ROOT / "store-screenshots"

BILDER = {
    "de": ("6.9-zoll", ["01-heute.png", "02-zyklus.png", "03-ernaehrung.png"]),
    "en": ("6.9-zoll-en", ["01-today.png", "02-cycle.png", "03-nutrition.png"]),
    "es": ("6.9-zoll-es", ["01-hoy.png", "02-ciclo.png", "03-alimentacion.png"]),
}

# Kurz, ohne Preis- oder Superlativ-Aussage („kostenlos“ zaehlt als Preisangabe).
TEXT = {
    "de": ("Dein Zyklus.", "Dein Rhythmus.", "Zyklus, Training und Ernährung.<br>Jede Aussage mit Quelle."),
    "en": ("Your cycle.", "Your rhythm.", "Cycle, training and nutrition.<br>Every claim with a source."),
    "es": ("Tu ciclo.", "Tu ritmo.", "Ciclo, entrenamiento y nutrición.<br>Cada dato con su fuente."),
}

BASIS_CSS = f"""
@font-face{{font-family:Poppins;font-weight:500;src:url('file://{FONTS}/poppins-500-latin.woff2')}}
@font-face{{font-family:Poppins;font-weight:600;src:url('file://{FONTS}/poppins-600-latin.woff2')}}
@font-face{{font-family:Poppins;font-weight:700;src:url('file://{FONTS}/poppins-700-latin.woff2')}}
@font-face{{font-family:Poppins;font-weight:700;src:url('file://{FONTS}/poppins-700-latin-ext.woff2');unicode-range:U+0100-024F}}
html,body{{margin:0;padding:0;overflow:hidden}}
body{{font-family:Poppins,sans-serif;position:relative;
  background:linear-gradient(115deg,#e8768c 0%,#ef8f7f 45%,#f5b860 100%)}}
.ring{{position:absolute;border-radius:50%;border:4px solid rgba(255,255,255,.38)}}
.phone{{position:absolute;background:#1d1626;padding:var(--rand);border-radius:var(--r);
  box-shadow:0 60px 140px rgba(74,59,92,.38),0 18px 40px rgba(74,59,92,.25)}}
.phone img{{display:block;width:100%;border-radius:calc(var(--r) - var(--rand))}}
"""


def phone(src: pathlib.Path, breite: int, links: int, oben: int, dreh: float, z: int) -> str:
    rand = round(breite * 0.032)
    r = round(breite * 0.165)
    return (f'<div class="phone" style="--rand:{rand}px;--r:{r}px;width:{breite - 2 * rand}px;'
            f'left:{links}px;top:{oben}px;transform:rotate({dreh}deg);z-index:{z}">'
            f'<img src="file://{src}"></div>')


def kopfzeile() -> str:
    w, h = 3840, 1646
    ordner, namen = BILDER["de"]
    heute, zyklus, essen = (SHOTS / ordner / n for n in namen)
    mitte = w // 2
    # Mittleres Telefon steht vorn und traegt die Startseite; die beiden anderen
    # liegen dahinter, leicht gedreht. Alles bleibt um die Bildmitte gruppiert.
    gross, klein = 700, 600
    teile = [
        phone(essen, klein, mitte - gross // 2 - klein + 120, 300, -8, 1),
        phone(zyklus, klein, mitte + gross // 2 - 120, 300, 8, 1),
        phone(heute, gross, mitte - gross // 2, 170, 0, 2),
    ]
    ringe = ('<div class="ring" style="width:1500px;height:1500px;left:2900px;top:-700px"></div>'
             '<div class="ring" style="width:1100px;height:1100px;left:-350px;top:900px"></div>'
             '<div class="ring" style="width:620px;height:620px;left:300px;top:-260px;border-width:3px"></div>')
    return (f"<!doctype html><meta charset='utf-8'><style>{BASIS_CSS}"
            f"body{{width:{w}px;height:{h}px}}</style><body>{ringe}{''.join(teile)}</body>")


def suchergebnis(lang: str) -> str:
    w, h = 3840, 2560
    ordner, namen = BILDER[lang]
    heute, zyklus, _ = (SHOTS / ordner / n for n in namen)
    zeile1, zeile2, unter = TEXT[lang]
    # Sichere Flaeche ca. x 836–3004, y 765–1795: Text links, zwei Telefone rechts,
    # beide mit ihrem oberen Teil (Phase, Ring) in der Mitte des Bildes.
    teile = [
        phone(zyklus, 740, 2560, 540, 7, 1),
        phone(heute, 800, 2080, 450, -4, 2),
    ]
    text = (f'<div style="position:absolute;left:860px;top:860px;width:1220px;color:#fff;white-space:nowrap">'
            f'<div style="font-weight:700;font-size:140px;line-height:1.08;letter-spacing:-2px">{zeile1}</div>'
            f'<div style="font-weight:700;font-size:140px;line-height:1.08;letter-spacing:-2px;color:#4a3b5c">{zeile2}</div>'
            f'<div style="font-weight:500;font-size:64px;line-height:1.4;margin-top:48px;color:rgba(255,255,255,.95)">{unter}</div>'
            f'</div>')
    ringe = ('<div class="ring" style="width:1700px;height:1700px;left:2700px;top:-900px"></div>'
             '<div class="ring" style="width:1200px;height:1200px;left:-400px;top:1700px"></div>')
    return (f"<!doctype html><meta charset='utf-8'><style>{BASIS_CSS}"
            f"body{{width:{w}px;height:{h}px}}</style><body>{ringe}{''.join(teile)}{text}</body>")


def rendern(html: str, ziel: pathlib.Path, w: int, h: int):
    tmp = HERE / "_tmp.html"
    tmp.write_text(html, encoding="utf-8")
    subprocess.run(
        [CHROME, "--headless", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
         "--force-device-scale-factor=1", f"--window-size={w},{h}", "--default-background-color=e8768cff",
         "--virtual-time-budget=4000", f"--screenshot={ziel}", f"file://{tmp}"],
        check=True, capture_output=True,
    )
    tmp.unlink()
    breite, hoehe = struct.unpack(">II", ziel.read_bytes()[16:24])
    farbtyp = ziel.read_bytes()[25]
    if (breite, hoehe) != (w, h) or farbtyp != 2:
        sys.exit(f"{ziel.name}: {breite}x{hoehe}, Farbtyp {farbtyp} – erwartet {w}x{h}, Farbtyp 2 (ohne Alpha)")
    print(f"{ziel.name}: {breite}x{hoehe}, ohne Alpha")


def main():
    if not pathlib.Path(CHROME).exists():
        sys.exit("Google Chrome nicht gefunden – Pfad in CHROME anpassen.")
    rendern(kopfzeile(), HERE / "kopfzeile-3840x1646.png", 3840, 1646)
    for lang in BILDER:
        rendern(suchergebnis(lang), HERE / f"suchergebnis-3840x2560-{lang}.png", 3840, 2560)


if __name__ == "__main__":
    main()
