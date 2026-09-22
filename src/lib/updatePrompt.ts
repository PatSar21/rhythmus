/**
 * Wann nach einer neuen Fassung gesucht wird und wann der Hinweis erscheint.
 *
 * Bewusst ohne Plugin-Aufrufe und ohne Speicherzugriff: Die Entscheidung, wann
 * eine Nutzerin angesprochen wird, ist der Teil, der schiefgehen kann — und der
 * Teil, den man pruefen will, ohne einen Store zu befragen. Die Seite dazu
 * steht in `appUpdate.ts`.
 *
 * Der Rahmen, in dem das hier steht: Die native Huelle laedt ihr Web-Bundle aus
 * dem installierten Paket. Der Service Worker, der die Website und die
 * Startbildschirm-Fassung von selbst aktuell haelt, greift dort nicht. Ein
 * Update kommt ausschliesslich ueber App Store und Play Store.
 */

/** Zeitpunkt der letzten Abfrage, ISO. */
export const UPDATE_GEPRUEFT_KEY = "rhythmus:updateGeprueft";
/** Kennung der Fassung, deren Hinweis weggewischt wurde. */
export const UPDATE_WEGGEWISCHT_KEY = "rhythmus:updateWeggewischt";

/**
 * Abstand zwischen zwei Abfragen.
 *
 * Auf iOS ist jede Abfrage ein Netzaufruf an Apples Lookup-Schnittstelle. Bei
 * jedem Start zu fragen, waere bei einer App, die mehrmals taeglich kurz
 * geoeffnet wird, unverhaeltnismaessig — und die Antwort aendert sich
 * hoechstens alle paar Wochen.
 */
export const PRUEF_ABSTAND_STUNDEN = 24;

/** Ob seit der letzten Abfrage genug Zeit vergangen ist. */
export function sollPruefen(letztePruefung: string | null | undefined, jetzt: Date = new Date()): boolean {
  if (!letztePruefung) return true;
  const vorher = new Date(letztePruefung);
  if (Number.isNaN(vorher.getTime())) return true; // Unlesbar: lieber einmal zu viel fragen.
  const stunden = (jetzt.getTime() - vorher.getTime()) / 3_600_000;
  // Negativ heisst, die Uhr wurde zurueckgestellt oder das Geraet stand falsch.
  // Dann ist die Markierung wertlos und es wird neu gefragt.
  if (stunden < 0) return true;
  return stunden >= PRUEF_ABSTAND_STUNDEN;
}

/**
 * Vergleicht zwei Versionsnamen der Form "1.5.2".
 *
 * Gibt 1 zurueck, wenn `a` neuer ist, -1 wenn aelter, 0 bei gleich. Fehlende
 * Stellen zaehlen als 0, "1.6" ist also neuer als "1.5.9". Nicht-numerische
 * Stellen ergeben 0 — daraus entsteht dann kein Hinweis, und das ist die
 * richtige Richtung: Lieber ein Update verschweigen als eines behaupten, das es
 * nicht gibt.
 */
export function vergleicheVersionen(a: string, b: string): number {
  const zahlen = (v: string) => v.split(".").map((teil) => {
    const n = Number.parseInt(teil, 10);
    return Number.isFinite(n) ? n : 0;
  });
  const links = zahlen(a);
  const rechts = zahlen(b);
  const laenge = Math.max(links.length, rechts.length);
  for (let i = 0; i < laenge; i++) {
    const l = links[i] ?? 0;
    const r = rechts[i] ?? 0;
    if (l !== r) return l > r ? 1 : -1;
  }
  return 0;
}

export interface Hinweislage {
  /**
   * Kennung der verfuegbaren Fassung, oder null, wenn keine da ist.
   * Auf iOS der Versionsname ("1.5.2"), auf Android der versionCode ("23") —
   * Google nennt in seiner Schnittstelle keinen Versionsnamen.
   */
  verfuegbar: string | null;
  /** Kennung der Fassung, deren Hinweis schon weggewischt wurde. */
  weggewischt: string | null | undefined;
}

/**
 * Ob der Hinweis erscheinen soll.
 *
 * Weggewischt gilt je Fassung, nicht ein fuer alle Mal: Wer 1.5.2 wegwischt,
 * soll bei 1.6.0 wieder gefragt werden. Andernfalls waere der Hinweis nach dem
 * ersten Wegwischen tot, und genau das ist die Fassung, in der ein wichtiger
 * Fehler behoben sein koennte.
 */
export function sollHinweisZeigen({ verfuegbar, weggewischt }: Hinweislage): boolean {
  if (!verfuegbar) return false;
  return verfuegbar !== weggewischt;
}
