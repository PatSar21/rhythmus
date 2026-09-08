import { addDays, differenceInCalendarDays } from "date-fns";
import { getCycleInfo, parseLocalDateKey, toLocalDateKey } from "./cycle";
import type { CyclePhaseId, EnergyCheckIn, PeriodLog, SymptomId, SymptomLog } from "./types";

/**
 * Auswertung der eigenen Historie.
 *
 * Rhythmus sammelt seit jeher Perioden, Energie und Symptome — zurückgegeben
 * hat es davon nichts. Dieses Modul dreht die Richtung um: Es beschreibt, was
 * in den Einträgen steht, und zwar ausschließlich das.
 *
 * Zwei Regeln ziehen sich durch die ganze Datei:
 *
 * 1. Nichts wird über die eingetragene Zeit hinaus fortgeschrieben. Ein Tag,
 *    der in keinem geloggten Zyklus liegt, bekommt keine Phase zugewiesen —
 *    lieber eine Lücke als eine erfundene Zuordnung.
 * 2. Eine Aussage braucht eine Mindestzahl an Tagen. Sonst entsteht aus zwei
 *    Kreuzchen ein „Muster", das keines ist.
 */

/** Ein abgeschlossener Zyklus: vom Periodenbeginn bis zum Tag vor dem nächsten Beginn. */
export interface CompletedCycle {
  startDate: string;
  /** Beginn der folgenden Periode — der erste Tag, der nicht mehr zu diesem Zyklus gehört. */
  nextStartDate: string;
  length: number;
  /** Blutungsdauer in Tagen; null, solange kein Ende eingetragen wurde. */
  periodLength: number | null;
}

/**
 * Untergrenze und Obergrenze für einen plausiblen Zyklus — dieselben Werte, mit
 * denen `computeAverageCycleLength` rechnet.
 *
 * Zwei Einträge im Abstand von drei Tagen sind keine zwei Zyklen, sondern eine
 * Zwischenblutung oder ein Vertipper. Solche Abstände fließen weder in die
 * Statistik noch in die Phasenzuordnung ein; die Oberfläche sagt, wie viele es
 * waren, statt sie stillschweigend zu schlucken.
 */
const MIN_CYCLE = 15;
const MAX_CYCLE = 60;

export interface CycleHistory {
  cycles: CompletedCycle[];
  /** Abstände, die als Zyklus unplausibel waren und deshalb übersprungen wurden. */
  skipped: number;
}

export function buildCycleHistory(logs: PeriodLog[]): CycleHistory {
  const sorted = [...logs].sort((a, b) => a.startDate.localeCompare(b.startDate));
  const cycles: CompletedCycle[] = [];
  let skipped = 0;

  for (let i = 0; i < sorted.length - 1; i++) {
    const current = sorted[i];
    const next = sorted[i + 1];
    const length = differenceInCalendarDays(
      parseLocalDateKey(next.startDate),
      parseLocalDateKey(current.startDate),
    );
    if (length < MIN_CYCLE || length > MAX_CYCLE) {
      skipped++;
      continue;
    }
    const periodLength = current.endDate
      ? differenceInCalendarDays(parseLocalDateKey(current.endDate), parseLocalDateKey(current.startDate)) + 1
      : null;
    cycles.push({
      startDate: current.startDate,
      nextStartDate: next.startDate,
      length,
      periodLength: periodLength !== null && periodLength >= 1 && periodLength <= 12 ? periodLength : null,
    });
  }

  return { cycles, skipped };
}

/**
 * Wie gleichmäßig die Zyklen sind — als Beschreibung, nicht als Befund.
 *
 * Die Grenze bei sieben Tagen Spannweite ist bewusst gewählt: Eine
 * Schwankung bis etwa eine Woche gilt in der gynäkologischen Literatur
 * (FIGO-Terminologie) noch als im üblichen Rahmen. Alles darüber wird hier
 * „schwankend" genannt und nicht bewertet — die Oberfläche verweist an dieser
 * Stelle ausdrücklich auf ärztliche Abklärung statt selbst zu urteilen.
 */
export type Regularity = "sehr_gleichmaessig" | "gleichmaessig" | "schwankend" | "stark_schwankend";

export interface CycleStats {
  count: number;
  average: number;
  shortest: number;
  longest: number;
  /** Längster minus kürzester Zyklus. */
  spread: number;
  averagePeriodLength: number | null;
  regularity: Regularity;
}

export function cycleStats(cycles: CompletedCycle[]): CycleStats | null {
  if (cycles.length === 0) return null;
  const lengths = cycles.map((c) => c.length);
  const shortest = Math.min(...lengths);
  const longest = Math.max(...lengths);
  const spread = longest - shortest;
  const periodLengths = cycles.map((c) => c.periodLength).filter((n): n is number => n !== null);

  return {
    count: cycles.length,
    average: Math.round(lengths.reduce((a, b) => a + b, 0) / lengths.length),
    shortest,
    longest,
    spread,
    averagePeriodLength: periodLengths.length
      ? Math.round(periodLengths.reduce((a, b) => a + b, 0) / periodLengths.length)
      : null,
    regularity:
      spread <= 3 ? "sehr_gleichmaessig" : spread <= 7 ? "gleichmaessig" : spread <= 14 ? "schwankend" : "stark_schwankend",
  };
}

