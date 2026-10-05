import type { SourceId } from "./sources";
import type { Language } from "./types";

/**
 * Warum ein Absatz seine Stufe hat – je eingestuftem Absatz ein Satz, dazu
 * Studientyp und Umfang je Quelle.
 *
 * Anlass (05.10.2026): Die Stufe allein sagt nicht, worauf sie beruht. Eine
 * Studie mit 24 Frauen kann stark sein (jede ist ihre eigene Kontrolle), eine
 * Übersicht mit 19 Studien schwach (hohes Verzerrungsrisiko). Erklärt wird das
 * im Artikel „Wie wir Studien bewerten“.
 *
 * Typ und Zahlen sind am 05.10.2026 aus den PubMed-Zusammenfassungen gelesen
 * (NCBI E-utilities), nicht aus dem Gedächtnis. Ein Test prüft, dass jede
 * Zahl vor „Studien“ oder „Frauen“ in einem Satz hier zu einer Quelle passt.
 * Die Sätze stehen hier statt in `phaseFakten.ts`/`lebensphasenFakten.ts`,
 * damit die dort freigegebenen Sachtexte unverändert bleiben.
 */

export type Art =
  | "rct"
  | "kohorte"
  | "beobachtung"
  | "meta_analyse"
  | "systematische_uebersicht"
  | "cochrane"
  | "uebersicht"
  | "leitlinie"
  | "positionspapier"
  | "referenzwert"
  | "lexikon";

export interface Belegart {
  art: Art;
  /** Zahl der eingeschlossenen Studien (bei Übersichten). */
  studien?: number;
  /** Teilnehmerinnen; bei Cochrane zur Fruchtbarkeit auch Paare. */
  personen?: number;
}

export const BELEGART: Partial<Record<SourceId, Belegart>> = {
  clevelandCycle: { art: "lexikon" },
  clevelandLuteal: { art: "lexikon" },
  britton2026: { art: "meta_analyse", studien: 5 },
  schlie2025: { art: "systematische_uebersicht", studien: 19, personen: 279 },
  dgeEisen: { art: "referenzwert" },
  pasricha2021: { art: "uebersicht" },
  dsouza2026: { art: "rct", personen: 24 },
  hackney2025: { art: "uebersicht" },
  cochraneTimed2023: { art: "cochrane", studien: 7, personen: 2464 },
  mallioubecher2026: { art: "kohorte", personen: 1051 },
  munteanu2026: { art: "beobachtung", personen: 28 },
  sims2023: { art: "positionspapier" },
  hurtova2026: { art: "systematische_uebersicht", studien: 7 },
  // 38 Frauen mit natürlichem Zyklus, dazu 19 mit Pille als Vergleich.
  loefberg2024: { art: "beobachtung", personen: 38 },
  weaver2016: { art: "positionspapier" },
  who2020: { art: "leitlinie" },
  dgeCalcium: { art: "referenzwert" },
  dgeProtein: { art: "referenzwert" },
  jaeger2017: { art: "positionspapier" },
  dgeFolat: { art: "referenzwert" },
  dgeVitaminD: { art: "referenzwert" },
  acog2020: { art: "positionspapier" },
  woodley2020: { art: "cochrane", studien: 46, personen: 10832 },
  dgeEnergie: { art: "referenzwert" },
  dgeJod: { art: "referenzwert" },
  gonzalezgalvez2024: { art: "meta_analyse", studien: 12 },
  hejazi2025: { art: "meta_analyse", studien: 40, personen: 2230 },
};

