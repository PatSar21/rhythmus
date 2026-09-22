import { AppUpdate, AppUpdateAvailability, FlexibleUpdateInstallStatus } from "@capawesome/capacitor-app-update";
import { Capacitor } from "@capacitor/core";
import { APP_STORE_ID } from "./rate";
import {
  UPDATE_GEPRUEFT_KEY,
  UPDATE_WEGGEWISCHT_KEY,
  sollHinweisZeigen,
  sollPruefen,
} from "./updatePrompt";

/**
 * Die Store-Seite nach einer neueren Fassung fragen.
 *
 * Warum es das braucht: Die Website und die zum Startbildschirm hinzugefuegte
 * Fassung halten sich ueber den Service Worker selbst aktuell (siehe
 * `main.tsx`). Die App aus dem Store tut das nicht — sie laedt ihr Web-Bundle
 * aus dem installierten Paket. Wer automatische Updates abgeschaltet hat,
 * bleibt dort auf ihrem Stand, ohne es zu merken.
 *
 * Die beiden Plattformen koennen Unterschiedliches, und das ist keine Laune der
 * Bibliothek:
 *
 * - **Android** erlaubt ein echtes Update in der App. Google Play laedt es im
 *   Hintergrund, danach reicht ein Neustart. Die Nutzerin verlaesst die App nie.
 * - **iOS** erlaubt das nicht. Dort bleibt nur, die Fassung im Store abzufragen
 *   und den Eintrag zu oeffnen. Das ist keine Einschraenkung dieses Plugins,
 *   sondern Apples Regel.
 *
 * Bewusst KEIN erzwungenes Update: Wer die App aufschlaegt, um schnell einen
 * Periodentag einzutragen, soll keinen Fortschrittsbalken vorfinden. Der Hinweis
 * laesst sich wegwischen.
 */

export type UpdateWeg = "android-inapp" | "ios-store";

export interface UpdateStand {
  /** Kennung der verfuegbaren Fassung: Versionsname (iOS) oder versionCode (Android). */
  kennung: string;
  weg: UpdateWeg;
}

function lies(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function schreibe(key: string, wert: string) {
  try {
    window.localStorage.setItem(key, wert);
  } catch {
    /* Privater Modus oder voller Speicher. Dann wird eben oefter gefragt. */
  }
}

/**
 * Sucht nach einem Update, falls der Abstand erreicht ist.
 *
 * Gibt `null` zurueck, wenn nichts anliegt, nicht gefragt wurde oder die
 * Abfrage fehlschlug. Ein Fehler ist hier kein Fehlerzustand: ohne Netz gibt es
 * keine Antwort, und das soll niemandem auffallen.
 */
export async function pruefeAufUpdate(jetzt: Date = new Date()): Promise<UpdateStand | null> {
  if (!Capacitor.isNativePlatform()) return null;
  if (!sollPruefen(lies(UPDATE_GEPRUEFT_KEY), jetzt)) return null;

  // Die Markierung VOR der Abfrage setzen. Schlaegt sie fehl, soll nicht bei
  // jedem Start erneut ins Netz gegriffen werden — dieselbe Ueberlegung wie bei
  // der Bewertungsfrage in `rate.ts`.
  schreibe(UPDATE_GEPRUEFT_KEY, jetzt.toISOString());

  let info;
  try {
    info = await AppUpdate.getAppUpdateInfo();
  } catch {
    return null;
  }
  if (info.updateAvailability !== AppUpdateAvailability.UPDATE_AVAILABLE) return null;

  const android = Capacitor.getPlatform() === "android";
  // Android nennt in seiner Schnittstelle keinen Versionsnamen, nur den Code.
  const kennung = android ? info.availableVersionCode : info.availableVersionName;
  if (!kennung) return null;

  if (!sollHinweisZeigen({ verfuegbar: kennung, weggewischt: lies(UPDATE_WEGGEWISCHT_KEY) })) return null;

  return { kennung, weg: android ? "android-inapp" : "ios-store" };
}

/** Merkt sich, dass zu dieser Fassung nichts mehr gesagt werden soll. */
export function wischeHinweisWeg(kennung: string) {
  schreibe(UPDATE_WEGGEWISCHT_KEY, kennung);
}

/** Nur fuer Tests und den Zuruecksetzen-Knopf. */
export function vergissUpdatehinweis() {
  try {
    window.localStorage.removeItem(UPDATE_GEPRUEFT_KEY);
    window.localStorage.removeItem(UPDATE_WEGGEWISCHT_KEY);
  } catch {
    /* egal */
  }
}

export type AndroidUpdateSchritt = "laedt" | "fertig" | "abgebrochen";

/**
 * Startet das Update in der App (nur Android).
 *
 * "Flexibel" heisst: Google Play laedt im Hintergrund, die App bleibt nutzbar.
 * Erst der Neustart tauscht sie aus. Der Rueckruf meldet, wann es so weit ist.
 */
export async function starteAndroidUpdate(melde: (schritt: AndroidUpdateSchritt) => void): Promise<void> {
  try {
    const info = await AppUpdate.getAppUpdateInfo();
    if (!info.flexibleUpdateAllowed) {
      // Kommt vor, wenn Google die Fassung nicht fuer den flexiblen Weg
      // freigegeben hat. Dann bleibt der Store-Eintrag.
      await oeffneStore();
      return;
    }
    await AppUpdate.addListener("onFlexibleUpdateStateChange", (zustand) => {
      if (zustand.installStatus === FlexibleUpdateInstallStatus.DOWNLOADED) melde("fertig");
      if (zustand.installStatus === FlexibleUpdateInstallStatus.FAILED) melde("abgebrochen");
      if (zustand.installStatus === FlexibleUpdateInstallStatus.CANCELED) melde("abgebrochen");
    });
    melde("laedt");
    await AppUpdate.startFlexibleUpdate();
  } catch {
    melde("abgebrochen");
  }
}

/** Schliesst das heruntergeladene Update ab. Startet die App neu (nur Android). */
export async function schliesseAndroidUpdateAb(): Promise<void> {
  try {
    await AppUpdate.completeFlexibleUpdate();
  } catch {
    /* Bleibt die App offen, kommt das Update beim naechsten Start. */
  }
}

/** Oeffnet den Store-Eintrag. Auf iOS ist die App-ID Pflicht. */
export async function oeffneStore(): Promise<void> {
  try {
    await AppUpdate.openAppStore({ appId: APP_STORE_ID });
  } catch {
    /* Kein Store auf dem Geraet — dann passiert nichts. */
  }
}
