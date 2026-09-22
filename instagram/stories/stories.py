#!/usr/bin/env python3
"""Baut Story-Hintergruende (1080x1920) fuer rhythmus.app.

Aufruf:  python3 stories.py
Ergebnis: stories/out/*.png

Warum Hintergruende und keine fertigen Stories: Alles Interaktive -- der
Reel-Sticker, Umfragen, Frage- und Link-Sticker -- muss in Instagram selbst
gesetzt werden. Diese Bilder sind so gebaut, dass in der Mitte Platz dafuer
bleibt; die Aussage steht oben, der Hinweis unten.

Sichere Flaeche in Stories: y 300 bis 1650. Oben sitzt die Profilzeile,
unten die Antwortleiste und das „Mehr ansehen". Rechts gibt es -- anders als
bei Reels -- keine Knopfspalte.

Texte aendern: im Block STORIES.
"""
import os, pathlib, subprocess, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / "reels"))
from reels import FONT_CSS, MARK, MARKW, wave   # noqa: E402

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE / "out"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
OUT.mkdir(exist_ok=True)

CSS = FONT_CSS + """
*{margin:0;padding:0;box-sizing:border-box}
:root{--cream:#fdf8f5;--sand:#efe7de;--ink:#4a3b5c;--muted:#8a7d97;
      --coral:#e8768c;--orange:#f5b860;--blue:#6fa8c4;--purple:#8b7ba8}
html,body{width:1080px;height:1920px;overflow:hidden}
body{font-family:Poppins,sans-serif;color:var(--ink);-webkit-font-smoothing:antialiased}
.story{position:relative;width:1080px;height:1920px;overflow:hidden;background:var(--cream)}
.story.grad{background:linear-gradient(135deg,#e8768c 0%,#c97b9f 45%,#8b7ba8 100%);color:#fff}
.wave{position:absolute;left:0;top:0;opacity:.30}
.pad{position:absolute;left:88px;right:88px;top:300px;bottom:270px;
     display:flex;flex-direction:column}

.brand{display:flex;align-items:center;gap:20px;flex:none}
.brand img{width:64px;height:63px}
.brand span{font-size:31px;font-weight:500;letter-spacing:.02em}
.story.grad .brand span{color:#fff}

.eyebrow{margin-top:46px;font-size:28px;font-weight:600;letter-spacing:.2em;
         text-transform:uppercase;color:var(--coral)}
.story.grad .eyebrow{color:rgba(255,255,255,.85)}
h1{margin-top:30px;font-size:74px;font-weight:600;line-height:1.1;letter-spacing:-.022em}
h1 .soft{color:var(--muted);font-weight:400}
.story.grad h1 .soft{color:rgba(255,255,255,.72)}
p{margin-top:32px;font-size:42px;line-height:1.42;color:#6b5f79;max-width:820px}
.story.grad p{color:rgba(255,255,255,.88)}

/* Freiflaeche fuer den Sticker, der in Instagram gesetzt wird */
.frei{flex:1}

.hinweis{flex:none;font-size:36px;font-weight:500;color:var(--muted);
         display:flex;align-items:center;gap:16px}
.story.grad .hinweis{color:rgba(255,255,255,.75)}

.liste{margin-top:52px;display:flex;flex-direction:column;gap:30px}
.li{display:flex;align-items:center;gap:24px;font-size:40px;line-height:1.3}
.li .d{width:18px;height:18px;border-radius:50%;flex:none}
.story.grad .li{color:rgba(255,255,255,.92)}
.url{flex:none;font-size:42px;font-weight:500;letter-spacing:.02em}

/* dunkle Variante -- fuer den Ton der Selbstauskunft */
.story.dark{background:var(--ink);color:#fdf8f5}
.story.dark .brand span{color:#fdf8f5}
.story.dark .eyebrow{color:var(--orange)}
.story.dark h1 .soft{color:#b9a9c9}
.story.dark p{color:rgba(253,248,245,.78)}
.story.dark .hinweis{color:rgba(253,248,245,.6)}

.story.sand{background:var(--sand)}

/* nummerierte Schritte */
.schritte{margin-top:56px;display:flex;flex-direction:column;gap:34px}
.schritt{display:flex;gap:26px;align-items:flex-start;font-size:40px;line-height:1.34;
         color:#5c5069}
.schritt .n{width:58px;height:58px;border-radius:50%;background:#fff;flex:none;
            display:flex;align-items:center;justify-content:center;font-size:30px;
            font-weight:600;color:var(--ink);margin-top:3px}
.merksatz{margin-top:54px;font-size:46px;font-weight:600;line-height:1.28;
          color:var(--coral)}

/* Die Schritte waren nur fuer die helle Story gedacht: dunkler Text auf Sand.
   Auf dunklem und auf Verlaufsgrund verschwinden sie sonst komplett. */
.story.dark .schritt,.story.grad .schritt{color:rgba(253,248,245,.84)}
.story.dark .schritt .n,.story.grad .schritt .n{background:rgba(253,248,245,.16);
  color:#fdf8f5}
.story.dark .merksatz{color:var(--orange)}
.story.grad .merksatz{color:#fff}

/* Highlight-Titelbilder: Instagram schneidet daraus einen Kreis aus der Mitte.
   Deshalb Flaeche randlos einfarbig und das Signet exakt mittig -- dann sitzt
   jeder Beschnitt richtig, egal wie der Ausschnitt beim Anlegen verschoben wird. */
.cover{position:relative;width:1080px;height:1920px;display:flex;
       align-items:center;justify-content:center}
.cover img{width:450px;height:445px}   /* ~44 % des Beschnittkreises –
   das Signet ist feine Linienzeichnung und verschwindet sonst bei den
   ~60 px, mit denen Instagram Highlights tatsaechlich anzeigt. */
"""

