import { useState } from "react";
import { Link } from "react-router-dom";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  getDay,
  isSameDay,
  startOfMonth,
} from "date-fns";
import { de, enUS, es } from "date-fns/locale";
import { useAppState } from "../context/AppState";
import {
  getCycleInfo,
  getEffectiveCycleParams,
  getOvulationPrediction,
  getPhaseSegments,
  isInFertileWindow,
  parseLocalDateKey,
  toLocalDateKey,
} from "../lib/cycle";
import { CYCLE_PHASES, PHASE_GRADIENT_STOPS, getCyclePhase, translatePhase } from "../lib/content";
import { SYMPTOM_OPTIONS } from "../lib/symptoms";
import { ENERGY_EMOJI, findCheckIn } from "../lib/energy";
import { AppScreen } from "../components/AppScreen";
import { t, formatRelativeDays, datePattern } from "../lib/i18n";
import type { Language, PeriodLog } from "../lib/types";
import { SourceNote } from "../components/Sources";
import { CycleHistory } from "../components/CycleHistory";

const PHASE_ORDER = ["menstruation", "follikel", "ovulation", "luteal"] as const;
const PHASE_CLASS: Record<string, string> = {
  menstruation: "mens",
  follikel: "foll",
  ovulation: "ovul",
  luteal: "lute",
};
const WEEKDAYS_DE = ["M", "D", "M", "D", "F", "S", "S"];
const WEEKDAYS_EN = ["M", "T", "W", "T", "F", "S", "S"];

