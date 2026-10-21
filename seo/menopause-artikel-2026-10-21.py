#!/usr/bin/env python3
"""Einmalig: sechs Artikel zu Menopause und Postmenopause (21.10.2026) in
src/content/wissen.json eintragen. Danach werden sie dort gepflegt.

Anlass: Frauen ohne Periode (nach der Menopause, nach einer OP, bei
ausbleibender Blutung) konnten die App nicht sinnvoll nutzen; dazu kam der
Wunsch, das Thema im Wissensbereich breiter abzudecken.

Jede Aussage ist gegen die Zusammenfassung der Quelle (NCBI E-utilities) bzw.
den Seitentext (WHO, NHS, FDA, EMA) geprüft. Clarke 2018 ist älter als fünf
Jahre; eine neuere Meta-Analyse zur selben Frage gibt es nicht, deshalb steht
das Jahr im Text. Grundsatz wie immer: beschreiben, belegen, keine eigene
Dosierung, keine Heilversprechen, Behandlung bleibt ärztliche Entscheidung.
"""
import json, pathlib

HERE = pathlib.Path(__file__).resolve().parent
DATEI = HERE.parent / "src" / "content" / "wissen.json"
STAND = {"de": ["2026-10-21", "Oktober 2026"], "en": ["2026-10-21", "October 2026"], "es": ["2026-10-21", "octubre de 2026"]}

QUELLEN = {
    "whoMenopause": ["World Health Organization (2024)", "Menopause – Fact sheet", "WHO, 16. Oktober 2024",
                     "https://www.who.int/news-room/fact-sheets/detail/menopause"],
    "nhsPostmenopausalBleeding": ["NHS (überarbeitet 2026)", "Postmenopausal bleeding", "NHS, 24. September 2026",
                                  "https://www.nhs.uk/conditions/post-menopausal-bleeding/"],
    "clarke2018": ["Clarke, M. A., Long, B. J., Del Mar Morillo, A. et al. (2018)",
                   "Association of Endometrial Cancer Risk With Postmenopausal Bleeding in Women: A Systematic Review and Meta-analysis",
                   "JAMA Internal Medicine 178(9), 1210&ndash;1222", "https://pubmed.ncbi.nlm.nih.gov/30083701/"],
    "nams2022": ["The North American Menopause Society (2022)",
                 "The 2022 hormone therapy position statement of The North American Menopause Society",
                 "Menopause 29(7), 767&ndash;794", "https://pubmed.ncbi.nlm.nih.gov/35797481/"],
    "nhsHrtRisiken": ["NHS (überarbeitet 2023)", "Benefits and risks of hormone replacement therapy (HRT)", "NHS, 8. Februar 2023",
                      "https://www.nhs.uk/medicines/hormone-replacement-therapy-hrt/benefits-and-risks-of-hormone-replacement-therapy-hrt/"],
    "fda2025Mht": ["U.S. Food and Drug Administration (2025)",
                   "HHS Advances Women's Health, Removes Misleading FDA Warnings on Hormone Replacement Therapy",
                   "FDA, 10. November 2025",
                   "https://www.fda.gov/news-events/press-announcements/hhs-advances-womens-health-removes-misleading-fda-warnings-hormone-replacement-therapy"],
    "nams2023": ["The North American Menopause Society (2023)",
                 "The 2023 nonhormone therapy position statement of The North American Menopause Society",
                 "Menopause 30(6), 573&ndash;590", "https://pubmed.ncbi.nlm.nih.gov/37252752/"],
    "nhsMenopauseSelbsthilfe": ["NHS (überarbeitet 2026)", "Things you can do to help with menopause and perimenopause symptoms",
                                "NHS, 19. Mai 2026", "https://www.nhs.uk/conditions/menopause/things-you-can-do/"],
    "emaLynkuet": ["European Medicines Agency (2025)", "Lynkuet (elinzanetant) – EPAR", "EMA, 17. November 2025",
                   "https://www.ema.europa.eu/en/medicines/human/EPAR/lynkuet"],
    "mili2021": ["Mili, N., Paschou, S. A., Armeni, A. et al. (2021)",
                 "Genitourinary syndrome of menopause: a systematic review on prevalence and treatment",
                 "Menopause 28(6), 706&ndash;716", "https://pubmed.ncbi.nlm.nih.gov/33739315/"],
    "danan2024": ["Danan, E. R., Sowerby, C., Ullman, K. E. et al. (2024)",
                  "Hormonal Treatments and Vaginal Moisturizers for Genitourinary Syndrome of Menopause: A Systematic Review",
                  "Annals of Internal Medicine 177(10), 1400&ndash;1414", "https://pubmed.ncbi.nlm.nih.gov/39250810/"],
    "nhsVaginalDryness": ["NHS (überarbeitet 2025)", "Vaginal dryness", "NHS, 24. Juli 2025",
                          "https://www.nhs.uk/conditions/vaginal-dryness/"],
    "panay2024": ["Panay, N., Anderson, R. A., Bennie, A. et al. (2024)",
                  "Evidence-based guideline: premature ovarian insufficiency (ESHRE, ASRM, CREWHIRL, IMS)",
                  "Human Reproduction Open 2024(4), hoae065", "https://pubmed.ncbi.nlm.nih.gov/39660328/"],
    "nhsOsteoporose": ["NHS (überarbeitet 2022)", "Osteoporosis", "NHS, 13. Oktober 2022",
                       "https://www.nhs.uk/conditions/osteoporosis/"],
    "nams2021": ["The North American Menopause Society (2021)",
                 "Management of osteoporosis in postmenopausal women: the 2021 position statement of The North American Menopause Society",
                 "Menopause 28(9), 973&ndash;997", "https://pubmed.ncbi.nlm.nih.gov/34448749/"],
    "greendale2023": ["Greendale, G. A., Jackson, N. J., Shieh, A. et al. (2023)",
                      "Leisure time physical activity and bone mineral density preservation during the menopause transition and postmenopause: a longitudinal cohort analysis from the Study of Women's Health Across the Nation (SWAN)",
                      "The Lancet Regional Health – Americas 21, 100481", "https://pubmed.ncbi.nlm.nih.gov/37008197/"],
    "isenmann2026": ["Isenmann, E., Geisler, S., Havers, T. et al. (2026)",
                     "It's never too late: The impact of resistance training on strength and body composition in females across the lifespan – A systematic review and meta-analysis",
                     "Journal of Science and Medicine in Sport 29(10), 1174&ndash;1185", "https://pubmed.ncbi.nlm.nih.gov/41963141/"],
    "hejazi2025": ["Hejazi, K., Rahimi, G. R. M. &amp; Hofmeister, M. (2025)",
                   "Impact of exercise modalities on bone health: a meta-analysis of aerobic, resistance, and combined training on bone mineral density in postmenopausal women",
                   "Archives of Osteoporosis 20(1), 105", "https://pubmed.ncbi.nlm.nih.gov/40715912/"],
}

L = lambda slug, text: f'<a href=\\"/wissen/{slug}/\\">{text}</a>'.replace('\\"', '"')

