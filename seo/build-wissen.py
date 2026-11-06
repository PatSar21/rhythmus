#!/usr/bin/env python3
"""Baut den Wissensbereich von rhythmus.app als echte statische HTML-Seiten.

Aufruf:  python3 seo/build-wissen.py
Ergebnis: public/wissen/index.html
          public/wissen/<slug>/index.html   (ein Ordner je Artikel)

Warum statisch und nicht als React-Route: Diese Seiten existieren, um in der
Google-Suche gefunden zu werden. Eine Single Page App liefert dem Crawler
zunaechst eine leere Huelle; Google rendert zwar JavaScript, aber verzoegert und
nicht garantiert. Fertiges HTML wird sofort und vollstaendig gelesen. Ausserdem
braucht ein Artikel nichts von der App -- kein Zustand, keine Interaktion.

Damit das aufgeht, sind zwei Dinge in `vite.config.ts` noetig (beide gesetzt):
`navigateFallbackDenylist` fuer /wissen, sonst legt der Service Worker
zurueckkehrenden Besucherinnen die App-Huelle darueber, und `globIgnores`,
damit die Artikel nicht in den Offline-Cache wandern.

Quellen: ausschliesslich aus `src/lib/sources.ts`. Diese Liste ist geprueft --
hier nichts hinzuerfinden. Wer einen Beleg braucht, der dort fehlt, traegt ihn
erst dort ein.
"""
import datetime
import html
import pathlib
import re

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent / "public" / "wissen"
SITE = "https://rhythmus.app"

# ------------------------------------------------------ Inhalte (JSON) ----
# Seit dem 28.09.2026 liegen Quellen, Artikel und Uebersicht in
# src/content/wissen.json. Dieselbe Datei liest die App fuer den Reiter
# "Wissen" – ein Artikel wird an genau einer Stelle gepflegt.
# Artikel: slug, title, meta_title, description, lead, sources, body, thema,
# optional updated = [ISO-Datum, lesbares Datum].
# Absaetze: ["p", html] | ["h2", text] | ["ul", [html, ...]] | ["warn", html]
# Quellen: id -> [Autorinnen (Jahr), Titel, Zeitschrift/Herausgeber, URL]

import json

_DATA = json.loads((HERE.parent / "src" / "content" / "wissen.json").read_text(encoding="utf-8"))
SOURCES = {k: tuple(v) for k, v in _DATA["sources"].items()}
ARTICLES = [
    {**a, "body": [tuple(b) for b in a["body"]], **({"updated": tuple(a["updated"])} if a.get("updated") else {})}
    for a in _DATA["articles"]
]
OVERVIEW = _DATA["overview"]

# ----------------------------------------------------------------- Vorlage ----

CSS = """
*{margin:0;padding:0;box-sizing:border-box}
/* Seit dem 30.09.2026 im Stil der Startseite (.lp in src/index.css): gleiche
   Farben, Poppins 700, Pillen-Knoepfe mit Verlauf, dunkle Fusszeile. Die
   Variablennamen sind geblieben, damit MYTHEN_CSS & Co. weiter greifen. Die
   Startseite ist nur hell, deshalb gibt es hier keinen Dunkelmodus mehr. */
:root{
  --bg:#faf3ec; --card:#fff; --ink:#3d2b52; --soft:#6a5a7c;
  --coral:#c8405f; --orange:#d9603f; --blue:#1a6fc0; --purple:#5e4d72;
  --line:rgba(61,43,82,.12); --warnbg:rgba(217,96,63,.09);
  --grad:linear-gradient(135deg,#c8405f,#d9603f);
  color-scheme:light;
}
html{-webkit-text-size-adjust:100%}
body{background:var(--bg);color:var(--ink);font-family:Poppins,-apple-system,BlinkMacSystemFont,
     "Segoe UI",sans-serif;line-height:1.6;-webkit-font-smoothing:antialiased;overflow-x:hidden}
.wrap{max-width:720px;margin:0 auto;padding:0 24px}
.wide{max-width:1100px;margin:0 auto;padding:0 24px}
.topbar{background:var(--ink);color:#fff;text-align:center;font-size:13px;font-weight:600;
        padding:9px 24px;letter-spacing:.2px}
header{position:sticky;top:0;z-index:50;background:rgba(250,243,236,.92);
       -webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);
       border-bottom:1px solid rgba(61,43,82,.08)}
header .wide{display:flex;align-items:center;justify-content:space-between;gap:16px;
             padding-top:14px;padding-bottom:14px}
.brand{display:flex;align-items:center;gap:10px;text-decoration:none;color:var(--ink)}
.brand img{height:40px;width:auto}
.brand span{font-weight:700;font-size:22px}
.nav-links{display:flex;gap:26px;list-style:none}
.nav-links a{color:var(--ink);text-decoration:none;font-weight:600;font-size:14.5px;white-space:nowrap}
.nav-links a:hover,.nav-links a[aria-current]{color:var(--coral)}
.cta{display:inline-block;background:var(--grad);color:#fff;text-decoration:none;
     font-weight:700;font-size:14px;padding:10px 22px;border-radius:100px;white-space:nowrap}
main{padding:48px 0 8px}
.kicker{display:inline-block;background:rgba(94,77,114,.12);color:var(--purple);
        font-size:13px;font-weight:700;letter-spacing:.5px;padding:6px 16px;
        border-radius:100px;margin-bottom:16px}
h1,h2,h3,h4{font-weight:700}
h1{font-size:clamp(28px,5.2vw,42px);line-height:1.15;letter-spacing:-.4px}
.lead{margin-top:18px;font-size:17.5px;color:var(--soft);line-height:1.6}
.stand{margin-top:8px;font-size:13px;color:var(--soft)}
article h2{font-size:22px;margin-top:40px;letter-spacing:-.2px}
article p{margin-top:15px;font-size:16.5px}
article ul{margin-top:15px;padding-left:20px}
article li{margin-top:9px;font-size:16.5px}
article strong{font-weight:600}
.warn{margin-top:22px;background:var(--warnbg);border-left:3px solid var(--orange);
      border-radius:0 14px 14px 0;padding:15px 18px;font-size:15.5px}
.sources{margin-top:46px;border-top:1px solid var(--line);padding-top:26px}
.sources h2{font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;
            color:var(--soft);margin:0}
.sources ol{margin-top:14px;padding-left:19px}
.sources li{margin-top:12px;font-size:13.5px;line-height:1.55;color:var(--soft)}
.sources a{color:var(--purple)}
.box{margin-top:40px;background:#fff;border:1px solid var(--line);border-radius:20px;
     padding:26px 28px;box-shadow:0 4px 16px rgba(61,43,82,.06)}
.box h2{margin:0;font-size:20px}
.box p{margin-top:10px;font-size:15.5px;color:var(--soft)}
.box .cta{margin-top:18px}
.cards{margin-top:34px;display:grid;gap:16px}
.card{display:block;background:#fff;border:1px solid rgba(61,43,82,.1);border-radius:20px;
      padding:24px 26px;text-decoration:none;color:inherit;
      transition:transform .15s ease,box-shadow .15s ease}
.card:hover{transform:translateY(-2px);box-shadow:0 10px 28px rgba(61,43,82,.1)}
.card h2{font-size:19px;line-height:1.3}
.card p{margin-top:9px;font-size:15px;color:var(--soft)}
.card .more{margin-top:14px;font-size:15px;font-weight:600;color:var(--coral)}
.thema-h{margin-top:46px;font-size:21px;font-weight:600;scroll-margin-top:120px}
.thema-h + .cards,.thema-mehr + .cards{margin-top:18px}
.thema-mehr{margin-top:8px;font-size:15px}
.thema-mehr a{color:var(--coral);font-weight:600}
.verwandt{margin-top:46px;border-top:1px solid var(--line);padding-top:26px}
.verwandt h2{font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;
             color:var(--soft);margin:0}
.verwandt ul{margin-top:12px;padding-left:19px}
.verwandt li{margin-top:9px;font-size:15.5px}
.verwandt a{color:var(--purple)}
.verwandt .methodik{margin-top:16px;font-size:14px;color:var(--soft)}
.back{display:inline-block;margin-top:44px;font-size:14.5px;font-weight:600;
      color:var(--coral);text-decoration:none}
footer{margin-top:64px;background:var(--ink);color:rgba(255,255,255,.6);padding:48px 0 28px}
.foot-grid{display:flex;justify-content:space-between;align-items:flex-start;
           flex-wrap:wrap;gap:24px;margin-bottom:32px}
.foot-logo{display:flex;align-items:center;gap:10px;color:#fff;font-weight:700;font-size:18px}
.foot-logo img{height:32px;width:auto}
.foot-cols{display:flex;gap:40px;flex-wrap:wrap}
.foot-col h4{color:#fff;font-size:13px;margin-bottom:14px;text-transform:uppercase;
             letter-spacing:.5px}
.foot-col a{display:block;color:rgba(255,255,255,.6);text-decoration:none;font-size:14px;
            margin-bottom:10px}
.foot-col a:hover{color:#fff}
.foot-bottom{border-top:1px solid rgba(255,255,255,.1);padding-top:24px;font-size:13px;
             text-align:center;line-height:1.55}
.foot-bottom p+p{margin-top:6px}
a{color:var(--coral)}
@media (max-width:900px){
  header .wide{flex-wrap:wrap;row-gap:10px}
  .nav-links{order:3;width:100%;overflow-x:auto;gap:20px;padding-bottom:2px;scrollbar-width:none}
  .nav-links::-webkit-scrollbar{display:none}
}
@media (max-width:640px){
  .topbar{font-size:12px;padding:8px 16px}
  header .wide{padding-left:16px;padding-right:16px;padding-top:12px;padding-bottom:12px}
  .brand img{height:32px}
  .brand span{font-size:18px}
  .cta{padding:9px 18px}
  main{padding-top:36px}
  .foot-cols{gap:28px}
}
"""

