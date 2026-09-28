import type { SourceId } from "./sources";
import type { Stufe } from "./phaseFakten";
import type { Language, LifeStageId } from "./types";

/**
 * Was je Lebensphase bekannt ist – gleiches Verfahren wie `phaseFakten.ts`.
 *
 * Freigegeben am 28.09.2026 nach `docs/lebensphasen-1.6.0-entwurf.md`. Vorher
 * standen hier Anweisungen und Zahlen, die die Prüfung nicht überstanden:
 * "Krafttraining 4x/Woche" (WHO: 2 oder mehr Tage), "Kalzium 1200–1500 mg"
 * (DGE: 1000 mg), "Schwangerschaft +300 kcal ab 2. Trimester" (DGE: +250 im
 * 2., +500 im 3.), "Beckenboden Pflicht", "6–12 Wochen Reha" und
 * Supplement-Vorschläge nach Profil (Kreatin, Omega-3, B-Komplex …).
 *
 * Nährstoffe stehen hier nur, wo eine offizielle Stelle eine Ergänzung
 * empfiehlt: Folsäure, Jod, Vitamin D bei fehlender Eigenbildung.
 */

export type LpThema = "worum" | "bewegung" | "beckenboden" | "ernaehrung" | "naehrstoffe" | "vitamind" | "hormontherapie";

export interface LpBlock {
  thema: LpThema;
  stufe?: Stufe;
  text: string;
  quellen: SourceId[];
}

export const LP_THEMA_LABEL: Record<Language, Record<LpThema, string>> = {
  de: {
    worum: "Worum es geht",
    bewegung: "Bewegung",
    beckenboden: "Beckenboden",
    ernaehrung: "Ernährung",
    naehrstoffe: "Offiziell empfohlene Ergänzungen",
    vitamind: "Vitamin D",
    hormontherapie: "Hormontherapie",
  },
  en: {
    worum: "What this is about",
    bewegung: "Exercise",
    beckenboden: "Pelvic floor",
    ernaehrung: "Nutrition",
    naehrstoffe: "Officially recommended supplements",
    vitamind: "Vitamin D",
    hormontherapie: "Hormone therapy",
  },
  es: {
    worum: "De qué se trata",
    bewegung: "Movimiento",
    beckenboden: "Suelo pélvico",
    ernaehrung: "Alimentación",
    naehrstoffe: "Suplementos recomendados oficialmente",
    vitamind: "Vitamina D",
    hormontherapie: "Terapia hormonal",
  },
};

type Texte = Record<LifeStageId, LpBlock[]>;

