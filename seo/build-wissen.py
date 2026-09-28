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
:root{
  --bg:#faf3ec; --card:#fffdfb; --ink:#4a3b5c; --soft:#8a7d97;
  --coral:#e8768c; --orange:#f5b860; --blue:#6fa8c4; --purple:#8b7ba8;
  --line:rgba(74,59,92,.12); --warnbg:rgba(245,184,96,.14);
}
@media (prefers-color-scheme: dark){
  :root{
    --bg:#14101a; --card:#1e1826; --ink:#f3eef7; --soft:#a99cb6;
    --line:rgba(243,238,247,.14); --warnbg:rgba(245,184,96,.10);
  }
}
html{-webkit-text-size-adjust:100%}
body{background:var(--bg);color:var(--ink);font-family:Poppins,-apple-system,BlinkMacSystemFont,
     "Segoe UI",sans-serif;line-height:1.65;-webkit-font-smoothing:antialiased}
.wrap{max-width:720px;margin:0 auto;padding:0 22px}
header{border-bottom:1px solid var(--line)}
header .wrap{display:flex;align-items:center;justify-content:space-between;gap:16px;
             padding-top:16px;padding-bottom:16px}
.brand{display:flex;align-items:center;gap:10px;text-decoration:none;color:var(--ink)}
.brand img{width:34px;height:34px;border-radius:50%}
.brand span{font-weight:600;font-size:17px;letter-spacing:.2px}
.cta{display:inline-block;background:var(--coral);color:#fff;text-decoration:none;
     font-weight:500;font-size:14px;padding:9px 16px;border-radius:99px;white-space:nowrap}
main{padding:40px 0 8px}
.kicker{font-size:12.5px;font-weight:600;letter-spacing:.10em;text-transform:uppercase;
        color:var(--coral);margin-bottom:12px}
h1{font-size:clamp(27px,5.2vw,38px);line-height:1.22;font-weight:600;letter-spacing:-.4px}
.lead{margin-top:18px;font-size:17.5px;color:var(--soft);line-height:1.6}
.stand{margin-top:8px;font-size:13px;color:var(--soft)}
article h2{font-size:21px;font-weight:600;margin-top:38px;letter-spacing:-.2px}
article p{margin-top:15px;font-size:16.5px}
article ul{margin-top:15px;padding-left:20px}
article li{margin-top:9px;font-size:16.5px}
article strong{font-weight:600}
.warn{margin-top:22px;background:var(--warnbg);border-left:3px solid var(--orange);
      border-radius:0 12px 12px 0;padding:15px 18px;font-size:15.5px}
.sources{margin-top:46px;border-top:1px solid var(--line);padding-top:26px}
.sources h2{font-size:13px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;
            color:var(--soft);margin:0}
.sources ol{margin-top:14px;padding-left:19px}
.sources li{margin-top:12px;font-size:13.5px;line-height:1.55;color:var(--soft)}
.sources a{color:var(--purple)}
.box{margin-top:40px;background:var(--card);border:1px solid var(--line);border-radius:18px;
     padding:24px}
.box h2{margin:0;font-size:19px;font-weight:600}
.box p{margin-top:10px;font-size:15.5px;color:var(--soft)}
.box .cta{margin-top:18px}
.cards{margin-top:34px;display:grid;gap:16px}
.card{display:block;background:var(--card);border:1px solid var(--line);border-radius:18px;
      padding:22px;text-decoration:none;color:inherit}
.card h2{font-size:19px;font-weight:600;line-height:1.3}
.card p{margin-top:9px;font-size:15px;color:var(--soft)}
.card .more{margin-top:14px;font-size:14px;font-weight:500;color:var(--coral)}
.back{display:inline-block;margin-top:44px;font-size:14.5px;color:var(--purple);
      text-decoration:none}
footer{margin-top:56px;border-top:1px solid var(--line);padding:26px 0 44px;
       font-size:13.5px;color:var(--soft)}
