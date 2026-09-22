import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useAppState } from "../context/AppState";
import {
  PHASE_FILL_GRADIENT,
  getCyclePhase,
  getLifeStage,
  getPhaseRecipes,
  getShoppingList,
  translatePhase,
  translateRecipe,
} from "../lib/content";
import { getSeason, parseLocalDateKey } from "../lib/cycle";
import { formatIngredient, getMealCalories, getNutritionTargets, getRecipeTitle, mealLabel } from "../lib/nutrition";
import { downloadTextFile, formatPhaseExport } from "../lib/download";
import { DownloadButton } from "../components/DownloadButton";
import { EditableShoppingList } from "../components/EditableShoppingList";
import { SubPage } from "../components/AppScreen";
import { t } from "../lib/i18n";
import { leseHerkunft } from "../lib/herkunft";
import type { MealType, Season } from "../lib/types";
import { SourceNote } from "../components/Sources";

const MEAL_EMOJI: Record<MealType, string> = { fruehstueck: "🥐", mittag: "🍝", abendessen: "🍽" };
const MEAL_TINT: Record<MealType, string> = { fruehstueck: "ic-orange", mittag: "ic-blue", abendessen: "ic-coral" };

const SEASON_LABELS: Record<Season, string> = {
  fruehling: "Frühling",
  sommer: "Sommer",
  herbst: "Herbst",
  winter: "Winter",
};

export default function PhaseDetailPage() {
  const { phaseId } = useParams();
  const [searchParams] = useSearchParams();
  const { profile, customShoppingItems, addCustomShoppingItem, deleteCustomShoppingItem } = useAppState();
  const lang = profile.language;
  const rawPhase = getCyclePhase(phaseId ?? "menstruation");
  const phase = translatePhase(rawPhase, lang);
  const lifeStage = getLifeStage(profile.lifeStage);
  const { scaleFactor, calorieTarget } = getNutritionTargets(profile, lifeStage);
  // Optionaler ?date=-Parameter (z. B. aus dem Kalender für einen vergangenen Tag) bestimmt
  // die Saison – sonst würden vergangene Tage aus einer anderen Jahreszeit fälschlich die
  // aktuellen Rezepte zeigen.
  const dateParam = searchParams.get("date");
  const referenceDate = dateParam ? parseLocalDateKey(dateParam) : new Date();
  // Wer aus der Ernaehrung kommt, soll auch dorthin zurueck. Vorher stand hier
  // immer "Alle Phasen" und fuehrte in den Zyklusbereich — egal, woher man kam.
  const herkunft = leseHerkunft(searchParams.get("von"), { backTo: "/zyklus", backLabel: "← Alle Phasen" });
  const rawRecipes = getPhaseRecipes(rawPhase, referenceDate);
  const recipes = rawRecipes.map((r) => translateRecipe(r, lang));
  const shoppingList = getShoppingList(rawRecipes, profile.dietType, scaleFactor, lang);
  const season = getSeason(referenceDate);
  const seasonLabel = t(SEASON_LABELS[season], lang);

  const [openRecipe, setOpenRecipe] = useState<string | null>(null);

  function handleDownload() {
    const fullShoppingList = [...shoppingList, ...customShoppingItems.map((i) => i.text)];
    downloadTextFile(
      `rhythmus-${phase.id}.txt`,
      formatPhaseExport(phase, recipes, fullShoppingList, profile.dietType, scaleFactor, seasonLabel, lang),
    );
  }

  return (
    <SubPage
      backTo={herkunft.backTo}
      backLabel={t(herkunft.backLabel, lang)}
      title={phase.label}
      action={<DownloadButton label={t("Herunterladen", lang)} onClick={handleDownload} />}
    >
      <div className="phasehero" style={{ background: PHASE_FILL_GRADIENT[phase.id] }}>
        <div className="ring" />
        <div className="day">{t("Zyklusphase", lang)}</div>
        <div className="phase">{phase.label}</div>
        <div className="desc">{phase.trainingFokus}</div>
      </div>

      <div className="card">
        <div className="card-h">{t("Trainingsintensität in dieser Phase", lang)}</div>
        <p style={{ fontSize: 12.5, lineHeight: 1.6, color: "var(--ink)" }}>{phase.intensityNote}</p>
        <Link to="/sport" className="addset" style={{ display: "block", textAlign: "center", textDecoration: "none" }}>
          {t("Wochenplan mit Übungen je Tag ansehen →", lang)}
        </Link>
      </div>

      <div className="card">
        <div className="card-h">
          {t("Rezepte ·", lang)} {seasonLabel}
          <Link to="/einstellungen" className="edit">
            {t("Portionen ändern", lang)}
          </Link>
        </div>
        {recipes.map((recipe) => {
          const isOpen = openRecipe === recipe.title;
          return (
            <div key={recipe.title}>
              <button
                className="row"
                style={{
                  width: "100%",
                  background: "none",
                  border: "none",
                  borderBottom: "1px solid var(--line)",
                  fontFamily: "inherit",
                  cursor: "pointer",
                  textAlign: "left",
                }}
                onClick={() => setOpenRecipe(isOpen ? null : recipe.title)}
              >
                <div className={`dot ${MEAL_TINT[recipe.mealType]}`}>{MEAL_EMOJI[recipe.mealType]}</div>
                <div className="t">
                  <b>{getRecipeTitle(recipe, profile.dietType)}</b>
                  <span>{mealLabel(recipe.mealType, lang)}</span>
                </div>
                <div className="meta">
                  ~{getMealCalories(calorieTarget, recipe)} · {isOpen ? "−" : "+"}
                </div>
              </button>
              {isOpen && (
                <div style={{ padding: "10px 0 16px" }}>
                  <div className="card-h" style={{ marginBottom: 6 }}>{t("Zutaten", lang)}</div>
                  {recipe.ingredients.map((ing) => (
                    <div key={ing.name} style={{ fontSize: 12.5, color: "var(--muted)", lineHeight: 1.7 }}>
                      · {formatIngredient(ing, profile.dietType, scaleFactor)}
                    </div>
                  ))}
                  <div className="card-h" style={{ margin: "12px 0 6px" }}>{t("Zubereitung", lang)}</div>
                  <ol className="schritte" style={{ fontSize: 12.5, color: "var(--muted)", lineHeight: 1.7 }}>
                    {recipe.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <EditableShoppingList
        autoItems={shoppingList}
        customItems={customShoppingItems}
        onAddCustomItem={addCustomShoppingItem}
        onDeleteCustomItem={deleteCustomShoppingItem}
        lang={lang}
      />
      <SourceNote topic="zyklus" />
    </SubPage>
  );
}
