import { addDays, differenceInCalendarDays, format } from "date-fns";
import { parseLocalDateKey } from "./cycle";
import type { Zyklusbericht } from "./zyklusbericht";
import type { Language, PeriodLog, SymptomId, SymptomLog } from "./types";
import { WECHSELJAHRE_IDS } from "./symptoms";
import { blutungenSeit } from "./ohnePeriode";

/**
 * "Termin vorbereiten" (USP-Plan, Punkt 5): Fragen für das Arztgespräch.
 *
 * Rhythmus stellt keine Diagnose und deutet nichts. Diese Datei tut genau
 * eines: Sie vergleicht die eigenen Einträge mit Schwellen, die unsere Artikel
 * mit Quelle nennen – etwa "Zyklen kürzer als 21 oder länger als 35 Tage über
 * mehrere Monate" –, und schlägt dazu Fragen vor. Jeder Anlass verweist auf
 * den Artikel, in dem die Schwelle belegt ist; `terminFragen.test.ts` prüft,
 * dass die Quellen dort stehen.
 *
 * Ein Anlass heißt "darüber lohnt es sich zu sprechen", nicht "auffällig".
 *
 * Seit 1.8.1 nennen Hinweise und Fragen keine Krankheiten mehr (etwa
 * Endometriose oder Gerinnungsstörung). Sie stehen in den verlinkten Artikeln als
 * allgemeine Information; neben den eigenen Daten einer Person würden sie wie
 * eine Bewertung wirken. `terminFragen.test.ts` hält das fest.
 */

export type AnlassId =
  | "zykluslaenge"
  | "periode_aus"
  | "blutung"
  | "kraempfe"
  | "muedigkeit"
  | "stimmung"
  // Perimenopause-Modus (nur in den Lebensphasen Perimenopause und Menopause)
  | "peri_beschwerden"
  | "peri_blutung_staerker"
  | "peri_blutung_nach_pause"
  | "peri_frueh"
  // Modus ohne Periode (`lib/ohnePeriode.ts`)
  | "blutung_ohne_periode";

export interface Anlass {
  id: AnlassId;
  /** Deutscher Slug des Artikels mit der belegten Schwelle. */
  artikel: string;
  quellen: string[];
  titel: string;
  /** Was die eigenen Einträge zeigen, mit Zahlen. */
  beobachtung: string;
  /** Was die Quelle dazu sagt. */
  hinweis: string;
  fragen: string[];
}

export const ANLASS_QUELLEN: Record<AnlassId, { artikel: string; quellen: string[] }> = {
  zykluslaenge: { artikel: "wie-lang-ist-ein-normaler-zyklus", quellen: ["acogCycle"] },
  periode_aus: { artikel: "periode-bleibt-aus-sport", quellen: ["nhsMissedPeriods", "sims2023"] },
  blutung: { artikel: "starke-regelblutung-wann-zu-viel", quellen: ["nhsHeavyPeriods", "munro2023", "comishen2025"] },
  kraempfe: { artikel: "endometriose-symptome-diagnose", quellen: ["whoEndometriose", "burghaus2026"] },
  muedigkeit: { artikel: "eisenmangel-ohne-blutarmut", quellen: ["pasricha2021", "galetti2021"] },
  stimmung: { artikel: "pmds-mehr-als-pms", quellen: ["reilly2024", "nolan2022"] },
  peri_beschwerden: { artikel: "perimenopause-anzeichen", quellen: ["nhsMenopauseSymptome", "lumsden2025", "nhsMenopause"] },
  peri_blutung_staerker: { artikel: "perimenopause-anzeichen", quellen: ["nhsMenopause"] },
  peri_blutung_nach_pause: { artikel: "perimenopause-anzeichen", quellen: ["nhsMenopause"] },
  peri_frueh: { artikel: "perimenopause-anzeichen", quellen: ["nhsEarlyMenopause"] },
  blutung_ohne_periode: { artikel: "nach-der-menopause", quellen: ["nhsPostmenopausalBleeding", "clarke2018"] },
};

/** Tage ohne Periode, nach denen eine neue Blutung abgeklärt gehört (zwölf Monate). */
export const TAGE_PAUSE = 365;
/** Fenster und Mindestzahl für "Beschwerden, die belasten". */
const PERI_FENSTER = 60;
const PERI_MIN_TAGE = 10;

/** Ab so vielen Tagen ohne neue Periode (drei Monate). */
export const TAGE_AUSGEBLIEBEN = 90;
const STIMMUNG: SymptomId[] = ["gereizt", "niedergeschlagen", "aengstlich"];

