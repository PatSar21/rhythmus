import { t } from "./i18n";
import type { Language } from "./types";

export interface SupplementIngredient {
  label: string;
  amount: number | string;
  unit: string;
}

export interface SupplementDoseGroup {
  label: string;
  ingredients: SupplementIngredient[];
}

export interface Supplement {
  id: string;
  name: string;
  url: string;
  doseLabel: string;
  vegan: boolean;
  ingredients: SupplementIngredient[];
  contraindications?: string[];
  flag?: string;
  /** Nur beim Omega-3-Sonderfall: Herstellerempfehlung vs. im Rhythmus-Plan vorgesehene Dosis. */
  doseGroups?: SupplementDoseGroup[];
}

/** Datenstand der Herstellerangaben (nicht unabhängig laboranalysiert). */
export const SUPPLEMENTS_SOURCE_DATE = "2026-07-15";

export const SUPPLEMENTS: Supplement[] = [
  {
    id: "long-vty-all-in-one",
    name: "Long-Vty All in One Komplex",
    url: "https://www.sunday.de/long-vty-all-in-one-komplex.html",
    doseLabel: "3 Kapseln",
    vegan: true,
    ingredients: [
      { label: "Vitamin D3", amount: 25, unit: "µg" },
      { label: "Vitamin K2 (MK7)", amount: 25, unit: "µg" },
      { label: "Nicotinamid-Ribosidchlorid (NR)", amount: 300, unit: "mg" },
      { label: "Niacin", amount: 126, unit: "mg" },
      { label: "Selen", amount: 25, unit: "µg" },
      { label: "CAAKG", amount: 500, unit: "mg" },
      { label: "Quercetin", amount: 250, unit: "mg" },
      { label: "Coenzym Q10 (Ubiquinol)", amount: 100, unit: "mg" },
      { label: "Trans-Resveratrol", amount: 100, unit: "mg" },
      { label: "Fisetin", amount: 100, unit: "mg" },
      { label: "Pterostilben", amount: 90, unit: "mg" },
      { label: "PQQ", amount: 5, unit: "mg" },
      { label: "Spermidin", amount: 1, unit: "mg" },
    ],
    contraindications: [
      "Schwangerschaft, Stillzeit, unter 18 Jahren. Medikamenteneinnahme nur unter ärztlicher Aufsicht.",
    ],
  },
  {
    id: "vitamin-k2-tropfen-100mcg",
    name: "Vitamin K2 MK7 Tropfen 100µg",
    url: "https://www.sunday.de/vitamin-k2-mk7-tropfen-100mcg-100-prozent-all-trans-vegan.html",
    doseLabel: "1 Tropfen",
    vegan: true,
    ingredients: [{ label: "Vitamin K2 (MK7)", amount: 100, unit: "µg" }],
    flag: "In Kombination mit Long-Vty-Komplex ergibt sich eine K2-Gesamtzufuhr von ca. 125 µg/Tag.",
  },
  {
    id: "lycopin-kapseln",
    name: "Lycopin-Kapseln (LycoBeads 20 %)",
    url: "https://www.sunday.de/lycopin-kapseln.html",
    doseLabel: "1 Kapsel",
    vegan: true,
    ingredients: [
      { label: "Lycopin", amount: 15, unit: "mg" },
      { label: "Açaí-Pulver", amount: 100, unit: "mg" },
    ],
  },
  {
    id: "astaxanthin-bioastin-8mg",
    name: "Astaxanthin BioAstin 8 mg",
    url: "https://www.sunday.de/astaxanthin-bioastin-kapseln-8mg.html",
    doseLabel: "1 Kapsel",
    vegan: true,
    ingredients: [{ label: "Astaxanthin", amount: 8, unit: "mg" }],
    contraindications: [
      "Säuglinge, Kinder/Jugendliche unter 14 Jahren. Nicht mit weiteren Astaxanthinester-Präparaten am selben Tag kombinieren.",
    ],
  },
  {
    id: "lutein-zeaxanthin",
    name: "Lutein + Zeaxanthin",
    url: "https://www.sunday.de/lutein-zeaxanthin-kapseln.html",
    doseLabel: "1 Kapsel",
    vegan: true,
    ingredients: [
      { label: "Lutein", amount: 20, unit: "mg" },
      { label: "Zeaxanthin", amount: 4.5, unit: "mg" },
    ],
  },
  {
    id: "glutathion-s-acetyl-100mg",
    name: "Glutathion (S-Acetyl) 100 mg",
    url: "https://www.sunday.de/glutathion-kapseln-s-acetylglutathion-100mg.html",
    doseLabel: "1 Kapsel",
    vegan: true,
    ingredients: [{ label: "S-Acetyl-Glutathion", amount: 100, unit: "mg" }],
    contraindications: ["Kinder unter 7 Jahren."],
  },
  {
    id: "curcuma-23000-forte",
    name: "Curcuma 23000 Forte",
    url: "https://www.sunday.de/curcuma-23000-forte-extrakt-pulver-kapseln.html",
    doseLabel: "1 Kapsel",
    vegan: true,
    ingredients: [
      { label: "Curcuminoide", amount: 342, unit: "mg" },
      { label: "Curcuma-Extrakt", amount: 342, unit: "mg" },
      { label: "Curcuma-Pulver", amount: 300, unit: "mg" },
      { label: "Piperin", amount: "enthalten", unit: "" },
    ],
    flag: "Piperin ist ein CYP3A4-Hemmer und kann den Medikamenten-Metabolismus beeinflussen.",
  },
  {
    id: "ingwer-fermentiert",
    name: "Ingwer-Extrakt, fermentiert",
    url: "https://www.sunday.de/ingwer-extrakt-fermentiert-kapseln.html",
    doseLabel: "1 Kapsel",
    vegan: true,
    ingredients: [{ label: "Fermentiertes Ingwerpulver", amount: 300, unit: "mg" }],
    flag: "Fermentiert mit Koji-Pilz (Aspergillus oryzae) — kein Speise-/Vitalpilz, erscheint nicht als Zutat im Endprodukt.",
  },
  {
    id: "allicin-knoblauchextrakt",
    name: "Allicin Knoblauchextrakt",
    url: "https://www.sunday.de/allicin-knoblauchextrakt-kapseln.html",
    doseLabel: "3 Kapseln",
    vegan: true,
    ingredients: [
      { label: "Knoblauchextrakt", amount: 1875, unit: "mg" },
      { label: "Allicin", amount: 75, unit: "mg" },
    ],
    flag: "Kann die Blutgerinnung beeinflussen — Vorsicht bei Blutverdünnern oder vor Eingriffen.",
  },
  {
    id: "omega3-epa-dha-algenoel",
    name: "Omega-3 EPA/DHA Algenöl",
    url: "https://www.sunday.de/omega-3-epa-dha-kapseln.html",
    doseLabel: "2 Kapseln (im Plan)",
    vegan: true,
    ingredients: [],
    doseGroups: [
      {
        label: "Herstellerempfehlung — 1 Kapsel",
        ingredients: [
          { label: "Algenöl", amount: 1000, unit: "mg" },
          { label: "EPA", amount: 400, unit: "mg" },
          { label: "DHA", amount: 225, unit: "mg" },
        ],
      },
      {
        label: "Rhythmus-Plan — 2 Kapseln",
        ingredients: [
          { label: "EPA", amount: 800, unit: "mg" },
          { label: "DHA", amount: 450, unit: "mg" },
        ],
      },
    ],
    flag: "Der Plan sieht 2 Kapseln/Tag vor — das liegt über der Herstellerempfehlung von 1 Kapsel/Tag.",
  },
];

export function translateSupplement(s: Supplement, lang: Language): Supplement {
  if (lang === "de") return s;
  return {
    ...s,
    name: t(s.name, lang),
    doseLabel: t(s.doseLabel, lang),
    ingredients: s.ingredients.map((i) => ({ ...i, label: t(i.label, lang) })),
    contraindications: s.contraindications?.map((c) => t(c, lang)),
    flag: s.flag ? t(s.flag, lang) : undefined,
    doseGroups: s.doseGroups?.map((g) => ({
      label: t(g.label, lang),
      ingredients: g.ingredients.map((i) => ({ ...i, label: t(i.label, lang) })),
    })),
  };
}
