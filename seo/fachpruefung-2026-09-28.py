#!/usr/bin/env python3
"""Einmal-Skript: Korrekturen aus der fachlichen Durchsicht vom 28.09.2026.

Grundlage ist ein Abgleich jeder Aussage mit Leitlinien und Quellen aus
Gynäkologie und Hebammenarbeit (WHO, NHS, S2k-Leitlinie Endometriose 2025,
Cochrane, Hebammenhilfevertrag). Die Artikel mit Übersetzung werden in allen
drei Sprachen gleich geändert, damit Absatzzahl und Links übereinstimmen.

Aufruf:  python3 seo/fachpruefung-2026-09-28.py   (danach build-wissen.py)
"""
import json, pathlib

P = pathlib.Path(__file__).resolve().parent.parent / "src" / "content" / "wissen.json"
d = json.loads(P.read_text(encoding="utf-8"))
A = {a["slug"]: a for a in d["articles"]}
STAND = {"de": ["2026-09-28", "September 2026"], "en": ["2026-09-28", "September 2026"], "es": ["2026-09-28", "septiembre de 2026"]}

d["sources"].update({
    "inversetti2024": ["Inversetti, A., Pivato, C. A., Cristodoro, M. et al. (2024)",
                       "Update on long-term cardiovascular risk after pre-eclampsia: a systematic review and meta-analysis",
                       "European Heart Journal – Quality of Care and Clinical Outcomes 10(1), 4&ndash;13",
                       "https://pubmed.ncbi.nlm.nih.gov/37974053/"],
    "nolan2022": ["Nolan, L. N. &amp; Hughes, L. (2022)",
                  "Premenstrual exacerbation of mental health disorders: a systematic review of prospective studies",
                  "Archives of Women&rsquo;s Mental Health 25(5), 831&ndash;852",
                  "https://pubmed.ncbi.nlm.nih.gov/35867164/"],
    "nhsVaginismus": ["NHS (überarbeitet 2024)", "Vaginismus", "NHS, 13. Mai 2024",
                      "https://www.nhs.uk/conditions/vaginismus/"],
    "nhsSexNachGeburt": ["NHS (überarbeitet 2024)", "Sex and contraception after birth", "NHS, 7. Februar 2024",
                         "https://www.nhs.uk/baby/support-and-services/sex-and-contraception-after-birth/"],
    "nhsEarlyMenopause": ["NHS (überarbeitet 2025)", "Early menopause", "NHS, 11. März 2025",
                          "https://www.nhs.uk/conditions/early-menopause/"],
    "nhsMissedPeriods": ["NHS (überarbeitet 2026)", "Missed or late periods", "NHS, 12. Juni 2026",
                         "https://www.nhs.uk/conditions/stopped-or-missed-periods/"],
    "gkvHebammenhilfe": ["GKV-Spitzenverband (2025)",
                         "Vertrag über die Versorgung mit Hebammenhilfe nach § 134a SGB V, Anlage 1.3: Vergütungsverzeichnis",
                         "GKV-Spitzenverband, gültig ab 1. November 2025",
                         "https://www.gkv-spitzenverband.de/media/dokumente/krankenversicherung_1/ambulante_leistungen/hebammen/25-04-02_Hebammenhilfevertrag.pdf"],
    "dgeProtein": ["Deutsche Gesellschaft für Ernährung (Ableitung 2017)",
                   "Referenzwerte für die Nährstoffzufuhr: Protein", "DGE",
                   "https://www.dge.de/wissenschaft/referenzwerte/protein/"],
})


def fassung(a, lang):
    return a if lang == "de" else a["i18n"][lang]


def ersetze(slug, i, texte):
    a = A[slug]
    for lang, t in texte.items():
        fassung(a, lang)["body"][i][1] = t


def einfuegen(slug, nach, bloecke):
    """bloecke: Liste von (typ, {lang: inhalt}); eingefügt hinter Block `nach`."""
    a = A[slug]
    for lang in ("de", "en", "es") if "i18n" in a else ("de",):
        body = fassung(a, lang)["body"]
        for k, (typ, t) in enumerate(bloecke):
            body.insert(nach + 1 + k, [typ, t[lang]])


def quellen(slug, *ids):
    for sid in ids:
        if sid not in A[slug]["sources"]:
            A[slug]["sources"].append(sid)


def stand(slug):
    a = A[slug]
    a["updated"] = STAND["de"]
    for lang in a.get("i18n", {}):
        a["i18n"][lang]["updated"] = STAND[lang]


