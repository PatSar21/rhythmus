/**
 * Was Rhythmus über dich weiß: jede gespeicherte Angabe dieser App, lesbar
 * aufgelistet.
 *
 * Rhythmus hat keinen Server für deine Daten. Was die App "weiß", steht
 * vollständig im Speicher dieses Geräts unter Schlüsseln, die mit `rhythmus`
 * beginnen – dieselben, die auch die Sicherung einpackt (`backup.ts`). Diese
 * Datei ordnet sie nur zu. Ein Schlüssel, den sie nicht kennt, wird trotzdem
 * angezeigt, unter seinem technischen Namen: lieber hässlich als verschwiegen.
 */

export type Gruppe = "eintraege" | "technik";

interface Bereich {
  /** Deutscher Name, läuft durch `t()`. */
  label: string;
  gruppe: Gruppe;
}

const BEREICHE: Record<string, Bereich> = {
  "rhythmus:profile": { label: "Profil", gruppe: "eintraege" },
  "rhythmus:periodLogs": { label: "Perioden", gruppe: "eintraege" },
  "rhythmus:checkIns": { label: "Energie-Check-ins", gruppe: "eintraege" },
  "rhythmus:symptomLogs": { label: "Symptom-Tage", gruppe: "eintraege" },
  "rhythmus:trainingLogs": { label: "Protokollierte Übungen", gruppe: "eintraege" },
  "rhythmus:completedWorkouts": { label: "Abgeschlossene Einheiten", gruppe: "eintraege" },
  "rhythmus:doneExercises": { label: "Abgehakte Übungen", gruppe: "eintraege" },
  "rhythmus:experimente": { label: "Experimente", gruppe: "eintraege" },
  "rhythmus:experimentEintraege": { label: "Experiment-Einträge", gruppe: "eintraege" },
  "rhythmus:supplementIntakeLogs": { label: "Supplement-Einnahmen", gruppe: "eintraege" },
  "rhythmus:customSupplements": { label: "Eigene Supplemente", gruppe: "eintraege" },
  "rhythmus:supplementOverrides": { label: "Supplement-Auswahl", gruppe: "eintraege" },
  "rhythmus:customRecipes": { label: "Eigene Rezepte", gruppe: "eintraege" },
  "rhythmus:customShoppingItems": { label: "Eigene Einkaufsposten", gruppe: "eintraege" },
  "rhythmus:einkaufHaken": { label: "Abgehakte Einkäufe", gruppe: "eintraege" },
  "rhythmus:essenspause": { label: "Essenspause", gruppe: "eintraege" },
  "rhythmus:satzpause": { label: "Satzpause", gruppe: "technik" },
  "rhythmus:session": { label: "Lokale Sitzung", gruppe: "technik" },
  "rhythmus:einwilligung": { label: "Zustimmung zur Datenschutzerklärung", gruppe: "technik" },
  "rhythmus:supplementAuswahl": { label: "Umstellung der Supplement-Auswahl", gruppe: "technik" },
  "rhythmus:lastManualBackup": { label: "Letzte heruntergeladene Sicherung", gruppe: "technik" },
  "rhythmus:lastAutoBackup": { label: "Letzte automatische Sicherung", gruppe: "technik" },
  "rhythmus:walkthroughSeen": { label: "Einführung gesehen", gruppe: "technik" },
  "rhythmus:reviewAsked": { label: "Bewertungsfrage gestellt", gruppe: "technik" },
  "rhythmus:updateGeprueft": { label: "Letzte Update-Abfrage", gruppe: "technik" },
  "rhythmus:updateWeggewischt": { label: "Weggewischter Update-Hinweis", gruppe: "technik" },
  "rhythmus:evidenzGesehen": { label: "Zuletzt gesehene Änderungen", gruppe: "technik" },
  "rhythmus:neuGesehen": { label: "Hinweis „Neu in Rhythmus“ ausgeblendet", gruppe: "technik" },
  "rhythmus-theme": { label: "Farbschema", gruppe: "technik" },
};

export interface InventarZeile {
  key: string;
  label: string;
  gruppe: Gruppe;
  /** Einträge bei Listen, Felder bei Objekten, sonst 1. */
  anzahl: number;
  liste: boolean;
  bytes: number;
  /** Frühestes Datum in den Einträgen (YYYY-MM-DD), falls vorhanden. */
  seit: string | null;
  /** Der gespeicherte Wert, für die Rohansicht lesbar eingerückt. */
  roh: string;
}

const DATUM = /^\d{4}-\d{2}-\d{2}/;

function fruehestesDatum(liste: unknown[]): string | null {
  let min: string | null = null;
  for (const e of liste) {
    if (!e || typeof e !== "object") continue;
    for (const feld of ["date", "startDate", "start"]) {
      const v = (e as Record<string, unknown>)[feld];
      if (typeof v === "string" && DATUM.test(v)) {
        const d = v.slice(0, 10);
        if (!min || d < min) min = d;
      }
    }
  }
  return min;
}

function bytesVon(text: string): number {
  return new TextEncoder().encode(text).length;
}

/** Ordnet die gespeicherten Schlüssel dieser App zu. Reihenfolge: bekannte Bereiche wie oben, Unbekanntes am Ende. */
export function inventar(daten: Record<string, string>): InventarZeile[] {
  const reihenfolge = Object.keys(BEREICHE);
  const keys = Object.keys(daten)
    .filter((k) => k.startsWith("rhythmus"))
    .sort((a, b) => {
      const ia = reihenfolge.indexOf(a);
      const ib = reihenfolge.indexOf(b);
      return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib) || a.localeCompare(b);
    });
  return keys.map((key) => {
    const text = daten[key];
    let wert: unknown = text;
    try {
      wert = JSON.parse(text);
    } catch {
      /* kein JSON, etwa das Farbschema – dann als Text zeigen */
    }
    const liste = Array.isArray(wert);
    const anzahl = liste ? (wert as unknown[]).length : wert && typeof wert === "object" ? Object.keys(wert).length : 1;
    const bereich = BEREICHE[key] ?? { label: key, gruppe: "technik" as const };
    return {
      key,
      label: bereich.label,
      gruppe: bereich.gruppe,
      anzahl,
      liste,
      bytes: bytesVon(key) + bytesVon(text),
      seit: liste ? fruehestesDatum(wert as unknown[]) : null,
      roh: typeof wert === "string" ? wert : JSON.stringify(wert, null, 2),
    };
  });
}

/** Liest alle Schlüssel dieser App aus dem Speicher des Geräts. */
export function lokaleDaten(): Record<string, string> {
  const daten: Record<string, string> = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith("rhythmus")) continue;
      const v = localStorage.getItem(key);
      if (v !== null) daten[key] = v;
    }
  } catch {
    /* Speicher gesperrt – dann gibt es auch nichts zu zeigen */
  }
  return daten;
}