# Kopf- und Fusszeile aus einer Quelle, damit Deutsch, Englisch und Spanisch
# dieselbe Huelle tragen. Die Linkziele sind in allen Sprachen gleich: Rechner,
# Hilfe und Rechtstexte gibt es nur auf Deutsch, die Beschriftung ist uebersetzt.
HUELLE = {
    "de": {
        "topbar": "Dies ist ein unverkäufliches Liebhaberprojekt und komplett kostenfrei.",
        "app": "App öffnen",
        "kopf": [("/wissen/", "Wissen"), ("/eisprung-berechnen/", "Eisprung-Rechner"),
                 ("/periode-berechnen/", "Perioden-Rechner"), ("/zyklus-app-ohne-konto/", "Ohne Konto"),
                 ("/hilfe", "Hilfe &amp; FAQ")],
        "spalten": [
            ("Produkt", [("/", "Startseite")]),
            ("Hilfe", [("/wissen/", "Wissen"), ("/eisprung-berechnen/", "Eisprung-Rechner"),
                       ("/periode-berechnen/", "Perioden-Rechner"), ("/zyklus-app-ohne-konto/", "Ohne Konto"),
                       ("/presse/", "Presse"), ("/hilfe", "Hilfe &amp; FAQ"),
                       ("mailto:contact@rhythmus.app", "Kontakt")]),
            ("Rechtliches", [("/datenschutz", "Datenschutzerklärung"), ("/impressum", "Impressum")]),
        ],
        "fine": "Rhythmus ist kostenlos und werbefrei. Die Inhalte auf dieser Seite ersetzen keine ärztliche Beratung.",
        "ki": "Rhythmus und diese Seite wurden mit Unterstützung von künstlicher Intelligenz erstellt.",
    },
    "en": {
        "topbar": "This is a passion project, not for sale, and completely free.",
        "app": "Open app",
        "kopf": [("/en/knowledge/", "Knowledge"), ("/eisprung-berechnen/", "Ovulation calculator"),
                 ("/periode-berechnen/", "Period calculator"), ("/zyklus-app-ohne-konto/", "No account"),
                 ("/hilfe", "Help &amp; FAQ")],
        "spalten": [
            ("Product", [("/", "Home")]),
            ("Help", [("/en/knowledge/", "Knowledge"), ("/eisprung-berechnen/", "Ovulation calculator"),
                      ("/periode-berechnen/", "Period calculator"), ("/zyklus-app-ohne-konto/", "No account"),
                      ("/presse/", "Press"), ("/hilfe", "Help &amp; FAQ"),
                      ("mailto:contact@rhythmus.app", "Contact")]),
            ("Legal", [("/datenschutz", "Privacy policy (German)"), ("/impressum", "Legal notice (German)")]),
        ],
        "fine": "Rhythmus is free and ad-free. The content on this page does not replace medical advice.",
        "ki": "Rhythmus and this page were created with the help of artificial intelligence.",
    },
    "es": {
        "topbar": "Este es un proyecto personal, no está a la venta y es completamente gratuito.",
        "app": "Abrir la app",
        "kopf": [("/es/conocimiento/", "Conocimiento"), ("/eisprung-berechnen/", "Calculadora de ovulación"),
                 ("/periode-berechnen/", "Calculadora de la regla"), ("/zyklus-app-ohne-konto/", "Sin cuenta"),
                 ("/hilfe", "Ayuda")],
        "spalten": [
            ("Producto", [("/", "Inicio")]),
            ("Ayuda", [("/es/conocimiento/", "Conocimiento"), ("/eisprung-berechnen/", "Calculadora de ovulación"),
                       ("/periode-berechnen/", "Calculadora de la regla"), ("/zyklus-app-ohne-konto/", "Sin cuenta"),
                       ("/presse/", "Prensa"), ("/hilfe", "Ayuda"),
                       ("mailto:contact@rhythmus.app", "Contacto")]),
            ("Legal", [("/datenschutz", "Política de privacidad (en alemán)"),
                       ("/impressum", "Aviso legal (en alemán)")]),
        ],
        "fine": "Rhythmus es gratuito y sin publicidad. El contenido de esta página no sustituye el consejo médico.",
        "ki": "Rhythmus y esta página se han creado con ayuda de inteligencia artificial.",
    },
}


def huelle(lang: str) -> tuple[str, str]:
    """Kopf (Hinweisleiste, Navigation) und Fusszeile im Aufbau der Startseite."""
    H = HUELLE[lang]
    links = "".join(f'<li><a href="{h}">{t}</a></li>' for h, t in H["kopf"])
    kopf = (
        f'<div class="topbar">{H["topbar"]}</div>\n'
        '<header><div class="wide">\n'
        '  <a class="brand" href="/"><img src="/logo-mark.png" alt=""><span>rhythmus</span></a>\n'
        f'  <ul class="nav-links">{links}</ul>\n'
        f'  <a class="cta" href="/">{H["app"]}</a>\n'
        '</div></header>'
    )
    spalten = "".join(
        f'<div class="foot-col"><h4>{ueber}</h4>'
        + "".join(f'<a href="{h}">{t}</a>' for h, t in eintraege) + "</div>"
        for ueber, eintraege in H["spalten"]
    )
    fuss = (
        '<footer><div class="wide">\n'
        '  <div class="foot-grid">\n'
        '    <div class="foot-logo"><img src="/logo-mark.png" alt=""><span>rhythmus</span></div>\n'
        f'    <div class="foot-cols">{spalten}</div>\n'
        '  </div>\n'
        f'  <div class="foot-bottom"><p>© {datetime.date.today().year} rhythmus. {H["fine"]}</p>'
        f'<p>{H["ki"]}</p></div>\n'
        '</div></footer>'
    )
    return kopf, fuss


_SHELL_ROH = """<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{meta_title}</title>
<meta name="description" content="{description}">
<link rel="canonical" href="{canonical}">
<meta name="theme-color" content="#faf3ec">
<link rel="icon" type="image/png" href="/favicon.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="/fonts/fonts.css">
<meta property="og:type" content="{og_type}">
<meta property="og:site_name" content="Rhythmus">
<meta property="og:locale" content="de_DE">
<meta property="og:url" content="{canonical}">
<meta property="og:title" content="{og_title}">
<meta property="og:description" content="{description}">
<meta property="og:image" content="{site}/og-image.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{og_title}">
<meta name="twitter:description" content="{description}">
<meta name="twitter:image" content="{site}/og-image.png">
<style>{css}</style>
{jsonld}
</head>
<body>
@@KOPF@@
<main><div class="wrap">
{content}
</div></main>
@@FUSS@@
</body>
</html>
"""


def _shell(lang: str) -> str:
    kopf, fuss = huelle(lang)
    return _SHELL_ROH.replace("@@KOPF@@", kopf).replace("@@FUSS@@", fuss)


SHELL = _shell("de")


def esc(text: str) -> str:
    """Text fuer Attribute absichern. Im Fliesstext ist Markup erlaubt und gewollt."""
    return html.escape(re.sub(r"<[^>]+>", "", text), quote=True)


def render_body(blocks) -> str:
    parts = []
    for kind, value in blocks:
        if kind == "p":
            parts.append(f"<p>{value}</p>")
        elif kind == "h2":
            parts.append(f"<h2>{value}</h2>")
        elif kind == "warn":
            parts.append(f'<div class="warn">⚠️ {value}</div>')
        elif kind == "ul":
            items = "".join(f"<li>{i}</li>" for i in value)
            parts.append(f"<ul>{items}</ul>")
        else:
            raise ValueError(f"Unbekannter Block: {kind}")
    return "\n".join(parts)


def render_sources(ids) -> str:
    # Nicht jeder Artikel stuetzt sich auf Studien. Wo wir ueber uns selbst
    # schreiben, sind Impressum und Datenschutzerklaerung der Beleg -- eine
    # leere Quellenliste erzeugt deshalb diesen Verweis statt eines leeren <ol>.
    if not ids:
        return (
            '<div class="sources"><h2>Belege in eigener Sache</h2>'
            '<p style="margin-top:14px;font-size:13.5px;line-height:1.55;color:var(--soft)">'
            'Was hier über Rhythmus steht, ist nachprüfbar: '
            '<a href="/impressum">Impressum</a> (Art des Angebots), '
            '<a href="/datenschutz">Datenschutzerklärung</a> (Speicherort, kein Konto, '
            'keine Weitergabe), dazu '
            '<a href="https://apps.apple.com/de/app/rhythmus-zyklus-training/id6804829452" '
            'rel="noopener">der App-Store-Eintrag</a> und '
            '<a href="https://play.google.com/store/apps/details?id=de.arhythmus.app" '
            'rel="noopener">der Eintrag bei Google Play</a> (kein Preis, keine In-App-Käufe).</p></div>'
        )

    rows = []
    for sid in ids:
        authors, title, publisher, url = SOURCES[sid]
        rows.append(
            f'<li>{authors}: <em>{title}</em>. {publisher}. '
            f'<a href="{url}" rel="noopener nofollow" target="_blank">Zur Quelle</a></li>'
        )
    return (
        '<div class="sources"><h2>Quellen</h2><ol>' + "".join(rows) + "</ol>"
        "<p style=\"margin-top:16px;font-size:13px;color:var(--soft)\">Dieselbe, vollständige "
        'Belegliste steht in der App unter <a href="/hilfe">Hilfe &amp; FAQ</a>.</p></div>'
    )


def article_jsonld(art: dict, lang_tag: str = "de-DE", canonical: str = "") -> str:
    """Schema.org-Auszeichnung fuer Suchmaschinen und Antwortmaschinen (KI-Suche).

    Seit 04.11.2026 per json.dumps statt String-Bau: Anfuehrungszeichen in Titeln
    koennen das JSON nicht mehr zerbrechen, und Text steht als Text drin statt
    als HTML-Entity. Neu: citation (die Quellenliste, maschinenlesbar),
    isPartOf, author und isAccessibleForFree.

    Bewusst NICHT gesetzt: reviewedBy / lastReviewed. Erst eintragen, wenn eine
    Fachperson einen Artikel geprueft hat und unter dem Artikel genannt werden
    moechte (siehe /wissen/fachliche-durchsicht/).
    """
    canonical = canonical or f"{SITE}/wissen/{art['slug']}/"
    org = {"@type": "Organization", "@id": f"{SITE}/#organization", "name": "Rhythmus", "url": SITE}
    data = {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": re.sub(r"<[^>]+>", "", art["title"]),
        "description": re.sub(r"<[^>]+>", "", art["description"]),
        "inLanguage": lang_tag,
        "mainEntityOfPage": canonical,
        "url": canonical,
        "image": f"{SITE}/og-image.png",
        "isAccessibleForFree": True,
        "isPartOf": {"@type": "WebSite", "@id": f"{SITE}/#website", "name": "Rhythmus", "url": SITE},
        "author": org,
        "publisher": org,
    }
    if art.get("updated"):
        data["dateModified"] = art["updated"][0]
    if art.get("kurz"):
        data["abstract"] = html.unescape(re.sub(r"<[^>]+>", "", art["kurz"]))
    zitate = []
    for sid in art.get("sources") or []:
        if sid in SOURCES:
            authors, title, publisher, url = SOURCES[sid]
            zitate.append({
                "@type": "CreativeWork",
                "name": re.sub(r"<[^>]+>", "", title),
                "author": re.sub(r"<[^>]+>", "", authors),
                "publisher": re.sub(r"<[^>]+>", "", publisher),
                "url": url,
            })
    if zitate:
        data["citation"] = zitate
    roh = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    return f'<script type="application/ld+json">{roh}</script>'


KURZ_LABEL = {"de": "Kurz gesagt", "en": "In short", "es": "En pocas palabras"}

KURZ_CSS = """
.kurz{margin-top:22px;background:var(--card);border:1px solid var(--line);border-left:4px solid var(--coral);
      border-radius:14px;padding:16px 20px}
.kurz-h{font-size:12.5px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:var(--coral)}
.kurz p{margin-top:6px;font-size:16.5px;line-height:1.6;font-weight:500}
"""


def kurz_box(text: str | None, lang: str) -> str:
    """„Kurz gesagt“ direkt unter der Ueberschrift (seit 04.11.2026).

    Antwortmaschinen zitieren am liebsten eine direkte Antwort am Seitenanfang.
    Der Text steht in wissen.json im Feld `kurz` und wurde wie der Artikel geprueft;
    Entwuerfe und Begruendung: seo/kurz-gesagt-entwuerfe.md.
    """
    if not text:
        return ""
    return (f'<div class="kurz" role="note"><div class="kurz-h">{KURZ_LABEL[lang]}</div>'
            f'<p>{text}</p></div>')


