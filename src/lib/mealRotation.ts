/**
 * Welches Gericht aus einem Pool an einem bestimmten Tag drankommt.
 *
 * Vorher stand dafuer eine Zeile in `content.ts`: `options[dayIndex % options.length]`.
 * Mit vier Gerichten pro Pool hiess das: alle vier Tage dasselbe Essen. Eine Nutzerin hat
 * genau das gemeldet — "es wiederholen sich die Gerichte alle 4 Tage". Ein groesserer Pool
 * allein reicht aber nicht: Bei sieben Gerichten und einem Wochenplan, der sich ebenfalls
 * im Siebentakt wiederholt, gaebe es jeden Montag Porridge. Der Rest-Operator koppelt die
 * Auswahl immer an einen festen Takt.
 *
 * Deshalb wird nicht gerechnet, sondern gemischt: Die Zeit zerfaellt in Bloecke von der
 * Laenge des Pools, und jeder Block bekommt seine eigene, aus der Blocknummer abgeleitete
 * Reihenfolge. Das ergibt drei Zusagen, die `mealRotation.test.ts` festhaelt:
 *
 * 1. Innerhalb eines Blocks kommt jedes Gericht genau einmal — kein Gericht zweimal in
 *    `pool.length` Tagen.
 * 2. Kein Gericht an zwei Tagen hintereinander, auch nicht ueber die Blockgrenze hinweg.
 * 3. Gleicher Tag, gleiches Ergebnis — auf jedem Geraet und nach jedem Neustart.
 */

/** Kleiner deterministischer Zufallsgenerator (xorshift32). Kein Math.random: die Auswahl muss reproduzierbar sein. */
function xorshift32(seed: number): () => number {
  let state = seed | 0 || 0x9e3779b9;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 0x1_0000_0000;
  };
}

/** Mischt die Zahlen 0…laenge−1 nach Fisher-Yates, gesteuert allein vom Startwert. */
function mischung(laenge: number, startwert: number): number[] {
  const reihenfolge = Array.from({ length: laenge }, (_, i) => i);
  const zufall = xorshift32(startwert);
  for (let i = laenge - 1; i > 0; i--) {
    const j = Math.floor(zufall() * (i + 1));
    [reihenfolge[i], reihenfolge[j]] = [reihenfolge[j], reihenfolge[i]];
  }
  return reihenfolge;
}

/**
 * Reihenfolge eines Blocks. `salt` trennt die drei Mahlzeiten voneinander, damit
 * Fruehstueck, Mittag und Abendessen nicht im Gleichschritt durch ihre Pools laufen.
 */
function blockReihenfolge(laenge: number, block: number, salt: number): number[] {
  return mischung(laenge, Math.imul(block + 1, 0x85eb_ca6b) ^ Math.imul(salt + 1, 0xc2b2_ae35));
}

/**
 * Reihenfolge eines Blocks, entstoert an der Blockgrenze.
 *
 * Ohne den Tausch koennte das letzte Gericht eines Blocks zufaellig auch das erste des
 * naechsten sein. Der Tausch betrifft nur die Positionen 0 und 1 und laesst die letzte
 * Position unangetastet — deshalb reicht es, gegen die *ungetauschte* Reihenfolge des
 * Vorblocks zu pruefen, und die Kette bleibt endlich.
 */
function entstoerteReihenfolge(laenge: number, block: number, salt: number): number[] {
  const reihenfolge = blockReihenfolge(laenge, block, salt);
  const vorheriger = blockReihenfolge(laenge, block - 1, salt);
  if (reihenfolge[0] === vorheriger[laenge - 1]) {
    [reihenfolge[0], reihenfolge[1]] = [reihenfolge[1], reihenfolge[0]];
  }
  return reihenfolge;
}

/**
 * Das Gericht des Tages aus `pool`. `tagesnummer` ist der fortlaufende Kalendertag,
 * `salt` unterscheidet Mahlzeit und Phase voneinander.
 */
export function waehleAusPool<T>(pool: T[], tagesnummer: number, salt: number): T | undefined {
  const laenge = pool.length;
  if (laenge === 0) return undefined;
  if (laenge === 1) return pool[0];
  // Bei zwei Gerichten gibt es nur eine Reihenfolge ohne Wiederholung: abwechseln.
  if (laenge === 2) return pool[(tagesnummer + salt) % 2];

  const block = Math.floor(tagesnummer / laenge);
  const position = tagesnummer - block * laenge;
  return pool[entstoerteReihenfolge(laenge, block, salt)[position]];
}

/**
 * Der ganze Pool in der Reihenfolge, in der er ab diesem Tag drankaeme: vorne das
 * Gericht von `waehleAusPool`, dahinter die restlichen des Blocks. Dient als
 * Ausweichliste, wenn das erste Gericht diese Woche schon auf dem Tisch stand.
 */
export function poolAbTag<T>(pool: T[], tagesnummer: number, salt: number): T[] {
  const laenge = pool.length;
  if (laenge <= 2) {
    const erstes = waehleAusPool(pool, tagesnummer, salt);
    return erstes === undefined ? [] : [erstes, ...pool.filter((p) => p !== erstes)];
  }
  const block = Math.floor(tagesnummer / laenge);
  const position = tagesnummer - block * laenge;
  const reihenfolge = entstoerteReihenfolge(laenge, block, salt);
  return [...reihenfolge.slice(position), ...reihenfolge.slice(0, position)].map((i) => pool[i]);
}

/**
 * Fortlaufende Nummer des *lokalen* Kalendertags.
 *
 * Bewusst nicht `Math.floor(date.getTime() / 86_400_000)`: das zaehlt UTC-Tage und springt
 * in Mitteleuropa erst um 01:00 bzw. 02:00 Uhr. Wer nachts nachschaut, was es morgen gibt,
 * bekaeme sonst noch das Essen von gestern.
 */
export function tagesnummer(date: Date): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
}
