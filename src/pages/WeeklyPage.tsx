import { Link } from "react-router-dom";
import { addDays, format, isToday } from "date-fns";
import { de, enUS, es } from "date-fns/locale";
import { useAppState } from "../context/AppState";
import { getCycleInfo, getEffectiveCycleParams, getWeekdayIndex, toLocalDateKey } from "../lib/cycle";
import {
  getCyclePhase,
  getLifeStage,
  getPhaseRecipes,
  getShoppingList,
  getWeeklyWorkout,
  translatePhase,
  translateRecipe,
  translateWorkout,
} from "../lib/content";
import { getNutritionTargets, getRecipeTitle, mealLabel } from "../lib/nutrition";
import { downloadTextFile, formatWeeklyExport } from "../lib/download";
import { DownloadButton } from "../components/DownloadButton";
import { EditableShoppingList } from "../components/EditableShoppingList";
import { SubPage } from "../components/AppScreen";
import { t, datePattern } from "../lib/i18n";
import type { CyclePhase, MealType } from "../lib/types";

const MEAL_EMOJI: Record<MealType, string> = { fruehstueck: "🥐", mittag: "🍝", abendessen: "🍽" };

export default function WeeklyPage() {
  const {
    profile,
    periodLogs,
    trainingLogs,
    customShoppingItems,
    addCustomShoppingItem,
    deleteCustomShoppingItem,
  } = useAppState();
  const lang = profile.language;
  const locale = lang === "en" ? enUS : lang === "es" ? es : de;
  const lifeStage = getLifeStage(profile.lifeStage);
  const { scaleFactor } = getNutritionTargets(profile, lifeStage);
  const cycleParams = getEffectiveCycleParams(profile.lastPeriodStart, profile.cycleLength, periodLogs);

  const today = new Date();
  const dayInfos = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(today, i);
    const info = getCycleInfo(
      cycleParams.lastPeriodStart,
      cycleParams.cycleLength,
      date,
      cycleParams.menstruationLength,
      periodLogs,
    );
    const rawPhase = getCyclePhase(info.phase);
    const phase = translatePhase(rawPhase, lang);
    const rawWorkout = getWeeklyWorkout(
      getWeekdayIndex(date),
      profile.trainingDaysPerWeek,
      profile.customExercisesByDay,
      profile.customTitleByDay,
    );
    const workout = translateWorkout(rawWorkout, lang);
    const rawRecipes = getPhaseRecipes(rawPhase, date);
    const recipes = rawRecipes.map((r) => translateRecipe(r, lang));
    const dateKey = toLocalDateKey(date);
    const loggedSetCount = rawWorkout.exercises.reduce((sum, ex) => {
      const entry = trainingLogs.find((l) => l.date === dateKey && l.exerciseName === ex.name);
      return sum + (entry?.sets.length ?? 0);
    }, 0);
    return { date, rawPhase, phase, workout, recipes, rawRecipes, loggedSetCount };
  });

  const distinctPhases: CyclePhase[] = [];
  for (const d of dayInfos) {
    if (!distinctPhases.find((p) => p.id === d.rawPhase.id)) distinctPhases.push(d.rawPhase);
  }

  const weekRawRecipes = dayInfos.flatMap((d) => d.rawRecipes);
  const weeklyShoppingList = getShoppingList(weekRawRecipes, profile.dietType, scaleFactor, lang);

  function handleDownload() {
    const exportDays = dayInfos.map(({ date, phase, workout, recipes }) => ({
      label: `${isToday(date) ? t("Heute", lang) : format(date, "EEEE", { locale })}, ${format(date, datePattern("d. MMM", lang), { locale })}`,
      phaseLabel: phase.label,
      workout,
      recipes,
    }));
    const fullShoppingList = [...weeklyShoppingList, ...customShoppingItems.map((i) => i.text)];
    downloadTextFile("rhythmus-woche.txt", formatWeeklyExport(exportDays, fullShoppingList, profile.dietType, lang));
  }

  return (
    <SubPage
      backTo="/ernaehrung"
      backLabel={t("← Zurück", lang)}
      title={t("Deine Woche", lang)}
      subtitle={t("Vorschau auf Training, Mahlzeiten und Einkauf für die nächsten 7 Tage.", lang)}
      action={<DownloadButton label={t("Herunterladen", lang)} onClick={handleDownload} />}
    >
      {dayInfos.map(({ date, phase, workout, recipes, loggedSetCount }) => (
        <div key={date.toISOString()} className="card" style={{ background: phase.colorSoft }}>
          <div className="card-h">
            <span
              className="capitalize"
              style={{ color: "var(--darkpurple)", textTransform: "none", letterSpacing: 0, fontSize: 13 }}
            >
              {isToday(date) ? t("Heute", lang) : format(date, "EEEE", { locale })}
              <span style={{ color: "var(--muted)", fontWeight: 500 }}> · {format(date, datePattern("d. MMM", lang), { locale })}</span>
            </span>
            <span style={{ background: phase.color, color: "#fff", borderRadius: 6, padding: "3px 8px", fontSize: 9 }}>
              {phase.label}
            </span>
          </div>

          <div className="row">
            <div className="dot ic-blue">💪</div>
            <div className="t">
              <b>{workout.title}</b>
              {loggedSetCount > 0 && (
                <span style={{ color: "var(--coral)", fontWeight: 600 }}>
                  ✓ {loggedSetCount} {t("Sätze protokolliert", lang)}
                </span>
              )}
            </div>
          </div>

          {recipes.map((recipe) => (
            <div key={recipe.title} className="row">
              <div className="dot ic-orange">{MEAL_EMOJI[recipe.mealType]}</div>
              <div className="t">
                <b>{getRecipeTitle(recipe, profile.dietType)}</b>
                <span>{mealLabel(recipe.mealType, lang)}</span>
              </div>
            </div>
          ))}

          <Link
            to={`/zyklus/${phase.id}?date=${toLocalDateKey(date)}`}
            className="addset"
            style={{ display: "block", textAlign: "center", textDecoration: "none" }}
          >
            {t("Rezepte & Übungen ansehen →", lang)}
          </Link>
        </div>
      ))}

      <div className="shelp">
        {distinctPhases.length === 1
          ? t("Zusammengefasst aus dieser Phase:", lang)
          : t("Zusammengefasst aus diesen Phasen:", lang)}{" "}
        {distinctPhases.map((p) => translatePhase(p, lang).label).join(", ")}.
      </div>
      <EditableShoppingList
        autoItems={weeklyShoppingList}
        customItems={customShoppingItems}
        onAddCustomItem={addCustomShoppingItem}
        onDeleteCustomItem={deleteCustomShoppingItem}
        lang={lang}
      />
    </SubPage>
  );
}
