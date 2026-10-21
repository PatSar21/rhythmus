import { rezeptHinweis } from "./phaseFakten";
import { Capacitor } from "@capacitor/core";
import { Directory, Encoding, Filesystem } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import type { CyclePhase, DietType, Language, Recipe, Workout } from "./types";
import { translateWorkout } from "./content";
import { formatIngredient, getRecipeTitle, mealLabel } from "./nutrition";
import { t } from "./i18n";

/**
 * Das `download`-Attribut auf Blob-Links wird von iOS Safari unzuverlässig unterstützt
 * (öffnet den Text oft nur im Tab statt ihn zu speichern). Wo verfügbar, nutzen wir
 * stattdessen das native Teilen-Menü (Web Share API), das dort zuverlässig funktioniert.
 */
export async function downloadTextFile(filename: string, content: string) {
  // In der nativen App (App Store / Play Store) gibt es keinen Browser-Download:
  // Dort wird die Datei ins App-Verzeichnis geschrieben und übers System-Teilen
  // weitergereicht, sonst ginge z. B. die Datensicherung ins Leere.
  if (Capacitor.isNativePlatform()) {
    try {
      const { uri } = await Filesystem.writeFile({
        path: filename,
        data: content,
        directory: Directory.Cache,
        encoding: Encoding.UTF8,
      });
      await Share.share({ title: filename, url: uri });
      return;
    } catch {
      // Teilen abgebrochen oder nicht möglich — unten weiter mit dem Web-Weg.
    }
  }

  const nav = navigator as Navigator & {
    canShare?: (data: { files: File[] }) => boolean;
    share?: (data: { files: File[]; title?: string }) => Promise<void>;
  };

  if (nav.share && nav.canShare) {
    try {
      const file = new File([content], filename, { type: "text/plain;charset=utf-8" });
      if (nav.canShare({ files: [file] })) {
        await nav.share({ files: [file], title: filename });
        return;
      }
    } catch {
      // Nutzerin hat abgebrochen oder Teilen fehlgeschlagen — auf Blob-Download zurückfallen.
    }
  }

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

/**
 * Wie `downloadTextFile`, fuer Binaerdateien (Zyklusbericht als PDF). Nativ:
 * Datei in den Cache schreiben und das System-Teilen oeffnen – von dort geht
 * sie in die Mail an die Praxis, in "Dateien" oder in einen Messenger.
 */
export async function teileBinaerdatei(filename: string, bytes: Uint8Array, mime: string): Promise<"geteilt" | "geladen" | "abgebrochen"> {
  if (Capacitor.isNativePlatform()) {
    let s = "";
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    try {
      const { uri } = await Filesystem.writeFile({ path: filename, data: btoa(s), directory: Directory.Cache });
      await Share.share({ title: filename, url: uri });
      return "geteilt";
    } catch {
      return "abgebrochen";
    }
  }
  const blob = new Blob([bytes as BlobPart], { type: mime });
  const nav = navigator as Navigator & {
    canShare?: (data: { files: File[] }) => boolean;
    share?: (data: { files: File[]; title?: string }) => Promise<void>;
  };
  if (nav.share && nav.canShare) {
    const file = new File([blob], filename, { type: mime });
    if (nav.canShare({ files: [file] })) {
      try {
        await nav.share({ files: [file], title: filename });
        return "geteilt";
      } catch {
        return "abgebrochen";
      }
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return "geladen";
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
  lines.push(label ? `${label} – ${workout.title}` : workout.title);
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
  lines.push(`Rhythmus – ${phase.label} (${seasonLabel})`);
  lines.push("=".repeat(40));
  lines.push("");
  lines.push(rezeptHinweis(phase.id, lang));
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
  lines.push(`Rhythmus – ${t("Wochentrainingsplan", lang)}`);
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
  lines.push(`Rhythmus – ${t("Deine Woche", lang)}`);
  lines.push("=".repeat(40));
  lines.push("");
  for (const day of days) {
    // Ohne Periode (Modus ohne Zyklusrechnung) steht nur das Datum da.
    lines.push(day.phaseLabel ? `${day.label} – ${day.phaseLabel}` : day.label);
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
