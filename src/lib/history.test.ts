import { addDays } from "date-fns";
import { describe, expect, it } from "vitest";
import {
  MIN_DAYS_FOR_INSIGHT,
  PHASE_IDS,
  buildCycleHistory,
  cycleStats,
  energyByPhase,
  findInsights,
  phaseForDate,
  symptomsByPhase,
  trainingByPhase,
  trainingContrast,
} from "./history";
import { parseLocalDateKey, toLocalDateKey } from "./cycle";
import type { EnergyCheckIn, PeriodLog, SymptomLog } from "./types";

/**
 * Tests für die Auswertung der Historie.
 *
 * Der heikle Punkt ist nicht die Rechnung, sondern die Zurückhaltung: Diese
 * Seite behauptet gegenüber der Nutzerin etwas über ihren Körper. Getestet wird
 * deshalb vor allem, wann sie NICHTS behauptet — bei zu wenigen Tagen, bei
 * Tagen außerhalb der geloggten Zeit, bei unplausiblen Einträgen.
 */

function log(id: string, start: string, end: string | null = null): PeriodLog {
  return { id, startDate: start, endDate: end };
}

/** Vier saubere 28-Tage-Zyklen ab dem 01.01.2026, Blutung je 5 Tage. */
const VIER_ZYKLEN: PeriodLog[] = [
  log("1", "2026-01-01", "2026-01-05"),
  log("2", "2026-01-29", "2026-02-02"),
  log("3", "2026-02-26", "2026-03-02"),
  log("4", "2026-03-26", "2026-03-30"),
  log("5", "2026-04-23", "2026-04-27"),
];

describe("buildCycleHistory", () => {
  it("braucht zwei Einträge für den ersten Zyklus", () => {
    expect(buildCycleHistory([]).cycles).toEqual([]);
    expect(buildCycleHistory([log("1", "2026-01-01")]).cycles).toEqual([]);
    expect(buildCycleHistory(VIER_ZYKLEN).cycles).toHaveLength(4);
  });

  it("misst den Zyklus von Beginn zu Beginn, nicht bis zum Blutungsende", () => {
    const [erster] = buildCycleHistory(VIER_ZYKLEN).cycles;
    expect(erster.length).toBe(28);
    expect(erster.periodLength).toBe(5);
  });

  it("sortiert unsortierte Einträge, statt an ihnen zu scheitern", () => {
    const gemischt = [VIER_ZYKLEN[2], VIER_ZYKLEN[0], VIER_ZYKLEN[1]];
    expect(buildCycleHistory(gemischt).cycles.map((c) => c.length)).toEqual([28, 28]);
  });

  it("zählt zu dichte Einträge nicht als Zyklus, sondern meldet sie", () => {
    // Eine Zwischenblutung drei Tage nach Periodenbeginn ist kein zweiter Zyklus.
    const mitZwischenblutung = [log("1", "2026-01-01"), log("z", "2026-01-04"), log("2", "2026-01-29")];
    const { cycles, skipped } = buildCycleHistory(mitZwischenblutung);
    expect(skipped).toBe(1);
    expect(cycles).toHaveLength(1);
    expect(cycles[0].length).toBe(25);
  });

  it("verwirft eine unplausible Blutungsdauer, behält aber den Zyklus", () => {
    const kaputt = [log("1", "2026-01-01", "2026-01-25"), log("2", "2026-01-29")];
    const [zyklus] = buildCycleHistory(kaputt).cycles;
    expect(zyklus.length).toBe(28);
    expect(zyklus.periodLength).toBeNull();
  });
});

describe("cycleStats", () => {
  it("liefert ohne Zyklen nichts — statt einer Null-Statistik", () => {
    expect(cycleStats([])).toBeNull();
  });

  it("beschreibt gleichmäßige Zyklen als gleichmäßig", () => {
    const stats = cycleStats(buildCycleHistory(VIER_ZYKLEN).cycles);
    expect(stats).toMatchObject({ count: 4, average: 28, shortest: 28, longest: 28, spread: 0 });
    expect(stats?.regularity).toBe("sehr_gleichmaessig");
  });

  it("stuft die Schwankung nach der Spannweite ein", () => {
    const faelle: [number[], string][] = [
      [[27, 28, 29], "sehr_gleichmaessig"],
      [[26, 30, 28], "gleichmaessig"],
      [[24, 34, 28], "schwankend"],
      [[22, 45, 30], "stark_schwankend"],
    ];
    for (const [laengen, erwartet] of faelle) {
      const cycles = laengen.map((length, i) => ({
        startDate: `2026-01-0${i + 1}`,
        nextStartDate: `2026-02-0${i + 1}`,
        length,
        periodLength: null,
      }));
      expect(cycleStats(cycles)?.regularity).toBe(erwartet);
    }
  });
});

