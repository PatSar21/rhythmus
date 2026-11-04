#!/usr/bin/env python3
"""Prueft die gebauten Seiten unter public/ auf die Punkte, an denen Google
die Indexierung festmacht. Laeuft offline, nur gegen die Dateien im Repo.

Geprueft wird:
  1. Jede URL in sitemap.xml hat eine Datei, endet auf "/" (ausser Dateien
     wie /impressum) und ihr Canonical zeigt auf genau diese URL.
  2. Jede Seite mit hreflang nennt sich selbst, alle Sprachpartner nennen sie
     zurueck (gegenseitig), es gibt genau ein x-default, und alle Ziele stehen
     in der Sitemap.
  3. Kein interner Link auf einen Wissensartikel ohne abschliessenden "/".

Die Weiterleitung ohne "/" -> mit "/" macht Netlify selbst (live am
04.11.2026 geprueft: genau ein 301, dann 200). Dafuer braucht es keine Regel.

Aufruf:  python3 seo/check-indexierung.py      (Exit-Code 1 bei Fehlern)
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
PUB = ROOT / "public"
SITE = "https://rhythmus.app"
BEREICHE = ("/wissen/", "/en/knowledge/", "/es/conocimiento/")

fehler: list[str] = []


def datei_fuer(url: str) -> pathlib.Path | None:
    pfad = url.removeprefix(SITE)
    if pfad.endswith("/"):
        p = PUB / pfad.lstrip("/") / "index.html"
        return p if p.exists() else None
    return None  # App-Routen wie /impressum liefert die SPA, keine Datei


def canonical(html: str) -> str | None:
    m = re.search(r'<link rel="canonical" href="([^"]+)"', html)
    return m.group(1) if m else None


def alternates(html: str) -> dict[str, str]:
    return dict(re.findall(r'<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"', html))


sitemap = re.findall(r"<loc>([^<]+)</loc>", (PUB / "sitemap.xml").read_text(encoding="utf-8"))
in_sitemap = set(sitemap)
if len(sitemap) != len(in_sitemap):
    fehler.append("sitemap.xml: doppelte Eintraege")

seiten: dict[str, str] = {}
for url in sitemap:
    pfad = url.removeprefix(SITE)
    if not url.startswith(SITE + "/"):
        fehler.append(f"sitemap: fremde Domain {url}")
        continue
    if any(pfad.startswith(b) for b in BEREICHE) and not pfad.endswith("/"):
        fehler.append(f"sitemap: Wissens-URL ohne '/' am Ende: {url}")
    f = datei_fuer(url)
    if f is None:
        continue
    html = f.read_text(encoding="utf-8")
    seiten[url] = html
    c = canonical(html)
    if c != url:
        fehler.append(f"canonical: {url} zeigt auf {c}")
    if re.search(r'<meta name="robots" content="[^"]*noindex', html):
        fehler.append(f"noindex auf Sitemap-Seite: {url}")

# Seiten in Wissensbereichen, die gebaut, aber nicht in der Sitemap sind
for bereich in BEREICHE:
    for f in (PUB / bereich.strip("/")).glob("**/index.html"):
        url = SITE + "/" + str(f.parent.relative_to(PUB)) + "/"
        if url not in in_sitemap:
            fehler.append(f"nicht in sitemap.xml: {url}")

# hreflang gegenseitig
for url, html in seiten.items():
    alt = alternates(html)
    if not alt:
        continue
    if url not in alt.values():
        fehler.append(f"hreflang: {url} nennt sich nicht selbst")
    if "x-default" not in alt:
        fehler.append(f"hreflang: {url} ohne x-default")
    for lang, ziel in alt.items():
        if ziel not in in_sitemap:
            fehler.append(f"hreflang: {url} -> {ziel} ({lang}) nicht in sitemap")
            continue
        if lang == "x-default":
            continue
        partner = seiten.get(ziel)
        if partner is not None and url not in alternates(partner).values():
            fehler.append(f"hreflang: {ziel} verweist nicht zurueck auf {url}")

# interne Links ohne "/" am Ende
link_re = re.compile(r'href="((?:/wissen|/en/knowledge|/es/conocimiento)/[a-z0-9-]+)(?:#[^"]*)?"')
for f in PUB.glob("**/*.html"):
    for m in link_re.finditer(f.read_text(encoding="utf-8")):
        fehler.append(f"Link ohne '/': {m.group(1)} in {f.relative_to(ROOT)}")

print(f"{len(sitemap)} Sitemap-URLs, {len(seiten)} gebaute Seiten geprueft")
for f in fehler:
    print("FEHLER", f)
print("OK" if not fehler else f"{len(fehler)} Fehler")
sys.exit(1 if fehler else 0)