type Texte = {
  [K in AnlassId]: {
    titel: string;
    beobachtung: (w: Record<string, number>) => string;
    hinweis: string;
    fragen: (w: Record<string, number>) => string[];
  };
};

const DE: Texte = {
  zykluslaenge: {
    titel: "Zykluslänge außerhalb von 21 bis 35 Tagen",
    beobachtung: (w) => `${w.k} von ${w.n} Zyklen lagen außerhalb von 21 bis 35 Tagen (kürzester ${w.min}, längster ${w.max} Tage).`,
    hinweis: "Zyklen kürzer als 21 oder länger als 35 Tage über mehrere Monate sind ein Grund, das ärztlich einordnen zu lassen.",
    fragen: (w) => [`Meine Zyklen dauern zwischen ${w.min} und ${w.max} Tagen. Sollten wir das abklären?`, "Welche Untersuchungen wären dafür sinnvoll?"],
  },
  periode_aus: {
    titel: "Periode seit mehr als drei Monaten nicht eingetragen",
    beobachtung: (w) => `Die letzte eingetragene Periode begann vor ${w.tage} Tagen. Falls du seitdem nur nichts eingetragen hast, trifft das nicht zu.`,
    hinweis: "Bleibt die Periode drei Monate oder länger aus, gehört das in die gynäkologische Praxis, auch wenn du dich gut fühlst. Als häufige Ursachen nennt der NHS zuerst eine Schwangerschaft, außerdem Stress, starken Gewichtsverlust, zu viel Training und hormonelle Verhütung.",
    fragen: () => [
      "Woran kann es liegen, dass meine Periode ausbleibt?",
      "Kann es mit meinem Training zusammenhängen oder damit, dass ich zu wenig esse?",
      "Spielt das für meine Knochen eine Rolle?",
    ],
  },
  blutung: {
    titel: "Lange oder starke Blutungen",
    beobachtung: (w) =>
      [
        w.lang ? `${w.lang} von ${w.mitPeriode} Perioden dauerten länger als sieben Tage.` : "",
        w.stark ? `In ${w.stark} Zyklen hast du die Blutung als „stark“ eingetragen.` : "",
      ]
        .filter(Boolean)
        .join(" "),
    hinweis: "Eine Periode über sieben Tage zählt der NHS zu den Anzeichen einer starken Blutung. Starke Blutungen werden oft als normal abgetan, dabei lässt sich ärztlich klären, woher sie kommen.",
    fragen: () => [
      "Woran könnte die starke Blutung liegen, und was sollten wir untersuchen?",
      "Können wir mein Ferritin bestimmen, nicht nur das Blutbild?",
      "Welche Behandlungen kämen infrage, falls die Blutung mich einschränkt?",
    ],
  },
  kraempfe: {
    titel: "Regelmäßig Krämpfe",
    beobachtung: (w) => `Krämpfe hast du in ${w.k} von ${w.n} Zyklen eingetragen, im Schnitt an ${w.tage} Tagen pro Zyklus.`,
    hinweis: "Wie stark sie sind, weißt nur du. Werfen sie dich regelmäßig aus Schule, Arbeit oder Training oder reichen Schmerzmittel nicht, ist das kein normales Maß. Das darfst du in der Praxis genau so sagen.",
    fragen: () => [
      "Woran könnten die Schmerzen liegen, und was lässt sich untersuchen?",
      "Was kann ich tun, wenn Schmerzmittel nicht reichen?",
    ],
  },
  muedigkeit: {
    titel: "Häufig müde",
    beobachtung: (w) => `Müdigkeit hast du an ${w.tage} Tagen eingetragen, in ${w.k} von ${w.n} Zyklen.`,
    hinweis: "Müdigkeit hat viele mögliche Ursachen. Manche lassen sich im Blut messen, und ein normales Blutbild zeigt nicht alle davon.",
    fragen: () => [
      "Welche Blutwerte wären bei mir sinnvoll, zum Beispiel das Ferritin?",
      "Welche Grenze verwendet das Labor, und was bedeutet mein Wert?",
    ],
  },
  stimmung: {
    titel: "Stimmungstiefs vor der Periode",
    beobachtung: (w) => `In ${w.k} von ${w.n} Zyklen hast du in der Woche vor der Periode „gereizt“, „niedergeschlagen“ oder „ängstlich“ eingetragen.`,
    hinweis: "Ob hinter Stimmungstiefs vor der Periode mehr steckt, klärt sich erst mit einem ausführlicheren Tagebuch über mindestens zwei Zyklen; die Auswahl in Rhythmus ist dafür zu klein. Bleiben die Beschwerden auch nach der Periode, lohnt es sich, auch das anzusprechen.",
    fragen: () => [
      "Wäre ein ausführlicheres Symptomtagebuch für mich sinnvoll?",
      "Was kann hinter Stimmungstiefs vor der Periode stecken?",
      "Welche Unterstützung gibt es?",
    ],
  },
  peri_beschwerden: {
    titel: "Wechseljahres-Beschwerden",
    beobachtung: (w) => `In den letzten ${w.fenster} Tagen hast du an ${w.tage} Tagen Anzeichen aus der Gruppe „Wechseljahre“ eingetragen.`,
    hinweis: "Nach der europäischen Leitlinie von 2025 hat etwa jede vierte Frau belastende Beschwerden. Behandlungen gibt es mit und ohne Hormone; welche passt, ist eine ärztliche Entscheidung.",
    fragen: () => [
      "Welche Behandlungen mit und ohne Hormone kämen für mich infrage?",
      "Was hilft bei den Beschwerden, die mich am meisten stören?",
      "Brauche ich noch Verhütung, und wie lange?",
    ],
  },
  peri_blutung_staerker: {
    titel: "Blutungen werden länger statt kürzer",
    beobachtung: (w) => `Deine letzten beiden Perioden dauerten ${w.a} und ${w.b} Tage, die davor höchstens ${w.max}.`,
    hinweis: "Werden die Blutungen in der Perimenopause stärker statt schwächer, ist das ein Grund, ärztlich nachzufragen.",
    fragen: () => ["Meine Blutungen werden länger statt kürzer. Sollten wir das abklären?", "Können wir mein Ferritin bestimmen?"],
  },
  peri_blutung_nach_pause: {
    titel: "Blutung nach mehr als zwölf Monaten Pause",
    beobachtung: (w) => `Zwischen zwei eingetragenen Perioden liegen bei dir ${w.tage} Tage. Falls du dazwischen nur nichts eingetragen hast, trifft das nicht zu.`,
    hinweis: "Wer zwölf Monate oder länger keine Periode hatte und wieder blutet, sollte das ärztlich abklären lassen, auch wenn es meist harmlos ist.",
    fragen: () => [
      "Ich hatte über ein Jahr keine Periode und habe wieder geblutet. Was sollten wir untersuchen?",
    ],
  },
  blutung_ohne_periode: {
    titel: "Blutung, obwohl du keine Periode mehr hast",
    beobachtung: (w) => `Du hast angegeben, keine Periode mehr zu haben, und danach eine Blutung eingetragen, zuletzt ${w.tage === 0 ? "heute" : `vor ${w.tage} ${w.tage === 1 ? "Tag" : "Tagen"}`}.`,
    hinweis: "Nach der Menopause soll jede Blutung ärztlich abgeklärt werden, auch wenn es wenig war oder nur einmal (NHS). Meist ist es harmlos. Hast du aus einem anderen Grund keine Periode, etwa wegen Verhütung, sprich die Blutung trotzdem an.",
    fragen: () => ["Ich habe keine Periode mehr und hatte eine Blutung. Was sollten wir untersuchen?"],
  },
  peri_frueh: {
    titel: "Wechseljahre vor 45",
    beobachtung: (w) => `Du bist ${w.alter} und hast als Lebensphase Perimenopause oder Menopause eingestellt.`,
    hinweis: "Beginnen die Wechseljahre vor 45, rät der NHS zu einem ärztlichen Gespräch, weil das Folgen für Knochen und Herz haben kann.",
    fragen: () => [
      "Was bedeutet es, wenn die Wechseljahre bei mir so früh beginnen?",
      "Was heißt das für meine Knochen und mein Herz, und was kann ich tun?",
    ],
  },
};

