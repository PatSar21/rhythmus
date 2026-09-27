/**
 * Symbol zu einer Listenzeile, nach Stichwort statt immer dasselbe.
 *
 * Vorher trug jede Zeile unter "Ernaehrung heute" ein 🥗 und jede Zeile im
 * Trainingsfokus ein 🎯 — drei-, viermal untereinander. Das las sich wie ein
 * Platzhalter. Gesucht wird im deutschen Originaltext (vor der Uebersetzung),
 * die erste passende Regel gewinnt; ohne Treffer bleibt das bisherige Symbol.
 */
type Regel = [RegExp, string];

const ESSEN: Regel[] = [
  [/fleisch|hähnchen|fisch|protein/i, "🍗"],
  [/linsen|kichererbsen|hülsenfrüchte|bohnen/i, "🫘"],
  [/vitamin c|paprika|zitrone|orange|zitrus/i, "🍊"],
  [/tee|ingwer|kurkuma/i, "🍵"],
  [/kürbiskerne|nüsse|walnuss|zink/i, "🌰"],
  [/schokolade/i, "🍫"],
  [/banane/i, "🍌"],
  [/beeren/i, "🫐"],
  [/milch|joghurt|kalzium|käse/i, "🥛"],
  [/fermentiert|kimchi|sauerkraut/i, "🥬"],
  [/blattgemüse|spinat|gemüse/i, "🥦"],
  [/vollkorn|quinoa|kohlenhydrat|hafer|ballaststoff/i, "🌾"],
  [/süßkartoffel|kartoffel/i, "🍠"],
  [/fett|omega|olivenöl/i, "🫒"],
  [/flüssigkeit|wasser/i, "💧"],
  [/kalorien|kcal|nährstoffdichte/i, "🍽️"],
  [/schwangerschaft|stillzeit|folsäure/i, "🤰"],
];

const SPORT: Regel[] = [
  [/zone-2|cardio|hiit|ausdauer/i, "🏃‍♀️"],
  [/sprünge|seilspringen|stoßbelastung/i, "🦘"],
  [/gleichgewicht|balance/i, "🧘‍♀️"],
  [/deload|regeneration|rückbildung|beckenboden/i, "🌙"],
  [/follikelphase|ovulation|zyklus/i, "🗓️"],
  [/kraft|kniebeugen|kreuzheben|grundübungen|gewicht/i, "🏋️‍♀️"],
];

function finde(text: string, regeln: Regel[], rueckfall: string): string {
  for (const [muster, symbol] of regeln) if (muster.test(text)) return symbol;
  return rueckfall;
}

export const foodEmoji = (text: string) => finde(text, ESSEN, "🥗");
export const sportEmoji = (text: string) => finde(text, SPORT, "🎯");