const DE: Texte = {
  aufbau: [
    {
      thema: "worum",
      stufe: "belegt",
      text: "Die Knochenmasse wird vor allem in Kindheit und Jugend aufgebaut. Der Lebensstil bestimmt etwa 20 bis 40 % der maximalen Knochenmasse im Erwachsenenalter; am besten belegt sind Kalzium und Bewegung.",
      quellen: ["weaver2016"],
    },
    {
      thema: "bewegung",
      stufe: "belegt",
      text: "Die WHO empfiehlt Erwachsenen 150 bis 300 Minuten moderate oder 75 bis 150 Minuten intensive Ausdauerbewegung pro Woche und Krafttraining für alle großen Muskelgruppen an 2 oder mehr Tagen.",
      quellen: ["who2020"],
    },
    {
      thema: "ernaehrung",
      stufe: "belegt",
      text: "Die DGE empfiehlt 1000 mg Kalzium am Tag, für 15- bis 18-Jährige 1200 mg, und 0,8 g Protein pro kg Körpergewicht. Wer regelmäßig Kraft trainiert, braucht nach Einschätzung von Sportfachgesellschaften mehr; für Breitensport sieht die DGE keinen erhöhten Bedarf.",
      quellen: ["dgeCalcium", "dgeProtein", "jaeger2017"],
    },
    {
      thema: "naehrstoffe",
      stufe: "belegt",
      text: "Wer schwanger werden möchte oder könnte: 400 µg Folsäure am Tag, mindestens 4 Wochen vor einer Schwangerschaft beginnen und im ersten Drittel beibehalten.",
      quellen: ["dgeFolat"],
    },
    {
      thema: "vitamind",
      stufe: "belegt",
      text: "Bildet der Körper zu wenig Vitamin D selbst, etwa bei wenig Aufenthalt in der Sonne, empfiehlt die DGE ein Präparat mit 20 µg am Tag. Bei ausreichend Sonne ist es nicht nötig.",
      quellen: ["dgeVitaminD"],
    },
  ],
  familie: [
    {
      thema: "bewegung",
      stufe: "belegt",
      text: "Die WHO empfiehlt Erwachsenen 150 bis 300 Minuten moderate Ausdauerbewegung pro Woche und Krafttraining an 2 oder mehr Tagen. In Schwangerschaft und Wochenbett empfiehlt die WHO mindestens 150 Minuten moderate Bewegung pro Woche, Kraft- und Ausdauertraining eingeschlossen. Wer vorher regelmäßig oder intensiv trainiert hat, kann das laut WHO und der US-Fachgesellschaft ACOG fortsetzen, sofern keine Komplikationen vorliegen – abgestimmt mit Ärztin oder Hebamme.",
      quellen: ["who2020", "acog2020"],
    },
    {
      thema: "beckenboden",
      stufe: "kleiner_effekt",
      text: "Gezieltes Beckenbodentraining früh in der Schwangerschaft kann bei Frauen ohne Beschwerden späterer Inkontinenz vorbeugen. Als allgemeines Programm nach der Geburt ist die Wirkung unsicher; bei Beschwerden hilft eine gezielte Anleitung eher als ein Standardprogramm.",
      quellen: ["woodley2020"],
    },
    {
      thema: "ernaehrung",
      stufe: "belegt",
      text: "Schwangerschaft: etwa +250 kcal am Tag im 2. Trimester und +500 kcal im 3. Trimester. Ausschließliches Stillen in den ersten 4 bis 6 Monaten: etwa +500 kcal. Das gilt bei Normalgewicht vor der Schwangerschaft; entscheidend ist die Gewichtsentwicklung.",
      quellen: ["dgeEnergie"],
    },
    {
      thema: "naehrstoffe",
      stufe: "belegt",
      text: "Kinderwunsch und frühe Schwangerschaft: 400 µg Folsäure am Tag, mindestens 4 Wochen vor der Schwangerschaft beginnen und im ersten Drittel beibehalten. Schwangerschaft: zusätzlich 100 (bis 150) µg Jod am Tag, Stillzeit 100 µg – nach ärztlicher Rücksprache, besonders bei Schilddrüsenerkrankungen.",
      quellen: ["dgeFolat", "dgeJod"],
    },
    {
      thema: "vitamind",
      stufe: "belegt",
      text: "Bildet der Körper zu wenig Vitamin D selbst, etwa bei wenig Aufenthalt in der Sonne, empfiehlt die DGE ein Präparat mit 20 µg am Tag, auch in Schwangerschaft und Stillzeit. Bei ausreichend Sonne ist es nicht nötig.",
      quellen: ["dgeVitaminD"],
    },
  ],
  perimenopause: [
    {
      thema: "worum",
      text: "Die Jahre vor der letzten Periode. Zyklen werden oft unregelmäßiger, und die Phasenrechnung in Rhythmus wird ungenauer.",
      quellen: [],
    },
    {
      thema: "bewegung",
      stufe: "belegt",
      text: "Dieselben WHO-Empfehlungen wie für alle Erwachsenen: 150 bis 300 Minuten moderate Bewegung pro Woche und Krafttraining an 2 oder mehr Tagen. Krafttraining verbessert bei Frauen nach der Menopause Kraft und Fitness deutlich; die Wirkung auf die Knochendichte ist umstrittener.",
      quellen: ["who2020", "gonzalezgalvez2024"],
    },
    {
      thema: "ernaehrung",
      stufe: "belegt",
      text: "Die DGE empfiehlt 1000 mg Kalzium und 0,8 g Protein pro kg Körpergewicht am Tag.",
      quellen: ["dgeCalcium", "dgeProtein"],
    },
    {
      thema: "vitamind",
      stufe: "belegt",
      text: "Bildet der Körper zu wenig Vitamin D selbst, etwa bei wenig Aufenthalt in der Sonne, empfiehlt die DGE ein Präparat mit 20 µg am Tag. Bei ausreichend Sonne ist es nicht nötig.",
      quellen: ["dgeVitaminD"],
    },
  ],
  menopause: [
    {
      thema: "bewegung",
      stufe: "kleiner_effekt",
      text: "Regelmäßiges Training verbessert die Knochendichte nach der Menopause messbar, aber in kleinem Umfang; kombiniertes Kraft- und Ausdauertraining schnitt in einer Meta-Analyse mit 40 Studien am besten ab. Ab 65 empfiehlt die WHO an 3 oder mehr Tagen pro Woche ein vielseitiges Training mit Schwerpunkt auf Gleichgewicht und Kraft.",
      quellen: ["hejazi2025", "who2020"],
    },
    {
      thema: "ernaehrung",
      stufe: "belegt",
      text: "Die DGE empfiehlt 1000 mg Kalzium am Tag und 0,8 g Protein pro kg Körpergewicht, ab 65 Jahren 1,0 g.",
      quellen: ["dgeCalcium", "dgeProtein"],
    },
    {
      thema: "vitamind",
      stufe: "belegt",
      text: "Bildet der Körper zu wenig Vitamin D selbst – etwa bei wenig Aufenthalt in der Sonne oder im höheren Alter –, empfiehlt die DGE ein Präparat mit 20 µg am Tag. Bei ausreichend Sonne ist es nicht nötig.",
      quellen: ["dgeVitaminD"],
    },
    {
      thema: "hormontherapie",
      text: "Eine ärztliche Entscheidung, kein Supplement. Rhythmus beschreibt sie nicht.",
      quellen: [],
    },
  ],
};

