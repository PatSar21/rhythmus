import { describe, expect, it } from "vitest";
import { baueZyklusbericht, blutungsStufe, stufe } from "./zyklusbericht";
import type { PeriodLog, SymptomLog } from "./types";

const perioden: PeriodLog[] = [
  { id: "a", startDate: "2026-06-01", endDate: "2026-06-05" },
  { id: "b", startDate: "2026-06-29", endDate: "2026-07-03" },
  { id: "c", startDate: "2026-07-28", endDate: "2026-08-01" },
  { id: "d", startDate: "2026-08-25", endDate: null },
];
const symptome: SymptomLog[] = [
  { date: "2026-06-01", symptoms: ["kraempfe", "blutung_stark"] },
  { date: "2026-06-02", symptoms: ["blutung_mittel"] },
  { date: "2026-06-29", symptoms: ["kraempfe", "blutung_mittel"] },
  { date: "2026-07-28", symptoms: ["kopfschmerz", "blutung_stark"] },
];

describe("Zyklusbericht", () => {
  const b = baueZyklusbericht(perioden, symptome, "alle", new Date(2026, 8, 1));

  it("zaehlt die abgeschlossenen Zyklen mit Laenge und Periode", () => {
    expect(b.zyklen.map((z) => z.laenge)).toEqual([28, 29, 28]);
    expect(b.schnittLaenge).toBe(28.3);
    expect(b.kuerzester).toBe(28);
    expect(b.laengster).toBe(29);
    expect(b.schnittPeriode).toBe(5);
  });

  it("nimmt die staerkste Blutung und zaehlt Symptomtage ohne Blutung", () => {
    expect(b.zyklen[0].staerksteBlutung).toBe("blutung_stark");
    expect(b.zyklen[0].symptomTage).toBe(1);
    expect(b.zyklen[1].staerksteBlutung).toBe("blutung_mittel");
  });

  it("stuft die Heatmap nach dem Anteil der Zyklen", () => {
    const kraempfe = b.heatmap.find((h) => h.symptom === "kraempfe")!;
    expect(kraempfe.stufen[0]).toBe(stufe(2 / 3));
    expect(kraempfe.zyklenMit).toBe(2);
    expect(kraempfe.spitzenTage).toEqual([1]);
    expect(b.heatmap.some((h) => (h.symptom as string).startsWith("blutung"))).toBe(false);
  });

  it("mittelt die Blutung an Tag 1 und 2", () => {
    expect(b.blutung[0]).toBe(2.7);
    expect(b.blutung[1]).toBe(2);
    expect(b.blutung[2]).toBeNull();
    expect(blutungsStufe(2.7)).toBe("Stark");
    expect(blutungsStufe(0.5)).toBe("Schmier");
  });

  it("beschraenkt auf die letzten Zyklen und nennt den aktuellen Zyklustag", () => {
    const kurz = baueZyklusbericht(perioden, symptome, 3, new Date(2026, 8, 1));
    expect(kurz.zyklen).toHaveLength(3);
    expect(baueZyklusbericht(perioden, symptome, "alle", new Date(2026, 8, 1)).aktuellerTag).toBe(8);
  });

  it("kommt ohne Zyklen aus", () => {
    const leer = baueZyklusbericht([], [], 6);
    expect(leer.zyklen).toEqual([]);
    expect(leer.schnittLaenge).toBeNull();
  });
});
