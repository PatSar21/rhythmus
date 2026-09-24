import type { Language } from "./types";

/**
 * Inhalte der Hilfe-Seite in allen drei Sprachen.
 *
 * Diese Seite besteht fast nur aus Fließtext, deshalb liegt sie hier als Daten
 * und nicht als einzelne Wörterbuch-Einträge: Der Text ist mit Links und
 * Hervorhebungen verschränkt, was sich über `t()` nur umständlich abbilden
 * ließe. Die Store-Support-URL zeigt auf diese Seite — sie darf also in keiner
 * Sprache deutsch bleiben.
 */

interface Faq {
  q: string;
  /** Text vor einem optionalen Link. */
  a: string;
  link?: { to: string; label: string };
  /** Text nach dem Link. */
  aAfter?: string;
}

export interface HelpContent {
  backLabel: string;
  title: string;
  subtitle: string;

  phasesHeading: string;
  phasesIntro: string;
  phaseDays: Record<string, string>;
  phaseText: Record<string, string>;
  phasesOutro: string;
  phasesLinkLabel: string;
  phasesOutroAfter: string;

  howHeading: string;
  how: { title: string; text: string }[];

  faqHeading: string;
  faq: Faq[];

  knowledgeHeading: string;
  knowledgeTitle: string;
  knowledgeText: string;
  knowledgeLinkLabel: string;

  sourcesHeading: string;
  /** Einleitender Satz ueber der Belegliste. */
  sourcesIntro: string;
  /** Vor dem Datum. */
  sourcesNote: string;
  /** Nach dem Datum. */
  sourcesNoteAfter: string;
  /** Locale für die Datumsausgabe. */
  dateLocale: string;

  contactHeading: string;
  contactText: string;
}

