#!/usr/bin/env python3
"""Statische FAQ-Seiten fuer Crawler und Antwortmaschinen (seit 04.11.2026).

/hilfe gibt es nur als React-Route. Ein Crawler ohne JavaScript bekommt dort
die Ersatz-Startseite aus index.html, aber keine einzige Frage. Diese Seiten
liefern dieselben Fragen und Antworten als fertiges HTML, mit
FAQPage-Auszeichnung:

    /haeufige-fragen/            Deutsch
    /en/faq/                     English
    /es/preguntas-frecuentes/    Español

Quelle ist allein src/lib/helpContent.ts, also dieselbe Datei, aus der die App
ihre Hilfe-Seite baut. Hier wird nichts abgeschrieben. Aendert sich dort etwas,
dieses Skript erneut laufen lassen. src/lib/faqSeiten.test.ts schlaegt fehl,
wenn eine Frage aus der App auf der statischen Seite fehlt.

Aufruf:  python3 seo/build-faq.py   (danach npm run build)
Braucht Node.js ab 22.6 (liest die .ts-Datei per --experimental-strip-types).
"""
import html
import json
import pathlib
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import importlib.util

_spec = importlib.util.spec_from_file_location("build_wissen", HERE / "build-wissen.py")
W = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(W)

SITE = W.SITE
PUBLIC = HERE.parent / "public"

SEITEN = {
    "de": {"pfad": "/haeufige-fragen/", "out": PUBLIC / "haeufige-fragen", "html": "de-DE",
           "kicker": "Hilfe", "meta_title": "Häufige Fragen zur Zyklus-App Rhythmus",
           "description": "Antworten zu Rhythmus: Wie zuverlässig ist die Eisprung-Vorhersage, woher kommt das "
                          "Kalorienziel, was passiert mit meinen Daten, ist die App kostenlos? Mit Quellen.",
           "app_link": "Die Hilfe in der App", "kontakt": "Fragen, Fehler oder Wünsche? Schreib uns:",
           "try_h": "Rhythmus öffnen",
           "try_p": "Zyklus, Training und Ernährung in einer App. Kostenlos, werbefrei, ohne Konto – deine Daten bleiben auf deinem Gerät.",
           "open": "Jetzt starten", "back": "← Zum Wissensbereich", "wissen": "/wissen/"},
    "en": {"pfad": "/en/faq/", "out": PUBLIC / "en" / "faq", "html": "en",
           "kicker": "Help", "meta_title": "Frequently asked questions about the Rhythmus cycle app",
           "description": "Answers about Rhythmus: how reliable is the ovulation estimate, where does the calorie "
                          "target come from, what happens to my data, is the app free? With sources.",
           "app_link": "Help inside the app", "kontakt": "Questions, bugs or wishes? Write to us:",
           "try_h": "Open Rhythmus",
           "try_p": "Cycle, training and nutrition in one app. Free, no ads, no account – your data stays on your device.",
           "open": "Get started", "back": "← Knowledge articles", "wissen": "/en/knowledge/"},
    "es": {"pfad": "/es/preguntas-frecuentes/", "out": PUBLIC / "es" / "preguntas-frecuentes", "html": "es",
           "kicker": "Ayuda", "meta_title": "Preguntas frecuentes sobre la app de ciclo Rhythmus",
           "description": "Respuestas sobre Rhythmus: qué tan fiable es la estimación de la ovulación, de dónde sale "
                          "el objetivo de calorías, qué pasa con mis datos, ¿es gratis? Con fuentes.",
           "app_link": "La ayuda dentro de la app", "kontakt": "¿Preguntas, fallos o deseos? Escríbenos:",
           "try_h": "Abrir Rhythmus",
           "try_p": "Ciclo, entrenamiento y alimentación en una app. Gratis, sin anuncios, sin cuenta: tus datos se quedan en tu dispositivo.",
           "open": "Empezar", "back": "← Artículos", "wissen": "/es/conocimiento/"},
}

FAQ_CSS = """
.faq h2{font-size:20px}
.faq details{background:var(--card);border:1px solid var(--line);border-radius:16px;
             padding:16px 20px;margin-top:14px}
.faq summary{font-weight:700;font-size:16.5px;cursor:pointer;list-style-position:outside}
.faq details p{margin-top:12px;font-size:16px}
.how h3{font-size:17px;margin-top:22px}
.how p{margin-top:8px;font-size:16px}
"""


