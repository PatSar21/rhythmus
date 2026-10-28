import { useState } from "react";
import { Link } from "react-router-dom";
import { addMonths, eachDayOfInterval, endOfMonth, format, getDay, isSameDay, startOfDay, startOfMonth } from "date-fns";
import { de, enUS, es } from "date-fns/locale";
import { useAppState } from "../context/AppState";
import {
  getCycleInfo,
  getEffectiveCycleParams,
  getWeekdayIndex,
  isInFertileWindow,
  parseLocalDateKey,
  toLocalDateKey,
} from "../lib/cycle";
import {
  getCyclePhase,
  getTagesMenue,
  getWeeklyWorkout,
  isPlainRestDay,
  translatePhase,
  translateRecipe,
  translateWorkout,
} from "../lib/content";
import { getRecipeTitle, mealLabel } from "../lib/nutrition";
import { t, datePattern } from "../lib/i18n";
import { ENERGY_LABEL_DE, findCheckIn } from "../lib/energy";
import { mitHerkunft } from "../lib/herkunft";
import { phaseStil } from "../lib/phaseStil";
import { saetzeText } from "./UebungsListe";
import { Icon, type IconName } from "./icons";
import { usePhaseAm } from "./useWoche";
import { OHNE_PERIODE_STIL } from "../lib/phaseStil";
import { OHNE_TEXTE, ohnePeriode } from "../lib/ohnePeriode";
import type { Language, MealType, PeriodLog } from "../lib/types";

const WEEKDAYS: Record<Language, string[]> = {
  de: ["M", "D", "M", "D", "F", "S", "S"],
  en: ["M", "T", "W", "T", "F", "S", "S"],
  es: ["L", "M", "X", "J", "V", "S", "D"],
};
const PHASE_CLASS: Record<string, string> = { menstruation: "mens", follikel: "foll", ovulation: "ovul", luteal: "lute" };
const PHASE_LEGEND: { id: string; label: string }[] = [
  { id: "menstruation", label: "Menstruation" },
  { id: "follikel", label: "Follikelphase" },
  { id: "ovulation", label: "Ovulation" },
  { id: "luteal", label: "Lutealphase" },
];
export const MEAL_ICON: Record<MealType, IconName> = { fruehstueck: "sunrise", mittag: "sun", abendessen: "moon" };
export const MEAL_FARBE: Record<MealType, string> = { fruehstueck: "var(--meal-fruehstueck)", mittag: "var(--blue)", abendessen: "var(--coral-text)" };
const ENERGIE_ICON: Record<string, IconName> = { niedrig: "moon", ok: "cloud", gut: "sun" };

/**
 * Monatskalender als Unter-Tab von "Zyklus" (Handoff v4). Vorher gab es ihn
 * doppelt: als Reiter und als eigene Seite /kalender mit Trainingsplan und
 * Rezepten. Jetzt steht beides hier, die alte Adresse leitet hierher.
 *
 * Erfasste Tage (bis heute) tragen die volle Phasenfarbe, Tage in der Zukunft
 * sind eine Prognose: helle Toenung, gestrichelter Rand. So sieht man, was
 * eingetragen und was nur gerechnet ist.
 */
