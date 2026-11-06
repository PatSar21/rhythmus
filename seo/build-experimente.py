#!/usr/bin/env python3
"""Statische Seiten „Monats-Experimente“ (ENTWURF, seit 06.11.2026).

GEO: Antwortmaschinen zitieren bevorzugt, was es nur an einer Stelle gibt.
Die anonymen Ergebnisse der Monats-Experimente sind solche eigenen Daten. Diese
Seiten erklären Methode und Programm und zeigen den Endstand eines Experiments,
sobald er in `src/lib/monatsExperiment.ts` als `abschluss` eingetragen ist
(von Hand, nach `annahmeBis`, nur ab MINDESTZAHL Abgaben).

    /monats-experimente/             Deutsch
    /en/monthly-experiments/         English
    /es/experimentos-del-mes/        Español

Einzige Quellen: src/lib/monatsExperiment.ts (Programm, Studienlage, Endstand,
Zufallswerte) und src/lib/experimente.ts (Frage und Gewohnheit je Vorlage).
Hier wird nichts abgeschrieben. Der Test src/lib/experimenteSeiten.test.ts
schlägt fehl, wenn ein Experiment fehlt oder ein Endstand ohne Zufallswert
erscheint.

Aufruf:  python3 seo/build-experimente.py   (danach npm run build)
Braucht Node.js ab 22.6 (liest die .ts-Datei per --experimental-strip-types).
"""
import html
import importlib.util
import json
import pathlib
import re
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
_spec = importlib.util.spec_from_file_location("build_wissen", HERE / "build-wissen.py")
W = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(W)

SITE = W.SITE
PUBLIC = ROOT / "public"
LANGS = ("de", "en", "es")

