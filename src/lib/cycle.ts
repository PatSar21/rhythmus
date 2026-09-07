import { addDays, differenceInCalendarDays } from "date-fns";
import type { CyclePhaseId, PeriodLog, Season } from "./types";

export interface CycleInfo {
  dayOfCycle: number;
  phase: CyclePhaseId;
}

export interface PhaseSegments {
  menstruation: number;
  follikel: number;
  ovulation: number;
  luteal: number;
}

/**
 * Länge der Lutealphase in Tagen — der Anker der ganzen Rechnung.
 *
 * Die Lutealphase (Eisprung bis zur nächsten Periode) ist über Zyklen hinweg
 * deutlich konstanter als die Follikelphase. Deshalb wird der Eisprung von der
 * NÄCHSTEN Periode aus rückwärts bestimmt und nicht von der letzten vorwärts:
 * Ein längerer Zyklus streckt die Follikelphase, nicht die Lutealphase.
 */
const LUTEAL_LENGTH = 14;

/**
 * Zyklustag des Eisprungs: Zykluslänge minus Lutealphase.
 *
 * 28 Tage → Tag 14 · 32 Tage → Tag 18 · 24 Tage → Tag 10.
 *
 * Diese Funktion ist die EINZIGE Stelle, an der der Eisprungtag entsteht.
 * Vorher stand dieselbe Formel viermal im Modul — zweimal davon ohne Zugriff
 * auf `menstruationLength`, weshalb die Untergrenze dort gar nicht richtig
 * greifen konnte.
 *
 * Die Untergrenze ist ausdrücklich KEINE Korrektur der Rechnung, sondern eine
 * Formgrenze: Das Eisprungfenster (Tag ± 1) darf nicht in die Menstruation
 * rutschen, sonst bekäme die Follikelphase eine negative Länge und der
 * Ring-Chart auf der Zyklus-Seite bräche. `ovulationStart` ist Tag − 1 und muss
 * deshalb hinter dem letzten Menstruationstag liegen.
 *
 * Vorher war die Untergrenze ein fester Wert von 15 Tagen. Der verschob den
 * Eisprung bei einem 28-Tage-Zyklus — dem häufigsten Fall überhaupt — um einen
 * Tag nach hinten und lag bei kurzen Zyklen deutlich daneben: 21 Tage ergaben
 * Tag 15 und damit nur noch sechs Tage Lutealphase statt vierzehn.
 */
export function getOvulationDay(cycleLength: number, menstruationLength: number = 5): number {
  const kleinstmoeglich = menstruationLength + 2;
  return Math.max(cycleLength - LUTEAL_LENGTH, kleinstmoeglich);
}

/**
 * Länge (in Tagen) jeder Phase über den ganzen Zyklus hinweg — dieselbe Grenzziehung wie
 * in `getCycleInfo`, hier separat exponiert für Visualisierungen (z. B. den Ring-Chart auf
 * der Zyklus-Seite), die alle vier Phasen gleichzeitig proportional darstellen müssen.
 */
