#!/usr/bin/env python3
"""Reel 02 – „Der halbe Tag": der Zyklustag-Rechenfehler, erklaert.

Aufruf:  python3 reel02.py
Ergebnis: reels/out/reel-02-halber-tag.mp4

Nutzt dieselbe Kette wie reels.py (Seite -> capture.mjs -> encode) und importiert
Schriften, Logo und Wellenform von dort. Anders als Reel 01 zeigt dieses hier keine
App-Screenshots, sondern eine gebaute Erklaergrafik -- damit sich die beiden Beitraege
im Raster und im Feed unterscheiden.

Faktenlage (nachgeprueft im Code, nicht behauptet):
  alt  PC Dateien/rhythmus-app/src/pages/Today.tsx:54
       Math.round((Date.now() - start) / 86_400_000) + 1
  neu  rhythmus-v2/src/pages/Today.tsx:67
       differenceInCalendarDays(new Date(), start) + 1
  Der Zyklustag daneben rechnete schon immer mit Kalendertagen (cycle.ts:48).
  Ab 12:00 Uhr rundet die alte Formel auf und zeigt einen Tag zu viel.
"""
import pathlib, subprocess, sys

from reels import FONT_CSS, MARK, MARKW, wave, FRAMES, OUT, FPS, NODE, HERE

DAUER = 17.8
NAME = "reel-02-halber-tag"

# Szenengrenzen in Sekunden. Aendern heisst: auch DAUER anpassen.
SC = {
    "A": (0.00, 1.90),    # Hook
    "B": (1.90, 6.50),    # Die Uhr laeuft, eine Zahl springt
    "C": (6.50, 9.30),    # Warum
    "D": (9.30, 12.10),   # Warum es zaehlt
    "E": (12.10, 15.00),  # Selbsttest
    "F": (15.00, 17.80),  # Abbinder
}

CSS = FONT_CSS + """
*{margin:0;padding:0;box-sizing:border-box}
:root{--cream:#fdf8f5;--sand:#efe7de;--ink:#4a3b5c;--muted:#8a7d97;
      --coral:#e8768c;--orange:#f5b860;--blue:#6fa8c4;--purple:#8b7ba8;
      --line:rgba(74,59,92,.10)}
html,body{width:1080px;height:1920px;overflow:hidden;background:var(--cream)}
body{font-family:Poppins,sans-serif;color:var(--ink);-webkit-font-smoothing:antialiased}
.stage{position:relative;width:1080px;height:1920px;overflow:hidden}
#cream{position:absolute;inset:0;background:var(--cream)}
#wave{position:absolute;inset:0}
#grad{position:absolute;inset:0;opacity:0;
     background:linear-gradient(135deg,#e8768c 0%,#c97b9f 45%,#8b7ba8 100%)}
#brand{position:absolute;top:262px;left:0;right:0;display:flex;justify-content:center;
      align-items:center;gap:20px}
#brand img{width:66px;height:65px}
#brand span{font-size:32px;font-weight:500;letter-spacing:.02em}

.scene{position:absolute;left:80px;right:80px;top:0;bottom:0;opacity:0}
h1{font-size:90px;font-weight:600;line-height:1.08;letter-spacing:-.025em}
h1 .soft{color:var(--muted);font-weight:400}
.eyebrow{font-size:27px;font-weight:600;letter-spacing:.2em;text-transform:uppercase;
        color:var(--coral)}
.cap{font-size:44px;font-weight:500;line-height:1.32;text-align:center;color:#5c5069}

/* --- Szene B: Uhr, Tagesleiste, zwei Zahlen --- */
#datum{position:absolute;left:0;right:0;top:358px;text-align:center;font-size:29px;
      font-weight:500;letter-spacing:.16em;text-transform:uppercase;color:var(--muted)}
#uhr{position:absolute;left:0;right:0;top:422px;text-align:center;font-size:124px;
    font-weight:600;letter-spacing:-.01em;font-variant-numeric:tabular-nums}
#leiste{position:absolute;left:20px;right:20px;top:650px;height:14px;border-radius:9px;
       background:var(--sand)}
#mittag{position:absolute;top:-24px;width:4px;height:62px;border-radius:2px;
       background:var(--line)}
#marke{position:absolute;top:-13px;width:40px;height:40px;border-radius:50%;
      background:var(--coral);box-shadow:0 8px 22px -6px rgba(232,118,140,.8)}
.tick{position:absolute;top:34px;font-size:25px;color:var(--muted);
     transform:translateX(-50%)}
.zeile{position:absolute;left:20px;right:20px;height:172px;border-radius:34px;
      background:#fff;display:flex;align-items:center;padding:0 46px;
      box-shadow:0 2px 3px rgba(74,59,92,.04),0 22px 46px -28px rgba(74,59,92,.4)}
.zeile .l{font-size:44px;font-weight:500}
.zeile .v{margin-left:auto;font-size:76px;font-weight:600;letter-spacing:-.02em}
#z1{top:780px}
#z2{top:986px}
#z2.warn{background:#fdeef1;box-shadow:0 0 0 4px rgba(232,118,140,.5),
        0 22px 46px -28px rgba(232,118,140,.7)}
#z2.warn .v{color:var(--coral)}
#capB{position:absolute;left:0;right:0;top:1266px}

/* --- Szene C: die zwei Rechenwege --- */
#capC{position:absolute;left:0;right:0;top:1264px}
.weg{position:absolute;left:20px;right:20px;height:186px;border-radius:34px;
    background:#fff;padding:36px 46px;display:flex;flex-direction:column;
    justify-content:center;gap:10px;
    box-shadow:0 2px 3px rgba(74,59,92,.04),0 22px 46px -28px rgba(74,59,92,.4)}
.weg .k{font-size:42px;font-weight:600;display:flex;align-items:center;gap:18px}
.weg .s{font-size:34px;color:var(--muted)}
.zeichen{width:44px;height:44px;border-radius:50%;color:#fff;font-size:27px;
        display:flex;align-items:center;justify-content:center;flex:none}

/* --- Szene D: Phasenband --- */
.phasen{position:absolute;left:20px;right:20px;top:1108px;display:flex;gap:14px}
.pill{flex:1;height:96px;border-radius:26px;display:flex;align-items:center;
     justify-content:center;font-size:26px;font-weight:500;color:#fff;text-align:center;
     line-height:1.2;padding:0 8px}

/* --- Szene E: Selbsttest --- */
.schritt{display:flex;gap:26px;align-items:flex-start;font-size:42px;line-height:1.32;
        color:#5c5069}
.schritt .n{width:56px;height:56px;border-radius:50%;background:var(--sand);flex:none;
           display:flex;align-items:center;justify-content:center;font-size:30px;
           font-weight:600;color:var(--ink);margin-top:4px}

/* --- Szene F --- */
#endmark{position:absolute;top:262px;left:0;right:0;display:flex;justify-content:center;
        opacity:0}
#endmark img{width:78px;height:77px}
#sceneF{color:#fff}
#sceneF .lead{margin-top:40px;font-size:46px;line-height:1.4;color:rgba(255,255,255,.88)}
#sceneF .url{margin-top:56px;font-size:44px;font-weight:500;opacity:0}
"""


