import type { Language } from "./types";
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
  | "sims2023"
  | "jaeger2017"
  | "mifflin1990"
  | "clevelandLuteal"
  | "sohda2017"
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
  | "geller2015"
  | "dsouza2026"
  | "singer2024"
  | "munteanu2026"
  | "mallioubecher2026"
  | "hurtova2026"
  | "britton2026"
  | "schlie2025"
  | "loefberg2024"
  | "cochraneTimed2023"
  | "dgeEisen"
  | "clevelandCycle"
  | "who2020"
  | "acog2020"
  | "hejazi2025"
  | "gonzalezgalvez2024"
  | "woodley2020"
  | "weaver2016"
  | "dgeCalcium"
  | "dgeProtein"
  | "dgeEnergie"
  | "dgeFolat"
  | "dgeJod"
  | "dgeVitaminD"
  // Monats-Experimente (lib/monatsExperiment.ts), seit 22.10.2026
  | "gardiner2023"
  | "chang2025"
  | "bourke2026"
  | "wender2022";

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
    authors: "Cleveland Clinic (überarbeitet 2026)",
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
  singer2024: {
    authors: "Singer, A., Wolf, M., Generoso, L. et al. (2024)",
    title: "Give it a rest: a systematic review with Bayesian meta-analysis on the effect of inter-set rest interval duration on muscle hypertrophy",
    publisher: "Frontiers in Sports and Active Living 6, 1429789",
    url: "https://pubmed.ncbi.nlm.nih.gov/39205815/",
  },
  dsouza2026: {
    authors: "D'Souza, A. C., Van Every, D. W., Bhinder, A. et al. (2026)",
    title: "Menstrual Cycle Phase Does Not Influence Training-Induced Muscle Hypertrophy or Strength: A Randomized Controlled Trial",
    publisher: "Medicine & Science in Sports & Exercise 58(10), 2255–2273",
    url: "https://pubmed.ncbi.nlm.nih.gov/42160459/",
  },
  munteanu2026: {
    authors: "Munteanu, G., Halson, S. L., Huynh, M. et al. (2026)",
    title: "The Effect of Menstrual Cycle Phase, Symptoms, Motivation, and Readiness to Perform on Resistance Training Performance",
    publisher: "Sports Medicine 56(9), 2325–2339",
    url: "https://pubmed.ncbi.nlm.nih.gov/42177355/",
  },
  mallioubecher2026: {
    authors: "Malliou-Becher, M. N., Herrmann, P. M., Freis, A. et al. (2026)",
    title: "Variations in ovulation time and menstrual cycle characteristics: analysis of a prospective long-term cohort study",
    publisher: "Human Reproduction 41(6), 959–968",
    url: "https://pubmed.ncbi.nlm.nih.gov/41968388/",
  },
  hurtova2026: {
    authors: "Hurtová, A., Gimunová, M. & Beníčková, M. (2026)",
    title: "Resting metabolic rate fluctuations across the menstrual cycle: a systematic review",
    publisher: "Frontiers in Physiology 17, 1778735 (korrigiert 17, 1854612)",
    url: "https://pubmed.ncbi.nlm.nih.gov/41971666/",
  },
  britton2026: {
    authors: "Britton, I. I. & Duncan, W. C. (2026)",
    title: "The effects of hormone changes over the menstrual cycle on elite athlete performance: meta-analysis and suggested standardised protocol",
    publisher: "Reproduction and Fertility 7(3), RAF250131",
    url: "https://pubmed.ncbi.nlm.nih.gov/42455790/",
  },
  schlie2025: {
    authors: "Schlie, J., Krassowski, V. & Schmidt, A. (2025)",
    title: "Effects of menstrual cycle phases on athletic performance and related physiological outcomes: a systematic review of studies using high methodological standards",
    publisher: "Journal of Applied Physiology 139(3), 650–667",
    url: "https://pubmed.ncbi.nlm.nih.gov/40695607/",
  },
  loefberg2024: {
    authors: "Löfberg, I. E., Karppinen, J. E., Laatikainen-Raussi, V. et al. (2024)",
    title: "Resting Energy Expenditure, Metabolic and Sex Hormones in Two Phases of the Menstrual and Hormonal Contraceptive Cycles",
    publisher: "Medicine & Science in Sports & Exercise 56(12), 2285–2295",
    url: "https://pubmed.ncbi.nlm.nih.gov/39086066/",
  },
  cochraneTimed2023: {
    authors: "Gibbons, T., Reavey, J., Georgiou, E. X. & Becker, C. M. (2023)",
    title: "Timed intercourse for couples trying to conceive",
    publisher: "Cochrane Database of Systematic Reviews 9, CD011345",
    url: "https://pubmed.ncbi.nlm.nih.gov/37709293/",
  },
  dgeEisen: {
    authors: "Deutsche Gesellschaft für Ernährung (Ableitung 2023)",
    title: "Referenzwerte für die Nährstoffzufuhr: Eisen",
    publisher: "DGE",
    url: "https://www.dge.de/wissenschaft/referenzwerte/eisen/",
  },
  clevelandCycle: {
    authors: "Cleveland Clinic (überarbeitet 2026)",
    title: "Menstrual Cycle (Normal Menstruation): Overview & Phases",
    publisher: "Cleveland Clinic",
    url: "https://my.clevelandclinic.org/health/articles/10132-menstrual-cycle",
  },
  who2020: {
    authors: "Bull, F. C., Al-Ansari, S. S., Biddle, S. et al. (2020)",
    title: "World Health Organization 2020 guidelines on physical activity and sedentary behaviour",
    publisher: "British Journal of Sports Medicine 54(24), 1451–1462",
    url: "https://pubmed.ncbi.nlm.nih.gov/33239350/",
  },
  acog2020: {
    authors: "American College of Obstetricians and Gynecologists (2020)",
    title: "Physical Activity and Exercise During Pregnancy and the Postpartum Period: ACOG Committee Opinion, Number 804",
    publisher: "Obstetrics & Gynecology 135(4), e178–e188",
    url: "https://pubmed.ncbi.nlm.nih.gov/32217980/",
  },
  hejazi2025: {
    authors: "Hejazi, K., Rahimi, G. R. M. & Hofmeister, M. (2025)",
    title: "Impact of exercise modalities on bone health: a meta-analysis of aerobic, resistance, and combined training on bone mineral density in postmenopausal women",
    publisher: "Archives of Osteoporosis 20(1), 105",
    url: "https://pubmed.ncbi.nlm.nih.gov/40715912/",
  },
  gonzalezgalvez2024: {
    authors: "González-Gálvez, N., Moreno-Torres, J. M. & Vaquero-Cristóbal, R. (2024)",
    title: "Resistance training effects on healthy postmenopausal women: a systematic review with meta-analysis",
    publisher: "Climacteric 27(3), 296–304",
    url: "https://pubmed.ncbi.nlm.nih.gov/38353251/",
  },
  woodley2020: {
    authors: "Woodley, S. J., Lawrenson, P., Boyle, R. et al. (2020)",
    title: "Pelvic floor muscle training for preventing and treating urinary and faecal incontinence in antenatal and postnatal women",
    publisher: "Cochrane Database of Systematic Reviews 5, CD007471",
    url: "https://pubmed.ncbi.nlm.nih.gov/32378735/",
  },
  weaver2016: {
    authors: "Weaver, C. M., Gordon, C. M., Janz, K. F. et al. (2016)",
    title: "The National Osteoporosis Foundation's position statement on peak bone mass development and lifestyle factors",
    publisher: "Osteoporosis International 27(4), 1281–1386",
    url: "https://pubmed.ncbi.nlm.nih.gov/26856587/",
  },
  dgeCalcium: {
    authors: "Deutsche Gesellschaft für Ernährung (Ableitung 2013)",
    title: "Referenzwerte für die Nährstoffzufuhr: Calcium",
    publisher: "DGE",
    url: "https://www.dge.de/wissenschaft/referenzwerte/calcium/",
  },
  dgeProtein: {
    authors: "Deutsche Gesellschaft für Ernährung (Ableitung 2017)",
    title: "Referenzwerte für die Nährstoffzufuhr: Protein",
    publisher: "DGE",
    url: "https://www.dge.de/wissenschaft/referenzwerte/protein/",
  },
  dgeEnergie: {
    authors: "Deutsche Gesellschaft für Ernährung (Ableitung 2015)",
    title: "Referenzwerte für die Nährstoffzufuhr: Energie",
    publisher: "DGE",
    url: "https://www.dge.de/wissenschaft/referenzwerte/energie/",
  },
  dgeFolat: {
    authors: "Deutsche Gesellschaft für Ernährung (Ableitung 2015)",
    title: "Referenzwerte für die Nährstoffzufuhr: Folat",
    publisher: "DGE",
    url: "https://www.dge.de/wissenschaft/referenzwerte/folat/",
  },
  dgeJod: {
    authors: "Deutsche Gesellschaft für Ernährung (Ableitung 2025)",
    title: "Referenzwerte für die Nährstoffzufuhr: Jod",
    publisher: "DGE",
    url: "https://www.dge.de/wissenschaft/referenzwerte/jod/",
  },
  dgeVitaminD: {
    authors: "Deutsche Gesellschaft für Ernährung (Ableitung 2012)",
    title: "Referenzwerte für die Nährstoffzufuhr: Vitamin D",
    publisher: "DGE",
    url: "https://www.dge.de/wissenschaft/referenzwerte/vitamin-d/",
  },
  gardiner2023: {
    authors: "Gardiner, C., Weakley, J., Burke, L. M. et al. (2023)",
    title: "The effect of caffeine on subsequent sleep: A systematic review and meta-analysis",
    publisher: "Sleep Medicine Reviews 69, 101764",
    url: "https://pubmed.ncbi.nlm.nih.gov/36870101/",
  },
  chang2025: {
    authors: "Chang, Y. H., Cheng, Y. C. & Cheng, W. J. (2025)",
    title: "Age- and dose-specific effects of caffeine on sleep: A meta-analysis of controlled crossover trials",
    publisher: "Sleep Medicine 136, 106874",
    url: "https://pubmed.ncbi.nlm.nih.gov/41124973/",
  },
  bourke2026: {
    authors: "Bourke, M., Maddren, C. I., Sippel, F. et al. (2026)",
    title: "Within-Person Association Between Daily Screen Use and Sleep in Youth: A Systematic Review and Meta-Analysis",
    publisher: "JAMA Pediatrics 180(5), 500–509",
    url: "https://pubmed.ncbi.nlm.nih.gov/41770550/",
  },
  wender2022: {
    authors: "Wender, C. L. A., Manninen, M. & O'Connor, P. J. (2022)",
    title: "The Effect of Chronic Exercise on Energy and Fatigue States: A Systematic Review and Meta-Analysis of Randomized Trials",
    publisher: "Frontiers in Psychology 13, 907637",
    url: "https://pubmed.ncbi.nlm.nih.gov/35726269/",
  },
};

