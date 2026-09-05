#!/usr/bin/env python3
"""Baut fertige Instagram-Reels (1080x1920, 30 fps) fuer rhythmus.app.

Aufruf:  python3 reels.py [name]
Ergebnis: reels/out/<name>.mp4

Kette:
  1. Dieses Skript schreibt eine Einzelseite mit einer seek(frame)-Funktion.
     Jede Animation ist eine reine Funktion der Framenummer -- keine CSS-Keyframes,
     damit jeder Frame exakt reproduzierbar ist.
  2. capture.mjs faehrt Chrome ueber das DevTools-Protokoll und schiesst Frame fuer
     Frame. Ein Browserstart fuer alle Frames, sonst dauert es Minuten.
  3. encode.swift macht daraus per AVFoundation ein H.264-MP4. Kein ffmpeg noetig.

Texte und Zeiten aendern: im Block SZENEN weiter unten.
"""
import base64, json, pathlib, subprocess, sys

HERE = pathlib.Path(__file__).resolve().parent
INSTA = HERE.parent
ROOT = INSTA.parent
FONTS = ROOT / "public" / "fonts"
SHOTS = ROOT / "play-assets" / "screenshots"
NODE = pathlib.Path.home() / "Desktop/Claude Cowork/tools/node-v22.21.1-darwin-arm64/bin/node"

FRAMES = HERE / "frames"
OUT = HERE / "out"
FPS = 30

# ----------------------------------------------------------------- Assets ---

def b64(p: pathlib.Path) -> str:
    return base64.b64encode(p.read_bytes()).decode()

MARK = "data:image/png;base64," + b64(INSTA / "src" / "mark.png")
MARKW = "data:image/png;base64," + b64(INSTA / "src" / "mark-white.png")

FONT_CSS = "".join(
    f"""@font-face{{font-family:Poppins;font-style:normal;font-weight:{w};
    src:url(data:font/woff2;base64,{b64(FONTS / f'poppins-{w}-latin.woff2')}) format('woff2');}}"""
    for w in (400, 500, 600))


# ------------------------------------------------------------------ Reel ----
# Zeiten in Sekunden. Die Screens sind echte App-Screenshots aus play-assets.

REEL = {
    "name": "reel-01-kein-konto",
    "dauer": 15.5,
    "hook": ["Eine Zyklus-App,", "die kein Konto", "von dir will."],
    "szenen": [
        (1.80, "01-heute.png",      "Öffnen, „Los geht’s“ tippen, fertig."),
        (4.50, "02-zyklus.png",     "Deine Phase steuert den Plan."),
        (7.20, "04-training.png",   "Das Training passt sich an."),
        (9.90, "03-ernaehrung.png", "Essen und Einkaufsliste dazu."),
    ],
    "ende": 12.60,
    "endtext": ["Kostenlos.", "Werbefrei.", "Ohne Konto."],
    "endurl": "rhythmus.app",
}


def wave(w, h, y, amp, stroke, opacity):
    seg = w / 4
    d = f"M -40 {y:.0f}"
    for i in range(5):
        x0 = -40 + seg * i
        s = 1 if i % 2 == 0 else -1
        d += (f" C {x0+seg*.35:.0f} {y-amp*s:.0f}, {x0+seg*.65:.0f} {y-amp*s:.0f},"
              f" {x0+seg:.0f} {y:.0f}")
    return (f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}">'
            f'<defs><linearGradient id="wg" x1="0" x2="1">'
            f'<stop offset="0" stop-color="#6fa8c4"/><stop offset=".33" stop-color="#e8768c"/>'
            f'<stop offset=".66" stop-color="#f5b860"/><stop offset="1" stop-color="#8b7ba8"/>'
            f'</linearGradient></defs><path d="{d}" fill="none" stroke="url(#wg)" '
            f'stroke-width="{stroke}" stroke-linecap="round" opacity="{opacity}"/></svg>')