SEITEN = {
    "de": {
        "pfad": "/monats-experimente/", "out": PUBLIC / "monats-experimente", "html": "de-DE",
        "kicker": "Eigene Daten",
        "title": "Monats-Experimente: Was Nutzerinnen an sich selbst testen",
        "meta_title": "Monats-Experimente: Selbstversuche mit der Zyklus-App Rhythmus",
        "description": "Jeden Monat testen Nutzerinnen von Rhythmus 28 Tage lang eine Gewohnheit an sich selbst. "
                       "Methode, Studienlage und die anonymen Ergebnisse, sobald genug Abgaben vorliegen.",
        "kurz": "Jeden Monat testen Nutzerinnen von Rhythmus 28 Tage lang eine Gewohnheit an sich selbst, zum Beispiel "
                "kein Koffein nach 14 Uhr. Die Auswertung läuft auf dem eigenen Gerät. Wer möchte, schickt anonym nur "
                "„Unterschied ja, nein oder unklar“. Ab 30 Abgaben steht das Gesamtbild hier. Es ist keine Studie: "
                "Wer mitmacht, ist nicht zufällig ausgewählt.",
        "lead": "Studien sagen, was im Durchschnitt vieler Menschen gilt. Ob es für dich gilt, zeigt nur der Vergleich mit "
                "dir selbst. Dafür gibt es in Rhythmus jeden Monat ein gemeinsames Experiment.",
        "methode_h": "So funktioniert ein Monats-Experiment",
        "methode": [
            "<strong>28 Tage, per Zufall verteilt.</strong> Die App legt fest, an welchen Tagen du die Gewohnheit machst "
            "und an welchen nicht: Je zwei Tage bilden einen Block, einmal mit, einmal ohne, in zufälliger Reihenfolge. "
            "So verteilen sich Wochentage, Wetter und Launen auf beide Seiten.",
            "<strong>Jeden Tag eine Bewertung von 1 bis 5</strong>, etwa für Schlaf oder Energie.",
            "<strong>Ausgewertet wird erst am Ende</strong>, auf deinem Gerät. Ein Ergebnis zählt als „Unterschied“, wenn "
            "der Abstand mindestens einen halben Punkt beträgt und ein Zufallsvergleich unter 5 % liegt.",
            "<strong>Freiwillig und anonym beitragen.</strong> Erst wenn du „Anonym beitragen“ antippst, geht genau eine "
            "Angabe an rhythmus.app: „ja“, „nein“ oder „zu wenige Einträge“. Kein Datum, keine Kennung, keine Einträge.",
        ],
        "zufall_h": "Wie man die Zahlen liest",
        "zufall": "In Simulationen zeigte die Auswertung auch <strong>ohne echten Effekt</strong> bei "
                  "{von} bis {bis} % ein „ja“ (Fehlalarm). Bei einem deutlichen Effekt von einem Punkt erkannte sie ihn in "
                  "rund {deutlich} %. Ein Anteil „ja“ nahe {von} bis {bis} % heißt also: kaum mehr als Zufall. Und „nein“ "
                  "heißt nicht „kein Effekt“, sondern „in diesen Wochen nicht erkennbar“.",
        "grenzen_h": "Was diese Zahlen nicht sind",
        "grenzen": [
            "<strong>Keine Studie.</strong> Wer mitmacht, ist nicht zufällig ausgewählt, und wer einen Unterschied bemerkt, "
            "schickt das Ergebnis vielleicht eher ein.",
            "<strong>Mehrfachabgaben</strong> lassen sich ohne Kennung nicht verhindern.",
            "<strong>Kein Rat.</strong> Das Gesamtbild zeigt, wie es bei denen war, die mitgemacht haben. Was bei dir gilt, "
            "zeigt dein eigenes Experiment.",
        ],
        "programm_h": "Die Experimente",
        "monat": "Einstieg im", "bis": "Abgaben bis", "frage": "Frage", "gewohnheit": "Gewohnheit",
        "studien": "Was Studien dazu sagen", "quellen": "Quellen", "zur_quelle": "Zur Quelle",
        "ergebnis": "Ergebnis",
        "offen": "Noch offen. Das Gesamtbild erscheint hier nach dem {bis}, sobald mindestens {min} Abgaben vorliegen.",
        "stand": "Stand {stand}: {n} Abgaben.",
        "ja": "Unterschied", "nein": "kein Unterschied erkennbar", "unklar": "zu wenige Einträge",
        "zufall_kurz": "Zum Vergleich: ohne echten Effekt {von}–{bis} % „ja“.",
        "datenschutz": "Wie die Abgaben gespeichert und nach zwei Jahren gelöscht werden, steht in der "
                       "<a href=\"/datenschutz\">Datenschutzerklärung</a>, Abschnitt 4a.",
        "try_h": "Selbst mitmachen",
        "try_p": "In Rhythmus unter „Eigene Experimente“. Kostenlos, ohne Konto, die Auswertung bleibt auf deinem Gerät.",
        "open": "Rhythmus öffnen", "back": "← Zum Wissensbereich", "wissen": "/wissen/",
        "monate": ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September",
                   "Oktober", "November", "Dezember"],
    },
    "en": {
        "pfad": "/en/monthly-experiments/", "out": PUBLIC / "en" / "monthly-experiments", "html": "en",
        "kicker": "Our own data",
        "title": "Monthly experiments: what users test on themselves",
        "meta_title": "Monthly experiments: self-tests with the Rhythmus cycle app",
        "description": "Every month, Rhythmus users test a habit on themselves for 28 days. Method, evidence and the "
                       "anonymous results once enough people have taken part.",
        "kurz": "Every month, Rhythmus users test a habit on themselves for 28 days, for example no caffeine after 2 pm. "
                "The analysis runs on their own device. Anyone who wants to sends only “difference: yes, no or unclear”, "
                "anonymously. From 30 submissions, the overall picture appears here. It is not a study: participants are "
                "not randomly selected.",
        "lead": "Studies tell you what holds on average across many people. Whether it holds for you only a comparison "
                "with yourself can show. That is why Rhythmus runs a shared experiment every month.",
        "methode_h": "How a monthly experiment works",
        "methode": [
            "<strong>28 days, assigned at random.</strong> The app decides on which days you do the habit and on which you "
            "don't: every two days form a block, once with and once without, in random order. Weekdays, weather and moods "
            "spread across both sides.",
            "<strong>A rating from 1 to 5 every day</strong>, for example for sleep or energy.",
            "<strong>Analysed only at the end</strong>, on your device. A result counts as a “difference” if the gap is at "
            "least half a point and a randomisation test is below 5%.",
            "<strong>Contribute voluntarily and anonymously.</strong> Only when you tap “Contribute anonymously” does one "
            "single answer go to rhythmus.app: “yes”, “no” or “too few entries”. No date, no identifier, no entries.",
        ],
        "zufall_h": "How to read the numbers",
        "zufall": "In simulations, the analysis also showed “yes” <strong>without any real effect</strong> "
                  "in {von} to {bis}% of cases (false alarms). A clear effect of one point was detected in about {deutlich}%. "
                  "So a share of “yes” close to {von}–{bis}% means: hardly more than chance. And “no” does not mean “no "
                  "effect”, but “not detectable in these weeks”.",
        "grenzen_h": "What these numbers are not",
        "grenzen": [
            "<strong>Not a study.</strong> Participants are not randomly selected, and people who notice a difference may "
            "be more likely to submit.",
            "<strong>Multiple submissions</strong> cannot be prevented without an identifier.",
            "<strong>Not advice.</strong> The overall picture shows how it went for those who took part. What holds for "
            "you, your own experiment shows.",
        ],
        "programm_h": "The experiments",
        "monat": "Start in", "bis": "Submissions until", "frage": "Question", "gewohnheit": "Habit",
        "studien": "What studies say", "quellen": "Sources", "zur_quelle": "Source",
        "ergebnis": "Result",
        "offen": "Still open. The overall picture appears here after {bis}, once at least {min} submissions are in.",
        "stand": "As of {stand}: {n} submissions.",
        "ja": "difference", "nein": "no difference detectable", "unklar": "too few entries",
        "zufall_kurz": "For comparison: without a real effect, {von}–{bis}% “yes”.",
        "datenschutz": "How submissions are stored and deleted after two years is described in the "
                       "<a href=\"/datenschutz\">privacy policy</a> (in German), section 4a.",
        "try_h": "Take part yourself",
        "try_p": "In Rhythmus under “Own experiments”. Free, no account, the analysis stays on your device.",
        "open": "Open Rhythmus", "back": "← Knowledge articles", "wissen": "/en/knowledge/",
        "monate": ["January", "February", "March", "April", "May", "June", "July", "August", "September",
                   "October", "November", "December"],
    },
    "es": {
        "pfad": "/es/experimentos-del-mes/", "out": PUBLIC / "es" / "experimentos-del-mes", "html": "es",
        "kicker": "Datos propios",
        "title": "Experimentos del mes: lo que las usuarias prueban en sí mismas",
        "meta_title": "Experimentos del mes: autopruebas con la app de ciclo Rhythmus",
        "description": "Cada mes, las usuarias de Rhythmus prueban un hábito en sí mismas durante 28 días. Método, "
                       "evidencia y los resultados anónimos cuando haya suficientes participaciones.",
        "kurz": "Cada mes, las usuarias de Rhythmus prueban un hábito en sí mismas durante 28 días, por ejemplo sin "
                "cafeína después de las 14 h. El análisis se hace en su propio dispositivo. Quien quiere envía de forma "
                "anónima solo «diferencia: sí, no o poco claro». A partir de 30 envíos, el resultado global aparece aquí. "
                "No es un estudio: quien participa no se elige al azar.",
        "lead": "Los estudios dicen lo que vale de media para muchas personas. Si vale para ti, solo lo muestra la "
                "comparación contigo misma. Por eso Rhythmus propone cada mes un experimento común.",
        "methode_h": "Cómo funciona un experimento del mes",
        "methode": [
            "<strong>28 días, repartidos al azar.</strong> La app decide qué días haces el hábito y cuáles no: cada dos días "
            "forman un bloque, una vez con y otra sin, en orden aleatorio. Así los días de la semana, el tiempo y el humor "
            "se reparten entre ambos lados.",
            "<strong>Una valoración de 1 a 5 cada día</strong>, por ejemplo del sueño o de la energía.",
            "<strong>Se analiza solo al final</strong>, en tu dispositivo. Un resultado cuenta como «diferencia» si la "
            "distancia es de al menos medio punto y una prueba de aleatorización queda por debajo del 5 %.",
            "<strong>Participar es voluntario y anónimo.</strong> Solo cuando tocas «Contribuir de forma anónima» se envía "
            "un único dato a rhythmus.app: «sí», «no» o «pocos registros». Sin fecha, sin identificador, sin registros.",
        ],
        "zufall_h": "Cómo leer las cifras",
        "zufall": "En simulaciones, el análisis también mostró «sí» <strong>sin ningún efecto real</strong> "
                  "en un {von} a {bis} % de los casos (falsas alarmas). Un efecto claro de un punto se detectó en torno al "
                  "{deutlich} %. Así que una proporción de «sí» cercana al {von}–{bis} % significa: apenas más que azar. "
                  "Y «no» no significa «sin efecto», sino «no detectable en estas semanas».",
        "grenzen_h": "Lo que estas cifras no son",
        "grenzen": [
            "<strong>No es un estudio.</strong> Quien participa no se elige al azar, y quien nota una diferencia quizá "
            "envíe su resultado con más probabilidad.",
            "<strong>Los envíos repetidos</strong> no se pueden evitar sin un identificador.",
            "<strong>No es un consejo.</strong> El resultado global muestra cómo les fue a quienes participaron. Lo que vale "
            "para ti lo muestra tu propio experimento.",
        ],
        "programm_h": "Los experimentos",
        "monat": "Inicio en", "bis": "Envíos hasta", "frage": "Pregunta", "gewohnheit": "Hábito",
        "studien": "Lo que dicen los estudios", "quellen": "Fuentes", "zur_quelle": "Ver fuente",
        "ergebnis": "Resultado",
        "offen": "Todavía abierto. El resultado global aparecerá aquí después del {bis}, cuando haya al menos {min} envíos.",
        "stand": "A {stand}: {n} envíos.",
        "ja": "diferencia", "nein": "sin diferencia detectable", "unklar": "pocos registros",
        "zufall_kurz": "Para comparar: sin efecto real, {von}–{bis} % «sí».",
        "datenschutz": "Cómo se guardan los envíos y se borran a los dos años se explica en la "
                       "<a href=\"/datenschutz\">política de privacidad</a> (en alemán), apartado 4a.",
        "try_h": "Participa tú también",
        "try_p": "En Rhythmus, en «Experimentos propios». Gratis, sin cuenta, el análisis se queda en tu dispositivo.",
        "open": "Abrir Rhythmus", "back": "← Artículos", "wissen": "/es/conocimiento/",
        "monate": ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre",
                   "octubre", "noviembre", "diciembre"],
    },
}