# ---------------------------------------------------------------------------
# 1 · Nach der Menopause
# ---------------------------------------------------------------------------
A1 = {
    "slug": "nach-der-menopause",
    "thema": "lebensphasen",
    "sources": ["whoMenopause", "nhsPostmenopausalBleeding", "clarke2018", "nams2021", "mili2021", "nhsMenopause"],
    "de": {
        "title": "Nach der letzten Periode: Menopause und Postmenopause",
        "meta_title": "Postmenopause: Was nach der letzten Periode kommt",
        "description": "Ab wann man von Menopause spricht, was danach weitergeht und welche Blutung immer abgeklärt werden sollte. Mit Quellen von WHO und NHS.",
        "lead": "Die Menopause ist kein Zeitraum, sondern ein Zeitpunkt: die letzte Periode. Erkennen lässt er sich erst im Rückblick. Was danach kommt, nennt man Postmenopause, und sie dauert den Rest des Lebens.",
        "body": [
            ["h2", "Wann man von Menopause spricht"],
            ["p", "Nach der Weltgesundheitsorganisation gilt die natürliche Menopause als eingetreten, wenn zwölf Monate in Folge keine Periode mehr kam und es dafür keinen anderen Grund gibt. Meist ist das zwischen 45 und 55 Jahren der Fall. Die Jahre davor, in denen sich der Zyklus verändert, heißen Perimenopause; sie enden ein Jahr nach der letzten Periode."],
            ["p", "Ohne Periode sind auch Frauen nach einer Gebärmutterentfernung, unter manchen Verhütungsmethoden oder nach einer Krebsbehandlung. Dann lässt sich der Zeitpunkt oft nicht an der Blutung ablesen, die Hormonumstellung kann trotzdem stattfinden."],
            ["h2", "Was sich danach verändert"],
            ["p", "Hitzewallungen und Schlafprobleme lassen bei vielen Frauen mit den Jahren nach. Andere Veränderungen bleiben oder kommen erst später:"],
            ["ul", [
                "Knochen: Nach der WHO trägt der Verlust an Knochendichte um die Menopause wesentlich dazu bei, dass Osteoporose und Knochenbrüche bei Frauen häufiger werden.",
                "Herz und Gefäße: Der Vorsprung, den Frauen vor Männern beim Herz-Kreislauf-Risiko haben, verschwindet nach der WHO mit sinkendem Östrogen allmählich.",
                "Scheide und Harnwege: Trockenheit, Brennen und häufigere Harnwegsinfekte gehen anders als Hitzewallungen meist nicht von selbst zurück (Mili 2021).",
            ]],
            ["p", "Mehr dazu in den Artikeln " + L("knochen-krafttraining-menopause", "Knochen und Krafttraining") + " und " + L("scheidentrockenheit-wechseljahre", "Scheidentrockenheit") + "."],
            ["h2", "Blutung nach der Menopause: immer abklären lassen"],
            ["warn", "Blutest du, nachdem deine Periode zwölf Monate ausgeblieben ist, lass das ärztlich abklären, auch wenn es nur wenig war oder nur einmal. Der NHS nennt das ausdrücklich so."],
            ["p", "Meist steckt etwas Harmloses dahinter, etwa eine dünner gewordene Schleimhaut oder ein gutartiger Polyp. In einer Meta-Analyse von 2018 mit rund 34.000 Frauen mit Blutung nach der Menopause hatten etwa 9 Prozent Gebärmutterkrebs. Umgekehrt hatten 91 Prozent der Frauen mit dieser Krebsart vorher eine solche Blutung. Deshalb ist sie ein so wichtiges Warnzeichen."],
            ["h2", "Was Rhythmus in dieser Zeit macht"],
            ["p", "Wer in der App angibt, keine Periode (mehr) zu haben, bekommt keine Zyklusphasen, keinen Eisprung und keine Periodenvorhersage mehr angezeigt. Energie, Symptome, Training und Ernährung lassen sich weiter eintragen. Kommt doch eine Blutung, lässt sie sich im Kalender festhalten, und der Zyklusbericht nennt sie als Anlass für einen Arzttermin."],
            ["p", "Wie es zur letzten Periode kommt, beschreibt der Artikel " + L("perimenopause-anzeichen", "Perimenopause") + "."],
        ],
    },
    "en": {
        "slug": "after-menopause",
        "title": "After your last period: menopause and postmenopause",
        "meta_title": "Postmenopause: what comes after your last period",
        "description": "When it counts as menopause, what carries on afterwards and which bleeding always needs checking. With sources from the WHO and the NHS.",
        "lead": "Menopause isn't a stretch of time but a point in time: your last period. You can only recognise it looking back. What follows is called postmenopause, and it lasts for the rest of your life.",
        "body": [
            ["h2", "When it counts as menopause"],
            ["p", "According to the World Health Organization, natural menopause has occurred after twelve consecutive months without a period, with no other cause. This usually happens between 45 and 55. The years before, when the cycle changes, are called perimenopause; they end one year after the last period."],
            ["p", "Women can also be without periods after a hysterectomy, with some contraceptive methods or after cancer treatment. Then the timing often can't be read from bleeding, although the hormonal change can still take place."],
            ["h2", "What changes afterwards"],
            ["p", "For many women, hot flushes and sleep problems ease over the years. Other changes stay or only appear later:"],
            ["ul", [
                "Bones: according to the WHO, the loss of bone density around menopause is a major reason why osteoporosis and fractures become more common in women.",
                "Heart and blood vessels: the advantage women have over men in cardiovascular risk gradually disappears as oestrogen falls, the WHO says.",
                "Vagina and urinary tract: unlike hot flushes, dryness, burning and more frequent urinary tract infections usually don't go away on their own (Mili 2021).",
            ]],
            ["p", "More on this in the articles " + L("knochen-krafttraining-menopause", "bones and strength training") + " and " + L("scheidentrockenheit-wechseljahre", "vaginal dryness") + "."],
            ["h2", "Bleeding after menopause: always get it checked"],
            ["warn", "If you bleed after your periods have stopped for twelve months, get it checked by a doctor, even if it was only a little or only once. The NHS says this explicitly."],
            ["p", "Usually the cause is harmless, such as a thinner lining or a benign polyp. In a 2018 meta-analysis of around 34,000 women with postmenopausal bleeding, about 9 percent had womb (endometrial) cancer. Conversely, 91 percent of women with this cancer had had such bleeding beforehand. That's why it is such an important warning sign."],
            ["h2", "What Rhythmus does during this time"],
            ["p", "If you tell the app you don't have periods (any more), it no longer shows cycle phases, ovulation or period predictions. You can keep logging energy, symptoms, training and food. If bleeding does occur, you can record it in the calendar, and the cycle report lists it as a reason to see a doctor."],
            ["p", "How the last period comes about is described in the article on " + L("perimenopause-anzeichen", "perimenopause") + "."],
        ],
    },
    "es": {
        "slug": "despues-de-la-menopausia",
        "title": "Después de la última regla: menopausia y posmenopausia",
        "meta_title": "Posmenopausia: qué viene después de la última regla",
        "description": "Cuándo se habla de menopausia, qué sigue después y qué sangrado hay que revisar siempre. Con fuentes de la OMS y el NHS.",
        "lead": "La menopausia no es una etapa, sino un momento: la última regla. Solo se reconoce mirando atrás. Lo que viene después se llama posmenopausia y dura el resto de la vida.",
        "body": [
            ["h2", "Cuándo se habla de menopausia"],
            ["p", "Según la Organización Mundial de la Salud, la menopausia natural se ha producido cuando pasan doce meses seguidos sin regla y no hay otra causa. Suele ocurrir entre los 45 y los 55 años. Los años anteriores, en los que el ciclo cambia, se llaman perimenopausia; terminan un año después de la última regla."],
            ["p", "También están sin regla las mujeres tras una histerectomía, con algunos métodos anticonceptivos o tras un tratamiento contra el cáncer. En esos casos el momento no se puede leer en el sangrado, aunque el cambio hormonal puede producirse igualmente."],
            ["h2", "Qué cambia después"],
            ["p", "En muchas mujeres, los sofocos y los problemas de sueño se suavizan con los años. Otros cambios se quedan o aparecen más tarde:"],
            ["ul", [
                "Huesos: según la OMS, la pérdida de densidad ósea en torno a la menopausia es una de las razones principales por las que la osteoporosis y las fracturas son más frecuentes en las mujeres.",
                "Corazón y vasos: la ventaja que tienen las mujeres frente a los hombres en riesgo cardiovascular desaparece poco a poco al bajar los estrógenos, dice la OMS.",
                "Vagina y vías urinarias: a diferencia de los sofocos, la sequedad, el escozor y las infecciones de orina más frecuentes no suelen desaparecer solos (Mili 2021).",
            ]],
            ["p", "Más sobre esto en los artículos " + L("knochen-krafttraining-menopause", "huesos y entrenamiento de fuerza") + " y " + L("scheidentrockenheit-wechseljahre", "sequedad vaginal") + "."],
            ["h2", "Sangrado después de la menopausia: revisarlo siempre"],
            ["warn", "Si sangras después de doce meses sin regla, consúltalo con un médico, aunque haya sido poco o una sola vez. El NHS lo dice expresamente."],
            ["p", "Casi siempre la causa es inofensiva, por ejemplo un endometrio más fino o un pólipo benigno. En un metaanálisis de 2018 con unas 34.000 mujeres con sangrado posmenopáusico, alrededor del 9 % tenía cáncer de endometrio. A la inversa, el 91 % de las mujeres con este cáncer había tenido antes ese sangrado. Por eso es una señal de alarma tan importante."],
            ["h2", "Qué hace Rhythmus en esta etapa"],
            ["p", "Si indicas en la app que no tienes regla (o ya no), deja de mostrar fases del ciclo, ovulación y previsión de la regla. Puedes seguir registrando energía, síntomas, entrenamiento y comida. Si aun así aparece un sangrado, puedes anotarlo en el calendario, y el informe del ciclo lo señala como motivo para ir al médico."],
            ["p", "Cómo se llega a la última regla lo explica el artículo sobre la " + L("perimenopause-anzeichen", "perimenopausia") + "."],
        ],
    },
}