const DE: HelpContent = {
  backLabel: "← Zurück",
  title: "Hilfe & FAQ",
  subtitle:
    "Wie Rhythmus funktioniert, warum es so aufgebaut ist, und welche wissenschaftlichen Grundlagen dahinterstehen.",

  phasesHeading: "Die vier Zyklusphasen",
  phasesIntro:
    "Alle Empfehlungen in Rhythmus richten sich nach diesen vier Phasen. Die genauen Tage verschieben sich mit deiner individuellen Zykluslänge – die Beschreibung unten geht von einem typischen ~28-Tage-Zyklus aus.",
  phaseDays: {
    menstruation: "meist Tag 1–5",
    follikel: "direkt nach der Periode bis kurz vor dem Eisprung",
    ovulation: "meist um Tag 14 herum, ± wenige Tage",
    luteal: "vom Eisprung bis zur nächsten Periode, meist ~12–14 Tage",
  },
  phaseText: {
    menstruation:
      "Östrogen und Progesteron sind auf ihrem Tiefpunkt, die Gebärmutterschleimhaut wird abgestoßen – das ist die Periode selbst. Energie und Kraftgefühl sind bei vielen Frauen in dieser Phase am niedrigsten.",
    follikel:
      "Ein Eibläschen (Follikel) reift heran, Östrogen steigt kontinuierlich an. Diese Phase ist in der Länge am variabelsten – bei einem kürzeren oder längeren Zyklus verschiebt sich vor allem sie, nicht die Lutealphase. Energie und Motivation nehmen bei vielen Frauen spürbar zu.",
    ovulation:
      "Östrogen erreicht seinen Höhepunkt, ein LH-Anstieg löst den Eisprung aus – das Ei wird freigesetzt. Wird oft als Phase mit der höchsten Leistungsfähigkeit beschrieben; wie stark das tatsächlich spürbar ist, ist von Frau zu Frau unterschiedlich (siehe FAQ unten).",
    luteal:
      "Progesteron steigt nach dem Eisprung an und dominiert die zweite Zyklushälfte. Diese Phase ist über Zyklen hinweg deutlich konstanter in der Länge als die Follikelphase – deshalb rechnet Rhythmus den Eisprung von der nächsten Periode aus rückwärts. Findet keine Befruchtung statt, fallen beide Hormone gegen Ende wieder ab – die Tage kurz vor der Periode (PMS) fühlen sich bei vielen Frauen entsprechend anders an.",
  },
  phasesOutro: "Ausführliche Trainings- und Ernährungsempfehlungen je Phase findest du auf der ",
  phasesLinkLabel: "Zyklus-Seite",
  phasesOutroAfter: " – dort auf eine Phase tippen für Details.",

  howHeading: "So funktioniert's",
  how: [
    {
      title: "Periode eintragen",
      text: 'Auf der Heute- oder Zyklus-Seite: "Periode beginnt heute" antippen, wenn deine Periode einsetzt, und "Periode heute beendet", wenn sie vorbei ist. Vergangene Einträge lassen sich im Kalender nachtragen oder korrigieren. Sobald mindestens zwei Periodenstarts erfasst sind, berechnet Rhythmus deine durchschnittliche Zykluslänge und Periodendauer automatisch aus deiner eigenen Historie – die Werte in den Einstellungen sind nur der Startpunkt, bevor genug Daten vorliegen.',
    },
    {
      title: "Energie-Check-in",
      text: "Täglich auf der Heute-Seite angeben, wie du dich fühlst (niedrig / geht so / gut). Fühlst du dich an einem Trainingstag niedrig, schlägt Rhythmus automatisch eine sanftere Alternative vor – du kannst jederzeit trotzdem das geplante Training anzeigen lassen.",
    },
    {
      title: "Training protokollieren",
      text: 'Bei jeder Übung Gewicht und Wiederholungen pro Satz eintragen – auf der Heute-Seite für das Training des Tages, oder auf der Sport-Seite für jeden beliebigen Wochentag. Einträge lassen sich antippen und wieder entfernen. Auf der Sport-Seite kann außerdem jeder Wochentag individuell umbenannt und mit eigenen Übungen bestückt werden ("Übungen bearbeiten") – z. B. wenn du statt Krafttraining lieber Schwimmen oder Fußball einträgst.',
    },
    {
      title: "Ernährung & eigene Rezepte",
      text: 'Die Ernährungs-Seite schlägt dir passend zu deiner aktuellen Phase drei Rezeptideen vor, skaliert auf dein Kalorienziel. Es sind Vorschläge, keine Vorschriften: Gewürze, Salz und Öl stehen bewusst nicht in den Zutatenlisten, und du kannst tauschen und ergänzen, was du magst. Über "+ Wunschgericht hinzufügen" legst du eigene Rezepte an, die unabhängig von Phase und Jahreszeit immer sichtbar bleiben. Im Reiter "Einkauf" findest du eine Einkaufsliste, die automatisch aus den Zutaten deiner Tagesvorschläge entsteht – eigene Artikel lassen sich manuell ergänzen und einzeln abhaken.',
    },
    {
      title: "Supplemente",
      text: 'Oben steht, warum vor jeder Nahrungsergänzung das Blutbild kommt. Darunter ist deine Liste: Sie ist anfangs leer und enthält nur, was du selbst einträgst oder aus dem Blueprint-Protokoll übernimmst. Dort hakst du ab, was du genommen hast, und kannst Dosis und Notiz ändern. Weiter unten stehen die Einträge des Protokolls zum Nachschlagen – herstellerneutral, ohne Markennamen und ohne Links zu einem Händler. Nach der Zyklusphase richtet sich auf dieser Seite nichts automatisch.',
    },
    {
      title: "Symptome",
      text: 'Im Reiter "Symptome" auf der Zyklus-Seite kannst du täglich ankreuzen, was du bemerkst (Kopfschmerz, Müdigkeit, Krämpfe, Heißhunger, gute Laune) – unabhängig vom Energie-Check-in, rein freiwillig.',
    },
    {
      title: "Erinnerungen, Sprache & Darstellung",
      text: "In den Einstellungen lässt sich festlegen, an was Rhythmus dich auf der Startseite erinnern soll (Energie-Check-in, Trainingstag, Supplemente), zwischen Deutsch, Englisch und Spanisch sowie Hell/Dunkel wechseln, sowie Körperdaten und Trainingsangaben pflegen.",
    },
    {
      title: "App aufs Handy installieren",
      text: 'Rhythmus lässt sich wie eine native App installieren: im Browser-Menü "Zum Startbildschirm hinzufügen" (iPhone) bzw. "App installieren" (Android) wählen. Danach startet Rhythmus direkt vom Homescreen, auch mit eigenem Icon.',
    },
  ],

  faqHeading: "Häufige Fragen",
  faq: [
    {
      q: "Warum passt sich Rhythmus an meinen Zyklus an?",
      a: 'Hormonspiegel verändern sich im Verlauf des Zyklus spürbar, und viele Frauen berichten von Unterschieden in Energie, Kraftgefühl und Stimmung zwischen den Phasen – das ist der Ausgangsgedanke von Rhythmus. Die wissenschaftliche Beweislage zu tatsächlichen Leistungsunterschieden ist allerdings uneinheitlich (siehe nächste Frage) – deshalb kombiniert Rhythmus die Phasen-Empfehlung bewusst mit deinem täglichen Energie-Check-in: fühlst du dich unabhängig von der "erwarteten" Phase schwächer, schlägt die App trotzdem eine sanftere Alternative vor.',
    },
    {
      q: "Bedeutet das, meine Leistungsfähigkeit ist in bestimmten Phasen wirklich schlechter?",
      a: "Nicht zwangsläufig. Aktuelle systematische Übersichtsarbeiten (2024/2025) kommen überwiegend zu dem Schluss, dass hormonelle Schwankungen im Zyklus die sportliche Leistungsfähigkeit im Mittel nur gering oder gar nicht beeinflussen – einzelne Studien finden kleine Unterschiede bei Beweglichkeit (Ovulationsphase), aerober/anaerober Kapazität und Muskelkater-Empfinden (Menstruations- und Prämenstruationsphase), aber die Ergebnisse sind uneinheitlich und die Studienqualität schwankt stark. Eine McMaster-Studie fand z. B. keinen messbaren Unterschied beim Muskelaufbau zwischen den Zyklusphasen. Rhythmus versteht die Phasen-Empfehlungen daher als groben Rahmen und Impuls zur Selbstbeobachtung, nicht als physiologisches Gesetz.",
    },
    {
      q: "Wie zuverlässig ist die Phasen- und Eisprung-Vorhersage?",
      a: 'Rhythmus nutzt die verbreitete Kalendermethode: der Eisprung wird 14 Tage vor der nächsten erwarteten Periode verankert, weil die Lutealphase (die Zeit zwischen Eisprung und Periode) über Zyklen hinweg erfahrungsgemäß deutlich konstanter ist als die Zeit davor. Das ist dieselbe Grundlage, die auch andere Zyklus-Apps verwenden. Wichtig zu wissen: Kalendermethoden sind Schätzungen – Studien zeigen, dass selbst bei einem "klassischen" 28-Tage-Zyklus nur bei einem Bruchteil der Frauen der Eisprung tatsächlich exakt an Tag 14 stattfindet. Je mehr eigene Periodendaten du einträgst, desto genauer wird die Berechnung, weil sie sich dann an deiner echten Historie orientiert statt an einem pauschalen Durchschnittswert. Bei hormoneller Verhütung, unregelmäßigem Zyklus oder in der Perimenopause ist die Vorhersage grundsätzlich weniger zuverlässig.',
    },
    {
      q: "Woher kommt mein Kalorienziel?",
      a: "Aus der Mifflin-St-Jeor-Formel – einer der am besten untersuchten Schätzformeln für den Grundumsatz, die in Validierungsstudien bei gesunden Erwachsenen im Schnitt am genauesten abschneidet. Der Grundumsatz wird mit deinem Aktivitätsfaktor (aus Trainingstagen und -intensität) hochgerechnet und je nach Zielgewicht leicht angepasst. Wie jede Formel ist das eine Schätzung, keine Messung – bei starkem Über- oder Untergewicht oder besonderen gesundheitlichen Umständen kann die Abweichung größer ausfallen.",
    },
    {
      q: "Warum wird nur Protein als Makronährstoff einzeln vorgegeben, nicht Kohlenhydrate oder Fett?",
      a: 'Weil Protein der Nährstoff ist, bei dem "nur auf Kalorien achten" am ehesten zu wenig ist – und weil sich der Bedarf mit der Lebensphase deutlich verändert. Die International Society of Sports Nutrition empfiehlt aktiven Frauen 1,6–2,2 g Protein pro Kilogramm Körpergewicht, mit dem oberen Bereich (1,8–2,0 g/kg) speziell für peri- und postmenopausale Frauen – weil der sinkende Östrogenspiegel eine sogenannte anabole Resistenz der Muskulatur mit sich bringt, also mehr Protein nötig ist, um denselben Muskelerhalt wie zuvor zu erreichen. Rhythmus setzt deshalb 1,7 g/kg in den Aufbaujahren und rund um eine Schwangerschaft an, 1,9 g/kg in der Perimenopause und 2,0 g/kg in der Menopause. Kohlenhydrate und Fett werden nicht separat vorgegeben – die Idee ist, dass sich diese über die vorgeschlagenen, bereits phasenspezifisch ausbalancierten Rezepte von selbst füllen.',
    },
    {
      q: "Was hat es mit dem Blueprint-inspirierten Supplement-Stack auf sich?",
      a: "Die Auswahl orientiert sich am Blueprint-Protokoll von Bryan Johnson – dem ursprünglichen Grundgedanken hinter Rhythmus – und überträgt dessen Ansatz einer auf Langlebigkeit ausgerichteten Supplement-Einnahme auf diese App. Rhythmus nennt dabei keine Marke, verlinkt keinen Händler und verkauft nichts; es stehen nur Wirkstoffe und Mengen da. Auf deine Liste kommt davon nur, was du selbst übernimmst. Welches Präparat du nimmst und wo du es kaufst, entscheidest du. Die Mengenangaben sind nicht unabhängig laboranalysiert – vor Einnahme immer das Etikett deines Präparats prüfen.",
    },
    {
      q: "Ist das, was Rhythmus vorschlägt, medizinischer Rat?",
      a: "Nein. Alle Angaben zu Training, Ernährung, Kalorien- und Proteinzielen sowie Supplementen sind allgemeine Orientierung auf Basis öffentlich zugänglicher Forschung – keine individuelle medizinische, ernährungsmedizinische oder trainingswissenschaftliche Beratung. Bei bestehenden Erkrankungen, Schwangerschaft, Kinderwunsch, Wechseljahresbeschwerden oder vor der Einnahme neuer Supplemente solltest du das immer mit einer Ärztin oder einem Arzt besprechen, idealerweise mit Blutbild.",
    },
    {
      q: "Was passiert mit meinen Daten?",
      a: "Deine Daten sind privat und nur für dich sichtbar – es findet kein Tracking und keine Analyse-Software statt. Details dazu in der ",
      link: { to: "/datenschutz", label: "Datenschutzerklärung" },
      aAfter: ".",
    },
    {
      q: "Ist Rhythmus kostenlos?",
      a: "Ja, komplett. Rhythmus ist ein unverkäufliches Liebhaberprojekt ohne Bezahlmodell und ohne Werbung.",
    },
  ],

  knowledgeHeading: "Zum Weiterlesen",
  knowledgeTitle: "Wissen",
  knowledgeText:
    "Ausführliche Artikel zu Zyklus, Training und Ernährung – Eisenbedarf, Heißhunger vor der Periode, Trainieren während der Blutung, Kalorienbedarf. Mit denselben Quellen, die auch in der App stehen.",
  knowledgeLinkLabel: "Alle Artikel ansehen →",

  sourcesHeading: "Wissenschaftliche Quellen",
  sourcesIntro:
    "Diese Quellen tragen die Gesundheits- und Ernährungsangaben in der App. Jeder Verweis führt direkt zur Studie oder zum Merkblatt.",
  sourcesNote: "Stand: ",
  sourcesNoteAfter: ". Diese Übersicht wird bei neuen Erkenntnissen aktualisiert.",
  dateLocale: "de-DE",

  contactHeading: "Kontakt",
  contactText: "Fragen, Fehler oder Wünsche? Schreib uns: ",
};