# --------------------------------------------- Themen und Querverweise ----
# Seit dem 04.11.2026: Jeder Artikel verlinkt am Ende die anderen Artikel
# seines Themas und die Methodik-Seite; die Uebersichten sind nach Thema
# gegliedert. Anlass: 19 Seiten "Gecrawlt - zurzeit nicht indexiert" in der
# Search Console, fast alle aus "Lebensphasen", die vorher kaum intern
# verlinkt waren. Reihenfolge und Namen wie THEMEN_REIHENFOLGE/THEMA_LABEL in
# src/lib/wissen.ts -- wer dort etwas aendert, muss es hier mitziehen.
THEMEN_REIHENFOLGE = ["koerper", "zyklus", "lebensphasen", "training", "rhythmus"]
THEMA_LABEL = {
    "de": {"koerper": "Körper & Gesundheit", "zyklus": "Zyklus & Periode", "lebensphasen": "Lebensphasen",
           "training": "Training & Ernährung", "rhythmus": "Über Zyklus-Apps"},
    "en": {"koerper": "Body & health", "zyklus": "Cycle & period", "lebensphasen": "Life stages",
           "training": "Training & nutrition", "rhythmus": "About cycle apps"},
    "es": {"koerper": "Cuerpo y salud", "zyklus": "Ciclo y regla", "lebensphasen": "Etapas vitales",
           "training": "Entrenamiento y alimentación", "rhythmus": "Sobre apps de ciclo"},
}
VERWANDT_H = {"de": "Mehr zum Thema {}", "en": "More on {}", "es": "Más sobre {}"}
METHODIK_SLUG = "wie-wir-studien-bewerten"
METHODIK_SATZ = {
    "de": 'Wie wir Studien auswählen und gewichten, steht unter <a href="{}">{}</a>.',
    "en": 'How we choose and weigh studies is explained in <a href="{}">{}</a>.',
    "es": 'Cómo elegimos y valoramos los estudios lo explicamos en <a href="{}">{}</a>.',
}


def _fassung(art: dict, lang: str) -> tuple[str, str] | None:
    """(URL, Titel) eines Artikels in einer Sprache, None wenn es ihn dort nicht gibt."""
    if lang == "de":
        return f"/wissen/{art['slug']}/", art["title"]
    f = art.get("i18n", {}).get(lang)
    return (f"{SPRACHEN[lang]['base']}{f['slug']}/", f["title"]) if f else None


def verwandte(art: dict, lang: str) -> str:
    """Links auf die anderen Artikel desselben Themas plus die Methodik-Seite."""
    andere = [_fassung(a, lang) for a in ARTICLES if a["thema"] == art["thema"] and a["slug"] != art["slug"]]
    andere = [x for x in andere if x]
    teile = []
    if andere:
        teile.append(f'<h2>{VERWANDT_H[lang].format(THEMA_LABEL[lang][art["thema"]])}</h2><ul>'
                     + "".join(f'<li><a href="{u}">{t}</a></li>' for u, t in andere) + "</ul>")
    if art["thema"] == HUB_THEMA:
        H = WECHSELJAHRE_SEITE[lang]
        teile.append(f'<p class="methodik"><a href="{H["pfad"]}">{H["link"]}</a></p>')
    methodik = _NACH_SLUG.get(METHODIK_SLUG)
    if methodik and art["slug"] != METHODIK_SLUG and _fassung(methodik, lang):
        teile.append('<p class="methodik">' + METHODIK_SATZ[lang].format(*_fassung(methodik, lang)) + "</p>")
    return f'<nav class="verwandt">{"".join(teile)}</nav>' if teile else ""


def karten_nach_thema(arts: list, lang: str, karte) -> str:
    """Artikel-Karten je Thema unter einer eigenen Ueberschrift mit Anker (#lebensphasen usw.)."""
    bloecke = []
    for thema in THEMEN_REIHENFOLGE:
        liste = [a for a in arts if a["thema"] == thema]
        if liste:
            hub = (f'<p class="thema-mehr"><a href="{WECHSELJAHRE_SEITE[lang]["pfad"]}">'
                   f'{WECHSELJAHRE_SEITE[lang]["link"]}</a></p>' if thema == HUB_THEMA else "")
            bloecke.append(f'<h2 class="thema-h" id="{thema}">{THEMA_LABEL[lang][thema]}</h2>{hub}'
                           f'<div class="cards">{"".join(karte(a) for a in liste)}</div>')
    return "".join(bloecke)


def build_article(art: dict) -> None:
    content = (
        '<div class="kicker">Wissen' + (" · Von euch gefragt" if art.get("gefragt") else "") + '</div>'
        f'<h1>{art["title"]}</h1>'
        + kurz_box(art.get("kurz"), "de") +
        f'<p class="lead">{art["lead"]}</p>'
        + (f'<p class="stand">Aktualisiert: {art["updated"][1]}</p>' if art.get("updated") else "")
        + sprachzeile(art, "de")
        +
        f'<article>{render_body(art["body"])}</article>'
        f'{render_sources(art["sources"])}'
        + verwandte(art, "de")
        + durchsicht_hinweis("de") +
        '<div class="box"><h2>Rhythmus ausprobieren</h2>'
        "<p>Zyklus, Training und Ernährung in einer App. Kostenlos, werbefrei, ohne Konto – "
        "deine Daten bleiben auf deinem Gerät.</p>"
        '<a class="cta" href="/">Jetzt öffnen</a></div>'
        '<a class="back" href="/wissen/">← Alle Beiträge</a>'
    )
    page = SHELL.format(
        meta_title=esc(art["meta_title"]),
        description=esc(art["description"]),
        canonical=f"{SITE}/wissen/{art['slug']}/",
        og_title=esc(art["title"]),
        og_type="article",
        site=SITE,
        css=CSS + KURZ_CSS,
        jsonld=article_jsonld(art),
        content=content,
    )
    if art.get("i18n"):
        kanon = '<link rel="canonical" href="' + SITE + '/wissen/' + art["slug"] + '/">'
        page = page.replace(kanon, kanon + "\n" + alternates(art))
    folder = OUT / art["slug"]
    folder.mkdir(parents=True, exist_ok=True)
    (folder / "index.html").write_text(page, encoding="utf-8")


def build_overview() -> None:
    cards = karten_nach_thema(ARTICLES, "de", lambda a: (
        f'<a class="card" href="/wissen/{a["slug"]}/"><h2>{a["title"]}</h2>'
        f'<p>{a["description"]}</p><div class="more">Weiterlesen →</div></a>'))
    content = (
        f'<div class="kicker">Rhythmus</div><h1>{OVERVIEW["title"]}</h1>'
        f'<p class="lead">{OVERVIEW["lead"]}</p>'
        f'<div class="cards">{mythen_karte("de")}{aenderungen_karte("de")}</div>{cards}'
        '<p style="margin-top:30px">Einige Artikel gibt es auch auf Englisch und Spanisch: '
        '<a href="/en/knowledge/" hreflang="en" lang="en">English</a> · '
        '<a href="/es/conocimiento/" hreflang="es" lang="es">Español</a></p>'
        # Die beiden Landeseiten sind keine Artikel, gehoeren aber sichtbar auf
        # den Knotenpunkt -- sonst sind sie nur ueber die Sitemap erreichbar.
        '<h2 style="margin-top:46px;font-size:21px;font-weight:600">Außerdem hier</h2>'
        '<div class="cards" style="margin-top:18px">'
        '<a class="card" href="/eisprung-berechnen/"><h2>Eisprung berechnen</h2>'
        '<p>Rechner für Eisprung, fruchtbares Fenster und die nächste Periode – '
        'rückwärts von der nächsten Periode statt starr ab Tag 14.</p>'
        '<div class="more">Zum Rechner →</div></a>'
        '<a class="card" href="/periode-berechnen/"><h2>Nächste Periode berechnen</h2>'
        '<p>Aus deinen eigenen letzten Zyklen, als Spanne statt Stichtag, mit offen erklärter Rechnung.</p>'
        '<div class="more">Zum Rechner →</div></a>'
        '<a class="card" href="/zyklus-app-ohne-konto/"><h2>Ohne Konto, ohne Abo, ohne Werbung</h2>'
        '<p>Was das genau heißt, wo die Grenzen liegen und wie du beides bei jeder '
        'App selbst nachprüfst.</p>'
        '<div class="more">Ansehen →</div></a>'
        '</div>'
        '<div class="box"><h2>Woher die Haltung kommt</h2>'
        "<p>Wir bauen eine kostenlose Zyklus-App und verdienen daran nichts. Deshalb müssen wir "
        "auch nichts versprechen, was sich nicht belegen lässt. Wo die Studienlage dünn ist, "
        "schreiben wir das hin.</p>"
        '<a class="cta" href="/">App öffnen</a></div>'
    )
    page = SHELL.format(
        meta_title=esc(OVERVIEW["meta_title"]),
        description=esc(OVERVIEW["description"]),
        canonical=f"{SITE}/wissen/",
        og_title="Wissen – Rhythmus",
        og_type="website",
        site=SITE,
        css=CSS,
        jsonld="",
        content=content,
    )
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "index.html").write_text(page, encoding="utf-8")


# ------------------------------------------------ Übersetzte Fassungen ----
# Seit dem 28.09.2026 können Artikel ein Feld "i18n" tragen:
#   {"en": {slug, title, meta_title, description, lead, body, updated}, "es": {...}}
# Daraus entstehen /en/knowledge/<slug>/ und /es/conocimiento/<slug>/.
# Die deutsche Seite und ihre Übersetzungen verweisen per hreflang aufeinander.
# Links im Text zeigen in den Daten immer auf /wissen/<deutscher-slug>/ und
# werden hier auf die Fassung in derselben Sprache umgebogen, wenn es sie gibt.

SPRACHEN = {
    "en": {
        "base": "/en/knowledge/", "out": HERE.parent / "public" / "en" / "knowledge", "html": "en",
        "locale": "en_GB", "hreflang": "en", "kicker": "Knowledge", "updated": "Updated:", "gefragt": "You asked",
        "sources": "Sources", "tosource": "View source",
        "fulllist": 'The complete list of sources is in the app under <a href="/hilfe">Help &amp; FAQ</a>.',
        "try_h": "Try Rhythmus",
        "try_p": "Cycle, training and nutrition in one app. Free, ad-free, no account – your data stays on your device.",
        "open": "Open now", "back": "← All articles", "more": "Read more →", "app": "Open app",
        "ov_title": "Knowledge", "ov_meta": "Knowledge for women: articles with sources – Rhythmus",
        "ov_desc": "Endometriosis, PMDD, heavy periods, perimenopause, the pelvic floor and more – every statement with a source.",
        "ov_lead": "Articles on women's health, including topics that rarely get talked about. We describe what is known and cite a source for every statement.",
        "german": "More articles are available in German:", "german_link": "All articles (German)",
    },
    "es": {
        "base": "/es/conocimiento/", "out": HERE.parent / "public" / "es" / "conocimiento", "html": "es",
        "locale": "es_ES", "hreflang": "es", "kicker": "Conocimiento", "updated": "Actualizado:", "gefragt": "Lo preguntasteis",
        "sources": "Fuentes", "tosource": "Ver fuente",
        "fulllist": 'La lista completa de fuentes está en la app, en <a href="/hilfe">Ayuda y preguntas frecuentes</a>.',
        "try_h": "Prueba Rhythmus",
        "try_p": "Ciclo, entrenamiento y alimentación en una app. Gratis, sin publicidad y sin cuenta: tus datos se quedan en tu dispositivo.",
        "open": "Abrir ahora", "back": "← Todos los artículos", "more": "Leer más →", "app": "Abrir la app",
        "ov_title": "Conocimiento", "ov_meta": "Salud de la mujer: artículos con fuentes – Rhythmus",
        "ov_desc": "Endometriosis, TDPM, regla abundante, perimenopausia, suelo pélvico y más, cada afirmación con su fuente.",
        "ov_lead": "Artículos sobre la salud de la mujer, también sobre temas de los que se habla poco. Describimos lo que se sabe y citamos una fuente para cada afirmación.",
        "german": "Hay más artículos en alemán:", "german_link": "Todos los artículos (en alemán)",
    },
}

