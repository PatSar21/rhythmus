#!/usr/bin/env python3
"""Baut die Instagram-Startkacheln fuer rhythmus.app.

Aufruf:  python3 build.py
Ergebnis: instagram/posts/*.png (1080x1350, 4:5) + profilbild.png (320x320)

Warum 4:5 und nicht quadratisch: Instagram zeigt das Profilraster in 3:4 hochkant
(gemessen: Zelle 315x420, object-fit cover). Ein 1:1-Bild verliert darin 25 % an den
Seiten. Bei 4:5 sind es nur 6,25 % (je 34 px) -- die liegen im Rand, nicht im Inhalt.
Alles Wichtige deshalb mindestens 96 px vom linken/rechten Bildrand entfernt halten.

Texte aendern: die Bloecke in TILES weiter unten. Danach das Skript neu laufen lassen.
"""
import base64, os, pathlib, subprocess, sys

HERE = pathlib.Path(__file__).resolve().parent
SRC = HERE / "src"
OUT = HERE / "posts"
CAR = OUT / "karussells"
FONTS = HERE.parent / "public" / "fonts"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

OUT.mkdir(exist_ok=True)
CAR.mkdir(exist_ok=True)

# ---------------------------------------------------------------- Assets ----

def b64(path: pathlib.Path) -> str:
    return base64.b64encode(path.read_bytes()).decode()

MARK = "data:image/png;base64," + b64(SRC / "mark.png")
WORD = "data:image/png;base64," + b64(SRC / "wordmark.png")
MARKW = "data:image/png;base64," + b64(SRC / "mark-white.png")

FONT_CSS = "".join(
    f"""@font-face{{font-family:Poppins;font-style:normal;font-weight:{w};
    src:url(data:font/woff2;base64,{b64(FONTS / f'poppins-{w}-latin.woff2')}) format('woff2');}}"""
    for w in (400, 500, 600)
)

# ---------------------------------------------------------------- Styles ----

BASE_CSS = FONT_CSS + """
*{margin:0;padding:0;box-sizing:border-box}
:root{
  --cream:#faf3ec; --logobg:#fdf8f5; --sand:#efe7de; --ink:#4a3b5c; --muted:#8a7d97;
  --coral:#e8768c; --orange:#f5b860; --blue:#6fa8c4; --purple:#8b7ba8;
  --line:rgba(74,59,92,.10);
}
html,body{width:100%;height:100%;overflow:hidden}
body{font-family:Poppins,-apple-system,sans-serif;color:var(--ink);
     -webkit-font-smoothing:antialiased}
.tile{position:relative;width:1080px;height:1350px;overflow:hidden;
      background:var(--logobg);display:flex;flex-direction:column}
.pad{position:absolute;inset:118px 96px;display:flex;flex-direction:column}
.mark{background:url('%MARK%') center/contain no-repeat}
.word{background:url('%WORD%') center/contain no-repeat}
.tile.grad .mark{background-image:url('%MARKW%')}

/* Kopfzeile der Textkacheln */
.head{display:flex;align-items:center;gap:22px}
.head .mark{width:76px;height:75px}
.head .name{font-weight:500;font-size:34px;letter-spacing:.02em}

.body{flex:1;display:flex;flex-direction:column;justify-content:center}
.eyebrow{font-size:26px;font-weight:500;letter-spacing:.22em;text-transform:uppercase;
         color:var(--coral);margin-bottom:34px}
h1{font-size:88px;font-weight:600;line-height:1.06;letter-spacing:-.02em}
h1 .soft{color:var(--muted);font-weight:400}
p{font-size:40px;line-height:1.45;color:#6b5f79;margin-top:40px;max-width:830px}
.foot{font-size:28px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}

/* Deko-Welle */
.wave{position:absolute;left:0;right:0;pointer-events:none}

/* dunkle Variante */
.tile.dark{background:var(--ink);color:var(--logobg)}
.tile.dark p{color:rgba(253,248,245,.72)}
.tile.dark .foot{color:rgba(253,248,245,.55)}
.tile.dark .eyebrow{color:var(--orange)}

/* Farbverlauf-Variante */
.tile.grad{background:linear-gradient(135deg,#e8768c 0%,#c97b9f 45%,#8b7ba8 100%);
           color:#fff}
.tile.grad p{color:rgba(255,255,255,.86)}
.tile.grad .foot{color:rgba(255,255,255,.7)}
.tile.grad .eyebrow{color:rgba(255,255,255,.85)}

/* Phasenliste */
.phases{display:flex;flex-direction:column;gap:34px;margin-top:56px}
.phase{display:flex;align-items:center;gap:30px}
.swatch{width:62px;height:62px;border-radius:50%;flex:none}
.phase .l{font-size:44px;font-weight:500}
.phase .r{font-size:31px;color:var(--muted);margin-left:auto}

/* Featureliste */
.feats{display:grid;grid-template-columns:1fr 1fr;gap:34px 46px;margin-top:56px}
.feat{font-size:37px;font-weight:400;display:flex;align-items:center;gap:20px;color:#5c5069}
.feat .d{width:16px;height:16px;border-radius:50%;flex:none}
""".replace("%MARK%", MARK).replace("%WORD%", WORD).replace("%MARKW%", MARKW)

# Zusatzstile nur fuer die Karussells (mehrere Slides pro Beitrag).
BASE_CSS += """
/* Slide-Zaehler oben rechts, auf Hoehe der Kopfzeile */
.count{position:absolute;top:118px;right:96px;font-size:27px;font-weight:500;
       color:var(--muted);letter-spacing:.06em}
.tile.dark .count{color:rgba(253,248,245,.52)}
.tile.grad .count{color:rgba(255,255,255,.7)}

/* Zweite Ueberschriftgroesse: Inhaltsslides tragen weniger Wucht als der Hook */
.h2{font-size:62px;font-weight:600;line-height:1.13;letter-spacing:-.015em}
.lead{font-size:45px;line-height:1.42;color:#5c5069;margin-top:34px;max-width:848px}
.tile.dark .lead{color:rgba(253,248,245,.78)}
.tile.grad .lead{color:rgba(255,255,255,.88)}

/* Aufzaehlung mit Markenpunkten */
.list{display:flex;flex-direction:column;gap:32px;margin-top:50px}
.li{display:flex;gap:26px;align-items:flex-start;font-size:38px;line-height:1.35;
    color:#5c5069;max-width:830px}
.li .d{width:17px;height:17px;border-radius:50%;flex:none;margin-top:16px}
/* Textkoerper eines Listenpunkts als EIN Flex-Element. Ohne das wird ein
   fett gesetzter Begriff am Anfang zum eigenen Element und der Rest bricht
   mit falschem Einzug um. */
.li .t{flex:1}
.tile.dark .li{color:rgba(253,248,245,.8)}

/* Hinweiskasten – das ⚠ aus den Gesundheitsdokumenten als Bildelement */
.flagbox{margin-top:46px;padding:36px 40px;border-radius:30px;
         background:rgba(232,118,140,.10);border:2px solid rgba(232,118,140,.30);
         font-size:35px;line-height:1.42;color:#5c5069;max-width:848px}
.tile.dark .flagbox{background:rgba(245,184,96,.13);border-color:rgba(245,184,96,.36);
                    color:rgba(253,248,245,.86)}
.flagbox b{font-weight:600}
"""


