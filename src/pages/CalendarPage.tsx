import { useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  getDay,
  isSameDay,
  isSameMonth,
  startOfMonth,
} from "date-fns";
import { de, enUS } from "date-fns/locale";
import { Link } from "react-router-dom";
import { useAppState } from "../context/AppState";
import { getCycleInfo, getEffectiveCycleParams, getWeekdayIndex, isInFertileWindow } from "../lib/cycle";
import { getCyclePhase, getWeeklyWorkout, translatePhase, translateWorkout } from "../lib/content";
import { t } from "../lib/i18n";
import { ENERGY_EMOJI, findCheckIn } from "../lib/energy";

const WEEKDAYS_DE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const WEEKDAYS_EN = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

export default function CalendarPage() {
  const { profile, checkIns, periodLogs } = useAppState();
  const lang = profile.language;
  const locale = lang === "en" ? enUS : de;
  const weekdays = lang === "en" ? WEEKDAYS_EN : WEEKDAYS_DE;
  const [monthCursor, setMonthCursor] = useState(new Date());
  const [selected, setSelected] = useState(new Date());

  const monthStart = startOfMonth(monthCursor);
  const monthEnd = endOfMonth(monthCursor);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Monday-first leading blanks
  const leadingBlanks = (getDay(monthStart) + 6) % 7;

  const cycleParams = getEffectiveCycleParams(profile.lastPeriodStart, profile.cycleLength, periodLogs);
  const selectedInfo = getCycleInfo(cycleParams.lastPeriodStart, cycleParams.cycleLength, selected, cycleParams.menstruationLength);
  const selectedPhase = translatePhase(getCyclePhase(selectedInfo.phase), lang);
  const selectedCheckIn = findCheckIn(checkIns, selected);
  const selectedWorkout = translateWorkout(
    getWeeklyWorkout(getWeekdayIndex(selected), profile.trainingDaysPerWeek, profile.customSport),
    lang,
  );

  return (
    <div className="mx-auto max-w-md px-5 pb-28 pt-12">
      <div className="flex items-start justify-between">
        <h1 className="font-serif text-3xl text-ink">{t("Kalender", lang)}</h1>
        <Link to="/woche" className="text-xs text-ink-soft underline underline-offset-2">
          {t("Wochenübersicht", lang)}
        </Link>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <button
          onClick={() => setMonthCursor((d) => addMonths(d, -1))}
          className="rounded-md px-3 py-1.5 text-ink-soft hover:bg-ink/5"
          aria-label={t("Vorheriger Monat", lang)}
        >
          ←
        </button>
        <span className="font-medium text-ink capitalize">
          {format(monthCursor, "MMMM yyyy", { locale })}
        </span>
        <button
          onClick={() => setMonthCursor((d) => addMonths(d, 1))}
          className="rounded-md px-3 py-1.5 text-ink-soft hover:bg-ink/5"
          aria-label={t("Nächster Monat", lang)}
        >
          →
        </button>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-y-1.5 text-center">
        {weekdays.map((w) => (
          <span key={w} className="text-xs font-medium text-ink-soft">
            {w}
          </span>
        ))}

        {Array.from({ length: leadingBlanks }).map((_, i) => (
          <span key={`blank-${i}`} />
        ))}

        {days.map((day) => {
          const info = getCycleInfo(cycleParams.lastPeriodStart, cycleParams.cycleLength, day, cycleParams.menstruationLength);
          const phase = getCyclePhase(info.phase);
          const isSelected = isSameDay(day, selected);
          const isToday = isSameDay(day, new Date());
          const inMonth = isSameMonth(day, monthCursor);
          const fertile = isInFertileWindow(cycleParams.lastPeriodStart, cycleParams.cycleLength, day);
          const checkIn = findCheckIn(checkIns, day);

          return (
            <button
              key={day.toISOString()}
              onClick={() => setSelected(day)}
              className="relative flex flex-col items-center gap-1 py-1"
            >
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold text-accent-ink transition-transform ${
                  isSelected ? "scale-110" : ""
                } ${!inMonth ? "opacity-30" : ""}`}
                style={{
                  backgroundColor: phase.color,
                  boxShadow: isSelected
                    ? "0 0 0 2px var(--color-ink)"
                    : isToday
                      ? "0 0 0 2px var(--color-accent)"
                      : "none",
                }}
              >
                {format(day, "d")}
              </span>
              {checkIn && (
                <span className="pointer-events-none absolute -top-1 right-1 text-[10px] leading-none">
                  {ENERGY_EMOJI[checkIn.level]}
                </span>
              )}
              <span
                className="h-1 w-1 rounded-full"
                style={{ backgroundColor: fertile ? "var(--color-accent)" : "transparent" }}
              />
            </button>
          );
        })}
      </div>

      <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-soft">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        {t("Fruchtbares Fenster", lang)}
      </p>
      <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-soft">
        <span>{ENERGY_EMOJI.niedrig} {ENERGY_EMOJI.ok} {ENERGY_EMOJI.gut}</span>
        {t("Energie-Verlauf", lang)}
      </p>

      <div className="mt-4 rounded-2xl border border-ink/8 p-4" style={{ backgroundColor: selectedPhase.colorSoft }}>
        <div className="flex items-center justify-between">
          <span className="font-medium text-ink">{format(selected, "EEEE, d. MMMM", { locale })}</span>
          <span className="flex items-center gap-1.5">
            {selectedCheckIn && <span className="text-sm">{ENERGY_EMOJI[selectedCheckIn.level]}</span>}
            <span
              className="rounded-md px-2.5 py-0.5 text-xs font-semibold text-accent-ink"
              style={{ backgroundColor: selectedPhase.color }}
            >
              {selectedPhase.label}
            </span>
          </span>
        </div>
        <p className="mt-1 text-sm text-ink-soft">{selectedPhase.ernaehrungFokus}</p>

        <div className="mt-4 border-t border-ink/10 pt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
            {t("Training ·", lang)} {selectedWorkout.title}
          </p>
          <div className="mt-2 space-y-1.5">
            {selectedWorkout.exercises.map((ex) => (
              <div key={ex.name} className="flex items-center justify-between gap-3 text-sm">
                <span className="text-ink">{ex.name}</span>
                <span className="whitespace-nowrap text-xs text-ink-soft">
                  {ex.sets} × {ex.reps}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-2.5 text-xs text-ink-soft">
            <span className="font-medium text-ink">{selectedPhase.label}: </span>
            {selectedPhase.intensityNote}
          </p>
        </div>

        <Link to={`/zyklus/${selectedPhase.id}`} className="mt-4 inline-block text-sm text-accent">
          {t("Rezepte & Einkaufsliste für diesen Tag ansehen →", lang)}
        </Link>
      </div>

      <div className="mt-4 flex flex-wrap gap-3 text-xs text-ink-soft">
        {["menstruation", "follikel", "ovulation", "luteal"].map((id) => {
          const p = translatePhase(getCyclePhase(id), lang);
          return (
            <span key={id} className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: p.color }} />
              {p.label}
            </span>
          );
        })}
      </div>
    </div>
  );
}