_NACH_SLUG = {a["slug"]: a for a in ARTICLES}


def url_fuer(de_slug: str, lang: str) -> str:
    # Mythen-Check und Änderungen sind keine Artikel, haben aber je Sprache eine eigene Adresse.
    sonder = {"mythen-check": MYTHEN_SEITE, "aenderungen": AENDERUNGEN_SEITE}.get(de_slug)
    if sonder:
        return sonder[lang]["pfad"]
    art = _NACH_SLUG.get(de_slug)
    fassung = (art or {}).get("i18n", {}).get(lang)
    return f"{SPRACHEN[lang]['base']}{fassung['slug']}/" if fassung else f"/wissen/{de_slug}/"


def links_umbiegen(html_text: str, lang: str) -> str:
    return re.sub(r'href="/wissen/([a-z0-9-]+)/"', lambda m: f'href="{url_fuer(m.group(1), lang)}"', html_text)


def alternates(art: dict) -> str:
    """hreflang-Verweise zwischen der deutschen Seite und ihren Übersetzungen."""
    if not art.get("i18n"):
        return ""
    zeilen = [f'<link rel="alternate" hreflang="de" href="{SITE}/wissen/{art["slug"]}/">']
    for lang, f in art["i18n"].items():
        zeilen.append(f'<link rel="alternate" hreflang="{SPRACHEN[lang]["hreflang"]}" href="{SITE}{SPRACHEN[lang]["base"]}{f["slug"]}/">')
    zeilen.append(f'<link rel="alternate" hreflang="x-default" href="{SITE}/wissen/{art["slug"]}/">')
    return "\n".join(zeilen)


SPRACHNAME = {"de": "Deutsch", "en": "English", "es": "Español"}
AUCH_AUF = {"de": "Auch auf:", "en": "Also in:", "es": "También en:"}


def sprachzeile(art: dict, aktuell: str) -> str:
    """Sichtbare Links zu den anderen Sprachfassungen eines Artikels."""
    if not art.get("i18n"):
        return ""
    ziele = [("de", f'/wissen/{art["slug"]}/')] + [
        (l, f'{SPRACHEN[l]["base"]}{f["slug"]}/') for l, f in art["i18n"].items()
    ]
    links = " · ".join(f'<a href="{h}" hreflang="{l}" lang="{l}">{SPRACHNAME[l]}</a>' for l, h in ziele if l != aktuell)
    return f'<p class="stand">{AUCH_AUF[aktuell]} {links}</p>'


def shell_fuer(lang: str) -> str:
    """Die Hülle auf Sprache und Locale umgestellt; Kopf und Fuß kommen aus `huelle`."""
    L = SPRACHEN[lang]
    return _shell(lang).replace('<html lang="de">', f'<html lang="{L["html"]}">').replace('content="de_DE"', f'content="{L["locale"]}"')


MONATE_DE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August",
             "September", "Oktober", "November", "Dezember"]
MONATE = {
    "en": ["January", "February", "March", "April", "May", "June", "July", "August",
           "September", "October", "November", "December"],
    "es": ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
           "septiembre", "octubre", "noviembre", "diciembre"],
}
# Deutsche Zusätze in den Quellenangaben; Titel bleiben im Original.
QUELLE_WOERTER = {
    "en": [("Deutsche Gesellschaft für Ernährung", "German Nutrition Society (DGE)"),
           ("Deutsche Herzstiftung", "German Heart Foundation (Deutsche Herzstiftung)"),
           ("(Serie Menopause)", "(Menopause series)"), ("gültig ab", "valid from")],
    "es": [("Deutsche Gesellschaft für Ernährung", "Sociedad Alemana de Nutrición (DGE)"),
           ("Deutsche Herzstiftung", "Fundación Alemana del Corazón (Deutsche Herzstiftung)"),
           ("(Serie Menopause)", "(serie sobre la menopausia)"), ("gültig ab", "vigente desde")],
}


def quelle_lokal(text: str, lang: str) -> str:
    """Übersetzt die deutschen Zusätze einer Quellenangabe (dieselbe Regel wie `quelleLokal` in der App)."""
    en = lang == "en"
    text = re.sub(r"\(überarbeitet (\d{4})\)", r"(revised \1)" if en else r"(revisado en \1)", text)
    text = re.sub(r"\(Ableitung (\d{4})\)", r"(reference values, \1)" if en else r"(valores de referencia, \1)", text)
    text = re.sub(r"\(korrigiert ", "(corrected " if en else "(corregido ", text)

    def datum(m):
        tag, monat, jahr = m.group(1), MONATE_DE.index(m.group(2)), m.group(3)
        name = MONATE[lang][monat]
        return f"{tag} {name} {jahr}" if en else f"{tag} de {name} de {jahr}"

    text = re.sub(r"(\d{1,2})\. (" + "|".join(MONATE_DE) + r") (\d{4})", datum, text)
    for alt, neu in QUELLE_WOERTER[lang]:
        text = text.replace(alt, neu)
    return text


def render_sources_i18n(ids, lang: str) -> str:
    L = SPRACHEN[lang]
    rows = []
    for sid in ids:
        authors, title, publisher, url = SOURCES[sid]
        authors, publisher = quelle_lokal(authors, lang), quelle_lokal(publisher, lang)
        rows.append(
            f'<li>{authors}: <em>{title}</em>. {publisher}. '
            f'<a href="{url}" rel="noopener nofollow" target="_blank">{L["tosource"]}</a></li>'
        )
    return (
        f'<div class="sources"><h2>{L["sources"]}</h2><ol>' + "".join(rows) + "</ol>"
        f'<p style="margin-top:16px;font-size:13px;color:var(--soft)">{L["fulllist"]}</p></div>'
    )


def build_article_i18n(art: dict, lang: str) -> None:
    L = SPRACHEN[lang]
    f = art["i18n"][lang]
    body = links_umbiegen(render_body([tuple(b) for b in f["body"]]), lang)
    content = (
        f'<div class="kicker">{L["kicker"]}' + (f' · {L["gefragt"]}' if art.get("gefragt") else "") + '</div>'
        f'<h1>{f["title"]}</h1>'
        + kurz_box(f.get("kurz"), lang) +
        f'<p class="lead">{f["lead"]}</p>'
        + (f'<p class="stand">{L["updated"]} {f["updated"][1]}</p>' if f.get("updated") else "")
        + sprachzeile(art, lang)
        + f'<article>{body}</article>'
        + render_sources_i18n(art["sources"], lang)
        + verwandte(art, lang)
        + durchsicht_hinweis(lang)
        + f'<div class="box"><h2>{L["try_h"]}</h2><p>{L["try_p"]}</p>'
        f'<a class="cta" href="/">{L["open"]}</a></div>'
        f'<a class="back" href="{L["base"]}">{L["back"]}</a>'
    )
    canonical = f"{SITE}{L['base']}{f['slug']}/"
    jsonld = article_jsonld(
        {**art, "title": f["title"], "description": f["description"], "updated": f.get("updated"),
         "kurz": f.get("kurz")},
        lang_tag=L["html"], canonical=canonical,
    )
    page = shell_fuer(lang).format(
        meta_title=esc(f["meta_title"]), description=esc(f["description"]), canonical=canonical,
        og_title=esc(f["title"]), og_type="article", site=SITE, css=CSS + KURZ_CSS, jsonld=jsonld, content=content,
    )
    page = page.replace(f'<link rel="canonical" href="{canonical}">', f'<link rel="canonical" href="{canonical}">\n{alternates(art)}')
    ordner = L["out"] / f["slug"]
    ordner.mkdir(parents=True, exist_ok=True)
    (ordner / "index.html").write_text(page, encoding="utf-8")


def build_overview_i18n(lang: str) -> None:
    L = SPRACHEN[lang]
    liste = [a for a in ARTICLES if lang in a.get("i18n", {})]
    cards = karten_nach_thema(liste, lang, lambda a: (
        f'<a class="card" href="{L["base"]}{a["i18n"][lang]["slug"]}/"><h2>{a["i18n"][lang]["title"]}</h2>'
        f'<p>{a["i18n"][lang]["description"]}</p><div class="more">{L["more"]}</div></a>'))
    content = (
        f'<div class="kicker">Rhythmus</div><h1>{L["ov_title"]}</h1>'
        f'<p class="lead">{L["ov_lead"]}</p>'
        f'<div class="cards">{mythen_karte(lang)}{aenderungen_karte(lang)}</div>{cards}'
        # Der Verweis aufs Deutsche nur, solange dort noch Artikel ohne Übersetzung stehen.
        + (f'<p style="margin-top:36px">{L["german"]} <a href="/wissen/">{L["german_link"]}</a></p>'
           if len(liste) < len(ARTICLES) else "")
        + f'<div class="box"><h2>{L["try_h"]}</h2><p>{L["try_p"]}</p>'
        f'<a class="cta" href="/">{L["app"]}</a></div>'
    )
    canonical = f"{SITE}{L['base']}"
    page = shell_fuer(lang).format(
        meta_title=esc(L["ov_meta"]), description=esc(L["ov_desc"]), canonical=canonical,
        og_title=esc(f'{L["ov_title"]} – Rhythmus'), og_type="website", site=SITE, css=CSS, jsonld="", content=content,
    )
    L["out"].mkdir(parents=True, exist_ok=True)
    (L["out"] / "index.html").write_text(page, encoding="utf-8")


# ------------------------------------------------------- Mythen-Check ----
# Seit dem 30.09.2026: src/content/mythen.json, dieselbe Datei wie in der App.
# Jede Antwort gibt nur wieder, was im verlinkten Artikel mit derselben Quelle
# steht (geprüft in src/lib/mythen.test.ts).

MYTHEN = json.loads((HERE.parent / "src" / "content" / "mythen.json").read_text(encoding="utf-8"))["mythen"]