const EN: HelpContent = {
  backLabel: "← Back",
  title: "Help & FAQ",
  subtitle: "How Rhythmus works, why it is built the way it is, and what research it rests on.",

  phasesHeading: "The four cycle phases",
  phasesIntro:
    "Every recommendation in Rhythmus follows these four phases. The exact days shift with your own cycle length — the description below assumes a typical ~28-day cycle.",
  phaseDays: {
    menstruation: "usually days 1–5",
    follikel: "right after your period until shortly before ovulation",
    ovulation: "usually around day 14, give or take a few days",
    luteal: "from ovulation to the next period, usually ~12–14 days",
  },
  phaseText: {
    menstruation:
      "Oestrogen and progesterone are at their lowest and the uterine lining is shed — this is the period itself. Many women feel their energy and strength at their lowest during this phase.",
    follikel:
      "A follicle matures and oestrogen rises steadily. This phase varies most in length — a shorter or longer cycle mainly shifts this phase, not the luteal one. Many women notice energy and motivation picking up.",
    ovulation:
      "Oestrogen peaks and an LH surge triggers ovulation — the egg is released. Often described as the phase of highest performance; how noticeable that actually is differs from woman to woman (see the FAQ below).",
    luteal:
      "Progesterone rises after ovulation and dominates the second half of the cycle. Across cycles this phase is far more constant in length than the follicular phase — which is why Rhythmus counts ovulation backwards from the next period. If no fertilisation occurs, both hormones drop towards the end — the days just before the period (PMS) feel noticeably different for many women.",
  },
  phasesOutro: "Detailed training and nutrition recommendations for each phase are on the ",
  phasesLinkLabel: "Cycle page",
  phasesOutroAfter: " — tap a phase there for details.",

  howHeading: "How it works",
  how: [
    {
      title: "Logging your period",
      text: 'On the Today or Cycle page: tap "Period starts today" when your period begins, and "Period ended today" when it is over. Past entries can be added or corrected in the calendar. Once at least two period starts are recorded, Rhythmus calculates your average cycle length and period duration from your own history — the values in the settings are only the starting point until there is enough data.',
    },
    {
      title: "Energy check-in",
      text: "Note daily on the Today page how you feel (low / okay / good). If you feel low on a training day, Rhythmus automatically suggests a gentler alternative — you can still show the planned workout at any time.",
    },
    {
      title: "Logging workouts",
      text: 'Enter weight and reps per set for each exercise — on the Today page for that day\'s workout, or on the Training page for any weekday. Entries can be tapped and removed again. On the Training page every weekday can also be renamed and filled with your own exercises ("Edit exercises") — for example if you prefer swimming or football over strength training.',
    },
    {
      title: "Nutrition & your own recipes",
      text: 'The Nutrition page suggests three recipe ideas matched to your current phase, scaled to your calorie target. They are suggestions, not instructions: spices, salt and oil are deliberately missing from the ingredient lists, and you can swap and add whatever you like. Via "+ Add favourite dish" you save your own recipes, which stay visible regardless of phase and season. The "Shopping" tab holds a shopping list assembled automatically from the ingredients of your daily suggestions — your own items can be added manually and ticked off individually.',
    },
    {
      title: "Supplements",
      text: 'At the top it explains why a blood test comes before any supplement. Below that is your list: it starts empty and holds only what you add yourself or adopt from the Blueprint protocol. There you tick off what you have taken and can change dose and note. Further down, the entries of the protocol are listed for reference — brand-neutral, with no product names and no links to a retailer. Nothing on this page follows your cycle phase automatically.',
    },
    {
      title: "Symptoms",
      text: 'In the "Symptoms" tab on the Cycle page you can tick daily what you notice (headache, fatigue, cramps, cravings, good mood) — independent of the energy check-in and entirely optional.',
    },
    {
      title: "Reminders, language & appearance",
      text: "The settings let you choose what Rhythmus should remind you of on the home screen (energy check-in, training day, supplements), switch between German, English and Spanish as well as light and dark, and maintain your body and training data.",
    },
    {
      title: "Installing the app on your phone",
      text: 'Rhythmus can be installed like a native app: in the browser menu choose "Add to Home Screen" (iPhone) or "Install app" (Android). Rhythmus then starts straight from the home screen, with its own icon.',
    },
  ],

  faqHeading: "Frequently asked questions",
  faq: [
    {
      q: "Why does Rhythmus adapt to my cycle?",
      a: 'Hormone levels change noticeably over the course of the cycle, and many women report differences in energy, strength and mood between the phases — that is the founding idea behind Rhythmus. The scientific evidence on actual performance differences is mixed, however (see the next question) — which is why Rhythmus deliberately combines the phase recommendation with your daily energy check-in: if you feel weaker regardless of the "expected" phase, the app still suggests a gentler alternative.',
    },
    {
      q: "Does that mean my performance really is worse in certain phases?",
      a: "Not necessarily. Recent systematic reviews (2024/2025) largely conclude that hormonal fluctuations across the cycle affect athletic performance little or not at all on average — individual studies find small differences in flexibility (ovulatory phase), aerobic and anaerobic capacity, and perceived muscle soreness (menstrual and premenstrual phase), but the results are inconsistent and study quality varies widely. A McMaster study, for instance, found no measurable difference in muscle growth between cycle phases. Rhythmus therefore treats the phase recommendations as a rough framework and a prompt for self-observation, not as a physiological law.",
    },
    {
      q: "How reliable is the phase and ovulation prediction?",
      a: 'Rhythmus uses the widely used calendar method: ovulation is anchored 14 days before the next expected period, because the luteal phase (the time between ovulation and the period) is experientially far more constant across cycles than the time before it. This is the same basis other cycle apps use. Worth knowing: calendar methods are estimates — studies show that even in a "classic" 28-day cycle, only a fraction of women actually ovulate exactly on day 14. The more of your own period data you enter, the more accurate the calculation becomes, because it then follows your real history instead of a blanket average. With hormonal contraception, an irregular cycle or during perimenopause, the prediction is inherently less reliable.',
    },
    {
      q: "Where does my calorie target come from?",
      a: "From the Mifflin-St Jeor equation — one of the best-studied estimation formulas for basal metabolic rate, and on average the most accurate in validation studies of healthy adults. The basal rate is scaled by your activity factor (from training days and intensity) and adjusted slightly according to your target weight. Like every formula this is an estimate, not a measurement — with pronounced over- or underweight or particular health conditions, the deviation can be larger.",
    },
    {
      q: "Why is only protein given as an individual macronutrient, not carbohydrates or fat?",
      a: 'Because protein is the nutrient where "just watch the calories" most easily falls short — and because the requirement changes markedly with life stage. The International Society of Sports Nutrition recommends 1.6–2.2 g of protein per kilogram of body weight for active women, with the upper range (1.8–2.0 g/kg) specifically for peri- and postmenopausal women, because falling oestrogen brings a so-called anabolic resistance of the muscle, meaning more protein is needed to maintain the same muscle as before. Rhythmus therefore uses 1.7 g/kg in the building years and around pregnancy, 1.9 g/kg in perimenopause and 2.0 g/kg in menopause. Carbohydrates and fat are not prescribed separately — the idea is that they fall into place through the suggested recipes, which are already balanced per phase.',
    },
    {
      q: "What is the Blueprint-inspired supplement stack about?",
      a: "The selection follows the Blueprint protocol by Bryan Johnson — the original founding idea behind Rhythmus — and carries its approach of longevity-oriented supplementation into this app. Rhythmus names no brand, links to no retailer and sells nothing; all you see are active ingredients and amounts. Only what you adopt yourself ends up on your list. Which preparation you take, and where you buy it, is your decision. The amounts are not independently lab-tested — always check the label of your own product before taking anything.",
    },
    {
      q: "Is what Rhythmus suggests medical advice?",
      a: "No. All information on training, nutrition, calorie and protein targets and supplements is general orientation based on publicly available research — not individual medical, dietary or sports-science advice. With existing conditions, pregnancy, plans to conceive, menopausal symptoms, or before taking new supplements, always discuss it with a doctor, ideally with blood work.",
    },
    {
      q: "What happens to my data?",
      a: "Your data is private and visible only to you — there is no tracking and no analytics software. Details are in the ",
      link: { to: "/datenschutz", label: "privacy policy" },
      aAfter: ".",
    },
    {
      q: "Is Rhythmus free?",
      a: "Yes, entirely. Rhythmus is a non-commercial passion project with no payment model and no advertising.",
    },
  ],

  knowledgeHeading: "Further reading",
  knowledgeTitle: "Knowledge",
  knowledgeText:
    "In-depth articles on the cycle, training and nutrition — iron needs, cravings before your period, training while bleeding, calorie needs. Built on the same sources as the app. Written in German.",
  knowledgeLinkLabel: "See all articles →",

  sourcesHeading: "Scientific sources",
  sourcesIntro:
    "These sources support the health and nutrition information in the app. Every reference links straight to the study or fact sheet.",
  sourcesNote: "As of ",
  sourcesNoteAfter: ". This overview is updated as new findings emerge.",
  dateLocale: "en-US",

  contactHeading: "Contact",
  contactText: "Questions, bugs or wishes? Write to us: ",
};