describe("phaseForDate", () => {
  const cycles = buildCycleHistory(VIER_ZYKLEN).cycles;

  it("ordnet Tage außerhalb der geloggten Zeit keiner Phase zu", () => {
    // Vor dem ersten Eintrag …
    expect(phaseForDate("2025-12-20", cycles)).toBeNull();
    // … und nach dem letzten Periodenbeginn, denn dieser Zyklus läuft noch.
    expect(phaseForDate("2026-05-10", cycles)).toBeNull();
  });

  it("nimmt den Periodenbeginn selbst als Menstruationstag", () => {
    expect(phaseForDate("2026-01-01", cycles)).toBe("menstruation");
    expect(phaseForDate("2026-01-05", cycles)).toBe("menstruation");
    expect(phaseForDate("2026-01-06", cycles)).toBe("follikel");
  });

  it("rechnet mit der Länge DES Zyklus, nicht mit dem heutigen Durchschnitt", () => {
    // Ein langer Zyklus (35 Tage) gefolgt von einem kurzen (21). Tag 18 liegt im
    // langen Zyklus in der Follikelphase, im kurzen wäre er längst luteal.
    const gemischt = buildCycleHistory([
      log("1", "2026-01-01", "2026-01-05"),
      log("2", "2026-02-05", "2026-02-09"),
      log("3", "2026-02-26"),
    ]).cycles;
    expect(gemischt.map((c) => c.length)).toEqual([35, 21]);
    expect(phaseForDate("2026-01-18", gemischt)).toBe("follikel"); // Zyklustag 18 von 35
    expect(phaseForDate("2026-02-22", gemischt)).toBe("luteal"); // Zyklustag 18 von 21
  });
});

describe("symptomsByPhase", () => {
  const cycles = buildCycleHistory(VIER_ZYKLEN).cycles;

  it("zählt nur Tage, die in einem geloggten Zyklus liegen", () => {
    const logs: SymptomLog[] = [
      { date: "2026-01-02", symptoms: ["kraempfe"] },
      { date: "2025-12-01", symptoms: ["kraempfe"] }, // außerhalb
      { date: "2026-05-01", symptoms: ["kraempfe"] }, // außerhalb
    ];
    const byPhase = symptomsByPhase(logs, cycles);
    expect(byPhase.menstruation.daysWithEntry).toBe(1);
    expect(byPhase.menstruation.counts.kraempfe).toBe(1);
  });

  it("ignoriert Tage, an denen nichts angekreuzt wurde", () => {
    const byPhase = symptomsByPhase([{ date: "2026-01-02", symptoms: [] }], cycles);
    expect(byPhase.menstruation.daysWithEntry).toBe(0);
  });
});

describe("findInsights", () => {
  const cycles = buildCycleHistory(VIER_ZYKLEN).cycles;

  /** Tag im Januar 2026 als Datumsschlüssel — der erste Zyklus beginnt am 01.01. */
  function tag(nummer: number): string {
    return `2026-01-${String(nummer).padStart(2, "0")}`;
  }
  /** Check-ins in der Lutealphase des ersten Zyklus (Zyklustag 16–28). */
  function lutealCheckIns(anzahl: number, level: EnergyCheckIn["level"]): EnergyCheckIn[] {
    return Array.from({ length: anzahl }, (_, i) => ({ date: tag(18 + i), level }));
  }
  /** Check-ins in der Follikelphase des ersten Zyklus (Zyklustag 6–12). */
  function follikelCheckIns(anzahl: number, level: EnergyCheckIn["level"]): EnergyCheckIn[] {
    return Array.from({ length: anzahl }, (_, i) => ({ date: tag(6 + i), level }));
  }

  it("schweigt, solange zu wenige Tage erfasst sind", () => {
    const wenig = [
      ...lutealCheckIns(MIN_DAYS_FOR_INSIGHT - 1, "niedrig"),
      ...follikelCheckIns(MIN_DAYS_FOR_INSIGHT - 1, "gut"),
    ];
    const insights = findInsights(energyByPhase(wenig, cycles), symptomsByPhase([], cycles));
    expect(insights).toEqual([]);
  });

  it("nennt die Phase mit deutlich niedrigerer Energie", () => {
    const genug = [...lutealCheckIns(6, "niedrig"), ...follikelCheckIns(6, "gut")];
    const insights = findInsights(energyByPhase(genug, cycles), symptomsByPhase([], cycles));
    expect(insights).toContainEqual({ kind: "energie_tief", phase: "luteal" });
  });

  it("schweigt, wenn sich die Phasen kaum unterscheiden", () => {
    const gleich = [...lutealCheckIns(6, "ok"), ...follikelCheckIns(6, "ok")];
    const insights = findInsights(energyByPhase(gleich, cycles), symptomsByPhase([], cycles));
    expect(insights.filter((i) => i.kind === "energie_tief")).toEqual([]);
  });

  it("meldet ein Symptom erst ab der Hälfte der erfassten Tage einer Phase", () => {
    // Sechs Tage mit Eintrag in der Menstruation, Krämpfe an zwei davon: zu wenig.
    const selten: SymptomLog[] = Array.from({ length: 6 }, (_, i) => ({
      date: `2026-01-0${i + 1}`,
      symptoms: i < 2 ? (["kraempfe"] as const).slice() : (["gute_laune"] as const).slice(),
    }));
    expect(
      findInsights(energyByPhase([], cycles), symptomsByPhase(selten, cycles)).filter(
        (i) => i.kind === "symptom_haeufung" && i.symptom === "kraempfe",
      ),
    ).toEqual([]);

    // Dieselben sechs Tage, Krämpfe an vieren: das ist ein Muster.
    const haeufig: SymptomLog[] = Array.from({ length: 6 }, (_, i) => ({
      date: `2026-01-0${i + 1}`,
      symptoms: i < 4 ? (["kraempfe"] as const).slice() : (["gute_laune"] as const).slice(),
    }));
    const insight = findInsights(energyByPhase([], cycles), symptomsByPhase(haeufig, cycles));
    expect(insight).toContainEqual(
      expect.objectContaining({ kind: "symptom_haeufung", phase: "menstruation", symptom: "kraempfe" }),
    );
  });
});

