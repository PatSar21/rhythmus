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

export const NEU_VERSION = "1.8.2";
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
    id: "ohne-periode",
    ziel: "/einstellungen",
    text: {
      de: ["Auch ohne Periode", "Nach der Menopause oder ohne Blutung läuft Rhythmus ohne Zyklusrechnung. Einstellungen → Zyklus."],
      en: ["Without periods too", "After menopause or without bleeding, Rhythmus runs without a cycle calculation. Settings → Cycle."],
      es: ["También sin regla", "Tras la menopausia o sin sangrado, Rhythmus funciona sin cálculo del ciclo. Ajustes → Ciclo."],
    },
  },
  {
    id: "menopause-artikel",
    ziel: "/themen/nach-der-menopause",
    text: {
      de: ["Sechs Artikel zur Menopause", "Hormontherapie, Hitzewallungen ohne Hormone, Knochen, frühe Menopause und mehr, mit Quellen."],
      en: ["Six articles on menopause", "Hormone therapy, hot flushes without hormones, bones, early menopause and more, with sources."],
      es: ["Seis artículos sobre la menopausia", "Terapia hormonal, sofocos sin hormonas, huesos, menopausia precoz y más, con fuentes."],
    },
  },
  {
    id: "methodik",
    ziel: "/themen/wie-wir-studien-bewerten",
    text: {
      de: ["Wie wir Studien bewerten", "Bei jeder Einstufung steht jetzt, warum, mit Studientyp und Zahl der Frauen je Quelle."],
      en: ["How we rate studies", "Every rating now says why, with the study type and number of women for each source."],
      es: ["Cómo valoramos los estudios", "Cada valoración dice ahora por qué, con el tipo de estudio y el número de mujeres de cada fuente."],
    },
  },
];

export const NEU_UI: Record<Language, { titel: string; weg: string; rueck: string }> = {
  de: { titel: `Neu in Rhythmus ${NEU_VERSION}`, weg: "Ausblenden", rueck: "Sag uns, was du davon hältst" },
  en: { titel: `New in Rhythmus ${NEU_VERSION}`, weg: "Hide", rueck: "Tell us what you think" },
  es: { titel: `Novedades de Rhythmus ${NEU_VERSION}`, weg: "Ocultar", rueck: "Cuéntanos qué te parece" },
};

/** Ab diesem Tag gestartete Nutzerinnen kennen die Neuerungen schon aus dem Start. */
export const NEU_AB = "2026-10-21";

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
