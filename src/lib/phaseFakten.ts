import { RECIPES } from "./recipes";
import { SOURCES, type SourceId } from "./sources";
import type { CyclePhaseId, Language } from "./types";

/**
 * Was über jede Zyklusphase bekannt ist – mit Einstufung und Quelle.
 *
 * Grundsatz seit 1.6.0: Die App beschreibt, sie schreibt nicht vor. Vorher
 * standen hier Sätze wie "heute ist der beste Tag für schwere Sätze" oder
 * "Volumen runter". Eine randomisierte Studie von 2026 (D'Souza et al.) hat
 * genau dieses Vorgehen getestet und keinen Vorteil gefunden.
 *
 * Freigegeben am 28.09.2026 nach `docs/sachtexte-1.6.0-entwurf.md`. Jede
 * Aussage ist dort gegen die Zusammenfassung der Studie geprüft. Wer hier
 * etwas ändert, prüft neu – nicht aus dem Gedächtnis.
 *
 * Je Sprache ausgeschrieben statt über das `t()`-Wörterbuch, weil Zahlen und
 * Einschübe mitten im Satz stehen (wie `helpContent.ts`).
 */

export type Stufe = "belegt" | "kleiner_effekt" | "nicht_belegt";
export type Thema = "koerper" | "genauigkeit" | "training" | "ernaehrung";

export interface FaktBlock {
  thema: Thema;
  /** Fehlt, wo es nichts einzustufen gibt ("keine Regel belegt"). */
  stufe?: Stufe;
  text: string;
  quellen: SourceId[];
}

export const STUFE_LABEL: Record<Language, Record<Stufe, string>> = {
  de: { belegt: "belegt", kleiner_effekt: "kleiner Effekt", nicht_belegt: "nicht belegt" },
  en: { belegt: "established", kleiner_effekt: "small effect", nicht_belegt: "not supported" },
  es: { belegt: "demostrado", kleiner_effekt: "efecto pequeño", nicht_belegt: "sin respaldo" },
};

export const THEMA_LABEL: Record<Language, Record<Thema, string>> = {
  de: { koerper: "Was im Körper passiert", genauigkeit: "Wie genau die Berechnung ist", training: "Training", ernaehrung: "Ernährung" },
  en: { koerper: "What happens in the body", genauigkeit: "How accurate the calculation is", training: "Training", ernaehrung: "Nutrition" },
  es: { koerper: "Qué ocurre en el cuerpo", genauigkeit: "Qué precisión tiene el cálculo", training: "Entrenamiento", ernaehrung: "Alimentación" },
};

export const WAS_BEKANNT_IST: Record<Language, string> = {
  de: "Was bekannt ist",
  en: "What is known",
  es: "Lo que se sabe",
};

export const NUR_NATUERLICHER_ZYKLUS: Record<Language, string> = {
  de: "Alle Angaben gelten für einen natürlichen Zyklus. Unter der Pille gibt es diese Phasen nicht in derselben Form.",
  en: "Everything here applies to a natural cycle. On the pill, these phases don't exist in the same form.",
  es: "Todo esto se refiere a un ciclo natural. Con la píldora, estas fases no existen de la misma forma.",
};

/**
 * Institutionen tragen keinen Autorennamen – dort unterscheidet erst der Titel
 * zwei Belege. Das ist unser eigener Kurztext, also je Sprache (der Titel der
 * Quelle selbst bleibt in der Originalsprache).
 */