const EN: Texte = {
  zykluslaenge: {
    titel: "Cycle length outside 21 to 35 days",
    beobachtung: (w) => `${w.k} of ${w.n} cycles were outside 21 to 35 days (shortest ${w.min}, longest ${w.max} days).`,
    hinweis: "Cycles shorter than 21 or longer than 35 days over several months are a reason to have a doctor look at it.",
    fragen: (w) => [`My cycles last between ${w.min} and ${w.max} days. Should we look into that?`, "Which tests would make sense?"],
  },
  periode_aus: {
    titel: "No period logged for more than three months",
    beobachtung: (w) => `Your last logged period started ${w.tage} days ago. If you just haven't logged anything since, this doesn't apply.`,
    hinweis: "If your period has been absent for three months or longer, see a gynaecologist, even if you feel fine. The NHS lists pregnancy first among common causes, along with stress, significant weight loss, too much exercise and hormonal contraception.",
    fragen: () => [
      "Why might my period have stopped?",
      "Could it be related to my training, or to not eating enough?",
      "Does this matter for my bones?",
    ],
  },
  blutung: {
    titel: "Long or heavy bleeding",
    beobachtung: (w) =>
      [
        w.lang ? `${w.lang} of ${w.mitPeriode} periods lasted longer than seven days.` : "",
        w.stark ? `In ${w.stark} cycles you logged your bleeding as “heavy”.` : "",
      ]
        .filter(Boolean)
        .join(" "),
    hinweis: "The NHS counts a period lasting more than seven days as a sign of heavy bleeding. Heavy periods are often brushed off as normal, even though a doctor can find out where they come from.",
    fragen: () => [
      "What could be causing the heavy bleeding, and what should we check?",
      "Can we check my ferritin, not just my blood count?",
      "What treatments are there if the bleeding affects my daily life?",
    ],
  },
  kraempfe: {
    titel: "Regular cramps",
    beobachtung: (w) => `You logged cramps in ${w.k} of ${w.n} cycles, on ${w.tage} days per cycle on average.`,
    hinweis: "Only you know how bad they are. If they regularly keep you from school, work or training, or painkillers don't help, that's not a normal amount. You can say exactly that at your appointment.",
    fragen: () => [
      "What could be causing the pain, and what can be checked?",
      "What can I do if painkillers don't help?",
    ],
  },
  muedigkeit: {
    titel: "Often tired",
    beobachtung: (w) => `You logged tiredness on ${w.tage} days, in ${w.k} of ${w.n} cycles.`,
    hinweis: "Tiredness has many possible causes. Some can be measured in the blood, and a normal blood count doesn't show all of them.",
    fragen: () => [
      "Which blood tests would make sense for me, for example ferritin?",
      "What cut-off does the lab use, and what does my value mean?",
    ],
  },
  stimmung: {
    titel: "Mood lows before your period",
    beobachtung: (w) => `In ${w.k} of ${w.n} cycles you logged “irritable”, “low mood” or “anxious” in the week before your period.`,
    hinweis: "Whether there's more behind mood lows before your period only becomes clear with a more detailed diary over at least two cycles; the options in Rhythmus are too limited for that. If the symptoms continue after your period, that's worth mentioning too.",
    fragen: () => [
      "Would a more detailed symptom diary make sense for me?",
      "What can be behind mood lows before a period?",
      "What support is available?",
    ],
  },
  peri_beschwerden: {
    titel: "Menopause symptoms",
    beobachtung: (w) => `In the last ${w.fenster} days you logged signs from the “Menopause” group on ${w.tage} days.`,
    hinweis: "According to the 2025 European guideline, about one woman in four has burdensome symptoms. There are treatments with and without hormones; which one fits is a medical decision.",
    fragen: () => [
      "Which treatments, with or without hormones, could suit me?",
      "What helps with the symptoms that bother me most?",
      "Do I still need contraception, and for how long?",
    ],
  },
  peri_blutung_staerker: {
    titel: "Periods getting longer, not shorter",
    beobachtung: (w) => `Your last two periods lasted ${w.a} and ${w.b} days; the ones before, ${w.max} at most.`,
    hinweis: "If bleeding gets heavier rather than lighter in perimenopause, that's a reason to see a doctor.",
    fragen: () => ["My periods are getting longer, not shorter. Should we look into it?", "Can we check my ferritin?"],
  },
  peri_blutung_nach_pause: {
    titel: "Bleeding after more than twelve months without a period",
    beobachtung: (w) => `There are ${w.tage} days between two of your logged periods. If you just didn't log anything in between, this doesn't apply.`,
    hinweis: "If you've had no period for twelve months or longer and bleed again, have it checked by a doctor, even though it's usually harmless.",
    fragen: () => [
      "I had no period for over a year and then bled again. What should we check?",
    ],
  },
  blutung_ohne_periode: {
    titel: "Bleeding although you no longer have periods",
    beobachtung: (w) => `You said you no longer have periods and then logged bleeding, most recently ${w.tage === 0 ? "today" : `${w.tage} ${w.tage === 1 ? "day" : "days"} ago`}.`,
    hinweis: "After menopause, any bleeding should be checked by a doctor, even if it was only a little or only once (NHS). It's usually harmless. If you have no periods for another reason, such as contraception, still mention the bleeding.",
    fragen: () => ["I no longer have periods and had some bleeding. What should we check?"],
  },
  peri_frueh: {
    titel: "Menopause before 45",
    beobachtung: (w) => `You're ${w.alter} and have set perimenopause or menopause as your life stage.`,
    hinweis: "If menopause starts before 45, the NHS advises talking to a doctor, because it can affect bones and heart.",
    fragen: () => [
      "What does it mean if my menopause starts this early?",
      "What does it mean for my bones and heart, and what can I do?",
    ],
  },
};