const EN: Texte = {
  aufbau: [
    {
      thema: "worum",
      stufe: "belegt",
      text: "Bone mass is built mainly in childhood and adolescence. Lifestyle accounts for roughly 20 to 40% of peak adult bone mass; calcium and physical activity have the strongest evidence.",
      quellen: ["weaver2016"],
    },
    {
      thema: "bewegung",
      stufe: "belegt",
      text: "The WHO recommends that adults do 150 to 300 minutes of moderate or 75 to 150 minutes of vigorous aerobic activity per week, plus muscle-strengthening for all major muscle groups on 2 or more days.",
      quellen: ["who2020"],
    },
    {
      thema: "ernaehrung",
      stufe: "belegt",
      text: "The German Nutrition Society (DGE) recommends 1000 mg of calcium a day, 1200 mg for 15- to 18-year-olds, and 0.8 g of protein per kg of body weight. Sports nutrition societies consider the need higher for people who do regular strength training; for recreational exercise the DGE sees no increased need.",
      quellen: ["dgeCalcium", "dgeProtein", "jaeger2017"],
    },
    {
      thema: "naehrstoffe",
      stufe: "belegt",
      text: "If you want to or could become pregnant: 400 µg of folic acid a day, starting at least 4 weeks before a pregnancy and continuing through the first trimester.",
      quellen: ["dgeFolat"],
    },
    {
      thema: "vitamind",
      stufe: "belegt",
      text: "If your body makes too little vitamin D itself, for example with little time in the sun, the DGE recommends a supplement of 20 µg a day. With enough sun it isn't needed.",
      quellen: ["dgeVitaminD"],
    },
  ],
  familie: [
    {
      thema: "bewegung",
      stufe: "belegt",
      text: "The WHO recommends that adults do 150 to 300 minutes of moderate aerobic activity per week and muscle-strengthening on 2 or more days. During pregnancy and after birth, the WHO recommends at least 150 minutes of moderate activity per week, including strength and aerobic training. Women who trained regularly or vigorously before can continue, according to the WHO and the US society ACOG, as long as there are no complications – in consultation with a doctor or midwife.",
      quellen: ["who2020", "acog2020"],
    },
    {
      thema: "beckenboden",
      stufe: "kleiner_effekt",
      text: "Targeted pelvic floor training early in pregnancy can help prevent later incontinence in women without symptoms. As a general programme after birth its effect is uncertain; if you have symptoms, individual guidance tends to help more than a standard programme.",
      quellen: ["woodley2020"],
    },
    {
      thema: "ernaehrung",
      stufe: "belegt",
      text: "Pregnancy: about +250 kcal a day in the 2nd trimester and +500 kcal in the 3rd. Exclusive breastfeeding in the first 4 to 6 months: about +500 kcal. This applies at a normal weight before pregnancy; what matters is how your weight develops.",
      quellen: ["dgeEnergie"],
    },
    {
      thema: "naehrstoffe",
      stufe: "belegt",
      text: "Trying to conceive and early pregnancy: 400 µg of folic acid a day, starting at least 4 weeks before pregnancy and continuing through the first trimester. Pregnancy: an additional 100 (up to 150) µg of iodine a day, breastfeeding 100 µg – after talking to a doctor, especially with thyroid conditions.",
      quellen: ["dgeFolat", "dgeJod"],
    },
    {
      thema: "vitamind",
      stufe: "belegt",
      text: "If your body makes too little vitamin D itself, for example with little time in the sun, the DGE recommends a supplement of 20 µg a day, including during pregnancy and breastfeeding. With enough sun it isn't needed.",
      quellen: ["dgeVitaminD"],
    },
  ],
  perimenopause: [
    {
      thema: "worum",
      text: "The years before the last period. Cycles often become more irregular, and the phase calculation in Rhythmus becomes less accurate.",
      quellen: [],
    },
    {
      thema: "bewegung",
      stufe: "belegt",
      text: "The same WHO recommendations as for all adults: 150 to 300 minutes of moderate activity per week and muscle-strengthening on 2 or more days. Strength training clearly improves strength and fitness in women after menopause; its effect on bone density is more debated.",
      quellen: ["who2020", "gonzalezgalvez2024"],
    },
    {
      thema: "ernaehrung",
      stufe: "belegt",
      text: "The DGE recommends 1000 mg of calcium and 0.8 g of protein per kg of body weight a day.",
      quellen: ["dgeCalcium", "dgeProtein"],
    },
    {
      thema: "vitamind",
      stufe: "belegt",
      text: "If your body makes too little vitamin D itself, for example with little time in the sun, the DGE recommends a supplement of 20 µg a day. With enough sun it isn't needed.",
      quellen: ["dgeVitaminD"],
    },
  ],
  menopause: [
    {
      thema: "bewegung",
      stufe: "kleiner_effekt",
      text: "Regular training improves bone density after menopause measurably, but only slightly; combined strength and aerobic training did best in a meta-analysis of 40 studies. From 65, the WHO recommends varied training focused on balance and strength on 3 or more days a week.",
      quellen: ["hejazi2025", "who2020"],
    },
    {
      thema: "ernaehrung",
      stufe: "belegt",
      text: "The DGE recommends 1000 mg of calcium a day and 0.8 g of protein per kg of body weight, 1.0 g from age 65.",
      quellen: ["dgeCalcium", "dgeProtein"],
    },
    {
      thema: "vitamind",
      stufe: "belegt",
      text: "If your body makes too little vitamin D itself – for example with little time in the sun or at an older age – the DGE recommends a supplement of 20 µg a day. With enough sun it isn't needed.",
      quellen: ["dgeVitaminD"],
    },
    {
      thema: "hormontherapie",
      text: "A medical decision, not a supplement. Rhythmus doesn't describe it.",
      quellen: [],
    },
  ],
};