const KURZ_INSTITUTION: Record<Language, Partial<Record<SourceId, string>>> = {
  de: {
    clevelandCycle: "Cleveland Clinic: Menstrual Cycle",
    clevelandLuteal: "Cleveland Clinic: Luteal Phase",
    dgeEisen: "DGE: Referenzwerte Eisen",
    dgeCalcium: "DGE: Referenzwerte Calcium",
    dgeProtein: "DGE: Referenzwerte Protein",
    dgeEnergie: "DGE: Referenzwerte Energie",
    dgeFolat: "DGE: Referenzwerte Folat",
    dgeJod: "DGE: Referenzwerte Jod",
    dgeVitaminD: "DGE: Referenzwerte Vitamin D",
    who2020: "WHO-Leitlinie 2020",
    acog2020: "ACOG 2020",
  },
  en: {
    clevelandCycle: "Cleveland Clinic: Menstrual Cycle",
    clevelandLuteal: "Cleveland Clinic: Luteal Phase",
    dgeEisen: "DGE: iron reference values",
    dgeCalcium: "DGE: calcium reference values",
    dgeProtein: "DGE: protein reference values",
    dgeEnergie: "DGE: energy reference values",
    dgeFolat: "DGE: folate reference values",
    dgeJod: "DGE: iodine reference values",
    dgeVitaminD: "DGE: vitamin D reference values",
    who2020: "WHO guideline 2020",
    acog2020: "ACOG 2020",
  },
  es: {
    clevelandCycle: "Cleveland Clinic: Menstrual Cycle",
    clevelandLuteal: "Cleveland Clinic: Luteal Phase",
    dgeEisen: "DGE: valores de referencia de hierro",
    dgeCalcium: "DGE: valores de referencia de calcio",
    dgeProtein: "DGE: valores de referencia de proteína",
    dgeEnergie: "DGE: valores de referencia de energía",
    dgeFolat: "DGE: valores de referencia de folato",
    dgeJod: "DGE: valores de referencia de yodo",
    dgeVitaminD: "DGE: valores de referencia de vitamina D",
    who2020: "Guía de la OMS 2020",
    acog2020: "ACOG 2020",
  },
};

/** Kurzbeleg für die Zeile unter einem Absatz: "D'Souza et al. 2026". */
export function kurzbeleg(id: SourceId, lang: Language = "de"): string {
  const institution = KURZ_INSTITUTION[lang][id];
  if (institution) return institution;
  const s = SOURCES[id];
  const jahr = s.authors.match(/\((?:[^)]*?)(\d{4})\)/)?.[1] ?? "";
  const erster = s.authors.split(",")[0].replace(/\s*\(.*$/, "").trim();
  const mehrere = /,| & | et al\./.test(s.authors.replace(/\(.*\)/, "").slice(erster.length));
  return `${erster}${mehrere ? " et al." : ""}${jahr ? ` ${jahr}` : ""}`;
}

// ---------- Texte ----------