const ES: Texte = {
  zykluslaenge: {
    titel: "Duración del ciclo fuera de 21 a 35 días",
    beobachtung: (w) => `${w.k} de ${w.n} ciclos quedaron fuera de 21 a 35 días (el más corto, ${w.min}; el más largo, ${w.max} días).`,
    hinweis: "Los ciclos de menos de 21 o más de 35 días durante varios meses son motivo para que lo valore un médico.",
    fragen: (w) => [`Mis ciclos duran entre ${w.min} y ${w.max} días. ¿Deberíamos estudiarlo?`, "¿Qué pruebas tendrían sentido?"],
  },
  periode_aus: {
    titel: "Más de tres meses sin registrar la regla",
    beobachtung: (w) => `Tu última regla registrada empezó hace ${w.tage} días. Si simplemente no has registrado nada desde entonces, esto no se aplica.`,
    hinweis: "Si la regla lleva tres meses o más sin venir, consulta en ginecología aunque te encuentres bien. Entre las causas frecuentes, el NHS nombra primero el embarazo, además del estrés, una gran pérdida de peso, demasiado entrenamiento y los anticonceptivos hormonales.",
    fragen: () => [
      "¿Por qué puede haber desaparecido mi regla?",
      "¿Puede tener que ver con mi entrenamiento o con que como poco?",
      "¿Afecta esto a mis huesos?",
    ],
  },
  blutung: {
    titel: "Sangrados largos o abundantes",
    beobachtung: (w) =>
      [
        w.lang ? `${w.lang} de ${w.mitPeriode} reglas duraron más de siete días.` : "",
        w.stark ? `En ${w.stark} ciclos registraste el sangrado como «abundante».` : "",
      ]
        .filter(Boolean)
        .join(" "),
    hinweis: "El NHS cuenta una regla de más de siete días entre las señales de sangrado abundante. A las reglas abundantes se les suele quitar importancia, aunque un médico puede averiguar de dónde vienen.",
    fragen: () => [
      "¿A qué podría deberse el sangrado abundante y qué deberíamos revisar?",
      "¿Podemos medir mi ferritina, no solo el hemograma?",
      "¿Qué tratamientos hay si el sangrado me limita?",
    ],
  },
  kraempfe: {
    titel: "Calambres frecuentes",
    beobachtung: (w) => `Registraste calambres en ${w.k} de ${w.n} ciclos, de media ${w.tage} días por ciclo.`,
    hinweis: "Solo tú sabes cuánto duelen. Si a menudo te apartan de clase, del trabajo o del entrenamiento, o los analgésicos no bastan, no es normal. Puedes decirlo así en la consulta.",
    fragen: () => [
      "¿A qué podría deberse el dolor y qué se puede revisar?",
      "¿Qué puedo hacer si los analgésicos no bastan?",
    ],
  },
  muedigkeit: {
    titel: "Cansancio frecuente",
    beobachtung: (w) => `Registraste cansancio ${w.tage} días, en ${w.k} de ${w.n} ciclos.`,
    hinweis: "El cansancio tiene muchas causas posibles. Algunas se pueden medir en sangre, y un hemograma normal no las muestra todas.",
    fragen: () => [
      "¿Qué análisis de sangre tendrían sentido para mí, por ejemplo la ferritina?",
      "¿Qué límite usa el laboratorio y qué significa mi valor?",
    ],
  },
  stimmung: {
    titel: "Bajones de ánimo antes de la regla",
    beobachtung: (w) => `En ${w.k} de ${w.n} ciclos registraste «irritable», «decaída» o «ansiosa» en la semana antes de la regla.`,
    hinweis: "Si hay algo más detrás de los bajones de ánimo antes de la regla solo se aclara con un diario más detallado de al menos dos ciclos; las opciones de Rhythmus no bastan para eso. Si los síntomas siguen después de la regla, también conviene comentarlo.",
    fragen: () => [
      "¿Tendría sentido para mí un diario de síntomas más detallado?",
      "¿Qué puede haber detrás de los bajones de ánimo antes de la regla?",
      "¿Qué apoyo existe?",
    ],
  },
  peri_beschwerden: {
    titel: "Síntomas de la menopausia",
    beobachtung: (w) => `En los últimos ${w.fenster} días registraste señales del grupo «Menopausia» en ${w.tage} días.`,
    hinweis: "Según la guía europea de 2025, alrededor de una de cada cuatro mujeres tiene síntomas molestos. Hay tratamientos con y sin hormonas; cuál conviene es una decisión médica.",
    fragen: () => [
      "¿Qué tratamientos, con o sin hormonas, podrían irme bien?",
      "¿Qué ayuda con los síntomas que más me molestan?",
      "¿Sigo necesitando anticonceptivos y hasta cuándo?",
    ],
  },
  peri_blutung_staerker: {
    titel: "Reglas cada vez más largas",
    beobachtung: (w) => `Tus dos últimas reglas duraron ${w.a} y ${w.b} días; las anteriores, como mucho ${w.max}.`,
    hinweis: "Si en la perimenopausia el sangrado se vuelve más abundante en vez de menos, es motivo para consultar.",
    fragen: () => ["Mis reglas duran cada vez más. ¿Deberíamos estudiarlo?", "¿Podemos medir mi ferritina?"],
  },
  peri_blutung_nach_pause: {
    titel: "Sangrado tras más de doce meses sin regla",
    beobachtung: (w) => `Entre dos de tus reglas registradas hay ${w.tage} días. Si simplemente no registraste nada entre medias, esto no se aplica.`,
    hinweis: "Si llevas doce meses o más sin regla y vuelves a sangrar, pide que lo revise un médico, aunque suele ser inofensivo.",
    fragen: () => [
      "Estuve más de un año sin regla y he vuelto a sangrar. ¿Qué deberíamos revisar?",
    ],
  },
  blutung_ohne_periode: {
    titel: "Sangrado aunque ya no tienes la regla",
    beobachtung: (w) => `Indicaste que ya no tienes la regla y después anotaste un sangrado, el último ${w.tage === 0 ? "hoy" : `hace ${w.tage} ${w.tage === 1 ? "día" : "días"}`}.`,
    hinweis: "Después de la menopausia, cualquier sangrado debe revisarlo un médico, aunque haya sido poco o una sola vez (NHS). Casi siempre es inofensivo. Si no tienes la regla por otro motivo, por ejemplo por un anticonceptivo, coméntalo igualmente.",
    fragen: () => ["Ya no tengo la regla y he tenido un sangrado. ¿Qué deberíamos revisar?"],
  },
  peri_frueh: {
    titel: "Menopausia antes de los 45",
    beobachtung: (w) => `Tienes ${w.alter} años y has elegido perimenopausia o menopausia como etapa vital.`,
    hinweis: "Si la menopausia empieza antes de los 45, el NHS aconseja hablarlo con un médico, porque puede afectar a los huesos y al corazón.",
    fragen: () => [
      "¿Qué significa que mi menopausia empiece tan pronto?",
      "¿Qué significa para mis huesos y mi corazón, y qué puedo hacer?",
    ],
  },
};