// ---------------------------------------------------- Training je Phase ----

describe("trainingByPhase", () => {
  /** Drei Zyklen à 28 Tagen ab dem 01.01.2026 — genug für alle vier Phasen. */
  const logs = [
    { id: "1", startDate: "2026-01-01", endDate: "2026-01-05" },
    { id: "2", startDate: "2026-01-29", endDate: "2026-02-02" },
    { id: "3", startDate: "2026-02-26", endDate: "2026-03-02" },
    { id: "4", startDate: "2026-03-26", endDate: "2026-03-30" },
  ];
  const cycles = buildCycleHistory(logs).cycles;

  it("zählt Tage je Phase, auch ohne ein einziges Training", () => {
    const t = trainingByPhase([], cycles);
    expect(t.luteal.days).toBeGreaterThan(0);
    expect(t.luteal.done).toBe(0);
    expect(t.luteal.share).toBe(0);
  });

  it("rechnet Anteile statt Summen — sonst gewinnt immer die längste Phase", () => {
    // An JEDEM Tag trainiert: alle Phasen müssen bei 1 landen, obwohl die
    // Lutealphase ein Vielfaches der Tage des Eisprungs hat.
    const alleTage: string[] = [];
    for (const c of cycles) {
      const start = parseLocalDateKey(c.startDate);
      for (let i = 0; i < c.length; i++) {
        alleTage.push(toLocalDateKey(addDays(start, i)));
      }
    }
    const t = trainingByPhase(alleTage, cycles);
    for (const id of PHASE_IDS) expect(t[id].share).toBe(1);
    expect(t.luteal.days).toBeGreaterThan(t.ovulation.days);
  });

  it("ignoriert Trainings außerhalb erfasster Zyklen", () => {
    const t = trainingByPhase(["2025-06-15", "2030-01-01"], cycles);
    for (const id of PHASE_IDS) expect(t[id].done).toBe(0);
  });

  it("sagt nichts über eine Phase mit zu wenigen Tagen", () => {
    const kurz = buildCycleHistory([
      { id: "1", startDate: "2026-01-01", endDate: "2026-01-05" },
      { id: "2", startDate: "2026-01-29", endDate: "2026-02-02" },
    ]).cycles;
    const t = trainingByPhase([], kurz);
    // Der Eisprung dauert nur wenige Tage; bei einem einzigen Zyklus reicht das
    // nicht für eine Aussage.
    expect(t.ovulation.days).toBeLessThan(MIN_DAYS_FOR_INSIGHT);
    expect(t.ovulation.share).toBe(null);
  });
});

describe("trainingContrast", () => {
  const leer = {
    menstruation: { days: 0, done: 0, share: null },
    follikel: { days: 0, done: 0, share: null },
    ovulation: { days: 0, done: 0, share: null },
    luteal: { days: 0, done: 0, share: null },
  };

  it("schweigt, solange nur eine Phase messbar ist", () => {
    expect(trainingContrast({ ...leer, follikel: { days: 10, done: 6, share: 0.6 } })).toBe(null);
  });

  it("schweigt bei kleinen Unterschieden", () => {
    const t = {
      ...leer,
      follikel: { days: 10, done: 5, share: 0.5 },
      luteal: { days: 14, done: 6, share: 6 / 14 },
    };
    expect(trainingContrast(t)).toBe(null);
  });

  it("nennt höchste und niedrigste Phase bei deutlichem Unterschied", () => {
    const t = {
      ...leer,
      follikel: { days: 10, done: 7, share: 0.7 },
      luteal: { days: 14, done: 3, share: 3 / 14 },
    };
    const k = trainingContrast(t);
    expect(k?.hoch).toBe("follikel");
    expect(k?.niedrig).toBe("luteal");
    expect(k!.abstand).toBeGreaterThan(0.4);
  });
});