export function getPhaseSegments(cycleLength: number, menstruationLength: number = 5): PhaseSegments {
  const ovulationDay = getOvulationDay(cycleLength, menstruationLength);
  const menstruationEnd = menstruationLength;
  const ovulationStart = ovulationDay - 1;
  const ovulationEnd = ovulationDay + 1;

  return {
    menstruation: menstruationEnd,
    follikel: ovulationStart - menstruationEnd - 1,
    ovulation: ovulationEnd - ovulationStart + 1,
    luteal: cycleLength - ovulationEnd,
  };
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
  const start = parseLocalDateKey(lastPeriodStart);
  const daysSince = differenceInCalendarDays(onDate, start);
  const dayOfCycle = ((daysSince % cycleLength) + cycleLength) % cycleLength + 1;

  const ovulationDay = getOvulationDay(cycleLength, menstruationLength);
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
  menstruationLength: number = 5,
): OvulationPrediction {
  const { dayOfCycle } = getCycleInfo(lastPeriodStart, cycleLength, onDate);
  const ovulationDayOfCycle = getOvulationDay(cycleLength, menstruationLength);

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
export function isInFertileWindow(
  lastPeriodStart: string,
  cycleLength: number,
  date: Date,
  menstruationLength: number = 5,
): boolean {
  const { dayOfCycle } = getCycleInfo(lastPeriodStart, cycleLength, date);
  const ovulationDayOfCycle = getOvulationDay(cycleLength, menstruationLength);
  // Fruchtbares Fenster: die fünf Tage vor dem Eisprung plus der Eisprungtag
  // selbst. Spermien überleben bis zu fünf Tage, die Eizelle nur etwa einen —
  // deshalb liegt das Fenster VOR dem Eisprung, nicht symmetrisch darum.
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

/**
 * Parst ein "YYYY-MM-DD"-Datum als lokalen Kalendertag. `new Date(string)` würde einen
 * reinen Datums-String als UTC-Mitternacht interpretieren und damit den Kalendertag in
 * Zeitzonen westlich von UTC um einen Tag zurückverschieben — dasselbe Problem, das
 * `toLocalDateKey` beim Formatieren vermeidet, hier beim Parsen.
 */
export function parseLocalDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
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
    diffs.push(differenceInCalendarDays(parseLocalDateKey(starts[i]), parseLocalDateKey(starts[i - 1])));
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
    .map((l) => differenceInCalendarDays(parseLocalDateKey(l.endDate), parseLocalDateKey(l.startDate)) + 1)
    .filter((n) => n >= 1 && n <= 12);
  if (lengths.length === 0) return fallback;
  const recent = lengths.slice(-6);
  return Math.round(recent.reduce((a, b) => a + b, 0) / recent.length);
}

/**
 * Der Periodeneintrag, der aus der Onboarding-Angabe entstehen soll.
 *
 * Anlass: Das Onboarding fragte nach dem letzten Periodenbeginn, legte daraus
 * aber KEINEN Eintrag an — es schrieb nur `profile.lastPeriodStart`. Auf der
 * Startseite stand daraufhin der Knopf "Periode beginnt heute". Wer ihn drueckte
 * (naheliegend, wenn die Periode gerade laeuft), erzeugte einen Eintrag mit dem
 * heutigen Datum. Und weil `getEffectiveCycleParams` dem juengsten Eintrag den
 * Vorrang gibt, war die Angabe aus dem Onboarding damit still ueberschrieben.
 *
 * Eine Testerin trug "gestern" ein und las am naechsten Bildschirm "Tag 1
 * deiner Periode" — ihre Angabe war weg, ohne dass irgendwo etwas dazu stand.
 *
 * Jetzt entsteht der Eintrag gleich mit. Ob er noch offen ist, wird nicht
 * geraten, sondern am Abstand entschieden: Liegt der Beginn innerhalb der
 * ueblichen Blutungsdauer, laeuft die Periode vermutlich noch und der Eintrag
 * bleibt offen. Liegt er laenger zurueck, ist sie sicher vorbei und der Eintrag
 * wird mit der Standarddauer geschlossen. Beides laesst sich im Kalender
 * korrigieren — anders als eine Angabe, die kommentarlos verschwindet.
 */
export function initialPeriodLog(
  lastPeriodStart: string,
  today: Date = new Date(),
  menstruationLength: number = 5,
): { startDate: string; endDate: string | null } | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(lastPeriodStart)) return null;
  const start = parseLocalDateKey(lastPeriodStart);
  const daysSince = differenceInCalendarDays(today, start);
  // In der Zukunft oder unplausibel weit zurueck: lieber gar kein Eintrag als
  // ein falscher, der die Durchschnittsrechnung vergiftet.
  if (daysSince < 0 || daysSince > 60) return null;

  if (daysSince < menstruationLength) {
    return { startDate: lastPeriodStart, endDate: null };
  }
  return {
    startDate: lastPeriodStart,
    endDate: toLocalDateKey(addDays(start, menstruationLength - 1)),
  };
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
