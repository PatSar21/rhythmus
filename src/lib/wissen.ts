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

export interface Artikel {
  slug: string;
  thema: Thema;
  title: string;
  description: string;
  lead: string;
  sources: string[];
  body: Block[];
  updated?: [string, string];
}

/** [Autorinnen (Jahr), Titel, Zeitschrift/Herausgeber, URL] – Titel mit HTML-Entities. */
export type Quelle = [string, string, string, string];

export const ARTIKEL = daten.articles as unknown as Artikel[];
export const QUELLEN = daten.sources as unknown as Record<string, Quelle>;

export function artikel(slug: string): Artikel | undefined {
  return ARTIKEL.find((a) => a.slug === slug);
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

export const NUR_DEUTSCH: Record<Language, string | null> = {
  de: null,
  en: "The articles are only available in German for now.",
  es: "Por ahora, los artículos solo están disponibles en alemán.",
};

/**
 * Links zwischen Artikeln zeigen auf die Webadresse `/wissen/<slug>/`. In der
 * App führen sie auf die Artikelseite; alles andere öffnet extern.
 */
export function appZiel(href: string): string | null {
  const m = href.match(/^\/wissen\/([a-z0-9-]+)\/?$/);
  return m && artikel(m[1]) ? `/themen/${m[1]}` : null;
}
