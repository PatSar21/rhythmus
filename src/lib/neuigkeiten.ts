import type { Language } from "./types";

/**
 * "Neu in Rhythmus": eine Karte auf "Heute", die einmal pro Version zeigt, was
 * dazugekommen ist, und sich wegtippen lässt. Anlass: Die Neuerungen aus 1.8.0
 * liegen auf Unterseiten, die man ohne Hinweis kaum findet.
 *
 * Der Vermerk `rhythmus:neuGesehen` speichert nur die Versionsnummer, die
 * zuletzt weggetippt wurde. Für die nächste Version NEU_VERSION und die Liste
 * ersetzen.
 */

export const NEU_VERSION = "1.8.3";
export const NEU_KEY = "rhythmus:neuGesehen";

export interface NeuEintrag {
  id: string;
  ziel: string;
  /** Nur zeigen, wenn die Bedingung zutrifft. */
  nurPeri?: boolean;
  text: Record<Language, [string, string]>;
}

export const NEUIGKEITEN: NeuEintrag[] = [
  {
    id: "partner",
    ziel: "/zyklus/teilen",
    text: {
      de: ["Mit deinem Partner teilen", "Ein Link zeigt genau das, was du auswählst. Ohne Konto, die Angaben stecken nur im Link."],
      en: ["Share with your partner", "A link shows exactly what you choose. No account, the details are only in the link."],
      es: ["Compartir con tu pareja", "Un enlace muestra justo lo que elijas. Sin cuenta, los datos solo van en el enlace."],
    },
  },
  {
    id: "monats-experiment",
    ziel: "/experimente",
    text: {
      de: ["Experiment des Monats", "Alle prüfen dieselbe Frage. Dein Ergebnis kannst du anonym beitragen."],
      en: ["Experiment of the month", "Everyone tests the same question. You can add your result anonymously."],
      es: ["Experimento del mes", "Todas comprueban la misma pregunta. Puedes aportar tu resultado de forma anónima."],
    },
  },
  {
    id: "gefragt",
    ziel: "/themen",
    text: {
      de: ["Frag uns etwas", "Unter „Wissen“ schickst du uns Fragen. Häufige werden zu Artikeln mit Quellen."],
      en: ["Ask us something", "Under “Knowledge” you can send us questions. Common ones become articles with sources."],
      es: ["Pregúntanos", "En «Conocimiento» puedes enviarnos preguntas. Las frecuentes se convierten en artículos con fuentes."],
    },
  },
];

export const NEU_UI: Record<Language, { titel: string; weg: string; rueck: string }> = {
  de: { titel: `Neu in Rhythmus ${NEU_VERSION}`, weg: "Ausblenden", rueck: "Sag uns, was du davon hältst" },
  en: { titel: `New in Rhythmus ${NEU_VERSION}`, weg: "Hide", rueck: "Tell us what you think" },
  es: { titel: `Novedades de Rhythmus ${NEU_VERSION}`, weg: "Ocultar", rueck: "Cuéntanos qué te parece" },
};

/** Ab diesem Tag gestartete Nutzerinnen kennen die Neuerungen schon aus dem Start. */
export const NEU_AB = "2026-10-22";

/** `seit` = Beginn der lokalen Sitzung (ISO). Wer nach NEU_AB anfing, sieht die Karte nicht. */
export function neuZeigen(seit?: string | null): boolean {
  if (seit && seit.slice(0, 10) >= NEU_AB) return false;
  try {
    return localStorage.getItem(NEU_KEY) !== NEU_VERSION;
  } catch {
    return false;
  }
}

export function neuWeg() {
  try {
    localStorage.setItem(NEU_KEY, NEU_VERSION);
  } catch {
    /* dann erscheint die Karte beim nächsten Start wieder */
  }
}
