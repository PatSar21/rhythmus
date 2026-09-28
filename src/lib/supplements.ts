import { t } from "./i18n";
import type { CyclePhaseId, Language } from "./types";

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
  /**
   * Herstellerneutrale Bezeichnung: was drin ist, nicht wie das Produkt heisst.
   *
   * Vorher standen hier Produktnamen eines einzelnen Anbieters, jeder mit einem
   * Link dorthin. Damit las sich die Seite wie ein Schaufenster, obwohl keine
   * Verbindung zu dem Anbieter besteht. Wer ein Praeparat sucht, vergleicht
   * jetzt Wirkstoff und Menge — und entscheidet selbst, wo sie es kauft.
   */
  name: string;
  doseLabel: string;
  vegan: boolean;
  ingredients: SupplementIngredient[];
  contraindications?: string[];
  flag?: string;
  /** Nur beim Omega-3-Sonderfall: Herstellerempfehlung vs. die im Blueprint-Protokoll vorgesehene Dosis. */
  doseGroups?: SupplementDoseGroup[];
  // Frueher stand hier `cyclePhases`: welche Praeparate in welcher Phase unter
  // "Heute einnehmen" auftauchen. Fuer eine solche Zeitsteuerung gibt es keine
  // Belege, "Ingwer in der Menstruation" las sich wie ein Mittel gegen
  // Beschwerden, und mit dem Zyklus-Komplex landeten Moenchspfeffer und Eisen
  // in der Automatik. Entfernt am 24.09.2026.
}

/**
 * Zyklusrelevante Erkenntnisse aus dem ursprünglichen Fitnessplan-Projekt (Phasen-Ernährungsfokus,
 * siehe `CYCLE_PHASES` in content.ts): welche Nährstoffe pro Phase im Vordergrund stehen.
 *
 * Reine Information. Frueher stand hier, was "der Zyklus-Komplex abdeckt" — das
 * unterstellte einen Bedarf, den niemand festgestellt hatte.
 */
export interface CyclePhaseSupplementNote {
  phase: CyclePhaseId;
  /** Nährstofffokus dieser Phase (aus dem Fitnessplan-Projekt). */
  focus: string;
  /** Wo der Nährstoff herkommt oder was vor einem Präparat zu klären ist. */
  hint: string;
}

// Seit 1.6.0 deckungsgleich mit `lib/phaseFakten.ts`: Nur Eisen in der
// Menstruation ist als phasenbezogener Bedarf belegt (DGE-Referenzwerte).
// Vorher standen hier "entzündungshemmend", "Antioxidantien" und B6 in der
// Lutealphase – ohne Beleg und mit verdecktem PMS-Bezug.
export const CYCLE_SUPPLEMENT_NOTES: CyclePhaseSupplementNote[] = [
  {
    phase: "menstruation",
    focus: "Eisen",
    hint: "Ob Eisen fehlt, zeigt der Ferritinwert im Blutbild – erst danach lohnt sich die Frage nach einem Präparat.",
  },
  {
    phase: "follikel",
    focus: "Kein besonderer Nährstoffbedarf belegt",
    hint: "Für diese Phase ist kein eigener Bedarf an Nährstoffen oder Präparaten belegt.",
  },
  {
    phase: "ovulation",
    focus: "Kein besonderer Nährstoffbedarf belegt",
    hint: "Für diese Phase ist kein eigener Bedarf an Nährstoffen oder Präparaten belegt.",
  },
  {
    phase: "luteal",
    focus: "Kein besonderer Nährstoffbedarf belegt",
    hint: "Der Ruheumsatz ist leicht höher, etwa 3–5 %. Einen Bedarf an Präparaten ergibt das nicht.",
  },
];

/** Datenstand der Herstellerangaben (nicht unabhängig laboranalysiert). */
export const SUPPLEMENTS_SOURCE_DATE = "2026-07-15";