MYTHEN_SEITE = {
    "de": {"pfad": "/wissen/mythen-check/", "out": OUT / "mythen-check", "kicker": "Wissen",
           "title": "Mythen-Check: Zyklus, Training, Frauengesundheit",
           "meta": "Mythen-Check: Was an Zyklus-Mythen dran ist – mit Quellen | Rhythmus",
           "desc": "Eisprung an Tag 14, kein Sport während der Periode, Training nach Zyklusphase: {n} verbreitete Behauptungen, jede mit Urteil und Quelle.",
           "lead": "{n} Behauptungen, die man oft hört – geprüft an den Studien und Leitlinien, auf die sich unsere Artikel stützen. Wo es mehr zu sagen gibt, steht es im verlinkten Artikel.",
           "labels": {"stimmt": "Stimmt", "teils": "Teilweise", "nicht_belegt": "Nicht belegt", "stimmt_nicht": "Stimmt nicht"},
           "erkl": "„Stimmt“ und „Stimmt nicht“ heißt: Die Quellen sprechen klar dafür oder dagegen. „Teilweise“: Ein Kern ist richtig, die Behauptung geht darüber hinaus. „Nicht belegt“: Die Studien zeigen den behaupteten Nutzen nicht.",
           "mehr": "Mehr dazu:", "quellen": "Quellen", "zur_quelle": "Zur Quelle", "anf": ("„", "“"),
           "back": "← Alle Beiträge", "karte": "Zum Mythen-Check →",
           "karte_p": "{n} verbreitete Behauptungen zu Zyklus, Training und Frauengesundheit – jede mit Urteil und Quelle."},
    "en": {"pfad": "/en/knowledge/myth-check/", "out": SPRACHEN["en"]["out"] / "myth-check", "kicker": "Knowledge",
           "title": "Myth check: cycle, training, women's health",
           "meta": "Myth check: what's true about common cycle myths – with sources | Rhythmus",
           "desc": "Ovulation on day 14, no exercise on your period, training by cycle phase: {n} common claims, each with a verdict and a source.",
           "lead": "{n} claims you hear a lot, checked against the studies and guidelines our articles are built on. Where there's more to say, it's in the linked article.",
           "labels": {"stimmt": "True", "teils": "Partly", "nicht_belegt": "Not supported", "stimmt_nicht": "False"},
           "erkl": "“True” and “False” mean the sources clearly support or contradict the claim. “Partly”: there's something to it, but the claim goes further. “Not supported”: the studies don't show the claimed benefit.",
           "mehr": "More on this:", "quellen": "Sources", "zur_quelle": "View source", "anf": ("“", "”"),
           "back": "← All articles", "karte": "Go to the myth check →",
           "karte_p": "{n} common claims about cycles, training and women's health, each with a verdict and a source."},
    "es": {"pfad": "/es/conocimiento/mitos/", "out": SPRACHEN["es"]["out"] / "mitos", "kicker": "Conocimiento",
           "title": "Mitos a prueba: ciclo, entrenamiento y salud de la mujer",
           "meta": "Mitos a prueba: qué hay de cierto en los mitos del ciclo, con fuentes | Rhythmus",
           "desc": "Ovulación el día 14, nada de deporte con la regla, entrenar según la fase: {n} afirmaciones frecuentes, cada una con veredicto y fuente.",
           "lead": "{n} afirmaciones que se oyen a menudo, contrastadas con los estudios y guías en los que se basan nuestros artículos. Donde hay más que decir, está en el artículo enlazado.",
           "labels": {"stimmt": "Cierto", "teils": "En parte", "nicht_belegt": "Sin pruebas", "stimmt_nicht": "Falso"},
           "erkl": "«Cierto» y «Falso» significan que las fuentes respaldan o contradicen claramente la afirmación. «En parte»: hay algo de verdad, pero la afirmación va más allá. «Sin pruebas»: los estudios no muestran el beneficio que se afirma.",
           "mehr": "Más información:", "quellen": "Fuentes", "zur_quelle": "Ver fuente", "anf": ("«", "»"),
           "back": "← Todos los artículos", "karte": "Ver los mitos →",
           "karte_p": "{n} afirmaciones frecuentes sobre el ciclo, el entrenamiento y la salud de la mujer, cada una con veredicto y fuente."},
}

MYTHEN_CSS = """
.urteil{display:inline-block;font-size:11.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;
        padding:4px 10px;border-radius:8px}
.u-stimmt{background:rgba(47,122,79,.12);color:#2f7a4f}
.u-teils{background:rgba(245,184,96,.2);color:#8a520f}
.u-nicht_belegt{background:rgba(26,111,192,.1);color:#1a6fc0}
.u-stimmt_nicht{background:rgba(200,64,95,.1);color:#a8324f}
.mythos{margin-top:18px;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:20px 22px}
.mythos h2{margin-top:10px;font-size:18px;font-weight:600;line-height:1.4}
.mythos p{margin-top:8px;font-size:15.5px}
.mythos .mehr{font-size:14px;color:var(--soft)}
.mythos details{margin-top:10px;font-size:13.5px;color:var(--soft)}
.mythos summary{cursor:pointer}
.mythos ol{margin-top:8px;padding-left:19px}
.mythos li{margin-top:8px;line-height:1.5}
.erkl{margin-top:22px;font-size:14.5px;color:var(--soft)}
"""


def mythen_alternates() -> str:
    z = [f'<link rel="alternate" hreflang="{l}" href="{SITE}{M["pfad"]}">' for l, M in MYTHEN_SEITE.items()]
    z.append(f'<link rel="alternate" hreflang="x-default" href="{SITE}{MYTHEN_SEITE["de"]["pfad"]}">')
    return "\n".join(z)


def build_mythen(lang: str) -> None:
    M = MYTHEN_SEITE[lang]
    n = len(MYTHEN)
    eintraege = []
    for m in MYTHEN:
        tx = m[lang]
        art = _NACH_SLUG[m["artikel"]]
        f = art["i18n"].get(lang) if lang != "de" else None
        titel = f["title"] if f else art["title"]
        href = f'/wissen/{art["slug"]}/' if lang == "de" else url_fuer(art["slug"], lang)
        quellen = []
        for sid in m["quellen"]:
            authors, title, publisher, url = SOURCES[sid]
            if lang != "de":
                authors, publisher = quelle_lokal(authors, lang), quelle_lokal(publisher, lang)
            quellen.append(f'<li>{authors}: <em>{title}</em>. {publisher}. '
                           f'<a href="{url}" rel="noopener nofollow" target="_blank">{M["zur_quelle"]}</a></li>')
        eintraege.append(
            f'<section class="mythos" id="{m["id"]}">'
            f'<span class="urteil u-{m["urteil"]}">{M["labels"][m["urteil"]]}</span>'
            f'<h2>{M["anf"][0]}{tx["behauptung"]}{M["anf"][1]}</h2>'
            f'<p>{tx["antwort"]}</p>'
            f'<p class="mehr">{M["mehr"]} <a href="{href}">{titel}</a></p>'
            f'<details><summary>{M["quellen"]} ({len(quellen)})</summary><ol>{"".join(quellen)}</ol></details>'
            "</section>"
        )
    L = SPRACHEN.get(lang)
    zeile = " · ".join(
        f'<a href="{MYTHEN_SEITE[l]["pfad"]}" hreflang="{l}" lang="{l}">{SPRACHNAME[l]}</a>' for l in MYTHEN_SEITE if l != lang)
    content = (
        f'<div class="kicker">{M["kicker"]}</div><h1>{M["title"]}</h1>'
        f'<p class="lead">{M["lead"].format(n=n)}</p>'
        f'<p class="stand">{AUCH_AUF[lang]} {zeile}</p>'
        f'<p class="erkl">{M["erkl"]}</p>'
        + "".join(eintraege)
        + (f'<div class="box"><h2>{L["try_h"]}</h2><p>{L["try_p"]}</p><a class="cta" href="/">{L["open"]}</a></div>' if L else
           '<div class="box"><h2>Rhythmus ausprobieren</h2><p>Zyklus, Training und Ernährung in einer App. Kostenlos, '
           'werbefrei, ohne Konto – deine Daten bleiben auf deinem Gerät.</p><a class="cta" href="/">Jetzt öffnen</a></div>')
        + f'<a class="back" href="{"/wissen/" if lang == "de" else L["base"]}">{M["back"]}</a>'
    )
    shell = SHELL if lang == "de" else shell_fuer(lang)
    canonical = f"{SITE}{M['pfad']}"
    page = shell.format(
        meta_title=esc(M["meta"]), description=esc(M["desc"].format(n=n)), canonical=canonical,
        og_title=esc(M["title"]), og_type="article", site=SITE, css=CSS + MYTHEN_CSS, jsonld="", content=content,
    )
    page = page.replace(f'<link rel="canonical" href="{canonical}">', f'<link rel="canonical" href="{canonical}">\n{mythen_alternates()}')
    M["out"].mkdir(parents=True, exist_ok=True)
    (M["out"] / "index.html").write_text(page, encoding="utf-8")


def mythen_karte(lang: str) -> str:
    M = MYTHEN_SEITE[lang]
    return (f'<a class="card" href="{M["pfad"]}"><h2>{M["title"]}</h2>'
            f'<p>{M["karte_p"].format(n=len(MYTHEN))}</p><div class="more">{M["karte"]}</div></a>')


# -------------------------------------------------- Was wir geändert haben ----
# Seit dem 30.09.2026: src/content/evidenz-updates.json, dieselbe Datei wie in
# der App (/themen/aenderungen). Quellen kommen aus wissen.json oder, wo sie nur
# in der App stehen, aus src/lib/sources.ts.

UPDATES = sorted(json.loads((HERE.parent / "src" / "content" / "evidenz-updates.json").read_text(encoding="utf-8"))["updates"],
                 key=lambda u: u["datum"], reverse=True)

_SRC_TS = (HERE.parent / "src" / "lib" / "sources.ts").read_text(encoding="utf-8")


def quelle_any(sid: str):
    if sid in SOURCES:
        return SOURCES[sid]
    m = re.search(r"\n  " + re.escape(sid) + r': \{\s*authors: "([^"]*)",\s*title: "([^"]*)",\s*publisher: "([^"]*)",\s*url: "([^"]*)"', _SRC_TS)
    if not m:
        raise KeyError(sid)
    return tuple(html.escape(x, quote=False) if i < 3 else x for i, x in enumerate(m.groups()))


