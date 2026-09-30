import { Capacitor } from "@capacitor/core";
import { Share } from "@capacitor/share";
import type { Artikel } from "./wissen";
import type { Language } from "./types";

/**
 * Weitergeben mit einem Tipp: App, Artikel, einzelne Mythen.
 *
 * Rhythmus hat kein Werbebudget; Empfehlungen sind der wichtigste Weg zu neuen
 * Nutzerinnen. Geteilt wird immer eine Adresse auf rhythmus.app, die ohne App
 * funktioniert – nie Daten aus der App. Kein Tracking-Parameter an der Adresse.
 *
 * Reihenfolge: natives Teilen-Menü (App), Web Share API (Handy-Browser),
 * sonst Link in die Zwischenablage.
 */

export const SITE = "https://rhythmus.app";

export type TeilenErgebnis = "geteilt" | "kopiert" | "abgebrochen";

export async function teile(daten: { titel: string; text: string; url: string }): Promise<TeilenErgebnis> {
  try {
    if (Capacitor.isNativePlatform()) {
      await Share.share({ title: daten.titel, text: daten.text, url: daten.url, dialogTitle: daten.titel });
      return "geteilt";
    }
    const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
    if (nav.share) {
      await nav.share({ title: daten.titel, text: daten.text, url: daten.url });
      return "geteilt";
    }
    await navigator.clipboard.writeText(`${daten.text} ${daten.url}`);
    return "kopiert";
  } catch {
    return "abgebrochen";
  }
}

const WISSEN_BASIS: Record<Language, string> = { de: "/wissen/", en: "/en/knowledge/", es: "/es/conocimiento/" };
const MYTHEN_PFAD: Record<Language, string> = { de: "/wissen/mythen-check/", en: "/en/knowledge/myth-check/", es: "/es/conocimiento/mitos/" };

/** Webadresse eines Artikels in der Sprache der Oberfläche, sonst die deutsche. */
export function artikelUrl(a: Artikel, lang: Language): string {
  const f = lang === "de" ? undefined : a.i18n?.[lang];
  return f ? `${SITE}${WISSEN_BASIS[lang]}${f.slug}/` : `${SITE}/wissen/${a.slug}/`;
}

/** Webadresse eines einzelnen Mythos (Anker auf der Mythen-Seite). */
export function mythosUrl(id: string, lang: Language): string {
  return `${SITE}${MYTHEN_PFAD[lang]}#${id}`;
}

export const EMPFEHLUNG: Record<Language, { titel: string; text: string }> = {
  de: {
    titel: "Rhythmus",
    text: "Ich nutze Rhythmus: eine kostenlose Zyklus-App ohne Konto und ohne Werbung, alles bleibt auf dem Handy. Jede Aussage darin hat eine Quelle.",
  },
  en: {
    titel: "Rhythmus",
    text: "I use Rhythmus: a free cycle app with no account and no ads, everything stays on your phone. Every statement in it has a source.",
  },
  es: {
    titel: "Rhythmus",
    text: "Uso Rhythmus: una app de ciclo gratuita, sin cuenta y sin publicidad, todo se queda en el móvil. Cada afirmación tiene su fuente.",
  },
};
