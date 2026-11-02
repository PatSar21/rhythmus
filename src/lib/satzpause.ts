import type { Language } from "./types";

/**
 * Satzpause: ein Countdown zwischen zwei Sätzen (seit 1.8.4).
 *
 * Gerechnet wird mit dem Endzeitpunkt, nicht mit einem mitlaufenden Zähler.
 * So stimmt die Restzeit auch, wenn der Bildschirm aus war, der Browser den
 * Tab gedrosselt hat oder man kurz eine andere Seite der App geöffnet hat.
 *
 * Gespeichert wird nur auf dem Gerät: die gewählte Dauer, ob ein Ton kommt,
 * und ein laufender oder angehaltener Countdown.
 */

export const SATZPAUSE_KEY = "rhythmus:satzpause";
/** Feste ID der Mitteilung, neben den Erinnerungen 101–117 aus reminderPlan. */
export const SATZPAUSE_NOTIFICATION_ID = 120;

export const VORWAHL_SEK = [30, 60, 90, 120, 180] as const;
export const SCHRITT_SEK = 15;
const MIN_SEK = 10;
const MAX_SEK = 600;

export interface Satzpause {
  /** Gewählte Dauer in Sekunden. */
  dauer: number;
  ton: boolean;
  /** Läuft: Endzeitpunkt in ms seit 1970. */
  endetUm: number | null;
  /** Angehalten: verbleibende ms. */
  restMs: number | null;
}

export type Zustand = "bereit" | "laeuft" | "pause" | "fertig";

export const START: Satzpause = { dauer: 90, ton: true, endetUm: null, restMs: null };

const begrenzen = (s: number) => Math.min(MAX_SEK, Math.max(MIN_SEK, Math.round(s)));

export function ladeSatzpause(): Satzpause {
  try {
    const roh = JSON.parse(localStorage.getItem(SATZPAUSE_KEY) ?? "null") as Partial<Satzpause> | null;
    if (!roh) return START;
    return {
      dauer: typeof roh.dauer === "number" ? begrenzen(roh.dauer) : START.dauer,
      ton: roh.ton !== false,
      endetUm: typeof roh.endetUm === "number" ? roh.endetUm : null,
      restMs: typeof roh.restMs === "number" ? Math.max(0, roh.restMs) : null,
    };
  } catch {
    return START;
  }
}

export function speichereSatzpause(z: Satzpause) {
  try {
    localStorage.setItem(SATZPAUSE_KEY, JSON.stringify(z));
  } catch {
    // Speicher voll oder gesperrt – der Countdown läuft trotzdem weiter.
  }
}

export function restMs(z: Satzpause, jetzt: number): number {
  if (z.endetUm !== null) return Math.max(0, z.endetUm - jetzt);
  if (z.restMs !== null) return z.restMs;
  return z.dauer * 1000;
}

export function zustand(z: Satzpause, jetzt: number): Zustand {
  if (z.endetUm !== null) return z.endetUm <= jetzt ? "fertig" : "laeuft";
  return z.restMs !== null ? "pause" : "bereit";
}

export function starten(z: Satzpause, jetzt: number): Satzpause {
  return { ...z, endetUm: jetzt + (z.restMs ?? z.dauer * 1000), restMs: null };
}

export function anhalten(z: Satzpause, jetzt: number): Satzpause {
  if (z.endetUm === null) return z;
  return { ...z, endetUm: null, restMs: Math.max(0, z.endetUm - jetzt) };
}

export function zuruecksetzen(z: Satzpause): Satzpause {
  return { ...z, endetUm: null, restMs: null };
}

export function waehlen(z: Satzpause, sek: number): Satzpause {
  return { ...z, dauer: begrenzen(sek), endetUm: null, restMs: null };
}

/**
 * ±15 Sekunden. Läuft der Countdown, verschiebt das nur dieses Mal das Ende;
 * steht er, ändert es die gewählte Dauer.
 */
