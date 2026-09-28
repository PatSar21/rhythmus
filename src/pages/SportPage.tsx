import { useState } from "react";
import { addDays, startOfWeek } from "date-fns";
import { useAppState } from "../context/AppState";
import { getCycleInfo, getEffectiveCycleParams, getWeekdayIndex, toLocalDateKey } from "../lib/cycle";
import {
  getCyclePhase,
  getLifeStage,
  isPlainRestDay,
  buildWeeklyPlan,
  translatePhase,
  translateLifeStage,
  translateWorkout,
} from "../lib/content";
import { downloadTextFile, formatWorkoutPlanExport } from "../lib/download";
import { ExerciseLogRow } from "../components/ExerciseLogRow";
import { AppScreen } from "../components/AppScreen";
import { sportEmoji } from "../lib/emoji";
import { FocusList } from "../components/FocusList";
import { PhaseFakten } from "../components/PhaseFakten";
import { t } from "../lib/i18n";
import type { Exercise } from "../lib/types";
import { SourceNote } from "../components/Sources";

const WEEKDAY_LABELS_DE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const WEEKDAY_LABELS_EN = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const WEEKDAY_LABELS_ES = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"];
const TINTS = ["ic-coral", "ic-orange", "ic-purple", "ic-blue"];

/** Passendes Emoji zum Trainingstitel – rein dekorativ, wie im Design-System. */
function workoutEmoji(title: string): string {
  const s = title.toLowerCase();
  if (s.includes("ruhetag")) return "😴";
  if (s.includes("kraft") || s.includes("strength")) return "💪";
  if (s.includes("cardio") || s.includes("zone") || s.includes("hiit")) return "🏃";
  if (s.includes("mobility") || s.includes("yoga") || s.includes("erholung")) return "🧘";
  return "🤸";
}

