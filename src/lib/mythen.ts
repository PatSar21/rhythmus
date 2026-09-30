import daten from "../content/mythen.json";
import type { Language } from "./types";

/**
 * Mythen-Check: verbreitete Behauptungen, jede mit Urteil und Quelle.
 *
 * Quelle ist `src/content/mythen.json`; `seo/build-wissen.py` baut daraus auch
 * die Seiten /wissen/mythen-check/ (und EN/ES). Jede Antwort gibt nur wieder,
 * was im verlinkten Artikel schon mit derselben Quelle steht – hier wird
 * nichts neu behauptet. Neue Einträge also erst in den Artikel, dann hierher.
 */

export type Urteil = "stimmt" | "teils" | "nicht_belegt" | "stimmt_nicht";

export interface MythosText {
  behauptung: string;
  antwort: string;
}

export interface Mythos {
  id: string;
  urteil: Urteil;
  /** Deutscher Slug des Artikels, in dem die Aussage belegt ist. */
  artikel: string;
  /** Quellen-IDs aus `wissen.json`. */
  quellen: string[];
  de: MythosText;
  en: MythosText;
  es: MythosText;
}

export const MYTHEN = daten.mythen as Mythos[];

export const URTEILE: Urteil[] = ["stimmt", "teils", "nicht_belegt", "stimmt_nicht"];

export const URTEIL_LABEL: Record<Language, Record<Urteil, string>> = {
  de: { stimmt: "Stimmt", teils: "Teilweise", nicht_belegt: "Nicht belegt", stimmt_nicht: "Stimmt nicht" },
  en: { stimmt: "True", teils: "Partly", nicht_belegt: "Not supported", stimmt_nicht: "False" },
  es: { stimmt: "Cierto", teils: "En parte", nicht_belegt: "Sin pruebas", stimmt_nicht: "Falso" },
};

/** Was die vier Urteile bedeuten – steht einmal über der Liste. */
export const URTEIL_ERKLAERUNG: Record<Language, string> = {
  de: "„Stimmt“ und „Stimmt nicht“ heißt: Die Quellen sprechen klar dafür oder dagegen. „Teilweise“: Ein Kern ist richtig, die Behauptung geht darüber hinaus. „Nicht belegt“: Die Studien zeigen den behaupteten Nutzen nicht.",
  en: "“True” and “False” mean the sources clearly support or contradict the claim. “Partly”: there's something to it, but the claim goes further. “Not supported”: the studies don't show the claimed benefit.",
  es: "«Cierto» y «Falso» significan que las fuentes respaldan o contradicen claramente la afirmación. «En parte»: hay algo de verdad, pero la afirmación va más allá. «Sin pruebas»: los estudios no muestran el beneficio que se afirma.",
};

/** Farbklasse des Urteils, dieselben Töne wie die Symbolkacheln. */
export const URTEIL_KLASSE: Record<Urteil, string> = {
  stimmt: "ic-green",
  teils: "ic-orange",
  nicht_belegt: "ic-blue",
  stimmt_nicht: "ic-coral",
};

export function mythosText(m: Mythos, lang: Language): MythosText {
  return m[lang] ?? m.de;
}