def wave_svg(width, height, stroke=7, opacity=".28", y=None, amp=None):
    """Weiche Sinuslinie im Markenverlauf – als Deko-Element."""
    y = height * 0.5 if y is None else y
    amp = height * 0.09 if amp is None else amp
    seg = width / 4
    d = f"M -40 {y:.0f}"
    for i in range(5):
        x0 = -40 + seg * i
        d += (f" C {x0 + seg * .35:.0f} {y - amp * (1 if i % 2 == 0 else -1):.0f},"
              f" {x0 + seg * .65:.0f} {y - amp * (1 if i % 2 == 0 else -1):.0f},"
              f" {x0 + seg:.0f} {y:.0f}")
    return f"""<svg class="wave" width="{width}" height="{height}" viewBox="0 0 {width} {height}"
      style="top:0;height:{height}px" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="wg" x1="0" x2="1">
        <stop offset="0" stop-color="#6fa8c4"/><stop offset=".33" stop-color="#e8768c"/>
        <stop offset=".66" stop-color="#f5b860"/><stop offset="1" stop-color="#8b7ba8"/>
      </linearGradient></defs>
      <path d="{d}" fill="none" stroke="url(#wg)" stroke-width="{stroke}"
            stroke-linecap="round" opacity="{opacity}"/></svg>"""


HEAD = """<div class="head"><div class="mark"></div><div class="name">rhythmus</div></div>"""

# ----------------------------------------------------------------- Inhalt ---
# Reihenfolge = so, wie das Profil spaeter aussieht (Zeile 1 oben links beginnend).
# Die ersten drei Kacheln entstehen aus dem Panorama und stehen nicht in dieser Liste.

TILES = [
    # ---- Zeile 2 ----
    ("04-was-ist-rhythmus", "", f"""
      <div class="tile">{wave_svg(1080, 1350, 7, ".16", y=1205, amp=46)}
        <div class="pad">{HEAD}
          <div class="body">
            <div class="eyebrow">Was ist Rhythmus</div>
            <h1>Zyklus, Training,<br>Essen. <span class="soft">Mit Belegen.</span></h1>
            <p>Dein Zyklus, dein Trainingsplan und Rezepte an einem Ort. Zu jeder Phase
               steht, was die Forschung weiß, mit Quelle. Gesteuert wird nach deinem
               Befinden, nicht nach dem Kalender.</p>
          </div>
          <div class="foot">rhythmus – dein zyklus. dein rhythmus.</div>
        </div>
      </div>"""),

    ("05-vier-phasen", "", f"""
      <div class="tile" style="background:var(--sand)">
        <div class="pad">{HEAD}
          <div class="body">
            <h1>Vier Phasen.<br><span class="soft">Was bekannt ist.</span></h1>
            <div class="phases">
              <div class="phase"><div class="swatch" style="background:var(--coral)"></div>
                <div class="l">Menstruation</div><div class="r">Hormone niedrig</div></div>
              <div class="phase"><div class="swatch" style="background:var(--orange)"></div>
                <div class="l">Follikelphase</div><div class="r">Östrogen steigt</div></div>
              <div class="phase"><div class="swatch" style="background:var(--blue)"></div>
                <div class="l">Eisprung</div><div class="r">LH-Spitze</div></div>
              <div class="phase"><div class="swatch" style="background:var(--purple)"></div>
                <div class="l">Lutealphase</div><div class="r">Progesteron steigt</div></div>
            </div>
          </div>
        </div>
      </div>"""),

    ("06-ohne-konto", "", f"""
      <div class="tile dark">{wave_svg(1080, 1350, 7, ".30", y=1195, amp=48)}
        <div class="pad">{HEAD}
          <div class="body">
            <div class="eyebrow">Datenschutz</div>
            <h1>Kein Konto.<br>Kein Server.<br>Keine <span style="color:#b9a9c9">Werbung.</span></h1>
            <p>Du startest ohne Registrierung. Alles bleibt lokal auf deinem Gerät –
               und lässt sich mit einem Tipp sichern oder löschen.</p>
          </div>
          <div class="foot">kostenlos · werbefrei · offline</div>
        </div>
      </div>"""),

    # ---- Zeile 3 ----
    ("07-funktionen", "", f"""
      <div class="tile">
        <div class="pad">{HEAD}
          <div class="body">
            <h1>Alles an<br>einem <span class="soft">Ort.</span></h1>
            <div class="feats">
              <div class="feat"><div class="d" style="background:var(--coral)"></div>Zykluskalender</div>
              <div class="feat"><div class="d" style="background:var(--orange)"></div>Energie-Check-in</div>
              <div class="feat"><div class="d" style="background:var(--blue)"></div>Trainingsplan</div>
              <div class="feat"><div class="d" style="background:var(--purple)"></div>Symptomtagebuch</div>
              <div class="feat"><div class="d" style="background:var(--coral)"></div>Mahlzeiten &amp; Einkauf</div>
              <div class="feat"><div class="d" style="background:var(--orange)"></div>Wissen mit Quellen</div>
              <div class="feat"><div class="d" style="background:var(--blue)"></div>Zyklusbericht als PDF</div>
              <div class="feat"><div class="d" style="background:var(--purple)"></div>Datensicherung</div>
            </div>
          </div>
          <div class="foot">deutsch · english · español</div>
        </div>
      </div>"""),

    ("08-ehrlich", "", f"""
      <div class="tile" style="background:var(--sand)">
        {wave_svg(1080, 1350, 7, ".18", y=1225, amp=44)}
        <div class="pad">{HEAD}
          <div class="body">
            <div class="eyebrow">Haltung</div>
            <h1>Ehrlich statt<br><span class="soft">Hype.</span></h1>
            <p>Die Studienlage zu zyklusgesteuertem Training ist dünn und uneinheitlich.
               Rhythmus verspricht deshalb nichts – es hilft dir, Belastung nach deinem
               Befinden zu steuern und dranzubleiben.</p>
          </div>
          <div class="foot">autoregulation statt versprechen</div>
        </div>
      </div>"""),

    ("09-los-gehts", "", f"""
      <div class="tile grad">{wave_svg(1080, 1350, 8, ".35", y=1170, amp=50)}
        <div class="pad">
          <div class="head"><div class="mark"></div><div class="name">rhythmus</div></div>
          <div class="body">
            <h1>Fang heute<br>an.</h1>
            <p>Im Browser öffnen, „Los geht’s“ tippen, fertig.
               Kein Download nötig, kein Konto.</p>
          </div>
          <div class="foot" style="font-size:34px;letter-spacing:.04em;text-transform:none">
            rhythmus.app</div>
        </div>
      </div>"""),
]

