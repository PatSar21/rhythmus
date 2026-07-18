import { addDays, differenceInCalendarDays } from "date-fns";
import type { CyclePhaseId, PeriodLog, Season } from "./types";

export interface CycleInfo {
  dayOfCycle: number;
  phase: CyclePhaseId;
}

/**
 * Ovulation ist 14 Tage vor der nächsten Periode verankert (die Lutealphase ist über
 * Zyklen hinweg deutlich konstanter als die Follikelphase), daher strecken/stauchen
 * kürzere/längere Zyklen vor allem die Follikelphase. `menstruationLength` (Standard 5
 * Tage) bestimmt, wie lange die Menstruationsphase dauert, bevor die Follikelphase beginnt.
 */
export function getCycleInfo(
  lastPeriodStart: string,
  cycleLength: number,
  onDate: Date = new Date(),
  menstruationLength: number = 5,
): CycleInfo {
  const start = new Date(lastPeriodStart);
  const daysSince = differenceInCalendarDays(onDate, start);
  const dayOfCycle = ((daysSince % cycleLength) + cycleLength) % cycleLength + 1;

  const ovulationDay = Math.max(cycleLength - 14, 15);
  const menstruationEnd = menstruationLength;
  const ovulationStart = ovulationDay - 1;
  const ovulationEnd = ovulationDay + 1;

  let phase: CyclePhaseId;
  if (dayOfCycle <= menstruationEnd) {
    phase = "menstruation";
  } else if (dayOfCycle < ovulationStart) {
    phase = "follikel";
  } else if (dayOfCycle <= ovulationEnd) {
    phase = "ovulation";
  } else {
    phase = "luteal";
  }

  return { dayOfCycle, phase };
}

export interface OvulationPrediction {
  /** Zyklustag, an dem der Eisprung erwartet wird. */
  ovulationDayOfCycle: number;
  /** Konkretes vorhergesagtes Datum des nächsten Eisprungs. */
  ovulationDate: Date;
  /** Beginn des fruchtbaren Fensters (5 Tage vor Eisprung — Spermien überleben bis zu 5 Tage). */
  fertileWindowStart: Date;
  /** Ende des fruchtbaren Fensters (= Eisprungtag, Ei überlebt ca. 24 Std.). */
  fertileWindowEnd: Date;
  daysUntilOvulation: number;
  nextPeriodDate: Date;
  daysUntilNextPeriod: number;
}

/**
 * Sagt Eisprung und fruchtbares Fenster nach der Kalendermethode voraus (wie bei
 * gängigen Zyklus-Apps): die Lutealphase ist über Zyklen hinweg deutlich konstanter
 * als die Follikelphase, daher wird der Eisprung 14 Tage vor dem nächsten
 * Periodenbeginn verankert. Zeigt immer den nächsten (kommenden) Termin.
 */
export function getOvulationPrediction(
  lastPeriodStart: string,
  cycleLength: number,
  onDate: Date = new Date(),
): OvulationPrediction {
  const { dayOfCycle } = getCycleInfo(lastPeriodStart, cycleLength, onDate);
  const ovulationDayOfCycle = Math.max(cycleLength - 14, 15);

  let daysUntilOvulation = ovulationDayOfCycle - dayOfCycle;
  if (daysUntilOvulation < 0) daysUntilOvulation += cycleLength;

  const daysUntilNextPeriod = cycleLength - dayOfCycle + 1;

  const ovulationDate = addDays(onDate, daysUntilOvulation);
  const nextPeriodDate = addDays(onDate, daysUntilNextPeriod);
  const fertileWindowStart = addDays(ovulationDate, -5);
  const fertileWindowEnd = ovulationDate;

  return {
    ovulationDayOfCycle,
    ovulationDate,
    fertileWindowStart,
    fertileWindowEnd,
    daysUntilOvulation,
    nextPeriodDate,
    daysUntilNextPeriod,
  };
}

