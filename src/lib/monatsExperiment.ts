import type { SourceId } from "./sources";
import type { Language } from "./types";

/**
 * Das Monats-Experiment: ein gemeinsames Experiment für alle, ausgewertet auf
 * dem eigenen Gerät wie jedes andere (`experimente.ts`). Neu ist nur der
 * freiwillige letzte Schritt: Wer möchte, schickt das Ergebnis anonym ein –
 * „ja“, „nein“ oder „unklar“, ohne Datum, ohne Kennung, ohne Rohwerte.
 *
 * Gezeigt wird das Gesamtbild erst ab `MINDESTZAHL` Abgaben, und immer mit dem
 * Hinweis, dass es keine Studie ist: Wer mitmacht, ist nicht zufällig
 * ausgewählt, und Mehrfachabgaben lassen sich ohne Kennung nicht verhindern.
 *
 * Diese Datei wird auch von der Netlify-Funktion
 * `netlify/functions/monats-experiment.mts` gelesen. Deshalb keine Importe
 * außer Typen: Was hier steht, gilt auf dem Gerät und auf dem Server gleich.
 *
 * Kein Eigenaufwand: Der Plan liegt für mehrere Monate im Voraus hier. Ist er
 * abgelaufen, sagt die App das, bis das nächste Update neue Monate bringt.
 */

export const MINDESTZAHL = 30;
export const ERGEBNISSE = ["ja", "nein", "unklar"] as const;
export type MonatsErgebnis = (typeof ERGEBNISSE)[number];
/**
 * Der Standardpfad von Netlify, kein eigener wie /api/…: Die Weiterleitung
 * `/*` → index.html in netlify.toml greift vor eigenen Funktionspfaden (am
 * 22.10.2026 live gesehen: /api/… lieferte die App-Seite). /.netlify/… fasst
 * keine Weiterleitung an.
 */
export const API_PFAD = "/.netlify/functions/monats-experiment";

export interface MonatsExperiment {
  /** Zugleich Schlüssel auf dem Server, z. B. "2026-11-koffein". */
  id: string;
  /** Monat, in dem man einsteigen kann (yyyy-MM). */
  monat: string;
  /** Vorlage aus `experimente.ts`; nur Gewohnheiten, die funktionieren auch ohne Periode. */
  vorlage: string;
  /** Bis einschließlich diesem Tag nimmt der Server Ergebnisse an (28 Tage Experiment plus Puffer). */
  annahmeBis: string;
  belege: SourceId[];
  /** Was Studien dazu sagen, in einem Absatz. Beschreibend, ohne Empfehlung. */
  wissen: Record<Language, string>;
  /**
   * Endstand nach `annahmeBis`, von Hand eingetragen (scripts/monats-zahlen.mjs).
   * Nur ab `MINDESTZAHL`. Die App zeigt ihn getrennt von `wissen`, immer mit
   * dem Zufallswert daneben und ohne Empfehlung (Test in monatsExperiment.test.ts).
   */
  abschluss?: { stand: string; n: number; ja: number; nein: number; unklar: number };
}

