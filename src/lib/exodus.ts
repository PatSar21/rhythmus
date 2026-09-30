import type { Language } from "./types";

/**
 * Unabhängiger Beleg für "keine Tracker": der Bericht von Exodus Privacy zur
 * Android-App (am 30.09.2026 vom Team bestätigt: 0 Tracker). Verlinkt wird
 * immer der jüngste Bericht, damit die Aussage mit jeder Version überprüfbar
 * bleibt. Findet Exodus je einen Tracker, gehört dieser Satz sofort geändert.
 */
export function exodusUrl(lang: Language): string {
  return `https://reports.exodus-privacy.eu.org/${lang === "de" ? "de" : "en"}/reports/de.arhythmus.app/latest/`;
}
