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

# --------------------------------------------------------------- Quellen ----
# Spiegel der geprueften Eintraege aus src/lib/sources.ts. Bewusst als Kopie:
# das Skript soll ohne TypeScript-Werkzeug laufen. Wer dort etwas aendert,
# aendert es hier mit.
SOURCES = {
    "dsouza2026": (
        "D'Souza, A. C., Van Every, D. W., Bhinder, A. et al. (2026)",
        "Menstrual Cycle Phase Does Not Influence Training-Induced Muscle Hypertrophy or Strength: "
        "A Randomized Controlled Trial",
        "Medicine &amp; Science in Sports &amp; Exercise 58(10), 2255&ndash;2273",
        "https://pubmed.ncbi.nlm.nih.gov/42160459/",
    ),
    "munteanu2026": (
        "Munteanu, G., Halson, S. L., Huynh, M. et al. (2026)",
        "The Effect of Menstrual Cycle Phase, Symptoms, Motivation, and Readiness to Perform on "
        "Resistance Training Performance",
        "Sports Medicine 56(9), 2325&ndash;2339",
        "https://pubmed.ncbi.nlm.nih.gov/42177355/",
    ),
    "schlie2025": (
        "Schlie, J., Krassowski, V. &amp; Schmidt, A. (2025)",
        "Effects of menstrual cycle phases on athletic performance and related physiological outcomes: "
        "a systematic review of studies using high methodological standards",
        "Journal of Applied Physiology 139(3), 650&ndash;667",
        "https://pubmed.ncbi.nlm.nih.gov/40695607/",
    ),
    "britton2026": (
        "Britton, I. I. &amp; Duncan, W. C. (2026)",
        "The effects of hormone changes over the menstrual cycle on elite athlete performance: "
        "meta-analysis and suggested standardised protocol",
        "Reproduction and Fertility 7(3), RAF250131",
        "https://pubmed.ncbi.nlm.nih.gov/42455790/",
    ),
    "hackney2025": (
        "Hackney, A. C., Hansen, M. &amp; Melin, A. (2025)",
        "Menstrual Cycle Effects on Sports Performance and Adaptations to Training: A Historical Perspective",
        "Scandinavian Journal of Medicine &amp; Science in Sports 35(8), e70107",
        "https://pubmed.ncbi.nlm.nih.gov/40704904/",
    ),
    "mcnulty2020": (
        "McNulty, K. L. et al. (2020)",
        "The Effects of Menstrual Cycle Phase on Exercise Performance in Eumenorrheic Women: "
        "A Systematic Review and Meta-Analysis",
        "Sports Medicine 50, 1813–1827",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC7497427/",
    ),
    "sims2023": (
        "Sims, S. T., Kerksick, C. M., Smith-Ryan, A. E. et al. (2023)",
        "International Society of Sports Nutrition Position Stand: Nutritional Concerns of the Female Athlete",
        "Journal of the International Society of Sports Nutrition 20(1)",
        "https://pubmed.ncbi.nlm.nih.gov/37221858/",
    ),
    "clevelandLuteal": (
        "Cleveland Clinic",
        "Luteal Phase of the Menstrual Cycle: Symptoms &amp; Length",
        "Cleveland Clinic — Health Library",
        "https://my.clevelandclinic.org/health/articles/24417-luteal-phase",
    ),
    "jaeger2017": (
        "Jäger, R. et al. (2017)",
        "International Society of Sports Nutrition Position Stand: Protein and Exercise",
        "Journal of the International Society of Sports Nutrition 14, 20",
        "https://pubmed.ncbi.nlm.nih.gov/28642676/",
    ),
    "mifflin1990": (
        "Mifflin, M. D., St Jeor, S. T. et al. (1990)",
        "A new predictive equation for resting energy expenditure in healthy individuals",
        "The American Journal of Clinical Nutrition 51(2), 241–247",
        "https://pubmed.ncbi.nlm.nih.gov/2305711/",
    ),
    "sohda2017": (
        "Sohda, S., Suzuki, K. &amp; Igari, I. (2017)",
        "Relationship Between the Menstrual Cycle and Timing of Ovulation Revealed by New Protocols: "
        "Analysis of Data from a Self-Tracking Health App",
        "Journal of Medical Internet Research 19(11), e391",
        "https://www.jmir.org/2017/11/e391/",
    ),
    "odsIron": (
        "National Institutes of Health, Office of Dietary Supplements",
        "Iron — Fact Sheet for Health Professionals",
        "NIH ODS",
        "https://ods.od.nih.gov/factsheets/Iron-HealthProfessional/",
    ),
    "pasricha2021": (
        "Pasricha, S.-R., Tye-Din, J., Muckenthaler, M. U. &amp; Swinkels, D. W. (2021)",
        "Iron deficiency",
        "The Lancet 397(10270), 233&ndash;248",
        "https://pubmed.ncbi.nlm.nih.gov/33285139/",
    ),
    "pengelly2025": (
        "Pengelly, M., Pumpa, K., Pyne, D. B. &amp; Etxebarria, N. (2025)",
        "Iron deficiency, supplementation, and sports performance in female athletes: "
        "A systematic review",
        "Journal of Sport and Health Science 14, 101009",
        "https://pubmed.ncbi.nlm.nih.gov/39536912/",
    ),
    "tucker2025": (
        "Tucker, J. A. L., McCarthy, S. F., Bornath, D. P. D. et al. (2025)",
        "The Effect of the Menstrual Cycle on Energy Intake: A Systematic Review and Meta-analysis",
        "Nutrition Reviews 83(3), e866&ndash;e876",
        "https://pubmed.ncbi.nlm.nih.gov/39008822/",
    ),
    "acogCycle": (
        "American College of Obstetricians and Gynecologists",
        "The Menstrual Cycle: Menstruation, Ovulation, and How Pregnancy Occurs",
        "ACOG",
        "https://www.acog.org/womens-health/infographics/the-menstrual-cycle",
    ),
}

# --------------------------------------------------------------- Artikel ----
# Absaetze: ("p", text) | ("h2", text) | ("ul", [punkte]) | ("warn", text)
#           | ("quote", text)

