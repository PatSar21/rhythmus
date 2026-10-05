#!/usr/bin/env python3
"""Einmalig: den Artikel „Wie wir Studien bewerten“ (05.10.2026) in
src/content/wissen.json eintragen. Danach wird er dort gepflegt.

Er führt zusammen, was an drei Stellen schon gilt: die Stufen der Faktenkarten
(`src/lib/phaseFakten.ts`, STUFE_LABEL), die Urteile im Mythen-Check
(`src/lib/mythen.ts`, URTEIL_ERKLAERUNG) und „Wie wir das prüfen“ bei Dein
Muster (`src/lib/musterText.ts`). Ändert sich dort etwas, muss der Artikel mit.

Neue Quellen, am 05.10.2026 im Wortlaut geprüft:
- Button 2013: Zusammenfassung über NCBI E-utilities (PMID 23571845).
- DORA: sfdora.org/read, General Recommendation 1.
Die übrigen Belege (D'Souza 2026, Schlie 2025) stehen schon im Artikel
zyklusbasiertes-training-evidenz und werden hier nur mit denselben Zahlen
wiederholt. Abt et al. 2020 (J Sports Sci) bewusst nicht aufgenommen: ohne
Zusammenfassung, die Zahl „Median 19“ ließ sich nicht prüfen.
"""
import json, pathlib

HERE = pathlib.Path(__file__).resolve().parent
DATEI = HERE.parent / "src" / "content" / "wissen.json"
SLUG = "wie-wir-studien-bewerten"

QUELLEN = {
    "button2013": ["Button, K. S., Ioannidis, J. P. A., Mokrysz, C. et al. (2013)",
                   "Power failure: why small sample size undermines the reliability of neuroscience",
                   "Nature Reviews Neuroscience 14(5), 365&ndash;376", "https://pubmed.ncbi.nlm.nih.gov/23571845/"],
    "dora": ["San Francisco Declaration on Research Assessment (2012)",
             "San Francisco Declaration on Research Assessment", "DORA", "https://sfdora.org/read/"],
}

