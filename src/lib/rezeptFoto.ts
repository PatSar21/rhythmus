import type { DietType, Recipe } from "./types";
import { getRecipeTitle } from "./nutrition";
import FOTOS from "../content/rezeptfotos.json";

/**
 * Dateiname des Rezeptfotos, wie in der Fotoliste fuers Designteam
 * (design-handoff/gerichte-fotoliste.csv): der deutsche Gerichtsname der
 * jeweiligen Ernaehrungsform, klein, Umlaute ausgeschrieben, Bindestriche.
 * Welches Foto zu welchem Namen gehoert, steht in `content/rezeptfotos.json`
 * (Zuordnung des Designteams, 2. Fassung vom 29.09.2026: 115 Fotos, Pexels-
 * und Unsplash-Lizenz, Herkunft je Foto unter `seite`). Manche Gerichte teilen
 * sich ein Foto; die Dateien liegen deshalb einmal pro Foto unter
 * /rezepte/<foto>.jpg (720 × 480) und /rezepte/klein/<foto>.jpg (192 × 192).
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

const ZUORDNUNG = FOTOS as Record<string, { foto: string; status: string; quelle: string; seite: string }>;

export function fotoPfad(rawRecipe: Recipe, diet: DietType, klein = false): string | null {
  const eintrag = ZUORDNUNG[fotoSlug(getRecipeTitle(rawRecipe, diet))];
  if (!eintrag) return null;
  return `/rezepte/${klein ? "klein/" : ""}${eintrag.foto}.jpg`;
}