# ---------------------------------------------------------------- Endometriose
einfuegen("endometriose-symptome-diagnose", 10, [("p", {
    "de": "Eine Operation ist für die Diagnose nicht mehr zwingend. Laut WHO lässt sich Endometriose auch anhand der Beschwerden und bildgebender Verfahren wie Ultraschall oder MRT feststellen, und eine Behandlung kann beginnen, ohne dass vorher operiert wurde.",
    "en": "Surgery is no longer required for a diagnosis. According to the WHO, endometriosis can also be diagnosed from symptoms and imaging such as ultrasound or MRI, and treatment can start without surgery first.",
    "es": "Para el diagnóstico ya no hace falta una operación. Según la OMS, la endometriosis también puede diagnosticarse por los síntomas y por pruebas de imagen como la ecografía o la resonancia magnética, y el tratamiento puede empezar sin operar antes.",
})])

# ------------------------------------------------------------ Starke Blutung
ersetze("starke-regelblutung-wann-zu-viel", 7, {
    "de": "Eine Meta-Analyse von 2025 mit über 41.000 Patientinnen hat ausgewertet, welche Ursachen hinter einer starken Regelblutung gefunden wurden. Eine Störung der Blutgerinnung, etwa das Von-Willebrand-Syndrom, lag insgesamt bei 30 % vor: bei Jugendlichen bei 39 %, bei Erwachsenen bei 16 %, wobei dieser Wert sehr unsicher ist. Auch Schilddrüsenstörungen (3 %) und das polyzystische Ovarialsyndrom (PCOS, 8 %) kamen vor.",
    "en": "A 2025 meta-analysis of more than 41,000 patients looked at which causes were found behind heavy periods. A bleeding disorder, such as von Willebrand disease, was present in 30% overall: 39% of adolescents and 16% of adults, though the adult figure is very uncertain. Thyroid disorders (3%) and polycystic ovary syndrome (PCOS, 8%) also occurred.",
    "es": "Un metaanálisis de 2025 con más de 41.000 pacientes analizó qué causas se encontraron detrás de una regla abundante. Un trastorno de la coagulación, como la enfermedad de von Willebrand, estaba presente en el 30 % en total: en el 39 % de las adolescentes y en el 16 % de las adultas, aunque esta última cifra es muy incierta. También aparecieron trastornos de tiroides (3 %) y el síndrome de ovario poliquístico (SOP, 8 %).",
})
einfuegen("starke-regelblutung-wann-zu-viel", 8, [
    ("p", {
        "de": "Der NHS nennt außerdem Myome, Adenomyose, Entzündungen im Becken und manche Medikamente, etwa Gerinnungshemmer. Selten steckt Gebärmutterkrebs dahinter.",
        "en": "The NHS also lists fibroids, adenomyosis, pelvic inflammatory disease and some medicines, such as anticoagulants. Rarely, heavy periods are a sign of womb cancer.",
        "es": "El NHS menciona además los miomas, la adenomiosis, la enfermedad inflamatoria pélvica y algunos medicamentos, como los anticoagulantes. En raras ocasiones hay un cáncer de útero detrás.",
    }),
    ("h2", {"de": "Was es an Behandlung gibt", "en": "What treatment is available", "es": "Qué tratamientos hay"}),
    ("p", {
        "de": "Eine starke Blutung muss nicht immer behandelt werden. Schränkt sie deinen Alltag ein, gibt es aber Möglichkeiten. Der NHS nennt als erste Schritte eine Hormonspirale oder die kombinierte Pille, Tranexamsäure, die die Blutung verringert, und bestimmte verschreibungspflichtige Schmerzmittel. Reicht das nicht, kommen fachärztliche Eingriffe infrage. Was davon passt, entscheidest du mit deiner Ärztin.",
        "en": "Heavy bleeding doesn't always need treatment. If it limits your daily life, though, there are options. The NHS lists a hormonal coil (IUS) or the combined pill, tranexamic acid, which reduces bleeding, and certain prescription painkillers as first steps. If these don't work, specialist procedures are an option. Which one fits is something you decide with your doctor.",
        "es": "Una regla abundante no siempre necesita tratamiento. Pero si limita tu día a día, hay opciones. El NHS menciona como primeros pasos un DIU hormonal o la píldora combinada, el ácido tranexámico, que reduce el sangrado, y determinados analgésicos con receta. Si no bastan, se pueden valorar intervenciones especializadas. Cuál encaja lo decides con tu médica.",
    }),
])

