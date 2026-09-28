#!/usr/bin/env python3
"""Einmalig: die ersten 8 Artikel des Wissensbereichs (28.09.2026) in
src/content/wissen.json eintragen. Danach werden sie dort gepflegt.

Jede Aussage ist gegen die Zusammenfassung der Quelle bzw. den Seitentext
geprüft (NCBI E-utilities, WHO-, NHS-, DGE-, Herzstiftung- und
Telefonseelsorge-Seiten im Wortlaut). Grundsatz: beschreiben, belegen, keine
eigene Dosierung, keine Heilversprechen.
"""
import json, pathlib

HERE = pathlib.Path(__file__).resolve().parent
DATEI = HERE.parent / "src" / "content" / "wissen.json"
STAND = ["2026-09-28", "September 2026"]

QUELLEN = {
    "whoEndometriose": ["World Health Organization (2025)", "Endometriosis – Fact sheet", "WHO, 15. Oktober 2025",
                        "https://www.who.int/news-room/fact-sheets/detail/endometriosis"],
    "burghaus2026": ["Burghaus, S., Schäfer, S. D., Bär, K. J. et al. (2026)",
                     "Diagnosis and Therapy of Endometriosis. Guideline of the DGGG, OEGGG and SGGG (S2k-Level, AWMF Registry No. 015/045, April 2025)",
                     "Geburtshilfe und Frauenheilkunde 86(2), 133&ndash;188", "https://pubmed.ncbi.nlm.nih.gov/41684533/"],
    "decorte2025": ["De Corte, P., Klinghardt, M., von Stockum, S. et al. (2025)",
                    "Time to Diagnose Endometriosis: Current Status, Challenges and Regional Characteristics – A Systematic Literature Review",
                    "BJOG 132(2), 118&ndash;130", "https://pubmed.ncbi.nlm.nih.gov/39373298/"],
    "nhsHeavyPeriods": ["NHS (überarbeitet 2024)", "Heavy periods", "NHS, 19. September 2024",
                        "https://www.nhs.uk/conditions/heavy-periods/"],
    "munro2023": ["Munro, M. G., Mast, A. E., Powers, J. M. et al. (2023)",
                  "The relationship between heavy menstrual bleeding, iron deficiency, and iron deficiency anemia",
                  "American Journal of Obstetrics &amp; Gynecology 229(1), 1&ndash;9", "https://pubmed.ncbi.nlm.nih.gov/36706856/"],
    "comishen2025": ["Comishen, K. J., Bhatt, M., Yeung, K. et al. (2025)",
                     "Etiology and diagnosis of heavy menstrual bleeding among adolescent and adult patients: a systematic review and meta-analysis of the literature",
                     "Journal of Thrombosis and Haemostasis 23(3), 863&ndash;876", "https://pubmed.ncbi.nlm.nih.gov/39617186/"],
    "reilly2024": ["Reilly, T. J., Patel, S., Unachukwu, I. C. et al. (2024)",
                   "The prevalence of premenstrual dysphoric disorder: Systematic review and meta-analysis",
                   "Journal of Affective Disorders 349, 534&ndash;540", "https://pubmed.ncbi.nlm.nih.gov/38199397/"],
    "jespersen2024": ["Jespersen, C., Lauritsen, M. P., Frokjaer, V. G. et al. (2024)",
                      "Selective serotonin reuptake inhibitors for premenstrual syndrome and premenstrual dysphoric disorder",
                      "Cochrane Database of Systematic Reviews 8, CD001396", "https://pubmed.ncbi.nlm.nih.gov/39140320/"],
    "zhitnik2026": ["Zhitnik, E., Britt, T., Bertone-Johnson, E. et al. (2026)",
                    "Prevalence, Risk Factors, and Treatments for Suicidality in People Living with Premenstrual Dysphoric Disorder (PMDD): A Systematic Review",
                    "Administration and Policy in Mental Health 53(4), 402&ndash;419", "https://pubmed.ncbi.nlm.nih.gov/42045645/"],
    "telefonseelsorge": ["TelefonSeelsorge Deutschland", "Sorgen kann man teilen", "telefonseelsorge.de",
                         "https://www.telefonseelsorge.de/"],
    "nhsMenopause": ["NHS", "Menopause", "NHS", "https://www.nhs.uk/conditions/menopause/"],
    "nhsMenopauseSymptome": ["NHS (überarbeitet 2026)", "Symptoms of menopause and perimenopause", "NHS, 19. Mai 2026",
                             "https://www.nhs.uk/conditions/menopause/symptoms/"],
    "lumsden2025": ["Lumsden, M. A., Dekkers, O. M., Faubion, S. S. et al. (2025)",
                    "European Society of Endocrinology clinical practice guideline for evaluation and management of menopause and the perimenopause",
                    "European Journal of Endocrinology 193(4), G49&ndash;G81", "https://pubmed.ncbi.nlm.nih.gov/41082911/"],
    "hickey2024": ["Hickey, M. et al. (2024)", "An empowerment model for managing menopause", "The Lancet (Serie Menopause)",
                   "https://pubmed.ncbi.nlm.nih.gov/38458214/"],
    "dominguez2026": ["Domínguez-Pérez, N., Sevilla-Arrabal, I., Navarro-Brazález, B. et al. (2026)",
                      "Urinary Incontinence in Women Athletes: Umbrella Review and Meta-analysis of Sport-Related Factors",
                      "Sports Medicine 56(9), 2185&ndash;2208", "https://pubmed.ncbi.nlm.nih.gov/41989514/"],
    "dumoulin2018": ["Dumoulin, C., Cacciari, L. P. &amp; Hay-Smith, E. J. C. (2018)",
                     "Pelvic floor muscle training versus no treatment, or inactive control treatments, for urinary incontinence in women",
                     "Cochrane Database of Systematic Reviews 10, CD005654", "https://pubmed.ncbi.nlm.nih.gov/30288727/"],
    "haysmith2024": ["Hay-Smith, E. J. C., Starzec-Proserpio, M., Moller, B. et al. (2024)",
                     "Comparisons of approaches to pelvic floor muscle training for urinary incontinence in women",
                     "Cochrane Database of Systematic Reviews 12, CD009508", "https://pubmed.ncbi.nlm.nih.gov/39704322/"],
    "woodley2020": ["Woodley, S. J., Lawrenson, P., Boyle, R. et al. (2020)",
                    "Pelvic floor muscle training for preventing and treating urinary and faecal incontinence in antenatal and postnatal women",
                    "Cochrane Database of Systematic Reviews 5, CD007471", "https://pubmed.ncbi.nlm.nih.gov/32378735/"],
    "banaei2021": ["Banaei, M., Kariman, N., Ozgoli, G. et al. (2021)",
                   "Prevalence of postpartum dyspareunia: A systematic review and meta-analysis",
                   "International Journal of Gynecology &amp; Obstetrics 153(1), 14&ndash;24", "https://pubmed.ncbi.nlm.nih.gov/33300122/"],
    "morin2021": ["Morin, M., Dumoulin, C., Bergeron, S. et al. (2021)",
                  "Multimodal physical therapy versus topical lidocaine for provoked vestibulodynia: a multicenter, randomized trial",
                  "American Journal of Obstetrics &amp; Gynecology 224(2), 189.e1&ndash;189.e12", "https://pubmed.ncbi.nlm.nih.gov/32818475/"],
    "vanoosterhout2020": ["van Oosterhout, R. E. M., de Boer, A. R., Maas, A. H. E. M. et al. (2020)",
                          "Sex Differences in Symptom Presentation in Acute Coronary Syndromes: A Systematic Review and Meta-analysis",
                          "Journal of the American Heart Association 9(9), e014733", "https://pubmed.ncbi.nlm.nih.gov/32363989/"],
    "hu2026": ["Hu, D., Duan, Y., Song, J. et al. (2026)",
               "Sex disparities in pre-hospital delay in patients with acute myocardial infarction: a systematic review and meta-analysis",
               "BMC Cardiovascular Disorders 26", "https://pubmed.ncbi.nlm.nih.gov/42265637/"],
    "herzstiftung": ["Deutsche Herzstiftung", "Herzinfarkt: Anzeichen erkennen und richtig handeln", "herzstiftung.de",
                     "https://herzstiftung.de/infos-zu-herzerkrankungen/herzinfarkt/anzeichen"],
    "galetti2021": ["Galetti, V., Stoffel, N. U., Sieber, C. et al. (2021)",
                    "Threshold ferritin and hepcidin concentrations indicating early iron deficiency in young women based on upregulation of iron absorption",
                    "EClinicalMedicine 39, 101052", "https://pubmed.ncbi.nlm.nih.gov/34401687/"],
    "dugan2022": ["Dugan, C., Cabolis, K., Miles, L. F. et al. (2022)",
                  "Systematic review and meta-analysis of intravenous iron therapy for adults with non-anaemic iron deficiency: An abridged Cochrane review",
                  "Journal of Cachexia, Sarcopenia and Muscle 13(6), 2637&ndash;2649", "https://pubmed.ncbi.nlm.nih.gov/36321348/"],
    "dgeEisen": ["Deutsche Gesellschaft für Ernährung (Ableitung 2023)", "Referenzwerte für die Nährstoffzufuhr: Eisen", "DGE",
                 "https://www.dge.de/wissenschaft/referenzwerte/eisen/"],
}

