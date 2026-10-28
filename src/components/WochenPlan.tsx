import { useState } from "react";
import { Link } from "react-router-dom";
import { format, isToday } from "date-fns";
import { de, enUS, es } from "date-fns/locale";
import { useAppState } from "../context/AppState";
import { getCyclePhase, getLifeStage, translatePhase, translateRecipe } from "../lib/content";
import { getMealCalories, getNutritionTargets, getRecipeTitle, mealLabel } from "../lib/nutrition";
import { mitHerkunft } from "../lib/herkunft";
import { datePattern, t } from "../lib/i18n";
import { phaseStil } from "../lib/phaseStil";
import { Icon } from "./icons";
import { MEAL_FARBE } from "./Kalender";
import { RezeptBild } from "./RezeptBild";
import type { Wochentag } from "./useWoche";

/**
 * Die Woche als Aufklappliste (Handoff v4): je Tag ein Kopf mit Phase,
 * Tages-kcal und kleinen Vorschaubildern; aufgeklappt die drei Mahlzeiten.
 * Heute ist offen. In sieben Tagen stehen 21 verschiedene Gerichte
 * (siehe `getMenues`).
 */
export function WochenPlan({ tage }: { tage: Wochentag[] }) {
  const { profile } = useAppState();
  const lang = profile.language;
  const locale = lang === "en" ? enUS : lang === "es" ? es : de;
  const { calorieTarget } = getNutritionTargets(profile, getLifeStage(profile.lifeStage));
  const [offen, setOffen] = useState<Set<string>>(() => new Set(tage.filter((d) => isToday(d.datum)).map((d) => d.datumKey)));
  const alleOffen = offen.size === tage.length;

  return (
    <>
      <div className="woche-kopf">
        <span>
          {tage.length * 3} {t("Gerichte", lang)} · {t(profile.dietType === "omnivor" ? "Alles" : profile.dietType === "vegan" ? "Vegan" : "Vegetarisch", lang)}
        </span>
        <button type="button" className="edit" onClick={() => setOffen(alleOffen ? new Set() : new Set(tage.map((d) => d.datumKey)))}>
          {alleOffen ? t("Alle zuklappen", lang) : t("Alle aufklappen", lang)}
        </button>
      </div>
      {tage.map(({ datum, datumKey, phaseId, rawRecipes }) => {
        const phase = phaseId ? translatePhase(getCyclePhase(phaseId), lang) : null;
        const stil = phaseStil(phaseId ?? "");
        const istOffen = offen.has(datumKey);
        const heute = isToday(datum);
        const kcal = rawRecipes.reduce((s, r) => s + getMealCalories(calorieTarget, r), 0);
        return (
          <div key={datumKey} className={`card tag-karte ${heute ? "heute" : ""}`}>
            <button
              type="button"
              className="tag-karte-kopf"
              aria-expanded={istOffen}
              onClick={() =>
                setOffen((prev) => {
                  const n = new Set(prev);
                  if (n.has(datumKey)) n.delete(datumKey);
                  else n.add(datumKey);
                  return n;
                })
              }
            >
              <span className="tk-links">
                <b className="capitalize">
                  {format(datum, "EEEE", { locale })} <em>{format(datum, datePattern("d. MMM", lang), { locale })}</em>
                </b>
                <span className="tk-phase">
                  {phase && (
                    <>
                      <i style={{ background: stil.farbe }} />
                      <span style={{ color: phaseId === "follikel" ? "var(--follikel-text)" : undefined }}>{phase.label}</span>
                    </>
                  )}
                  {heute && <span className="badge klein">{t("Heute", lang)}</span>}
                </span>
              </span>
              <span className="tk-rechts">
                <span className="tk-kcal">~{kcal}</span>
                <span className="tk-bilder" aria-hidden="true">
                  {rawRecipes.map((r) => (
                    <RezeptBild key={r.title} recipe={r} diet={profile.dietType} groesse={34} />
                  ))}
                </span>
                <Icon name="chevron" size={18} className={`tk-chev ${istOffen ? "auf" : ""}`} />
              </span>
            </button>
            {istOffen &&
              rawRecipes.map((raw) => {
                const recipe = translateRecipe(raw, lang);
                return (
                  <Link
                    key={raw.title}
                    to={mitHerkunft(`/rezept/${phaseId ?? "jahreszeit"}/${raw.mealType}`, "/ernaehrung?tab=woche", { date: datumKey })}
                    className="mahlzeit"
                  >
                    <RezeptBild recipe={raw} diet={profile.dietType} groesse={64} />
                    <span className="mz-text">
                      <em style={{ color: MEAL_FARBE[raw.mealType] }}>{mealLabel(raw.mealType, lang)}</em>
                      <b>{getRecipeTitle(recipe, profile.dietType)}</b>
                      <span>~{getMealCalories(calorieTarget, recipe)} {t("kcal", lang)}</span>
                    </span>
                    <Icon name="chevron" size={16} className="chev" />
                  </Link>
                );
              })}
          </div>
        );
      })}
    </>
  );
}
