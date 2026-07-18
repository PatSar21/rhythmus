import { useState } from "react";
import { addDays, startOfWeek } from "date-fns";
import { useAppState } from "../context/AppState";
import { getCycleInfo, getEffectiveCycleParams, getWeekdayIndex, toLocalDateKey } from "../lib/cycle";
import { getCyclePhase, getLifeStage, buildWeeklyPlan, translatePhase, translateLifeStage, translateWorkout } from "../lib/content";
import { downloadTextFile, formatWorkoutPlanExport } from "../lib/download";
import { DownloadButton } from "../components/DownloadButton";
import { ExerciseLogRow } from "../components/ExerciseLogRow";
import { t } from "../lib/i18n";

const WEEKDAY_LABELS_DE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const WEEKDAY_LABELS_EN = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

export default function SportPage() {
  const { profile, periodLogs, trainingLogs, addTrainingSet, removeTrainingSet } = useAppState();
  const lang = profile.language;
  const weekdayLabels = lang === "en" ? WEEKDAY_LABELS_EN : WEEKDAY_LABELS_DE;
  const lifeStage = translateLifeStage(getLifeStage(profile.lifeStage), lang);
  const cycleParams = getEffectiveCycleParams(profile.lastPeriodStart, profile.cycleLength, periodLogs);
  const { phase: phaseId } = getCycleInfo(
    cycleParams.lastPeriodStart,
    cycleParams.cycleLength,
    new Date(),
    cycleParams.menstruationLength,
  );
  const phase = translatePhase(getCyclePhase(phaseId), lang);
  const todayIndex = getWeekdayIndex(new Date());
  const [openDay, setOpenDay] = useState<number>(todayIndex);
  const weekPlan = buildWeeklyPlan(profile.trainingDaysPerWeek, profile.customSport);
  const workouts = weekPlan.map((w) => translateWorkout(w, lang));
  const monday = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekDateKeys = Array.from({ length: 7 }, (_, i) => toLocalDateKey(addDays(monday, i)));

  return (
    <div className="mx-auto max-w-md px-5 pb-28 pt-12">
      <h1 className="font-serif text-3xl text-ink">{t("Sport", lang)}</h1>
      <p className="mt-1 text-sm text-ink-soft">
        {t("Jeder Wochentag hat sein eigenes Training, angepasst an", lang)} {lifeStage.label.toLowerCase()} {t("und deine Zyklusphase.", lang)}
      </p>

      <div className="mt-5 rounded-2xl border border-ink/8 p-4" style={{ backgroundColor: phase.colorSoft }}>
        <span className="rounded-md px-2.5 py-0.5 text-xs font-semibold text-accent-ink" style={{ backgroundColor: phase.color }}>
          {phase.label}
        </span>
        <p className="mt-2 text-sm text-ink">{phase.intensityNote}</p>
      </div>

      <section className="mt-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">
          {t("Dein Trainingsfokus in", lang)} {lifeStage.label.toLowerCase()}
        </h2>
        <ul className="mt-2 space-y-2">
          {lifeStage.sport.map((item) => (
            <li key={item} className="rounded-2xl border border-ink/8 bg-surface p-3.5 text-sm text-ink">
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">{t("Wochenplan", lang)}</h2>
          <DownloadButton
            label={t("Herunterladen", lang)}
            onClick={() => downloadTextFile("rhythmus-trainingsplan.txt", formatWorkoutPlanExport(weekPlan, lang))}
          />
        </div>
        <div className="mt-2 flex flex-col gap-2">
          {workouts.map((workout, i) => {
            const isOpen = openDay === i;
            const isToday = todayIndex === i;
            const dayHasLogs = weekPlan[i].exercises.some((ex) =>
              trainingLogs.some((l) => l.date === weekDateKeys[i] && l.exerciseName === ex.name && l.sets.length > 0),
            );
            return (
              <div
                key={`${i}-${workout.title}`}
                className={`rounded-2xl border p-4 ${isToday ? "border-accent bg-accent/5" : "border-ink/8 bg-surface"}`}
              >
                <button
                  onClick={() => setOpenDay(isOpen ? -1 : i)}
                  className="flex w-full items-center justify-between text-left"
                >
                  <span className="flex items-center gap-2.5">
                    <span className={`w-8 text-sm font-semibold ${isToday ? "text-accent" : "text-ink-soft"}`}>
                      {weekdayLabels[i]}
                    </span>
                    <span className="text-sm font-medium text-ink">{workout.title}</span>
                    {dayHasLogs && <span className="text-xs text-accent" title={t("Protokolliert", lang)}>✓</span>}
                  </span>
                  <span className="text-ink-soft">{isOpen ? "–" : "+"}</span>
                </button>
                {isOpen && (
                  <div className="mt-3 space-y-3 border-t border-ink/10 pt-3">
                    {workout.exercises.map((ex, j) => {
                      const rawName = weekPlan[i].exercises[j].name;
                      const dateKey = weekDateKeys[i];
                      const entry = trainingLogs.find((l) => l.date === dateKey && l.exerciseName === rawName);
                      return (
                        <ExerciseLogRow
                          key={rawName}
                          exercise={ex}
                          loggedSets={entry?.sets ?? []}
                          onAddSet={(set) => addTrainingSet(dateKey, rawName, set)}
                          onRemoveSet={(idx) => removeTrainingSet(dateKey, rawName, idx)}
                          lang={lang}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-ink-soft">
          {t("Intensität an die Zyklusphase anpassen — siehe Hinweis oben.", lang)}
        </p>
      </section>
    </div>
  );
}
