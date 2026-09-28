import { Capacitor } from "@capacitor/core";
import { InAppReview } from "@capacitor-community/in-app-review";
import { openExternal } from "./openExternal";
import { REVIEW_ASKED_KEY, sollNachBewertungFragen, tageSeit } from "./reviewPrompt";

/**
 * Bewerten im jeweiligen Store.
 *
 * Bewusst ohne die In-App-Review-APIs von Google und Apple: die verlangen einen
 * zusaetzlichen nativen Plugin-Baustein, lassen sich nicht zuverlaessig testen
 * (beide Systeme zeigen den Dialog nur nach eigenem Ermessen an) und wuerden im
 * Web gar nicht greifen. Ein direkter Link tut dasselbe, ist ueberall gleich und
 * bleibt nachvollziehbar.
 */

/** Von Apple mit der Veroeffentlichung am 05.09.2026 vergeben. */
export const APP_STORE_ID = "6804829452";

/** Seit dem 28.09.2026 oeffentlich im Play Store, vorher geschlossener Test. */
export const PLAY_URL = "https://play.google.com/store/apps/details?id=de.arhythmus.app";
export const APP_STORE_URL = `https://apps.apple.com/de/app/rhythmus-zyklus-training/id${APP_STORE_ID}`;

/** Die Store-Seite. */
export function storeUrl(): string {
  const platform = Capacitor.getPlatform();
  if (platform === "ios") return APP_STORE_URL;
  if (platform === "android") return PLAY_URL;
  // Im Web: Android-Nutzerinnen sind die weitaus groessere Gruppe.
  return PLAY_URL;
}

/**
 * Die Store-Seite mit vorgeschaltetem Bewertungsdialog.
 *
 * `?action=write-review` kennt nur Apple; Google oeffnet die normale Seite, auf
 * der die Bewertung direkt oben steht.
 */
function reviewUrl(): string {
  return Capacitor.getPlatform() === "ios" ? `${APP_STORE_URL}?action=write-review` : storeUrl();
}

export function openStoreForRating() {
  // Frueher `window.open` — das tut in der WKWebView der nativen App schlicht
  // nichts. `openExternal` nimmt dort das System-Browserfenster.
  openExternal(reviewUrl());
}

/**
 * Die Adresse, die beim Weiterempfehlen geteilt wird.
 *
 * Immer die Website, nie `window.location.origin`: in der nativen App waere das
 * `capacitor://localhost` und damit auf jedem anderen Geraet wertlos. Von
 * rhythmus.app aus findet man beide Store-Fassungen und die Web-App.
 */
export const SHARE_URL = "https://rhythmus.app";

// ------------------------------------------------- Bewertung erfragen -------

/**
 * Der native Bewertungsdialog.
 *
 * In `rate.ts` stand bisher, wir mieden Apples und Googles In-App-Review-APIs
 * bewusst: Sie brauchen ein zusaetzliches Plugin und lassen sich nicht
 * zuverlaessig testen, weil beide Systeme den Dialog nur nach eigenem Ermessen
 * anzeigen. Fuer einen Knopf in den Einstellungen stimmte das.
 *
 * Fuer eine Bewertung stimmt es nicht mehr. Der Unterschied ist gross: Der
 * native Dialog erscheint IN der App, der Link wirft die Nutzerin in den Store
 * und die meisten kehren nicht zurueck. Am 07.09.2026 hatte Rhythmus eine
 * einzige Bewertung — an dieser Stelle entscheidet sich, ob die Arbeit an der
 * Auffindbarkeit ueberhaupt etwas einbringt.
 *
 * Der Knopf in den Einstellungen bleibt daneben bestehen: Er fuehrt weiterhin
 * auf die Store-Seite, weil das System den Dialog verweigern darf und man dann
 * trotzdem einen Weg braucht.
 */

function schonGefragt(): boolean {
  try {
    return window.localStorage.getItem(REVIEW_ASKED_KEY) === "1";
  } catch {
    return true; // Kein Speicher — dann lieber nie fragen als bei jedem Start.
  }
}

function merkeGefragt() {
  try {
    window.localStorage.setItem(REVIEW_ASKED_KEY, "1");
  } catch {
    /* siehe oben */
  }
}

/** Nur fuer Tests und den Rundgang-Zuruecksetzen-Knopf gedacht. */
export function vergissBewertungsfrage() {
  try {
    window.localStorage.removeItem(REVIEW_ASKED_KEY);
  } catch {
    /* egal */
  }
}

export interface ReviewAnlass {
  /** ISO-Zeitpunkt des ersten Starts, aus der lokalen Sitzung. */
  startedAt: string | null | undefined;
  abgehakteTrainings: number;
  eingetragenePerioden: number;
}

/**
 * Fragt nach einer Bewertung, wenn der Zeitpunkt passt — sonst passiert nichts.
 *
 * `merkeGefragt()` steht VOR dem Aufruf: Schlaegt der Dialog fehl oder wirft
 * das Plugin, soll trotzdem nicht bei jedem weiteren Training erneut gefragt
 * werden. Eine verpasste Bewertung ist der guenstigere Fehler.
 */
export async function frageNachBewertung(anlass: ReviewAnlass): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  if (!anlass.startedAt) return;

  const lage = {
    tageSeitStart: tageSeit(new Date(anlass.startedAt), new Date()),
    abgehakteTrainings: anlass.abgehakteTrainings,
    eingetragenePerioden: anlass.eingetragenePerioden,
    schonGefragt: schonGefragt(),
  };
  if (!sollNachBewertungFragen(lage)) return;

  merkeGefragt();
  try {
    await InAppReview.requestReview();
  } catch {
    /* Das System zeigt den Dialog nach eigenem Ermessen. Kein Fehlerzustand. */
  }
}
