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

/**
 * „Von euch gefragt“: Fragen an den Wissensbereich, ebenfalls nur als
 * E-Mail-Entwurf. Aus häufigen Fragen werden belegte Artikel mit dem Vermerk
 * `gefragt` in wissen.json. Einzelne Antworten versprechen wir nicht – das wäre
 * Beratung, und dafür fehlt uns die Zeit wie die Zuständigkeit.
 */
export const FRAGE_UI: Record<Language, { titel: string; text: string; marke: string; betreff: string; vorlage: string[]; fuss: string }> = {
  de: {
    titel: "Frag uns, was wir nachprüfen sollen",
    text: "Häufige Fragen werden zu Artikeln mit Quellen, markiert mit „Von euch gefragt“.",
    marke: "Von euch gefragt",
    betreff: "Frage für den Wissensbereich",
    vorlage: ["Was möchtest du wissen?", "Wo bist du der Behauptung begegnet? (freiwillig)"],
    fuss: "Wir beantworten Fragen nicht einzeln und beraten nicht medizinisch. Bitte schick keine Gesundheitsdaten, die du nicht teilen möchtest.",
  },
  en: {
    titel: "Ask us what we should look into",
    text: "Common questions become articles with sources, marked “You asked”.",
    marke: "You asked",
    betreff: "Question for the knowledge section",
    vorlage: ["What would you like to know?", "Where did you come across the claim? (optional)"],
    fuss: "We don't answer questions individually or give medical advice. Please don't send health details you'd rather not share.",
  },
  es: {
    titel: "Pregúntanos qué deberíamos comprobar",
    text: "Las preguntas frecuentes se convierten en artículos con fuentes, marcados con «Lo preguntasteis».",
    marke: "Lo preguntasteis",
    betreff: "Pregunta para la sección de conocimiento",
    vorlage: ["¿Qué te gustaría saber?", "¿Dónde viste esa afirmación? (opcional)"],
    fuss: "No respondemos preguntas una a una ni damos consejo médico. Por favor, no envíes datos de salud que prefieras no compartir.",
  },
};

export function frageLink(lang: Language): string {
  const f = FRAGE_UI[lang];
  const body = [...f.vorlage.map((q) => `${q}\n\n`), `\n— ${f.fuss}\n`].join("\n");
  return `mailto:contact@rhythmus.app?subject=${encodeURIComponent(f.betreff)}&body=${encodeURIComponent(body)}`;
}
