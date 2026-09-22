#!/usr/bin/env python3
"""Reel 04 – „Was sammelt deine App?": die Datenschutz-Angabe im App Store lesen.

Aufruf:  python3 reel04.py
Ergebnis: reels/out/reel-04-was-sammelt-sie.mp4

Warum nicht der ursprüngliche Plan: Dort stand „Drei Einstellungen, die deine
Perioden-App standardmäßig anhat". Das wäre eine Behauptung über fremde Software,
die sich nicht belegen lässt. Dieses Reel zeigt stattdessen, wie man selbst
nachsieht — bei jeder App, auch bei unserer.

Belegt im Quellcode am 08.09.2026:
  Kein fetch, kein XHR, kein WebSocket in src/ außer migrate.ts (Datenübernahme,
  läuft nur auf Knopfdruck). Supabase wird nur dort importiert. Die externen
  Adressen im Bundle sind Quellen-Links zum Antippen, keine Abrufe.
  Der Quellcode ist NICHT öffentlich — das darf hier nicht behauptet werden.
"""
import pathlib, subprocess

from reels import FONT_CSS, MARK, MARKW, wave, FRAMES, OUT, FPS, NODE, HERE

DAUER = 16.4
NAME = "reel-04-was-sammelt-sie"

SC = {
    "A": (0.00, 1.90),    # Hook
    "B": (1.90, 6.30),    # Wo es steht
    "C": (6.30, 10.00),   # Worauf achten
    "D": (10.00, 13.40),  # Und bei uns
    "E": (13.40, 16.40),  # Abbinder
}

CSS = FONT_CSS + """
*{margin:0;padding:0;box-sizing:border-box}
:root{--cream:#fdf8f5;--sand:#efe7de;--ink:#4a3b5c;--muted:#8a7d97;
      --coral:#e8768c;--orange:#f5b860;--blue:#6fa8c4;--purple:#8b7ba8}
html,body{width:1080px;height:1920px;overflow:hidden;background:var(--cream)}
body{font-family:Poppins,sans-serif;color:var(--ink);-webkit-font-smoothing:antialiased}
.stage{position:relative;width:1080px;height:1920px;overflow:hidden}
#cream{position:absolute;inset:0;background:var(--cream)}
#sand,#dark{position:absolute;inset:0;opacity:0}
#sand{background:var(--sand)}
#dark{background:var(--ink)}
#wave{position:absolute;inset:0}
#grad{position:absolute;inset:0;opacity:0;
     background:linear-gradient(135deg,#e8768c 0%,#c97b9f 45%,#8b7ba8 100%)}
#brand{position:absolute;top:262px;left:0;right:0;display:flex;justify-content:center;
      align-items:center;gap:20px}
#brand img{width:66px;height:65px}
#brand span{font-size:32px;font-weight:500;letter-spacing:.02em}

.scene{position:absolute;left:80px;right:80px;top:0;bottom:0;opacity:0}
h1{font-size:88px;font-weight:600;line-height:1.09;letter-spacing:-.025em}
h1 .soft{color:var(--muted);font-weight:400}
.h2{font-size:64px;font-weight:600;line-height:1.12;letter-spacing:-.018em}
.lead{font-size:44px;line-height:1.42;color:#5c5069;margin-top:32px}
.eyebrow{font-size:27px;font-weight:600;letter-spacing:.2em;text-transform:uppercase;
        color:var(--coral)}

.schritte{margin-top:56px;display:flex;flex-direction:column;gap:34px}
.schritt{display:flex;gap:26px;align-items:flex-start;font-size:41px;line-height:1.32;
        color:#5c5069}
.schritt .n{width:58px;height:58px;border-radius:50%;background:#fff;flex:none;
           display:flex;align-items:center;justify-content:center;font-size:30px;
           font-weight:600;color:var(--ink);margin-top:3px}

/* Die drei Angaben, wie sie im Store stehen koennen. Bewusst in unserer
   eigenen Formensprache -- kein nachgebauter Apple-Bildschirm. */
.karten{margin-top:48px;display:flex;flex-direction:column;gap:22px}
.karte{border-radius:28px;padding:28px 32px;background:rgba(253,248,245,.08);
      border:2px solid rgba(253,248,245,.16)}
.karte .k{font-size:38px;font-weight:600;color:#fdf8f5;line-height:1.25}
.karte .s{font-size:31px;color:rgba(253,248,245,.66);margin-top:8px;line-height:1.32}
.karte.gut{background:rgba(111,168,196,.18);border-color:rgba(111,168,196,.45)}

.fakten{margin-top:50px;display:flex;flex-direction:column;gap:26px}
.f{display:flex;align-items:center;gap:24px;font-size:40px;color:#5c5069}
.f .d{width:17px;height:17px;border-radius:50%;flex:none}

#endmark{position:absolute;top:262px;left:0;right:0;display:flex;justify-content:center;
        opacity:0}
#endmark img{width:78px;height:77px}
#sceneE{color:#fff}
#sceneE .lead{color:rgba(255,255,255,.88)}
#sceneE .url{margin-top:54px;font-size:44px;font-weight:500;opacity:0}

.dunkel .h2,.dunkel h1{color:#fdf8f5}
.dunkel .eyebrow{color:var(--orange)}
.dunkel .lead{color:rgba(253,248,245,.78)}
"""


