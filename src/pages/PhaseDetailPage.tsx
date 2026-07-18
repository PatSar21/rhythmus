import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAppState } from "../context/AppState";
import { getCyclePhase, getLifeStage, getPhaseRecipes, getShoppingList, translatePhase, translateRecipe } from "../lib/content";
import { getSeason } from "../lib/cycle";
import { formatIngredient, getMealCalories, getNutritionTargets, getRecipeTitle, mealLabel } from "../lib/nutrition";
import { downloadTextFile, formatPhaseExport } from "../lib/download";
import { DownloadButton } from "../components/DownloadButton";
import { EditableShoppingList } from "../components/EditableShoppingList";
import { t } from "../lib/i18n";

export default function PhaseDetailPage() {
  const { phaseId } = useParams();
  const { profile, customShoppingItems, addCustomShoppingItem, deleteCustomShoppingItem } = useAppState();
  const lang = profile.language;
  const rawPhase = getCyclePhase(phaseId ?? "menstruation");
  const phase = translatePhase(rawPhase, lang);
  const lifeStage = getLifeStage(profile.lifeStage);
  const { scaleFactor, calorieTarget } = getNutritionTargets(profile, lifeStage);
  const rawRecipes = getPhaseRecipes(rawPhase);
  const recipes = rawRecipes.map((r) => translateRecipe(r, lang));
  const shoppingList = getShoppingList(rawRecipes, profile.dietType, scaleFactor, lang);
  const season = getSeason(new Date());
  const seasonLabel = t(season === "sommer" ? "Sommer" : "Winter", lang);

  const [openRecipe, setOpenRecipe] = useState<string | null>(null);

  function handleDownload() {
    const fullShoppingList = [...shoppingList, ...customShoppingItems.map((i) => i.text)];
    const content = formatPhaseExport(phase, recipes, fullShoppingList, profile.dietType, scaleFactor, seasonLabel, lang);
    downloadTextFile(`rhythmus-${phase.id}.txt`, content);
  }

  return (
    <div className="mx-auto max-w-md px-5 pb-28 pt-12">
      <Link to="/zyklus" className="text-sm text-ink-soft">
        {t("← Alle Phasen", lang)}
      </Link>

      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: phase.color }} />
          <h1 className="font-serif text-3xl text-ink">{phase.label}</h1>
        </div>
        <DownloadButton label={t("Herunterladen", lang)} onClick={handleDownload} />
      </div>
      <p className="mt-2 text-sm text-ink-soft">{phase.trainingFokus}</p>

      <section className="mt-8">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">{t("Trainingsintensität in dieser Phase", lang)}</h2>
        <div className="mt-2 rounded-2xl border border-ink/8 bg-surface p-4">
          <p className="text-sm text-ink">{phase.intensityNote}</p>
          <Link to="/sport" className="mt-3 inline-block text-sm text-accent">
            {t("Wochenplan mit Übungen je Tag ansehen →", lang)}
          </Link>
        </div>
      </section>

      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">
            {t("Rezepte ·", lang)} {seasonLabel}
          </h2>
          <Link to="/einstellungen" className="text-xs text-accent">
            {t("Portionen & Ernährungsform ändern", lang)}
          </Link>
        </div>
        <div className="mt-2 flex flex-col gap-2">
          {recipes.map((recipe) => {
            const isOpen = openRecipe === recipe.title;
            return (
              <div key={recipe.title} className="rounded-2xl border border-ink/8 bg-surface p-4">
                <button
                  onClick={() => setOpenRecipe(isOpen ? null : recipe.title)}
                  className="flex w-full items-center justify-between text-left"
                >
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-accent">{mealLabel(recipe.mealType, lang)}</p>
                    <p className="mt-0.5 text-sm font-medium text-ink">{getRecipeTitle(recipe, profile.dietType)}</p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="whitespace-nowrap text-xs text-ink-soft">
                      ~{getMealCalories(calorieTarget, recipe)} kcal
                    </span>
                    <span className="text-ink-soft">{isOpen ? "–" : "+"}</span>
                  </div>
                </button>
                {isOpen && (
                  <div className="mt-3 space-y-3 text-sm">
                    <div>
                      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-soft">{t("Zutaten", lang)}</p>
                      <ul className="space-y-1 text-ink-soft">
                        {recipe.ingredients.map((ing) => (
                          <li key={ing.name}>· {formatIngredient(ing, profile.dietType, scaleFactor)}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-soft">{t("Zubereitung", lang)}</p>
                      <ol className="list-decimal space-y-1 pl-4 text-ink-soft">
                        {recipe.steps.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">{t("Einkaufsliste", lang)}</h2>
        <div className="mt-2">
          <EditableShoppingList
            autoItems={shoppingList}
            customItems={customShoppingItems}
            onAddCustomItem={addCustomShoppingItem}
            onDeleteCustomItem={deleteCustomShoppingItem}
            lang={lang}
          />
        </div>
      </section>
    </div>
  );
}
