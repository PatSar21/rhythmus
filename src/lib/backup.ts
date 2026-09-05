/**
 * Sicherung aller lokal gespeicherten Daten.
 *
 * Die App hat kein Backend — alles liegt im localStorage dieses Browsers und
 * ist beim Deinstallieren oder Leeren der Browserdaten weg. Export/Import
 * sind deshalb der einzige Weg, Daten aufzuheben oder auf ein anderes Gerät
 * zu übertragen.
 */

const PREFIX = "rhythmus";
const FORMAT_VERSION = 1;

export interface BackupFile {
  app: "rhythmus";
  version: number;
  exportedAt: string;
  data: Record<string, string>;
}

/** Alle Schlüssel dieser App — sowohl `rhythmus:` als auch `rhythmus-theme`. */
function ownKeys(): string[] {
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(PREFIX)) keys.push(key);
  }
  return keys;
}

export function buildBackup(): BackupFile {
  const data: Record<string, string> = {};
  for (const key of ownKeys()) {
    const value = localStorage.getItem(key);
    if (value !== null) data[key] = value;
  }
  return {
    app: "rhythmus",
    version: FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    data,
  };
}

export function backupFilename(): string {
  // Datum im Dateinamen, damit mehrere Sicherungen unterscheidbar bleiben.
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `rhythmus-sicherung-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.json`;
}

export type ImportResult = { ok: true; entries: number } | { ok: false; reason: "parse" | "format" };

/**
 * Spielt eine Sicherung ein. Ersetzt den gesamten Datenbestand dieser App,
 * lässt alles andere im localStorage unangetastet.
 */
export function applyBackup(raw: string): ImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, reason: "parse" };
  }

  if (
    typeof parsed !== "object" ||
    parsed === null ||
    (parsed as BackupFile).app !== "rhythmus" ||
    typeof (parsed as BackupFile).data !== "object" ||
    (parsed as BackupFile).data === null
  ) {
    return { ok: false, reason: "format" };
  }

  const data = (parsed as BackupFile).data;
  // Nur eigene Schlüssel übernehmen — eine manipulierte Datei soll nichts
  // außerhalb dieser App schreiben können.
  const incoming = Object.entries(data).filter(
    ([key, value]) => key.startsWith(PREFIX) && typeof value === "string",
  );
  if (incoming.length === 0) return { ok: false, reason: "format" };

  for (const key of ownKeys()) localStorage.removeItem(key);
  for (const [key, value] of incoming) localStorage.setItem(key, value);

  return { ok: true, entries: incoming.length };
}