/**
 * Die Phase, in der ein bestimmter Tag TATSÄCHLICH lag — anhand des Zyklus, der
 * ihn enthält, nicht anhand des heutigen Durchschnitts.
 *
 * Der Unterschied ist keine Kleinigkeit: Wer im Frühjahr 34-Tage-Zyklen hatte
 * und heute 27er, bekäme mit dem heutigen Mittelwert die halbe Historie falsch
 * einsortiert — und damit ein Symptommuster, das nur ein Rechenfehler ist.
 */
export function phaseForDate(dateKey: string, cycles: CompletedCycle[]): CyclePhaseId | null {
  const cycle = cycles.find((c) => dateKey >= c.startDate && dateKey < c.nextStartDate);
  if (!cycle) return null;
  return getCycleInfo(
    cycle.startDate,
    cycle.length,
    parseLocalDateKey(dateKey),
    cycle.periodLength ?? 5,
  ).phase;
}

export const PHASE_IDS: CyclePhaseId[] = ["menstruation", "follikel", "ovulation", "luteal"];

function emptyByPhase<T>(make: () => T): Record<CyclePhaseId, T> {
  return {
    menstruation: make(),
    follikel: make(),
    ovulation: make(),
    luteal: make(),
  };
}

export interface SymptomTally {
  /** Tage in dieser Phase, an denen überhaupt etwas angekreuzt wurde. */
  daysWithEntry: number;
  counts: Partial<Record<SymptomId, number>>;
}

export function symptomsByPhase(
  symptomLogs: SymptomLog[],
  cycles: CompletedCycle[],
): Record<CyclePhaseId, SymptomTally> {
  const result = emptyByPhase<SymptomTally>(() => ({ daysWithEntry: 0, counts: {} }));
  for (const log of symptomLogs) {
    if (log.symptoms.length === 0) continue;
    const phase = phaseForDate(log.date, cycles);
    if (!phase) continue;
    const tally = result[phase];
    tally.daysWithEntry++;
    for (const id of log.symptoms) {
      tally.counts[id] = (tally.counts[id] ?? 0) + 1;
    }
  }
  return result;
}

export const ENERGY_SCORE: Record<EnergyCheckIn["level"], number> = { niedrig: 1, ok: 2, gut: 3 };

export interface EnergyTally {
  days: number;
  /** Mittelwert auf der Skala 1 (niedrig) bis 3 (gut); null ohne Einträge. */
  average: number | null;
}

export function energyByPhase(
  checkIns: EnergyCheckIn[],
  cycles: CompletedCycle[],
): Record<CyclePhaseId, EnergyTally> {
  const sums = emptyByPhase(() => ({ total: 0, days: 0 }));
  for (const entry of checkIns) {
    const phase = phaseForDate(entry.date, cycles);
    if (!phase) continue;
    sums[phase].total += ENERGY_SCORE[entry.level];
    sums[phase].days++;
  }
  const result = emptyByPhase<EnergyTally>(() => ({ days: 0, average: null }));
  for (const id of PHASE_IDS) {
    result[id] = { days: sums[id].days, average: sums[id].days ? sums[id].total / sums[id].days : null };
  }
  return result;
}

/**
 * Training nach Zyklusphase.
 *
 * Das ist die einzige Auswertung in dieser App, die Flo und Clue gar nicht
 * anbieten koennen: Beide kennen kein Training. Sie ist zugleich die, bei der
 * man sich am leichtesten verrechnet.
 *
 * Der Fehler waere, abgehakte Trainings je Phase zu ZAEHLEN. Die Lutealphase
 * dauert rund vierzehn Tage, der Eisprung drei — schon bei voellig gleichem
 * Verhalten stuende die Lutealphase dann viermal so hoch da. Gezaehlt wird
 * deshalb der ANTEIL: Tage mit Training geteilt durch Tage dieser Phase im
 * erfassten Zeitraum.
 *
 * Der Nenner sind bewusst alle Tage der Phase, nicht die geplanten
 * Trainingstage. Der Wochenplan liegt nach Wochentagen, der Zyklus nicht — eine
 * Zuordnung waere eine Rechnung mit zwei verschiedenen Kalendern, und ihr
 * Ergebnis liesse sich niemandem mehr erklaeren.
 */
export interface TrainingTally {
  /** Tage dieser Phase innerhalb abgeschlossener Zyklen. */
  days: number;
  /** Davon Tage mit abgehaktem Training. */
  done: number;
  /** done/days, oder null bei zu duenner Datenlage. */
  share: number | null;
}