export const SUPPLEMENTS: Supplement[] = [
  {
    id: "long-vty-all-in-one",
    name: "Basis-Komplex (NR, CAAKG, Coenzym Q10)",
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
    name: "Vitamin K2 (MK7), Tropfen 100 µg",
    doseLabel: "1 Tropfen",
    vegan: true,
    ingredients: [{ label: "Vitamin K2 (MK7)", amount: 100, unit: "µg" }],
    flag: "Zusammen mit dem Basis-Komplex ergibt sich eine K2-Gesamtzufuhr von ca. 125 µg/Tag.",
  },
  {
    id: "lycopin-kapseln",
    name: "Lycopin",
    doseLabel: "1 Kapsel",
    vegan: true,
    ingredients: [
      { label: "Lycopin", amount: 15, unit: "mg" },
      { label: "Açaí-Pulver", amount: 100, unit: "mg" },
    ],
  },
  {
    id: "astaxanthin-bioastin-8mg",
    name: "Astaxanthin 8 mg",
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
    doseLabel: "1 Kapsel",
    vegan: true,
    ingredients: [{ label: "S-Acetyl-Glutathion", amount: 100, unit: "mg" }],
    contraindications: ["Kinder unter 7 Jahren."],
  },
  {
    id: "curcuma-23000-forte",
    name: "Curcuma-Extrakt mit Piperin",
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
    doseLabel: "1 Kapsel",
    vegan: true,
    ingredients: [{ label: "Fermentiertes Ingwerpulver", amount: 300, unit: "mg" }],
    flag: "Fermentiert mit Koji-Pilz (Aspergillus oryzae) – kein Speise-/Vitalpilz, erscheint nicht als Zutat im Endprodukt.",
  },
  {
    id: "allicin-knoblauchextrakt",
    name: "Allicin Knoblauchextrakt",
    doseLabel: "3 Kapseln",
    vegan: true,
    ingredients: [
      { label: "Knoblauchextrakt", amount: 1875, unit: "mg" },
      { label: "Allicin", amount: 75, unit: "mg" },
    ],
    flag: "Kann die Blutgerinnung beeinflussen – Vorsicht bei Blutverdünnern oder vor Eingriffen.",
  },
  {
    id: "omega3-epa-dha-algenoel",
    name: "Omega-3 EPA/DHA Algenöl",
    doseLabel: "1 Kapsel",
    vegan: true,
    ingredients: [],
    doseGroups: [
      {
        label: "Herstellerempfehlung – 1 Kapsel",
        ingredients: [
          { label: "Algenöl", amount: 1000, unit: "mg" },
          { label: "EPA", amount: 400, unit: "mg" },
          { label: "DHA", amount: 225, unit: "mg" },
        ],
      },
      {
        label: "Blueprint-Protokoll – 2 Kapseln",
        ingredients: [
          { label: "EPA", amount: 800, unit: "mg" },
          { label: "DHA", amount: 450, unit: "mg" },
        ],
      },
    ],
    flag: "Rhythmus folgt der Herstellerempfehlung von 1 Kapsel/Tag. Das Blueprint-Protokoll rechnet mit der doppelten Menge – wer das übernehmen möchte, sollte es vorher ärztlich abklären.",
  },
  {
    id: "cycle-complex-botanicals",
    name: "Zyklus-Komplex (Eisen, Magnesium, B6, Zink, Pflanzenextrakte)",
    doseLabel: "1 Kapsel",
    vegan: true,
    ingredients: [
      { label: "Vitamin B6 (als P-5-P)", amount: "enthalten", unit: "" },
      { label: "Eisen (als Eisenbisglycinat)", amount: "enthalten", unit: "" },
      { label: "Magnesium (als Magnesiummalat)", amount: "enthalten", unit: "" },
      { label: "Zink (als Zinkpicolinat)", amount: "enthalten", unit: "" },
      { label: "Safranextrakt", amount: "enthalten", unit: "" },
      { label: "Frauenmantelextrakt", amount: "enthalten", unit: "" },
      { label: "Mönchspfefferextrakt", amount: "enthalten", unit: "" },
    ],
    contraindications: [
      "Schwangerschaft, Stillzeit. Mönchspfeffer kann den Hormonhaushalt beeinflussen – bei hormoneller Verhütung (z. B. der Pille) vorab ärztlich abklären.",
    ],
    flag: "Enthält Eisen, Magnesium, Vitamin B6 und Zink. Wer daneben ein Multivitamin oder Einzelpräparate nimmt, nimmt diese Stoffe doppelt. Das Protokoll nennt keine Mengen – sie stehen auf dem Etikett des jeweiligen Präparats.",
  },
  {
    id: "melatonin-pflanzlich-1mg",
    name: "Melatonin, pflanzlich 1 mg",
    doseLabel: "1 Kapsel",
    vegan: true,
    ingredients: [{ label: "Melatonin (aus Johanniskraut-Extrakt)", amount: 1, unit: "mg" }],
    contraindications: [
      "Schwangerschaft, Stillzeit, Kinder und Jugendliche. Nur zur kurzfristigen Anwendung, abends vor dem Schlafengehen.",
    ],
    flag: "Johanniskraut-Extrakt ist ein starker CYP3A4-Induktor und kann die Wirkung hormoneller Verhütungsmittel (z. B. der Pille), Antidepressiva und Blutverdünnern abschwächen – vor Einnahme unbedingt ärztlich abklären.",
  },
  {
    id: "kollagen-sunglow-pure",
    name: "Kollagenhydrolysat, Pulver",
    doseLabel: "10 g (ca. 1 gehäufter EL)",
    vegan: false,
    ingredients: [{ label: "Kollagenhydrolysat (Typ I & III, 2000 Da)", amount: 10, unit: "g" }],
    contraindications: ["Nicht vegan – aus Weiderind. Bei Fischallergie oder veganer Ernährung nicht geeignet."],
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

export function translateCyclePhaseSupplementNote(note: CyclePhaseSupplementNote, lang: Language): CyclePhaseSupplementNote {
  if (lang === "de") return note;
  return { ...note, focus: t(note.focus, lang), hint: t(note.hint, lang) };
}