export function verstellen(z: Satzpause, deltaSek: number, jetzt: number): Satzpause {
  const delta = deltaSek * 1000;
  if (z.endetUm !== null) return { ...z, endetUm: Math.max(jetzt, z.endetUm + delta) };
  if (z.restMs !== null) return { ...z, restMs: Math.max(0, z.restMs + delta) };
  return { ...z, dauer: begrenzen(z.dauer + deltaSek) };
}

/** 1:30, 0:05. Aufgerundet, damit bei 0,4 Sekunden Rest nicht schon 0:00 dasteht. */
export function formatUhr(ms: number): string {
  const sek = Math.ceil(ms / 1000);
  return `${Math.floor(sek / 60)}:${String(sek % 60).padStart(2, "0")}`;
}

/** Für Knöpfe und Vorlesen: „1:30 Min.“ bzw. „30 Sek.“ */
export function formatVorwahl(sek: number, lang: Language): string {
  if (sek < 60) return lang === "de" ? `${sek} Sek.` : `${sek} s`;
  return `${formatUhr(sek * 1000)} ${lang === "de" ? "Min." : "min"}`;
}

interface Texte {
  titel: string;
  hilfe: string;
  start: string;
  weiter: string;
  pause: string;
  zurueck: string;
  minus: string;
  plus: string;
  laeuft: string;
  angehalten: string;
  fertig: string;
  nochmal: string;
  ton: string;
  vorwahl: string;
  mitteilungTitel: string;
  mitteilungText: string;
  beleg: string;
}

export const SATZPAUSE_TEXTE: Record<Language, Texte> = {
  de: {
    titel: "Satzpause",
    hilfe: "Wähle eine Dauer und starte nach dem Satz. Am Ende kommen ein Ton und eine kurze Vibration.",
    start: "Pause starten",
    weiter: "Weiter",
    pause: "Anhalten",
    zurueck: "Zurücksetzen",
    minus: "15 Sekunden weniger",
    plus: "15 Sekunden mehr",
    laeuft: "Pause läuft",
    angehalten: "Angehalten",
    fertig: "Pause vorbei",
    nochmal: "Nächste Pause starten",
    ton: "Ton am Ende",
    vorwahl: "Dauer der Pause",
    mitteilungTitel: "Pause vorbei",
    mitteilungText: "Weiter mit dem nächsten Satz.",
    beleg:
      "Für Muskelaufbau fand eine Meta-Analyse von 2024 mit Pausen über 60 Sekunden einen kleinen Vorteil, über 90 Sekunden kaum noch Unterschiede. Die Dauer ist deine Entscheidung.",
  },
  en: {
    titel: "Rest between sets",
    hilfe: "Pick a duration and start after your set. At the end you'll hear a tone and feel a short vibration.",
    start: "Start rest",
    weiter: "Resume",
    pause: "Pause",
    zurueck: "Reset",
    minus: "15 seconds less",
    plus: "15 seconds more",
    laeuft: "Resting",
    angehalten: "Paused",
    fertig: "Rest is over",
    nochmal: "Start next rest",
    ton: "Tone at the end",
    vorwahl: "Rest duration",
    mitteilungTitel: "Rest is over",
    mitteilungText: "On to your next set.",
    beleg:
      "For muscle growth, a 2024 meta-analysis found a small benefit from rests longer than 60 seconds and hardly any difference beyond 90 seconds. The duration is your call.",
  },
  es: {
    titel: "Descanso entre series",
    hilfe: "Elige una duración y empieza después de la serie. Al final suena un tono y vibra brevemente.",
    start: "Iniciar descanso",
    weiter: "Continuar",
    pause: "Pausar",
    zurueck: "Reiniciar",
    minus: "15 segundos menos",
    plus: "15 segundos más",
    laeuft: "Descansando",
    angehalten: "En pausa",
    fertig: "Descanso terminado",
    nochmal: "Iniciar el siguiente descanso",
    ton: "Tono al final",
    vorwahl: "Duración del descanso",
    mitteilungTitel: "Descanso terminado",
    mitteilungText: "A por la siguiente serie.",
    beleg:
      "Para ganar músculo, un metaanálisis de 2024 encontró una pequeña ventaja con descansos de más de 60 segundos y apenas diferencias por encima de 90 segundos. La duración la decides tú.",
  },
};
