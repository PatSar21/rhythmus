import { adaptIngredientName } from "./nutrition";
import { t, translateUnit } from "./i18n";
import type { DietType, Ingredient, Language, Recipe } from "./types";

/**
 * Wocheneinkauf nach Supermarkt-Bereichen (Handoff v4).
 *
 * Vorher war die Wochenliste eine flache Aufzaehlung, und von einer Zutat, die an
 * drei Tagen vorkam, stand nur die Menge des ersten Tages da. Jetzt werden gleiche
 * Zutaten in gleicher Einheit zusammengezaehlt, und jede Zeile sagt, fuer welche
 * Tage sie gebraucht wird.
 */
export type Bereich = "obst_gemuese" | "getreide" | "kuehl" | "vorrat";

export const BEREICHE: { id: Bereich; label: string }[] = [
  { id: "obst_gemuese", label: "Obst & Gemüse" },
  { id: "getreide", label: "Getreide & Hülsenfrüchte" },
  { id: "kuehl", label: "Kühlregal" },
  { id: "vorrat", label: "Vorrat & Gewürze" },
];

const KUEHL = /\(TK\)|Tofu|Tempeh|Joghurt|Skyr|Quark|Milch|Pflanzendrink|Pflanzenmilch|Mandelmilch|\bEi\b|Eier|Feta|käse|Parmesan|Halloumi|Ricotta|Lachs|Hähnchen|Pute|Rind|Garnelen|Makrele|Wolfsbarsch|Kimchi|Falafel|Seidentofu/i;
const VORRAT_ZUERST = /Sojasauce|Hefeflocken|Kokosmilch|Leinsamen-Ei|brühe|Tomatensauce|Passierte Tomaten|pulver|essig|Dressing|dressing|Olivenöl|Kürbiskern|saft/i;
const GEMUESE_ZUERST = /Grüne Bohnen|Maronen|Mais\b/i;
const GETREIDE = /Hafer|flocken|Quinoa|Reis\b|Reis$|reis\b|Basmati|Nudeln|Brot|Wrap|Fladen|Hirse|Bulgur|Couscous|Buchweizen|Linsen|Kichererbsen|Bohnen|Polenta|Amaranth|Dinkel|Mehl|Grieß|Müsli|Granola|Lasagne|Semmelbrösel|Hülsenfrüchte|Edamame|Haferkörner|Dinkelkörner|Soja/i;
const OBST_GEMUESE = /Spinat|Salat|Kürbis|Kartoffel|Zwiebel|Knoblauch|Ingwer|Zitrone|Limette|Orange|Apfel|Birne|Banane|Beeren|Erdbeer|Himbeer|Mango|Avocado|Tomate|Paprika|Gurke|Möhre|Karotte|Zucchini|Aubergine|Brokkoli|Blumenkohl|kohl|Kohlrabi|Spargel|Rote Bete|Radieschen|Sellerie|Lauch|Fenchel|Pilze|Pastinak|Chicorée|Mangold|Rucola|Kresse|Kräuter|Petersilie|Dill|Minze|Koriander|Basilikum|Schnittlauch|Thymian|Bärlauch|Rhabarber|Zwetschgen|Pfirsich|Feigen|Melone|Granatapfel|Gemüse|Obst|Früchte|Rosenkohl|Wirsing|Grünkohl/i;

export function bereichVon(name: string): Bereich {
  if (VORRAT_ZUERST.test(name)) return "vorrat";
  if (GEMUESE_ZUERST.test(name)) return "obst_gemuese";
  if (KUEHL.test(name)) return "kuehl";
  if (GETREIDE.test(name)) return "getreide";
  if (OBST_GEMUESE.test(name)) return "obst_gemuese";
  return "vorrat";
}

export interface EinkaufPosten {
  /** Stabiler Schluessel fuers Abhaken: deutscher Name und Einheit. */
  key: string;
  name: string;
  menge: string;
  tage: Date[];
  bereich: Bereich;
}

function runde(wert: number): number {
  return wert >= 10 ? Math.round(wert / 5) * 5 : Math.round(wert * 2) / 2;
}

export function mengeVon(ing: Ingredient, diet: DietType): { amount: number; unit: string } {
  const vegan = diet === "vegan" && ing.veganAmount !== undefined;
  return { amount: vegan ? ing.veganAmount! : ing.amount, unit: vegan ? (ing.veganUnit ?? ing.unit) : ing.unit };
}

export function formatMenge(wert: number, einheit: string, lang: Language): string {
  if (!wert) return "";
  const zahl = runde(wert);
  // Handoff v4: ½ und 1½ als Bruch, sonst Dezimalkomma.
  const text =
    zahl === 0.5 ? "½" : zahl === 1.5 ? "1½" : lang === "en" ? String(zahl) : String(zahl).replace(".", ",");
  return `${text} ${translateUnit(einheit, lang)}`.trim();
}

export function baueEinkauf(
  tage: { datum: Date; rawRecipes: Recipe[] }[],
  diet: DietType,
  scaleFactor: number,
  lang: Language,
): EinkaufPosten[] {
  const map = new Map<string, { name: string; unit: string; summe: number; tage: Date[] }>();
  for (const { datum, rawRecipes } of tage) {
    for (const r of rawRecipes) {
      for (const ing of r.ingredients) {
        const name = adaptIngredientName(ing, diet);
        if (/optional/i.test(name)) continue;
        const { amount, unit } = mengeVon(ing, diet);
        const key = `${name}|${amount ? unit : ""}`;
        const e = map.get(key) ?? { name, unit, summe: 0, tage: [] };
        e.summe += amount * scaleFactor;
        if (!e.tage.some((d) => d.toDateString() === datum.toDateString())) e.tage.push(datum);
        map.set(key, e);
      }
    }
  }
  return [...map.entries()]
    .map(([key, e]) => ({
      key,
      name: t(e.name, lang),
      menge: formatMenge(e.summe, e.unit, lang),
      tage: e.tage,
      bereich: bereichVon(e.name),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, lang));
}