footer nav{display:flex;flex-wrap:wrap;gap:8px 18px}
footer a{color:var(--soft)}
footer .fine{margin-top:14px;line-height:1.55}
a{color:var(--purple)}
"""

SHELL = """<!doctype html>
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
<header><div class="wrap">
  <a class="brand" href="/"><img src="/logo-mark.png" alt=""><span>rhythmus</span></a>
  <a class="cta" href="/">App öffnen</a>
</div></header>
<main><div class="wrap">
{content}
</div></main>
<footer><div class="wrap">
  <nav>
    <a href="/">Startseite</a>
    <a href="/wissen/">Wissen</a>
    <a href="/eisprung-berechnen/">Eisprung-Rechner</a>
    <a href="/zyklus-app-ohne-konto/">Ohne Konto</a>
    <a href="/hilfe">Hilfe &amp; FAQ</a>
    <a href="/datenschutz">Datenschutz</a>
    <a href="/impressum">Impressum</a>
    <a href="mailto:contact@rhythmus.app">Kontakt</a>
  </nav>
  <p class="fine">Rhythmus ist kostenlos und werbefrei. Die Inhalte auf dieser Seite ersetzen
  keine ärztliche Beratung.</p>
</div></footer>
</body>
</html>
"""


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


def article_jsonld(art: dict) -> str:
    """Schema.org-Auszeichnung. Google versteht daraus, dass es ein Artikel ist."""
    data = (
        '{"@context":"https://schema.org","@type":"Article",'
        f'"headline":"{esc(art["title"])}",'
        f'"description":"{esc(art["description"])}",'
        f'"inLanguage":"de-DE",'
        f'"mainEntityOfPage":"{SITE}/wissen/{art["slug"]}/",'
        f'"image":"{SITE}/og-image.png",'
        + (f'"dateModified":"{art["updated"][0]}",' if art.get("updated") else "")
        +
        '"publisher":{"@type":"Organization","name":"Rhythmus",'
        f'"url":"{SITE}"}}}}'
    )
    return f'<script type="application/ld+json">{data}</script>'


def build_article(art: dict) -> None:
    content = (
        '<div class="kicker">Wissen</div>'
        f'<h1>{art["title"]}</h1>'
        f'<p class="lead">{art["lead"]}</p>'
        + (f'<p class="stand">Aktualisiert: {art["updated"][1]}</p>' if art.get("updated") else "")
        +
        f'<article>{render_body(art["body"])}</article>'
        f'{render_sources(art["sources"])}'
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
        css=CSS,
        jsonld=article_jsonld(art),
        content=content,
    )
    folder = OUT / art["slug"]
    folder.mkdir(parents=True, exist_ok=True)
    (folder / "index.html").write_text(page, encoding="utf-8")


def build_overview() -> None:
    cards = "".join(
        f'<a class="card" href="/wissen/{a["slug"]}/"><h2>{a["title"]}</h2>'
        f'<p>{a["description"]}</p><div class="more">Weiterlesen →</div></a>'
        for a in ARTICLES
    )
    content = (
        f'<div class="kicker">Rhythmus</div><h1>{OVERVIEW["title"]}</h1>'
        f'<p class="lead">{OVERVIEW["lead"]}</p>'
        f'<div class="cards">{cards}</div>'
        # Die beiden Landeseiten sind keine Artikel, gehoeren aber sichtbar auf
        # den Knotenpunkt -- sonst sind sie nur ueber die Sitemap erreichbar.
        '<h2 style="margin-top:46px;font-size:21px;font-weight:600">Außerdem hier</h2>'
        '<div class="cards" style="margin-top:18px">'
        '<a class="card" href="/eisprung-berechnen/"><h2>Eisprung berechnen</h2>'
        '<p>Rechner für Eisprung, fruchtbares Fenster und die nächste Periode – '
        'rückwärts von der nächsten Periode statt starr ab Tag 14.</p>'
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


def main() -> None:
    build_overview()
    for art in ARTICLES:
        build_article(art)
    print(f"{OUT}/index.html")
    for art in ARTICLES:
        print(f"{OUT}/{art['slug']}/index.html")


if __name__ == "__main__":
    main()