AENDERUNGEN_SEITE = {
    "de": {"pfad": "/wissen/aenderungen/", "out": OUT / "aenderungen", "kicker": "Wissen",
           "title": "Was wir geändert haben – und warum",
           "meta": "Was wir an Rhythmus geändert haben, weil die Studienlage es verlangt | Rhythmus",
           "desc": "Jede inhaltliche Änderung an der Zyklus-App Rhythmus mit Datum, Vorher, Jetzt und Begründung – auch Funktionen, die wir nach eigener Prüfung wieder entfernt haben.",
           "lead": "Wenn neue Studien oder eine eigene Prüfung zeigen, dass etwas in Rhythmus nicht stimmt, ändern wir es und schreiben es hier auf: was vorher war, was jetzt gilt und warum.",
           "vorher": "Vorher", "jetzt": "Jetzt", "warum": "Warum", "version": "Version", "nie": "nie veröffentlicht",
           "eigene": "Grund war eine eigene Prüfung.", "mehr": "Mehr dazu:", "quellen": "Quellen", "zur_quelle": "Zur Quelle",
           "back": "← Alle Beiträge", "karte": "Zu den Änderungen →", "locale": "de-DE",
           "karte_p": "{n} Änderungen an der App, jede mit Vorher, Jetzt, Begründung und Quelle."},
    "en": {"pfad": "/en/knowledge/changes/", "out": SPRACHEN["en"]["out"] / "changes", "kicker": "Knowledge",
           "title": "What we've changed – and why",
           "meta": "What we've changed in Rhythmus because the evidence called for it | Rhythmus",
           "desc": "Every content change to the Rhythmus cycle app with date, before, now and reasons – including features we removed again after our own checks.",
           "lead": "When new studies or our own checks show that something in Rhythmus isn't right, we change it and note it here: what it was before, what applies now and why.",
           "vorher": "Before", "jetzt": "Now", "warum": "Why", "version": "Version", "nie": "never released",
           "eigene": "The reason was our own check.", "mehr": "More on this:", "quellen": "Sources", "zur_quelle": "View source",
           "back": "← All articles", "karte": "See the changes →", "locale": "en-GB",
           "karte_p": "{n} changes to the app, each with before, now, reasons and sources."},
    "es": {"pfad": "/es/conocimiento/cambios/", "out": SPRACHEN["es"]["out"] / "cambios", "kicker": "Conocimiento",
           "title": "Lo que hemos cambiado y por qué",
           "meta": "Lo que hemos cambiado en Rhythmus porque lo pedían los estudios | Rhythmus",
           "desc": "Cada cambio de contenido en la app de ciclo Rhythmus con fecha, antes, ahora y motivo, también funciones que retiramos tras comprobarlas.",
           "lead": "Cuando nuevos estudios o una comprobación propia muestran que algo en Rhythmus no está bien, lo cambiamos y lo anotamos aquí: qué había antes, qué vale ahora y por qué.",
           "vorher": "Antes", "jetzt": "Ahora", "warum": "Por qué", "version": "Versión", "nie": "nunca publicado",
           "eigene": "El motivo fue una comprobación propia.", "mehr": "Más información:", "quellen": "Fuentes", "zur_quelle": "Ver fuente",
           "back": "← Todos los artículos", "karte": "Ver los cambios →", "locale": "es-ES",
           "karte_p": "{n} cambios en la app, cada uno con antes, ahora, motivo y fuente."},
}

MONAT_NAME = {"de": MONATE_DE, **MONATE}


def datum_lang(iso: str, lang: str) -> str:
    j, m, t = iso.split("-")
    name = MONAT_NAME[lang][int(m) - 1]
    return {"de": f"{int(t)}. {name} {j}", "en": f"{int(t)} {name} {j}", "es": f"{int(t)} de {name} de {j}"}[lang]


AENDERUNGEN_CSS = """
.aend dl{margin-top:10px;display:grid;grid-template-columns:auto 1fr;gap:8px 14px;font-size:15.5px}
.aend dt{font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--soft);padding-top:3px}
.aend dd{margin:0}
.aend .kopf{font-size:13px;color:var(--soft)}
@media (max-width:420px){.aend dl{grid-template-columns:1fr;gap:2px}.aend dd{margin-bottom:8px}}
"""


def build_aenderungen(lang: str) -> None:
    M = AENDERUNGEN_SEITE[lang]
    teile = []
    for u in UPDATES:
        tx = u[lang]
        mehr = ""
        if u["artikel"]:
            art = _NACH_SLUG[u["artikel"]]
            f = art["i18n"].get(lang) if lang != "de" else None
            href = f'/wissen/{art["slug"]}/' if lang == "de" else url_fuer(art["slug"], lang)
            mehr = f'<p class="mehr">{M["mehr"]} <a href="{href}">{f["title"] if f else art["title"]}</a></p>'
        if u["quellen"]:
            rows = []
            for sid in u["quellen"]:
                authors, title, publisher, url = quelle_any(sid)
                if lang != "de":
                    authors, publisher = quelle_lokal(authors, lang), quelle_lokal(publisher, lang)
                rows.append(f'<li>{authors}: <em>{title}</em>. {publisher}. '
                            f'<a href="{url}" rel="noopener nofollow" target="_blank">{M["zur_quelle"]}</a></li>')
            quellen = f'<details><summary>{M["quellen"]} ({len(rows)})</summary><ol>{"".join(rows)}</ol></details>'
        else:
            quellen = f'<p class="mehr">{M["eigene"]}</p>'
        ver = f'{M["version"]} {u["version"]}' if u["version"] else M["nie"]
        teile.append(
            f'<section class="mythos aend" id="{u["id"]}"><p class="kopf">{datum_lang(u["datum"], lang)} · {ver}</p>'
            f'<h2>{tx["titel"]}</h2><dl><dt>{M["vorher"]}</dt><dd>{tx["vorher"]}</dd>'
            f'<dt>{M["jetzt"]}</dt><dd>{tx["jetzt"]}</dd><dt>{M["warum"]}</dt><dd>{tx["warum"]}</dd></dl>'
            f'{mehr}{quellen}</section>'
        )
    L = SPRACHEN.get(lang)
    zeile = " · ".join(f'<a href="{AENDERUNGEN_SEITE[l]["pfad"]}" hreflang="{l}" lang="{l}">{SPRACHNAME[l]}</a>'
                       for l in AENDERUNGEN_SEITE if l != lang)
    content = (
        f'<div class="kicker">{M["kicker"]}</div><h1>{M["title"]}</h1><p class="lead">{M["lead"]}</p>'
        f'<p class="stand">{AUCH_AUF[lang]} {zeile}</p>'
        + "".join(teile)
        + (f'<div class="box"><h2>{L["try_h"]}</h2><p>{L["try_p"]}</p><a class="cta" href="/">{L["open"]}</a></div>' if L else
           '<div class="box"><h2>Rhythmus ausprobieren</h2><p>Zyklus, Training und Ernährung in einer App. Kostenlos, '
           'werbefrei, ohne Konto – deine Daten bleiben auf deinem Gerät.</p><a class="cta" href="/">Jetzt öffnen</a></div>')
        + f'<a class="back" href="{"/wissen/" if lang == "de" else L["base"]}">{M["back"]}</a>'
    )
    shell = SHELL if lang == "de" else shell_fuer(lang)
    canonical = f"{SITE}{M['pfad']}"
    alt = "\n".join([f'<link rel="alternate" hreflang="{l}" href="{SITE}{X["pfad"]}">' for l, X in AENDERUNGEN_SEITE.items()]
                    + [f'<link rel="alternate" hreflang="x-default" href="{SITE}{AENDERUNGEN_SEITE["de"]["pfad"]}">'])
    page = shell.format(meta_title=esc(M["meta"]), description=esc(M["desc"]), canonical=canonical, og_title=esc(M["title"]),
                        og_type="article", site=SITE, css=CSS + MYTHEN_CSS + AENDERUNGEN_CSS, jsonld="", content=content)
    page = page.replace(f'<link rel="canonical" href="{canonical}">', f'<link rel="canonical" href="{canonical}">\n{alt}')
    M["out"].mkdir(parents=True, exist_ok=True)
    (M["out"] / "index.html").write_text(page, encoding="utf-8")


def aenderungen_karte(lang: str) -> str:
    M = AENDERUNGEN_SEITE[lang]
    return (f'<a class="card" href="{M["pfad"]}"><h2>{M["title"]}</h2>'
            f'<p>{M["karte_p"].format(n=len(UPDATES))}</p><div class="more">{M["karte"]}</div></a>')


# ------------------------------------------- Fachliche Durchsicht gesucht ----
# Seit dem 28.10.2026. Fachleute sollen sich von sich aus melden: Kalt-Mails an
# selbst gesuchte Praxen kommen nicht in Frage (§ 7 UWG, LSSI in Spanien), und
# die 17 Anfragen vom 30.09. brachten keine inhaltliche Antwort. Jeder Artikel
# verlinkt die Seite in seiner Sprache (`durchsicht_hinweis`). Genannt wird nur,
# wer schriftlich zustimmt; Kontakt nach Abschnitt 6 der Datenschutzerklärung.

_DURCHSICHT_ARTIKEL = ["lutealphase-was-passiert", "wassereinlagerungen-vor-der-periode", "heisshunger-vor-der-periode",
                       "eisen-periode-sport", "eisenmangel-ohne-blutarmut", "beckenboden-inkontinenz-sport"]
_MAILTO = "mailto:contact@rhythmus.app?subject="

