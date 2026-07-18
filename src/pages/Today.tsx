import { useState } from "react";
import { Link } from "react-router-dom";
import { useAppState } from "../context/AppState";
import { getCycleInfo, getEffectiveCycleParams, getWeekdayIndex, toLocalDateKey } from "../lib/cycle";
import {
  getCyclePhase,
  getGentleAlternativeWorkout,
  getLifeStage,
  getWeeklyWorkout,
  translatePhase,
  translateLifeStage,
  translateWorkout,
} from "../lib/content";
import { t } from "../lib/i18n";
import { ENERGY_LEVELS, ENERGY_EMOJI, ENERGY_LABEL_DE, isLowEnergyStreak } from "../lib/energy";
import { ExerciseLogRow } from "../components/ExerciseLogRow";
import type { EnergyCheckIn } from "../lib/types";

const LOW_ENERGY_STREAK_DAYS = 3;

export default function Today() {
  const {
    profile,
    checkIns,
    addCheckIn,
    todaysCheckIn,
    periodLogs,
    startPeriodToday,
    endPeriodToday,
    undoLastPeriodLog,
    trainingLogs,
    addTrainingSet,
    removeTrainingSet,
    signOut,
  } = useAppState();
  const lang = profile.language;
  const cycleParams = getEffectiveCycleParams(profile.lastPeriodStart, profile.cycleLength, periodLogs);
  const { dayOfCycle, phase: phaseId } = getCycleInfo(
    cycleParams.lastPeriodStart,
    cycleParams.cycleLength,
    new Date(),
    cycleParams.menstruationLength,
  );
  const phase = translatePhase(getCyclePhase(phaseId), lang);
  const activePeriodLog = periodLogs.find((l) => !l.endDate);
  const periodDayNumber = activePeriodLog
    ? Math.max(1, Math.round((Date.now() - new Date(activePeriodLog.startDate).getTime()) / 86_400_000) + 1)
    : 0;
  const lifeStage = translateLifeStage(getLifeStage(profile.lifeStage), lang);
  const now = new Date();
  const todayKey = toLocalDateKey(now);
  const scheduledWorkout = getWeeklyWorkout(getWeekdayIndex(now), profile.trainingDaysPerWeek, profile.customSport);
  const gentleWorkout = getGentleAlternativeWorkout();
  const feelsLow = todaysCheckIn?.level === "niedrig";
  const isAlreadyGentle = scheduledWorkout.title === "Ruhetag" || scheduledWorkout.title === gentleWorkout.title;
  const [showScheduledAnyway, setShowScheduledAnyway] = useState(false);
  const usingGentleWorkout = feelsLow && !isAlreadyGentle && !showScheduledAnyway;
  const rawWorkout = usingGentleWorkout ? gentleWorkout : scheduledWorkout;
  const workout = translateWorkout(rawWorkout, lang);
  const isTrainingDay = scheduledWorkout.title !== "Ruhetag";
  const showLowEnergyHint = isLowEnergyStreak(checkIns, now, LOW_ENERGY_STREAK_DAYS);

  const reminders: string[] = [];
  if (profile.remindEnergyCheckin && !todaysCheckIn) {
    reminders.push(t("Du hast dein Energielevel heute noch nicht eingetragen.", lang));
  }
  if (profile.remindTrainingDay && isTrainingDay) {
    reminders.push(`${t("Heute ist Trainingstag:", lang)} ${workout.title}`);
  }
  if (profile.remindSupplements && lifeStage.supplements.length > 0) {
    reminders.push(`${t("Supplement-Tipp:", lang)} ${lifeStage.supplements[0]}`);
  }

  const today = now.toLocaleDateString(lang === "en" ? "en-US" : "de-DE", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  function checkIn(level: EnergyCheckIn["level"]) {
    addCheckIn({ date: toLocalDateKey(new Date()), level });
  }

  return (
    <div className="mx-auto max-w-md px-5 pb-28 pt-12">
      <div className="flex items-start justify-between">
        <p className="text-sm text-ink-soft">{today}</p>
        <div className="flex items-center gap-3">
          <Link to="/einstellungen" className="text-xs text-ink-soft underline underline-offset-2">
            {t("Einstellungen", lang)}
          </Link>
          <button onClick={() => signOut()} className="text-xs text-ink-soft underline underline-offset-2">
            {t("Abmelden", lang)}
          </button>
        </div>
      </div>
      <h1 className="mt-0.5 font-serif text-3xl text-ink">
        {t("Hallo", lang)}{profile.name ? `, ${profile.name}` : ""}.
      </h1>

      <div
        className="mt-6 rounded-2xl border border-ink/8 p-5"
        style={{ backgroundColor: phase.colorSoft }}
      >
        <div className="flex items-center justify-between">
          <span
            className="rounded-md px-3 py-1 text-xs font-semibold tracking-wide text-accent-ink"
            style={{ backgroundColor: phase.color }}
          >
            {phase.label}
          </span>
          <span className="text-xs text-ink-soft">{t("Tag", lang)} {dayOfCycle} · {lifeStage.label}</span>
        </div>
        <p className="mt-3 text-ink">{phase.trainingFokus}</p>
      </div>

      <section className="mt-4">
        {activePeriodLog ? (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-ink/8 bg-surface p-4">
            <p className="text-sm text-ink">
              {t("Tag", lang)} {periodDayNumber} {t("deiner Periode", lang)}
            </p>
            <button
              onClick={() => endPeriodToday()}
              className="shrink-0 rounded-lg border border-ink/15 px-3.5 py-2 text-xs font-medium text-ink transition-colors active:opacity-80"
            >
              {t("Periode heute beendet", lang)}
            </button>
          </div>
        ) : (
          <button
            onClick={() => startPeriodToday()}
            className="w-full rounded-2xl border border-ink/8 bg-surface py-3.5 text-sm font-medium text-ink transition-colors active:opacity-80"
          >
            {t("Periode beginnt heute", lang)}
          </button>
        )}
        {periodLogs.length > 0 && (
          <button onClick={() => undoLastPeriodLog()} className="mt-1.5 text-xs text-ink-soft underline underline-offset-2">
            {t("Letzten Eintrag rückgängig machen", lang)}
          </button>
        )}
      </section>

      {reminders.length > 0 && (
        <section className="mt-4">
          <div className="rounded-2xl border border-ink/8 bg-surface p-4">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{t("Erinnerungen", lang)}</h2>
            <ul className="mt-2 space-y-1.5 text-sm text-ink">
              {reminders.map((r) => (
                <li key={r}>· {r}</li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="mt-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">{t("Heutiges Training", lang)} · {workout.title}</h2>

        {usingGentleWorkout && (
          <div className="mt-2 rounded-2xl border border-accent/30 bg-accent/10 p-3.5">
            <p className="text-sm text-ink">
              {t("Du fühlst dich heute schwächer — hier ein sanfterer Vorschlag.", lang)}
            </p>
            <button onClick={() => setShowScheduledAnyway(true)} className="mt-1.5 text-xs text-accent">
              {t("Trotzdem geplantes Training zeigen", lang)}
            </button>
          </div>
        )}

        <div className="mt-2 rounded-2xl border border-ink/8 bg-surface p-4">
          <div className="space-y-3">
            {workout.exercises.map((ex, i) => {
              const rawName = rawWorkout.exercises[i].name;
              const entry = trainingLogs.find((l) => l.date === todayKey && l.exerciseName === rawName);
              return (
                <ExerciseLogRow
                  key={rawName}
                  exercise={ex}
                  loggedSets={entry?.sets ?? []}
                  onAddSet={(set) => addTrainingSet(todayKey, rawName, set)}
                  onRemoveSet={(idx) => removeTrainingSet(todayKey, rawName, idx)}
                  lang={lang}
                />
              );
            })}
          </div>
          <p className="mt-3 text-sm text-ink-soft">{phase.intensityNote}</p>
        </div>
      </section>

      {showLowEnergyHint && (
        <section className="mt-4">
          <div className="rounded-2xl border border-accent/30 bg-accent/10 p-4">
            <p className="text-sm text-ink">
              {t("Deine Energie war die letzten 3 Tage niedrig.", lang)}
            </p>
            <p className="mt-1 text-sm text-ink-soft">
              {t("Erwäge, deine Trainingsintensität für ein paar Tage zu reduzieren.", lang)}
            </p>
            <Link to="/einstellungen" className="mt-2 inline-block text-sm text-accent">
              {t("Trainingsintensität anpassen →", lang)}
            </Link>
          </div>
        </section>
      )}

      <section className="mt-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">{t("Ernährung heute", lang)}</h2>
        <div className="mt-2 rounded-2xl border border-ink/8 bg-surface p-4">
          <p className="text-ink">{phase.ernaehrungFokus}</p>
          <ul className="mt-2 space-y-1 text-sm text-ink-soft">
            {phase.lebensmittel.slice(0, 3).map((item) => (
              <li key={item}>· {item}</li>
            ))}
          </ul>
          <Link to={`/zyklus/${phase.id}`} className="mt-3 inline-block text-sm text-accent">
            {t("Rezepte & Einkaufsliste ansehen →", lang)}
          </Link>
        </div>
      </section>

      <section className="mt-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">{t("Wie ist deine Energie heute?", lang)}</h2>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {ENERGY_LEVELS.map((level) => {
            const active = todaysCheckIn?.level === level;
            return (
              <button
                key={level}
                onClick={() => checkIn(level)}
                className={`flex flex-col items-center gap-1 rounded-2xl border py-4 transition-colors ${
                  active ? "border-accent bg-accent/10" : "border-ink/8 bg-surface"
                }`}
              >
                <span className="text-xl">{ENERGY_EMOJI[level]}</span>
                <span className="text-xs font-medium text-ink">{t(ENERGY_LABEL_DE[level], lang)}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
