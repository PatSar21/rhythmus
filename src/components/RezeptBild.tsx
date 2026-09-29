import { useState } from "react";
import { Icon } from "./icons";
import { MEAL_FARBE, MEAL_ICON } from "./Kalender";
import { fotoPfad } from "../lib/rezeptFoto";
import type { DietType, Recipe } from "../lib/types";

const TOENUNG = { fruehstueck: "var(--tint-orange)", mittag: "var(--tint-blue)", abendessen: "var(--tint-coral)" } as const;

/**
 * Rezeptfoto oder, solange es keins gibt, eine getoente Flaeche mit dem
 * Mahlzeit-Symbol. `gross` ist die Bildflaeche der Rezeptseite (200 pt),
 * sonst ein Vorschaubild in Listen.
 */
export function RezeptBild({ recipe, diet, groesse, gross }: { recipe: Recipe; diet: DietType; groesse?: number; gross?: boolean }) {
  const pfad = fotoPfad(recipe, diet, !gross && (groesse ?? 44) <= 96);
  const [fehlt, setFehlt] = useState(!pfad);
  const stil = gross
    ? { width: "100%", height: 200, borderRadius: 24 }
    : { width: groesse ?? 44, height: groesse ?? 44, borderRadius: (groesse ?? 44) >= 60 ? 14 : 12 };
  if (fehlt) {
    return (
      <div className="rezeptbild leer" style={{ ...stil, background: TOENUNG[recipe.mealType], color: MEAL_FARBE[recipe.mealType] }} aria-hidden="true">
        <Icon name={MEAL_ICON[recipe.mealType]} size={gross ? 44 : Math.round((groesse ?? 44) * 0.46)} />
      </div>
    );
  }
  return <img className="rezeptbild" src={pfad ?? ""} alt="" style={{ ...stil, objectFit: "cover" }} onError={() => setFehlt(true)} loading="lazy" decoding="async" />;
}