const TEXTE: Record<Language, Texte> = { de: DE, en: EN, es: ES };

/** Überschrift und Leerfall, damit Seite und PDF dasselbe sagen. */
/**
 * Woher die Auslöseschwelle eines Anlasses stammt. Die Quelle belegt das
 * Thema, aber nicht immer die Zahl, ab der es hier erscheint: "mindestens
 * zwei Zyklen" oder "an sechs Tagen" sind unsere Wahl. Das sagt die App dazu,
 * damit eine Quellenangabe nicht mehr Gewicht bekommt, als sie trägt.
 */
export type SchwelleArt = "quelle" | "gemischt" | "eigen";

export const SCHWELLE_ART: Record<AnlassId, SchwelleArt> = {
  zykluslaenge: "quelle",
  periode_aus: "quelle",
  blutung: "gemischt",
  kraempfe: "eigen",
  muedigkeit: "eigen",
  stimmung: "eigen",
  peri_beschwerden: "eigen",
  peri_blutung_staerker: "eigen",
  peri_blutung_nach_pause: "quelle",
  peri_frueh: "quelle",
  blutung_ohne_periode: "quelle",
};

export const SCHWELLE_TEXT: Record<Language, { quelle: string; gemischt: string; eigen: string; pruefung: string }> = {
  de: {
    quelle: "Schwelle: aus der Quelle übernommen.",
    gemischt: "Schwelle: Die Dauer stammt aus der Quelle, die Häufigkeit haben wir selbst festgelegt.",
    eigen: "Schwelle: von uns festgelegt, keine Leitlinie. Die Quelle belegt das Thema, nicht diese Zahl.",
    pruefung: "Stand der Prüfung: Die Regeln und Texte dieses Abschnitts sind noch nicht von Fachleuten durchgesehen. Die Durchsicht läuft.",
  },
  en: {
    quelle: "Threshold: taken from the source.",
    gemischt: "Threshold: the duration comes from the source, we set the frequency ourselves.",
    eigen: "Threshold: set by us, not a guideline. The source supports the topic, not this number.",
    pruefung: "Review status: the rules and texts in this section have not yet been reviewed by professionals. The review is under way.",
  },
  es: {
    quelle: "Umbral: tomado de la fuente.",
    gemischt: "Umbral: la duración procede de la fuente, la frecuencia la hemos fijado nosotros.",
    eigen: "Umbral: fijado por nosotros, no es una guía clínica. La fuente respalda el tema, no esta cifra.",
    pruefung: "Estado de la revisión: las reglas y textos de este apartado aún no han sido revisados por profesionales. La revisión está en curso.",
  },
};