const DE: Record<CyclePhaseId, FaktBlock[]> = {
  menstruation: [
    {
      thema: "koerper",
      stufe: "belegt",
      text: "Sinken die Hormone am Ende des Zyklus, wird die Gebärmutterschleimhaut abgestoßen. Eine Blutung dauert üblicherweise drei bis sieben Tage.",
      quellen: ["clevelandCycle", "clevelandLuteal"],
    },
    {
      thema: "training",
      stufe: "kleiner_effekt",
      text: "In den ersten Periodentagen fanden einzelne Studien etwas geringere Ausdauer- oder Spitzenleistungen, andere nicht. Eine Meta-Analyse zu Spitzensportlerinnen fand beim maximalen Sauerstoffverbrauch keinen signifikanten Unterschied, nur eine kleine, nicht signifikante Tendenz nach unten. Maximal- und Explosivkraft blieben in Studien mit gemessenen Hormonwerten weitgehend unverändert.",
      quellen: ["britton2026", "schlie2025"],
    },
    {
      thema: "ernaehrung",
      stufe: "belegt",
      text: "Mit der Menstruation geht Eisen verloren. Deshalb liegt die empfohlene Zufuhr für Frauen vor den Wechseljahren bei 16 mg am Tag, für Männer bei 11 mg. Eisen aus Pflanzen wird besser aufgenommen, wenn Vitamin C dabei ist, etwa aus Paprika oder Zitrusfrüchten. Kaffee und schwarzer Tee hemmen die Aufnahme. Eisenmangel betrifft Frauen vor den Wechseljahren besonders häufig.",
      quellen: ["dgeEisen", "pasricha2021"],
    },
  ],
  follikel: [
    {
      thema: "koerper",
      stufe: "belegt",
      text: "Östrogen steigt, die Schleimhaut baut sich wieder auf, und in den Eierstöcken reifen Follikel heran.",
      quellen: ["clevelandCycle"],
    },
    {
      thema: "training",
      stufe: "nicht_belegt",
      text: "Die verbreitete Regel „jetzt am stärksten, jetzt schwer trainieren“ hält der aktuellen Forschung nicht stand. Eine randomisierte Studie von 2026 hat genau das über drei Zyklen getestet: viel Trainingsvolumen in der Follikelphase und wenig in der Lutealphase, gegen gleichmäßiges Training. Muskelaufbau und Kraft nahmen in allen Varianten gleich zu. Entscheidend war die Trainingsmenge insgesamt, nicht die Phase. Übersichtsarbeiten aus 40 Jahren kommen mehrheitlich zum selben Schluss.",
      quellen: ["dsouza2026", "hackney2025"],
    },
    {
      thema: "ernaehrung",
      text: "Für diese Phase sind keine besonderen Ernährungsregeln belegt.",
      quellen: [],
    },
  ],
  ovulation: [
    {
      thema: "koerper",
      stufe: "belegt",
      text: "Ein steiler Anstieg des Hormons LH löst den Eisprung aus. Schwanger werden kann man etwa ab fünf Tagen vor dem Eisprung bis einige Stunden danach.",
      quellen: ["clevelandCycle", "cochraneTimed2023"],
    },
    {
      thema: "genauigkeit",
      stufe: "belegt",
      text: "Der Eisprung schwankt stark, auch bei derselben Frau. In einer Langzeitstudie mit über 1.000 Frauen und je zwölf Zyklen verschob er sich innerhalb eines Jahres bei mehr als der Hälfte um eine Woche oder mehr, bei 96 % um mindestens vier Tage. Fast die Hälfte der Schwangerschaften entstand nach Zyklustag 16. Der Eisprung in Rhythmus ist eine Rechnung, keine Messung. Zur Verhütung ist er nicht geeignet.",
      quellen: ["mallioubecher2026"],
    },
    {
      thema: "training",
      stufe: "nicht_belegt",
      text: "„Spitzenleistung rund um den Eisprung“ lässt sich aus der Forschung nicht ableiten. Eine Übersicht von 2025 fand in einzelnen Studien eine etwas bessere Koordination um den Eisprung, bei mittlerem bis hohem Verzerrungsrisiko der Studien.",
      quellen: ["schlie2025"],
    },
    {
      thema: "ernaehrung",
      text: "Für diese Phase sind keine besonderen Ernährungsregeln belegt.",
      quellen: [],
    },
  ],
  luteal: [
    {
      thema: "koerper",
      stufe: "belegt",
      text: "Nach dem Eisprung bildet sich der Gelbkörper und produziert Progesteron. Die Lutealphase dauert meist 12 bis 14 Tage, 10 bis 17 gelten als normal. Die Temperatur direkt nach dem Aufwachen steigt leicht an. Viele bemerken in dieser Zeit Veränderungen bei Stimmung, Brust, Bauch, Haut oder Appetit, aber nicht alle.",
      quellen: ["clevelandLuteal"],
    },
    {
      thema: "training",
      stufe: "nicht_belegt",
      text: "Eine allgemeine Regel, das Training in dieser Phase zu verringern, ist nicht belegt. Die randomisierte Studie von 2026 fand keinen Nachteil, wenn in der Lutealphase viel trainiert wurde. Eine weitere Studie von 2026 begleitete Frauen über zwei Trainingsblöcke: Die Zyklusphase hatte kaum Einfluss auf die Leistung, die Motivation am jeweiligen Tag dagegen schon. Deshalb zeigt Rhythmus unter „Dein Muster“ deine eigenen Einträge, statt eine Regel für alle aufzustellen. Das empfiehlt auch die Fachgesellschaft für Sporternährung ISSN.",
      quellen: ["dsouza2026", "munteanu2026", "sims2023"],
    },
    {
      thema: "ernaehrung",
      stufe: "kleiner_effekt",
      text: "Der Ruheumsatz ist in dieser Phase leicht höher, in Studien seit 2020 um etwa 30 bis 120 kcal am Tag, also 3 bis 5 %. Nach Einschätzung der Autorinnen kann sich das mit normalen Tagesschwankungen und Messfehlern überschneiden, und nicht alle Studien fanden den Unterschied. Eine gut kontrollierte Studie maß rund 40 kcal. Unter der Pille gab es keinen Unterschied. Für Sportlerinnen empfiehlt die ISSN in dieser Phase eher das obere Ende der Proteinempfehlung – eine Empfehlung für den Leistungssport, keine allgemeine Regel.",
      quellen: ["hurtova2026", "loefberg2024", "sims2023"],
    },
  ],
};