EXP_CSS = """
.exp{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px 20px;margin-top:16px}
.exp h3{font-size:18px;line-height:1.35}
.exp .meta{margin-top:6px;font-size:13.5px;color:var(--soft)}
.exp p{margin-top:10px;font-size:15.5px}
.exp .ergebnis{margin-top:12px;padding:12px 14px;border-radius:12px;background:var(--warnbg);font-size:15px}
.exp ol{margin-top:8px;padding-left:20px;font-size:13.5px;color:var(--soft)}
"""


def lade_daten() -> dict:
    """MONATS_EXPERIMENTE, MINDESTZAHL und ZUFALL_JA aus der TypeScript-Quelle."""
    code = ("import('./src/lib/monatsExperiment.ts').then(m => process.stdout.write(JSON.stringify("
            "{exp: m.MONATS_EXPERIMENTE, min: m.MINDESTZAHL, zufall: m.ZUFALL_JA})))")
    for cmd in (["node", "--experimental-strip-types", "--no-warnings", "-e", code], ["node", "-e", code]):
        r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
        if r.returncode == 0 and r.stdout.strip():
            return json.loads(r.stdout)
    sys.exit("monatsExperiment.ts liess sich nicht laden (Node.js >= 22.6 noetig):\n" + r.stderr)


def vorlage(vid: str) -> dict:
    """Frage und Gewohnheit einer Vorlage aus src/lib/experimente.ts (die Datei hat Laufzeit-Importe,
    deshalb gelesen statt importiert, wie quelle_any() es mit sources.ts macht)."""
    ts = (ROOT / "src" / "lib" / "experimente.ts").read_text(encoding="utf-8")
    m = re.search(r'id: "' + re.escape(vid) + r'",(.*?)\n  \},', ts, re.S)
    if not m:
        raise KeyError(vid)
    block = m.group(1)

    def feld(name: str) -> dict:
        f = re.search(name + r': \{\s*de: "([^"]*)",\s*en: "([^"]*)",\s*es: "([^"]*)"', block, re.S)
        return dict(zip(LANGS, f.groups())) if f else {}

    return {"frage": feld("frage"), "gewohnheit": feld("gewohnheit")}


