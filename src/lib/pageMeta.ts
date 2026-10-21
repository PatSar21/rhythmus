import type { Language } from "./types";
import { t } from "./i18n";
import { PARTNER_PFAD, PARTNER_TEXTE } from "./partnerLink";

/**
 * Titel und Beschreibung je Route.
 *
 * Warum das nötig ist: Als Single Page App liefert der Server für jede Adresse
 * dieselbe index.html — ohne Zutun trügen /hilfe, /impressum und /datenschutz
 * denselben Titel wie die Startseite, und Google listete sie ununterscheidbar.
 * Googlebot rendert JavaScript und übernimmt deshalb, was hier gesetzt wird.
 *
 * ACHTUNG: Die beiden Standardwerte stehen doppelt — hier und in `index.html`.
 * Sie müssen übereinstimmen, denn der Rohabruf (Link-Vorschauen, Crawler ohne
 * JavaScript) sieht ausschließlich die Fassung aus der HTML-Datei.
 */
const DEFAULT_TITLE = "Rhythmus – Zyklus & Training: Zyklus-App mit Ernährung und Sport";
const DEFAULT_DESCRIPTION =
  "Kostenlose Zyklus-App: Tracking, Ernährung und Training, dazu was die Forschung zu jeder Zyklusphase weiß – mit Quellen. Ohne Konto, deine Daten bleiben auf deinem Gerät.";

export type PageMeta = {
  title: string;
  description: string;
  /** Seiten, die nicht in den Suchindex gehören. */
  noindex?: boolean;
};

/**
 * Die öffentlich auffindbaren Seiten. Bewusst deutsch und von Hand
 * getextet — sie stehen in der Sitemap und sind das, was in der Trefferliste
 * erscheint. Die Seiten selbst sind ebenfalls nur auf Deutsch verfasst.
 */
const PUBLIC_PAGES: Record<string, PageMeta> = {
  "/hilfe": {
    title: "Hilfe & FAQ: Zyklusphasen, Training und Ernährung – Rhythmus",
    description:
      "Was in den vier Zyklusphasen passiert, wie Rhythmus daraus Training und Mahlzeiten ableitet, und Antworten auf die häufigsten Fragen – mit den Quellen dazu.",
  },
  "/datenschutz": {
    title: "Datenschutzerklärung – Rhythmus",
    description:
      "Rhythmus speichert alles nur lokal auf deinem Gerät: kein Konto, kein Server, kein Tracking. Die vollständige Erklärung nach DSGVO.",
  },
  "/impressum": {
    title: "Impressum – Rhythmus",
    description: "Anbieterangaben nach § 5 DDG für rhythmus.app sowie Kontakt und Haftungshinweise.",
  },
};

/** Reine App-Seiten: Titel nur für Browser-Tab und Verlauf, daher übersetzt. */
function appPageTitle(pathname: string, lang: Language): string | null {
  const label = (key: string) => `${t(key, lang)} – Rhythmus`;

  switch (pathname) {
    case "/zyklus":
      return label("Zyklus");
    case "/ernaehrung":
      return label("Ernährung");
    case "/supplemente":
      return label("Supplemente");
    case "/themen":
      return label("Wissen");
    case "/sport":
      return label("Training");
    case "/profil":
      return label("Profil");
    case "/einstellungen":
      return label("Einstellungen");
    case "/kalender":
      return label("Kalender");
    default:
      if (/^\/zyklus\/[^/]+$/.test(pathname)) return label("Zyklusphase");
      if (/^\/rezept\//.test(pathname)) return label("Rezept");
      if (/^\/themen\/[^/]+$/.test(pathname)) return label("Wissen");
      return null;
  }
}

export function metaForPath(pathname: string, lang: Language): PageMeta {
  const publicPage = PUBLIC_PAGES[pathname];
  if (publicPage) return publicPage;

  // Geteilte Links sind privat: nicht in Suchmaschinen, kein verräterischer Titel im Verlauf.
  if (pathname === PARTNER_PFAD) return { title: "Rhythmus", description: DEFAULT_DESCRIPTION, noindex: true };
  if (pathname === "/zyklus/teilen") return { title: `${PARTNER_TEXTE[lang].titel} – Rhythmus`, description: DEFAULT_DESCRIPTION };

  const appTitle = appPageTitle(pathname, lang);
  if (appTitle) return { title: appTitle, description: DEFAULT_DESCRIPTION };

  // Startseite und alles Unbekannte: die Fassung aus index.html.
  return { title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION };
}

/** Schreibt den Titel, die Beschreibung und bei Bedarf ein noindex ins Dokument. */
export function applyPageMeta(meta: PageMeta): void {
  document.title = meta.title;

  const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (description) description.content = meta.description;

  const existing = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
  if (meta.noindex) {
    if (existing) {
      existing.content = "noindex";
    } else {
      const tag = document.createElement("meta");
      tag.name = "robots";
      tag.content = "noindex";
      document.head.appendChild(tag);
    }
  } else if (existing) {
    existing.remove();
  }
}