export const MONATS_EXPERIMENTE: MonatsExperiment[] = [
  {
    id: "2026-10-koffein",
    monat: "2026-10",
    vorlage: "koffein_schlaf",
    annahmeBis: "2026-12-31",
    belege: ["gardiner2023", "chang2025"],
    wissen: {
      de: "In einer Meta-Analyse von 2023 über 24 Studien verkürzte Koffein den folgenden Nachtschlaf im Schnitt um 45 Minuten. Die Autorinnen und Autoren errechneten, dass eine Tasse Kaffee mindestens 8,8 Stunden vor dem Schlafengehen liegen müsste, damit die Schlafdauer nicht leidet. Eine zweite Meta-Analyse von 2025 (22 Studien, 956 Personen) fand rund 35 Minuten weniger Schlaf. Wie stark es bei dir ist, zeigt nur der eigene Vergleich.",
      en: "In a 2023 meta-analysis of 24 studies, caffeine shortened the following night's sleep by 45 minutes on average. The authors calculated that a cup of coffee would need to be at least 8.8 hours before bedtime for sleep duration not to suffer. A second meta-analysis from 2025 (22 studies, 956 people) found about 35 minutes less sleep. How strong the effect is for you, only your own comparison can show.",
      es: "En un metaanálisis de 2023 con 24 estudios, la cafeína acortó el sueño de la noche siguiente en 45 minutos de media. Los autores calcularon que una taza de café tendría que tomarse al menos 8,8 horas antes de acostarse para no restar duración al sueño. Un segundo metaanálisis de 2025 (22 estudios, 956 personas) encontró unos 35 minutos menos de sueño. Cuánto te afecta a ti solo lo muestra tu propia comparación.",
    },
  },
  {
    id: "2026-11-bildschirm",
    monat: "2026-11",
    vorlage: "bildschirm_schlaf",
    annahmeBis: "2027-01-31",
    belege: ["bourke2026"],
    wissen: {
      de: "Belastbare Studien an Erwachsenen gibt es kaum. Eine Meta-Analyse von 2026 über 25 Studien mit 3- bis 25-Jährigen fand an Tagen mit mehr Bildschirmzeit ein etwas späteres Einschlafen, aber keinen Unterschied bei Schlafdauer oder Schlafqualität. Gerade weil die Lage so unklar ist, lohnt sich der eigene Vergleich.",
      en: "There are hardly any robust studies in adults. A 2026 meta-analysis of 25 studies in 3- to 25-year-olds found slightly later sleep onset on days with more screen time, but no difference in sleep duration or quality. Precisely because the evidence is so unclear, your own comparison is worthwhile.",
      es: "Casi no hay estudios sólidos en adultos. Un metaanálisis de 2026 con 25 estudios en personas de 3 a 25 años encontró que los días con más pantallas se dormían algo más tarde, pero sin diferencias en la duración ni en la calidad del sueño. Precisamente porque los datos son tan poco claros, merece la pena comparar por tu cuenta.",
    },
  },
  {
    id: "2026-12-spaziergang",
    monat: "2026-12",
    vorlage: "spaziergang_energie",
    annahmeBis: "2027-02-28",
    belege: ["wender2022"],
    wissen: {
      de: "Eine Meta-Analyse von 2022 über 81 randomisierte Studien fand, dass regelmäßiges Training das Gefühl von Energie im Schnitt etwas steigert und Müdigkeit etwas senkt, mit kleinem bis mittlerem Effekt. Ob schon ein kurzer Spaziergang am selben Morgen etwas ändert, haben diese Studien nicht untersucht.",
      en: "A 2022 meta-analysis of 81 randomised trials found that regular exercise slightly increases feelings of energy and slightly reduces fatigue on average, with a small to moderate effect. Whether a short walk on the same morning already makes a difference was not studied.",
      es: "Un metaanálisis de 2022 con 81 ensayos aleatorizados encontró que el ejercicio regular aumenta algo la sensación de energía y reduce algo el cansancio de media, con un efecto pequeño a moderado. Si un paseo corto esa misma mañana ya cambia algo, esos estudios no lo analizaron.",
    },
  },
];

const monatVon = (heute: Date) => `${heute.getFullYear()}-${String(heute.getMonth() + 1).padStart(2, "0")}`;
const tagVon = (heute: Date) => `${monatVon(heute)}-${String(heute.getDate()).padStart(2, "0")}`;

/** Das Experiment, bei dem man in diesem Monat einsteigen kann, oder null. */
export function aktuellesMonatsExperiment(heute: Date = new Date()): MonatsExperiment | null {
  return MONATS_EXPERIMENTE.find((m) => m.monat === monatVon(heute)) ?? null;
}

export function monatsExperiment(id: string): MonatsExperiment | null {
  return MONATS_EXPERIMENTE.find((m) => m.id === id) ?? null;
}

