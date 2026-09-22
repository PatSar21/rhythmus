import { App } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";

/**
 * Welche Fassung gerade laeuft.
 *
 * Anlass: Am 19.09.2026 meldete eine Nutzerin, die App zeige ihr trotz
 * eingetragener Periode Follikel-Rezepte. Der Fehler war echt und ist behoben —
 * nur liess sich nicht feststellen, ob sie die fehlerhafte oder die korrigierte
 * Fassung hatte, denn die Versionsnummer stand nirgends in der App. Weder sie
 * noch wir konnten nachsehen.
 *
 * Nativ kommt die Angabe aus dem Paket selbst (`Info.plist` bzw.
 * `build.gradle`), im Web aus `package.json`, das `scripts/release.sh`
 * mitschreibt. Damit gibt es genau eine Quelle je Plattform und keine Nummer,
 * die haendisch gepflegt werden muss.
 */
export interface AppFassung {
  /** "1.5.2" */
  version: string;
  /** Buildnummer, nur nativ. iOS `CFBundleVersion`, Android `versionCode`. */
  build: string | null;
}

/** Wird von Vite gesetzt, siehe `define` in `vite.config.ts`. */
declare const __APP_VERSION__: string;

export async function ladeFassung(): Promise<AppFassung | null> {
  if (!Capacitor.isNativePlatform()) {
    return { version: __APP_VERSION__, build: null };
  }
  try {
    const info = await App.getInfo();
    return { version: info.version, build: info.build };
  } catch {
    // Kein Grund, die Einstellungen daran scheitern zu lassen.
    return null;
  }
}

/** "1.5.2 (24)" nativ, "1.5.2" im Web. */
export function formatiereFassung(fassung: AppFassung): string {
  return fassung.build ? `${fassung.version} (${fassung.build})` : fassung.version;
}