# ---------------------------------------------------------------------------
# 2 · Hormontherapie
# ---------------------------------------------------------------------------
A2 = {
    "slug": "hormontherapie-wechseljahre",
    "thema": "lebensphasen",
    "sources": ["nams2022", "nhsHrtRisiken", "lumsden2025", "fda2025Mht"],
    "de": {
        "title": "Hormontherapie in den Wechseljahren: Was heute als belegt gilt",
        "meta_title": "Hormontherapie Wechseljahre: Nutzen, Risiken, Stand 2026",
        "description": "Für wen der Nutzen einer Hormontherapie meist überwiegt, wie groß das Brustkrebsrisiko ist und warum Pflaster anders wirken als Tabletten.",
        "lead": "Kaum ein Thema der Frauengesundheit hat so viel Hin und Her erlebt. Nach Jahren der Verunsicherung sind sich die großen Fachgesellschaften heute weitgehend einig, ohne dass die Risiken verschwunden wären.",
        "body": [
            ["h2", "Was eine Hormontherapie leisten kann"],
            ["p", "Nach dem Positionspapier der North American Menopause Society von 2022 ist eine Hormontherapie die wirksamste Behandlung gegen Hitzewallungen und nächtliches Schwitzen. Sie hilft auch gegen Beschwerden an Scheide und Harnwegen und schützt nachweislich vor Knochenabbau und Brüchen."],
            ["h2", "Für wen der Nutzen meist überwiegt"],
            ["p", "Für Frauen unter 60 oder innerhalb von zehn Jahren nach der Menopause, die keine Gegenanzeigen haben, fällt die Abwägung bei belastenden Hitzewallungen nach demselben Papier günstig aus. Wer später beginnt, trägt ein höheres absolutes Risiko für Herzerkrankungen, Schlaganfall, Thrombosen und Demenz. Dann sieht die Abwägung weniger günstig aus."],
            ["h2", "Wie groß die Risiken sind"],
            ["ul", [
                "Brustkrebs: Kombinierte Präparate aus Östrogen und Gestagen erhöhen das Risiko leicht. Der NHS nennt etwa 5 zusätzliche Fälle auf 1.000 Frauen nach fünf Jahren Anwendung. Reines Östrogen erhöht es kaum oder gar nicht.",
                "Thrombosen und Schlaganfall: Tabletten erhöhen beides leicht, Pflaster, Gele und Sprays nach dem NHS nicht.",
                "Herz: Auf das Risiko einer koronaren Herzkrankheit hat eine Hormontherapie nach dem NHS wenig oder keinen Einfluss.",
            ]],
            ["p", "Welches Präparat, in welcher Form und wie lange, hängt von Alter, Vorgeschichte und den eigenen Risiken ab. Die Leitlinie der Europäischen Gesellschaft für Endokrinologie von 2025 beschreibt das ausführlich, auch für Frauen, für die Hormone nicht infrage kommen."],
            ["h2", "Was sich 2025 in den USA geändert hat"],
            ["p", "Die US-Arzneimittelbehörde FDA hat im November 2025 angekündigt, die schwarzen Warnhinweise zu Herz-Kreislauf-Erkrankungen, Brustkrebs und Demenz von den Packungsbeilagen zu entfernen. Der Warnhinweis zu Gebärmutterkrebs bei reinem Östrogen bleibt. Kritiker halten den Schritt für zu weitgehend. Die Risikozahlen oben ändern sich dadurch nicht."],
            ["h2", "Was das für dich heißt"],
            ["p", "Ob eine Hormontherapie passt, ist eine ärztliche Entscheidung, die du gemeinsam mit deiner Ärztin oder deinem Arzt triffst und regelmäßig überprüfst. Wer Hormone nicht nehmen kann oder will, findet die belegten Alternativen im Artikel " + L("hitzewallungen-ohne-hormone", "Hitzewallungen ohne Hormone") + "."],
        ],
    },
    "en": {
        "slug": "menopause-hormone-therapy",
        "title": "Hormone therapy for menopause: what counts as established today",
        "meta_title": "Menopause hormone therapy: benefits, risks, 2026 update",
        "description": "Who usually benefits more than they risk, how large the breast cancer risk is and why patches work differently from tablets.",
        "lead": "Few topics in women's health have gone back and forth so much. After years of uncertainty, the major medical societies now largely agree, though the risks haven't disappeared.",
        "body": [
            ["h2", "What hormone therapy can do"],
            ["p", "According to the North American Menopause Society's 2022 position statement, hormone therapy is the most effective treatment for hot flushes and night sweats. It also helps with vaginal and urinary symptoms and has been shown to prevent bone loss and fractures."],
            ["h2", "Who usually benefits more than they risk"],
            ["p", "For women under 60 or within ten years of menopause who have no contraindications, the same statement finds the balance favourable for bothersome hot flushes. Starting later carries a higher absolute risk of heart disease, stroke, blood clots and dementia, so the balance looks less favourable."],
            ["h2", "How large the risks are"],
            ["ul", [
                "Breast cancer: combined products with oestrogen and progestogen slightly raise the risk. The NHS gives about 5 extra cases per 1,000 women after five years of use. Oestrogen alone raises it little or not at all.",
                "Blood clots and stroke: tablets slightly raise both; patches, gels and sprays don't, according to the NHS.",
                "Heart: hormone therapy has little or no effect on the risk of coronary heart disease, the NHS says.",
            ]],
            ["p", "Which product, in what form and for how long depends on age, medical history and your own risks. The European Society of Endocrinology's 2025 guideline covers this in detail, including for women for whom hormones aren't an option."],
            ["h2", "What changed in the US in 2025"],
            ["p", "In November 2025 the US Food and Drug Administration announced it would remove the boxed warnings on cardiovascular disease, breast cancer and dementia from product labels. The warning on womb cancer for oestrogen-only products stays. Critics consider the move too far-reaching. The risk figures above don't change because of it."],
            ["h2", "What this means for you"],
            ["p", "Whether hormone therapy suits you is a medical decision you make together with your doctor and review regularly. If you can't or don't want to take hormones, the evidence-based alternatives are in the article " + L("hitzewallungen-ohne-hormone", "hot flushes without hormones") + "."],
        ],
    },
    "es": {
        "slug": "terapia-hormonal-menopausia",
        "title": "Terapia hormonal en la menopausia: qué se considera probado hoy",
        "meta_title": "Terapia hormonal en la menopausia: beneficios, riesgos, 2026",
        "description": "A quién suele compensarle, cuánto aumenta el riesgo de cáncer de mama y por qué los parches funcionan distinto que las pastillas.",
        "lead": "Pocos temas de salud femenina han dado tantas vueltas. Tras años de incertidumbre, las grandes sociedades médicas coinciden hoy en gran medida, aunque los riesgos no han desaparecido.",
        "body": [
            ["h2", "Qué puede hacer la terapia hormonal"],
            ["p", "Según la declaración de posición de la North American Menopause Society de 2022, la terapia hormonal es el tratamiento más eficaz contra los sofocos y los sudores nocturnos. También ayuda con las molestias vaginales y urinarias y está demostrado que previene la pérdida de hueso y las fracturas."],
            ["h2", "A quién suele compensarle"],
            ["p", "Para mujeres menores de 60 años o en los diez años siguientes a la menopausia, sin contraindicaciones, el balance es favorable cuando los sofocos molestan, según la misma declaración. Empezar más tarde supone un riesgo absoluto mayor de enfermedad cardíaca, ictus, trombosis y demencia, y el balance es menos favorable."],
            ["h2", "Cuánto pesan los riesgos"],
            ["ul", [
                "Cáncer de mama: los preparados combinados de estrógeno y progestágeno aumentan un poco el riesgo. El NHS habla de unos 5 casos más por cada 1.000 mujeres tras cinco años de uso. El estrógeno solo lo aumenta poco o nada.",
                "Trombosis e ictus: las pastillas aumentan un poco ambos; los parches, geles y aerosoles no, según el NHS.",
                "Corazón: la terapia hormonal tiene poco o ningún efecto sobre el riesgo de enfermedad coronaria, dice el NHS.",
            ]],
            ["p", "Qué preparado, en qué forma y durante cuánto tiempo depende de la edad, los antecedentes y los riesgos de cada una. La guía de la Sociedad Europea de Endocrinología de 2025 lo explica con detalle, también para las mujeres que no pueden tomar hormonas."],
            ["h2", "Qué cambió en EE. UU. en 2025"],
            ["p", "En noviembre de 2025, la agencia estadounidense del medicamento (FDA) anunció que retiraría de los prospectos las advertencias destacadas sobre enfermedad cardiovascular, cáncer de mama y demencia. Se mantiene la advertencia sobre cáncer de endometrio para los preparados solo de estrógeno. Hay voces críticas que consideran el paso excesivo. Las cifras de riesgo de arriba no cambian por ello."],
            ["h2", "Qué significa para ti"],
            ["p", "Si la terapia hormonal te conviene es una decisión médica que tomas junto con tu médica o médico y que conviene revisar con regularidad. Si no puedes o no quieres tomar hormonas, las alternativas con respaldo están en el artículo " + L("hitzewallungen-ohne-hormone", "sofocos sin hormonas") + "."],
        ],
    },
}

