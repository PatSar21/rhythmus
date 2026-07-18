import { useState } from "react";
import { Link } from "react-router-dom";
import { useAppState } from "../context/AppState";
import { getCycleInfo, getEffectiveCycleParams } from "../lib/cycle";
import { getCyclePhase, getLifeStage, getPhaseRecipes, translatePhase, translateLifeStage, translateRecipe } from "../lib/content";
import { adaptText, dietLabel, getMealCalories, getNutritionTargets, getRecipeTitle, mealLabel } from "../lib/nutrition";
import { t } from "../lib/i18n";
import type { MealType } from "../lib/types";

const MEAL_TYPES: MealType[] = ["fruehstueck", "mittag", "abendessen"];

export default function NutritionPage() {
  const { profile, periodLogs, customRecipes, addCustomRecipe, deleteCustomRecipe, addCustomShoppingItem } = useAppState();
  const lang = profile.language;

  const [showAddForm, setShowAddForm] = useState(false);
  const [openCustomRecipe, setOpenCustomRecipe] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newMealType, setNewMealType] = useState<MealType>("mittag");
  const [newIngredients, setNewIngredients] = useState("");
  const [newSteps, setNewSteps] = useState("");
  const [addIngredientsToList, setAddIngredientsToList] = useState(false);

  function handleAddRecipe() {
    if (!newTitle.trim()) return;
    addCustomRecipe({ title: newTitle.trim(), mealType: newMealType, ingredients: newIngredients, steps: newSteps });
    if (addIngredientsToList) {
      for (const line of newIngredients.split("\n").map((l) => l.trim()).filter(Boolean)) {
        addCustomShoppingItem(line);
      }
    }
    setNewTitle("");
    setNewIngredients("");
    setNewSteps("");
    setAddIngredientsToList(false);
    setShowAddForm(false);
  }
  const lifeStage = translateLifeStage(getLifeStage(profile.lifeStage), lang);
  const cycleParams = getEffectiveCycleParams(profile.lastPeriodStart, profile.cycleLength, periodLogs);
  const { phase: phaseId } = getCycleInfo(
    cycleParams.lastPeriodStart,
    cycleParams.cycleLength,
    new Date(),
    cycleParams.menstruationLength,
  );
  const rawPhase = getCyclePhase(phaseId);
  const phase = translatePhase(rawPhase, lang);
  const targets = getNutritionTargets(profile, getLifeStage(profile.lifeStage));
  const recipes = getPhaseRecipes(rawPhase).map((r) => translateRecipe(r, lang));

  return (
    <div className="mx-auto max-w-md px-5 pb-28 pt-12">
      <div className="flex items-start justify-between">
        <h1 className="font-serif text-3xl text-ink">{t("Ernährung", lang)}</h1>
        <Link to="/einstellungen" className="text-xs text-ink-soft underline underline-offset-2">
          {dietLabel(profile.dietType, lang)} {t("ändern", lang)}
        </Link>
      </div>
      <p className="mt-1 text-sm text-ink-soft">
        {t("Abgestimmt auf", lang)} {lifeStage.label.toLowerCase()}, {t("deine Zyklusphase und deine Körperdaten.", lang)}
      </p>

      <section className="mt-5 rounded-2xl border border-ink/8 bg-surface p-4">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{t("Deine Tagesziele", lang)}</h2>
        <div className="mt-2 grid grid-cols-3 gap-2 text-center">
          <div>
            <p className="font-serif text-xl text-ink">{targets.calorieTarget}</p>
            <p className="text-xs text-ink-soft">{t("kcal/Tag", lang)}</p>
          </div>
          <div>
            <p className="font-serif text-xl text-ink">{targets.proteinTargetG} g</p>
            <p className="text-xs text-ink-soft">{t("Protein/Tag", lang)}</p>
          </div>
          <div>
            <p className="font-serif text-xl text-ink">{targets.bmi.toFixed(1)}</p>
            <p className="text-xs text-ink-soft">BMI · {targets.bmiCategory}</p>
          </div>
        </div>
        <p className="mt-3 text-xs text-ink-soft">
          {t("Grobe Schätzung auf Basis deiner Angaben — kein medizinischer Rat. Rezeptmengen unten sind bereits darauf skaliert.", lang)}
        </p>
      </section>

      <div className="mt-4 rounded-2xl border border-ink/8 p-4" style={{ backgroundColor: phase.colorSoft }}>
        <span className="rounded-md px-2.5 py-0.5 text-xs font-semibold text-accent-ink" style={{ backgroundColor: phase.color }}>
          {t("Heute ·", lang)} {phase.label}
        </span>
        <p className="mt-2 text-ink">{phase.ernaehrungFokus}</p>
        <ul className="mt-2 space-y-1 text-sm text-ink">
          {rawPhase.lebensmittel.map((item) => (
            <li key={item}>· {t(adaptText(item, profile.dietType), lang)}</li>
          ))}
        </ul>
        {phase.meiden.length > 0 && (
          <p className="mt-2 text-xs text-ink-soft">{t("Heute eher meiden:", lang)} {phase.meiden.join(", ")}</p>
        )}
        <Link to={`/zyklus/${phase.id}`} className="mt-3 inline-block text-sm text-accent">
          {t("Rezepte mit Zutaten & Einkaufsliste ansehen →", lang)}
        </Link>
      </div>

      <section className="mt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">{t("Beispieltag heute", lang)}</h2>
          <Link to="/woche" className="text-xs text-accent">
            {t("Wochenübersicht", lang)} →
          </Link>
        </div>
        <p className="mt-1 text-xs text-ink-soft">
          {t("Frühstück, Mittag und Abendessen zusammen decken dein Kalorienziel von", lang)} {targets.calorieTarget}{" "}
          {t("kcal. Die Rezepte wechseln automatisch je nach Jahreszeit.", lang)}
        </p>
        <div className="mt-2 space-y-2">
          {recipes.map((recipe) => (
            <Link
              key={recipe.title}
              to={`/zyklus/${phase.id}`}
              className="flex items-start justify-between gap-3 rounded-2xl border border-ink/8 bg-surface p-3.5"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-accent">{mealLabel(recipe.mealType, lang)}</p>
                <p className="mt-0.5 text-sm text-ink">{getRecipeTitle(recipe, profile.dietType)}</p>
              </div>
              <span className="whitespace-nowrap text-xs text-ink-soft">
                ~{getMealCalories(targets.calorieTarget, recipe)} kcal
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">{t("Meine Rezepte", lang)}</h2>
          <button onClick={() => setShowAddForm((v) => !v)} className="text-xs text-accent">
            {showAddForm ? t("Abbrechen", lang) : t("+ Wunschgericht hinzufügen", lang)}
          </button>
        </div>
        <p className="mt-1 text-xs text-ink-soft">
          {t("Deine eigenen Rezepte — unabhängig von Phase und Jahreszeit, immer sichtbar.", lang)}
        </p>

        {showAddForm && (
          <div className="mt-3 flex flex-col gap-2.5 rounded-2xl border border-ink/8 bg-surface p-4">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={t("Name des Gerichts", lang)}
              className="w-full rounded-lg border border-ink/10 bg-bg px-4 py-3 text-sm text-ink outline-none focus:border-accent"
            />
            <div className="flex gap-2">
              {MEAL_TYPES.map((m) => (
                <button
                  key={m}
                  onClick={() => setNewMealType(m)}
                  className={`flex-1 rounded-lg border py-2 text-xs font-medium transition-colors ${
                    newMealType === m ? "border-accent bg-accent/10 text-ink" : "border-ink/10 bg-bg text-ink-soft"
                  }`}
                >
                  {mealLabel(m, lang)}
                </button>
              ))}
            </div>
            <textarea
              value={newIngredients}
              onChange={(e) => setNewIngredients(e.target.value)}
              placeholder={t("Zutaten — eine pro Zeile", lang)}
              rows={4}
              className="w-full rounded-lg border border-ink/10 bg-bg px-4 py-3 text-sm text-ink outline-none focus:border-accent"
            />
            <textarea
              value={newSteps}
              onChange={(e) => setNewSteps(e.target.value)}
              placeholder={t("Zubereitung — ein Schritt pro Zeile", lang)}
              rows={4}
              className="w-full rounded-lg border border-ink/10 bg-bg px-4 py-3 text-sm text-ink outline-none focus:border-accent"
            />
            <label className="flex items-start gap-2.5 text-sm text-ink-soft">
              <input
                type="checkbox"
                checked={addIngredientsToList}
                onChange={(e) => setAddIngredientsToList(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-accent"
              />
              {t("Zutaten dieses Rezepts auch zur Einkaufsliste hinzufügen", lang)}
            </label>
            <button
              onClick={handleAddRecipe}
              disabled={!newTitle.trim()}
              className="rounded-lg bg-accent py-2.5 text-sm font-medium text-accent-ink transition-opacity active:opacity-90 disabled:opacity-40"
            >
              {t("Rezept speichern", lang)}
            </button>
          </div>
        )}

        {customRecipes.length === 0 && !showAddForm ? (
          <p className="mt-3 text-sm text-ink-soft">{t("Noch keine eigenen Rezepte hinzugefügt.", lang)}</p>
        ) : (
          <div className="mt-3 flex flex-col gap-2">
            {customRecipes.map((recipe) => {
              const isOpen = openCustomRecipe === recipe.id;
              return (
                <div key={recipe.id} className="rounded-2xl border border-ink/8 bg-surface p-4">
                  <button
                    onClick={() => setOpenCustomRecipe(isOpen ? null : recipe.id)}
                    className="flex w-full items-center justify-between text-left"
                  >
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-accent">{mealLabel(recipe.mealType, lang)}</p>
                      <p className="mt-0.5 text-sm font-medium text-ink">{recipe.title}</p>
                    </div>
                    <span className="text-ink-soft">{isOpen ? "–" : "+"}</span>
                  </button>
                  {isOpen && (
                    <div className="mt-3 space-y-3 text-sm">
                      {recipe.ingredients.trim() && (
                        <div>
                          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-soft">{t("Zutaten", lang)}</p>
                          <ul className="space-y-1 text-ink-soft">
                            {recipe.ingredients.split("\n").filter(Boolean).map((line) => (
                              <li key={line}>· {line}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {recipe.steps.trim() && (
                        <div>
                          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-soft">{t("Zubereitung", lang)}</p>
                          <ol className="list-decimal space-y-1 pl-4 text-ink-soft">
                            {recipe.steps.split("\n").filter(Boolean).map((line) => (
                              <li key={line}>{line}</li>
                            ))}
                          </ol>
                        </div>
                      )}
                      <button onClick={() => deleteCustomRecipe(recipe.id)} className="text-xs text-ink-soft underline underline-offset-2">
                        {t("Rezept löschen", lang)}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="mt-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">
          {t("Grundsätze für", lang)} {lifeStage.label.toLowerCase()}
        </h2>
        <ul className="mt-2 space-y-2">
          {lifeStage.ernaehrung.map((item) => (
            <li key={item} className="rounded-2xl border border-ink/8 bg-surface p-3.5 text-sm text-ink">
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">{t("Supplemente", lang)}</h2>
        <ul className="mt-2 space-y-2">
          {lifeStage.supplements.map((item) => (
            <li key={item} className="rounded-2xl border border-ink/8 bg-surface p-3.5 text-sm text-ink">
              {item}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-ink-soft">
          {t("Vor der Einnahme mit Ärztin oder Arzt absprechen, idealerweise nach Blutbild.", lang)}
        </p>
        <Link to="/supplemente" className="mt-3 inline-block text-sm text-accent">
          {t("Blueprint-inspirierter Supplement-Stack ansehen →", lang)}
        </Link>
      </section>
    </div>
  );
}
