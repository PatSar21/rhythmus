import { useState } from "react";
import { addMonths, eachDayOfInterval, endOfMonth, format, getDay, isSameDay, startOfMonth } from "date-fns";
import { de, enUS, es } from "date-fns/locale";
import { Link } from "react-router-dom";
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
  translatePhase,
  translateRecipe,
  translateWorkout,
} from "../lib/content";
import { getRecipeTitle, mealLabel } from "../lib/nutrition";
import { SubPage } from "../components/AppScreen";
import { t, datePattern } from "../lib/i18n";
import { ENERGY_EMOJI, findCheckIn } from "../lib/energy";
import type { Language, MealType, PeriodLog } from "../lib/types";
import { usePhaseAm } from "../components/useWoche";

const WEEKDAYS_DE = ["M", "D", "M", "D", "F", "S", "S"];
const WEEKDAYS_EN = ["M", "T", "W", "T", "F", "S", "S"];
const PHASE_CLASS: Record<string, string> = {
  menstruation: "mens",
  follikel: "foll",
  ovulation: "ovul",
  luteal: "lute",
};
/** Kuerzel je Phase: die Phase haengt im Kalender nicht allein an der Farbe.
 *  M/F/O/L passen in allen drei Sprachen (Menstruación, Folicular, Ovulación, Lútea). */
const PHASE_LETTER: Record<string, string> = { menstruation: "M", follikel: "F", ovulation: "O", luteal: "L" };
const PHASE_LEGEND: { id: string; label: string }[] = [
  { id: "menstruation", label: "Menstruation" },
  { id: "follikel", label: "Follikelphase" },
  { id: "ovulation", label: "Ovulation" },
  { id: "luteal", label: "Lutealphase" },
];
const MEAL_EMOJI: Record<MealType, string> = { fruehstueck: "🥐", mittag: "🍝", abendessen: "🍽" };