const ES: HelpContent = {
  backLabel: "← Atrás",
  title: "Ayuda y preguntas frecuentes",
  subtitle: "Cómo funciona Rhythmus, por qué está construida así y en qué base científica se apoya.",

  phasesHeading: "Las cuatro fases del ciclo",
  phasesIntro:
    "Todas las recomendaciones de Rhythmus siguen estas cuatro fases. Los días exactos se desplazan con la duración de tu propio ciclo — la descripción de abajo parte de un ciclo típico de unos 28 días.",
  phaseDays: {
    menstruation: "normalmente días 1–5",
    follikel: "justo después de la regla hasta poco antes de la ovulación",
    ovulation: "normalmente alrededor del día 14, más o menos unos días",
    luteal: "desde la ovulación hasta la siguiente regla, normalmente unos 12–14 días",
  },
  phaseText: {
    menstruation:
      "El estrógeno y la progesterona están en su punto más bajo y se desprende el endometrio — eso es la regla en sí. Muchas mujeres notan aquí su energía y su fuerza en el punto más bajo.",
    follikel:
      "Madura un folículo y el estrógeno sube de forma continua. Esta es la fase más variable en duración — un ciclo más corto o más largo desplaza sobre todo esta fase, no la lútea. Muchas mujeres notan cómo suben la energía y la motivación.",
    ovulation:
      "El estrógeno alcanza su máximo y un pico de LH desencadena la ovulación — se libera el óvulo. Se describe a menudo como la fase de mayor rendimiento; hasta qué punto se nota de verdad varía de una mujer a otra (ver las preguntas frecuentes más abajo).",
    luteal:
      "La progesterona sube tras la ovulación y domina la segunda mitad del ciclo. De un ciclo a otro, esta fase es bastante más constante en duración que la folicular — por eso Rhythmus calcula la ovulación hacia atrás desde la siguiente regla. Si no hay fecundación, ambas hormonas caen hacia el final — los días justo antes de la regla (SPM) se sienten distintos para muchas mujeres.",
  },
  phasesOutro: "Encontrarás recomendaciones detalladas de entrenamiento y nutrición por fase en la ",
  phasesLinkLabel: "página del ciclo",
  phasesOutroAfter: " — toca allí una fase para ver los detalles.",

  howHeading: "Así funciona",
  how: [
    {
      title: "Registrar la regla",
      text: 'En la página Hoy o Ciclo: toca "La regla empieza hoy" cuando te venga y "La regla ha terminado hoy" cuando se acabe. Los registros pasados se pueden añadir o corregir en el calendario. En cuanto haya al menos dos inicios de regla registrados, Rhythmus calcula sola la duración media de tu ciclo y de tu regla a partir de tu propio historial — los valores de los ajustes son solo el punto de partida mientras no haya datos suficientes.',
    },
    {
      title: "Registro de energía",
      text: "Indica cada día en la página Hoy cómo te encuentras (baja / regular / bien). Si te sientes baja en un día de entrenamiento, Rhythmus propone automáticamente una alternativa más suave — y aun así puedes mostrar el entrenamiento previsto cuando quieras.",
    },
    {
      title: "Registrar el entrenamiento",
      text: 'Anota el peso y las repeticiones de cada serie en cada ejercicio — en la página Hoy para el entrenamiento del día, o en la página de Entrenamiento para cualquier día de la semana. Los registros se pueden tocar y volver a quitar. En la página de Entrenamiento también puedes renombrar cada día y llenarlo con tus propios ejercicios ("Editar ejercicios") — por ejemplo si prefieres nadar o jugar al fútbol en vez de hacer fuerza.',
    },
    {
      title: "Nutrición y recetas propias",
      text: 'La página de Nutrición te propone tres ideas de recetas acordes a tu fase actual, ajustadas a tu objetivo calórico. Son sugerencias, no instrucciones: las especias, la sal y el aceite no aparecen en las listas de ingredientes a propósito, y puedes cambiar y añadir lo que quieras. Con "+ Añadir plato favorito" guardas tus propias recetas, que se mantienen visibles al margen de la fase y la estación. En la pestaña "Compra" encontrarás una lista elaborada automáticamente con los ingredientes de tus sugerencias del día — puedes añadir artículos propios a mano y marcarlos uno a uno.',
    },
    {
      title: "Suplementos",
      text: 'Arriba se explica por qué la analítica va antes que cualquier suplemento. Debajo está tu lista: empieza vacía y solo contiene lo que añades tú o adoptas del protocolo Blueprint. Ahí marcas lo que has tomado y puedes cambiar dosis y nota. Más abajo aparecen las entradas del protocolo para consultar — sin marcas y sin enlaces a ninguna tienda. Nada en esta página se ajusta automáticamente a tu fase del ciclo.',
    },
    {
      title: "Síntomas",
      text: 'En la pestaña "Síntomas" de la página del ciclo puedes marcar cada día lo que notes (dolor de cabeza, cansancio, calambres, antojos, buen ánimo) — al margen del registro de energía y de forma totalmente voluntaria.',
    },
    {
      title: "Recordatorios, idioma y apariencia",
      text: "En los ajustes puedes decidir de qué quieres que Rhythmus te avise en la pantalla de inicio (registro de energía, día de entrenamiento, suplementos), cambiar entre alemán, inglés y español y entre claro y oscuro, y mantener tus datos corporales y de entrenamiento.",
    },
    {
      title: "Instalar la app en el móvil",
      text: 'Rhythmus se puede instalar como una app nativa: en el menú del navegador elige "Añadir a pantalla de inicio" (iPhone) o "Instalar app" (Android). Después Rhythmus arranca directamente desde la pantalla de inicio, con su propio icono.',
    },
  ],

  faqHeading: "Preguntas frecuentes",
  faq: [
    {
      q: "¿Por qué Rhythmus se adapta a mi ciclo?",
      a: 'Los niveles hormonales cambian de forma perceptible a lo largo del ciclo, y muchas mujeres refieren diferencias de energía, fuerza y ánimo entre las fases — esa es la idea de partida de Rhythmus. Ahora bien, la evidencia científica sobre diferencias reales de rendimiento no es homogénea (ver la siguiente pregunta) — por eso Rhythmus combina a propósito la recomendación por fase con tu registro diario de energía: si te sientes más floja al margen de la fase "esperada", la app te propone igualmente una alternativa más suave.',
    },
    {
      q: "¿Significa eso que mi rendimiento es realmente peor en ciertas fases?",
      a: "No necesariamente. Las revisiones sistemáticas recientes (2024/2025) concluyen mayoritariamente que las oscilaciones hormonales del ciclo influyen poco o nada en el rendimiento deportivo de media — algunos estudios encuentran pequeñas diferencias en flexibilidad (fase ovulatoria), capacidad aeróbica y anaeróbica y percepción de agujetas (fase menstrual y premenstrual), pero los resultados son dispares y la calidad de los estudios varía mucho. Un estudio de McMaster, por ejemplo, no halló ninguna diferencia medible en el desarrollo muscular entre fases. Por eso Rhythmus entiende las recomendaciones por fase como un marco aproximado y un estímulo para observarte, no como una ley fisiológica.",
    },
    {
      q: "¿Hasta qué punto es fiable la predicción de fase y ovulación?",
      a: 'Rhythmus usa el extendido método del calendario: la ovulación se ancla 14 días antes de la siguiente regla prevista, porque la fase lútea (el tiempo entre la ovulación y la regla) es, por experiencia, bastante más constante de un ciclo a otro que el tramo anterior. Es la misma base que emplean otras apps de ciclo. Conviene saberlo: los métodos de calendario son estimaciones — los estudios muestran que, incluso en un ciclo "clásico" de 28 días, solo en una parte de las mujeres la ovulación cae exactamente en el día 14. Cuantos más datos propios de regla introduzcas, más precisa será la cuenta, porque entonces se guía por tu historial real y no por una media general. Con anticoncepción hormonal, un ciclo irregular o en la perimenopausia, la predicción es de por sí menos fiable.',
    },
    {
      q: "¿De dónde sale mi objetivo calórico?",
      a: "De la fórmula de Mifflin-St Jeor — una de las fórmulas de estimación del metabolismo basal mejor estudiadas y, de media, la más precisa en los estudios de validación con adultos sanos. El metabolismo basal se escala con tu factor de actividad (a partir de días e intensidad de entrenamiento) y se ajusta ligeramente según tu peso objetivo. Como toda fórmula, es una estimación y no una medición — con sobrepeso o bajo peso marcados, o con circunstancias de salud particulares, la desviación puede ser mayor.",
    },
    {
      q: "¿Por qué solo se indica la proteína como macronutriente y no los carbohidratos o las grasas?",
      a: 'Porque la proteína es el nutriente en el que "fijarse solo en las calorías" se queda corto más fácilmente — y porque la necesidad cambia bastante con la etapa vital. La International Society of Sports Nutrition recomienda a las mujeres activas entre 1,6 y 2,2 g de proteína por kilo de peso corporal, con el rango alto (1,8–2,0 g/kg) específicamente para mujeres peri y posmenopáusicas, porque la caída del estrógeno trae consigo una llamada resistencia anabólica del músculo: hace falta más proteína para mantener la misma masa que antes. Por eso Rhythmus fija 1,7 g/kg en los años de construcción y en torno a un embarazo, 1,9 g/kg en la perimenopausia y 2,0 g/kg en la menopausia. Los carbohidratos y las grasas no se prescriben aparte — la idea es que se cubran solos a través de las recetas propuestas, ya equilibradas por fase.',
    },
    {
      q: "¿Qué hay detrás de la pauta de suplementos inspirada en Blueprint?",
      a: "La selección se orienta en el protocolo Blueprint de Bryan Johnson — la idea original que hay detrás de Rhythmus — y traslada a esta app su enfoque de una suplementación orientada a la longevidad. Rhythmus no nombra ninguna marca, no enlaza a ninguna tienda y no vende nada; solo aparecen principios activos y cantidades. A tu lista solo pasa lo que adoptas tú. Qué preparado tomas y dónde lo compras lo decides tú. Las cantidades no están analizadas en un laboratorio independiente — antes de tomar nada, revisa siempre la etiqueta de tu producto.",
    },
    {
      q: "¿Lo que propone Rhythmus es consejo médico?",
      a: "No. Toda la información sobre entrenamiento, nutrición, objetivos de calorías y proteína y suplementos es orientación general basada en investigación de acceso público — no es asesoramiento médico, nutricional ni deportivo individual. Con enfermedades existentes, embarazo, búsqueda de embarazo, molestias de la menopausia o antes de tomar suplementos nuevos, coméntalo siempre con tu médica o médico, idealmente con una analítica.",
    },
    {
      q: "¿Qué pasa con mis datos?",
      a: "Tus datos son privados y solo tú puedes verlos — no hay seguimiento ni software de análisis. Los detalles están en la ",
      link: { to: "/datenschutz", label: "política de privacidad" },
      aAfter: ".",
    },
    {
      q: "¿Rhythmus es gratis?",
      a: "Sí, del todo. Rhythmus es un proyecto personal sin ánimo de lucro, sin modelo de pago y sin publicidad.",
    },
  ],

  knowledgeHeading: "Para seguir leyendo",
  knowledgeTitle: "Conocimiento",
  knowledgeText:
    "Artículos a fondo sobre el ciclo, el entrenamiento y la alimentación — hierro, antojos antes de la regla, entrenar con la regla, necesidades calóricas. Con las mismas fuentes que la app. Escritos en alemán.",
  knowledgeLinkLabel: "Ver todos los artículos →",

  sourcesHeading: "Fuentes científicas",
  sourcesIntro:
    "Estas fuentes respaldan la información de salud y nutrición de la app. Cada referencia lleva directamente al estudio o a la ficha.",
  sourcesNote: "Actualizado el ",
  sourcesNoteAfter: ". Esta panorámica se actualiza cuando aparecen nuevos hallazgos.",
  dateLocale: "es-ES",

  contactHeading: "Contacto",
  contactText: "¿Preguntas, fallos o deseos? Escríbenos: ",
};

export const HELP_CONTENT: Record<Language, HelpContent> = { de: DE, en: EN, es: ES };