export const TERMIN_UI: Record<Language, { titel: string; einleitung: string; fragen: string; leer: string; kein: string }> = {
  de: {
    titel: "Themen für deinen Termin",
    einleitung: "Hier stehen Themen, die du beim nächsten Termin ansprechen kannst, passend zu deinen Einträgen und zu dem, was unsere Wissen-Artikel mit Quelle beschreiben. Rhythmus bewertet deine Gesundheit nicht und stellt keine Diagnose.",
    fragen: "Fragen, die du stellen kannst",
    leer: "Aus deinen Einträgen ergibt sich gerade kein Thema aus unseren Artikeln. Was dich beschäftigt, gehört trotzdem ins Gespräch.",
    kein: "Für diesen Abschnitt braucht es mindestens zwei abgeschlossene Zyklen.",
  },
  en: {
    titel: "Topics for your appointment",
    einleitung: "Here are topics you can raise at your next appointment, based on your entries and on what our knowledge articles describe with sources. Rhythmus doesn't assess your health and doesn't diagnose.",
    fragen: "Questions you can ask",
    leer: "Right now your entries don't point to any topic from our articles. Whatever is on your mind still belongs in the conversation.",
    kein: "This section needs at least two completed cycles.",
  },
  es: {
    titel: "Temas para tu consulta",
    einleitung: "Aquí tienes temas que puedes plantear en tu próxima consulta, según tus registros y lo que describen nuestros artículos con fuentes. Rhythmus no valora tu salud ni hace diagnósticos.",
    fragen: "Preguntas que puedes hacer",
    leer: "Ahora mismo tus registros no apuntan a ningún tema de nuestros artículos. Lo que te preocupe también tiene sitio en la consulta.",
    kein: "Para este apartado hacen falta al menos dos ciclos completos.",
  },
};

