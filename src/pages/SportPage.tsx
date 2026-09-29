import { useState } from "react";
import { useSearchParams } from "react-router-dom";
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
import { AppScreen } from "../components/AppScreen";
import { LebensphaseFakten } from "../components/LebensphaseFakten";
import { PhaseFakten } from "../components/PhaseFakten";
import { UebungsListe } from "../components/UebungsListe";
import { Icon, type IconName } from "../components/icons";
import { useToast } from "../components/Toast";
import { t } from "../lib/i18n";
import { geschaetzteDauer, phaseStil } from "../lib/phaseStil";
import { ALTERNATIVE, VORSCHLAEGE, zerlegeWdh } from "../lib/uebungen";
import type { Exercise } from "../lib/types";
import { SourceNote } from "../components/Sources";

const WEEKDAY_LABELS: Record<string, string[]> = {
  de: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"],
  en: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"],
  es: ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"],
};

/** Symbol je Einheit – rein dekorativ (Handoff v4: dumbbell · run · rest). */
function einheitIcon(title: string, ruhetag: boolean): IconName {
  if (ruhetag) return "rest";
  const s = title.toLowerCase();
  if (s.includes("cardio") || s.includes("zone") || s.includes("hiit") || s.includes("lauf")) return "run";
  return "dumbbell";
}

/** Kleiner Stepper in einer Pille: "− 4 Sätze +". */
function PillenStepper({
  wert,
  min,
  max,
  einheit,
  onChange,
  label,
}: {
  wert: number;
  min: number;
  max: number;
  einheit: string;
  onChange: (n: number) => void;
  label: string;
}) {
  return (
    <div className="pillen-stepper" role="group" aria-label={label}>
      <button type="button" aria-label={`${label} −`} disabled={wert <= min} onClick={() => onChange(Math.max(min, wert - 1))}>
        −
      </button>
      <span>
        {wert} {einheit}
      </span>
      <button type="button" aria-label={`${label} +`} disabled={wert >= max} onClick={() => onChange(Math.min(max, wert + 1))}>
        +
      </button>
    </div>
  );
}

/**
 * Textfeld, das erst beim Verlassen speichert. Sonst schriebe jeder Tastendruck
 * das ganze Profil und plante die Erinnerungen neu.
 */