# ---------------------------------------------------------------------------
# 3 · Hitzewallungen ohne Hormone
# ---------------------------------------------------------------------------
A3 = {
    "slug": "hitzewallungen-ohne-hormone",
    "thema": "lebensphasen",
    "sources": ["nams2023", "nhsMenopauseSelbsthilfe", "emaLynkuet"],
    "de": {
        "title": "Hitzewallungen ohne Hormone: Was belegt ist und was nicht",
        "meta_title": "Hitzewallungen ohne Hormone: Was laut Studien hilft",
        "description": "Verhaltenstherapie, Hypnose, Medikamente: was die Menopause Society empfiehlt. Und warum Sport, Soja und Pflanzenpräparate gegen Hitzewallungen nicht dazugehören.",
        "lead": "Nicht jede Frau kann oder will Hormone nehmen. Die North American Menopause Society hat 2023 durchgesehen, was dann gegen Hitzewallungen hilft. Manches Ergebnis überrascht.",
        "body": [
            ["h2", "Was empfohlen wird"],
            ["p", "Mit guter, einheitlicher Studienlage empfiehlt das Positionspapier von 2023:"],
            ["ul", [
                "kognitive Verhaltenstherapie und klinische Hypnose",
                "einige verschreibungspflichtige Medikamente: bestimmte Antidepressiva (SSRI/SNRI), Gabapentin und Fezolinetant",
            ]],
            ["p", "Mit schwächerer Studienlage nennt es außerdem Oxybutynin, Gewichtsabnahme und eine Nervenblockade am Hals (Stellatum-Blockade). Auch der NHS beschreibt Verhaltenstherapie als Hilfe bei Hitzewallungen, bei gedrückter Stimmung und bei Schlafproblemen."],
            ["h2", "Neue Medikamente"],
            ["p", "Fezolinetant und Elinzanetant setzen an einem Botenstoff im Gehirn an, der die Körpertemperatur mitsteuert. Elinzanetant ist seit November 2025 in der EU zugelassen und steht unter zusätzlicher Überwachung. Bei beiden Wirkstoffen werden die Leberwerte kontrolliert. Ob sie infrage kommen, entscheidet die Ärztin oder der Arzt."],
            ["h2", "Was gegen Hitzewallungen nicht empfohlen wird"],
            ["p", "Für diese Dinge fand das Papier keinen ausreichenden Nutzen gegen Hitzewallungen: Pflanzen- und Nahrungsergänzungsmittel, Soja und Sojaextrakte, Akupunktur, Kühltechniken, das Meiden von Auslösern, Atemübungen, Yoga, Achtsamkeit und Sport."],
            ["p", "Das heißt nicht, dass Bewegung in den Wechseljahren nutzlos wäre. Sie bringt Kraft, Knochen und Herz viel (" + L("knochen-krafttraining-menopause", "mehr dazu") + "). Nur Hitzewallungen verringert sie nach heutiger Studienlage nicht verlässlich. Wer sich mit einem Ventilator am Bett besser fühlt, macht nichts falsch. Belegt ist es eben nicht."],
            ["h2", "Und die Hormontherapie?"],
            ["p", "Sie bleibt nach demselben Papier die wirksamste Behandlung und sollte innerhalb der ersten zehn Jahre nach der letzten Periode mit bedacht werden. Mehr im Artikel " + L("hormontherapie-wechseljahre", "Hormontherapie") + "."],
        ],
    },
    "en": {
        "slug": "hot-flushes-without-hormones",
        "title": "Hot flushes without hormones: what's backed by evidence and what isn't",
        "meta_title": "Hot flushes without hormones: what studies show helps",
        "description": "Behavioural therapy, hypnosis, medication: what the Menopause Society recommends. And why exercise, soy and herbal products aren't on the list for hot flushes.",
        "lead": "Not every woman can or wants to take hormones. In 2023 the North American Menopause Society reviewed what helps with hot flushes instead. Some of the results are surprising.",
        "body": [
            ["h2", "What is recommended"],
            ["p", "With good, consistent evidence, the 2023 position statement recommends:"],
            ["ul", [
                "cognitive behavioural therapy and clinical hypnosis",
                "some prescription medicines: certain antidepressants (SSRIs/SNRIs), gabapentin and fezolinetant",
            ]],
            ["p", "With weaker evidence, it also lists oxybutynin, weight loss and a nerve block in the neck (stellate ganglion block). The NHS also describes behavioural therapy as helpful for hot flushes, low mood and sleep problems."],
            ["h2", "New medicines"],
            ["p", "Fezolinetant and elinzanetant act on a messenger in the brain that helps control body temperature. Elinzanetant has been approved in the EU since November 2025 and is under additional monitoring. Liver values are checked with both. Whether they're an option is for your doctor to decide."],
            ["h2", "What isn't recommended for hot flushes"],
            ["p", "For these, the statement found no sufficient benefit against hot flushes: herbal products and supplements, soy and soy extracts, acupuncture, cooling techniques, avoiding triggers, breathing exercises, yoga, mindfulness and exercise."],
            ["p", "That doesn't mean exercise is pointless around menopause. It does a lot for strength, bones and heart (" + L("knochen-krafttraining-menopause", "more on this") + "). It just doesn't reliably reduce hot flushes according to current evidence. If a fan by the bed makes you feel better, you're not doing anything wrong. It just isn't proven."],
            ["h2", "And hormone therapy?"],
            ["p", "According to the same statement, it remains the most effective treatment and should be considered within the first ten years after the last period. More in the article on " + L("hormontherapie-wechseljahre", "hormone therapy") + "."],
        ],
    },
    "es": {
        "slug": "sofocos-sin-hormonas",
        "title": "Sofocos sin hormonas: qué tiene respaldo y qué no",
        "meta_title": "Sofocos sin hormonas: qué ayuda según los estudios",
        "description": "Terapia conductual, hipnosis, medicamentos: lo que recomienda la Menopause Society. Y por qué el ejercicio, la soja y los productos de plantas no están en la lista contra los sofocos.",
        "lead": "No todas las mujeres pueden o quieren tomar hormonas. En 2023, la North American Menopause Society revisó qué ayuda entonces contra los sofocos. Algunos resultados sorprenden.",
        "body": [
            ["h2", "Qué se recomienda"],
            ["p", "Con pruebas buenas y coherentes, la declaración de posición de 2023 recomienda:"],
            ["ul", [
                "terapia cognitivo-conductual e hipnosis clínica",
                "algunos medicamentos con receta: ciertos antidepresivos (ISRS/IRSN), gabapentina y fezolinetant",
            ]],
            ["p", "Con pruebas más débiles menciona además la oxibutinina, la pérdida de peso y un bloqueo nervioso en el cuello (bloqueo del ganglio estrellado). El NHS también describe la terapia conductual como una ayuda para los sofocos, el ánimo bajo y los problemas de sueño."],
            ["h2", "Medicamentos nuevos"],
            ["p", "El fezolinetant y el elinzanetant actúan sobre un mensajero del cerebro que ayuda a regular la temperatura corporal. El elinzanetant está autorizado en la UE desde noviembre de 2025 y está sujeto a seguimiento adicional. Con ambos se controlan los valores hepáticos. Si son una opción, lo decide tu médica o médico."],
            ["h2", "Qué no se recomienda contra los sofocos"],
            ["p", "Para estas opciones, la declaración no encontró un beneficio suficiente contra los sofocos: productos de plantas y complementos alimenticios, soja y extractos de soja, acupuntura, técnicas de enfriamiento, evitar desencadenantes, ejercicios de respiración, yoga, mindfulness y ejercicio."],
            ["p", "Eso no significa que moverse en la menopausia no sirva. Aporta mucho a la fuerza, los huesos y el corazón (" + L("knochen-krafttraining-menopause", "más sobre esto") + "). Simplemente no reduce los sofocos de forma fiable según las pruebas actuales. Si un ventilador junto a la cama te ayuda, no haces nada mal. Solo que no está probado."],
            ["h2", "¿Y la terapia hormonal?"],
            ["p", "Según la misma declaración, sigue siendo el tratamiento más eficaz y conviene tenerla en cuenta en los diez primeros años tras la última regla. Más en el artículo sobre la " + L("hormontherapie-wechseljahre", "terapia hormonal") + "."],
        ],
    },
}