export default function SportPage() {
  const { profile, saveProfile, periodLogs, trainingLogs, addTrainingSet, removeTrainingSet, completedWorkouts, toggleWorkoutDone } =
    useAppState();
  const lang = profile.language;
  const weekdayLabels =
    lang === "en" ? WEEKDAY_LABELS_EN : lang === "es" ? WEEKDAY_LABELS_ES : WEEKDAY_LABELS_DE;
  const lifeStage = translateLifeStage(getLifeStage(profile.lifeStage), lang);
  const cycleParams = getEffectiveCycleParams(profile.lastPeriodStart, profile.cycleLength, periodLogs);
  const { phase: phaseId } = getCycleInfo(
    cycleParams.lastPeriodStart,
    cycleParams.cycleLength,
    new Date(),
    cycleParams.menstruationLength,
    periodLogs,
  );
  const phase = translatePhase(getCyclePhase(phaseId), lang);
  const todayIndex = getWeekdayIndex(new Date());
  const [openDay, setOpenDay] = useState<number>(todayIndex);
  const [editingDay, setEditingDay] = useState<number | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftExercises, setDraftExercises] = useState<Exercise[]>([]);
  const weekPlan = buildWeeklyPlan(profile.trainingDaysPerWeek, profile.customExercisesByDay, profile.customTitleByDay);
  const workouts = weekPlan.map((w) => translateWorkout(w, lang));
  const monday = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekDateKeys = Array.from({ length: 7 }, (_, i) => toLocalDateKey(addDays(monday, i)));
  // Gezählt wird, was ausdrücklich abgehakt wurde.
  const daysLogged = weekDateKeys.filter((k) => completedWorkouts.includes(k)).length;

  function loggedSets(dayIndex: number): number {
    return weekPlan[dayIndex].exercises.reduce((sum, ex) => {
      const entry = trainingLogs.find((l) => l.date === weekDateKeys[dayIndex] && l.exerciseName === ex.name);
      return sum + (entry?.sets.length ?? 0);
    }, 0);
  }

  function startEditing(dayIndex: number, currentTitle: string, currentExercises: Exercise[]) {
    setDraftTitle(profile.customExercisesByDay[dayIndex].length > 0 ? currentTitle : "");
    setDraftExercises(currentExercises.map((ex) => ({ ...ex })));
    setEditingDay(dayIndex);
  }

  function saveEdits(dayIndex: number) {
    const cleaned = draftExercises.map((ex) => ({ ...ex, name: ex.name.trim() })).filter((ex) => ex.name.length > 0);
    const nextExercisesByDay = profile.customExercisesByDay.map((day, i) => (i === dayIndex ? cleaned : day));
    const nextTitleByDay = profile.customTitleByDay.map((title, i) => (i === dayIndex ? draftTitle.trim() : title));
    saveProfile({ ...profile, customExercisesByDay: nextExercisesByDay, customTitleByDay: nextTitleByDay });
    setEditingDay(null);
  }

  function resetToDefault(dayIndex: number) {
    const nextExercisesByDay = profile.customExercisesByDay.map((day, i) => (i === dayIndex ? [] : day));
    const nextTitleByDay = profile.customTitleByDay.map((title, i) => (i === dayIndex ? "" : title));
    saveProfile({ ...profile, customExercisesByDay: nextExercisesByDay, customTitleByDay: nextTitleByDay });
    setEditingDay(null);
  }

  return (
    <AppScreen
      title={t("Training", lang)}
      greeting={`${t("Diese Woche", lang)} · ${daysLogged} / ${profile.trainingDaysPerWeek}`}
    >
      {/* Vorher stand hier je Phase eine Intensitaetsanweisung ("Volumen runter",
          "heute schwere Saetze"). Eine randomisierte Studie von 2026 fand keinen
          Vorteil phasenbasierten Trainings – jetzt steht hier, was bekannt ist. */}
      <div className="card" style={{ background: phase.colorSoft, paddingBottom: 4 }}>
        <div className="card-h">
          <span style={{ background: phase.color, color: "#fff", borderRadius: 6, padding: "4px 9px", fontSize: 9 }}>
            {phase.label}
          </span>
        </div>
        <p style={{ fontSize: 12.5, lineHeight: 1.55, color: "var(--ink)" }}>
          {t("Dein Wochenplan bleibt, wie du ihn eingestellt hast – unabhängig von der Zyklusphase.", lang)}
        </p>
      </div>
      <PhaseFakten phase={phase.id} lang={lang} themen={["training"]} />

      <div className="card">
        <div className="card-h">
          {/* Vorher "Dein Trainingsfokus in Kernjahre" – grammatisch schief bei
              jedem der vier Labels. Der Doppelpunkt loest das ohne Beugung. */}
          {t("Trainingsfokus", lang)}: {lifeStage.label}
        </div>
        <FocusList items={getLifeStage(profile.lifeStage).sport} icon={sportEmoji} lang={lang} />
      </div>

      <div className="card">
        <div className="card-h">
          {t("Wochenplan", lang)}
          <button
            className="edit"
            onClick={() => downloadTextFile("rhythmus-trainingsplan.txt", formatWorkoutPlanExport(weekPlan, lang))}
          >
            {t("Herunterladen", lang)}
          </button>
        </div>

        {workouts.map((workout, i) => {
          const isOpen = openDay === i;
          const isToday = todayIndex === i;
          const dayHasLogs = weekPlan[i].exercises.some((ex) =>
            trainingLogs.some((l) => l.date === weekDateKeys[i] && l.exerciseName === ex.name && l.sets.length > 0),
          );
          const isRestDay = weekPlan[i].title === "Ruhetag" || weekPlan[i].exercises.length === 0;
          const restOnly = isRestDay && isPlainRestDay(weekPlan[i]);
          return (
            <div key={`${i}-${workout.title}`}>
              <div className="row" style={i === 6 ? { borderBottom: "none" } : undefined}>
                <div className={`dot ${isRestDay ? "" : TINTS[i % TINTS.length]}`} style={isRestDay ? { background: "var(--sand)" } : undefined}>
                  {workoutEmoji(weekPlan[i].title)}
                </div>
                <button
                  className="t"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    background: "none",
                    border: "none",
                    padding: 0,
                    fontFamily: "inherit",
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                  onClick={() => setOpenDay(isOpen ? -1 : i)}
                >
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <b>{workout.title}</b>
                    <span style={isToday ? { color: "var(--coral-text)", fontWeight: 700 } : undefined}>
                      {weekdayLabels[i]}
                      {isToday ? ` · ${t("heute", lang)}` : ""}
                      {dayHasLogs ? ` · ${loggedSets(i)} ${t(loggedSets(i) === 1 ? "Satz" : "Sätze", lang)}` : ""}
                    </span>
                  </span>
                  <span className="meta">{isOpen ? "−" : "+"}</span>
                </button>
                {!isRestDay && (
                  <button
                    className={`donebox ${completedWorkouts.includes(weekDateKeys[i]) ? "on" : ""}`}
                    onClick={() => toggleWorkoutDone(weekDateKeys[i])}
                    aria-label={t("Training als erledigt markieren", lang)}
                    title={t("Training als erledigt markieren", lang)}
                  >
                    ✓
                  </button>
                )}
              </div>

              {isOpen && editingDay !== i && (
                <div style={{ padding: "12px 0 16px" }}>
                  {/* Am Ruhetag gibt es nichts zu protokollieren. Vorher stand hier
                      "Kein Training – optional leichter Spaziergang · 1 Sätze · frei"
                      samt "+ Satz protokollieren". Eigene Uebungen machen den Tag
                      zum Trainingstag (isRestDay faellt dann weg). */}
                  {restOnly ? (
                    <p style={{ fontSize: 12.5, color: "var(--muted)" }}>
                      {t("Ruhetag – Regeneration zählt auch. Ein Spaziergang tut gut, protokollieren musst du nichts.", lang)}
                    </p>
                  ) : (
                    workout.exercises.map((ex, j) => {
                      const rawName = weekPlan[i].exercises[j].name;
                      const dateKey = weekDateKeys[i];
                      const entry = trainingLogs.find((l) => l.date === dateKey && l.exerciseName === rawName);
                      return (
                        <div
                          key={rawName}
                          style={j > 0 ? { marginTop: 16, paddingTop: 14, borderTop: "1px solid var(--line)" } : undefined}
                        >
                          <ExerciseLogRow
                            exercise={ex}
                            loggedSets={entry?.sets ?? []}
                            onAddSet={(set) => addTrainingSet(dateKey, rawName, set)}
                            onRemoveSet={(idx) => removeTrainingSet(dateKey, rawName, idx)}
                            lang={lang}
                          />
                        </div>
                      );
                    })
                  )}
                  <div style={{ display: "flex", gap: 14, marginTop: 12 }}>
                    <button className="edit" onClick={() => startEditing(i, workout.title, workout.exercises)}>
                      {t("Übungen bearbeiten", lang)}
                    </button>
                    {profile.customExercisesByDay[i].length > 0 && (
                      <button
                        className="edit"
                        style={{ color: "var(--muted)" }}
                        onClick={() => resetToDefault(i)}
                      >
                        {t("Standardplan wiederherstellen", lang)}
                      </button>
                    )}
                  </div>
                </div>
              )}

              {isOpen && editingDay === i && (
                <div className="fieldwrap" style={{ margin: "12px 0 16px" }}>
                  <div className="field">
                    <label>{t("Sportart / Überschrift für diesen Tag", lang)}</label>
                    <input
                      type="text"
                      value={draftTitle}
                      onChange={(e) => setDraftTitle(e.target.value)}
                      placeholder={t("z. B. Yoga, Schwimmen, Fußball …", lang)}
                    />
                  </div>
                  {draftExercises.map((ex, j) => (
                    <div key={j} style={{ display: "flex", gap: 6, marginTop: 8, alignItems: "center" }}>
                      <input
                        type="text"
                        value={ex.name}
                        onChange={(e) =>
                          setDraftExercises((prev) => prev.map((d, k) => (k === j ? { ...d, name: e.target.value } : d)))
                        }
                        placeholder={t("Übungsname", lang)}
                        className="tinput"
                        style={{ flex: 1, minWidth: 0 }}
                      />
                      <input
                        type="number"
                        min={1}
                        value={ex.sets}
                        onChange={(e) =>
                          setDraftExercises((prev) =>
                            prev.map((d, k) => (k === j ? { ...d, sets: Number(e.target.value) } : d)),
                          )
                        }
                        className="tinput"
                        style={{ width: 52, flexShrink: 0 }}
                      />
                      <input
                        type="text"
                        value={ex.reps}
                        onChange={(e) =>
                          setDraftExercises((prev) => prev.map((d, k) => (k === j ? { ...d, reps: e.target.value } : d)))
                        }
                        placeholder={t("Wdh.", lang)}
                        className="tinput"
                        style={{ width: 72, flexShrink: 0 }}
                      />
                      <button
                        className="rm"
                        style={{ marginLeft: 0 }}
                        onClick={() => setDraftExercises((prev) => prev.filter((_, k) => k !== j))}
                        aria-label={t("Übung entfernen", lang)}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  <button
                    className="addset"
                    onClick={() => setDraftExercises((prev) => [...prev, { name: "", sets: 3, reps: "10 Wdh." }])}
                  >
                    {t("+ Übung hinzufügen", lang)}
                  </button>
                  <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                    <button className="savebig" style={{ margin: 0, padding: 11, fontSize: 13 }} onClick={() => saveEdits(i)}>
                      {t("Speichern", lang)}
                    </button>
                    <button className="optbtn" style={{ padding: 11 }} onClick={() => setEditingDay(null)}>
                      {t("Abbrechen", lang)}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="hint" style={{ textAlign: "left", padding: "0 2px 8px" }}>
        {t("Wie intensiv du trainierst, entscheidest du. Bei niedriger Energie schlägt „Heute“ eine sanftere Einheit vor.", lang)}
      </div>
      <SourceNote topic="training" />
    </AppScreen>
  );
}