# ------------------------------------------------------------------ PMDS
einfuegen("pmds-mehr-als-pms", 6, [("p", {
    "de": "Das Tagebuch klärt noch etwas anderes. Bei manchen werden die Beschwerden einer bestehenden Erkrankung wie Depression, Panikstörung oder Essstörung vor der Periode stärker, verschwinden danach aber nicht. Eine systematische Übersicht von 2022 fand dafür bei mehreren psychischen Erkrankungen deutliche Hinweise. Das ist keine PMDS und wird anders eingeordnet.",
    "en": "The diary clarifies something else too. For some people, the symptoms of an existing condition such as depression, panic disorder or an eating disorder get worse before the period but don't go away afterwards. A 2022 systematic review found clear evidence of this for several mental health conditions. That is not PMDD, and it is assessed differently.",
    "es": "El diario aclara algo más. En algunas personas, los síntomas de una enfermedad ya existente, como la depresión, el trastorno de pánico o un trastorno alimentario, empeoran antes de la regla pero no desaparecen después. Una revisión sistemática de 2022 encontró indicios claros de ello en varios trastornos mentales. Eso no es TDPM y se valora de otra manera.",
})])
quellen("pmds-mehr-als-pms", "nolan2022")

# ---------------------------------------------------------- Perimenopause
ersetze("perimenopause-anzeichen", 7, {
    "de": "Schwanger werden ist in der Perimenopause noch möglich. Der NHS rät, weiter zu verhüten: ab 50 bis ein Jahr nach der letzten Periode, zwischen 40 und 49 bis zwei Jahre danach. Hormonelle Verhütung kann die Anzeichen verdecken, weil sie die Blutung verändert. Die kombinierte Pille empfiehlt der NHS ab 50 nicht mehr.",
    "en": "It is still possible to get pregnant during perimenopause. The NHS advises continuing contraception: from 50, until one year after the last period; between 40 and 49, until two years after. Hormonal contraception can mask the signs because it changes your bleeding. The NHS no longer recommends the combined pill from age 50.",
    "es": "En la perimenopausia todavía es posible quedarse embarazada. El NHS aconseja seguir usando anticonceptivos: a partir de los 50, hasta un año después de la última regla; entre los 40 y los 49, hasta dos años después. Los anticonceptivos hormonales pueden ocultar las señales porque cambian el sangrado. A partir de los 50, el NHS ya no recomienda la píldora combinada.",
})
einfuegen("perimenopause-anzeichen", 8, [
    ("h2", {"de": "Wann du ärztlich nachfragen solltest", "en": "When to see a doctor", "es": "Cuándo consultar"}),
    ("ul", {
        "de": [
            "Die Blutungen werden stärker statt schwächer.",
            "Du hattest zwölf Monate oder länger keine Periode und blutest wieder. Das ist meist harmlos, muss aber abgeklärt werden, weil es selten ein Zeichen für Krebs ist.",
            "Du bist jünger als 45 und hast Wechseljahresbeschwerden, oder deine Periode bleibt aus. Beginnen die Wechseljahre so früh, rät der NHS, die fehlenden Hormone zu ersetzen, weil Knochen und Herz sonst stärker gefährdet sind.",
        ],
        "en": [
            "Your bleeding gets heavier rather than lighter.",
            "You haven't had a period for twelve months or more and you bleed again. It is usually not serious, but it needs to be checked because it can occasionally be a sign of cancer.",
            "You are under 45 and have menopause symptoms, or your periods stop. If menopause starts this early, the NHS advises replacing the missing hormones because bones and heart are otherwise at greater risk.",
        ],
        "es": [
            "El sangrado se vuelve más abundante en lugar de menos.",
            "Llevas doce meses o más sin regla y vuelves a sangrar. Suele ser inofensivo, pero hay que revisarlo porque en raras ocasiones es señal de cáncer.",
            "Tienes menos de 45 años y síntomas de la menopausia, o se te retira la regla. Si la menopausia empieza tan pronto, el NHS aconseja reponer las hormonas que faltan, porque de lo contrario los huesos y el corazón corren más riesgo.",
        ],
    }),
])
quellen("perimenopause-anzeichen", "nhsEarlyMenopause")

