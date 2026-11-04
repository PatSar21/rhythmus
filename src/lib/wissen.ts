import daten from "../content/wissen.json";
import type { Language } from "./types";

/**
 * Der Wissensbereich – dieselben Artikel wie unter rhythmus.app/wissen/.
 *
 * Quelle ist `src/content/wissen.json`; `seo/build-wissen.py` erzeugt daraus
 * die statischen Webseiten, die App liest die Datei direkt und hat die Artikel
 * damit auch offline. Ein Artikel wird an genau einer Stelle gepflegt.
 *
 * Die Texte sind HTML-Schnipsel aus unserer eigenen Datei (Links, <strong>,
 * <em>) und werden deshalb als HTML gerendert. Fremde Inhalte kommen hier nie
 * hinein.
 */

export type Block = ["p" | "h2" | "warn", string] | ["ul", string[]];
export type Thema = "zyklus" | "koerper" | "lebensphasen" | "training" | "rhythmus";

export interface Fassung {
  slug: string;
  title: string;
  description: string;
  lead: string;
  /**
   * Direkte Antwort in 40–70 Wörtern, steht als „Kurz gesagt“ über dem Artikel
   * (App und Website) und als `abstract` in den strukturierten Daten. Fehlt sie,
   * zeigt die App an dieser Stelle den Lead. Seit 04.11.2026.
   */
  kurz?: string;
  body: Block[];
  updated?: [string, string];
}

export interface Artikel extends Fassung {
  thema: Thema;
  sources: string[];
  /** Entstanden aus einer Frage, die uns Nutzerinnen geschickt haben („Von euch gefragt“). */
  gefragt?: boolean;
  /** Übersetzungen; `slug` darin ist die Webadresse der Fassung, nicht die App-Route. */
  i18n?: Partial<Record<"en" | "es", Fassung>>;
}

/** Ein Artikel in der Sprache der Oberfläche; ohne Übersetzung die deutsche Fassung. */
export interface ArtikelAnsicht extends Omit<Artikel, "i18n"> {
  /** false, wenn für diese Sprache nur die deutsche Fassung existiert. */
  uebersetzt: boolean;
}

/** [Autorinnen (Jahr), Titel, Zeitschrift/Herausgeber, URL] – Titel mit HTML-Entities. */
export type Quelle = [string, string, string, string];

export const ARTIKEL = daten.articles as unknown as Artikel[];
export const QUELLEN = daten.sources as unknown as Record<string, Quelle>;

const MONATE_DE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const MONATE: Record<"en" | "es", string[]> = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  es: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
};
const QUELLE_WOERTER: Record<"en" | "es", [string, string][]> = {
  en: [
    ["Deutsche Gesellschaft für Ernährung", "German Nutrition Society (DGE)"],
    ["Deutsche Herzstiftung", "German Heart Foundation (Deutsche Herzstiftung)"],
    ["(Serie Menopause)", "(Menopause series)"],
    ["gültig ab", "valid from"],
  ],
  es: [
    ["Deutsche Gesellschaft für Ernährung", "Sociedad Alemana de Nutrición (DGE)"],
    ["Deutsche Herzstiftung", "Fundación Alemana del Corazón (Deutsche Herzstiftung)"],
    ["(Serie Menopause)", "(serie sobre la menopausia)"],
    ["gültig ab", "vigente desde"],
  ],
};

/**
 * Übersetzt die deutschen Zusätze einer Quellenangabe – Datum, „überarbeitet“,
 * Institutionsnamen. Titel bleiben im Original. Dieselbe Regel steht als
 * `quelle_lokal` in seo/build-wissen.py.
 */