export function Kalender() {
  const { profile, checkIns, periodLogs, addPeriodLog, updatePeriodLog, deletePeriodLog } = useAppState();
  const lang = profile.language;
  const locale = lang === "en" ? enUS : lang === "es" ? es : de;
  const [monthCursor, setMonthCursor] = useState(new Date());
  const [selected, setSelected] = useState(new Date());
  const [showAddForm, setShowAddForm] = useState(false);
  const [addStart, setAddStart] = useState(toLocalDateKey(new Date()));
  const [addEnd, setAddEnd] = useState("");
  const phaseAm = usePhaseAm();

  const heute = startOfDay(new Date());
  const monthStart = startOfMonth(monthCursor);
  const days = eachDayOfInterval({ start: monthStart, end: endOfMonth(monthCursor) });
  const leadingBlanks = (getDay(monthStart) + 6) % 7;
  const cycleParams = getEffectiveCycleParams(profile.lastPeriodStart, profile.cycleLength, periodLogs, profile.periodLength);
  const infoAm = (d: Date) =>
    getCycleInfo(cycleParams.lastPeriodStart, cycleParams.cycleLength, d, cycleParams.menstruationLength, periodLogs);

  // Ohne Periode: keine errechneten Phasen und kein fruchtbares Fenster, nur eingetragene Blutungen.
  const ohne = ohnePeriode(profile);
  const ohneTx = OHNE_TEXTE[lang];
  const heuteKey = toLocalDateKey(new Date());
  const blutetAm = (d: Date) => {
    const k = toLocalDateKey(d);
    return periodLogs.some((l) => k >= l.startDate && k <= (l.endDate ?? heuteKey));
  };

  const selectedInfo = infoAm(selected);
  const selectedPhase = translatePhase(getCyclePhase(selectedInfo.phase), lang);
  const stil = ohne ? OHNE_PERIODE_STIL : phaseStil(selectedInfo.phase);
  const selectedCheckIn = findCheckIn(checkIns, selected);
  const rawWorkout = getWeeklyWorkout(
    getWeekdayIndex(selected),
    profile.trainingDaysPerWeek,
    profile.customExercisesByDay,
    profile.customTitleByDay,
  );
  const selectedWorkout = translateWorkout(rawWorkout, lang);
  const trainingstag = rawWorkout.title !== "Ruhetag" && !isPlainRestDay(rawWorkout);
  const rezepte = getTagesMenue(selected, phaseAm).map((r) => translateRecipe(r, lang));
  const datumKey = toLocalDateKey(selected);

  return (
    <>
      <div className="card">
        <div className="kal-kopf">
          <div className="kal-monat">
            <button type="button" onClick={() => setMonthCursor((d) => addMonths(d, -1))} aria-label={t("Vorheriger Monat", lang)}>
              ‹
            </button>
            <b className="capitalize">{format(monthCursor, datePattern("MMMM yyyy", lang), { locale })}</b>
            <button type="button" onClick={() => setMonthCursor((d) => addMonths(d, 1))} aria-label={t("Nächster Monat", lang)}>
              ›
            </button>
          </div>
          {!ohne && (
            <span className="kal-schnitt">
              Ø {cycleParams.cycleLength} {t("Tage", lang)}
            </span>
          )}
        </div>

        <div className="cal">
          {WEEKDAYS[lang].map((w, i) => (
            <div key={i} className="lbl">
              {w}
            </div>
          ))}
          {Array.from({ length: leadingBlanks }).map((_, i) => (
            <div key={`b-${i}`} />
          ))}
          {days.map((day) => {
            const info = infoAm(day);
            const fertile = !ohne && isInFertileWindow(cycleParams.lastPeriodStart, cycleParams.cycleLength, day, cycleParams.menstruationLength);
            const blutung = ohne && blutetAm(day);
            const isSelected = isSameDay(day, selected);
            const isToday = isSameDay(day, heute);
            const prognose = !ohne && day > heute;
            const klasse = ohne ? (blutung ? "mens" : "") : PHASE_CLASS[info.phase];
            return (
              <button
                key={day.toISOString()}
                type="button"
                onClick={() => setSelected(day)}
                className={`d ${klasse} ${prognose ? "prognose" : ""} ${isSelected ? "today" : ""} ${isToday ? "heute" : ""} ${fertile ? "fert" : ""}`}
                data-ph={ohne ? (blutung ? "•" : "") : phaseStil(info.phase).kuerzel}
                aria-label={[
                  format(day, datePattern("EEEE, d. MMMM", lang), { locale }),
                  ohne ? (blutung ? t("Blutung", lang) : "") : t(PHASE_LEGEND.find((p) => p.id === info.phase)?.label ?? "", lang),
                  prognose ? t("Prognose", lang) : "",
                  fertile ? t("Fruchtbares Fenster", lang) : "",
                  isToday ? t("heute", lang) : "",
                ]
                  .filter(Boolean)
                  .join(", ")}
                aria-pressed={isSelected}
              >
                {format(day, "d")}
              </button>
            );
          })}
        </div>

        {ohne ? (
          <div className="legend callegend" style={{ marginTop: 14, justifyContent: "flex-start" }}>
            <span>
              <b className="sw mens">•</b>
              {t("Blutung", lang)}
            </span>
          </div>
        ) : (
        <div className="legend callegend" style={{ marginTop: 14, justifyContent: "flex-start" }}>
          {PHASE_LEGEND.map((p) => (
            <span key={p.id}>
              <b className={`sw ${PHASE_CLASS[p.id]}`}>{phaseStil(p.id).kuerzel}</b>
              {t(p.label, lang)}
            </span>
          ))}
          <span>
            <b className="sw prognose-sw" aria-hidden="true" />
            {t("Prognose", lang)}
          </span>
          <span>
            <i className="fert-punkt" aria-hidden="true" />
            {t("Fruchtbares Fenster", lang)}
          </span>
        </div>
        )}
      </div>

      <div className="card" style={{ background: stil.toenung }}>
        <div className="tag-kopf">
          <b>{format(selected, datePattern("EEEE, d. MMMM", lang), { locale })}</b>
          {!ohne && (
            <span className="badge" style={{ background: stil.farbe, color: stil.schrift }}>
              {selectedPhase.label}
            </span>
          )}
        </div>
        {!ohne && <p className="tag-satz">{selectedPhase.ernaehrungKurz}.</p>}
        {selectedCheckIn && (
          <div className="tag-energie">
            <Icon name={ENERGIE_ICON[selectedCheckIn.level]} size={18} /> {t("Energie", lang)}:{" "}
            {t(ENERGY_LABEL_DE[selectedCheckIn.level], lang)}
          </div>
        )}

        {trainingstag && (
          <div className="tag-block">
            <div className="tag-titel">
              <Icon name="dumbbell" size={18} /> {selectedWorkout.title}
            </div>
            {selectedWorkout.exercises.map((ex) => (
              <div key={ex.name} className="tag-zeile">
                <span>{ex.name}</span>
                <b>{saetzeText(ex)}</b>
              </div>
            ))}
          </div>
        )}

        <div className="tag-block">
          {rezepte.map((recipe) => (
            <Link
              key={recipe.title}
              to={mitHerkunft(`/rezept/${ohne ? "jahreszeit" : selectedInfo.phase}/${recipe.mealType}`, "/zyklus?tab=kalender", { date: datumKey })}
              className="tag-zeile tag-rezept"
            >
              <span style={{ color: MEAL_FARBE[recipe.mealType], display: "inline-flex" }}>
                <Icon name={MEAL_ICON[recipe.mealType]} size={18} />
              </span>
              <span>
                {getRecipeTitle(recipe, profile.dietType)}
                <em>{mealLabel(recipe.mealType, lang)}</em>
              </span>
              <Icon name="chevron" size={16} className="chev" />
            </Link>
          ))}
        </div>
        {!ohne && (
          <Link to={mitHerkunft(`/zyklus/${selectedPhase.id}`, "/zyklus?tab=kalender", { date: datumKey })} className="edit" style={{ display: "inline-block", marginTop: 10 }}>
            {t("Rezepte & Einkaufsliste für diesen Tag ansehen →", lang)}
          </Link>
        )}
      </div>

      <div className="card">
        <div className="card-h">
          {ohne ? ohneTx.kalenderTitel : t("Periode bearbeiten", lang)}
          {!showAddForm && (
            <button
              type="button"
              className="edit"
              onClick={() => {
                setAddStart(toLocalDateKey(selected));
                setAddEnd("");
                setShowAddForm(true);
              }}
            >
              {t("+ Nachtragen", lang)}
            </button>
          )}
        </div>
        <div className="shelp" style={{ marginTop: -4 }}>
          {ohne ? ohneTx.kalenderHilfe : t("Vergangene oder laufende Periodentage nachtragen oder korrigieren.", lang)}
        </div>

        {showAddForm && (
          <div className="periode-form">
            <div className="fieldgrid">
              <div className="field">
                <label htmlFor="p-start">{t("Start", lang)}</label>
                <input id="p-start" type="date" value={addStart} onChange={(e) => setAddStart(e.target.value)} max={toLocalDateKey(new Date())} />
              </div>
              <div className="field">
                <label htmlFor="p-ende">{t("Ende (optional)", lang)}</label>
                <input id="p-ende" type="date" value={addEnd} onChange={(e) => setAddEnd(e.target.value)} max={toLocalDateKey(new Date())} />
              </div>
            </div>
            <div className="knopfreihe">
              <button
                type="button"
                className="savebig"
                onClick={() => {
                  void addPeriodLog(addStart, addEnd === "" ? null : addEnd);
                  setShowAddForm(false);
                }}
              >
                {t("Speichern", lang)}
              </button>
              <button type="button" className="optbtn" onClick={() => setShowAddForm(false)}>
                {t("Abbrechen", lang)}
              </button>
            </div>
          </div>
        )}

        {periodLogs.length === 0 && !showAddForm && (
          <p style={{ fontSize: "0.875rem", color: "var(--muted-2)" }}>{ohne ? ohneTx.keineBlutung : t("Noch keine Periode eingetragen.", lang)}</p>
        )}
        {[...periodLogs]
          .sort((a, b) => b.startDate.localeCompare(a.startDate))
          .map((log) => (
            <PeriodLogRow key={log.id} log={log} lang={lang} onUpdate={updatePeriodLog} onDelete={deletePeriodLog} />
          ))}
      </div>
    </>
  );
}