export const ART_LABEL: Record<Language, Record<Art, string>> = {
  de: {
    rct: "randomisierte Studie",
    kohorte: "Langzeitstudie",
    beobachtung: "Beobachtungsstudie",
    meta_analyse: "Meta-Analyse",
    systematische_uebersicht: "systematische Übersicht",
    cochrane: "Cochrane-Übersicht",
    uebersicht: "Übersichtsartikel",
    leitlinie: "Leitlinie",
    positionspapier: "Stellungnahme einer Fachgesellschaft",
    referenzwert: "Referenzwert",
    lexikon: "Patienteninformation",
  },
  en: {
    rct: "randomised trial",
    kohorte: "long-term study",
    beobachtung: "observational study",
    meta_analyse: "meta-analysis",
    systematische_uebersicht: "systematic review",
    cochrane: "Cochrane review",
    uebersicht: "review article",
    leitlinie: "guideline",
    positionspapier: "position statement",
    referenzwert: "reference value",
    lexikon: "patient information",
  },
  es: {
    rct: "ensayo aleatorizado",
    kohorte: "estudio a largo plazo",
    beobachtung: "estudio observacional",
    meta_analyse: "metaanálisis",
    systematische_uebersicht: "revisión sistemática",
    cochrane: "revisión Cochrane",
    uebersicht: "artículo de revisión",
    leitlinie: "guía",
    positionspapier: "declaración de una sociedad científica",
    referenzwert: "valor de referencia",
    lexikon: "información para pacientes",
  },
};

const ZAHL: Record<Language, Intl.NumberFormat> = {
  de: new Intl.NumberFormat("de-DE"),
  en: new Intl.NumberFormat("en-GB"),
  es: new Intl.NumberFormat("es-ES"),
};

/** Zusatz hinter dem Kurzbeleg: "randomisierte Studie, 24 Frauen". */
export function belegZusatz(id: SourceId, lang: Language): string | null {
  const b = BELEGART[id];
  if (!b) return null;
  const teile = [ART_LABEL[lang][b.art]];
  const n = (x: number) => ZAHL[lang].format(x);
  const studien = { de: "Studien", en: "studies", es: "estudios" }[lang];
  const personen = id === "cochraneTimed2023"
    ? { de: "Frauen oder Paare", en: "women or couples", es: "mujeres o parejas" }[lang]
    : { de: "Frauen", en: "women", es: "mujeres" }[lang];
  if (b.studien && b.personen) teile.push(`${n(b.studien)} ${studien}, ${n(b.personen)} ${personen}`);
  else if (b.studien) teile.push(`${n(b.studien)} ${studien}`);
  else if (b.personen) teile.push(`${n(b.personen)} ${personen}`);
  return teile.join(", ");
}

export const WARUM_TITEL: Record<Language, (stufe: string) => string> = {
  de: (s) => `Warum „${s}“?`,
  en: (s) => `Why “${s}”?`,
  es: (s) => `¿Por qué «${s}»?`,
};

/** Schlüssel: `<Zyklusphase oder Lebensphase>:<Thema>`. */
type Saetze = Record<string, string>;

const DGE_DE = "Referenzwert der Deutschen Gesellschaft für Ernährung. Er wird aus der Studienlage abgeleitet und gilt für gesunde Menschen; er sagt nicht, was du persönlich brauchst.";
const DGE_EN = "Reference value from the German Nutrition Society (DGE). It is derived from the research and applies to healthy people; it doesn't say what you personally need.";
const DGE_ES = "Valor de referencia de la Sociedad Alemana de Nutrición (DGE). Se deriva de la investigación y se aplica a personas sanas; no dice lo que necesitas tú en concreto.";

const PHYSIO_DE = "Grundwissen über den Zyklus, das Lehrbücher und Kliniken übereinstimmend beschreiben. Die verlinkte Quelle ist eine Patienteninformation, keine Studie.";
const PHYSIO_EN = "Basic knowledge about the cycle that textbooks and clinics describe consistently. The linked source is patient information, not a study.";
const PHYSIO_ES = "Conocimiento básico sobre el ciclo que los libros de texto y las clínicas describen de forma coincidente. La fuente enlazada es información para pacientes, no un estudio.";

