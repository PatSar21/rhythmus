import daten from "../content/evidenz-updates.json";
import { SOURCES, type SourceId } from "./sources";
import { QUELLEN } from "./wissen";
import type { Language } from "./types";

/**
 * Evidenz-Updates (USP-Plan, Punkt 6): Was wir geändert haben, weil die
 * Studienlage oder eine eigene Prüfung es verlangt hat – mit Datum, Vorher,
 * Jetzt und Begründung.
 *
 * Nur echte Änderungen, die in einer veröffentlichten Fassung stehen (oder,
 * wie die zurückgenommene Auswertung, nie erschienen sind). Eine neue Änderung
 * kommt oben in `src/content/evidenz-updates.json`; `seo/build-wissen.py` baut
 * daraus auch /wissen/aenderungen/.
 */

export interface UpdateText {
  titel: string;
  vorher: string;
  jetzt: string;
  warum: string;
}

export interface EvidenzUpdate {
  id: string;
  datum: string;
  version: string | null;
  artikel: string | null;
  quellen: string[];
  de: UpdateText;
  en: UpdateText;
  es: UpdateText;
}

export const UPDATES = (daten.updates as EvidenzUpdate[]).slice().sort((a, b) => b.datum.localeCompare(a.datum));

/** Zuletzt angesehener Stand; fehlt er, gilt alles als gesehen (Neuinstallation). */
export const GESEHEN_KEY = "rhythmus:evidenzGesehen";

export function neuesterStand(): string {
  return UPDATES[0]?.datum ?? "";
}

export function ungesehen(gesehen: string | null): number {
  if (!gesehen) return 0;
  return UPDATES.filter((u) => u.datum > gesehen).length;
}

export function leseGesehen(): string | null {
  try {
    return localStorage.getItem(GESEHEN_KEY);
  } catch {
    return null;
  }
}

export function merkeGesehen() {
  try {
    localStorage.setItem(GESEHEN_KEY, neuesterStand());
  } catch {
    /* dann eben beim nächsten Mal */
  }
}

/** Beim ersten Besuch im Wissen-Reiter den Stand setzen, ohne etwas als neu zu melden. */
export function startStandSetzen() {
  if (leseGesehen() === null) merkeGesehen();
}

/** [Autorinnen, Titel, Herausgeber, URL] aus der App-Liste, sonst aus wissen.json. */
export function quelle(id: string): [string, string, string, string] | null {
  const s = SOURCES[id as SourceId];
  if (s) return [s.authors, s.title, s.publisher, s.url];
  return QUELLEN[id] ?? null;
}

export const AENDERUNGEN_UI: Record<Language, { titel: string; einleitung: string; vorher: string; jetzt: string; warum: string; eigene: string; nie: string }> = {
  de: {
    titel: "Was wir geändert haben",
    einleitung: "Wenn neue Studien oder eine eigene Prüfung zeigen, dass etwas in Rhythmus nicht stimmt, ändern wir es und schreiben es hier auf: was vorher war, was jetzt gilt und warum.",
    vorher: "Vorher",
    jetzt: "Jetzt",
    warum: "Warum",
    eigene: "Grund war eine eigene Prüfung.",
    nie: "nie veröffentlicht",
  },
  en: {
    titel: "What we've changed",
    einleitung: "When new studies or our own checks show that something in Rhythmus isn't right, we change it and note it here: what it was before, what applies now and why.",
    vorher: "Before",
    jetzt: "Now",
    warum: "Why",
    eigene: "The reason was our own check.",
    nie: "never released",
  },
  es: {
    titel: "Lo que hemos cambiado",
    einleitung: "Cuando nuevos estudios o una comprobación propia muestran que algo en Rhythmus no está bien, lo cambiamos y lo anotamos aquí: qué había antes, qué vale ahora y por qué.",
    vorher: "Antes",
    jetzt: "Ahora",
    warum: "Por qué",
    eigene: "El motivo fue una comprobación propia.",
    nie: "nunca publicado",
  },
};