const EN: Record<CyclePhaseId, FaktBlock[]> = {
  menstruation: [
    {
      thema: "koerper",
      stufe: "belegt",
      text: "When hormone levels drop at the end of the cycle, the lining of the uterus is shed. Bleeding usually lasts three to seven days.",
      quellen: ["clevelandCycle", "clevelandLuteal"],
    },
    {
      thema: "training",
      stufe: "kleiner_effekt",
      text: "Some studies found slightly lower endurance or peak performance in the first days of the period, others didn't. A meta-analysis of elite athletes found no significant difference in maximal oxygen uptake, only a small, non-significant downward trend. Maximal and explosive strength stayed largely the same in studies that measured hormone levels.",
      quellen: ["britton2026", "schlie2025"],
    },
    {
      thema: "ernaehrung",
      stufe: "belegt",
      text: "Menstruation means losing iron. That's why the recommended intake for women before menopause is 16 mg a day, compared with 11 mg for men. Iron from plants is absorbed better with vitamin C, for example from peppers or citrus fruit. Coffee and black tea reduce absorption. Iron deficiency is especially common in women before menopause.",
      quellen: ["dgeEisen", "pasricha2021"],
    },
  ],
  follikel: [
    {
      thema: "koerper",
      stufe: "belegt",
      text: "Oestrogen rises, the lining builds up again, and follicles mature in the ovaries.",
      quellen: ["clevelandCycle"],
    },
    {
      thema: "training",
      stufe: "nicht_belegt",
      text: "The popular rule “you're strongest now, train heavy now” doesn't hold up against current research. A randomised trial from 2026 tested exactly that over three cycles: high training volume in the follicular phase and low volume in the luteal phase, against evenly spread training. Muscle growth and strength increased equally in every version. What mattered was the total amount of training, not the phase. Reviews spanning 40 years mostly reach the same conclusion.",
      quellen: ["dsouza2026", "hackney2025"],
    },
    {
      thema: "ernaehrung",
      text: "No specific nutrition rules are established for this phase.",
      quellen: [],
    },
  ],
  ovulation: [
    {
      thema: "koerper",
      stufe: "belegt",
      text: "A sharp rise in the hormone LH triggers ovulation. Pregnancy is possible from about five days before ovulation until a few hours after it.",
      quellen: ["clevelandCycle", "cochraneTimed2023"],
    },
    {
      thema: "genauigkeit",
      stufe: "belegt",
      text: "Ovulation varies a lot, even for the same woman. In a long-term study of more than 1,000 women over twelve cycles each, it shifted by a week or more within a year in over half of them, and by at least four days in 96%. Almost half of the pregnancies began after cycle day 16. Ovulation in Rhythmus is a calculation, not a measurement. It is not suitable for contraception.",
      quellen: ["mallioubecher2026"],
    },
    {
      thema: "training",
      stufe: "nicht_belegt",
      text: "“Peak performance around ovulation” can't be derived from the research. A 2025 review found slightly better coordination around ovulation in some studies, with a medium to high risk of bias.",
      quellen: ["schlie2025"],
    },
    {
      thema: "ernaehrung",
      text: "No specific nutrition rules are established for this phase.",
      quellen: [],
    },
  ],
  luteal: [
    {
      thema: "koerper",
      stufe: "belegt",
      text: "After ovulation, the corpus luteum forms and produces progesterone. The luteal phase usually lasts 12 to 14 days; 10 to 17 is considered normal. Your temperature right after waking rises slightly. Many people notice changes in mood, breasts, belly, skin or appetite during this time, but not everyone does.",
      quellen: ["clevelandLuteal"],
    },
    {
      thema: "training",
      stufe: "nicht_belegt",
      text: "A general rule to cut back training in this phase isn't supported. The 2026 randomised trial found no disadvantage to training a lot in the luteal phase. Another 2026 study followed women through two training blocks: cycle phase had hardly any effect on performance, but motivation on the day did. That's why Rhythmus shows your own entries under “Your pattern” instead of one rule for everyone. The International Society of Sports Nutrition recommends the same.",
      quellen: ["dsouza2026", "munteanu2026", "sims2023"],
    },
    {
      thema: "ernaehrung",
      stufe: "kleiner_effekt",
      text: "Resting metabolic rate is slightly higher in this phase – in studies since 2020 by about 30 to 120 kcal a day, or 3 to 5%. According to the authors, this may overlap with normal day-to-day variation and measurement error, and not every study found the difference. One well-controlled study measured about 40 kcal. On the pill there was no difference. For athletes, the ISSN recommends aiming towards the upper end of the protein range in this phase – advice for competitive sport, not a general rule.",
      quellen: ["hurtova2026", "loefberg2024", "sims2023"],
    },
  ],
};

