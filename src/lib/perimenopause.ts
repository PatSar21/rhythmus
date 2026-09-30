import type { Prognose } from "./prognose";
import type { Language } from "./types";

/**
 * Perimenopause ernst nehmen (USP-Plan, Punkt 7).
 *
 * Kein eigener Schalter: Der Modus gilt, wenn als Lebensphase "Perimenopause"
 * eingestellt ist. Er ändert drei Dinge – ehrlichere Vorhersagen, die
 * Symptomgruppe "Wechseljahre" (`symptoms.ts`) und eigene Anlässe im
 * Zyklusbericht (`terminFragen.ts`). Die Sachaussagen stammen aus dem Artikel
 * "perimenopause-anzeichen" und seinen Quellen (NHS, ESE-Leitlinie 2025).
 */

export function istPeri(lifeStage: string): boolean {
  return lifeStage === "perimenopause";
}

export function istWechseljahre(lifeStage: string): boolean {
  return lifeStage === "perimenopause" || lifeStage === "menopause";
}

/**
 * Ab dieser Spanne zwischen kürzestem und längstem der letzten Zyklen nennt die
 * App den Eisprung nicht mehr als Datumsbereich. Eine Anzeigeregel, kein
 * medizinischer Grenzwert: Bei einer Woche Unterschied ist die Eisprung-Spanne
 * (dazu 11 bis 17 Tage Lutealphase) schon über zwei Wochen breit.
 */
export const SPANNE_UNRUHIG = 7;

/** Schwanken die eigenen Zyklen so stark, dass eine Eisprung-Angabe nichts mehr taugt? */
export function zyklenUnruhig(p: Prognose): boolean {
  if (p.art !== "spanne") return false;
  return p.laengster - p.kuerzester >= SPANNE_UNRUHIG || p.laengster > 35 || p.kuerzester < 21;
}

export const PERI_QUELLEN = ["nhsMenopause", "nhsMenopauseSymptome", "lumsden2025"] as const;
export const PERI_ARTIKEL = "perimenopause-anzeichen";

interface PeriTexte {
  titel: string;
  unruhig: (kurz: number, lang: number) => string;
  ruhig: string;
  tageSeit: (n: number) => string;
  verhuetung: string;
  symptome: string;
  eisprungUnsicher: string;
  mehr: string;
}

export const PERI_TEXTE: Record<Language, PeriTexte> = {
  de: {
    titel: "Perimenopause in Rhythmus",
    unruhig: (k, l) =>
      `Deine letzten Zyklen dauerten ${k} bis ${l} Tage. Bei so viel Schwankung ist jede Vorhersage grob, deshalb nennen wir für den Eisprung kein Datum mehr. In der Perimenopause werden Zyklen oft unregelmäßiger.`,
    ruhig: "Werden deine Zyklen unregelmäßiger, wird jede Vorhersage grober. Rhythmus zeigt das dann offen, statt ein genaues Datum zu behaupten.",
    tageSeit: (n) => `Deine letzte eingetragene Periode begann vor ${n} ${n === 1 ? "Tag" : "Tagen"}.`,
    verhuetung:
      "Schwanger werden ist noch möglich. Der NHS rät, weiter zu verhüten: ab 50 bis ein Jahr nach der letzten Periode, zwischen 40 und 49 bis zwei Jahre danach. Der errechnete Eisprung ist keine Verhütungsmethode.",
    symptome:
      "Unter „Symptome“ gibt es die Gruppe „Wechseljahre“ mit Anzeichen, die der NHS nennt, etwa Hitzewallungen, Nachtschweiß und Schlafprobleme. Der Zyklusbericht zeigt, wann sie auftreten, und nennt Fragen für das Arztgespräch.",
    eisprungUnsicher: "nicht sicher vorhersagbar",
    mehr: "Zum Artikel: Perimenopause",
  },
  en: {
    titel: "Perimenopause in Rhythmus",
    unruhig: (k, l) =>
      `Your last cycles lasted ${k} to ${l} days. With this much variation any prediction is rough, so we no longer give a date for ovulation. Cycles often become more irregular in perimenopause.`,
    ruhig: "If your cycles become more irregular, every prediction gets rougher. Rhythmus will say so openly rather than claim an exact date.",
    tageSeit: (n) => `Your last logged period started ${n} ${n === 1 ? "day" : "days"} ago.`,
    verhuetung:
      "Pregnancy is still possible. The NHS advises continuing contraception: from 50, until one year after your last period; between 40 and 49, until two years after it. The calculated ovulation is not a method of contraception.",
    symptome:
      "Under “Symptoms” there's a “Menopause” group with signs the NHS lists, such as hot flushes, night sweats and sleep problems. The cycle report shows when they occur and suggests questions for your appointment.",
    eisprungUnsicher: "can't be predicted reliably",
    mehr: "Read the article: Perimenopause",
  },
  es: {
    titel: "La perimenopausia en Rhythmus",
    unruhig: (k, l) =>
      `Tus últimos ciclos duraron entre ${k} y ${l} días. Con tanta variación, cualquier predicción es aproximada, así que ya no damos una fecha para la ovulación. En la perimenopausia los ciclos suelen volverse más irregulares.`,
    ruhig: "Si tus ciclos se vuelven más irregulares, cualquier predicción será más aproximada. Rhythmus lo dirá abiertamente en vez de dar una fecha exacta.",
    tageSeit: (n) => `Tu última regla registrada empezó hace ${n} ${n === 1 ? "día" : "días"}.`,
    verhuetung:
      "El embarazo todavía es posible. El NHS recomienda seguir usando anticonceptivos: a partir de los 50, hasta un año después de la última regla; entre los 40 y los 49, hasta dos años después. La ovulación calculada no es un método anticonceptivo.",
    symptome:
      "En «Síntomas» hay un grupo «Menopausia» con señales que nombra el NHS, como sofocos, sudores nocturnos y problemas de sueño. El informe del ciclo muestra cuándo aparecen y propone preguntas para la consulta.",
    eisprungUnsicher: "no se puede predecir con fiabilidad",
    mehr: "Ver el artículo: perimenopausia",
  },
};