def build_html():
    ticks = "".join(
        f'<div class="tick" style="left:{h/24*100:.4f}%">{h:02d}</div>'
        for h in (0, 6, 12, 18, 24))
    phasen = "".join(
        f'<div class="pill" style="background:var(--{c})">{n}</div>'
        for c, n in (("coral", "Menstruation"), ("orange", "Follikel"),
                     ("blue", "Eisprung"), ("purple", "Luteal")))

    return f"""<!doctype html><meta charset="utf-8"><style>{CSS}</style>
<div class="stage">
  <div id="cream"></div>
  <div id="wave">{wave(1080, 1920, 1690, 58, 9, 1)}</div>
  <div id="grad"></div>
  <div id="brand"><img src="{MARK}"><span>rhythmus</span></div>

  <div class="scene" id="sceneA">
    <div style="position:absolute;top:700px;left:0;right:0">
      <div class="eyebrow" style="margin-bottom:34px">Gefunden beim Neubau</div>
      <h1>Unsere App zeigte<br>den falschen Tag.<br><span class="soft">Jeden Nachmittag.</span></h1>
    </div>
  </div>

  <div class="scene" id="sceneB">
    <div id="datum">Tag 1 der Periode</div>
    <div id="uhr">08:00</div>
    <div id="leiste">
      <div id="mittag" style="left:50%"></div>
      <div id="marke"></div>
      {ticks}
    </div>
    <div class="zeile" id="z1"><div class="l">Zyklustag</div><div class="v">1</div></div>
    <div class="zeile" id="z2"><div class="l">Periodentag</div><div class="v" id="z2v">1</div></div>
    <div class="cap" id="capB">Dieselbe App. Derselbe Tag.</div>
  </div>

  <div class="scene" id="sceneC">
    <div style="position:absolute;top:470px;left:0;right:0">
      <h1>Zwei Zahlen.<br><span class="soft">Zwei Rechenwege.</span></h1>
    </div>
    <div class="weg" style="top:830px">
      <div class="k"><span class="zeichen" style="background:var(--blue)">✓</span>Zyklustag</div>
      <div class="s">zählte Kalendertage</div>
    </div>
    <div class="weg" style="top:1046px">
      <div class="k"><span class="zeichen" style="background:var(--coral)">✕</span>Periodentag</div>
      <div class="s">rundete Millisekunden – ab 12:00 aufwärts</div>
    </div>
  </div>

  <div class="scene" id="sceneD">
    <div style="position:absolute;top:560px;left:0;right:0">
      <h1>Ein Tag daneben<br>heißt: <span class="soft">falsche Phase,<br>falscher Plan.</span></h1>
    </div>
    <div class="phasen">{phasen}</div>
  </div>

  <div class="scene" id="sceneE">
    <div style="position:absolute;top:440px;left:0;right:0">
      <div class="eyebrow" style="margin-bottom:32px">Selbsttest</div>
      <h1>Prüf deine App<br>in <span class="soft">10 Sekunden.</span></h1>
      <div style="display:flex;flex-direction:column;gap:34px;margin-top:64px">
        <div class="schritt"><div class="n">1</div><div>Morgens auf den Zyklustag schauen.</div></div>
        <div class="schritt"><div class="n">2</div><div>Nachmittags noch einmal – ohne dass ein Tag vergangen ist.</div></div>
      </div>
      <div style="margin-top:60px;font-size:46px;font-weight:600;color:var(--coral);
                  line-height:1.3">Springt die Zahl, rechnet sie falsch.</div>
    </div>
  </div>

  <div id="endmark"><img src="{MARKW}"></div>
  <div class="scene" id="sceneF">
    <div style="position:absolute;top:760px;left:0;right:0">
      <h1>Rhythmus zählt<br>Kalendertage.</h1>
      <div class="lead">So wie du auch.</div>
      <div class="url">rhythmus.app</div>
    </div>
  </div>
</div>
<script>
const FPS = {FPS};
const SC = {{ {", ".join(f'{k}: [{a}, {b}]' for k, (a, b) in SC.items())} }};
const cl = x => Math.max(0, Math.min(1, x));
const eo = x => 1 - Math.pow(1 - cl(x), 3);
const $ = id => document.getElementById(id);

// Ein- und Ausblenden einer Szene als reine Funktion der Zeit.
function seg(t, k, letzte) {{
  const [a, b] = SC[k];
  // Szene A steht sofort: Frame 0 ist das Titelbild im Raster und darf nicht leer sein.
  const rein = k === "A" ? 1 : eo((t - a) / 0.36);
  const raus = letzte ? 0 : eo((t - (b - 0.30)) / 0.30);
  return rein * (1 - raus);
}}

window.seek = function (f) {{
  const t = f / FPS;
  const ende = SC.F[0];

  for (const k of ["A", "B", "C", "D", "E"]) $("scene" + k).style.opacity = seg(t, k).toFixed(3);
  $("sceneF").style.opacity = seg(t, "F", true).toFixed(3);

  $("wave").style.opacity = (0.30 * eo(t / 1.3)).toFixed(3);
  $("brand").style.opacity = (eo(t / 0.5) * (1 - eo((t - (ende - 0.25)) / 0.3))).toFixed(3);
  $("grad").style.opacity = eo((t - ende) / 0.48).toFixed(3);
  $("endmark").style.opacity = eo((t - (ende + 0.25)) / 0.4).toFixed(3);
  $("sceneF").querySelector(".url").style.opacity = eo((t - (ende + 0.9)) / 0.45).toFixed(3);

  // Szene B: die Uhr laeuft von 08:00 bis 17:00, die Marke wandert ueber den Tag.
  const [bA, bB] = SC.B;
  const p = cl((t - bA - 0.25) / (bB - bA - 0.55));
  const stunde = 8 + p * 9;
  const hh = Math.floor(stunde);
  const mm = Math.floor((stunde - hh) * 60);
  $("uhr").textContent = String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0");
  $("marke").style.left = `calc(${{(stunde / 24 * 100).toFixed(3)}}% - 20px)`;

  // Der eigentliche Punkt: ab 12:00 rundet die alte Formel auf.
  const gesprungen = stunde >= 12;
  $("z2v").textContent = gesprungen ? "2" : "1";
  $("z2").className = "zeile" + (gesprungen ? " warn" : "");
  $("mittag").style.background = gesprungen ? "var(--coral)" : "var(--line)";
  $("capB").textContent = gesprungen
    ? "Ab 12:00 zeigte sie einen Tag zu viel."
    : "Dieselbe App. Derselbe Tag.";
}};
window.seek(0);
document.fonts.ready.then(() => {{ window.__bereit = true; }});
</script>"""


def main():
    FRAMES.mkdir(exist_ok=True)
    OUT.mkdir(exist_ok=True)
    for alt in FRAMES.glob("*.png"):
        alt.unlink()

    seite = HERE / f"{NAME}.html"
    seite.write_text(build_html(), encoding="utf-8")
    total = int(round(DAUER * FPS))
    print(f"Seite geschrieben ({seite.stat().st_size // 1024} KB), {total} Frames")

    print("Frames aufnehmen …")
    subprocess.run([str(NODE), str(HERE / "capture.mjs"), str(seite), str(FRAMES),
                    str(total)], check=True)

    print("Kodieren …")
    mp4 = OUT / f"{NAME}.mp4"
    subprocess.run([str(HERE / "encode"), str(FRAMES), str(mp4), str(FPS)], check=True)
    print("\nFertig →", mp4)


if __name__ == "__main__":
    main()