ARTICLES = [
    {
        # Dieser Artikel belegt nichts Medizinisches, sondern etwas ueber uns
        # selbst. Deshalb "sources": [] -- die Belege sind Impressum und
        # Datenschutzerklaerung, nicht die Studienliste aus src/lib/sources.ts.
        # Alle Aussagen hier muessen mit ImpressumPage.tsx und PrivacyPage.tsx
        # uebereinstimmen; aendert sich dort etwas, aendert es sich hier mit.
        "slug": "kostenlose-zyklus-app-ohne-werbung",
        "title": "Was eine „kostenlose“ Zyklus-App wirklich kostet",
        "meta_title": "Kostenlose Zyklus-App ohne Werbung: woran du sie erkennst",
        "description": "Die meisten Gratis-Zyklus-Apps verdienen an Werbung, Abos oder Daten. "
        "Wie diese Modelle funktionieren, wie du sie selbst prüfst und wie Rhythmus finanziert ist.",
        "lead": "Im Store ist fast jede Zyklus-App erst einmal gratis. Trotzdem stehen dahinter "
        "Firmen mit Angestellten, Servern und Geldgebern. Das Geld kommt also irgendwoher – "
        "und wo es herkommt, entscheidet mit, was aus deinen Eingaben wird.",
        "sources": [],
        "body": [
            ("h2", "Kostenlos ist ein Preisschild, kein Geschäftsmodell"),
            ("p", "Herunterladen kostet nichts, Registrieren kostet nichts, die ersten Wochen "
                  "kosten nichts. Nur ist Software zu bauen und zu betreiben nicht umsonst. "
                  "Irgendwo in der Rechnung steht eine Einnahme – sie ist beim Herunterladen "
                  "bloß nicht sichtbar."),
            ("p", "Für dich ist das keine akademische Frage. Das Geschäftsmodell entscheidet, "
                  "welche Funktion hinter einer Schranke liegt, wie oft du zum Abo gedrängt wirst "
                  "und was mit dem passiert, was du einträgst."),
            ("h2", "Die vier üblichen Modelle"),
            ("ul", [
                "<strong>Werbung.</strong> Die App ist gratis und blendet Anzeigen ein. Damit die "
                "passend ausgespielt werden können, wandern in der Regel Gerätekennungen und "
                "Nutzungsverhalten an Werbenetzwerke.",
                "<strong>Freemium mit Bezahlschranke.</strong> Die Grundfunktionen sind frei, das "
                "Nützliche – Auswertungen, Symptome, Export, Erinnerungen – liegt hinter "
                "„Premium“. Die Gratisfassung ist dann weniger ein Produkt als eine Verkaufsfläche.",
                "<strong>Abo mit Testphase.</strong> Sieben Tage frei, danach läuft ein Jahresabo, "
                "das rechtzeitig gekündigt werden will. Kostenlos war nur der Anfang.",
                "<strong>Daten als Ware.</strong> Das heikelste Modell: Nutzungs- oder "
                "Gesundheitsdaten werden ausgewertet, angereichert oder weitergegeben. Was genau "
                "geschieht, steht – wenn überhaupt – in der Datenschutzerklärung unter "
                "„Weitergabe an Dritte“.",
            ]),
            ("p", "Keines dieser Modelle ist an sich verwerflich. Wer für Arbeit Geld nimmt, ist "
                  "ehrlicher als wer sie verschleiert. Unangenehm wird es erst, wenn „kostenlos“ "
                  "auf dem Store-Eintrag steht und die eigentliche Rechnung später kommt."),
            ("h2", "Warum das bei Zyklusdaten schwerer wiegt"),
            ("p", "Ein Zyklustagebuch ist kein Schrittzähler. Darin steht, wann du blutest, wie es "
                  "dir geht, ob du Sex hattest, ob du schwanger werden möchtest. Die DSGVO ordnet "
                  "Gesundheitsdaten deshalb als besondere Kategorie ein (Art. 9): Sie dürfen nur "
                  "mit deiner ausdrücklichen Einwilligung verarbeitet werden."),
            ("p", "Praktisch heißt das, bei einer Zyklus-App genauer hinzusehen als bei einer "
                  "Taschenlampen-App. Nicht, weil jeder Anbieter etwas Böses vorhat, sondern weil "
                  "der Schaden im Fall der Fälle größer ist."),
            ("warn", "Eine Einwilligung, die du beim ersten Start weggetippt hast, ist trotzdem "
                     "eine Einwilligung. Wenn dir eine App wichtig ist, lies ihre "
                     "Datenschutzerklärung einmal wirklich – vor allem die Abschnitte zur "
                     "Weitergabe an Dritte und zu Übermittlungen außerhalb der EU."),
            ("h2", "Der Fünf-Minuten-Test"),
            ("p", "Du musst dafür niemandem glauben, auch uns nicht. Diese Punkte kannst du bei "
                  "jeder App selbst nachsehen:"),
            ("ul", [
                "<strong>Den Store-Eintrag lesen.</strong> Unter dem Preis vermerkt Apple "
                "„In-App-Käufe“, Google zusätzlich „Enthält Werbung“. Fehlt beides, gibt es weder "
                "Abo noch Anzeigen.",
                "<strong>Das Datenschutz-Label aufklappen.</strong> Apples „App-Datenschutz“ und "
                "Googles „Datensicherheit“ listen auf, welche Daten erhoben und ob sie mit Dritten "
                "geteilt werden. Die Angaben stammen vom Anbieter, sind aber verbindlich.",
                "<strong>Die Bezahlschranke suchen.</strong> Öffne Auswertungen, Export und "
                "Einstellungen. Wo ein Schloss oder ein Sternchen auftaucht, endet die "
                "Gratisfassung.",
                "<strong>Den Flugmodus einschalten.</strong> Läuft die App weiter, liegen deine "
                "Daten auf dem Gerät. Bleibt sie leer oder verlangt eine Verbindung, liegen sie "
                "auf einem fremden Server.",
                "<strong>Nachsehen, ob ein Konto nötig ist.</strong> Ohne Registrierung gibt es "
                "keine Kennung, unter der sich deine Einträge mit deinem Namen zusammenführen "
                "ließen.",
                "<strong>Den Ausgang prüfen.</strong> Kannst du deine Daten exportieren und "
                "vollständig löschen, ohne eine Mail schreiben zu müssen? Wenn nicht, kommst du "
                "schwerer wieder heraus als hinein.",
            ]),
            ("h2", "Wie Rhythmus finanziert ist"),
            ("p", "Ausführlich – kein Konto, kein Abo, keine Werbung, keine Datenweitergabe – "
                  "steht das auf <a href=\"/zyklus-app-ohne-konto/\">dieser Seite</a>, samt "
                  "dem, was uns dieses Modell kostet."),
            ("p", "Kurz: gar nicht. Rhythmus ist ein Liebhaberprojekt, kein Unternehmen. Es gibt "
                  "keine Werbung, keine In-App-Käufe, kein Abonnement, keine Premium-Stufe und "
                  "keine Funktion, die wir für eine spätere Bezahlfassung zurückhalten. Dasselbe "
                  "steht in unserem <a href=\"/impressum\">Impressum</a> – dort haften wir dafür."),
            ("p", "Möglich ist das, weil die App fast nichts kostet: Sie hat kein Backend. Deine "
                  "Eingaben liegen im Speicher deines Browsers, nicht in unserer Datenbank – wir "
                  "betreiben keine. Es gibt keine Registrierung, keine Analyse-Software und kein "
                  "Tracking; selbst die Schriften liefern wir mit, statt sie von fremden Servern "
                  "nachzuladen. Übrig bleibt das Ausliefern einiger Programmdateien."),
            ("p", "Das hat einen Nebeneffekt, der uns wichtiger ist als der Preis: Wir haben "
                  "nichts zu verkaufen. Deshalb müssen wir auch keine Wirkung behaupten, die die "
                  "Studienlage nicht hergibt – nachzulesen in "
                  "<a href=\"/wissen/zyklusbasiertes-training-evidenz/\">unserem Artikel zum "
                  "zyklusbasierten Training</a>, in dem wir die Belege für unser eigenes Konzept "
                  "einordnen."),
            ("h2", "Was dich dieses Modell kostet"),
            ("p", "Ehrlichkeit gehört in beide Richtungen. Ohne Server bekommst du auch das nicht, "
                  "was Server können:"),
            ("ul", [
                "<strong>Keine Synchronisation.</strong> Deine Daten stehen auf dem Gerät, auf dem "
                "du sie eingegeben hast – nicht auf dem Tablet daneben.",
                "<strong>Browserdaten gelöscht heißt Daten weg.</strong> Wir können nichts "
                "wiederherstellen, weil wir nie etwas hatten.",
                "<strong>Die Sicherung machst du selbst.</strong> Unter Einstellungen → Sicherung "
                "herunterladen bekommst du eine Datei mit allem darin. Leg sie irgendwo ab, wo du "
                "sie wiederfindest.",
                "<strong>Kein Support-Team.</strong> Es gibt eine E-Mail-Adresse, und dahinter "
                "sitzen wir.",
            ]),
            ("warn", "Wir behaupten nicht, die Ersten oder die Einzigen zu sein. Es gibt weitere "
                     "Zyklus-Apps ohne Werbung und ohne Abo, einige davon quelloffen. Der Test "
                     "weiter oben ist genau dafür gedacht: damit du selbst nachprüfen kannst, wer "
                     "hält, was er verspricht – bei uns wie bei allen anderen."),
            ("h2", "Worauf es hinausläuft"),
            ("p", "„Kostenlos“ allein sagt wenig. Die brauchbarere Frage lautet, womit eine App "
                  "Geld verdient und was sie dafür von dir braucht. Bei den einen ist die Antwort "
                  "ein Abo, bei den anderen deine Aufmerksamkeit, bei wieder anderen deine Daten. "
                  "Bei uns lautet sie: nichts – dafür liegt die Datensicherung bei dir."),
        ],
    },
    {
        # Ein Artikel ueber Mitbewerber. Zwei Regeln, die hier schwerer wiegen
        # als sonst:
        # 1. Jede Zahl und jede Funktionsliste stammt von der Seite des
        #    Anbieters selbst, nicht aus Testberichten. Stand im Text genannt.
        # 2. Nichts Nachteiliges behaupten, das sich nicht belegen laesst. Eine
        #    deutsche Meldung fuehrte "werbefreie Nutzung" als Clue-Plus-Vorteil
        #    auf; Clue selbst schreibt, keine Werbung zu schalten. Also steht es
        #    hier nicht drin. Im Zweifel gegen die eigene Pointe entscheiden.
        "slug": "flo-premium-clue-plus-was-kostet-geld",
        "title": "Was Flo Premium und Clue Plus freischalten",
        "meta_title": "Flo Premium & Clue Plus: welche Funktionen Geld kosten",
        "description": "Beide Apps stehen als „Gratis“ im Store. Was in der kostenlosen Fassung "
        "steckt, was hinter der Bezahlschranke liegt und was das über Zyklus-Apps verrät.",
        "lead": "Flo und Clue sind die beiden bekanntesten Zyklus-Apps, und beide stehen im "
        "Store als „Gratis“. Beide verkaufen zusätzlich ein Abonnement. Wir haben "
        "nachgesehen, wo genau die Grenze verläuft – anhand dessen, was die Anbieter "
        "selbst auflisten.",
        "sources": [],
        "body": [
            ("h2", "Flo: fünf Funktionen frei, sieben im Abo"),
            ("p", "Flo führt auf seiner eigenen Vergleichsseite zwölf Funktionen auf und "
                  "markiert jede als kostenlos oder Premium. Kostenlos sind:"),
            ("ul", [
                "Perioden- und Eisprungvorhersage",
                "Symptome eintragen",
                "Kalender",
                "Zyklusverlauf",
                "Anonymer Modus",
            ]),
            ("p", "Hinter der Bezahlschranke liegen:"),
            ("ul", [
                "<strong>Tägliche Storys zur Gesundheit</strong> – die personalisierten "
                "Tageshinweise",
                "<strong>Die Bibliothek</strong> mit Artikeln, Videos und Audiobeiträgen",
                "<strong>Der Gesundheitsassistent</strong>, Flos Chatbot",
                "<strong>Flo für Paare</strong>, das Teilen mit dem Partner",
                "<strong>Zyklustrends</strong> – die Auswertung der eigenen Historie",
                "<strong>Personalisiertes ärztliches Fachwissen</strong>",
                "<strong>Detaillierte Schwangerschaftsverfolgung</strong>",
            ]),
            ("p", "Flo beschreibt das Vorgehen in seinem Hilfebereich ungewöhnlich offen: "
                  "Premium-Funktionen seien durch Bezahlschranken blockiert, und Angebote "
                  "kämen über Startbildschirme, Pop-ups und Mitteilungen. Wer sie wegtippt, "
                  "nutzt die Gratisfassung weiter."),
            ("h2", "Clue: das Deuten kostet"),
            ("p", "Clue nennt für Clue Plus im Wesentlichen acht Punkte:"),
            ("ul", [
                "<strong>Erweiterte Zyklusprognosen</strong> – Periode, PMS und fruchtbares "
                "Fenster bis zu zwölf Monate im Voraus",
                "<strong>Voller Zugriff auf den Inhaltsbereich</strong>",
                "<strong>Datenvisualisierung</strong> zur Mustererkennung",
                "<strong>Clue Connect</strong> zum Teilen des Zyklus",
                "<strong>Unbegrenzt eigene Tracking-Kategorien</strong>",
                "<strong>Personalisierte Erinnerungen</strong>",
                "<strong>Die Modi Conceive, Pregnancy und Perimenopause</strong>",
                "Weitere Auswertungsansichten",
            ]),
            ("p", "Anders als oft behauptet finanziert sich Clue <em>nicht</em> über Werbung – "
                  "das Unternehmen schreibt selbst, damit kein Geld zu verdienen. Das Abo ist "
                  "dort tatsächlich die Einnahmequelle, nicht ein Zusatz zu Anzeigen."),
            ("h2", "Das Muster: eintragen ist frei, verstehen kostet"),
            ("p", "Legt man beide Listen nebeneinander, fällt dasselbe Schnittmuster auf. "
                  "Kostenlos ist das <strong>Führen des Tagebuchs</strong> – Periode eintragen, "
                  "Symptome ankreuzen, Kalender ansehen, eine Vorhersage bekommen. Geld kostet "
                  "das <strong>Deuten</strong>: was die eingetragenen Daten über dich sagen."),
            ("p", "Bei Flo heißt dieser Punkt „Zyklustrends“, bei Clue „Datenvisualisierung“ "
                  "und „erweiterte Prognosen“. Gemeint ist beide Male die Auswertung der eigenen "
                  "Historie. Auch personalisierte Erinnerungen stehen bei Clue im Abo."),
            ("p", "Das ist betriebswirtschaftlich nachvollziehbar: Das Tagebuch bindet die "
                  "Nutzerin, die Auswertung wird mit jedem Monat wertvoller – und damit ein "
                  "guter Zeitpunkt, nach Geld zu fragen. Unangenehm ist daran nur, dass "
                  "ausgerechnet der Teil hinter der Schranke liegt, für den man überhaupt "
                  "eingetragen hat."),
            ("h2", "Wo Rhythmus anders liegt"),
            ("ul", [
                "<strong>Der Verlauf ist bei uns im kostenlosen Teil.</strong> Zykluslängen, "
                "Regelmäßigkeit, Energie und Symptome nach Phasen – das entspricht dem, wofür "
                "andere ein Abo verlangen.",
                "<strong>Erinnerungen ebenfalls.</strong> Energie-Check-in, Trainingstage, "
                "Supplemente, mit selbst gewählter Uhrzeit.",
                "<strong>Ernährung und Training gibt es dort gar nicht</strong> – auch nicht "
                "im Abo. Das ist kein Preisunterschied, sondern ein anderer Zuschnitt.",
                "<strong>Kein Konto.</strong> Deine Einträge liegen auf deinem Gerät, nicht "
                "auf unserem Server. Wir betreiben keinen.",
            ]),
            ("h2", "Wo sie besser sind"),
            ("p", "Das gehört dazu, sonst wäre dieser Text Werbung statt Vergleich. Flo und "
                  "Clue haben Redaktionen mit Fachleuten, Schwangerschaftsbegleitung Woche für "
                  "Woche, eigene Modi für Kinderwunsch und Perimenopause, Partner-Funktionen "
                  "und Prognosen über viele Monate."),
            ("warn", "Wenn du schwanger bist, es werden möchtest oder in der Perimenopause "
                     "steckst, ersetzt Rhythmus diese Apps nicht – und behauptet es auch nicht. "
                     "Wir sind eine App für Training und Ernährung entlang des Zyklus, keine "
                     "Schwangerschaftsbegleitung."),
            ("h2", "Was du selbst prüfen kannst"),
            ("p", "Du musst uns nichts davon glauben. Der "
                  "<a href=\"/wissen/kostenlose-zyklus-app-ohne-werbung/\">Fünf-Minuten-Test "
                  "aus unserem Artikel über Finanzierungsmodelle</a> funktioniert für jede App: "
                  "Store-Eintrag auf In-App-Käufe ansehen, Datenschutz-Label aufklappen, in der "
                  "App nach Schlössern suchen, Flugmodus einschalten. Bei uns genauso wie bei "
                  "den anderen."),
            ("h2", "Woher diese Angaben stammen"),
            ("p", "Alles oben stammt von den Anbietern selbst, nachgesehen am 7. September 2026: "
                  "Flos Vergleichsseite <a href=\"https://flo.health/de/flo-premium\" "
                  "rel=\"noopener nofollow\" target=\"_blank\">flo.health/de/flo-premium</a> "
                  "und der Hilfebereich von Flo, sowie "
                  "<a href=\"https://helloclue.com/clue-plus\" rel=\"noopener nofollow\" "
                  "target=\"_blank\">helloclue.com/clue-plus</a> und der Hilfebereich von Clue. "
                  "Preise und Funktionsumfang ändern sich; im Zweifel gilt, was dort steht, "
                  "nicht was hier steht."),
        ],
    },
    {
        "slug": "protein-bedarf-frauen-krafttraining",
        "title": "Wie viel Protein brauchst du, wenn du trainierst?",
        "meta_title": "Proteinbedarf für Frauen mit Krafttraining: die Zahlen",
        "description": "1,2 g? 2 g? Was die Fachgesellschaft für Sporternährung tatsächlich empfiehlt, "
        "warum die Forschung überwiegend an Männern gemacht wurde und womit Rhythmus rechnet.",
        "lead": "Kaum eine Zahl wird so oft und so unterschiedlich genannt wie der Proteinbedarf. "
        "Dabei gibt es dazu ein Positionspapier einer Fachgesellschaft – mit einer Spanne statt "
        "einer Zahl, und mit einer Einschränkung, die für Frauen besonders zählt.",
        "sources": ["jaeger2017", "sims2023", "mifflin1990"],
        "body": [
            ("h2", "Die Spanne, auf die sich die Fachgesellschaft festlegt"),
            ("p", "Die International Society of Sports Nutrition nennt in ihrem Positionspapier "
                  "zu Protein und Sport <strong>1,4 bis 2,0 Gramm pro Kilogramm Körpergewicht "
                  "und Tag</strong> als ausreichend für die meisten Menschen, die trainieren. "
                  "Nicht pro Mahlzeit, nicht pro Trainingstag – pro Tag und pro Kilogramm."),
            ("p", "Bei 65 Kilogramm sind das 91 bis 130 Gramm. Die Spanne ist kein Ausweichen: "
                  "Wer viel und schwer trainiert, liegt eher oben, wer moderat trainiert, eher "
                  "unten. Beide Werte sind belegt, keiner ist der einzig richtige."),
            ("h2", "Der Haken: die Forschung wurde überwiegend an Männern gemacht"),
            ("p", "Das Positionspapier der ISSN zur Ernährung von Sportlerinnen macht genau "
                  "darauf aufmerksam: Ein Großteil der sporternährungswissenschaftlichen "
                  "Studien wurde mit männlichen Teilnehmern durchgeführt, und die Ergebnisse "
                  "wurden anschließend übertragen. Wo Empfehlungen für Frauen abweichen, beruht "
                  "das oft auf einer schmaleren Datenbasis als die Zahl vermuten lässt."),
            ("p", "Das ist kein Grund, die Empfehlung zu verwerfen. Es ist ein Grund, sie als "
                  "Orientierung zu lesen und nicht als Naturkonstante."),
            ("h2", "Womit Rhythmus rechnet"),
            ("p", "Die App rechnet mit deinem Körpergewicht und deiner Lebensphase:"),
            ("ul", [
                "<strong>Aufbaujahre und Kernjahre:</strong> 1,7 g pro Kilogramm",
                "<strong>Perimenopause:</strong> 1,9 g pro Kilogramm",
                "<strong>Menopause und danach:</strong> 2,0 g pro Kilogramm",
            ]),
            ("p", "Die Werte steigen mit dem Alter, weil der Körper Protein schlechter in "
                  "Muskulatur umsetzt – dieselbe Menge bewirkt später weniger. Alle drei liegen "
                  "innerhalb der Spanne aus dem Positionspapier, die oberen beiden am oberen "
                  "Rand."),
            ("p", "Das Kalorienziel daneben stammt aus der Mifflin-St-Jeor-Gleichung, dem "
                  "gebräuchlichsten Schätzverfahren für den Grundumsatz, multipliziert mit einem "
                  "Aktivitätsfaktor aus deinen Trainingsangaben. Auch das ist eine Schätzung: "
                  "Die Gleichung erklärte in ihrer Ursprungsstudie etwa 71 Prozent der "
                  "Streuung – bei rund drei von zehn Menschen liegt sie also spürbar daneben."),
            ("h2", "Zwei Missverständnisse"),
            ("ul", [
                "<strong>„Pro Kilogramm“ heißt Körpergewicht, nicht Muskelmasse.</strong> Manche "
                "Empfehlungen beziehen sich auf die fettfreie Masse; dann sind die Zahlen andere. "
                "Wer beides vermischt, rechnet sich einen deutlich zu hohen Bedarf aus.",
                "<strong>Mehr ist nicht besser.</strong> Oberhalb der Spanne ist kein zusätzlicher "
                "Nutzen für den Muskelaufbau belegt. Das überschüssige Protein wird verstoffwechselt "
                "wie andere Energie auch.",
            ]),
            ("warn", "Bei eingeschränkter Nierenfunktion, in der Schwangerschaft und Stillzeit "
                     "gelten andere Empfehlungen. Diese Zahlen sind allgemeine Orientierung für "
                     "gesunde Erwachsene und ersetzen keine ärztliche oder "
                     "ernährungsmedizinische Beratung."),
            ("h2", "Praktisch"),
            ("p", "Die Menge über den Tag zu verteilen ist leichter, als sie in eine Mahlzeit zu "
                  "packen. Rhythmus schlägt drei Mahlzeiten passend zur Zyklusphase vor und "
                  "skaliert die Mengen auf dein Ziel – omnivor, vegetarisch oder vegan. "
                  "Bei pflanzlicher Ernährung lohnt der Blick auf die Zusammenstellung: "
                  "Hülsenfrüchte und Getreide ergänzen sich in ihrem Aminosäuremuster besser "
                  "als jedes für sich."),
        ],
    },
    {
        "slug": "lutealphase-was-passiert",
        "title": "Die Lutealphase: die zwei Wochen vor der Periode",
        "meta_title": "Lutealphase: Dauer, was im Körper passiert, was normal ist",
        "description": "Wann die Lutealphase beginnt, wie lange sie normalerweise dauert, was "
        "Progesteron dabei tut – und warum ausgerechnet diese Phase die Zyklusberechnung trägt.",
        "lead": "Die Lutealphase ist die Zeit zwischen Eisprung und nächster Periode. Sie ist die "
        "Phase, über die am meisten geklagt wird – und zugleich die, auf der jede "
        "Zyklusvorhersage aufbaut, auch unsere.",
        "sources": ["clevelandLuteal", "acogCycle", "hackney2025"],
        "body": [
            ("h2", "Wann sie beginnt und wie lange sie dauert"),
            ("p", "Sie beginnt direkt nach dem Eisprung und endet mit dem ersten Tag der nächsten "
                  "Blutung. Als typisch gelten rund vierzehn Tage; die Cleveland Clinic nennt "
                  "einen normalen Bereich von etwa zehn bis siebzehn Tagen."),
            ("p", "Anders als die erste Zyklushälfte schwankt sie von Zyklus zu Zyklus wenig. "
                  "Was einen Zyklus lang oder kurz macht, entscheidet sich meist vor dem "
                  "Eisprung, nicht danach."),
            ("h2", "Was im Körper passiert"),
            ("p", "Aus dem Follikel, der die Eizelle freigegeben hat, wird der Gelbkörper – "
                  "lateinisch <em>corpus luteum</em>, daher der Name der Phase. Er bildet "
                  "Progesteron und Östrogen. Progesteron bereitet die Gebärmutterschleimhaut auf "
                  "eine mögliche Schwangerschaft vor, sie wird dicker."),
            ("p", "Bleibt die Befruchtung aus, bildet sich der Gelbkörper zurück, der "
                  "Progesteronspiegel fällt – und mit diesem Abfall beginnt die Blutung. Die "
                  "Beschwerden, über die in dieser Zeit berichtet wird, fallen in dieses "
                  "Fenster: Stimmungsschwankungen, Spannen der Brust, Wassereinlagerungen, "
                  "Hautveränderungen, veränderter Appetit."),
            ("h2", "Warum diese Phase die Zyklusrechnung trägt"),
            ("p", "Weil die Lutealphase über Zyklen hinweg vergleichsweise konstant ist, "
                  "verankern Kalendermethoden den Eisprung von hinten: vierzehn Tage vor der "
                  "erwarteten nächsten Periode. Das macht auch Rhythmus so, und das machen die "
                  "anderen Zyklus-Apps genauso."),
            ("warn", "Eine Verankerung ist keine Messung. Selbst bei einem klassischen "
                     "28-Tage-Zyklus findet der Eisprung nur bei einem Teil der Frauen "
                     "tatsächlich an Tag 14 statt. Je mehr eigene Periodendaten eingetragen "
                     "sind, desto näher liegt die Rechnung an der eigenen Historie – eine "
                     "Kalendermethode bleibt sie trotzdem, und als Verhütung taugt sie nicht."),
            ("h2", "Training in dieser Zeit"),
            ("p", "Hier ist die Studienlage weniger eindeutig, als der Ton vieler Beiträge "
                  "vermuten lässt. Die Übersichtsarbeit von Hackney und Kolleginnen ordnet die "
                  "Frage historisch ein und zeigt vor allem, wie uneinheitlich die Befunde "
                  "sind. Wer daraus feste Regeln ableitet – schwer heben nur vorne, schonen "
                  "nur hinten – geht über das hinaus, was die Belege hergeben."),
            ("p", "Ausführlich haben wir das in "
                  "<a href=\"/wissen/zyklusbasiertes-training-evidenz/\">unserem Artikel zur "
                  "Evidenz des zyklusbasierten Trainings</a> aufgeschrieben, samt der Frage, "
                  "was das für unsere eigene App bedeutet."),
            ("h2", "Die häufigsten Beschwerden im Einzelnen"),
            ("ul", [
                "<a href=\"/wissen/heisshunger-vor-der-periode/\">Heißhunger vor der Periode</a> "
                "– woher er kommt und was hilft",
                "<a href=\"/wissen/wassereinlagerungen-vor-der-periode/\">Wassereinlagerungen</a> "
                "– warum die Waage in dieser Woche schwindelt",
            ]),
            ("warn", "Wenn deine Lutealphase wiederholt deutlich kürzer als zehn Tage ist, wenn "
                     "die Beschwerden deinen Alltag ernsthaft einschränken oder wenn sich etwas "
                     "plötzlich ändert, gehört das ärztlich besprochen – besonders bei "
                     "Kinderwunsch. Eine App kann das weder feststellen noch ausschließen."),
        ],
    },
    {
        "slug": "training-waehrend-der-periode",
        "title": "Training während der Periode: was geht und was du anpassen darfst",
        "meta_title": "Sport während der Periode: was geht und was du anpasst",
        "description": "Pausieren oder weitermachen? Was die Studienlage zur Leistung während der "
        "Blutung sagt, wie du sinnvoll anpasst und wann Schmerzen abgeklärt gehören.",
        "lead": "„Während der Periode soll man sich schonen“ steht in der einen Hälfte des Internets, "
        "„Sport hilft gegen Krämpfe“ in der anderen. Beides wird als Tatsache erzählt. Wir haben "
        "nachgesehen, was sich belegen lässt – und was du daraus für dich machen kannst.",
        "updated": ("2026-09-28", "September 2026"),
        "sources": ["schlie2025", "britton2026", "munteanu2026", "mcnulty2020", "hackney2025", "sims2023"],
        "body": [
            ("h2", "Die kurze Antwort"),
            ("p", "Es spricht nichts dagegen, während der Periode zu trainieren. Es spricht aber "
                  "auch nichts dagegen, an einem Tag mit Krämpfen und schlechtem Schlaf leichter "
                  "zu machen. Beides ist eine Entscheidung über den Tag, nicht über den Zyklus."),
            ("h2", "Was die Studien zur Leistung sagen"),
            ("p", "Eine systematische Übersicht von 2025 hat nur Studien ausgewertet, in denen die "
                  "Hormone tatsächlich gemessen wurden. Für die Tage der Blutung fanden einzelne "
                  "Studien etwas geringere Ausdauer- oder Spitzenleistung, andere nicht; Maximal- und "
                  "Explosivkraft blieben weitgehend gleich. Eine Meta-Analyse von 2026 zu "
                  "Spitzensportlerinnen fand beim maximalen Sauerstoffverbrauch keinen signifikanten "
                  "Unterschied, nur eine kleine, nicht signifikante Tendenz nach unten. Die ältere "
                  "Meta-Analyse von 2020 kam schon zu „allenfalls sehr klein“, bei geringer "
                  "Studienqualität."),
            ("p", "Eine Studie von 2026 hat trainierte Frauen über zwei Trainingsblöcke begleitet: "
                  "Die Zyklusphase veränderte die Kraftleistung nur minimal, die Motivation am "
                  "jeweiligen Tag hing dagegen deutlich mit ihr zusammen. Ein Durchschnittswert aus "
                  "Studien sagt dir deshalb wenig darüber, wie dein Dienstag aussieht."),
            ("warn", "Daraus folgt beides nicht: weder „du kannst währenddessen nichts leisten“ "
                     "noch „die Periode ist völlig egal“. Was folgt, ist eine unbequemere Aussage – "
                     "der Kalender kann es dir nicht vorhersagen, dein Körper am Tag selbst schon."),
            ("h2", "Was du sinnvoll anpasst"),
            ("p", "Statt zu pausieren oder stur durchzuziehen, verschiebst du an schlechten Tagen "
                  "einzelne Stellschrauben:"),
            ("ul", [
                "<strong>Die Intensität vor dem Umfang.</strong> Nimm eher Gewicht oder Tempo "
                "zurück als die ganze Einheit. Trainiert wird trotzdem, nur eine Stufe leiser.",
                "<strong>Maximalversuche verschieben.</strong> Einen neuen Bestwert brauchst du "
                "nicht an einem Tag mit Krämpfen. Der läuft dir nicht weg.",
                "<strong>Aufwärmen verlängern.</strong> Wenn sich alles steif anfühlt, kostet ein "
                "längeres Warm-up zehn Minuten und rettet die Einheit.",
                "<strong>Auf Bauchlage und harten Bauchdruck verzichten,</strong> wenn es "
                "unangenehm ist. Es gibt für praktisch jede Übung eine Alternative.",
                "<strong>Trinken und essen wie sonst.</strong> Weniger essen, weil man sich "
                "aufgedunsen fühlt, macht den Tag schlechter, nicht besser.",
            ]),
            ("p", "Ob Bewegung Regelschmerzen lindert, hören wir oft – belegen können wir es mit "
                  "den Quellen, die wir hier führen, nicht. Wenn dir leichtes Ausdauertraining "
                  "guttut, ist das Grund genug, es zu tun; ein Versprechen machen wir daraus nicht."),
            ("h2", "Wenn die Blutung stark ist"),
            ("p", "Eine starke Regelblutung ist mehr als eine Unannehmlichkeit: Sie ist einer der "
                  "Gründe, warum menstruierende Sportlerinnen häufiger von Eisenmangel betroffen "
                  "sind. Müdigkeit, die sich über Wochen zieht, und Leistung, die ohne Erklärung "
                  "nachlässt, gehören deshalb nicht in die Kategorie „ist halt die Periode“, "
                  "sondern ins Labor. Wie das geht, steht in "
                  "<a href=\"/wissen/eisen-periode-sport/\">unserem Artikel zu Eisen, Periode "
                  "und Sport</a>."),
            ("warn", "Schmerzen, die dich regelmäßig aus dem Alltag werfen – Schule, Arbeit oder "
                     "Training fallen aus, Schmerzmittel reichen nicht –, sind kein normales Maß "
                     "und kein Charaktertest. Sie gehören ärztlich abgeklärt; unter anderem "
                     "Endometriose bleibt oft jahrelang unerkannt, weil starke Regelschmerzen als "
                     "normal abgetan werden."),
            ("h2", "Was Rhythmus damit macht"),
            ("p", "Die App schreibt dir für die Tage der Blutung kein festes Programm vor. "
                  "Maßgeblich ist der tägliche Energie-Check-in: Fällt er niedrig aus, schlägt "
                  "Rhythmus eine leichtere Einheit vor – unabhängig davon, welcher Zyklustag "
                  "gerade ist. Warum wir das so gebaut haben statt nach Phasenplan, steht in "
                  "<a href=\"/wissen/zyklusbasiertes-training-evidenz/\">unserem Artikel zur "
                  "Studienlage beim zyklusbasierten Training</a>."),
            ("warn", "Wenn deine Periode unter dem Training ganz ausbleibt, ist das kein Zeichen "
                     "von Form, sondern ein Warnsignal. Was dahintersteckt, steht in "
                     "<a href=\"/wissen/periode-bleibt-aus-sport/\">diesem Artikel</a>."),
        ],
    },
    {
        "slug": "heisshunger-vor-der-periode",
        "title": "Heißhunger im Zyklus: vor der Periode, um den Eisprung, währenddessen",
        "meta_title": "Heißhunger vor der Periode und um den Eisprung: was wirklich hilft",
        "description": "Heißhunger vor der Periode, um den Eisprung und während der Blutung: was "
        "davon zum Zyklus gehört, was an zu wenig Essen liegt und was tatsächlich hilft.",
        "lead": "Es ist selten der Wunsch nach Brokkoli. In der Woche vor der Periode kippt der "
        "Appetit bei vielen ins Süße oder Salzige – und weil das als Willensschwäche gilt, folgt "
        "am nächsten Tag das Gegensteuern. Genau da fängt das eigentliche Problem an.",
        "sources": ["clevelandLuteal", "tucker2025", "sohda2017", "sims2023", "jaeger2017"],
        "body": [
            ("h2", "Was zum Zyklus gehört"),
            ("p", "Nach dem Eisprung beginnt die Lutealphase, die zweite Zyklushälfte. Zu den "
                  "Beschwerden, die viele daraus kennen, zählen neben Spannungsgefühl, Blähbauch "
                  "und Stimmungsschwankungen ausdrücklich auch Appetitveränderungen und "
                  "Heißhunger. Das ist beschrieben und verbreitet – du erfindest es dir nicht."),
            ("p", "Und es lässt sich beziffern. Eine Meta-Analyse aus 15 Datensätzen mit 330 "
                  "Teilnehmerinnen fand in der zweiten Zyklushälfte eine im Mittel um "
                  "<strong>168 Kilokalorien pro Tag</strong> höhere Energieaufnahme als in der "
                  "ersten. Das ist ungefähr ein Vollkornbrot mit Butter. Der Hunger ist also real "
                  "und messbar, keine Einbildung und keine Willensschwäche."),
            ("warn", "<strong>Der Mittelwert ist belegt, dein persönlicher Wert kann deutlich "
                     "daneben liegen.</strong> 168 kcal sind der Durchschnitt über 330 Frauen, "
                     "keine Vorgabe für dich. Die Autorinnen weisen selbst auf methodische "
                     "Unterschiede zwischen den Studien hin. Nimm die Zahl als Größenordnung, nicht "
                     "als Tagesbudget, das du jetzt zusätzlich einplanen musst."),
            ("h2", "Der häufigere Grund steht woanders"),
            ("p", "Bevor der Zyklus die Erklärung wird, lohnt der Blick auf den Tag davor. "
                  "Heißhunger am Abend ist sehr oft die Rechnung für zu wenig Essen am Morgen und "
                  "Mittag – ein ausgelassenes Frühstück, ein Mittagessen aus dem Automaten, "
                  "danach Training. Der Körper holt sich abends zurück, was ihm tagsüber gefehlt "
                  "hat, und er holt es sich bevorzugt in schnell verfügbarer Form."),
            ("p", "In der Woche vor der Periode fallen beide Dinge zusammen: der ohnehin veränderte "
                  "Appetit und ein Essverhalten, das schon vorher zu knapp war. Was sich dann wie "
                  "ein Zyklusproblem anfühlt, ist zu einem guten Teil ein Versorgungsproblem."),
            ("h2", "Und der Hunger um den Eisprung?"),
            ("p", "Danach wird oft gesucht, und die Lage ist hier dünner als viele Beiträge "
                  "vermuten lassen. Rund um den Eisprung berichten manche von mehr Appetit, andere "
                  "von weniger. Ein klares, für alle geltendes Muster gibt es nicht."),
            ("p", "Was dabei hilft, es einzuordnen: Der Eisprung liegt nicht zuverlässig in der "
                  "Zyklusmitte. Eine Auswertung von über 30.000 Zyklen aus einer Tracking-App zeigte "
                  "eine erhebliche Streuung des Zeitpunkts. Wer seinen Appetit einem geschätzten "
                  "Eisprungtag zuordnet, ordnet ihn womöglich dem falschen Tag zu."),
            ("warn", "Vor dem Zyklus als Erklärung lohnt der banale Blick: Ein Hungertag folgt "
                     "häufiger auf ein hartes Training, eine kurze Nacht oder ein ausgefallenes "
                     "Mittagessen als auf einen bestimmten Zyklustag."),
            ("h2", "Warum es während der Periode anders ist"),
            ("p", "Mit dem Einsetzen der Blutung verschwindet bei vielen der Heißhunger der Vorwoche "
                  "ziemlich abrupt. Was dafür häufig bleibt, ist Erschöpfung – und die wird leicht "
                  "mit Hunger verwechselt, weil beides sich nach Energiebedarf anfühlt."),
            ("p", "Wenn du in diesen Tagen regelmäßig müde und leistungsschwach bist, ist Essen nicht "
                  "unbedingt die Antwort. Dann lohnt ein Blick auf den Eisenstatus, denn über die "
                  "Blutung geht regelmäßig Eisen verloren. Wie man das sinnvoll prüft, steht in "
                  '<a href="/wissen/eisen-periode-sport/">Eisen, Periode und Sport</a>.'),
            ("h2", "Was tatsächlich hilft"),
            ("ul", [
                "<strong>Tagsüber genug essen.</strong> Die wirksamste Maßnahme gegen abendlichen "
                "Heißhunger findet vormittags statt. Wer bis 16 Uhr kaum etwas isst, verhandelt "
                "abends nicht mehr mit dem Verstand.",
                "<strong>Protein zu jeder Hauptmahlzeit.</strong> Für Menschen, die Kraft "
                "trainieren, liegen die Empfehlungen deutlich über den allgemeinen Referenzwerten "
                "für Erwachsene – und Mahlzeiten mit Protein sättigen spürbar länger.",
                "<strong>Nicht gegensteuern.</strong> Der Tag nach einem großen Abend ist der "
                "denkbar schlechteste, um Kalorien zu streichen. Damit baust du den nächsten "
                "Heißhunger auf.",
                "<strong>Schlaf ernst nehmen.</strong> Kurze Nächte verschieben Appetit und "
                "Impulskontrolle in genau die falsche Richtung – und in der zweiten Zyklushälfte "
                "schlafen viele ohnehin schlechter.",
                "<strong>Das Verlangen einplanen statt bekämpfen.</strong> Etwas Süßes nach dem "
                "Abendessen, bewusst und in normaler Menge, kostet weniger als der Kampf dagegen "
                "und das, was auf ihn folgt.",
            ]),
            ("h2", "Warum die Waage jetzt nichts beiträgt"),
            ("p", "In derselben Woche steigt bei vielen das Gewicht, ohne dass sich am Körperfett "
                  "etwas geändert hätte – es ist überwiegend Wasser. Wer diese Zahl als Urteil "
                  "über den eigenen Abend liest, verschärft genau den Kreislauf aus Verzicht und "
                  "Heißhunger. Warum das so ist, steht in "
                  "<a href=\"/wissen/wassereinlagerungen-vor-der-periode/\">unserem Artikel zu "
                  "Wassereinlagerungen</a>."),
            ("h2", "Was Rhythmus damit macht"),
            ("p", "Die App rechnet dir keine Strafkalorien vor und kürzt dir nach einem großen "
                  "Abend nichts. Die Mahlzeitenvorschläge sind auf die jeweilige Phase abgestimmt "
                  "und in der zweiten Zyklushälfte bewusst sättigend angelegt – mit Protein und "
                  "Ballaststoffen statt mit Verboten. Was eine berechnete Kalorienzahl überhaupt "
                  "leisten kann, ordnen wir in "
                  "<a href=\"/wissen/kalorienbedarf-frauen-berechnen/\">diesem Artikel</a> ein."),
            ("warn", "Wenn regelmäßig ein Kontrollverlust dazugehört – größere Mengen in kurzer "
                     "Zeit, Scham danach, Gegenmaßnahmen wie Erbrechen, Fasten oder exzessives "
                     "Training –, ist das kein prämenstruelles Thema mehr. Dafür gibt es Hilfe, "
                     "und sie zu suchen ist keine Überreaktion. In Deutschland berät das "
                     "Bundesinstitut für Öffentliche Gesundheit (früher BZgA) unter "
                     "0221 892031; die Beratung selbst ist kostenfrei."),
        ],
    },
    {
        "slug": "zyklusbasiertes-training-evidenz",
        "title": "Zyklusbasiertes Training: Was davon wirklich belegt ist",
        "meta_title": "Zyklusbasiertes Training: Was die Studien 2026 wirklich zeigen",
        "description": "„In der Follikelphase baust du mehr Muskeln auf“ – eine randomisierte Studie "
        "von 2026 hat genau das getestet. Die Studienlage zum zyklusbasierten Training, mit Quellen.",
        "updated": ("2026-09-28", "September 2026"),
        "lead": "Kaum eine Behauptung wird im Fitnessbereich so selbstsicher wiederholt wie die, "
        "dass die Zyklusphase vorgibt, wie du trainieren sollst. Wir haben nachgesehen, "
        "was die Forschung bis 2026 dazu zeigt – und unsere eigene App danach umgebaut.",
        "sources": ["dsouza2026", "munteanu2026", "schlie2025", "britton2026", "hackney2025",
                    "mcnulty2020", "sims2023"],
        "body": [
            ("h2", "Was behauptet wird"),
            ("p", "Die Erzählung geht ungefähr so: In der ersten Zyklushälfte steigt Östrogen, "
                  "also sei das die Zeit für schwere Gewichte und harte Intervalle. In der zweiten "
                  "Hälfte dominiere Progesteron, also gehöre dort Regeneration hin. Daraus werden "
                  "Trainingspläne, die dir für jede Woche vorschreiben, was dein Körper angeblich braucht."),
            ("p", "Das klingt plausibel und ist angenehm konkret. Seit 2026 gibt es dazu einen direkten Test."),
            ("h2", "Der direkte Test: eine randomisierte Studie von 2026"),
            ("p", "Eine Arbeitsgruppe der McMaster University hat 24 Frauen über drei Zyklen, also rund "
                  "zwölf Wochen, Krafttraining machen lassen. Jedes Bein bekam per Los eine eigene "
                  "Variante: gar kein Training, gleichmäßiges Training über den ganzen Zyklus, viel "
                  "Volumen in der Follikelphase und wenig in der Lutealphase, oder genau umgekehrt."),
            ("p", "Das Ergebnis: Alle trainierten Varianten legten deutlich an Muskelmasse und Kraft zu, "
                  "und zwar alle gleich stark. Ob das Volumen in der ersten oder zweiten Zyklushälfte lag, "
                  "machte keinen Unterschied. Mit den Anpassungen zusammen hing die Trainingsmenge "
                  "insgesamt. Die Autorinnen und Autoren halten fest: Wer nach Phase planen möchte, "
                  "kann das tun, nötig ist es für den Muskelaufbau nicht."),
            ("h2", "Was die Übersichtsarbeiten zeigen"),
            ("p", "Eine systematische Übersicht von 2025 hat nur Studien berücksichtigt, in denen die "
                  "Hormone tatsächlich im Blut gemessen wurden – 19 Studien mit zusammen 279 Frauen. "
                  "Maximal- und Explosivkraft blieben über den Zyklus weitgehend gleich. Einzelne Studien "
                  "fanden in den ersten Periodentagen etwas geringere Ausdauer- oder Spitzenleistung und "
                  "um den Eisprung eine etwas bessere Koordination. Das Verzerrungsrisiko der Studien "
                  "war allerdings mittel bis hoch."),
            ("p", "Eine Meta-Analyse von 2026 zu Spitzensportlerinnen fand beim maximalen "
                  "Sauerstoffverbrauch keinen signifikanten Unterschied zwischen den Phasen, nur eine "
                  "kleine, nicht signifikante Tendenz nach unten während der Periode. Eine Einordnung von "
                  "Übersichtsarbeiten aus 40 Jahren kommt zum selben Bild: Die Mehrheit findet keinen oder "
                  "nur einen kleinen Einfluss."),
            ("p", "Die lange meistzitierte Meta-Analyse von 2020 hatte das bereits angedeutet – sehr "
                  "kleine Effekte bei überwiegend niedriger Studienqualität. Die neueren Arbeiten mit "
                  "gemessenen Hormonwerten bestätigen es."),
            ("p", "Drei Gründe, warum ältere Befunde so uneinheitlich waren:"),
            ("ul", [
                "<strong>Die Stichproben sind klein.</strong> Viele Untersuchungen arbeiten mit "
                "einer zweistelligen Zahl von Teilnehmerinnen. Bei kleinen Effekten reicht das nicht, "
                "um Zufall von Signal zu trennen.",
                "<strong>Die Phase wird oft geschätzt statt gemessen.</strong> Wer den Eisprung nicht "
                "per Hormonbestimmung bestätigt, sondern vom Kalender ableitet, ordnet einen Teil der "
                "Messungen der falschen Phase zu. Damit steht und fällt das Ergebnis.",
                "<strong>Die Definitionen unterscheiden sich.</strong> „Follikelphase“ meint in der "
                "einen Arbeit die Tage direkt nach der Periode, in der anderen die Woche vor dem "
                "Eisprung. Solche Studien lassen sich nur eingeschränkt zusammenrechnen.",
            ]),
            ("warn", "Das heißt nicht, dass der Zyklus egal ist. Es heißt, dass niemand seriös "
                     "vorhersagen kann, wie <em>deine</em> Leistung in einer bestimmten Phase ausfällt."),
            ("h2", "Was stattdessen zählt"),
            ("p", "Eine zweite Studie von 2026 hat 28 trainierte Frauen über zwei Trainingsblöcke "
                  "begleitet und bei jeder Wiederholung die Hantelgeschwindigkeit gemessen. Die "
                  "Zyklusphase veränderte die Leistung nur minimal. Deutlich mit der Leistung zusammen "
                  "hing dagegen, wie motiviert die Frauen an diesem Tag waren."),
            ("p", "Die Fachgesellschaft für Sporternährung ISSN empfiehlt Sportlerinnen entsprechend, "
                  "ihre eigenen Muster über den Zyklus zu beobachten, statt einer allgemeinen Regel zu folgen."),
            ("h2", "Was wir daraus gebaut haben"),
            ("p", "Rhythmus gibt deshalb seit Version 1.6 keine Trainingsanweisungen je Zyklusphase mehr. "
                  "Dein Wochenplan bleibt, wie du ihn eingestellt hast. Zu jeder Phase steht in der App, "
                  "was die Forschung weiß, mit Einstufung und Quelle."),
            ("p", "Du gibst täglich an, wie du dich fühlst; fällt der Check-in niedrig aus, schlägt die "
                  "App eine sanftere Einheit vor – nach deinem eigenen Eintrag, nicht nach einem Modell. "
                  "Und nach einigen Zyklen zeigt „Dein Muster“, ob bei dir selbst etwas an derselben "
                  "Stelle im Zyklus wiederkehrt. Die Auswertung rechnet Wochentage heraus und meldet nur, "
                  "was sich zweimal hintereinander bestätigt."),
            ("p", "Das ist die unspektakulärere Variante. Sie hat den Vorteil, dass sie auch dann "
                  "funktioniert, wenn dein Zyklus unregelmäßig ist, du hormonell verhütest oder du "
                  "schlicht zu den Frauen gehörst, bei denen die beschriebenen Muster nicht auftreten."),
        ],
    },
    {
        "slug": "wassereinlagerungen-vor-der-periode",
        "title": "Vor der Periode zugenommen? Meistens ist es Wasser",
        "meta_title": "Vor der Periode zugenommen: Wasser statt Fett – was dahintersteckt",
        "description": "Die Waage zeigt in der Woche vor der Periode plötzlich mehr, obwohl sich "
        "am Training nichts geändert hat. Warum das normal ist und wie du sinnvoll misst.",
        "lead": "Du trainierst seit Wochen sauber, isst wie geplant – und dann steht in der Woche "
        "vor der Periode auf einmal ein Kilo mehr auf der Waage. Das ist der Moment, in dem "
        "erfahrungsgemäß die meisten aufhören. Dabei sagt die Zahl etwas anderes, als sie zu sagen scheint.",
        "sources": ["clevelandLuteal", "acogCycle"],
        "body": [
            ("h2", "Was in der zweiten Zyklushälfte passiert"),
            ("p", "Nach dem Eisprung beginnt die Lutealphase. Progesteron steigt an und bestimmt die "
                  "zweite Zyklushälfte, bis kurz vor der Periode beide Hormone wieder abfallen. In "
                  "diese Phase fallen die Beschwerden, die viele als prämenstruelles Syndrom kennen: "
                  "Spannungsgefühl, Blähbauch, Brustspannen, Stimmungsschwankungen – und eben ein "
                  "verändertes Körpergewicht."),
            ("p", "Der Körper hält in dieser Zeit vermehrt Wasser zurück. Auf der Waage sieht das "
                  "aus wie eine Zunahme. Am Körperfett hat sich in dieser Woche nichts geändert; "
                  "dafür wäre ein erheblicher Energieüberschuss nötig, den ein paar Tage schlicht "
                  "nicht hergeben."),
            ("warn", "Wie stark das ausfällt, ist von Frau zu Frau sehr unterschiedlich – und die "
                     "genaue Menge lässt sich nicht seriös als feste Zahl angeben. Manche merken "
                     "nichts, andere sehen deutliche Ausschläge. Beides ist unauffällig."),
            ("h2", "Warum das mehr kostet als ein Kilo"),
            ("p", "Das eigentliche Problem ist nicht das Wasser, sondern die Deutung. Wer die Zahl "
                  "für ein Urteil über das eigene Training hält, zieht in genau dieser Woche die "
                  "falschen Schlüsse: Die Kalorien werden gekürzt, das Training verschärft, oder das "
                  "Vorhaben wird ganz abgebrochen – ausgerechnet in der Phase, in der der Körper "
                  "ohnehin mehr Erholung braucht."),
            ("h2", "Sinnvoller messen"),
            ("ul", [
                "<strong>Zyklus mit Zyklus vergleichen, nicht Woche mit Woche.</strong> Nimm immer "
                "dieselbe Stelle im Zyklus – etwa den dritten Tag nach Periodenbeginn. Nur so "
                "vergleichst du Gleiches mit Gleichem.",
                "<strong>In der Woche vor der Periode die Waage stehen lassen.</strong> Sie liefert "
                "dort keine brauchbare Information, kostet aber Motivation.",
                "<strong>Mehrere Kennzahlen nutzen.</strong> Kraftwerte, Umfänge, Schlaf und "
                "Energielevel zusammen zeichnen ein verlässlicheres Bild als eine einzelne Zahl.",
                "<strong>Über Monate schauen, nicht über Tage.</strong> Körperzusammensetzung "
                "verändert sich langsam. Ein Trend über drei Zyklen sagt etwas, ein Ausschlag über "
                "drei Tage nicht.",
            ]),
            ("h2", "Was Rhythmus damit macht"),
            ("p", "Die App trägt deine Einträge über die Zyklen hinweg zusammen, statt Tageswerte "
                  "gegeneinander zu stellen. Der tägliche Energie-Check-in ist dabei bewusst kein "
                  "Gewichtsfeld: Wie du dich fühlst, steuert das Training – nicht, was die Waage "
                  "an einem einzelnen Morgen anzeigt."),
            ("warn", "Wenn Beschwerden vor der Periode dich regelmäßig stark einschränken, gehört "
                     "das in ärztliche Abklärung. Ausgeprägte prämenstruelle Beschwerden sind "
                     "behandelbar und nichts, was man aushalten muss."),
        ],
    },
    {
        "slug": "periode-bleibt-aus-sport",
        "title": "Wenn die Periode ausbleibt, ist das kein Erfolg",
        "meta_title": "Periode bleibt aus beim Sport: Warum das ein Warnsignal ist (RED-S)",
        "description": "Eine ausbleibende Periode wird im Sport oft als Zeichen guter Form "
        "missverstanden. Was relativer Energiemangel bedeutet, woran du ihn erkennst und wann du zur Ärztin gehst.",
        "lead": "„Seit ich richtig trainiere, habe ich meine Periode nicht mehr – läuft doch.“ "
        "Diesen Satz hört man erschreckend oft. Er beschreibt kein Zeichen guter Form, "
        "sondern eines der ersten Warnsignale dafür, dass der Körper zu wenig Energie bekommt.",
        "sources": ["sims2023", "hackney2025"],
        "body": [
            ("h2", "Was dahintersteckt"),
            ("p", "Der Fachbegriff lautet relativer Energiemangel im Sport, englisch abgekürzt "
                  "RED-S. Gemeint ist ein Zustand, in dem über längere Zeit weniger Energie zur "
                  "Verfügung steht, als Training und Grundumsatz zusammen brauchen. Das muss nicht "
                  "aus einer bewussten Diät kommen – häufig entsteht es schlicht daraus, dass der "
                  "Trainingsumfang steigt und das Essen nicht mitwächst."),
            ("p", "Fehlt Energie dauerhaft, fährt der Körper herunter, was gerade nicht "
                  "überlebenswichtig ist. Der Zyklus gehört zu den ersten Funktionen, die dabei "
                  "aussetzen. Die Positionsbestimmung der International Society of Sports Nutrition "
                  "zur Ernährung von Sportlerinnen behandelt genau diesen Zusammenhang und stellt "
                  "die ausreichende Energieverfügbarkeit an den Anfang."),
            ("h2", "Woran du es erkennen kannst"),
            ("ul", [
                "Die Periode bleibt aus oder wird deutlich unregelmäßiger",
                "Anhaltende Müdigkeit; die Leistung fällt, obwohl du mehr trainierst",
                "Infekte häufen sich, Verletzungen und Wunden heilen langsamer",
                "Schienbein- oder Knochenschmerzen ohne klaren Auslöser",
                "Schlaf wird schlechter, die Stimmung kippt, das Kältegefühl nimmt zu",
            ]),
            ("p", "Keines dieser Zeichen beweist für sich genommen etwas. Mehrere zusammen, über "
                  "Wochen, sind ein Grund genauer hinzusehen."),
            ("warn", "<strong>Das ist keine Diagnose, und Rhythmus stellt keine.</strong> Bleibt "
                     "deine Periode drei Monate oder länger aus, gehört das in die gynäkologische "
                     "Praxis – auch und gerade dann, wenn du dich gut fühlst. Es gibt für eine "
                     "ausbleibende Periode noch andere Ursachen, die abgeklärt werden sollten."),
            ("h2", "Warum der Irrtum so hartnäckig ist"),
            ("p", "In einem Umfeld, das Disziplin belohnt, wirkt das Ausbleiben der Periode wie ein "
                  "Beleg dafür, dass man es ernst meint. Dazu kommt, dass die Beschwerden anfangs "
                  "ausbleiben: Die Leistung hält oft noch eine Weile, bevor sie einbricht. Genau "
                  "deshalb wird der Zeitpunkt verpasst, an dem eine Korrektur einfach gewesen wäre."),
            ("p", "Langfristig steht mehr auf dem Spiel als der Zyklus. Betroffen sind unter "
                  "anderem Knochendichte, Immunsystem und die Anpassung an das Training selbst – "
                  "also genau das, wofür trainiert wird."),
            ("h2", "Was wir in der App anders machen"),
            ("p", "Rhythmus fragt täglich nach deinem Energielevel und schlägt bei niedrigen "
                  "Angaben eine sanftere Einheit vor, statt den Plan durchzudrücken. Der "
                  "Kalorienbedarf wird aus deinen Angaben berechnet und nicht künstlich "
                  "kleingerechnet: Es gibt in der App kein Abnehmversprechen und keine "
                  "Defizit-Voreinstellung. Und wenn deine Periode ausbleibt, verschwindet sie nicht "
                  "still aus der Statistik – sie fehlt sichtbar im Kalender."),
        ],
    },
    {
        "slug": "wie-lang-ist-ein-normaler-zyklus",
        "title": "Wie lang ist ein normaler Zyklus – und wann ist der Eisprung?",
        "meta_title": "Normale Zykluslänge und Eisprung berechnen: Was wirklich zählt",
        "description": "28 Tage und Eisprung an Tag 14 – das stimmt für die wenigsten. "
        "Was als normale Zykluslänge gilt, warum der Eisprung schwankt und wie man ihn sinnvoll schätzt.",
        "lead": "Fast jede Erklärung zum Zyklus beginnt mit 28 Tagen und einem Eisprung an Tag 14. "
        "Das ist ein Lehrbuchbeispiel, kein Durchschnitt, den man bei sich erwarten sollte – und es "
        "führt dazu, dass viele ihren eigenen Zyklus für unregelmäßig halten, obwohl er es nicht ist.",
        "sources": ["sohda2017", "acogCycle", "clevelandLuteal"],
        "body": [
            ("h2", "Was als normal gilt"),
            ("p", "Zyklen zwischen etwa 21 und 35 Tagen gelten als unauffällig. Auch bei derselben "
                  "Person schwankt die Länge von Monat zu Monat – das ist die Regel, nicht die "
                  "Ausnahme. Die Auswertung großer Mengen von Tracking-Daten zeigt genau dieses Bild: "
                  "erhebliche Streuung zwischen Personen und innerhalb einer Person über die Zyklen hinweg."),
            ("p", "Anders gesagt: Wenn dein Zyklus mal 26 und mal 31 Tage dauert, ist das kein Befund. "
                  "Auffällig wird es bei plötzlichen, dauerhaften Veränderungen oder wenn die Periode "
                  "ganz ausbleibt."),
            ("h2", "Warum Tag 14 die falsche Rechnung ist"),
            ("p", "Die verbreitete Faustregel zählt vom Periodenbeginn 14 Tage vorwärts. Das setzt "
                  "einen festen 28-Tage-Zyklus voraus und rechnet die Schwankung an der falschen "
                  "Stelle ein."),
            ("p", "Denn die beiden Zyklushälften sind unterschiedlich stabil. Die "
                  "<strong>Follikelphase</strong> – von der Periode bis zum Eisprung – ist die "
                  "variable. Sie wird länger oder kürzer, je nachdem wie lange die Eizelle zum Reifen "
                  "braucht. Die <strong>Lutealphase</strong> danach ist über Zyklen hinweg deutlich "
                  "konstanter und dauert meist rund zwölf bis vierzehn Tage."),
            ("p", "Daraus folgt die bessere Schätzung: <strong>vom Beginn der nächsten Periode "
                  "rückwärts rechnen</strong>, nicht von der letzten vorwärts. Bei einem "
                  "32-Tage-Zyklus liegt der Eisprung dann eher um Tag 18 als um Tag 14 – die "
                  "Vorwärtsrechnung läge vier Tage daneben."),
            ("warn", "Genau so rechnet Rhythmus. Das bleibt trotzdem eine <em>Schätzung</em>: Der "
                     "tatsächliche Zeitpunkt lässt sich nur mit Messungen bestimmen, etwa über "
                     "Ovulationstests oder Basaltemperatur. <strong>Zur Verhütung ist keine dieser "
                     "Rechnungen geeignet</strong> – auch die in dieser App nicht."),
            ("h2", "Was das fürs Training bedeutet"),
            ("p", "Wenig – und das ist der Punkt. Wer seinen Trainingsplan an einem geschätzten "
                  "Eisprung ausrichtet, baut auf einer Zahl mit mehreren Tagen Unsicherheit. Deshalb "
                  "ist die Phase in Rhythmus Kontext und kein Kommando; gesteuert wird über deinen "
                  "täglichen Energie-Check-in."),
            ("p", "Nützlich ist die Rechnung trotzdem: Sie hilft einzuordnen, warum sich eine Woche "
                  "anders anfühlt, und sie sagt voraus, wann die nächste Periode kommt."),
            ("p", "Ausrechnen musst du das nicht selbst: Der "
                  "<a href=\"/eisprung-berechnen/\">Eisprung-Rechner</a> nimmt deinen letzten "
                  "Periodenbeginn und deine Zykluslänge und macht genau diese Rechnung."),
            ("h2", "Wann du das abklären lassen solltest"),
            ("ul", [
                "Zyklen kürzer als 21 oder länger als 35 Tage, über mehrere Monate",
                "Die Periode bleibt drei Monate oder länger aus",
                "Blutungen zwischen den Perioden oder ungewöhnlich starke Blutungen",
                "Ein Zyklus, der plötzlich anders wird als das, was du von dir kennst",
            ]),
            ("warn", "Diese Seite ersetzt keine ärztliche Beratung. Bei den Punkten oben gehört die "
                     "Einordnung in die gynäkologische Praxis."),
        ],
    },
    {
        "slug": "eisen-periode-sport",
        "title": "Eisen, Periode und Sport: erst messen, dann schlucken",
        "meta_title": "Eisenmangel, Periode und Sport: erst Ferritin messen",
        "description": "Menstruierende Sportlerinnen haben ein erhöhtes Risiko für Eisenmangel. "
        "Warum man Eisen trotzdem nicht auf Verdacht nehmen sollte und was stattdessen hilft.",
        "lead": "Müdigkeit, schlechtere Leistung, blasse Haut – bei diesen Zeichen landet man schnell "
        "beim Eisenpräparat aus der Drogerie. Der erhöhte Bedarf ist real, der Griff zur Dose auf "
        "Verdacht trotzdem die falsche Reihenfolge.",
        "sources": ["odsIron", "pasricha2021", "pengelly2025", "sims2023"],
        "body": [
            ("h2", "Warum der Bedarf erhöht ist"),
            ("p", "Über die Menstruation geht regelmäßig Blut und damit Eisen verloren. Deshalb liegt "
                  "die empfohlene Zufuhr für menstruierende Frauen deutlich höher als für Männer "
                  "derselben Altersgruppe. Kommt intensives Ausdauertraining dazu, steigt das Risiko "
                  "weiter – das Merkblatt der US-Gesundheitsbehörde führt Sportlerinnen und Frauen mit "
                  "starken Blutungen ausdrücklich als Risikogruppen."),
            ("p", "Die Positionsbestimmung der International Society of Sports Nutrition zur Ernährung "
                  "von Sportlerinnen greift denselben Punkt auf: Eisen gehört zu den Nährstoffen, bei "
                  "denen ein Mangel die Leistung messbar beeinträchtigt."),
            ("h2", "Bleibt die Periode durch Eisenmangel aus?"),
            ("p", "Das wird oft vermutet, und die Reihenfolge stimmt meist andersherum. Eine starke "
                  "Blutung kostet Eisen – ein Eisenmangel bringt aber nicht die Blutung zum "
                  "Verschwinden. Wenn die Periode ausbleibt, steckt deutlich häufiger etwas anderes "
                  "dahinter: zu wenig verfügbare Energie über längere Zeit. Der Körper fährt dann "
                  "herunter, was gerade nicht überlebenswichtig ist, und der Zyklus ist oft das Erste."),
            ("p", "Die Positionsbestimmung der International Society of Sports Nutrition behandelt "
                  "beides getrennt: Eisen als Nährstofffrage, den Energiemangel als eigenes und "
                  "schwerwiegenderes Thema. Wer bei ausbleibender Periode zum Eisenpräparat greift, "
                  "behandelt in der Regel das Falsche."),
            ("warn", "<strong>Bleibt deine Periode drei Monate oder länger aus, gehört das ärztlich "
                     "abgeklärt</strong> – auch wenn du dich gut fühlst, und unabhängig davon, ob "
                     "dein Eisenwert stimmt. Was dahinterstecken kann, steht in "
                     '<a href="/wissen/periode-bleibt-aus-sport/">Periode bleibt aus beim Sport</a>.'),
            ("h2", "Warum trotzdem nicht auf Verdacht"),
            ("p", "Müdigkeit ist ein unspezifisches Zeichen. Sie kann von zu wenig Schlaf kommen, von "
                  "zu wenig Energie insgesamt, von der Schilddrüse – oder tatsächlich von Eisenmangel. "
                  "Wer rät, behandelt womöglich das Falsche und übersieht dabei die eigentliche Ursache."),
            ("p", "Dazu kommt: Zu viel Eisen ist nicht harmlos. Häufige Nebenwirkungen sind "
                  "Magen-Darm-Beschwerden, und der Körper hat keinen wirksamen Weg, einen Überschuss "
                  "wieder loszuwerden."),
            ("warn", "<strong>Erst messen, dann ergänzen.</strong> Aussagekräftig ist vor allem das "
                     "<em>Ferritin</em> – der Speicherwert. Das Hämoglobin allein fällt erst, wenn die "
                     "Speicher schon leer sind. Lass den Wert bestimmen und die Dosis ärztlich "
                     "festlegen, statt selbst zu dosieren."),
            ("h2", "Welcher Wert zählt"),
            ("p", "Im Blutbild steht meist das Hämoglobin, und das wirkt beruhigend, solange es im "
                  "Rahmen liegt. Es fällt aber erst spät. Der Körper leert zuerst seine Speicher, und "
                  "erst wenn die leer sind, sinkt das Hämoglobin. Ein normaler Hb-Wert schließt einen "
                  "Eisenmangel deshalb nicht aus."),
            ("p", "Aussagekräftig für den Speicher ist das <em>Ferritin</em>. Es gehört ausdrücklich "
                  "dazu, wenn es um Müdigkeit und Leistungsabfall geht. Frag in der Praxis gezielt "
                  "danach, statt dich auf das Standardblutbild zu verlassen."),
            ("p", "Eine systematische Übersicht, die ausschließlich Sportlerinnen betrachtet hat, "
                  "zog die Grenze bei einem Ferritin <strong>unter 40 µg/l</strong>. Unterhalb davon "
                  "war die Ausdauerleistung um etwa <strong>3 bis 4 Prozent</strong> schlechter. Das "
                  "klingt wenig und ist es nicht: Es ist der Unterschied zwischen einem Lauf, der "
                  "sich richtig anfühlt, und einem, bei dem nichts geht."),
            ("warn", "Auch diese Zahlen haben Grenzen. 18 der 23 ausgewerteten Studien hatten "
                     "Gruppen von höchstens 20 Personen. Die Richtung ist belastbar, die genaue "
                     "Schwelle ist es weniger – und sie gilt für trainierte Sportlerinnen, nicht "
                     "automatisch für jede."),
            ("p", "Ein Haken: Ferritin steigt bei Entzündungen an und kann einen Mangel dann "
                  "verdecken. Deshalb wird es oft zusammen mit einem Entzündungswert beurteilt. Das "
                  "ist einer der Gründe, warum die Einordnung in die Praxis gehört und nicht in die "
                  "Drogerie."),
            ("h2", "Was du unabhängig davon tun kannst"),
            ("ul", [
                "<strong>Eisenreich essen.</strong> Rotes Fleisch, Hülsenfrüchte, Haferflocken, "
                "Kürbiskerne, dunkelgrünes Gemüse.",
                "<strong>Vitamin C dazu.</strong> Es verbessert die Aufnahme aus pflanzlichen Quellen "
                "spürbar – Paprika, Zitrusfrüchte oder ein Spritzer Zitrone zur Mahlzeit.",
                "<strong>Kaffee und Tee zeitlich trennen.</strong> Sie hemmen die Aufnahme; eine "
                "Stunde Abstand zur eisenreichen Mahlzeit reicht meist.",
                "<strong>Bei vegetarischer oder veganer Ernährung genauer hinschauen.</strong> "
                "Pflanzliches Eisen wird schlechter aufgenommen als tierisches.",
            ]),
            ("h2", "Was Rhythmus dazu macht"),
            ("p", "Die App hebt in der Menstruationsphase eisenreiche Mahlzeiten hervor und weist bei "
                  "den Supplementen darauf hin, dass Eisen in den Ferritin-Bereich gehört und nicht in "
                  "die Selbstmedikation. Eine Empfehlung, einfach Eisen zu nehmen, wirst du dort nicht "
                  "finden – das wäre genau der Fehler, den dieser Text beschreibt."),
        ],
    },
    {
        "slug": "kalorienbedarf-frauen-berechnen",
        "title": "Kalorienbedarf berechnen: Was die Zahl kann und was nicht",
        "meta_title": "Kalorienbedarf für Frauen berechnen: Formel, Grenzen, Zyklus",
        "description": "Wie der tägliche Kalorienbedarf berechnet wird, warum jede Formel nur eine "
        "Schätzung ist und was der Zyklus damit zu tun hat.",
        "lead": "Jede App wirft dir eine Kalorienzahl aus, und sie klingt sehr genau. Sie ist es "
        "nicht – sie ist eine Schätzung mit erheblicher Streuung. Das zu wissen ändert, wie man mit "
        "ihr umgeht.",
        "sources": ["mifflin1990", "sims2023", "jaeger2017"],
        "body": [
            ("h2", "Wie gerechnet wird"),
            ("p", "Ausgangspunkt ist der Grundumsatz: der Energieverbrauch in völliger Ruhe. Die "
                  "gebräuchlichste Schätzformel stammt von Mifflin und St Jeor aus dem Jahr 1990 und "
                  "verrechnet Gewicht, Größe, Alter und Geschlecht. Auf diesen Wert kommt ein Faktor "
                  "für deine Aktivität – heraus kommt der Tagesbedarf."),
            ("p", "Rhythmus benutzt genau diese Formel. Nicht, weil sie besonders exakt wäre, sondern "
                  "weil sie unter den einfachen Schätzformeln vergleichsweise gut abschneidet und ohne "
                  "Messgeräte auskommt."),
            ("h2", "Warum die Zahl nur ein Startpunkt ist"),
            ("p", "Eine Formel mit vier Eingabewerten kann nicht abbilden, was zwischen zwei Menschen "
                  "unterschiedlich ist: Muskelanteil, Schilddrüse, wie viel man sich unbewusst bewegt, "
                  "wie gut man verwertet. Bei zwei Frauen mit identischen Angaben kann der tatsächliche "
                  "Verbrauch mehrere hundert Kilokalorien auseinanderliegen."),
            ("p", "Sinnvoll ist deshalb dieses Vorgehen: Nimm die Zahl als Ausgangspunkt, iss zwei bis "
                  "drei Wochen ungefähr danach und beobachte, was passiert. Deine Beobachtung schlägt "
                  "die Formel – derselbe Gedanke wie beim Training."),
            ("warn", "Und die Waage täuscht in der zweiten Zyklushälfte. Wie du damit umgehst, steht "
                     'in <a href="/wissen/wassereinlagerungen-vor-der-periode/">Vor der Periode '
                     "zugenommen?</a>"),
            ("h2", "Was der Zyklus damit zu tun hat"),
            ("p", "Es gibt Hinweise auf einen leicht erhöhten Ruheumsatz in der zweiten Zyklushälfte. "
                  "Die Größenordnung ist klein und die Datenlage uneinheitlich – klein genug, dass sie "
                  "in der Ungenauigkeit der Formel untergeht. Wir rechnen das deshalb nicht in eine "
                  "eigene Zahl um."),
            ("p", "Praktisch relevanter ist etwas anderes: Der Appetit verändert sich über den Zyklus "
                  "spürbar. Wer in der Lutealphase mehr Hunger hat, hat kein Disziplinproblem."),
            ("h2", "Wichtiger als die Kalorienzahl"),
            ("ul", [
                "<strong>Überhaupt genug essen.</strong> Zu wenig Energie über längere Zeit hat "
                'Folgen, die weit über das Gewicht hinausgehen – siehe <a href="/wissen/'
                'periode-bleibt-aus-sport/">Wenn die Periode ausbleibt</a>.',
                "<strong>Ausreichend Protein.</strong> Für Menschen, die Kraft trainieren, liegen die "
                "Empfehlungen deutlich über dem, was allgemeine Referenzwerte für Erwachsene angeben.",
                "<strong>Regelmäßigkeit.</strong> Eine grob passende Zufuhr, die du durchhältst, "
                "schlägt eine exakt berechnete, die du nach zwei Wochen aufgibst.",
            ]),
        ],
    },
]

OVERVIEW = {
    "meta_title": "Wissen: Zyklus, Training und Ernährung – Rhythmus",
    "description": "Verständliche Artikel zu Zyklus, Training und Ernährung – mit Belegen und "
    "ohne Wirkversprechen. Von den Leuten hinter der kostenlosen Zyklus-App Rhythmus.",
    "title": "Wissen",
    "lead": "Themen, bei denen im Netz besonders viel Unsinn steht. Wir schreiben auf, was "
    "sich belegen lässt – und sagen dazu, wo die Belege dünn sind.",
}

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
            'keine Weitergabe). Auf die Store-Einträge verweisen wir hier bewusst noch '
            '<a href="https://apps.apple.com/de/app/rhythmus-zyklus-training/id6804829452" '
            'rel="noopener">der App-Store-Eintrag</a> (kein Preis, keine In-App-Käufe). '
            'Bei Google Play läuft noch der geschlossene Test, dort lässt sich '
            'öffentlich nichts nachschlagen.</p></div>'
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