# --------------------------------------------------------- Karussells -------
# Mehrteilige Beitraege (Slide 1 ist das, was im Raster zu sehen ist).
# Texte aendern: hier. Ausgabe landet in posts/karussells/<ordner>/.
#
# Aufbau ist bei allen dreien gleich:
#   Slide 1  Hook        – die Behauptung, die zum Weiterwischen zwingt
#   Mitte    Beleg       – was stimmt, was nicht stimmt, was daraus folgt
#   Letzte   Abbinder    – Farbverlauf, ein Satz, rhythmus.app

CAROUSELS = [

    # ============================================== K1 – Evidenz (6 Slides) ==
    ("k1-evidenz", [

        ("k1-01-hook", f"""
          <div class="tile">{wave_svg(1080, 1350, 7, ".16", y=1210, amp=46)}
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Haltung</div>
                <h1>Was Zyklus-<br>Training wirklich<br><span class="soft">belegt.</span></h1>
                <p>Und was einfach nur gut klingt.</p>
              </div>
              <div class="foot">6 slides · wisch weiter →</div>
            </div>
          </div>"""),

        ("k1-02-versprechen", f"""
          <div class="tile" style="background:var(--sand)">
            <div class="count">2/6</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Das Versprechen</div>
                <div class="h2">„Trainiere im Einklang<br>mit deinen Hormonen.“</div>
                <div class="lead">Follikelphase: schwer heben. Lutealphase: schonen.
                   So steht es in fast jedem Beitrag zum Thema – meist ohne eine
                   einzige Quelle.</div>
              </div>
              <div class="foot">was überall behauptet wird</div>
            </div>
          </div>"""),

        ("k1-03-studienlage", f"""
          <div class="tile dark">
            <div class="count">3/6</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Die Studienlage</div>
                <div class="h2">Die Daten geben<br>das nicht her.</div>
                <div class="lead">Übersichtsarbeiten finden keine einheitliche Wirkung
                   der Zyklusphase auf Kraft und Leistung. Die Effekte sind klein, die
                   Studien meist auch – und die Phase wird oft geschätzt statt gemessen.</div>
              </div>
              <div class="foot">quellen: rhythmus.app/wissen</div>
            </div>
          </div>"""),

        ("k1-04-was-stimmt", f"""
          <div class="tile">
            <div class="count">4/6</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Was trotzdem stimmt</div>
                <div class="h2">Dein Befinden<br>schwankt. Messbar.</div>
                <div class="lead">Schlaf, Ruhepuls, Motivation, Schmerz – das verändert
                   sich über den Zyklus. Dafür brauchst du keine Hormontheorie.
                   Das merkst du selbst.</div>
              </div>
              <div class="foot">beobachtung schlägt behauptung</div>
            </div>
          </div>"""),

        ("k1-05-daraus", f"""
          <div class="tile" style="background:var(--sand)">
            <div class="count">5/6</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Was wir daraus machen</div>
                <div class="h2">Deine Phase erklärt<br>den Plan.</div>
                <div class="lead">Rhythmus fragt jeden Tag, wie es dir geht, und sagt
                   dir, wenn deine Energie mehrere Tage niedrig war. Ändern tust
                   du den Plan selbst. Deine Phase steht daneben und erklärt, was
                   dort bekannt ist.</div>
              </div>
              <div class="foot">belastung nach befinden</div>
            </div>
          </div>"""),

        ("k1-06-abbinder", f"""
          <div class="tile grad">{wave_svg(1080, 1350, 8, ".34", y=1175, amp=50)}
            <div class="count">6/6</div>
            <div class="pad">{HEAD}
              <div class="body">
                <h1>Wir versprechen<br>dir nichts.</h1>
                <div class="lead">Wir helfen dir, dranzubleiben.</div>
              </div>
              <div class="foot" style="font-size:34px;letter-spacing:.04em;text-transform:none">
                rhythmus.app</div>
            </div>
          </div>"""),
    ]),

    # =============================================== K2 – Wasser (5 Slides) ==
    ("k2-wasser", [

        ("k2-01-hook", f"""
          <div class="tile">{wave_svg(1080, 1350, 7, ".16", y=1210, amp=46)}
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Vor der Periode</div>
                <h1>Die Waage lügt.<br>Eine Woche<br><span class="soft">im Monat.</span></h1>
                <p>Warum du vor der Periode schwerer wirst, ohne zugenommen zu haben.</p>
              </div>
              <div class="foot">5 slides · wisch weiter →</div>
            </div>
          </div>"""),

        ("k2-02-was-passiert", f"""
          <div class="tile" style="background:var(--sand)">
            <div class="count">2/5</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Was passiert</div>
                <div class="h2">Wasser, nicht Fett.</div>
                <div class="lead">In der zweiten Zyklushälfte bindet dein Körper mehr
                   Wasser. Ein bis zwei Kilo sind normal – dein Körperfett hat sich in
                   dieser Woche nicht verändert.</div>
                <div class="flagbox"><b>⚠ Sehr individuell.</b> Manche merken davon
                   nichts, andere zwei Kilo. Beides ist unauffällig.</div>
              </div>
            </div>
          </div>"""),

        ("k2-03-warum-wichtig", f"""
          <div class="tile dark">
            <div class="count">3/5</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Warum das zählt</div>
                <div class="h2">Genau dann hören<br>die meisten auf.</div>
                <div class="lead">Du trainierst seit Wochen sauber, die Waage geht hoch,
                   und du schließt daraus, dass es nicht funktioniert. Dabei hat sich nur
                   dein Wasserhaushalt verschoben.</div>
              </div>
              <div class="foot">der teuerste denkfehler im training</div>
            </div>
          </div>"""),

        ("k2-04-stattdessen", f"""
          <div class="tile">
            <div class="count">4/5</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Was stattdessen hilft</div>
                <div class="h2">Vergleiche Phase<br>mit Phase.</div>
                <div class="list">
                  <div class="li"><div class="d" style="background:var(--coral)"></div>
                    Nicht Tag für Tag wiegen, sondern Zyklus für Zyklus – immer an
                    derselben Stelle.</div>
                  <div class="li"><div class="d" style="background:var(--orange)"></div>
                    In der Woche vor der Periode die Waage einfach stehen lassen.</div>
                  <div class="li"><div class="d" style="background:var(--blue)"></div>
                    Kraftwerte, Umfänge und Schlaf sagen mehr als das Gewicht.</div>
                </div>
              </div>
            </div>
          </div>"""),

        ("k2-05-abbinder", f"""
          <div class="tile grad">{wave_svg(1080, 1350, 8, ".34", y=1175, amp=50)}
            <div class="count">5/5</div>
            <div class="pad">{HEAD}
              <div class="body">
                <h1>Rhythmus vergleicht<br>Zyklus mit Zyklus.</h1>
                <div class="lead">Immer an derselben Stelle.</div>
              </div>
              <div class="foot" style="font-size:34px;letter-spacing:.04em;text-transform:none">
                rhythmus.app</div>
            </div>
          </div>"""),
    ]),

    # ================================================ K3 – RED-S (6 Slides) ==
    ("k3-reds", [

        ("k3-01-hook", f"""
          <div class="tile dark">{wave_svg(1080, 1350, 7, ".30", y=1200, amp=48)}
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Wichtig</div>
                <h1>Deine Periode<br>bleibt aus?<br><span style="color:#f5b860">Das ist kein<br>Fortschritt.</span></h1>
              </div>
              <div class="foot">6 slides · wisch weiter →</div>
            </div>
          </div>"""),

        ("k3-02-name", f"""
          <div class="tile">
            <div class="count">2/6</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Es hat einen Namen</div>
                <div class="h2">RED-S: relativer<br>Energiemangel im Sport.</div>
                <div class="lead">Der Fachbegriff für einen Zustand, in dem dein Körper
                   über längere Zeit weniger Energie bekommt, als Training und
                   Grundumsatz zusammen brauchen.</div>
              </div>
            </div>
          </div>"""),

        ("k3-03-was-passiert", f"""
          <div class="tile" style="background:var(--sand)">
            <div class="count">3/6</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Was dann passiert</div>
                <div class="h2">Dein Körper spart –<br>zuerst am Zyklus.</div>
                <div class="lead">Was gerade nicht überlebenswichtig ist, wird
                   heruntergefahren. Die Regelblutung verschwindet oft zuerst.
                   Knochendichte, Immunsystem und Leistung folgen.</div>
              </div>
            </div>
          </div>"""),

        ("k3-04-zeichen", f"""
          <div class="tile">
            <div class="count">4/6</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Warnzeichen</div>
                <div class="h2">Woran du es merkst.</div>
                <div class="list">
                  <div class="li"><div class="d" style="background:var(--coral)"></div>
                    Die Periode bleibt aus oder wird unregelmäßig.</div>
                  <div class="li"><div class="d" style="background:var(--orange)"></div>
                    Dauermüdigkeit, und die Leistung fällt trotz mehr Training.</div>
                  <div class="li"><div class="d" style="background:var(--blue)"></div>
                    Infekte häufen sich, Verletzungen heilen langsamer.</div>
                  <div class="li"><div class="d" style="background:var(--purple)"></div>
                    Schienbein- oder Knochenschmerzen ohne klaren Auslöser.</div>
                </div>
              </div>
            </div>
          </div>"""),

        ("k3-05-abklaeren", f"""
          <div class="tile" style="background:var(--sand)">
            <div class="count">5/6</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Keine Diagnose</div>
                <div class="h2">Das gehört ärztlich<br>abgeklärt.</div>
                <div class="flagbox"><b>⚠ Drei Monate ohne Periode</b> sind ein Fall für
                   die gynäkologische Praxis – auch wenn du dich gut fühlst. Rhythmus
                   stellt keine Diagnosen und ersetzt keine Behandlung.</div>
              </div>
            </div>
          </div>"""),

        ("k3-06-abbinder", f"""
          <div class="tile grad">{wave_svg(1080, 1350, 8, ".34", y=1175, amp=50)}
            <div class="count">6/6</div>
            <div class="pad">{HEAD}
              <div class="body">
                <h1>Rhythmus sagt<br>dir Bescheid.</h1>
                <div class="lead">Wenn deine Periode ausbleibt. Und wohin
                   du damit gehst.</div>
              </div>
              <div class="foot" style="font-size:34px;letter-spacing:.04em;text-transform:none">
                rhythmus.app</div>
            </div>
          </div>"""),
    ]),

    # ---- K4: Zykluslaenge und Eisprung -------------------------------------
    # Traegt den Artikel /wissen/wie-lang-ist-ein-normaler-zyklus/. Der Beitrag
    # erklaert nebenbei, warum die App den Eisprung rueckwaerts rechnet - das
    # ist ein echtes Unterscheidungsmerkmal und keine Behauptung ueber andere.
    ("k4-zykluslaenge", [

        ("k4-01-hook", f"""
          <div class="tile">{wave_svg(1080, 1350, 7, ".16", y=1210, amp=46)}
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Eisprung</div>
                <h1>Tag 14?<br>Für die<br><span class="soft">wenigsten.</span></h1>
                <p>Warum die bekannteste Zyklusregel meistens danebenliegt.</p>
              </div>
              <div class="foot">6 slides · wisch weiter →</div>
            </div>
          </div>"""),

        ("k4-02-regel", f"""
          <div class="tile" style="background:var(--sand)">
            <div class="count">2/6</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Die Faustregel</div>
                <div class="h2">28 Tage,<br>Eisprung an Tag 14.</div>
                <div class="lead">So steht es in fast jeder Erklärung. Das ist ein
                   Lehrbuchbeispiel – kein Durchschnitt, den du bei dir erwarten
                   solltest. Zyklen zwischen 21 und 35 Tagen gelten als unauffällig.</div>
              </div>
            </div>
          </div>"""),

        ("k4-03-haelften", f"""
          <div class="tile dark">
            <div class="count">3/6</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Der Denkfehler</div>
                <div class="h2">Die eine Hälfte<br>schwankt. Die<br>andere kaum.</div>
                <div class="list">
                  <div class="li"><div class="d" style="background:var(--orange)"></div>
                    <span class="t"><b>Follikelphase</b> – Periode bis Eisprung. Die variable Hälfte:
                    Sie wird länger oder kürzer.</span></div>
                  <div class="li"><div class="d" style="background:var(--purple)"></div>
                    <span class="t"><b>Lutealphase</b> – Eisprung bis Periode. Über Zyklen hinweg
                    deutlich konstanter, meist 12 bis 14 Tage.</span></div>
                </div>
              </div>
              <div class="foot">vorwärts zählen rechnet an der falschen stelle</div>
            </div>
          </div>"""),

        ("k4-04-rechnung", f"""
          <div class="tile">
            <div class="count">4/6</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Die bessere Schätzung</div>
                <div class="h2">Rechne vom<br>Ende her.</div>
                <div class="lead">Rechne vom Beginn der <b>nächsten</b> Periode zurück,
                   nicht von der letzten vorwärts. Bei einem 32-Tage-Zyklus liegt der
                   Eisprung dann eher um Tag 18 als um Tag 14 – die Vorwärtsrechnung
                   läge vier Tage daneben.</div>
              </div>
              <div class="foot">genau so rechnet rhythmus</div>
            </div>
          </div>"""),

        ("k4-05-grenzen", f"""
          <div class="tile" style="background:var(--sand)">
            <div class="count">5/6</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Was das nicht ist</div>
                <div class="h2">Eine Schätzung<br>bleibt eine<br>Schätzung.</div>
                <div class="lead">Den tatsächlichen Zeitpunkt zeigen nur Messungen –
                   Ovulationstests oder Basaltemperatur.</div>
                <div class="flagbox"><b>⚠ Nicht zur Verhütung.</b> Keine dieser
                   Rechnungen ist dafür geeignet. Auch unsere nicht.</div>
              </div>
            </div>
          </div>"""),

        ("k4-06-abbinder", f"""
          <div class="tile grad">{wave_svg(1080, 1350, 8, ".34", y=1175, amp=50)}
            <div class="count">6/6</div>
            <div class="pad">{HEAD}
              <div class="body">
                <h1>Rhythmus rechnet<br>mit deinem Zyklus.</h1>
                <div class="lead">Ganzer Text mit Quellen auf der Website.</div>
              </div>
              <div class="foot" style="font-size:34px;letter-spacing:.04em;text-transform:none">
                rhythmus.app/wissen</div>
            </div>
          </div>"""),
    ]),

    # ---- K5: Eisen ----------------------------------------------------------
    # Traegt /wissen/eisen-periode-sport/. Wichtig: Der Beitrag raet zur
    # MESSUNG, nicht zur Einnahme. Eine Gesundheits-App, die zum Schlucken
    # raet, waere an dieser Stelle angreifbar - und fachlich falsch.
    ("k5-eisen", [

        ("k5-01-hook", f"""
          <div class="tile">{wave_svg(1080, 1350, 7, ".16", y=1210, amp=46)}
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Eisen</div>
                <h1>Müde?<br>Nimm nicht<br><span class="soft">einfach Eisen.</span></h1>
                <p>Der Bedarf ist real. Die Dose auf Verdacht trotzdem falsch.</p>
              </div>
              <div class="foot">5 slides · wisch weiter →</div>
            </div>
          </div>"""),

        ("k5-02-bedarf", f"""
          <div class="tile" style="background:var(--sand)">
            <div class="count">2/5</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Warum der Bedarf höher ist</div>
                <div class="h2">Jede Periode<br>kostet Eisen.</div>
                <div class="lead">Deshalb liegt die empfohlene Zufuhr für menstruierende
                   Frauen deutlich höher als für Männer. Kommt intensives Ausdauer­training
                   dazu, steigt das Risiko weiter – Sportlerinnen gelten ausdrücklich als
                   Risikogruppe.</div>
              </div>
            </div>
          </div>"""),

        ("k5-03-verdacht", f"""
          <div class="tile dark">
            <div class="count">3/5</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Warum trotzdem nicht raten</div>
                <div class="h2">Müdigkeit sagt<br>dir gar nichts.</div>
                <div class="lead">Sie kann von zu wenig Schlaf kommen, von zu wenig
                   Energie insgesamt, von der Schilddrüse – oder tatsächlich von Eisen.
                   Wer rät, behandelt womöglich das Falsche und übersieht die eigentliche
                   Ursache.</div>
                <div class="flagbox"><b>⚠ Zu viel ist nicht harmlos.</b> Der Körper hat
                   keinen wirksamen Weg, einen Überschuss wieder loszuwerden.</div>
              </div>
            </div>
          </div>"""),

        ("k5-04-ferritin", f"""
          <div class="tile">
            <div class="count">4/5</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Die richtige Reihenfolge</div>
                <div class="h2">Erst messen.<br>Dann ergänzen.</div>
                <div class="list">
                  <div class="li"><div class="d" style="background:var(--coral)"></div>
                    <span class="t"><b>Ferritin</b> bestimmen lassen – der Speicherwert. Hämoglobin
                    allein fällt erst, wenn die Speicher schon leer sind.</span></div>
                  <div class="li"><div class="d" style="background:var(--orange)"></div>
                    <span class="t">Dosis ärztlich festlegen lassen, nicht selbst.</span></div>
                  <div class="li"><div class="d" style="background:var(--blue)"></div>
                    <span class="t">Unabhängig davon: Vitamin C zur Mahlzeit hilft, Kaffee und Tee
                    eine Stunde davon trennen.</span></div>
                </div>
              </div>
            </div>
          </div>"""),

        ("k5-05-abbinder", f"""
          <div class="tile grad">{wave_svg(1080, 1350, 8, ".34", y=1175, amp=50)}
            <div class="count">5/5</div>
            <div class="pad">{HEAD}
              <div class="body">
                <h1>Wir empfehlen<br>dir kein Eisen.</h1>
                <div class="lead">Wir empfehlen dir einen Blutwert.</div>
              </div>
              <div class="foot" style="font-size:34px;letter-spacing:.04em;text-transform:none">
                rhythmus.app/wissen</div>
            </div>
          </div>"""),
    ]),
    # ======================================= K6 – App Store (4 Slides) ======
    # Anlass: Rhythmus ist seit dem 05.09.2026 im App Store. Bewusst kurz --
    # eine Veroeffentlichung traegt keine sechs Karten, und der Kanal soll
    # nicht ploetzlich nach Werbung klingen. Slide 1 ist die Rasterkachel.
    ("k6-appstore", [

        ("k6-01-hook", f"""
          <div class="tile grad">{wave_svg(1080, 1350, 8, ".34", y=1175, amp=50)}
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Seit heute</div>
                <h1>Rhythmus ist<br>im <span class="soft">App Store.</span></h1>
                <p>Kostenlos, ohne Konto, ohne Werbung.</p>
              </div>
              <div class="foot">4 slides · wisch weiter →</div>
            </div>
          </div>"""),

        ("k6-02-was-bleibt", f"""
          <div class="tile" style="background:var(--sand)">
            <div class="count">2/4</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Was sich nicht ändert</div>
                <div class="h2">Kostenlos heißt<br>weiterhin kostenlos.</div>
                <div class="list">
                  <div class="li"><div class="d" style="background:var(--coral)"></div>
                    <div class="t">Kein Konto, keine Registrierung</div></div>
                  <div class="li"><div class="d" style="background:var(--orange)"></div>
                    <div class="t">Keine Werbung, kein Abo, keine Premium-Stufe</div></div>
                  <div class="li"><div class="d" style="background:var(--blue)"></div>
                    <div class="t">Deine Daten bleiben auf deinem Gerät</div></div>
                  <div class="li"><div class="d" style="background:var(--purple)"></div>
                    <div class="t">Funktioniert vollständig offline</div></div>
                </div>
              </div>
              <div class="foot">unverkäufliches liebhaberprojekt</div>
            </div>
          </div>"""),

        ("k6-03-drin", f"""
          <div class="tile">{wave_svg(1080, 1350, 7, ".16", y=1210, amp=46)}
            <div class="count">3/4</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Was drin ist</div>
                <div class="h2">Zyklus, Training<br>und Essen –<br>an einem Ort.</div>
                <div class="feats">
                  <div class="feat"><div class="d" style="width:17px;height:17px;
                    border-radius:50%;background:var(--coral)"></div>Zykluskalender</div>
                  <div class="feat"><div class="d" style="width:17px;height:17px;
                    border-radius:50%;background:var(--orange)"></div>Trainingsplan</div>
                  <div class="feat"><div class="d" style="width:17px;height:17px;
                    border-radius:50%;background:var(--blue)"></div>Mahlzeiten</div>
                  <div class="feat"><div class="d" style="width:17px;height:17px;
                    border-radius:50%;background:var(--purple)"></div>Symptome</div>
                </div>
                <div class="flagbox">Jede Gesundheitsangabe steht mit Quelle in der App –
                   anklickbar, direkt zur Studie. <b>Kein Medizinprodukt,
                   keine Verhütung.</b></div>
              </div>
            </div>
          </div>"""),

        ("k6-04-abbinder", f"""
          <div class="tile dark">{wave_svg(1080, 1350, 7, ".30", y=1195, amp=48)}
            <div class="count">4/4</div>
            <div class="pad">{HEAD}
              <div class="body">
                <h1>Suchen bringt<br>noch <span style="color:#b9a9c9">nichts.</span></h1>
                <div class="lead">Der Store braucht ein paar Tage, bis er neue Apps
                   in der Suche zeigt. Bis dahin führt der Link im Profil direkt hin –
                   oder rhythmus.app.</div>
                <div class="flagbox">Android ist in Vorbereitung. Im Browser läuft
                   Rhythmus schon jetzt auf jedem Gerät.</div>
              </div>
              <div class="foot" style="font-size:34px;letter-spacing:.04em;text-transform:none">
                rhythmus.app</div>
            </div>
          </div>"""),
    ]),

    # ---- K7: „Dein Muster" -------------------------------------------------
    # Traegt die Haltung als Werkstattgeschichte: Die eigene alte Auswertung
    # meldete fast immer ein Muster, auch wenn keines da war. Alle Zahlen sind
    # aus src/lib/muster.ts und der Simulation vom 27.09.2026 belegt.
    #
    # WICHTIG: 1.6.0 ist am 29.09.2026 nur im Web live. Play und Apple stehen
    # auf 1.5.6. Der Abbinder sagt deshalb „im Browser", nicht „in der App".
    ("k7-muster", [

        ("k7-01-hook", f"""
          <div class="tile">{wave_svg(1080, 1350, 7, ".16", y=1210, amp=46)}
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Aus der Werkstatt</div>
                <h1>Unsere Auswertung<br>fand fast immer<br><span class="soft">ein Muster.</span></h1>
                <p>Auch dann, wenn es gar keines gab.</p>
              </div>
              <div class="foot">6 slides · wisch weiter →</div>
            </div>
          </div>"""),

        ("k7-02-messung", f"""
          <div class="tile" style="background:var(--sand)">
            <div class="count">2/6</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Was wir gemessen haben</div>
                <div class="h2">84 bis 91 Prozent<br>Fehlalarm.</div>
                <div class="lead">Wir haben 300 erfundene Nutzerinnen ohne jedes
                   Muster durch unsere alte Auswertung geschickt. Bei fast allen
                   meldete sie eins. Zufall, Wochentage und Lücken in den
                   Einträgen reichen dafür schon aus.</div>
              </div>
              <div class="foot">simulation, 27.09.2026</div>
            </div>
          </div>"""),

        ("k7-03-warum", f"""
          <div class="tile dark">
            <div class="count">3/6</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Woran es lag</div>
                <div class="h2">Wer 48 Stellen absucht,<br>findet immer eine.</div>
                <div class="lead">Dazu kommt eine Falle im Kalender: 28 ist 4 mal 7.
                   Bei gleichmäßigen Zyklen fällt derselbe Zyklustag immer auf
                   denselben Wochentag. Aus einem Montagstief wird so ein
                   „Zyklusmuster“.</div>
              </div>
            </div>
          </div>"""),

        ("k7-04-sicherungen", f"""
          <div class="tile">
            <div class="count">4/6</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Was jetzt dagegen steht</div>
                <div class="h2">Vier Sicherungen.</div>
                <div class="list">
                  <div class="li"><div class="d" style="background:var(--coral)"></div>
                    Nur drei Stellen im Zyklus, vorher festgelegt.</div>
                  <div class="li"><div class="d" style="background:var(--orange)"></div>
                    Dein eigener Wochentagsschnitt wird herausgerechnet.</div>
                  <div class="li"><div class="d" style="background:var(--blue)"></div>
                    Gemeldet wird nur, was stärker ist als 98 von 100 zufällig
                    verschobenen Fassungen deiner Daten.</div>
                  <div class="li"><div class="d" style="background:var(--purple)"></div>
                    Und erst, wenn es zweimal in Folge trägt.</div>
                </div>
              </div>
            </div>
          </div>"""),

        ("k7-05-preis", f"""
          <div class="tile" style="background:var(--sand)">
            {wave_svg(1080, 1350, 7, ".18", y=1225, amp=44)}
            <div class="count">5/6</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Der Preis</div>
                <div class="h2">Jetzt schweigt sie oft.</div>
                <div class="lead">Frühestens nach vier Zyklen sagt sie überhaupt
                   etwas. Ein starkes Tief findet sie in 95 von 100 Fällen, ein
                   mittleres nur in gut der Hälfte.</div>
                <div class="flagbox"><b>⚠ Das ist gewollt.</b> Lieber ein echtes
                   Muster verpassen als eines erfinden.</div>
              </div>
            </div>
          </div>"""),

        ("k7-06-abbinder", f"""
          <div class="tile grad">{wave_svg(1080, 1350, 8, ".34", y=1175, amp=50)}
            <div class="count">6/6</div>
            <div class="pad">{HEAD}
              <div class="body">
                <h1>Lieber nichts sagen<br>als etwas erfinden.</h1>
                <div class="lead">„Dein Muster“ läuft im Browser und seit
                   heute auch in der Android-App. Für iPhone kommt es mit
                   dem nächsten Update.</div>
              </div>
              <div class="foot" style="font-size:34px;letter-spacing:.04em;text-transform:none">
                rhythmus.app</div>
            </div>
          </div>"""),
    ]),

    # ---- K8: „Gute Nachrichten" --------------------------------------------
    # Der freundliche Gegenpol zu K7. Gleiches Thema (was neu ist), anderer Ton.
    # Am 30.09.2026 an beiden Stores nachgemessen: Apple 1.6.0 (freigegeben
    # 29.09.), Play 1.6.0 (code 36), 20 Artikel in der Sitemap. Nichts hier
    # steht auf Verdacht.
    ("k8-gute-nachrichten", [

        ("k8-01-hook", f"""
          <div class="tile grad">{wave_svg(1080, 1350, 8, ".34", y=1180, amp=50)}
            <div class="pad">{HEAD}
              <div class="body">
                <h1>Gute Nachrichten.<br><span class="soft">Gleich mehrere.</span></h1>
                <p>Der September war ein guter Monat für Rhythmus.</p>
              </div>
              <div class="foot">5 slides · wisch weiter →</div>
            </div>
          </div>"""),

        ("k8-02-ueberall", f"""
          <div class="tile">
            <div class="count">2/5</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Endlich überall</div>
                <div class="h2">iPhone, Android,<br>Browser.</div>
                <div class="lead">Rhythmus ist jetzt in beiden Stores. Nicht mehr
                   nur im Testkanal, nicht mehr nur auf einem Gerät. Wer im Browser
                   angefangen hat, kann seine Daten mitnehmen.</div>
              </div>
              <div class="foot">kostenlos · ohne konto · ohne werbung</div>
            </div>
          </div>"""),

        ("k8-03-wissen", f"""
          <div class="tile" style="background:var(--sand)">
            <div class="count">3/5</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Neu in der App</div>
                <div class="h2">22 Artikel. Auch über<br>das Unausgesprochene.</div>
                <div class="list">
                  <div class="li"><div class="d" style="background:var(--coral)"></div>
                    Endometriose · PMDS · Perimenopause</div>
                  <div class="li"><div class="d" style="background:var(--orange)"></div>
                    Starke Regelblutung · Schmerzen beim Sex</div>
                  <div class="li"><div class="d" style="background:var(--blue)"></div>
                    Beckenboden · Herzinfarkt bei Frauen</div>
                  <div class="li"><div class="d" style="background:var(--purple)"></div>
                    Auf Deutsch, Englisch und Spanisch</div>
                </div>
              </div>
              <div class="foot">jede aussage mit quelle</div>
            </div>
          </div>"""),

        ("k8-04-muster", f"""
          <div class="tile">
            <div class="count">4/5</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Und „Dein Muster“</div>
                <div class="h2">Deine Daten,<br>ehrlich gelesen.</div>
                <div class="lead">Die App schaut, ob in deinen eigenen Einträgen
                   etwas an denselben Stellen im Zyklus wiederkehrt. Und sie sagt
                   nichts, solange sie sich nicht sicher ist.</div>
                <div class="flagbox">Wie wir dafür sorgen, dass da kein Zufall als
                   Muster durchgeht, steht im Beitrag davor.</div>
              </div>
            </div>
          </div>"""),

        ("k8-05-abbinder", f"""
          <div class="tile grad">{wave_svg(1080, 1350, 8, ".34", y=1175, amp=50)}
            <div class="count">5/5</div>
            <div class="pad">{HEAD}
              <div class="body">
                <h1>Und der Rest<br>bleibt, wie er war.</h1>
                <div class="lead">Kostenlos. Werbefrei. Kein Konto. Deine Einträge
                   bleiben auf deinem Gerät. Daran ändert sich nichts.</div>
              </div>
              <div class="foot" style="font-size:34px;letter-spacing:.04em;text-transform:none">
                rhythmus.app</div>
            </div>
          </div>"""),
    ]),

    # ---- K9: „Was wir über dich wissen" ------------------------------------
    # Aus 1.8.0, Punkt 4 des USP-Plans. Alles hier ist am 01.10.2026 im Code
    # nachgelesen: src/lib/netzprotokoll.ts (Kopfkommentar nennt die Grenzen
    # selbst), src/lib/datenInventar.ts, src/pages/DatenPage.tsx.
    # „Wir übertragen nichts" steht in jeder App. Das Besondere ist, dass man
    # es hier nachsehen kann -- und dass die Seite auch sagt, was sie NICHT sieht.
    ("k9-datenseite", [

        ("k9-01-hook", f"""
          <div class="tile">{wave_svg(1080, 1350, 7, ".16", y=1210, amp=46)}
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Neu in der App</div>
                <h1>„Wir speichern<br>nichts“ kann<br><span class="soft">jeder sagen.</span></h1>
                <p>Bei uns kannst du es nachsehen.</p>
              </div>
              <div class="foot">5 slides · wisch weiter →</div>
            </div>
          </div>"""),

        ("k9-02-inventar", f"""
          <div class="tile" style="background:var(--sand)">
            <div class="count">2/5</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Erstens</div>
                <div class="h2">Jeder Eintrag,<br>im Klartext.</div>
                <div class="lead">Eine Seite listet alles auf, was Rhythmus auf
                   deinem Gerät abgelegt hat. Nicht als Fachbegriff, sondern so,
                   dass man es lesen kann. Was wir selbst nicht zuordnen können,
                   steht trotzdem da, unter seinem technischen Namen.</div>
              </div>
              <div class="foot">profil → was wir über dich wissen</div>
            </div>
          </div>"""),

        ("k9-03-protokoll", f"""
          <div class="tile dark">
            <div class="count">3/5</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Zweitens</div>
                <div class="h2">Ein Protokoll<br>jeder Verbindung.</div>
                <div class="lead">Es startet vor dem ersten Bildschirm und
                   schreibt mit, welche Anfrage die App stellt, wohin und ob
                   Inhalt dabei war. Du siehst es live, während du die App
                   benutzt.</div>
              </div>
              <div class="foot">der inhalt selbst wird nicht gespeichert</div>
            </div>
          </div>"""),

        ("k9-04-grenzen", f"""
          <div class="tile">
            <div class="count">4/5</div>
            <div class="pad">{HEAD}
              <div class="body">
                <div class="eyebrow">Und drittens</div>
                <div class="h2">Was das Protokoll<br>nicht sieht.</div>
                <div class="list">
                  <div class="li"><div class="d" style="background:var(--coral)"></div>
                    Update-Abfragen der App an Apple und Google</div>
                  <div class="li"><div class="d" style="background:var(--orange)"></div>
                    Abrufe durch den Service Worker</div>
                  <div class="li"><div class="d" style="background:var(--blue)"></div>
                    Unser Hoster sieht beim Laden IP und Zeitpunkt</div>
                </div>
                <div class="flagbox">Das steht so auf derselben Seite. Eine
                   Übersicht, die ihre eigenen Lücken verschweigt, wäre keine.</div>
              </div>
            </div>
          </div>"""),

        ("k9-05-abbinder", f"""
          <div class="tile grad">{wave_svg(1080, 1350, 8, ".34", y=1175, amp=50)}
            <div class="count">5/5</div>
            <div class="pad">{HEAD}
              <div class="body">
                <h1>Nachsehen schlägt<br>vertrauen.</h1>
                <div class="lead">Profil → Was wir über dich wissen.
                   In der App und im Browser.</div>
              </div>
              <div class="foot" style="font-size:34px;letter-spacing:.04em;text-transform:none">
                rhythmus.app</div>
            </div>
          </div>"""),
    ]),

]