const DE: Saetze = {
  "menstruation:koerper": PHYSIO_DE,
  "menstruation:training": "Eine Meta-Analyse aus 5 Studien und eine Übersicht aus 19 Studien mit 279 Frauen, beide nur mit gemessenen Hormonwerten. Manche Studien finden einen kleinen Leistungsabfall, andere nicht, und das Verzerrungsrisiko war mittel bis hoch.",
  "menstruation:ernaehrung": "Der Referenzwert der DGE und ein Übersichtsartikel in The Lancet beschreiben übereinstimmend den höheren Bedarf und dass Eisenmangel Frauen vor den Wechseljahren besonders häufig betrifft.",
  "follikel:koerper": PHYSIO_DE,
  "follikel:training": "Eine randomisierte Studie hat genau diese Regel getestet: 24 Frauen, jede mit sich selbst verglichen, kein Vorteil. Eine Auswertung von Übersichtsarbeiten aus 40 Jahren findet mehrheitlich keinen oder nur einen kleinen Einfluss der Phase.",
  "ovulation:koerper": "Grundwissen über den Zyklus, das Kliniken übereinstimmend beschreiben. Das fruchtbare Fenster nennt eine Cochrane-Übersicht in derselben Spanne.",
  "ovulation:genauigkeit": "Eine Langzeitstudie mit 1.051 Frauen über je 12 Zyklen, der Eisprung bestimmt über Temperatur und Zervixschleim statt geschätzt. Weil sie nur beschreibt, wie stark der Eisprung schwankt, reicht hier eine Beobachtungsstudie.",
  "ovulation:training": "Die Übersicht aus 19 Studien mit 279 Frauen fand nur in einzelnen Studien eine etwas bessere Koordination, bei mittlerem bis hohem Verzerrungsrisiko. Für eine Regel reicht das nicht.",
  "luteal:koerper": PHYSIO_DE,
  "luteal:training": "Die randomisierte Studie mit 24 Frauen fand keinen Nachteil bei viel Training in der Lutealphase, eine Beobachtungsstudie mit 28 Frauen kaum Einfluss der Phase. Beide Studien sind klein, kommen aber zum selben Ergebnis.",
  "luteal:ernaehrung": "Eine Übersicht aus 7 Studien seit 2020 findet etwa 3 bis 5 % mehr Ruheumsatz, aber nicht in allen Studien. Eine Messung an 38 Frauen ergab rund 40 kcal. Der Unterschied ist klein und liegt im Bereich normaler Schwankungen.",

  "aufbau:worum": "Systematische Übersicht der US-Osteoporose-Stiftung mit Evidenzgraden; Kalzium und Bewegung erhielten die beste Note. Finanziert wurde sie unter anderem von Verbänden der Milch- und der Kartoffelwirtschaft.",
  "aufbau:bewegung": "Leitlinie der WHO, erarbeitet von einer Expertengruppe auf Grundlage systematischer Übersichten.",
  "aufbau:ernaehrung": "Referenzwerte der DGE. Der höhere Bedarf bei Krafttraining ist die Einschätzung der Sporternährungsgesellschaft ISSN, kein Referenzwert.",
  "aufbau:naehrstoffe": DGE_DE,
  "aufbau:vitamind": DGE_DE,
  "familie:bewegung": "Leitlinie der WHO mit eigenen Empfehlungen für Schwangerschaft und Wochenbett, dazu eine Stellungnahme der US-Fachgesellschaft für Frauenheilkunde.",
  "familie:beckenboden": "Cochrane-Übersicht aus 46 Studien mit 10.832 Frauen. Vorbeugend wirkt das Training wahrscheinlich, als Behandlung ist die Wirkung unsicher. Viele Studien waren klein und hatten ein mittleres bis hohes Verzerrungsrisiko.",
  "familie:ernaehrung": DGE_DE,
  "familie:naehrstoffe": DGE_DE,
  "familie:vitamind": DGE_DE,
  "perimenopause:bewegung": "Leitlinie der WHO, dazu eine Meta-Analyse aus 12 randomisierten Studien zu Krafttraining nach der Menopause. Klar ist der Gewinn an Kraft und Fitness; bei der Knochendichte sind die Ergebnisse uneinheitlicher.",
  "perimenopause:ernaehrung": DGE_DE,
  "perimenopause:vitamind": DGE_DE,
  "menopause:bewegung": "Meta-Analyse aus 40 Studien mit 2.230 Frauen: Die Knochendichte stieg messbar, aber nur um wenige Hundertstel Gramm pro Quadratzentimeter.",
  "menopause:ernaehrung": DGE_DE,
  "menopause:vitamind": DGE_DE,
};

