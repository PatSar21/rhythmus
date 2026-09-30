import type { Language } from "./types";

/**
 * Rückmeldung ohne Server: ein vorbereiteter E-Mail-Entwurf an
 * contact@rhythmus.app. Er öffnet das eigene Mailprogramm; abgeschickt wird
 * nur, was die Nutzerin selbst abschickt. Es hängt nichts aus der App daran,
 * nur Versionsnummer und Plattform, damit wir wissen, worauf sich die
 * Rückmeldung bezieht.
 */

const FRAGEN: Record<Language, { betreff: string; fragen: string[]; fuss: string }> = {
  de: {
    betreff: "Rückmeldung zu Rhythmus",
    fragen: [
      "Was hast du zuletzt in Rhythmus gemacht?",
      "Was war unklar oder hat dich gestört?",
      "Was hast du gesucht und nicht gefunden?",
      "Würdest du Rhythmus weiterempfehlen? Warum (nicht)?",
    ],
    fuss: "Schreib gern nur zu einer Frage. Bitte keine Gesundheitsdaten schicken, die du nicht teilen möchtest.",
  },
  en: {
    betreff: "Feedback on Rhythmus",
    fragen: [
      "What did you last do in Rhythmus?",
      "What was unclear or got in your way?",
      "What did you look for and not find?",
      "Would you recommend Rhythmus? Why (not)?",
    ],
    fuss: "Feel free to answer just one question. Please don't send health details you'd rather not share.",
  },
  es: {
    betreff: "Opinión sobre Rhythmus",
    fragen: [
      "¿Qué hiciste la última vez en Rhythmus?",
      "¿Qué no quedaba claro o te molestó?",
      "¿Qué buscaste y no encontraste?",
      "¿Recomendarías Rhythmus? ¿Por qué (no)?",
    ],
    fuss: "Puedes responder solo a una pregunta. Por favor, no envíes datos de salud que prefieras no compartir.",
  },
};

export function rueckmeldungLink(lang: Language, version: string, plattform: string): string {
  const f = FRAGEN[lang];
  const body = [...f.fragen.map((q) => `${q}\n\n`), `\n— ${f.fuss}\n`, `Rhythmus ${version} · ${plattform}`].join("\n");
  return `mailto:contact@rhythmus.app?subject=${encodeURIComponent(`${f.betreff} ${version}`)}&body=${encodeURIComponent(body)}`;
}