DE = {
    "title": "Wie wir Studien bewerten",
    "meta_title": "Wie Rhythmus Studien bewertet: Stufen, Urteile und Quellen",
    "description": "Was „belegt“, „kleiner Effekt“ und „nicht belegt“ in Rhythmus bedeuten, worauf wir bei einer Studie achten, warum wir keine Impact-Faktoren nutzen und wo unsere Regeln an Grenzen stoßen.",
    "lead": "In Rhythmus steht über vielen Absätzen ein kleines Etikett. Hier erklären wir, was es bedeutet, nach welchen Regeln wir Quellen auswählen und was diese Regeln nicht leisten.",
    "updated": ["2026-10-05", "Oktober 2026"],
    "body": [
        ["h2", "Woher unsere Quellen kommen"],
        ["p", "Wir suchen zuerst nach Übersichtsarbeiten und Meta-Analysen, nach Leitlinien von Fachgesellschaften und nach randomisierten Studien der letzten Jahre. Ältere Arbeiten nehmen wir nur, wenn nichts Neueres die Frage beantwortet. Das Jahr steht deshalb in jeder Quellenangabe. Jede Aussage prüfen wir an der Zusammenfassung der Studie oder am Wortlaut der Leitlinie, nicht an Berichten darüber."],
        ["p", "Rhythmus ist kostenlos, zeigt keine Werbung und verlinkt keine Produkte. Kein Hersteller bezahlt uns dafür, dass eine Aussage so oder anders ausfällt."],
        ["h2", "Die drei Stufen in der App"],
        ["p", "Zu jeder Zyklus- und Lebensphase steht in Rhythmus, was bekannt ist. Über jedem Absatz steht eine von drei Stufen:"],
        ["ul", [
            "<strong>belegt:</strong> Leitlinien oder mehrere Studien kommen übereinstimmend zum selben Ergebnis. Beispiel: Mit der Menstruation geht Eisen verloren, deshalb liegt die empfohlene Zufuhr für Frauen höher.",
            "<strong>kleiner Effekt:</strong> Es gibt einen Unterschied, aber er ist klein, zeigt sich nicht in allen Studien oder lässt sich kaum von normalen Schwankungen trennen. Beispiel: der etwas höhere Ruheumsatz in der Lutealphase.",
            "<strong>nicht belegt:</strong> Eine verbreitete Regel hält der Forschung nicht stand. Beispiel: „In der Follikelphase schwer trainieren“.",
        ]],
        ["p", "Absätze ohne Etikett enthalten nichts, was sich einstufen ließe, etwa „Für diese Phase sind keine besonderen Ernährungsregeln belegt“. Die Stufe bewertet nur die Studienlage, nie dich oder deinen Körper."],
        ["h2", "Die vier Urteile im Mythen-Check"],
        ["p", "Im <a href=\"/wissen/mythen-check/\">Mythen-Check</a> prüfen wir verbreitete Behauptungen. „Stimmt“ und „Stimmt nicht“ heißt: Die Quellen sprechen klar dafür oder dagegen. „Teilweise“: Ein Kern ist richtig, die Behauptung geht darüber hinaus. „Nicht belegt“: Die Studien zeigen den behaupteten Nutzen nicht. Jedes Urteil stützt sich auf einen Artikel hier im Wissensbereich mit derselben Quelle."],
        ["h2", "Worauf wir bei einer Studie achten"],
        ["ul", [
            "<strong>Studientyp.</strong> Eine randomisierte Studie kann Ursache und Wirkung trennen, eine Beobachtungsstudie zeigt nur Zusammenhänge. Übersichtsarbeiten fassen viele Studien zusammen und wiegen deshalb meist schwerer als eine einzelne.",
            "<strong>Zahl der Teilnehmerinnen.</strong> Kleine Studien übersehen echte Effekte leichter. Finden sie doch einen, fällt er oft zu groß aus, und andere Gruppen können das Ergebnis seltener wiederholen.",
            "<strong>Wie die Zyklusphase bestimmt wurde.</strong> Wer die Phase aus dem Kalender schätzt, statt Hormone zu messen, ordnet einen Teil der Messungen der falschen Phase zu. Eine Übersicht von 2025 hat deshalb nur Studien mit gemessenen Hormonwerten ausgewertet: 19 Studien mit zusammen 279 Frauen.",
            "<strong>Übereinstimmung.</strong> Eine einzelne Studie reicht nicht für „belegt“. Wir schauen, ob andere Arbeiten in dieselbe Richtung zeigen.",
        ]],
        ["h2", "Warum kleine Studien nicht automatisch wertlos sind"],
        ["p", "Viele Studien zum Zyklus haben nur zwei Dutzend Teilnehmerinnen. Das allein macht sie nicht unbrauchbar, es kommt auf den Aufbau an. In der randomisierten Studie von 2026 zum Krafttraining waren es 24 Frauen, und jedes Bein bekam per Los eine eigene Trainingsvariante. Jede Frau war damit ihre eigene Vergleichsgruppe, und Unterschiede zwischen Personen fallen heraus."],
        ["p", "Trotzdem stützen wir keine Kernaussage auf eine einzelne kleine Studie. Die Aussage zum <a href=\"/wissen/zyklusbasiertes-training-evidenz/\">zyklusbasierten Training</a> beruht zusätzlich auf Übersichtsarbeiten, die in dieselbe Richtung zeigen."],
        ["h2", "Warum wir keine Impact-Faktoren angeben"],
        ["p", "Der Impact-Faktor misst, wie oft Artikel einer Zeitschrift im Durchschnitt zitiert werden. Über einen einzelnen Artikel sagt er wenig: Auch angesehene Zeitschriften drucken Meinungsbeiträge ohne eigene Daten. Die internationale Erklärung DORA rät ausdrücklich davon ab, ihn als Maß für die Qualität einzelner Artikel zu nutzen. Wir nennen stattdessen Zeitschrift und Jahr und verlinken jede Quelle, damit du selbst nachlesen kannst."],
        ["h2", "Deine eigenen Daten: Dein Muster"],
        ["p", "Studien beschreiben, was im Durchschnitt vieler Frauen gilt. Was für dich gilt, zeigt sich in deinen Einträgen. „Dein Muster“ geht dabei vor wie eine kleine Studie mit dir als einziger Teilnehmerin: Es vergleicht dich mit dir selbst, schaut nur auf zwei vorab festgelegte Stellen im Zyklus und rechnet Wochentage heraus. Gemeldet wird erst, was zwei Auswertungen hintereinander standhält. Deshalb braucht es mehrere Zyklen, und manches echte Muster bleibt lange unentdeckt."],
        ["h2", "Wenn sich die Studienlage ändert"],
        ["p", "Erscheint eine Studie, die eine Aussage stützt oder widerlegt, passen wir Text und Stufe an. Jede inhaltliche Änderung steht mit Datum, Version und Begründung unter <a href=\"/wissen/aenderungen/\">Was wir geändert haben</a>. Wenn dir ein Fehler auffällt, schreib uns an contact@rhythmus.app."],
        ["h2", "Wo unsere Regeln an Grenzen stoßen"],
        ["ul", [
            "Wir gehen nach festen Fragen vor, aber nicht nach einem formalen Bewertungsverfahren, wie es Leitliniengruppen nutzen.",
            "Interessenkonflikte der Autorinnen und Autoren prüfen wir nicht bei jeder Studie einzeln.",
            "Eine unabhängige fachliche Durchsicht unserer Texte steht noch aus.",
        ]],
        ["warn", "Rhythmus beschreibt die Studienlage und stellt keine Diagnose. Bei Beschwerden gehört die Frage in eine ärztliche Praxis."],
    ],
}

