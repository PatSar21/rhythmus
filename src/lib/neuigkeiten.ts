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

export const NEU_VERSION = "1.8.0";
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
    id: "termin",
    ziel: "/zyklus/bericht",
    text: {
      de: ["Fragen für deinen Arzttermin", "Der Zyklusbericht nennt jetzt Fragen, wenn deine Einträge einen Anlass geben."],
      en: ["Questions for your appointment", "The cycle report now suggests questions when your entries give a reason to."],
      es: ["Preguntas para tu consulta", "El informe del ciclo propone preguntas cuando tus registros dan motivo."],
    },
  },
  {
    id: "mythen",
    ziel: "/themen/mythen",
    text: {
      de: ["Mythen-Check", "31 verbreitete Behauptungen, jede mit Urteil und Quelle."],
      en: ["Myth check", "31 common claims, each with a verdict and a source."],
      es: ["Mitos a prueba", "31 afirmaciones frecuentes, cada una con veredicto y fuente."],
    },
  },
  {
    id: "experimente",
    ziel: "/experimente",
    text: {
      de: ["Eigene Experimente", "Prüfe an dir selbst, ob zum Beispiel weniger Koffein deinen Schlaf verändert."],
      en: ["Your own experiments", "Test on yourself whether, say, less caffeine changes your sleep."],
      es: ["Tus propios experimentos", "Comprueba en ti misma si, por ejemplo, menos cafeína cambia tu sueño."],
    },
  },
  {
    id: "daten",
    ziel: "/profil/daten",
    text: {
      de: ["Was Rhythmus über dich weiß", "Alles, was die App gespeichert hat, und jeder Netzwerkzugriff zum Nachsehen."],
      en: ["What Rhythmus knows about you", "Everything the app has stored, and every network request, for you to check."],
      es: ["Lo que Rhythmus sabe de ti", "Todo lo que la app ha guardado y cada acceso a la red, para que lo compruebes."],
    },
  },
  {
    id: "peri",
    ziel: "/zyklus",
    nurPeri: true,
    text: {
      de: ["Perimenopause", "Ehrlichere Vorhersagen und die Symptomgruppe „Wechseljahre“."],
      en: ["Perimenopause", "More honest predictions and a “Menopause” symptom group."],
      es: ["Perimenopausia", "Predicciones más honestas y el grupo de síntomas «Menopausia»."],
    },
  },
];

export const NEU_UI: Record<Language, { titel: string; weg: string; rueck: string }> = {
  de: { titel: `Neu in Rhythmus ${NEU_VERSION}`, weg: "Ausblenden", rueck: "Sag uns, was du davon hältst" },
  en: { titel: `New in Rhythmus ${NEU_VERSION}`, weg: "Hide", rueck: "Tell us what you think" },
  es: { titel: `Novedades de Rhythmus ${NEU_VERSION}`, weg: "Ocultar", rueck: "Cuéntanos qué te parece" },
};

/** Ab diesem Tag gestartete Nutzerinnen kennen die Neuerungen schon aus dem Start. */
export const NEU_AB = "2026-10-01";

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