# ---------------------------------------------------------------------------
# 4 · Scheidentrockenheit (urogenitales Menopausensyndrom)
# ---------------------------------------------------------------------------
A4 = {
    "slug": "scheidentrockenheit-wechseljahre",
    "thema": "lebensphasen",
    "sources": ["mili2021", "danan2024", "nhsVaginalDryness", "nams2022"],
    "de": {
        "title": "Scheidentrockenheit nach der Menopause: häufig, selten besprochen",
        "meta_title": "Scheidentrockenheit Wechseljahre: Ursachen und Behandlung",
        "description": "Trockenheit, Brennen, Schmerzen beim Sex, häufigere Blasenentzündungen: Warum das nach der Menopause oft bleibt und was laut Studien hilft.",
        "lead": "Hitzewallungen kennt jede, über Scheidentrockenheit spricht kaum jemand. Dabei geht sie anders als die Hitzewallungen meist nicht von selbst vorbei.",
        "body": [
            ["h2", "Was dahintersteckt"],
            ["p", "Sinkt nach der Menopause das Östrogen, werden Scheide, Schamlippen und Harnröhre dünner und trockener. Fachleute sprechen vom urogenitalen Menopausensyndrom. Dazu gehören Trockenheit, Brennen, Juckreiz, Schmerzen beim Sex, häufiger Harndrang und wiederkehrende Harnwegsinfekte."],
            ["h2", "Wie häufig es ist"],
            ["p", "In einer Übersichtsarbeit von 2021 über 27 Studien hatten je nach Studie 13 bis 87 Prozent der Frauen nach der Menopause solche Beschwerden. Die Autorinnen fanden auch, dass viele Frauen die Ursache nicht kennen, es beim Arzttermin selten zur Sprache kommt und die meisten mit ihrer bisherigen Behandlung unzufrieden sind."],
            ["h2", "Was helfen kann"],
            ["ul", [
                "Gleitmittel auf Wasserbasis beim Sex und Feuchtigkeitscremes für die Scheide, die regelmäßig angewendet werden (NHS).",
                "Parfümfreie Waschlotionen statt Duftprodukten und Scheidenspülungen (NHS).",
                "Östrogen direkt in der Scheide, als Creme, Zäpfchen oder Ring, in niedriger Dosis. Eine Übersichtsarbeit von 2024 über 46 Studien fand, dass es Trockenheit und Schmerzen beim Sex verbessern kann. Ähnliches gilt für vaginales DHEA und Ospemifen. Die Studien liefen meist nur zwölf Wochen, Langzeitdaten fehlen.",
            ]],
            ["p", "Nach dem Positionspapier der North American Menopause Society von 2022 kommt niedrig dosiertes Östrogen in der Scheide infrage, wenn frei verkäufliche Mittel nicht reichen. Das ist eine ärztliche Entscheidung, besonders nach einer Brustkrebserkrankung."],
            ["h2", "Wann du ärztlich nachfragen solltest"],
            ["ul", [
                "Die Trockenheit hält ein paar Wochen an, und Selbsthilfe hilft nicht.",
                "Sie schränkt deinen Alltag oder dein Sexleben ein.",
                "Du hast ungewöhnlichen Ausfluss oder blutest nach dem Sex oder nach der Menopause.",
            ]],
            ["p", "Schmerzen beim Sex haben viele Ursachen. Mehr dazu im Artikel " + L("schmerzen-beim-sex", "Schmerzen beim Sex") + "."],
        ],
    },
    "en": {
        "slug": "vaginal-dryness-menopause",
        "title": "Vaginal dryness after menopause: common, rarely discussed",
        "meta_title": "Vaginal dryness after menopause: causes and treatment",
        "description": "Dryness, burning, pain during sex, more frequent cystitis: why this often persists after menopause and what studies show helps.",
        "lead": "Everyone knows about hot flushes; hardly anyone talks about vaginal dryness. Yet unlike hot flushes, it usually doesn't go away on its own.",
        "body": [
            ["h2", "What's behind it"],
            ["p", "When oestrogen falls after menopause, the vagina, labia and urethra become thinner and drier. Experts call this the genitourinary syndrome of menopause. It includes dryness, burning, itching, pain during sex, needing to pee often and recurrent urinary tract infections."],
            ["h2", "How common it is"],
            ["p", "In a 2021 review of 27 studies, 13 to 87 percent of postmenopausal women had such symptoms, depending on the study. The authors also found that many women don't know the cause, it rarely comes up at medical appointments and most are dissatisfied with the treatment they have used."],
            ["h2", "What can help"],
            ["ul", [
                "Water-based lubricants during sex and vaginal moisturisers used regularly (NHS).",
                "Unperfumed washes instead of scented products and douches (NHS).",
                "Low-dose oestrogen applied directly in the vagina, as a cream, pessary or ring. A 2024 review of 46 studies found it may improve dryness and pain during sex. The same applies to vaginal DHEA and ospemifene. Most studies lasted only twelve weeks; long-term data are lacking.",
            ]],
            ["p", "According to the North American Menopause Society's 2022 position statement, low-dose vaginal oestrogen is an option when over-the-counter products aren't enough. That's a medical decision, especially after breast cancer."],
            ["h2", "When to see a doctor"],
            ["ul", [
                "The dryness lasts a few weeks and self-help isn't working.",
                "It affects your daily life or your sex life.",
                "You have unusual discharge or bleed after sex or after menopause.",
            ]],
            ["p", "Pain during sex has many causes. More in the article " + L("schmerzen-beim-sex", "pain during sex") + "."],
        ],
    },
    "es": {
        "slug": "sequedad-vaginal-menopausia",
        "title": "Sequedad vaginal tras la menopausia: frecuente y poco hablada",
        "meta_title": "Sequedad vaginal en la menopausia: causas y tratamiento",
        "description": "Sequedad, escozor, dolor en las relaciones sexuales, más cistitis: por qué suele quedarse tras la menopausia y qué ayuda según los estudios.",
        "lead": "Todo el mundo conoce los sofocos; casi nadie habla de la sequedad vaginal. Y, a diferencia de los sofocos, no suele desaparecer sola.",
        "body": [
            ["h2", "Qué hay detrás"],
            ["p", "Cuando bajan los estrógenos tras la menopausia, la vagina, los labios y la uretra se vuelven más finos y secos. Los especialistas lo llaman síndrome genitourinario de la menopausia. Incluye sequedad, escozor, picor, dolor en las relaciones sexuales, ganas frecuentes de orinar e infecciones de orina repetidas."],
            ["h2", "Qué frecuente es"],
            ["p", "En una revisión de 2021 de 27 estudios, entre el 13 % y el 87 % de las mujeres posmenopáusicas tenía estas molestias, según el estudio. Las autoras vieron también que muchas mujeres no conocen la causa, que el tema rara vez sale en la consulta y que la mayoría no está contenta con el tratamiento que ha usado."],
            ["h2", "Qué puede ayudar"],
            ["ul", [
                "Lubricantes de base acuosa en las relaciones sexuales e hidratantes vaginales de uso regular (NHS).",
                "Geles íntimos sin perfume en lugar de productos perfumados y duchas vaginales (NHS).",
                "Estrógeno en dosis baja aplicado directamente en la vagina, como crema, óvulo o anillo. Una revisión de 2024 de 46 estudios vio que puede mejorar la sequedad y el dolor en las relaciones. Algo parecido ocurre con la DHEA vaginal y el ospemifeno. La mayoría de los estudios duró solo doce semanas; faltan datos a largo plazo.",
            ]],
            ["p", "Según la declaración de posición de la North American Menopause Society de 2022, el estrógeno vaginal en dosis baja es una opción cuando los productos sin receta no bastan. Es una decisión médica, sobre todo después de un cáncer de mama."],
            ["h2", "Cuándo consultar"],
            ["ul", [
                "La sequedad dura unas semanas y lo que haces por tu cuenta no ayuda.",
                "Te limita en el día a día o en tu vida sexual.",
                "Tienes un flujo raro o sangras después de las relaciones o tras la menopausia.",
            ]],
            ["p", "El dolor en las relaciones sexuales tiene muchas causas. Más en el artículo " + L("schmerzen-beim-sex", "dolor en las relaciones sexuales") + "."],
        ],
    },
}