const ES: Texte = {
  aufbau: [
    {
      thema: "worum",
      stufe: "belegt",
      text: "La masa ósea se forma sobre todo en la infancia y la adolescencia. El estilo de vida determina alrededor del 20 al 40 % de la masa ósea máxima en la edad adulta; lo mejor demostrado es el calcio y el ejercicio.",
      quellen: ["weaver2016"],
    },
    {
      thema: "bewegung",
      stufe: "belegt",
      text: "La OMS recomienda a los adultos de 150 a 300 minutos de actividad aeróbica moderada o de 75 a 150 minutos de actividad intensa a la semana, y trabajo de fuerza para todos los grandes grupos musculares 2 o más días.",
      quellen: ["who2020"],
    },
    {
      thema: "ernaehrung",
      stufe: "belegt",
      text: "La Sociedad Alemana de Nutrición (DGE) recomienda 1000 mg de calcio al día, 1200 mg de 15 a 18 años, y 0,8 g de proteína por kg de peso. Según las sociedades de nutrición deportiva, quien entrena fuerza con regularidad necesita más; para el deporte recreativo la DGE no ve una necesidad mayor.",
      quellen: ["dgeCalcium", "dgeProtein", "jaeger2017"],
    },
    {
      thema: "naehrstoffe",
      stufe: "belegt",
      text: "Si quieres o podrías quedarte embarazada: 400 µg de ácido fólico al día, empezando al menos 4 semanas antes del embarazo y manteniéndolo durante el primer trimestre.",
      quellen: ["dgeFolat"],
    },
    {
      thema: "vitamind",
      stufe: "belegt",
      text: "Si el cuerpo produce poca vitamina D por sí mismo, por ejemplo al pasar poco tiempo al sol, la DGE recomienda un suplemento de 20 µg al día. Con suficiente sol no hace falta.",
      quellen: ["dgeVitaminD"],
    },
  ],
  familie: [
    {
      thema: "bewegung",
      stufe: "belegt",
      text: "La OMS recomienda a los adultos de 150 a 300 minutos de actividad aeróbica moderada a la semana y fuerza 2 o más días. En el embarazo y el posparto, la OMS recomienda al menos 150 minutos de actividad moderada a la semana, con entrenamiento de fuerza y aeróbico. Quien entrenaba antes con regularidad o intensidad puede seguir haciéndolo, según la OMS y la sociedad estadounidense ACOG, si no hay complicaciones, siempre de acuerdo con su médica o matrona.",
      quellen: ["who2020", "acog2020"],
    },
    {
      thema: "beckenboden",
      stufe: "kleiner_effekt",
      text: "El entrenamiento específico del suelo pélvico al principio del embarazo puede prevenir la incontinencia posterior en mujeres sin molestias. Como programa general tras el parto, su efecto es incierto; si hay molestias, ayuda más una orientación individual que un programa estándar.",
      quellen: ["woodley2020"],
    },
    {
      thema: "ernaehrung",
      stufe: "belegt",
      text: "Embarazo: unas +250 kcal al día en el segundo trimestre y +500 kcal en el tercero. Lactancia exclusiva en los primeros 4 a 6 meses: unas +500 kcal. Vale para un peso normal antes del embarazo; lo decisivo es la evolución del peso.",
      quellen: ["dgeEnergie"],
    },
    {
      thema: "naehrstoffe",
      stufe: "belegt",
      text: "Deseo de embarazo y embarazo temprano: 400 µg de ácido fólico al día, empezando al menos 4 semanas antes y manteniéndolo durante el primer trimestre. Embarazo: además 100 (hasta 150) µg de yodo al día, lactancia 100 µg, tras consultarlo con tu médica, sobre todo si hay enfermedad de tiroides.",
      quellen: ["dgeFolat", "dgeJod"],
    },
    {
      thema: "vitamind",
      stufe: "belegt",
      text: "Si el cuerpo produce poca vitamina D por sí mismo, por ejemplo al pasar poco tiempo al sol, la DGE recomienda un suplemento de 20 µg al día, también en el embarazo y la lactancia. Con suficiente sol no hace falta.",
      quellen: ["dgeVitaminD"],
    },
  ],
  perimenopause: [
    {
      thema: "worum",
      text: "Los años anteriores a la última regla. Los ciclos suelen volverse más irregulares y el cálculo de fases de Rhythmus es menos preciso.",
      quellen: [],
    },
    {
      thema: "bewegung",
      stufe: "belegt",
      text: "Las mismas recomendaciones de la OMS que para todos los adultos: de 150 a 300 minutos de actividad moderada a la semana y fuerza 2 o más días. El entrenamiento de fuerza mejora claramente la fuerza y la forma física de las mujeres tras la menopausia; su efecto sobre la densidad ósea es más discutido.",
      quellen: ["who2020", "gonzalezgalvez2024"],
    },
    {
      thema: "ernaehrung",
      stufe: "belegt",
      text: "La DGE recomienda 1000 mg de calcio y 0,8 g de proteína por kg de peso al día.",
      quellen: ["dgeCalcium", "dgeProtein"],
    },
    {
      thema: "vitamind",
      stufe: "belegt",
      text: "Si el cuerpo produce poca vitamina D por sí mismo, por ejemplo al pasar poco tiempo al sol, la DGE recomienda un suplemento de 20 µg al día. Con suficiente sol no hace falta.",
      quellen: ["dgeVitaminD"],
    },
  ],
  menopause: [
    {
      thema: "bewegung",
      stufe: "kleiner_effekt",
      text: "El entrenamiento regular mejora la densidad ósea tras la menopausia de forma medible, pero poco; el entrenamiento combinado de fuerza y aeróbico fue el que mejor resultado dio en un metaanálisis de 40 estudios. A partir de los 65, la OMS recomienda 3 o más días a la semana de entrenamiento variado centrado en el equilibrio y la fuerza.",
      quellen: ["hejazi2025", "who2020"],
    },
    {
      thema: "ernaehrung",
      stufe: "belegt",
      text: "La DGE recomienda 1000 mg de calcio al día y 0,8 g de proteína por kg de peso, 1,0 g a partir de los 65 años.",
      quellen: ["dgeCalcium", "dgeProtein"],
    },
    {
      thema: "vitamind",
      stufe: "belegt",
      text: "Si el cuerpo produce poca vitamina D por sí mismo, por ejemplo al pasar poco tiempo al sol o a edades avanzadas, la DGE recomienda un suplemento de 20 µg al día. Con suficiente sol no hace falta.",
      quellen: ["dgeVitaminD"],
    },
    {
      thema: "hormontherapie",
      text: "Una decisión médica, no un suplemento. Rhythmus no la describe.",
      quellen: [],
    },
  ],
};

