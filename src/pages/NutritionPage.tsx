import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAppState } from "../context/AppState";
import { getCycleInfo, getEffectiveCycleParams } from "../lib/cycle";
import {
  getCyclePhase,
  getLifeStage,
  getPhaseRecipes,
  getShoppingList,
  translatePhase,
  translateLifeStage,
  translateRecipe,
} from "../lib/content";
import {
  adaptText,
  getMealCalories,
  getNutritionTargets,
  getRecipeTitle,
  mealLabel,
} from "../lib/nutrition";
import { EditableShoppingList } from "../components/EditableShoppingList";
import { AppScreen } from "../components/AppScreen";
import { t } from "../lib/i18n";
import type { MealType } from "../lib/types";
import { SourceNote } from "../components/Sources";

const MEAL_TYPES: MealType[] = ["fruehstueck", "mittag", "abendessen"];
const MEAL_EMOJI: Record<MealType, string> = { fruehstueck: "🥐", mittag: "🍝", abendessen: "🍽" };
const MEAL_TINT: Record<MealType, string> = { fruehstueck: "ic-orange", mittag: "ic-blue", abendessen: "ic-coral" };

export default function NutritionPage() {
  const {
    profile,
    periodLogs,
    customRecipes,
    addCustomRecipe,
    deleteCustomRecipe,
    customShoppingItems,
    addCustomShoppingItem,
    deleteCustomShoppingItem,
  } = useAppState();
  const lang = profile.language;
  const navigate = useNavigate();
  const [tab, setTab] = useState<"heute" | "einkauf">("heute");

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
  const rawRecipes = getPhaseRecipes(rawPhase);
  const recipes = rawRecipes.map((r) => translateRecipe(r, lang));
  const shoppingList = getShoppingList(rawRecipes, profile.dietType, targets.scaleFactor, lang);

  return (
    <AppScreen
      title={t("Ernährung", lang)}
      greeting={`${phase.label} · ${targets.calorieTarget} ${t("kcal", lang)}`}
    >
      <div className="seg">
        <button className={tab === "heute" ? "on" : ""} onClick={() => setTab("heute")}>
          {t("Heute", lang)}
        </button>
        <button onClick={() => navigate("/woche")}>{t("Woche", lang)}</button>
        <button className={tab === "einkauf" ? "on" : ""} onClick={() => setTab("einkauf")}>
          {t("Einkauf", lang)}
        </button>
      </div>

      {tab === "heute" && (
        <>
          <div className="card">
            <div className="card-h">
              {t("Deine Mahlzeiten heute", lang)}
              <span style={{ color: "var(--purple)" }}>
                {targets.calorieTarget} {t("kcal", lang)}
              </span>
            </div>
            {recipes.map((recipe) => (
              <Link key={recipe.title} to={`/zyklus/${phase.id}`} className="row" style={{ textDecoration: "none" }}>
                <div className={`dot ${MEAL_TINT[recipe.mealType]}`}>{MEAL_EMOJI[recipe.mealType]}</div>
                <div className="t">
                  <b>{getRecipeTitle(recipe, profile.dietType)}</b>
                  <span>{mealLabel(recipe.mealType, lang)}</span>
                </div>
                <div className="meta">~{getMealCalories(targets.calorieTarget, recipe)}</div>
              </Link>
            ))}
          </div>

          <div className="card" style={{ background: phase.colorSoft }}>
            <div className="card-h">
              <span
                style={{
                  background: phase.color,
                  color: "#fff",
                  borderRadius: 6,
                  padding: "4px 9px",
                  fontSize: 9,
                }}
              >
                {t("Heute ·", lang)} {phase.label}
              </span>
            </div>
            <h2 className="sec">{phase.ernaehrungFokus}</h2>
            {rawPhase.lebensmittel.map((item) => (
              <div key={item} style={{ fontSize: 12.5, color: "var(--ink)", lineHeight: 1.8 }}>
                · {t(adaptText(item, profile.dietType), lang)}
              </div>
            ))}
            {phase.meiden.length > 0 && (
              <div className="hint" style={{ textAlign: "left", marginTop: 10 }}>
                {t("Heute eher meiden:", lang)} {phase.meiden.join(", ")}
              </div>
            )}
            <Link to={`/zyklus/${phase.id}`} className="edit" style={{ display: "inline-block", marginTop: 12 }}>
              {t("Rezepte mit Zutaten & Einkaufsliste ansehen →", lang)}
            </Link>
          </div>

          <div className="card">
            <div className="card-h">{t("Deine Tagesziele", lang)}</div>
            <div className="goal">
              <div className="gi ic-orange">🍽</div>
              <div className="gt">
                <b>{t("Kalorien / Tag", lang)}</b>
              </div>
              <div className="gv">{targets.calorieTarget} kcal</div>
            </div>
            <div className="goal">
              <div className="gi ic-coral">🫘</div>
              <div className="gt">
                <b>{t("Protein / Tag", lang)}</b>
              </div>
              <div className="gv">{targets.proteinTargetG} g</div>
            </div>
            <div className="goal">
              <div className="gi ic-blue">📊</div>
              <div className="gt">
                <b>{t("BMI", lang)}</b>
                <span style={{ fontSize: 11, color: "var(--muted)" }}>{targets.bmiCategory}</span>
              </div>
              <div className="gv">{targets.bmi.toFixed(1)}</div>
            </div>
            <div className="infobox">
              {t(
                "Grobe Schätzung auf Basis deiner Angaben — kein medizinischer Rat. Rezeptmengen oben sind bereits darauf skaliert.",
                lang,
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-h">
              {t("Meine Rezepte", lang)}
              <button className="edit" onClick={() => setShowAddForm((v) => !v)}>
                {showAddForm ? t("Abbrechen", lang) : t("+ Wunschgericht", lang)}
              </button>
            </div>

            {showAddForm && (
              <div className="fieldwrap" style={{ marginBottom: 12 }}>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={t("Name des Gerichts", lang)}
                  className="tinput"
                />
                <div className="two" style={{ gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 10 }}>
                  {MEAL_TYPES.map((m) => (
                    <button
                      key={m}
                      className={`optbtn ${newMealType === m ? "on" : ""}`}
                      style={{ padding: "10px 4px", fontSize: 12 }}
                      onClick={() => setNewMealType(m)}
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
                  className="tinput"
                  style={{ marginTop: 10, resize: "vertical" }}
                />
                <textarea
                  value={newSteps}
                  onChange={(e) => setNewSteps(e.target.value)}
                  placeholder={t("Zubereitung — ein Schritt pro Zeile", lang)}
                  rows={4}
                  className="tinput"
                  style={{ marginTop: 10, resize: "vertical" }}
                />
                <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 11, color: "var(--muted)", marginTop: 10, lineHeight: 1.5 }}>
                  <input
                    type="checkbox"
                    checked={addIngredientsToList}
                    onChange={(e) => setAddIngredientsToList(e.target.checked)}
                    style={{ accentColor: "var(--coral)", marginTop: 2 }}
                  />
                  {t("Zutaten dieses Rezepts auch zur Einkaufsliste hinzufügen", lang)}
                </label>
                <button className="savebig" style={{ fontSize: 13, padding: 12 }} onClick={handleAddRecipe} disabled={!newTitle.trim()}>
                  {t("Rezept speichern", lang)}
                </button>
              </div>
            )}

            {customRecipes.length === 0 && !showAddForm ? (
              <p style={{ fontSize: 13, color: "var(--muted)" }}>{t("Noch keine eigenen Rezepte hinzugefügt.", lang)}</p>
            ) : (
              customRecipes.map((recipe) => {
                const isOpen = openCustomRecipe === recipe.id;
                return (
                  <div key={recipe.id}>
                    <button
                      className="row"
                      style={{ width: "100%", background: "none", border: "none", borderBottom: "1px solid var(--line)", fontFamily: "inherit", cursor: "pointer", textAlign: "left" }}
                      onClick={() => setOpenCustomRecipe(isOpen ? null : recipe.id)}
                    >
                      <div className={`dot ${MEAL_TINT[recipe.mealType]}`}>{MEAL_EMOJI[recipe.mealType]}</div>
                      <div className="t">
                        <b>{recipe.title}</b>
                        <span>{mealLabel(recipe.mealType, lang)}</span>
                      </div>
                      <div className="meta">{isOpen ? "−" : "+"}</div>
                    </button>
                    {isOpen && (
                      <div style={{ padding: "10px 0 14px" }}>
                        {recipe.ingredients.trim() && (
                          <>
                            <div className="card-h" style={{ marginBottom: 6 }}>{t("Zutaten", lang)}</div>
                            {recipe.ingredients.split("\n").filter(Boolean).map((line) => (
                              <div key={line} style={{ fontSize: 12.5, color: "var(--muted)", lineHeight: 1.7 }}>· {line}</div>
                            ))}
                          </>
                        )}
                        {recipe.steps.trim() && (
                          <>
                            <div className="card-h" style={{ margin: "12px 0 6px" }}>{t("Zubereitung", lang)}</div>
                            <ol style={{ paddingLeft: 18, fontSize: 12.5, color: "var(--muted)", lineHeight: 1.7 }}>
                              {recipe.steps.split("\n").filter(Boolean).map((line) => (
                                <li key={line}>{line}</li>
                              ))}
                            </ol>
                          </>
                        )}
                        <button className="danger" style={{ marginTop: 10, fontSize: 11 }} onClick={() => deleteCustomRecipe(recipe.id)}>
                          {t("Rezept löschen", lang)}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <div className="card">
            <div className="card-h">
              {t("Grundsätze für", lang)} {lifeStage.label}
            </div>
            {lifeStage.ernaehrung.map((item) => (
              <div key={item} className="row">
                <div className="dot ic-purple">🥗</div>
                <div className="t">
                  <b style={{ fontWeight: 500, lineHeight: 1.45 }}>{item}</b>
                </div>
              </div>
            ))}
          </div>

          <div className="card">
            <div className="card-h">
              {t("Supplemente", lang)}
              <Link to="/supplemente" className="edit">
                {t("Alle ansehen", lang)}
              </Link>
            </div>
            {lifeStage.supplements.map((item) => (
              <div key={item} className="row">
                <div className="dot ic-blue">🌿</div>
                <div className="t">
                  <b style={{ fontWeight: 500, lineHeight: 1.45 }}>{item}</b>
                </div>
              </div>
            ))}
            <div className="infobox">
              {t("Vor der Einnahme mit Ärztin oder Arzt absprechen, idealerweise nach Blutbild.", lang)}
            </div>
          </div>
        </>
      )}

      {tab === "einkauf" && (
        <>
          <div className="shelp" style={{ marginTop: 0 }}>
            {t("Zutaten für deine heutigen Empfehlungen, automatisch zusammengestellt.", lang)}
          </div>
          <EditableShoppingList
            autoItems={shoppingList}
            customItems={customShoppingItems}
            onAddCustomItem={addCustomShoppingItem}
            onDeleteCustomItem={deleteCustomShoppingItem}
            lang={lang}
          />
        </>
      )}
      <SourceNote topic="ernaehrung" />
    </AppScreen>
  );
}