const EN: Saetze = {
  "menstruation:koerper": PHYSIO_EN,
  "menstruation:training": "A meta-analysis of 5 studies and a review of 19 studies with 279 women, both limited to measured hormone levels. Some studies find a small drop in performance, others don't, and the risk of bias was moderate to high.",
  "menstruation:ernaehrung": "The DGE reference value and a review article in The Lancet consistently describe the higher need and that iron deficiency is particularly common in women before menopause.",
  "follikel:koerper": PHYSIO_EN,
  "follikel:training": "A randomised trial tested exactly this rule: 24 women, each compared with herself, no advantage. An analysis of reviews spanning 40 years mostly finds no or only a small effect of the phase.",
  "ovulation:koerper": "Basic knowledge about the cycle that clinics describe consistently. A Cochrane review gives the same range for the fertile window.",
  "ovulation:genauigkeit": "A long-term study of 1,051 women over 12 cycles each, with ovulation determined from temperature and cervical mucus rather than estimated. Because it only describes how much ovulation varies, an observational study is enough here.",
  "ovulation:training": "The review of 19 studies with 279 women found slightly better coordination in only a few studies, with a moderate to high risk of bias. That isn't enough for a rule.",
  "luteal:koerper": PHYSIO_EN,
  "luteal:training": "The randomised trial with 24 women found no disadvantage from training a lot in the luteal phase, and an observational study with 28 women found the phase made little difference. Both studies are small but reach the same result.",
  "luteal:ernaehrung": "A review of 7 studies since 2020 finds a resting metabolic rate about 3 to 5% higher, though not in every study. A measurement in 38 women found around 40 kcal. The difference is small and within normal fluctuation.",

  "aufbau:worum": "Systematic review by the US osteoporosis foundation with evidence grades; calcium and physical activity received the top grade. It was funded in part by dairy and potato industry associations.",
  "aufbau:bewegung": "WHO guideline, developed by an expert group based on systematic reviews.",
  "aufbau:ernaehrung": "DGE reference values. The higher need with strength training is the view of the sports nutrition society ISSN, not a reference value.",
  "aufbau:naehrstoffe": DGE_EN,
  "aufbau:vitamind": DGE_EN,
  "familie:bewegung": "WHO guideline with its own recommendations for pregnancy and the postpartum period, plus a statement from the US professional society for obstetrics and gynaecology.",
  "familie:beckenboden": "Cochrane review of 46 studies with 10,832 women. Training probably helps prevent incontinence; as a treatment its effect is uncertain. Many studies were small and had a moderate to high risk of bias.",
  "familie:ernaehrung": DGE_EN,
  "familie:naehrstoffe": DGE_EN,
  "familie:vitamind": DGE_EN,
  "perimenopause:bewegung": "WHO guideline, plus a meta-analysis of 12 randomised studies on strength training after menopause. The gain in strength and fitness is clear; results on bone density are less consistent.",
  "perimenopause:ernaehrung": DGE_EN,
  "perimenopause:vitamind": DGE_EN,
  "menopause:bewegung": "Meta-analysis of 40 studies with 2,230 women: bone density rose measurably, but only by a few hundredths of a gram per square centimetre.",
  "menopause:ernaehrung": DGE_EN,
  "menopause:vitamind": DGE_EN,
};