function CycleRing({
  dayOfCycle,
  cycleLength,
  segments,
}: {
  dayOfCycle: number;
  cycleLength: number;
  segments: ReturnType<typeof getPhaseSegments>;
}) {
  const r = 70;
  const c = 2 * Math.PI * r;
  const gap = 3;
  let offset = 0;
  const arcs = PHASE_ORDER.map((id) => {
    const len = (c * segments[id]) / cycleLength;
    const arc = (
      <circle
        key={id}
        cx={90}
        cy={90}
        r={r}
        fill="none"
        stroke={`url(#ring-${id})`}
        strokeWidth={14}
        strokeDasharray={`${Math.max(len - gap, 0)} ${c - Math.max(len - gap, 0)}`}
        strokeDashoffset={-offset}
        transform="rotate(-90 90 90)"
      />
    );
    offset += len;
    return arc;
  });

  const angle = ((-90 + ((dayOfCycle - 0.5) / cycleLength) * 360) * Math.PI) / 180;
  const mx = 90 + r * Math.cos(angle);
  const my = 90 + r * Math.sin(angle);

  return (
    // Rein schmueckend: Zyklustag und Phase stehen als Text in der Mitte
    // (.ringctr) und werden von dort vorgelesen.
    <svg viewBox="0 0 180 180" width={180} height={180} aria-hidden="true" focusable="false">
      <defs>
        {PHASE_ORDER.map((id) => (
          <linearGradient key={id} id={`ring-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={PHASE_GRADIENT_STOPS[id].start} />
            <stop offset="1" stopColor={PHASE_GRADIENT_STOPS[id].end} />
          </linearGradient>
        ))}
      </defs>
      <circle cx={90} cy={90} r={r} fill="none" stroke="var(--sand)" strokeWidth={14} />
      {arcs}
      <circle cx={mx} cy={my} r={7} fill="#fff" stroke="#4a3b5c" strokeWidth={2.5} />
    </svg>
  );
}

export default function CyclePage() {
  const {
    profile,
    saveProfile,
    periodLogs,
    startPeriodToday,
    endPeriodToday,
    addPeriodLog,
    updatePeriodLog,
    deletePeriodLog,
    symptomLogs,
    toggleSymptom,
    checkIns,
  } = useAppState();
  const lang = profile.language;
  const locale = lang === "en" ? enUS : lang === "es" ? es : de;
  const weekdays = lang === "en" ? WEEKDAYS_EN : WEEKDAYS_DE;
  const [tab, setTab] = useState<"uebersicht" | "kalender" | "symptome" | "verlauf">("uebersicht");
  const [monthCursor, setMonthCursor] = useState(new Date());
  const [selected, setSelected] = useState(new Date());
  const [showAddForm, setShowAddForm] = useState(false);
  const [addStart, setAddStart] = useState(toLocalDateKey(new Date()));
  const [addEnd, setAddEnd] = useState("");

  const cycleParams = getEffectiveCycleParams(profile.lastPeriodStart, profile.cycleLength, periodLogs);
  const { dayOfCycle, phase: currentPhaseId } = getCycleInfo(
    cycleParams.lastPeriodStart,
    cycleParams.cycleLength,
    new Date(),
    cycleParams.menstruationLength,
    periodLogs,
  );
  const currentPhase = translatePhase(getCyclePhase(currentPhaseId), lang);
  const segments = getPhaseSegments(cycleParams.cycleLength, cycleParams.menstruationLength);
  const prediction = getOvulationPrediction(
    cycleParams.lastPeriodStart,
    cycleParams.cycleLength,
    new Date(),
    cycleParams.menstruationLength,
  );
  const activePeriodLog = periodLogs.find((l) => !l.endDate);
  const todayKey = toLocalDateKey(new Date());
  const todaysSymptoms = symptomLogs.find((l) => l.date === todayKey)?.symptoms ?? [];

  const monthStart = startOfMonth(monthCursor);
  const days = eachDayOfInterval({ start: monthStart, end: endOfMonth(monthCursor) });
  const leadingBlanks = (getDay(monthStart) + 6) % 7;
  const selectedInfo = getCycleInfo(
    cycleParams.lastPeriodStart,
    cycleParams.cycleLength,
    selected,
    cycleParams.menstruationLength,
    periodLogs,
  );
  const selectedPhase = translatePhase(getCyclePhase(selectedInfo.phase), lang);
  const selectedCheckIn = findCheckIn(checkIns, selected);

  return (
    <AppScreen
      title={t("Dein Zyklus", lang)}
      greeting={`${t("Zyklustag", lang)} ${dayOfCycle} ${t("von", lang)} ${cycleParams.cycleLength}`}
    >
      <div className="seg">
        <button className={tab === "uebersicht" ? "on" : ""} onClick={() => setTab("uebersicht")}>
          {t("Übersicht", lang)}
        </button>
        <button className={tab === "kalender" ? "on" : ""} onClick={() => setTab("kalender")}>
          {t("Kalender", lang)}
        </button>
        <button className={tab === "symptome" ? "on" : ""} onClick={() => setTab("symptome")}>
          {t("Symptome", lang)}
        </button>
        <button className={tab === "verlauf" ? "on" : ""} onClick={() => setTab("verlauf")}>
          {t("Verlauf", lang)}
        </button>
      </div>

      {tab === "uebersicht" && (
        <>
          <div className="card">
            <div className="ringwrap">
              <CycleRing dayOfCycle={dayOfCycle} cycleLength={cycleParams.cycleLength} segments={segments} />
              <div className="ringctr" role="group" aria-label={`${t("Zyklustag", lang)} ${dayOfCycle} ${t("von", lang)} ${cycleParams.cycleLength}, ${currentPhase.label}`}>
                <div className="big">{dayOfCycle}</div>
                <div className="ph" style={{ color: currentPhase.color }}>
                  {currentPhase.label}
                </div>
                <div className="sm">
                  {t("von", lang)} {cycleParams.cycleLength} {t("Tagen", lang)}
                </div>
              </div>
            </div>
            <div className="legend">
              {PHASE_ORDER.map((id) => (
                <span key={id}>
                  <i style={{ background: PHASE_GRADIENT_STOPS[id].end }} />
                  {translatePhase(getCyclePhase(id), lang).label}
                </span>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="row">
              <div className="t">
                <b>{t("Zykluslänge", lang)}</b>
                <span>{t("individuell anpassbar", lang)}</span>
              </div>
              <div className="stepper">
                <button onClick={() => saveProfile({ ...profile, cycleLength: Math.max(21, profile.cycleLength - 1) })}>
                  −
                </button>
                <b>{cycleParams.cycleLength}</b>
                <button onClick={() => saveProfile({ ...profile, cycleLength: Math.min(40, profile.cycleLength + 1) })}>
                  +
                </button>
              </div>
            </div>
            <div className="row">
              <div className="t">
                <b>{t("Errechneter Eisprung", lang)}</b>
                <span>{format(prediction.ovulationDate, datePattern("d. MMMM", lang), { locale })}</span>
                {/* Malliou-Becher et al. 2026: Der Eisprung verschob sich innerhalb eines
                    Jahres bei mehr als der Haelfte der Frauen um eine Woche oder mehr. */}
                <span style={{ fontSize: 11 }}>{t("Eine Rechnung, keine Messung – nicht zur Verhütung geeignet.", lang)}</span>
              </div>
              <div className="meta">{formatRelativeDays(prediction.daysUntilOvulation, lang)}</div>
            </div>
            <div className="row">
              <div className="t">
                <b>{t("Nächste Periode", lang)}</b>
                <span>{formatRelativeDays(prediction.daysUntilNextPeriod, lang)}</span>
              </div>
              <div className="meta">{format(prediction.nextPeriodDate, datePattern("d. MMM", lang), { locale })}</div>
            </div>
            {activePeriodLog ? (
              <button className="pbtn ghost" onClick={() => endPeriodToday()}>
                {t("Periode heute beendet", lang)}
              </button>
            ) : (
              <button className="pbtn" onClick={() => startPeriodToday()}>
                🩸 {t("Periode eintragen", lang)}
              </button>
            )}
            <div className="hint">
              {t(
                "Tippe im Kalender auf einen Tag – auch vergangene Einträge lassen sich bearbeiten, und der errechnete Eisprung passt sich automatisch an.",
                lang,
              )}
            </div>
          </div>

          {CYCLE_PHASES.map((rawPhase) => {
            const phase = translatePhase(rawPhase, lang);
            const isCurrent = phase.id === currentPhaseId;
            return (
              <Link
                key={phase.id}
                to={`/zyklus/${phase.id}`}
                className="card"
                style={{ display: "block", textDecoration: "none" }}
              >
                <div className="card-h">
                  <span style={{ display: "flex", alignItems: "center", gap: 7, color: phase.color, fontSize: 13, textTransform: "none", letterSpacing: 0 }}>
                    <i style={{ width: 9, height: 9, borderRadius: "50%", background: phase.color, display: "inline-block" }} />
                    {phase.label}
                  </span>
                  {isCurrent && (
                    <span
                      style={{
                        background: phase.color,
                        color: "#fff",
                        borderRadius: 6,
                        padding: "3px 8px",
                        fontSize: 9,
                      }}
                    >
                      {t("Heute", lang)}
                    </span>
                  )}
                </div>
                <div className="row">
                  <div className="t">
                    <b>{t("Im Körper:", lang)}</b>
                    <span>{phase.kurz}</span>
                  </div>
                </div>
                <div className="row">
                  <div className="t">
                    <b>{t("Ernährung:", lang)}</b>
                    <span>{phase.ernaehrungKurz}</span>
                  </div>
                </div>
              </Link>
            );
          })}

          <div className="hint" style={{ textAlign: "left", padding: "0 2px 8px" }}>
            {t(
              "Die Phasen sind aus deinen Periodendaten errechnet. Bei hormoneller Verhütung oder unregelmäßigem Zyklus (z. B. in der Perimenopause) sind sie nur eine grobe Rechnung. Tippe auf eine Phase für das, was die Forschung dazu weiß.",
              lang,
            )}
          </div>
        </>
      )}

      {tab === "kalender" && (
        <>
          <div className="card">
            <div className="card-h">
              <span style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--darkpurple)", textTransform: "none", letterSpacing: 0, fontSize: 13 }}>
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
                const isToday = isSameDay(day, new Date());
                const isSelected = isSameDay(day, selected);
                return (
                  <button
                    key={day.toISOString()}
                    onClick={() => setSelected(day)}
                    className={`d ${PHASE_CLASS[info.phase]} ${isToday || isSelected ? "today" : ""} ${fertile ? "fert" : ""}`}
                  >
                    {format(day, "d")}
                  </button>
                );
              })}
            </div>
            <div className="legend" style={{ marginTop: 12, justifyContent: "flex-start" }}>
              <span>
                <i style={{ background: "var(--coral)" }} />
                {t("Fruchtbares Fenster", lang)}
              </span>
              <span>
                {ENERGY_EMOJI.niedrig} {ENERGY_EMOJI.ok} {ENERGY_EMOJI.gut} {t("Energie-Verlauf", lang)}
              </span>
            </div>
          </div>

          <div className="card">
            <div className="card-h">
              <span style={{ color: "var(--darkpurple)", textTransform: "none", letterSpacing: 0, fontSize: 13 }}>
                {format(selected, datePattern("EEEE, d. MMMM", lang), { locale })}
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                {selectedCheckIn && <span>{ENERGY_EMOJI[selectedCheckIn.level]}</span>}
                <span
                  style={{
                    background: selectedPhase.color,
                    color: "#fff",
                    borderRadius: 6,
                    padding: "3px 8px",
                    fontSize: 9,
                  }}
                >
                  {selectedPhase.label}
                </span>
              </span>
            </div>
            <div className="row">
              <div className="dot ic-orange">🥗</div>
              <div className="t">
                <b>{selectedPhase.ernaehrungKurz}</b>
                <span>{selectedPhase.kurz}</span>
              </div>
            </div>
            <Link to={`/zyklus/${selectedPhase.id}?date=${toLocalDateKey(selected)}`} className="addset" style={{ display: "block", textAlign: "center", textDecoration: "none" }}>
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

            {showAddForm && (
              <div className="fieldwrap" style={{ marginBottom: 12 }}>
                <div className="fieldgrid">
                  <div className="field">
                    <label>{t("Start", lang)}</label>
                    <input type="date" value={addStart} onChange={(e) => setAddStart(e.target.value)} max={todayKey} />
                  </div>
                  <div className="field">
                    <label>{t("Ende (optional)", lang)}</label>
                    <input type="date" value={addEnd} onChange={(e) => setAddEnd(e.target.value)} max={todayKey} />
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
        </>
      )}

      {tab === "symptome" && (
        <div className="card">
          <div className="card-h">{t("Symptome heute", lang)}</div>
          <div className="chips">
            {SYMPTOM_OPTIONS.map((s) => (
              <button
                key={s.id}
                className={`chip ${todaysSymptoms.includes(s.id) ? "on" : ""}`}
                onClick={() => toggleSymptom(todayKey, s.id)}
              >
                {t(s.label, lang)}
              </button>
            ))}
          </div>
          <div className="hint" style={{ textAlign: "left", paddingLeft: 2 }}>
            {t("Was du hier ankreuzt, wird im Reiter „Verlauf“ nach Zyklusphase ausgewertet.", lang)}
          </div>
        </div>
      )}

      {tab === "verlauf" && (
        <CycleHistory
          periodLogs={periodLogs}
          symptomLogs={symptomLogs}
          checkIns={checkIns}
          lang={lang}
          onLogPeriod={() => setTab("kalender")}
        />
      )}

      {tab !== "verlauf" && <SourceNote topic="zyklus" />}
    </AppScreen>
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