EN = {
    "slug": "how-we-rate-studies",
    "title": "How we rate studies",
    "meta_title": "How Rhythmus rates studies: levels, verdicts and sources",
    "description": "What “established”, “small effect” and “not supported” mean in Rhythmus, what we look at in a study, why we don't use impact factors and where our rules reach their limits.",
    "lead": "In Rhythmus, many paragraphs carry a small label. Here we explain what it means, how we choose our sources and what these rules can't do.",
    "updated": ["2026-10-05", "October 2026"],
    "body": [
        ["h2", "Where our sources come from"],
        ["p", "We look first for systematic reviews and meta-analyses, for guidelines from professional societies and for recent randomised trials. We only use older work when nothing newer answers the question, which is why every reference shows the year. We check each statement against the study's abstract or the wording of the guideline, not against reports about it."],
        ["p", "Rhythmus is free, shows no ads and links to no products. No manufacturer pays us to make a statement come out one way or another."],
        ["h2", "The three levels in the app"],
        ["p", "For every cycle phase and life stage, Rhythmus describes what is known. Each paragraph carries one of three levels:"],
        ["ul", [
            "<strong>established:</strong> guidelines or several studies consistently reach the same result. Example: iron is lost with menstruation, so the recommended intake for women is higher.",
            "<strong>small effect:</strong> there is a difference, but it is small, doesn't show up in every study or is hard to separate from normal fluctuation. Example: the slightly higher resting metabolic rate in the luteal phase.",
            "<strong>not supported:</strong> a popular rule doesn't hold up against the research. Example: “train heavy in the follicular phase”.",
        ]],
        ["p", "Paragraphs without a label contain nothing that could be rated, such as “no particular nutrition rules are supported for this phase”. The level rates only the state of the research, never you or your body."],
        ["h2", "The four verdicts in the myth check"],
        ["p", "In the <a href=\"/wissen/mythen-check/\">myth check</a> we test popular claims. “True” and “False” mean the sources clearly support or contradict the claim. “Partly”: there's something to it, but the claim goes further. “Not supported”: the studies don't show the claimed benefit. Every verdict rests on an article in this knowledge section that uses the same source."],
        ["h2", "What we look at in a study"],
        ["ul", [
            "<strong>Study type.</strong> A randomised trial can separate cause and effect; an observational study only shows associations. Reviews pool many studies and therefore usually carry more weight than a single one.",
            "<strong>Number of participants.</strong> Small studies are more likely to miss real effects. When they do find one, it is often overestimated, and other groups are less often able to reproduce it.",
            "<strong>How the cycle phase was determined.</strong> Estimating the phase from the calendar instead of measuring hormones assigns some measurements to the wrong phase. A 2025 review therefore only included studies with measured hormone levels: 19 studies with 279 women in total.",
            "<strong>Consistency.</strong> A single study isn't enough for “established”. We check whether other work points the same way.",
        ]],
        ["h2", "Why small studies aren't automatically worthless"],
        ["p", "Many cycle studies have only two dozen participants. That alone doesn't make them useless; the design matters. The 2026 randomised trial on strength training had 24 women, and each leg was randomly assigned its own training variant. Each woman was her own comparison group, so differences between people drop out."],
        ["p", "Even so, we never base a core statement on a single small study. What we say about <a href=\"/wissen/zyklusbasiertes-training-evidenz/\">cycle-based training</a> also rests on reviews that point the same way."],
        ["h2", "Why we don't give impact factors"],
        ["p", "The impact factor measures how often a journal's articles are cited on average. It says little about any single article: respected journals also print opinion pieces without data of their own. The international declaration DORA explicitly advises against using it as a measure of the quality of individual articles. Instead we give the journal and year and link every source so you can read it yourself."],
        ["h2", "Your own data: Your pattern"],
        ["p", "Studies describe what holds on average across many women. What holds for you shows in your entries. “Your pattern” works like a small study with you as the only participant: it compares you with yourself, looks only at two points in the cycle fixed in advance and factors out weekdays. It only reports what holds up in two checks in a row. That's why it takes several cycles, and some real patterns stay undetected for a long time."],
        ["h2", "When the evidence changes"],
        ["p", "When a study supports or refutes a statement, we adjust the text and the level. Every change to the content is listed with date, version and reason under <a href=\"/wissen/aenderungen/\">What we changed</a>. If you spot a mistake, write to us at contact@rhythmus.app."],
        ["h2", "Where our rules reach their limits"],
        ["ul", [
            "We follow fixed questions, but not a formal grading system of the kind guideline groups use.",
            "We don't check the authors' conflicts of interest for every study individually.",
            "An independent expert review of our texts is still pending.",
        ]],
        ["warn", "Rhythmus describes the research and doesn't make a diagnosis. If you have symptoms, take the question to a doctor."],
    ],
}

