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
 * Alle Verweise wurden am 03.09.2026 angelegt und am 19.09.2026 erneut abgerufen.
 * my.clevelandclinic.org und ods.od.nih.gov beantworten automatisierte Abrufe mit 403;
 * die Adressen selbst sind unveraendert.
 *
 * Fuer die Ernaehrung wurde am 19.09.2026 bewusst nach Arbeiten mit hohem Impact Factor
 * gesucht (Lancet, Nutrition Reviews) statt nach der naechstbesten Uebersichtsarbeit.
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
  | "odsOmega3"
  | "reynolds2019"
  | "pasricha2021"
  | "robinson2025"
  | "mohammadi2022"
  | "willett2019"
  | "dge2024"
  | "pengelly2025"
  | "tucker2025"
  | "dgeNem2025"
  | "uspstf2022"
  | "geller2015";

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
  reynolds2019: {
    authors: "Reynolds, A., Mann, J., Cummings, J. et al. (2019)",
    title: "Carbohydrate quality and human health: a series of systematic reviews and meta-analyses",
    publisher: "The Lancet 393(10170), 434–445",
    url: "https://pubmed.ncbi.nlm.nih.gov/30638909/",
  },
  pasricha2021: {
    authors: "Pasricha, S.-R., Tye-Din, J., Muckenthaler, M. U. & Swinkels, D. W. (2021)",
    title: "Iron deficiency",
    publisher: "The Lancet 397(10270), 233–248",
    url: "https://pubmed.ncbi.nlm.nih.gov/33285139/",
  },
  // Am 22.09.2026 ergaenzt: die einzige systematische Uebersicht, die
  // ausschliesslich Sportlerinnen betrachtet. Liefert die Schwelle
  // Ferritin < 40 µg/l und die Groessenordnung des Leistungsverlusts.
  pengelly2025: {
    authors: "Pengelly, M., Pumpa, K., Pyne, D. B. & Etxebarria, N. (2025)",
    title:
      "Iron deficiency, supplementation, and sports performance in female athletes: " +
      "A systematic review",
    publisher: "Journal of Sport and Health Science 14, 101009",
    url: "https://pubmed.ncbi.nlm.nih.gov/39536912/",
  },
  // Am 22.09.2026 ergaenzt: Meta-Analyse zur Energieaufnahme ueber den Zyklus.
  // Ersetzt die bisherige Aussage, es gebe keine belastbare Zahl.
  tucker2025: {
    authors: "Tucker, J. A. L., McCarthy, S. F., Bornath, D. P. D. et al. (2025)",
    title:
      "The Effect of the Menstrual Cycle on Energy Intake: A Systematic Review and Meta-analysis",
    publisher: "Nutrition Reviews 83(3), e866–e876",
    url: "https://pubmed.ncbi.nlm.nih.gov/39008822/",
  },
  robinson2025: {
    authors: "Robinson, J., Ferreira, A., Iacovou, M. & Kellow, N. J. (2025)",
    title:
      "Effect of nutritional interventions on the psychological symptoms of premenstrual syndrome in women of reproductive age: a systematic review of randomized controlled trials",
    publisher: "Nutrition Reviews 83(2), 280–306",
    url: "https://pubmed.ncbi.nlm.nih.gov/38684926/",
  },
  mohammadi2022: {
    authors: "Mohammadi, M. M., Mirjalili, R. & Faraji, A. (2022)",
    title:
      "The impact of omega-3 polyunsaturated fatty acids on primary dysmenorrhea: a systematic review and meta-analysis of randomized controlled trials",
    publisher: "European Journal of Clinical Pharmacology 78(5), 721–731",
    url: "https://pubmed.ncbi.nlm.nih.gov/35059756/",
  },
  willett2019: {
    authors: "Willett, W., Rockström, J., Loken, B. et al. (2019)",
    title: "Food in the Anthropocene: the EAT-Lancet Commission on healthy diets from sustainable food systems",
    publisher: "The Lancet 393(10170), 447–492",
    url: "https://pubmed.ncbi.nlm.nih.gov/30660336/",
  },
  dgeNem2025: {
    authors: "Deutsche Gesellschaft für Ernährung",
    title: "FAQ Nahrungsergänzungsmittel",
    publisher: "DGE",
    url: "https://www.dge.de/gesunde-ernaehrung/faq/nahrungsergaenzungsmittel/",
  },
  uspstf2022: {
    authors: "US Preventive Services Task Force; Mangione, C. M., Barry, M. J., Nicholson, W. K. et al. (2022)",
    title:
      "Vitamin, Mineral, and Multivitamin Supplementation to Prevent Cardiovascular Disease and Cancer: US Preventive Services Task Force Recommendation Statement",
    publisher: "JAMA 327(23), 2326–2333",
    url: "https://pubmed.ncbi.nlm.nih.gov/35727271/",
  },
  geller2015: {
    authors: "Geller, A. I., Shehab, N., Weidle, N. J. et al. (2015)",
    title: "Emergency Department Visits for Adverse Events Related to Dietary Supplements",
    publisher: "New England Journal of Medicine 373(16), 1531–1540",
    url: "https://pubmed.ncbi.nlm.nih.gov/26465986/",
  },
  dge2024: {
    authors: "Deutsche Gesellschaft für Ernährung (2024)",
    title: "Gut essen und trinken – die DGE-Empfehlungen",
    publisher: "DGE",
    url: "https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/",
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
  "dge2024",
  "dgeNem2025",
  "uspstf2022",
  "geller2015",
  "reynolds2019",
  "pasricha2021",
  "pengelly2025",
  "tucker2025",
  "robinson2025",
  "mohammadi2022",
  "willett2019",
];

export type SourceTopic = "zyklus" | "ernaehrung" | "supplemente" | "training";

/** Welche Belege unter welcher Seite stehen. */
export const SOURCES_BY_TOPIC: Record<SourceTopic, SourceId[]> = {
  zyklus: ["hackney2025", "acogCycle", "clevelandLuteal", "sohda2017"],
  ernaehrung: [
    "dge2024",
    "reynolds2019",
    "pasricha2021",
    "pengelly2025",
    "tucker2025",
    "robinson2025",
    "mohammadi2022",
    "willett2019",
    "sims2023",
    "jaeger2017",
    "mifflin1990",
    "hackney2025",
  ],
  supplemente: [
    "odsIron",
    "odsMagnesium",
    "odsVitaminD",
    "odsOmega3",
    "pasricha2021",
    "pengelly2025",
    "robinson2025",
    "sims2023",
  ],
  training: ["mcnulty2020", "hackney2025", "jaeger2017"],
};
