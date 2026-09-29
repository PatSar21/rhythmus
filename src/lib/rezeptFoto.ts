import type { DietType, Recipe } from "./types";
import { getRecipeTitle } from "./nutrition";

/**
 * Dateiname des Rezeptfotos, wie in der Fotoliste fuers Designteam
 * (design-handoff/gerichte-fotoliste.csv): der deutsche Gerichtsname der
 * jeweiligen Ernaehrungsform, klein, Umlaute ausgeschrieben, Bindestriche.
 * Die Fotos liegen unter /rezepte/. Fehlt eins, zeigt die App eine Flaeche mit
 * dem Mahlzeit-Symbol.
 */
export function fotoSlug(titel: string): string {
  return titel
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function fotoPfad(rawRecipe: Recipe, diet: DietType): string {
  return `/rezepte/${fotoSlug(getRecipeTitle(rawRecipe, diet))}.jpg`;
}