def build_html(reel):
    screens = "".join(
        f'<img class="scr" id="scr{i}" src="data:image/png;base64,{b64(SHOTS / f)}">'
        for i, (_, f, _) in enumerate(reel["szenen"]))
    caps = "".join(
        f'<div class="cap" id="cap{i}">{c}</div>'
        for i, (_, _, c) in enumerate(reel["szenen"]))
    hook = "<br>".join(reel["hook"])
    endtext = "<br>".join(reel["endtext"])
    starts = [s for s, _, _ in reel["szenen"]]
    cfg = json.dumps({"fps": FPS, "starts": starts, "ende": reel["ende"],
                      "dauer": reel["dauer"]})

    return f"""<!doctype html><meta charset="utf-8"><style>
{FONT_CSS}
*{{margin:0;padding:0;box-sizing:border-box}}
:root{{--cream:#fdf8f5;--sand:#efe7de;--ink:#4a3b5c;--muted:#8a7d97;--coral:#e8768c}}
html,body{{width:1080px;height:1920px;overflow:hidden;background:var(--cream)}}
body{{font-family:Poppins,sans-serif;color:var(--ink);-webkit-font-smoothing:antialiased}}
.stage{{position:relative;width:1080px;height:1920px;overflow:hidden}}

/* Grundflaechen */
#cream{{position:absolute;inset:0;background:var(--cream)}}
#wave{{position:absolute;left:0;bottom:0;width:1080px;height:1920px}}
#grad{{position:absolute;inset:0;opacity:0;
      background:linear-gradient(135deg,#e8768c 0%,#c97b9f 45%,#8b7ba8 100%)}}

/* Markenzeile oben -- ausserhalb der Instagram-Bedienelemente */
#brand{{position:absolute;top:262px;left:0;right:0;display:flex;justify-content:center;
       align-items:center;gap:20px}}
#brand img{{width:66px;height:65px}}
#brand span{{font-size:32px;font-weight:500;letter-spacing:.02em}}

/* Hook */
#hook{{position:absolute;left:80px;right:80px;top:760px;font-size:94px;font-weight:600;
      line-height:1.07;letter-spacing:-.025em}}

/* Telefon */
#phone{{position:absolute;left:290px;top:270px;width:500px;height:1000px;
       border-radius:44px;overflow:hidden;background:#fff;
       box-shadow:0 40px 90px -30px rgba(74,59,92,.42),0 0 0 9px rgba(74,59,92,.07)}}
.scr{{position:absolute;inset:0;width:500px;height:1000px;object-fit:cover;opacity:0}}

/* Bildunterzeile */
#caps{{position:absolute;left:80px;right:80px;top:1318px;height:150px}}
.cap{{position:absolute;left:0;right:0;top:0;font-size:46px;font-weight:500;
     line-height:1.3;text-align:center;opacity:0}}

/* Abbinder */
#end{{position:absolute;left:80px;right:80px;top:700px;color:#fff;opacity:0}}
#end .t{{font-size:96px;font-weight:600;line-height:1.08;letter-spacing:-.02em}}
#end .u{{margin-top:56px;font-size:44px;font-weight:500;opacity:0;letter-spacing:.02em}}
#endmark{{position:absolute;top:262px;left:0;right:0;display:flex;justify-content:center;
         opacity:0}}
#endmark img{{width:78px;height:77px}}
</style>
<div class="stage">
  <div id="cream"></div>
  <div id="wave">{wave(1080, 1920, 1660, 62, 9, 1)}</div>
  <div id="grad"></div>
  <div id="brand"><img src="{MARK}"><span>rhythmus</span></div>
  <div id="hook">{hook}</div>
  <div id="phone">{screens}</div>
  <div id="caps">{caps}</div>
  <div id="endmark"><img src="{MARKW}"></div>
  <div id="end"><div class="t">{endtext}</div><div class="u">{reel["endurl"]}</div></div>
</div>
<script>
const C = {cfg};
const cl = x => Math.max(0, Math.min(1, x));
const eo = x => 1 - Math.pow(1 - cl(x), 3);          // easeOutCubic
const $ = id => document.getElementById(id);
const N = C.starts.length;

// Der ganze Film ist eine Funktion der Framenummer. Kein CSS-Keyframe,
// keine Uhr -- sonst waeren die Frames nicht reproduzierbar.
window.seek = function (f) {{
  const t = f / C.fps;
  const s0 = C.starts[0], sE = C.ende;

  // Hook: ab Frame 0 lesbar, driftet nur leicht nach oben
  const hOut = eo((t - (s0 - 0.30)) / 0.28);
  $("hook").style.opacity = 1 - hOut;
  $("hook").style.transform = `translateY(${{(16 * (1 - eo(t / 0.75)) - 40 * hOut).toFixed(2)}}px)`;

  // Welle liegt unter allem und blendet ruhig auf
  $("wave").style.opacity = (0.30 * eo(t / 1.3)).toFixed(3);

  // Markenzeile: waehrend Hook und Screens sichtbar, verschwindet zum Abbinder
  $("brand").style.opacity = (eo(t / 0.5) * (1 - eo((t - (sE - 0.25)) / 0.3))).toFixed(3);

  // Telefon fahrt einmal hoch und zum Schluss wieder weg
  const pin = eo((t - (s0 - 0.10)) / 0.55);
  const pout = eo((t - (sE - 0.15)) / 0.38);
  $("phone").style.opacity = (pin * (1 - pout)).toFixed(3);
  $("phone").style.transform =
    `translateY(${{(86 * (1 - pin) + 90 * pout).toFixed(2)}}px) scale(${{(0.955 + 0.045 * pin).toFixed(4)}})`;

  // Screens ueberblenden: der neuere legt sich ueber den aelteren
  for (let i = 0; i < N; i++) {{
    const e = $("scr" + i);
    e.style.zIndex = i;
    // Der erste Screen steht sofort: sonst blitzt der leere Telefonrahmen auf,
    // waehrend die Huelle schon da ist und das Bild noch aufblendet.
    e.style.opacity = i === 0 ? 1 : eo((t - C.starts[i]) / 0.42).toFixed(3);
  }}

  // Bildunterzeile je Szene
  for (let i = 0; i < N; i++) {{
    const a = C.starts[i] + 0.18;
    const b = (i + 1 < N ? C.starts[i + 1] : sE) - 0.22;
    const inn = eo((t - a) / 0.32);
    const out = eo((t - b) / 0.26);
    const e = $("cap" + i);
    e.style.opacity = (inn * (1 - out)).toFixed(3);
    e.style.transform = `translateY(${{(20 * (1 - inn)).toFixed(2)}}px)`;
  }}

  // Abbinder
  const g = eo((t - sE) / 0.48);
  $("grad").style.opacity = g.toFixed(3);
  $("endmark").style.opacity = eo((t - (sE + 0.25)) / 0.4).toFixed(3);
  const en = eo((t - (sE + 0.32)) / 0.45);
  $("end").style.opacity = en.toFixed(3);
  $("end").style.transform = `translateY(${{(24 * (1 - en)).toFixed(2)}}px)`;
  $("end").querySelector(".u").style.opacity = eo((t - (sE + 0.85)) / 0.45).toFixed(3);
}};
window.seek(0);
document.fonts.ready.then(() => {{ window.__bereit = true; }});
</script>"""


def main():
    reel = REEL
    FRAMES.mkdir(exist_ok=True)
    OUT.mkdir(exist_ok=True)
    for old in FRAMES.glob("*.png"):
        old.unlink()

    page = HERE / f"{reel['name']}.html"
    page.write_text(build_html(reel), encoding="utf-8")
    total = int(round(reel["dauer"] * FPS))
    print(f"Seite geschrieben ({page.stat().st_size // 1024} KB), {total} Frames")

    print("Frames aufnehmen …")
    subprocess.run([str(NODE), str(HERE / "capture.mjs"), str(page), str(FRAMES),
                    str(total)], check=True)

    print("Kodieren …")
    mp4 = OUT / f"{reel['name']}.mp4"
    subprocess.run([str(HERE / "encode"), str(FRAMES), str(mp4), str(FPS)], check=True)
    print("\nFertig →", mp4)


if __name__ == "__main__":
    main()