# ---------------------------------------------------------------------------
# 5 · Frühe Menopause und POI
# ---------------------------------------------------------------------------
A5 = {
    "slug": "fruehe-menopause-poi",
    "thema": "lebensphasen",
    "sources": ["panay2024", "nhsEarlyMenopause", "lumsden2025"],
    "de": {
        "title": "Frühe Menopause: Wenn die Periode vor 40 oder 45 aufhört",
        "meta_title": "Frühe Menopause und vorzeitige Ovarialinsuffizienz (POI)",
        "description": "Vorzeitige Ovarialinsuffizienz ist häufiger als gedacht. Woran man sie erkennt, warum fehlende Hormone ersetzt werden sollten und was das für Kinderwunsch bedeutet.",
        "lead": "Die meisten Frauen kommen zwischen 45 und 55 in die Menopause. Bei manchen hört die Periode viel früher auf, und das ist mehr als nur eine Frage des Zeitpunkts.",
        "body": [
            ["h2", "Früh und vorzeitig"],
            ["p", "Der NHS spricht von früher Menopause, wenn die regelmäßige Periode vor 45 aufhört, und von vorzeitiger Menopause vor 40. Fachlich heißt Letzteres vorzeitige Ovarialinsuffizienz, kurz POI: Die Eierstöcke arbeiten nicht mehr wie in diesem Alter üblich."],
            ["h2", "Häufiger als gedacht"],
            ["p", "Die internationale Leitlinie von 2024 (ESHRE, ASRM, IMS) geht nach neuen Daten davon aus, dass etwa 3,5 Prozent der Frauen betroffen sind, mehr als früher angenommen. Ursachen können Veranlagung, Erkrankungen oder Behandlungen wie Chemo- und Strahlentherapie sein. Oft bleibt die Ursache unklar."],
            ["h2", "Woran man es merkt"],
            ["p", "Die Periode wird unregelmäßig oder bleibt aus, dazu können Hitzewallungen, Schlafprobleme oder Scheidentrockenheit kommen. Für die Diagnose reicht nach der Leitlinie von 2024 ein erhöhter FSH-Wert über 25 IE/l zusammen mit den Zyklusveränderungen. Bei Unsicherheit wird nachgemessen oder das Anti-Müller-Hormon bestimmt."],
            ["h2", "Warum Hormone hier ersetzt werden"],
            ["p", "Fehlen die Hormone so früh, steigt das Risiko für Osteoporose und Herz-Kreislauf-Erkrankungen. Deshalb rät der NHS, sie zu ersetzen, mit einer Hormontherapie oder der kombinierten Pille. Das ist etwas anderes als eine Hormontherapie mit 55: Hier wird ersetzt, was der Körper in diesem Alter sonst noch bilden würde. Für Frauen, die keine Hormone nehmen dürfen, etwa nach bestimmten Brustkrebsarten, gibt es andere Wege."],
            ["h2", "Kinderwunsch und Unterstützung"],
            ["p", "Schwanger zu werden ist schwerer, aber nicht immer unmöglich. Der NHS nennt künstliche Befruchtung mit eigenen eingefrorenen oder gespendeten Eizellen als Möglichkeiten. Die Diagnose trifft viele Frauen hart; Gesprächsangebote und Selbsthilfegruppen gehören deshalb ausdrücklich zur Behandlung."],
            ["warn", "Bist du unter 45 und deine Periode bleibt aus oder du hast Wechseljahresbeschwerden, sprich mit deiner Frauenärztin oder deinem Frauenarzt. Früh erkannt lassen sich Knochen und Herz besser schützen."],
        ],
    },
    "en": {
        "slug": "early-menopause-poi",
        "title": "Early menopause: when periods stop before 40 or 45",
        "meta_title": "Early menopause and premature ovarian insufficiency (POI)",
        "description": "Premature ovarian insufficiency is more common than thought. How it's recognised, why missing hormones should be replaced and what it means for having children.",
        "lead": "Most women reach menopause between 45 and 55. For some, periods stop much earlier, and that's about more than just timing.",
        "body": [
            ["h2", "Early and premature"],
            ["p", "The NHS calls it early menopause when regular periods stop before 45, and premature menopause before 40. The medical term for the latter is premature ovarian insufficiency, or POI: the ovaries no longer work as usual for that age."],
            ["h2", "More common than thought"],
            ["p", "Based on new data, the 2024 international guideline (ESHRE, ASRM, IMS) estimates that about 3.5 percent of women are affected, more than previously assumed. Causes can include genetics, illness or treatments such as chemotherapy and radiotherapy. Often the cause remains unclear."],
            ["h2", "How you might notice it"],
            ["p", "Periods become irregular or stop, sometimes with hot flushes, sleep problems or vaginal dryness. According to the 2024 guideline, a single raised FSH level above 25 IU/L together with the cycle changes is enough for the diagnosis. If in doubt, it's measured again or anti-Müllerian hormone is tested."],
            ["h2", "Why hormones are replaced here"],
            ["p", "When hormones are missing this early, the risk of osteoporosis and cardiovascular disease rises. That's why the NHS advises replacing them, with hormone therapy or the combined pill. This is different from hormone therapy at 55: it replaces what the body would otherwise still be making at this age. For women who can't take hormones, such as after certain breast cancers, there are other options."],
            ["h2", "Having children and support"],
            ["p", "Getting pregnant is harder, but not always impossible. The NHS mentions IVF with your own frozen eggs or donor eggs as options. The diagnosis hits many women hard, so counselling and support groups are explicitly part of care."],
            ["warn", "If you're under 45 and your periods stop or you have menopause symptoms, talk to your gynaecologist or GP. Recognised early, bones and heart can be better protected."],
        ],
    },
    "es": {
        "slug": "menopausia-precoz-ipo",
        "title": "Menopausia precoz: cuando la regla se retira antes de los 40 o 45",
        "meta_title": "Menopausia precoz e insuficiencia ovárica prematura (IOP)",
        "description": "La insuficiencia ovárica prematura es más frecuente de lo que se creía. Cómo se reconoce, por qué conviene reponer las hormonas y qué supone para tener hijos.",
        "lead": "La mayoría de las mujeres llega a la menopausia entre los 45 y los 55 años. En algunas, la regla se retira mucho antes, y no es solo una cuestión de calendario.",
        "body": [
            ["h2", "Temprana y prematura"],
            ["p", "El NHS habla de menopausia temprana cuando la regla regular se retira antes de los 45 años, y de menopausia prematura antes de los 40. El término médico para esta última es insuficiencia ovárica prematura (IOP): los ovarios ya no funcionan como es habitual a esa edad."],
            ["h2", "Más frecuente de lo que se creía"],
            ["p", "Con datos nuevos, la guía internacional de 2024 (ESHRE, ASRM, IMS) estima que afecta a alrededor del 3,5 % de las mujeres, más de lo que se pensaba. Las causas pueden ser genéticas, enfermedades o tratamientos como la quimioterapia y la radioterapia. A menudo la causa no se aclara."],
            ["h2", "Cómo se nota"],
            ["p", "La regla se vuelve irregular o desaparece, a veces con sofocos, problemas de sueño o sequedad vaginal. Según la guía de 2024, para el diagnóstico basta un valor elevado de FSH por encima de 25 UI/l junto con los cambios del ciclo. Si hay dudas, se repite la medición o se determina la hormona antimülleriana."],
            ["h2", "Por qué aquí se reponen las hormonas"],
            ["p", "Cuando las hormonas faltan tan pronto, aumenta el riesgo de osteoporosis y de enfermedad cardiovascular. Por eso el NHS aconseja reponerlas, con terapia hormonal o con la píldora combinada. No es lo mismo que una terapia hormonal a los 55: aquí se repone lo que el cuerpo todavía produciría a esa edad. Para las mujeres que no pueden tomar hormonas, por ejemplo tras ciertos cánceres de mama, hay otras opciones."],
            ["h2", "Deseo de tener hijos y apoyo"],
            ["p", "Quedarse embarazada es más difícil, pero no siempre imposible. El NHS menciona la fecundación in vitro con óvulos propios congelados o donados. El diagnóstico golpea fuerte a muchas mujeres, por eso el apoyo psicológico y los grupos de ayuda forman parte expresa de la atención."],
            ["warn", "Si tienes menos de 45 años y la regla se te retira o tienes síntomas de la menopausia, habla con tu ginecóloga o ginecólogo. Detectado a tiempo, se pueden proteger mejor los huesos y el corazón."],
        ],
    },
}

