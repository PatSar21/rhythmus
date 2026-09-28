#!/usr/bin/env python3
"""Rohe Simulator-Aufnahmen in App-Store-taugliche Bilder umwandeln.

Aufruf:  python3 build.py
Quelle:  store-screenshots/<sprache>-raw/*.png   (aus `xcrun simctl io … screenshot`)
Ziel:    store-screenshots/6.9-zoll-<sprache>/   1320 x 2868
         store-screenshots/6.5-zoll-<sprache>/   1284 x 2778

Warum ueberhaupt umwandeln: der Simulator schreibt PNGs MIT Alphakanal
(Farbtyp 6). App Store Connect lehnt die ab — die Fehlermeldung spricht
irrefuehrend von falschen Maszen, obwohl die Pixelzahl stimmt. Chrome zeichnet
das Bild auf undurchsichtigem Grund neu und schreibt Farbtyp 2 ohne Alpha.

Die 6,5-Zoll-Groesse hat ein leicht anderes Seitenverhaeltnis (0,4622 statt
0,4603). Deshalb wird auf die Breite skaliert und unten beschnitten statt
gestaucht — die letzten zwoelf Zeilen sind der leere Streifen um den
Home-Indikator.
"""
import pathlib, subprocess, sys, struct

HERE = pathlib.Path(__file__).resolve().parent
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
SIZES = [("6.9-zoll", 1320, 2868), ("6.5-zoll", 1284, 2778)]


def farbtyp(p: pathlib.Path) -> int:
    return struct.unpack(">B", open(p, "rb").read(26)[25:26])[0]


def rendern(quelle: pathlib.Path, ziel: pathlib.Path, breite: int, hoehe: int):
    # Auf die Breite skalieren, Ueberhang unten abschneiden.
    skaliert = round(2868 * breite / 1320)
    html = HERE / "_tmp.html"
    html.write_text(
        "<!doctype html><meta charset='utf-8'><style>"
        "html,body{margin:0;padding:0;background:#faf3ec;overflow:hidden}"
        f"img{{display:block;width:{breite}px;height:{skaliert}px}}</style>"
        f"<img src='file://{quelle}'>",
        encoding="utf-8",
    )
    subprocess.run(
        [CHROME, "--headless", "--disable-gpu", "--hide-scrollbars",
         "--force-device-scale-factor=1", f"--window-size={breite},{hoehe}",
         "--default-background-color=faf3ec", "--virtual-time-budget=3000",
         f"--screenshot={ziel}", f"file://{html}"],
        check=True, capture_output=True,
    )
    html.unlink()


def main():
    if not pathlib.Path(CHROME).exists():
        sys.exit("Google Chrome nicht gefunden – Pfad in CHROME anpassen.")
    roh = sorted(HERE.glob("*-raw"))
    if not roh:
        sys.exit("Keine *-raw-Ordner gefunden.")
    for ordner in roh:
        sprache = ordner.name.removesuffix("-raw")
        for name, breite, hoehe in SIZES:
            # Deutsch ist die Hauptsprache und liegt ohne Kuerzel (6.9-zoll/, 6.5-zoll/).
            ziel = HERE / (name if sprache == "de" else f"{name}-{sprache}")
            ziel.mkdir(exist_ok=True)
            for bild in sorted(ordner.glob("*.png")):
                aus = ziel / bild.name
                rendern(bild, aus, breite, hoehe)
                ft = farbtyp(aus)
                merk = "ok" if ft == 2 else f"ACHTUNG Farbtyp {ft} (Alpha!)"
                print(f"  {ziel.name}/{bild.name}  {breite}x{hoehe}  {merk}")
    print("\nFertig →", HERE)


if __name__ == "__main__":
    main()
