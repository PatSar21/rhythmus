import { Capacitor } from "@capacitor/core";
import { openExternal } from "./openExternal";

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

const PLAY_URL = "https://play.google.com/store/apps/details?id=de.arhythmus.app";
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
