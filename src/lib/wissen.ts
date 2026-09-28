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
  body: Block[];
  updated?: [string, string];
}

export interface Artikel extends Fassung {
  thema: Thema;
  sources: string[];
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

export function artikel(slug: string): Artikel | undefined {
  return ARTIKEL.find((a) => a.slug === slug);
}

/** Die App-Route bleibt der deutsche Slug; Titel und Text kommen aus der Übersetzung. */
export function ansicht(a: Artikel, lang: Language): ArtikelAnsicht {
  const { i18n, ...basis } = a;
  const f = lang === "de" ? undefined : i18n?.[lang];
  if (!f) return { ...basis, uebersetzt: lang === "de" };
  return { ...basis, title: f.title, description: f.description, lead: f.lead, body: f.body, updated: f.updated, uebersetzt: true };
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
export function appZiel(href: string): string | null {
  const m = href.match(/^\/wissen\/([a-z0-9-]+)\/?$/);
  return m && artikel(m[1]) ? `/themen/${m[1]}` : null;
}
