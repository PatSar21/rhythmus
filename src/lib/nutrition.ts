import type { DietType, Ingredient, Language, LifeStage, MealType, Recipe, TrainingIntensity, UserProfile } from "./types";
import { t } from "./i18n";

const MEAL_LABELS_DE: Record<MealType, string> = {
  fruehstueck: "Frühstück",
  mittag: "Mittag",
  abendessen: "Abendessen",
};

/** @deprecated use mealLabel(type, lang) so the label respects the user's language. */
export const MEAL_LABELS = MEAL_LABELS_DE;

export function mealLabel(type: MealType, lang: Language): string {
  return t(MEAL_LABELS_DE[type], lang);
}

const DIET_LABELS_DE: Record<DietType, string> = {
  omnivor: "Alles",
  vegetarisch: "Vegetarisch",
  vegan: "Vegan",
};

export function dietLabel(diet: DietType, lang: Language): string {
  return t(DIET_LABELS_DE[diet], lang);
}

export interface NutritionTargets {
  bmi: number;
  bmiCategory: string;
  calorieTarget: number;
  proteinTargetG: number;
  /** Faktor, mit dem Rezeptmengen skaliert werden (Referenz: ~2000 kcal/Tag). */
  scaleFactor: number;
  /** Aktivitätsfaktor, der aus Trainingstagen/-intensität berechnet wurde. */
  activityFactor: number;
}

const INTENSITY_MULTIPLIER: Record<TrainingIntensity, number> = {
  leicht: 0.95,
  moderat: 1.0,
  intensiv: 1.08,
};

/**
 * Aktivitätsfaktor für die TDEE-Berechnung, aus echten Trainingsangaben statt einer
 * für alle gleichen Annahme. 0 Tage/Woche ≈ sitzend (1,2), 7 Tage sehr intensiv ≈ 1,9 —
 * deckt damit den üblichen Bereich von Aktivitätsfaktoren ab (Mifflin-St-Jeor-Skala).
 */
export function getActivityFactor(trainingDaysPerWeek: number, intensity: TrainingIntensity): number {
  const base = 1.2 + (Math.min(7, Math.max(0, trainingDaysPerWeek)) / 7) * 0.55;
  const factor = base * INTENSITY_MULTIPLIER[intensity];
  return Math.round(Math.min(1.9, Math.max(1.2, factor)) * 100) / 100;
}

export function getBmi(weightKg: number, heightCm: number): number {
  const heightM = heightCm / 100;
  return weightKg / (heightM * heightM);
}

export function getBmiCategory(bmi: number, lang: Language): string {
  if (bmi < 18.5) return t("Untergewicht", lang);
  if (bmi < 25) return t("Normalgewicht", lang);
  if (bmi < 30) return t("Übergewicht", lang);
  return t("Adipositas", lang);
}

/**
 * Proteinziel nach DGE (Referenzwerte Protein, Ableitung 2017): 0,8 g pro kg,
 * ab 65 Jahren 1,0 g. Bei einem BMI über 25 rechnet die DGE mit dem
 * Normalgewicht (Fußnote a) – hier das Gewicht bei BMI 25.
 *
 * Bis 1.5.x stand hier der Wert der Lebensphase (1,7–2,0 g/kg). Das ist die
 * Spanne der Sportfachgesellschaft ISSN für Kraftsportlerinnen; laut DGE
 * braucht Breitensport keine erhöhte Zufuhr. Die ISSN-Spanne steht jetzt als
 * Hinweis unter dem Ziel (`PROTEIN_HINWEIS`), statt als Zahl für alle.
 */
export function proteinZielG(weightKg: number, heightCm: number, age: number): number {
  const proKg = age >= 65 ? 1.0 : 0.8;
  const hoeheM = heightCm / 100;
  const bezugsgewicht = getBmi(weightKg, heightCm) > 25 ? 25 * hoeheM * hoeheM : weightKg;
  return proKg * bezugsgewicht;
}

