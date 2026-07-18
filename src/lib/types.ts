export type LifeStageId = "aufbau" | "familie" | "perimenopause" | "menopause";

export type CyclePhaseId = "menstruation" | "follikel" | "ovulation" | "luteal";

export type DietType = "omnivor" | "vegetarisch" | "vegan";

export type Language = "de" | "en";

export type TrainingIntensity = "leicht" | "moderat" | "intensiv";

export interface LifeStage {
  id: LifeStageId;
  label: string;
  ageRange: string;
  tagline: string;
  sport: string[];
  ernaehrung: string[];
  supplements: string[];
  /** Mittelwert aus der empfohlenen Proteinspanne dieser Phase, in g pro kg Körpergewicht. */
  proteinPerKg: number;
}

export interface Exercise {
  name: string;
  sets: number;
  reps: string;
}

export interface Workout {
  title: string;
  exercises: Exercise[];
}

export interface Ingredient {
  name: string;
  /** Basismenge für eine Referenzperson (~70 kg, ~2000 kcal/Tag). 0 = wird nicht skaliert (z. B. "nach Geschmack"). */
  amount: number;
  unit: string;
  vegetarianName?: string;
  veganName?: string;
  /** Nur nötig, wenn sich mit der veganen Zutat auch Menge/Einheit ändert (z. B. Eier → Seidentofu in Gramm). */
  veganAmount?: number;
  veganUnit?: string;
}

export type MealType = "fruehstueck" | "mittag" | "abendessen";

/** Sommerhalbjahr (Apr–Sep) vs. Winterhalbjahr (Okt–Mär) — bestimmt, welcher Rezeptsatz gilt. */
export type Season = "sommer" | "winter";

export interface Recipe {
  title: string;
  mealType: MealType;
  /** Anteil am Tageskalorienziel, mit dem diese Mahlzeit skaliert wird (z. B. 0.3 = 30 %). */
  calorieShare: number;
  vegetarianTitle?: string;
  veganTitle?: string;
  ingredients: Ingredient[];
  steps: string[];
}

export interface CyclePhase {
  id: CyclePhaseId;
  label: string;
  color: string;
  colorSoft: string;
  trainingFokus: string;
  ernaehrungFokus: string;
  intensityNote: string;
  lebensmittel: string[];
  meiden: string[];
  recipesBySeason: Record<Season, Recipe[]>;
}

export interface UserProfile {
  name: string;
  lifeStage: LifeStageId;
  lastPeriodStart: string; // ISO date
  cycleLength: number;
  dietType: DietType;
  weightKg: number;
  heightCm: number;
  age: number;
  targetWeightKg: number;
  language: Language;
  /** Echte Trainingstage pro Woche — treibt die automatische Kalorienbedarfsberechnung. */
  trainingDaysPerWeek: number;
  trainingIntensity: TrainingIntensity;
  /** Eigene Sportart (z. B. "Laufen"), ersetzt an Trainingstagen den generischen Kraft-/Cardio-Plan. Leer = Standardplan. */
  customSport: string;
  /** Erinnerungen, die die Nutzerin selbst per Button aktiviert — erscheinen als Hinweis auf der Startseite. */
  remindEnergyCheckin: boolean;
  remindTrainingDay: boolean;
  remindSupplements: boolean;
  onboardingComplete: boolean;
}

export interface EnergyCheckIn {
  date: string; // ISO date, one per day
  level: "niedrig" | "ok" | "gut";
}

/** Selbst angelegtes Wunschgericht der Nutzerin — unabhängig vom automatischen Phasen-/Saison-Rezeptpool. */
export interface CustomRecipe {
  id: string;
  mealType: MealType;
  title: string;
  /** Freitext, eine Zutat pro Zeile. */
  ingredients: string;
  /** Freitext, ein Zubereitungsschritt pro Zeile. */
  steps: string;
}

/** Frei von der Nutzerin ergänzter Posten auf der Einkaufsliste (z. B. Dinge, die keine Rezeptzutat sind). */
export interface CustomShoppingItem {
  id: string;
  text: string;
}

/** Ein geloggter Periodenzeitraum. `endDate` ist null, solange die Periode noch läuft. */
export interface PeriodLog {
  id: string;
  startDate: string; // ISO date
  endDate: string | null; // ISO date
}

export interface TrainingSet {
  /** kg, 0 = ohne Zusatzgewicht. */
  weight: number;
  reps: number;
}

/** Tatsächlich absolvierte Sätze einer Übung an einem Tag — unabhängig vom vorgeschlagenen Trainingsplan. */
export interface TrainingLogEntry {
  date: string; // ISO date
  exerciseName: string;
  sets: TrainingSet[];
}