/** Findet die Anlässe in den Zyklen des Berichts. Reihenfolge: wie die IDs oben. */
export function terminAnlaesse(
  b: Zyklusbericht,
  periodLogs: PeriodLog[],
  symptomLogs: SymptomLog[],
  lang: Language,
  heute: Date = new Date(),
  kontext: { lifeStage?: string; alter?: number | null; ohnePeriodeSeit?: string } = {},
): Anlass[] {
  const T = TEXTE[lang];
  const n = b.zyklen.length;
  const gefunden: [AnlassId, Record<string, number>][] = [];

  // In den Wechseljahren sind unregelmäßige und ausbleibende Perioden das
  // Erwartbare (NHS). Dort treten die Anlässe unter 7 an die Stelle von 1 und 2;
  // unter 45 meldet sich stattdessen "Wechseljahre vor 45".
  const wechseljahre = kontext.lifeStage === "perimenopause" || kontext.lifeStage === "menopause";

  // 1 · Zykluslänge – "über mehrere Monate", also mindestens zwei Zyklen.
  const raus = b.zyklen.filter((z) => z.laenge < 21 || z.laenge > 35);
  if (!wechseljahre && raus.length >= 2) {
    const l = b.zyklen.map((z) => z.laenge);
    gefunden.push(["zykluslaenge", { k: raus.length, n, min: Math.min(...l), max: Math.max(...l) }]);
  }

  // 2 · Ausgeblieben – unabhängig vom Zeitraum, gemessen ab der jüngsten Periode.
  const juengste = [...periodLogs].sort((x, y) => y.startDate.localeCompare(x.startDate))[0];
  // Ohne Periode ist das Ausbleiben gerade der Normalfall.
  if (juengste && !wechseljahre && !kontext.ohnePeriodeSeit) {
    const tage = differenceInCalendarDays(heute, parseLocalDateKey(juengste.startDate));
    if (tage >= TAGE_AUSGEBLIEBEN) gefunden.push(["periode_aus", { tage }]);
  }

  // Einträge je Zyklus des Berichts
  const tageMit = (s: SymptomId[], nurLetzteWoche = false) =>
    b.zyklen.map((z) => {
      const start = parseLocalDateKey(z.beginn);
      const von = nurLetzteWoche ? z.laenge - 6 : 1;
      const tage = new Set<string>();
      for (let tag = Math.max(1, von); tag <= z.laenge; tag++) {
        const key = format(addDays(start, tag - 1), "yyyy-MM-dd");
        const log = symptomLogs.find((l) => l.date === key);
        if (log?.symptoms.some((x) => s.includes(x))) tage.add(key);
      }
      return tage.size;
    });

  // 3 · Blutung – lange Perioden oder "stark", jeweils mindestens zweimal.
  const mitPeriode = b.zyklen.filter((z) => z.periode !== null).length;
  const lang7 = b.zyklen.filter((z) => (z.periode ?? 0) > 7).length;
  const stark = b.zyklen.filter((z) => z.staerksteBlutung === "blutung_stark").length;
  if (lang7 >= 2 || stark >= 2) gefunden.push(["blutung", { lang: lang7 >= 2 ? lang7 : 0, stark: stark >= 2 ? stark : 0, mitPeriode }]);

  if (n >= 2) {
    // 4 · Krämpfe – in mindestens zwei Zyklen, im Schnitt an zwei Tagen oder mehr.
    const kr = tageMit(["kraempfe"]);
    const mitKr = kr.filter((x) => x > 0);
    const schnitt = mitKr.length ? mitKr.reduce((a, c) => a + c, 0) / mitKr.length : 0;
    if (mitKr.length >= 2 && schnitt >= 2) gefunden.push(["kraempfe", { k: mitKr.length, n, tage: Math.round(schnitt) }]);

    // 5 · Müdigkeit – in mindestens zwei Zyklen, zusammen mindestens sechs Tage.
    const mu = tageMit(["muedigkeit"]);
    const summe = mu.reduce((a, c) => a + c, 0);
    const mitMu = mu.filter((x) => x > 0).length;
    if (mitMu >= 2 && summe >= 6) gefunden.push(["muedigkeit", { tage: summe, k: mitMu, n }]);

    // 6 · Stimmung in der Woche vor der Periode, in mindestens zwei Zyklen.
    const st = tageMit(STIMMUNG, true).filter((x) => x > 0).length;
    if (st >= 2) gefunden.push(["stimmung", { k: st, n }]);
  }

  // 7 · Perimenopause-Modus – nur in den Lebensphasen Perimenopause und Menopause.
  if (kontext.lifeStage === "perimenopause" || kontext.lifeStage === "menopause") {
    const grenze = format(addDays(heute, -PERI_FENSTER), "yyyy-MM-dd");
    const tage = symptomLogs.filter((l) => l.date > grenze && l.symptoms.some((s) => WECHSELJAHRE_IDS.includes(s))).length;
    if (tage >= PERI_MIN_TAGE) gefunden.push(["peri_beschwerden", { tage, fenster: PERI_FENSTER }]);

    // Aus den Einträgen selbst, damit die jüngste (noch laufende Zyklus-)Periode mitzählt.
    const dauern = [...periodLogs]
      .filter((l) => l.endDate)
      .sort((x, y) => x.startDate.localeCompare(y.startDate))
      .slice(-6)
      .map((l) => differenceInCalendarDays(parseLocalDateKey(l.endDate!), parseLocalDateKey(l.startDate)) + 1);
    if (dauern.length >= 4) {
      const [a, bb] = dauern.slice(-2);
      const max = Math.max(...dauern.slice(0, -2));
      if (a > max && bb > max) gefunden.push(["peri_blutung_staerker", { a, b: bb, max }]);
    }

    const starts = [...periodLogs].map((l) => l.startDate).sort();
    let pause = 0;
    for (let i = 1; i < starts.length; i++)
      pause = Math.max(pause, differenceInCalendarDays(parseLocalDateKey(starts[i]), parseLocalDateKey(starts[i - 1])));
    if (pause >= TAGE_PAUSE) gefunden.push(["peri_blutung_nach_pause", { tage: pause }]);

    if (kontext.alter && kontext.alter < 45) gefunden.push(["peri_frueh", { alter: kontext.alter }]);
  }

  // 8 · Modus ohne Periode – jede danach eingetragene Blutung (NHS: nach der Menopause immer abklären).
  const blutungen = blutungenSeit(periodLogs, kontext.ohnePeriodeSeit);
  if (blutungen.length > 0)
    gefunden.push(["blutung_ohne_periode", { tage: differenceInCalendarDays(heute, parseLocalDateKey(blutungen[0].startDate)) }]);

  return gefunden.map(([id, w]) => ({
    id,
    ...ANLASS_QUELLEN[id],
    titel: T[id].titel,
    beobachtung: T[id].beobachtung(w),
    hinweis: T[id].hinweis,
    fragen: T[id].fragen(w),
  }));
}