# ---------------------------------------------------------------------------
# 6 · Knochen und Krafttraining
# ---------------------------------------------------------------------------
A6 = {
    "slug": "knochen-krafttraining-menopause",
    "thema": "lebensphasen",
    "sources": ["nhsOsteoporose", "nams2021", "greendale2023", "hejazi2025", "isenmann2026", "nhsMenopauseSelbsthilfe"],
    "de": {
        "title": "Knochen und Krafttraining nach der Menopause",
        "meta_title": "Osteoporose nach der Menopause: was Training bewirkt",
        "description": "Warum Frauen in den ersten Jahren nach der Menopause schnell Knochen verlieren, was Bewegung dagegen ausrichtet und warum Krafttraining mit 60 genauso wirkt wie mit 30.",
        "lead": "In den ersten Jahren nach der Menopause verlieren Frauen besonders schnell Knochenmasse. Bewegung hält dagegen, nicht spektakulär, aber messbar. Und Muskeln wachsen in jedem Alter.",
        "body": [
            ["h2", "Warum die Knochen gerade jetzt dünner werden"],
            ["p", "Nach dem NHS verlieren Frauen in den ersten Jahren nach der Menopause rasch an Knochendichte. Das Risiko ist höher, wenn die Menopause vor 45 beginnt oder die Eierstöcke entfernt wurden. Nach dem Positionspapier der North American Menopause Society von 2021 ist dieser Knochenabbau durch Östrogenmangel der Hauptgrund für Osteoporose bei Frauen. Dazu kommen Alter, Veranlagung, Rauchen, Untergewicht und manche Medikamente."],
            ["h2", "Was Bewegung ausrichtet"],
            ["p", "In der großen US-Langzeitstudie SWAN verloren Frauen, die sich in den Jahren um die Menopause mehr bewegten, langsamer Knochendichte am Schenkelhals (Greendale 2023). Meist war das Spazierengehen. Schon kleine Steigerungen bei Dauer, Häufigkeit oder Tempo schienen etwas auszumachen."],
            ["p", "Eine Meta-Analyse von 2025 über Frauen nach der Menopause fand, dass Training die Knochendichte messbar verbessert, aber nur in kleinem Umfang. Am besten schnitt die Verbindung aus Kraft- und Ausdauertraining ab."],
            ["h2", "Muskeln wachsen in jedem Alter"],
            ["p", "Eine Meta-Analyse von 2026 über 126 Studien mit mehr als 4.000 Frauen, zwei Drittel davon nach der Menopause, fand: Krafttraining steigerte die Kraft vor und nach der Menopause gleich stark. Auch beim Zuwachs an Muskeln und beim Abbau von Fett gab es keinen Unterschied. Die Autorinnen und Autoren folgern, dass allgemeine Trainingsempfehlungen auch hier gelten."],
            ["p", "Der NHS empfiehlt in den Wechseljahren regelmäßige Bewegung, bei der Beine und Füße das Körpergewicht tragen, etwa Gehen, Laufen und Tanzen, dazu Übungen mit Gewichten."],
            ["h2", "Was sonst zählt"],
            ["ul", [
                "Ernährung mit genug Eiweiß, Calcium und Vitamin D, nicht rauchen, wenig Alkohol: Das nennt das Positionspapier von 2021 als Grundlage für alle Frauen nach der Menopause.",
                "Bei erhöhtem Risiko kann eine Knochendichtemessung (DXA) sinnvoll sein. Der NHS beschreibt sie als schnell und schmerzfrei.",
                "Ob Medikamente nötig sind, ist eine ärztliche Entscheidung. Eine Hormontherapie schützt ebenfalls vor Knochenabbau (" + L("hormontherapie-wechseljahre", "mehr dazu") + ").",
            ]],
            ["p", "Wer seine Periode früh verloren hat, sollte das besonders ernst nehmen, siehe " + L("fruehe-menopause-poi", "Frühe Menopause") + "."],
        ],
    },
    "en": {
        "slug": "bones-strength-training-menopause",
        "title": "Bones and strength training after menopause",
        "meta_title": "Osteoporosis after menopause: what exercise achieves",
        "description": "Why women lose bone quickly in the first years after menopause, what exercise does about it and why strength training works at 60 just as well as at 30.",
        "lead": "In the first years after menopause, women lose bone mass particularly fast. Exercise counters this, not dramatically, but measurably. And muscles grow at any age.",
        "body": [
            ["h2", "Why bones thin right now"],
            ["p", "According to the NHS, women lose bone density quickly in the first few years after menopause. The risk is higher if menopause starts before 45 or the ovaries have been removed. The North American Menopause Society's 2021 position statement names this oestrogen-related bone loss as the main cause of osteoporosis in women. Age, genetics, smoking, low body weight and some medicines add to it."],
            ["h2", "What exercise achieves"],
            ["p", "In SWAN, a large US long-term study, women who became more active in the years around menopause lost bone density at the hip more slowly (Greendale 2023). The most common activity was walking. Even small increases in duration, frequency or pace seemed to make a difference."],
            ["p", "A 2025 meta-analysis of postmenopausal women found that training improves bone density measurably, but only slightly. Combined strength and aerobic training did best."],
            ["h2", "Muscles grow at any age"],
            ["p", "A 2026 meta-analysis of 126 studies with more than 4,000 women, two thirds of them postmenopausal, found that strength training increased strength equally before and after menopause. There was also no difference in muscle gain or fat loss. The authors conclude that general training guidelines apply here too."],
            ["p", "For menopause, the NHS recommends regular exercise in which your legs and feet carry your body weight, such as walking, running and dancing, plus exercises with weights."],
            ["h2", "What else matters"],
            ["ul", [
                "A diet with enough protein, calcium and vitamin D, not smoking and little alcohol: the 2021 statement names these as the basis for all postmenopausal women.",
                "If your risk is raised, a bone density scan (DEXA) can make sense. The NHS describes it as quick and painless.",
                "Whether medication is needed is a medical decision. Hormone therapy also protects against bone loss (" + L("hormontherapie-wechseljahre", "more on this") + ").",
            ]],
            ["p", "If your periods stopped early, take this especially seriously, see " + L("fruehe-menopause-poi", "early menopause") + "."],
        ],
    },
    "es": {
        "slug": "huesos-fuerza-menopausia",
        "title": "Huesos y entrenamiento de fuerza tras la menopausia",
        "meta_title": "Osteoporosis tras la menopausia: qué consigue el ejercicio",
        "description": "Por qué las mujeres pierden hueso rápido en los primeros años tras la menopausia, qué consigue el ejercicio y por qué el entrenamiento de fuerza funciona igual a los 60 que a los 30.",
        "lead": "En los primeros años tras la menopausia, las mujeres pierden masa ósea especialmente rápido. El ejercicio lo frena, no de forma espectacular, pero medible. Y el músculo crece a cualquier edad.",
        "body": [
            ["h2", "Por qué los huesos se adelgazan justo ahora"],
            ["p", "Según el NHS, las mujeres pierden densidad ósea rápidamente en los primeros años tras la menopausia. El riesgo es mayor si la menopausia llega antes de los 45 o si se han extirpado los ovarios. La declaración de posición de la North American Menopause Society de 2021 señala esta pérdida de hueso por falta de estrógenos como la causa principal de la osteoporosis en las mujeres. Se suman la edad, la genética, el tabaco, el bajo peso y algunos medicamentos."],
            ["h2", "Qué consigue el ejercicio"],
            ["p", "En SWAN, un gran estudio estadounidense de largo plazo, las mujeres que se movieron más en los años en torno a la menopausia perdieron densidad ósea en la cadera más despacio (Greendale 2023). Lo más habitual era caminar. Incluso pequeños aumentos en duración, frecuencia o ritmo parecían notarse."],
            ["p", "Un metaanálisis de 2025 en mujeres posmenopáusicas vio que el entrenamiento mejora la densidad ósea de forma medible, pero poco. Lo mejor fue combinar fuerza y ejercicio aeróbico."],
            ["h2", "El músculo crece a cualquier edad"],
            ["p", "Un metaanálisis de 2026 de 126 estudios con más de 4.000 mujeres, dos tercios de ellas posmenopáusicas, vio que el entrenamiento de fuerza aumentó la fuerza igual antes que después de la menopausia. Tampoco hubo diferencias en la ganancia de músculo ni en la pérdida de grasa. Los autores concluyen que las recomendaciones generales de entrenamiento también valen aquí."],
            ["p", "Para la menopausia, el NHS recomienda moverse con regularidad de forma que piernas y pies carguen con el peso del cuerpo, como caminar, correr y bailar, además de ejercicios con pesas."],
            ["h2", "Qué más cuenta"],
            ["ul", [
                "Una alimentación con suficiente proteína, calcio y vitamina D, no fumar y poco alcohol: la declaración de 2021 lo señala como base para todas las mujeres posmenopáusicas.",
                "Si el riesgo es alto, puede tener sentido una densitometría ósea (DXA). El NHS la describe como rápida e indolora.",
                "Si hacen falta medicamentos es una decisión médica. La terapia hormonal también protege frente a la pérdida de hueso (" + L("hormontherapie-wechseljahre", "más sobre esto") + ").",
            ]],
            ["p", "Si la regla se te retiró pronto, tómatelo especialmente en serio; ver " + L("fruehe-menopause-poi", "menopausia precoz") + "."],
        ],
    },
}