DURCHSICHT_SEITE = {
    "de": {
        "pfad": "/wissen/fachliche-durchsicht/", "out": OUT / "fachliche-durchsicht", "kicker": "Mitmachen",
        "title": "Fachliche Durchsicht gesucht",
        "meta": "Fachliche Durchsicht gesucht: Ärztinnen, Ärzte und Hebammen | Rhythmus",
        "desc": "Wir suchen Ärztinnen, Ärzte und Hebammen, die unsere Artikel zu Zyklus und Frauengesundheit gegenlesen. "
                "15 bis 20 Minuten, Nennung mit Name und Link, kein Honorar.",
        "lead": "Wir schreiben über Zyklus, Training und Frauengesundheit und belegen jede Aussage mit einer Quelle. "
                "Was uns fehlt, ist der Blick von Menschen, die jeden Tag mit diesen Fragen arbeiten.",
        "hinweis": "Sie sind Ärztin, Arzt oder Hebamme?", "hinweis_link": "Prüfen Sie diesen Artikel mit.",
        "betreff": "Fachliche%20Durchsicht", "back": "← Alle Beiträge", "uebersicht": "/wissen/",
        "body": [
            ("h2", "Worum wir bitten"),
            ("p", "Sie lesen einen oder mehrere unserer Artikel und sagen uns, was falsch, überzogen oder unvollständig ist. "
                  "Jeder Artikel ist in drei bis fünf Minuten gelesen. Eine kurze Antwort reicht, zum Beispiel "
                  "„Artikel 2 passt, beim dritten fehlt ein Hinweis auf …“."),
            ("h2", "Wen wir suchen"),
            ("ul", ["Ärztinnen und Ärzte, vor allem aus Gynäkologie, Allgemein- und Sportmedizin",
                    "Hebammen",
                    "Fachleute für Ernährung, etwa aus Ökotrophologie oder Diätassistenz"]),
            ("p", "Unsere Artikel gibt es auf Deutsch, Englisch und Spanisch. Eine Durchsicht in jeder dieser Sprachen hilft uns."),
            ("h2", "Was Sie davon haben"),
            ("ul", ["Auf Wunsch nennen wir Sie unter den Artikeln, die Sie geprüft haben: mit Name, Beruf, Datum der Prüfung "
                    "und einem Link zu Ihrer Praxis oder Website.",
                    "Wir nennen niemanden ohne ausdrückliche schriftliche Zustimmung.",
                    "Jede Korrektur, die Sie anregen, steht mit Begründung auf der Seite "
                    "<a href=\"/wissen/aenderungen/\">Was wir geändert haben</a>.",
                    "Ein Honorar können wir nicht zahlen, weil Rhythmus nichts einnimmt: keine Werbung, kein Abo, kein Verkauf von Daten."]),
            ("h2", "Wo Sie anfangen können"),
            ("p", "Diese Artikel werden am häufigsten gelesen:"),
            ("artikel", None),
            ("h2", "So melden Sie sich"),
            ("p", "Schreiben Sie an <a href=\"{mail}\">contact@rhythmus.app</a> mit dem Betreff „Fachliche Durchsicht“. "
                  "Nennen Sie kurz Ihren Beruf und welche Artikel Sie lesen möchten. Ihre Anmerkungen können Sie auch gleich mitschicken."),
            ("warn", "Ihre E-Mail nutzen wir nur, um die Durchsicht mit Ihnen abzustimmen. Wir geben sie nicht weiter und schreiben "
                     "Ihnen zu nichts anderem. Mehr dazu in Abschnitt 6 der <a href=\"/datenschutz\">Datenschutzerklärung</a>."),
        ],
    },
    "en": {
        "pfad": "/en/knowledge/expert-review/", "out": SPRACHEN["en"]["out"] / "expert-review", "kicker": "Get involved",
        "title": "Looking for expert reviewers",
        "meta": "Expert review wanted: doctors and midwives | Rhythmus",
        "desc": "We are looking for doctors and midwives to review our articles on the menstrual cycle and women's health. "
                "15 to 20 minutes, credit with your name and a link, no fee.",
        "lead": "We write about the menstrual cycle, training and women's health, and back every statement with a source. "
                "What we are missing is the view of people who work with these questions every day.",
        "hinweis": "Are you a doctor or midwife?", "hinweis_link": "Help us review this article.",
        "betreff": "Expert%20review", "back": "← All articles", "uebersicht": "/en/knowledge/",
        "body": [
            ("h2", "What we are asking"),
            ("p", "You read one or more of our articles and tell us what is wrong, overstated or missing. Each article takes "
                  "three to five minutes to read. A short reply is enough, for example “Article 2 is fine, the third one "
                  "should mention …”."),
            ("h2", "Who we are looking for"),
            ("ul", ["Doctors, especially in gynaecology, general practice and sports medicine",
                    "Midwives",
                    "Nutrition professionals such as dietitians"]),
            ("p", "Our articles are available in English, Spanish and German. A review in any of these languages helps us."),
            ("h2", "What you get"),
            ("ul", ["If you wish, we credit you below the articles you reviewed: with your name, profession, the date of the "
                    "review and a link to your practice or website.",
                    "We never name anyone without explicit written consent.",
                    "Every correction you suggest is listed with its reason on the page "
                    "<a href=\"/wissen/aenderungen/\">What we've changed</a>.",
                    "We can't pay a fee, because Rhythmus earns nothing: no ads, no subscription, no selling of data."]),
            ("h2", "Where to start"),
            ("p", "These are our most-read articles:"),
            ("artikel", None),
            ("h2", "How to get in touch"),
            ("p", "Write to <a href=\"{mail}\">contact@rhythmus.app</a> with the subject “Expert review”. Briefly "
                  "mention your profession and which articles you'd like to read. You are welcome to send your comments straight away."),
            ("warn", "We only use your email to arrange the review with you. We don't pass it on and won't write to you about "
                     "anything else. Details are in section 6 of our <a href=\"/datenschutz\">privacy policy</a> (in German)."),
        ],
    },
    "es": {
        "pfad": "/es/conocimiento/revision-profesional/", "out": SPRACHEN["es"]["out"] / "revision-profesional",
        "kicker": "Colabora",
        "title": "Buscamos revisión profesional",
        "meta": "Buscamos revisión profesional: médicas, médicos y matronas | Rhythmus",
        "desc": "Buscamos médicas, médicos y matronas que revisen nuestros artículos sobre el ciclo y la salud de la mujer. "
                "De 15 a 20 minutos, mención con nombre y enlace, sin honorarios.",
        "lead": "Escribimos sobre el ciclo, el entrenamiento y la salud de la mujer, y respaldamos cada afirmación con una fuente. "
                "Nos falta la mirada de quienes trabajan con estas cuestiones cada día.",
        "hinweis": "¿Es usted médica, médico o matrona?", "hinweis_link": "Ayúdenos a revisar este artículo.",
        "betreff": "Revisi%C3%B3n%20profesional", "back": "← Todos los artículos", "uebersicht": "/es/conocimiento/",
        "body": [
            ("h2", "Qué le pedimos"),
            ("p", "Usted lee uno o varios de nuestros artículos y nos dice qué es incorrecto, exagerado o incompleto. Cada artículo "
                  "se lee en tres a cinco minutos. Basta con una respuesta breve, por ejemplo «el artículo 2 está bien, en el "
                  "tercero falta mencionar …»."),
            ("h2", "A quién buscamos"),
            ("ul", ["Médicas y médicos, sobre todo de ginecología, medicina general y medicina deportiva",
                    "Matronas",
                    "Profesionales de la nutrición, por ejemplo dietistas-nutricionistas"]),
            ("p", "Nuestros artículos están en español, inglés y alemán. Una revisión en cualquiera de estos idiomas nos ayuda."),
            ("h2", "Qué obtiene usted"),
            ("ul", ["Si lo desea, le mencionamos debajo de los artículos que haya revisado: con su nombre, profesión, la fecha "
                    "de la revisión y un enlace a su consulta o sitio web.",
                    "Nunca mencionamos a nadie sin su consentimiento expreso por escrito.",
                    "Cada corrección que proponga aparece con su motivo en la página "
                    "<a href=\"/wissen/aenderungen/\">Lo que hemos cambiado</a>.",
                    "No podemos pagar honorarios, porque Rhythmus no ingresa nada: sin publicidad, sin suscripción y sin vender datos."]),
            ("h2", "Por dónde empezar"),
            ("p", "Estos son nuestros artículos más leídos:"),
            ("artikel", None),
            ("h2", "Cómo contactarnos"),
            ("p", "Escriba a <a href=\"{mail}\">contact@rhythmus.app</a> con el asunto «Revisión profesional». "
                  "Indique brevemente su profesión y qué artículos le gustaría leer. También puede enviarnos sus comentarios directamente."),
            ("warn", "Solo usamos su correo para coordinar la revisión con usted. No lo cedemos a nadie y no le escribiremos sobre "
                     "ningún otro tema. Más información en el apartado 6 de nuestra <a href=\"/datenschutz\">política de privacidad</a> (en alemán)."),
        ],
    },
}


def durchsicht_hinweis(lang: str) -> str:
    """Kurze Zeile unter jedem Artikel, verlinkt die Seite in derselben Sprache."""
    D = DURCHSICHT_SEITE[lang]
    return f'<p class="stand" style="margin-top:22px">{D["hinweis"]} <a href="{D["pfad"]}">{D["hinweis_link"]}</a></p>'


def build_durchsicht(lang: str) -> None:
    D = DURCHSICHT_SEITE[lang]
    teile = []
    for kind, value in D["body"]:
        if kind == "artikel":
            items = []
            for slug in _DURCHSICHT_ARTIKEL:
                art = _NACH_SLUG[slug]
                f = art.get("i18n", {}).get(lang) if lang != "de" else None
                titel = f["title"] if f else art["title"]
                href = f"/wissen/{slug}/" if lang == "de" else url_fuer(slug, lang)
                items.append(f'<a href="{href}">{titel}</a>')
            teile.append(("ul", items))
        else:
            teile.append((kind, value.replace("{mail}", _MAILTO + D["betreff"]) if isinstance(value, str) else value))
    body = render_body(teile)
    if lang != "de":
        body = links_umbiegen(body, lang)
    zeile = " · ".join(f'<a href="{DURCHSICHT_SEITE[l]["pfad"]}" hreflang="{l}" lang="{l}">{SPRACHNAME[l]}</a>'
                       for l in DURCHSICHT_SEITE if l != lang)
    content = (
        f'<div class="kicker">{D["kicker"]}</div><h1>{D["title"]}</h1><p class="lead">{D["lead"]}</p>'
        f'<p class="stand">{AUCH_AUF[lang]} {zeile}</p>'
        f'<article>{body}</article>'
        f'<a class="back" href="{D["uebersicht"]}">{D["back"]}</a>'
    )
    shell = SHELL if lang == "de" else shell_fuer(lang)
    canonical = f"{SITE}{D['pfad']}"
    alt = "\n".join([f'<link rel="alternate" hreflang="{l}" href="{SITE}{X["pfad"]}">' for l, X in DURCHSICHT_SEITE.items()]
                    + [f'<link rel="alternate" hreflang="x-default" href="{SITE}{DURCHSICHT_SEITE["de"]["pfad"]}">'])
    page = shell.format(meta_title=esc(D["meta"]), description=esc(D["desc"]), canonical=canonical, og_title=esc(D["title"]),
                        og_type="website", site=SITE, css=CSS, jsonld="", content=content)
    page = page.replace(f'<link rel="canonical" href="{canonical}">', f'<link rel="canonical" href="{canonical}">\n{alt}')
    D["out"].mkdir(parents=True, exist_ok=True)
    (D["out"] / "index.html").write_text(page, encoding="utf-8")


# ------------------------------------------------- Hub "Wechseljahre" ----
# Seit dem 04.11.2026: eine Seite, die alle Artikel des Themas "lebensphasen"
# in Lesereihenfolge buendelt (DE/EN/ES, hreflang). Anlass: Die Wechseljahre-
# Artikel standen in der Search Console auf "Gecrawlt - zurzeit nicht
# indexiert". Die Seite macht keine eigenen Fachaussagen; Titel und
# Beschreibungen kommen aus wissen.json, damit nichts doppelt gepflegt wird.
HUB_THEMA = "lebensphasen"
HUB_GRUPPEN = [
    ("uebergang", ["perimenopause-anzeichen", "fruehe-menopause-poi"]),
    ("beschwerden", ["hitzewallungen-ohne-hormone", "hormontherapie-wechseljahre", "scheidentrockenheit-wechseljahre"]),
    ("danach", ["nach-der-menopause", "knochen-krafttraining-menopause"]),
]
WECHSELJAHRE_SEITE = {
    "de": {
        "pfad": "/wissen/wechseljahre/", "out": OUT / "wechseljahre", "kicker": "Wissen · Überblick",
        "title": "Wechseljahre: alle Beiträge im Überblick",
        "meta": "Wechseljahre – alle Beiträge im Überblick | Rhythmus",
        "desc": "Perimenopause, frühe Menopause, Hitzewallungen, Hormontherapie, Scheidentrockenheit und Knochen: "
                "alle Rhythmus-Artikel zu den Wechseljahren, jeweils mit Quellen.",
        "lead": "Hier stehen alle unsere Beiträge zu Perimenopause, Menopause und der Zeit danach, in einer "
                "sinnvollen Lesereihenfolge. Jeder Artikel nennt seine Quellen. Keiner ersetzt eine ärztliche Beratung.",
        "gruppen": {"uebergang": "Der Übergang", "beschwerden": "Beschwerden und Behandlung", "danach": "Nach der Menopause"},
        "more": "Weiterlesen →", "back": "← Alle Beiträge", "uebersicht": "/wissen/",
        "link": "Wechseljahre: alle Beiträge im Überblick →",
    },
    "en": {
        "pfad": "/en/knowledge/menopause/", "out": HERE.parent / "public" / "en" / "knowledge" / "menopause",
        "kicker": "Knowledge · Overview",
        "title": "Menopause: all articles at a glance",
        "meta": "Menopause – all articles at a glance | Rhythmus",
        "desc": "Perimenopause, early menopause, hot flushes, hormone therapy, vaginal dryness and bones: "
                "all Rhythmus articles on menopause, each with its sources.",
        "lead": "All our articles on perimenopause, menopause and the years after, in a sensible reading order. "
                "Every article cites its sources. None of them replaces medical advice.",
        "gruppen": {"uebergang": "The transition", "beschwerden": "Symptoms and treatment", "danach": "After menopause"},
        "more": "Read more →", "back": "← All articles", "uebersicht": "/en/knowledge/",
        "link": "Menopause: all articles at a glance →",
    },
    "es": {
        "pfad": "/es/conocimiento/menopausia/", "out": HERE.parent / "public" / "es" / "conocimiento" / "menopausia",
        "kicker": "Conocimiento · Resumen",
        "title": "Menopausia: todos los artículos de un vistazo",
        "meta": "Menopausia – todos los artículos de un vistazo | Rhythmus",
        "desc": "Perimenopausia, menopausia precoz, sofocos, terapia hormonal, sequedad vaginal y huesos: "
                "todos los artículos de Rhythmus sobre la menopausia, cada uno con sus fuentes.",
        "lead": "Aquí están todos nuestros artículos sobre la perimenopausia, la menopausia y los años posteriores, "
                "en un orden de lectura lógico. Cada artículo cita sus fuentes. Ninguno sustituye el consejo médico.",
        "gruppen": {"uebergang": "La transición", "beschwerden": "Síntomas y tratamiento", "danach": "Después de la menopausia"},
        "more": "Leer más →", "back": "← Todos los artículos", "uebersicht": "/es/conocimiento/",
        "link": "Menopausia: todos los artículos de un vistazo →",
    },
}


