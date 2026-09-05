/**
 * Wissenschaftliche Belege.
 *
 * Alle Gesundheitsaussagen der App stuetzen sich auf diese Liste. Sie liegt
 * bewusst zentral: die Hilfe-Seite zeigt sie vollstaendig, und jede Seite mit
 * gesundheitsbezogenem Inhalt zeigt darunter genau die Quellen, auf denen ihre
 * eigenen Aussagen beruhen. Apples Richtlinie 1.4.1 verlangt, dass Belege fuer
 * medizinische und gesundheitliche Angaben leicht auffindbar sind — deshalb
 * stehen sie auf der Seite selbst und nicht nur im Impressum.
 *
 * Titel und Zeitschriftennamen bleiben in der Originalsprache, auch in der
 * englischen und spanischen Oberflaeche: eine Quellenangabe uebersetzt man nicht.
 * Uebersetzt wird nur, was drumherum steht (siehe `i18n.ts`).
 *
 * Alle Verweise wurden am 03.09.2026 geprueft.
 */

export type SourceId =
  | "hackney2025"
  | "mcnulty2020"
  | "sims2023"
  | "jaeger2017"
  | "mifflin1990"
  | "clevelandLuteal"
  | "sohda2017"
  | "acogCycle"
  | "odsIron"
  | "odsMagnesium"
  | "odsVitaminD"
  | "odsOmega3";

export interface Source {
  /** Autorinnen, Autoren oder Herausgeber, mit Jahr. */
  authors: string;
  title: string;
  /** Zeitschrift oder herausgebende Einrichtung. */
  publisher: string;
  url: string;
}

export const SOURCES: Record<SourceId, Source> = {
  hackney2025: {
    authors: "Hackney, A. C., Hansen, M. & Melin, A. (2025)",
    title: "Menstrual Cycle Effects on Sports Performance and Adaptations to Training: A Historical Perspective",
    publisher: "Scandinavian Journal of Medicine & Science in Sports 35(8), e70107",
    url: "https://pubmed.ncbi.nlm.nih.gov/40704904/",
  },
  mcnulty2020: {
    authors: "McNulty, K. L. et al. (2020)",
    title:
      "The Effects of Menstrual Cycle Phase on Exercise Performance in Eumenorrheic Women: A Systematic Review and Meta-Analysis",
    publisher: "Sports Medicine 50, 1813–1827",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7497427/",
  },
  sims2023: {
    authors: "Sims, S. T., Kerksick, C. M., Smith-Ryan, A. E. et al. (2023)",
    title: "International Society of Sports Nutrition Position Stand: Nutritional Concerns of the Female Athlete",
    publisher: "Journal of the International Society of Sports Nutrition 20(1)",
    url: "https://pubmed.ncbi.nlm.nih.gov/37221858/",
  },
  jaeger2017: {
    authors: "Jäger, R. et al. (2017)",
    title: "International Society of Sports Nutrition Position Stand: Protein and Exercise",
    publisher: "Journal of the International Society of Sports Nutrition 14, 20",
    url: "https://pubmed.ncbi.nlm.nih.gov/28642676/",
  },
  mifflin1990: {
    authors: "Mifflin, M. D., St Jeor, S. T. et al. (1990)",
    title: "A new predictive equation for resting energy expenditure in healthy individuals",
    publisher: "The American Journal of Clinical Nutrition 51(2), 241–247",
    url: "https://pubmed.ncbi.nlm.nih.gov/2305711/",
  },
  clevelandLuteal: {
    authors: "Cleveland Clinic",
    title: "Luteal Phase of the Menstrual Cycle: Symptoms & Length",
    publisher: "Cleveland Clinic — Health Library",
    url: "https://my.clevelandclinic.org/health/articles/24417-luteal-phase",
  },
  sohda2017: {
    authors: "Sohda, S., Suzuki, K. & Igari, I. (2017)",
    title:
      "Relationship Between the Menstrual Cycle and Timing of Ovulation Revealed by New Protocols: Analysis of Data from a Self-Tracking Health App",
    publisher: "Journal of Medical Internet Research 19(11), e391",
    url: "https://www.jmir.org/2017/11/e391/",
  },
  acogCycle: {
    authors: "American College of Obstetricians and Gynecologists",
    title: "The Menstrual Cycle: Menstruation, Ovulation, and How Pregnancy Occurs",
    publisher: "ACOG",
    url: "https://www.acog.org/womens-health/infographics/the-menstrual-cycle",
  },
  odsIron: {
    authors: "National Institutes of Health, Office of Dietary Supplements",
    title: "Iron — Fact Sheet for Health Professionals",
    publisher: "NIH ODS",
    url: "https://ods.od.nih.gov/factsheets/Iron-HealthProfessional/",
  },
  odsMagnesium: {
    authors: "National Institutes of Health, Office of Dietary Supplements",
    title: "Magnesium — Fact Sheet for Health Professionals",
    publisher: "NIH ODS",
    url: "https://ods.od.nih.gov/factsheets/Magnesium-HealthProfessional/",
  },
  odsVitaminD: {
    authors: "National Institutes of Health, Office of Dietary Supplements",
    title: "Vitamin D — Fact Sheet for Health Professionals",
    publisher: "NIH ODS",
    url: "https://ods.od.nih.gov/factsheets/VitaminD-HealthProfessional/",
  },
  odsOmega3: {
    authors: "National Institutes of Health, Office of Dietary Supplements",
    title: "Omega-3 Fatty Acids — Fact Sheet for Health Professionals",
    publisher: "NIH ODS",
    url: "https://ods.od.nih.gov/factsheets/Omega3FattyAcids-HealthProfessional/",
  },
};

/** Reihenfolge der vollstaendigen Liste auf der Hilfe-Seite. */
export const ALL_SOURCE_IDS: SourceId[] = [
  "hackney2025",
  "mcnulty2020",
  "sims2023",
  "jaeger2017",
  "mifflin1990",
  "sohda2017",
  "acogCycle",
  "clevelandLuteal",
  "odsIron",
  "odsMagnesium",
  "odsVitaminD",
  "odsOmega3",
];

export type SourceTopic = "zyklus" | "ernaehrung" | "supplemente" | "training";

/** Welche Belege unter welcher Seite stehen. */
export const SOURCES_BY_TOPIC: Record<SourceTopic, SourceId[]> = {
  zyklus: ["hackney2025", "acogCycle", "clevelandLuteal", "sohda2017"],
  ernaehrung: ["sims2023", "jaeger2017", "mifflin1990", "hackney2025"],
  supplemente: ["odsIron", "odsMagnesium", "odsVitaminD", "odsOmega3", "sims2023"],
  training: ["mcnulty2020", "hackney2025", "jaeger2017"],
};