# ------------------------------------------------------------- Beckenboden
ersetze("beckenboden-inkontinenz-sport", 6, {
    "de": "Gezieltes Beckenbodentraining früh in der Schwangerschaft senkt bei Frauen ohne Beschwerden wahrscheinlich das Risiko, gegen Ende der Schwangerschaft und in den Monaten nach der Geburt Urin zu verlieren. Als allgemeines Programm für alle nach der Geburt bringt es kaum etwas. Und wer in der Schwangerschaft oder nach der Geburt schon Beschwerden hat: Für diese Gruppe ist die Wirkung in den Studien unsicher, anders als bei Frauen in der Lebensmitte, wo sie gut belegt ist. Das heißt nicht, dass es nicht hilft, sondern dass es noch nicht gut genug untersucht ist.",
    "en": "Targeted pelvic floor training early in pregnancy probably lowers the risk of leaking urine towards the end of pregnancy and in the months after birth, in women without symptoms. As a general programme for everyone after birth, it does little. And if you already have symptoms during pregnancy or after birth, the studies are uncertain about the effect for this group, unlike for women in mid-life, where it is well established. That doesn't mean it doesn't help; it means it hasn't been studied well enough yet.",
    "es": "El entrenamiento específico del suelo pélvico al principio del embarazo probablemente reduce, en mujeres sin molestias, el riesgo de perder orina al final del embarazo y en los meses posteriores al parto. Como programa general para todas tras el parto, aporta poco. Y si ya hay molestias durante el embarazo o después del parto, los estudios no dejan claro su efecto en este grupo, a diferencia de las mujeres de mediana edad, en las que está bien demostrado. Eso no significa que no ayude, sino que aún no se ha estudiado lo suficiente.",
})
einfuegen("beckenboden-inkontinenz-sport", 6, [("p", {
    "de": "In Deutschland bezahlt die gesetzliche Krankenkasse nach der Geburt einen Rückbildungskurs bei einer Hebamme: bis zu zehn Stunden in der Gruppe, bis zum Ende des neunten Monats nach der Geburt.",
    "en": "In Germany, statutory health insurance pays for a postnatal recovery course with a midwife after the birth: up to ten hours in a group, until the end of the ninth month after birth.",
    "es": "En Alemania, el seguro médico público paga tras el parto un curso de recuperación posparto con una matrona: hasta diez horas en grupo, hasta el final del noveno mes después del parto.",
})])
quellen("beckenboden-inkontinenz-sport", "gkvHebammenhilfe")

# ------------------------------------------------------------ Schmerzen beim Sex
sex = A["schmerzen-beim-sex"]
GEBURT_ZUSATZ = {
    "de": " Nach der Geburt können hormonelle Veränderungen die Scheide trockener machen. Der NHS rät dann zu Gleitgel und, wenn es bei der Nachuntersuchung noch wehtut, zum Gespräch mit der Ärztin.",
    "en": " After birth, hormonal changes can make the vagina drier. The NHS suggests using lubricant and, if it still hurts at your postnatal check, talking to your doctor.",
    "es": " Después del parto, los cambios hormonales pueden resecar la vagina. El NHS aconseja usar lubricante y, si sigue doliendo en la revisión posparto, hablarlo con la médica.",
}
NEU = {
    "de": [
        "<strong>Infektionen und Reizungen.</strong> Der NHS nennt Scheidenpilz, sexuell übertragbare Infektionen, Entzündungen im Becken und Reaktionen auf Kondome, Seife oder Shampoo.",
        "<strong>Vaginismus.</strong> Dabei verkrampfen sich die Muskeln der Scheide von selbst, sobald etwas eingeführt werden soll, auch ein Tampon oder das Instrument beim Abstrich. Das ist eine automatische Reaktion, keine Frage des Willens, und sie ist behandelbar.",
    ],
    "en": [
        "<strong>Infections and irritation.</strong> The NHS lists thrush, sexually transmitted infections, pelvic inflammatory disease and reactions to condoms, soap or shampoo.",
        "<strong>Vaginismus.</strong> The vaginal muscles tighten on their own as soon as something is about to be inserted, including a tampon or the speculum at a smear test. It is an automatic reaction, not a matter of willpower, and it can be treated.",
    ],
    "es": [
        "<strong>Infecciones e irritaciones.</strong> El NHS menciona la candidiasis, las infecciones de transmisión sexual, la enfermedad inflamatoria pélvica y las reacciones a preservativos, jabón o champú.",
        "<strong>Vaginismo.</strong> Los músculos de la vagina se contraen solos en cuanto algo va a introducirse, también un tampón o el espéculo en una citología. Es una reacción automática, no una cuestión de voluntad, y tiene tratamiento.",
    ],
}
WARN = {
    "de": "Wenn Sex wiederholt wehtut, ist das ein Grund für einen Termin in der frauenärztlichen Praxis. Du musst es nicht aushalten, und es muss nicht peinlich sein. Du kannst dir eine Ärztin wünschen und eine Vertrauensperson mitbringen.",
    "en": "If sex keeps hurting, that is a reason for an appointment with your gynaecologist. You don't have to put up with it, and there is nothing embarrassing about it. You can ask for a female doctor and bring someone you trust.",
    "es": "Si las relaciones duelen una y otra vez, es motivo para pedir cita en tu consulta ginecológica. No tienes por qué aguantarlo, y no hay nada de qué avergonzarse. Puedes pedir que te atienda una médica y llevar a una persona de confianza.",
}
for lang in ("de", "en", "es"):
    f = fassung(sex, lang)
    liste = f["body"][1][1]
    liste[0] += GEBURT_ZUSATZ[lang]
    liste[3:3] = NEU[lang]  # vor die Vestibulodynie, die der nächste Abschnitt aufgreift
    f["body"][4][1] = WARN[lang]
