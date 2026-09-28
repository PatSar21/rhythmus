#!/usr/bin/env python3
"""Einmal-Skript: EN/ES-Fassungen der zwölf älteren Wissensartikel (28.09.2026).

Die Texte stehen in uebersetzungen-alt-teil1.py und -teil2.py. Vor dem Schreiben
wird geprüft, dass jede Fassung dieselben Blocktypen, Listenlängen und internen
/wissen/-Links hat wie das deutsche Original.

Aufruf:  python3 seo/uebersetzungen-alt-2026-09-28.py   (danach build-wissen.py)
"""
import json, pathlib, re, runpy

HIER = pathlib.Path(__file__).resolve().parent
P = HIER.parent / "src" / "content" / "wissen.json"
d = json.loads(P.read_text(encoding="utf-8"))
A = {a["slug"]: a for a in d["articles"]}
T = {**runpy.run_path(str(HIER / "uebersetzungen-alt-teil1.py"))["T"],
     **runpy.run_path(str(HIER / "uebersetzungen-alt-teil2.py"))["T"]}
MONAT_ES = {"September 2026": "septiembre de 2026"}
LINK = re.compile(r'href="(/wissen/[^"]+)"')

fehler = []
alle_slugs = {s for a in d["articles"] for s in [a["slug"]] + [f["slug"] for f in a.get("i18n", {}).values()]}
for slug, fassungen in T.items():
    de = A[slug]
    if "i18n" in de:
        fehler.append(f"{slug}: hat schon Übersetzungen")
    for lang, f in fassungen.items():
        if f["slug"] in alle_slugs:
            fehler.append(f"{slug}/{lang}: Slug {f['slug']} doppelt")
        alle_slugs.add(f["slug"])
        if [b[0] for b in f["body"]] != [b[0] for b in de["body"]]:
            fehler.append(f"{slug}/{lang}: Blocktypen weichen ab")
            continue
        for i, (b, o) in enumerate(zip(f["body"], de["body"])):
            if b[0] == "ul" and len(b[1]) != len(o[1]):
                fehler.append(f"{slug}/{lang}: Liste {i} hat {len(b[1])} statt {len(o[1])} Punkte")
        if sorted(LINK.findall(json.dumps(f["body"]).replace('\\"', '"'))) != sorted(LINK.findall(json.dumps(de["body"]).replace('\\"', '"'))):
            fehler.append(f"{slug}/{lang}: interne Links weichen ab")
if fehler:
    raise SystemExit("\n".join(fehler))

for slug, fassungen in T.items():
    de = A[slug]
    de["i18n"] = {}
    for lang in ("en", "es"):
        f = dict(fassungen[lang])
        if de.get("updated"):
            iso, text = de["updated"]
            f["updated"] = [iso, MONAT_ES.get(text, text) if lang == "es" else text]
        de["i18n"][lang] = f

P.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"ok: {len(T)} Artikel übersetzt")