const ES: Record<CyclePhaseId, FaktBlock[]> = {
  menstruation: [
    {
      thema: "koerper",
      stufe: "belegt",
      text: "Cuando las hormonas bajan al final del ciclo, se desprende el revestimiento del útero. El sangrado suele durar de tres a siete días.",
      quellen: ["clevelandCycle", "clevelandLuteal"],
    },
    {
      thema: "training",
      stufe: "kleiner_effekt",
      text: "Algunos estudios encontraron un rendimiento de resistencia o máximo algo menor en los primeros días de la regla; otros no. Un metaanálisis con deportistas de élite no halló diferencias significativas en el consumo máximo de oxígeno, solo una pequeña tendencia a la baja no significativa. La fuerza máxima y explosiva se mantuvo prácticamente igual en los estudios que midieron las hormonas.",
      quellen: ["britton2026", "schlie2025"],
    },
    {
      thema: "ernaehrung",
      stufe: "belegt",
      text: "Con la menstruación se pierde hierro. Por eso la ingesta recomendada para mujeres antes de la menopausia es de 16 mg al día, frente a 11 mg para los hombres. El hierro de origen vegetal se absorbe mejor con vitamina C, por ejemplo de pimiento o cítricos. El café y el té negro dificultan la absorción. La carencia de hierro es especialmente frecuente en mujeres antes de la menopausia.",
      quellen: ["dgeEisen", "pasricha2021"],
    },
  ],
  follikel: [
    {
      thema: "koerper",
      stufe: "belegt",
      text: "Los estrógenos suben, el revestimiento vuelve a formarse y en los ovarios maduran los folículos.",
      quellen: ["clevelandCycle"],
    },
    {
      thema: "training",
      stufe: "nicht_belegt",
      text: "La regla tan extendida de «ahora estás más fuerte, entrena duro» no se sostiene con la investigación actual. Un ensayo aleatorizado de 2026 lo probó durante tres ciclos: mucho volumen en la fase folicular y poco en la lútea, frente a un entrenamiento repartido por igual. La masa muscular y la fuerza aumentaron igual en todas las variantes. Lo decisivo fue la cantidad total de entrenamiento, no la fase. Las revisiones de los últimos 40 años llegan en su mayoría a la misma conclusión.",
      quellen: ["dsouza2026", "hackney2025"],
    },
    {
      thema: "ernaehrung",
      text: "Para esta fase no hay reglas de alimentación específicas demostradas.",
      quellen: [],
    },
  ],
  ovulation: [
    {
      thema: "koerper",
      stufe: "belegt",
      text: "Una subida brusca de la hormona LH desencadena la ovulación. Es posible quedarse embarazada desde unos cinco días antes de la ovulación hasta unas horas después.",
      quellen: ["clevelandCycle", "cochraneTimed2023"],
    },
    {
      thema: "genauigkeit",
      stufe: "belegt",
      text: "La ovulación varía mucho, incluso en la misma mujer. En un estudio a largo plazo con más de 1.000 mujeres y doce ciclos cada una, se desplazó una semana o más en un año en más de la mitad de ellas, y al menos cuatro días en el 96 %. Casi la mitad de los embarazos empezaron después del día 16 del ciclo. La ovulación en Rhythmus es un cálculo, no una medición. No sirve como método anticonceptivo.",
      quellen: ["mallioubecher2026"],
    },
    {
      thema: "training",
      stufe: "nicht_belegt",
      text: "El «máximo rendimiento alrededor de la ovulación» no se deduce de la investigación. Una revisión de 2025 halló en algunos estudios una coordinación algo mejor en torno a la ovulación, con un riesgo de sesgo medio o alto.",
      quellen: ["schlie2025"],
    },
    {
      thema: "ernaehrung",
      text: "Para esta fase no hay reglas de alimentación específicas demostradas.",
      quellen: [],
    },
  ],
  luteal: [
    {
      thema: "koerper",
      stufe: "belegt",
      text: "Tras la ovulación se forma el cuerpo lúteo, que produce progesterona. La fase lútea suele durar de 12 a 14 días; de 10 a 17 se considera normal. La temperatura nada más despertar sube ligeramente. Muchas personas notan cambios en el ánimo, el pecho, el abdomen, la piel o el apetito en esta época, pero no todas.",
      quellen: ["clevelandLuteal"],
    },
    {
      thema: "training",
      stufe: "nicht_belegt",
      text: "No está demostrada una regla general para entrenar menos en esta fase. El ensayo aleatorizado de 2026 no encontró ninguna desventaja en entrenar mucho en la fase lútea. Otro estudio de 2026 siguió a mujeres durante dos bloques de entrenamiento: la fase del ciclo apenas influyó en el rendimiento, pero la motivación de cada día sí. Por eso Rhythmus te muestra tus propios registros en «Tu patrón», en lugar de una regla para todas. Es lo que recomienda también la Sociedad Internacional de Nutrición Deportiva (ISSN).",
      quellen: ["dsouza2026", "munteanu2026", "sims2023"],
    },
    {
      thema: "ernaehrung",
      stufe: "kleiner_effekt",
      text: "El metabolismo en reposo es algo más alto en esta fase: en estudios desde 2020, entre unas 30 y 120 kcal al día, es decir, un 3 a 5 %. Según las autoras, puede solaparse con la variación normal de un día a otro y con errores de medición, y no todos los estudios encontraron la diferencia. Un estudio bien controlado midió unas 40 kcal. Con la píldora no hubo diferencia. Para deportistas, la ISSN recomienda en esta fase acercarse al extremo alto de la recomendación de proteína: un consejo para el deporte de competición, no una regla general.",
      quellen: ["hurtova2026", "loefberg2024", "sims2023"],
    },
  ],
};

