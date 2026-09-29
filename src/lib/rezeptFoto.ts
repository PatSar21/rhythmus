import type { DietType, Recipe } from "./types";
import { getRecipeTitle } from "./nutrition";
import FOTOS from "../content/rezeptfotos.json";

/**
 * Dateiname des Rezeptfotos, wie in der Fotoliste fuers Designteam
 * (design-handoff/gerichte-fotoliste.csv): der deutsche Gerichtsname der
 * jeweiligen Ernaehrungsform, klein, Umlaute ausgeschrieben, Bindestriche.
 * Welches Foto zu welchem Namen gehoert, steht in `content/rezeptfotos.json`
 * (Zuordnung des Designteams, 30.09.2026, Pexels-Lizenz). Mehrere Gerichte
 * teilen sich ein Foto; deshalb liegen die Dateien einmal pro Pexels-ID unter
 * /rezepte/<id>.jpg (720 × 480) und /rezepte/klein/<id>.jpg (192 × 192).
 * Fehlt eins, zeigt die App eine Flaeche mit dem Mahlzeit-Symbol.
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

const ZUORDNUNG = FOTOS as Record<string, { pexels: number; status: string }>;

export function fotoPfad(rawRecipe: Recipe, diet: DietType, klein = false): string | null {
  const eintrag = ZUORDNUNG[fotoSlug(getRecipeTitle(rawRecipe, diet))];
  if (!eintrag) return null;
  return `/rezepte/${klein ? "klein/" : ""}${eintrag.pexels}.jpg`;
}