def build_wechseljahre(lang: str) -> None:
    H = WECHSELJAHRE_SEITE[lang]
    im_hub = [s for _, slugs in HUB_GRUPPEN for s in slugs]
    rest = [a["slug"] for a in ARTICLES if a["thema"] == HUB_THEMA and a["slug"] not in im_hub]
    assert not rest, f"Lebensphasen-Artikel fehlen im Hub: {rest}"
    bloecke, teile_ld = [], []
    for gid, slugs in HUB_GRUPPEN:
        karten = []
        for slug in slugs:
            art = _NACH_SLUG[slug]
            url, titel = _fassung(art, lang)
            beschr = art["description"] if lang == "de" else art["i18n"][lang]["description"]
            karten.append(f'<a class="card" href="{url}"><h2>{titel}</h2><p>{beschr}</p>'
                          f'<div class="more">{H["more"]}</div></a>')
            teile_ld.append({"@type": "WebPage", "name": re.sub(r"<[^>]+>", "", titel), "url": f"{SITE}{url}"})
        bloecke.append(f'<h2 class="thema-h">{H["gruppen"][gid]}</h2><div class="cards">{"".join(karten)}</div>')
    methodik = _NACH_SLUG.get(METHODIK_SLUG)
    methodik_satz = ('<p class="stand" style="margin-top:36px">' + METHODIK_SATZ[lang].format(*_fassung(methodik, lang))
                     + "</p>") if methodik else ""
    zeile = " · ".join(f'<a href="{X["pfad"]}" hreflang="{l}" lang="{l}">{SPRACHNAME[l]}</a>'
                       for l, X in WECHSELJAHRE_SEITE.items() if l != lang)
    L = SPRACHEN.get(lang)
    box = (f'<div class="box"><h2>{L["try_h"]}</h2><p>{L["try_p"]}</p><a class="cta" href="/">{L["open"]}</a></div>' if L else
           '<div class="box"><h2>Rhythmus ausprobieren</h2><p>Zyklus, Training und Ernährung in einer App. Kostenlos, '
           'werbefrei, ohne Konto – deine Daten bleiben auf deinem Gerät.</p><a class="cta" href="/">Jetzt öffnen</a></div>')
    content = (
        f'<div class="kicker">{H["kicker"]}</div><h1>{H["title"]}</h1><p class="lead">{H["lead"]}</p>'
        f'<p class="stand">{AUCH_AUF[lang]} {zeile}</p>'
        + "".join(bloecke) + methodik_satz + durchsicht_hinweis(lang) + box
        + f'<a class="back" href="{H["uebersicht"]}">{H["back"]}</a>'
    )
    canonical = f"{SITE}{H['pfad']}"
    ld = {"@context": "https://schema.org", "@type": "CollectionPage", "name": H["title"], "description": H["desc"],
          "url": canonical, "inLanguage": {"de": "de-DE", "en": "en", "es": "es"}[lang],
          "isPartOf": {"@type": "WebSite", "name": "Rhythmus", "url": f"{SITE}/"}, "hasPart": teile_ld}
    jsonld = '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + "</script>"
    shell = SHELL if lang == "de" else shell_fuer(lang)
    alt = "\n".join([f'<link rel="alternate" hreflang="{l}" href="{SITE}{X["pfad"]}">' for l, X in WECHSELJAHRE_SEITE.items()]
                    + [f'<link rel="alternate" hreflang="x-default" href="{SITE}{WECHSELJAHRE_SEITE["de"]["pfad"]}">'])
    page = shell.format(meta_title=esc(H["meta"]), description=esc(H["desc"]), canonical=canonical, og_title=esc(H["title"]),
                        og_type="website", site=SITE, css=CSS, jsonld=jsonld, content=content)
    page = page.replace(f'<link rel="canonical" href="{canonical}">', f'<link rel="canonical" href="{canonical}">\n{alt}')
    H["out"].mkdir(parents=True, exist_ok=True)
    (H["out"] / "index.html").write_text(page, encoding="utf-8")


ENTITAET_KURZ_DE = (
    "Rhythmus ist eine kostenlose Zyklus-App mit Periodenkalender, Ernährungs- und Trainingsplan. "
    "Zu jeder Zyklusphase steht, was die Forschung weiß, mit Quelle. "
    "Ohne Konto und ohne Werbung, die Einträge bleiben auf dem eigenen Gerät."
)


def build_llms() -> None:
    """public/llms.txt: Kurzbeschreibung + wichtigste Adressen fuer Sprachmodelle.

    Seit 04.11.2026. llms.txt ist ein Community-Vorschlag (llmstxt.org), kein
    Standard; ob die grossen Antwortmaschinen die Datei lesen, ist nicht belegt.
    Sie kostet nichts und wird hier aus denselben Daten gebaut wie die Artikel,
    damit sie nie veraltet. Nur Aussagen, die auch auf der Website stehen.
    """
    def plain(t: str) -> str:
        return html.unescape(re.sub(r"<[^>]+>", "", t)).strip()

    zeilen = [
        "# Rhythmus",
        "",
        # Kurzbeschreibung wie in seo/entitaet.md, überall gleich (Website, Stores, Verzeichnisse, Visitenkarte)
        "> " + ENTITAET_KURZ_DE + " Für iOS, Android und im Browser.",
        "",
        "- Rhythmus ist ein unverkäufliches Liebhaberprojekt: kein Abo, keine In-App-Käufe, kein Verkauf von Daten.",
        "- Rhythmus ist kein Medizinprodukt und stellt keine Diagnosen. Die Inhalte ersetzen keine ärztliche Beratung.",
        "- Rhythmus wurde mit Unterstützung von künstlicher Intelligenz erstellt. Das gilt für die App und für die Seiten auf rhythmus.app.",
        "- Die Artikel im Wissensbereich nennen ihre Quellen. Ärztinnen, Ärzte und Hebammen sind eingeladen, "
        f"sie fachlich durchzusehen ({SITE}/wissen/fachliche-durchsicht/).",
        "- Sprachen: Deutsch, Englisch, Spanisch.",
        "",
        "## App",
        "",
        f"- [Rhythmus im Browser]({SITE}/): Startseite und Web-App",
        "- [App Store](https://apps.apple.com/de/app/rhythmus-zyklus-training/id6804829452)",
        "- [Google Play](https://play.google.com/store/apps/details?id=de.arhythmus.app)",
        f"- [Zyklus-App ohne Konto]({SITE}/zyklus-app-ohne-konto/): wie Rhythmus ohne Konto und Cloud funktioniert",
        f"- [Eisprung berechnen]({SITE}/eisprung-berechnen/): kostenloser Rechner",
        f"- [Periode berechnen]({SITE}/periode-berechnen/): kostenloser Rechner",
        f"- [Häufige Fragen]({SITE}/haeufige-fragen/): Vorhersage, Kalorienziel, Daten, Kosten "
        f"(auch auf [Englisch]({SITE}/en/faq/) und [Spanisch]({SITE}/es/preguntas-frecuentes/))",
        "",
        "## Wissen (Deutsch)",
        "",
        f"- [Übersicht]({SITE}/wissen/)",
        f"- [Wechseljahre: alle Beiträge im Überblick]({SITE}/wissen/wechseljahre/)",
        f"- [Mythen-Check]({SITE}/wissen/mythen-check/)",
        f"- [Was wir geändert haben]({SITE}/wissen/aenderungen/): Korrekturen mit Begründung",
    ]
    for a in ARTICLES:
        zeilen.append(f"- [{plain(a['title'])}]({SITE}/wissen/{a['slug']}/): {plain(a['description'])}")
    zeilen += [
        "",
        "## Other languages",
        "",
        f"- [Knowledge (English)]({SITE}/en/knowledge/)",
        f"- [Conocimiento (Español)]({SITE}/es/conocimiento/)",
        "",
        "## Optional",
        "",
        f"- [Hilfe und häufige Fragen]({SITE}/hilfe)",
        f"- [Presse]({SITE}/presse/)",
        f"- [Datenschutzerklärung]({SITE}/datenschutz)",
        f"- [Impressum]({SITE}/impressum)",
        "",
    ]
    ziel = HERE.parent / "public" / "llms.txt"
    ziel.write_text("\n".join(zeilen), encoding="utf-8")
    print(ziel)


def main() -> None:
    build_llms()
    build_overview()
    for lang in DURCHSICHT_SEITE:
        build_durchsicht(lang)
        print(f"{DURCHSICHT_SEITE[lang]['out']}/index.html")
    for art in ARTICLES:
        build_article(art)
    print(f"{OUT}/index.html")
    for lang in WECHSELJAHRE_SEITE:
        build_wechseljahre(lang)
        print(f"{WECHSELJAHRE_SEITE[lang]['out']}/index.html")
    for lang in MYTHEN_SEITE:
        build_mythen(lang)
        print(f"{MYTHEN_SEITE[lang]['out']}/index.html")
        build_aenderungen(lang)
        print(f"{AENDERUNGEN_SEITE[lang]['out']}/index.html")
    for art in ARTICLES:
        print(f"{OUT}/{art['slug']}/index.html")
    for lang in SPRACHEN:
        build_overview_i18n(lang)
        for art in ARTICLES:
            if lang in art.get("i18n", {}):
                build_article_i18n(art, lang)
                print(f"{SPRACHEN[lang]['out']}/{art['i18n'][lang]['slug']}/index.html")


if __name__ == "__main__":
    main()