export function quelleLokal(text: string, lang: Language): string {
  if (lang === "de") return text;
  const en = lang === "en";
  let t = text
    .replace(/\(überarbeitet (\d{4})\)/, en ? "(revised $1)" : "(revisado en $1)")
    .replace(/\(Ableitung (\d{4})\)/, en ? "(reference values, $1)" : "(valores de referencia, $1)")
    .replace(/\(korrigiert /, en ? "(corrected " : "(corregido ")
    .replace(new RegExp(`(\\d{1,2})\\. (${MONATE_DE.join("|")}) (\\d{4})`, "g"), (_, tag: string, monat: string, jahr: string) => {
      const name = MONATE[lang][MONATE_DE.indexOf(monat)];
      return en ? `${tag} ${name} ${jahr}` : `${tag} de ${name} de ${jahr}`;
    });
  for (const [alt, neu] of QUELLE_WOERTER[lang]) t = t.replace(alt, neu);
  return t;
}

export function artikel(slug: string): Artikel | undefined {
  return ARTIKEL.find((a) => a.slug === slug);
}

/** Die App-Route bleibt der deutsche Slug; Titel und Text kommen aus der Übersetzung. */
export function ansicht(a: Artikel, lang: Language): ArtikelAnsicht {
  const { i18n, ...basis } = a;
  const f = lang === "de" ? undefined : i18n?.[lang];
  if (!f) return { ...basis, uebersetzt: lang === "de" };
  return { ...basis, title: f.title, description: f.description, lead: f.lead, kurz: f.kurz, body: f.body, updated: f.updated, uebersetzt: true };
}

/** Lesezeit in Minuten bei 200 Woertern pro Minute, mindestens 1. */
export function lesezeit(a: { lead: string; body: Block[] }): number {
  const text = [a.lead, ...a.body.map((b) => (b[0] === "ul" ? b[1].join(" ") : b[1]))].join(" ").replace(/<[^>]+>/g, " ");
  return Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 200));
}

export const THEMEN_REIHENFOLGE: Thema[] = ["koerper", "zyklus", "lebensphasen", "training", "rhythmus"];

export const THEMA_LABEL: Record<Language, Record<Thema, string>> = {
  de: {
    koerper: "Körper & Gesundheit",
    zyklus: "Zyklus & Periode",
    lebensphasen: "Lebensphasen",
    training: "Training & Ernährung",
    rhythmus: "Über Zyklus-Apps",
  },
  en: {
    koerper: "Body & health",
    zyklus: "Cycle & period",
    lebensphasen: "Life stages",
    training: "Training & nutrition",
    rhythmus: "About cycle apps",
  },
  es: {
    koerper: "Cuerpo y salud",
    zyklus: "Ciclo y regla",
    lebensphasen: "Etapas vitales",
    training: "Entrenamiento y alimentación",
    rhythmus: "Sobre apps de ciclo",
  },
};

/** Hinweis auf einem Artikel, der in der Sprache der Oberfläche noch fehlt. */
export const NUR_DEUTSCH: Record<Language, string | null> = {
  de: null,
  en: "This article is only available in German so far.",
  es: "Por ahora, este artículo solo está disponible en alemán.",
};

/** Hinweis über der Liste, solange nicht alle Artikel übersetzt sind. */
export const TEILS_DEUTSCH: Record<Language, string | null> = {
  de: null,
  en: "Some articles are only available in German so far; they are marked “DE”.",
  es: "Por ahora, algunos artículos solo están en alemán; están marcados con «DE».",
};

/**
 * Links zwischen Artikeln zeigen auf die Webadresse `/wissen/<slug>/`. In der
 * App führen sie auf die Artikelseite; alles andere öffnet extern.
 */
/** Der Artikel, der Stufen, Urteile und „Dein Muster“ erklärt; die App verlinkt ihn an allen drei Stellen. */
export const METHODIK_PFAD = "/themen/wie-wir-studien-bewerten";

export function appZiel(href: string): string | null {
  const m = href.match(/^\/wissen\/([a-z0-9-]+)\/?$/);
  if (!m) return null;
  if (SONDERSEITEN[m[1]]) return SONDERSEITEN[m[1]];
  return artikel(m[1]) ? `/themen/${m[1]}` : null;
}

/** Wissen-Seiten, die keine Artikel sind; im Web baut sie `seo/build-wissen.py` eigens. */
const SONDERSEITEN: Record<string, string> = {
  "mythen-check": "/themen/mythen",
  aenderungen: "/themen/aenderungen",
};