// Der zweite Parameter ist seit 1.6.0 ungenutzt (Protein hing an der Lebensphase)
// und bleibt, damit die Aufrufer unveraendert bleiben.
export function getNutritionTargets(profile: UserProfile, _lifeStage?: LifeStage): NutritionTargets {
  const { weightKg, heightCm, age, targetWeightKg, language, trainingDaysPerWeek, trainingIntensity } = profile;
  const bmi = getBmi(weightKg, heightCm);
  const activityFactor = getActivityFactor(trainingDaysPerWeek, trainingIntensity);

  const bmr = 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
  const tdee = bmr * activityFactor;

  const diff = targetWeightKg - weightKg;
  let calorieTarget: number;
  if (diff <= -1) {
    calorieTarget = tdee - 350;
  } else if (diff >= 1) {
    calorieTarget = tdee + 250;
  } else {
    calorieTarget = tdee;
  }

  const proteinTargetG = proteinZielG(weightKg, heightCm, age);

  const scaleFactor = Math.min(1.4, Math.max(0.7, calorieTarget / 2000));

  return {
    bmi,
    bmiCategory: getBmiCategory(bmi, language),
    calorieTarget: Math.round(calorieTarget / 10) * 10,
    proteinTargetG: Math.round(proteinTargetG),
    scaleFactor,
    activityFactor,
  };
}

export function adaptIngredientName(ingredient: Ingredient, diet: DietType): string {
  if (diet === "vegan" && ingredient.veganName) return ingredient.veganName;
  if (diet === "vegetarisch" && ingredient.vegetarianName) return ingredient.vegetarianName;
  return ingredient.name;
}

/** Grobe Kalorienschätzung für eine Mahlzeit, basierend auf ihrem Anteil am Tagesziel. */
export function getMealCalories(calorieTarget: number, recipe: Recipe): number {
  return Math.round((calorieTarget * recipe.calorieShare) / 10) * 10;
}

export function getRecipeTitle(recipe: Recipe, diet: DietType): string {
  if (diet === "vegan" && recipe.veganTitle) return recipe.veganTitle;
  if (diet === "vegetarisch" && recipe.vegetarianTitle) return recipe.vegetarianTitle;
  if (diet === "vegan" && recipe.vegetarianTitle) return recipe.vegetarianTitle;
  return recipe.title;
}

export function formatIngredient(ingredient: Ingredient, diet: DietType, scaleFactor: number): string {
  const name = adaptIngredientName(ingredient, diet);
  const useVeganAmount = diet === "vegan" && ingredient.veganAmount !== undefined;
  const amount = useVeganAmount ? ingredient.veganAmount! : ingredient.amount;
  const unit = useVeganAmount ? (ingredient.veganUnit ?? ingredient.unit) : ingredient.unit;

  if (amount === 0) return name;
  const scaled = amount * scaleFactor;
  const rounded = scaled >= 10 ? Math.round(scaled / 5) * 5 : Math.round(scaled * 2) / 2;
  return `${name} (${rounded} ${unit})`;
}

const TEXT_SUBSTITUTIONS: { pattern: RegExp; vegetarian: string; vegan: string }[] = [
  { pattern: /Rotes Fleisch, Linsen, Kichererbsen/i, vegetarian: "Linsen, Kichererbsen, Tofu", vegan: "Linsen, Kichererbsen, Tofu" },
  { pattern: /Hähnchen, Fisch, Tofu/i, vegetarian: "Tofu, Eier, Hülsenfrüchte", vegan: "Tofu, Hülsenfrüchte, Seitan" },
  { pattern: /Kimchi, Joghurt, Sauerkraut/i, vegetarian: "Kimchi, Joghurt, Sauerkraut", vegan: "Kimchi, Pflanzenjoghurt, Sauerkraut" },
];

/** Passt allgemeine Lebensmittel-/Meiden-Texte an die Ernährungsform an (einfache Textersetzung bekannter tierischer Zutaten). */
export function adaptText(text: string, diet: DietType): string {
  if (diet === "omnivor") return text;
  let result = text;
  for (const sub of TEXT_SUBSTITUTIONS) {
    result = result.replace(sub.pattern, diet === "vegan" ? sub.vegan : sub.vegetarian);
  }
  return result;
}
