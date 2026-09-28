import { PROTEIN_HINWEIS } from "../lib/lebensphasenFakten";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { addDays, differenceInCalendarDays, format, startOfWeek } from "date-fns";
import { de, enUS, es } from "date-fns/locale";
import { useAppState } from "../context/AppState";
import {
  getCycleInfo,
  getEffectiveCycleParams,
  getOvulationPrediction,
  getWeekdayIndex,
  parseLocalDateKey,
  toLocalDateKey,
} from "../lib/cycle";
import {
  PHASE_FILL_GRADIENT,
  buildWeeklyPlan,
  getCyclePhase,
  getGentleAlternativeWorkout,
  getLifeStage,
  getWeeklyWorkout,
  isPlainRestDay,
  phaseLebensmittel,
  translatePhase,
  translateWorkout,
} from "../lib/content";
import { t, datePattern, formatRelativeDays } from "../lib/i18n";
import { getNutritionTargets } from "../lib/nutrition";
import { ENERGY_LEVELS, ENERGY_EMOJI, ENERGY_LABEL_DE, isLowEnergyStreak } from "../lib/energy";
import { ExerciseLogRow } from "../components/ExerciseLogRow";
import { AppScreen } from "../components/AppScreen";
import type { EnergyCheckIn } from "../lib/types";
import { SourceNote } from "../components/Sources";
import { UpdateHinweis } from "../components/UpdateHinweis";
import { baueListe, meineListe } from "../lib/supplementList";
import { foodEmoji } from "../lib/emoji";
import { mitHerkunft } from "../lib/herkunft";
import { buildCycleHistory, cycleStats } from "../lib/history";
import { deinMuster } from "../lib/muster";
import { AUS_DEINEN_EINTRAEGEN, KEINE_DIAGNOSE, vorschauSatz } from "../lib/musterText";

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
    completedWorkouts,
    toggleWorkoutDone,
    supplementOverrides,
    customSupplements,
    symptomLogs,
  } = useAppState();
  const lang = profile.language;
  const cycleParams = getEffectiveCycleParams(profile.lastPeriodStart, profile.cycleLength, periodLogs);
  const { dayOfCycle, phase: phaseId } = getCycleInfo(
    cycleParams.lastPeriodStart,
    cycleParams.cycleLength,
    new Date(),
    cycleParams.menstruationLength,
    periodLogs,
  );
  const rawPhase = getCyclePhase(phaseId);
  const phase = translatePhase(rawPhase, lang);
  const { daysUntilNextPeriod } = getOvulationPrediction(
    cycleParams.lastPeriodStart,
    cycleParams.cycleLength,
    new Date(),
    cycleParams.menstruationLength,
  );
  const activePeriodLog = periodLogs.find((l) => !l.endDate);
  // Der Knopf ist nur rund um den erwarteten Beginn der auffaellige Hauptknopf.
  // Mitten im Zyklus las sich "Periode beginnt heute" wie eine Aussage der App.
  const periodDue = daysUntilNextPeriod <= 3 || dayOfCycle <= 5;

  // "Dein Muster" als Vorschau: nur eine bestaetigte Energie-Stelle VOR der
  // Periode, nur bei gleichmaessigem Zyklus (sonst ist "in etwa N Tagen" geraten)
  // und nur, wenn sie in den naechsten Tagen liegt. Beschreibung, kein Rat.
  const musterVorschau = useMemo(() => {
    const { cycles } = buildCycleHistory(periodLogs);
    const stats = cycleStats(cycles);
    if (!stats || (stats.regularity !== "sehr_gleichmaessig" && stats.regularity !== "gleichmaessig")) return null;
    const m = deinMuster(cycles, checkIns, symptomLogs);
    if (m.stand !== "befund") return null;
    return m.befunde.find((b) => b.reihe.art === "energie" && b.fenster.art === "vor") ?? null;
  }, [periodLogs, checkIns, symptomLogs]);
  const zeigeVorschau =
    musterVorschau !== null && !activePeriodLog && daysUntilNextPeriod <= musterVorschau.fenster.breite + 2;
  const periodDayNumber = activePeriodLog
    ? Math.max(1, differenceInCalendarDays(new Date(), parseLocalDateKey(activePeriodLog.startDate)) + 1)
    : 0;
  const nutritionTargets = getNutritionTargets(profile, getLifeStage(profile.lifeStage));
  const now = new Date();
  const todayKey = toLocalDateKey(now);
  const scheduledWorkout = getWeeklyWorkout(
    getWeekdayIndex(now),
    profile.trainingDaysPerWeek,
    profile.customExercisesByDay,
    profile.customTitleByDay,
  );
  const gentleWorkout = getGentleAlternativeWorkout();
  const feelsLow = todaysCheckIn?.level === "niedrig";
  const isAlreadyGentle = scheduledWorkout.title === "Ruhetag" || scheduledWorkout.title === gentleWorkout.title;
  const [showScheduledAnyway, setShowScheduledAnyway] = useState(false);
  const usingGentleWorkout = feelsLow && !isAlreadyGentle && !showScheduledAnyway;
  const rawWorkout = usingGentleWorkout ? gentleWorkout : scheduledWorkout;
  const workout = translateWorkout(rawWorkout, lang);
  const isTrainingDay = scheduledWorkout.title !== "Ruhetag";
  const restOnly = isPlainRestDay(rawWorkout);
  const showLowEnergyHint = isLowEnergyStreak(checkIns, now, LOW_ENERGY_STREAK_DAYS);

  // Trainingstage diese Woche, an denen mindestens ein Satz protokolliert wurde.
  const weekPlan = buildWeeklyPlan(profile.trainingDaysPerWeek, profile.customExercisesByDay, profile.customTitleByDay);
  const monday = startOfWeek(now, { weekStartsOn: 1 });
  // Gezählt wird, was ausdrücklich abgehakt wurde – nicht, wo zufällig ein Satz steht.
  const weekDaysLogged = weekPlan.reduce(
    (count, _rawDay, i) => (completedWorkouts.includes(toLocalDateKey(addDays(monday, i))) ? count + 1 : count),
    0,
  );
  const isTodayDone = completedWorkouts.includes(todayKey);
  const workoutPct = profile.trainingDaysPerWeek
    ? Math.min(100, Math.round((weekDaysLogged / profile.trainingDaysPerWeek) * 100))
    : 0;

  const reminders: string[] = [];
  if (profile.remindEnergyCheckin && !todaysCheckIn) {
    reminders.push(t("Du hast dein Energielevel heute noch nicht eingetragen.", lang));
  }
  if (profile.remindTrainingDay && isTrainingDay) {
    reminders.push(`${t("Heute ist Trainingstag:", lang)} ${workout.title}`);
  }
  // Nur was auf ihrer eigenen Liste steht. Frueher stand hier ein
  // "Supplement-Tipp" aus der Lebensphase (z. B. Kreatin) — genau die
  // Vorbelegung, die die Supplementseite seit 1.5.5 bewusst nicht mehr macht.
  const eigeneSupplemente = meineListe(baueListe(supplementOverrides, customSupplements));
  if (profile.remindSupplements && eigeneSupplemente.length > 0) {
    reminders.push(`${t("Deine Supplemente:", lang)} ${eigeneSupplemente.map((e) => e.name).join(", ")}`);
  }

  const todayLabel = now.toLocaleDateString(
    lang === "en" ? "en-US" : lang === "es" ? "es-ES" : "de-DE",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
    },
  );

  function checkIn(level: EnergyCheckIn["level"]) {
    addCheckIn({ date: toLocalDateKey(new Date()), level });
  }

  return (
    <AppScreen
      title={t("Heute", lang)}
      greeting={`${t("Hallo", lang)}${profile.name ? ` ${profile.name}` : ""} 👋`}
    >
      {/* Hinweis auf eine neuere Fassung. Steht ueber allem anderen, weil er
          sonst unter dem Tagesinhalt verschwindet — aber als wegwischbares Band,
          nicht als Dialog. */}
      <UpdateHinweis lang={lang} />

      {/* Phasen-Hero */}
      <div className="phasehero" style={{ background: PHASE_FILL_GRADIENT[phaseId] }}>
        <div className="ring" />
        <div className="day">
          {t("Zyklustag", lang)} {dayOfCycle}
        </div>
        <div className="phase">{phase.label}</div>
        <div className="desc">{phase.kurz}</div>
      </div>

      {/* Kennzahlen */}
      <div className="mgrid">
        <div className="metric">
          <div className="ic ic-orange">⚡</div>
          <div className="val">{todaysCheckIn ? t(ENERGY_LABEL_DE[todaysCheckIn.level], lang) : "–"}</div>
          <div className="lbl">{t("Energielevel", lang)}</div>
        </div>
        <div className="metric">
          <div className="ic ic-coral">🩸</div>
          <div className="val">
            {activePeriodLog ? `${t("Tag", lang)} ${periodDayNumber}` : `${daysUntilNextPeriod} ${t("Tage", lang)}`}
          </div>
          <div className="lbl">{activePeriodLog ? t("Periode läuft", lang) : t("bis Periode", lang)}</div>
        </div>
        <div className="metric">
          <div className="ic ic-blue">💪</div>
          <div className="val">
            {weekDaysLogged} / {profile.trainingDaysPerWeek}
          </div>
          <div className="lbl">{t("Workouts diese Woche", lang)}</div>
        </div>
        <div className="metric">
          <div className="ic ic-purple">🍽</div>
          <div className="val">{nutritionTargets.calorieTarget}</div>
          <div className="lbl">{t("kcal-Ziel", lang)}</div>
        </div>
      </div>

      {/* Periode */}
      <div className="card">
        <div className="card-h">
          {t("Deine Periode", lang)}
          <span style={{ color: "var(--purple-text)", textTransform: "none", letterSpacing: 0 }}>{todayLabel}</span>
        </div>
        {activePeriodLog ? (
          <>
            <div className="row">
              <div className="dot ic-coral">🩸</div>
              <div className="t">
                <b>
                  {t("Tag", lang)} {periodDayNumber} {t("deiner Periode", lang)}
                </b>
                <span>
                  {t("seit", lang)}{" "}
                  {format(parseLocalDateKey(activePeriodLog.startDate), datePattern("d. MMMM", lang), {
                    locale: lang === "en" ? enUS : lang === "es" ? es : de,
                  })}
                </span>
              </div>
            </div>
            <button className="pbtn ghost" onClick={() => endPeriodToday()}>
              {t("Periode heute beendet", lang)}
            </button>
          </>
        ) : (
          <>
            {!periodDue && (
              <div className="row">
                <div className="dot ic-coral">🩸</div>
                <div className="t">
                  <b>
                    {t("Nächste Periode", lang)}: {formatRelativeDays(daysUntilNextPeriod, lang)}
                  </b>
                  <span>{t("Hat sie früher begonnen? Einfach eintragen.", lang)}</span>
                </div>
              </div>
            )}
            <button className={`pbtn ${periodDue ? "" : "ghost"}`} onClick={() => startPeriodToday()}>
              🩸 {t("Periode eintragen", lang)}
            </button>
          </>
        )}
        {periodLogs.length > 0 && (
          <button className="hint" style={{ width: "100%", background: "none", border: "none", cursor: "pointer" }} onClick={() => undoLastPeriodLog()}>
            {t("Letzten Eintrag rückgängig machen", lang)}
          </button>
        )}
      </div>

      {reminders.length > 0 && (
        <div className="card">
          <div className="card-h">{t("Erinnerungen", lang)}</div>
          {reminders.map((r) => (
            <div key={r} className="row">
              <div className="dot ic-orange">🔔</div>
              <div className="t">
                <b>{r}</b>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Energie-Check-in */}
      <div className="card">
        <div className="card-h">{t("Wie ist deine Energie heute?", lang)}</div>
        <div className="chips">
          {ENERGY_LEVELS.map((level) => (
            <button
              key={level}
              className={`chip ${todaysCheckIn?.level === level ? "on" : ""}`}
              onClick={() => checkIn(level)}
            >
              {ENERGY_EMOJI[level]} {t(ENERGY_LABEL_DE[level], lang)}
            </button>
          ))}
        </div>
        {showLowEnergyHint && (
          <div className="infobox">
            {t("Deine Energie war die letzten 3 Tage niedrig.", lang)}{" "}
            <Link to="/einstellungen" style={{ color: "var(--coral-text)", fontWeight: 700 }}>
              {t("Trainingsintensität anpassen →", lang)}
            </Link>
          </div>
        )}
      </div>

      {/* Erst NACH dem eigenen Check-in: Stuende der Hinweis "oefter Niedrig"
          ueber der Frage nach der Energie, faerbte er genau die Einschaetzung,
          die er auswertet. */}
      {zeigeVorschau && musterVorschau && todaysCheckIn && (
        <div className="card">
          <div className="card-h">{AUS_DEINEN_EINTRAEGEN[lang]}</div>
          <div className="row" style={{ borderBottom: "none" }}>
            <div className="dot ic-purple">⚡</div>
            <div className="t">
              <span style={{ fontSize: 12.5, lineHeight: 1.5, color: "var(--ink)" }}>
                {vorschauSatz(musterVorschau, daysUntilNextPeriod, lang)}
              </span>
            </div>
          </div>
          <div className="hint" style={{ textAlign: "left", paddingLeft: 2 }}>
            {KEINE_DIAGNOSE[lang]}
          </div>
        </div>
      )}

      {/* Heutiges Training */}
      <div className="card">
        <div className="card-h">
          {t("Heutiges Training", lang)}
          <Link to="/sport" className="edit">
            {t("Anpassen", lang)}
          </Link>
        </div>
        <h2 className="sec">{workout.title}</h2>

        {usingGentleWorkout && (
          <div className="infobox" style={{ marginBottom: 12, marginTop: 0 }}>
            {t("Du fühlst dich heute schwächer – hier ein sanfterer Vorschlag.", lang)}{" "}
            <button
              onClick={() => setShowScheduledAnyway(true)}
              style={{ color: "var(--coral-text)", fontWeight: 700, background: "none", border: "none", padding: 0, cursor: "pointer", fontFamily: "inherit", fontSize: 11 }}
            >
              {t("Trotzdem geplantes Training zeigen", lang)}
            </button>
          </div>
        )}

        {workout.exercises.length === 0 || restOnly ? (
          <p style={{ fontSize: 13, color: "var(--muted)" }}>{t("Heute ist Ruhetag – Regeneration zählt auch.", lang)}</p>
        ) : (
          workout.exercises.map((ex, i) => {
            const rawName = rawWorkout.exercises[i].name;
            const entry = trainingLogs.find((l) => l.date === todayKey && l.exerciseName === rawName);
            return (
              <div key={rawName} style={i > 0 ? { marginTop: 18, paddingTop: 16, borderTop: "1px solid var(--line)" } : undefined}>
                <ExerciseLogRow
                  exercise={ex}
                  loggedSets={entry?.sets ?? []}
                  onAddSet={(set) => addTrainingSet(todayKey, rawName, set)}
                  onRemoveSet={(idx) => removeTrainingSet(todayKey, rawName, idx)}
                  lang={lang}
                />
              </div>
            );
          })
        )}

        {workout.exercises.length > 0 && !restOnly && (
          <button className={`donebar ${isTodayDone ? "on" : ""}`} onClick={() => toggleWorkoutDone(todayKey)}>
            <span className="box">✓</span>
            {isTodayDone ? t("Training erledigt", lang) : t("Training als erledigt markieren", lang)}
          </button>
        )}
      </div>

      {/* Ernährung heute */}
      <div className="card">
        <div className="card-h">
          {t("Ernährung heute", lang)}
          <Link to="/ernaehrung" className="edit">
            {t("Alle ansehen", lang)}
          </Link>
        </div>
        <h2 className="sec">{phase.ernaehrungKurz}</h2>
        {phaseLebensmittel(rawPhase, profile.dietType).map((item) => (
          <div key={item} className="row">
            <div className="dot ic-orange">{foodEmoji(item)}</div>
            <div className="t">
              <b>{t(item, lang)}</b>
            </div>
          </div>
        ))}
        <Link to={mitHerkunft(`/zyklus/${rawPhase.id}`, "/")} className="edit" style={{ display: "inline-block", marginTop: 8 }}>
          {t("Was über diese Phase bekannt ist →", lang)}
        </Link>
      </div>

      {/* Tagesziele */}
      <div className="card">
        <div className="card-h">{t("Deine Tagesziele", lang)}</div>
        <div className="goal">
          <div className="gi ic-blue">💪</div>
          <div className="gt">
            <b>{t("Workouts diese Woche", lang)}</b>
            <div className="gbar">
              <i style={{ width: `${workoutPct}%`, background: "linear-gradient(90deg,#1e90ff,#5ac8ff)" }} />
            </div>
          </div>
          <div className="gv">
            {weekDaysLogged} / {profile.trainingDaysPerWeek}
          </div>
        </div>
        <div className="goal">
          <div className="gi ic-orange">🍽</div>
          <div className="gt">
            <b>{t("Kalorien / Tag", lang)}</b>
          </div>
          <div className="gv">{nutritionTargets.calorieTarget} kcal</div>
        </div>
        <div className="goal">
          <div className="gi ic-coral">🫘</div>
          <div className="gt">
            <b>{t("Protein / Tag", lang)}</b>
            <span style={{ fontSize: 11, color: "var(--muted)", lineHeight: 1.4 }}>{PROTEIN_HINWEIS[lang]}</span>
          </div>
          <div className="gv">{nutritionTargets.proteinTargetG} g</div>
        </div>
        <div className="goal">
          <div className="gi ic-purple">📊</div>
          <div className="gt">
            <b>BMI</b>
            <span style={{ fontSize: 11, color: "var(--muted)" }}>{nutritionTargets.bmiCategory}</span>
          </div>
          <div className="gv">{nutritionTargets.bmi.toFixed(1)}</div>
        </div>
      </div>
      <SourceNote topic="zyklus" />
    </AppScreen>
  );
}
