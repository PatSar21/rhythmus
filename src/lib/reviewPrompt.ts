/**
 * Wann nach einer Bewertung gefragt wird — und wann nicht.
 *
 * Anlass: Am 07.09.2026 hatte Rhythmus im App Store **eine** Bewertung, Clue
 * 98.763 und Flo 214.015. Wer die App in der Suche findet, sieht diese Zahl
 * neben jenen — und tippt weiter. Ohne Bewertungen versickert jede Arbeit an
 * der Auffindbarkeit an dieser Stelle.
 *
 * Der Bewerten-Knopf steckt bisher in den Einstellungen, wo ihn niemand sucht.
 * Was fehlte, ist ein einziger gut gewaehlter Moment.
 *
 * Die Regeln stehen hier als reine Funktion, ohne Capacitor und ohne React:
 * Der Zeitpunkt ist die einzige Stelle, an der etwas schiefgehen kann, das die
 * Nutzerin merkt — naemlich eine Frage zur Unzeit. Reine Funktionen lassen sich
 * testen; die Plugin-Anbindung daneben reicht nur noch weiter.
 */

/** Einmal gefragt, nie wieder. Der Schluessel bleibt auch nach "Nein" gesetzt. */
export const REVIEW_ASKED_KEY = "rhythmus:reviewAsked";

/** Frühestens nach einer Woche. Wer die App seit drei Tagen hat, kann nichts beurteilen. */
export const MIN_TAGE = 7;
/** Mindestens so viele abgehakte Trainings — oder ersatzweise Zyklen (s. u.). */
export const MIN_TRAININGS = 3;
/** Zwei eingetragene Perioden heisst: die App wird ueber einen Zyklus hinweg benutzt. */
export const MIN_ZYKLEN = 2;

export interface ReviewLage {
  /** Tage seit dem ersten Start. */
  tageSeitStart: number;
  abgehakteTrainings: number;
  eingetragenePerioden: number;
  schonGefragt: boolean;
}

/**
 * Gefragt wird nur, wenn die App nachweislich benutzt wird — und nur einmal.
 *
 * Bewusst ein ODER zwischen Trainings und Perioden: Rhythmus wird von manchen
 * vor allem als Trainingsplan benutzt und von anderen vor allem als
 * Zykluskalender. Wer eines davon regelmaessig tut, hat etwas zu beurteilen.
 *
 * Bewusst NICHT gekoppelt an Zustimmung oder Bewertungshoehe: Nutzerinnen
 * vorher zu fragen, ob sie zufrieden sind, und nur die Zufriedenen in den Store
 * zu schicken, verstoesst gegen Apples Richtlinien — und faelscht das Bild, auf
 * das sich andere verlassen.
 */
export function sollNachBewertungFragen(lage: ReviewLage): boolean {
  if (lage.schonGefragt) return false;
  if (lage.tageSeitStart < MIN_TAGE) return false;
  return lage.abgehakteTrainings >= MIN_TRAININGS || lage.eingetragenePerioden >= MIN_ZYKLEN;
}

/** Tage zwischen zwei Zeitpunkten, angefangene Tage zaehlen nicht mit. */
export function tageSeit(start: Date, jetzt: Date): number {
  const ms = jetzt.getTime() - start.getTime();
  return Math.max(0, Math.floor(ms / 86_400_000));
}