export default function CalendarPage() {
  const { profile, checkIns, periodLogs, addPeriodLog, updatePeriodLog, deletePeriodLog } = useAppState();
  const lang = profile.language;
  const locale = lang === "en" ? enUS : lang === "es" ? es : de;
  const weekdays = lang === "en" ? WEEKDAYS_EN : WEEKDAYS_DE;
  const [monthCursor, setMonthCursor] = useState(new Date());
  const [selected, setSelected] = useState(new Date());
  const [showAddForm, setShowAddForm] = useState(false);
  const [addStart, setAddStart] = useState(toLocalDateKey(new Date()));
  const [addEnd, setAddEnd] = useState("");

  const monthStart = startOfMonth(monthCursor);
  const days = eachDayOfInterval({ start: monthStart, end: endOfMonth(monthCursor) });
  const leadingBlanks = (getDay(monthStart) + 6) % 7;

  const cycleParams = getEffectiveCycleParams(profile.lastPeriodStart, profile.cycleLength, periodLogs);
  const selectedInfo = getCycleInfo(
    cycleParams.lastPeriodStart,
    cycleParams.cycleLength,
    selected,
    cycleParams.menstruationLength,
    periodLogs,
  );
  const phaseAm = usePhaseAm();
  const selectedRawPhase = getCyclePhase(selectedInfo.phase);
  const selectedPhase = translatePhase(selectedRawPhase, lang);
  const selectedCheckIn = findCheckIn(checkIns, selected);
  const selectedWorkout = translateWorkout(
    getWeeklyWorkout(
      getWeekdayIndex(selected),
      profile.trainingDaysPerWeek,
      profile.customExercisesByDay,
      profile.customTitleByDay,
    ),
    lang,
  );
  // Saison hängt vom ausgewählten Tag ab, nicht vom heutigen Datum – sonst zeigen vergangene
  // Tage aus einer anderen Jahreszeit fälschlich die aktuellen Rezepte.
  const selectedRecipes = getTagesMenue(selected, phaseAm).map((r) => translateRecipe(r, lang));

  return (
    <SubPage
      backTo="/zyklus"
      backLabel={t("← Zurück", lang)}
      title={t("Kalender", lang)}
      action={
        <Link to="/woche" className="edit">
          {t("Wochenübersicht", lang)}
        </Link>
      }
    >
      <div className="card">
        <div className="card-h">
          <span
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              color: "var(--darkpurple)",
              textTransform: "none",
              letterSpacing: 0,
              fontSize: 13,
            }}
          >
            <button
              onClick={() => setMonthCursor((d) => addMonths(d, -1))}
              style={{ background: "none", border: "none", cursor: "pointer", color: "var(--muted)", fontFamily: "inherit" }}
              aria-label={t("Vorheriger Monat", lang)}
            >
              ‹
            </button>
            <span className="capitalize">{format(monthCursor, datePattern("MMMM yyyy", lang), { locale })}</span>
            <button
              onClick={() => setMonthCursor((d) => addMonths(d, 1))}
              style={{ background: "none", border: "none", cursor: "pointer", color: "var(--muted)", fontFamily: "inherit" }}
              aria-label={t("Nächster Monat", lang)}
            >
              ›
            </button>
          </span>
          <span style={{ color: "var(--purple-text)" }}>
            Ø {cycleParams.cycleLength} {t("Tage", lang)}
          </span>
        </div>

        <div className="cal">
          {weekdays.map((w, i) => (
            <div key={i} className="lbl">
              {w}
            </div>
          ))}
          {Array.from({ length: leadingBlanks }).map((_, i) => (
            <div key={`b-${i}`} />
          ))}
          {days.map((day) => {
            const info = getCycleInfo(
              cycleParams.lastPeriodStart,
              cycleParams.cycleLength,
              day,
              cycleParams.menstruationLength,
              periodLogs,
            );
            const fertile = isInFertileWindow(
              cycleParams.lastPeriodStart,
              cycleParams.cycleLength,
              day,
              cycleParams.menstruationLength,
            );
            const isSelected = isSameDay(day, selected);
            const isToday = isSameDay(day, new Date());
            return (
              <button
                key={day.toISOString()}
                onClick={() => setSelected(day)}
                className={`d ${PHASE_CLASS[info.phase]} ${isSelected || isToday ? "today" : ""} ${fertile ? "fert" : ""}`}
                data-ph={PHASE_LETTER[info.phase]}
                aria-label={[
                  format(day, datePattern("EEEE, d. MMMM", lang), { locale }),
                  t(PHASE_LEGEND.find((p) => p.id === info.phase)?.label ?? "", lang),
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

        <div className="legend callegend" style={{ marginTop: 12, justifyContent: "flex-start" }}>
          {PHASE_LEGEND.map((p) => (
            <span key={p.id}>
              <b className={`sw ${PHASE_CLASS[p.id]}`}>{PHASE_LETTER[p.id]}</b>
              {t(p.label, lang)}
            </span>
          ))}
          <span>
            <b className="sw lute fert" aria-hidden="true" />
            {t("Fruchtbares Fenster", lang)}
          </span>
          <span>
            {ENERGY_EMOJI.niedrig} {ENERGY_EMOJI.ok} {ENERGY_EMOJI.gut} {t("Energie-Verlauf", lang)}
          </span>
        </div>
      </div>

      <div className="card" style={{ background: selectedPhase.colorSoft }}>
        <div className="card-h">
          <span style={{ color: "var(--darkpurple)", textTransform: "none", letterSpacing: 0, fontSize: 13 }}>
            {format(selected, datePattern("EEEE, d. MMMM", lang), { locale })}
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
            {selectedCheckIn && <span>{ENERGY_EMOJI[selectedCheckIn.level]}</span>}
            <span
              style={{ background: selectedPhase.color, color: "#fff", borderRadius: 6, padding: "3px 8px", fontSize: 9 }}
            >
              {selectedPhase.label}
            </span>
          </span>
        </div>

        <h2 className="sec">{selectedPhase.ernaehrungKurz}</h2>

        <div className="row">
          <div className="dot ic-blue">💪</div>
          <div className="t">
            <b>{selectedWorkout.title}</b>
          </div>
        </div>
        {selectedWorkout.exercises.map((ex) => (
          <div key={ex.name} className="row">
            <div className="t">
              <b style={{ fontWeight: 500 }}>{ex.name}</b>
            </div>
            <div className="meta">
              {ex.sets} × {ex.reps}
            </div>
          </div>
        ))}

        {selectedRecipes.map((recipe) => (
          <div key={recipe.title} className="row">
            <div className="dot ic-orange">{MEAL_EMOJI[recipe.mealType]}</div>
            <div className="t">
              <b>{getRecipeTitle(recipe, profile.dietType)}</b>
              <span>{mealLabel(recipe.mealType, lang)}</span>
            </div>
          </div>
        ))}

        <Link
          to={`/zyklus/${selectedPhase.id}?date=${toLocalDateKey(selected)}`}
          className="addset"
          style={{ display: "block", textAlign: "center", textDecoration: "none" }}
        >
          {t("Rezepte & Einkaufsliste für diesen Tag ansehen →", lang)}
        </Link>
      </div>

      <div className="card">
        <div className="card-h">
          {t("Periode bearbeiten", lang)}
          {!showAddForm && (
            <button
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
          {t("Vergangene oder laufende Periodentage nachtragen oder korrigieren.", lang)}
        </div>

        {showAddForm && (
          <div className="fieldwrap" style={{ marginBottom: 12 }}>
            <div className="fieldgrid">
              <div className="field">
                <label>{t("Start", lang)}</label>
                <input
                  type="date"
                  value={addStart}
                  onChange={(e) => setAddStart(e.target.value)}
                  max={toLocalDateKey(new Date())}
                />
              </div>
              <div className="field">
                <label>{t("Ende (optional)", lang)}</label>
                <input
                  type="date"
                  value={addEnd}
                  onChange={(e) => setAddEnd(e.target.value)}
                  max={toLocalDateKey(new Date())}
                />
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <button
                className="savebig"
                style={{ margin: 0, padding: 11, fontSize: 13 }}
                onClick={() => {
                  addPeriodLog(addStart, addEnd === "" ? null : addEnd);
                  setShowAddForm(false);
                }}
              >
                {t("Speichern", lang)}
              </button>
              <button className="optbtn" style={{ padding: 11 }} onClick={() => setShowAddForm(false)}>
                {t("Abbrechen", lang)}
              </button>
            </div>
          </div>
        )}

        {periodLogs.length === 0 && !showAddForm && (
          <p style={{ fontSize: 13, color: "var(--muted)" }}>{t("Noch keine Periode eingetragen.", lang)}</p>
        )}
        {[...periodLogs]
          .sort((a, b) => b.startDate.localeCompare(a.startDate))
          .map((log) => (
            <PeriodLogRow key={log.id} log={log} lang={lang} onUpdate={updatePeriodLog} onDelete={deletePeriodLog} />
          ))}
      </div>
    </SubPage>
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
        <div className="dot ic-coral">🩸</div>
        <div className="t">
          <b>
            {format(parseLocalDateKey(log.startDate), datePattern("d. MMM", lang), { locale })}
            {" – "}
            {log.endDate ? format(parseLocalDateKey(log.endDate), datePattern("d. MMM", lang), { locale }) : t("läuft noch", lang)}
          </b>
        </div>
        <button
          className="edit"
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
    <div className="fieldwrap" style={{ marginBottom: 10 }}>
      <div className="fieldgrid">
        <div className="field">
          <label>{t("Start", lang)}</label>
          <input type="date" value={start} onChange={(e) => setStart(e.target.value)} max={toLocalDateKey(new Date())} />
        </div>
        <div className="field">
          <label>{t("Ende (optional)", lang)}</label>
          <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} max={toLocalDateKey(new Date())} />
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 12, alignItems: "center" }}>
        <button
          className="savebig"
          style={{ margin: 0, padding: 11, fontSize: 13 }}
          onClick={() => {
            onUpdate(log.id, { startDate: start, endDate: end === "" ? null : end });
            setEditing(false);
          }}
        >
          {t("Speichern", lang)}
        </button>
        <button className="optbtn" style={{ padding: 11 }} onClick={() => setEditing(false)}>
          {t("Abbrechen", lang)}
        </button>
        <button className="danger" style={{ marginLeft: "auto" }} onClick={() => onDelete(log.id)}>
          {t("Löschen", lang)}
        </button>
      </div>
    </div>
  );
}