BRAND = f'<div class="brand"><img src="{MARK}"><span>rhythmus</span></div>'
BRANDW = f'<div class="brand"><img src="{MARKW}"><span>rhythmus</span></div>'


# ------------------------------------------------------------------ Inhalt --

STORIES = [

    # Story 1: Hintergrund fuer den Reel-Sticker. Die Mitte bleibt frei.
    # Der Satz oben ist der Grund zum Antippen -- ein Reel ohne Kontext in die
    # Story zu stellen kostet Reichweite, weil die meisten weitertippen.
    ("01-reel-kontext", f"""
      <div class="story">
        {wave(1080, 1920, 1700, 56, 9, 1).replace('<svg', '<svg class="wave"', 1)}
        <div class="pad">
          {BRAND}
          <div class="eyebrow">Neu im Feed</div>
          <h1>Warum wir eine<br>Zyklus-App gebaut haben,<br><span class="soft">die kein Konto will.</span></h1>
          <p>In 15 Sekunden.</p>
          <div class="frei"></div>
          <div class="hinweis">👆 Reel antippen</div>
        </div>
      </div>"""),

    # Story 2: steht fuer sich und wandert danach ins Highlight „Start".
    # Highlights sieht jede Person, die neu aufs Profil kommt -- bei einem
    # jungen Kanal wertvoller als die fluechtige Story selbst.
    ("02-was-ist-rhythmus", f"""
      <div class="story grad">
        {wave(1080, 1920, 1700, 56, 9, 1).replace('<svg', '<svg class="wave"', 1)}
        <div class="pad">
          {BRANDW}
          <div class="eyebrow">Was ist das hier?</div>
          <h1>Zyklus, Training<br>und Essen –<br><span class="soft">in einer App.</span></h1>
          <div class="liste">
            <div class="li"><div class="d" style="background:#fff"></div>Zykluskalender &amp; Symptome</div>
            <div class="li"><div class="d" style="background:#fff"></div>Trainingsplan nach Befinden</div>
            <div class="li"><div class="d" style="background:#fff"></div>Mahlzeiten &amp; Einkaufsliste</div>
          </div>
          <p>Kostenlos, werbefrei, ohne Konto.<br>Deutsch · English · Español</p>
          <div class="frei"></div>
          <div class="url">rhythmus.app</div>
        </div>
      </div>"""),

    # --- Tag 2: Reel 02 „Der halbe Tag" ---
    # Beide stehen fuer sich. Der Reel-Sticker ist optional, nicht noetig:
    # Story 03 hat in der Mitte Platz dafuer, funktioniert aber auch ohne.

    ("03-reel02-teaser", f"""
      <div class="story dark">
        {wave(1080, 1920, 1700, 56, 9, 1).replace('<svg', '<svg class="wave"', 1)}
        <div class="pad">
          {BRANDW}
          <div class="eyebrow">Neu im Feed</div>
          <h1>Unsere eigene App<br>zeigte den falschen<br><span class="soft">Zyklustag.</span></h1>
          <p>Jeden Tag ab mittags. Aufgefallen ist<br>es uns erst beim Neuaufbau.</p>
          <div class="frei"></div>
          <div class="hinweis">Das neue Reel erklärt, warum</div>
        </div>
      </div>"""),

    ("04-selbsttest", f"""
      <div class="story sand">
        {wave(1080, 1920, 1700, 56, 9, 1).replace('<svg', '<svg class="wave"', 1)}
        <div class="pad">
          {BRAND}
          <div class="eyebrow">Selbsttest</div>
          <h1>Prüf deine Zyklus-App<br><span class="soft">in 10 Sekunden.</span></h1>
          <div class="schritte">
            <div class="schritt"><div class="n">1</div>
              <div>Morgens auf den Zyklustag schauen.</div></div>
            <div class="schritt"><div class="n">2</div>
              <div>Nachmittags noch einmal – ohne dass ein Tag vergangen ist.</div></div>
          </div>
          <div class="merksatz">Springt die Zahl,<br>rechnet sie falsch.</div>
          <div class="frei"></div>
          <div class="hinweis">Warum das passiert: Reel im Feed</div>
        </div>
      </div>"""),

    # --- Tag 3 (Freitag, kein Beitragstag) ---
    # Ohne neuen Feed-Beitrag haben Stories eine andere Aufgabe: eigenstaendig
    # nuetzlich sein und den Samstagsbeitrag vorbereiten.

    ("05-zyklustag-eins", f"""
      <div class="story">
        {wave(1080, 1920, 1700, 56, 9, 1).replace('<svg', '<svg class="wave"', 1)}
        <div class="pad">
          {BRAND}
          <div class="eyebrow">Wissen</div>
          <h1>Zyklustag 1 ist der<br>erste Tag <span class="soft">richtiger<br>Blutung.</span></h1>
          <p>Schmierblutung davor zählt nach der üblichen
             Konvention nicht mit. Trägst du sie als Start ein,
             verschiebt sich dein ganzer Zyklus um ein bis zwei
             Tage – und mit ihm Phase, Plan und Prognose.</p>
          <div class="merksatz">Das kann keine App<br>für dich entscheiden.</div>
          <div class="frei"></div>
          <div class="hinweis">Gilt für Rhythmus genauso</div>
        </div>
      </div>"""),

    ("06-morgen-evidenz", f"""
      <div class="story grad">
        {wave(1080, 1920, 1700, 56, 9, 1).replace('<svg', '<svg class="wave"', 1)}
        <div class="pad">
          {BRANDW}
          <div class="eyebrow">Morgen im Feed</div>
          <h1>Was zyklusgesteuertes<br>Training wirklich belegt.<br><span class="soft">Und was nicht.</span></h1>
          <p>Sechs Karten. Ohne Hype,<br>mit Blick in die Studienlage.</p>
          <div class="frei"></div>
          <div class="hinweis">Samstag</div>
        </div>
      </div>"""),

    # --- Veroeffentlichung im App Store, 05.09.2026 ---
    # Drei Stories, absichtlich in dieser Reihenfolge: erst die Nachricht,
    # dann der Weg zur App (die Store-Suche zeigt sie in den ersten Tagen noch
    # nicht), dann das, was sich NICHT aendert. Story 07 wandert danach ins
    # Highlight „Start" -- sie ist die erste Antwort auf „Gibt es das als App?".

    ("07-im-app-store", f"""
      <div class="story grad">
        {wave(1080, 1920, 1700, 56, 9, 1).replace('<svg', '<svg class="wave"', 1)}
        <div class="pad">
          {BRANDW}
          <div class="eyebrow">Seit heute</div>
          <h1>Rhythmus ist<br>im <span class="soft">App Store.</span></h1>
          <p>Kostenlos, ohne Konto, ohne Werbung.<br>Genau wie im Browser.</p>
          <div class="frei"></div>
          <div class="hinweis">👆 Link antippen</div>
        </div>
      </div>"""),

    ("08-noch-nicht-findbar", f"""
      <div class="story dark">
        {wave(1080, 1920, 1700, 56, 9, 1).replace('<svg', '<svg class="wave"', 1)}
        <div class="pad">
          {BRANDW}
          <div class="eyebrow">Kleiner Haken</div>
          <h1>Die Suche findet<br>uns noch <span class="soft">nicht.</span></h1>
          <p>Der App Store braucht ein paar Tage, bis eine
             neue App in der Suche auftaucht. Über den Link
             ist sie längst da.</p>
          <div class="schritte">
            <div class="schritt"><div class="n">1</div>
              <div>Link in dieser Story oder im Profil antippen.</div></div>
            <div class="schritt"><div class="n">2</div>
              <div>Oder rhythmus.app öffnen – von dort führt der Weg hin.</div></div>
          </div>
          <div class="frei"></div>
          <div class="url">rhythmus.app</div>
        </div>
      </div>"""),

    ("09-was-bleibt", f"""
      <div class="story sand">
        {wave(1080, 1920, 1700, 56, 9, 1).replace('<svg', '<svg class="wave"', 1)}
        <div class="pad">
          {BRAND}
          <div class="eyebrow">Was sich nicht ändert</div>
          <h1>Kostenlos heißt<br><span class="soft">weiterhin kostenlos.</span></h1>
          <div class="liste">
            <div class="li"><div class="d" style="background:var(--coral)"></div>Kein Konto, keine Registrierung</div>
            <div class="li"><div class="d" style="background:var(--orange)"></div>Keine Werbung, kein Abo</div>
            <div class="li"><div class="d" style="background:var(--blue)"></div>Daten bleiben auf deinem Gerät</div>
            <div class="li"><div class="d" style="background:var(--purple)"></div>Läuft vollständig offline</div>
          </div>
          <div class="merksatz">Android ist<br>in Vorbereitung.</div>
          <div class="frei"></div>
          <div class="hinweis">Die Web-App läuft weiter wie bisher</div>
        </div>
      </div>"""),


    # --- Tag 8 (Dienstag): Reel 04 „Was sammelt deine App?" ---

    ("10-was-weiss-deine-app", f"""
      <div class="story">
        {wave(1080, 1920, 1700, 56, 9, 1).replace('<svg', '<svg class="wave"', 1)}
        <div class="pad">
          {BRAND}
          <div class="eyebrow">Neu im Feed</div>
          <h1>Was deine App über<br>dich weiß, <span class="soft">steht<br>öffentlich.</span></h1>
          <p>Du musst nur wissen, wo. Dauert
             fünfzehn Sekunden.</p>
          <div class="frei"></div>
          <div class="hinweis">Das neue Reel zeigt es</div>
        </div>
      </div>"""),

    ("11-app-datenschutz", f"""
      <div class="story sand">
        {wave(1080, 1920, 1700, 56, 9, 1).replace('<svg', '<svg class="wave"', 1)}
        <div class="pad">
          {BRAND}
          <div class="eyebrow">Selbsttest</div>
          <h1>Drei Schritte,<br><span class="soft">fünfzehn Sekunden.</span></h1>
          <div class="schritte">
            <div class="schritt"><div class="n">1</div>
              <div>App Store öffnen, deine Zyklus-App suchen.</div></div>
            <div class="schritt"><div class="n">2</div>
              <div>Runterscrollen bis „App-Datenschutz“.</div></div>
            <div class="schritt"><div class="n">3</div>
              <div>Dort steht, was die App über dich erhebt.</div></div>
          </div>
          <div class="merksatz">Steht da „Keine Daten<br>erhoben“, geht nichts raus.</div>
          <div class="frei"></div>
          <div class="hinweis">Gilt für jede App, auch für unsere</div>
        </div>
      </div>"""),

]


