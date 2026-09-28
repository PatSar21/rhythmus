import { describe, expect, it } from "vitest";
import {
  buildCycleHistory,
  cycleStats,
  energyByPhase,
  phaseForDate,
  symptomsByPhase,
} from "./history";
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

describe("energyByPhase", () => {
  it("mittelt je Phase auf der Skala 1–3 und zählt die Tage", () => {
    const cycles = buildCycleHistory(VIER_ZYKLEN).cycles;
    const eintraege: EnergyCheckIn[] = [
      { date: "2026-01-02", level: "niedrig" },
      { date: "2026-01-03", level: "gut" },
    ];
    const e = energyByPhase(eintraege, cycles);
    expect(e.menstruation).toEqual({ days: 2, average: 2 });
    expect(e.luteal).toEqual({ days: 0, average: null });
  });
});