def datum(iso: str, lang: str) -> str:
    j, mo, t = (int(x) for x in iso.split("-"))
    name = SEITEN[lang]["monate"][mo - 1]
    return {"de": f"{t}. {name} {j}", "en": f"{name} {t}, {j}", "es": f"{t} de {name} de {j}"}[lang]


def monat(ym: str, lang: str) -> str:
    j, mo = (int(x) for x in ym.split("-"))
    name = SEITEN[lang]["monate"][mo - 1]
    return f"{name} {j}" if lang != "es" else f"{name} de {j}"


def prozent(teil: int, n: int) -> int:
    return round(100 * teil / n) if n else 0


def ergebnis_html(m: dict, S: dict, mindest: int, zufall: dict, lang: str) -> str:
    a = m.get("abschluss")
    if not a or a["n"] < mindest:
        return f'<div class="ergebnis"><strong>{S["ergebnis"]}:</strong> ' \
               f'{S["offen"].format(bis=datum(m["annahmeBis"], lang), min=mindest)}</div>'
    teile = ", ".join(f'{S[k]} {prozent(a[k], a["n"])} %' for k in ("ja", "nein", "unklar"))
    return (f'<div class="ergebnis"><strong>{S["ergebnis"]}:</strong> '
            f'{S["stand"].format(stand=datum(a["stand"], lang), n=a["n"])} {teile}. '
            f'{S["zufall_kurz"].format(von=zufall["von"], bis=zufall["bis"])}</div>')