# Ein Titelbild je Highlight. Farben aus den Zyklusphasen, damit die drei
# Kreise im Profil auf einen Blick unterscheidbar sind.
HIGHLIGHTS = [
    ("cover-start",   "#e8768c"),   # START   – coral
    ("cover-wissen",  "#5b93b0"),   # WISSEN  – blau, etwas dunkler fuer Kontrast
    ("cover-ehrlich", "#8b7ba8"),   # EHRLICH – violett
]


def main():
    if not os.path.exists(CHROME):
        sys.exit("Google Chrome nicht gefunden – Pfad in CHROME anpassen.")
    for name, html in STORIES:
        f = HERE / f"{name}.html"
        f.write_text(f"<!doctype html><meta charset='utf-8'><style>{CSS}"
                     f"body{{width:1080px;height:1920px}}</style>{html}", encoding="utf-8")
        out = OUT / f"{name}.png"
        subprocess.run([CHROME, "--headless", "--disable-gpu", "--hide-scrollbars",
                        "--force-device-scale-factor=1", "--window-size=1080,1920",
                        "--default-background-color=fdf8f5", "--virtual-time-budget=4000",
                        f"--screenshot={out}", f"file://{f}"], check=True, capture_output=True)
        print(f"  {out.name}  1080x1920")

    for name, farbe in HIGHLIGHTS:
        html = (f'<div class="cover" style="background:{farbe}">'
                f'<img src="{MARKW}"></div>')
        f = HERE / f"{name}.html"
        f.write_text(f"<!doctype html><meta charset='utf-8'><style>{CSS}"
                     f"body{{width:1080px;height:1920px}}</style>{html}", encoding="utf-8")
        out = OUT / f"{name}.png"
        subprocess.run([CHROME, "--headless", "--disable-gpu", "--hide-scrollbars",
                        "--force-device-scale-factor=1", "--window-size=1080,1920",
                        f"--default-background-color={farbe.lstrip('#')}",
                        "--virtual-time-budget=4000",
                        f"--screenshot={out}", f"file://{f}"], check=True, capture_output=True)
        print(f"  {out.name}  1080x1920  (Highlight-Titelbild)")

    print("\nFertig →", OUT)


if __name__ == "__main__":
    main()
