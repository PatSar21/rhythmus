import { addDays, differenceInCalendarDays, startOfDay } from "date-fns";
import { buildCycleHistory } from "./history";
import { parseLocalDateKey } from "./cycle";
import type { PeriodLog } from "./types";

/**
 * Prognose mit Spanne statt eines festen Datums.
 *
 * Andere Apps nennen den Tag der naechsten Periode, als waere er bekannt. Er ist
 * es nicht: Zyklen schwanken, und bei mehr als der Haelfte der Frauen verschob
 * sich der Eisprung innerhalb eines Jahres um eine Woche oder mehr
 * (Malliou-Becher et al. 2026). Rhythmus zeigt deshalb, wie sicher die Rechnung
 * fuer DIESE Nutzerin ist – aus ihren eigenen Zyklen, so einfach, dass man es
 * nachrechnen kann:
 *
 * - frueheste Periode   = Beginn + kuerzester der letzten 6 Zyklen
 * - spaeteste Periode   = Beginn + laengster der letzten 6 Zyklen
 * - wahrscheinlichste   = Beginn + Median
 *
 * Der Eisprung liegt vor der naechsten Periode, die Lutealphase dauert meist
 * 11 bis 17 Tage (Cleveland Clinic). Daraus folgt eine breitere Spanne. Das ist
 * Absicht: Eine enge Eisprung-Angabe wuerde eine Genauigkeit behaupten, die keine
 * Kalenderrechnung hat – und Rhythmus ist ausdruecklich keine Verhuetung.
 */

export const MIN_ZYKLEN_FUER_SPANNE = 3;
const MAX_ZYKLEN = 6;
const LUTEAL_KURZ = 11;
const LUTEAL_LANG = 17;
const LUTEAL_TYPISCH = 14;

export interface Spanne {
  frueh: Date;
  spaet: Date;
  wahrscheinlich: Date;
}

export type Prognose =
  | {
      art: "spanne";
      periode: Spanne;
      eisprung: Spanne;
      /** Zyklen, aus denen gerechnet wurde. */
      zyklen: number;
      kuerzester: number;
      laengster: number;
      /** Eisprung-Spanne des FOLGENDEN Zyklus, falls die des laufenden schon vorbei ist. */
      eisprungDanach: Spanne;
      /** Heute liegt nach dem spaetesten erwarteten Beginn. */
      spaeterAlsSonst: boolean;
    }
  | {
      art: "zu_wenig";
      /** Grobe Rechnung aus der eingestellten Zykluslaenge, ohne Spanne. */
      periode: Date;
      eisprung: Date;
      zyklen: number;
    };

function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
}

/**
 * `beginn` ist der Beginn des laufenden Zyklus (juengste eingetragene Periode
 * oder der Startwert aus den Einstellungen).
 */
export function berechnePrognose(periodLogs: PeriodLog[], beginn: string, eingestellteLaenge: number, heute = new Date()): Prognose {
  const start = parseLocalDateKey(beginn);
  const tag = startOfDay(heute);
  const laengen = buildCycleHistory(periodLogs)
    .cycles.slice(-MAX_ZYKLEN)
    .map((c) => c.length);

  if (laengen.length < MIN_ZYKLEN_FUER_SPANNE) {
    // Ohne genug eigene Zyklen: die bisherige Kalenderrechnung, weitergezaehlt,
    // bis das Datum in der Zukunft liegt.
    let periode = addDays(start, eingestellteLaenge);
    while (periode < tag) periode = addDays(periode, eingestellteLaenge);
    return { art: "zu_wenig", periode, eisprung: addDays(periode, -LUTEAL_TYPISCH), zyklen: laengen.length };
  }

  const kuerzester = Math.min(...laengen);
  const laengster = Math.max(...laengen);
  const periode: Spanne = {
    frueh: addDays(start, kuerzester),
    spaet: addDays(start, laengster),
    wahrscheinlich: addDays(start, median(laengen)),
  };
  const eisprung: Spanne = {
    frueh: addDays(periode.frueh, -LUTEAL_LANG),
    spaet: addDays(periode.spaet, -LUTEAL_KURZ),
    wahrscheinlich: addDays(periode.wahrscheinlich, -LUTEAL_TYPISCH),
  };
  const mittel = median(laengen);
  const eisprungDanach: Spanne = {
    frueh: addDays(periode.frueh, kuerzester - LUTEAL_LANG),
    spaet: addDays(periode.spaet, laengster - LUTEAL_KURZ),
    wahrscheinlich: addDays(periode.wahrscheinlich, mittel - LUTEAL_TYPISCH),
  };
  return {
    art: "spanne",
    periode,
    eisprung,
    eisprungDanach,
    zyklen: laengen.length,
    kuerzester,
    laengster,
    spaeterAlsSonst: tag > periode.spaet,
  };
}

/** Tage von heute bis zu einem Datum (negativ = vergangen). */
export function tageBis(datum: Date, heute = new Date()): number {
  return differenceInCalendarDays(datum, startOfDay(heute));
}

/**
 * Der naechste Eisprung, der noch nicht sicher vorbei ist: die Spanne des
 * laufenden Zyklus, oder – wenn deren spaetester Tag hinter uns liegt – die des
 * folgenden. Die ist breiter, weil sich zwei Schwankungen addieren.
 */
export function naechsterEisprung(p: Extract<Prognose, { art: "spanne" }>, heute = new Date()): Spanne {
  return tageBis(p.eisprung.spaet, heute) >= 0 ? p.eisprung : p.eisprungDanach;
}