def experiment_html(m: dict, S: dict, mindest: int, zufall: dict, lang: str) -> str:
    v = vorlage(m["vorlage"])
    quellen = []
    for sid in m["belege"]:
        authors, title, publisher, url = W.quelle_any(sid)
        quellen.append(f'<li>{authors}: <em>{title}</em>. {publisher}. '
                       f'<a href="{url}" rel="noopener nofollow" target="_blank">{S["zur_quelle"]}</a></li>')
    return (
        f'<section class="exp" id="{m["id"]}">'
        f'<h3>{html.escape(v["frage"][lang])}</h3>'
        f'<div class="meta">{S["gewohnheit"]}: {html.escape(v["gewohnheit"][lang])} · '
        f'{S["monat"]} {monat(m["monat"], lang)} · {S["bis"]} {datum(m["annahmeBis"], lang)}</div>'
        f'<p><strong>{S["studien"]}:</strong> {html.escape(m["wissen"][lang])}</p>'
        f'<ol>{"".join(quellen)}</ol>'
        + ergebnis_html(m, S, mindest, zufall, lang)
        + '</section>'
    )


def jsonld(S: dict, canonical: str, daten: dict, lang: str) -> str:
    data = {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": S["title"],
        "description": S["description"],
        "abstract": S["kurz"],
        "inLanguage": S["html"],
        "url": canonical,
        "mainEntityOfPage": canonical,
        "isAccessibleForFree": True,
        "isPartOf": {"@type": "WebSite", "@id": f"{SITE}/#website", "name": "Rhythmus", "url": SITE},
        "author": {"@type": "Organization", "@id": f"{SITE}/#organization", "name": "Rhythmus", "url": SITE},
        "publisher": {"@type": "Organization", "@id": f"{SITE}/#organization", "name": "Rhythmus", "url": SITE},
    }
    fertig = [m for m in daten["exp"] if m.get("abschluss") and m["abschluss"]["n"] >= daten["min"]]
    if fertig:
        # Erst mit echtem Endstand: Datensatz-Auszeichnung, sonst gäbe es nichts zu beschreiben.
        data["hasPart"] = [{
            "@type": "Dataset",
            "name": vorlage(m["vorlage"])["frage"][lang],
            "description": S["kurz"],
            "temporalCoverage": f'{m["monat"]}/{m["annahmeBis"]}',
            "variableMeasured": ["ja", "nein", "unklar"],
            "isAccessibleForFree": True,
            "url": f"{canonical}#{m['id']}",
        } for m in fertig]
    roh = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    return f'<script type="application/ld+json">{roh}</script>'


