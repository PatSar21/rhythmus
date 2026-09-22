import { Link } from "react-router-dom";
import { format, isToday } from "date-fns";
import { de, enUS, es } from "date-fns/locale";
import { useAppState } from "../context/AppState";
import { getCyclePhase, getLifeStage, translatePhase, translateRecipe } from "../lib/content";
import { getMealCalories, getNutritionTargets, getRecipeTitle, mealLabel } from "../lib/nutrition";
import { mitHerkunft } from "../lib/herkunft";
import { datePattern, t } from "../lib/i18n";
import type { MealType } from "../lib/types";
import type { Wochentag } from "./useWoche";

const MEAL_EMOJI: Record<MealType, string> = { fruehstueck: "🥐", mittag: "🍝", abendessen: "🍽" };
const MEAL_TINT: Record<MealType, string> = { fruehstueck: "ic-orange", mittag: "ic-blue", abendessen: "ic-coral" };

/**
 * Die Wochenansicht im Aufbau der Heute-Ansicht: je Tag eine Karte mit den drei
 * Mahlzeiten, jede einzeln antippbar.
 *
 * Vorher lag die Woche auf einer eigenen Seite `/woche`. Der Knopf "Woche" im
 * Umschalter sprang dorthin — und damit aus der Ernaehrung heraus, samt
 * verschwundenem Umschalter. Jetzt bleibt sie ein Tab wie "Heute" und
 * "Einkauf".
 */
export function WochenPlan({ tage }: { tage: Wochentag[] }) {
  const { profile } = useAppState();
  const lang = profile.language;
  const locale = lang === "en" ? enUS : lang === "es" ? es : de;
  const { calorieTarget } = getNutritionTargets(profile, getLifeStage(profile.lifeStage));

  return (
    <>
      {tage.map(({ datum, datumKey, phaseId, rawRecipes }) => {
        const phase = translatePhase(getCyclePhase(phaseId), lang);
        return (
          <div key={datumKey} className="card" style={{ background: phase.colorSoft }}>
            <div className="card-h">
              <span
                className="capitalize"
                style={{ color: "var(--darkpurple)", textTransform: "none", letterSpacing: 0, fontSize: 13 }}
              >
                {isToday(datum) ? t("Heute", lang) : format(datum, "EEEE", { locale })}
                <span style={{ color: "var(--muted)", fontWeight: 500 }}>
                  {" "}
                  · {format(datum, datePattern("d. MMM", lang), { locale })}
                </span>
              </span>
              <span style={{ background: phase.color, color: "#fff", borderRadius: 6, padding: "3px 8px", fontSize: 9 }}>
                {phase.label}
              </span>
            </div>

            {rawRecipes.map((raw) => {
              const recipe = translateRecipe(raw, lang);
              return (
                <Link
                  key={raw.title}
                  to={mitHerkunft(`/rezept/${phaseId}/${raw.mealType}`, "/ernaehrung", { date: datumKey })}
                  className="row"
                  style={{ textDecoration: "none" }}
                >
                  <div className={`dot ${MEAL_TINT[raw.mealType]}`}>{MEAL_EMOJI[raw.mealType]}</div>
                  <div className="t">
                    <b>{getRecipeTitle(recipe, profile.dietType)}</b>
                    <span>{mealLabel(raw.mealType, lang)}</span>
                  </div>
                  <div className="meta">~{getMealCalories(calorieTarget, recipe)}</div>
                </Link>
              );
            })}
          </div>
        );
      })}
    </>
  );
}
