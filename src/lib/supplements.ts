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
  /** Zyklusphasen, zu deren Ernährungsfokus (aus dem Fitnessplan-Projekt) dieses Supplement inhaltlich passt. */
  cyclePhases?: CyclePhaseId[];
}

/**
 * Zyklusrelevante Erkenntnisse aus dem ursprünglichen Fitnessplan-Projekt (Phasen-Ernährungsfokus,
 * siehe `CYCLE_PHASES` in content.ts): welche Nährstoffe pro Phase im Vordergrund stehen und ob sie
 * in der Liste oben abgedeckt sind, oder als Lücke separat betrachtet werden sollten.
 */
export interface CyclePhaseSupplementNote {
  phase: CyclePhaseId;
  /** Nährstofffokus dieser Phase (aus dem Fitnessplan-Projekt). */
  focus: string;
  /** In der Liste nicht enthaltene, aber für diese Phase relevante Nährstoffe. */
  gaps: string;
}

export const CYCLE_SUPPLEMENT_NOTES: CyclePhaseSupplementNote[] = [
  {
    phase: "menstruation",
    focus: "Eisen, Magnesium, entzündungshemmend",
    gaps: "Eisen und Magnesium deckt der Zyklus-Komplex ab – ein separates Eisenpräparat lohnt sich trotzdem erst nach einem Blutbild mit Ferritinwert.",
  },
  {
    phase: "follikel",
    focus: "Protein hoch, komplexe Kohlenhydrate, Fermentiertes für die Darmflora",
    gaps: "Kein spezifisches Supplement nötig – der Fokus liegt hier auf Ernährung, nicht auf Nahrungsergänzung.",
  },
  {
    phase: "ovulation",
    focus: "Antioxidantien, Zink",
    gaps: "Zink steckt im Zyklus-Komplex (Fokus Menstruation und Lutealphase) – etwas eigens für den Eisprung steht nicht auf der Liste.",
  },
  {
    phase: "luteal",
    focus: "Kalzium, Vitamin B6 (trägt zur Regulierung der Hormontätigkeit bei), Magnesium",
    gaps: "Vitamin B6 und Magnesium deckt der Zyklus-Komplex ab. Kalzium bleibt eine Lücke.",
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
    cyclePhases: ["menstruation"],
  },
  {
    id: "vitamin-k2-tropfen-100mcg",
    name: "Vitamin K2 (MK7), Tropfen 100 µg",
    doseLabel: "1 Tropfen",
    vegan: true,
    ingredients: [{ label: "Vitamin K2 (MK7)", amount: 100, unit: "µg" }],
    flag: "In Kombination mit Long-Vty-Komplex ergibt sich eine K2-Gesamtzufuhr von ca. 125 µg/Tag.",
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
    cyclePhases: ["ovulation"],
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
    cyclePhases: ["ovulation"],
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
    cyclePhases: ["ovulation"],
  },
  {
    id: "glutathion-s-acetyl-100mg",
    name: "Glutathion (S-Acetyl) 100 mg",
    doseLabel: "1 Kapsel",
    vegan: true,
    ingredients: [{ label: "S-Acetyl-Glutathion", amount: 100, unit: "mg" }],
    contraindications: ["Kinder unter 7 Jahren."],
    cyclePhases: ["ovulation"],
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
    cyclePhases: ["menstruation"],
  },
  {
    id: "ingwer-fermentiert",
    name: "Ingwer-Extrakt, fermentiert",
    doseLabel: "1 Kapsel",
    vegan: true,
    ingredients: [{ label: "Fermentiertes Ingwerpulver", amount: 300, unit: "mg" }],
    flag: "Fermentiert mit Koji-Pilz (Aspergillus oryzae) – kein Speise-/Vitalpilz, erscheint nicht als Zutat im Endprodukt.",
    cyclePhases: ["menstruation"],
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
    cyclePhases: ["luteal"],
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
    flag: "Deckt Eisen, Magnesium, Vitamin B6 und Zink in einem Produkt ab – separate Einzelpräparate dafür sind bei Einnahme meist nicht zusätzlich nötig. Genaue mg-Angaben stehen auf dem Etikett des jeweiligen Praeparats.",
    cyclePhases: ["menstruation", "luteal"],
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
  return { ...note, focus: t(note.focus, lang), gaps: t(note.gaps, lang) };
}