/** Ob ein gegebenes Datum innerhalb des fruchtbaren Fensters DIESES Zyklus liegt (nicht der Vorhersage für den nächsten). */
export function isInFertileWindow(lastPeriodStart: string, cycleLength: number, date: Date): boolean {
  const { dayOfCycle } = getCycleInfo(lastPeriodStart, cycleLength, date);
  const ovulationDayOfCycle = Math.max(cycleLength - 14, 15);
  return dayOfCycle >= ovulationDayOfCycle - 5 && dayOfCycle <= ovulationDayOfCycle;
}

/** Monday-first weekday index: 0 = Montag ... 6 = Sonntag. */
export function getWeekdayIndex(date: Date): number {
  return (date.getDay() + 6) % 7;
}

/**
 * Formatiert ein Datum als lokales "YYYY-MM-DD" (Kalendertag am Wohnort der Nutzerin).
 * Bewusst NICHT über `toISOString()`, das auf UTC normalisiert und den Kalendertag
 * in Zeitzonen östlich von UTC (z. B. Europa) um Mitternacht verschieben kann.
 */
export function toLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Sommerhalbjahr (April–September) vs. Winterhalbjahr (Oktober–März) — wird jeden Monat neu geprüft. */
export function getSeason(date: Date): Season {
  const month = date.getMonth() + 1; // 1–12
  return month >= 4 && month <= 9 ? "sommer" : "winter";
}

/**
 * Durchschnittliche Zykluslänge aus den Abständen zwischen den letzten geloggten
 * Periodenstarts (bis zu 6 Zyklen). Braucht mindestens 2 Einträge; sonst `fallback`
 * (der manuell in den Einstellungen hinterlegte Wert).
 */
export function computeAverageCycleLength(logs: PeriodLog[], fallback: number): number {
  const starts = [...logs].map((l) => l.startDate).sort();
  if (starts.length < 2) return fallback;
  const diffs: number[] = [];
  for (let i = 1; i < starts.length; i++) {
    diffs.push(differenceInCalendarDays(new Date(starts[i]), new Date(starts[i - 1])));
  }
  const recent = diffs.slice(-6).filter((d) => d >= 15 && d <= 60);
  if (recent.length === 0) return fallback;
  return Math.round(recent.reduce((a, b) => a + b, 0) / recent.length);
}

/**
 * Durchschnittliche Periodenlänge aus abgeschlossenen Logs (Start- bis Endtag, inklusiv).
 * Braucht mindestens 1 abgeschlossenen Log; sonst `fallback` (Standard 5 Tage).
 */
export function computeAverageMenstruationLength(logs: PeriodLog[], fallback: number): number {
  const lengths = logs
    .filter((l): l is PeriodLog & { endDate: string } => !!l.endDate)
    .map((l) => differenceInCalendarDays(new Date(l.endDate), new Date(l.startDate)) + 1)
    .filter((n) => n >= 1 && n <= 12);
  if (lengths.length === 0) return fallback;
  const recent = lengths.slice(-6);
  return Math.round(recent.reduce((a, b) => a + b, 0) / recent.length);
}

export interface EffectiveCycleParams {
  lastPeriodStart: string;
  cycleLength: number;
  menstruationLength: number;
}

/**
 * Kombiniert die manuell hinterlegten Fallback-Werte (Onboarding/Einstellungen) mit der
 * tatsächlichen Perioden-Historie: sobald genug Logs vorliegen, überschreiben sie die
 * manuellen Werte automatisch — genau das "trag deine Periode ein, wir berechnen den Rest"-
 * Verhalten gängiger Zyklus-Apps.
 */
export function getEffectiveCycleParams(
  fallbackLastPeriodStart: string,
  fallbackCycleLength: number,
  logs: PeriodLog[],
): EffectiveCycleParams {
  const sorted = [...logs].sort((a, b) => a.startDate.localeCompare(b.startDate));
  const latest = sorted[sorted.length - 1];
  return {
    lastPeriodStart: latest ? latest.startDate : fallbackLastPeriodStart,
    cycleLength: computeAverageCycleLength(sorted, fallbackCycleLength),
    menstruationLength: computeAverageMenstruationLength(sorted, 5),
  };
}