function SpeicherFeld({ wert, onSpeichern, ...rest }: { wert: string; onSpeichern: (v: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  const [text, setText] = useState(wert);
  const [alt, setAlt] = useState(wert);
  if (wert !== alt) {
    setAlt(wert);
    setText(wert);
  }
  return (
    <input
      {...rest}
      type="text"
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={() => text !== wert && onSpeichern(text)}
      onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
    />
  );
}

export default function SportPage() {
  const {
    profile,
    saveProfile,
    periodLogs,
    trainingLogs,
    addTrainingSet,
    removeTrainingSet,
    completedWorkouts,
    toggleWorkoutDone,
    doneExercises,
    toggleExerciseDone,
    resetExercisesDone,
  } = useAppState();
  const lang = profile.language;
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const lifeStage = translateLifeStage(getLifeStage(profile.lifeStage), lang);
  const cycleParams = getEffectiveCycleParams(profile.lastPeriodStart, profile.cycleLength, periodLogs, profile.periodLength);
  const { phase: phaseId } = getCycleInfo(
    cycleParams.lastPeriodStart,
    cycleParams.cycleLength,
    new Date(),
    cycleParams.menstruationLength,
    periodLogs,
  );
  const phase = translatePhase(getCyclePhase(phaseId), lang);
  const stil = phaseStil(phaseId);
  const todayIndex = getWeekdayIndex(new Date());
  const [tag, setTag] = useState<number>(todayIndex);
  // "Anpassen" auf Heute oeffnet diese Seite direkt im Bearbeitungsmodus.
  const bearbeiten = params.get("bearbeiten") === "1";
  function setBearbeiten(an: boolean) {
    setParams(an ? { bearbeiten: "1" } : {}, { replace: true });
  }
  const [eigeneUebung, setEigeneUebung] = useState("");

  const weekPlan = buildWeeklyPlan(profile.trainingDaysPerWeek, profile.customExercisesByDay, profile.customTitleByDay);
  const workouts = weekPlan.map((w) => translateWorkout(w, lang));
  const monday = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekDateKeys = Array.from({ length: 7 }, (_, i) => toLocalDateKey(addDays(monday, i)));
  const daysLogged = weekDateKeys.filter((k) => completedWorkouts.includes(k)).length;

  const roh = weekPlan[tag];
  const workout = workouts[tag];
  const datumKey = weekDateKeys[tag];
  const ruhetag = roh.title === "Ruhetag" || roh.exercises.length === 0;
  const nurRuhe = ruhetag && isPlainRestDay(roh);
  const saetze = roh.exercises.reduce((s, e) => s + e.sets, 0);
  const eigen = profile.customExercisesByDay[tag].length > 0;

  /** Jede Aenderung speichert sofort und setzt die Haken dieses Tages zurueck (Handoff v4). */
  function speichere(uebungen: Exercise[], titel?: string) {
    saveProfile({
      ...profile,
      customExercisesByDay: profile.customExercisesByDay.map((d, i) => (i === tag ? uebungen : d)),
      customTitleByDay: profile.customTitleByDay.map((x, i) => (i === tag ? (titel ?? (x || roh.title)) : x)),
    });
    resetExercisesDone(datumKey);
  }
  const aendere = (j: number, patch: Partial<Exercise>) =>
    speichere(roh.exercises.map((e, k) => (k === j ? { ...e, ...patch } : e)));

  function zuruecksetzen() {
    saveProfile({
      ...profile,
      customExercisesByDay: profile.customExercisesByDay.map((d, i) => (i === tag ? [] : d)),
      customTitleByDay: profile.customTitleByDay.map((x, i) => (i === tag ? "" : x)),
    });
    resetExercisesDone(datumKey);
  }

  const naechsterVorschlag = VORSCHLAEGE.find((v) => !roh.exercises.some((e) => e.name === v));

  return (
    <AppScreen title={t("Training", lang)} greeting={`${t("Diese Woche", lang)} · ${daysLogged} / ${profile.trainingDaysPerWeek}`}>
      {/* Vorher stand hier je Phase eine Intensitaetsanweisung ("Volumen runter",
          "heute schwere Saetze"). Eine randomisierte Studie von 2026 fand keinen
          Vorteil phasenbasierten Trainings – jetzt steht hier, was bekannt ist. */}
      <div className="card" style={{ background: stil.toenung }}>
        <span className="badge" style={{ background: stil.farbe, color: stil.schrift }}>
          {phase.label}
        </span>
        <p style={{ fontSize: 14, lineHeight: 1.55, color: "var(--ink)", margin: "10px 0 0" }}>
          {t("Dein Wochenplan bleibt, wie du ihn eingestellt hast – unabhängig von der Zyklusphase.", lang)}
        </p>
      </div>

      <div className="card">
        <div className="card-h">
          {t("Deine Woche", lang)}
          <button
            className="edit"
            onClick={() => downloadTextFile("rhythmus-trainingsplan.txt", formatWorkoutPlanExport(weekPlan, lang))}
          >
            {t("Herunterladen", lang)}
          </button>
        </div>
        <div className="wochentage" role="tablist">
          {weekPlan.map((w, i) => {
            const rt = w.title === "Ruhetag" || w.exercises.length === 0;
            const fertig = completedWorkouts.includes(weekDateKeys[i]);
            return (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={tag === i}
                className={`wtag ${tag === i ? "an" : ""} ${i === todayIndex ? "heute" : ""}`}
                onClick={() => {
                  setTag(i);
                  if (bearbeiten) setBearbeiten(false);
                }}
              >
                <span>{WEEKDAY_LABELS[lang][i]}</span>
                {fertig ? <Icon name="check" size={18} strokeWidth={2.4} /> : <Icon name={einheitIcon(w.title, rt)} size={18} />}
              </button>
            );
          })}
        </div>

        <div className="einheit-kopf" style={{ marginTop: 14 }}>
          <div className="dot ic-blue">
            <Icon name={einheitIcon(roh.title, ruhetag)} />
          </div>
          <div>
            <b>{workout.title}</b>
            <span>
              {tag === todayIndex ? t("Heute", lang) : WEEKDAY_LABELS[lang][tag]}
              {!nurRuhe && ` · ${roh.exercises.length} ${t("Übungen", lang)} · ~${geschaetzteDauer(roh.exercises)} ${t("Min", lang)}`}
            </span>
          </div>
        </div>

        <div className="anpassen-zeile">
          <span>{nurRuhe ? t("Ruhetag", lang) : `${roh.exercises.length} ${t("Übungen", lang)} · ${saetze} ${t("Sätze", lang)}`}</span>
          {bearbeiten ? (
            <button
              type="button"
              className="knopf dunkel"
              onClick={() => {
                setBearbeiten(false);
                toast(t("Training gespeichert", lang));
              }}
            >
              {t("Fertig", lang)}
            </button>
          ) : (
            <button type="button" className="knopf rosa" onClick={() => setBearbeiten(true)}>
              {t("Anpassen", lang)}
            </button>
          )}
        </div>

        {bearbeiten ? (
          <div className="bearbeiten">
            <div className="field">
              <label htmlFor="einheit-name">{t("Name der Einheit", lang)}</label>
              <SpeicherFeld
                id="einheit-name"
                wert={profile.customTitleByDay[tag] || (eigen ? "" : roh.title)}
                onSpeichern={(v) => speichere(roh.exercises, v)}
                placeholder={t("z. B. Yoga, Schwimmen, Fußball …", lang)}
              />
            </div>
            {roh.exercises.map((ex, j) => {
              const wdh = zerlegeWdh(ex.reps);
              const alt = ALTERNATIVE[ex.name];
              return (
                <div key={j} className="bearb-uebung">
                  <div className="bearb-zeile">
                    <SpeicherFeld
                      className="tinput"
                      wert={ex.name}
                      aria-label={t("Übungsname", lang)}
                      onSpeichern={(v) => v.trim() && aendere(j, { name: v.trim() })}
                    />
                    {alt && (
                      <button type="button" className="knopf hell" onClick={() => aendere(j, { name: alt })} title={t(alt, lang)}>
                        <Icon name="swap" size={16} /> {t("Tauschen", lang)}
                      </button>
                    )}
                    <button
                      type="button"
                      className="knopf entfernen"
                      aria-label={t("Übung entfernen", lang)}
                      onClick={() => speichere(roh.exercises.filter((_, k) => k !== j))}
                    >
                      <Icon name="close" size={16} />
                    </button>
                  </div>
                  <div className="bearb-stepper">
                    <PillenStepper
                      wert={ex.sets}
                      min={1}
                      max={8}
                      einheit={t(ex.sets === 1 ? "Satz" : "Sätze", lang)}
                      label={t("Sätze", lang)}
                      onChange={(n) => aendere(j, { sets: n })}
                    />
                    {wdh ? (
                      <PillenStepper
                        wert={wdh.zahl}
                        min={1}
                        max={wdh.max}
                        einheit={t(wdh.einheit, lang)}
                        label={t("Wiederholungen", lang)}
                        onChange={(n) => aendere(j, { reps: `${n} ${wdh.einheit}` })}
                      />
                    ) : (
                      <SpeicherFeld
                        className="tinput"
                        style={{ maxWidth: 150 }}
                        wert={ex.reps}
                        aria-label={t("Wiederholungen", lang)}
                        onSpeichern={(v) => aendere(j, { reps: v })}
                      />
                    )}
                  </div>
                </div>
              );
            })}
            <div className="addfield">
              <input
                type="text"
                value={eigeneUebung}
                onChange={(e) => setEigeneUebung(e.target.value)}
                placeholder={t("Eigene Übung", lang)}
                aria-label={t("Eigene Übung", lang)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && eigeneUebung.trim()) {
                    speichere([...roh.exercises, { name: eigeneUebung.trim(), sets: 3, reps: "10 Wdh." }]);
                    setEigeneUebung("");
                  }
                }}
              />
              <button
                type="button"
                disabled={!eigeneUebung.trim()}
                onClick={() => {
                  speichere([...roh.exercises, { name: eigeneUebung.trim(), sets: 3, reps: "10 Wdh." }]);
                  setEigeneUebung("");
                }}
              >
                {t("Hinzufügen", lang)}
              </button>
            </div>
            {naechsterVorschlag && (
              <button type="button" className="addset" onClick={() => speichere([...roh.exercises, { name: naechsterVorschlag, sets: 3, reps: "10 Wdh." }])}>
                {t("+ Vorschlag aus der Übungsliste", lang)}
              </button>
            )}
            {eigen && (
              <button type="button" className="edit" style={{ marginTop: 12, minHeight: 44, color: "var(--muted)" }} onClick={zuruecksetzen}>
                {t("Auf Vorschlag zurücksetzen", lang)}
              </button>
            )}
          </div>
        ) : nurRuhe ? (
          <p style={{ fontSize: 14, color: "var(--muted-2)", margin: "10px 0 0" }}>
            {t("Ruhetag – Regeneration zählt auch. Ein Spaziergang tut gut, protokollieren musst du nichts.", lang)}
          </p>
        ) : (
          <>
            <UebungsListe
              uebungen={workout.exercises}
              rohNamen={roh.exercises.map((e) => e.name)}
              datum={datumKey}
              erledigt={doneExercises[datumKey] ?? []}
              onToggle={(n) => toggleExerciseDone(datumKey, n)}
              trainingLogs={trainingLogs}
              onAddSet={(n, set) => addTrainingSet(datumKey, n, set)}
              onRemoveSet={(n, idx) => removeTrainingSet(datumKey, n, idx)}
              lang={lang}
            />
            <button type="button" className={`donebar ${completedWorkouts.includes(datumKey) ? "on" : ""}`} onClick={() => toggleWorkoutDone(datumKey)}>
              <span className="box">✓</span>
              {completedWorkouts.includes(datumKey) ? t("Training erledigt", lang) : t("Training als erledigt markieren", lang)}
            </button>
          </>
        )}
      </div>

      <PhaseFakten phase={phase.id} lang={lang} themen={["training"]} aufklappbar />

      <LebensphaseFakten
        stage={profile.lifeStage}
        lang={lang}
        themen={["worum", "bewegung", "beckenboden"]}
        titel={`${t("Lebensphase", lang)}: ${lifeStage.label}`}
      />

      <div className="hint" style={{ textAlign: "left", padding: "0 2px 8px" }}>
        {t("Wie intensiv du trainierst, entscheidest du. Bei niedriger Energie schlägt „Heute“ eine sanftere Einheit vor.", lang)}
      </div>
      <SourceNote topic="training" />
    </AppScreen>
  );
}
