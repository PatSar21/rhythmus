import { addDays, differenceInCalendarDays, format } from "date-fns";
import { parseLocalDateKey } from "./cycle";
import type { Zyklusbericht } from "./zyklusbericht";
import type { Language, PeriodLog, SymptomId, SymptomLog } from "./types";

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
 */

export type AnlassId = "zykluslaenge" | "periode_aus" | "blutung" | "kraempfe" | "muedigkeit" | "stimmung";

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
};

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
    hinweis: "Eine Periode über sieben Tage zählt der NHS zu den Anzeichen einer starken Blutung. Starke Blutungen sind einer der Hauptgründe für Eisenmangel und werden oft als normal abgetan; in einer großen Auswertung lag bei 30 % eine Störung der Blutgerinnung vor.",
    fragen: () => [
      "Können wir mein Ferritin bestimmen, nicht nur das Blutbild?",
      "Sollte eine Störung der Blutgerinnung abgeklärt werden?",
      "Welche Behandlungen kämen infrage, falls die Blutung mich einschränkt?",
    ],
  },
  kraempfe: {
    titel: "Regelmäßig Krämpfe",
    beobachtung: (w) => `Krämpfe hast du in ${w.k} von ${w.n} Zyklen eingetragen, im Schnitt an ${w.tage} Tagen pro Zyklus.`,
    hinweis: "Wie stark sie sind, weißt nur du. Werfen sie dich regelmäßig aus Schule, Arbeit oder Training oder reichen Schmerzmittel nicht, ist das kein normales Maß. Das darfst du in der Praxis genau so sagen und ausdrücklich nach Endometriose fragen.",
    fragen: () => [
      "Könnte Endometriose dahinterstecken?",
      "Wäre ein Ultraschall durch die Scheide sinnvoll?",
      "Was kann ich tun, wenn Schmerzmittel nicht reichen?",
    ],
  },
  muedigkeit: {
    titel: "Häufig müde",
    beobachtung: (w) => `Müdigkeit hast du an ${w.tage} Tagen eingetragen, in ${w.k} von ${w.n} Zyklen.`,
    hinweis: "Müdigkeit hat viele mögliche Ursachen. Eine davon ist Eisenmangel, und den schließt ein normales Blutbild nicht aus: Das Hämoglobin fällt erst, wenn die Speicher leer sind.",
    fragen: () => ["Können wir mein Ferritin bestimmen?", "Welche Grenze verwendet das Labor, und was bedeutet mein Wert?"],
  },
  stimmung: {
    titel: "Stimmungstiefs vor der Periode",
    beobachtung: (w) => `In ${w.k} von ${w.n} Zyklen hast du in der Woche vor der Periode „gereizt“, „niedergeschlagen“ oder „ängstlich“ eingetragen.`,
    hinweis: "Ob das eine PMDS ist, klärt erst ein Tagebuch über zwei Zyklen nach den Diagnosekriterien; die Auswahl in Rhythmus ist dafür zu klein. Bleiben die Beschwerden auch nach der Periode, kann etwas anderes dahinterstecken.",
    fragen: () => [
      "Ist ein Symptomtagebuch nach den Diagnosekriterien für mich sinnvoll?",
      "Wie unterscheidet man PMDS davon, dass sich etwas anderes vor der Periode verstärkt?",
      "Welche Behandlungen gibt es?",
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
    hinweis: "The NHS counts a period lasting more than seven days as a sign of heavy bleeding. Heavy periods are one of the main causes of iron deficiency and are often brushed off as normal; in one large analysis, 30 % had a bleeding disorder.",
    fragen: () => [
      "Can we check my ferritin, not just my blood count?",
      "Should a bleeding disorder be ruled out?",
      "What treatments are there if the bleeding affects my daily life?",
    ],
  },
  kraempfe: {
    titel: "Regular cramps",
    beobachtung: (w) => `You logged cramps in ${w.k} of ${w.n} cycles, on ${w.tage} days per cycle on average.`,
    hinweis: "Only you know how bad they are. If they regularly keep you from school, work or training, or painkillers don't help, that's not a normal amount. You can say exactly that at your appointment and ask about endometriosis directly.",
    fragen: () => ["Could endometriosis be behind this?", "Would a transvaginal ultrasound make sense?", "What can I do if painkillers don't help?"],
  },
  muedigkeit: {
    titel: "Often tired",
    beobachtung: (w) => `You logged tiredness on ${w.tage} days, in ${w.k} of ${w.n} cycles.`,
    hinweis: "Tiredness has many possible causes. One is iron deficiency, which a normal blood count doesn't rule out: haemoglobin only drops once the stores are empty.",
    fragen: () => ["Can we check my ferritin?", "What cut-off does the lab use, and what does my value mean?"],
  },
  stimmung: {
    titel: "Mood lows before your period",
    beobachtung: (w) => `In ${w.k} of ${w.n} cycles you logged “irritable”, “low mood” or “anxious” in the week before your period.`,
    hinweis: "Whether it's PMDD can only be settled by a diary kept over two cycles against the diagnostic criteria; the options in Rhythmus are too limited for that. If the symptoms continue after your period, something else may be behind them.",
    fragen: () => [
      "Would a symptom diary based on the diagnostic criteria make sense for me?",
      "How do you tell PMDD apart from something else getting worse before a period?",
      "What treatments are there?",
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
    hinweis: "El NHS cuenta una regla de más de siete días entre las señales de sangrado abundante. Las reglas abundantes son una de las principales causas de falta de hierro y a menudo se les quita importancia; en un gran análisis, el 30 % tenía un trastorno de la coagulación.",
    fragen: () => [
      "¿Podemos medir mi ferritina, no solo el hemograma?",
      "¿Habría que descartar un trastorno de la coagulación?",
      "¿Qué tratamientos hay si el sangrado me limita?",
    ],
  },
  kraempfe: {
    titel: "Calambres frecuentes",
    beobachtung: (w) => `Registraste calambres en ${w.k} de ${w.n} ciclos, de media ${w.tage} días por ciclo.`,
    hinweis: "Solo tú sabes cuánto duelen. Si a menudo te apartan de clase, del trabajo o del entrenamiento, o los analgésicos no bastan, no es normal. Puedes decirlo así en la consulta y preguntar directamente por la endometriosis.",
    fragen: () => ["¿Podría haber una endometriosis detrás?", "¿Tendría sentido una ecografía transvaginal?", "¿Qué puedo hacer si los analgésicos no bastan?"],
  },
  muedigkeit: {
    titel: "Cansancio frecuente",
    beobachtung: (w) => `Registraste cansancio ${w.tage} días, en ${w.k} de ${w.n} ciclos.`,
    hinweis: "El cansancio tiene muchas causas posibles. Una es la falta de hierro, que un hemograma normal no descarta: la hemoglobina solo baja cuando las reservas ya están vacías.",
    fragen: () => ["¿Podemos medir mi ferritina?", "¿Qué límite usa el laboratorio y qué significa mi valor?"],
  },
  stimmung: {
    titel: "Bajones de ánimo antes de la regla",
    beobachtung: (w) => `En ${w.k} de ${w.n} ciclos registraste «irritable», «decaída» o «ansiosa» en la semana antes de la regla.`,
    hinweis: "Si es TDPM solo lo aclara un diario de dos ciclos según los criterios diagnósticos; las opciones de Rhythmus no bastan para eso. Si los síntomas siguen después de la regla, puede haber otra causa.",
    fragen: () => [
      "¿Tendría sentido para mí un diario de síntomas según los criterios diagnósticos?",
      "¿Cómo se distingue el TDPM de otra cosa que empeora antes de la regla?",
      "¿Qué tratamientos hay?",
    ],
  },
};

const TEXTE: Record<Language, Texte> = { de: DE, en: EN, es: ES };

/** Überschrift und Leerfall, damit Seite und PDF dasselbe sagen. */
export const TERMIN_UI: Record<Language, { titel: string; einleitung: string; fragen: string; leer: string; kein: string }> = {
  de: {
    titel: "Für dein Gespräch",
    einleitung: "Wo deine Einträge eine Schwelle erreichen, die unsere Quellen als Anlass für ein Gespräch nennen, steht das hier, mit Fragen, die du stellen kannst. Das ist keine Diagnose.",
    fragen: "Fragen, die du stellen kannst",
    leer: "Deine Einträge erreichen keine der Schwellen, die wir mit Quelle kennen. Das heißt nicht, dass alles in Ordnung ist: Was dich beschäftigt, gehört trotzdem ins Gespräch.",
    kein: "Für diesen Abschnitt braucht es mindestens zwei abgeschlossene Zyklen.",
  },
  en: {
    titel: "For your appointment",
    einleitung: "Where your entries reach a threshold our sources name as a reason to talk to a doctor, it's listed here, with questions you can ask. This is not a diagnosis.",
    fragen: "Questions you can ask",
    leer: "Your entries don't reach any of the thresholds we know from sources. That doesn't mean everything is fine: whatever is on your mind still belongs in the conversation.",
    kein: "This section needs at least two completed cycles.",
  },
  es: {
    titel: "Para tu consulta",
    einleitung: "Cuando tus registros alcanzan un umbral que nuestras fuentes señalan como motivo para consultar, aparece aquí, con preguntas que puedes hacer. No es un diagnóstico.",
    fragen: "Preguntas que puedes hacer",
    leer: "Tus registros no alcanzan ninguno de los umbrales que conocemos con fuente. Eso no significa que todo esté bien: lo que te preocupe también tiene sitio en la consulta.",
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
): Anlass[] {
  const T = TEXTE[lang];
  const n = b.zyklen.length;
  const gefunden: [AnlassId, Record<string, number>][] = [];

  // 1 · Zykluslänge – "über mehrere Monate", also mindestens zwei Zyklen.
  const raus = b.zyklen.filter((z) => z.laenge < 21 || z.laenge > 35);
  if (raus.length >= 2) {
    const l = b.zyklen.map((z) => z.laenge);
    gefunden.push(["zykluslaenge", { k: raus.length, n, min: Math.min(...l), max: Math.max(...l) }]);
  }

  // 2 · Ausgeblieben – unabhängig vom Zeitraum, gemessen ab der jüngsten Periode.
  const juengste = [...periodLogs].sort((x, y) => y.startDate.localeCompare(x.startDate))[0];
  if (juengste) {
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

  return gefunden.map(([id, w]) => ({
    id,
    ...ANLASS_QUELLEN[id],
    titel: T[id].titel,
    beobachtung: T[id].beobachtung(w),
    hinweis: T[id].hinweis,
    fragen: T[id].fragen(w),
  }));
}