A = lambda slug, text: f'<a href="/wissen/{slug}/">{text}</a>'

ARTIKEL = [
    {
        "slug": "endometriose-symptome-diagnose",
        "thema": "koerper",
        "title": "Endometriose: Warum die Diagnose so lange dauert",
        "meta_title": "Endometriose: Anzeichen, Diagnose und die Leitlinie 2025",
        "description": "Etwa jede zehnte Frau hat Endometriose, bis zur Diagnose vergehen oft Jahre. "
        "Woran du sie erkennst und was die neue Leitlinie von 2025 ändert.",
        "lead": "Starke Regelschmerzen gelten vielen als normal, auch in Arztpraxen. Bei Endometriose ist genau "
        "das der Grund, warum die Diagnose oft Jahre dauert. Wir haben zusammengetragen, was bekannt ist und was "
        "sich 2025 an der Leitlinie geändert hat.",
        "sources": ["whoEndometriose", "burghaus2026", "decorte2025"],
        "body": [
            ["h2", "Was Endometriose ist"],
            ["p", "Bei Endometriose wächst Gewebe, das der Gebärmutterschleimhaut ähnelt, außerhalb der Gebärmutter. "
                  "Dort verursacht es Entzündungen und Narben. Die WHO schätzt, dass etwa 10 % der Frauen im "
                  "gebärfähigen Alter betroffen sind, weltweit rund 190 Millionen. Heilbar ist Endometriose derzeit "
                  "nicht, die Beschwerden lassen sich aber behandeln."],
            ["h2", "Typische Beschwerden"],
            ["p", "Die WHO nennt vor allem:"],
            ["ul", [
                "starke Schmerzen während der Periode",
                "eine starke Regelblutung",
                "Unterleibsschmerzen, die auch außerhalb der Periode nicht weggehen",
                "Schmerzen beim Sex, beim Stuhlgang oder beim Wasserlassen",
                "Schwierigkeiten, schwanger zu werden",
                "Blähbauch und Übelkeit",
            ]],
            ["p", "Nicht jede Betroffene hat alle davon. Auch die psychische Gesundheit leidet häufig mit, "
                  "etwa durch Depression oder Angst."],
            ["h2", "Warum es so lange dauert"],
            ["p", "Laut WHO vergehen bis zur Diagnose im Schnitt 4 bis 12 Jahre. Eine systematische Übersicht von "
                  "2025 fand in Studien seit 2018 Zeiten zwischen wenigen Monaten und 12 Jahren. Ihr Schluss: Die "
                  "Verzögerung entsteht vor allem auf ärztlicher Seite."],
            ["warn", "Regelschmerzen, die dich regelmäßig aus Schule, Arbeit oder Training werfen oder bei denen "
                     "Schmerzmittel nicht reichen, sind kein normales Maß. Das darfst du in der Praxis genau so sagen "
                     "und ausdrücklich nach Endometriose fragen."],
            ["h2", "Was die Leitlinie 2025 ändert"],
            ["p", "Die deutschsprachige Leitlinie der Fachgesellschaften aus Deutschland, Österreich und der Schweiz "
                  "wurde im April 2025 neu gefasst. Sie richtet Diagnose und Behandlung stärker nach den einzelnen "
                  "Beschwerden aus. Zentral für die Untersuchung ist jetzt der Ultraschall durch die Scheide. Als erste "
                  "Behandlung empfiehlt sie eine Hormontherapie; Operationen und weitere Ansätze kommen je nach "
                  "Beschwerden dazu."],
            ["p", "Zu den Behandlungen zählt die WHO Schmerzmittel, hormonelle Medikamente und bei manchen eine "
                  "Operation. Physiotherapie und Verhaltenstherapie nennt sie als Teil einer Behandlung, an der "
                  "mehrere Fachrichtungen beteiligt sind."],
            ["h2", "Was du mitbringen kannst"],
            ["p", "Aufzeichnungen über ein paar Zyklen machen das Gespräch konkreter: wann Schmerzen kommen, wie "
                  "stark, ob sie an der Periode hängen. In Rhythmus kannst du Krämpfe und Müdigkeit täglich "
                  "eintragen; nach einigen Zyklen zeigt „Dein Muster“ im Verlauf, ob etwas an derselben Stelle "
                  "wiederkehrt. Eine Diagnose ersetzt das nicht."],
        ],
    },
    {
        "slug": "starke-regelblutung-wann-zu-viel",
        "thema": "zyklus",
        "title": "Starke Regelblutung: Wann ist es zu viel?",
        "meta_title": "Starke Regelblutung: Anzeichen, Ursachen, wann zur Ärztin",
        "description": "Alle zwei Stunden wechseln, Gerinnsel, länger als sieben Tage: woran du eine zu starke "
        "Periode erkennst, was dahinterstecken kann und warum Eisen dabei eine Rolle spielt.",
        "lead": "Wie viel Blutung normal ist, lernen viele nie – und halten dann für normal, was es nicht ist. "
        "Dabei gibt es klare Anzeichen, und die Folgen reichen über die Periode hinaus.",
        "sources": ["nhsHeavyPeriods", "munro2023", "comishen2025", "whoEndometriose"],
        "body": [
            ["h2", "Woran du eine starke Blutung erkennst"],
            ["p", "Die britische Gesundheitsbehörde NHS nennt diese Anzeichen:"],
            ["ul", [
                "Binde oder Tampon alle ein bis zwei Stunden wechseln",
                "zwei Periodenprodukte gleichzeitig brauchen",
                "eine Periode, die länger als sieben Tage dauert",
                "Blutgerinnsel, die größer sind als etwa 2,5 cm",
                "durch Kleidung oder Bettwäsche bluten",
                "Sport oder Alltag meiden, sich freinehmen müssen",
                "oft müde oder kurzatmig sein",
            ]],
            ["h2", "Warum das mehr ist als lästig"],
            ["p", "Eine starke Regelblutung ist einer der Hauptgründe für Eisenmangel bei Frauen, mit und ohne "
                  "Blutarmut. Eine Übersicht von 2023 beschreibt, dass beides häufig ist und oft als normal abgetan "
                  "wird – von Betroffenen genauso wie in Arztpraxen. Beides kostet Lebensqualität: die Blutung an "
                  "den Blutungstagen, der Eisenmangel an jedem Tag."],
            ["p", "Warum ein unauffälliges Blutbild dabei nicht reicht, steht in "
                  + A("eisenmangel-ohne-blutarmut", "unserem Artikel zu Eisenmangel ohne Blutarmut") + "."],
            ["h2", "Was dahinterstecken kann"],
            ["p", "Eine Meta-Analyse von 2025 hat ausgewertet, welche Ursachen bei starker Blutung gefunden werden, "
                  "wenn zunächst keine bekannt ist. In 30 % war es eine Störung der Blutgerinnung, etwa das "
                  "Von-Willebrand-Syndrom – bei Jugendlichen in 39 %, bei Erwachsenen in 16 %. Auch "
                  "Schilddrüsenstörungen und das polyzystische Ovarialsyndrom (PCOS) kamen vor."],
            ["p", "Starke Blutungen gehören außerdem zu den häufigen Beschwerden bei "
                  + A("endometriose-symptome-diagnose", "Endometriose") + "."],
            ["warn", "Zur Ärztin, wenn starke Blutungen dein Leben beeinträchtigen oder schon länger bestehen, wenn "
                     "du starke Schmerzen hast oder zwischen den Perioden oder nach dem Sex blutest."],
        ],
    },
    {
        "slug": "pmds-mehr-als-pms",
        "thema": "zyklus",
        "title": "PMDS: Wenn es mehr ist als PMS",
        "meta_title": "PMDS: prämenstruelle dysphorische Störung erkennen",
        "description": "Bei einer kleinen Gruppe kippt die Stimmung vor der Periode so stark, dass der Alltag leidet. "
        "Was PMDS ist, wie sie festgestellt wird und was die Studienlage zur Behandlung sagt.",
        "lead": "Reizbar vor der Periode, das kennen viele. Bei einer kleineren Gruppe kippt die Stimmung in den "
        "Tagen davor so stark, dass Beziehungen, Arbeit und Alltag darunter leiden. Dafür gibt es einen Namen, "
        "eine Diagnose und Behandlung.",
        "sources": ["reilly2024", "jespersen2024", "zhitnik2026", "telefonseelsorge"],
        "body": [
            ["warn", "Wenn du an Suizid denkst: Die TelefonSeelsorge ist rund um die Uhr erreichbar und kostenfrei, "
                     "unter 0800 111 0 111, 0800 111 0 222 oder 116 123. Im Notfall wähle 112."],
            ["h2", "Was PMDS ist"],
            ["p", "Die prämenstruelle dysphorische Störung, kurz PMDS, ist eine schwere Form prämenstrueller "
                  "Beschwerden. Die Symptome beschränken sich auf die Tage vor der Periode. Seit 2013 ist PMDS als "
                  "eigene psychische Diagnose anerkannt."],
            ["h2", "Wie häufig sie ist"],
            ["p", "Eine Meta-Analyse von 2024 mit gut 50.000 Teilnehmerinnen kommt auf 3,2 %, wenn die Diagnose "
                  "bestätigt war, und auf 7,7 % bei vorläufiger Diagnose. In Studien aus der Allgemeinbevölkerung "
                  "mit bestätigter Diagnose waren es 1,6 %."],
            ["h2", "Warum das Aufschreiben zählt"],
            ["p", "Bestätigt ist die Diagnose erst, wenn die Beschwerden über zwei Zyklen fortlaufend notiert wurden. "
                  "Vorher gilt sie als vorläufig. Die Symptomauswahl in Rhythmus ist für diese Abklärung zu klein; "
                  "frag in der Praxis nach einem Tagebuch, das die Diagnosekriterien abdeckt."],
            ["h2", "Was die Studien zur Behandlung sagen"],
            ["p", "Eine Cochrane-Übersicht von 2024 mit 34 Studien kommt zu dem Schluss, dass bestimmte "
                  "Antidepressiva, sogenannte SSRI, prämenstruelle Beschwerden wahrscheinlich verringern – bei mäßig "
                  "sicherer Evidenz. Dauerhaft genommen wirkten sie in den Studien besser als nur in der zweiten "
                  "Zyklushälfte. Häufiger waren Nebenwirkungen wie Übelkeit, Schlafstörungen und weniger Lust auf "
                  "Sex. 68 % der Studien wurden von Pharmaunternehmen finanziert; die Autorinnen und Autoren nennen "
                  "das ausdrücklich als Grund zur Vorsicht."],
            ["p", "Ob und wie behandelt wird, besprichst du mit deiner Ärztin oder Psychotherapeutin."],
            ["h2", "Wenn es dunkel wird"],
            ["p", "Menschen mit PMDS haben nach einer Übersicht von 2026 ein erhöhtes Risiko für Suizidgedanken. "
                  "Das ist ein Grund, die Tage vor der Periode ernst zu nehmen, wenn sie sich so anfühlen – und "
                  "darüber zu sprechen."],
        ],
    },
    {
        "slug": "perimenopause-anzeichen",
        "thema": "lebensphasen",
        "title": "Perimenopause: Die Jahre, über die kaum jemand spricht",
        "meta_title": "Perimenopause: Anzeichen, Dauer und warum Verhütung noch zählt",
        "description": "Die Wechseljahre beginnen nicht mit 50 über Nacht. Welche Anzeichen oft übersehen werden, "
        "wie lange die Beschwerden dauern und warum Verhütung noch ein Thema ist.",
        "lead": "Über die Wechseljahre wird geredet, als kämen sie mit 50 über Nacht. Tatsächlich zieht sich die "
        "Umstellung über Jahre – und viele Anzeichen ordnet man zunächst gar nicht zu.",
        "sources": ["nhsMenopause", "nhsMenopauseSymptome", "lumsden2025", "hickey2024"],
        "body": [
            ["h2", "Was Perimenopause heißt"],
            ["p", "In der Perimenopause verändert sich die Periode und hört schließlich auf, weil die Hormonspiegel "
                  "sinken. Die Menopause betrifft meist Frauen zwischen 45 und 55, sie kann aber auch früher "
                  "kommen. Die Beschwerden halten meist sieben bis neun Jahre an, manchmal länger, und verändern "
                  "sich in dieser Zeit."],
            ["h2", "Anzeichen, die man nicht sofort zuordnet"],
            ["p", "Neben veränderten Perioden und Hitzewallungen nennt der NHS unter anderem:"],
            ["ul", [
                "Schlafprobleme und nächtliches Schwitzen",
                "Stimmungsschwankungen, gedrückte Stimmung, Probleme mit Gedächtnis und Konzentration",
                "Scheidentrockenheit, Brennen, häufigere Harnwegsinfekte",
                "Herzklopfen, Gelenk- und Muskelschmerzen, Kopfschmerzen",
                "weniger Lust auf Sex",
                "dünner werdendes Haar und Veränderungen der Haut",
            ]],
            ["p", "Nach der Leitlinie der Europäischen Gesellschaft für Endokrinologie von 2025 hat etwa jede vierte "
                  "Frau belastende Beschwerden."],
            ["h2", "Verhütung ist noch ein Thema"],
            ["p", "Schwanger werden ist in der Perimenopause noch möglich. Der NHS rät, weiter zu verhüten: ab 50 bis "
                  "ein Jahr nach der letzten Periode, zwischen 40 und 49 bis zwei Jahre danach."],
            ["p", "Für Rhythmus heißt das auch: Werden die Zyklen unregelmäßiger, wird die Phasenrechnung "
                  "ungenauer. Der errechnete Eisprung ist ohnehin keine Verhütungsmethode."],
            ["h2", "Was helfen kann"],
            ["p", "Die Lancet-Serie zur Menopause von 2024 plädiert dafür, diese Zeit nicht nur als Liste von "
                  "Symptomen zu behandeln, sondern Frauen mit Wissen und Mitsprache hindurchzubegleiten. "
                  "Behandlungsmöglichkeiten mit und ohne Hormone beschreibt die europäische Leitlinie ausführlich; "
                  "welche passt, ist eine ärztliche Entscheidung."],
        ],
    },
    {
        "slug": "beckenboden-inkontinenz-sport",
        "thema": "koerper",
        "title": "Beckenboden: Inkontinenz ist häufig – und gut behandelbar",
        "meta_title": "Inkontinenz beim Sport: Beckenboden und was nachweislich hilft",
        "description": "Ein paar Tropfen beim Springen oder Heben: Darüber spricht kaum jemand, auch viele "
        "Sportlerinnen nicht. Wie häufig das ist und welches Training nachweislich hilft.",
        "lead": "Beim Springen, Husten oder schweren Heben ein paar Tropfen – darüber reden die wenigsten, auch "
        "viele Sportlerinnen nicht. Dabei ist es häufig, und die erste Behandlung ist gut untersucht.",
        "sources": ["dominguez2026", "dumoulin2018", "haysmith2024", "woodley2020"],
        "body": [
            ["h2", "Auch Sportlerinnen betrifft es"],
            ["p", "Eine große Auswertung von 2026 mit 32 Studien und über 4.600 Sportlerinnen zwischen 18 und 45 "
                  "fand, dass sich die Häufigkeit zwischen den Sportarten nicht deutlich unterschied – auch nicht "
                  "zwischen Sportarten mit und ohne Sprünge. Am klarsten hing sie mit der Trainingsmenge zusammen: "
                  "Pro zusätzlicher Wochenstunde stieg die Wahrscheinlichkeit um etwa 6 %."],
            ["h2", "Was hilft: Beckenbodentraining"],
            ["p", "Eine Cochrane-Übersicht von 2018 hält fest, dass gezieltes Beckenbodentraining Harninkontinenz "
                  "heilen oder bessern kann, beim Urinverlust unter Belastung ebenso wie bei anderen Formen. Die "
                  "Autorinnen und Autoren sehen es als Teil der ersten Behandlung."],
            ["p", "Eine weitere Cochrane-Übersicht von 2024 bestätigt: Die internationale Fachkonsultation "
                  "empfiehlt Beckenbodentraining als erste Therapie. Ob einzeln oder in der Gruppe angeleitet, macht "
                  "für die Lebensqualität wahrscheinlich kaum einen Unterschied. Gezielte, wiederholte Anspannungen "
                  "des Beckenbodens schnitten etwas besser ab als indirektes Training."],
            ["h2", "Schwangerschaft und danach"],
            ["p", "Gezieltes Beckenbodentraining früh in der Schwangerschaft kann bei Frauen ohne Beschwerden "
                  "späterer Inkontinenz vorbeugen. Als allgemeines Programm für alle nach der Geburt ist die Wirkung "
                  "unsicher; bei Beschwerden hilft eine gezielte Anleitung eher als ein Standardprogramm."],
            ["warn", "Urinverlust ist auch bei jungen, sportlichen Frauen kein Schicksal, das man hinnehmen muss. "
                     "Sprich es in der frauenärztlichen Praxis an und frag nach angeleitetem Beckenbodentraining."],
        ],
    },
    {
        "slug": "schmerzen-beim-sex",
        "thema": "koerper",
        "title": "Schmerzen beim Sex: häufig, aber nicht normal",
        "meta_title": "Schmerzen beim Sex: mögliche Ursachen und was nachweislich hilft",
        "description": "Viele schweigen darüber, aus Scham oder weil sie gehört haben, das sei halt so. Häufige "
        "Ursachen, von der Zeit nach der Geburt bis zur Endometriose, und was eine Studie zur Physiotherapie zeigt.",
        "lead": "Wer beim Sex Schmerzen hat, schweigt oft – aus Scham oder weil sie gehört hat, das sei eben so. "
        "Häufig ist es tatsächlich. Normal ist es deshalb nicht, und es gibt Ursachen, die sich behandeln lassen.",
        "sources": ["banaei2021", "morin2021", "whoEndometriose", "nhsMenopauseSymptome"],
        "body": [
            ["h2", "Mögliche Ursachen"],
            ["ul", [
                "<strong>Die Zeit nach der Geburt.</strong> Eine Meta-Analyse von 2021 mit über 11.000 Frauen "
                "fand Schmerzen beim Sex bei 42 % zwei Monate nach der Geburt, bei 43 % zwischen zwei und sechs "
                "Monaten und bei 22 % zwischen sechs und zwölf Monaten. Es wird mit der Zeit also meist besser, "
                "aber nicht bei allen.",
                "<strong>Endometriose.</strong> Laut WHO kann sie Sex schmerzhaft machen, bis dahin, dass "
                "Betroffene ihn unterbrechen oder meiden. Mehr in "
                + A("endometriose-symptome-diagnose", "unserem Artikel zur Endometriose") + ".",
                "<strong>Die Wechseljahre.</strong> Scheidentrockenheit, Brennen und Juckreiz gehören zu den "
                "Beschwerden, die der NHS für Perimenopause und Menopause nennt. Mehr dazu in "
                + A("perimenopause-anzeichen", "unserem Artikel zur Perimenopause") + ".",
                "<strong>Schmerzen am Scheideneingang bei Berührung.</strong> Fachlich heißt das provozierte "
                "Vestibulodynie.",
            ]],
            ["h2", "Was eine Studie zur Physiotherapie zeigt"],
            ["p", "Eine randomisierte Studie mit 212 Frauen mit provozierter Vestibulodynie hat zehn Wochen "
                  "Physiotherapie mit einer betäubenden Salbe verglichen. Die Physiotherapie bestand aus Aufklärung, "
                  "Beckenbodenübungen mit Biofeedback, manueller Therapie und Dehnung. Sie senkte die Schmerzen beim "
                  "Sex deutlicher, und der Effekt hielt nach sechs Monaten noch an. 79 % der Frauen in der "
                  "Physiotherapie-Gruppe fühlten sich deutlich besser, in der Salben-Gruppe 39 %. Die Autorinnen und "
                  "Autoren empfehlen Physiotherapie als erste Behandlung bei dieser Form."],
            ["warn", "Wenn Sex wiederholt wehtut, ist das ein Grund für einen Termin in der frauenärztlichen Praxis. "
                     "Du musst es nicht aushalten, und es muss nicht peinlich sein."],
        ],
    },
    {
        "slug": "herzinfarkt-frauen-anzeichen",
        "thema": "koerper",
        "title": "Herzinfarkt bei Frauen: Die Anzeichen sind nicht „atypisch“",
        "meta_title": "Herzinfarkt bei Frauen: Anzeichen erkennen, schneller handeln",
        "description": "Frauen kommen mit einem Herzinfarkt später in die Klinik als Männer. Welche Anzeichen "
        "Frauen häufiger haben und wann du sofort die 112 wählst.",
        "lead": "Frauen kommen mit einem Herzinfarkt später in die Klinik als Männer. Ein Grund: Viele erwarten "
        "den klassischen Brustschmerz und übersehen den Rest.",
        "sources": ["vanoosterhout2020", "hu2026", "herzstiftung"],
        "body": [
            ["warn", "Halten Schmerzen, Druck oder Enge in der Brust länger als fünf Minuten an, oder kommen "
                     "Beschwerden auch in Ruhe: sofort 112 wählen."],
            ["h2", "Was Frauen häufiger spüren"],
            ["p", "Eine Meta-Analyse von 2020 mit 27 Studien hat die Beschwerden von Frauen und Männern beim "
                  "akuten Koronarsyndrom verglichen, dem Zustand, aus dem ein Herzinfarkt entsteht. Auch bei Frauen "
                  "ist Brustschmerz das häufigste Anzeichen: 74 % hatten ihn, bei Männern 79 %. Frauen hatten aber "
                  "häufiger:"],
            ["ul", [
                "Schmerzen zwischen den Schulterblättern – das deutlichste Unterschiedsmerkmal",
                "Übelkeit oder Erbrechen",
                "Atemnot",
            ]],
            ["p", "Brustschmerz und Schweißausbrüche kamen bei ihnen etwas seltener vor. Die Beschwerden überschneiden "
                  "sich stark. Die Autorinnen und Autoren schreiben deshalb, man solle sie nicht länger „typisch“ "
                  "und „atypisch“ nennen."],
            ["h2", "Warum Zeit zählt"],
            ["p", "Eine Meta-Analyse von 2026 mit über 127.000 Betroffenen zeigt: Frauen brauchen länger, bis sie in "
                  "der Klinik ankommen. Noch deutlicher ist der Unterschied bei der Zeit, bis sie selbst Hilfe holen."],
            ["p", "Die Deutsche Herzstiftung schreibt, dass bei einem Herzinfarkt jede Sekunde zählt und viele "
                  "Menschen zu lange zögern, den Notruf zu wählen."],
        ],
    },
    {
        "slug": "eisenmangel-ohne-blutarmut",
        "thema": "koerper",
        "title": "Eisenmangel ohne Blutarmut: Wenn das Blutbild normal ist",
        "meta_title": "Eisenmangel ohne Blutarmut: Ferritin, Ursachen, Behandlung",
        "description": "„Blutbild unauffällig“ – und trotzdem leere Eisenspeicher. Warum das bei Frauen oft "
        "vorkommt, welcher Wert es zeigt und was die Studien zur Behandlung sagen.",
        "lead": "„Blutbild ist unauffällig“ – und trotzdem sind die Eisenspeicher leer. Das kommt vor, weil der "
        "rote Blutfarbstoff erst spät sinkt. Warum das bei Frauen besonders oft passiert und welcher Wert es zeigt.",
        "updated": STAND,
        "sources": ["pasricha2021", "galetti2021", "munro2023", "dugan2022", "dgeEisen"],
        "body": [
            ["h2", "Speicher leer, Blutbild normal"],
            ["p", "Eisenmangel betrifft besonders Frauen vor den Wechseljahren. Blutarmut ist nur eine seiner "
                  "Folgen; Beeinträchtigungen können auch auftreten, bevor das Blutbild auffällig wird. So "
                  "fasst es eine Übersicht in der Fachzeitschrift The Lancet von 2021 zusammen."],
            ["h2", "Welcher Wert es zeigt"],
            ["p", "Den Füllstand der Speicher zeigt das Ferritin. Wo genau die Grenze liegt, ist umstritten. Eine "
                  "Studie von 2021 mit über 1.000 jungen Frauen hat gemessen, ab wann der Körper beginnt, mehr Eisen "
                  "aus der Nahrung aufzunehmen: sobald das Ferritin unter etwa 50 µg/l fällt. Die Autorinnen und "
                  "Autoren deuten das als beginnenden Eisenmangel. Andere Grenzwerte setzen tiefer an – frag nach, "
                  "welche Grenze dein Labor verwendet und wo dein Wert liegt."],
            ["p", "Für Sportlerinnen steht mehr dazu in "
                  + A("eisen-periode-sport", "unserem Artikel zu Eisen, Periode und Sport") + "."],
            ["h2", "Die häufigste Ursache: die Periode"],
            ["p", "Mit der Menstruation geht Eisen verloren; deshalb liegt die empfohlene Zufuhr für Frauen vor den "
                  "Wechseljahren bei 16 mg am Tag, für Männer bei 11 mg. Eine starke Regelblutung ist einer der "
                  "wichtigsten Gründe für Eisenmangel und wird oft nicht ernst genommen. Woran du sie erkennst, "
                  "steht in " + A("starke-regelblutung-wann-zu-viel", "unserem Artikel zur starken Regelblutung") + "."],
            ["p", "Die Lancet-Übersicht betont, dass immer nach der Ursache gesucht werden sollte; einen Test auf "
                  "Zöliakie zu erwägen, gehört routinemäßig dazu."],
            ["h2", "Behandeln – aber nach Befund"],
            ["p", "Erste Wahl ist in den meisten Fällen Eisen zum Einnehmen. Hohe Dosen werden dabei schlechter "
                  "aufgenommen, weil der Körper die Aufnahme dann drosselt. Die Menge legt die Ärztin fest; Rhythmus "
                  "nennt bewusst keine."],
            ["p", "Eine Auswertung von 21 Studien aus dem Jahr 2022 fand bei Eisenmangel ohne Blutarmut, dass Eisen "
                  "als Infusion die körperliche Leistung etwas verbesserte und Müdigkeit etwas verringerte. Die "
                  "Qualität der Evidenz war überwiegend gering; die Lebensqualität unterschied sich nicht."],
        ],
    },
]

daten = json.loads(DATEI.read_text(encoding="utf-8"))
for k, v in QUELLEN.items():
    daten["sources"][k] = v
vorhanden = {a["slug"] for a in daten["articles"]}
for a in ARTIKEL:
    a.setdefault("updated", STAND)
    if a["slug"] in vorhanden:
        daten["articles"] = [a if x["slug"] == a["slug"] else x for x in daten["articles"]]
    else:
        daten["articles"].append(a)
fehlend = [q for a in daten["articles"] for q in a["sources"] if q not in daten["sources"]]
assert not fehlend, f"Quellen fehlen: {fehlend}"
DATEI.write_text(json.dumps(daten, ensure_ascii=False, indent=1), encoding="utf-8")
print(len(daten["articles"]), "Artikel,", len(daten["sources"]), "Quellen")
