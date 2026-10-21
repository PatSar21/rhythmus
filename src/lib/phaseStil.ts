import type { CyclePhaseId } from "./types";
import type { IconName } from "../components/icons";

/**
 * Farben je Phase aus dem Design-Handoff v4: Verlauf fuer Flaechen, Schrift
 * darauf, Toenung fuer Karten und das Kuerzel fuer Kalender und Legende.
 * Follikel ist Orange und traegt deshalb dunkle Schrift – weiss auf Orange
 * haelt keine 4,5 : 1.
 */
export interface PhaseStil {
  kuerzel: string;
  flaeche: string;
  hero: string;
  schrift: string;
  toenung: string;
  farbe: string;
}

export const PHASE_STIL: Record<CyclePhaseId, PhaseStil> = {
  menstruation: {
    kuerzel: "M",
    flaeche: "linear-gradient(135deg, #c23f63, #cf4d71)",
    hero: "linear-gradient(120deg, #c8405f, #dc6784)",
    schrift: "#ffffff",
    toenung: "var(--tint-coral)",
    farbe: "#c8405f",
  },
  follikel: {
    kuerzel: "F",
    flaeche: "linear-gradient(135deg, #ffa43a, #ffbe5c)",
    hero: "linear-gradient(120deg, #ffa43a, #ffbe5c)",
    schrift: "#3d2b52",
    toenung: "var(--tint-orange)",
    farbe: "#ffa43a",
  },
  ovulation: {
    kuerzel: "O",
    flaeche: "linear-gradient(135deg, #8646d2, #9559dd)",
    hero: "linear-gradient(120deg, #8646d2, #9e66e0)",
    schrift: "#ffffff",
    toenung: "var(--tint-purple)",
    farbe: "#8646d2",
  },
  luteal: {
    kuerzel: "L",
    flaeche: "linear-gradient(135deg, #1a6fc0, #2582d4)",
    hero: "linear-gradient(120deg, #1a6fc0, #2a88da)",
    schrift: "#ffffff",
    toenung: "var(--tint-blue)",
    farbe: "#1a6fc0",
  },
};

/**
 * Fuer den Modus ohne Periode (`lib/ohnePeriode.ts`): keine Phasenfarbe,
 * sondern die Markenfarben Tinte und Lila – weisse Schrift haelt darauf 4,5 : 1.
 */
export const OHNE_PERIODE_STIL: PhaseStil = {
  kuerzel: "",
  flaeche: "linear-gradient(135deg, #4a3b5c, #6a5a85)",
  hero: "linear-gradient(120deg, #4a3b5c, #6f5f8c)",
  schrift: "#ffffff",
  toenung: "var(--tint-purple)",
  farbe: "#4a3b5c",
};

export function phaseStil(id: string): PhaseStil {
  return PHASE_STIL[id as CyclePhaseId] ?? PHASE_STIL.menstruation;
}

/**
 * Geschaetzte Dauer einer Einheit (Handoff v4): Saetze × 2,2 Minuten, mindestens
 * 10. Steht bei einer Uebung eine Zeit ("30–45 Min."), zaehlt die obere Zahl.
 */
export function geschaetzteDauer(uebungen: { sets: number; reps: string }[]): number {
  let minuten = 0;
  for (const u of uebungen) {
    const zeit = /(\d+)\s*(?:–|-)?\s*(\d+)?\s*Min/i.exec(u.reps);
    minuten += zeit ? Number(zeit[2] ?? zeit[1]) : u.sets * 2.2;
  }
  return Math.max(10, Math.round(minuten / 5) * 5);
}

/** Symbol je Einheit – rein dekorativ (Handoff v4: dumbbell · run · rest). */
export function einheitIcon(title: string, ruhetag: boolean): IconName {
  if (ruhetag) return "rest";
  const s = title.toLowerCase();
  if (s.includes("cardio") || s.includes("zone") || s.includes("hiit") || s.includes("lauf")) return "run";
  return "dumbbell";
}