def build_html():
    return f"""<!doctype html><meta charset="utf-8"><style>{CSS}</style>
<div class="stage">
  <div id="cream"></div>
  <div id="sand"></div>
  <div id="dark"></div>
  <div id="wave">{wave(1080, 1920, 1690, 58, 9, 1)}</div>
  <div id="grad"></div>
  <div id="brand"><img src="{MARK}"><span>rhythmus</span></div>

  <div class="scene" id="sceneA">
    <div style="position:absolute;top:700px;left:0;right:0">
      <div class="eyebrow" style="margin-bottom:34px">Selbst nachsehen</div>
      <h1>Was deine App<br>über dich weiß,<br><span class="soft">steht öffentlich.</span></h1>
    </div>
  </div>

  <div class="scene" id="sceneB">
    <div style="position:absolute;top:520px;left:0;right:0">
      <div class="eyebrow" style="margin-bottom:30px">Wo es steht</div>
      <div class="h2">Drei Schritte,<br>fünfzehn Sekunden.</div>
      <div class="schritte">
        <div class="schritt"><div class="n">1</div><div>App Store öffnen, deine App suchen.</div></div>
        <div class="schritt"><div class="n">2</div><div>Runterscrollen bis „App-Datenschutz“.</div></div>
        <div class="schritt"><div class="n">3</div><div>Dort steht, was die App erhebt.</div></div>
      </div>
    </div>
  </div>

  <div class="scene dunkel" id="sceneC">
    <div style="position:absolute;top:470px;left:0;right:0">
      <div class="eyebrow" style="margin-bottom:30px">Worauf es ankommt</div>
      <div class="h2">Drei Angaben,<br>drei Bedeutungen.</div>
      <div class="karten">
        <div class="karte"><div class="k">Mit dir verknüpfte Daten</div>
          <div class="s">hängen an deinem Konto oder Gerät</div></div>
        <div class="karte"><div class="k">Nicht mit dir verknüpfte Daten</div>
          <div class="s">werden erhoben, aber ohne Zuordnung</div></div>
        <div class="karte gut"><div class="k">Keine Daten erhoben</div>
          <div class="s">es geht gar nichts raus</div></div>
      </div>
    </div>
  </div>

  <div class="scene" id="sceneD">
    <div style="position:absolute;top:560px;left:0;right:0">
      <div class="eyebrow" style="margin-bottom:30px">Und bei uns</div>
      <div class="h2">Rhythmus sendet<br>nichts.</div>
      <div class="fakten">
        <div class="f"><div class="d" style="background:var(--coral)"></div>Kein Konto, keine Anmeldung</div>
        <div class="f"><div class="d" style="background:var(--orange)"></div>Kein Server, keine Auswertung</div>
        <div class="f"><div class="d" style="background:var(--blue)"></div>Alles bleibt auf deinem Gerät</div>
      </div>
    </div>
  </div>

  <div id="endmark"><img src="{MARKW}"></div>
  <div class="scene" id="sceneE">
    <div style="position:absolute;top:760px;left:0;right:0">
      <h1>Schau nach,<br>bevor du einträgst.</h1>
      <div class="lead">Bei uns und überall sonst.</div>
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

function seg(t, k, letzte) {{
  const [a, b] = SC[k];
  // Szene A steht ab Frame 0: der erste Frame ist das Titelbild im Raster.
  const rein = k === "A" ? 1 : eo((t - a) / 0.36);
  const raus = letzte ? 0 : eo((t - (b - 0.30)) / 0.30);
  return rein * (1 - raus);
}}

window.seek = function (f) {{
  const t = f / FPS;
  const ende = SC.E[0];

  for (const k of ["A", "B", "C", "D"]) $("scene" + k).style.opacity = seg(t, k).toFixed(3);
  $("sceneE").style.opacity = seg(t, "E", true).toFixed(3);

  // Untergrund wechselt mit den Szenen mit
  $("sand").style.opacity = (eo((t - SC.B[0]) / 0.4) * (1 - eo((t - SC.C[0]) / 0.4))).toFixed(3);
  $("dark").style.opacity = (eo((t - SC.C[0]) / 0.4) * (1 - eo((t - SC.D[0]) / 0.4))).toFixed(3);

  $("wave").style.opacity = (0.28 * eo(t / 1.3) * (1 - eo((t - SC.C[0]) / 0.4))
                             + 0.28 * eo((t - SC.D[0]) / 0.5) * (1 - eo((t - ende) / 0.4))).toFixed(3);
  $("brand").style.opacity = (eo(t / 0.5) * (1 - eo((t - (ende - 0.25)) / 0.3))).toFixed(3);
  $("brand").querySelector("img").src = (t >= SC.C[0] + 0.2 && t < SC.D[0]) ? "{MARKW}" : "{MARK}";
  $("brand").querySelector("span").style.color = (t >= SC.C[0] + 0.2 && t < SC.D[0]) ? "#fdf8f5" : "";

  $("grad").style.opacity = eo((t - ende) / 0.48).toFixed(3);
  $("endmark").style.opacity = eo((t - (ende + 0.25)) / 0.4).toFixed(3);
  $("sceneE").querySelector(".url").style.opacity = eo((t - (ende + 0.9)) / 0.45).toFixed(3);
}};
window.seek(0);
document.fonts.ready.then(() => {{ window.__bereit = true; }});
</script>"""


def main():
    FRAMES.mkdir(exist_ok=True); OUT.mkdir(exist_ok=True)
    for alt in FRAMES.glob("*.png"):
        alt.unlink()
    seite = HERE / f"{NAME}.html"
    seite.write_text(build_html(), encoding="utf-8")
    total = int(round(DAUER * FPS))
    print(f"Seite geschrieben, {total} Frames")
    subprocess.run([str(NODE), str(HERE / "capture.mjs"), str(seite), str(FRAMES),
                    str(total)], check=True)
    mp4 = OUT / f"{NAME}.mp4"
    subprocess.run([str(HERE / "encode"), str(FRAMES), str(mp4), str(FPS)], check=True)
    print("\nFertig →", mp4)


if __name__ == "__main__":
    main()
