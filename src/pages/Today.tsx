import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { addDays, format, startOfWeek } from "date-fns";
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
  buildWeeklyPlan,
  getCyclePhase,
  getGentleAlternativeWorkout,
  getLifeStage,
  getWeeklyWorkout,
  translateLifeStage,
  isPlainRestDay,
  translatePhase,
  translateWorkout,
} from "../lib/content";
import { t, datePattern, formatRelativeDays } from "../lib/i18n";
import { getNutritionTargets } from "../lib/nutrition";
import { ENERGY_LEVELS, ENERGY_LABEL_DE, isLowEnergyStreak } from "../lib/energy";
import { UebungsListe } from "../components/UebungsListe";
import { Icon, type IconName } from "../components/icons";
import { useToast } from "../components/Toast";
import { OHNE_PERIODE_STIL, einheitIcon, geschaetzteDauer, phaseStil } from "../lib/phaseStil";
import { OHNE_PERIODE_ARTIKEL, OHNE_TEXTE, ohnePeriode } from "../lib/ohnePeriode";
import { berechnePrognose, naechsterEisprung, tageBis } from "../lib/prognose";
import { spanneRelativ } from "../lib/prognoseText";
import { PERI_TEXTE, istPeri, zyklenUnruhig } from "../lib/perimenopause";
import { NEUIGKEITEN, NEU_UI, neuWeg, neuZeigen } from "../lib/neuigkeiten";
import { rueckmeldungLink } from "../lib/rueckmeldung";
import { mitHerkunft } from "../lib/herkunft";
import { Capacitor } from "@capacitor/core";

