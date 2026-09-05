/**
 * Trennt Hinweise, die für ALLE einer Lebensphase gelten, von solchen, die nur
 * für einen bestimmten Fall gelten.
 *
 * Anlass: Auf der Trainingsseite stand unter „Dein Trainingsfokus in Kernjahre"
 * eine Liste aus drei Zeilen — ohne Kinderwunsch, Schwangerschaft, Postpartum.
 * Alle drei mit demselben Zielscheiben-Symbol, alle drei als „dein Fokus"
 * überschrieben. Wer weder schwanger ist noch stillt, las also zwei Absätze
 * über etwas, das sie nicht betrifft, ohne dass die Seite das kenntlich machte.
 *
 * Die App weiß nicht, ob jemand schwanger ist — sie fragt es nicht, und sie
 * sollte es auch nicht raten. Deshalb wird hier nichts weggefiltert, sondern
 * sichtbar gemacht, für wen eine Zeile gilt.
 */

/**
 * Fälle, die als Vorspann vor einem Doppelpunkt stehen können.
 *
 * Ausdrücklich eine Liste und keine Regel „alles vor dem ersten Doppelpunkt":
 * Im selben Inhalt stehen Zeilen wie „Protein: 1,6–1,8 g pro kg" oder
 * „2x/Woche gezielt Stoßbelastung: Sprünge, Seilspringen". Die tragen auch
 * einen Doppelpunkt, sind aber Inhalt und kein Fall.
 */
const DEFAULT_PREFIXES = ["Ohne Schwangerschaft/Stillzeit", "Ohne Kinderwunsch"];

const CONDITIONAL_PREFIXES = [
  "Kinderwunsch/Schwangerschaft",
  "Schwangerschaft",
  "Postpartum",
  "Stillzeit",
];

// Längere zuerst, damit "Kinderwunsch/Schwangerschaft" nicht als
// "Schwangerschaft" durchgeht und "Ohne Schwangerschaft/Stillzeit" nicht als
// Fall statt als Normalfall.
const SCENARIO_PREFIXES = [...DEFAULT_PREFIXES, ...CONDITIONAL_PREFIXES].sort((a, b) => b.length - a.length);

export interface FocusItem {
  /** Der Fall, für den die Zeile gilt. Fehlt, wenn sie allgemein gilt. */
  scenario?: string;
  /** Ob dieser Fall der Normalfall ist ("Ohne Kinderwunsch", "Ohne Schwangerschaft/Stillzeit"). */
  isDefault: boolean;
  text: string;
}

export function splitFocusItem(item: string): FocusItem {
  for (const prefix of SCENARIO_PREFIXES) {
    if (item.startsWith(`${prefix}: `)) {
      return {
        scenario: prefix,
        isDefault: DEFAULT_PREFIXES.includes(prefix),
        text: item.slice(prefix.length + 2),
      };
    }
  }
  return { isDefault: true, text: item };
}

export interface PartitionedFocus {
  /**
   * Gilt für alle in dieser Lebensphase — einschließlich der ausdrücklichen
   * Normalfälle wie "Ohne Kinderwunsch". Genau die standen bisher
   * gleichberechtigt neben den Sonderfällen; in den Kernjahren war jede der
   * drei Zeilen ein Fall, ohne dass die Seite den Normalfall hervorhob.
   */
  general: FocusItem[];
  /** Gilt nur im jeweils genannten Fall — Schwangerschaft, Stillzeit, Postpartum. */
  conditional: FocusItem[];
}

export function partitionFocus(items: string[]): PartitionedFocus {
  const general: FocusItem[] = [];
  const conditional: FocusItem[] = [];
  for (const item of items) {
    const split = splitFocusItem(item);
    (split.isDefault ? general : conditional).push(split);
  }
  return { general, conditional };
}