/** Nimmt der Server für dieses Experiment heute noch Ergebnisse an? */
export function nimmtAn(id: string, heute: Date = new Date()): boolean {
  const m = monatsExperiment(id);
  return m !== null && tagVon(heute) >= `${m.monat}-01` && tagVon(heute) <= m.annahmeBis;
}

/**
 * Was eingeschickt wird. „fertig“ mit Unterschied → ja, ohne → nein;
 * „zu_wenig“ (nicht genug bewertete Tage) → unklar. Ein laufendes Experiment
 * hat noch kein Ergebnis.
 */
export function abgabeAus(r: { stand: string; unterschied?: boolean }): MonatsErgebnis | null {
  if (r.stand === "fertig") return r.unterschied ? "ja" : "nein";
  if (r.stand === "zu_wenig") return "unklar";
  return null;
}

export interface Zaehlung {
  n: number;
  ja: number;
  nein: number;
  unklar: number;
}

/** Zählt die Schlüssel `<id>/<ergebnis>/<zufall>` eines Experiments. */
export function zaehle(schluessel: string[], id: string): Zaehlung {
  const z: Zaehlung = { n: 0, ja: 0, nein: 0, unklar: 0 };
  for (const k of schluessel) {
    const [kid, ergebnis] = k.split("/");
    if (kid !== id || !ERGEBNISSE.includes(ergebnis as MonatsErgebnis)) continue;
    z[ergebnis as MonatsErgebnis] += 1;
    z.n += 1;
  }
  return z;
}

/** Was der Server zurückgibt: unter der Mindestzahl nur, dass es noch zu wenige sind. */
export type Gesamtbild = { genug: true; zaehlung: Zaehlung } | { genug: false; mindest: number };

export function gesamtbild(z: Zaehlung): Gesamtbild {
  return z.n >= MINDESTZAHL ? { genug: true, zaehlung: z } : { genug: false, mindest: MINDESTZAHL };
}

/** Prüft eine Abgabe, wie sie beim Server ankommt. */
export function pruefeAbgabe(roh: unknown, heute: Date = new Date()): { id: string; ergebnis: MonatsErgebnis } | null {
  if (typeof roh !== "object" || roh === null) return null;
  const { id, ergebnis } = roh as Record<string, unknown>;
  if (typeof id !== "string" || typeof ergebnis !== "string") return null;
  if (!ERGEBNISSE.includes(ergebnis as MonatsErgebnis) || !nimmtAn(id, heute)) return null;
  return { id, ergebnis: ergebnis as MonatsErgebnis };
}

/**
 * Anteil „ja“, den die Auswertung auch ohne jeden Effekt liefert (Fehlalarme in
 * den Simulationen von experimente.test.ts: 3 bis 4 %), und bei deutlichem
 * Effekt (rund 79 %). Gehört zu jedem veröffentlichten Ergebnis.
 */
export const ZUFALL_JA = { von: 3, bis: 4, deutlich: 79 } as const;

export function abgeschlossen(): MonatsExperiment[] {
  return MONATS_EXPERIMENTE.filter((m) => m.abschluss && m.abschluss.n >= MINDESTZAHL);
}

/** Wie lange Abgaben nach `annahmeBis` aufbewahrt werden (Datenschutzerklärung, Abschnitt 4a). */
export const AUFBEWAHRUNG_JAHRE = 2;

/** Experimente, deren Abgaben gelöscht werden müssen. Liest die Aufräum-Funktion auf dem Server. */
export function zuLoeschen(heute: Date = new Date()): string[] {
  return MONATS_EXPERIMENTE.filter((m) => {
    const [j, mo, t] = m.annahmeBis.split("-").map(Number);
    return tagVon(heute) > `${j + AUFBEWAHRUNG_JAHRE}-${String(mo).padStart(2, "0")}-${String(t).padStart(2, "0")}`;
  }).map((m) => m.id);
}