/** Reihenfolge der vollstaendigen Liste auf der Hilfe-Seite. */
export const ALL_SOURCE_IDS: SourceId[] = [
  "dsouza2026",
  "singer2024",
  "munteanu2026",
  "britton2026",
  "schlie2025",
  "hackney2025",
  "mallioubecher2026",
  "cochraneTimed2023",
  "hurtova2026",
  "loefberg2024",
  "clevelandCycle",
  "dgeEisen",
  "who2020",
  "acog2020",
  "hejazi2025",
  "gonzalezgalvez2024",
  "woodley2020",
  "weaver2016",
  "dgeCalcium",
  "dgeProtein",
  "dgeEnergie",
  "dgeFolat",
  "dgeJod",
  "dgeVitaminD",
  "sims2023",
  "jaeger2017",
  "mifflin1990",
  "sohda2017",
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
  "gardiner2023",
  "chang2025",
  "bourke2026",
  "wender2022",
];

export type SourceTopic = "zyklus" | "ernaehrung" | "supplemente" | "training";

/** Welche Belege unter welcher Seite stehen. */
export const SOURCES_BY_TOPIC: Record<SourceTopic, SourceId[]> = {
  zyklus: [
    "clevelandCycle",
    "clevelandLuteal",
    "mallioubecher2026",
    "cochraneTimed2023",
    "dsouza2026",
    "munteanu2026",
    "schlie2025",
    "britton2026",
    "hackney2025",
    "hurtova2026",
    "loefberg2024",
    "dgeEisen",
    "pasricha2021",
    "sims2023",
  ],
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
    "dgeProtein",
    "dgeCalcium",
    "dgeEnergie",
    "dgeFolat",
    "dgeJod",
    "dgeVitaminD",
    "weaver2016",
    "dgeEisen",
    "hurtova2026",
    "loefberg2024",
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
  training: [
    "dsouza2026",
    "munteanu2026",
    "singer2024",
    "schlie2025",
    "hackney2025",
    "who2020",
    "acog2020",
    "hejazi2025",
    "gonzalezgalvez2024",
    "woodley2020",
    "weaver2016",
    "sims2023",
  ],
};