export const PHASE_FAKTEN: Record<Language, Record<CyclePhaseId, FaktBlock[]>> = { de: DE, en: EN, es: ES };

// ---------- Beschriftung der Rezeptauswahl ----------

/**
 * Hauptlieferanten für Eisen laut DGE-Referenzwerten: Vollkorn, Fleisch,
 * Hülsenfrüchte, dazu eisenreiche Samen und Blattgemüse. Grob über den
 * Zutatennamen – es geht um eine ehrliche Zählung, nicht um Milligramm.
 */
const EISENREICH = /Linsen|Kichererbsen|Bohnen|Erbsen|Spinat|Mangold|Rind|Lamm|Hirse|Hafer|Kürbiskerne|Sesam|Tofu|Tempeh|Quinoa|Amaranth|Vollkorn|Leber/i;
const VITAMIN_C = /Paprika|Zitrone|Limette|Orange|Grapefruit|Brokkoli|Beeren|Kiwi|Rosenkohl|Tomate|Petersilie/i;

export function eisenZaehlung(phase: CyclePhaseId = "menstruation"): { gesamt: number; eisen: number; mitVitaminC: number } {
  const auswahl = RECIPES.filter((r) => r.phases.includes(phase));
  const namen = (r: (typeof RECIPES)[number]) => r.ingredients.map((z) => `${z.name} ${z.vegetarianName ?? ""} ${z.veganName ?? ""}`).join(" ");
  const eisen = auswahl.filter((r) => EISENREICH.test(namen(r)));
  return {
    gesamt: auswahl.length,
    eisen: eisen.length,
    mitVitaminC: eisen.filter((r) => VITAMIN_C.test(namen(r))).length,
  };
}

/** Der Satz über der Rezeptauswahl einer Phase. Beschreibt, was die Auswahl ist – nicht, was man essen soll. */
export function rezeptHinweis(phase: CyclePhaseId, lang: Language): string {
  if (phase === "menstruation") {
    const { gesamt, eisen } = eisenZaehlung();
    if (lang === "en") return `${eisen} of ${gesamt} dishes in this selection contain an iron-rich ingredient, many of them also a source of vitamin C.`;
    if (lang === "es") return `${eisen} de ${gesamt} platos de esta selección contienen un ingrediente rico en hierro, muchos también una fuente de vitamina C.`;
    return `${eisen} von ${gesamt} Gerichten dieser Auswahl enthalten eine eisenreiche Zutat, viele dazu eine Vitamin-C-Quelle.`;
  }
  if (lang === "en") return "No separate nutrition rule is established for this phase. The selection changes for variety.";
  if (lang === "es") return "Para esta fase no hay una regla de alimentación propia demostrada. La selección cambia para variar.";
  return "Für diese Phase ist keine eigene Ernährungsregel belegt. Die Auswahl wechselt für Abwechslung.";
}