export const LEBENSPHASEN_FAKTEN: Record<Language, Texte> = { de: DE, en: EN, es: ES };

/** Neutrale Kurzbeschreibung für die Auswahl im Onboarding. */
export const LP_UNTERTITEL: Record<Language, Record<LifeStageId, string>> = {
  de: {
    aufbau: "Die Jahre, in denen Knochen- und Muskelmasse aufgebaut werden.",
    familie: "Die Jahre, in denen Schwangerschaft und Stillzeit ein Thema sein können.",
    perimenopause: "Die Jahre vor der letzten Periode – Zyklen werden oft unregelmäßiger.",
    menopause: "Die Zeit nach der letzten Periode.",
  },
  en: {
    aufbau: "The years when bone and muscle mass are built.",
    familie: "The years when pregnancy and breastfeeding may be on the cards.",
    perimenopause: "The years before the last period – cycles often become more irregular.",
    menopause: "The time after the last period.",
  },
  es: {
    aufbau: "Los años en que se forman la masa ósea y muscular.",
    familie: "Los años en que el embarazo y la lactancia pueden ser un tema.",
    perimenopause: "Los años antes de la última regla: los ciclos suelen volverse más irregulares.",
    menopause: "La etapa después de la última regla.",
  },
};

/** Hinweis unter dem Proteinziel: woher die Zahl kommt und was für Kraftsport gilt. */
export const PROTEIN_HINWEIS: Record<Language, string> = {
  de: "Nach DGE: 0,8 g pro kg, ab 65 Jahren 1,0 g. Wer regelmäßig Kraft trainiert, braucht nach der Sportfachgesellschaft ISSN 1,4 bis 2,0 g pro kg.",
  en: "Per the DGE: 0.8 g per kg, 1.0 g from age 65. For regular strength training, the ISSN sports nutrition society puts the need at 1.4 to 2.0 g per kg.",
  es: "Según la DGE: 0,8 g por kg, 1,0 g a partir de los 65. Para entrenamiento de fuerza regular, la sociedad deportiva ISSN sitúa la necesidad en 1,4 a 2,0 g por kg.",
};
