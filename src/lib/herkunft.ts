/**
 * Woher eine Unterseite aufgerufen wurde.
 *
 * Anlass: Wer unter Ernaehrung auf eine Mahlzeit tippte, landete auf der
 * Phasenseite `/zyklus/:phaseId` — und deren Zurueck-Leiste sagte "Alle Phasen"
 * und fuehrte in den Zyklusbereich. Man kam aus der Ernaehrung und wurde in
 * einem anderen Teil der App wieder ausgespuckt.
 *
 * Statt die Zurueck-Leiste zu raten oder blind `history.back()` zu nehmen (das
 * bricht beim direkten Aufruf eines Links und nach einem Neuladen), traegt der
 * Aufruf die Herkunft im Adressfeld: `?von=/ernaehrung`. Das ueberlebt Neuladen
 * und Weiterleiten und ist beim Lesen der URL sofort sichtbar.
 */

/** Seiten, aus denen heraus verzweigt wird, mit dem Wortlaut ihrer Zurueck-Leiste. */
const BEKANNTE_HERKUNFT: Record<string, string> = {
  "/": "← Heute",
  "/ernaehrung": "← Ernährung",
  "/zyklus": "← Alle Phasen",
  "/zyklus/menstruation": "← Menstruation",
  "/zyklus/follikel": "← Follikelphase",
  "/zyklus/ovulation": "← Ovulation",
  "/zyklus/luteal": "← Lutealphase",
  "/sport": "← Training",
  "/supplemente": "← Supplemente",
  "/themen": "← Wissen",
  "/themen/mythen": "← Mythen-Check",
  "/themen/aenderungen": "← Was wir geändert haben",
  "/zyklus/bericht": "← Zyklusbericht",
  "/kalender": "← Kalender",
  "/zyklus?tab=kalender": "← Kalender",
  "/zyklus?tab=verlauf": "← Zyklus",
  "/ernaehrung?tab=woche": "← Ernährung",
  "/experimente": "← Experimente",
  "/profil": "← Profil",
};

export interface Herkunft {
  backTo: string;
  /** Deutscher Wortlaut, muss noch durch `t()`. */
  backLabel: string;
}

/**
 * Liest `?von=` und gibt Ziel und Beschriftung der Zurueck-Leiste.
 *
 * Unbekannte oder fehlende Werte fallen auf `fallback` zurueck — insbesondere
 * fremde Adressen: `von` kommt aus dem Adressfeld und darf nicht dazu fuehren,
 * dass die Zurueck-Leiste irgendwohin zeigt.
 */
export function leseHerkunft(von: string | null | undefined, fallback: Herkunft): Herkunft {
  if (!von) return fallback;
  const label = BEKANNTE_HERKUNFT[von];
  if (!label) return fallback;
  return { backTo: von, backLabel: label };
}

/** Haengt die Herkunft an einen Pfad: `mitHerkunft("/rezept/luteal/mittag", "/ernaehrung")`. */
export function mitHerkunft(ziel: string, von: string, weitere: Record<string, string> = {}): string {
  const params = new URLSearchParams({ ...weitere, von });
  return `${ziel}?${params.toString()}`;
}