ARTIKEL = [A1, A2, A3, A4, A5, A6]

# Hinweis im bestehenden Perimenopause-Artikel auf die neuen Texte.
PERI_ZUSATZ = {
    "de": ["p", "Wie es nach der letzten Periode weitergeht, steht im Artikel " + L("nach-der-menopause", "Menopause und Postmenopause") + "; über Behandlungen mit und ohne Hormone die Artikel " + L("hormontherapie-wechseljahre", "Hormontherapie") + " und " + L("hitzewallungen-ohne-hormone", "Hitzewallungen ohne Hormone") + "."],
    "en": ["p", "What happens after the last period is covered in the article " + L("nach-der-menopause", "menopause and postmenopause") + "; for treatment with and without hormones, see " + L("hormontherapie-wechseljahre", "hormone therapy") + " and " + L("hitzewallungen-ohne-hormone", "hot flushes without hormones") + "."],
    "es": ["p", "Qué pasa después de la última regla lo cuenta el artículo " + L("nach-der-menopause", "menopausia y posmenopausia") + "; sobre tratamientos con y sin hormonas, " + L("hormontherapie-wechseljahre", "terapia hormonal") + " y " + L("hitzewallungen-ohne-hormone", "sofocos sin hormonas") + "."],
}


def main():
    data = json.loads(DATEI.read_text(encoding="utf-8"))
    for sid, q in QUELLEN.items():
        if sid in data["sources"] and data["sources"][sid] != q:
            raise SystemExit(f"Quelle {sid} gibt es schon mit anderem Inhalt")
        data["sources"][sid] = q
    vorhanden = {a["slug"] for a in data["articles"]}
    for a in ARTIKEL:
        if a["slug"] in vorhanden:
            continue
        de = a["de"]
        eintrag = {"slug": a["slug"], "thema": a["thema"], "title": de["title"], "meta_title": de["meta_title"],
                   "description": de["description"], "lead": de["lead"], "sources": a["sources"], "body": de["body"],
                   "updated": STAND["de"], "i18n": {}}
        for lang in ("en", "es"):
            f = a[lang]
            eintrag["i18n"][lang] = {"slug": f["slug"], "title": f["title"], "meta_title": f["meta_title"],
                                     "description": f["description"], "lead": f["lead"], "body": f["body"],
                                     "updated": STAND[lang]}
        data["articles"].append(eintrag)

    peri = next(a for a in data["articles"] if a["slug"] == "perimenopause-anzeichen")
    if "nach-der-menopause" not in json.dumps(peri["body"]):
        peri["body"].append(PERI_ZUSATZ["de"])
        for lang in ("en", "es"):
            peri["i18n"][lang]["body"].append(PERI_ZUSATZ[lang])
        peri["updated"] = STAND["de"]
        for lang in ("en", "es"):
            peri["i18n"][lang]["updated"] = STAND[lang]

    DATEI.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{len(ARTIKEL)} Artikel, {len(QUELLEN)} Quellen eingetragen.")


if __name__ == "__main__":
    main()