quellen("schmerzen-beim-sex", "nhsVaginismus", "nhsSexNachGeburt")

# -------------------------------------------------------------- Herzinfarkt
einfuegen("herzinfarkt-frauen-anzeichen", 7, [
    ("p", {
        "de": "Sie rät außerdem, auch bei unspezifischen Beschwerden wie Übelkeit, Erbrechen, Atemnot oder Schmerzen im Oberbauch den Rettungsdienst zu rufen, wenn sie so stark sind wie nie zuvor.",
        "en": "It also advises calling an ambulance for less specific symptoms such as nausea, vomiting, shortness of breath or upper abdominal pain if they are stronger than anything you have felt before.",
        "es": "También aconseja llamar a emergencias ante síntomas menos específicos, como náuseas, vómitos, falta de aire o dolor en la parte alta del abdomen, si son más intensos que nunca.",
    }),
    ("h2", {"de": "Was die Schwangerschaft damit zu tun hat", "en": "What pregnancy has to do with it", "es": "Qué tiene que ver el embarazo"}),
    ("p", {
        "de": "Eine Präeklampsie, also Bluthochdruck mit Organbeteiligung in der Schwangerschaft, wirkt über die Geburt hinaus. Nach einer Meta-Analyse von 2024 mit 22 Studien haben betroffene Frauen später etwa ein doppelt so hohes Risiko für Herz-Kreislauf-Erkrankungen. Erkennbar ist das schon in den ersten Jahren danach und noch Jahrzehnte später. Wer eine Präeklampsie hatte, kann das in der hausärztlichen Praxis erwähnen, damit Blutdruck und andere Risikofaktoren im Blick bleiben.",
        "en": "Pre-eclampsia, high blood pressure with organ involvement during pregnancy, has effects beyond the birth. According to a 2024 meta-analysis of 22 studies, women who had it later face roughly double the risk of cardiovascular disease. This shows within the first few years and is still present decades later. If you had pre-eclampsia, you can mention it to your GP so that blood pressure and other risk factors stay in view.",
        "es": "La preeclampsia, es decir, la tensión alta con afectación de órganos durante el embarazo, tiene efectos más allá del parto. Según un metaanálisis de 2024 con 22 estudios, las mujeres que la tuvieron presentan después aproximadamente el doble de riesgo de enfermedad cardiovascular. Se aprecia ya en los primeros años y sigue presente décadas después. Si tuviste preeclampsia, puedes mencionarlo en tu consulta de medicina general para que la tensión y otros factores de riesgo se vigilen.",
    }),
])
quellen("herzinfarkt-frauen-anzeichen", "inversetti2024")

# ------------------------------------------------------------------ Eisenmangel
for lang, zusatz in {
    "de": " Bei Entzündungen steigt das Ferritin an und kann einen Mangel dann verdecken.",
    "en": " Ferritin rises with inflammation and can then mask a deficiency.",
    "es": " Con una inflamación, la ferritina sube y puede ocultar la falta de hierro.",
}.items():
    fassung(A["eisenmangel-ohne-blutarmut"], lang)["body"][3][1] += zusatz

for slug in ("endometriose-symptome-diagnose", "starke-regelblutung-wann-zu-viel", "pmds-mehr-als-pms",
             "perimenopause-anzeichen", "beckenboden-inkontinenz-sport", "schmerzen-beim-sex",
             "herzinfarkt-frauen-anzeichen", "eisenmangel-ohne-blutarmut"):
    stand(slug)

