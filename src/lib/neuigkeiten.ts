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

export const NEU_VERSION = "1.8.4";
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
    id: "essenspause",
    ziel: "/ernaehrung",
    text: {
      de: ["Essenspause", "Unter Ernährung zählt ein Timer ab deiner letzten Mahlzeit hoch. Er ist aus, bis du ihn einschaltest, und kommt mit einem Artikel zur Studienlage."],
      en: ["Meal break", "Under Nutrition, a timer counts up from your last meal. It's off until you turn it on and comes with an article on the evidence."],
      es: ["Pausa entre comidas", "En Alimentación, un temporizador cuenta desde tu última comida. Está apagado hasta que lo activas y viene con un artículo sobre los estudios."],
    },
  },
  {
    id: "satzpause",
    ziel: "/sport",
    text: {
      de: ["Satzpause", "Unter Training läuft ein Countdown zwischen den Sätzen, mit Ton und Vibration am Ende."],
      en: ["Rest between sets", "Under Training, a countdown runs between your sets, with a tone and vibration at the end."],
      es: ["Descanso entre series", "En Entrenamiento hay una cuenta atrás entre series, con tono y vibración al final."],
    },
  },
  {
    id: "schrift",
    ziel: "/einstellungen",
    text: {
      de: ["Größere Schrift", "In der App folgt die Schrift jetzt der Schriftgröße deines Geräts, bis 200 %, und im Browser lässt sich alles so weit vergrößern. Dazu kräftigere Kontraste im hellen Modus."],
      en: ["Larger text", "In the app, text now follows your device's text size up to 200 %, and in the browser everything can be enlarged that far. Plus stronger contrast in light mode."],
      es: ["Texto más grande", "En la app, el texto sigue ahora el tamaño de letra de tu dispositivo hasta el 200 %, y en el navegador todo se puede ampliar hasta ahí. Además, más contraste en el modo claro."],
    },
  },
];

export const NEU_UI: Record<Language, { titel: string; weg: string; rueck: string }> = {
  de: { titel: `Neu in Rhythmus ${NEU_VERSION}`, weg: "Ausblenden", rueck: "Sag uns, was du davon hältst" },
  en: { titel: `New in Rhythmus ${NEU_VERSION}`, weg: "Hide", rueck: "Tell us what you think" },
  es: { titel: `Novedades de Rhythmus ${NEU_VERSION}`, weg: "Ocultar", rueck: "Cuéntanos qué te parece" },
};

/** Ab diesem Tag gestartete Nutzerinnen kennen die Neuerungen schon aus dem Start. */
export const NEU_AB = "2026-11-02";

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
