#!/usr/bin/env python3
"""Uebersetzungen fuer den Umbau auf das Design-Handoff v4 (29.09.2026).
Traegt nur Schluessel ein, die in i18n.ts noch fehlen; mehrfach aufrufbar."""
import pathlib, re, json, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
I18N = ROOT / "src/lib/i18n.ts"
TEXTE = json.loads((ROOT / "seo/i18n-redesign.json").read_text(encoding="utf-8"))

src = I18N.read_text(encoding="utf-8")
def block(src, marke):
    i = src.index(marke); j = src.index("\n};", i)
    return i, j
def vorhanden(src, marke):
    i, j = block(src, marke)
    return set(re.findall(r'^\s*"((?:[^"\\]|\\.)*)":', src[i:j], re.M))
def q(x): return json.dumps(x, ensure_ascii=False)
for marke, idx in (("const DE_EN", 0), ("const DE_ES", 1)):
    da = vorhanden(src, marke)
    neu = [f"  {q(de)}: {q(v[idx])},\n" for de, v in TEXTE.items() if json.loads(q(de)) not in da and de not in da]
    if neu:
        i, j = block(src, marke)
        src = src[:j + 1] + "".join(neu) + src[j + 1:]
    print(marke, len(neu), "neu")
I18N.write_text(src, encoding="utf-8")
