/**
 * Seitenwechsel per Wischen.
 *
 * Die Entscheidung, ob eine Beruehrung ein Wischen war, steht hier getrennt von
 * den Ereignis-Zuhoerern — sie ist der Teil, der falsch liegen kann, und der
 * einzige, der sich ohne Finger pruefen laesst.
 *
 * Die Schwellen sind kein Geschmack, sondern Abgrenzung gegen drei Dinge, die
 * die App sonst kaputtmachen wuerden: das senkrechte Scrollen (jede Seite ist
 * laenger als der Bildschirm), das Auf- und Zuziehen zweier Finger, und die
 * Ruecknavigation, die iOS selbst am linken Rand anbietet.
 */

/** Waagerechte Strecke, ab der eine Beruehrung als Wischen gilt. */
export const MIN_STRECKE = 60;

/**
 * Wie viel waagerechter als senkrecht die Bewegung sein muss.
 *
 * Ohne diese Bedingung wuerde jedes leicht schraege Scrollen die Seite
 * wechseln — und zwar genau dann, wenn jemand schnell durch eine lange Liste
 * fahren will.
 */
export const MIN_VERHAELTNIS = 1.8;

/** Laenger gehaltene Beruehrungen sind kein Wischen, sondern Ziehen oder Zoegern. */
export const MAX_DAUER_MS = 700;

/**
 * Abstand vom linken Rand, in dem gar nicht ausgewertet wird.
 *
 * Dort liegt in iOS die systemeigene Zurueck-Geste. Zwei Navigationen auf
 * derselben Bewegung waeren schlimmer als gar keine.
 */
export const RANDZONE = 24;

export interface Geste {
  startX: number;
  dx: number;
  dy: number;
  dauerMs: number;
  /** Anzahl der Finger zu Beginn. Mehr als einer heisst zoomen, nicht wischen. */
  finger: number;
  /** Breite des Fensters, fuer die Randzone. */
  breite: number;
}

export type Richtung = "vor" | "zurueck" | null;

/** In welche Richtung die Geste zeigt — oder `null`, wenn sie keine ist. */
export function richtungVon(g: Geste): Richtung {
  if (g.finger !== 1) return null;
  if (g.dauerMs > MAX_DAUER_MS) return null;
  if (g.startX < RANDZONE || g.startX > g.breite - RANDZONE) return null;
  if (Math.abs(g.dx) < MIN_STRECKE) return null;
  if (Math.abs(g.dx) < Math.abs(g.dy) * MIN_VERHAELTNIS) return null;
  // Nach links gewischt heisst vorwaerts — der Inhalt wandert mit dem Finger.
  return g.dx < 0 ? "vor" : "zurueck";
}

/**
 * Die Seite, auf der man nach dem Wischen landet.
 *
 * Gibt `null` zurueck, wenn es keine gibt: am Anfang und am Ende der Reihe wird
 * nicht umgebrochen. Ein Sprung von "Profil" zurueck auf "Heute" waere kein
 * Weiterblaettern mehr, sondern ein Ortswechsel ohne Ankuendigung.
 */
export function zielSeite(aktuell: string, richtung: Richtung, reihenfolge: readonly string[]): string | null {
  if (!richtung) return null;
  const i = reihenfolge.indexOf(aktuell);
  if (i === -1) return null; // Unterseite: dort wird nicht geblaettert.
  const ziel = richtung === "vor" ? i + 1 : i - 1;
  if (ziel < 0 || ziel >= reihenfolge.length) return null;
  return reihenfolge[ziel];
}

/**
 * Wo nicht geblaettert wird.
 *
 * Eingabefelder: Dort zieht man waagerecht, um Text zu markieren. Wer mitten im
 * Markieren die Seite gewechselt bekommt, verliert seine Eingabe aus dem Blick.
 * `data-no-swipe` ist der Weg, weitere Bereiche mit eigener waagerechter
 * Bedienung auszunehmen, ohne diese Liste anzufassen.
 */
const AUSGENOMMEN = "[data-no-swipe], input, textarea, select";

/** Ob an dieser Stelle ueberhaupt gewischt werden darf. */
export function darfWischen(ziel: Element | null): boolean {
  return !ziel?.closest?.(AUSGENOMMEN);
}