export function trainingByPhase(
  completedWorkouts: string[],
  cycles: CompletedCycle[],
): Record<CyclePhaseId, TrainingTally> {
  const sums = emptyByPhase(() => ({ days: 0, done: 0 }));
  const abgehakt = new Set(completedWorkouts);

  // Jeden Tag jedes abgeschlossenen Zyklus einmal anfassen. Zyklen sind auf
  // MAX_CYCLE begrenzt, das bleibt auch nach Jahren eine kleine Zahl.
  for (const cycle of cycles) {
    let tag = parseLocalDateKey(cycle.startDate);
    for (let i = 0; i < cycle.length; i++) {
      const key = toLocalDateKey(tag);
      const phase = phaseForDate(key, cycles);
      if (phase) {
        sums[phase].days++;
        if (abgehakt.has(key)) sums[phase].done++;
      }
      tag = addDays(tag, 1);
    }
  }

  const result = emptyByPhase<TrainingTally>(() => ({ days: 0, done: 0, share: null }));
  for (const id of PHASE_IDS) {
    const { days, done } = sums[id];
    result[id] = { days, done, share: days >= MIN_DAYS_FOR_INSIGHT ? done / days : null };
  }
  return result;
}

export interface TrainingContrast {
  hoch: CyclePhaseId;
  niedrig: CyclePhaseId;
  /** Unterschied in Prozentpunkten, 0…1. */
  abstand: number;
}

/**
 * Der Vergleich zwischen der Phase mit dem hoechsten und dem niedrigsten
 * Anteil — aber nur, wenn er gross genug ist, um mehr als Rauschen zu sein.
 *
 * Zwanzig Prozentpunkte sind gegriffen, nicht hergeleitet: Bei zwei bis drei
 * Zyklen entspricht das ungefaehr zwei Trainings Unterschied. Weniger als das
 * als „Muster" auszugeben, waere genau die Sorte Behauptung, die diese App
 * nicht aufstellt.
 */
export const MIN_TRAINING_ABSTAND = 0.2;

export function trainingContrast(
  tallies: Record<CyclePhaseId, TrainingTally>,
): TrainingContrast | null {
  const messbar = PHASE_IDS.filter((id) => tallies[id].share !== null);
  if (messbar.length < 2) return null;

  const sortiert = [...messbar].sort((a, b) => tallies[b].share! - tallies[a].share!);
  const hoch = sortiert[0];
  const niedrig = sortiert[sortiert.length - 1];
  const abstand = tallies[hoch].share! - tallies[niedrig].share!;
  return abstand >= MIN_TRAINING_ABSTAND ? { hoch, niedrig, abstand } : null;
}

/**
 * Mindestzahl an Tagen mit Eintrag in einer Phase, bevor darüber überhaupt eine
 * Aussage gemacht wird. Fünf ist niedrig genug, um nach zwei bis drei Zyklen zu
 * greifen, und hoch genug, dass ein einzelner schlechter Tag kein „Muster" wird.
 */
export const MIN_DAYS_FOR_INSIGHT = 5;

export interface Insight {
  kind: "energie_tief" | "symptom_haeufung";
  phase: CyclePhaseId;
  symptom?: SymptomId;
  /** Anteil der Tage mit Eintrag in dieser Phase, 0…1 — nur bei `symptom_haeufung`. */
  share?: number;
}

/**
 * Die ein bis zwei Beobachtungen, die eine Rückmeldung wert sind.
 *
 * Bewusst zurückhaltend: nur die Phase mit der niedrigsten Energie (und nur,
 * wenn sie sich sichtbar von den anderen abhebt) und das auffälligste Symptom
 * (nur, wenn es an mindestens der Hälfte der erfassten Tage einer Phase
 * auftrat). Alles Schwächere bleibt in den Tabellen darunter stehen, wo die
 * Nutzerin es selbst einordnen kann.
 */
export function findInsights(
  energy: Record<CyclePhaseId, EnergyTally>,
  symptoms: Record<CyclePhaseId, SymptomTally>,
): Insight[] {
  const insights: Insight[] = [];

  const rated = PHASE_IDS.filter((id) => energy[id].days >= MIN_DAYS_FOR_INSIGHT && energy[id].average !== null);
  if (rated.length >= 2) {
    const sorted = [...rated].sort((a, b) => (energy[a].average as number) - (energy[b].average as number));
    const lowest = sorted[0];
    const rest = sorted.slice(1);
    const restAverage = rest.reduce((sum, id) => sum + (energy[id].average as number), 0) / rest.length;
    // Ein Drittel Stufe Unterschied — darunter ist es Rauschen, kein Befund.
    if (restAverage - (energy[lowest].average as number) >= 0.34) {
      insights.push({ kind: "energie_tief", phase: lowest });
    }
  }

  let best: Insight | null = null;
  for (const phase of PHASE_IDS) {
    const tally = symptoms[phase];
    if (tally.daysWithEntry < MIN_DAYS_FOR_INSIGHT) continue;
    for (const [symptom, count] of Object.entries(tally.counts) as [SymptomId, number][]) {
      const share = count / tally.daysWithEntry;
      if (share < 0.5) continue;
      if (!best || share > (best.share as number)) best = { kind: "symptom_haeufung", phase, symptom, share };
    }
  }
  if (best) insights.push(best);

  return insights;
}