ES = {
    "slug": "como-valoramos-los-estudios",
    "title": "Cómo valoramos los estudios",
    "meta_title": "Cómo valora Rhythmus los estudios: niveles, veredictos y fuentes",
    "description": "Qué significan «demostrado», «efecto pequeño» y «sin respaldo» en Rhythmus, en qué nos fijamos en un estudio, por qué no usamos el factor de impacto y dónde llegan nuestras reglas a su límite.",
    "lead": "En Rhythmus, muchos párrafos llevan una pequeña etiqueta. Aquí explicamos qué significa, cómo elegimos las fuentes y qué no pueden hacer estas reglas.",
    "updated": ["2026-10-05", "octubre de 2026"],
    "body": [
        ["h2", "De dónde vienen nuestras fuentes"],
        ["p", "Buscamos primero revisiones sistemáticas y metaanálisis, guías de sociedades científicas y ensayos aleatorizados recientes. Solo usamos trabajos más antiguos si nada más nuevo responde a la pregunta; por eso cada referencia indica el año. Comprobamos cada afirmación con el resumen del estudio o el texto de la guía, no con noticias sobre ellos."],
        ["p", "Rhythmus es gratuita, no muestra publicidad y no enlaza productos. Ningún fabricante nos paga para que una afirmación salga de una u otra manera."],
        ["h2", "Los tres niveles de la app"],
        ["p", "Para cada fase del ciclo y etapa de la vida, Rhythmus describe lo que se sabe. Cada párrafo lleva uno de tres niveles:"],
        ["ul", [
            "<strong>demostrado:</strong> las guías o varios estudios llegan de forma coherente al mismo resultado. Ejemplo: con la menstruación se pierde hierro, por eso la ingesta recomendada para las mujeres es mayor.",
            "<strong>efecto pequeño:</strong> hay una diferencia, pero es pequeña, no aparece en todos los estudios o cuesta separarla de las oscilaciones normales. Ejemplo: el metabolismo en reposo algo más alto en la fase lútea.",
            "<strong>sin respaldo:</strong> una regla muy extendida no se sostiene frente a la investigación. Ejemplo: «entrena fuerte en la fase folicular».",
        ]],
        ["p", "Los párrafos sin etiqueta no contienen nada que se pueda valorar, como «para esta fase no hay reglas de alimentación demostradas». El nivel valora solo el estado de la investigación, nunca a ti ni a tu cuerpo."],
        ["h2", "Los cuatro veredictos de la comprobación de mitos"],
        ["p", "En la <a href=\"/wissen/mythen-check/\">comprobación de mitos</a> revisamos afirmaciones muy repetidas. «Cierto» y «Falso» significan que las fuentes respaldan o contradicen claramente la afirmación. «En parte»: hay algo de verdad, pero la afirmación va más allá. «Sin pruebas»: los estudios no muestran el beneficio que se afirma. Cada veredicto se apoya en un artículo de esta sección con la misma fuente."],
        ["h2", "En qué nos fijamos en un estudio"],
        ["ul", [
            "<strong>Tipo de estudio.</strong> Un ensayo aleatorizado puede separar causa y efecto; un estudio observacional solo muestra asociaciones. Las revisiones reúnen muchos estudios y por eso suelen pesar más que uno solo.",
            "<strong>Número de participantes.</strong> Los estudios pequeños pasan por alto efectos reales con más facilidad. Cuando encuentran uno, a menudo lo sobrestiman, y otros grupos consiguen repetir el resultado con menos frecuencia.",
            "<strong>Cómo se determinó la fase del ciclo.</strong> Quien estima la fase con el calendario en lugar de medir las hormonas asigna parte de las mediciones a la fase equivocada. Por eso, una revisión de 2025 solo incluyó estudios con niveles hormonales medidos: 19 estudios con 279 mujeres en total.",
            "<strong>Coherencia.</strong> Un solo estudio no basta para «demostrado». Comprobamos si otros trabajos apuntan en la misma dirección.",
        ]],
        ["h2", "Por qué los estudios pequeños no son inútiles sin más"],
        ["p", "Muchos estudios sobre el ciclo tienen solo un par de docenas de participantes. Eso por sí solo no los invalida; lo que importa es el diseño. El ensayo aleatorizado de 2026 sobre entrenamiento de fuerza tuvo 24 mujeres, y a cada pierna se le asignó por sorteo una variante de entrenamiento. Cada mujer era su propio grupo de comparación, y las diferencias entre personas quedan fuera."],
        ["p", "Aun así, nunca basamos una afirmación central en un único estudio pequeño. Lo que decimos sobre el <a href=\"/wissen/zyklusbasiertes-training-evidenz/\">entrenamiento según el ciclo</a> se apoya además en revisiones que apuntan en la misma dirección."],
        ["h2", "Por qué no indicamos el factor de impacto"],
        ["p", "El factor de impacto mide cuántas veces se citan de media los artículos de una revista. Dice poco sobre un artículo concreto: también las revistas prestigiosas publican artículos de opinión sin datos propios. La declaración internacional DORA desaconseja expresamente usarlo como medida de la calidad de artículos individuales. En su lugar indicamos la revista y el año, y enlazamos cada fuente para que puedas leerla tú misma."],
        ["h2", "Tus propios datos: Tu patrón"],
        ["p", "Los estudios describen lo que se cumple de media en muchas mujeres. Lo que se cumple en tu caso se ve en tus registros. «Tu patrón» funciona como un pequeño estudio en el que tú eres la única participante: te compara contigo misma, mira solo dos momentos del ciclo fijados de antemano y descuenta los días de la semana. Solo avisa de lo que se sostiene en dos análisis seguidos. Por eso hacen falta varios ciclos, y algunos patrones reales tardan mucho en aparecer."],
        ["h2", "Cuando cambia la evidencia"],
        ["p", "Cuando un estudio respalda o refuta una afirmación, ajustamos el texto y el nivel. Cada cambio de contenido figura con fecha, versión y motivo en <a href=\"/wissen/aenderungen/\">Qué hemos cambiado</a>. Si ves un error, escríbenos a contact@rhythmus.app."],
        ["h2", "Dónde llegan nuestras reglas a su límite"],
        ["ul", [
            "Seguimos preguntas fijas, pero no un sistema formal de valoración como el que usan los grupos que elaboran guías.",
            "No revisamos uno por uno los conflictos de interés de los autores de cada estudio.",
            "Aún está pendiente una revisión profesional independiente de nuestros textos.",
        ]],
        ["warn", "Rhythmus describe la investigación y no hace diagnósticos. Si tienes molestias, consúltalo con un médico."],
    ],
}


def main() -> None:
    data = json.loads(DATEI.read_text(encoding="utf-8"))
    if any(a["slug"] == SLUG for a in data["articles"]):
        print("Artikel steht schon drin – nichts zu tun.")
        return
    for k, v in QUELLEN.items():
        data["sources"].setdefault(k, v)
    artikel = {
        "slug": SLUG,
        "title": DE["title"],
        "meta_title": DE["meta_title"],
        "description": DE["description"],
        "updated": DE["updated"],
        "lead": DE["lead"],
        "sources": ["button2013", "dora", "dsouza2026", "schlie2025"],
        "body": DE["body"],
        "thema": "rhythmus",
        "i18n": {"en": EN, "es": ES},
    }
    data["articles"].append(artikel)
    DATEI.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{SLUG} eingetragen, {len(data['articles'])} Artikel.")


if __name__ == "__main__":
    main()