/**
 * Autoren- und Herausgeberzeile in der Sprache der Oberfläche.
 *
 * Titel und Zeitschrift bleiben in der Originalsprache (siehe oben). Unsere
 * eigenen Zusätze aber – "(überarbeitet 2026)", "(Ableitung 2023)",
 * "(korrigiert …)" – und der Name der DGE werden übersetzt; vorher standen sie
 * auch in der englischen und spanischen App auf Deutsch.
 */
export function quelleZeilen(id: SourceId, lang: Language): { authors: string; publisher: string } {
  const s = SOURCES[id];
  if (lang === "de") return { authors: s.authors, publisher: s.publisher };
  const en = lang === "en";
  const authors = s.authors
    .replace(/\(überarbeitet (\d{4})\)/, en ? "(revised $1)" : "(revisado en $1)")
    .replace(/\(Ableitung (\d{4})\)/, en ? "(reference values, $1)" : "(valores de referencia, $1)")
    .replace(
      /^Deutsche Gesellschaft für Ernährung/,
      en ? "Deutsche Gesellschaft für Ernährung (German Nutrition Society)" : "Deutsche Gesellschaft für Ernährung (Sociedad Alemana de Nutrición)",
    );
  const publisher = s.publisher.replace(/\(korrigiert /, en ? "(corrected " : "(corregido ");
  return { authors, publisher };
}
