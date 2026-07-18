import type { CyclePhase, DietType, Language, Recipe, Workout } from "./types";
import { translateWorkout } from "./content";
import { formatIngredient, getRecipeTitle, mealLabel } from "./nutrition";
import { t } from "./i18n";

export function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function formatRecipeBlock(recipe: Recipe, diet: DietType, scaleFactor: number, lang: Language): string {
  const lines: string[] = [];
  lines.push(`${mealLabel(recipe.mealType, lang).toUpperCase()}: ${getRecipeTitle(recipe, diet)}`);
  lines.push(t("Zutaten:", lang));
  for (const ing of recipe.ingredients) lines.push(`  - ${formatIngredient(ing, diet, scaleFactor)}`);
  lines.push(t("Zubereitung:", lang));
  recipe.steps.forEach((step, i) => lines.push(`  ${i + 1}. ${step}`));
  return lines.join("\n");
}

function formatWorkoutBlock(workout: Workout, label?: string): string {
  const lines: string[] = [];
  lines.push(label ? `${label} — ${workout.title}` : workout.title);
  for (const ex of workout.exercises) lines.push(`  - ${ex.name}: ${ex.sets} × ${ex.reps}`);
  return lines.join("\n");
}

export function formatPhaseExport(
  phase: CyclePhase,
  recipes: Recipe[],
  shoppingList: string[],
  diet: DietType,
  scaleFactor: number,
  seasonLabel: string,
  lang: Language = "de",
): string {
  const lines: string[] = [];
  lines.push(`Rhythmus — ${phase.label} (${seasonLabel})`);
  lines.push("=".repeat(40));
  lines.push("");
  lines.push(`${t("Trainingsintensität:", lang)} ${phase.intensityNote}`);
  lines.push("");
  lines.push(t("REZEPTE", lang));
  lines.push("-".repeat(40));
  for (const recipe of recipes) {
    lines.push(formatRecipeBlock(recipe, diet, scaleFactor, lang));
    lines.push("");
  }
  lines.push(t("EINKAUFSLISTE", lang));
  lines.push("-".repeat(40));
  for (const item of shoppingList) lines.push(`[ ] ${item}`);
  return lines.join("\n");
}

const WEEKDAY_NAMES_DE = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];

export function formatWorkoutPlanExport(weekPlan: Workout[], lang: Language = "de"): string {
  const lines: string[] = [];
  lines.push(`Rhythmus — ${t("Wochentrainingsplan", lang)}`);
  lines.push("=".repeat(40));
  lines.push("");
  weekPlan.forEach((workout, i) => {
    lines.push(formatWorkoutBlock(translateWorkout(workout, lang), t(WEEKDAY_NAMES_DE[i], lang)));
    lines.push("");
  });
  return lines.join("\n");
}

export interface WeeklyDayExport {
  label: string;
  phaseLabel: string;
  workout: Workout;
  recipes: Recipe[];
}

export function formatWeeklyExport(
  days: WeeklyDayExport[],
  shoppingList: string[],
  diet: DietType,
  lang: Language = "de",
): string {
  const lines: string[] = [];
  lines.push(`Rhythmus — ${t("Deine Woche", lang)}`);
  lines.push("=".repeat(40));
  lines.push("");
  for (const day of days) {
    lines.push(`${day.label} — ${day.phaseLabel}`);
    lines.push(`${t("Training:", lang)} ${day.workout.title}`);
    for (const ex of day.workout.exercises) lines.push(`  - ${ex.name}: ${ex.sets} × ${ex.reps}`);
    for (const recipe of day.recipes) {
      lines.push(`${mealLabel(recipe.mealType, lang)}: ${getRecipeTitle(recipe, diet)}`);
    }
    lines.push("");
  }
  lines.push(t("EINKAUFSLISTE FÜR DIE WOCHE", lang));
  lines.push("-".repeat(40));
  for (const item of shoppingList) lines.push(`[ ] ${item}`);
  return lines.join("\n");
}