def lade_hilfe() -> dict:
    """HELP_CONTENT aus src/lib/helpContent.ts als JSON holen."""
    code = ("import('./src/lib/helpContent.ts').then(m => "
            "process.stdout.write(JSON.stringify(m.HELP_CONTENT)))")
    versuche = [
        ["node", "--experimental-strip-types", "--no-warnings", "-e", code],
        ["node", "-e", code],  # Node >= 23.6 kann TypeScript ohne Schalter
    ]
    fehler = ""
    for cmd in versuche:
        r = subprocess.run(cmd, cwd=HERE.parent, capture_output=True, text=True)
        if r.returncode == 0 and r.stdout.strip():
            return json.loads(r.stdout)
        fehler = r.stderr.strip()
    sys.exit("helpContent.ts liess sich nicht laden (Node.js >= 22.6 noetig):\n" + fehler)


def antwort_text(item: dict) -> str:
    """Antwort als reiner Text (fuer JSON-LD)."""
    t = item["a"]
    if item.get("link"):
        t += item["link"]["label"] + item.get("aAfter", "")
    return t.strip()


def antwort_html(item: dict) -> str:
    t = html.escape(item["a"])
    if item.get("link"):
        t += f'<a href="{html.escape(item["link"]["to"])}">{html.escape(item["link"]["label"])}</a>'
        t += html.escape(item.get("aAfter", ""))
    return t


def alternates() -> str:
    zeilen = [f'<link rel="alternate" hreflang="{l[:2]}" href="{SITE}{S["pfad"]}">' for l, S in SEITEN.items()]
    zeilen.append(f'<link rel="alternate" hreflang="x-default" href="{SITE}{SEITEN["de"]["pfad"]}">')
    return "\n".join(zeilen)


def jsonld(c: dict, S: dict, canonical: str) -> str:
    data = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "url": canonical,
        "inLanguage": S["html"],
        "isPartOf": {"@type": "WebSite", "@id": f"{SITE}/#website", "name": "Rhythmus", "url": SITE},
        "publisher": {"@type": "Organization", "@id": f"{SITE}/#organization", "name": "Rhythmus", "url": SITE},
        "mainEntity": [
            {"@type": "Question", "name": item["q"],
             "acceptedAnswer": {"@type": "Answer", "text": antwort_text(item)}}
            for item in c["faq"]
        ],
    }
    roh = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    return f'<script type="application/ld+json">{roh}</script>'


def baue(lang: str, c: dict) -> pathlib.Path:
    S = SEITEN[lang]
    canonical = f"{SITE}{S['pfad']}"
    fragen = "".join(
        f'<details open><summary>{html.escape(item["q"])}</summary><p>{antwort_html(item)}</p></details>'
        for item in c["faq"]
    )
    so_gehts = "".join(
        f'<h3>{html.escape(h["title"])}</h3><p>{html.escape(h["text"])}</p>' for h in c["how"]
    )
    inhalt = (
        f'<div class="kicker">{S["kicker"]}</div>'
        f'<h1>{html.escape(c["faqHeading"])}</h1>'
        f'<p class="lead">{html.escape(c["subtitle"])}</p>'
        f'<section class="faq">{fragen}</section>'
        f'<section class="how"><h2 style="margin-top:44px">{html.escape(c["howHeading"])}</h2>{so_gehts}</section>'
        f'<p style="margin-top:30px">{S["kontakt"]} '
        '<a href="mailto:contact@rhythmus.app">contact@rhythmus.app</a> · '
        f'<a href="/hilfe">{S["app_link"]}</a></p>'
        f'<div class="box"><h2>{S["try_h"]}</h2><p>{S["try_p"]}</p>'
        f'<a class="cta" href="/">{S["open"]}</a></div>'
        f'<a class="back" href="{S["wissen"]}">{S["back"]}</a>'
    )
    shell = W.SHELL if lang == "de" else W.shell_fuer(lang)
    seite = shell.format(
        meta_title=W.esc(S["meta_title"]),
        description=W.esc(S["description"]),
        canonical=canonical,
        og_title=W.esc(S["meta_title"]),
        og_type="website",
        site=SITE,
        css=W.CSS + FAQ_CSS,
        jsonld=jsonld(c, S, canonical),
        content=inhalt,
    )
    seite = seite.replace(f'<link rel="canonical" href="{canonical}">',
                          f'<link rel="canonical" href="{canonical}">\n{alternates()}', 1)
    S["out"].mkdir(parents=True, exist_ok=True)
    ziel = S["out"] / "index.html"
    ziel.write_text(seite, encoding="utf-8")
    return ziel


def main() -> None:
    hilfe = lade_hilfe()
    for lang in SEITEN:
        print(baue(lang, hilfe[lang]))


if __name__ == "__main__":
    main()
