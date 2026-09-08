import { Capacitor } from "@capacitor/core";
import { Directory, Encoding, Filesystem } from "@capacitor/filesystem";
import { buildBackup } from "./backup";

/**
 * Stille Sicherung ins App-Verzeichnis.
 *
 * "Kein Konto" ist das staerkste Argument dieser App und zugleich ihr groesstes
 * Risiko: Wer das Geraet verliert, verliert alles. Die Sicherung gibt es zwar
 * schon, aber als Datei, an die man denken muss — und woran man denken muss,
 * das tut man nicht.
 *
 * Diese Datei wird ohne Zutun in den Dokumentenordner der App geschrieben. Der
 * gehoert zur Geraetesicherung von iOS und Android: Wer ein neues Telefon aus
 * dem Backup einrichtet, bekommt sie zurueck. Kein Server, kein Konto, keine
 * Uebertragung — die Zusage bleibt unangetastet.
 *
 * Was das NICHT leistet, und was deshalb in den Einstellungen danebensteht:
 * Ohne Geraetesicherung nuetzt sie nichts, und auf ein fremdes Geraet kommt man
 * damit nicht. Dafuer bleibt der Knopf "Sicherung herunterladen", der die Datei
 * ueber das Teilen-Blatt herausgibt.
 *
 * Immer derselbe Dateiname: Es soll EINE aktuelle Sicherung geben, nicht ein
 * wachsender Haufen. Wer mehrere Staende aufheben will, nutzt den Knopf.
 */

export const AUTO_BACKUP_KEY = "rhythmus:lastAutoBackup";
export const AUTO_BACKUP_DATEI = "rhythmus-sicherung.json";

/** Haeufiger waere Verschleiss ohne Gewinn — die Daten aendern sich taeglich, nicht stuendlich. */
export const ABSTAND_TAGE = 7;

export interface SicherungsLage {
  /** ISO-Zeitpunkt der letzten automatischen Sicherung, oder null. */
  letzteSicherung: string | null;
  jetzt: Date;
  /** Ohne Eintraege gibt es nichts zu sichern — und keinen Grund, Speicher zu belegen. */
  hatDaten: boolean;
}

export function sollSicherungSchreiben(lage: SicherungsLage): boolean {
  if (!lage.hatDaten) return false;
  if (!lage.letzteSicherung) return true;
  const letzte = new Date(lage.letzteSicherung).getTime();
  if (Number.isNaN(letzte)) return true; // Unlesbarer Merker: lieber neu schreiben.
  const tage = (lage.jetzt.getTime() - letzte) / 86_400_000;
  // Auch bei einer zurueckgestellten Uhr neu schreiben statt nie wieder.
  return tage >= ABSTAND_TAGE || tage < 0;
}

/** Volle Tage seit der letzten Sicherung, oder null wenn es noch keine gibt. */
export function tageSeitSicherung(letzteSicherung: string | null, jetzt: Date): number | null {
  if (!letzteSicherung) return null;
  const t = new Date(letzteSicherung).getTime();
  if (Number.isNaN(t)) return null;
  return Math.max(0, Math.floor((jetzt.getTime() - t) / 86_400_000));
}

// ------------------------------------------------------------- Anbindung ----

export function letzteSicherungGelesen(): string | null {
  try {
    return window.localStorage.getItem(AUTO_BACKUP_KEY);
  } catch {
    return null;
  }
}

/**
 * Schreibt die Sicherung, wenn sie faellig ist. Fehler bleiben still: Eine
 * fehlgeschlagene Sicherung darf die App nicht stoeren, und die naechste
 * Gelegenheit kommt beim naechsten Start.
 */
export async function sichereStillWennFaellig(hatDaten: boolean): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  if (!sollSicherungSchreiben({ letzteSicherung: letzteSicherungGelesen(), jetzt: new Date(), hatDaten })) {
    return;
  }
  try {
    await Filesystem.writeFile({
      path: AUTO_BACKUP_DATEI,
      data: JSON.stringify(buildBackup(), null, 2),
      directory: Directory.Documents,
      encoding: Encoding.UTF8,
    });
    window.localStorage.setItem(AUTO_BACKUP_KEY, new Date().toISOString());
  } catch {
    /* Kein Platz, kein Zugriff — beim naechsten Start erneut versuchen. */
  }
}