# ------------------------------------------------------------- Panorama -----
# 3240x1350 -> wird in die Kacheln 01/02/03 zerschnitten (Zeile 1 des Profils).

PANORAMA = f"""
  <div class="tile" style="width:3240px">
    {wave_svg(3240, 1350, 9, ".26", y=1215, amp=58)}
    <div style="position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr 1fr">
      <div style="display:flex;align-items:center;justify-content:center">
        <div style="font-size:52px;font-weight:400;letter-spacing:.30em;
                    text-transform:uppercase;color:var(--muted)">Dein Zyklus.</div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:34px">
        <div class="mark" style="width:604px;height:598px"></div>
        <div class="word" style="width:560px;height:117px"></div>
      </div>
      <div style="display:flex;align-items:center;justify-content:center">
        <div style="font-size:52px;font-weight:400;letter-spacing:.30em;
                    text-transform:uppercase;color:var(--muted)">Dein Rhythmus.</div>
      </div>
    </div>
  </div>"""

PROFIL = f"""
  <div class="tile" style="width:320px;height:320px;align-items:center;justify-content:center">
    <div class="mark" style="width:232px;height:230px;margin:auto"></div>
  </div>"""


# ------------------------------------------------------------------ Bau -----

def page(inner, w, h):
    return (f"<!doctype html><meta charset='utf-8'><style>{BASE_CSS}"
            f"body{{width:{w}px;height:{h}px}}</style>{inner}")