function PeriodLogRow({
  log,
  lang,
  onUpdate,
  onDelete,
}: {
  log: PeriodLog;
  lang: Language;
  onUpdate: (id: string, updates: { startDate: string; endDate: string | null }) => void;
  onDelete: (id: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [start, setStart] = useState(log.startDate);
  const [end, setEnd] = useState(log.endDate ?? "");
  const locale = lang === "en" ? enUS : lang === "es" ? es : de;

  if (!editing) {
    return (
      <div className="row">
        <div className="dot ic-coral">
          <Icon name="drop" />
        </div>
        <div className="t">
          <b>
            {format(parseLocalDateKey(log.startDate), datePattern("d. MMM", lang), { locale })}
            {" – "}
            {log.endDate ? format(parseLocalDateKey(log.endDate), datePattern("d. MMM", lang), { locale }) : t("läuft noch", lang)}
          </b>
        </div>
        <button
          type="button"
          className="edit"
          style={{ minHeight: 44 }}
          onClick={() => {
            setStart(log.startDate);
            setEnd(log.endDate ?? "");
            setEditing(true);
          }}
        >
          {t("Bearbeiten", lang)}
        </button>
      </div>
    );
  }

  return (
    <div className="periode-form">
      <div className="fieldgrid">
        <div className="field">
          <label htmlFor={`s-${log.id}`}>{t("Start", lang)}</label>
          <input id={`s-${log.id}`} type="date" value={start} onChange={(e) => setStart(e.target.value)} max={toLocalDateKey(new Date())} />
        </div>
        <div className="field">
          <label htmlFor={`e-${log.id}`}>{t("Ende (optional)", lang)}</label>
          <input id={`e-${log.id}`} type="date" value={end} onChange={(e) => setEnd(e.target.value)} max={toLocalDateKey(new Date())} />
        </div>
      </div>
      <div className="knopfreihe">
        <button
          type="button"
          className="savebig"
          onClick={() => {
            onUpdate(log.id, { startDate: start, endDate: end === "" ? null : end });
            setEditing(false);
          }}
        >
          {t("Speichern", lang)}
        </button>
        <button type="button" className="optbtn" onClick={() => setEditing(false)}>
          {t("Abbrechen", lang)}
        </button>
        <button type="button" className="danger" style={{ marginLeft: "auto", minHeight: 44 }} onClick={() => onDelete(log.id)}>
          {t("Löschen", lang)}
        </button>
      </div>
    </div>
  );
}
