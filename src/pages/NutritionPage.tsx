import { PROTEIN_HINWEIS } from "../lib/lebensphasenFakten";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAppState } from "../context/AppState";
import { getCycleInfo, getEffectiveCycleParams } from "../lib/cycle";
import {
  getCyclePhase,
  getLifeStage,
  phaseLebensmittel,
  getPhaseRecipes,
  getShoppingList,
  translatePhase,
  translateLifeStage,
  translateRecipe,
} from "../lib/content";
import {
  getMealCalories,
  getNutritionTargets,
  getRecipeTitle,
  mealLabel,
} from "../lib/nutrition";
import { EditableShoppingList } from "../components/EditableShoppingList";
import { AppScreen } from "../components/AppScreen";
import { rezeptHinweis } from "../lib/phaseFakten";
import { LebensphaseFakten } from "../components/LebensphaseFakten";
import { t } from "../lib/i18n";
import type { MealType } from "../lib/types";
import { SourceNote } from "../components/Sources";
import { WochenPlan } from "../components/WochenPlan";
import { useWoche } from "../components/useWoche";
import { DownloadButton } from "../components/DownloadButton";
import { downloadTextFile, formatWeeklyExport } from "../lib/download";
import { getCyclePhase as phaseAusId, translateWorkout } from "../lib/content";
import { getWeeklyWorkout } from "../lib/content";
import { getWeekdayIndex } from "../lib/cycle";
import { mitHerkunft } from "../lib/herkunft";
import { format } from "date-fns";
import { de as deLocale, enUS, es as esLocale } from "date-fns/locale";
import { datePattern } from "../lib/i18n";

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
  // Der Tab steht in der Adresse, nicht nur im Zustand: Damit fuehrt die alte
  // Adresse /woche weiterhin irgendwohin Sinnvolles, der Zurueck-Knopf des
  // Systems springt zwischen den Tabs, und ein geteilter Link oeffnet den
  // richtigen.
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get("tab");
  const tab: "heute" | "woche" | "einkauf" =
    tabParam === "woche" || tabParam === "einkauf" ? tabParam : "heute";
  function setTab(naechster: "heute" | "woche" | "einkauf") {
    setSearchParams(naechster === "heute" ? {} : { tab: naechster }, { replace: true });
  }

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
    periodLogs,
  );
  const rawPhase = getCyclePhase(phaseId);
  const phase = translatePhase(rawPhase, lang);
  const targets = getNutritionTargets(profile, getLifeStage(profile.lifeStage));
  const rawRecipes = getPhaseRecipes(rawPhase);
  const recipes = rawRecipes.map((r) => translateRecipe(r, lang));
  const shoppingList = getShoppingList(rawRecipes, profile.dietType, targets.scaleFactor, lang);

  // Die Woche wird immer berechnet, nicht erst beim Umschalten: Der Einkauf-Tab
  // braucht dieselben Gerichte, und zweimal rechnen hiesse zweimal die Chance,
  // dass Wochenplan und Wocheneinkauf auseinanderlaufen.
  const woche = useWoche();
  const wochenRezepte = woche.flatMap((tag) => tag.rawRecipes);
  const wochenEinkauf = getShoppingList(wochenRezepte, profile.dietType, targets.scaleFactor, lang);

  function ladeWocheHerunter() {
    const locale = lang === "en" ? enUS : lang === "es" ? esLocale : deLocale;
    const tage = woche.map(({ datum, rawRecipes: rezepte, phaseId: id }) => ({
      label: format(datum, datePattern("EEEE, d. MMM", lang), { locale }),
      phaseLabel: translatePhase(phaseAusId(id), lang).label,
      workout: translateWorkout(
        getWeeklyWorkout(
          getWeekdayIndex(datum),
          profile.trainingDaysPerWeek,
          profile.customExercisesByDay,
          profile.customTitleByDay,
        ),
        lang,
      ),
      recipes: rezepte.map((r) => translateRecipe(r, lang)),
    }));
    const volleListe = [...wochenEinkauf, ...customShoppingItems.map((i) => i.text)];
    downloadTextFile("rhythmus-woche.txt", formatWeeklyExport(tage, volleListe, profile.dietType, lang));
  }

  return (
    <AppScreen
      title={t("Ernährung", lang)}
      greeting={`${phase.label} · ${targets.calorieTarget} ${t("kcal", lang)}`}
    >
      <div className="seg">
        <button className={tab === "heute" ? "on" : ""} onClick={() => setTab("heute")}>
          {t("Heute", lang)}
        </button>
        <button className={tab === "woche" ? "on" : ""} onClick={() => setTab("woche")}>
          {t("Woche", lang)}
        </button>
        <button className={tab === "einkauf" ? "on" : ""} onClick={() => setTab("einkauf")}>
          {t("Einkauf", lang)}
        </button>
      </div>

      {tab === "heute" && (
        <>
          <div className="card">
            <div className="card-h">
              {t("Rezeptideen für heute", lang)}
              <span style={{ color: "var(--purple-text)" }}>
                {targets.calorieTarget} {t("kcal", lang)}
              </span>
            </div>
            {/* Vorher stand hier "Deine Mahlzeiten heute". Das klang nach einem
                Plan, den man einzuhalten hat. Es sind Vorschlaege. */}
            <div className="shelp" style={{ marginTop: -4 }}>
              {t("Vorschläge, kein Plan. Würze nach deinem Geschmack und ergänze, was du magst.", lang)}
            </div>
            {recipes.map((recipe) => (
              <Link
                key={recipe.title}
                to={mitHerkunft(`/rezept/${rawPhase.id}/${recipe.mealType}`, "/ernaehrung")}
                className="row"
                style={{ textDecoration: "none" }}
              >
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
            <h2 className="sec">{phase.ernaehrungKurz}</h2>
            {phaseLebensmittel(rawPhase, profile.dietType).map((item) => (
              <div key={item} style={{ fontSize: 12.5, color: "var(--ink)", lineHeight: 1.8 }}>
                · {t(item, lang)}
              </div>
            ))}
            <div className="hint" style={{ textAlign: "left", marginTop: 10 }}>
              {rezeptHinweis(rawPhase.id, lang)}
            </div>
            <Link
              to={mitHerkunft(`/zyklus/${phase.id}`, "/ernaehrung")}
              className="edit"
              style={{ display: "inline-block", marginTop: 12 }}
            >
              {t("Was über diese Phase bekannt ist →", lang)}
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
                <span style={{ fontSize: 11, color: "var(--muted)", lineHeight: 1.4 }}>{PROTEIN_HINWEIS[lang]}</span>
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
                "Grobe Schätzung auf Basis deiner Angaben – kein medizinischer Rat. Rezeptmengen oben sind bereits darauf skaliert.",
                lang,
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-h">
              {t("Deine eigenen Rezepte", lang)}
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
                  placeholder={t("Zutaten – eine pro Zeile", lang)}
                  rows={4}
                  className="tinput"
                  style={{ marginTop: 10, resize: "vertical" }}
                />
                <textarea
                  value={newSteps}
                  onChange={(e) => setNewSteps(e.target.value)}
                  placeholder={t("Zubereitung – ein Schritt pro Zeile", lang)}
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
                            <ol className="schritte" style={{ fontSize: 12.5, color: "var(--muted)", lineHeight: 1.7 }}>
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

          <LebensphaseFakten
            stage={profile.lifeStage}
            lang={lang}
            themen={["ernaehrung"]}
            titel={`${t("Lebensphase", lang)}: ${lifeStage.label}`}
          />

          {/* Nur, was eine offizielle Stelle als Ergaenzung empfiehlt (Folsaeure,
              Jod, Vitamin D bei fehlender Eigenbildung). Vorher standen hier
              Kreatin, Omega-3, B-Komplex … nach Profil – das widersprach dem
              Grundsatz der Supplementseite "keine Vorbelegung". */}
          <LebensphaseFakten
            stage={profile.lifeStage}
            lang={lang}
            themen={["naehrstoffe", "vitamind", "hormontherapie"]}
            titel={t("Supplemente", lang)}
            kinder={
              <Link to="/supplemente" className="edit" style={{ display: "inline-block", margin: "4px 0 8px" }}>
                {t("Zu deiner Supplement-Liste →", lang)}
              </Link>
            }
          />
        </>
      )}

      {tab === "woche" && (
        <>
          <div className="shelp" style={{ marginTop: 0, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <span>{t("Rezeptideen für die nächsten 7 Tage. Tippe ein Gericht an.", lang)}</span>
            <DownloadButton label={t("Herunterladen", lang)} onClick={ladeWocheHerunter} />
          </div>
          <WochenPlan tage={woche} />
        </>
      )}

      {tab === "einkauf" && (
        <>
          {/* Zwei getrennte Listen statt einer. Vorher stand hier nur der Tagesbedarf,
              und wer fuer die Woche einkaufen wollte, musste ihn sich auf einer anderen
              Seite zusammensuchen. Beide Listen sind vollstaendig — je nachdem, fuer
              welchen Einkauf man losgeht, nimmt man die eine oder die andere. */}
          <EditableShoppingList
            title={t("Einkauf für heute", lang)}
            hint={t("Zutaten für die drei Mahlzeiten von heute.", lang)}
            autoItems={shoppingList}
            customItems={[]}
            onAddCustomItem={addCustomShoppingItem}
            onDeleteCustomItem={deleteCustomShoppingItem}
            hideInput
            lang={lang}
          />

          <EditableShoppingList
            title={t("Einkauf für die ganze Woche", lang)}
            hint={t("Alle sieben Tage zusammengefasst, heute eingeschlossen.", lang)}
            autoItems={wochenEinkauf}
            customItems={[]}
            onAddCustomItem={addCustomShoppingItem}
            onDeleteCustomItem={deleteCustomShoppingItem}
            hideInput
            lang={lang}
          />

          <EditableShoppingList
            title={t("Eigene Produkte", lang)}
            hint={t("Was du selbst hinzufügst, bleibt hier stehen – unabhängig von Tag und Woche.", lang)}
            autoItems={[]}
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