def shot(html, name, w, h, outdir=None):
    f = SRC / f"{name}.html"
    f.write_text(page(html, w, h), encoding="utf-8")
    out = SRC / f"{name}.png" if name == "panorama" else (outdir or OUT) / f"{name}.png"
    subprocess.run([CHROME, "--headless", "--disable-gpu", "--hide-scrollbars",
                    "--force-device-scale-factor=1", f"--window-size={w},{h}",
                    "--default-background-color=fdf8f5", "--virtual-time-budget=4000",
                    f"--screenshot={out}", f"file://{f}"],
                   check=True, capture_output=True)
    print(f"  {out.name}  {w}x{h}")
    return out


def main():
    if not os.path.exists(CHROME):
        sys.exit("Google Chrome nicht gefunden – Pfad in CHROME anpassen.")
    print("Panorama …")
    pan = shot(PANORAMA, "panorama", 3240, 1350)

    print("Panorama zerschneiden …")
    sys.path.insert(0, str(SRC))
    from png import load, save_rgb                       # noqa: E402
    w, h, ch, buf = load(str(pan))
    names = ["01-logo-links", "02-logo-mitte", "03-logo-rechts"]
    for i, nm in enumerate(names):
        x0 = i * 1080
        out = bytearray()
        for y in range(h):
            for x in range(x0, x0 + 1080):
                o = (y * w + x) * ch
                out += bytes([buf[o], buf[o + 1], buf[o + 2],
                              buf[o + 3] if ch == 4 else 255])
        save_rgb(str(OUT / f"{nm}.png"), 1080, 1350, out)
        print(f"  {nm}.png  1080x1350")

    print("Textkacheln …")
    for name, _, html in TILES:
        shot(html, name, 1080, 1350)

    print("Karussells …")
    for ordner, slides in CAROUSELS:
        ziel = CAR / ordner
        ziel.mkdir(exist_ok=True)
        for name, html in slides:
            shot(html, name, 1080, 1350, ziel)

    print("Profilbild …")
    shot(PROFIL, "profilbild", 320, 320)
    print("\nFertig →", OUT)


if __name__ == "__main__":
    main()