def alternates() -> str:
    z = [f'<link rel="alternate" hreflang="{l}" href="{SITE}{S["pfad"]}">' for l, S in SEITEN.items()]
    z.append(f'<link rel="alternate" hreflang="x-default" href="{SITE}{SEITEN["de"]["pfad"]}">')
    return "\n".join(z)


def baue(lang: str, daten: dict, ziel: pathlib.Path | None = None) -> pathlib.Path:
    S = SEITEN[lang]
    canonical = f"{SITE}{S['pfad']}"
    z = daten["zufall"]
    inhalt = (
        f'<div class="kicker">{S["kicker"]}</div>'
        f'<h1>{S["title"]}</h1>'
        + W.kurz_box(S["kurz"], lang) +
        f'<p class="lead">{S["lead"]}</p>'
        f'<article>'
        f'<h2>{S["methode_h"]}</h2><ul>{"".join(f"<li>{x}</li>" for x in S["methode"])}</ul>'
        f'<h2>{S["zufall_h"]}</h2><p>{S["zufall"].format(von=z["von"], bis=z["bis"], deutlich=z["deutlich"])}</p>'
        f'<h2>{S["grenzen_h"]}</h2><ul>{"".join(f"<li>{x}</li>" for x in S["grenzen"])}</ul>'
        f'<h2>{S["programm_h"]}</h2>'
        + "".join(experiment_html(m, S, daten["min"], z, lang) for m in daten["exp"]) +
        f'<p style="margin-top:22px;font-size:14px;color:var(--soft)">{S["datenschutz"]}</p>'
        f'</article>'
        f'<div class="box"><h2>{S["try_h"]}</h2><p>{S["try_p"]}</p>'
        f'<a class="cta" href="/">{S["open"]}</a></div>'
        f'<a class="back" href="{S["wissen"]}">{S["back"]}</a>'
    )
    shell = W.SHELL if lang == "de" else W.shell_fuer(lang)
    seite = shell.format(
        meta_title=W.esc(S["meta_title"]), description=W.esc(S["description"]), canonical=canonical,
        og_title=W.esc(S["title"]), og_type="article", site=SITE, css=W.CSS + W.KURZ_CSS + EXP_CSS,
        jsonld=jsonld(S, canonical, daten, lang), content=inhalt,
    )
    seite = seite.replace(f'<link rel="canonical" href="{canonical}">',
                          f'<link rel="canonical" href="{canonical}">\n{alternates()}', 1)
    ordner = ziel / lang if ziel else S["out"]
    ordner.mkdir(parents=True, exist_ok=True)
    datei = ordner / "index.html"
    datei.write_text(seite, encoding="utf-8")
    return datei


def main() -> None:
    daten = lade_daten()
    # Vorschau mit erfundenen Zahlen, nur zum Ansehen des Layouts, NIE nach public/:
    #   python3 seo/build-experimente.py --vorschau /tmp/ordner
    if len(sys.argv) == 3 and sys.argv[1] == "--vorschau":
        ziel = pathlib.Path(sys.argv[2])
        daten["exp"][0]["abschluss"] = {"stand": "2027-01-02", "n": 64, "ja": 21, "nein": 33, "unklar": 10}
        for lang in LANGS:
            print(baue(lang, daten, ziel))
        return
    for lang in LANGS:
        print(baue(lang, daten))


if __name__ == "__main__":
    main()
