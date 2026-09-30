import { describe, expect, it } from "vitest";
import { addDays } from "date-fns";
import { auswerten, planMit, type Experiment, type ExperimentEintrag } from "./experimente";
import { toLocalDateKey } from "./cycle";
import type { CompletedCycle } from "./history";

// Reproduzierbares Rauschen fuer die Simulation
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const bewertung = (x: number) => Math.max(1, Math.min(5, Math.round(x)));

function gewohnheit(id: string, effekt: number, seed: number) {
  const e: Experiment = { id, art: "gewohnheit", frage: "?", messgroesse: "Energie", bezug: "heute", gewohnheit: "X", start: "2026-01-05", dauer: 28 };
  const r = rng(seed);
  const eintraege: ExperimentEintrag[] = [];
  for (let t = 0; t < 28; t++) {
    const d = toLocalDateKey(addDays(new Date(2026, 0, 5), t));
    const wochenende = [0, 6].includes(addDays(new Date(2026, 0, 5), t).getDay()) ? 0.6 : 0;
    const basis = 3 + wochenende + (r() - 0.5) * 2.4;
    eintraege.push({ experimentId: id, date: d, wert: bewertung(basis + (planMit(e, d) ? effekt : 0)) });
  }
  return auswerten(e, eintraege, [], new Date(2026, 1, 10));
}

function zyklusExp(id: string, effekt: number, seed: number) {
  const e: Experiment = { id, art: "zyklus", frage: "?", messgroesse: "Schlaf", bezug: "heute", fenster: "vor5", start: "2026-01-01", dauer: 3 };
  const r = rng(seed);
  const zyklen: CompletedCycle[] = [];
  let s = new Date(2026, 0, 1);
  const eintraege: ExperimentEintrag[] = [];
  for (let z = 0; z < 3; z++) {
    const laenge = 26 + Math.floor(r() * 6);
    const n = addDays(s, laenge);
    zyklen.push({ startDate: toLocalDateKey(s), nextStartDate: toLocalDateKey(n), length: laenge, periodLength: 5 });
    for (let t = 0; t < laenge; t++) {
      if (r() < 0.25) continue; // Luecken
      const vor = laenge - t;
      eintraege.push({ experimentId: id, date: toLocalDateKey(addDays(s, t)), wert: bewertung(3 + (r() - 0.5) * 2.4 - (vor <= 5 ? effekt : 0)) });
    }
    s = n;
  }
  return auswerten(e, eintraege, zyklen, new Date(2026, 5, 1));
}

describe("Eigene Experimente", () => {
  it("verteilt je zwei Tage einmal mit und einmal ohne", () => {
    const e = { id: "x", start: "2026-01-05" } as Experiment;
    for (let b = 0; b < 20; b++) {
      const a = planMit(e, toLocalDateKey(addDays(new Date(2026, 0, 5), 2 * b)));
      const c = planMit(e, toLocalDateKey(addDays(new Date(2026, 0, 5), 2 * b + 1)));
      expect(a).not.toBe(c);
    }
  });

  it("wertet erst aus, wenn die Dauer erreicht ist", () => {
    const e: Experiment = { id: "y", art: "gewohnheit", frage: "?", messgroesse: "E", bezug: "heute", start: "2026-01-05", dauer: 28 };
    expect(auswerten(e, [], [], new Date(2026, 0, 20)).stand).toBe("laeuft");
  });

  it("meldet bei Gewohnheiten ohne Effekt selten etwas (Simulation, 200 Nutzerinnen)", () => {
    let falsch = 0;
    for (let i = 0; i < 200; i++) {
      const r = gewohnheit(`n${i}`, 0, 1000 + i);
      if (r.stand === "fertig" && r.unterschied) falsch++;
    }
    console.log("RATE gewohnheit fehlalarm", falsch / 200);
    expect(falsch / 200).toBeLessThanOrEqual(0.06);
  });

  it("findet einen deutlichen Gewohnheits-Effekt meistens", () => {
    let gefunden = 0;
    for (let i = 0; i < 100; i++) {
      const r = gewohnheit(`e${i}`, 1, 5000 + i);
      if (r.stand === "fertig" && r.unterschied) gefunden++;
    }
    console.log("RATE gewohnheit erkannt", gefunden / 100);
    // Gemessen 30.09.2026: 79 %. Ein Punkt auf 1–5 bei 28 Tagen ist kein sicherer Fund.
    expect(gefunden / 100).toBeGreaterThanOrEqual(0.75);
  });

  it("meldet bei Zyklus-Fragen ohne Effekt selten etwas (Simulation, 150 Nutzerinnen)", () => {
    let falsch = 0;
    for (let i = 0; i < 150; i++) {
      const r = zyklusExp(`z${i}`, 0, 9000 + i);
      if (r.stand === "fertig" && r.unterschied) falsch++;
    }
    console.log("RATE zyklus fehlalarm", falsch / 150);
    expect(falsch / 150).toBeLessThanOrEqual(0.06);
  });

  it("findet ein deutliches Tief vor der Periode meistens", () => {
    let gefunden = 0;
    for (let i = 0; i < 80; i++) {
      const r = zyklusExp(`t${i}`, 1.2, 20000 + i);
      if (r.stand === "fertig" && r.unterschied && r.abstand < 0) gefunden++;
    }
    console.log("RATE zyklus erkannt", gefunden / 80);
    expect(gefunden / 80).toBeGreaterThanOrEqual(0.7);
  });
});