declare const __APP_VERSION__: string;
import { laeuftNoch } from "../lib/experimente";
import { ExperimentHeute } from "../components/ExperimentHeute";
import { AppScreen } from "../components/AppScreen";
import type { EnergyCheckIn } from "../lib/types";
import { SourceNote } from "../components/Sources";
import { UpdateHinweis } from "../components/UpdateHinweis";
import { baueListe, meineListe } from "../lib/supplementList";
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
    doneExercises,
    toggleExerciseDone,
    supplementOverrides,
    customSupplements,
    symptomLogs,
    experimente,
    session,
  } = useAppState();
  const lang = profile.language;
  const cycleParams = getEffectiveCycleParams(profile.lastPeriodStart, profile.cycleLength, periodLogs, profile.periodLength);
  const { dayOfCycle, phase: phaseId } = getCycleInfo(
    cycleParams.lastPeriodStart,
    cycleParams.cycleLength,
    new Date(),
    cycleParams.menstruationLength,
    periodLogs,
  );
  const rawPhase = getCyclePhase(phaseId);
  const phase = translatePhase(rawPhase, lang);
  const { daysUntilNextPeriod, daysUntilOvulation } = getOvulationPrediction(
    cycleParams.lastPeriodStart,
    cycleParams.cycleLength,
    new Date(),
    cycleParams.menstruationLength,
  );
  const activePeriodLog = periodLogs.find((l) => !l.endDate);
  // Seit 1.8.0: Spanne aus den eigenen Zyklen statt eines festen Datums.
  const prognose = berechnePrognose(periodLogs, cycleParams.lastPeriodStart, cycleParams.cycleLength);
  const periodeText =
    prognose.art === "spanne"
      ? prognose.spaeterAlsSonst
        ? t("später als in deinen letzten Zyklen", lang)
        : spanneRelativ(prognose.periode, lang)
      : formatRelativeDays(daysUntilNextPeriod, lang);
  const eisprungText =
    istPeri(profile.lifeStage) && zyklenUnruhig(prognose)
      ? PERI_TEXTE[lang].eisprungUnsicher
      : prognose.art === "spanne"
        ? spanneRelativ(naechsterEisprung(prognose), lang)
        : formatRelativeDays(daysUntilOvulation, lang);
  // Der Knopf ist nur rund um den erwarteten Beginn der auffaellige Hauptknopf.
  // Mitten im Zyklus las sich "Periode beginnt heute" wie eine Aussage der App.
  const periodDue =
    (prognose.art === "spanne" ? tageBis(prognose.periode.frueh) <= 3 : daysUntilNextPeriod <= 3) || dayOfCycle <= 5;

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
  // Ohne Periode gibt es keinen Zyklus, keinen Eisprung und keine Vorschau "vor der Periode".
  const ohne = ohnePeriode(profile);
  const ohneTx = OHNE_TEXTE[lang];
  const zeigeVorschau =
    !ohne &&
    musterVorschau !== null && !activePeriodLog && daysUntilNextPeriod <= musterVorschau.fenster.breite + 2;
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
  const [zeigeNeu, setZeigeNeu] = useState(() => neuZeigen(session?.user.created_at));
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


  function checkIn(level: EnergyCheckIn["level"]) {
    addCheckIn({ date: toLocalDateKey(new Date()), level });
  }

  const toast = useToast();
  const stil = ohne ? OHNE_PERIODE_STIL : phaseStil(phaseId);
  const symptomeHeute = (symptomLogs.find((l) => l.date === todayKey)?.symptoms ?? []).length;
  const locale = lang === "en" ? enUS : lang === "es" ? es : de;

  // Uebungsliste zum Abhaken. Sind alle abgehakt, gilt die Einheit als erledigt –
  // derselbe Merker wie bisher, damit Wochenzaehler und Kalender stimmen.
  const heuteErledigt = doneExercises[todayKey] ?? [];
  const rohNamen = rawWorkout.exercises.map((e) => e.name);
  const anzahlErledigt = rohNamen.filter((n) => heuteErledigt.includes(n)).length;
  const alleErledigt = rohNamen.length > 0 && anzahlErledigt === rohNamen.length;
  const vorher = useRef(alleErledigt);
  useEffect(() => {
    if (alleErledigt && !vorher.current && !isTodayDone && !restOnly) {
      void toggleWorkoutDone(todayKey);
      toast(t("Einheit geschafft 💪", lang));
    }
    vorher.current = alleErledigt;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alleErledigt]);

  function periodeBeenden() {
    void endPeriodToday();
    toast(t("Periode beendet ✓", lang), () => void undoLastPeriodLog());
  }
  function periodeEintragen() {
    void startPeriodToday();
    toast(t("Periode eingetragen ✓", lang), () => void undoLastPeriodLog());
  }

  const ENERGIE_ICON: Record<EnergyCheckIn["level"], IconName> = { niedrig: "moon", ok: "cloud", gut: "sun" };

  const kacheln: { icon: IconName; klasse: string; wert: string; label: string; to: string }[] = [
    {
      icon: "bolt",
      klasse: "ic-orange",
      wert: todaysCheckIn ? t(ENERGY_LABEL_DE[todaysCheckIn.level], lang) : "–",
      label: t("Energielevel", lang),
      to: "/zyklus?tab=verlauf",
    },
    ohne
      ? {
          icon: "doc",
          klasse: "ic-purple",
          wert: String(symptomeHeute),
          label: ohneTx.kachelSymptome,
          to: "/zyklus?tab=symptome",
        }
      : {
          icon: "ovu",
          klasse: "ic-purple",
          wert: eisprungText,
          label: t("Eisprung (errechnet)", lang),
          to: "/zyklus",
        },
    {
      icon: "dumbbell",
      klasse: "ic-blue",
      wert: `${weekDaysLogged} / ${profile.trainingDaysPerWeek}`,
      label: t("Workouts diese Woche", lang),
      to: "/sport",
    },
    {
      icon: "bowl",
      klasse: "ic-lila",
      wert: String(nutritionTargets.calorieTarget),
      label: t("kcal-Ziel", lang),
      to: "/ernaehrung",
    },
  ];

  return (
    <AppScreen
      title={t("Heute", lang)}
      greeting={`${t("Hallo", lang)}${profile.name ? ` ${profile.name}` : ""} 👋`}
    >
      {/* Hinweis auf eine neuere Fassung. Steht ueber allem anderen, weil er
          sonst unter dem Tagesinhalt verschwindet — aber als wegwischbares Band,
          nicht als Dialog. */}
      <UpdateHinweis lang={lang} />

      {/* Ohne Periode: derselbe Platz, aber ohne Zyklustag, Phase und Periodenknopf. */}
      {ohne ? (
        <section className="phasehero" style={{ background: stil.hero, color: stil.schrift }} aria-label={ohneTx.heroTag}>
          <div className="ring" />
          <div className="ring2" />
          <div className="day">{ohneTx.heroTag}</div>
          <div className="phase">
            {profile.lifeStage === "menopause" ? translateLifeStage(getLifeStage(profile.lifeStage), lang).label : ohneTx.heroTitel}
          </div>
          <div className="desc">{ohneTx.heroText}</div>
          <div className="hero-fuss">
            <Link to={mitHerkunft(`/themen/${OHNE_PERIODE_ARTIKEL}`, "/")} className="hero-btn" style={{ color: stil.farbe, textDecoration: "none" }}>
              {ohneTx.heroLink} →
            </Link>
          </div>
        </section>
      ) : (
      /* Phasen-Hero mit Periodenstatus (Handoff v4: die Periodenkarte ist hier hineingewandert) */
      <section className="phasehero" style={{ background: stil.hero, color: stil.schrift }} aria-label={t("Heute im Zyklus", lang)}>
        <div className="ring" />
        <div className="ring2" />
        <div className="day">
          {t("Zyklustag", lang)} {dayOfCycle}
        </div>
        <div className="phase">{phase.label}</div>
        <div className="desc">{phase.kurz}</div>
        <div className="hero-fuss">
          <span>
            {activePeriodLog
              ? `${t("Periode läuft seit", lang)} ${format(parseLocalDateKey(activePeriodLog.startDate), datePattern("d. MMMM", lang), { locale })}`
              : periodDue
                ? `${t("Nächste Periode", lang)}: ${periodeText}`
                : t("Hat sie früher begonnen? Einfach eintragen.", lang)}
          </span>
          {activePeriodLog ? (
            <button type="button" className="hero-btn" style={{ color: stil.farbe }} onClick={periodeBeenden}>
              {t("Periode beendet", lang)}
            </button>
          ) : (
            <button type="button" className="hero-btn" style={{ color: stil.farbe }} onClick={periodeEintragen}>
              {t("Periode eintragen", lang)}
            </button>
          )}
        </div>
      </section>
      )}

      {zeigeNeu && (
        <div className="card neu-karte">
          <div className="card-h">
            {NEU_UI[lang].titel}
            <button type="button" className="neu-weg" onClick={() => { neuWeg(); setZeigeNeu(false); }}>
              {NEU_UI[lang].weg}
            </button>
          </div>
          {NEUIGKEITEN.filter((n) => !n.nurPeri || istPeri(profile.lifeStage)).map((n) => (
            <Link key={n.id} to={mitHerkunft(n.ziel, "/")} className="neu-zeile">
              <span>
                <b>{n.text[lang][0]}</b>
                <span>{n.text[lang][1]}</span>
              </span>
              <Icon name="chevron" size={16} className="chev" />
            </Link>
          ))}
          <a className="mythos-link" href={rueckmeldungLink(lang, __APP_VERSION__, Capacitor.getPlatform())}>
            {NEU_UI[lang].rueck} →
          </a>
        </div>
      )}

      {/* Energie-Check-in */}
      <div className="card">
        <div className="card-h">{t("Wie ist deine Energie heute?", lang)}</div>
        <div className="energie">
          {ENERGY_LEVELS.map((level) => (
            <button
              key={level}
              type="button"
              className={`energie-btn ${todaysCheckIn?.level === level ? "on" : ""}`}
              aria-pressed={todaysCheckIn?.level === level}
              onClick={() => checkIn(level)}
            >
              <Icon name={ENERGIE_ICON[level]} size={18} /> {t(ENERGY_LABEL_DE[level], lang)}
            </button>
          ))}
        </div>
        {showLowEnergyHint && (
          <div className="infobox">
            {t("Deine Energie war die letzten 3 Tage niedrig.", lang)}{" "}
            <Link to="/einstellungen#training" style={{ color: "var(--coral)", fontWeight: 700 }}>
              {t("Trainingsintensität anpassen →", lang)}
            </Link>
          </div>
        )}
      </div>

      {/* Laufende eigene Experimente: die Frage des Tages */}
      {experimente
        .filter((e) => laeuftNoch(e, buildCycleHistory(periodLogs).cycles))
        .map((e) => (
          <div key={e.id} className="card">
            <div className="card-h">
              {t("Dein Experiment", lang)}
              <Link to="/experimente" className="edit">
                {t("Details", lang)}
              </Link>
            </div>
            <b className="exp-titel">{e.frage}</b>
            <ExperimentHeute e={e} />
          </div>
        ))}

      {/* Erst NACH dem eigenen Check-in: Stuende der Hinweis "oefter Niedrig"
          ueber der Frage nach der Energie, faerbte er genau die Einschaetzung,
          die er auswertet. */}
      {zeigeVorschau && musterVorschau && todaysCheckIn && (
        <div className="card">
          <div className="card-h">{AUS_DEINEN_EINTRAEGEN[lang]}</div>
          <div className="row" style={{ borderBottom: "none" }}>
            <div className="dot ic-purple">
              <Icon name="bolt" />
            </div>
            <div className="t">
              <span style={{ fontSize: "0.875rem", lineHeight: 1.5, color: "var(--ink)" }}>
                {vorschauSatz(musterVorschau, daysUntilNextPeriod, lang)}
              </span>
            </div>
          </div>
          <div className="hint" style={{ textAlign: "left", paddingLeft: 2 }}>
            {KEINE_DIAGNOSE[lang]}
          </div>
        </div>
      )}

      {/* Kennzahlen, jede fuehrt zu ihrem Bereich */}
      <div className="mgrid">
        {kacheln.map((k) => (
          <Link key={k.label} to={k.to} className="metric">
            <div className={`ic ${k.klasse}`}>
              <Icon name={k.icon} />
            </div>
            <div className="val">{k.wert}</div>
            <div className="lbl">{k.label}</div>
          </Link>
        ))}
      </div>

      {reminders.length > 0 && (
        <div className="card">
          <div className="card-h">{t("Erinnerungen", lang)}</div>
          {reminders.map((r) => (
            <div key={r} className="row">
              <div className="dot ic-orange">
                <Icon name="bell" />
              </div>
              <div className="t">
                <b>{r}</b>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Heutiges Training */}
      <div className="card">
        <div className="card-h">
          {t("Heutiges Training", lang)}
          <Link to="/sport?bearbeiten=1" className="edit">
            {t("Anpassen", lang)}
          </Link>
        </div>
        <div className="einheit-kopf">
          <div className="dot ic-blue">
            <Icon name={einheitIcon(rawWorkout.title, restOnly)} />
          </div>
          <div>
            <b>{workout.title}</b>
            {!restOnly && workout.exercises.length > 0 && (
              <span>
                {workout.exercises.length} {t("Übungen", lang)} · ~{geschaetzteDauer(rawWorkout.exercises)} {t("Min", lang)} ·{" "}
                {anzahlErledigt} {t("erledigt", lang)}
              </span>
            )}
          </div>
        </div>

        {usingGentleWorkout && (
          <div className="infobox" style={{ marginBottom: 12 }}>
            {t("Du fühlst dich heute schwächer – hier ein sanfterer Vorschlag.", lang)}{" "}
            <button type="button" className="edit" onClick={() => setShowScheduledAnyway(true)}>
              {t("Trotzdem geplantes Training zeigen", lang)}
            </button>
          </div>
        )}

        {workout.exercises.length === 0 || restOnly ? (
          <p style={{ fontSize: "0.875rem", color: "var(--muted-2)", margin: "4px 0 0" }}>{t("Heute ist Ruhetag – Regeneration zählt auch.", lang)}</p>
        ) : (
          <>
            <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={rohNamen.length} aria-valuenow={anzahlErledigt}>
              <i style={{ width: `${rohNamen.length ? (anzahlErledigt / rohNamen.length) * 100 : 0}%` }} />
            </div>
            <UebungsListe
              uebungen={workout.exercises}
              rohNamen={rohNamen}
              datum={todayKey}
              erledigt={heuteErledigt}
              onToggle={(roh) => toggleExerciseDone(todayKey, roh)}
              trainingLogs={trainingLogs}
              onAddSet={(roh, set) => addTrainingSet(todayKey, roh, set)}
              onRemoveSet={(roh, idx) => removeTrainingSet(todayKey, roh, idx)}
              lang={lang}
            />
            <button type="button" className={`donebar ${isTodayDone ? "on" : ""}`} onClick={() => toggleWorkoutDone(todayKey)}>
              <span className="box">✓</span>
              {isTodayDone ? t("Training erledigt", lang) : t("Training als erledigt markieren", lang)}
            </button>
          </>
        )}
      </div>

      {/* Ernaehrungs-Teaser: beschreibt, was fuer die Phase belegt ist – keine Anweisung */}
      <Link to="/ernaehrung" className="teaser" style={{ background: stil.toenung }}>
        <span className="badge" style={{ background: stil.farbe, color: stil.schrift }}>
          {t("Heute", lang)} · {phase.label}
        </span>
        <b>{phase.ernaehrungKurz}</b>
        <span className="teaser-link">{t("3 Rezeptideen für heute →", lang)}</span>
      </Link>

      <SourceNote topic="zyklus" />
    </AppScreen>
  );
}
