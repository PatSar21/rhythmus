import { Link } from "react-router-dom";
import { addDays, format, isToday } from "date-fns";
import { de, enUS } from "date-fns/locale";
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
import { t } from "../lib/i18n";
import type { CyclePhase } from "../lib/types";

export default function WeeklyPage() {
  const { profile, periodLogs, trainingLogs, customShoppingItems, addCustomShoppingItem, deleteCustomShoppingItem } = useAppState();
  const lang = profile.language;
  const locale = lang === "en" ? enUS : de;
  const lifeStage = getLifeStage(profile.lifeStage);
  const { scaleFactor } = getNutritionTargets(profile, lifeStage);
  const cycleParams = getEffectiveCycleParams(profile.lastPeriodStart, profile.cycleLength, periodLogs);

  const today = new Date();
  const dayInfos = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(today, i);
    const info = getCycleInfo(cycleParams.lastPeriodStart, cycleParams.cycleLength, date, cycleParams.menstruationLength);
    const rawPhase = getCyclePhase(info.phase);
    const phase = translatePhase(rawPhase, lang);
    const rawWorkout = getWeeklyWorkout(getWeekdayIndex(date), profile.trainingDaysPerWeek, profile.customSport);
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
      label: `${isToday(date) ? t("Heute", lang) : format(date, "EEEE", { locale })}, ${format(date, "d. MMM", { locale })}`,
      phaseLabel: phase.label,
      workout,
      recipes,
    }));
    const fullShoppingList = [...weeklyShoppingList, ...customShoppingItems.map((i) => i.text)];
    const content = formatWeeklyExport(exportDays, fullShoppingList, profile.dietType, lang);
    downloadTextFile("rhythmus-woche.txt", content);
  }

  return (
    <div className="mx-auto max-w-md px-5 pb-28 pt-12">
      <Link to="/kalender" className="text-sm text-ink-soft">
        {t("← Kalender", lang)}
      </Link>
      <div className="mt-4 flex items-center justify-between">
        <h1 className="font-serif text-3xl text-ink">{t("Deine Woche", lang)}</h1>
        <DownloadButton label={t("Herunterladen", lang)} onClick={handleDownload} />
      </div>
      <p className="mt-1 text-sm text-ink-soft">{t("Vorschau auf Training, Mahlzeiten und Einkauf für die nächsten 7 Tage.", lang)}</p>

      <div className="mt-6 flex flex-col gap-3">
        {dayInfos.map(({ date, phase, workout, recipes, loggedSetCount }) => (
          <div
            key={date.toISOString()}
            className="rounded-2xl border p-4"
            style={{
              backgroundColor: phase.colorSoft,
              borderColor: isToday(date) ? phase.color : "rgba(255,255,255,0.08)",
            }}
          >
            <div className="flex items-center justify-between">
              <span className="font-medium text-ink capitalize">
                {isToday(date) ? t("Heute", lang) : format(date, "EEEE", { locale })}
                <span className="ml-1.5 text-xs font-normal text-ink-soft">{format(date, "d. MMM", { locale })}</span>
              </span>
              <span
                className="rounded-md px-2.5 py-0.5 text-xs font-semibold text-accent-ink"
                style={{ backgroundColor: phase.color }}
              >
                {phase.label}
              </span>
            </div>
            <p className="mt-2 text-xs text-ink-soft">
              {t("Training:", lang)} {workout.title}
              {loggedSetCount > 0 && (
                <span className="text-accent"> · ✓ {loggedSetCount} {t("Sätze protokolliert", lang)}</span>
              )}
            </p>
            <div className="mt-2 space-y-1">
              {recipes.map((recipe) => (
                <p key={recipe.title} className="text-sm text-ink">
                  <span className="text-ink-soft">{mealLabel(recipe.mealType, lang)}: </span>
                  {getRecipeTitle(recipe, profile.dietType)}
                </p>
              ))}
            </div>
            <Link to={`/zyklus/${phase.id}`} className="mt-2 inline-block text-sm text-accent">
              {t("Rezepte & Übungen ansehen →", lang)}
            </Link>
          </div>
        ))}
      </div>

      <section className="mt-8">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">{t("Einkaufsliste für die Woche", lang)}</h2>
        <p className="mt-1 text-xs text-ink-soft">
          {distinctPhases.length === 1 ? t("Zusammengefasst aus dieser Phase:", lang) : t("Zusammengefasst aus diesen Phasen:", lang)}{" "}
          {distinctPhases.map((p) => translatePhase(p, lang).label).join(", ")}.
        </p>
        <div className="mt-2">
          <EditableShoppingList
            autoItems={weeklyShoppingList}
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