const ES: Saetze = {
  "menstruation:koerper": PHYSIO_ES,
  "menstruation:training": "Un metaanálisis de 5 estudios y una revisión de 19 estudios con 279 mujeres, ambos solo con niveles hormonales medidos. Algunos estudios encuentran una pequeña bajada del rendimiento y otros no, y el riesgo de sesgo era de moderado a alto.",
  "menstruation:ernaehrung": "El valor de referencia de la DGE y un artículo de revisión en The Lancet describen de forma coincidente la mayor necesidad y que la falta de hierro afecta con especial frecuencia a las mujeres antes de la menopausia.",
  "follikel:koerper": PHYSIO_ES,
  "follikel:training": "Un ensayo aleatorizado puso a prueba justo esta regla: 24 mujeres, cada una comparada consigo misma, sin ventaja. Un análisis de revisiones de 40 años encuentra en su mayoría un efecto nulo o pequeño de la fase.",
  "ovulation:koerper": "Conocimiento básico sobre el ciclo que las clínicas describen de forma coincidente. Una revisión Cochrane da el mismo margen para la ventana fértil.",
  "ovulation:genauigkeit": "Un estudio a largo plazo con 1051 mujeres durante 12 ciclos cada una, con la ovulación determinada por temperatura y moco cervical en lugar de estimada. Como solo describe cuánto varía la ovulación, aquí basta un estudio observacional.",
  "ovulation:training": "La revisión de 19 estudios con 279 mujeres encontró una coordinación algo mejor solo en algunos estudios, con un riesgo de sesgo de moderado a alto. Eso no basta para una regla.",
  "luteal:koerper": PHYSIO_ES,
  "luteal:training": "El ensayo aleatorizado con 24 mujeres no encontró desventaja al entrenar mucho en la fase lútea, y un estudio observacional con 28 mujeres apenas encontró influencia de la fase. Ambos estudios son pequeños, pero llegan al mismo resultado.",
  "luteal:ernaehrung": "Una revisión de 7 estudios desde 2020 encuentra un metabolismo en reposo entre un 3 y un 5 % más alto, aunque no en todos los estudios. Una medición en 38 mujeres dio unas 40 kcal. La diferencia es pequeña y está dentro de las oscilaciones normales.",

  "aufbau:worum": "Revisión sistemática de la fundación estadounidense de osteoporosis con grados de evidencia; el calcio y la actividad física obtuvieron la mejor nota. Se financió en parte con asociaciones del sector lácteo y de la patata.",
  "aufbau:bewegung": "Guía de la OMS, elaborada por un grupo de expertos a partir de revisiones sistemáticas.",
  "aufbau:ernaehrung": "Valores de referencia de la DGE. La mayor necesidad con entrenamiento de fuerza es la valoración de la sociedad de nutrición deportiva ISSN, no un valor de referencia.",
  "aufbau:naehrstoffe": DGE_ES,
  "aufbau:vitamind": DGE_ES,
  "familie:bewegung": "Guía de la OMS con recomendaciones propias para el embarazo y el posparto, además de una declaración de la sociedad estadounidense de ginecología y obstetricia.",
  "familie:beckenboden": "Revisión Cochrane de 46 estudios con 10.832 mujeres. El entrenamiento probablemente ayuda a prevenir; como tratamiento, su efecto es incierto. Muchos estudios eran pequeños y tenían un riesgo de sesgo de moderado a alto.",
  "familie:ernaehrung": DGE_ES,
  "familie:naehrstoffe": DGE_ES,
  "familie:vitamind": DGE_ES,
  "perimenopause:bewegung": "Guía de la OMS, además de un metaanálisis de 12 estudios aleatorizados sobre entrenamiento de fuerza tras la menopausia. La mejora de fuerza y forma física está clara; en la densidad ósea los resultados son menos coherentes.",
  "perimenopause:ernaehrung": DGE_ES,
  "perimenopause:vitamind": DGE_ES,
  "menopause:bewegung": "Metaanálisis de 40 estudios con 2230 mujeres: la densidad ósea aumentó de forma medible, pero solo unas centésimas de gramo por centímetro cuadrado.",
  "menopause:ernaehrung": DGE_ES,
  "menopause:vitamind": DGE_ES,
};

export const WARUM: Record<Language, Saetze> = { de: DE, en: EN, es: ES };

export function warum(kontext: string, thema: string, lang: Language): string | undefined {
  return WARUM[lang][`${kontext}:${thema}`];
}