# ======================================================= ältere Artikel (nur de)

# Protein: Der Artikel beschrieb noch die Rechnung vor 1.6.0.
pr = A["protein-bedarf-frauen-krafttraining"]
i = next(k for k, b in enumerate(pr["body"]) if b[0] == "h2" and b[1] == "Womit Rhythmus rechnet")
assert pr["body"][i + 1][0] == "p" and pr["body"][i + 2][0] == "ul" and pr["body"][i + 3][1].startswith("Die Werte steigen")
pr["body"][i + 1:i + 4] = [
    ["p", "Die App rechnet seit Version 1.6 mit den Referenzwerten der Deutschen Gesellschaft für Ernährung: <strong>0,8 g pro Kilogramm Körpergewicht, ab 65 Jahren 1,0 g</strong>. Liegt der BMI über 25, nimmt sie das Gewicht, das einem BMI von 25 entspräche, weil sich die Referenzwerte auf Normalgewicht beziehen."],
    ["p", "Die Spanne der ISSN zeigt die App daneben als Hinweis für alle, die regelmäßig Kraft trainieren. Als Ziel setzen wir sie nicht: Sie gilt für Sportlerinnen, und ihre Datenbasis bei Frauen ist schmal, siehe oben."],
]
for b in pr["body"]:
    if b[0] == "p" and "Rhythmus schlägt drei Mahlzeiten passend zur Zyklusphase vor" in b[1]:
        b[1] = b[1].replace("Rhythmus schlägt drei Mahlzeiten passend zur Zyklusphase vor und skaliert", "Rhythmus schlägt drei Mahlzeiten vor und skaliert")
pr["description"] = "1,2 g? 2 g? Was die DGE für alle empfiehlt, was die Fachgesellschaft für Sporternährung für Trainierende nennt und womit Rhythmus rechnet."
quellen("protein-bedarf-frauen-krafttraining", "dgeProtein")
stand("protein-bedarf-frauen-krafttraining")

# Wassereinlagerungen: unbelegte Behauptung über Erholungsbedarf entfernen.
wa = A["wassereinlagerungen-vor-der-periode"]
for b in wa["body"]:
    if isinstance(b[1], str) and "mehr Erholung braucht" in b[1]:
        b[1] = b[1].replace(" – ausgerechnet in der Phase, in der der Körper ohnehin mehr Erholung braucht.", ".")
        assert "Erholung braucht" not in b[1]
stand("wassereinlagerungen-vor-der-periode")

# Heißhunger: Die App hat keine „sättigende“ Lutealküche mehr.
hh = A["heisshunger-vor-der-periode"]
for b in hh["body"]:
    if isinstance(b[1], str) and b[1].startswith("Die App rechnet dir keine Strafkalorien vor"):
        b[1] = ("Die App rechnet dir keine Strafkalorien vor und kürzt dir nach einem großen Abend nichts. "
                "Eine eigene Ernährungsregel für die zweite Zyklushälfte gibt sie nicht vor, weil keine belegt ist; "
                "sie nennt dort nur den leicht höheren Ruheumsatz, als kleinen und unsicheren Effekt. "
                "Was eine berechnete Kalorienzahl überhaupt leisten kann, ordnen wir in "
                "<a href=\"/wissen/kalorienbedarf-frauen-berechnen/\">diesem Artikel</a> ein.")
stand("heisshunger-vor-der-periode")

# Periode bleibt aus: Schwangerschaft zuerst nennen.
pb = A["periode-bleibt-aus-sport"]
for b in pb["body"]:
    if b[0] == "warn" and "drei Monate oder länger" in b[1]:
        b[1] = b[1].replace(
            "Es gibt für eine ausbleibende Periode noch andere Ursachen, die abgeklärt werden sollten.",
            "Als häufige Ursachen nennt der NHS zuerst eine Schwangerschaft, außerdem Stress, starken Gewichtsverlust, "
            "zu viel Training, hormonelle Verhütung, Stillen, PCOS und Erkrankungen der Schilddrüse. Ein Schwangerschaftstest "
            "ist deshalb der naheliegende erste Schritt.")
        assert "Schwangerschaftstest" in b[1]
quellen("periode-bleibt-aus-sport", "nhsMissedPeriods")
stand("periode-bleibt-aus-sport")

P.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
print("ok")
